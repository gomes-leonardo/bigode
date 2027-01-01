// Linha do tempo do Short "luz-banheiro", 60 fps, 1680 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do quadro.
// Escala do quarto: 1 unidade = 1 m. Nos planos por dentro (S03 a S05) a escala é a do olho e do cérebro.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1680;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [186, 384, 582, 780, 972, 1158, 1344, 1542];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"];
/** metros por unidade em cada plano (para a checagem de velocidade da câmera) */
export const METROS = [1, 1, 0.012, 0.05, 0.05, 1, 1, 1, 1];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 190, fim: 236, desc: "câmera passa pela fresta da porta e segue a faixa de luz até a cama" },
  { id: "T2", plano: "S03", ini: 388, fim: 427, desc: "câmera atravessa a pálpebra junto com a luz" },
  { id: "T3", plano: "S04", ini: 586, fim: 629, desc: "câmera segue o sinal de luz do olho até o cérebro" },
  { id: "T4", plano: "S06", ini: 976, fim: 1019, desc: "câmera sai do cérebro e volta para a cama" },
  { id: "T5", plano: "S08", ini: 1348, fim: 1393, desc: "câmera recua e abre o quadro mostrando a luz noturna baixa e a cama" },
  { id: "T6", plano: "S09", ini: 1546, fim: 1603, desc: "órbita suave de volta ao enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 8, df = 0, fov = 28): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

/** lugares: travesseiro na cama, olho acima dele e luz noturna no rodapé, longe da cama */
export const TRV: V3 = [0.33, 0.50, 2.76], OLHO: V3 = [0.33, 0.80, 2.62], NOT: V3 = [-0.80, 0.17, 0.05];
/** quadro 0: porta entreaberta ao fundo, faixa de luz no chão e a cama na frente */
export const CAM0 = K([0.10, 0.80, 1.55], 6.3, -7, 27, 6, 0);
const V0 = 0.07 / 186; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.05 * smooth(150, 190, tau)) });
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam, g0 = -1): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = g0 < 0 ? CORTES[i - 1] : g0, b = CORTES[i] ?? TOTAL; const k = clamp((f - a) / (b - a)); return mixCam(ini, mixCam(fim, fim2, g0 < 0 ? k : k * k * (3 - 2 * k)), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": return plano(f, "T1", K([0.39, 0.52, 2.3], 2.45, 180.5, 21, 6, -0.3, 46), K([0.36, 0.58, 2.6], 2.05, 181, 21, 5, 0, 40), K([OLHO[0], OLHO[1] - 0.03, OLHO[2]], 1.15, 176, 9, 5, 0, 32), 250);
    case "S03": return plano(f, "T2", K([-1.25, 0.0, 0], 4.2, -22, 6, 6, 0), K([-0.27, 0.0, 0], 10.2, -5, 4, 4, 0), K([-0.20, 0.0, 0], 9.3, 4, 4, 4, 0));
    case "S04": return plano(f, "T3", K([-0.60, -1.0, 0], 4.4, -16, 4, 6, 0), K([0.02, -0.12, 0], 8.7, 2, 4, 4, 0), K([0.08, -0.06, 0], 8.0, 9, 4, 4, 0));
    case "S05": return mixCam(K([0.05, -0.15, 0], 7.4, -9, 3, 5, 0), K([0.05, -0.22, 0], 6.3, 6, 2, 5, 0), EASE_OBJ(clamp((f - 780) / 240)) * 0.5 + 0.5 * clamp((f - 780) / 192));
    case "S06": return plano(f, "T4", K([0.21, 1.20, 2.5], 3.05, 2, 9.5, 5, 0), K([0.09, 0.72, 2.45], 3.6, -5, 17, 5, 0), K([0.10, 0.70, 2.5], 3.2, -1, 16, 5, 0));
    case "S07": return mixCam(K([0.10, 0.92, 0.9], 5.7, -3, 22, 5, 0), K([0.10, 0.84, 1.1], 5.1, 3, 23, 5, 0), clamp((f - 1158) / 186));
    case "S08": return plano(f, "T5", K([-0.34, 0.62, 0.98], 4.90, 1.5, 25.2, 6, 0.3, 23.5), K([-0.10, 0.68, 1.1], 5.4, 3, 26, 5, 0), K([-0.10, 0.68, 1.15], 5.05, 7, 25, 5, 0));
    default: { const t = TI("T6"); return mixCam(K([0.07, 0.79, 1.5], 6.22, 1.5, 26.3, 6, 0), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (22,80 s = 1368) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1368;
export const zoomPunch = (f: number) => (f < 1344 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1344, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 43, o: "a faixa de luz pulsa e fica mais forte" },
  { f: 89, o: "a faixa alcança o travesseiro e o texto do gancho pulsa" },
  { f: 112, o: "a fresta da porta brilha mais" },
  { f: 136, o: "partículas de luz flutuam na faixa amarela" },
  { f: 159, o: "a câmera acelera o push-in pela faixa de luz" },
  { f: 163, o: "o travesseiro fica iluminado pela faixa" },
  { f: 228, o: "a luz amarela sai fina pela fresta" },
  { f: 274, o: "a faixa chega ao travesseiro e entra SÓ UMA FRESTINHA" },
  { f: 298, o: "o texto SÓ UMA FRESTINHA pulsa" },
  { f: 323, o: "o olho 3D fechado aparece sobre o travesseiro" },
  { f: 342, o: "a pálpebra fechada recebe a claridade amarela" },
  { f: 358, o: "a claridade continua batendo na pálpebra" },
  { f: 373, o: "a câmera se aproxima da pálpebra" },
  { f: 420, o: "a pálpebra fica translúcida e alaranjada" },
  { f: 460, o: "a luz atravessa a pálpebra e entra A LUZ ATRAVESSA A PÁLPEBRA" },
  { f: 503, o: "a luz chega ao olho por dentro" },
  { f: 545, o: "a retina se ilumina de leve" },
  { f: 622, o: "o sinal de luz viaja pelo caminho luminoso" },
  { f: 667, o: "o cérebro acende em amarelo e entra O CÉREBRO ACHA QUE É DIA" },
  { f: 691, o: "o pequeno sol aparece ao lado do cérebro" },
  { f: 714, o: "o cérebro pulsa em amarelo" },
  { f: 736, o: "o sol gira devagar" },
  { f: 751, o: "o sinal de luz continua chegando ao cérebro" },
  { f: 830, o: "as gotas roxas de melatonina saem da glândula" },
  { f: 876, o: "a luz amarela chega, as gotas diminuem e entra MELATONINA FREADA" },
  { f: 926, o: "as gotas ficam mais lentas" },
  { f: 957, o: "as gotas quase param" },
  { f: 1012, o: "o medidor de sono aparece ao lado da cama" },
  { f: 1051, o: "as ondas ficam menores e mais rasas e entra SONO MAIS LEVE" },
  { f: 1094, o: "o relógio mostra a noite passando" },
  { f: 1111, o: "a faixa de luz continua sobre o travesseiro" },
  { f: 1129, o: "as ondas rasas continuam no medidor" },
  { f: 1198, o: "a porta do banheiro começa a se fechar" },
  { f: 1239, o: "a faixa de luz encolhe e some e entra APAGUE A LUZ" },
  { f: 1288, o: "o quarto fica escuro e tranquilo" },
  { f: 1307, o: "o travesseiro fica na penumbra suave" },
  { f: 1324, o: "a porta fechada, sem nenhuma fresta de luz" },
  { f: 1379, o: "payoff: a pequena luz noturna acesa perto do chão (zoom-punch único)" },
  { f: 1422, o: "a luz fraca ilumina só o piso e entra LUZ FRACA, BAIXA E LONGE" },
  { f: 1460, o: "a cama e o travesseiro ficam no escuro tranquilo" },
  { f: 1496, o: "o selo menta de OK aparece ao lado da luz noturna" },
  { f: 1521, o: "a luz noturna brilha de leve perto do chão" },
  { f: 1589, o: "a porta e a faixa voltam à posição do gancho e o texto retorna cheio" },
  { f: 1637, o: "a câmera estabiliza em escala 1,00 e fase zero" },
  { f: 1663, o: "a faixa de luz do gancho volta a pulsar" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), apagada na emenda do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24)); return k * (f > 1600 ? 1 - smooth(1662, 1678, f) : 1); };
/** faixas de luz: cada uma termina antes da batida seguinte (nunca some no meio do caminho); batida colada na próxima não tem faixa */
const FAIXAS_LUZ = BATIDAS.map((b, i) => ({ f: b.f, d: Math.min(34, (BATIDAS[i + 1]?.f ?? TOTAL) - b.f) })).filter((x) => x.d >= 14);
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of FAIXAS_LUZ) { const g = f - b.f; if (g >= 0 && g < b.d) { const t = g / b.d; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 1.2]; } } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
