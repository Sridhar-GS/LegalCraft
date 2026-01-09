from collections import defaultdict, deque
from time import monotonic
from typing import Deque, Dict

from fastapi import HTTPException, Request, status

# Simple in-memory sliding window limiter (best-effort, single-process)
_lock = None
_events: Dict[str, Deque[float]] = defaultdict(deque)


def _get_lock():
    # Lazy import threading to avoid overhead if unused
    global _lock
    if _lock is None:
        import threading

        _lock = threading.Lock()
    return _lock


def _register_event(key: str, window: float, limit: int) -> None:
    now = monotonic()
    cutoff = now - window
    lock = _get_lock()
    with lock:
        dq = _events[key]
        while dq and dq[0] < cutoff:
            dq.popleft()
        if len(dq) >= limit:
            raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Rate limit exceeded")
        dq.append(now)


def ip_limiter(limit: int, window_seconds: float, scope: str):
    async def _dep(request: Request):
        host = request.client.host if request.client else "unknown"
        key = f"{scope}:ip:{host}"
        _register_event(key, window_seconds, limit)

    return _dep


def user_or_ip_limiter(limit: int, window_seconds: float, scope: str):
    async def _dep(request: Request):
        # Prefer a user marker if middleware set one, otherwise fallback to IP
        user_marker = getattr(request.state, "user_id", None) or request.headers.get("X-User-Id")
        if not user_marker and request.client:
            user_marker = request.client.host
        key = f"{scope}:{user_marker or 'anon'}"
        _register_event(key, window_seconds, limit)

    return _dep
