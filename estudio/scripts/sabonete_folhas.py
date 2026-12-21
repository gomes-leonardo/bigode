#!/usr/bin/env python3
"""Storyboard do Short do sabonete sujo: 10 quadros do vídeo entregue (meio de cada plano), com plano, quadro e tempo.
uso: python3 scripts/sabonete_folhas.py <stem.mp4> <storyboard.png>"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

PLANOS = [("S01", 0, 163), ("S02", 164, 336), ("S03", 337, 489), ("S04", 490, 599), ("S05", 600, 796),
          ("S06", 797, 917), ("S07", 918, 1035), ("S08", 1036, 1242), ("S09", 1243, 1405), ("S10", 1406, 1589)]
LW, LH, ROT, GAP = 324, 576, 64, 16
FONTE = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"


def quadro(video, q):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"select=eq(n\\,{q}),scale={LW}:{LH}:flags=lanczos",
                        "-frames:v", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return Image.fromarray(np.frombuffer(r.stdout, np.uint8).reshape(LH, LW, 3))


def main():
    video, saida = sys.argv[1], sys.argv[2]
    cols, linhas = 5, 2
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
