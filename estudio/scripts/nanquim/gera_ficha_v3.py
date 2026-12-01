"""Ficha v3 do mascote (astronauta) em estudio/entregas/estilo-nanquim-v3/: ficha-personagem.png e poses-acao.png.
Também exporta o recorte articulado (peças PNG transparentes + pivôs) para estudio/public/astronauta/ e
estudio/src/kit/astronauta-sprites.json, pronto para um rig sobre cenas Three.js, e as 3 poses de ação inteiras.
uso: python3 gera_ficha_v3.py"""
import json, math, os, subprocess
from PIL import Image
from nanquim import PAL, NOMES, tinta, forma, bolha, g, texto, svg, acabamento, tracinhos
import astronauta as A

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, "..", "..", "entregas", "estilo-nanquim-v3"); os.makedirs(SAIDA, exist_ok=True)
PUB = os.path.join(AQUI, "..", "..", "public", "astronauta"); os.makedirs(PUB, exist_ok=True)
TMP = os.path.join(SAIDA, "_tmp.svg")
def grava(nome, corpo, w, h, seed):
    open(TMP, "w").write(svg(w, h, corpo)); acabamento(TMP, os.path.join(SAIDA, nome), w, h, seed); os.remove(TMP); print("ok", nome)
def regua(x0, y, x1, seed, w=3.5):
    return tinta([(x0, y), ((x0 + x1) / 2, y + 2), (x1, y - 1)], w=w, seed=seed, ponta=(0.04, 0.08))
def chao(cx, y, larg, seed):
    return regua(cx - larg / 2, y, cx + larg / 2, seed, 4) + tracinhos((cx - larg / 2, y + 6, cx + larg / 2, y + 20), seed + "t", 2.0, ang=10)
def busto(expr):
    s = A.capacete_fundo("astrocap") + g(A.cabeca(0.15, expr, "astrocab"), A.HC[0] + 1.5, A.HC[1] + 14) + A.capacete_vidro("astrocap") + A.antena("astroant") + A.aro(0, "astroaro") + A._extras(expr, "astroex")
    return s

def ficha():
    s = texto("Já imaginou se?", 540, 76, 60, peso="bold") + texto("ficha do personagem v3 · o astronauta · estilo nanquim", 540, 116, 25) + regua(70, 138, 1010, "r1")
    for (yaw, costas, nome, cx) in ((0, False, "frente", 150), (0.5, False, "três quartos", 410), (1, False, "perfil", 670), (0, True, "costas", 930)):
        s += chao(cx, 566, 210, f"ch{nome}") + g(A.astronauta(yaw, "neutro", costas=costas), cx - (10 if yaw else 0), 378, 0, 0.44) + texto(nome, cx, 606, 28)
    s += regua(70, 630, 1010, "r2")
    cel = [("medo", "medo", 190, 905), ("espanto", "espanto", 540, 905), ("alegria", "alegria", 890, 905), ("confusao", "confusão", 190, 1255), ("determinacao", "determinação", 540, 1255), ("alivio", "alívio", 890, 1255)]
    for e, nome, cx, cy in cel:
        s += g(busto(e), cx, cy, 0, 0.62) + texto(nome, cx, cy + 62, 28)
    s += regua(70, 1352, 1010, "r3")
    s += chao(180, 1716, 200, "chsc") + g(A.astronauta(0.5, "alegria", capacete=False, pose=dict(bD=(-150, -30))), 172, 1544, 0, 0.4) + texto("sem capacete", 180, 1756, 26)
    s += chao(452, 1716, 200, "chsil") + g(A.silhueta(A.astronauta(0.5, "neutro")), 446, 1544, 0, 0.4) + texto("silhueta", 452, 1756, 26)
    for k, c in enumerate(PAL):
        s += forma(bolha(640 + k * 76, 1440, 30, 30, "pf3" + c, 9, 0.05), c, "pf3" + c, contorno=3.4, sombra=8, luz=5, tex=0)
    for k, linha in enumerate(["paleta travada do canal (5 cores)", "traje papel · luvas, botas e mochila petróleo", "aro, punhos e antena em ocre", "assinatura: capacete de vidro + antena em “?”", "recorte articulado: ombro, cotovelo, quadril,", "joelho, cabeça e corpo · seeds fixas"]):
        s += texto(linha, 604, 1524 + k * 36, 23, ancora="start")
    s += regua(70, 1790, 1010, "r4") + texto("figurino fixo do canal: ele só tira o capacete quando a cena pede · sem bigode, rosto limpo", 540, 1836, 22)
    grava("ficha-personagem.png", s, 1080, 1920, 51)

def poses():
    s = texto("Já imaginou se? · poses de ação", 540, 80, 50, peso="bold") + regua(70, 112, 1010, "pa1")
    notas = {"caindo de cabeça": ["cai de ponta-cabeça,", "braços e pernas soltos;", "expressão: medo"], "flutuando sem peso": ["no centro da Terra:", "solto, girando devagar;", "expressão: confusão"], "freando e subindo de volta": ["empurra contra a queda,", "joelhos dobrados;", "expressão: determinação"]}
    E = 0.56
    centros = [365, 1045, 1620]   # y do meio do tronco em cada faixa (a figura inteira cabe na faixa)
    for i, (nome, v) in enumerate(A.ACAO.items()):
        cx, tc = 360, centros[i]
        # riscos de movimento a tinta (sempre dentro da faixa)
        if i == 0:
            for k in range(6):
                x = cx + (-1 if k < 3 else 1) * (215 + (k % 3) * 34)
                s += tinta([(x, tc - 150 + (k % 3) * 40), (x - 3, tc - 20 + (k % 3) * 46)], w=7, seed=f"q{k}", ponta=(0.6, 0.05))
        if i == 1:
            for k in range(8):
                a = k * math.pi / 4 + 0.3
                s += tinta([(cx + math.cos(a) * 250, tc - 50 + math.sin(a) * 215), (cx + math.cos(a + 0.22) * 255, tc - 50 + math.sin(a + 0.22) * 220)], w=6, seed=f"f{k}", ponta=(0.3, 0.3))
        if i == 2:
            for k in range(6): s += tinta([(cx - 150 + k * 60, tc + 178 + (k % 2) * 10), (cx - 153 + k * 60, tc + 226 + (k % 3) * 10)], w=7, seed=f"b{k}", ponta=(0.05, 0.6))
        s += g(A.astronauta(**v), cx, tc - 130 * E, 0, E)
        ty = tc + (40 if i == 0 else -60)
        s += texto(nome, 800, ty - 10, 32, peso="bold")
        for k, l in enumerate(notas[nome]): s += texto(l, 800, ty + 34 + k * 34, 25)
        if i < 2: s += regua(70, 705 + i * 570, 1010, f"pa{i + 2}")
    grava("poses-acao.png", s, 1080, 1920, 53)

# ---------- recorte articulado: peças PNG + pivôs ----------
K = 1.3; pecas = {}
def exporta(nome, corpo, bbox):
    x0, y0, x1, y1 = bbox; w, h = x1 - x0, y1 - y0
    arq = os.path.join(PUB, nome + ".png"); tmp = arq + ".svg"
    open(tmp, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x0} {y0} {w} {h}">{corpo}</svg>')
    W, H = round(w * K), round(h * K)
    subprocess.run(["rsvg-convert", "-w", str(W * 2), "-h", str(H * 2), tmp, "-o", arq], check=True); os.remove(tmp)
    Image.open(arq).resize((W, H), Image.LANCZOS).save(arq, optimize=True)
    pecas[nome] = dict(w=W, h=H, ox=round(-x0 * K, 1), oy=round(-y0 * K, 1))
def sprites():
    vistas = {}
    for v, yaw in (("F", 0.0), ("Q", 0.5)):
        oE, oD = A.ombros(yaw); qE, qD = A.quadris(yaw)
        vistas[v] = dict(yaw=yaw, ombroE=oE, ombroD=oD, quadrilE=qE, quadrilD=qD, cabeca=(A.HC[0] + yaw * 10, A.HC[1] + 14))
        exporta(f"{v}_tronco", A.tronco(yaw, "astro"), (-160, -10, 160, 275))
        exporta(f"{v}_mochila", A.mochila(yaw, "astromoc"), (-215, -90, 150, 220))
        exporta(f"{v}_aro", A.aro(yaw, "astroaro"), (-120, -30, 125, 40))
        for e in A.EXPR: exporta(f"{v}_cab_{e}", A.cabeca(yaw, e, "astrocab"), (-125, -125, 130, 115))
        exporta(f"{v}_canelaE", A.canela("astrope", -1 if yaw < 0.2 else 1), (-95, -14, 95, 122))
    exporta("costas_tronco", A.tronco(0, "astro", True), (-160, -10, 160, 275)); exporta("costas_mochila", A.mochila(0, "astromoc", True), (-125, -45, 125, 215)); exporta("costas_cab", A.cabeca(0, "neutro", "astrocab", True), (-125, -125, 130, 115))
    exporta("canelaD", A.canela("astropd", 1), (-95, -14, 95, 122))
    for lado, sd in (("E", "astrobe"), ("D", "astrobd")):
        exporta(f"bracoSup{lado}", A.braco_sup(sd), (-52, -20, 52, 108)); exporta(f"ante{lado}", A.braco_ante(sd), (-52, -16, 52, 172))
    exporta("coxaE", A.coxa("astrope"), (-64, -18, 64, 62)); exporta("coxaD", A.coxa("astropd"), (-64, -18, 64, 62))
    exporta("pescoco", forma([(-30, -50), (30, -50), (36, 6), (-36, 6)], "papel", "astropesc", contorno=4, sombra=6, luz=0, tex=0), (-45, -60, 45, 15))
    exporta("capacete_fundo", A.capacete_fundo("astrocap"), (-165, -315, 165, 15)); exporta("capacete_vidro", A.capacete_vidro("astrocap") + A.antena("astroant"), (-165, -380, 165, 15))
    for nome, v in A.ACAO.items():  # poses de ação inteiras (para testes de cenário)
        exporta("pose_" + nome.split()[0], A.astronauta(**v), (-520, -390, 520, 650))
    json.dump(dict(K=K, pecas=pecas, vistas=vistas, medidas=dict(cotovelo=90, mao=120, joelho=50, capacete=dict(centro=A.HC, raio=A.RH), pes=425, topo=-360),
                   expr={e: dict(incl=A.EXPR[e]["incl"]) for e in A.EXPR}), open(os.path.join(AQUI, "..", "..", "src", "kit", "astronauta-sprites.json"), "w"), ensure_ascii=False, indent=1)
    print(len(pecas), "sprites")

import sys
if "poses" in sys.argv: poses()
elif "sprites" in sys.argv: sprites()
else:
    ficha(); poses(); sprites()
