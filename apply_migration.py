"""Áp dụng migration mở rộng cột cho DB abcenglish (idempotent)."""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

try:
    import psycopg2
except ImportError:
    print('psycopg2 khong co. Thu pip install psycopg2-binary')
    sys.exit(1)

conn = psycopg2.connect(
    host='localhost', port=5432, dbname='abcenglish',
    user='postgres', password='postgres')
conn.autocommit = True
cur = conn.cursor()

TABLES = {
    'vocabulary_words': ['word', 'pronunciation', 'translation', 'definition',
                         'example', 'example_translation', 'category',
                         'audio_url', 'image_url'],
    'lesson_vocabulary': ['word', 'pronunciation', 'translation', 'definition',
                          'example', 'audio_url'],
    'lesson_contents': ['text_content', 'grammar_rules', 'vocabulary',
                        'key_points', 'audio_url', 'image_url'],
    'exercises': ['title', 'description', 'topic', 'category', 'content',
                  'instructions', 'answer_key', 'explanation'],
    'exercise_questions': ['question', 'content', 'options', 'correct_answer',
                            'explanation'],
    'courses': ['title', 'description', 'instructor', 'instructor_avatar',
                'thumbnail_url', 'category'],
    'lessons': ['title', 'content', 'video_url'],
}

for table, cols in TABLES.items():
    cur.execute("""SELECT column_name FROM information_schema.columns
                   WHERE table_name=%s AND data_type='character varying'""", (table,))
    existing = {r[0] for r in cur.fetchall()}
    changed = 0
    for c in cols:
        if c in existing:
            cur.execute('ALTER TABLE "{}" ALTER COLUMN "{}" TYPE TEXT'.format(table, c))
            changed += 1
    if changed:
        print('  {}: {} cot -> TEXT'.format(table, changed))
    else:
        print('  {}: khong can (hoac khong ton tai)'.format(table))

cur.execute("""SELECT COUNT(*) FROM information_schema.columns
               WHERE table_name='vocabulary_words' AND column_name='example_translation'""")
if cur.fetchone()[0] == 0:
    cur.execute('ALTER TABLE vocabulary_words ADD COLUMN example_translation TEXT')
    print('  + them vocabulary_words.example_translation')

cur.close()
conn.close()
print('\nMigration xong.')
