"""Kit "cabelo-preso": busto escultural sem traços de rosto (malha CC0 do MakeHuman, a mesma do kit arrancar-pelo-nariz) e o cabelo fio a fio
em três penteados com as MESMAS raízes: rabo de cavalo alto e apertado (t), solto sobre as costas (s) e trança frouxa (b).
Coordenadas da cena, em dm: X lateral, Y para cima, Z para as costas (a câmera olha as costas). Grava public/cabelo-preso/formas.bin.
uso: python3 kit/cabelo-preso/modelagem/formas.py"""
import sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem")); sys.path.insert(0, str(R / "kit/arrancar-pelo-nariz/modelagem"))
import numpy as np
from base import empacota, salva
from subd import catmull, normais_v, tris
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter1d
rg = np.random.default_rng(1560)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
# ---------------------------------------------------------------- busto
d = np.load(R / "kit/arrancar-pelo-nariz/modelagem/cabeca_cc0.npz"); V, F = d["v"].astype(float), d["f"].astype(int)
V = np.stack([-V[:, 0], V[:, 1] - 7.4, .5 - V[:, 2]], 1)
# rosto de manequim: relaxa olhos, nariz e boca até uma superfície lisa
w = sm(-.35, -.62, V[:, 2]) * sm(.42, .22, V[:, 1]) * sm(-1.45, -1.15, V[:, 1])
e = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]), 1), axis=0); gr = np.bincount(e.ravel(), minlength=len(V))[:, None]
for _ in range(260):
    S = np.zeros_like(V); np.add.at(S, e[:, 0], V[e[:, 1]]); np.add.at(S, e[:, 1], V[e[:, 0]]); V += (w * .9)[:, None] * (S / gr - V)
V, F = catmull(V, F, 2); T = tris(F); N = normais_v(V, T)
C = np.array([0, .1, 0.])
ang = lambda D: (np.degrees(np.arctan2(D[..., 0], D[..., 2])), np.degrees(np.arcsin(np.clip(D[..., 1], -1, 1))))
dire = lambda a, b: (lambda a, b: np.stack([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)], -1))(np.radians(a), np.radians(b))
# crânio sem orelhas: raio por direção, média gaussiana na esfera
P = V - C; r = np.linalg.norm(P, axis=1); D = P / r[:, None]; ore = (np.abs(V[:, 0]) > .60) & (np.abs(V[:, 2] - .05) < .40) & (V[:, 1] < .12) & (V[:, 1] > -.72)
cr = (V[:, 1] > -1.05) & (V[:, 2] > -1.05) & ~ore & ((N * D).sum(1) > .15)
Kt = cKDTree(D[cr]); rc = r[cr]
NA, NE = 97, 49
def raio_exato(Q):
    dd, i = Kt.query(Q, k=60); g = np.exp(-(dd / .055) ** 2) + 1e-9 / (1e-6 + dd ** 2) * 1e-3; return (g * rc[i]).sum(-1) / g.sum(-1)
A_, E_ = np.meshgrid(np.linspace(-180, 180, NA), np.linspace(-90, 90, NE)); TAB = raio_exato(dire(A_, E_).reshape(-1, 3)).reshape(NE, NA)
def raio(Q):
    a, b = ang(Q); x = (a + 180) / 360 * (NA - 1); y = (b + 90) / 180 * (NE - 1); i = np.clip(x.astype(int), 0, NA - 2); j = np.clip(y.astype(int), 0, NE - 2); u, v = x - i, y - j
    return (TAB[j, i] * (1 - u) + TAB[j, i + 1] * u) * (1 - v) + (TAB[j + 1, i] * (1 - u) + TAB[j + 1, i + 1] * u) * v
sup = lambda Q, h=0.: C + Q * (raio(Q) + h)[..., None]
# linha do cabelo: elevação mínima por azimute (0 = nuca, 180 = testa)
HL = PchipInterpolator([0, 14, 30, 46, 60, 70, 80, 92, 104, 112, 122, 138, 156, 170, 180], [-49, -48, -45, -38, -24, -9, 3, 5, -5, -6, 8, 24, 27, 30, 29])
def borda(Q): a, b = ang(Q); return b - HL(np.abs(a))           # graus acima da linha
frente = lambda Q: sm(96, 116, np.abs(ang(Q)[0]))                # 1 na testa e nas têmporas
DV = nz(V - C); m = sm(-1.2, 2.2, borda(DV)) * sm(-1.05, -.8, V[:, 1]) * ~ore; fr = frente(DV) * sm(40, 12, borda(DV))
co = np.stack([m, fr, np.zeros(len(V))], 1); out = empacota("bus", V, N, T); out["bus_c"] = np.round(np.clip(co, 0, 1) * 255).astype(np.uint8)
# ---------------------------------------------------------------- raízes (amostragem de Poisson aproximada na esfera)
def amostra(n, cond, passo):
    S = nz(rg.normal(size=(90000, 3))); S = S[cond(S)]; fica = []; t = passo
    while True:
        fica = []; tr = None; pts = []
        cel = {}
        for q in S:
            k = tuple((q / t).astype(int)); ok = True
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    for c in (-1, 0, 1):
                        for p in cel.get((k[0] + a, k[1] + b, k[2] + c), ()):
                            if ((p - q) ** 2).sum() < t * t: ok = False; break
                        if not ok: break
                    if not ok: break
                if not ok: break
            if ok: cel.setdefault(k, []).append(q); pts.append(q)
        if len(pts) >= n: return np.array(pts[:n])
        t *= .96
Rm = amostra(1150, lambda S: borda(S) > 1.5, .085)
ah = np.r_[np.linspace(-180, 180, 451)[:-1]]; Rb = dire(ah + rg.uniform(-.3, .3, len(ah)), HL(np.abs(ah)) + rg.uniform(.1, 2.0, len(ah)))
RA = np.concatenate([Rm, Rb]); n = len(RA); print("fios", n)
NP = 46; NS = 18  # pontos por fio; os NS primeiros ficam no couro
def slerp(a, b, t):
    c = np.clip((a * b).sum(-1), -1, 1); o = np.arccos(c); s = np.maximum(np.sin(o), 1e-6)
    return nz((np.sin((1 - t) * o) / s)[..., None] * a + (np.sin(t * o) / s)[..., None] * b)
def suaviza(L, k=1.0): Q = gaussian_filter1d(L, k, axis=1, mode="nearest"); Q[:, 0] = L[:, 0]; return Q
def reparte(L, m):
    """reamostra cada fio em m pontos com espaçamento igual"""
    s = np.concatenate([np.zeros((len(L), 1)), np.cumsum(np.linalg.norm(np.diff(L, axis=1), axis=2), 1)], 1); o = np.empty((len(L), m, 3))
    for i in range(len(L)): q = np.linspace(0, s[i, -1], m); o[i] = np.stack([np.interp(q, s[i], L[i, :, k]) for k in range(3)], 1)
    return o
u1, u2, u3 = rg.random((3, n)); dist = lambda a, b: np.arccos(np.clip((a * b).sum(-1), -1, 1))
# ---------------------------------------------------------------- (t) rabo de cavalo alto e apertado
EL = dire(0., 47.); pe = C + EL * (raio(EL[None])[0] + .10); ax = nz(np.array([0., .50, .86]))
lado = np.array([1., 0, 0]); cima = np.cross(ax, lado)
de = dist(RA, EL[None]); tan = nz(RA - (RA @ EL)[:, None] * EL); th = np.arctan2(tan @ cima, tan @ lado) + rg.normal(0, .12, n)  # entra no elástico pelo lado de onde vem
rho = .055 + .125 * np.sqrt(np.clip(.25 + .75 * de / de.max() * (.6 + .4 * u1), 0, 1))
t = np.linspace(0, 1, 16) ** .95; Lsc = []
fim = 1 - np.clip(.24 / de, .02, .6)
for k in t:
    q = slerp(RA, np.repeat(EL[None], n, 0), k * fim); da = dist(q, EL[None]); Lsc.append(sup(q, .014 + (.012 + .034 * u2) * sm(0, .35, k) + .055 * sm(1.0, .2, da) * (.4 + .6 * u3)))
Lsc = np.stack(Lsc, 1)
# mechas do rabo: 17 cachos que agrupam os fios
nc = 17; ca = np.arange(nc) * 2.39996; cr_ = np.sqrt((np.arange(nc) + .5) / nc); of = np.stack([np.cos(th), np.sin(th)], 1) * (rho / .18)[:, None]; cc = np.stack([np.cos(ca), np.sin(ca)], 1) * cr_[:, None] * .95; gi = ((of[:, None] - cc[None]) ** 2).sum(2).argmin(1)
eixo = CubicSpline([0, .10, .22, .38, .58, .80, 1.], np.array([pe, pe + ax * .17, pe + np.array([.05, .13, .46]), pe + np.array([.13, -.22, .74]), pe + np.array([.17, -.98, .80]), pe + np.array([.12, -1.95, .74]), pe + np.array([.02, -2.80, .66])]))
RHO = PchipInterpolator([0, .06, .2, .45, .75, 1.], [.95, 1.05, 1.75, 2.25, 1.75, .35])
def tubo(eixo, s, o2, tw):
    c = eixo(s); tg = nz(eixo(s, 1)); a = nz(np.cross(tg, np.cross(lado, tg)) if False else lado - (tg @ lado)[..., None] * tg); b = np.cross(tg, a); cs, sn = np.cos(tw), np.sin(tw)
    return c + ((o2[..., 0] * cs - o2[..., 1] * sn)[..., None] * a + (o2[..., 0] * sn + o2[..., 1] * cs)[..., None] * b)
comp = .84 + .16 * u2; tl = []
for k in np.linspace(0, 1, 40):
    s = k * comp; g = .72 * sm(.10, .55, s)[:, None]; o2 = (of * (1 - g) + (cc[gi] + (of - cc[gi]) * .55) * g) * .18 * RHO(s)[:, None]; o2 += (.045 * sm(.15, .8, s) * np.sin(s * 9 + gi * 1.7))[:, None] * np.array([1., .3]); tl.append(tubo(eixo, s, o2, .5 * s))
Tt = np.concatenate([Lsc, np.stack(tl, 1)], 1); Tt = suaviza(Tt, 1.0)
A = reparte(Tt[:, :18], NS + 1); B = reparte(Tt[:, 17:], NP - NS); PT = np.concatenate([A[:, :-1], B], 1)
# ---------------------------------------------------------------- corpo para colisão
corpo = V[:, 1] < -.55; Kc = cKDTree(V[corpo]); Vc, Nc = V[corpo], N[corpo]
def fora(p, h):
    dd, i = Kc.query(p); q = ((p - Vc[i]) * Nc[i]).sum(-1); f = (p[..., 1] < -.5) & (q < h) & (dd < .9); return np.where(f[..., None], p + Nc[i] * (h - q)[..., None], p)
def fora_cr(p, h):
    v = p - C; l = np.linalg.norm(v, axis=-1); q = v / l[..., None]; R_ = raio(q) + h; f = (l < R_) & (p[..., 1] > -.95); return np.where(f[..., None], C + q * R_[..., None], p)
# ---------------------------------------------------------------- (s) solto
az, el = ang(RA); sg = np.where(az >= 0, 1, -1); aa = np.abs(az)
at = sg * np.interp(aa, [0, 60, 100, 140, 180], [0, 42, 66, 80, 88]) + rg.normal(0, 3, n); et = np.minimum(-18 + rg.normal(0, 3, n), el - 6); al = dire(at, et)
L = []; topo = sm(20, 80, el)
for k in np.linspace(0, 1, 16): q = slerp(RA, al, k); L.append(sup(q, .02 + sm(0, .4, k) * (.05 + .10 * u2 + .05 * topo)))
p = L[-1].copy(); v = nz(L[-1] - L[-2]); cl = 26; gm = (np.round((at + 90) / 180 * cl) + np.round(u2 * 2) * 7).astype(int); ga = np.zeros((60, 3)); 
yf = -2.25 - .55 * rg.random(60)[gm] - .25 * u3; passo = (p[:, 1] - yf) / 34; xc = np.array([p[gm == k, 0].mean() if (gm == k).any() else 0 for k in range(60)])
for k in range(34):
    s = (k + 1) / 34; v = nz(v * .72 + np.array([0, -1., .0]) * .28); p = p + v * (passo / np.maximum(-v[:, 1], .55))[:, None]
    alvo = xc[gm] * (1 - .12 * s); p[:, 0] += (alvo - p[:, 0]) * .055 + .010 * np.sin(s * 8 + gm * 1.3); p[:, 2] += (.92 + .10 * u2 - p[:, 2]) * .05 + .008 * np.cos(s * 9 + gm * 2.1)
    q = fora_cr(fora(p, .05 + .17 * u2), .06 + .10 * u2); p = p + (q - p) * .8; L.append(p.copy())
Ls = suaviza(np.stack(L, 1), 1.3); PS = np.concatenate([reparte(Ls[:, :16], NS + 1)[:, :-1], reparte(Ls[:, 15:], NP - NS)], 1)
# ---------------------------------------------------------------- (b) trança frouxa
pn = np.array([0, -.62, .93]); dn = nz(pn - C); L = []; dn_ = np.repeat(dn[None], n, 0); f_ = 1 - np.clip(.30 / np.maximum(dist(RA, dn[None]), .05), .02, .7)
for k in np.linspace(0, 1, 16): q = slerp(RA, dn_, k * f_); L.append(sup(q, .02 + sm(0, .4, k) * (.05 + .09 * u2)))
def costas(y):  # superfície das costas em x = 0
    q = np.stack([np.zeros_like(y), y, np.full_like(y, 1.2)], -1); f = np.abs(V[:, 0]) < .06; f &= V[:, 2] > 0; o = np.argsort(V[f][:, 1]); return np.interp(y, V[f][o, 1], V[f][o, 2])
ys = np.linspace(-.62, -3.05, 8); eb = CubicSpline(np.linspace(0, 1, 8), np.stack([.05 * np.sin(np.linspace(0, 3, 8)), ys, np.maximum(gaussian_filter1d(costas(ys), 1.) + .24, .98)], 1))
gb = np.argsort(np.argsort(az)) * 3 // n; o3 = nz(rg.normal(size=(n, 2))) * np.sqrt(rg.random(n))[:, None]
AM = PchipInterpolator([0, .08, .3, .7, .86, .92, 1.], [.10, .16, .20, .17, .07, .10, .03]); GR = PchipInterpolator([0, .08, .3, .7, .86, .92, 1.], [.115, .125, .135, .115, .06, .13, .05]); cb = .97 + .03 * u1
for k in np.linspace(0, 1, 60):
    s = k * cb; f = s * 5.2 * 2 * np.pi / 1.0 * .86 + gb * 2 * np.pi / 3; tr = sm(.93, .86, s); o2 = np.stack([AM(s) * 1.25 * np.sin(f), AM(s) * .62 * np.sin(2 * f)], 1) * tr[:, None] + o3 * GR(s)[:, None] * np.array([1.05, .85]); L.append(tubo(eb, s, o2, 0 * s))
Lb = np.stack(L, 1); Lb[:, 13:19] = gaussian_filter1d(Lb, 1.6, axis=1)[:, 13:19]; Lb = suaviza(Lb, .6); PB = np.concatenate([reparte(Lb[:, :17], NS + 1)[:, :-1], reparte(Lb[:, 16:], NP - NS)], 1)
# grava em int16 (faixa +-4 dm)
q16 = lambda P: np.round(np.clip(P / 4, -1, 1) * 32767).astype(np.int16)
out["fT_p"], out["fS_p"], out["fB_p"] = q16(PT), q16(PS), q16(PB)
rf = frente(RA) * sm(34, 6, borda(RA)); out["fio_d"] = np.stack([rf, rg.random(n), de, sm(6, 0, borda(RA))], 1).astype(np.float32)  # frente, sorte, distância ao elástico, beira
out["raio_t"] = TAB.astype(np.float32)
h = np.linspace(58, 180, 130); out["hl_p"] = np.stack([sup(dire(s * h, HL(h) + .4), .012) for s in (1, -1)]).astype(np.float32)
# linhas de tensão: da linha do cabelo ao elástico, pousadas por cima dos fios
az_t = [12, 34, 56, 76, 98, 120, 142, 164]; Tn = []
for s in (1, -1):
    for a in az_t:
        q0 = dire(s * a, HL(a) + 1.5)[None]; dd = dist(q0, EL[None])[0]; f = 1 - .235 / dd; Tn.append(np.concatenate([sup(slerp(q0, EL[None], k * f), .055 + .075 * sm(1.0, .2, (1 - k * f) * dd)) for k in np.linspace(0, 1, 40)]))
out["ten_p"] = np.array(Tn, np.float32); out["ela_p"] = np.stack([pe, ax, eb(.86 * .985), nz(eb(.87) - eb(.84))]).astype(np.float32); out["eixo_p"] = eixo(np.linspace(0, 1, 60)).astype(np.float32)
salva(str(R / "public/cabelo-preso/formas.bin"), out); print({k: a.shape for k, a in out.items()}, "elástico", pe, ax)
