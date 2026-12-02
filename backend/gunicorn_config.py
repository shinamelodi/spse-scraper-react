# backend/gunicorn_config.py
import multiprocessing
import os

# Server socket
bind = "127.0.0.1:5000"
backlog = 2048

# Worker processes
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "gevent"
worker_connections = 1000
timeout = 120
graceful_timeout = 30
keepalive = 2

# Logging
accesslog = "/var/log/procurement/access.log"
errorlog = "/var/log/procurement/error.log"
loglevel = "info"

# Process naming
proc_name = "procurement-backend"

# Server mechanics
daemon = False
pidfile = "/var/run/procurement.pid"
umask = 0o022
user = None
group = None
tmp_upload_dir = None

# SSL
keyfile = None
certfile = None