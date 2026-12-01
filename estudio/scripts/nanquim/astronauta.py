"""Mascote v3 do canal "Já imaginou se?": ASTRONAUTA de cartoon vintage, desenhado a nanquim em código.
Traje volumoso (papel), capacete de vidro redondo (o rosto aparece pelo vidro), mochila de oxigênio, luvas e botas
(petróleo), aro do capacete e detalhes em ocre, antena em forma de "?" (a assinatura da silhueta). SEM bigode: rosto
limpo e simpático. Recorte articulado (ombro, cotovelo, quadril, joelho, cabeça, corpo) com seeds fixas.
Coordenadas locais: origem no colarinho; centro do capacete em (0, −150), raio 150; pés em y≈425.
  astronauta(yaw, expr, pose, capacete=True, costas=False)   yaw 0 = frente, 0.5 = 3/4, 1 = perfil (olha para a direita)
"""
import math
from nanquim import PAL, tinta, forma, tubo, bolha, g, tracinhos

HC = (0, -150)   # centro do capacete
RH = 150         # raio do capacete
EXPR = {
    #                 abertura dos olhos (E, D)  pupila (dx,dy,escala)   sobrancelha: altura e ângulo (E, D)        boca          cabeça  extra
    "neutro":       dict(ab=(1.0, 1.0),   pup=(0, 0, 1.0),  bh=(0, 0),     ba=(-4, 4),    boca="sorriso",    incl=0,  extra=None),
    "medo":         dict(ab=(1.25, 1.25), pup=(0, 2, 0.7),  bh=(-10, -10), ba=(-24, 24),  boca="treme",      incl=-3, extra="gota"),
    "espanto":      dict(ab=(1.4, 1.4),   pup=(0, 0, 0.6),  bh=(-22, -22), ba=(-6, 6),    boca="O",          incl=0,  extra="raios"),
    "alegria":      dict(ab=(0.0, 0.0),   pup=(0, 0, 1.0),  bh=(-8, -8),   ba=(-8, 8),    boca="riso",       incl=4,  extra=None),
    "confusao":     dict(ab=(1.15, 0.8),  pup=(5, -2, 0.9), bh=(-18, 6),   ba=(-14, -10), boca="torta",      incl=8,  extra="duvida"),
    "determinacao": dict(ab=(0.68, 0.68), pup=(2, 1, 1.0),  bh=(9, 9),     ba=(17, -17),  boca="firme",      incl=-2, extra=None),
    "alivio":       dict(ab=(-1.0, -1.0), pup=(0, 0, 1.0),  bh=(-12, -12), ba=(-10, 10),  boca="sorrisinho", incl=5,  extra="sopro"),
}

def _olho(ex, ey, s, ab, pup, seed):
    P = lambda x, y: (ex + x * s, ey + y * s)
    if ab < 0:   # fechado de alívio: arco para baixo
        return tinta([P(-15, -3), P(-5, 6), P(6, 6), P(15, -3)], w=5.5 * s, seed=seed + "al", ponta=(0.15, 0.25))
    if ab <= 0.01:  # fechado feliz: arco para cima
        return tinta([P(-15, 5), P(-5, -6), P(6, -6), P(15, 5)], w=5.5 * s, seed=seed + "fe", ponta=(0.15, 0.25))
    rx, ry = 13 * min(ab, 1.12) * s, 16 * ab * s
    o = forma(bolha(ex, ey, rx, ry, seed + "b", 10, 0.04), "papel", seed + "o", contorno=3.2 * s, sombra=0, luz=0, tex=0, tom=2)
    px, py, ps = pup
    o += f'<circle cx="{ex + px * s:.1f}" cy="{ey + py * s:.1f}" r="{7.2 * ps * s:.1f}" fill="{PAL["tinta"][0]}"/>'
    o += f'<circle cx="{ex + (px - 2.5) * s:.1f}" cy="{ey + (py - 3) * s:.1f}" r="{2.2 * s:.1f}" fill="{PAL["papel"][2]}"/>'
    if ab < 0.9:  # olhar firme: pálpebra reta cortando o olho
        o += tinta([P(-17, -ry / s * 0.45), P(0, -ry / s * 0.62), P(17, -ry / s * 0.4)], w=6 * s, seed=seed + "pl", ponta=(0.08, 0.15))
    return o

def _sobrancelha(ex, ey, s, alt, ang, seed):
    a = math.radians(ang)
    P = [(ex + (x * math.cos(a) - y * math.sin(a)) * s, ey + alt + (x * math.sin(a) + y * math.cos(a)) * s) for x, y in [(-17, 3), (-4, -4), (8, -4), (18, 2)]]
    return tinta(P, w=7 * s, seed=seed, ponta=(0.12, 0.3))

def _boca(tipo, mx, my, seed):
    if tipo == "sorriso": return tinta([(mx - 20, my - 2), (mx - 8, my + 8), (mx + 8, my + 8), (mx + 20, my - 3)], w=4.5, seed=seed)
    if tipo == "sorrisinho":
        return tinta([(mx - 14, my), (mx, my + 7), (mx + 14, my - 1)], w=4.2, seed=seed)
    if tipo == "riso":
        boca = [(mx - 30, my - 8), (mx, my - 3), (mx + 30, my - 9), (mx + 22, my + 14), (mx, my + 24), (mx - 22, my + 14)]
        dentes = [(mx - 27, my - 7), (mx, my - 2), (mx + 27, my - 8), (mx + 23, my + 3), (mx, my + 7), (mx - 23, my + 3)]
        return (forma(boca, "tinta", seed, contorno=3, sombra=0, luz=0, tex=0) + forma(dentes, "papel", seed + "d", contorno=0, sombra=0, luz=0, tex=0, tom=2)
                + forma(bolha(mx + 2, my + 17, 10, 5, seed + "l", 7, 0.05), "ferrugem", seed + "l", contorno=0, sombra=0, luz=0, tex=0, tom=2))
    if tipo == "O": return forma(bolha(mx, my + 5, 12, 16, seed, 9, 0.05), "tinta", seed, contorno=0, sombra=0, luz=0, tex=0)
    if tipo == "treme":
        z = [(mx - 22 + k * 7.4, my + 3 + (4.5 if k % 2 else -4)) for k in range(7)]
        return (forma([(mx - 25, my - 4), (mx + 25, my - 5), (mx + 23, my + 11), (mx - 23, my + 12)], "papel", seed + "d", contorno=2.6, sombra=0, luz=0, tex=0, tom=2)
                + tinta(z, w=3.4, seed=seed, suave=False, ponta=(0.05, 0.05)))
    if tipo == "torta": return tinta([(mx - 18, my + 6), (mx - 7, my), (mx + 4, my + 6), (mx + 17, my - 5)], w=4.4, seed=seed)
    if tipo == "firme": return tinta([(mx - 19, my + 2), (mx, my + 3), (mx + 19, my)], w=5.2, seed=seed, ponta=(0.06, 0.1)) + tinta([(mx + 19, my), (mx + 24, my - 6)], w=3, seed=seed + "c")
    return ""

def cabeca(yaw=0.0, expr="neutro", seed="astrocab", costas=False):
    """cabeça (origem no centro da cabeça): rosto limpo, sem bigode"""
    E = EXPR[expr]; s = ""
    pts = bolha(yaw * 8, 0, 90, 96, seed, 12, 0.035)
    s += forma(pts, "papel", seed, contorno=5, sombra=16, luz=8, tex=0.5)
    if costas:
        cabelo = [(-88, -6), (-80, -60), (-40, -92), (10, -98), (58, -84), (86, -40), (90, 8), (70, 40), (30, 54), (-20, 56), (-64, 40)]
        s += forma(cabelo, "tinta", seed + "cab", contorno=4, sombra=12, luz=0, tex=0.5, tom=2)
        for k in range(5): s += tinta([(-50 + k * 25, -70 + abs(k - 2) * 8), (-46 + k * 24, 30 - abs(k - 2) * 6)], w=3, seed=f"{seed}fio{k}", op=0.7)
        s += tinta([(-30, 78), (0, 86), (30, 78)], w=3, seed=seed + "nuca")
        return s
    nx = yaw * 62
    # orelhas
    if yaw < 0.2: s = forma(bolha(-90, 8, 15, 22, seed + "oe", 8, 0.06), "papel", seed + "oe", contorno=4, sombra=5, luz=0, tex=0) + forma(bolha(90, 8, 15, 22, seed + "od", 8, 0.06), "papel", seed + "od", contorno=4, sombra=5, luz=0, tex=0) + s
    else:
        ox = -112 + yaw * 84
        s += forma(bolha(ox, 10, 15, 22, seed + "oe", 8, 0.06), "papel", seed + "oe", contorno=4, sombra=5, luz=0, tex=0) + tinta([(ox - 4, 2), (ox + 4, 10), (ox - 2, 18)], w=2.4, seed=seed + "oi")
    # cabelo: topete curto penteado para o lado (sépia)
    cabelo = [(-86 + yaw * 30, -22), (-78 + yaw * 20, -66), (-36, -96), (20, -100), (66, -80), (88 - yaw * 10, -40), (62 + yaw * 14, -52), (30 + yaw * 30, -62), (-10 + yaw * 40, -52), (-50 + yaw * 40, -40)]
    s += forma(cabelo, "tinta", seed + "cab", contorno=4, sombra=10, luz=0, tex=0.5, tom=2)
    s += tinta([(-20 + yaw * 30, -90), (0 + yaw * 30, -112), (26 + yaw * 20, -104)], w=5, seed=seed + "top", cor="tinta", tom=2)
    # rosto
    olhos = [(-34 + yaw * 62, -6, 1.0)] + ([(34 + yaw * 36, -6, 1 - 0.3 * yaw)] if yaw < 0.85 else [])
    for k, (ex, ey, es) in enumerate(olhos):
        s += _olho(ex, ey, es, E["ab"][k], E["pup"], f"{seed}o{k}")
        s += _sobrancelha(ex, ey - 22 - 8 * max(E["ab"][k] - 1, 0), es, E["bh"][k], E["ba"][k], f"{seed}s{k}")
        cx = ex + (-22 if k == 0 else 22) * (1 - yaw * (1 if k else 0.4))
        s += tracinhos((cx - 14, ey + 22, cx + 14, ey + 38), f"{seed}rub{k}", 7, cor="ferrugem", op=0.55, ang=20)
    if yaw > 0.8:  # perfil: o nariz sai do contorno do rosto
        s += forma(bolha(98, 16, 14, 13, seed + "nz", 8, 0.05), "papel", seed + "nariz", contorno=4, sombra=4, luz=0, tex=0)
    else:
        s += tinta([(nx - 3, 6), (nx + 8, 20), (nx - 4, 24)], w=3.6, seed=seed + "nz")
    s += _boca(E["boca"], yaw * 56, 46, seed + "boca")
    return g(s, 0, 0, E["incl"])

def _extras(expr, seed):
    ex = EXPR[expr]["extra"]; s = ""; cx, cy = HC
    if ex == "gota":
        for k, (x, y) in enumerate([(cx - 100, cy - 60), (cx + 96, cy - 30)]):
            s += forma([(x, y - 16), (x + 9, y + 3), (x, y + 13), (x - 9, y + 3)], "petroleo", f"{seed}g{k}", contorno=2.6, sombra=0, luz=3, tex=0, tom=2)
    if ex == "raios":
        for k, a in enumerate((-150, -120, -60, -30)):
            r = math.radians(a)
            s += tinta([(cx + math.cos(r) * (RH + 18), cy + math.sin(r) * (RH + 18)), (cx + math.cos(r) * (RH + 58), cy + math.sin(r) * (RH + 58))], w=7, seed=f"{seed}r{k}", ponta=(0.0, 0.7))
    if ex == "duvida":
        x, y = cx + RH + 26, cy - RH + 10
        s += tinta([(x - 14, y - 22), (x, y - 40), (x + 18, y - 28), (x + 8, y - 8), (x + 2, y + 6)], w=7, seed=seed + "q") + f'<circle cx="{x + 2}" cy="{y + 24}" r="5" fill="{PAL["tinta"][0]}"/>'
    if ex == "sopro":
        x, y = cx + RH + 14, cy + 70
        s += tinta([(x, y), (x + 16, y - 10), (x + 34, y - 4), (x + 40, y + 12), (x + 22, y + 18), (x + 6, y + 12)], w=3.6, seed=seed + "sp", fechado=True)
        s += tinta([(x + 48, y - 18), (x + 58, y - 26)], w=3, seed=seed + "sp2")
    return s

def antena(seed="astroant"):
    """a assinatura: antena curta que dobra como o gancho de um "?" com a bolinha ocre fazendo o ponto"""
    x, y = HC[0] + 34, HC[1] - RH + 6
    s = tinta([(x, y), (x + 4, y - 34), (x + 28, y - 58), (x + 54, y - 46), (x + 52, y - 22), (x + 36, y - 14)], w=7, seed=seed, ponta=(0.04, 0.12))
    s += forma(bolha(x + 36, y + 6, 11, 11, seed + "b", 9, 0.06), "ocre", seed + "b", contorno=3, sombra=3, luz=2, tex=0)
    return s + forma(bolha(x, y + 2, 12, 7, seed + "p", 8, 0.05), "ocre", seed + "p", contorno=2.6, sombra=0, luz=0, tex=0, tom=1)

def capacete_fundo(seed="astrocap"):
    """o fundo do vidro (por trás da cabeça): petróleo claro, para o rosto de papel saltar"""
    return forma(bolha(HC[0], HC[1], RH, RH, seed, 28, 0.006), "petroleo", seed + "f", contorno=0, sombra=22, luz=0, tex=0.25, cores=(PAL["petroleo"][2], PAL["petroleo"][0], PAL["petroleo"][2]), op=0.55)
def capacete_vidro(seed="astrocap"):
    """o vidro por cima: contorno a tinta, reflexos de papel-luz e o aro ocre"""
    cx, cy = HC; s = ""
    arc = lambda a0, a1, r, n=9: [(cx + math.cos(math.radians(a0 + (a1 - a0) * k / (n - 1))) * r, cy + math.sin(math.radians(a0 + (a1 - a0) * k / (n - 1))) * r) for k in range(n)]
    s += tinta(arc(200, 248, RH - 20), w=11, seed=seed + "r1", cor="papel", tom=2, ponta=(0.2, 0.3))
    s += tinta(arc(256, 268, RH - 20, 4), w=8, seed=seed + "r2", cor="papel", tom=2, ponta=(0.3, 0.3))
    s += tinta(arc(20, 50, RH - 16, 6), w=6, seed=seed + "r3", cor="papel", tom=2, ponta=(0.3, 0.3), op=0.8)
    s += tinta(bolha(cx, cy, RH, RH, seed, 28, 0.006), w=7, seed=seed + "c", fechado=True)
    return s
def aro(yaw=0.0, seed="astroaro"):
    return forma(bolha(yaw * 6, 4, 104 - 8 * yaw, 24, seed, 12, 0.03), "ocre", seed, contorno=4.5, sombra=7, luz=4, tex=0.5)

def braco_sup(seed):
    return forma(tubo([(0, -8), (0, 45), (0, 95)], [80, 74, 68]), "papel", seed + "b", contorno=4.5, sombra=11, luz=6, tex=0.6)
def braco_ante(seed):
    s = forma(tubo([(0, -6), (0, 40), (0, 80)], [70, 66, 62]), "papel", seed + "a", contorno=4.5, sombra=10, luz=5, tex=0.6)
    for k in range(3): s += tinta([(-28, 8 + k * 9), (0, 12 + k * 9), (28, 8 + k * 9)], w=2.6, seed=f"{seed}san{k}", op=0.75)  # sanfona do cotovelo
    s += forma(tubo([(0, 72), (0, 90)], [68, 68]), "ocre", seed + "p", contorno=3.4, sombra=0, luz=0, tex=0, suave=False)
    s += forma(bolha(0, 120, 40, 41, seed + "m", 10, 0.05), "petroleo", seed + "luva", contorno=4.5, sombra=10, luz=5, tex=0.7)
    return s + tinta([(16, 102), (28, 122), (14, 138)], w=3, seed=seed + "dedo") + f'<circle cx="0" cy="0" r="5" fill="{PAL["tinta"][0]}"/>'
def _braco(ombro, a1, a2, seed):
    return g(braco_sup(seed) + g(braco_ante(seed), 0, 90, a2) + f'<circle cx="0" cy="0" r="5.5" fill="{PAL["tinta"][0]}"/>', ombro[0], ombro[1], a1)
def coxa(seed):
    return forma(tubo([(0, -8), (0, 24), (0, 50)], [106, 102, 96]), "papel", seed + "c", contorno=4.5, sombra=11, luz=6, tex=0.6)
def canela(seed, d=1):
    s = forma(tubo([(0, -6), (0, 20), (0, 44)], [96, 92, 90]), "papel", seed + "n", contorno=4.5, sombra=10, luz=5, tex=0.6)
    for k in range(3): s += tinta([(-38, 4 + k * 8), (0, 8 + k * 8), (38, 4 + k * 8)], w=2.6, seed=f"{seed}sj{k}", op=0.75)  # sanfona do joelho
    s += forma(tubo([(0, 36), (0, 52)], [96, 96]), "ocre", seed + "pb", contorno=3.4, sombra=0, luz=0, tex=0, suave=False)
    s += forma([(x * d, y) for x, y in [(-52, 48), (48, 46), (80, 86), (76, 112), (-56, 112)]], "petroleo", seed + "bota", contorno=4.5, sombra=11, luz=6, tex=0.7)
    return s + tinta([(-54 * d, 100), (0, 103), (76 * d, 100)], w=3.4, seed=seed + "sola") + f'<circle cx="0" cy="0" r="5" fill="{PAL["tinta"][0]}"/>'
def _perna(quadril, h, k, seed, d=1):
    return g(coxa(seed) + g(canela(seed, d), 0, 50, k), quadril[0], quadril[1], h)

def tronco(yaw=0.0, seed="astro", costas=False):
    sx = 1 - 0.16 * yaw
    pts = [(-92, 6), (92, 6), (136, 62), (142, 190), (112, 258), (-112, 258), (-142, 190), (-136, 62)]
    s = forma([(x * sx, y) for x, y in pts], "papel", seed + "t", contorno=6, sombra=24, luz=11, tex=0.8)
    s += tinta([(-128 * sx, 196), (0, 208), (128 * sx, 196)], w=3.2, seed=seed + "cinto") + tinta([(-124 * sx, 212), (0, 224), (124 * sx, 212)], w=2.6, seed=seed + "cinto2", op=0.8)
    if costas: return s
    px = yaw * 52  # painel do peito: petróleo com botões ocre e um mostrador
    s += forma([(px - 46, 70), (px + 46, 68), (px + 48, 138), (px - 44, 140)], "petroleo", seed + "painel", contorno=4, sombra=7, luz=4, tex=0.5)
    for k in range(3): s += forma(bolha(px - 26 + k * 16, 122, 6, 6, f"{seed}bt{k}", 7, 0.05), "ocre", f"{seed}bt{k}", contorno=2, sombra=0, luz=0, tex=0)
    s += forma(bolha(px + 22, 92, 14, 14, seed + "mo", 9, 0.04), "papel", seed + "mo", contorno=2.6, sombra=0, luz=0, tex=0, tom=2) + tinta([(px + 22, 92), (px + 30, 84)], w=2.6, seed=seed + "pont")
    s += tinta([(px - 34, 86), (px - 6, 85)], w=3, seed=seed + "fr1", cor="papel", tom=2) + tinta([(px - 34, 98), (px - 12, 97)], w=3, seed=seed + "fr2", cor="papel", tom=2)
    return s

def mochila(yaw=0.0, seed="astromoc", costas=False):
    """mochila de oxigênio: caixa petróleo com dois cilindros e a mangueira ocre até o capacete"""
    if costas:
        s = forma([(-104, 18), (104, 16), (110, 196), (-108, 198)], "petroleo", seed, contorno=5.5, sombra=18, luz=9, tex=0.8)
        for k, x in enumerate((-52, 52)):
            s += forma(tubo([(x, 34), (x, 110), (x, 180)], [62, 66, 62]), "petroleo", f"{seed}c{k}", contorno=4, sombra=9, luz=6, tex=0.6, tom=2)
            s += forma(bolha(x, 36, 31, 12, f"{seed}t{k}", 9, 0.04), "ocre", f"{seed}t{k}", contorno=3, sombra=0, luz=3, tex=0)
        s += tinta([(0, 22), (-16, -6), (-6, -30)], w=11, seed=seed + "mg") + tinta([(0, 22), (-16, -6), (-6, -30)], w=6, seed=seed + "mg", cor="ocre")
        return s + forma(bolha(0, 150, 16, 16, seed + "v", 9, 0.04), "ocre", seed + "v", contorno=3, sombra=3, luz=0, tex=0)
    if yaw < 0.2:  # de frente: só as pontas dos cilindros atrás dos ombros
        s = ""
        for k, x in enumerate((-104, 104)):
            s += forma(tubo([(x, -24), (x, 40), (x, 150)], [56, 60, 56]), "petroleo", f"{seed}c{k}", contorno=4.5, sombra=9, luz=5, tex=0.6)
            s += forma(bolha(x, -24, 28, 11, f"{seed}t{k}", 9, 0.04), "ocre", f"{seed}t{k}", contorno=3, sombra=0, luz=3, tex=0)
        return s
    x0 = -150 + 22 * (1 - yaw)
    s = forma([(x0 - 6 - 46 * yaw, 14), (x0 + 70, 10), (x0 + 74, 204), (x0 - 2 - 46 * yaw, 206)], "petroleo", seed, contorno=5.5, sombra=16, luz=8, tex=0.8)
    s += forma(bolha(x0 + 30 - 24 * yaw, 12, 36 + 16 * yaw, 13, seed + "t", 9, 0.04), "ocre", seed + "t", contorno=3, sombra=0, luz=3, tex=0)
    mg = [(x0 + 16 - 20 * yaw, 6), (x0 + 6 - 20 * yaw, -40), (x0 + 30, -70)]
    return s + tinta(mg, w=11, seed=seed + "mg") + tinta(mg, w=6, seed=seed + "mg", cor="ocre")

def ombros(yaw):
    sx = 1 - 0.16 * yaw
    return (-128 * sx + yaw * 104, 52), (128 * sx - yaw * 64, 50)   # (esquerdo = perto, direito = longe)
def quadris(yaw):
    sx = 1 - 0.16 * yaw
    return (-62 * sx + yaw * 16, 246), (62 * sx - yaw * 6, 246)

POSE0 = dict(bE=(9, 8), bD=(-9, -8), pE=(4, 0), pD=(-4, 0), corpo=0, cab=0)
def astronauta(yaw=0.0, expr="neutro", pose=None, capacete=True, costas=False, seed="astro"):
    p = {**POSE0, **(pose or {})}
    oE, oD = ombros(yaw); qE, qD = quadris(yaw)
    d = (lambda k: k) if yaw < 0.2 else (lambda k: 1)
    bE, bD = _braco(oE, *p["bE"], seed + "be"), _braco(oD, *p["bD"], seed + "bd")
    pE, pD = _perna(qE, *p["pE"], seed + "pe", d(-1)), _perna(qD, *p["pD"], seed + "pd", d(1))
    cab = g(cabeca(yaw, expr, seed + "cab", costas), HC[0] + yaw * 10, HC[1] + 14, p["cab"])
    cap = (capacete_fundo(seed + "cap") if capacete else "") + cab + ((capacete_vidro(seed + "cap") + antena(seed + "ant")) if capacete else "")
    pescoco = "" if capacete else forma([(-30, -50), (30, -50), (36, 6), (-36, 6)], "papel", seed + "pesc", contorno=4, sombra=6, luz=0, tex=0)
    if costas:
        s = pE + pD + tronco(0, seed, True) + bE + bD + mochila(0, seed + "moc", True) + pescoco + cap + aro(0, seed + "aro")
    elif yaw < 0.2:
        s = mochila(0, seed + "moc") + pE + pD + tronco(0, seed) + bD + bE + pescoco + cap + aro(0, seed + "aro")
    else:
        s = bD + mochila(yaw, seed + "moc") + pD + pE + tronco(yaw, seed) + bE + pescoco + cap + aro(yaw, seed + "aro")
    if capacete and not costas: s += _extras(expr, seed + "ex")
    return g(g(s, 0, -130), 0, 130, p["corpo"])  # o corpo todo gira em torno do meio do tronco

def silhueta(conteudo):
    return ('<defs><filter id="sil3" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.169  0 0 0 0 0.114  0 0 0 0 0.078  0 0 0 4 0"/></filter></defs>'
            f'<g filter="url(#sil3)">{conteudo}</g>')

# poses de AÇÃO do próximo vídeo
ACAO = {
    "caindo de cabeça": dict(yaw=0.0, expr="medo", pose=dict(corpo=172, bE=(128, 22), bD=(-124, -28), pE=(14, 24), pD=(-18, -30), cab=0)),
    "flutuando sem peso": dict(yaw=0.0, expr="confusao", pose=dict(corpo=-18, bE=(72, 34), bD=(-118, -40), pE=(30, 42), pD=(-36, -30), cab=6)),
    "freando e subindo de volta": dict(yaw=0.5, expr="determinacao", pose=dict(corpo=-12, bE=(38, -46), bD=(-44, -40), pE=(-58, 84), pD=(-34, 66), cab=-6)),
}
