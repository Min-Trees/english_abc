import requests, os, json, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')
os.makedirs(OUT, exist_ok=True)
HDRS = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}
RAW = 'https://raw.githubusercontent.com/'
B = 'https://api.github.com/repos/'

def gh_json(repo, path):
    r = requests.get(B + repo + '/contents/' + path, headers=HDRS, timeout=30)
    if r.status_code != 200:
        return None
    return r.json()

def tree(repo):
    r = requests.get(B + repo + '/git/trees/HEAD?recursive=1', headers=HDRS, timeout=40)
    return r.json().get('tree', []) if r.status_code == 200 else []

def dl(name, url, binary=False):
    dest = os.path.join(OUT, name)
    try:
        r = requests.get(url, timeout=90, headers=HDRS)
        if r.status_code == 200 and len(r.content) > 0:
            with open(dest, 'wb') as f:
                f.write(r.content)
            print(f'  OK  {name:38} {len(r.content):>10,} bytes')
            return True
        print(f'  --  {name:38} HTTP {r.status_code}')
        return False
    except Exception as e:
        print(f'  XX  {name:38} {type(e).__name__}: {str(e)[:70]}')
        return False

print('\n[1] Lexicon (curated CEFR A1-C2, definitions + examples)')
lex = tree('massimomazzariol/Lexicon')
lex_files = [e['path'] for e in lex if e['type'] == 'blob' and e['path'].endswith(('.json', '.jsonl'))]
print('   candidate files:', len(lex_files))
for p in lex_files[:12]:
    print('     ', p)

print('\n[2] language-learning-dataset-structured (MIT)')
LL = 'nezahatkorkmaz/language-learning-dataset-structured'
for p, n in [
    ('data/grammar/fill_in_the_blanks.json', 'llm_grammar_fill_blank.json'),
    ('data/grammar/meta.json', 'llm_grammar_meta.json'),
    ('curriculum/words.json', 'llm_curriculum_words.json'),
    ('curriculum/mufredat.json', 'llm_curriculum_outline.json'),
]:
    dl(n, RAW + LL + '/main/' + p)

print('\n[3] IELTS AI Dataset (CC BY 4.0)')
IE = 'LuchoBazz/ielts-ai-dataset'
for p, n in [
    ('datasets/synthetic-official-mocks/reading/ielts-reading-academic-001.json', 'ielts_reading_mock.json'),
    ('datasets/practice-drills/reading/ielts-reading-academic-band-7.0-test-001.json', 'ielts_reading_band7.json'),
    ('datasets/practice-drills/reading/ielts-reading-academic-band-8.0-test-001.json', 'ielts_reading_band8.json'),
    ('datasets/practice-drills/reading/ielts-reading-academic-band-9.0-test-001.json', 'ielts_reading_band9.json'),
    ('datasets/practice-drills/writing/ielts-writing-academic-band-8.0-test-001.json', 'ielts_writing_band8.json'),
    ('datasets/synthetic-official-mocks/listening/ielts-listening-test-001/manifest.json', 'ielts_listening_manifest.json'),
]:
    dl(n, RAW + IE + '/main/' + p)

print('\n[4] Elispeak common mistakes (MIT)')
dl('elispk_mistakes.jsonl', RAW + 'elispeak/elispeak-common-english-mistakes/main/data/common-english-mistakes.jsonl')

print('\n[5] CEFR wordlist (HuggingFace)')
dl('cefr_wordlist.jsonl', 'https://huggingface.co/datasets/w3nabil/english-cefr-wordlist/resolve/main/words.jsonl')

print('\n[6] EnglishCue - discover real download URLs')
try:
    r = requests.get('https://englishcue.app/datasets', headers=HDRS, timeout=30)
    print('   page status', r.status_code, 'len', len(r.text))
    import re
    links = sorted(set(re.findall(r'href="([^"]*(?:\.json|\.csv)[^"]*)"', r.text)))
    for l in links[:25]:
        print('     ', l)
except Exception as e:
    print('   ERR', e)
