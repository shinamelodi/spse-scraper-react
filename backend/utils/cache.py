# utils/cache.py
import redis
import pickle

class RedisCache:
    def __init__(self):
        self.redis = redis.Redis(host='localhost', port=6379, db=0)
    
    def get(self, key):
        data = self.redis.get(key)
        return pickle.loads(data) if data else None