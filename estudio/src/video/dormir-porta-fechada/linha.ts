// Linha do tempo do Short "dormir-porta-fechada", 60 fps, 1530 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura
// do quadro. O quarto é uma maquete em miniatura: 1 unidade = ~10 cm.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1530;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [140, 282, 484, 606, 737, 932, 1056, 1189, 1393];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", ini: 143, fim: 182, desc: "S02: órbita e recuo da porta até o quarto inteiro" },
  { id: "T2", ini: 487, fim: 525, desc: "S04: push-in e órbita até a maquete dos dois quartos" },
  { id: "T3", ini: 740, fim: 776, desc: "S06: órbita de volta para dentro do quarto fechado" },
  { id: "T4", ini: 935, fim: 968, desc: "S07: giro da cama até a porta fechada vista de dentro" },
  { id: "T5", ini: 1059, fim: 1095, desc: "S08: atravessa a parede até o corte lateral" },
  { id: "T6", ini: 1192, fim: 1225, desc: "S09: volta para dentro do quarto, de frente para a porta" },
  { id: "T7", ini: 1396, fim: 1441, desc: "S10: órbita de volta ao enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 8, df = 0, fov = 40): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });
/** quadro 0: porta fechada no centro (y~1000), cama desfocada no canto de baixo à esquerda */
export const CAM0 = K([0.0, 1.17, 0.0], 5.05, 9, 3.5, 13);
const V0 = 0.07 / 140; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.05 * smooth(112, 142, tau)) });
const E = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
const plano = (f: number, i: number, c0: number, c1: number, ini: Cam, fim: Cam, fim2: Cam): Cam => mixCam(ini, mixCam(fim, fim2, clamp((f - c0) / (c1 - c0))), E(f, TRANS[i].ini, TRANS[i].fim));
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, 0, 140, 282, K([-0.10, 1.12, 0.25], 5.0, 8, 14, 6), K([-0.52, 0.98, 1.05], 8.9, 20, 26, 5), K([-0.55, 0.98, 1.05], 8.3, 25, 25, 5)); return mixCam(c, K([-1.0, 0.85, 1.5], 6.2, 20, 22, 6), 0.62 * E(f, 246, 306)); }
    case "S03": { const c = mixCam(K([-1.12, 1.12, 1.70], 5.4, 10, 11, 7), K([-1.12, 1.30, 1.70], 4.75, 3, 8, 7), smooth(270, 470, f)); return mixCam(c, K([-1.10, 1.78, 1.55], 4.5, 1, 1, 7), E(f, 448, 500)); }
    case "S04": return plano(f, 1, 484, 606, K([-0.45, 0.98, 0], 14.0, -9.5, 21, 4), K([0, 1.12, 0], 11.0, 5, 13, 4), K([0, 1.14, 0], 10.4, 8, 12, 4));
    case "S05": { const c = mixCam(K([-0.35, 1.25, 0.1], 8.3, -17, 16, 4), K([0.0, 1.22, 0.1], 9.2, 1, 11, 4), smooth(600, 720, f)); return mixCam(c, K([0.0, 1.30, 0.4], 7.2, 3, 9, 4), E(f, 708, 752)); }
    case "S06": { const c = plano(f, 2, 737, 932, K([-0.95, 1.05, 1.5], 7.0, -9, 17.5, 5), K([-1.08, 1.28, 1.70], 4.9, 4, 9, 7), K([-1.06, 1.28, 1.70], 4.55, 9, 8, 7)); return mixCam(c, K([-0.62, 1.22, 1.1], 5.0, 3, 6, 7), E(f, 896, 950)); }
    case "S07": return plano(f, 3, 932, 1056, K([-0.55, 1.05, 0.8], 5.3, 11, 7.5, 7), K([0.0, 1.16, 0], 4.55, -4, 3, 7), K([0.0, 1.10, 0], 3.75, 3, 2, 7));
    case "S08": return plano(f, 4, 1056, 1189, K([-0.2, 1.22, 0.15], 6.0, 73, 8, 5), K([-0.3, 1.24, 0.05], 8.1, 89, 7, 5), K([-0.3, 1.24, -0.02], 7.3, 97, 6, 5));
    case "S09": { let c = plano(f, 5, 1189, 1300, K([-0.15, 1.16, 0.2], 6.0, 15.5, 7, 7), K([0, 1.15, 0], 5.1, 1, 4, 7), K([0, 1.14, 0], 4.85, -1, 4, 7)); c = mixCam(c, K([-0.72, 1.0, 0.9], 6.1, 11, 15, 5), E(f, 1278, 1334)); return mixCam(c, K([-0.55, 1.05, 0.7], 5.5, 4, 11, 6), smooth(1320, 1400, f)); }
    default: { const t = TRANS[6]; return mixCam(K([-0.40, 1.08, 0.5], 6.3, -10, 10, 6), camLoop(f - TOTAL), E(f, t.ini, t.fim)); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (20,22 s = 1213) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1213;
export const zoomPunch = (f: number) => (f < 1189 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1189, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 30, o: "as fitas de ar chegam à porta e ricocheteiam" },
  { f: 60, o: "um brilho suave percorre o contorno da porta e PORTA pulsa" },
  { f: 93, o: "novas fitas de ar sobem da cama e circulam" },
  { f: 120, o: "a câmera acelera o push-in" },
  { f: 176, o: "as fitas dão a volta pelo quarto e batem na janela fechada" },
  { f: 209, o: "as fitas descem até a fresta da porta e voltam; entra AR PRESO A NOITE INTEIRA" },
  { f: 242, o: "o ar circula em redemoinho lento acima da cama" },
  { f: 266, o: "a câmera desliza em direção à cama" },
  { f: 285, o: "a coberta sobe com a inspiração e a câmera faz push-in" },
  { f: 318, o: "a primeira nuvem de gás carbônico sai perto do travesseiro" },
  { f: 354, o: "a segunda expiração solta mais nuvens; entra GÁS CARBÔNICO SE ACUMULA" },
  { f: 390, o: "as nuvens se espalham e se juntam perto do teto" },
  { f: 426, o: "a camada de nuvens fica mais densa e desce devagar" },
  { f: 462, o: "a câmera sobe acompanhando as nuvens" },
  { f: 516, o: "a porta do quarto da esquerda ganha contorno de luz" },
  { f: 545, o: "a porta do quarto da direita aparece aberta para o corredor" },
  { f: 574, o: "os dois medidores acendem; entra DOIS QUARTOS, DUAS PORTAS" },
  { f: 609, o: "a coluna do quarto fechado começa a subir" },
  { f: 639, o: "as nuvens ficam densas no quarto fechado; entra BEM MAIS GÁS COM A PORTA FECHADA" },
  { f: 672, o: "a coluna do quarto fechado chega bem alto e fica âmbar" },
  { f: 702, o: "no quarto aberto as nuvens saem pelo corredor e a coluna fica baixa" },
  { f: 723, o: "a câmera aproxima a comparação das colunas" },
  { f: 773, o: "a onda do sono aparece acima da cama, alta e lenta" },
  { f: 809, o: "a onda fica rasa e tremida; entra SONO MAIS RASO" },
  { f: 845, o: "pequenos pulsos de luz marcam despertares rápidos" },
  { f: 881, o: "a onda fica quase plana" },
  { f: 911, o: "a câmera gira devagar em direção à porta" },
  { f: 962, o: "um brilho laranja surge na fresta de baixo da porta" },
  { f: 992, o: "o brilho sobe pelas frestas laterais; entra E SE TIVER UM INCÊNDIO?" },
  { f: 1022, o: "a porta continua firme e o quarto segue azul (música cai à metade)" },
  { f: 1089, o: "a fumaça cinza avança pelo corredor até a porta" },
  { f: 1119, o: "ondas de calor batem na porta; entra A PORTA SEGURA O CALOR E A FUMAÇA" },
  { f: 1149, o: "a fumaça se acumula do lado de fora e não passa" },
  { f: 1173, o: "dentro do quarto o ar continua azul e limpo" },
  { f: 1213, o: "zoom-punch único: o escudo azul-menta acende na porta" },
  { f: 1246, o: "o brilho laranja fica só nas frestas; entra MAIS PROTEGIDO, MAIS TEMPO" },
  { f: 1285, o: "a câmera desliza até a cama com a pessoa coberta" },
  { f: 1327, o: "o ar azul limpo circula devagar dentro do quarto" },
  { f: 1366, o: "o brilho laranja das frestas diminui" },
  { f: 1426, o: "a porta fechada entra em foco sob o luar" },
  { f: 1459, o: "as fitas de ar voltam a bater na porta" },
  { f: 1489, o: "o texto-gancho volta" },
  { f: 1516, o: "enquadramento, escala e fase idênticos ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) if (b.f !== 1516) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luar que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
