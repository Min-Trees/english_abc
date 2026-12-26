"""DOCX builder helpers: styles, sections, fields, markdown parsing."""
import re
from pathlib import Path
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING, WD_BREAK
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

FONT='Times New Roman'
MONO='Consolas'

def set_cell_shading(cell, fill):
    tcPr=cell._tc.get_or_add_tcPr()
    shd=OxmlElement('w:shd'); shd.set(qn('w:val'),'clear'); shd.set(qn('w:fill'),fill)
    tcPr.append(shd)

def set_cell_border(cell, **kwargs):
    tc=cell._tc; tcPr=tc.get_or_add_tcPr(); borders=tcPr.first_child_found_in('w:tcBorders')
    if borders is None:
        borders=OxmlElement('w:tcBorders'); tcPr.append(borders)
    for edge in ('top','left','bottom','right'):
        if edge in kwargs:
            tag='w:'+edge; el=borders.find(qn(tag))
            if el is None: el=OxmlElement(tag); borders.append(el)
            for k,v in kwargs[edge].items(): el.set(qn('w:'+k),str(v))

def set_repeat_table_header(row):
    trPr=row._tr.get_or_add_trPr()
    tblHeader=OxmlElement('w:tblHeader'); tblHeader.set(qn('w:val'),'true')
    trPr.append(tblHeader)

def set_cell_margins(cell, top=40, start=80, bottom=40, end=80):
    tc=cell._tc; tcPr=tc.get_or_add_tcPr(); mar=tcPr.first_child_found_in('w:tcMar')
    if mar is None: mar=OxmlElement('w:tcMar'); tcPr.append(mar)
    for m,v in [('top',top),('start',start),('bottom',bottom),('end',end)]:
        el=OxmlElement('w:'+m); el.set(qn('w:w'),str(v)); el.set(qn('w:type'),'dxa'); mar.append(el)

def add_field(paragraph, instr, placeholder=''):
    run=paragraph.add_run()
    fldChar1=OxmlElement('w:fldChar'); fldChar1.set(qn('w:fldCharType'),'begin')
    instrText=OxmlElement('w:instrText'); instrText.set(qn('xml:space'),'preserve'); instrText.text=instr
    fldChar2=OxmlElement('w:fldChar'); fldChar2.set(qn('w:fldCharType'),'separate')
    t=OxmlElement('w:t'); t.text=placeholder
    fldChar3=OxmlElement('w:fldChar'); fldChar3.set(qn('w:fldCharType'),'end')
    run._r.extend([fldChar1,instrText,fldChar2,t,fldChar3])
    return run

def add_page_field(paragraph):
    r=add_field(paragraph,' PAGE ','1')
    return r

def set_run_font(run, name=FONT, size=13, bold=False, italic=False, color=None):
    run.font.name=name
    run._element.rPr.rFonts.set(qn('w:eastAsia'),name)
    run.font.size=Pt(size); run.bold=bold; run.italic=italic
    if color: run.font.color.rgb=RGBColor(*color)
    return run

def add_placeholder_highlight(run):
    """Yellow highlight for [ ... BỔ SUNG SAU ] placeholders."""
    rPr=run._element.get_or_add_rPr()
    hl=OxmlElement('w:highlight'); hl.set(qn('w:val'),'yellow'); rPr.append(hl)

def para_fmt(p, first_line=True, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=6,
             line=1.5, left=0, hanging=0):
    pf=p.paragraph_format
    pf.alignment=align
    pf.space_before=Pt(before); pf.space_after=Pt(after)
    pf.line_spacing=line
    if first_line: pf.first_line_indent=Cm(1.27)
    if left: pf.left_indent=Cm(left)
    if hanging: pf.first_line_indent=Cm(-hanging)
    pf.widow_control=True
    return p

# ---------- markdown inline parser ----------
def add_inline(p, text, size=13, base_bold=False, base_italic=False, mono=False):
    """Parse **bold**, *italic*, `code`, and highlight placeholders."""
    if text is None: text=''
    tokens=re.split(r'(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]*—\s*BỔ SUNG SAU\]|\[BỔ SUNG SAU\]|\[Địa danh\][^\n]*)',str(text))
    for tok in tokens:
        if not tok: continue
        bold=base_bold; italic=base_italic; is_mono=mono; hl=False
        if tok.startswith('**') and tok.endswith('**'):
            tok=tok[2:-2]; bold=True
        elif tok.startswith('*') and tok.endswith('*') and len(tok)>2:
            tok=tok[1:-1]; italic=True
        elif tok.startswith('`') and tok.endswith('`'):
            tok=tok[1:-1]; is_mono=True
        if 'BỔ SUNG SAU' in tok or tok=='[Địa danh]': hl=True
        r=p.add_run(tok)
        set_run_font(r, MONO if is_mono else FONT, size-1 if is_mono else size, bold, italic)
        if hl: add_placeholder_highlight(r)
    return p

def clean_md_inline(text):
    """Return plain text + leading indent count, removing comment-prefix artifacts."""
    text=re.sub(r'^\s*\d+\|\s*','',text)
    return text

def is_table_sep(line):
    s=line.strip()
    return bool(re.match(r'^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$',s))

def split_table_row(line):
    s=line.strip()
    if s.startswith('|'): s=s[1:]
    if s.endswith('|'): s=s[:-1]
    return [c.strip() for c in re.split(r'(?<!\\)\|',s)]

def normalize_figtab(text):
    """Hình 3. 1 -> Hình 3.1, Bảng 3. 1 -> Bảng 3.1"""
    return re.sub(r'\b(Hình|Bảng)\s+(\d+)\.\s+(\d+)',r'\1 \2.\3',text)

def setup_document():
    doc=Document()
    sec=doc.sections[0]
    sec.page_width=Cm(21); sec.page_height=Cm(29.7)
    sec.left_margin=Cm(3); sec.right_margin=Cm(2)
    sec.top_margin=Cm(2.5); sec.bottom_margin=Cm(2.5)
    sec.header_distance=Cm(1.5); sec.footer_distance=Cm(1.5)
    styles=doc.styles
    normal=styles['Normal']; normal.font.name=FONT; normal.font.size=Pt(13)
    normal._element.rPr.rFonts.set(qn('w:eastAsia'),FONT)
    pf=normal.paragraph_format; pf.line_spacing=1.5; pf.space_after=Pt(6)
    for name,size,bold,align,upper in [
        ('Heading 1',14,True,WD_ALIGN_PARAGRAPH.CENTER,True),
        ('Heading 2',14,True,WD_ALIGN_PARAGRAPH.LEFT,True),
        ('Heading 3',14,True,WD_ALIGN_PARAGRAPH.LEFT,False),
        ('Heading 4',13,True,WD_ALIGN_PARAGRAPH.LEFT,False),
    ]:
        st=styles[name]; st.font.name=FONT; st._element.rPr.rFonts.set(qn('w:eastAsia'),FONT)
        st.font.size=Pt(size); st.font.bold=bold; st.font.color.rgb=RGBColor(0,0,0)
        st.paragraph_format.alignment=align
        st.paragraph_format.space_before=Pt(12); st.paragraph_format.space_after=Pt(6)
        st.paragraph_format.line_spacing=1.3
        st.paragraph_format.keep_with_next=True
        st.paragraph_format.page_break_before=False
    return doc
