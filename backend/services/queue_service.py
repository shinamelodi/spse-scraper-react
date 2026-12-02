# services/queue_service.py
from redis import Redis
from rq import Queue

redis_conn = Redis()
task_queue = Queue('scraping_tasks', connection=redis_conn)