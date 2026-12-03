"""
Bổ sung bản dịch tiếng Việt cho các cụm từ (collocations / idioms / phrasal verbs)
bằng cách tra từng từ thành phần trong từ điển và ghép lại.

Output: dataset-sources/vi_phrase_translations.json
"""
import json, os, sys, io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dataset-sources')

vi_map = json.load(open(os.path.join(OUT, 'vi_translations.json'), encoding='utf-8'))

PHRASE_OVERRIDE = {
    'pay attention': 'chú ý',
    'give attention': 'dành sự chú ý',
    'add up': 'cộng lại; có lý',
    'look up': 'tra cứu',
    'look after': 'chăm sóc',
    'look for': 'tìm kiếm',
    'look forward to': 'mong đợi',
    'give up': 'bỏ cuộc',
    'pick up': 'nhặt; đón',
    'put off': 'trì hoãn',
    'set up': 'thiết lập; thành lập',
    'take over': 'tiếp quản',
    'take up': 'bắt đầu; đề xuất',
    'turn down': 'từ chối; hạ nhỏ',
    'work out': 'tập thể dục; tính ra',
    'bring up': 'nuôi dưỡng; đề cập',
    'carry out': 'thực hiện',
    'call off': 'huỷ bỏ',
    'come up with': 'nghĩ ra',
    'cut down': 'cắt giảm',
    'deal with': 'xử lý',
    'figure out': 'tìm ra; hiểu ra',
    'get along with': 'hòa thuận với',
    'get rid of': 'loại bỏ',
    'go through': 'trải qua; xem xét',
    'hold on': 'giữ chặt; chờ đợi',
    'keep up with': 'theo kịp',
    'make up for': 'bù đắp',
    'point out': 'chỉ ra',
    'put up with': 'chịu đựng',
    'run out of': 'hết',
    'set out': 'bắt đầu; đặt ra',
    'show up': 'xuất hiện',
    'stand out': 'nổi bật',
    'take after': 'giống (cha mẹ)',
    'throw away': 'vứt bỏ',
    'back up': 'sao lưu; ủng hộ',
    'break down': 'hỏng; phân tích',
    'bring about': 'gây ra',
    'check out': 'kiểm tra',
    'come up': 'xuất hiện; nêu ra',
    'fall apart': 'rơi rã; hỏng',
    'fill in': 'điền vào',
    'focus on': 'tập trung vào',
    'give away': 'tặng; tiết lộ',
    'hold on to': 'bám víu',
    'join in': 'tham gia',
    'look into': 'điều tra',
    'make sure': 'chắc chắn',
    'pass on': 'truyền lại; để qua',
    'refer to': 'đề cập đến',
    'rule out': 'loại trừ',
    'sit up': 'ngồi dậy; thức',
    'speed up': 'tăng tốc',
    'stick to': 'bám theo; tuân thủ',
    'take care of': 'chăm sóc',
    'try out': 'thử',
    'use up': 'dùng hết',
    'wipe out': 'xóa sạch; tiêu diệt',
    'a blessing in disguise': 'điều may mắn ẩn dụng',
    'a change of heart': 'đổi ý',
    'a blessing': 'điều may',
    'piece of cake': 'chuyện nhỏ xoay xở',
    'break the ice': 'phá băng',
    'under the weather': 'không khoẻ',
    'once in a blue moon': 'hiếm khi',
    'cost an arm and a leg': 'đắt như đuổi',
    'better late than never': 'muộn còn hơn không',
    'actions speak louder than words': 'hành động nói thay lời nói',
    'the ball is in your court': 'quyền quyết định ở bạn',
    'pull yourself together': 'bình tĩnh lại',
    'get the hang of something': 'nắm được cách làm',
    'in the long run': 'về lâu dài',
    'now or never': 'hoặc làm ngay bây giờ hoặc không bao giờ',
    'out of the blue': 'đột ngột',
    'so far so good': 'cho đến nay vẫn ổn',
    'to make a long story short': 'nói ngắn gọn',
}

SKIP = {'a', 'an', 'the', 'to', 'of', 'for', 'on', 'in', 'at', 'up',
        'out', 'off', 'down', 'with', 'and', 'or', 'it', 'is'}


# Động từ phổ biến - dùng để quyết định cụm nào được phép gép tự động.
# Cụm "verb + ..." hoặc "... + verb" thì gép nghĩa vẫn có nghĩa
# ("look after" -> "nhìn + sau" ~ "chăm sóc"), còn cụm danh từ
# ("strong argument") gép lại thành vô nghĩa nên bỏ qua.
_VERB_HINTS = {
    'look', 'take', 'give', 'make', 'get', 'go', 'come', 'pay', 'put',
    'pick', 'bring', 'carry', 'hold', 'keep', 'let', 'run', 'set', 'turn',
    'work', 'live', 'move', 'play', 'stand', 'start', 'stop', 'think',
    'walk', 'write', 'read', 'talk', 'ask', 'call', 'send', 'find', 'help',
    'learn', 'lose', 'meet', 'open', 'show', 'speak', 'teach', 'try',
    'turn', 'use', 'want', 'watch', 'feel', 'believe', 'happen', 'become',
    'break', 'build', 'change', 'check', 'choose', 'cover', 'deal', 'depend',
    'enjoy', 'expect', 'explain', 'focus', 'join', 'lead', 'learn', 'manage',
    'occur', 'prefer', 'provide', 'refer', 'result', 'return', 'rule',
    'serve', 'sit', 'speak', 'stick', 'throw', 'travel', 'wait', 'worry',
    'agree', 'allow', 'appear', 'arrange', 'believe', 'care', 'cause',
    'close', 'consider', 'continue', 'decide', 'describe', 'develop',
    'discuss', 'encourage', 'enter', 'escape', 'expect', 'explain',
    'express', 'follow', 'forget', 'happen', 'hate', 'hear', 'hide',
    'imagine', 'improve', 'include', 'increase', 'introduce', 'invite',
    'mention', 'notice', 'offer', 'order', 'pass', 'plan', 'point',
    'prepare', 'promise', 'protect', 'pull', 'push', 'realize', 'receive',
    'recognize', 'recommend', 'record', 'reduce', 'remain', 'remove',
    'repeat', 'reply', 'report', 'respect', 'rest', 'return', 'save',
    'share', 'sound', 'spend', 'state', 'suggest', 'support', 'survive',
    'teach', 'treat', 'visit', 'vote', 'wish', 'wonder', 'worry',
}

# Cụm danh từ thuần -> không bao giờ gép tự động.
_NOUN_PHRASE_ONLY = {
    'strong argument', 'key argument', 'main argument', 'best argument',
    'similar argument', 'opposite argument', 'common argument',
    'valid argument', 'weak argument', 'general argument',
}


def _is_verb_token(tok):
    """Đoán token là động từ (theo danh sách gợi ý + hậu tố)."""
    if tok in _VERB_HINTS:
        return True
    for suf in ('ate', 'ise', 'ize', 'ify', 'ute'):
        if tok.endswith(suf):
            return True
    return False


def phrase_translation(phrase):
    p = phrase.lower().strip()
    if not p:
        return None
    # 1) Bản dịch viết tay -> luôn ưu tiên
    if p in PHRASE_OVERRIDE:
        return PHRASE_OVERRIDE[p]

    raw_tokens = [t for t in p.replace('-', ' ').split() if t not in SKIP]
    tokens = [t for t in raw_tokens if t]
    if not tokens:
        return None

    # 2) Cụm danh từ thuần -> bỏ qua (ghep tự động sẽ vô nghĩa)
    if p in _NOUN_PHRASE_ONLY:
        return None
    if ' ' in p and not any(_is_verb_token(t) for t in tokens):
        return None

    parts = []
    for t in tokens:
        e = vi_map.get(t)
        if not e or not e.get('vi'):
            return None
        parts.append(e['vi'].rstrip('.').strip())
    if not parts:
        return None
    return ', '.join(parts)


phrases = set()
for fn, field in [('ec_collocations.json', 'collocation'),
                  ('ec_idioms.json', 'idiom'),
                  ('ec_phrasal_verbs.json', 'phrasal_verb')]:
    p = os.path.join(OUT, fn)
    if not os.path.exists(p):
        continue
    d = json.load(open(p, encoding='utf-8'))
    for r in d.get('data', []):
        v = (r.get(field) or '').strip()
        if v:
            phrases.add(v)

for lvl in ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']:
    p = os.path.join(OUT, 'lex_lexicon_en_{}_expressions_content.json'.format(lvl))
    if not os.path.exists(p):
        continue
    d = json.load(open(p, encoding='utf-8'))
    for lx in d.get('lexemes', []):
        t = (lx.get('text') or '').strip()
        if t:
            phrases.add(t)

result = {}
unresolved = []
for ph in sorted(phrases):
    tr = phrase_translation(ph)
    if tr:
        result[ph] = {'vi': tr}
    else:
        unresolved.append(ph)

dest = os.path.join(OUT, 'vi_phrase_translations.json')
with open(dest, 'w', encoding='utf-8') as f:
    json.dump(result, f, ensure_ascii=False, separators=(',', ':'))

print('- Da dich {:,}/{:,} cum tu ({:.0f}%)'.format(
    len(result), len(phrases), 100 * len(result) / max(1, len(phrases))))
print('- Chua dich duoc: {:,} cum (sample: {})'.format(len(unresolved), unresolved[:12]))
print('- -> {}'.format(dest))
