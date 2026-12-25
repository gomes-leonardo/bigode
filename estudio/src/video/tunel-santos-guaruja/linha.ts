// Linha do tempo do Short "tunel-santos-guaruja": 60 fps, 4830 quadros. Quadro = round(s x 60). Cortes, transições e batidas
// vêm do pedido; tudo é função pura do quadro. Escala da maquete: 1 unidade = 2,5 cm (bloco de 25 cm, canal de 40 cm).
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 4830;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [199, 305, 421, 534, 664, 862, 958, 1150, 1300, 1417, 1547, 1690, 1857, 2050, 2254, 2409, 2570, 2705, 2870, 3024, 3135, 3285, 3401, 3583, 3721, 3827, 3944, 4072, 4174, 4321, 4484, 4693];
export const NOMES = ["S01", "S02", "S02B", ...Array.from({ length: 30 }, (_, i) => `S${String(i + 3).padStart(2, "0")}`)];
export const idxDe = (f: number) => CORTES.filter((c) => f >= c).length;
export const planoDe = (f: number) => NOMES[idxDe(f)];
export const TRANS = [
  { id: "T1", ini: 202, fim: 246, desc: "a câmera sobe em guindaste e recua, abrindo o céu" },
  { id: "T1B", ini: 308, fim: 336, desc: "pequeno travelling lateral acompanhando o avião" },
  { id: "T2", ini: 424, fim: 464, desc: "a câmera orbita para cima e chega à vista aérea" },
  { id: "T3", ini: 537, fim: 576, desc: "a câmera desce da vista aérea e volta ao corte lateral" },
  { id: "T4", ini: 667, fim: 713, desc: "a câmera desce através da água até o subsolo" },
  { id: "T5", ini: 863, fim: 887, desc: "pequeno recuo e órbita de 10 graus" },
  { id: "T6", ini: 962, fim: 1021, desc: "a câmera sobe da água e orbita até o terreno em terra firme" },
  { id: "T7", ini: 1153, fim: 1193, desc: "a câmera desce da terra firme para o fundo do canal" },
  { id: "T8", ini: 1303, fim: 1336, desc: "a câmera sobe do fundo do canal e orbita até a vista aérea da doca" },
  { id: "T9", ini: 1420, fim: 1453, desc: "travelling lateral ao longo da fila de blocos" },
  { id: "T10", ini: 1550, fim: 1582, desc: "push-in e órbita até a vista lateral do bloco" },
  { id: "T11", ini: 1693, fim: 1733, desc: "a câmera recua e sobe para mostrar os guindastes" },
  { id: "T12", ini: 1860, fim: 1894, desc: "travelling lateral até a ponta de um bloco" },
  { id: "T13", ini: 2053, fim: 2099, desc: "a câmera sobe e orbita até a vista aérea da doca e do canal" },
  { id: "T14", ini: 2257, fim: 2297, desc: "a câmera desce da vista aérea para o corte lateral" },
  { id: "T15", ini: 2412, fim: 2446, desc: "push-in até o corte do bloco" },
  { id: "T16", ini: 2573, fim: 2607, desc: "a câmera sai do corte e acompanha o bloco descendo" },
  { id: "T17", ini: 2708, fim: 2743, desc: "travelling lateral até a emenda entre os blocos" },
  { id: "T18", ini: 2873, fim: 2907, desc: "pequeno recuo para mostrar os dois blocos inteiros" },
  { id: "T19", ini: 3026, fim: 3053, desc: "push-in até o corte da emenda" },
  { id: "T20", ini: 3139, fim: 3169, desc: "travelling lateral curto até a ponta livre do bloco novo" },
  { id: "T21", ini: 3288, fim: 3316, desc: "push-in até o close da borracha" },
  { id: "T22", ini: 3404, fim: 3439, desc: "a câmera recua do close e sobe um pouco" },
  { id: "T23", ini: 3586, fim: 3614, desc: "travelling lateral até o bloco torto" },
  { id: "T24", ini: 3724, fim: 3749, desc: "push-in até os pinos sob o bloco" },
  { id: "T25", ini: 3830, fim: 3857, desc: "travelling lateral curto sob o bloco" },
  { id: "T26", ini: 3947, fim: 3980, desc: "a câmera sobe e recua para mostrar o topo do túnel" },
  { id: "T27", ini: 4075, fim: 4100, desc: "pequeno travelling lateral" },
  { id: "T28", ini: 4177, fim: 4223, desc: "a câmera sobe do fundo até a superfície e chega à vista aérea" },
  { id: "T29", ini: 4324, fim: 4364, desc: "a câmera desce da superfície para dentro do túnel" },
  { id: "T30", ini: 4487, fim: 4533, desc: "a câmera sai do túnel e recua para a vista geral" },
  { id: "T31", ini: 4696, fim: 4749, desc: "a câmera sobe e volta ao enquadramento do quadro 0 (loop)" },
];
export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number };
export const K = (alvo: V3, d: number, az: number, el: number, fov = 34): Cam => ({ alvo, d, az, el, fov });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: a.d * (b.d / a.d) ** t, az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t) });

/** batidas do pedido (quadro, o que acontece) */
const B = (s: number, o: string) => ({ f: Math.round(s * 60), o });
export const BATIDAS: { f: number; o: string }[] = [
  B(0.45, "a ponte fantasma ganha contorno luminoso"), B(0.9, "o navio avança sob a ponte fantasma"), B(1.35, "os guindastes do porto giram de leve"), B(1.81, "a pista da ponte se desenha subindo"), B(2.26, "reflexos correm na superfície da água"), B(2.71, "a ponte fantasma pisca de leve como ideia"), B(3.11, "o navio e os reflexos seguem o ciclo"),
  B(3.8, "a ponte fantasma começa a subir"), B(4.3, "PONTE ALTA"), B(4.84, "a pista chega ao ponto mais alto"),
  B(5.55, "o avião entra no céu, voando baixo"), B(6.0, "ATRAPALHA OS AVIÕES"), B(6.51, "a linha coral marca a altura de risco"), B(6.82, "o avião segue e sai de perto da ponte"),
  B(7.48, "os navios em fila no canal"), B(7.93, "NAVIOS NO CANAL"), B(8.44, "outro navio entra na fila"),
  B(9.35, "a ponte fantasma começa a sumir"), B(9.8, "POR BAIXO DA ÁGUA"), B(10.31, "a linha passa por baixo do leito"), B(10.76, "a linha sobe na outra margem"),
  B(11.58, "as camadas de argila mole aparecem, CAVAR? NÃO"), B(12.09, "a tuneladora entra e começa a escavar"), B(12.71, "a argila cede, ARGILA MOLE"), B(13.33, "o buraco se deforma, a argila desaba"), B(13.95, "a tuneladora para"),
  B(14.67, "a tuneladora recua"), B(14.99, "VOCÊ NÃO FURA NADA"), B(15.34, "o subsolo volta a ficar liso"), B(15.69, "a linha tracejada volta a brilhar"),
  B(16.62, "o terreno em terra firme"), B(17.21, "PRONTO, EM TERRA"), B(17.86, "as bocas das vias aparecem"), B(18.45, "E AFUNDA"),
  B(19.68, "o fundo do canal liso"), B(20.14, "a draga entra e a caçamba desce"), B(20.6, "UMA VALA NO FUNDO"), B(21.11, "a vala larga e reta aparece"),
  B(22.05, "a doca seca aparece"), B(22.42, "NUMA DOCA SECA"), B(22.8, "o portão fechado aparece"), B(23.25, "os guindastes das bordas giram"),
  B(24.06, "o primeiro bloco sendo moldado"), B(24.5, "SEIS BLOCOS GIGANTES"), B(24.99, "o sexto bloco aparece"), B(25.44, "as ferragens e as formas ao redor"),
  B(26.27, "o bloco em destaque"), B(26.71, "a cota começa a se desenhar"), B(27.15, "~145 m CADA"), B(27.63, "os caminhões pequenos mostram a escala"),
  B(28.68, "os cabos descem"), B(29.2, "PESADO DEMAIS"), B(29.71, "os cabos tremem, o bloco não sai do chão"), B(30.33, "a seta para cima fica travada"), B(30.69, "os cabos afrouxam"),
  B(31.46, "a tampa de aço desliza para a ponta"), B(31.97, "PONTAS FECHADAS"), B(32.59, "o portão se abre um pouco e a água entra"), B(33.2, "A DOCA ENCHE"), B(33.81, "a água chega perto do topo dos blocos"),
  B(34.68, "o bloco boiando dentro da doca"), B(35.18, "O BLOCO FLUTUA"), B(35.79, "o portão abre e os rebocadores se posicionam"), B(36.4, "REBOCADORES PUXAM"), B(37.01, "o bloco sai para o canal"),
  B(38.09, "o bloco boiando acima da vala"), B(38.6, "PRECISA DESCER"), B(39.12, "a seta para baixo aparece"), B(39.63, "o bloco balança de leve"),
  B(40.66, "os compartimentos vazios no topo"), B(41.16, "ÁGUA NOS TANQUES DO TOPO"), B(41.77, "o nível dentro dos tanques sobe"), B(42.37, "os tanques quase cheios"),
  B(43.29, "o bloco começa a descer"), B(43.75, "AFUNDA DEVAGAR"), B(44.27, "bolhas sobem devagar"), B(44.73, "o bloco pousa dentro da vala"),
  B(45.61, "os dois blocos no fundo"), B(46.12, "A EMENDA"), B(46.74, "setas azuis empurram para a fresta"), B(47.26, "O PONTO MAIS FRACO"),
  B(48.34, "os guinchos hidráulicos aparecem"), B(48.86, "GUINCHOS PUXAM"), B(49.37, "o bloco novo desliza"), B(49.89, "os blocos quase encostam"),
  B(50.8, "a junta de borracha entre os blocos"), B(51.2, "A PRÓPRIA ÁGUA FAZ O RESTO"), B(51.69, "a borracha ainda sem apertar"), B(52.01, "a câmera se aproxima da junta"),
  B(52.75, "a ponta livre do bloco novo"), B(53.25, "A PRESSÃO DO CANAL EMPURRA"), B(53.81, "as setas empurram o bloco"), B(54.36, "o bloco anda os últimos centímetros"),
  B(55.22, "a borracha entre os blocos"), B(55.69, "A BORRACHA VEDA"), B(56.22, "a borracha se espalha, a água para"),
  B(57.2, "o bloco no fundo, a régua de profundidade"), B(57.72, "MAIS FUNDO, MAIS FORTE"), B(58.33, "a junta ainda mais apertada"), B(58.95, "o brilho de vedação percorre a emenda"), B(59.36, "as setas grandes continuam empurrando"),
  B(60.19, "o bloco pousado"), B(60.66, "FALTA NIVELAR"), B(61.18, "a linha de nível tracejada"), B(61.65, "o espaço vazio embaixo do bloco"),
  B(62.44, "os pinos de aço aparecem"), B(62.88, "PINOS DE AÇO"), B(63.36, "o bloco se endireita"),
  B(64.23, "os tubos embaixo do bloco"), B(64.66, "AREIA POR BAIXO"), B(65.25, "a areia preenche o espaço"),
  B(66.19, "o topo do túnel descoberto"), B(66.65, "POR CIMA, PEDRAS"), B(67.36, "as pedras cobrem o topo"),
  B(68.28, "a âncora desce arrastada"), B(68.69, "PROTEÇÃO CONTRA ÂNCORAS"), B(69.15, "o contêiner cai e para nas pedras"),
  B(70.07, "a balsa sai de uma margem"), B(70.58, "A BALSA HOJE"), B(71.19, "o relógio gira, ~18 min"), B(71.7, "a balsa segue, a música cai à metade"),
  B(72.53, "o túnel pronto, luzes acesas"), B(73.04, "PELO TÚNEL"), B(73.66, "~2 min"), B(74.28, "mais carros passam"),
  B(75.24, "a vista geral começa a aparecer"), B(75.75, "PARABÉNS!"), B(76.35, "os navios passam em cima"), B(76.96, "O PRIMEIRO TÚNEL IMERSO DO BRASIL"), B(77.56, "carros passando dentro do túnel"), B(77.97, "a câmera continua recuando"),
  B(78.69, "a câmera chega ao enquadramento do quadro 0"), B(79.15, "a ponte fantasma ganha contorno luminoso"), B(79.62, "estado do quadro 0, texto-gancho cheio"), B(80.09, "o navio avança sob a ponte fantasma"),
];
/** quadro da batida pelo segundo do pedido */
export const q = (s: number) => Math.round(s * 60);

export const CAM0 = K([-0.2, 2.9, -5], 60, 17, 9.5);
const V0 = 0.07 / 199; // push-in 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (g: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * g) });
/** poses de cada plano: chegada (antes da transição), pose depois da transição e pose no fim do plano */
const POSES: [Cam, Cam, Cam][] = [
  /* S01 */ [CAM0, CAM0, CAM0],
  /* S02 */ [K([0, 5, -9], 40, 12, 7), K([0, 10.5, -11], 66, 3, 4), K([0, 12.5, -11], 58, -3, 2)],
  /* S02B */ [K([2.2, 19.8, -11], 36, -17, 1), K([4.6, 20.2, -11], 37, -13, -1), K([6.0, 20.4, -11], 31, -9, -3)],
  /* S03 */ [K([0, 0, -16], 56, 12, 27), K([0, -1, -22], 72, 24, 47), K([0, -1, -25], 62, 31, 50)],
  /* S04 */ [K([0, -1, -12], 64, 20, 29), K([0, -4.2, -3], 62, 10, 9), K([0, -5.0, -2], 54, 4, 7)],
  /* S05 */ [K([0, 2.5, -2], 27, -10, 13), K([-0.6, -6.4, 0], 33, -16, 6), K([-0.4, -7.2, 0], 25, -23, 4)],
  /* S06 */ [K([1.0, -2.6, -2], 46, 4, 14), K([-1.6, -6.4, 0], 33, -14, 7), K([0.4, -6.0, 0], 28, -8, 6)],
  /* S07 */ [K([-5, -3, -2], 40, 14, 6), K([-15.2, 1.8, -3], 44, -3, 24), K([-7.0, -1.4, -2], 58, 4, 14)],
  /* S08 */ [K([-1, -2.5, -3], 44, 13, 17), K([0, -5.2, -3], 54, 5, 9), K([0.8, -7.4, -2], 41, -5, 12)],
  /* S09 */ [K([0, -1, 4], 48, 6, 27), K([0, -2, -11], 82, 12, 49), K([0, -3.4, -7], 58, 19, 38)],
  /* S10 */ [K([1.2, -3.4, 0], 38, 26, 32), K([0.8, -3.4, -8], 44, 34, 37), K([0, -3.4, -18], 54, 40, 44)],
  /* S11 */ [K([0.5, -3.2, -2], 48, 22, 27), K([0, -2.9, -0.4], 36, 4, 11), K([0, -2.6, -0.4], 40, -6, 13)],
  /* S12 */ [K([0, -2, -2], 44, -3, 19), K([0, 0.8, -3], 72, 9, 27), K([0, 0.2, -3], 58, 15, 29)],
  /* S13 */ [K([1.5, -3.6, -2], 34, 27, 36), K([4.4, -3.7, -2.2], 27, 37, 38), K([1.8, -3.0, -0.6], 50, 27, 42)],
  /* S14 */ [K([0, -1.0, 10], 62, 8, 33), K([0, -1.5, 0], 70, 25, 46), K([0, -1.2, 9.5], 60, 31, 42)],
  /* S15 */ [K([0, -2, -3], 50, 11, 27), K([0, -7.0, -2], 60, 4, 8), K([0, -7.0, -1.6], 52, -4, 7)],
  /* S16 */ [K([0, -1.8, -1], 38, 9, 10), K([0, -1.2, -0.6], 31, 6, 8), K([0.6, -1.1, -0.6], 26, -6, 9)],
  /* S17 */ [K([0, -4.6, -1.5], 46, -13, 15), K([0, -5.0, -2], 48, 5, 9), K([0, -9.8, -2], 38, 11, 11)],
  /* S18 */ [K([-4.5, -11.0, -1], 36, -6, 12), K([0, -10.9, -1], 38, 5, 13), K([0, -10.6, -0.6], 29, 11, 13)],
  /* S19 */ [K([3.2, -11.3, -1], 16, -9, 7), K([0.2, -10.9, -1], 40, 2, 9), K([0, -11.0, -0.6], 30, -6, 9)],
  /* S20 */ [K([0.4, 1.0, -2], 36, 9, 7), K([0.4, 1.6, -1.6], 26, 13, 10), K([0.6, 1.7, -1], 17.5, 17, 11)],
  /* S21 */ [K([3.4, -11.0, -1], 37, 7, 10), K([9.8, -10.7, -1.4], 40, 15, 13), K([9.4, -10.8, -1.4], 34, 21, 14)],
  /* S22 */ [K([0.5, 1.5, -1], 19, 11, 9), K([0.6, 1.6, -0.6], 13.5, 14, 11), K([0.45, 1.6, -0.4], 10.5, 18, 12)],
  /* S23 */ [K([2, -10.0, -1], 32, 13, 9), K([1.2, -7.0, -1.6], 57, 5, 11), K([1.8, -8.4, -1.6], 45, -4, 10)],
  /* S24 */ [K([-4, -11.4, -0.6], 33, -9, 8), K([0, -11.2, -0.6], 38, 2, 8), K([0.4, -11.8, -0.4], 28, 8, 6)],
  /* S25 */ [K([0, -8.6, -1], 46, 15, 14), K([1.9, -12.1, -0.2], 21, 3, 4), K([1.3, -11.9, -0.2], 25, -5, 5)],
  /* S26 */ [K([-4.5, -9.8, -0.6], 42, -13, 13), K([0, -12.0, -0.2], 27, 0, 6), K([0.8, -12.1, -0.2], 20, 7, 5)],
  /* S27 */ [K([0, -11, -1.4], 32, 5, 12), K([0, -9.3, -2.4], 45, 12, 24), K([0, -9.6, -2.2], 35, 18, 21)],
  /* S28 */ [K([-2.4, -7.6, -2], 38, -4, 13), K([0.1, -7.4, -2], 41, 4, 12), K([0.6, -8.4, -2], 32, 10, 12)],
  /* S29 */ [K([0, -3, -5], 46, 5, 18), K([0, 0, -10], 62, 15, 43), K([-0.6, 0, -10], 50, 20, 40)],
  /* S30 */ [K([0, -6.0, -1], 42, 3, 9), K([0, -10.4, -0.8], 22, 7, 6), K([1.2, -10.5, -0.8], 27, -4, 7)],
  /* S31 */ [K([0, -8.0, -0.6], 24, 4, 5), K([0, -4.0, -3], 58, 11, 9), K([0, -3.0, -5], 76, 18, 13)],
  /* S32 */ [K([0.5, -6.6, -2], 42, 3, 4), CAM0, CAM0],
];
/** quanto da pose de chegada sobra em cada transição para a câmera ficar abaixo de 90 graus/s e 3 m/s (calculado por scripts/tunel_camera.ts) */
export const FREIO: number[] = [1,1,0.8,0.75,1,0.56,1,1,0.42,1,0.62,0.74,1,1,0.89,1,0.8,1,1,1,1,1,0.86,1,0.45,0.72,1,1,0.78,1,0.92,1];
const passoBat = (f: number, a: number, b: number) => { const L = BATIDAS.filter((x) => x.f >= a && x.f < b - 8); if (!L.length) return (f - a) / (b - a); let s = 0; for (const x of L) s += smooth(x.f - 4, Math.min(b, x.f + 26), f); return 0.42 * clamp((f - a) / (b - a)) + 0.58 * (s / L.length); };
export const camera = (f: number): Cam => {
  const i = idxDe(f); if (i === 0) return camLoop(f); const t = TRANS[i - 1], b = CORTES[i] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); const [pc, p1, p2] = POSES[i]; const p0 = mixCam(i === 32 ? CAM0 : p1, pc, FREIO[i - 1]);
  if (i === 32) return mixCam(p0, camLoop(f - TOTAL), k);
  return mixCam(p0, mixCam(p1, p2, passoBat(f, t.fim, b)), k);
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (72,46 s) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 4348;
export const zoomPunch = (f: number) => (f < 4321 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(4321, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };
/** reflexo que corre na água em cada batida: posição -1..1 e força */
export const faixaBat = (f: number): [number, number] => { let r: [number, number] = [-9, 0]; for (const b of BATIDAS) if (b.f < 4800) for (const g of [f - b.f, f + TOTAL - b.f]) if (g >= 0 && g < 40) { const t = g / 40; r = [-1 + 2 * t, Math.sin(Math.PI * t) ** 0.8]; } return r; };
