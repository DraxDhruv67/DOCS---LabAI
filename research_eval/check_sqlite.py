import sqlite3
import os

db_path = 'prisma/dev.db'
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [row[0] for row in cursor.fetchall() if not row[0].startswith('sqlite_') and not row[0].startswith('_prisma')]
    print(f"Tables in {db_path} ({len(tables)} tables):")
    for t in sorted(tables):
        cursor.execute(f'SELECT COUNT(*) FROM "{t}"')
        cnt = cursor.fetchone()[0]
        print(f"  {t:<25}: {cnt}")
else:
    print(f"{db_path} does not exist.")
