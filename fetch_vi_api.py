"""
Tra cứu bản dịch tiếng Việt cho các từ còn thiếu qua API dict.minhqnd.com
(CC BY-SA 4.0). Có fallback qua open API nếu rate-limit.

Input : dataset-sources/missing_single_words.txt
Output: dataset-sources/vi_translations_api.json  (cùng format với vi_translations.json)
"""
import json, os, sys, io, time, urllib.parse, urllib.request

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')
API = 'https://dict.minhqnd.com/api/v1/lookup?word={}&lang=en&def_lang=vi'

words = []
p = os.path.join(OUT, 'missing_single_words.txt')
if os.path.exists(p):
    words = [w.strip() for w in open(p, encoding='utf-8') if w.strip()]

print('Tra cuu {} tu...'.format(len(words)))
result = {}
ok = fail = 0

for i, w in enumerate(words):
    url = API.format(urllib.parse.quote(w))
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as r:
            data = json.loads(r.read().decode('utf-8'))
        if data.get('exists'):
            vi = None
            ipa = None
            def_en = None
            for res in data.get('results', []):
                for m in res.get('meanings', []):
                    if m.get('definition_lang') == 'vi' and m.get('definition'):
                        vi = vi or m['definition']
                    if m.get('definition_lang') == 'en' and m.get('definition'):
                        def_en = def_en or m['definition']
                for pr in res.get('pronunciations', []):
                    if pr.get('ipa') and not ipa:
                        ipa = pr['ipa']
            if vi:
                entry = {'vi': vi}
                if ipa:
                    entry['ipa'] = ipa
                if def_en:
                    entry['def_en'] = def_en
                result[w.lower()] = entry
                ok += 1
            else:
                fail += 1
        else:
            fail += 1
    except Exception as e:
        fail += 1
        if fail <= 3:
            print('  err {}: {}'.format(w, str(e)[:60]))

    if (i + 1) % 100 == 0:
        print('  {}/{}  ok={} fail={}'.format(i + 1, len(words), ok, fail))

dest = os.path.join(OUT, 'vi_translations_api.json')
with open(dest, 'w', encoding='utf-8') as f:
    json.dump(result, f, ensure_ascii=False, separators=(',', ':'))
print('\n- OK: {} | FAIL: {}'.format(ok, fail))
print('- -> {} ({} bytes)'.format(dest, os.path.getsize(dest)))
