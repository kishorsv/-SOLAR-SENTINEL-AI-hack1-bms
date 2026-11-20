"""
Structured Logging & Request ID Middleware for SOLAR SENTINEL AI
Attaches unique X-Request-ID and measures exact processing latency.
"""

import time
import uuid
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger("solar_sentinel.access")

class StructuredLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        req_id = request.headers.get("x-request-id") or str(uuid.uuid4())[:8]
        start_time = time.time()

        response = await call_next(request)

        duration_ms = (time.time() - start_time) * 1000
        response.headers["X-Request-ID"] = req_id
        response.headers["X-Response-Time-Ms"] = f"{duration_ms:.2f}"

        # Exclude high-frequency health probes from spamming logs unless error
        is_probe = request.url.path in ["/health", "/ready", "/live", "/api/health"]
        if not is_probe or response.status_code >= 400:
            client_ip = request.client.host if request.client else "unknown"
            logger.info(
                f"[{req_id}] {request.method} {request.url.path} -> {response.status_code} ({duration_ms:.2f}ms) ip={client_ip}"
            )

        return response
