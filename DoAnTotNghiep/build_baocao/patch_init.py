import re
from pathlib import Path
for p in Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\build_baocao').glob('diagrams_*.py'):
    src=p.read_text(encoding='utf-8')
    def fix(m):
        name, body = m.group(1), m.group(2)
        if re.match(r'\n\s*s\s*=', body):
            return m.group(0)
        return f'def {name}():\n    s=\'\'\n' + body
    new = re.sub(r'^def (d\w+)\(\):\n(.*?)(?=^def |\Z)', fix, src, flags=re.M|re.S)
    p.write_text(new, encoding='utf-8')
    print('patched', p.name)
