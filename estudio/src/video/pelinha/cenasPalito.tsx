// Cenas com o Palito do Short "pele pendurada": S01 (o gancho: close, careta de dor antecipada, suor azul-céu, o punho
// esquerdo segurando o dedo de vidro e a pinça de dedos beliscando a pelinha ao lado da unha; contorno coral pulsando
// na raiz) e S10 (inteiro: olha a mão, a mão sobe até o outro dedo, hesita, belisca; T9 = push-in até o close do quadro
// 0: o quadro 1499 É o quadro 0).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { mix } from "../../kit/banho/base";
import { POSE, mixExpr, type ExprPalito } from "../../kit/Palito";
import { CAB, CAM_CLOSE, CAM_LARGA, CARETA, CARETA2, CenaPalito, HESITA, OLHA, PINCA_ANG, Vinheta, Y_CLOSE, type EstPal } from "./cena";
import { Rotulo, bat, golpe, mola, sst, sua, useP } from "./comum";
import { B, DURACAO, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
// =====================================================================================================================
// O ESTADO DO GANCHO (S01) em função de t01 (s desde o quadro 0). A S10 chama a mesma função no fim com
// t01 = (f − 1499)/60: o quadro 1499 dá EXATAMENTE o quadro 0. Efeitos periódicos: 30 e 10 quadros (dividem 1500).
// =====================================================================================================================
export type Gancho = { e: Omit<EstPal, "cam">; zoom: number };
export const estadoGancho = (t01: number): Gancho => {
  const b = B.s01, fase = t01 * FPS;
  const pul = golpe(t01, b.pulsa, 9 / 60, 0.45), contorno = 0.62 + 0.28 * Math.sin((2 * PI * fase) / 30) + 0.5 * pul;
  const aperta = bat(t01, b.aperta, 14), range = bat(t01, b.range, 14), treme = bat(t01, b.treme, 10), recua = sua(t01, b.recua, b.recua + 0.15);
  const expr: ExprPalito = mixExpr(CARETA, CARETA2, range);
  return {
    zoom: 1 + 0.05 * c01(t01 / 2.2),
    e: {
      t: t01, fase,
      pal: { cab: CAB, expr, pose: { ...POSE.emPe, cab: -4 * recua }, dy: -0.025 * recua * 800, escala: 1 - 0.025 * recua, suor: 1, molhado: 0.55 },
      dedo: { e: { contorno }, pel: { lev: 0.5, estica: 0.12 + 0.4 * aperta, treme: 0.8 * treme, t: t01 } },
      pinca: { k: 1, maoD: [0.7, 0.9], abre: 0, aperta, ang: PINCA_ANG },
    },
  };
};
export const S01: React.FC = () => {
  const { t } = useP(1), g = estadoGancho(t);
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}><CenaPalito e={{ ...g.e, cam: CAM_CLOSE }} /><Vinheta /></AbsoluteFill>);
};

// =====================================================================================================================
// S10 — lembra: o Palito inteiro olha a mão, a mão sobe até o outro dedo, hesita (recua um pouco), belisca, careta;
// T9 = push-in até o close. Do "belisca" em diante tudo converge para estadoGancho(f − 1499).
// =====================================================================================================================
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const cam10 = (f: number): Cam => {
  const k = kTrans("T9", f), en = 1 - mola((f - QI(10)) / FPS, B.s10.entra - TS(10), 0.7);
  if (k >= 1) return CAM_CLOSE;
  const a = CAM_LARGA, c = CAM_CLOSE, d: Vec3 = [a.pos[0] - a.alvo[0], a.pos[1] - a.alvo[1], a.pos[2] - a.alvo[2]];
  const pa: Vec3 = [a.pos[0] + 0.06 * en * d[0], a.pos[1] + 0.06 * en * d[1], a.pos[2] + 0.06 * en * d[2]];
  return { pos: lerp3(pa, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
/** o Palito entra deslizando da direita (sempre inteiro no quadro): deslocamento no mundo (m) */
export const desliza10 = (t: number) => 0.3 * (1 - mola(t, B.s10.entra - 0.05, 0.75));
export const S10: React.FC = () => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  const dx = desliza10(t), volta = sua(t, b.belisca - 0.1, b.careta), car = sua(t, b.belisca, b.careta);
  // a mão: ao lado do corpo → sobe até perto da pelinha (0,8) → hesita (volta a 0,55) → belisca (1)
  const sobe = sua(t, b.mao, b.mao + 0.4), hes = sst(t, b.mao + 0.55, b.mao + 0.8) * (1 - sst(t, b.texto + 0.05, b.belisca));
  const k = c01(0.82 * sobe - 0.3 * hes + 0.18 * sua(t, b.texto + 0.05, b.belisca));
  // expressão: olha a mão → hesita (sobrancelhas tristes) → careta (estado do gancho)
  let expr = mixExpr(OLHA, HESITA, hes); expr = mixExpr(expr, g.e.pal.expr, car);
  const cab: Vec3 = [CAB[0] + dx, CAB[1], CAB[2]];
  const e: EstPal = {
    cam, t: t01, fase: g.e.fase,
    pal: { ...g.e.pal, cab, expr, pose: { ...POSE.emPe, cab: 5 * (1 - car) * sobe }, suor: car, molhado: 0.55 * car, dy: 0, escala: 1 },
    dedo: { e: { contorno: g.e.dedo.e.contorno! * sua(t, b.belisca + 0.05, b.careta + 0.1) }, pel: { ...g.e.dedo.pel, estica: g.e.dedo.pel.estica! * volta }, dpos: [dx, 0, 0] },
    pinca: { k, maoD: [0.62, 1.05], abre: mix(0.8, 0, volta), aperta: 0, ang: PINCA_ANG },
  };
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaPalito e={e} />
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="LEMBRA:" tom="menta" ate={b.gancho - 14 / FPS} />
  </AbsoluteFill>);
};
