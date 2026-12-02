# deploy-pwa.sh
#!/bin/bash

echo "🚀 SPSE Scraper PWA Deployment Script"
echo "======================================"

# 1. Install dependencies jika perlu
echo "📦 Installing/updating dependencies..."
npm install

# 2. Build React app dengan PWA optimizations
echo "🏗️  Building React app with PWA optimizations..."
npm run build

# 3. Generate service worker dengan Workbox
echo "⚙️  Generating service worker with Workbox..."
npx workbox injectManifest workbox-config.js

# 4. Copy PWA files jika belum ada
echo "📋 Copying PWA files..."
cp public/manifest.json build/
cp public/logo192.png build/
cp public/logo512.png build/

# 5. Create offline.html jika belum ada
if [ ! -f "build/offline.html" ]; then
  echo "📄 Creating offline.html..."
  cat > build/offline.html << 'EOF'
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SPSE Scraper - Offline</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: linear-gradient(135deg, #6f42c1, #6610f2);
            color: white;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            text-align: center;
            padding: 20px;
        }
        .container {
            max-width: 500px;
        }
        h1 {
            font-size: 2.5rem;
            margin-bottom: 1rem;
        }
        p {
            font-size: 1.2rem;
            margin-bottom: 2rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <div style="font-size: 4rem; margin-bottom: 1rem;">📡</div>
        <h1>Anda Sedang Offline</h1>
        <p>Koneksi internet terputus. Fitur pencarian hanya tersedia saat online.</p>
        <p>Data yang sudah di-cache masih dapat diakses.</p>
    </div>
</body>
</html>
EOF
fi

# 6. Run Lighthouse audit (optional)
echo "📊 Running Lighthouse audit (requires Chrome)..."
if command -v lighthouse &> /dev/null; then
    npx lighthouse http://localhost:3000 --output=html --output-path=./lighthouse-report.html --chrome-flags="--headless" || echo "⚠️  Lighthouse audit skipped"
else
    echo "ℹ️  Install Lighthouse globally: npm install -g lighthouse"
fi

# 7. Check PWA requirements
echo "🔍 Checking PWA requirements..."
echo "Checking manifest.json..."
if [ -f "build/manifest.json" ]; then
    echo "✅ manifest.json found"
else
    echo "❌ manifest.json missing"
fi

echo "Checking service-worker.js..."
if [ -f "build/service-worker.js" ]; then
    echo "✅ service-worker.js found"
else
    echo "❌ service-worker.js missing"
fi

echo "Checking icons..."
if [ -f "build/logo192.png" ] && [ -f "build/logo512.png" ]; then
    echo "✅ icons found"
else
    echo "⚠️  some icons missing"
fi

# 8. Display build information
echo "📈 Build information:"
echo "   Build size:" $(du -sh build | cut -f1)
echo "   Files count:" $(find build -type f | wc -l)

# 9. Serve locally untuk testing (optional)
echo "🌐 Starting local server for testing..."
if command -v serve &> /dev/null; then
    echo "ℹ️  Server running at http://localhost:3000"
    echo "ℹ️  Press Ctrl+C to stop"
    npx serve build -p 3000
else
    echo "📦 Install serve: npm install -g serve"
    echo "📦 Then run: serve build -p 3000"
fi

echo ""
echo "🎉 PWA deployment script completed!"
echo "📁 Build directory: ./build"
echo "🚀 Ready for deployment!"