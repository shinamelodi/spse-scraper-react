# backend/routes/checklist.py
import json
from flask import Blueprint, jsonify, request
from utils.auth import token_required
from utils.database import get_db_connection

checklist_bp = Blueprint('checklist', __name__)


@checklist_bp.route('/packages', methods=['GET'])
@token_required
def get_packages(current_user):
    """Get all checklist packages for current user"""
    role = request.args.get('role')
    module = request.args.get('module')

    conn = get_db_connection()
    try:
        query = 'SELECT package_id, package_name, role, module, items_json, updated_at FROM checklist_packages WHERE user_id = ?'
        params = [current_user['id']]
        if role:
            query += ' AND role = ?'
            params.append(role)
        if module:
            query += ' AND module = ?'
            params.append(module)
        query += ' ORDER BY updated_at DESC'

        rows = conn.execute(query, params).fetchall()
        packages = []
        for row in rows:
            items = json.loads(row['items_json']) if row['items_json'] else {}
            packages.append({
                'id': row['package_id'],
                'name': row['package_name'],
                'role': row['role'],
                'module': row['module'],
                'items': items,
                'lastUpdated': row['updated_at'],
            })
        return jsonify({'success': True, 'packages': packages})
    finally:
        conn.close()


@checklist_bp.route('/progress', methods=['GET'])
@token_required
def get_progress(current_user):
    """Get checklist progress for a package"""
    package_id = request.args.get('packageId', '')
    role = request.args.get('role', 'vendor')
    module = request.args.get('module', '')

    conn = get_db_connection()
    try:
        row = conn.execute(
            '''SELECT package_name, items_json, updated_at
               FROM checklist_packages
               WHERE user_id = ? AND role = ? AND module = ? AND package_id = ?''',
            (current_user['id'], role, module, package_id)
        ).fetchone()
        if not row:
            return jsonify({'success': True, 'items': {}, 'packageName': ''})
        return jsonify({
            'success': True,
            'packageName': row['package_name'],
            'items': json.loads(row['items_json']) if row['items_json'] else {},
            'lastUpdated': row['updated_at'],
        })
    finally:
        conn.close()


def _upsert_checklist_progress(user_id, data):
    package_id = str(data.get('packageId') or '').strip()
    package_name = data.get('packageName', '')
    role = data.get('role', 'vendor')
    module = data.get('module', '')
    items = data.get('items', {})

    if not package_id:
        return jsonify({'success': False, 'error': 'packageId diperlukan'}), 400

    conn = get_db_connection()
    try:
        conn.execute(
            '''INSERT INTO checklist_packages (user_id, package_id, package_name, role, module, items_json, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
               ON CONFLICT(user_id, role, module, package_id)
               DO UPDATE SET
                 package_name = excluded.package_name,
                 items_json = excluded.items_json,
                 updated_at = CURRENT_TIMESTAMP''',
            (user_id, package_id, package_name, role, module, json.dumps(items))
        )
        conn.commit()
        return jsonify({'success': True})
    finally:
        conn.close()


@checklist_bp.route('/progress', methods=['POST'])
@checklist_bp.route('/sync', methods=['POST'])
@token_required
def save_progress(current_user):
    """Save or sync checklist progress for a package"""
    return _upsert_checklist_progress(current_user['id'], request.get_json() or {})


@checklist_bp.route('/packages', methods=['POST'])
@token_required
def create_package(current_user):
    """Create or update a checklist package"""
    return _upsert_checklist_progress(current_user['id'], request.get_json() or {})


@checklist_bp.route('/packages/<package_id>', methods=['DELETE'])
@token_required
def delete_package(current_user, package_id):
    """Delete checklist package"""
    role = request.args.get('role')
    module = request.args.get('module')

    conn = get_db_connection()
    try:
        query = 'DELETE FROM checklist_packages WHERE user_id = ? AND package_id = ?'
        params = [current_user['id'], package_id]
        if role:
            query += ' AND role = ?'
            params.append(role)
        if module:
            query += ' AND module = ?'
            params.append(module)
        conn.execute(query, params)
        conn.commit()
        return jsonify({'success': True})
    finally:
        conn.close()
