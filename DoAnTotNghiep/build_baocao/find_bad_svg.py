from pathlib import Path
from lxml import etree
for p in sorted(Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep\svg').glob('*.svg')):
    try: etree.fromstring(p.read_bytes())
    except Exception as e: print(p.name, e)
