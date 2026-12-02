"""
Favorites routes
"""
from flask import Blueprint, request, jsonify
from utils.auth import token_required
from services.favorite_service import FavoriteService

favorites_bp = Blueprint('favorites', __name__)
favorite_service = FavoriteService()

@favorites_bp.route('', methods=['GET'])
@token_required
def api_get_favorites(current_user):
    """Get user favorites"""
    try:
        favorite_type = request.args.get('type', 'all')
        
        favorites = favorite_service.get_favorites(current_user['id'], favorite_type)
        
        return jsonify({
            'status': 'success',
            'data': favorites,
            'total': len(favorites)
        })
        
    except Exception as e:
        print(f"❌ [Favorites] Get error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500

@favorites_bp.route('', methods=['POST'])
@token_required
def api_add_favorite(current_user):
    """Add a favorite"""
    try:
        data = request.get_json()
        favorite_type = data.get('type', 'vendor')
        favorite_data = data.get('data', {})
        
        if not favorite_data:
            return jsonify({'status': 'error', 'message': 'Data favorite diperlukan'}), 400
        
        favorite_id, message = favorite_service.add_favorite(
            current_user['id'], 
            favorite_type, 
            favorite_data
        )
        
        if not favorite_id:
            return jsonify({'status': 'error', 'message': message}), 400
        
        return jsonify({
            'status': 'success',
            'message': message,
            'favorite_id': favorite_id
        })
        
    except Exception as e:
        print(f"❌ [Favorites] Add error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500

@favorites_bp.route('/<int:favorite_id>', methods=['DELETE'])
@token_required
def api_remove_favorite(current_user, favorite_id):
    """Remove a favorite"""
    try:
        rows_deleted = favorite_service.remove_favorite(favorite_id, current_user['id'])
        
        if rows_deleted == 0:
            return jsonify({'status': 'error', 'message': 'Favorite tidak ditemukan'}), 404
        
        return jsonify({
            'status': 'success',
            'message': 'Dihapus dari favorit'
        })
        
    except Exception as e:
        print(f"❌ [Favorites] Remove error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500