"""
Analytics routes
"""
from flask import Blueprint, request, jsonify
from utils.auth import token_required
from services.analytics_service import AnalyticsService

analytics_bp = Blueprint('analytics', __name__)
analytics_service = AnalyticsService()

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