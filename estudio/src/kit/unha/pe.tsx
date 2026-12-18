// KIT UNHA DO PÉ (Short "Você corta a UNHA do pé do jeito errado?" — unha encravada): o DEDÃO de vidro cor de pêssego
// #F3C9A8 translúcido (com o resto do pé atrás), a UNHA em vidro marfim #F5D9C9 (geometria paramétrica: comprimento,
// cantos arredondados à esquerda/direita e plano de corte transversal), as DOBRAS DE PELE das laterais (dobram por cima
// da unha, incham e avermelham), o CANTO PONTUDO que cresce e fura a carne, a MARQUINHA coral, a GOTINHA DE PUS lisa
// amarelo-clara #E9D77A, o PEDACINHO CURVO de unha, a TIRA de unha cortada, o CONTORNO fino da borda (coral = errado,
// menta = certo), SETAS 3D (coral/menta), o CORTADOR DE UNHA prateado e a moldura do RECORTE 3D (S06).
// Reaproveita do kit pescoço as linhas de impacto, o check, as ondas de dor e o véu; do kit cabelo a prata e a gota.
// Tudo é função fechada dos parâmetros (nada acumulado; nenhum Math.random). Unidades: 1 = 1 cm (ESCALA_CM).
// Eixos locais do dedão: a ponta para +z, a unha para +y, a lateral DIREITA da unha em +x.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "../Planeta3D";
import { G, bola, c01, mat, mix, mixCor } from "../banho/base";
import { Halo3D } from "../sono/base";
import { geoTemp } from "../maos/base";
import { luzP } from "../pescoco/base";
import { geoGota, matPrata, quatDir, Haste } from "../cabelo/branco";

export const PI = Math.PI;
export const ESCALA_CM = 0.01; // m reais por unidade dos planos internos
// ---------- cores reservadas (nunca trocam de dono) ----------
export const CPe = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** a pele do pé e do dedão */ pessego: "#F3C9A8", pessegoF: "#D9A07C", pessegoL: "#FBE0C9",
  /** só a unha */ marfim: "#F5D9C9", marfimL: "#FFF1E6",
  /** o cortador */ prata: "#DCE3EA",
  /** corte errado, ponta furando, inflamação e dor */ coral: "#E0533F", coralL: "#F4A08F",
  /** só o pus */ pus: "#E9D77A",
  /** linhas de impacto do corte */ mant: "#FFD45C",
  /** o jeito certo */ menta: "#A8F0C6", mentaF: "#3FAF7E",
} as const;

// ---------- a forma da unha ----------
export type UnhaForma = {
  /** meia-largura */ W?: number; /** base (cutícula) no centro */ z0?: number; /** borda livre no centro */ L: number;
  /** raio do canto esquerdo (x < 0) e direito (x > 0): ~0 = canto quadrado; 0,5+ = arredondado */ rcE?: number; rcD?: number;
  /** curvatura da base */ base?: number; /** plano de corte transversal (z máximo) */ corte?: number; /** espessura */ th?: number;
};
export const UNHA = { W: 0.8, z0: -0.35, Y0: 0.95, curvX: 0.3, zq: 0.9, curvZ: 0.33, th: 0.075 } as const;
/** altura do topo da unha em (x, z) */
export const yUnha = (x: number, z: number, W: number = UNHA.W) => UNHA.Y0 - UNHA.curvX * (x / W) ** 2 - UNHA.curvZ * Math.max(0, z - UNHA.zq) ** 2;
/** z da borda livre em x (cantos arredondados = arco de raio rc) */
export const zBorda = (e: UnhaForma, x: number) => {
  const W = e.W ?? UNHA.W, ax = Math.min(Math.abs(x), W), rc = Math.min(W * 0.98, Math.max(0.001, x < 0 ? e.rcE ?? 0.03 : e.rcD ?? 0.03));
  let z = e.L;
  if (ax > W - rc) z = e.L - (rc - Math.sqrt(Math.max(0, rc * rc - (ax - (W - rc)) ** 2)));
  return e.corte !== undefined ? Math.min(z, e.corte) : z;
};
const zBase = (e: UnhaForma, x: number) => { const W = e.W ?? UNHA.W; return (e.z0 ?? UNHA.z0) + (e.base ?? 0.25) * (x / W) ** 2; };
/** pontos da borda livre de u0 a u1 (u = x/W em −1…1), um pouco acima do topo (para o contorno) */
export const pontosBorda = (e: UnhaForma, u0: number, u1: number, n = 18, dy = 0.03): Vec3[] => {
  const W = e.W ?? UNHA.W;
  return Array.from({ length: n }, (_, i) => { const x = mix(u0, u1, i / (n - 1)) * W, z = zBorda(e, x); return [x, yUnha(x, z, W) + dy, z]; });
};
/** canto da unha (lado +1 direito, −1 esquerdo): a ponta do canto na borda */
export const cantoUnha = (e: UnhaForma, lado: 1 | -1): Vec3 => { const W = e.W ?? UNHA.W, x = lado * W * 0.985, z = zBorda(e, x); return [x, yUnha(x, z, W), z]; };
/** geometria fechada (casca grossa) da unha */
export const geoUnhaPe = (e: UnhaForma) => {
  const W = e.W ?? UNHA.W, th = e.th ?? UNHA.th, NU = 40, NV = 12, P: number[] = [], I: number[] = [];
  const id = (s: number, i: number, j: number) => s * (NU + 1) * (NV + 1) + j * (NU + 1) + i;
  for (let s = 0; s < 2; s++) for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = -1 + (2 * i) / NU, x = u * W, zb = zBase(e, x), ze = Math.max(zb + 0.03, zBorda(e, x)), z = mix(zb, ze, j / NV);
    P.push(x, yUnha(x, z, W) - (s ? th : 0) - (s ? 0 : 0.012 * Math.sin(PI * j / NV) * 0), z);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = id(0, i, j), b = id(0, i + 1, j), c = id(0, i + 1, j + 1), d = id(0, i, j + 1);
    I.push(a, d, c, a, c, b);
    const A = id(1, i, j), B = id(1, i + 1, j), C = id(1, i + 1, j + 1), D = id(1, i, j + 1);
    I.push(A, B, C, A, C, D);
  }
  const borda: [number, number][] = [];
  for (let i = 0; i <= NU; i++) borda.push([i, 0]);
  for (let j = 1; j <= NV; j++) borda.push([NU, j]);
  for (let i = NU - 1; i >= 0; i--) borda.push([i, NV]);
  for (let j = NV - 1; j >= 1; j--) borda.push([0, j]);
  for (let k = 0; k < borda.length; k++) {
    const [i0, j0] = borda[k], [i1, j1] = borda[(k + 1) % borda.length];
    const a = id(0, i0, j0), b = id(0, i1, j1), c = id(1, i1, j1), d = id(1, i0, j0);
    I.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const q3 = (x: number) => x.toFixed(3);
const chaveUnha = (e: UnhaForma) => [e.W ?? UNHA.W, e.z0 ?? UNHA.z0, e.L, e.rcE ?? 0.03, e.rcD ?? 0.03, e.base ?? 0.25, e.corte ?? 99, e.th ?? UNHA.th].map(q3).join("_");

// ---------- materiais ----------
const matVidroCor = (k: string, cor: string, op: number, emis: number, ordemDepth = false) => { const m = mat(`peVid${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, depthWrite: ordemDepth, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.8, sheenColor: new THREE.Color(CPe.pessegoL), sheenRoughness: 0.3, emissive: new THREE.Color(cor), emissiveIntensity: emis, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial; m.color.set(cor); m.emissive.set(cor); m.opacity = op; m.emissiveIntensity = emis; return m; };
/** pele de vidro pêssego (cor pode puxar para coral quando inflama) */
export const matPele = (k: string, op = 0.8, emis = 0.12, verm = 0) => matVidroCor(`pele${k}`, mixCor(CPe.pessego, CPe.coral, 0.6 * c01(verm)), op, emis + 0.12 * c01(verm));
/** unha de vidro marfim */
export const matUnha = (k: string, op = 0.94, brilho = 0) => { const m = mat(`peUnha${k}`, () => new THREE.MeshPhysicalMaterial({ color: CPe.marfim, transparent: true, opacity: op, depthWrite: true, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 1, sheenColor: new THREE.Color("#FFFFFF"), sheenRoughness: 0.25, emissive: new THREE.Color(CPe.marfim), emissiveIntensity: 0.16 })) as THREE.MeshPhysicalMaterial; m.opacity = op; m.emissiveIntensity = 0.16 + 0.45 * brilho; return m; };

// ---------- geometrias ----------
const capsulaZ = () => G("peCapZ", () => { const g = new THREE.CapsuleGeometry(1, 2.2, 10, 32); g.rotateX(PI / 2); return g; });
const cilZ = () => G("peCilZ", () => { const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, false); g.rotateX(PI / 2); g.translate(0, 0, 0.5); return g; });
const disco = () => G("peDisco", () => new THREE.CircleGeometry(1, 48));
const caixaR = (w: number, h: number, d: number) => G(`peCx${w}_${h}_${d}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.45));

// =====================================================================================================================
// O DEDÃO
// =====================================================================================================================
export type DedaoEstado = {
  unha: UnhaForma;
  /** dobra da pele por cima da unha 0–1 (esquerda / direita) */ dobraE?: number; dobraD?: number;
  /** inchaço 0–1 da dobra direita (e esquerda) */ inchaD?: number; inchaE?: number;
  /** vermelhidão 0–1 da dobra direita */ vermD?: number;
  /** corte transversal (z do plano; sem = dedão inteiro) */ corte?: number;
  /** brilho da unha 0–1 */ brilho?: number; op?: number; opUnha?: number;
  /** mostra o resto do pé e os outros dedos (padrão sim) */ pe?: boolean;
  /** pulso leve da dobra inchada 0–1 */ pulso?: number;
  /** a unha NÃO é cortada pelo plano de corte (cresce para fora da face) */ unhaLivre?: boolean;
};
/** centro e raio da dobra de pele de um lado (lado +1 direita) */
export const dobraGeo = (lado: 1 | -1, d: number, incha = 0) => {
  const W = UNHA.W, r = 0.27 * (1 + 0.85 * incha);
  return { x: lado * (W + 0.13 - 0.3 * d + 0.18 * incha), y: 0.6 + 0.15 * d + 0.1 * incha, r, za: -0.45, zb: 1.55 + 0.2 * incha };
};
const Dobra: React.FC<{ lado: 1 | -1; d: number; incha: number; verm: number; corte?: number; k: string; op: number; pulso: number }> = ({ lado, d, incha, verm, corte, k, op, pulso }) => {
  const g = dobraGeo(lado, d, incha), zb = corte !== undefined ? Math.min(corte, g.zb) : g.zb, L = zb - g.za, sy = 0.82 * (1 + 0.05 * pulso), m = matPele(`dob${k}${lado}`, 0.86 * op, 0.16 + 0.1 * pulso, verm);
  return (<group position={[g.x, g.y, 0]} rotation={[0, 0, -lado * 0.35 * d]}>
    <mesh geometry={cilZ()} position={[0, 0, g.za]} scale={[g.r, g.r * sy, L]} material={m} renderOrder={6} />
    <mesh geometry={bola(24)} position={[0, 0, g.za]} scale={[g.r, g.r * sy, g.r]} material={m} renderOrder={6} />
    {corte !== undefined && corte < g.zb ? <mesh geometry={disco()} position={[0, 0, zb + 0.002]} scale={[g.r, g.r * sy, 1]} material={matVidroCor(`dobC${k}${lado}`, mixCor(CPe.pessegoL, CPe.coralL, c01(verm)), 0.95 * op, 0.3, false)} renderOrder={7} /> : <mesh geometry={bola(24)} position={[0, 0, zb]} scale={[g.r, g.r * sy, g.r * 1.2]} material={m} renderOrder={6} />}
  </group>);
};
export const Dedao: React.FC<{ e: DedaoEstado; k: string; p?: Vec3; rot?: Vec3; q?: THREE.Quaternion; s?: number }> = ({ e, k, p = [0, 0, 0], rot, q, s = 1 }) => {
  if (s <= 1e-5) return null;
  const op = e.op ?? 1, corte = e.corte, uf: UnhaForma = { ...e.unha, corte: corte !== undefined && !e.unhaLivre ? Math.min(corte, e.unha.corte ?? 99) : e.unha.corte };
  const g = geoTemp(`peUnha${k}`, chaveUnha(uf), () => geoUnhaPe(uf));
  const pele = matPele(`corpo${k}`, 0.8 * op, 0.12);
  return (<group position={p} rotation={rot} quaternion={q} scale={s}>
    {corte === undefined ? <mesh geometry={capsulaZ()} scale={[1.15, 0.88, 1]} material={pele} renderOrder={3} /> : <>
      <mesh geometry={cilZ()} position={[0, 0, -2.1]} scale={[1.15, 0.88, corte + 2.1]} material={pele} renderOrder={3} />
      <mesh geometry={disco()} position={[0, 0, corte + 0.001]} scale={[1.15, 0.88, 1]} material={matVidroCor(`cortC${k}`, CPe.pessegoL, 0.9 * op, 0.22)} renderOrder={4} />
      <mesh geometry={disco()} position={[0, -0.12, corte + 0.004]} scale={[0.62, 0.42, 1]} material={matVidroCor(`cortO${k}`, CPe.pessegoF, 0.45 * op, 0.1)} renderOrder={4} />
    </>}
    {(e.pe ?? true) ? <>
      <mesh geometry={bola(32)} position={[0.9, -0.35, -3.9]} scale={[2.6, 1.2, 2.6]} material={pele} renderOrder={2} />
      {[[2.15, -0.25, -0.9, 0.55], [3.35, -0.35, -1.5, 0.48], [4.35, -0.45, -2.2, 0.42]].map(([x, y, z, sc], i) => <group key={i} position={[x, y, z]} scale={sc}>
        <mesh geometry={capsulaZ()} scale={[1.15, 0.88, 0.8]} material={pele} renderOrder={2} />
        <mesh geometry={geoTemp(`peUnhaV${k}${i}`, "v", () => geoUnhaPe({ L: 1.55, rcE: 0.35, rcD: 0.35, z0: -0.2 }))} position={[0, -0.04, -0.2]} scale={[0.95, 0.95, 0.8]} material={matUnha(`v${k}`, 0.85 * op, 0)} renderOrder={4} />
      </group>)}
    </> : null}
    <mesh geometry={g} material={matUnha(k, (e.opUnha ?? 0.94) * op, e.brilho ?? 0)} renderOrder={5} />
    <Dobra lado={-1} d={e.dobraE ?? 0} incha={e.inchaE ?? 0} verm={0} corte={corte} k={k} op={op} pulso={0} />
    <Dobra lado={1} d={e.dobraD ?? 0} incha={e.inchaD ?? 0} verm={e.vermD ?? 0} corte={corte} k={k} op={op} pulso={e.pulso ?? 0} />
  </group>);
};

// =====================================================================================================================
// DETALHES (todos no espaço local do dedão)
// =====================================================================================================================
/** pedaço de unha cortado (tira entre a borda velha e a nova), em vidro marfim */
export const TiraUnha: React.FC<{ e: UnhaForma; z0: number; k: string; p?: Vec3; rot?: Vec3; op?: number }> = ({ e, z0, k, p = [0, 0, 0], rot = [0, 0, 0], op = 1 }) => {
  if (op <= 0.003 || e.L - z0 < 0.02) return null;
  const f: UnhaForma = { ...e, z0, base: 0 };
  const g = geoTemp(`peTira${k}`, chaveUnha(f), () => geoUnhaPe(f));
  return <mesh geometry={g} position={p} rotation={rot} material={matUnha(`tira${k}`, 0.94 * op, 0.3)} renderOrder={5} />;
};
const geoCrescente = () => G("peCresc", () => new THREE.TorusGeometry(0.34, 0.06, 8, 28, PI * 0.55));
/** o PEDACINHO CURVO de unha (crescente fino marfim) */
export const Pedacinho: React.FC<{ p: Vec3; rot: Vec3; s?: number; k: string; op?: number }> = ({ p, rot, s = 1, k, op = 1 }) => (s <= 1e-4 || op <= 0.003 ? null : <group position={p} rotation={rot} scale={s}>
  <mesh geometry={geoCrescente()} scale={[1, 1, 0.5]} material={matUnha(`ped${k}`, 0.96 * op, 0.35)} renderOrder={8} />
</group>);
/** contorno fino ao longo de pontos (coral = errado, menta = certo) */
export const Contorno: React.FC<{ pts: Vec3[]; r?: number; cor: string; op: number; k: string; brilho?: number }> = ({ pts, r = 0.028, cor, op, k, brilho = 1.3 }) => {
  if (op <= 0.01 || pts.length < 2) return null;
  const ch = pts.map((p) => p.map(q3).join(",")).join(";");
  const g = geoTemp(`peCont${k}`, ch + r, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), Math.max(12, pts.length * 3), r, 8, false));
  return <mesh geometry={g} material={luzP(`cont${k}`, cor, brilho, op)} renderOrder={9} />;
};
/** SETA 3D de a até b (haste + ponta), cor coral ou menta */
export const Seta3D: React.FC<{ a: Vec3; b: Vec3; r?: number; cor: string; op: number; k: string; s?: number }> = ({ a, b, r = 0.06, cor, op, k, s = 1 }) => {
  if (op <= 0.01 || s <= 0.01) return null;
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) * s, u: Vec3 = [d[0] / (L / s), d[1] / (L / s), d[2] / (L / s)], hp = Math.min(L * 0.45, 5 * r);
  const fim: Vec3 = [a[0] + u[0] * L, a[1] + u[1] * L, a[2] + u[2] * L], base: Vec3 = [fim[0] - u[0] * hp, fim[1] - u[1] * hp, fim[2] - u[2] * hp];
  const m = luzP(`seta${k}`, cor, 1.35, op);
  return (<group>
    {L - hp > 0.01 ? <Haste a={a} b={base} r={r} m={m} ordem={9} /> : null}
    <mesh geometry={G("peCone", () => { const g = new THREE.ConeGeometry(1, 1, 20); g.translate(0, 0.5, 0); return g; })} position={base} quaternion={quatDir(u)} scale={[2.4 * r, hp, 2.4 * r]} material={m} renderOrder={9} />
    <Halo3D p={fim} r={6 * r} cor={cor} a={0.18 * op} k={`setaH${k}`} />
  </group>);
};
/** o CANTO PONTUDO da unha crescendo: lâmina marfim do ponto `a` na direção `d`, comprimento L */
export const CantoPontudo: React.FC<{ a: Vec3; d: Vec3; L: number; larg?: number; k: string; brilho?: number }> = ({ a, d, L, larg = 0.16, k, brilho = 0 }) => {
  if (L <= 0.005) return null;
  return <mesh geometry={G("peLam", () => { const g = new THREE.ConeGeometry(1, 1, 4); g.translate(0, 0.5, 0); return g; })} position={a} quaternion={quatDir(d)} scale={[larg, L, larg * 0.32]} material={matUnha(`lam${k}`, 0.97, 0.25 + 0.6 * brilho)} renderOrder={6} />;
};
/** a MARQUINHA coral no ponto furado (disco macio + brilho) */
export const Marquinha: React.FC<{ p: Vec3; r: number; op: number; k: string }> = ({ p, r, op, k }) => (op <= 0.01 ? null : <group position={p}>
  <mesh geometry={bola(16)} scale={[r, r * 0.6, r]} material={luzP(`marca${k}`, CPe.coral, 1.2, 0.85 * op)} renderOrder={10} />
  <Halo3D p={[0, 0, 0]} r={r * 3.2} cor={CPe.coral} a={0.35 * op} k={`marcaH${k}`} />
</group>);
/** a GOTINHA DE PUS lisa amarelo-clara (a ponta para `dir`, presa à pele) */
export const GotaPus: React.FC<{ p: Vec3; dir: Vec3; s: number; k: string; brilho?: number }> = ({ p, dir, s, k, brilho = 0 }) => {
  if (s <= 1e-4) return null;
  const m = mat(`pePus${k}`, () => new THREE.MeshPhysicalMaterial({ color: CPe.pus, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CPe.pus), emissiveIntensity: 0.2, transparent: true, opacity: 0.95 })) as THREE.MeshPhysicalMaterial;
  m.emissiveIntensity = 0.2 + 0.4 * brilho;
  return (<group position={p} quaternion={quatDir(dir)}>
    <mesh geometry={geoGota()} scale={[s, 1.25 * s, s]} position={[0, -0.05 * s, 0]} material={m} renderOrder={10} />
    <mesh geometry={bola(10)} position={[-0.14 * s, 0.22 * s, 0.25 * s]} scale={0.07 * s} material={luzP(`pusB${k}`, "#FFFFFF", 1.2, 0.8)} renderOrder={11} />
    <Halo3D p={[0, 0.3 * s, 0]} r={1.1 * s} cor={CPe.pus} a={0.2 + 0.2 * brilho} k={`pusH${k}`} />
  </group>);
};

// =====================================================================================================================
// O CORTADOR DE UNHA prateado (local: o fio de corte em z = 0 ao longo de x, o corpo para −z; `abre` 0–1)
// =====================================================================================================================
export const Cortador: React.FC<{ p: Vec3; rot?: Vec3; q?: THREE.Quaternion; s?: number; abre: number; k: string; brilho?: number; larg?: number }> = ({ p, rot, q, s = 1, abre, k, brilho = 0, larg = 0.85 }) => {
  if (s <= 1e-5) return null;
  const m = matPrata(`cor${k}`, 0.05 + 0.3 * brilho), a = c01(abre), Lc = 3.4, piv = -Lc;
  return (<group position={p} rotation={rot} quaternion={q} scale={s}>
    {/* mandíbula de baixo */}
    <mesh geometry={caixaR(larg, 0.14, Lc)} position={[0, -0.16, -Lc / 2 + 0.05]} material={m} renderOrder={7} />
    <mesh geometry={caixaR(larg * 0.98, 0.1, 0.18)} position={[0, -0.07, -0.02]} rotation={[0.5, 0, 0]} material={m} renderOrder={7} />
    {/* mandíbula de cima (abre em volta da dobra de trás) */}
    <group position={[0, 0, piv]} rotation={[-0.2 * a, 0, 0]}>
      <mesh geometry={caixaR(larg, 0.14, Lc)} position={[0, 0.16, Lc / 2 - 0.05]} material={m} renderOrder={7} />
      <mesh geometry={caixaR(larg * 0.98, 0.1, 0.18)} position={[0, 0.07, Lc - 0.02]} rotation={[-0.5, 0, 0]} material={m} renderOrder={7} />
    </group>
    {/* pino e alavanca */}
    <mesh geometry={G("pePino", () => new THREE.CylinderGeometry(0.07, 0.07, 0.7, 14))} position={[0, 0.2, -0.75]} material={m} renderOrder={7} />
    <group position={[0, 0.5 + 0.08 * a, -0.75]} rotation={[0.08 + 0.32 * a, 0, 0]}>
      <mesh geometry={caixaR(larg * 0.82, 0.1, 3.5)} position={[0, 0, -1.65]} material={m} renderOrder={7} />
    </group>
    <Halo3D p={[0, 0.2, -1.2]} r={1.3} cor="#CFE0F5" a={0.04 + 0.2 * brilho} k={`corH${k}`} />
  </group>);
};

// ---------- moldura do recorte 3D (anel coral + disco azul-noite translúcido) ----------
export const MolduraRecorte: React.FC<{ p: Vec3; q: THREE.Quaternion; R: number; k: number; kk: string }> = ({ p, q, R, k, kk }) => (k <= 0.005 ? null : <group position={p} quaternion={q} scale={R * k}>
  <mesh geometry={disco()} position={[0, 0, -0.02]} material={mat(`peMolD${kk}`, () => new THREE.MeshBasicMaterial({ color: CPe.noiteL, transparent: true, opacity: 0.72, depthWrite: false }))} renderOrder={1} />
  <mesh geometry={G("peMolA", () => new THREE.TorusGeometry(1, 0.035, 10, 64))} material={luzP(`molA${kk}`, CPe.coral, 1.3, 1)} renderOrder={2} />
</group>);
export { c01, mix, mixCor };
