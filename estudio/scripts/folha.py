#!/usr/bin/env python3
"""Folha de contato de stills: python3 scripts/folha.py <pasta_stills> <saida.png|jpg> [colunas] [largura_miniatura]"""
import glob, os, sys
from PIL import Image, ImageDraw
pasta, saida = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4; W = int(sys.argv[4]) if len(sys.argv) > 4 else 640
fs = sorted(glob.glob(os.path.join(pasta, "q*.jpeg"))); H = W * 9 // 16; rows = (len(fs) + cols - 1) // cols
im = Image.new("RGB", (cols * W, rows * (H + 26)), "#17100A"); d = ImageDraw.Draw(im)
for i, f in enumerate(fs):
    q = int(os.path.basename(f)[1:6]); x, y = (i % cols) * W, (i // cols) * (H + 26)
    im.paste(Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS), (x, y + 26)); d.text((x + 8, y + 7), f"quadro {q} · {q / 30:.2f} s", fill="#EDE2C8")
im.save(saida, quality=85)
