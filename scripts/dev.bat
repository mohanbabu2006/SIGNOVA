@echo off
REM Development: API on :8000 and hot-reloading UI on :5173
cd /d "%~dp0\.."
start "SIGNOVA API" cmd /k ".venv\Scripts\activate.bat && python -m uvicorn app.main:app --app-dir backend --reload --port 8000"
cd frontend && call npm run dev
