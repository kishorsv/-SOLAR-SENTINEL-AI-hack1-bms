"""
High-Concurrency In-Memory TTL Cache & Request Deduplicator for SOLAR SENTINEL AI
Implements SingleFlight pattern to prevent cache stampedes under 1,000+ concurrent users.
"""

import time
import threading
import logging
from typing import Any, Callable, Dict, Optional, Tuple

logger = logging.getLogger("solar_sentinel.cache")

class CachedItem:
    def __init__(self, value: Any, ttl_seconds: float):
        self.value = value
        self.expires_at = time.time() + ttl_seconds

    @property
    def is_expired(self) -> bool:
        return time.time() > self.expires_at

class SharedMemoryCache:
    def __init__(self):
        self._cache: Dict[str, CachedItem] = {}
        self._locks: Dict[str, threading.Lock] = {}
        self._master_lock = threading.Lock()
        self._hits = 0
        self._misses = 0

    def _get_key_lock(self, key: str) -> threading.Lock:
        with self._master_lock:
            if key not in self._locks:
                self._locks[key] = threading.Lock()
            return self._locks[key]

    def get(self, key: str) -> Tuple[bool, Optional[Any]]:
        """Returns (is_hit, value)."""
        with self._master_lock:
            item = self._cache.get(key)
            if item and not item.is_expired:
                self._hits += 1
                return True, item.value
            self._misses += 1
            return False, item.value if item else None

    def set(self, key: str, value: Any, ttl_seconds: float):
        with self._master_lock:
            self._cache[key] = CachedItem(value, ttl_seconds)

    def get_or_compute(self, key: str, compute_func: Callable[[], Any], ttl_seconds: float) -> Any:
        """
        Thread-safe deduplication (SingleFlight pattern).
        If multiple concurrent threads request the same key simultaneously,
        only ONE executes compute_func; all others wait and receive the cached result.
        """
        # Fast path: cache hit
        hit, val = self.get(key)
        if hit:
            return val

        # Slow path: acquire key-level lock
        key_lock = self._get_key_lock(key)
        with key_lock:
            # Re-check under lock in case another thread computed it while we waited
            hit, val = self.get(key)
            if hit:
                return val

            try:
                computed_val = compute_func()
                self.set(key, computed_val, ttl_seconds)
                return computed_val
            except Exception as e:
                logger.error(f"Error computing cached value for '{key}': {e}")
                # Fallback to stale value if available
                if val is not None:
                    logger.warning(f"Returning stale cache value for '{key}' due to computation error.")
                    return val
                raise e

    def get_stats(self) -> Dict[str, Any]:
        total = self._hits + self._misses
        hit_ratio = (self._hits / total) if total > 0 else 1.0
        return {
            "total_requests": total,
            "hits": self._hits,
            "misses": self._misses,
            "hit_ratio": round(hit_ratio, 4),
            "cached_keys_count": len(self._cache)
        }

shared_cache = SharedMemoryCache()
