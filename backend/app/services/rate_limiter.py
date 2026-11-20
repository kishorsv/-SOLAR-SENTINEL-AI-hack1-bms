"""
Rate Limiter Middleware for SOLAR SENTINEL AI
Implements in-memory sliding-window rate limiting per client IP.
Protects against API abuse while allowing high-throughput concurrent traffic.
"""

import time
import logging
from collections import defaultdict
from typing import Dict, List, Tuple
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

logger = logging.getLogger("solar_sentinel.rate_limiter")

class SlidingWindowRateLimiter:
    def __init__(self, requests_per_minute: int = 180, burst_limit: int = 40):
        self.rpm = requests_per_minute
        self.burst_limit = burst_limit
        self.history: Dict[str, List[float]] = defaultdict(list)
        self.cleanup_interval = 60.0
        self.last_cleanup = time.time()

    def is_allowed(self, client_ip: str, limit: int) -> Tuple[bool, int]:
        now = time.time()
        window_start = now - 60.0

        # Periodic cleanup of expired IPs to prevent memory leaks
        if now - self.last_cleanup > self.cleanup_interval:
            self._cleanup(window_start)
            self.last_cleanup = now

        timestamps = self.history[client_ip]
        # Prune timestamps older than 60s
        valid_timestamps = [ts for ts in timestamps if ts > window_start]
        self.history[client_ip] = valid_timestamps

        if len(valid_timestamps) >= limit:
            oldest = valid_timestamps[0]
            retry_after = max(1, int(60.0 - (now - oldest)))
            return False, retry_after

        self.history[client_ip].append(now)
        return True, 0

    def _cleanup(self, window_start: float):
        dead_keys = [ip for ip, timestamps in self.history.items() if not timestamps or timestamps[-1] <= window_start]
        for ip in dead_keys:
            del self.history[ip]

limiter = SlidingWindowRateLimiter(requests_per_minute=240)

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        path = request.url.path

        # Whitelist static assets, health probes, and root
        if (
            path.startswith("/assets")
            or path in ["/", "/health", "/ready", "/live", "/api/health", "/docs", "/openapi.json"]
        ):
            return await call_next(request)

        # Client IP determination with proxy / multi-tenant header support
        raw_forwarded = request.headers.get("x-client-ip") or request.headers.get("x-forwarded-for")
        if raw_forwarded:
            client_ip = raw_forwarded.split(",")[0].strip()
        else:
            client_ip = request.client.host if request.client else "unknown"

        is_expensive = path in ["/impact/simulate", "/api/impact/simulate", "/assistant/chat", "/api/assistant/chat", "/forecast/run", "/api/forecast/run"]
        limit = 30 if is_expensive else 240

        allowed, retry_after = limiter.is_allowed(client_ip, limit)
        if not allowed:
            logger.warning(f"Rate limit exceeded for {client_ip} on {path} (retry_after={retry_after}s)")
            return JSONResponse(
                status_code=429,
                content={
                    "error": "Rate limit exceeded",
                    "detail": f"Too many requests to {path}. Limit is {limit} req/min.",
                    "retry_after_seconds": retry_after
                },
                headers={"Retry-After": str(retry_after)}
            )

        return await call_next(request)
