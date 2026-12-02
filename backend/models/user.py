"""
User model
"""
from utils.database import get_db_connection

class User:
    @staticmethod
    def create(email, password, name):
        """Create new user"""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
            (email, password, name)
        )
        user_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return user_id
    
    @staticmethod
    def update_last_login(user_id):
        """Update user's last login"""
        conn = get_db_connection()
        conn.execute(
            'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
            (user_id,)
        )
        conn.commit()
        conn.close()
    
    @staticmethod
    def update_profile(user_id, name):
        """Update user profile"""
        conn = get_db_connection()
        conn.execute(
            'UPDATE users SET name = ? WHERE id = ?',
            (name, user_id)
        )
        conn.commit()
        conn.close()
    
    @staticmethod
    def update_password(user_id, hashed_password):
        """Update user password"""
        conn = get_db_connection()
        conn.execute(
            'UPDATE users SET password = ? WHERE id = ?',
            (hashed_password, user_id)
        )
        conn.commit()
        conn.close()