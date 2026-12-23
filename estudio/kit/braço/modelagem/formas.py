"""Kit "braço": gato fofo deitado (corpo + fios da pelagem) e cérebro com giros, por SDF. Grava public/arrepiado/formas.bin.
uso: python3 "kit/braço/modelagem/formas.py"  (y para cima; o gato olha para -x, a câmera fica em +z)"""
import sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
from base import *
rs = np.random.RandomState(5)

# ---------------------------------------------------------------- gato
RY = rot("y", 38) @ rot("z", -6)            # cabeça virada 3/4 para a câmera
FR = np.stack([RY @ v(-1, 0, 0), RY @ v(0, 1, 0), RY @ v(0, 0, 1)], 1).astype(np.float32)  # colunas: frente, cima, lado
HC = v(-0.98, 1.20, 0.10)
loc = lambda P: (P - HC) @ FR
mundo = lambda q: HC + np.asarray(q, np.float32) @ FR.T
CAUDA = [v(0.98, .34, -.12), v(1.20, .22, .22), v(1.02, .17, .58), v(.55, .15, .78), v(.02, .15, .84), v(-.42, .17, .78)]
def orelha(q, lado):
    # cunha triangular fina, voltada para a frente
    b = v(-0.03, .25, .205 * lado); t = v(-0.05, .60, .275 * lado); ax = t - b; L = np.linalg.norm(ax); ax = ax / L
    d = q - b; h = d @ ax; r = d - h[..., None] * ax; x = r[..., 0]; z = r[..., 2] * 1.0
    k = np.clip(1 - h / L, 0, 1.3)
    e = np.sqrt((x / .055) ** 2 + (z / (.165 * k + .012)) ** 2) - 1
    return np.maximum(e * .045, np.maximum(h - L, -.10 - h))
def cabeca(P):
    q = loc(P)
    d = elips(q, v(0, 0, 0), v(.37, .345, .40))
    d = smin(d, elips(q, v(.10, -.12, .19), v(.20, .17, .17)), .10); d = smin(d, elips(q, v(.10, -.12, -.19), v(.20, .17, .17)), .10)
    d = smin(d, elips(q, v(.33, -.085, .062), v(.105, .085, .09)), .06); d = smin(d, elips(q, v(.33, -.085, -.062), v(.105, .085, .09)), .06)
    d = smin(d, elips(q, v(.30, -.17, 0), v(.09, .06, .08)), .05)
    d = smin(d, elips(q, v(.33, .015, 0), v(.10, .07, .06)), .07)
    d = smin(d, orelha(q, 1), .05); d = smin(d, orelha(q, -1), .05)
    return d
def cauda(P):
    d = np.full(P.shape[:-1], 9., np.float32); pts = []
    for i in range(len(CAUDA) - 1):
        p0, p1, p2, p3 = CAUDA[max(0, i - 1)], CAUDA[i], CAUDA[i + 1], CAUDA[min(len(CAUDA) - 1, i + 2)]
        for t in np.arange(0, 1, .25): pts.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    pts.append(CAUDA[-1]); n = len(pts) - 1
    for i in range(n): d = np.minimum(d, caps(P, pts[i], pts[i + 1], .125 - .02 * i / n, .125 - .02 * (i + 1) / n))
    return d
def corpo(P):
    d = elips(P, v(.18, .60, 0), v(.98, .56, .56))
    d = smin(d, elips(P, v(.62, .46, .30), v(.46, .44, .30)), .12); d = smin(d, elips(P, v(.62, .46, -.30), v(.46, .44, .30)), .12)
    d = smin(d, elips(P, v(-.58, .62, .02), v(.42, .54, .43)), .18)
    d = smin(d, caps(P, v(-.72, .85, .04), v(-.95, 1.10, .09), .33, .28), .14)
    for z in (.20, -.18): d = smin(d, caps(P, v(-.75, .16, z), v(-1.16, .115, z + .02), .13, .115), .07)
    return d
def gato(P): return smin(smin(corpo(P), cabeca(P), .07), cauda(P), .03)
V, N, F = malha(gato, (-1.75, -.08, -.85), (1.5, 1.95, 1.15), .024)
def cor_gato(P):
    q = loc(P); cab = np.clip(-(cabeca(P) - .06) / .08, 0, 1) * 0 + (cabeca(P) < corpo(P)).astype(np.float32)
    base = np.array([.40, .45, .56]); claro = np.array([.80, .82, .88]); esc = np.array([.15, .18, .26])
    n = ruido_s(P, 3.0) * .5; f = P[:, 0] * 9 + np.abs(P[:, 2]) * 2.2 + n * 2.6
    lis = np.clip((np.sin(f) - .15) / .55, 0, 1) * np.clip((P[:, 1] - .42) / .35, 0, 1) * (1 - cab)
    fr = np.clip(1 - np.abs(np.abs(q[:, 2]) - .075 * (1 + q[:, 1] * 2)) / .032, 0, 1) * (q[:, 1] > .10) * (q[:, 0] > 0) * cab
    tl = np.clip((np.sin(P[:, 0] * 13) - .2) / .5, 0, 1) * (cauda(P) < corpo(P))
    c = base + (esc - base) * np.clip(.62 * lis + .7 * fr + .6 * tl, 0, .8)[:, None]
    k = np.clip((.42 - P[:, 1]) / .3, 0, 1) * (1 - cab) * .55
    k = np.maximum(k, cab * np.clip(1 - np.linalg.norm((q - v(.36, -.10, 0)) / v(.22, .13, .19), axis=1), 0, .55) * 1.8)
    k = np.maximum(k, np.clip(1 - np.linalg.norm((P - v(-.92, .55, .10)) / v(.34, .52, .40), axis=1), 0, .5) * 1.7)
    k = np.maximum(k, (np.minimum(caps(P, v(-1.0, .12, .21), v(-1.2, .11, .22), .16, .16), caps(P, v(-1.0, .12, -.17), v(-1.2, .11, -.16), .16, .16)) < 0) * .9)
    return c + (claro - c) * np.clip(k, 0, 1)[:, None]
OLHOS = [np.array([(.36, .045 - .055 * (1 - t * t), s * (.165 + .062 * t)) for t in np.linspace(-1, 1, 15)], np.float32) for s in (1, -1)]
def proj(P):
    P = np.array(P, np.float32)
    for _ in range(12):
        n = normais(gato, P, .01); P = P - n * gato(P)[:, None]
    return P, normais(gato, P, .01)
OL = [proj(mundo(o)) for o in OLHOS]; NAR = proj(mundo(np.array([(.45, -.005, 0)], np.float32)))
BIG = [proj(mundo(np.array([(.42, -.085 + .022 * i, s * (.085 + .01 * i))], np.float32))) for s in (1, -1) for i in (-1, 0, 1)]
tudo_o = np.concatenate([o[0] for o in OL])
def comp(P, Nn):
    q = loc(P); cab = (cabeca(P) < corpo(P)) & (cabeca(P) < cauda(P))
    L = np.where(cab, .085, .165)
    L = np.where(cab & (q[:, 0] > .10), .055, L); L = np.where(cab & (np.abs(q[:, 2]) > .26) & (q[:, 1] < .05), .13, L)
    L = np.where(cab & (q[:, 1] > .36), .045, L)
    L = np.where(cauda(P) < corpo(P), .15, L); L = np.where((P[:, 1] < .24) & (P[:, 0] < -.80), .045, L)
    df = np.min(np.linalg.norm(P[:, None] - tudo_o[None], axis=-1), axis=1); L *= np.clip(.12 + (df - .012) / .07, .12, 1)
    dn = np.linalg.norm(P - NAR[0][0], axis=1); L *= np.clip((dn - .035) / .10, .05, 1)
    return L
def fluxo(P, Nn):
    q = loc(P); cab = cabeca(P) < corpo(P); d = np.tile(v(1, -.42, 0), (len(P), 1)); d[:, 2] += .35 * np.sign(P[:, 2]) * (P[:, 1] < .8)
    hc = (q - v(.42, -.02, 0)); hc = hc / np.linalg.norm(hc, axis=1, keepdims=True) - v(.9, 0, 0); d = np.where(cab[:, None], hc @ FR.T, d)
    pe = cauda(P) < corpo(P); d = np.where((pe & ~cab)[:, None], v(-1, -.1, .15), d)
    d = d + .30 * np.stack([ruido_s(P + 7 * i, 3.2) for i in range(3)], -1)
    d = d - (d * Nn).sum(1, keepdims=True) * Nn; return d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)
a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1)
cen = (a + b + c) / 3; w = ar * np.where(N[F[:, 0]][:, 2] < -.45, .22, 1.) * np.where(cabeca(cen) < corpo(cen), 1.9, 1.) * np.where(cen[:, 1] < .02, .1, 1)
NF = 62000; t = rs.choice(len(F), NF, p=w / w.sum()); u, k = rs.rand(2, NF, 1).astype(np.float32); m = u + k > 1; u[m[:, 0]] = 1 - u[m[:, 0]]; k[m[:, 0]] = 1 - k[m[:, 0]]
P = a[t] + (b[t] - a[t]) * u + (c[t] - a[t]) * k; Nn = N[F[t, 0]] * (1 - u - k) + N[F[t, 1]] * u + N[F[t, 2]] * k; Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
L = comp(P, Nn); D = fluxo(P, Nn); C = cor_gato(P); q = loc(P)
costas = np.clip((P[:, 1] - .45) / .4, 0, 1) * np.clip((Nn[:, 1] + .35) / .7, 0, 1) * np.where(cabeca(P) < corpo(P), .25, 1.) + .25 * np.clip(L / .16, 0, 1)
ok = L > .008
i16 = lambda x: np.round(np.clip(x, -1, 1) * 32767).astype(np.int16)
d = empacota("gato", V, N, F, cor_gato(V))
d.update(pelo_p=P[ok].astype(np.float32), pelo_n=i16(Nn[ok]), pelo_d=i16(D[ok]), pelo_c=np.round(np.clip(C[ok], 0, 1) ** (1 / 2.2) * 255).astype(np.uint8),
         pelo_a=np.stack([L[ok] / .2, np.clip(costas[ok], 0, 1), rs.rand(ok.sum()), rs.rand(ok.sum())], 1).astype(np.float32))
d.update(olho=np.stack([np.concatenate([o[0], o[1]], 1) for o in OL]).astype(np.float32), nariz=np.concatenate([NAR[0][0], NAR[1][0]]).astype(np.float32), frente=FR.T.copy().astype(np.float32),
         bigode=np.stack([np.concatenate([x[0][0], x[1][0]]) for x in BIG]).astype(np.float32))

# ---------------------------------------------------------------- cérebro (visto de lado, testa para -x)
_rg = np.random.RandomState(5); _K = _rg.randn(26, 3); _K *= (19.0 * (1 + .10 * _rg.randn(26, 1))) / np.linalg.norm(_K, axis=1, keepdims=True); _F = _rg.rand(26) * 6.283
def giros(P, e=1.0):   # soma de ondas de mesmo comprimento: as linhas de zero formam giros sinuosos
    w = P + np.stack([ruido_s(P + 3.1 * i, 2.1) for i in range(3)], -1) * .05
    n = sum(np.sin((w * k).sum(-1) + f) for k, f in zip(_K, _F)) / np.sqrt(13)
    return np.exp(-(n / .30) ** 2)
def cer_liso(P):
    z = np.abs(P[..., 2])
    Q = np.stack([P[..., 0], P[..., 1], z], -1)
    d = elips(Q, v(.02, .10, .27), v(.93, .60, .42)); d = smin(d, elips(Q, v(-.42, .02, .26), v(.52, .46, .36)), .10)
    d = smin(d, elips(Q, v(-.22, -.30, .36), v(.52, .24, .25)), .05)            # lobo temporal
    d = smax(d, -(z - .016), .03)                                               # fissura entre os hemisférios
    return d
def cerebro(P):
    d = cer_liso(P) + .060 * giros(P)
    # fissura lateral (de Sylvius): sulco comprido que separa o lobo temporal
    s = P[..., 1] + .13 - .30 * (P[..., 0] + .30); d = d + .07 * np.exp(-(s / .035) ** 2) * ((P[..., 0] > -.75) & (P[..., 0] < .35))
    Q = np.stack([P[..., 0], P[..., 1], np.abs(P[..., 2])], -1)
    cb = elips(Q, v(.60, -.38, .17), v(.33, .235, .29)); r = np.sqrt((P[..., 0] - .42) ** 2 * .5 + (P[..., 1] + .20) ** 2 * 1.6); cb = cb + .022 * np.exp(-(np.sin(r * 62) / .45) ** 2)
    tr = caps(P, v(.24, -.30, 0), v(.44, -.86, 0), .135, .092)
    return np.minimum(np.minimum(d, cb), smin(tr, cb + .03, .04))
V, N, F = malha(cerebro, (-1.12, -1.0, -.86), (1.12, .86, .86), .0145)
cav = np.clip(giros(V) * (cer_liso(V) > -.09) * (V[:, 1] > -.55), 0, 1); r_ = np.stack([1 - cav] * 3, 1)
d.update(empacota("cer", V, N, F, r_ ** 1.0))
(R / "public/arrepiado").mkdir(parents=True, exist_ok=True); salva(str(R / "public/arrepiado/formas.bin"), d); print(len(d["gato_p"]), ok.sum(), len(d["cer_p"]), len(F))
