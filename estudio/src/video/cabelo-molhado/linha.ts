// Linha do tempo do Short "cabelo-molhado", 60 fps, 1590 quadros. Quadro = round(s x 60). Cortes, transições e batidas vêm do
// pedido; tudo aqui é função pura do quadro. No quarto, 1 unidade = ~6 cm; nos macros a escala é a do fio.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1590;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [132, 230, 347, 515, 655, 785, 975, 1094, 1296, 1444];
export const NOMES = ["S01", "S01B", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T0", ini: 135, fim: 168, desc: "leve órbita de 15 graus e pequeno recuo" },
  { id: "T1", ini: 233, fim: 278, desc: "push-in até o macro do fio" },
  { id: "T2", ini: 350, fim: 397, desc: "a câmera atravessa a cutícula e entra dentro do fio" },
  { id: "T3", ini: 518, fim: 571, desc: "a câmera recua e orbita até a vista de cima do travesseiro" },
  { id: "T4", ini: 658, fim: 697, desc: "push-in e leve órbita de 10 graus até o macro dos fios" },
  { id: "T5", ini: 788, fim: 841, desc: "a câmera recua do macro e desce até o corte do couro cabeludo" },
  { id: "T6", ini: 978, fim: 1012, desc: "push-in até o macro do couro entre os fios" },
  { id: "T7", ini: 1097, fim: 1143, desc: "a câmera recua e orbita até mostrar a mecha e o calendário" },
  { id: "T8", ini: 1299, fim: 1333, desc: "pequeno travelling lateral até a toalha" },
  { id: "T9", ini: 1447, fim: 1506, desc: "órbita e recuo até o enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
/** alvo, distância, azimute, elevação, abertura (px de desfoque) e ajuste do foco em relação ao alvo */
export const K = (alvo: V3, d: number, az: number, el: number, ab = 14, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
/** mistura de câmeras; a distância anda em escala logarítmica (zoom uniforme) */
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0.05, 0.95, -0.35], 17.6, 0, 40, 15, -0.2);
const V0 = 0.07 / 132; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam): Cam => {
  const t = TRANS[i], a = CORTES[i], b = CORTES[i + 1] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), k);
};
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S01B": return plano(f, 0, K([0.55, 1.05, -0.2], 13.0, 6, 40), K([0.55, 1.25, -0.9], 18.2, 19, 33), K([0.55, 1.25, -0.9], 16.9, 22, 32));
    case "S02": return plano(f, 1, K([0, 0, 0], 25, -16, 10, 12, -1), K([0, 0.05, 0.2], 13.6, -4, 3, 12, -1), K([0, 0.05, 0.2], 11.6, 4, 0, 12, -1));
    case "S03": return plano(f, 2, K([0, 0, 0], 27, 14, 8, 10, -4.5), K([0, 0.1, -0.4], 15.6, -5, 3, 13, 0.2), K([0, 0.1, -0.4], 13.4, 7, -2, 13, 0.2));
    case "S04": return plano(f, 3, K([0.2, 0.7, -0.2], 11.5, -30, 34, 14, -0.2), K([0.10, 0.8, -1.35], 19.6, -8, 50, 12, 0.4), K([0.10, 0.8, -1.25], 18.2, 2, 48, 12, 0.4));
    case "S05": return plano(f, 4, K([0, 0.9, -1.0], 18.5, -15, 41, 12, -0.3), K([0.05, 0.95, -1.25], 13.6, -5, 47, 15, 0.1), K([0.05, 0.95, -1.15], 12.2, 3, 44, 15, 0.1));
    case "S06": return plano(f, 5, K([0.3, 1.0, -0.6], 11, -11, 28, 13, 0), K([0.1, 0.05, -0.4], 23.0, 2, 9, 12, -0.6), K([0.1, 0.05, -0.4], 21.0, 9, 8, 12, -0.6));
    case "S07": return plano(f, 6, K([0.1, 0.4, -1.4], 14.6, 3, 28, 13, 0), K([0.15, 0.35, -2.2], 10.4, -5, 40, 15, 0), K([0.15, 0.35, -2.2], 9.0, 4, 42, 15, 0));
    case "S08": return plano(f, 7, K([0.0, 0.8, 0.0], 13.2, 14, 44, 14, -0.2), K([0.75, 1.95, -0.55], 20.4, -7, 35, 11, -0.4), K([0.80, 1.85, -0.55], 18.6, -2, 34, 11, -0.4));
    case "S09": return plano(f, 8, K([-2.4, 1.0, -0.3], 17.4, -9, 42, 14, -0.2), K([0.30, 1.45, -0.45], 18.0, 1, 40, 13, -0.2), K([0.45, 1.45, -0.45], 16.6, 6, 39, 13, -0.2));
    default: { const t = TRANS[9]; return mixCam(K([-0.1, 0.9, 0.2], 12.8, 24, 34, 15, -0.2), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (18,69 s = 1121) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1121;
export const zoomPunch = (f: number) => (f < 1094 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1094, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 24, o: "uma gota escorre por um fio e cai no travesseiro" },
  { f: 54, o: "a mancha de umidade cresce no tecido e GRIPE? pulsa" },
  { f: 84, o: "novas gotas brilham ao longo dos fios" },
  { f: 114, o: "os fios molhados se agrupam em mechas úmidas" },
  { f: 150, o: "o X coral risca o ícone da gripe e entra NÃO É GRIPE" },
  { f: 180, o: "vírus estilizados passam ao fundo e entra GRIPE É VÍRUS" },
  { f: 208, o: "as gotas continuam escorrendo pelos fios" },
  { f: 257, o: "gotículas de água entram no fio" },
  { f: 284, o: "o fio incha, as escamas se levantam e entra MOLHADO, MAIS FRÁGIL" },
  { f: 314, o: "o fio é puxado e estica mais do que um fio seco" },
  { f: 335, o: "as escamas levantadas brilham" },
  { f: 379, o: "as fibras paralelas com as pontes azul-claras aparecem" },
  { f: 406, o: "moléculas de água entram entre as fibras e entra A ÁGUA ENFRAQUECE AS LIGAÇÕES" },
  { f: 437, o: "as primeiras pontes se soltam" },
  { f: 468, o: "mais pontes se soltam, as fibras ficam desalinhadas" },
  { f: 496, o: "as fibras soltas se mexem de leve" },
  { f: 546, o: "a mecha molhada sobre o travesseiro, a lua no canto" },
  { f: 574, o: "a mecha desliza para um lado e entra A NOITE TODA NO TRAVESSEIRO" },
  { f: 605, o: "a mecha desliza para o outro lado" },
  { f: 634, o: "brilhos curtos de atrito onde os fios raspam" },
  { f: 682, o: "os fios roçando no tecido, escamas levantadas" },
  { f: 709, o: "um fio estica e afina no meio e entra O ATRITO PODE QUEBRAR" },
  { f: 735, o: "o fio se parte" },
  { f: 762, o: "outro fio abre a ponta em duas (ponta dupla)" },
  { f: 816, o: "o corte do couro cabeludo com os fios saindo" },
  { f: 844, o: "o travesseiro encosta por cima e entra ÚMIDO E ABAFADO" },
  { f: 874, o: "a umidade azul-clara fica presa entre o couro e o travesseiro" },
  { f: 905, o: "o vapor quente sobe devagar" },
  { f: 935, o: "o relógio gira os ponteiros e entra POR HORAS" },
  { f: 960, o: "a umidade presa brilha" },
  { f: 1003, o: "os primeiros micro-organismos aparecem na umidade" },
  { f: 1030, o: "eles se multiplicam e entra FUNGOS E CASPA" },
  { f: 1058, o: "escamas claras soltas aparecem entre os fios" },
  { f: 1079, o: "a música cai à metade" },
  { f: 1125, o: "uma noite: a mecha quase intacta, lua no canto e entra UMA NOITE NÃO CAUSA INFECÇÃO" },
  { f: 1156, o: "o calendário de papel entra deslizando" },
  { f: 1186, o: "a primeira noite é marcada no calendário" },
  { f: 1214, o: "mais noites marcadas, um fio quebrado e entra O RISCO ESTÁ EM REPETIR" },
  { f: 1241, o: "mais noites, mais fios quebrados e pontas duplas" },
  { f: 1271, o: "escamas discretas, o calendário com várias noites marcadas" },
  { f: 1324, o: "a mecha sobre a toalha, a toalha absorvendo a água" },
  { f: 1352, o: "a mancha de umidade diminui e entra SEQUE ANTES DE DEITAR" },
  { f: 1379, o: "o secador entra deslizando, a distância da mecha" },
  { f: 1407, o: "o ar morno seca os fios, as gotas somem" },
  { f: 1429, o: "os fios se soltam, brilhantes e alinhados" },
  { f: 1472, o: "a câmera chega ao enquadramento do quadro 0" },
  { f: 1500, o: "as gotas escorrendo, como no quadro 0" },
  { f: 1528, o: "estado do quadro 0, texto-gancho cheio" },
  { f: 1556, o: "uma gota escorre por um fio, igual ao quadro 0" },
  { f: 1577, o: "a mancha de umidade abrindo, igual ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return r; };
