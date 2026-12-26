#!/usr/bin/env python3
"""Storyboard do Short tsunami-alternativas: 30 quadros do vídeo entregue (meio de cada plano), com plano, quadro e tempo.
uso: python3 scripts/tsunami_folhas.py <stem.mp4> <storyboard.png>"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

C = [0, 193, 362, 542, 652, 778, 886, 1017, 1124, 1313, 1470, 1585, 1694, 1792, 1901, 2097, 2197, 2353, 2474, 2573, 2698, 2800, 2916, 3045, 3152, 3328, 3525, 3667, 3772, 3880, 3990]
NM = ["S01", "S02", "S03", "S05", "S06", "S07", "S08", "S09", "S10", "S11", "S12", "S13", "S14", "S15", "S16", "S17", "S18", "S19", "S20", "S20B", "S21", "S22", "S23", "S24", "S25", "S26", "S27", "S28", "S29", "S30"]
PLANOS = [(NM[i], C[i], C[i + 1] - 1) for i in range(30)]
LW, LH, ROT, GAP = 270, 480, 64, 16
FONTE = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"


def quadro(video, q):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"select=eq(n\\,{q}),scale={LW}:{LH}:flags=lanczos",
                        "-frames:v", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return Image.fromarray(np.frombuffer(r.stdout, np.uint8).reshape(LH, LW, 3))


def main():
    video, saida = sys.argv[1], sys.argv[2]
    cols, linhas = 6, 5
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
