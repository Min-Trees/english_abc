import requests, json, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE = 'http://localhost:8085/api'
results = []

def check(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('  PASS ' if cond else '  FAIL ') + name + ((' :: ' + str(detail)[:200]) if detail else ''))

def login(username, password):
    s = requests.Session()
    r = s.post(BASE + '/auth/login', json={'username': username, 'password': password}, timeout=15)
    if r.status_code != 200:
        return None, r
    tok = r.json().get('data', {}).get('token')
    s.headers['Authorization'] = 'Bearer ' + tok
    return s, r

print('\n=== A. ADMIN: Maintenance / Dashboard / Notifications ===')
admin, r = login('admin', 'admin123')
check('Admin login', admin is not None, r.text[:120] if admin is None else 'ok')

r = admin.get(BASE + '/dashboard/stats', timeout=15)
d = r.json().get('data', {})
check('GET /dashboard/stats', r.status_code == 200 and len(d) >= 8, list(d.keys())[:10])
check('  weeklyActivity present', isinstance(d.get('weeklyActivity'), list) and len(d['weeklyActivity']) == 7,
      d.get('weeklyActivity'))
check('  recentActivity present', isinstance(d.get('recentActivity'), list), len(d.get('recentActivity') or []))

r = admin.get(BASE + '/notifications/unread/count', timeout=15)
check('GET /notifications/unread/count', r.status_code == 200 and 'count' in r.json(), r.text[:100])
r = admin.get(BASE + '/notifications/recent', params={'limit': 5}, timeout=15)
check('GET /notifications/recent', r.status_code == 200, r.text[:120])

print('\n=== B. STUDENT: Profile / Certificates / Dashboard ===')
stu, r = login('student', 'student123')
if stu is None:
    r2 = admin.get(BASE + '/admin/users', params={'role': 'STUDENT', 'page': 0, 'size': 3}, timeout=15)
    us = r2.json().get('data', {}).get('content', [])
    print('   students:', [u.get('username') for u in us])
    if us:
        stu, r = login(us[0]['username'], 'student123')
check('Student login', stu is not None, r.text[:120] if stu is None else 'ok')
sid = stu.get(BASE + '/user/profile', timeout=15).json().get('id') or stu.get(BASE + '/user/profile', timeout=15).json().get('userId')

r = stu.get(BASE + '/dashboard/stats', timeout=15)
check('GET /dashboard/stats (student)', r.status_code == 200 and 'learningStreak' in r.json().get('data', {}), r.text[:150])

r = stu.get(BASE + '/certificate/my', timeout=15)
check('GET /certificate/my', r.status_code == 200, r.text[:120])

r = stu.get(BASE + '/courses/featured', timeout=15)
check('GET /courses/featured', r.status_code == 200, r.text[:120])
r = stu.get(BASE + '/courses/level/B1', timeout=15)
check('GET /courses/level/B1', r.status_code == 200, r.text[:120])

r = stu.get(BASE + '/ranking/daily', params={'limit': 5}, timeout=15)
check('GET /ranking/daily', r.status_code == 200, r.text[:120])
r = stu.get(BASE + '/ranking/my-rank', params={'period': 'daily'}, timeout=15)
check('GET /ranking/my-rank', r.status_code == 200, r.text[:120])

r = stu.get(BASE + '/chat/contacts', params={'q': ''}, timeout=15)
check('GET /chat/contacts', r.status_code == 200, r.text[:150])

r = stu.get(BASE + '/personalization/profile', timeout=15)
check('GET /personalization/profile', r.status_code == 200, r.text[:120])
r = stu.get(BASE + '/personalization/daily-plan', timeout=15)
check('GET /personalization/daily-plan', r.status_code == 200, r.text[:120])
r = stu.get(BASE + '/personalization/mistakes', timeout=15)
check('GET /personalization/mistakes', r.status_code == 200, r.text[:120])

print('\n=== C. AI features ===')
r = stu.post(BASE + '/ai/writing-check', json={'text': 'Learning English requires consistent practice. I dedicate thirty minutes every evening to reading and listening. My vocabulary has improved significantly since I started tracking my progress with flashcards.'}, timeout=25)
d = r.json()
check('POST /ai/writing-check', r.status_code == 200 and d.get('success') is True, d.get('feedback', '')[:150])
check('  writing-check criteria is dict', isinstance(d.get('criteria'), dict), d.get('criteria'))
check('  writing-check corrections list', isinstance(d.get('corrections'), list), d.get('corrections'))

r = stu.get(BASE + '/ai/history', params={'userId': sid}, timeout=15)
check('GET /ai/history', r.status_code == 200 and isinstance(r.json(), list), r.text[:120])

r = stu.post(BASE + '/ai/chat', params={'userId': sid}, json={'message': 'Give me a short tip to improve my speaking.'}, timeout=30)
check('POST /ai/chat', r.status_code == 200 and 'response' in r.json(), r.text[:150])

r = stu.get(BASE + '/agent/history', params={'userId': sid, 'limit': 5}, timeout=15)
check('GET /agent/history', r.status_code == 200 and isinstance(r.json(), list), r.text[:120])

print('\n=== D. TEACHER ===')
tea, r = login('teacher_sarah', 'teacher123')
check('Teacher login', tea is not None, r.text[:120] if tea is None else 'ok')
r = tea.get(BASE + '/mentor/students', timeout=15)
check('GET /mentor/students', r.status_code == 200, r.text[:150])
r = tea.get(BASE + '/teacher/submissions', timeout=15)
check('GET /teacher/submissions', r.status_code == 200, r.text[:150])

print('\n=== E. Public profile ===')
r = stu.get(BASE + f'/users/{sid}', timeout=15)
check('GET /users/{id}', r.status_code == 200, r.text[:150])

print('\n' + '=' * 62)
passed = sum(1 for _, ok, _ in results if ok)
print(f'RESULT: {passed}/{len(results)} passed')
for n, ok, d in results:
    if not ok:
        print('  FAILED:', n, '::', str(d)[:250])
