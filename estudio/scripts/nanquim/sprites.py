"""Sprites PNG transparentes do Seu Quesito (recorte articulado) a partir do motor de tinta, com seeds fixas.
Saída: estudio/public/quesito/*.png + estudio/src/kit/quesito-sprites.json (tamanho, origem e pivôs de cada peça).
Também gera a pá (objeto) e o papel/grão de fundo (papel.jpg, usado em multiply por cima do vídeo).
uso: python3 sprites.py"""
import json, math, os, subprocess
import numpy as np
from PIL import Image
from nanquim import PAL, tinta, forma, tubo, bolha, g
import personagem as P

AQUI = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(AQUI, "..", "..", "public", "quesito")
MANIF = os.path.join(AQUI, "..", "..", "src", "kit", "quesito-sprites.json")
os.makedirs(PUB, exist_ok=True)
K = 1.3  # px por unidade do personagem
SEED = "quesito"
P.RUBOR = ("tinta", 0.32)   # nos vídeos a ferrugem é RESERVADA ao gorro
P.LINGUA = ("papel", 1)
pecas = {}

def exporta(nome, corpo, bbox):
    x0, y0, x1, y1 = bbox; w, h = x1 - x0, y1 - y0
    arq = os.path.join(PUB, nome + ".png"); tmp = arq + ".svg"
    open(tmp, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x0} {y0} {w} {h}">{corpo}</svg>')
    W, H = round(w * K), round(h * K)
    subprocess.run(["rsvg-convert", "-w", str(W * 2), "-h", str(H * 2), tmp, "-o", arq], check=True); os.remove(tmp)
    Image.open(arq).resize((W, H), Image.LANCZOS).save(arq, optimize=True)
    pecas[nome] = dict(w=W, h=H, ox=round(-x0 * K, 1), oy=round(-y0 * K, 1))

VISTAS = {"F": 0.0, "Q": 0.5}
EXPRS = ["neutro", "curioso", "espantado", "apavorado", "triunfante", "desconfiado"]
pivos = {}
for v, yaw in VISTAS.items():
    oE, oD = P.ombros(yaw); nx = yaw * 138
    pivos[v] = dict(yaw=yaw, ombroE=oE, ombroD=oD, quadrilE=P.quadril(-1, yaw), quadrilD=P.quadril(1, yaw), cabeca=(yaw * 22, -118), bigE=(nx - 6, 60), bigD=(nx + 6, 60))
    exporta(f"{v}_tronco", P.tronco(yaw, SEED), (-175, -40, 175, 335))
    for k, lado in ((-1, "E"), (1, "D")):
        exporta(f"{v}_perna{lado}", P.perna(k, yaw, SEED), (-80, -8, 80, 140))
    exporta(f"{v}_bigD", P._asa(1, 1 - 0.78 * yaw, SEED + "cabbd"), (-12, -34, 180, 100))
    for e in EXPRS:
        for pk in (False, True):
            exporta(f"{v}_cab_{e}{'_pisca' if pk else ''}", P.cabeca(yaw, e, SEED + "cab", bigode=False, com_gorro=False, piscar=pk, extras=False, inclinar=False), (-195, -150, 215, 170))
exporta("bigE", P._asa(-1, 1, SEED + "cabbe"), (-180, -34, 12, 100))
exporta("gorro", P.gorro(SEED + "cabg", 0, com_pompom=False), (-160, -400, 205, -45))
# pompom com o fio: origem no ponto em que o fio prende no gorro (120, -222)
exporta("pompom", g(P.pompom(SEED + "cabg"), -120, 222), (-50, -6, 45, 112))
for lado, sd in (("E", "be"), ("D", "bd")):
    exporta(f"bracoSup{lado}", P.braco_sup(SEED + sd), (-46, -22, 46, 138))
    exporta(f"ante{lado}", P.braco_ante(SEED + sd), (-46, -20, 46, 184))
# pá: origem no ponto do cabo em que a mão segura; cabo para cima (-) e lâmina para baixo (+)
pa = forma(tubo([(0, -235), (0, 0), (0, 255)], [17, 15, 16]), "ocre", "cabo", contorno=3.6, sombra=5, luz=0, tex=0.7, tom=1)
pa += tinta(bolha(0, -258, 25, 22, "punho", 9, 0.06), w=8, seed="punho", fechado=True)
pa += forma([(-38, 250), (36, 256), (30, 318), (0, 358), (-32, 314)], "petroleo", "lamina", contorno=4.5, sombra=12, luz=7, tex=0.8, tom=2)
exporta("pa", pa, (-55, -295, 55, 370))
# gota (o gorro pingando): petróleo luz
exporta("gota", forma([(0, -20), (11, 4), (0, 16), (-11, 4)], "petroleo", "gota", contorno=3, sombra=0, luz=4, tex=0, tom=2), (-18, -26, 18, 22))

manifesto = dict(K=K, pecas=pecas, vistas=pivos, expr={e: dict(incl=P.EXPR[e]["incl"], gorro=P.EXPR[e]["gorro"], big=P.EXPR[e]["big"]) for e in EXPRS},
                 medidas=dict(cotovelo=118, mao=138, topoGorro=-500, pes=424, pompom=(120, -222)))
json.dump(manifesto, open(MANIF, "w"), ensure_ascii=False, indent=1)

# papel/grão (multiply por cima de tudo, menos dos textos): grão fino, manchas largas, fibras e vinheta quente
w, h = 1080, 1920; rs = np.random.default_rng(41)
a = np.ones((h, w, 3), np.float32)
mancha = np.asarray(Image.fromarray((rs.random((h // 28 + 2, w // 28 + 2)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32)[..., None] / 255.0 - 0.5
a += rs.normal(0, 0.022, (h, w, 1)).astype(np.float32) + 0.05 * mancha - 0.03
fib = np.zeros((h, w), np.float32)
for _ in range(w * h // 8000):
    x, y = rs.integers(0, w - 14), rs.integers(0, h - 3); fib[y, x:x + rs.integers(5, 14)] = rs.uniform(-0.06, 0.02)
a += fib[..., None]
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
rr = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / math.sqrt(2)
v = 1 - 0.26 * np.clip((rr - 0.5) / 0.5, 0, 1) ** 1.8
a = a * v[..., None] * np.array([1.0, 0.985, 0.95], np.float32) ** (1 - v[..., None])
Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(PUB, "papel.jpg"), quality=92)
print(len(pecas), "sprites;", sum(os.path.getsize(os.path.join(PUB, f)) for f in os.listdir(PUB)) // 1024, "kB")
