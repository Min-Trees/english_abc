"""Final QC of DOCX against requirements B2-B4."""
from docx import Document
from docx.shared import Cm
from pathlib import Path
import re
root=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep')
d=Document(root/'BaoCao_TotNghiep_ABCEnglish.docx')
out=root/'build_baocao'/'docx_qc.txt'
f=open(out,'w',encoding='utf-8')
s=d.sections[0]
f.write('=== B2 FORMAT ===\n')
f.write(f'page size: {s.page_width.cm:.1f} x {s.page_height.cm:.1f} cm\n')
f.write(f'margins L={s.left_margin.cm:.1f} R={s.right_margin.cm:.1f} T={s.top_margin.cm:.1f} B={s.bottom_margin.cm:.1f}\n')
f.write(f'sections={len(d.sections)}, footer fields present: {all(any("PAGE" in p._p.xml for p in sec.footer.paragraphs) for sec in d.sections)}\n')
fonts=set()
for p in d.paragraphs:
    for r in p.runs:
        if r.font.name: fonts.add(r.font.name)
f.write(f'fonts used: {sorted(fonts)}\n')
f.write(f'paragraphs={len(d.paragraphs)} tables={len(d.tables)} images={len(d.inline_shapes)}\n')

f.write('\n=== CAPTIONS ===\n')
caps=[p.text for p in d.paragraphs if p.style.name=='Caption']
f.write(f'caption count={len(caps)}\n')
for c in caps: f.write('  '+c[:120]+'\n')

f.write('\n=== FIELD CODES ===\n')
xml=d.element.xml
for code in ['TOC','PAGE','roman']:
    f.write(f'{code}: {xml.count(code)}\n')

f.write('\n=== PLACEHOLDERS ===\n')
alltext='\n'.join(p.text for p in d.paragraphs)
ph=re.findall(r'\[[^\]]*BỔ SUNG SAU[^\]]*\]',alltext)
f.write(f'placeholders found={len(ph)}, unique={len(set(ph))}\n')
for x in sorted(set(ph))[:20]: f.write('  '+x+'\n')

f.write('\n=== HEADINGS ===\n')
for p in d.paragraphs:
    if p.style.name.startswith('Heading'):
        f.write(f'  [{p.style.name}] {p.text[:100]}\n')

f.write('\n=== CONTENT CHECK ===\n')
for token in ['11.085','1.079','172','206','515','44 bảng','41 Controller','39 Service','UC-16','BR-04','SM-2','TestSession','qwen/qwen3.8-27b','whisper-large-v3-turbo']:
    f.write(f'  {token}: {alltext.count(token)}\n')
f.close()
print('wrote',out)
