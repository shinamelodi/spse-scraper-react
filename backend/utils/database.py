"""
Database utilities
"""
import sqlite3
from werkzeug.security import generate_password_hash
from config import Config


def get_db_connection():
    """Membuat koneksi database"""
    conn = sqlite3.connect(Config.DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def _ensure_user_columns(cursor):
    """Pastikan tabel users memiliki kolom role dan company_name (migrasi aman)."""
    cursor.execute("PRAGMA table_info(users)")
    existing_cols = {row[1] for row in cursor.fetchall()}
    if 'role' not in existing_cols:
        cursor.execute("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'vendor'")
    if 'company_name' not in existing_cols:
        cursor.execute("ALTER TABLE users ADD COLUMN company_name TEXT DEFAULT ''")


def init_db():
    """Initialize SQLite database"""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Users table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT DEFAULT 'vendor',
        company_name TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP
    )
    ''')
    _ensure_user_columns(cursor)

    # Saved searches table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS saved_searches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        search_type TEXT NOT NULL,
        query TEXT NOT NULL,
        parameters TEXT NOT NULL,
        result_count INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    # Analytics table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS analytics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        session_id TEXT,
        page_url TEXT,
        search_type TEXT,
        search_query TEXT,
        result_count INTEGER,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    # Favorites table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        favorite_type TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    # Search history table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS search_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        search_type TEXT NOT NULL,
        query TEXT NOT NULL,
        result_count INTEGER DEFAULT 0,
        lpse_code TEXT,
        saved_results TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    # User activities table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS user_activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        activity_type TEXT NOT NULL,
        activity_data TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    # Checklist packages table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS checklist_packages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        package_id TEXT NOT NULL,
        package_name TEXT NOT NULL DEFAULT '',
        role TEXT NOT NULL DEFAULT 'vendor',
        module TEXT NOT NULL DEFAULT '',
        items_json TEXT NOT NULL DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, role, module, package_id),
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    conn.commit()
    conn.close()


def create_demo_user():
    """Create demo users if not exists"""
    demo_accounts = [
        ('ppk@demo.com', 'ppk123', 'PPK User', 'ppk', 'Kementerian PUPR'),
        ('pokja@demo.com', 'pokja123', 'Pokja User', 'pokja', 'Pokja Pemilihan'),
        ('vendor@demo.com', 'vendor123', 'Vendor User', 'vendor', 'PT. Kontraktor Indonesia'),
        ('demo@spse.com', 'demo123', 'Demo User', 'vendor', 'Demo Company'),
    ]
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        for email, raw_pw, name, role, company_name in demo_accounts:
            cursor.execute("SELECT id, role FROM users WHERE email = ?", (email,))
            existing = cursor.fetchone()
            if not existing:
                cursor.execute(
                    'INSERT INTO users (email, password, name, role, company_name) VALUES (?, ?, ?, ?, ?)',
                    (email, generate_password_hash(raw_pw), name, role, company_name)
                )
            elif not existing['role']:
                cursor.execute(
                    'UPDATE users SET role = ?, company_name = ? WHERE id = ?',
                    (role, company_name, existing['id'])
                )

        conn.commit()
        conn.close()
        print("✅ Demo users ready (demo@spse.com, ppk@demo.com, pokja@demo.com, vendor@demo.com)")
    except Exception as e:
        print(f"❌ Error creating demo users: {e}")


def get_user_by_email(email):
    """Get user by email"""
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    conn.close()
    return user


def get_user_by_id(user_id):
    """Get user by ID"""
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    return user
