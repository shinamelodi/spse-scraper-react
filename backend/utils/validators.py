import re
from datetime import datetime
from .error_handler import AppError

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, email):
        raise AppError("Email format tidak valid", status_code=400)
    return email.lower()

def validate_year(year):
    """Validate tahun yang didukung"""
    from config import Config
    if year not in Config.SUPPORTED_YEARS:
        raise AppError(
            f"Tahun {year} tidak didukung. Gunakan: {', '.join(Config.SUPPORTED_YEARS)}",
            status_code=400
        )
    return year

def validate_lpse_code(lpse_code):
    """Validate LPSE code"""
    # Anda perlu mengimport LPSE_DATABASE dari scraper_service
    from services.scraper_service import LPSE_DATABASE
    if lpse_code not in LPSE_DATABASE:
        raise AppError(
            f"LPSE code '{lpse_code}' tidak valid",
            status_code=400
        )
    return lpse_code

def validate_search_mode(mode):
    """Validate search mode untuk rekanan"""
    valid_modes = ['pu', 'kementerian', 'provinsi_jawa', 'nasional']
    if mode not in valid_modes:
        raise AppError(
            f"Mode '{mode}' tidak valid. Gunakan: {', '.join(valid_modes)}",
            status_code=400
        )
    return mode

def validate_password(password):
    """Validate password strength"""
    if len(password) < 6:
        raise AppError("Password minimal 6 karakter", status_code=400)
    
    # Optional: tambahkan validasi kompleksitas
    if len(password) < 8:
        # Warning tapi masih diperbolehkan
        return password, "Password sebaiknya minimal 8 karakter"
    
    return password, None

def sanitize_input(input_str):
    """Sanitize input untuk mencegah XSS"""
    if not input_str:
        return input_str
    
    # Remove HTML tags
    sanitized = re.sub(r'<[^>]*>', '', input_str)
    # Escape special characters
    sanitized = sanitized.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return sanitized.strip()

def validate_pagination_params(page, per_page):
    """Validate pagination parameters"""
    try:
        page = int(page) if page else 1
        per_page = int(per_page) if per_page else 25
    except ValueError:
        raise AppError("Parameter page dan per_page harus angka", status_code=400)
    
    if page < 1:
        page = 1
    if per_page < 1 or per_page > 100:
        per_page = 25
    
    return page, per_page