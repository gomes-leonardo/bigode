"""Kit "estalar-dedos": mão esquerda neutra (média de 6 formas) tirada da malha base do MakeHuman/MPFB2 (assets CC0 1.0,
https://github.com/makehumancommunity/mpfb2), com pesos dos 15 ossos dos dedos. O punho é fechado como peça de escultura.
Grava mao_cc0.npz (quads grossos). uso: python3 -I mao_base.py <pasta com base.obj, rig.json, w.json e targets/>
Quadro da mão: origem no punho, +y para os dedos, +z sai da palma, 1 unidade = ~1,8 cm (mão com 10 unidades)."""
import gzip, json, sys
from pathlib import Path
import numpy as np
D = Path(sys.argv[1]); V, F, g, J = [], [], "", {}
for l in open(D / "base.obj"):
    p = l.split()
    if not p: continue
    if p[0] == "v": V.append([float(x) for x in p[1:4]])
    elif p[0] == "g": g = p[1]
    elif p[0] == "f":
        q = [int(x.split("/")[0]) - 1 for x in p[1:]]
        if g == "body": F.append(q)
        elif g.startswith("joint-l-"): J.setdefault(g, set()).update(q)
V, F = np.array(V), np.array(F)
def alvo(n, k):
    for l in gzip.open(D / "targets" / (n + ".target.gz"), "rt"):
        p = l.split()
        if len(p) == 4 and p[0][0] != "#": V[int(p[0])] += k * np.array([float(x) for x in p[1:]])
for r in ("african", "asian", "caucasian"):
    for s in ("male", "female"): alvo(f"macrodetails/{r}-{s}-young", 1 / 6)
for s in ("male", "female"): alvo(f"macrodetails/universal-{s}-young-averagemuscle-averageweight", .5)
jt = {k: V[sorted(i)].mean(0) for k, i in J.items()}
W0 = json.load(open(D / "w.json"))["weights"]; rig = json.load(open(D / "rig.json")); rig = rig.get("bones", rig)
OS = [f"finger{i}-{j}.L" for i in range(1, 6) for j in (1, 2, 3)]
W = np.zeros((len(V), 16))
for k, n in enumerate(OS):
    for i, w in W0[n]: W[i, k + 1] += w
raiz = np.zeros(len(V))
for n in ("wrist.L", "metacarpal1.L", "metacarpal2.L", "metacarpal3.L", "metacarpal4.L", "lowerarm02.L", "lowerarm01.L"):
    for i, w in W0[n]: raiz[i] += w
W[:, 0] = raiz
P = np.array([[jt[rig[f"finger{i}-{j}.L"]["head"]["cube_name"]] for j in (1, 2, 3)] + [jt[rig[f"finger{i}-3.L"]["tail"]["cube_name"]]] for i in range(1, 6)])  # 5x4x3
pu = jt[rig["wrist.L"]["head"]["cube_name"]]
y = P[2, 0] - pu; y /= np.linalg.norm(y); lat = P[4, 0] - P[1, 0]; lat -= y * (lat @ y); lat /= np.linalg.norm(lat); z = np.cross(lat, y)
# palma: lado para onde o polegar avança
if (P[0, 3] - pu) @ z < 0: z = -z
x = np.cross(y, z); R = np.stack([x, y, z]); esc = 10 / np.linalg.norm(P[2, 3] - pu)
f = lambda q: (q - pu) @ R.T * esc
V, P = f(V), f(P)
w = W.sum(1); m = (w[F] > .5).all(1); F = F[m]; C = V[F].mean(1); F = F[(C[:, 1] > -1.35)]; 
# maior peça
u, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 4); V, W = V[u], W[u]
e = np.concatenate([F[:, [k, (k + 1) % 4]] for k in range(4)]); s = {(a, b) for a, b in e.tolist()}; bd = {a: b for a, b in s if (b, a) not in s}
print("mão", V.shape, F.shape, "borda", len(bd), V.min(0), V.max(0))
L = [next(iter(bd))]
while bd[L[-1]] != L[0]: L.append(bd[L[-1]])
assert len(L) == len(bd), (len(L), len(bd))
L = np.array(L); yb = -1.55; V[L, 1] = yb; W[L] = 0; W[L, 0] = 1; c = V[L].mean(0)
# tampa arredondada do punho
n = len(L); assert n % 2 == 0, n; ant = L
for dy, k in ((-.40, 1.0), (-.72, .93), (-.92, .76), (-1.0, .48)):
    a = len(V); q = c + (V[L] - c) * np.array([k, 1, k]); q[:, 1] = yb + dy; V = np.r_[V, q]; W = np.r_[W, np.eye(16)[[0] * n]]; nv = np.arange(a, a + n)
    F = np.r_[F, np.stack([np.roll(ant, -1), ant, nv, np.roll(nv, -1)], 1)]; ant = nv
F = np.r_[F, np.array([[ant[i + 1], ant[i], ant[n - 1 - i], ant[n - 2 - i]] for i in range(n // 2 - 1)])]
W /= W.sum(1, keepdims=True)
np.savez_compressed(Path(__file__).with_name("mao_cc0.npz"), v=V.astype(np.float32), f=F.astype(np.uint16), w=W.astype(np.float32), j=P.astype(np.float32)); print(np.round(P, 2).tolist())
