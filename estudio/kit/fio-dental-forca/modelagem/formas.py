"""Kit "fio-dental-forca": dente pré-molar estilizado, gengiva em pedestal (dentes encostados e afastados), corte por z=0 (dentes, gengiva
fina, osso) e a película de placa da lateral. Tudo por SDF. Grava public/fio-dental-forca/formas.bin.
uso: python3 kit/fio-dental-forca/modelagem/formas.py [nomes...]   Escala: 1 unidade = 5 mm; colo do dente em y=0, topo em y~2,9."""
import sys, struct, json
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
from base import *
from scipy.interpolate import PchipInterpolator as PC
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ga(x, s): return np.exp(-(x / s) ** 2)
def V3(x, y, z): return np.stack([x, y, z], -1)
def lut(xs, ys):
    f = PC(xs, ys); a = np.linspace(xs[0], xs[-1], 900); b = f(a).astype(np.float32); return lambda y: np.interp(y, a, b).astype(np.float32)
HX = lut([-1.9, -1.2, -.4, 0, .5, 1.1, 1.8, 2.3, 2.7, 3.1], [.16, .42, .66, .735, .82, .93, .995, .97, .90, .82])
HZ = lut([-1.9, -1.2, -.4, 0, .5, 1.1, 1.8, 2.3, 2.7, 3.1], [.18, .46, .70, .78, .88, .94, .90, .82, .73, .64])
def topo(x, z):
    a = .34 * np.exp(-((np.abs(x + .02) / .74) ** 2.3 + (np.abs(z - .36) / .44) ** 2.2)); b = .25 * np.exp(-((np.abs(x - .03) / .62) ** 2.3 + (np.abs(z + .42) / .36) ** 2.2))
    return 2.56 + (a ** 3 + b ** 3) ** (1 / 3.) - .09 * ga(z + .05 - .05 * np.sin(x * 4), .07) * ga(x, .5) - .03 * ga(np.abs(x) - .5, .06) * ga(z, .3)
def dente(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; hx, hz = HX(y), HZ(y)
    hz = hz - .030 * (ga(np.abs(x) - .36, .12)) * sm(.5, 1.6, y) * (z > 0)
    k = (np.abs(x / hx) ** 2.7 + np.abs(z / hz) ** 2.5 + 1e-9) ** (1 / 2.6); lado = (k - 1) * np.minimum(hx, hz) * .95
    return smax(smax(lado, (y - topo(x, z)) * .86, .24), -1.85 - y, .2)
def marg(x, X0):
    u = np.abs(x) - X0; a = np.where(u < 0, -u / X0, np.minimum(u / 1.05, 1.)); pap = np.where(u < 0, .70, .34)
    return .10 + pap * ((1 - np.cos(np.pi * np.clip(a, 0, 1))) / 2) ** 1.7
def geng(X0):
    """gengiva em rebordo arredondado; X0 = centro do dente (1 = encostados)"""
    def f(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; u = np.abs(x) - X0; mar = marg(x, X0); bo = np.cos(np.clip(u, -1, 1) * np.pi)
        fr = 1.13 + .07 * bo * sm(.4, -.7, y) + .10 * sm(.1, -1.1, y) + .02 * ruido_s(P, 1.5)
        d = smax(np.abs(z) - fr, y - mar - .07 * ga(np.abs(z) - 1.0, .25), .26); L = X0 + 1.42
        d = smax(d, np.abs(x) - L - .06 * ruido_s(P + 5, 1.1), .55); return smax(d, -1.95 - y + .05 * np.cos(x * 1.7), .62)
    return f
def em(P, c): return P - v(c, 0, 0)
def dois(P, X0): return np.minimum(dente(em(P, -X0)), dente(em(P, X0)))
def cor_d(V): return V3(sm(-.05, .25, V[:, 1]), np.clip((topo(V[:, 0], V[:, 2]) - 2.50) / .3, 0, 1), 0 * V[:, 0])
def m_dente(): V, N, F = malha(dente, (-1.15, -2., -1.1), (1.15, 3.05, 1.1), .020); return empacota("den", V, N, F, cor_d(V))
def m_g1(): return empacota("gen", *malha(geng(1.0), (-2.75, -2.15, -1.55), (2.75, 1.05, 1.55), .030))
def m_g2(): return empacota("ges", *malha(geng(1.42), (-3.2, -2.15, -1.55), (3.2, 1.05, 1.55), .032))
ESP = .40
def ossoS(P):   # osso: mesma crista da gengiva, ESP mais embaixo
    x, y = P[..., 0], P[..., 1]; t = marg(x, 1.0) - .03 - ESP - .10 * (1 - np.exp(-(x / .3) ** 2)); return smax(smax((y - t) * .8, np.abs(x) - 2.05, .3), -1.62 - y, .25)
def m_corte():
    d = {}; g = geng(1.0); lo, hi = (-2.75, -2.15, -1.4931), (2.75, 3.05, .08)   # z fora da grade: a face z=0 não pode cair num nó
    pl = lambda P: P[..., 2]
    V, N, F = malha(lambda P: smax(dois(P, 1.0), pl(P), .02), lo, hi, .021); q = -dois(V, 1.0); d.update(empacota("cde", V, N, F, V3(sm(.16, .24, q), V[:, 2] > -.03, 0 * q)))
    V, N, F = malha(lambda P: smax(smax(smax(g(P), -ossoS(P), .02), pl(P), .03), .02 - dois(P, 1.0), .03), lo, (2.75, 1.05, .08), .020); d.update(empacota("cge", V, N, F, V3(V[:, 2] > -.03, np.clip(-g(V) / .36, 0, 1), 0 * V[:, 0])))
    V, N, F = malha(lambda P: smax(smax(ossoS(P) + .006, pl(P) + .008, .03), .035 - dois(P, 1.0), .03), lo, (2.75, 1.05, .08), .021); d.update(empacota("cos", V, N, F, V3(V[:, 2] > -.05, 0 * V[:, 0], 0 * V[:, 0]))); return d
def placa(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; n = ruido_s(P + 3, 3.1); n2 = ruido_s(P + 9, 6.3)
    b = sm(.30, .62, y + .10 * n) * sm(2.42, 2.08, y + .12 * n) * sm(.72, .36, np.abs(z + .05) + .09 * n) * sm(.25, .5, x)
    return dente(P) - (.078 + .026 * n + .016 * n2) * b + .035 * (1 - b)
def m_placa(): V, N, F = malha(placa, (.1, .1, -1.05), (1.25, 2.6, 1.05), .019); return empacota("pla", V, N, F)
def le(p):
    b = Path(p).read_bytes(); n = struct.unpack("<I", b[:4])[0]; c = json.loads(b[4:4 + n]); return {k: np.frombuffer(b, x["t"], int(np.prod(x["s"])), 4 + n + x["o"]).reshape(x["s"]) for k, x in c.items()}
TUDO = dict(dente=m_dente, g1=m_g1, g2=m_g2, corte=m_corte, placa=m_placa)
if __name__ == "__main__":
    S = R / "public/fio-dental-forca/formas.bin"; S.parent.mkdir(parents=True, exist_ok=True); so = [a for a in sys.argv[1:] if a in TUDO]; d = le(S) if so and S.exists() else {}
    with ProcessPoolExecutor(4) as ex:
        for f in [ex.submit(TUDO[k]) for k in (so or TUDO)]: d.update(f.result())
    salva(str(S), d); print({k: a.shape[0] for k, a in d.items() if k.endswith("_i")})
