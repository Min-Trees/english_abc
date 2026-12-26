import re
from pathlib import Path
from lxml import etree
root = Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\diagrams')
out = Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\build_baocao\svg_audit.txt')
f = open(out,'w',encoding='utf-8')
ns={'s':'http://www.w3.org/2000/svg'}
for p in sorted(root.glob('*.svg')):
    raw=p.read_text(encoding='utf-8')
    try:
        tree=etree.fromstring(raw.encode('utf-8'))
    except Exception as e:
        f.write(f'{p.name}: XML ERROR {e}\n'); continue
    texts=[t.strip() for t in tree.xpath('//s:text//text()',namespaces=ns) if t.strip()]
    lengths=[len(t) for t in texts]
    rect=tree.xpath('//s:rect',namespaces=ns)
    ellipse=tree.xpath('//s:ellipse',namespaces=ns)
    line=tree.xpath('//s:line',namespaces=ns)
    paths=tree.xpath('//s:path',namespaces=ns)
    markers=tree.xpath('//s:marker',namespaces=ns)
    fonts=sorted(set(re.findall(r'font-family[=:]\s*[\'"]?([\w\s,-]+)',raw)))[:5]
    vb=tree.get('viewBox')
    f.write(f'\n### {p.name}\nviewBox={vb} size={p.stat().st_size}\n')
    f.write(f'texts={len(texts)} maxlen={max(lengths) if lengths else 0} avg={sum(lengths)//len(lengths) if lengths else 0}\n')
    f.write(f'rect={len(rect)} ellipse={len(ellipse)} line={len(line)} path={len(paths)} markers={len(markers)}\n')
    f.write(f'fonts={fonts}\n')
    f.write('sample texts: '+' | '.join(texts[:12])+'\n')
    # crude overlap: text elements with same-ish y and overlapping x ranges
    boxes=[]
    for t in tree.xpath('//s:text',namespaces=ns):
        x=t.get('x'); y=t.get('y')
        if x is None or y is None: continue
        try: x=float(x); y=float(y)
        except: continue
        txt=''.join(t.itertext()).strip()
        if not txt: continue
        fs=re.search(r'font-size[=:]\s*[\'"]?([\d.]+)',raw)
        boxes.append((x,y,txt))
    # count close y pairs with x distance < 60
    clashes=[]
    for i,(x1,y1,t1) in enumerate(boxes):
        for x2,y2,t2 in boxes[i+1:]:
            if abs(y1-y2)<8 and abs(x1-x2)<70 and t1!=t2:
                clashes.append((t1,t2,round(x1),round(y1),round(x2),round(y2)))
    if clashes:
        f.write(f'POTENTIAL TEXT OVERLAPS ({len(clashes)}):\n')
        for c in clashes[:20]: f.write(f'  {c}\n')
f.close()
print('wrote',out)
