"""Contornos da Barlow Condensed ExtraBold no formato "typeface" do three.js, só com as letras dos rótulos 3D. uso: python3 kit/cabelo-preso/modelagem/letras.py"""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
R = Path(__file__).resolve().parents[3]; f = TTFont(R / "public/fonts/barlow-condensed-latin-800-normal.woff2"); gs, cm = f.getGlyphSet(), f.getBestCmap()
class P(BasePen):
    def __init__(s, g): super().__init__(g); s.o = []
    def _moveTo(s, p): s.o += ["m", *p]
    def _lineTo(s, p): s.o += ["l", *p]
    def _qCurveToOne(s, c, p): s.o += ["q", *p, *c]
    def _curveToOne(s, a, b, p): s.o += ["b", *p, *a, *b]
G = {}
for c in sorted(set("ALOPECIA POR TRAÇÃO PODE SER PERMANENTE OK")):
    n = cm[ord(c)]; p = P(gs); gs[n].draw(p); G[c] = {"ha": gs[n].width, "o": " ".join(str(round(x, 1)) if not isinstance(x, str) else x for x in p.o)}
h = f["head"]; json.dump({"glyphs": G, "familyName": "Barlow Condensed", "resolution": h.unitsPerEm, "ascender": 1000, "descender": -200, "underlinePosition": 0, "underlineThickness": 0, "boundingBox": {"xMin": h.xMin, "yMin": h.yMin, "xMax": h.xMax, "yMax": h.yMax}}, open(R / "kit/cabelo-preso/letras.json", "w"), ensure_ascii=False); print(len(G))
