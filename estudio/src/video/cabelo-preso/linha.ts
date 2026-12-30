// Linha do tempo do Short "cabelo-preso", 60 fps, 1560 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do
// quadro. Escalas: busto, 1 unidade = 10 cm; couro cabeludo, corte e linha do tempo, 1 unidade = 1 mm.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1560;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [160, 367, 570, 778, 907, 1112, 1304, 1438];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 163, fim: 202, desc: "a câmera mergulha da nuca até a raiz dos fios" },
  { id: "T2", plano: "S03", ini: 370, fim: 403, desc: "a câmera entra por baixo do couro cabeludo até o corte dos folículos" },
  { id: "T3", plano: "S04", ini: 574, fim: 614, desc: "a câmera sobe da raiz e orbita até o perfil do busto" },
  { id: "T4", plano: "S06", ini: 911, fim: 955, desc: "a câmera recua do folículo e revela a linha do tempo" },
  { id: "T5", plano: "S07", ini: 1115, fim: 1163, desc: "a câmera orbita da linha do tempo de volta para o busto de costas" },
  { id: "T6", plano: "S09", ini: 1442, fim: 1492, desc: "órbita suave retornando ao enquadramento exato do quadro 0" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 10, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0.1, 0.40, 0.5], 10.3, -17, 10, 6, -0.35);
const V0 = 0.07 / 160; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => { const q = smooth(136, 172, tau); const c = { ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.16 * q) }; return { ...c, alvo: [c.alvo[0], c.alvo[1] + 0.22 * q, c.alvo[2]] }; };
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
export const PASSO = 6.7, NEST = 4; // linha do tempo: distância entre noites e quantas
export const trilho = (f: number) => smooth(926, 1044, f) * (NEST - 1) * PASSO; // passeio pelas noites
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, "T1", K([1.0, 5.5, -10], 40, -8, 34, 3), K([0.6, 2.0, -4.5], 25, 6, 22, 3), K([0.5, 1.8, -4], 23, 11, 20, 3)); return mixCam(c, K([0.4, 0.8, -1], 18, 13, 9, 3), vai(f, 344, 392)); }
    case "S03": { const c = plano(f, "T2", K([0, -7.0, 0], 30, -6, -12, 6), K([0, -1.0, 0], 41, 1, 1, 6), K([0, -1.0, 0], 38, 6, 3, 6)); return mixCam(c, K([0, 2.2, 0], 34, 9, 13, 6), vai(f, 548, 600)); }
    case "S04": { const c = plano(f, "T3", K([0.45, 0.35, 0.35], 6.6, 50, 0, 7), K([0, 0.02, -0.62], 9.0, 66, 6, 3), K([0, 0.12, -0.76], 8.2, 80, 8, 3)); return mixCam(c, K([0.1, 0.24, -0.86], 6.9, 82, 10, 3), vai(f, 736, 792)); }
    case "S05": { const c = mixCam(K([0.7, -2.0, 0], 34, -13, -3, 6), K([0.6, -1.4, 0], 30.5, 5, 2, 6), clamp((f - 778) / 129)); return mixCam(c, K([0.6, -1.4, 0], 27, 7, 3, 6), vai(f, 866, 912)); }
    case "S06": { const x = trilho(f); const c = plano(f, "T4", K([0, -2.4, 0], 26, -12, 2, 6), K([0, 1.0, 0], 55, 0, 6, 2.5), K([0, 1.0, 0], 51, 5, 6, 2.5)); const e = mixCam(c, K([0, 0.8, 0], 44, 7, 7, 2.5), vai(f, 1030, 1090)); return { ...e, alvo: [e.alvo[0] + x, e.alvo[1], e.alvo[2]] }; }
    case "S07": { const c = plano(f, "T5", K([-0.4, 0.35, 0.3], 12.0, -35, 6, 6), K([0.05, 0.36, 0.5], 10.9, -13, 9, 6, -0.3), K([0.05, 0.30, 0.5], 10.7, -8, 9, 6, -0.3)); return mixCam(c, K([0, 0.10, 0.4], 11.6, 4, 7, 6, -0.3), vai(f, 1222, 1286)); }
    case "S08": { const c = mixCam(K([0.15, -0.30, 0.4], 7.2, 27, 11, 5), K([0.1, -0.24, 0.4], 7.5, 25, 11, 5), clamp((f - 1304) / 60)); const e = mixCam(c, K([0.80, -0.06, 0.8], 14.2, -3, 8, 4), vai(f, 1306, 1372)); return mixCam(e, K([0.80, -0.02, 0.8], 12.8, 4, 8, 4), vai(f, 1414, 1462)); }
    default: { const t = TI("T6"); return mixCam(K([0.05, 0.20, 0.3], 11.8, 5, 6, 6), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (18,93 s = 1136) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1136;
export const zoomPunch = (f: number) => (f < 1113 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1113, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 37, o: "o elástico aperta e os fios da raiz esticam" },
  { f: 76, o: "as linhas de tensão pulsam da raiz ao elástico e CABELO PRESO pulsa" },
  { f: 116, o: "o rabo de cavalo balança e a lua aparece no canto" },
  { f: 140, o: "a câmera acelera o push-in para a raiz" },
  { f: 199, o: "os fios aparecem esticados na mesma direção" },
  { f: 239, o: "as setas laranja sobem pelos fios e entra O ELÁSTICO PUXA A RAIZ" },
  { f: 281, o: "o relógio gira os ponteiros e a lua passa" },
  { f: 324, o: "os folículos ficam repuxados para cima" },
  { f: 349, o: "a câmera começa a descer para baixo do couro" },
  { f: 403, o: "os folículos marfim aparecem em corte com a raiz de cada fio" },
  { f: 442, o: "os fios se partem e entra FIOS QUEBRANDO, FOLÍCULOS ENFRAQUECENDO" },
  { f: 483, o: "as pontas quebradas se afastam e caem para fora" },
  { f: 522, o: "os folículos afinam e perdem o brilho" },
  { f: 552, o: "a câmera começa a subir para a superfície" },
  { f: 610, o: "o contorno âmbar acende na linha do cabelo" },
  { f: 654, o: "os fios perto da testa se espaçam e entra PERTO DA TESTA, MAIS RALO" },
  { f: 701, o: "o calendário vira folhas" },
  { f: 745, o: "a linha do cabelo aparece visivelmente mais rala" },
  { f: 809, o: "o anel laranja pulsa em volta do folículo" },
  { f: 837, o: "o rótulo 3D ALOPECIA POR TRAÇÃO entra" },
  { f: 874, o: "o rótulo brilha e a seta laranja destaca a raiz inclinada" },
  { f: 947, o: "as luas passam uma a uma" },
  { f: 991, o: "o folículo diminui noite após noite e entra NOITE APÓS NOITE" },
  { f: 1039, o: "o folículo fecha e o selo PODE SER PERMANENTE surge" },
  { f: 1082, o: "o selo laranja pulsa" },
  { f: 1141, o: "payoff: ondas de dor âmbar a partir do elástico, com zoom-punch" },
  { f: 1186, o: "as ondas pulsam e entra DOR DE CABEÇA DO PENTEADO APERTADO" },
  { f: 1230, o: "o elástico se solta e o cabelo cai sobre as costas" },
  { f: 1271, o: "as ondas âmbar somem" },
  { f: 1334, o: "a trança frouxa entra ao lado com SOLTO OU BEM FROUXO" },
  { f: 1368, o: "o selo azul-menta de OK acende sobre a trança" },
  { f: 1405, o: "o cabelo solto balança com brilho suave" },
  { f: 1424, o: "a câmera começa a voltar para o gancho" },
  { f: 1480, o: "o rabo apertado e as linhas voltam ao gancho e o texto retorna cheio" },
  { f: 1522, o: "a câmera estabiliza em escala 1,00 e fase zero" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
