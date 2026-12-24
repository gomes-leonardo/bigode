#!/usr/bin/env python3
"""Storyboard do Short pasta-de-dente: 12 quadros do vídeo entregue (meio de cada plano), com plano, quadro e tempo.
uso: python3 scripts/pasta_folhas.py <stem.mp4> <storyboard.png>"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

C = [0, 135, 232, 418, 628, 780, 885, 997, 1163, 1309, 1417, 1533, 1650]
NM = ["S01", "S01b", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S09b", "S10"]
PLANOS = [(NM[i], C[i], C[i + 1] - 1) for i in range(12)]
LW, LH, ROT, GAP = 324, 576, 64, 16
FONTE = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"


def quadro(video, q):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"select=eq(n\\,{q}),scale={LW}:{LH}:flags=lanczos",
                        "-frames:v", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return Image.fromarray(np.frombuffer(r.stdout, np.uint8).reshape(LH, LW, 3))


def main():
    video, saida = sys.argv[1], sys.argv[2]
    cols, linhas = 6, 2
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
