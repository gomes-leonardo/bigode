"""Kit "arrancar-pelo-nariz": cabeça neutra (média de 6 formas, sem semelhança com ninguém, olhos fechados) a partir da malha base do
MakeHuman/MPFB2 (assets CC0 1.0, https://github.com/makehumancommunity/mpfb2). Grava cabeca_cc0.npz (quads grossos), lido por formas.py.
uso: python3 -I cabeca_base.py <pasta com 3dobjs/ e targets/>"""
import gzip, sys
from pathlib import Path
import numpy as np
D = Path(sys.argv[1]); V, F, g = [], [], ""
for l in open(D / "3dobjs/base.obj"):
    p = l.split()
    if not p: continue
    if p[0] == "v": V.append([float(x) for x in p[1:4]])
    elif p[0] == "g": g = p[1]
    elif p[0] == "f" and g == "body": F.append([int(x.split("/")[0]) - 1 for x in p[1:]])
V, F = np.array(V), np.array(F)
def alvo(n, k):
    for l in gzip.open(D / "targets" / (n + ".target.gz"), "rt"):
        p = l.split()
        if len(p) == 4 and p[0][0] != "#": V[int(p[0])] += k * np.array([float(x) for x in p[1:]])
for r in ("african", "asian", "caucasian"):
    for s in ("male", "female"): alvo(f"macrodetails/{r}-{s}-young", 1 / 6)
for s in ("male", "female"): alvo(f"macrodetails/universal-{s}-young-averagemuscle-averageweight", .5)
E = next((D / "targets").glob("expression/**/eye-left-closure.target.gz")).parent.relative_to(D / "targets")
for l in ("left", "right"): alvo(f"{E}/eye-{l}-closure", 1.0)
# busto: tudo acima do peito
yc = V[F].mean(1)[:, 1]; F = F[yc > 4.2]; u, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 4)
np.savez_compressed(Path(__file__).with_name("cabeca_cc0.npz"), v=V[u].astype(np.float32), f=F.astype(np.uint16)); print(len(u), len(F), V[u].min(0), V[u].max(0))
