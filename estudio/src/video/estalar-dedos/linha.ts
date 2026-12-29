// Linha do tempo do Short "estalar-dedos", 60 fps, 1590 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do
// quadro. Escalas: mãos, consultório e fileira, 1 unidade = 18 mm; corte da articulação e líquido, 1 unidade = ~3 mm (macro estilizado).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1590;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [137, 287, 409, 599, 808, 939, 1077, 1214, 1390, 1491];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 140, fim: 179, desc: "órbita da lateral do dedo puxado para a palma aberta" },
  { id: "T2", plano: "S03", ini: 290, fim: 324, desc: "mergulho pela pele translúcida até o corte da articulação" },
  { id: "T3", plano: "S04", ini: 412, fim: 448, desc: "entrada pela cápsula até o espaço entre os ossos" },
  { id: "T4", plano: "S05", ini: 602, fim: 635, desc: "push-in até o centro do líquido sinovial" },
  { id: "T5", plano: "S06", ini: 811, fim: 850, desc: "saída da articulação e recuo revelando a mesa do consultório" },
  { id: "T6", plano: "S08", ini: 1080, fim: 1116, desc: "a câmera sobe e abre: mão esquerda com o contador e a mão direita ao fundo" },
  { id: "T7", plano: "S09", ini: 1219, fim: 1262, desc: "a câmera sobe e recua abrindo o quadro para as duas mãos lado a lado" },
  { id: "T8", plano: "S10", ini: 1393, fim: 1435, desc: "recuo revelando a fileira de mãos" },
  { id: "T9", plano: "S11", ini: 1494, fim: 1536, desc: "órbita suave de volta ao enquadramento do quadro 0 (o T8 da seção 5)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 10, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0.35, 0.10, 0], 33, 0, 2, 9, 0);
const V0 = 0.07 / 137; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => { const q = smooth(120, 142, tau); return { ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.06 * q) }; };
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
/** centro das mãos em pé na mesa */
export const XM = 4.7, YM = 3.3;
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, "T1", K([-0.4, 5.0, 0], 36, -17, 4, 9), K([-0.35, 4.75, 0], 45, 0, 2, 8), K([-0.35, 4.75, 0], 43, 5, 3, 8)); return mixCam(c, K([-0.9, 5.2, 0], 26, 2, 3, 9), vai(f, 266, 306)); }
    case "S03": { const c = plano(f, "T2", K([0, -0.6, 0], 40, -14.5, 6, 8), K([0, -1.75, 0], 29, 0, 3, 7), K([0, -1.7, 0], 27.5, 6, 4, 7)); return mixCam(c, K([0, -0.9, 0], 23, 8, 5, 8), vai(f, 378, 424)); }
    case "S04": { const c = plano(f, "T3", K([0, 0.0, 0], 27, -8, 5, 9), K([0.40, -0.10, 0], 17.0, 2, 3, 9), K([0.40, -0.10, 0], 16.2, 8, 4, 9)); return mixCam(c, K([0.30, 0.0, 0], 14.6, 12, 5, 9), vai(f, 558, 612)); }
    case "S05": { const c = plano(f, "T4", K([0, 0.1, 0], 20, -10, 5, 9), K([0, -0.30, 0], 13.6, 0, 1, 9), K([0, -0.30, 0], 12.6, 6, 0, 9)); return mixCam(c, K([0, -0.1, 0], 18.5, 10, 2, 9), vai(f, 780, 826)); }
    case "S06": { const c = plano(f, "T5", K([-XM + 1.2, YM + 6.0, 0], 33, -8, 4, 10), K([0, 9.0, -1], 72, -2, 6, 9), K([0, 9.0, -1], 68, 3, 6, 9)); return mixCam(c, K([-0.8, 9.2, -1], 58, 4, 6, 9), vai(f, 900, 946)); }
    case "S07": { const c = mixCam(K([-1.6, 9.4, -2], 52, -12, 5, 9), K([-1.6, 9.4, -2], 49, -6, 6, 9), clamp((f - 939) / 100)); return mixCam(c, K([-0.6, 8.6, -1], 60, 0, 6, 9), vai(f, 1050, 1092)); }
    case "S08": { const c = plano(f, "T6", K([-1.4, 7.4, 0], 36, -10, 3, 10), K([-1.55, 9.0, 0], 57, 0, 6, 9), K([-1.55, 9.0, 0], 54, 4, 6, 9)); return mixCam(c, K([-1.7, 8.8, 0], 50, 7, 6, 9), vai(f, 1168, 1220)); }
    case "S09": { const c = plano(f, "T7", K([-0.5, 6.6, 0], 48, -10, 1, 9), K([0, 7.4, 0], 68, 0, 3, 8), K([0, 7.4, 0], 64, 4, 3, 8)); return mixCam(c, K([0, 8.2, 0], 60, 2, 3, 8), vai(f, 1352, 1400)); }
    case "S10": { const c = plano(f, "T8", K([0, 7.6, 3], 42, -8, 8, 9), K([0, 7.6, -3], 82, 0, 13, 9), K([0, 7.6, -3], 79, 3, 13, 9)); return mixCam(c, K([0, 7.6, -3], 74, 5, 13, 9), vai(f, 1452, 1500)); }
    default: { const t = TI("T9"); return mixCam(K([0.35, 0.6, 0], 29.5, -19, 7, 10), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (23,57 s = 1414) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1414;
export const zoomPunch = (f: number) => (f < 1391 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1391, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 33, o: "o dedo é puxado um pouco mais e a articulação se afasta" },
  { f: 69, o: "o anel âmbar pulsa, solta ondas e DEDOS pulsa" },
  { f: 105, o: "os dedos vizinhos relaxam depois do estalo" },
  { f: 126, o: "a câmera acelera o push-in para a articulação" },
  { f: 176, o: "os anéis translúcidos acendem nas articulações" },
  { f: 212, o: "o selo laranja surge sobre os nós e entra O MITO: CAUSA ARTRITE?" },
  { f: 251, o: "o selo balança e os nós pulsam avermelhados" },
  { f: 272, o: "a câmera começa a mergulhar em direção a uma articulação" },
  { f: 321, o: "os dois ossos se afastam levemente, inteiros" },
  { f: 352, o: "a rachadura laranja aparece, se desfaz e entra NÃO É OSSO QUEBRANDO" },
  { f: 383, o: "a cápsula brilha mostrando o líquido azul-safira" },
  { f: 445, o: "os ossos se afastam e o espaço interno aumenta" },
  { f: 485, o: "o ponteiro da pressão desce e entra A PRESSÃO CAI NA ARTICULAÇÃO" },
  { f: 528, o: "o líquido se estica com o espaço maior" },
  { f: 568, o: "setas luminosas apontam para fora" },
  { f: 632, o: "a bolha dourada nasce pequena" },
  { f: 672, o: "a bolha cresce rápido e fica brilhante" },
  { f: 712, o: "a bolha estoura com anel de choque âmbar e entra A BOLHA DE GÁS ESTOURA" },
  { f: 754, o: "microbolhas douradas se espalham e somem" },
  { f: 785, o: "a câmera começa a recuar para fora" },
  { f: 844, o: "as duas mãos lado a lado e a esquerda ganha contorno âmbar" },
  { f: 880, o: "a mão esquerda faz o gesto do estalo e entra 50 ANOS, SÓ A MÃO ESQUERDA" },
  { f: 912, o: "o calendário vira folhas rápido" },
  { f: 972, o: "as folhas aceleram e a mão esquerda repete o estalo" },
  { f: 1005, o: "pequenos anéis âmbar a cada repetição e entra DÉCADAS DE ESTALOS" },
  { f: 1041, o: "a última folha cai e a mão esquerda relaxa" },
  { f: 1062, o: "a câmera começa a abrir para as duas mãos" },
  { f: 1110, o: "os tambores giram rápido e os anéis se acumulam" },
  { f: 1143, o: "o contador para passando de 36 mil e entra MAIS DE 36 MIL ESTALOS" },
  { f: 1178, o: "a pilha de anéis pulsa ao redor da mão" },
  { f: 1262, o: "as mãos ficam translúcidas em raio-X" },
  { f: 1313, o: "a linha de comparação passa e entra AS DUAS MÃOS IGUAIS, SEM ARTRITE" },
  { f: 1369, o: "o selo azul-menta de OK aparece entre as mãos" },
  { f: 1387, o: "as articulações das duas mãos brilham saudáveis" },
  { f: 1414, o: "payoff com zoom-punch único: selos de OK acendem sobre cada mão" },
  { f: 1444, o: "o selo laranja volta ao centro e entra ESTUDOS MAIORES, MESMO RESULTADO" },
  { f: 1469, o: "o selo laranja se desfaz em partículas" },
  { f: 1485, o: "as mãos da fileira fazem um leve movimento" },
  { f: 1524, o: "o dedo puxado e o anel voltam ao gancho e o texto retorna cheio" },
  { f: 1557, o: "câmera em escala 1,00 e fase zero: igual ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) if (b.f !== 1557) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
