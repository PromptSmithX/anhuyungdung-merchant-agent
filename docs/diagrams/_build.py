"""Generate the Moni AI architecture diagrams as hand-laid-out SVG.

Run:  python docs/diagrams/_build.py
Stdlib only. Every diagram shares one design system (colors, cards, arrows,
icons) defined at the top, so edits stay consistent: change a coordinate or a
label below and re-run.
"""
from __future__ import annotations

import math
import os
from html import escape

OUT = os.path.dirname(os.path.abspath(__file__))
FONT = "Inter, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
MONO = "'JetBrains Mono', 'Cascadia Code', Consolas, Menlo, monospace"
INK = "#1B1F2A"
MUTED = "#5B6573"
LINE = "#5B6B7A"
VERSION = "Moni AI · Architecture v1.0 · 2026-12-03"

# kind -> (main, tint, text)
KIND = {
    "momo": ("#A50064", "#FCE4F1", "#5A0037"),
    "fe": ("#1565C0", "#E3F2FD", "#0D3C78"),
    "be": ("#5E35B1", "#EDE7F6", "#311B92"),
    "ai": ("#D81B60", "#FCE4EC", "#880E4F"),
    "svc": ("#2E7D32", "#E8F5E9", "#1B5E20"),
    "db": ("#E09A00", "#FFF8E1", "#6D4C00"),
    "ext": ("#546E7A", "#ECEFF1", "#263238"),
    "cf": ("#F38020", "#FFF4EA", "#B85600"),
}
KIND_NAME = {
    "momo": "Hệ thống Moni AI", "fe": "Frontend", "be": "Backend / API",
    "ai": "AI Agent", "svc": "Service tất định", "db": "Dữ liệu",
    "ext": "Hệ thống ngoài", "cf": "Cloudflare",
}


def tw(text: str, size: float, mono: bool = False, bold: bool = False) -> float:
    """Rough text width (no font metrics available)."""
    k = 0.56 if mono else 0.54
    if bold:
        k += 0.03
    return len(text) * size * k


def T(x, y, s, size=13, color=INK, weight=400, anchor="start", mono=False,
      italic=False, halo=False, ls=None, opacity=None):
    attrs = [f'x="{x:.1f}"', f'y="{y:.1f}"', f'font-size="{size}"', f'fill="{color}"',
             f'font-family="{MONO if mono else FONT}"']
    if weight != 400:
        attrs.append(f'font-weight="{weight}"')
    if anchor != "start":
        attrs.append(f'text-anchor="{anchor}"')
    if italic:
        attrs.append('font-style="italic"')
    if halo:
        attrs.append('stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" paint-order="stroke"')
    if ls:
        attrs.append(f'letter-spacing="{ls}"')
    if opacity is not None:
        attrs.append(f'opacity="{opacity}"')
    return f'<text {" ".join(attrs)}>{escape(s)}</text>'


# --------------------------------------------------------------------- icons
def icon(name: str, x: float, y: float, s: float = 22, color: str | None = None) -> str:
    """Icons are drawn on a 24x24 grid and scaled."""
    k = s / 24
    c = color or "#455A64"
    body = {
        "react": (
            '<circle cx="12" cy="12" r="2.2" fill="#149ECA"/>'
            '<g fill="none" stroke="#149ECA" stroke-width="1.3">'
            '<ellipse cx="12" cy="12" rx="10.5" ry="4.1"/>'
            '<ellipse cx="12" cy="12" rx="10.5" ry="4.1" transform="rotate(60 12 12)"/>'
            '<ellipse cx="12" cy="12" rx="10.5" ry="4.1" transform="rotate(120 12 12)"/></g>'
        ),
        "vite": (
            '<path d="M1.5 4.2 12 22.5 22.5 4.2 12 6.3z" fill="#646CFF"/>'
            '<path d="M13.6 1.6 8.4 2.7l-.6 9.6 2.9-.6-.8 4.6 6-9.8-3.1.6.8-5.5z" fill="#FFC517"/>'
        ),
        "ts": (
            '<rect x="1" y="1" width="22" height="22" rx="4" fill="#3178C6"/>'
            '<text x="21" y="20" font-size="10.5" font-weight="700" text-anchor="end" '
            f'fill="#FFFFFF" font-family="{FONT}">TS</text>'
        ),
        "cloudflare": (
            '<path d="M5.6 18.5h13.2a4 4 0 0 0 .5-8 6.3 6.3 0 0 0-12.1-1.4A4.8 4.8 0 0 0 5.6 18.5z" fill="#F38020"/>'
            '<path d="M16.2 18.5h4.3a2.7 2.7 0 0 0-.4-5.3 3.6 3.6 0 0 0-3.4 2.4z" fill="#FBAD41"/>'
        ),
        "openai": (
            '<rect x="0.5" y="0.5" width="23" height="23" rx="6" fill="#10141A"/>'
            '<g fill="none" stroke="#FFFFFF" stroke-width="1.5">'
            '<ellipse cx="12" cy="12" rx="7.2" ry="3.4"/>'
            '<ellipse cx="12" cy="12" rx="7.2" ry="3.4" transform="rotate(60 12 12)"/>'
            '<ellipse cx="12" cy="12" rx="7.2" ry="3.4" transform="rotate(120 12 12)"/></g>'
        ),
        "db": (
            f'<ellipse cx="12" cy="5" rx="8.5" ry="3" fill="none" stroke="{c}" stroke-width="1.8"/>'
            f'<path d="M3.5 5v14c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V5" fill="none" stroke="{c}" stroke-width="1.8"/>'
            f'<path d="M3.5 12c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3" fill="none" stroke="{c}" stroke-width="1.8"/>'
        ),
        "python": (
            '<rect x="2" y="2" width="13" height="13" rx="4" fill="#3776AB"/>'
            '<rect x="9" y="9" width="13" height="13" rx="4" fill="#FFD43B"/>'
            '<circle cx="6" cy="5.5" r="1.2" fill="#FFFFFF"/><circle cx="18" cy="18.5" r="1.2" fill="#3776AB"/>'
        ),
        "spark": (
            f'<path d="M12 1.5 14.2 9.8 22.5 12 14.2 14.2 12 22.5 9.8 14.2 1.5 12 9.8 9.8z" fill="{c}"/>'
            f'<path d="M19.5 2 20.3 4.2 22.5 5 20.3 5.8 19.5 8 18.7 5.8 16.5 5 18.7 4.2z" fill="{c}" opacity=".6"/>'
        ),
        "chart": (
            f'<rect x="3" y="12" width="4" height="9" rx="1.2" fill="{c}"/>'
            f'<rect x="10" y="7" width="4" height="14" rx="1.2" fill="{c}"/>'
            f'<rect x="17" y="3" width="4" height="18" rx="1.2" fill="{c}"/>'
        ),
        "gear": (
            f'<circle cx="12" cy="12" r="3.4" fill="none" stroke="{c}" stroke-width="2"/>'
            f'<path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" '
            f'stroke="{c}" stroke-width="2" stroke-linecap="round"/>'
            f'<circle cx="12" cy="12" r="7" fill="none" stroke="{c}" stroke-width="2"/>'
        ),
        "phone": (
            f'<rect x="6" y="1.5" width="12" height="21" rx="3" fill="none" stroke="{c}" stroke-width="1.8"/>'
            f'<rect x="10" y="18.5" width="4" height="1.4" rx=".7" fill="{c}"/>'
        ),
        "lock": (
            f'<rect x="4" y="10.5" width="16" height="11" rx="2.5" fill="{c}"/>'
            f'<path d="M7.5 10.5V7.5a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="{c}" stroke-width="2"/>'
        ),
        "box": (
            f'<path d="M12 2 21 6.5v11L12 22 3 17.5v-11z" fill="none" stroke="{c}" stroke-width="1.8" stroke-linejoin="round"/>'
            f'<path d="M3 6.5 12 11l9-4.5M12 11v11" fill="none" stroke="{c}" stroke-width="1.8"/>'
        ),
        "browser": (
            f'<rect x="1.5" y="3" width="21" height="18" rx="3" fill="none" stroke="{c}" stroke-width="1.8"/>'
            f'<path d="M1.5 8h21" stroke="{c}" stroke-width="1.8"/>'
            f'<circle cx="5" cy="5.6" r=".9" fill="{c}"/><circle cx="8" cy="5.6" r=".9" fill="{c}"/>'
        ),
        "laptop": (
            f'<rect x="4" y="4" width="16" height="11" rx="1.8" fill="none" stroke="{c}" stroke-width="1.8"/>'
            f'<path d="M1.5 19h21" stroke="{c}" stroke-width="2.2" stroke-linecap="round"/>'
        ),
        "code": (
            f'<path d="M8 6 2.5 12 8 18M16 6l5.5 6-5.5 6M14 4l-4 16" fill="none" stroke="{c}" stroke-width="2" '
            'stroke-linecap="round" stroke-linejoin="round"/>'
        ),
        "folder": (
            f'<path d="M2 6.5A2 2 0 0 1 4 4.5h5l2 2.5h9a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="{c}"/>'
        ),
        "table": (
            f'<rect x="2" y="3" width="20" height="18" rx="2.5" fill="none" stroke="{c}" stroke-width="1.8"/>'
            f'<path d="M2 9h20M2 15h20M9 9v12" stroke="{c}" stroke-width="1.6"/>'
        ),
        "person": (
            f'<circle cx="12" cy="7.5" r="4.5" fill="{c}"/>'
            f'<path d="M3.5 22a8.5 8.5 0 0 1 17 0z" fill="{c}"/>'
        ),
        "shield": (
            f'<path d="M12 2 20 5v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" fill="{c}"/>'
            '<path d="m8 12 3 3 5-6" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
        ),
        "route": (
            f'<circle cx="5" cy="5" r="2.8" fill="{c}"/><circle cx="19" cy="19" r="2.8" fill="{c}"/>'
            f'<path d="M5 8v4a4 4 0 0 0 4 4h6a4 4 0 0 1 4 4" fill="none" stroke="{c}" stroke-width="2"/>'
        ),
    }[name]
    return f'<g transform="translate({x:.1f},{y:.1f}) scale({k:.4f})">{body}</g>'


# -------------------------------------------------------------------- canvas
class Canvas:
    def __init__(self, w: int, h: int):
        self.w, self.h = w, h
        self.bg: list[str] = []
        self.mid: list[str] = []
        self.fg: list[str] = []
        self.top: list[str] = []
        self.markers: set[str] = set()

    def marker(self, color: str) -> str:
        self.markers.add(color)
        return "ah" + color.lstrip("#")

    def render(self) -> str:
        defs = [
            '<filter id="sh" x="-20%" y="-20%" width="140%" height="150%">'
            '<feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#1A2340" flood-opacity="0.10"/></filter>',
            '<filter id="sh2" x="-20%" y="-20%" width="140%" height="150%">'
            '<feDropShadow dx="0" dy="6" stdDeviation="9" flood-color="#A50064" flood-opacity="0.22"/></filter>',
            '<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">'
            '<circle cx="2" cy="2" r="1" fill="#E3E7EE"/></pattern>',
            '<linearGradient id="momo" x1="0" y1="0" x2="1" y2="1">'
            '<stop offset="0" stop-color="#C2187A"/><stop offset="1" stop-color="#8A0054"/></linearGradient>',
        ]
        for col in sorted(self.markers):
            mid = "ah" + col.lstrip("#")
            defs.append(
                f'<marker id="{mid}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" '
                f'markerUnits="userSpaceOnUse" orient="auto-start-reverse">'
                f'<path d="M1 1.5 10.5 6 1 10.5 3.4 6z" fill="{col}"/></marker>'
            )
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" '
            f'viewBox="0 0 {self.w} {self.h}" font-family="{FONT}">\n'
            f'<defs>{"".join(defs)}</defs>\n'
            f'<rect x="0.5" y="0.5" width="{self.w - 1}" height="{self.h - 1}" rx="18" fill="#FFFFFF" stroke="#E3E7EE"/>\n'
            f'<rect x="0.5" y="0.5" width="{self.w - 1}" height="{self.h - 1}" rx="18" fill="url(#dots)"/>\n'
            + "\n".join(self.bg + self.mid + self.fg + self.top)
            + "\n</svg>\n"
        )

    def save(self, name: str):
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
            f.write(self.render())
        print("wrote", name)


# ---------------------------------------------------------------- primitives
def header(c: Canvas, eyebrow: str, title: str, question: str):
    c.fg.append(f'<rect x="40" y="38" width="6" height="64" rx="3" fill="url(#momo)"/>')
    c.fg.append(T(62, 56, eyebrow.upper(), 12, KIND["momo"][0], 700, ls="1.6"))
    c.fg.append(T(62, 86, title, 28, INK, 700))
    c.fg.append(T(62, 108, question, 14.5, MUTED))


def footer(c: Canvas, kinds: list[str]):
    y = c.h - 30
    x = 40
    for k in kinds:
        main, tint, _ = KIND[k]
        dash = ' stroke-dasharray="3 2"' if k == "ext" else ""
        c.fg.append(f'<rect x="{x}" y="{y - 10}" width="14" height="14" rx="4" fill="{tint}" stroke="{main}" stroke-width="1.6"{dash}/>')
        c.fg.append(T(x + 20, y + 1.5, KIND_NAME[k], 12, MUTED))
        x += 20 + tw(KIND_NAME[k], 12) + 22
    c.fg.append(T(c.w - 40, y + 1.5, VERSION, 12, "#98A1AE", anchor="end"))


def top_round(x, y, w, h, r):
    return (f"M{x},{y + h} V{y + r} Q{x},{y} {x + r},{y} H{x + w - r} "
            f"Q{x + w},{y} {x + w},{y + r} V{y + h} Z")


def card(c: Canvas, x, y, w, h, title, lines=(), kind="be", ic=None, sub=None,
         mono_title=False, solid=False, dashed=False, pills=(), title_size=15,
         mono_lines=False, line_size=12.5, center=False, compact=False):
    main, tint, text = KIND[kind]
    hh = 32 if compact else 42
    dash = ' stroke-dasharray="6 4"' if dashed else ""
    if solid:
        c.mid.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="url(#momo)" filter="url(#sh2)"/>')
        c.mid.append(f'<path d="{top_round(x, y, w, hh, 14)}" fill="#000000" opacity="0.12"/>')
        tcol, bcol, scol = "#FFFFFF", "#FFE3F2", "#FFFFFF"
    else:
        c.mid.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="#FFFFFF" '
                     f'stroke="{main}" stroke-width="1.6" filter="url(#sh)"{dash}/>')
        c.mid.append(f'<path d="{top_round(x + 0.8, y + 0.8, w - 1.6, hh - 1, 13.2)}" fill="{tint}"/>')
        c.mid.append(f'<path d="M{x + 0.8},{y + hh} H{x + w - 0.8}" stroke="{main}" stroke-opacity=".25"/>')
        tcol, bcol, scol = text, "#4A5563", main
    # title (auto-shrink to fit)
    tx = x + 14 + (30 if ic else 0)
    avail = x + w - 12 - tx
    size = title_size
    while size > 10 and tw(title, size, mono_title, True) > avail:
        size -= 0.5
    if ic:
        c.fg.append(icon(ic, x + 13, y + 10, 22, "#FFFFFF" if solid else main))
    ty = y + (21 if compact else 27)
    if center and not ic:
        c.fg.append(T(x + w / 2, ty, title, size, tcol, 700, "middle", mono=mono_title))
    else:
        c.fg.append(T(tx, ty, title, size, tcol, 700, mono=mono_title))
    cy = y + hh + (18 if compact else 21)
    if sub:
        c.fg.append(T(x + 14, cy, sub, 12.5, scol, 600))
        cy += 20
    for ln in lines:
        ls = line_size
        while ls > 9.5 and tw(ln, ls, mono_lines) > w - 26:
            ls -= 0.5
        if center:
            c.fg.append(T(x + w / 2, cy, ln, ls, bcol, anchor="middle", mono=mono_lines))
        else:
            c.fg.append(T(x + 14, cy, ln, ls, bcol, mono=mono_lines))
        cy += line_size + (4.5 if compact else 6)
    if pills:
        px, py = x + 12, y + h - 30
        rows = [[]]
        rx = px
        for p in pills:
            pw = tw(p, 11) + 16
            if rx + pw > x + w - 10 and rows[-1]:
                rows.append([])
                rx = px
            rows[-1].append((p, pw))
            rx += pw + 6
        py -= (len(rows) - 1) * 24
        for row in rows:
            rx = px
            for p, pw in row:
                fill = "#FFFFFF" if solid else tint
                fcol = KIND["momo"][0] if solid else text
                c.fg.append(f'<rect x="{rx}" y="{py}" width="{pw:.1f}" height="20" rx="10" fill="{fill}" '
                            f'stroke="{main}" stroke-opacity=".35"/>')
                c.fg.append(T(rx + pw / 2, py + 14, p, 11, fcol, 600, "middle"))
                rx += pw + 6
            py += 24


def group(c: Canvas, x, y, w, h, label, kind="be", ic=None, mono=False):
    main, tint, text = KIND[kind]
    c.bg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="20" fill="{tint}" fill-opacity=".38" '
                f'stroke="{main}" stroke-width="1.5" stroke-dasharray="7 5"/>')
    lw = tw(label, 13, mono, True) + (54 if ic else 30)
    c.bg.append(f'<rect x="{x + 20}" y="{y - 15}" width="{lw:.1f}" height="30" rx="15" fill="#FFFFFF" '
                f'stroke="{main}" stroke-width="1.5"/>')
    if ic:
        c.bg.append(icon(ic, x + 31, y - 8, 16, main))
    c.bg.append(T(x + 20 + (38 if ic else 12), y + 5, label, 13, text, 700, mono=mono))


def cylinder(c: Canvas, x, y, w, h, title, lines=(), kind="db"):
    main, tint, text = KIND[kind]
    ry = 13
    c.mid.append(
        f'<path d="M{x},{y + ry} V{y + h - ry} A{w / 2},{ry} 0 0 0 {x + w},{y + h - ry} V{y + ry}" '
        f'fill="{tint}" stroke="{main}" stroke-width="1.6" filter="url(#sh)"/>')
    c.mid.append(f'<ellipse cx="{x + w / 2}" cy="{y + ry}" rx="{w / 2}" ry="{ry}" fill="#FFFDF5" stroke="{main}" stroke-width="1.6"/>')
    cy = y + ry * 2 + 26
    if h > 150:
        c.fg.append(icon("db", x + w / 2 - 10, y + ry * 2 + 10, 20, main))
        cy += 22
    c.fg.append(T(x + w / 2, cy, title, 14.5, text, 700, "middle"))
    for ln in lines:
        cy += 19
        c.fg.append(T(x + w / 2, cy, ln, 12, "#6D5A2E", anchor="middle"))


def person(c: Canvas, cx, y, label, lines=()):
    main, tint, text = KIND["momo"]
    c.mid.append(f'<circle cx="{cx}" cy="{y + 44}" r="44" fill="{tint}" stroke="{main}" stroke-width="1.6" filter="url(#sh)"/>')
    c.fg.append(icon("person", cx - 22, y + 20, 44, main))
    c.fg.append(T(cx, y + 112, label, 15, text, 700, "middle"))
    for i, ln in enumerate(lines):
        c.fg.append(T(cx, y + 132 + i * 18, ln, 12.5, MUTED, anchor="middle"))


def rpath(pts, r=12):
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(1, len(pts) - 1):
        (x0, y0), (x1, y1), (x2, y2) = pts[i - 1], pts[i], pts[i + 1]
        d1 = math.hypot(x1 - x0, y1 - y0) or 1
        d2 = math.hypot(x2 - x1, y2 - y1) or 1
        rr = min(r, d1 / 2, d2 / 2)
        ax, ay = x1 - (x1 - x0) / d1 * rr, y1 - (y1 - y0) / d1 * rr
        bx, by = x1 + (x2 - x1) / d2 * rr, y1 + (y2 - y1) / d2 * rr
        d += f" L{ax:.1f},{ay:.1f} Q{x1:.1f},{y1:.1f} {bx:.1f},{by:.1f}"
    d += f" L{pts[-1][0]:.1f},{pts[-1][1]:.1f}"
    return d


def pill(c: Canvas, x, y, text, color=LINE, size=11.5, bold=False):
    w = tw(text, size, bold=bold) + 18
    c.top.append(f'<rect x="{x - w / 2:.1f}" y="{y - 11}" width="{w:.1f}" height="22" rx="11" fill="#FFFFFF" '
                 f'stroke="{color}" stroke-opacity=".45"/>')
    c.top.append(T(x, y + 4, text, size, "#37474F" if color == LINE else color, 600 if bold else 500, "middle"))


def arrow(c: Canvas, pts, label=None, at=None, color=LINE, dashed=False, width=1.8, both=False, end=True):
    m = c.marker(color)
    dash = ' stroke-dasharray="6 5"' if dashed else ""
    me = f' marker-end="url(#{m})"' if end else ""
    ms = f' marker-start="url(#{m})"' if both else ""
    c.mid.append(f'<path d="{rpath(pts)}" fill="none" stroke="{color}" stroke-width="{width}" '
                 f'stroke-linecap="round" stroke-linejoin="round"{dash}{me}{ms}/>')
    if label:
        if at is None:
            best, at = -1, None
            for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
                d = math.hypot(xb - xa, yb - ya)
                if d > best:
                    best, at = d, ((xa + xb) / 2, (ya + yb) / 2)
        pill(c, at[0], at[1], label, color if color != LINE else LINE)


def badge(c: Canvas, x, y, n, kind="momo", r=11):
    main = KIND[kind][0]
    c.top.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{main}" stroke="#FFFFFF" stroke-width="2"/>')
    c.top.append(T(x, y + 4, str(n), 11, "#FFFFFF", 700, "middle"))


def chip(c: Canvas, x, y, text, kind="momo", ic=None):
    main, tint, txt = KIND[kind]
    w = tw(text, 13, bold=True) + (52 if ic else 28)
    c.mid.append(f'<rect x="{x}" y="{y}" width="{w:.1f}" height="38" rx="19" fill="#FFFFFF" stroke="{main}" '
                 f'stroke-width="1.4" filter="url(#sh)"/>')
    if ic:
        c.fg.append(icon(ic, x + 14, y + 10, 18, main))
    c.fg.append(T(x + (40 if ic else 14), y + 24, text, 13, txt, 600))
    return w


# ================================================================== diagrams
def d00_legend():
    c = Canvas(1600, 560)
    header(c, "Moni AI · Chú giải", "Ngôn ngữ hình ảnh dùng chung",
           "Màu, khối, mũi tên và logo được dùng thống nhất trong mọi sơ đồ kiến trúc.")
    items = [
        ("momo", "Moni AI", ["Hệ thống đang xây"], "spark", True),
        ("fe", "Frontend", ["React SPA, màn hình"], "react", False),
        ("be", "Backend / API", ["Worker, router, DTO"], "gear", False),
        ("ai", "AI Agent", ["Orchestrator, tools"], "spark", False),
        ("svc", "Service tất định", ["Tính số, không LLM"], "chart", False),
        ("db", "Dữ liệu", ["D1 · bảng · repo"], "db", False),
        ("ext", "Hệ thống ngoài", ["OpenAI, trình duyệt"], "openai", False),
        ("cf", "Cloudflare", ["Ranh giới hạ tầng"], "cloudflare", False),
    ]
    for i, (k, t, ln, ic, solid) in enumerate(items):
        card(c, 40 + i * 192, 150, 176, 104, t, ln, k, ic, solid=solid, dashed=(k == "ext"), title_size=14)

    c.fg.append(T(40, 306, "MŨI TÊN", 12, MUTED, 700, ls="1.4"))
    arrow(c, [(40, 340), (300, 340)], "Gọi đồng bộ · HTTPS")
    arrow(c, [(380, 340), (640, 340)], "Phản hồi / stream", dashed=True)
    arrow(c, [(720, 340), (980, 340)], "Luồng AI", color=KIND["ai"][0])
    c.fg.append(T(1020, 345, "Nhãn trên mũi tên = hành động · giao thức", 13, MUTED))
    badge(c, 1340, 340, 1)
    c.fg.append(T(1358, 345, "= thứ tự bước", 13, MUTED))

    c.fg.append(T(40, 412, "CÔNG NGHỆ", 12, MUTED, 700, ls="1.4"))
    logos = [("react", "React 19"), ("vite", "Vite 6"), ("ts", "TypeScript"), ("cloudflare", "Workers"),
             ("db", "Cloudflare D1"), ("openai", "OpenAI"), ("python", "Python seed")]
    x = 40
    for ic, name in logos:
        w = tw(name, 13.5, bold=True) + 64
        c.mid.append(f'<rect x="{x}" y="430" width="{w:.1f}" height="50" rx="12" fill="#FFFFFF" stroke="#E0E5EC" filter="url(#sh)"/>')
        c.fg.append(icon(ic, x + 14, 443, 24, KIND["db"][0]))
        c.fg.append(T(x + 48, 460, name, 13.5, INK, 600))
        x += w + 14
    footer(c, [])
    c.save("00-legend.svg")


def d01_context():
    c = Canvas(1600, 700)
    header(c, "C4 · Level 1 · System Context", "Moni AI trong bức tranh tổng thể",
           "Ai dùng hệ thống, và hệ thống nói chuyện với ai ở bên ngoài?")
    person(c, 175, 250, "Chủ shop", ["Hộ kinh doanh nhỏ", "dùng MoMo Đối tác"])
    group(c, 400, 185, 700, 370, "Ứng dụng MoMo", "momo", "phone")
    card(c, 470, 245, 560, 250, "Moni AI", [], "momo", "spark", solid=True, title_size=22,
         sub="Mini-app Đối tác + Trợ lý AI cho chủ shop",
         pills=["Dashboard doanh thu", "Sổ thu chi", "Chat phân tích tiếng Việt",
                "Mô phỏng khuyến mãi", "Số liệu được kiểm chứng"])
    c.fg.append(T(484, 340, "Biến dữ liệu thanh toán thành câu trả lời dễ hiểu và", 14, "#FFE3F2"))
    c.fg.append(T(484, 362, "gợi ý hành động: nên khuyến mãi giờ nào, khách nào", 14, "#FFE3F2"))
    c.fg.append(T(484, 384, "sắp rời bỏ, doanh thu tuần này ra sao.", 14, "#FFE3F2"))
    card(c, 1260, 285, 280, 170, "OpenAI", ["Responses API", "Hiểu câu hỏi · chọn tool", "Diễn giải kết quả"],
         "ext", "openai", dashed=True)
    arrow(c, [(222, 330), (470, 330)], "Hỏi · xem báo cáo", color=KIND["momo"][0])
    arrow(c, [(1030, 335), (1260, 335)], "Prompt + tools · HTTPS")
    arrow(c, [(1260, 415), (1030, 415)], "Tool calls · moni_answer", dashed=True)
    x = 400
    for t, ic, k in [("1 merchant demo · 180 ngày dữ liệu", "chart", "svc"),
                     ("LLM chỉ diễn giải, không tự tính số", "shield", "ai"),
                     ("OpenAI là hệ thống ngoài duy nhất", "openai", "ext")]:
        x += chip(c, x, 585, t, k, ic) + 16
    footer(c, ["momo", "ext"])
    c.save("01-context.svg")


def d02_container():
    c = Canvas(1600, 800)
    header(c, "C4 · Level 2 · Container", "Các khối triển khai của Moni AI",
           "Hệ thống gồm những khối nào, chạy ở đâu và giao tiếp qua giao thức gì?")
    person(c, 130, 330, "Chủ shop", ["Trình duyệt / WebView"])
    group(c, 250, 175, 1120, 560, "Cloudflare Edge · Worker moni-ai-demo", "cf", "cloudflare")
    card(c, 285, 300, 220, 270, "Web SPA", ["Giao diện MoMo", "Mini-app Đối tác", "Chat Moni (SSE)"], "fe", "react",
         sub="React 19 · Vite 6", pills=["TanStack Query", "Zustand", "Tailwind 4", "Recharts"])
    card(c, 600, 300, 220, 270, "API Worker", ["Router /api/*", "Session cookie HMAC", "Origin check", "Rate-limit"],
         "be", "cloudflare", sub="TypeScript · zod", pills=["fetch handler", "SSE"])
    card(c, 950, 215, 210, 205, "Moni Agent", ["≤5 lượt model", "≤8 tool calls", "Grounding số liệu", "Dựng UI cards"],
         "ai", "spark", sub="Orchestrator + 5 tools")
    card(c, 950, 480, 210, 205, "Analytics Services", ["KPI · doanh thu", "Bất thường", "Khách sắp rời", "Mô phỏng KM"],
         "svc", "chart", sub="Tính số tất định")
    cylinder(c, 1215, 380, 135, 200, "D1", ["SQLite", "moni-ai-", "production"])
    card(c, 1420, 215, 150, 175, "OpenAI", ["Responses API", "JSON schema", "moni_answer"], "ext", "openai", dashed=True)

    arrow(c, [(178, 400), (285, 400)], "HTTPS")
    arrow(c, [(505, 400), (600, 400)], "REST · JSON")
    arrow(c, [(600, 480), (505, 480)], "SSE stream", dashed=True)
    arrow(c, [(820, 390), (885, 390), (885, 318), (950, 318)], "chạy lượt chat", at=(885, 354), color=KIND["ai"][0])
    arrow(c, [(820, 500), (885, 500), (885, 582), (950, 582)], "dashboard", at=(885, 541))
    arrow(c, [(1055, 420), (1055, 480)], "gọi tool", color=KIND["ai"][0])
    arrow(c, [(1160, 300), (1282, 300), (1282, 380)], "lưu turn", at=(1222, 300))
    arrow(c, [(1160, 630), (1282, 630), (1282, 580)], "SQL", at=(1222, 630))
    arrow(c, [(1160, 250), (1420, 250)], "LLM · HTTPS", at=(1290, 250), color=KIND["ai"][0])
    footer(c, ["fe", "be", "ai", "svc", "db", "ext", "cf"])
    c.save("02-container.svg")


def d03_backend():
    c = Canvas(1600, 1130)
    header(c, "C4 · Level 3 · Component", "Bên trong API Worker (backend/src)",
           "Worker được chia thành những lớp nào và dữ liệu đi qua chúng ra sao?")
    X0, X1, TAB = 40, 1400, 175
    cx0, cx1 = X0 + TAB + 18, X1 - 16
    bands = [
        ("worker.ts", "Entry", "be", 135, 100, [
            ("worker.ts", ["fetch handler", "createAppDeps"], "be", False),
            ("/dev/* harness", ["chỉ localhost", "DEV_HARNESS=1"], "ext", True),
            ("env.ASSETS", ["mọi path khác", "→ SPA"], "fe", False),
        ], 260),
        ("api/", "HTTP layer", "be", 290, 112, [
            ("router.ts", ["Origin check", "auth · route"], "be", False),
            ("session.ts", ["cookie moni_sid", "ký HMAC"], "be", False),
            ("rate-limit.ts", ["30 turn/h/session", "1500 turn/ngày"], "be", False),
            ("dashboard-v2.ts", ["overview", "ledger"], "be", False),
            ("insight.ts", ["ledger insight", "template, no LLM"], "be", False),
            ("chat.ts", ["conversations", "messages · SSE"], "be", False),
            ("dto.ts", ["zod DTO", "PromoView"], "be", False),
        ], None),
        ("agent/", "Moni AI Agent", "ai", 457, 112, [
            ("orchestrator.ts", ["runAgentTurn", "≤5 rounds·≤8 tools"], "ai", False),
            ("context-loader.ts", ["lịch sử", "giả định cũ"], "ai", False),
            ("prompt.ts", ["SYSTEM_POLICY", "tiếng Việt"], "ai", False),
            ("model-client.ts", ["OpenAI", "Responses"], "ai", False),
            ("tool-registry.ts", ["5 tools", "zod args"], "ai", False),
            ("grounding.ts", ["validateAndGround", "composeFallback"], "ai", False),
            ("ui-cards.ts", ["buildUiCards", "KPI·heatmap·promo"], "ai", False),
            ("turn-persistence.ts", ["commitVerified", "Turn"], "ai", False),
        ], None),
        ("services/", "Tính toán tất định", "svc", 624, 112, [
            ("payment-analytics", ["KPI", "doanh thu"], "svc", False),
            ("customer-analytics", ["khách sắp rời", "customers_at_risk"], "svc", False),
            ("anomaly-detection", ["ngày / giờ", "bất thường"], "svc", False),
            ("promotion-simulation", ["happy_hour", "targeted_retention"], "svc", False),
            ("slot-baseline", ["baseline", "khung giờ"], "svc", False),
            ("domain/", ["metrics · periods", "promo · heatmap"], "svc", False),
        ], None),
        ("repositories/", "Truy cập D1", "db", 791, 100, [
            ("merchant.repo", ["dim_merchant"], "db", False),
            ("payment.repo", ["fact_payment_", "transaction"], "db", False),
            ("hourly.repo", ["agg_payment_hourly"], "db", False),
            ("customer.repo", ["agg_customer_stats"], "db", False),
            ("context.repo", ["ai_* tables", "api_usage"], "db", False),
        ], None),
    ]
    for name, desc, k, y, h, cards, fixed_w in bands:
        main, tint, text = KIND[k]
        c.bg.append(f'<rect x="{X0}" y="{y}" width="{X1 - X0}" height="{h}" rx="16" fill="{tint}" fill-opacity=".45" '
                    f'stroke="{main}" stroke-opacity=".55" stroke-width="1.3"/>')
        c.bg.append(f'<path d="M{X0 + 16},{y} H{X0 + TAB} V{y + h} H{X0 + 16} Q{X0},{y + h} {X0},{y + h - 16} '
                    f'V{y + 16} Q{X0},{y} {X0 + 16},{y} Z" fill="{main}" opacity=".92"/>')
        c.fg.append(icon("folder", X0 + 16, y + h / 2 - 22, 18, "#FFFFFF"))
        c.fg.append(T(X0 + 42, y + h / 2 - 7, name, 14, "#FFFFFF", 700, mono=True))
        c.fg.append(T(X0 + 16, y + h / 2 + 18, desc, 12, "#FFFFFF", opacity=.9))
        n = len(cards)
        gap = 12
        w = fixed_w or (cx1 - cx0 - gap * (n - 1)) / n
        for i, (t, ln, ck, dashed) in enumerate(cards):
            card(c, cx0 + i * (w + gap), y + 12, w, h - 24, t, ln, ck, mono_title=True, dashed=dashed,
                 title_size=12.5, line_size=11.5, compact=True)
    # spine arrows between bands (in tab column)
    sx = X0 + TAB / 2
    spine = [(235, 290, "định tuyến /api/*"), (402, 457, "chat.ts → runAgentTurn"),
             (569, 624, "tool calls"), (736, 791, "đọc / ghi dữ liệu")]
    for y0, y1, lab in spine:
        arrow(c, [(sx, y0 + 2), (sx, y1 - 2)], None, color=INK, width=2)
        pill(c, sx + 150, (y0 + y1) / 2, lab, INK, bold=True)
    # dashboard bypasses agent
    arrow(c, [(X1, 346), (X1 + 22, 346), (X1 + 22, 680), (X1, 680)], None, dashed=True,
          color=KIND["svc"][0])
    pill(c, X1 + 22, 610, "dashboard / insight", KIND["svc"][0])
    # OpenAI
    card(c, 1455, 455, 120, 120, "OpenAI", ["Responses", "API", "HTTPS"], "ext", "openai", dashed=True, title_size=13)
    arrow(c, [(X1, 513), (1455, 513)], None, color=KIND["ai"][0])
    # D1
    dx = (cx0 + cx1) / 2
    arrow(c, [(dx, 891), (dx, 935)], None, color=INK, width=2)
    pill(c, dx + 110, 913, "SQL · D1 binding", INK, bold=True)
    cylinder(c, dx - 130, 937, 260, 110, "Cloudflare D1", ["SQLite · 10 bảng"])
    footer(c, ["be", "ai", "svc", "db", "fe", "ext"])
    c.save("03-backend-components.svg")


def d04_frontend():
    c = Canvas(1600, 880)
    header(c, "C4 · Level 3 · Component", "Bên trong Web SPA (frontend/src)",
           "Giao diện được tổ chức thế nào và lấy dữ liệu từ đâu?")
    person(c, 105, 360, "Chủ shop")
    card(c, 195, 375, 200, 120, "router.tsx", ["react-router 7", "lazy screens"], "fe", "react", mono_title=True)
    group(c, 445, 175, 285, 615, "screens/", "fe", "phone", mono=True)
    card(c, 467, 205, 241, 104, "MoMo Home", ["/", "Trang chủ ví MoMo"], "fe")
    card(c, 467, 327, 241, 160, "Đối tác mini-app", ["/doi-tac/*", "tổng quan · sổ thu chi", "rút tiền · tài chính",
                                                     "cộng đồng · tài khoản"], "fe")
    card(c, 467, 505, 241, 104, "Moni Chat", ["/assistant → /chat"], "ai", "spark")
    card(c, 467, 627, 241, 140, "Màn hình khác", ["/insights · /customers", "/recommendations/:id",
                                                  "/nap-rut · /nhan-tien"], "fe")
    group(c, 780, 175, 300, 615, "features/", "ai", "folder", mono=True)
    card(c, 802, 205, 256, 160, "partner/", ["MoniFloatingButton", "HomeMoniBriefCard", "AskAiBox", "MoniInsightCard"],
         "ai", mono_title=True, mono_lines=True, line_size=12)
    card(c, 802, 383, 256, 140, "chat/", ["streaming hooks (SSE)", "KPI · Heatmap cards", "PromoScenarioCard"],
         "ai", mono_title=True)
    card(c, 802, 541, 256, 86, "momo-shell/", ["vỏ ứng dụng MoMo"], "fe", mono_title=True)
    card(c, 802, 645, 256, 122, "ui/ · patterns/", ["Button · Card · Sheet", "AppShell · TabBar"], "fe",
         mono_title=True, sub="Design system")
    group(c, 1130, 175, 290, 615, "data/", "be", "folder", mono=True)
    card(c, 1160, 205, 240, 110, "index.ts", ["VITE_DATA_SOURCE", "mock | api"], "be", "route", mono_title=True)
    card(c, 1160, 360, 240, 122, "ApiDataSource", ["fetchWithSessionRetry", "VITE_API_BASE"], "be", "code",
         mono_title=True)
    card(c, 1160, 527, 240, 104, "contracts/", ["zod schemas", "chat · merchant-api"], "be", "shield", mono_title=True)
    card(c, 1160, 670, 240, 97, "MockDataSource", ["fixtures (dev)"], "svc", "box", mono_title=True)
    card(c, 1460, 375, 115, 140, "API Worker", ["/api/*", "HTTPS", "SSE"], "be", title_size=13)

    arrow(c, [(150, 435), (195, 435)])
    arrow(c, [(395, 435), (445, 435)])
    arrow(c, [(730, 435), (780, 435)])
    arrow(c, [(1080, 260), (1160, 260)], "TanStack Query", at=(1120, 236))
    arrow(c, [(1280, 315), (1280, 360)], "api", at=(1318, 338))
    arrow(c, [(1280, 482), (1280, 527)], "validate", at=(1330, 505))
    arrow(c, [(1160, 290), (1145, 290), (1145, 718), (1160, 718)], None, dashed=True, color=KIND["svc"][0])
    pill(c, 1145, 650, "mock", KIND["svc"][0])
    arrow(c, [(1400, 420), (1460, 420)])
    arrow(c, [(1460, 470), (1400, 470)], dashed=True)
    footer(c, ["fe", "ai", "be", "svc"])
    c.save("04-frontend-components.svg")


def d05_agent_turn():
    lanes = [("Chủ shop", "momo", "person"), ("SPA · chat", "fe", "react"), ("API Worker", "be", "cloudflare"),
             ("Orchestrator", "ai", "spark"), ("OpenAI", "ext", "openai"), ("Services", "svc", "chart"),
             ("D1", "db", "db")]
    steps = [
        ("msg", 0, 1, "Nhập câu hỏi", False),
        ("msg", 1, 2, "POST …/messages/stream", False),
        ("self", 2, "Origin check · cookie moni_sid"),
        ("msg", 2, 6, "Rate-limit · api_usage", False),
        ("msg", 2, 1, "SSE · turn_started", True),
        ("msg", 2, 3, "runAgentTurn()", False),
        ("msg", 3, 6, "Load context · lịch sử, giả định", False),
        ("self", 3, "SYSTEM_POLICY + tool schema"),
        ("loop_start",),
        ("msg", 3, 4, "Responses API · tools · store:false", False),
        ("msg", 4, 3, "tool_calls (song song)", True),
        ("msg", 3, 5, "simulate_promo · get_kpis · …", False),
        ("msg", 5, 6, "SQL aggregate", False),
        ("msg", 6, 5, "rows", True),
        ("msg", 5, 3, "Evidence · số liệu tất định", True),
        ("msg", 3, 1, "SSE · step (tiến trình)", True),
        ("loop_end",),
        ("msg", 3, 4, "Câu trả lời cuối · JSON schema moni_answer", False),
        ("msg", 4, 3, "Answer + giải thích", True),
        ("ground_start",),
        ("self", 3, "validateAndGround() — đối chiếu mọi con số"),
        ("self", 3, "✓ khớp → buildUiCards()"),
        ("self", 3, "✗ lệch → composeFallback()"),
        ("ground_end",),
        ("msg", 3, 6, "commitVerifiedTurn()", False),
        ("msg", 3, 2, "TurnResult", True),
        ("msg", 2, 1, "SSE · final (answer + cards)", True),
        ("msg", 1, 0, "Hiển thị câu trả lời & thẻ KM", True),
    ]
    row = 44
    top = 230
    H = top + 40 + row * sum(1 for s in steps if s[0] in ("msg", "self")) + 64 * 2 + 90
    c = Canvas(1600, H)
    header(c, "Dynamic · Một lượt chat", "Moni trả lời một câu hỏi như thế nào",
           "Ví dụ: “Nên chạy khuyến mãi giờ nào?” — từ lúc gõ phím tới lúc hiện thẻ gợi ý.")
    lw = (1600 - 80) / 7
    cx = [40 + lw * i + lw / 2 for i in range(7)]
    y_end = H - 70
    for i, (name, k, ic) in enumerate(lanes):
        main, tint, text = KIND[k]
        c.bg.append(f'<path d="M{cx[i]},{top - 22} V{y_end}" stroke="{main}" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="4 5"/>')
        w = 176
        dash = ' stroke-dasharray="6 4"' if k == "ext" else ""
        c.mid.append(f'<rect x="{cx[i] - w / 2}" y="140" width="{w}" height="52" rx="14" fill="#FFFFFF" stroke="{main}" '
                     f'stroke-width="1.6" filter="url(#sh)"{dash}/>')
        c.mid.append(f'<rect x="{cx[i] - w / 2 + 1}" y="141" width="8" height="50" rx="4" fill="{main}"/>')
        c.fg.append(icon(ic, cx[i] - w / 2 + 22, 154, 24, main))
        c.fg.append(T(cx[i] - w / 2 + 56, 172, name, 14.5, text, 700))
    y = top
    n = 0
    region_start = {}
    for s in steps:
        kind = s[0]
        if kind in ("loop_start", "ground_start"):
            y += 30
            region_start[kind] = y
            continue
        if kind in ("loop_end", "ground_end"):
            ys = region_start["loop_start" if kind == "loop_end" else "ground_start"]
            if kind == "loop_end":
                x0, x1, col, lab = cx[1] - 60, cx[6] + 90, KIND["ai"], "LOOP  ·  ≤ 5 lượt model  ·  ≤ 8 tool calls"
            else:
                x0, x1, col, lab = cx[2] + 60, cx[5] + 90, KIND["svc"], "GROUNDING  ·  kiểm chứng trước khi trả lời"
            c.bg.append(f'<rect x="{x0}" y="{ys}" width="{x1 - x0}" height="{y - ys + 24}" rx="14" fill="{col[1]}" '
                        f'fill-opacity=".55" stroke="{col[0]}" stroke-width="1.3" stroke-dasharray="7 5"/>')
            pw = tw(lab, 11.5, bold=True) + 22
            c.bg.append(f'<rect x="{x0 + 14}" y="{ys - 11}" width="{pw:.1f}" height="22" rx="11" fill="{col[0]}"/>')
            c.bg.append(T(x0 + 25, ys + 4, lab, 11.5, "#FFFFFF", 700, ls=".4"))
            y += 34
            continue
        n += 1
        y += row
        if kind == "msg":
            _, a, b, lab, dashed = s
            dirn = 1 if b > a else -1
            col = KIND["ai"][0] if 3 in (a, b) and 4 in (a, b) else LINE
            arrow(c, [(cx[a] + dirn * 13, y), (cx[b] - dirn * 3, y)], None, color=col, dashed=dashed)
            mx = (cx[a] + cx[b]) / 2
            if tw(lab, 12.5) > abs(cx[b] - cx[a]) - 40:
                c.top.append(T(min(cx[a], cx[b]) + 18, y - 9, lab, 12.5, "#2C3440", 500, halo=True))
            else:
                c.top.append(T(mx, y - 9, lab, 12.5, "#2C3440", 500, "middle", halo=True))
            badge(c, cx[a], y, n, lanes[a][1])
        else:
            _, a, lab = s
            main, tint, text = KIND[lanes[a][1]]
            w = tw(lab, 12.5) + 26
            c.mid.append(f'<rect x="{cx[a] + 18}" y="{y - 15}" width="{w:.1f}" height="28" rx="9" fill="#FFFFFF" '
                         f'stroke="{main}" stroke-width="1.3"/>')
            c.fg.append(T(cx[a] + 31, y + 4, lab, 12.5, text, 600))
            arrow(c, [(cx[a] + 3, y - 6), (cx[a] + 18, y - 6)], None, color=main, width=1.4, end=False)
            badge(c, cx[a], y, n, lanes[a][1])
    footer(c, ["momo", "fe", "be", "ai", "ext", "svc", "db"])
    c.save("05-agent-turn.svg")


def table(c: Canvas, x, y, w, name, rows, kind="db"):
    main, tint, text = KIND[kind]
    h = 36 + 25 * len(rows) + 6
    c.mid.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="#FFFFFF" stroke="{main}" '
                 f'stroke-width="1.5" filter="url(#sh)"/>')
    c.mid.append(f'<path d="{top_round(x, y, w, 36, 12)}" fill="{main}"/>')
    c.fg.append(icon("table", x + 11, y + 9, 18, "#FFFFFF"))
    size = 13
    while tw(name, size, True, True) > w - 46:
        size -= 0.5
    c.fg.append(T(x + 37, y + 23.5, name, size, "#FFFFFF", 700, mono=True))
    for i, (tag, col, typ) in enumerate(rows):
        ry = y + 36 + 25 * i
        if i % 2 == 1:
            c.mid.append(f'<rect x="{x + 1}" y="{ry + 3}" width="{w - 2}" height="25" fill="{tint}" opacity=".55"/>')
        if tag:
            tcol = {"PK": "#E09A00", "FK": "#5E35B1"}[tag]
            c.fg.append(f'<rect x="{x + 10}" y="{ry + 9}" width="26" height="16" rx="5" fill="{tcol}"/>')
            c.fg.append(T(x + 23, ry + 21, tag, 9.5, "#FFFFFF", 700, "middle"))
        c.fg.append(T(x + 44, ry + 21, col, 12, INK, 600 if tag == "PK" else 400, mono=True))
        c.fg.append(T(x + w - 12, ry + 21, typ, 10.5, "#8A94A3", anchor="end", mono=True))
    return h


def crow(c: Canvas, x, y, dx, dy, many: bool, color=INK):
    """End decoration at (x, y); (dx, dy) = direction the line arrives from."""
    px, py = -dy, dx
    if many:
        bx, by = x - dx * 12, y - dy * 12
        c.top.append(f'<path d="M{bx},{by} L{x + px * 7},{y + py * 7} M{bx},{by} L{x},{y} M{bx},{by} '
                     f'L{x - px * 7},{y - py * 7}" stroke="{color}" stroke-width="1.6" fill="none"/>')
        ox, oy = x - dx * 17, y - dy * 17
        c.top.append(f'<path d="M{ox + px * 6},{oy + py * 6} L{ox - px * 6},{oy - py * 6}" stroke="{color}" stroke-width="1.6"/>')
    else:
        for d in (7, 12):
            ox, oy = x - dx * d, y - dy * d
            c.top.append(f'<path d="M{ox + px * 6},{oy + py * 6} L{ox - px * 6},{oy - py * 6}" stroke="{color}" stroke-width="1.6"/>')


def rel(c: Canvas, pts, a_many: bool, b_many: bool, label=None, at=None):
    c.mid.append(f'<path d="{rpath(pts)}" fill="none" stroke="{INK}" stroke-width="1.5" stroke-opacity=".75"/>')

    def unit(p, q):
        d = math.hypot(q[0] - p[0], q[1] - p[1]) or 1
        return (q[0] - p[0]) / d, (q[1] - p[1]) / d
    ux, uy = unit(pts[1], pts[0])
    crow(c, pts[0][0], pts[0][1], ux, uy, a_many)
    ux, uy = unit(pts[-2], pts[-1])
    crow(c, pts[-1][0], pts[-1][1], ux, uy, b_many)
    if label:
        pill(c, at[0], at[1], label, INK)


def d06_data():
    c = Canvas(1600, 930)
    header(c, "Data model · Cloudflare D1", "10 bảng trong moni-ai-production",
           "Nguồn: backend/migrations/0001_init.sql, 0002_api_usage.sql · dữ liệu khách ẩn danh, không PII.")
    group(c, 40, 170, 985, 300, "Dimension & Fact · giao dịch thanh toán", "db", "db")
    group(c, 1055, 170, 505, 300, "Aggregate · tính sẵn cho edge", "svc", "chart")
    group(c, 40, 525, 1215, 320, "AI memory", "ai", "spark")
    group(c, 1285, 525, 275, 320, "Ops", "be", "gear")
    table(c, 70, 200, 265, "dim_merchant", [
        ("PK", "merchant_id", "TEXT"), ("", "display_name", "TEXT"), ("", "category", "TEXT"),
        ("", "opening_hour", "INT"), ("", "closing_hour", "INT"), ("", "business_context", "JSON")])
    table(c, 395, 200, 265, "dim_customer", [
        ("PK", "customer_id", "TEXT"), ("FK", "merchant_id", "TEXT"), ("", "customer_token", "TEXT"),
        ("", "display_alias", "TEXT"), ("", "source", "TEXT"), ("", "first_seen_at", "TEXT")])
    table(c, 720, 200, 280, "fact_payment_transaction", [
        ("PK", "transaction_id", "TEXT"), ("FK", "merchant_id", "TEXT"), ("FK", "customer_id", "NULL?"),
        ("", "source_transaction_id", "TEXT"), ("", "transaction_at", "TEXT"), ("", "amount_vnd", "INT")])
    table(c, 1070, 200, 235, "agg_payment_hourly", [
        ("PK", "merchant_id", "TEXT"), ("PK", "local_date", "TEXT"), ("PK", "local_hour", "INT"),
        ("", "payment_value", "INT"), ("", "transaction_count", "INT"), ("", "artifact_version", "TEXT")])
    table(c, 1315, 200, 235, "agg_customer_stats", [
        ("PK", "merchant_id", "TEXT"), ("PK", "customer_id", "TEXT"), ("", "payment_days", "INT"),
        ("", "total_value", "INT"), ("", "median_interval_days", "REAL"), ("", "artifact_version", "TEXT")])
    table(c, 65, 555, 255, "ai_conversation", [
        ("PK", "conversation_id", "TEXT"), ("FK", "merchant_id", "TEXT"), ("", "owner_session_id", "TEXT"),
        ("", "created_at", "TEXT"), ("", "updated_at", "TEXT")])
    table(c, 370, 555, 255, "ai_message", [
        ("PK", "message_id", "TEXT"), ("FK", "conversation_id", "TEXT"), ("", "role", "TEXT"),
        ("", "sequence_no", "INT"), ("", "content", "TEXT"), ("", "context_snapshot", "JSON")])
    table(c, 675, 555, 255, "ai_assumption", [
        ("PK", "assumption_id", "TEXT"), ("FK", "origin_message_id", "TEXT"), ("", "scenario_id", "TEXT"),
        ("", "parameter", "TEXT"), ("", "source", "TEXT"), ("", "assumed_value_json", "JSON")])
    table(c, 980, 555, 255, "ai_recommendation", [
        ("PK", "recommendation_id", "TEXT"), ("FK", "message_id", "TEXT"), ("", "scenario_id", "TEXT"),
        ("", "scenario_json", "JSON"), ("", "evidence_json", "JSON"), ("", "formula_version", "TEXT")])
    table(c, 1305, 555, 235, "api_usage", [
        ("PK", "bucket_key", "TEXT"), ("PK", "window_start", "TEXT"), ("", "count", "INT")])
    c.fg.append(T(1422, 700, "Đếm lượt cho rate-limit:", 12, MUTED, anchor="middle"))
    c.fg.append(T(1422, 718, "30 turn / giờ / session", 12, MUTED, anchor="middle"))
    c.fg.append(T(1422, 736, "1500 turn / ngày", 12, MUTED, anchor="middle"))

    rel(c, [(335, 248), (395, 248)], False, True, "1 : N", (365, 226))
    rel(c, [(660, 273), (720, 273)], False, True, "0..1 : N", (690, 251))
    rel(c, [(200, 392), (200, 440), (860, 440), (860, 392)], False, True, "1 : N", (565, 440))
    rel(c, [(290, 392), (290, 555)], False, True, "1 : N", (290, 497))
    rel(c, [(320, 603), (370, 603)], False, True, "1 : N", (345, 581))
    rel(c, [(625, 628), (675, 628)], False, True, "1 : N", (650, 606))
    rel(c, [(500, 747), (500, 810), (1110, 810), (1110, 747)], False, False, "1 : 0..1", (805, 810))
    arrow(c, [(1000, 330), (1070, 330)], None, dashed=True, color=KIND["svc"][0])
    pill(c, 1035, 352, "seed.py", KIND["svc"][0])
    footer(c, ["db", "svc", "ai", "be"])
    c.save("06-data-model.svg")


def d07_deploy():
    c = Canvas(1600, 790)
    header(c, "Deployment", "Từ máy dev lên Cloudflare Edge",
           "Code chạy ở đâu khi dev và khi demo? Cấu hình: backend/wrangler.toml · [env.demo].")
    group(c, 40, 175, 350, 540, "Máy dev (local)", "ext", "laptop")
    card(c, 70, 215, 290, 118, "Vite dev server", [":5173 · HMR", "proxy /api → :8787"], "fe", "vite")
    card(c, 70, 395, 290, 118, "wrangler dev --local", [":8787", "DEV_HARNESS=1 · /dev/*"], "be", "cloudflare")
    cylinder(c, 145, 570, 140, 118, "D1 local", ["moni-ai-local"])
    group(c, 440, 175, 340, 540, "Build & Deploy", "ext", "code")
    card(c, 470, 215, 280, 118, "pnpm build", ["frontend → frontend/dist"], "fe", "vite")
    card(c, 470, 395, 280, 118, "wrangler deploy", ["--env demo", "Worker + Assets"], "be", "cloudflare")
    card(c, 470, 570, 280, 118, "D1 migrations + seed", ["0001 · 0002 · seed.sql", "scripts/seed.py"], "db", "python")
    group(c, 830, 175, 500, 540, "Cloudflare Edge", "cf", "cloudflare")
    card(c, 860, 300, 250, 175, "Worker moni-ai-demo", ["*.workers.dev", "run_worker_first:", "/api/*  ·  /health"],
         "momo", "cloudflare", solid=True, title_size=14)
    card(c, 860, 560, 250, 118, "Static Assets", ["frontend/dist", "SPA fallback"], "fe", "box")
    card(c, 1150, 205, 160, 128, "Secrets", ["SESSION_SECRET", "OPENAI_API_KEY"], "ext", "lock", dashed=True,
         mono_lines=True, line_size=11)
    cylinder(c, 1165, 420, 140, 140, "D1", ["moni-ai-", "production"])
    person(c, 1465, 175, "Trình duyệt", ["Ban giám khảo / user"])
    card(c, 1400, 545, 165, 130, "OpenAI", ["Responses API", "gpt (OPENAI_MODEL)"], "ext", "openai", dashed=True)

    arrow(c, [(215, 333), (215, 395)], "proxy /api", at=(215, 364))
    arrow(c, [(215, 513), (215, 570)])
    arrow(c, [(390, 450), (440, 450)], None, dashed=True)
    arrow(c, [(610, 333), (610, 395)])
    arrow(c, [(750, 450), (860, 450)], "upload", at=(805, 450), color=KIND["momo"][0])
    arrow(c, [(750, 640), (800, 640), (800, 700), (1235, 700), (1235, 560)], "migrate + seed", at=(1000, 700))
    arrow(c, [(1150, 270), (985, 270), (985, 300)], "env bindings", at=(1065, 270), dashed=True)
    arrow(c, [(1110, 455), (1165, 455)], None)
    pill(c, 1137, 432, "SQL")
    arrow(c, [(985, 475), (985, 560)], "còn lại → ASSETS", at=(985, 517))
    arrow(c, [(1465, 330), (1465, 370), (1110, 370)], "HTTPS", at=(1380, 370), color=KIND["momo"][0])
    arrow(c, [(1110, 405), (1355, 405), (1355, 610), (1400, 610)], "HTTPS", at=(1355, 500), color=KIND["ai"][0])
    footer(c, ["momo", "fe", "be", "db", "ext", "cf"])
    c.save("07-deployment.svg")


if __name__ == "__main__":
    d00_legend()
    d01_context()
    d02_container()
    d03_backend()
    d04_frontend()
    d05_agent_turn()
    d06_data()
    d07_deploy()
