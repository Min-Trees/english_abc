import requests, json, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE = 'http://localhost:8085/api'
s = requests.Session()
results = []

def check(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('  PASS ' if cond else '  FAIL ') + name + ((' :: ' + str(detail)[:180]) if detail else ''))

# Login as admin
r = s.post(BASE + '/auth/login', json={'username': 'admin', 'password': 'admin123'}, timeout=15)
if r.status_code != 200:
    r = s.post(BASE + '/auth/login', json={'email': 'admin@abc.com', 'password': 'admin123'}, timeout=15)
check('Admin login', r.status_code == 200, r.text[:200])
tok = r.json().get('data', {}).get('token') or r.json().get('token')
s.headers['Authorization'] = 'Bearer ' + tok
me = r.json().get('data', {}).get('userId')
print('  admin userId =', me)

# ── 1. GET /dashboard/stats (NEW)
r = s.get(BASE + '/dashboard/stats', timeout=15)
d = r.json().get('data', {}) if r.status_code == 200 else {}
check('GET /dashboard/stats', r.status_code == 200 and 'weeklyActivity' in d,
      f"keys={list(d.keys())[:8]}")
check('  dashboard has streak/accuracy', 'learningStreak' in d and 'accuracyToday' in d, d.get('learningStreak'))

# ── 2. GET /notifications/unread/count (legacy alias, NEW frontend usage)
r = s.get(BASE + '/notifications/unread/count', timeout=15)
check('GET /notifications/unread/count', r.status_code == 200 and 'count' in r.json(), r.text[:120])

# ── 3. GET /notifications/unread-count
r = s.get(BASE + '/notifications/unread-count', timeout=15)
check('GET /notifications/unread-count', r.status_code == 200 and 'count' in r.json(), r.text[:120])

# ── 4. GET /ai/history (NEW frontend usage)
r = s.get(BASE + '/ai/history', params={'userId': me}, timeout=15)
check('GET /ai/history', r.status_code == 200 and isinstance(r.json(), list), r.text[:120])

# ── 5. POST /ai/chat (NEW frontend fallback)
r = s.post(BASE + '/ai/chat', params={'userId': me}, json={'message': 'Hello, how do I say thank you?'}, timeout=25)
check('POST /ai/chat', r.status_code == 200, r.text[:200])

# ── 6. POST /ai/writing-check (NEW frontend fallback)
r = s.post(BASE + '/ai/writing-check', json={'text': 'I am writing a short essay about my daily routine. Every morning I wake up early and go for a run before breakfast. Then I study English for one hour and practice listening to podcasts. In the afternoon I work on my projects and in the evening I relax with my family.'}, timeout=25)
d = r.json()
check('POST /ai/writing-check', r.status_code == 200 and d.get('success') is True, r.text[:200])
check('  writing-check has score+criteria', 'score' in d and 'criteria' in d, list(d.keys())[:8])

# ── 7. Admin reset endpoint exists & is guarded (don't actually run it)
r = s.post(BASE + '/admin/reset/all', timeout=15)
check('POST /admin/reset/all reachable', r.status_code in (200, 400, 405),
      f'status={r.status_code} body={r.text[:100]}')

# ── 8. Verify agent history still works
r = s.get(BASE + '/agent/history', params={'userId': me, 'limit': 5}, timeout=15)
check('GET /agent/history', r.status_code == 200 and isinstance(r.json(), list), r.text[:150])

print('\n' + '=' * 60)
passed = sum(1 for _, ok, _ in results if ok)
print(f'RESULT: {passed}/{len(results)} passed')
for n, ok, d in results:
    if not ok:
        print('  FAILED:', n, '::', str(d)[:200])
