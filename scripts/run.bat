@echo off
cd /d "%~dp0\.."
call .venv\Scripts\activate.bat
echo SIGNOVA: open http://localhost:8000  (Ctrl+C to stop)
python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
