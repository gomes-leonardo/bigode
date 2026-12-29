import numpy as np
def catmull(V, F, n=1):
    """subdivisão de Catmull-Clark (quads, com borda aberta)"""
    for _ in range(n):
        nv, nf = len(V), len(F); fp = V[F].mean(1)
        e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]); es = np.sort(e, 1); fi = np.tile(np.arange(nf), 4)
        ue, inv, ct = np.unique(es, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); ne = len(ue)
        mid = V[ue].mean(1); sf = np.zeros((ne, V.shape[1])); np.add.at(sf, inv, fp[fi]); ep = np.where((ct == 2)[:, None], (V[ue].sum(1) + sf) / 4, mid)
        val = np.bincount(ue.ravel(), minlength=nv).astype(float); R = np.zeros((nv, V.shape[1])); np.add.at(R, ue[:, 0], mid); np.add.at(R, ue[:, 1], mid); R /= np.maximum(val, 1)[:, None]
        Q = np.zeros((nv, V.shape[1])); cf = np.zeros(nv); np.add.at(Q, F.ravel(), np.repeat(fp, 4, 0)); np.add.at(cf, F.ravel(), 1); Q /= np.maximum(cf, 1)[:, None]
        nvp = (Q + 2 * R + (val - 3)[:, None] * V) / np.maximum(val, 1)[:, None]
        be = ue[ct == 1]; isb = np.zeros(nv, bool); isb[be.ravel()] = True; S = np.zeros((nv, V.shape[1])); np.add.at(S, be[:, 0], V[be[:, 1]]); np.add.at(S, be[:, 1], V[be[:, 0]]); nvp[isb] = (.75 * V + .125 * S)[isb]
        ei = inv.reshape(4, nf).T + nv; fc = np.arange(nf) + nv + ne
        F = np.concatenate([np.stack([F[:, k], ei[:, k], fc, ei[:, (k + 3) % 4]], 1) for k in range(4)]); V = np.concatenate([nvp, ep, fp])
    return V, F
def tris(F): return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def normais_v(V, T):
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; n = np.cross(b - a, c - a); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
