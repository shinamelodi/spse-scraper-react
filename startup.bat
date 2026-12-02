@echo off
echo 🚀 Starting SPSE Scraper Backend Automatically...
echo.

REM Change to your project directory
cd /d "C:\Users\BP2JK JABAR\spse-scraper-react\backend"

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found! Installing Python...
    REM Download and install Python
    curl -o python-installer.exe https://www.python.org/ftp/python/3.11.0/python-3.11.0-amd64.exe
    start /wait python-installer.exe /quiet InstallAllUsers=1 PrependPath=1
    echo ✅ Python installed
)

REM Check if required packages are installed
echo 📦 Checking/installing required packages...
pip install flask flask-cors requests beautifulsoup4 >nul 2>&1
pip install werkzeug pyjwt >nul 2>&1

REM Start backend
echo 🌐 Starting backend on http://localhost:5000...
python app.py

pause