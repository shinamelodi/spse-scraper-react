"""
Search model
"""
import json
from utils.database import get_db_connection

class SavedSearch:
    @staticmethod
    def create(user_id, search_type, query, parameters, result_count):
        """Save a search"""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            '''INSERT INTO saved_searches 
               (user_id, search_type, query, parameters, result_count) 
               VALUES (?, ?, ?, ?, ?)''',
            (user_id, search_type, query, json.dumps(parameters), result_count)
        )
        search_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return search_id
    
    @staticmethod
    def get_by_user(user_id):
        """Get all saved searches for user"""
        conn = get_db_connection()
        searches = conn.execute(
            '''SELECT * FROM saved_searches 
               WHERE user_id = ? 
               ORDER BY created_at DESC''',
            (user_id,)
        ).fetchall()
        conn.close()
        return searches
    
    @staticmethod
    def delete(search_id, user_id):
        """Delete a saved search"""
        conn = get_db_connection()
        result = conn.execute(
            'DELETE FROM saved_searches WHERE id = ? AND user_id = ?',
            (search_id, user_id)
        )
        conn.commit()
        conn.close()
        return result.rowcount