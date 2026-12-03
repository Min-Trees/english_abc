"""
Trích xuất bản dịch/nghĩa tiếng Việt cho từ vựng tiếng Anh.

Nguồn chính: minhqnd/dictionary.db (SQLite)
  - words(lang_code='en')            → 118K từ tiếng Anh
  - definitions(definition_lang='vi') → 443K nghĩa tiếng Việt
  - word_definitions                  → liên kết word ↔ definition + ví dụ
  - pronunciations                   → IPA
  - translations(lang_code='vi')     → bản dịch trực tiếp (ít)

Bổ sung: toeic_600_words.csv (người Việt biên soạn — ưu tiên cao)

Output: dataset-sources/vi_translations.json
"""
import json, os, sys, io, csv, sqlite3
from collections import defaultdict

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')

result = {}

db = os.path.join(OUT, 'minhqnd_dictionary.db')
if os.path.exists(db):
    con = sqlite3.connect(db)
    cur = con.cursor()

    en_words = {}
    for wid, w in cur.execute("SELECT id, word FROM words WHERE lang_code='en'"):
        en_words[w.lower().strip()] = wid
    print('  English words: {:,}'.format(len(en_words)))

    # --- định nghĩa tiếng Việt theo definition_id ---
    vi_defs = {}
    for did, d, pos, sub in cur.execute(
            "SELECT id, definition, pos, sub_pos FROM definitions WHERE definition_lang='vi'"):
        vi_defs[did] = (d, pos, sub)
    en_defs = {}
    for did, d, pos in cur.execute(
            "SELECT id, definition, pos FROM definitions WHERE definition_lang='en'"):
        en_defs[did] = (d, pos)
    print('  VI definitions: {:,} | EN definitions: {:,}'.format(len(vi_defs), len(en_defs)))

    # --- liên kết word ↔ definition ---
    wd_vi = defaultdict(list)
    wd_en = defaultdict(list)
    for wid, did, ex in cur.execute(
            "SELECT word_id, definition_id, example FROM word_definitions"):
        if did in vi_defs:
            d, pos, sub = vi_defs[did]
            wd_vi[wid].append((d, pos, ex))
        elif did in en_defs:
            d, pos = en_defs[did]
            wd_en[wid].append((d, pos, ex))
    print('  EN words with VI definitions: {:,}'.format(len(wd_vi)))
    print('  EN words with EN definitions: {:,}'.format(len(wd_en)))

    # --- IPA ---
    ipa_map = {}
    for wid, ipa, region in cur.execute(
            "SELECT word_id, ipa, region FROM pronunciations WHERE ipa IS NOT NULL AND ipa <> ''"):
        if wid not in ipa_map:
            ipa_map[wid] = (ipa, region)

    # --- translations trực tiếp (vi) ---
    vi_tr = defaultdict(list)
    for wid, tr in cur.execute("SELECT word_id, translation FROM translations WHERE lang_code='vi'"):
        vi_tr[wid].append(tr)

    POS_VI = {
        'noun': 'danh từ', 'verb': 'động từ', 'adjective': 'tính từ',
        'adverb': 'trạng từ', 'pronoun': 'đại từ', 'preposition': 'giới từ',
        'conjunction': 'liên từ', 'interjection': 'thán từ', 'numeral': 'số từ',
        'article': 'mạo từ', 'auxiliary': 'trợ động từ', 'phrasal verb': 'cụm động từ',
    }

    for w, wid in en_words.items():
        entry = {}

        # 1) bản dịch trực tiếp
        if vi_tr.get(wid):
            entry['vi'] = vi_tr[wid][0]

        # 2) định nghĩa tiếng Việt → dùng làm nghĩa
        if wd_vi.get(wid):
            d, pos, ex = wd_vi[wid][0]
            entry.setdefault('vi', d)
            if pos:
                entry['pos'] = POS_VI.get(pos, pos)
            if ex:
                entry['ex_vi'] = ex
            # lấy thêm 2 nghĩa nữa làm nghĩa bổ sung
            extra = [x[0] for x in wd_vi[wid][1:3]]
            if extra:
                entry['vi_alt'] = extra

        # 3) định nghĩa tiếng Anh
        if wd_en.get(wid):
            d, pos, ex = wd_en[wid][0]
            entry['def_en'] = d
            if ex:
                entry['ex_en'] = ex
            if pos and 'pos' not in entry:
                entry['pos'] = POS_VI.get(pos, pos)

        # 4) IPA
        if wid in ipa_map:
            ipa, region = ipa_map[wid]
            entry['ipa'] = ipa

        if 'vi' in entry and entry['vi']:
            result[w] = entry

    con.close()
    print('  Extracted: {:,} EN->VI entries'.format(len(result)))

# TOEIC 600 — ưu tiên cao (nghĩa Việt chuẩn do người Việt biên soạn)
p = os.path.join(OUT, 'toeic_600_words.csv')
if os.path.exists(p):
    n = 0
    with open(p, encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            en = (r.get('english') or '').strip().lower()
            vi = (r.get('vietnamese') or '').strip()
            if not en or not vi:
                continue
            e = result.setdefault(en, {})
            e['vi'] = vi
            if r.get('pronounce'):
                e['ipa'] = r['pronounce']
            if r.get('type'):
                e['pos'] = r['type'].strip('nadv.')
            if r.get('explain'):
                e['def_en'] = r['explain']
            if r.get('example'):
                e['ex_en'] = r['example']
            if r.get('example_vietnamese'):
                e['ex_vi'] = r['example_vietnamese']
            if r.get('topic'):
                e['topic'] = r['topic']
            n += 1
    print('  TOEIC merged: {}'.format(n))

dest = os.path.join(OUT, 'vi_translations.json')
with open(dest, 'w', encoding='utf-8') as f:
    json.dump(result, f, ensure_ascii=False, separators=(',', ':'))
print('\n- {} - {:,} ban dich, {:,} bytes'.format(dest, len(result), os.path.getsize(dest)))
