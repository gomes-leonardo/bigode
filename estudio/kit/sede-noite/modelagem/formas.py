"""Kit "sede-noite": cabeça escultural lisa em corte (sem olhos nem expressão, boca aberta), língua, arcadas com gengiva, glândula
salivar em lóbulos, nariz-ícone com vias entupidas e o cérebro (vindo do kit braço). Tudo por SDF.
Grava public/sede-noite/formas.bin. uso: python3 kit/sede-noite/modelagem/formas.py
1 unidade = 1 cm; X = frente do rosto (direita da tela), Y = para cima, Z = para a câmera; o corte é o plano Z = 0."""
import sys, json, struct
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
from base import *
from scipy.interpolate import CubicSpline
from scipy.ndimage import distance_transform_edt, zoom
from skimage.draw import polygon2mask
from concurrent.futures import ProcessPoolExecutor
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def V3(x, y, z): return np.stack(np.broadcast_arrays(x, y, z), -1)

# ------------------------------------------------------------------ contornos no plano do corte (curva fechada -> campo de distância 2D)
X0, Y0, X1, Y1, H2 = -16., -20., 9., 21., .025
class Forma:
    def __init__(s, pts, lisa=0.):
        p = np.array(pts, float); p = np.r_[p, p[:1]]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1) ** .5)]; c = CubicSpline(L, p, bc_type="periodic")(np.linspace(0, L[-1], 1600))
        m = polygon2mask((int((X1 - X0) / H2), int((Y1 - Y0) / H2)), (c - [X0, Y0]) / H2); d = distance_transform_edt(~m) - distance_transform_edt(m); s.g = (d * H2).astype(np.float32)
        if lisa:
            from scipy.ndimage import gaussian_filter; s.g = gaussian_filter(s.g, lisa / H2)
    def __call__(s, x, y):
        sh = np.shape(x); q = [np.clip((np.ravel(x) - X0) / H2 - .5, 0, s.g.shape[0] - 1.01), np.clip((np.ravel(y) - Y0) / H2 - .5, 0, s.g.shape[1] - 1.01)]
        return map_coordinates(s.g, q, order=1).reshape(sh)
CABECA = Forma([(4.55, 12.), (4.3, 10.2), (3.85, 8.7), (4.35, 7.2), (5.35, 5.55), (6.15, 4.45), (5.85, 3.62), (4.85, 3.2), (4.70, 2.4), (5.10, 1.55), (4.95, .85), (4.75, -.1), (4.75, -1.1), (4.90, -1.85), (4.35, -2.75), (4.55, -4.0), (3.9, -5.2), (2.2, -5.9), (-.5, -6.5), (-2.1, -7.7), (-2.6, -10.), (-2.5, -13.), (-2.4, -19.), (-10.6, -19.), (-10.3, -12.), (-9.7, -7.), (-9.7, -3.), (-10.9, 1.), (-12.6, 5.), (-13.2, 9.), (-12., 13.5), (-8.7, 17.2), (-4., 18.6), (.5, 17.7), (3.3, 15.2)], .06)
BOCA = Forma([(7.6, 1.35), (5.6, .85), (4.7, .72), (4.2, 1.0), (3.6, 1.55), (2.7, 1.8), (1.6, 2.4), (0., 2.8), (-1.8, 2.8), (-3.3, 2.35), (-4.6, 1.45), (-5.3, .35), (-5.75, -.55), (-6.6, -.6), (-6.4, -3.), (-5.6, -4.6), (-4.2, -4.4), (-2., -3.9), (1., -3.2), (2.8, -2.6), (3.6, -1.95), (4.2, -1.45), (4.7, -1.2), (5.6, -1.25), (7.6, -1.75)], .05)
NASAL = Forma([(5.25, 2.6), (5.35, 3.6), (4.9, 4.45), (3.9, 5.5), (2.5, 6.9), (.5, 7.6), (-2., 7.45), (-4.4, 6.4), (-6., 4.9), (-6.3, 3.4), (-5.5, 3.5), (-4.4, 3.8), (-2., 3.9), (1., 3.8), (3.0, 3.75), (3.9, 3.6), (4.3, 3.1), (4.4, 2.5)], .05)
FARINGE = Forma([(-5.3, 5.2), (-5.5, 3.2), (-5.75, 1.2), (-5.7, -.6), (-5.5, -3.), (-4.7, -5.6), (-4.1, -8.), (-4.0, -12), (-4., -19.5), (-5.6, -19.5), (-5.6, -12), (-5.8, -8), (-6.6, -5.), (-7.2, -2.5), (-7.4, .2), (-7.2, 2.6), (-6.6, 4.6)], .05)
CRANIO = Forma([(3.1, 11.8), (2.8, 9.9), (.6, 9.1), (-2.6, 8.8), (-4.4, 7.6), (-6.2, 7.1), (-8.4, 5.2), (-10.8, 6.), (-11.9, 9.), (-10.8, 13.), (-8., 16.), (-4., 17.3), (0., 16.4), (2.3, 14.3)], .05)
LINGUA = Forma([(3.15, -1.55), (2.75, -.98), (1.9, -.52), (.6, -.12), (-1., .18), (-2.8, .05), (-4.3, -.7), (-5.05, -2.), (-5.1, -3.5), (-4.3, -4.7), (-2., -4.35), (.8, -3.55), (2.2, -2.75), (2.9, -2.1)], .05)
def infla(d2, z, T, W): k = np.sqrt(np.maximum(1 + d2 / T, 0) ** 2 + (z / W) ** 2); return (k - 1) * T
def boca3(x, y, z): return np.minimum(infla(BOCA(x, y), z, 1.15, 3.35), infla(FARINGE(x, y), z, .85, 1.5))
def nasal3(x, y, z):
    d = infla(NASAL(x, y), z, 1.0, 1.55)
    for yc, r in ((6.35, .40), (5.45, .46), (4.55, .42)):     # três conchas suaves
        q = np.sqrt(((x + .9) / 3.6) ** 2 + ((y - yc - .10 * np.sin(x * .8)) / r) ** 2 + ((z + 1.55) / .95) ** 2); d = smax(d, -(q - 1) * r * .8, .22)
    return d
def fora(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; W = 5.3 + 2.2 * sm(-7., 1., y) - 1.2 * sm(3., 6.5, x); return infla(CABECA(x, y), z, 5.6, W)
def cabeca(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = fora(P); d = smax(d, -boca3(x, y, z), .16); d = smax(d, -nasal3(x, y, z), .12); d = smax(d, -infla(CRANIO(x, y), z, 4.2, 6.1), .12); return smax(d, z, .07)
def malha_faixa(fn, lo, hi, h, r=4):
    """marching cubes com o campo exato só na faixa perto da superfície"""
    lo = np.asarray(lo, float); nc = np.ceil((np.asarray(hi) - lo) / (h * r)).astype(int) + 1; n = (nc - 1) * r + 1; H = h * r
    ac = [np.float32(lo[i] + H * np.arange(nc[i])) for i in range(3)]; vol = fn(np.stack(np.meshgrid(*ac, indexing="ij"), -1))
    for e in range(3):
        i = np.arange(n[e]) / r; a = np.minimum(i.astype(int), nc[e] - 2); t = (i - a).astype(np.float32); sh = [1, 1, 1]; sh[e] = -1; vol = np.take(vol, a, e) * (1 - t.reshape(sh)) + np.take(vol, a + 1, e) * t.reshape(sh)
    vol = vol.astype(np.float32); I = np.argwhere(np.abs(vol) < H * 1.6)
    vol[tuple(I.T)] = np.concatenate([fn((lo + h * I[k:k + 300000]).astype(np.float32)) for k in range(0, len(I), 300000)])
    V, F, _, _ = marching_cubes(vol, 0.0, spacing=(h, h, h)); V = (V + lo).astype(np.float32); N = normais(fn, V, h * .6)
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; g = np.cross(b - a, c - a)
    if (g * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    F = F[np.linalg.norm(g, axis=1) > 1e-12]; print("malha", V.shape, flush=True); return V, N, F.astype(np.uint32)
def m_cabeca():
    V, N, F = malha_faixa(cabeca, (-13.8, -15.6, -8.0), (6.9, 19.2, .12), .085); d = empacota("cab", V, N, F); x, y, z = V.T
    d["cab_d"] = np.stack([-CABECA(x, y), np.minimum(BOCA(x, y), FARINGE(x, y)), NASAL(x, y), CRANIO(x, y)], 1).astype(np.float32); return d
def lingua(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = infla(LINGUA(x, y), z, 1.25, 2.25 - .5 * sm(1.0, 3.2, x)); return smax(d, z, .10)
def m_lingua():
    V, N, F = malha_faixa(lingua, (-5.4, -5.1, -2.6), (3.5, .55, .12), .045); d = empacota("lin", V, N, F); d["lin_d"] = -LINGUA(V[:, 0], V[:, 1]).astype(np.float32); return d

# ------------------------------------------------------------------ arcadas: dentes lisos e gengiva em festões, ao longo de meia elipse
AR = dict(s=(-.85, 4.62, 2.72), i=(-.95, 4.42, 2.52))                # centro x, semieixo x, semieixo z
LARG = dict(s=[.90, .72, .80, .74, .72, 1.02, 1.0], i=[.60, .62, .72, .74, .74, 1.08, 1.04])
def arco(q):
    cx, a, b = AR[q]; t = np.linspace(0, 1.75, 3000); c = np.c_[cx + a * np.cos(t), b * np.sin(t)]; return c, np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
def dentes(q):
    c, s = arco(q); o = 0.; L = []
    for k, w in enumerate(LARG[q]):
        m = o + w / 2; p = [np.interp(m, s, c[:, i]) for i in (0, 1)]; a = [np.interp(m - .05, s, c[:, i]) for i in (0, 1)]; b = [np.interp(m + .05, s, c[:, i]) for i in (0, 1)]; t = np.array([b[0] - a[0], b[1] - a[1]]); t /= np.linalg.norm(t); L.append((p, t, w, k)); o += w
    return L
def dente(u, v, w, W, k, q):
    """u = ao longo do arco, v = do colo (0) à borda, w = para fora; coroa lisa com faces macias"""
    H = [1.12, .98, 1.14, .98, .92, .84, .80][k] * (1. if q == "s" else .94); t = np.clip(v / H, -.5, 1.1); mol = sm(2.5, 4.5, k)
    a = W * .5 * (.80 + .185 * np.sin(np.clip(t * .95 + .08, 0, 1) * np.pi * .62) - .05 * sm(.75, 1.05, t) * (1 - mol)); b = (.34 * (1 - mol) + .50 * mol) * (1 - (.62 * (1 - mol) + .10 * mol) * np.clip(t, 0, 1) ** 1.4)
    f = w - (.10 * (1 - mol)) * (1 - t) * 1.0; p = 2.7; kk = (np.abs(u / a) ** p + np.abs(f / b) ** p + 1e-9) ** (1 / p); la = (kk - 1) * np.minimum(a, b) * .95
    tp = H - (.10 if k == 2 else .02) * np.abs(u / a) ** 1.6 * 1.2 - (.05 * np.cos(f / b * 2.6) * mol) + mol * .05 * np.cos(u / a * np.pi) ** 2 * np.abs(np.sin(f / b * 1.7)) - .02 * (k == 0) * np.abs(u / a) ** 6
    d = smax(la, (v - tp) * .9, .13); return smax(d, -v - .55, .2)
GY = dict(s=1.42, i=-1.98)
def arcada(q, so=None):
    L = dentes(q); sg = -1. if q == "s" else 1.; c, s = arco(q); borda = np.r_[0, np.cumsum(LARG[q])]
    from scipy.spatial import cKDTree; K = cKDTree(c)
    def dn(P):
        x, y, z = P[..., 0], P[..., 1], np.abs(P[..., 2]); d = np.full(x.shape, 9., np.float32)
        for p, t, w, k in L:
            dx, dz = x - p[0], z - p[1]; d = np.minimum(d, dente(dx * t[0] + dz * t[1], (y - GY[q]) * sg, dx * t[1] - dz * t[0], w, k, q))
        return d
    def ge(P):
        x, y, z = P[..., 0], P[..., 1], np.abs(P[..., 2]); sh = x.shape; e, i = K.query(np.stack([x.ravel(), z.ravel()], -1), workers=2); e = e.reshape(sh).astype(np.float32); u = s[i].reshape(sh); j = np.clip(np.searchsorted(borda, u) - 1, 0, 6); wj = np.array(LARG[q])[j]; r = np.clip((u - borda[j]) / wj, 0, 1) - .5
        v = (y - GY[q]) * sg; mar = .10 + .30 * (np.abs(r) * 2) ** 2.6; bo = np.cos(r * 2 * np.pi); fim = np.maximum(0, u - borda[-1])
        # corpo arredondado, um pouco inclinado; some por trás do último dente
        g = np.sqrt((e / (.60 + .035 * bo * sm(.2, -.5, v))) ** 2 + (np.maximum(np.abs(v + .62) - .30, 0) / .62) ** 2) - 1; return smax(g * .58, (v - mar) * .85, .10) + .6 * fim
    return dn, ge
def m_arcadas():
    d = {}
    for q, y0, y1 in (("s", .15, 3.1), ("i", -3.6, -.8)):
        dn, ge = arcada(q)
        for n, fn, h in (("dn", dn, .032), ("ge", ge, .040)):
            for lado, lo, hi in (("f", -3.6, .06), ("p", -.06, 3.6)):
                sg = 1. if lado == "f" else -1.; fc = (lambda P, fn=fn, sg=sg: smax(fn(P), P[..., 2] * sg + .004, .02)); V, N, F = malha_faixa(fc, (-2.6, y0, lo), (4.6, y1, hi), h); d.update(empacota(n + q + lado, V, N, F))
    return d
# ------------------------------------------------------------------ glândula em lóbulos (elipsoide 1,5 x 1 x 0,7)
def m_glandula():
    r = np.random.RandomState(11); C = []
    while len(C) < 34:
        p = r.normal(size=3); p /= np.linalg.norm(p); p *= np.array([1.18, .72, .42]) * (.55 + .45 * r.rand())
        if all(np.linalg.norm(p - c[0]) > .36 for c in C) or r.rand() < .02: C.append((p, .30 + .10 * r.rand()))
    def g(P):
        d = elips(P, (0, 0, 0), (1.12, .66, .40))
        for p, ra in C: d = smin(d, np.linalg.norm(P - p.astype(np.float32), axis=-1) - ra, .055)
        return d
    return empacota("gla", *malha(g, (-1.9, -1.4, -1.1), (1.9, 1.4, 1.1), .036))
# ------------------------------------------------------------------ nariz-ícone: escultura de frente, face cortada com as duas vias
def m_nariz():
    def corpo(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; a = V3(np.abs(x), y, z); d = caps(P, (0, 1.95, -.10), (0, -.25, .42), .42, .84); d = smin(d, elips(P, (0, -.62, .5), (.72, .62, .6)), .30); d = smin(d, elips(a, (1.02, -.72, .08), (.62, .60, .50)), .38); return smin(d, elips(P, (0, .45, -.45), (.62, 1.75, .40)), .55)
    def via(P):
        a = V3(np.abs(P[..., 0]), P[..., 1], (P[..., 2] - .30) * .7); return smin(caps(a, (.28, 1.35, 0), (.44, -.1, 0), .13, .22), caps(a, (.44, -.1, 0), (.74, -1.4, 0), .22, .32), .10)
    def nar(P): return smax(smax(corpo(P), P[..., 2] - .352, .05), -via(P), .05)
    d = empacota("nzi", *malha(nar, (-1.95, -1.9, -1.1), (1.95, 2.7, .5), .030))
    def tampa(P):
        a = V3(np.abs(P[..., 0]), P[..., 1], P[..., 2]); b = None
        for c, e in (((.35, .62, .30), .19), ((.41, .22, .33), .22), ((.48, -.18, .35), .25), ((.58, -.58, .36), .28), ((.67, -.96, .36), .28)): q = np.linalg.norm(a - np.array(c, np.float32), axis=-1) - e; b = q if b is None else smin(b, q, .22)
        return b
    d.update(empacota("nzt", *malha(tampa, (-1.2, -1.4, -.1), (1.2, 1.0, .8), .024))); return d
def le(p):
    b = Path(p).read_bytes(); n = struct.unpack("<I", b[:4])[0]; c = json.loads(b[4:4 + n]); return {k: np.frombuffer(b, x["t"], int(np.prod(x["s"])), 4 + n + x["o"]).reshape(x["s"]) for k, x in c.items()}
if __name__ == "__main__" and "nariz" in sys.argv:
    d = dict(le(R / "public/sede-noite/formas.bin")); d.update(m_nariz()); salva(str(R / "public/sede-noite/formas.bin"), d)
elif __name__ == "__main__":
    d = {}
    with ProcessPoolExecutor(4) as ex:
        for f in [ex.submit(k) for k in (m_cabeca, m_arcadas, m_lingua, m_glandula, m_nariz)]: d.update(f.result())
    d.update({k: a for k, a in le(R / "public/arrepiado/formas.bin").items() if k.startswith("cer_")}); c = d["cer_p"]; print("cer", c.min(0), c.max(0)); salva(str(R / "public/sede-noite/formas.bin"), d); print({k: a.shape for k, a in d.items() if k.endswith("_p")})
