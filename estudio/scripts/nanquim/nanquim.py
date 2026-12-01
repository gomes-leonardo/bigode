"""Estilo NANQUIM do canal "Já imaginou se?" — tudo desenhado em código (Python -> SVG -> rsvg-convert -> Pillow/NumPy).

Motor:
  tinta()   traço de pena: polígono PREENCHIDO de largura variável, pontas afiladas, tremor de mão com seed fixa
            (nunca stroke de SVG, nunca contorno uniforme; a mesma seed dá sempre a mesma linha -> não treme entre quadros)
  forma()   preenchimento chapado com 1 tom de sombra + 1 de luz de borda dura, textura de tracinhos e pontos
            (não hachura) e contorno a tinta
  acabamento()  tinta suave, grão de papel, leve bloom e vinheta (Pillow/NumPy)
Paleta TRAVADA do canal: PAL (5 cores; cada uma com base, sombra e luz).
"""
import math, random, subprocess, zlib
import numpy as np
from PIL import Image, ImageFilter

# ---------------- paleta travada (base, sombra, luz) ----------------
PAL = {
    "papel":    ("#EDE2C8", "#D3C29D", "#F9F2E0"),  # papel envelhecido: fundo, pele, luz
    "tinta":    ("#2B1D14", "#17100A", "#5B4534"),  # nanquim sépia quente: traço, botas, bigode
    "ferrugem": ("#B4472C", "#7E2E1C", "#D66D49"),  # gorro (assinatura do personagem)
    "petroleo": ("#2F5F6B", "#1E414A", "#56909B"),  # casaco
    "ocre":     ("#D9A548", "#A8762A", "#EFCB7C"),  # pompom, cachecol, chão de terra, luz quente
}
NOMES = {"papel": "Papel", "tinta": "Nanquim sépia", "ferrugem": "Ferrugem", "petroleo": "Petróleo", "ocre": "Ocre"}
LUZ = (-0.72, -0.69)  # de onde vem a luz (cima-esquerda), para as bordas duras de sombra/luz

_uid = [0]
def uid():
    _uid[0] += 1
    return _uid[0]
def R(seed):
    return random.Random(zlib.crc32(str(seed).encode()))

def catmull(pts, fechado=False, passo=5.0):
    n = len(pts); out = []
    if n < 2: return list(pts)
    for i in (range(n) if fechado else range(n - 1)):
        p0 = pts[(i - 1) % n] if (fechado or i > 0) else pts[0]
        p1 = pts[i]; p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (fechado or i + 2 < n) else pts[-1]
        m = max(2, int(math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / passo))
        for j in range(m):
            t = j / m; t2 = t * t; t3 = t2 * t
            out.append(tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3) for k in (0, 1)))
    if not fechado: out.append(tuple(pts[-1]))
    return out

def ruido(seed, k=5):
    """ruído periódico suave em t∈[0,1], ~[-1,1], sempre igual para a mesma seed"""
    r = R(seed); comp = [(1.0 / (i ** 0.8), r.uniform(0, 2 * math.pi), i) for i in range(1, k + 1)]
    tot = sum(a for a, _, _ in comp)
    return lambda t: sum(a * math.sin(2 * math.pi * i * t + ph) for a, ph, i in comp) / tot

def _d(P):
    return "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in P) + " Z"

def tinta(pts, w=5.0, seed="t", fechado=False, cor="tinta", tom=0, ponta=(0.10, 0.22), tremor=None, suave=True, op=1.0):
    """traço de pena como polígono preenchido: largura varia com a 'pressão', pontas afilam, a mão treme (seed fixa)"""
    P = catmull(pts, fechado, 4.0) if suave else list(pts)
    n = len(P)
    if n < 2: return ""
    L = [0.0]
    for i in range(1, n): L.append(L[-1] + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
    tot = (L[-1] + (math.hypot(P[0][0] - P[-1][0], P[0][1] - P[-1][1]) if fechado else 0)) or 1.0
    f, g = ruido(f"{seed}w"), ruido(f"{seed}d")
    tremor = min(w * 0.24, 2.2) if tremor is None else tremor
    esq, dir_ = [], []
    for i, (x, y) in enumerate(P):
        a = P[(i - 1) % n] if (fechado or i > 0) else P[i]
        b = P[(i + 1) % n] if (fechado or i < n - 1) else P[i]
        tx, ty = b[0] - a[0], b[1] - a[1]; q = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / q, tx / q
        t = L[i] / tot
        ww = w * (0.74 + 0.40 * f(t))
        if not fechado:
            if ponta[0] > 0: ww *= min(1.0, t / ponta[0]) ** 0.75
            if ponta[1] > 0: ww *= min(1.0, (1 - t) / ponta[1]) ** 0.9
        ww = max(ww, 0.3)
        dd = tremor * g(t)
        cx, cy = x + nx * dd, y + ny * dd
        esq.append((cx + nx * ww / 2, cy + ny * ww / 2)); dir_.append((cx - nx * ww / 2, cy - ny * ww / 2))
    c = PAL[cor][tom]
    o = f' opacity="{op}"' if op < 1 else ""
    if fechado:
        return f'<path d="{_d(esq)} {_d(dir_[::-1])}" fill="{c}" fill-rule="evenodd"{o}/>'
    return f'<path d="{_d(esq + dir_[::-1])}" fill="{c}"{o}/>'

def tracinhos(bbox, seed, dens=1.0, ang=58, cor="tinta", op=0.55):
    """textura: tracinhos soltos (não hachura: posições e ângulos sorteados com seed fixa)"""
    x0, y0, x1, y1 = bbox; r = R(seed); s = ""
    for k in range(int((x1 - x0) * (y1 - y0) / 1100 * dens)):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1); a = math.radians(ang + r.uniform(-28, 28)); l = r.uniform(6, 15)
        s += tinta([(x, y), (x + math.cos(a) * l, y + math.sin(a) * l)], w=r.uniform(1.6, 3.0), seed=f"{seed}{k}", cor=cor, op=op, ponta=(0.2, 0.5), suave=False if l < 4 else True)
    return s
def pontos(bbox, seed, dens=1.0, cor="tinta", op=0.4):
    x0, y0, x1, y1 = bbox; r = R(seed); s = ""
    for k in range(int((x1 - x0) * (y1 - y0) / 1500 * dens)):
        s += f'<circle cx="{r.uniform(x0, x1):.1f}" cy="{r.uniform(y0, y1):.1f}" r="{r.uniform(0.8, 2.1):.1f}" fill="{PAL[cor][0]}" opacity="{op}"/>'
    return s

def forma(pts, cor, seed, contorno=5.0, sombra=16.0, luz=9.0, tex=1.0, suave=True, tom=0, luzdir=LUZ, cores=None, op=1.0):
    """chapado + crescente de sombra + crescente de luz (borda dura) + tracinhos na sombra + pontos + contorno a tinta"""
    P = catmull(pts, True, 5.0) if suave else list(pts)
    d = _d(P); i = uid()
    xs, ys = [p[0] for p in P], [p[1] for p in P]
    bb = (min(xs) - 30, min(ys) - 30, max(xs) + 30, max(ys) + 30)
    rect = f'x="{bb[0]:.0f}" y="{bb[1]:.0f}" width="{bb[2] - bb[0]:.0f}" height="{bb[3] - bb[1]:.0f}"'
    base, sb, lz = PAL[cor]
    if tom: base = PAL[cor][tom]
    if cores: base, sb, lz = cores  # trio (base, sombra, luz) explícito, sempre com tons da paleta
    lx, ly = luzdir
    s = f'<defs><clipPath id="c{i}"><path d="{d}"/></clipPath>'
    if sombra:
        s += f'<mask id="m{i}" maskUnits="userSpaceOnUse" {rect}><rect {rect} fill="white"/><path d="{d}" transform="translate({lx * sombra:.1f} {ly * sombra:.1f})" fill="black"/></mask>'
    s += f'</defs><g clip-path="url(#c{i})"' + (f' opacity="{op}"' if op < 1 else "") + ">"
    if luz:
        s += f'<rect {rect} fill="{lz}"/><path d="{d}" transform="translate({-lx * luz:.1f} {-ly * luz:.1f})" fill="{base}"/>'
    else:
        s += f'<rect {rect} fill="{base}"/>'
    if sombra:
        s += f'<g mask="url(#m{i})"><rect {rect} fill="{sb}"/>' + (tracinhos(bb, f"{seed}tr", 1.6 * tex) if tex else "") + "</g>"
    elif tex: s += tracinhos(bb, f"{seed}tr", 0.35 * tex, op=0.4)
    if tex: s += pontos(bb, f"{seed}pt", 0.5 * tex)
    s += "</g>"
    if contorno: s += tinta(P, w=contorno, seed=f"{seed}c", fechado=True, suave=False)
    return s

def tubo(centro, larguras):
    """polígono de um tubo afilado (manga, perna, gorro) a partir da linha central e das larguras"""
    esq, dir_ = [], []
    n = len(centro)
    for i, (x, y) in enumerate(centro):
        a = centro[max(0, i - 1)]; b = centro[min(n - 1, i + 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]; q = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / q, tx / q; w = larguras[i] / 2
        esq.append((x + nx * w, y + ny * w)); dir_.append((x - nx * w, y - ny * w))
    return esq + dir_[::-1]

def bolha(cx, cy, rx, ry, seed, n=10, irr=0.08):
    r = R(seed)
    return [(cx + math.cos(2 * math.pi * k / n) * rx * (1 + r.uniform(-irr, irr)), cy + math.sin(2 * math.pi * k / n) * ry * (1 + r.uniform(-irr, irr))) for k in range(n)]

def g(conteudo, x=0, y=0, rot=0, esc=1, extra=""):
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f}) scale({esc})" {extra}>{conteudo}</g>'

def texto(s, x, y, tam=30, cor="tinta", ancora="middle", italico=True, peso="normal", esp=0):
    return (f'<text x="{x}" y="{y}" font-family="Liberation Serif, DejaVu Serif, serif" font-size="{tam}" font-weight="{peso}" '
            f'{"font-style=\'italic\' " if italico else ""}letter-spacing="{esp}" text-anchor="{ancora}" fill="{PAL[cor][0]}">{s}</text>')

def svg(w, h, corpo, fundo="papel"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><rect width="{w}" height="{h}" fill="{PAL[fundo][0]}"/>{corpo}</svg>'

# ---------------- acabamento: tinta suave, grão, leve bloom, vinheta ----------------
def acabamento(arq_svg, arq_png, w, h, seed=7, escala=2):
    tmp = arq_png + ".tmp.png"
    subprocess.run(["rsvg-convert", "-w", str(w * escala), "-h", str(h * escala), arq_svg, "-o", tmp], check=True)
    im = Image.open(tmp).convert("RGB").resize((w, h), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255.0
    # tinta suave: a tinta "abre" um pouco no papel (mistura com um desfoque curto)
    suave = np.asarray(im.filter(ImageFilter.GaussianBlur(1.1)), np.float32) / 255.0
    a = 0.62 * a + 0.38 * np.minimum(a, suave)
    # leve bloom: o claro vaza um pouco
    lum = a.mean(axis=2, keepdims=True)
    claro = Image.fromarray((np.clip(a * (lum > 0.72), 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))
    b = np.asarray(claro, np.float32) / 255.0
    a = 1 - (1 - a) * (1 - 0.10 * b)
    # grão de papel: fino + manchas largas + fibras
    rs = np.random.default_rng(seed)
    fino = rs.normal(0, 0.022, (h, w, 1)).astype(np.float32)
    mancha = np.asarray(Image.fromarray((rs.random((h // 24 + 2, w // 24 + 2)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32)[..., None] / 255.0 - 0.5
    a = a + fino + 0.045 * mancha
    fib = np.zeros((h, w), np.float32)
    for _ in range(int(w * h / 9000)):
        x, y = rs.integers(0, w - 14), rs.integers(0, h - 3); l = rs.integers(5, 14)
        fib[y, x:x + l] = rs.uniform(-0.05, 0.03)
    a = a + fib[..., None]
    # vinheta quente
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rr = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / math.sqrt(2)
    v = 1 - 0.30 * np.clip((rr - 0.45) / 0.55, 0, 1) ** 1.7
    a = a * v[..., None] * np.array([1.0, 0.985, 0.955], np.float32) ** (1 - v[..., None]) 
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(arq_png)
    import os; os.remove(tmp)
