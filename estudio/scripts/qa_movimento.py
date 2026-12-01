#!/usr/bin/env python3
"""QA de movimento: (1) freezedetect n=0.003:d=1.5 → 0 ocorrências; (2) prova de que o 3D se move: para cada plano
dado, a diferença média de pixels (0–255) entre dois quadros separados por 10 quadros, no quadro inteiro e só FORA do
retângulo do personagem/legenda (fundo 3D). Salva o par de quadros de cada plano.
uso: qa_movimento.py <video.mp4> <pasta_saida> nome:quadro[:x0,y0,x1,y1] ..."""
import os, re, subprocess, sys
import numpy as np
from PIL import Image

video, pasta = sys.argv[1], sys.argv[2]; os.makedirs(pasta, exist_ok=True)
r = subprocess.run(["ffmpeg", "-nostats", "-i", video, "-vf", "freezedetect=n=0.003:d=1.5", "-map", "0:v", "-f", "null", "-"], capture_output=True, text=True).stderr
n = len(re.findall("freeze_start", r))
print(f"[{'OK' if n == 0 else 'FALHA'}]    imagem parada (freezedetect n=0.003 d=1.5): {n} ocorrência(s)")
ok = n == 0
def quadro(f, arq):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", f"select=eq(n\\,{f})", "-frames:v", "1", "-q:v", "3", arq], check=True)
    return np.asarray(Image.open(arq).convert("L"), float)
for item in sys.argv[3:]:
    p = item.split(":"); nome, f = p[0], int(p[1])
    a = quadro(f, f"{pasta}/{nome}-q{f}.jpg"); b = quadro(f + 10, f"{pasta}/{nome}-q{f + 10}.jpg")
    d = np.abs(a - b); m = np.ones_like(d, bool)
    if len(p) > 2:
        x0, y0, x1, y1 = (int(v) for v in p[2].split(",")); m[y0:y1, x0:x1] = False
    m[1150:1350, :] = False  # tira a faixa da legenda
    mse = (d ** 2).mean(); psnr = 10 * np.log10(255 ** 2 / mse) if mse else float("inf")
    fundo = d[m].mean(); move = fundo > 0.5
    ok = ok and move
    print(f"[{'OK' if move else 'FALHA'}]    {nome}: quadros {f} e {f + 10} → diferença média {d.mean():.2f}/255 (quadro inteiro), {fundo:.2f}/255 só no fundo 3D; PSNR {psnr:.1f} dB; {100 * (d[m] > 8).mean():.0f}% dos pixels do fundo mudaram")
sys.exit(0 if ok else 1)
