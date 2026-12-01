"""Gera as pranchas do estilo nanquim em estudio/entregas/estilo-nanquim/:
   ficha-personagem.png, paleta.png e cenario-teste.png.   uso: python3 gera_estilo.py [pasta_saida]"""
import math, os, sys
from nanquim import PAL, NOMES, tinta, forma, tubo, bolha, g, texto, svg, acabamento, tracinhos, pontos, R
from personagem import personagem, cabeca, silhueta, ombros, pos_mao

SAIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "entregas", "estilo-nanquim")
os.makedirs(SAIDA, exist_ok=True)
TMP = os.path.join(SAIDA, "_tmp.svg")
def grava(nome, corpo, w, h, seed):
    open(TMP, "w").write(svg(w, h, corpo)); acabamento(TMP, os.path.join(SAIDA, nome), w, h, seed); os.remove(TMP); print("ok", nome)
def regua(x0, y, x1, seed, w=3.5):
    return tinta([(x0, y), ((x0 + x1) / 2, y + 2), (x1, y - 1)], w=w, seed=seed, ponta=(0.04, 0.08))
def chao(cx, y, larg, seed):
    return regua(cx - larg / 2, y, cx + larg / 2, seed, 4) + tracinhos((cx - larg / 2, y + 6, cx + larg / 2, y + 22), seed + "t", 2.2, ang=10)

# ---------------- 1. ficha do personagem (1080x1920) ----------------
def ficha():
    s = texto("Já imaginou se?", 540, 78, 62, peso="bold") + texto("ficha do personagem · estilo nanquim · nome provisório: Seu Quesito", 540, 118, 25)
    s += regua(70, 140, 1010, "r1")
    for (yaw, nome, cx) in ((0, "frente", 190), (0.5, "três quartos", 540), (1, "perfil", 890)):
        s += chao(cx + 10, 765, 300, f"ch{nome}") + g(personagem(yaw, "neutro"), cx - yaw * 12, 500, 0, 0.62) + texto(nome, cx, 812, 30)
    s += regua(70, 838, 1010, "r2")
    cel = [("curioso", 190, 1118), ("espantado", 540, 1118), ("apavorado", 890, 1118), ("triunfante", 190, 1568), ("desconfiado", 540, 1568)]
    for nome, cx, cy in cel:
        busto = forma(bolha(4, 150, 104, 36, "bc" + nome, 10, 0.06), "ocre", "b" + nome, contorno=4.5, sombra=11, luz=6, tex=0.9) + cabeca(0.2, nome, "quesitocab")
        s += g(busto, cx, cy, 0, 0.64) + texto(nome, cx, cy + 152, 30)
    s += g(silhueta(personagem(0.5, "neutro")), 876, 1520, 0, 0.36) + chao(890, 1676, 220, "chs") + texto("silhueta (teste de logo)", 890, 1720, 26)
    s += regua(70, 1752, 1010, "r3")
    # paleta travada + notas
    for k, c in enumerate(PAL):
        x = 96 + k * 62
        s += forma(bolha(x, 1806, 25, 25, "pf" + c, 9, 0.05), c, "pf" + c, contorno=3.2, sombra=7, luz=4, tex=0)
    s += texto("paleta travada: 5 cores, 1 sombra + 1 luz cada", 410, 1800, 23, ancora="start")
    s += texto("assinatura: gorro-interrogação com o pompom fazendo o ponto", 410, 1832, 23, ancora="start")
    s += texto("recorte articulado (ombro, cotovelo, pescoço, gorro) · traço de pena com seed fixa", 540, 1880, 21)
    grava("ficha-personagem.png", s, 1080, 1920, 11)

# ---------------- 2. paleta (1600x900) ----------------
def paleta():
    s = texto("Já imaginou se? · paleta travada do canal", 800, 84, 50, peso="bold") + regua(90, 112, 1510, "pr1")
    mono = lambda t, x, y, tam=27: f'<text x="{x}" y="{y}" font-family="DejaVu Sans Mono, monospace" font-size="{tam}" text-anchor="middle" fill="{PAL["tinta"][0]}">{t}</text>'
    for k, (c, (base, sb, lz)) in enumerate(PAL.items()):
        cx = 190 + k * 305
        s += forma([(cx - 118, 160), (cx + 118, 164), (cx + 122, 428), (cx - 120, 424)], c, "pb" + c, contorno=5, sombra=0, luz=0, tex=0, suave=False)
        s += texto(NOMES[c], cx, 476, 36, peso="bold") + mono(base, cx, 514, 30)
        for j, (rot, hx, tom) in enumerate((("sombra", sb, 1), ("luz", lz, 2))):
            x = cx - 64 + j * 128
            s += forma([(x - 52, 548), (x + 52, 550), (x + 54, 638), (x - 53, 636)], c, f"pt{c}{j}", contorno=3.5, sombra=0, luz=0, tex=0, suave=False, tom=tom)
            s += texto(rot, x, 670, 24) + mono(hx, x, 698, 21)
        # amostra de uso: bola com sombra + luz de borda dura, tracinhos e pontos
        s += forma(bolha(cx, 792, 58, 58, "pe" + c, 11, 0.05), c, "pe" + c, contorno=5, sombra=18, luz=9, tex=1.3)
    s += texto("traço sempre em Nanquim sépia (nunca preto puro) · sombra e luz de borda dura · textura de tracinhos e pontos, sem hachura", 800, 880, 24)
    grava("paleta.png", s, 1600, 900, 23)

# ---------------- 3. cenário de teste: quintal, buraco, pá (1080x1920) ----------------
def cenario():
    W, H = 1080, 1920
    ret = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    chapa = lambda pts, c, sd, tom=0, tex=0.0, cont=0: forma(pts, c, sd, contorno=cont, sombra=0, luz=0, tex=tex, suave=False, tom=tom)
    s = chapa(ret(0, 0, W, 560), "papel", "ceu", 2)
    # sol e nuvens (só tinta)
    s += forma(bolha(215, 250, 78, 78, "sol", 12, 0.04), "ocre", "sol", contorno=4.5, sombra=0, luz=10, tex=0)
    for k in range(12):
        a = k * math.pi / 6 + 0.2
        s += tinta([(215 + math.cos(a) * 98, 250 + math.sin(a) * 98), (215 + math.cos(a) * (128 + 14 * (k % 2)), 250 + math.sin(a) * (128 + 14 * (k % 2)))], w=5, seed=f"raio{k}", cor="ocre", tom=1, ponta=(0.0, 0.7))
    for k, (x, y) in enumerate(((560, 170), (800, 300))):
        s += tinta([(x - 110, y + 20), (x - 80, y - 14), (x - 30, y - 8), (x, y - 40), (x + 50, y - 22), (x + 84, y - 30), (x + 120, y + 16)], w=4, seed=f"nuv{k}")
        s += tinta([(x - 96, y + 26), (x, y + 30), (x + 106, y + 22)], w=3, seed=f"nuvb{k}")
    # mangueira atrás do muro
    s += forma(bolha(860, 470, 215, 175, "manga", 12, 0.13), "petroleo", "manga", contorno=6, sombra=34, luz=16, tex=1.2)
    s += forma(bolha(660, 520, 120, 100, "manga2", 10, 0.13), "petroleo", "manga2", contorno=5, sombra=22, luz=10, tex=1.2)
    # muro: luz em dois tons de borda dura (sombra de uma casa vizinha à esquerda + faixa sob as telhas)
    s += chapa(ret(0, 560, W, 1160), "papel", "muro", 0, tex=0.5)
    s += chapa([(0, 585), (430, 585), (170, 1160), (0, 1160)], "papel", "msomb", 1, tex=1.6)
    s += chapa(ret(0, 583, W, 622), "papel", "mfaixa", 1)
    r = R("tij")
    for k in range(26):
        x, y = r.uniform(30, 1000), r.uniform(650, 1120); l = r.uniform(26, 60)
        s += tinta([(x, y), (x + l, y + r.uniform(-2, 2))], w=2.6, seed=f"tij{k}", op=0.7)
    for k, x in enumerate(range(-30, 1100, 92)):
        s += forma([(x, 588), (x + 2, 548), (x + 46, 520), (x + 90, 548), (x + 92, 588)], "ferrugem", f"telha{k}", contorno=3.8, sombra=11, luz=6, tex=0.6)
    # varal
    s += tinta([(30, 705), (300, 752), (560, 768), (820, 748), (1055, 695)], w=3.4, seed="varal", ponta=(0.02, 0.02))
    for k, (pts, c) in enumerate((([(452, 760), (548, 766), (556, 930), (446, 924)], "papel"), ([(612, 768), (742, 762), (752, 912), (604, 918)], "petroleo"),
                                  ([(800, 754), (892, 742), (902, 880), (806, 890)], "ferrugem"), ([(940, 732), (1000, 722), (1008, 808), (944, 816)], "ocre"))):
        s += forma(pts, c, f"roupa{k}", contorno=4.2, sombra=13, luz=7, tex=0.9, tom=2 if c == "papel" else 0)
        s += tinta([(pts[0][0] + 14, pts[0][1] - 12), (pts[0][0] + 14, pts[0][1] + 10)], w=4, seed=f"preg{k}a") + tinta([(pts[1][0] - 14, pts[1][1] - 12), (pts[1][0] - 14, pts[1][1] + 10)], w=4, seed=f"preg{k}b")
    # chão de terra batida (dois tons de borda dura: a sombra do muro vizinho continua no chão)
    s += chapa(ret(0, 1160, W, H), "ocre", "chao", 2, tex=0.9)
    s += chapa([(0, 1160), (170, 1160), (36, 1560), (0, 1590)], "ocre", "chsomb", 0, tex=1.2)
    s += tinta([(0, 1162), (300, 1157), (700, 1163), (1080, 1158)], w=5.5, seed="rodape", ponta=(0, 0))
    r = R("grama")
    for k in range(13):
        x, y = r.uniform(30, 1050), r.uniform(1230, 1880)
        if 400 < x < 1000 and 1440 < y < 1760: continue
        for j in range(4):
            s += tinta([(x + j * 9, y), (x + j * 9 + r.uniform(-9, 9), y - r.uniform(22, 40))], w=4, seed=f"gr{k}{j}", cor="petroleo", ponta=(0.0, 0.7))
    # personagem: posição e mão que segura a pá
    ox, oy, esc, yaw = 292, 1312, 0.78, 0.5
    pose = dict(bD=(-48, -40), bE=(8, 10))
    mao = pos_mao(ombros(yaw)[1], *pose["bD"]); mx, my = ox + mao[0] * esc, oy + mao[1] * esc
    # sombras projetadas no chão (borda dura, um tom)
    s += chapa([(214, 1650), (400, 1636), (540, 1690), (612, 1756), (580, 1800), (450, 1772), (316, 1722), (220, 1690)], "ocre", "sombp", 0, tex=1.4)
    s += chapa([(500, 1690), (518, 1694), (706, 1800), (690, 1806)], "ocre", "sombpa", 0)
    # buraco: borda de terra revolvida, boca preta, parede de dentro em dois tons de borda dura
    hx, hy = 705, 1592
    s += forma(bolha(hx, hy, 268, 108, "borda", 16, 0.07), "ocre", "borda", contorno=4.5, sombra=0, luz=0, tex=2.0, tom=1)
    boca = [(hx + math.cos(a) * 226, hy + 4 + math.sin(a) * 82) for a in [k * math.pi / 14 for k in range(28)]]
    s += forma(boca, "tinta", "boca", contorno=5.5, sombra=0, luz=0, tex=0, tom=1)
    arco = lambda a0, a1, ry: [(hx + math.cos(a0 + (a1 - a0) * k / 12) * 222, hy + 4 + math.sin(a0 + (a1 - a0) * k / 12) * ry) for k in range(13)]
    s += forma(arco(math.pi, 2 * math.pi, 80) + arco(2 * math.pi, math.pi, 22), "ferrugem", "parede", contorno=0, sombra=0, luz=0, tex=1.6, tom=1, suave=False)
    s += forma(arco(1.52 * math.pi, 2 * math.pi, 80) + arco(2 * math.pi, 1.52 * math.pi, 22), "ferrugem", "paredeluz", contorno=0, sombra=0, luz=0, tex=0.8, tom=0, suave=False)
    s += tinta(arco(math.pi, 2 * math.pi, 22), w=3.2, seed="fundo", suave=False)
    # monte de terra e torrões
    s += forma([(826, 1556), (872, 1470), (948, 1420), (1024, 1466), (1078, 1556), (950, 1572)], "ocre", "monte", contorno=5.5, sombra=26, luz=12, tex=2.2)
    for k, (x, y, q) in enumerate(((800, 1520, 16), (1040, 1596, 13), (760, 1470, 10), (980, 1610, 9), (880, 1596, 12))):
        s += forma(bolha(x, y, q, q * 0.8, f"tor{k}", 7, 0.14), "ocre", f"tor{k}", contorno=3, sombra=5, luz=0, tex=0, tom=1)
    # pá (antes do personagem: a mão fica por cima do cabo)
    topo, pe = (mx + 12, my - 190), (mx - 30, my + 222)
    s += forma(tubo([topo, ((topo[0] + pe[0]) / 2 - 3, (topo[1] + pe[1]) / 2), pe], [17, 15, 16]), "ocre", "cabo", contorno=3.6, sombra=5, luz=0, tex=0.7, tom=1)
    s += tinta(bolha(topo[0] + 2, topo[1] - 22, 25, 22, "punho", 9, 0.06), w=8, seed="punho", fechado=True)
    s += forma([(pe[0] - 38, pe[1] - 6), (pe[0] + 36, pe[1] + 2), (pe[0] + 30, pe[1] + 62), (pe[0], pe[1] + 100), (pe[0] - 32, pe[1] + 58)], "petroleo", "lamina", contorno=4.5, sombra=12, luz=7, tex=0.8, tom=2)
    s += forma(bolha(pe[0] - 2, pe[1] + 104, 46, 17, "pt", 9, 0.12), "ocre", "terrapa", contorno=3.2, sombra=5, luz=0, tex=1.5, tom=1)
    s += g(personagem(yaw, "curioso", pose), ox, oy, 0, esc)
    grava("cenario-teste.png", s, W, H, 31)

ficha(); paleta(); cenario()
