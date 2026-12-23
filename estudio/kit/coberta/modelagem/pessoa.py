"""Pessoa adulta estilizada dormindo de lado (pijama claro de manga comprida) e bebê. uso: python3 pessoa.py <saida.bin>"""
import sys
import numpy as np
from base import *

PIJ, PIJ2, GOLA = hexc("#D3D6E4"), hexc("#B3B9D2"), hexc("#8E97B8")
PELE, PELE2, LABIO = hexc("#C98B66"), hexc("#D9775F"), hexc("#B0604F")
CAB, SOBR = hexc("#2A1B18"), hexc("#2A1B18")

# ------------------------------------------------------------ esqueleto (repouso e encolhido)
J = dict(s1=(0.02, .10, -.42), e1=(.235, .055, -.285), m1=(.315, .062, -.475),
         s2=(.035, .278, -.405), e2=(.205, .232, -.20), m2=(.330, .135, -.385),
         h1=(0, .095, .09), k1=(.27, .078, .40), t1=(.05, .062, .735),
         h2=(-.005, .242, .09), k2=(.335, .172, .345), t2=(.135, .150, .69))
J = {k: np.array(a, np.float32) for k, a in J.items()}
JE = {k: a.copy() for k, a in J.items()}
JE["k1"] = v(.380, .078, .15); JE["t1"] = v(.20, .062, .505)
JE["k2"] = v(.420, .178, .09); JE["t2"] = v(.275, .150, .455)
JE["m1"] = v(.205, .066, -.475); JE["m2"] = v(.225, .150, -.405); JE["e2"] = v(.215, .215, -.215)

def dobras(P, amp=1.0):
    q = P + 0.05 * np.stack([ruido_s(P, 9.0), ruido_s(P + 5, 9.0), ruido_s(P + 9, 9.0)], -1)
    a = ruido_s(q * v(1, 1, 1.7), 13.0); b = ruido_s(q * v(1.6, 1, 1.2) + 3, 26.0)
    return amp * (0.0060 * np.clip(1 - np.sqrt(a * a + .012), 0, 1) ** 1.6 + 0.0008 * b)

def pijama(P):
    d = elips(P, (-.01, .185, -.33), (.120, .150, .17))
    d = smin(d, elips(P, (-.012, .162, -.10), (.108, .135, .19)), .10)
    d = smin(d, elips(P, (-.03, .168, .09), (.128, .155, .155)), .09)
    d = smin(d, caps(P, (-.005, .21, -.46), (.0, .205, -.505), .066, .052), .035)       # gola
    for s, e, m in (("s1", "e1", "m1"), ("s2", "e2", "m2")):
        u = J[m] - J[e]; pun = J[e] + u * .74
        br = smin(caps(P, J[s], J[e], .069, .053), caps(P, J[e], pun, .053, .046), .03)
        d = smin(d, br, .045)
    for h, k, t in (("h1", "k1", "t1"), ("h2", "k2", "t2")):
        u = J[t] - J[k]; bar = J[k] + u * .84
        pe = smin(caps(P, J[h], J[k], .092, .069), caps(P, J[k], bar, .069, .059), .04)
        d = smin(d, pe, .04)
    return d - dobras(P)

def mao(P, pul, d, pal, lado):
    """mão relaxada: pul = pulso, d = direção dos dedos, pal = normal da palma, lado = para o polegar"""
    d = d / np.linalg.norm(d); pal = pal - d * (pal @ d); pal /= np.linalg.norm(pal); w = np.cross(d, pal) * lado
    c = pul + d * .045
    R = np.stack([d, pal, w], 1)
    r = elips(P, c, (.047, .0165, .036), R)
    for i in range(4):
        o = pul + d * (.078 + (.004 if i in (1, 2) else -.002)) + w * (.0255 - .0165 * i)
        L = (.028, .031, .029, .023)[i]
        a = o + d * L + pal * .007; b = a + d * L * .55 + pal * .017; e = b + d * .002 + pal * .013
        r = smin(r, smin(caps(P, o, a, .0092, .0085), smin(caps(P, a, b, .0085, .0080), caps(P, b, e, .0080, .0074), .004), .004), .006)
    o = pul + d * .022 + w * .026
    r = smin(r, smin(caps(P, o, o + d * .030 + w * .016 + pal * .012, .012, .0095), caps(P, o + d * .030 + w * .016 + pal * .012, o + d * .052 + w * .014 + pal * .022, .0095, .008), .005), .008)
    return r
def pe(P, t, fr, cima, lado):
    fr = fr / np.linalg.norm(fr); cima = cima - fr * (cima @ fr); cima /= np.linalg.norm(cima); w = np.cross(fr, cima) * lado
    R = np.stack([fr, cima, w], 1)
    r = elips(P, t - fr * .028 - cima * .018, (.036, .034, .029), R)
    r = smin(r, caps(P, t - cima * .008 + fr * .01, t + fr * .085 - cima * .030, .031, .022), .02)
    r = smin(r, elips(P, t + fr * .092 - cima * .036, (.045, .0165, .038), R), .02)
    for i in range(5):
        o = t + fr * (.128 - .0055 * i * i * .55) - cima * .038 + w * (.028 - .0140 * i)
        r = smin(r, caps(P, o, o + fr * .015, (.0125, .0098, .0092, .0085, .0080)[i], (.0115, .009, .0085, .008, .0075)[i]), .005)
    return r

# ------------------------------------------------------------ cabeça: eixos locais F (rosto), U (topo), L (lateral, para cima na cama)
def cabeca_base(C, giro, inc, s):
    """matriz local->mundo: colunas F,U,L"""
    F, U, L = v(1, 0, 0), v(0, 0, -1), v(0, 1, 0)
    M = np.stack([F, U, L], 1)
    # gira em torno do topo da cabeça para o rosto subir um pouco, e inclina
    M = rot("z", giro) @ M; M = rot("y", inc) @ M
    return np.asarray(C, np.float32), M.astype(np.float32), s
HC, HM, HS = cabeca_base((.035, .185, -.665), 24, 6, 1.10)
def loc(P, C=HC, M=HM, s=HS): return ((P - C) @ M) / s
def mundo(q, C=HC, M=HM, s=HS): return np.asarray(q, np.float32) * s @ M.T + C

OLH = (.0745, .004, .033)  # centro do olho (local; espelha em L)
def rosto(q):
    x, y, z = q[..., 0], q[..., 1], q[..., 2]; az = np.abs(z); qs = np.stack([x, y, az], -1)
    d = elips(q, (-.006, .028, 0), (.098, .096, .078))
    d = smin(d, elips(q, (.022, -.048, 0), (.066, .062, .056)), .05)
    d = smin(d, elips(q, (.052, -.092, 0), (.024, .017, .024)), .028)          # queixo
    d = smin(d, elips(qs, (.050, -.034, .036), (.030, .027, .024)), .030)       # bochechas
    d = smin(d, elips(qs, (.072, .030, .026), (.018, .010, .026)), .020)        # arcada
    d = smax(d, -elips(qs, (.098, .004, .033), (.016, .013, .019)), .018)       # órbita
    d = smin(d, elips(qs, OLH, (.0165, .0155, .0185)), .008)                    # pálpebra fechada
    n = smin(caps(q, (.084, .012, 0), (.103, -.024, 0), .0075, .0105), elips(q, (.103, -.027, 0), (.0135, .0105, .0125)), .012)
    n = smin(n, elips(qs, (.092, -.031, .0115), (.010, .0075, .0065)), .006)
    d = smin(d, n, .012)
    d = smin(d, elips(q, (.082, -.0565, 0), (.0125, .0055, .0205)), .007)       # lábios
    d = smin(d, elips(q, (.080, -.0665, 0), (.0125, .0062, .0165)), .006)
    d = smax(d, -caps(qs, (.098, -.0610, 0), (.082, -.0592, .021), .0016, .0010), .003)
    # orelha
    o = elips(qs, (-.014, .000, .0755), (.017, .026, .0095)); o = smax(o, -elips(qs, (-.010, .001, .0855), (.0095, .0165, .0075)), .005)
    d = smin(d, o, .008)
    return d
def pele_cab(P):
    d = rosto(loc(P)) * HS
    p0 = mundo((-.020, -.055, 0)); return smin(d, caps(P, p0, (-.005, .200, -.47), .045, .050), .03)
def cor_rosto(V):
    q = loc(V); az = np.abs(q[:, 2]); C = np.tile(PELE, (len(V), 1))
    g = lambda c, r: np.exp(-(((np.stack([q[:, 0], q[:, 1], az], -1) - v(*c)) / v(*r)) ** 2).sum(-1))[:, None]
    C = C + (PELE2 - C) * (.42 * g((.072, -.032, .046), (.03, .02, .022)) + .32 * g((.112, -.028, 0), (.018, .012, .013)) + .30 * g((-.01, 0, .09), (.03, .03, .012)))
    m = np.clip(1.5 - ((q[:, 1] + .0608) / .0098) ** 2 - (q[:, 2] / .0195) ** 2, 0, 1) * (q[:, 0] > .078); m = np.clip(m * 2.2, 0, 1)[:, None]
    return C + (LABIO - C) * m * .8

def tubo(pts, rs, lados=8):
    pts = np.asarray(pts, np.float32); T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
    V, N, F = [], [], []; up = v(.3, .9, .2)
    for i, (p, t, r) in enumerate(zip(pts, T, rs)):
        a = np.cross(t, up); a /= np.linalg.norm(a); b = np.cross(t, a)
        for k in range(lados):
            w = 2 * np.pi * k / lados; n = a * np.cos(w) + b * np.sin(w); V.append(p + n * r); N.append(n)
    for i in range(len(pts) - 1):
        for k in range(lados):
            a, b = i * lados + k, i * lados + (k + 1) % lados; F += [(a, a + lados, b), (b, a + lados, b + lados)]
    return np.array(V, np.float32), np.array(N, np.float32), np.array(F, np.uint32)

def na_pele(q, fn):  # projeta ponto local na superfície do rosto
    q = np.array(q, np.float32)
    for _ in range(12):
        e = 1e-3; g = np.array([fn(q + e * np.eye(3, dtype=np.float32)[i]) - fn(q - e * np.eye(3, dtype=np.float32)[i]) for i in range(3)]) / (2 * e)
        q = q - g * fn(q) / max(1e-6, g @ g)
    return q, g / np.linalg.norm(g)
def tracos(fn, olho, sob, s_mundo, rl=.0021, rs=.0036, arco=.0055):
    """cílios (arco da pálpebra fechada) e sobrancelhas"""
    cil, sbr = [], []
    ox, oy, oz = olho
    for lado in (1, -1):
        a = []
        for t in np.linspace(-1, 1, 15):
            p, n = na_pele((ox + .02, oy - .0062 + .0062 * t * t, lado * (oz + .0165 * t)), fn); a.append(p + n * .0008)
        r = rl * (1 - .55 * np.abs(np.linspace(-1, 1, 15)) ** 2)
        V, N, F = tubo(mundo_s(a, s_mundo), r * s_mundo[2]); cil.append((V, N, F, SOBR))
        a = []
        for t in np.linspace(-1, 1, 13):
            p, n = na_pele((sob[0], sob[1] + arco * (1 - t * t) - .0025 * t, lado * (sob[2] + .0195 * t)), fn); a.append(p + n * .0012)
        r = rs * (.35 + .65 * np.sqrt(np.clip(1 - (np.linspace(-1, 1, 13) * .97) ** 2, 0, 1)))
        V, N, F = tubo(mundo_s(a, s_mundo), r * s_mundo[2]); sbr.append((V, N, F, SOBR))
    return cil, sbr
def mundo_s(a, S): return np.asarray(a, np.float32) * S[2] @ S[1].T + S[0]

def mechas(seed, n):
    """mechas de cabelo: polilinhas do redemoinho até a linha do cabelo (local da cabeça)"""
    R = np.random.RandomState(seed); L = []
    c0 = v(-.055, .080, .012)
    for i in range(n):
        a = 2 * np.pi * (i + R.uniform(-.3, .3)) / n * 1.0 + (0 if i < n // 2 else np.pi / n)
        fr = np.cos(a); comp = (1.15 if fr > .35 else 1.62) * R.uniform(.88, 1.08)
        if i % 2: comp *= .66
        e1 = v(np.cos(a), .0, np.sin(a)); up = v(-.45, .88, .05); up /= np.linalg.norm(up)
        e1 = e1 - up * (e1 @ up); e1 /= np.linalg.norm(e1); e2 = np.cross(up, e1)
        pts = []; tw = R.uniform(.25, .6)
        for t in np.linspace(0, 1, 9):
            th = .08 + comp * t; ph = tw * t * t
            d = up * np.cos(th) + (e1 * np.cos(ph) + e2 * np.sin(ph)) * np.sin(th)
            raio = 1.0 + .05 * np.sin(np.pi * t) + (.02 if i % 2 else 0)
            pts.append(v(-.010, .022, 0) + d * v(.108, .108, .090) * raio)
        w = R.uniform(.013, .019); L.append((np.array(pts), w))
    return L
MEC = mechas(5, 46)
def cabelo_loc(q):
    d = elips(q, (-.018, .030, 0), (.104, .102, .088))
    # corta o rosto e abaixo da nuca/orelha
    corte = smax((q[..., 0] - .038) - .55 * np.clip(q[..., 1] - .045, 0, 1) * 1.6, -(q[..., 1] - .098) , .03)
    cx = np.minimum(q[..., 0] - .030 - 1.1 * np.clip(q[..., 1] - .03, 0, .06), 1)
    d = smax(d, cx, .02); d = smax(d, -(q[..., 1] + .055), .02)
    d = smax(d, -elips(np.stack([q[..., 0], q[..., 1], np.abs(q[..., 2])], -1), (-.006, -.010, .088), (.026, .034, .03)), .01)
    for pts, w in MEC:
        m = None
        lo, hi = pts.min(0) - .05, pts.max(0) + .05
        for k in range(len(pts) - 1):
            r0, r1 = [w * (np.sin(np.pi * min(1, .12 + .88 * x)) ** .6 * .9 + .1) for x in (k / 8, (k + 1) / 8)]
            c = caps(q, pts[k], pts[k + 1], r0, r1); m = c if m is None else np.minimum(m, c)
        d = smin(d, m, .0045)
    # fios finos
    return d - .0009 * np.sin(260 * (q[..., 2] * .8 + .25 * q[..., 1]) + 6 * ruido_s(q, 24.))
def cabelo(P): return cabelo_loc(loc(P)) * HS

def cabelo_simples(P): return elips(loc(P), (-.018, .030, 0), (.120, .118, .102)) * HS

# ------------------------------------------------------------ olhos entreabertos (S03): globo + pálpebra móvel
def esfera(r, nu=24, nv=16, v0=0., v1=np.pi):
    V, F = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            a, b = 2 * np.pi * i / nu, v0 + (v1 - v0) * j / nv; V.append((r * np.cos(b), r * np.sin(b) * np.cos(a), r * np.sin(b) * np.sin(a)))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i; F += [(a, a + 1, a + nu + 1), (a + 1, a + nu + 2, a + nu + 1)]
    V = np.array(V, np.float32); return V, V / r, np.array(F, np.uint32)

# ------------------------------------------------------------ pesos por osso para a pose encolhida
OSSOS = [("s1", "e1"), ("e1", "m1"), ("s2", "e2"), ("e2", "m2"), ("h1", "k1"), ("k1", "t1"), ("h2", "k2"), ("k2", "t2")]
def alinha(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); c = np.cross(a, b); d = a @ b
    K = np.array([[0, -c[2], c[1]], [c[2], 0, -c[0]], [-c[1], c[0], 0]]); return np.eye(3) + K + K @ K / (1 + d)
def encolhe(V):
    D = [np.minimum(caps(V, (-.02, .2, -.4), (-.02, .18, .06), .15, .14), 9)]; X = [V.copy()]
    raio = [.06, .05, .06, .05, .085, .065, .085, .065]
    for (a, b), r in zip(OSSOS, raio):
        fim = J[b] + (J[b] - J[a]) * (0.6 if b[0] in "mt" else 0)
        D.append(caps(V, J[a], fim, r, r)); R = alinha(J[b] - J[a], JE[b] - JE[a]); X.append((V - J[a]) @ R.T.astype(np.float32) + JE[a])
    W = np.exp(-np.stack(D, 0) / .012); 
    W = W / W.sum(0); return sum(w[:, None] * x for w, x in zip(W, X)).astype(np.float32)

def main(saida):
    d = {}
    V, N, F = malha(pijama, (-.20, -.01, -.58), (.46, .42, .78), .0052)
    # listras finas ao longo do corpo + punho, barra e gola em azul-acinzentado
    C = np.tile(PIJ, (len(V), 1))
    # (peso contínuo: a borda da cor fica lisa, sem dentes na malha)
    rampa = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
    def faixa(a, b, t0, r): t = ((V - J[a]) @ (J[b] - J[a])) / ((J[b] - J[a]) @ (J[b] - J[a])); return rampa(t, t0 - .025, t0 + .025) * rampa(-caps(V, J[a], J[b], r, r), -.022, -.008)
    e = np.zeros(len(V))
    for a, b, t0, r in (("e1", "m1", .70, .054), ("e2", "m2", .70, .054), ("k1", "t1", .84, .066), ("k2", "t2", .84, .066)): e = np.maximum(e, faixa(a, b, t0, r))
    e = np.maximum(e, rampa(-V[:, 2], .502, .512))
    C = C + (np.asarray(GOLA) - np.asarray(PIJ)) * e[:, None]
    d.update(empacota("pij", V, N, F, C)); d["pij_e"] = encolhe(V) - V
    print("pijama", len(V), len(F))
    ms = []
    fd = lambda m, e: J[m] - J[e]
    m1 = lambda P: smin(mao(P, J["e1"] + fd("m1", "e1") * .86, fd("m1", "e1") + v(.02, 0, 0), v(-.3, .9, 0), 1), caps(P, J["e1"] + fd("m1", "e1") * .6, J["e1"] + fd("m1", "e1") * .9, .030, .024), .02)
    m2 = lambda P: smin(mao(P, J["e2"] + fd("m2", "e2") * .86, fd("m2", "e2") + v(.0, -.05, 0), v(-.4, -.8, 0), -1), caps(P, J["e2"] + fd("m2", "e2") * .6, J["e2"] + fd("m2", "e2") * .9, .030, .024), .02)
    for f_, j in ((m1, "m1"), (m2, "m2")):
        c = J[j]; a = malha(f_, c - .15, c + .15, .0026); a = (a[0], a[1], a[2][a[0][a[2]][..., 2].min(1) > -.520]); ms.append((*a, PELE))  # ponta dos dedos dentro do travesseiro fica de fora
    p1 = lambda P: smin(pe(P, J["t1"], v(.45, .02, .85), v(.8, 0, -.5), 1), caps(P, J["k1"] + (J["t1"] - J["k1"]) * .6, J["t1"], .042, .030), .02)
    p2 = lambda P: smin(pe(P, J["t2"], v(.50, -.10, .85), v(.8, .05, -.5), -1), caps(P, J["k2"] + (J["t2"] - J["k2"]) * .6, J["t2"], .042, .030), .02)
    for f_, j in ((p1, "t1"), (p2, "t2")):
        c = J[j]; a = malha(f_, c - v(.15, .1, .16), c + v(.17, .1, .2), .0032); ms.append((*a, PELE))
    V, N, F, C = junta(ms); d.update(empacota("mp", V, N, F, C)); d["mp_e"] = encolhe(V) - V
    V, N, F = malha(pele_cab, HC - v(.15, .13, .16), HC + v(.17, .13, .24), .0023); print("rosto", len(V))
    d.update(empacota("cab", V, N, F, cor_rosto(V)))
    V, N, F = malha(cabelo, HC - .17, HC + .17, .0026); print("cabelo", len(V)); d.update(empacota("fio", V, N, F, np.tile(CAB, (len(V), 1)) * (1 + .5 * ruido_s(loc(V) * v(1, 1, 1), 60.)[:, None])))
    S = (HC, HM, HS)
    cil, sbr = tracos(rosto, OLH, (.115, .0375, .033), S)
    V, N, F, C = junta(cil); d.update(empacota("cil", V, N, F, C)); V, N, F, C = junta(sbr); d.update(empacota("sbr", V, N, F, C))
    # referências para o three
    d["ref_cab"] = np.concatenate([HC, HM.T.reshape(-1), [HS]]).astype(np.float32)
    d["ref_juntas"] = np.stack([J[k] for k in ("m1", "m2", "t1", "t2")])
    salva(saida, d)
if __name__ == "__main__": main(sys.argv[1])
