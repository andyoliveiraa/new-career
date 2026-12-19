"""Sliding-window rate limiter.

Uses Redis (sorted sets) when ``REDIS_URL`` is configured so limits are shared
across backend replicas and survive restarts; otherwise (or if Redis is
unreachable) falls back to an in-process store.
"""
from __future__ import annotations

import logging
import threading
import time
import uuid
from collections import defaultdict, deque
from typing import Any, Deque, Dict, Optional

from fastapi import HTTPException, Request, status

from backend.app.config import settings

logger = logging.getLogger(__name__)

_clients: Dict[str, Any] = {}
_clients_lock = threading.Lock()
_warned = False


def _get_client(url: str) -> Optional[Any]:
    with _clients_lock:
        if url in _clients:
            return _clients[url]
        try:
            import redis  # type: ignore

            client = redis.Redis.from_url(url, socket_timeout=0.5, socket_connect_timeout=0.5)
        except Exception as e:  # pragma: no cover - import/config errors
            logger.warning("Redis indisponível para rate limiting (%s); a usar memória.", type(e).__name__)
            client = None
        _clients[url] = client
        return client


def _warn_fallback(exc: Exception) -> None:
    global _warned
    if not _warned:
        logger.warning("Falha no Redis do rate limiting (%s); a usar memória do processo.", type(exc).__name__)
        _warned = True


class SlidingWindowLimiter:
    def __init__(self, name: str, limit: int, window_seconds: float, redis_url: Optional[str] = None):
        self.name = name
        self.limit = limit
        self.window = window_seconds
        self._redis_url = redis_url  # None => read settings.REDIS_URL at call time
        self._events: Dict[str, Deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    # ---- backend selection ----
    def _redis(self) -> Optional[Any]:
        url = self._redis_url if self._redis_url is not None else (settings.REDIS_URL or "")
        return _get_client(url) if url else None

    def _rkey(self, key: str) -> str:
        return f"rl:{self.name}:{key}"

    # ---- in-memory backend ----
    def _mem_prune(self, key: str, now: float) -> Deque[float]:
        q = self._events[key]
        while q and now - q[0] > self.window:
            q.popleft()
        return q

    def _mem_count(self, key: str) -> int:
        with self._lock:
            q = self._mem_prune(key, time.monotonic())
            count = len(q)
            if not q:
                self._events.pop(key, None)
            return count

    def _mem_hit(self, key: str) -> None:
        with self._lock:
            now = time.monotonic()
            self._mem_prune(key, now).append(now)

    # ---- public API ----
    def count(self, key: str) -> int:
        client = self._redis()
        if client is not None:
            try:
                now = time.time()
                k = self._rkey(key)
                pipe = client.pipeline()
                pipe.zremrangebyscore(k, 0, now - self.window)
                pipe.zcard(k)
                return int(pipe.execute()[1])
            except Exception as e:
                _warn_fallback(e)
        return self._mem_count(key)

    def is_limited(self, key: str) -> bool:
        return self.count(key) >= self.limit

    def hit(self, key: str) -> None:
        client = self._redis()
        if client is not None:
            try:
                now = time.time()
                k = self._rkey(key)
                pipe = client.pipeline()
                pipe.zremrangebyscore(k, 0, now - self.window)
                pipe.zadd(k, {f"{now}-{uuid.uuid4().hex}": now})
                pipe.expire(k, int(self.window) + 1)
                pipe.execute()
                return
            except Exception as e:
                _warn_fallback(e)
        self._mem_hit(key)

    def check(self, key: str) -> None:
        """Raise 429 if the key is over its limit (does not record)."""
        if self.is_limited(key):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Demasiadas tentativas. Tente novamente mais tarde.",
                headers={"Retry-After": str(int(self.window))},
            )

    def hit_or_raise(self, key: str) -> None:
        self.check(key)
        self.hit(key)

    def reset(self, key: Optional[str] = None) -> None:
        with self._lock:
            if key is None:
                self._events.clear()
            else:
                self._events.pop(key, None)
        client = self._redis()
        if client is not None:
            try:
                if key is None:
                    for k in client.scan_iter(match=f"rl:{self.name}:*"):
                        client.delete(k)
                else:
                    client.delete(self._rkey(key))
            except Exception as e:
                _warn_fallback(e)


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


# Failed logins: 10 per 15 min per (ip, email)
login_failures = SlidingWindowLimiter("login", limit=10, window_seconds=15 * 60)
# Registrations: 20 per hour per ip
register_limiter = SlidingWindowLimiter("register", limit=20, window_seconds=60 * 60)
password_reset_limiter = SlidingWindowLimiter("password_reset", limit=5, window_seconds=60 * 60)
verify_email_limiter = SlidingWindowLimiter("verify_email", limit=5, window_seconds=60 * 60)
# Admin login failures: 5 per 15 min per ip
admin_login_failures = SlidingWindowLimiter("admin_login", limit=5, window_seconds=15 * 60)


def reset_all() -> None:
    for lim in (login_failures, register_limiter, admin_login_failures, password_reset_limiter, verify_email_limiter):
        lim.reset()
