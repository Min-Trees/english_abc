import requests, os, json, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')
HDRS = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}
RAW = 'https://raw.githubusercontent.com/'

def dl(name, url, min_bytes=100):
    try:
        r = requests.get(url, timeout=90, headers=HDRS)
        if r.status_code == 200 and len(r.content) >= min_bytes:
            open(os.path.join(OUT, name), 'wb').write(r.content)
            print(f'  OK  {name:38} {len(r.content):>9,}')
            return True
        print(f'  --  {name:38} HTTP {r.status_code} len={len(r.content)}')
    except Exception as e:
        print(f'  XX  {name:38} {type(e).__name__}: {str(e)[:70]}')
    return False

print('[D] conversation-topics (CC BY 4.0) - 910 topics')
dl('conv_topics.jsonl', RAW + 'jackships/conversation-topics/main/data/topics.json', 5000)

print('\n[E] HM.LearningEnglishScript - IELTS/office C1 discussions')
REPO = 'HoangMy-Rudeus/HM.LearningEnglishScript'
r = requests.get('https://api.github.com/repos/' + REPO + '/git/trees/HEAD?recursive=1', headers=HDRS, timeout=40)
if r.status_code == 200:
    tree = [e['path'] for e in r.json().get('tree', [])
            if e['type'] == 'blob' and e['path'].endswith('.json')
            and any(k in e['path'] for k in ('ielts_', 'office_', 'discussion_'))]
    print('   found', len(tree), 'conversation files')
    for p in tree:
        dl('hm_' + os.path.basename(p), RAW + REPO + '/main/' + p, 500)

print('\n[F] IELTS/CEFR benchmark prompts (HuggingFace)')
dl('ielts_cefr_prompts.jsonl',
   'https://huggingface.co/datasets/MohammadKhosravi/ielts-cefr-benchmark-prompts/resolve/main/data/train-00000-of-00001.parquet',
   1000)
