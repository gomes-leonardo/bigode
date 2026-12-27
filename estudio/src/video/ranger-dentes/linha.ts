// Linha do tempo do Short "ranger-dentes", 60 fps, 1680 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do
// quadro. Nos dentes 1 unidade = ~5 mm; no quarto 1 unidade = ~8 cm (miniatura).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1680;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [170, 329, 529, 736, 909, 1090, 1298, 1422, 1531];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S08B", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", ini: 173, fim: 212, desc: "recuo em órbita suave até o plano médio do Palito dormindo" },
  { id: "T2", ini: 332, fim: 371, desc: "push-in até a mandíbula anatômica em perfil" },
  { id: "T3", ini: 532, fim: 571, desc: "a câmera atravessa a mandíbula e entra no corte do molar" },
  { id: "T4", ini: 739, fim: 772, desc: "órbita de 15 graus e push-in no topo desgastado" },
  { id: "T5", ini: 912, fim: 951, desc: "recuo e inclinação até os três dentes com raízes" },
  { id: "T6", ini: 1093, fim: 1132, desc: "a câmera sobe da raiz até a articulação da mandíbula" },
  { id: "T7", ini: 1301, fim: 1340, desc: "push-in até a arcada iluminada" },
  { id: "T7B", ini: 1425, fim: 1458, desc: "órbita lateral de 20 graus aproximando o corte da placa" },
  { id: "T8", ini: 1534, fim: 1585, desc: "órbita e recuo até o enquadramento do quadro 0 (loop)" },
];
/** abertura da câmera dentro do S07 (batida de 19,46 s): da articulação ao Palito sentado */
export const ABRE = { ini: 1120, fim: 1224 };
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
/** alvo, distância, azimute, elevação, abertura (px de desfoque) e ajuste do foco em relação ao alvo */
export const K = (alvo: V3, d: number, az: number, el: number, ab = 14, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0.25, 0.26, 0.4], 19.6, -22, 6, 15, -0.6);
const V0 = 0.07 / 170; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TRANS[i], a = CORTES[i], b = CORTES[i + 1] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), k); };
/** Palito sentado (S07): posição do grupo, giro e cabeça */
export const SENTA = { x: 0.15, yaw: -0.18, cab: [0.0, 1.86, 1.42] as V3, esc: 0.112 };
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": return plano(f, 0, K([0.15, 0.2, 0.4], 10.8, -9, 30, 14), K([-0.20, 0.22, 0.25], 13.8, -26, 27, 13), K([-0.36, 0.30, 0.22], 12.2, -30, 26, 13));
    case "S03": return plano(f, 1, K([0.7, 0.1, 0], 44, -29, 9, 12), K([0.95, -0.12, 0.6], 33.5, -13, 5, 12), K([0.95, -0.12, 0.6], 31.2, -5, 4, 12));
    case "S04": return plano(f, 2, K([0, 0.6, 0], 23, -8, 11, 12), K([0, 0.72, 0], 15.8, 9, 9, 13), K([0, 0.72, 0], 14.2, 16, 9, 13));
    case "S05": return plano(f, 3, K([0, 0.25, 0], 14.6, 15.5, 9, 13), K([0, 0.34, 0], 11.0, 1, 13, 13), K([0, 0.40, 0], 10.2, -5, 14, 13));
    case "S06": return plano(f, 4, K([0.4, 0.9, 0], 16, 21, 17, 13), K([0, -1.25, 0], 34.5, 8, 7, 10), K([0, -1.25, 0], 32.2, -3, 6, 10));
    case "S07": {
      const [x, y, z] = SENTA.cab, r = SENTA.x; const perto = plano(f, 5, K([r + x - 0.18, y - 0.20, z + 0.10], 2.15, -44, 0, 7, -0.05), K([r + x - 0.17, y + 0.135, z - 0.13], 2.05, -53, 8, 6, -0.06), K([r + x - 0.17, y + 0.135, z - 0.13], 1.95, -55, 8, 6, -0.06));
      const t = smooth(ABRE.ini, ABRE.fim, f); const longe = mixCam(K([0.10, 0.66, 1.3], 21.0, -22, 11, 12), K([0.12, 0.72, 1.3], 19.4, -14, 10, 12), clamp((f - ABRE.ini) / (1298 - ABRE.ini))); const m = mixCam(perto, longe, t); const q = (m.d - perto.d) / (longe.d - perto.d); return { ...m, alvo: mixCam(perto, longe, q).alvo };
    }
    case "S08": return plano(f, 6, K([0, 0.3, -1.2], 48, 26, 14, 12), K([0.12, 0.10, -0.6], 34.0, 14, 7, 13, -1.0), K([0, 0.10, -0.6], 31.6, 4, 6, 13, -1.0));
    case "S08B": return plano(f, 7, K([0.3, 0.1, 0.4], 15.4, 28, 4, 14, -0.6), K([0.25, 0.08, 0.5], 12.0, 14, 4, 14, -0.6), K([0.25, 0.08, 0.5], 11.4, 9, 4, 14, -0.6));
    default: { const t = TRANS[8]; return mixCam(K([0.3, 0.1, 0.4], 16.0, -45, 15, 15, -0.5), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (22,09 s = 1325) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1325;
export const zoomPunch = (f: number) => (f < 1298 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1298, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 30, o: "os molares deslizam com mais força e o brilho de tensão pulsa" },
  { f: 60, o: "pó de esmalte se solta do contato e RANGER pulsa" },
  { f: 93, o: "nova onda de tensão laranja percorre as cúspides" },
  { f: 126, o: "os dentes apertam de novo e o brilho lateral cresce" },
  { f: 156, o: "a tensão volta ao ponto de transição para o corte" },
  { f: 203, o: "o recorte translúcido revela o cérebro e a trava dourada" },
  { f: 236, o: "a trava do freio se abre e entra SOLTA O FREIO DA MORDIDA" },
  { f: 269, o: "o pulso azul-claro desce do cérebro até a mandíbula" },
  { f: 299, o: "a mandíbula do Palito se fecha com firmeza" },
  { f: 365, o: "os músculos se contraem e acendem em laranja" },
  { f: 401, o: "as setas de pressão sobem e entra MAIS FORÇA QUE MASTIGANDO" },
  { f: 440, o: "a barra de força passa do nível normal" },
  { f: 476, o: "os molares tremem sob a compressão máxima" },
  { f: 506, o: "ondas concêntricas de pressão pulsam na mordida" },
  { f: 565, o: "a primeira passada lateral lixa e solta poeira de esmalte" },
  { f: 601, o: "ciclo de luas suaves ao fundo" },
  { f: 637, o: "nova passada afina o escudo e entra LIXA O ESMALTE" },
  { f: 676, o: "o esmalte fica bem fino no topo da coroa" },
  { f: 709, o: "o contorno pontilhado mostra o volume original" },
  { f: 772, o: "a dentina dourada fica totalmente exposta" },
  { f: 808, o: "microcanais e nervos acendem e entra CAMADA SENSÍVEL EXPOSTA" },
  { f: 844, o: "a onda fria encosta na superfície e dispara um brilho pelos nervos" },
  { f: 880, o: "os filamentos pulsam mais forte no interior do dente" },
  { f: 948, o: "as cúspides se achatam numa superfície reta" },
  { f: 990, o: "a lasca se solta da borda e entra ACHATAM, LASCAM OU RACHAM" },
  { f: 1026, o: "a trinca coral desce da coroa até a raiz" },
  { f: 1062, o: "a trinca até a raiz pulsa em destaque" },
  { f: 1129, o: "anéis de sobrecarga pulsam na articulação" },
  { f: 1168, o: "a câmera abre para o Palito sentado e entra DOR NA MANDÍBULA E NA CABEÇA" },
  { f: 1210, o: "o Palito leva a mão à mandíbula e à têmpora" },
  { f: 1249, o: "anéis suaves de dor irradiam da mandíbula até a têmpora" },
  { f: 1276, o: "a cena desacelera e a música cai à metade" },
  { f: 1325, o: "a placa se encaixa, zoom-punch único e entra PLACA DE BRUXISMO" },
  { f: 1358, o: "o brilho cristalino percorre a borda da placa" },
  { f: 1391, o: "a arcada inferior sobe e tenta deslizar contra a placa" },
  { f: 1449, o: "a mordida aperta e a placa comprime" },
  { f: 1476, o: "ondas laranja viram brilho azul e entra ABSORVE O IMPACTO" },
  { f: 1506, o: "o esmalte permanece íntegro e brilhante" },
  { f: 1567, o: "os molares voltam a se tocar sem proteção" },
  { f: 1603, o: "as linhas de tensão acendem de novo no contato" },
  { f: 1639, o: "o pó de esmalte surge no mesmo padrão do quadro 0 e o texto-gancho volta" },
  { f: 1666, o: "enquadramento, escala e fase idênticos ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; }; // sem varredura de luz na emenda do loop
