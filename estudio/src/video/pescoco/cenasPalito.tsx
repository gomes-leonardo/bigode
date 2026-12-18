// Cenas com o Palito do Short "estalar o pescoço": S01 (o gancho: close, as duas mãos na cabeça — uma no queixo e outra
// na lateral —, a cabeça girando para um lado, careta de esforço que vira alívio, as linhas de impacto manteiga saltando
// do pescoço), S07 (inteiro, vira a cabeça devagar sem as mãos; o estalinho leve menta, o recorte 3D da articulação com
// a bolha pequena e o check menta; T6 = órbita de 35°), S08 (inteiro: dor no pescoço com ondas coral, tontura com
// estrelinhas, a faixa da visão falhando, pede ajuda, a cruz médica menta; T7 = dolly lateral), S09 (da cintura para
// cima atrás da mesa: estica o pescoço duro, leva as mãos à cabeça e começa a girar; T8 = dolly para frente) e S10
// (T9 = push-in até o close do quadro 0: o quadro 1499 É o quadro 0).
// O Palito é 2D (billboard: a cabeça presa a um ponto 3D); linhas de impacto, recorte, check, ondas, estrelinhas, faixa,
// cruz e mesa são 3D.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { lente, quatCam } from "../../kit/banho/base";
import { AnelImpacto } from "../../kit/pele/bolha";
import { POSE, mixExpr, type ExprPalito } from "../../kit/Palito";
import { Articulacao, CP, Check, CruzMedica, Estrelinhas, FaixaVisao, LinhasImpacto, Mesa, OndasDor } from "../../kit/pescoco/base";
import { AJUDA, ALIVIO, CAB, CALMO, CAM_CLOSE, DOR, DURO, DW, ESFORCO, SOPRA, TONTO, VISAO, CenaPalito, Vinheta, Y_CLOSE, camMirada, mundoTela, type Cabeca, type Pal } from "./cena";
import { Rotulo, RotuloSeq, bat, golpe, graus, mola, sua, useP } from "./comum";
import { B, DURACAO, FPS, LEMBRE_SAI, QI, TRANS, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
const _X = new THREE.Vector3(1, 0, 0);
/** entrada de plano (1 no corte → 0 com mola 0,8) */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** passos de câmera nas batidas (~2% mais perto por batida, rampa de 18 quadros) */
const passos = (t: number, ts: number[], a = 0.02) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);
/** ponto (u, v) em D relativo ao centro da cabeça, girado com a inclinação `ang` (graus) */
const rotRel = (ang: number, u: number, v: number): [number, number] => { const a = graus(ang), c = Math.cos(a), s = Math.sin(a); return [u * c - v * s, u * s + v * c]; };
const qBill = (h: Cabeca, inclX = 0) => quatCam(h.cam).multiply(new THREE.Quaternion().setFromAxisAngle(_X, inclX));
const mundoRel = (h: Cabeca, u: number, v: number, dz = 0): Vec3 => mundoTela(h, h.x + u * h.D, h.y + v * h.D, dz);

// ---------- câmeras do mundo do Palito ----------
/** câmera mirada na cabeça `cab` para a cabeça ter D px e cair em (X, Y) */
export const camPal = (cab: Vec3, D: number, yaw: number, el: number, mm: number, X: number, Y: number): Cam => camMirada(cab, (960 * DW) / (Math.tan((lente(mm) * PI) / 360) * D), graus(yaw), graus(el), mm, X, Y);
/** o Palito inteiro (S07, S08): cabeça ~252 px em y 815 (topo do tufo ≥ 620, pés ≤ 1340: legenda em 1380–1490) */
export const D_L = 252, Y_L = 815;
/** a mesa (esconde o Palito abaixo da cintura): tampo na altura do quadril */
export const MESA = { p: [0, 0, 0.36] as Vec3, w: 1.7, d: 0.5, h: 0.42 };
const MesaFrente: React.FC = () => <Mesa p={MESA.p} w={MESA.w} d={MESA.d} h={MESA.h} />;

// =====================================================================================================================
// O ESTADO DO GANCHO (S01 e S10) em função de t01 (s desde o quadro 0). A S10 chama a mesma função com
// t01 = (f − 1499)/60: o quadro 1499 dá EXATAMENTE o quadro 0. Efeitos periódicos: 30 quadros (divide 1500).
// =====================================================================================================================
const T01 = TS(2);
const FIM01 = (DURACAO - 1) / FPS;
const em10 = (t: number) => t - FIM01;
/** lateral e queixo (em D, antes de girar com a cabeça) */
const MAO_LAT: [number, number] = [-0.5, -0.02], MAO_QUE: [number, number] = [0.04, 0.44];
export const zoomGancho = (t01: number) => 1 + 0.05 * sua(t01, 0, T01);
export const estadoGancho = (t01: number) => {
  const b = B.s01, s = B.s10;
  const aperta = sua(t01, em10(s.aperta) - 0.04, em10(s.aperta) + 0.2), giraA = sua(t01, em10(s.gira) - 0.04, em10(s.gira) + 0.32), gira2 = bat(t01, b.gira, 16);
  const volta = sua(t01, b.volta, b.volta + 0.42), solta = bat(t01, b.solta, 16), regrip = bat(t01, b.maos, 12);
  // expressão: duro → esforço (gira) → alívio (0,80) → soltando o ar (1,60) → calmo (2,00)
  let expr: ExprPalito = mixExpr(DURO, ESFORCO, giraA);
  expr = mixExpr(expr, ALIVIO, bat(t01, b.alivio, 16));
  expr = mixExpr(expr, SOPRA, solta * (1 - bat(t01, b.volta - 0.05, 16)));
  expr = mixExpr(expr, CALMO, bat(t01, b.volta, 16));
  const cab = -(4 + 10 * giraA + 6 * gira2) * (1 - volta) - 2 * volta;
  expr = { ...expr, perf: -(0.08 + 0.2 * giraA + 0.14 * gira2) * (1 - volta) };
  // as mãos: apertam (S10), afrouxam ao soltar o ar (1,60) e voltam a segurar (2,35)
  const ap = c01(0.5 * aperta + 0.5 * giraA + 0.6 * gira2) * (1 - 0.6 * bat(t01, b.alivio, 16)), fr = solta * (1 - regrip);
  const lat = rotRel(cab, MAO_LAT[0] + 0.035 * ap - 0.09 * fr, MAO_LAT[1] + 0.07 * fr);
  const que = rotRel(cab, MAO_QUE[0] - 0.02 * ap + 0.08 * fr, MAO_QUE[1] + 0.02 * ap + 0.1 * fr);
  // as linhas de impacto: saltam no estalo da S10 (24,33 s) e no quadro 0 dão o "pop" do estalo; abrem e somem em 1,20
  const sai = mola(t01, em10(s.estalo), 0.34, 0.7), pop = Math.exp(-((t01 / 0.11) ** 2)), vib = 0.05 * Math.sin((2 * PI * t01) / 0.5);
  const abre = sua(t01, b.abre, b.abre + 0.5);
  const linhas = { op: c01(sai * 1.4) * (1 - abre), r0: 0.12 + 0.12 * abre + 0.02 * pop, L: (0.2 + 0.06 * pop + 0.6 * vib) * c01(sai) * (1 + 0.25 * abre), giro: 6 * abre };
  return { t: t01, fase: t01 * FPS, expr, cab, lat, que, linhas, desce: 0.03 * solta * (1 - regrip), aperta: ap };
};
export type Gancho = ReturnType<typeof estadoGancho>;
/** o ponto do pescoço (lado direito, logo abaixo da cabeça) de onde saltam as linhas — em D, relativo à cabeça */
const PESC: [number, number] = [0.2, 0.64];
const CenaGancho: React.FC<{ cam: Cam; g: Gancho; cab: Vec3; f: number; maosAlvo?: (h: Cabeca) => { E: [number, number]; D: [number, number] } }> = ({ cam, g, cab, maosAlvo }) => {
  const pal: Pal = { cab: [cab[0], cab[1] - g.desce, cab[2]], expr: g.expr, pose: { ...POSE.emPe, cab: g.cab }, punho: "ED", cotE: 1, cotD: 1, atras: "E", semente: 0.2 };
  return (<CenaPalito cam={cam} t={g.t} fase={g.fase} pal={pal} alvo={CAB} palFn={(h) => { const m = maosAlvo?.(h); return { ...pal, alvoE: m?.E ?? g.lat, alvoD: m?.D ?? g.que }; }}
    frente={(h) => { const L = g.linhas, q = qBill(h), D = DW;
      return <>
        <MesaFrente />
        <LinhasImpacto p={mundoRel(h, PESC[0], PESC[1], 0.08)} q={q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), graus(g.linhas.giro)))} angs={[-28, 2, 32]} r0={L.r0 * D} L={L.L * D} esp={0.044 * D} op={L.op} k="gan" />
      </>; }} />);
};
export const S01: React.FC = () => {
  const { f, t } = useP(1), g = estadoGancho(t);
  return (<AbsoluteFill style={{ transform: `scale(${zoomGancho(t)})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaGancho cam={CAM_CLOSE} g={g} cab={CAB} f={f} />
    <Vinheta />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — com cuidado, sem forçar: o Palito inteiro vira a cabeça DEVAGAR, só com o pescoço, sem as mãos; o estalinho
// leve (linha menta pequena); ao lado, o recorte 3D translúcido da articulação (as superfícies se separam de leve e a
// bolha surge pequena) e o check menta. T6 = órbita de 35° (12° de deriva lenta desde o corte + 23° na janela).
// =====================================================================================================================
export const cab07 = (t: number): Vec3 => [CAB[0] - 0.3 * (1 - mola(t, B.s07.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam07 = (f: number): Cam => {
  const t = f / FPS, b = B.s07, en = entra(f, 7, b.entra), yaw = -20 + 12 * sstF(f, QI(7), TRANS.T6.a) + 23 * kTrans("T6", f);
  return camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.vira, b.estalinho])), yaw, 9, 20, 390, Y_L);
};
const LUPA7 = { u: 1.55, v: 0.05, r: 0.62 };
export const S07: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f);
  const vira = sua(t, b.vira, b.estalinho + 0.1);
  const expr = mixExpr(CALMO, ALIVIO, sua(t, b.estalinho, b.estalinho + 0.25));
  const pal: Pal = { cab: cab07(t), expr: { ...expr, perf: -0.55 * vira }, pose: { ...POSE.emPe, cab: -9 * vira + 2 * golpe(t, b.estalinho, 0.06, 0.3) } };
  const kl = mola(t, b.entra + 0.25, 0.55), sep = 0.35 * sua(t, b.estalinho, b.estalinho + 0.15), bol = 0.55 * bat(t, b.check, 16), chk = bat(t, b.check + 0.04, 20);
  const lupa = (h: Cabeca) => [h.x + LUPA7.u * h.D, h.y + LUPA7.v * h.D] as [number, number];
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} alvo={CAB}
      meio={(h) => { const [lx, ly] = lupa(h), r = LUPA7.r * h.D * kl; if (kl < 0.01) return null;
        const px = h.x + 0.08 * h.D, py = h.y + 0.6 * h.D;
        return <g opacity={c01(kl * 1.4)}>
          <defs><radialGradient id="pLupa7"><stop offset="0" stopColor="#0E1630" stopOpacity={0.94} /><stop offset={1 - 16 / Math.max(17, r)} stopColor="#0E1630" stopOpacity={0.9} /><stop offset="1" stopColor="#0E1630" stopOpacity={0} /></radialGradient></defs>
          <path d={`M ${px + 0.06 * h.D} ${py} Q ${(px + lx - r) / 2} ${py + 0.1 * h.D} ${lx - r * 0.97} ${ly + 0.2 * r}`} fill="none" stroke="#C8D4F0" strokeWidth={4} strokeDasharray="10 12" strokeLinecap="round" opacity={0.7} />
          <circle cx={lx} cy={ly} r={r + 12} fill="url(#pLupa7)" />
          <circle cx={lx} cy={ly} r={r * 0.97} fill="none" stroke="#C8D4F0" strokeWidth={5} opacity={0.8} />
        </g>; }}
      frente={(h) => { const [lx, ly] = lupa(h), q = qBill(h, graus(18)), pc = mundoTela(h, lx, ly, 0), D = DW;
        return <>
          {kl > 0.01 ? <Articulacao p={pc} q={q} s={0.42 * D * kl} e={{ sep, bolha: bol, brilho: 0.6, pulso: golpe(t, b.check, 0.1, 0.5), t }} k="s07" /> : null}
          <Check p={mundoTela(h, lx + 0.5 * h.D, ly - 0.5 * h.D, 0.05)} q={qBill(h)} s={0.2 * D} k={chk} kk="s07" />
          <LinhasImpacto p={mundoRel(h, 0.09, 0.6, 0.05)} q={qBill(h)} angs={[-14, 22]} r0={0.1 * D} L={0.2 * D * bat(t, b.estalinho, 10)} esp={0.05 * D} op={golpe(t, b.estalinho, 0.1, 0.55)} k="s07" cor={CP.menta} />
          <AnelImpacto p={pc} n={[0, 0, 1].map((x) => x) as Vec3} k={c01((t - b.check) / 0.6)} R={0.55 * D} kk="s07a" cor={CP.menta} />
        </>; }} />
    <Vinheta />
    <Rotulo t={t} em={b.estalinho} texto="SEM FORÇAR" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — dor, tontura, visão falhando: mão no pescoço com careta de dor e ondas coral; o corpo balança e três estrelinhas
// giram em volta da cabeça; a faixa cinza-azulada passa na frente dos olhos; ele levanta a mão pedindo ajuda e a cruz
// médica menta aparece ao lado. T7 = dolly lateral acompanhando o Palito.
// =====================================================================================================================
export const cab08 = (t: number): Vec3 => { const b = B.s08, bal = 0.045 * Math.sin((2 * PI * (t - b.tonto)) / 0.9) * sua(t, b.tonto, b.tonto + 0.2) * (1 - sua(t, b.ajuda, b.ajuda + 0.4)); return [CAB[0] - 0.3 * (1 - mola(t, b.entra - 0.05, 0.6)) + bal, CAB[1], CAB[2]]; };
export const cam08 = (f: number): Cam => {
  const t = f / FPS, b = B.s08, en = entra(f, 8, b.entra), k = kTrans("T7", f), pre = sstF(f, QI(8), TRANS.T7.a);
  return camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.dor, b.tonto])), -12 + 2 * pre + 14 * k, 8, 28, mix(mix(400, 390, pre), 330, k), Y_L);
};
export const S08: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  const dor = sua(t, b.dor - 0.1, b.dor + 0.12), tonto = sua(t, b.tonto - 0.05, b.tonto + 0.15), visao = sua(t, b.visao - 0.05, b.visao + 0.15), ajuda = sua(t, b.ajuda - 0.05, b.ajuda + 0.3);
  let expr = mixExpr(CALMO, DOR, dor); expr = mixExpr(expr, TONTO, tonto); expr = mixExpr(expr, VISAO, visao); expr = mixExpr(expr, AJUDA, ajuda);
  const balG = 7 * Math.sin((2 * PI * (t - b.tonto)) / 0.9) * tonto * (1 - ajuda);
  const pal: Pal = { cab: cab08(t), expr, pose: { ...POSE.emPe, cab: balG + 4 * dor * (1 - tonto) }, forma: { D: "palma", E: "palma" } };
  const maoD = (h: Cabeca): [number, number] => mix2([0.3, 1.2], [0.16, 0.6], dor * (1 - 0.0 * ajuda));
  const maoE = (h: Cabeca): [number, number] => mix2([-0.3, 1.2], [-0.62, -0.62], ajuda);
  const ondOp = dor * (1 - 0.6 * sua(t, b.cruz, b.cruz + 0.4)), estOp = tonto * (1 - sua(t, b.cruz, b.cruz + 0.4));
  // a faixa: cruza da esquerda para a direita na frente dos olhos (0,7 s), com borda macia
  const fx = sua(t, b.visao, b.visao + 0.75), fxOp = Math.sin(PI * fx) ** 0.6 * (t > b.visao ? 1 : 0) * 0.85;
  const cruz = mola(t, b.cruz - 0.04, 0.5, 0.8);
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} alvo={CAB} palFn={(h) => ({ ...pal, alvoD: maoD(h), alvoE: ajuda > 0.001 ? maoE(h) : undefined })}
      frente={(h) => { const q = qBill(h), D = DW;
        return <>
          <OndasDor p={mundoRel(h, 0.05, 0.62, 0.05)} q={q} R={0.5 * D} fases={[0, 1, 2].map((i) => (((t - b.dor) * 1.5 + i / 3) % 1 + 1) % 1)} op={ondOp} k="s08" />
          <Estrelinhas c={mundoRel(h, 0, -0.55, 0)} q={qBill(h, graus(-12))} R={0.55 * D} s={0.07 * D} giro={2 * PI * 0.8 * (t - b.tonto)} op={estOp} k="s08" />
          <FaixaVisao p={mundoTela(h, h.x + mix(-1.7, 1.7, fx) * h.D, h.y - 0.03 * h.D, 0.12)} q={q} w={1.5 * D} h={0.32 * D} op={fxOp} k="s08" />
          <CruzMedica p={mundoRel(h, 1.55, 0.2, 0.0)} q={q} s={0.42 * D} k={cruz} kk="s08" giro={0.35 * Math.sin((2 * PI * (t - b.cruz)) / 1.5)} />
          <AnelImpacto p={mundoRel(h, 1.55, 0.2, 0.0)} n={[0, 0, 1]} k={c01((t - b.cruz) / 0.6)} R={0.6 * D} kk="s08c" cor={CP.menta} />
          <AnelImpacto p={mundoRel(h, -0.62, -0.62, 0.0)} n={[0, 0, 1]} k={c01((t - b.ajuda - 0.2) / 0.6)} R={0.3 * D} kk="s08a" cor={CP.menta} />
        </>; }} />
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.dor, "DOR", "coral"], [b.tonto, "TONTURA", "coral"], [b.visao, "VISÃO FALHANDO", "coral"], [b.cruz, "PROCURE UM MÉDICO", "menta"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — o pescoço pedindo um estalo: o Palito da cintura para cima, atrás da mesa (a mesa esconde o resto), estica o
// pescoço duro, leva as duas mãos à cabeça (uma no queixo, outra na lateral) e começa a girar. T8 = dolly para frente.
// =====================================================================================================================
export const cab09 = (t: number): Vec3 => [CAB[0] - 0.3 * (1 - mola(t, B.s09.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam09 = (f: number): Cam => {
  const t = f / FPS, b = B.s09, en = entra(f, 9, b.entra), k = kTrans("T8", f), pre = sstF(f, QI(9), TRANS.T8.a);
  return camPal(CAB, mix(mix(300, 318, pre), 362, k) * (1 - 0.07 * en) * (1 + passos(t, [b.estica, b.maos])), 6 - 2 * pre, 8, 35, 540, mix(800, 790, k));
};
const REPOUSO_E: [number, number] = [-0.32, 1.22], REPOUSO_D: [number, number] = [0.32, 1.22];
export const S09: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f);
  const est = sua(t, b.estica - 0.04, b.estica + 0.3), gira = sua(t, b.gira - 0.04, b.gira + 0.3), sobe = sua(t, b.maos - 0.06, b.maos + 0.34);
  const cab = 12 * est * (1 - gira) - 4 * gira;
  let expr = mixExpr(CALMO, DURO, est); expr = { ...expr, perf: 0.18 * est * (1 - gira) - 0.08 * gira };
  const pal: Pal = { cab: cab09(t), expr, pose: { ...POSE.emPe, cab }, punho: "ED", cotE: 1, cotD: 1, atras: "E", semente: 0.7 };
  const ap = 0.5 * golpe(t, b.gira, 0.12, 0.6);
  const lat = rotRel(cab, MAO_LAT[0] + 0.03 * ap, MAO_LAT[1]), que = rotRel(cab, MAO_QUE[0], MAO_QUE[1] + 0.02 * ap);
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} alvo={CAB} palFn={() => ({ ...pal, alvoE: mix2(REPOUSO_E, lat, sobe), alvoD: mix2(REPOUSO_D, que, sobe) })}
      frente={(h) => (<>
        <MesaFrente />
      </>)} />
    <Vinheta />
    <Rotulo t={t} em={b.maos} texto="LEMBRE:" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — volta ao estalo do quadro 0: T9 = push-in até o close do quadro 0; as mãos apertam, a cabeça gira (careta de
// esforço), o estalo com as linhas de impacto; o gancho volta cheio. Tudo = estadoGancho(f − 1499): o 1499 É o quadro 0.
// =====================================================================================================================
export const CAM_MEIO10 = camPal(CAB, 360, -8, 9, 35, 540, 800);
export const cam10 = (f: number): Cam => {
  const k = kTrans("T9", f), t = f / FPS, en = 1 - mola(t - TS(10), 0, 0.5);
  if (k >= 1) return CAM_CLOSE;
  const a = camPal(CAB, 360 * (1 - 0.05 * en), -8, 9, 35, 540, 800), c = CAM_CLOSE;
  return { pos: lerp3(a.pos, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
export const S10: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(10), cam = cam10(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  return (<AbsoluteFill style={{ transform: `scale(${zoomGancho(t01)})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaGancho cam={cam} g={g} cab={CAB} f={f} />
    <Vinheta />
    <Rotulo t={t} em={B.s09.maos} texto="LEMBRE:" tom="menta" ate={LEMBRE_SAI} mostra={txt} />
  </AbsoluteFill>);
};
export { CAM_CLOSE };
