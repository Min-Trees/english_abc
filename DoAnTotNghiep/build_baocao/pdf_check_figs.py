import fitz
from pathlib import Path
p=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\BaoCao_TotNghiep_ABCEnglish.pdf')
d=fitz.open(p)
out=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\build_baocao\pdf_text_check.txt')
f=open(out,'w',encoding='utf-8')
for i,page in enumerate(d):
    t=page.get_text()
    if 'Hình 3.' in t or 'Hình 4.' in t or 'Hình 2.' in t:
        caps=[l for l in t.split('\n') if l.strip().startswith(('Hình 3.','Hình 4.','Hình 2.'))]
        f.write(f'p{i+1}: '+ ' | '.join(caps[:5])+'\n')
f.close()
print('done')
