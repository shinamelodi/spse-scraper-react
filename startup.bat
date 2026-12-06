@echo off
echo Starting SPSE Scraper Backend...
echo.

cd /d "%~dp0backend"

set PYTHON_CMD=
py --version >nul 2>&1
if not errorlevel 1 set PYTHON_CMD=py
if "%PYTHON_CMD%"=="" (
    python --version >nul 2>&1
    if not errorlevel 1 set PYTHON_CMD=python
)

if "%PYTHON_CMD%"=="" (
    echo ERROR: Python not found! Install Python 3.11+ and try again.
    pause
    exit /b 1
)

echo Checking required packages...
%PYTHON_CMD% -c "import flask, flask_cors, requests, bs4, jwt, werkzeug, dotenv" >nul 2>&1
if errorlevel 1 (
    echo Installing requirements from requirements.txt...
    %PYTHON_CMD% -m pip install -r requirements.txt
)

echo Starting backend on http://127.0.0.1:5000...
%PYTHON_CMD% app.py

pause
