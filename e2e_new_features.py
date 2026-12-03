import requests, json, sys, io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE = "http://localhost:8085/api"
results = []

def safe(v):
    try:
        return str(v).encode('ascii', 'replace').decode('ascii')
    except Exception:
        return str(v)

def check(name, fn):
    try:
        ok, detail = fn()
        results.append((name, ok, safe(detail)))
        print(("PASS " if ok else "FAIL ") + name + (" | " + safe(detail) if detail else ""))
    except Exception as e:
        results.append((name, False, safe(e)))
        print("ERR  " + name + " | " + safe(e))

# ── Login ──
admin = requests.post(BASE + "/auth/login", json={"username": "admin", "password": "admin123"}).json()
if not admin.get("success"):
    print("LOGIN FAILED:", admin)
    sys.exit(1)
admin_token = admin["data"]["token"]
AH = {"Authorization": f"Bearer {admin_token}"}

# student
st = requests.post(BASE + "/auth/login", json={"username": "student", "password": "student123"}).json()
if st.get("success"):
    student_token = st["data"]["token"]
    SH = {"Authorization": f"Bearer {student_token}"}
    student_id = st["data"].get("userId") or st["data"].get("id")
else:
    # fall back: register a student
    import random
    uname = "e2e_stu_" + str(random.randint(1000, 9999))
    reg = requests.post(BASE + "/auth/register", json={
        "username": uname, "email": uname + "@test.com", "password": "Pass123!",
        "fullName": "E2E Student"
    }).json()
    student_token = reg["data"]["token"]
    SH = {"Authorization": f"Bearer {student_token}"}
    student_id = reg["data"].get("userId") or reg["data"].get("id")
print(f"admin ok, student id={student_id}")

# ── 1. GET /user/profile ──
def t_profile():
    r = requests.get(BASE + "/user/profile", headers=SH)
    d = r.json()
    return r.status_code == 200 and "username" in d, f"{r.status_code} {d.get('username')}"
check("GET /user/profile", t_profile)

# ── 2. PUT /user/profile (update fullName + ageGroup + level) ──
def t_update():
    r = requests.put(BASE + "/user/profile", headers=SH, json={
        "fullName": "E2E Updated Name", "ageGroup": "TEEN", "level": "B2"
    })
    d = r.json()
    return (r.status_code == 200 and d.get("fullName") == "E2E Updated Name"
            and d.get("ageGroup") == "TEEN" and d.get("level") == "B2"), f"{r.status_code} {d}"
check("PUT /user/profile", t_update)

# ── 3. PUT /user/profile invalid email → 400 ──
def t_bad_email():
    r = requests.put(BASE + "/user/profile", headers=SH, json={"email": "not-an-email"})
    return r.status_code == 400, f"{r.status_code} {r.json()}"
check("PUT /user/profile invalid email -> 400", t_bad_email)

# ── 4. PUT /user/profile duplicate email → 400 ──
def t_dup_email():
    r = requests.put(BASE + "/user/profile", headers=SH, json={"email": "admin@abc.com"})
    return r.status_code == 400, f"{r.status_code} {r.json()}"
check("PUT /user/profile duplicate email -> 400", t_dup_email)

# ── 5. GET /users/{id} (public profile) ──
def t_public():
    r = requests.get(BASE + f"/users/{student_id}", headers=SH)
    d = r.json()
    return r.status_code == 200 and d.get("id") == student_id, f"{r.status_code} {d}"
check("GET /users/{id}", t_public)

# ── 6. GET /users/username/{username} ──
def t_by_username():
    me = requests.get(BASE + "/user/profile", headers=SH).json()
    r = requests.get(BASE + f"/users/username/{me['username']}", headers=SH)
    d = r.json()
    return r.status_code == 200 and d.get("username") == me["username"], f"{r.status_code} {d}"
check("GET /users/username/{username}", t_by_username)

# ── 7. POST /user/change-password wrong old → success:false ──
def t_wrong_pw():
    r = requests.post(BASE + "/user/change-password", headers=SH, json={
        "oldPassword": "totally-wrong", "newPassword": "NewPass123!"
    })
    d = r.json()
    return r.status_code == 200 and d.get("success") is False, f"{r.status_code} {d}"
check("POST /user/change-password wrong old pw", t_wrong_pw)

# ── 8. POST /user/change-password correct → success:true ──
def t_right_pw():
    # change to a temp password then back
    r1 = requests.post(BASE + "/user/change-password", headers=SH, json={
        "oldPassword": "student123", "newPassword": "TempPass123!"
    })
    ok1 = r1.json().get("success") is True
    r2 = requests.post(BASE + "/user/change-password", headers=SH, json={
        "oldPassword": "TempPass123!", "newPassword": "student123"
    })
    ok2 = r2.json().get("success") is True
    return ok1 and ok2, f"toTemp={ok1} back={ok2}"
check("POST /user/change-password roundtrip", t_right_pw)

# ── 9. GET /chat/contacts ──
def t_contacts():
    r = requests.get(BASE + "/chat/contacts", headers=SH)
    d = r.json()
    ok = r.status_code == 200 and isinstance(d, list)
    roles = [c.get("role") for c in d] if isinstance(d, list) else []
    return ok and all(x in ("TEACHER", "ADMIN") for x in roles), f"{r.status_code} count={len(d) if isinstance(d,list) else '?'} roles={set(roles)}"
check("GET /chat/contacts (only teacher/admin)", t_contacts)

# ── 10. GET /chat/contacts?q= search ──
def t_contacts_q():
    r = requests.get(BASE + "/chat/contacts", headers=SH, params={"q": "demo"})
    d = r.json()
    return r.status_code == 200 and isinstance(d, list), f"{r.status_code} count={len(d)}"
check("GET /chat/contacts?q=", t_contacts_q)

# ── 11. GET /courses/featured ──
def t_featured():
    r = requests.get(BASE + "/courses/featured")
    d = r.json()
    return r.status_code == 200 and isinstance(d, list), f"{r.status_code} count={len(d) if isinstance(d,list) else '?'}"
check("GET /courses/featured", t_featured)

# ── 12. GET /courses/level/B1 ──
def t_level():
    r = requests.get(BASE + "/courses/level/B1")
    d = r.json()
    ok = r.status_code == 200 and isinstance(d, list)
    return ok, f"{r.status_code} count={len(d) if isinstance(d,list) else '?'}"
check("GET /courses/level/B1", t_level)

# ── 13. GET /notifications/recent ──
def t_notif_recent():
    r = requests.get(BASE + "/notifications/recent", headers=SH)
    d = r.json()
    return r.status_code == 200 and "data" in d, f"{r.status_code} n={len(d.get('data') or [])}"
check("GET /notifications/recent", t_notif_recent)

# ── 14. GET /notifications/unread/count ──
def t_unread():
    r = requests.get(BASE + "/notifications/unread/count", headers=SH)
    d = r.json()
    return r.status_code == 200 and "count" in d, f"{r.status_code} {d}"
check("GET /notifications/unread/count", t_unread)

# ── 15. GET /ranking/daily ──
def t_rank_daily():
    r = requests.get(BASE + "/ranking/daily", params={"limit": 10})
    d = r.json()
    return r.status_code == 200 and "data" in d, f"{r.status_code} n={len(d.get('data') or [])}"
check("GET /ranking/daily", t_rank_daily)

# ── 16. GET /agent/history ──
def t_agent_hist():
    r = requests.get(BASE + "/agent/history", headers=SH, params={"userId": student_id, "limit": 5})
    d = r.json()
    return r.status_code == 200 and isinstance(d, list), f"{r.status_code} n={len(d) if isinstance(d,list) else '?'}"
check("GET /agent/history", t_agent_hist)

# ── 17. GET /certificate/{courseId}/eligibility ──
def t_cert_elig():
    courses = requests.get(BASE + "/courses").json()
    cid = courses[0]["id"] if courses else 1
    r = requests.get(BASE + f"/certificate/{cid}/eligibility", headers=SH)
    d = r.json()
    ok = r.status_code == 200 and "eligible" in d
    return ok, f"{r.status_code} {d}"
check("GET /certificate/{id}/eligibility", t_cert_elig)

# ── 18. GET /personalization/profile ──
def t_pers_profile():
    r = requests.get(BASE + "/personalization/profile", headers=SH)
    d = r.json()
    return r.status_code == 200 and "data" in d, f"{r.status_code}"
check("GET /personalization/profile", t_pers_profile)

# ── 19. PUT /personalization/profile ──
def t_pers_update():
    r = requests.put(BASE + "/personalization/profile", headers=SH, json={
        "targetGoal": "IELTS", "targetScore": 8.0, "dailyTimeCommitment": 45, "preferredStudyTime": "MORNING"
    })
    d = r.json()
    ok = r.status_code == 200 and d.get("data", {}).get("targetGoal") == "IELTS"
    return ok, f"{r.status_code} {d.get('data', {}).get('targetGoal')}"
check("PUT /personalization/profile", t_pers_update)

# ── 20. GET /health ──
def t_health():
    r = requests.get(BASE + "/health")
    return r.status_code == 200, f"{r.status_code} {r.text[:80]}"
check("GET /health", t_health)

# ── 21. GET /dashboard/stats ──
def t_dash():
    r = requests.get(BASE + "/dashboard/stats", headers=SH)
    d = r.json()
    return r.status_code == 200 and "data" in d, f"{r.status_code}"
check("GET /dashboard/stats", t_dash)

# ── 22. GET /users (list) ──
def t_users_list():
    r = requests.get(BASE + "/users", headers=SH)
    d = r.json()
    return r.status_code == 200 and isinstance(d, list), f"{r.status_code} n={len(d) if isinstance(d,list) else '?'}"
check("GET /users", t_users_list)

print()
passed = sum(1 for _, ok, _ in results if ok)
print(f"=== {passed}/{len(results)} PASSED ===")
for n, ok, d in results:
    if not ok:
        print("  FAIL:", n, "|", d)
