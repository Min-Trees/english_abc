"""Export DOCX to PDF via Word COM (Windows)."""
from pathlib import Path
import win32com.client as win32
root=Path(r'd:\Job\DNM\abc-english\DoAnTotNghiep')
doc=root/'BaoCao_TotNghiep_ABCEnglish.docx'
pdf=root/'BaoCao_TotNghiep_ABCEnglish.pdf'
word=win32.DispatchEx('Word.Application')
word.Visible=False
word.DisplayAlerts=0
try:
    d=word.Documents.Open(str(doc),ReadOnly=True)
    # update all fields (TOC, page numbers)
    for toc in d.TablesOfContents: toc.Update()
    for f in d.Fields: f.Update()
    d.Repaginate()
    d.SaveAs(str(pdf),FileFormat=17)  # wdFormatPDF
    d.Close(False)
    print('saved',pdf)
finally:
    word.Quit()
