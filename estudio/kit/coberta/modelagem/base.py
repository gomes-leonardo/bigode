"""Kit "coberta": utilitários de modelagem por SDF (numpy) e gravação binária lida por kit/coberta/malhas.ts.
Coordenadas do quarto: metros, y para cima, colchão em y=0, cabeceira em -z, pés em +z, a pessoa olha para +x."""
import json, struct
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates

def v(*a): return np.array(a, np.float32)
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def elips(P, c, r, R=None):
    q = P - np.asarray(c, np.float32)
    if R is not None: q = q @ np.asarray(R, np.float32)   # R: colunas = eixos locais
    r = np.asarray(r, np.float32)
    k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def caps(P, a, b, ra, rb):
    a, b = np.asarray(a, np.float32), np.asarray(b, np.float32)
    ab = b - a; t = np.clip(((P - a) @ ab) / max(1e-9, float(ab @ ab)), 0, 1)
    return np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)
def caixa(P, c, h, r):
    q = np.abs(P - np.asarray(c, np.float32)) - (np.asarray(h, np.float32) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def rot(ax, g):
    a = np.radians(g); c, s = np.cos(a), np.sin(a)
    return np.array({"x": [[1,0,0],[0,c,-s],[0,s,c]], "y": [[c,0,s],[0,1,0],[-s,0,c]], "z": [[c,-s,0],[s,c,0],[0,0,1]]}[ax], np.float32)

_rs = np.random.RandomState(7); _RU = _rs.rand(32, 32, 32).astype(np.float32)
def ruido(P, esc=1.0):
    q = (P * esc) % 32
    return map_coordinates(_RU, [q[..., 0], q[..., 1], q[..., 2]], order=1, mode="grid-wrap") * 2 - 1
def ruido_s(P, esc=1.0):
    q = P * esc; i = np.floor(q); f = q - i; f = f * f * (3 - 2 * f)
    return ruido(i + f)

def malha(fn, lo, hi, h):
    """marching cubes de fn em blocos + normais pelo gradiente analítico-numérico"""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [np.linspace(lo[i], lo[i] + h * (n[i] - 1), n[i], dtype=np.float32) for i in range(3)]
    vol = np.empty(n, np.float32)
    for k in range(0, n[0], 16):
        G = np.stack(np.meshgrid(ax[0][k:k + 16], ax[1], ax[2], indexing="ij"), -1)
        vol[k:k + 16] = fn(G)
    V, F, _, _ = marching_cubes(vol, 0.0, spacing=(h, h, h)); V = (V + lo).astype(np.float32)
    N = normais(fn, V, h * 0.6)
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    fn_ = np.cross(b - a, c - a); s = (fn_ * N[F[:, 0]]).sum(-1).sum()
    if s < 0: F = F[:, ::-1]
    ar = np.linalg.norm(fn_, axis=1); F = F[ar > 1e-12]
    # fora os pedacinhos soltos (menos de 2% dos vértices)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, r = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(V), len(V))), directed=False)
    F = F[(np.bincount(r) >= .02 * len(V))[r[F[:, 0]]]]
    return V, N, F.astype(np.uint32)
def normais(fn, V, e):
    N = np.stack([fn(V + e * np.eye(3, dtype=np.float32)[i]) - fn(V - e * np.eye(3, dtype=np.float32)[i]) for i in range(3)], -1)
    return (N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)).astype(np.float32)

def junta(ms):
    """junta malhas [(V,N,F,cor)] numa só"""
    Vs, Ns, Fs, Cs, o = [], [], [], [], 0
    for V, N, F, C in ms:
        C = np.broadcast_to(np.asarray(C, np.float32), (len(V), 3))
        Vs.append(V); Ns.append(N); Fs.append(F + o); Cs.append(C); o += len(V)
    return np.concatenate(Vs), np.concatenate(Ns), np.concatenate(Fs).astype(np.uint32), np.concatenate(Cs)

def hexc(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32) ** 2.2

def salva(p, d):
    cab, bl, o = {}, [], 0
    for k, a in d.items():
        a = np.ascontiguousarray(a); b = a.tobytes(); b += b"\0" * (-len(b) % 4)
        cab[k] = dict(t=a.dtype.name, s=list(a.shape), o=o); bl.append(b); o += len(b)
    j = json.dumps(cab).encode(); j += b" " * (-(len(j)) % 4)
    open(p, "wb").write(struct.pack("<I", len(j)) + j + b"".join(bl))
    print(p, f"{(o + len(j)) / 1e6:.2f} MB")
def empacota(nome, V, N, F, C=None):
    d = {nome + "_p": V.astype(np.float32), nome + "_n": np.round(np.clip(N, -1, 1) * 32767).astype(np.int16), nome + "_i": F.astype(np.uint32)}
    if C is not None: d[nome + "_c"] = np.round(np.clip(C, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
    return d
