from docx import Document
from pathlib import Path
import re
d=Document(r'd:\Job\DNM\abc-english\DoAnTotNghiep\BaoCao_TotNghiep_ABCEnglish.docx')
# check footer XML
for i,s in enumerate(d.sections):
    x=s.footer.paragraphs[0]._p.xml if s.footer.paragraphs else ''
    print('section',i,'footer xml has instrText:', 'instrText' in x, 'PAGE' in x, x[:400])
# caption numbers
caps=[p.text for p in d.paragraphs if p.style.name=='Caption']
figs=[c for c in caps if c.startswith('Hình')]
tabs=[c for c in caps if c.startswith('Bảng')]
print('figs',len(figs),'tables',len(tabs))
print('fig numbers',[re.match(r'Hình (\d+\.\d+)',c).group(1) for c in figs])
print('table numbers',[re.match(r'Bảng (\d+\.\d+)',c).group(1) for c in tabs])
