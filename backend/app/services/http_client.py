"""
Resilient HTTP Client for SOLAR SENTINEL AI
Implements timeout bounds, exponential backoff with jitter, and failure logging.
"""

import time
import random
import json
import logging
import urllib.request
import urllib.error
from typing import Optional, Dict, Any, Tuple

logger = logging.getLogger("solar_sentinel.http")

class ResilientHTTPClient:
    def __init__(self, default_timeout: float = 4.0, max_retries: int = 3):
        self.default_timeout = default_timeout
        self.max_retries = max_retries

    def get_json(
        self,
        url: str,
        headers: Optional[Dict[str, str]] = None,
        timeout: Optional[float] = None,
        max_retries: Optional[int] = None
    ) -> Tuple[Optional[Any], Optional[str], float]:
        """
        Executes a GET request with timeout, retries, and exponential backoff + jitter.
        Returns (parsed_data, error_message, latency_ms).
        """
        req_headers = {
            "User-Agent": "SolarSentinelAI/2.0 (Space Weather Scientific Data Engine)"
        }
        if headers:
            req_headers.update(headers)

        effective_timeout = timeout or self.default_timeout
        effective_retries = max_retries if max_retries is not None else self.max_retries
        
        start_time = time.time()
        last_error = None

        for attempt in range(effective_retries):
            try:
                req = urllib.request.Request(url, headers=req_headers)
                with urllib.request.urlopen(req, timeout=effective_timeout) as resp:
                    raw_data = resp.read()
                    data = json.loads(raw_data.decode("utf-8"))
                    latency_ms = (time.time() - start_time) * 1000
                    return data, None, latency_ms
            except urllib.error.HTTPError as e:
                last_error = f"HTTP {e.code}: {e.reason}"
                # Do not retry 4xx errors except 429 (rate limit)
                if 400 <= e.code < 500 and e.code != 429:
                    break
            except urllib.error.URLError as e:
                last_error = f"URLError: {e.reason}"
            except TimeoutError:
                last_error = f"Request timed out after {effective_timeout}s"
            except json.JSONDecodeError as e:
                last_error = f"JSON decode error: {e}"
                break
            except Exception as e:
                last_error = f"Unexpected error: {str(e)}"

            # Exponential backoff with full jitter: sleep = min(2.0, (2 ** attempt) * 0.1) * random(0.5, 1.5)
            if attempt < effective_retries - 1:
                backoff = min(2.0, (2 ** attempt) * 0.15) * random.uniform(0.7, 1.3)
                time.sleep(backoff)

        latency_ms = (time.time() - start_time) * 1000
        return None, last_error, latency_ms

http_client = ResilientHTTPClient()
