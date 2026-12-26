import re, json
from pathlib import Path
root=Path(r'd:\Job\DNM\abc-english')
out=root/'DoAnTotNghiep'/'build_baocao'/'code_facts.txt'
f=open(out,'w',encoding='utf-8')

def section(title): f.write(f'\n=== {title} ===\n')

section('pom versions')
pom=(root/'backend'/'pom.xml').read_text(encoding='utf-8')
for k in ['java.version','spring-boot','jjwt','dotenv','postgresql','webflux','h2']:
    for m in re.finditer(r'<[^>]*'+re.escape(k)+r'[^>]*>[\s\S]{0,120}',pom,re.I):
        f.write(m.group(0)[:180].replace('\n',' ')+'\n')

section('package versions')
pkg=(root/'frontend'/'package.json').read_text(encoding='utf-8')
for k in ['react','react-router-dom','axios','recharts','tanstack','lucide','jest']:
    for m in re.finditer(r'"[^"]*'+re.escape(k)+r'[^"]*"\s*:\s*"[^"]+"',pkg,re.I):
        f.write(m.group(0)+'\n')

section('ports')
for p in [root/'backend'/'src'/'main'/'resources'/'application.properties',root/'backend'/'src'/'test'/'resources'/'application.properties',root/'docker-compose.yml',root/'frontend'/'setupProxy.js',root/'frontend'/'nginx.conf']:
    if p.exists():
        f.write(f'\n-- {p.relative_to(root)} --\n')
        txt=p.read_text(encoding='utf-8',errors='replace')
        for l in txt.split('\n'):
            if re.search(r'port|80|8085|3001|5432|server|listen|proxy_pass|try_files|profile|h2|postgres',l,re.I):
                f.write(l.strip()[:180]+'\n')

section('entity names')
ents=sorted(p.stem for p in (root/'backend'/'src'/'main'/'java'/'com'/'abcenglish'/'entity').glob('*.java'))
f.write(f'count={len(ents)}\n'+', '.join(ents)+'\n')

section('controller names')
ctls=sorted(p.stem for p in (root/'backend'/'src'/'main'/'java'/'com'/'abcenglish'/'controller').glob('*.java'))
f.write(f'count={len(ctls)}\n'+', '.join(ctls)+'\n')

section('service names')
svcs=sorted(p.stem for p in (root/'backend'/'src'/'main'/'java'/'com'/'abcenglish'/'service').glob('*.java'))
f.write(f'count={len(svcs)}\n'+', '.join(svcs)+'\n')

section('test status enum')
for p in (root/'backend'/'src'/'main'/'java').rglob('*.java'):
    txt=p.read_text(encoding='utf-8',errors='replace')
    if 'NOT_STARTED' in txt and 'TestStatus' in txt:
        f.write(f'-- {p.relative_to(root)} --\n')
        m=re.search(r'enum TestStatus\s*\{[^}]*\}',txt,re.S)
        if m: f.write(m.group(0)+'\n')
        break

section('test status literal occurrences')
for p in (root/'backend'/'src'/'main'/'java').rglob('*Test*.java'):
    txt=p.read_text(encoding='utf-8',errors='replace')
    s=set(re.findall(r'\b(NOT_STARTED|IN_PROGRESS|SECTION_COMPLETED|SUBMITTED|TIMED_OUT|ABANDONED|GRADED|COMPLETED)\b',txt))
    if s: f.write(f'{p.name}: {sorted(s)}\n')

section('groq model/config')
for p in [root/'backend'/'src'/'main'/'resources'/'application.properties',root/'backend'/'.env.example']:
    if p.exists():
        f.write(f'-- {p.relative_to(root)} --\n')
        for l in p.read_text(encoding='utf-8',errors='replace').split('\n'):
            if re.search(r'groq|model|whisper|qwen',l,re.I): f.write(l.strip()[:180]+'\n')

section('navigation groups')
nav=root/'frontend'/'src'/'navigation.js'
if nav.exists():
    txt=nav.read_text(encoding='utf-8')
    f.write(txt[:4000])
f.close()
print('wrote',out)
