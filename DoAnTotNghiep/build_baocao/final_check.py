from docx import Document
from pathlib import Path
import re
root=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep')
d=Document(root/'BaoCao_TotNghiep_ABCEnglish.docx')
txt='\n'.join(p.text for p in d.paragraphs)
out=root/'build_baocao'/'final_check.txt'
f=open(out,'w',encoding='utf-8')
appA=re.findall(r'^A\.(\d+)\. Bảng',txt,re.M)
appB=re.findall(r'^B\.(\d+)\. `',txt,re.M)
f.write(f'Appendix A table headings: {len(appA)} (expected 44)\n')
f.write(f'Appendix B controller headings: {len(appB)} (expected 41)\n')
f.write(f'Heading 1 chapters: {[p.text for p in d.paragraphs if p.style.name=="Heading 1"]}\n')
f.write(f'TOC fields: {d.element.xml.count("TOC")}\n')
f.write(f'Inline shapes: {len(d.inline_shapes)}\n')
f.write(f'Tables: {len(d.tables)}\n')
f.close()
print('done')
