#!/usr/bin/env python3
# Rebuilds the logo files in assets/logo/ with the lettering converted to outlines.
# Needs: pip install fonttools brotli uharfbuzz
# Usage: python3 tools/make-logo.py assets/fonts assets/logo
import io, sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

FONTS = sys.argv[1]; OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)

def instance(path, **axes):
    f = TTFont(path)
    f = instantiateVariableFont(f, axes)
    f.flavor = None
    buf = io.BytesIO(); f.save(buf); data = buf.getvalue()
    return TTFont(io.BytesIO(data)), data

fr, fr_b = instance(f"{FONTS}/fraunces-soft.woff2", wght=430, SOFT=100)
fi, fi_b = instance(f"{FONTS}/fraunces-soft-italic.woff2", wght=360, SOFT=100)
isans, is_b = instance(f"{FONTS}/instrument-sans.woff2", wght=600)

def shape(font, data, text, size, x, y, tracking=0.0):
    """Returns (svg path d, advance width) for text at baseline (x, y)."""
    face = hb.Face(data); hfont = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(hfont, buf, {"kern": True, "liga": True})
    upem = font["head"].unitsPerEm; s = size / upem
    gs = font.getGlyphSet(); order = font.getGlyphOrder()
    pen = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
    cx = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        tp = TransformPen(pen, (s, 0, 0, -s, x + (cx + pos.x_offset) * s, y - pos.y_offset * s))
        gs[name].draw(tp)
        cx += pos.x_advance + tracking * upem
    adv = (cx - tracking * upem) * s
    return pen.getCommands(), adv

def mark(x, y, size, c_left, c_right, c_centre):
    k = size / 100
    t = f'transform="translate({x:.2f} {y:.2f}) scale({k:.4f})"'
    return (f'<g {t}>'
            f'<path d="M50 78C37 63 36 36 50 12C64 36 63 63 50 78Z" fill="none" stroke="{c_centre}" stroke-width="4.5" stroke-linejoin="round"/>'
            f'<path d="M50 88C27 87 11 68 9 38C33 41 48 60 50 88Z" fill="{c_left}"/>'
            f'<path d="M50 88C73 87 89 68 91 38C67 41 52 60 50 88Z" fill="{c_right}"/></g>')

def wordmark(x, base, size, col, amp, sub, centre=False):
    """'Body & Soul' with an italic ampersand, then HOLISTICS between rules."""
    parts = []
    d1, w1 = shape(fr, fr_b, "Body", size, 0, 0)
    sp = size * 0.26
    d2, w2 = shape(fi, fi_b, "&", size, 0, 0)
    d3, w3 = shape(fr, fr_b, "Soul", size, 0, 0)
    total = w1 + sp + w2 + sp + w3
    x0 = x - total / 2 if centre else x
    d1, _ = shape(fr, fr_b, "Body", size, x0, base)
    d2, _ = shape(fi, fi_b, "&", size, x0 + w1 + sp, base)
    d3, _ = shape(fr, fr_b, "Soul", size, x0 + w1 + sp + w2 + sp, base)
    parts.append(f'<path d="{d1} {d3}" fill="{col}"/><path d="{d2}" fill="{amp}"/>')
    ss = size * 0.235; tr = 0.42
    _, hw = shape(isans, is_b, "HOLISTICS", ss, 0, 0, tracking=tr)
    mid = x0 + total / 2; hb_ = base + size * 0.5
    dh, _ = shape(isans, is_b, "HOLISTICS", ss, mid - hw / 2, hb_, tracking=tr)
    parts.append(f'<path d="{dh}" fill="{sub}"/>')
    gap = ss * 0.9; ry = hb_ - ss * 0.36; rule = (total - hw) / 2 - gap
    if rule > 4:
        parts.append(f'<path d="M{x0:.2f} {ry:.2f}H{x0 + rule:.2f}M{mid + hw / 2 + gap:.2f} {ry:.2f}H{x0 + total:.2f}" stroke="{sub}" stroke-width="{size * 0.022:.2f}" stroke-linecap="round"/>')
    return "".join(parts), x0, total, hb_

PAL = {
    "colour": dict(left="#62803F", right="#2E4A33", centre="#B8975A", word="#2E4A33", amp="#B8975A", sub="#9C7F48"),
    "white":  dict(left="#A9BF8C", right="#F6F2E8", centre="#D9BC82", word="#F6F2E8", amp="#D9BC82", sub="#D9BC82"),
}

def svg(w, h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img">'
            f'<title>{title}</title>{body}</svg>\n')

for name, p in PAL.items():
    # horizontal: mark left, words right
    m = mark(0, 0, 150, p["left"], p["right"], p["centre"])
    wm, x0, total, hb_ = wordmark(168, 92, 84, p["word"], p["amp"], p["sub"])
    W = 168 + total + 4; H = 150
    open(f"{OUT}/logo-{name}.svg", "w").write(svg(W, H, m + wm, "Body &amp; Soul Holistics"))
    # stacked: mark above, words centred
    S = 600
    m = mark(S / 2 - 105, 10, 210, p["left"], p["right"], p["centre"])
    wm, x0, total, hb_ = wordmark(S / 2, 300, 96, p["word"], p["amp"], p["sub"], centre=True)
    open(f"{OUT}/logo-stacked-{name}.svg", "w").write(svg(S, 366, m + wm, "Body &amp; Soul Holistics"))
    # mark only
    open(f"{OUT}/mark-{name}.svg", "w").write(svg(100, 100, mark(0, 0, 100, p["left"], p["right"], p["centre"]), "Body &amp; Soul Holistics"))
print("done", sorted(os.listdir(OUT)))
