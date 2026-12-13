"""Regression tests for the security hardening (SSRF, rate limiting, error leaks, upload limits)."""
import io
from unittest.mock import patch

import pytest
from fastapi import HTTPException
from httpx import ASGITransport, AsyncClient
from starlette.datastructures import UploadFile

from backend.app.api.auth import _read_limited
from backend.app.firebase import firebase_manager
from backend.app.main import app
from backend.app.scrapers.netempregos import NetEmpregosScraper
from backend.app.services.key_tester import KeyTesterService
from backend.app.services.liveness import LivenessService
from backend.app.services.pdf_generator import _render_url_allowed
from backend.app.url_safety import UnsafeURLError, host_matches, validate_outbound_url


@pytest.fixture(autouse=True)
def clean_store():
    firebase_manager._local_data = {"users": {}, "user_data": {}}
    yield
    firebase_manager._local_data = {"users": {}, "user_data": {}}


# ---------- SSRF ----------

def test_host_matches_is_exact_or_subdomain():
    assert host_matches("net-empregos.com", ["net-empregos.com"])
    assert host_matches("www.net-empregos.com", ["net-empregos.com"])
    assert not host_matches("net-empregos.com.evil.example", ["net-empregos.com"])
    assert not host_matches("evilnet-empregos.com", ["net-empregos.com"])


@pytest.mark.parametrize("url", [
    "http://127.0.0.1:8000/api/health",
    "http://169.254.169.254/latest/meta-data/",
    "http://10.0.0.5/",
    "http://192.168.1.1/",
    "http://[::1]/",
    "http://0.0.0.0/",
    "file:///etc/passwd",
    "gopher://1.1.1.1/",
    "http://user:pass@1.1.1.1/",
    "",
])
async def test_validate_outbound_url_blocks_unsafe(url):
    with pytest.raises(UnsafeURLError):
        await validate_outbound_url(url)


async def test_validate_outbound_url_allows_public_ip():
    assert await validate_outbound_url("https://1.1.1.1/") == "https://1.1.1.1/"


async def test_liveness_blocks_internal_url():
    res = await LivenessService.check_liveness("http://127.0.0.1:9/admin")
    assert res["status"] == "uncertain"
    assert "bloqueado" in res["reason"].lower()


async def test_netempregos_description_only_fetches_netempregos():
    scraper = NetEmpregosScraper()
    assert await scraper.fetch_job_description("http://127.0.0.1/x") is None
    assert await scraper.fetch_job_description("https://net-empregos.com.evil.example/x") is None


@pytest.mark.parametrize("url,allowed", [
    ("data:image/png;base64,AAAA", True),
    ("https://127.0.0.1/x.png", False),
    ("http://1.1.1.1/x.png", False),
    ("file:///etc/passwd", False),
])
async def test_pdf_render_request_guard(url, allowed):
    assert await _render_url_allowed(url) is allowed


# ---------- Rate limiting ----------

async def test_login_bruteforce_is_rate_limited():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        reg = await client.post("/api/auth/register", json={
            "full_name": "Rate Limit", "email": "rl@example.com", "password": "Password123!"})
        assert reg.status_code == 200
        for _ in range(10):
            r = await client.post("/api/auth/login", json={"email": "rl@example.com", "password": "wrong-pass"})
            assert r.status_code == 401
        blocked = await client.post("/api/auth/login", json={"email": "rl@example.com", "password": "Password123!"})
        assert blocked.status_code == 429


async def test_admin_login_bruteforce_is_rate_limited():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        for _ in range(5):
            r = await client.post("/api/admin/login", json={"email": "admin@pytest.local", "password": "nope"})
            assert r.status_code == 401
        blocked = await client.post("/api/admin/login", json={"email": "admin@pytest.local", "password": "nope"})
        assert blocked.status_code == 429


# ---------- Secrets in URLs / error leaks ----------

class _FakeResp:
    status_code = 401
    text = ""

    def json(self):
        return {}


class _FakeClient:
    calls = []
    raise_exc = None

    def __init__(self, *args, **kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def get(self, url, **kwargs):
        if _FakeClient.raise_exc:
            raise _FakeClient.raise_exc
        _FakeClient.calls.append((url, kwargs))
        return _FakeResp()


@pytest.mark.parametrize("provider", ["gemini", "serpapi"])
async def test_key_tester_never_puts_key_in_url(provider):
    _FakeClient.calls = []
    _FakeClient.raise_exc = None
    secret = "SUPER-SECRET-KEY-123456"
    with patch("backend.app.services.key_tester.httpx.AsyncClient", _FakeClient):
        await KeyTesterService.test_key(provider, secret)
    assert _FakeClient.calls
    url, _ = _FakeClient.calls[0]
    assert secret not in url


async def test_key_tester_does_not_leak_exception_text():
    _FakeClient.raise_exc = RuntimeError("internal-detail-xyz")
    try:
        with patch("backend.app.services.key_tester.httpx.AsyncClient", _FakeClient):
            res = await KeyTesterService.test_key("openai", "sk-test")
    finally:
        _FakeClient.raise_exc = None
    assert res["valid"] is False
    assert "internal-detail-xyz" not in (res["message"] or "")
    assert "internal-detail-xyz" not in (res["details"] or "")


# ---------- Upload size limits ----------

async def test_read_limited_rejects_oversized_upload():
    upload = UploadFile(file=io.BytesIO(b"x" * 2048), filename="big.zip")
    with pytest.raises(HTTPException) as exc:
        await _read_limited(upload, 1024)
    assert exc.value.status_code == 413


async def test_read_limited_accepts_small_upload():
    upload = UploadFile(file=io.BytesIO(b"hello"), filename="cv.md")
    assert await _read_limited(upload, 1024) == b"hello"
