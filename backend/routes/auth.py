# backend/routes/auth.py
from flask import Blueprint, request, jsonify
import jwt
import datetime
import hashlib
from flask import current_app

auth_bp = Blueprint('auth', __name__)

# Fungsi print dengan flush
def log(msg):
    print(msg, flush=True)

# Demo users data
DEMO_USERS = {
    'ppk@demo.com': {
        'id': 1, 'name': 'PPK User', 'email': 'ppk@demo.com',
        'password': hashlib.sha256('ppk123'.encode()).hexdigest(),
        'role': 'ppk', 'company_name': 'Kementerian PUPR'
    },
    'pokja@demo.com': {
        'id': 2, 'name': 'Pokja User', 'email': 'pokja@demo.com',
        'password': hashlib.sha256('pokja123'.encode()).hexdigest(),
        'role': 'pokja', 'company_name': 'Pokja Pemilihan'
    },
    'vendor@demo.com': {
        'id': 3, 'name': 'Vendor User', 'email': 'vendor@demo.com',
        'password': hashlib.sha256('vendor123'.encode()).hexdigest(),
        'role': 'vendor', 'company_name': 'PT. Kontraktor Indonesia'
    },
    'demo@spse.com': {
        'id': 4, 'name': 'Demo User', 'email': 'demo@spse.com',
        'password': hashlib.sha256('demo123'.encode()).hexdigest(),
        'role': 'vendor', 'company_name': 'Demo Company'
    }
}

REGISTERED_USERS = {}

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token(user_id, role):
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, current_app.config['JWT_SECRET_KEY'], algorithm='HS256')

@auth_bp.route('/login', methods=['POST'])
def login():
    log("=" * 60)
    log("🔐 LOGIN - Request received")
    
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    selected_role = data.get('role')
    
    log(f"   Email: {email}")
    log(f"   Role: {selected_role}")
    
    if not email or not password:
        log("   ❌ Missing email or password")
        return jsonify({'success': False, 'message': 'Email dan password diperlukan'}), 400
    
    user = DEMO_USERS.get(email) or REGISTERED_USERS.get(email)
    
    if not user:
        log(f"   ❌ User not found: {email}")
        return jsonify({'success': False, 'message': f'Email {email} tidak ditemukan'}), 401
    
    log(f"   ✅ User found: {user['name']}")
    
    input_hash = hash_password(password)
    log(f"   Input hash: {input_hash[:20]}...")
    log(f"   Stored hash: {user['password'][:20]}...")
    
    if input_hash != user['password']:
        log(f"   ❌ Password mismatch!")
        return jsonify({'success': False, 'message': 'Password salah'}), 401
    
    if selected_role and user['role'] != selected_role:
        log(f"   ❌ Role mismatch! Expected {user['role']}, got {selected_role}")
        return jsonify({'success': False, 'message': f'Role tidak sesuai'}), 401
    
    token = generate_token(user['id'], user['role'])
    
    log(f"   ✅ LOGIN SUCCESS for: {email}")
    log("=" * 60)
    
    return jsonify({
        'success': True,
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'role': user['role'],
            'company_name': user.get('company_name', '')
        }
    })

@auth_bp.route('/register', methods=['POST'])
def register():
    log("=" * 60)
    log("📝 REGISTER - Request received")
    
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'vendor')
    company_name = data.get('company_name', '')
    
    log(f"   Name: {name}")
    log(f"   Email: {email}")
    log(f"   Role: {role}")
    
    if not all([name, email, password]):
        log("   ❌ Missing required fields")
        return jsonify({'success': False, 'message': 'Semua field harus diisi'}), 400
    
    if email in DEMO_USERS or email in REGISTERED_USERS:
        log(f"   ❌ Email already exists: {email}")
        return jsonify({'success': False, 'message': 'Email sudah terdaftar'}), 400
    
    hashed_password = hash_password(password)
    new_id = len(DEMO_USERS) + len(REGISTERED_USERS) + 1000
    
    REGISTERED_USERS[email] = {
        'id': new_id, 'name': name, 'email': email,
        'password': hashed_password, 'role': role, 'company_name': company_name
    }
    
    log(f"   ✅ REGISTER SUCCESS! User ID: {new_id}")
    log(f"   Total registered: {len(REGISTERED_USERS)}")
    log("=" * 60)
    
    return jsonify({'success': True, 'message': 'Registrasi berhasil! Silakan login.'})

@auth_bp.route('/verify', methods=['GET'])
def verify():
    log("🔑 VERIFY - Token check")
    auth_header = request.headers.get('Authorization')
    
    if not auth_header:
        log("   ❌ No token provided")
        return jsonify({'success': False, 'message': 'Token diperlukan'}), 401
    
    try:
        token = auth_header.split(' ')[1]
        payload = jwt.decode(token, current_app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
        log(f"   ✅ Token valid for user_id: {payload['user_id']}")
        return jsonify({'success': True, 'user': {'id': payload['user_id'], 'role': payload['role']}})
    except Exception as e:
        log(f"   ❌ Token invalid: {str(e)}")
        return jsonify({'success': False, 'message': 'Token invalid'}), 401