"""
Authentication module
Handles user authentication and authorization
"""
import jwt
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
import logging
from .database import get_user_by_email, create_user, get_user_by_id
from functools import wraps
from flask import request, jsonify

logger = logging.getLogger(__name__)

class AuthService:
    """Service for authentication operations"""
    
    def __init__(self, secret_key='jwt-super-secret-key-2026-change-in-production'):
        self.secret_key = secret_key
    
    def register_user(self, email: str, password: str, name: str):
        """Register new user"""
        try:
            # Check if user exists
            existing_user = get_user_by_email(email)
            if existing_user:
                return None, "Email sudah terdaftar"
            
            # Hash password
            hashed_password = generate_password_hash(password)
            
            # Create user
            user_id = create_user(email, hashed_password, name)
            
            # Generate token
            token = self.generate_token(user_id)
            
            return {
                'id': user_id,
                'email': email,
                'name': name,
                'token': token
            }, None
        
        except Exception as e:
            logger.error(f"Registration error: {e}")
            return None, "Server error"
    
    def login_user(self, email: str, password: str):
        """Login user"""
        try:
            # Get user
            user = get_user_by_email(email)
            if not user:
                return None, "Email atau password salah"
            
            # Check password
            if not check_password_hash(user['password'], password):
                return None, "Email atau password salah"
            
            # Generate token
            token = self.generate_token(user['id'])
            
            return {
                'id': user['id'],
                'email': user['email'],
                'name': user['name'],
                'token': token,
                'created_at': user['created_at']
            }, None
        
        except Exception as e:
            logger.error(f"Login error: {e}")
            return None, "Server error"
    
    def generate_token(self, user_id: int):
        """Generate JWT token"""
        payload = {
            'user_id': user_id,
            'exp': datetime.utcnow() + timedelta(days=7)
        }
        return jwt.encode(payload, self.secret_key, algorithm="HS256")
    
    def verify_token(self, token: str):
        """Verify JWT token"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=["HS256"])
            user_id = payload['user_id']
            user = get_user_by_id(user_id)
            return user
        except jwt.ExpiredSignatureError:
            return None, "Token has expired"
        except jwt.InvalidTokenError:
            return None, "Invalid token"
        except Exception as e:
            logger.error(f"Token verification error: {e}")
            return None, "Token verification failed"

# Global auth service instance
auth_service = AuthService()

# Decorator for protected routes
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
        
        user, error = auth_service.verify_token(token)
        if error:
            return jsonify({'status': 'error', 'message': error}), 401
        
        if not user:
            return jsonify({'status': 'error', 'message': 'User not found!'}), 401
        
        # Convert Row to dict
        user_dict = {key: user[key] for key in user.keys()}
        return f(user_dict, *args, **kwargs)
    
    return decorated