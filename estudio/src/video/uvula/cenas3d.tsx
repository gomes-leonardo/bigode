// Cenas 3D sem o Palito do Short "úvula": S02 (corte lateral da cabeça: o gole, a úvula sobe e tampa o nariz, T1),
// S03 (macro da úvula: glândulas e gotinhas de saliva, T2), S04 (a úvula some e a garganta seca, T3), S05 (a vitrine dos
// mamíferos: só dois babuínos, T4, zoom-punch único), S06–S07 (o laboratório: o painel de funções com lacunas, T5–T6),
// S08 (a úvula incha por degraus: alergia, infecção, ronco, desidratação, T7), S09 (corte lateral: a úvula inchada estreita
// o ar, T8) e S10 (o pronto-socorro de maquete, T9).
// Câmeras = funções fechadas do quadro (camNN), conferidas em scripts/uvula_checa.mts (≤ 90 °/s e ≤ 3 m/s reais).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { Bacteria, Lupa } from "../../kit/banheiro/cenarios";
import { Seta3D } from "../../kit/pele/base";
import { PisoNoite } from "../../kit/pele/bolha";
import {
  Bancada, Boca3D, CG, CHEIOS, CabecaAnimal, CenaBoca, CopoVazio, CorteCabeca, Feixe, HOSP, Halo3D, Hospital, LAB, ModeloUvula, OndasRonco, Painel, Polen, Vitrine,
  acende, bocaCabeca, c01, caixa, hash, matE, mix, pontaUvula, pontoUvula, posCabeca, quadroPos, quatCam, type BocaEstado, type CorteEstado, type Gotinha,
} from "../../kit/garganta/base";
import { Bokeh, CenaG, Vinheta } from "./cena";
import { Rot, Rotulo, Rotulo2, Y_TXT, bat, camMM, golpe, mola, pulso, sst, sua, useP } from "./comum";
import { B, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (para a checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: 0.1, 3: 0.04, 4: 0.04, 5: 0.3, 6: 0.5, 7: 0.5, 8: 0.04, 9: 0.1, 10: 0.25 };
/** entrada de plano: a câmera chega 6–8% mais perto com mola (0,8 de amortecimento) — nada parado no corte */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** câmera = (alvo, distância, yaw, elevação, lente); `en` afasta a câmera (entrada com mola) */
type Vista = { c: Vec3; r: number; yaw: number; el: number; mm: number };
const g2r = (g: number) => (g * PI) / 180;
const mixV = (a: Vista, b: Vista, k: number): Vista => ({ c: lerp3(a.c, b.c, k), r: mix(a.r, b.r, k), yaw: mix(a.yaw, b.yaw, k), el: mix(a.el, b.el, k), mm: mix(a.mm, b.mm, k) });
const camV = (v: Vista, en = 0): Cam => { const r = v.r * (1 + 0.07 * en), y = g2r(v.yaw), e = g2r(v.el); return camMM([v.c[0] + r * Math.sin(y) * Math.cos(e), v.c[1] + r * Math.sin(e), v.c[2] + r * Math.cos(y) * Math.cos(e)], v.c, v.mm); };
/** câmera livre dentro da boca (pos → alvo); `en` recua um pouco ao longo da direção de visão */
const camL = (pos: Vec3, alvo: Vec3, mm: number, en = 0, rec = 0.06): Cam => { const d = [alvo[0] - pos[0], alvo[1] - pos[1], alvo[2] - pos[2]], n = Math.hypot(...d); return camMM([pos[0] - (rec * en * d[0]) / n, pos[1] - (rec * en * d[1]) / n, pos[2] - (rec * en * d[2]) / n], alvo, mm); };
const LANT_B: Vec3 = [0.16, 0.02, 0.22];
// ---------- micro-movimento de 12 s em diante (reedição de densidade): trens de pulsos sin² de 0,4 s, nunca cortes ----------
/** soma de pulsos sin² de `dur` s começando em a, a+per, … (só pulsos inteiros dentro de [a, b]: começa e termina em 0) */
export const trem = (t: number, a: number, b: number, per = 0.84, dur = 0.4) => { let s = 0; for (let em = a; em + dur <= b + 1e-9; em += per) s += pulso(t, em, dur); return s; };
/** micro push-in: a câmera chega `A` (fração da distância) mais perto do alvo no pico do pulso */
export const bump = (c: Cam, k: number, A = 0.025): Cam => (k <= 0 ? c : { ...c, pos: [c.alvo[0] + (c.pos[0] - c.alvo[0]) * (1 - A * k), c.alvo[1] + (c.pos[1] - c.alvo[1]) * (1 - A * k), c.alvo[2] + (c.pos[2] - c.alvo[2]) * (1 - A * k)] });
const tq = (f: number) => f / FPS;
/** os trens de cada plano: câmera (cam) e objeto (obj, defasado meio período) */
export const MICRO: Record<number, { a: number; b: number; A: number; bc?: number }> = { 5: { a: 12.0, b: TS(6), A: 0.045 }, 6: { a: TS(6) + 0.02, b: TS(7), A: 0.035, bc: 14.62 }, 7: { a: TS(7) + 0.02, b: TS(8), A: 0.035 }, 8: { a: TS(8) + 0.02, b: TS(9), A: 0.07 }, 9: { a: TS(9) + 0.02, b: TS(10), A: 0.07 }, 10: { a: TS(10) + 0.02, b: TS(11), A: 0.045 } };
/** S06: a câmera só pulsa antes da T5 (no dolly da T5 o pulso passaria de 3 m/s); os objetos pulsam o plano todo */
export const microCam = (n: number, t: number) => { const m = MICRO[n]; return trem(t, m.a, m.bc ?? m.b); };
export const microObj = (n: number, t: number) => { const m = MICRO[n]; return trem(t, m.a + 0.42, m.b); };
// ---------- reedição 2: os 6 eventos GRANDES (cada um muda ≥ 15% da tela em ≤ 6 quadros; sem corte) ----------
/** 16,6 quadro-hipótese salta do painel · 18,2 onda coral na garganta · 19,6 onda areia (seca) · 20,6 onda coral forte ·
 *  21,3 clarão coral no estreito do ar · 23,8 a cruz menta salta. Sobem em 10 quadros com cubic-bezier(0.16,1,0.3,1)
 *  (≈ 93% no 6º quadro, centrados no tempo pedido) e saem devagar (0,5–0,6 s): nada aparece/some de um quadro para o outro */
export const GRANDES = { e1: 16.6, e2: 18.2, e3: 19.6, e4: 20.6, e5: 21.3, e6: 23.8 } as const;
export const estalo = (t: number, em: number, desce = 0.55) => golpe(t, em - 3 / FPS, 10 / FPS, desce);

// =====================================================================================================================
// S02 — corte lateral da cabeça de vidro (escala ×10): o gole entra, o palato e a úvula sobem e tampam o nariz (menta),
// a água passa por baixo e desce; T1 = guindaste subindo do fundo da boca até o caminho do nariz
// =====================================================================================================================
const K = 10;
const V2a: Vista = { c: [-0.05, -0.62, 0], r: 4.9, yaw: 14, el: 4, mm: 35 }, V2b: Vista = { c: [-0.1, 0.12, 0], r: 3.7, yaw: 8, el: 9, mm: 35 };
export const cam02 = (f: number): Cam => camV(mixV(V2a, V2b, kTrans("T1", f)), entra(f, 2, B.s02.entra));
export const estado02 = (t: number): CorteEstado => {
  const b = B.s02;
  const gole = t < b.gole ? null : mix(0, 0.42, sua(t, b.gole, b.sobe + 0.25)) + 0.62 * sua(t, b.passa, b.passa + 0.75);
  const sobe = sua(t, b.sobe, b.sobe + 0.32) * (1 - sua(t, b.texto2, b.texto2 + 0.35));
  return { sobe, tampa: bat(t, b.texto, 12) * (1 - sua(t, b.texto2, b.texto2 + 0.3)), gole, goleS: 1, narizLivre: bat(t, b.texto2 + 0.15, 16), t };
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), e = estado02(t);
  return (<AbsoluteFill>
    <CenaG cam={cam} alvo={[0, 0, 0]} area={3}>
      <Bokeh c={[0, 0, -2]} fase={f} />
      <group scale={K}><CorteCabeca e={e} k="s02" /></group>
      <pointLight position={[1.4, 0.8, 2.2]} intensity={1.4} distance={0} decay={1} color={CG.quenteL} />
    </CenaG>
    <Vinheta quente={0.6} />
    <Rotulo2 t={t} a={[b.texto, "SOBE E TAMPA", "menta"]} b={[b.texto2, "O NARIZ", "menta"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — macro da úvula (dentro da boca): pontinhos de glândulas, as gotinhas de saliva se formam, escorrem até a ponta e
// pingam na língua; T2 = push-in lento até a ponta
// =====================================================================================================================
export const cam03 = (f: number): Cam => {
  const k = kTrans("T2", f), en = entra(f, 3, B.s03.entra);
  return camL(lerp3([0.2, 0.17, -0.42], [0.11, 0.08, -0.66], k), lerp3([0, 0.1, -1.05], [0, 0.03, -1.08], k), 35, en, 0.08);
};
/** uma gotinha: nasce em `t0` no ponto (u0, φ) da úvula, cresce, escorre até a ponta, cai na língua e se espalha */
const Y_LINGUA = -0.27;
const gotinha = (e: BocaEstado, t: number, t0: number, u0: number, phi: number, cai = true): Gotinha | null => {
  const x = t - t0; if (x < 0) return null;
  const cresce = c01(x / 0.25), desce = sua(x, 0.3, 0.75), u = mix(u0, 0.97, desce), s = 0.016 * (0.4 + 0.6 * cresce) * (1 + 0.25 * desce);
  if (!cai || x < 0.8) { const p = pontoUvula(e, u, phi, 1.0 + 0.04 / Math.max(0.2, desce + 0.2)); return { p, s, alonga: 1.2 + 0.5 * desce }; }
  const q = pontaUvula(e), y = x - 0.8, yy = q[1] - 2.2 * y * y - 0.25 * y;
  if (yy > Y_LINGUA) return { p: [q[0], yy, q[2]], s, alonga: 1.6 };
  const tc = (-0.25 + Math.sqrt(0.0625 + 8.8 * (q[1] - Y_LINGUA))) / 4.4, esp = c01((y - tc) / 0.25);
  return esp >= 1 ? null : { p: [q[0], Y_LINGUA + 0.004, q[2]], s: s * (1 + 0.8 * esp) * (1 - esp), alonga: 0.35 };
};
const GOT03 = Array.from({ length: 9 }, (_, i) => ({ u: 0.35 + 0.4 * hash(i, 61), phi: (hash(i, 62) - 0.5) * 1.6, t0: i === 0 ? B.s03.gota1 : B.s03.gotas + (i - 1) * 0.11 + 0.05 * hash(i, 63) }));
export const estado03 = (t: number): BocaEstado => {
  const b = B.s03, ang = 0.035 * Math.sin((2 * PI * t * FPS) / 90);
  const e: BocaEstado = { t, ang, glandulas: 0.6 + 0.4 * bat(t, b.gota1 - 0.1, 14), brilho: 0.2, dentes: false };
  e.gotas = GOT03.map((g, i) => gotinha(e, t, g.t0, g.u, g.phi, i < 3 || t >= b.pingam - 0.6)).filter((g): g is Gotinha => !!g);
  return e;
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f), e = estado03(t);
  return (<AbsoluteFill>
    <CenaBoca cam={cam} lant={LANT_B} i={1} frio={[0.4, 0.2, 0.0]}><Boca3D e={e} k="s03" /></CenaBoca>
    <Vinheta quente={0.8} />
    <Rotulo t={t} em={b.texto} texto="FABRICA SALIVA" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — sem ela: a úvula encolhe e sai, as gotinhas param, a mucosa empalidece para areia, rachadinhas e poeirinhas;
// T3 = dolly para dentro da garganta, atravessando o vazio onde estava a úvula
// =====================================================================================================================
export const cam04 = (f: number): Cam => {
  const k = kTrans("T3", f), en = entra(f, 4, B.s04.entra);
  return camL(lerp3([0.0, 0.06, 0.28], [0.0, 0.1, -0.66], k), lerp3([0, 0.05, -1.1], [0, 0.03, -2.2], k), 32, en, 0.1);
};
const GOT04 = Array.from({ length: 5 }, (_, i) => ({ u: 0.3 + 0.45 * hash(i, 71), phi: (hash(i, 72) - 0.5) * 1.4, t0: B.s04.entra - 0.55 + 0.12 * i }));
export const estado04 = (t: number): BocaEstado => {
  const b = B.s04, s = 1 - sua(t, b.encolhe, b.encolhe + 0.42);
  const e: BocaEstado = { t, ang: 0.04 * Math.sin((2 * PI * t * FPS) / 90), s, seca: sua(t, b.empalidece, b.empalidece + 12 / FPS), racha: sua(t, b.racha, b.racha + 0.4), poeira: t >= b.racha ? t - b.racha : -1, dentes: false };
  // as gotinhas que já estavam escorrendo terminam (encolhem com a úvula) e param: nenhuma nova depois de "param"
  const pa = sua(t, b.param, b.param + 0.25);
  e.gotas = GOT04.map((g) => { const q = gotinha(e, Math.min(t, b.param + 0.2), g.t0, g.u, g.phi, false); return q ? { ...q, s: q.s * (1 - pa) * Math.max(0.001, s) } : null; }).filter((g): g is Gotinha => !!g && g.s > 0.0005);
  return e;
};
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f), e = estado04(t);
  return (<AbsoluteFill>
    <CenaBoca cam={cam} lant={LANT_B} i={mix(1, 0.85, e.seca ?? 0)} frio={[0.4, 0.2, 0.0]}><Boca3D e={e} k="s04" /></CenaBoca>
    <Vinheta quente={0.5} />
    <Rotulo t={t} em={b.texto} texto="GARGANTA SECA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — a vitrine dos mamíferos (PAYOFF): o feixe acende boca por boca, todas vazias, até os dois babuínos com a úvula
// minúscula e o anel menta; T4 = travelling lateral ao longo da fileira (3/4)
// =====================================================================================================================
const xFoco = (k: number) => mix(posCabeca(0)[0] + 0.35, posCabeca(4)[0] - 0.25, k);
export const cam05 = (f: number): Cam => {
  const k = kTrans("T4", f), en = entra(f, 5, B.s05.entra), x = xFoco(k);
  return bump(camV({ c: [x + 0.55, 1.22, 0.1], r: 3.3, yaw: -38, el: 13, mm: 35 }, en), microCam(5, tq(f)), MICRO[5].A);
};
/** o alvo do feixe (índice contínuo da cabeça) em função do tempo */
export const feixe05 = (t: number) => {
  const b = B.s05;
  return 0 + 1 * sua(t, b.tres - 0.06, b.tres + 0.1) + 1 * sua(t, b.tres + 0.1, b.tres + 0.24) + 1 * sua(t, b.tres + 0.24, b.tres + 0.38) + 1 * sua(t, b.bab1 - 0.12, b.bab1) + 1 * sua(t, b.texto + 0.05, b.texto + 0.25) + 1 * sua(t, b.bab2 - 0.15, b.bab2);
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), fi = feixe05(t), liga = bat(t, b.boca1 - 0.08, 8);
  const i0 = Math.floor(fi), fr = fi - i0, alvo = lerp3(bocaCabeca(i0), bocaCabeca(Math.min(7, i0 + 1)), fr);
  const de: Vec3 = [alvo[0] - 0.4, 3.4, 1.6];
  const uv = (i: number) => (i === 4 ? bat(t, b.bab1, 14) : i === 6 ? bat(t, b.bab2, 14) : 0);
  const po = microObj(5, t), anel = golpe(t, b.pulsam, 9 / 60, 0.35) + 0.25 * sst(t, b.pulsam, b.pulsam + 0.2) * (0.5 + 0.5 * Math.sin((2 * PI * (t - b.pulsam) * FPS) / 30)) + 0.6 * po;
  return (<AbsoluteFill>
    <CenaG cam={cam} alvo={[xFoco(kTrans("T4", f)) + 0.6, 1, 0]} area={3.5} quente={0.7}>
      <Bokeh c={[0, 1, -1]} fase={f} />
      <PisoNoite y={0} r={8} />
      <Vitrine />
      {Array.from({ length: 8 }, (_, i) => { const d = Math.abs(fi - i), luz = liga * c01(1 - d / 0.8) * (1 + 0.6 * po) + (uv(i) > 0 ? 0.35 * uv(i) * (1 + po) : 0); return <CabecaAnimal key={i} i={i} luz={luz} uv={uv(i)} anel={uv(i) > 0 ? anel : 0} />; })}
      <Feixe de={de} ate={alvo} r={0.28 * (1 + 0.15 * po)} a={liga * (1 + 0.35 * po)} k="s05" />
    </CenaG>
    <Vinheta quente={0.7} />
    <Rotulo t={t} em={b.texto} texto="SÓ DOIS BABUÍNOS" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — o laboratório: bancada, o modelo de vidro da úvula e o painel de funções; dois quadros menta acendem, os vazios
// pulsam em coral, a lupa passa; T5 = dolly lento da bancada até o painel
// =====================================================================================================================
const V6a: Vista = { c: [-0.1, 1.45, -0.2], r: 4.6, yaw: 14, el: 10, mm: 35 }, V6b: Vista = { c: [0.32, 1.86, -0.72], r: 3.1, yaw: 8, el: 6, mm: 35 };
export const cam06 = (f: number): Cam => bump(camV(mixV(V6a, V6b, kTrans("T5", f)), entra(f, 6, B.s06.entra)), microCam(6, tq(f)), MICRO[6].A);
const pulsoVazio = (t: number, em: number) => (i: number) => (t < em ? 0 : 0.5 + 0.5 * Math.sin((2 * PI * (t - em) * FPS) / 54 - 0.7 * i)) * sst(t, em, em + 0.25);
/** a lupa passando sobre o painel (da esquerda para a direita, na frente dos quadros) */
const lupa06 = (t: number): Vec3 => { const k = sua(t, B.s06.lupa - 0.25, B.s07.lupaSai + 0.2), P = LAB.painel; return [P.c[0] + mix(-0.95, 0.75, k), P.c[1] + 0.12 * Math.sin(PI * k * 1.5), P.c[2] + 0.35]; };
const Lab: React.FC<{ t: number; cam: Cam; f: number; hip?: (i: number) => number; giro?: number; lupaS?: number; lupaY?: number; po?: number }> = ({ t, cam, f, hip = () => 0, giro = 0, lupaS = 1, lupaY = 0, po = 0 }) => {
  const b = B.s06, lp = lupa06(t);
  return (<>
    <Bokeh c={[0, 1, -1]} fase={f} />
    <PisoNoite y={0} r={7} />
    <Bancada />
    <ModeloUvula giro={giro} brilho={0.3 + 0.9 * po} s={1 + 0.06 * po} />
    {po > 0.003 ? <Halo3D p={[LAB.modelo[0], LAB.modelo[1] + 0.72, LAB.modelo[2] + 0.1]} r={0.45} cor={CG.rosa} a={0.3 * po} k="labPo" /> : null}
    <Painel cheio={bat(t, b.menta, 10) * (1 + 0.5 * po)} pulso={pulsoVazio(t, b.pulsa)} hip={hip} />
    {lupaS > 0.002 && t >= b.lupa - 0.3 ? <group position={[lp[0], lp[1] + lupaY, lp[2]]} quaternion={quatCam(cam)} scale={lupaS}><Lupa p={[0, 0, 0]} r={0.2} rot={[0, 0, -0.5]} /></group> : null}
  </>);
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f);
  return (<AbsoluteFill>
    <CenaG cam={cam} alvo={[0, 1.2, -0.3]} area={3}><Lab t={t} cam={cam} f={f} giro={0.4 * t} po={microObj(6, t)} /></CenaG>
    <Vinheta quente={0.6} />
    <Rotulo t={t} em={b.texto} texto="AINDA NÃO SABEMOS TUDO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — ângulo novo do laboratório: o modelo de vidro gira; um quadro vazio acende em tracejado menta (hipótese), apaga e
// outro acende; a lupa sobe e sai; T6 = órbita de 40° em volta do pedestal do modelo
// =====================================================================================================================
/** a órbita de 40° em volta do pedestal do modelo (raio 2,6); a câmera mira um ponto atrás do pedestal (entre ele e o
 *  painel), então a direção de visão gira só ~27° (≤ 90 °/s com o ease das transições) */
const ORB7 = { c: [LAB.modelo[0], 1.45, LAB.modelo[2]] as Vec3, r: 2.6, y0: -30, y1: 10, el: 10 }, ALVO7: Vec3 = [-0.25, 1.45, -1.3];
export const cam07 = (f: number): Cam => {
  const k = kTrans("T6", f), en = entra(f, 7, B.s07.entra), y = g2r(mix(ORB7.y0, ORB7.y1, k)), e = g2r(ORB7.el + 2 * k), r = ORB7.r * (1 + 0.07 * en);
  return bump(camMM([ORB7.c[0] + r * Math.sin(y) * Math.cos(e), ORB7.c[1] + r * Math.sin(e), ORB7.c[2] + r * Math.cos(y) * Math.cos(e)], ALVO7, 35), microCam(7, tq(f)), MICRO[7].A);
};
const HIP = [2, 9];
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f);
  const giro = 0.4 * t + 0.9 * sua(t, b.gira, b.gira + 1.6);
  const h1 = bat(t, b.hip, 10) * (1 - sua(t, b.troca - 0.05, b.troca + 0.12)), h2 = bat(t, b.troca, 10);
  const hip = (i: number) => (i === HIP[0] ? h1 : i === HIP[1] ? h2 : 0);
  const sobe = sua(t, b.lupaSai, b.lupaSai + 0.4);
  // GRANDE 1 (16,6 s): o quadro-hipótese salta do painel em direção à câmera e volta
  const pk = estalo(t, GRANDES.e1, 0.6), qh = quadroPos(HIP[0]), pp = lerp3([qh[0], qh[1], qh[2] + 0.06], cam.pos, 0.35 * pk);
  return (<AbsoluteFill>
    <CenaG cam={cam} alvo={[0, 1.2, -0.3]} area={3}>
      <Lab t={t} cam={cam} f={f} hip={hip} giro={giro} lupaY={1.6 * sobe * sobe} lupaS={1 - 0.3 * sobe} po={microObj(7, t)} />
      {[...HIP].map((i, j) => { const a = j ? h2 : h1, c = quadroPos(i); return a > 0.003 ? <Halo3D key={i} p={[c[0], c[1], c[2] + 0.08]} r={0.3} cor={CG.menta} a={0.3 * a} k={`hip${i}`} /> : null; })}
      {pk > 0.003 ? <group position={pp} quaternion={quatCam(cam)} scale={1 + 1.6 * pk}>
        <mesh geometry={caixa(LAB.painel.q, LAB.painel.q, 0.05, 0.2)} material={acende(matE("popHip", CG.menta, { transparent: true, opacity: 0.9, roughness: 0.2, clearcoat: 1, depthWrite: false }), 0.4 + 1.1 * pk, CG.menta, CG.menta, 0.9 * Math.min(1, 1.2 * pk))} renderOrder={15} />
        <Halo3D p={[0, 0, 0.05]} r={0.4} cor={CG.menta} a={0.45 * pk} k="popHipH" />
      </group> : null}
    </CenaG>
    <Vinheta quente={0.6} />
    <Rotulo t={t} em={B.s06.texto} texto="AINDA NÃO SABEMOS TUDO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};
export { CHEIOS };

// =====================================================================================================================
// S08 — dentro da boca, a úvula normal; incha por degraus a cada causa (pólen, bactéria, ondas de ronco, copo vazio), o
// contorno coral sobe; T7 = dolly lento recuando para mostrar a úvula inchada
// =====================================================================================================================
export const cam08 = (f: number): Cam => {
  const k = kTrans("T7", f), en = entra(f, 8, B.s08.entra);
  return bump(camL(lerp3([0.12, 0.06, -0.32], [0.07, 0.08, 0.3], k), lerp3([0, 0.08, -1.05], [0, 0.06, -1.05], k), 35, en, 0.08), microCam(8, tq(f)), MICRO[8].A);
};
const DEG = [B.s08.polen, B.s08.bact, B.s08.ronco, B.s08.copo];
export const esc08 = (t: number) => 1 + DEG.reduce((s, d) => s + 0.24 * bat(t, d + 0.04, 12), 0);
export const estado08 = (t: number): BocaEstado => {
  const b = B.s08, nd = DEG.filter((d) => t >= d).length;
  const pul = golpe(t, b.pulsa, 9 / 60, 0.4) + (t >= b.pulsa ? 0.25 * (0.5 + 0.5 * Math.sin((2 * PI * (t - b.pulsa) * FPS) / 30)) * sst(t, b.pulsa, b.pulsa + 0.2) : 0);
  const coral = 0.22 * nd * c01(DEG.reduce((s, d) => Math.max(s, bat(t, d, 10)), 0)) + 0.12 * pul;
  const po = microObj(8, t), vib = trem(t, MICRO[8].a + 0.21, MICRO[8].b, 0.84, 0.3);
  // GRANDES 2–4: a garganta INTEIRA muda de cor (coral 18,2 · areia seca 19,6 · coral forte 20,6) e a úvula estala
  const g2 = estalo(t, GRANDES.e2), g3 = estalo(t, GRANDES.e3), g4 = estalo(t, GRANDES.e4, 0.6), gg = Math.max(g2, g3, g4);
  const flash = Math.max(0.72 * g2, 0.75 * g3, 0.85 * g4), flashCor = g3 >= Math.max(g2, g4) ? CG.areiaE : CG.coral;
  return { t, flash, flashCor, ang: 0.035 * Math.sin((2 * PI * t * FPS) / 90) + 0.12 * vib * Math.sin((2 * PI * t * FPS) / 15), esc: esc08(t) * (1 + 0.04 * pul + 0.12 * po + 0.12 * gg), coral: Math.min(1, coral + 0.35 * po + 0.5 * gg), brilho: 0.15 + 0.9 * po + 0.6 * gg, dentes: false };
};
/** uma "causa" que voa até a úvula, bate (em `tb`) e quica para fora */
const voo = (t: number, tb: number, de: Vec3, bate: Vec3, sai: Vec3): { p: Vec3; s: number } => {
  const x = t - (tb - 0.4); if (x < 0) return { p: de, s: 0 };
  if (t < tb) { const k = sua(t, tb - 0.4, tb); return { p: lerp3(de, bate, k), s: c01(x / 0.12) }; }
  const k = sua(t, tb, tb + 0.55); return { p: lerp3(bate, sai, k), s: 1 - c01((t - tb - 0.35) / 0.2) };
};
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f), e = estado08(t), ponta = pontaUvula(e), meio = pontoUvula(e, 0.55, 0, 1.3);
  const pol = voo(t, b.polen, [0.5, 0.3, -0.5], [meio[0] + 0.05, meio[1], meio[2] + 0.05], [0.45, -0.05, -0.55]);
  const bac = voo(t, b.bact, [-0.5, 0.25, -0.55], [meio[0] - 0.05, meio[1] + 0.03, meio[2] + 0.05], [-0.5, 0.0, -0.6]);
  const copo = voo(t, b.copo, [0.55, -0.1, -0.45], [0.22, 0.0, -0.75], [0.6, 0.1, -0.5]);
  const tx: [number, string][] = [[b.polen, "ALERGIA"], [b.bact, "INFECÇÃO"], [b.ronco, "RONCO"], [b.copo, "DESIDRATAÇÃO"]];
  return (<AbsoluteFill>
    <CenaBoca cam={cam} lant={LANT_B} i={1} frio={[0.4, 0.2, 0.0]}>
      <Boca3D e={e} k="s08" />
      <Polen p={pol.p} s={0.045 * pol.s} giro={3 * t} />
      <Bacteria p={bac.p} rot={[0.3, 0.6 * t, 1.1]} s={0.35 * bac.s} mexe={Math.sin(t * 12)} k="s08" />
      <OndasRonco p={[0, -0.02, -1.6]} t={t} t0={b.ronco - 0.45} n={4} dist={0.55} vida={0.6} k="s08" />
      <CopoVazio p={copo.p} s={0.16 * copo.s} giro={1.2 * t} gota={1} />
      {(e.coral ?? 0) > 0.003 ? <Halo3D p={[ponta[0], ponta[1] + 0.05, ponta[2] + 0.06]} r={0.22} cor={CG.coral} a={0.22 * (e.coral ?? 0)} k="s08H" /> : null}
    </CenaBoca>
    <Vinheta quente={0.7} />
    {txt ? tx.map(([em, s], i) => <Rot key={s} texto={s} em={em + (i ? 4 / FPS : 0)} t={t} tom="coral" y={Y_TXT} ate={i < 3 ? tx[i + 1][0] - 4 / FPS : undefined} />) : null}
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — o corte lateral de novo: a úvula inchada encosta na língua; as setas menta de ar entram, ficam apertadas e fracas
// no estreito; o pulso coral de alerta; T8 = push-in até o estreito do caminho do ar
// =====================================================================================================================
const V9a: Vista = { c: [-0.32, -0.3, 0], r: 4.4, yaw: 12, el: 5, mm: 35 }, V9b: Vista = { c: [-0.72, -0.28, 0], r: 2.6, yaw: 6, el: 4, mm: 35 };
export const cam09 = (f: number): Cam => bump(camV(mixV(V9a, V9b, kTrans("T8", f)), entra(f, 9, B.s09.entra)), microCam(9, tq(f)), MICRO[9].A);
export const estado09 = (t: number): CorteEstado => {
  const b = B.s09, al = golpe(t, b.alerta, 9 / 60, 0.45);
  const po = microObj(9, t), g5 = estalo(t, GRANDES.e5, 0.6);
  return { sobe: 0, esc: 1.95 + 0.35 * sua(t, b.entra, b.encosta) + 0.05 * al + 0.2 * po + 0.25 * g5, coral: Math.min(1, 0.6 + 0.4 * al + 0.4 * po + g5), gole: null, t };
};
/** as setas de ar (m, no corte): descendo pelo nariz e pela boca até a faringe; no estreito ficam finas e curtas */
const SETAS9: { de: Vec3; dir: Vec3; L: number }[] = [
  { de: [-0.05, 0.043, 0.012], dir: [-1, -0.25, 0], L: 0.03 }, { de: [0.04, -0.004, 0.012], dir: [-1, 0, 0], L: 0.035 },
  { de: [-0.081, 0.008, 0.012], dir: [0, -1, 0], L: 0.026 }, { de: [-0.078, -0.055, 0.012], dir: [0.12, -1, 0], L: 0.03 },
];
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), e = estado09(t);
  const ent = bat(t, b.setas, 12), aperta = sua(t, b.apertam, b.apertam + 0.3), al = golpe(t, b.alerta, 9 / 60, 0.45) + 0.4 * sst(t, b.alerta, b.alerta + 0.15);
  const g5 = estalo(t, GRANDES.e5, 0.6); // GRANDE 5 (21,3 s): clarão coral grande no estreito do ar
  const est: Vec3 = [-0.079, -0.03, 0.012], po = microObj(9, t), sopro = trem(t, MICRO[9].a + 0.21, MICRO[9].b, 0.42, 0.3);
  return (<AbsoluteFill>
    <CenaG cam={cam} alvo={[0, 0, 0]} area={3}>
      <Bokeh c={[0, 0, -2]} fase={f} />
      <group scale={K}>
        <CorteCabeca e={e} k="s09" />
        {SETAS9.map((s, i) => { const fraca = i >= 2 ? aperta : 0; return <Seta3D key={i} de={s.de} dir={s.dir} L={s.L * (1 - 0.45 * fraca)} cor={CG.menta} k={ent * bat(t, b.setas + 0.06 * i, 10) * (1 - 0.55 * fraca) * (1 - 0.35 * sopro)} r={0.0016 * (1 - 0.4 * fraca)} chave={`s09_${i}`} luz={1.2 * (1 - 0.5 * fraca)} />; })}
        {g5 > 0.003 ? <Halo3D p={est} r={0.075 + 0.06 * g5} cor={CG.coral} a={0.85 * g5} k="s09g5" /> : null}
        {al + po > 0.003 ? <Halo3D p={est} r={0.03 * (1 + 1.0 * po)} cor={CG.coral} a={0.55 * Math.min(1, al + 0.8 * po)} k="s09al" /> : null}
      </group>
      <pointLight position={[1.4, 0.8, 2.2]} intensity={1.4} distance={0} decay={1} color={CG.quenteL} />
    </CenaG>
    <Vinheta quente={0.6} />
    <Rotulo t={t} em={b.setas} texto="DIFÍCIL RESPIRAR OU ENGOLIR?" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — o pronto-socorro de maquete: a cruz menta acende (rampa de 8 quadros), a porta de vidro desliza e a luz quente sai;
// T9 = push-in em direção à porta
// =====================================================================================================================
const V10a: Vista = { c: [0, 1.6, 0.4], r: 7.6, yaw: -14, el: 6, mm: 35 }, V10b: Vista = { c: [0, 1.0, 0.6], r: 5.2, yaw: -8, el: 4, mm: 35 };
export const cam10 = (f: number): Cam => bump(camV(mixV(V10a, V10b, kTrans("T9", f)), entra(f, 10, B.s10.entra)), microCam(10, tq(f)), MICRO[10].A);
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f);
  const g6 = estalo(t, GRANDES.e6, 0.6); // GRANDE 6 (23,8 s): a cruz menta salta em direção à câmera, com halo grande
  const po = microObj(10, t), cruz = sst(t, b.cruz, b.cruz + 8 / FPS) * (1 + 0.6 * po), abre = sua(t, b.porta, b.porta + 0.45), quente = sua(t, b.luz - 0.1, b.luz + 10 / FPS) * 0.9 + 0.1 * abre;
  return (<AbsoluteFill>
    <CenaG cam={cam} alvo={[0, 1.5, 0.5]} area={4} quente={0.6 + 0.4 * quente}>
      <Bokeh c={[0, 1, -2]} fase={f} />
      <PisoNoite y={-0.08} r={9} />
      <Hospital cruz={cruz} abre={abre} quente={quente} t={t} />
      {g6 > 0.003 ? <group position={lerp3([HOSP.placa[0], HOSP.placa[1], HOSP.placa[2] + 0.12], cam.pos, 0.3 * g6)} quaternion={quatCam(cam)} scale={1 + 2.2 * g6}>
        <mesh geometry={caixa(0.4, 0.13, 0.05, 0.3)} material={acende(matE("popCruz", CG.menta, { transparent: true, opacity: 0.95, roughness: 0.25, depthWrite: false }), 1.6, CG.menta, CG.menta, Math.min(1, 1.3 * g6))} renderOrder={15} />
        <mesh geometry={caixa(0.13, 0.4, 0.05, 0.3)} material={acende(matE("popCruz", CG.menta, { transparent: true, opacity: 0.95, roughness: 0.25, depthWrite: false }), 1.6, CG.menta, CG.menta, Math.min(1, 1.3 * g6))} renderOrder={15} />
      </group> : null}
      {g6 > 0.003 ? <Halo3D p={[HOSP.placa[0], HOSP.placa[1], HOSP.placa[2] + 0.3]} r={0.9 + 1.9 * g6} cor={CG.menta} a={0.6 * g6} k="s10g6" /> : null}
      {cruz > 0.003 ? <Halo3D p={[HOSP.placa[0], HOSP.placa[1], HOSP.placa[2] + 0.2]} r={0.9 * (1 + 0.3 * po)} cor={CG.menta} a={0.18 * cruz} k="s10c" /> : null}
    </CenaG>
    <Vinheta quente={0.6 + 0.4 * quente} />
    <Rotulo t={t} em={b.texto} texto="PRONTO-SOCORRO" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};
