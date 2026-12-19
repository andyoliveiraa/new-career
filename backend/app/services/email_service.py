import asyncio
import html
import logging
from email.message import EmailMessage
from typing import Optional

from backend.app.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    async def send(self, recipient: str, subject: str, text: str, html_body: str) -> bool:
        if not settings.EMAIL_ENABLED:
            return False
        if settings.EMAIL_PROVIDER == "fake":
            logger.info("Email capturado pelo provider fake para %s: %s", recipient, subject)
            return True
        if settings.EMAIL_PROVIDER != "ses":
            logger.error("Provider de email desconhecido: %s", settings.EMAIL_PROVIDER)
            return False
        try:
            import boto3
            client = boto3.client("ses", region_name=settings.AWS_REGION)
            await asyncio.to_thread(
                client.send_email,
                Source=f"{settings.EMAIL_FROM_NAME} <{settings.EMAIL_FROM}>",
                Destination={"ToAddresses": [recipient]},
                ReplyToAddresses=[settings.EMAIL_REPLY_TO] if settings.EMAIL_REPLY_TO else [],
                Message={
                    "Subject": {"Data": subject, "Charset": "UTF-8"},
                    "Body": {
                        "Text": {"Data": text, "Charset": "UTF-8"},
                        "Html": {"Data": html_body, "Charset": "UTF-8"},
                    },
                },
            )
            return True
        except Exception:
            logger.exception("Falha ao enviar email transacional")
            return False

    async def send_welcome(self, email: str, name: str, language: str) -> bool:
        greeting = f"Olá, {name}!" if language == "pt" else f"Welcome, {name}!"
        subject = "Bem-vindo ao New Career" if language == "pt" else "Welcome to New Career"
        text = f"{greeting}\n\nA sua conta foi criada com sucesso. Entre em {settings.EMAIL_BASE_URL} para começar."
        body = f"<p>{html.escape(greeting)}</p><p>A sua conta foi criada com sucesso.</p><p><a href=\"{html.escape(settings.EMAIL_BASE_URL)}\">Abrir New Career</a></p>"
        return await self.send(email, subject, text, body)

    async def send_action(self, email: str, name: str, token: str, action: str, language: str) -> bool:
        pt = language == "pt"
        if action == "verify":
            subject = "Confirme o seu email — New Career" if pt else "Confirm your email — New Career"
            path = "/verify-email"
            intro = f"Olá, {name}. Confirme o seu endereço de email para proteger a sua conta." if pt else f"Hello, {name}. Confirm your email address to protect your account."
        else:
            subject = "Recupere a sua palavra-passe — New Career" if pt else "Reset your password — New Career"
            path = "/reset-password"
            intro = f"Olá, {name}. Recebemos um pedido para alterar a sua palavra-passe." if pt else f"Hello, {name}. We received a request to change your password."
        url = f"{settings.EMAIL_BASE_URL.rstrip('/')}{path}?token={token}"
        expiry = f"Este link expira em {settings.EMAIL_TOKEN_EXPIRE_MINUTES} minutos." if pt else f"This link expires in {settings.EMAIL_TOKEN_EXPIRE_MINUTES} minutes."
        text = f"{intro}\n\n{url}\n\n{expiry}"
        body = f"<p>{html.escape(intro)}</p><p><a href=\"{html.escape(url)}\">{html.escape(subject)}</a></p><p>{html.escape(expiry)}</p>"
        return await self.send(email, subject, text, body)

    async def send_password_changed(self, email: str, language: str) -> bool:
        pt = language == "pt"
        subject = "A sua palavra-passe foi alterada" if pt else "Your password was changed"
        text = "A palavra-passe da sua conta New Career foi alterada. Se não reconhece esta ação, contacte o suporte." if pt else "Your New Career password was changed. Contact support if you did not make this change."
        return await self.send(email, subject, text, f"<p>{html.escape(text)}</p>")


email_service = EmailService()
