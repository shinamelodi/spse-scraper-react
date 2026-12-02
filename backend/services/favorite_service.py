"""
Favorite service
"""
import json
from models.favorite import Favorite

class FavoriteService:
    def __init__(self):
        pass
    
    def get_favorites(self, user_id, favorite_type='all'):
        """Get user favorites"""
        favorites = Favorite.get_by_user(user_id, favorite_type)
        
        favorites_list = []
        for fav in favorites:
            favorites_list.append({
                'id': fav['id'],
                'favorite_type': fav['favorite_type'],
                'data': json.loads(fav['data']) if fav['data'] else {},
                'created_at': fav['created_at']
            })
        
        return favorites_list
    
    def add_favorite(self, user_id, favorite_type, favorite_data):
        """Add a favorite"""
        # Check if already favorited
        if Favorite.exists(user_id, favorite_type, favorite_data):
            return None, 'Sudah di favorit'
        
        favorite_id = Favorite.create(user_id, favorite_type, favorite_data)
        return favorite_id, 'Ditambahkan ke favorit'
    
    def remove_favorite(self, favorite_id, user_id):
        """Remove a favorite"""
        rows_deleted = Favorite.delete(favorite_id, user_id)
        return rows_deleted