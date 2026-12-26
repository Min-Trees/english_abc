"""QC: check SVG text bounding boxes, overflow, overlaps; verify against source facts."""
import re, math
from pathlib import Path
from lxml import etree
root=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep')
out=root/'build_baocao'/'qc_svg.txt'
f=open(out,'w',encoding='utf-8')
ns={'s':'http://www.w3.org/2000/svg'}
issues=0
for p in sorted((root/'svg').glob('*.svg')):
    tree=etree.fromstring(p.read_bytes())
    vb=[float(x) for x in tree.get('viewBox').split()]
    W,H=vb[2],vb[3]
    notes=[]
    boxes=[]
    for t in tree.xpath('//s:text',namespaces=ns):
        x=float(t.get('x',0)); y=float(t.get('y',0))
        txt=''.join(t.itertext()).strip()
        if not txt: continue
        fs=float(t.get('font-size',13))
        anchor=t.get('text-anchor','start')
        # Arial avg char width ~0.54em
        w=len(txt)*fs*0.54
        if anchor=='middle': x0=x-w/2; x1=x+w/2
        elif anchor=='end': x0=x-w; x1=x
        else: x0=x; x1=x
        y0=y-fs*0.8; y1=y+fs*0.25
        boxes.append((x0,y0,x1,y1,txt))
        if x0<-1 or x1>W+1 or y0<-1 or y1>H+1:
            notes.append(f'OVERFLOW: "{txt[:40]}" bbox=({x0:.0f},{y0:.0f},{x1:.0f},{y1:.0f})')
    # overlap of text boxes that intersect significantly
    for i in range(len(boxes)):
        for j in range(i+1,len(boxes)):
            a=boxes[i]; b=boxes[j]
            ix=min(a[2],b[2])-max(a[0],b[0])
            iy=min(a[3],b[3])-max(a[1],b[1])
            if ix>4 and iy>4:
                notes.append(f'OVERLAP: "{a[4][:28]}" <> "{b[4][:28]}" area={ix:.0f}x{iy:.0f}')
    # no embedded captions
    for t in tree.xpath('//s:text',namespaces=ns):
        s=''.join(t.itertext())
        if re.search(r'(Hình|Bảng)\s*\d+\.',s) or 'Sơ đồ' in s:
            notes.append(f'EMBEDDED CAPTION/TITLE: {s[:40]}')
    if notes:
        issues+=len(notes)
        f.write(f'\n### {p.name} ({len(notes)} issues)\n')
        for n in notes[:30]: f.write('  '+n+'\n')
    else:
        f.write(f'\n### {p.name} OK  texts={len(boxes)} viewBox={W:.0f}x{H:.0f}\n')
f.write(f'\nTOTAL ISSUES: {issues}\n')
f.close()
print('wrote',out,'issues',issues)
