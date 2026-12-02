"""
Routes untuk history pencarian pengguna
"""
import csv
import io
import json
from datetime import datetime
from flask import Blueprint, request, jsonify
from utils.auth import token_required
from utils.database import get_db_connection
from models.history import SearchHistory

history_bp = Blueprint('history', __name__)


def _get_user_id(current_user):
    return current_user['id'] if current_user else None


@history_bp.route('/history', methods=['GET'])
@token_required
def get_search_history(current_user):
    """Get search history for current user"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        limit = request.args.get('limit', 50, type=int)
        page = request.args.get('page', 1, type=int)
        search_type = request.args.get('type')
        days = request.args.get('days', 30, type=int)
        offset = (page - 1) * limit

        conn = get_db_connection()
        try:
            cursor = conn.cursor()

            where_clauses = ["user_id = ?"]
            params = [user_id]

            if search_type and search_type != 'all':
                where_clauses.append("search_type = ?")
                params.append(search_type)

            if days:
                where_clauses.append("created_at >= datetime('now', ?)")
                params.append(f'-{days} days')

            where_sql = " AND ".join(where_clauses)

            cursor.execute(
                f"SELECT * FROM search_history WHERE {where_sql} ORDER BY created_at DESC LIMIT ? OFFSET ?",
                params + [limit, offset]
            )
            rows = cursor.fetchall()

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

            cursor.execute(f"SELECT COUNT(*) FROM search_history WHERE {where_sql}", params)
            total = cursor.fetchone()[0]
        finally:
            conn.close()

        return jsonify({
            'success': True,
            'history': history,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total,
                'pages': (total + limit - 1) // limit if limit > 0 else 0
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@history_bp.route('/history', methods=['POST'])
@token_required
def save_search(current_user):
    """Save a search to history"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        data = request.get_json() or {}
        if 'search_type' not in data or 'query' not in data:
            return jsonify({
                'success': False,
                'error': 'Missing required fields: search_type and query'
            }), 400

        history_id = SearchHistory.create(
            user_id=user_id,
            search_type=data['search_type'],
            query=data['query'],
            result_count=data.get('result_count', 0),
            lpse_code=data.get('lpse_code'),
            saved_results=data.get('results')
        )

        if history_id:
            return jsonify({
                'success': True,
                'message': 'Search saved to history',
                'history_id': history_id
            })
        return jsonify({'success': False, 'error': 'Failed to save search history'}), 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@history_bp.route('/history/<int:history_id>', methods=['GET'])
@token_required
def get_history_detail(current_user, history_id):
    """Get detail of a specific search history"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        conn = get_db_connection()
        try:
            cursor = conn.cursor()
            cursor.execute(
                "SELECT * FROM search_history WHERE id = ? AND user_id = ?",
                (history_id, user_id)
            )
            row = cursor.fetchone()
        finally:
            conn.close()

        if not row:
            return jsonify({'success': False, 'error': 'History not found'}), 404

        try:
            query_data = json.loads(row['query']) if row['query'] else {}
        except Exception:
            query_data = {}

        try:
            results_data = json.loads(row['saved_results']) if row['saved_results'] else None
        except Exception:
            results_data = []

        return jsonify({
            'success': True,
            'history': {
                'id': row['id'],
                'search_type': row['search_type'],
                'query': query_data,
                'result_count': row['result_count'],
                'lpse_code': row['lpse_code'],
                'saved_results': results_data,
                'created_at': row['created_at']
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@history_bp.route('/history/<int:history_id>', methods=['DELETE'])
@token_required
def delete_history(current_user, history_id):
    """Delete a search history entry"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        deleted = SearchHistory.delete_by_id(history_id, user_id)
        return jsonify({'success': True, 'deleted': deleted})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@history_bp.route('/clear', methods=['POST'])
@history_bp.route('/history/clear', methods=['POST'])
@token_required
def clear_history(current_user):
    """Clear all search history for current user"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        success = SearchHistory.clear_user_history(user_id)
        return jsonify({'success': success, 'message': 'Search history cleared'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@history_bp.route('/stats', methods=['GET'])
@history_bp.route('/history/stats', methods=['GET'])
@token_required
def get_stats(current_user):
    """Get search statistics for current user"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        stats = SearchHistory.get_stats(user_id)
        return jsonify({'success': True, 'stats': stats})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@history_bp.route('/recent', methods=['GET'])
@history_bp.route('/history/recent', methods=['GET'])
@token_required
def get_recent_history(current_user):
    """Get recent search history (last 10 searches)"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        history = SearchHistory.get_by_user(user_id, limit=10, offset=0)
        return jsonify({'success': True, 'history': history})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@history_bp.route('/export', methods=['GET'])
@history_bp.route('/history/export', methods=['GET'])
@token_required
def export_history(current_user):
    """Export search history as CSV"""
    try:
        user_id = _get_user_id(current_user)
        if not user_id:
            return jsonify({'success': False, 'error': 'User not found'}), 401

        history = SearchHistory.get_by_user(user_id, limit=1000, offset=0)
        if not history:
            return jsonify({'success': False, 'error': 'No history to export'}), 404

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(['ID', 'Type', 'Query', 'Results', 'LPSE', 'Date'])

        for item in history:
            query_str = json.dumps(item['query']) if item['query'] else ''
            writer.writerow([
                item['id'],
                item['search_type'],
                query_str,
                item['result_count'],
                item['lpse_code'] or '',
                item['created_at']
            ])

        csv_content = output.getvalue()
        output.close()

        return jsonify({
            'success': True,
            'csv': csv_content,
            'filename': f'search_history_{datetime.now().strftime("%Y%m%d")}.csv'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
