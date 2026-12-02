"""Protagonista do vídeo longo "QI dobrando" (PRT) + figurantes, no traço nanquim: peças PNG em camadas + pivôs.
Homem comum de ~30: rosto oval, olhos de ponto, sobrancelha expressiva, cabelo curto escuro com um TOPETE em pé
(silhueta-assinatura), sem barba/bigode, camiseta cor de papel, calça escura, tênis.
uso: python3 protagonista.py [previa.png]  → public/qi/prt/*.png + src/longo/qi/prt-sprites.json"""
import json, math, os, subprocess, sys
from PIL import Image
from nanquim import PAL, tinta, forma, bolha, g, svg
from astronauta import _boca as boca_base

AQUI = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(AQUI, "..", "..", "public", "qi", "prt"); os.makedirs(PUB, exist_ok=True)
MANIF = os.path.join(AQUI, "..", "..", "src", "longo", "qi", "prt-sprites.json")

PELE = ("#E6CDA4", "#C9A877", "#F3E1BF"); PELE2 = ("#C9A877", "#A8865A", "#DDBE8E")
CALCA = ("#5B4534", "#2B1D14", "#7A6248")
ROUPA = {"P": PAL["papel"], "S": ("#C9A877", "#A8865A", "#DDBE8E"), "T": ("#5B4534", "#2B1D14", "#7A6248"), "O": ("#D3C29D", "#B5A27C", "#E6D9B8")}
TI = PAL["tinta"][0]; PL = PAL["papel"][2]
HC = (0, -100)  # centro da cabeça em relação à base do pescoço
OMBRO = (80, 26); QUADRIL = (40, 262); COTOVELO = 92; MAO = 112; JOELHO = 148; PE = 178

EXPR = {  # sobrancelha (alt, ang: + = ponta de dentro para baixo), olho, boca
    "neutro":   dict(sb=(-25, 0), olho="ponto", boca="reta"),
    "sorriso":  dict(sb=(-28, -4), olho="ponto", boca="sorrisinho"),
    "riso":     dict(sb=(-34, -6), olho="feliz", boca="riso"),
    "espanto":  dict(sb=(-42, -8), olho="arregalado", boca="O"),
    "cansaco":  dict(sb=(-21, -12), olho="meio", boca="caida"),
    "tristeza": dict(sb=(-27, -18), olho="baixo", boca="triste"),
    "foco":     dict(sb=(-17, 13), olho="ponto", boca="firme"),
    "forcado":  dict(sb=(-31, -3), olho="ponto", boca="forcado"),
}
EXTRA = {"fala": dict(sb=(-27, -3), olho="ponto", boca="O"), "carinho": dict(sb=(-27, -12), olho="ponto", boca="sorrisinho")}  # pedido 2

def olho(ex, ey, tipo, seed, s=1.0):
    P = lambda x, y: (ex + x * s, ey + y * s)
    c = lambda x, y, r, cor=TI: f'<circle cx="{ex + x * s:.1f}" cy="{ey + y * s:.1f}" r="{r * s:.1f}" fill="{cor}"/>'
    if tipo == "feliz": return tinta([P(-13, 4), P(-4, -6), P(5, -6), P(13, 4)], w=5 * s, seed=seed, ponta=(0.15, 0.25))
    if tipo == "arregalado":
        return forma(bolha(ex, ey, 13 * s, 15 * s, seed, 10, 0.03), "papel", seed, contorno=3 * s, sombra=0, luz=0, tex=0, tom=2) + c(0, 1, 6)
    o = c(0, 5 if tipo == "baixo" else 0, 7) + c(-2.2, (5 if tipo == "baixo" else 0) - 2.6, 1.9, PL)
    if tipo == "meio":
        o += tinta([P(-13, -5), P(0, -7), P(13, -4)], w=5 * s, seed=seed + "p", ponta=(0.08, 0.15)) + tinta([P(-11, 13), P(0, 17), P(11, 13)], w=2.6 * s, seed=seed + "o", op=0.75)
    return o

def sobrancelha(ex, ey, lado, alt, ang, seed, s=1.0, w=7.0):
    a = math.radians(ang)
    pts = [(ex + lado * (x * math.cos(a) - y * math.sin(a)) * s, ey + alt * s + (x * math.sin(a) + y * math.cos(a)) * s) for x, y in [(-17, 3), (-4, -4), (8, -4), (18, 2)]]
    return tinta(pts, w=w * s, seed=seed, ponta=(0.12, 0.3))

def boca(tipo, mx, my, seed):
    if tipo == "reta": return tinta([(mx - 15, my + 2), (mx, my + 3), (mx + 15, my + 1)], w=4.4, seed=seed, ponta=(0.1, 0.15))
    if tipo == "caida": return tinta([(mx - 15, my + 5), (mx - 2, my + 2), (mx + 14, my + 6)], w=4.2, seed=seed, ponta=(0.1, 0.15))
    if tipo == "triste": return tinta([(mx - 16, my + 9), (mx - 5, my + 1), (mx + 6, my + 1), (mx + 16, my + 9)], w=4.4, seed=seed)
    if tipo == "forcado":
        b = [(mx - 30, my - 6), (mx, my - 1), (mx + 30, my - 6), (mx + 24, my + 10), (mx, my + 15), (mx - 24, my + 10)]
        s = forma(b, "papel", seed, contorno=3.4, sombra=0, luz=0, tex=0, tom=2) + tinta([(mx - 26, my + 3), (mx, my + 7), (mx + 26, my + 3)], w=2.4, seed=seed + "m", ponta=(0.05, 0.05))
        for k in (-14, 0, 14): s += tinta([(mx + k, my - 3), (mx + k, my + 13)], w=1.8, seed=f"{seed}d{k}", ponta=(0.05, 0.05))
        return s
    return boca_base(tipo, mx, my, seed)

def rosto(expr, seed, pele=PELE, larg=76, alt=90):
    E = EXPR[expr]; s = ""
    for l in (-1, 1): s += forma(bolha(l * (larg + 1), 6, 11, 17, f"{seed}or{l}", 8, 0.04), "papel", f"{seed}or{l}", contorno=3.6, sombra=5, luz=0, tex=0, cores=pele)
    pts = [(0, -alt), (larg * 0.62, -alt * 0.84), (larg, -alt * 0.3), (larg * 0.97, alt * 0.3), (larg * 0.66, alt * 0.8), (0, alt), (-larg * 0.66, alt * 0.8), (-larg * 0.97, alt * 0.3), (-larg, -alt * 0.3), (-larg * 0.62, -alt * 0.84)]
    s += forma(pts, "papel", seed, contorno=5, sombra=14, luz=7, tex=0.5, cores=pele)
    for l in (-1, 1):
        s += olho(l * 28, -6, E["olho"], f"{seed}ol{l}") + sobrancelha(l * 28, -6, -l, E["sb"][0], E["sb"][1], f"{seed}sb{l}")
    s += tinta([(-1, 6), (-8, 26), (3, 31)], w=3.6, seed=seed + "nz", ponta=(0.2, 0.2))
    s += boca(E["boca"], 0, 50, seed + "bc")
    if expr == "cansaco": s += tinta([(40, 36), (50, 44)], w=2.4, seed=seed + "g", op=0.6)
    return s

def cabeca(expr="neutro", seed="prtcab"):
    """PRT (origem no centro da cabeça): cabelo curto escuro + topete em pé inclinado para a direita"""
    s = rosto(expr, seed)
    cab = [(-80, -8), (-82, -52), (-56, -90), (-14, -104), (30, -102), (64, -84), (82, -46), (80, -6), (70, -34), (44, -56), (10, -50), (-26, -58), (-58, -44), (-72, -26)]
    s += forma(cab, "tinta", seed + "cb", contorno=4, sombra=0, luz=7, tex=0.4)
    top = [(-10, -96), (-2, -128), (14, -158), (34, -170), (30, -146), (40, -122), (34, -96)]
    s += forma(top, "tinta", seed + "tp", contorno=4, sombra=0, luz=6, tex=0)
    s += tinta([(-22, -98), (-20, -122), (-8, -138)], w=6, seed=seed + "t2", ponta=(0.05, 0.4))
    return s

def cabeca_fig(k, expr="neutro"):
    seed = f"fig{k}"; pele = PELE2 if k in (2, 4) else PELE; s = ""
    cl = PAL["tinta"] if k in (1, 4) else (ROUPA["T"] if k == 3 else ROUPA["S"])
    if k == 1:  # cabelo comprido até o ombro (por trás do rosto)
        s += forma([(-92, -20), (-84, -78), (-40, -108), (30, -108), (82, -80), (94, -20), (100, 70), (84, 118), (56, 96), (-56, 96), (-86, 118), (-100, 70)], "tinta", seed + "tr", contorno=4, sombra=10, luz=0, tex=0.5, cores=cl)
    if k == 3: s += forma(bolha(0, -122, 34, 30, seed + "cq", 9, 0.06), "tinta", seed + "cq", contorno=4, sombra=8, luz=0, tex=0.3, cores=cl)
    if k == 4: s += forma(bolha(0, -30, 112, 104, seed + "bl", 16, 0.10), "tinta", seed + "bl", contorno=4, sombra=12, luz=0, tex=0.8, cores=cl)
    s += rosto(expr, seed, pele, 80 if k == 2 else 74, 86 if k == 2 else 90)
    if k == 1: s += forma([(-78, -10), (-80, -60), (-40, -98), (30, -98), (78, -62), (78, -10), (56, -52), (0, -66), (-50, -48)], "tinta", seed + "fr", contorno=4, sombra=0, luz=6, tex=0.3, cores=cl)
    if k == 2:  # careca de óculos
        for l in (-1, 1): s += tinta([(l * 28 + 18 * math.cos(a / 8 * math.pi), -6 + 18 * math.sin(a / 8 * math.pi)) for a in range(17)], w=3.6, seed=f"{seed}oc{l}", ponta=(0.3, 0.3))
        s += tinta([(-10, -8), (0, -11), (10, -8)], w=3, seed=seed + "pn") + tinta([(-74, -30), (-60, -64), (-30, -80)], w=3, seed=seed + "cr", op=0.5)
    if k == 3: s += forma([(-76, -14), (-78, -58), (-44, -94), (20, -100), (70, -72), (78, -16), (60, -50), (20, -70), (-30, -62), (-62, -36)], "tinta", seed + "fr", contorno=4, sombra=0, luz=6, tex=0.3, cores=cl)
    if k == 4: s += forma([(-74, -30), (-60, -76), (0, -96), (60, -76), (74, -30), (40, -56), (0, -62), (-40, -56)], "tinta", seed + "fr", contorno=3, sombra=0, luz=0, tex=0.6, cores=cl)
    if k == 5:  # cabelo grisalho repartido de lado
        s += forma([(-80, -6), (-80, -56), (-50, -94), (10, -102), (60, -84), (82, -40), (80, -4), (66, -40), (20, -72), (-40, -62), (-66, -36)], "tinta", seed + "fr", contorno=4, sombra=0, luz=6, tex=0.5, cores=cl)
    return s

def tronco(r="P", seed="prttr"):
    pts = [(-40, -8), (-90, 12), (-97, 52), (-85, 122), (-81, 250), (81, 250), (85, 122), (97, 52), (90, 12), (40, -8), (20, 7), (0, 11), (-20, 7)]
    s = forma(pts, "papel", seed + r, contorno=5, sombra=16, luz=8, tex=0.6, suave=False, cores=ROUPA[r])
    s += tinta([(-42, -6), (-20, 12), (0, 16), (20, 12), (42, -6)], w=4, seed=seed + "gl") + tinta([(-58, 150), (-50, 196), (-56, 238)], w=3, seed=seed + "d1", op=0.6) + tinta([(60, 130), (54, 180)], w=3, seed=seed + "d2", op=0.6)
    return s
def quadril(seed="prtqd"):
    return forma([(-82, 236), (82, 236), (86, 298), (40, 312), (0, 300), (-40, 312), (-86, 298)], "tinta", seed, contorno=5, sombra=10, luz=0, tex=0.4, suave=False, cores=CALCA)
def pescoco(pele=PELE): return forma([(-22, -52), (22, -52), (27, 8), (-27, 8)], "papel", "prtpc", contorno=4, sombra=7, luz=0, tex=0, suave=False, cores=pele)
def braco_sup(r="P", pele=PELE, seed="prtbs"):
    s = forma([(-21, 0), (21, 0), (18, COTOVELO + 8), (-18, COTOVELO + 8)], "papel", seed, contorno=4.5, sombra=9, luz=0, tex=0.3, cores=pele)
    return s + forma([(-26, -12), (26, -12), (28, 44), (-28, 46)], "papel", seed + r, contorno=4.5, sombra=10, luz=5, tex=0.4, cores=ROUPA[r])
def mao(cx, cy, seed, pele=PELE, s=1.0):
    o = forma(bolha(cx, cy, 20 * s, 23 * s, seed, 9, 0.05), "papel", seed, contorno=4.2 * s, sombra=7 * s, luz=0, tex=0, cores=pele)
    return o + tinta([(cx - 9 * s, cy + 6 * s), (cx - 8 * s, cy + 20 * s)], w=2.4 * s, seed=seed + "a", op=0.7) + tinta([(cx + 2 * s, cy + 8 * s), (cx + 3 * s, cy + 22 * s)], w=2.4 * s, seed=seed + "b", op=0.7)
def ante(tipo="", pele=PELE, seed="prtan"):
    s = ""
    if tipo == "papel":  # papel dobrado na mão (nunca mostra o que está escrito)
        s += g(forma([(-34, -24), (34, -24), (34, 24), (-34, 24)], "papel", seed + "pp", contorno=3.6, sombra=6, luz=0, tex=0, suave=False, tom=2) + tinta([(-34, 0), (34, 1)], w=2.2, seed=seed + "dob", op=0.7), 8, MAO + 20, -14)
    s += forma([(-18, -8), (18, -8), (14, MAO - 12), (-14, MAO - 12)], "papel", seed, contorno=4.5, sombra=8, luz=0, tex=0.3, cores=pele)
    if tipo == "caneta": s += g(forma([(-5, -62), (5, -62), (5, 40), (0, 56), (-5, 40)], "tinta", seed + "cn", contorno=2.5, sombra=0, luz=3, tex=0, suave=False), 6, MAO + 12, 24)
    return s + mao(0, MAO, seed + "m", pele)
def coxa(seed="prtcx"): return forma([(-36, -12), (36, -12), (31, JOELHO + 6), (-31, JOELHO + 6)], "tinta", seed, contorno=5, sombra=10, luz=5, tex=0.4, cores=CALCA)
def canela(seed="prtcn"):
    s = forma([(-30, -8), (30, -8), (25, 140), (-25, 140)], "tinta", seed, contorno=5, sombra=10, luz=5, tex=0.4, cores=CALCA)
    s += forma([(-33, 152), (-27, 131), (27, 131), (35, 152), (40, PE - 4), (-38, PE - 4)], "papel", seed + "tn", contorno=4.5, sombra=8, luz=0, tex=0, tom=2)
    s += tinta([(-39, PE - 2), (0, PE), (41, PE - 2)], w=8, seed=seed + "sl", ponta=(0.05, 0.05)) + tinta([(-12, 142), (12, 142)], w=2.6, seed=seed + "c1") + tinta([(-14, 152), (14, 152)], w=2.6, seed=seed + "c2")
    return s

def figura(cab, r="P", pele=PELE, bE=(8, 4), bD=(-8, -4)):
    """corpo inteiro em pé (origem na base do pescoço) — para prévia e para figurantes de fundo"""
    def braco(l, a):
        return g(braco_sup(r, pele) + g(ante("", pele), 0, COTOVELO, a[1]), l * OMBRO[0], OMBRO[1], a[0])
    s = ""
    for l in (-1, 1): s += g(coxa() + g(canela(), 0, JOELHO), l * QUADRIL[0], QUADRIL[1])
    s += quadril() + braco(-1, bE) + braco(1, bD) + pescoco(pele) + tronco(r) + g(cab, *HC)
    return s

# ---------- macros (planos-detalhe) ----------
def macro_olhos(expr):
    E = EXPR[expr]; s = forma([(-520, -260), (520, -260), (520, 300), (-520, 300)], "papel", "mco", contorno=0, sombra=0, luz=0, tex=0.5, suave=False, cores=PELE)
    s += forma([(-520, -260), (520, -260), (520, -150), (300, -190), (60, -130), (-200, -176), (-520, -120)], "tinta", "mcof", contorno=6, sombra=0, luz=10, tex=0.5, suave=False)
    for l in (-1, 1):
        s += g(olho(0, 0, E["olho"], f"mco{l}"), l * 250, 40, 0, 8.5) + sobrancelha(l * 250, 40, -l, E["sb"][0] * 6.4, E["sb"][1], f"mcosb{l}", s=7.5, w=7)
    return s + tinta([(-10, 120), (-46, 280)], w=14, seed="mconz", ponta=(0.3, 0.2))
def macro_boca(tipo):
    s = forma([(-520, -280), (520, -280), (520, 280), (-520, 280)], "papel", "mcb", contorno=0, sombra=0, luz=0, tex=0.5, suave=False, cores=PELE)
    s += tinta([(-60, -250), (-90, -180), (-20, -160)], w=12, seed="mcbnz") + g(boca(tipo, 0, 0, "mcbb"), 0, 20, 0, 7.5)
    return s + tinta([(-330, 250), (0, 276), (330, 246)], w=10, seed="mcbq", op=0.6)
def macro_mao(tipo):
    """mão grande de perfil (punho vindo da direita): segura a caneta escrevendo, ou o papel dobrado"""
    s = ""
    if tipo == "papel": s += g(forma([(-230, -150), (230, -150), (230, 150), (-230, 150)], "papel", "mmpp", contorno=7, sombra=18, luz=0, tex=0.4, suave=False, tom=2) + tinta([(-230, 0), (230, 4)], w=5, seed="mmdob", op=0.7), -150, -40, -12)
    s += forma([(140, -110), (620, -150), (620, 170), (150, 130)], "papel", "mmpu", contorno=8, sombra=22, luz=0, tex=0.5, suave=False, cores=PELE)
    s += forma(bolha(40, 0, 190, 150, "mmm", 11, 0.05), "papel", "mmm", contorno=8, sombra=24, luz=12, tex=0.5, cores=PELE)
    for k in range(3): s += tinta([(-120 + k * 14, -70 + k * 62), (-40 + k * 10, -52 + k * 62), (30, -40 + k * 60)], w=6, seed=f"mmd{k}", op=0.8)
    s += forma([(-60, -150), (40, -190), (120, -150), (90, -80), (-20, -70)], "papel", "mmpo", contorno=7, sombra=10, luz=0, tex=0, cores=PELE)
    if tipo == "caneta": s += g(forma([(-17, -330), (17, -330), (17, 150), (0, 215), (-17, 150)], "tinta", "mmcn", contorno=5, sombra=0, luz=8, tex=0, suave=False), -130, 30, 32)
    return s

def perfil():
    """cabeça do PRT de perfil (olha para a direita), chapada — base do corte do cérebro"""
    c = [(-150, 250), (-140, 120), (-190, 20), (-200, -90), (-150, -200), (-40, -256), (80, -240), (160, -170), (190, -80), (196, -10), (236, 62), (200, 82), (204, 120), (188, 150), (190, 190), (150, 226), (70, 236), (40, 330), (-150, 330)]
    s = forma(c, "papel", "prf", contorno=7, sombra=22, luz=0, tex=0.5, cores=PELE)
    s += forma([(-200, -60), (-196, -130), (-150, -206), (-40, -262), (80, -246), (150, -196), (120, -170), (30, -190), (-60, -170), (-120, -100), (-150, -20)], "tinta", "prfcb", contorno=5, sombra=0, luz=9, tex=0.4)
    s += forma([(40, -250), (60, -300), (100, -344), (140, -356), (128, -318), (140, -276), (120, -236)], "tinta", "prftp", contorno=5, sombra=0, luz=7, tex=0)
    s += f'<circle cx="128" cy="-40" r="11" fill="{TI}"/>' + tinta([(96, -84), (130, -92), (160, -78)], w=10, seed="prfsb") + tinta([(150, 150), (176, 152)], w=6, seed="prfbc")
    return s + forma(bolha(-60, 0, 20, 34, "prfor", 8, 0.04), "papel", "prfor", contorno=5, sombra=6, luz=0, tex=0, cores=PELE)

pecas = {}
def exporta(nome, corpo, bbox, K=1.0):
    x0, y0, x1, y1 = bbox; w, h = x1 - x0, y1 - y0
    arq = os.path.join(PUB, nome + ".png"); tmp = arq + ".svg"
    open(tmp, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x0} {y0} {w} {h}">{corpo}</svg>')
    W, H = round(w * K), round(h * K)
    subprocess.run(["rsvg-convert", "-w", str(W * 2), "-h", str(H * 2), tmp, "-o", arq], check=True); os.remove(tmp)
    Image.open(arq).resize((W, H), Image.LANCZOS).save(arq, optimize=True)
    pecas[nome] = dict(w=W, h=H, ox=round(-x0 * K, 1), oy=round(-y0 * K, 1))

def sprites():
    for e in EXPR: exporta(f"cab_{e}", cabeca(e), (-110, -185, 110, 105))
    for k in range(1, 6):
        for e in ("neutro", "riso", "espanto", "sorriso"): exporta(f"fig{k}_{e}", cabeca_fig(k, e), (-135, -165, 135, 135))
    for r in ROUPA: exporta(f"tronco_{r}", tronco(r), (-115, -25, 115, 265)); exporta(f"bracoSup_{r}", braco_sup(r), (-45, -28, 45, 112))
    for r in ("S", "T", "O"): exporta(f"bracoSup_{r}2", braco_sup(r, PELE2), (-45, -28, 45, 112))
    exporta("quadril", quadril(), (-100, 225, 100, 322)); exporta("pescoco", pescoco(), (-36, -60, 36, 16)); exporta("pescoco2", pescoco(PELE2), (-36, -60, 36, 16))
    exporta("ante", ante(), (-40, -18, 40, 146)); exporta("ante2", ante("", PELE2), (-40, -18, 40, 146))
    exporta("ante_caneta", ante("caneta"), (-70, -18, 70, 190)); exporta("ante_papel", ante("papel"), (-60, -18, 70, 176))
    exporta("coxa", coxa(), (-48, -22, 48, 164)); exporta("canela", canela(), (-52, -18, 54, 190))
    for e in ("neutro", "foco", "cansaco", "tristeza", "espanto"): exporta(f"macro_olhos_{e}", macro_olhos(e), (-520, -260, 520, 300), 1.5)
    for t in ("reta", "forcado", "sorrisinho", "triste"): exporta(f"macro_boca_{t}", macro_boca(t), (-520, -280, 520, 280), 1.5)
    exporta("macro_mao_caneta", macro_mao("caneta"), (-420, -400, 640, 300), 1.5); exporta("macro_mao_papel", macro_mao("papel"), (-470, -300, 640, 260), 1.5)
    exporta("perfil", perfil(), (-230, -380, 260, 345), 1.5)
    os.makedirs(os.path.dirname(MANIF), exist_ok=True)
    json.dump(dict(pecas=pecas, cabeca=HC, ombro=OMBRO, quadril=QUADRIL, cotovelo=COTOVELO, mao=MAO, joelho=JOELHO, pe=PE, expr=list(EXPR)), open(MANIF, "w"), ensure_ascii=False, indent=1)
    print(len(pecas), "sprites")

def previa(arq):
    s = ""
    for i, e in enumerate(EXPR): s += g(figura(cabeca(e)) if i == 0 else pescoco() + tronco() + g(cabeca(e), *HC), 190 + (i % 4) * 300 + (0 if i else 0), 300 + (i // 4) * 520, 0, 0.8 if i else 0.62)
    for k in range(1, 6): s += g(figura(cabeca_fig(k, ("neutro", "riso", "espanto", "sorriso", "neutro")[k - 1]), "STOST"[k - 1], PELE2 if k in (2, 4) else PELE), 1420 + ((k - 1) % 3) * 230, 250 + ((k - 1) // 3) * 520, 0, 0.55)
    tmp = arq + ".svg"; open(tmp, "w").write(svg(2100, 1150, s))
    subprocess.run(["rsvg-convert", "-w", "2100", tmp, "-o", arq], check=True); os.remove(tmp)

def ecu():
    """closes extremos (K=4) — só acrescenta ao manifesto existente"""
    global pecas
    pecas = json.load(open(MANIF))["pecas"]
    for e in ("neutro", "tristeza", "forcado", "foco", "cansaco"): exporta(f"ecu_cab_{e}", cabeca(e), (-110, -185, 110, 105), 4.0)
    for k, es in ((5, ("neutro", "sorriso", "riso")), (4, ("sorriso", "riso")), (1, ("riso",))):
        for e in es: exporta(f"ecu_fig{k}_{e}", cabeca_fig(k, e), (-135, -165, 135, 135), 4.0)
    m = json.load(open(MANIF)); m["pecas"] = pecas; json.dump(m, open(MANIF, "w"), ensure_ascii=False, indent=1); print(len(pecas), "sprites (com closes)")

def extras():
    """pedido 2: expressões novas (fala, carinho) + closes; só acrescenta ao manifesto existente"""
    global pecas
    pecas = json.load(open(MANIF))["pecas"]; EXPR.update(EXTRA)
    for e in EXTRA: exporta(f"cab_{e}", cabeca(e), (-110, -185, 110, 105)); exporta(f"ecu_cab_{e}", cabeca(e), (-110, -185, 110, 105), 4.0)
    for e in ("sorriso", "espanto"): exporta(f"ecu_cab_{e}", cabeca(e), (-110, -185, 110, 105), 4.0)
    m = json.load(open(MANIF)); m["pecas"] = pecas; json.dump(m, open(MANIF, "w"), ensure_ascii=False, indent=1); print(len(pecas), "sprites (com extras)")

def verde():
    """Short "crescer": camiseta verde-limão do avatar (só acrescenta ao manifesto existente)"""
    global pecas
    pecas = json.load(open(MANIF))["pecas"]; ROUPA["V"] = ("#B9D94A", "#8DB02A", "#D8EE8C")
    exporta("tronco_V", tronco("V"), (-115, -25, 115, 265)); exporta("bracoSup_V", braco_sup("V"), (-45, -28, 45, 112))
    m = json.load(open(MANIF)); m["pecas"] = pecas; json.dump(m, open(MANIF, "w"), ensure_ascii=False, indent=1); print(len(pecas), "sprites (com verde)")

def oxigenio():
    """Short "oxigenio": close do rosto da pessoa comum (figurante 5) de olhos arregalados + macro dos olhos dela"""
    global pecas
    pecas = json.load(open(MANIF))["pecas"]
    exporta("ecu_fig5_espanto", cabeca_fig(5, "espanto"), (-135, -165, 135, 135), 4.0)
    E = EXPR["espanto"]; cl = ROUPA["S"]
    m = forma([(-520, -260), (520, -260), (520, 300), (-520, 300)], "papel", "mco5", contorno=0, sombra=0, luz=0, tex=0.5, suave=False, cores=PELE)
    m += forma([(-520, -260), (520, -260), (520, -150), (300, -190), (60, -130), (-200, -176), (-520, -120)], "tinta", "mco5f", contorno=6, sombra=0, luz=10, tex=0.5, suave=False, cores=cl)
    for l in (-1, 1): m += g(olho(0, 0, E["olho"], f"mco5{l}"), l * 250, 40, 0, 8.5) + sobrancelha(l * 250, 40, -l, E["sb"][0] * 6.4, E["sb"][1], f"mco5sb{l}", s=7.5, w=7)
    m += tinta([(-10, 120), (-46, 280)], w=14, seed="mco5nz", ponta=(0.3, 0.2))
    exporta("macro_olhos5_espanto", m, (-520, -260, 520, 300), 1.5)
    mm = json.load(open(MANIF)); mm["pecas"] = pecas; json.dump(mm, open(MANIF, "w"), ensure_ascii=False, indent=1); print(len(pecas), "sprites (com oxigenio)")

if __name__ == "__main__":
    if "oxigenio" in sys.argv: oxigenio(); sys.exit()
    if "verde" in sys.argv: verde(); sys.exit()
    if "ecu" in sys.argv: ecu(); sys.exit()
    if "extras" in sys.argv: extras(); sys.exit()
    sprites()
    if len(sys.argv) > 1: previa(sys.argv[1])
