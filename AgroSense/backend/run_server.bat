@echo off
REM Run Agro Sense backend using the venv Python (so Flask and sklearn are available)
cd /d "%~dp0"
echo Starting Agro Sense backend...
"venv\Scripts\python.exe" app.py
pause
