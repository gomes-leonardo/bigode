// Linha do tempo do Short "pimenta (engasgar sem engolir)", 60 fps, 1500 quadros. Quadro = round(s x 60).
// Os cortes, planos, transições de câmera (T1..T9) e batidas vêm do pedido; tudo aqui é função pura do quadro.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/pimenta/base";
import voz from "./tempo/voice.json";

export const FPS = 60;
export const TOTAL = 1500;
export const q = (s: number) => Math.round(s * FPS);

export type Linha = { id: string; texto: string; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as Linha[];

export const CORTES = [158, 263, 420, 560, 750, 957, 1074, 1195, 1325];
export const PLANOS = [
  { id: "S01", ini: 0, fim: 157 },
  { id: "S02", ini: 158, fim: 262 },
  { id: "S03", ini: 263, fim: 419 },
  { id: "S04", ini: 420, fim: 559 },
  { id: "S05", ini: 560, fim: 749 },
  { id: "S06", ini: 750, fim: 956 },
  { id: "S07", ini: 957, fim: 1073 },
  { id: "S08", ini: 1074, fim: 1194 },
  { id: "S09", ini: 1195, fim: 1324 },
  { id: "S10", ini: 1325, fim: 1499 },
];
export const planoDe = (f: number) => PLANOS.findIndex((p) => f >= p.ini && f <= p.fim);

export const TRANS = [
  { id: "T1", ini: 158, fim: 212, desc: "sai do vapor e orbita 30 graus até o perfil da cabeça em corte" },
  { id: "T2", ini: 317, fim: 401, desc: "dolly para dentro da garganta" },
  { id: "T3", ini: 468, fim: 546, desc: "push-in lento até os sensores acesos" },
  { id: "T4", ini: 616, fim: 720, desc: "grua subindo dos nervos ao cérebro e órbita de 25 graus" },
  { id: "T5", ini: 753, fim: 829, desc: "desce do cérebro para dentro da laringe, vista de cima" },
  { id: "T6", ini: 960, fim: 1029, desc: "órbita de 35 graus da vista de cima ao corte lateral" },
  { id: "T7", ini: 1149, fim: 1188, desc: "dolly acompanhando a rajada da tosse para cima" },
  { id: "T8", ini: 1198, fim: 1255, desc: "recuo e órbita de 30 graus da laringe ao perfil" },
  { id: "T9", ini: 1328, fim: 1421, desc: "recuo através do vapor até o close da pimenta do quadro 0 (loop)" },
];

export type Conj = "P" | "H" | "G" | "C";
export const OFFSET: Record<Conj, [number, number, number]> = { P: [0, 0, 0], H: [200, 0, 0], G: [400, 0, 0], C: [600, 0, 0] };

export type V3 = [number, number, number];
export type Cam = { conj: Conj; alvo: V3; d: number; az: number; el: number; fov: number; up: V3 };
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  conj: b.conj,
  alvo: mix3(a.alvo, b.alvo, t),
  d: lerp(a.d, b.d, t),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
  fov: lerp(a.fov, b.fov, t),
  up: mix3(a.up, b.up, t),
});
const CIMA: V3 = [0, 1, 0];

// ------------------------------------------------------------------ pimenta (S01 e S10): pose do quadro 0 e o loop
export const CAM0: Cam = { conj: "P", alvo: [-0.2, 0.85, 0.3], d: 12, az: 0, el: 52, fov: 24, up: CIMA };
/** push-in contínuo do quadro 0: escala 1.00 -> 1.06 em 78 quadros (a mesma velocidade fecha o loop no fim) */
const V0 = 0.06 / 78;
const camLoop = (f: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * f) });
const ALVO_CAVIDADE: V3 = [-0.42, 0.34, -0.36];

// laringe dentro do conjunto C: posição e escala (o cérebro fica em cima, a laringe embaixo à direita)
export const LAR_C = { pos: [0.95, -1.42, 0.55] as V3, esc: 0.45 };
const larC = (p: V3): V3 => [LAR_C.pos[0] + p[0] * LAR_C.esc, LAR_C.pos[1] + p[1] * LAR_C.esc, LAR_C.pos[2] + p[2] * LAR_C.esc];

export const camera = (f: number): Cam => {
  const pl = PLANOS[Math.max(0, planoDe(f))].id;
  switch (pl) {
    case "S01": {
      if (f < 110) {
        const base = camLoop(f);
        const mergulho = smooth(78, 120, f);
        const az = 8 * EASE_CAM(clamp((f - 30) / 70));
        return { ...base, alvo: mix3(base.alvo, ALVO_CAVIDADE, mergulho), d: base.d - 6.8 * mergulho * mergulho, az, el: 52 + 14 * mergulho };
      }
      // garganta vista de cima, a câmera continua entrando
      const k = clamp((f - 110) / 47);
      return { conj: "G", alvo: [0, lerp(-0.4, -0.9, k), -0.5], d: lerp(5.4, 3.3, k), az: lerp(8, 3, k), el: lerp(62, 50, k), fov: 34, up: CIMA };
    }
    case "S02": {
      // T1: 25 graus de órbita dentro da janela (pico < 90 graus/s com a curva pedida) + 5 graus de deriva lenta até 262
      const a: Cam = { conj: "H", alvo: [-0.5, -0.12, 0], d: 5.2, az: -30, el: 4, fov: 30, up: CIMA };
      const b: Cam = { conj: "H", alvo: [-0.06, -0.25, 0], d: 9.7, az: -5, el: 0.6, fov: 30, up: CIMA };
      const c: Cam = { ...b, alvo: [-0.12, -0.24, 0], d: 9.0, az: 0, el: 0 };
      if (f <= 212) return mixCam(a, b, EASE_CAM(clamp((f - 158) / 54)));
      return mixCam(b, c, smooth(212, 262, f));
    }
    case "S03": {
      const a: Cam = { conj: "G", alvo: [0, 0.1, -0.45], d: 7.0, az: 0, el: 4, fov: 34, up: CIMA };
      const b: Cam = { conj: "G", alvo: [0, -0.15, -0.62], d: 3.1, az: 0, el: 8, fov: 34, up: CIMA };
      const c: Cam = { ...b, d: 2.85, alvo: [0, -0.22, -0.64] };
      if (f <= 401) return mixCam(a, b, EASE_CAM(clamp((f - 317) / 84)));
      return mixCam(b, c, smooth(401, 419, f) * 0.6);
    }
    case "S04": {
      const a: Cam = { conj: "G", alvo: [0.02, -1.06, -0.9], d: 1.38, az: 10, el: 16, fov: 34, up: CIMA };
      const b: Cam = { conj: "G", alvo: [0.0, -1.1, -0.93], d: 0.95, az: 4, el: 14, fov: 34, up: CIMA };
      return mixCam(a, b, EASE_CAM(clamp((f - 468) / 78)));
    }
    case "S05": {
      const a: Cam = { conj: "C", alvo: [0.05, -0.7, 0.05], d: 6.8, az: 20, el: 4, fov: 34, up: CIMA };
      const b: Cam = { conj: "C", alvo: [0.35, -0.72, 0.25], d: 9.6, az: 45, el: 12, fov: 34, up: CIMA };
      const c: Cam = { ...b, az: 53 };
      if (f <= 720) return mixCam(a, b, EASE_CAM(clamp((f - 616) / 104)));
      return mixCam(b, c, smooth(720, 749, f) * 0.5 + 0.5 * clamp((f - 720) / 29));
    }
    case "S06": {
      const topo = larC([0, 0, -0.22]);
      // T5: começa alto (58 graus) sobre o nervo, na frente do cérebro, e desce até a vista de cima da laringe (~32 graus de giro)
      const a: Cam = { conj: "C", alvo: [0.5, -1.0, 0.25], d: 3.0, az: 8, el: 58, fov: 34, up: CIMA };
      const b: Cam = { conj: "C", alvo: topo, d: 3.5 * LAR_C.esc, az: 0, el: 89.5, fov: 34, up: [0, 0, -1] };
      const c: Cam = { ...b, d: 3.25 * LAR_C.esc };
      if (f <= 829) {
        const t = EASE_CAM(clamp((f - 753) / 76));
        const m = mixCam(a, b, t);
        // o "up" só gira para a vista de cima no fim da descida
        m.up = mix3(CIMA, [0, 0, -1], smooth(0.55, 1, t));
        return m;
      }
      return mixCam(b, c, smooth(829, 956, f));
    }
    case "S07": {
      const alvo = larC([0, -0.35, -0.2]);
      // T6: 32 graus dentro da janela + 3 graus de deriva até 1073 (35 no total)
      const a: Cam = { conj: "C", alvo, d: 5.6 * LAR_C.esc, az: 0, el: 47, fov: 34, up: CIMA };
      const b: Cam = { ...a, el: 15 };
      const c: Cam = { ...b, d: 5.3 * LAR_C.esc, el: 12 };
      if (f <= 1029) return mixCam(a, b, EASE_CAM(clamp((f - 960) / 69)));
      return mixCam(b, c, smooth(1029, 1073, f));
    }
    case "S08": {
      const a: Cam = { conj: "C", alvo: larC([0, -0.15, -0.2]), d: 3.3 * LAR_C.esc, az: -18, el: 8, fov: 34, up: CIMA };
      const b: Cam = { ...a, alvo: larC([0, 1.55, -0.2]), d: 3.8 * LAR_C.esc, el: 6 };
      if (f < 1149) return { ...a, d: a.d * (1 - 0.04 * smooth(1077, 1101, f)) };
      return mixCam({ ...a, d: a.d * 0.96 }, b, EASE_CAM(clamp((f - 1149) / 39)));
    }
    case "S09": {
      // T8: 25 graus dentro da janela + 5 graus de deriva até 1324 (30 no total)
      const a: Cam = { conj: "H", alvo: [0.0, -0.7, 0], d: 5.6, az: 30, el: 4, fov: 30, up: CIMA };
      const b: Cam = { conj: "H", alvo: [-0.08, -0.36, 0], d: 9.7, az: 5, el: 0.5, fov: 30, up: CIMA };
      const c: Cam = { ...b, d: 9.1, alvo: [-0.14, -0.34, 0], az: 0, el: 0 };
      if (f <= 1255) return mixCam(a, b, EASE_CAM(clamp((f - 1198) / 57)));
      return mixCam(b, c, smooth(1255, 1324, f));
    }
    default: {
      // S10: começa dentro do vapor, perto da cavidade, e recua até a pose do quadro 0 (mesma velocidade do push-in)
      const a: Cam = { ...CAM0, alvo: ALVO_CAVIDADE, d: 4.6, az: -6, el: 66 };
      return mixCam(a, camLoop(f - 1499), EASE_CAM(clamp((f - 1328) / 93)));
    }
  }
};

// ------------------------------------------------------------------ estados dos cenários (todos função do quadro)
/** zoom-punch único (2D): 1,10 -> 1,00 em 12 quadros no corte de 420 */
export const zoomPunch = (f: number) => (f >= 420 && f < 432 ? 1.1 - 0.1 * EASE_OBJ((f - 420) / 12) : 1);

/** vapor na lente: cobertura e abertura */
export const vaporLente = (f: number) => {
  if (f < 158) {
    if (f < 110) return { cobre: smooth(82, 106, f), abre: 0 };
    return { cobre: 1, abre: smooth(114, 146, f) };
  }
  if (f < 263) return { cobre: f < 200 ? 1 : 0, abre: smooth(160, 194, f) };
  if (f >= 1325) return { cobre: f < 1385 ? 1 : 0, abre: smooth(1338, 1374, f) };
  return { cobre: 0, abre: 0 };
};

/** sopros de vapor em função do relógio do loop (tau): sobem em 7 quadros e caem em 16; valem 0 em tau = 0,
 * então o quadro 0 e o 1499 continuam idênticos. Dão eventos grandes nos trechos calmos da pimenta (emenda do loop). */
const sopro = (tau: number) =>
  [14, -20, -76].reduce((s, c) => s + (tau < c ? smooth(c - 7, c, tau) : 1 - smooth(c, c + 16, tau)), 0);

/** estado do cenário da pimenta (S01 e S10). tau = 0 no quadro 0 e no quadro 1499 (emenda exata do loop) */
export const estadoPimenta = (f: number) => {
  const sp = sopro(f < 158 ? f : f - 1499);
  if (f < 158) {
    return {
      tau: f,
      qtd: 0.6 + 0.25 * smooth(42, 72, f) + 0.15 * sp,
      dens: 1 + 0.6 * smooth(42, 72, f) + 0.9 * sp,
      espiral: 1.6 + 1.6 * smooth(42, 72, f),
      varre: EASE_CAM(clamp((f - 21) / 30)),
      gota: smooth(21, 58, f),
      gotaEscala: 1,
      giro: 0,
    };
  }
  return {
    tau: f - 1499,
    qtd: 0.6 + 0.25 * (1 - smooth(1395, 1455, f)) + 0.15 * sp,
    dens: 1 + 0.6 * (1 - smooth(1395, 1455, f)) + 0.9 * sp,
    espiral: 1.6 + 1.6 * (1 - smooth(1395, 1455, f)),
    varre: 1 - EASE_CAM(clamp((f - 1415) / 28)),
    gota: 0,
    gotaEscala: smooth(1432, 1468, f),
    giro: 0,
  };
};

/** pulso que viaja ao longo de uma linha (u de a para b entre f0 e f1); -9 fora da janela */
export const pulso = (f: number, f0: number, f1: number, a = 0, b = 1) => (f < f0 || f > f1 + 6 ? -9 : lerp(a, b, clamp((f - f0) / (f1 - f0))));

export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };
