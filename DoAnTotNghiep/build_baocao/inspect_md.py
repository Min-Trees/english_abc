import re, sys, os, json, io
from pathlib import Path
root = Path(r'd:\Job\DNM\abc-english')
md = root / 'DoAnTotNghiep' / 'BaoCaoDoAnTotNghiep.md'
out = root / 'DoAnTotNghiep' / 'build_baocao' / 'inspect_md.txt'
f = open(out, 'w', encoding='utf-8')
lines = md.read_text(encoding='utf-8').split('\n')
f.write(f'total lines {len(lines)}\n\n=== headings ===\n')
for i,l in enumerate(lines,1):
    if re.match(r'^#{1,3} ', l):
        f.write(f'{i:5d} {l[:110]}\n')
f.write('\n=== captions and refs ===\n')
for i,l in enumerate(lines,1):
    if re.search(r'(Hình|Bảng)\s+\d+\s*[\.:]', l):
        f.write(f'{i:5d} {l[:150]}\n')
f.write('\n=== comment-prefixed lines ===\n')
for i,l in enumerate(lines,1):
    if re.match(r'^    \d+\|', l):
        f.write(f'{i:5d} {l[:100]}\n')
f.close()
print('wrote', out)
