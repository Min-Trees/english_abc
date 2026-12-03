"""Xoa sach bang noi dung de nap lai seed-data.json moi."""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
import psycopg2

TABLES = [
    'exercise_questions', 'exercises', 'lesson_vocabulary',
    'lesson_contents', 'lessons', 'courses', 'vocabulary_words',
]

conn = psycopg2.connect(host='localhost', port=5432, dbname='abcenglish',
                        user='postgres', password='postgres')
conn.autocommit = True
cur = conn.cursor()
for t in TABLES:
    try:
        cur.execute('TRUNCATE TABLE %s RESTART IDENTITY CASCADE' % t)
        print('  da xoa:', t)
    except Exception as e:
        conn.autocommit = False
        conn.rollback()
        conn.autocommit = True
        print('  LOI', t, e)
cur.close(); conn.close()
print('=> da reset noi dung')
