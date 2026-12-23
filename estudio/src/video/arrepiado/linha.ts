// Linha do tempo do Short "arrepiado", 60 fps, 1590 quadros. Quadro = round(s x 60).
// Cortes, transições de câmera (T1..T10) e batidas vêm do pedido; tudo aqui é função pura do quadro.
import {
  clamp,
  EASE_CAM,
  EASE_OBJ,
  lerp,
  mola,
  smooth,
} from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1590;
export type LinhaVoz = {
  id: number;
  t0: number;
  t1: number;
  palavras: { w: string; t0: number; t1: number }[];
};
export const VOZ = voz as LinhaVoz[];
export const CORTES = [177, 314, 497, 631, 806, 949, 1053, 1160, 1340, 1443];
export const planoDe = (f: number) => 1 + CORTES.filter((c) => f >= c).length;

export const TRANS = [
  {
    id: "T1",
    ini: 180,
    fim: 231,
    desc: "a câmera sobe e orbita 25 graus até mostrar o braço com o fone e as notas ao fundo",
  },
  {
    id: "T2",
    ini: 317,
    fim: 374,
    desc: "a câmera mergulha da superfície da pele até o corte lateral do folículo",
  },
  {
    id: "T3",
    ini: 500,
    fim: 551,
    desc: "a câmera sai do corte e desce rente à superfície, em ângulo rasante",
  },
  {
    id: "T4",
    ini: 634,
    fim: 691,
    desc: "a câmera recua do macro do pelo e chega ao gato em plano médio",
  },
  {
    id: "T5",
    ini: 809,
    fim: 866,
    desc: "dolly de volta ao braço humano em macro",
  },
  {
    id: "T6",
    ini: 952,
    fim: 997,
    desc: "descida e dolly para dentro do corte da pele",
  },
  { id: "T7", ini: 1056, fim: 1095, desc: "push-in curto para o folículo" },
  {
    id: "T8",
    ini: 1163,
    fim: 1220,
    desc: "a câmera sobe do braço e chega ao cérebro translúcido",
  },
  { id: "T9", ini: 1343, fim: 1388, desc: "recuo para o braço em macro" },
  {
    id: "T10",
    ini: 1446,
    fim: 1515,
    desc: "órbita e recuo até o enquadramento do quadro 0 (loop)",
  },
];

export type V3 = [number, number, number];
export type Cam = {
  alvo: V3;
  d: number;
  az: number;
  el: number;
  rol: number;
  fov: number;
  ab: number;
  df: number;
};
/** alvo, distância, azimute, elevação, rolagem (graus), fov, abertura (px de desfoque) e ajuste do foco em relação ao alvo */
export const K = (
  alvo: V3,
  d: number,
  az: number,
  el: number,
  rol = 0,
  fov = 26,
  ab = 26,
  df = 0,
): Cam => ({ alvo, d, az, el, rol, fov, ab, df });
export const posDe = (c: Cam): V3 => {
  const a = (c.az * Math.PI) / 180,
    e = (c.el * Math.PI) / 180;
  return [
    c.alvo[0] + c.d * Math.sin(a) * Math.cos(e),
    c.alvo[1] + c.d * Math.sin(e),
    c.alvo[2] + c.d * Math.cos(a) * Math.cos(e),
  ];
};
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3,
  d: lerp(a.d, b.d, t),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
  rol: lerp(a.rol, b.rol, t),
  fov: lerp(a.fov, b.fov, t),
  ab: lerp(a.ab, b.ab, t),
  df: lerp(a.df, b.df, t),
});

// ------------------------------------------------------------------ quadro 0 (e o loop)
export const CAM0 = K([-0.02, 0.6, 0.36], 5.6, 6, 30, -17, 26, 22, -0.34);
const V0 = 0.07 / 177; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({
  ...CAM0,
  d: CAM0.d / (1 + V0 * tau),
});

/** plano: deriva suave de A até B durante o plano + a transição marcada (ease da câmera) */
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam): Cam => {
  const t = TRANS[i - 2],
    a = CORTES[i - 2],
    b = CORTES[i - 1] ?? TOTAL;
  const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)));
  const der = clamp((f - a) / (b - a));
  return mixCam(ini, mixCam(fim, fim2, der), k);
};
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case 1:
      return mixCam(
        camLoop(f),
        K([0.5, 0.72, 0.38], 4.75, 13, 25, -14, 26, 26, -0.36),
        smooth(126, 205, f),
      );
    case 2:
      return plano(
        f,
        2,
        K([0.15, 0.7, 0.2], 5.2, 21.5, 19, -9, 26, 22, -0.3),
        K([0.05, 1.28, 0.0], 6.9, -1, 21, -6, 26, 17, -0.35),
        K([0.05, 1.28, 0.0], 6.5, -4, 21, -6, 26, 17, -0.35),
      );
    case 3:
      return plano(
        f,
        3,
        K([0.1, 0.1, -0.45], 7.2, 12, 32, -4, 26, 16),
        K([-0.05, -0.62, 0.0], 11.2, 7, 8, 0, 26, 12),
        K([0.0, -0.52, 0.0], 10.0, 3, 7, 0, 26, 12),
      );
    case 4:
      return plano(
        f,
        4,
        K([0.05, -0.35, -0.1], 8.0, -4, 13, 0, 26, 12),
        K([0.04, 0.46, -1.55], 5.0, -27, 12, 0, 26, 24),
        K([0.04, 0.4, -1.55], 4.4, -33, 10, 0, 26, 26),
      );
    case 5:
      return plano(
        f,
        5,
        K([0.2, 1.22, 0.05], 8.0, -14, 20, 0, 10, 16),
        K([0.02, 0.86, 0.1], 12.3, -30, 14, 0, 26, 16),
        K([0.02, 0.84, 0.1], 11.5, -35, 13, 0, 26, 16),
      );
    case 6:
      return plano(
        f,
        6,
        K([-0.3, 0.95, 0.1], 9.5, -20, 24, 6, 26, 18),
        K([0.0, 1.06, 0.08], 4.9, 6, 13, 5, 26, 20, -0.25),
        K([0.0, 1.06, 0.08], 4.5, 9, 13, 5, 26, 20, -0.25),
      );
    case 7:
      return plano(
        f,
        7,
        K([0.25, -0.3, -0.2], 10.6, 14, 25, 0, 26, 12),
        K([0.12, -1.0, 0.0], 10.2, 9, 8, 0, 26, 12),
        K([0.12, -1.02, 0.0], 9.6, 6, 8, 0, 26, 12),
      );
    case 8:
      return plano(
        f,
        8,
        K([0.2, -1.05, 0.0], 8.6, -8, 6, 0, 26, 12),
        K([0.2, -1.18, 0.0], 6.7, -3, 5, 0, 26, 14),
        K([0.16, -1.26, 0.0], 6.2, 0, 5, 0, 26, 14),
      );
    case 9:
      return plano(
        f,
        9,
        K([0.0, -1.35, 0.3], 5.6, 14, 20, 0, 26, 16),
        K([0.0, -0.42, 0.0], 9.8, 0, 6, 0, 26, 14),
        K([0.0, -0.4, 0.0], 9.0, -8, 5, 0, 26, 14),
      );
    case 10:
      return plano(
        f,
        10,
        K([0.2, 0.95, 0.1], 3.4, 20, 18, 8, 26, 26, -0.2),
        K([0.0, 1.05, 0.1], 5.9, 2, 20, 9, 26, 20, -0.3),
        K([0.0, 1.05, 0.1], 5.5, -2, 20, 9, 26, 20, -0.3),
      );
    default: {
      const t = TRANS[9];
      return mixCam(
        K([0.35, 0.86, 0.22], 4.3, 27, 20, -5, 26, 28, -0.25),
        camLoop(f - 1590),
        EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))),
      );
    }
  }
};

/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (1080) desce 1,10 -> 1,00 em 12 quadros */
export const zoomPunch = (f: number) =>
  f < 1062 || f >= 1092
    ? 1
    : f < 1080
      ? 1 + 0.1 * smooth(1062, 1080, f)
      : 1.1 - 0.1 * EASE_OBJ((f - 1080) / 12);
/** relógio dos efeitos periódicos: o período tem de dividir 1590 */
export const ciclo = (f: number, periodo: number, fase = 0) =>
  (((f / periodo + fase) % 1) + 1) % 1;
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 24, o: "a onda de arrepio avança pela pele" },
  { f: 51, o: "novas bolinhas sobem atrás da onda" },
  { f: 78, o: "brilho frio corre pelos pelos em pé" },
  { f: 105, o: "a onda chega à ponta do braço" },
  { f: 132, o: "a câmera desliza rasante com a onda" },
  { f: 156, o: "a onda recomeça da esquerda" },
  { f: 204, o: "fone e notas douradas surgem pulsando" },
  { f: 234, o: "a onda corre e entra UMA MÚSICA TAMBÉM ARREPIA" },
  { f: 264, o: "as bolinhas aparecem no braço" },
  { f: 291, o: "notas pulsam e brilho dourado corre nos pelos" },
  { f: 344, o: "o corte mostra o folículo e o pelo inclinado" },
  {
    f: 374,
    o: "contorno menta destaca o músculo e entra UM MÚSCULO MINÚSCULO",
  },
  { f: 404, o: "o músculo contrai" },
  { f: 434, o: "o folículo é puxado e o pelo gira" },
  { f: 464, o: "pelo em pé e troca de texto" },
  { f: 527, o: "o pelo repuxa a pele" },
  { f: 554, o: "a bolinha se forma e entra A PELE VIRA BOLINHA" },
  { f: 581, o: "as outras bolinhas sobem em sequência" },
  { f: 608, o: "luz rasante reforça as sombras" },
  { f: 661, o: "o pelo do gato começa a eriçar nas costas" },
  { f: 691, o: "pelagem volumosa e NOS BICHOS PELUDOS" },
  { f: 721, o: "camada de ar laranja e PRENDE AR" },
  { f: 751, o: "partículas de calor presas entre os fios" },
  { f: 781, o: "a camada pulsa e entra GUARDA CALOR" },
  { f: 836, o: "os pelos do braço sobem e entra EM NÓS" },
  { f: 866, o: "camada de ar fina sobre a pele" },
  { f: 896, o: "o calor escapa para cima e entra QUASE NÃO ESQUENTA" },
  { f: 926, o: "tom frio passa pela pele" },
  { f: 976, o: "o nervo amarelo aparece enrolado e entra O MESMO NERVO" },
  { f: 1006, o: "o pulso corre até o músculo" },
  { f: 1030, o: "o músculo contrai e o pelo levanta" },
  {
    f: 1080,
    o: "o ramo toca as células-tronco e entra CÉLULAS DO CRESCIMENTO",
  },
  { f: 1110, o: "o pulso desce e as células acendem em menta" },
  { f: 1137, o: "a raiz do pelo ganha brilho novo" },
  { f: 1190, o: "notas douradas entram no cérebro" },
  { f: 1220, o: "a região central acende e entra DOPAMINA" },
  { f: 1250, o: "partículas douradas se espalham" },
  { f: 1280, o: "o mini braço também arrepia" },
  { f: 1310, o: "pulso dourado no centro" },
  { f: 1367, o: "pelos e bolinhas em luz quente" },
  {
    f: 1394,
    o: "brilho dourado corre pelo braço e entra O QUANTO ELA TE TOCOU",
  },
  { f: 1421, o: "as notas pulsam" },
  { f: 1473, o: "a onda recomeça da esquerda" },
  { f: 1503, o: "a câmera chega ao enquadramento do quadro 0" },
  { f: 1533, o: "novas bolinhas atrás da onda" },
  { f: 1563, o: "estado do quadro 0 com o gancho completo" },
  { f: 1581, o: "imagem idêntica ao quadro 0" },
];
