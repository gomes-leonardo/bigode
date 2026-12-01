// Tempos do Short "terra" ("Já imaginou se a Terra girasse ao contrário?"): TUDO sai de public/terra/voice.json
// (narração do Adriano) pelo kit (src/kit/lib/voz.ts). 15 planos, um por fala: o plano da linha N entra 2 quadros
// antes do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
import vozJson from "../../../public/terra/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1034; // 34,467 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

export const PLANOS = {
  p01: 0, p02: c(T(2)), p03: c(T(3)), p04: c(T(4)), p05: c(T(5)), p06: c(T(6)), p07: c(T(7)), p08: c(T(8)),
  p09: c(T(9)), p10: c(T(10)), p11: c(T(11)), p12: c(T(12)), p13: c(T(13)), p14: c(T(14)), p15: c(T(15)),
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

// ---------- marcas (s): o auge de cada plano é o t0 da palavra-chave ----------
export const M = {
  terra: P(1, 1), girar: P(1, 4), outro: P(1, 6), lado1: P(1, 7),
  para: P(2, 2), inverte: P(2, 4),
  sol: P(3, 1), oeste: P(3, 4), menos: P(3, 9),
  cientistas: P(4, 1), planeta: P(4, 4), modelo: P(4, 6), clima: P(4, 8),
  sete: P(5, 0), anos: P(5, 2), simulados: P(5, 3),
  vento: P(6, 1), troca: P(6, 2), lado6: P(6, 4), chuva: P(6, 8),
  correnteza: P(7, 1), atlantico: P(7, 3), some: P(7, 5),
  reaparece: P(8, 1), mundo8: P(8, 6), pacifico: P(8, 8),
  europa: P(9, 1), congela: P(9, 4),
  siberia: P(10, 1), frio: P(10, 5), esquenta: P(10, 8),
  chover: P(11, 3), saara: P(11, 5),
  deserto: P(12, 2), fica: P(12, 6), verde: P(12, 7),
  amazonia: P(13, 2), vira: P(13, 3), areia: P(13, 4),
  dois: P(14, 1), trocam: P(14, 2), lugar: P(14, 4),
  mudaria: P(15, 2), ladoFim: P(15, 5), mundoFim: P(15, 7),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
/** longitude no centro do globo no frame 0 e no fim (mesmo ângulo): Atlântico, com a Amazônia e o Saara à vista */
export const LON0 = -22, LAT0 = 8;
/** giro do globo na abertura (graus de longitude no centro): gira normal (para leste), trava em "girar" e inverte em "outro" */
export const giroAbertura = (t: number) => {
  const v = 38, freia = M.girar, parado = M.outro, arranca = 0.35; // graus/s
  if (t <= freia) return LON0 - v * t;
  if (t <= parado) { const u = (t - freia) / (parado - freia); return LON0 - v * freia - v * (parado - freia) * (u - (u * u) / 2); }
  const base = LON0 - v * freia - (v * (parado - freia)) / 2, d = t - parado;
  return base + (d <= arranca ? (v * d * d) / (2 * arranca) : (v * arranca) / 2 + v * (d - arranca));
};
/** anos simulados no contador da L5: 0 → 7.000, chega em "simulados" */
export const anos = (t: number) => Math.round(7000 * cl((t - PLANOS.p05) / (M.simulados - PLANOS.p05)) ** 1.6);

export const GANCHO = { texto: "A TERRA GIRA AO CONTRÁRIO", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "ELA INVERTE", de: M.inverte, ate: PLANOS.p03 },
  { texto: "SOL NO OESTE", de: M.oeste, ate: PLANOS.p04 },
  { texto: "MODELO DE CLIMA", de: M.modelo, ate: PLANOS.p05 },
  { texto: "O VENTO TROCA", de: M.troca, ate: PLANOS.p07 },
  { texto: "ATLÂNTICO NORTE", de: M.atlantico, ate: PLANOS.p08 },
  { texto: "PACÍFICO", de: M.pacifico, ate: PLANOS.p09 },
  { texto: "EUROPA CONGELA", de: M.congela, ate: PLANOS.p10 },
  { texto: "SIBÉRIA ESQUENTA", de: M.esquenta, ate: PLANOS.p11 },
  { texto: "CHUVA NO SAARA", de: M.saara, ate: PLANOS.p12 },
  { texto: "SAARA VERDE", de: M.verde, ate: PLANOS.p13 },
  { texto: "AMAZÔNIA VIRA AREIA", de: M.areia, ate: PLANOS.p14 },
  { texto: "TROCAM DE LUGAR", de: M.trocam, ate: PLANOS.p15 },
];
/** selo de inscrição: uma vez, na L10, ~2 s, canto inferior */
export const BANNER = { de: T(10), ate: T(10) + 2.0 };

export type Sfx = { t: number; som: string; vol: number };
export const SFX: Sfx[] = [
  { t: 0, som: "hit0", vol: 0.55 },
  ...ORDEM.slice(1).map((id) => ({ t: PLANOS[id], som: "whoosh", vol: 0.16 })),
  { t: M.girar, som: "freio", vol: 0.3 }, { t: M.outro, som: "baque", vol: 0.3 },
  { t: M.inverte, som: "pop", vol: 0.18 },
  { t: M.simulados, som: "tick", vol: 0.26 },
  { t: M.troca, som: "vento", vol: 0.26 },
  { t: M.pacifico, som: "pop", vol: 0.18 },
  { t: M.congela, som: "gelo", vol: 0.26 },
  { t: BANNER.de, som: "pop", vol: 0.1 },
  { t: M.chover, som: "chuva", vol: 0.24 },
  { t: M.trocam, som: "vento", vol: 0.22 },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.girar, "estado", "o giro trava"), E(M.outro, "zoom-punch", "inverte o sentido"),
  E(M.para, "estado", "a seta de rotação apaga"), E(M.inverte, "entra", "a seta reaparece ao contrário"),
  E(M.sol, "entra", "o Sol sobe pelo oeste"), E(M.oeste, "zoom-punch", "punch no Sol do lado errado"), E(M.menos, "estado", "a sombra corre ao contrário"),
  E(M.cientistas, "estado", "o globo vira grade"), E(M.planeta, "estado", "células acendendo"), E(M.modelo, "zoom-punch", "a grade toda acesa"),
  E(M.sete, "numero", "contador correndo"), E(M.anos, "numero", "milhares de anos"), E(M.simulados, "zoom-punch", "7.000 anos"),
  E(M.vento, "entra", "faixas de vento"), E(M.troca, "estado", "as setas viram"), E(M.chuva, "estado", "as nuvens vão junto"),
  E(M.correnteza, "entra", "o fluxo do Atlântico Norte"), E(M.some, "estado", "o fluxo apaga"),
  E(M.reaparece, "estado", "o globo gira para o outro lado do mundo"), E(M.mundo8, "estado", "chega ao Pacífico Norte"), E(M.pacifico, "zoom-punch", "o fluxo reacende no Pacífico"),
  E(M.europa, "estado", "zoom na Europa"), E(M.congela, "estado", "a Europa do oeste fica azul escuro"),
  E(BANNER.de + 0.05, "entra", "selo de inscrição"), E(M.frio, "estado", "a Sibéria azul"), E(M.esquenta, "estado", "a Sibéria vira laranja"),
  E(M.chover, "entra", "chuva entrando"), E(M.saara, "zoom-punch", "chuva pesada no Saara"),
  E(M.deserto, "estado", "dunas de cima"), E(M.fica, "estado", "o verde avança de leste a oeste"), E(M.verde, "zoom-punch", "Saara verde"),
  E(M.vira, "estado", "o verde apaga"), E(M.areia, "zoom-punch", "Amazônia marrom"),
  E(M.trocam, "estado", "as duas manchas deslizam"), E(M.lugar, "estado", "uma no lugar da outra"),
  E(M.mudaria, "estado", "o globo do frame 0 com as manchas trocadas"), E(M.mundoFim, "entra", "Segue"),
];
