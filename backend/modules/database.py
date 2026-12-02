"""
Database module for SPSE Scraper
Handles SQLite database operations
"""
import sqlite3
from contextlib import contextmanager
import logging

logger = logging.getLogger(__name__)

@contextmanager
def db_connection():
    """Context manager for database connection"""
    conn = sqlite3.connect('spse_scraper.db')
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()

def init_database():
    """Initialize database tables"""
    with db_connection() as conn:
        cursor = conn.cursor()
        
        # Users table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
        ''')
        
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
        
        logger.info("✅ Database tables initialized")

def get_user_by_email(email):
    """Get user by email"""
    with db_connection() as conn:
        user = conn.execute(
            'SELECT * FROM users WHERE email = ?',
            (email,)
        ).fetchone()
        return user

def get_user_by_id(user_id):
    """Get user by ID"""
    with db_connection() as conn:
        user = conn.execute(
            'SELECT * FROM users WHERE id = ?',
            (user_id,)
        ).fetchone()
        return user

def create_user(email, password_hash, name):
    """Create new user"""
    with db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
            (email, password_hash, name)
        )
        user_id = cursor.lastrowid
        return user_id

def save_search(user_id, search_type, query, parameters, result_count):
    """Save user search"""
    with db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            '''INSERT INTO saved_searches 
               (user_id, search_type, query, parameters, result_count) 
               VALUES (?, ?, ?, ?, ?)''',
            (user_id, search_type, query, parameters, result_count)
        )
        search_id = cursor.lastrowid
        return search_id

def get_user_searches(user_id, limit=50):
    """Get user's saved searches"""
    with db_connection() as conn:
        searches = conn.execute(
            '''SELECT * FROM saved_searches 
               WHERE user_id = ? 
               ORDER BY created_at DESC 
               LIMIT ?''',
            (user_id, limit)
        ).fetchall()
        return searches

def track_analytics(user_id, session_id, page_url, search_type, search_query, result_count):
    """Track user analytics"""
    with db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            '''INSERT INTO analytics 
               (user_id, session_id, page_url, search_type, search_query, result_count) 
               VALUES (?, ?, ?, ?, ?, ?)''',
            (user_id, session_id, page_url, search_type, search_query, result_count)
        )

def add_favorite(user_id, favorite_type, data):
    """Add to favorites"""
    with db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO favorites (user_id, favorite_type, data) VALUES (?, ?, ?)',
            (user_id, favorite_type, data)
        )
        favorite_id = cursor.lastrowid
        return favorite_id

def get_favorites(user_id, favorite_type=None):
    """Get user favorites"""
    with db_connection() as conn:
        if favorite_type:
            favorites = conn.execute(
                '''SELECT * FROM favorites 
                   WHERE user_id = ? AND favorite_type = ? 
                   ORDER BY created_at DESC''',
                (user_id, favorite_type)
            ).fetchall()
        else:
            favorites = conn.execute(
                '''SELECT * FROM favorites 
                   WHERE user_id = ? 
                   ORDER BY created_at DESC''',
                (user_id,)
            ).fetchall()
        return favorites

def remove_favorite(favorite_id, user_id):
    """Remove from favorites"""
    with db_connection() as conn:
        cursor = conn.cursor()
        result = cursor.execute(
            'DELETE FROM favorites WHERE id = ? AND user_id = ?',
            (favorite_id, user_id)
        )
        return result.rowcount > 0

def get_db_stats():
    """Get database statistics"""
    with db_connection() as conn:
        stats = {}
        
        # Count users
        stats['total_users'] = conn.execute('SELECT COUNT(*) FROM users').fetchone()[0]
        
        # Count searches
        stats['total_searches'] = conn.execute('SELECT COUNT(*) FROM saved_searches').fetchone()[0]
        
        # Count favorites
        stats['total_favorites'] = conn.execute('SELECT COUNT(*) FROM favorites').fetchone()[0]
        
        # Count analytics
        stats['total_analytics'] = conn.execute('SELECT COUNT(*) FROM analytics').fetchone()[0]
        
        return stats