"""Protagonista do canal (nome provisório: SEU QUESITO): recorte articulado desenhado a nanquim.
Assinatura da silhueta: o GORRO-INTERROGAÇÃO (gorro de ferrugem que sobe, dobra e desce como o gancho de um "?",
com o pompom ocre fazendo o ponto). Cabeça grande e irregular, nariz de batata, bigodão, olhos pequenos e semicerrados.
Tudo em coordenadas locais (origem no pescoço; pés em y≈424; topo do gorro em y≈-500). Seeds fixas: a linha não treme.
  personagem(yaw, expr, pose)   yaw 0 = frente, 0.5 = três quartos, 1 = perfil (olhando para a direita)
"""
import math
from nanquim import PAL, tinta, forma, tubo, bolha, g, tracinhos, catmull, R

# cores do rubor e da língua (os sprites de vídeo trocam: nos vídeos a ferrugem é reservada ao gorro)
RUBOR = ("ferrugem", 0.7)
LINGUA = ("ferrugem", 0)

EXPR = {
    #            abertura (olho E, D)  pupila       sobrancelha: altura (E,D) e ângulo (E,D)   boca      bigode  cabeça  gorro
    "neutro":      dict(ab=(0.40, 0.40), pup=(0, 0),  bh=(0, 0),     ba=(4, -4),    boca="nada",  big=0,   incl=0,  gorro=0),
    "curioso":     dict(ab=(0.50, 0.95), pup=(7, -2), bh=(4, -24),   ba=(8, -14),   boca="o",     big=-3,  incl=7,  gorro=0),
    "espantado":   dict(ab=(1.30, 1.30), pup=(0, 0),  bh=(-28, -28), ba=(-8, 8),    boca="O",     big=-9,  incl=0,  gorro=-26),
    "apavorado":   dict(ab=(1.35, 1.10), pup=(-3, 3), bh=(-12, -12), ba=(-24, 24),  boca="treme", big=12,  incl=-3, gorro=-10),
    "triunfante":  dict(ab=(0.0, 0.0),   pup=(0, 0),  bh=(-16, -16), ba=(-10, 10),  boca="riso",  big=-14, incl=-7, gorro=0),
    "desconfiado": dict(ab=(0.22, 0.55), pup=(9, 1),  bh=(12, -8),   ba=(14, -4),   boca="torta", big=5,   incl=-6, gorro=0),
}

def _olho(ex, ey, s, ab, pup, seed):
    o = ""
    P = lambda x, y: (ex + x * s, ey + y * s)
    if ab < 0:  # piscando: pálpebra fechada
        return (tinta([P(-21, 3), P(-7, 9), P(8, 9), P(21, 2)], w=6 * s, seed=seed + "pk", ponta=(0.1, 0.2))
                + tinta([P(-15, 15), P(0, 21), P(15, 14)], w=2.6 * s, seed=seed + "bolsa"))
    if ab <= 0.01:  # fechado feliz: arco para cima
        return tinta([P(-18, 6), P(-6, -7), P(8, -7), P(19, 5)], w=6 * s, seed=seed + "f", ponta=(0.15, 0.25))
    if ab > 0.6:  # arregalado: branco do olho + pupila pequena
        rx, ry = 17 * ab * s, 15 * ab * s
        o += forma(bolha(ex, ey, rx, ry, seed + "b", 9, 0.06), "papel", seed + "o", contorno=3.6 * s, sombra=0, luz=0, tex=0, tom=2)
        o += f'<circle cx="{ex + pup[0] * s:.1f}" cy="{ey + pup[1] * s:.1f}" r="{5.2 * s:.1f}" fill="{PAL["tinta"][0]}"/>'
        o += tinta([P(-rx / s - 3, -4), P(0, -ry / s - 5), P(rx / s + 4, -3)], w=4.5 * s, seed=seed + "p")
    else:  # semicerrado: pupila cortada pela pálpebra pesada
        o += f'<circle cx="{ex + pup[0] * s:.1f}" cy="{ey + (4 + pup[1]) * s:.1f}" r="{7 * s:.1f}" fill="{PAL["tinta"][0]}"/>'
        cai = (0.6 - ab) * 14
        o += forma([P(-22, 3), P(-10, -12), P(8, -13), P(22, 0), P(8, -2 + cai), P(-10, -1 + cai)], "papel", seed + "pl", contorno=0, sombra=0, luz=0, tex=0, tom=1)
        o += tinta([P(-23, 4), P(-9, -1 + cai), P(8, -2 + cai), P(23, 1)], w=6.5 * s, seed=seed + "p", ponta=(0.08, 0.2))
        o += tinta([P(-21, 1), P(-9, -13), P(9, -14), P(21, -2)], w=2.6 * s, seed=seed + "p2")
    o += tinta([P(-15, 15), P(0, 21), P(15, 14)], w=2.6 * s, seed=seed + "bolsa")          # bolsa embaixo do olho
    o += tinta([P(24, 6), P(33, 3)], w=2.2 * s, seed=seed + "r1") + tinta([P(24, 11), P(32, 13)], w=2.0 * s, seed=seed + "r2")  # pés de galinha
    return o

def _sobrancelha(ex, ey, s, alt, ang, seed):
    pts = [(-27, 4), (-9, -6), (10, -6), (28, 3)]
    a = math.radians(ang)
    P = [(ex + (x * math.cos(a) - y * math.sin(a)) * s, ey + alt + (x * math.sin(a) + y * math.cos(a)) * s) for x, y in pts]
    return tinta(P, w=12 * s, seed=seed, ponta=(0.12, 0.3)) + tinta([(P[1][0], P[1][1] - 7 * s), (P[2][0] + 4, P[2][1] - 9 * s)], w=3 * s, seed=seed + "f")

def _boca(tipo, mx, my, seed):
    if tipo == "nada": return tinta([(mx - 14, my + 2), (mx, my + 6), (mx + 15, my + 1)], w=3.2, seed=seed)
    if tipo == "o": return forma(bolha(mx, my + 4, 13, 15, seed, 8, 0.08), "tinta", seed, contorno=0, sombra=0, luz=0, tex=0)
    if tipo == "O":
        return (forma(bolha(mx, my + 14, 25, 33, seed, 9, 0.06), "tinta", seed, contorno=0, sombra=0, luz=0, tex=0)
                + forma(bolha(mx + 2, my + 32, 13, 9, seed + "l", 7, 0.05), LINGUA[0], seed + "l", contorno=0, sombra=0, luz=0, tex=0, tom=LINGUA[1]))
    if tipo == "treme":
        z = [(mx - 44 + k * 11, my + 6 + (7 if k % 2 else -6)) for k in range(9)]
        return (forma([(mx - 48, my - 2), (mx + 48, my - 4), (mx + 44, my + 20), (mx - 44, my + 22)], "papel", seed + "d", contorno=3, sombra=0, luz=0, tex=0, tom=2)
                + tinta(z, w=4.5, seed=seed, suave=False, ponta=(0.05, 0.05)))
    if tipo == "riso":
        boca = [(mx - 56, my - 14), (mx, my - 4), (mx + 56, my - 16), (mx + 40, my + 30), (mx, my + 46), (mx - 40, my + 30)]
        dentes = [(mx - 52, my - 12), (mx, my - 3), (mx + 52, my - 14), (mx + 44, my + 8), (mx, my + 16), (mx - 44, my + 9)]
        s = forma(boca, "tinta", seed, contorno=3, sombra=0, luz=0, tex=0) + forma(dentes, "papel", seed + "d", contorno=0, sombra=0, luz=0, tex=0, tom=2)
        for k in (-26, -8, 10, 28): s += tinta([(mx + k, my - 6), (mx + k + 1, my + 12)], w=2, seed=f"{seed}t{k}")
        return s
    if tipo == "torta":
        return tinta([(mx - 30, my + 12), (mx - 6, my + 8), (mx + 18, my - 2), (mx + 34, my - 12)], w=5, seed=seed) + tinta([(mx + 34, my - 12), (mx + 40, my - 4)], w=3, seed=seed + "g")
    return ""

def _asa(dirx, esc, seed):
    pts = [(0, -8), (52, -18), (118, 10), (152, 60), (100, 40), (44, 34), (0, 22)]
    P = [(x * esc * dirx, y * (0.7 + 0.3 * esc)) for x, y in pts]
    s = forma(P, "tinta", seed, contorno=2.5, sombra=0, luz=5, tex=0)
    for k, (dx, dy) in enumerate([(158, 74), (146, 78), (132, 70)]):  # fiapos na ponta
        s += tinta([(110 * esc * dirx, 36), (dx * esc * dirx, dy * (0.7 + 0.3 * esc))], w=3, seed=f"{seed}f{k}", ponta=(0.0, 0.6))
    return s

def pompom(seed="gorro"):
    return (tinta([(120, -222), (112, -200), (116, -180)], w=3, seed=seed + "fio")
            + forma(bolha(116, -150, 31, 31, seed + "pp", 13, 0.16), "ocre", seed + "p", contorno=4.5, sombra=10, luz=6, tex=1.6))

def gorro(seed="gorro", dy=0.0, com_pompom=True):
    centro = [(0, -112), (-24, -200), (-8, -285), (50, -345), (125, -348), (172, -296), (156, -240), (120, -222)]
    cone = tubo(centro, [268, 204, 140, 100, 74, 54, 38, 20])
    s = forma(cone, "ferrugem", seed + "c", contorno=5.5, sombra=22, luz=11, tex=1.0)
    for k, pts in enumerate([[(-70, -215), (-20, -232), (40, -222)], [(-45, -268), (0, -292), (38, -300)], [(96, -372), (118, -350), (126, -322)], [(140, -316), (156, -300), (160, -280)]]):
        s += tinta(pts, w=3.2, seed=f"{seed}d{k}")  # dobras do tricô
    faixa = [(-140, -58), (-82, -86), (0, -94), (82, -86), (140, -58), (132, -110), (72, -138), (0, -147), (-72, -138), (-132, -110)]
    s += forma(faixa, "ferrugem", seed + "f", contorno=5, sombra=12, luz=7, tex=0.4, tom=1)
    for k in range(-5, 6):  # canelado da faixa: tracinhos, não hachura
        x = k * 24; yb = -92 + abs(k) * 6.4
        s += tinta([(x + 2, yb - 42 + abs(k) * 1.5), (x, yb - 8)], w=2.6, seed=f"{seed}r{k}", cor="tinta", op=0.75)
    if com_pompom: s += pompom(seed)
    return g(s, 0, dy)

def cabeca(yaw=0.0, expr="neutro", seed="cab", bigode=True, com_gorro=True, piscar=False, extras=True, inclinar=True):
    E = EXPR[expr]; sx = 1 - 0.07 * yaw; nx = yaw * 138
    base = [(0, -130), (85, -115), (136, -50), (150, 30), (126, 106), (60, 141), (0, 149), (-60, 141), (-126, 106), (-150, 30), (-136, -50), (-85, -115)]
    r = R(seed + "irr")
    pts = [((x + (yaw * 20 if y > 60 else 0)) * sx + r.uniform(-5, 5), y + r.uniform(-5, 5)) for x, y in base]
    s = ""
    orelha = lambda ox, oy, sd: (forma(bolha(ox, oy, 26, 35, sd, 8, 0.08), "papel", sd, contorno=4.5, sombra=8, luz=0, tex=0.6)
                                 + tinta([(ox - 8, oy - 14), (ox + 6, oy - 2), (ox - 4, oy + 14)], w=2.8, seed=sd + "i"))
    if yaw < 0.2:
        s += orelha(-150 * sx, 12, seed + "oe") + orelha(150 * sx, 12, seed + "od")
    s += forma(pts, "papel", seed, contorno=6, sombra=24, luz=12, tex=1.0)
    if yaw >= 0.2:
        s += orelha(-150 + yaw * 135, 14, seed + "oe")
    # rugas e bochechas
    cxe, cxd = -98 + yaw * 105, 98 + yaw * 30
    s += tinta([(-42 + yaw * 60, -52), (2 + yaw * 60, -59), (46 + yaw * 60, -51)], w=2.8, seed=seed + "testa")
    s += tinta([(cxe - 8, 30), (cxe - 22, 58), (cxe - 8, 86)], w=3.4, seed=seed + "be")
    s += tracinhos((cxe - 4, 40, cxe + 40, 82), seed + "rubE", 4.5, cor=RUBOR[0], op=RUBOR[1])
    s += tinta([(nx - 46, 44), (nx - 72, 72), (nx - 76, 104)], w=3.2, seed=seed + "nle")
    if yaw < 0.6:
        s += tinta([(cxd + 8, 30), (cxd + 22, 58), (cxd + 8, 86)], w=3.4, seed=seed + "bd")
        s += tracinhos((cxd - 40, 40, cxd + 4, 82), seed + "rubD", 4.5, cor=RUBOR[0], op=RUBOR[1])
        s += tinta([(nx + 46, 44), (nx + 70, 72), (nx + 72, 102)], w=3.2, seed=seed + "nld")
    s += tinta([(yaw * 70 - 20, 128), (yaw * 70, 134), (yaw * 70 + 22, 127)], w=2.6, seed=seed + "queixo")
    # olhos e sobrancelhas
    olhos = [(-58 + yaw * 100, -22, 1.0)] + ([(58 + yaw * 36, -22, 1 - 0.35 * yaw)] if yaw < 0.85 else [])
    for k, (ex, ey, es) in enumerate(olhos):
        s += _olho(ex, ey, es, -1 if piscar else E["ab"][k], E["pup"], f"{seed}olho{k}")
        s += _sobrancelha(ex, ey - 31 - 13 * max(E["ab"][k] - 0.4, 0), es, E["bh"][k], E["ba"][k], f"{seed}sob{k}")
    # boca (atrás do bigode), nariz de batata e bigodão
    s += _boca(E["boca"], yaw * 95, 104, seed + "boca")
    s += forma(bolha(nx, 28, 50, 42, seed + "nz", 9, 0.07), "papel", seed + "nariz", contorno=5, sombra=12, luz=7, tex=1.2)
    s += tracinhos((nx - 18, 22, nx + 34, 52), seed + "nzr", 4, cor=RUBOR[0], op=RUBOR[1])
    if yaw < 0.3:
        s += tinta([(nx - 22, 56), (nx - 14, 60)], w=3, seed=seed + "n1") + tinta([(nx + 14, 60), (nx + 22, 56)], w=3, seed=seed + "n2")
    if bigode:
        s += g(_asa(1, 1 - 0.78 * yaw, seed + "bd"), nx + 6, 60, E["big"])
        s += g(_asa(-1, 1, seed + "be"), nx - 6, 60, -E["big"])
    if com_gorro: s += gorro(seed + "g", E["gorro"])
    # extras da expressão
    if not extras: return g(s, 0, 0, E["incl"] if inclinar else 0)
    if expr == "espantado":
        for k, (a, b) in enumerate([((-178, -150), (-215, -185)), ((-190, -90), (-235, -100)), ((205, -120), (245, -140)), ((196, -60), (240, -58))]):
            s += tinta([a, b], w=6, seed=f"{seed}ex{k}", ponta=(0.0, 0.7))
    if expr == "apavorado":
        for k, (x, y) in enumerate([(-176, -40), (-196, 20), (176, -10)]):
            s += forma([(x, y - 20), (x + 11, y + 4), (x, y + 16), (x - 11, y + 4)], "petroleo", f"{seed}gota{k}", contorno=3, sombra=0, luz=4, tex=0, tom=2)
        for k, sgn in enumerate((-1, 1)):
            s += tinta([(sgn * 182, 60), (sgn * 194, 76), (sgn * 180, 92), (sgn * 194, 108), (sgn * 182, 124)], w=3.5, seed=f"{seed}tr{k}", suave=False)
    if expr == "triunfante":
        for k, (x, y, q) in enumerate([(-200, -170, 22), (214, -90, 16), (-214, -40, 13)]):
            s += tinta([(x - q, y), (x + q, y)], w=5, seed=f"{seed}s{k}a", cor="ocre", tom=1, ponta=(0.4, 0.4)) + tinta([(x, y - q), (x, y + q)], w=5, seed=f"{seed}s{k}b", cor="ocre", tom=1, ponta=(0.4, 0.4))
    return g(s, 0, 0, E["incl"] if inclinar else 0)

def _rot(v, ang):
    a = math.radians(ang); return (v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a))
def pos_mao(ombro, a1, a2):
    p1 = _rot((0, 118), a1); p2 = _rot((0, 138), a1 + a2)
    return (ombro[0] + p1[0] + p2[0], ombro[1] + p1[1] + p2[1])

def braco_ante(seed):
    ante = forma(tubo([(0, -8), (0, 50), (0, 100)], [54, 48, 44]), "petroleo", seed + "a", contorno=4.5, sombra=11, luz=6, tex=0.9)
    ante += forma(tubo([(0, 92), (0, 114)], [54, 54]), "petroleo", seed + "p", contorno=3.5, sombra=0, luz=0, tex=0, tom=2, suave=False)
    ante += forma(bolha(0, 140, 30, 32, seed + "m", 9, 0.07), "papel", seed + "mao", contorno=4.5, sombra=9, luz=5, tex=0.6)
    ante += tinta([(12, 124), (22, 140), (10, 152)], w=2.8, seed=seed + "dedo")
    ante += f'<circle cx="0" cy="0" r="5" fill="{PAL["tinta"][0]}"/>'  # rebite do recorte
    return ante
def braco_sup(seed):
    return forma(tubo([(0, -10), (0, 60), (0, 125)], [66, 58, 52]), "petroleo", seed + "b", contorno=4.5, sombra=12, luz=7, tex=0.9)
def _braco(ombro, a1, a2, seed):
    s = braco_sup(seed) + g(braco_ante(seed), 0, 118, a2) + f'<circle cx="0" cy="0" r="5.5" fill="{PAL["tinta"][0]}"/>'
    return g(s, ombro[0], ombro[1], a1)

def ombros(yaw):
    sxb = 1 - 0.2 * yaw
    return (-120 * sxb + yaw * 100, 64), (120 * sxb - yaw * 60, 62)  # (esquerdo = perto, direito = longe)

POSE0 = dict(bE=(7, 6), bD=(-7, -6))
def personagem(yaw=0.0, expr="neutro", pose=None, seed="quesito"):
    pose = {**POSE0, **(pose or {})}
    sxb = 1 - 0.2 * yaw; oE, oD = ombros(yaw)
    s = ""
    for k in (-1, 1): s += perna(k, yaw, seed, *quadril(k, yaw))
    braco_d = _braco(oD, *pose["bD"], seed + "bd"); braco_e = _braco(oE, *pose["bE"], seed + "be")
    if yaw >= 0.2: s += braco_d  # braço de longe atrás do tronco
    s += tronco(yaw, seed)
    if yaw < 0.2: s += braco_d
    s += braco_e
    s += g(cabeca(yaw, expr, seed + "cab"), yaw * 22, -118)
    return s

def quadril(k, yaw):
    return (k * 56 * (1 - 0.2 * yaw) + yaw * 6, 296)
def perna(k, yaw, seed, hx=0.0, hy=0.0):
    """perna + bota; origem no quadril (hx, hy)"""
    sd = "pe" if k < 0 else "pd"; d = k if yaw < 0.2 else 1
    s = forma([(hx + x, hy + y) for x, y in tubo([(0, 0), (0, 45), (0, 94)], [70, 62, 56])], "tinta", seed + sd, contorno=4, sombra=9, luz=0, tex=0.5, tom=2)
    return s + forma([(hx + x * d, hy + 104 + y) for x, y in [(-34, -20), (28, -24), (64, 2), (62, 26), (-38, 26)]], "tinta", seed + sd + "b", contorno=3, sombra=0, luz=6, tex=0)
def tronco(yaw, seed):
    """casaco + botões + cachecol"""
    sxb = 1 - 0.2 * yaw; s = ""
    pts = [(-72, -6), (72, -6), (124, 90), (152, 222), (122, 302), (0, 318), (-122, 302), (-152, 222), (-124, 90)]
    s += forma([(x * sxb, y) for x, y in pts], "petroleo", seed + "t", contorno=6, sombra=26, luz=12, tex=1.0)
    bx = yaw * 78
    s += tinta([(bx - 14, 36), (bx - 20, 170), (bx - 14, 312)], w=3.4, seed=seed + "abot")
    for k, y in enumerate((112, 172, 232)):
        s += forma(bolha(bx + 8, y, 11, 11, f"{seed}bt{k}", 7, 0.06), "ocre", f"{seed}bo{k}", contorno=2.6, sombra=0, luz=3, tex=0)
    if yaw < 0.6: s += tinta([(bx * 0.4 + 52 * sxb, 226), (bx * 0.4 + 74 * sxb, 236), (bx * 0.4 + 94 * sxb, 224)], w=3, seed=seed + "bolso")
    # cachecol ocre (a ponta fica do lado de trás quando ele vira)
    lado = 1 if yaw < 0.2 else -1
    s += forma([(x * lado, y) for x, y in [(34, 24), (80, 30), (94, 152), (50, 160)]], "ocre", seed + "cp", contorno=4, sombra=10, luz=5, tex=0.8)
    for k in range(4): s += tinta([(lado * (54 + k * 11), 156), (lado * (53 + k * 12), 176)], w=3, seed=f"{seed}fr{k}")
    s += forma(bolha(yaw * 10, 14, 100 * sxb, 34, seed + "cc", 10, 0.06), "ocre", seed + "c", contorno=4.5, sombra=11, luz=6, tex=0.9)
    return s

def silhueta(conteudo):
    i = "sil"
    return (f'<defs><filter id="{i}" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 0.169  0 0 0 0 0.114  0 0 0 0 0.078  0 0 0 1 0"/></filter></defs>'
            f'<g filter="url(#{i})">{conteudo}</g>')
