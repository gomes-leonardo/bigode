// Creme de condicionador na raiz: lençol macio de altura variável sobre o couro, com dobras de quem foi espalhado, que afunda entre os
// fios na borda (sem recorte duro); gotas que escorrem pelos fios; e a manga de creme que corre por um fio ampliado.
import * as THREE from "three";
import { C_CAB, Fios, Inst, Malha, matCreme, sm, type Pacote } from "./base";
import { fbm3, lerp, ruido3 } from "../oleo/base";
import { Cabelo, raioCranio } from "./cabelo";

export class CremeRaiz {
  M: Malha; u = { uBr: { value: 0 } }; raio: (x: number, y: number, z: number) => number; nu = 190; nv = 120; got: Inst; fios: number[] = []; nA: Float32Array; nB: Float32Array;
  constructor(pk: Pacote, public cab: Cabelo) {
    this.raio = raioCranio(pk); this.M = new Malha(this.nu, this.nv, matCreme({ unis: this.u, decl: "uniform float uBr;", extra: "n=normalize(n+.05*(vec3(vn(vO*14.),vn(vO*14.+4.),vn(vO*14.+8.))-.5));esp*=1.+.7*uBr;em+=vec3(.9,.95,1.)*uBr*.035;" }));
    this.nA = new Float32Array(this.nu * this.nv); this.nB = new Float32Array(this.nu * this.nv); for (let i = 0; i < this.nu; i++) for (let j = 0; j < this.nv; j++) { const p = i / (this.nu - 1), q = j / (this.nv - 1); this.nA[i * this.nv + j] = fbm3(p * 9, q * 5, 2.3, 3); this.nB[i * this.nv + j] = ruido3(p * 22, q * 9, 7.1); }
    const g = new THREE.SphereGeometry(1, 28, 20); g.scale(1, 1, 1); this.got = new Inst(g, matCreme({ lado: THREE.FrontSide }), 40, true);
    const P = new THREE.Vector3(), vistos: THREE.Vector3[] = []; for (let f = 0; f < cab.n && this.fios.length < 15; f += 1) { const d = cab.F[f * 4], c = cab.F[f * 4 + 2]; cab.le(f, 0, P); if (d > 0.10 && d < 0.34 && c > 0.72 && P.y > 0.62 && P.z > -0.2 && P.z < 0.62 && vistos.every((q) => q.distanceTo(P) > 0.20)) { this.fios.push(f); vistos.push(P.clone()); } }
  }
  /** k = quanto já espalhou (0..1,2); w = fase do brilho/onda; go = progresso das gotas (0 = nada) */
  poe(k: number, w: number, go: number) {
    const { nu, nv, raio, nA, nB } = this; const aI = lerp(-0.46, -0.86, k), aF = lerp(0.62, 1.02, k), larg = lerp(0.30, 0.56, k), alt = lerp(0.215, 0.245, k);
    this.M.poe((i, j, o) => {
      const p = i / (nu - 1), q = (j / (nv - 1)) * 2 - 1; const fi = lerp(-1.02, 1.20, p), la = q * 0.72; const id = i * nv + j, n1 = nA[id], n2 = nB[id];
      const pon = sm(aI, aI + 0.34, fi) * sm(aF, aF - 0.34, fi); const wl = larg * (0.42 + 0.58 * Math.sqrt(pon)) * (1 + 0.42 * n1 + 0.16 * Math.sin(fi * 9 + 1.3 * Math.sign(q) + 0.5 * k * 3)) + 0.01; const x = Math.abs(la) / wl;
      const corpo = x < 1 ? Math.sqrt(1 - x * x) : -Math.min(1, (x - 1) * 2.4); const dob = 0.024 * Math.sin(fi * 17 + 5.5 * Math.abs(la) + 2.4 * n1 * 2 + w) + 0.012 * Math.sin(fi * 41 + 9 * Math.abs(la) + 4 * n1) + 0.014 * n2 + 0.05 * n1;
      const h = pon > 0.001 ? lerp(-0.10, 1, Math.min(1, pon * 1.6)) * (alt * corpo) + (corpo > 0 ? dob * Math.min(1, corpo * 1.6) * pon : 0) - 0.015 : -0.08;
      const c = Math.cos(la), dx = Math.sin(la), dy = Math.cos(fi) * c, dz = Math.sin(fi) * c, R = raio(dx, dy, dz) + Math.max(-0.10, h); o[0] = C_CAB.x + dx * R; o[1] = C_CAB.y + dy * R; o[2] = C_CAB.z + dz * R;
    });
    this.got.zera(); if (go > 0) { const P = new THREE.Vector3(), Q = new THREE.Vector3(); this.fios.forEach((f, i) => { const so = (i * 0.618) % 1, t = Math.min(1, Math.max(0, go * 1.5 - so * 0.5)); if (t <= 0) return; const s = lerp(0.08, 0.16 + 0.10 * so, 1 - (1 - t) ** 2); this.cab.le(f, s, P); this.cab.le(f, s + 0.02, Q); Q.sub(P).normalize(); const nn = P.clone().sub(C_CAB).normalize(); const r = (0.036 + 0.020 * so) * sm(0, 0.25, t); P.addScaledVector(nn, 0.072); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), Q)); this.got.poe(P.x, P.y, P.z, r * 0.9, r * (1.7 + 0.6 * so), r * 0.9, undefined, [e.x, e.y, e.z]); }); } this.got.sobe();
  }
}
/** manga de creme em volta de um fio: eixo(t) no mundo, raio(t, a) por ângulo; malha u (ao longo) x v (em volta) */
export class Manga {
  M: Malha; u = { uBr: { value: 0 } }; constructor(public nu: number, public nv: number, mat: THREE.ShaderMaterial) { this.M = new Malha(nu, nv, mat, true); }
  poe(eixo: (t: number, o: number[]) => void, raio: (t: number, a: number) => number) {
    const { nu, nv } = this; const E = new Float32Array(nu * 3), e = [0, 0, 0]; const tt = (i: number) => 0.5 - 0.5 * Math.cos((i / (nu - 1)) * Math.PI) /* mais anéis nas pontas: borda redonda */; for (let i = 0; i < nu; i++) { eixo(tt(i), e); E[i * 3] = e[0]; E[i * 3 + 1] = e[1]; E[i * 3 + 2] = e[2]; }
    const d = new THREE.Vector3(), a1 = new THREE.Vector3(), b1 = new THREE.Vector3(), ref = new THREE.Vector3(0, 0, 1); let li = -1;
    this.M.poe((i, j, o) => { if (i !== li) { const p = Math.max(0, i - 1) * 3, q = Math.min(nu - 1, i + 1) * 3; d.set(E[q] - E[p], E[q + 1] - E[p + 1], E[q + 2] - E[p + 2]).normalize(); a1.crossVectors(d, ref).normalize(); b1.crossVectors(a1, d); li = i; } const a = (j / (nv - 1)) * Math.PI * 2, r = raio(tt(i), a), c = Math.cos(a) * r, s = Math.sin(a) * r; o[0] = E[i * 3] + a1.x * c + b1.x * s; o[1] = E[i * 3 + 1] + a1.y * c + b1.y * s; o[2] = E[i * 3 + 2] + a1.z * c + b1.z * s; });
    /* costura: normais iguais nas duas bordas do tubo */ const N = this.M.N; for (let i = 0; i < nu; i++) { const a = i * nv * 3, b = (i * nv + nv - 1) * 3; for (let c = 0; c < 3; c++) { const m = (N[a + c] + N[b + c]) / 2; N[a + c] = N[b + c] = m; } }
  }
}
void Fios;
