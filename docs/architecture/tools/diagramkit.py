"""Tiny diagram kit: one spec -> editable draw.io XML + standalone SVG.

Every shape, connector and label becomes its own draw.io cell (flat, absolute
coordinates) so each element is independently editable in diagrams.net.
Connectors are bound to their source/target cells with explicit exit/entry
constraints and orthogonal waypoints, so draw.io routes them exactly as the SVG.
"""
from __future__ import annotations

import base64
import html
import json
import math
from dataclasses import dataclass, field
from pathlib import Path
from xml.sax.saxutils import quoteattr

FONT = "Inter, 'Segoe UI', Helvetica, Arial, sans-serif"
DRAWIO_FONT = "Inter"
INK = "#111827"
MUTED = "#4B5563"
SOFT = "#6B7280"

TONES = {
    # MoMo magenta: AI + user experience
    "ai": {"stroke": "#A50064", "fill": "#FDF2F8", "text": "#86004F", "tint": "#FCE7F3"},
    # Cloudflare orange: infrastructure
    "infra": {"stroke": "#F38020", "fill": "#FFF7ED", "text": "#9A3F06", "tint": "#FFEDD5"},
    # Blue: data storage + analytics data
    "data": {"stroke": "#2563EB", "fill": "#EFF6FF", "text": "#1E40AF", "tint": "#DBEAFE"},
    # Green: deterministic services + validation
    "det": {"stroke": "#15803D", "fill": "#F0FDF4", "text": "#166534", "tint": "#DCFCE7"},
    # Gray: external dependencies / unverified
    "ext": {"stroke": "#6B7280", "fill": "#F3F4F6", "text": "#374151", "tint": "#E5E7EB"},
    "plain": {"stroke": "#CBD5E1", "fill": "#FFFFFF", "text": INK, "tint": "#F1F5F9"},
}

ICONS = json.loads((Path(__file__).with_name("icons.json")).read_text(encoding="utf-8"))
# Generic person glyph (not a brand mark), 24x24 viewBox.
ICONS["user"] = {"d": "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-5.2 0-9 2.7-9 6.2V22h18v-1.8C21 16.7 17.2 14 12 14Z",
                 "color": "#A50064"}


def esc(s: str) -> str:
    return html.escape(s, quote=False)


def text_width(s: str, size: float, bold: bool = False) -> float:
    return len(s) * size * (0.585 if bold else 0.54)


@dataclass
class Line:
    text: str
    size: float = 11.5
    color: str = MUTED
    bold: bool = False
    italic: bool = False
    mono: bool = False


@dataclass
class Shape:
    id: str
    kind: str  # rect | text | cylinder | icon | circle
    x: float
    y: float
    w: float
    h: float
    lines: list = field(default_factory=list)
    stroke: str = "none"
    fill: str = "none"
    stroke_w: float = 1.5
    dashed: bool = False
    radius: float = 10
    align: str = "center"  # left | center | right
    valign: str = "middle"  # top | middle
    pad: float = 12
    icon: str | None = None
    icon_color: str | None = None
    opacity: float = 1.0


@dataclass
class Edge:
    id: str
    pts: list
    src: str | None
    dst: str | None
    color: str
    width: float = 1.6
    dashed: bool = False
    both: bool = False
    label: str | None = None
    label_t: float = 0.5
    label_size: float = 11
    label_color: str | None = None
    label_dy: float = 0
    arrow: bool = True


class Diagram:
    def __init__(self, name: str, w: int, h: int):
        self.name, self.w, self.h = name, w, h
        self.shapes: list[Shape] = []
        self.edges: list[Edge] = []
        self.items: list = []  # draw order (shapes and edges interleaved)
        self.by_id: dict[str, Shape] = {}
        self.warnings: list[str] = []

    # ------------------------------------------------------------------ shapes
    def add(self, s: Shape) -> Shape:
        if s.id in self.by_id:
            raise ValueError(f"duplicate id {s.id}")
        self.shapes.append(s)
        self.items.append(s)
        self.by_id[s.id] = s
        self._check_fit(s)
        return s

    def _check_fit(self, s: Shape) -> None:
        if s.kind not in ("rect", "text", "cylinder", "circle"):
            return
        avail = s.w - 2 * s.pad
        for ln in s.lines:
            tw = text_width(ln.text, ln.size, ln.bold)
            if tw > avail + 2:
                self.warnings.append(f"{self.name}:{s.id}: '{ln.text[:40]}' ~{tw:.0f}px > {avail:.0f}px")
        total = sum(ln.size * 1.32 for ln in s.lines)
        top = 26 if s.kind == "cylinder" else 0
        if total + top > s.h + 2:
            self.warnings.append(f"{self.name}:{s.id}: text height ~{total:.0f}px > {s.h}px")

    def zone(self, id, x, y, w, h, tone, label, dashed=True, fill=None, label_color=None, sub=None,
             stroke_w=1.5):
        t = TONES[tone]
        lines = [Line(label, 12, label_color or t["text"], bold=True)]
        if sub:
            lines.append(Line(sub, 11, SOFT))
        return self.add(Shape(id, "rect", x, y, w, h, lines, t["stroke"], fill or "none", stroke_w, dashed,
                              14, "left", "top", 14))

    def card(self, id, x, y, w, h, tone, title, sub=(), eyebrow=None, fill="white", align="center",
             valign="middle", title_size=15, sub_size=12, stroke_w=1.6, dashed=False, radius=10,
             title_color=INK, pad=12):
        t = TONES[tone]
        lines = []
        if eyebrow:
            lines.append(Line(eyebrow, 10, t["text"], bold=True))
        if title:
            lines.append(Line(title, title_size, title_color, bold=True))
        for s in sub:
            if isinstance(s, Line):
                lines.append(s)
            else:
                lines.append(Line(s, sub_size, MUTED))
        f = t["fill"] if fill == "tone" else ("#FFFFFF" if fill == "white" else fill)
        return self.add(Shape(id, "rect", x, y, w, h, lines, t["stroke"], f, stroke_w, dashed, radius, align,
                              valign, pad))

    def chip(self, id, x, y, w, h, tone, text, sub=None, fill="tone", size=12, bold=True, align="center",
             color=None):
        t = TONES[tone]
        lines = [Line(text, size, color or t["text"], bold=bold)]
        if sub:
            for s in ([sub] if isinstance(sub, str) else sub):
                lines.append(Line(s, 11, MUTED))
        f = t["fill"] if fill == "tone" else ("#FFFFFF" if fill == "white" else fill)
        return self.add(Shape(id, "rect", x, y, w, h, lines, t["stroke"], f, 1.1, False, 7, align, "middle", 8))

    def pill(self, id, x, y, w, h, tone, text, solid=False, size=10.5):
        t = TONES[tone]
        fill = t["stroke"] if solid else t["tint"]
        color = "#FFFFFF" if solid else t["text"]
        return self.add(Shape(id, "rect", x, y, w, h, [Line(text, size, color, bold=True)], "none", fill, 0,
                              False, h / 2, "center", "middle", 6))

    def badge(self, id, cx, cy, r, tone, text, size=12):
        t = TONES[tone]
        return self.add(Shape(id, "circle", cx - r, cy - r, 2 * r, 2 * r, [Line(text, size, "#FFFFFF", bold=True)],
                              "none", t["stroke"], 0, pad=0))

    def text(self, id, x, y, w, h, lines, align="left", valign="top", pad=0):
        lines = [ln if isinstance(ln, Line) else Line(ln) for ln in lines]
        return self.add(Shape(id, "text", x, y, w, h, lines, align=align, valign=valign, pad=pad))

    def cylinder(self, id, x, y, w, h, tone, lines):
        t = TONES[tone]
        return self.add(Shape(id, "cylinder", x, y, w, h, lines, t["stroke"], t["fill"], 1.6, align="center",
                              valign="top", pad=12))

    def icon(self, id, name, x, y, size=20, color=None):
        return self.add(Shape(id, "icon", x, y, size, size, icon=name, icon_color=color))

    def line_shape(self, id, x1, y1, x2, y2, color, dashed=True, width=1.2):
        """A lifeline: a plain undirected edge without endpoints bound to cells."""
        e = Edge(id, [(x1, y1), (x2, y2)], None, None, color, width, dashed, arrow=False)
        self.edges.append(e)
        self.items.append(e)

    # ------------------------------------------------------------------ edges
    def anchor(self, ref):
        """ref = (shape_id, side, t) or (x, y)."""
        if isinstance(ref[0], (int, float)):
            return (ref[0], ref[1]), None
        sid, side, t = ref
        s = self.by_id[sid]
        if side == "l":
            p = (s.x, s.y + s.h * t)
        elif side == "r":
            p = (s.x + s.w, s.y + s.h * t)
        elif side == "t":
            p = (s.x + s.w * t, s.y)
        else:
            p = (s.x + s.w * t, s.y + s.h)
        return (round(p[0], 2), round(p[1], 2)), sid

    def edge(self, id, src, dst, via=(), tone="plain", color=None, **kw):
        p0, sid = self.anchor(src)
        p1, did = self.anchor(dst)
        pts = [p0, *via, p1]
        for a, b in zip(pts, pts[1:]):
            if abs(a[0] - b[0]) > 0.5 and abs(a[1] - b[1]) > 0.5:
                self.warnings.append(f"{self.name}:{id}: non-orthogonal segment {a}->{b}")
        e = Edge(id, pts, sid, did, color or TONES[tone]["stroke"], **kw)
        self.edges.append(e)
        self.items.append(e)
        return e

    # ------------------------------------------------------------------ geometry
    @staticmethod
    def _point_at(pts, t):
        segs = [(a, b, math.dist(a, b)) for a, b in zip(pts, pts[1:])]
        total = sum(L for *_, L in segs) or 1
        goal = total * t
        for a, b, L in segs:
            if goal <= L or (a, b, L) == segs[-1]:
                f = 0 if L == 0 else min(goal / L, 1)
                return (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
            goal -= L
        return pts[-1]

    # ------------------------------------------------------------------ SVG
    def _svg_text(self, s: Shape) -> list[str]:
        if not s.lines:
            return []
        out = []
        heights = [ln.size * 1.32 for ln in s.lines]
        total = sum(heights)
        top_off = 26 if s.kind == "cylinder" else 0
        if s.valign == "top":
            y = s.y + s.pad + top_off
        else:
            y = s.y + (s.h - total) / 2
        if s.align == "left":
            x, anchor = s.x + s.pad, "start"
        elif s.align == "right":
            x, anchor = s.x + s.w - s.pad, "end"
        else:
            x, anchor = s.x + s.w / 2, "middle"
        for ln, hgt in zip(s.lines, heights):
            base = y + hgt / 2 + ln.size * 0.36
            fam = "Consolas, 'Cascadia Mono', monospace" if ln.mono else FONT
            attrs = [f'x="{x:.1f}"', f'y="{base:.1f}"', f'font-size="{ln.size}"', f'fill="{ln.color}"',
                     f'text-anchor="{anchor}"', f'font-family="{fam}"']
            if ln.bold:
                attrs.append('font-weight="700"')
            if ln.italic:
                attrs.append('font-style="italic"')
            out.append(f'<text {" ".join(attrs)}>{esc(ln.text)}</text>')
            y += hgt
        return out

    def _svg_edge(self, e: Edge) -> list[str]:
        body = []
        d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in e.pts)
        mk = "m" + e.color.lstrip("#")
        markers = ""
        if e.arrow:
            markers = f' marker-end="url(#{mk})"' + (f' marker-start="url(#{mk})"' if e.both else "")
        dash = ' stroke-dasharray="6 4"' if e.dashed else ""
        body.append(f'<path id={quoteattr(e.id)} d="{d}" fill="none" stroke="{e.color}" '
                    f'stroke-width="{e.width}"{dash}{markers}/>')
        if e.label:
            lx, ly = self._point_at(e.pts, e.label_t)
            ly += e.label_dy
            parts = e.label.split(chr(10))
            lh = e.label_size * 1.3
            w = max(text_width(p, e.label_size) for p in parts) + 10
            h = lh * len(parts) + 4
            body.append(f'<rect x="{lx - w / 2:.1f}" y="{ly - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" '
                        f'rx="3" fill="#FFFFFF"/>')
            for i, p in enumerate(parts):
                by = ly - h / 2 + 2 + lh * i + lh / 2 + e.label_size * 0.36
                body.append(f'<text x="{lx:.1f}" y="{by:.1f}" font-size="{e.label_size}" font-family="{FONT}" '
                            f'text-anchor="middle" fill="{e.label_color or e.color}">{esc(p)}</text>')
        return body

    def to_svg(self, title: str) -> str:
        colors = sorted({e.color for e in self.edges if e.arrow})
        defs = []
        for c in colors:
            mid = "m" + c.lstrip("#")
            defs.append(f'<marker id="{mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7.5" '
                        f'markerHeight="7.5" orient="auto-start-reverse" markerUnits="userSpaceOnUse">'
                        f'<path d="M0,0 L10,5 L0,10 z" fill="{c}"/></marker>')
        body = []
        for s in self.items:
            if isinstance(s, Edge):
                body.extend(self._svg_edge(s))
                continue
            body.append(f'<g id={quoteattr(s.id)}>')
            dash = ' stroke-dasharray="7 5"' if s.dashed else ""
            if s.kind == "rect":
                body.append(f'<rect x="{s.x}" y="{s.y}" width="{s.w}" height="{s.h}" rx="{s.radius}" '
                            f'fill="{s.fill}" stroke="{s.stroke}" stroke-width="{s.stroke_w}"{dash}/>')
            elif s.kind == "circle":
                body.append(f'<circle cx="{s.x + s.w / 2}" cy="{s.y + s.h / 2}" r="{s.w / 2}" fill="{s.fill}"/>')
            elif s.kind == "cylinder":
                ry = 11
                body.append(f'<path d="M{s.x},{s.y + ry} a{s.w / 2},{ry} 0 0 1 {s.w},0 v{s.h - 2 * ry} '
                            f'a{s.w / 2},{ry} 0 0 1 {-s.w},0 z" fill="{s.fill}" stroke="{s.stroke}" '
                            f'stroke-width="{s.stroke_w}"/>')
                body.append(f'<path d="M{s.x},{s.y + ry} a{s.w / 2},{ry} 0 0 0 {s.w},0" fill="none" '
                            f'stroke="{s.stroke}" stroke-width="{s.stroke_w}"/>')
            elif s.kind == "icon":
                ic = ICONS[s.icon]
                body.append(f'<svg x="{s.x}" y="{s.y}" width="{s.w}" height="{s.h}" viewBox="0 0 24 24">'
                            f'<path fill="{s.icon_color or ic["color"]}" d="{ic["d"]}"/></svg>')
            body.extend(self._svg_text(s))
            body.append("</g>")
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" '
                f'viewBox="0 0 {self.w} {self.h}" role="img" aria-label={quoteattr(title)}>\n'
                f'<title>{esc(title)}</title>\n<defs>{"".join(defs)}</defs>\n'
                f'<rect width="{self.w}" height="{self.h}" fill="#FFFFFF"/>\n' + "\n".join(body) + "\n</svg>\n")

    # ------------------------------------------------------------------ draw.io
    @staticmethod
    def _html(lines) -> str:
        parts = []
        for ln in lines:
            st = f"font-size:{ln.size}px;color:{ln.color};"
            if ln.mono:
                st += "font-family:Consolas,monospace;"
            t = esc(ln.text)
            if ln.bold:
                t = f"<b>{t}</b>"
            if ln.italic:
                t = f"<i>{t}</i>"
            parts.append(f'<span style="{st}">{t}</span>')
        return "<br>".join(parts)

    def _drawio_edge(self, e: Edge) -> str:
        style = (f"edgeStyle={'orthogonalEdgeStyle' if len(e.pts) > 2 else 'none'};rounded=0;html=1;"
                 f"strokeColor={e.color};strokeWidth={e.width};fontFamily={DRAWIO_FONT};"
                 f"fontSize={e.label_size};fontColor={e.label_color or e.color};labelBackgroundColor=#FFFFFF;")
        style += ("endArrow=block;endFill=1;endSize=6;" if e.arrow else "endArrow=none;")
        style += ("startArrow=block;startFill=1;startSize=6;" if e.both else "startArrow=none;")
        if e.dashed:
            style += "dashed=1;dashPattern=6 4;"
        for key, sid, p in (("exit", e.src, e.pts[0]), ("entry", e.dst, e.pts[-1])):
            if sid:
                s = self.by_id[sid]
                fx = (p[0] - s.x) / s.w
                fy = (p[1] - s.y) / s.h
                style += f"{key}X={fx:.4f};{key}Y={fy:.4f};{key}Dx=0;{key}Dy=0;{key}Perimeter=0;"
        lx = 2 * e.label_t - 1
        attrs = f'id={quoteattr(e.id)} value={quoteattr(esc(e.label).replace(chr(10), "<br>") if e.label else "")} ' \
                f'style={quoteattr(style)} edge="1" parent="1"'
        if e.src:
            attrs += f' source={quoteattr(e.src)}'
        if e.dst:
            attrs += f' target={quoteattr(e.dst)}'
        geo = [f'<mxGeometry x="{lx:.3f}" y="0" relative="1" as="geometry">']
        if e.label_dy:
            geo.append(f'<mxPoint x="0" y="{e.label_dy}" as="offset"/>')
        if not e.src:
            geo.append(f'<mxPoint x="{e.pts[0][0]}" y="{e.pts[0][1]}" as="sourcePoint"/>')
        if not e.dst:
            geo.append(f'<mxPoint x="{e.pts[-1][0]}" y="{e.pts[-1][1]}" as="targetPoint"/>')
        if len(e.pts) > 2:
            geo.append('<Array as="points">' + "".join(
                f'<mxPoint x="{x}" y="{y}"/>' for x, y in e.pts[1:-1]) + "</Array>")
        geo.append("</mxGeometry>")
        return f"<mxCell {attrs}>{''.join(geo)}</mxCell>"

    def to_drawio(self, page_name: str) -> str:
        cells = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>']
        for s in self.items:
            if isinstance(s, Edge):
                cells.append(self._drawio_edge(s))
                continue
            common = (f"html=1;whiteSpace=wrap;fontFamily={DRAWIO_FONT};align={s.align};"
                      f"verticalAlign={s.valign};spacing={s.pad};")
            if s.kind == "rect":
                style = (common + f"rounded=1;arcSize={s.radius * 2:.0f};"
                         f"absoluteArcSize=1;fillColor={s.fill};strokeColor={s.stroke};"
                         f"strokeWidth={s.stroke_w};" + ("dashed=1;dashPattern=7 5;" if s.dashed else ""))
                if s.fill == "none":
                    style += "fillColor=none;"
                if s.stroke == "none" or s.stroke_w == 0:
                    style += "strokeColor=none;"
            elif s.kind == "circle":
                style = common + f"ellipse;fillColor={s.fill};strokeColor=none;"
            elif s.kind == "cylinder":
                style = (common + f"shape=cylinder3;boundedLbl=1;backgroundOutline=1;size=11;fillColor={s.fill};"
                         f"strokeColor={s.stroke};strokeWidth={s.stroke_w};spacingTop={s.pad + 14};")
            elif s.kind == "icon":
                ic = ICONS[s.icon]
                svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="'
                       f'{s.icon_color or ic["color"]}" d="{ic["d"]}"/></svg>')
                b64 = base64.b64encode(svg.encode()).decode()
                style = (f"shape=image;verticalLabelPosition=bottom;verticalAlign=top;imageAspect=1;aspect=fixed;"
                         f"image=data:image/svg+xml,{b64};")
            else:  # text
                style = common + "text;strokeColor=none;fillColor=none;"
            value = self._html(s.lines) if s.lines else ""
            cells.append(f'<mxCell id={quoteattr(s.id)} value={quoteattr(value)} style={quoteattr(style)} '
                         f'vertex="1" parent="1"><mxGeometry x="{s.x}" y="{s.y}" width="{s.w}" height="{s.h}" '
                         f'as="geometry"/></mxCell>')
        model = (f'<mxGraphModel dx="{self.w}" dy="{self.h}" grid="1" gridSize="10" guides="1" tooltips="1" '
                 f'connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="{self.w}" '
                 f'pageHeight="{self.h}" background="#FFFFFF" math="0" shadow="0"><root>'
                 + "\n".join(cells) + "</root></mxGraphModel>")
        return (f'<mxfile host="drawio" agent="moni-architecture-build" version="24.0.0">\n'
                f'<diagram id={quoteattr(self.name)} name={quoteattr(page_name)}>\n{model}\n</diagram>\n</mxfile>\n')

    def write(self, outdir: Path, title: str, page_name: str) -> None:
        (outdir / f"{self.name}.svg").write_text(self.to_svg(title), encoding="utf-8")
        (outdir / f"{self.name}.drawio").write_text(self.to_drawio(page_name), encoding="utf-8")
