from datetime import datetime, date
import json

class JSONEncoder(json.JSONEncoder):
    """Custom JSON encoder untuk handle datetime objects"""
    def default(self, obj):
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        return super().default(obj)

def success_response(data=None, message="Success", meta=None):
    """Format standard success response"""
    response = {
        'status': 'success',
        'message': message,
        'timestamp': datetime.now().isoformat()
    }
    
    if data is not None:
        response['data'] = data
    
    if meta:
        response['meta'] = meta
    
    return response

def error_response(message="Error", status_code=500, details=None):
    """Format standard error response"""
    response = {
        'status': 'error',
        'message': message,
        'timestamp': datetime.now().isoformat()
    }
    
    if details:
        response['details'] = details
    
    return response, status_code

def paginated_response(items, page, per_page, total, **kwargs):
    """Format paginated response"""
    return success_response(
        data=items,
        meta={
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            },
            **kwargs
        }
    )