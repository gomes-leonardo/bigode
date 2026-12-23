"""Simulação de tecido (XPBD, numba) da coberta, do lençol e da mantinha, contra um SDF voxelizado da cama com a pessoa.
Tudo com semente fixa. uso: python3 tecido.py <qual> <saida.bin>  (qual = coberta | lencol | mantinha)"""
import sys, time
import numpy as np
from numba import njit
from base import *
import pessoa as PS, bebe as BB, objetos as OB

PISO = -.55
def cena_cama(P):
    d = caixa(P, (0, -.13, 0), (.80, .13, 1.0), .055)
    d = np.minimum(d, caixa(P, (0, -.36, 0), (.84, .13, 1.04), .03)); d = np.minimum(d, caixa(P, (0, .02, -1.08), (.90, .57, .06), .05))
    d = np.minimum(d, P[..., 1] - PISO)
    for t, c, h, de in ((0, (.05, .062, -.72), (.36, .085, .235), [(.03, -.68, .135, .105)]), (3, (-.44, .062, -.74), (.33, .085, .225), None)): d = np.minimum(d, OB.travesseiro(P, c, h, de, t))
    b = np.minimum(PS.pijama(P), PS.pele_cab(P)); b = np.minimum(b, PS.cabelo_simples(P))
    for j in ("m1", "m2"): b = np.minimum(b, np.linalg.norm(P - PS.J[j], axis=-1) - .06)
    for j in ("t1", "t2"): b = np.minimum(b, caps(P, PS.J[j], PS.J[j] + v(.09, -.02, .17), .055, .058))
    return smin(d, b, .02)
def cena_berco(P):
    d = caixa(P, (0, -.06, .06), (.31, .06, .56), .03); b = np.minimum(BB.roupa(P), BB.cab(P)); b = np.minimum(b, BB.maos(P)); return smin(d, b, .012)

@njit(fastmath=True, cache=True)
def sonda(V, o, h, p0, p1, p2, g):
    a, b, c = (p0 - o[0]) / h, (p1 - o[1]) / h, (p2 - o[2]) / h
    n0, n1, n2 = V.shape
    a = min(max(a, 0.), n0 - 1.001); b = min(max(b, 0.), n1 - 1.001); c = min(max(c, 0.), n2 - 1.001)
    i, j, k = int(a), int(b), int(c); u, w, t = a - i, b - j, c - k
    c000, c100, c010, c110 = V[i, j, k], V[i+1, j, k], V[i, j+1, k], V[i+1, j+1, k]
    c001, c101, c011, c111 = V[i, j, k+1], V[i+1, j, k+1], V[i, j+1, k+1], V[i+1, j+1, k+1]
    x00, x10, x01, x11 = c000+(c100-c000)*u, c010+(c110-c010)*u, c001+(c101-c001)*u, c011+(c111-c011)*u
    y0, y1 = x00+(x10-x00)*w, x01+(x11-x01)*w
    g[0] = (((c100-c000)*(1-w)+(c110-c010)*w)*(1-t)+((c101-c001)*(1-w)+(c111-c011)*w)*t)/h
    g[1] = ((x10-x00)*(1-t)+(x11-x01)*t)/h; g[2] = (y1-y0)/h
    return y0+(y1-y0)*t

@njit(fastmath=True, cache=True)
def passo(X, U, W, A, B, L, K, V, o, h, dt, nsub, esp, mu, arr, vento, alvoI, alvoP0, alvoP1, nx, dself):
    n = len(X); P = X.copy(); g = np.zeros(3); s = dt / nsub
    for q in range(nsub):
        f = (q + 1) / nsub
        for i in range(n):
            U[i, 1] -= 9.8 * s
            for c in range(3): U[i, c] *= (1 - arr * s)
            sp = (U[i, 0]**2 + U[i, 1]**2 + U[i, 2]**2) ** .5
            if sp > 6:
                for c in range(3): U[i, c] *= 6 / sp
            for c in range(3): P[i, c] = X[i, c]; X[i, c] += U[i, c] * s
        for k in range(len(alvoI)):
            i = alvoI[k]
            for c in range(3): X[i, c] = alvoP0[k, c] + (alvoP1[k, c] - alvoP0[k, c]) * f
        for it in range(2):
            for e in range(len(A)):
                a, b = A[e], B[e]; dx, dy, dz = X[a,0]-X[b,0], X[a,1]-X[b,1], X[a,2]-X[b,2]
                l = (dx*dx+dy*dy+dz*dz) ** .5 + 1e-9; w = W[a] + W[b]
                if w == 0: continue
                C = l - L[e]
                if K[e] < 0 and C > 0: continue      # dobra: só resiste a dobrar demais
                al = abs(K[e]) / (s * s); m = -C / (w + al) / l
                X[a,0] += W[a]*m*dx; X[a,1] += W[a]*m*dy; X[a,2] += W[a]*m*dz; X[b,0] -= W[b]*m*dx; X[b,1] -= W[b]*m*dy; X[b,2] -= W[b]*m*dz
        if dself > 0 and q % 3 == 2:
            H = 65536; cab = -np.ones(H, np.int64); prox = -np.ones(n, np.int64)
            for i in range(n):
                k = (int(np.floor(X[i,0]/dself))*73856093 ^ int(np.floor(X[i,1]/dself))*19349663 ^ int(np.floor(X[i,2]/dself))*83492791) & (H-1); prox[i] = cab[k]; cab[k] = i
            for i in range(n):
                a0, b0, c0 = int(np.floor(X[i,0]/dself)), int(np.floor(X[i,1]/dself)), int(np.floor(X[i,2]/dself))
                for da in range(-1, 2):
                    for db_ in range(-1, 2):
                        for dc in range(-1, 2):
                            j = cab[((a0+da)*73856093 ^ (b0+db_)*19349663 ^ (c0+dc)*83492791) & (H-1)]
                            while j >= 0:
                                if j > i and (abs(i//nx - j//nx) > 2 or abs(i%nx - j%nx) > 2):
                                    dx, dy, dz = X[i,0]-X[j,0], X[i,1]-X[j,1], X[i,2]-X[j,2]; l2 = dx*dx+dy*dy+dz*dz
                                    if 1e-12 < l2 < dself*dself:
                                        l = l2**.5; m = .5*(dself-l)/l*.6
                                        if W[i] > 0: X[i,0]+=m*dx; X[i,1]+=m*dy; X[i,2]+=m*dz
                                        if W[j] > 0: X[j,0]-=m*dx; X[j,1]-=m*dy; X[j,2]-=m*dz
                                j = prox[j]
        for i in range(n):
            d = sonda(V, o, h, X[i,0], X[i,1], X[i,2], g) - esp
            if d < 0:
                l = (g[0]**2+g[1]**2+g[2]**2)**.5 + 1e-9; g0, g1, g2 = g[0]/l, g[1]/l, g[2]/l
                if W[i] > 0:
                    X[i,0] -= d*g0; X[i,1] -= d*g1; X[i,2] -= d*g2
                    vx, vy, vz = X[i,0]-P[i,0], X[i,1]-P[i,1], X[i,2]-P[i,2]; vn = vx*g0+vy*g1+vz*g2
                    tx, ty, tz = vx-vn*g0, vy-vn*g1, vz-vn*g2; tl = (tx*tx+ty*ty+tz*tz)**.5 + 1e-12; r = min(1., mu*max(-d, 2e-5)*6/tl)
                    X[i,0] -= r*tx; X[i,1] -= r*ty; X[i,2] -= r*tz
        for i in range(n):
            for c in range(3): U[i, c] = (X[i, c] - P[i, c]) / s

class Pano:
    def __init__(s, lx, lz, dx, rig, voxel, esp, dself, arr=1.0):
        s.nx, s.nz = int(round(lx / dx)) + 1, int(round(lz / dx)) + 1
        i = np.arange(s.nx * s.nz).reshape(s.nz, s.nx); A, B, L, K = [], [], [], []
        def liga(a, b, l, k): A.append(a.ravel()); B.append(b.ravel()); L.append(np.full(a.size, l)); K.append(np.full(a.size, k))
        liga(i[:, :-1], i[:, 1:], dx, 1e-9); liga(i[:-1], i[1:], dx, 1e-9)
        liga(i[:-1, :-1], i[1:, 1:], dx * 2**.5, rig[0]); liga(i[:-1, 1:], i[1:, :-1], dx * 2**.5, rig[0])
        for p, k in rig[1]:
            liga(i[:, :-p], i[:, p:], dx * p * .985, -k); liga(i[:-p], i[p:], dx * p * .985, -k)
        s.A, s.B, s.L, s.K = [np.concatenate(x) for x in (A, B, L, K)]; s.A = s.A.astype(np.int64); s.B = s.B.astype(np.int64)
        r = np.random.RandomState(1).permutation(len(s.A)); s.A, s.B, s.L, s.K = s.A[r], s.B[r], s.L[r].astype(float), s.K[r].astype(float)
        s.V, s.o, s.h = voxel; s.esp, s.ds, s.arr = esp, dself, arr; s.W = np.ones(s.nx * s.nz); s.U = np.zeros((s.nx * s.nz, 3))
    def roda(s, X, n, mu, alvo=None, solta=None, nsub=14, cada=0, arr=None):
        """alvo(t)->(idx,pos) com t em quadros; devolve os quadros guardados"""
        out = [X.copy()]; s.W[:] = 1
        for q in range(n):
            I, P0, P1 = np.zeros(0, np.int64), np.zeros((0, 3)), np.zeros((0, 3))
            s.W[:] = 1
            if alvo is not None and (solta is None or q < solta): I, P0 = alvo(q); I, P1 = alvo(q + 1); s.W[I] = 0
            m = mu(q) if callable(mu) else mu
            passo(X, s.U, s.W, s.A, s.B, s.L, s.K, s.V, s.o, s.h, 1 / 60, nsub, s.esp, m, s.arr if arr is None else arr, 0., I, P0, P1, s.nx, s.ds)
            if cada and (q + 1) % cada == 0: out.append(X.copy())
        return out

def voxel(fn, lo, hi, h):
    lo = np.array(lo, float); n = np.ceil((np.array(hi) - lo) / h).astype(int) + 1; ax = [(lo[i] + h * np.arange(n[i])).astype(np.float32) for i in range(3)]
    V = np.empty(n, np.float64)
    for k in range(0, n[0], 24): V[k:k + 24] = fn(np.stack(np.meshgrid(ax[0][k:k + 24], ax[1], ax[2], indexing="ij"), -1))
    return V, lo, h
def q16(fr):  # quadros em int16 (±3,2 m, 0,1 mm)
    return np.round(np.clip(np.stack(fr), -3.2, 3.2) * 10000).astype(np.int16)
suave = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
def ondas(gx, gz, a, s=0): return a * (np.sin(5.1 * gx + 1.7 * gz + s) + .7 * np.sin(-2.3 * gx + 6.7 * gz + 1.3 * s) + .5 * np.sin(9.7 * gx - 4.1 * gz + 2 + s))

def main(qual, saida):
    t0 = time.time(); d = {}
    if qual in ("coberta", "lencol"):
        vx = voxel(cena_cama, (-1.9, PISO - .05, -1.3), (2.3, .75, 2.0), .02); print("voxel", time.time() - t0)
        if qual == "coberta": dx, lx, lz, z0, esp = .0175, 2.24, 1.98, -.505, .022; rig = (3e-8, [(2, 2e-7), (4, 8e-7), (7, 3e-6)]); ds = .030
        else: dx, lx, lz, z0, esp = .0190, 2.02, 1.54, -.500, .010; rig = (1e-7, [(2, 4e-6)]); ds = .012
        p = Pano(lx, lz, dx, rig, vx, esp, ds); gx, gz = np.meshgrid((np.arange(p.nx) / (p.nx - 1) - .5) * lx, np.arange(p.nz) * dx)
        X = np.stack([gx * .93, .47 + ondas(gx, gz, .03) - .10 * np.clip(np.abs(gx) - .6, 0, 1), z0 + gz * .975], -1).reshape(-1, 3).astype(float)
        p.roda(X, 60, .5, arr=3.0); p.roda(X, 110, .8, arr=8.0, nsub=10); p.U[:] = 0; R = X.copy(); d["repouso"] = q16([R])[0]; print("repouso", time.time() - t0, R.min(0), R.max(0))
        i = np.arange(p.nx * p.nz).reshape(p.nz, p.nx)
        # vai para o pé da cama: a borda do pescoço é puxada (volta ao contrário para cobrir)
        bd = i[0:2, 6:-6].ravel(); B0 = R[bd]
        fim = 1.02 if qual == "coberta" else .86; alt = .26 if qual == "coberta" else .13; Tq = 48
        def al(t):
            u = suave(t / Tq); P = B0.copy(); P[:, 2] = B0[:, 2] + (fim - B0[:, 2]) * u; P[:, 0] = B0[:, 0] * (1 - .10 * u)
            P[:, 1] = np.maximum(B0[:, 1], 0) * (1 - u) + (alt + .16 * np.sin(np.pi * np.minimum(1, u * 1.0))) * suave(u * 3) + B0[:, 1] * (1 - suave(u * 3)) * u
            return bd, P
        X = R.copy(); p.U[:] = 0; fr = p.roda(X, 90, lambda q: .04 if q < Tq else .5, al, solta=Tq + 3, cada=3, arr=2.5); d["pe"] = q16(fr); print("pe", time.time() - t0)
        if qual == "coberta":
            # escorrega pela lateral (+x) e cai no chão: puxada pela borda lateral e pela borda do pescoço
            k = np.concatenate([i[0:-10, -2:].ravel(), i[0:2, 8:].ravel()]); k = np.unique(k); K0 = R[k]; Tq = 54
            # distância até a borda +x, para manter o pano esticado ao puxar
            cx = (k % p.nx) / (p.nx - 1); cz = (k // p.nx) / (p.nz - 1)
            K1 = np.stack([1.95 + .90 * (cx - 1) + .05 * np.sin(9 * cz), np.full(len(k), PISO + .08) + .10 * (1 - cx), .22 + (cz - .42) * 1.25 + .10 * (1 - cx)], 1)
            def al2(t):
                u = suave(t / Tq)[()]; P = K0 + (K1 - K0) * u; P[:, 1] = K0[:, 1] + (K1[:, 1] - K0[:, 1]) * u ** 1.8 + .26 * np.sin(np.pi * u) * (1 - cx * .75); return k, P
            X = R.copy(); p.U[:] = 0; fr = p.roda(X, 96, lambda q: .02 if q < 66 else .5, al2, solta=Tq, cada=3, arr=1.6); d["cai"] = q16(fr); print("cai", time.time() - t0)
    else:
        vx = voxel(cena_berco, (-.55, -.2, -.45), (.55, .75, .75), .008); dx, lx, lz = .0092, .56, .44
        p = Pano(lx, lz, dx, (3e-8, [(2, 3e-7), (4, 2e-6)]), vx, .008, .013); gx, gz = np.meshgrid((np.arange(p.nx) / (p.nx - 1) - .5) * lx, np.arange(p.nz) * dx); i = np.arange(p.nx * p.nz).reshape(p.nz, p.nx)
        z0 = -.045; X = np.stack([gx * .95, .52 + ondas(gx * 3, gz * 3, .006), z0 + gz * .97], -1).reshape(-1, 3).astype(float)
        bd = np.concatenate([i[0:2, 0:2].ravel(), i[0:2, -2:].ravel(), i[-2:, 0:2].ravel(), i[-2:, -2:].ravel(), i[0, ::14], i[-1, ::14]]); bd = np.unique(bd); B0 = X[bd]
        p.roda(X, 50, .5, lambda t: (bd, B0), arr=3)          # pendurada e assentada no ar
        yf = np.where(np.abs(B0[:, 0]) > .15, .03, .165)
        def al(t): u = suave(t / 40); P = B0.copy(); P[:, 1] = B0[:, 1] + (yf - B0[:, 1]) * u; return bd, P
        p.U[:] = 0; fr = p.roda(X, 87, .6, al, solta=39, cada=3, arr=2.5); d["desce"] = q16(fr); d["repouso"] = d["desce"][-1]
    d["grade"] = np.array([p.nx, p.nz], np.int32); salva(saida, d); print("total", time.time() - t0)
if __name__ == "__main__": main(sys.argv[1], sys.argv[2])
