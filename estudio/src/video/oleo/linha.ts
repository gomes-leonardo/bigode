// Linha do tempo do Short "óleo de fritura na pia (cano entupido)", 60 fps, 1500 quadros. Quadro = round(s x 60).
// Cortes, planos, transições de câmera (T1..T9) e batidas vêm do pedido; tudo aqui é função pura do quadro.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const FPS = 60;
export const TOTAL = 1500;
export const q = (s: number) => Math.round(s * FPS);

export type Linha = { id: string; texto: string; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as Linha[];

export const CORTES = [132, 298, 408, 547, 731, 929, 1097, 1246, 1398];
export const PLANOS = [
  { id: "S01", ini: 0, fim: 131 },
  { id: "S02", ini: 132, fim: 297 },
  { id: "S03", ini: 298, fim: 407 },
  { id: "S04", ini: 408, fim: 546 },
  { id: "S05", ini: 547, fim: 730 },
  { id: "S06", ini: 731, fim: 928 },
  { id: "S07", ini: 929, fim: 1096 },
  { id: "S08", ini: 1097, fim: 1245 },
  { id: "S09", ini: 1246, fim: 1397 },
  { id: "S10", ini: 1398, fim: 1499 },
];
export const planoDe = (f: number) => PLANOS.findIndex((p) => f >= p.ini && f <= p.fim);

export const TRANS = [
  { id: "T1", ini: 194, fim: 287, desc: "a câmera acompanha o óleo quente descendo pelo cano em corte" },
  { id: "T2", ini: 337, fim: 399, desc: "dolly lateral curto até a camada de óleo que endurece" },
  { id: "T3", ini: 459, fim: 538, desc: "órbita de 35 graus em volta do cano em corte com a gordura e os restos presos" },
  { id: "T4", ini: 600, fim: 719, desc: "push-in lento até a massa de sabão e gordura endurecendo" },
  { id: "T5", ini: 812, fim: 917, desc: "guindaste subindo pelo cano acompanhando a água que volta até a pia" },
  { id: "T6", ini: 992, fim: 1087, desc: "dolly para frente pelo túnel de esgoto até o bloco" },
  { id: "T7", ini: 1150, fim: 1237, desc: "órbita de 30 graus em volta do bloco gigante" },
  { id: "T8", ini: 1276, fim: 1383, desc: "dolly lateral da pia para a garrafa PET" },
  { id: "T9", ini: 1401, fim: 1494, desc: "a câmera volta para o close do óleo caindo no ralo, no enquadramento do quadro 0 (loop)" },
];

export type Conj = "K" | "L";
export const OFFSET: Record<Conj, [number, number, number]> = { K: [0, 0, 0], L: [300, 0, 0] };

export type V3 = [number, number, number];
export type Cam = { conj: Conj; alvo: V3; d: number; az: number; el: number; fov: number };
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  conj: b.conj,
  alvo: mix3(a.alvo, b.alvo, t),
  d: lerp(a.d, b.d, t),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
  fov: lerp(a.fov, b.fov, t),
});
const ct = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));

// ------------------------------------------------------------------ quadro 0 (e o loop)
export const CAM0: Cam = { conj: "K", alvo: [0.2, -2.92, -0.1], d: 11.4, az: 10, el: 15, fov: 40 };
/** push-in contínuo do quadro 0: 1,00 -> 1,06 ao longo do S01 (a mesma velocidade fecha o loop no fim) */
const V0 = 0.06 / 131;
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });

export const camera = (f: number): Cam => {
  const pl = PLANOS[Math.max(0, planoDe(f))].id;
  switch (pl) {
    case "S01": {
      // mergulho: a partir de 42 a câmera desce pelo ralo e entra no cano em corte
      const base = camLoop(f);
      const k = ct(f, 40, 150);
      const fim: Cam = { conj: "K", alvo: [0.16, -3.05, -0.2], d: 3.4, az: 16, el: 5, fov: 36 };
      return mixCam(base, fim, k);
    }
    case "S02": {
      // macro no cano vertical; T1 (194-287) desce junto com o óleo até a curva do cotovelo
      const a: Cam = { conj: "K", alvo: [0.1, -2.3, -0.2], d: 3.1, az: 22, el: 10, fov: 34 };
      const b: Cam = { conj: "K", alvo: [0.55, -4.0, -0.2], d: 3.3, az: 6, el: 18, fov: 34 };
      const c: Cam = { ...b, alvo: [0.62, -4.06, -0.2], d: 3.22, az: 4 };
      if (f < 194) return { ...a, alvo: [a.alvo[0], a.alvo[1] - 0.18 * smooth(132, 194, f), a.alvo[2]] , d: a.d - 0.08 * smooth(132, 194, f) };
      if (f <= 287) return mixCam({ ...a, alvo: [a.alvo[0], a.alvo[1] - 0.18, a.alvo[2]], d: a.d - 0.08 }, b, ct(f, 194, 287));
      return mixCam(b, c, smooth(287, 297, f));
    }
    case "S03": {
      // fundo do trecho horizontal; T2 (337-399) desliza para o lado até a camada que endurece
      const a: Cam = { conj: "K", alvo: [2.75, -4.86, -0.15], d: 3.0, az: -18, el: 22, fov: 34 };
      const b: Cam = { conj: "K", alvo: [3.8, -4.88, -0.1], d: 2.9, az: -8, el: 20, fov: 34 };
      const c: Cam = { ...b, alvo: [3.86, -4.88, -0.1], d: 2.84 };
      if (f < 337) return { ...a, d: a.d - 0.12 * smooth(298, 337, f) };
      if (f <= 399) return mixCam({ ...a, d: a.d - 0.12 }, b, ct(f, 337, 399));
      return mixCam(b, c, smooth(399, 407, f));
    }
    case "S04": {
      // cano visto de lado; T3 (459-538) órbita de 35 graus
      const a: Cam = { conj: "K", alvo: [6.3, -4.6, -0.2], d: 3.9, az: -14, el: 12, fov: 34 };
      const b: Cam = { ...a, az: 21, el: 17, d: 3.6 };
      if (f < 459) return { ...a, d: a.d - 0.15 * smooth(408, 459, f) };
      if (f <= 538) return mixCam({ ...a, d: a.d - 0.15 }, b, ct(f, 459, 538));
      return { ...b, az: b.az + 1.0 * smooth(538, 546, f) };
    }
    case "S05": {
      // macro na faixa de gordura; T4 (600-719) push-in lento
      const a: Cam = { conj: "K", alvo: [6.45, -4.72, -0.22], d: 2.55, az: 14, el: 17, fov: 34 };
      const b: Cam = { ...a, alvo: [6.5, -4.75, -0.25], d: 1.45, az: 8, el: 15 };
      if (f < 600) return { ...a, az: a.az - 1.5 * smooth(547, 600, f) };
      if (f <= 719) return mixCam({ ...a, az: a.az - 1.5 }, b, ct(f, 600, 719));
      return { ...b, d: b.d - 0.05 * smooth(719, 730, f) };
    }
    case "S06": {
      // trecho horizontal + cotovelo; T5 (812-917) sobe pelo cano até a pia
      const a: Cam = { conj: "K", alvo: [4.3, -4.35, -0.2], d: 7.4, az: -6, el: 8, fov: 36 };
      const b: Cam = { conj: "K", alvo: [0.35, -1.55, -0.3], d: 6.1, az: 4, el: 24, fov: 36 };
      const c: Cam = { ...b, d: 5.85, el: 26 };
      if (f < 812) return { ...a, d: a.d - 0.35 * smooth(731, 812, f), alvo: [a.alvo[0] - 0.25 * smooth(731, 812, f), a.alvo[1], a.alvo[2]] };
      const a2: Cam = { ...a, d: a.d - 0.35, alvo: [a.alvo[0] - 0.25, a.alvo[1], a.alvo[2]] };
      if (f <= 917) return mixCam(a2, b, ct(f, 812, 917));
      return mixCam(b, c, smooth(917, 928, f));
    }
    case "S07": {
      // túnel; T6 (992-1087) dolly para frente até o bloco
      const a: Cam = { conj: "L", alvo: [0, -0.35, -18], d: 19.6, az: 5, el: 3, fov: 40 };
      const b: Cam = { ...a, d: 17.0, az: 3 };
      const c: Cam = { ...b, d: 16.75 };
      if (f < 992) return { ...a, d: a.d - 0.45 * smooth(929, 992, f) };
      if (f <= 1087) return mixCam({ ...a, d: a.d - 0.45 }, b, ct(f, 992, 1087));
      return mixCam(b, c, smooth(1087, 1096, f));
    }
    case "S08": {
      // bloco de perto; T7 (1150-1237) órbita de 30 graus e recua para mostrar o túnel inteiro tomado
      const a: Cam = { conj: "L", alvo: [-0.2, -0.6, -18], d: 5.6, az: -26, el: 5, fov: 40 };
      const b: Cam = { conj: "L", alvo: [0.1, -0.3, -18], d: 7.8, az: 4, el: 7, fov: 40 };
      if (f < 1150) return { ...a, d: a.d - 0.2 * smooth(1097, 1150, f) };
      if (f <= 1237) return mixCam({ ...a, d: a.d - 0.2 }, b, ct(f, 1150, 1237));
      return { ...b, d: b.d + 0.1 * smooth(1237, 1245, f) };
    }
    case "S09": {
      // T8 (1276-1383) dolly lateral da pia para a garrafa PET
      const a: Cam = { conj: "K", alvo: [0.6, -0.55, -0.9], d: 8.2, az: -4, el: 22, fov: 38 };
      const b: Cam = { conj: "K", alvo: [GARRAFA_X + 0.2, 1.35, GARRAFA_Z], d: 6.0, az: -2, el: 12, fov: 38 };
      if (f < 1276) return { ...a, alvo: [a.alvo[0] + 0.3 * smooth(1246, 1276, f), a.alvo[1], a.alvo[2]] };
      if (f <= 1383) return mixCam({ ...a, alvo: [a.alvo[0] + 0.3, a.alvo[1], a.alvo[2]] }, b, ct(f, 1276, 1383));
      return { ...b, d: b.d - 0.08 * smooth(1383, 1397, f) };
    }
    default: {
      // S10: de cima da pia volta ao enquadramento do quadro 0 (mesma velocidade do push-in)
      const a: Cam = { conj: "K", alvo: [0.3, -1.3, -0.6], d: 10.5, az: -10, el: 36, fov: 40 };
      return mixCam(a, camLoop(f - 1499), ct(f, 1401, 1494));
    }
  }
};

export const GARRAFA_X = 3.95;
export const GARRAFA_Z = -1.25;

/** zoom-punch único (2D): 1,10 -> 1,00 em 12 quadros no corte de 408 */
export const zoomPunch = (f: number) => (f >= 408 && f < 420 ? 1.1 - 0.1 * EASE_OBJ((f - 408) / 12) : 1);

/** relógio dos efeitos periódicos: tau = 0 no quadro 0 e no 1499 (emenda exata do loop) */
export const tauDe = (f: number) => (f >= 1398 ? f - 1499 : f);

export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };
