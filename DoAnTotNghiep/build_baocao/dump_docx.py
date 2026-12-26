from docx import Document
from pathlib import Path
p=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\BaoCao_TotNghiep_ABCEnglish.docx')
d=Document(p)
out=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\build_baocao\docx_dump.txt')
f=open(out,'w',encoding='utf-8')
f.write(f'paragraphs={len(d.paragraphs)} tables={len(d.tables)} sections={len(d.sections)}\n\n')
for i,para in enumerate(d.paragraphs):
    t=para.text.strip()
    if t:
        f.write(f'{i:5d} [{para.style.name}] {t[:160]}\n')
f.close()
print('wrote',out)
