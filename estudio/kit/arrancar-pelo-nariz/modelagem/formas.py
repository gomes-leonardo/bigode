"""Kit "arrancar-pelo-nariz": corte anatômico limpo da entrada do nariz (SDF tirado da própria cabeça neutra, com o canal escavado), busto
escultural, arestas do triângulo no relevo do rosto, raízes dos fios, pulmões e cérebro (vindos dos kits soluco e braço).
Grava public/arrancar-pelo-nariz/formas.bin. uso: python3 kit/arrancar-pelo-nariz/modelagem/formas.py
Nariz: X = frente do rosto (direita da tela), Y = para cima, Z = para a câmera; o corte é Z = 0 e 1 unidade = ~4 mm."""
import sys, json, struct
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / "kit/coberta/modelagem")); sys.path.insert(0, str(Path(__file__).parent))
from base import *
from subd import catmull, normais_v, tris
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
from concurrent.futures import ProcessPoolExecutor
_d = np.load(Path(__file__).with_name("cabeca_cc0.npz")); V0, F0 = _d["v"].astype(float), _d["f"].astype(int)
ESC, X0, Y0, Z0 = 25.0, -.107, 6.996, 1.456
def paraNariz(V): return np.stack([(V[:, 2] - Z0) * ESC, (V[:, 1] - Y0) * ESC, -(V[:, 0] - X0) * ESC], -1)
def dirNariz(N): return np.stack([N[:, 2], N[:, 1], -N[:, 0]], -1)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# pele perto do nariz, bem fina, para distância com sinal
c = V0[F0].mean(1); perto = (np.abs(c[:, 0]) < .75) & (c[:, 1] > 6.05) & (c[:, 1] < 8.0) & (c[:, 2] > .55)
Vn, Fn = catmull(V0, F0[perto], 4); Nn = normais_v(Vn, tris(Fn)); u = np.unique(Fn); Vn, Nn = paraNariz(Vn[u]), dirNariz(Nn[u]); ARV = cKDTree(Vn)
def pele(P):
    s = P.shape[:-1]; q = P.reshape(-1, 3); d, i = ARV.query(q, k=4, workers=4); n = Nn[i]; h = ((q[:, None] - Vn[i]) * n).sum(-1); w = 1 / (d + 1e-3); h = (h * w).sum(1) / w.sum(1)
    r = np.where(np.abs(h) < .35, h, np.sign(h) * np.maximum(np.abs(h), d[:, 0] * .8)); return r.reshape(s).astype(np.float32)
# canal: linha central (x, y) e raios (no plano, na profundidade)
CAN = np.array([[1.25, -3.0, 1.00, 1.00], [1.15, -1.8, .92, 1.00], [.95, -.4, .93, 1.05], [.16, .90, .85, 1.08], [-1.12, 1.92, .74, 1.05], [-2.9, 2.70, 1.12, 1.10], [-5.4, 2.85, 1.55, 1.15], [-9.0, 2.75, 1.70, 1.15]])
_t = np.linspace(0, 1, len(CAN)); _f = CubicSpline(_t, CAN); LC = _f(np.linspace(0, 1, 160))
def canal(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; m = np.float32(9.)
    for a, b in zip(LC[:-1:2], LC[2::2]):
        ab = b[:2] - a[:2]; t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1]) / (ab @ ab), 0, 1); rx = a[2] + (b[2] - a[2]) * t; rz = a[3] + (b[3] - a[3]) * t
        e = np.hypot(x - a[0] - t * ab[0], y - a[1] - t * ab[1]) / rx; k = np.sqrt(e * e + ((z + .12) / rz) ** 2); m = np.minimum(m, (k - 1) * rx)
    # conchas nasais: duas prateleiras suaves no fundo do canal
    for yc, r in ((3.95, .34), (2.75, .38)):
        q = np.stack([(x + 5.4) / 3.0 * 1.0, y - yc - .05 * np.sin(x), z + 1.25], -1); k = np.linalg.norm(q / np.array([1.15, r, .62], np.float32), axis=-1); m = smax(m, -(k - 1) * r * .8, .25)
    return m
def cheia(P):
    # a boca do modelo é oca: preenche por dentro, atrás dos lábios, para o corte ser tecido cheio
    xb = np.interp(P[..., 1], [2.6, 4.6], [-1.0, -3.2]); d = smin(pele(P), P[..., 0] - xb, .5); return d
def nariz(P):
    d = cheia(P); d = smax(d, -canal(P), .20); return smax(d, P[..., 2], .14)
def malha_faixa(fn, lo, hi, h, r=4):
    """marching cubes com o campo exato só na faixa perto da superfície (longe dela vale o campo grosso interpolado)"""
    from scipy.ndimage import zoom
    import skimage.measure as sk
    lo = np.asarray(lo, float); nc = np.ceil((np.asarray(hi) - lo) / (h * r)).astype(int) + 1; n = (nc - 1) * r + 1; H = h * r
    ac = [np.float32(lo[i] + H * np.arange(nc[i])) for i in range(3)]; vc = fn(np.stack(np.meshgrid(*ac, indexing="ij"), -1))
    vol = vc
    for e in range(3):
        i = np.arange(n[e]) / r; a = np.minimum(i.astype(int), nc[e] - 2); t = (i - a).astype(np.float32); sh = [1, 1, 1]; sh[e] = -1; vol = np.take(vol, a, e) * (1 - t.reshape(sh)) + np.take(vol, a + 1, e) * t.reshape(sh)
    vol = vol.astype(np.float32); I = np.argwhere(np.abs(vol) < H * 1.5); print("faixa", len(I), vol.size, flush=True)
    vol[tuple(I.T)] = np.concatenate([fn((lo + h * I[k:k + 200000]).astype(np.float32)) for k in range(0, len(I), 200000)])
    V, F, _, _ = sk.marching_cubes(vol, 0.0, spacing=(h, h, h)); V = (V + lo).astype(np.float32); N = normais(fn, V, h * .6); print("malha", V.shape, flush=True)
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; g = np.cross(b - a, c - a)
    if (g * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    F = F[np.linalg.norm(g, axis=1) > 1e-12]
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, q = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(V), len(V))), directed=False)
    return V, N, F[(np.bincount(q) >= .02 * len(V))[q[F[:, 0]]]].astype(np.uint32)
def m_nariz():
    V, N, F = malha_faixa(nariz, (-6.4, -9.0, -6.0), (3.6, 11.5, .12), .060); c_ = canal(V); s = cheia(V)
    corte = sm(.60, .90, N[:, 2]) * sm(-.16, -.06, V[:, 2]); gc = normais(canal, V, .04); vira = sm(.25, -.25, (N * gc).sum(-1))
    dentro = np.maximum(sm(.12, .02, np.abs(c_)) * (s < .3) * sm(-2.0, -1.4, V[:, 1]), sm(.55, .15, np.abs(c_)) * vira * sm(-1.9, -1.2, V[:, 1]))
    C = np.stack([corte, dentro, np.clip(-s / 2.0, 0, 1)], 1); d = empacota("nar", V, N, F, C); d["nar_c"] = np.round(np.clip(C, 0, 1) * 255).astype(np.uint8); d["nar_d"] = np.clip(c_, -1, 4).astype(np.float32); return d
def m_fios():
    """raízes na parede do vestíbulo: marcha da linha central até o tecido"""
    out = []; T_ = _f(np.linspace(.13, .43, 5)); dt = _f(np.linspace(.13, .43, 5), 1)
    for i, (l, dl) in enumerate(zip(T_, dt)):
        t2 = dl[:2] / np.linalg.norm(dl[:2]); lado = np.array([t2[1], -t2[0]])
        n = 9
        for j in range(n):
            a = np.pi * (j + (.5 if i % 2 else .22)) / n; dv = np.array([lado[0] * np.cos(a), lado[1] * np.cos(a), -np.sin(a)]); s = np.linspace(.2, 2.6, 240); Q = np.array([l[0], l[1], -.12]) + s[:, None] * dv; e = nariz(Q.astype(np.float32))
            k = np.argmax(e < 0)
            if e[k] >= 0: continue
            p = Q[k].astype(np.float32); nn = normais(nariz, p[None], .05)[0]; out.append(np.r_[p, nn, i, a])
    return {"fio_p": np.array(out, np.float32)}
def sem_boca():
    """tira a bolsa interna da boca (faces de dentro cujo raio na direção da normal bate noutra face)"""
    A = V0[F0]; C = A.mean(1); N = np.cross(A[:, 2] - A[:, 0], A[:, 3] - A[:, 1]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; N *= np.sign((N * normais_v(V0, tris(F0))[F0].mean(1)).sum(1))[:, None]
    cx = (np.abs(C[:, 0]) < .5) & (C[:, 1] > 6.2) & (C[:, 1] < 7.25) & (C[:, 2] < 1.36); I = np.where(cx)[0]; T = V0[tris(F0)]; a, e1, e2 = T[:, 0], T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; fora = np.zeros(len(F0), bool)
    for i in I:
        d = N[i]; o = C[i] + d * .004; h = np.cross(d, e2); q = (e1 * h).sum(1); q = np.where(np.abs(q) < 1e-12, 1e-12, q); s = o - a; u = (s * h).sum(1) / q; k = np.cross(s, e1); w = (k @ d) / q; t = (e2 * k).sum(1) / q
        fora[i] = ((u >= 0) & (w >= 0) & (u + w <= 1) & (t > (.01 if C[i, 2] < 1.22 else .035)) & (t < 1.6)).any()
    print("boca interna:", fora.sum(), "faces de", len(I), flush=True); return F0[~fora]
def m_busto():
    V, F = catmull(V0, sem_boca(), 3); T = tris(F); N = normais_v(V, T); d = empacota("bus", V, N, T)
    # relevo do rosto visto de frente, para pousar as arestas do triângulo e as veias da pele
    fr = (N[:, 2] > .05) & (V[:, 2] > .7); A = cKDTree(V[fr][:, :2]); Vf = V[fr]
    def z(p):
        k = A.query_ball_point(p, .03); return float(np.max(Vf[k][:, 2])) if len(k) else float(Vf[A.query(p)[1]][2])
    q = [(0, 7.44), (.315, 6.60), (-.315, 6.60)]; L = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        t = np.linspace(0, 1, 90); xy = np.outer(1 - t, q[a]) + np.outer(t, q[b]); zz = np.array([z(p) for p in xy]); k = np.ones(15) / 15; zz = np.maximum(np.convolve(np.pad(zz, 7, mode="edge"), k, "valid"), zz - .01); L.append(np.c_[xy, zz + .022])
    d["tri_p"] = np.array(L, np.float32); 
    # veia facial na pele: do canto da boca, ao lado do nariz, até o canto do olho
    vp = np.array([(.36, 6.52), (.31, 6.78), (.215, 6.98), (.175, 7.16), (.150, 7.30), (.165, 7.385)]); g = CubicSpline(np.linspace(0, 1, 6), vp)(np.linspace(0, 1, 60)); d["vfa_p"] = np.c_[g, [z(p) - .035 for p in g]].astype(np.float32); return d
def le(p):
    b = Path(p).read_bytes(); n = struct.unpack("<I", b[:4])[0]; c = json.loads(b[4:4 + n]); return {k: np.frombuffer(b, x["t"], int(np.prod(x["s"])), 4 + n + x["o"]).reshape(x["s"]) for k, x in c.items()}
if __name__ == "__main__":
    S = R / "public/arrancar-pelo-nariz/formas.bin"; S.parent.mkdir(parents=True, exist_ok=True); d = {}
    with ProcessPoolExecutor(3) as ex:
        for f in [ex.submit(k) for k in (m_nariz, m_fios, m_busto)]: d.update(f.result())
    d.update({k: a for k, a in le(R / "public/arrepiado/formas.bin").items() if k.startswith("cer_")}); d.update({k: a for k, a in le(R / "public/soluco/formas.bin").items() if k[:4] in ("puD_", "puE_", "via_")})
    salva(str(S), d); print({k: a.shape for k, a in d.items()})
