# backend/routes/auth.py
import datetime
import jwt
from flask import Blueprint, current_app, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash
from utils.auth import token_required
from utils.database import get_db_connection, get_user_by_email

auth_bp = Blueprint('auth', __name__)


def _serialize_user(user_row):
    return {
        'id': user_row['id'],
        'name': user_row['name'],
        'email': user_row['email'],
        'role': user_row['role'] or 'vendor',
        'company_name': user_row['company_name'] or '',
        'created_at': user_row['created_at'],
    }


def generate_token(user_id, role):
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, current_app.config['JWT_SECRET_KEY'], algorithm='HS256')


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    selected_role = data.get('role')

    if not email or not password:
        return jsonify({'success': False, 'message': 'Email dan password diperlukan'}), 400

    user = get_user_by_email(email)
    if not user or not check_password_hash(user['password'], password):
        return jsonify({'success': False, 'message': 'Email atau password salah'}), 401

    user_role = user['role'] or 'vendor'
    if selected_role and user_role != selected_role:
        return jsonify({'success': False, 'message': 'Role tidak sesuai'}), 401

    conn = get_db_connection()
    try:
        conn.execute('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', (user['id'],))
        conn.commit()
    finally:
        conn.close()

    token = generate_token(user['id'], user_role)
    return jsonify({
        'success': True,
        'status': 'success',
        'token': token,
        'user': _serialize_user(user)
    })


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    role = data.get('role', 'vendor')
    company_name = (data.get('company_name') or '').strip()

    if not all([name, email, password]):
        return jsonify({'success': False, 'message': 'Semua field harus diisi'}), 400

    if len(password) < 6:
        return jsonify({'success': False, 'message': 'Password minimal 6 karakter'}), 400

    if role not in ('ppk', 'pokja', 'vendor'):
        role = 'vendor'

    if get_user_by_email(email):
        return jsonify({'success': False, 'message': 'Email sudah terdaftar'}), 400

    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO users (email, password, name, role, company_name) VALUES (?, ?, ?, ?, ?)',
            (email, generate_password_hash(password), name, role, company_name)
        )
        conn.commit()
        new_id = cursor.lastrowid
    finally:
        conn.close()

    return jsonify({
        'success': True,
        'status': 'success',
        'message': 'Registrasi berhasil! Silakan login.',
        'user_id': new_id
    }), 201


@auth_bp.route('/verify', methods=['GET'])
@auth_bp.route('/me', methods=['GET'])
@token_required
def verify(current_user):
    return jsonify({
        'success': True,
        'status': 'success',
        'user': _serialize_user(current_user) if 'email' in current_user.keys() else {
            'id': current_user['id'],
            'role': current_user.get('role', 'vendor')
        }
    })


@auth_bp.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    data = request.get_json() or {}
    name = (data.get('name') or '').strip()
    company_name = (data.get('company_name') or '').strip()

    if len(name) < 2:
        return jsonify({'success': False, 'message': 'Nama minimal 2 karakter'}), 400

    conn = get_db_connection()
    try:
        conn.execute(
            'UPDATE users SET name = ?, company_name = ? WHERE id = ?',
            (name, company_name, current_user['id'])
        )
        conn.commit()
        updated = conn.execute('SELECT * FROM users WHERE id = ?', (current_user['id'],)).fetchone()
    finally:
        conn.close()

    return jsonify({
        'success': True,
        'message': 'Profil berhasil diperbarui',
        'user': _serialize_user(updated)
    })


@auth_bp.route('/change-password', methods=['POST'])
@token_required
def change_password(current_user):
    data = request.get_json() or {}
    current_password = data.get('currentPassword') or data.get('current_password') or ''
    new_password = data.get('newPassword') or data.get('new_password') or ''

    if not current_password or not new_password:
        return jsonify({'success': False, 'message': 'Password lama dan baru diperlukan'}), 400

    if len(new_password) < 6:
        return jsonify({'success': False, 'message': 'Password baru minimal 6 karakter'}), 400

    if not check_password_hash(current_user['password'], current_password):
        return jsonify({'success': False, 'message': 'Password saat ini salah'}), 401

    conn = get_db_connection()
    try:
        conn.execute(
            'UPDATE users SET password = ? WHERE id = ?',
            (generate_password_hash(new_password), current_user['id'])
        )
        conn.commit()
    finally:
        conn.close()

    return jsonify({'success': True, 'message': 'Password berhasil diubah'})
