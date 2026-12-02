@echo off
echo 🚀 Starting SPSE Scraper Backend in Production Mode

REM Load environment variables
if exist .env (
    for /f "tokens=1,2 delims==" %%a in (.env) do (
        set %%a=%%b
    )
    echo ✅ Loaded environment variables from .env
) else (
    echo ⚠️ Warning: .env file not found
)

REM Check required environment variables
if "%SECRET_KEY%"=="" (
    echo ❌ ERROR: SECRET_KEY not set in environment
    pause
    exit /b 1
)

if "%JWT_SECRET_KEY%"=="" (
    echo ❌ ERROR: JWT_SECRET_KEY not set in environment
    pause
    exit /b 1
)

REM Create logs directory
if not exist logs mkdir logs

echo 📊 Environment: %FLASK_ENV%
echo 🔗 Host: 0.0.0.0:5000
echo 👷 Workers: 4
echo ⏱️ Timeout: 120 seconds

REM Start with waitress (Windows)
pip install waitress
waitress-serve --host=0.0.0.0 --port=5000 wsgi:app