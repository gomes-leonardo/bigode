"""Kit "estalar-dedos": grava public/estalar-dedos/formas.bin. Mão com pesos (dois níveis de detalhe), eixos de flexão das 15 juntas,
articulação em corte (cabeça da falange, base da falange, cartilagens), osso de falange para o raio-X e jaleco pendurado.
uso: python3 kit/estalar-dedos/modelagem/formas.py"""
import sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem")); sys.path.insert(0, str(Path(__file__).parent))
from base import *
from subd import catmull, normais_v, tris
from concurrent.futures import ProcessPoolExecutor
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def uni(q): return q / np.linalg.norm(q, axis=-1, keepdims=True)
def m_mao():
    z = np.load(Path(__file__).with_name("mao_cc0.npz")); V0, F0, W0, P = z["v"].astype(float), z["f"].astype(int), z["w"].astype(float), z["j"].astype(float); d = {}
    ax, dr = np.zeros((5, 3, 3)), np.zeros((5, 3, 3))
    for i in range(5):
        b = uni(np.diff(P[i], axis=0)); 
        for j in range(3):
            k = W0[:, 1 + i * 3 + (2 if i == 0 else j)] > .6; q = V0[k] - V0[k].mean(0); bb = b[2 if i == 0 else j]; q = q - np.outer(q @ bb, bb); _, _, vt = np.linalg.svd(q, full_matrices=False); a = vt[0] if i == 0 else np.array([1., 0, 0]); a = uni(a - b[j] * (a @ b[j]))
            if np.cross(b[0], b[2]) @ a < 0: a = -a
            ax[i, j] = a; dr[i, j] = np.cross(b[j], a)  # dorso
    d["jun_p"] = P.astype(np.float32); d["jun_e"] = ax.astype(np.float32); d["jun_d"] = dr.astype(np.float32); print("eixo do polegar", ax[0].round(2).tolist())
    for nome, niv in (("mao", 2), ("mab", 1)):
        X, F = catmull(np.c_[V0, W0], F0, niv); V, W = X[:, :3], np.clip(X[:, 3:], 0, 1); T = tris(F); N = normais_v(V, T); bi = np.argsort(-W, 1)[:, :4]; bw = np.take_along_axis(W, bi, 1); bw /= bw.sum(1, keepdims=True)
        no = np.zeros(len(V)); un = np.zeros(len(V)); 
        for i in range(5):
            for j in range(3): no = np.maximum(no, np.exp(-((V - P[i, j]) ** 2).sum(1) / .55 ** 2 * .45) * (W[:, 1 + i * 3:4 + i * 3].sum(1) > .15) * (0 if i == 0 and j == 0 else 1))
            b = uni(P[i, 3] - P[i, 2]); q = V - P[i, 3]; a = q @ b; l = np.abs(q @ ax[i, 2]); un = np.maximum(un, sm(.35, .7, N @ dr[i, 2]) * sm(-1.05, -.85, a) * sm(.50, .36, l) * (W[:, 3 + i * 3] > .7))
        e = empacota(nome, V, N, T, np.stack([no, un, np.zeros(len(V))], 1)); e[nome + "_c"] = np.round(np.stack([no, un, no * 0], 1).clip(0, 1) * 255).astype(np.uint8); e[nome + "_b"] = bi.astype(np.uint8); e[nome + "_w"] = np.round(bw * 255).astype(np.uint8); d.update(e); print(nome, V.shape)
    return d
# ---- articulação em corte: 1 unidade = ~3 mm; y para a ponta do dedo; o vão fica em y = 0
def cond(P, r=0.): return smin(elips(P, (-.86, -1.12, .05), (.98 + r, 1.02 + r, 1.28 + r)), elips(P, (.86, -1.12, .05), (.98 + r, 1.02 + r, 1.28 + r)), .30)
def cabeca(P):
    y = P[..., 1]; r = np.interp(y, [-14, -9, -6, -3.4, -2.2, -1.2], [1.75, 1.35, 1.16, 1.22, 1.45, 1.5]).astype(np.float32)
    h = (np.sqrt((P[..., 0] / 1.06) ** 2 + (P[..., 2] / .92) ** 2) - r) * .85; h = smax(h, y + 1.35, .4); d = smin(h, cond(P), .55)
    return d + .010 * ruido_s(P, 2.2)
def base_(P):
    y = P[..., 1]; r = np.interp(y, [.2, .9, 1.6, 2.6, 4.2, 7, 14], [1.70, 1.88, 1.72, 1.36, 1.10, 1.02, 1.30]).astype(np.float32)
    h = (np.sqrt((P[..., 0] / 1.08) ** 2 + (P[..., 2] / .94) ** 2) - r) * .85; h = smax(h, .10 - y, .35); d = smax(h, -(cond(P, .16)), .14)
    return d + .010 * ruido_s(P + 9, 2.2)
def cart_a(P): return smax(smax(cabeca(P) - .17, -(cabeca(P) - .02), .02), -(P[..., 1] + 1.45 - .30 * np.abs(P[..., 0]) * .5), .10)
def cart_b(P): return smax(smax(base_(P) - .15, -(base_(P) - .02), .02), P[..., 1] - .72 + .12 * np.abs(P[..., 0]), .10)
def falange(P):
    """osso genérico de falange: base em y=0, cabeça em y=1"""
    y = P[..., 1]; r = np.interp(y, [-.02, .05, .16, .38, .62, .82, .90], [.150, .172, .140, .092, .084, .104, .10]).astype(np.float32); h = (np.hypot(P[..., 0], P[..., 2] * 1.12) - r) * .9; h = smax(smax(h, -y, .05), y - .92, .05)
    return smin(h, smin(elips(P, (-.058, .905, 0), (.082, .095, .105)), elips(P, (.058, .905, 0), (.082, .095, .105)), .03), .05)
def faz(a): n, fn, lo, hi, h = a; V, N, F = malha(fn, lo, hi, h); print(n, V.shape, flush=True); return empacota(n, V, N, F)
# ---- jaleco: altura ~3,2, ombros em y ~ 0
def jaleco(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; ang = np.arctan2(z, x); t = np.clip(-y / 2.7, 0, 1)
    dob = (np.sin(ang * 7 + 1.3) * .6 + np.sin(ang * 12 - y * .6) * .4) * .050 * t ** 1.2 + .018 * np.sin(y * 7 + x * 4) * (1 - t)
    rx = np.interp(y, [-2.75, -1.6, -.9, -.3, 0], [.82, .70, .64, .70, .60]); rz = np.interp(y, [-2.75, -1.2, -.2, 0], [.34, .28, .24, .14])
    c = (np.sqrt((x / (rx + dob)) ** 2 + (z / (rz + dob)) ** 2) - 1) * .26; c = smax(c, np.abs(y + 1.36) - 1.38, .06); om = caps(P, (-.52, -.10, 0), (.52, -.10, 0), .15, .15); c = smin(c, om, .16)
    for s in (-1, 1):
        man = smin(caps(P, (s * .62, -.14, 0), (s * .92, -1.05, .05), .17, .15), caps(P, (s * .92, -1.05, .05), (s * .90, -1.92, .20), .15, .135), .08) + .014 * np.sin(y * 13 + s) * sm(-.2, -1.0, y); man = smax(man, -1.86 - y, .03); c = smin(c, man, .07)
    # abertura da frente e gola em V
    fr = sm(0, .1, z); c = smax(c, np.minimum(.022 - np.abs(x - .03), z), .02); v = np.where(z > -.02, (.02 + np.clip(y + .95, 0, 2) * .30) - np.abs(x), -1.); c = smax(c, np.minimum(v, z + .02), .03)
    for s in (-1, 1):
        # lapelas e bolsos: placas finas pousadas na frente
        u = (np.abs(x) - (.02 + np.clip(y + .95, 0, 2) * .30)); lap = np.maximum(-u - .01, u - .17 * sm(-.98, -.55, y) * sm(.10, -.12, y) - .02)
        sup = np.abs(c - .022) - .018; c = smin(c, smax(sup, np.where((x * s > 0) & (z > .05) & (y > -.98) & (y < .1), lap, .3), .02), .015)
        bo = np.maximum(np.abs(x - s * .40) - .19, np.abs(y + 1.62) - .22); c = smin(c, smax(np.abs(c - .018) - .016, np.where(z > .05, bo, .3), .02), .012)
    return c
if __name__ == "__main__":
    S = R / "public/estalar-dedos/formas.bin"; d = m_mao()
    L = [("cab", cabeca, (-2.4, -13.5, -1.9), (2.4, .4, 1.9), .062), ("bas", base_, (-2.4, -.4, -2.0), (2.4, 13.5, 2.0), .062), ("caa", cart_a, (-2.5, -2.3, -2.0), (2.5, .5, 2.0), .040), ("cba", cart_b, (-2.5, -.6, -2.2), (2.5, 1.4, 2.2), .040),
         ("fal", falange, (-.24, -.06, -.2), (.24, 1.06, .2), .0135), ("jal", jaleco, (-1.25, -2.9, -.6), (1.25, .2, .6), .020)]
    with ProcessPoolExecutor(4) as ex:
        for e in ex.map(faz, L): d.update(e)
    salva(str(S), d)
