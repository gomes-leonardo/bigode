// Cenas com o Palito do Short "bolha": S01 (o gancho: close, olhos arregalados, a agulha perto da bolha brilhante no
// calcanhar do pé de vidro erguido, o curativo menta se desenhando) e S09 (inteiro: ergue o pé, olha a bolha, abaixa a
// agulha, hesita e balança a cabeça "não"; T8 = push-in até o close do quadro 0: o quadro 1529 É o quadro 0).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { m3, mix } from "../../kit/banho/base";
import { POSE, mixExpr, mixPose, type ExprPalito } from "../../kit/Palito";
import { ARREG, BOLHA_G, CAB, CAM_CLOSE, CURIOSO, CenaPalito, HESITA, PE_POS, PE_POS_CHAO, PE_ROT, PE_ROT_CHAO, Vinheta, Y_CLOSE, camMirada, type EstPal } from "./cena";
import { Rotulo, bat, golpe, mola, sst, sua, useP } from "./comum";
import { B, DURACAO, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
/** a agulha no gancho: a ponta a `gap` px da bolha, vindo de cima/direita (ângulo na tela) */
const ANG = -48, LAG = 0.4;
// =====================================================================================================================
// O ESTADO DO GANCHO (S01) em função de t01 (s desde o quadro 0). A S09 chama a mesma função no fim com
// t01 = (f − 1529)/60: o quadro 1529 dá EXATAMENTE o quadro 0.
// =====================================================================================================================
/** desenho do curativo: no quadro 0 já tem 38% e cresce devagar ("se desenhando"); em 1,25 s fecha a volta */
export const curGancho = (t01: number) => 0.38 + 0.05 * Math.min(1, t01 / 1.25) + 0.57 * bat(t01, B.s01.curativo, 40);
export type Gancho = { e: Omit<EstPal, "cam">; zoom: number };
export const estadoGancho = (t01: number): Gancho => {
  const b = B.s01, fase = t01 * FPS;
  const pulsa = golpe(t01, b.pulsa, 9 / 60, 0.45), brilho = 1 + 0.16 * Math.sin((2 * PI * fase) / 30) + 0.55 * pulsa;
  const mao = bat(t01, b.mao, 16), pisca = golpe(t01, b.pisca, 6 / 60, 0.14), sobe = bat(t01, b.pisca, 14) * (1 - sst(t01, b.pisca + 0.3, b.pisca + 0.55));
  const recua = sua(t01, b.recua, b.recua + 0.15);
  const cur = curGancho(t01), pad = bat(t01, b.curativo + 0.2, 24);
  const expr: ExprPalito = { ...ARREG, syE: ARREG.syE - 0.03 * sobe, syD: ARREG.syD - 0.03 * sobe };
  return {
    zoom: 1 + 0.05 * c01(t01 / 2.2),
    e: {
      t: t01, fase,
      pal: { cab: CAB, expr, pose: { ...POSE.emPe, cab: -3 * recua }, pisca, dy: -0.02 * recua * 790, escala: 1 - 0.02 * recua },
      pe: { pos: PE_POS, rot: PE_ROT, e: { bolha: { R: BOLHA_G.R, H: BOLHA_G.H, brilho }, cur, pad } },
      agulha: { modo: "bolha", gap: mix(70, 34, mao), ang: ANG, L: LAG },
      luzB: 0.75 + 0.25 * brilho,
    },
  };
};
export const S01: React.FC = () => {
  const { t } = useP(1), g = estadoGancho(t);
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}><CenaPalito e={{ ...g.e, cam: CAM_CLOSE }} /><Vinheta /></AbsoluteFill>);
};

// =====================================================================================================================
// S09 — deixa quieta: o Palito inteiro ergue o pé, olha, abaixa a agulha, hesita e balança a cabeça; T8 = push-in até o
// close. Do "mao" em diante a agulha volta para perto da bolha e tudo converge para estadoGancho(f − 1529).
// =====================================================================================================================
const CAM_LARGA: Cam = camMirada(CAB, 3.2, (6 * PI) / 180, (9 * PI) / 180, 32, 540, 640);
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const cam09 = (f: number): Cam => {
  const k = kTrans("T8", f), en = 1 - mola((f - QI(9)) / FPS, B.s09.entra - TS(9), 0.7);
  if (k >= 1) return CAM_CLOSE;
  const a = CAM_LARGA, c = CAM_CLOSE, d: Vec3 = [a.pos[0] - a.alvo[0], a.pos[1] - a.alvo[1], a.pos[2] - a.alvo[2]];
  const pa: Vec3 = [a.pos[0] + 0.06 * en * d[0], a.pos[1] + 0.06 * en * d[1], a.pos[2] + 0.06 * en * d[2]];
  return { pos: lerp3(pa, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
/** o Palito entra deslizando da direita (sempre inteiro no quadro): deslocamento no mundo (m) */
export const desliza09 = (t: number) => 0.32 * (1 - mola(t, B.s09.entra - 0.05, 0.75));
export const S09: React.FC = () => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  const ergue = sua(t, b.ergue, b.ergue + 0.5), volta = sua(t, b.mao - 0.35, b.mao), dx = desliza09(t);
  // a cabeça balança "não" (3 idas e voltas entre 23,55 e 24,25 s)
  const nao = Math.sin(2 * PI * (t - 23.55) / 0.24) * sst(t, 23.5, 23.62) * (1 - sst(t, 24.12, 24.3));
  // expressão: curioso olhando a bolha → hesita (balançando) → arregalado (estado do gancho)
  const hes = sst(t, 23.45, 23.6) * (1 - volta);
  let expr = mixExpr(CURIOSO, HESITA, hes); expr = mixExpr(expr, g.e.pal.expr, volta);
  // a mão: parada ao lado do corpo com a agulha para baixo → sobe um pouco (olhando) → abaixa (hesita) → volta para perto da bolha
  const sobeMao = sua(t, b.ergue + 0.1, b.ergue + 0.45) * (1 - sua(t, 23.45, 23.75));
  const maoD: [number, number] = [mix(0.62, 0.7, sobeMao), mix(1.0, 0.62, sobeMao)];
  const pos = lerp3(PE_POS_CHAO, PE_POS, ergue), rot = lerp3(PE_ROT_CHAO, PE_ROT, ergue);
  const cab: Vec3 = [CAB[0] + dx, CAB[1], CAB[2]];
  const posD: Vec3 = [pos[0] + dx, pos[1], pos[2]];
  const curS = g.e.pe.e.cur! * sua(t, b.curativo, b.curativo + 0.42);
  const e: EstPal = {
    cam, t: t01, fase: g.e.fase,
    pal: { ...g.e.pal, cab, expr, pose: mixPose({ ...POSE.emPe, cab: 13 * nao }, g.e.pal.pose!, volta), pisca: g.e.pal.pisca },
    pe: { pos: posD, rot, e: { ...g.e.pe.e, cur: curS, pad: g.e.pe.e.pad! * sua(t, b.curativo + 0.1, b.curativo + 0.4) } },
    agulha: volta >= 1 ? g.e.agulha : { modo: "mao", maoD, ang: mix(-96, -70, sobeMao), L: LAG },
    luzB: g.e.luzB,
  };
  // da mão (agulha para baixo) até a ponta perto da bolha: troca de modo contínua (interpola a mão em px no meio)
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaPalito e={volta > 0 && volta < 1 ? { ...e, agulha: { modo: "mix", de: { modo: "mao", maoD, ang: -70, L: LAG }, para: g.e.agulha, k: volta } } as typeof e : e} />
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="DEIXA QUIETA" tom="menta" ate={b.gancho - 14 / FPS} />
  </AbsoluteFill>);
};
export { m3 };
