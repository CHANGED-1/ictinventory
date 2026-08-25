"""
Guide §4.1 / §22 Phase 7 — production process manager config.
Run with:  gunicorn -c gunicorn.conf.py config.wsgi:application
"""
bind = "127.0.0.1:8000"
workers = 3
threads = 2
timeout = 60
accesslog = "-"
errorlog = "-"
