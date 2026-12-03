import json, io, sys, os
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
ROOT = os.path.dirname(os.path.abspath(__file__))
seed = json.load(open(os.path.join(ROOT, 'backend/src/main/resources/seed/seed-data.json'), encoding='utf-8'))
print('courses:', len(seed['courses']))
for c in seed['courses']:
    nvoc = sum(len(l.get('vocabulary') or []) for l in c['lessons'])
    print('  {:<40} lessons={:<4} vocab={}'.format(c['title'][:39], len(c['lessons']), nvoc))
l0 = seed['courses'][0]['lessons'][0]
print('\nsample lesson vocab:', json.dumps(l0.get('vocabulary', [])[:2], ensure_ascii=False))
