// Linha do tempo do Short "arrancar-pelo-nariz", 60 fps, 1710 quadros. Cortes, transições e batidas vêm do pedido; tudo aqui é função pura do
// quadro. Escalas: corte do nariz, 1 unidade = ~6 mm; folículo, ~2,8 mm (macro estilizado); busto, ~25 mm; canal e vaso por dentro, ~5 mm.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1710;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [155, 350, 465, 582, 760, 962, 1074, 1198, 1397, 1600];
export const NOMES = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11"];
export const planoDe = (f: number) => NOMES[CORTES.filter((c) => f >= c).length];
export const TRANS = [
  { id: "T1", plano: "S02", ini: 158, fim: 197, desc: "mergulho pelo canal nasal acompanhando o fluxo de ar" },
  { id: "T2", plano: "S03", ini: 353, fim: 386, desc: "órbita descendo até o corte macro do folículo" },
  { id: "T3", plano: "S05", ini: 585, fim: 624, desc: "recuo do nariz revelando a cabeça escultural translúcida" },
  { id: "T4", plano: "S06", ini: 763, fim: 799, desc: "órbita suave para o perfil lateral transparente" },
  { id: "T5", plano: "S08", ini: 1077, fim: 1110, desc: "subida com o rastro laranja pela veia até a base do cérebro" },
  { id: "T6", plano: "S09", ini: 1201, fim: 1237, desc: "mergulho para dentro da junção venosa translúcida" },
  { id: "T7", plano: "S10", ini: 1400, fim: 1433, desc: "saída voltando para o corte limpo da entrada nasal" },
  { id: "T8", plano: "S11", ini: 1603, fim: 1645, desc: "órbita de volta ao enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number; ab: number; df: number };
export const K = (alvo: V3, d: number, az: number, el: number, ab = 10, df = 0, fov = 26): Cam => ({ alvo, d, az, el, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

export const CAM0 = K([0.62, -0.45, 0], 32.5, 12, -5, 9, -0.4);
const V0 = 0.07 / 155; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => { const q = smooth(131, 162, tau); return { ...CAM0, alvo: [CAM0.alvo[0] + 0.25 * q, CAM0.alvo[1] - 0.25 * q, 0], d: CAM0.d / (1 + V0 * tau + 0.10 * q) }; };
const TI = (id: string) => TRANS.find((t) => t.id === id)!;
/** plano com transição: ini -> fim com a curva de câmera na janela T; depois deriva devagar de fim para fim2 até o próximo corte */
const plano = (f: number, id: string, ini: Cam, fim: Cam, fim2: Cam): Cam => { const t = TI(id), i = NOMES.indexOf(t.plano), a = CORTES[i - 1], b = CORTES[i] ?? TOTAL; return mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); };
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case "S01": return camLoop(f);
    case "S02": { const c = plano(f, "T1", K([0.5, 0.35, -1.5], 10.5, 9, 4, 8, 6, 40), K([0, 0.05, -7.2], 8.2, 0, 1, 7, 0, 40), K([0, 0, -7.4], 7.4, -4, -1, 7, 0, 40)); return mixCam(c, K([0, -0.25, -10.5], 9.0, -2, 0, 7, 6, 40), vai(f, 306, 350)); }
    case "S03": { const c = plano(f, "T2", K([0, 0.9, 0], 14, -8, 18, 10), K([0, -1.0, 0], 24.0, 0, 7, 8), K([0, -0.85, 0], 22.6, 6, 6, 8)); return mixCam(c, K([0, -1.0, 0], 19.6, 9, 12, 8), vai(f, 430, 474)); }
    case "S04": { const c = mixCam(K([0, -0.75, 0.2], 15.0, -11, 17, 11), K([0, -0.80, 0.2], 13.8, -5, 19, 11), clamp((f - 465) / 116)); return mixCam(c, K([0, -1.25, 0], 10.2, 7, 26, 11), vai(f, 530, 584)); }
    case "S05": { const c = plano(f, "T3", K([0, -0.55, 2.0], 7.0, -13, -6, 10), K([0, -0.85, 0], 29.5, 0, 1, 7), K([0, -0.80, 0], 27.8, -4, 1, 7)); return mixCam(c, K([0, -0.55, 0], 26.5, -26, 1, 7), vai(f, 731, 784)); }
    case "S06": { const c = plano(f, "T4", K([0, -0.45, 0.2], 26, -64, 2, 7), K([0, -0.50, 0.1], 25.5, -79, 2, 6), K([0, -0.45, 0.1], 24.2, -84, 2, 6)); return mixCam(c, K([0, 0.05, 0.35], 17.0, -80, 1, 6), vai(f, 928, 968)); }
    case "S07": { const c = mixCam(K([0, -1.75, 0], 24.5, -8, 11, 9), K([0, -2.0, 0], 22.8, -3, 9, 9), clamp((f - 962) / 60)); return mixCam(c, K([0, -3.8, 0], 19.2, 6, 6, 9), vai(f, 1012, 1050)); }
    case "S08": { const c = plano(f, "T5", K([0, -0.35, 1.5], 12.5, -68, -3, 7), K([0, 2.40, -1.0], 26.0, -80, 3, 6), K([0, 2.35, -1.0], 24.6, -86, 4, 6)); return mixCam(c, K([0, 1.85, -1.7], 18.5, -84, 2, 6), vai(f, 1166, 1206)); }
    case "S09": { const c = plano(f, "T6", K([0.5, 0.4, 9], 16, 12, 6, 8, 0, 34), K([0, 0, -5.5], 12.2, 0, 0, 7, 0, 34), K([0, 0, -5.5], 10.6, -6, 2, 7, 0, 34)); return mixCam(c, K([0, 0, -5.5], 17.8, -2, 1, 7, 0, 34), smooth(1372, 1402, f) * 0.999); }
    case "S10": { const c = plano(f, "T7", K([1.0, -0.6, -0.4], 10.5, 4, -9, 10), K([0.35, -1.15, 0], 32.0, 9, -4, 8, -0.4), K([0.30, -1.25, 0], 30.0, 6, -3, 8, -0.4)); const d = mixCam(c, K([0.45, -1.05, 0], 26.5, 3, -2, 8, -0.4), vai(f, 1508, 1556)); return mixCam(d, K([0.45, -0.5, 0], 30.5, 6, -3, 8, -0.4), vai(f, 1560, 1604)); }
    default: { const t = TI("T8"); return mixCam(K([0.75, 0.20, 0], 29.0, -6, 3, 9, -0.4), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (23,69 s = 1421) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1421;
export const zoomPunch = (f: number) => (f < 1397 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1397, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 33, o: "a pinça aumenta a tração e o reflexo percorre o metal" },
  { f: 69, o: "o anel âmbar pulsa mais forte e NARIZ pulsa" },
  { f: 105, o: "os fios vizinhos balançam na entrada do canal" },
  { f: 135, o: "a câmera acelera o push-in para dentro do canal" },
  { f: 194, o: "fitas de ar entram trazendo poeira dourada e germes" },
  { f: 233, o: "os fios prendem as partículas e entra FILTRO CONTRA POEIRA E GERMES" },
  { f: 275, o: "o ar purificado atravessa limpo" },
  { f: 314, o: "os pulmões luminosos brilham em azul-menta" },
  { f: 383, o: "a pinça puxa o fio e o bulbo começa a subir" },
  { f: 416, o: "o bulbo se solta inteiro, o anel âmbar acende e entra PUXADO PELA RAIZ" },
  { f: 443, o: "a pinça leva o fio para fora e a cavidade fica vazia" },
  { f: 498, o: "ondas laranja pulsam da microferida e entra FERIDA MINÚSCULA NA RAIZ" },
  { f: 534, o: "push-in mostra a profundidade da abertura" },
  { f: 561, o: "destaque luminoso marca a entrada aberta" },
  { f: 621, o: "as três arestas laranja se traçam da ponte do nariz aos cantos da boca" },
  { f: 660, o: "o triângulo preenche em laranja e entra TRIÂNGULO DO PERIGO DO ROSTO" },
  { f: 705, o: "o triângulo pulsa com contorno nítido" },
  { f: 735, o: "a câmera começa a orbitar para o perfil" },
  { f: 805, o: "pulsos de luz saem do nariz e sobem pelas veias" },
  { f: 847, o: "a rede atrás dos olhos acende e entra VEIAS LIGADAS ATRÁS DOS OLHOS" },
  { f: 896, o: "novos pulsos percorrem toda a rota" },
  { f: 935, o: "push-in na junção entre o nariz e a rota venosa" },
  { f: 965, o: "esferas de bactérias entram pelo poro aberto" },
  { f: 998, o: "as bactérias atravessam o fundo do folículo e entra BACTÉRIAS ENTRAM ALI" },
  { f: 1034, o: "as esferas alcançam o vaso e o ponto de entrada acende em laranja" },
  { f: 1055, o: "o fluxo empurra as partículas na direção da câmera" },
  { f: 1110, o: "o rastro atinge a rede sob o cérebro e entra INFECÇÃO PERTO DO CÉREBRO" },
  { f: 1149, o: "anéis de alerta laranja pulsam na base do cérebro" },
  { f: 1176, o: "a luz escurece ao redor com foco na junção dos vasos" },
  { f: 1243, o: "esferas rubi-âmbar se agrupam no centro do vaso" },
  { f: 1285, o: "o coágulo fecha a passagem e entra COÁGULOS GRAVES NESSA ROTA" },
  { f: 1324, o: "anéis de pressão âmbar pulsam na parede do vaso" },
  { f: 1357, o: "o brilho rubi do coágulo intensifica" },
  { f: 1381, o: "a câmera acelera para fora do vaso" },
  { f: 1421, o: "payoff com zoom-punch único: a pinça recua e o aparador entra" },
  { f: 1466, o: "o aparador corta só a ponta do fio e entra APARE A PONTA, NUNCA PUXE" },
  { f: 1520, o: "o escudo azul-menta envolve a raiz intacta" },
  { f: 1568, o: "a luz limpa percorre todo o filtro de fios" },
  { f: 1639, o: "a pinça e o anel voltam ao gancho e o texto retorna cheio" },
  { f: 1678, o: "câmera em escala 1,00 e fase zero: igual ao quadro 0" },
];
/** onda de luz suave em cada batida (sobe em 9 quadros, desce em 24), com a volta do loop */
export const luzBat = (f: number) => { let k = 0; for (const b of BATIDAS) if (b.f !== 1678) k = Math.max(k, pulso(f, b.f, 9, 24), pulso(f + TOTAL, b.f, 9, 24)); return k; };
/** faixa de luz que corre pela cena em cada batida: posição -1..1 e força (apagada na emenda do loop) */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 34) { const t = g / 34; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return [r[0], r[1] * smooth(2, 20, Math.min(f, TOTAL - f))]; };
