// Linha do tempo do Short "shampoo duas vezes", 60 fps, 1560 quadros. Quadro = round(s x 60).
// Cortes, planos, transições de câmera (T1..T10) e batidas vêm do pedido; tudo aqui é função pura do quadro.
import * as THREE from "three";
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import { cab } from "../../../kit/shampoo/cabeca";
import { Y_SUP } from "../../../kit/shampoo/fio";
import voz from "./tempo/voice.json";

export const TOTAL = 1560;
export type Linha = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as Linha[];

export const CORTES = [209, 333, 444, 560, 672, 778, 893, 1070, 1217, 1367];
export const planoDe = (f: number) => 1 + CORTES.filter((c) => f >= c).length;

export const TRANS = [
  { id: "T1", ini: 212, fim: 265, desc: "a câmera sai de entre as raízes e sobe para a vista de cima do couro" },
  { id: "T2", ini: 336, fim: 401, desc: "dolly para dentro até o fio" },
  { id: "T3", ini: 474, fim: 528, desc: "órbita de 25 graus acompanhando as moléculas livres até a superfície" },
  { id: "T4", ini: 589, fim: 643, desc: "recuo do micro do fio para a vista de cima, depois dolly acompanhando a água" },
  { id: "T5", ini: 675, fim: 732, desc: "órbita de 30 graus em volta do couro" },
  { id: "T6", ini: 808, fim: 862, desc: "push-in lento para dentro da espuma farta" },
  { id: "T7", ini: 923, fim: 1006, desc: "mergulho pela espuma até o corte do couro, com órbita de 25 graus" },
  { id: "T8", ini: 1073, fim: 1130, desc: "recuo do corte do couro para a vista de cima" },
  { id: "T9", ini: 1220, fim: 1277, desc: "órbita de 30 graus saindo do couro ressecado para o couro oleoso" },
  { id: "T10", ini: 1370, fim: 1459, desc: "aproximação até o close dos fios do quadro 0 (loop)" },
];

export const BATIDAS: { f: number; o: string }[] = [
  { f: 0, o: "S01 quadro 0 em ação: espuma escorrendo, bolhas brilhando, gancho cheio, push-in" },
  { f: 23, o: "S01 gota escorre por um fio e o brilho desliza" },
  { f: 50, o: "S01 duas bolhas estouram e outras crescem" },
  { f: 76, o: "S01 os fios balançam com a água" },
  { f: 103, o: "S01 filete de espuma escorre e revela o couro" },
  { f: 135, o: "S01 a câmera avança entre os fios" },
  { f: 164, o: "S01 a câmera passa pela espuma" },
  { f: 188, o: "S01 o couro aparece entre as raízes" },
  { f: 212, o: "S02 T1 sobe para a vista de cima" },
  { f: 237, o: "S02 bolhas ralas + POUCA ESPUMA" },
  { f: 268, o: "S02 película de óleo brilha" },
  { f: 299, o: "S02 bolhas ralas estouram" },
  { f: 336, o: "S03 T2 dolly até o fio" },
  { f: 359, o: "S03 moléculas chegam flutuando" },
  { f: 384, o: "S03 caudas grudam + O ÓLEO PRENDE O SHAMPOO" },
  { f: 413, o: "S03 mais moléculas presas" },
  { f: 447, o: "S04 moléculas livres sobem" },
  { f: 474, o: "S04 T3 órbita até a superfície" },
  { f: 501, o: "S04 bolha fraca + SOBRA POUCO PRA BOLHA" },
  { f: 531, o: "S04 a bolha treme e não cresce" },
  { f: 563, o: "S05 jato de água cai" },
  { f: 589, o: "S05 T4 recuo para a vista de cima" },
  { f: 616, o: "S05 película arrastada + A PRIMEIRA LAVADA LEVA O ÓLEO" },
  { f: 646, o: "S05 óleo escorre com a água" },
  { f: 675, o: "S06 T5 órbita" },
  { f: 699, o: "S06 fios quase limpos + A MAIOR PARTE VAI EMBORA" },
  { f: 729, o: "S06 restinho de óleo marcado" },
  { f: 753, o: "S06 a água leva o óleo para fora" },
  { f: 781, o: "S07 segunda porção cai + selo 2x" },
  { f: 808, o: "S07 T6 push-in" },
  { f: 835, o: "S07 espuma farta cresce + ESPUMA FARTA" },
  { f: 865, o: "S07 bolhas estouram e brilham" },
  { f: 896, o: "S08 atravessa a espuma" },
  { f: 923, o: "S08 T7 mergulho" },
  { f: 950, o: "S08 filme dourado brilha + O ÓLEO NATURAL PROTEGE" },
  { f: 980, o: "S08 moléculas grudam no filme" },
  { f: 1007, o: "S08 retorno da música, zoom-punch, órbita" },
  { f: 1033, o: "S08 filme levantado + ARRANCA A PROTEÇÃO" },
  { f: 1057, o: "S08 couro exposto" },
  { f: 1073, o: "S09 T8 recuo" },
  { f: 1097, o: "S09 couro opaco + O COURO RESSECA" },
  { f: 1127, o: "S09 rachaduras finas" },
  { f: 1154, o: "S09 primeiras casquinhas" },
  { f: 1184, o: "S09 mais casquinhas + PODE DESCAMAR" },
  { f: 1220, o: "S10 T9 órbita" },
  { f: 1244, o: "S10 fios com óleo grosso + CABELO BEM OLEOSO?" },
  { f: 1274, o: "S10 a segunda lavada levanta o excesso" },
  { f: 1304, o: "S10 fios leves e limpos" },
  { f: 1334, o: "S10 check menta + A SEGUNDA AJUDA" },
  { f: 1370, o: "S11 T10 aproximação" },
  { f: 1398, o: "S11 close do quadro 0 + LEMBRE:" },
  { f: 1429, o: "S11 chega ao enquadramento do quadro 0" },
  { f: 1459, o: "S11 gota escorre e brilho desliza" },
  { f: 1490, o: "S11 LEMBRE: sai" },
  { f: 1521, o: "S11 estado do quadro 0, gancho cheio" },
  { f: 1545, o: "S11 espuma escorrendo como no quadro 0" },
];

/** H = cabeça (couro + fios), F = macro do fio, C = couro em corte */
export type Conj = "H" | "F" | "C";
export const OFFSET: Record<Conj, [number, number, number]> = { H: [0, 0, 0], F: [1000, 0, 0], C: [2000, 0, 0] };
export const conjEm = (f: number): Conj => { const p = planoDe(f); return p === 3 || p === 4 ? "F" : p === 8 ? "C" : "H"; };

export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  alvo: [lerp(a.alvo[0], b.alvo[0], t), lerp(a.alvo[1], b.alvo[1], t), lerp(a.alvo[2], b.alvo[2], t)],
  d: Math.exp(lerp(Math.log(a.d), Math.log(b.d), t)),
  az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t),
});
type Chave = { f: number; c: Cam; e?: "suave" };
const porChaves = (f: number, ks: Chave[]): Cam => {
  if (f <= ks[0].f) return ks[0].c;
  for (let i = 1; i < ks.length; i++) if (f <= ks[i].f) {
    const t = (f - ks[i - 1].f) / (ks[i].f - ks[i - 1].f);
    return mixCam(ks[i - 1].c, ks[i].c, ks[i].e === "suave" ? t * t * (3 - 2 * t) * 0.5 + t * 0.5 : EASE_CAM(t));
  }
  return ks[ks.length - 1].c;
};
const H = (a: number, b: number, h: number): V3 => { const p = cab(a, b, h); return [p.x, p.y, p.z]; };
const K = (alvo: V3, d: number, az: number, el: number, fov = 27): Cam => ({ alvo, d, az, el, fov });

// ------------------------------------------------------------------ quadro 0 (e o loop)
export const CAM0 = K(H(0.1, 1.5, 0), 37, 7, 47);
const V0 = 0.06 / 208; // push-in contínuo 1,00 -> 1,06 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });

export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case 1:
      return mixCam(camLoop(f), K(H(0.1, 3.0, 0.5), 7.4, 0, 27), EASE_CAM(clamp((f - 132) / (214 - 132))));
    case 2:
      return porChaves(f, [
        { f: 209, c: K(H(0.1, 3.0, 0.3), 6.6, -8, 24) },
        { f: 212, c: K(H(0.1, 3.0, 0.3), 6.7, -8, 24.5), e: "suave" },
        { f: 265, c: K(H(0, 1.2, 0), 27, 4, 62) },
        { f: 332, c: K(H(0, 1.4, 0), 24, 9, 62), e: "suave" },
      ]);
    case 3:
      return porChaves(f, [
        { f: 333, c: K([0, 0.6, 0], 31, -14, 8, 34) },
        { f: 336, c: K([0, 0.6, 0], 30.8, -14, 8, 34), e: "suave" },
        { f: 401, c: K([0, 0.5, 0.4], 16.5, 6, 7, 34) },
        { f: 443, c: K([0, 0.5, 0.4], 14.8, 10, 7, 34), e: "suave" },
      ]);
    case 4:
      return porChaves(f, [
        { f: 444, c: K([0.4, 1.6, 0], 17, 6, 4, 34) },
        { f: 474, c: K([0.4, 3.0, 0], 16.4, 8, 5, 34), e: "suave" },
        { f: 528, c: K([0, Y_SUP + 0.5, 0], 13.5, 33, 13, 34) },
        { f: 559, c: K([0, Y_SUP + 0.5, 0], 12.4, 35, 13, 34), e: "suave" },
      ]);
    case 5:
      return porChaves(f, [
        { f: 560, c: K(H(2.6, 1.6, 0.6), 7.4, 16, 38) },
        { f: 589, c: K(H(2.6, 1.7, 0.6), 7.0, 14, 39), e: "suave" },
        { f: 640, c: K(H(0, 0.6, 0), 29, 2, 56) },
        { f: 671, c: K(H(0, 3.0, 0), 25.5, 0, 54), e: "suave" },
      ]);
    case 6:
      return porChaves(f, [
        { f: 672, c: K(H(0, 2.0, 0), 23, -19, 46) },
        { f: 675, c: K(H(0, 2.0, 0), 22.9, -18.5, 46), e: "suave" },
        { f: 732, c: K(H(0, 2.2, 0), 21, 11.5, 50) },
        { f: 777, c: K(H(0, 2.8, 0), 18.5, 15, 52), e: "suave" },
      ]);
    case 7:
      return porChaves(f, [
        { f: 778, c: K(H(0, 1.2, 0), 34, -6, 50) },
        { f: 808, c: K(H(0, 1.2, 0.3), 32, -5, 50), e: "suave" },
        { f: 862, c: K(H(0.2, 1.0, 2.0), 19, 4, 48) },
        { f: 892, c: K(H(0.2, 1.0, 2.0), 15.5, 7, 47), e: "suave" },
      ]);
    case 8: {
      const c = porChaves(f, [
        { f: 893, c: K([0, 11.5, 7.5], 10, 0, 40, 34) },
        { f: 923, c: K([0, 9.8, 6.0], 9.5, 0, 38, 34), e: "suave" },
        { f: 990, c: K([0, -1.0, 1.6], 19.5, 0, 19, 34) },
        { f: 1069, c: K([0, -0.4, 1.2], 16.5, 0, 24, 34), e: "suave" },
      ]);
      return { ...c, az: -13 + 25 * EASE_CAM(clamp((f - 923) / (1006 - 923))) + 0.05 * Math.max(0, f - 1006) };
    }
    case 9:
      return porChaves(f, [
        { f: 1070, c: K(H(0.2, 3.4, 0), 7.5, -14, 28) },
        { f: 1073, c: K(H(0.2, 3.4, 0), 7.6, -14, 28.5), e: "suave" },
        { f: 1130, c: K(H(0, 1.6, 0), 20, 2, 62) },
        { f: 1216, c: K(H(0, 1.8, 0), 16.5, 8, 62), e: "suave" },
      ]);
    case 10:
      return porChaves(f, [
        { f: 1217, c: K(H(-3.0, 1.6, 0), 20, -22, 52) },
        { f: 1220, c: K(H(-3.0, 1.6, 0), 19.9, -21.7, 52), e: "suave" },
        { f: 1277, c: K(H(2.4, 1.4, 0), 24, 9, 54) },
        { f: 1366, c: K(H(2.0, 1.6, 0), 20.5, 13, 54), e: "suave" },
      ]);
    default: {
      const a = K(H(0, 0.5, 0), 62, -20, 30);
      return mixCam({ ...a, d: 62 - 0.3 * (f - 1367) }, camLoop(f - 1559), EASE_CAM(clamp((f - 1370) / (1459 - 1370))));
    }
  }
};

/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (1007) desce 1,10 -> 1,00 em 12 quadros */
export const zoomPunch = (f: number) => (f < 995 || f >= 1019 ? 1 : f < 1007 ? 1 + 0.1 * smooth(995, 1007, f) : 1.1 - 0.1 * EASE_OBJ((f - 1007) / 12));

/** relógio dos efeitos: 0 no quadro 0 e no 1559 (emenda exata do loop) */
export const tauDe = (f: number) => (f >= 1367 ? f - 1559 : f);

/** bolhas/gotas de vidro desfocadas que passam na frente da lente */
export const PASSANTES: { f: number; x0: number; y0: number; x1: number; y1: number; r: number; dur: number }[] = [
  { f: 36, x0: 0.86, y0: 1.3, x1: 0.72, y1: -0.3, r: 0.26, dur: 30 },
  { f: 90, x0: 0.1, y0: 1.3, x1: 0.26, y1: -0.3, r: 0.28, dur: 30 },
  { f: 286, x0: 0.9, y0: -0.3, x1: 0.7, y1: 1.3, r: 0.27, dur: 28 },
  { f: 318, x0: 0.12, y0: -0.3, x1: 0.3, y1: 1.3, r: 0.3, dur: 28 },
  { f: 428, x0: 0.1, y0: -0.3, x1: 0.28, y1: 1.3, r: 0.3, dur: 26 },
  { f: 546, x0: 0.9, y0: -0.3, x1: 0.74, y1: 1.3, r: 0.28, dur: 26 },
  { f: 716, x0: 0.12, y0: 1.3, x1: 0.24, y1: -0.3, r: 0.28, dur: 26 },
  { f: 764, x0: 0.86, y0: 1.3, x1: 0.72, y1: -0.3, r: 0.28, dur: 26 },
  { f: 1142, x0: 0.9, y0: -0.3, x1: 0.72, y1: 1.3, r: 0.28, dur: 28 },
  { f: 1204, x0: 0.12, y0: -0.3, x1: 0.28, y1: 1.3, r: 0.28, dur: 24 },
  { f: 1318, x0: 0.1, y0: 1.3, x1: 0.26, y1: -0.3, r: 0.28, dur: 26 },
  { f: 1352, x0: 0.88, y0: 1.3, x1: 0.74, y1: -0.3, r: 0.28, dur: 26 },
  { f: 1438, x0: 0.1, y0: -0.3, x1: 0.24, y1: 1.3, r: 0.28, dur: 28 },
  { f: 1476, x0: 0.88, y0: 1.3, x1: 0.74, y1: -0.3, r: 0.28, dur: 28 },
  { f: 1506, x0: 0.1, y0: 1.3, x1: 0.26, y1: -0.3, r: 0.28, dur: 28 },
  { f: 1536, x0: 0.88, y0: 1.3, x1: 0.72, y1: -0.3, r: 0.26, dur: 28 },
];
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp, THREE };
