// Cenas 3D sem o Palito do Short "pele pendurada": S02 (a raiz da pelinha e a linha coral até a pele viva, T1), S03 (a
// pinça puxa, a fenda coral desce em zigue-zague, T2), S04 (a gotinha coral lisa escorre, T3), S05 (o muro de pele com o
// selo menta: os germes quicam, T4), S06 (o muro rasgado com o portão: as bactérias entram em fila, T5, zoom-punch
// único), S07 (o dedo vermelho, inchado, pus e ondas de dor, T6), S08 (a boca roendo e a pinça arrancando, T7) e S09
// (o cortador limpo corta rente, a pelinha cai, o creme se espalha, T8).
// Câmeras = funções fechadas do quadro (camNN), conferidas em scripts/pelinha_checa.mts (≤ 90 °/s e ≤ 3 m/s).
// Escalas: o corte do canto da unha em mm; o muro de pele em cm; os dedos em metros (raio 9 mm).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { Bacteria } from "../../kit/banheiro/cenarios";
import { AnelImpacto, Porta } from "../../kit/pele/bolha";
import { Halo3D } from "../../kit/sono/base";
import { BocaVidro } from "../../kit/unha/boca";
import { G, mat } from "../../kit/banho/base";
import { CC, CM, CorteCanto, Cortador, DEDO_R, DedoVidro, FUNDO_FENDA, MURO, MuroUnha, PincaDedos, RAIZ, TH_P, Y_BASE, dedoMundo, muroPt, naPele, pelCorte, pelPonto, prataM, uDireita, type PelEstado } from "../../kit/maos/base";
import { Bokeh, CenaBo, Vinheta } from "./cena";
import { Rotulo, RotuloSeq, bat, camMM, camOrb, golpe, graus, mola, mixO, sua, useP, type Orb } from "./comum";
import { B, FPS, QI, TS, bezBat, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (para a checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: 0.001, 3: 0.001, 4: 0.001, 5: 0.01, 6: 0.01, 7: 1, 8: 1, 9: 1 };
/** entrada de plano: a câmera chega 6–8% mais perto com mola (0,8 de amortecimento) — nada parado no corte */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** rampa suave por quadros (smoothstep) */
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };

// =====================================================================================================================
// S02 — a raiz: a pelinha se levanta, a linha coral acende ligando a raiz à pele viva (T1 = órbita de 35° descendo até a
// raiz: 22° de deriva lenta desde o corte + 13° na janela T1, para não passar de 90 °/s)
// =====================================================================================================================
const O2a: Orb = { c: [0.25, 0.05, -0.35], r: 4.4, yaw: graus(36), el: graus(30), mm: 35 }, O2b: Orb = { c: [0.15, -0.12, -0.2], r: 2.6, yaw: graus(1), el: graus(13), mm: 35 };
export const cam02 = (f: number): Cam => {
  const pre = sstF(f, QI(2), 215), k = kTrans("T1", f), en = entra(f, 2, B.s02.entra);
  const yaw = O2a.yaw - graus(22) * pre - graus(13) * k, el = O2a.el - graus(11) * pre - graus(6) * k;
  const kk = 0.35 * pre + 0.65 * k, o = mixO(O2a, O2b, kk);
  return camOrb({ ...o, yaw, el, r: o.r * (1 + 0.08 * en) });
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const lev = 0.3 + 0.7 * bat(t, b.levanta, 18), liga = sua(t, b.linha, b.linha + 0.35), pulso = golpe(t, b.pulsa, 0.12, 0.4) + 0.25 * liga * (0.5 + 0.5 * Math.sin((2 * PI * f) / 30));
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, -0.3, -0.4]} area={2.6}>
      <Bokeh c={[0, 0, -0.5]} fase={f} esc={0.6} />
      <CorteCanto e={{ lev, liga, pulso, t }} k="s02" />
      <AnelImpacto p={[0.04, 0.02, -0.12]} n={[0, 1, 0]} k={c01((t - b.linha) / 0.6)} R={0.45} kk="s02" cor={CM.coral} />
      <AnelImpacto p={[0.04, 0.02, -0.12]} n={[0, 1, 0]} k={c01((t - b.pulsa) / 0.6)} R={0.55} kk="s02b" cor={CM.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="AINDA PRESA NA PELE VIVA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — o rasgo: a pinça de dedos entra puxando, a pelinha estica, a fenda coral nasce na raiz e desce em zigue-zague
// pelas camadas (T2 = guindaste descendo acompanhando a fenda)
// =====================================================================================================================
export const cam03 = (f: number): Cam => {
  const k = kTrans("T2", f), en = entra(f, 3, B.s03.entra), pre = sstF(f, QI(3), 295);
  const c: Vec3 = [0.1, mix(mix(0.05, -0.05, pre), -0.55, k), 0], el = graus(mix(mix(24, 20, pre), 9, k)), yaw = graus(mix(14, 10, k));
  return camOrb({ c, r: mix(3.6, 3.1, k) * (1 + 0.07 * en), yaw, el, mm: 35 });
};
const PINCA_DIR: Vec3 = [0.55, 1, 0.35];
export const estado03 = (t: number) => {
  const b = B.s03, puxa = sua(t, b.estica, b.estica + 0.4), fenda = 0.3 * bat(t, b.fenda, 14) + 0.7 * sua(t, b.t2 + 0.05, b.t2 + 0.6);
  return { lev: 1, puxa, pele: puxa, fenda, abre: 0.3 * fenda };
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f), e = estado03(t);
  const ponta = pelCorte(1, e.lev, e.puxa), chega = mola(t, b.entra - 0.06, 0.6), p = add(ponta, PINCA_DIR, 3.2 * (1 - chega));
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, -0.4, -0.3]} area={2.6}>
      <Bokeh c={[0, 0, -0.5]} fase={f} esc={0.6} />
      <CorteCanto e={{ ...e, liga: 1, pulso: 0.3 * golpe(t, b.fenda, 0.1, 0.4), t }} k="s03" />
      <PincaDedos p={add(p, [0, 0.02, 0.02])} dir={PINCA_DIR} L={2.6} rr={0.3} abre={0.6 * (1 - sua(t, b.entra + 0.1, b.entra + 0.3))} k="s03" barato />
      <AnelImpacto p={[0.03, 0.01, 0.01]} n={[0, 0, 1]} k={c01((t - b.fenda) / 0.6)} R={0.45} kk="s03" cor={CM.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="RASGA MAIS FUNDO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — a gotinha: a fenda aberta; uma gotinha coral lisa nasce no fundo, cresce e escorre (T3 = dolly lento para o
// fundo da fenda). O texto RASGA MAIS FUNDO continua (mesma posição, já cheio no corte)
// =====================================================================================================================
export const cam04 = (f: number): Cam => {
  const k = kTrans("T3", f), en = entra(f, 4, B.s04.entra), pre = sstF(f, QI(4), 378);
  const c: Vec3 = [FUNDO_FENDA[0] + 0.05, mix(-0.62, -0.92, 0.3 * pre + 0.7 * k), 0], r = mix(2.5, 1.35, 0.2 * pre + 0.8 * k) * (1 + 0.07 * en);
  return camOrb({ c, r, yaw: graus(-20 + 4 * pre), el: graus(14), mm: 35 });
};
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f);
  const gota = 0.6 * bat(t, b.gota, 16) + 0.4 * sua(t, b.cresce, b.cresce + 0.3), escorre = 0.4 * sua(t, b.cresce + 0.05, b.escorre) + 0.6 * sua(t, b.escorre, TS(5) - 0.02);
  const ponta = pelCorte(1, 1, 1);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, -0.6, -0.3]} area={2.4}>
      <Bokeh c={[0, 0, -0.5]} fase={f} esc={0.6} />
      <CorteCanto e={{ lev: 1, puxa: 1, pele: 1, fenda: 1, abre: mix(0.3, 1, sua(t, TS(4), b.gota)), liga: 1, gota, escorre, t, pulso: 0.15 + 0.15 * Math.sin((2 * PI * f) / 30) }} k="s04" />
      <PincaDedos p={add(ponta, [0, 0.02, 0.02])} dir={PINCA_DIR} L={2.6} rr={0.3} k="s04" barato />
      <AnelImpacto p={[FUNDO_FENDA[0], FUNDO_FENDA[1] - 0.06, 0.06]} n={[0, 0, 1]} k={c01((t - b.gota) / 0.6)} R={0.3} kk="s04" cor={CM.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={TS(4) - 1} texto="RASGA MAIS FUNDO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — o muro: a pele em volta da unha é um muro de vidro pêssego com o selo menta na fresta; os germes chegam,
// batem (anel menta) e quicam para longe (T4 = dolly lateral ao longo do muro)
// =====================================================================================================================
export const cam05 = (f: number): Cam => {
  const k = kTrans("T4", f), en = entra(f, 5, B.s05.entra), pre = sstF(f, QI(5), 497) * 0.12;
  const x = mix(-1.15, 1.15, pre + (1 - 0.12) * k), d = 1 + 0.08 * en;
  return camMM([x * 1.05, 3.3 * d, 3.0 * d], [x * 0.45, 0, -0.3], 32);
};
const NORMAL_MURO = (u: number): Vec3 => { const p = muroPt(u), q = muroPt(Math.min(1, u + 0.01)), tx = q[0] - p[0], tz = q[2] - p[2], n = Math.hypot(tx, tz); return [tz / n, 0, -tx / n].map((v) => -v) as Vec3; };
/** os germes da S05: chegam de fora, batem no muro (u, tempo) e quicam; os sem batida boiam e se afastam */
const GER05 = [
  { x0: [-2.4, 1.2, -0.4], u: 0.12, th: B.s05.bate1 }, { x0: [0.2, 1.4, 2.4], u: 0.5, th: B.s05.bate2 }, { x0: [2.4, 1.2, 0.2], u: 0.86, th: B.s05.bate2 + 0.11 },
  { x0: [-2.2, 1.6, 1.6], u: -1, th: 0 }, { x0: [2.3, 1.7, -1.4], u: -1, th: 0 }, { x0: [-1.0, 2.0, 2.2], u: -1, th: 0 },
] as { x0: Vec3; u: number; th: number }[];
export const germe05 = (i: number, t: number) => {
  const b = B.s05, q = GER05[i], chega = sua(t, b.germes + 0.05 * i, b.germes + 0.05 * i + 0.6), wig = 0.04 * Math.sin(t * 7 + i), afasta = sua(t, b.afastam + 0.03 * i, b.afastam + 0.03 * i + 0.5);
  if (q.u < 0) {
    const espera: Vec3 = [q.x0[0] * 0.62, 0.7 + 0.1 * i, q.x0[2] * 0.62];
    let p = lerp3(q.x0, espera, chega); p = lerp3(p, add(p, [Math.sign(p[0]) || 1, 0.6, 0.2], 1.6), afasta);
    return { p: [p[0] + wig, p[1], p[2] + wig] as Vec3, rot: [0.4 * Math.sin(t * 3 + i), 1.3 * i, PI / 2 + 0.5 * Math.sin(t * 2.2 + i)] as Vec3, anel: 0, hit: null as null | { p: Vec3; n: Vec3 } };
  }
  const n = NORMAL_MURO(q.u), w = muroPt(q.u), hitP = add(w, n, MURO.R), espera = add(add(hitP, n, 1.0), [0, 0.45, 0]);
  let p = lerp3(q.x0, espera, chega);
  const ida = sua(t, q.th - 0.28, q.th); p = lerp3(p, add(hitP, n, 0.17), ida);
  if (t > q.th) { const qk = 1 - (1 - c01((t - q.th) / 0.5)) ** 3; p = lerp3(add(hitP, n, 0.17), add(add(hitP, n, 1.3), [0, 0.6, 0]), qk); }
  p = lerp3(p, add(p, [n[0], 0.7, n[2]], 1.4), afasta);
  return { p: [p[0] + wig, p[1], p[2] + wig] as Vec3, rot: [0.3 * Math.sin(t * 3 + i), Math.atan2(n[0], n[2]), PI / 2 + 0.4 * Math.sin(t * 2.2 + i)] as Vec3, anel: c01((t - q.th) / 0.6), hit: { p: add(hitP, n, 0.02), n } };
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f);
  const selo = 0.35 + 0.65 * bat(t, b.selo, 16) + 0.25 * golpe(t, b.bate1, 0.1, 0.4) + 0.25 * golpe(t, b.bate2, 0.1, 0.4) + 0.2 * bat(t, b.texto, 12);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0, -0.3]} area={3.2}>
      <Bokeh c={[0, 0, -0.5]} fase={f} esc={0.7} />
      <MuroUnha selo={selo} t={t} k="s05" />
      {GER05.map((_, i) => { const q = germe05(i, t); return <React.Fragment key={i}>
        <Bacteria p={q.p} rot={q.rot} s={0.75} mexe={Math.sin(t * 9 + i)} k={`g5${i}`} />
        {q.hit ? <AnelImpacto p={q.hit.p} n={q.hit.n} k={q.anel} R={0.35} kk={`s05${i}`} cor={CM.menta} /> : null}
      </React.Fragment>; })}
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="BARREIRA CONTRA GERMES" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — o muro rasgado: o selo apaga no trecho rasgado, o portão de vidro se abre no rasgo (borda coral) e as
// bactérias entram em fila e descem para a fresta (T5 = push-in atravessando o portão)
// =====================================================================================================================
export const PORTAO: Vec3 = [MURO.xL, 0.14, (MURO.rasgoZ[0] + MURO.rasgoZ[1]) / 2];
export const cam06 = (f: number): Cam => {
  const k = kTrans("T5", f), en = entra(f, 6, B.s06.entra), pre = sstF(f, QI(6), 665) * 0.12, kk = pre + 0.88 * k, d = 1 + 0.07 * en;
  const pos: Vec3 = lerp3([4.2, 2.4, 1.6], [2.3, 0.85, 0.0], kk), alvo: Vec3 = lerp3([0.55, 0.05, -0.3], [0.3, 0.02, -0.3], kk);
  return camMM(add(alvo, [pos[0] - alvo[0], pos[1] - alvo[1], pos[2] - alvo[2]], d), alvo, 32);
};
/** as bactérias em fila: de fora (direita) → o portão → dentro, descendo para a fresta */
export const bact06 = (i: number, t: number) => {
  const b = B.s06, te = i === 0 ? b.entra1 : b.fila + 0.17 * (i - 1), lado: Vec3 = [1, 0, 0];
  const fora: Vec3 = add(PORTAO, [2.6 + 0.55 * i, 0.35 + 0.08 * Math.sin(i * 2.1), 0.3 * Math.sin(i * 1.3)]), porta = add(PORTAO, lado, 0.35), dentro: Vec3 = [MURO.xL - 0.45, 0.05, PORTAO[2] + 0.12 * Math.sin(i)];
  const ap = sua(t, b.entra - 0.05 + 0.05 * i, te - 0.3), pa = sua(t, te - 0.3, te), de = sua(t, te, te + 0.35), desce = sua(t, b.desce + 0.06 * i, b.desce + 0.06 * i + 0.4);
  let p = lerp3(fora, add(porta, lado, 0.5 + 0.25 * i), ap); p = lerp3(p, porta, pa); p = lerp3(p, dentro, de); p = add(p, [-0.15, -0.38, 0], desce);
  return { p, s: 0.62 * (1 - 0.55 * desce), rot: [0.2 * Math.sin(t * 3 + i), PI / 2, PI / 2 + 0.25 * Math.sin(t * 4 + i)] as Vec3 };
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f);
  const seloR = 1 - sua(t, b.apaga, b.apaga + 0.3), abre = sua(t, b.portao, b.portao + 0.4), borda = 0.6 + 0.4 * golpe(t, b.portao, 0.12, 0.4) + 0.15 * Math.sin((2 * PI * f) / 30);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0.6, 0, -0.3]} area={3}>
      <Bokeh c={[0, 0, -0.5]} fase={f} esc={0.7} />
      <MuroUnha selo={0.9} rasgo={1} seloRasgo={seloR} borda={borda} t={t} k="s06" />
      <Porta p={PORTAO} n={[1, 0, 0]} w={0.42} h={0.34} abre={abre} s={1} />
      <Halo3D p={add(PORTAO, [0.1, 0, 0])} r={0.5} cor={CM.coral} a={0.18 + 0.2 * golpe(t, b.portao, 0.12, 0.4)} k="s06p" />
      {Array.from({ length: 5 }, (_, i) => { const q = bact06(i, t); return <Bacteria key={i} p={q.p} rot={q.rot} s={q.s} mexe={Math.sin(t * 9 + i)} k={`b6${i}`} />; })}
      <AnelImpacto p={add(PORTAO, [0.05, 0, 0])} n={[1, 0, 0]} k={c01((t - b.entra1) / 0.6)} R={0.35} kk="s06" cor={CM.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="ENTRADA PARA BACTÉRIAS" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — a infecção: o anel coral nasce em volta da unha (borda macia), a dobra incha 1,00 → 1,25 em 30 quadros, o
// pontinho de pus aparece e as ondas de dor coral saem do dedo (T6 = órbita de 45° com recuo lento)
// =====================================================================================================================
const R = DEDO_R, DEDO_ROT7: Vec3 = [-0.28, 0, 0];
const O7a: Orb = { c: [0, -0.03, 0.002], r: 0.15, yaw: graus(-24), el: graus(14), mm: 50 }, O7b: Orb = { c: [0, -0.032, 0.002], r: 0.175, yaw: graus(21), el: graus(16), mm: 50 };
export const cam07 = (f: number): Cam => { const k = kTrans("T6", f), en = entra(f, 7, B.s07.entra), o = mixO(O7a, O7b, k); return camOrb({ ...o, r: o.r * (1 + 0.08 * en) }); };
export const estado07 = (f: number, t: number) => {
  const b = B.s07, qi = Math.round(b.incha * FPS);
  return { anel: bat(t, b.anel, 18), espalha: 0.25 + 0.5 * sua(t, b.anel, b.incha) + 0.25 * sua(t, b.dor, b.dor + 0.4), incha: bezBat(c01((f - qi) / 30)), pus: bat(t, b.pus, 14) };
};
const Ondas: React.FC<{ t: number; tempos: number[]; c: Vec3; R0: number; kk: string }> = ({ t, tempos, c, R0, kk }) => (<>{tempos.map((te, i) => <AnelImpacto key={i} p={c} n={[0, 1, 0]} k={c01((t - te) / 0.75)} R={R0} kk={`${kk}${i}`} cor={CM.coral} />)}</>);
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f), e = estado07(f, t);
  const c = dedoMundo([0, Y_BASE - 0.3 * R, 0], [0, 0, 0], DEDO_ROT7, 1);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, -0.03, 0]} area={0.12}>
      <Bokeh c={[0, -0.03, 0]} fase={f} esc={0.012} />
      <pointLight position={[0.02, -0.01, 0.06]} intensity={0.1 + 0.25 * e.anel} distance={0.3} decay={0} color={CM.coralL} />
      <DedoVidro p={[0, 0, 0]} rot={DEDO_ROT7} comp={6} e={{ ...e, contorno: 0 }} k="s07" />
      <Ondas t={t} tempos={[b.dor, b.dor2, b.dor2 + 0.22]} c={c} R0={0.03} kk="s07" />
      <AnelImpacto p={dedoMundo(naPele(0, Y_BASE - 0.2 * R, 0.3 * R), [0, 0, 0], DEDO_ROT7, 1)} n={[0, 0.3, 1]} k={c01((t - b.anel) / 0.6)} R={0.012} kk="s07a" cor={CM.coral} />
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.texto, "VERMELHO", "coral"], [b.incha, "INCHADO", "coral"], [b.dor, "DOLORIDO", "coral"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — mais risco: à esquerda a boca de vidro rói a unha (anel coral pulsa), à direita a pinça arranca a pelinha (anel
// coral pulsa); as bactérias se aproximam de cada dedo (T7 = dolly lateral da boca até a pinça)
// =====================================================================================================================
const XE = -0.045, XD = 0.05, ROT8: Vec3 = [-0.2, 0, 0];
export const cam08 = (f: number): Cam => {
  const k = kTrans("T7", f), en = entra(f, 8, B.s08.entra), pre = sstF(f, QI(8), 1049) * 0.1, x = mix(XE + 0.004, XD - 0.004, pre + 0.9 * k), d = 1 + 0.07 * en;
  return camMM([x, 0.02 * d, 0.2 * d], [x, -0.008, 0], 45);
};
const bact08 = (i: number, t: number, x: number, te: number) => {
  const a = (i / 4) * 2 * PI + 0.6, fora: Vec3 = [x + 0.06 * Math.cos(a), -0.02 + 0.045 * Math.sin(a), 0.01], perto: Vec3 = [x + 0.019 * Math.cos(a), -0.018 + 0.026 * Math.sin(a), 0.008];
  const k = sua(t, te + 0.05 * i, te + 0.05 * i + 0.55), w = 0.0012 * Math.sin(t * 6 + i);
  return { p: add(lerp3(fora, perto, k), [w, w, 0]), rot: [0.3 * Math.sin(t * 3 + i), 0.5, a + PI / 2] as Vec3 };
};
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  // a boca: morde duas vezes (roi), a unha da esquerda já roída
  const mord = Math.max(golpe(t, b.roi, 0.08, 0.25), golpe(t, b.roi + 0.42, 0.08, 0.25)), abre = 0.009 - 0.0065 * mord;
  const anelE = 0.45 + 0.45 * golpe(t, b.roi, 0.1, 0.5) + 0.3 * golpe(t, b.roi + 0.42, 0.1, 0.5), anelD = 0.15 + 0.75 * golpe(t, b.arranca, 0.1, 0.6) + 0.35 * sua(t, b.arranca, b.arranca + 0.5);
  const arr = sua(t, b.arranca - 0.02, b.arranca + 0.25), pel: PelEstado = { lev: 0.85, estica: 0.25 * (1 - arr), arranca: arr, t };
  const pontaL = dedoMundo(pelPonto(pel, 1), [XD, 0, 0], ROT8, 1), voa = sua(t, b.arranca, b.arranca + 0.6), queda = sua(t, b.arranca + 0.2, b.arranca + 0.8);
  const pin = add(pontaL, [0.01, 0.025, 0.01], voa);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, -0.01, 0]} area={0.2}>
      <Bokeh c={[0, -0.02, 0]} fase={f} esc={0.015} />
      {/* esquerda: o dedo na boca */}
      <DedoVidro p={[XE, 0, 0]} rot={ROT8} comp={6} e={{ anel: anelE, espalha: 0.35 }} k="s08e" />
      <group position={[XE, 0.003, 0.002]} rotation={[1.25, 0, 0]} scale={0.45}><BocaVidro abre={abre} labios={1} /></group>
      {/* direita: a pinça arranca a pelinha (a tira vai junto com a pinça e some no alto) */}
      <DedoVidro p={[XD, 0, 0]} rot={ROT8} comp={6} e={{ anel: anelD, espalha: 0.35, contorno: 0, pel, queda }} k="s08d" />
      <PincaDedos p={pin} dir={[0.5, 1, 0.45]} L={0.05} rr={0.0055} abre={0.15 * (1 - sua(t, b.entra, b.roi))} k="s08" />
      <AnelImpacto p={dedoMundo(naPele(TH_P, Y_BASE, 0.4 * R), [XD, 0, 0], ROT8, 1)} n={[0.6, 0.2, 0.8]} k={c01((t - b.arranca) / 0.6)} R={0.014} kk="s08d" cor={CM.coral} />
      <AnelImpacto p={[XE, -0.016, 0.012]} n={[0, 0.2, 1]} k={c01((t - b.roi) / 0.6)} R={0.016} kk="s08e" cor={CM.coral} />
      {[0, 1, 2, 3].map((i) => { const q = bact08(i, t, XE, b.aproxE); return <Bacteria key={`e${i}`} p={q.p} rot={q.rot} s={0.014} mexe={Math.sin(t * 9 + i)} k={`b8e${i}`} />; })}
      {[0, 1, 2, 3].map((i) => { const q = bact08(i + 0.5, t, XD, b.aproxD); return <Bacteria key={`d${i}`} p={q.p} rot={q.rot} s={0.014} mexe={Math.sin(t * 8 + i)} k={`b8d${i}`} />; })}
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="MAIS RISCO DE INFECÇÃO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — o certo: o cortador de vidro prateado brilha menta (limpo), corta a pelinha rente; ela cai e sai de quadro; a
// gota de creme cai na dobra e se espalha; brilho menta (T8 = órbita de 40° do cortador até o dedo hidratado)
// =====================================================================================================================
const ROT9: Vec3 = [-0.22, 0, 0];
const O9a: Orb = { c: [0.006, -0.026, 0.002], r: 0.15, yaw: graus(52), el: graus(14), mm: 50 }, O9b: Orb = { c: [0, -0.03, 0.002], r: 0.14, yaw: graus(12), el: graus(16), mm: 50 };
export const cam09 = (f: number): Cam => { const k = kTrans("T8", f), en = entra(f, 9, B.s09.entra), o = mixO(O9a, O9b, k); return camOrb({ ...o, r: o.r * (1 + 0.08 * en) }); };
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f);
  const pel: PelEstado = { lev: 0.75, t };
  const raiz = dedoMundo(pelPonto(pel, 0.08), [0, 0, 0], ROT9, 1), th = TH_P;
  // o cortador: entra deslizando de fora (direita), brilha, fecha rente à raiz, sai
  const chega = mola(t, b.entra - 0.08, 0.7), sai = sua(t, b.corta + 0.3, b.cai + 0.35), fecha = sua(t, b.corta - 0.06, b.corta + 0.1);
  const radial: Vec3 = [Math.sin(th), 0, Math.cos(th)], pc = add(add(raiz, radial, 0.004 + 0.09 * (1 - chega) + 0.1 * sai), [0, 0.004 * sai, 0]);
  const menta = bat(t, b.brilha, 16) * (1 - 0.5 * sai);
  const queda = sua(t, b.cai - 0.1, b.cai + 0.55);
  // o creme: a gota cai de cima até a dobra (pousa em 21,40), espalha e hidrata
  const pousa = 21.4, cai = sua(t, b.texto + 0.04, pousa), creme = 0.12 * sua(t, pousa - 0.05, pousa + 0.1) + 0.88 * sua(t, b.espalha, b.espalha + 0.42);
  const pDobra = dedoMundo(naPele(0, Y_BASE - 0.32 * R, 0.4 * R), [0, 0, 0], ROT9, 1), pGota = add(pDobra, [0, 0.003 + 0.05 * (1 - cai), 0.004 * (1 - cai)]);
  const mentaD = bat(t, b.hidrata, 16), gotaV = cai > 0 && creme < 0.1;
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, -0.03, 0]} area={0.15}>
      <Bokeh c={[0, -0.03, 0]} fase={f} esc={0.013} />
      <DedoVidro p={[0, 0, 0]} rot={ROT9} comp={6} e={{ pel, queda, creme, menta: mentaD }} k="s09" />
      <Cortador p={pc} rot={[0, th - PI / 2, 0.08]} abre={(1 - fecha) * (1 - 0.6 * sai) + 0.25 * (1 - chega)} s={0.5} material={prataM(menta)} />
      {menta > 0.01 ? <Halo3D p={add(pc, radial, 0.02)} r={0.02} cor={CM.menta} a={0.4 * menta} k="s09c" /> : null}
      {gotaV ? <mesh geometry={G("pCreG", () => new THREE.SphereGeometry(1, 28, 18))} position={pGota} scale={[0.0032, 0.0042, 0.0032]} material={mat("pCreGM", () => new THREE.MeshPhysicalMaterial({ color: CM.creme, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.92, emissive: new THREE.Color(CM.menta), emissiveIntensity: 0.25 }))} /> : null}
      <AnelImpacto p={add(raiz, radial, 0.003)} n={radial} k={c01((t - b.corta) / 0.6)} R={0.011} kk="s09a" cor={CM.menta} />
      <AnelImpacto p={add(pDobra, [0, 0.002, 0.002])} n={[0, 0.5, 1]} k={c01((t - b.hidrata) / 0.7)} R={0.018} kk="s09b" cor={CM.menta} />
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.texto, "CORTA LIMPO", "menta"], [b.hidrata, "HIDRATA", "menta"]]} mostra={txt} />
  </AbsoluteFill>);
};
export { CC, RAIZ, uDireita };
