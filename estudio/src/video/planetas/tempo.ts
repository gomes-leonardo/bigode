// Tempos do Short "planetas" ("E se você tirasse o traje em cada PLANETA?"): TUDO sai de public/planetas/voice.json
// (narração do Adriano) pelo kit (src/kit/lib/voz.ts). 17 planos, um por fala: o plano da linha N entra 2 quadros
// antes do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
import vozJson from "../../../public/planetas/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1164; // 38,800 s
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

// ---------- marcas (s): o auge de cada plano é o t0 da palavra-chave ----------
export const M = {
  capacete: W(1, "capacete"), planeta: W(1, "planeta"),
  lua: T(2), semAr: W(2, "sem"), explode: W(2, "explode"),
  desmaia: W(3, "desmaia"), segundos: W(3, "segundos"), zero: W(3, "segundos") + 0.42,
  saliva: W(4, "saliva"), ferver: W(4, "ferver"), lingua: W(4, "língua"),
  tecnico: W(5, "técnico"), nasa: W(5, "NASA"), ano: W(5, "1966"), anoMeio: W(5, "1966") + 0.9,
  marte: T(6), deserto: W(6, "deserto"), onde: W(6, "onde"), caminhar: W(6, "caminhar"),
  ar7: W(7, "ar"), cem: W(7, "cem"), fino: W(7, "fino"),
  fim8: W(8, "fim"), vista: W(8, "vista"), melhor: W(8, "melhor"),
  venus: T(9), dois: W(9, "dois"), tempo9: W(9, "tempo"),
  chao10: W(10, "chão"), derrete: W(10, "derrete"), chumbo: W(10, "chumbo"),
  esmaga: W(11, "esmaga"), novecentos: W(11, "novecentos"), agua: W(11, "água"),
  jupiter: T(12), pior: W(12, "pior"),
  chao13: W(13, "chão"), nenhum: W(13, "nenhum"),
  cai: W(14, "cai"), nunca: W(14, "nunca"), bate: W(14, "bate"),
  gas: W(15, "gás"), grosso: W(15, "grosso"), igual: W(15, "igual"),
  para: W(16, "para"), boiando: W(16, "Boiando"), sempre: W(16, "sempre"),
  luas: W(17, "luas"),
};

/** contador 15 → 0 da L3: corre da entrada da linha até o zero (logo depois de "segundos") */
export const contador = (t: number) => Math.max(0, Math.min(15, Math.ceil(15 * (1 - (t - T(3)) / (M.zero - T(3))))));
/** régua de fundura da L11: 0 → 900 m, enche depressa entre "esmaga" e "água" */
export const fundura = (t: number) => Math.max(0, Math.min(1, (t - M.esmaga) / (M.agua - M.esmaga)));
/** Júpiter: profundidade percorrida (unidades de cena). Cai depressa na L13–L14, o gás freia na L15 e ele PARA em "para". */
export const queda = (t: number) => {
  const v0 = 46, a = PLANOS.p13, b = M.gas, p = M.para;
  if (t <= a) return 0;
  if (t <= b) return v0 * (t - a);
  if (t >= p) return v0 * (b - a) + (v0 * (p - b)) / 3;
  const u = (t - b) / (p - b);
  return v0 * (b - a) + v0 * (p - b) * (u - u * u + (u * u * u) / 3); // v = v0·(1−u)²
};
export const velocidade = (t: number) => (t <= PLANOS.p13 ? 0 : t <= M.gas ? 1 : t >= M.para ? 0 : (1 - (t - M.gas) / (M.para - M.gas)) ** 2);
/** 0 = gás claro e ralo … 1 = escuro e grosso (L15–L16) */
export const grosso = (t: number) => Math.max(0, Math.min(1, (t - PLANOS.p15) / (M.para - PLANOS.p15)));

export const GANCHO = { texto: "SEM CAPACETE EM CADA PLANETA", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "LUA", de: M.lua, ate: PLANOS.p03 },
  { texto: "15 s", de: M.desmaia, ate: PLANOS.p04 },
  { texto: "MARTE", de: M.marte, ate: PLANOS.p07 },
  { texto: "VÊNUS", de: M.venus, ate: PLANOS.p10 },
  { texto: "CHUMBO", de: M.chumbo, ate: PLANOS.p11 },
  { texto: "900 M DE ÁGUA", de: M.novecentos, ate: PLANOS.p12 },
  { texto: "JÚPITER", de: M.jupiter, ate: PLANOS.p13 },
  { texto: "SEM CHÃO", de: M.chao13, ate: PLANOS.p14 },
  { texto: "PRA SEMPRE", de: M.sempre, ate: PLANOS.p17 },
];
/** banner de inscrição: uma vez, depois da metade (descida de Vênus), ~2 s, acima da legenda */
export const BANNER = { de: M.venus + 0.25, ate: M.venus + 2.2 };
/** a trilha some por completo na L16 e volta na L17 */
export const SILENCIO: [number, number] = [PLANOS.p16, PLANOS.p17];

export type Sfx = { t: number; som: string; vol: number };
export const SFX: Sfx[] = [
  { t: 0, som: "hit0", vol: 0.55 },
  ...ORDEM.slice(1).map((id) => ({ t: PLANOS[id], som: "whoosh", vol: 0.18 })),
  { t: M.semAr, som: "capacete", vol: 0.34 }, { t: M.cem, som: "capacete", vol: 0.34 },
  ...[0, 1, 2, 3, 4].map((k) => ({ t: T(3) + ((M.zero - T(3)) * k) / 5, som: "tick", vol: 0.22 })), { t: M.zero, som: "tick", vol: 0.3 },
  { t: M.ferver, som: "bolhas", vol: 0.22 },
  { t: M.nasa, som: "baque", vol: 0.28 },
  { t: M.melhor, som: "baque", vol: 0.24 },
  { t: BANNER.de, som: "pop", vol: 0.1 },
  { t: M.derrete, som: "poca", vol: 0.3 },
  { t: M.esmaga, som: "amassa", vol: 0.36 },
  { t: M.sempre, som: "hitMaior", vol: 0.85 },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.capacete, "zoom-punch", "push-in no fecho; os quatro astros acendem"), E(M.planeta, "estado", "a viseira começa a soltar"),
  E(M.semAr, "estado", "capacete sai na Lua"), E(M.explode, "zoom-punch", "punch: contorno firme, nada estoura"),
  E(M.desmaia, "entra", "contador 15"), E(M.segundos, "numero", "contador perto do zero"), E(M.zero, "estado", "zero: amolece e boia"),
  E(M.saliva, "entra", "bolhas na língua"), E(M.ferver, "zoom-punch", "macro: as bolhas fervem"),
  E(M.tecnico, "entra", "técnico na câmara"), E(M.nasa, "estado", "ele cai para trás"), E(M.ano, "entra", "carimbo 1966"), E(M.anoMeio, "zoom-punch", "push na boca redonda da câmara"),
  E(M.deserto, "estado", "pegadas aparecem"), E(M.onde, "corte", "wide → ele no mesmo deserto"), E(M.caminhar, "estado", "ele caminha"),
  E(M.cem, "estado", "capacete sai em Marte"), E(M.fino, "estado", "os riscos de ar somem"),
  E(M.fim8, "estado", "joelhos na areia"), E(M.vista, "corte", "pôr do sol aberto → ECU"), E(M.melhor, "zoom-punch", "punch no sol atrás dele"),
  E(BANNER.de, "entra", "banner de inscrição"), E(M.dois, "estado", "tela divide: calor | peso"), E(M.tempo9, "estado", "os dois lados apertam"),
  E(M.derrete, "estado", "a barra começa a derreter"), E(M.chumbo, "zoom-punch", "macro na poça"),
  E(M.esmaga, "estado", "ele amassa como lata"), E(M.novecentos, "numero", "régua enchendo"), E(M.agua, "numero", "régua no fundo: 900 m"),
  E(M.pior, "zoom-punch", "pull-out: as faixas gigantes"),
  E(M.chao13, "estado", "atravessa a primeira nuvem"), E(M.nenhum, "estado", "atravessa outra: nada sólido"),
  E(M.cai, "estado", "camada muda de cor"), E(M.nunca, "estado", "camada muda de cor"), E(M.bate, "zoom-punch", "punch: outra camada, nenhum chão"),
  E(M.gas, "estado", "o gás escurece"), E(M.grosso, "estado", "o gás engrossa; ele freia"), E(M.igual, "estado", "quase parado"),
  E(M.para, "estado", "PARA"), E(M.boiando, "estado", "câmera começa a orbitar"), E(M.sempre, "zoom-punch", "hit: PRA SEMPRE"),
  E(M.luas, "estado", "quatro luas no lugar dos planetas + Segue"),
];
