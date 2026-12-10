// DEDO E UNHA (kit unha): ponta de dedo em 3D (cápsula de pele creme #F3E6CF, rugosidade 0,55) com a UNHA marfim-rosada
// #F5D9C9 de verdade (casca curva com espessura, borda livre roída/torta/em V, ondas em relevo), dobra da cutícula
// (incha e fica coral), vermelhidão por cor de vértice (sem decalque: nada de z-fighting), rachadura branca na unha e
// rachadinhas coral na pele que CRESCEM (tubos com drawRange), lasca (pedaço da casca), bolha de pus, curativo e
// camada de esmalte ocre. Eixo do dedo = +Y (a ponta em y = 0), dorso (unha) = +Z, unidades em metros.
import React from "react";
import * as THREE from "three";
import { G, c01, mat, mix, mixCor } from "../banho/base";
import type { Vec3 } from "../Planeta3D";
import { CU } from "./base";

export const DEDO_R = 0.009;
const r = DEDO_R, TH_M = 0.95, ESP = 0.00065;
export type UnhaP = { livre?: number; roida?: number; v?: number; vC?: number; torta?: number; ondas?: number; abre?: number };
const UNHA0: Required<UnhaP> = { livre: 0.3, roida: 0, v: 0, vC: 0.2, torta: 0, ondas: 0, abre: 0 };
/** base da unha (y) e topo da borda livre no ângulo θ */
export const Y_BASE = -2.25 * r;
export const yTopo = (q: Required<UnhaP>, th: number) => {
  const u = th / TH_M, jag = 0.5 + 0.28 * Math.sin(th * 11 + 0.7) + 0.22 * Math.sin(th * 23.3 + 2.1);
  return -0.42 * r + q.livre * r - q.roida * 0.16 * r * jag + q.torta * 0.26 * r * u - q.torta * 0.1 * r * u * u - q.v * 0.42 * r * Math.max(0, 1 - Math.abs(th - q.vC) / 0.32);
};
/** raio da casca da unha (sobe um pouco na borda livre: o vão onde moram os micróbios) e o relevo das ondas */
const raioUnha = (q: Required<UnhaP>, th: number, y: number) => r * 1.035 + q.abre * 0.13 * r * c01((y + 0.9 * r) / (0.9 * r)) ** 2 + q.ondas * 0.00032 * (0.75 * Math.sin((y / r) * 10.5) + 0.25 * Math.sin(th * 9 + 1));
/** a casca da unha (superfície de fora + de dentro + borda) entre θ0..θ1 e da base até o topo (ou da fração v0 à v1) */
export const geoUnha = (q0: UnhaP = {}, faixa?: { th0: number; th1: number; v0: number; v1: number }) => {
  const q = { ...UNHA0, ...q0 }, R = (x: number, s: number) => Math.round(x / s) * s;
  const k = `unha${R(q.livre, 0.01)}_${R(q.roida, 0.05)}_${R(q.v, 0.05)}_${R(q.vC, 0.05)}_${R(q.torta, 0.05)}_${R(q.ondas, 0.04)}_${R(q.abre, 0.05)}_${faixa ? Object.values(faixa).map((x) => x.toFixed(3)).join("_") : ""}`;
  return G(k, () => {
    const nT = faixa ? 10 : 30, nV = faixa ? 8 : 28, th0 = faixa?.th0 ?? -TH_M, th1 = faixa?.th1 ?? TH_M, P: number[] = [], C: number[] = [], I: number[] = [];
    const lun = new THREE.Color(CU.unhaL), base = new THREE.Color(CU.unha), livre = new THREE.Color("#FBF0E7"), cc = new THREE.Color();
    const ponto = (i: number, j: number, dentro: boolean) => {
      const th = mix(th0, th1, i / nT), yt = yTopo(q, th), vv = faixa ? mix(faixa.v0, faixa.v1, j / nV) : j / nV, y = mix(Y_BASE, yt, vv), rr = raioUnha(q, th, y) - (dentro ? ESP : 0);
      P.push(rr * Math.sin(th), y, rr * Math.cos(th));
      const lu = c01(1 - (y - Y_BASE) / (0.55 * r)) * c01(1 - Math.abs(th) / 0.75), fl = c01((y + 0.55 * r) / (0.25 * r));
      cc.copy(base).lerp(lun, 0.7 * lu).lerp(livre, 0.8 * fl); if (dentro) cc.multiplyScalar(0.92); C.push(cc.r, cc.g, cc.b);
    };
    for (const dentro of [false, true]) for (let j = 0; j <= nV; j++) for (let i = 0; i <= nT; i++) ponto(i, j, dentro);
    const id = (i: number, j: number, d: number) => d * (nT + 1) * (nV + 1) + j * (nT + 1) + i;
    for (let j = 0; j < nV; j++) for (let i = 0; i < nT; i++) { const a = id(i, j, 0), b = id(i + 1, j, 0), c = id(i + 1, j + 1, 0), d = id(i, j + 1, 0); I.push(a, b, c, a, c, d); const a2 = id(i, j, 1), b2 = id(i + 1, j, 1), c2 = id(i + 1, j + 1, 1), d2 = id(i, j + 1, 1); I.push(a2, c2, b2, a2, d2, c2); }
    // bordas: topo (borda livre), laterais e base, ligando fora e dentro
    for (let i = 0; i < nT; i++) { const a = id(i, nV, 0), b = id(i + 1, nV, 0), c = id(i + 1, nV, 1), d = id(i, nV, 1); I.push(a, c, b, a, d, c); const a2 = id(i, 0, 0), b2 = id(i + 1, 0, 0), c2 = id(i + 1, 0, 1), d2 = id(i, 0, 1); I.push(a2, b2, c2, a2, c2, d2); }
    for (let j = 0; j < nV; j++) { for (const i of [0, nT]) { const a = id(i, j, 0), b = id(i, j + 1, 0), c = id(i, j + 1, 1), d = id(i, j, 1); if (i === 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  });
};
export const matUnha = (k = "a") => mat(`unha${k}`, () => new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.3, clearcoat: 0.65, clearcoatRoughness: 0.18, sheen: 0.3, sheenColor: new THREE.Color("#FFFFFF"), side: THREE.DoubleSide }));
/** ponto na superfície da pele (cápsula) no ângulo θ (0 = dorso) e altura y, afastado `dr` */
export const naPele = (th: number, y: number, dr = 0): Vec3 => { const rr = (y > -r ? Math.sqrt(Math.max(0, r * r - (y + r) ** 2)) : r) + dr; return [rr * Math.sin(th), y, rr * Math.cos(th)]; };
/** ponto na unha (superfície de fora) */
export const naUnha = (th: number, vv: number, q0: UnhaP = {}, dr = 0): Vec3 => { const q = { ...UNHA0, ...q0 }, y = mix(Y_BASE, yTopo(q, th), vv), rr = raioUnha(q, th, y) + dr; return [rr * Math.sin(th), y, rr * Math.cos(th)]; };

// ---------- traços que crescem (rachaduras) ----------
const curva = (pts: Vec3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
const Traco: React.FC<{ k: string; pts: () => Vec3[]; raio: number; cor: string; cresce: number; brilho?: number }> = ({ k, pts, raio, cor, cresce, brilho = 0 }) => {
  const g = G(`traco${k}`, () => new THREE.TubeGeometry(curva(pts()), 48, raio, 6, false));
  const m = mat(`traco${cor}${brilho}`, () => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, emissive: new THREE.Color(cor), emissiveIntensity: brilho }));
  const n = g.index!.count, c = Math.floor((c01(cresce) * n) / 36) * 36;
  if (c <= 0) return null;
  return <mesh geometry={g} material={m} onUpdate={(me) => me.geometry.setDrawRange(0, c)} ref={(me) => { if (me) me.geometry.setDrawRange(0, c); }} />;
};
/** rachadura branca fina atravessando a unha (zigue-zague com semente) */
const ptsRacha = (q: UnhaP): Vec3[] => Array.from({ length: 9 }, (_, i) => { const u = i / 8; return naUnha(mix(-0.75, 0.62, u), 0.9 - 0.16 * u + 0.05 * Math.sin(i * 2.3), q, 0.00008); });
/** 3 rachadinhas coral na pele ao lado da unha (na dobra lateral) */
export const RACHAS_PELE: { th: number; y0: number; y1: number; zz: number }[] = [{ th: 1.2, y0: -1.5 * r, y1: -3.0 * r, zz: 0.08 }, { th: -1.22, y0: -1.7 * r, y1: -2.9 * r, zz: -0.07 }, { th: 0.05, y0: -2.55 * r, y1: -3.45 * r, zz: 0.12 }];
export const ptsRachaPele = (i: number): Vec3[] => { const a = RACHAS_PELE[i]; return Array.from({ length: 8 }, (_, j) => { const u = j / 7; return naPele(a.th + a.zz * Math.sin(j * 2.7) + (i === 2 ? (u - 0.5) * 0.5 : 0), mix(a.y0, a.y1, u), 0.00004); }); };

// ---------- o dedo ----------
export type DedoP = {
  p?: Vec3; rot?: Vec3; esc?: number;
  /** comprimento do dedo (em raios) */ comp?: number;
  unha?: UnhaP;
  /** rachadura branca na unha 0–1 (cresce) */ racha?: number;
  /** rachadinhas coral na pele 0–1 (crescem em sequência) e a maior aberta como corredor 0–1 */ rachaPele?: number; corredor?: number;
  /** vermelhidão em volta da unha 0–1, cutícula esfolada 0–1, inchaço da dobra 0–1 (+ pulso extra 0–0,03) */ coral?: number; esfolada?: number; incha?: number; pulso?: number;
  /** bolha de pus 0–1 (tamanho) e brilho que corre 0–1 */ pus?: number; brilhoPus?: number;
  /** esmalte ocre pintado 0–1 (da base para a ponta) */ esmalte?: number;
  /** fiapo levantado na borda (ângulo em rad; null = sem fiapo) */ fiapo?: number | null;
  /** sem a unha (só a pele) */ semUnha?: boolean; sombra?: boolean;
  /** brilho na unha 0–1 (unha curta e lisa brilhando) */ brilhoUnha?: number;
  chave?: string;
};
const vermelho = (x: number, y: number, z: number, esf: number) => {
  const th = Math.atan2(x, z), dors = c01(1 - Math.abs(th) / 2.2), dy = (y - Y_BASE) / r, anel = Math.exp(-((dy + 0.25) ** 2) / 1.4) * (0.55 + 0.45 * dors), lado = Math.exp(-((Math.abs(th) - 1.15) ** 2) / 0.12) * c01(1 - Math.abs(y + 1.3 * r) / (2.2 * r));
  const manchas = 0.65 + 0.35 * Math.sin(th * 5.3 + y * 900) * Math.sin(th * 2.1 - y * 1400);
  const esfol = esf * c01(Math.sin(th * 7.1 + y * 2100) * 0.8 + 0.5) * Math.exp(-((dy + 0.1) ** 2) / 0.5) * dors;
  return { k: c01(Math.max(anel, lado) * manchas), e: esfol };
};
export const Dedo: React.FC<DedoP> = ({ p = [0, 0, 0], rot = [0, 0, 0], esc = 1, comp = 7, unha = {}, racha = 0, rachaPele = 0, corredor = 0, coral = 0, esfolada = 0, incha = 0, pulso = 0, pus = 0, brilhoPus = 0, esmalte = 0, fiapo = null, semUnha = false, sombra = true, brilhoUnha = 0, chave = "d" }) => {
  const geo = React.useMemo(() => { const g = new THREE.CapsuleGeometry(r, comp * r, 20, 56); g.translate(0, -(comp * r) / 2 - r, 0); g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; }, [comp]);
  React.useLayoutEffect(() => {
    const P = geo.attributes.position, C = geo.attributes.color as THREE.BufferAttribute, a = new THREE.Color(CU.creme), b = new THREE.Color(CU.coral), cf = new THREE.Color("#E9907E"), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const v = vermelho(P.getX(i), P.getY(i), P.getZ(i), esfolada); c.copy(a).lerp(b, 0.82 * coral * v.k).lerp(cf, c01(v.e)); C.setXYZ(i, c.r, c.g, c.b); }
    C.needsUpdate = true;
  }, [geo, coral, esfolada]);
  const pele = mat(`peleDedo${chave}`, () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.55 }));
  const q = { ...UNHA0, ...unha };
  // dobra da cutícula (U em volta da base e das laterais da unha); incha e fica coral
  const dobra = G(`dobra${q.livre.toFixed(2)}`, () => { const pts: Vec3[] = []; for (let i = 0; i <= 18; i++) { const u = i / 18; let th, y; if (u < 0.22) { th = -TH_M - 0.06; y = mix(-1.05 * r, Y_BASE + 0.05 * r, u / 0.22); } else if (u > 0.78) { th = TH_M + 0.06; y = mix(Y_BASE + 0.05 * r, -1.05 * r, (u - 0.78) / 0.22); } else { th = mix(-TH_M - 0.06, TH_M + 0.06, (u - 0.22) / 0.56); y = Y_BASE - 0.06 * r - 0.08 * r * Math.cos(th * 1.6); } pts.push(naPele(th, y, 0.0002)); } return new THREE.TubeGeometry(curva(pts), 64, 0.3 * r, 12, false); });
  const matDobra = React.useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.55 }), []);
  matDobra.color.set(mixCor(CU.creme, CU.coral, c01(coral * 0.7 + incha * 0.1))); matDobra.emissive.set(CU.coral); matDobra.emissiveIntensity = 0.12 * coral;
  const sInch = 1 + 0.035 * incha + 0.4 * pulso;
  const matU = matUnha(chave); matU.clearcoat = 0.65 + 0.35 * brilhoUnha; matU.emissive = matU.emissive ?? new THREE.Color(); matU.emissive.set("#FFF4E0"); matU.emissiveIntensity = 0.22 * brilhoUnha;
  const matPus = mat("pus", () => new THREE.MeshPhysicalMaterial({ color: CU.pus, roughness: 0.12, transmission: 0.35, thickness: 0.003, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color("#B89B2E"), emissiveIntensity: 0.18 }));
  const pPus = naPele(0.78, Y_BASE - 0.05 * r, -0.12 * r), rPus = 0.42 * r * Math.max(0, pus) * sInch;
  const esmGeo = esmalte > 0.001 ? geoUnha({ ...q, abre: q.abre }) : null;
  return (
    <group position={p} rotation={rot} scale={esc}>
      <mesh geometry={geo} material={pele} castShadow={sombra} receiveShadow />
      <mesh geometry={dobra} material={matDobra} scale={[sInch, 1, sInch]} castShadow={sombra} receiveShadow />
      {semUnha ? null : <mesh geometry={geoUnha(q)} material={matU} castShadow={sombra} receiveShadow />}
      {esmGeo ? (<group scale={[1.012, 1, 1.012]}><mesh geometry={esmGeo} material={mat("esmalteOcre", () => new THREE.MeshPhysicalMaterial({ color: CU.ocre, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }))} scale={[1, c01(esmalte) * 0.999 + 0.001, 1]} position={[0, Y_BASE * (1 - (c01(esmalte) * 0.999 + 0.001)), 0]} /></group>) : null}
      {racha > 0.001 ? <Traco k={`rachaU${q.livre.toFixed(2)}${q.roida}`} pts={() => ptsRacha(q)} raio={0.00011} cor="#FFFFFF" cresce={racha} brilho={0.5} /> : null}
      {rachaPele > 0.001 ? [0, 1, 2].map((i) => <Traco key={i} k={`rachaP${i}`} pts={() => ptsRachaPele(i)} raio={i === 0 ? 0.00016 + 0.00012 * corredor : 0.00012} cor={CU.coral} cresce={c01(rachaPele * 1.6 - i * 0.3)} brilho={0.25} />) : null}
      {corredor > 0.001 ? [-1, 1].map((s) => <Traco key={s} k={`lab${s}`} pts={() => ptsRachaPele(0).map((pp, j) => { const th = Math.atan2(pp[0], pp[2]), y = pp[1]; return naPele(th + s * 0.035, y + 0.00001 * j, 0.00012); })} raio={0.00032 * corredor + 0.00005} cor={CU.gengiva} cresce={1} />) : null}
      {pus > 0.001 ? (<group position={pPus}><mesh geometry={G("pusG", () => new THREE.SphereGeometry(1, 36, 24))} material={matPus} scale={[rPus * 1.15, rPus, rPus * 0.9]} />
        {brilhoPus > 0.001 ? <mesh geometry={G("pusB", () => new THREE.SphereGeometry(1, 12, 8))} material={mat("pusBrilho", () => new THREE.MeshBasicMaterial({ color: "#FFFBEA", transparent: true, opacity: 0.85 }))} position={[rPus * mix(-0.7, 0.7, c01(brilhoPus)) * 0.9, rPus * 0.45, rPus * 0.62]} scale={[rPus * 0.28, rPus * 0.1, rPus * 0.06]} /> : null}</group>) : null}
      {fiapo !== null ? <mesh geometry={G("fiapo", () => { const g = new THREE.BoxGeometry(0.0012, 0.0024, 0.00022); g.translate(0, 0.0012, 0); return g; })} material={matU} position={naUnha(0.35, 1, q, -0.0002)} rotation={[-0.5 - fiapo, 0.3, 0.15]} /> : null}
    </group>
  );
};
/** a LASCA da unha: o pedaço da casca na região do V (θ em volta de vC), como lâmina curva translúcida */
export const Lasca: React.FC<{ unha?: UnhaP; p?: Vec3; rot?: Vec3; s?: number }> = ({ unha = {}, p = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => {
  const q = { ...UNHA0, ...unha }, th0 = q.vC - 0.3, th1 = q.vC + 0.3, y = yTopo({ ...q, v: 0 }, q.vC), v0 = c01((y - 0.4 * r - Y_BASE) / (y - Y_BASE));
  const g = geoUnha({ ...q, v: 0 }, { th0, th1, v0, v1: 1 });
  const c = naUnha(q.vC, 0.97, { ...q, v: 0 });
  return (<group position={p} rotation={rot} scale={s}><mesh geometry={g} position={[-c[0], -c[1], -c[2]]} material={mat("lasca", () => new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", vertexColors: true, transmission: 0.35, thickness: 0.0006, roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide }))} castShadow /></group>);
};
/** centro da lasca (para posicionar o voo) */
export const centroLasca = (unha: UnhaP = {}): Vec3 => { const q = { ...UNHA0, ...unha }; return naUnha(q.vC, 0.97, { ...q, v: 0 }); };
/** fragmentos minúsculos (semente fixa) */
export const fragGeo = () => G("frag", () => new THREE.TetrahedronGeometry(1, 0));
/** CURATIVO bege que envolve o dedo (`k` 0→1: chega e cola) */
export const Curativo: React.FC<{ k: number; y?: number }> = ({ k, y = -3.2 * r }) => {
  if (k <= 0.001) return null;
  const fecha = c01(k), g = G(`curat${Math.round(fecha * 20)}`, () => new THREE.CylinderGeometry(r * 1.07, r * 1.07, 1.7 * r, 40, 1, true, Math.PI - Math.PI * 0.95 * (0.35 + 0.65 * fecha), 2 * Math.PI * 0.95 * (0.35 + 0.65 * fecha)));
  const pad = G(`curatPad${Math.round(fecha * 20)}`, () => new THREE.CylinderGeometry(r * 1.09, r * 1.09, 0.8 * r, 24, 1, true, -0.5, 1.0));
  const m = mat("curativo", () => new THREE.MeshStandardMaterial({ color: CU.bege, roughness: 0.75, side: THREE.DoubleSide })), mp = mat("curativoPad", () => new THREE.MeshStandardMaterial({ color: "#F4E7D2", roughness: 0.85, side: THREE.DoubleSide }));
  return (<group position={[0, y, 0]}><mesh geometry={g} material={m} castShadow receiveShadow /><mesh geometry={pad} material={mp} /></group>);
};
