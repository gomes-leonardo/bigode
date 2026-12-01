// Tempos do Short "buraco v3" (a queda de 38 minutos pelas camadas da Terra): TUDO sai de public/buraco-v3/voice.json
// (narração do Adriano) pelo kit (src/kit/lib/voz.ts). 17 planos, um por fala: o plano da linha N entra 2 quadros
// antes do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
import vozJson from "../../../public/buraco-v3/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1347; // 44,900 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
export const W = (id: number, palavra: string, n = 1) => voz.t0DaPalavra(id, palavra, n);
const c = (s: number) => s - 2 / FPS;

export const PLANOS = {
  p01: 0, p02: c(T(2)), p03: c(T(3)), p04: c(T(4)), p05: c(T(5)), p06: c(T(6)), p07: c(T(7)), p08: c(T(8)), p09: c(T(9)),
  p10: c(T(10)), p11: c(T(11)), p12: c(T(12)), p13: c(T(13)), p14: c(T(14)), p15: c(T(15)), p16: c(T(16)), p17: c(T(17)),
} as const;
export type IdPlano = keyof typeof PLANOS;
export const ORDEM = Object.keys(PLANOS) as IdPlano[];
export const fimDoPlano = (id: IdPlano) => {
  const i = ORDEM.indexOf(id);
  return i + 1 < ORDEM.length ? PLANOS[ORDEM[i + 1]] : DURACAO / FPS;
};
export const planoEm = (f: number): IdPlano => {
  let k: IdPlano = "p01";
  ORDEM.forEach((id) => { if (f >= fr(PLANOS[id])) k = id; });
  return k;
};

// ---------- marcas (s) ----------
export const M = {
  // L1
  pula: W(1, "pula"), solta: W(1, "buraco"), terra: W(1, "Terra"),
  // L2
  queda: W(2, "queda"), corre: W(2, "dura"), enche: W(2, "trinta"), minutos: W(2, "minutos"),
  // L3
  regua: T(3), km10: T(3) + 0.67, km20: T(3) + 1.33, km30: T(3) + 2.0, pedra: W(3, "pedra"),
  // L4
  recua: T(4), manto: W(4, "manto"), quase: W(4, "quase"), caminho: W(4, "caminho"),
  // L5
  mil: T(5), comeco: W(5, "começo"), so: W(5, "só"), esquenta: W(5, "esquenta"),
  // L6
  rocha: W(6, "rocha"), escorre: W(6, "escorre"), piche: W(6, "piche"),
  // L7
  embaixo: W(7, "embaixo"), acaba: W(7, "acaba"), vira7: W(7, "vira"), liquido: W(7, "líquido"),
  // L8
  quatro: T(8), quinhentos: W(8, "quinhentos"), graus: W(8, "graus"),
  // L9
  atravessa: W(9, "atravessa"), voando: W(9, "voando"), sem: W(9, "sem"), nenhum: W(9, "nenhum"),
  // L10
  centro: W(10, "centro"), vem: W(10, "vem"), nucleo: W(10, "núcleo"), solido: W(10, "sólido"),
  // L11
  quente: T(11), igual: W(11, "igual"), superficie: W(11, "superfície"), sol: W(11, "Sol"),
  // L12
  passa: W(12, "passa"), vinte: W(12, "vinte"), mil12: W(12, "mil"), hora: W(12, "hora"),
  // L13
  passou: T(13), meio: W(13, "meio"), gravidade: W(13, "gravidade"), vira: W(13, "vira"),
  // L14
  sobe: W(14, "sobe"), freando: W(14, "freando"),
  // L15
  para: W(15, "para"), boca: W(15, "boca"), outro: W(15, "outro"), ecu: c(W(15, "no")), pacifico: W(15, "Pacífico"),
  // L16
  ninguem: W(16, "ninguém"), segurar: W(16, "segurar"), planeta: c(W(16, "você")), cai: W(16, "cai"), volta: W(16, "volta"),
  // L17
  ia: W(17, "ia"), conseguir: W(17, "conseguir"), segurar17: W(17, "segurar"),
};

// ---------- a queda: posição no túnel do planeta (−1 = borda de cima, 0 = centro, +1 = boca no Pacífico) ----------
export const sDaQueda = (t: number) => {
  if (t <= M.solta) return -1;
  if (t >= M.para) return 1;
  const tau = t < M.meio ? (0.5 * (t - M.solta)) / (M.meio - M.solta) : 0.5 + (0.5 * (t - M.meio)) / (M.para - M.meio);
  return -Math.cos(Math.PI * tau);
};
export const PERIODO_PENDULO = 1.25;
export const sDoPendulo = (t: number, t0: number = M.planeta) => Math.cos((2 * Math.PI * (t - t0)) / PERIODO_PENDULO);

// velocidade do túnel (unidades/s): acelera até o centro (L12), freia na subida (L14) e para na boca (L15)
const VEL: [number, number][] = [
  [0, 0], [M.solta, 0], [PLANOS.p03, 14], [PLANOS.p04, 20], [PLANOS.p05, 22], [PLANOS.p06, 26], [PLANOS.p07, 28], [PLANOS.p08, 34], [PLANOS.p09, 38], [PLANOS.p10, 42],
  [PLANOS.p12, 50], [M.hora, 56], [M.gravidade, 44], [PLANOS.p14, 30], [M.freando, 14], [PLANOS.p15, 5], [M.para, 0],
];
export const velocidade = (t: number) => {
  for (let i = 1; i < VEL.length; i++) if (t <= VEL[i][0]) return VEL[i - 1][1] + ((VEL[i][1] - VEL[i - 1][1]) * (t - VEL[i - 1][0])) / (VEL[i][0] - VEL[i - 1][0]);
  return 0;
};
/** distância percorrida no túnel até o quadro f (integral da velocidade) */
export const AVANCO: number[] = (() => {
  const a = [0];
  for (let f = 1; f <= DURACAO; f++) a.push(a[f - 1] + velocidade((f - 0.5) / FPS) / FPS);
  return a;
})();
export const avancoEm = (t: number) => AVANCO[Math.max(0, Math.min(DURACAO, Math.round(t * FPS)))];
/** fronteiras entre camadas, em distância percorrida: cada uma cruza a câmera na palavra indicada */
export const FRONTEIRA = {
  manto: avancoEm(M.comeco), // cinza → laranja-escuro ("no começo")
  ferro: avancoEm(M.liquido), // piche → ferro líquido ("líquido")
  nucleoEntra: avancoEm(M.meio - 0.45), nucleoSai: avancoEm(M.meio + 0.25), // o núcleo sólido passa em "meio"
  mantoVolta: avancoEm(M.sobe), crostaVolta: avancoEm(M.freando), // a mesma viagem ao contrário
};

// instrumentos
export const CRONO = { inicio: "38:11", de: M.corre, ate: M.para };
/** temperatura mostrada (°): 1.000 no começo do manto, só sobe; salta para 4.500 em "graus" */
export const temperatura = (t: number) => {
  const pts: [number, number][] = [[M.mil, 1000], [M.so, 1300], [PLANOS.p06, 2600], [PLANOS.p08, 3400], [M.quinhentos, 3700], [M.graus - 0.001, 3800], [M.graus + 0.1, 4500]];
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (t - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0]);
  return 4500;
};
/** velocidade mostrada (km/h): pico de 28.000 em "hora"; zero quando ele para no Pacífico */
export const kmh = (t: number) => {
  if (t < M.hora) return 28000 * Math.pow(Math.min(1, Math.max(0, (t - PLANOS.p12) / (M.hora - PLANOS.p12))), 0.6) * 0.999 + (t >= M.hora ? 28 : 0);
  if (t < PLANOS.p13) return 28000;
  return 28000 * Math.max(0, 1 - (t - PLANOS.p13) / (M.para - PLANOS.p13));
};

// ---------- textos de tela (≤ 6 palavras, só nos beats fortes) ----------
export const GANCHO = { texto: "38 MINUTOS ATÉ O OUTRO LADO", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "30 KM", de: M.regua, ate: PLANOS.p04 },
  { texto: "MANTO", de: M.manto, ate: PLANOS.p05 },
  { texto: "PICHE", de: M.piche, ate: PLANOS.p07 },
  { texto: "FERRO LÍQUIDO", de: M.liquido, ate: M.quinhentos },
  { texto: "4.500°", de: M.graus, ate: PLANOS.p09 },
  { texto: "SEM PESO", de: M.sem, ate: PLANOS.p10 },
  { texto: "NÚCLEO SÓLIDO", de: M.nucleo, ate: PLANOS.p11 },
  { texto: "IGUAL AO SOL", de: M.sol, ate: M.passa },
  { texto: "28.000 KM/H", de: M.hora, ate: PLANOS.p13 },
  { texto: "A GRAVIDADE VIRA", de: M.gravidade, ate: PLANOS.p14 },
  { texto: "PACÍFICO", de: M.pacifico, ate: PLANOS.p16 },
  { texto: "DE VOLTA", de: M.volta, ate: PLANOS.p17 },
];

// ---------- SFX: whoosh em cada corte, tick nos números, hit no frame 0 e UM pico (a virada da gravidade) ----------
export type Sfx = { t: number; som: string; vol: number };
export const SFX: Sfx[] = [
  { t: 0, som: "hit0", vol: 0.55 },
  ...ORDEM.slice(1).map((id) => ({ t: PLANOS[id], som: "whoosh", vol: 0.2 })),
  { t: M.pula, som: "clique", vol: 0.3 },
  { t: M.solta, som: "queda", vol: 0.4 },
  ...[0, 1, 2, 3, 4, 5].map((k) => ({ t: M.corre + k * 0.12, som: "tick", vol: 0.2 })),
  { t: M.enche, som: "grave", vol: 0.34 },
  ...[M.km10, M.km20, M.km30].map((t) => ({ t, som: "tick", vol: 0.36 })),
  { t: M.manto, som: "grave", vol: 0.3 },
  { t: M.mil, som: "tick", vol: 0.34 },
  { t: M.esquenta, som: "sobe", vol: 0.3 },
  { t: M.escorre, som: "piche", vol: 0.36 },
  { t: M.piche, som: "grave", vol: 0.3 },
  { t: M.liquido, som: "metal", vol: 0.4 },
  { t: M.graus, som: "tick", vol: 0.42 },
  { t: M.graus, som: "sobe", vol: 0.3 },
  { t: M.voando, som: "vento", vol: 0.3 },
  { t: M.nucleo, som: "grave", vol: 0.42 },
  { t: M.solido, som: "toque", vol: 0.4 },
  { t: PLANOS.p12, som: "acelera", vol: 0.42 },
  { t: M.hora, som: "tick", vol: 0.42 },
  { t: M.gravidade, som: "hit", vol: 0.95 }, // o único pico do vídeo
  { t: M.gravidade, som: "inverte", vol: 0.4 },
  { t: M.sobe, som: "freia", vol: 0.38 },
  { t: M.para, som: "splash", vol: 0.4 },
  { t: M.para + 0.1, som: "tick", vol: 0.3 },
  { t: M.segurar, som: "queda", vol: 0.38 },
  { t: M.volta, som: "grave", vol: 0.3 },
  { t: M.ia, som: "clique", vol: 0.26 },
];

// ---------- timeline de densidade (lib/densidade.ts): os mesmos instantes que as cenas usam ----------
const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.pula, "estado", "põe o capacete"), E(M.solta, "estado", "se solta; câmera fecha e trava nele"), E(M.terra, "zoom-punch", "punch: as camadas começam a passar"),
  E(M.queda, "entra", "bolinha dele descendo no túnel do planeta"), E(M.corre, "numero", "cronômetro começa a correr"), E(M.enche, "zoom-punch", "punch-in: os dígitos enchem o quadro"), E(M.minutos, "estado", "cronômetro recua e vira HUD"),
  E(M.regua + 0.05, "entra", "régua enche"), E(M.km10, "numero", "10 km"), E(M.km20, "numero", "20 km"), E(M.km30, "numero", "30 km"), E(M.pedra, "entra", "rochão passa"),
  E(M.recua + 0.1, "estado", "pull-out: o túnel inteiro"), E(M.manto, "entra", "MANTO + faixa marcada"), E(M.quase, "entra", "chave ocre ao longo do manto"), E(M.caminho, "estado", "a faixa do manto pulsa"),
  E(M.mil, "numero", "termômetro 1.000°"), E(M.comeco, "estado", "a rocha passa de cinza a laranja-escuro"), E(M.so, "numero", "termômetro subindo"), E(M.esquenta, "estado", "termômetro dispara"),
  E(PLANOS.p06 + 0.1, "estado", "punch-in macro na rocha"), E(M.rocha, "estado", "a rocha começa a ceder"), E(M.escorre, "estado", "dobra grossa escorre"), E(M.piche, "zoom-punch", "PICHE"),
  E(M.embaixo, "estado", "câmera mergulha"), E(M.acaba, "entra", "a linha do fim da pedra aparece"), E(M.vira7, "estado", "a linha chega"), E(M.liquido, "estado", "cruza: ferro líquido + FERRO LÍQUIDO"),
  E(M.quatro, "numero", "termômetro subindo"), E(M.quinhentos, "estado", "túnel branco-amarelado acelera"), E(M.graus, "numero", "4.500° (salto)"), E(M.graus, "zoom-punch", "punch no termômetro"),
  E(M.atravessa, "estado", "braços soltam"), E(M.voando, "entra", "gotas de ferro passam"), E(M.sem, "entra", "SEM PESO"), E(M.nenhum, "estado", "gira devagar"),
  E(M.centro, "estado", "pull-out: o metal abre"), E(M.vem, "entra", "a bola escura surge"), E(M.nucleo, "entra", "NÚCLEO SÓLIDO"), E(M.solido, "zoom-punch", "punch-in na superfície sólida"),
  E(M.quente + 0.05, "estado", "split: núcleo | Sol (música some)"), E(M.igual, "estado", "os dois discos giram juntos"), E(M.superficie, "entra", "raios do Sol a tinta"), E(M.sol, "entra", "IGUAL AO SOL"),
  E(M.passa, "estado", "riscos de luz"), E(M.vinte, "estado", "corte interno: câmera salta"), E(M.mil12, "estado", "corte interno: câmera salta"), E(M.hora, "numero", "28.000 KM/H (pico)"), E(M.hora + 0.2, "estado", "corte interno: câmera salta"),
  E(M.passou + 0.1, "entra", "setas de gravidade"), E(M.meio, "estado", "o núcleo escuro passa"), E(M.gravidade, "estado", "setas viram 180° + A GRAVIDADE VIRA"), E(M.gravidade, "zoom-punch", "push-in na virada"), E(M.vira, "estado", "câmera completa o giro"),
  E(M.sobe, "estado", "ferro → manto"), E(M.freando, "estado", "manto → crosta, freando"),
  E(M.para, "estado", "emerge e congela no ar; velocímetro 0"), E(M.boca, "entra", "respingos"), E(M.outro, "estado", "câmera orbita o mar"), E(M.ecu, "corte", "wide → ECU no mesmo mar"), E(M.pacifico, "entra", "PACÍFICO"),
  E(M.ninguem, "estado", "olha pra baixo"), E(M.segurar, "estado", "despenca"), E(M.planeta, "corte", "planeta aberto"), E(M.cai, "entra", "traçado de ida"), E(M.volta, "entra", "traçado de volta + DE VOLTA"),
  E(M.ia, "estado", "o capacete balança na borda"), E(M.conseguir, "estado", "a bolinha segue indo e voltando"), E(M.segurar17, "estado", "o capacete assenta"),
];
