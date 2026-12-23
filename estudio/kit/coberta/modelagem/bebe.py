"""Bebê estilizado e sereno, deitado de barriga para cima no berço (colchão em y=0, cabeça em -z). uso: python3 bebe.py <saida.bin>"""
import sys
from base import *
import pessoa as P0
from pessoa import tracos, tubo, mundo_s
PELE, ROSA, LABIO, ROUPA, BARRA, CAB = hexc("#DDA681"), hexc("#E88A74"), hexc("#C9705F"), hexc("#E4E7F1"), hexc("#B9C0DA"), hexc("#4A2F25")
# cabeça: rosto para cima, virado um pouco para +x (câmera) e para os pés
F = v(.42, .86, .29); F /= np.linalg.norm(F); U = v(0, 0, -1) - F * (v(0, 0, -1) @ F); U /= np.linalg.norm(U); L = np.cross(F, U)
C, M, S = v(.01, .092, -.165), np.stack([F, U, L], 1).astype(np.float32), 1.0
loc = lambda P: ((P - C) @ M) / S
OLH = (.0655, -.008, .029)
def rosto(q):
    az = np.abs(q[..., 2]); qs = np.stack([q[..., 0], q[..., 1], az], -1)
    d = elips(q, (-.008, .012, 0), (.082, .078, .078)); d = smin(d, elips(q, (.012, -.030, 0), (.060, .046, .060)), .04)
    d = smin(d, elips(qs, (.040, -.030, .036), (.032, .026, .028)), .025)
    d = smax(d, -elips(qs, (.088, -.004, .029), (.012, .012, .018)), .018); d = smin(d, elips(qs, OLH, (.0135, .0125, .0160)), .009)
    d = smin(d, elips(q, (.078, -.0215, 0), (.0095, .0078, .0095)), .009); d = smin(d, elips(q, (.061, -.0625, 0), (.017, .010, .016)), .016)
    d = smin(d, elips(q, (.0705, -.0415, 0), (.0085, .0040, .0115)), .005); d = smin(d, elips(q, (.0685, -.0485, 0), (.0085, .0042, .0095)), .005)
    o = elips(qs, (-.010, -.008, .078), (.013, .018, .008)); o = smax(o, -elips(qs, (-.007, -.008, .086), (.007, .011, .006)), .004); return smin(d, o, .007)
def cab(P): return smin(rosto(loc(P)), caps(P, (.0, .07, -.12), (0, .062, -.08), .034, .036), .02)
def fio(P):
    q = loc(P); d = elips(q, (-.010, .014, 0), (.0835, .0800, .0800)); d = smax(d, (q[..., 0] - .030) - 1.0 * np.clip(q[..., 1] - .055, -.05, .05), .02); d = smax(d, -(q[..., 1] + .010), .02)
    a = np.arctan2(q[..., 2], q[..., 1] - .05); d = d - .0012 * np.sin(a * 26 + 3 * ruido_s(q, 25.))
    return smin(d, smin(caps(q, (.030, .082, .004), (.052, .092, -.006), .0085, .005), caps(q, (.052, .092, -.006), (.058, .084, -.018), .005, .002), .004), .012)
def roupa(P):
    d = elips(P, (0, .066, .01), (.078, .066, .115)); d = smin(d, elips(P, (0, .066, .10), (.082, .066, .085)), .05)
    for s in (1, -1):
        d = smin(d, smin(caps(P, (s * .055, .066, -.055), (s * .125, .046, -.062), .032, .028), caps(P, (s * .125, .046, -.062), (s * .135, .045, -.130), .028, .024), .02), .02)
        d = smin(d, smin(caps(P, (s * .040, .062, .14), (s * .085, .075, .20), .040, .034), caps(P, (s * .085, .075, .20), (s * .045, .040, .265), .034, .028), .03), .03)
        d = smin(d, elips(P, (s * .040, .050, .285), (.026, .032, .026)), .015)
    return d - .0022 * (1 - np.abs(ruido_s(P + 2, 26.0))) ** 2
def maos(P):
    r = None
    for s in (1, -1):
        c = v(s * .137, .047, -.165); m = elips(P, c, (.021, .020, .023))
        for i in range(4): a = c + v(s * (-.012 + .008 * i), .014, -.016); m = smin(m, caps(P, a, a + v(0, .003, .013), .0062, .006), .003)
        m = smin(m, caps(P, c + v(-s * .017, .006, .002), c + v(-s * .006, .018, -.004), .0065, .006), .003); r = m if r is None else np.minimum(r, m)
    return r
def cor(V):
    q = loc(V); az = np.abs(q[:, 2]); Q = np.stack([q[:, 0], q[:, 1], az], -1)
    g = lambda c, r: np.exp(-(((Q - v(*c)) / v(*r)) ** 2).sum(-1))[:, None]
    X = np.tile(PELE, (len(V), 1)); X = X + (ROSA - X) * (.55 * g((.062, -.030, .042), (.03, .017, .018)) + .3 * g((.088, -.021, 0), (.012, .009, .010)))
    m = np.clip((1.3 - ((q[:, 1] + .0450) / .0065) ** 2 - (q[:, 2] / .0115) ** 2) * 2, 0, 1) * (q[:, 0] > .066); return X + (LABIO - X) * m[:, None] * .75
def main(s):
    d = {}
    a = malha(roupa, (-.20, -.01, -.18), (.20, .16, .34), .0034); X = np.tile(ROUPA, (len(a[0]), 1)); V = a[0]
    X[(V[:, 2] < -.112) & (np.abs(V[:, 0]) > .1)] = BARRA; d.update(empacota("brp", *a, X))
    d.update(empacota("bmo", *malha(maos, (-.18, .0, -.21), (.18, .10, -.12), .0020), None))
    a = malha(cab, C - v(.11, .10, .11), C + v(.11, .11, .12), .0019); d.update(empacota("bcab", *a, cor(a[0])))
    a = malha(fio, C - .12, C + .12, .0021); d.update(empacota("bfio", *a, np.tile(CAB, (len(a[0]), 1))))
    cil, sbr = tracos(rosto, OLH, (.085, .0185, .029), (C, M, S), .0015, .0011, .0022)
    d.update(empacota("bcil", *junta(cil))); d.update(empacota("bsbr", *junta(sbr)))
    d["ref_bcab"] = np.concatenate([C, M.T.reshape(-1), [S]]).astype(np.float32); salva(s, d)
if __name__ == "__main__": main(sys.argv[1])
