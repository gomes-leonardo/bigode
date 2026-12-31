// Linha do tempo do Short "cabelo-cacheado-frizz", 60 fps, 1650 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função
// pura do quadro. Escala: 1 unidade = 1 cm.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1650;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [207, 411, 612, 816, 1023, 1224, 1356, 1536];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 211, fim: 258, desc: "a câmera orbita em volta da mecha e se aproxima da capinha" },
  { id: "T2", plano: "S03", ini: 415, fim: 455, desc: "a câmera entra na capinha até o macro dos fios grudados" },
  { id: "T3", plano: "S04", ini: 616, fim: 661, desc: "a câmera sai do macro e abre o quadro mostrando as mãos" },
  { id: "T4", plano: "S06", ini: 1027, fim: 1073, desc: "a câmera sai do halo de frizz e vai até a mecha nova secando" },
  { id: "T5", plano: "S08", ini: 1359, fim: 1401, desc: "a câmera recua e abre o quadro mostrando a mecha inteira" },
  { id: "T6", plano: "S09", ini: 1540, fim: 1586, desc: "órbita suave retornando ao enquadramento exato do quadro 0" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 8, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0, 0.2, 0], 52, -12, 3, 6, -3);
const V0 = 0.07 / 207; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => { const q = smooth(166, 214, tau); return { ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.20 * q) }; };
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
export const XF = -26; // S06: a mecha com frizz fica ao lado da mecha nova
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, "T1", K([0, 1.0, 0], 44, 15, 8, 6, -3), K([1.1, 1.2, 0], 27, -6, 3, 6, -3), K([1.1, 1.0, 0], 25.5, 3, 2, 6, -3)); return mixCam(c, K([0.4, 0.6, 0], 17, 7, 1, 6, -3), vai(f, 378, 432)); }
    case "S03": { const c = plano(f, "T2", K([0, 0.6, 0], 37, -11, 6, 6, -2), K([0, 0.4, 0], 20.5, 5, 2, 7, -2), K([0, 0.0, 0], 19, 11, 0, 7, -2)); return mixCam(c, K([0, -0.4, 0], 15.5, 15, -2, 7, -2), vai(f, 566, 632)); }
    case "S04": { const c = plano(f, "T3", K([1.5, 1.0, 2], 13, 18, 2, 6, -1), K([0, 0.0, 0], 50, -4, 4, 6, -3), K([0, 0.0, 0], 46, 4, 3, 6, -3)); return mixCam(c, K([0, -0.4, 0], 36, 8, 2, 6, -3), vai(f, 762, 830)); }
    case "S05": { const c = mixCam(K([0, 0.4, 0], 26, -10, 2, 6, -3), K([0, 0.2, 0], 28, -4, 2, 6, -3), clamp((f - 816) / 90)); return mixCam(c, K([0, -0.8, 0], 56, 9, 3, 6, -3), vai(f, 896, 1010)); }
    case "S06": { const c = plano(f, "T4", K([XF, 1.4, 0], 25, 8, 3, 6, -3), K([1.7, 0.0, 0], 46, -6, 3, 6, -3), K([1.7, 0.0, 0], 43, 0, 3, 6, -3)); return mixCam(c, K([1.0, -0.6, 0], 23, 6, 2, 6, -3), vai(f, 1164, 1216)); }
    case "S07": { const c = mixCam(K([0, -0.4, 0], 47, 10, 5, 6, -3), K([0, -0.2, 0], 43, 2, 3, 6, -3), smooth(1224, 1310, f)); return mixCam(c, K([0, 0.4, 0], 37, -4, 3, 6, -3), vai(f, 1318, 1380)); }
    case "S08": { const c = plano(f, "T5", K([0.2, 0.4, 0], 27, -20, 4, 6, -3), K([0.9, 1.9, 0], 66, -2, 4, 5, -3), K([0.9, 1.9, 0], 60, 4, 4, 5, -3)); return mixCam(c, K([0.6, 1.2, 0], 53, 8, 4, 5, -3), vai(f, 1500, 1560)); }
    default: { const t = TI("T6"); return mixCam(K([0, -0.6, 0], 40, 8, 5, 6, -3), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (23,00 s = 1380) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1380;
export const zoomPunch = (f: number) => (f < 1357 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1357, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 47, o: "as mãos apertam a mecha e os cachos balançam" },
  { f: 99, o: "fios arrepiados começam a sair e CACHO pulsa no texto-gancho" },
  { f: 125, o: "a capinha reflete a luz quente" },
  { f: 151, o: "os cachos balançam de volta" },
  { f: 177, o: "as mãos amassam de novo, mais fios arrepiados e a câmera acelera o push-in" },
  { f: 250, o: "a capinha durinha aparece brilhando em volta de cada cacho" },
  { f: 297, o: "o cacho fica rígido e entra CACHO DURINHO" },
  { f: 322, o: "o texto CACHO DURINHO pulsa" },
  { f: 348, o: "o ponto de interrogação laranja aparece" },
  { f: 368, o: "o ponto de interrogação balança" },
  { f: 383, o: "a câmera começa a entrar na capinha" },
  { f: 399, o: "a capinha brilha de novo com a luz lateral" },
  { f: 448, o: "a película translúcida aparece em volta dos fios" },
  { f: 488, o: "a película gruda os fios e entra A CAPINHA SEGURA O CACHO" },
  { f: 532, o: "a espiral do cacho fica firme no lugar" },
  { f: 575, o: "a luz percorre a película" },
  { f: 653, o: "as gotinhas de água brilham na mecha úmida" },
  { f: 699, o: "as mãos amassam antes da hora e entra ANTES DA HORA" },
  { f: 724, o: "a capinha mole se deforma" },
  { f: 748, o: "as mãos apertam de novo" },
  { f: 770, o: "as gotinhas escorrem" },
  { f: 786, o: "a capinha mole se estica entre os fios" },
  { f: 821, o: "os fios grudados começam a se soltar" },
  { f: 871, o: "os fios se separam um a um" },
  { f: 919, o: "a mecha se abre em fios arrepiados e entra FRIZZ" },
  { f: 974, o: "o halo de frizz cresce" },
  { f: 1007, o: "os fios arrepiados balançam" },
  { f: 1066, o: "as gotinhas somem da mecha nova" },
  { f: 1108, o: "a capinha fica firme e entra ESPERE SECAR" },
  { f: 1154, o: "o relógio mostra o tempo passando" },
  { f: 1174, o: "a câmera entra na mecha seca por dentro" },
  { f: 1193, o: "a mecha seca por completo brilha" },
  { f: 1253, o: "as mãos amassam a mecha seca de baixo para cima" },
  { f: 1282, o: "a capinha se quebra em micropartículas e entra SÓ DEPOIS DE SECO" },
  { f: 1316, o: "os cachos continuam definidos" },
  { f: 1330, o: "as micropartículas se espalham" },
  { f: 1342, o: "as mãos soltam a mecha" },
  { f: 1388, o: "payoff: a mecha macia balança, com zoom-punch" },
  { f: 1427, o: "os cachos refletem a luz e entra CACHO MACIO, DEFINIÇÃO CONTINUA" },
  { f: 1462, o: "a mecha balança de leve sem fio arrepiado" },
  { f: 1494, o: "o selo azul-menta de OK aparece" },
  { f: 1517, o: "o brilho percorre os cachos" },
  { f: 1575, o: "a mecha e as mãos voltam ao gancho e o texto retorna cheio" },
  { f: 1615, o: "a câmera estabiliza em escala 1,00 e fase zero" },
  { f: 1636, o: "os cachos do gancho voltam a balançar" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; BATIDAS.forEach((b, i) => { const du = Math.min(34, (BATIDAS[i + 1]?.f ?? BATIDAS[0].f + TOTAL) - b.f); for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < du) { const t = g / du; r = [-1 + 2 * t, (Math.sin(Math.PI * t) ** 1.2 * du) / 34]; } }); return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
