"""
Analytics service
"""
from datetime import datetime, timedelta
from models.analytics import Analytics

class AnalyticsService:
    def __init__(self):
        pass
    
    def track_activity(self, user_id, data):
        """Track user activity"""
        session_id = data.get('session_id', '')
        page_url = data.get('page_url', '')
        search_type = data.get('search_type', '')
        search_query = data.get('search_query', '')
        result_count = data.get('result_count', 0)
        
        Analytics.track(user_id, session_id, page_url, search_type, search_query, result_count)
        
        return True
    
    def get_dashboard_data(self, user_id, time_range='7days'):
        """Get dashboard data for user"""
        stats = Analytics.get_dashboard_stats(user_id)
        
        # Format searches by type
        searches_type_data = {}
        for row in stats['searches_by_type']:
            searches_type_data[row['search_type']] = row['count']
        
        # Format top searches
        top_searches_list = []
        for row in stats['top_searches']:
            top_searches_list.append({
                'query': row['query'],
                'count': row['count']
            })
        
        # Format recent activity
        recent_activity_list = []
        for row in stats['recent_activity']:
            recent_activity_list.append({
                'page_url': row['page_url'],
                'search_type': row['search_type'],
                'search_query': row['search_query'],
                'timestamp': row['timestamp']
            })
        
        return {
            'summary': {
                'total_searches': stats['total_searches'],
                'vendors_tracked': searches_type_data.get('vendor', 0),
                'packages_found': searches_type_data.get('package', 0),
                'export_count': 0  # Placeholder
            },
            'searches_by_type': searches_type_data,
            'top_searches': top_searches_list,
            'recent_activity': recent_activity_list,
            'favorite_lpse': 'Kementerian PU'  # Placeholder
        }