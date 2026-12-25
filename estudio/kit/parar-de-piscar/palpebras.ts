// Pálpebras e cílios paramétricos: a pele é uma forma macia só (como uma escultura), com abertura amendoada; b = 0 aberta, 1 fechada.
import * as THREE from "three";
import { solido } from "../braço/luz";
import { rng } from "../oleo/base";
import { XW, bordaBaixo, bordaCima, cima0, baixo0, cl, meio, perfil, sm } from "./forma";
import { COR } from "./globo";

const AX = 2.35, AY = 1.42; // meia-largura e meia-altura da escultura
const smax = (a: number, b: number, k: number) => { const h = cl(0.5 + (0.5 * (a - b)) / k); return b + (a - b) * h + k * h * (1 - h); };
const g2 = (x: number, w: number) => Math.exp(-((x / w) ** 2));
const R0 = 0.80, Z0 = perfil(R0 / 1.06) * 1.06 + 0.055, S0 = (perfil((R0 + 1e-3) / 1.06) - perfil((R0 - 1e-3) / 1.06)) * 1.06 / 2e-3;
/** altura da pele (sem a borda) em (x, y) para a piscada b */
export const pele = (x: number, y: number, b: number) => {
  const r = Math.hypot(x, y); const q = Math.max(0, r - R0); const casca = r < R0 ? perfil(r / 1.06) * 1.06 + 0.055 : Z0 + S0 * q + 0.16 * q * q;
  const e = Math.max(0, 1 - Math.abs(x / AX) ** 2.6 - Math.abs(y / AY) ** 2.6); const fora = -0.95 + 1.40 * e ** 0.42;
  let z = smax(casca, fora, 0.42) - 0.045;
  const cen = g2(x, 1.05), yc = Math.max(cima0(x), meio(x)) + 0.165 + 0.03 * x * x;
  z += 0.13 * g2(y - 1.02, 0.30) * g2(x, 1.5); // arcada macia em cima
  z -= (0.085 - 0.045 * b) * g2(y - yc, 0.045) * cen; z += 0.050 * g2(y - yc - 0.13, 0.09) * cen; // dobra e volume acima dela
  const yb = Math.min(baixo0(x), meio(x)) - 0.20; z -= 0.022 * g2(y - yb, 0.05) * cen; z += 0.02 * g2(y - yb + 0.13, 0.10) * cen;
  return z;
};
const NX = 250, NY = 84, NB = 12;
export const criaPalpebras = () => {
  const mat = solido({ cor: COR.pele, k: 0.98, rug: 0.44, esp: 0.42, sss: 0.42, unis: { uCoralP: { value: 0 } }, decl: "uniform float uCoralP;", extra: `float bd=1.-smoothstep(.0,.055,vUv.x);cor*=.955+.09*vn(vO*2.2);cor=mix(cor,cor*vec3(1.05,.80,.76),(1.-smoothstep(.02,.34,vUv.x))*.60);cor=mix(cor,vec3(.90,.50,.45),bd*.55);cor=mix(cor,cor*vec3(1.12,.72,.66),uCoralP*(1.-smoothstep(.0,.40,vUv.x))*.8);rug=mix(rug,.16,bd);esp=mix(esp,.85,bd);n=normalize(n+.035*(vec3(vn(vO*46.),vn(vO*46.+5.),vn(vO*46.+11.))-.5)*(1.-bd));float bx_=max(smoothstep(.62,1.40,abs(vO.y)),smoothstep(1.05,2.1,abs(vO.x)));cor*=mix(vec3(1.),vec3(.16,.13,.14),bx_);esp*=1.-.8*bx_;em+=vec3(.010,.010,.012)+uCor*vec3(.075,.030,.022)*(1.-bx_);` });
  const g = new THREE.Group(); const faz = (sinal: number) => {
    const n = (NX + 1) * (NY + NB + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), id: number[] = []; const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.BufferAttribute(P, 3)); ge.setAttribute("normal", new THREE.BufferAttribute(N, 3)); ge.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    const L = NY + NB + 1; for (let i = 0; i < NX; i++) for (let j = 0; j < NY + NB; j++) { const a = i * L + j, b = a + L; if (sinal > 0) id.push(a, b, a + 1, a + 1, b, b + 1); else id.push(a, a + 1, b, a + 1, b + 1, b); } ge.setIndex(id); const me = new THREE.Mesh(ge, mat); me.frustumCulled = false; me.userData.sinal = sinal; g.add(me); return { ge, P, N, U, L };
  };
  const A = faz(1), B = faz(-1); let ult = NaN;
  const poe = (b: number) => {
    if (b === ult) return; ult = b;
    for (const [q, s] of [[A, 1], [B, -1]] as const) {
      for (let i = 0; i <= NX; i++) {
        const w = (i / NX) * 2 - 1, aw = Math.abs(w); const x = Math.sign(w) * (aw < 0.72 ? XW * Math.sin((aw / 0.72) * (Math.PI / 2)) : XW + (AX * 0.9995 - XW) * ((aw - 0.72) / 0.28) ** 1.7); const dentro = Math.abs(x) < XW; const yr = dentro ? (s > 0 ? bordaCima(x, b) : bordaBaixo(x, b)) : meio(x);
        const yo = s * AY * Math.max(0, 1 - Math.abs(x / AX) ** 2.6) ** (1 / 2.6); const ab = sm(0.0, 0.10, cima0(x) - baixo0(x)) * (dentro ? 1 : 0); const zr = pele(x, yr, b), zb = perfil(Math.min(0.999, Math.hypot(x, yr))) + 0.002; const lab = Math.max(0, zr - zb) * ab; const E = 0.062;
        for (let j = 0; j <= NY + NB; j++) {
          let y: number, z: number, d: number; const k = (i * q.L + j) * 3;
          if (j < NB) { const a = (1 - j / NB) * (Math.PI / 2); const e = E * ab; d = e * (1 - Math.sin(a)); y = yr + s * d; z = pele(x, y, b) - lab * (1 - Math.cos(a)); }
          else { const t = (j - NB) / NY; const tt = 0.45 * t + 0.55 * (t < 1 ? 1 - Math.cos((t * Math.PI) / 2) : 1); const fim = 1 - (1 - tt) ** 1.6; const m = 0.35 * tt + 0.65 * fim * tt + 0; d = E * ab + (Math.abs(yo - yr) - E * ab) * m; y = yr + s * d; z = pele(x, y, b); }
          q.P[k] = x; q.P[k + 1] = y; q.P[k + 2] = z; q.U[(k / 3) * 2] = dentro ? d : Math.hypot(Math.max(0, Math.abs(x) - XW), d) + 0.06; q.U[(k / 3) * 2 + 1] = j;
        }
      }
      // normais pela malha (diferenças centrais)
      const P = q.P, L = q.L; for (let i = 0; i <= NX; i++) for (let j = 0; j < L; j++) { const a = (Math.max(0, i - 1) * L + j) * 3, c = (Math.min(NX, i + 1) * L + j) * 3, e = (i * L + Math.max(0, j - 1)) * 3, f = (i * L + Math.min(L - 1, j + 1)) * 3; const ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[f] - P[e], vy = P[f + 1] - P[e + 1], vz = P[f + 2] - P[e + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = (Math.hypot(nx, ny, nz) || 1) * s; const k = (i * L + j) * 3; q.N[k] = nx / l; q.N[k + 1] = ny / l; q.N[k + 2] = nz / l; }
      for (const n of ["position", "normal", "uv"]) q.ge.attributes[n].needsUpdate = true;
    }
    cil(b);
  };
  // carúncula: tecido rosado e úmido nos cantos
  for (const [x, rx] of [[-0.965, 0.115], [0.985, 0.085]]) { const k = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28).scale(rx, 0.05, 0.075).translate(x, meio(x), 0.335), solido({ cor: "#E39A8E", k: 0.9, rug: 0.62, esp: 0.7, sss: 0.45, extra: "em+=uCor*vec3(.07,.03,.025);" })); k.frustumCulled = false; g.add(k); }
  // cílios: fios afilados e curvos, enraizados na borda
  const SEG = 12, LAD = 6; type C = { x: number; s: number; c: number; r: number; leq: number; j: number; fil: number }; const R = rng(5), fios: C[] = [];
  const NU = 84, ND = 46; for (let i = 0; i < NU; i++) { const t = (i + 0.5) / NU; const x = (t * 2 - 1) * 0.90 + (R() - 0.5) * 0.024; fios.push({ x, s: 1, c: (0.36 + 0.11 * sm(-0.6, 0.8, x)) * (0.62 + 0.38 * sm(0, 0.18, 1 - Math.abs(x))) * (0.78 + 0.42 * R()), r: 0.0082, leq: x * 0.62 + (R() - 0.5) * 0.09, j: R(), fil: i % 2 }); }
  for (let i = 0; i < ND; i++) { const t = (i + 0.5) / ND; const x = (t * 2 - 1) * 0.84 + (R() - 0.5) * 0.014; fios.push({ x, s: -1, c: (0.125 + 0.035 * sm(-0.6, 0.8, x)) * (0.85 + 0.3 * R()), r: 0.0050, leq: x * 0.55 + (R() - 0.5) * 0.14, j: R(), fil: i % 2 }); }
  const nv = fios.length * (SEG + 1) * LAD, CP = new Float32Array(nv * 3), CN = new Float32Array(nv * 3), ci: number[] = []; fios.forEach((_, f) => { const o = f * (SEG + 1) * LAD; for (let i = 0; i < SEG; i++) for (let j = 0; j < LAD; j++) { const a = o + i * LAD + j, b = o + i * LAD + ((j + 1) % LAD); ci.push(a, b, a + LAD, b, b + LAD, a + LAD); } });
  const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(CP, 3)); cg.setAttribute("normal", new THREE.BufferAttribute(CN, 3)); cg.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); cg.setIndex(ci);
  const cm = new THREE.Mesh(cg, solido({ cor: "#2A1D18", k: 0.9, rug: 0.42, esp: 0.28 })); cm.frustumCulled = false; g.add(cm);
  const cil = (b: number) => { const p = new THREE.Vector3(), d = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    fios.forEach((c, f) => { const yr = c.s > 0 ? bordaCima(c.x, b) : bordaBaixo(c.x, b); const y0 = yr + c.s * (0.020 + 0.014 * c.fil); p.set(c.x, y0, pele(c.x, y0, b) - 0.012); const a0 = c.s > 0 ? -0.10 - 0.62 * b : -0.30, a1 = c.s > 0 ? 1.28 - 1.62 * b : -1.05 + 0.1 * b; const h = c.c / SEG;
      for (let i = 0; i <= SEG; i++) { const t = i / SEG; const a = a0 + (a1 - a0) * t ** 0.85 + (c.j - 0.5) * 0.09; d.set(Math.sin(c.leq) * (0.75 + 0.35 * t), Math.sin(a), Math.cos(a)).normalize(); e1.set(1, 0, 0).addScaledVector(d, -d.x).normalize(); e2.crossVectors(d, e1); const r = c.r * (1 - t) ** 0.65 * (i === SEG ? 0.02 : 1) * (0.8 + 0.2 * sm(0, 0.1, t));
        for (let j = 0; j < LAD; j++) { const w = (j / LAD) * Math.PI * 2, k = ((f * (SEG + 1) + i) * LAD + j) * 3; const cw = Math.cos(w), sw = Math.sin(w); const nx = e1.x * cw + e2.x * sw, ny = e1.y * cw + e2.y * sw, nz = e1.z * cw + e2.z * sw; CN[k] = nx; CN[k + 1] = ny; CN[k + 2] = nz; CP[k] = p.x + nx * r; CP[k + 1] = p.y + ny * r; CP[k + 2] = p.z + nz * r; }
        p.addScaledVector(d, h); } });
    cg.attributes.position.needsUpdate = true; cg.attributes.normal.needsUpdate = true; };
  return { g, poe, u: (mat as THREE.ShaderMaterial).uniforms };
};
