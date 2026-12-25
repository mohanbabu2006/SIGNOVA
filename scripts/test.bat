@echo off
cd /d "%~dp0\.."
call .venv\Scripts\activate.bat
pip install -r backend\requirements-dev.txt
python -m pytest tests -q
cd frontend && call npm test
