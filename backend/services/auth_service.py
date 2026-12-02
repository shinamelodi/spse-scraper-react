import jwt
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
from models.user import User
from utils.error_handler import AppError
from utils.logger import get_logger
from config import Config

logger = get_logger(__name__)

class AuthService:
    def __init__(self):
        self.jwt_secret = Config.JWT_SECRET_KEY
    
    def register(self, email: str, password: str, name: str) -> dict:
        """Register new user"""
        try:
            # Validate input
            if not email or not password or not name:
                raise AppError("Email, password, dan nama diperlukan", status_code=400)
            
            if len(password) < 6:
                raise AppError("Password minimal 6 karakter", status_code=400)
            
            # Check if user exists
            existing_user = User.get_by_email(email)
            if existing_user:
                raise AppError("Email sudah terdaftar", status_code=400)
            
            # Create new user
            user = User(email=email, name=name)
            user.set_password(password)
            user.save()
            
            # Generate JWT token
            token = self._generate_token(user.id)
            
            logger.info(f"User registered: {email}")
            return {
                'user': user.to_dict(),
                'token': token
            }
            
        except AppError:
            raise
        except Exception as e:
            logger.error(f"Registration error: {e}")
            raise AppError("Server error during registration", status_code=500)
    
    def login(self, email: str, password: str) -> dict:
        """Login user"""
        try:
            # Validate input
            if not email or not password:
                raise AppError("Email dan password diperlukan", status_code=400)
            
            # Get user
            user = User.get_by_email(email)
            if not user:
                raise AppError("Email atau password salah", status_code=401)
            
            # Check password
            if not user.check_password(password):
                raise AppError("Email atau password salah", status_code=401)
            
            # Update last login
            user.update_last_login()
            
            # Generate JWT token
            token = self._generate_token(user.id)
            
            logger.info(f"User logged in: {email}")
            return {
                'user': user.to_dict(),
                'token': token
            }
            
        except AppError:
            raise
        except Exception as e:
            logger.error(f"Login error: {e}")
            raise AppError("Server error during login", status_code=500)
    
    def get_current_user(self, token: str) -> User:
        """Get current user from JWT token"""
        try:
            if not token:
                raise AppError("Token is missing", status_code=401)
            
            # Decode token
            data = jwt.decode(token, self.jwt_secret, algorithms=["HS256"])
            user_id = data.get('user_id')
            
            if not user_id:
                raise AppError("Invalid token", status_code=401)
            
            # Get user
            user = User.get_by_id(user_id)
            if not user:
                raise AppError("User not found", status_code=404)
            
            return user
            
        except jwt.ExpiredSignatureError:
            raise AppError("Token has expired", status_code=401)
        except jwt.InvalidTokenError:
            raise AppError("Invalid token", status_code=401)
        except AppError:
            raise
        except Exception as e:
            logger.error(f"Token validation error: {e}")
            raise AppError("Token validation error", status_code=500)
    
    def update_profile(self, user_id: int, name: str) -> dict:
        """Update user profile"""
        try:
            if not name:
                raise AppError("Nama diperlukan", status_code=400)
            
            user = User.get_by_id(user_id)
            if not user:
                raise AppError("User not found", status_code=404)
            
            user.name = name
            user.save()
            
            logger.info(f"Profile updated for user: {user.email}")
            return user.to_dict()
            
        except AppError:
            raise
        except Exception as e:
            logger.error(f"Profile update error: {e}")
            raise AppError("Server error during profile update", status_code=500)
    
    def change_password(self, user_id: int, current_password: str, new_password: str) -> bool:
        """Change user password"""
        try:
            if not current_password or not new_password:
                raise AppError("Current password dan new password diperlukan", status_code=400)
            
            if len(new_password) < 6:
                raise AppError("Password baru minimal 6 karakter", status_code=400)
            
            user = User.get_by_id(user_id)
            if not user:
                raise AppError("User not found", status_code=404)
            
            # Check current password
            if not user.check_password(current_password):
                raise AppError("Password saat ini salah", status_code=401)
            
            # Update password
            user.set_password(new_password)
            user.save()
            
            logger.info(f"Password changed for user: {user.email}")
            return True
            
        except AppError:
            raise
        except Exception as e:
            logger.error(f"Password change error: {e}")
            raise AppError("Server error during password change", status_code=500)
    
    def _generate_token(self, user_id: int) -> str:
        """Generate JWT token"""
        payload = {
            'user_id': user_id,
            'exp': datetime.utcnow() + timedelta(days=7)
        }
        return jwt.encode(payload, self.jwt_secret, algorithm="HS256")

auth_service = AuthService()