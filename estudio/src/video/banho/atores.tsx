// Atores do Short "banho": as partículas do dia (poeira, fuligem, pólen, suor seco), os flocos de pele e a ilha de pele,
// as gotas de suor e óleo (mel translúcido), as bactérias (cápsulas VERDE-LIMÃO, a cor reservada), o ácaro creme de oito
// patas, as bolinhas de cocô, a narina estilizada (túnel, sem rosto) e a mesa posta. Nenhum humano, nenhum rosto.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, mix } from "../papel/base";
import { G, Inst, Pc, Seg, bola, casca, cascaI, cil, cor, cx, liso, mat, pinta } from "../mosca/base";
import { materialMadeira } from "../cachorro/quarto";
import { CREME, CREME_S, LIMAO, LIMAO_L, MEL, MEL_L, MEL_S, PELE, texLonge, yT } from "./tecido";

/** contorno com espessura em unidades do MUNDO para uma peça de escala s */
export const kS = (e: number, s: number, c: string = N.tinta) => casca(Math.max(0.004, Math.round((e / s) * 500) / 500), c);
const brilho = (c: string, r = 0.15, a = 1) => mat(`bbr${c}_${r}_${a}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r, transparent: a < 1, opacity: a, depthWrite: a >= 1 }));
const gauss = (i: number, j: number) => Math.sqrt(-2 * Math.log(Math.max(1e-4, hash(i, j)))) * Math.cos(6.283 * hash(i, j + 0.5));

// ---------- partículas do dia ----------
const gGrao = (v: number) => G(`bgrao${v}`, () => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.66 + 0.55 * hash(Math.round(x * 9) + v * 13, Math.round(y * 9) * 3 + Math.round(z * 9)); p.setXYZ(i, x * k, y * k * 0.78, z * k); } g.computeVertexNormals(); return g; });
const gCristal = () => G("bcristal", () => { const g = new THREE.OctahedronGeometry(1, 0); g.scale(0.62, 1.25, 0.62); return g; });
export const COR_P = { poeira: "#A99A84", fuligem: "#3E352D", polen: "#E4CB8A", cristal: "#FFFDF4" };
const M_P = [() => cor(COR_P.poeira, 0.95), () => cor(COR_P.fuligem, 0.9), () => cor(COR_P.polen, 0.7), () => brilho(COR_P.cristal, 0.18, 0.9)];
const PESO_P = [0.5, 0.22, 0.1, 0.18];
const G_P = [() => gGrao(0), () => gGrao(1), () => bola(12), () => gCristal()];
export type ChuvaP = { /** segundos desde o começo da chuva */ t: number; n?: number; seed?: number; area?: [number, number, number, number]; /** as partículas pousam espalhadas ao longo de `dur` s */ dur?: number; vel?: number; esc?: number; /** montinho: [x, z, raio, altura] */ monte?: [number, number, number, number]; /** fração que já estava pousada antes de t = 0 */ antes?: number };
/** chuva de partículas do dia: caem devagar, pousam na trama e ficam grudadas */
export const Chuva: React.FC<ChuvaP> = ({ t, n = 200, seed = 1, area = [-40, 40, -60, 24], dur = 3, vel = 22, esc = 1, monte, antes = 0 }) => (
  <>
    {[0, 1, 2, 3].map((tp) => (
      <Inst key={tp} g={G_P[tp]()} m={M_P[tp]()} k={cascaI(0.05)} n={Math.floor(n * PESO_P[tp])} f={(j, o) => {
        const i = j + tp * 1000, s = esc * (0.3 + 0.6 * hash(i, seed + 3) ** 1.6) * (tp === 1 ? 0.75 : tp === 2 ? 0.8 : 1), tl = hash(i, seed + 4) < antes ? -1 : hash(i, seed + 5) * dur;
        let x = area[0] + hash(i, seed) * (area[1] - area[0]), z = area[2] + hash(i, seed + 1) * (area[3] - area[2]), h = 0;
        if (monte) { const gx = gauss(i, seed), gz = gauss(i, seed + 9), r2 = gx * gx + gz * gz; x = monte[0] + gx * monte[2]; z = monte[1] + gz * monte[2]; h = monte[3] * Math.exp(-r2 * 0.7) * (0.25 + 0.75 * hash(i, seed + 6)); }
        const q = Math.max(0, tl - t), y = yT(x, z) + s * 0.55 + h + vel * q;
        o.position.set(x + 0.9 * Math.sin(q * 2.1 + i) * Math.min(1, q), y, z + 0.6 * Math.cos(q * 1.7 + i * 2) * Math.min(1, q)); o.rotation.set(i + q * 2.2, i * 2.3 + q * 1.6, i * 0.7); o.scale.setScalar(s);
      }} />
    ))}
  </>
);
type Tr = { p: Vec3; s?: number; r?: Vec3 };
/** poeira: grão anguloso */
export const Poeira: React.FC<Tr> = ({ p, s = 1, r }) => <Pc g={gGrao(0)} m={mat("bpoeiraH", () => new THREE.MeshStandardMaterial({ color: COR_P.poeira, roughness: 0.95, flatShading: true }))} k={kS(0.09, s)} p={p} r={r} s={s} />;
/** pólen: bolinha espinhosa */
export const Polen: React.FC<Tr> = ({ p, s = 1, r }) => (
  <group position={p} rotation={r} scale={s}>
    <Pc g={bola(28)} m={cor(COR_P.polen, 0.6)} k={kS(0.09, s)} />
    <Inst g={G("bespinho", () => { const g = new THREE.ConeGeometry(0.11, 0.42, 7); g.translate(0, 0.21, 0); return g; })} m={cor("#C9A148", 0.6)} k={cascaI(0.022)} n={64} f={(i, o) => { const y = 1 - (2 * (i + 0.5)) / 64, rr = Math.sqrt(1 - y * y), a = i * 2.39996; o.position.set(rr * Math.cos(a) * 0.97, y * 0.97, rr * Math.sin(a) * 0.97); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), o.position.clone().normalize()); }} />
  </group>
);
/** fuligem: pó escuro em cacho */
export const Fuligem: React.FC<Tr> = ({ p, s = 1, r }) => (
  <group position={p} rotation={r} scale={s}>
    <Inst g={bola(12)} m={cor(COR_P.fuligem, 0.9)} k={cascaI(0.05)} n={26} f={(i, o) => { const a = i * 2.4, rr = 0.2 + 0.68 * hash(i, 5) ** 0.7; o.position.set(rr * Math.cos(a), (hash(i, 6) - 0.4) * 0.9, rr * Math.sin(a)); o.scale.setScalar(0.2 + 0.24 * hash(i, 7)); }} />
  </group>
);
/** suor seco: cristalzinho */
export const SuorSeco: React.FC<Tr> = ({ p, s = 1, r }) => (
  <group position={p} rotation={r} scale={s}>
    {[[0, 0, 0, 1, 0.1, 0.2], [0.5, -0.2, 0.2, 0.62, 0.7, -0.5], [-0.45, -0.25, -0.15, 0.7, -0.6, 0.4], [0.1, -0.35, -0.5, 0.5, 0.2, 1.1]].map(([x, y, z, e, rx, rz], i) => <Pc key={i} g={gCristal()} m={brilho(COR_P.cristal, 0.12, 0.88)} k={kS(0.07, s * e, "#8A7658")} p={[x, y, z]} r={[rx, i, rz]} s={e} />)}
  </group>
);

// ---------- flocos de pele ----------
const gFloco = (v: number) => G(`bfloco${v}`, () => { const g = new THREE.SphereGeometry(1, 20, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rad = 0.74 + 0.2 * Math.sin(a * 3 + v * 2.1) + 0.1 * Math.sin(a * 7 + v) + 0.05 * Math.sin(a * 13 + v * 5), X = x * rad, Z = z * rad * (0.72 + 0.1 * v); p.setXYZ(i, X, y * 0.085 + 0.2 * X * X - 0.1 * Z * Z + 0.04 * Math.sin(X * 6 + Z * 5), Z); } g.computeVertexNormals(); return g; });
const mFloco = () => cor(PELE, 0.95), kFloco = () => cascaI(0.045, "#8C6A4E");
const mVerniz = () => mat("bverniz", () => new THREE.MeshStandardMaterial({ color: MEL, roughness: 0.06, transparent: true, opacity: 0.5, depthWrite: false }));
const mGota = () => mat("bgota", () => new THREE.MeshStandardMaterial({ color: MEL, roughness: 0.05, transparent: true, opacity: 0.8, emissive: MEL, emissiveIntensity: 0.18 }));
export type FlocoDef = { x: number; z: number; tp: number; s: number; ry: number };
export const flocosDe = (n: number, seed: number, area: [number, number, number, number], dur: number, tam: [number, number] = [1.1, 2.1], t0 = 0): FlocoDef[] => Array.from({ length: n }, (_, i) => ({ x: area[0] + hash(i, seed) * (area[1] - area[0]), z: area[2] + hash(i, seed + 1) * (area[3] - area[2]), tp: t0 + hash(i, seed + 2) * dur, s: tam[0] + (tam[1] - tam[0]) * hash(i, seed + 3), ry: hash(i, seed + 4) * 6.28 }));
/** flocos de pele: caem como neve, pousam na trama; `molha(i)` (0..1) cobre o floco de suor e óleo (vira um prato brilhante) */
export const Flocos: React.FC<{ fl: FlocoDef[]; t: number; vel?: number; molha?: (i: number, f: FlocoDef) => number; /** altura de onde eles nascem (acima disso ficam escondidos) */ teto?: number }> = ({ fl, t, vel = 8, molha, teto = 1e9 }) => {
  const pose = (f: FlocoDef, i: number, o: THREE.Object3D, e = 1) => { const q = Math.max(0, f.tp - t); o.position.set(f.x + 1.6 * Math.sin(q * 1.3 + i) * Math.min(1, q), yT(f.x, f.z) + 0.2 * f.s + vel * q, f.z + 1.1 * Math.cos(q * 1.1 + i * 2) * Math.min(1, q)); o.rotation.set(0.12 * Math.sin(i * 3) + Math.min(1, q) * 0.9 * Math.sin(q * 2.3 + i), f.ry + q * 0.5, 0.12 * Math.cos(i * 5) + Math.min(1, q) * 0.8 * Math.cos(q * 1.9 + i)); o.scale.setScalar(vel * q > teto ? 0.0001 : f.s * e); };
  return (
    <>
      {[0, 1, 2].map((v) => { const L = fl.map((f, i) => [f, i] as const).filter(([, i]) => i % 3 === v); return L.length ? (
        <React.Fragment key={v}>
          <Inst g={gFloco(v)} m={mFloco()} k={kFloco()} n={L.length} f={(j, o) => pose(L[j][0], L[j][1], o)} />
          {molha ? <Inst g={gFloco(v)} m={mVerniz()} n={L.length} sombra={false} ordem={2} f={(j, o) => { const w = molha(L[j][1], L[j][0]); pose(L[j][0], L[j][1], o, 1.05); o.position.y += 0.07; if (w < 0.02) o.scale.setScalar(0.0001); else o.scale.multiplyScalar(0.3 + 0.7 * w); }} /> : null}
        </React.Fragment>) : null; })}
      {molha ? <Inst g={bola(14)} m={mGota()} k={cascaI(0.04, MEL_S)} n={fl.length} sombra={false} ordem={3} f={(i, o) => { const f = fl[i], w = molha(i, f); pose(f, i, o); o.rotation.set(0, 0, 0); o.position.y += 0.2 * f.s; o.position.x += 0.25 * f.s * Math.sin(i * 7); const e = w < 0.02 ? 0.0001 : f.s * 0.34 * (0.4 + 0.6 * w); o.scale.set(e, e * 0.6, e); }} /> : null}
    </>
  );
};
/** um floco solto (herói) */
export const Floco: React.FC<Tr & { v?: number; molhado?: number }> = ({ p, s = 1, r, v = 0, molhado = 0 }) => (
  <group position={p} rotation={r} scale={s}>
    <Pc g={gFloco(v)} m={mFloco()} k={kS(0.07, s, "#8C6A4E")} />
    {molhado > 0.02 ? <mesh geometry={gFloco(v)} material={mVerniz()} scale={1.04} position={[0, 0.03, 0]} renderOrder={2} /> : null}
  </group>
);
/** mancha de suor e óleo (mel translúcido) deitada numa superfície */
export const ManchaMel: React.FC<{ p: Vec3; r?: Vec3; s?: Vec3 }> = ({ p, r, s = [1, 1, 1] }) => <mesh geometry={gFloco(1)} material={mat("bmanchaMel", () => new THREE.MeshStandardMaterial({ color: MEL, roughness: 0.1, transparent: true, opacity: 0.62, depthWrite: false }))} position={p} rotation={r} scale={s} renderOrder={2} />;
/** gota de suor/óleo: mel translúcido com brilho */
export const Gota: React.FC<{ p: Vec3; s?: number; a?: number }> = ({ p, s = 1, a = 0.66 }) => s < 0.02 ? null : (
  <group position={p} scale={[s, s * a, s]}>
    <mesh geometry={bola(28)} material={mGota()} castShadow renderOrder={3} />
    <mesh geometry={bola(28)} material={kS(0.07, s, MEL_S)} />
    <mesh geometry={bola(12)} material={liso(MEL_L, 0.55)} scale={0.55} position={[0.12, -0.1, 0.1]} renderOrder={4} />
    <mesh geometry={bola(10)} material={liso("#FFFBEA")} scale={[0.2, 0.13, 0.12]} position={[-0.42, 0.5, 0.62]} rotation={[0, 0, 0.5]} renderOrder={5} />
  </group>
);

// ---------- ilha de pele ----------
const texPele = () => pinta("bpele", 512, 512, (g, r) => {
  g.fillStyle = PELE; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,240,220,0.18)" : "rgba(170,120,90,0.12)"; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 2.4, 0, 7); g.fill(); }
  [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((a, f) => { for (let k = -14; k < 28; k++) { // sulcos: três famílias de linhas a 60° (o desenho em losangos da pele)
    g.beginPath(); for (let s = -700; s <= 700; s += 18) { const w = 5 * Math.sin(s * 0.021 + k * 1.3 + f), x = 256 + s * Math.cos(a) - (k * 44 + w) * Math.sin(a), y = 256 + s * Math.sin(a) + (k * 44 + w) * Math.cos(a); if (s === -700) g.moveTo(x, y); else g.lineTo(x, y); }
    g.strokeStyle = "rgba(170,120,90,0.42)"; g.lineWidth = 2.8; g.stroke(); g.strokeStyle = "rgba(255,238,220,0.35)"; g.lineWidth = 1.2; g.translate(1.6, 2.2); g.stroke(); g.translate(-1.6, -2.2); } });
}, true);
const mPele = () => mat("bpeleM", () => { const t = texPele().clone(); t.repeat.set(4, 2); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.2, roughness: 0.82 }); });
const gIlha = () => G("bilha", () => { const g = new THREE.SphereGeometry(1, 72, 40); g.rotateZ(Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.08 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 11) + 0.03 * Math.sin(a * 23); p.setXYZ(i, x * k, Math.sign(y) * Math.abs(y) ** 0.6, z * k); } g.computeVertexNormals(); return g; });
/** ilha de pele: laje bege com sulcos (de onde as escamas se soltam) */
export const IlhaPele: React.FC<{ p: Vec3; s?: Vec3; r?: Vec3 }> = ({ p, s = [24, 2.6, 15], r }) => <Pc g={gIlha()} m={mPele()} k={casca(0.012)} p={p} r={r} s={s} />;

// ---------- bactérias: cápsulas verde-limão (cor de código), sem rosto ----------
const gCaps = () => G("bcaps", () => new THREE.CapsuleGeometry(0.5, 1.1, 8, 18));
export type Bac = { p: Vec3; r?: Vec3; s?: number };
export const Bacteria: React.FC<Bac> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <Pc g={gCaps()} m={cor(LIMAO, 0.38)} k={kS(0.07, s)} />
    <mesh geometry={gCaps()} material={liso(LIMAO_L, 0.85)} scale={[0.28, 0.62, 0.2]} position={[-0.2, 0.12, 0.38]} renderOrder={2} />
  </group>
);
/** pontinhos verde-limão espalhados (bactérias vistas de longe) */
export const Pontos: React.FC<{ n: number; seed?: number; area: [number, number, number, number]; s?: number; t?: number; k?: number }> = ({ n, seed = 3, area, s = 0.5, t = 0, k = 1 }) => (
  <Inst g={gCaps()} m={cor(LIMAO, 0.38)} k={cascaI(0.09)} n={n} f={(i, o) => { const x = area[0] + hash(i, seed) * (area[1] - area[0]), z = area[2] + hash(i, seed + 1) * (area[3] - area[2]); o.position.set(x + 0.2 * Math.sin(t * 2 + i), yT(x, z) + 0.45 * s, z); o.rotation.set(0.2 * Math.sin(t * 3 + i * 2), hash(i, seed + 2) * 6.28, Math.PI / 2); o.scale.setScalar(hash(i, seed + 3) < k ? s * (0.8 + 0.4 * hash(i, seed + 4)) : 0.0001); }} />
);

// ---------- o ácaro: creme, oito patas, sem olhos ----------
const texAcaro = () => pinta("bacaroT", 512, 256, (g) => { g.fillStyle = CREME; g.fillRect(0, 0, 512, 256); g.strokeStyle = "rgba(170,140,90,0.42)"; g.lineWidth = 1.6; for (let y = 4; y < 256; y += 7) { g.beginPath(); for (let x = 0; x <= 512; x += 8) { const yy = y + 3 * Math.sin(x * 0.05 + y * 0.3) + 2 * Math.sin(x * 0.13); if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); } }, true);
const SIL = "#5B4936";
export type AcaroP = { p: Vec3; ry?: number; s?: number; /** fase do passo (rad) e quanto anda (0..1) */ fase?: number; anda?: number; /** fase da mastigação */ masca?: number; /** silhueta escura (contra a luz) */ sil?: boolean; /** corpo empinado (sentado à mesa) 0..1 */ senta?: number; /** quanto cada pata levanta (contador de patas) */ bate?: number[]; /** inclinação extra do corpo */ rx?: number };
export const A_ZP = [3.0, 1.5, -0.7, -2.3], A_ANG = [0.98, 0.4, -0.5, -1.02];
/** ponta da pata k (0..3, da frente para trás) do lado sg, no referencial do ácaro */
export const pataDe = (sg: number, k: number): Vec3 => [sg * (2.5 + 5.4 * Math.cos(A_ANG[k])), 0, A_ZP[k] + 5.4 * Math.sin(A_ANG[k])];
export const Acaro: React.FC<AcaroP> = ({ p, ry = 0, s = 1, fase = 0, anda = 0, masca = 0, sil = false, senta = 0, bate, rx = 0 }) => {
  const M = (c: string, r = 0.6) => (sil ? liso(SIL) : cor(c, r)), K = (e: number) => (sil ? null : kS(e, s)), mCorpo = sil ? liso(SIL) : mat("bacaroM", () => new THREE.MeshStandardMaterial({ map: texAcaro(), roughness: 0.5 }));
  const bob = 0.12 * Math.sin(fase * 2) * anda, mc = Math.sin(masca), incl = -0.62 * senta + rx;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      {[-1, 1].flatMap((sg) => [0, 1, 2, 3].map((k) => {
        const idx = (sg > 0 ? 4 : 0) + k, ph = fase + (k % 2 ? Math.PI : 0) + (sg > 0 ? Math.PI : 0), F0 = pataDe(sg, k), lev = bate?.[idx] ?? 0;
        const A: Vec3 = [sg * 2.5, 2.7 + (k < 2 ? 3.2 * senta * (1 - k * 0.4) : 0), A_ZP[k] - (k < 2 ? 1.2 * senta : 0)], F: Vec3 = [F0[0] * (1 - 0.25 * senta * (k < 2 ? 1 : 0)), anda * 0.9 * Math.max(0, Math.sin(ph)) + lev * 1.7 + (k < 2 ? 4.6 * senta : 0), F0[2] + anda * 1.0 * Math.cos(ph) + lev * 0.5 * (k < 2 ? 1 : -1)];
        const Kn: Vec3 = [mix(A[0], F[0], 0.42) + sg * 0.5, Math.max(A[1], F[1]) + 1.9 + lev * 0.6, mix(A[2], F[2], 0.42)], Q: Vec3 = [mix(Kn[0], F[0], 0.6), mix(Kn[1], F[1], 0.5) + 0.5, mix(Kn[2], F[2], 0.6)];
        return (<React.Fragment key={idx}><Seg a={A} b={Kn} r={0.52} r2={0.42} m={M(CREME_S)} k={K(0.07)} /><Seg a={Kn} b={Q} r={0.4} r2={0.3} m={M(CREME_S)} k={K(0.07)} /><Seg a={Q} b={F} r={0.3} r2={0.17} m={M("#CDB485")} k={K(0.06)} /></React.Fragment>);
      }))}
      <group position={[0, 3.5 + bob + 1.6 * senta, -0.3]} rotation={[incl, 0, 0]}>
        <Pc g={G("bacaroG", () => { const g = new THREE.SphereGeometry(1, 40, 28); g.rotateX(Math.PI / 2); return g; })} m={mCorpo} k={sil ? null : casca(0.022)} s={[3.3, 2.5, 4.5]} />
        <Pc g={bola(20)} m={M("#E6D2A4", 0.5)} k={sil ? null : casca(0.05)} p={[0, -0.75, 4.55 + 0.1 * mc]} s={[1.3, 1.0, 1.5]} />
        {[-1, 1].map((sg) => <React.Fragment key={sg}>
          <Pc g={G("bquel", () => { const g = new THREE.ConeGeometry(0.42, 1.7, 10); g.rotateX(Math.PI / 2); return g; })} m={M("#D2B67E", 0.45)} k={sil ? null : casca(0.05)} p={[sg * 0.48, -1.0 + 0.16 * mc * sg, 6.2 + 0.28 * mc * sg]} r={[0.25, 0, 0]} />
          <Seg a={[sg * 1.1, -0.9, 4.9]} b={[sg * 1.25, -1.5, 6.3 + 0.15 * mc]} r={0.24} r2={0.14} m={M(CREME_S)} k={K(0.05)} />
        </React.Fragment>)}
        {sil ? null : [[-1.6, 1.9, -2.6, -2.4, 3.2, -5.6], [1.6, 1.9, -2.6, 2.4, 3.2, -5.6], [-2.6, 1.3, -0.6, -5.2, 3.6, -1.4], [2.6, 1.3, -0.6, 5.2, 3.6, -1.4], [-1.3, 2.2, 1.8, -2.4, 5, 3], [1.3, 2.2, 1.8, 2.4, 5, 3], [-0.8, 0.4, -4.3, -1.6, 0.4, -8.4], [0.8, 0.4, -4.3, 1.6, 0.4, -8.4]].map(([x, y, z, bx, by, bz], i) => <Seg key={i} a={[x, y, z]} b={[bx, by, bz]} r={0.07} r2={0.02} m={cor("#FFF9EA", 0.9)} junta={false} sombra={false} />)}
      </group>
    </group>
  );
};
/** bolinhas de cocô do ácaro (marrom-acinzentado) e a poeira cinza em que elas viram */
export const COCO = "#7A6852", PO = "#B5AEA2";
export const Bolinha: React.FC<{ p: Vec3; s?: number }> = ({ p, s = 0.5 }) => <Pc g={gGrao(1)} m={cor(COCO, 0.8)} k={kS(0.05, s)} p={p} s={s} r={[p[0], p[2], 0]} />;
/** nuvem de poeira cinza: n grãos em volta de `c`, subindo `sobe` e espalhando `abre` */
export const Poeirinha: React.FC<{ n: number; c: (i: number) => Vec3; t: number; sobe?: number; abre?: number; s?: number; seed?: number }> = ({ n, c, t, sobe = 0, abre = 1, s = 0.32, seed = 2 }) => (
  <Inst g={gGrao(0)} m={cor(PO, 0.95)} k={s < 0.3 ? null : cascaI(0.05)} n={n} sombra={false} f={(i, o) => { const b = c(i), a = hash(i, seed) * 6.28, rr = abre * hash(i, seed + 1) ** 0.6; o.position.set(b[0] + rr * Math.cos(a) + 0.3 * Math.sin(t * 1.3 + i), b[1] + sobe * (0.3 + 0.7 * hash(i, seed + 2)) + 0.25 * Math.sin(t * 1.9 + i * 3), b[2] + rr * Math.sin(a) + 0.3 * Math.cos(t * 1.1 + i * 2)); o.rotation.set(t * 0.8 + i, t * 0.6 + i * 2, i); o.scale.setScalar(s * (0.5 + hash(i, seed + 3))); }} />
);

// ---------- a narina estilizada: só um túnel bege-rosado (sem rosto) ----------
const ROSA = "#EBC2A8", ROSA_S = "#C98E78", VERM = "#DB7A64";
export const corMix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), c01(k)).getHexString();
const gFunil = () => G("bfunil", () => { const pts = [[10.5, 70], [10.5, 30], [11.5, 12], [14, 4], [21, 0.5], [40, -1.5], [110, -2.5], [420, -3]].map(([r, y]) => new THREE.Vector2(r, y)); const sp = new THREE.SplineCurve(pts).getPoints(60); const g = new THREE.LatheGeometry(sp, 56); const p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(ROSA), b = new THREE.Color("#B0705C"), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, c01(p.getY(i) / 34)); col.set([q.r, q.g, q.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g; });
/** a narina vista de fora: um funil na "pele" (a boca fica em p, o túnel sobe em +y local) */
export const NarinaFora: React.FC<{ p: Vec3; r?: Vec3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={gFunil()} material={mat("bfunilM", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }))} />
    <Pc g={G("bfunilAro", () => new THREE.TorusGeometry(15.5, 0.9, 10, 48))} m={cor("#E2B299", 0.7)} k={null} r={[Math.PI / 2, 0, 0]} p={[0, 2.2, 0]} sombra={false} />
  </group>
);
/** por dentro: túnel ao longo de −z; `incha` 0..1 = a parede incha e avermelha até quase fechar */
export const Tunel: React.FC<{ incha: number; t: number }> = ({ incha, t }) => {
  const c = corMix(ROSA, VERM, incha * 0.85), cs = corMix(ROSA_S, "#A63A2B", incha * 0.85), R = 15;
  return (
    <group>
      <mesh geometry={G("btunelG", () => { const g = new THREE.CylinderGeometry(R, R, 260, 40, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, -110); return g; })} material={mat(`btunelM${Math.round(incha * 24)}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, side: THREE.BackSide }))} />
      <mesh geometry={bola(20)} material={liso(corMix("#9A5A49", "#7A2B21", incha))} position={[0, 0, -236]} scale={R * 1.2} />
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={G("btunelAro", () => new THREE.TorusGeometry(R - 0.6, 1.5, 10, 44))} material={mat(`btunelA${Math.round(incha * 24)}`, () => new THREE.MeshStandardMaterial({ color: cs, roughness: 0.6 }))} position={[0, 0, 4 - i * 30]} scale={[1, 1, 2.4]} />)}
      <Inst g={bola(18)} m={mat(`btunelB${Math.round(incha * 24)}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }))} k={cascaI(0.016, cs)} n={54} sombra={false} f={(i, o) => { const a = (i % 6) * 1.047 + Math.floor(i / 6) * 0.5, z = -8 - Math.floor(i / 6) * 26 - 9 * hash(i, 3), g = (1.5 + 9.5 * incha * (0.6 + 0.4 * hash(i, 4))) * (1 + 0.05 * Math.sin(t * 5 + i)); o.position.set((R - 0.4) * Math.cos(a), (R - 0.4) * Math.sin(a), z); o.scale.set(g * 1.15, g * 1.15, g * 1.9); o.rotation.set(0, 0, a); }} />
    </group>
  );
};

// ---------- a mesa posta ----------
const mToalha = () => mat("btoalhaM", () => { const t = texLonge().clone(); t.repeat.set(15, 9.4); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: "#FCF8EC", map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.95 }); });
export const MESA = { w: 38, d: 23, y: 7.6 };
/** lugares em volta da mesa: [x, z, ry] */
export const LUGARES: [number, number, number][] = [...[-14, -7.2, 0, 7.2, 14].map((x): [number, number, number] => [x, -MESA.d / 2 - 2.4, 0]), ...[-14, -7.2, 0, 7.2, 14].map((x): [number, number, number] => [x, MESA.d / 2 + 2.4, Math.PI]), [-MESA.w / 2 - 2.6, -4, Math.PI / 2], [-MESA.w / 2 - 2.6, 4, Math.PI / 2]];
export const PRATOS: [number, number][] = [[-12, -5.4], [-4, -5.8], [4.5, -5.2], [12.5, -5.6], [-11.5, 5.6], [-3.5, 5.2], [4.6, 5.8], [12, 5.2], [-15.5, 0]];
/** a mesa: tampo de madeira, o lençol como toalha, flocos de pele como pratos (brilhando de suor e gordura) */
export const Mesa: React.FC<{ p: Vec3; t: number }> = ({ p, t }) => (
  <group position={p}>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Pc key={i} g={cil(0.9, 0.7, MESA.y, 12)} m={materialMadeira()} k={casca(0.08)} p={[a * (MESA.w / 2 - 2.4), MESA.y / 2, b * (MESA.d / 2 - 2.2)]} />)}
    <Pc g={cx(MESA.w, 0.9, MESA.d)} m={materialMadeira()} k={casca(0.08)} p={[0, MESA.y, 0]} />
    <Pc g={cx(MESA.w + 1.6, 0.5, MESA.d + 1.6)} m={mToalha()} k={casca(0.07)} p={[0, MESA.y + 0.7, 0]} />
    {[[0, -1], [0, 1]].map(([, b], i) => <Pc key={`s${i}`} g={cx(MESA.w + 1.6, 3.4, 0.3)} m={mToalha()} k={casca(0.07)} p={[0, MESA.y - 0.8, b * (MESA.d / 2 + 0.8)]} />)}
    {[-1, 1].map((a) => <Pc key={`l${a}`} g={cx(0.3, 3.4, MESA.d + 1.6)} m={mToalha()} k={casca(0.07)} p={[a * (MESA.w / 2 + 0.8), MESA.y - 0.8, 0]} />)}
    {PRATOS.map(([x, z], i) => { const y = MESA.y + 1.12; return (<React.Fragment key={`p${i}`}>
      <Pc g={cil(2.5, 2.1, 0.22, 28)} m={cor("#FFFDF6", 0.3)} k={casca(0.06)} p={[x, y - 0.06, z]} />
      <Floco p={[x, y + 0.22, z]} s={2.1} r={[0, i * 1.7, 0]} v={i % 3} molhado={1} />
      <Gota p={[x + 0.3 * Math.sin(i * 3), y + 0.62, z + 0.3 * Math.cos(i * 2)]} s={0.62 + 0.04 * Math.sin(t * 3 + i)} a={0.6} />
    </React.Fragment>); })}
  </group>
);
