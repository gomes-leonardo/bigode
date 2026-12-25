// Linha do tempo do Short "parar-de-piscar", 60 fps, 1590 quadros. Quadro = round(s x 60). Cortes, transições e batidas vêm do
// pedido; tudo aqui é função pura do quadro. 1 unidade = raio do globo (~1,2 cm).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1590;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [185, 394, 574, 712, 854, 1049, 1202, 1320, 1441];
export const planoDe = (f: number) => 1 + CORTES.filter((c) => f >= c).length;
export const TRANS = [
  { id: "T1", ini: 188, fim: 240, desc: "a câmera orbita 25 graus para o lado e mostra o olho em três quartos" },
  { id: "T2", ini: 397, fim: 454, desc: "a câmera sai da vista de frente e orbita até o corte lateral" },
  { id: "T3", ini: 577, fim: 623, desc: "a câmera volta da lateral para a frente e recua um pouco" },
  { id: "T4", ini: 715, fim: 763, desc: "push-in e leve órbita de 10 graus até o macro da córnea" },
  { id: "T5", ini: 857, fim: 912, desc: "a câmera recua do macro e orbita até a frente" },
  { id: "T6", ini: 1052, fim: 1103, desc: "a câmera atravessa a pupila para dentro do olho (e volta para fora em 1104-1170)" },
  { id: "T7", ini: 1205, fim: 1243, desc: "pequeno recuo e órbita de 10 graus" },
  { id: "T8", ini: 1323, fim: 1357, desc: "pequeno travelling lateral" },
  { id: "T9", ini: 1444, fim: 1503, desc: "órbita e recuo até o enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; rol: number; fov: number; ab: number; df: number };
/** alvo, distância, azimute, elevação, abertura (px de desfoque) e ajuste do foco em relação ao alvo */
export const K = (alvo: V3, d: number, az: number, el: number, ab = 14, df = -0.3, fov = 26): Cam => ({ alvo, d, az, el, rol: 0, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
/** mistura de câmeras; a distância anda em escala logarítmica (zoom uniforme) */
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), rol: 0, fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0, 0.08, 0.55], 7.9, 0, 0, 14, -0.3);
const V0 = 0.07 / 185; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam): Cam => {
  const t = TRANS[i - 2], a = CORTES[i - 2], b = CORTES[i - 1] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), k);
};
export const DENTRO = 0.86; // distância até o plano da íris quando a pupila enche o quadro
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case 1: return camLoop(f);
    case 2: return plano(f, 2, K([0, 0.05, 0.5], 9.6, -4, 7), K([0.02, 0.08, 0.5], 7.0, 18.5, 5), K([0.04, 0.08, 0.5], 6.5, 23, 3));
    case 3: return plano(f, 3, K([0, 0, 0.1], 9.0, 19.5, 9, 0), K([0, 0.05, 0.36], 10.4, 40, 8, 0), K([0, 0.05, 0.31], 9.8, 78, 5, 0));
    case 4: return plano(f, 4, K([0, 0, 0.3], 6.9, 25, 8), K([0, 0.03, 0.3], 8.7, 6, 4), K([0, 0.03, 0.3], 8.1, -2, 2));
    case 5: return plano(f, 5, K([0.9, -0.1, 0], 25, -16, 16, 12, 0), K([0.1, 0.25, 0], 14.6, -7, 9, 12, -0.6), K([-0.1, 0.25, 0], 13.2, -2, 8, 12, -0.6));
    case 6: return plano(f, 6, K([0.30, 0.04, 0.95], 2.2, 30, 14, 16, -0.05), K([0, 0.03, 0.9], 3.7, 7, 3, 12, -0.1), K([0, 0.02, 0.9], 3.35, 0, 1, 12, -0.1));
    case 7: {
      const fora = K([0, 0.02, 0.8], 4.6, 9, 3, 12, -0.1), den = K([0, 0, 0.8], DENTRO, 0, 0, 0, 0), den2 = { ...den, d: DENTRO * 0.95 }, olho = K([0, 0.06, 0.55], 7.3, -7, 2), olho2 = K([0, 0.06, 0.55], 6.7, -2, 1);
      const a = EASE_CAM(clamp((f - 1052) / 51)), b = smooth(1104, 1170, f) /* volta para fora: curva mais macia, para nenhum quadro saltar */; return mixCam(mixCam(fora, mixCam(den, den2, clamp((f - 1090) / 40)), a), mixCam(olho, olho2, clamp((f - 1114) / 88)), b);
    }
    case 8: return plano(f, 8, K([0, 0.08, 0.55], 6.3, 5, 1), K([0, 0.08, 0.55], 7.8, 14, 4), K([0, 0.08, 0.55], 7.1, 17, 3));
    case 9: return plano(f, 9, K([-0.42, 0.10, 0.55], 5.5, -13, 5), K([0.06, 0.08, 0.55], 5.7, -7, 4), K([0.03, 0.08, 0.55], 5.35, -4, 3));
    default: { const t = TRANS[8]; return mixCam(K([0.10, 0.10, 0.6], 6.0, -27, 8), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (20,48 s = 1229) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1229;
export const zoomPunch = (f: number) => (f < 1205 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1205, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const ciclo = (f: number, periodo: number, fase = 0) => (((f / periodo + fase) % 1) + 1) % 1;
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));

/** piscadas: [começa a descer, fechou, começa a subir, abriu] */
export const PISCA: [number, number, number, number][] = [[215, 241, 246, 276], [303, 326, 332, 356], [1229, 1249, 1254, 1282], [1376, 1396, 1402, 1427]];
export const palpebra = (f: number) => {
  let b = 0; for (const [a, c, d, e] of PISCA) b = Math.max(b, EASE_IO(clamp((f - a) / (c - a))) * (1 - EASE_IO(clamp((f - d) / (e - d)))));
  const viva = 0.010 * Math.sin((f / 159) * 2 * Math.PI); // respiro lento (159 divide 1590)
  const tre = smooth(1346, 1352, f) * (1 - smooth(1370, 1380, f)) * (0.13 + 0.055 * Math.sin((f - 1346) * 0.95) + 0.03 * Math.sin((f - 1346) * 1.7)); // tenta segurar: quem treme é a pálpebra
  const arde = 0.11 * smooth(1158, 1180, f) * (f < 1229 ? 1 : 0) + (f >= 1202 && f < 1229 ? 0 : 0);
  return clamp(Math.max(b, tre, arde * (1 - b)) + viva * (1 - b));
};
const EASE_IO = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** lágrima puxada pela borda da pálpebra enquanto sobe */
export const ondaDe = (f: number) => { let k = 0; for (const [, , d, e] of PISCA) k = Math.max(k, smooth(d, d + 6, f) * (1 - smooth(e + 4, e + 34, f))); return k; };
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 24, o: "o reflexo de janela desliza sobre a córnea" },
  { f: 51, o: "a faixa fosca cresce no centro da córnea" },
  { f: 78, o: "pequenas áreas secas na borda da íris" },
  { f: 104, o: "a película afina mais, a córnea perde brilho" },
  { f: 131, o: "a área fosca cobre boa parte da córnea" },
  { f: 155, o: "novo reflexo passa pela córnea seca" },
  { f: 215, o: "a pálpebra superior começa a descer" },
  { f: 243, o: "a pálpebra fecha e sobe e entra CADA PISCADA ESPALHA" },
  { f: 273, o: "a película brilhante se estende sobre a córnea" },
  { f: 303, o: "segunda piscada e entra PELÍCULA DE LÁGRIMA" },
  { f: 333, o: "a pálpebra sobe, a película fica uniforme" },
  { f: 364, o: "o brilho da película pulsa sobre a íris" },
  { f: 424, o: "o corte lateral da frente do olho aparece" },
  { f: 451, o: "raios de luz atravessam a película e entra VISÃO NÍTIDA" },
  { f: 481, o: "os raios convergem no fundo do olho" },
  { f: 511, o: "partículas de oxigênio descem e entra LEVA OXIGÊNIO PRA CÓRNEA" },
  { f: 541, o: "as partículas se dissolvem e chegam à córnea" },
  { f: 604, o: "os vasinhos finos aparecem na esclera" },
  { f: 632, o: "os vasinhos param na borda da córnea e entra SEM VASOS SANGUÍNEOS" },
  { f: 663, o: "o contorno azul-claro marca a borda da córnea" },
  { f: 691, o: "a córnea transparente brilha, sem nenhum vaso" },
  { f: 744, o: "as três camadas finas da película aparecem" },
  { f: 772, o: "o oxigênio entra na película e entra RESPIRA PELO OXIGÊNIO DA LÁGRIMA" },
  { f: 804, o: "as partículas atravessam a película e entram na córnea" },
  { f: 832, o: "a córnea ganha um leve brilho" },
  { f: 886, o: "macro da córnea com a película ainda brilhante" },
  { f: 915, o: "a primeira falha fosca se abre e entra A PELÍCULA SE PARTE" },
  { f: 947, o: "novas falhas aparecem" },
  { f: 979, o: "as falhas crescem e se juntam e entra EM SEGUNDOS" },
  { f: 1011, o: "partes da córnea ficam expostas, sem brilho" },
  { f: 1079, o: "a vista de dentro, cenário nítido pela córnea" },
  { f: 1106, o: "a imagem embaça e entra A VISÃO EMBAÇA" },
  { f: 1136, o: "a câmera volta para fora, o olho de frente" },
  { f: 1163, o: "as bordas ganham tom coral e entra O OLHO COMEÇA A ARDER" },
  { f: 1187, o: "a música cai à metade" },
  { f: 1229, o: "a pálpebra começa a descer sozinha, retorno da música" },
  { f: 1255, o: "a pálpebra sobe espalhando a película e entra PISCA SOZINHO" },
  { f: 1285, o: "a película volta a cobrir a córnea e brilha" },
  { f: 1308, o: "as falhas foscas somem" },
  { f: 1348, o: "a pálpebra treme tentando ficar aberta e entra TENTAR SEGURAR?" },
  { f: 1376, o: "a pálpebra desce numa piscada involuntária" },
  { f: 1403, o: "a pálpebra sobe, a película fica lisa e brilhante" },
  { f: 1469, o: "a câmera chega perto do enquadramento do quadro 0" },
  { f: 1496, o: "a faixa fosca começa a se abrir no centro" },
  { f: 1525, o: "estado do quadro 0, texto-gancho cheio" },
  { f: 1553, o: "o reflexo de janela desliza sobre a córnea" },
  { f: 1577, o: "a faixa fosca cresce no centro" },
];
/** onda de luz suave do fundo em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz de estúdio que corre pelo olho em cada batida: posição -1..1 e força */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return r; };
