// Kit "arrancar-cilios": malha paramétrica (grade u x v com normais por diferenças) e feixe de fios (tubos afilados numa malha só).
// Tudo é recalculado a partir do quadro; nada guarda estado entre quadros.
import * as THREE from "three";
import { G, LUZ, RUIDO, comSombra, lin, solido, type OpSolido } from "../braço/luz";

export { G, LUZ, RUIDO, comSombra, lin, solido, type OpSolido };
export const COR = { cilio: "#1B1F2A", pele: "#E8B8A8", tensao: "#F08A3C", coral: "#E07A5F", ouro: "#F4C46A", film: "#A8D8EA", vento: "#7FB7D9", bact: "#7CE08A", menta: "#6ED3CF", cicatriz: "#D98A4E", nervo: "#5BC0EB", noite: "#141C33", marfim: "#F4F1EA" };
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const g2 = (x: number, w: number) => Math.exp(-((x / w) ** 2));

export class Malha {
  geo = new THREE.BufferGeometry(); m: THREE.Mesh; P; N; U; C;
  constructor(public nu: number, public nv: number, mat: THREE.ShaderMaterial, public vira = false, sombra = true) {
    const n = nu * nv; this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); this.U = new Float32Array(n * 2); this.C = new Float32Array(n * 3);
    const id: number[] = []; for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const a = i * nv + j, b = a + nv; if (vira) id.push(a, a + 1, b, a + 1, b + 1, b); else id.push(a, b, a + 1, a + 1, b, b + 1); }
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.P, 3)); this.geo.setAttribute("normal", new THREE.BufferAttribute(this.N, 3)); this.geo.setAttribute("uv", new THREE.BufferAttribute(this.U, 2)); this.geo.setAttribute("cor", new THREE.BufferAttribute(this.C, 3)); this.geo.setIndex(id);
    mat.defines = { ...(mat.defines ?? {}), VCOR: 1 }; mat.fragmentShader = mat.fragmentShader.replace("varying vec2 vUv;", "varying vec2 vUv;varying vec3 vC;");
    this.m = new THREE.Mesh(this.geo, mat); this.m.frustumCulled = false; if (sombra) comSombra(this.m);
  }
  /** f escreve a posição em o[0..2] */
  poe(f: (i: number, j: number, o: number[]) => void) {
    const { P, N, nu, nv } = this, o = [0, 0, 0]; let k = 0; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { f(i, j, o); P[k++] = o[0]; P[k++] = o[1]; P[k++] = o[2]; }
    const s = this.vira ? -1 : 1; k = 0;
    for (let i = 0; i < nu; i++) { const ia = Math.max(0, i - 1) * nv, ib = Math.min(nu - 1, i + 1) * nv; for (let j = 0; j < nv; j++, k += 3) {
      const a = (ia + j) * 3, b = (ib + j) * 3, c = (i * nv + Math.max(0, j - 1)) * 3, d = (i * nv + Math.min(nv - 1, j + 1)) * 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-10) { N[k] = 0; N[k + 1] = 1; N[k + 2] = 0; } else { const q = s / l; N[k] = nx * q; N[k + 1] = ny * q; N[k + 2] = nz * q; } } }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true;
  }
  sobeAttr() { this.geo.attributes.uv.needsUpdate = true; this.geo.attributes.cor.needsUpdate = true; }
}

/** n tubos numa malha só; uv = (posição ao longo do fio 0..1, índice do fio) */
export class Fios {
  geo = new THREE.BufferGeometry(); m: THREE.Mesh; P; N; private p: Float32Array;
  constructor(public n: number, public seg: number, public lad: number, mat: THREE.Material, sombra = true) {
    const nv = n * (seg + 1) * lad; this.P = new Float32Array(nv * 3); this.N = new Float32Array(nv * 3); const U = new Float32Array(nv * 2), id: number[] = []; this.p = new Float32Array((seg + 1) * 3);
    for (let f = 0; f < n; f++) { const o = f * (seg + 1) * lad; for (let i = 0; i <= seg; i++) for (let j = 0; j < lad; j++) { U[(o + i * lad + j) * 2] = i / seg; U[(o + i * lad + j) * 2 + 1] = f; } for (let i = 0; i < seg; i++) for (let j = 0; j < lad; j++) { const a = o + i * lad + j, b = o + i * lad + ((j + 1) % lad); id.push(a, b, a + lad, b, b + lad, a + lad); } }
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.P, 3)); this.geo.setAttribute("normal", new THREE.BufferAttribute(this.N, 3)); this.geo.setAttribute("uv", new THREE.BufferAttribute(U, 2)); this.geo.setIndex(id);
    this.m = new THREE.Mesh(this.geo, mat); this.m.frustumCulled = false; if (sombra) comSombra(this.m as THREE.Mesh);
  }
  poe(f: number, c: (t: number, o: number[]) => void, r: (t: number) => number) {
    const { seg, lad, p, P, N } = this, o = [0, 0, 0]; for (let i = 0; i <= seg; i++) { c(i / seg, o); p[i * 3] = o[0]; p[i * 3 + 1] = o[1]; p[i * 3 + 2] = o[2]; }
    let ax = 0, ay = 0, az = 0;
    for (let i = 0; i <= seg; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(seg, i + 1) * 3; let dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      if (i === 0) { if (Math.abs(dx) < 0.9) { ax = 1; ay = 0; az = 0; } else { ax = 0; ay = 1; az = 0; } } // transporte paralelo do referencial
      const q = ax * dx + ay * dy + az * dz; ax -= q * dx; ay -= q * dy; az -= q * dz; const h = Math.hypot(ax, ay, az) || 1; ax /= h; ay /= h; az /= h; const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax; const R = r(i / seg);
      for (let j = 0; j < lad; j++) { const w = (j / lad) * 6.283185, cw = Math.cos(w), sw = Math.sin(w), k = ((f * (seg + 1) + i) * lad + j) * 3; const nx = ax * cw + bx * sw, ny = ay * cw + by * sw, nz = az * cw + bz * sw; N[k] = nx; N[k + 1] = ny; N[k + 2] = nz; P[k] = p[i * 3] + nx * R; P[k + 1] = p[i * 3 + 1] + ny * R; P[k + 2] = p[i * 3 + 2] + nz * R; }
    }
  }
  fim() { this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true; }
}
export const T = (g: THREE.BufferGeometry, m: THREE.ShaderMaterial, sombra = true) => { const k = new THREE.Mesh(g, m); k.frustumCulled = false; if (sombra) comSombra(k); return k; };
export const PRE = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
