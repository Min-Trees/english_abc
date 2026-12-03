"""Kiểm tra dữ liệu đã nạp trong DB abcenglish."""
import sys, io, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
import psycopg2

conn = psycopg2.connect(host='localhost', port=5432, dbname='abcenglish',
                        user='postgres', password='postgres')
cur = conn.cursor()


def q(sql, args=None):
    cur.execute(sql, args)
    return cur.fetchall()


print('=' * 72)
print('TỔNG QUAN')
print('=' * 72)
for t in ['courses', 'lessons', 'lesson_contents', 'lesson_vocabulary',
          'vocabulary_words', 'exercises', 'exercise_questions',
          'users', 'saved_words', 'user_progress']:
    try:
        n = q('SELECT COUNT(*) FROM ' + t)[0][0]
        print('  {:<22} {:>8,}'.format(t, n))
    except Exception as e:
        conn.rollback()
        print('  {:<22} ERROR {}'.format(t, str(e)[:50]))

print('\n' + '=' * 72)
print('TỪ VỰNG THEO LEVEL')
print('=' * 72)
for r in q("SELECT level, COUNT(*), COUNT(DISTINCT translation) FROM vocabulary_words GROUP BY level ORDER BY level"):
    print('  {}  {:>6,} từ  |  {} nghĩa VI khác nhau'.format(r[0], r[1], r[2]))

print('\n' + '=' * 72)
print('TỪ VỰNG CÓ NGHĨA TIẾNG VIỆT THẬT (không phải placeholder)')
print('=' * 72)
tot = q('SELECT COUNT(*) FROM vocabulary_words')[0][0]
real = q("SELECT COUNT(*) FROM vocabulary_words WHERE translation IS NOT NULL AND translation <> '' AND translation <> '(cần bổ sung nghĩa)'")[0][0]
print('  {} / {} ({:.0f}%)'.format(real, tot, 100 * real / max(1, tot)))

print('\n' + '=' * 72)
print('VÍ DỤ TỪ VỰNG (A1/B1)')
print('=' * 72)
for lvl in ['A1', 'B1', 'C1']:
    rows = q("""SELECT word, translation, pronunciation, LEFT(COALESCE(example,''),45)
                FROM vocabulary_words
                WHERE level=%s AND translation <> '(cần bổ sung nghĩa)'
                  AND translation <> ''
                ORDER BY id LIMIT 4""", (lvl,))
    print('\n  --- {} ---'.format(lvl))
    for r in rows:
        print('  {:<18} {:<32} {:<20} {}'.format(
            (r[0] or '')[:17], (r[1] or '')[:31], (r[2] or '')[:19], r[3] or ''))

print('\n' + '=' * 72)
print('KHÓA HỌC + BÀI HỌC')
print('=' * 72)
for r in q('SELECT c.id, c.title, c.level, COUNT(l.id) FROM courses c LEFT JOIN lessons l ON l.course_id=c.id GROUP BY c.id, c.title, c.level ORDER BY c.id'):
    print('  [{}] {:<42} {} → {} lessons'.format(r[0], (r[1] or '')[:41], r[2], r[3]))

print('\n' + '=' * 72)
print('BÀI TẬP')
print('=' * 72)
for r in q("""SELECT e.id, e.title, e.type, e.level, COUNT(q.id)
              FROM exercises e LEFT JOIN exercise_questions q ON q.exercise_id=e.id
              GROUP BY e.id, e.title, e.type, e.level ORDER BY e.id"""):
    print('  [{:>2}] {:<52} {:<11} {} → {} câu'.format(
        r[0], (r[1] or '')[:51], r[2], r[3], r[4]))

print('\n' + '=' * 72)
print('VÍ DỤ CÂU HỎI')
print('=' * 72)
for r in q("""SELECT q.question, q.type, LEFT(COALESCE(q.options,''),70), q.correct_answer
              FROM exercise_questions q WHERE q.options IS NOT NULL LIMIT 4"""):
    print('  Q: {}'.format((r[0] or '')[:95]))
    print('     type={} options={} answer={}'.format(r[1], r[2], r[3]))
for r in q("""SELECT q.question, q.type, q.correct_answer
              FROM exercise_questions q WHERE q.options IS NULL AND q.type='FILL_BLANK' LIMIT 3"""):
    print('  Q: {}'.format((r[0] or '')[:95]))
    print('     type={} answer={}'.format(r[1], r[2]))

print('\n' + '=' * 72)
print('TỪ VỰNG BÀI HỌC (có nghĩa VI)')
print('=' * 72)
rows = q("""SELECT lv.word, lv.translation, lv.pronunciation
            FROM lesson_vocabulary lv WHERE lv.translation IS NOT NULL LIMIT 5""")
for r in rows:
    print('  {:<16} {:<34} {}'.format((r[0] or '')[:15], (r[1] or '')[:33], r[2] or ''))

cur.close()
conn.close()
