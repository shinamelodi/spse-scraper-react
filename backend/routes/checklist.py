# backend/routes/checklist.py - Simple version
from flask import Blueprint, request, jsonify, g, current_app
from functools import wraps
import jwt

checklist_bp = Blueprint('checklist', __name__)

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        
        if not auth_header:
            return jsonify({'error': 'Token diperlukan'}), 401
        
        try:
            token = auth_header.split(' ')[1]
            payload = jwt.decode(token, current_app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
            g.user_id = payload['user_id']
            g.user_role = payload.get('role', 'vendor')
        except Exception as e:
            return jsonify({'error': f'Token invalid: {str(e)}'}), 401
        
        return f(*args, **kwargs)
    
    return decorated_function

@checklist_bp.route('/packages', methods=['GET'])
@login_required
def get_packages():
    """Get all checklist packages - Simple version"""
    try:
        role = request.args.get('role')
        module = request.args.get('module')
        
        print(f"GET /packages - user_id: {g.user_id}, role: {role}, module: {module}")
        
        # Untuk sementara, kembalikan array kosong
        return jsonify({
            'success': True,
            'packages': []
        })
        
    except Exception as e:
        print(f"Error in get_packages: {str(e)}")
        return jsonify({'success': True, 'packages': []})

@checklist_bp.route('/progress', methods=['GET'])
@login_required
def get_progress():
    """Get checklist progress - Simple version"""
    try:
        return jsonify({'success': True, 'items': {}})
    except Exception as e:
        return jsonify({'success': True, 'items': {}})

@checklist_bp.route('/progress', methods=['POST'])
@login_required
def save_progress():
    """Save checklist progress - Simple version"""
    try:
        print(f"POST /progress - data received")
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@checklist_bp.route('/packages', methods=['POST'])
@login_required
def create_package():
    """Create package - Simple version"""
    try:
        data = request.get_json()
        print(f"POST /packages - data: {data}")
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@checklist_bp.route('/packages/<package_id>', methods=['DELETE'])
@login_required
def delete_package(package_id):
    """Delete package - Simple version"""
    try:
        print(f"DELETE /packages/{package_id}")
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@checklist_bp.route('/sync', methods=['POST'])
@login_required
def sync_all():
    """Sync all data - Simple version"""
    try:
        print(f"POST /sync - data received")
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500