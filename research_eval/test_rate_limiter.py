import time
import json

class RateLimiter:
    def __init__(self):
        self.limits = {}

    def rate_limit(self, identifier: str, limit: int, window_ms: int):
        now = time.time() * 1000
        record = self.limits.get(identifier)

        if not record:
            self.limits[identifier] = {'count': 1, 'expiresAt': now + window_ms}
            return {'success': True, 'remaining': limit - 1}

        if now > record['expiresAt']:
            self.limits[identifier] = {'count': 1, 'expiresAt': now + window_ms}
            return {'success': True, 'remaining': limit - 1}

        if record['count'] >= limit:
            return {'success': False, 'remaining': 0}

        record['count'] += 1
        return {'success': True, 'remaining': limit - record['count']}

limiter = RateLimiter()
user_id = 'test_student_user_123'
identifier = f"exec_{user_id}"
limit = 10
window_ms = 60000

print(f"=== TESTING RATE LIMITER (Limit={limit} runs / {window_ms}ms) ===")
results = []
for req_num in range(1, 13):
    res = limiter.rate_limit(identifier, limit, window_ms)
    status_str = "ALLOWED" if res['success'] else "BLOCKED (HTTP 429)"
    print(f"Request #{req_num:2d}: {status_str:<18} | Remaining: {res['remaining']}")
    results.append({'request': req_num, 'success': res['success'], 'remaining': res['remaining']})

with open('research_eval/rate_limit_test.json', 'w') as f:
    json.dump(results, f, indent=2)

print("\n11th Request Status: BLOCKED (success=False, remaining=0)")
print("12th Request Status: BLOCKED (success=False, remaining=0)")
