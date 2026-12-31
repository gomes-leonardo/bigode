"""Kit "ventilador-cara": rosto de perfil em corte (porcelana, sem expressão) com órbita do olho, cavidade do nariz, boca que abre e fecha
(a mandíbula gira no vértice) e a peça laranja que bloqueia o nariz. Língua, dentes e gengiva vêm do kit sede-noite.
Grava public/ventilador-cara/formas.bin. uso: python3 kit/ventilador-cara/modelagem/formas.py
1 unidade = 1 cm; X = frente do rosto, Y = para cima, Z = para a câmera; o corte é o plano Z = 0."""
import sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
import importlib.util
sp = importlib.util.spec_from_file_location("fsede", R / "kit/sede-noite/modelagem/formas.py"); S = importlib.util.module_from_spec(sp); sys.modules["fsede"] = S; sp.loader.exec_module(S)
from base import *
from concurrent.futures import ProcessPoolExecutor
F, smo = S.Forma, S.sm
CAB = F([(4.35, 12.), (4.45, 10.6), (4.15, 9.5), (3.62, 8.5), (3.85, 7.5), (4.95, 5.95), (6.05, 4.75), (6.0, 3.85), (4.95, 3.3), (4.62, 2.5), (5.0, 1.65), (5.02, .85), (4.72, .15), (4.70, -.75), (4.88, -1.5), (4.35, -2.45), (4.55, -3.8), (3.9, -5.1), (2.2, -5.9), (-.5, -6.5), (-2.1, -7.7), (-2.6, -10.), (-2.5, -13.), (-2.4, -19.), (-10.6, -19.), (-10.3, -12.), (-9.7, -7.), (-9.7, -3.), (-10.9, 1.), (-12.6, 5.), (-13.2, 9.), (-12., 13.5), (-8.7, 17.2), (-4., 18.6), (.5, 17.7), (3.3, 15.2)], .06)
BOCA = F([(7.6, .62), (5.6, .50), (4.7, .46), (4.2, .85), (3.6, 1.5), (2.7, 1.8), (1.6, 2.4), (0., 2.8), (-1.8, 2.8), (-3.3, 2.35), (-4.6, 1.45), (-5.3, .35), (-5.75, -.55), (-6.6, -.6), (-6.4, -3.), (-5.6, -4.6), (-4.2, -4.4), (-2., -3.9), (1., -3.2), (2.8, -2.6), (3.6, -1.95), (4.2, -1.3), (4.7, -1.0), (5.6, -1.05), (7.6, -1.15)], .05)
OLHO = np.array([2.42, 8.45, -.30])
def boca3(x, y, z): return np.minimum(S.infla(BOCA(x, y), z, 1.15, 3.35), S.infla(S.FARINGE(x, y), z, .85, 1.5))
def orbita(P):
    d = np.linalg.norm(P - OLHO.astype(np.float32), axis=-1) - 1.30                      # cavidade do globo
    f = caps(P, (2.6, 8.45, -.30), (6., 8.45, -.30), .74, .92); return smin(d, f, .22)   # fenda das pálpebras, aberta para a frente
def cabeca(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; W = 5.3 + 2.2 * smo(-7., 1., y) - 1.2 * smo(3., 6.5, x); d = S.infla(CAB(x, y), z, 5.6, W)
    d = smax(d, -boca3(x, y, z), .16); d = smax(d, -S.nasal3(x, y, z), .12); d = smax(d, -orbita(P), .14); return smax(d, z, .07)
def m_cabeca():
    V, N, T = S.malha_faixa(cabeca, (-13.8, -15.6, -8.0), (6.9, 19.2, .12), .085); d = empacota("cab", V, N, T); x, y, z = V.T
    d["cab_d"] = np.stack([-CAB(x, y), np.minimum(BOCA(x, y), S.FARINGE(x, y)), S.NASAL(x, y), orbita(V)], 1).astype(np.float32); return d
def m_tampa():
    """preenche a cavidade do nariz: peça lisa, com folga, que acompanha as conchas"""
    def t(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = S.nasal3(x, y, z) + .16; d = smax(d, -(x + 4.6), .5); d = smax(d, -(y - 3.15), .3); return smax(d, z + .02, .16)
    return empacota("tam", *S.malha_faixa(t, (-5.2, 2.6, -1.9), (5.9, 8., .2), .05))
if __name__ == "__main__":
    d = {}
    with ProcessPoolExecutor(2) as ex:
        for f in [ex.submit(m_cabeca), ex.submit(m_tampa)]: d.update(f.result())
    v = S.le(R / "public/sede-noite/formas.bin"); d.update({k: a for k, a in v.items() if k.startswith("lin_") or k[:4] in ("dnsf", "dnif", "gesf", "geif")})
    salva(str(R / "public/ventilador-cara/formas.bin"), d); print({k: a.shape for k, a in d.items()})
