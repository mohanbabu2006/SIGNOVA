@echo off
REM Re-train and re-evaluate the 9-greeting models (about 7 minutes on 2 CPU cores). Needs: pip install -r backend\requirements-dev.txt
cd /d "%~dp0\.."
call .venv\Scripts\activate.bat
pip install -r backend\requirements-dev.txt
python -m ai.training.train
