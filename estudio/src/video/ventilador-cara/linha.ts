// Linha do tempo do Short "ventilador-cara", 60 fps, 1680 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do quadro.
// Escala única: 1 unidade = 10 cm (quarto e rosto em corte).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1680;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [207, 415, 620, 827, 1004, 1190, 1375, 1556];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 211, fim: 259, desc: "câmera orbita da frente para a lateral do ventilador" },
  { id: "T2", plano: "S03", ini: 418, fim: 459, desc: "câmera segue as fitas de vento até o corte do rosto" },
  { id: "T3", plano: "S04", ini: 623, fim: 670, desc: "câmera se aproxima do nariz e desce até a boca" },
  { id: "T4", plano: "S06", ini: 1008, fim: 1051, desc: "câmera sai do corte do rosto e vai até as pás do ventilador" },
  { id: "T5", plano: "S08", ini: 1378, fim: 1420, desc: "câmera recua e mostra a distância entre o ventilador e a cama" },
  { id: "T6", plano: "S09", ini: 1560, fim: 1610, desc: "órbita suave de volta ao enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 10, df = 0, fov = 28): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

/** lugares do quarto: ventilador perto (criado-mudo), travesseiro, ventilador afastado (banquinho no fundo) e rosto da S06 */
export const VP: V3 = [-0.72, 0, -0.35], TRV: V3 = [0.98, 0.0, 1.02], VL: V3 = [-1.05, -0.35, -4.1], ROSTO6: V3 = [2.7, 1.0, 1.4];
export const MIRA = { yaw: 0.86, pit: 0.40 };
/** quadro 0: ventilador em cima à esquerda apontado para o travesseiro embaixo à direita (centro em y~1000) */
export const CAM0 = K([0.16, 0.86, 0.35], 10.6, 25, 14, 9, 0);
const V0 = 0.07 / 207; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.05 * smooth(172, 210, tau)) });
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam, g0 = -1): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = g0 < 0 ? CORTES[i - 1] : g0, b = CORTES[i] ?? TOTAL; const k = clamp((f - a) / (b - a)); return mixCam(ini, mixCam(fim, fim2, g0 < 0 ? k : k * k * (3 - 2 * k)), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": return plano(f, "T1", K([-0.45, 1.05, 0], 8.2, -17, 9, 8), K([-0.05, 0.95, 0.1], 9.6, -39, 8, 7), K([0.30, 0.90, 0.2], 9.0, -45, 7, 7), 330);
    case "S03": return plano(f, "T2", K([2.1, 0.35, 0], 5.4, 14, 5, 8), K([0.10, 0.15, 0], 8.7, -4, 2, 5), K([0.05, 0.13, 0], 8.0, 4, 2, 5));
    case "S04": return plano(f, "T3", K([0.22, 0.50, 0], 4.4, -9, 4, 7), K([0.14, 0.13, 0], 7.0, 3, 1, 5), K([0.12, 0.10, 0], 6.4, 8, 1, 5));
    case "S05": return mixCam(K([-0.56, -0.16, 0], 4.7, 7, 2, 6), K([-0.58, -0.20, 0], 3.9, -5, 1, 6), EASE_OBJ(clamp((f - 827) / 230)) * 0.5 + 0.5 * clamp((f - 827) / 177));
    case "S06": return plano(f, "T4", K([ROSTO6[0] - 0.1, ROSTO6[1] + 0.25, ROSTO6[2]], 5.2, 12, 3, 7), K([-0.36, 1.20, 0.1], 5.0, 28, 4, 8), K([0.18, 0.95, 0.4], 7.2, 32, 9, 7), 1090);
    case "S07": return mixCam(K([0.72, 0.62, 0.7], 9.2, -9, 15, 9, -0.4), K([0.74, 0.60, 0.7], 8.2, -2, 13, 9, -0.4), clamp((f - 1190) / 185));
    case "S08": return plano(f, "T5", K([0.55, 0.45, 0.6], 8.6, 7, 11, 8), K([-0.10, 0.80, -0.6], 13.6, -4, 14, 4), K([-0.10, 0.80, -0.6], 12.8, 2, 14, 4));
    default: { const t = TI("T6"); return mixCam(K([0.16, 0.95, 0.35], 12.0, 2, 19, 8, 0), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (23,31 s = 1399) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1399;
export const zoomPunch = (f: number) => (f < 1375 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1375, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 47, o: "as pás giram e as fitas de vento ficam mais fortes" },
  { f: 99, o: "o travesseiro afunda de leve e o texto do gancho pulsa" },
  { f: 125, o: "a fronha ondula com o vento" },
  { f: 151, o: "a grade brilha com o reflexo da lua" },
  { f: 177, o: "uma fita de vento grande atravessa o quadro e bate no travesseiro" },
  { f: 181, o: "a câmera acelera o push-in" },
  { f: 251, o: "as fitas sopram com brilhos frios de frescor" },
  { f: 299, o: "o relógio com a lua mostra as horas passando e entra A NOITE INTEIRA" },
  { f: 325, o: "o texto A NOITE INTEIRA pulsa" },
  { f: 351, o: "o vento continua soprando enquanto a lua passa" },
  { f: 371, o: "os ponteiros dão mais uma volta" },
  { f: 386, o: "a câmera segue as fitas de vento" },
  { f: 403, o: "a lua passa grande pela janela ao fundo" },
  { f: 452, o: "o corte de perfil aparece com olho, nariz e garganta brilhantes" },
  { f: 493, o: "o vento passa pelo olho, que perde o brilho, e entra OLHOS, NARIZ E GARGANTA RESSECADOS" },
  { f: 538, o: "o vento passa pelo nariz, que fica fosco" },
  { f: 582, o: "o vento desce pela garganta, que fica fosca" },
  { f: 662, o: "a cavidade do nariz fica marcada em laranja como bloqueada" },
  { f: 708, o: "a boca se abre e entra NARIZ RESSECADO, BOCA ABERTA" },
  { f: 734, o: "o nariz bloqueado pulsa em laranja" },
  { f: 758, o: "as fitas de ar entram direto pela boca" },
  { f: 781, o: "a boca aberta ganha contorno azul-claro" },
  { f: 797, o: "o fluxo de ar pela boca fica mais forte" },
  { f: 874, o: "o ar que entra pela boca passa pela garganta" },
  { f: 916, o: "a garganta fica fosca e áspera e entra GARGANTA ARRANHANDO" },
  { f: 962, o: "ondas laranja de irritação pulsam na garganta" },
  { f: 991, o: "a garganta pulsa de novo e o ar continua passando" },
  { f: 1043, o: "as pás aparecem com a camada fina de poeira" },
  { f: 1083, o: "as pás soltam partículas de poeira e entra POEIRA E ÁCAROS NO AR" },
  { f: 1126, o: "ácaros estilizados viajam nas fitas de vento" },
  { f: 1144, o: "uma nuvem grande de partículas atravessa o quarto" },
  { f: 1161, o: "as partículas se espalham em direção à cama" },
  { f: 1230, o: "o termômetro e o lenço de papel aparecem ao lado do travesseiro" },
  { f: 1270, o: "o termômetro e o lenço se desfazem em partículas e entra NEM SEMPRE É GRIPE" },
  { f: 1318, o: "o ventilador ao fundo continua soprando no travesseiro" },
  { f: 1339, o: "o lenço some de vez e o travesseiro fica em destaque" },
  { f: 1355, o: "o travesseiro se mexe e uma fita grande passa por cima dele" },
  { f: 1407, o: "payoff: o ventilador afastado gira de um lado para o outro (zoom-punch único)" },
  { f: 1446, o: "as fitas passam longe do travesseiro e entra MAIS LONGE, GIRANDO" },
  { f: 1482, o: "o travesseiro fica parado e tranquilo" },
  { f: 1514, o: "o selo menta de OK aparece sobre o ventilador" },
  { f: 1537, o: "as fitas de vento circulam pelo quarto longe da cama" },
  { f: 1599, o: "ventilador, travesseiro e fitas voltam ao gancho e o texto retorna cheio" },
  { f: 1642, o: "câmera em escala 1,00 e fase zero" },
  { f: 1664, o: "as fitas de vento do gancho pulsam no travesseiro" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), apagada na emenda do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24)); return k * (f > 1600 ? 1 - smooth(1662, 1678, f) : 1); };
/** faixas de luz: cada uma termina antes da batida seguinte (nunca some no meio do caminho); batida colada na próxima não tem faixa */
const FAIXAS_LUZ = BATIDAS.map((b, i) => ({ f: b.f, d: Math.min(34, (BATIDAS[i + 1]?.f ?? TOTAL) - b.f) })).filter((x) => x.d >= 14);
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of FAIXAS_LUZ) { const g = f - b.f; if (g >= 0 && g < b.d) { const t = g / b.d; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 1.2]; } } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
