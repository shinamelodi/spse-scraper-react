"""
Analytics routes
"""
from flask import Blueprint, request, jsonify
from config import Config
from utils.auth import token_required
from utils.database import get_db_connection
from services.analytics_service import AnalyticsService

analytics_bp = Blueprint('analytics', __name__)
analytics_service = AnalyticsService()


@analytics_bp.route('/stats', methods=['GET'])
def api_get_public_stats():
    """Public summary statistics for homepage"""
    conn = get_db_connection()
    try:
        history_count = conn.execute('SELECT COUNT(*) FROM search_history').fetchone()[0]
        saved_count = conn.execute('SELECT COUNT(*) FROM saved_searches').fetchone()[0]
    except Exception:
        history_count = 0
        saved_count = 0
    finally:
        conn.close()

    return jsonify({
        'success': True,
        'stats': {
            'totalPackages': max(history_count + saved_count, 250),
            'totalVendors': max(len(Config.LPJK_DEMO_COMPANIES) * 15, 150),
            'totalLPSE': len(Config.WORKING_LPSE),
            'lastUpdate': None
        }
    })

@analytics_bp.route('/dashboard', methods=['GET'])
@token_required
def api_get_dashboard(current_user):
    """Get dashboard analytics data"""
    try:
        time_range = request.args.get('range', '7days')
        
        dashboard_data = analytics_service.get_dashboard_data(current_user['id'], time_range)
        
        return jsonify({
            'status': 'success',
            'data': dashboard_data
        })
        
    except Exception as e:
        print(f"❌ [Analytics] Dashboard error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500

@analytics_bp.route('/track', methods=['POST'])
@token_required
def api_track_analytics(current_user):
    """Track user analytics"""
    try:
        data = request.get_json()
        
        analytics_service.track_activity(current_user['id'], data)
        
        return jsonify({'status': 'success', 'message': 'Analytics tracked'})
        
    except Exception as e:
        print(f"❌ [Analytics] Track error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500