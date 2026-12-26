"""Generate BaoCao_TotNghiep_ABCEnglish.docx from Markdown source.
Part B of the assignment. Explicit section handling for front matter.
"""
import sys, re
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from docxkit import *
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_SECTION_START
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

ROOT=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep')
MD=ROOT/'BaoCaoDoAnTotNghiep.md'
OUT=ROOT/'BaoCao_TotNghiep_ABCEnglish.docx'
RAW=[normalize_figtab(clean_md_inline(l)) for l in MD.read_text(encoding='utf-8').split('\n')]

# section boundaries (1-indexed lines in .md)
START_COVER2=36          # (Trang bìa phụ)
START_COMMIT=57          ## LỜI CAM ĐOAN
START_THANKS=69
START_ABSTRACT_VI=79
START_TOC=99
START_GLOSSARY=189
START_TABLELIST=219
START_FIGLIST=250
START_CH1=280
START_CH2=393
START_CH3=527
START_CH4=956
START_CH5=1174
START_REF=1232
START_APPENDIX=1266

FIG_MAP={1:'Hinh3.1 Use case tong quat.png',2:'Hinh3.2 Use case phan ra hoc vien AI.png',
 3:'Hinh3.3 Use case phan ra giao vien admin.png',4:'Hinh3.4 Kien truc tong the 3 tang.png',
 5:'Hinh3.5 Kien truc phan lop Backend.png',6:'Hinh3.6 Kien truc Frontend Mobile-First.png',
 7:'Hinh3.7 Luong xac thuc JWT.png',8:'Hinh3.8 So do lop mien thuc the.png',
 9:'Hinh3.9 Hoat dong ca nhan hoa.png',10:'Hinh3.10 Hoat dong AI cham diem.png',
 11:'Hinh3.11 Tuan tu thi va cham AI.png',12:'Hinh3.12 Tuan tu Flashcard SM-2.png',
 13:'Hinh3.13 SM-2 va trang thai TestSession.png',14:'Hinh3.14 ERD ngu dung ca nhan hoa.png',
 15:'Hinh3.15 ERD hoc lieu thi.png',16:'Hinh4.1 Trien khai Docker Nginx.png',
 17:'Hinh4.2 Cau hinh moi truong profile.png'}


def caption_text(s):
    m=re.search(r'<em>(.*?)</em>',s)
    return m.group(1).strip() if m else re.sub(r'<[^>]+>','',s).strip()

def is_caption(l):
    return bool(re.match(r'^<p align="center">\s*<em>(Hình|Bảng)\s+\d+\.',l))

def heading_level(l):
    m=re.match(r'^(#{1,4})\s+(.*)',l)
    return (len(m.group(1)),m.group(2).strip()) if m else (None,None)

def page_break(doc):
    p=doc.add_paragraph(); p.paragraph_format.space_after=Pt(0)
    p.add_run().add_break(WD_BREAK.PAGE)

def h(doc,text,lev):
    if re.match(r'^CHƯƠNG\s+\d+',text) or text in ['TÀI LIỆU THAM KHẢO','PHỤ LỤC']:
        st='Heading 1'; size=14; disp=text.upper()
    elif re.match(r'^\d+\.\d+\.\d+\.',text):
        st='Heading 3'; size=13; disp=text
    elif re.match(r'^\d+\.\d+\.',text):
        st='Heading 2'; size=13; disp=text.upper()
    elif re.match(r'^[A-D]\.\d+',text):
        st='Heading 3'; size=13; disp=text
    else:
        st='Heading 2'; size=13; disp=text.upper()
    p=doc.add_paragraph(style=st)
    add_inline(p,disp,size=size,base_bold=True)
    return p

def table(doc,rows):
    if not rows: return
    ncols=max(len(r) for r in rows)
    t=doc.add_table(rows=len(rows),cols=ncols)
    t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.style='Table Grid'; t.autofit=True
    for i,row in enumerate(rows):
        for j in range(ncols):
            cell=t.cell(i,j); cell.text=''
            p=cell.paragraphs[0]; para_fmt(p,first_line=False,after=0,line=1.15)
            add_inline(p,row[j] if j<len(row) else '',size=11,base_bold=(i==0))
            set_cell_margins(cell)
            if i==0:
                set_cell_shading(cell,'DCE6F1')
                for r in p.runs: r.bold=True
        if i==0: set_repeat_table_header(t.rows[0])
    doc.add_paragraph().paragraph_format.space_after=Pt(0)
    return t

def caption_para(doc,text,kind,number):
    """Caption paragraph with Caption style so TOC of figures/tables can include it."""
    p=doc.add_paragraph(style='Caption')
    para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,before=4,after=6)
    m=re.match(r'^(?:Hình|Bảng)\s+\d+\.\d+:\s*(.*)$',text)
    body=m.group(1) if m else re.sub(r'^(?:Hình|Bảng)\s+\d+\.\d+:\s*','',text)
    r=p.add_run(kind+' '+number+': '+body)
    set_run_font(r,FONT,13,True)
    return p

def table_cap(doc,text):
    m=re.match(r'^(?:Hình|Bảng)\s+(\d+)\.(\d+):',text)
    if m: caption_para(doc,text,'Bảng',m.group(1)+'.'+m.group(2))
    else:
        p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER)
        add_inline(p,text,size=13,base_bold=True)

def figure(doc,path,cap,figure_number=None):
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=3)
    r=p.add_run()
    try: r.add_picture(str(path),width=Cm(16))
    except Exception: r.text='[THIẾU ẢNH: '+path.name+']'
    m=re.match(r'^(?:Hình|Bảng)\s+(\d+)\.(\d+):',cap)
    if m: caption_para(doc,cap,'Hình',m.group(1)+'.'+m.group(2))
    else:
        cp=doc.add_paragraph(); para_fmt(cp,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=10)
        add_inline(cp,cap,size=13,base_bold=True)

def build_body(doc, start, end, skip_captions=False):
    """Render markdown lines [start,end) with structural parsing."""
    i=start-1
    while i<end-1:
        l=RAW[i]
        # skip cover HTML
        if l.strip() in ('<div align="center">','</div>','---') or '<br/>' in l:
            i+=1; continue
        if l.strip()=='(Trang bìa phụ)':
            i+=1; continue
        # image + caption
        m=re.match(r'!\[([^\]]*)\]\(([^)]+)\)',l.strip())
        if m:
            src=m.group(2); cap=''
            if i+1<end-1 and is_caption(RAW[i+1]):
                cap=caption_text(RAW[i+1]); i+=1
            fig=re.search(r'(\d+)_[a-z_]+\.svg',src)
            path=None
            if fig:
                idx=int(fig.group(1)); path=ROOT/'png'/FIG_MAP[idx]
            elif 'screenshots/' in src:
                path=ROOT/src
            if path and path.exists(): figure(doc,path,cap)
            else:
                p=doc.add_paragraph(); para_fmt(p,first_line=False)
                add_inline(p,'[KHUNG CHỔ ẢNH: '+cap+']',size=11)
            i+=1; continue
        if is_caption(l):
            txt=caption_text(l)
            if txt.startswith('Bảng'): table_cap(doc,txt)
            i+=1; continue
        lev,text=heading_level(l)
        if lev is not None:
            h(doc,text,lev); i+=1; continue
        # Hinh 4.10: composite 4-image mobile figure written as a markdown table
        if l.strip().startswith('| Trang Dashboard (Mobile)') and i+2<end-1:
            cap=caption_text(RAW[i+2]) if is_caption(RAW[i+2]) else 'Hình 4.10: Giao diện tối ưu cho thiết bị di động (390×844) trên các phân hệ trọng tâm'
            names=['15_dashboard_mobile.png','16_recommendations_mobile.png',
                   '17_flashcards_mobile.png','18_placement_mobile.png']
            paths=[ROOT/'screenshots'/n for n in names]
            if all(p.exists() for p in paths):
                fp=doc.add_paragraph(); para_fmt(fp,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=4)
                for p in paths:
                    fp.add_run().add_picture(str(p),width=Cm(3.6))
                caption_para(doc,cap,'Hình','4.10')
            i+=3; continue
        if l.strip().startswith('|') and i+1<end-1 and is_table_sep(RAW[i+1]):
            rows=[split_table_row(l)]; i+=2
            while i<end-1 and RAW[i].strip().startswith('|'):
                rows.append(split_table_row(RAW[i])); i+=1
            table(doc,rows); continue
        # display math
        if l.strip().startswith('$$'):
            eq=[]
            if l.strip()=='$$':
                i+=1
                while i<end-1 and RAW[i].strip()!='$$':
                    eq.append(RAW[i].strip()); i+=1
                if i<end-1: i+=1
            else:
                eq.append(l.strip()[2:]); i+=1
            formula=' '.join(x for x in eq if x.rstrip('$').strip())
            p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=8)
            r=p.add_run('$$ '+formula+' $$'); set_run_font(r,'Cambria Math',13)
            continue
        if not l.strip(): i+=1; continue
        p=doc.add_paragraph(); para_fmt(p,first_line=True)
        mt=re.match(r'^(\s*)(\d+\.|-|\*)\s+(.*)',l)
        if mt:
            indent,marker,content=mt.groups()
            if marker in ('-','*'):
                content='• '+content; para_fmt(p,first_line=False,left=0.6)
            else:
                para_fmt(p,first_line=False,left=0.6,hanging=0.6)
            add_inline(p,content)
        else:
            add_inline(p,l.strip())
        i+=1

def cover(doc):
    """Trang bìa chính + bìa phụ."""
    # cover center block
    for s in ['[TÊN BỘ / CƠ QUAN CHỦ QUẢN — BỔ SUNG SAU]',
              '[TÊN TRƯỜNG ĐẠI HỌC — BỔ SUNG SAU]',
              '[TÊN KHOA / VIỆN ĐÀO TẠO — BỔ SUNG SAU]']:
        p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=0)
        add_inline(p,s,size=13,base_bold=True)
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,before=24,after=24)
    add_inline(p,'BÁO CÁO ĐỒ ÁN TỐT NGHIỆP ĐẠI HỌC',size=20,base_bold=True)
    for s in ['NGÀNH: CÔNG NGHỆ THÔNG TIN',
              'CHUYÊN NGÀNH: [CÔNG NGHỆ PHẦN MỀM / HỆ THỐNG THÔNG TIN — BỔ SUNG SAU]']:
        p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=0)
        add_inline(p,s,size=13)
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,before=30,after=6)
    add_inline(p,'ĐỀ TÀI:',size=13,base_bold=True)
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=30)
    add_inline(p,'XÂY DỰNG NỀN TẢNG HỌC TIẾNG ANH TRỰC TUYẾN TÍCH HỢP TRÍ TUỆ NHÂN TẠO VÀ LỘ TRÌNH CÁ NHÂN HÓA (ABC ENGLISH)',size=16,base_bold=True)
    rows=[[c.strip('* ') for c in r] for r in split_table_row('| Thông tin hành chính | Nội dung (Đánh dấu bổ sung) |\n| :--- | :--- |')]
    rows=[['Thông tin hành chính','Nội dung (Đánh dấu bổ sung)'],
          ['Sinh viên thực hiện','[HỌ VÀ TÊN SINH VIÊN — BỔ SUNG SAU]'],
          ['Mã số sinh viên','[MÃ SỐ SINH VIÊN — BỔ SUNG SAU]'],
          ['Lớp / Khóa','[TÊN LỚP / NIÊN KHÓA — BỔ SUNG SAU]'],
          ['Giảng viên hướng dẫn','[HỌC HÀM, HỌC VỊ, HỌ TÊN GVHD — BỔ SUNG SAU]']]
    table(doc,rows)
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,before=24)
    add_inline(p,'[ĐỊA DANH], [THÁNG / NĂM BẢO VỆ — BỔ SUNG SAU]',size=13,base_bold=True)
    page_break(doc)
    # back cover
    for s in ['[TÊN TRƯỜNG ĐẠI HỌC — BỔ SUNG SAU]','[TÊN KHOA CÔNG NGHỆ THÔNG TIN — BỔ SUNG SAU]']:
        p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=0)
        add_inline(p,s,size=13,base_bold=True)
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,before=18,after=18)
    add_inline(p,'ĐỒ ÁN TỐT NGHIỆP ĐẠI HỌC',size=16,base_bold=True)
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=6)
    add_inline(p,'ĐỀ TÀI:',size=13,base_bold=True)
    p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=18)
    add_inline(p,'XÂY DỰNG NỀN TẢNG HỌC TIẾNG ANH TRỰC TUYẾN TÍCH HỢP TRÍ TUỆ NHÂN TẠO VÀ LỘ TRÌNH CÁ NHÂN HÓA (ABC ENGLISH)',size=13,base_bold=True)
    for s in ['Sinh viên thực hiện: [HỌ VÀ TÊN SINH VIÊN — BỔ SUNG SAU] — MSSV: [BỔ SUNG SAU]',
              'Giảng viên hướng dẫn: [HỌC HÀM, HỌC VỊ, HỌ TÊN GVHD — BỔ SUNG SAU]',
              'Cán bộ phản biện: [HỌ TÊN CÁN BỘ PHẢN BIỆN — BỔ SUNG SAU]',
              '[ĐỊA DANH], [NĂM — BỔ SUNG SAU]']:
        p=doc.add_paragraph(); para_fmt(p,first_line=False,align=WD_ALIGN_PARAGRAPH.CENTER,after=6)
        add_inline(p,s,size=13)

def field_par(doc,title,instr,note):
    h(doc,title,1)
    p=doc.add_paragraph(); para_fmt(p,first_line=False)
    add_field(p,instr,note)

def add_page_number_footer(section,roman=False):
    footer=section.footer
    p=footer.paragraphs[0] if footer.paragraphs else footer.add_paragraph()
    p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    for r in list(p.runs): r.text=''
    r=add_field(p,'PAGE \\* roman' if roman else 'PAGE','ii' if roman else '1')
    set_run_font(r,FONT,12)

def add_section(doc,roman=False):
    s=doc.add_section(WD_SECTION_START.NEW_PAGE)
    s.page_width=Cm(21); s.page_height=Cm(29.7)
    s.left_margin=Cm(3); s.right_margin=Cm(2)
    s.top_margin=Cm(2.5); s.bottom_margin=Cm(2.5)
    add_page_number_footer(s,roman)
    return s

def main():
    doc=setup_document()
    add_page_number_footer(doc.sections[0],roman=True)
    cover(doc)
    # each major front-matter part starts on a new page
    page_break(doc)
    build_body(doc,START_COMMIT,START_THANKS)
    page_break(doc)
    build_body(doc,START_THANKS,START_ABSTRACT_VI)
    page_break(doc)
    build_body(doc,START_ABSTRACT_VI,START_TOC)
    page_break(doc)
    field_par(doc,'MỤC LỤC','TOC \\o "1-3" \\h \\z \\u','(Nhấn chuột phải -> Update Field để cập nhật Mục lục)')
    page_break(doc)
    build_body(doc,START_GLOSSARY,START_TABLELIST)
    page_break(doc)
    field_par(doc,'DANH MỤC BẢNG BIỂU','TOC \\h \\z \\u \\c "B"','(Nhấn chuột phải -> Update Field)')
    page_break(doc)
    field_par(doc,'DANH MỤC HÌNH ẢNH VÀ SƠ ĐỒ','TOC \\h \\z \\u \\c "H"','(Nhấn chuột phải -> Update Field)')
    # Chapter 1 begins new section with Arabic pagination
    add_section(doc,roman=False)
    build_body(doc,START_CH1,START_REF)
    page_break(doc); build_body(doc,START_REF,START_APPENDIX)
    for a,b in [(START_APPENDIX, 2486), (2486, 2541), (2541, 2641)]:
        page_break(doc); build_body(doc,a,b)
    doc.save(OUT)
    print('saved',OUT)

if __name__=='__main__': main()
