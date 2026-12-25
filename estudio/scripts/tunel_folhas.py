#!/usr/bin/env python3
"""Storyboard do Short tunel-santos-guaruja: 33 quadros do vídeo entregue (meio de cada plano), com plano, quadro e tempo.
uso: python3 scripts/tunel_folhas.py <stem.mp4> <storyboard.png>"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

C = [0, 199, 305, 421, 534, 664, 862, 958, 1150, 1300, 1417, 1547, 1690, 1857, 2050, 2254, 2409, 2570, 2705, 2870, 3024, 3135, 3285, 3401, 3583, 3721, 3827, 3944, 4072, 4174, 4321, 4484, 4693, 4830]
NM = ["S01", "S02", "S02B"] + [f"S{i:02d}" for i in range(3, 33)]
PLANOS = [(NM[i], C[i], C[i + 1] - 1) for i in range(33)]
LW, LH, ROT, GAP = 270, 480, 64, 16
FONTE = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"


def quadro(video, q):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"select=eq(n\\,{q}),scale={LW}:{LH}:flags=lanczos",
                        "-frames:v", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return Image.fromarray(np.frombuffer(r.stdout, np.uint8).reshape(LH, LW, 3))


def main():
    video, saida = sys.argv[1], sys.argv[2]
    cols, linhas = 7, 5
    W = cols * LW + (cols + 1) * GAP
    H = linhas * (LH + ROT) + (linhas + 1) * GAP
    folha = Image.new("RGB", (W, H), (20, 17, 15))
    d = ImageDraw.Draw(folha)
    f1 = ImageFont.truetype(FONTE, 22)
    f2 = ImageFont.truetype(FONTE, 16)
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
