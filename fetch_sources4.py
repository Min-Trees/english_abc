import requests, os, json, sys, io, gzip, shutil
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')
HDRS = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}
RAW = 'https://raw.githubusercontent.com/'

def dl(name, url, min_bytes=500):
    try:
        r = requests.get(url, timeout=180, headers=HDRS)
        if r.status_code == 200 and len(r.content) >= min_bytes:
            open(os.path.join(OUT, name), 'wb').write(r.content)
            print(f'  OK  {name:36} {len(r.content):>12,}')
            return True
        print(f'  --  {name:36} HTTP {r.status_code} len={len(r.content)}')
    except Exception as e:
        print(f'  XX  {name:36} {type(e).__name__}: {str(e)[:70]}')
    return False

print('[G] TOEIC 600 words (có english + vietnamese + pronunciation + explain)')
dl('toeic_600_words.csv', RAW + 'tranngocminhhieu/toeic-600-words-dataset/main/data/toeic_600_words.csv', 5000)

print('\n[H] vntk/dictionary (MIT) - dictionary.json EN<->VI')
dl('vntk_dictionary.json', RAW + 'vntk/dictionary/master/data/dictionary.json', 5000)

print('\n[I] samuraitruong/open-vn-en-dict (MIT) - raw VN-EN JSON')
dl('open_vn_en_dict.json', RAW + 'samuraitruong/open-vn-en-dict/master/data.json', 1000)

print('\n[J] minhqnd/dictionary - release SQLite (có definition tiếng Việt)')
try:
    r = requests.get('https://api.github.com/repos/minhqnd/dictionary/releases/latest', headers=HDRS, timeout=40)
    if r.status_code == 200:
        rel = r.json()
        print('   release:', rel.get('tag_name'))
        for a in rel.get('assets', []):
            print('     asset:', a['name'], f"{a['size']:,}")
            if a['name'].endswith('.db'):
                dest = os.path.join(OUT, 'minhqnd_dictionary.db')
                with requests.get(a['browser_download_url'], stream=True, timeout=600, headers=HDRS) as rr:
                    if rr.status_code == 200:
                        with open(dest, 'wb') as f:
                            shutil.copyfileobj(rr.raw, f)
                        print('       -> downloaded', os.path.getsize(dest))
    else:
        print('   HTTP', r.status_code)
except Exception as e:
    print('   ERR', type(e).__name__, str(e)[:100])
