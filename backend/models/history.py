"""
Model untuk search history
"""
import json
from datetime import datetime
from utils.database import get_db_connection

class SearchHistory:
    @staticmethod
    def create(user_id, search_type, query, result_count=0, lpse_code=None, saved_results=None):
        """Save a search to history"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query_json = json.dumps(query) if query else '{}'
        results_json = json.dumps(saved_results) if saved_results else None
        
        cursor.execute("""
            INSERT INTO search_history 
            (user_id, search_type, query, result_count, lpse_code, saved_results, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (user_id, search_type, query_json, result_count, lpse_code, results_json, datetime.now()))
        
        history_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return history_id
    
    @staticmethod
    def get_by_user(user_id, limit=50, offset=0):
        """Get search history for a user"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT * FROM search_history 
            WHERE user_id = ? 
            ORDER BY created_at DESC 
            LIMIT ? OFFSET ?
        """, (user_id, limit, offset))
        
        rows = cursor.fetchall()
        conn.close()
        
        history = []
        for row in rows:
            history.append({
                'id': row['id'],
                'search_type': row['search_type'],
                'query': json.loads(row['query']) if row['query'] else {},
                'result_count': row['result_count'],
                'lpse_code': row['lpse_code'],
                'created_at': row['created_at']
            })
        
        return history
    
    @staticmethod
    def delete_by_id(history_id, user_id):
        """Delete a specific search history"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            DELETE FROM search_history 
            WHERE id = ? AND user_id = ?
        """, (history_id, user_id))
        
        deleted = cursor.rowcount > 0
        conn.commit()
        conn.close()
        
        return deleted

    @staticmethod
    def get_stats(user_id):
        """Get search statistics for user"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Get stats by search type
        cursor.execute("""
            SELECT 
                search_type,
                COUNT(*) as count,
                AVG(result_count) as avg_results
            FROM search_history 
            WHERE user_id = ? 
            GROUP BY search_type
        """, (user_id,))
        
        type_stats = cursor.fetchall()
        
        # Get recent activity
        cursor.execute("""
            SELECT 
                DATE(created_at) as date,
                COUNT(*) as searches
            FROM search_history 
            WHERE user_id = ? AND created_at >= date('now', '-30 days')
            GROUP BY DATE(created_at)
            ORDER BY date DESC
        """, (user_id,))
        
        activity = cursor.fetchall()
        
        # Get most frequent LPSE
        cursor.execute("""
            SELECT 
                lpse_code,
                COUNT(*) as searches
            FROM search_history 
            WHERE user_id = ? AND lpse_code IS NOT NULL
            GROUP BY lpse_code
            ORDER BY searches DESC
            LIMIT 10
        """, (user_id,))
        
        top_lpse = cursor.fetchall()
        
        conn.close()
        
        return {
            'by_type': [
                {
                    'type': row['search_type'],
                    'count': row['count'],
                    'avg_results': row['avg_results'] or 0
                } for row in type_stats
            ],
            'recent_activity': [
                {
                    'date': row['date'],
                    'searches': row['searches']
                } for row in activity
            ],
            'top_lpse': [
                {
                    'lpse_code': row['lpse_code'],
                    'searches': row['searches']
                } for row in top_lpse
            ]
        }
    
    @staticmethod
    def clear_user_history(user_id):
        """Clear all search history for user"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            DELETE FROM search_history WHERE user_id = ?
        """, (user_id,))
        
        conn.commit()
        conn.close()
        
        return True