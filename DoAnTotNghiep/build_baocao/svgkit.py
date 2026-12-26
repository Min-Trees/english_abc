"""Shared SVG design system for academic diagrams.
Theme: white background, dark ink, 3 soft accent tones, Arial font.
No embedded captions/titles; only short English keywords.
"""
from xml.sax.saxutils import escape

INK = '#1F2933'
MUTED = '#52606D'
LINE = '#7B8794'
BLUE = '#DCE6F1'
BLUE_D = '#2F5597'
GREEN = '#E2EFE2'
GREEN_D = '#2F6B3F'
AMBER = '#FDF0D5'
AMBER_D = '#8A5A00'
GRAY = '#F2F4F7'
WHITE = '#FFFFFF'

F = 'Arial, "Times New Roman", sans-serif'


def txt(x, y, s, size=13, weight='normal', anchor='middle', color=INK,
        family=None, extra=''):
    family = family or F
    ff = family.replace('"', '&quot;')
    return (f'<text x="{x}" y="{y}" font-family="{ff}" font-size="{size}" '
            f'font-weight="{weight}" text-anchor="{anchor}" fill="{color}" {extra}>'
            f'{escape(str(s))}</text>')


def multiline(x, y, lines, size=13, leading=17, weight='normal', color=INK,
              anchor='middle', family=F):
    return ''.join(
        txt(x, y + i * leading, ln, size=size, weight=weight, color=color,
            anchor=anchor, family=family)
        for i, ln in enumerate(lines)
    )


def rect(x, y, w, h, fill=WHITE, stroke=LINE, rx=4, sw=1.2, dash=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')


def ellipse(cx, cy, rx, ry, fill=WHITE, stroke=LINE, sw=1.2, dash=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return (f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')


def diamond(cx, cy, rx, ry, fill=AMBER, stroke=AMBER_D, sw=1.2):
    pts = f'{cx},{cy-ry} {cx+rx},{cy} {cx},{cy+ry} {cx-rx},{cy}'
    return f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
    

def line(x1, y1, x2, y2, stroke=LINE, sw=1.2, dash='', marker='', marker_end=True):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    m = f' marker-end="url(#{marker})"' if marker and marker_end else ''
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" '
            f'stroke-width="{sw}"{d}{m}/>')


def path(d, stroke=LINE, sw=1.2, fill='none', dash='', marker=''):
    da = f' stroke-dasharray="{dash}"' if dash else ''
    m = f' marker-end="url(#{marker})"' if marker else ''
    return f'<path d="{d}" stroke="{stroke}" stroke-width="{sw}" fill="{fill}"{da}{m}/>'


def arrow_defs(color=LINE):
    return (f'<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" '
            f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M 0 0 L 10 5 L 0 10 z" fill="{color}"/></marker>'
            f'<marker id="arrowB" viewBox="0 0 10 10" refX="9" refY="5" '
            f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M 0 0 L 10 5 L 0 10 z" fill="{BLUE_D}"/></marker>'
            f'<marker id="arrowG" viewBox="0 0 10 10" refX="9" refY="5" '
            f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M 0 0 L 10 5 L 0 10 z" fill="{GREEN_D}"/></marker>'
            f'</defs>')


def box_label(x, y, w, h, lines, fill=WHITE, stroke=LINE, size=13, weight='normal',
              rx=4, color=INK, leading=17, dash=''):
    if isinstance(lines, str):
        lines = [lines]
    start = y + h / 2 - (len(lines) - 1) * leading / 2 + size * 0.35
    return rect(x, y, w, h, fill, stroke, rx=rx, dash=dash) + multiline(
        x + w / 2, start, lines, size=size, leading=leading, weight=weight, color=color)


def actor(x, y, label, size=12):
    """Stickman actor centered at (x,y). Head at y-22, body to y+14, label y+32."""
    s = ''
    s += f'<circle cx="{x}" cy="{y-22}" r="8" fill="none" stroke="{INK}" stroke-width="1.4"/>'
    s += f'<line x1="{x}" y1="{y-14}" x2="{x}" y2="{y+8}" stroke="{INK}" stroke-width="1.4"/>'
    s += f'<line x1="{x-12}" y1="{y-6}" x2="{x+12}" y2="{y-6}" stroke="{INK}" stroke-width="1.4"/>'
    s += f'<line x1="{x}" y1="{y+8}" x2="{x-10}" y2="{y+22}" stroke="{INK}" stroke-width="1.4"/>'
    s += f'<line x1="{x}" y1="{y+8}" x2="{x+10}" y2="{y+22}" stroke="{INK}" stroke-width="1.4"/>'
    s += txt(x, y+38, label, size=size, weight='bold')
    return s


def usecase(cx, cy, w, h, lines, size=12):
    return ellipse(cx, cy, w/2, h/2, fill=WHITE, stroke=LINE) + multiline(
        cx, cy - (len(lines)-1)*8 + size*0.35, lines, size=size, leading=16)


def boundary(x, y, w, h, label):
    return (rect(x, y, w, h, fill=WHITE, stroke=BLUE_D, rx=8, sw=1.4)
            + txt(x+w/2, y-10, label, size=13, weight='bold', color=BLUE_D))


def table(x, y, w, header, rows, col_w=None, rh=22, hh=24, size=11, hsize=11):
    """Crow's-foot ER table."""
    col_w = col_w or [w]
    s = rect(x, y, w, hh, fill=BLUE_D, stroke=BLUE_D, rx=2)
    s += txt(x+w/2, y+hh/2+4, header, size=hsize, weight='bold', color=WHITE)
    cy = y+hh
    for row in rows:
        s += rect(x, cy, w, rh, fill=WHITE, stroke=LINE, rx=0, sw=0.8)
        s += txt(x+10, cy+rh/2+4, row, size=size, anchor='start', color=INK)
        cy += rh
    return s


def lifeline(x, y0, y1, label, size=12):
    return (box_label(x-62, y0, 124, 34, label, fill=BLUE, stroke=BLUE_D, size=size, weight='bold')
            + line(x, y0+34, x, y1-12, stroke=LINE, dash='4,4'))


def activation(x, y, h, w=12):
    return rect(x-w/2, y, w, h, fill=GREEN, stroke=GREEN_D, rx=0, sw=1.0)


def startend(cx, cy, label, fill=GREEN, stroke=GREEN_D, w=88, h=28, size=12):
    return (f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="{h/2}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="1.3"/>'
            + txt(cx, cy+4, label, size=size, weight='bold'))


def wrap(w, h, body, title=''):
    """Wrap SVG body; optionally add a plain top-left heading (used only for
    composite sub-diagram labels, never a figure caption)."""
    ff = F.replace('"', '&quot;')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
            f'width="{w}" height="{h}" font-family="{ff}">'
            f'{arrow_defs()}<rect width="{w}" height="{h}" fill="{WHITE}"/>'
            f'{body}</svg>')
