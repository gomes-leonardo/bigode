// Modelagem por campo de distância (SDF) do kit "sabonete": barra de sabonete gasta pelo uso e mãos estilizadas
// de vidro feitas de uma peça só (união suave de cápsulas), polígonizadas uma vez por marching cubes.
// Tudo determinístico (sem aleatório): o mesmo bundle gera sempre a mesma malha.
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { fbm3 } from "../oleo/base";

export type SDF = (x: number, y: number, z: number) => number;

export const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const sdCapsula = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, r: number) => {
  const pax = p.x - a.x, pay = p.y - a.y, paz = p.z - a.z;
  const bax = b.x - a.x, bay = b.y - a.y, baz = b.z - a.z;
  const h = Math.min(1, Math.max(0, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)));
  const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
};
/** cápsula com raio variável (ra na ponta a, rb na ponta b) */
export const sdCapsulaVar = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number) => {
  const pax = p.x - a.x, pay = p.y - a.y, paz = p.z - a.z;
  const bax = b.x - a.x, bay = b.y - a.y, baz = b.z - a.z;
  const h = Math.min(1, Math.max(0, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)));
  const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h);
};
export const sdCaixaRed = (x: number, y: number, z: number, hx: number, hy: number, hz: number, r: number) => {
  const qx = Math.abs(x) - hx + r, qy = Math.abs(y) - hy + r, qz = Math.abs(z) - hz + r;
  const mx = Math.max(qx, 0), my = Math.max(qy, 0), mz = Math.max(qz, 0);
  return Math.sqrt(mx * mx + my * my + mz * mz) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
};

/** polígoniza o SDF dentro da caixa (centro, meia) com marching cubes e devolve uma geometria estática */
export const malhaSDF = (sdf: SDF, centro: THREE.Vector3, meia: THREE.Vector3, res = 96) => {
  const mc = new MarchingCubes(res, new THREE.MeshBasicMaterial(), false, false, 600000);
  mc.isolation = 0;
  const n = mc.size;
  for (let z = 0; z < n; z++)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const fx = (x - n / 2) / (n / 2);
        const fy = (y - n / 2) / (n / 2);
        const fz = (z - n / 2) / (n / 2);
        const d = sdf(centro.x + fx * meia.x, centro.y + fy * meia.y, centro.z + fz * meia.z);
        mc.field[n * n * z + n * y + x] = -d; // positivo dentro
      }
  mc.update();
  const cnt = mc.count;
  const pos = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) {
    pos[i * 3] = centro.x + mc.positionArray[i * 3] * meia.x;
    pos[i * 3 + 1] = centro.y + mc.positionArray[i * 3 + 1] * meia.y;
    pos[i * 3 + 2] = centro.z + mc.positionArray[i * 3 + 2] * meia.z;
  }
  const g = new THREE.BufferGeometry();
  // normais suaves pelo gradiente do próprio SDF (mais limpas que as do marching cubes)
  const nor = new Float32Array(cnt * 3);
  const e = 0.02 * Math.min(meia.x, meia.y, meia.z) / 8;
  for (let i = 0; i < cnt; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const nx = sdf(x + e, y, z) - sdf(x - e, y, z);
    const ny = sdf(x, y + e, z) - sdf(x, y - e, z);
    const nz = sdf(x, y, z + e) - sdf(x, y, z - e);
    const l = Math.hypot(nx, ny, nz) || 1;
    nor[i * 3] = nx / l;
    nor[i * 3 + 1] = ny / l;
    nor[i * 3 + 2] = nz / l;
  }
  // enrolamento dos triângulos coerente com a normal (frente = fora), para o par frente/costas do vidro
  let voto = 0;
  for (let t = 0; t < cnt; t += 3) {
    const ax = pos[t * 3], ay = pos[t * 3 + 1], az = pos[t * 3 + 2];
    const ux = pos[t * 3 + 3] - ax, uy = pos[t * 3 + 4] - ay, uz = pos[t * 3 + 5] - az;
    const vx = pos[t * 3 + 6] - ax, vy = pos[t * 3 + 7] - ay, vz = pos[t * 3 + 8] - az;
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    voto += Math.sign(cx * nor[t * 3] + cy * nor[t * 3 + 1] + cz * nor[t * 3 + 2]);
  }
  if (voto < 0) {
    for (let t = 0; t < cnt; t += 3)
      for (const arr of [pos, nor])
        for (let k = 0; k < 3; k++) {
          const a = arr[(t + 1) * 3 + k];
          arr[(t + 1) * 3 + k] = arr[(t + 2) * 3 + k];
          arr[(t + 2) * 3 + k] = a;
        }
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  const uv = new Float32Array(cnt * 2);
  for (let i = 0; i < cnt; i++) {
    uv[i * 2] = (pos[i * 3] - centro.x) / (2 * meia.x) + 0.5;
    uv[i * 2 + 1] = (pos[i * 3 + 1] - centro.y) / (2 * meia.y) + 0.5;
  }
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  g.computeBoundingBox();
  mc.geometry.dispose();
  return g;
};

// ------------------------------------------------------------------ sabonete em barra usado (unidades: cm)
// barra deitada com o comprimento em z: meia-largura 3,0 (x), meia-altura 1,25 (y), meio-comprimento 4,5 (z).
// Cantos muito gastos (raio 1,15), topo levemente abaulado/achatado pelo uso e ondulação de água.
export const SAB = { hx: 3.0, hy: 1.25, hz: 4.5, r: 1.15 };
export const sdSabao: SDF = (x, y, z) => {
  // afina um pouco nas pontas (formato de sabonete gasto) e o topo cede no meio
  const afina = 1 - 0.06 * (z / SAB.hz) * (z / SAB.hz);
  const ceder = 0.12 * Math.exp(-(x * x) / 6 - (z * z) / 12);
  let d = sdCaixaRed(x / afina, y + (y > 0 ? ceder : 0), z, SAB.hx, SAB.hy, SAB.hz, SAB.r) * afina;
  // ondulação suave da superfície molhada (sem cara de amassado)
  d += 0.06 * fbm3(x * 0.45 + 3.1, y * 0.45, z * 0.45 + 1.2, 3);
  return d;
};
export const criaGeoSabao = () => {
  const g = malhaSDF(sdSabao, new THREE.Vector3(0, 0, 0), new THREE.Vector3(3.8, 2.0, 5.3), 112);
  // oclusão: embaixo mais escuro (encostado na saboneteira)
  const p = g.getAttribute("position");
  const ao = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) ao[i] = 0.55 + 0.45 * Math.min(1, Math.max(0, (p.getY(i) + SAB.hy) / 1.1));
  g.setAttribute("aAO", new THREE.Float32BufferAttribute(ao, 1));
  return g;
};
/** ponto na superfície do sabonete: a partir do eixo vertical, na direção horizontal ang e altura y */
export const naSuperficieSabao = (ang: number, y: number) => {
  const dx = Math.sin(ang), dz = Math.cos(ang);
  let lo = 0, hi = 8;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (sdSabao(dx * m, y, dz * m) < 0) lo = m;
    else hi = m;
  }
  const r = (lo + hi) / 2;
  const P = new THREE.Vector3(dx * r, y, dz * r);
  const e = 0.01;
  const N = new THREE.Vector3(
    sdSabao(P.x + e, P.y, P.z) - sdSabao(P.x - e, P.y, P.z),
    sdSabao(P.x, P.y + e, P.z) - sdSabao(P.x, P.y - e, P.z),
    sdSabao(P.x, P.y, P.z + e) - sdSabao(P.x, P.y, P.z - e),
  ).normalize();
  return { P, N };
};
/** altura do topo do sabonete em (x, z) */
export const topoSabao = (x: number, z: number) => {
  let lo = -2, hi = 3;
  for (let i = 0; i < 28; i++) {
    const m = (lo + hi) / 2;
    if (sdSabao(x, m, z) < 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};

// ------------------------------------------------------------------ mão estilizada (cm). Palma no plano xy, dedos para +y,
// lado da palma para +z. lado = 1 (direita) ou -1 (espelhada).
type Dedo = { base: [number, number, number]; comp: number; r: number; ang: number; curva: number };
const DEDOS: Dedo[] = [
  { base: [-2.85, 4.3, 0.1], comp: 6.6, r: 0.78, ang: 0.07, curva: 0.28 }, // indicador
  { base: [-0.95, 4.7, 0.15], comp: 7.4, r: 0.82, ang: 0.0, curva: 0.3 }, // médio
  { base: [0.95, 4.45, 0.1], comp: 6.9, r: 0.78, ang: -0.06, curva: 0.3 }, // anelar
  { base: [2.75, 3.8, 0.0], comp: 5.5, r: 0.68, ang: -0.16, curva: 0.32 }, // mínimo
];
export const sdMao: SDF = (x, y, z) => {
  const p = new THREE.Vector3(x, y, z);
  // palma: caixa arredondada um pouco mais larga em cima, levemente côncava do lado da palma
  const larg = 1 + 0.05 * Math.max(0, Math.min(1, (y + 3) / 7));
  let d = sdCaixaRed(x / larg, y - 0.4, z - 0.12 * Math.exp(-(x * x + (y - 1) * (y - 1)) / 10), 3.6, 4.4, 1.05, 1.0) * larg;
  // dedos: três falanges com curva para o lado da palma (+z), afinando na ponta
  for (const f of DEDOS) {
    const [bx, by, bz] = f.base;
    let a = new THREE.Vector3(bx, by - 0.6, bz);
    let dir = new THREE.Vector3(Math.sin(f.ang), Math.cos(f.ang), 0);
    const seg = [0.42, 0.32, 0.26];
    let r = f.r;
    let dd = 1e9;
    for (let s = 0; s < 3; s++) {
      const b = a.clone().add(dir.clone().multiplyScalar(f.comp * seg[s] + (s === 0 ? 0.6 : 0)));
      const r2 = r * (s === 2 ? 0.8 : 0.93);
      dd = smin(dd, sdCapsulaVar(p, a, b, r, r2), 0.35);
      a = b;
      r = r2;
      dir.applyAxisAngle(new THREE.Vector3(1, 0, 0), f.curva);
    }
    d = smin(d, dd, 0.75);
  }
  // polegar: sai da lateral da palma, aponta para cima e para fora, voltado para a palma
  const t0 = new THREE.Vector3(-3.0, -1.6, 0.4);
  const t1 = new THREE.Vector3(-5.2, 1.2, 1.4);
  const t2 = new THREE.Vector3(-6.2, 3.6, 2.1);
  const pol = smin(sdCapsulaVar(p, t0, t1, 1.35, 0.95), sdCapsulaVar(p, t1, t2, 0.95, 0.78), 0.4);
  d = smin(d, pol, 1.2);
  // punho e antebraço (desce por -y e sai do quadro)
  d = smin(d, sdCapsulaVar(p, new THREE.Vector3(0, -3.5, -0.1), new THREE.Vector3(0, -16, -0.6), 2.55, 3.0), 1.6);
  return d;
};
export const criaGeoMao = () => malhaSDF(sdMao, new THREE.Vector3(-0.8, -1.5, 0.6), new THREE.Vector3(8.0, 14.5, 4.0), 128);

// ------------------------------------------------------------------ micróbio (bolinha simpática): corpo levemente oval com calombos
export const sdMicrobio: SDF = (x, y, z) => {
  let d = Math.sqrt((x / 1.12) * (x / 1.12) + y * y + z * z) * 1.05 - 1.0;
  d += 0.05 * Math.sin(x * 5.0 + 1.0) * Math.sin(y * 4.6) * Math.sin(z * 5.3 + 0.4);
  return d;
};
export const criaGeoMicrobio = () => malhaSDF(sdMicrobio, new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.35, 1.25, 1.25), 44);
