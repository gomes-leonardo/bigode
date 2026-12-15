// Kit "bolha" (Short "Você estoura a bolha do pé?"): props 3D NOVOS, em METROS, estilizados e limpos (nada de sangue, pele
// arrancada ou pus nojento). O PÉ DE VIDRO cor de pêssego (uma malha só, lisa: campo de distância com união suave dos
// volumes do calcanhar, arco, planta, dedos e tornozelo, poligonizado uma vez por marching cubes) com a BOLHA no calcanhar
// (domo translúcido + líquido âmbar-claro com brilho interno), o CURATIVO menta que se desenha em volta dela, a mancha de
// pele e o ANEL CORAL de vermelhidão com borda macia (calotas que seguem a curva do calcanhar), o CORTE DA PELE em maquete
// (três camadas de vidro pêssego; a de cima se solta e sobe em DOMO com o líquido por baixo; murcha e enruga), o BLOCO DE
// SAPATO de couro liso, a AGULHA de aço, a PORTA de vidro estilizada (batente e folha, coral por dentro), os LADRILHOS de
// pele nova em quebra-cabeça, os ANÉIS menta de impacto, o COPO de álcool, o FILETE de líquido e o PISO azul-noite.
// Tudo é função fechada do quadro (nada guarda estado entre quadros); geometrias pesadas ficam em cache por chave.
import React from "react";
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { G, bola, c01, hash, mat, mix, mixCor, pinta } from "../banho/base";
import { Halo3D, acende, caixa, cil, matE } from "../sono/base";
import type { Vec3 } from "../Planeta3D";

export { G, bola, c01, hash, mat, mix, mixCor, pinta, Halo3D, acende, caixa, cil, matE };
export const PI = Math.PI;

// ---------- cores reservadas (nunca trocam de dono) ----------
export const CBo = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** o líquido da bolha (sempre) */ ambar: "#FFE2A8", ambarF: "#F2B85C", ambarL: "#FFF3D6",
  /** a pele */ pessego: "#F3C9A8", pessegoF: "#D9A07C", pessegoL: "#FBE0C9",
  /** pele nova */ rosa: "#F7A8B8", rosaF: "#E07D92", rosaL: "#FCD3DC",
  /** bactéria */ bact: "#B07A3A",
  /** atrito, perigo, infecção, dor */ coral: "#E0533F", coralL: "#F4A08F",
  /** só o pus */ pus: "#D8D26A", pusF: "#A9A23C",
  /** textos de apoio e palavra falada */ mant: "#FFD45C",
  /** proteção e dica */ menta: "#A8F0C6", mentaF: "#3FAF7E",
  couro: "#6B4630", couroF: "#4A2E1F", aco: "#C9D2DE", acoF: "#7E8A99", vidro: "#DCEBFF",
} as const;

// ---------- materiais ----------
/** vidro pêssego TRANSMISSIVO (poucos por quadro): o pé */
export const vidroPe = (k = "", cor: string = CBo.pessego) => mat(`boPe${k}${cor}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.55, thickness: 0.06, ior: 1.42, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, attenuationColor: new THREE.Color(CBo.pessegoF), attenuationDistance: 0.12, sheen: 0.6, sheenColor: new THREE.Color(CBo.pessegoL), sheenRoughness: 0.4, emissive: new THREE.Color(CBo.pessegoF), emissiveIntensity: 0.1 })) as THREE.MeshPhysicalMaterial;
/** vidro pêssego barato (transparente, sem transmissão): camadas da pele, teto */
export const vidroPeleT = (cor: string, op: number, k: string, emis = 0.1, lado: THREE.Side = THREE.DoubleSide) => mat(`boVp${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, side: lado, emissive: new THREE.Color(cor), emissiveIntensity: emis, sheen: 0.5, sheenColor: new THREE.Color("#FFF1E4") })) as THREE.MeshPhysicalMaterial;
/** o LÍQUIDO âmbar-claro: transmissão 0,6 e brilho interno (emissivo ajustável por quadro) */
export const liquidoM = (k: string, cor: string, brilho: number, transm = 0.6) => {
  const m = mat(`boLiq${k}`, () => new THREE.MeshPhysicalMaterial({ color: CBo.ambar, transmission: transm, thickness: 0.04, ior: 1.34, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, emissive: new THREE.Color(CBo.ambar), emissiveIntensity: 0.4, attenuationColor: new THREE.Color(CBo.ambarF), attenuationDistance: 0.5 })) as THREE.MeshPhysicalMaterial;
  m.color.set(cor); m.emissive.set(cor); m.emissiveIntensity = brilho; return m;
};
/** líquido sem transmissão (camada 3D transparente da frente): translúcido com brilho interno */
export const liquidoB = (k: string, cor: string, brilho: number) => { const m = mat(`boLiqB${k}`, () => new THREE.MeshPhysicalMaterial({ color: CBo.ambar, transparent: true, opacity: 0.88, roughness: 0.1, clearcoat: 1, emissive: new THREE.Color(CBo.ambar), emissiveIntensity: 0.5 })) as THREE.MeshPhysicalMaterial; m.color.set(cor); m.emissive.set(mixCor(CBo.ambarF, cor, 0.35)); m.emissiveIntensity = brilho; return m; };
/** luz (emissivo forte, ajustável por quadro): anéis, contornos, pulsos */
export const luz = (k: string, cor: string, i: number, op = 1) => acende(matE(`boL${k}`, cor, { transparent: op < 1, depthWrite: op >= 1, roughness: 0.3, clearcoat: 1 }), i, cor, cor, op);
export const acoM = () => mat("boAco", () => new THREE.MeshPhysicalMaterial({ color: CBo.aco, metalness: 0.85, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1 })) as THREE.MeshPhysicalMaterial;
export const couroM = () => mat("boCouro", () => new THREE.MeshPhysicalMaterial({ color: CBo.couro, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color("#B98A66") })) as THREE.MeshPhysicalMaterial;
const _Y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
export const quatDe = (d: Vec3) => { _d.set(...d); const L = _d.length() || 1; return new THREE.Quaternion().setFromUnitVectors(_Y, _d.multiplyScalar(1 / L)); };
export const norm = (v: Vec3): Vec3 => { const L = Math.hypot(...v) || 1; return [v[0] / L, v[1] / L, v[2] / L]; };
export const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** base ortonormal (u, v) perpendicular a n */
export const baseDe = (n: Vec3): [Vec3, Vec3] => { const a: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = norm(cross(a, n)); return [u, cross(n, u)]; };
/** textura de borda macia em v (calotas): 0 em v=0 e v=1 com rampas `fa` e `fb` (feather), 1 no meio */
export const texFaixa = (fa: number, fb: number) => pinta(`boFaixa${fa}_${fb}`, 8, 256, (g) => { const im = g.createImageData(8, 256); for (let y = 0; y < 256; y++) { const v = 1 - y / 255, a = Math.min(fa > 0 ? c01(v / fa) : 1, fb > 0 ? c01((1 - v) / fb) : 1), s = a * a * (3 - 2 * a); for (let x = 0; x < 8; x++) { const i = (y * 8 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * s); } } g.putImageData(im, 0, 0); }, { cor: false });

// =====================================================================================================================
// O PÉ DE VIDRO: campo de distância (união suave) → marching cubes uma vez → malha lisa só. Unidade local: o pé tem
// 0,25 de comprido (calcanhar em z≈0, dedos em +z, sola em y≈0, tornozelo subindo em y). `s` escala tudo.
// =====================================================================================================================
const smin = (a: number, b: number, k: number) => { const h = c01(0.5 + (0.5 * (b - a)) / k); return mix(b, a, h) - k * h * (1 - h); };
const elip = (p: Vec3, c: Vec3, r: Vec3) => { const q: Vec3 = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]], k0 = Math.hypot(...q), k1 = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]); return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
const capsula = (p: Vec3, a: Vec3, b: Vec3, r: number, sx = 1) => { const pa: Vec3 = [(p[0] - a[0]) / sx, p[1] - a[1], p[2] - a[2]], ba: Vec3 = [(b[0] - a[0]) / sx, b[1] - a[1], b[2] - a[2]], h = c01((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)); return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r; };
export const PE = { calc: [0, 0.046, 0.0] as Vec3, rCalc: [0.037, 0.044, 0.042] as Vec3, cx: 0.0, cy: 0.12, cz: 0.09, meia: 0.16 } as const;
/** distância (m, local) da superfície do pé */
export const sdfPe = (p: Vec3) => {
  let d = elip(p, PE.calc, PE.rCalc);
  d = smin(d, capsula(p, [0, 0.042, 0.03], [0.004, 0.034, 0.15], 0.031, 1.35), 0.025);
  d = smin(d, elip(p, [0.006, 0.03, 0.165], [0.05, 0.03, 0.04]), 0.02);
  [[-0.036, 0.205, 0.013], [-0.018, 0.212, 0.014], [0.0, 0.217, 0.015], [0.019, 0.214, 0.016], [0.039, 0.205, 0.019]].forEach(([x, z, r], i) => { d = smin(d, elip(p, [x, 0.022 + 0.002 * i, z], [r, r * 0.9, r * 1.15]), 0.012); });
  d = smin(d, capsula(p, [0, 0.075, 0.014], [0, 0.135, 0.006], 0.031, 1.1), 0.03); // só o tornozelo: a perna é a do Palito
  return d;
};
const normalPe = (p: Vec3): Vec3 => { const e = 0.0008; return norm([sdfPe([p[0] + e, p[1], p[2]]) - sdfPe([p[0] - e, p[1], p[2]]), sdfPe([p[0], p[1] + e, p[2]]) - sdfPe([p[0], p[1] - e, p[2]]), sdfPe([p[0], p[1], p[2] + e]) - sdfPe([p[0], p[1], p[2] - e])]); };
/** ponto da superfície do pé na direção `dir` a partir do centro do calcanhar, e a normal ali (local) */
export const noCalcanhar = (dir: Vec3) => { const d = norm(dir); let a = 0, b = 0.002; while (sdfPe(add(PE.calc, d, b)) < 0 && b < 0.3) { a = b; b += 0.002; } for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (sdfPe(add(PE.calc, d, m)) < 0) a = m; else b = m; } const p = add(PE.calc, d, (a + b) / 2); return { p, n: normalPe(p) }; };
const geoPe = () => G("boPeGeo", () => {
  const R = 72, mc = new MarchingCubes(R, new THREE.MeshBasicMaterial(), false, false, 400000);
  mc.isolation = 80;
  for (let k = 0; k < R; k++) for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
    const p: Vec3 = [PE.cx + ((2 * i) / (R - 1) - 1) * PE.meia, PE.cy + ((2 * j) / (R - 1) - 1) * PE.meia, PE.cz + ((2 * k) / (R - 1) - 1) * PE.meia];
    mc.field[i + j * R + k * R * R] = 80 - 6000 * Math.max(-0.02, Math.min(0.02, sdfPe(p)));
  }
  mc.update();
  const n = mc.geometry.drawRange.count, pos = mc.geometry.getAttribute("position") as THREE.BufferAttribute;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { out[3 * i] = PE.cx + pos.getX(i) * PE.meia; out[3 * i + 1] = PE.cy + pos.getY(i) * PE.meia; out[3 * i + 2] = PE.cz + pos.getZ(i) * PE.meia; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(out, 3));
  const nr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const q = normalPe([out[3 * i], out[3 * i + 1], out[3 * i + 2]]); nr[3 * i] = q[0]; nr[3 * i + 1] = q[1]; nr[3 * i + 2] = q[2]; }
  g.setAttribute("normal", new THREE.BufferAttribute(nr, 3));
  mc.geometry.dispose();
  return g;
});

// ---------- calota: faixa de uma esfera (centro c, raio r, eixo n) entre os ângulos a0 e a1, com borda macia ----------
const geoCalota = (a0: number, a1: number) => G(`boCal${a0.toFixed(3)}_${a1.toFixed(3)}`, () => new THREE.SphereGeometry(1, 72, 18, 0, 2 * PI, a0, Math.max(0.002, a1 - a0)));
export const Calota: React.FC<{ c: Vec3; r: number; n: Vec3; a0: number; a1: number; cor: string; op: number; k: string; fa?: number; fb?: number; emis?: number; ordem?: number }> = ({ c, r, n, a0, a1, cor, op, k, fa = 0.35, fb = 0.35, emis = 0.6, ordem = 3 }) => {
  if (op <= 0.003 || a1 - a0 < 0.003) return null;
  const q0 = (x: number) => Math.round(x * 400) / 400;
  const m = mat(`boCalM${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, alphaMap: texFaixa(fa, fb), transparent: true, depthWrite: false, roughness: 0.25, clearcoat: 1, emissive: new THREE.Color(cor), emissiveIntensity: emis, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })) as THREE.MeshPhysicalMaterial;
  m.opacity = op; m.color.set(cor); m.emissive.set(cor); m.emissiveIntensity = emis;
  return <mesh geometry={geoCalota(q0(a0), q0(a1))} position={c} quaternion={quatDe(n)} scale={r} material={m} renderOrder={ordem} />;
};

// ---------- a BOLHA (domo translúcido + líquido): centro da base `p`, normal `n`, raio da base R, altura H ----------
const geoDomo = () => G("boDomo", () => new THREE.SphereGeometry(1, 64, 32, 0, 2 * PI, 0, PI / 2));
export type BolhaEstado = {
  /** raio da base e altura do domo (m) */ R: number; H: number;
  /** 0 âmbar-claro … 1 turvo amarelo-esverdeado (pus) */ pus?: number; /** brilho interno 0–1,6 */ brilho?: number;
  /** murcha 0–1 (o domo afunda e enruga) */ murcha?: number; /** contorno menta no teto 0–1 */ menta?: number; /** brilho coral (dor) 0–1 */ dor?: number;
};
export const Bolha: React.FC<{ p: Vec3; n: Vec3; e: BolhaEstado; k: string; t?: number; barato?: boolean }> = ({ p, n, e, k, t = 0, barato = false }) => {
  if (e.R <= 0.0005) return null;
  const pus = c01(e.pus ?? 0), br = e.brilho ?? 1, mu = c01(e.murcha ?? 0), H = e.H * (1 - 0.7 * mu);
  const corL = mixCor(CBo.ambar, CBo.pus, pus), casca = mat(`boCasca${k}`, () => new THREE.MeshPhysicalMaterial({ color: "#FFF6EC", transmission: 0.9, thickness: 0.01, ior: 1.45, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.96, emissive: new THREE.Color(CBo.ambarL), emissiveIntensity: 0.05 })) as THREE.MeshPhysicalMaterial;
  casca.emissive.set(mixCor(CBo.ambarL, CBo.coralL, c01(e.dor ?? 0))); casca.emissiveIntensity = 0.05 + 0.35 * c01(e.dor ?? 0);
  const liq = barato ? liquidoB(k, corL, (0.28 + 0.22 * br) * (1 - 0.5 * pus)) : liquidoM(k, corL, (0.35 + 0.35 * br) * (1 - 0.45 * pus), mix(0.6, 0.0, pus));
  if (barato) { casca.transmission = 0; casca.opacity = 0.42; casca.depthWrite = false; }
  return (<group position={p} quaternion={quatDe(n)}>
    <mesh geometry={geoDomo()} scale={[e.R * (1 + 0.04 * mu), Math.max(0.0005, H), e.R * (1 - 0.06 * mu * Math.sin(t * 9))]} material={casca} renderOrder={2} />
    <mesh geometry={geoDomo()} scale={[e.R * 0.86, Math.max(0.0004, H * 0.8), e.R * 0.86]} position={[0, 0.0006, 0]} material={liq} renderOrder={1} />
    {br > 0.02 && pus < 0.95 ? <Halo3D p={[0, H * 0.45, 0]} r={e.R * (1.5 + 0.9 * br)} cor={CBo.ambar} a={0.28 * br * (1 - pus)} k={`boHB${k}`} /> : null}
    {/* reflexo pérola no alto do domo */}
    <mesh geometry={bola(16)} position={[-e.R * 0.3, H * 0.86, e.R * 0.25]} scale={[e.R * 0.16, Math.max(0.0003, H * 0.06), e.R * 0.09]} material={luz(`refl${k}`, "#FFFFFF", 1.2, 0.75)} renderOrder={4} />
    {(e.menta ?? 0) > 0.003 ? <mesh geometry={G("boAnelDomo", () => new THREE.TorusGeometry(1, 0.03, 10, 96))} rotation={[PI / 2, 0, 0]} position={[0, 0.002, 0]} scale={[e.R * 1.04, e.R * 1.04, e.R]} material={luz(`mentaB${k}`, CBo.menta, 1.2 * e.menta!, Math.min(1, 1.3 * e.menta!))} renderOrder={5} /> : null}
  </group>);
};

// ---------- o CURATIVO menta: contorno que se desenha (k 0–1) e a almofada translúcida ----------
const geoArcoCal = (a: number, q: number) => G(`boArcoC${a.toFixed(3)}_${q}`, () => { const pts: THREE.Vector3[] = []; const n = Math.max(2, q); for (let i = 0; i <= n; i++) { const f = (i / 120) * 2 * PI - PI / 2; pts.push(new THREE.Vector3(Math.sin(a) * Math.cos(f), Math.cos(a), Math.sin(a) * Math.sin(f))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.022, 10, false); });
export const Curativo: React.FC<{ c: Vec3; r: number; n: Vec3; ang: number; k: number; pad?: number; brilho?: number; kk: string }> = ({ c, r, n, ang, k, pad = 0, brilho = 1, kk }) => {
  if (k <= 0.003 && pad <= 0.003) return null;
  const q = Math.round(c01(k) * 120), f = (q / 120) * 2 * PI - PI / 2;
  const ponta: Vec3 = [Math.sin(ang) * Math.cos(f), Math.cos(ang), Math.sin(ang) * Math.sin(f)];
  return (<group position={c} quaternion={quatDe(n)} scale={r * 1.012}>
    {q >= 2 ? <mesh geometry={geoArcoCal(ang, q)} material={luz(`cur${kk}`, CBo.menta, 1.1 * brilho, 1)} renderOrder={6} /> : null}
    {q >= 2 && q < 120 ? <><mesh geometry={bola(14)} position={ponta} scale={0.045} material={luz(`curP${kk}`, "#E9FFF3", 1.5, 1)} renderOrder={7} /><Halo3D p={ponta} r={0.16} cor={CBo.menta} a={0.7 * brilho} k={`curH${kk}`} /></> : null}
  </group>);
};

// ---------- o pé inteiro ----------
export type PeEstado = {
  /** direção (local, a partir do centro do calcanhar) onde nasce a bolha */ dir?: Vec3; bolha?: BolhaEstado | null;
  /** curativo: desenho do contorno 0–1, almofada 0–1 */ cur?: number; pad?: number;
  /** vermelhidão coral: raio angular (rad) e intensidade; e a mancha macia de pele em volta */ anel?: { a: number; k: number } | null;
  /** selo menta (S07) 0–1 */ selo?: number; op?: number; t?: number;
};
/** a direção padrão da bolha: costas do calcanhar, um pouco para cima e para baixo */
export const DIR_BOLHA: Vec3 = [0.05, -0.18, -1];
/** onde fica a bolha (local) e os ângulos (rad) que a bolha de raio R ocupa no calcanhar */
export const ondeBolha = (dir: Vec3 = DIR_BOLHA) => { const s = noCalcanhar(dir), rc = Math.hypot(s.p[0] - PE.calc[0], s.p[1] - PE.calc[1], s.p[2] - PE.calc[2]); return { ...s, rc }; };
export const PeVidro: React.FC<{ p: Vec3; rot?: Vec3; s?: number; e?: PeEstado; k: string; mat2?: THREE.Material; barato?: boolean }> = ({ p, rot = [0, 0, 0], s = 1, e = {}, k, mat2, barato = false }) => {
  if (s <= 0.002) return null;
  const ob = ondeBolha(e.dir), c = PE.calc, t = e.t ?? 0, nC = norm([ob.p[0] - c[0], ob.p[1] - c[1], ob.p[2] - c[2]]);
  const R = e.bolha?.R ?? 0, aB = Math.asin(Math.min(0.95, R / ob.rc));
  return (<group position={p} rotation={rot} scale={s}>
    <mesh geometry={geoPe()} material={mat2 ?? vidroPe(k)} castShadow receiveShadow renderOrder={0} />
    {e.bolha ? <Bolha p={add(ob.p, ob.n, -0.0015)} n={ob.n} e={e.bolha} k={k} t={t} barato={barato} /> : null}
    {e.anel && e.anel.k > 0.003 ? <>
      <Calota c={c} r={ob.rc + 0.0016} n={nC} a0={aB * 0.85} a1={aB * 0.85 + e.anel.a} cor={CBo.coral} op={0.62 * e.anel.k} k={`anel${k}`} fa={0.45} fb={0.55} emis={0.55} />
      <Calota c={c} r={ob.rc + 0.0019} n={nC} a0={aB * 0.9} a1={aB * 0.9 + e.anel.a * 0.45} cor={CBo.coralL} op={0.35 * e.anel.k} k={`anelI${k}`} fa={0.3} fb={0.6} emis={0.5} />
    </> : null}
    {(e.pad ?? 0) > 0.003 ? <Calota c={c} r={ob.rc + 0.0012} n={nC} a0={0} a1={aB * 1.75} cor={CBo.menta} op={0.22 * e.pad!} k={`pad${k}`} fa={0} fb={0.3} emis={0.35} /> : null}
    {(e.cur ?? 0) > 0.003 ? <Curativo c={c} r={ob.rc + 0.002} n={nC} ang={aB * 1.6} k={e.cur!} kk={k} /> : null}
    {(e.selo ?? 0) > 0.003 ? <Curativo c={c} r={ob.rc + 0.0022} n={nC} ang={aB * 1.45} k={1} brilho={e.selo} kk={`selo${k}`} /> : null}
  </group>);
};
/** ponto do pé (local → mundo) dado p, rot (Euler XYZ) e s */
export const peMundo = (pl: Vec3, p: Vec3, rot: Vec3, s: number): Vec3 => { const v = new THREE.Vector3(...pl).multiplyScalar(s).applyEuler(new THREE.Euler(...rot)); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; };
export const dirMundo = (dl: Vec3, rot: Vec3): Vec3 => { const v = new THREE.Vector3(...dl).applyEuler(new THREE.Euler(...rot)); return [v.x, v.y, v.z]; };

// =====================================================================================================================
// A AGULHA DE AÇO: ponta em `p`, corpo ao longo de `dir` (da ponta para o olho), comprimento L, raio r; brilho menta 0–1
// =====================================================================================================================
export const Agulha: React.FC<{ p: Vec3; dir: Vec3; L: number; r: number; menta?: number; s?: number; k: string }> = ({ p, dir, L, r, menta = 0, s = 1, k }) => {
  if (s <= 0.002) return null;
  const Ls = L * s, ponta = r * 9;
  return (<group position={p} quaternion={quatDe(dir)}>
    <mesh geometry={G("boAgPonta", () => new THREE.ConeGeometry(1, 1, 24, 1, false))} rotation={[PI, 0, 0]} position={[0, ponta / 2, 0]} scale={[r, ponta, r]} material={acoM()} />
    <mesh geometry={cil(1, 1, 1, 24)} position={[0, ponta + (Ls - ponta) / 2, 0]} scale={[r, Ls - ponta, r]} material={acoM()} />
    <mesh geometry={G("boAgOlho", () => new THREE.TorusGeometry(1, 0.28, 10, 28))} position={[0, Ls + r * 1.6, 0]} scale={[r * 1.1, r * 2.2, r * 1.1]} rotation={[0, PI / 2, 0]} material={acoM()} />
    {/* fio de luz no corpo (reflexo) */}
    <mesh geometry={cil(1, 1, 1, 8)} position={[r * 0.55, ponta + (Ls - ponta) / 2, r * 0.55]} scale={[r * 0.18, (Ls - ponta) * 0.9, r * 0.18]} material={luz("agRefl", "#FFFFFF", 1.4, 0.8)} />
    {menta > 0.003 ? <>
      <mesh geometry={cil(1, 1, 1, 16)} position={[0, (Ls * 0.92) / 2, 0]} scale={[r * 1.9, Ls * 0.92, r * 1.9]} material={luz(`agM${k}`, CBo.menta, 1.1 * menta, 0.45 * menta)} renderOrder={6} />
      <Halo3D p={[0, ponta, 0]} r={r * 16 * menta} cor={CBo.menta} a={0.75 * menta} k={`agH${k}`} />
    </> : null}
  </group>);
};

// =====================================================================================================================
// O CORTE DA PELE EM MAQUETE: três camadas de vidro pêssego empilhadas (y = 0 é o topo da 2ª camada); a frente (z = 0) é
// o corte. A CAMADA DE CIMA (fina, `ep`) é uma grade que se solta e sobe em DOMO (raio R, altura H) em volta de x = xc;
// o LÍQUIDO enche o vão por baixo. Murcha = o domo baixa e enruga. Tudo recalculado no quadro (sem estado).
// =====================================================================================================================
export const CORTE = { w: 3.2, d: 1.5, ep: 0.075, y2: -0.32, y3: -0.85, R: 0.62, Hmax: 0.42 } as const;
export type CorteEstado = {
  /** vão inicial (m) e raio do vão */ vao: number; /** altura do domo (m) */ H: number; R?: number;
  /** enchimento do líquido 0–1 e cor (0 âmbar … 1 pus) */ liq: number; pus?: number; brilho?: number;
  /** murcha 0–1, rugas 0–1 */ murcha?: number; t?: number;
  /** contorno menta no teto 0–1 */ menta?: number; /** tinta coral no topo (atrito) 0–1 */ coral?: number;
  /** cor do líquido no furo: filete */ semFrente?: boolean;
};
/** perfil do domo em r (0 no centro, 1 na borda): sobe liso e encosta sem quina */
export const perfilDomo = (s: number) => (s >= 1 ? 0 : Math.pow(1 - s * s, 0.62) * (0.35 + 0.65 * (1 - Math.pow(s, 6))) / 1);
/** altura da parte de baixo da camada de cima no ponto (x, z) */
export const yTeto = (x: number, z: number, e: CorteEstado) => {
  const R = e.R ?? CORTE.R, r = Math.hypot(x, z), s = r / R, mu = c01(e.murcha ?? 0);
  const vao = e.vao * Math.max(0, 1 - Math.pow(s / 1.05, 4)) ** 1.5;
  const rug = mu * 0.025 * Math.sin(r * 34 + (e.t ?? 0) * 2) * perfilDomo(Math.min(1, s));
  return vao + e.H * (1 - 0.72 * mu) * perfilDomo(Math.min(1, s)) + rug;
};
const NX = 110, NZ = 54;
export const CamadaCima: React.FC<{ e: CorteEstado; k: string }> = ({ e, k }) => {
  const ref = React.useRef<THREE.Mesh>(null);
  const g = React.useMemo(() => {
    const W = NX + 1, D = NZ + 1, nTop = W * D, nFr = W * 2, nSide = D * 2 * 2;
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((2 * nTop + nFr + nSide) * 3), 3));
    const idx: number[] = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * W + i, b = a + W; idx.push(a, b, a + 1, b, b + 1, a + 1); const a2 = nTop + a, b2 = nTop + b; idx.push(a2, a2 + 1, b2, b2, a2 + 1, b2 + 1); }
    const f0 = 2 * nTop; for (let i = 0; i < NX; i++) { const a = f0 + i, b = f0 + W + i; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const s0 = f0 + nFr; for (let sd = 0; sd < 2; sd++) for (let j = 0; j < NZ; j++) { const a = s0 + sd * 2 * D + j, b = a + D; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    geo.setIndex(idx); return geo;
  }, []);
  React.useEffect(() => () => g.dispose(), [g]);
  React.useLayoutEffect(() => {
    const P = g.getAttribute("position") as THREE.BufferAttribute, W = NX + 1, D = NZ + 1, nTop = W * D, ep = CORTE.ep;
    const X = (i: number) => (i / NX - 0.5) * CORTE.w, Z = (j: number) => -CORTE.d + (j / NZ) * CORTE.d;
    for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const x = X(i), z = Z(j), yb = yTeto(x, z, e); P.setXYZ(j * W + i, x, yb + ep, z); P.setXYZ(nTop + j * W + i, x, yb, z); }
    const f0 = 2 * nTop; for (let i = 0; i < W; i++) { const x = X(i), yb = yTeto(x, 0, e); P.setXYZ(f0 + i, x, yb + ep, 0); P.setXYZ(f0 + W + i, x, yb, 0); }
    const s0 = f0 + 2 * W; for (let sd = 0; sd < 2; sd++) { const x = sd ? CORTE.w / 2 : -CORTE.w / 2; for (let j = 0; j < D; j++) { const z = Z(j), yb = yTeto(x, z, e); P.setXYZ(s0 + sd * 2 * D + j, x, yb + ep, z); P.setXYZ(s0 + sd * 2 * D + D + j, x, yb, z); } }
    P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  });
  const m = vidroPeleT(CBo.pessegoL, 0.72, `cima${k}`, 0.12);
  m.emissive.set(mixCor(CBo.pessegoL, CBo.coralL, c01(e.coral ?? 0))); m.emissiveIntensity = 0.12 + 0.3 * c01(e.coral ?? 0);
  return <mesh ref={ref} geometry={g} material={m} renderOrder={3} castShadow />;
};
/** o líquido do vão: superfície de cima (grade polar) + face do corte em z = 0 */
const NR = 40, NA = 48;
export const LiquidoVao: React.FC<{ e: CorteEstado; k: string }> = ({ e, k }) => {
  const g = React.useMemo(() => {
    const geo = new THREE.BufferGeometry(), n = (NR + 1) * (NA + 1) + (NR + 1) * 4;
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const idx: number[] = [], W = NA + 1;
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * W + i, b = a + W; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const f0 = (NR + 1) * W, NF = 2 * NR + 2; for (let i = 0; i < NF - 1; i++) { const a = f0 + i, b = f0 + NF + i; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    geo.setIndex(idx); return geo;
  }, []);
  React.useEffect(() => () => g.dispose(), [g]);
  const liq = c01(e.liq), R = (e.R ?? CORTE.R) * 1.02;
  React.useLayoutEffect(() => {
    const P = g.getAttribute("position") as THREE.BufferAttribute, W = NA + 1;
    const y = (x: number, z: number) => Math.max(0.001, (yTeto(x, z, e) - 0.004) * liq);
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const r = (j / NR) * R, a = -PI + (i / NA) * PI, x = r * Math.cos(a), z = r * Math.sin(a); P.setXYZ(j * W + i, x, y(x, z), z); }
    const f0 = (NR + 1) * W, NF = 2 * NR + 2; for (let i = 0; i < NF; i++) { const x = -R + (i / (NF - 1)) * 2 * R; P.setXYZ(f0 + i, x, y(x, 0), 0.0005); P.setXYZ(f0 + NF + i, x, 0.0008, 0.0005); }
    P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  });
  if (liq <= 0.002) return null;
  const m = liquidoM(`vao${k}`, mixCor(CBo.ambar, CBo.pus, c01(e.pus ?? 0)), 0.45 + 0.35 * (e.brilho ?? 1), 0.6);
  m.side = THREE.DoubleSide;
  return <mesh geometry={g} material={m} renderOrder={2} />;
};
/** as duas camadas de baixo (grossas) e o "chão" do vão */
export const CamadasBaixo: React.FC<{ k?: string; rosa?: number }> = ({ k = "", rosa = 0 }) => (<group>
  <mesh geometry={caixa(CORTE.w, -CORTE.y2, CORTE.d, 0.02, 2)} position={[0, CORTE.y2 / 2, -CORTE.d / 2]} material={vidroPeleT(mixCor(CBo.pessego, CBo.rosaL, rosa), 0.88, `c2${k}`, 0.1, THREE.FrontSide)} receiveShadow />
  <mesh geometry={caixa(CORTE.w, CORTE.y2 - CORTE.y3, CORTE.d, 0.02, 2)} position={[0, (CORTE.y2 + CORTE.y3) / 2, -CORTE.d / 2]} material={vidroPeleT(CBo.pessegoF, 0.92, `c3${k}`, 0.08, THREE.FrontSide)} receiveShadow />
  {/* linhas de junção entre as camadas, na frente do corte */}
  <mesh geometry={caixa(CORTE.w, 0.008, 0.008, 0.3, 2)} position={[0, CORTE.y2, 0.002]} material={luz("junta", "#FFF0E2", 0.4, 0.6)} />
</group>);
export const CortePele: React.FC<{ e: CorteEstado; k: string; p?: Vec3; s?: number }> = ({ e, k, p = [0, 0, 0], s = 1 }) => (<group position={p} scale={s}>
  <CamadasBaixo k={k} />
  <LiquidoVao e={e} k={k} />
  <CamadaCima e={e} k={k} />
  {(e.menta ?? 0) > 0.003 ? <TetoMenta e={e} k={k} /> : null}
</group>);
/** contorno menta do teto no corte (perfil de cima do domo na frente) */
export const TetoMenta: React.FC<{ e: CorteEstado; k: string }> = ({ e, k }) => {
  const R = (e.R ?? CORTE.R) * 1.25, pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) { const x = -R + (i / 60) * 2 * R; pts.push(new THREE.Vector3(x, yTeto(x, 0, e) + CORTE.ep + 0.012, 0.012)); }
  const key = `boTM${k}_${Math.round(yTeto(0, 0, e) * 400)}`;
  const g = G(key, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.014, 8, false));
  return <mesh geometry={g} material={luz(`tm${k}`, CBo.menta, 1.2 * e.menta!, Math.min(1, e.menta! * 1.3))} renderOrder={6} />;
};

// ---------- o bloco de sapato de couro liso (sem marca) ----------
export const BlocoSapato: React.FC<{ p: Vec3; s?: number; rot?: Vec3 }> = ({ p, s = 1, rot = [0, 0, 0] }) => (s <= 0.002 ? null : <group position={p} scale={s} rotation={rot}>
  <mesh geometry={caixa(1.1, 0.32, 1.0, 0.28, 5)} position={[0, 0.16, 0]} material={couroM()} castShadow />
  <mesh geometry={caixa(1.12, 0.06, 1.02, 0.4, 3)} position={[0, 0.03, 0]} material={mat("boSola", () => new THREE.MeshPhysicalMaterial({ color: CBo.couroF, roughness: 0.6 }))} castShadow />
  {/* costura lisa (traço claro) */}
  <mesh geometry={caixa(1.0, 0.012, 0.012, 0.3, 2)} position={[0, 0.26, 0.5]} material={luz("costura", "#D9B48C", 0.25, 1)} />
</group>);

// ---------- anel menta de impacto (no ponto `p`, plano perpendicular a `n`), k 0→1 = abre e apaga ----------
export const AnelImpacto: React.FC<{ p: Vec3; n: Vec3; k: number; R: number; kk: string; cor?: string }> = ({ p, n, k, R, kk, cor = CBo.menta }) => {
  if (k <= 0.002 || k >= 0.998) return null;
  const e = 1 - (1 - k) ** 3, op = Math.sin(PI * Math.min(1, k * 1.15)) ** 0.8;
  return (<group position={p} quaternion={quatDe(n)}>
    <mesh geometry={G("boAnelI", () => new THREE.TorusGeometry(1, 0.06, 10, 72))} rotation={[PI / 2, 0, 0]} scale={R * (0.25 + 0.75 * e)} material={luz(`ai${kk}`, cor, 1.3, op)} renderOrder={8} />
    <mesh geometry={G("boAnelI2", () => new THREE.TorusGeometry(1, 0.035, 8, 72))} rotation={[PI / 2, 0, 0]} scale={R * (0.1 + 0.5 * e)} material={luz(`ai2${kk}`, cor, 1.1, op * 0.7)} renderOrder={8} />
    <Halo3D p={[0, 0, 0]} r={R * 1.4 * (0.4 + 0.6 * e)} cor={cor} a={0.6 * op} k={`aiH${kk}`} />
  </group>);
};

// ---------- a PORTA de vidro estilizada (batente + folha que gira na dobradiça da esquerda); coral por dentro ----------
export const Porta: React.FC<{ p: Vec3; n: Vec3; w: number; h: number; abre: number; s?: number; brilho?: number }> = ({ p, n, w, h, abre, s = 1, brilho = 1 }) => {
  if (s <= 0.002) return null;
  const e = 0.08 * w, vidroP = mat("boPortaV", () => new THREE.MeshPhysicalMaterial({ color: "#E8F2FF", transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, emissive: new THREE.Color("#CFE2FF"), emissiveIntensity: 0.2, depthWrite: false })) as THREE.MeshPhysicalMaterial;
  const bat = mat("boPortaB", () => new THREE.MeshPhysicalMaterial({ color: "#F2F7FF", roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.9, emissive: new THREE.Color("#DCE9FF"), emissiveIntensity: 0.25 })) as THREE.MeshPhysicalMaterial;
  return (<group position={p} quaternion={quatDe(n)} scale={s}>
    <group rotation={[-PI / 2, 0, 0]}>
      {/* coral por dentro: o vão aberto, com borda macia */}
      <mesh geometry={G("boPortaVao", () => new THREE.PlaneGeometry(1, 1))} position={[0, 0, -0.004]} scale={[w * 0.98, h * 0.98, 1]} material={(() => { const m = mat("boPortaC", () => new THREE.MeshBasicMaterial({ color: CBo.coral, transparent: true, alphaMap: texFaixa(0.12, 0.12), depthWrite: false, toneMapped: false })) as THREE.MeshBasicMaterial; m.opacity = c01(abre * 1.6) * brilho; return m; })()} renderOrder={4} />
      <Halo3D p={[0, 0, -0.01]} r={Math.max(w, h) * 0.9 * c01(abre * 1.4)} cor={CBo.coral} a={0.55 * c01(abre * 1.5) * brilho} k="boPortaH" />
      {/* batente */}
      <mesh geometry={caixa(1, 1, 1, 0.3, 2)} position={[-w / 2 - e / 2, 0, 0]} scale={[e, h + 2 * e, e]} material={bat} />
      <mesh geometry={caixa(1, 1, 1, 0.3, 2)} position={[w / 2 + e / 2, 0, 0]} scale={[e, h + 2 * e, e]} material={bat} />
      <mesh geometry={caixa(1, 1, 1, 0.3, 2)} position={[0, h / 2 + e / 2, 0]} scale={[w + 2 * e, e, e]} material={bat} />
      <mesh geometry={caixa(1, 1, 1, 0.3, 2)} position={[0, -h / 2 - e / 2, 0]} scale={[w + 2 * e, e, e]} material={bat} />
      {/* folha: gira na dobradiça da esquerda para fora */}
      <group position={[-w / 2, 0, 0]} rotation={[0, -1.75 * c01(abre), 0]}>
        <mesh geometry={caixa(1, 1, 1, 0.12, 2)} position={[w / 2, 0, 0.01]} scale={[w * 0.98, h * 0.98, e * 0.45]} material={vidroP} renderOrder={5} />
        <mesh geometry={bola(12)} position={[w * 0.86, 0, 0.04]} scale={e * 0.45} material={bat} />
      </group>
    </group>
  </group>);
};

// ---------- ladrilhos de pele nova (rosa) com encaixe de quebra-cabeça ----------
export const Ladrilho: React.FC<{ p: Vec3; L: number; k: number; rot?: number; brilho?: number; kk: string; enc?: [number, number, number, number] }> = ({ p, L, k, rot = 0, brilho = 0, kk, enc = [1, 1, -1, -1] }) => {
  if (k <= 0.003) return null;
  const e = c01(k), m = mat(`boLad${kk}`, () => new THREE.MeshPhysicalMaterial({ color: CBo.rosa, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.94, emissive: new THREE.Color(CBo.rosa), emissiveIntensity: 0.15, sheen: 0.6, sheenColor: new THREE.Color(CBo.rosaL) })) as THREE.MeshPhysicalMaterial;
  m.emissiveIntensity = 0.12 + 0.5 * brilho;
  const h = 0.22 * L;
  // as 4 abas: +1 sai (bolinha), −1 entra (o vão fica sugerido por uma bolinha mais escura afundada)
  const abas: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  return (<group position={p} rotation={[0, rot, 0]} scale={[e, e, e]}>
    <mesh geometry={caixa(1, 1, 1, 0.22, 3)} scale={[L * 0.92, h, L * 0.92]} position={[0, h / 2, 0]} material={m} castShadow receiveShadow />
    {abas.map(([ax, az], i) => enc[i] > 0 ? <mesh key={i} geometry={cil(1, 1, 1, 24)} position={[ax * L * 0.5, h / 2, az * L * 0.5]} scale={[L * 0.17, h * 0.98, L * 0.17]} material={m} /> : <mesh key={i} geometry={cil(1, 1, 1, 24)} position={[ax * L * 0.4, h * 0.99, az * L * 0.4]} scale={[L * 0.13, 0.002, L * 0.13]} material={mat("boLadV", () => new THREE.MeshPhysicalMaterial({ color: CBo.rosaF, roughness: 0.4 }))} />)}
  </group>);
};

// ---------- o COPO de álcool (vidro transparente, líquido transparente) ----------
export const CopoAlcool: React.FC<{ p: Vec3; r: number; h: number; s?: number; onda?: number; nivel?: number }> = ({ p, r, h, s = 1, onda = 0, nivel = 0.62 }) => (s <= 0.002 ? null : <group position={p} scale={s}>
  <mesh geometry={G("boCopo", () => new THREE.CylinderGeometry(1, 0.88, 1, 64, 1, true))} position={[0, h / 2, 0]} scale={[r, h, r]} material={mat("boCopoM", () => new THREE.MeshPhysicalMaterial({ color: "#DCEBFF", transparent: true, opacity: 0.22, depthWrite: false, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide }))} />
  <mesh geometry={cil(0.88, 0.88, 1, 64)} position={[0, 0.02 * h, 0]} scale={[r, 0.04 * h, r]} material={mat("boCopoF", () => new THREE.MeshPhysicalMaterial({ color: "#DCEBFF", transparent: true, opacity: 0.4, roughness: 0.05, clearcoat: 1 }))} />
  <mesh geometry={G("boCopoL", () => new THREE.CylinderGeometry(0.97, 0.88, 1, 64, 1, false))} position={[0, (h * nivel) / 2 + 0.03 * h, 0]} scale={[r * 0.97, h * nivel, r * 0.97]} material={mat("boAlc", () => new THREE.MeshPhysicalMaterial({ color: "#9CC8F2", roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.38, depthWrite: false, emissive: new THREE.Color("#7FB2E6"), emissiveIntensity: 0.12 }))} />
  {/* onda na superfície do álcool */}
  {onda > 0.003 ? <mesh geometry={G("boOnda", () => new THREE.TorusGeometry(1, 0.02, 8, 64))} rotation={[PI / 2, 0, 0]} position={[0, h * nivel + 0.035 * h, 0]} scale={r * (0.2 + 0.7 * onda)} material={luz("ondaAlc", "#FFFFFF", 0.8, 0.6 * (1 - onda))} /> : null}
  <mesh geometry={G("boCopoBorda", () => new THREE.TorusGeometry(1, 0.012, 8, 64))} rotation={[PI / 2, 0, 0]} position={[0, h, 0]} scale={r} material={luz("copoBorda", "#FFFFFF", 0.5, 0.85)} />
</group>);

// ---------- filete de líquido (gotinhas encadeadas ao longo de um caminho), cresce com k ----------
export const Filete: React.FC<{ pts: Vec3[]; k: number; r: number; kk: string; cor?: string; t?: number }> = ({ pts, k, r, kk, cor = CBo.ambar, t = 0 }) => {
  if (k <= 0.003) return null;
  const q = Math.max(2, Math.round(c01(k) * 40));
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const g = G(`boFil${kk}_${q}`, () => { const sp = c.getSpacedPoints(80).slice(0, Math.max(2, Math.round((q / 40) * 80) + 1)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), sp.length * 2, r, 10, false); });
  const pf = c.getPointAt(Math.min(1, q / 40));
  const m = liquidoM(`fil${kk}`, cor, 0.7, 0.5);
  return (<group>
    <mesh geometry={g} material={m} renderOrder={6} />
    <mesh geometry={bola(14)} position={[pf.x, pf.y, pf.z]} scale={r * (1.6 + 0.15 * Math.sin(t * 12))} material={m} renderOrder={6} />
  </group>);
};

// ---------- o PISO azul-noite liso (reflexo fosco) ----------
export const PisoNoite: React.FC<{ y?: number; r?: number; c?: Vec3 }> = ({ y = 0, r = 6, c = [0, 0, 0] }) => (<group>
  <mesh geometry={G("boPiso", () => new THREE.CircleGeometry(1, 96))} rotation={[-PI / 2, 0, 0]} position={[c[0], y, c[2]]} scale={r} material={mat("boPisoM", () => new THREE.MeshPhysicalMaterial({ color: "#16224A", roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2, metalness: 0.05 }))} receiveShadow />
  <mesh geometry={G("boPisoAnel", () => new THREE.RingGeometry(0.98, 1, 128))} rotation={[-PI / 2, 0, 0]} position={[c[0], y + 0.001, c[2]]} scale={r * 0.35} material={luz("pisoAnel", "#2B3C74", 0.25, 0.5)} />
</group>);
