import hashlib
import hmac
import os
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any
import jwt
from fastapi import Depends, HTTPException, Request, Response, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from backend.app.config import settings

security = HTTPBearer(auto_error=False)

SESSION_COOKIE = "nc_session"
ADMIN_SESSION_COOKIE = "nc_admin_session"
CSRF_HEADER = "x-requested-with"
CSRF_HEADER_VALUE = "new-career"


def _cookie_secure() -> bool:
    return settings.APP_ENV.lower() == "production"


def set_session_cookie(response: Response, token: str, max_age: int, name: str = SESSION_COOKIE, path: str = "/api") -> None:
    """Store the JWT in an HttpOnly cookie (not readable by JavaScript)."""
    response.set_cookie(
        key=name,
        value=token,
        max_age=max_age,
        httponly=True,
        secure=_cookie_secure(),
        samesite="strict",
        path=path,
    )


def clear_session_cookie(response: Response, name: str = SESSION_COOKIE, path: str = "/api") -> None:
    response.delete_cookie(key=name, path=path, httponly=True, secure=_cookie_secure(), samesite="strict")


def extract_token(request: Request, credentials: Optional[HTTPAuthorizationCredentials], cookie_name: str = SESSION_COOKIE) -> Optional[str]:
    """Bearer header takes precedence (API clients/tests); falls back to the session cookie."""
    if credentials and credentials.credentials:
        return credentials.credentials
    return request.cookies.get(cookie_name) or None

def hash_password(password: str) -> str:
    salt = os.urandom(16)
    key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
    return f"{salt.hex()}${key.hex()}"

def verify_password(password: str, hashed_password: str) -> bool:
    try:
        salt_hex, key_hex = hashed_password.split("$")
        salt = bytes.fromhex(salt_hex)
        expected_key = bytes.fromhex(key_hex)
        key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
        return hmac.compare_digest(key, expected_key)
    except Exception:
        return False

def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(days=settings.ACCESS_TOKEN_EXPIRE_DAYS)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except Exception:
        return None

async def get_current_user(request: Request, credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Dict[str, Any]:
    from backend.app.firebase import firebase_manager

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Sessão inválida ou expirada. Por favor, inicie sessão novamente.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    token = extract_token(request, credentials)
    if not token:
        raise credentials_exception
    payload = decode_access_token(token)
    if not payload:
        raise credentials_exception

    user_id = payload.get("sub")
    if not user_id:
        raise credentials_exception

    user = await firebase_manager.get_user_by_id(user_id)
    if not user:
        raise credentials_exception

    if payload.get("session_version", 0) != user.get("session_version", 0):
        raise credentials_exception

    return user
