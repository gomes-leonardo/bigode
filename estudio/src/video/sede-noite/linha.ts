// Linha do tempo do Short "sede-noite", 60 fps, 1470 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do quadro.
// Escala única: 1 unidade = 10 cm (quarto e cabeça em corte).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1470;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [156, 269, 457, 643, 823, 986, 1194, 1364];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 159, fim: 193, desc: "câmera sobe e gira até a vista de cima do copo" },
  { id: "T2", plano: "S03", ini: 272, fim: 307, desc: "câmera mergulha do copo para dentro do corte da boca" },
  { id: "T3", plano: "S04", ini: 461, fim: 500, desc: "câmera recua do corte e sobe em direção ao cérebro" },
  { id: "T4", plano: "S05", ini: 646, fim: 679, desc: "câmera desce do cérebro e orbita para o corte de perfil" },
  { id: "T5", plano: "S07", ini: 989, fim: 1027, desc: "câmera entra pelo corte de perfil até o macro dos dentes" },
  { id: "T6", plano: "S08", ini: 1197, fim: 1240, desc: "câmera sai do macro dos dentes e recua revelando a cabeceira" },
  { id: "T7", plano: "S09", ini: 1367, fim: 1410, desc: "órbita de volta ao enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 10, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

/** quadro 0: copo no centro (y~1000), despertador à direita e lua à esquerda, desfocados */
export const CAM0 = K([0, 0.755, 0], 5.95, 7, 7, 13, -0.25, 28);
const V0 = 0.07 / 156; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.055 * smooth(134, 160, tau)) });
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
/** posição da moldura com o corte da boca (S08) */
export const MOLD: V3 = [0.72, 1.30, -0.95];
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": return plano(f, "T1", K([0, 0.72, 0], 5.2, 2, 60, 9, -0.2, 28), K([0.29, 0.80, -0.22], 4.9, 13, 73, 7, -0.2, 28), K([0.29, 0.80, -0.24], 4.6, 19, 77, 7, -0.2, 28));
    case "S03": return plano(f, "T2", K([0, -0.62, 4.2], 4.3, 6, 12, 10), K([-0.13, -0.12, 0], 6.7, -5, 3, 7), K([-0.13, -0.11, 0], 6.2, 5, 2, 7));
    case "S04": return plano(f, "T3", K([-0.10, 0.04, 0], 2.0, 11, 9, 8), K([-0.30, 0.87, 0], 8.7, -7, 2, 6), K([-0.32, 0.92, 0], 8.0, 2, 1, 6));
    case "S05": return plano(f, "T4", K([-0.44, 1.18, 0], 4.4, -9, 10, 8), K([0.21, -0.19, 0], 8.3, 2, 1, 6), K([0.17, -0.16, 0], 7.7, 7, 1, 6));
    case "S06": return mixCam(K([0.27, -0.14, 0], 9.5, -4, 2, 6), K([0.27, -0.13, 0], 9.0, 4, 2, 6), clamp((f - 823) / 163));
    case "S07": return plano(f, "T5", K([0.15, 0, 0], 5.2, 13, 3, 8), K([0.21, 0.035, 0.20], 1.30, 27, 2, 6), K([0.215, 0.035, 0.20], 1.18, 33, 1, 6));
    case "S08": return plano(f, "T6", K([MOLD[0], MOLD[1], MOLD[2]], 1.5, 9, 3, 8, 0, 28), K([0.03, 0.84, 0], 7.1, -3, 6, 6, -0.2, 28), K([0.03, 0.84, 0], 6.7, 4, 6, 6, -0.2, 28));
    default: { const t = TI("T7"); return mixCam(K([0, 0.80, 0], 6.9, -12, 11, 9, -0.25, 28), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (20,30 s = 1218) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1218;
export const zoomPunch = (f: number) => (f < 1194 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1194, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 36, o: "uma gota de condensação escorre pelo vidro com reflexo da lua" },
  { f: 75, o: "a água ondula de leve e SEDE À NOITE pulsa" },
  { f: 114, o: "os ponteiros do despertador avançam" },
  { f: 137, o: "a câmera acelera o push-in em direção ao copo" },
  { f: 187, o: "uma gota cai na água e forma anéis concêntricos" },
  { f: 215, o: "o ícone da garrafa com X aparece e entra NEM SEMPRE É FALTA DE ÁGUA" },
  { f: 244, o: "o X se desfaz e os anéis se espalham pela água" },
  { f: 304, o: "as glândulas salivares aparecem brilhando e soltando gotinhas" },
  { f: 343, o: "o brilho das glândulas diminui, o medidor desce e entra MENOS SALIVA DURANTE O SONO" },
  { f: 383, o: "as gotinhas de saliva ficam raras e pequenas" },
  { f: 422, o: "a língua e o céu da boca perdem o brilho úmido" },
  { f: 494, o: "a língua e a mucosa ficam opacas e secas" },
  { f: 533, o: "o sinal luminoso sobe da boca até o cérebro e entra BOCA SECA VIRA SEDE" },
  { f: 577, o: "o cérebro acende em âmbar com o ícone de gota vazia" },
  { f: 613, o: "o ícone de gota vazia pulsa" },
  { f: 676, o: "a boca aberta aparece no corte de perfil" },
  { f: 710, o: "as fitas de ar entram pela boca e entra BOCA ABERTA: O AR SECA A BOCA" },
  { f: 750, o: "o ar passa sobre a língua, que fica mais fosca" },
  { f: 790, o: "mais fitas de ar passam e a mucosa fica ainda mais seca" },
  { f: 850, o: "o ícone do nariz entupido aparece com as vias em laranja e entra NARIZ ENTUPIDO" },
  { f: 883, o: "as ondas de ronco âmbar saem da garganta e entra RONCO" },
  { f: 916, o: "o ar-condicionado solta ar seco e entra AR SECO" },
  { f: 952, o: "o fluxo de ar pela boca fica mais forte e a boca mais seca" },
  { f: 1024, o: "a película brilhante de saliva cobre os dentes" },
  { f: 1061, o: "a película afina e entra DENTES MENOS PROTEGIDOS" },
  { f: 1106, o: "bactérias menta aparecem e o relógio com a lua passa" },
  { f: 1150, o: "a película quase some" },
  { f: 1218, o: "payoff com zoom-punch único: o copo cheio brilha no centro" },
  { f: 1256, o: "a garrafa e o frasco de soro aparecem e entra ÁGUA AO LONGO DO DIA, NARIZ CUIDADO" },
  { f: 1295, o: "a língua no pequeno quadro volta a brilhar úmida" },
  { f: 1331, o: "o selo menta de OK aparece sobre o copo" },
  { f: 1400, o: "o copo, a lua e o despertador voltam ao gancho e o texto retorna cheio" },
  { f: 1437, o: "câmera em escala 1,00 e fase zero: igual ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) if (b.f !== 1437) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
