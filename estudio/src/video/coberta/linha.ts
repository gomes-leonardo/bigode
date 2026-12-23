// Linha do tempo do Short "dormir sem coberta", 60 fps, 1650 quadros. Quadro = round(s x 60).
// Cortes, planos, transições de câmera (T1..T10) e batidas vêm do pedido; tudo aqui é função pura do quadro.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1650;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [210, 324, 433, 599, 773, 970, 1107, 1215, 1325, 1454];
export const planoDe = (f: number) => 1 + CORTES.filter((c) => f >= c).length;

export const TRANS = [
  { id: "T1", ini: 213, fim: 264, desc: "a câmera sobe e recua para mostrar a cama inteira de cima-lateral" },
  { id: "T2", ini: 327, fim: 383, desc: "dolly para dentro e órbita de 20 graus até a vista lateral da cabeça" },
  { id: "T3", ini: 436, fim: 499, desc: "a câmera atravessa a porta do quarto e chega ao berço" },
  { id: "T4", ini: 602, fim: 695, desc: "órbita de 30 graus e descida para o corte lateral da cama" },
  { id: "T5", ini: 776, fim: 905, desc: "push-in para o peito e guindaste subindo até a cabeça" },
  { id: "T6", ini: 973, fim: 1030, desc: "recuo da cabeça para a vista de cima-lateral da cama" },
  { id: "T7", ini: 1110, fim: 1167, desc: "descida e dolly para dentro do corte lateral da cama" },
  { id: "T8", ini: 1218, fim: 1274, desc: "recuo do corte lateral para o quarto inteiro, luz virando madrugada" },
  { id: "T9", ini: 1328, fim: 1385, desc: "órbita de 30 graus em volta da cama" },
  { id: "T10", ini: 1457, fim: 1544, desc: "recuo e órbita até o enquadramento do quadro 0 (loop)" },
];

export const BATIDAS: { f: number; o: string }[] = [
  { f: 0, o: "S01 quadro 0 em ação: pessoa coberta, ventilador girando, gancho cheio, push-in" },
  { f: 23, o: "S01 a cortina balança com o vento do ventilador" },
  { f: 50, o: "S01 a coberta sobe e desce com a respiração" },
  { f: 77, o: "S01 reflexo de luar desliza pelas fibras" },
  { f: 103, o: "S01 a borda da coberta se ajeita junto ao pescoço" },
  { f: 136, o: "S01 a câmera começa a se aproximar da coberta" },
  { f: 165, o: "S01 a câmera contorna a cama" },
  { f: 189, o: "S01 a textura felpuda fica grande no quadro" },
  { f: 213, o: "S02 T1 sobe e recua" },
  { f: 237, o: "S02 a coberta é puxada e começa a escorregar" },
  { f: 267, o: "S02 a coberta cai em dobras no chão + SEM COBERTA" },
  { f: 297, o: "S02 a pessoa exposta se encolhe" },
  { f: 327, o: "S03 T2 dolly e órbita até a cabeça" },
  { f: 351, o: "S03 o cérebro translúcido aparece" },
  { f: 380, o: "S03 luzes rápidas e inquietas + O CÉREBRO DEMORA A DESLIGAR" },
  { f: 407, o: "S03 os olhos se abrem um pouco e a pessoa se mexe" },
  { f: 436, o: "S04 T3 atravessa a porta" },
  { f: 463, o: "S04 a mantinha desce" },
  { f: 493, o: "S04 a mantinha pousa, o bebê fecha os olhos + DESDE BEBÊ" },
  { f: 524, o: "S04 o ponteiro do relógio avança" },
  { f: 554, o: "S04 a mantinha se ajusta com uma dobra" },
  { f: 578, o: "S04 o bebê dorme + HORA DE DORMIR" },
  { f: 602, o: "S05 T4 órbita de volta ao quarto" },
  { f: 629, o: "S05 a coberta pousa com peso" },
  { f: 659, o: "S05 ondas de pressão menta + O PESO NA PELE" },
  { f: 689, o: "S05 T4 desce para o corte lateral" },
  { f: 719, o: "S05 o feixe menta sobe até a cabeça + ACALMA O SISTEMA NERVOSO" },
  { f: 749, o: "S05 o brilho menta se espalha, luzes do cérebro lentas" },
  { f: 776, o: "S06 T5 push-in, o coração brilha" },
  { f: 803, o: "S06 o coração desacelera + O CORPO DESACELERA" },
  { f: 833, o: "S06 linhas de respiração" },
  { f: 863, o: "S06 a coberta sobe e desce com a respiração" },
  { f: 893, o: "S06 T5 guindaste até a cabeça" },
  { f: 920, o: "S06 rosto relaxado, pequeno, de lado" },
  { f: 947, o: "S06 Zzz menta + PEGAR NO SONO FICA FÁCIL" },
  { f: 973, o: "S07 T6 recuo para cima-lateral" },
  { f: 997, o: "S07 brilho quente do corpo + A TEMPERATURA CAI" },
  { f: 1027, o: "S07 partículas de calor saem pelas mãos e pelos pés" },
  { f: 1054, o: "S07 a coluna do termômetro desce" },
  { f: 1084, o: "S07 o brilho do corpo esfria" },
  { f: 1110, o: "S08 T7 desce para o corte lateral" },
  { f: 1134, o: "S08 bolsa de ar morno + A COBERTA SEGURA O CALOR, retorno da música" },
  { f: 1164, o: "S08 partículas retidas na bolsa" },
  { f: 1191, o: "S08 a bolsa pulsa e as fibras brilham" },
  { f: 1218, o: "S09 T8 recuo, a luz vira madrugada" },
  { f: 1242, o: "S09 o relógio marca 3 horas, a lua alta" },
  { f: 1271, o: "S09 o frio azul entra + FRIO DA MADRUGADA" },
  { f: 1298, o: "S09 a pessoa segue coberta, a bolsa morna continua" },
  { f: 1328, o: "S10 T9 órbita de 30 graus" },
  { f: 1352, o: "S10 a coberta grossa desliza para o pé da cama + NO CALOR" },
  { f: 1382, o: "S10 o lençol leve cobre a pessoa + UM LENÇOL LEVE RESOLVE" },
  { f: 1412, o: "S10 o lençol se ajeita" },
  { f: 1433, o: "S10 check menta" },
  { f: 1457, o: "S11 T10 recuo e órbita de volta" },
  { f: 1484, o: "S11 a coberta sobe e cobre a pessoa + LEMBRE:" },
  { f: 1514, o: "S11 a câmera chega ao enquadramento do quadro 0" },
  { f: 1544, o: "S11 a cortina balança" },
  { f: 1574, o: "S11 LEMBRE: sai deslizando" },
  { f: 1604, o: "S11 estado do quadro 0, gancho cheio" },
  { f: 1628, o: "S11 coberta macia em destaque, igual ao quadro 0" },
];

export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; fov: number };
export const K = (alvo: V3, d: number, az: number, el: number, fov = 34): Cam => ({ alvo, d, az, el, fov });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
const PA = (p: V3, alvo: V3, fov = 34): Cam => { const x = p[0] - alvo[0], y = p[1] - alvo[1], z = p[2] - alvo[2]; const d = Math.hypot(x, y, z); return { alvo, d, az: (Math.atan2(x, z) * 180) / Math.PI, el: (Math.asin(y / d) * 180) / Math.PI, fov }; };
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: lerp(a.d, b.d, t), az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t) });
type Chave = { f: number; c: Cam; e?: "suave" };
const porChaves = (f: number, ks: Chave[]): Cam => {
  if (f <= ks[0].f) return ks[0].c;
  for (let i = 1; i < ks.length; i++) if (f <= ks[i].f) { const t = (f - ks[i - 1].f) / (ks[i].f - ks[i - 1].f); return mixCam(ks[i - 1].c, ks[i].c, ks[i].e === "suave" ? t : EASE_CAM(t)); }
  return ks[ks.length - 1].c;
};

// ------------------------------------------------------------------ quadro 0 (e o loop)
export const CAM0 = K([-0.10, 0.16, -0.06], 4.05, 39, 31, 36);
const V0 = 0.06 / 210; // push-in contínuo 1,00 -> 1,06 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });

export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case 1: return mixCam(camLoop(f), K([0.10, 0.24, 0.02], 2.58, 62, 30, 27), EASE_CAM(clamp((f - 134) / (222 - 134))));
    case 2: return porChaves(f, [{ f: 210, c: K([0.12, 0.10, 0.02], 2.54, 58, 36, 35) }, { f: 213, c: K([0.12, 0.10, 0.02], 2.55, 58, 36.2, 35), e: "suave" }, { f: 264, c: K([0.36, -0.12, 0.06], 3.32, 66, 47, 40) }, { f: 323, c: K([0.34, -0.10, 0.04], 3.15, 69, 47, 40), e: "suave" }]);
    case 3: return porChaves(f, [{ f: 324, c: K([0.12, 0.22, -0.30], 3.15, 42, 33, 36) }, { f: 327, c: K([0.12, 0.22, -0.30], 3.13, 42.3, 33, 36), e: "suave" }, { f: 383, c: K([0.12, 0.28, -0.50], 2.62, 62, 24, 36) }, { f: 432, c: K([0.12, 0.28, -0.50], 2.48, 65, 23, 36), e: "suave" }]);
    case 4: return porChaves(f, [{ f: 433, c: PA([1.13, 0.60, 2.22], [0.10, 0.10, 0.18], 42) }, { f: 436, c: PA([1.125, 0.60, 2.20], [0.10, 0.10, 0.18], 42), e: "suave" }, { f: 499, c: PA([0.56, 0.98, 1.02], [0.0, 0.09, -0.01], 42) }, { f: 598, c: PA([0.50, 0.93, 0.86], [0.0, 0.10, -0.03], 41), e: "suave" }]);
    case 5: return porChaves(f, [{ f: 599, c: K([0.05, 0.10, 0.02], 3.1, 38, 40, 36) }, { f: 602, c: K([0.05, 0.10, 0.02], 3.09, 38.2, 40, 36), e: "suave" }, { f: 695, c: K([0.10, 0.22, -0.30], 2.62, 69, 20, 37) }, { f: 772, c: K([0.10, 0.23, -0.36], 2.45, 73, 19, 37), e: "suave" }]);
    case 6: return porChaves(f, [{ f: 773, c: K([0.10, 0.20, -0.16], 2.15, 70, 17, 36) }, { f: 776, c: K([0.10, 0.20, -0.16], 2.14, 70, 17, 36), e: "suave" }, { f: 826, c: K([0.12, 0.21, -0.27], 1.68, 76, 15, 30) }, { f: 878, c: K([0.12, 0.21, -0.27], 1.62, 78, 16, 30), e: "suave" }, { f: 926, c: K([0.10, 0.27, -0.42], 2.33, 63, 32, 37) }, { f: 969, c: K([0.10, 0.27, -0.42], 2.26, 61, 32, 37), e: "suave" }]);
    case 7: return porChaves(f, [{ f: 970, c: K([0.10, 0.22, -0.36], 2.5, 52, 36, 36) }, { f: 973, c: K([0.10, 0.22, -0.36], 2.51, 52, 36.2, 36), e: "suave" }, { f: 1030, c: K([0.18, 0.05, 0.10], 3.15, 47, 45, 38) }, { f: 1106, c: K([0.18, 0.05, 0.08], 2.92, 52, 44, 38), e: "suave" }]);
    case 8: return porChaves(f, [{ f: 1107, c: K([0.10, 0.18, -0.12], 3.0, 58, 38, 36) }, { f: 1110, c: K([0.10, 0.18, -0.12], 2.99, 58, 38, 36), e: "suave" }, { f: 1167, c: K([0.10, 0.20, -0.24], 2.62, 72, 17, 37) }, { f: 1214, c: K([0.10, 0.20, -0.27], 2.50, 76, 16, 37), e: "suave" }]);
    case 9: return porChaves(f, [{ f: 1215, c: K([0.08, 0.22, -0.05], 2.70, 58, 20, 36) }, { f: 1218, c: K([0.08, 0.22, -0.05], 2.71, 58, 20, 36), e: "suave" }, { f: 1274, c: K([-0.06, 0.40, -0.30], 3.55, 32, 22, 41) }, { f: 1324, c: K([-0.06, 0.40, -0.30], 3.40, 29, 22, 41), e: "suave" }]);
    case 10: return porChaves(f, [{ f: 1325, c: K([0.05, 0.06, 0.10], 3.2, 22, 42, 38) }, { f: 1328, c: K([0.05, 0.06, 0.10], 3.2, 22.3, 42, 38), e: "suave" }, { f: 1385, c: K([0.08, 0.08, -0.06], 2.98, 52, 41, 38) }, { f: 1453, c: K([0.08, 0.10, -0.14], 2.78, 56, 39, 38), e: "suave" }]);
    default: return mixCam({ ...K([0.10, 0.14, -0.22], 2.90, 66, 42, 36), d: 2.90 + 0.0008 * (f - 1454) }, camLoop(f - 1650), EASE_CAM(clamp((f - 1457) / (1544 - 1457))));
  }
};

/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (1134) desce 1,10 -> 1,00 em 12 quadros */
export const zoomPunch = (f: number) => (f < 1118 || f >= 1146 ? 1 : f < 1134 ? 1 + 0.1 * smooth(1118, 1134, f) : 1.1 - 0.1 * EASE_OBJ((f - 1134) / 12));
/** relógio dos efeitos: periódico no vídeo inteiro (todos os períodos dividem 1650) */
export const ciclo = (f: number, periodo: number, fase = 0) => (((f / periodo + fase) % 1) + 1) % 1;
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };
