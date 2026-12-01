// Tempos do Short "buraco v2" (estilo nanquim, voz do Adriano): TUDO sai de public/buraco-v2/voice.json pelo kit
// (src/kit/lib/voz.ts). O vídeo é renderizado SEM narração; cortes, auges, legendas, SFX e ducking usam estes tempos.
// Regra do pedido: o plano da linha N entra 2 quadros antes do t0 da linha N; o auge cai no t0 da palavra-chave.
import vozJson from "../../../public/buraco-v2/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1209; // 40,30 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
export const W = (id: number, palavra: string, n = 1) => voz.t0DaPalavra(id, palavra, n);
const c = (s: number) => s - 2 / FPS;

/** os 24 planos (s). Nenhum passa de 3,0 s. */
export const PLANOS = {
  p01: 0, // L1 quintal em corte, gancho
  p02: c(W(1, "China")), // globo: China acende
  p03: c(T(2)), // L2 zoom-punch: China e Japão riscados
  p04: c(T(3)), // L3 órbita: o fio sai de São Paulo e emerge no mar
  p05: c(T(4)), // L4 descida do espaço
  p06: c(W(4, "longe")), // nível do mar: só água
  p07: c(T(5)), // L5 dolly para trás: a ilhazinha surge
  p08: c(W(5, "a", 2)), // régua ocre + 332 KM
  p09: c(T(6)), // L6 de volta ao quintal
  p10: c(T(7)), // L7 a queda
  p11: c(T(8)), // L8 túnel acelerando
  p12: c(W(8, "e")), // close: bigode e gorro voando
  p13: c(T(9)), // L9 Terra em corte, setas para o centro
  p14: c(W(9, "Terra")), // close agarrando o gorro
  p15: c(T(10)), // L10 virada: cruza o centro, câmera roda 180°
  p16: c(W(10, "ela")), // close: as setas viram
  p17: c(T(11)), // L11 túnel freando
  p18: c(W(11, "e")), // sai no mar e para no ar
  p19: c(T(12)), // L12 despenca de volta
  p20: c(W(12, "você")), // Terra em corte: vai e volta
  p21: c(T(13)), // L13 cronômetro 42:00 rachando
  p22: c(T(14)), // L14 REVELAÇÃO: 38:11
  p23: c(W(14, "minutos")), // Terra em corte: o núcleo acende embaixo dele
  p24: c(T(15)), // L15 loop: quintal vazio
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

// ---------- marcas (s) usadas pelas cenas ----------
export const M = {
  // L1
  migalhas: W(1, "até"), vira: W(1, "lado"), batePa: W(1, "não"), china: W(1, "China"),
  // L2
  riscoChina: T(2), japaoAcende: T(2) + 0.28, japao: W(2, "Japão"), apagam: W(2, "Japão") + 0.28,
  // L3
  sp: T(3), fio: W(3, "Paulo"), gira: W(3, "você"), emerge: W(3, "sai"), mar: W(3, "mar"),
  // L4
  nuvens: W(4, "das"), filipinas: W(4, "Filipinas"), enche: W(4, "Filipinas") + 0.45, longe: W(4, "longe"), pinga: W(4, "de"), tudo: W(4, "tudo"),
  // L5
  terra: W(5, "terra"), perto: W(5, "perto"), ilha: W(5, "ilhazinha"), japonesa: W(5, "japonesa"), trezentos: W(5, "trezentos"), km: W(5, "trezentos") + 0.18, quilometros: W(5, "quilômetros"),
  // L6
  estranho: W(6, "estranho"), larga: W(6, "onde"), sai: W(6, "sai"), migalhas2: W(6, "sai") + 0.34,
  // L7
  solta: T(7), queda: W(7, "queda"),
  // L8
  apavora: T(8), cai: W(8, "cai"), ficando: W(8, "ficando"), mais: W(8, "mais"), rapido: W(8, "rápido"),
  // L9
  gravidade: W(9, "gravidade"), puxa: W(9, "puxa"), centro: W(9, "centro"), agarra: W(9, "Terra"),
  // L10
  passou: T(10), nucleoPassa: W(10, "do"), cruza: W(10, "centro"), espanta: W(10, "centro") + 0.4, comeca: W(10, "começa"), segurar: W(10, "segurar"), inverte: W(10, "segurar") + 0.33,
  // L11
  freia: W(11, "freia"), bocaCresce: W(11, "freia") + 0.28, emergeMar: W(11, "e") + 0.07, chega: W(11, "chega"), outro: W(11, "outro"), parado: W(11, "parado"), gota: W(11, "parado") + 0.5,
  // L12
  se: T(12), ninguem: W(12, "ninguém"), pegar: W(12, "pegar"), trilha: W(12, "você") + 0.07, cai2: W(12, "cai"), volta: W(12, "volta"), entendeu: W(12, "volta") + 0.26,
  // L13
  racha1: W(13, "não"), quarenta: W(13, "quarenta"), racha2: W(13, "dois"), minutos: W(13, "minutos"), drop: T(14) - 0.3,
  // L14
  sao: T(14), trinta: W(14, "trinta"), oito: W(14, "oito"), acende: W(14, "minutos"), setas: W(14, "e", 2), onze: W(14, "onze"), segundos: W(14, "segundos"),
  // L15
  poeira: W(15, "ia"), treme: W(15, "fazer"), voa: W(15, "a"), volta2: W(15, "volta"),
};

// ---------- a queda: posição no túnel (−1 = boca de São Paulo, 0 = centro, +1 = boca no mar) ----------
export const T_PULA = M.solta, T_MEIO = M.cruza, T_PARADO = M.parado;
export const sDaQueda = (t: number) => {
  if (t <= T_PULA) return -1;
  if (t >= T_PARADO) return 1;
  const tau = t < T_MEIO ? (0.5 * (t - T_PULA)) / (T_MEIO - T_PULA) : 0.5 + (0.5 * (t - T_MEIO)) / (T_PARADO - T_MEIO);
  return -Math.cos(Math.PI * tau);
};
export const PERIODO_PENDULO = 1.3;
export const sDoPendulo = (t: number) => Math.cos((2 * Math.PI * (t - PLANOS.p20)) / PERIODO_PENDULO);

// velocidade do túnel (unidades/s): dobra ao longo da L8, máxima no centro, freia até a boca; despenca de volta na L12
const VEL: [number, number][] = [
  [PLANOS.p10, 0], [M.solta + 0.35, 7], [PLANOS.p11, 13], [M.cai, 18], [PLANOS.p12, 22], [M.rapido, 30], [PLANOS.p13, 32], [PLANOS.p14, 38], [M.cruza, 42],
  [M.segurar, 36], [PLANOS.p17, 30], [M.freia, 20], [PLANOS.p18, 4], [PLANOS.p19, 0], [M.ninguem, 0], [M.pegar, -16], [PLANOS.p20, -40],
];
export const velocidade = (t: number) => {
  if (t <= VEL[0][0]) return 0;
  for (let i = 1; i < VEL.length; i++) if (t <= VEL[i][0]) return VEL[i - 1][1] + ((VEL[i][1] - VEL[i - 1][1]) * (t - VEL[i - 1][0])) / (VEL[i][0] - VEL[i - 1][0]);
  return VEL[VEL.length - 1][1];
};
/** distância percorrida no túnel até o quadro f (integral da velocidade) */
export const AVANCO: number[] = (() => {
  const a = [0];
  for (let f = 1; f <= DURACAO; f++) a.push(a[f - 1] + velocidade((f - 0.5) / FPS) / FPS);
  return a;
})();

// ---------- textos de tela (≤ 4 palavras, só nos beats) ----------
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "NEM JAPÃO", de: M.japao, ate: PLANOS.p04 },
  { texto: "NO MAR", de: M.mar, ate: PLANOS.p06 },
  { texto: "332 KM", de: M.km, ate: PLANOS.p09 },
  { texto: "A QUEDA", de: M.queda, ate: M.cai },
  { texto: "PARADO", de: M.parado, ate: PLANOS.p19 },
  { texto: "DE VOLTA", de: M.volta, ate: PLANOS.p21 },
];
export const GANCHO = { texto: "NÃO SAI NA CHINA", ate: PLANOS.p02 };

// ---------- SFX (whoosh curto em cada corte, tick em cada número, hits; sem SFX em cima de toda palavra) ----------
export type Sfx = { t: number; som: string; vol: number };
export const SFX: Sfx[] = [
  { t: 0, som: "hit0", vol: 0.55 },
  ...ORDEM.slice(1).filter((id) => id !== "p22").map((id) => ({ t: PLANOS[id], som: "whoosh", vol: 0.22 })),
  { t: M.migalhas, som: "terra", vol: 0.3 },
  { t: M.riscoChina, som: "toque", vol: 0.42 },
  { t: M.japao, som: "toque", vol: 0.46 },
  { t: M.mar, som: "splash", vol: 0.42 },
  { t: PLANOS.p05 + 0.1, som: "vento", vol: 0.3 },
  { t: PLANOS.p06, som: "splash", vol: 0.38 },
  { t: M.tudo, som: "vento", vol: 0.32 },
  { t: M.ilha, som: "pim", vol: 0.26 },
  { t: M.km, som: "tick", vol: 0.42 },
  { t: M.larga, som: "pa", vol: 0.4 },
  { t: M.queda, som: "queda", vol: 0.42 },
  { t: PLANOS.p11, som: "acelera", vol: 0.4 },
  { t: M.rapido, som: "queda", vol: 0.36 },
  { t: M.puxa, som: "grave", vol: 0.34 },
  { t: M.cruza, som: "inverte", vol: 0.5 },
  { t: M.segurar, som: "inverte", vol: 0.42 },
  { t: M.freia, som: "freia", vol: 0.38 },
  { t: PLANOS.p18 + 0.05, som: "splash", vol: 0.36 },
  { t: M.parado, som: "pim", vol: 0.3 },
  { t: M.ninguem, som: "queda", vol: 0.36 },
  { t: M.volta, som: "grave", vol: 0.3 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ t: PLANOS.p21 + 0.12 + k * 0.25, som: k % 2 ? "taque" : "tique", vol: 0.3 })),
  { t: M.racha1, som: "racha", vol: 0.32 },
  { t: M.racha2, som: "racha", vol: 0.34 },
  { t: M.minutos, som: "racha", vol: 0.38 },
  { t: M.sao, som: "hit", vol: 0.95 }, // o mais alto do vídeo
  { t: M.sao + 0.05, som: "tick", vol: 0.3 },
  { t: M.acende, som: "grave", vol: 0.4 },
  { t: M.onze, som: "pim", vol: 0.26 },
  { t: M.poeira, som: "terra", vol: 0.26 },
  { t: M.voa, som: "sobe", vol: 0.42 },
];

// ---------- timeline de densidade (lib/densidade.ts): os mesmos instantes que as cenas usam ----------
const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.migalhas, "entra", "migalhas caem no buraco"), E(M.vira, "estado", "vira pra câmera desconfiado"), E(M.batePa, "estado", "bate a pá no chão"),
  E(M.china, "estado", "China acende"),
  E(PLANOS.p03, "zoom-punch", "punch no globo"), E(M.riscoChina + 0.05, "entra", "risco na China"), E(M.japaoAcende, "estado", "Japão acende"), E(M.japao, "entra", "risco no Japão + NEM JAPÃO"), E(M.apagam, "estado", "China e Japão apagam"),
  E(M.sp, "entra", "ponto de São Paulo"), E(M.fio, "estado", "globo translúcido, fio entra"), E(M.gira, "estado", "globo gira, fio no centro"), E(M.emerge, "estado", "fio emerge"), E(M.mar, "entra", "splash + NO MAR"),
  E(M.nuvens, "entra", "nuvens de tinta passam"), E(M.filipinas, "estado", "apavorado"), E(M.enche, "estado", "o mar enche o quadro"),
  E(PLANOS.p06 + 0.05, "entra", "splash"), E(M.pinga, "entra", "gorro pinga"), E(M.tudo, "estado", "olha em volta"),
  E(M.terra, "estado", "procura terra"), E(M.perto, "estado", "onda passa"), E(M.ilha, "entra", "ilhazinha surge"), E(M.japonesa, "estado", "mão na testa, semicerra"),
  E(M.trezentos, "entra", "régua tracejada"), E(M.km, "numero", "332 KM"), E(M.quilometros, "estado", "desanima"),
  E(M.estranho, "estado", "vira desconfiado, dedo pra cima"), E(M.larga, "estado", "larga a pá"), E(M.sai, "zoom-punch", "punch na boca do buraco"), E(M.migalhas2, "entra", "migalhas caem"),
  E(M.solta, "estado", "se solta de costas"), E(M.queda, "entra", "A QUEDA"),
  E(M.apavora, "estado", "apavorado"), E(M.cai, "estado", "gorro sobe"),
  E(M.ficando, "estado", "bigode voa"), E(M.mais, "entra", "riscos de velocidade"), E(M.rapido, "zoom-punch", "punch de velocidade"),
  E(M.gravidade, "entra", "setas ocre"), E(M.puxa, "estado", "setas puxam pro núcleo"), E(M.centro, "estado", "núcleo pulsa"),
  E(M.agarra, "estado", "agarra o gorro"),
  E(M.nucleoPassa, "estado", "paredes do núcleo clareiam"), E(M.cruza, "estado", "cruza o centro, câmera roda 180°"), E(M.espanta, "estado", "espantado"),
  E(M.comeca, "entra", "setas em volta dele"), E(M.segurar, "estado", "setas viram 180°"), E(M.segurar, "zoom-punch", "punch da virada"), E(M.inverte, "estado", "gorro e bigode invertem"),
  E(M.freia, "estado", "freia"), E(M.bocaCresce, "entra", "boca de saída cresce"),
  E(M.emergeMar, "entra", "respingos na boca"), E(M.chega, "estado", "sobe devagar"), E(M.outro, "entra", "ilha passa no horizonte"), E(M.parado, "entra", "para no ar + PARADO"), E(M.gota, "entra", "gota cai"),
  E(M.se, "estado", "olha pra baixo"), E(M.ninguem, "estado", "começa a cair de volta"), E(M.pegar, "estado", "braços pra cima"),
  E(M.trilha, "entra", "trilha de ida"), E(M.cai2, "estado", "passa pelo centro"), E(M.cai2 + 0.16, "entra", "trilha de volta"), E(M.volta, "entra", "DE VOLTA"), E(M.entendeu, "estado", "cara de quem entendeu"),
  E(M.racha1, "entra", "1ª rachadura"), E(M.quarenta, "estado", "inclina a cabeça"), E(M.racha2, "entra", "2ª rachadura"), E(M.minutos, "estado", "3ª rachadura + tremor"), E(M.drop, "estado", "música some, ele se aproxima"),
  E(M.sao, "numero", "38:11"), E(M.sao, "zoom-punch", "punch da revelação"), E(M.trinta, "estado", "rachaduras caem"), E(M.oito, "estado", "triunfante"),
  E(M.acende, "estado", "núcleo acende"), E(M.setas, "entra", "setas pro núcleo"), E(M.onze, "estado", "tira o gorro"), E(M.segundos, "estado", "núcleo pulsa"),
  E(M.poeira, "entra", "pedrinhas pulam"), E(M.treme, "estado", "roupas sacodem"), E(M.voa, "entra", "passa voando pela boca"), E(M.volta2, "estado", "gorro fica no ar"),
  E(DURACAO / FPS - 0.2, "estado", "gorro assenta no lugar do frame 0"),
];
