"""
Authentication utilities - JWT decorator
"""
import jwt
from functools import wraps
from flask import request, jsonify
from config import Config
from utils.database import get_user_by_id

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        # Check for token in headers
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]
        
        if not token:
            return jsonify({'status': 'error', 'message': 'Token is missing!'}), 401
        
        try:
            data = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=["HS256"])
            current_user = get_user_by_id(data['user_id'])
            if current_user is None:
                current_user = {
                    'id': data['user_id'],
                    'role': data.get('role', 'vendor')
                }
        except jwt.ExpiredSignatureError:
            return jsonify({'status': 'error', 'message': 'Token has expired!'}), 401
        except Exception as e:
            print(f"JWT decode error: {e}")
            return jsonify({'status': 'error', 'message': 'Token is invalid!'}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated