import hmac
from datetime import timedelta
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Header, HTTPException, Request, Response, status

from backend.app.rate_limit import admin_login_failures, client_ip
from pydantic import BaseModel

from backend.app.auth_utils import (
    ADMIN_SESSION_COOKIE,
    clear_session_cookie,
    create_access_token,
    decode_access_token,
    set_session_cookie,
    verify_password,
)
from backend.app.config import settings
from backend.app.firebase import firebase_manager

router = APIRouter(prefix="/admin", tags=["Admin Panel"])

_ADMIN_TOKEN_HOURS = 8
_ADMIN_COOKIE_PATH = "/api/admin"


# ── Schemas ────────────────────────────────────────────────────────────────────

class AdminLoginRequest(BaseModel):
    email: str
    password: str


class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── Auth guard ─────────────────────────────────────────────────────────────────

def _require_admin(authorization: Optional[str], request: Optional[Request] = None) -> Dict[str, Any]:
    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
    elif request is not None:
        token = request.cookies.get(ADMIN_SESSION_COOKIE, "")
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticação de administrador necessária.",
        )
    decoded = decode_access_token(token)
    if not decoded or decoded.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso reservado ao administrador.",
        )
    return decoded


# ── Endpoints ──────────────────────────────────────────────────────────────────

@router.post("/login", response_model=AdminLoginResponse)
async def admin_login(req: AdminLoginRequest, request: Request, response: Response) -> AdminLoginResponse:
    """Authenticate admin with credentials stored in .env (hashed password)."""
    rl_key = client_ip(request)
    admin_login_failures.check(rl_key)
    if not settings.ADMIN_EMAIL or not settings.ADMIN_PASSWORD_HASH:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Painel de administração não configurado.",
        )
    email_ok = hmac.compare_digest(req.email.strip().lower(), settings.ADMIN_EMAIL.strip().lower())
    password_ok = verify_password(req.password, settings.ADMIN_PASSWORD_HASH)
    if not (email_ok and password_ok):
        admin_login_failures.hit(rl_key)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais inválidas.")

    token = create_access_token(
        {"sub": "admin", "role": "admin"},
        expires_delta=timedelta(hours=_ADMIN_TOKEN_HOURS),
    )
    set_session_cookie(
        response, token, _ADMIN_TOKEN_HOURS * 3600,
        name=ADMIN_SESSION_COOKIE, path=_ADMIN_COOKIE_PATH,
    )
    return AdminLoginResponse(access_token=token)


@router.get("/users")
async def admin_list_users(
    request: Request,
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    """Return all registered users (safe fields only — no password hashes)."""
    _require_admin(authorization, request)
    users = await firebase_manager.list_all_users()
    users.sort(key=lambda u: str(u.get("created_at") or ""), reverse=True)
    return {"users": users, "total": len(users)}


@router.get("/metrics")
async def admin_metrics(
    request: Request,
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    """Return platform-wide aggregated metrics."""
    _require_admin(authorization, request)
    return await firebase_manager.get_platform_metrics()


@router.get("/session")
async def admin_session(
    request: Request,
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    """Lightweight check used by the admin UI to restore a cookie session."""
    _require_admin(authorization, request)
    return {"ok": True}


@router.post("/logout")
async def admin_logout(response: Response) -> Dict[str, Any]:
    clear_session_cookie(response, name=ADMIN_SESSION_COOKIE, path=_ADMIN_COOKIE_PATH)
    return {"ok": True}
