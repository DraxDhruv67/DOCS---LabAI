import os
import urllib.parse

db_url = ""
if os.path.exists('.env'):
    with open('.env', 'r', encoding='utf-8') as f:
        for line in f:
            if line.strip().startswith('DATABASE_URL='):
                db_url = line.strip().split('=', 1)[1].strip('"\'')

if db_url:
    parsed = urllib.parse.urlparse(db_url)
    print("Database Scheme:", parsed.scheme)
    print("Database Hostname:", parsed.hostname)
    print("Database Port:", parsed.port)
    print("Database Path/Name:", parsed.path.lstrip('/'))
else:
    print("No DATABASE_URL found in .env")
