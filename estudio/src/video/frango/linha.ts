// Linha do tempo do Short "lavar o frango cru", 60 fps, 1590 quadros. Quadro = round(s x 60).
// Cortes, planos, transições de câmera (T1..T8) e batidas vêm do pedido; tudo aqui é função pura do quadro.
import * as THREE from "three";
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import { monotona } from "../../../kit/oleo/geo";
import { BANDEJA, PANELA, RALO, TIGELA, ESPONJA } from "../../../kit/frango/cozinha";
import voz from "./tempo/voice.json";

export const FPS = 60;
export const TOTAL = 1590;
export const q = (s: number) => Math.round(s * FPS);

export type Linha = { id: number; texto: string; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as Linha[];

export const CORTES = [188, 344, 505, 697, 901, 1100, 1242, 1400];
export const PLANOS = [
  { id: "S01", ini: 0, fim: 187 },
  { id: "S02", ini: 188, fim: 343 },
  { id: "S03", ini: 344, fim: 504 },
  { id: "S04", ini: 505, fim: 696 },
  { id: "S05", ini: 697, fim: 900 },
  { id: "S06", ini: 901, fim: 1099 },
  { id: "S07", ini: 1100, fim: 1241 },
  { id: "S08", ini: 1242, fim: 1399 },
  { id: "S09", ini: 1400, fim: 1589 },
];
export const planoDe = (f: number) => Math.max(0, PLANOS.findIndex((p) => f >= p.ini && f <= p.fim));

export const TRANS = [
  { id: "T1", ini: 191, fim: 242, desc: "a câmera volta da bancada e mergulha na pele do frango" },
  { id: "T2", ini: 374, fim: 458, desc: "recuo e órbita de 25 graus mostrando a pia e o ralo" },
  { id: "T3", ini: 565, fim: 649, desc: "a câmera sobe acompanhando o arco das gotículas" },
  { id: "T4", ini: 754, fim: 838, desc: "a câmera sai da pia e desliza pela bancada, passando pela esponja até a salada" },
  { id: "T5", ini: 905, fim: 967, desc: "a câmera volta da salada para a pia e mergulha na pele do frango" },
  { id: "T6", ini: 1103, fim: 1160, desc: "a câmera sai da pia e entra na panela" },
  { id: "T7", ini: 1245, fim: 1302, desc: "recuo da panela para mostrar a embalagem ao lado" },
  { id: "T8", ini: 1403, fim: 1492, desc: "da panela de volta ao close do frango na pia do quadro 0 (loop)" },
];

export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number };
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  alvo: mix3(a.alvo, b.alvo, t),
  d: Math.exp(lerp(Math.log(a.d), Math.log(b.d), t)),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
  fov: lerp(a.fov, b.fov, t),
});
const ct = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
/** "empurrão" de câmera de uma batida: 0 -> 1 em d quadros (curva de objeto, suave) */
const bat = (f: number, f0: number, d = 24) => EASE_OBJ(clamp((f - f0) / d));
/** soma de empurrões: cada batida aproxima a câmera um pouco (dolly curto) */
const empurra = (f: number, lista: number[], k = 0.045, d = 24) => lista.reduce((acc, f0) => acc * (1 - k * bat(f, f0, d)), 1);

// ------------------------------------------------------------------ gotícula seguida pela câmera no S01 (sai da pia e cai na bancada)
export const GOTA_S01 = { f0: 80, f1: 171 };
export const posGotaS01 = (f: number) => {
  const u = clamp((f - GOTA_S01.f0) / (GOTA_S01.f1 - GOTA_S01.f0));
  const x = lerp(-0.1, 3.55, u);
  const z = lerp(-0.25, 1.05, u);
  const y = lerp(-0.55, 0.06, u) + 4 * 1.9 * u * (1 - u);
  return new THREE.Vector3(x, y, z);
};

// ------------------------------------------------------------------ quadro 0 (e o loop)
export const CAM0: Cam = { alvo: [-0.3, -0.72, -0.3], d: 11.4, az: -20, el: 47, fov: 24 };
/** push-in contínuo do quadro 0: 1,00 -> 1,06 até 1,5 s (90 quadros); a mesma velocidade fecha o loop no fim */
const V0 = 0.06 / 90;
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });

const PELE: V3 = [-0.18, -0.08, -0.1]; // ponto do peito do frango da pia (macro)
const IMPACTO: V3 = [-0.3, -0.04, -0.65];
const PAN: V3 = [PANELA.x, PANELA.y + 0.75, PANELA.z];

export const camera = (f: number): Cam => {
  const pl = PLANOS[planoDe(f)].id;
  switch (pl) {
    case "S01": {
      const base = camLoop(f);
      // a partir de 1,5 s a câmera acompanha a gotícula que sai da pia (alvo = gotícula com atraso suave)
      const g = posGotaS01(Math.max(GOTA_S01.f0, f - 6));
      const segue: Cam = { alvo: [g.x, g.y, g.z], d: 5.4, az: -22, el: 26, fov: 24 };
      const pousa: Cam = { alvo: [3.55, 0.08, 1.05], d: 3.4, az: -30, el: 34, fov: 24 };
      const a = mixCam(base, segue, ct(f, 90, 152));
      return mixCam(a, pousa, ct(f, 140, 187));
    }
    case "S02": {
      // de cima da pia (escuro), T1 mergulha na pele do peito; depois push-in lento e a água chegando
      const a: Cam = { alvo: [-0.3, -1.2, 0.0], d: 9.0, az: 16, el: 60, fov: 24 };
      const b: Cam = { alvo: PELE, d: 4.2, az: -10, el: 52, fov: 24 };
      const c = mixCam(a, b, ct(f, 191, 242));
      const k = empurra(f, [218, 245, 272], 0.03, 26) * (1 - 0.2 * ct(f, 302, 340));
      return { ...c, d: c.d * k, az: c.az - 6 * smooth(242, 343, f) };
    }
    case "S03": {
      // close no jato batendo na pele (de lado); T2 recua e orbita 25 graus mostrando a pia e o ralo
      const a: Cam = { alvo: [IMPACTO[0], IMPACTO[1] + 0.25, IMPACTO[2]], d: 4.4, az: 55, el: 12, fov: 24 };
      const b: Cam = { alvo: [0.6, -0.75, 0.3], d: 9.0, az: 30, el: 44, fov: 24 };
      const a2 = { ...a, d: a.d * (1 - 0.05 * smooth(344, 374, f)) };
      const c = mixCam(a2, b, ct(f, 374, 458));
      // 7,68 s: o ralo aparece vazio (a câmera desliza um pouco para ele); 8,08 s a água espirra para cima
      const r = smooth(461, 500, f);
      const alvo: V3 = [lerp(c.alvo[0], RALO.x - 0.2, 0.35 * r), lerp(c.alvo[1], RALO.y + 0.3, 0.35 * r), lerp(c.alvo[2], RALO.z, 0.35 * r)];
      return { ...c, alvo, d: c.d * empurra(f, [401, 431, 461, 485], 0.035, 22) };
    }
    case "S04": {
      // câmera lenta do espirro; T3 sobe acompanhando o arco; no fim acompanha uma gotícula até perto da bancada
      const a: Cam = { alvo: [IMPACTO[0] + 0.2, IMPACTO[1] + 0.35, IMPACTO[2]], d: 3.9, az: -18, el: 9, fov: 24 };
      const b: Cam = { alvo: [1.4, 1.35, 0.2], d: 5.6, az: -24, el: 22, fov: 24 };
      const c: Cam = { alvo: [3.0, 0.45, 0.8], d: 3.6, az: -30, el: 26, fov: 24 };
      const a2 = { ...a, d: a.d * empurra(f, [508, 535], 0.04, 22) };
      const m = mixCam(a2, b, ct(f, 565, 649));
      const n = mixCam(m, c, ct(f, 664, 696));
      return { ...n, d: n.d * empurra(f, [592, 622], 0.035, 22) };
    }
    case "S05": {
      // bancada: as gotas caem; T4 desliza pela bancada (esponja em 781-811) até a salada (C1 contínuo, sem parar)
      const kx = monotona([[754, 0], [781, 0.3], [811, 0.42], [838, 1]]);
      const u = f <= 754 ? 0 : f >= 838 ? 1 : kx(f);
      const a: Cam = { alvo: [3.3, 0.15, 0.8], d: 6.6, az: -12, el: 40, fov: 30 };
      const b: Cam = { alvo: [TIGELA.x - 0.1, 0.8, TIGELA.z], d: 8.4, az: -8, el: 44, fov: 30 };
      const ue = f <= 754 ? 0 : f >= 838 ? 1 : EASE_CAM(clamp((f - 754) / 84));
      const c: Cam = { ...mixCam(a, b, ue), alvo: [lerp(3.3, TIGELA.x - 0.1, u), lerp(0.15, 0.8, ue), lerp(0.8, TIGELA.z, ue)] };
      const k = empurra(f, [700, 727, 781, 811, 864], 0.035, 22);
      return { ...c, d: c.d * k * (1 - 0.06 * smooth(838, 900, f)) };
    }
    case "S06": {
      // do lado da salada olhando para a pia; T5 volta para a pia e mergulha na pele do frango
      const a: Cam = { alvo: [0.9, -0.6, 0.0], d: 7.6, az: 22, el: 40, fov: 28 };
      const b: Cam = { alvo: PELE, d: 4.4, az: -6, el: 50, fov: 24 };
      const c = mixCam(a, b, ct(f, 905, 967));
      const k = empurra(f, [1001, 1035], 0.035, 24) * (1 - 0.22 * ct(f, 1066, 1099));
      return { ...c, d: c.d * k, az: c.az - 5 * smooth(967, 1099, f) };
    }
    case "S07": {
      // da pia (vista da esquerda), T6 entra na panela; o calor; push-in no frango dourado
      const a: Cam = { alvo: [-2.4, -0.6, 0.0], d: 9.4, az: -18, el: 36, fov: 26 };
      const b: Cam = { alvo: PAN, d: 11.8, az: -10, el: 50, fov: 31 };
      const c = mixCam(a, b, ct(f, 1103, 1160));
      const k = empurra(f, [1130, 1157, 1184], 0.04, 22) * (1 - 0.16 * ct(f, 1214, 1241));
      return { ...c, d: c.d * k, az: c.az + 6 * smooth(1160, 1241, f) };
    }
    case "S08": {
      // de cima da panela vazia; T7 recua mostrando a embalagem ao lado
      const a: Cam = { alvo: [PANELA.x, PANELA.y + 0.4, 0], d: 11.5, az: 0, el: 62, fov: 30 };
      const b: Cam = { alvo: [(PANELA.x + BANDEJA.x) / 2, 1.0, 0.3], d: 15.0, az: -4, el: 40, fov: 36 };
      const c = mixCam(a, b, ct(f, 1245, 1302));
      const k = empurra(f, [1272, 1299, 1326, 1356, 1380], 0.03, 22);
      return { ...c, d: c.d * k };
    }
    default: {
      // S09: perto da tampa com vapor; T8 volta ao close do frango na pia (enquadramento do quadro 0, mesma velocidade)
      const a: Cam = { alvo: [PANELA.x, PANELA.y + 1.5, 0], d: 10.0, az: 0, el: 30, fov: 28 };
      return mixCam(a, camLoop(f - 1589), ct(f, 1403, 1492));
    }
  }
};

/** zoom-punch único (2D): 1,10 -> 1,00 em 12 quadros no corte de 505 (retorno da música, o espirro) */
export const zoomPunch = (f: number) => (f >= 505 && f < 517 ? 1.1 - 0.1 * EASE_OBJ((f - 505) / 12) : 1);

/** relógio dos efeitos da pia: tau = 0 no quadro 0 e no 1589 (emenda exata do loop) */
export const tauDe = (f: number) => (f >= 1400 ? f - 1589 : f);

/** fundo: grafite azulado nos planos da pia, azul-noite nos outros (troca no corte ou em rampa no S09) */
export const navyK = (f: number) => {
  const pl = PLANOS[planoDe(f)].id;
  if (pl === "S04" || pl === "S05" || pl === "S07" || pl === "S08") return 1;
  if (pl === "S09") return 1 - smooth(1418, 1462, f);
  return 0;
};

export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp, ESPONJA, TIGELA };
