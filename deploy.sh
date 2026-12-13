#!/usr/bin/env bash
# Deploy de produção New Career via Docker Compose (backend + web/Caddy)
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

APP_UID=1000
SITE="$(grep -E '^SITE_ADDRESS=' .env 2>/dev/null | tail -n 1 | cut -d= -f2- || true)"
SITE="${SITE:-career.andydias.pt}"

if docker info >/dev/null 2>&1; then
  DOCKER=(docker)
elif sudo -n docker info >/dev/null 2>&1; then
  DOCKER=(sudo -n docker)
else
  echo "ERRO: Docker indisponível (instale o Docker ou adicione o utilizador ao grupo docker)." >&2
  exit 1
fi
COMPOSE=("${DOCKER[@]}" compose --profile prod)

echo "==> [1/7] Preparando dados persistentes (data/, storage/, secrets/)..."
mkdir -p data storage secrets
if [ -f new_career.db ] && [ ! -f data/new_career.db ]; then
  cp -p new_career.db data/new_career.db
  echo "Base de dados copiada para data/new_career.db (o original foi mantido)."
fi
if [ -f firebase-credentials.json ] && [ ! -f secrets/firebase-credentials.json ]; then
  cp -p firebase-credentials.json secrets/firebase-credentials.json
  chmod 600 secrets/firebase-credentials.json
  echo "Credenciais Firebase copiadas para secrets/."
fi
for dir in data storage secrets; do
  if [ -n "$(find "$dir" ! -uid "$APP_UID" -print -quit)" ]; then
    sudo -n chown -R "$APP_UID:$APP_UID" "$dir"
  fi
done

echo "==> [2/7] Construindo imagens..."
"${COMPOSE[@]}" build

echo "==> [3/7] Executando testes do backend (contentor isolado, sem volumes)..."
# O .env não entra na imagem; os testes de admin precisam de ADMIN_EMAIL/ADMIN_PASSWORD_HASH.
# O conftest.py força BD/storage temporários e USE_FIREBASE=false, por isso é seguro.
ENV_ARGS=()
if [ -f .env ]; then
  ENV_ARGS=(--env-file .env)
fi
"${DOCKER[@]}" run --rm "${ENV_ARGS[@]}" new-career-backend:latest python -m pytest backend/tests/ -v

echo "==> [4/7] Validando Caddyfile..."
"${DOCKER[@]}" run --rm -e SITE_ADDRESS="$SITE" \
  -v "$ROOT_DIR/Caddyfile:/etc/caddy/Caddyfile:ro" \
  new-career-web:latest caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile

echo "==> [5/7] Desativando serviços systemd antigos (se ainda ativos)..."
if command -v systemctl >/dev/null 2>&1; then
  for unit in new-career-backend caddy; do
    if systemctl is-enabled --quiet "$unit" 2>/dev/null || systemctl is-active --quiet "$unit" 2>/dev/null; then
      sudo -n systemctl disable --now "$unit"
      echo "$unit desativado."
    fi
  done
fi

echo "==> [6/7] Subindo contentores..."
"${COMPOSE[@]}" up -d --remove-orphans
# Recria a leitura do Caddyfile montado (um git pull substitui o ficheiro)
"${COMPOSE[@]}" restart web
"${DOCKER[@]}" image prune -f >/dev/null || true

echo "==> [7/7] Verificando saúde da aplicação..."
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8000/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done
curl -fsS http://127.0.0.1:8000/api/health && echo ""

if [[ "$SITE" != *.* ]]; then
  ROOT_CODE="$(curl -sS -o /dev/null -w "%{http_code}" --max-time 10 http://127.0.0.1/ || echo "000")"
  API_CODE="$(curl -sS -o /dev/null -w "%{http_code}" --max-time 10 http://127.0.0.1/api/health || echo "000")"
  echo "http://127.0.0.1/ -> HTTP $ROOT_CODE"
  echo "http://127.0.0.1/api/health -> HTTP $API_CODE"
else
  RESOLVE_ARGS=()
  if ! getent ahostsv4 "$SITE" >/dev/null 2>&1; then
    CF_IP="$(dig @1.1.1.1 +short "$SITE" A | head -n 1 || true)"
    if [ -n "$CF_IP" ]; then
      RESOLVE_ARGS=(--resolve "$SITE:443:${CF_IP}")
    fi
  fi
  ROOT_CODE="$(curl -4 -sS "${RESOLVE_ARGS[@]}" -o /dev/null -w "%{http_code}" --max-time 10 "https://$SITE/" || echo "000")"
  API_CODE="$(curl -4 -sS "${RESOLVE_ARGS[@]}" -o /dev/null -w "%{http_code}" --max-time 10 "https://$SITE/api/health" || echo "000")"
  echo "https://$SITE/ -> HTTP $ROOT_CODE"
  echo "https://$SITE/api/health -> HTTP $API_CODE"
fi

if [ "$ROOT_CODE" != "200" ] || [ "$API_CODE" != "200" ]; then
  echo "ERRO: verificação HTTP falhou (ROOT=$ROOT_CODE, API=$API_CODE)" >&2
  "${COMPOSE[@]}" logs --tail 30 backend web >&2 || true
  exit 1
fi

echo "==> Deploy concluído com sucesso!"
