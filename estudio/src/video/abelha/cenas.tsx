// Cenas S01–S06 do Short "abelha" (60 fps) + a cena da ABELHA PRESA (o gancho do quadro 0, reaproveitada na S04/S05 e no
// fim da S12: a câmera chega em CAM0 no quadro 1589 e as fases periódicas em τ = f − 1589 → o último quadro É o quadro 0).
// Tudo que não é o Palito é Three.js (kit abelha); o Palito é recorte 2D, só na S03 (e na S11/S12, cenas2).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, mix, mixCor } from "../../kit/banho/base";
import { Abelha, Anzol, BANCO, Elastico, Ferrao, Folha, HaloPicada, LabiosElasticos, PONTA_ABD, Pele, alturaPele, v3, type PeleP } from "../../kit/abelha/base";
import { EXPR, mixExpr } from "../../kit/Palito";
import { DW, JardimCam, Luz, Macro, PalMundo, Rotulo, Rotulo2, avanca, bat, caixaPal, camMM, camOrb, graus, lin, mixOrb, mola, noMundo, pulso, sst, sua, tela, useP, type Orb } from "./comum";
import { B, FPS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
export const rotZ = (p: Vec3, a: number): Vec3 => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
/** posição do tórax para a ponta da barriga ficar em `tip` com a abelha girada `ang` (em z) */
export const toraxDe = (tip: Vec3, ang: number): Vec3 => { const p = rotZ(PONTA_ABD, ang); return [tip[0] - p[0], tip[1] - p[1], tip[2] - p[2]]; };

// =====================================================================================================================
// A ABELHA PRESA PELO FERRÃO (macro): pele pêssego com halo coral, o ferrão cravado, o elástico âmbar da barriga com a
// bolsa violeta dentro, a abelha puxando com as asas em borrão; pólen e pelinhos soltando.
// =====================================================================================================================
export type PresaP = {
  t: number; tau: number; tip: Vec3; ang: number; asa: number; pele: PeleP; bolsa?: number; solta?: number; polen?: number; op?: number;
  elastico?: number; afina?: number; yawAbelha?: number; antena?: number; musc?: number; ganglio?: number;
};
const POLEN = Array.from({ length: 26 }, (_, i) => ({ p: [-0.05 + 0.3 * (hash(i, 1) - 0.5), -0.12 + 0.2 * hash(i, 2), 0.3 * (hash(i, 3) - 0.5)] as Vec3, v: [0.5 * (hash(i, 4) - 0.5), -0.25 - 0.5 * hash(i, 5), 0.6 * (hash(i, 6) - 0.5)] as Vec3, s: 0.012 + 0.012 * hash(i, 7) }));
import { Inst, bola, mat } from "../../kit/banho/base";
import * as THREE from "three";
const Polen: React.FC<{ centro: Vec3; ang: number; solta: number; op: number }> = ({ centro, ang, solta, op }) => {
  const m = mat("polenM", () => new THREE.MeshStandardMaterial({ color: "#FFD84A", roughness: 0.6, emissive: "#7A5A00", emissiveIntensity: 0.3 }));
  return <Inst g={bola(8)} m={m} n={POLEN.length} f={(i, o) => { const q = POLEN[i], k = solta * (0.6 + 0.4 * hash(i, 8)), r = rotZ(q.p, ang); o.position.set(centro[0] + r[0] + q.v[0] * k, centro[1] + r[1] + q.v[1] * k - 0.3 * k * k, centro[2] + r[2] + q.v[2] * k); o.scale.setScalar(op > 0.01 && (i < 12 || solta > 0) ? q.s * (i < 12 ? 1 : c01(solta * 5)) : 0); }} />;
};
export const Presa: React.FC<PresaP> = ({ t, tau, tip, ang, asa, pele, bolsa = 1, solta = 0, polen = 0, op = 1, elastico = 1, afina = 0.45, yawAbelha = 0, antena = 0, musc = 0.5, ganglio = 0 }) => {
  const h0 = alturaPele(0, 0, pele), base: Vec3 = [0, h0 + 0.085, 0], tor = toraxDe(tip, ang), rel: Vec3 = [tip[0], tip[1] - h0, tip[2]];
  return (<group>
    <Pele {...pele} op={op} />
    <HaloPicada a={op * c01(pele.halo ?? 0) * 0.55} r={0.42} y={h0 + 0.004} />
    <group position={[0, h0, 0]}><Ferrao bolsa={bolsa} pBolsa={v3([0, 0.09, 0], rel, 0.42)} topoFio={rel} musc={musc} fio={0.8} ganglio={ganglio} op={op} /></group>
    <Elastico a={base} b={tip} r={0.1} op={op * elastico} afina={afina} />
    <group position={tor} rotation={[0, yawAbelha, ang]}><Abelha t={t} f={tau} asa={asa} curta antena={antena} solta={solta} op={op} /></group>
    <Polen centro={tor} ang={ang} solta={polen} op={op} />
  </group>);
};

// ---------- o GANCHO: abelha puxando, ferrão cravado, barriga esticada (quadro 0 e fim da S12) ----------
export const ORB0: Orb = { c: [-0.46, 1.16, 0], r: 9.4, yaw: graus(-9), el: graus(9), mm: 85 };
export const CAM0: Cam = camOrb(ORB0);
export const camS01 = (f: number) => avanca(CAM0, 0.05 * sua(f / FPS, 0, 125 / FPS));
export const ANG0 = graus(-50);
/** fases periódicas (quadros; dividem 1590): halo 30, balanço da abelha 53 */
export const haloFase = (tau: number) => 0.5 + 0.5 * Math.cos((2 * PI * tau) / 30);
export const balanco = (tau: number) => Math.sin((2 * PI * tau) / 53);
export type GanchoEstado = { puxa?: number; afunda?: number; halo?: number; estica?: number; bolsa?: number; asa?: number; solta?: number; polen?: number; tendaExtra?: number };
export const presaGancho = (t: number, tau: number, e: GanchoEstado = {}): PresaP => {
  const pux = 0.06 * balanco(tau) + (e.puxa ?? 0), est = e.estica ?? 0;
  const pele: PeleP = { tenda: 0.42 + 0.35 * pux + (e.tendaExtra ?? 0), afunda: e.afunda ?? 0, halo: 0.62 + 0.22 * haloFase(tau) + (e.halo ?? 0), raioTenda: 0.42 };
  const h0 = alturaPele(0, 0, pele);
  return { t, tau, tip: [0.05 + 0.04 * pux, h0 + 0.7 + 0.2 * pux + 0.16 * est, 0], ang: ANG0 + 0.06 * pux, asa: e.asa ?? 1, pele, bolsa: 0.72 + 0.28 * (e.bolsa ?? 0), solta: e.solta ?? 0, polen: e.polen ?? 0, afina: 0.45 + 0.12 * est };
};
/** o estado do quadro 0 (+ as batidas da S01 quando `batidas`) */
export const estadoS01 = (t: number): GanchoEstado => { const b = B.s01; return {
  asa: 1 + 0.55 * bat(t, b.asas, 14), puxa: 0.16 * bat(t, b.asas, 18) - 0.06 * sst(t, 1.7, 2.0) + 0.12 * pulso(t, b.pele, 0.35),
  halo: 0.4 * pulso(t, b.halo, 0.45), afunda: 1.0 * pulso(t, b.halo, 0.5), estica: 0.55 * bat(t, b.barriga, 16), bolsa: bat(t, b.barriga, 16),
  solta: sst(t, b.polen, b.polen + 0.45), polen: sst(t, b.polen, b.polen + 0.5), tendaExtra: 0.25 * pulso(t, b.pele, 0.35) }; };
export const GanchoMacro: React.FC<{ t: number; tau: number; cam: Cam; e?: GanchoEstado; op?: number }> = ({ t, tau, cam, e, op = 1 }) => (
  <Macro cam={cam} alvo={[-0.2, 0.6, 0]}><Presa {...presaGancho(t, tau, e)} op={op} /></Macro>
);
export const BORRA0 = 24;
export const S01: React.FC<PropsCena> = () => {
  const { f, t } = useP(1), cam = camS01(f), e = estadoS01(t);
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam)} t={f / FPS} borra={BORRA0} dx={-34 * sua(t, B.s01.polen, B.s01.polen + 0.4)} />
    <GanchoMacro t={t} tau={f} cam={cam} e={e} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S02 — O FERRÃO FARPADO, peça de museu no ar escuro: duas lancetas com farpas viradas para trás; o anzol entra ao lado.
// T1 = órbita de 50° (lateral → três quartos) revelando as farpas.
// =====================================================================================================================
const E2 = 2.2;
const ORB2a: Orb = { c: [-0.14, -0.52, 0], r: 6.4, yaw: graus(-28), el: graus(4), mm: 85 };
const ORB2b: Orb = { c: [-0.1, -0.54, 0], r: 6.0, yaw: graus(22), el: graus(10), mm: 85 };
export const cam02 = (f: number) => mixOrb(ORB2a, ORB2b, kTrans("T1", f));
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const ent = mola(t, b.entra - 0.08, 0.6), giro = 0.5 * (1 - ent) + 0.25 * Math.sin((2 * PI * t) / (159 / 60));
  const anz = mola(t, b.anzol, 0.55), alinha = sua(t, b.texto2, b.texto2 + 0.3);
  const corre = t >= b.luz ? lin(t, b.luz, b.luz + 0.45) : -1;
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam, [0.8, 1.2, 1.8])} t={f / FPS} borra={30} luz={0.3} />
    <Macro cam={cam} alvo={[0, -0.6, 0]} luz={0.9}>
      <directionalLight position={[3, 1, -4]} intensity={3.2} color={"#FFD08A"} />
      <group position={[-0.32, 0.55 * (1 - ent), 0]} rotation={[0, giro, 0]} scale={E2 * (0.7 + 0.3 * ent)}>
        <Ferrao soLancetas farpas={lin(t, b.farpas, b.farpas + 0.6)} corre={corre} op={c01(ent * 2.5)} />
      </group>
      {t >= b.anzol - 0.01 ? <group position={[0.26 + 3.2 * (1 - anz), 0.08 * E2, 0.05]} rotation={[0, -0.2 * (1 - alinha), mix(0.18, 0.06, alinha)]} scale={E2 * 0.8}>
        <Anzol brilho={corre >= 0 ? Math.sin(PI * c01(corre)) : 0} />
      </group> : null}
    </Macro>
    <Rotulo2 t={t} a={[b.texto, "FERRÃO COM FARPAS", "coral"]} b={[b.texto2, "COMO UM ANZOL", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — A PRAÇA: o Palito sentado no banco, a abelha pousa no antebraço dele e pica. T2 = dolly (direção fixa) até o
// antebraço: o desenho some por opacidade (25 quadros) antes de tocar a borda, e dentro dele aparece o CORTE da pele.
// =====================================================================================================================
export const HIP3: Vec3 = [-0.12, BANCO.y + 0.045, 0.06];
export const S3 = 0.045;
const EL3 = graus(6);
const U3: Vec3 = [0, Math.cos(EL3), -Math.sin(EL3)], DIR3: Vec3 = [0, -Math.sin(EL3), -Math.cos(EL3)];
const resp = (t: number) => 0.02 * Math.sin((2 * PI * t) / 1.6);
/** o ponto da picada no antebraço (o braço direito apoiado, antebraço na horizontal), no plano do recorte */
export const BRACO3 = { bD: [40, 90] as [number, number], u: 0.65 };
export const armD = (t: number): [number, number] => { const omy = -0.7 * (1 + resp(t)) + 0.1, jx = 0.34 * Math.sin((40 * PI) / 180), jy = omy + 0.34 * Math.cos((40 * PI) / 180); return [jx + BRACO3.u * 0.32, jy]; };
export const pArm = (t: number): Vec3 => { const [x, y] = armD(t), s = DW; return [HIP3[0] + x * s, HIP3[1] + U3[1] * -y * s, HIP3[2] + U3[2] * -y * s]; };
const P3 = pArm(4.5);
const T3: Vec3 = [P3[0], P3[1] + 0.12 * S3, P3[2]];
export const d03 = (f: number) => 2.2 + (0.17 - 2.2) * kTrans("T2", f) ** 1.3;
export const cam03 = (f: number): Cam => { const d = d03(f), k = kTrans("T2", f); return camMM([T3[0] - DIR3[0] * d, T3[1] - DIR3[1] * d, T3[2] - DIR3[2] * d], T3, mix(28, 45, k)); };
export const R3 = { x0: -0.7, x1: 0.95, y0: -1.72, y1: 0.66 };
/** primeiro quadro em que o desenho tocaria a borda (ou a faixa da legenda) */
export const TOQUE3 = (() => { for (let f = 270; f < 417; f++) { const c = caixaPal(cam03(f), HIP3, R3); if (c.x0 < 0 || c.x1 > 1080 || c.y0 < 0 || c.y1 > 1320) return f; } return 417; })();
export const FADE3 = [TOQUE3 - 25, TOQUE3] as const;
/** a abelha voando até o antebraço (unidades do macro, origem no ponto da picada) */
const vooS03 = (t: number): { tor: Vec3; ang: number; asa: number; pousada: number } => {
  const b = B.s03, k = sua(t, 4.42, b.pica), pousada = c01((t - b.pica) / 0.12);
  const ang = mix(graus(-8), graus(-38), k), tipF: Vec3 = [0.03, 0.2, 0];
  const torF = toraxDe(tipF, ang);
  const a: Vec3 = [-16, 9, -7], m: Vec3 = [-6, 5.5, 3];
  const p = v3(v3(a, m, k), v3(m, torF, k), k);
  const wob: Vec3 = [0.25 * Math.sin(t * 13), 0.2 * Math.sin(t * 17 + 1), 0.15 * Math.sin(t * 11)];
  return { tor: [p[0] + wob[0] * (1 - k), p[1] + wob[1] * (1 - k), p[2] + wob[2] * (1 - k)], ang, asa: 1.05 - 0.25 * pousada, pousada };
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f), ent = mola(t, b.entra - 0.08, 0.6);
  const opPal = 1 - lin(f, FADE3[0], FADE3[1]), opBloco = 1 - opPal, P = pArm(t);
  const camL: Cam = { ...cam, pos: [(cam.pos[0] - P[0]) / S3, (cam.pos[1] - P[1]) / S3, (cam.pos[2] - P[2]) / S3], alvo: [(cam.alvo[0] - P[0]) / S3, (cam.alvo[1] - P[1]) / S3, (cam.alvo[2] - P[2]) / S3] };
  const v = vooS03(t), crava = sua(t, b.pica, b.pica + 0.25), fecha = sua(t, b.engancha, b.engancha + 0.3);
  const puxa = pulso(t, b.puxa, 0.4), tenda = 0.08 + 0.55 * puxa;
  const pele: PeleP = { corte: true, tenda, raioTenda: 0.4, halo: 0.6 * crava, fecha, mancha: 0.15 * fecha };
  const h0 = alturaPele(0, 0, pele), tip: Vec3 = [0.03, h0 + 0.2 + 0.18 * puxa, 0], tor = v.pousada > 0 ? v3(v.tor, toraxDe(tip, v.ang), c01(v.pousada)) : v.tor;
  const susto = bat(t, b.pica + 0.03, 14);
  const expr = mixExpr({ ...EXPR.neutro, bs: 0.2 }, { ...EXPR.neutro, palE: 0, palD: 0, abre: 1.18, pup: 0.55, syE: -0.06, syD: -0.06, sobE: -6, sobD: -6, bw: 0.1, ba: 0.55, bs: 0 }, susto);
  const borra = 22 * c01((2.2 - d03(f)) / 1.9);
  const desce: [number, number] = [0.05 * (1 - crava), 0.05 * (1 - crava)];
  return (<AbsoluteFill>
    <JardimCam cam={cam} t={t} borra={borra} luz={0.92 + 0.08 * ent} />
    <AbsoluteFill style={{ transform: `translateY(${18 * (1 - ent)}px)` }}>
      <PalMundo cam={cam} ancora3={HIP3} nome="S03" t={t} semente={3} opacidade={opPal} pose={{ tr: 0, cab: 4 * susto, bE: [-24, 8], bD: BRACO3.bD, pE: [-50, -6], pD: [50, 6] }}
        caixaRel={R3} minAlt={f < TOQUE3 ? 420 : 0} inteiro={f < TOQUE3} faixa={f < TOQUE3 ? [0, 1320] : undefined} sombra={0} expr={expr} />
    </AbsoluteFill>
    <Macro cam={camL} alvo={[0, 0, 0]} near={0.05}>
      {opBloco > 0.002 ? <Pele {...pele} op={opBloco} /> : null}
      {opBloco > 0.002 ? <LabiosElasticos k={fecha} desce={desce} /> : null}
      {t >= b.pica - 0.02 ? <group position={[0, h0, 0.03]}><Ferrao desce={desce} bolsa={0.8} pBolsa={[0, 0.16, 0]} topoFio={[tip[0], tip[1] - h0, 0]} musc={0.3} fio={0.5} op={c01((t - b.pica + 0.02) * FPS / 10) * (0.35 + 0.65 * opBloco)} /></group> : null}
      {t >= b.pica ? <Elastico a={[0, h0 + 0.085, 0.03]} b={tip} r={0.07} op={c01((t - b.pica) * FPS / 10)} /> : null}
      <group position={tor} rotation={[0, 0, v.ang]}><Abelha t={t} f={f} asa={v.asa + 0.5 * puxa} curta={t >= b.pica} /></group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="TRAVA NA PELE" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — ELA TENTA FUGIR: macro de perfil (mesmo cenário do quadro 0); a abelha puxa, a pele sobe como tenda e volta; a
// ponta da barriga começa a esticar. T3 = órbita lenta de 40° (perfil → três quartos traseiro).
// =====================================================================================================================
const ORB4a: Orb = { c: [-0.22, 0.72, 0], r: 8.2, yaw: graus(-12), el: graus(7), mm: 85 };
const ORB4b: Orb = { c: [-0.16, 0.7, 0], r: 8.0, yaw: graus(28), el: graus(10), mm: 85 };
export const cam04 = (f: number) => mixOrb(ORB4a, ORB4b, kTrans("T3", f));
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f), ent = mola(t, b.entra - 0.08, 0.6);
  const p1 = pulso(t, b.tenda, 0.42), p2 = pulso(t, b.puxao, 0.4), est = sst(t, b.estica, b.estica + 0.2);
  const pele: PeleP = { tenda: 0.18 + 0.9 * p1 + 1.05 * p2 + 0.25 * est, raioTenda: 0.45, halo: 0.7 + 0.15 * haloFase(f) };
  const h0 = alturaPele(0, 0, pele), tip: Vec3 = [0.04, h0 + 0.18 + 0.12 * p1 + 0.16 * p2 + 0.14 * est - 0.06 * (1 - ent), 0];
  const asa = 1.05 + 0.6 * bat(t, b.tenda, 12) - 0.2 * sst(t, 8.7, 8.9);
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam)} t={t} borra={BORRA0} />
    <Macro cam={cam} alvo={[-0.2, 0.5, 0]}>
      <Presa t={t} tau={f} tip={tip} ang={ANG0 + graus(8) + 0.1 * p2} asa={asa} pele={pele} bolsa={0.5 + 0.4 * est} afina={0.35 + 0.15 * est} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="ELA TENTA FUGIR" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — O RASGO (o momento-chave): a ponta da barriga se solta; ficam na pele o ferrão, a bolsa de veneno, os músculos e o
// fio do intestino (vidro âmbar estilizado, sem sangue). A abelha voa torta para o alto. T4 = recuo em guindaste subindo.
// =====================================================================================================================
const ORB5a: Orb = { c: [-0.1, 0.55, 0], r: 6.6, yaw: graus(16), el: graus(8), mm: 85 };
const ORB5b: Orb = { c: [-0.35, 1.9, 0], r: 13.5, yaw: graus(24), el: graus(30), mm: 70 };
export const cam05 = (f: number) => mixOrb(ORB5a, ORB5b, kTrans("T4", f));
/** a abelha depois do rasgo: sobe torta, perde altura, sai pelo alto do quadro */
export const vooS05 = (t: number): { tor: Vec3; ang: number; rol: number } => {
  const b = B.s05, k = c01((t - b.solta) / 2.4), dt = Math.max(0, t - b.solta);
  const x = -0.5 * dt - 0.35 * dt * dt, y = 1.0 * dt + 1.4 * dt * dt - 0.9 * sst(t, b.torta, b.torta + 0.35) * c01(dt), z = 0.4 * Math.sin(dt * 5) * k;
  return { tor: [x, y, z], ang: mix(ANG0, graus(-10), sst(t, b.solta, b.solta + 0.4)) + 0.35 * Math.sin(dt * 9) * k, rol: 0.5 * Math.sin(dt * 7) * k };
};
export const S05: React.FC<PropsCena & { capa?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), ent = mola(t, b.entra - 0.08, 0.6);
  const antes = t < b.solta, rasga = sst(t, b.solta, b.solta + 0.25);
  const pele: PeleP = { tenda: antes ? 0.95 + 0.25 * ent : 1.2 * (1 - sst(t, b.solta, b.solta + 0.35)) + 0.1, raioTenda: 0.45, halo: 0.85, afunda: 0.3 * rasga };
  const h0 = alturaPele(0, 0, pele), baseF: Vec3 = [0, h0, 0];
  const tip0: Vec3 = [0.12, h0 + 0.68, 0], tor0 = toraxDe(tip0, ANG0 - 0.08);
  const vv = vooS05(t), tor = antes ? tor0 : [tor0[0] + vv.tor[0], tor0[1] + vv.tor[1], tor0[2] + vv.tor[2]] as Vec3;
  const angB = antes ? ANG0 - 0.08 : vv.ang, tipB = (() => { const p = rotZ(PONTA_ABD, angB); return [tor[0] + p[0], tor[1] + p[1], tor[2] + p[2]] as Vec3; })();
  // a bolsa: de dentro do elástico cai até ficar pendurada sobre o ferrão (mola elástica 0,5)
  const pend = mola(t, b.solta, 0.7, 0.45), rel0: Vec3 = v3([0, 0.09, 0], [tip0[0], tip0[1] - h0, 0], 0.42), pB: Vec3 = antes ? rel0 : v3(rel0, [0.01, 0.27, 0], pend);
  const assenta = sst(t, b.musculos, b.musculos + 0.4), topoFio: Vec3 = antes ? [tip0[0], tip0[1] - h0, 0] : v3([tip0[0], tip0[1] - h0, 0], [0.24, 0.5, 0.02], sst(t, b.solta, b.solta + 0.6));
  const sai = c01((t - b.some) / 0.15);
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam)} t={t} borra={BORRA0} />
    <Macro cam={cam} alvo={[-0.2, 0.8, 0]}>
      <Pele {...pele} />
      <HaloPicada a={0.5} r={0.42} y={h0 + 0.004} />
      <group position={baseF}><Ferrao bolsa={1} pBolsa={pB} pulso={antes ? 0 : 0.05 * pulso(t, b.bolsa, 0.4)} topoFio={topoFio} musc={0.45 + 0.55 * assenta} fio={0.7 + 0.3 * assenta} ganglio={0.3 * assenta} /></group>
      {antes ? <Elastico a={[0, h0 + 0.085, 0]} b={tipB} r={0.06} afina={0.62} /> : <>
        <Elastico a={[0, h0 + 0.085, 0]} b={v3([0, h0 + 0.085, 0], v3([0, h0 + 0.085, 0], tip0, 0.5), 1 - rasga)} r={0.06} afina={0.4} op={1 - rasga} />
        <Elastico a={tipB} b={v3(tipB, v3(tipB, tip0, 0.5), 1 - rasga)} r={0.06} afina={0.4} op={1 - rasga} />
      </>}
      {sai < 1 ? <group position={tor} rotation={[vv.rol * (antes ? 0 : 1), 0, angB]}><Abelha t={t} f={f} asa={antes ? 1.6 : 1.3} curta /></group> : null}
    </Macro>
    <Rotulo2 t={t} a={[b.texto, "ARRANCA O VENENO", "coral"]} b={[b.texto2, "E PARTE DA BARRIGA", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — ELA MORRE POUCO DEPOIS: a abelha desce em espiral e pousa de lado numa folha larga; as asas desaceleram (~40
// quadros) e param, as antenas baixam; a luz esfria em rampa de 10 quadros. A câmera desce lenta em dolly até a folha.
// =====================================================================================================================
const ORB6a: Orb = { c: [0, 0.6, 0], r: 9.5, yaw: graus(-20), el: graus(30), mm: 70 };
const ORB6b: Orb = { c: [0.1, 0.25, 0], r: 6.8, yaw: graus(-8), el: graus(14), mm: 70 };
export const cam06 = (f: number, t: number) => mixOrb(ORB6a, ORB6b, sua(t, 12.05, 13.65));
const FOLHA6: Vec3 = [0.1, -0.05, 0.1];
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f, t), ent = mola(t, b.entra - 0.08, 0.6);
  const k = sua(t, 12.05, b.pousa), a = 2 * PI * 1.4 * k, r = 0.9 * (1 - k);
  const tor: Vec3 = [FOLHA6[0] + r * Math.cos(a), FOLHA6[1] + 0.2 + 2.6 * (1 - k) ** 1.4, FOLHA6[2] + r * Math.sin(a)];
  const deita = sua(t, b.pousa - 0.2, b.pousa + 0.15);
  const asa = mix(1.0, 0.0, lin(t, b.pousa, b.pousa + 40 / FPS)), antena = sst(t, b.para, b.para + 0.3), fria = sst(t, b.para, b.para + 10 / FPS);
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam, [0.9, 0.42, 1.1])} t={t} borra={BORRA0} luz={1 - 0.25 * fria} />
    <Macro cam={cam} alvo={[0, 0.2, 0]} luz={1 - 0.2 * fria} fria={fria}>
      <group position={[FOLHA6[0], FOLHA6[1] - 0.6 * (1 - ent), FOLHA6[2]]} rotation={[0.08, 0.5, 0.05]} scale={1.45 * (0.85 + 0.15 * ent)}><Folha /></group>
      <group position={tor} rotation={[mix(0.3 * Math.sin(a * 2), graus(78), deita), a * 0.5 * (1 - deita) + 0.4, mix(-0.3, 0.1, deita)]}>
        <Abelha t={t} f={f} asa={asa} repouso={1} antena={antena} curta />
      </group>
    </Macro>
    <Luz k={1 - 0.6 * fria} cor="#0A1830" max={0.4} />
    <Rotulo t={t} em={b.texto} texto="MORRE POUCO DEPOIS" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};
export { mixCor, tela };
