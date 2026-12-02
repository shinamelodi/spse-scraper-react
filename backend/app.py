# backend/app.py
import sys
import os
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from utils.logger import setup_logger
from utils.database import init_db, create_demo_user

# ============================================================
# KONFIGURASI LOGGING LENGKAP
# ============================================================

# Buat folder logs jika belum ada
if not os.path.exists('logs'):
    os.makedirs('logs')

# Konfigurasi logging ke file dan console
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s | %(levelname)s | %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S',
    handlers=[
        logging.StreamHandler(),  # Output ke terminal
        logging.FileHandler('logs/app.log', encoding='utf-8')  # Output ke file
    ]
)

# Matikan log dari library lain yang terlalu berisik
logging.getLogger('werkzeug').setLevel(logging.WARNING)
logging.getLogger('urllib3').setLevel(logging.WARNING)

logger = logging.getLogger(__name__)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def create_app():
    """Factory function untuk membuat aplikasi Flask"""
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(Config)
    
    # Setup CORS
    CORS(app, resources={r"/*": {"origins": Config.CORS_ORIGINS}}, supports_credentials=True)
    
    # Setup logging
    setup_logger(app)
    
    # Initialize database
    with app.app_context():
        init_db()
        create_demo_user()
    
    # Register blueprints
    register_blueprints(app)
    
    # ============================================================
    # MIDDLEWARE UNTUK LOG SEMUA REQUEST
    # ============================================================
    
        # Middleware sederhana untuk log semua request
    @app.before_request
    def log_request():
        print(f"\n{'='*60}", flush=True)
        print(f"📥 {request.method} {request.path}", flush=True)
        if request.is_json:
            data = request.get_json(silent=True)
            if isinstance(data, dict):
                safe_data = dict(data)
                if 'password' in safe_data:
                    safe_data['password'] = '***'
                print(f"   Body: {safe_data}", flush=True)
        print(f"{'='*60}", flush=True)
    
    @app.after_request
    def log_response(response):
        print(f"📤 Response: {response.status_code} {request.method} {request.path}\n", flush=True)
        return response
    
    @app.after_request
    def log_response_info(response):
        """Log semua response yang keluar"""
        logger.info(f"📤 RESPONSE: {response.status_code} {request.method} {request.path}")
        logger.info("=" * 60)
        return response
    
    return app

def register_blueprints(app):
    """Register semua blueprint"""
    from routes.auth import auth_bp
    from routes.search import search_bp
    from routes.lpse import lpse_bp
    from routes.lpjk import lpjk_bp
    from routes.analytics import analytics_bp
    from routes.favorites import favorites_bp
    from routes.proxy import proxy_bp
    from routes.history import history_bp
    from routes.checklist import checklist_bp
    from routes.activities import activities_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(search_bp, url_prefix='/api')
    app.register_blueprint(lpse_bp, url_prefix='/api/lpse')
    app.register_blueprint(lpjk_bp, url_prefix='/api/lpjk')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(favorites_bp, url_prefix='/api/favorites')
    app.register_blueprint(proxy_bp, url_prefix='/api/proxy')
    app.register_blueprint(history_bp, url_prefix='/api/history')
    app.register_blueprint(checklist_bp, url_prefix='/api/checklist')
    app.register_blueprint(activities_bp, url_prefix='/api/activities')

# Create app instance
app = create_app()

# Import untuk health check
from datetime import datetime

# Register root routes
@app.route('/')
def index():
    logger.info("🏠 Root endpoint accessed")
    return "Procurement Insight Backend v9.0 - 2026 Support dengan Authentication System"

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    from config import Config
    logger.info("💓 Health check endpoint accessed")
    
    return {
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '9.0 - 2026 Support + Auth System',
        'features': [
            'paket_search',
            'rekanan_search',
            'multi_lpse_search',
            'react_api',
            'retry_mechanism',
            '2026_support',
            'fixed_parsing',
            'user_authentication',
            'saved_searches',
            'analytics_dashboard',
            'favorites_system',
            'lpjk_sbu_search',
            'proxy_routes'
        ],
        'auth_enabled': True,
        'lpse_count': len(Config.get_lpse_database()),
        'working_lpse': Config.WORKING_LPSE,
        'supported_years': Config.SUPPORTED_YEARS,
        'current_year': datetime.now().year,
        'demo_user': 'demo@spse.com / demo123'
    }

@app.route('/api/test', methods=['GET'])
def api_test():
    """Test endpoint untuk React app"""
    from config import Config
    logger.info("🧪 Test endpoint accessed")
    
    return {
        'status': 'connected',
        'message': 'Backend Python aktif dan terhubung dengan React v9.0',
        'timestamp': datetime.now().isoformat(),
        'version': '9.0 - 2026 Support + Auth System',
        'supported_years': Config.SUPPORTED_YEARS
    }

if __name__ == '__main__':
    print("=" * 80)
    print("🚀 APLIKASI PENCARIAN PAKET & REKANAN TENDER SPSE v9.0")
    print("=" * 80)
    print("🔗 Backend Python: http://127.0.0.1:5000")
    print("🎯 Versi: 9.0 - Modular Architecture")
    print("📅 TAHUN YANG DIDUKUNG:", Config.SUPPORTED_YEARS)
    print("👤 USER SYSTEM: Demo user: demo@spse.com / demo123")
    print("📝 Logging aktif - semua aktivitas akan tercatat di terminal")
    print("=" * 80)
    print("")
    print("⚠️  Tekan CTRL+C untuk menghentikan server")
    print("")
    
    # Matikan debug mode untuk menghindari double instance
    app.run(debug=False, port=5000, host='127.0.0.1', threaded=True)