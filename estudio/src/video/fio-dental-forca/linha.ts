// Linha do tempo do Short "fio-dental-forca", 60 fps, 1530 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função
// pura do quadro. Maquete ampliada: 1 unidade = 5 mm do dente real.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1530;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [168, 312, 456, 606, 744, 876, 1020, 1164, 1302, 1428];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 171, fim: 207, desc: "a câmera contorna os dentes e vem para a frente, mostrando o espaço entre eles" },
  { id: "T2", plano: "S04", ini: 459, fim: 495, desc: "a câmera atravessa a frente da gengiva e mostra o corte 3D por dentro" },
  { id: "T3", plano: "S06", ini: 747, fim: 783, desc: "a câmera sobe e gira até olhar os dentes de cima" },
  { id: "T4", plano: "S08", ini: 1023, fim: 1059, desc: "a câmera desce junto com o fio até a lateral do dente" },
  { id: "T5", plano: "S11", ini: 1431, fim: 1470, desc: "órbita suave retornando ao enquadramento exato do quadro 0" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 5, df = -1, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0, 1.25, 0], 20.8, -9, 13);
const V0 = 0.07 / 168; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => { const q = smooth(139, 172, tau); return { ...CAM0, d: CAM0.d / (1 + V0 * tau + 0.34 * q), az: CAM0.az + 0.03 * tau, alvo: [0, 1.25 - 0.05 * q, 0] }; };
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, "T1", K([0, 1.2, 0], 18, -19.5, 14.5), K([0, 1.55, 0], 12.6, -4, 10), K([0, 1.55, 0], 12.2, 4, 9)); return mixCam(c, K([0, 1.30, 0], 10.8, 7, 9), vai(f, 272, 330)); }
    case "S03": { const c = mixCam(K([0, 1.62, 0], 9.6, 13, 9), K([0, 1.52, 0], 9.0, 6, 9), clamp((f - 312) / 70)); return mixCam(c, K([0, 1.12, 0], 7.9, -4, 12), vai(f, 376, 436)); }
    case "S04": { const c = plano(f, "T2", K([0, 0.95, 0], 15.5, -18, 13), K([0, 0.68, 0], 8.0, -3, 6), K([0, 0.66, 0], 7.6, 3, 6)); return mixCam(c, K([0, 0.60, 0], 6.2, 6, 8), vai(f, 572, 636)); }
    case "S05": { const c = mixCam(K([0, 0.62, 0.3], 10.4, 15, 13), K([0, 0.46, 0.3], 9.4, 7, 13), clamp((f - 606) / 110)); return mixCam(c, K([0, 0.62, 0], 13.4, 0, 13), vai(f, 712, 760)); }
    case "S06": { const c = plano(f, "T3", K([0, 1.4, 0], 18, 17, 40), K([0, 1.75, 0], 14.6, 9, 56), K([0, 1.75, 0], 13.6, 2, 57)); return mixCam(c, K([0, 1.75, 0], 13.0, -4, 75), vai(f, 772, 866)); }
    case "S07": { const c = mixCam(K([0, 1.75, 0], 17.0, -24, 17), K([0, 1.60, 0], 15.0, -14, 14), clamp((f - 876) / 90)); return mixCam(c, K([0, 1.25, 0], 11.6, -3, 11), vai(f, 946, 1018)); }
    case "S08": return plano(f, "T4", K([0.3, 2.1, 0], 19.5, -32, 52), K([0.60, 1.72, 0], 14.4, -44, 42), K([0.62, 1.70, 0], 13.4, -38, 43));
    case "S09": { const c = mixCam(K([0, 1.2, 0], 20.5, 15, 12), K([0, 1.2, 0], 19.6, 8, 12), clamp((f - 1164) / 80)); return mixCam(c, K([0.25, 1.2, 0], 18.8, -7, 11), vai(f, 1224, 1310)); }
    case "S10": return mixCam(K([0.5, 1.05, 0], 27, -27, 15), K([0.85, 1.15, 0], 22.6, -17, 12), 1 - (1 - clamp((f - 1302) / 126)) ** 2.0);
    default: { const t = TI("T5"); return mixCam(K([0.45, 1.2, 0], 23.5, 7, 17), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): o plano do payoff entra em 1,10 e, no retorno da música (19,80 s = 1188), desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1188;
export const zoomPunch = (f: number) => (f < 1164 || f >= PAGA + 12 ? 1 : f < PAGA ? 1.1 : 1.1 - 0.1 * EASE_CAM((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 33, o: "o fio esticado tensiona e afunda entre os dentes" },
  { f: 69, o: "o fio passa pelo ponto de contato e COM FORÇA pulsa no texto-gancho" },
  { f: 93, o: "as linhas de força 3D aparecem ao lado do fio" },
  { f: 117, o: "o fio se aproxima da gengiva rosa" },
  { f: 141, o: "a câmera acelera o push-in até o espaço entre os dentes" },
  { f: 156, o: "o fio fica tensionado logo acima da gengiva" },
  { f: 171, o: "T1: a câmera contorna os dentes" },
  { f: 201, o: "os restos de comida e a placa aparecem entre os dentes" },
  { f: 231, o: "o fio desce com força e entra A FORÇA LIMPA MELHOR?" },
  { f: 255, o: "o fio raspa a lateral de um dente" },
  { f: 279, o: "parte da placa sai com o fio" },
  { f: 297, o: "o fio continua descendo rápido" },
  { f: 315, o: "entra a base dos dentes" },
  { f: 342, o: "o fio fica preso no ponto de contato" },
  { f: 372, o: "o fio escapa e entra DESCE DE UMA VEZ" },
  { f: 402, o: "o fio chega reto à gengiva" },
  { f: 426, o: "a gengiva afunda com o impacto" },
  { f: 444, o: "a gengiva volta devagar" },
  { f: 459, o: "T2: a câmera atravessa a frente da gengiva" },
  { f: 489, o: "a camada fina da gengiva aparece em corte" },
  { f: 519, o: "o fio pressiona a camada e entra GENGIVA FINA E DELICADA" },
  { f: 549, o: "a camada fina se curva sob o fio" },
  { f: 576, o: "o osso claro aparece embaixo da gengiva" },
  { f: 594, o: "a câmera se aproxima do ponto de pressão" },
  { f: 609, o: "entra a gengiva entre os dentes" },
  { f: 636, o: "o fio pressiona a gengiva" },
  { f: 663, o: "a pequena marca vermelha aparece e entra PEQUENO CORTE" },
  { f: 690, o: "a marca vermelha fica mais visível" },
  { f: 714, o: "a gotinha discreta aparece na borda da gengiva" },
  { f: 732, o: "a câmera recua mostrando os dois dentes" },
  { f: 747, o: "T3: a câmera sobe e gira" },
  { f: 774, o: "a placa aparece grudada na lateral dos dentes" },
  { f: 801, o: "o fio encosta na lateral e entra O FIO PRECISA ENCOSTAR NO DENTE" },
  { f: 828, o: "o fio raspa a lateral e a placa sai" },
  { f: 852, o: "a lateral do dente fica limpa" },
  { f: 867, o: "o fio passa para a lateral do outro dente" },
  { f: 879, o: "entra o fio acima dos dentes" },
  { f: 906, o: "o fio começa a entrar devagar" },
  { f: 933, o: "o fio faz o vai e vem e entra DEVAGAR, EM VAI E VEM" },
  { f: 960, o: "o fio passa pelo ponto de contato" },
  { f: 987, o: "o fio para logo acima da gengiva" },
  { f: 1008, o: "a gengiva fica intacta abaixo do fio" },
  { f: 1023, o: "T4: a câmera desce junto com o fio" },
  { f: 1050, o: "o fio começa a se curvar ao redor do dente" },
  { f: 1077, o: "o fio forma o C e entra CURVE O FIO EM C" },
  { f: 1104, o: "a letra C 3D aparece ao lado do fio" },
  { f: 1128, o: "o fio desliza para cima e para baixo e a música cai à metade" },
  { f: 1152, o: "a placa sai da lateral do dente" },
  { f: 1167, o: "entram os dentes limpos" },
  { f: 1194, o: "payoff: os dentes limpos e brilhantes, com zoom-punch" },
  { f: 1224, o: "a gengiva intacta aparece na base e entra DENTES LIMPOS, GENGIVA INTACTA" },
  { f: 1251, o: "o fio curvado em C sai devagar" },
  { f: 1275, o: "o selo azul-menta de OK aparece" },
  { f: 1290, o: "o brilho percorre os dentes limpos" },
  { f: 1305, o: "entram os dentes limpos de lado" },
  { f: 1332, o: "o celular 3D entra deslizando" },
  { f: 1359, o: "o ícone de compartilhar aparece e entra MANDA PRA QUEM PASSA COM FORÇA" },
  { f: 1386, o: "o ícone de compartilhar pulsa" },
  { f: 1410, o: "o brilho dos dentes pulsa" },
  { f: 1431, o: "T5: órbita suave de volta" },
  { f: 1458, o: "o celular sai deslizando e FIO DENTAL COM FORÇA? retorna cheio" },
  { f: 1488, o: "a câmera estabiliza em escala 1,00 e fase zero" },
  { f: 1512, o: "o fio do gancho volta a tensionar" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; BATIDAS.forEach((b, i) => { const du = Math.min(34, (BATIDAS[i + 1]?.f ?? BATIDAS[0].f + TOTAL) - b.f); for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < du) { const t = g / du; r = [-1 + 2 * t, (Math.sin(Math.PI * t) ** 1.2 * du) / 34]; } }); return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
