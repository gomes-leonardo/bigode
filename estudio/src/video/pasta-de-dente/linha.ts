// Linha do tempo do Short "pasta-de-dente", 60 fps, 1650 quadros. Quadro = round(s x 60). Cortes, transições e batidas vêm do
// pedido; tudo aqui é função pura do quadro. 1 unidade = ~1 cm.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1650;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [135, 232, 418, 628, 780, 885, 997, 1163, 1309, 1417, 1533];
export const planoDe = (f: number) => 1 + CORTES.filter((c) => f >= c).length;
export const TRANS = [
  { id: "T0", ini: 138, fim: 177, desc: "push-in e leve órbita de 10 graus até o macro das cerdas" },
  { id: "T1", ini: 235, fim: 292, desc: "a câmera recua e orbita 20 graus até mostrar a torneira e a pia" },
  { id: "T2", ini: 422, fim: 486, desc: "a câmera sai do plano médio, orbita e mergulha até o macro das cerdas" },
  { id: "T3", ini: 631, fim: 696, desc: "a câmera recua do macro e orbita até a fileira de dentes" },
  { id: "T4", ini: 783, fim: 826, desc: "dolly curto para o dente, que fica em corte" },
  { id: "T5", ini: 888, fim: 928, desc: "pequeno recuo e órbita de 15 graus ao redor do dente" },
  { id: "T6", ini: 1000, fim: 1057, desc: "a câmera recua do corte do dente, orbita e chega à arcada" },
  { id: "T7", ini: 1166, fim: 1208, desc: "push-in da arcada até o macro dos dentes" },
  { id: "T8", ini: 1312, fim: 1355, desc: "a câmera recua do macro e orbita 20 graus ao redor da arcada" },
  { id: "T8b", ini: 1420, fim: 1455, desc: "pequeno travelling lateral até o copo de lado" },
  { id: "T9", ini: 1536, fim: 1595, desc: "órbita e recuo da arcada até o enquadramento do quadro 0 (loop)" },
];

export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; rol: number; fov: number; ab: number; df: number };
/** alvo, distância, azimute, elevação, rolagem (graus), abertura (px de desfoque) e ajuste do foco em relação ao alvo */
export const K = (alvo: V3, d: number, az: number, el: number, rol = 0, ab = 20, df = 0, fov = 26): Cam => ({ alvo, d, az, el, rol, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: lerp(a.d, b.d, t), az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), rol: lerp(a.rol, b.rol, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });


// lugares do mundo
export const DENTE: V3 = [-9.0, -0.6, 0];
export const ARC1: V3 = [3.1, -1.75, -8.0];
const D = (x: number, y: number, z = 0): V3 => [DENTE[0] + x, DENTE[1] + y, DENTE[2] + z];

export const CAM0 = K([-0.52, 0.22, 0], 13.9, 0, 6, 0, 20, -0.7);
const V0 = 0.07 / 135; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam): Cam => {
  const t = TRANS[i - 2], a = CORTES[i - 2], b = CORTES[i - 1] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), k);
};
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case 1: { const c = camLoop(f); return { ...c, alvo: [c.alvo[0], c.alvo[1] - 0.10 * smooth(124, 170, f), c.alvo[2]] }; }
    case 2: return plano(f, 2, K([0.30, 0.40, 0.4], 11.2, 15, 9, 0, 22, -0.6), K([0.30, 0.10, 0.6], 9.6, 25, 7, 0, 24, -0.5), K([0.35, -0.10, 0.6], 8.9, 28, 5, 0, 24, -0.5));
    case 3: return plano(f, 3, K([-0.6, 0.4, 0], 24, -20, 20, 0, 12), K([0.2, 1.5, -0.5], 44, 2, 13, 0, 7), K([0.3, 1.1, 0], 32, 6, 13, 0, 7));
    case 4: return plano(f, 4, K([0.2, 1.0, 0], 27, -16, 18, 0, 12), K([0.05, 1.18, 0.35], 9.6, 6, 40, 0, 16, -0.2), K([0.10, 1.12, 0.35], 8.4, -7, 46, 0, 16, -0.2));
    case 5: return plano(f, 5, K([-0.95, -0.75, 1.0], 7.0, 40, 12, 0, 18), K([-0.05, -0.35, 0.2], 18.5, 14, 4, 0, 9), K([0.0, -0.30, 0.2], 15.6, 5, 4, 0, 9));
    case 6: return plano(f, 6, K(D(0, 0.55), 19.5, 17, 9, 0, 8), K(D(0.0, 0.62), 15.4, 7, 7, 0, 8), K(D(0, 0.68), 13.8, 2, 7, 0, 8));
    case 7: return plano(f, 7, K(D(0.15, 0.95), 11.4, -9, 10, 0, 10), K(D(0.70, 0.52), 18.6, 6, 7, 0, 7), K(D(0.72, 0.58), 17.0, 11, 7, 0, 7));
    case 8: return plano(f, 8, K(D(0.2, 0.55), 12.0, -12, 9, 0, 10), K([0.35, -0.20, 0.1], 18.6, 9, 3, 0, 8), K([0.35, -0.22, 0.1], 16.6, 4, 3, 0, 8));
    case 9: return plano(f, 9, K([0.25, -0.50, 0.2], 11.6, 9.5, 5, 0, 10), K([0.15, -0.50, 0.35], 8.3, -9, 5, 0, 16), K([-0.05, -0.52, 0.35], 7.3, -15, 5, 0, 16));
    case 10: return plano(f, 10, K([0.1, -0.75, 0.35], 8.6, 13, 0, 0, 16), K([0.0, -0.95, 0], 18.0, -6, 0, 0, 8), K([0.0, -0.85, 0], 16.2, -10, 1, 0, 8));
    case 11: return plano(f, 11, K([-1.0, -0.62, 0], 14.6, -18, 5, 0, 8), K([0.75, -0.55, 0.2], 18.2, -2, 4, 0, 8), K([0.55, -0.58, 0.2], 17.0, 3, 4, 0, 8));
    default: { const t = TRANS[10]; return mixCam(K([ARC1[0] - 0.2, ARC1[1] - 0.6, ARC1[2]], 13.5, -26.5, 4, 0, 16), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (19,84 s = 1190) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1190;
export const zoomPunch = (f: number) => (f < 1166 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1166, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const ciclo = (f: number, periodo: number, fase = 0) => (((f / periodo + fase) % 1) + 1) % 1;
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export const prog = (f: number, f0: number, d: number) => (f <= f0 || f >= f0 + d ? 0 : (f - f0) / d);
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 24, o: "gotinhas espirram das cerdas" },
  { f: 51, o: "a pasta escorrega mais para a borda da cabeça" },
  { f: 78, o: "novo jato de água, a listra azul se desfaz" },
  { f: 105, o: "a pasta escorrega entre as cerdas" },
  { f: 132, o: "gota grande de pasta diluída cai da borda" },
  { f: 159, o: "a pasta escorre entre as cerdas e entra A PASTA ESCORREGA" },
  { f: 187, o: "a pasta desce pela lateral da cabeça" },
  { f: 211, o: "a gota grande se forma na borda e cai" },
  { f: 265, o: "a torneira aberta, filete de água caindo" },
  { f: 295, o: "a escova passa sob a água e entra MOLHA A ESCOVA" },
  { f: 328, o: "a torneira fecha, gotas pingam" },
  { f: 358, o: "o tubo entra pela direita e entra SÓ DEPOIS A PASTA" },
  { f: 388, o: "a pasta sai do tubo e cai nas cerdas" },
  { f: 455, o: "macro das cerdas com a pasta e a água" },
  { f: 489, o: "a água se mistura à pasta e entra A ÁGUA DILUI A PASTA" },
  { f: 523, o: "partículas de flúor juntas e brilhantes" },
  { f: 557, o: "as partículas se espalham e entra FLÚOR MENOS CONCENTRADO" },
  { f: 590, o: "partículas bem separadas, brilho mais fraco" },
  { f: 662, o: "a escova encosta nos dentes" },
  { f: 696, o: "a espuma cresce depressa e entra ESPUMA RÁPIDO" },
  { f: 730, o: "a espuma cobre os dentes e entra PARECE QUE JÁ LIMPOU" },
  { f: 761, o: "bolhas da espuma brilham" },
  { f: 806, o: "o corte do dente aparece, esmalte destacado" },
  { f: 831, o: "a camada de pasta com flúor pousa e entra FLÚOR NO ESMALTE" },
  { f: 859, o: "as partículas se acomodam no esmalte" },
  { f: 910, o: "o relógio sem números aparece e entra TEMPO DE CONTATO" },
  { f: 938, o: "o ponteiro avança, as partículas se incorporam" },
  { f: 965, o: "o esmalte ganha o escudo menta e entra PROTEGE O DENTE" },
  { f: 1030, o: "a arcada aparece com a camada de pasta e flúor" },
  { f: 1063, o: "o copo d'água entra e entra DEPOIS DE ESCOVAR" },
  { f: 1097, o: "o copo inclina e entra ENXÁGUA A BOCA" },
  { f: 1130, o: "a água começa a passar pelos dentes" },
  { f: 1189, o: "a água passa pelos dentes, retorno da música" },
  { f: 1214, o: "as partículas se soltam e entra LEVA EMBORA O FLÚOR" },
  { f: 1241, o: "as partículas vão embora com a corrente" },
  { f: 1270, o: "o esmalte fica sem o brilho, a água escorre" },
  { f: 1292, o: "última partícula levada pela água" },
  { f: 1338, o: "o excesso sai dos dentes e entra O CERTO: CUSPIR O EXCESSO" },
  { f: 1367, o: "o excesso cai para baixo" },
  { f: 1394, o: "a camada com flúor fica, brilho menta" },
  { f: 1445, o: "o copo fica de lado e entra SEM ENXAGUAR LOGO DEPOIS" },
  { f: 1474, o: "o copo se afasta para o lado" },
  { f: 1502, o: "o check menta aparece, o esmalte brilha" },
  { f: 1561, o: "a câmera chega ao enquadramento do quadro 0" },
  { f: 1588, o: "o filete bate nas cerdas, a pasta escorrega" },
  { f: 1616, o: "estado do quadro 0, texto-gancho cheio" },
  { f: 1637, o: "gotinhas espirram das cerdas" },
];
/** onda de luz suave do fundo em cada batida (sobe em 9 quadros, desce em 26), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) if (b.f !== 1637) k = Math.max(k, pulso(f, b.f, 9, 26), pulso(f + TOTAL, b.f, 9, 26)); return k; };
