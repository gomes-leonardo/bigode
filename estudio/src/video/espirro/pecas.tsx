// Peças 3D do Short "segurar espirro" (Three.js via @remotion/three): a CABEÇA DE VIDRO em perfil (bege translúcida,
// SEM olhos e SEM rosto desenhado) com os tubos de vidro de parede fina por dentro — narina, cavidade do nariz, boca,
// garganta, o TUBINHO que liga o fundo do nariz ao ouvido, a câmara do ouvido e o TÍMPANO (disco fino de vidro).
// O AR é pérola (contas, bolha, anéis); pressão/dano em coral; pó em ocre. Dedo e mão de vidro bege.
// Unidade: a cabeça tem ~2,7 de altura, olhando para +X (o rosto à direita do quadro), plano médio em z = 0.
// Tudo é função fechada dos parâmetros (sem estado).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Inst, Pc, Seg, bola, mat } from "../mosca/base";
import { c01, mix } from "../papel/base";
import { aro, vidro } from "../pulmoes/base";
import { Brilho, BEGE, CORAL, MANT, MENTA, OCRE, OCRE_S, PEROLA, mBege } from "../olho/pecas";

export { Brilho, DedoUnha, Fita, Anel, BEGE, CORAL, CORAL_L, CORAL_S, CEU, MANT, MANT_L, MENTA, OCRE, PEROLA, SUJO } from "../olho/pecas";
const PI = Math.PI;

// ---------- o perfil da cabeça (olhando para +X) ----------
const PERFIL: [number, number][] = [[-0.42, -1.55], [-0.5, -1.0], [-0.74, -0.55], [-0.93, -0.1], [-0.95, 0.35], [-0.78, 0.78], [-0.4, 1.05], [0.1, 1.1], [0.52, 0.95], [0.78, 0.62], [0.87, 0.3], [0.85, 0.14], [0.97, -0.04], [1.1, -0.19], [1.03, -0.29], [0.9, -0.32], [0.94, -0.42], [0.88, -0.5], [0.93, -0.58], [0.87, -0.72], [0.83, -0.86], [0.55, -0.95], [0.3, -1.02], [0.27, -1.55]];
const ESP = 0.4; // meia espessura do sólido (o bisel soma ~0,12)
const gCabeca = () => G("es-cabeca", () => { const s = new THREE.Shape(); s.moveTo(PERFIL[0][0], PERFIL[0][1]); s.splineThru(PERFIL.slice(1).map(([x, y]) => new THREE.Vector2(x, y))); s.lineTo(PERFIL[0][0], PERFIL[0][1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: 2 * ESP, bevelEnabled: true, bevelThickness: 0.13, bevelSize: 0.07, bevelSegments: 6, curveSegments: 90 }); g.translate(0, 0, -ESP); g.computeVertexNormals(); return g; });
const mCasca = () => vidro("es-casca", "#F4E2C2", 0.05, 0.72, 2.0, THREE.DoubleSide);
const mMiolo = () => mat("es-miolo", () => new THREE.MeshPhysicalMaterial({ color: BEGE, transparent: true, opacity: 0.13, roughness: 0.25, depthWrite: false, emissive: new THREE.Color("#C99A5C"), emissiveIntensity: 0.25, side: THREE.FrontSide }));
const mTubo = () => vidro("es-tubo", "#FFF3DC", 0.1, 0.9, 1.6, THREE.DoubleSide);
const mTuboIn = () => mat("es-tuboin", () => new THREE.MeshPhysicalMaterial({ color: "#F6E7CB", transparent: true, opacity: 0.2, roughness: 0.2, depthWrite: false, emissive: new THREE.Color("#E8C890"), emissiveIntensity: 0.35 }));
const mBrilha = (k: string, c: string, e = 0.9, a = 1) => mat(`es-br${k}${a}`, () => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: e, roughness: 0.3, transparent: a < 1, opacity: a, depthWrite: a >= 1 }));

// ---------- as vias (curvas no plano médio) ----------
const v3 = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2] ?? 0);
const _cv = new Map<string, THREE.CatmullRomCurve3>();
const curva = (k: string, pts: number[][]) => { if (!_cv.has(k)) _cv.set(k, new THREE.CatmullRomCurve3(pts.map(v3))); return _cv.get(k)!; };
export const VIA = {
  nariz: () => curva("nariz", [[1.0, -0.27], [0.82, -0.2], [0.55, -0.1], [0.25, -0.09], [0.02, -0.16]]),
  garganta: () => curva("garg", [[0.02, -0.16], [-0.08, -0.36], [-0.1, -0.66], [-0.06, -1.0], [0.0, -1.55]]),
  boca: () => curva("boca", [[0.9, -0.5], [0.65, -0.48], [0.36, -0.46], [0.1, -0.5], [-0.08, -0.64]]),
  tubinho: () => curva("tubinho", [[0.0, -0.14, 0.0], [-0.16, -0.06, 0.03], [-0.32, 0.03, 0.07], [-0.43, 0.09, 0.1]]),
};
export const OUVIDO: Vec3 = [-0.46, 0.1, 0.12], TIMPANO: Vec3 = [-0.46, 0.1, 0.25], CAVIDADE: Vec3 = [0.5, -0.1, 0], NARINA: Vec3 = [1.02, -0.28, 0], BOCA: Vec3 = [0.92, -0.5, 0];
export const pVia = (v: keyof typeof VIA, u: number): Vec3 => { const p = VIA[v]().getPoint(c01(u)); return [p.x, p.y, p.z]; };
const gTubo = (v: keyof typeof VIA, r: number) => G(`es-tubo${v}${r}`, () => new THREE.TubeGeometry(VIA[v](), 80, r, 20, false));
const R_VIA: Record<keyof typeof VIA, number> = { nariz: 0.075, garganta: 0.085, boca: 0.062, tubinho: 0.024 };

/** a cabeça de vidro com as vias. `luzCav` acende a cavidade; `coral` tinge a cavidade de coral pálido; `tubo` destaca o
 * tubinho; `estufa`/`racha` deformam e trincam o tímpano; `mancha` = o cortezinho coral na garganta (0–1); `infla` = o
 * sólido incha (pulso) */
export const Cabeca: React.FC<{ p?: Vec3; rotY?: number; infla?: number; treme?: number; luzCav?: number; coral?: number; tubo?: number; estufa?: number; racha?: number; mancha?: number; timpanoK?: number; children?: React.ReactNode }> = ({ p = [0, 0, 0], rotY = 0, infla = 0, treme = 0, luzCav = 0, coral = 0, tubo = 0, estufa = 0, racha = 0, mancha = 0, timpanoK = 1, children }) => (
  <group position={[p[0] + treme * 0.012, p[1], p[2]]} rotation={[0, rotY, 0]} scale={1 + 0.02 * infla}>
    {(Object.keys(VIA) as (keyof typeof VIA)[]).map((v) => (<group key={v}>
      <mesh geometry={gTubo(v, R_VIA[v])} material={mTuboIn()} renderOrder={4} />
      <mesh geometry={gTubo(v, R_VIA[v])} material={mTubo()} renderOrder={5} />
      {v === "tubinho" && tubo > 0.01 ? <mesh geometry={gTubo(v, R_VIA[v] * 1.25)} material={mBrilha(`tub${Math.round(tubo * 10)}`, PEROLA, 0.9, Math.round(c01(tubo) * 10) / 20)} renderOrder={6} /> : null}
    </group>))}
    {/* a cavidade do nariz: uma câmara de vidro alongada */}
    <mesh geometry={bola(40)} material={mTuboIn()} position={CAVIDADE} scale={[0.36, 0.13, 0.2]} renderOrder={4} />
    <mesh geometry={bola(40)} material={mTubo()} position={CAVIDADE} scale={[0.36, 0.13, 0.2]} renderOrder={5} />
    {luzCav > 0.01 ? <Brilho p={CAVIDADE} s={[1.0, 0.5]} a={0.7 * luzCav} c={MANT} /> : null}
    {coral > 0.01 ? <Brilho p={CAVIDADE} s={[0.95, 0.42]} a={0.85 * coral} c={CORAL} /> : null}
    {/* o ouvido: câmara, tímpano (disco fino que estufa) e o canal até a superfície */}
    <mesh geometry={bola(32)} material={mTuboIn()} position={OUVIDO} scale={0.085} renderOrder={4} />
    <mesh geometry={bola(32)} material={mTubo()} position={OUVIDO} scale={0.085} renderOrder={5} />
    <Seg a={[TIMPANO[0], TIMPANO[1], TIMPANO[2] + 0.02]} b={[TIMPANO[0], TIMPANO[1], 0.52]} r={0.052} m={mTubo()} junta={false} sombra={false} />
    {timpanoK > 0.01 ? <Timpano p={TIMPANO} estufa={estufa} racha={racha} s={timpanoK} /> : null}
    {/* a garganta: o cortezinho coral na parede do fundo */}
    {mancha > 0.01 ? <group position={[-0.17, -0.78, 0.02]}><mesh geometry={bola(20)} material={mBrilha("mancha", CORAL, 0.9)} scale={[0.02 + 0.012 * c01(mancha * 2), 0.06 * c01(mancha * 1.4), 0.02]} renderOrder={9} /><Brilho p={[0, 0, 0.05]} s={0.22} a={0.55 * c01(mancha - 0.4)} c={CORAL} /></group> : null}
    {/* o sólido: miolo bege bem leve + casca de vidro com borda clara */}
    <mesh geometry={gCabeca()} material={mMiolo()} renderOrder={8} />
    <mesh geometry={gCabeca()} material={mCasca()} renderOrder={10} />
    {children}
  </group>
);
/** o tímpano: disco fino de vidro pérola (estufa = vira lente para fora; racha = linha coral) */
export const Timpano: React.FC<{ p: Vec3; estufa?: number; racha?: number; s?: number; ok?: boolean }> = ({ p, estufa = 0, racha = 0, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={bola(40)} material={mat("es-timp", () => new THREE.MeshPhysicalMaterial({ color: "#F7EBD6", transparent: true, opacity: 0.55, roughness: 0.15, clearcoat: 1, depthWrite: false, emissive: new THREE.Color("#E5CFA6"), emissiveIntensity: 0.35 }))} position={[0, 0, 0.012 + 0.05 * estufa]} scale={[0.105, 0.105, 0.012 + 0.07 * estufa]} renderOrder={12} />
    <mesh geometry={bola(40)} material={aro(1.6, 0.95, PEROLA, THREE.DoubleSide)} position={[0, 0, 0.012 + 0.05 * estufa]} scale={[0.107, 0.107, 0.014 + 0.07 * estufa]} renderOrder={13} />
    {racha > 0.01 ? [[-0.07, 0.05, 0.0, -0.01], [0.0, -0.01, 0.06, -0.05], [0.0, -0.01, 0.02, 0.07]].map(([x0, y0, x1, y1], i) => { const k = c01(racha * 1.6 - i * 0.25); return k > 0.01 ? <Seg key={i} a={[x0, y0, 0.03 + 0.1 * estufa]} b={[mix(x0, x1, k), mix(y0, y1, k), 0.03 + 0.1 * estufa]} r={0.0055} m={mBrilha("racha", CORAL, 1.1)} junta={false} sombra={false} /> : null; }) : null}
  </group>
);

// ---------- o ar (pérola), o pó (ocre), a bolha, as contas ----------
/** contas de ar pérola espalhadas ao longo de uma via, de `de` a `ate`, correndo com `fase` */
export const Contas: React.FC<{ via: keyof typeof VIA; de: number; ate: number; n?: number; fase?: number; r?: number; c?: string; a?: number }> = ({ via, de, ate, n = 10, fase = 0, r = 0.022, c = PEROLA, a = 1 }) => {
  if (ate - de <= 0.005 || a <= 0.01) return null;
  const cv = VIA[via]();
  return <Inst g={bola(12)} m={mBrilha(`conta${c}`, c, 1.0)} n={n} sombra={false} ordem={14} f={(i, o) => { const u = de + (ate - de) * (((i + 0.5) / n + fase) % 1), q = cv.getPoint(c01(u)); o.position.set(q.x, q.y, q.z + 0.01 * Math.sin(i * 2.1)); o.scale.setScalar(r * (0.75 + 0.5 * ((i * 37) % 7) / 7) * a); }} />;
};
/** nuvem de partículas (pó ocre ou ar pérola) — posições já calculadas */
export const Nuvem: React.FC<{ pts: Vec3[]; r?: number; c?: string; e?: number }> = ({ pts, r = 0.02, c = OCRE, e = 0.3 }) => pts.length ? <Inst g={bola(10)} m={mBrilha(`nuv${c}${e}`, c, e)} n={pts.length} sombra={false} ordem={14} f={(i, o) => { const q = pts[i]; o.position.set(q[0], q[1], q[2]); o.scale.setScalar(r * (0.7 + 0.6 * ((i * 53) % 9) / 9)); }} /> : null;
/** a bolha de ar preso: esfera pérola translúcida com borda clara */
export const Bolha: React.FC<{ p: Vec3; s: number | Vec3; a?: number }> = ({ p, s, a = 1 }) => a <= 0.01 ? null : (
  <group position={p} scale={s}>
    <mesh geometry={bola(40)} material={mat("es-bolhaIn", () => new THREE.MeshPhysicalMaterial({ color: PEROLA, transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false, emissive: new THREE.Color("#C8D2EC"), emissiveIntensity: 0.5 }))} renderOrder={15} />
    <mesh geometry={bola(40)} material={aro(1.8, 0.95, PEROLA)} renderOrder={16} />
    <Brilho p={[-0.35, 0.4, 0.8]} s={0.45} a={0.6 * a} c="#FFFFFF" />
  </group>
);
/** anel de ar (toro pérola ou coral) no plano YZ (perpendicular à via que corre em X) */
export const AnelAr: React.FC<{ p: Vec3; R: number; a?: number; c?: string; tubo?: number; rot?: Vec3 }> = ({ p, R, a = 1, c = PEROLA, tubo = 0.012, rot = [0, PI / 2, 0] }) => a <= 0.01 ? null : (
  <mesh geometry={G(`es-anel${tubo}`, () => new THREE.TorusGeometry(1, tubo, 8, 64))} material={mBrilha(`anelAr${c}${Math.round(a * 10)}`, c, 1.1, Math.max(0.1, Math.round(c01(a) * 10) / 10))} position={p} rotation={rot} scale={[R, R, R]} renderOrder={17} />
);
/** a MÃO de vidro que tapa narina e boca juntas (palma de frente para o rosto, dedos para cima) */
export const MaoVidro: React.FC<{ p: Vec3; s?: number; rot?: Vec3 }> = ({ p, s = 1, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot} scale={s}>
    <Pc g={bola(40)} m={mBege()} s={[0.11, 0.42, 0.3]} />
    {[-0.17, -0.06, 0.05, 0.16].map((z, i) => <Seg key={i} a={[0.0, 0.32, z]} b={[-0.04, 0.62 - 0.04 * Math.abs(i - 1.5), z * 1.08]} r={0.055} m={mBege()} />)}
    <Seg a={[0.02, -0.18, 0.24]} b={[-0.05, 0.02, 0.4]} r={0.06} m={mBege()} />
    <Seg a={[0.06, -0.3, 0]} b={[0.25, -1.3, 0]} r={0.15} r2={0.17} m={mBege()} junta={false} />
    <mesh geometry={bola(40)} material={aro(2.2, 0.75, "#FFEBC4")} scale={[0.112, 0.425, 0.305]} renderOrder={3} />
  </group>
);
/** carimbo/marcas de cor reservada em 3D não são usados: X, setas e selo são 2D por cima (projetados) */
export const cores = { CORAL, MENTA, PEROLA, OCRE, OCRE_S };
