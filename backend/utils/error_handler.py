"""
Error handling utilities
"""
import traceback
from flask import jsonify

def handle_error(e, context=""):
    """Handle and log errors"""
    print(f"❌ [Error] {context}: {str(e)}")
    traceback.print_exc()
    
    return jsonify({
        'status': 'error',
        'message': f'Server error: {str(e)}'
    }), 500