// Linha do tempo do Short "arrancar-cilios", 60 fps, 1650 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do
// quadro. Escalas: borda e corte, 1 unidade = ~2,8 mm; olho em perfil, 1 unidade = ~12 mm; Palito em miniatura (cabeça de ~19 cm).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1650;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [148, 352, 558, 760, 968, 1176, 1358, 1515];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", ini: 151, fim: 190, desc: "órbita e recuo da borda da pálpebra até o perfil 3D do olho" },
  { id: "T2", ini: 355, fim: 394, desc: "push-in através da pálpebra até o corte do folículo" },
  { id: "T3", ini: 561, fim: 597, desc: "órbita de 17 graus subindo até a borda externa da pálpebra" },
  { id: "T4", ini: 763, fim: 802, desc: "plano médio do Palito e mergulho 3D em direção ao poro" },
  { id: "T5", ini: 971, fim: 1007, desc: "órbita revelando o folículo saudável" },
  { id: "T6", ini: 1179, fim: 1215, desc: "push-in até o fundo do canal folicular" },
  { id: "T7", ini: 1361, fim: 1394, desc: "giro revelando a borda cicatrizada, o fio torto e o folículo vazio" },
  { id: "T8", ini: 1518, fim: 1563, desc: "órbita de volta ao enquadramento do quadro 0 (loop)" },
];
/** mergulho do S05: começa dentro da T4 e assenta no poro (batida de 13,26 s) */
export const MERG = { ini: 761, fim: 824 };
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 14, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0, 0.36, 0.35], 22.0, -20, 13, 7, -0.3);
const V0 = 0.07 / 148; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.055 * smooth(118, 150, tau)) });
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TRANS[i], a = CORTES[i], b = CORTES[i + 1] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), k); };
/** Palito (S05): escala do grupo e posição da cabeça para a pálpebra do olho da direita cair na origem */
export const PK = 75;
export const CAB: V3 = [-0.36 * 0.402 * PK, -8.2 - 0.0415 * PK, -0.40 * PK - 1.6];
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, 0, K([0.05, 0.72, 0.95], 4.6, 46, 9, 12), K([0, 0.10, 0.52], 13.2, 62, 6, 10), K([0, 0.12, 0.50], 11.8, 74, 4, 10)); return mixCam(c, K([0.05, 0.78, 1.02], 4.2, 66, 8, 12), 0.80 * EASE_CAM(clamp((f - 322) / 44))); }
    case "S03": { const c = plano(f, 1, K([0, 0.7, 0], 12.5, -12, 19.5, 13), K([0, -1.05, 0], 21.5, 0, 7, 9), K([0, -1.0, 0], 20.4, 7, 6, 9)); return mixCam(c, K([0, 0.30, 0], 13.6, 11, 24, 11), EASE_CAM(clamp((f - 527) / 50))); }
    case "S04": { const c = plano(f, 2, K([0, -0.75, 0.6], 16.0, -7, 9.5, 13), K([0, 0.12, 0.5], 13.2, -5, 26, 13), K([0, 0.14, 0.5], 12.0, 0, 28, 13)); return mixCam(c, K([0.05, 0.05, 0.5], 9.0, 15, 30, 13), EASE_CAM(clamp((f - 698) / 62))); }
    case "S05": {
      const a = K([CAB[0] + 3, CAB[1] - 0.26 * PK, CAB[2] + 20], 325, -9, 3, 9), b = K([0.10, 0.10, 0.55], 13.0, -4, 25, 13); const m0 = mixCam(a, { ...a, d: 296 }, clamp((f - 760) / 40)); const t = EASE_MERG(clamp((f - MERG.ini) / (MERG.fim - MERG.ini))); const m = mixCam(m0, b, t); const q = (m.d - b.d) / (m0.d - b.d); const c = { ...m, alvo: mixCam(b, m0, q).alvo };
      return mixCam(c, K([0, 0.30, 0.8], 11.4, 8, 22, 13), smooth(850, 968, f));
    }
    case "S06": return plano(f, 4, K([0, -0.9, 0], 19, 17.5, 11, 10), K([0, -0.38, 0], 21.6, 2, 7, 9), K([0, -0.30, 0], 20.2, -6, 6, 9));
    case "S07": { const c = plano(f, 5, K([0, -1.4, 0], 21, 13, 9, 10), K([0, -2.85, 0], 14.4, -2, 4, 11), K([0, -2.95, 0], 12.6, -9, 3, 11)); return c; }
    case "S08": { const c = plano(f, 6, K([0.35, 0.9, -0.2], 19.5, 37, 14.5, 12), K([0.25, 0.95, -0.35], 15.8, 51, 12, 12), K([0.25, 0.9, -0.35], 15.0, 54, 13, 12)); return mixCam(c, K([0.90, -0.02, 0.3], 11.6, 36, 33, 13), EASE_CAM(clamp((f - 1444) / 56))); }
    default: { const t = TRANS[7]; return mixCam(K([0.75, 0.30, 0.35], 16.5, 1, 18, 9, -0.2), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** curva do mergulho: ease in-out com o pico dentro da T4 e chegada longa */
const EASE_MERG = (x: number) => { const t = 1 - (1 - x) ** 1.55; return t * t * t * (t * (t * 6 - 15) + 10); };
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (23,03 s = 1382) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1382;
export const zoomPunch = (f: number) => (f < 1358 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1358, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 30, o: "a tração no cílio central aumenta e o brilho no bulbo pulsa" },
  { f: 60, o: "ondas de tensão percorrem a borda e ARRANCAR pulsa" },
  { f: 90, o: "a base do folículo se estica com brilho coral" },
  { f: 123, o: "a câmera acelera o push-in" },
  { f: 187, o: "a poeira dourada voa para o olho e bate nos cílios" },
  { f: 223, o: "gotas de suor param na curva dos cílios e entra BLOQUEIA POEIRA E VENTO" },
  { f: 259, o: "as linhas de vento são desviadas pela barreira" },
  { f: 295, o: "o filme lacrimal brilha protegido" },
  { f: 328, o: "a câmera mergulha para a base de um cílio" },
  { f: 391, o: "a tração puxa o fio com o bulbo ainda preso" },
  { f: 430, o: "o bulbo vivo se solta e entra ARRANCA A RAIZ VIVA" },
  { f: 466, o: "anéis de microtrauma irradiam nas paredes do canal" },
  { f: 505, o: "o fio sai por inteiro e a cavidade fica vazia" },
  { f: 535, o: "a câmera inclina para a abertura do poro" },
  { f: 597, o: "o halo coral contorna o poro aberto" },
  { f: 633, o: "setas translúcidas apontam a entrada e entra ENTRADA NA PÁLPEBRA" },
  { f: 670, o: "a boca do folículo pulsa e os cílios vizinhos balançam" },
  { f: 706, o: "push-in lateral na margem" },
  { f: 736, o: "a luz muda aos poucos antes do Palito" },
  { f: 796, o: "a câmera mergulha do dedo até o poro" },
  { f: 832, o: "bactérias verde-lima entram no canal" },
  { f: 868, o: "o terçol se forma em relevo coral e entra BACTÉRIAS E TERÇOL" },
  { f: 907, o: "anéis de calor pulsam em volta do terçol" },
  { f: 943, o: "o relevo coral se acalma" },
  { f: 1007, o: "o novo bulbo brilha em azul-menta" },
  { f: 1043, o: "o broto do novo cílio sobe pelo canal" },
  { f: 1079, o: "blocos do arco temporal acendem e entra SEIS A DEZ SEMANAS" },
  { f: 1118, o: "a ponta do novo cílio desponta na borda" },
  { f: 1151, o: "o cílio novo alcança os vizinhos" },
  { f: 1212, o: "duas puxadas rápidas fazem o canal vibrar em coral" },
  { f: 1248, o: "as fibras de cicatriz se formam e entra CICATRIZ NA RAIZ" },
  { f: 1284, o: "o tecido endurece e deforma o canal" },
  { f: 1323, o: "a raiz fica comprimida e a música cai à metade" },
  { f: 1382, o: "zoom-punch único: o cílio torto curva para o olho" },
  { f: 1415, o: "o arco de alerta coral destaca o fio e entra TORTO OU NUNCA MAIS" },
  { f: 1451, o: "a câmera desliza para o folículo selado e vazio" },
  { f: 1487, o: "o brilho frio destaca o espaço vazio" },
  { f: 1548, o: "o cílio central volta ao foco" },
  { f: 1581, o: "a tração recomeça e as linhas de tensão acendem" },
  { f: 1614, o: "o texto-gancho volta" },
  { f: 1638, o: "enquadramento, escala e fase idênticos ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) if (b.f !== 1638) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
