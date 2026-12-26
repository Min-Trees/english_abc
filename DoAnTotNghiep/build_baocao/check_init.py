import re
from pathlib import Path
for p in Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\build_baocao').glob('diagrams_*.py'):
    src=p.read_text(encoding='utf-8')
    for m in re.finditer(r'^def (d\w+)\(\):\n(.*?)(?=^def |\Z)',src,re.M|re.S):
        name,body=m.group(1),m.group(2)
        lines=body.split('\n')
        first_s=next((i for i,l in enumerate(lines) if re.search(r'\bs\+=',l)),None)
        if first_s is None: continue
        has_init=any(re.match(r'\s*s\s*=\s*[\'\"]',l) for l in lines[:first_s])
        if not has_init: print(p.name,name,'MISSING s init')
