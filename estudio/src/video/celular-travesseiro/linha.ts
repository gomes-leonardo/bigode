// Linha do tempo do Short "celular-travesseiro", 60 fps, 1680 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função
// pura do quadro. 1 unidade = ~6 cm na cama e na mesa; no corte da bateria a escala é a da bateria (1 unidade = ~2 cm).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1680;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [132, 307, 475, 598, 713, 892, 1047, 1155, 1290, 1500];
export const NOMES = ["S01", "S01B", "S02", "S03", "S04", "S05", "S06", "S07", "S07B", "S08", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T0", ini: 135, fim: 168, desc: "leve órbita de 15 graus e pequeno recuo" },
  { id: "T1", ini: 310, fim: 355, desc: "push-in até o celular e a tampa ficando translúcida" },
  { id: "T2", ini: 478, fim: 516, desc: "a câmera atravessa a tampa e entra no corte da bateria" },
  { id: "T3", ini: 601, fim: 644, desc: "a câmera sai do corte da bateria e desce para a vista lateral da cama" },
  { id: "T4", ini: 716, fim: 756, desc: "push-in e leve órbita de 10 graus de volta ao corte da bateria" },
  { id: "T5", ini: 895, fim: 935, desc: "a câmera recua e volta à vista lateral" },
  { id: "T6", ini: 1050, fim: 1091, desc: "a câmera orbita e recua para mostrar o celular saindo de baixo do travesseiro" },
  { id: "T6B", ini: 1158, fim: 1193, desc: "pequeno travelling lateral até o cartão de manual" },
  { id: "T7", ini: 1293, fim: 1326, desc: "travelling lateral da cama até a mesa de cabeceira" },
  { id: "T8", ini: 1503, fim: 1560, desc: "órbita e recuo até o enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
/** alvo, distância, azimute, elevação, abertura (px de desfoque) e ajuste do foco em relação ao alvo */
export const K = (alvo: V3, d: number, az: number, el: number, ab = 14, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0.10, 0.52, 2.95], 18.6, -8, 29, 16, -0.2);
const V0 = 0.07 / 132; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TRANS[i], a = CORTES[i], b = CORTES[i + 1] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), k); };
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S01B": return plano(f, 0, K([0.2, 0.55, 3.5], 14.4, 5, 36), K([0.15, 1.10, 3.1], 19.6, 20, 31), K([0.15, 1.10, 3.1], 17.9, 25, 30));
    case "S02": return plano(f, 1, K([0, 0.5, 3.2], 22, -18, 38, 14), K([0.05, 0.45, 3.45], 14.6, -7, 51, 13), K([0.05, 0.4, 3.55], 12.6, 2, 54, 13));
    case "S03": return plano(f, 2, K([0.2, 0.2, 0], 27, 0, 9, 10), K([0.0, 0.65, 0.3], 19.4, 15, 9, 12, -0.3), K([0.0, 0.65, 0.3], 17.0, 25, 7, 12, -0.3));
    case "S04": return plano(f, 3, K([0, 0.25, 1.9], 11.9, 74, 18, 12), K([0, 0.70, 0.62], 22.6, 88, 6, 9), K([0, 0.70, 0.95], 19.8, 84, 6, 9));
    case "S05": return plano(f, 4, K([0.5, 0.5, 0], 25, 30, 10, 12), K([0.72, 0.62, 0.3], 20.8, 19, 7, 12, -0.4), K([0.72, 0.62, 0.3], 19.2, 11, 6, 12, -0.4));
    case "S06": return plano(f, 5, K([0, 0.35, 2.2], 13, 72, 14, 12), K([0, 0.80, 1.05], 20.6, 86, 7, 9), K([0, 0.85, 1.35], 17.6, 82, 7, 9));
    case "S07": return plano(f, 6, K([0.2, 0.60, 3.2], 14.2, 13, 26, 14), K([0.05, 0.60, 3.7], 22.6, -4, 34, 13, -0.4), K([0.10, 0.65, 3.7], 21.4, -8, 34, 13, -0.4));
    case "S07B": return plano(f, 7, K([-1.0, 0.7, 3.8], 19.0, -13, 30, 14, -0.6), K([0.22, 0.85, 3.7], 20.6, -3, 28, 13, -0.6), K([0.25, 0.92, 3.7], 18.8, 3, 27, 13, -0.6));
    case "S08": return plano(f, 8, K([3.2, 0.7, 1.4], 22, 30, 24, 14), K([6.5, 0.40, 0.5], 22.0, 42, 27, 15, -0.2), K([6.0, 0.70, 0.3], 20.6, 57, 24, 15, -0.2));
    default: { const t = TRANS[9]; return mixCam(K([0.0, 0.5, 3.4], 16.5, 18, 35, 15, -0.2), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (17,90 s = 1074) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1074;
export const zoomPunch = (f: number) => (f < 1047 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1047, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 27, o: "o brilho de calor pulsa e cresce na fresta" },
  { f: 54, o: "o travesseiro afunda sobre o celular e TRAVESSEIRO pulsa" },
  { f: 84, o: "a ondulação de ar quente sobe pela borda do travesseiro" },
  { f: 114, o: "o LED de carga pisca e o calor volta ao ponto do ciclo" },
  { f: 162, o: "anéis translúcidos saem do celular" },
  { f: 189, o: "mais anéis se espalham e entra O MEDO É A RADIAÇÃO" },
  { f: 220, o: "uma onda de anéis mais forte na palavra radiação" },
  { f: 266, o: "o X coral risca os anéis na palavra Não e entra NÃO É ISSO" },
  { f: 284, o: "os anéis se desfazem e o calor volta a aparecer na fresta" },
  { f: 337, o: "o cabo se acende com o fluxo de luz âmbar" },
  { f: 364, o: "a tampa fica translúcida, a bateria aparece e entra O RISCO É CARREGANDO" },
  { f: 394, o: "a luz âmbar entra na bateria" },
  { f: 424, o: "o centro da bateria começa a brilhar em laranja" },
  { f: 451, o: "o brilho laranja se espalha pela bateria" },
  { f: 502, o: "as camadas internas da bateria aparecem" },
  { f: 527, o: "o brilho laranja nasce no centro e entra A BATERIA ESQUENTA" },
  { f: 554, o: "o calor cresce pelas camadas" },
  { f: 580, o: "ondas de calor sobem da bateria" },
  { f: 624, o: "o corte lateral: travesseiro, celular, colchão" },
  { f: 654, o: "o calor sobe, bate no travesseiro e entra O TRAVESSEIRO ABAFA" },
  { f: 683, o: "o calor preso se acumula entre o aparelho e o tecido" },
  { f: 744, o: "a bateria cercada pelo calor preso" },
  { f: 771, o: "as células começam a ficar opacas e entra O CALOR DESGASTA A BATERIA" },
  { f: 801, o: "o medidor de bateria aparece ao lado" },
  { f: 832, o: "a barra do medidor encolhe" },
  { f: 862, o: "as células ficam mais desbotadas" },
  { f: 923, o: "o calor preso fica mais intenso" },
  { f: 950, o: "o calor passa de laranja para vermelho e entra EM CASOS RAROS" },
  { f: 980, o: "a pequena chama surge na borda do celular e entra PODE VIRAR FOGO" },
  { f: 1010, o: "a chama lambe a borda do travesseiro" },
  { f: 1032, o: "a música cai à metade" },
  { f: 1072, o: "a música volta e o celular começa a deslizar para fora" },
  { f: 1100, o: "a chama se apaga e entra A APPLE PEDE" },
  { f: 1127, o: "o celular sai inteiro de baixo do travesseiro" },
  { f: 1141, o: "o calor some e o cartão de manual começa a aparecer" },
  { f: 1184, o: "o cartão de manual em destaque ao lado do celular" },
  { f: 1213, o: "o X coral se desenha sobre o ícone e entra NÃO CARREGUE DEBAIXO DO TRAVESSEIRO" },
  { f: 1242, o: "o celular ao lado do travesseiro, cabo ligado, sem calor" },
  { f: 1271, o: "o cartão dá um leve pulso" },
  { f: 1320, o: "o celular na mesa, tela para cima, cabo ligado" },
  { f: 1347, o: "linhas de ar circulam em volta e entra NUMA SUPERFÍCIE ABERTA" },
  { f: 1377, o: "o LED de carga aceso, sem calor" },
  { f: 1407, o: "a câmera mostra o travesseiro longe, ao fundo" },
  { f: 1437, o: "o ar continua circulando em volta do celular" },
  { f: 1467, o: "uma linha de ar passa por cima do celular e o LED pisca" },
  { f: 1488, o: "o celular na mesa, estável" },
  { f: 1527, o: "a câmera chega ao enquadramento do quadro 0" },
  { f: 1554, o: "o brilho de calor subindo, como no quadro 0" },
  { f: 1584, o: "estado do quadro 0, texto-gancho cheio" },
  { f: 1614, o: "o travesseiro afundando sobre o celular, igual ao quadro 0" },
  { f: 1650, o: "o brilho de calor e a ondulação, iguais ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return r; };
