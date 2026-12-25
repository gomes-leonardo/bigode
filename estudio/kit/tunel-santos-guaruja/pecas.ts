// Kit "tunel-santos-guaruja": peças modeladas da maquete (navio, balsa, rebocador, avião, guindaste, ponte fantasma, bloco do
// túnel, tampas, draga, tuneladora, âncora, contêiner, relógio, setas, macaco, guincho, carros, cidade).
import * as THREE from "three";
import { DUPLO, G, Inst, LUZ, Molde, PADRAO, RUIDO, comSombra, gBarra, lin, matSinal, material, rng, vert, type OpPeca, type P3 } from "./base3d";

export const COR = {
  agua: "#1F6F8B", fantasma: "#A9D6E5", concreto: "#C9CCCF", amarelo: "#E0B23A", manteiga: "#FFD45C", coral: "#E07A5F", tampa: "#C4622D", noite: "#0B1024",
  leito: "#8A7B66", argila: "#7C8A7A", areia: "#D8C39A", pedra: "#7D7F82", borracha: "#2B2B2B", casco: "#8E2F2A", aco: "#5B626B", branco: "#EEF1F2", grama: "#7FA06A", asfalto: "#4A4F57", patio: "#AEB0AC",
};
const CONT = ["#B5483C", "#2F6EA3", "#D9DBDC", "#3E8A6B", "#7A4E86", "#C98B3B", "#41525F", "#5AA0B8"];
const grupo = (...m: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...m); return g; };
const s01 = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** casco por seções ao longo de z (proa em +z), linha d'água em y = 0 */
export const geoCasco = (L: number, B: number, cal: number, borda: number, o: { popa?: number; ini?: number; lanca?: number } = {}) => {
  const NS = 44, sec: [number, number][] = [[0, 0], [0.5, 0], [0.8, 0.03], [0.94, 0.11], [1, 0.26], [1, 0.45], [1, 0.62], [1, 0.8], [1, 1]]; const ini = o.ini ?? 0.70, NP = sec.length;
  const pos: number[] = [], idx: number[] = []; const H = cal + borda;
  for (let i = 0; i <= NS; i++) { const t = i / NS; const k = Math.max(0, (t - ini) / (1 - ini)); const pop = (o.popa ?? 0.86) + (1 - (o.popa ?? 0.86)) * s01(0, 0.16, t);
    const bd = (B / 2) * pop * Math.sqrt(Math.max(0.0004, 1 - k ** 2.6)), bk = (B / 2) * (0.45 + 0.55 * s01(0, 0.22, t)) * Math.max(0.012, 1 - k ** 1.25); const Hy = H * (1 + 0.16 * s01(0.82, 1, t)); const kp = cal * 0.55 * (1 - s01(0, 0.14, t));
    for (let s = -1; s <= 1; s += 2) for (let j = 0; j < NP; j++) { const [fx, fy] = sec[j]; const m = fy ** 0.7; const y = -cal + kp * (1 - fy) + Hy * fy; pos.push(s * fx * (bk + (bd - bk) * m), y, -L / 2 + L * t + (o.lanca ?? 0.05) * L * fy * fy * k * k); } }
  const V = (i: number, l: number, j: number) => i * NP * 2 + l * NP + j;
  for (let i = 0; i < NS; i++) for (let j = 0; j < NP - 1; j++) { idx.push(V(i, 1, j), V(i, 1, j + 1), V(i + 1, 1, j), V(i + 1, 1, j), V(i, 1, j + 1), V(i + 1, 1, j + 1)); idx.push(V(i, 0, j), V(i + 1, 0, j), V(i, 0, j + 1), V(i + 1, 0, j), V(i + 1, 0, j + 1), V(i, 0, j + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // convés e popa em malha própria (quina viva)
  const d = new THREE.BufferGeometry(), dp: number[] = [], di: number[] = []; const P = (v: number, dy = 0) => [pos[v * 3], pos[v * 3 + 1] + dy, pos[v * 3 + 2]];
  for (let i = 0; i <= NS; i++) dp.push(...P(V(i, 0, NP - 1), -0.12), ...P(V(i, 1, NP - 1), -0.12)); for (let i = 0; i < NS; i++) di.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  d.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3)); d.setIndex(di); d.computeVertexNormals();
  const e = new THREE.BufferGeometry(), ep: number[] = [], ei: number[] = []; for (let j = 0; j < NP; j++) ep.push(...P(V(0, 0, j)), ...P(V(0, 1, j))); for (let j = 0; j < NP - 1; j++) ei.push(j * 2, j * 2 + 2, j * 2 + 1, j * 2 + 1, j * 2 + 2, j * 2 + 3); e.setAttribute("position", new THREE.Float32BufferAttribute(ep, 3)); e.setIndex(ei); e.computeVertexNormals();
  return { casco: g, conves: d, popa: e };
};

/** navio cargueiro: comprimento 19, boca 4,6 (proa em +z) */
export const criaNavio = (semente = 1, cor = COR.casco) => {
  const M = new Molde(), R = rng(semente); const h = geoCasco(19, 4.6, 2.1, 2.0); M.add(h.casco, 0, 0, 0, cor, { t: 11, rug: 0.42 }).add(h.popa, 0, 0, 0, cor, { t: 11, rug: 0.42 }).add(h.conves, 0, 0, 0, "#6E4A42", { rug: 0.8 });
  // contêineres: 7 pilhas ao longo, 5 de través, alturas em degraus
  for (let b = 0; b < 9; b++) { const z = 6.1 - b * 1.32, larg = b === 0 ? 3 : 5; const alt = [2, 3, 4, 4, 5, 5, 4, 5, 4][b]; for (let i = 0; i < larg; i++) { const x = (i - (larg - 1) / 2) * 0.84; const a = alt - (R() < 0.3 ? 1 : 0); for (let k = 0; k < a; k++) M.cx(x, 2.22 + k * 0.62, z, 0.80, 0.58, 1.22, CONT[Math.floor(R() * CONT.length)], { t: 6, c: 0.025, rug: 0.5 }); } if (b % 2 === 0) for (const s of [-1, 1]) M.cx(s * 2.17, 2.9, z - 0.66, 0.07, 2.2, 0.07, COR.aco, { c: 0 }); }
  // ponte de comando
  const zc = -6.95; M.cx(0, 3.6, zc, 3.5, 3.5, 1.5, COR.branco, { t: 5, c: 0.08 }).cx(0, 5.62, zc, 4.7, 0.62, 1.2, COR.branco, { c: 0.08 }).cx(0, 5.66, zc + 0.03, 4.5, 0.32, 1.24, "#1B2B38", { c: 0.02, rug: 0.15 }).cx(0, 6.0, zc, 4.8, 0.12, 1.35, COR.branco).cx(0, 6.5, zc, 0.5, 0.9, 0.5, COR.branco).cil(0, 7.2, zc, 0.05, 0.03, 1.4, COR.aco).cx(0, 7.0, zc, 1.3, 0.06, 0.06, COR.aco, { c: 0 });
  M.cx(0, 3.7, zc - 1.35, 1.5, 3.3, 0.95, "#D9DCDD", { c: 0.12 }).cx(0, 5.5, zc - 1.35, 1.2, 0.9, 0.8, cor, { c: 0.1 }).cx(0, 5.98, zc - 1.35, 1.2, 0.12, 0.8, "#22262B");
  for (const s of [-1, 1]) { for (let k = 0; k < 9; k++) M.cx(s * 1.76, 2.3 + k * 0.4, zc + 0.3, 0.03, 0.03, 0.9, COR.branco, { c: 0 }); M.barra([s * 0.3, 2.3, 7.6], [s * 0.3, 2.9, 7.6], 0.07, COR.aco); }
  M.cil(0, 3.6, 8.3, 0.09, 0.05, 2.6, COR.branco).cx(0, 2.55, 7.9, 0.9, 0.35, 0.5, COR.aco); for (const s of [-1, 1]) for (let i = 0; i < 14; i++) M.barra([s * 2.25, 2.0, -8 + i * 0.95], [s * 2.25, 2.35, -8 + i * 0.95], 0.018, COR.branco);
  for (const s of [-1, 1]) M.barra([s * 2.25, 2.35, -8], [s * 2.25, 2.35, 4.4], 0.02, COR.branco);
  return M.malha(DUPLO);
};

export const criaRebocador = () => {
  const M = new Molde(); const h = geoCasco(3.4, 1.5, 0.45, 0.52, { ini: 0.5 }); M.add(h.casco, 0, 0, 0, "#28506B", { t: 11, rug: 0.4 }).add(h.popa, 0, 0, 0, "#28506B", { t: 11 }).add(h.conves, 0, 0, 0, "#7B5F54", { rug: 0.8 });
  M.cx(0, 0.82, 0.35, 0.95, 0.75, 1.25, COR.branco, { c: 0.07 }).cx(0, 1.42, 0.45, 0.8, 0.5, 0.8, COR.branco, { c: 0.07 }).cx(0, 1.47, 0.46, 0.83, 0.24, 0.83, "#1B2B38", { c: 0.02, rug: 0.15 }).cx(0, 1.72, 0.45, 0.92, 0.08, 0.95, "#A33A34", { c: 0.02 });
  M.cil(0.28, 1.3, -0.25, 0.13, 0.12, 0.8, "#A33A34").cil(-0.28, 1.3, -0.25, 0.13, 0.12, 0.8, "#A33A34").cil(0, 2.1, 0.45, 0.02, 0.02, 0.8, COR.aco).cil(0, 0.6, -0.95, 0.16, 0.16, 0.5, COR.aco, { eixo: "x" });
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) M.cil(s * 0.74, 0.32, -1.3 + i * 0.36, 0.13, 0.13, 0.09, "#24272B", { eixo: "x", rug: 0.9, s: 10 }); M.cil(0, 0.5, 1.72, 0.3, 0.3, 0.35, "#24272B", { eixo: "x", rug: 0.9 });
  return M.malha(DUPLO);
};

/** carro pequeno (comprimento 1 em x, frente em +x); a cor da instância pinta a lataria */
export const geoCarro = () => {
  const M = new Molde(); M.cx(0, 0.20, 0, 1.0, 0.17, 0.44, "#FFFFFF", { c: 0.055, rug: 0.25 }); M.extr([[-0.36, 0.27], [-0.25, 0.44], [0.10, 0.45], [0.27, 0.28]], -0.18, 0.18, "#10161C", { rug: 0.12 }); M.cx(-0.08, 0.455, 0, 0.32, 0.025, 0.34, "#FFFFFF", { c: 0.01, rug: 0.25 });
  for (const x of [-0.3, 0.31]) for (const z of [-0.2, 0.2]) M.cil(x, 0.11, z, 0.105, 0.105, 0.07, "#101214", { eixo: "z", s: 12, rug: 0.9 }).cil(x, 0.11, z * 1.18, 0.05, 0.05, 0.03, "#9BA1A6", { eixo: "z", s: 8 });
  for (const z of [-0.15, 0.15]) M.cx(0.5, 0.22, z, 0.02, 0.05, 0.1, "#FFF6D8", { c: 0, emi: 1.2 }).cx(-0.5, 0.23, z, 0.02, 0.05, 0.1, "#C4181A", { c: 0, emi: 0.7 });
  return M.geo();
};
export const CARROS = ["#F2F3F3", "#23272C", "#A6ACB1", "#A83B34", "#2D5F8E", "#E7E3D8", "#5F6B74", "#3D7C63"].map((c) => lin(c));

export const criaCaminhao = () => {
  const M = new Molde(); M.cx(0.62, 0.36, 0, 0.36, 0.5, 0.46, COR.branco, { c: 0.05 }).cx(0.72, 0.45, 0, 0.2, 0.2, 0.47, "#16222C", { c: 0.02, rug: 0.15 }).cx(-0.15, 0.17, 0, 1.4, 0.08, 0.4, "#33383E", { c: 0 }).cx(-0.2, 0.45, 0, 1.15, 0.44, 0.48, "#2F6EA3", { t: 6, c: 0.02 });
  for (const x of [-0.65, -0.4, 0.2, 0.62]) for (const z of [-0.2, 0.2]) M.cil(x, 0.11, z, 0.11, 0.11, 0.09, "#101214", { eixo: "z", s: 10 }); return M.malha();
};

/** balsa com pista de carros: comprimento 6 em x, largura 2,6 */
export const criaBalsa = () => {
  const M = new Molde(); M.extr([[-3.1, 0.38], [-2.6, -0.35], [2.6, -0.35], [3.1, 0.38]], -1.3, 1.3, "#E9ECEC", { rug: 0.4 }); M.cx(0, 0.20, 0, 5.6, 0.14, 2.66, "#2E7A6A", { c: 0.02 }).cx(0, 0.40, 0, 6.2, 0.05, 2.5, COR.asfalto, { c: 0, t: 8, rug: 0.9 });
  for (const z of [-0.42, 0.42]) for (let i = 0; i < 9; i++) M.cx(-2.6 + i * 0.65, 0.43, z, 0.34, 0.012, 0.04, "#F1F1EA", { c: 0 });
  for (const s of [-1, 1]) { M.cx(0, 0.68, s * 1.26, 5.2, 0.52, 0.09, "#E9ECEC", { c: 0.03 }); for (let i = 0; i < 8; i++) M.cx(-2.2 + i * 0.63, 0.72, s * 1.31, 0.3, 0.2, 0.02, "#3E5B6B", { c: 0 }); M.cx(s * 3.35, 0.36, 0, 0.75, 0.05, 2.1, COR.aco, { rot: [0, 0, s * 0.14], c: 0.01 }); }
  for (const x of [-0.75, 0.75]) for (const z of [-1.2, 1.2]) M.cx(x, 1.2, z, 0.16, 1.55, 0.14, "#E9ECEC"); M.cx(0, 2.0, 0, 1.9, 0.12, 2.7, "#E9ECEC").cx(0, 2.35, 0, 1.2, 0.62, 1.3, COR.branco, { c: 0.08 }).cx(0, 2.42, 0, 1.23, 0.28, 1.33, "#1B2B38", { c: 0.02, rug: 0.15 }).cx(0, 2.7, 0, 1.4, 0.09, 1.5, "#2E7A6A").cil(0, 3.1, 0, 0.03, 0.02, 0.8, COR.aco);
  return M.malha();
};

/** avião de dois motores, nariz em +x, envergadura 6 */
export const criaAviao = () => {
  const M = new Molde(), C = "#D3D7DA"; const pf = [[0.0, -3.2], [0.10, -3.1], [0.20, -2.5], [0.36, -1.4], [0.42, -0.4], [0.42, 1.6], [0.38, 2.3], [0.28, 2.75], [0.14, 3.02], [0.0, 3.1]].map((q) => new THREE.Vector2(q[0], q[1])); M.add(new THREE.LatheGeometry(pf, 20), 0, 0, 0, C, { rot: [0, 0, -Math.PI / 2], rug: 0.35 });
  const asa = (p: [number, number][], y0: number, y1: number, rot: P3, x: number, y: number, z: number) => { const s = new THREE.Shape(p.map((q) => new THREE.Vector2(...q))); const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 1 }); M.add(g, x, y, z, C, { rot, rug: 0.35 }); };
  asa([[0.55, 0], [-0.55, 0], [-0.75, 3.1], [-0.35, 3.1]], 0, 0.05, [Math.PI / 2 - 0.06, 0, 0], 0.35, -0.12, 0.25); asa([[0.55, 0], [-0.55, 0], [-0.75, -3.1], [-0.35, -3.1]], 0, 0.05, [Math.PI / 2 + 0.06, 0, 0], 0.35, -0.12, -0.25);
  asa([[0.3, 0], [-0.3, 0], [-0.45, 1.25], [-0.2, 1.25]], 0, 0.03, [Math.PI / 2, 0, 0], -2.6, 0.18, 0.05); asa([[0.3, 0], [-0.3, 0], [-0.45, -1.25], [-0.2, -1.25]], 0, 0.03, [Math.PI / 2, 0, 0], -2.6, 0.18, -0.05); asa([[0.55, 0], [-0.3, 0], [-0.55, 1.2], [-0.15, 1.2]], -0.02, 0.02, [0, 0, 0], -2.6, 0.25, 0);
  for (const s of [-1, 1]) M.cil(0.55, -0.34, s * 1.2, 0.17, 0.20, 0.85, "#AEB4B9", { eixo: "x", s: 16, rug: 0.3 }).cil(1.0, -0.34, s * 1.2, 0.16, 0.16, 0.03, "#1A1F25", { eixo: "x", s: 16 });
  M.cx(2.62, 0.2, 0, 0.3, 0.12, 0.42, "#14202A", { c: 0.05, rug: 0.1 }); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) M.cx(-1.1 + i * 0.27, 0.12, s * 0.405, 0.1, 0.1, 0.03, "#1C2B36", { c: 0.02, rug: 0.1 });
  return M.malha(DUPLO);
};

const treliça = (M: Molde, a: P3, b: P3, l0: number, l1: number, n: number, cor: string, r = 0.05) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A).normalize(); const U = new THREE.Vector3(0, 0, 1), W = new THREE.Vector3().crossVectors(D, U).normalize(); const q = (t: number, i: number): P3 => { const l = (l0 + (l1 - l0) * t) / 2; const p = A.clone().lerp(B, t).addScaledVector(U, (i === 0 || i === 3 ? 1 : -1) * l).addScaledVector(W, (i < 2 ? 1 : -1) * l); return [p.x, p.y, p.z]; };
  for (let i = 0; i < 4; i++) M.barra(q(0, i), q(1, i), r, cor, { rug: 0.45, quad: true }); for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { M.barra(q(k / n, i), q((k + 1) / n, (i + 1) % 4), r * 0.55, cor, { rug: 0.45, quad: true }); }
};
/** guindaste de porto: pórtico fixo e parte de cima que gira; lança em +x. Altura e alcance em unidades do cenário */
export const criaGuindaste = (alt = 6.5, alc = 6, k = 1) => {
  const Y = COR.amarelo, F = new Molde(); const b = 1.15 * k; for (const x of [-b, b]) for (const z of [-b, b]) { F.barra([x, 0.2 * k, z], [x * 0.72, 2.6 * k, z * 0.72], 0.13 * k, Y, { quad: true, rug: 0.45 }).cx(x, 0.14 * k, z, 0.5 * k, 0.28 * k, 0.42 * k, "#3A4048"); } for (const s of [-1, 1]) { F.cx(0, 1.2 * k, s * b * 0.88, 2.0 * k, 0.16 * k, 0.14 * k, Y).cx(s * b * 0.88, 1.2 * k, 0, 0.14 * k, 0.16 * k, 2.0 * k, Y); } F.cx(0, 2.66 * k, 0, 2.0 * k, 0.24 * k, 2.0 * k, Y).cil(0, 2.88 * k, 0, 0.7 * k, 0.7 * k, 0.24 * k, "#3A4048", { s: 20 });
  const T = new Molde(); const y0 = 3.0 * k; T.cx(-0.5 * k, y0 + 0.55 * k, 0, 2.3 * k, 1.05 * k, 1.35 * k, Y, { c: 0.08 }).cx(-1.75 * k, y0 + 0.5 * k, 0, 0.65 * k, 1.1 * k, 1.5 * k, "#4B525B", { c: 0.06 }).cx(0.75 * k, y0 + 0.7 * k, 0.72 * k, 0.75 * k, 0.8 * k, 0.55 * k, COR.branco, { c: 0.05 }).cx(0.86 * k, y0 + 0.78 * k, 0.74 * k, 0.6 * k, 0.45 * k, 0.56 * k, "#1B2B38", { c: 0.03, rug: 0.15 });
  const pe: P3 = [0.4 * k, y0 + 0.9 * k, 0], pt: P3 = [alc, alt, 0], ma: P3 = [-0.7 * k, y0 + 3.3 * k, 0]; treliça(T, pe, pt, 0.62 * k, 0.26 * k, 11, Y, 0.05 * k); T.barra([-0.1 * k, y0 + 1 * k, 0.4 * k], ma, 0.07 * k, Y, { quad: true }).barra([-0.1 * k, y0 + 1 * k, -0.4 * k], ma, 0.07 * k, Y, { quad: true }).barra([-1.5 * k, y0 + 1 * k, 0], ma, 0.07 * k, Y, { quad: true });
  for (const z of [-0.12, 0.12]) T.barra([ma[0], ma[1], z * k], [alc * 0.96, alt * 0.985, z * k], 0.02 * k, "#2F353C"); T.cil(alc, alt, 0, 0.16 * k, 0.16 * k, 0.24 * k, "#3A4048", { eixo: "z" });
  const topo = T.malha(), base = F.malha(); const g = grupo(base, topo); return { g, topo, ponta: pt };
};

/** gancho do guindaste (o cabo é instância à parte) */
export const criaGancho = () => new Molde().cx(0, 0.22, 0, 0.34, 0.44, 0.2, "#3A4048", { c: 0.05 }).cil(0, 0, 0, 0.05, 0.05, 0.3, COR.aco).add(new THREE.TorusGeometry(0.13, 0.04, 8, 14, 4.4), 0, -0.24, 0, COR.aco).malha();

/** cidade em miniatura numa faixa x0..x1, z0..z1 (chão em y = 0): quadras com prédios, árvores e palmeiras */
export const poeCidade = (M: Molde, x0: number, x1: number, z0: number, z1: number, sem: number, denso = 1) => {
  const R = rng(sem); const P = ["#E9E3D6", "#D8DEE1", "#E4C9B1", "#C9D3CC", "#EDEBE6", "#CDB9A6", "#B9C7D2"]; const q = 2.5;
  for (let x = x0 + 1.1; x < x1 - 0.8; x += q) for (let z = z1 - 1.1; z > z0 + 0.8; z -= q) { const r = R(); if (r > 0.80 * denso) { for (let k = 0; k < 3; k++) arvore(M, x + (R() - 0.5) * 1.6, 0, z + (R() - 0.5) * 1.6, 0.42 + 0.25 * R()); continue; } const w = 1.0 + 0.6 * R(), d = 1.0 + 0.6 * R(), h = (R() < 0.22 ? 3.2 + 2.6 * R() : 1.0 + 1.7 * R()); const c = P[Math.floor(R() * P.length)]; M.cx(x, h / 2, z, w, h, d, c, { t: 5, c: 0, rug: 0.7 }).cx(x, h + 0.04, z, w + 0.06, 0.09, d + 0.06, "#C9CCCB", { c: 0 }); if (R() < 0.6) M.cx(x + 0.2 * w, h + 0.2, z - 0.1 * d, 0.35, 0.28, 0.3, "#B4B8BA", { c: 0 }); }
};
export const arvore = (M: Molde, x: number, y: number, z: number, r: number) => { M.cil(x, y + r * 0.5, z, r * 0.14, r * 0.10, r * 1.1, "#6B5140", { s: 6 }); const c = lin("#5E8F55").lerp(lin("#8DB46E"), ((x * 7.3 + z * 3.1) % 1 + 1) % 1); M.add(new THREE.IcosahedronGeometry(r, 1), x, y + r * 1.55, z, c, { rug: 0.9, esc: [1, 0.86, 1] }).add(new THREE.IcosahedronGeometry(r * 0.66, 1), x + r * 0.5, y + r * 1.2, z + r * 0.3, c, { rug: 0.9 }); };
export const palmeira = (M: Molde, x: number, y: number, z: number, h: number) => { let a: P3 = [x, y, z]; for (let i = 1; i <= 4; i++) { const b: P3 = [x + 0.05 * i * i * 0.3 * h, y + (h * i) / 4, z]; M.barra(a, b, 0.055 * h * 0.5, "#8B7359", { rug: 0.9 }); a = b; } const s = new THREE.Shape([[0, -0.03], [0.35, -0.10], [0.95, 0], [0.35, 0.10], [0, 0.03]].map((q) => new THREE.Vector2(...(q as [number, number])))); for (let i = 0; i < 9; i++) { const g = new THREE.ShapeGeometry(s, 2); const p = g.getAttribute("position"); for (let k = 0; k < p.count; k++) { const u = p.getX(k); p.setZ(k, 0.18 * u - 0.62 * u * u); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); M.add(g, a[0], a[1], a[2], "#5C9350", { rot: [0, (i / 9) * 6.283, 0], esc: [h * 0.55, h * 0.55, h * 0.55], rug: 0.8 }); } };

// ------------------------------------------------------------------ ponte fantasma (ideia): corpo translúcido + arestas tracejadas de luz
export const criaPonte = (alt = 8.6) => {
  const M = new Molde(); const Y = (x: number) => alt * (1 - (x / 24) ** 2 * 0.62) , B: [P3, P3][] = []; const N = 40, X = 22; const barra = (a: P3, b: P3) => B.push([a, b]);
  for (let i = 0; i < N; i++) { const x0 = -X + (2 * X * i) / N, x1 = -X + (2 * X * (i + 1)) / N, y0 = Y(x0), y1 = Y(x1); const L = Math.hypot(x1 - x0, y1 - y0); M.cx((x0 + x1) / 2, (y0 + y1) / 2, 0, L * 1.001, 0.42, 2.3, "#FFFFFF", { c: 0, rot: [0, 0, Math.atan2(y1 - y0, x1 - x0)] }); for (const z of [-1.15, 1.15]) { barra([x0, y0 + 0.21, z], [x1, y1 + 0.21, z]); barra([x0, y0 - 0.21, z], [x1, y1 - 0.21, z]); } }
  for (const s of [-1, 1]) { const px = s * 7.3, yd = Y(px), tp = yd + 5.4; for (const z of [-1, 1]) { M.add(new THREE.BoxGeometry(0.55, tp + 5, 0.36), px, (tp - 5) / 2, z * 1.15, "#FFFFFF"); for (const e of [-0.27, 0.27]) barra([px + e, -5, z * 1.33], [px + e, tp, z * 1.33]); } for (const y of [yd - 0.6, tp - 0.5]) { M.cx(px, y, 0, 0.5, 0.4, 2.4, "#FFFFFF", { c: 0 }); } barra([px, tp, -1.2], [px, tp, 1.2]);
    for (let i = 1; i <= 6; i++) for (const l of [-1, 1]) for (const z of [-1.1, 1.1]) { const xe = px + l * i * 1.12; M.barra([px, tp - 0.35 * i * 0.6, z], [xe, Y(xe) + 0.2, z], 0.028, "#FFFFFF"); } }
  const u: Record<string, THREE.IUniform> = { ...G, uA: { value: 1 }, uX: { value: 99 }, uCorF: { value: lin(COR.fantasma) } };
  const fs = (k: string) => `precision highp float;varying vec3 vC,vM,vP,vN,vO,vNo;uniform float uA,uX,uBr;uniform vec3 uCorF;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=abs(dot(n,v));${k}}`;
  const ordem = (m: THREE.Mesh, k: number) => { m.renderOrder = k; m.frustumCulled = false; return m; };
  const corpo = M.geo(); const pre = ordem(new THREE.Mesh(corpo, new THREE.ShaderMaterial({ vertexShader: vert(), uniforms: u, colorWrite: false, depthWrite: true, transparent: true, fragmentShader: fs("if(uA<.02)discard;gl_FragColor=vec4(0.);") })), 7);
  const vis = ordem(new THREE.Mesh(corpo, new THREE.ShaderMaterial({ vertexShader: vert(), uniforms: u, transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, fragmentShader: fs("float fr=pow(1.-nv,2.);float w=.5+.5*sin(vP.y*2.2-uT*1.4+vP.x*.3);vec3 c=uCorF*(.85+.35*max(n.y,0.)+.55*fr+.06*w);gl_FragColor=vec4(c,(.62+.26*fr+.05*w)*uA);") })), 8);
  // arestas: barras com tracejado que corre
  const E = new Molde(); for (const [a, b] of B) E.barra(a, b, 0.045, "#FFFFFF"); const ub = { ...u, uBr: { value: 1 } }; const ar = ordem(new THREE.Mesh(E.geo(), new THREE.ShaderMaterial({ vertexShader: vert(), uniforms: ub, transparent: true, depthWrite: false, fragmentShader: fs("float s=vO.x*1.15+vO.y*.9+uT*.55;float d=smoothstep(.42,.5,abs(fract(s)-.5)*2.-.0);d=1.-smoothstep(.60,.66,fract(s));if(vO.x>uX)discard;vec3 c=mix(uCorF*1.2,vec3(1.25),.35+.45*uBr);gl_FragColor=vec4(c,d*uA*(.55+.45*uBr));") })), 9);
  const g = grupo(pre, vis, ar); return { g, u: ub as Record<string, THREE.IUniform>, Y, alt };
};

// ------------------------------------------------------------------ bloco do túnel (seção em z: 0 frente .. -4,4 fundo; y: 0..2,8)
export const BW = 4.4, BH = 2.8;
const quad = (a: number, b: number, c: number, d: number): [number, number][] => [[a, c], [a, d], [b, d], [b, c]];
const seção = (M: Molde) => M.em(0, 0, 0, [0, Math.PI / 2, 0]);
export const criaBloco = (L: number, o: { junta?: boolean; tubos?: boolean; furo?: boolean } = {}) => {
  const M = new Molde(); const ch = 0.14; seção(M).extr([[ch, 0], [BW - ch, 0], [BW, ch], [BW, BH - ch], [BW - ch, BH], [ch, BH], [0, BH - ch], [0, ch]], -L / 2, L / 2, COR.concreto, { t: 1, rug: 0.8 }, [quad(0.32, 1.86, 0.36, 2.34), quad(2.02, 2.38, 0.36, 2.34), quad(2.54, 4.08, 0.36, 2.34)]);
  for (const s of [-1, 1]) { const x = s * (L / 2 + 0.02); M.extr([[0.1, 0.1], [BW - 0.1, 0.1], [BW - 0.1, BH - 0.1], [0.1, BH - 0.1]], x - 0.05, x + 0.05, "#6F767D", { rug: 0.4 }, [[[0.24, 0.24], [0.24, BH - 0.24], [BW - 0.24, BH - 0.24], [BW - 0.24, 0.24]]]); if (o.junta && s < 0) M.extr([[0.12, 0.12], [BW - 0.12, 0.12], [BW - 0.12, BH - 0.12], [0.12, BH - 0.12]], x - 0.16, x - 0.04, COR.borracha, { rug: 0.7 }, [[[0.22, 0.22], [0.22, BH - 0.22], [BW - 0.22, BH - 0.22], [BW - 0.22, 0.22]]]); }
  M.em(); for (const s of [-1, 1]) for (const z of [-0.7, -3.7]) M.cil(s * (L / 2 - 0.9), BH + 0.12, z, 0.11, 0.09, 0.26, "#6F767D").cil(s * (L / 2 - 0.9), BH + 0.26, z, 0.17, 0.17, 0.06, "#6F767D"); for (let i = -1; i <= 1; i++) M.cx(i * L * 0.24, BH + 0.05, -2.2, 0.8, 0.12, 0.8, "#B7BBBE", { c: 0.03 }).cil(i * L * 0.24, BH + 0.14, -2.2, 0.25, 0.25, 0.08, "#6F767D");
  // lado: faixa de ferragem e marcas de forma
  for (let i = 1; i < 5; i++) M.cx(-L / 2 + (L * i) / 5, BH / 2, 0.005, 0.035, BH - 0.3, 0.02, "#A9ADB1", { c: 0 });
  return M.malha();
};
/** bloco cortado ao meio na frente: aparece a pista de dentro. luz = uniforme 0..1 das luminárias */
export const criaBlocoCorte = (L: number, o: { tanques?: boolean } = {}) => {
  const M = new Molde(), C = COR.concreto, K = "#DDDFE0"; const luz = { value: 0 };
  M.cx(0, 0.18, -BW / 2, L, 0.36, BW, C, { t: 1, c: 0.01, rug: 0.8 }).cx(0, BH - 0.23, -BW / 2, L, 0.46, BW, C, { t: 1, c: 0.01, rug: 0.8 }).cx(0, BH / 2, -BW + 0.16, L, BH - 0.8, 0.32, C, { t: 1, c: 0 }).cx(0, BH / 2, -1.94, L, BH - 0.8, 0.16, "#E3E5E5", { t: 1, c: 0 }).cx(0, BH / 2, -2.46, L, BH - 0.8, 0.16, C, { t: 1, c: 0 });
  M.cx(0, 0.18, 0.01, L, 0.35, 0.03, K, { c: 0, rug: 0.7 }).cx(0, BH - 0.23, 0.01, L, 0.45, 0.03, K, { c: 0, rug: 0.7 }); // faces cortadas
  M.cx(0, 0.375, -0.95, L, 0.03, 1.8, COR.asfalto, { t: 8, c: 0, rug: 0.95 }); for (let x = -L / 2 + 0.35; x < L / 2; x += 0.9) M.cx(x, 0.395, -0.95, 0.45, 0.012, 0.05, "#F1F1EA", { c: 0 }); M.cx(0, 0.46, -1.82, L, 0.18, 0.1, "#D8DADB", { c: 0.02 }).cx(0, 1.0, -1.85, L, 0.05, 0.02, "#6E97A8", { c: 0 });
  if (!o.tanques) for (let x = -L / 2 + 0.55; x < L / 2; x += 1.1) M.cx(x, BH - 0.49, -0.95, 0.7, 0.05, 0.16, "#FFF1CF", { c: 0, emi: 9 }).cx(x, 1.95, -1.84, 0.34, 0.08, 0.04, "#FFF1CF", { c: 0, emi: 5 });
  const mat = material({ unis: { uLuz: luz }, fd: "uniform float uLuz;", extra: "em*=uLuz;if(vO.z>-1.9&&vO.y>.36&&vO.y<2.35){float w=.5+.5*cos((vO.x)*5.712);em+=cor*vec3(1.0,.84,.58)*uLuz*(.55+.35*w)*(.65+.35*vO.y);}" });
  const m = comSombra(new THREE.Mesh(M.geo(), mat)); return { m, luz };
};
/** tampa provisória de aço que fecha a ponta (no plano yz, frente em +x) */
export const criaTampa = () => { const M = new Molde(), T = COR.tampa; M.cx(0, BH / 2, -BW / 2, 0.12, BH - 0.22, BW - 0.22, T, { c: 0.04, rug: 0.5 }); for (let i = 0; i < 6; i++) M.cx(0.11, BH / 2, -0.42 - i * 0.71, 0.13, BH - 0.4, 0.09, T, { c: 0.02, rug: 0.5 }); for (const y of [0.5, 1.4, 2.3]) M.cx(0.12, y, -BW / 2, 0.11, 0.1, BW - 0.4, "#A9511F", { c: 0.02 }); for (let i = 0; i < 8; i++) for (const y of [0.2, BH - 0.2]) M.cil(0.09, y, -0.25 - i * 0.557, 0.045, 0.045, 0.06, "#7C3F1E", { eixo: "x", s: 6 }); return M.malha(); };

/** contorno retangular (yz) de um vão, em barras: devolve pontos para tracejado */
export const contorno = (x: number, y0: number, y1: number, z0: number, z1: number): P3[] => [[x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0], [x, y0, z1]];

// ------------------------------------------------------------------ sinais
export const criaSeta = (cor: string, k = 1) => { const s = new THREE.Shape([[-0.16, 0], [-0.16, 0.95], [-0.42, 0.95], [0, 1.6], [0.42, 0.95], [0.16, 0.95], [0.16, 0]].map((q) => new THREE.Vector2(...(q as [number, number])))); const g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); g.translate(0, 0, -0.09); const M = new Molde().add(g, 0, 0, 0, lin(cor, k), { rug: 0.4 }); return { geo: M.geo(), mat: matSinal() }; };

export const criaRelogio = () => {
  const M = new Molde(); M.cil(0, 0, 0, 1.04, 1.04, 0.22, "#22303C", { eixo: "z", s: 48, rug: 0.3 }).cil(0, 0, 0.115, 0.88, 0.88, 0.02, "#F8F8F4", { eixo: "z", s: 48, rug: 0.7, emi: 0.12 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; M.cx(Math.sin(a) * 0.73, Math.cos(a) * 0.73, 0.135, i % 3 ? 0.045 : 0.075, i % 3 ? 0.12 : 0.19, 0.02, "#22303C", { c: 0, rot: [0, 0, -a] }); } M.cil(0, 1.12, 0, 0.11, 0.11, 0.24, "#22303C").cil(0, 0, 0.17, 0.08, 0.08, 0.06, "#22303C", { eixo: "z" });
  const P = (w: number, h: number, c: string) => new Molde().cx(0, h / 2 - 0.08, 0.16, w, h, 0.025, c, { c: 0.008 }).malha(); const h = P(0.12, 0.55, "#22303C"), m = P(0.08, 0.78, "#22303C"); const g = grupo(M.malha(), h, m); return { g, poe: (v: number) => { m.rotation.z = -v; h.rotation.z = -v / 12 - 0.8; } };
};

/** cota: barra com bicos e topes; prog 0..1 */
export const criaCota = (cor: string) => { const mat = matSinal(); const b = new THREE.Mesh(new Molde().cx(0.5, 0, 0, 1, 0.10, 0.10, lin(cor), { c: 0 }).geo(), mat), t0 = new THREE.Mesh(new Molde().cx(0, 0, 0, 0.12, 1.1, 0.12, lin(cor), { c: 0.02 }).geo(), mat), t1 = t0.clone(); const s = new THREE.ConeGeometry(0.24, 0.55, 14); const c0 = new THREE.Mesh(new Molde().add(s, 0.28, 0, 0, lin(cor), { rot: [0, 0, Math.PI / 2] }).geo(), mat), c1 = new THREE.Mesh(new Molde().add(s, -0.28, 0, 0, lin(cor), { rot: [0, 0, -Math.PI / 2] }).geo(), mat); const g = grupo(b, t0, t1, c0, c1); for (const o of g.children) o.frustumCulled = false; return { g, poe: (L: number, p: number) => { const l = Math.max(0.01, L * p); b.scale.x = l; t1.position.x = c1.position.x = l; const k = Math.min(1, p * 5); for (const o of [t0, t1, c0, c1]) o.scale.setScalar(Math.max(0.001, k)); } }; };

// ------------------------------------------------------------------ fundo, obra e proteção
export const criaDraga = () => {
  const M = new Molde(); M.cx(0, 0.25, 0, 7.6, 1.1, 3.4, "#38536A", { c: 0.12 }).cx(0, 0.83, 0, 7.4, 0.08, 3.2, "#7B6A5C", { c: 0, t: 7 }).cx(-2.4, 1.7, 0, 1.7, 1.7, 1.9, COR.branco, { t: 5, c: 0.06 }).cx(-2.4, 2.62, 0, 1.9, 0.12, 2.1, "#38536A").cil(-3.3, 2.2, -0.8, 0.16, 0.16, 2.2, "#4B525B");
  for (const x of [-3.4, 3.4]) for (const z of [-1.4, 1.4]) M.cil(x, 1.6, z, 0.13, 0.13, 3.2, COR.aco); M.cil(1.0, 1.05, 0, 0.75, 0.75, 0.4, "#3A4048", { s: 20 }).cx(0.7, 1.75, 0, 1.7, 1.0, 1.4, COR.amarelo, { c: 0.08 }).cx(1.15, 1.95, 0.5, 0.75, 0.7, 0.6, "#1B2B38", { c: 0.05, rug: 0.15 });
  treliça(M, [1.3, 1.9, 0], [4.3, 5.6, 0], 0.5, 0.25, 8, COR.amarelo, 0.055); M.barra([-0.1, 2.2, 0], [0, 4.2, 0], 0.07, COR.amarelo, { quad: true }).barra([0, 4.2, 0], [4.25, 5.6, 0], 0.025, "#2F353C").cil(4.3, 5.6, 0, 0.2, 0.2, 0.26, "#3A4048", { eixo: "z" });
  const meia = (s: number) => { const J = new Molde(); J.extr([[0, 0], [0.95, 0.05], [0.95, -0.45], [0.55, -0.95], [0, -1.15]], -0.85, 0.85, "#4F565E", { rug: 0.4 }); for (let i = 0; i < 5; i++) J.add(new THREE.ConeGeometry(0.09, 0.3, 6), 0.06, -1.22, -0.68 + i * 0.34, "#878E95", { rot: [Math.PI, 0, 0] }); const m = J.malha(DUPLO); m.scale.x = s; return m; };
  const a = meia(1), b = meia(-1), cab = new Molde().cx(0, 0.35, 0, 0.8, 0.5, 0.6, COR.amarelo, { c: 0.06 }).malha(); const cac = grupo(a, b, cab); return { barco: M.malha(), cac, ponta: [4.3, 5.6, 0] as P3, abre: (k: number) => { a.rotation.z = 0.75 * k; b.rotation.z = -0.75 * k; } };
};
export const criaTuneladora = () => {
  const M = new Molde(), B = "#E4E7E8"; M.cil(-1.6, 0, 0, 1.9, 1.9, 3.4, B, { eixo: "x", s: 40, rug: 0.4 }); for (let i = 0; i < 5; i++) M.cil(-0.3 - i * 0.72, 0, 0, 1.94, 1.94, 0.09, "#8C949B", { eixo: "x", s: 40, rug: 0.35 }); M.cil(-4.6, 0, 0, 1.45, 1.45, 2.8, "#8C949B", { eixo: "x", s: 28 }).cx(-6.6, -0.5, 0, 2.2, 1.0, 1.5, "#4B525B").cil(-1.6, 0, 0, 1.92, 1.92, 0.5, "#28506B", { eixo: "x", s: 40, rug: 0.4 });
  const D = new Molde(); D.cil(0.35, 0, 0, 1.96, 1.96, 0.55, "#4F565E", { eixo: "x", s: 40, rug: 0.4 }).cil(0.68, 0, 0, 1.96, 1.72, 0.16, "#6F767D", { eixo: "x", s: 40, rug: 0.35 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, c = Math.cos(a), s = Math.sin(a); D.cx(0.80, c * 0.92, s * 0.92, 0.14, 1.55, 0.30, i % 2 ? "#B9BFC4" : "#8C949B", { rot: [a, 0, 0], c: 0.03, rug: 0.35 }); for (const r of [0.55, 0.95, 1.35, 1.68]) D.cil(0.92, c * r, s * r, 0.13, 0.13, 0.1, "#2F353C", { rot: [a, 0, 0], s: 12 }); D.cx(0.78, Math.cos(a + 0.39) * 1.1, Math.sin(a + 0.39) * 1.1, 0.03, 0.9, 0.22, "#1C2126", { rot: [a + 0.39, 0, 0], c: 0 }); } D.cil(0.95, 0, 0, 0.32, 0.18, 0.3, "#8C949B", { eixo: "x", s: 18 });
  const disco = D.malha(DUPLO); return { g: grupo(M.malha(), disco), disco };
};
export const criaAncora = () => {
  const M = new Molde(), A = "#3C444C"; M.cx(0, 1.0, 0, 0.26, 2.2, 0.24, A, { c: 0.05, rug: 0.45 }).cx(0, 1.85, 0, 1.3, 0.16, 0.16, A).add(new THREE.TorusGeometry(0.26, 0.07, 10, 20), 0, 2.32, 0, A); const g = new THREE.TorusGeometry(1.15, 0.15, 10, 26, 2.1); g.rotateZ(Math.PI + (Math.PI - 2.1) / 2); M.add(g, 0, 1.0, 0, A, { rug: 0.45 }); for (const s of [-1, 1]) M.add(new THREE.ConeGeometry(0.3, 0.7, 4), s * 1.06, 0.62, 0, A, { rot: [0, 0, -s * 0.35], esc: [1, 1, 0.45] }); return M.malha();
};
export const criaConteiner = (cor = "#2F6EA3") => { const M = new Molde(); M.cx(0, 0, 0, 3.0, 1.25, 1.25, cor, { t: 6, c: 0.03, rug: 0.5 }); for (const x of [-1.48, 1.48]) for (const y of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) M.cx(x, y, z, 0.16, 0.14, 0.14, "#4B525B", { c: 0 }); M.cx(1.52, 0, 0, 0.03, 1.05, 0.05, "#DDE2E5", { c: 0 }).cx(1.53, 0, 0.3, 0.03, 1.0, 0.04, "#9BA1A6", { c: 0 }).cx(1.53, 0, -0.3, 0.03, 1.0, 0.04, "#9BA1A6", { c: 0 }); return M.malha(); };
export const criaGuincho = () => { const M = new Molde(); M.cx(0, 0.08, 0, 1.3, 0.16, 1.0, "#4B525B").cx(0, 0.5, 0.42, 0.7, 0.8, 0.12, "#28506B", { c: 0.05 }).cx(0, 0.5, -0.42, 0.7, 0.8, 0.12, "#28506B", { c: 0.05 }).cx(-0.6, 0.38, 0, 0.45, 0.45, 0.5, "#28506B", { c: 0.05 }); const T = new Molde(); T.cil(0, 0, 0, 0.27, 0.27, 0.72, "#8C949B", { eixo: "z", s: 18, rug: 0.35 }); for (const z of [-0.34, 0.34]) T.cil(0, 0, z, 0.42, 0.42, 0.05, "#B9BFC4", { eixo: "z", s: 22 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; T.cx(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.38, 0.09, 0.09, 0.03, "#2F353C", { c: 0 }); } for (let i = 0; i < 9; i++) T.add(new THREE.TorusGeometry(0.29, 0.032, 6, 18), 0, 0, -0.28 + i * 0.07, "#3A4048"); const t = T.malha(); t.position.y = 0.55; return { g: grupo(M.malha(), t), tambor: t }; };
/** macaco com pino de aço que desce de y = 0 */
export const criaMacaco = () => { const corpo = new Molde().cx(0, 0.10, 0, 0.95, 0.2, 0.95, "#6F767D").cil(0, -0.14, 0, 0.34, 0.34, 0.42, "#28506B", { s: 20, rug: 0.35 }).cil(0, -0.36, 0, 0.38, 0.38, 0.08, "#B9BFC4", { s: 20 }).malha(); const pino = new Molde().cil(0, -0.5, 0, 0.21, 0.21, 1.0, "#4A5058", { s: 18, rug: 0.25, met: 0.8 }).malha(); const sapata = new Molde().cil(0, 0, 0, 0.42, 0.36, 0.12, "#4A5058", { s: 18, rug: 0.35 }).malha(); const g = grupo(corpo, pino, sapata); return { g, poe: (l: number) => { const k = Math.max(0.02, l); pino.scale.y = k; sapata.position.y = -k; } }; };
/** pedra irregular */
export const geoPedra = (sem: number) => { const g = new THREE.IcosahedronGeometry(1, 1); const p = g.getAttribute("position"); const M = new Map<string, number>(); const R = rng(sem); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!M.has(k)) M.set(k, 0.74 + 0.42 * R()); const e = M.get(k)!; p.setXYZ(i, p.getX(i) * e, p.getY(i) * e * 0.82, p.getZ(i) * e); } g.computeVertexNormals(); return new Molde().add(g, 0, 0, 0, "#FFFFFF", { t: 9, rug: 0.95 }).geo(); };

export { Inst, PADRAO, gBarra, grupo, type OpPeca };
