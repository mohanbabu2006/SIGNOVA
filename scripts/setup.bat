@echo off
REM One-time setup on Windows. Needs Python 3.10-3.13 and Node.js 18+ on PATH.
cd /d "%~dp0\.."
python -m venv .venv || goto :err
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r backend\requirements.txt || goto :err
cd frontend
call npm install --no-audit --no-fund || goto :err
call npm run build || goto :err
cd ..
if not exist .env copy .env.example .env
echo.
echo Setup finished. Start the app with scripts\run.bat
exit /b 0
:err
echo Setup failed. See the message above.
exit /b 1
