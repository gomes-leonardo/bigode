// KIT CABELO BRANCO (Short "Arrancar CABELO BRANCO faz nascer mais?"): a PINÇA e a TESOURINHA de vidro prateado, o FIO
// (branco #E8E8EC ou castanho-escuro #4A3122) com o BULBO claro em forma de gota na ponta, o CORTE DO COURO CABELUDO em
// vidro pêssego translúcido, o FOLÍCULO em forma de saco (meia casca em corte; pode estreitar, entortar, fechar e ficar
// cinza-claro cicatrizado), a PAPILA/bulbo arredondado no fundo, os MELANÓCITOS em estrela (marrom-dourado → cinza-claro
// parados), os GRÃOZINHOS de melanina (marrom-escuro, instanciados), as LINHAS PONTILHADAS claras entre folículos, a
// SUPERFÍCIE do couro cabeludo vista de cima com os fios castanhos instanciados, a FALHA lisa e o CONTORNO coral fino,
// o VÉU coral de borda macia, a BORDA DO ESPELHO e o ESPELHO de pé. Reaproveita do kit pescoço as linhas de impacto, o
// check menta, a mesa/bancada e os materiais de vidro.
// Tudo é função fechada dos parâmetros (nada acumulado; nenhum Math.random). Unidades dos planos internos: 1 = 1 mm.
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../Planeta3D";
import { G, bola, c01, hash, mat, mix, mixCor, pinta } from "../banho/base";
import { Halo3D } from "../sono/base";
import { geoTemp } from "../maos/base";
import { brilhoM, luzP, tuboVar, vidroP } from "../pescoco/base";
import { texEnv } from "./base";

export const PI = Math.PI;
export const ESCALA_MM = 0.001; // m reais por unidade dos planos internos
// ---------- cores reservadas (nunca trocam de dono) ----------
export const CBr = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** a pele e o couro cabeludo */ pessego: "#F3C9A8", pessegoF: "#D9A07C", pessegoL: "#FBE0C9",
  /** os fios com cor */ castanho: "#4A3122", castanhoL: "#7A5640",
  /** só o fio branco (e os textos sobre ele) */ branco: "#E8E8EC",
  /** os melanócitos */ dourado: "#B07A3A", douradoL: "#E0AE6A",
  /** só a melanina */ melanina: "#5A3A22",
  /** melanócitos parados e folículo cicatrizado */ cinza: "#C9CDD4", cinzaF: "#9EA4AE",
  /** irritação, dano e falha */ coral: "#E0533F", coralL: "#F4A08F",
  /** linhas de impacto do arranco */ mant: "#FFD45C",
  /** alternativa e dica */ menta: "#A8F0C6", mentaF: "#3FAF7E",
  /** pinça, tesourinha e espelho */ prata: "#DCE3EA", prataF: "#8E99A6",
  /** o bulbo (pontinha clara) e a papila */ bulbo: "#F8EFE0", bulboF: "#E6D2B4",
  /** as linhas pontilhadas */ ponto: "#DCE7FF",
} as const;
const V = (a: Vec3) => new THREE.Vector3(...a);
const _Y = new THREE.Vector3(0, 1, 0);
export const quatDir = (d: Vec3) => { const v = V(d); const L = v.length() || 1; return new THREE.Quaternion().setFromUnitVectors(_Y, v.multiplyScalar(1 / L)); };

// ---------- materiais ----------
/** prata polida (vidro prateado): metal com envMap pintado e verniz */
export const matPrata = (k = "a", emis = 0) => { const m = mat(`brPrata${k}`, () => new THREE.MeshPhysicalMaterial({ color: CBr.prata, metalness: 1, roughness: 0.14, envMap: texEnv(), envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.08, emissive: new THREE.Color("#B8C8DA"), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial; m.emissiveIntensity = emis; return m; };
/** fio: verniz com brilho próprio (lê bem sobre o azul-noite) */
export const matFio = (k: string, cor: string, emis = 0.25, op = 1) => { const m = mat(`brFio${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.8, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: emis, transparent: op < 1, opacity: op })) as THREE.MeshPhysicalMaterial; m.color.set(cor); m.emissive.set(cor); m.emissiveIntensity = emis; m.opacity = op; m.transparent = op < 1; return m; };
/** brilhoM do kit pescoço, mas com a cor atualizada a cada quadro (folículo que fica cinza) */
export const brilhoC = (k: string, cor: string, op: number, emis: number, lado: THREE.Side = THREE.FrontSide) => { const m = brilhoM(`brC${k}`, cor, op, emis, lado); m.color.set(cor); m.emissive.set(cor); return m; };
const matLiso = (k: string, cor: string, emis = 0.2, op = 1) => { const m = mat(`brLiso${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: emis, transparent: true, opacity: op })) as THREE.MeshPhysicalMaterial; m.color.set(cor); m.emissive.set(cor); m.emissiveIntensity = emis; m.opacity = op; m.depthWrite = op >= 0.99; return m; };

// ---------- geometrias ----------
const cilU = () => G("brCilU", () => new THREE.CylinderGeometry(1, 1, 1, 14, 1, true));
/** gota: base redonda em y = 0, ponta fina em y = 1 (raio máx 0,5) */
export const geoGota = () => G("brGota", () => { const p: THREE.Vector2[] = []; for (let i = 0; i <= 28; i++) { const y = i / 28; const r = y < 0.45 ? Math.sqrt(Math.max(0, 0.2025 - (y - 0.45) ** 2)) * (0.5 / 0.45) : 0.5 * Math.pow(1 - (y - 0.45) / 0.55, 1.35); p.push(new THREE.Vector2(Math.max(r, i === 28 ? 0.0 : 0.002), y)); } return new THREE.LatheGeometry(p, 32); });
const capU = () => G("brCapU", () => new THREE.CapsuleGeometry(0.5, 1, 6, 14));

/** haste reta de a até b (cilindro com tampas redondas), raio r */
export const Haste: React.FC<{ a: Vec3; b: Vec3; r: number; m: THREE.Material; ordem?: number }> = ({ a, b, r, m, ordem = 3 }) => {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  if (L < 1e-6 || r <= 1e-6) return null;
  const mid: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (<group>
    <mesh geometry={cilU()} position={mid} quaternion={quatDir(d)} scale={[r, L, r]} material={m} renderOrder={ordem} />
    <mesh geometry={bola(12)} position={a} scale={r} material={m} renderOrder={ordem} />
    <mesh geometry={bola(12)} position={b} scale={r} material={m} renderOrder={ordem} />
  </group>);
};

/** o BULBO do fio: gota clara com a base redonda em `p` e a ponta fina na direção `dir` (para dentro do fio) */
export const Bulbo: React.FC<{ p: Vec3; dir: Vec3; s: number; k: string; brilho?: number; cor?: string; op?: number }> = ({ p, dir, s, k, brilho = 0.35, cor = CBr.bulbo, op = 1 }) => (s <= 1e-5 || op <= 0.003 ? null : <group position={p} quaternion={quatDir(dir)}>
  <mesh geometry={geoGota()} scale={[s * 0.85, s * 1.25, s * 0.85]} position={[0, -0.08 * s, 0]} material={matLiso(`bulbo${k}`, cor, brilho, op)} renderOrder={4} />
  <Halo3D p={[0, 0.35 * s, 0]} r={s * 0.9} cor={cor} a={0.18 * op} k={`bulboH${k}`} />
</group>);

/** FIO (tubo pela curva dos pontos), com o BULBO em pts[0] quando `bulbo` > 0 */
export const Fio3D: React.FC<{ pts: Vec3[]; r: number; cor: string; k: string; bulbo?: number; rb?: number; emis?: number; op?: number; ordem?: number }> = ({ pts, r, cor, k, bulbo = 0, rb, emis = 0.3, op = 1, ordem = 4 }) => {
  if (pts.length < 2 || op <= 0.003) return null;
  const q = (x: number) => x.toFixed(4), chave = pts.map((p) => p.map(q).join(",")).join(";") + `_${r}`;
  const g = geoTemp(`brFio${k}`, chave, () => tuboVar(new THREE.CatmullRomCurve3(pts.map(V)), Math.max(8, pts.length * 6), 10, (u) => r * (u > 0.9 ? 1 - 0.5 * (u - 0.9) / 0.1 : 1)));
  const d: Vec3 = [pts[0][0] - pts[1][0], pts[0][1] - pts[1][1], pts[0][2] - pts[1][2]];
  return (<group>
    <mesh geometry={g} material={matFio(k, cor, emis, op)} renderOrder={ordem} />
    {bulbo > 0.003 ? <Bulbo p={[pts[0][0] + d[0] * 0.0, pts[0][1], pts[0][2]]} dir={[-d[0], -d[1], -d[2]]} s={(rb ?? r * 3.2) * bulbo} k={k} op={op} /> : null}
  </group>);
};

// =====================================================================================================================
// PINÇA e TESOURINHA (local: a ponta em (0,0,0), o corpo para +y)
// =====================================================================================================================
/** pinça de vidro prateado: dois braços finos que se juntam atrás; `abre` 0 = pontas encostadas … 1 = abertas */
export const Pinca: React.FC<{ p: Vec3; q: THREE.Quaternion; L: number; abre?: number; k: string; brilho?: number; s?: number }> = ({ p, q, L, abre = 0, k, brilho = 0, s = 1 }) => {
  if (s <= 1e-4) return null;
  const m = matPrata(`pin${k}`, 0.05 + 0.25 * brilho), g = 0.012 * L + 0.07 * L * c01(abre), w = 0.075 * L, e = 0.03 * L;
  const braco = (lado: 1 | -1) => { const a: [number, number] = [lado * g, 0.02 * L], b: [number, number] = [lado * 0.085 * L, 0.92 * L], ang = Math.atan2(b[0] - a[0], b[1] - a[1]), Lb = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return <group key={lado}>
      <mesh geometry={G("brPinB", () => new THREE.BoxGeometry(1, 1, 1, 1, 1, 1))} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation={[0, 0, -ang]} scale={[w * (0.55 + 0.45 * 1), Lb, e]} material={m} renderOrder={6} />
      <mesh geometry={G("brPinP", () => new THREE.CylinderGeometry(0.5, 0.5, 1, 16))} position={[a[0], a[1] - 0.005 * L, 0]} rotation={[PI / 2, 0, 0]} scale={[w * 0.62, e * 1.05, w * 0.62]} material={m} renderOrder={6} />
      <mesh geometry={G("brPinR", () => new THREE.BoxGeometry(1, 1, 1))} position={[(a[0] + b[0]) / 2 + lado * 0.0, 0.5 * L, e * 0.55]} rotation={[0, 0, -ang]} scale={[w * 0.55, 0.16 * L, e * 0.15]} material={brilhoM(`pinR${k}`, CBr.prataF, 0.6, 0.15)} renderOrder={7} />
    </group>; };
  return (<group position={p} quaternion={q} scale={s}>
    {braco(1)}{braco(-1)}
    <mesh geometry={capU()} position={[0, 0.95 * L, 0]} rotation={[0, 0, PI / 2]} scale={[0.1 * L, 0.11 * L, 0.05 * L]} material={m} renderOrder={6} />
    <Halo3D p={[0, 0.4 * L, 0.02 * L]} r={0.35 * L} cor="#CFE0F5" a={0.12 + 0.25 * brilho} k={`pinH${k}`} />
  </group>);
};
const geoLamina = () => G("brLam", () => { const s = new THREE.Shape(); s.moveTo(-0.07, 0); s.quadraticCurveTo(-0.08, -0.55, 0.0, -1); s.quadraticCurveTo(0.05, -0.5, 0.06, 0); s.lineTo(-0.07, 0); return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }); });
/** tesourinha de vidro prateado (lâminas para −y a partir do pivô em (0,0,0); argolas menta para +y); `abre` = meio-ângulo (rad) */
export const Tesourinha: React.FC<{ p: Vec3; q: THREE.Quaternion; s: number; abre: number; k: string; brilho?: number }> = ({ p, q, s, abre, k, brilho = 0 }) => (s <= 1e-5 ? null : <group position={p} quaternion={q} scale={s}>
  {[1, -1].map((l) => <group key={l} rotation={[0, 0, l * abre]}>
    <mesh geometry={geoLamina()} scale={[l, 1, 1]} position={[0, 0, l * 0.025 - 0.015]} material={matPrata(`tes${k}`, 0.05 + 0.3 * brilho)} renderOrder={6} />
    <mesh geometry={G("brTesC", () => new THREE.CylinderGeometry(0.03, 0.03, 0.42, 12))} position={[-l * 0.07, 0.24, l * 0.02]} rotation={[0, 0, l * 0.32]} material={matPrata(`tes${k}`)} renderOrder={6} />
    <mesh geometry={G("brTesA", () => new THREE.TorusGeometry(0.13, 0.032, 12, 32))} position={[-l * 0.16, 0.52, l * 0.02]} material={luzP(`tesA${k}`, CBr.menta, 0.55 + 0.6 * brilho, 1)} renderOrder={6} />
  </group>)}
  <mesh geometry={G("brTesPiv", () => new THREE.CylinderGeometry(0.035, 0.035, 0.1, 16))} rotation={[PI / 2, 0, 0]} material={matPrata(`tesP${k}`)} renderOrder={7} />
  <Halo3D p={[0, -0.3, 0.05]} r={0.5} cor={CBr.menta} a={0.08 + 0.3 * brilho} k={`tesH${k}`} />
</group>);

// =====================================================================================================================
// PELE EM CORTE (planos internos): bloco de vidro pêssego translúcido; a face de corte para +z; o topo (a superfície do
// couro cabeludo) em y = 0, com a epiderme (faixa mais opaca) por cima da derme
// =====================================================================================================================
export const CortePele: React.FC<{ x0: number; x1: number; z0: number; z1: number; y0: number; k: string; op?: number; s?: number }> = ({ x0, x1, z0, z1, y0, k, op = 1, s = 1 }) => {
  if (s <= 1e-4) return null;
  const w = x1 - x0, d = z1 - z0, ep = 0.26;
  return (<group position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} scale={[1, s, 1]}>
    <mesh geometry={G(`brEp${w}_${d}`, () => new THREE.BoxGeometry(w, ep, d))} position={[0, -ep / 2, 0]} material={vidroP(`brEp${k}`, 0.5 * op, 0.16)} renderOrder={1} />
    <mesh geometry={G(`brDe${w}_${d}_${y0}`, () => new THREE.BoxGeometry(w, -y0 - ep, d))} position={[0, (y0 - ep) / 2, 0]} material={vidroP(`brDe${k}`, 0.2 * op, 0.12, CBr.pessegoL)} renderOrder={1} />
    {/* o fio de luz na borda de cima da face de corte (lê o corte) */}
    <mesh geometry={G(`brBorda${w}`, () => new THREE.BoxGeometry(w, 0.03, 0.03))} position={[0, 0, d / 2]} material={luzP(`brBorda${k}`, CBr.pessegoL, 0.8, 0.8 * op)} renderOrder={2} />
  </group>);
};

// =====================================================================================================================
// FOLÍCULO (saco liso; meia casca em corte, aberta para +z) com o topo em `p` (na superfície) e o fundo L abaixo
// =====================================================================================================================
export type FolEstado = { L?: number; r0?: number; rb?: number; estreito?: number; torto?: number; fecha?: number; cinza?: number; op?: number; brilho?: number; meia?: boolean; s?: number };
/** raio do folículo na fração de profundidade u (0 = topo, 1 = fundo) */
export const raioFol = (e: FolEstado, u: number) => {
  const r0 = e.r0 ?? 0.17, rb = e.rb ?? 0.42, es = 1 - 0.45 * (e.estreito ?? 0) - 0.4 * (e.fecha ?? 0);
  const neck = r0 * (1 + 0.25 * u), bulbo = rb * Math.sin(PI * c01((u - 0.68) / 0.32)) ** 0.7, fundo = u > 0.97 ? Math.sqrt(c01((1 - u) / 0.03)) : 1;
  return Math.max(0.004, Math.max(neck * (1 - 0.6 * c01((u - 0.9) / 0.1)), bulbo * (1 - 0.6 * (e.fecha ?? 0))) * es * fundo);
};
/** deslocamento lateral (x) do eixo do folículo torto na fração u */
export const desvioFol = (e: FolEstado, u: number) => (e.torto ?? 0) * (e.L ?? 3.3) * 0.16 * (u * u - 0.35 * Math.sin(PI * u));
/** ponto do eixo do folículo (topo em p) na fração u */
export const eixoFol = (p: Vec3, e: FolEstado, u: number): Vec3 => [p[0] + desvioFol(e, u), p[1] - (e.L ?? 3.3) * u, p[2]];
export const Foliculo: React.FC<{ p: Vec3; e: FolEstado; k: string }> = ({ p, e, k }) => {
  const s = e.s ?? 1, op = e.op ?? 1;
  if (s <= 1e-4 || op <= 0.003) return null;
  const L = e.L ?? 3.3, meia = e.meia ?? true, q = (x: number) => (Math.round(x * 100) / 100).toFixed(2);
  const chave = `${q(L)}_${q(e.r0 ?? 0.17)}_${q(e.rb ?? 0.42)}_${q(e.estreito ?? 0)}_${q(e.torto ?? 0)}_${q(e.fecha ?? 0)}_${meia}`;
  const g = geoTemp(`brFol${k}`, chave, () => {
    const pts: THREE.Vector2[] = []; const n = 44; for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector2(raioFol(e, u), -L * u)); }
    const gg = meia ? new THREE.LatheGeometry(pts, 40, PI / 2, PI) : new THREE.LatheGeometry(pts, 40);
    const P = gg.attributes.position; for (let i = 0; i < P.count; i++) { const u = -P.getY(i) / L; P.setX(i, P.getX(i) + desvioFol(e, u)); }
    gg.computeVertexNormals(); return gg;
  });
  const cz = c01(e.cinza ?? 0), cor = mixCor(CBr.pessegoL, CBr.cinza, cz), corIn = mixCor("#E9A98C", CBr.cinzaF, cz);
  return (<group position={p} scale={s}>
    <mesh geometry={g} material={brilhoC(`fol${k}`, cor, 0.5 * op, 0.22 + 0.4 * (e.brilho ?? 0), THREE.FrontSide)} renderOrder={3} />
    <mesh geometry={g} material={brilhoC(`folIn${k}`, corIn, 0.55 * op, 0.18 + 0.3 * (e.brilho ?? 0), THREE.BackSide)} renderOrder={2} />
  </group>);
};
/** a PAPILA: base arredondada clara em forma de gota no fundo do folículo (de onde o fio nasce), ponta para cima */
export const Papila: React.FC<{ p: Vec3; s: number; k: string; brilho?: number; cinza?: number; op?: number }> = ({ p, s, k, brilho = 0.3, cinza = 0, op = 1 }) => (s <= 1e-5 ? null : <group position={p}>
  <mesh geometry={geoGota()} scale={[s * 1.1, s * 1.35, s * 1.1]} position={[0, -0.55 * s, 0]} material={matLiso(`pap${k}`, mixCor(CBr.bulbo, "#E4E6EA", cinza), brilho, op)} renderOrder={4} />
  <Halo3D p={[0, 0.0, 0.1 * s]} r={s * 1.3} cor={CBr.bulbo} a={(0.12 + 0.2 * brilho) * op} k={`papH${k}`} />
</group>);

// =====================================================================================================================
// MELANÓCITO (estrela lisa: corpo + 6 braços), marrom-dourado → cinza-claro quando para
// =====================================================================================================================
const DIRS_EST: Vec3[] = [[1, 0.15, 0.1], [-0.55, 0.85, 0.15], [-0.6, -0.75, 0.2], [0.35, 0.2, 0.95], [0.25, -0.2, -0.95], [0.5, 0.82, -0.3]];
export const Melanocito: React.FC<{ p: Vec3; s: number; cinza: number; giro?: number; k: string; brilho?: number }> = ({ p, s, cinza, giro = 0, k, brilho = 0 }) => {
  if (s <= 1e-4) return null;
  const cor = mixCor(CBr.dourado, CBr.cinza, c01(cinza)), m = matLiso(`mel${k}`, cor, 0.22 + 0.4 * brilho * (1 - cinza));
  return (<group position={p} rotation={[0.3 * giro, giro, 0.2]} scale={s}>
    <mesh geometry={bola(20)} scale={[0.42, 0.36, 0.38]} material={m} renderOrder={5} />
    {DIRS_EST.map((d, i) => { const L = Math.hypot(...d), u: Vec3 = [d[0] / L, d[1] / L, d[2] / L], l = 0.72 + 0.18 * hash(i, 3); return <mesh key={i} geometry={G("brMelBr", () => new THREE.ConeGeometry(0.17, 1, 14))} position={[u[0] * l * 0.5, u[1] * l * 0.5, u[2] * l * 0.5]} quaternion={quatDir(u)} scale={[1, l, 1]} material={m} renderOrder={5} />; })}
    {DIRS_EST.map((d, i) => { const L = Math.hypot(...d), l = 0.72 + 0.18 * hash(i, 3); return <mesh key={`b${i}`} geometry={bola(10)} position={[(d[0] / L) * l * 0.96, (d[1] / L) * l * 0.96, (d[2] / L) * l * 0.96]} scale={0.05} material={m} renderOrder={5} />; })}
    <Halo3D p={[0, 0, 0]} r={1.1} cor={cor} a={(0.1 + 0.3 * brilho) * (1 - 0.6 * cinza)} k={`melH${k}`} />
  </group>);
};

// =====================================================================================================================
// GRÃOZINHOS de melanina (instanciados): saem de cada melanócito (fontes), vão até o eixo do fio na altura yEntra e sobem
// pelo fio até yTopo. `taxa` = ciclos por segundo; `ativo` 0–1 encolhe todos (param sem sumir de um quadro para o outro)
// =====================================================================================================================
export const Graos: React.FC<{ fontes: Vec3[]; eixo: [number, number]; yEntra: number; yTopo: number; t: number; n?: number; taxa?: number; ativo: number; r?: number; k: string }> = ({ fontes, eixo, yEntra, yTopo, t, n = 60, taxa = 0.55, ativo, r = 0.045, k }) => {
  if (ativo <= 0.003 || !fontes.length) return null;
  const m = matLiso(`grao${k}`, CBr.melanina, 0.12);
  return (<instancedMesh key={`g${k}`} args={[bola(10), m, n]} renderOrder={6} frustumCulled={false} ref={(im) => {
    if (!im) return; const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const f = fontes[i % fontes.length], u = (((t * taxa + hash(i, 7)) % 1) + 1) % 1, s0 = r * (0.7 + 0.6 * hash(i, 8)) * ativo;
      let x: number, y: number, z: number;
      const a: Vec3 = [eixo[0] + 0.05 * (hash(i, 9) - 0.5), yEntra, eixo[1] + 0.05 * (hash(i, 10) - 0.5)];
      if (u < 0.35) { const v = u / 0.35, vv = v * v * (3 - 2 * v); x = mix(f[0], a[0], vv); y = mix(f[1], a[1], vv) + 0.15 * Math.sin(PI * v); z = mix(f[2], a[2], vv); }
      else { const v = (u - 0.35) / 0.65; x = a[0] + 0.03 * Math.sin(9 * v + i); y = mix(yEntra, yTopo, v); z = a[2]; }
      const sc = s0 * Math.min(1, u / 0.08) * Math.min(1, (1 - u) / 0.1);
      o.position.set(x, y, z); o.scale.setScalar(Math.max(1e-5, sc)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }} />);
};

// =====================================================================================================================
// LINHAS PONTILHADAS claras entre dois pontos (arco): `prog` 0–1 = quanto já foi traçado; `op` apaga
// =====================================================================================================================
export const Pontilhado: React.FC<{ a: Vec3; b: Vec3; alt: number; prog: number; op: number; n?: number; r?: number; k: string }> = ({ a, b, alt, prog, op, n = 14, r = 0.05, k }) => {
  if (op <= 0.003 || prog <= 0.001) return null;
  const m = luzP(`pont${k}`, CBr.ponto, 1.0, op);
  return (<group>{Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n, vis = c01((prog * (n + 2) - i) / 2.5); if (vis <= 0.01) return null;
    const p: Vec3 = [mix(a[0], b[0], u), mix(a[1], b[1], u) + alt * Math.sin(PI * u), mix(a[2], b[2], u)];
    return <mesh key={i} geometry={bola(10)} position={p} scale={r * (0.4 + 0.6 * vis)} material={m} renderOrder={8} />;
  })}</group>);
};

// =====================================================================================================================
// SUPERFÍCIE do couro cabeludo vista de cima: o plano pêssego (y = 0) com os fios castanhos instanciados; a FALHA lisa
// (círculo de raio R em c, sem fios: os fios de dentro encolhem para dentro da pele) e o CONTORNO coral fino
// =====================================================================================================================
const FIOS_SUP = (() => { const o: { x: number; z: number; L: number; ax: number; az: number; f: number }[] = []; for (let i = 0; i < 34; i++) for (let j = 0; j < 22; j++) { const h = i * 31 + j; o.push({ x: -7.4 + i * 0.45 + 0.3 * (hash(h, 1) - 0.5), z: -8.6 + j * 0.45 + 0.3 * (hash(h, 2) - 0.5), L: 1.0 + 0.6 * hash(h, 3), ax: 0.35 * (hash(h, 4) - 0.5), az: 0.25 + 0.3 * hash(h, 5), f: 2 * PI * hash(h, 6) }); } return o; })();
const texDisco = () => pinta("brDisco", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.72, "rgba(255,255,255,0.92)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const Superficie: React.FC<{ c: Vec3; R: number; falha: number; contorno: number; lisa?: number; t: number; zMax: number; k: string; op?: number; brilho?: number }> = ({ c, R, falha, contorno, lisa = 0, t, zMax, k, op = 1, brilho = 0 }) => {
  if (op <= 0.003) return null;
  const fios = FIOS_SUP.filter((f) => f.z < zMax - 0.1);
  const m = matFio(`sup${k}`, CBr.castanho, 0.18 + 0.2 * brilho);
  const dM = mat(`brDiscoM${k}`, () => new THREE.MeshPhysicalMaterial({ color: "#FFE6D2", map: texDisco(), transparent: true, depthWrite: false, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color("#F7D2B6"), emissiveIntensity: 0.25 })) as THREE.MeshPhysicalMaterial;
  dM.opacity = 0.55 * c01(falha) * op; dM.emissiveIntensity = 0.2 + 0.35 * lisa;
  return (<group>
    <instancedMesh key={`s${k}${fios.length}`} args={[cilU(), m, fios.length]} renderOrder={4} frustumCulled={false} ref={(im) => {
      if (!im) return; const o = new THREE.Object3D();
      fios.forEach((f, i) => {
        const dd = Math.hypot(f.x - c[0], f.z - c[2]), dentro = c01((R + 0.15 - dd) / 0.5), enc = 1 - c01(falha * 1.25 - (1 - dentro) * 2) * dentro;
        const L = f.L * Math.max(0.0001, enc), bal = 0.04 * Math.sin((2 * PI * t) / (98 / 60) + f.f), d = new THREE.Vector3(f.ax + bal, 1, f.az).normalize();
        o.position.set(f.x + d.x * L / 2, d.y * L / 2, f.z + d.z * L / 2); o.quaternion.setFromUnitVectors(_Y, d); o.scale.set(0.055 * Math.min(1, enc * 3), L, 0.055 * Math.min(1, enc * 3)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    }} />
    {falha > 0.003 ? <mesh geometry={G("brDiscoG", () => new THREE.CircleGeometry(1, 64))} position={[c[0], 0.012, c[2]]} rotation={[-PI / 2, 0, 0]} scale={R * 1.08} material={dM} renderOrder={3} /> : null}
    {contorno > 0.003 ? <group position={[c[0], 0.03, c[2]]} rotation={[-PI / 2, 0, 0]} scale={R * (0.9 + 0.1 * contorno)}>
      <mesh geometry={G("brAnel", () => new THREE.TorusGeometry(1, 0.018, 10, 96))} material={luzP(`anel${k}`, CBr.coral, 1.4, c01(contorno) * op)} renderOrder={6} />
    </group> : null}
    {contorno > 0.003 ? <Halo3D p={[c[0], 0.05, c[2]]} r={R * 1.25} cor={CBr.coral} a={0.12 * contorno} k={`anelH${k}`} /> : null}
  </group>);
};

// =====================================================================================================================
// ESPELHO: a BORDA (barra prateada presa à câmera, "só a borda aparece") e o ESPELHO DE PÉ
// =====================================================================================================================
export const BordaEspelho: React.FC<{ p: Vec3; q: THREE.Quaternion; w: number; h: number; k: string; brilho?: number }> = ({ p, q, w, h, k, brilho = 0 }) => (<group position={p} quaternion={q}>
  <mesh geometry={G("brBordaE", () => new THREE.BoxGeometry(1, 1, 1))} scale={[w, h, w * 0.6]} material={matPrata(`borda${k}`, 0.05 + 0.15 * brilho)} renderOrder={9} />
  <mesh geometry={G("brBordaF", () => new THREE.BoxGeometry(1, 1, 1))} position={[w * 0.42, 0, w * 0.32]} scale={[w * 0.12, h, w * 0.05]} material={luzP(`bordaF${k}`, "#EAF2FF", 0.7 + 0.4 * brilho, 0.85)} renderOrder={10} />
</group>);
export const EspelhoPe: React.FC<{ p: Vec3; rotY: number; w: number; h: number; k: string; brilho?: number; s?: number }> = ({ p, rotY, w, h, k, brilho = 0, s = 1 }) => {
  if (s <= 1e-4) return null;
  const m = matPrata(`esp${k}`, 0.05 + 0.15 * brilho), b = 0.045;
  const vidro = mat(`brEspV${k}`, () => new THREE.MeshPhysicalMaterial({ color: "#3A4E86", metalness: 0.9, roughness: 0.06, envMap: texEnv(), envMapIntensity: 1.2, clearcoat: 1, emissive: new THREE.Color("#22305E"), emissiveIntensity: 0.3 })) as THREE.MeshPhysicalMaterial;
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh geometry={G(`brEspG${w}_${h}`, () => new THREE.PlaneGeometry(w, h))} position={[0, h / 2 + 0.25, 0]} material={vidro} />
    <mesh geometry={G(`brEspFaixa`, () => new THREE.PlaneGeometry(1, 1))} position={[-w * 0.12, h * 0.62 + 0.25, 0.005]} rotation={[0, 0, -0.5]} scale={[w * 0.18, h * 0.9, 1]} material={brilhoM(`espF${k}`, "#DDE8FF", 0.12 + 0.12 * brilho, 0.5)} />
    {[[0, h + 0.25, w + b, b], [0, 0.25, w + b, b]].map(([x, y, ww, hh], i) => <mesh key={i} geometry={G("brEspB", () => new THREE.BoxGeometry(1, 1, 1))} position={[x, y, 0.01]} scale={[ww, hh, b]} material={m} />)}
    {[-1, 1].map((l) => <mesh key={l} geometry={G("brEspB", () => new THREE.BoxGeometry(1, 1, 1))} position={[l * w / 2, h / 2 + 0.25, 0.01]} scale={[b, h + b, b]} material={m} />)}
    {[-1, 1].map((l) => <mesh key={`p${l}`} geometry={G("brEspB", () => new THREE.BoxGeometry(1, 1, 1))} position={[l * w * 0.38, 0.13, -0.05]} rotation={[0.25, 0, 0]} scale={[0.03, 0.3, 0.03]} material={m} />)}
  </group>);
};
export { Halo3D, c01, mix, mixCor, hash, G, bola };
