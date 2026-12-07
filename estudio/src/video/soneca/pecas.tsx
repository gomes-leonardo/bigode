// Peças do Short "soneca": o BONECO de argila bege/ocre (sempre o mesmo: cabeça grande, olhos com pálpebras, sobrancelhas
// grossas, cabelo escuro com um tufo, camiseta mostarda-fosca, mãos de luva), o CÉREBRO de vidro com luzinhas e ondas, a
// ESCADA DO SONO com a bolinha-cérebro, a RÉGUA DO COCHILO com o despertador, a tomada, a ladeira e a sala.
// Cores reservadas: AZUL-ÍNDIGO só sono profundo; AZUL-CÉU só sono leve; AMARELO-MANTEIGA só despertador/luz do dia/ondas
// de vigília; BRANCO-PÉROLA só ondas, luzinhas e plugue; CORAL só erro e alerta. A pele nunca é rosa. Tudo Three.js.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Inst, Pc, Seg, bola, cil, liso, mat, pinta } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";
import { aro } from "../pulmoes/base";
import { Luz } from "../pontos/pecas";

export const INDIGO = "#2E3192", INDIGO_L = "#6268D8", INDIGO_S = "#15174A"; // RESERVADA 1: só sono profundo
export const CEU = "#9ED6F7", CEU_L = "#D8F0FF", CEU2 = "#5C97D6"; // RESERVADA 2: só sono leve (CEU2 = azul-céu escuro)
export const MANT = "#F7DC72", MANT_L = "#FFF4C2", MANT_S = "#D9AE38"; // RESERVADA 3: despertador, luz de acordado, ondas de vigília
export const PEROLA = "#F3F6FD", PEROLA_S = "#9DB4E6"; // RESERVADA 4: ondas cerebrais, luzinhas, plugue
export const CORAL = "#FF7A66"; // só erro e alerta
export const PELE = "#E4C28E", PELE_S = "#C99C63", CABELO = "#3A281C", MOSTARDA = "#B4832B", CREME = "#F6ECD2", VIDRO = "#E9D2A8", MADEIRA = "#8A5E3A", SOFA = "#B98958", SOFA_S = "#8F6238";
const PI = Math.PI;
const cl = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

// ---------- materiais ----------
const texArgila = () => pinta("sn-argila", 512, 512, (g, r) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = 96 + Math.floor(r() * 64); g.fillStyle = `rgba(${v},${v},${v},0.5)`; const q = 1 + r() * 4; g.beginPath(); g.arc(r() * 512, r() * 512, q, 0, 7); g.fill(); } }, true, false);
type FO = Partial<THREE.MeshPhysicalMaterialParameters>;
const fis = (k: string, c: string, o: FO = {}) => mat(`sn-${k}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3, ...o }));
/** argila bege translúcida (o mesmo material do corte de vidro): relevo fino, brilho de verniz, luz quente por dentro */
const argila = (k: string, c: string, e = 0.16, o: FO = {}) => fis(k, c, { bumpMap: texArgila(), bumpScale: 0.5, roughness: 0.46, clearcoat: 0.6, clearcoatRoughness: 0.26, emissive: new THREE.Color(c).multiplyScalar(0.55), emissiveIntensity: e, ...o });
const mPele = () => argila("pele", PELE, 0.13), mPeleS = () => argila("peleS", "#DDBB86", 0.16), mPalp = () => argila("palp", "#D2AB74", 0.1);
const mCabelo = () => argila("cabelo", CABELO, 0.05, { roughness: 0.7, clearcoat: 0.25 }), mMost = () => argila("most", MOSTARDA, 0.08, { roughness: 0.88, clearcoat: 0.05 }), mCalca = () => argila("calca", "#6E4C32", 0.05, { roughness: 0.85, clearcoat: 0.05 });
const mLuva = () => argila("luva", "#F4E7CB", 0.18), mEscuro = () => fis("escuro", "#3B2114", { roughness: 0.7, clearcoat: 0.2 });
/** vidro colorido que brilha por dentro (degraus, régua): cor cheia + brilho próprio `e` */
const brilhante = (k: string, c: string, e: number, o: FO = {}) => { const m = fis(`br-${k}`, c, { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, emissive: new THREE.Color(c), ...o }); m.emissiveIntensity = e; return m; };
const rb = (x: number, y: number, z: number, r = 0.08) => G(`sn-rb${x}_${y}_${z}_${r}`, () => new RoundedBoxGeometry(x, y, z, 4, r));
const meia = (cima: boolean) => G(`sn-meia${cima}`, () => new THREE.SphereGeometry(1, 28, 14, 0, 2 * PI, cima ? 0 : PI / 2, PI / 2));
const cone = () => G("sn-cone", () => new THREE.ConeGeometry(1, 1, 16));

// ---------- o rosto ----------
export type Rosto = { aE?: number; aD?: number; ox?: number; oy?: number; vesgo?: number; pup?: number; sE?: number; sD?: number; iE?: number; iD?: number; boca?: number; sorri?: number; torta?: number; olheira?: number; marca?: number; tufo?: number; foco?: number; palp?: number };
const PADRAO: Required<Rosto> = { aE: 0.85, aD: 0.85, ox: 0, oy: 0, vesgo: 0, pup: 1, sE: 0, sD: 0, iE: 0, iD: 0, boca: 0, sorri: 0, torta: 0, olheira: 0, marca: 0, tufo: 0.3, foco: 1, palp: -0.62 };
export const ROSTO = {
  /** acabou de acordar da soneca errada: o rosto do frame 0 */
  destruido: { aE: 0.47, aD: 0.6, oy: -0.25, vesgo: 0.4, pup: 1.2, sE: -0.03, sD: 0.03, iE: 0.5, iD: 0.38, boca: 0.8, torta: 0.3, olheira: 1, marca: 1, tufo: 1, foco: 0, palp: -0.6 },
  dormindo: { aE: 0, aD: 0, sE: -0.03, sD: -0.03, iE: 0.12, iD: 0.12, boca: 0.16, sorri: 0.3, tufo: 0.3 },
  desperto: { aE: 1, aD: 1, sE: 0.1, sD: 0.1, iE: -0.12, iD: -0.12, boca: 0.34, sorri: 1, tufo: 0.3, foco: 1, palp: -0.4 },
  susto: { aE: 1.14, aD: 1.14, pup: 0.55, vesgo: 0.3, sE: 0.22, sD: 0.2, iE: -0.1, iD: 0.1, boca: 0.42, olheira: 0.75, tufo: 1, foco: 0 },
  semFoco: { aE: 0.78, aD: 0.7, pup: 1.25, vesgo: 0.45, oy: -0.1, sE: 0.02, sD: 0.02, iE: 0.3, iD: 0.3, boca: 0.2, sorri: -0.3, olheira: 0.9, marca: 0.7, tufo: 1, foco: 0 },
  confuso: { aE: 0.64, aD: 0.44, vesgo: 0.3, ox: -0.2, sE: 0.2, sD: -0.05, iE: -0.3, iD: 0.4, boca: 0.08, sorri: -0.7, torta: 0.28, olheira: 0.9, marca: 0.8, tufo: 1, foco: 0 },
  pensativo: { aE: 0.82, aD: 0.72, ox: 0.5, oy: 0.25, sE: 0.24, sD: -0.03, iE: -0.3, iD: 0.12, boca: 0.02, sorri: -0.25, torta: 0.18, tufo: 0.4, foco: 1 },
  curioso: { aE: 0.95, aD: 0.95, oy: 0.55, sE: 0.22, sD: 0.22, iE: -0.2, iD: -0.2, boca: 0.14, sorri: -0.1, tufo: 0.4, foco: 1 },
} satisfies Record<string, Rosto>;
/** mistura dois rostos (k = 0 → a, 1 → b) */
export const rostoMix = (a: Rosto, b: Rosto, k: number): Rosto => { const x = { ...PADRAO, ...a }, y = { ...PADRAO, ...b }, o: Rosto = {}; (Object.keys(PADRAO) as (keyof Rosto)[]).forEach((q) => { o[q] = mix(x[q], y[q], k); }); return o; };
const RO = 0.27;
const Olho: React.FC<{ lado: 1 | -1; abre: number; ox: number; oy: number; pup: number; foco: number; palp: number }> = ({ lado, abre, ox, oy, pup, foco, palp }) => (
  <group position={[lado * 0.37, 0.1, 0.73]}>
    <Pc g={bola(28)} m={fis("esclera", "#F8F0DE", { roughness: 0.25, clearcoat: 1, emissive: new THREE.Color("#8A7A5C"), emissiveIntensity: 0.25 })} s={RO} sombra={false} />
    <group rotation={[-oy * 0.5, ox * 0.5, 0]}>
      <Pc g={bola(20)} m={fis("iris", "#6B4326", { roughness: 0.3, clearcoat: 1 })} p={[0, 0, RO * 0.84]} s={[RO * 0.56, RO * 0.56, RO * 0.2]} sombra={false} />
      <Pc g={bola(16)} m={liso("#1E120B")} p={[0, 0, RO * 0.95]} s={[RO * 0.3 * pup, RO * 0.3 * pup, RO * 0.1]} sombra={false} />
      {foco > 0.05 ? <Pc g={bola(10)} m={liso("#FFFDF4")} p={[-RO * 0.2, RO * 0.24, RO * 1.0]} s={RO * 0.11 * foco} sombra={false} /> : null}
    </group>
    <group rotation={[-Math.asin(cl(mix(-1, 0.78, abre), -1, 1)), 0, lado * 0.06]}><Pc g={meia(true)} m={mPalp()} s={RO * 1.09} /></group>
    <group rotation={[-Math.asin(cl(palp, -1, 1)), 0, 0]}><Pc g={meia(false)} m={mPalp()} s={RO * 1.07} sombra={false} /></group>
  </group>
);
const arcoBoca = () => G("sn-arco", () => new THREE.TorusGeometry(0.2, 0.036, 8, 24, PI));
/** a cabeça (raio 1, olhando para +z): tudo que atua está aqui */
export const Cabeca: React.FC<{ rosto?: Rosto; t?: number; pisca?: number }> = ({ rosto = {}, t = 0, pisca = 0 }) => {
  const r = { ...PADRAO, ...rosto }, fecha = 1 - c01(pisca), mO = mat("sn-olheira", () => new THREE.MeshStandardMaterial({ color: "#7A4A26", roughness: 0.8, transparent: true })), mM = mat("sn-marca", () => new THREE.MeshStandardMaterial({ color: "#B4824C", roughness: 0.8 }));
  mO.opacity = 0.86 * c01(r.olheira);
  const tf = 0.3 + 0.7 * c01(r.tufo), bal = 0.05 * Math.sin(t * 4.3);
  return (<group>
    <Pc g={bola(56)} m={mPele()} s={[1, 0.97, 0.96]} />
    <mesh geometry={bola(40)} material={aro(2.6, 0.5, "#FFE9BE")} scale={[1.02, 0.99, 0.98]} renderOrder={3} />
    <Olho lado={-1} abre={r.aE * fecha} ox={r.ox - r.vesgo} oy={r.oy} pup={r.pup} foco={r.foco} palp={r.palp} /><Olho lado={1} abre={r.aD * fecha} ox={r.ox + r.vesgo} oy={r.oy - 0.3 * r.vesgo} pup={r.pup} foco={r.foco} palp={r.palp} />
    {r.olheira > 0.03 ? [-1, 1].map((l) => <mesh key={l} geometry={bola(20)} material={mO} position={[l * 0.385, -0.2, 0.8]} rotation={[0.25, l * 0.38, l * -0.12]} scale={[0.27, 0.15, 0.07]} renderOrder={2} />) : null}
    {([[-1, r.sE, r.iE], [1, r.sD, r.iD]] as const).map(([l, s, i]) => { const a: Vec3 = [l * 0.15, 0.5 + s + 0.1 * i, 0.985], b: Vec3 = [l * 0.62, 0.5 + s - 0.1 * i, 0.8]; return <React.Fragment key={l}><Seg a={a} b={b} r={0.064} m={mCabelo()} /><Pc g={bola(14)} m={mCabelo()} p={b} s={0.066} /></React.Fragment>; })}
    <Pc g={bola(20)} m={mPeleS()} p={[0, -0.1, 0.98]} s={[0.11, 0.09, 0.11]} />
    {r.boca > 0.13 ? (<group position={[0.03, -0.38, 0.9]} rotation={[0.3, 0, r.torta]}>
      <Pc g={bola(24)} m={mEscuro()} s={[0.19 + 0.07 * r.boca + 0.05 * Math.max(0, r.sorri), 0.03 + 0.15 * r.boca, 0.09]} sombra={false} />
      {r.boca > 0.35 ? <Pc g={bola(16)} m={fis("lingua", "#A8663C", { roughness: 0.6 })} p={[0, -0.085 * r.boca, 0.05]} s={[0.11, 0.065 * r.boca, 0.05]} sombra={false} /> : null}
      {r.sorri > 0.5 ? <Pc g={rb(0.26, 0.05, 0.04, 0.02)} m={liso("#FBF5E6")} p={[0, 0.15 * r.boca - 0.01, 0.07]} sombra={false} /> : null}
    </group>) : (<group position={[0.02, -0.4 - 0.06 * r.sorri, 0.9]} rotation={[0.3, 0, r.torta]} scale={[1, Math.abs(r.sorri) < 0.15 ? 0.15 : -r.sorri, 1]}><Pc g={arcoBoca()} m={mEscuro()} p={[0, -0.1, 0]} sombra={false} /></group>)}
    {r.marca > 0.05 ? [0, 1, 2].map((i) => <Seg key={i} a={[-0.68 + 0.1 * i, -0.2 + 0.04 * i, 0.69 + 0.065 * i]} b={[-0.6 + 0.1 * i, -0.52 + 0.03 * i, 0.72 + 0.05 * i]} r={0.02 * r.marca} m={mM} junta={false} sombra={false} />) : null}
    <group rotation={[-0.38, 0, 0]}><Pc g={G("sn-cap", () => new THREE.SphereGeometry(1.035, 44, 22, 0, 2 * PI, 0, 1.18))} m={mCabelo()} s={[1, 0.98, 0.98]} /></group>
    {[-0.5, 0.05, 0.55].map((a, i) => <group key={i} position={[0.12 + 0.07 * (i - 1), 0.93, -0.1 + 0.04 * i]} rotation={[-0.1 - 0.1 * i, 0, -a * (0.5 + 0.5 * tf) + bal * (1 + i * 0.4)]}><Pc g={cone()} m={mCabelo()} p={[0, 0.5 * (0.2 + 0.24 * tf) * (i === 1 ? 1.25 : 1), 0]} s={[0.1, (0.2 + 0.24 * tf) * (i === 1 ? 1.25 : 1), 0.12]} /></group>)}
  </group>);
};

// ---------- o boneco inteiro ----------
export type Pose = { mE?: Vec3; mD?: Vec3; jE?: Vec3; jD?: Vec3; pE?: Vec3; pD?: Vec3; tronco?: number };
export const POSE = {
  emPe: {} as Pose,
  sentado: { mE: [-0.85, -2.45, 0.7], mD: [0.85, -2.45, 0.7], jE: [-0.34, -2.6, 1.15], jD: [0.34, -2.6, 1.15], pE: [-0.36, -3.65, 1.2], pD: [0.36, -3.65, 1.2] } as Pose,
  /** deitado de lado (o grupo é girado 90°): braço de baixo à frente, pernas dobradas */
  deitado: { mE: [-0.5, -1.7, 0.75], mD: [0.55, -1.9, 0.6], jE: [-0.3, -3.1, 0.75], jD: [0.3, -3.05, 0.65], pE: [-0.3, -3.85, 0.25], pD: [0.3, -3.8, 0.1] } as Pose,
  maoNaTesta: { mE: [-0.95, -2.2, 0.2], mD: [0.55, 0.45, 0.95], pE: [-0.5, -3.75, 0.1], pD: [0.2, -3.75, -0.1] } as Pose,
  espreguica: { mE: [-1.25, 0.9, 0.1], mD: [1.25, 0.95, 0.1] } as Pose,
  coca: { mE: [-0.9, -2.3, 0.1], mD: [0.62, 0.86, 0.5] } as Pose,
  naParede: { mE: [-1.5, -0.9, -0.3], mD: [0.7, -2.2, 0.3], pE: [-0.2, -3.75, 0.2], pD: [0.6, -3.7, -0.2] } as Pose,
};
const P0: Required<Pose> = { mE: [-0.92, -2.3, 0.12], mD: [0.92, -2.3, 0.12], jE: [-0.33, -3.1, 0.12], jD: [0.33, -3.1, 0.12], pE: [-0.33, -3.75, 0.05], pD: [0.33, -3.75, 0.05], tronco: 0 };
const l3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const poseMix = (a: Pose, b: Pose, k: number): Pose => { const x = { ...P0, ...a }, y = { ...P0, ...b }; return { mE: l3(x.mE, y.mE, k), mD: l3(x.mD, y.mD, k), jE: a.jE || b.jE ? l3(x.jE, y.jE, k) : undefined, jD: a.jD || b.jD ? l3(x.jD, y.jD, k) : undefined, pE: l3(x.pE, y.pE, k), pD: l3(x.pD, y.pD, k), tronco: mix(x.tronco, y.tronco, k) }; };
/** o boneco: origem no centro da cabeça (raio 1); o corpo desce em −y (altura total ≈ 4,8). `cab` = giro só da cabeça */
export const Boneco: React.FC<{ p?: Vec3; rot?: Vec3; s?: number; cab?: Vec3; rosto?: Rosto; pose?: Pose; t?: number; pisca?: number; corpo?: boolean }> = ({ p = [0, 0, 0], rot = [0, 0, 0], s = 1, cab = [0, 0, 0], rosto, pose = {}, t = 0, pisca = 0, corpo = true }) => {
  const q = { ...P0, ...pose }, ar = 0.5 + 0.5 * Math.sin(t * 2.3), om = (l: number): Vec3 => [l * 0.6, -1.28 + 0.02 * ar, 0], qd = (l: number): Vec3 => [l * 0.3, -2.55, 0.02];
  const jE = pose.jE ?? l3(qd(-1), q.pE, 0.5), jD = pose.jD ?? l3(qd(1), q.pD, 0.5);
  return (<group position={p} rotation={rot} scale={s}>
    <group rotation={cab}><Cabeca rosto={rosto} t={t} pisca={pisca} /></group>
    {corpo ? (<group>
      <Seg a={[0, -0.85, 0]} b={[0, -1.22, 0]} r={0.24} m={mPeleS()} junta={false} />
      <Pc g={bola(36)} m={mMost()} p={[0, -1.86, 0]} s={[0.76 + 0.012 * ar, 0.9 + 0.02 * ar, 0.58 + 0.03 * ar]} r={[0, 0, q.tronco]} />
      <Pc g={G("sn-gola", () => new THREE.TorusGeometry(0.27, 0.05, 8, 24))} m={mMost()} p={[0, -1.14, 0]} r={[PI / 2, 0, 0]} />
      {([[-1, q.mE], [1, q.mD]] as const).map(([l, m]) => { const o = om(l), c = l3(o, m, 0.5); return <React.Fragment key={l}><Seg a={o} b={c} r={0.21} r2={0.19} m={mMost()} /><Seg a={c} b={m} r={0.15} r2={0.13} m={mPele()} /><Pc g={bola(20)} m={mLuva()} p={m} s={[0.24, 0.24, 0.22]} /><Pc g={G("sn-punho", () => new THREE.TorusGeometry(0.15, 0.05, 8, 18))} m={mLuva()} p={l3(c, m, 0.72)} r={[PI / 2, 0, 0]} /></React.Fragment>; })}
      {([[-1, jE, q.pE], [1, jD, q.pD]] as const).map(([l, j, f]) => <React.Fragment key={l}><Seg a={qd(l)} b={j} r={0.23} r2={0.2} m={mCalca()} /><Seg a={j} b={f} r={0.2} r2={0.17} m={mCalca()} /><Pc g={bola(18)} m={mEscuro()} p={[f[0], f[1] - 0.06, f[2] + 0.12]} s={[0.24, 0.17, 0.36]} /></React.Fragment>)}
      <Pc g={bola(24)} m={mCalca()} p={[0, -2.5, 0.02]} s={[0.6, 0.36, 0.5]} />
    </group>) : null}
  </group>);
};
/** a MÃO de luva sozinha (L06, L16): palma + quatro dedos + polegar + punho; `fecha` 0 = aberta, 1 = agarrando */
export const Mao: React.FC<{ p: Vec3; rot?: Vec3; s?: number; fecha?: number }> = ({ p, rot = [0, 0, 0], s = 1, fecha = 0 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Pc g={bola(28)} m={mLuva()} s={[0.5, 0.56, 0.3]} />
    {[-0.3, -0.1, 0.1, 0.3].map((x, i) => <group key={i} position={[x, 0.42, 0]} rotation={[fecha * 1.5, 0, -x * 0.25]}><Seg a={[0, 0, 0]} b={[0, 0.42 - 0.05 * Math.abs(i - 1.5), 0]} r={0.105} m={mLuva()} /><Pc g={bola(14)} m={mLuva()} p={[0, 0.42 - 0.05 * Math.abs(i - 1.5), 0]} s={0.108} /></group>)}
    <group position={[0.46, 0.05, 0.05]} rotation={[fecha * 0.9, 0, -0.9 + fecha * 0.5]}><Seg a={[0, 0, 0]} b={[0, 0.34, 0]} r={0.12} m={mLuva()} /><Pc g={bola(14)} m={mLuva()} p={[0, 0.34, 0]} s={0.122} /></group>
    <Seg a={[0, -0.45, 0]} b={[0, -1.5, 0]} r={0.36} r2={0.4} m={mLuva()} junta={false} /><Pc g={G("sn-punhoM", () => new THREE.TorusGeometry(0.38, 0.08, 8, 24))} m={fis("punhoM", "#E6D2A8")} p={[0, -0.5, 0]} r={[PI / 2, 0, 0]} />
  </group>
);

// ---------- o cérebro de vidro ----------
const gCer = () => G("sn-cer", () => { const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.055 * Math.sin(9 * v.x + 2.2 * Math.sin(6 * v.y + 1)) * Math.sin(8 * v.y + 2 * Math.sin(7 * v.z)) + 0.035 * Math.sin(15 * v.z + 3 * Math.sin(9 * v.x)) * Math.cos(13 * v.y) - 0.2 * Math.exp(-((v.x / 0.07) ** 2)) * c01(v.y * 2 + 0.9); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g; });
const NLZ = 44;
const dirLz = (i: number): Vec3 => { const a = hash(i, 201) * 2 * PI, y = mix(-0.5, 0.95, hash(i, 202)), q = Math.sqrt(1 - y * y), z = Math.abs(Math.sin(a)) * q * (hash(i, 203) < 0.82 ? 1 : -1); return [Math.cos(a) * q * 0.86, y * 0.74, z * 1.04]; };
/** o cérebro (bege translúcido): `aceso` 0 = escuro/dormindo, 1 = acordado; `luz(i)` 0..1 = cada luzinha pérola de neurônio */
export const Cerebro: React.FC<{ p?: Vec3; s?: number; rot?: Vec3; aceso?: number; luz?: (i: number) => number; t?: number; nevoa?: number }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], aceso = 1, luz = () => 1, t = 0, nevoa = 0 }) => {
  const m = mat("sn-cerM", () => new THREE.MeshPhysicalMaterial({ bumpMap: texArgila(), bumpScale: 0.3, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.2 }));
  m.color.set("#8C7150").lerp(new THREE.Color("#EFD6AC"), c01(aceso)); m.emissive.set("#3A2A1A").lerp(new THREE.Color("#C99A5C"), c01(aceso)); m.emissiveIntensity = 0.12 + 0.2 * c01(aceso);
  const f = (esc: number) => (i: number, o: THREE.Object3D) => { const d = dirLz(i), k = c01(luz(i)); o.position.set(d[0] * 1.01, d[1] * 1.01, d[2] * 1.01); o.scale.setScalar(esc * (0.028 + 0.016 * hash(i, 204)) * (0.25 + 0.75 * k) * (k < 0.02 ? 0 : 1) * (1 + 0.12 * Math.sin(t * 9 + i))); };
  return (<group position={p} rotation={rot} scale={s}>
    <Pc g={gCer()} m={m} s={[0.86, 0.74, 1.04]} />
    <mesh geometry={bola(40)} material={aro(2.4, 0.42, "#FFE7BA")} scale={[0.9, 0.78, 1.08]} renderOrder={3} />
    <Pc g={bola(28)} m={m} p={[0, -0.52, -0.62]} s={[0.46, 0.3, 0.36]} /><Seg a={[0, -0.5, -0.3]} b={[0, -1.02, -0.36]} r={0.13} r2={0.1} m={m} junta={false} />
    <Inst g={bola(10)} m={liso(PEROLA)} n={NLZ} sombra={false} ordem={8} f={f(1)} />
    <Inst g={bola(10)} m={mat("sn-lzH", () => new THREE.MeshBasicMaterial({ color: PEROLA_S, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }))} n={NLZ} sombra={false} ordem={9} f={f(3)} />
    {nevoa > 0.02 ? <Inst g={bola(14)} m={mat("sn-nevoa", () => new THREE.MeshBasicMaterial({ color: "#A9A39A", transparent: true, opacity: 0.2, depthWrite: false }))} n={26} sombra={false} ordem={10} f={(i, o) => { const a = hash(i, 211) * 6.283 + t * 0.25 * (i % 2 ? 1 : -1), y = mix(-0.6, 0.7, hash(i, 212)); o.position.set(Math.cos(a) * (0.5 + 0.5 * hash(i, 213)), y + 0.06 * Math.sin(t * 1.3 + i), 0.5 + 0.7 * Math.abs(Math.sin(a))); o.scale.setScalar(nevoa * (0.3 + 0.34 * hash(i, 214))); }} /> : null}
  </group>);
};
/** onda cerebral pérola (fita de contas): rápida e pequena = acordado; longa e lenta = sono profundo */
export const Ondas: React.FC<{ c: Vec3; larg: number; amp: number; freq: number; vel: number; t: number; a?: number; n?: number; gr?: number }> = ({ c, larg, amp, freq, vel, t, a = 1, n = 90, gr = 0.04 }) => { if (a <= 0.02) return null;
  const f = (esc: number) => (i: number, o: THREE.Object3D) => { const u = i / (n - 1), x = (u - 0.5) * larg, env = Math.sin(PI * u) ** 0.5; o.position.set(c[0] + x, c[1] + amp * env * Math.sin(freq * x - vel * t), c[2]); o.scale.setScalar(gr * esc * a); };
  return (<><Inst g={bola(8)} m={liso(PEROLA)} n={n} sombra={false} ordem={8} f={f(1)} /><Inst g={bola(8)} m={mat("sn-ondaH", () => new THREE.MeshBasicMaterial({ color: PEROLA_S, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }))} n={n} sombra={false} ordem={9} f={f(2.6)} /></>); };
/** a cabeça em corte de vidro: casca translúcida com o cérebro dentro (L01 g, L08 b) */
export const CabecaVidro: React.FC<{ aceso?: number; luz?: (i: number) => number; t?: number; nevoa?: number }> = ({ aceso = 0.3, luz, t = 0, nevoa = 0 }) => (<group>
  <mesh geometry={bola(48)} material={aro(1.7, 0.75, "#F3DDB4", THREE.BackSide)} scale={[1, 0.97, 0.96]} renderOrder={1} />
  <Cerebro p={[0, 0.16, -0.02]} s={0.7} aceso={aceso} luz={luz} t={t} nevoa={nevoa} />
  <mesh geometry={bola(48)} material={aro(2.2, 0.8, "#FFEBC4")} scale={[1, 0.97, 0.96]} renderOrder={12} />
  <group rotation={[-0.5, 0, 0]}><mesh geometry={G("sn-cap", () => new THREE.SphereGeometry(1.035, 44, 22, 0, 2 * PI, 0, 1.18))} material={aro(1.6, 0.6, "#6A4A30")} scale={[1.01, 0.99, 0.99]} renderOrder={13} /></group>
</group>);

// ---------- a escada do sono ----------
export const DXS = 1.9, DYS = 1.15, RBOL = 0.42;
export const COR_DEG = [MANT, CEU, CEU2, INDIGO];
/** topo do degrau i (0 = topo manteiga … 3 = fundo índigo; 4–6 = a subida de volta, espelhada) */
export const degrau = (i: number): Vec3 => [i * DXS, -(i <= 3 ? i : 6 - i) * DYS, 0];
const corDeg = (i: number) => COR_DEG[i <= 3 ? i : 6 - i];
/** posição da bolinha no "degrau" real k (frações = pulo em arco entre dois degraus) */
export const posBola = (k: number, alt = 0.55): Vec3 => { const i = Math.floor(cl(k, 0, 6)), f = cl(k, 0, 6) - i, a = degrau(i), b = degrau(Math.min(6, i + 1)); return [mix(a[0], b[0], f), mix(a[1], b[1], f) + RBOL + alt * Math.sin(PI * f), 0]; };
export const corBola = (k: number) => new THREE.Color(corDeg(Math.floor(cl(k, 0, 6)))).lerp(new THREE.Color(corDeg(Math.min(6, Math.floor(cl(k, 0, 6)) + 1))), cl(k, 0, 6) % 1).getStyle();
export const Escada: React.FC<{ n?: number; sobe?: number; brilho?: number; curva?: boolean; aceso?: number }> = ({ n = 4, sobe = 1, brilho = 0.4, curva = false, aceso = -1 }) => (<group>
  {Array.from({ length: curva ? 7 : n }, (_, i) => { const d = degrau(i), c = corDeg(i), k = c01(sobe * (curva ? 7 : n) - i), y = d[1] - 0.24 - 3 * (1 - k) ** 2; if (k <= 0.01) return null;
    return (<group key={i} position={[d[0], y, d[2]]}>
      <Pc g={rb(DXS * 0.97, 0.48, 2.3, 0.07)} m={brilhante(`deg${i <= 3 ? i : 6 - i}${aceso === i ? "a" : ""}`, c, (c === INDIGO ? 0.55 : 0.34) + brilho * (aceso === i ? 1.1 : 0.2))} />
      <mesh geometry={rb(DXS * 0.97, 0.48, 2.3, 0.07)} material={aro(2.2, 0.6, c === INDIGO ? INDIGO_L : "#FFF6DC")} scale={[1.02, 1.08, 1.02]} renderOrder={3} />
      <Pc g={rb(DXS * 0.95, 0.035, 0.05, 0.015)} m={liso(c === INDIGO ? INDIGO_L : "#FFF8E4")} p={[0, 0.245, 1.14]} sombra={false} />
      <Seg a={[0, -0.24, 0]} b={[0, -9, 0]} r={0.05} m={fis("haste", "#CDB184", { transparent: true, opacity: 0.5 })} junta={false} sombra={false} />
    </group>); })}
</group>);
/** a bolinha = o cérebro em miniatura (bege), com o halo da cor do degrau onde está */
export const Bolinha: React.FC<{ p: Vec3; cor?: string; s?: number; t?: number; brilho?: number; aceso?: number; sq?: number }> = ({ p, cor = MANT, s = 1, t = 0, brilho = 0.6, aceso = 1, sq = 0 }) => (<group position={p}>
  <Luz p={[0, 0, -0.5]} s={2.6 * s} a={brilho} c={cor} ordem={2} />
  <Cerebro s={RBOL * 1.12 * s} rot={[0.15, -0.5 + 0.2 * Math.sin(t * 1.4), 0]} aceso={aceso} luz={(i) => (i % 3 ? 0 : aceso)} t={t} />
  <group scale={[1 + 0.25 * sq, 1 - 0.3 * sq, 1 + 0.25 * sq]} />
</group>);

// ---------- a régua do cochilo e o despertador ----------
/** x da régua para `min` minutos (10 min = 1 unidade) */
export const xMin = (min: number) => min / 10;
export const R_FIM = 9.4, R_IND = [3, 7.6];
const Zona: React.FC<{ a: number; b: number; c: string; e: number; k: string }> = ({ a, b, c, e, k }) => b - a < 0.02 ? null : (<group position={[(a + b) / 2, 0, 0]}>
  <Pc g={rb(1, 0.62, 0.9, 0.06)} m={brilhante(`zona-${k}`, c, e)} s={[b - a, 1, 1]} /><mesh geometry={rb(1, 0.62, 0.9, 0.06)} material={aro(2.2, 0.55, c === INDIGO ? INDIGO_L : "#FFF6DC")} scale={[(b - a) * 1.005, 1.08, 1.04]} renderOrder={3} />
</group>);
/** a barra de vidro: azul-céu (sono leve) até 30 MIN, índigo (sono profundo) no meio, azul-céu no fim do ciclo. `ate` = comprimento visível; `poco` = alçapão aberto em x 3,9–5,1 */
export const Regua: React.FC<{ ate?: number; pulso?: number; poco?: number; marcas?: number[] }> = ({ ate = R_FIM, pulso = 0, poco = 0, marcas = [2, 3, 9] }) => { const z = (a: number, b: number, c: string, e: number, k: string) => <Zona key={k} a={Math.min(a, ate)} b={Math.min(b, ate)} c={c} e={e} k={k} />, eI = 0.5 + 0.5 * pulso;
  return (<group>
    {z(0, R_IND[0], CEU, 0.34, "c1")}{poco > 0.01 ? <>{z(R_IND[0], 3.9, INDIGO, eI, "i1")}{z(5.1, R_IND[1], INDIGO, eI, "i2")}</> : z(R_IND[0], R_IND[1], INDIGO, eI, "i")}{z(R_IND[1], R_FIM, CEU, 0.34, "c2")}
    <Pc g={rb(0.16, 0.9, 1.06, 0.05)} m={fis("ponta", VIDRO, { emissive: new THREE.Color("#B48A54"), emissiveIntensity: 0.3 })} p={[-0.08, 0, 0]} />
    {marcas.filter((x) => x <= ate + 0.01).map((x) => <Pc key={x} g={rb(0.07, 0.36, 0.07, 0.02)} m={liso("#FFF8E4")} p={[x, -0.5, 0.42]} sombra={false} />)}
    {poco > 0.01 ? (<group position={[4.5, 0, 0]}>
      <mesh geometry={rb(1.2, 4.6, 0.9, 0.06)} material={mat("sn-pocoD", () => new THREE.MeshBasicMaterial({ color: INDIGO_S, side: THREE.BackSide }))} position={[0, -2.6, 0]} />
      <mesh geometry={rb(1.2, 4.6, 0.9, 0.06)} material={aro(1.8, 0.7, INDIGO_L)} position={[0, -2.6, 0]} scale={[1.03, 1.01, 1.05]} renderOrder={4} />
      {[-1, 1].map((l) => <group key={l} position={[l * 0.6, 0.31, 0]} rotation={[0, 0, l * 1.45 * c01(poco)]}><Pc g={rb(0.58, 0.07, 0.86, 0.03)} m={brilhante("tampa", INDIGO, 0.7)} p={[-l * 0.29, 0, 0]} /></group>)}
    </group>) : null}
  </group>); };
/** o despertador manteiga (sem ponteiros e sem números): `toca` 0..1 = tremendo */
export const Despertador: React.FC<{ p: Vec3; s?: number; toca?: number; t?: number; rot?: Vec3 }> = ({ p, s = 1, toca = 0, t = 0, rot = [0, 0, 0] }) => { const mM = brilhante("desp", MANT, 0.3 + 0.5 * toca), tr = toca * 0.16 * Math.sin(t * 62);
  return (<group position={[p[0] + toca * 0.03 * Math.sin(t * 71), p[1], p[2]]} rotation={[rot[0], rot[1], rot[2] + tr]} scale={s}>
    {toca > 0.05 ? <Luz p={[0, 0.45, -0.3]} s={2.6 + 0.6 * Math.sin(t * 30)} a={0.55 * toca} c={MANT} ordem={2} /> : null}
    <group position={[0, 0.5, 0]}>
      <Pc g={cil(0.42, 0.42, 0.3, 36)} m={mM} r={[PI / 2, 0, 0]} /><Pc g={cil(0.34, 0.34, 0.02, 36)} m={fis("despF", "#FFF9E6", { roughness: 0.3, emissive: new THREE.Color("#B8A46A"), emissiveIntensity: 0.3 })} p={[0, 0, 0.16]} r={[PI / 2, 0, 0]} sombra={false} /><Pc g={bola(12)} m={liso(MANT_S)} p={[0, 0, 0.18]} s={0.045} sombra={false} />
      {[-1, 1].map((l) => <React.Fragment key={l}><group position={[l * 0.27, 0.42, 0]} rotation={[0, 0, -l * 0.5]}><Pc g={meia(true)} m={mM} s={[0.2, 0.17, 0.2]} /></group><Seg a={[l * 0.22, -0.34, 0]} b={[l * 0.34, -0.5, 0]} r={0.045} m={fis("despP", MANT_S)} /></React.Fragment>)}
      <Seg a={[0, 0.42, 0]} b={[0.1 * Math.sin(t * 60) * toca, 0.62, 0]} r={0.03} m={fis("despP", MANT_S)} /><Pc g={bola(12)} m={fis("despP", MANT_S)} p={[0.16 * Math.sin(t * 60) * toca, 0.64, 0]} s={0.07} />
    </group>
  </group>); };
/** seta 3D de `a` até `b` */
export const Flecha: React.FC<{ a: Vec3; b: Vec3; r?: number; cor?: string; e?: number }> = ({ a, b, r = 0.1, cor = "#F3E0B8", e = 0.3 }) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 0.08) return null; const hc = Math.min(L * 0.6, r * 4.2), u = d.clone().multiplyScalar(1 / L), m: Vec3 = [b[0] - u.x * hc, b[1] - u.y * hc, b[2] - u.z * hc], q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), u), mm = brilhante(`fl${cor}`, cor, e);
  return (<><Seg a={a} b={m} r={r} m={mm} sombra={false} /><group position={[b[0] - u.x * hc * 0.5, b[1] - u.y * hc * 0.5, b[2] - u.z * hc * 0.5]} quaternion={q}><Pc g={cone()} m={mm} s={[r * 2.5, hc, r * 2.5]} sombra={false} /></group></>); };

// ---------- a tomada, o plugue, a máquina-cérebro ----------
/** o cabo: do plugue (a) até a máquina (b), em barriga, balançando `bal` */
export const Cabo: React.FC<{ a: Vec3; b: Vec3; barriga?: number; bal?: number; t?: number; n?: number }> = ({ a, b, barriga = 0.9, bal = 0, t = 0, n = 14 }) => { const pt = (i: number): Vec3 => { const u = i / n, s = Math.sin(PI * u); return [mix(a[0], b[0], u) + bal * s * 0.5 * Math.sin(t * 7 + u * 3), mix(a[1], b[1], u) - barriga * s + bal * 0.25 * s * Math.cos(t * 7), mix(a[2], b[2], u) + 0.5 * s]; }; const m = fis("cabo", "#D9D2C4", { roughness: 0.5 });
  return <>{Array.from({ length: n }, (_, i) => <Seg key={i} a={pt(i)} b={pt(i + 1)} r={0.085} m={m} />)}</>; };
/** tomada de vidro na parede (origem no centro do espelho, olhando para +z) + plugue pérola a `fora` unidades */
export const Tomada: React.FC<{ fora?: number; sq?: number; giro?: number }> = ({ fora = 0, sq = 0, giro = 0 }) => (<group>
  <Pc g={rb(2.3, 2.3, 0.3, 0.12)} m={fis("espelho", VIDRO, { roughness: 0.25, clearcoat: 1, emissive: new THREE.Color("#B48A54"), emissiveIntensity: 0.26 })} /><mesh geometry={rb(2.3, 2.3, 0.3, 0.12)} material={aro(2.2, 0.6, "#FFF2D2")} scale={[1.03, 1.03, 1.3]} renderOrder={3} />
  <Pc g={cil(0.78, 0.78, 0.08, 40)} m={fis("miolo", CREME, { roughness: 0.4 })} p={[0, 0, 0.16]} r={[PI / 2, 0, 0]} />
  {[-0.27, 0.27].map((x) => <Pc key={x} g={cil(0.1, 0.1, 0.1, 16)} m={liso("#2A1A10")} p={[x, 0, 0.2]} r={[PI / 2, 0, 0]} sombra={false} />)}
  <group position={[0, -0.25 * fora * fora * 0.2, 0.2 + fora]} rotation={[0.25 * giro, 0.5 * giro, 0.3 * giro]} scale={[1 + 0.25 * sq, 1 + 0.25 * sq, 1 - 0.35 * sq]}>
    {[-0.27, 0.27].map((x) => <Pc key={x} g={cil(0.075, 0.075, 0.5, 14)} m={fis("pino", "#E8E2D2", { roughness: 0.25, metalness: 0.6 })} p={[x, 0, 0.2]} r={[PI / 2, 0, 0]} />)}
    <Pc g={rb(0.95, 0.8, 0.7, 0.16)} m={fis("plugue", PEROLA, { roughness: 0.22, clearcoat: 1, emissive: new THREE.Color(PEROLA_S), emissiveIntensity: 0.3 })} p={[0, 0, 0.75]} />
    <Pc g={cil(0.16, 0.24, 0.4, 18)} m={fis("plugue", PEROLA)} p={[0, 0, 1.25]} r={[PI / 2, 0, 0]} />
  </group>
</group>);
/** a máquina-cérebro: base escura, cúpula de vidro, o cérebro dentro (`liga` 0..1) */
export const Maquina: React.FC<{ p: Vec3; liga: number; t: number; tranco?: number }> = ({ p, liga, t, tranco = 0 }) => (<group position={[p[0] + 0.02 * liga * Math.sin(t * 38), p[1] + 0.25 * tranco, p[2]]} rotation={[0, 0, 0.12 * tranco]}>
  <Pc g={rb(2.6, 0.7, 2, 0.12)} m={fis("maqB", "#5A4230", { roughness: 0.5 })} p={[0, -1.2, 0]} />
  {[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => <Pc key={i} g={bola(10)} m={liso(liga > 0.3 ? PEROLA : "#6E5A46")} p={[x, -1.2, 1.01]} s={0.07 * (liga > 0.3 ? 1 + 0.3 * Math.sin(t * 9 + i * 1.3) : 0.8)} sombra={false} />)}
  <Cerebro p={[0, 0.02, 0]} s={0.95} rot={[0, -0.5, 0]} aceso={0.25 + 0.5 * liga} luz={(i) => liga * (0.5 + 0.5 * Math.sin(t * 6 + i * 2.1))} t={t} />
  <mesh geometry={bola(40)} material={aro(2.6, 0.6, "#FFF0CC")} scale={[1.28, 1.22, 1.28]} position={[0, 0.02, 0]} renderOrder={12} />
</group>);

// ---------- a sala (sofá, mesinha, prato, janela de luz, tapete, parede) ----------
/** a sala: chão em y = 0; sofá de x −2,6 a 2,6 (assento em y 1,25); mesinha à esquerda; `tarde` 0 = meio-dia, 1 = tarde baixa */
export const Sala: React.FC<{ tarde?: number; t?: number; despertador?: React.ReactNode }> = ({ tarde = 0, despertador }) => { const mS = argila("sofa", SOFA, 0.08, { roughness: 0.8, clearcoat: 0.1 }), mS2 = argila("sofa2", SOFA_S, 0.06, { roughness: 0.85, clearcoat: 0.05 });
  return (<group>
    <Pc g={rb(30, 0.2, 14, 0.05)} m={argila("chao", "#D9BE92", 0.08, { roughness: 0.75, clearcoat: 0.15 })} p={[0, -0.1, 1]} sombra={false} />
    <Pc g={rb(30, 12, 0.3, 0.05)} m={argila("parede", "#C9A678", 0.1, { roughness: 0.85, clearcoat: 0.05 })} p={[0, 6, -2.2]} sombra={false} />
    <Pc g={rb(30, 0.5, 0.16, 0.04)} m={mS2} p={[0, 0.25, -2]} sombra={false} />
    <Pc g={rb(9, 0.08, 4.6, 0.04)} m={argila("tapete", "#B98452", 0.06, { roughness: 0.95, clearcoat: 0 })} p={[0.2, 0.04, 2.6]} sombra={false} /><Pc g={rb(8.2, 0.09, 3.8, 0.04)} m={argila("tapete2", "#D4AE7C", 0.06, { roughness: 0.95, clearcoat: 0 })} p={[0.2, 0.045, 2.6]} sombra={false} />
    <Pc g={rb(6.6, 0.5, 2.5, 0.12)} m={mS2} p={[0, 0.4, -0.2]} /><Pc g={rb(5.3, 0.6, 2.2, 0.2)} m={mS} p={[0, 0.95, 0]} /><Pc g={rb(6.6, 2.1, 0.8, 0.3)} m={mS} p={[0, 1.75, -1.15]} />
    {[-1, 1].map((l) => <Pc key={l} g={rb(0.85, 1.5, 2.5, 0.3)} m={mS} p={[l * 3.05, 1.05, -0.2]} />)}
    <Pc g={rb(1.5, 0.55, 1.2, 0.26)} m={argila("almofada", "#E3C89C", 0.1, { roughness: 0.8 })} p={[-2.1, 1.5, 0.05]} r={[0, 0, 0.25]} />
    <Pc g={cil(1.05, 1.05, 0.14, 40)} m={argila("mesa", MADEIRA, 0.06)} p={[-5.3, 1.55, 0.6]} /><Seg a={[-5.3, 1.5, 0.6]} b={[-5.3, 0, 0.6]} r={0.12} m={argila("mesa", MADEIRA, 0.06)} junta={false} /><Pc g={cil(0.6, 0.7, 0.1, 30)} m={argila("mesa", MADEIRA, 0.06)} p={[-5.3, 0.05, 0.6]} />
    <Pc g={cil(0.62, 0.46, 0.09, 36)} m={fis("prato", CREME, { roughness: 0.3, clearcoat: 1 })} p={[-5.5, 1.67, 0.75]} />{[0, 1, 2, 3].map((i) => <Pc key={i} g={bola(8)} m={argila("migalha", "#B98452", 0.05)} p={[-5.6 + 0.16 * i, 1.74, 0.7 + 0.1 * Math.sin(i * 2.3)]} s={0.04} sombra={false} />)}
    {despertador}
    {/* a mancha de luz da janela no chão e na parede: alta e curta ao meio-dia, baixa e alongada de tarde */}
    <mesh geometry={G("sn-plano", () => new THREE.PlaneGeometry(1, 1))} material={mat("sn-janela", () => new THREE.MeshBasicMaterial({ color: MANT_L, transparent: true, opacity: 0.36, depthWrite: false, blending: THREE.AdditiveBlending }))} position={[mix(-4.6, 0.6, tarde), 0.07, 2.6]} rotation={[-PI / 2, 0, mix(0.1, 0.55, tarde)]} scale={[mix(3.2, 8.5, tarde), 2.6, 1]} renderOrder={5} />
    <mesh geometry={G("sn-plano", () => new THREE.PlaneGeometry(1, 1))} material={mat("sn-janela", () => new THREE.MeshBasicMaterial({ color: MANT_L, transparent: true, opacity: 0.36, depthWrite: false, blending: THREE.AdditiveBlending }))} position={[mix(-7, 3.4, tarde), mix(5.6, 4.2, tarde), -2.02]} rotation={[0, 0, mix(0.06, 0.3, tarde)]} scale={[mix(2.4, 5.2, tarde), mix(3.8, 2.6, tarde), 1]} renderOrder={5} />
  </group>); };

// ---------- a ladeira e a bola pesada (L09), o celular (L08) ----------
export const Ladeira: React.FC<{ x: number; giro: number }> = ({ x, giro }) => { const AN = -0.2, y = (q: number) => Math.tan(AN) * q;
  return (<group>
    <group rotation={[0, 0, AN]}><Pc g={rb(13, 0.5, 2.6, 0.08)} m={fis("ladeira", VIDRO, { roughness: 0.22, clearcoat: 1, emissive: new THREE.Color("#B48A54"), emissiveIntensity: 0.26 })} p={[0, -0.25, 0]} /><mesh geometry={rb(13, 0.5, 2.6, 0.08)} material={aro(2.2, 0.6, "#FFF2D2")} position={[0, -0.25, 0]} scale={[1.01, 1.1, 1.03]} renderOrder={3} /><Pc g={rb(12.8, 0.035, 0.05, 0.015)} m={liso("#FFF8E4")} p={[0, 0.005, 1.29]} sombra={false} /></group>
    <group position={[x, y(x) + 1.02 / Math.cos(AN), 0]} rotation={[0, 0, -giro]}>
      <Pc g={bola(48)} m={argila("boliche", "#5A3A26", 0.05, { roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 })} s={1} />
      {[[0.1, 0.5], [-0.18, 0.72], [0.32, 0.75]].map(([a, b], i) => <Pc key={i} g={bola(12)} m={liso("#1C100A")} p={[Math.sin(b) * Math.sin(a) * 0.97, Math.cos(b) * 0.97, Math.sin(b) * Math.cos(a) * 0.97]} s={0.09} sombra={false} />)}
    </group>
  </group>); };
export const Celular: React.FC<{ p: Vec3; rot?: Vec3; a?: number }> = ({ p, rot = [0, 0, 0], a = 1 }) => { const tr = a < 1, mk = (k: string, c: string) => { const m = fis(`cel-${k}-${tr}`, c, { roughness: 0.3, transparent: tr, depthWrite: !tr }); m.opacity = a; return m; };
  return (<group position={p} rotation={rot}>
    <Pc g={rb(1.5, 2.9, 0.16, 0.14)} m={mk("corpo", "#4A3526")} sombra={!tr} /><Pc g={rb(1.3, 2.6, 0.02, 0.05)} m={mk("tela", "#F6ECD2")} p={[0, 0, 0.085]} sombra={false} />
    {[0.9, 0.5, 0.1, -0.3, -0.7].map((y, i) => <Pc key={i} g={rb(i === 0 ? 1.0 : i % 2 ? 0.9 : 0.6, i === 0 ? 0.3 : 0.14, 0.01, 0.004)} m={mk(i === 0 ? "bloco" : "linha", i === 0 ? "#B98452" : "#8A6A48")} p={[i === 0 ? 0 : -0.15 + 0.05 * i, y, 0.1]} sombra={false} />)}
  </group>); };
