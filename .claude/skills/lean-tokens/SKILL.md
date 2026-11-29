---
name: lean-tokens
description: Modo de economia máxima de tokens para pesquisar, editar e testar código sem leituras inteiras nem outputs verbosos. Ativar com /lean-tokens ou em tarefas multi-ficheiro.
---

# Protocolo Lean Tokens

Segue estas regras estritamente durante toda a tarefa para minimizar tokens de entrada e saída:

## 1. Leitura Cirúrgica (Zero Full-File Reads)
- **Localiza antes de ler:** usa sempre `Grep` (com números de linha) ou `Glob` antes de chamar `Read`.
- **Nunca leias ficheiros grandes inteiros** (ex.: `backend/app/firebase.py`, `frontend/src/i18n/locales/*.ts`, logs): usa sempre `Read` com `offset` e `limit` (<= 100 linhas).
- **Não releias** linhas já presentes no contexto salvo se o ficheiro tiver sido editado depois.
- **Ignora** `node_modules`, `.venv`, `dist`, `assets`, `storage` e lockfiles.

## 2. Pesquisa Barata em Subagents
- Se precisares de investigar 3+ ficheiros ou mapear um fluxo, lança **1 subagent `Explore` com modelo `haiku`**.
- Pede ao subagent para devolver **apenas**: caminhos, números de linha e resumo factual em <= 6 bullets (sem colar blocos de código).

## 3. Execução em Paralelo
- Faz `Read`, `Grep` e `Edit` independentes **todos no mesmo turno em paralelo** (ex.: atualizar os 7 ficheiros de idioma `en/pt/es/de/zh/ar/ko` num único turno após localizar as linhas com `Grep`).
- Usa `Edit` em vez de `Write` ao modificar ficheiros existentes.

## 4. Comandos com Output Mínimo
- Durante o trabalho, corre apenas os testes afetados e em modo silencioso:
  `PYTHONPATH=. backend/.venv/bin/pytest backend/tests/<alvo>.py -q --tb=short`
- Em builds, deploy ou git, corta logs repetitivos:
  - `npm run build 2>&1 | tail -n 15`
  - `git status -s` e `git diff --stat` (evita `git diff` completo no contexto)
- Só corras a suíte completa e `./deploy.sh` **uma única vez** após a última edição.

## 5. Resposta Curta
- Responde no máximo em **5–8 linhas** com: o que mudou (caminhos + linhas), resultado dos testes/build e commit/status. Nunca reescrevas código na resposta que já gravaste nos ficheiros.
