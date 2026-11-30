#!/usr/bin/env python3
"""Checagem do still kit-frame0-composto: esfera com lado iluminado claramente mais claro que o escuro.
Uso: python3 scripts/checar_kit.py kit-stills/kit-frame0-composto.png [cx cy raio_px]"""
import sys
from PIL import Image

img = Image.open(sys.argv[1]).convert("L")
cx, cy, r = (float(v) for v in sys.argv[2:5]) if len(sys.argv) >= 5 else (500.0, 960.0, 0.7 * 358)
# luz padrão vem de (-1, 0.55, 0.75): na tela, para a esquerda e para cima
dx, dy = -0.876, -0.482

def media(px, py, rr):
    v = [img.getpixel((int(px + x), int(py + y))) for x in range(-int(rr), int(rr) + 1, 3)
         for y in range(-int(rr), int(rr) + 1, 3) if x * x + y * y <= rr * rr]
    return sum(v) / len(v)

claro = media(cx + dx * r * 0.55, cy + dy * r * 0.55, r * 0.25)
escuro = media(cx - dx * r * 0.55, cy - dy * r * 0.55, r * 0.25)
fundo = media(80, 1700, 20)
print(f"lado iluminado {claro:.1f} | lado escuro {escuro:.1f} | razão {claro / max(escuro, 1):.2f} | fundo {fundo:.1f}")
ok = claro > escuro * 1.3 and escuro > fundo + 10
print("LUZ/SOMBRA OK" if ok else "LUZ/SOMBRA FALHOU")
sys.exit(0 if ok else 1)
