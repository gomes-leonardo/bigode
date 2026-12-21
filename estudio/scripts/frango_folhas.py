#!/usr/bin/env python3
"""Storyboard do Short do frango cru: 9 quadros do vídeo entregue (meio de cada plano), com plano, quadro e tempo.
uso: python3 scripts/frango_folhas.py <stem.mp4> <storyboard.png>"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

PLANOS = [("S01", 0, 187), ("S02", 188, 343), ("S03", 344, 504), ("S04", 505, 696), ("S05", 697, 900),
          ("S06", 901, 1099), ("S07", 1100, 1241), ("S08", 1242, 1399), ("S09", 1400, 1589)]
LW, LH, ROT, GAP = 324, 576, 64, 16
FONTE = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"


def quadro(video, q):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"select=eq(n\\,{q}),scale={LW}:{LH}:flags=lanczos",
                        "-frames:v", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return Image.fromarray(np.frombuffer(r.stdout, np.uint8).reshape(LH, LW, 3))


def main():
    video, saida = sys.argv[1], sys.argv[2]
    cols, linhas = 5, 2  # 9 quadros em 5 + 4
    W = cols * LW + (cols + 1) * GAP
    H = linhas * (LH + ROT) + (linhas + 1) * GAP
    folha = Image.new("RGB", (W, H), (20, 17, 15))
    d = ImageDraw.Draw(folha)
    f1 = ImageFont.truetype(FONTE, 26)
    f2 = ImageFont.truetype(FONTE, 20)
    for i, (nome, a, b) in enumerate(PLANOS):
        q = (a + b) // 2
        x = GAP + (i % cols) * (LW + GAP)
        y = GAP + (i // cols) * (LH + ROT + GAP)
        folha.paste(quadro(video, q), (x, y))
        d.text((x + 4, y + LH + 8), f"{nome}  quadro {q}", font=f1, fill=(255, 212, 92))
        d.text((x + 4, y + LH + 38), f"{q / 60:.2f} s  (plano {a}-{b})", font=f2, fill=(220, 220, 220))
    folha.save(saida)
    print(saida)


if __name__ == "__main__":
    main()
