"""PDF QC: page count, text density, blank pages, overflow detection."""
import fitz
from pathlib import Path
root=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep')
pdf=root/'BaoCao_TotNghiep_ABCEnglish.pdf'
d=fitz.open(pdf)
out=root/'build_baocao'/'pdf_qc.txt'
f=open(out,'w',encoding='utf-8')
f.write(f'pages={d.page_count}\n\n')
blank=[]; thin=[]; overflow=[]
for i,p in enumerate(d):
    text=p.get_text().strip()
    rect=p.rect
    words=p.get_text('words')
    if not text: blank.append(i+1)
    if len(text)<60: thin.append((i+1,len(text),text[:80].replace('\n',' ')))
    for w in words:
        x0,y0,x1,y1=w[:4]
        if x0<-1 or y0<-1 or x1>rect.width+1 or y1>rect.height+1:
            overflow.append((i+1,w[4],(x0,y0,x1,y1)))
    f.write(f'p{i+1:3d}: {len(text):5d} chars, {len(words):4d} words, {len(p.get_images()):2d} images\n')
f.write(f'\nBLANK PAGES: {blank}\n')
f.write(f'THIN PAGES (<60 chars): {thin}\n')
f.write(f'OVERFLOW WORDS: {overflow[:30]} (total {len(overflow)})\n')
f.close()
print('wrote',out,'pages',d.page_count)
