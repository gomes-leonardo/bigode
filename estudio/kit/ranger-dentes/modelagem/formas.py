"""Kit "ranger-dentes": molares anatômicos (coroa com cúspides e sulcos, raízes), corte do molar (esmalte, dentina, polpa), gengivas,
dente lascado + lasca, mandíbula com arcadas, osso da articulação, masseter, cabeça de vidro e placas de bruxismo. Tudo por SDF.
Grava public/ranger-dentes/formas.bin. uso: python3 kit/ranger-dentes/modelagem/formas.py [nomes...]
Molar: 1 unidade = 5 mm; colo em y=0, cúspides em y~1,84, raízes até y~-3. Mandíbula: x para a frente, z lateral, 1 unidade = ~2 cm."""
import sys, struct, json, importlib.util
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
from base import *
_s = importlib.util.spec_from_file_location("arcada", R / "kit/pasta-de-dente/modelagem/formas.py"); ARC = importlib.util.module_from_spec(_s); _s.loader.exec_module(ARC)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ga(x, s): return np.exp(-(x / s) ** 2)
def V3(x, y, z): return np.stack([x, y, z], -1)

# ------------------------------------------------------------------ molar
CUS = [(-.47, .46, .40, .43), (.45, .48, .36, .41), (-.45, -.47, .42, .42), (.47, -.45, .35, .43)]
def topo(x, z):
    h = 0.
    for cx, cz, a, r in CUS: h = h + (a * np.exp(-(((x - cx) ** 2 + (z - cz) ** 2) / r ** 2) ** .85)) ** 3.
    h = h ** (1 / 3.); w = .05 * np.sin(z * 5.) + .03 * np.sin(z * 11 + 1); w2 = .06 * np.sin(x * 4.2 + .5)
    f = .11 * ga(z - w2, .075) * ga(x, .82) + .10 * ga(x - w, .070) * ga(z, .95) + .035 * ga(np.abs(x) - .62 - .3 * np.abs(z), .05) * ga(z, .4)
    return 1.44 + h - f
def coroa(P, o=0.):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; t = np.clip(y / 1.6, -.3, 1.15)
    lar = .80 + .22 * np.maximum(0, np.sin(np.pi * np.clip(t * .86 + .06, 0, 1))) ** .9 - .05 * sm(.8, 1.1, t) - .09 * sm(.30, -.12, y); hx = lar - o; hz = lar * .99 - o
    sul = .055 * ga(x + .02, .10) * sm(.55, 1.3, y) + .02 * ga(x, .3) * sm(.2, .9, y)
    k = (np.abs(x / hx) ** 3.1 + np.abs(z / (hz - sul)) ** 3.1 + 1e-9) ** (1 / 3.1); lado = (k - 1) * hx * .92
    d = smax(lado, (y - topo(x, z) + o * 1.05) * .80, .17); return smax(d, -y - .30, .2)
def curva(P, pts):   # tubo de raio variável por pontos (x, y, z, r) reamostrados numa curva suave
    from scipy.interpolate import CubicSpline
    pts = np.array(pts); f = CubicSpline(np.linspace(0, 1, len(pts)), pts)(np.linspace(0, 1, 44)); d = np.float32(9.)
    for a, b in zip(f[:-1], f[1:]): d = np.minimum(d, caps(P, a[:3], b[:3], a[3], b[3]))
    return d
def raizes(P, l3=False):
    d = np.float32(9.); Q = P * v(1, 1, .72)
    for l, a, b, c in ((-1, .40, .56, .30), (1, .42, .62, .52)):
        d = np.minimum(d, curva(Q, [(l * a, -.02, 0, .44), (l * (a + .10), -.75, -.01, .385), (l * b, -1.45, -.03, .32), (l * (b + c) / 2 * 1.04, -2.2, -.06, .215), (l * c, -2.95, -.10, .075)]))
    return smin(d, elips(P, (0, -.02, 0), (.80, .52, .78)), .24)
def molar(P): return smin(coroa(P), raizes(P), .10)
def cor_molar(V):   # r = esmalte (1) / raiz (0); g = sulcos
    e = sm(-.05, .06, V[:, 1] - .05 * np.cos(V[:, 0] * 3.2)); s = np.clip((topo(V[:, 0], V[:, 2]) + .0 - 1.44) / .3, 0, 1); return V3(e, s, 0 * e)
def m_molar():
    V, N, F = malha(molar, (-1.2, -3.2, -1.2), (1.2, 2.05, 1.2), .0225); return empacota("mol", V, N, F, cor_molar(V))
# lasca: quina de cima da frente à direita; a fratura é concoidal
_LC = (1.08, 1.66, .90)
def corta(P): return elips(P, _LC, (.74, .66, .76)) + .030 * ruido_s(P, 4.) + .012 * np.sin(np.linalg.norm(P - v(*_LC), axis=-1) * 60)
def m_lascado():
    f = lambda P: smax(molar(P), -corta(P), .015); V, N, F = malha(f, (-1.2, -3.2, -1.2), (1.2, 2.05, 1.2), .0225); c = cor_molar(V); c[:, 2] = np.abs(corta(V)) < .035; d = empacota("mlc", V, N, F, c)
    f = lambda P: smax(coroa(P), corta(P) + .010, .02); V, N, F = malha(f, (.2, .85, .05), (1.25, 2.05, 1.2), .014); c = cor_molar(V); c[:, 2] = np.abs(corta(V) + .010) < .02; d.update(empacota("las", V, N, F, c)); return d
# ------------------------------------------------------------------ fileiras do gancho: gengiva e placa (coroas para cima)
FIL = [(i * 2.03, -.075 * i * i, -.075 * i) for i in range(-3, 4)]
def naF(P, i): x, z, a = FIL[i]; c, s = np.cos(a), np.sin(a); q = P - v(x, 0, z); return V3(q[..., 0] * c - q[..., 2] * s, q[..., 1], q[..., 0] * s + q[..., 2] * c)
def arcoz(x): return -.075 * (x / 2.03) ** 2
def gengiva(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; w = z - arcoz(x); u = (x / 2.03 + .5) % 1 - .5; a = np.abs(u) * 2
    mar = .16 + .46 * a ** 2.6; bo = np.cos(u * 2 * np.pi)          # papila sobe entre os dentes; saliência sobre a raiz
    fr = 1.10 + .10 * bo * sm(.3, -.8, y) + .16 * sm(.1, -1.6, y) - .05 * sm(-1.6, -3.5, y); fr = fr + .022 * ruido_s(P, 1.7)
    d = smax(np.abs(w) - fr, y - mar - .10 * ga(np.abs(w) - 1.0, .3), .20); return smax(d, -6. - y, .3)
def m_gengiva(): return empacota("ghe", *malha(gengiva, (-6.9, -6.3, -2.1), (6.9, .95, 1.55), .046))
def placa_h(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; w = z - arcoz(x); d = np.float32(9.)
    for i in range(len(FIL)): d = smin(d, coroa(naF(P, i)), .22)
    d = d - .13; d = smin(d, caixa(V3(x, y, w), (0, 1.80, 0), (6.4, .36, 1.02), .14), .10); d = smax(d, .72 + .06 * np.cos(x * 2 * np.pi / 2.03) - y, .07); d = smax(d, w - .97, .05); return smax(d, np.abs(x) - 6.3, .2)
def m_placa(): return empacota("plh", *malha(placa_h, (-6.6, .4, -2.2), (6.6, 2.4, 1.2), .036))
# ------------------------------------------------------------------ corte do molar por um plano que passa nas cúspides
ZC = .46
def dl(P): return P + v(0, 0, ZC)
def esp_(y): return .035 + .255 * sm(-.02, .95, y)
def den_(P): return smin(coroa(P, 0.) + esp_(P[..., 1]), raizes(P), .06)
def polpa(P):
    d = smin(elips(P, (0, .42, .3), (.42, .30, .50)), caps(V3(np.abs(P[..., 0]), P[..., 1], P[..., 2]), (.28, .55, .35), (.42, 1.02, .42), .14, .045), .18)
    for l, b, c in ((-1, .56, .31), (1, .62, .53)): d = smin(d, curva(P, [(l * .32, .25, .36, .15), (l * (b - .06), -.75, .35, .125), (l * b, -1.45, .33, .10), (l * (b + c) / 2 * 1.04, -2.2, .25, .065), (l * c, -2.80, .16, .03)]), .12)
    return d
def m_corte():
    d = {}; lo, hi = (-1.25, -3.2, -1.65), (1.25, 2.05, .10)
    esm = lambda P: smax(smax(smax(coroa(dl(P)), -(coroa(dl(P)) + esp_(P[..., 1])), .015), .0 - P[..., 1] - .05 * np.cos(P[..., 0] * 3), .05), P[..., 2], .025)
    V, N, F = malha(esm, lo, hi, .0205); Q = dl(V); d.update(empacota("esm", V, N, F, V3(np.clip(1 - np.abs(coroa(Q)) / .05, 0, 1), V[:, 2] > -.03, 0 * V[:, 0])))
    V, N, F = malha(lambda P: smax(smax(den_(dl(P)), -polpa(dl(P)), .02), P[..., 2] + .015, .025), lo, hi, .0215); d.update(empacota("dtn", V, N, F, V3(V[:, 2] > -.06, np.clip(np.abs(polpa(dl(V))) / .3, 0, 1), 0 * V[:, 0])))
    d.update(empacota("pol", *malha(lambda P: smax(polpa(dl(P)) - .006, P[..., 2] + .085, .04), lo, hi, .021)))
    def ge(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; a = np.abs(x); mv = np.abs((a + 1.05) % 2.1 - 1.05); tp = .12 - .30 * sm(1.0, 2.2, a) + .20 * ga(a - 1.12, .22) + .03 * ruido_s(P, 1.6)
        b = smax(smax(a - 6., y - tp, .22), -6.5 - y, .25); b = smax(smax(b, z + .05, .06), -2.2 - z, .3); return smax(b, -(np.minimum(den_(dl(P)), coroa(dl(P))) - .035), .05)
    V, N, F = malha(ge, (-6.2, -6.7, -2.4), (6.2, .6, .1), .055); d.update(empacota("gco", V, N, F, V3(np.clip(np.minimum(den_(dl(V)), 1.), 0, 1), 0 * V[:, 0], 0 * V[:, 0])))
    # contorno do esmalte original no plano do corte (pontilhado)
    from skimage.measure import find_contours
    xs = np.linspace(-1.25, 1.25, 500); ys = np.linspace(-.1, 2.1, 440); X, Y = np.meshgrid(xs, ys, indexing="ij"); C = coroa(V3(X, Y, np.full_like(X, ZC)).astype(np.float32)); c = max(find_contours(C, 0.035), key=len); c = np.c_[np.interp(c[:, 0], range(500), xs), np.interp(c[:, 1], range(440), ys)]; c = c[c[:, 1] > .35]
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; s = np.linspace(0, L[-1], 64); d["orl_a"] = np.c_[np.interp(s, L, c[:, 0]), np.interp(s, L, c[:, 1])].astype(np.float32); return d
# ------------------------------------------------------------------ gengiva translúcida dos três dentes (S06)
def m_gen3():
    def g(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; u = (x / 2.14 + .5) % 1 - .5; a = np.abs(u) * 2; mar = .10 + .42 * a ** 2.4
        return smax(smax(smax(np.abs(z) - 1.20 - .10 * np.cos(u * 2 * np.pi), y - mar, .22), -3.75 - y, .5), np.abs(x) - 3.35, .55)
    return empacota("gt3", *malha(g, (-3.6, -4.1, -1.6), (3.6, .85, 1.6), .045))
# ------------------------------------------------------------------ mandíbula, arcadas, osso da articulação, masseter, cabeça
from scipy.spatial import cKDTree
_t = np.linspace(0, 1.75, 4000); _C = np.stack([.05 + 2.55 * np.cos(_t) ** 1.0, 1.42 * np.sin(np.clip(_t, 0, np.pi / 2)) ** .82 + .12 * np.clip(_t - 1.2, 0, 1)], 1); _S = np.r_[0, np.cumsum(np.linalg.norm(np.diff(_C, axis=0), axis=1))]
_T = np.gradient(_C, axis=0); _T /= np.linalg.norm(_T, axis=1, keepdims=True); _NO = np.stack([_T[:, 1], -_T[:, 0]], 1); _KD = cKDTree(_C)
LD = [.34, .33, .40, .37, .39, .60, .60]
def arc2(P):
    q = V3(P[..., 0], np.abs(P[..., 2]), 0 * P[..., 0])[..., :2].reshape(-1, 2); _, i = _KD.query(q); e = q - _C[i]
    return (_S[i] + (e * _T[i]).sum(1)).reshape(P.shape[:-1]), (e * _NO[i]).sum(1).reshape(P.shape[:-1])
def dts(P, y0, sg):   # dentes com colo em y0, coroa no sentido sg
    s, w = arc2(P); t = (P[..., 1] - y0) * sg; r = np.full(s.shape, 9., np.float32); p = .01
    for i, L in enumerate(LD):
        u = s - p - L / 2; p += L + .012; H = [.52, .50, .58, .46, .44, .40, .39][i]; mo = i >= 3
        e = np.interp(np.clip(t / H, 0, 1), [0, 1], [.15, .055]) if not mo else (.17 if i < 5 else .25) * (.92 + .12 * np.sin(np.pi * np.clip(t / H, 0, 1)))
        hw = L / 2 * (.80 + .20 * sm(0, .55 * H, t)); tp = H - (.10 * (np.abs(u) / (L / 2)) ** 2 if i in (2, 3, 4) else 0) + (.045 * np.cos(u / L * 4 * np.pi) * -1 - .06 * ga(w, .06) if i >= 5 else 0)
        k = (np.abs(u / hw) ** 3.2 + np.abs((w - .01) / e) ** 2.7 + 1e-9) ** (1 / 3.); r = np.minimum(r, smax(smax((k - 1) * np.minimum(hw, e) * .9, (t - tp) * .8, .06), -.35 - t, .1))
    return r
YI, YS = -.46, .56   # colo dos dentes de baixo e de cima; as pontas se encontram em y~0,03
def az(P): return V3(P[..., 0], P[..., 1], np.abs(P[..., 2]))
def mand(P):
    Q = az(P); s, w = arc2(P); y = P[..., 1]
    q = np.maximum(np.abs(V3(w * 1.0 + .02, (y + 1.02) * .66, 0 * w)) - v(.05, .19, 0), 0); alt = .245 + .05 * sm(1.6, .2, s) + .035 * sm(2.6, 3.2, s)
    corpo = np.linalg.norm(q[..., :2], axis=-1) - alt; corpo = smax(corpo, s - 3.55, .3)
    queixo = elips(P, (2.42, -1.42, 0), (.42, .30, .62)); corpo = smin(corpo, queixo, .25)
    K = V3(Q[..., 0], Q[..., 1], (Q[..., 2] - 1.62 - .05 * Q[..., 1]) * 1.9)   # ramo: placa larga e fina
    ramo = smin(caps(K, (-.62, -.98, 0), (-.95, .35, 0), .52, .50), caps(K, (-.95, .30, 0), (-1.50, 1.42, 0), .46, .20), .25); ramo = smin(ramo, caps(K, (-.70, .25, 0), (-.28, 1.52, 0), .42, .09), .22); ramo = smin(ramo, caps(K, (.35, -.95, -.35), (-.6, -.85, 0), .42, .52), .3)
    cond = smin(elips(Q, (-1.62, 1.80, 1.72), (.235, .20, .40)), caps(Q, (-1.60, 1.70, 1.70), (-1.45, 1.25, 1.67), .15, .19), .10)
    d = smin(smin(corpo, ramo, .22), cond, .08); d = smin(d, smax(np.abs(w) - .20 - .03 * np.cos(s * 14), np.maximum(np.maximum(y - YI + .02, -1.1 - y), s - 3.12), .08), .16); return d + .012 * ruido_s(P, 2.6)
def osso_s(P):
    Q = az(P); s, w = arc2(P); y = P[..., 1]
    alv = smax(smax(np.abs(w + .06 * (y - .5)) - .24 - .03 * np.cos(s * 14), np.maximum(YS - y + .03, y - 1.30), .10), s - 3.18, .2)
    mx = smin(alv, elips(Q, (1.55, 1.35, .62), (.85, .62, .62)), .30); mx = smin(mx, elips(Q, (1.30, 1.62, 1.35), (.52, .40, .36)), .25)        # maxila e malar
    arcz = smin(caps(Q, (1.05, 1.66, 1.62), (.10, 1.80, 1.98), .20, .13), caps(Q, (.10, 1.80, 1.98), (-1.05, 2.12, 1.98), .13, .15), .08)      # arco zigomático
    K = V3(Q[..., 0], Q[..., 1], (Q[..., 2] - 1.72) * 1.35); tem = smin(elips(K, (-1.60, 2.42, 0), (.92, .46, .60)), elips(K, (-1.05, 2.15, .02), (.26, .28, .40)), .16)
    tem = smin(tem, elips(K, (-2.15, 1.95, .05), (.26, .62, .34)), .20)                                                                         # processo mastoide
    fossa = elips(Q, (-1.60, 1.84, 1.72), (.36, .34, .56)); tem = smax(tem, -fossa, .07); return smin(mx, smin(arcz, tem, .16), .12) + .012 * ruido_s(P, 2.4)
def masseter(P):
    Q = P; a, b = v(.38, 1.62, 2.02), v(-.66, -.98, 1.90); ab = b - a; L = np.linalg.norm(ab); e = ab / L; lat = v(-e[1], e[0], 0) * -1
    r = Q - a; t = (r @ e) / L; u = r @ lat; w = r[..., 2] - (ab[2] / L) * (r @ e); tt = np.clip(t, 0, 1); lg = .37 + .27 * np.sin(np.pi * np.clip(tt * .9 + .05, 0, 1)); gr = .13 + .20 * np.maximum(0, np.sin(np.pi * np.clip(tt * .96 + .02, 0, 1))) ** .8
    k = (np.abs(u / lg) ** 2.6 + np.abs((w - .08) / gr) ** 2.2 + 1e-9) ** (1 / 2.3); d = (k - 1) * gr * .85; d = smax(d, np.abs(t - .5) * L - .5 * L, .30)
    return d + .020 * np.cos(u * 17 + .8 * np.sin(t * 5)) * np.sin(np.pi * tt)
def temporal(P):
    r = V3(P[..., 0] + .30, P[..., 1] - 1.55, P[..., 2]); R_ = np.linalg.norm(r[..., :2], axis=-1); a = np.arctan2(r[..., 0] + .25 * r[..., 1], r[..., 1]); lg = .95; k = np.sqrt((a / lg) ** 2 + 1e-9)
    casc = np.sqrt(((P[..., 0] + .75) / 3.3) ** 2 + ((P[..., 1] - 2.9) / 2.75) ** 2 + (P[..., 2] / 2.12) ** 2); w = (casc - 1) * 2.1
    gr = .17 * np.sqrt(np.clip(1 - (R_ / 2.35) ** 4, 0, 1)) + .02; d = smax(np.abs(w) - gr, np.maximum((k - 1) * np.maximum(R_, .2) * .9, R_ - 2.35), .12); d = smax(d, -P[..., 2], .05); return smax(d, .02 - r[..., 1], .1) + .014 * np.cos(a * 24)
def cabeca(P):
    Q = az(P); d = smin(elips(P, (-.65, 3.15, 0), (3.35, 2.75, 2.45)), elips(P, (1.00, 1.0, 0), (2.10, 2.75, 1.95)), .9); d = smin(d, elips(P, (1.75, -.85, 0), (1.55, 1.30, 1.40)), .7); d = smin(d, elips(P, (2.55, -1.55, 0), (.62, .55, .75)), .5); d = smin(d, elips(Q, (-.4, -.35, 1.2), (1.6, 1.3, .95)), .7)
    d = smin(d, caps(P, (2.80, 2.45, 0), (3.42, 1.42, 0), .20, .33), .40); d = smin(d, elips(Q, (3.05, 1.28, .24), (.32, .22, .22)), .15); d = smin(d, elips(P, (2.98, .32, 0), (.36, .17, .58)), .20); d = smin(d, elips(P, (2.93, -.12, 0), (.36, .18, .52)), .18); d = smin(d, elips(Q, (2.10, 2.95, .75), (.62, .32, .7)), .5)
    d = smin(d, caps(P, (-1.1, .2, 0), (-1.9, -7.5, 0), 1.75, 1.95), .9); r = np.linalg.norm(V3((P[..., 0] + 2.15 + .2 * (P[..., 1] - 2)) / .62, (P[..., 1] - 2.0) / 1.0, 0 * P[..., 0]), axis=-1)
    ore = np.sqrt(((r - 1) * .6) ** 2 + (Q[..., 2] - 2.42 - .12 * r) ** 2) - .14; return smin(d, ore, .14)
def m_mand():
    d = {}; a = malha(mand, (-2.1, -2.0, -2.4), (3.1, 2.2, 2.4), .036); d.update(empacota("man", *a)); d.update(empacota("dti", *malha(lambda P: dts(P, YI, 1), (-.8, -.95, -1.9), (3.0, .22, 1.9), .021))); return d
def m_osso(): d = empacota("oss", *malha(osso_s, (-2.7, .3, -2.4), (3.0, 3.1, 2.4), .036)); d.update(empacota("dts", *malha(lambda P: dts(P, YS, -1), (-.8, -.12, -1.9), (3.0, 1.05, 1.9), .021))); return d
def m_musc():
    f = lambda P: masseter(P)
    def cr(V): a, b = v(.38, 1.62, 2.02), v(-.66, -.98, 1.90); e = b - a; t = np.clip(((V - a) @ e) / (e @ e), 0, 1); return V3(t, 0 * t, 0 * t)
    V, N, F = malha(f, (-1.8, -1.3, 1.5), (1.4, 2.0, 2.6), .026); d = empacota("mas", V, N, F, cr(V)); V, N, F = malha(temporal, (-3.4, 1.4, .6), (2.4, 4.4, 2.6), .034); d.update(empacota("tem", V, N, F, V3(np.clip(np.hypot(V[:, 0] + .3, V[:, 1] - 1.55) / 2.35, 0, 1), 0 * V[:, 0], 0 * V[:, 0]))); return d
def m_cab(): return empacota("cab", *malha(cabeca, (-4.6, -6.6, -3.2), (4.2, 6.2, 3.2), .085))
# ------------------------------------------------------------------ arcada inteira e a placa (S08)
def dentesS(P):
    s, y, w = ARC.arco(P); r = np.full(s.shape, 9., np.float32)
    for p, d in zip(ARC.POS, ARC.D):
        for l in (-1, 1): r = smin(r, ARC.dente((s - l * p) * l, y, w, d), .10)
    return r
def placa_a(P):
    s, y, w = ARC.arco(P); d = dentesS(P) - .075; esc = sm(1.6, 2.6, np.abs(s)); d = smin(d, smax(smax(np.abs(w - .02) - .19 - .17 * esc, np.abs(y + .98) - .11, .10), np.abs(s) - 4.75, .15), .16); bo = -.40 + .020 * np.cos(np.abs(s) * 7.4); return smax(smax(d, y - bo, .05), np.abs(s) - 4.95, .1)
def m_placa_a(): return empacota("pla", *malha(placa_a, (-3.95, -1.35, -5.0), (3.95, -.1, .75), .030))
def m_arc(): d = empacota("arc", *malha(ARC.dentes, (-3.75, -1.3, -4.9), (3.75, .45, .6), .026)); d.update(empacota("agn", *malha(ARC.gengiva, (-3.95, -.55, -4.9), (3.95, 1.75, .75), .036))); return d
def le(p):
    b = Path(p).read_bytes(); n = struct.unpack("<I", b[:4])[0]; c = json.loads(b[4:4 + n]); return {k: np.frombuffer(b, x["t"], int(np.prod(x["s"])), 4 + n + x["o"]).reshape(x["s"]) for k, x in c.items()}
TUDO = dict(molar=m_molar, lascado=m_lascado, gengiva=m_gengiva, placa=m_placa, corte=m_corte, gen3=m_gen3, mand=m_mand, osso=m_osso, musc=m_musc, cab=m_cab, placa_a=m_placa_a, arc=m_arc)
if __name__ == "__main__":
    S = R / "public/ranger-dentes/formas.bin"; S.parent.mkdir(parents=True, exist_ok=True); so = [a for a in sys.argv[1:] if a in TUDO]; d = le(S) if so and S.exists() else {}
    cer = [a for a in sys.argv[1:] if a.endswith(".bin")]
    if cer: d.update({k: a for k, a in le(cer[0]).items() if k.startswith("cer_")})   # cérebro do kit braço (public/arrepiado/formas.bin)
    with ProcessPoolExecutor(4) as ex:
        for f in [ex.submit(TUDO[k]) for k in (so or TUDO)]: d.update(f.result())
    salva(str(S), d); print({k: a.shape[0] for k, a in d.items() if k.endswith("_i")})
