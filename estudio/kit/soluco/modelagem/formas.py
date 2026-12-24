"""Kit "soluco": torso translúcido com janela de corte, pulmões, via aérea, esôfago+estômago, estômago do bebê em corte e bebê
encolhido, tudo por SDF. O cérebro vem do kit braço. Grava public/soluco/formas.bin. uso: python3 kit/soluco/modelagem/formas.py
Torso: x lado, y para cima, z para a câmera; 1 unidade = ~10 cm. Glote em y=2,0; cúpula do diafragma em y=0,24."""
import sys, struct, json
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem"))
from base import *
import bebe as B

# ------------------------------------------------------------ diafragma (a MESMA fórmula está em kit/soluco/torso.ts)
def rho(x, z): return np.sqrt((x / 1.36) ** 2 + (z / .80) ** 2)
def cupula(x, z):
    r = np.clip(rho(x, z), 0, 1); s = z / .80 / np.maximum(r, 1e-3); b = -.80 + .20 * s * r ** 2
    H = .98 + .10 * np.exp(-((x + .55) / .42) ** 2) + .04 * np.exp(-((x - .60) / .42) ** 2) - .06 * np.exp(-(x / .22) ** 2)
    return b + H * (1 - r ** 2.4) ** .60

def alisa(V, N, F, it):
    """Taubin: tira o serrilhado das quinas do marching cubes sem encolher; normais pela malha"""
    from scipy.sparse import coo_matrix, diags
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(V),) * 2).tocsr(); A.data[:] = 1
    W = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; X = V.astype(float)
    for _ in range(it): X = X + .55 * (W @ X - X); X = X - .57 * (W @ X - X)
    f = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); M = np.zeros_like(X)
    for i in range(3): np.add.at(M, F[:, i], f)
    M = M + .5 * (W @ M); M /= np.linalg.norm(M, axis=1, keepdims=True) + 1e-12; M *= np.sign((M * N).sum(1).mean()) or 1
    return X.astype(np.float32), M.astype(np.float32), F
# ------------------------------------------------------------ torso
def corpo(P):
    Q = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)
    d = elips(P, (0, .15, -.04), (1.66, 1.75, 1.0)); d = smin(d, elips(P, (0, -1.65, 0), (1.36, 1.5, .92)), .45)
    d = smin(d, caps(Q, (.35, 1.24, -.10), (1.62, .95, -.08), .36, .47), .30)
    d = smin(d, caps(Q, (1.74, .88, -.08), (1.98, -.75, -.02), .47, .37), .16)
    d = smin(d, caps(P, (0, 1.05, -.16), (0, 3.2, -.02), .66, .60), .26)
    d = smin(d, elips(Q, (.72, .72, .62), (.62, .42, .34)), .22)                       # peitoral
    d = smax(d, P[..., 1] - 2.36, .05); d = smax(d, -3.05 - P[..., 1], .06)
    d = smax(d, -(Q[..., 1] + .55 + .12 * (Q[..., 0] - 1.9)) - 3 * np.clip(1.52 - Q[..., 0], 0, 1), .05)   # braço com corte limpo
    return d
def janela(P):
    x, y = np.abs(P[..., 0]), P[..., 1]
    def cx(c, h, r): qx, qy = x - (h[0] - r), np.abs(y - c) - (h[1] - r); return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
    return smin(cx(-.52, (1.27, 1.72), .62), cx(1.6, (.40, .92), .30), .30)
def casca(P):
    b = corpo(P); d = np.maximum(b, -(b + .125)); return smax(d, np.minimum(-janela(P), P[..., 2] - .10) * 1.0 if False else -np.maximum(janela(P), .10 - P[..., 2]), .045)
def m_torso():
    V, N, F = alisa(*malha(casca, (-2.55, -3.2, -1.2), (2.55, 2.5, 1.25), .029), 22)
    b = corpo(V); cut = np.clip((np.minimum(-b, b + .125) - .018) / .02, 0, 1); inn = (b < -.0625).astype(np.float32)
    return empacota("tor", V, N, F, np.stack([cut, inn * (1 - cut), np.clip((janela(V) + .02) / .5, 0, 1)], 1))

# ------------------------------------------------------------ pulmões
def pulmao(P, s):
    x, y, z = P[..., 0] * s, P[..., 1], P[..., 2]; Q = np.stack([x, y, z], -1)
    d = elips(Q, (.68, .42, -.02), (.55, 1.0, .66)); d = smin(d, elips(Q, (.56, .95, -.05), (.38, .52, .46)), .15)
    d = smin(d, elips(Q, (.74, .05, 0), (.56, .62, .68)), .15)
    d = smax(d, cupula(P[..., 0], z) + .045 - y, .06); d = smax(d, .13 - x + .10 * np.exp(-((y - .55) / .35) ** 2) * (s > 0), .10)
    f1 = y - .42 + .62 * (x - .6) + .25 * z; d = d + .05 * np.exp(-(f1 / .042) ** 2)
    if s < 0: f2 = y - .72 - .10 * (x - .6); d = d + .045 * np.exp(-(f2 / .040) ** 2) * np.clip((x - .3) / .2, 0, 1) * (f1 > 0)
    return d + .010 * ruido_s(P, 5.) - .006 * (1 - np.abs(ruido_s(P + 3, 13.)))
def m_pul(): 
    d = {}
    for n, s in (("puD", 1), ("puE", -1)): d.update(empacota(n, *alisa(*malha(lambda P: pulmao(P, s), (min(.0, s * 1.4), -1.0, -.85), (max(.0, s * 1.4), 1.65, .85), .021), 8)))
    return d

# ------------------------------------------------------------ via aérea: traqueia com anéis, brônquios e laringe aberta na frente
def via(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    t = caps(P, (0, 1.62, .06), (0, .86, -.02), .150, .145); an = np.cos((y - .9) * 62.); t = t - .016 * np.clip(an, -.4, 1) * ((y > .86) & (y < 1.66))
    b = np.minimum(caps(P, (0, .86, -.02), (.42, .52, -.02), .115, .085), caps(P, (0, .86, -.02), (-.42, .50, -.02), .115, .09)); t = smin(t, b, .07)
    o = elips(P, (0, 1.96, .10), (.330, .345, .27)); o = smin(o, elips(P, (0, 1.70, .08), (.20, .16, .18)), .10)
    f = elips(P, (0, 1.99, .36), (.225, .245, .25)); o = smax(o, -f, .035)          # boca da laringe, virada para a câmera
    ar = np.sqrt((x / .245) ** 2 + ((y - 1.99) / .265) ** 2) - 1; aro = np.hypot(ar * .25, z - .285) - .030
    return smin(smin(o, aro, .03), t, .05)
def m_via(): return empacota("via", *malha(via, (-.62, .30, -.32), (.62, 2.42, .46), .0125))

# ------------------------------------------------------------ esôfago + estômago (adulto)
def cadeia(P, pts, k):
    d = None
    for (a, ra), (b, rb) in zip(pts[:-1], pts[1:]): c = caps(P, a, b, ra, rb); d = c if d is None else smin(d, c, k)
    return d
EST = [((.44, -.36, .02), .30), ((.60, -.62, .06), .40), ((.62, -.98, .12), .37), ((.36, -1.34, .18), .27), ((-.02, -1.42, .18), .18), ((-.26, -1.30, .14), .125), ((-.42, -1.40, .08), .13), ((-.46, -1.75, .02), .13)]
ESO = [((0, 2.34, -.22), .115), ((0, 1.6, -.24), .118), ((.0, .9, -.22), .118), ((.02, .30, -.16), .115), ((.10, -.05, -.10), .110), ((.24, -.30, -.04), .13)]
def adulto(P):
    e = cadeia(P, ESO, .05); s = cadeia(P, EST, .16); d = smin(e, s, .10)
    r = np.sin(P[..., 0] * 16 + P[..., 1] * 9 + 2.5 * ruido_s(P, 2.5)); return d - .006 * r * (P[..., 1] < -.3)
def m_adu(): return empacota("adu", *malha(adulto, (-.75, -2.0, -.55), (1.2, 2.5, .75), .020))

# ------------------------------------------------------------ estômago do bebê em corte (parede grossa, frente aberta) e o vão por dentro
EB = [((.42, .42, 0), .80), ((.40, -.10, 0), .84), ((.10, -.72, 0), .62), ((-.52, -.98, 0), .40), ((-.98, -.80, 0), .27), ((-1.18, -.95, 0), .26)]
def fora(P):
    s = cadeia(P, EB, .22); e = caps(P, (-.42, .55, 0), (-.52, 3.4, 0), .43, .43); e = smin(e, caps(P, (-.42, .6, 0), (-.05, .30, 0), .43, .45), .1); return smin(s, e, .14)
ESP = .155
def lum(P): return fora(P) + ESP + .012 * np.sin(P[..., 1] * 11 + 3 * ruido_s(P, 1.2)) * np.clip((1.1 - P[..., 1]) / .4, 0, 1)
ZC = .16
def parede(P): return smax(smax(fora(P), -lum(P), .03), P[..., 2] - ZC, .05)
def m_estb():
    lo, hi = (-1.75, -1.75, -1.0), (1.45, 2.95, 1.0)
    V, N, F = malha(parede, lo, (1.45, 2.95, .4), .026); dn = np.clip((N[:, 2] - .8) / .15, 0, 1) * (V[:, 2] > ZC - .05); li = np.clip((.045 - np.abs(lum(V))) / .03, 0, 1)
    d = empacota("wal", V, N, F, np.stack([dn, li, np.zeros(len(V))], 1))
    d.update(empacota("lum", *malha(lambda P: smax(lum(P) + .012, P[..., 1] - 2.9, .02), lo, (1.45, 3.0, 1.0), .030))); return d

# ------------------------------------------------------------ bebê encolhido (cabeça do kit coberta, corpo novo)
Fr = v(.70, -.16, .70); Fr /= np.linalg.norm(Fr); Up = v(-.10, 1, .12); Up -= Fr * (Up @ Fr); Up /= np.linalg.norm(Up); La = np.cross(Fr, Up)
HC, HM, HS = v(.02, .70, .0), np.stack([Fr, Up, La], 1).astype(np.float32), 7.6
hl = lambda P: ((P - HC) @ HM) / HS
def bcabeca(P): return B.rosto(hl(P)) * HS
def bcorpo(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; Z = np.stack([x, y, np.abs(z)], -1)
    d = cadeia(P, [((-.30, .16, 0), .36), ((-.42, -.22, 0), .45), ((-.32, -.68, 0), .47), ((-.10, -.92, 0), .42)], .20)
    d = smin(d, caps(P, (-.16, .42, 0), (-.05, .62, 0), .22, .22), .12)
    per = smin(caps(Z, (-.05, -.92, .22), (.62, -.38, .30), .27, .205), smin(caps(Z, (.62, -.38, .30), (.52, -1.02, .24), .200, .135), smin(elips(Z, (.66, -1.10, .235), (.21, .115, .125)), elips(Z, (.84, -1.09, .235), (.07, .075, .11)), .05), .07), .07)
    d = smin(d, per, .06)
    br = smin(caps(Z, (-.24, .18, .33), (.08, -.16, .50), .165, .135), smin(caps(Z, (.08, -.16, .50), (.44, .10, .32), .130, .100), elips(Z, (.50, .155, .28), (.115, .115, .10)), .05), .05)
    for i in range(4): br = smin(br, caps(Z, (.55 + .015 * i, .20 - .045 * i, .245 + .02 * i), (.615 + .005 * i, .175 - .045 * i, .20 + .02 * i), .036, .033), .018)
    return smin(d, br, .035)
def bebe(P): return smin(bcabeca(P), bcorpo(P), .06)
def m_bebe():
    V, N, F = malha(bebe, (-1.0, -1.45, -.85), (1.05, 1.55, .85), .0165)
    C = B.cor((V - HC) @ HM / HS @ B.M.T * B.S + B.C); q = hl(V); sel = (bcabeca(V) < bcorpo(V) + .02)
    C = np.where(sel[:, None], C, B.PELE); ros = np.zeros(len(V))
    for c, r in (((.62, -.38, .30), .2), ((.08, -.16, .50), .15), ((.80, -1.10, .23), .2), ((.55, .15, .25), .14)):
        ros = np.maximum(ros, np.exp(-(((np.stack([V[:, 0], V[:, 1], np.abs(V[:, 2])], 1) - v(*c)) / r) ** 2).sum(1)))
    C = C + (B.ROSA - C) * (.35 * ros * (~sel))[:, None]; d = empacota("beb", V, N, F, C)
    fi = lambda P: B.fio(hl(P)*B.S @ B.M.T + B.C) * HS
    d.update(empacota("bfi", *malha(fi, HC - .95, HC + .98, .020)))
    cil, sbr = B.tracos(B.rosto, B.OLH, (.085, .0185, .029), (HC, HM, HS), .0017, .0011, .0022); d.update(empacota("bci", *junta(cil + sbr))); return d
def cerebro():
    b = open(R / "public/arrepiado/formas.bin", "rb").read(); n = struct.unpack("<I", b[:4])[0]; cab = json.loads(b[4:4 + n]); d = {}
    for k in ("cer_p", "cer_n", "cer_i", "cer_c"): c = cab[k]; d[k] = np.frombuffer(b, c["t"], int(np.prod(c["s"])), 4 + n + c["o"]).reshape(c["s"])
    return d
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as ex: d = {}; [d.update(f.result()) for f in [ex.submit(g) for g in (m_torso, m_pul, m_via, m_adu, m_estb, m_bebe, cerebro)]]
    salva(str(R / "public/soluco/formas.bin"), d); print({k: len(a) for k, a in d.items() if k.endswith("_i")})
