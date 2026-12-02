@echo off
echo ========================================
echo SPSE Scraper PWA Build Script
echo ========================================
echo.

echo 1. Cleaning old build...
if exist build rmdir /s /q build

echo 2. Building React app (with warnings disabled)...
set DISABLE_ESLINT_PLUGIN=true
call npm run build

echo 3. Checking build...
if not exist "build\index.html" (
    echo ❌ Build failed!
    pause
    exit /b 1
)

echo 4. Copying PWA files...
copy public\manifest.json build\ >nul
copy public\*.png build\ >nul
if exist public\offline.html copy public\offline.html build\ >nul

echo 5. Generating service worker with Workbox...
if exist "workbox-config.js" (
    echo Using workbox-config.js...
    npx workbox generateSW workbox-config.js
    if %errorlevel% neq 0 (
        echo ⚠️ Workbox generateSW failed, trying injectManifest...
        npx workbox injectManifest workbox-config.js
    )
) else (
    echo ℹ️ Creating default service worker...
    copy public\service-worker.js build\ >nul
)

echo 6. Creating PWA verification files...
echo > build\sw.js "// Service Worker"
echo > build\robots.txt "User-agent: *\nAllow: /"
echo > build\sitemap.xml "<?xml version='1.0' encoding='UTF-8'?>\n<urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'>\n  <url>\n    <loc>http://localhost:3000/</loc>\n  </url>\n</urlset>"

echo 7. Verifying build structure...
echo Build directory structure:
dir build /b

echo.
echo ✅ PWA Build Complete!
echo 📁 Build directory: %CD%\build
echo 📊 Total size: 
for /f "tokens=3" %%a in ('dir /s build ^| find "File(s)"') do echo %%a bytes
echo.
echo 🌐 To test PWA:
echo 1. Install serve: npm install -g serve
echo 2. Run: serve -s build -p 3000
echo 3. Open: http://localhost:3000
echo 4. Check: Chrome DevTools -> Application -> PWA
echo.
pause