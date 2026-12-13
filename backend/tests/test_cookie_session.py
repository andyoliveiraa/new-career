"""HttpOnly cookie sessions, CSRF guard and Redis-optional rate limiter."""
import pytest
from httpx import ASGITransport, AsyncClient

from backend.app.auth_utils import ADMIN_SESSION_COOKIE, SESSION_COOKIE
from backend.app.firebase import firebase_manager
from backend.app.main import app
from backend.app.rate_limit import SlidingWindowLimiter

CSRF = {"X-Requested-With": "new-career"}


@pytest.fixture(autouse=True)
def clean_store():
    firebase_manager._local_data = {"users": {}, "user_data": {}}
    yield
    firebase_manager._local_data = {"users": {}, "user_data": {}}


def _client():
    # HTTPS para que cookies Secure (APP_ENV=production, ex.: deploy.sh com .env) sejam enviados
    return AsyncClient(transport=ASGITransport(app=app), base_url="https://test")


async def _register(client, email="cookie@example.com"):
    res = await client.post("/api/auth/register", json={
        "full_name": "Cookie User", "email": email, "password": "Password123!"})
    assert res.status_code == 200
    return res


async def test_register_sets_httponly_strict_cookie():
    async with _client() as client:
        res = await _register(client)
        set_cookie = res.headers.get("set-cookie", "")
        assert f"{SESSION_COOKIE}=" in set_cookie
        assert "httponly" in set_cookie.lower()
        assert "samesite=strict" in set_cookie.lower()
        assert "path=/api" in set_cookie.lower()


async def test_cookie_only_session_reads_me():
    async with _client() as client:
        await _register(client)
        me = await client.get("/api/auth/me")
        assert me.status_code == 200
        assert me.json()["email"] == "cookie@example.com"


async def test_csrf_header_required_for_cookie_writes():
    async with _client() as client:
        await _register(client)
        blocked = await client.post("/api/analytics/heartbeat")
        assert blocked.status_code == 403
        allowed = await client.post("/api/analytics/heartbeat", headers=CSRF)
        assert allowed.status_code == 200


async def test_logout_clears_cookie_session():
    async with _client() as client:
        await _register(client)
        out = await client.post("/api/auth/logout", headers=CSRF)
        assert out.status_code == 200
        client.cookies.clear()
        me = await client.get("/api/auth/me")
        assert me.status_code == 401


async def test_admin_cookie_session_flow():
    import os
    async with _client() as client:
        anon = await client.get("/api/admin/session")
        assert anon.status_code == 401
        login = await client.post("/api/admin/login", json={
            "email": "admin@pytest.local", "password": os.environ["TEST_ADMIN_PASSWORD"]})
        assert login.status_code == 200
        assert ADMIN_SESSION_COOKIE in login.headers.get("set-cookie", "")
        assert "path=/api/admin" in login.headers.get("set-cookie", "").lower()
        sess = await client.get("/api/admin/session")
        assert sess.status_code == 200
        users = await client.get("/api/admin/users")
        assert users.status_code == 200


async def test_user_cookie_is_not_admin():
    async with _client() as client:
        await _register(client)
        res = await client.get("/api/admin/users")
        assert res.status_code in (401, 403)


def test_rate_limiter_falls_back_to_memory_when_redis_unreachable():
    lim = SlidingWindowLimiter("t_fallback", limit=2, window_seconds=60, redis_url="redis://127.0.0.1:1/0")
    lim.hit("k")
    lim.hit("k")
    assert lim.is_limited("k")
    assert not lim.is_limited("other")
