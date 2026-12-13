"""Simple in-process sliding-window rate limiter.

Good enough for a single backend container. For multiple replicas use a
shared store (e.g. Redis).
"""
from __future__ import annotations

import threading
import time
from collections import defaultdict, deque
from typing import Deque, Dict

from fastapi import HTTPException, Request, status


class SlidingWindowLimiter:
    def __init__(self, limit: int, window_seconds: float):
        self.limit = limit
        self.window = window_seconds
        self._events: Dict[str, Deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def _prune(self, key: str, now: float) -> Deque[float]:
        q = self._events[key]
        while q and now - q[0] > self.window:
            q.popleft()
        if not q:
            self._events.pop(key, None)
            q = self._events[key]
        return q

    def is_limited(self, key: str) -> bool:
        with self._lock:
            return len(self._prune(key, time.monotonic())) >= self.limit

    def hit(self, key: str) -> None:
        with self._lock:
            now = time.monotonic()
            self._prune(key, now).append(now)

    def check(self, key: str) -> None:
        """Raise 429 if the key is over its limit (does not record)."""
        if self.is_limited(key):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Demasiadas tentativas. Tente novamente mais tarde.",
                headers={"Retry-After": str(int(self.window))},
            )

    def hit_or_raise(self, key: str) -> None:
        """Check then record one event."""
        self.check(key)
        self.hit(key)

    def reset(self, key: str | None = None) -> None:
        with self._lock:
            if key is None:
                self._events.clear()
            else:
                self._events.pop(key, None)


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


# Failed logins: 10 per 15 min per (ip, email)
login_failures = SlidingWindowLimiter(limit=10, window_seconds=15 * 60)
# Registrations: 20 per hour per ip
register_limiter = SlidingWindowLimiter(limit=20, window_seconds=60 * 60)
# Admin login failures: 5 per 15 min per ip
admin_login_failures = SlidingWindowLimiter(limit=5, window_seconds=15 * 60)


def reset_all() -> None:
    for lim in (login_failures, register_limiter, admin_login_failures):
        lim.reset()
