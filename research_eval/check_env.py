with open('.env', 'r', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        k = line.split('=')[0]
        v = '='.join(line.split('=')[1:]).strip('\"\' ')
        print(f"{k}: is_set={len(v) > 0}, length={len(v)}")
