import json
import os

backup_path = 'prisma/data-backup.json'
if os.path.exists(backup_path):
    with open(backup_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    print(f"Entities in {backup_path}:")
    for k, v in data.items():
        if isinstance(v, list):
            print(f"  {k:<25}: {len(v)}")
        else:
            print(f"  {k:<25}: {type(v)}")
