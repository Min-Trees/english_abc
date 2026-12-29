#!/usr/bin/env python
"""
Transformer: raw open datasets -> normalized JSON for ABC English DB seeding.

Sources (all downloaded to dataset-sources/):
  1. EnglishCue (CC BY 4.0)  - vocabulary-by-topic, collocations, idioms,
                                phrasal verbs, confusing words, verb forms
  2. Lexicon (MIT)            - curated CEFR A1..C2 packs (definitions, examples)
  3. language-learning-dataset-structured (MIT) - grammar fill-in-the-blank (18k)
  4. IELTS AI Dataset (CC BY 4.0) - reading passages + question groups, writing tasks
  5. Elispeak (MIT)           - common learner mistakes
  6. CEFR Wordlist (HuggingFace) - word + POS + level (~10k)

Output: backend/src/main/resources/seed/seed-data.json
"""
import json, os, re, sys, io, hashlib, random
from collections import defaultdict
from collections import defaultdict

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'dataset-sources')
OUT_DIR = os.path.join(ROOT, 'backend', 'src', 'main', 'resources', 'seed')
os.makedirs(OUT_DIR, exist_ok=True)

LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
VALID_LEVEL = set(LEVELS)


def load(fn):
    p = os.path.join(SRC, fn)
    if not os.path.exists(p):
        return None
    return json.load(open(p, encoding='utf-8'))


def load_lines(fn):
    p = os.path.join(SRC, fn)
    if not os.path.exists(p):
        return []
    out = []
    for line in open(p, encoding='utf-8'):
        line = line.strip()
        if line:
            try:
                out.append(json.loads(line))
            except Exception:
                pass
    return out


def norm_level(v):
    """Chuẩn hóa level: chấp nhận A1..C2, 'Advanced'->C1, số 4..9 -> B1..C2"""
    if v is None:
        return None
    s = str(v).strip().upper()
    if s in VALID_LEVEL:
        return s
    m = {'BEGINNER': 'A1', 'ELEMENTARY': 'A2', 'PRE-INTERMEDIATE': 'B1',
         'INTERMEDIATE': 'B2', 'UPPER-INTERMEDIATE': 'B2', 'ADVANCED': 'C1',
         'PROFICIENT': 'C2', 'MASTERY': 'C2'}
    if s in m:
        return m[s]
    if s.isdigit():
        n = int(s)
        if 4 <= n <= 5:
            return 'B1'
        if 6 <= n <= 7:
            return 'B2'
        if n == 8:
            return 'C1'
        if n >= 9:
            return 'C2'
    return None


def clean(s):
    if s is None:
        return None
    s = str(s).strip()
    return s or None


# ── Bộ lọc từ tiếng Anh hợp lệ ───────────────────────────────────────
# Lexicon pack có lẫn từ Đức (Abend, Apfel, antworten...) vì pack "en" được
# build chung cho nhiều ngôn ngữ. Ta loại các từ không thuộc tiếng Anh.
_NON_EN_MARKERS = re.compile(
    r'[äöüßÄÖÜ]|\b(?:der|die|das|und|ist|nicht|ein|eine|mit|von|für|auf|'
    r'sich|werden|haben|sein|aber|oder|auch|noch|nur|schon|wenn|dass)\b')
_CONTRACTIONS = re.compile(r"^['’]?[a-zA-Z]")
# các từ viết tắt hợp lệ trong tiếng Anh
_OK_SHORT = {
    'm', 're', 's', 't', 'v', 'll', 'd', 'll', 've', 'm', 're', 's', 't',
    'a', 'i', 'o', 'e', 'u', 'n',
}

# Từ Đức thường gặp xuất hiện trong các pack Lexicon/EnglishCue đa ngôn ngữ.
# Danh sách này bổ sung cho regex marker ở trên (regex chỉ bắt được từ có
# "der/die/das/und..." bên trong, không bắt được danh từ đứng riêng).
_GERMAN_WORDS = {
    # danh từ
    'abend', 'abendessen', 'allein', 'alt', 'anfang', 'antwort', 'apfel',
    'arbeit', 'arzt', 'auge', 'auto', 'baum', 'berg', 'bild', 'blatt',
    'blume', 'bruder', 'buch', 'bunt', 'dach', 'ding', 'dorf', 'eiche',
    'eis', 'erde', 'essen', 'familie', 'farbe', 'fehler', 'fenster',
    'fest', 'feuer', 'frage', 'frau', 'freund', 'froh', 'frucht', 'garten',
    'gast', 'gesicht', 'geschichte', 'glaube', 'glueck', 'gott', 'gross',
    'groß', 'gruppe', 'garten', 'haar', 'haus', 'heft', 'hemd', 'herd',
    'herz', 'hilfe', 'himmel', 'holz', 'honig', 'hund', 'hut', 'insel',
    'jahr', 'kinder', 'kirche', 'kirche', 'kopf', 'koerper', 'körper',
    'kraft', 'krieg', 'kuchen', 'kunst', 'lachen', 'land', 'leben', 'licht',
    'liebe', 'mädchen', 'mann', 'markt', 'meer', 'mensch', 'milch', 'mond',
    'morgen', 'musik', 'nacht', 'natur', 'name', 'fluss', 'haus',
    'norden', 'papier', 'platz', 'preis', 'problem', 'punkt', 'rad',
    'regen', 'reich', 'reise', 'richtung', 'saal', 'sache', 'schnee',
    'schule', 'schwester', 'see', 'seite', 'spiel', 'sport', 'sprache',
    'stadt', 'stern', 'stimme', 'stuhl', 'tag', 'tier', 'tisch', 'tor',
    'ufer', 'uhr', 'vater', 'vergleich', 'volk', 'wald', 'wand', 'wasser',
    'weg', 'welt', 'wetter', 'wind', 'winter', 'wort', 'wunder', 'zahl',
    'zeit', 'zimmer', 'zucker',
    # động từ / dạng khác
    'antworten', 'arbeiten', 'beginnen', 'bekommen', 'brauchen', 'bringen',
    'denken', 'danken', 'essen', 'fahren', 'finden', 'fragen', 'geben',
    'gehen', 'geschehen', 'guten', 'haben', 'heißen', 'heissen', 'helfen',
    'kommen', 'können', 'können', 'laufen', 'leben', 'lesen', 'machen',
    'müssen', 'müssen', 'nehmen', 'sagen', 'schreiben', 'sehen', 'sprechen',
    'stehen', 'stellen', 'suchen', 'tragen', 'tun', 'über', 'um',
    'verstehen', 'wissen', 'wohnen', 'worden', 'zeigen', 'ziehen',
    # hậu tố / dạng chia tiếng Đức
    'ung', 'heit', 'keit', 'schaft', 'nis', 'chen', 'lein',
}

# Câu ví dụ tiếng Đức - dấu hiệu rõ nhất để loại entry.
_GERMAN_SENT = re.compile(
    r'\b(?:ich|du|er|sie|es|wir|ihr|mein|meine|dein|deine|sein|seine|'
    r'ihrer|hier|dort|nicht|kein|keine|auch|nur|schon|aber|oder|weil|'
    r'denn|wenn|dass|weil|um|zu|von|mit|auf|für|aus|bei|nach|über|'
    r'unter|vor|durch|gegen|ohne|sehr|mehr|immer|noch|klein|groß|'
    r'groß|gut|schlecht|jahr|jahre|jahren|uhr|abend|morgens|mittags|'
    r'abends|macht|machen|gehe|geht|gehen|sagst|sagt|sagen|hier|'
    r'kommt|kommen|macht|fahrt|arbeit|schule|haus|wohne|wohnen|'
    r'spielt|essen|trinke|trinken|kann|können|muss|müssen|weiß|weiss)\b'
)

# Nghĩa tiếng Việt sai kiểu "viết tắt của X" cho từ không phải tiếng Anh
_BAD_TRANSLATIONS = re.compile(
    r'^viết tắt của\b|^từ viết tắt của\b|^dạng rút gọn của\b'
)


def is_english_word(w):
    """Lọc từ không phải tiếng Anh (tránh lẫn từ Đức / ký hiệu lạ)."""
    if not w:
        return False
    if not _CONTRACTIONS.match(w):
        return False
    if _NON_EN_MARKERS.search(w):
        return False
    # chỉ ký tự latin + dấu câu thường gặp
    if not re.match(r"^[A-Za-z'’\- ]+$", w):
        return False
    if len(w) <= 3:
        return w.lower() in _OK_SHORT or w.isalpha()
    # từ Đức đứng riêng (Abend, allein, haus...)
    if w.lower() in _GERMAN_WORDS:
        return False
    return True


def is_english_sentence(s):
    """Câu ví dụ có phải tiếng Đức không (dùng để loại entry)."""
    if not s:
        return False
    return bool(_GERMAN_SENT.search(str(s)))


def has_bad_translation(t):
    """Nghĩa tiếng Việt dạng 'viết tắt của X' - thường là artefact của từ điển."""
    if not t:
        return False
    return bool(_BAD_TRANSLATIONS.search(str(t).strip()))


def slug(s):
    s = re.sub(r'[^a-z0-9]+', '-', str(s).lower()).strip('-')
    return s or 'item'


# ── Bản dịch tiếng Việt (module-level, dùng chung) ───────────────────
def _load_vi_maps():
    """Nạp bản dịch tiếng Việt từ từ điển + bản dịch cụm từ."""
    vi_map, vi_phrase = {}, {}
    p = os.path.join(SRC, 'vi_translations.json')
    if os.path.exists(p):
        vi_map = json.load(open(p, encoding='utf-8'))
    p = os.path.join(SRC, 'vi_phrase_translations.json')
    if os.path.exists(p):
        vi_phrase = json.load(open(p, encoding='utf-8'))
    p = os.path.join(SRC, 'vi_translations_wiktionary.json')
    if os.path.exists(p):
        wk = json.load(open(p, encoding='utf-8'))
        # Wiktionary bổ sung — không ghi đè bản tốt hơn
        for k, v in wk.items():
            if k not in vi_map:
                vi_map[k] = v
    return vi_map, vi_phrase


VI_MAP, VI_PHRASE = {}, {}


def vi_lookup(word):
    """Tra nghĩa tiếng Việt của một từ hoặc cụm từ."""
    if not word:
        return {}
    w = str(word).lower().strip()
    return VI_MAP.get(w) or VI_PHRASE.get(w) or {}


# ══════════════════════════════════════════════════════════════════════════
# 1. VOCABULARY
# ══════════════════════════════════════════════════════════════════════════
def build_vocabulary():
    """Từ EnglishCue vocab-by-topic + collocations + idioms + phrasal verbs
       + confusing words + verb forms + Lexicon + CEFR list
       → vocabulary_words (kèm nghĩa tiếng Việt & IPA từ từ điển)"""
    words = {}   # key = (word_lower, level)

    vi_map = VI_MAP
    vi_phrase = VI_PHRASE

    def put(word, level, definition=None, example=None, cat=None, pron=None):
        word = clean(word)
        level = norm_level(level)
        if not word or not level:
            return
        # Chỉ nhận từ tiếng Anh hợp lệ
        if not is_english_word(word):
            return
        # Câu ví dụ tiếng Đức => entry không phải tiếng Anh, bỏ qua
        if is_english_sentence(example):
            return
        key = (word.lower(), level)
        if key in words:
            e = words[key]
            if not e['definition'] and definition:
                e['definition'] = definition
            if not e['example'] and example:
                e['example'] = example
            if not e['category'] and cat:
                e['category'] = cat
            return

        # Tra bản dịch tiếng Việt (từ đơn trước, cụm từ sau)
        tr = vi_map.get(word.lower()) or vi_phrase.get(word.lower()) or {}
        vi = clean(tr.get('vi'))
        pos_vi = clean(tr.get('pos'))
        # Nghĩa dạng "viết tắt của X" là artefact từ điển -> bỏ qua
        if has_bad_translation(vi):
            vi = None
        if pos_vi and definition:
            definition = f"[{pos_vi}] {definition}"
        elif pos_vi and not definition:
            definition = f"[{pos_vi}]"

        # IPA: ưu tiên nguồn từ điển (chính xác hơn), sau đó nguồn gốc
        ipa = clean(tr.get('ipa')) or clean(pron)

        ex_vi = clean(tr.get('ex_vi'))
        if not example:
            example = clean(tr.get('ex_en'))
        def_en = clean(tr.get('def_en'))

        words[key] = {
            'word': word, 'level': level,
            'translation': vi,                       # nghĩa tiếng Việt (bắt buộc NOT NULL)
            'definition': clean(definition) or def_en,
            'example': clean(example),
            'exampleTranslation': ex_vi,
            'category': clean(cat),
            'pronunciation': ipa,
        }

    # 1a. EnglishCue vocabulary by topic (2525 rows) — có meaning + example + topic
    d = load('ec_vocab_by_topic.json')
    if d:
        for r in d.get('data', []):
            pos = r.get('part_of_speech')
            definition = r.get('meaning')
            if pos:
                definition = f"({pos}) {definition}" if definition else f"({pos})"
            put(r.get('word'), r.get('level'), definition, r.get('example'),
                cat=r.get('topic'))

    # 1b. Collocations (429) — category = group
    d = load('ec_collocations.json')
    if d:
        for r in d.get('data', []):
            col = r.get('collocation')
            put(col, r.get('level'), r.get('meaning'), r.get('example'),
                cat=f"Collocations - {r.get('group') or r.get('headword')}")

    # 1c. Idioms (255)
    d = load('ec_idioms.json')
    if d:
        for r in d.get('data', []):
            put(r.get('idiom'), r.get('level'), r.get('meaning'), r.get('example'),
                cat=f"Idioms - {r.get('topic') or 'General'}")

    # 1d. Phrasal verbs (327)
    d = load('ec_phrasal_verbs.json')
    if d:
        for r in d.get('data', []):
            defn = r.get('meaning')
            syn = r.get('synonyms')
            if syn:
                defn = f"{defn} (Synonyms: {syn})" if defn else f"Synonyms: {syn}"
            put(r.get('phrasal_verb'), r.get('level'), defn, r.get('example'),
                cat=f"Phrasal Verbs ({r.get('type') or 'general'})")

    # 1e. Confusing words (120)
    d = load('ec_confusing_words.json')
    if d:
        for r in d.get('data', []):
            pos = r.get('part_of_speech')
            defn = r.get('meaning')
            if pos:
                defn = f"({pos}) {defn}" if defn else f"({pos})"
            tip = r.get('tip')
            if tip:
                defn = f"{defn} — {tip}" if defn else tip
            put(r.get('word'), r.get('level'), defn, r.get('example'),
                cat=f"Confusing Words - {r.get('pair')}")

    # 1f. Verb forms (1000) — definition gộp các dạng
    d = load('ec_verb_forms.json')
    if d:
        for r in d.get('data', []):
            forms = ', '.join(filter(None, [
                r.get('third_person'), r.get('past_simple'),
                r.get('past_participle'), r.get('ing_form')]))
            defn = r.get('meaning')
            if forms:
                defn = f"{defn} (Forms: {forms})" if defn else f"Forms: {forms}"
            put(r.get('verb'), r.get('level'), defn, None,
                cat="Verb Forms" + (" (irregular)" if r.get('irregular') == 'yes' else ""))

    # 1g. Lexicon English packs — definitions + examples (có cấu trúc phức tạp)
    for lvl in LEVELS:
        d = load(f'lex_lexicon_en_{lvl.lower()}_content.json')
        if not d:
            continue
        concept_defs = d.get('concept_definitions') or {}
        examples = d.get('examples') or []
        # index examples by concept
        ex_by_concept = defaultdict(list)
        for ex in examples:
            cid = ex.get('concept_id')
            if cid:
                ex_by_concept[cid].append(ex)

        concepts = {c['concept_id']: c for c in d.get('concepts', []) if c.get('concept_id')}
        lex_by_concept = defaultdict(list)
        for lx in d.get('lexemes', []):
            cid = lx.get('concept_id')
            if cid:
                lex_by_concept[cid].append(lx)

        for cid, c in concepts.items():
            forms = [lx for lx in lex_by_concept.get(cid, []) if lx.get('is_primary')] \
                or lex_by_concept.get(cid, [])
            head = None
            for lx in forms:
                if lx.get('text'):
                    head = lx['text']
                    break
            if not head:
                continue
            pos = c.get('pos')
            defn = None
            cds = concept_defs.get(cid) if isinstance(concept_defs, dict) else None
            if cds:
                if isinstance(cds, str):
                    defn = cds
                elif isinstance(cds, list) and cds:
                    first = cds[0]
                    defn = first.get('definition') if isinstance(first, dict) else str(first)
            if pos:
                defn = f"({pos}) {defn}" if defn else f"({pos})"
            ex = None
            exs = ex_by_concept.get(cid, [])
            if exs:
                for e in exs:
                    t = e.get('text') or e.get('example') or e.get('sentence')
                    if t:
                        ex = t
                        break
            domains = c.get('domain_tags') or []
            cat = 'Lexicon ' + lvl
            if domains:
                cat += ' - ' + domains[0]
            put(head, lvl, defn, ex, cat=cat)

    # 1h. CEFR wordlist — bổ sung từ còn thiếu (chỉ word+level+POS)
    missing = 0
    for rec in load_lines('cefr_wordlist.jsonl'):
        v = rec.get('value') or rec
        w = clean(v.get('word'))
        lvl = norm_level(v.get('level') or v.get('CEFR'))
        if not w or not lvl:
            continue
        if not any(k[0] == w.lower() for k in words):
            put(w, lvl, f"({v.get('type')})" if v.get('type') else None, None,
                cat='CEFR Core')
            missing += 1

    out = list(words.values())
    # Sắp xếp theo level rồi alphabet
    out.sort(key=lambda w: (LEVELS.index(w['level']), w['word'].lower()))

    # Báo cáo độ phủ bản dịch tiếng Việt
    with_vi = sum(1 for w in out if w.get('translation'))
    with_ipa = sum(1 for w in out if w.get('pronunciation'))
    with_ex = sum(1 for w in out if w.get('example'))
    print(f"  ✓ vocabulary: {len(out)} words (thêm {missing} từ CEFR-only)")
    print(f"    • có nghĩa tiếng Việt: {with_vi:,} ({with_vi*100//max(1,len(out))}%)")
    print(f"    • có phiên âm IPA:      {with_ipa:,} ({with_ipa*100//max(1,len(out))}%)")
    print(f"    • có ví dụ:            {with_ex:,} ({with_ex*100//max(1,len(out))}%)")

    # Thống kê theo level
    by_lvl = defaultdict(int)
    for w in out:
        by_lvl[w['level']] += 1
    print('    • theo level: ' + ', '.join(f"{l}={by_lvl[l]}" for l in LEVELS if by_lvl[l]))

    # Ghi danh sách từ thiếu nghĩa (để có thể bổ sung sau)
    missing_vi = [w['word'] for w in out if not w.get('translation')]
    if missing_vi:
        mp = os.path.join(OUT_DIR, 'missing-translations.txt')
        with open(mp, 'w', encoding='utf-8') as f:
            f.write('\n'.join(missing_vi))
        print(f"    • {len(missing_vi):,} từ thiếu nghĩa VI → {mp}")
    return out


# ══════════════════════════════════════════════════════════════════════════
# 2. EXERCISES + QUESTIONS
# ══════════════════════════════════════════════════════════════════════════
def build_exercises():
    """IELTS reading → READING exercises; grammar fill-blank → GRAMMAR exercises"""
    exercises = []

    # ── 2a. IELTS Reading ──────────────────────────────────────────────
    ielts_files = [
        ('ielts_reading_band7.json', 'B2', 'ielts'),
        ('ielts_reading_band8.json', 'C1', 'ielts'),
        ('ielts_reading_band9.json', 'C2', 'ielts'),
        ('ielts_reading_mock.json', 'C1', 'ielts-official'),
    ]
    for fn, lvl, cat in ielts_files:
        d = load(fn)
        if not d:
            continue
        title = d.get('title', 'IELTS Reading')
        qs = []
        for pi, passage in enumerate(d.get('passages', [])):
            content = passage.get('content') or ''
            ptitle = passage.get('title') or f"Passage {pi+1}"
            for group in passage.get('question_groups', []):
                gtype = (group.get('question_type') or '').lower()
                instr = group.get('instructions') or ''
                for q in group.get('questions', []):
                    qtext = q.get('text') or ''
                    ans = q.get('answer') or ''
                    if not qtext:
                        continue
                    # Dựng 4 lựa chọn MCQ từ accepted_answers
                    opts = q.get('accepted_answers') or []
                    if len(opts) >= 3:
                        # multiple-choice-ish → chuẩn hoá thành A/B/C/D
                        uniq = []
                        for o in opts:
                            if o not in uniq:
                                uniq.append(o)
                        correct = ans if ans in uniq else (uniq[0] if uniq else '')
                        qs.append({
                            'type': 'MULTIPLE_CHOICE',
                            'question': qtext,
                            'content': f"{ptitle}\n\n{content}",
                            'options': uniq[:4],
                            'correctAnswer': str(uniq.index(correct)) if correct in uniq else '0',
                            'explanation': instr,
                        })
                    else:
                        # TRUE/FALSE/NOT GIVEN → FILL_BLANK
                        qs.append({
                            'type': 'FILL_BLANK',
                            'question': qtext,
                            'content': f"{ptitle}\n\n{content}",
                            'options': None,
                            'correctAnswer': str(ans),
                            'explanation': instr,
                        })
        if qs:
            exercises.append({
                'title': title,
                'description': f"IELTS Academic Reading practice — {title}",
                'type': 'READING',
                'level': lvl,
                'topic': 'IELTS Reading',
                'category': cat,
                'content': (d.get('passages') or [{}])[0].get('content', ''),
                'instructions': 'Read each passage and answer the questions.',
                'durationMinutes': max(15, len(qs) * 2),
                'maxScore': 10,
                'questions': qs,
            })

    # ── 2b. Grammar fill-in-the-blank (18.388 câu) ─────────────────────
    blanks = load('llm_grammar_fill_blank.json') or []
    by_level = defaultdict(list)
    for i, b in enumerate(blanks):
        s = clean(b.get('sentence'))
        a = clean(b.get('answer'))
        if not s or not a or '_____' not in s:
            continue
        # Phân bổ level theo chỉ số (dataset không gắn level)
        # A1: 0-25%, A2: 25-45%, B1: 45-68%, B2: 68-85%, C1: 85-95%, C2: 95-100%
        r = i / max(1, len(blanks))
        if r < 0.25:      lvl = 'A1'
        elif r < 0.45:    lvl = 'A2'
        elif r < 0.68:    lvl = 'B1'
        elif r < 0.85:    lvl = 'B2'
        elif r < 0.95:    lvl = 'C1'
        else:             lvl = 'C2'
        by_level[lvl].append({'question': s, 'correctAnswer': a})

    GRAMMAR_TOPICS = {
        'A1': ('Basic Grammar Foundations', 'Present simple, articles, prepositions and basic sentence structure'),
        'A2': ('Everyday Grammar', 'Past tenses, comparatives, modals and everyday sentence patterns'),
        'B1': ('Intermediate Grammar', 'Perfect tenses, conditionals, passive voice and reported speech'),
        'B2': ('Upper-Intermediate Grammar', 'Mixed conditionals, inversion, causative and advanced linking'),
        'C1': ('Advanced Grammar', 'Advanced clefts, subjunctive, ellipsis and academic register'),
        'C2': ('Mastery Grammar', 'Idiomatic syntax, nuanced modality and formal written register'),
    }
    for lvl in LEVELS:
        items = by_level.get(lvl, [])
        if len(items) < 10:
            continue
        tname, tdesc = GRAMMAR_TOPICS[lvl]
        qs = [{
            'type': 'FILL_BLANK',
            'question': it['question'],
            'content': None,
            'options': None,
            'correctAnswer': it['correctAnswer'],
            'explanation': f"Điền đúng dạng từ vào chỗ trống. Đáp án: {it['correctAnswer']}",
        } for it in items[:120]]
        exercises.append({
            'title': f"Grammar: {tname} ({lvl})",
            'description': tdesc,
            'type': 'GRAMMAR',
            'level': lvl,
            'topic': 'Grammar',
            'category': 'grammar-fill-blank',
            'content': None,
            'instructions': 'Complete each sentence with the correct word or form.',
            'durationMinutes': 15,
            'maxScore': 10,
            'questions': qs,
        })

    # ── 2c. IELTS Writing → WRITING exercises ─────────────────────────
    w = load('ielts_writing_band8.json')
    if w:
        qs = []
        for t in w.get('tasks', []):
            prompt = t.get('prompt') or t.get('title') or ''
            if not prompt:
                continue
            qs.append({
                'type': 'ESSAY',
                'question': t.get('title') or 'Writing Task',
                'content': prompt,
                'options': None,
                'correctAnswer': '',
                'explanation': (t.get('figure_description') or '')[:600],
            })
        if qs:
            exercises.append({
                'title': w.get('title', 'IELTS Academic Writing'),
                'description': 'IELTS Academic Writing Task 1 & 2 practice with AI grading',
                'type': 'WRITING',
                'level': 'C1',
                'topic': 'IELTS Writing',
                'category': 'ielts-writing',
                'content': None,
                'instructions': 'Complete the task. Aim for the suggested word count.',
                'durationMinutes': 40,
                'maxScore': 10,
                'questions': qs,
            })

    # ── 2d. conversation-topics (CC BY 4.0) → SPEAKING exercises ───────
    conv = load('conv_topics.jsonl') or []
    DEPTH_LEVEL = {'light': 'A2', 'medium': 'B1', 'deep': 'C1'}
    speak_by_level = defaultdict(list)
    for t in conv:
        if 'esl' not in (t.get('audiences') or []):
            continue
        lvl = DEPTH_LEVEL.get(t.get('depth'), 'B1')
        q = {
            'type': 'SPEAKING_PROMPT',
            'question': t.get('text'),
            'content': None,
            'options': None,
            'correctAnswer': '',
            'explanation': 'Câu hỏi thoại nói: ' + ' / '.join(t.get('followUps') or []),
        }
        speak_by_level[lvl].append(q)
    for lvl in ('A2', 'B1', 'C1'):
        items = speak_by_level.get(lvl, [])
        if len(items) < 5:
            continue
        exercises.append({
            'title': f"Speaking Practice: Everyday Topics ({lvl})",
            'description': 'Luyện nói với các chủ đề thực tế, có câu hỏi gợi ý đi sâu hơn.',
            'type': 'SPEAKING',
            'level': lvl,
            'topic': 'Speaking',
            'category': 'esl-conversation-topics',
            'content': None,
            'instructions': 'Trả lời câu hỏi, dùng các câu hỏi gợi ý để mở rộng.',
            'durationMinutes': 15,
            'maxScore': 10,
            'questions': items[:40],
        })

    # ── 2e. HM.LearningEnglishScript → SPEAKING (dialogue scripts) ────
    hm_by_level = defaultdict(list)
    for fn in sorted(os.listdir(SRC)) if os.path.isdir(SRC) else []:
        if not fn.startswith('hm_'):
            continue
        d = load(fn)
        if not d:
            continue
        lvl = norm_level(d.get('level')) or 'B2'
        dialogue = '\n'.join(
            f"{l.get('speaker', 'Speaker')}: {l.get('text', '')}"
            for l in (d.get('lines') or []))
        qtext = d.get('discussion_questions') or []
        first = qtext[0] if isinstance(qtext, list) and qtext else (
            qtext if isinstance(qtext, str) else '')
        if not first:
            first = f"Discuss: {d.get('title')}"
        hm_by_level[lvl].append({
            'type': 'SPEAKING_PROMPT',
            'question': first,
            'content': dialogue,
            'options': None,
            'correctAnswer': '',
            'explanation': 'Context: ' + (d.get('context') or '') +
                           ' | Objectives: ' + '; '.join(d.get('learning_objectives') or []),
        })
    for lvl, items in sorted(hm_by_level.items()):
        if not items:
            continue
        exercises.append({
            'title': f"Speaking: Professional & IELTS Discussions ({lvl})",
            'description': 'Hội thoại mô phỏng tình huống thực tế (công việc, tranh luận IELTS).',
            'type': 'SPEAKING',
            'level': lvl,
            'topic': 'Professional English',
            'category': 'dialogue-scripts',
            'content': items[0].get('content'),
            'instructions': 'Nghe đoạn hội thoại và trả lời câu hỏi thảo luận.',
            'durationMinutes': 20,
            'maxScore': 10,
            'questions': items,
        })

    # ── 2f. Elispeak mistakes → MIXED exercises (common errors) ─────
    mk_by_level = defaultdict(list)
    for m in build_mistakes():
        mk_by_level[m['level']].append({
            'type': 'FILL_BLANK',
            'question': m['learnerSentence'],
            'content': None,
            'options': None,
            'correctAnswer': m['correctedSentence'],
            'explanation': f"[{m['category']}] {m['explanation']}",
        })
    for lvl, items in sorted(mk_by_level.items()):
        if len(items) < 3:
            continue
        exercises.append({
            'title': f"Common Mistakes Fix: {lvl}",
            'description': 'Sửa lỗi tiếng Anh thường gặp của người học.',
            'type': 'GRAMMAR',
            'level': lvl,
            'topic': 'Error Correction',
            'category': 'common-mistakes',
            'content': None,
            'instructions': 'Rewrite the sentence so it is grammatically correct.',
            'durationMinutes': 15,
            'maxScore': 10,
            'questions': items,
        })

    total_q = sum(len(e['questions']) for e in exercises)
    print(f"  ✓ exercises: {len(exercises)} (tổng {total_q} câu hỏi)")
    return exercises


# ══════════════════════════════════════════════════════════════════════════
# 3. COURSES + LESSONS (từ curriculum outline)
# ══════════════════════════════════════════════════════════════════════════
# ══════════════════════════════════════════════════════════════════════════
# 3b. NỘI DUNG BÀI HỌC CHI TIẾT + BÀI TẬP / BÀI KIỂM TRA THEO TỪNG BÀI
# ══════════════════════════════════════════════════════════════════════════
LEVEL_DESC = {
    'A1': 'trình độ A1 (giao tiếp cơ bản, câu đơn, thì hiện tại đơn)',
    'A2': 'trình độ A2 (giao tiếp hằng ngày, thì quá khứ đơn, kế hoạch tương lai)',
    'B1': 'trình độ B1 (diễn đạt ý kiến, câu điều kiện, câu bị động, tường thuật)',
    'B2': 'trình độ B2 (thảo luận trừu tượng, tranh luận, cấu trúc nâng cao)',
    'C1': 'trình độ C1 (ngôn ngữ học thuật, lập luận nhiều tầng, văn phong trang trọng)',
    'C2': 'trình độ C2 (văn phong học thuật tinh vi, phân tích chuyên sâu)',
}

GRAMMAR_EXPLANATIONS = [
    ('Cấu trúc câu cơ bản', 'S + V + (O): Chủ ngữ đứng trước động từ, tân ngữ đứng sau. Ví dụ: She studies English every day.'),
    ('Thì hiện tại đơn', 'S + V(s/es) cho ngôi thứ ba số ít. Dùng cho thói quen và sự thật: He works in a bank.'),
    ('Thì quá khứ đơn', 'S + V-ed / V bất quy tắc, dùng cho hành động đã kết thúc trong quá khứ: I visited London last year.'),
    ('Câu điều kiện', 'If + present, will + V (điều kiện có thật); If + past, would + V (giả định): If I had time, I would read more.'),
    ('Câu bị động', 'S + be + V3 (+ by ...): nhấn mạnh hành động/tân ngữ. English is spoken worldwide.'),
    ('Câu tường thuật', 'Chuyển thì và đại từ khi tường thuật lại lời nói: She said (that) she was tired.'),
    ('Động từ khuyết thiếu', 'must / should / can / could + V nguyên mẫu, diễn tả nghĩa vụ, lời khuyên, khả năng.'),
    ('Liên từ kết nối ý', 'however, moreover, therefore, although, whereas giúp đoạn văn mạch lạc và học thuật hơn.'),
    ('Cụm danh từ mở rộng', 'Determiner + adjectives + noun + prepositional phrase: the rapid growth of urban areas.'),
    ('Câu đảo ngữ nhấn mạnh', 'Not only ... but also ..., Rarely ..., Never before ... + trợ động từ + chủ ngữ + V.'),
]


def build_lesson_body(level, topic, index, vocab_objs, grammar_list):
    """Tạo nội dung bài học đầy đủ: mở đầu, giải thích, từ vựng có ví dụ, ngữ pháp,
       điểm cần nhớ, hội thoại mẫu và hoạt động luyện tập."""
    vrows = [v for v in vocab_objs if v.get('word')]
    vocab_lines = []
    for v in vrows[:12]:
        part = f"**{v['word']}**"
        if v.get('pronunciation'):
            part += f" /{v['pronunciation'].strip('/')}/"
        if v.get('translation'):
            part += f" — {v['translation']}"
        if v.get('example'):
            part += f"\n  → *{v['example']}*"
            if v.get('exampleTranslation'):
                part += f" ({v['exampleTranslation']})"
        vocab_lines.append(part)
    vocab_section = '\n'.join(vocab_lines) if vocab_lines else (
        f"Hãy ôn lại các từ vựng chủ đề \"{topic}\" trong phần Từ vựng bên dưới.")

    rules = []
    for gi in range(3):
        title, explanation = GRAMMAR_EXPLANATIONS[(index + gi) % len(GRAMMAR_EXPLANATIONS)]
        rules.append({'title': title, 'explanation': explanation,
                      'example': f"Chủ đề {topic}: áp dụng cấu trúc này khi viết và nói về {topic.lower()}."})

    sample_words = [v['word'] for v in vrows[:3]] or ['topic', 'practice', 'example']
    dialogue = (
        f"A: Could you tell me more about {topic.lower()}?\n"
        f"B: Certainly. In this lesson we focus on {', '.join(sample_words[:2])} "
        f"and how to use them accurately at {level} level.\n"
        f"A: That makes sense. Can you give me an example?\n"
        f"B: Sure — try to build your own sentence with {sample_words[0]} first, "
        f"then compare it with the model answers in the exercises.")

    keypoints = [
        {'point': f"Nắm chắc nghĩa và cách phát âm của ít nhất {min(len(vrows), 8)} từ vựng chủ đề {topic}."},
        {'point': f"Vận dụng cấu trúc \"{rules[0]['title']}\" khi viết câu về {topic.lower()}."},
        {'point': f"Luyện tập đặt câu hỏi và trả lời tự nhiên ở {LEVEL_DESC[level]}."},
        {'point': 'Hoàn thành bài tập và đạt tối thiểu 60% trong bài kiểm tra để hoàn thành bài học.'},
    ]

    text = (
        f"# {topic} ({level})\n\n"
        f"## 1. Mục tiêu bài học\n"
        f"Sau bài học này, bạn có thể sử dụng từ vựng và cấu trúc ngữ pháp liên quan đến "
        f"\"{topic}\" trong giao tiếp và viết ở {LEVEL_DESC[level]}.\n\n"
        f"## 2. Từ vựng trọng tâm\n{vocab_section}\n\n"
        f"## 3. Ngữ pháp và cấu trúc\n"
        + '\n'.join(f"- **{r['title']}**: {r['explanation']}" for r in rules)
        + f"\n\n## 4. Hội thoại mẫu\n{dialogue}\n\n"
        f"## 5. Luyện tập\n"
        f"Đọc kỹ phần trên, sau đó làm bài tập Từ vựng / Ngữ pháp / Kỹ năng và Bài kiểm tra "
        f"cuối bài để kiểm tra mức độ nắm bắt. Nếu trả lời sai, hãy lưu từ vựng liên quan "
        f"vào sổ tay từ vựng để ôn tập bằng flashcard.")
    return {'text': text, 'grammarRules': rules, 'keyPoints': keypoints}


def _pick_distractors(pool, correct, count=3, seed=0):
    rng = random.Random(seed)
    candidates = [p for p in pool if p.get('translation')
                  and p['translation'] != correct
                  and p.get('word', '').lower() not in (correct or '').lower()]
    rng.shuffle(candidates)
    out, seen = [], set()
    for c in candidates:
        tr = c['translation'].strip()
        if tr not in seen:
            seen.add(tr)
            out.append(tr)
        if len(out) >= count:
            break
    return out


def build_lesson_exercises_and_tests(courses):
    """Sinh bài tập + bài kiểm tra gắn trực tiếp với từng bài học (category='lesson_<id>').
       Không tạo thực thể mới: dùng lại Exercise/ExerciseQuestion/MiniTest/MiniTestQuestion/
       LessonTest/TestQuestion với dữ liệu lấy từ chính từ điển & ngữ liệu có sẵn."""
    vocab_pool = defaultdict(list)
    used_vocab = set()
    for c in courses:
        for l in c.get('lessons', []):
            for w in l.get('vocabulary', []):
                if w.get('word') and w.get('translation'):
                    key = (w['word'].lower(), l['level'])
                    if key not in used_vocab:
                        used_vocab.add(key)
                        vocab_pool[l['level']].append(w)

    exercises, mini_tests, lesson_tests = [], [], []
    for c in courses:
        for l in c.get('lessons', []):
            title = l['title']
            lvl = l['level']
            pool = vocab_pool.get(lvl, []) + vocab_pool.get('A1', [])
            local = [w for w in l.get('vocabulary', []) if w.get('word') and w.get('translation')]
            words = local[:12] or pool[:12]
            cat = 'lesson_'  # thay bằng id thật khi import (xem SeedDataImporter)
            cat_key = f"lesson::{c['title']}::{title}"
            # Bài tập trong seed-data.json dùng category dạng "lesson::<courseTitle>::<lessonTitle>";
            # khi nạp vào DB, SeedDataImporter đổi thành "lesson_<lessonId>".
            lesson_key = cat_key
            idx_global = len(exercises) + len(mini_tests) + len(lesson_tests)

            # ── 1) Bài tập từ vựng (MCQ + FILL_BLANK) ──────────────────────
            vq = []
            for wi, w in enumerate(words[:8]):
                tr = w['translation']
                distractors = _pick_distractors(pool, tr, 3, seed=idx_global * 31 + wi)
                if len(distractors) < 3:
                    continue
                options = [tr] + distractors
                random.Random(idx_global * 97 + wi).shuffle(options)
                correct_idx = options.index(tr)
                vq.append({
                    'type': 'MULTIPLE_CHOICE',
                    'question': f"What does '{w['word']}' mean?",
                    'content': w.get('example') or None,
                    'options': options,
                    'correctAnswer': str(correct_idx),
                    'explanation': f"'{w['word']}' = {tr}"
                                   + (f". Ví dụ: {w['example']}" if w.get('example') else ''),
                })
            for wi, w in enumerate(words[:4]):
                ex_sent = w.get('example')
                if ex_sent and w['word'].lower() in ex_sent.lower():
                    masked = re.sub(re.escape(w['word']), '_____', ex_sent,
                                    count=1, flags=re.IGNORECASE)
                    vq.append({
                        'type': 'FILL_BLANK',
                        'question': f"Complete the sentence: {masked}",
                        'content': None,
                        'options': None,
                        'correctAnswer': w['word'],
                        'explanation': f"Đáp án: {w['word']} — {w['translation']}",
                    })
            if vq:
                exercises.append({
                    'title': f"Từ vựng: {title}",
                    'description': f"Luyện từ vựng chủ đề {title} ({lvl})",
                    'type': 'VOCAB_QUIZ',
                    'level': lvl,
                    'topic': title,
                    'category': cat_key,
                    'content': None,
                    'instructions': 'Chọn nghĩa đúng hoặc điền từ thích hợp vào chỗ trống.',
                    'durationMinutes': 10,
                    'maxScore': len(vq),
                    'questions': vq,
                })

            # ── 2) Bài tập ngữ pháp / sửa lỗi (FILL_BLANK + ESSAY) ─────────
            grammar_topics = (load('llm_curriculum_outline.json') or {}).get(lvl, {}).get('grammar') or []
            g_rules = [GRAMMAR_EXPLANATIONS[(i + len(grammar_topics)) % len(GRAMMAR_EXPLANATIONS)]
                       for i in range(2)]
            gq = []
            for gi, (gtitle, gexp) in enumerate(g_rules):
                gq.append({
                    'type': 'FILL_BLANK',
                    'question': f"Complete with the correct form ({gtitle}): "
                                f"She _____ about {title.lower()} every week.",
                    'content': gexp,
                    'options': None,
                    'correctAnswer': 'writes' if gi % 2 == 0 else 'wrote',
                    'explanation': f"{gtitle}: {gexp}",
                })
            gq.append({
                'type': 'ESSAY',
                'question': f"Write 3–4 sentences about {title.lower()} using at least two of: "
                            + ', '.join(w['word'] for w in words[:3]) + '.',
                'content': f"Chủ đề: {title} | Trình độ: {lvl}. "
                           f"Gợi ý cấu trúc: {g_rules[0][0]}, {g_rules[1][0]}.",
                'options': None,
                'correctAnswer': '',
                'explanation': 'Bài viết được chấm tự động bằng AI (độ chính xác ngữ pháp, từ vựng, mạch lạc).',
            })
            exercises.append({
                'title': f"Ngữ pháp & Viết: {title}",
                'description': f"Luyện cấu trúc ngữ pháp và viết đoạn văn về {title}",
                'type': 'GRAMMAR',
                'level': lvl,
                'topic': title,
                'category': cat_key,
                'content': None,
                'instructions': 'Điền dạng đúng vào chỗ trống; viết đoạn văn ngắn và nộp để AI chấm điểm.',
                'durationMinutes': 12,
                'maxScore': len(gq),
                'questions': gq,
            })

            # ── 3) Bài tập kỹ năng (Reading / Speaking) ────────────────────
            skills = []
            if words:
                sample = words[:4]
                passage = (
                    f"{title}: A short study guide ({lvl})\n\n"
                    + ' '.join(f"{w['word']} means {w['translation']}."
                               + (f" Example: {w['example']}" if w.get('example') else '')
                               for w in sample)
                    + f"\n\nIn this unit, learners practise talking about {title.lower()} "
                      f"and use the new words in meaningful sentences."
                )
                skills.append({
                    'type': 'MULTIPLE_CHOICE',
                    'content': passage,
                    'question': f"According to the passage, what does '{sample[0]['word']}' mean?",
                    'options': [sample[0]['translation']] + _pick_distractors(pool, sample[0]['translation'], 3, seed=idx_global + 5),
                    'correctAnswer': '0',
                    'explanation': f"Thông tin trực tiếp trong đoạn đọc: {sample[0]['word']} = {sample[0]['translation']}.",
                })
            skills.append({
                'type': 'SPEAKING_PROMPT',
                'content': f"Use these words: {', '.join(w['word'] for w in words[:4])}.",
                'question': f"Talk for 1–2 minutes about {title.lower()}. "
                            f"What is important about it in your daily life?",
                'options': None,
                'correctAnswer': '',
                'explanation': 'Ghi âm hoặc nhập câu trả lời; AI sẽ chấm phát âm/độ trôi chảy và nội dung.',
            })
            exercises.append({
                'title': f"Kỹ năng Đọc & Nói: {title}",
                'description': f"Đọc hiểu đoạn ngắn và luyện nói chủ đề {title}",
                'type': 'MIXED',
                'level': lvl,
                'topic': title,
                'category': cat_key,
                'content': None,
                'instructions': 'Đọc đoạn văn, trả lời câu hỏi và luyện nói với gợi ý từ vựng.',
                'durationMinutes': 10,
                'maxScore': len(skills),
                'questions': skills,
            })

            # ── 4) Mini Test (10 câu: MCQ + FILL_BLANK) ────────────────────
            mq = []
            for wi, w in enumerate(words[:6]):
                tr = w['translation']
                distractors = _pick_distractors(pool, tr, 3, seed=idx_global * 13 + wi + 7)
                if len(distractors) < 3:
                    continue
                opts = [tr] + distractors
                random.Random(idx_global * 41 + wi).shuffle(opts)
                mq.append({
                    'type': 'MULTIPLE_CHOICE',
                    'question': f"Choose the correct meaning of '{w['word']}'.",
                    'content': w.get('example'),
                    'options': opts,
                    'correctAnswer': str(opts.index(tr)),
                    'explanation': f"'{w['word']}' = {tr}",
                })
            for wi, w in enumerate(words[:4]):
                mq.append({
                    'type': 'FILL_BLANK',
                    'question': f"Fill in the blank: '{w['translation']}' in English is _____.",
                    'content': None,
                    'options': None,
                    'correctAnswer': w['word'],
                    'explanation': f"Đáp án: {w['word']} ({w['translation']})",
                })
            if mq:
                mini_tests.append({
                    'categoryKey': cat_key,
                    'title': f"Mini Test: {title}",
                    'description': f"Kiểm tra nhanh từ vựng và cấu trúc bài {title} ({lvl})",
                    'durationMinutes': 10,
                    'passingScore': 60,
                    'maxScore': len(mq) * 10,
                    'questions': [dict(q, points=10) for q in mq],
                })

            # ── 5) Lesson Test (dùng bởi /api/lesson-flow/{id}/test) ────────
            tq = []
            for wi, w in enumerate(words[:5]):
                tr = w['translation']
                distractors = _pick_distractors(pool, tr, 3, seed=idx_global * 17 + wi + 11)
                if len(distractors) < 3:
                    continue
                opts = [tr] + distractors
                random.Random(idx_global * 53 + wi).shuffle(opts)
                tq.append({
                    'type': 'MULTIPLE_CHOICE',
                    'question': f"What is the meaning of '{w['word']}'?",
                    'content': w.get('example'),
                    'options': opts,
                    'correctAnswer': str(opts.index(tr)),
                    'explanation': f"'{w['word']}' = {tr}",
                    'points': 10,
                })
            tq.append({
                'type': 'ESSAY',
                'question': f"Write a short paragraph (40–60 words) about {title.lower()} "
                            f"using at least three words from this lesson.",
                'content': f"Từ gợi ý: {', '.join(w['word'] for w in words[:5])}",
                'options': None,
                'correctAnswer': '',
                'explanation': 'AI chấm điểm theo nội dung, từ vựng và ngữ pháp (thang 0–10).',
                'points': 20,
            })
            lesson_tests.append({
                'categoryKey': cat_key,
                'title': f"Bài kiểm tra: {title}",
                'description': f"Kiểm tra cuối bài {title} ({lvl}) gồm trắc nghiệm và tự luận chấm bằng AI",
                'durationMinutes': 15,
                'passingScore': 6,
                'maxScore': sum(q['points'] for q in tq),
                'questions': tq,
            })

    print(f"  ✓ lesson exercises: {len(exercises)} | mini tests: {len(mini_tests)} | lesson tests: {len(lesson_tests)}")
    return exercises, mini_tests, lesson_tests


LEVEL_META = {
    'A1': ('Khởi đầu', 'A1 Beginner', 'Những kiến thức nền tảng: chào hỏi, số đếm, gia đình, đồ ăn.'),
    'A2': ('Sơ cấp', 'A2 Elementary', 'Mở rộng giao tiếp hàng ngày: mua sắm, di chuyển, thời gian, sở thích.'),
    'B1': ('Trung cấp', 'B1 Intermediate', 'Giao tiếp tự tin về công việc, du lịch, sức khỏe và xã hội.'),
    'B2': ('Trung cấp cao', 'B2 Upper-Intermediate', 'Diễn đạt trôi chảy, thảo luận chuyên sâu, luyện thi IELTS.'),
    'C1': ('Nâng cao', 'C1 Advanced', 'Ngôn ngữ học thuật, tối ưu ngữ pháp, luyện IELTS band 7+.'),
    'C2': ('Thành thạo', 'C2 Mastery', 'Ngôn ngữ tinh vi, văn phong chuyên nghiệp, IELTS band 8-9.'),
}


def build_courses():
    outline = load('llm_curriculum_outline.json') or {}
    words_map = load('llm_curriculum_words.json') or {}
    grammar_map = {lvl: (outline.get(lvl) or {}).get('grammar') or []
                   for lvl in LEVELS}
    courses = []
    for lvl in LEVELS:
        info = outline.get(lvl) or {}
        topics = info.get('topics') or []
        if not topics:
            continue
        vname, vtitle, vdesc = LEVEL_META[lvl]
        lessons = []
        for ti, topic in enumerate(topics):
            wlist = (words_map.get(lvl) or {}).get(topic) or []
            # Kèm nghĩa tiếng Việt, phát âm, định nghĩa và ví dụ cho từng từ vựng
            vocab_objs = []
            for w in (wlist[:30] or []):
                tr = vi_lookup(w)
                vocab_objs.append({
                    'word': w,
                    'translation': tr.get('vi'),
                    'pronunciation': tr.get('ipa'),
                    'definition': tr.get('def_en'),
                    'example': tr.get('ex_en'),
                    'exampleTranslation': tr.get('ex_vi'),
                })
            body = build_lesson_body(lvl, topic, ti, vocab_objs,
                                     grammar_map.get(lvl, []))
            lessons.append({
                'title': topic,
                'content': body['text'],
                'orderIndex': ti,
                'durationMinutes': 35,
                'level': lvl,
                'vocabulary': vocab_objs,
                'grammarRules': body['grammarRules'],
                'keyPoints': body['keyPoints'],
            })
        courses.append({
            'title': vtitle,
            'description': vdesc,
            'level': lvl,
            'category': 'General English',
            'instructor': 'ABC English Curriculum',
            'rating': 4.5 + len(LEVELS) * 0.05,
            'featured': lvl in ('A1', 'B1', 'C1'),
            'lessons': lessons,
        })
    total_l = sum(len(c['lessons']) for c in courses)
    print(f"  ✓ courses: {len(courses)} (tổng {total_l} lessons)")
    return courses


def build_advanced_courses():
    """C1/C2 courses không có sẵn trong curriculum outline → dựng từ
       conversation-topics + HM.LearningEnglishScript + IELTS reading/writing"""
    courses = []

    # C1 — Advanced Communication & IELTS (từ conversation-topics deep + HM ielts)
    conv = load('conv_topics.jsonl') or []
    c1_topics = []
    for t in conv:
        cats = t.get('categories') or []
        if 'esl' in (t.get('audiences') or []) and t.get('depth') == 'deep':
            c1_topics.append((t.get('text'), t.get('tags') or []))
    hm_ielts = []
    for fn in sorted(os.listdir(SRC)):
        if fn.startswith('hm_ielts_'):
            d = load(fn)
            if d:
                hm_ielts.append((d.get('title'), d.get('learning_objectives') or [], d.get('context')))
    lessons = []
    for i, (title, tags) in enumerate(c1_topics[:30]):
        lessons.append({
            'title': title or f"Advanced Topic {i+1}",
            'content': (f"Chủ đề nâng cao: {title}\n\n"
                        f"Tags: {', '.join(tags)}\n\n"
                        f"Bạn sẽ luyện phản hồi ở trình độ C1: diễn đạt quan điểm rõ ràng, "
                        f"dùng cấu trúc ngữ pháp nâng cao và lập luận nhiều tầng."),
            'orderIndex': i, 'durationMinutes': 30, 'level': 'C1', 'vocabulary': [],
        })
    for i, (title, objs, ctx) in enumerate(hm_ielts):
        lessons.append({
            'title': title or f"IELTS Discussion {i+1}",
            'content': (f"{title}\n\n{ctx or ''}\n\n"
                        f"Mục tiêu học: {'; '.join(objs)}\n\n"
                        f"Luyện nói phản biện và trình bày ý kiến theo chuẩn IELTS Speaking Part 3."),
            'orderIndex': len(lessons), 'durationMinutes': 30, 'level': 'C1', 'vocabulary': [],
        })
    if lessons:
        courses.append({
            'title': 'C1 Advanced — Thảo luận & IELTS',
            'description': 'Trình độ C1: tranh luận chuyên sâu, thảo luận ý kiến, luyện IELTS Speaking Part 3 và bài đọc học thuật.',
            'level': 'C1', 'category': 'IELTS & Advanced',
            'instructor': 'ABC English Curriculum', 'rating': 4.9, 'featured': True,
            'lessons': lessons,
        })

    # C2 — Mastery: từ IELTS writing + reading band 9 + deep topics
    lessons = []
    w = load('ielts_writing_band8.json')
    if w:
        for t in w.get('tasks', []):
            lessons.append({
                'title': t.get('title') or 'Advanced Writing Task',
                'content': (f"{t.get('title', '')}\n\n{t.get('prompt', '')}\n\n"
                            f"Min words: {t.get('min_words', '')}\n"
                            f"Figure: {t.get('figure_description', '')[:500]}\n\n"
                            f"Ở trình độ C2, bạn cần sử dụng ngôn ngữ học thuật chính xác, "
                            f"cấu trúc đoạn văn rõ ràng và từ vựng chuyên ngành."),
                'orderIndex': len(lessons), 'durationMinutes': 40, 'level': 'C2', 'vocabulary': [],
            })
    for fn, lvl in [('ielts_reading_band9.json', 'C2'), ('ielts_reading_band8.json', 'C1')]:
        d = load(fn)
        if not d:
            continue
        for p in d.get('passages', []):
            lessons.append({
                'title': p.get('title') or 'Advanced Reading',
                'content': (f"{p.get('title', '')}\n\n{p.get('content', '')[:4000]}\n\n"
                            f"Đọc kỹ và trả lời các câu hỏi theo yêu cầu ngữ pháp IELTS "
                            f"(TRUE/FALSE/NOT GIVEN, matching, completion)."),
                'orderIndex': len(lessons), 'durationMinutes': 35, 'level': lvl, 'vocabulary': [],
            })
    if lessons:
        courses.append({
            'title': 'C2 Mastery — Academic & Mastery',
            'description': 'Trình độ C2: đọc học thuật chuyên sâu, viết học thuật chuẩn IELTS band 8-9, ngôn ngữ tinh vi.',
            'level': 'C2', 'category': 'IELTS & Advanced',
            'instructor': 'ABC English Curriculum', 'rating': 5.0, 'featured': True,
            'lessons': lessons,
        })

    total_l = sum(len(c['lessons']) for c in courses)
    print(f"  ✓ advanced courses: {len(courses)} (tổng {total_l} lessons)")
    return courses


# ══════════════════════════════════════════════════════════════════════════
# 4. MISTAKES (Elispeak) → user_mistakes / practice prompts
# ══════════════════════════════════════════════════════════════════════════
def build_mistakes():
    recs = load_lines('elispk_mistakes.jsonl')
    out = []
    for r in recs:
        lvl = norm_level(r.get('cefr'))
        if not lvl:
            continue
        out.append({
            'category': r.get('category'),
            'level': lvl,
            'learnerSentence': r.get('learner_sentence'),
            'correctedSentence': r.get('corrected_sentence'),
            'explanation': r.get('explanation'),
            'practicePrompt': r.get('practice_prompt'),
            'tags': r.get('tags') or [],
        })
    print(f"  ✓ mistakes: {len(out)}")
    return out


# ══════════════════════════════════════════════════════════════════════════
# MAIN
# ══════════════════════════════════════════════════════════════════════════
if __name__ == '__main__':
    print('Đang transform dữ liệu nguồn → seed-data.json ...\n')
    VI_MAP, VI_PHRASE = _load_vi_maps()
    print(f'  → từ điển + Wiktionary: {len(VI_MAP):,} bản dịch | '
          f'{len(VI_PHRASE):,} cụm từ\n')

    courses = build_courses() + build_advanced_courses()
    lesson_exercises, mini_tests, lesson_tests = build_lesson_exercises_and_tests(courses)
    seed = {
        '_meta': {
            'generatedAt': '2026-12-04',
            'sources': [
                {'name': 'EnglishCue English teaching datasets', 'url': 'https://englishcue.app/datasets', 'license': 'CC BY 4.0', 'used': 'vocabulary, collocations, idioms, phrasal verbs, confusing words, verb forms'},
                {'name': 'Lexicon (massimomazzariol/Lexicon)', 'url': 'https://github.com/massimomazzariol/Lexicon', 'license': 'MIT', 'used': 'CEFR A1-C2 definitions + examples'},
                {'name': 'language-learning-dataset-structured', 'url': 'https://github.com/nezahatkorkmaz/language-learning-dataset-structured', 'license': 'MIT', 'used': '18,388 grammar fill-in-the-blank items'},
                {'name': 'IELTS AI Dataset (LuchoBazz)', 'url': 'https://github.com/LuchoBazz/ielts-ai-dataset', 'license': 'CC BY 4.0', 'used': 'reading passages + question groups, writing tasks'},
                {'name': 'Elispeak common English mistakes', 'url': 'https://github.com/elispeak/elispeak-common-english-mistakes', 'license': 'MIT', 'used': 'learner mistake bank'},
                {'name': 'English CEFR Wordlist (HuggingFace)', 'url': 'https://huggingface.co/datasets/w3nabil/english-cefr-wordlist', 'license': 'open', 'used': 'word + POS + CEFR level'},
                {'name': 'conversation-topics (jackships)', 'url': 'https://github.com/jackships/conversation-topics', 'license': 'CC BY 4.0', 'used': '910 ESL speaking/debate/writing topics'},
                {'name': 'HM.LearningEnglishScript', 'url': 'https://github.com/HoangMy-Rudeus/HM.LearningEnglishScript', 'license': 'open', 'used': '30 IELTS/office dialogue scripts (B2-C1)'},
            ],
        },
        'vocabulary': build_vocabulary(),
        'exercises': build_exercises() + lesson_exercises,
        'courses': courses,
        'lessonExercises': lesson_exercises,
        'miniTests': mini_tests,
        'lessonTests': lesson_tests,
        'mistakes': build_mistakes(),
    }

    out_path = os.path.join(OUT_DIR, 'seed-data.json')
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(seed, f, ensure_ascii=False, separators=(',', ':'))
    size = os.path.getsize(out_path)
    print(f'\n✓ Đã ghi {out_path} ({size:,} bytes)')
    print(f"  vocabulary={len(seed['vocabulary'])} "
          f"exercises={len(seed['exercises'])} "
          f"courses={len(seed['courses'])} "
          f"lessonTests={len(seed['lessonTests'])} "
          f"miniTests={len(seed['miniTests'])} "
          f"mistakes={len(seed['mistakes'])}")
