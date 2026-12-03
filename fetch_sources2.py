import requests, os, json, sys, io, re
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')
os.makedirs(OUT, exist_ok=True)
HDRS = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}
RAW = 'https://raw.githubusercontent.com/'

def dl(name, url, min_bytes=50):
    dest = os.path.join(OUT, name)
    try:
        r = requests.get(url, timeout=120, headers=HDRS)
        if r.status_code == 200 and len(r.content) >= min_bytes:
            with open(dest, 'wb') as f:
                f.write(r.content)
            print(f'  OK  {name:40} {len(r.content):>10,}')
            return True
        print(f'  --  {name:40} HTTP {r.status_code} len={len(r.content)}')
    except Exception as e:
        print(f'  XX  {name:40} {type(e).__name__}: {str(e)[:70]}')
    return False

print('[A] EnglishCue (CC BY 4.0)')
for slug, n in [
    ('english-vocabulary-by-topic', 'ec_vocab_by_topic.json'),
    ('english-collocations',        'ec_collocations.json'),
    ('english-idioms',              'ec_idioms.json'),
    ('english-phrasal-verbs',       'ec_phrasal_verbs.json'),
    ('commonly-confused-english-words', 'ec_confusing_words.json'),
    ('english-verb-forms',          'ec_verb_forms.json'),
]:
    dl(n, f'https://englishcue.app/datasets/{slug}.json', min_bytes=200)

print('\n[B] Lexicon — English packs (CEFR A1..C2 + expressions)')
LEX = 'massimomazzariol/Lexicon'
r = requests.get('https://api.github.com/repos/' + LEX + '/git/trees/HEAD?recursive=1', headers=HDRS, timeout=40)
tree = r.json().get('tree', [])
eng = [e['path'] for e in tree if e['type'] == 'blob'
       and e['path'].startswith('packs/lexicon_en')
       and e['path'].endswith('content.json')]
print('   english content files:', len(eng))
for p in sorted(eng):
    dl('lex_' + p.replace('packs/', '').replace('/', '_'), RAW + LEX + '/main/' + p, min_bytes=200)

print('\n[C] Lexicon root manifest')
dl('lexicon_root_manifest.json', RAW + LEX + '/main/root_manifest.json', min_bytes=20)
