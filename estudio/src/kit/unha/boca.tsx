// DENTES, BOCA DE VIDRO e MANDÍBULA (kit unha): incisivos de esmalte pérola com translucidez suave (transmissão 0,15,
// rugosidade 0,25) em arcada, gengiva rosa, lábios coral pálido de vidro, língua rosa, tudo estilizado e liso (sem rosto,
// sem sangue). Dente racha (linha branca que cresce), lasca (o canto sai e cai girando) e entorta (giro com mola).
// MANDÍBULA = osso de vidro simples com a articulação (ponto coral que pulsa + anel). Origem = centro da arcada no plano
// de mordida; +Z = para a frente (os incisivos em z ≈ 0,024 m), +Y = para cima. Metros.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { G, c01, mat, mix, mixCor } from "../banho/base";
import type { Vec3 } from "../Planeta3D";
import { CU, matCasca, matDente } from "./base";

export const ARC = { R: 0.024, Rinf: 0.0215, ladoS: [0.0086, 0.0068, 0.0078, 0.0071, 0.0068], ladoI: [0.0056, 0.006, 0.0068, 0.0072, 0.0072], hS: [0.0108, 0.0094, 0.0102, 0.0082, 0.0076], hI: [0.0092, 0.0094, 0.0102, 0.0082, 0.0076] } as const;
/** geometria de um dente (incisivo/canino estilizado): y = 0 na borda incisal, cresce para a raiz; fino na borda */
export const geoDente = (lascado = false) => G(`dente${lascado}`, () => {
  const g = new RoundedBoxGeometry(1, 1, 1, 5, 0.22), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i) + 0.5, z = P.getZ(i);
    if (lascado && y < 0.34 && x > -0.02) { const corte = 0.34 - 0.62 * (x + 0.02); if (y < corte) y = Math.max(y, corte); }
    const w = mix(1.0, 0.74, Math.pow(y, 1.4)), d = mix(0.36, 0.82, Math.sqrt(c01(y)));
    x *= w; z = z * d + 0.12 * (0.25 - x * x) * (1 - y * 0.5);
    P.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
});
type Dt = { pos: Vec3; yaw: number; w: number; h: number; d: number; sup: boolean; i: number };
/** posição de cada dente na arcada (i = 0 central … 4; lado −1/1) */
export const dentes = (sup: boolean): Dt[] => {
  const o: Dt[] = [], L = sup ? ARC.ladoS : ARC.ladoI, H = sup ? ARC.hS : ARC.hI, R = sup ? ARC.R : ARC.Rinf;
  for (const lado of [-1, 1]) { let s = 0; L.forEach((w, i) => { const c = s + w / 2; s += w + 0.0003; const a = (lado * c) / R; o.push({ pos: [R * Math.sin(a), 0, R * Math.cos(a)], yaw: a, w, h: H[i], d: w * 0.85, sup, i: lado < 0 ? i : 5 + i }); }); }
  return o;
};
export type ArcadaP = {
  sup: boolean; abre?: number;
  /** entorta os dentes da frente (0–1 → 6°) */ torto?: number;
  /** rachadura branca no incisivo central esquerdo 0–1 */ racha?: number;
  /** a lasca (canto) saiu do incisivo central esquerdo: true depois de soltar */ lascado?: boolean;
  /** cor dos dentes (pérola) e da gengiva */ cor?: string; gengiva?: boolean; chave?: string; sombra?: boolean;
  /** só estes dentes (i: 0–4 lado esquerdo, 5–9 lado direito; 0 e 5 = centrais) */ so?: number[];
};
const curvaArco = (R: number, a0: number, a1: number, y: number, dz = 0) => new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const a = mix(a0, a1, i / 12); return new THREE.Vector3(R * Math.sin(a), y, R * Math.cos(a) + dz); }));
export const Arcada: React.FC<ArcadaP> = ({ sup, abre = 0, torto = 0, racha = 0, lascado = false, cor = CU.perola, gengiva = true, chave = "a", sombra = true, so }) => {
  const s = sup ? 1 : -1, md = matDente(chave, cor);
  const gen = G(`gengiva${sup}`, () => new THREE.TubeGeometry(curvaArco(sup ? ARC.R - 0.0012 : ARC.Rinf - 0.0012, -1.25, 1.25, 0), 64, 0.0052, 16, false));
  const mg = mat("gengivaM", () => new THREE.MeshPhysicalMaterial({ color: CU.gengiva, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 0.5, sheenColor: new THREE.Color("#FFE0E4") }));
  const ds = dentes(sup).filter((d) => !so || so.includes(d.i));
  return (<group position={[0, s * abre, 0]}>
    {ds.map((d) => { const frente = d.i === 0 || d.i === 5 || d.i === 1 || d.i === 6, rz = frente ? (d.i < 5 ? 1 : -1) * 0.105 * torto * (d.i === 0 || d.i === 5 ? 1 : 0.6) : 0, rx = frente ? 0.06 * torto * (d.i % 2 ? 1 : -1) : 0;
      return (<group key={d.i} position={[d.pos[0], 0, d.pos[2]]} rotation={[0, d.yaw, 0]}>
        <group rotation={[rx, 0, rz + (sup ? 0 : Math.PI)]}>
          <mesh geometry={geoDente(lascado && sup && d.i === 0)} material={md} scale={[d.w, d.h, d.d]} position={[0, 0.0004, 0]} castShadow={sombra} receiveShadow />
          {sup && d.i === 0 && racha > 0.001 ? <mesh geometry={G("rachaDente", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.0006, 0.0012, 0.0021], [-0.0004, 0.0034, 0.0024], [0.0005, 0.0056, 0.0027], [-0.0002, 0.0078, 0.0029]].map((p) => new THREE.Vector3(...p))), 32, 0.00012, 5, false))} material={mat("rachaDenteM", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF" }))} ref={(m) => { if (m) m.geometry.setDrawRange(0, Math.floor((c01(racha) * m.geometry.index!.count) / 30) * 30); }} /> : null}
        </group>
      </group>); })}
    {gengiva ? <mesh geometry={gen} material={mg} position={[0, s * 0.0105, 0]} scale={[1, 0.85, 1]} castShadow={sombra} receiveShadow /> : null}
  </group>);
};
/** o canto do incisivo central esquerdo (a lasca que sai), na posição de montagem dentro da arcada de cima */
export const LASCA_DENTE: { pos: Vec3; yaw: number } = (() => { const d = dentes(true)[0]; return { pos: [d.pos[0] + 0.0022 * Math.cos(d.yaw), 0.0016, d.pos[2] - 0.0022 * Math.sin(d.yaw) + 0.0006], yaw: d.yaw }; })();
export const LascaDente: React.FC<{ p: Vec3; rot: Vec3; s?: number }> = ({ p, rot, s = 1 }) => <mesh geometry={G("lascaDente", () => new THREE.TetrahedronGeometry(0.0026, 1))} material={matDente("lasca")} position={p} rotation={rot} scale={[s * 1.1, s * 0.8, s * 0.5]} castShadow />;

// ---------- boca de vidro ----------
export type BocaP = {
  abre?: number; careta?: number; lingua?: number;
  /** 0 = sem lábios (S09: só os dentes) */ labios?: number;
  /** a boca fica esverdeada 0–1 */ verde?: number;
  /** casca de vidro da cabeça (0–1) */ cabeca?: number;
  torto?: number; racha?: number; lascado?: boolean; sombra?: boolean;
};
const labio = (sup: boolean, careta: number, abre: number) => {
  const pts: THREE.Vector3[] = [], s = sup ? 1 : -1;
  for (let i = 0; i <= 16; i++) { const u = i / 16 - 0.5, a = u * 2.2 * (1 - 0.35 * careta), R = ARC.R + 0.0058 + 0.004 * careta * Math.cos(u * Math.PI);
    const y = s * (0.0062 + abre * 0.5 + 0.0018 * Math.cos(u * Math.PI * 2) * (sup ? 1 : 0.3) * (1 - careta)) + s * careta * 0.0025 * Math.cos(u * 6 * Math.PI);
    pts.push(new THREE.Vector3(R * Math.sin(a), y, R * Math.cos(a))); }
  return new THREE.CatmullRomCurve3(pts);
};
export const BocaVidro: React.FC<BocaP> = ({ abre = 0.004, careta = 0, lingua = 0, labios = 1, verde = 0, cabeca = 0, torto = 0, racha = 0, lascado = false, sombra = true }) => {
  const q = (x: number) => Math.round(x * 20) / 20, ab = q(abre * 250) / 250, ca = q(careta);
  const lS = G(`labS${ab}_${ca}`, () => new THREE.TubeGeometry(labio(true, ca, ab), 48, 0.0052 * (1 - 0.15 * ca), 14, false));
  const lI = G(`labI${ab}_${ca}`, () => new THREE.TubeGeometry(labio(false, ca, ab), 48, 0.0058 * (1 - 0.15 * ca), 14, false));
  const corL = mixCor(CU.labio, "#C9DE9A", 0.45 * verde), mL = matCasca(corL, 0.78, "lab");
  const mLin = mat("lingua", () => new THREE.MeshPhysicalMaterial({ color: CU.lingua, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 })); mLin.color.set(mixCor(CU.lingua, "#B9CF7E", 0.35 * verde));
  const fundo = mat("bocaFundo", () => new THREE.MeshStandardMaterial({ color: CU.boca, roughness: 0.9 }));
  return (<group>
    <Arcada sup abre={ab / 2} torto={torto} racha={racha} lascado={lascado} sombra={sombra} chave="s" cor={mixCor(CU.perola, "#E6F0C8", 0.4 * verde)} />
    <Arcada sup={false} abre={ab / 2} torto={torto * 0.6} sombra={sombra} chave="i" cor={mixCor(CU.perola, "#E6F0C8", 0.4 * verde)} />
    <mesh geometry={G("linguaG", () => new THREE.SphereGeometry(1, 32, 20))} material={mLin} position={[0, -ab / 2 - 0.004 + 0.003 * lingua, 0.006 + 0.026 * lingua]} scale={[0.017, 0.0055, 0.022]} rotation={[-0.15 - 0.25 * lingua, 0, 0]} castShadow={sombra} receiveShadow />
    <mesh geometry={G("bocaFundoG", () => new THREE.SphereGeometry(1, 24, 16))} material={fundo} position={[0, 0, -0.012]} scale={[0.026, 0.014 + ab, 0.02]} />
    {labios > 0.001 ? (<group scale={[1, 1, 1]}><mesh geometry={lS} material={mL} scale={labios} castShadow={sombra} /><mesh geometry={lI} material={mL} scale={labios} castShadow={sombra} /></group>) : null}
    {cabeca > 0.001 ? <mesh geometry={G("cabecaVidro", () => new THREE.SphereGeometry(1, 48, 32))} material={matCasca("#DCEBF2", 0.1, "cab")} position={[0, 0.03, -0.035]} scale={[0.07 * cabeca, 0.095 * cabeca, 0.082 * cabeca]} /> : null}
  </group>);
};

// ---------- mandíbula de vidro ----------
export const ARTIC: Vec3 = [0.052, 0.03, -0.052];
export const Mandibula: React.FC<{ o?: number; dor?: number; anel?: number }> = ({ o = 1, dor = 0, anel = 0 }) => {
  const g = G("mandibula", () => {
    const pts: Vec3[] = [[-ARTIC[0], ARTIC[1], ARTIC[2]], [-0.05, 0.0, -0.044], [-0.046, -0.026, -0.03], [-0.03, -0.03, 0.0], [0, -0.03, 0.02], [0.03, -0.03, 0.0], [0.046, -0.026, -0.03], [0.05, 0.0, -0.044], ARTIC];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), 96, 0.0058, 14, false);
  });
  const mv = matCasca("#D8ECF4", 0.42, "mand");
  const pulso = 1 + 0.35 * dor;
  return (<group>
    {o > 0.001 ? <mesh geometry={g} material={mv} scale={o} /> : null}
    {[-1, 1].map((s) => <mesh key={s} geometry={G("condilo", () => new THREE.SphereGeometry(1, 24, 16))} material={mv} position={[s * ARTIC[0] * o, ARTIC[1] * o, ARTIC[2] * o]} scale={0.0085 * o} />)}
    {o > 0.001 ? <mesh geometry={G("pontoDor", () => new THREE.SphereGeometry(1, 20, 14))} material={mat("dorM", () => new THREE.MeshStandardMaterial({ color: CU.coral, emissive: new THREE.Color(CU.coral), emissiveIntensity: 0.6, roughness: 0.4 }))} position={ARTIC} scale={0.0042 * o * pulso} /> : null}
    {anel > 0.001 ? <mesh geometry={G("anelDor", () => new THREE.TorusGeometry(1, 0.08, 10, 48))} material={mat("anelDorM", () => new THREE.MeshBasicMaterial({ color: CU.coral, transparent: true, opacity: 0.95 }))} position={ARTIC} rotation={[0, Math.PI / 2, 0]} scale={0.014 * Math.max(0, anel)} /> : null}
  </group>);
};
