// KIT PESCOÇO (Short "estalar o pescoço"): VÉRTEBRA cervical lisa de osso marfim (corpo, arco, processo espinhoso,
// processos transversos com o buraquinho da artéria e as massas laterais), a COLUNA CERVICAL de sete vértebras, a
// ARTICULAÇÃO (duas superfícies lisas de osso marfim dentro da CÁPSULA de vidro pêssego, com o LÍQUIDO SINOVIAL
// dourado-claro e a BOLHA de gás azul-clara que surge e fica), a ARTÉRIA VERTEBRAL (tubo vermelho-coral translúcido que
// passa pelos buraquinhos das vértebras, com DOBRA, contorno coral, marquinha e COÁGULO vinho-escuro), os PONTINHOS de
// luz do sangue, a CABEÇA E PESCOÇO em corte de vidro pêssego (perfil), o CÉREBRO lavanda-acinzentado e o VÉU
// cinza-azulado de borda macia; os sinais 3D dos planos com o Palito: LINHAS DE IMPACTO (manteiga / menta), CHECK menta,
// ONDAS de dor coral, ESTRELINHAS de tontura, a FAIXA da visão falhando (borda macia), a CRUZ MÉDICA menta e a MESA.
// Tudo é função fechada dos parâmetros (nada acumulado; nenhum Math.random). Unidades: uma vértebra tem ~0,55 de altura
// (passo da coluna); ESCALA_COLUNA m reais por unidade (a coluna cervical inteira ≈ 12 cm).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../Planeta3D";
import { G, bola, c01, hash, mat, mix, pinta } from "../banho/base";
import { Halo3D, acende, matE } from "../sono/base";
import { geoTemp } from "../maos/base";

export const PI = Math.PI;
export const PASSO = 0.55;
export const ESCALA_COLUNA = 0.12 / (7 * PASSO);
// ---------- cores reservadas (nunca trocam de dono) ----------
export const CP = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** ossos e vértebras */ marfim: "#F5D9C9", marfimF: "#D8B7A4",
  /** a cápsula e a pele de vidro */ pessego: "#F3C9A8", pessegoF: "#D9A07C", pessegoL: "#FBE0C9",
  /** só o líquido sinovial */ dourado: "#F2C14E", douradoL: "#FFE39A",
  /** a bolha de gás e o contorno da cápsula */ claro: "#9FE3FF",
  /** só a artéria vertebral */ arteria: "#D9483B", arteriaL: "#F2A79C",
  /** tranco, perigo, dor e alerta */ coral: "#E0533F", coralL: "#F4A08F",
  /** só o coágulo */ vinho: "#7A1F2B",
  /** impacto do estalo, estrelinhas, textos de apoio */ mant: "#FFD45C",
  /** cuidado e dica */ menta: "#A8F0C6", mentaF: "#3FAF7E",
  /** o cérebro */ lavanda: "#CFC9E3", lavandaF: "#9E97BE",
  /** o véu da visão / do cérebro */ veu: "#8FA3C2",
} as const;

// ---------- materiais ----------
export const ossoM = (k = "", emis = 0.1) => { const m = mat(`pOsso${k}`, () => new THREE.MeshPhysicalMaterial({ color: CP.marfim, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12, sheen: 0.5, sheenColor: new THREE.Color("#FFF4EA"), emissive: new THREE.Color(CP.marfimF), emissiveIntensity: emis })) as THREE.MeshPhysicalMaterial; m.emissiveIntensity = emis; return m; };
/** vidro pêssego barato (transparente, sem transmissão): cápsula, pele, cabeça em corte */
export const vidroP = (k: string, op: number, emis = 0.14, cor: string = CP.pessego) => { const m = mat(`pVid${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, sheen: 0.8, sheenColor: new THREE.Color(CP.pessegoL), sheenRoughness: 0.3, emissive: new THREE.Color(cor), emissiveIntensity: emis, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial; m.opacity = op; m.emissiveIntensity = emis; return m; };
/** translúcido com brilho interno (líquido, bolha, artéria, cérebro, coágulo) */
export const brilhoM = (k: string, cor: string, op: number, emis: number, lado: THREE.Side = THREE.FrontSide) => { const m = mat(`pBri${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, emissive: new THREE.Color(cor), emissiveIntensity: emis, side: lado })) as THREE.MeshPhysicalMaterial; m.opacity = op; m.emissiveIntensity = emis; return m; };
/** luz pura (emissivo, ajustável por quadro) */
export const luzP = (k: string, cor: string, i: number, op = 1) => acende(matE(`pL${k}`, cor, { transparent: true, depthWrite: false, roughness: 0.3, clearcoat: 1 }), i, cor, cor, op);

// =====================================================================================================================
// A VÉRTEBRA cervical (corpo para +z = frente; processo espinhoso para −z = trás; y para cima; origem no centro do corpo)
// =====================================================================================================================
const latheCorpo = () => G("pCorpo", () => { const pts: THREE.Vector2[] = []; const R = 0.42, H = 0.15, r = 0.06; pts.push(new THREE.Vector2(0, -H)); for (let i = 0; i <= 8; i++) { const a = -PI / 2 + (i / 8) * (PI / 2); pts.push(new THREE.Vector2(R - r + r * Math.cos(a), -H + r + r * Math.sin(a))); } pts.push(new THREE.Vector2(R * 0.97, 0)); for (let i = 0; i <= 8; i++) { const a = (i / 8) * (PI / 2); pts.push(new THREE.Vector2(R - r + r * Math.cos(a), H - r + r * Math.sin(a))); } pts.push(new THREE.Vector2(0, H)); return new THREE.LatheGeometry(pts, 48); });
const capsulaG = (r: number, L: number) => G(`pCap${r}_${L}`, () => new THREE.CapsuleGeometry(r, L, 6, 16));
const toro = (R: number, r: number, arco = 2 * PI, n = 40) => G(`pTor${R}_${r}_${arco.toFixed(3)}_${n}`, () => new THREE.TorusGeometry(R, r, 10, n, arco));
/** posições (locais) dos buraquinhos transversos (a artéria passa por eles) e das massas laterais (as articulações) */
export const FORAME = { x: 0.64, z: -0.02 } as const;
export const FACETA = { x: 0.4, z: -0.4 } as const;
export const Vertebra: React.FC<{ p: Vec3; rotY?: number; s?: number; k: string; brilho?: number }> = ({ p, rotY = 0, s = 1, k, brilho = 0 }) => {
  if (s <= 1e-4) return null;
  const m = ossoM(k, 0.1 + 0.25 * brilho);
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh geometry={latheCorpo()} scale={[1, 1, 0.86]} material={m} />
    {/* arco (anel atrás do corpo) */}
    <mesh geometry={toro(0.3, 0.07, PI * 1.25, 36)} position={[0, 0, -0.5]} rotation={[PI / 2, 0, -PI * 0.125 + PI]} material={m} />
    {/* processo espinhoso (para trás e um pouco para baixo, ponta dupla lisa) */}
    <mesh geometry={capsulaG(0.065, 0.36)} position={[0, -0.04, -0.98]} rotation={[PI / 2 - 0.25, 0, 0]} material={m} />
    {/* processos transversos com o buraquinho */}
    {[-1, 1].map((l) => <group key={l}>
      <mesh geometry={capsulaG(0.06, 0.16)} position={[l * 0.47, 0, -0.02]} rotation={[0, 0, PI / 2]} material={m} />
      <mesh geometry={toro(0.1, 0.045, 2 * PI, 28)} position={[l * FORAME.x, 0, FORAME.z]} rotation={[PI / 2, 0, 0]} material={m} />
      {/* massa lateral (pilar das articulações) */}
      <mesh geometry={G("pPilar", () => new THREE.CylinderGeometry(0.11, 0.12, 0.3, 20))} position={[l * FACETA.x, 0, FACETA.z]} material={m} />
    </group>)}
  </group>);
};

// =====================================================================================================================
// A ARTICULAÇÃO (eixo y): duas superfícies lisas de osso marfim, o líquido sinovial, a bolha de gás e a cápsula de vidro.
// `sep` 0–1 separa as superfícies; `bolha` 0–1 = raio da bolha (surge e fica); `contorno` 0–1 = contorno azul-claro
// =====================================================================================================================
export type ArtEstado = { sep?: number; bolha?: number; brilho?: number; contorno?: number; pulso?: number; balanca?: number; ent?: number; t?: number };
const latheSup = () => G("pSup", () => { const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0)]; for (let i = 1; i <= 14; i++) { const a = (i / 14) * (PI / 2); pts.push(new THREE.Vector2(0.44 * Math.sin(a), 0.1 * (1 - Math.cos(a)))); } pts.push(new THREE.Vector2(0.44, 0.7), new THREE.Vector2(0, 0.7)); return new THREE.LatheGeometry(pts, 48); });
export const Articulacao: React.FC<{ p: Vec3; q?: THREE.Quaternion; rot?: Vec3; s: number; e: ArtEstado; k: string; capsula?: boolean }> = ({ p, q, rot, s, e, k, capsula = true }) => {
  const ent = e.ent ?? 1;
  if (s * ent <= 1e-4) return null;
  const sep = c01(e.sep ?? 0), gap = 0.05 + 0.22 * sep, bal = (e.balanca ?? 0) * Math.sin(((e.t ?? 0) * 2 * PI) / 0.5);
  const rb = 0.2 * c01(e.bolha ?? 0) * (1 + 0.05 * (e.pulso ?? 0)), br = e.brilho ?? 0.3, ct = c01(e.contorno ?? 0);
  return (<group position={p} quaternion={q} rotation={q ? undefined : rot} scale={s * ent}>
    {/* as duas superfícies lisas (a de cima espelhada) */}
    <mesh geometry={latheSup()} position={[0, gap / 2, 0]} material={ossoM(`art${k}`, 0.14)} renderOrder={1} />
    <mesh geometry={latheSup()} position={[0, -gap / 2, 0]} scale={[1, -1, 1]} material={ossoM(`art${k}`, 0.14)} renderOrder={1} />
    {/* o líquido sinovial dourado-claro: um disco translúcido que preenche a fresta e abraça as bordas */}
    <mesh geometry={bola(40)} scale={[0.52 + 0.01 * bal, (gap / 2 + 0.07) * (1 + 0.04 * bal), 0.52 - 0.01 * bal]} material={brilhoM(`liq${k}`, CP.dourado, 0.62, 0.35 + 0.5 * br)} renderOrder={2} />
    {/* a bolha de gás azul-clara (surge e fica, sem estourar) */}
    {rb > 0.002 ? <group position={[0.05, 0, 0.03]}>
      <mesh geometry={bola(36)} scale={[rb, Math.min(rb, gap / 2 + 0.05) * 1.0, rb]} material={brilhoM(`bol${k}`, CP.claro, 0.78, 0.55 + 0.25 * (e.pulso ?? 0))} renderOrder={3} />
      <mesh geometry={bola(12)} position={[-0.35 * rb, 0.25 * Math.min(rb, gap / 2 + 0.05), 0.6 * rb]} scale={[0.22 * rb, 0.16 * rb, 0.12 * rb]} material={luzP(`bolB${k}`, "#FFFFFF", 1.3, 0.85)} renderOrder={4} />
      <Halo3D p={[0, 0, 0]} r={rb * 2.6} cor={CP.claro} a={0.28 + 0.2 * (e.pulso ?? 0)} k={`bolH${k}`} />
    </group> : null}
    {capsula ? <mesh geometry={bola(40)} scale={[0.66, 0.5 + gap / 2, 0.66]} material={vidroP(`cap${k}`, 0.26 + 0.06 * ct, 0.16 + 0.2 * ct)} renderOrder={5} /> : null}
    {ct > 0.01 ? <>
      <mesh geometry={toro(1, 0.022, 2 * PI, 64)} rotation={[PI / 2, 0, 0]} scale={[0.67, 0.67, 0.67]} material={luzP(`capC${k}`, CP.claro, 1.4, ct)} renderOrder={6} />
      {[-1, 1].map((l) => <mesh key={l} geometry={toro(1, 0.018, 2 * PI, 64)} rotation={[PI / 2, 0, 0]} position={[0, l * (0.28 + gap / 4), 0]} scale={[0.58, 0.58, 0.58]} material={luzP(`capC${k}`, CP.claro, 1.4, ct)} renderOrder={6} />)}
      <Halo3D p={[0, 0, 0]} r={1.1} cor={CP.claro} a={0.3 * ct} k={`capH${k}`} />
    </> : null}
  </group>);
};

// =====================================================================================================================
// A COLUNA CERVICAL: sete vértebras empilhadas em y (C7 embaixo, i = 0 … C1 em cima, i = 6), discos de vidro pêssego e
// as articulações (massas laterais) entre elas. `ap[i]` 0–1 = escala de entrada; `giro[i]` = rotação em y (o tranco)
// =====================================================================================================================
export type ColunaEstado = { ap?: number[]; giro?: number[]; capsula?: { i: number; lado: 1 | -1; e: ArtEstado } | null; brilho?: number };
export const yVert = (i: number) => i * PASSO;
export const Coluna: React.FC<{ p?: Vec3; s?: number; e: ColunaEstado; k: string; articulacoes?: boolean }> = ({ p = [0, 0, 0], s = 1, e, k, articulacoes = true }) => {
  const ap = e.ap ?? Array(7).fill(1), gi = e.giro ?? Array(7).fill(0);
  return (<group position={p} scale={s}>
    {Array.from({ length: 7 }, (_, i) => <Vertebra key={i} p={[0, yVert(i), 0]} rotY={gi[i]} s={ap[i]} k={`${k}`} brilho={e.brilho ?? 0} />)}
    {/* discos entre os corpos */}
    {Array.from({ length: 6 }, (_, i) => { const a = Math.min(ap[i], ap[i + 1]); return a > 0.01 ? <mesh key={`d${i}`} geometry={G("pDisco", () => new THREE.CylinderGeometry(0.37, 0.37, 0.2, 40))} position={[0, yVert(i) + PASSO / 2, 0]} rotation={[0, (gi[i] + gi[i + 1]) / 2, 0]} scale={[a, a, a * 0.86]} material={vidroP(`disco${k}`, 0.5, 0.2)} renderOrder={2} /> : null; })}
    {articulacoes ? Array.from({ length: 6 }, (_, i) => { const a = Math.min(ap[i], ap[i + 1]), g = (gi[i] + gi[i + 1]) / 2; return [-1, 1].map((l) => { const c = e.capsula && e.capsula.i === i && e.capsula.lado === l ? e.capsula.e : { sep: 0, bolha: 0, brilho: 0.25 }; const x = l * FACETA.x, z = FACETA.z;
      return <Articulacao key={`a${i}${l}`} p={[x * Math.cos(g) + z * Math.sin(g), yVert(i) + PASSO / 2, -x * Math.sin(g) + z * Math.cos(g)]} rot={[0, g, 0]} s={0.2 * a} e={c} k={`${k}a${i}${l}`} />; }); }) : null}
  </group>);
};

// =====================================================================================================================
// A ARTÉRIA VERTEBRAL: tubo pelos buraquinhos transversos (lado `lado`), sobe da base, contorna a C1 e entra no crânio até
// a parte de trás do cérebro. `giro` acompanha o tranco; `dobra` 0–1 dobra e estica a parede no ponto U_DOBRA
// =====================================================================================================================
export const R_ART = 0.075;
export const U_DOBRA = 0.5;
/** pontos de controle (o cérebro está em `topo`, a coluna em 0…3,3) */
export const pontosArteria = (lado: 1 | -1, giro: number[] = Array(7).fill(0), dobra = 0, topo: Vec3 = [0.18, 5.05, -0.55]): Vec3[] => {
  const P: Vec3[] = [];
  P.push([lado * FORAME.x, -0.9, FORAME.z + 0.05]);
  for (let i = 0; i < 7; i++) { const g = giro[i], x = lado * FORAME.x, z = FORAME.z; P.push([x * Math.cos(g) + z * Math.sin(g), yVert(i), -x * Math.sin(g) + z * Math.cos(g)]); }
  // a dobra: entre a 5ª e a 6ª vértebra (perto da base do crânio), a parede é empurrada para fora e para trás
  const g6 = giro[6];
  P.push([lado * (FORAME.x + 0.12) * Math.cos(g6) - 0.25 * Math.sin(g6), yVert(6) + 0.3, -lado * (FORAME.x + 0.12) * Math.sin(g6) - 0.25 * Math.cos(g6)]);
  P.push([lado * 0.42, yVert(6) + 0.55, -0.55]);
  P.push([lado * 0.22, yVert(6) + 0.95, -0.42]);
  P.push([lado * 0.12 + topo[0] * 0.2, mix(yVert(6) + 1.2, topo[1], 0.55), mix(-0.4, topo[2], 0.5)]);
  P.push([topo[0] * lado * 0.6, topo[1], topo[2]]);
  if (dobra > 1e-4) {
    // índice dos pontos da dobra: 5 (vértebra 4) e 6 (vértebra 5) → o meio deles sai para fora e para trás
    const i0 = 5, i1 = 6, mid = [(P[i0][0] + P[i1][0]) / 2, (P[i0][1] + P[i1][1]) / 2, (P[i0][2] + P[i1][2]) / 2] as Vec3, g = (giro[4] + giro[5]) / 2;
    const fora: Vec3 = [lado * Math.cos(g) * 0.22 * dobra - Math.sin(g) * 0.16 * dobra, 0, -lado * Math.sin(g) * 0.22 * dobra - Math.cos(g) * 0.16 * dobra];
    P.splice(i1, 0, [mid[0] + fora[0], mid[1], mid[2] + fora[2]]);
  }
  return P;
};
const curvaArt = (P: Vec3[]) => new THREE.CatmullRomCurve3(P.map((v) => new THREE.Vector3(...v)), false, "centripetal", 0.5);
/** tubo de raio variável ao longo de uma curva 3D (quadros de Frenet do three) */
export const tuboVar = (c: THREE.Curve<THREE.Vector3>, nS: number, nR: number, rf: (u: number) => number, u1 = 1) => {
  const fr = c.computeFrenetFrames(nS, false), P: number[] = [], I: number[] = [], UV: number[] = [];
  for (let i = 0; i <= nS; i++) { const u = (i / nS) * u1, p = c.getPointAt(u), N = fr.normals[i], Bn = fr.binormals[i], r = rf(u); for (let j = 0; j <= nR; j++) { const a = (2 * PI * j) / nR; P.push(p.x + r * (Math.cos(a) * N.x + Math.sin(a) * Bn.x), p.y + r * (Math.cos(a) * N.y + Math.sin(a) * Bn.y), p.z + r * (Math.cos(a) * N.z + Math.sin(a) * Bn.z)); UV.push(i / nS, j / nR); } }
  for (let i = 0; i < nS; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = a + nR + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};
export type ArtEst = { lado: 1 | -1; giro?: number[]; dobra?: number; cresce?: number; brilho?: number; op?: number; topo?: Vec3 };
const quantiza = (v: number[], q = 400) => v.map((x) => Math.round(x * q)).join(",");
export const arteriaCurva = (a: ArtEst) => curvaArt(pontosArteria(a.lado, a.giro, a.dobra ?? 0, a.topo));
/** u (0–1 no comprimento) do ponto da dobra */
export const uDobra = (a: ArtEst) => { const c = arteriaCurva(a), alvo = new THREE.Vector3(a.lado * (FORAME.x + 0.15), (yVert(4) + yVert(5)) / 2, -0.1); let best = 0, bd = 1e9; for (let i = 0; i <= 200; i++) { const d = c.getPointAt(i / 200).distanceTo(alvo); if (d < bd) { bd = d; best = i / 200; } } return best; };
export const arteriaPt = (a: ArtEst, u: number): Vec3 => { const v = arteriaCurva(a).getPointAt(c01(u)); return [v.x, v.y, v.z]; };
export const Arteria: React.FC<{ a: ArtEst; k: string }> = ({ a, k }) => {
  const cr = c01(a.cresce ?? 1), op = a.op ?? 0.82;
  if (cr <= 0.003 || op <= 0.003) return null;
  const d = a.dobra ?? 0, ud = d > 1e-3 ? uDobra(a) : 0.5;
  const chave = `${a.lado}|${quantiza(a.giro ?? [], 300)}|${Math.round(d * 120)}|${Math.round(cr * 240)}|${(a.topo ?? []).join(",")}`;
  const g = geoTemp(`pArt${k}`, chave, () => tuboVar(arteriaCurva(a), 180, 18, (u) => R_ART * (1 - 0.38 * d * Math.exp(-(((u - ud) / 0.035) ** 2))) * (u > 0.82 ? 1 - 0.35 * c01((u - 0.82) / 0.18) : 1), cr));
  return (<group>
    <mesh geometry={g} material={brilhoM(`art${k}`, CP.arteria, op, 0.32 + 0.5 * (a.brilho ?? 0))} renderOrder={3} />
    <mesh geometry={g} scale={1} material={brilhoM(`artIn${k}`, CP.arteriaL, 0.25 * op, 0.5, THREE.BackSide)} renderOrder={2} />
  </group>);
};
/** o contorno coral da dobra (anel pulsando em volta do ponto dobrado) */
export const ContornoDobra: React.FC<{ a: ArtEst; k: string; op: number; pulso: number }> = ({ a, k, op, pulso }) => {
  if (op <= 0.01) return null;
  const c = arteriaCurva(a), u = uDobra(a), p = c.getPointAt(u), T = c.getTangentAt(u), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), T), s = R_ART * (2.0 + 0.5 * pulso);
  return (<group position={[p.x, p.y, p.z]} quaternion={q}>
    <mesh geometry={toro(1, 0.09, 2 * PI, 48)} scale={[s, s * 1.25, s]} material={luzP(`dob${k}`, CP.coral, 1.3 + 0.8 * pulso, op)} renderOrder={8} />
    <Halo3D p={[0, 0, 0]} r={s * 3.2} cor={CP.coral} a={op * (0.35 + 0.35 * pulso)} k={`dobH${k}`} />
  </group>);
};
/** os pontinhos de luz coral-clara do sangue: em u0…u1 da artéria; `para` = u onde ficam presos (coágulo) */
export const PontosSangue: React.FC<{ a: ArtEst; t: number; n: number; vel: number; op: number; k: string; u0?: number; u1?: number; para?: number; passa?: number; r?: number }> = ({ a, t, n, vel, op, k, u0 = 0.02, u1 = 0.98, para, passa = 1, r = 0.032 }) => {
  if (op <= 0.01) return null;
  const c = arteriaCurva(a);
  return (<group>{Array.from({ length: n }, (_, i) => {
    let u = u0 + (((t * vel + i / n + 0.13 * hash(i, 3)) % 1) + 1) % 1 * (u1 - u0);
    let o = op;
    if (para !== undefined && u > para - 0.01) { const deixa = hash(i, 7) < passa; if (!deixa) { u = para - 0.012 - 0.02 * hash(i, 9); o *= 0.9; } else o *= 0.55; }
    const p = c.getPointAt(c01(u));
    return <mesh key={i} geometry={bola(10)} position={[p.x, p.y, p.z]} scale={r * (0.8 + 0.4 * hash(i, 5))} material={luzP(`ps${k}`, CP.coralL, 1.6, o)} renderOrder={4} />;
  })}</group>);
};
/** a marquinha coral na parede interna e o coágulo (bolinha lisa vinho-escuro) no ponto u da artéria */
export const Coagulo: React.FC<{ a: ArtEst; u: number; marca: number; coag: number; k: string }> = ({ a, u, marca, coag, k }) => {
  const c = arteriaCurva(a), p = c.getPointAt(u), T = c.getTangentAt(u), N = new THREE.Vector3(0, 1, 0).cross(T).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), N);
  const pm = p.clone().addScaledVector(N, R_ART * 0.62);
  return (<group>
    {marca > 0.01 ? <mesh geometry={G("pMarca", () => new THREE.CircleGeometry(1, 32))} position={[pm.x, pm.y, pm.z]} quaternion={q} scale={[R_ART * 0.7 * marca, R_ART * 1.2 * marca, 1]} material={luzP(`marca${k}`, CP.coral, 1.2, 0.95 * c01(marca * 1.5))} renderOrder={6} /> : null}
    {marca > 0.01 ? <Halo3D p={[pm.x, pm.y, pm.z]} r={R_ART * 1.6} cor={CP.coral} a={0.35 * marca} k={`marcaH${k}`} /> : null}
    {coag > 0.01 ? <mesh geometry={bola(28)} position={[p.x + N.x * R_ART * 0.2, p.y + N.y * R_ART * 0.2, p.z + N.z * R_ART * 0.2]} scale={R_ART * 0.62 * coag} material={mat(`pCoag${k}`, () => new THREE.MeshPhysicalMaterial({ color: CP.vinho, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, emissive: new THREE.Color(CP.vinho), emissiveIntensity: 0.35 }))} renderOrder={5} /> : null}
  </group>);
};

// =====================================================================================================================
// A CABEÇA E O PESCOÇO em corte de vidro pêssego (perfil: rosto para +z), o CÉREBRO lavanda-acinzentado e o VÉU
// =====================================================================================================================
export const CEREBRO: Vec3 = [0, 5.35, -0.05];
const geoCerebro = () => G("pCer", () => { const g = new THREE.SphereGeometry(1, 64, 44), a = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).normalize(); const n = 1 + 0.03 * Math.sin(v.x * 11 + v.y * 7) * Math.sin(v.z * 9 - v.y * 5) + 0.018 * Math.sin(v.x * 19 + v.z * 15); v.multiplyScalar(n); a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; });
export const Cerebro: React.FC<{ p?: Vec3; s?: number; brilho?: number; k: string }> = ({ p = CEREBRO, s = 1, brilho = 0, k }) => (s <= 1e-4 ? null : <group position={p} scale={s}>
  {[-1, 1].map((l) => <mesh key={l} geometry={geoCerebro()} position={[l * 0.36, 0, 0]} scale={[0.4, 0.82, 1.15]} material={brilhoM(`cer${k}`, CP.lavanda, 0.9, 0.18 + 0.4 * brilho)} renderOrder={2} />)}
  {/* cerebelo (atrás e embaixo) */}
  <mesh geometry={geoCerebro()} position={[0, -0.72, -0.72]} scale={[0.62, 0.32, 0.42]} material={brilhoM(`cer${k}`, CP.lavanda, 0.9, 0.18 + 0.4 * brilho)} renderOrder={2} />
  <Halo3D p={[0, 0, -0.6]} r={1.6} cor={CP.lavanda} a={0.28 * brilho} k={`cerH${k}`} />
</group>);
const geoCabeca = () => G("pCab", () => { const pts: THREE.Vector2[] = []; const prof = (y: number) => { if (y < -2.6) return 0.0; return 0; }; void prof; for (let i = 0; i <= 40; i++) { const a = -PI / 2 + (i / 40) * PI; pts.push(new THREE.Vector2(Math.cos(a), Math.sin(a))); } return new THREE.LatheGeometry(pts, 64); });
export const CabecaCorte: React.FC<{ op?: number; k: string; s?: number }> = ({ op = 0.22, k, s = 1 }) => (s <= 1e-4 ? null : <group scale={s}>
  {/* crânio */}
  <mesh geometry={geoCabeca()} position={[0, 5.25, 0.25]} scale={[1.45, 1.55, 1.75]} material={vidroP(`cab${k}`, op, 0.16)} renderOrder={7} />
  {/* rosto (queixo e mandíbula) */}
  <mesh geometry={bola(32)} position={[0, 4.05, 0.95]} scale={[1.05, 0.85, 0.95]} material={vidroP(`cab${k}`, op, 0.16)} renderOrder={7} />
  {/* pescoço */}
  <mesh geometry={G("pPesc", () => new THREE.CylinderGeometry(1, 1.12, 1, 48, 1, true))} position={[0, 1.6, 0.22]} scale={[1.02, 4.6, 1.05]} material={vidroP(`pes${k}`, op * 0.9, 0.14)} renderOrder={7} />
  {/* ombros (início do tronco) */}
  <mesh geometry={bola(40)} position={[0, -0.95, 0.2]} scale={[2.6, 0.8, 1.3]} material={vidroP(`omb${k}`, op * 0.8, 0.12)} renderOrder={7} />
</group>);
const texMacia = () => pinta("pMacia", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.5, "rgba(255,255,255,0.75)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
/** o véu cinza-azulado de borda macia (sprite com mistura normal, sem flash) */
export const Veu: React.FC<{ p: Vec3; r: number; a: number; k: string; cor?: string }> = ({ p, r, a, k, cor = CP.veu }) => {
  if (a <= 0.003) return null;
  const m = mat(`pVeu${k}`, () => new THREE.SpriteMaterial({ map: texMacia(), transparent: true, depthWrite: false, depthTest: false })) as THREE.SpriteMaterial;
  m.color.set(cor); m.opacity = Math.min(1, a);
  return <sprite position={p} scale={[2 * r, 2 * r, 1]} material={m} renderOrder={9} />;
};

// =====================================================================================================================
// SINAIS 3D dos planos com o Palito (no plano local xy, de frente para +z; use o quaternion da câmera)
// =====================================================================================================================
/** linhas de impacto do estalo: `n` traços saindo do ponto (0,0) nas direções `angs` (graus, 0 = +x), de r0 a r0 + L */
export const LinhasImpacto: React.FC<{ p: Vec3; q: THREE.Quaternion; angs: number[]; r0: number; L: number; esp: number; op: number; k: string; cor?: string }> = ({ p, q, angs, r0, L, esp, op, k, cor = CP.mant }) => (op <= 0.01 || L <= 1e-5 ? null : <group position={p} quaternion={q}>
  {angs.map((g, i) => { const a = (g * PI) / 180, rm = r0 + L / 2; return <mesh key={i} geometry={capsulaG(0.5, 1)} position={[rm * Math.cos(a), rm * Math.sin(a), 0]} rotation={[0, 0, a - PI / 2]} scale={[esp, Math.max(1e-4, L - esp) , esp * 0.6]} material={luzP(`li${k}`, cor, 1.5, op)} renderOrder={9} />; })}
  <Halo3D p={[(r0 + L * 0.4) * Math.cos((angs[Math.floor(angs.length / 2)] * PI) / 180), (r0 + L * 0.4) * Math.sin((angs[Math.floor(angs.length / 2)] * PI) / 180), 0]} r={L * 1.1} cor={cor} a={0.3 * op} k={`liH${k}`} />
</group>);
/** o check menta (✓) que cresce do canto de baixo */
export const Check: React.FC<{ p: Vec3; q: THREE.Quaternion; s: number; k: number; kk: string }> = ({ p, q, s, k, kk }) => {
  if (k <= 0.005 || s <= 1e-5) return null;
  const a = c01(k / 0.4), b = c01((k - 0.4) / 0.6), m = luzP(`chk${kk}`, CP.menta, 1.4, 1);
  const p0 = [-0.42, 0.02], p1 = [-0.12, -0.3], p2 = [0.5, 0.42];
  const seg = (A: number[], Bp: number[], f: number, i: number) => { if (f <= 0.01) return null; const dx = (Bp[0] - A[0]) * f, dy = (Bp[1] - A[1]) * f, L = Math.hypot(dx, dy); return <mesh key={i} geometry={capsulaG(0.5, 1)} position={[A[0] + dx / 2, A[1] + dy / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx) - PI / 2]} scale={[0.14, Math.max(1e-3, L), 0.1]} material={m} renderOrder={9} />; };
  return (<group position={p} quaternion={q} scale={s * (0.85 + 0.15 * k)}>
    <mesh geometry={G("pChkDisco", () => new THREE.CircleGeometry(1, 48))} position={[0, 0, -0.06]} scale={0.78 * Math.min(1, k * 1.6)} material={brilhoM(`chkD${kk}`, CP.noiteL, 0.75, 0.1)} renderOrder={8} />
    <mesh geometry={toro(0.78, 0.04, 2 * PI, 64)} position={[0, 0, -0.05]} scale={Math.min(1, k * 1.6)} material={m} renderOrder={9} />
    {seg(p0, p1, a, 0)}{seg(p1, p2, b, 1)}
    <Halo3D p={[0, 0, 0]} r={1.2} cor={CP.menta} a={0.3 * k} k={`chkH${kk}`} />
  </group>);
};
/** a cruz médica menta simples (com disco azul-noite e aro menta) */
export const CruzMedica: React.FC<{ p: Vec3; q: THREE.Quaternion; s: number; k: number; kk: string; giro?: number }> = ({ p, q, s, k, kk, giro = 0 }) => (k <= 0.005 || s <= 1e-5 ? null : <group position={p} quaternion={q} scale={s * k}>
  <group rotation={[0, giro, 0]}>
    <mesh geometry={G("pCruzD", () => new THREE.CylinderGeometry(1, 1, 0.16, 48))} rotation={[PI / 2, 0, 0]} material={brilhoM(`cruzD${kk}`, CP.noiteL, 0.92, 0.12)} renderOrder={8} />
    <mesh geometry={toro(1, 0.06, 2 * PI, 64)} position={[0, 0, 0.06]} material={luzP(`cruz${kk}`, CP.menta, 1.3, 1)} renderOrder={9} />
    <mesh geometry={G("pCruzV", () => new THREE.BoxGeometry(0.42, 1.2, 0.22))} position={[0, 0, 0.12]} material={luzP(`cruz${kk}`, CP.menta, 1.3, 1)} renderOrder={9} />
    <mesh geometry={G("pCruzH", () => new THREE.BoxGeometry(1.2, 0.42, 0.22))} position={[0, 0, 0.12]} material={luzP(`cruz${kk}`, CP.menta, 1.3, 1)} renderOrder={9} />
  </group>
  <Halo3D p={[0, 0, 0]} r={1.8} cor={CP.menta} a={0.3 * k} k={`cruzH${kk}`} />
</group>);
/** ondas de dor coral: arcos que saem do ponto (0,0) para os dois lados e somem; `ph` 0–1 = fase de cada onda */
export const OndasDor: React.FC<{ p: Vec3; q: THREE.Quaternion; R: number; fases: number[]; op: number; k: string }> = ({ p, q, R, fases, op, k }) => (op <= 0.01 ? null : <group position={p} quaternion={q}>
  {fases.map((ph, i) => { const r = R * (0.35 + 0.75 * ph), o = op * Math.sin(PI * c01(ph)); return [0, PI].map((rot, j) => <mesh key={`${i}${j}`} geometry={toro(1, 0.05, PI * 0.55, 32)} rotation={[0, 0, rot - PI * 0.275]} scale={r} material={luzP(`od${k}${i}`, CP.coral, 1.3, o)} renderOrder={9} />); })}
</group>);
const geoEstrela = () => G("pEstrela", () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5, r = i % 2 ? 0.42 : 1; const x = r * Math.cos(a), y = r * Math.sin(a); if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3 }); });
/** estrelinhas de tontura girando em volta de um ponto (anel inclinado) */
export const Estrelinhas: React.FC<{ c: Vec3; q: THREE.Quaternion; R: number; s: number; giro: number; op: number; k: string; n?: number }> = ({ c, q, R, s, giro, op, k, n = 3 }) => (op <= 0.01 ? null : <group position={c} quaternion={q}>
  {Array.from({ length: n }, (_, i) => { const a = giro + (2 * PI * i) / n, x = R * Math.cos(a), z = R * Math.sin(a) * 0.45, y = R * 0.18 * Math.sin(a); return <group key={i} position={[x, y, z]} rotation={[0, 0, a * 1.5]} scale={s * (0.85 + 0.15 * Math.sin(a))}>
    <mesh geometry={geoEstrela()} position={[0, 0, -0.11]} material={luzP(`est${k}`, CP.mant, 1.2, op)} renderOrder={9} />
  </group>; })}
  <Halo3D p={[0, 0, 0]} r={R * 1.2} cor={CP.mant} a={0.15 * op} k={`estH${k}`} />
</group>);
const texFaixa = () => pinta("pFaixa", 256, 64, (g) => { const im = g.createImageData(256, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) { const ax = Math.min(1, Math.min(x, 255 - x) / 70), ay = Math.min(1, Math.min(y, 63 - y) / 18), a = Math.round(255 * ax * ay * (0.85 + 0.15 * Math.sin(x * 0.12 + y * 0.3))), i = 4 * (y * 256 + x); im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a; } g.putImageData(im, 0, 0); });
/** a faixa cinza-azulada translúcida da visão falhando (borda macia larga nos 4 lados) */
export const FaixaVisao: React.FC<{ p: Vec3; q: THREE.Quaternion; w: number; h: number; op: number; k: string }> = ({ p, q, w, h, op, k }) => {
  if (op <= 0.005) return null;
  const m = mat(`pFx${k}`, () => new THREE.MeshBasicMaterial({ map: texFaixa(), color: CP.veu, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })) as THREE.MeshBasicMaterial;
  m.opacity = op;
  return <mesh geometry={G("pFxG", () => new THREE.PlaneGeometry(1, 1))} position={p} quaternion={q} scale={[w, h, 1]} material={m} renderOrder={10} />;
};
/** a mesa azul-noite (esconde o Palito abaixo da cintura na S09 e no close) */
export const Mesa: React.FC<{ p: Vec3; w: number; d: number; h: number }> = ({ p, w, d, h }) => (<group position={p}>
  <mesh geometry={G(`pMesa${w}_${d}`, () => new THREE.BoxGeometry(w, 0.06, d))} position={[0, h, 0]} material={mat("pMesaT", () => new THREE.MeshPhysicalMaterial({ color: "#26355F", roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 }))} />
  <mesh geometry={G(`pMesaF${w}_${h}`, () => new THREE.BoxGeometry(w * 0.98, h, 0.04))} position={[0, h / 2, d / 2 - 0.03]} material={mat("pMesaF", () => new THREE.MeshPhysicalMaterial({ color: "#18234A", roughness: 0.5 }))} />
  <mesh geometry={G(`pMesaB${w}`, () => new THREE.BoxGeometry(w, 0.012, 0.012))} position={[0, h + 0.035, d / 2]} material={luzP("mesaB", "#5B74C2", 0.6, 1)} />
</group>);
export { G, bola, c01, hash, mat, mix, Halo3D };
