// Linha do tempo do Short "som-de-chuva", 60 fps, 1620 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função
// pura do quadro. Escala: 1 unidade = 10 cm.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1620;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [171, 378, 576, 678, 861, 1053, 1254, 1458];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 175, fim: 223, desc: "a câmera sobe e passa a ver a cama de cima" },
  { id: "T2", plano: "S03", ini: 381, fim: 421, desc: "a câmera desce até a altura das ondas sonoras" },
  { id: "T3", plano: "S05", ini: 682, fim: 724, desc: "a câmera sai da cortina de som e vai até a folha com gotas" },
  { id: "T4", plano: "S06", ini: 865, fim: 909, desc: "a câmera sai da folha e vai até o gráfico de sono" },
  { id: "T5", plano: "S08", ini: 1258, fim: 1305, desc: "a câmera recua e abre o quadro com o celular na mesinha e a cama" },
  { id: "T6", plano: "S09", ini: 1463, fim: 1529, desc: "órbita suave retornando ao enquadramento exato do quadro 0" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 8, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

/** lugares: celular de pé na mesinha, travesseiro, folha (S05) e gráfico (S06) ficam lado a lado no mesmo mundo */
export const CELP: V3 = [-0.52, 1.03, 0.10], TRV: V3 = [1.02, 0, 1.05], FOLHA: V3 = [6.2, 1.0, 0], GRAF: V3 = [13, 1.1, 0];
export const CAM0 = K([0.18, 0.87, 0.50], 9.0, 20, 20, 8, -0.2);
const V0 = 0.07 / 171; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.10 * smooth(140, 185, tau)) });
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
export const CAM8 = K([0.10, 0.80, 0.5], 11.2, 12, 14, 7);
export const CAM7 = K([0.62, 0.84, 0.9], 8.6, 4, 13, 8);
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, "T1", K([0.30, 0.30, 0.30], 10.2, 9, 44, 7), K([0.26, 0.0, -0.04], 11.4, 2, 61, 5), K([0.26, 0.0, -0.04], 10.8, -3, 64, 5)); return mixCam(c, K([-0.30, 0.0, 0.20], 8.2, -3, 60, 5), vai(f, 352, 404)); }
    case "S03": return plano(f, "T2", K([0.20, 0.8, 0.2], 9.8, -8, 24, 6), K([0.22, 1.05, 0], 10.9, -6, 9, 4), K([0.22, 1.05, 0], 10.1, 4, 8, 4));
    case "S04": return mixCam(K([0.62, 0.86, -0.62], 13.2, 52, 14, 4), K([0.62, 0.80, -0.38], 12.2, 45, 13, 4), clamp((f - 576) / 102));
    case "S05": return plano(f, "T3", K([1.6, 1.2, 0], 7.4, 9, 7, 7), K([FOLHA[0], 0.86, 0], 9.0, -6, 9, 6), K([FOLHA[0], 0.86, 0], 8.4, 4, 7, 6));
    case "S06": return plano(f, "T4", K([FOLHA[0] + 0.6, 1.0, 0], 6.6, 10, 6, 7), K([GRAF[0], GRAF[1], 0], 9.4, -9, 6, 5), K([GRAF[0], GRAF[1], 0], 8.7, 5, 4, 5));
    case "S07": return mixCam(K([0.66, 0.82, 0.9], 9.4, -4, 14, 8), CAM7, smooth(1053, 1253, f) * 0.6 + 0.4 * clamp((f - 1053) / 200));
    case "S08": return plano(f, "T5", K([0.72, 0.62, 0.95], 6.6, 2, 11, 8), CAM8, K([0.06, 0.82, 0.45], 10.4, 17, 13, 7));
    default: { const t = TI("T6"); return mixCam(K([-0.15, 0.98, 0.3], 8.2, -2, 15, 9), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (21,30 s = 1278) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1278;
export const zoomPunch = (f: number) => (f < 1255 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1255, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 39, o: "as gotas escorrem mais rápido pela janela da tela" },
  { f: 82, o: "as ondas chegam ao travesseiro e SOM DE CHUVA pulsa no texto-gancho" },
  { f: 103, o: "novas ondas sonoras saem do celular" },
  { f: 125, o: "o travesseiro afunda de leve" },
  { f: 146, o: "a câmera acelera o push-in" },
  { f: 149, o: "as gotas brilham na tela" },
  { f: 215, o: "o relógio mostra o tempo passando" },
  { f: 263, o: "as ondas ficam mais fortes e entra SÓ PEGA NO SONO ASSIM" },
  { f: 288, o: "o texto SÓ PEGA NO SONO ASSIM pulsa" },
  { f: 314, o: "o travesseiro se acomoda" },
  { f: 334, o: "as gotas continuam caindo na tela" },
  { f: 350, o: "o relógio para de girar" },
  { f: 366, o: "a câmera começa a se aproximar do celular" },
  { f: 414, o: "as ondas azuis saem constantes do celular" },
  { f: 454, o: "a cortina uniforme de som se forma e entra SOM CONSTANTE" },
  { f: 497, o: "as ondas laranja de barulho de fora aparecem ao fundo" },
  { f: 539, o: "os carros passam ao fundo soltando ondas laranja" },
  { f: 579, o: "as ondas laranja avançam" },
  { f: 604, o: "as ondas laranja batem na cortina azul" },
  { f: 630, o: "as ondas se desfazem em partículas e entra ESCONDE O BARULHO DE FORA" },
  { f: 658, o: "o travesseiro fica protegido atrás da cortina" },
  { f: 717, o: "as gotas caem na folha" },
  { f: 759, o: "o coração que batia rápido aparece e entra MENOS ESTRESSE" },
  { f: 782, o: "o coração passa a bater devagar" },
  { f: 805, o: "o brilho calmo azul-claro envolve o coração" },
  { f: 826, o: "as gotas continuam caindo devagar na folha" },
  { f: 840, o: "o coração bate devagar mais uma vez" },
  { f: 902, o: "a lupa passa sobre o gráfico de sono" },
  { f: 942, o: "o ponto de interrogação aparece e entra AINDA SEM PROVA" },
  { f: 986, o: "o ponto de interrogação balança" },
  { f: 1005, o: "a lupa passa de novo sobre as barras" },
  { f: 1024, o: "as barras do gráfico ficam indefinidas" },
  { f: 1084, o: "as ondas sonoras do fone ficam grandes" },
  { f: 1116, o: "o medidor de volume começa a subir" },
  { f: 1147, o: "o medidor chega ao vermelho e entra VOLUME ALTO A NOITE TODA" },
  { f: 1182, o: "o relógio mostra a noite toda passando" },
  { f: 1213, o: "as ondas fortes pulsam ao redor do fone" },
  { f: 1238, o: "o medidor pisca em vermelho" },
  { f: 1291, o: "payoff: o medidor desce para o verde, com zoom-punch" },
  { f: 1334, o: "o celular mostra um timer e entra VOLUME BAIXO E TIMER" },
  { f: 1374, o: "as ondas sonoras ficam suaves" },
  { f: 1411, o: "o selo azul-menta de OK aparece ao lado do celular" },
  { f: 1436, o: "as ondas param e o travesseiro fica tranquilo" },
  { f: 1455, o: "o timer chega ao fim e a luz do abajur fica suave" },
  { f: 1514, o: "o celular e as ondas voltam ao gancho e o texto retorna cheio" },
  { f: 1570, o: "a câmera estabiliza em escala 1,00 e fase zero" },
  { f: 1600, o: "as gotas do gancho voltam a escorrer" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; BATIDAS.forEach((b, i) => { const du = Math.min(34, (BATIDAS[i + 1]?.f ?? BATIDAS[0].f + TOTAL) - b.f); for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < du) { const t = g / du; r = [-1 + 2 * t, (Math.sin(Math.PI * t) ** 1.2 * du) / 34]; } }); return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
