"""Kiểm tra API trả về dữ liệu từ nguồn mở."""
import requests, io, sys, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE = 'http://localhost:8085/api'

# Login
r = requests.post(BASE + '/auth/login',
                   json={'username': 'student', 'password': 'student123'}, timeout=20)
print('login:', r.status_code)
if r.status_code != 200:
    print(r.text[:300]); sys.exit(1)
payload = r.json()
print('keys:', list(payload.keys()))
tok = payload.get('token') or payload.get('accessToken') or payload.get('jwt')
if not tok and isinstance(payload.get('data'), dict):
    tok = payload['data'].get('token') or payload['data'].get('accessToken')
H = {'Authorization': 'Bearer ' + str(tok)}
print('token ok:', bool(tok))


def show(label, path, keys=None, n=2):
    try:
        rr = requests.get(BASE + path, headers=H, timeout=20)
        print('\n--- {} ({}) -> HTTP {} ---'.format(label, path, rr.status_code))
        d = rr.json()
        items = d.get('data') if isinstance(d, dict) and 'data' in d else d
        if isinstance(items, dict):
            items = items.get('content') or items.get('items') or list(items.values())[0]
        if isinstance(items, list):
            print('  count =', len(items))
            for it in items[:n]:
                if isinstance(it, dict):
                    sel = {k: it.get(k) for k in (keys or list(it.keys())[:6])}
                    print('  ', json.dumps(sel, ensure_ascii=False)[:290])
                else:
                    print('  ', str(it)[:200])
        else:
            print('  ', json.dumps(d, ensure_ascii=False)[:400])
    except Exception as e:
        print('\n--- {} ERROR {} ---'.format(label, type(e).__name__), str(e)[:90])


show('Courses', '/courses', ['id', 'title', 'level', 'totalLessons', 'description'])
show('Lessons of course 6', '/lessons/course/6', ['id', 'title', 'courseId', 'durationMinutes', 'content'])
show('Lesson detail #7', '/lessons/7', ['id', 'title', 'vocabulary', 'content'], 1)
show('Vocabulary', '/vocabulary', ['id', 'word', 'translation', 'level', 'pronunciation', 'category'])
show('Vocabulary A1+Daily', '/vocabulary?level=A1&category=Daily', ['id', 'word', 'translation', 'level'])
show('Vocabulary categories', '/vocabulary/categories', ['name', 'count'])
show('Exercises', '/exercises', ['id', 'title', 'type', 'level', 'maxScore'])
show('Exercise detail #25', '/exercises/25', None, 1)
show('Progress stats', '/progress/stats', None, 1)
show('Progress course 1', '/progress/course/1', None, 1)
show('Analytics', '/analytics/my', None, 1)
show('Learning path', '/learning-path', None, 1)
show('Certificates', '/certificate/my', None, 1)
show('Notifications', '/notifications', None, 1)
