# backend/routes/activities.py
import json
from flask import Blueprint, request, jsonify
from utils.database import get_db_connection
from utils.auth import token_required

activities_bp = Blueprint('activities', __name__)

@activities_bp.route('', methods=['GET'])
@activities_bp.route('/', methods=['GET'])
@token_required
def get_activities(current_user):
    """Get user activities"""
    user_id = current_user['id']
    db = get_db_connection()
    try:
        cursor = db.cursor()
        limit = request.args.get('limit', 50, type=int)

        cursor.execute('''
            SELECT id, activity_type, activity_data, created_at
            FROM user_activities
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT ?
        ''', (user_id, limit))

        activities = []
        for row in cursor.fetchall():
            activities.append({
                'id': row['id'],
                'type': row['activity_type'],
                'data': json.loads(row['activity_data']) if row['activity_data'] else {},
                'createdAt': row['created_at']
            })

        return jsonify({'success': True, 'activities': activities})
    finally:
        db.close()

@activities_bp.route('', methods=['POST'])
@activities_bp.route('/', methods=['POST'])
@token_required
def log_activity(current_user):
    """Log user activity"""
    user_id = current_user['id']
    data = request.get_json() or {}
    db = get_db_connection()
    try:
        cursor = db.cursor()
        cursor.execute('''
            INSERT INTO user_activities (user_id, activity_type, activity_data)
            VALUES (?, ?, ?)
        ''', (user_id, data.get('type', ''), json.dumps(data.get('data', {}))))

        db.commit()
        return jsonify({'success': True})
    finally:
        db.close()