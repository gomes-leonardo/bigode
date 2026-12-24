// Linha do tempo do Short "soluco", 60 fps, 1650 quadros. Quadro = round(s x 60). Cortes, transições (T1..T10) e batidas vêm do
// pedido; tudo aqui é função pura do quadro.
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/oleo/base";
import voz from "./tempo/voice.json";

export const TOTAL = 1650;
export type LinhaVoz = { id: number; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as LinhaVoz[];
export const CORTES = [202, 325, 513, 665, 824, 997, 1115, 1248, 1389, 1530];
export const planoDe = (f: number) => 1 + CORTES.filter((c) => f >= c).length;
export const TRANS = [
  { id: "T1", ini: 205, fim: 256, desc: "a câmera recua e orbita 20 graus até mostrar o torso com o relógio ao lado" },
  { id: "T2", ini: 328, fim: 385, desc: "a câmera sai do torso, orbita e chega ao copo em close" },
  { id: "T3", ini: 516, fim: 567, desc: "a câmera recua do close do copo e orbita até o plano médio de perfil com o Palito" },
  { id: "T4", ini: 668, fim: 713, desc: "dolly curto para o tronco, que fica translúcido" },
  { id: "T5", ini: 827, fim: 878, desc: "a câmera atravessa a parede do tronco e chega ao corte interno" },
  { id: "T6", ini: 1000, fim: 1051, desc: "a câmera sobe do corte interno, pelo pescoço, até o cérebro" },
  { id: "T7", ini: 1118, fim: 1170, desc: "a câmera recua do cérebro, orbita e mergulha até a bolsa translúcida" },
  { id: "T8", ini: 1251, fim: 1291, desc: "push-in da bolsa até o corte do estômago do bebê" },
  { id: "T9", ini: 1392, fim: 1434, desc: "pequeno recuo e órbita de 15 graus ao redor do estômago" },
  { id: "T10", ini: 1532, fim: 1577, desc: "órbita e recuo do estômago até o enquadramento do quadro 0 (loop)" },
];

export type V3 = [number, number, number];
export type Cam = { alvo: V3; d: number; az: number; el: number; rol: number; fov: number; ab: number; df: number };
/** alvo, distância, azimute, elevação, rolagem (graus), abertura (px de desfoque) e ajuste do foco em relação ao alvo */
export const K = (alvo: V3, d: number, az: number, el: number, rol = 0, ab = 20, df = 0, fov = 26): Cam => ({ alvo, d, az, el, rol, fov, ab, df });
export const posDe = (c: Cam): V3 => { const a = (c.az * Math.PI) / 180, e = (c.el * Math.PI) / 180; return [c.alvo[0] + c.d * Math.sin(a) * Math.cos(e), c.alvo[1] + c.d * Math.sin(e), c.alvo[2] + c.d * Math.cos(a) * Math.cos(e)]; };
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ alvo: [0, 1, 2].map((i) => lerp(a.alvo[i], b.alvo[i], t)) as V3, d: lerp(a.d, b.d, t), az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), rol: lerp(a.rol, b.rol, t), fov: lerp(a.fov, b.fov, t), ab: lerp(a.ab, b.ab, t), df: lerp(a.df, b.df, t) });

// lugares do mundo (1 unidade = ~10 cm)
export const CEREBRO: V3 = [0, 3.75, -0.05];
export const COPO: V3 = [1.3, -1.6, 7.5];
export const BOLSA: V3 = [2.6, 1.1, 2.4];
export const EST_ESC = 0.17;
export const EST: V3 = [BOLSA[0] - 0.24, BOLSA[1] - 0.36, BOLSA[2] + 0.1];
const e_ = (x: number, y: number, z = 0): V3 => [EST[0] + x * EST_ESC, EST[1] + y * EST_ESC, EST[2] + z * EST_ESC];

export const CAM0 = K([0, 0.35, 0], 15.6, 0, 3, 0, 22, -0.5);
const V0 = 0.07 / 202; // push-in contínuo 1,00 -> 1,07 no S01; a mesma velocidade fecha o loop
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });
const plano = (f: number, i: number, ini: Cam, fim: Cam, fim2: Cam, salto = 0): Cam => {
  const t = TRANS[i - 2], a = CORTES[i - 2], b = CORTES[i - 1] ?? TOTAL; const k = EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini))); const r = mixCam(ini, mixCam(fim, fim2, clamp((f - a) / (b - a))), k); r.d += salto * Math.sin(Math.PI * k); return r;
};
export const camera = (f: number): Cam => {
  switch (planoDe(f)) {
    case 1: return mixCam(camLoop(f), K([0, -0.05, 0.2], 12.4, 3, 11, 0, 24, -0.6), smooth(140, 236, f));
    case 2: return plano(f, 2, K([-0.20, 0.95, 0], 11.2, -15, 6, 0, 22, -0.4), K([0.50, 0.62, 0], 17.4, 5, 5, 0, 16, -0.6), K([0.50, 0.66, 0], 15.9, 9, 5, 0, 16, -0.6));
    case 3: return plano(f, 3, K([0.5, 0.30, 0.3], 12.6, 10, 12, 0, 22), K([COPO[0] + 0.12, COPO[1] + 1.36, COPO[2]], 10.8, -9, 15, 0, 8), K([COPO[0] + 0.40, COPO[1] + 1.36, COPO[2]], 10.6, -15, 18, 0, 8));
    case 4: { const b = EASE_CAM(clamp((f - 580) / 66)); const m = mixCam(K([0.85, 1.42, 0], 11.4, -4, 5, 0, 10), K([0.72, 0.74, 0], 8.45, -8, 5, 0, 10), b); return plano(f, 4, K([0.46, 0.98, 0], 9.4, 17, 8, 0, 12), m, m); }
    case 5: return plano(f, 5, K([0.70, 0.78, 0], 9.7, 22, 7, 0, 10), K([0.74, 0.73, 0], 8.15, 5, 4, 0, 10), K([0.74, 0.72, 0], 7.95, -2, 4, 0, 10));
    case 6: return plano(f, 6, K([0.45, 0.32, 0], 7.4, 27, 7, 0, 20), K([0.10, 0.42, 0], 9.9, 6, 8, 0, 14, -0.2), K([0.12, 0.40, 0], 8.9, -3, 8, 0, 14, -0.2));
    case 7: return plano(f, 7, K([0.0, 0.9, 0], 7.4, -12, 4, 0, 18), K([0.20, 3.55, 0], 10.4, 8, 5, 0, 16), K([0.22, 3.62, 0], 9.6, 16, 5, 0, 16));
    case 8: return plano(f, 8, K([-0.05, 3.72, 0], 8.9, 6, 8, 0, 18), K([BOLSA[0], BOLSA[1] + 0.12, BOLSA[2]], 11.0, 24, 6, 0, 12), K([BOLSA[0], BOLSA[1] + 0.10, BOLSA[2]], 9.9, 17, 5, 0, 12), 0.3);
    case 9: return plano(f, 9, K([BOLSA[0] - 0.10, BOLSA[1] - 0.15, BOLSA[2]], 7.6, 2, 3, 0, 14), K(e_(-0.1, 0.42), 2.02, 10, 5, 0, 14), K(e_(-0.12, 0.60), 1.92, 3, 5, 0, 14));
    case 10: return plano(f, 10, K(e_(-0.05, 0.85), 1.72, -24, 7, 0, 14), K(e_(-0.1, 0.95), 2.36, -9, 9, 0, 14), K(e_(-0.02, 0.50), 1.84, -4, 9, 0, 14));
    default: { const t = TRANS[9]; return mixCam(K([0.30, -0.42, 0.1], 9.9, -17, 6, 0, 20), camLoop(f - TOTAL), EASE_CAM(clamp((f - t.ini) / (t.fim - t.ini)))); }
  }
};
/** zoom-punch único (só a camada 3D): sobe suave até 1,10 e no retorno da música (19,03 s = 1142) desce 1,10 -> 1,00 em 12 quadros */
export const PAGA = 1142;
export const zoomPunch = (f: number) => (f < 1118 || f >= PAGA + 12 ? 1 : f < PAGA ? 1 + 0.1 * smooth(1118, PAGA, f) : 1.1 - 0.1 * EASE_OBJ((f - PAGA) / 12));
export const ciclo = (f: number, periodo: number, fase = 0) => (((f / periodo + fase) % 1) + 1) % 1;

/** solavanco: desce rápido (sobe quadros), segura e relaxa devagar */
export const hic = (f: number, f0: number, desce = 9, segura = 40, relaxa = 28) => { if (f < f0 || f > f0 + desce + segura + relaxa) return 0; const a = f - f0; return a < desce + segura ? EASE_OBJ(clamp(a / (desce * 1.6))) : 1 - smooth(desce + segura, desce + segura + relaxa, a); };
/** estalo da glote: fecha em 5 quadros, segura e abre macio */
export const estalo = (f: number, f0: number, segura = 24, abre = 16) => smooth(f0, f0 + 5, f) * (1 - smooth(f0 + 5 + segura, f0 + 5 + segura + abre, f));
export const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
export const prog = (f: number, f0: number, d: number) => (f <= f0 || f >= f0 + d ? 0 : (f - f0) / d);
export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp };

/** batidas visuais do pedido (quadro, o que acontece) */
export const BATIDAS: { f: number; o: string }[] = [
  { f: 21, o: "a glote fecha de estalo e o anel de onda sai da garganta" }, { f: 48, o: "o diafragma volta a subir e relaxa" }, { f: 75, o: "novo solavanco, pulmões puxando ar" }, { f: 102, o: "a glote fecha de novo com o anel de onda" }, { f: 129, o: "o ar azul recua e os pulmões voltam ao tamanho" }, { f: 150, o: "a câmera desce em direção ao diafragma" }, { f: 180, o: "terceiro solavanco" },
  { f: 229, o: "o relógio aparece e entra O SOLUÇO VOLTA" }, { f: 256, o: "solavanco e glote fechando" }, { f: 286, o: "novo solavanco, o ponteiro dá um salto" }, { f: 310, o: "mais um solavanco, anel de onda na garganta" },
  { f: 358, o: "o copo chega em close, água ondulando" }, { f: 388, o: "contorno menta na borda oposta e entra O OUTRO LADO DO COPO" }, { f: 421, o: "o copo começa a inclinar" }, { f: 451, o: "a água corre para a borda oposta e escorre" }, { f: 481, o: "gotas escorrem, o copo segue inclinado" },
  { f: 543, o: "o Palito de perfil aparece segurando o copo" }, { f: 573, o: "ele se curva pela cintura e entra DE CABEÇA BAIXA" }, { f: 603, o: "a cabeça baixa até a borda oposta" }, { f: 633, o: "a água escorre até a boca, ele bebe" },
  { f: 695, o: "a barriga aparece comprimida e entra A BARRIGA APERTA" }, { f: 725, o: "o estômago se acomoda apertado" }, { f: 755, o: "o gole desce e entra ENGOLE CONCENTRADO" }, { f: 791, o: "o gole chega ao estômago" },
  { f: 857, o: "o corte interno mostra esôfago, estômago e diafragma" }, { f: 887, o: "o nervo vago é destacado e entra NERVO VAGO" }, { f: 917, o: "um gole desce pelo esôfago" }, { f: 947, o: "pulsos correm pelo nervo e entra LIGADO AO SOLUÇO" }, { f: 974, o: "o diafragma dá um solavanco menor" },
  { f: 1024, o: "o cérebro aparece com o ícone do soluço piscando" }, { f: 1051, o: "o copo em miniatura aparece em menta e entra DISTRAI O CÉREBRO" }, { f: 1081, o: "o ícone do soluço apaga aos poucos" },
  { f: 1142, o: "a bolsa aparece com o bebê e entra ANTES DE NASCER" }, { f: 1168, o: "primeiro soluço suave do bebê" }, { f: 1193, o: "o diafragma do bebê acende em coral" }, { f: 1220, o: "segundo soluço suave, a bolsa ondula" },
  { f: 1275, o: "o estômago em corte com leite e bolha e entra AR ENGOLIDO" }, { f: 1302, o: "o diafragma acima desce no soluço" }, { f: 1330, o: "a bolha é puxada para o esôfago" }, { f: 1362, o: "a bolha sobe pelo esôfago" },
  { f: 1418, o: "a bolha sai pelo topo do esôfago" }, { f: 1450, o: "o leite ocupa o espaço e entra MAIS ESPAÇO PRO LEITE" }, { f: 1485, o: "o nível do leite sobe e enche o estômago" }, { f: 1511, o: "o estômago cheio, brilho suave" },
  { f: 1552, o: "a câmera chega ao enquadramento do quadro 0" }, { f: 1573, o: "solavanco, golfada de ar entrando" }, { f: 1594, o: "o gancho volta completo" }, { f: 1610, o: "a glote fecha de estalo, igual ao quadro 0" },
];
