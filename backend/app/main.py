from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from backend.app.config import settings
from backend.app.auth_utils import ADMIN_SESSION_COOKIE, CSRF_HEADER, CSRF_HEADER_VALUE, SESSION_COOKIE
from backend.app.firebase import firebase_manager
from backend.app.api.auth import router as auth_router
from backend.app.api.jobs import router as jobs_router
from backend.app.api.applications import router as applications_router
from backend.app.api.profile import router as profile_router
from backend.app.api.scrapers import router as scrapers_router
from backend.app.api.ai import router as ai_router
from backend.app.api.cv_templates import router as cv_templates_router
from backend.app.api.settings import router as settings_router
from backend.app.api.analytics import router as analytics_router
from backend.app.api.admin import router as admin_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("new_career")
_IS_PROD = settings.APP_ENV.lower() == "production"


@asynccontextmanager
async def lifespan(app: FastAPI):
    storage_mode = "cloud_firestore" if firebase_manager._is_live else "local_firestore"
    logger.info(f"New Career backend pronto (modo de armazenamento: {storage_mode}).")
    yield
    logger.info("Shutting down New Career backend...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Plataforma de alta precisão para monitoramento de vagas, liveness check em tempo real, CVs ATS e tracking de candidaturas.",
    version="1.1.0",
    lifespan=lifespan,
    docs_url=None if _IS_PROD else "/docs",
    redoc_url=None if _IS_PROD else "/redoc",
    openapi_url=None if _IS_PROD else "/openapi.json",
)

origins = settings.cors_origins_list
allow_wildcard = "*" in origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=not allow_wildcard,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Requested-With"],
)

_SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
_CSRF_EXEMPT_PATHS = {"/api/auth/login", "/api/auth/register", "/api/auth/logout", "/api/admin/login", "/api/admin/logout"}


@app.middleware("http")
async def csrf_guard(request: Request, call_next):
    """Cookie-authenticated state-changing requests must carry the custom header.

    Cross-site pages cannot set custom headers without a CORS preflight, which
    is only allowed for the configured origins (defence in depth on top of SameSite=Strict).
    """
    if (
        request.method not in _SAFE_METHODS
        and request.url.path.startswith("/api/")
        and request.url.path not in _CSRF_EXEMPT_PATHS
        and not request.headers.get("authorization")
        and (SESSION_COOKIE in request.cookies or ADMIN_SESSION_COOKIE in request.cookies)
        and request.headers.get(CSRF_HEADER, "").lower() != CSRF_HEADER_VALUE
    ):
        return JSONResponse(status_code=403, content={"detail": "Pedido bloqueado pela proteção CSRF."})
    return await call_next(request)

# Include API Routers
app.include_router(auth_router, prefix="/api")
app.include_router(jobs_router, prefix="/api")
app.include_router(applications_router, prefix="/api")
app.include_router(profile_router, prefix="/api")
app.include_router(scrapers_router, prefix="/api")
app.include_router(ai_router, prefix="/api")
app.include_router(cv_templates_router, prefix="/api")
app.include_router(settings_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(admin_router, prefix="/api")


@app.get("/api/health")
async def health_check():
    return {
        "status": "online",
        "project": settings.PROJECT_NAME,
        "environment": settings.APP_ENV,
        "database": "cloud_firestore" if firebase_manager._is_live else "local_firestore",
        "scrapers": ["netempregos", "google", "jobspy", "careerops_ats"],
        "liveness_checker": "active"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8000, reload=not _IS_PROD)
