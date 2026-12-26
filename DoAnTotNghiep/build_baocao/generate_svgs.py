"""Generate all 17 academic SVGs and render PNG at 300 dpi."""
import sys, io, builtins
# rlPyCairo prefers cairocffi (no native DLL here); force its pycairo fallback.
_real_import = builtins.__import__
def _import(name, *args, **kwargs):
    if name == 'cairocffi' or name.startswith('cairocffi.'):
        raise ImportError('force pycairo backend')
    return _real_import(name, *args, **kwargs)
builtins.__import__ = _import
import rlPyCairo
builtins.__import__ = _real_import
from pathlib import Path
root=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep')
sys.path.insert(0,str(root/'build_baocao'))
import diagrams_a as A, diagrams_b as B, diagrams_c as C, diagrams_d as D
from svglib.svglib import svg2rlg
from reportlab.graphics import renderPM
from PIL import Image

files=[
 ('Hinh3.1 Use case tong quat.svg',A.d31),
 ('Hinh3.2 Use case phan ra hoc vien AI.svg',A.d32),
 ('Hinh3.3 Use case phan ra giao vien admin.svg',A.d33),
 ('Hinh3.4 Kien truc tong the 3 tang.svg',A.d34),
 ('Hinh3.5 Kien truc phan lop Backend.svg',B.d35),
 ('Hinh3.6 Kien truc Frontend Mobile-First.svg',B.d36),
 ('Hinh3.7 Luong xac thuc JWT.svg',B.d37),
 ('Hinh3.8 So do lop mien thuc the.svg',B.d38),
 ('Hinh3.9 Hoat dong ca nhan hoa.svg',B.d39),
 ('Hinh3.10 Hoat dong AI cham diem.svg',C.d310),
 ('Hinh3.11 Tuan tu thi va cham AI.svg',C.d311),
 ('Hinh3.12 Tuan tu Flashcard SM-2.svg',C.d312),
 ('Hinh3.13 SM-2 va trang thai TestSession.svg',C.d313),
 ('Hinh3.14 ERD ngu dung ca nhan hoa.svg',D.d314),
 ('Hinh3.15 ERD hoc lieu thi.svg',D.d315),
 ('Hinh4.1 Trien khai Docker Nginx.svg',D.d41),
 ('Hinh4.2 Cau hinh moi truong profile.svg',D.d42),
]
svgdir=root/'svg'; pngdir=root/'png'
svgdir.mkdir(exist_ok=True); pngdir.mkdir(exist_ok=True)
for name,fn in files:
    svg=fn()
    (svgdir/name).write_text(svg,encoding='utf-8')
    drawing=svg2rlg(io.BytesIO(svg.encode('utf-8')))
    if drawing is None:
        print('FAIL render',name); continue
    png=pngdir/(name.replace('.svg','.png'))
    renderPM.drawToFile(drawing,str(png),fmt='PNG',dpi=300)
    im=Image.open(png)
    print(f'{name}: {im.size[0]}x{im.size[1]} px @300dpi')
