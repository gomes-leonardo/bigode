// Cenas 3D sem o Palito do Short "unha do pé (unha encravada)": S02 (o dedão visto de cima: o cortador corta os dois
// cantos da unha em curva e depois corta a unha bem curta; contorno coral fino nos cantos e na borda curta; T1 = órbita
// de 35° de cima para a frente), S03 (o dedão em corte transversal: a pele das laterais dobra por cima da unha curta,
// setas coral; T2 = dolly lateral), S04 (o close da lateral em corte: o canto pontudo cresce escondido sob a pele dobrada
// e fura a carne como uma lâmina; marquinha coral e linhas de impacto coral; T3 = push-in; zoom-punch no corte), S05 (a
// lateral incha, fica vermelha (véu coral) e sai uma gotinha de pus amarelo-claro; T4 = órbita de 40°), S07 (o jeito
// certo: o cortador corta reto de um lado ao outro; a linha menta reta; T6 = dolly de cima descendo) e S08 (os cantos
// quadrados livres passando um pouco da pele; setas menta e check; T7 = órbita de 30° da frente para o lado).
// MUNDO (1 unidade = 1 cm, ESCALA_CM): o dedão no centro, a ponta para +z, a unha para +y. Câmeras = funções do quadro.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { quatCam } from "../../kit/banho/base";
import { AnelImpacto } from "../../kit/pele/bolha";
import { Check, LinhasImpacto, Veu } from "../../kit/pescoco/base";
import { CPe, CantoPontudo, Contorno, Cortador, Dedao, ESCALA_CM, GotaPus, Marquinha, Pedacinho, Seta3D, TiraUnha, UNHA, cantoUnha, dobraGeo, pontosBorda, yUnha, type DedaoEstado, type UnhaForma } from "../../kit/unha/pe";
import { Bokeh, CenaBo, Vinheta } from "./cena";
import { Rotulo, RotuloSeq, bat, camMM, golpe, graus, mola, sua, useP } from "./comum";
import { B, FPS, QI, TRANS, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: ESCALA_CM, 3: ESCALA_CM, 4: ESCALA_CM, 5: ESCALA_CM, 7: ESCALA_CM, 8: ESCALA_CM };
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
const passos = (t: number, ts: number[], a = 0.03) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
/** câmera numa esfera em volta de c (yaw 0 = em +z, de frente para a ponta do dedão; + gira para +x) */
const orb = (c: Vec3, r: number, yaw: number, el: number, mm = 35): Cam => camMM([c[0] + r * Math.sin(yaw) * Math.cos(el), c[1] + r * Math.sin(el), c[2] + r * Math.cos(yaw) * Math.cos(el)], c, mm);
/** o dedão entra subindo com mola 0,8 */
const subida = (t: number, em: number) => -2.2 * (1 - mola(t, em - 0.06, 0.6));
const RC1 = 0.55;
/** o cortador corta em `em`: chega (0,4 s antes), fecha (0,12 s), abre e sai (0,25–0,6 s depois) */
const corteEm = (t: number, em: number) => ({ chega: sua(t, em - 0.45, em - 0.12), fecha: sua(t, em - 0.12, em), sai: sua(t, em + 0.22, em + 0.6) });
const voo = (t: number, em: number, lado: number, z0: number) => { const u = Math.max(0, t - em), v = Math.min(u, 1.3); return { p: [lado * (0.8 + 1.3 * v), 1.0 + 1.5 * v - 2.4 * v * v, z0 + 0.8 * v] as Vec3, rot: [0.4 + 5 * v, lado * (1 + 2 * v), 1.2 * v] as Vec3, s: 1 - sua(t, em + 0.5, em + 1.1), vivo: t >= em }; };

// =====================================================================================================================
// S02 — cantos arredondados ou bem curtos (visto de cima → frente)
// =====================================================================================================================
const C02: Vec3 = [0.1, 0.55, 0.6];
export const cam02 = (f: number): Cam => {
  const t = f / FPS, b = B.s02, k = kTrans("T1", f), en = entra(f, 2, b.entra), pre = sstF(f, QI(2), TRANS.T1.a), pa = passos(t, [b.corta, b.outro, b.curta, b.texto2], 0.03);
  return orb([C02[0], C02[1] - 0.25 * k, C02[2] + 0.5 * k], mix(10.2 * (1 - 0.05 * pre), 8.4, k) * (1 + 0.07 * en) * (1 - pa), graus(mix(-6 + 4 * pre, 4, k)), graus(mix(72, 37, k)));
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const c1 = corteEm(t, b.corta), c2 = corteEm(t, b.outro), c3 = corteEm(t, b.curta);
  const curta = t >= b.curta, L = curta ? 1.25 : 1.9;
  const unha: UnhaForma = { L, rcD: t >= b.corta ? RC1 : 0.03, rcE: t >= b.outro ? RC1 : 0.03 };
  const e: DedaoEstado = { unha, brilho: 0.4 * golpe(t, b.entra, 0.15, 0.5) };
  // o cortador: canto direito (giro +0,6) → canto esquerdo (−0,6) → reto, mais para trás (corte curto)
  const pD = cantoUnha({ L: 1.9 }, 1), pE = cantoUnha({ L: 1.9 }, -1), pC: Vec3 = [0, yUnha(0, 1.25), 1.25];
  const m1 = sua(t, b.corta + 0.2, b.outro - 0.4), m2 = sua(t, b.outro + 0.2, b.curta - 0.45);
  let cp: Vec3 = lerp3([pD[0] + 1.6, pD[1] + 0.8, pD[2] + 1.6], [pD[0] - 0.08, pD[1] + 0.05, pD[2] - 0.1], c1.chega);
  cp = lerp3(cp, [pE[0] + 0.08, pE[1] + 0.05, pE[2] - 0.1], m1); cp = lerp3(cp, [pC[0], pC[1] + 0.03, pC[2]], m2); cp = lerp3(cp, [0, 2.2, 3.6], c3.sai);
  const giro = mix(mix(-2.5, 2.5, m1), PI, m2);
  const abre = c01(1 - c1.fecha + c1.sai - c2.fecha + sua(t, b.outro + 0.2, b.outro + 0.5) - c3.fecha);
  const v1 = voo(t, b.corta, 1, 1.7), v2 = voo(t, b.outro, -1, 1.7), cai = c01((t - b.curta) / 1.0);
  const contC = sua(t, b.outro + 0.05, b.outro + 0.35) * (1 - sua(t, b.curta - 0.15, b.curta)), contB = sua(t, b.texto2, b.texto2 + 0.3) * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30));
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.5, 0.5]} area={6}>
      <Bokeh c={[0, 0, -2]} fase={f} esc={1.6} />
      <group position={[0, subida(t, b.entra), 0]}>
        <Dedao e={e} k="s02" />
        <Contorno pts={pontosBorda(unha, 0.3, 1, 12)} cor={CPe.coral} op={contC} k="s02cd" />
        <Contorno pts={pontosBorda(unha, -1, -0.3, 12)} cor={CPe.coral} op={contC} k="s02ce" />
        <Contorno pts={pontosBorda(unha, -1, 1, 24)} cor={CPe.coral} op={contB} k="s02cb" />
        {curta ? <TiraUnha e={{ L: 1.9, rcD: RC1, rcE: RC1 }} z0={1.25} k="s02" p={[0, -1.8 * cai * cai, 0.5 * cai]} rot={[0.9 * cai, 0, 0.3 * cai]} op={1 - sua(t, b.curta + 0.5, b.curta + 0.9)} /> : null}
        {v1.vivo ? <Pedacinho p={v1.p} rot={v1.rot} s={v1.s} k="s02a" /> : null}
        {v2.vivo ? <Pedacinho p={v2.p} rot={v2.rot} s={v2.s} k="s02b" /> : null}
        <Cortador p={cp} rot={[0, giro, 0]} abre={abre} k="s02" s={0.7 * mola(t, b.corta - 0.55, 0.5) * (1 - sua(t, b.curta + 0.35, b.curta + 0.75)) + 0.0001} larg={0.95} brilho={golpe(t, b.curta, 0.1, 0.4)} />
        <AnelImpacto p={[pD[0], pD[1] + 0.05, pD[2]]} n={[0, 1, 0]} k={c01((t - b.corta) / 0.6)} R={0.55} kk="s02a" cor={CPe.mant} />
        <AnelImpacto p={[pE[0], pE[1] + 0.05, pE[2]]} n={[0, 1, 0]} k={c01((t - b.outro) / 0.6)} R={0.55} kk="s02b" cor={CPe.mant} />
        <AnelImpacto p={[0, yUnha(0, 1.25) + 0.05, 1.25]} n={[0, 1, 0]} k={c01((t - b.curta) / 0.6)} R={0.8} kk="s02c" cor={CPe.mant} />
      </group>
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.outro, "CANTOS ARREDONDADOS", "coral"], [b.texto2, "OU BEM CURTOS", "coral"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — corte transversal: a pele das laterais dobra por cima da unha curta e arredondada
// =====================================================================================================================
const Z_CORTE = 0.9;
const UNHA_CURTA: UnhaForma = { L: 1.25, rcD: RC1, rcE: RC1 };
export const cam03 = (f: number): Cam => {
  const t = f / FPS, b = B.s03, k = kTrans("T2", f), en = entra(f, 3, b.entra), pre = sstF(f, QI(3), TRANS.T2.a), pa = passos(t, [b.dobra, b.cobre, b.setas, b.outra], 0.025);
  return orb([mix(0, 0.85, k), 0.45, Z_CORTE], mix(6.4 * (1 - 0.04 * pre), 4.6, k) * (1 + 0.07 * en) * (1 - pa), graus(mix(-4 + 3 * pre, 14, k)), graus(mix(14, 18, k)));
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f);
  const dD = 0.4 * sua(t, b.dobra, b.dobra + 0.4) + 0.6 * sua(t, b.cobre - 0.2, b.cobre + 0.15), dE = sua(t, b.outra - 0.1, b.outra + 0.25);
  const e: DedaoEstado = { unha: UNHA_CURTA, corte: Z_CORTE, dobraD: dD, dobraE: dE, brilho: 0.35 * golpe(t, b.entra, 0.15, 0.5) };
  const seta = sua(t, b.setas, b.setas + 0.3), setaE = sua(t, b.outra, b.outra + 0.3), vai = 0.12 * Math.sin((2 * PI * f) / 30);
  const gD = dobraGeo(1, dD), gE = dobraGeo(-1, dE);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.4, Z_CORTE]} area={5}>
      <Bokeh c={[0, 0, -2]} fase={f} esc={1.5} />
      <group position={[0, subida(t, b.entra), 0]}>
        <Dedao e={e} k="s03" />
        <Seta3D a={[1.85 + vai, 1.25, Z_CORTE + 0.15]} b={[0.95 + vai, 1.12, Z_CORTE + 0.15]} cor={CPe.coral} op={seta} s={seta} k="s03d" />
        <Seta3D a={[-1.85 - vai, 1.25, Z_CORTE + 0.15]} b={[-0.95 - vai, 1.12, Z_CORTE + 0.15]} cor={CPe.coral} op={setaE} s={setaE} k="s03e" />
        <AnelImpacto p={[gD.x, gD.y, Z_CORTE + 0.05]} n={[0, 0, 1]} k={c01((t - b.cobre) / 0.6)} R={0.7} kk="s03a" cor={CPe.coral} />
        <AnelImpacto p={[gE.x, gE.y, Z_CORTE + 0.05]} n={[0, 0, 1]} k={c01((t - b.outra) / 0.6)} R={0.7} kk="s03b" cor={CPe.coral} />
      </group>
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.cobre} texto="PELE POR CIMA DA UNHA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — a ponta da unha cresce sob a pele dobrada e fura a carne como uma lâmina (close na lateral direita, em corte)
// =====================================================================================================================
/** a lâmina: do canto direito da unha (no plano de corte) para fora e para baixo, dentro da dobra */
const LAM_A: Vec3 = [UNHA.W - 0.08, yUnha(UNHA.W, Z_CORTE) - 0.04, Z_CORTE + 0.02];
const LAM_D: Vec3 = [1, -0.5, 0.06];
const lamL = (t: number) => { const b = B.s04; return 0.32 * sua(t, b.cresce, b.empurra) + 0.1 * sua(t, b.empurra, b.fura - 0.05) + 0.14 * bat(t, b.fura, 10) + 0.06 * sua(t, b.continua, b.continua + 0.5); };
const ptLam = (L: number): Vec3 => { const n = Math.hypot(...LAM_D); return [LAM_A[0] + (LAM_D[0] / n) * L, LAM_A[1] + (LAM_D[1] / n) * L, LAM_A[2] + (LAM_D[2] / n) * L]; };
export const cam04 = (f: number): Cam => {
  const t = f / FPS, b = B.s04, k = kTrans("T3", f), en = entra(f, 4, b.entra), pre = sstF(f, QI(4), TRANS.T3.a), pa = passos(t, [b.cresce, b.empurra], 0.02) + passos(t, [b.fura, b.marca, b.continua], 0.025);
  const alvo = ptLam(0.5);
  return orb(lerp3([0.7, 0.55, Z_CORTE], alvo, k), mix(5.4 * (1 - 0.04 * pre), 3.6, k) * (1 + 0.05 * en) * (1 - pa), graus(mix(16, 24, k)), graus(mix(18, 14, k)));
};
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f), L = lamL(t), ponta = ptLam(L);
  const empurra = sua(t, b.empurra, b.fura) * (1 - 0.4 * sua(t, b.fura, b.fura + 0.2));
  const unha: UnhaForma = { L: mix(1.25, 1.55, sua(t, b.cresce, b.continua + 0.5)), rcD: 0.2, rcE: RC1 };
  const e: DedaoEstado = { unha, corte: Z_CORTE, unhaLivre: true, dobraD: 1, dobraE: 1, inchaD: 0.12 * empurra + 0.06 * sua(t, b.fura, b.marca), brilho: 0.3 * golpe(t, b.cresce, 0.15, 0.5) };
  const fura = c01((t - b.fura) / 0.6), marca = sua(t, b.marca, b.marca + 0.25) * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30));
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0.8, 0.4, Z_CORTE]} area={4}>
      <Bokeh c={[0, 0, -2]} fase={f} esc={1.5} />
      <Dedao e={e} k="s04" />
      <CantoPontudo a={LAM_A} d={LAM_D} L={L} larg={0.13} k="s04" brilho={golpe(t, b.fura, 0.1, 0.5)} />
      <Marquinha p={[ponta[0], ponta[1], ponta[2] + 0.02]} r={0.09} op={marca} k="s04" />
      <LinhasImpacto p={[ponta[0], ponta[1], ponta[2] + 0.1]} q={quatCam(cam)} angs={[-20, 25, 70, -65]} r0={0.14} L={0.32 * c01(mola(t, b.fura, 0.3, 0.7))} esp={0.035} op={c01(mola(t, b.fura, 0.3, 0.7) * 1.3) * (1 - sua(t, b.fura + 0.45, b.fura + 0.8))} k="s04" cor={CPe.coral} />
      <AnelImpacto p={[ponta[0], ponta[1], ponta[2] + 0.05]} n={[0, 0, 1]} k={fura} R={0.55} kk="s04f" cor={CPe.coral} />
      <AnelImpacto p={[LAM_A[0], LAM_A[1], LAM_A[2] + 0.05]} n={[0, 0, 1]} k={c01((t - b.cresce) / 0.6)} R={0.5} kk="s04c" cor={CPe.marfimL} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.fura} texto="COMO UMA LÂMINA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — a pele incha, fica vermelha e pode sair pus (o dedão inteiro, 3/4 pela direita)
// =====================================================================================================================
const PUS: Vec3 = [1.08, 0.98, 1.42];
export const cam05 = (f: number): Cam => {
  const t = f / FPS, b = B.s05, k = kTrans("T4", f), en = entra(f, 5, b.entra), pre = sstF(f, QI(5), TRANS.T4.a), pa = passos(t, [b.incha, b.veu, b.pus, b.pulsa, b.cresce], 0.025);
  return orb([0.9, 0.6, 0.7], mix(6.0 * (1 - 0.04 * pre), 5.2, k) * (1 + 0.07 * en) * (1 - pa), graus(mix(28 + 4 * pre, 68, k)), graus(mix(36, 26, k)));
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f);
  const incha = sua(t, b.incha, b.incha + 0.45), verm = sua(t, b.veu - 0.05, b.veu + 0.4), pul = golpe(t, b.pulsa, 0.12, 0.45) + 0.4 * verm * (0.5 + 0.5 * Math.sin((2 * PI * f) / 30));
  const e: DedaoEstado = { unha: { L: 1.55, rcD: 0.2, rcE: RC1 }, dobraD: 1, dobraE: 0.6, inchaD: 0.12 + 0.8 * incha, vermD: verm, pulso: c01(pul), brilho: 0.3 * golpe(t, b.entra, 0.15, 0.5) };
  const pus = mola(t, b.pus, 0.45, 0.8) * (1 + 0.3 * sua(t, b.cresce, b.cresce + 0.3));
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0.8, 0.5, 0.6]} area={5}>
      <Bokeh c={[0, 0, -2]} fase={f} esc={1.6} />
      <group position={[0, subida(t, b.entra), 0]}>
        <Dedao e={e} k="s05" />
        <CantoPontudo a={[UNHA.W - 0.1, yUnha(UNHA.W, 1.2) - 0.05, 1.2]} d={[1, -0.45, 0.25]} L={0.55} larg={0.13} k="s05" />
        <Veu p={[1.15, 0.85, 0.9]} r={2.1 * (0.6 + 0.4 * verm)} a={0.42 * verm} k="s05" cor={CPe.coral} />
        <GotaPus p={PUS} dir={[0.35, 1, 0.45]} s={0.26 * pus} k="s05" brilho={golpe(t, b.cresce, 0.12, 0.5)} />
        <AnelImpacto p={[1.25, 0.95, 0.8]} n={[1, 0.4, 0.2]} k={c01((t - b.incha) / 0.6)} R={1.0} kk="s05i" cor={CPe.coral} />
        <AnelImpacto p={PUS} n={[0.35, 1, 0.45]} k={c01((t - b.pus) / 0.6)} R={0.55} kk="s05p" cor={CPe.pus} />
      </group>
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.incha, "INCHA", "coral"], [b.veu, "VERMELHA", "coral"], [b.pus, "PODE SAIR PUS", "coral"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — o jeito certo: cortar reto, sem arredondar (visto de cima; T6 = dolly de cima descendo até a borda reta)
// =====================================================================================================================
const L_LONGA = 2.25, L_RETA = 1.95;
export const cam07 = (f: number): Cam => {
  const t = f / FPS, b = B.s07, k = kTrans("T6", f), en = entra(f, 7, b.entra), pre = sstF(f, QI(7), TRANS.T6.a), pa = passos(t, [b.encosta], 0.03) + passos(t, [b.corta, b.linha, b.cantos, b.brilha], 0.025);
  return orb([0, mix(0.6, 0.75, k), mix(0.7, 1.7, k)], mix(8.6 * (1 - 0.05 * pre), 5.6, k) * (1 + 0.07 * en) * (1 - pa), graus(mix(4 - 3 * pre, 0, k)), graus(mix(70, 30, k)));
};
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f), c = corteEm(t, b.corta);
  const cortou = t >= b.corta, unha: UnhaForma = { L: cortou ? L_RETA : L_LONGA, rcD: 0.03, rcE: 0.03 };
  const e: DedaoEstado = { unha, brilho: 0.25 * golpe(t, b.entra, 0.15, 0.5) + 0.6 * golpe(t, b.brilha, 0.15, 0.5) + 0.2 * sua(t, b.brilha, b.brilha + 0.2) };
  const chega = sua(t, b.encosta - 0.4, b.encosta), cp: Vec3 = lerp3([0, 2.6, 4.4], [0, yUnha(0, L_RETA) + 0.03, L_RETA], chega), sai = sua(t, b.corta + 0.25, b.corta + 0.7);
  const abre = c01(1 - 0.35 * sua(t, b.encosta, b.encosta + 0.2) - 0.65 * c.fecha + sai);
  const cai = c01((t - b.corta) / 1.0), linha = sua(t, b.linha, b.linha + 0.3), cantos = sua(t, b.cantos, b.cantos + 0.3) * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30));
  const kD = cantoUnha(unha, 1), kE = cantoUnha(unha, -1);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.6, 1]} area={6}>
      <Bokeh c={[0, 0, -2]} fase={f} esc={1.6} />
      <group position={[0, subida(t, b.entra), 0]}>
        <Dedao e={e} k="s07" />
        {cortou ? <TiraUnha e={{ L: L_LONGA, rcD: 0.03, rcE: 0.03 }} z0={L_RETA} k="s07" p={[0, -1.8 * cai * cai, 0.6 * cai]} rot={[0.9 * cai, 0, -0.2 * cai]} op={1 - sua(t, b.corta + 0.5, b.corta + 0.9)} /> : null}
        <Cortador p={lerp3(cp, [0, 2.8, 4.6], sai)} rot={[0, 0, 0]} abre={abre} k="s07" s={0.65 * (mola(t, b.encosta - 0.55, 0.5) * (1 - sua(t, b.corta + 0.45, b.corta + 0.85))) + 0.0001} larg={0.95} brilho={golpe(t, b.corta, 0.1, 0.4)} />
        <Contorno pts={pontosBorda(unha, -1, 1, 20, 0.035)} r={0.035} cor={CPe.menta} op={linha} k="s07l" brilho={1.5} />
        <Seta3D a={[kD[0] + 1.0, kD[1] + 0.25, kD[2] + 0.55]} b={[kD[0] + 0.15, kD[1] + 0.05, kD[2] + 0.06]} cor={CPe.menta} op={cantos} s={cantos} k="s07d" r={0.05} />
        <Seta3D a={[kE[0] - 1.0, kE[1] + 0.25, kE[2] + 0.55]} b={[kE[0] - 0.15, kE[1] + 0.05, kE[2] + 0.06]} cor={CPe.menta} op={cantos} s={cantos} k="s07e" r={0.05} />
        <AnelImpacto p={[0, yUnha(0, L_RETA) + 0.05, L_RETA]} n={[0, 1, 0]} k={c01((t - b.corta) / 0.6)} R={1.4} kk="s07c" cor={CPe.menta} />
        <AnelImpacto p={[0, yUnha(0, 0.8) + 0.08, 0.8]} n={[0, 1, 0]} k={c01((t - b.brilha) / 0.6)} R={1.2} kk="s07b" cor={CPe.menta} />
      </group>
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.linha, "CORTE RETO", "menta"], [b.cantos, "SEM ARREDONDAR", "menta"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — os cantos livres, passando um pouco da pele (de frente; T7 = órbita de 30° da frente para o lado)
// =====================================================================================================================
export const cam08 = (f: number): Cam => {
  const t = f / FPS, b = B.s08, k = kTrans("T7", f), en = entra(f, 8, b.entra), pre = sstF(f, QI(8), TRANS.T7.a), pa = passos(t, [b.livres, b.setas, b.check, b.tranquila], 0.025);
  return orb([0.15 * k, 0.7, 1.3], mix(6.4, 5.6, k) * (1 + 0.07 * en) * (1 - pa), graus(mix(-4 + 4 * pre, 30, k)), graus(mix(30, 24, k)));
};
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  const unha: UnhaForma = { L: L_RETA, rcD: 0.03, rcE: 0.03 };
  const livres = golpe(t, b.livres, 0.12, 0.5), tranq = golpe(t, b.tranquila, 0.15, 0.5);
  const e: DedaoEstado = { unha, brilho: 0.3 * golpe(t, b.entra, 0.15, 0.5) + 0.6 * livres, dobraD: 0, dobraE: 0 };
  const setas = sua(t, b.setas, b.setas + 0.3), vai = 0.1 * Math.sin((2 * PI * f) / 30), chk = bat(t, b.check, 20), kD = cantoUnha(unha, 1), kE = cantoUnha(unha, -1);
  const cont = sua(t, b.livres, b.livres + 0.3);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.6, 1.2]} area={6}>
      <Bokeh c={[0, 0, -2]} fase={f} esc={1.6} />
      <group position={[0, subida(t, b.entra), 0]}>
        <Dedao e={e} k="s08" />
        <Contorno pts={pontosBorda(unha, -1, 1, 20, 0.035)} r={0.03} cor={CPe.menta} op={0.75 * cont} k="s08l" />
        <Seta3D a={[kD[0] + 0.9 + vai, kD[1] + 0.75, kD[2] + 0.35]} b={[kD[0] + 0.1, kD[1] + 0.1, kD[2] + 0.05]} cor={CPe.menta} op={setas} s={setas} k="s08d" r={0.055} />
        <Seta3D a={[kE[0] - 0.9 - vai, kE[1] + 0.75, kE[2] + 0.35]} b={[kE[0] - 0.1, kE[1] + 0.1, kE[2] + 0.05]} cor={CPe.menta} op={setas} s={setas} k="s08e" r={0.055} />
        <Check p={[0, 2.35, 1.2]} q={quatCam(cam)} s={0.62} k={chk} kk="s08" />
        <AnelImpacto p={[kD[0], kD[1] + 0.05, kD[2]]} n={[0, 1, 0]} k={c01((t - b.livres) / 0.6)} R={0.7} kk="s08a" cor={CPe.menta} />
        <AnelImpacto p={[kE[0], kE[1] + 0.05, kE[2]]} n={[0, 1, 0]} k={c01((t - b.livres - 0.05) / 0.6)} R={0.7} kk="s08b" cor={CPe.menta} />
        <AnelImpacto p={[0, 2.35, 1.2]} n={[0, 0.3, 1]} k={c01((t - b.check) / 0.6)} R={1.2} kk="s08k" cor={CPe.menta} />
        <AnelImpacto p={[1.0, 0.75, 0.7]} n={[1, 0.3, 0]} k={c01((t - b.tranquila) / 0.6)} R={0.8} kk="s08t" cor={CPe.pessegoL} />
        <AnelImpacto p={[-1.0, 0.75, 0.7]} n={[-1, 0.3, 0]} k={c01((t - b.tranquila) / 0.6)} R={0.8} kk="s08u" cor={CPe.pessegoL} />
      </group>
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.livres} texto="CANTOS LIVRES" tom="menta" mostra={txt} />
    {tranq < 0 ? null : null}
  </AbsoluteFill>);
};
void THREE; void Pedacinho;
