# syntax=docker/dockerfile:1
# Backend New Career (FastAPI + Playwright/Chromium para geração de PDF)
# Build context: raiz do repositório (os imports usam o pacote `backend.app`).
FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PYTHONPATH=/app \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

WORKDIR /app

# libatomic1: exigida pelo driver Node do Playwright (ausente na imagem slim)
RUN apt-get update \
 && apt-get install -y --no-install-recommends libatomic1 \
 && rm -rf /var/lib/apt/lists/*

# Dependências Python (camada em cache enquanto requirements.txt não mudar)
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --root-user-action=ignore -r backend/requirements.txt \
 && python -m playwright install --with-deps chromium \
 && rm -rf /var/lib/apt/lists/*

# Código da aplicação e configuração de testes
COPY pytest.ini ./
COPY backend ./backend

# Utilizador sem privilégios + diretórios persistentes
RUN useradd --create-home --uid 1000 appuser \
 && mkdir -p /app/data /app/storage \
 && chown -R appuser:appuser /app /ms-playwright
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=4)" || exit 1

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
