"""
Analytics model
"""
import json
from utils.database import get_db_connection

class Analytics:
    @staticmethod
    def track(user_id, session_id, page_url, search_type, search_query, result_count):
        """Track user analytics"""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            '''INSERT INTO analytics 
               (user_id, session_id, page_url, search_type, search_query, result_count) 
               VALUES (?, ?, ?, ?, ?, ?)''',
            (user_id, session_id, page_url, search_type, search_query, result_count)
        )
        conn.commit()
        conn.close()
    
    @staticmethod
    def get_dashboard_stats(user_id):
        """Get dashboard statistics for user"""
        conn = get_db_connection()
        
        # Get basic stats
        total_searches = conn.execute(
            '''SELECT COUNT(*) as count FROM saved_searches 
               WHERE user_id = ?''',
            (user_id,)
        ).fetchone()['count']
        
        # Get searches by type
        searches_by_type = conn.execute(
            '''SELECT search_type, COUNT(*) as count 
               FROM saved_searches 
               WHERE user_id = ? 
               GROUP BY search_type''',
            (user_id,)
        ).fetchall()
        
        # Get top searches
        top_searches = conn.execute(
            '''SELECT query, COUNT(*) as count 
               FROM saved_searches 
               WHERE user_id = ? 
               GROUP BY query 
               ORDER BY count DESC 
               LIMIT 10''',
            (user_id,)
        ).fetchall()
        
        # Get recent activity
        recent_activity = conn.execute(
            '''SELECT page_url, search_type, search_query, timestamp 
               FROM analytics 
               WHERE user_id = ? 
               ORDER BY timestamp DESC 
               LIMIT 10''',
            (user_id,)
        ).fetchall()
        
        conn.close()
        
        return {
            'total_searches': total_searches,
            'searches_by_type': searches_by_type,
            'top_searches': top_searches,
            'recent_activity': recent_activity
        }