// Cenas com o Palito do Short "úvula": S01 (o gancho: close, boca bem aberta, olhos arregalados, a lanterna de vidro
// iluminando a garganta, a úvula rosa balançando) e S11 (vista de DENTRO do espelho: o Palito inteiro entra, inclina a
// cabeça, abre a boca, a lanterna sobe e acende; T10 = push-in atravessando o espelho até o close do quadro 0: o quadro
// 1619 É o quadro 0).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { m3, mix, quatCam } from "../../kit/banho/base";
import { POSE, mixExpr, mixPose } from "../../kit/Palito";
import { ARREG, ARREG2, CAB, CAM_CLOSE, CAM_LARGA, CURIOSO, CenaPalito, Vinheta, Y_CLOSE, type EstPal } from "./cena";
import { Rotulo, bat, golpe, mola, sst, sua, useP } from "./comum";
import { B, DURACAO, FPS, QI, TRANS, TS, kTrans } from "./tempo";
import { trem } from "./cenas3d";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
/** a lanterna no gancho: punho embaixo à direita do queixo, apontando para a boca */
const PUNHO_G: [number, number] = [0.4, 0.66], ANG_G = -138;
// =====================================================================================================================
// O ESTADO DO GANCHO (S01) em função de t01 (s desde o quadro 0). A S11 chama a mesma função no fim com
// t01 = (f − 1619)/60: o quadro 1619 dá EXATAMENTE o quadro 0.
// =====================================================================================================================
export type Gancho = { e: Omit<EstPal, "cam">; zoom: number };
export const estadoGancho = (t01: number): Gancho => {
  const b = B.s01, fase = t01 * FPS;
  // balanço da úvula: período de 60 quadros (divide 1620), mais amplo a partir de 0,45 s
  const amp = 0.07 + 0.05 * bat(t01, b.balanca, 18), ang = amp * Math.sin((2 * PI * fase) / 60);
  const coral = 0.4 + 0.12 * Math.sin((2 * PI * fase) / 90) + 0.48 * golpe(t01, b.balanca, 9 / 60, 0.45);
  // a luz varre a garganta (vai e volta uma vez em 0,6 s)
  const varre = Math.sin(PI * c01((t01 - b.luz) / 0.6)) * (t01 > b.luz ? 1 : 0);
  const arr = bat(t01, b.arregala, 14);
  const sobe = 0.75 * golpe(t01, b.sobe, 10 / 60, 0.38);
  const recua = sua(t01, b.recua, b.recua + 0.25);
  const lantB: Vec3 = [0.18 - 0.24 * varre, -0.12 + 0.06 * varre, 0.28];
  return {
    zoom: 1 + 0.05 * c01(t01 / 2.2),
    e: {
      t: t01, fase,
      pal: { cab: CAB, expr: mixExpr(ARREG, ARREG2, arr), pose: { ...POSE.emPe, cab: -3 * recua }, dy: -0.015 * recua * 790, escala: 1 - 0.015 * recua },
      boca: { ab: 1, luz: 1, lant: lantB, e: { t: t01, ang, sobe, coral, brilho: 0.25 + 0.25 * golpe(t01, b.balanca, 9 / 60, 0.45) } },
      lant: { punho: PUNHO_G, ang: ANG_G + 9 * varre, luz: 1, cone: 1 },
    },
  };
};
export const S01: React.FC = () => {
  const { t } = useP(1), g = estadoGancho(t);
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}><CenaPalito e={{ ...g.e, cam: CAM_CLOSE }} /><Vinheta /></AbsoluteFill>);
};

// =====================================================================================================================
// S11 — a vista de dentro do espelho: o Palito inteiro entra, inclina a cabeça e abre a boca; a lanterna sobe e acende;
// T10 = push-in atravessando o espelho até o close. Tudo converge para estadoGancho(f − 1619) até 26,82 s.
// =====================================================================================================================
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const F_L: Vec3 = (() => { const a = CAM_LARGA, d = [a.alvo[0] - a.pos[0], a.alvo[1] - a.pos[1], a.alvo[2] - a.pos[2]], n = Math.hypot(...d); return [d[0] / n, d[1] / n, d[2] / n]; })();
/** o espelho: 0,35 m à frente da câmera larga, virado para ela (a moldura emoldura o quadro) */
export const ESPELHO = { c: [CAM_LARGA.pos[0] + 0.35 * F_L[0], CAM_LARGA.pos[1] + 0.35 * F_L[1], CAM_LARGA.pos[2] + 0.35 * F_L[2]] as Vec3, q: quatCam(CAM_LARGA), s: 0.26, w: 1.0, h: 1.75 };
export const cam11 = (f: number): Cam => {
  const k = kTrans("T10", f), en = 1 - mola((f - QI(11)) / FPS, B.s11.entra - TS(11), 0.7);
  if (k >= 1) return CAM_CLOSE;
  const a = CAM_LARGA, c = CAM_CLOSE;
  // na entrada, um respiro de 4 cm para trás que assenta (mola) — sempre atrás do espelho
  // micro push-in (reedição de densidade): dois pulsos de 0,36 s antes da T10 (k = 0 neles), 3% mais perto do Palito
  const mp = 0.03 * trem(f / FPS, 24.55, TRANS.T10.a / FPS, 0.39, 0.36), dd = Math.hypot(a.alvo[0] - a.pos[0], a.alvo[1] - a.pos[1], a.alvo[2] - a.pos[2]);
  const pa: Vec3 = [a.pos[0] + (mp * dd - 0.04 * en) * F_L[0], a.pos[1] + (mp * dd - 0.04 * en) * F_L[1], a.pos[2] + (mp * dd - 0.04 * en) * F_L[2]];
  return { pos: lerp3(pa, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
/** o Palito entra deslizando da direita (sempre inteiro no quadro): deslocamento no mundo (m) */
export const desliza11 = (t: number) => 0.3 * (1 - mola(t, B.s11.entra - 0.05, 0.75));
export const S11: React.FC = () => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  const volta = sua(t, b.lanterna - 0.1, b.gancho);
  const abre = sua(t, b.abre, b.abre + 0.4), inclina = sst(t, b.abre, b.abre + 0.35) * (1 - volta);
  const sobeL = sua(t, b.lanterna - 0.45, b.lanterna), acende = sua(t, b.lanterna, b.lanterna + 10 / FPS);
  const dx = desliza11(t) * (1 - volta);
  const cab: Vec3 = [CAB[0] + dx, CAB[1], CAB[2]];
  // batidas de expressão (reedição de densidade): sobrancelhas sobem, piscadas e a úvula balança mais, só até 26,0 s
  // (antes da convergência para o quadro 0: no quadro 1619 tudo é zero)
  const pb = trem(t, 24.6, 26.0, 0.42, 0.36) * (1 - volta), pi = trem(t, 24.81, 26.0, 0.84, 0.25) * (1 - volta);
  const e0 = mixExpr(mixExpr(CURIOSO, ARREG, abre * 0.6), g.e.pal.expr, volta);
  const expr = pb > 0 ? { ...e0, syE: e0.syE - 0.05 * pb, syD: e0.syD - 0.05 * pb, sobE: e0.sobE - 5 * pb, sobD: e0.sobD - 5 * pb } : e0;
  const pose = mixPose({ ...POSE.emPe, cab: 8 * inclina }, g.e.pal.pose!, volta);
  // a lanterna: apagada, pendurada na mão ao lado do corpo → sobe até o queixo → acende
  const punho: [number, number] = [mix(0.62, g.e.lant.punho[0], sobeL), mix(1.02, g.e.lant.punho[1], sobeL)];
  const ref = 1 - sst(f, 1519, 1540), atras = kTrans("T10", f) > 0.45; // passada a moldura (0,35 m), o espelho fica atrás da câmera
  const e: EstPal = {
    cam, t: t01, fase: g.e.fase,
    pal: { ...g.e.pal, cab, expr, pose, pisca: (g.e.pal.pisca ?? 0) + pi, dy: mix(0, g.e.pal.dy ?? 0, volta), escala: mix(1, g.e.pal.escala ?? 1, volta) },
    boca: { ...g.e.boca, ab: mix(0.08, 1, abre), luz: acende, e: { ...g.e.boca.e, ang: (g.e.boca.e.ang ?? 0) + 0.12 * pb * Math.sin((2 * PI * f) / 30), coral: g.e.boca.e.coral! * volta, brilho: (g.e.boca.e.brilho ?? 0) * volta } },
    lant: { punho, ang: mix(-96, g.e.lant.ang, sobeL), luz: acende, cone: acende },
    espelho: atras ? null : { ...ESPELHO, reflexo: ref },
  };
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaPalito e={e} />
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="ABRE A BOCA E OLHA" tom="menta" ate={b.gancho - 14 / FPS} />
  </AbsoluteFill>);
};
export { m3 };
