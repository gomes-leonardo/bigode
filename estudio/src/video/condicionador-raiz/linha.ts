// Linha do tempo do Short "condicionador-raiz", 60 fps, 1620 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função
// pura do quadro. Cabeça: 1 unidade = 10 cm; macros: 1 unidade ~ 0,2 mm.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1620;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [150, 294, 444, 600, 756, 912, 1068, 1224, 1380, 1494];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 153, fim: 189, desc: "a câmera mergulha entre os fios e se aproxima de um único fio ampliado" },
  { id: "T2", plano: "S04", ini: 447, fim: 483, desc: "a câmera sobe do folículo acompanhando o óleo até o começo do fio" },
  { id: "T3", plano: "S06", ini: 759, fim: 795, desc: "a câmera orbita do topo da cabeça para o lado e desce pelo comprimento até as pontas" },
  { id: "T4", plano: "S08", ini: 1071, fim: 1107, desc: "a câmera recua das pontas ampliadas e mostra o cabelo inteiro" },
  { id: "T5", plano: "S11", ini: 1497, fim: 1536, desc: "órbita suave retornando ao enquadramento exato do quadro 0" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 8, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0, 0.53, -0.02], 9.0, 8, 60, 5, -0.5);
const V0 = 0.07 / 150; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => { const q = smooth(126, 156, tau); return { ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.16 * q), az: CAM0.az - 0.02 * tau }; };
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
const AL = (x: number, y: number, z = 0.2): V3 => [x, y, z];
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, "T1", K([0, 13, 0], 50, -11, 16, 8, -2), K([0.25, 12, 0], 21, 2, 8, 7, 0), K([0.25, 11.2, 0], 19.5, 8, 7, 7, 0)); return mixCam(c, K([0, 2.2, 0], 26, 16, 33, 6, 0), vai(f, 243, 305)); }
    case "S03": { const c = mixCam(K([0, -2.6, 0], 50, -9, 5, 5, 0), K([0, -2.2, 0], 44, 3, 5, 5, 0), clamp((f - 294) / 110)); return mixCam(c, K([0, 0.4, 0], 36, 9, 7, 5, 0), vai(f, 392, 470)); }
    case "S04": { const c = plano(f, "T2", K([0, -3.6, 0], 32, 9, 4, 5, 0), K([0.1, 2.6, 0], 33, -5, 8, 5, 0), K([0.1, 3.0, 0], 31, -12, 8, 5, 0)); return mixCam(c, K([0.1, 2.6, 0], 27, 14, 10, 5, 0), vai(f, 574, 626)); }
    case "S05": { const c = mixCam(K([0, 0.56, -0.02], 9.0, -16, 55, 5, -0.5), K([0, 0.56, -0.02], 8.4, -2, 58, 5, -0.5), clamp((f - 600) / 130)); return mixCam(c, K([0, 0.56, -0.02], 8.1, 6, 59, 5, -0.5), vai(f, 720, 780)); }
    case "S06": { const c = plano(f, "T3", K(AL(0, 0.15), 10.7, -4, 38, 5, -0.4), K(AL(0, -0.10), 9.4, 7, 25, 5, -0.6), K(AL(0, -0.10), 9.2, 12, 24, 5, -0.6)); const e = mixCam(c, K(AL(0.02, -1.45, 0.5), 8.2, 34, 7, 5, -0.6), vai(f, 792, 876)); return mixCam(e, K(AL(0.06, -2.0, 0.6), 5.8, 40, 5, 5, -0.5), vai(f, 888, 950)); }
    case "S07": { const c = mixCam(K([0.1, -0.3, 0], 37, -9, 4, 6, 0), K([0.1, -1.0, 0], 33, 2, 3, 6, 0), clamp((f - 912) / 110)); return mixCam(c, K([0.1, -2.2, 0], 27, 8, 2, 6, 0), vai(f, 1020, 1090)); }
    case "S08": return plano(f, "T4", K(AL(0, -1.9, 0.5), 8.8, -4, 4, 5, -0.5), K(AL(0, -0.15), 13.3, -17, 9, 5, -0.7), K(AL(0, -0.05), 13.9, -31, 10, 5, -0.7));
    case "S09": { const c = mixCam(K(AL(0, -0.10), 14.3, 20, 12, 5, -0.7), K(AL(0, -0.08), 13.9, 28, 10, 5, -0.7), clamp((f - 1224) / 80)); return mixCam(c, K(AL(0, -0.10), 13.4, 38, 9, 5, -0.7), vai(f, 1290, 1400)); }
    case "S10": return mixCam(K(AL(0.60, -0.08), 19.5, -22, 9, 5, -0.7), K(AL(0.64, -0.10), 13.7, -30, 9, 5, -0.7), 1 - (1 - clamp((f - 1380) / 114)) ** 2.2);
    default: { const t = TI("T5"); return mixCam(K(AL(0.45, 0.25), 10.4, -6, 46, 5, -0.5), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): o plano do payoff entra em 1,10 e, no retorno da música (20,80 s = 1248), desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1248;
export const zoomPunch = (f: number) => (f < 1224 || f >= PAGA + 12 ? 1 : f < PAGA ? 1.1 : 1.1 - 0.1 * EASE_CAM((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 33, o: "o creme branco se espalha entre as raízes" },
  { f: 69, o: "o creme cobre a base dos fios e NA RAIZ pulsa no texto-gancho" },
  { f: 90, o: "o brilho do creme aumenta" },
  { f: 111, o: "pequenas gotas de creme escorrem pela raiz" },
  { f: 129, o: "a câmera acelera o push-in" },
  { f: 141, o: "a raiz fica totalmente coberta pelo creme" },
  { f: 183, o: "o fio ampliado aparece com a cutícula lisa e fechada" },
  { f: 213, o: "o creme desliza pelo fio, ele brilha e entra MAIS MACIO?" },
  { f: 237, o: "o brilho percorre o fio" },
  { f: 258, o: "a câmera desce até o couro cabeludo" },
  { f: 276, o: "as pequenas glândulas amarelas aparecem no couro" },
  { f: 297, o: "entra o corte 3D do couro cabeludo" },
  { f: 324, o: "as glândulas sebáceas aparecem ao lado do folículo" },
  { f: 354, o: "as glândulas soltam óleo e entra O COURO CABELUDO PRODUZ ÓLEO" },
  { f: 384, o: "o óleo dourado sobe pelo folículo" },
  { f: 411, o: "o óleo cobre o começo do fio" },
  { f: 432, o: "a película dourada brilha" },
  { f: 477, o: "o creme branco desce pela raiz" },
  { f: 507, o: "o creme forma a segunda camada e entra OUTRA CAMADA POR CIMA" },
  { f: 537, o: "as duas camadas se sobrepõem" },
  { f: 564, o: "o começo do fio fica mais grosso e opaco" },
  { f: 585, o: "a câmera contorna o fio com as duas camadas" },
  { f: 603, o: "entra a vista de cima do topo do cabelo" },
  { f: 630, o: "as raízes aparecem cobertas pelas duas camadas" },
  { f: 660, o: "as raízes ficam pesadas e achatadas e entra RAIZ PESADA E OLEOSA" },
  { f: 690, o: "os fios da raiz grudam uns nos outros" },
  { f: 717, o: "o brilho oleoso aparece nas raízes" },
  { f: 741, o: "o pequeno relógio 3D mostra as horas passando" },
  { f: 789, o: "as raízes achatadas e oleosas aparecem em cima" },
  { f: 819, o: "a câmera desce pelo comprimento" },
  { f: 849, o: "as pontas secas e abertas aparecem e entra E AS PONTAS?" },
  { f: 876, o: "as pontas secas perdem o brilho" },
  { f: 897, o: "a câmera se aproxima das pontas secas" },
  { f: 915, o: "entram as pontas ampliadas" },
  { f: 942, o: "a cutícula aparece aberta e levantada" },
  { f: 972, o: "o creme chega às pontas e entra AS PONTAS PRECISAM" },
  { f: 1002, o: "as escamas da cutícula se fecham" },
  { f: 1029, o: "as pontas voltam a brilhar" },
  { f: 1053, o: "o brilho percorre as pontas fechadas" },
  { f: 1101, o: "a linha 3D marca o meio do comprimento" },
  { f: 1131, o: "o creme é espalhado só do meio para as pontas e entra SÓ DO MEIO ÀS PONTAS" },
  { f: 1161, o: "a raiz fica limpa e solta" },
  { f: 1185, o: "a raiz ganha volume e a música cai à metade" },
  { f: 1209, o: "as pontas ficam cobertas pelo creme" },
  { f: 1227, o: "entra o cabelo com a raiz limpa" },
  { f: 1254, o: "payoff: a raiz solta e com volume, com zoom-punch" },
  { f: 1287, o: "as pontas macias brilham e entra RAIZ LEVE, PONTAS MACIAS" },
  { f: 1317, o: "o selo azul-menta de OK aparece ao lado da raiz" },
  { f: 1344, o: "a raiz balança solta com volume" },
  { f: 1365, o: "o brilho percorre as pontas" },
  { f: 1383, o: "entra o cabelo com a raiz leve" },
  { f: 1410, o: "o celular 3D entra deslizando" },
  { f: 1437, o: "o ícone de compartilhar aparece e entra MANDA PRA QUEM FAZ ISSO" },
  { f: 1464, o: "o ícone de compartilhar pulsa" },
  { f: 1482, o: "a raiz leve balança" },
  { f: 1527, o: "o celular sai deslizando e CONDICIONADOR NA RAIZ? retorna cheio" },
  { f: 1560, o: "a câmera estabiliza em escala 1,00 e fase zero" },
  { f: 1587, o: "o creme do gancho volta a brilhar" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; BATIDAS.forEach((b, i) => { const du = Math.min(34, (BATIDAS[i + 1]?.f ?? BATIDAS[0].f + TOTAL) - b.f); for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < du) { const t = g / du; r = [-1 + 2 * t, (Math.sin(Math.PI * t) ** 1.2 * du) / 34]; } }); return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
