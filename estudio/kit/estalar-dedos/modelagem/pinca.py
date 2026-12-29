"""Acha a pose em que polegar e indicador se opõem com um vão dado (segurando a ponta de um dedo). uso: python3 pinca.py <vão>"""
import json, struct, sys
import numpy as np
from pathlib import Path
from scipy.optimize import minimize
b = (Path(__file__).resolve().parents[3] / "public/estalar-dedos/formas.bin").read_bytes(); n = struct.unpack("<I", b[:4])[0]; c = json.loads(b[4:4 + n])
le = lambda k: np.frombuffer(b, c[k]["t"], int(np.prod(c[k]["s"])), 4 + n + c[k]["o"]).reshape(c[k]["s"]).astype(float)
J, E, D = le("jun_p"), le("jun_e"), le("jun_d"); GAP = float(sys.argv[1]) if len(sys.argv) > 1 else 1.15
def rot(a, g):
    g = np.radians(g); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(g) * K + (1 - np.cos(g)) * K @ K
def fk(i, p):
    R, t = np.eye(3), np.zeros(3); out = []
    for j in range(3):
        M = rot(E[i, j], p[j])
        if j == 0:
            M = rot(D[i, 0], -p[3]) @ M
            if len(p) > 4: v = J[i, 1] - J[i, 0]; M = M @ rot(v / np.linalg.norm(v), p[4])
        m = J[i, j] - M @ J[i, j]; R, t = R @ M, R @ m + t; out.append((R, t))
    return out
def pad(i, p):
    R, t = fk(i, p)[2]; d = J[i, 3] - J[i, 2]; q = R @ (J[i, 2] + .62 * d) + t; return q, -R @ D[i, 2], R @ (d / np.linalg.norm(d))
def custo(x):
    ti, id_ = x[:5], x[5:]; a, na, da = pad(0, ti); b_, nb, db_ = pad(1, id_); s = b_ - a; l = np.linalg.norm(s) + 1e-9; s /= l
    alvo = 2 * .46 + GAP
    r = 6 * (l - alvo) ** 2 + 2.5 * (1 - na @ s) + 2.5 * (1 + nb @ s) + 1.0 * (1 - da @ db_)
    return r + 2e-4 * ((x - x0) ** 2 @ np.array([1, 1, 1, 1, .4, 1, 1, 1, 6]))
x0 = np.array([20, 10, 10, 10, 0, 40, 35, 15, 0.])
m = min((minimize(custo, x0 + np.random.RandomState(k).randn(9) * 15, method="L-BFGS-B", bounds=[(-25, 55), (-15, 45), (-15, 50), (-45, 45), (-70, 70), (0, 80), (0, 80), (-5, 45), (-10, 10)]) for k in range(16)), key=lambda r: r.fun)
print(round(m.fun, 3), np.round(m.x, 1).tolist()); a, na, da = pad(0, m.x[:5]); b_, nb, db_ = pad(1, m.x[5:]); print("vão", np.linalg.norm(b_ - a) - .92, "oposição", na @ nb, "frente", da @ db_)
