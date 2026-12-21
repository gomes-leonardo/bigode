// Linha do tempo do Short "o sabonete sujo ainda limpa?", 60 fps, 1590 quadros. Quadro = round(s x 60).
// Cortes, planos, transições de câmera (T1..T9) e batidas vêm do pedido; tudo aqui é função pura do quadro.
import * as THREE from "three";
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import { BICO, CENTRO_SABAO, MAOS, RALO } from "../../../kit/sabonete/banheiro";
import voz from "./tempo/voice.json";

export const FPS = 60;
export const TOTAL = 1590;
export const q = (s: number) => Math.round(s * FPS);

export type Linha = { id: number; texto: string; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as Linha[];

export const CORTES = [164, 337, 490, 600, 797, 918, 1036, 1243, 1406];
export const PLANOS = [
  { id: "S01", ini: 0, fim: 163 },
  { id: "S02", ini: 164, fim: 336 },
  { id: "S03", ini: 337, fim: 489 },
  { id: "S04", ini: 490, fim: 599 },
  { id: "S05", ini: 600, fim: 796 },
  { id: "S06", ini: 797, fim: 917 },
  { id: "S07", ini: 918, fim: 1035 },
  { id: "S08", ini: 1036, fim: 1242 },
  { id: "S09", ini: 1243, fim: 1405 },
  { id: "S10", ini: 1406, fim: 1589 },
];
export const planoDe = (f: number) => PLANOS.findIndex((p) => f >= p.ini && f <= p.fim);

export const TRANS = [
  { id: "T1", ini: 167, fim: 218, desc: "a câmera sai do mundo microscópico (rente à superfície do sabonete) e recua até o sabonete na saboneteira" },
  { id: "T2", ini: 364, fim: 445, desc: "dolly para dentro, entre as moléculas" },
  { id: "T3", ini: 490, fim: 562, desc: "push-in lento até a cabeça azul-céu" },
  { id: "T4", ini: 629, fim: 739, desc: "a câmera acompanha a cauda até a pele, depois órbita de 25 graus" },
  { id: "T5", ini: 825, fim: 878, desc: "recuo das mãos para o micro da pele (a câmera entra na espuma e sai no micro)" },
  { id: "T6", ini: 947, fim: 1001, desc: "órbita de 30 graus em volta da bolha" },
  { id: "T7", ini: 1067, fim: 1184, desc: "recuo do micro para as mãos sob a torneira, depois dolly acompanhando a água para o ralo" },
  { id: "T8", ini: 1247, fim: 1314, desc: "recuo e órbita de 30 graus saindo do ralo para a saboneteira" },
  { id: "T9", ini: 1409, fim: 1498, desc: "aproximação até o close do sabonete do quadro 0 (loop)" },
];

/** batidas escritas no pedido (quadros) — servem para a conta de eventos por janela */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 0, o: "S01 quadro 0 em ação: gota escorrendo, bolhas brilhando, gancho cheio" },
  { f: 104, o: "S01 bolha de vidro limpa passa na frente da lente" },
  { f: 842, o: "S06 bolha de vidro limpa passa na frente da lente" },
  { f: 20, o: "S01 bolha de vidro limpa passa na frente da lente" },
  { f: 50, o: "S01 bolha de vidro limpa passa na frente da lente" },
  { f: 140, o: "S01 bolha de vidro limpa passa na frente da lente" },
  { f: 222, o: "S02 bolha de vidro limpa passa na frente da lente" },
  { f: 244, o: "S02 bolha de vidro limpa passa na frente da lente" },
  { f: 268, o: "S02 bolha de vidro limpa passa na frente da lente" },
  { f: 315, o: "S02 bolha de vidro limpa passa na frente da lente" },
  { f: 365, o: "S03 bolha de vidro limpa passa na frente da lente" },
  { f: 430, o: "S03 bolha de vidro limpa passa na frente da lente" },
  { f: 450, o: "S03 bolha de vidro limpa passa na frente da lente" },
  { f: 690, o: "S05 bolha de vidro limpa passa na frente da lente" },
  { f: 760, o: "S05 bolha de vidro limpa passa na frente da lente" },
  { f: 945, o: "S07 bolha de vidro limpa passa na frente da lente" },
  { f: 1010, o: "S07 bolha de vidro limpa passa na frente da lente" },
  { f: 1215, o: "S08 bolha de vidro limpa passa na frente da lente" },
  { f: 1300, o: "S09 bolha de vidro limpa passa na frente da lente" },
  { f: 1350, o: "S09 bolha de vidro limpa passa na frente da lente" },
  { f: 1440, o: "S10 bolha de vidro limpa passa na frente da lente" },
  { f: 1470, o: "S10 bolha de vidro limpa passa na frente da lente" },
  { f: 1505, o: "S10 bolha de vidro limpa passa na frente da lente" },
  { f: 1540, o: "S10 bolha de vidro limpa passa na frente da lente" },
  { f: 1572, o: "S10 bolha de vidro limpa passa na frente da lente" },
  { f: 21, o: "S01 gota escorre pela lateral + brilho especular desliza" },
  { f: 42, o: "S01 bolha estoura, outras crescem" },
  { f: 63, o: "S01 o sabonete gira 8 graus" },
  { f: 78, o: "S01 câmera avança para a bolha grande" },
  { f: 102, o: "S01 a bolha envolve a lente" },
  { f: 126, o: "S01 a bolha abre no mundo das moléculas" },
  { f: 147, o: "S01 a câmera entra entre as moléculas" },
  { f: 167, o: "S02 T1 recua até a saboneteira" },
  { f: 191, o: "S02 poça balança + MOLHADO E ENCARDIDO" },
  { f: 221, o: "S02 manchas em destaque com contorno suave" },
  { f: 248, o: "S02 gotas pingam da borda" },
  { f: 278, o: "S02 órbita de 20 graus" },
  { f: 308, o: "S02 superfície dissolve em partículas" },
  { f: 340, o: "S03 moléculas entram flutuando" },
  { f: 364, o: "S03 T2 dolly para dentro" },
  { f: 391, o: "S03 molécula grande vem ao centro + DUAS PONTAS" },
  { f: 418, o: "S03 cabeça azul-céu pulsa" },
  { f: 445, o: "S03 cauda amarela ondula" },
  { f: 469, o: "S03 as outras se alinham ao fundo" },
  { f: 490, o: "S04 T3 push-in + zoom-punch" },
  { f: 517, o: "S04 cabeça vira para a água + GRUDA NA ÁGUA" },
  { f: 544, o: "S04 gotas se juntam em volta da cabeça" },
  { f: 568, o: "S04 cabeça cercada de água" },
  { f: 603, o: "S05 cauda ondula e aponta para a pele" },
  { f: 629, o: "S05 T4 acompanha a cauda" },
  { f: 656, o: "S05 pele em corte com gordura + GRUDA NA GORDURA" },
  { f: 683, o: "S05 caudas mergulham na gordura" },
  { f: 713, o: "S05 órbita de 25 graus" },
  { f: 739, o: "S05 micróbios aparecem + MICRÓBIOS ESCONDIDOS" },
  { f: 769, o: "S05 mais moléculas chegam" },
  { f: 800, o: "S06 mãos esfregam com espuma" },
  { f: 825, o: "S06 T5 recuo para o micro" },
  { f: 853, o: "S06 moléculas em círculo + CERCAM A SUJEIRA" },
  { f: 887, o: "S06 o círculo se fecha" },
  { f: 921, o: "S07 a bolha minúscula se fecha + BOLHAS MINÚSCULAS" },
  { f: 947, o: "S07 T6 órbita de 30 graus" },
  { f: 974, o: "S07 a bolha fica translúcida" },
  { f: 1004, o: "S07 outras bolhas se formam" },
  { f: 1039, o: "S08 a torneira abre" },
  { f: 1067, o: "S08 T7 recuo para as mãos" },
  { f: 1095, o: "S08 bolhas arrastadas + ÁGUA CORRENTE LEVA TUDO" },
  { f: 1126, o: "S08 espuma escorre" },
  { f: 1156, o: "S08 dolly para o ralo" },
  { f: 1184, o: "S08 manchas do sabonete escorrem + ATÉ O QUE VEIO DO SABONETE" },
  { f: 1215, o: "S08 tudo some pelo ralo" },
  { f: 1247, o: "S09 T8 recuo e órbita" },
  { f: 1275, o: "S09 mãos limpas + MESMO ENCARDIDO" },
  { f: 1307, o: "S09 nova espuma cresce" },
  { f: 1339, o: "S09 espuma cobre as manchas + CONTINUA LIMPANDO" },
  { f: 1374, o: "S09 brilho desliza pelas mãos" },
  { f: 1409, o: "S10 T9 aproximação" },
  { f: 1436, o: "S10 close do quadro 0 + LEMBRE:" },
  { f: 1468, o: "S10 chega ao enquadramento do quadro 0" },
  { f: 1498, o: "S10 gota escorre e brilho desliza" },
  { f: 1529, o: "S10 LEMBRE: sai" },
  { f: 1553, o: "S10 estado do quadro 0" },
];

export type Conj = "B" | "M";
export const OFFSET: Record<Conj, [number, number, number]> = { B: [0, 0, 0], M: [1000, 0, 0] };

export type V3 = [number, number, number];
export type Cam = { conj: Conj; alvo: V3; d: number; az: number; el: number; fov: number };
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  conj: t < 1 ? a.conj : b.conj,
  alvo: mix3(a.alvo, b.alvo, t),
  d: Math.exp(lerp(Math.log(a.d), Math.log(b.d), t)),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
  fov: lerp(a.fov, b.fov, t),
});
type Chave = { f: number; c: Cam; e?: "cam" | "suave" };
/** câmera por chaves: entre duas chaves usa a curva da chave de chegada (cam = cubic-bezier(0.45,0,0.15,1)) */
const porChaves = (f: number, ks: Chave[]): Cam => {
  if (f <= ks[0].f) return ks[0].c;
  for (let i = 1; i < ks.length; i++) {
    if (f <= ks[i].f) {
      const t = (f - ks[i - 1].f) / (ks[i].f - ks[i - 1].f);
      const k = ks[i].e === "suave" ? t * t * (3 - 2 * t) * 0.5 + t * 0.5 : EASE_CAM(t);
      return mixCam(ks[i - 1].c, ks[i].c, k);
    }
  }
  return ks[ks.length - 1].c;
};
const v = (p: THREE.Vector3, d: V3 = [0, 0, 0]): V3 => [p.x + d[0], p.y + d[1], p.z + d[2]];

// ------------------------------------------------------------------ quadro 0 (e o loop)
export const CAM0: Cam = { conj: "B", alvo: v(CENTRO_SABAO, [0.1, -0.6, -0.1]), d: 40, az: 22, el: 60, fov: 27 };
/** push-in contínuo do quadro 0: 1,00 -> 1,06 ao longo do S01 (a mesma velocidade fecha o loop no fim) */
const V0 = 0.06 / 163;
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });

// a bolha grande do mergulho (S01) fica na frente-direita da base do sabonete
export const BOLHA_MERGULHO = new THREE.Vector3();
export const setBolhaMergulho = (p: THREE.Vector3) => BOLHA_MERGULHO.copy(p);

// mundo micro: centro da micela principal
export const C0: V3 = [0, -3.4, 0];

export const camera = (f: number): Cam => {
  const pl = PLANOS[Math.max(0, planoDe(f))].id;
  switch (pl) {
    case "S01": {
      if (f < 114) {
        const base = camLoop(f);
        const fim: Cam = { conj: "B", alvo: v(BOLHA_MERGULHO, [0, 0.05, 0]), d: 3.4, az: 30, el: 30, fov: 30 };
        return mixCam(base, fim, EASE_CAM(clamp((f - 78) / (118 - 78))));
      }
      // já no mundo micro (a troca acontece com a lente coberta pela bolha)
      const a: Cam = { conj: "M", alvo: [0, 7.5, -3], d: 15, az: -6, el: 4, fov: 34 };
      const b: Cam = { conj: "M", alvo: [0.5, 7.0, -4], d: 7.6, az: 8, el: 2, fov: 34 };
      return mixCam(a, b, EASE_CAM(clamp((f - 104) / (172 - 104))));
    }
    case "S02":
      return porChaves(f, [
        { f: 164, c: { conj: "B", alvo: v(CENTRO_SABAO, [0.9, 1.25, 1.6]), d: 6.2, az: 20, el: 50, fov: 30 } },
        { f: 167, c: { conj: "B", alvo: v(CENTRO_SABAO, [0.9, 1.24, 1.6]), d: 6.1, az: 20, el: 50, fov: 30 }, e: "suave" },
        { f: 218, c: { conj: "B", alvo: [0.2, 4.6, 0.6], d: 34, az: -14, el: 33, fov: 30 } },
        { f: 278, c: { conj: "B", alvo: [0.2, 4.5, 0.6], d: 32.2, az: -12, el: 33, fov: 30 }, e: "suave" },
        { f: 308, c: { conj: "B", alvo: [0.2, 4.5, 0.6], d: 31.5, az: 8, el: 31, fov: 30 } },
        { f: 336, c: { conj: "B", alvo: [0.2, 4.4, 0.6], d: 27.5, az: 10, el: 30, fov: 30 }, e: "suave" },
      ]);
    case "S03":
      return porChaves(f, [
        { f: 337, c: { conj: "M", alvo: [0, 0.6, 0], d: 19.5, az: -12, el: 6, fov: 34 } },
        { f: 364, c: { conj: "M", alvo: [0, 0.6, 0], d: 18.2, az: -11, el: 6, fov: 34 }, e: "suave" },
        { f: 445, c: { conj: "M", alvo: [0, 0.3, 0], d: 9.6, az: 8, el: 5, fov: 34 } },
        { f: 489, c: { conj: "M", alvo: [0, 0.3, 0], d: 8.9, az: 10, el: 5, fov: 34 }, e: "suave" },
      ]);
    case "S04":
      return porChaves(f, [
        { f: 490, c: { conj: "M", alvo: [1.3, 0.6, 0], d: 8.2, az: 16, el: 8, fov: 34 } },
        { f: 562, c: { conj: "M", alvo: [0.7, 0.35, 0], d: 4.1, az: 22, el: 10, fov: 34 } },
        { f: 599, c: { conj: "M", alvo: [0.7, 0.35, 0], d: 3.75, az: 24, el: 10, fov: 34 }, e: "suave" },
      ]);
    case "S05":
      return porChaves(f, [
        { f: 600, c: { conj: "M", alvo: [-0.6, -1.4, 0], d: 6.0, az: 18, el: 4, fov: 34 } },
        { f: 629, c: { conj: "M", alvo: [-0.4, -1.8, 0], d: 6.4, az: 18, el: 4, fov: 34 }, e: "suave" },
        { f: 700, c: { conj: "M", alvo: [0, -4.2, -1], d: 13.5, az: 16, el: 30, fov: 34 } },
        { f: 739, c: { conj: "M", alvo: [0, -4.4, -1.5], d: 12.6, az: 41, el: 31, fov: 34 } },
        { f: 796, c: { conj: "M", alvo: [0, -4.4, -1.5], d: 11.8, az: 44, el: 31, fov: 34 }, e: "suave" },
      ]);
    case "S06": {
      if (f < 843)
        return porChaves(f, [
          { f: 797, c: { conj: "B", alvo: v(MAOS, [0, 0.5, 0]), d: 36, az: 10, el: 14, fov: 30 } },
          { f: 825, c: { conj: "B", alvo: v(MAOS, [0, 0.5, 0]), d: 31, az: 12, el: 14, fov: 30 }, e: "suave" },
          { f: 846, c: { conj: "B", alvo: v(MAOS, [0, 1.5, 1.5]), d: 2.0, az: 14, el: 16, fov: 30 } },
        ]);
      return porChaves(f, [
        { f: 836, c: { conj: "M", alvo: C0, d: 3.8, az: -4, el: 8, fov: 34 } },
        { f: 878, c: { conj: "M", alvo: C0, d: 8.6, az: 6, el: 10, fov: 34 } },
        { f: 917, c: { conj: "M", alvo: C0, d: 8.0, az: 8, el: 10, fov: 34 }, e: "suave" },
      ]);
    }
    case "S07":
      return porChaves(f, [
        { f: 918, c: { conj: "M", alvo: [C0[0], C0[1] + 0.2, C0[2]], d: 4.4, az: -32, el: 16, fov: 34 } },
        { f: 947, c: { conj: "M", alvo: [C0[0], C0[1] + 0.2, C0[2]], d: 4.2, az: -30, el: 15, fov: 34 }, e: "suave" },
        { f: 1001, c: { conj: "M", alvo: [C0[0], C0[1] + 0.3, C0[2]], d: 7.6, az: 17, el: 11, fov: 34 } },
        { f: 1035, c: { conj: "M", alvo: [C0[0], C0[1] + 0.4, C0[2] - 1], d: 10.5, az: 19, el: 12, fov: 34 }, e: "suave" },
      ]);
    case "S08":
      return porChaves(f, [
        { f: 1036, c: { conj: "B", alvo: v(MAOS, [2.6, 3.4, 1.0]), d: 8.5, az: 34, el: 18, fov: 30 } },
        { f: 1067, c: { conj: "B", alvo: v(MAOS, [2.4, 3.0, 1.0]), d: 7.6, az: 32, el: 18, fov: 30 }, e: "suave" },
        { f: 1120, c: { conj: "B", alvo: v(MAOS, [0, -1.5, 0]), d: 44, az: 12, el: 16, fov: 30 } },
        { f: 1156, c: { conj: "B", alvo: v(MAOS, [0, -2.5, 0]), d: 42, az: 10, el: 20, fov: 30 }, e: "suave" },
        { f: 1184, c: { conj: "B", alvo: v(RALO, [0, 1.0, 0]), d: 26, az: 6, el: 56, fov: 30 } },
        { f: 1242, c: { conj: "B", alvo: v(RALO, [0, 0.8, 0]), d: 21, az: 2, el: 60, fov: 30 }, e: "suave" },
      ]);
    case "S09":
      return porChaves(f, [
        { f: 1243, c: { conj: "B", alvo: v(RALO, [3, 9, 4]), d: 44, az: -26, el: 20, fov: 30 } },
        { f: 1247, c: { conj: "B", alvo: v(RALO, [3, 9, 4]), d: 44.5, az: -26, el: 20, fov: 30 }, e: "suave" },
        { f: 1314, c: { conj: "B", alvo: [-2.5, 8.8, 0], d: 60, az: 4, el: 22, fov: 30 } },
        { f: 1405, c: { conj: "B", alvo: [-2.2, 8.4, 0], d: 54, az: 7, el: 23, fov: 30 }, e: "suave" },
      ]);
    default: {
      // S10: de longe e de lado volta ao enquadramento do quadro 0 (mesma velocidade do push-in)
      const a: Cam = { conj: "B", alvo: v(CENTRO_SABAO, [-1.0, 1.5, -1.0]), d: 62, az: -38, el: 16, fov: 30 };
      if (f < 1409) return { ...a, d: a.d - 0.4 * (f - 1406) };
      const a2 = { ...a, d: a.d - 1.2 };
      return mixCam(a2, camLoop(f - 1589), EASE_CAM(clamp((f - 1409) / (1498 - 1409))));
    }
  }
};

/** bolha cobrindo a lente nas trocas de mundo (S01 mergulho e T5): cobre (0..1) e abre (0..1) */
export const lente = (f: number) => {
  if (f >= 76 && f < 164) return { cobre: smooth(78, 110, f), abre: f < 115 ? 0 : smooth(115, 152, f) };
  if (f >= 808 && f < 918) return { cobre: smooth(810, 841, f), abre: f < 845 ? 0 : smooth(845, 880, f) };
  return { cobre: 0, abre: 0 };
};
/** mundo visível: troca com a lente coberta */
export const conjEm = (f: number): Conj => {
  if (f < 114) return "B";
  if (f < 164) return "M";
  if (f < 337) return "B";
  if (f < 797) return "M";
  if (f < 843) return "B";
  if (f < 1036) return "M";
  return "B";
};

/** zoom-punch único (2D): 1,10 -> 1,00 em 12 quadros no corte de 490 */
export const zoomPunch = (f: number) => (f >= 490 && f < 502 ? 1.1 - 0.1 * EASE_OBJ((f - 490) / 12) : 1);

/** relógio dos efeitos periódicos: tau = 0 no quadro 0 e no 1589 (emenda exata do loop) */
export const tauDe = (f: number) => (f >= 1406 ? f - 1589 : f);

/** bolhas desfocadas que atravessam a frente da lente (objeto entrando/saindo): quadro do meio, lado e tamanho */
export const PASSANTES: { f: number; x0: number; y0: number; x1: number; y1: number; r: number; dur: number }[] = [
  { f: 20, x0: 0.25, y0: -0.3, x1: 0.5, y1: 1.3, r: 0.36, dur: 22 },
  { f: 50, x0: 0.78, y0: -0.3, x1: 0.48, y1: 1.3, r: 0.32, dur: 22 },
  { f: 104, x0: 0.65, y0: -0.3, x1: 0.4, y1: 1.3, r: 0.34, dur: 22 },
  { f: 842, x0: 0.3, y0: -0.3, x1: 0.55, y1: 1.3, r: 0.36, dur: 24 },
  { f: 140, x0: 0.3, y0: -0.3, x1: 0.5, y1: 1.3, r: 0.38, dur: 24 },
  { f: 222, x0: 0.72, y0: -0.3, x1: 0.47, y1: 1.3, r: 0.36, dur: 22 },
  { f: 244, x0: -0.35, y0: 0.6, x1: 1.35, y1: 0.35, r: 0.32, dur: 28 },
  { f: 268, x0: 0.2, y0: -0.3, x1: 0.5, y1: 1.3, r: 0.34, dur: 22 },
  { f: 315, x0: 0.8, y0: -0.3, x1: 0.6, y1: 1.3, r: 0.4, dur: 24 },
  { f: 365, x0: 0.35, y0: -0.3, x1: 0.65, y1: 1.3, r: 0.36, dur: 22 },
  { f: 430, x0: 0.7, y0: -0.3, x1: 0.4, y1: 1.3, r: 0.38, dur: 24 },
  { f: 450, x0: 0.15, y0: -0.3, x1: 0.35, y1: 1.3, r: 0.3, dur: 20 },
  { f: 690, x0: 0.3, y0: -0.3, x1: 0.65, y1: 1.3, r: 0.38, dur: 24 },
  { f: 760, x0: 0.75, y0: -0.3, x1: 0.45, y1: 1.3, r: 0.36, dur: 22 },
  { f: 945, x0: 0.25, y0: -0.3, x1: 0.55, y1: 1.3, r: 0.38, dur: 24 },
  { f: 1010, x0: 0.8, y0: -0.3, x1: 0.55, y1: 1.3, r: 0.34, dur: 22 },
  { f: 1215, x0: 0.3, y0: -0.3, x1: 0.55, y1: 1.3, r: 0.36, dur: 22 },
  { f: 1300, x0: 0.7, y0: -0.3, x1: 0.4, y1: 1.3, r: 0.38, dur: 24 },
  { f: 1350, x0: 0.25, y0: -0.3, x1: 0.55, y1: 1.3, r: 0.34, dur: 22 },
  { f: 1440, x0: 0.75, y0: -0.3, x1: 0.5, y1: 1.3, r: 0.38, dur: 24 },
  { f: 1470, x0: 0.3, y0: -0.3, x1: 0.6, y1: 1.3, r: 0.34, dur: 22 },
  { f: 1505, x0: 1.35, y0: 0.3, x1: -0.35, y1: 0.5, r: 0.3, dur: 28 },
  { f: 1540, x0: 0.7, y0: -0.3, x1: 0.4, y1: 1.3, r: 0.36, dur: 22 },
  { f: 1572, x0: -0.35, y0: 0.65, x1: 1.35, y1: 0.8, r: 0.28, dur: 24 },
];

export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp, BICO };
