"""
Tải & lọc dữ liệu Wiktionary (kaikki.org) để lấy bản dịch tiếng Việt
cho các từ còn thiếu.

Nguồn: https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz
License: CC BY-SA 4.0 (Wiktextract từ enwiktionary)

Output: dataset-sources/vi_translations_wiktionary.json
"""
import requests, os, sys, io, gzip, json, shutil

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')
HDRS = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120 Safari/537.36'}

URL = 'https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz'
DEST = os.path.join(OUT, 'kaikki_en.jsonl.gz')

# Chỉ tải nếu chưa có
if not os.path.exists(DEST) or os.path.getsize(DEST) < 1_000_000:
    print('Đang tải Wiktionary English dump (~1GB, có thể mất vài phút)...')
    try:
        with requests.get(URL, stream=True, timeout=1800, headers=HDRS) as r:
            if r.status_code != 200:
                print('  HTTP', r.status_code, '- thử bản không nén')
                URL2 = URL[:-3]
                r = requests.get(URL2, stream=True, timeout=1800, headers=HDRS)
                if r.status_code != 200:
                    print('  HTTP', r.status_code)
                    sys.exit(1)
            total = int(r.headers.get('content-length', 0))
            print('  content-length: {:,}'.format(total))
            got = 0
            last = 0
            with open(DEST, 'wb') as f:
                for chunk in r.iter_content(chunk_size=1024 * 1024):
                    if chunk:
                        f.write(chunk)
                        got += len(chunk)
                        if got - last > 100 * 1024 * 1024:
                            last = got
                            print('  {:,} MB...'.format(got // (1024 * 1024)))
            print('  Xong: {:,} bytes'.format(got))
    except Exception as e:
        print('  LỖI:', type(e).__name__, str(e)[:120])
        sys.exit(1)
else:
    print('Đã có sẵn dump: {:,} bytes'.format(os.path.getsize(DEST)))

# ── Lọc: chỉ giữ từ có bản dịch tiếng Việt ──────────────────────────
print('\nĐang lọc bản dịch tiếng Việt...')
result = {}
n = 0
with gzip.open(DEST, 'rt', encoding='utf-8', errors='replace') as f:
    for line in f:
        n += 1
        if n % 500_000 == 0:
            print('  dòng {:,} | đã lấy {:,} từ'.format(n, len(result)))
        try:
            d = json.loads(line)
        except Exception:
            continue
        word = (d.get('word') or '').strip().lower()
        if not word or word in result:
            continue

        vi = None
        for t in d.get('translations') or []:
            if t.get('lang') == 'Vietnamese' and t.get('word'):
                vi = t['word']
                break
        if not vi:
            continue

        entry = {'vi': vi}
        # IPA
        for s in d.get('sounds') or []:
            if s.get('ipa'):
                entry['ipa'] = s['ipa']
                break
        # định nghĩa tiếng Anh
        for s in d.get('senses') or []:
            gl = s.get('glosses') or []
            if gl:
                entry['def_en'] = gl[0]
                break
        # ví dụ
        for s in d.get('senses') or []:
            ex = s.get('examples') or []
            if ex:
                entry['ex_en'] = ex[0].get('text')
                break
        # POS
        if d.get('pos'):
            entry['pos_en'] = d['pos']
        result[word] = entry

print('  đã xử lý {:,} dòng → {:,} từ có bản dịch VI'.format(n, len(result)))

dest = os.path.join(OUT, 'vi_translations_wiktionary.json')
with open(dest, 'w', encoding='utf-8') as f:
    json.dump(result, f, ensure_ascii=False, separators=(',', ':'))
print('  -> {} ({:,} bytes)'.format(dest, os.path.getsize(dest)))
