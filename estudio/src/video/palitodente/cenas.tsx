// Cenas S01–S09 do Short "palito de dente" (60 fps) + o GANCHO do loop (a S17 termina na mesma cena do quadro 0, com a
// câmera chegando exatamente em CAM0 no quadro 1979 e as fases periódicas em τ = f − 1979 → o último quadro É o quadro 0).
// Tudo que não é o Palito é Three.js (kit boca); o Palito é recorte 2D sentado, só na S02 (e na S14, cenas2).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { MESA, POTE, Arcada, Bacterias, CB, CORREDOR, Calendario3, Cadeira, Corredor, Dente, Farpa, Fenda, Gengiva, Gota, Halo3D, Lasca, Mesa, PERB, PalitoMadeira, PoeiraB, Riscos, SuperficieGengiva, ZG, c01, hash, mix, pontaPapila, topoGengiva, type Bact, type GengivaP, type Risco, type Vec3 } from "../../kit/boca/base";
import { ASSENTO, EXPR, Macro, O_DENTES, PalSentado, Rotulo, SalaDesfocada, Svg, alvoDe, avanca, bat, bocaDe, camOrb, graus, lin, mixCamM, mixExpr, mixOrb, mola, pulso, sst, sua, tr, useP, vivo, type Orb } from "./comum";
import { CenaPele } from "../../kit/pele/base";
import { B, FPS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
const norm = (v: Vec3): Vec3 => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];

// =====================================================================================================================
// O GANCHO (S01 e fim da S17): macro 3D (85 mm) da ponta do palito de madeira entrando de cima entre os dois incisivos e
// amassando a papila; halo coral de dor; atrás, a sala de almoço desfocada (3D borrado, mesma câmera).
// =====================================================================================================================
export const PAP = { m: 0.008, hp: 0.042 } as const;
export const gengGancho = (amassa: number, extra: Partial<GengivaP> = {}): GengivaP => ({ m: PAP.m, papilas: [{ hp: PAP.hp }, { hp: PAP.hp, amassa }, { hp: PAP.hp }], ...extra });
export const DIR0: Vec3 = norm([0.16, 0.66, 0.73]);
/** ponta do palito com inserção k (0,30 no quadro 0) */
export const pontaGancho = (k: number, amassa: number): Vec3 => [0, topoGengiva(0, PAP.m, gengGancho(amassa).papilas) + 0.0012, ZG - 0.006 - k * 0.042];
export const ORB0: Orb = { c: [0, 0.05, 0], r: 0.78, yaw: graus(6), el: graus(9), mm: 85 };
export const CAM0: Cam = camOrb(ORB0);
export const camS01 = (f: number) => avanca(CAM0, 0.048 * sua(f / FPS, 0, 113 / FPS));
export const K0 = 0.3, AM0 = 0.55;
type GP = { f: number; tau: number; cam: Cam; k: number; amassa: number; contato?: number; batidas?: boolean; d?: number; dx?: number; children?: React.ReactNode };
/** halo e brilho das fibras em fase com τ (períodos de 60 e 90 quadros: dividem 1980) */
export const haloFase = (tau: number) => 0.5 + 0.5 * Math.cos((2 * PI * tau) / 60);
export const fibraFase = (tau: number) => 0.5 + 0.5 * Math.cos((2 * PI * tau) / 90);
export const GanchoCena: React.FC<GP> = ({ f, tau, cam, k, amassa, contato = 1, batidas = false, d = 0, dx = 0, children }) => {
  const t = f / FPS, b = B.s01, tt = tau / FPS;
  const pulsoHalo = batidas ? pulso(t, b.halo, 0.45) : 0;
  const ponta = add(pontaGancho(k, amassa), DIR0, d);
  const brilho = 0.12 + 0.1 * fibraFase(tau) + 0.65 * pulsoHalo;
  // farpinha (1,30 s): sai da haste perto da ponta e gira em câmera lenta, caindo
  const fz = batidas && t >= b.farpa ? t - b.farpa : -1;
  const farpaP: Vec3 = fz >= 0 ? add(add(ponta, DIR0, 0.03), [0.012 * fz + 0.004, -0.02 * fz * fz - 0.006 * fz, 0.012 * fz]) : [0, 0, 0];
  // gotas de saliva (1,70 s) escorrendo na frente do incisivo esquerdo
  const gz = batidas && t >= b.saliva ? t - b.saliva : -1;
  const g = gengGancho(amassa * contato);
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} dx={dx} />
    <Macro cam={cam} alvo={[0, 0.05, 0]} area={0.22}>
      <Arcada {...g} brilhoDente={0.15 + 0.15 * fibraFase(tau)} k="g" kd="g" />
      <PalitoMadeira p={ponta} dir={DIR0} L={0.5} R={0.009} brilho={brilho} k="g" farpas={1} />
      <Halo3D p={add(pontaGancho(k, amassa), [0, 0.002, 0.012])} r={0.02 * (1 + 0.12 * haloFase(tau) + 0.35 * pulsoHalo)} cor={CB.coral} a={contato * (0.42 + 0.12 * haloFase(tau) + 0.35 * pulsoHalo)} k="gH" />
      <Halo3D p={add(pontaGancho(k, amassa), [0, -0.004, 0.02])} r={0.035} cor={CB.coralF} a={contato * (0.16 + 0.05 * haloFase(tau))} k="gH2" />
      {fz >= 0 ? <Farpa p={farpaP} rot={[1.4 * fz + 0.3, 0.6 * fz, 2.2 * fz]} s={Math.min(1, fz * FPS / 10)} k="g" /> : null}
      {gz >= 0 ? [0, 1].map((i) => { const z = gz - 0.18 * i; if (z < 0) return null; return <Gota key={i} p={[-0.032 + 0.012 * i, 0.088 - 0.05 * sua(z, 0, 1.2) - 0.006 * i, 0.0215]} s={0.0032 * Math.min(1, (z * FPS) / 10)} k={`g${i}`} />; }) : null}
      <PoeiraB c={[0, 0.06, 0.05]} tam={[0.3, 0.25, 0.25]} t={tt} n={36} r={0.0011} k="g" a={0.35} />
      {children}
    </Macro>
  </AbsoluteFill>);
};
export const S01: React.FC<PropsCena> = () => {
  const { f, t } = useP(1), b = B.s01;
  const k = mix(K0, 0.55, bat(t, b.avanca, 18)), am = mix(AM0, 0.95, bat(t, b.avanca, 18));
  return <GanchoCena f={f} tau={f} cam={camS01(f)} k={k} amassa={am} batidas dx={-40 * sua(t, b.saliva, b.saliva + 0.25)} />;
};

// =====================================================================================================================
// S02 — A MESA DEPOIS DO ALMOÇO (de longe, 20 mm): o Palito sentado ao lado da mesa de maquete, satisfeito, com um palito
// de madeira na mão. T1 = guindaste + órbita de 24° até o macro do pote de palitos, onde um palito sobe raspando a borda;
// o Palito sai pela borda esquerda deslizando por inteiro (q137–162, 25 quadros) com o movimento da câmera.
// =====================================================================================================================
export const HIP2: Vec3 = [-0.72, ASSENTO, 0.16];
export const MAO2a: Vec3 = [-0.52, 0.47, 0.3], MAO2b: Vec3 = [-0.5, 0.6, 0.29];
export const DIRP2: Vec3 = norm([0.72, -0.5, 0.1]); // da ponta para o cabo (a ponta aponta para cima, para a boca)
export const L2 = 0.16;
export const pontaMao = (mao: Vec3): Vec3 => add(mao, DIRP2, -L2 * 0.5);
export const ORB2a: Orb = { c: [-0.33, 0.6, 0.1], r: 1.55, yaw: graus(4), el: graus(18), mm: 20 };
/** T1 termina no macro do palito de madeira subindo do pote, na mesa (o Palito sai de quadro pela esquerda) */
export const PONTA_POTE: Vec3 = [POTE[0] + 0.02, MESA.h + 0.155, POTE[2] + 0.006];
export const ORB2b: Orb = { c: PONTA_POTE, r: 0.54, yaw: graus(28), el: graus(14), mm: 105 };
export const cam02 = (f: number) => { const k = kTrans("T1", f); return mixOrb(ORB2a, ORB2b, k); };
export const maoS02 = (t: number) => { const b = B.s02, k = sua(t, b.levanta - 0.05, b.levanta + 0.4); return [mix(MAO2a[0], MAO2b[0], k), mix(MAO2a[1], MAO2b[1], k), mix(MAO2a[2], MAO2b[2], k)] as Vec3; };
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = vivo(cam02(f), t, 0.0015), ent = mola(t, b.entra - 0.05, 0.6);
  const mao = maoS02(t), ponta = pontaMao(mao), kT = kTrans("T1", f);
  const exprK = tr(t, b.levanta, 14);
  return (<AbsoluteFill style={{ backgroundColor: "#3A2A1E" }}>
    <AbsoluteFill>
      <CenaPele cam={cam} alvo={[-0.2, 0.4, 0]} area={1.3} chave={0.9} amb={1} rim={0.9} near={0.01} far={30}>
        <group position={[0, -0.03 * (1 - ent), 0]}><Mesa t={t} fiapo={pulso(t, b.fiapo, 0.5) * Math.sin((t - b.fiapo) * 18)} sobe={sua(t, b.levanta - 0.1, b.levanta + 0.5)} /></group>
        <Cadeira p={[HIP2[0], 0, HIP2[2] - 0.02]} assento={ASSENTO - 0.014} />
      </CenaPele>
    </AbsoluteFill>
    <PalSentado cam={cam} hip={HIP2} nome="S02" t={t} semente={5} pose={{ tr: 0, cab: 0, bE: [-20, 8], bD: [20, -8], pE: [-52, -6], pD: [52, 6] }} minAlt={f < 126 ? 420 : 0} inteiro={f < 126} faixa={f < 126 ? [640, 1370] : undefined}
      expr={mixExpr({ ...EXPR.E5, ba: 0.25, bs: 0.7, palE: 0.3, palD: 0.3 }, { ...EXPR.neutro, palE: 0.25, palD: 0.25, oxE: 0.5, oyE: 0.3, oxD: 0.5, oyD: 0.3, bs: 0.45 }, exprK)}
      alvoD={alvoDe(cam, HIP2, mao)} />
    <CenaPele cam={cam} alvo={ponta} area={0.3} chave={0.9} amb={0.9} rim={1.2} near={0.005} far={30}>
      <PalitoMadeira p={ponta} dir={DIRP2} L={L2} R={0.0032} brilho={0.05 + 0.15 * sst(kT, 0.7, 1)} k="s02" farpas={1} />
    </CenaPele>
    <Rotulo t={t} em={b.texto} texto="DEPOIS DO ALMOÇO" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — A PONTA DURA (macro extremo, 70 mm): um palito de madeira atravessa o quadro na diagonal; T2 = dolly do cabo até a
// ponta fina e rígida; as fibras brilham em sequência; uma farpinha se solta. Atrás, desfocados: os dentes e a mesa.
// =====================================================================================================================
const P3: Vec3 = [0.02, 0.13, 0.3]; // a ponta, na frente dos dentes
const D3: Vec3 = norm([1, 0.32, -0.28]);
export const ORB3a: Orb = { c: add(P3, D3, 0.2), r: 0.2, yaw: graus(-8), el: graus(10), mm: 70 };
export const ORB3b: Orb = { c: add(P3, D3, 0.03), r: 0.14, yaw: graus(-22), el: graus(6), mm: 70 };
export const cam03 = (f: number) => mixOrb(ORB3a, ORB3b, kTrans("T2", f));
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = vivo(cam03(f), t, 0.0006), ent = mola(t, b.entra - 0.05, 0.6);
  const p = add(P3, D3, -0.02 * (1 - ent));
  const fz = t >= b.farpa ? t - b.farpa : -1, corre = t >= b.fibras ? lin(t, b.fibras, b.fibras + 0.5) : -1;
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={18}><Arcada {...gengGancho(0)} k="s03" kd="s03" /></SalaDesfocada>
    <Macro cam={cam} alvo={P3} area={0.2}>
      <PalitoMadeira p={p} dir={D3} L={0.5} R={0.009} brilho={0.08 + 0.35 * (corre >= 0 ? Math.sin(PI * corre) : 0)} corre={corre} k="s03" farpas={1} />
      {fz >= 0 ? <Farpa p={add(add(p, D3, 0.025), [0.004 * fz, 0.006 - 0.02 * fz * fz, 0.01 + 0.01 * fz])} rot={[0.9 * fz + 0.4, 0.5 * fz, 1.8 * fz]} s={Math.min(1, (fz * FPS) / 10)} k="s03" /> : null}
      <PoeiraB c={P3} tam={[0.2, 0.15, 0.15]} t={t} n={24} r={0.0008} k="s03" a={0.3} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="PONTA DURA" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — A PONTA ARRANHA A GENGIVA (macro lateral, 85 mm): a ponta desce, encosta na papila e a empurra (amassa, borda
// branca-rosada); depois desliza e deixa três riscos coral finos; a gengiva pulsa. T3 = órbita de 35° em volta do contato.
// =====================================================================================================================
export const RISCOS: Risco[] = (() => { const top = topoGengiva(0, PAP.m, gengGancho(0).papilas); return [
  { a: [-0.006, top - 0.006], b: [0.004, top - 0.026] }, { a: [-0.001, top - 0.004], b: [0.009, top - 0.024] }, { a: [-0.011, top - 0.01], b: [-0.002, top - 0.03] }]; })();
const TOPO4 = topoGengiva(0, PAP.m, gengGancho(0).papilas);
export const ORB4a: Orb = { c: [0, TOPO4 - 0.012, ZG * 0.6], r: 0.3, yaw: graus(-24), el: graus(10), mm: 85 };
export const ORB4b: Orb = { c: [0, TOPO4 - 0.016, ZG], r: 0.27, yaw: graus(11), el: graus(6), mm: 85 };
export const cam04 = (f: number) => mixOrb(ORB4a, ORB4b, kTrans("T3", f));
const D4: Vec3 = norm([0.25, 0.8, 0.55]);
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = vivo(cam04(f), t, 0.0005), ent = mola(t, b.entra - 0.05, 0.6);
  const desce = sua(t, b.entra, b.toca), am = 0.9 * bat(t, b.toca, 12) * (1 - 0.6 * sst(t, b.riscos, b.riscos + 0.4));
  const risca = lin(t, b.riscos, b.riscos + 0.3), sobe = sua(t, b.riscos + 0.3, b.riscos + 0.75);
  const top = topoGengiva(0, PAP.m, gengGancho(am).papilas);
  // a ponta: desce até o topo da papila, depois desliza pela frente (riscando) e se afasta
  const toque: Vec3 = [0, top + 0.0012, ZG * 0.5];
  const risco: Vec3 = [mix(-0.002, 0.004, risca), mix(top + 0.001, top - 0.026, risca), ZG + 0.004];
  let ponta: Vec3 = t < b.riscos ? add(toque, D4, 0.09 * (1 - desce)) : [mix(toque[0], risco[0], c01(risca * 3)), mix(toque[1], risco[1], c01(risca * 1.0)), mix(toque[2], risco[2], c01(risca * 3))];
  ponta = add(ponta, D4, 0.12 * sobe);
  const pul = pulso(t, b.pulsa, 0.45);
  const g: GengivaP = { m: PAP.m, papilas: [{ hp: PAP.hp }, { hp: PAP.hp, amassa: am, infl: 0.35 * pul }, { hp: PAP.hp }], brilho: 1.5 * pul };
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={22} />
    <Macro cam={cam} alvo={[0, 0.05, 0]} area={0.2}>
      <group position={[0, -0.006 * (1 - ent), 0]}>
        <Arcada {...g} k="s04" kd="s04" />
        <Riscos riscos={RISCOS} k={risca} chave="s04" brilho={0.8 + 0.8 * pul} />
        <Halo3D p={[0, top - 0.012, ZG + 0.006]} r={0.02 + 0.006 * pul} cor={CB.coral} a={0.35 * am + 0.4 * pul} k="s04h" />
      </group>
      <PalitoMadeira p={ponta} dir={D4} L={0.5} R={0.009} brilho={0.1} k="s04" farpas={1} />
      <PoeiraB c={[0, 0.06, 0.05]} tam={[0.2, 0.2, 0.2]} t={t} n={20} r={0.0008} k="s04" a={0.3} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="ARRANHA A GENGIVA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — VIRA UMA FERIDINHA (macro de cima da superfície da gengiva): os três riscos coral viram fendas com borda coral
// brilhando; T4 = dolly-in até a fenda do meio, que vira a entrada escura de um corredor; uma gotinha clara escorre.
// =====================================================================================================================
export const FENDAS5: { p: Vec3; L: number; rot: number }[] = [{ p: [0, 0, 0], L: 0.12, rot: PI / 2 }, { p: [-0.05, 0, 0.015], L: 0.09, rot: PI / 2 + 0.25 }, { p: [0.05, 0, -0.01], L: 0.1, rot: PI / 2 - 0.2 }];
export const CAM5a: Cam = { pos: [0.06, 0.26, 0.22], alvo: [0, 0, 0.005], fov: 2 * Math.atan(18 / 50) * 180 / PI, rolagem: 0 };
export const CAM5b: Cam = { pos: [0.0, 0.042, 0.006], alvo: [0, 0, 0.0], fov: 2 * Math.atan(18 / 50) * 180 / PI, rolagem: 0 };
export const cam05 = (f: number) => mixCamM(CAM5a, CAM5b, kTrans("T4", f));
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = vivo(cam05(f), t, 0.0003), ent = mola(t, b.entra - 0.05, 0.6);
  const abre = sst(t, b.abrem, b.abrem + 0.3), abre2 = 0.2 * sua(t, b.gota, b.gota + 0.3), br = bat(t, b.abrem, 14);
  const gz = t >= b.gota ? t - b.gota : -1;
  return (<AbsoluteFill style={{ backgroundColor: "#6A2A30" }}>
    <Macro cam={cam} alvo={[0, 0, 0]} area={0.3} near={0.002}>
      <group position={[0, -0.01 * (1 - ent), 0]}>
        <SuperficieGengiva />
        {FENDAS5.map((q, i) => <Fenda key={i} p={q.p} L={q.L} rotY={q.rot} abre={i === 0 ? abre * (1 + abre2) : abre * 0.8} brilho={br * (i === 0 ? 1 : 0.7) + 0.3 * Math.sin((2 * PI * t) / PERB.p66 + i) * br} k={`s05${i}`} />)}
        {gz >= 0 ? <Gota p={[0.0055 - 0.002 * c01(gz / 0.5), 0.003 - 0.002 * sst(gz, 0.2, 0.6), -0.025 + 0.022 * sua(gz, 0, 0.6)]} s={0.0024 * Math.min(1, (gz * FPS) / 10)} k="s05" /> : null}
      </group>
      <PoeiraB c={[0, 0.03, 0]} tam={[0.15, 0.05, 0.15]} t={t} n={18} r={0.0006} k="s05" a={0.25} cor={CB.coralL} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="MICROFERIDA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — AS BACTÉRIAS ENTRAM (dentro do corredor da fenda): pela abertura brilhando entram as bactérias verde-germe; T5 = a
// câmera segue pelo corredor junto com o enxame, que se espalha pelas paredes; uma bactéria se divide em duas.
// =====================================================================================================================
export const CAM6a: Cam = { pos: [0.02, 0.03, -0.5], alvo: [0, 0, 0.2], fov: 2 * Math.atan(18 / 28) * 180 / PI, rolagem: 0 };
export const CAM6b: Cam = { pos: [-0.03, -0.02, -1.2], alvo: [0.02, 0.01, -0.35], fov: 2 * Math.atan(18 / 28) * 180 / PI, rolagem: 0.05 };
export const cam06 = (f: number) => mixCamM(CAM6a, CAM6b, kTrans("T5", f));
const NB = 120;
export const bacterias = (t: number): Bact[] => {
  const b = B.s06, o: Bact[] = [];
  for (let i = 0; i < NB; i++) {
    const t0 = i < 12 ? b.primeiras + 0.06 * i : b.enxame + 0.45 * hash(i, 3);
    const dt = t - t0; if (dt < 0) continue;
    const v = 0.42 + 0.25 * hash(i, 5), z = 0.2 - v * dt - 0.15 * dt * dt * hash(i, 7);
    const espalha = sst(t, b.espalham - 0.25, b.espalham + 0.35);
    const th = 2 * PI * hash(i, 9) + 0.4 * Math.sin(dt * 1.3 + i), rIni = 0.12 * Math.sqrt(hash(i, 11)), rFim = CORREDOR.R * (0.78 + 0.12 * hash(i, 13)) * (1 - 0.25 * c01(-z / CORREDOR.L));
    const r = mix(rIni + 0.05 * c01(dt / 0.8), rFim, Math.max(espalha, c01((dt - 0.6) / 0.8)));
    const s = 0.016 * (0.75 + 0.5 * hash(i, 15)) * Math.min(1, (dt * FPS) / 10) * (1 + 0.12 * Math.sin((2 * PI * t) / PERB.p55 + 6 * hash(i, 17)) * (0.4 + espalha));
    o.push({ p: [r * Math.cos(th), r * Math.sin(th), Math.max(z, -2.6)], s, giro: 2 * PI * hash(i, 19) + (2 * PI * t) / (PERB.p132 * (1 + hash(i, 21))), incl: 2 * PI * hash(i, 23), bast: hash(i, 25) > 0.55 });
  }
  // a divisão (10,95 s): uma esfera perto do centro estica (mola 0,5) e vira duas
  const td = b.enxame, ds = t - td;
  if (ds >= -0.4) {
    const c: Vec3 = [0.03, 0.01, -0.22 - 0.25 * c01(ds + 0.4)], s = 0.022 * Math.min(1, ((ds + 0.4) * FPS) / 10);
    const al = mola(t, td, 0.5, 0.5), sep = c01((ds - 0.32) / 0.35);
    if (ds < 0.32) o.push({ p: c, s, giro: 0, incl: 0.3, bast: false, alonga: c01(al) });
    else for (const sg of [-1, 1]) o.push({ p: [c[0] + sg * 0.004 * Math.sin(0.3), c[1] + sg * (0.017 + 0.03 * sua(sep, 0, 1)), c[2]], s: s * 0.82, giro: 0.2 * sg, incl: 0.3, bast: false });
  }
  return o;
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = vivo(cam06(f), t, 0.002), ent = mola(t, b.entra - 0.05, 0.6);
  return (<AbsoluteFill style={{ backgroundColor: CB.interior }}>
    <CenaPele cam={cam} alvo={[0, 0, -0.5]} area={0.6} chave={0.35} amb={0.6} rim={0.5} near={0.005} far={10}>
      <group scale={[1, 1, 0.94 + 0.06 * ent]}><Corredor luz={0.7 + 0.3 * ent} /></group>
      <Bacterias itens={bacterias(t)} t={t} k="s06" />
      <PoeiraB c={[0, 0, -0.6]} tam={[0.35, 0.35, 1.0]} t={t} n={26} r={0.0022} k="s06" a={0.25} cor={CB.coralL} />
    </CenaPele>
    <Rotulo t={t} em={b.texto} texto="BACTÉRIAS ENTRAM" tom="germe" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — A GENGIVA INCHA (macro frontal): a papila entre os dois incisivos vira vermelho-inflamado, incha 20% e pulsa
// devagar; a vizinha fica rosa saudável. T6 = recuo em guindaste abrindo o quadro para comparar as duas.
// =====================================================================================================================
export const ORB7a: Orb = { c: [0.0, 0.045, 0.01], r: 0.32, yaw: graus(4), el: graus(4), mm: 85 };
export const ORB7b: Orb = { c: [0.035, 0.05, 0.0], r: 0.5, yaw: graus(-6), el: graus(18), mm: 85 };
export const cam07 = (f: number) => mixOrb(ORB7a, ORB7b, kTrans("T6", f));
export const pulsoInchaco = (t: number) => Math.sin((2 * PI * t) / PERB.p66);
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = vivo(cam07(f), t, 0.0006), ent = mola(t, b.entra - 0.05, 0.6);
  const inf = sst(t, b.incha, b.incha + 10 / FPS) , pul = sst(t, b.pulso - 0.2, b.pulso + 0.2) * pulsoInchaco(t), halo = pulso(t, b.halo, 0.45);
  const g: GengivaP = { m: PAP.m, papilas: [{ hp: PAP.hp }, { hp: PAP.hp, infl: inf, pulso: pul }, { hp: PAP.hp }], brilho: 0.4 * inf * (0.5 + 0.5 * pul) + 1.2 * halo };
  const top = topoGengiva(0, PAP.m, g.papilas);
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={22} />
    <Macro cam={cam} alvo={[0, 0.05, 0]} area={0.25}>
      <group position={[0, -0.006 * (1 - ent), 0]}><Arcada {...g} k="s07" kd="s07" /></group>
      <Halo3D p={[0, top - 0.012, ZG + 0.008]} r={0.03 * (1 + 0.6 * halo)} cor={CB.coral} a={0.6 * halo + 0.1 * inf} k="s07h" />
      <PoeiraB c={[0, 0.06, 0.05]} tam={[0.3, 0.2, 0.2]} t={t} n={22} r={0.0009} k="s07" a={0.3} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="GENGIVA INCHA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — A LASCA PRESA (macro lateral): o palito entra de lado, trava e ESTALA; a lasca fina gira em câmera lenta e se crava
// na gengiva inchada, que ondula; halo coral em volta. T7 = órbita de 30° em volta da lasca; o palito sai deslizando.
// =====================================================================================================================
const G8 = (t: number): GengivaP => { const pul = pulsoInchaco(t); return { m: PAP.m, papilas: [{ hp: PAP.hp }, { hp: PAP.hp, infl: 1, pulso: pul }, { hp: PAP.hp }] }; };
export const LASCA8: Vec3 = (() => { const top = topoGengiva(0, PAP.m, G8(0).papilas); return [0.004, top - 0.014, ZG * 1.2]; })();
const D8: Vec3 = norm([1, 0.35, 0.55]);
export const ORB8a: Orb = { c: LASCA8, r: 0.3, yaw: graus(22), el: graus(8), mm: 85 };
export const ORB8b: Orb = { c: [LASCA8[0], LASCA8[1] + 0.002, LASCA8[2]], r: 0.2, yaw: graus(-8), el: graus(12), mm: 85 };
export const cam08 = (f: number) => mixOrb(ORB8a, ORB8b, kTrans("T7", f));
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = vivo(cam08(f), t, 0.0005);
  const entra = mola(t, b.entra - 0.05, 0.6), estalou = t >= b.estala, sai = sua(t, 15.2, 15.2 + 30 / FPS);
  const pontaTrava: Vec3 = [LASCA8[0] + 0.014, LASCA8[1] + 0.006, LASCA8[2] + 0.006];
  const ponta = add(pontaTrava, D8, 0.05 * (1 - entra) + 0.62 * sai + (estalou ? 0.003 : 0));
  // a lasca: solta na ponta (14,15), gira em câmera lenta e se crava (14,95)
  const lz = t - b.estala, crava = sua(t, b.crava - 0.25, b.crava);
  const voo: Vec3 = add(pontaTrava, [-0.006 * c01(lz / 0.8), 0.006 * Math.sin(PI * c01(lz / 0.8)), 0.004 * c01(lz / 0.8)]);
  const lascaP: Vec3 = [mix(voo[0], LASCA8[0], crava), mix(voo[1], LASCA8[1], crava), mix(voo[2], LASCA8[2] - 0.004, crava)];
  const lascaR: Vec3 = [mix(0.6 + 1.1 * lz, 0.9, crava), mix(0.8 * lz, 0.2, crava), mix(2.0 + 1.6 * lz, 2.3, crava)];
  const ond = t >= b.crava ? { x: LASCA8[0], y: LASCA8[1], t: t - b.crava, a: 0.0014 * Math.exp(-(t - b.crava) * 3.2) } : null;
  const halo = pulso(t, b.halo, 0.45), presa = sst(t, b.crava, b.crava + 0.2);
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={22} />
    <Macro cam={cam} alvo={LASCA8} area={0.2}>
      <Arcada {...G8(t)} ondula={ond} brilho={0.25 + 1.0 * halo} k="s08" kd="s08" />
      <PalitoMadeira p={ponta} dir={D8} L={0.5} R={0.009} brilho={0.1 + 0.5 * pulso(t, b.estala, 0.25)} corte={estalou ? 0.028 : 0} farpas={estalou ? 0 : 1} k="s08" />
      {estalou ? <Lasca p={lascaP} rot={lascaR} s={1} k="s08" /> : null}
      <Halo3D p={[LASCA8[0], LASCA8[1], LASCA8[2] + 0.006]} r={0.016 * (1 + 0.7 * halo)} cor={CB.coral} a={0.25 * presa + 0.55 * halo} k="s08h" />
      <PoeiraB c={LASCA8} tam={[0.2, 0.15, 0.15]} t={t} n={20} r={0.0008} k="s08" a={0.3} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="LASCA PRESA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — COM O TEMPO A GENGIVA RECUA (lateral 3/4 de um dente): atrás, o calendário de maquete; a cada folha (20 quadros),
// a margem da gengiva desce um degrau e mostra a base do dente. T8 = travelling lateral acompanhando a linha da gengiva.
// =====================================================================================================================
export const M9 = [0.008, -0.008, -0.022, -0.036];
export const ORB9a: Orb = { c: [-0.03, 0.03, 0.0], r: 0.4, yaw: graus(38), el: graus(6), mm: 85 };
export const ORB9b: Orb = { c: [0.02, 0.005, 0.0], r: 0.4, yaw: graus(46), el: graus(3), mm: 85 };
export const cam09 = (f: number) => mixOrb(ORB9a, ORB9b, kTrans("T8", f));
export const recuo9 = (t: number) => { const b = B.s09, q = 20 / FPS; return [sst(t, b.folha1, b.folha1 + q), sst(t, b.folha2, b.folha2 + q), sst(t, b.folha3, b.folha3 + q)] as [number, number, number]; };
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = vivo(cam09(f), t, 0.0006), ent = mola(t, b.entra - 0.05, 0.6);
  const v = recuo9(t), m = M9[0] + (M9[1] - M9[0]) * v[0] + (M9[2] - M9[1]) * v[1] + (M9[3] - M9[2]) * v[2], hp = PAP.hp * (1 - 0.22 * (v[0] + v[1] + v[2]));
  const g: GengivaP = { m, papilas: [{ hp }, { hp }, { hp }], xMin: -0.09, xMax: 0.09 };
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={22} />
    <Macro cam={cam} alvo={[0, 0.03, 0]} area={0.25}>
      <group position={[0, -0.006 * (1 - ent), 0]}>
        <Dente p={[-0.04, 0, 0]} rot={[0, 0.024, 0]} k="s09" />
        <Dente p={[0.04, 0, 0]} rot={[0, -0.024, 0]} k="s09" />
        <Gengiva {...g} k="s09" />
        {[0, 1, 2].map((i) => <Halo3D key={i} p={[0.04, M9[i + 1] + 0.004, ZG]} r={0.022} cor={CB.mantL} a={0.4 * pulso(t, [b.folha1, b.folha2, b.folha3][i] + 0.1, 0.35)} k={`s09h${i}`} />)}
      </group>
      <Calendario3 p={[0.12, -0.075, -0.13]} rotY={-0.7} s={0.42 + 0.03 * ent} vira={v} />
      <PoeiraB c={[0, 0.04, 0.0]} tam={[0.3, 0.2, 0.2]} t={t} n={22} r={0.0009} k="s09" a={0.3} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="COM O TEMPO" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};
export { pontaPapila, O_DENTES, Svg, bocaDe, Mesa };
