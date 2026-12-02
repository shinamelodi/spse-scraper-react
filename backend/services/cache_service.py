"""Cache service for scraped data"""

import json
import time
from datetime import datetime, timedelta
from config import Config

class CacheService:
    def __init__(self):
        self.cache = {}
        self.cache_dir = 'data/cache'
        
        # Ensure cache directory exists
        import os
        if not os.path.exists(self.cache_dir):
            os.makedirs(self.cache_dir)
    
    def get(self, key):
        """Get cached data"""
        if not Config.CACHE_SCRAPED_DATA:
            return None
        
        # Check memory cache
        if key in self.cache:
            data, timestamp = self.cache[key]
            if time.time() - timestamp < Config.SCRAPED_DATA_CACHE_TTL:
                return data
        
        # Check file cache
        try:
            cache_file = f"{self.cache_dir}/{key.replace('/', '_')}.json"
            with open(cache_file, 'r') as f:
                data = json.load(f)
                if time.time() - data['timestamp'] < Config.SCRAPED_DATA_CACHE_TTL:
                    return data['value']
        except:
            pass
        
        return None
    
    def set(self, key, value):
        """Set cached data"""
        if not Config.CACHE_SCRAPED_DATA:
            return
        
        # Save to memory cache
        self.cache[key] = (value, time.time())
        
        # Save to file cache
        try:
            cache_file = f"{self.cache_dir}/{key.replace('/', '_')}.json"
            with open(cache_file, 'w') as f:
                json.dump({
                    'timestamp': time.time(),
                    'value': value
                }, f)
        except:
            pass
    
    def clear(self, key=None):
        """Clear cache"""
        if key:
            self.cache.pop(key, None)
        else:
            self.cache.clear()