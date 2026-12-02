"""
Favorite model
"""
import json
from utils.database import get_db_connection

class Favorite:
    @staticmethod
    def create(user_id, favorite_type, data):
        """Create a favorite"""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO favorites (user_id, favorite_type, data) VALUES (?, ?, ?)',
            (user_id, favorite_type, json.dumps(data))
        )
        favorite_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return favorite_id
    
    @staticmethod
    def get_by_user(user_id, favorite_type='all'):
        """Get favorites for user"""
        conn = get_db_connection()
        
        if favorite_type == 'all':
            favorites = conn.execute(
                '''SELECT * FROM favorites 
                   WHERE user_id = ? 
                   ORDER BY created_at DESC''',
                (user_id,)
            ).fetchall()
        else:
            favorites = conn.execute(
                '''SELECT * FROM favorites 
                   WHERE user_id = ? AND favorite_type = ? 
                   ORDER BY created_at DESC''',
                (user_id, favorite_type)
            ).fetchall()
        
        conn.close()
        return favorites
    
    @staticmethod
    def delete(favorite_id, user_id):
        """Delete a favorite"""
        conn = get_db_connection()
        result = conn.execute(
            'DELETE FROM favorites WHERE id = ? AND user_id = ?',
            (favorite_id, user_id)
        )
        conn.commit()
        conn.close()
        return result.rowcount
    
    @staticmethod
    def exists(user_id, favorite_type, data):
        """Check if favorite already exists"""
        conn = get_db_connection()
        existing = conn.execute(
            '''SELECT * FROM favorites 
               WHERE user_id = ? AND favorite_type = ? AND data = ?''',
            (user_id, favorite_type, json.dumps(data))
        ).fetchone()
        conn.close()
        return existing is not None