from fastapi import APIRouter, Depends, HTTPException, Request, Response, status, UploadFile, File
from backend.app.rate_limit import client_ip, login_failures, register_limiter, verify_email_limiter, password_reset_limiter
import os
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from backend.app.config import settings
from backend.app.schemas.auth import (
    UserRegister, UserLogin, UserResponse, TokenResponse,
    UserPreferencesUpdate, ParseCVResponse, PasswordResetRequest, PasswordResetConfirm, EmailTokenRequest,
    CareerOpsOnboardingRequest, ManualOnboardingRequest, OnboardingResultResponse
)
from backend.app.auth_utils import (
    clear_session_cookie,
    create_access_token,
    get_current_user,
    hash_password,
    set_session_cookie,
    verify_password,
)
from backend.app.firebase import firebase_manager
from backend.app.services.career_ops_importer import CareerOpsImporter
from backend.app.services.cv_parser import CVParserService
from backend.app.services.email_service import email_service
from backend.app.auth_utils import verify_password
router = APIRouter(prefix="/auth", tags=["Authentication"])

SESSION_MAX_AGE = settings.ACCESS_TOKEN_EXPIRE_DAYS * 24 * 60 * 60
MAX_ZIP_UPLOAD_BYTES = 50 * 1024 * 1024
MAX_TEXT_UPLOAD_BYTES = 2 * 1024 * 1024
MAX_CV_UPLOAD_BYTES = 15 * 1024 * 1024


async def _read_limited(upload: UploadFile, max_bytes: int) -> bytes:
    """Read an upload in chunks, rejecting it as soon as it exceeds max_bytes."""
    chunks = []
    total = 0
    while True:
        chunk = await upload.read(1024 * 1024)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise HTTPException(
                status_code=413,
                detail=f"Ficheiro excede o limite de {max_bytes // (1024 * 1024)} MB.",
            )
        chunks.append(chunk)
    return b"".join(chunks)


def _to_user_response(user: Dict[str, Any]) -> UserResponse:
    return UserResponse(
        id=user["id"],
        full_name=user["full_name"],
        email=user["email"],
        preferred_language=user.get("preferred_language", "en"),
        has_completed_onboarding=user.get("has_completed_onboarding", False),
        email_verified=user.get("email_verified", False),
        created_at=user.get("created_at")
    )


@router.post("/register", response_model=TokenResponse)
async def register(req: UserRegister, request: Request, response: Response):
    register_limiter.hit_or_raise(client_ip(request))
    existing = await firebase_manager.get_user_by_email(req.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Já existe uma conta associada a este endereço de email."
        )

    pwd_hash = hash_password(req.password)
    user = await firebase_manager.create_user(
        email=req.email,
        password_hash=pwd_hash,
        full_name=req.full_name,
        preferred_language=req.preferred_language,
    )

    token = create_access_token({"sub": user["id"], "email": user["email"], "session_version": user.get("session_version", 0)})
    await firebase_manager.record_metric("registers", user["id"])
    if settings.EMAIL_ENABLED:
        await email_service.send_welcome(user["email"], user["full_name"], user.get("preferred_language", "en"))
        verify_token = await firebase_manager.create_auth_token(user["id"], "email_verify", settings.EMAIL_TOKEN_EXPIRE_MINUTES)
        await email_service.send_action(user["email"], user["full_name"], verify_token, "verify", user.get("preferred_language", "en"))
    set_session_cookie(response, token, SESSION_MAX_AGE)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=_to_user_response(user)
    )


@router.post("/login", response_model=TokenResponse)
async def login(req: UserLogin, request: Request, response: Response):
    rl_key = f"{client_ip(request)}|{(req.email or '').strip().lower()}"
    login_failures.check(rl_key)
    user = await firebase_manager.get_user_by_email(req.email)
    if not user or not verify_password(req.password, user.get("password_hash", "")):
        login_failures.hit(rl_key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou palavra-passe incorretos."
        )

    token = create_access_token({"sub": user["id"], "email": user["email"], "session_version": user.get("session_version", 0)})
    await firebase_manager.record_metric("logins", user["id"])
    from datetime import datetime, timezone
    now_iso = datetime.now(timezone.utc).isoformat()
    await firebase_manager.update_user(user["id"], {"last_login_at": now_iso, "last_seen_at": now_iso})
    set_session_cookie(response, token, SESSION_MAX_AGE)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=_to_user_response(user)
    )


@router.post("/password-reset/request")
async def request_password_reset(req: PasswordResetRequest, request: Request):
    key = f"{client_ip(request)}|{req.email.strip().lower()}"
    password_reset_limiter.hit_or_raise(key)
    user = await firebase_manager.get_user_by_email(req.email)
    if user and settings.EMAIL_ENABLED:
        token = await firebase_manager.create_auth_token(user["id"], "password_reset", settings.EMAIL_TOKEN_EXPIRE_MINUTES)
        await email_service.send_action(user["email"], user["full_name"], token, "reset", user.get("preferred_language", "en"))
    return {"message": "Se existir uma conta com este email, receberá instruções para recuperar o acesso."}


@router.post("/password-reset/confirm")
async def confirm_password_reset(req: PasswordResetConfirm):
    password = req.password
    token = req.token
    if len(password) < 6:
        raise HTTPException(status_code=400, detail="A palavra-passe deve conter pelo menos 6 caracteres.")
    token_doc = await firebase_manager.consume_auth_token(token, "password_reset")
    if not token_doc:
        raise HTTPException(status_code=400, detail="O link é inválido, expirou ou já foi utilizado.")
    user = await firebase_manager.get_user_by_id(token_doc["user_id"])
    if not user:
        raise HTTPException(status_code=400, detail="O link é inválido, expirou ou já foi utilizado.")
    await firebase_manager.update_user(user["id"], {"password_hash": hash_password(password), "session_version": user.get("session_version", 0) + 1})
    if settings.EMAIL_ENABLED:
        await email_service.send_password_changed(user["email"], user.get("preferred_language", "en"))
    return {"message": "Palavra-passe alterada com sucesso."}


@router.post("/verify-email/confirm")
async def confirm_email(req: EmailTokenRequest):
    token = req.token
    token_doc = await firebase_manager.consume_auth_token(token, "email_verify")
    if not token_doc:
        raise HTTPException(status_code=400, detail="O link é inválido, expirou ou já foi utilizado.")
    user = await firebase_manager.update_user(token_doc["user_id"], {"email_verified": True, "email_verified_at": datetime.now(timezone.utc).isoformat()})
    if not user:
        raise HTTPException(status_code=400, detail="O link é inválido, expirou ou já foi utilizado.")
    return {"message": "Email confirmado com sucesso."}


@router.post("/verify-email/request")
async def request_email_verification(request: Request, current_user: Dict[str, Any] = Depends(get_current_user)):
    verify_email_limiter.hit_or_raise(f"{client_ip(request)}|{current_user['id']}")
    if not current_user.get("email_verified") and settings.EMAIL_ENABLED:
        token = await firebase_manager.create_auth_token(current_user["id"], "email_verify", settings.EMAIL_TOKEN_EXPIRE_MINUTES)
        await email_service.send_action(current_user["email"], current_user["full_name"], token, "verify", current_user.get("preferred_language", "en"))
    return {"message": "Se necessário, enviámos um novo email de confirmação."}


@router.post("/logout")
async def logout(response: Response):
    """Clear the HttpOnly session cookie."""
    clear_session_cookie(response)
    return {"ok": True}


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return _to_user_response(current_user)


@router.patch("/me/language", response_model=UserResponse)
async def update_my_language(
    req: UserPreferencesUpdate,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    updated = await firebase_manager.update_user(
        current_user["id"],
        {"preferred_language": req.preferred_language}
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Utilizador não encontrado.")
    return _to_user_response(updated)


@router.post("/onboarding/career-ops", response_model=OnboardingResultResponse)
async def onboarding_career_ops(
    req: CareerOpsOnboardingRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    if not settings.ALLOW_LOCAL_DIR_IMPORT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Importação direta de diretórios do servidor está desativada por segurança. Utilize o upload de ZIP ou o Modo Privacidade."
        )
    result = await CareerOpsImporter.import_from_directory(req.directory_path, current_user["id"])
    await firebase_manager.record_metric("onboarding_completed", current_user["id"])
    return OnboardingResultResponse(**result)


@router.post("/onboarding/upload-zip", response_model=OnboardingResultResponse)
async def onboarding_upload_zip(
    zip_file: UploadFile = File(...),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Modo Rápido: Upload de arquivo ZIP completo da pasta Career-Ops."""
    filename = (zip_file.filename or "").lower()
    if not filename.endswith(".zip"):
        raise HTTPException(status_code=400, detail="Por favor envie um ficheiro com formato .zip válido.")

    content = await _read_limited(zip_file, MAX_ZIP_UPLOAD_BYTES)
    result = await CareerOpsImporter.import_from_zip(content, current_user["id"])
    await firebase_manager.record_metric("onboarding_completed", current_user["id"])
    return OnboardingResultResponse(**result)


@router.post("/onboarding/upload-privacy", response_model=OnboardingResultResponse)
async def onboarding_upload_privacy(
    cv_file: UploadFile = File(..., description="Ficheiro cv.md"),
    profile_file: Optional[UploadFile] = File(None, description="Ficheiro config/profile.yml"),
    applications_file: Optional[UploadFile] = File(None, description="Ficheiro data/applications.md"),
    output_zip: Optional[UploadFile] = File(None, description="Ficheiro ZIP com os PDFs da pasta output/"),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Modo de Privacidade: Upload individual dos ficheiros Markdown/YAML e apenas a pasta output em ZIP."""
    cv_bytes = await _read_limited(cv_file, MAX_TEXT_UPLOAD_BYTES)
    cv_content = cv_bytes.decode("utf-8", errors="replace")

    profile_content = None
    if profile_file:
        prof_bytes = await _read_limited(profile_file, MAX_TEXT_UPLOAD_BYTES)
        profile_content = prof_bytes.decode("utf-8", errors="replace")

    applications_content = None
    if applications_file:
        apps_bytes = await _read_limited(applications_file, MAX_TEXT_UPLOAD_BYTES)
        applications_content = apps_bytes.decode("utf-8", errors="replace")

    output_zip_bytes = None
    if output_zip:
        output_zip_bytes = await _read_limited(output_zip, MAX_ZIP_UPLOAD_BYTES)

    result = await CareerOpsImporter.import_from_files(
        user_id=current_user["id"],
        cv_content=cv_content,
        profile_content=profile_content,
        applications_content=applications_content,
        output_zip_bytes=output_zip_bytes
    )
    await firebase_manager.record_metric("onboarding_completed", current_user["id"])
    return OnboardingResultResponse(**result)


@router.post("/onboarding/parse-cv", response_model=ParseCVResponse)
async def onboarding_parse_cv(
    cv_file: UploadFile = File(...),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Converte o CV anexado (PDF, DOCX, MD, TXT, HTML) para Markdown e extrai todos os dados para confirmação."""
    content = await _read_limited(cv_file, MAX_CV_UPLOAD_BYTES)
    user_keys = await firebase_manager.get_user_settings(current_user["id"])
    parsed = await CVParserService.parse_cv_upload(
        filename=cv_file.filename or "cv.pdf",
        content=content,
        user_doc=current_user,
        user_keys=user_keys,
    )
    return ParseCVResponse(**parsed)


@router.post("/onboarding/manual", response_model=OnboardingResultResponse)
async def onboarding_manual(
    req: ManualOnboardingRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    user_id = current_user["id"]
    cv_md = req.initial_cv_text or ""
    if cv_md.strip():
        user_storage_dir = os.path.join(settings.STORAGE_DIR, "users", user_id)
        os.makedirs(user_storage_dir, exist_ok=True)
        with open(os.path.join(user_storage_dir, "master_cv.md"), "w", encoding="utf-8") as f:
            f.write(cv_md)

    resolved_name = (req.full_name or "").strip() or current_user["full_name"]
    profile_dict = {
        "id": 1,
        "user_id": user_id,
        "full_name": resolved_name,
        "headline": req.headline or "Profissional em Transição / Procura Ativa",
        "email": (req.email or "").strip() or current_user["email"],
        "phone": req.phone,
        "location": req.location or settings.DEFAULT_COUNTRY,
        "linkedin_url": req.linkedin_url or None,
        "github_url": req.github_url or None,
        "portfolio_url": req.portfolio_url or None,
        "summary": req.summary or "Perfil profissional inicial criado na plataforma New Career.",
        "skills": req.initial_skills or [],
        "experiences": req.experiences or [],
        "educations": req.educations or [],
        "certifications": req.certifications or [],
        "projects": req.projects or [],
        "languages": req.languages or [],
        "verified_facts": req.verified_facts or [],
        "master_cv_text": cv_md
    }
    await firebase_manager.save_profile(user_id, profile_dict)
    await firebase_manager.update_user(user_id, {"has_completed_onboarding": True})
    await firebase_manager.record_metric("onboarding_completed", user_id)

    return OnboardingResultResponse(
        success=True,
        message="Perfil inicial configurado com sucesso!",
        experiences_count=len(req.experiences or []),
        educations_count=len(req.educations or []),
        skills_count=len(req.initial_skills),
        jobs_count=0,
        applications_count=0,
        cv_base_loaded=bool(cv_md.strip()),
        profile_name=resolved_name
    )
