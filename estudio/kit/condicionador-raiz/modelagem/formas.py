"""Kit "condicionador-raiz": cabelo longo fio a fio com risca no meio, em dois estados com as MESMAS raízes: (L) raiz leve e com volume e
(P) raiz pesada, grudada em mechas e achatada. O busto sem rosto e a tabela do crânio vêm de public/cabelo-preso/formas.bin.
Coordenadas em dm: X lateral, Y para cima, Z para as costas. Grava public/condicionador-raiz/formas.bin.
uso: python3 kit/condicionador-raiz/modelagem/formas.py"""
import json, struct, sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
import numpy as np
from base import salva
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
rg = np.random.default_rng(1620)
b = (R / "public/cabelo-preso/formas.bin").read_bytes(); nb = struct.unpack("<I", b[:4])[0]; cab = json.loads(b[4:4 + nb])
le = lambda k: np.frombuffer(b, dtype=cab[k]["t"], count=int(np.prod(cab[k]["s"])), offset=4 + nb + cab[k]["o"]).reshape(cab[k]["s"])
V, N, TAB = le("bus_p").astype(float), le("bus_n").astype(float) / 32767, le("raio_t").astype(float)
# manequim: ombros mais estreitos e à frente (o cabelo cai reto pelas costas) e a base desce para fora do quadro
V = V.copy(); k_ = np.clip((-.78 - V[:, 1]) / .5, 0, 1); k_ = k_ * k_ * (3 - 2 * k_); V[:, 0] *= 1 - .24 * k_; V[:, 2] = V[:, 2] * (1 - .16 * k_) - .34 * k_; V[:, 1] = np.where(V[:, 1] < -2.5, -2.5 + (V[:, 1] + 2.5) * 5, V[:, 1])
NE, NA = TAB.shape; C = np.array([0, .1, 0.])
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
ang = lambda D: (np.degrees(np.arctan2(D[..., 0], D[..., 2])), np.degrees(np.arcsin(np.clip(D[..., 1], -1, 1))))
dire = lambda a, b: (lambda a, b: np.stack([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)], -1))(np.radians(a), np.radians(b))
def raio(Q):
    a, b = ang(Q); x = (a + 180) / 360 * (NA - 1); y = (b + 90) / 180 * (NE - 1); i = np.clip(x.astype(int), 0, NA - 2); j = np.clip(y.astype(int), 0, NE - 2); u, v = x - i, y - j
    return (TAB[j, i] * (1 - u) + TAB[j, i + 1] * u) * (1 - v) + (TAB[j + 1, i] * (1 - u) + TAB[j + 1, i + 1] * u) * v
sup = lambda Q, h=0.: C + Q * (raio(Q) + h)[..., None]
HL = PchipInterpolator([0, 14, 30, 46, 60, 70, 80, 92, 104, 112, 122, 138, 156, 170, 180], [-49, -48, -45, -38, -24, -9, 3, 5, -5, -6, 8, 24, 27, 30, 29])
def borda(Q): a, b = ang(Q); return b - HL(np.abs(a))
# ---------------------------------------------------------------- raízes
def amostra(n, cond, t):
    S = nz(rg.normal(size=(160000, 3))); S = S[cond(S)]
    while True:
        T = cKDTree(S); vivo = np.ones(len(S), bool); pts = []
        for i in range(len(S)):
            if vivo[i]: pts.append(i); vivo[T.query_ball_point(S[i], t)] = False
        if len(pts) >= n: return S[pts][:n]
        t *= .96
RISCA = .046
Rm = amostra(2300, lambda S: (borda(S) > 1.5) & ((np.abs(S[:, 0]) > RISCA) | (ang(S)[1] < 28)), .058); rg.shuffle(Rm)
ah = np.linspace(-180, 180, 421)[:-1]; Rb = dire(ah + rg.uniform(-.3, .3, len(ah)), HL(np.abs(ah)) + rg.uniform(.1, 2., len(ah)))
# fileira da risca: raízes bem alinhadas dos dois lados do couro aparente
fi = np.radians(np.linspace(-58, 50, 170)); Rr = np.concatenate([nz(np.stack([np.full(170, s) * (RISCA + rg.uniform(.004, .016, 170)), np.cos(fi), np.sin(fi)], 1)) for s in (1, -1)])
RA = np.concatenate([Rm, Rb, Rr]); n = len(RA); print("fios", n)
NP, NS = 44, 19
def slerp(a, b, t):
    c = np.clip((a * b).sum(-1), -1, 1); o = np.arccos(c); s = np.maximum(np.sin(o), 1e-6); return nz((np.sin((1 - t) * o) / s)[..., None] * a + (np.sin(t * o) / s)[..., None] * b)
def suaviza(L, k=1.): Q = gaussian_filter1d(L, k, axis=1, mode="nearest"); Q[:, 0] = L[:, 0]; return Q
def reparte(L, m):
    s = np.concatenate([np.zeros((len(L), 1)), np.cumsum(np.linalg.norm(np.diff(L, axis=1), axis=2), 1)], 1); o = np.empty((len(L), m, 3))
    for i in range(len(L)): q = np.linspace(0, s[i, -1], m); o[i] = np.stack([np.interp(q, s[i], L[i, :, k]) for k in range(3)], 1)
    return o
u1, u2, u3 = rg.random((3, n)); az, el = ang(RA); sg = np.where(RA[:, 0] >= 0, 1, -1); aa = np.abs(az)
pk = np.where(aa > 90, 1., sm(28, 58, el)) * np.exp(-(RA[:, 0] / .75) ** 2)           # força da risca
at = np.interp(aa, [0, 60, 100, 140, 180], [0, 42, 64, 78, 86]); at = np.maximum(at, (34 + 26 * u1) * pk); at = sg * at + rg.normal(0, 2.5, n)
et = np.minimum(-16 + rg.normal(0, 3, n), el - 6); al = dire(at, et); topo = sm(15, 75, el)
corpo = V[:, 1] < -.55; Kc = cKDTree(V[corpo]); Vc, Nc = V[corpo], N[corpo]
def fora(p, h):
    dd, i = Kc.query(p); q = ((p - Vc[i]) * Nc[i]).sum(-1); f = (p[..., 1] < -.5) & (q < h) & (dd < .9); return np.where(f[..., None], p + Nc[i] * (h - q)[..., None], p)
def fora_cr(p, h):
    v = p - C; l = np.linalg.norm(v, axis=-1); q = v / l[..., None]; R_ = raio(q) + h; f = (l < R_) & (p[..., 1] > -.95); return np.where(f[..., None], C + q * R_[..., None], p)
cam = rg.random(n)                                                                    # camada do fio: por fora ou por dentro
TS = np.linspace(0, 1, 18)
couro = lambda h: [sup(slerp(RA, al, k), h(k)) for k in TS]
L = couro(lambda k: .008 + sm(0, .30, k) * (.040 + .105 * cam + (.085 + .03 * np.sin(k * 3.1)) * topo) + .02 * sm(.3, 1, k))
H = couro(lambda k: .008 + sm(0, .5, k) * (.010 + .035 * cam) + .05 * sm(.45, 1, k))
# ---------------------------------------------------------------- queda
p = L[-1].copy(); v = nz(L[-1] - L[-2]); cl = 30; gm = (np.round((at + 92) / 184 * cl) + np.round(cam * 2) * (cl + 1)).astype(int); G = gm.max() + 1
rt = rg.random((G, 3)); yf = -2.46 - .30 * rt[gm, 0] - .16 * u3; passo = (p[:, 1] - yf) / 40; conta = np.bincount(gm, minlength=G)
media = lambda x: (np.bincount(gm, x, G) / np.maximum(conta, 1))[gm]
Q = []
for k in range(40):
    s = (k + 1) / 40; v = nz(v * .74 + np.array([0, -1., .0]) * .26); p = p + v * (passo / np.maximum(-v[:, 1], .55))[:, None]
    on = .011 * sm(.1, .6, s); p[:, 0] += on * np.sin(s * 8.5 + .5 * rt[gm, 1] * 6.28 + 1.2 * at / 90) * .55; p[:, 2] += (.84 + .14 * cam - p[:, 2]) * .045 + on * .3 * np.cos(s * 8 + rt[gm, 1] * 6)
    x0, z0 = media(p[:, 0]), media(p[:, 2]); j = .10 * sm(.45, 1, s); p[:, 0] += (x0 - p[:, 0]) * j; p[:, 2] += (z0 - p[:, 2]) * j
    p[:, 0] *= 1 - .0035 * sm(.3, 1, s)
    q = fora_cr(fora(p, .06 + .17 * cam), .07 + .11 * cam); p = p + (q - p) * .8; Q.append(p.copy())
Ls = suaviza(np.stack(L + Q, 1), 1.4)
def parte(X): return np.concatenate([reparte(X[:, :18], NS + 1)[:, :-1], reparte(X[:, 17:], NP - NS)], 1)
PL = parte(Ls)
# pesada: mesma queda a partir do meio; em cima rente ao couro e grudada em mechas finas
Hs = np.stack(H, 1); fim = Ls[:, 18:].copy(); d0 = (H[-1] - Ls[:, 17])[:, None] * np.exp(-np.arange(1, 41) / 9)[None, :, None]; PH = parte(suaviza(np.concatenate([Hs, fim + d0], 1), 1.4))
lid = cKDTree(RA); K = amostra(210, lambda S: borda(S) > 0, .15); idx = []
for s in (1, -1):
    m = np.where(sg == s)[0]; kk = K[K[:, 0] * s > .01]; _, q = lid.query(kk, k=8); lead = np.array([next((i for i in r if sg[i] == s), m[0]) for r in q]); t = cKDTree(RA[lead]); idx.append((m, lead[t.query(RA[m])[1]]))
S_ = np.linspace(0, 1, NP); kj = .84 * sm(.01, .16, S_) * (1 - .75 * sm(.42, .78, S_)) + .18 * sm(.0, .01, S_) * 0
for m, l in idx: PH[m] = PH[m] + (PH[l] - PH[m]) * (kj[None, :, None] * (.86 + .14 * u3[m])[:, None, None])
def assenta(X, h):                                                                    # nada atravessa o couro
    v = X - C; r = np.linalg.norm(v, axis=-1); q = v / r[..., None]; R_ = raio(q) + h; f = (r < R_) & (X[..., 1] > -.6); return np.where(f[..., None], C + q * R_[..., None], X)
PH = assenta(PH, .012 + .022 * cam[:, None]); PL = assenta(PL, .012 + .03 * cam[:, None])
q16 = lambda P: np.round(np.clip(P / 4, -1, 1) * 32767).astype(np.int16)
out = {"fL_p": q16(PL), "fP_p": q16(PH), "raio_t": TAB.astype(np.float32), "man_p": V.astype(np.float32)}
out["fio_d"] = np.stack([np.abs(RA[:, 0]), rg.random(n), cam, rt[gm, 2]], 1).astype(np.float32)   # distância da risca, sorte, camada, mecha
# anel do meio do comprimento: contorno de fora do cabelo na altura do meio (orelha a orelha pelas costas)
m = np.abs(PL[..., 1] + .85) < .12; Pm = PL[m]; zc = .35; an = np.degrees(np.arctan2(Pm[:, 0], Pm[:, 2] - zc)); rr = np.hypot(Pm[:, 0], Pm[:, 2] - zc); ab = np.linspace(-98, 98, 121)
ra = np.array([np.percentile(rr[np.abs(an - a) < 7], 96) if (np.abs(an - a) < 7).sum() > 3 else np.nan for a in ab]); ra = np.interp(ab, ab[~np.isnan(ra)], ra[~np.isnan(ra)]); ra = gaussian_filter1d(ra, 5) + .13
out["anel_p"] = np.stack([ra * np.sin(np.radians(ab)), np.full(121, -.85), zc + ra * np.cos(np.radians(ab))], 1).astype(np.float32)
salva(str(R / "public/condicionador-raiz/formas.bin"), out); print({k: a.shape for k, a in out.items()}, "y", PL[..., 1].min(), PL[..., 1].max(), "x", PL[..., 0].min(), PL[..., 0].max(), "z", PL[..., 2].max(), "busto y", V[:, 1].min())
