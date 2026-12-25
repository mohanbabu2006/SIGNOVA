#!/usr/bin/env sh
# Linux/macOS equivalent of setup.bat + run.bat
set -e
cd "$(dirname "$0")/.."
python3 -m venv .venv && . .venv/bin/activate
pip install -r backend/requirements.txt
(cd frontend && npm install --no-audit --no-fund && npm run build)
[ -f .env ] || cp .env.example .env
python -m uvicorn app.main:app --app-dir backend --port 8000
