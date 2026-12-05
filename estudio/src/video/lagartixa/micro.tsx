// Atores de apoio do Short "lagartixa": o pé de perto (dedos em leque com lamelas que descolam da ponta para trás), a
// floresta de pelinhos (MENTA), o pelinho que se abre em mil pontinhas, a parede rugosa em escala microscópica, as
// moléculas com fios elásticos, o tubo de cola, as setas do cabo de guerra, o raio-X do rabo (vértebras com o plano de
// quebra em MENTA), o calendário 3D e o botão da linha do tempo. MENTA só aqui (superpoderes); CORAL não aparece.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaM, G, Inst, Pc, Seg, bola, casca, cascaI, cil, cx, fbm, liso, mat, pinta, type Pov } from "../mosca/base";
import { Tubo } from "../cabelo/fio";
import { c01, hash, mix } from "../papel/base";
import { aro, sm, std, vidro } from "../pulmoes/base";
import { MENTA, MENTA_L, MENTA_S, ad, haloMenta, mMenta } from "./bicho";

const V3 = (p: Vec3) => new THREE.Vector3(...p);
const mPe = () => std("mi-pe", "#E8C7AE", 0.55, { emissive: new THREE.Color("#F0A894"), emissiveIntensity: 0.08 });
const mLamela = () => std("mi-lamela", "#F8ECDC", 0.6);
const mVidroM = () => vidro("mi-pelo", MENTA, 0.42, 0.98, 1.6), aroM = () => aro(2.4, 0.9, MENTA_S);

// ---------- o pé de perto ----------
const LT = [3.4, 4.2, 4.6, 4.2, 3.4], WJ = [0.42, 0.46, 0.66, 0.9, 1.02, 0.94, 0.62], NJ = 7;
export type PeP = { /** leque dos dedos (1 = aberto) */ abre?: number; /** quanto cada dedo descolou da ponta para trás (0..1; número ou um por dedo) */ descola?: number | number[]; /** grude aceso em MENTA nas lamelas (0..1) */ menta?: number; /** perna saindo para trás (comprimento) */ perna?: number; tinta?: number; /** fios de luz MENTA entre as lamelas e a superfície (0..1) */ fios?: number; t?: number };
/** pé com ~10 de largura: palma na origem, dedos para +X, sola em y = 0 (a superfície) */
export const PeGrande: React.FC<PeP> = ({ abre = 1, descola = 0, menta = 0, perna = 9, tinta = 0.06, fios = 0, t = 0 }) => {
  const k = tinta > 0 ? casca(tinta) : null, m = mPe(), lam = menta > 0.03 ? mMenta(0.5 + 0.5 * menta) : mLamela(), dc = (i: number) => (typeof descola === "number" ? descola : descola[i] ?? 0);
  return (<group>
    <Pc g={bola(24)} m={m} k={k} p={[-0.3, 0.75, 0]} s={[1.9, 0.8, 1.7]} />
    {perna > 0 ? <><Seg a={[-0.9, 0.9, 0]} b={[-perna * 0.55, 3.6, 0.6]} r={1.0} r2={1.25} m={m} k={k} /><Seg a={[-perna * 0.55, 3.6, 0.6]} b={[-perna, 2.2, 1.6]} r={1.25} r2={1.5} m={m} k={k} /></> : null}
    {LT.map((L, i) => { const a = (i - 2) * 0.62 * abre, d = dc(i), len = L / NJ, front = d * (NJ + 1.5); let p: Vec3 = [0.9 * Math.cos(a), 0.42, -0.9 * Math.sin(a)], pit = 0; const out: React.ReactNode[] = [];
      for (let j = 0; j < NJ; j++) { pit += 0.42 * c01(front - (NJ - 1 - j)) * (j > 0 ? 1 : 0.3); const dir: Vec3 = [Math.cos(pit) * Math.cos(a), Math.sin(pit), -Math.cos(pit) * Math.sin(a)], c = ad(p, dir, len / 2), solto = c01(front - (NJ - 1 - j));
        out.push(<Pc key={j} g={bola(14)} m={m} k={k} p={c} r={[0, a, pit]} s={[len * 0.82, 0.4, WJ[j]]} />);
        if (j >= 2) { out.push(<Pc key={`l${j}`} g={cx(1, 1, 1)} m={solto > 0.5 ? mLamela() : lam} p={ad(c, [-Math.sin(pit) * Math.cos(a), Math.cos(pit), Math.sin(pit) * Math.sin(a)], -0.33)} r={[0, a, pit]} s={[len * 0.42, 0.14, WJ[j] * 1.72]} sombra={false} />);
          if (menta > 0.03 && solto < 0.5) out.push(<Pc key={`h${j}`} g={bola(10)} m={haloMenta(0.2)} p={[c[0], 0.1, c[2]]} s={[len * 1.0, 0.3 + 0.25 * menta, WJ[j] * 1.5]} sombra={false} ordem={3} />);
          if (fios > 0.03 && solto < 0.5) out.push(<Inst key={`f${j}`} g={cil(1, 1, 1, 5)} m={mMenta(1)} n={5} sombra={false} f={(q, o) => { const z = (q - 2) * 0.36 * WJ[j], pis = 0.6 + 0.4 * Math.sin(t * 9 + q * 2 + j + i); o.position.set(c[0] + z * Math.sin(a), 0.07, c[2] + z * Math.cos(a)); o.scale.set(0.018 * fios * pis, 0.16, 0.018 * fios * pis); }} />); }
        p = ad(p, dir, len); }
      out.push(<Seg key="g" a={p} b={ad(p, [Math.cos(a) * Math.cos(pit + 0.5), Math.sin(pit + 0.5), -Math.sin(a) * Math.cos(pit + 0.5)], 0.55)} r={0.2} r2={0.04} m={std("mi-garra", "#B89A7C", 0.4)} k={k} junta={false} />);
      return <group key={i}>{out}</group>; })}
  </group>);
};

// ---------- a floresta de pelinhos (zoom 10× na almofada) ----------
const texPeleMicro = () => pinta("mi-pele", 512, 512, (g, r) => { g.fillStyle = "#F0DCC6"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? `rgba(170,128,100,${0.05 + r() * 0.1})` : `rgba(255,248,236,${0.2 + r() * 0.25})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, 7); g.fill(); } for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(150,108,84,0.2)"; g.fillRect(0, y, 512, 4); } }, true);
const NPELO = 1100;
const pelo = (i: number) => { const col = i % 44, lin = Math.floor(i / 44), x = (col - 21.5) * 1.05 + (lin % 2) * 0.5 + (hash(i, 1) - 0.5) * 0.4, z = (lin - 12) * 1.7 + (hash(i, 2) - 0.5) * 0.5; return { x, z, h: 5.2 + 1.8 * hash(i, 3), inc: 0.42 + 0.14 * hash(i, 4) }; };
/** `onda` = posição x da onda de luz que corre da esquerda para a direita (−30..30); `cresce` 0..1 = os pelinhos brotam */
export const Floresta: React.FC<{ t: number; onda?: number; cresce?: number }> = ({ t, onda = -99, cresce = 1 }) => {
  const g = G("mi-peloG", () => { const q = new THREE.CylinderGeometry(0.07, 0.2, 1, 7, 6); q.translate(0, 0.5, 0); const p = q.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + 0.22 * y * y); } q.computeVertexNormals(); return q; });
  const f = (lit: boolean) => (i: number, o: THREE.Object3D) => { const q = pelo(i), aceso = c01(1 - Math.abs(q.x - onda) / 5); o.position.set(q.x, 0, q.z); o.rotation.set(0, 0.2 * (hash(i, 6) - 0.5), -q.inc + 0.05 * Math.sin(t * 2.2 + q.x * 0.4 + q.z * 0.3)); const e = cresce * (lit ? (aceso > 0.04 ? 1 : 0) : 1); o.scale.set((lit ? 1.5 : 1) * e, q.h * e * (lit ? 1.02 : 1), (lit ? 1.5 : 1) * e); };
  return (<group>
    <mesh geometry={G("mi-chaoP", () => new THREE.PlaneGeometry(80, 60))} material={mat("mi-chaoPM", () => { const a = texPeleMicro().clone(); a.repeat.set(5, 4); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 0.8 }); })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <Inst g={g} m={mVidroM()} n={NPELO} f={f(false)} ordem={2} />
    <Inst g={g} m={aroM()} n={NPELO} f={f(false)} sombra={false} ordem={3} />
    <Inst g={g} m={mat("mi-peloL", () => new THREE.MeshBasicMaterial({ color: MENTA_L, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }))} n={NPELO} f={f(true)} sombra={false} ordem={4} />
  </group>);
};

// ---------- um pelinho que se abre na ponta em mil pontinhas (fundo escuro, menta-claro brilhante) ----------
const RAMOS = (() => { const r1: { a: Vec3; b: Vec3 }[] = [], r2: { a: Vec3; b: Vec3 }[] = [], topo: Vec3 = [0, 14, 0];
  for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.283 + hash(i, 21), ab = 0.35 + 0.5 * hash(i, 22), L = 5 + 2.5 * hash(i, 23), b: Vec3 = [topo[0] + Math.sin(ab) * Math.cos(an) * L, topo[1] + Math.cos(ab) * L, topo[2] + Math.sin(ab) * Math.sin(an) * L]; r1.push({ a: topo, b });
    for (let j = 0; j < 22; j++) { const an2 = an + (hash(i * 31 + j, 24) - 0.5) * 2.2, ab2 = ab + (hash(i * 31 + j, 25) - 0.3) * 0.9, L2 = 2.2 + 2.4 * hash(i * 31 + j, 26); r2.push({ a: b, b: [b[0] + Math.sin(ab2) * Math.cos(an2) * L2, b[1] + Math.cos(ab2) * L2, b[2] + Math.sin(ab2) * Math.sin(an2) * L2] }); } }
  return { r1, r2, topo }; })();
const _y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
const entre = (o: THREE.Object3D, a: Vec3, b: Vec3, r: number, k = 1) => { _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _d.length() || 1e-4; o.position.set(a[0] + (b[0] - a[0]) * 0.5 * k, a[1] + (b[1] - a[1]) * 0.5 * k, a[2] + (b[2] - a[2]) * 0.5 * k); o.quaternion.setFromUnitVectors(_y, _d.multiplyScalar(1 / L)); o.scale.set(r, L * k, r); };
/** `abre` 0..1: os ramos brotam do tronco; `brilho` pulsa as pontinhas */
export const Pontinhas: React.FC<{ t: number; abre?: number; brilho?: number }> = ({ t, abre = 1, brilho = 0 }) => {
  const m = mat("mi-ramo", () => new THREE.MeshStandardMaterial({ color: MENTA_L, roughness: 0.4, emissive: new THREE.Color(MENTA), emissiveIntensity: 0.9 })), k1 = c01(abre * 2), k2 = c01(abre * 2 - 0.8);
  const tr = React.useMemo(() => new THREE.CatmullRomCurve3([[2.5, -16, 0], [1.2, -6, 0.4], [-0.6, 5, 0], [0, 14, 0]].map((p) => V3(p as Vec3))).getPoints(30).map((p) => p.toArray() as Vec3), []);
  return (<group>
    <Tubo pts={tr} r={(u) => 1.5 - 0.5 * u} ns={14} m={m} k={null} />
    <Inst g={cil(0.55, 1, 1, 8)} m={m} n={RAMOS.r1.length} sombra={false} f={(i, o) => entre(o, RAMOS.r1[i].a, RAMOS.r1[i].b, 0.42, k1)} />
    <Inst g={cil(0.5, 1, 1, 6)} m={m} n={RAMOS.r2.length} sombra={false} f={(i, o) => entre(o, RAMOS.r2[i].a, RAMOS.r2[i].b, 0.13 * (k2 > 0 ? 1 : 0), k2)} />
    <Inst g={bola(8)} m={mat("mi-ponta", () => new THREE.MeshBasicMaterial({ color: "#E9FFF6" }))} n={RAMOS.r2.length} sombra={false} f={(i, o) => { const r = RAMOS.r2[i], p = 0.6 + 0.4 * Math.sin(t * 6 + i * 1.3); o.position.set(...r.b); o.scale.set(0.34 * k2 * (1 + 0.5 * brilho * p), 0.1 * k2, 0.34 * k2 * (1 + 0.5 * brilho * p)); o.quaternion.setFromUnitVectors(_y, _d.set(r.b[0] - r.a[0], r.b[1] - r.a[1], r.b[2] - r.a[2]).normalize()); }} />
    <Inst g={bola(8)} m={haloMenta(0.16)} n={RAMOS.r2.length} sombra={false} ordem={4} f={(i, o) => { const r = RAMOS.r2[i]; o.position.set(...r.b); o.scale.setScalar(k2 * (0.8 + 0.7 * brilho * (0.5 + 0.5 * Math.sin(t * 6 + i * 1.3)))); }} />
  </group>);
};
/** cena de fundo escuro (só para o plano das pontinhas) */
export const CenaEscura: React.FC<{ pov: Pov; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ pov, sobre, children }) => (
  <CenaM pov={pov} sol={[0.3, 0.8, 0.5]} alvo={[0, 10, 0]} area={40} dist={120} amb={0.7} dir={0.6} fundo="#2A1F18" sobre={sobre}>
    <mesh geometry={G("mi-ceuE", () => new THREE.SphereGeometry(900, 24, 16))} material={mat("mi-ceuEM", () => new THREE.MeshBasicMaterial({ map: pinta("mi-ceuET", 512, 512, (g, r) => { const gr = g.createRadialGradient(256, 230, 20, 256, 256, 380); gr.addColorStop(0, "#4A3A2E"); gr.addColorStop(1, "#231A14"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(169,247,223,${0.04 + r() * 0.08})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill(); } }), side: THREE.BackSide, depthWrite: false }))} position={pov.p} renderOrder={-10} />
    {children}
  </CenaM>
);

// ---------- escala microscópica: a ponta do pelinho (espátula) e a parede rugosa ----------
export const Rugosa: React.FC<{ y?: number }> = ({ y = 0 }) => (
  <mesh position={[0, y, 0]} receiveShadow castShadow geometry={G("mi-rugosa", () => { const g = new THREE.PlaneGeometry(90, 70, 110, 86); g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, 2.2 * (fbm(p.getX(i) * 0.16 + 7, p.getZ(i) * 0.16 + 3) - 0.47) + 0.5 * (fbm(p.getX(i) * 0.6, p.getZ(i) * 0.6) - 0.47)); g.computeVertexNormals(); return g; })}
    material={mat("mi-rugosaM", () => new THREE.MeshStandardMaterial({ map: (() => { const a = pinta("mi-rugosaT", 512, 512, (g, r) => { g.fillStyle = "#EADCBE"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? `rgba(160,136,96,${0.05 + r() * 0.12})` : `rgba(255,252,240,${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 5, 0, 7); g.fill(); } }, true); a.repeat.set(4, 3); return a; })(), roughness: 0.95 }))} />
);
/** espátula: haste fina + ponta achatada, translúcida MENTA; a ponta fica em `p` */
export const Espatula: React.FC<{ p: Vec3; alt?: number; inc?: number; s?: number }> = ({ p, alt = 22, inc = 0.3, s = 1 }) => (
  <group position={p} scale={s}>
    <Pc g={bola(20)} m={mVidroM()} k={aroM()} p={[0, 0.32, 0]} s={[3.1, 0.34, 2.5]} ordem={2} sombra />
    <Pc g={bola(14)} m={mMenta(0.5)} p={[0, 0.3, 0]} s={[2.5, 0.12, 2.0]} sombra={false} />
    <Seg a={[-0.6, 0.5, 0]} b={[-0.6 - Math.sin(inc) * alt, 0.5 + Math.cos(inc) * alt, 0]} r={0.55} r2={0.95} m={mVidroM()} k={aroM()} junta={false} />
  </group>
);
const NM = 15;
const molPos = (i: number, cima: boolean, gap: number, t: number): Vec3 => { const col = i % 5, lin = Math.floor(i / 5), j = cima ? 0.16 : 0.07; return [(col - 2) * 3.4 + (lin % 2) * 0.9 + j * Math.sin(t * 7 + i * 2.1), (cima ? 1 : -1) * (gap / 2 + 1.1) + j * Math.cos(t * 6 + i * 1.7), (lin - 1) * 3.2 + j * Math.sin(t * 5 + i)]; };
/** moléculas do pelinho (bolinhas MENTA, em cima) e da parede (bolinhas bege, embaixo) ligadas por fiozinhos elásticos */
export const Moleculas: React.FC<{ t: number; gap: number; brilho?: number }> = ({ t, gap, brilho = 0 }) => (<group>
  <Inst g={bola(16)} m={mMenta(0.45 + 0.5 * brilho)} k={cascaI(0.07, MENTA_S)} n={NM} f={(i, o) => { o.position.set(...molPos(i, true, gap, t)); o.scale.setScalar(1.15); }} />
  <Inst g={bola(16)} m={std("mi-molP", "#E6D5AF", 0.6)} k={cascaI(0.07)} n={NM} f={(i, o) => { o.position.set(...molPos(i, false, gap, t)); o.scale.setScalar(1.2); }} />
  <Inst g={cil(1, 1, 1, 6)} m={liso("#FFF7E2", 0.9)} n={NM} sombra={false} f={(i, o) => { const a = molPos(i, true, gap, t), b = molPos(i, false, gap, t); entre(o, a, b, 0.09 + 0.5 / (2 + gap)); }} />
  {brilho > 0.02 ? <Inst g={bola(10)} m={haloMenta(0.22)} n={NM} sombra={false} ordem={4} f={(i, o) => { const a = molPos(i, true, gap, t); o.position.set(a[0], 0, a[2]); o.scale.setScalar(2.4 * brilho); }} /> : null}
  {/* a massa do pelinho (em cima) e da parede (embaixo), para as bolinhas não flutuarem no vazio */}
  <Pc g={cx(26, 5, 16)} m={vidro("mi-massaM", MENTA, 0.16, 0.55, 2)} p={[0, gap / 2 + 4.6, 0]} sombra={false} ordem={1} />
  <Pc g={cx(40, 6, 24)} m={std("mi-massaP", "#EADCBE", 0.95)} k={casca(0.1)} p={[0, -gap / 2 - 5.2, 0]} />
</group>);

// ---------- tubo de cola, setas, botão ----------
export const TuboCola: React.FC<{ x?: number; t?: number }> = ({ x: kx = 0, t = 0 }) => (<group rotation={[0, 0, 0.5 + 0.03 * Math.sin(t * 3)]}>
  <Pc g={cil(2.1, 2.3, 9, 28)} m={std("mi-tubo", "#F7F0DE", 0.45)} k={casca(0.12)} p={[0, 0, 0]} /><Pc g={cil(2.14, 2.24, 3.6, 28)} m={std("mi-rotulo", "#D9C7A0", 0.6)} p={[0, 0.2, 0]} sombra={false} />
  <Pc g={cil(0.45, 2.1, 2.6, 24)} m={std("mi-tubo", "#F7F0DE", 0.45)} k={casca(0.12)} p={[0, 5.8, 0]} /><Pc g={cil(0.7, 0.8, 2.2, 16)} m={std("mi-tampa", "#B79E78", 0.5)} k={casca(0.12)} p={[0, 8, 0]} />
  <Pc g={cx(4.6, 1.2, 0.6)} m={std("mi-tubo", "#F7F0DE", 0.45)} k={casca(0.12)} p={[0, -5, 0]} />
  {kx > 0.01 ? <group position={[0, 0.5, mix(22, 3, sm(0, 1, kx))]} rotation={[0, 0, -0.5 + mix(0.6, 0, kx)]} scale={mix(1.5, 1, kx)}>{[-1, 1].map((s) => <Pc key={s} g={cx(16, 2.2, 1.4)} m={std("mi-xis", N.tinta, 0.5)} k={casca(0.22, N.papelL)} r={[0, 0, s * 0.78]} p={[0, 0, s * 0.3]} />)}</group> : null}
</group>);
export const Seta: React.FC<{ a: Vec3; b: Vec3; cor: string; r?: number; brilho?: number }> = ({ a, b, cor: c, r = 0.5, brilho = 0.6 }) => { const m = mat(`mi-seta${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, emissive: new THREE.Color(c), emissiveIntensity: brilho })), d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), u = d.clone().multiplyScalar(1 / L), base = ad(b, [u.x, u.y, u.z], -r * 4.2); return (<>
  <Seg a={a} b={base} r={r} m={m} k={casca(r * 0.22)} junta={false} sombra={false} />
  <group position={ad(b, [u.x, u.y, u.z], -r * 2.1)} quaternion={new THREE.Quaternion().setFromUnitVectors(_y, u)}><Pc g={G("mi-cone", () => new THREE.ConeGeometry(1, 2, 24))} m={m} k={casca(0.1)} s={[r * 2.3, r * 2.1, r * 2.3]} sombra={false} /></group>
</>); };
/** botão grande da linha do tempo: `aceso` 0..1 acende em MENTA; `aperta` afunda */
export const Botao: React.FC<{ p: Vec3; aceso: number; aperta?: number; r?: number }> = ({ p, aceso, aperta = 0, r = 3 }) => (<group position={p}>
  <Pc g={cil(1, 1.08, 1, 40)} m={std("mi-botaoB", "#CDBB96", 0.7)} k={casca(0.09)} p={[0, 0.3, 0]} s={[r * 1.25, 0.6, r * 1.25]} />
  <Pc g={cil(1, 1, 1, 40)} m={aceso > 0.5 ? mMenta(0.95) : std("mi-botaoT", "#EFE3C8", 0.5)} k={casca(0.09)} p={[0, 0.6 + 0.45 * (1 - 0.6 * aperta), 0]} s={[r, 0.9 * (1 - 0.6 * aperta), r]} />
  {aceso > 0.02 ? [1.5, 2.3, 3.4].map((s, i) => <Pc key={i} g={bola(20)} m={haloMenta([0.28, 0.16, 0.08][i])} p={[0, 0.8, 0]} s={[r * s * aceso, r * 0.5 * s * aceso, r * s * aceso]} sombra={false} ordem={4} />) : null}
</group>);
/** nó pequeno da linha do tempo */
export const No: React.FC<{ p: Vec3; r?: number }> = ({ p, r = 1.1 }) => <Pc g={cil(1, 1.08, 1, 28)} m={std("mi-no", "#EFE3C8", 0.5)} k={casca(0.07)} p={[p[0], p[1] + 0.3, p[2]]} s={[r, 0.6, r]} />;

// ---------- raio-X do rabo: vértebras em fila, cada uma com um anel MENTA fino (o plano de quebra) ----------
export const NV = 9;
const vx = (i: number) => -1.2 - i * 2.35, vr = (i: number) => 0.62 - 0.045 * i;
/** rabo ao longo de −X (base em x = 0). `pisca[i]` 0..1 = brilho do anel i; `separa` = [índice, distância] */
export const RaioX: React.FC<{ pisca?: number[]; separa?: [number, number]; t?: number }> = ({ pisca = [], separa = [-1, 0], t = 0 }) => {
  const osso = std("mi-osso", "#F8EEDC", 0.5), k = casca(0.05), pele = vidro("mi-rx", "#E8C2A8", 0.14, 0.72, 1.8);
  const pts = React.useMemo(() => Array.from({ length: 40 }, (_, j): Vec3 => [1.5 - (j / 39) * 24.5, 0, 0]), []);
  return (<group>
    {separa[0] < 0 || separa[1] < 0.05 ? <Tubo pts={pts} r={(u) => 1.85 * (1 - u) ** 0.8 + 0.12} ns={20} m={pele} k={aro(2.6, 0.8, "#B98A6C")} sombra={false} /> : (<>
      <Tubo pts={pts} r={(u) => 1.85 * (1 - u) ** 0.8 + 0.12} ns={20} m={pele} k={aro(2.6, 0.8, "#B98A6C")} sombra={false} ate={(1.5 - (vx(separa[0]) + 0.02)) / 24.5} />
      <group position={[-separa[1], 0, 0]}><Tubo pts={pts} r={(u) => 1.85 * (1 - u) ** 0.8 + 0.12} ns={20} m={pele} k={aro(2.6, 0.8, "#B98A6C")} sombra={false} de={(1.5 - (vx(separa[0]) - 0.02)) / 24.5} /></group></>)}
    {Array.from({ length: NV }, (_, i) => { const x = vx(i), r = vr(i), b = pisca[i] ?? 0, cortado = i === separa[0], g = cortado ? separa[1] : 0; return (<group key={i} position={[separa[0] >= 0 && i > separa[0] ? -separa[1] : 0, 0, 0]}>
      {[-1, 1].map((l) => <group key={l} position={[x + l * (0.5 + (l < 0 ? g : 0) * 1) + (l < 0 && cortado ? -0 : 0), 0, 0]}><Pc g={cil(r * 0.72, r * 0.72, 0.95, 16)} m={osso} k={k} r={[0, 0, Math.PI / 2]} /><Pc g={bola(14)} m={osso} k={k} p={[l * 0.45, 0, 0]} s={[0.26, r, r]} />
        <Seg a={[0, r * 0.6, 0]} b={[l * 0.1, r * 1.9, 0]} r={0.13} r2={0.06} m={osso} k={k} junta={false} /></group>)}
      <group position={[x - (cortado ? g / 2 : 0), 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={cortado ? [1, 1, 1 + g * 3] : 1}>
        <mesh geometry={G("mi-anelV", () => new THREE.TorusGeometry(1, 0.1, 10, 40))} material={mMenta(0.5 + 0.5 * b)} scale={r * 1.25 * (1 + 0.25 * b)} />
        <mesh geometry={G("mi-anelVH", () => new THREE.TorusGeometry(1, 0.34, 10, 40))} material={haloMenta(0.3)} scale={r * 1.25 * (0.6 + 0.8 * b)} renderOrder={4} />
      </group>
      {i < NV - 1 ? <Seg a={[x - 0.95 - (cortado ? g : 0), 0, 0]} b={[vx(i + 1) + 0.95 - (cortado ? g : 0), 0, 0]} r={0.16} m={std("mi-disco", "#E7CDB6", 0.6)} junta={false} sombra={false} /> : null}
    </group>); })}
    <Inst g={bola(8)} m={liso("#FFF6E0", 0.6)} n={14} sombra={false} f={(i, o) => { o.position.set(-22 * hash(i, 61) + 0.6 * Math.sin(t + i), 3.4 * (hash(i, 62) - 0.5), 2.4 + 2 * hash(i, 63)); o.scale.setScalar(0.05 + 0.08 * hash(i, 64)); }} />
  </group>);
};

// ---------- calendário 3D virando folhas ----------
const texFolha = () => pinta("mi-folha", 256, 256, (g) => { g.fillStyle = "#FBF4E2"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#8A7355"; g.fillRect(0, 0, 256, 54); g.fillStyle = "rgba(138,115,85,0.55)"; for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) g.fillRect(16 + x * 33, 72 + y * 36, 22, 22); });
/** `vira` = quantas folhas já viraram (contínuo): a folha da vez gira em torno da borda de cima */
export const Calendario3D: React.FC<{ vira: number; p?: Vec3; s?: number; ry?: number }> = ({ vira, p = [0, 0, 0], s = 1, ry = 0 }) => {
  const mF = mat("mi-folhaM", () => new THREE.MeshStandardMaterial({ map: texFolha(), roughness: 0.8, side: THREE.DoubleSide })), fr = vira - Math.floor(vira), gF = G("mi-folhaG", () => { const g = new THREE.PlaneGeometry(8, 8, 1, 8); g.translate(0, -4, 0); return g; });
  return (<group position={p} rotation={[0, ry, 0]} scale={s}>
    <Pc g={cx(9, 10.4, 0.5)} m={std("mi-calB", "#D9C7A0", 0.7)} k={casca(0.1)} p={[0, 5.2, -0.3]} /><Pc g={cx(8.2, 8.1, 0.5)} m={std("mi-calP", "#FBF4E2", 0.8)} k={casca(0.06)} p={[0, 4.7, 0.05]} />
    <mesh geometry={gF} material={mF} position={[0, 8.7, 0.34]} />
    <group position={[0, 8.7, 0.38]} rotation={[-fr * 2.9, 0, 0]}><mesh geometry={gF} material={mF} castShadow /></group>
    {fr > 0.5 ? <group position={[0, 8.7, 0.42]} rotation={[-(fr - 0.5) * 2.9, 0, 0]}><mesh geometry={gF} material={mF} /></group> : null}
    {[-2.6, 2.6].map((x) => <Pc key={x} g={G("mi-argola", () => new THREE.TorusGeometry(0.5, 0.1, 8, 20))} m={std("mi-arg", "#8A7355", 0.4)} p={[x, 9, 0.2]} r={[0, Math.PI / 2, 0]} sombra={false} />)}
  </group>);
};
export { MENTA_L };
