"""Cérebro translúcido, coração estilizado e travesseiros. uso: python3 objetos.py <saida.bin>"""
import sys
from base import *
def cerebro(P):
    q = P.copy(); z = np.abs(q[..., 2])          # x frente, y cima, z lateral
    qs = np.stack([q[..., 0], q[..., 1], z], -1)
    d = elips(qs, (.0, .012, .034), (.098, .070, .044)); d = smin(d, elips(qs, (.030, -.022, .044), (.050, .030, .028)), .02)
    d = smin(d, elips(qs, (-.062, -.036, .026), (.034, .024, .030)), .010); d = smin(d, caps(q, (-.030, -.030, 0), (-.046, -.085, 0), .017, .011), .014)
    R = np.random.RandomState(4); n = 0
    for _ in range(22):   # soma de ondas de mesmo comprimento: as linhas de zero formam giros sinuosos
        k = R.normal(size=3); k *= 150 / np.linalg.norm(k); n = n + np.cos(qs @ k.astype(np.float32) + R.uniform(0, 6.28))
    s = np.exp(-(n / 1.15) ** 2)
    fora = np.clip((d + .02) / .02, 0, 1); return d + .0068 * s * fora - .002
def coracao(P):
    x, y, z = P[..., 0] / .05, P[..., 1] / .05, np.abs(P[..., 2]) / .05   # z lateral
    a = elips(P, (0, .012, 0), (.026, .03, .03)); 
    l = np.stack([P[..., 0], P[..., 1], np.abs(P[..., 2])], -1)
    d = smin(elips(l, (0, .0135, .0185), (.0235, .0245, .0245)), caps(l, (0, .004, .015), (0, -.036, 0), .0215, .0055), .014); return d
def travesseiro(P, c, h, dent=None, sem=0):
    q = (P - v(*c)) / v(*h); ax, az = np.abs(q[..., 0]), np.abs(q[..., 2])
    bx, bz = np.clip(1 - ax ** 4, 0, 1), np.clip(1 - az ** 4, 0, 1); e = (bx * bz) ** .42
    o = h[1] * (e * 1.0 + .05); lat = np.maximum(ax - (1.0 - .05 * (1 - az ** 2)), az - (1.0 - .07 * (1 - ax ** 2)))
    y = P[..., 1] - c[1]; r = .0
    rg = np.exp(-((1 - np.minimum(1, np.maximum(ax, az))) / .28) ** 2); an = np.arctan2(q[..., 2], q[..., 0])
    r = .010 * rg * ruido_s(np.stack([np.cos(an) * 2.2, np.sin(an) * 2.2, np.maximum(ax, az) * .5 + sem], -1), 5.0) + .004 * ruido_s(P * v(1, .3, 1) + sem, 11.0)
    top = o + r
    if dent is not None:
        for (dx, dz, ra, pr) in dent: top = top - pr * np.exp(-(((P[..., 0] - dx) / ra) ** 2 + ((P[..., 2] - dz) / (ra * .95)) ** 2))
    d = np.maximum(y - top, -y - o * .55); return smax(d * .75, lat * min(h[0], h[2]), .012)
def main(s):
    d = {}
    d.update(empacota("cer", *malha(cerebro, (-.12, -.11, -.10), (.12, .10, .10), .0023)))
    d.update(empacota("cor", *malha(coracao, (-.04, -.05, -.06), (.04, .05, .06), .0018)))
    a = lambda P: travesseiro(P, (.05, .062, -.72), (.36, .085, .235), [(.03, -.68, .135, .105)], 0)
    b = lambda P: travesseiro(P, (-.44, .062, -.74), (.33, .085, .225), None, 3)
    d.update(empacota("tr1", *malha(a, (-.34, -.01, -.98), (.44, .20, -.46), .006))); d.update(empacota("tr2", *malha(b, (-.80, -.01, -.98), (-.08, .20, -.49), .006))); salva(s, d)
if __name__ == "__main__": main(sys.argv[1])
