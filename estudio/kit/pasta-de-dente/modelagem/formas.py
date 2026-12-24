"""Kit "pasta-de-dente": arcada superior (dentes + gengiva) e dente em corte (esmalte, dentina com raiz, polpa creme, gengiva), por SDF.
Grava public/pasta-de-dente/formas.bin. uso: python3 kit/pasta-de-dente/modelagem/formas.py
Arcada: 1 unidade = ~1 cm; x lado, y para cima, +z para a câmera; colo dos dentes em y=0, borda em y=-1,05."""
import sys
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
from base import *
from scipy.spatial import cKDTree

A, B_ = 3.05, 4.0
_t = np.linspace(-1.62, 1.62, 6000); _C = np.stack([A * np.sin(_t), B_ * np.cos(_t) - B_], 1)
_S = np.r_[0, np.cumsum(np.linalg.norm(np.diff(_C, axis=0), axis=1))]; _S -= np.interp(0, _t, _S)
_T = np.gradient(_C, axis=0); _T /= np.linalg.norm(_T, axis=1, keepdims=True); _NO = np.stack([-_T[:, 1], _T[:, 0]], 1); _KD = cKDTree(_C)
def arco(P):
    """coordenadas da arcada: s ao longo da curva, y, w para fora"""
    q = P[..., [0, 2]].reshape(-1, 2); _, i = _KD.query(q, workers=1); d = q - _C[i]
    return (_S[i] + (d * _T[i]).sum(1)).reshape(P.shape[:-1]), P[..., 1], (d * _NO[i]).sum(1).reshape(P.shape[:-1])
# largura, altura, espessura no colo, espessura na borda, ponta
D = [(.90, 1.10, .40, .15, .02), (.70, .96, .36, .15, .05), (.78, 1.10, .44, .20, .34), (.72, .92, .48, .36, .22), (.70, .86, .50, .40, .18), (1.02, .82, .56, .50, .10), (.96, .76, .55, .48, .10)]
POS = []; _x = 0
for w, *_ in D: POS.append(_x + w / 2); _x += w + .012
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def dente(u, y, w, d):
    L, H, e0, e1, pt = d; t = np.clip(-y / H, -.4, 1.2); y2 = y - pt * np.abs(u) * sm(.45, 1., t) * 1.0
    hw = L / 2 * (.80 + .20 * sm(-.1, .62, t)); ht = e0 + (e1 - e0) * sm(.05, 1.0, t); wc = .02 + .05 * np.sin(np.pi * np.clip(t, 0, 1)) - .10 * t * t
    lob = .016 * np.cos(u / L * 2 * np.pi * 1.5) * sm(.15, .8, t) + .006 * np.cos(y * 21 + 2 * u) * (1 - t)
    q = np.stack([np.abs(u) / hw, np.abs(y2 + (H - .35) / 2) / ((H + .35) / 2), np.abs(w - wc - lob) / ht], -1)
    k = (q[..., 0] ** 3.4 + q[..., 1] ** 4.2 + q[..., 2] ** 2.6) ** (1 / 3.2)
    return (k - 1) * np.minimum(hw, ht) * .85
def dentes(P):
    s, y, w = arco(P); r = np.full(s.shape, 9., np.float32)
    for p, d in zip(POS, D):
        for l in (-1, 1): r = np.minimum(r, dente((s - l * p) * l, y, w, d))
    return r
def gengiva(P):
    s, y, w = arco(P); a = np.abs(s); gl = np.full(s.shape, -.36); bo = np.zeros(s.shape)
    for p, d in zip(POS, D):
        u = np.clip((a - p) / (d[0] / 2), -1, 1); m = np.abs(a - p) < d[0] / 2 + .01; c = np.sqrt(np.maximum(0, 1 - np.abs(u) ** 2.2)); gl = np.where(m, -.34 + .36 * c, gl); bo = bo + np.exp(-((a - p) / (d[0] * .36)) ** 2)
    fr = .30 + .13 * sm(-.35, .30, y) + .055 * bo * sm(-.1, .45, y) * (1 - .6 * sm(.6, 1.2, y)) - .30 * sm(.55, 1.5, y) ** 2; fr = fr + .02 * ruido_s(P, 2.2)
    g = smax(w - fr, -(w + .95), .12); g = smax(g, gl - y, .13); g = smax(g, y - 1.42, .45); return smax(g, a - (_x + .10), .3)
def amostras(V, N, n, sel, seed=3):
    R_ = np.random.RandomState(seed); i = np.where(sel)[0]; i = R_.permutation(i)[:26000]; P = V[i]; esc = [0]; d = np.linalg.norm(P - P[0], axis=1)
    for _ in range(n - 1): k = int(d.argmax()); esc.append(k); d = np.minimum(d, np.linalg.norm(P - P[k], axis=1))
    o = R_.permutation(n); return np.c_[P[esc], N[i][esc]][o].astype(np.float32)
def m_dentes():
    V, N, F = malha(dentes, (-3.75, -1.25, -4.9), (3.75, .45, .55), .026); s, y, w = arco(V); d = empacota("den", V, N, F)
    fora = (w > .02) & (np.abs(s) < 4.1) & (N[:, 2] > .05) & (y < -.02) & (gengiva(V) > .01); d["den_a"] = amostras(V, N, 2200, fora); return d
def m_gengiva(): return empacota("gen", *malha(gengiva, (-3.95, -.55, -4.9), (3.95, 1.75, .70), .034))
# ------------------------------------------------------------ dente em corte (coroa para cima, corte em z=0)
def coroa(P, o=0.):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; t = np.clip(y / 1.75, 0, 1); hw = 1.10 * (.80 + .20 * np.sin(np.pi * np.clip(t * .95, 0, 1)) ** .8) - o; hz = hw * .92
    topo = 1.62 + .17 * np.cos(x * 5.4) * np.exp(-(x / 1.0) ** 4) * -1 - .10 * np.exp(-(z / .22) ** 2) - o * 1.12
    q = np.stack([np.abs(x) / hw, np.abs(y - topo / 2 + .25) / (topo / 2 + .25), np.abs(z) / hz], -1); k = (q[..., 0] ** 3.6 + q[..., 1] ** 5. + q[..., 2] ** 3.) ** (1 / 3.6); return (k - 1) * hw * .8
def raiz(P):
    d = 9.
    for l in (-1, 1): d = np.minimum(d, smin(caps(P, (l * .46, .1, 0), (l * .60, -1.2, -.02), .50, .36), caps(P, (l * .60, -1.2, -.02), (l * .46, -2.35, -.05), .36, .12), .12))
    return smin(d, elips(P, (0, .02, 0), (.86, .42, .72)), .22)
def esp_(P): return .02 + .27 * sm(-.02, .75, P[..., 1])
def corpo_d(P): x = coroa(P, .27 * 1.0); return smin(smax(x, -.15 - P[..., 1], .1), smax(raiz(P), P[..., 1] - .6, .2), .14)
def polpa(P):
    d = smin(elips(P, (0, .46, 0), (.44, .30, .4)), caps(np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1), (.26, .62, -.05), (.37, .96, -.06), .15, .05), .20)
    for l in (-1, 1): d = smin(d, caps(P, (l * .30, .36, -.07), (l * .58, -1.2, -.08), .16, .11), .16); d = smin(d, caps(P, (l * .58, -1.2, -.08), (l * .46, -2.15, -.09), .11, .05), .05)
    return d
def m_corte():
    d = {}; lo, hi = (-1.4, -2.8, -1.35), (1.4, 2.0, .12)
    esm = lambda P: smax(smax(smax(coroa(P), -(coroa(P, .27) - .0), .02), .02 - P[..., 1] - .05 * np.cos(P[..., 0] * 3), .06), P[..., 2], .035)
    V, N, F = malha(esm, lo, hi, .021); d.update(empacota("esm", V, N, F, np.stack([np.clip(1 - np.abs(coroa(V)) / .03, 0, 1) * (V[:, 2] < -.02), V[:, 2] > -.03, 0 * V[:, 0]], 1)))
    d["esm_a"] = amostras(V, N, 900, (np.abs(coroa(V)) < .02) & (V[:, 1] > .25) & (V[:, 2] > -1.0) & (V[:, 2] < -.02), 5)
    d.update(empacota("dtn", *malha(lambda P: smax(smax(corpo_d(P), -polpa(P), .02), P[..., 2] + .045, .035), lo, hi, .024)))
    d.update(empacota("pol", *malha(lambda P: smax(polpa(P) - .004, P[..., 2] + .075, .03), lo, hi, .021)))
    def ge(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; a = np.abs(x); tp = -.02 - .50 * sm(1.0, 2.1, a) + .10 * np.exp(-((a - 1.18) / .22) ** 2) + .02 * ruido_s(P, 2.); b = smax(smax(a - 4.3, y - tp, .22), -5.2 - y, .25); b = smax(smax(b, z + .11, .06), -1.7 - z, .3); return smax(b, -(np.minimum(corpo_d(P), coroa(P)) - .035), .05)
    d.update(empacota("gco", *malha(ge, (-4.6, -5.4, -1.9), (4.6, .3, .1), .046))); return d
if __name__ == "__main__":
    with ProcessPoolExecutor(3) as ex: d = {}; [d.update(f.result()) for f in [ex.submit(g) for g in (m_dentes, m_gengiva, m_corte)]]
    salva(str(R / "public/pasta-de-dente/formas.bin"), d); print({k: a.shape for k, a in d.items() if k.endswith(("_i", "_a"))})
