// Tempos do Short "crescer" ("Já imaginou se você crescesse 1 cm por segundo?"): TUDO sai de public/crescer/voice.json
// (narração do Adriano) pelo kit (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros
// antes do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
import vozJson from "../../../public/crescer/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1264; // 42,133 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

export const PLANOS = {
  p01: 0, p02: c(T(2)), p03: c(T(3)), p04: c(T(4)), p05: c(T(5)), p06: c(T(6)), p07: c(T(7)), p08: c(T(8)),
  p09: c(T(9)), p10: c(T(10)), p11: c(T(11)), p12: c(T(12)), p13: c(T(13)), p14: c(T(14)), p15: c(T(15)), p16: c(T(16)),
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
  cresce: P(1, 1), centimetro: P(1, 3), segundo1: P(1, 5),
  dia2: P(2, 2), porSegundo: P(2, 3), segundo2: P(2, 4),
  minuto: P(3, 2), recorde: P(3, 5), mundial: P(3, 6),
  dois4: P(4, 0), doisB: P(4, 4), recordista: P(4, 6), sempre: P(4, 8),
  dia5: P(5, 2), predio: P(5, 4), alto: P(5, 6),
  dez6: P(6, 1), everest: P(6, 4),
  nada: P(7, 2), acontece: P(7, 4),
  peso8: P(8, 2), grossura: P(8, 4),
  corpo9: P(9, 1), pesa: P(9, 2), inteiro: P(9, 5),
  dobre: P(10, 0), oito: P(10, 3), peso10: P(10, 6), quatro: P(10, 7), osso10: P(10, 10),
  aparelho: P(11, 4), pernas: P(11, 6),
  sentia: P(12, 2), pes: P(12, 5),
  passa: P(13, 1), noventa: P(13, 4), sete: P(13, 6),
  esqueleto: P(14, 1), desiste: P(14, 2), dois14: P(14, 5),
  dez15: P(15, 2), cresce15: P(15, 5), parado: P(15, 10),
  everest16: P(16, 5), cima: P(16, 7),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
/** segundos da história mostrados no cronômetro (o tempo do vídeo acelera a partir da L2) */
export const segundos = (t: number): number => {
  if (t < PLANOS.p02) return Math.floor(t);
  if (t < PLANOS.p03) return 3 + Math.floor((t - PLANOS.p02) / 0.25);
  if (t < PLANOS.p05) return Math.round(12 + 85 * cl((t - PLANOS.p03) / (M.recorde - PLANOS.p03)) ** 2);
  if (t < PLANOS.p13) return 97;
  if (t < PLANOS.p14) return t < M.noventa ? Math.round(90 + 7 * cl((t - PLANOS.p13) / (M.noventa - PLANOS.p13))) : 97 + Math.floor((t - M.noventa) / 0.25);
  return Math.round(Math.min(120, segundos(PLANOS.p14 - 0.001) + (120 - segundos(PLANOS.p14 - 0.001)) * cl((t - PLANOS.p14) / (M.dois14 - PLANOS.p14))));
};
export const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
/** altura em metros: 1,75 m + 1 cm por segundo da história */
export const altura = (t: number) => 1.75 + (t < PLANOS.p02 ? t : segundos(t)) / 100;
/** dia da história na L15 (1 → 10) */
export const dia = (t: number) => 1 + Math.min(9, Math.floor(9.999 * cl((t - PLANOS.p15) / (M.parado - PLANOS.p15))));

export const GANCHO = { texto: "1 CM POR SEGUNDO", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "POR SEGUNDO", de: M.porSegundo, ate: PLANOS.p03 },
  { texto: "RECORDE MUNDIAL", de: M.recorde, ate: PLANOS.p04 },
  { texto: "2,72 m", de: M.doisB, ate: PLANOS.p05 },
  { texto: "864 m", de: M.predio, ate: PLANOS.p06 },
  { texto: "8.640 m", de: M.everest, ate: PLANOS.p07 },
  { texto: "GROSSURA", de: M.grossura, ate: PLANOS.p09 },
  { texto: "TAMANHO INTEIRO", de: M.inteiro, ate: PLANOS.p10 },
  { texto: "8× O PESO", de: M.oito, ate: M.quatro },
  { texto: "4× O OSSO", de: M.quatro, ate: PLANOS.p11 },
  { texto: "97 SEGUNDOS", de: M.noventa, ate: PLANOS.p14 },
  { texto: "MINUTO 2", de: M.dois14, ate: PLANOS.p15 },
  { texto: "CORPO PARADO", de: M.parado, ate: PLANOS.p16 },
];
/** selo de inscrição: uma vez, na L12, ~2 s, canto inferior */
export const BANNER = { de: T(12), ate: PLANOS.p13 };
/** a trilha corta seco na L7 e só volta (grave e esparsa) na L8 */
export const SILENCIO: [number, number] = [PLANOS.p07, PLANOS.p08];

export type Sfx = { t: number; som: string; vol: number };
export const SFX: Sfx[] = [
  { t: 0, som: "hit0", vol: 0.55 },
  ...ORDEM.slice(1).map((id) => ({ t: PLANOS[id], som: "whoosh", vol: 0.18 })),
  { t: 1, som: "tick", vol: 0.22 }, { t: 2, som: "tick", vol: 0.22 },
  ...[0, 2, 4, 6, 8].map((k) => ({ t: PLANOS.p02 + k * 0.25, som: "tick", vol: 0.2 })),
  { t: M.recorde, som: "baque", vol: 0.34 },
  { t: M.doisB, som: "tick", vol: 0.24 },
  { t: M.predio, som: "baque", vol: 0.3 }, { t: M.everest, som: "baque", vol: 0.34 },
  { t: M.nada, som: "rasga", vol: 0.3 },
  { t: M.grossura, som: "pop", vol: 0.16 }, { t: M.inteiro, som: "pop", vol: 0.16 },
  { t: M.oito, som: "baque", vol: 0.3 }, { t: M.osso10, som: "estalo", vol: 0.42 },
  { t: BANNER.de, som: "pop", vol: 0.1 },
  { t: M.noventa, som: "tick", vol: 0.26 },
  { t: M.desiste, som: "estalo", vol: 0.36 }, { t: M.desiste + 0.28, som: "baque", vol: 0.4 },
  { t: M.dois14, som: "tick", vol: 0.26 },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.cresce, "estado", "a marca da régua começa a subir"), E(1, "numero", "176 cm"), E(M.segundo1, "numero", "177 cm"),
  E(M.dia2, "estado", "o calendário é riscado"), E(M.porSegundo, "zoom-punch", "punch no cronômetro"), E(M.segundo2, "numero", "cronômetro de 1 em 1"),
  E(M.minuto, "numero", "cronômetro dispara"), E(M.recorde, "zoom-punch", "1:37: a cabeça bate no teto"), E(M.mundial, "estado", "poeira do teto"),
  E(M.dois4, "entra", "silhueta de 2,72 m"), E(M.doisB, "estado", "as duas alturas se igualam"), E(M.recordista, "zoom-punch", "push na linha das cabeças"),
  E(M.dia5, "numero", "DIA 1"), E(M.predio, "zoom-punch", "zoom out violento: o arranha-céu"), E(M.alto, "estado", "mesma altura: 864 m"),
  E(M.dez6, "numero", "DIA 10"), E(M.everest, "zoom-punch", "zoom out maior: o Everest"),
  E(M.nada, "estado", "tudo se desfaz"), E(M.acontece, "estado", "volta o quarto do começo"),
  E(M.peso8, "estado", "o osso é cortado"), E(M.grossura, "zoom-punch", "só a seção acende"),
  E(M.pesa, "estado", "o corpo inteiro acende"), E(M.inteiro, "zoom-punch", "o corpo é muito maior que a seção"),
  E(M.oito, "numero", "balança: 8×"), E(M.peso10, "estado", "pesos empilham"), E(M.quatro, "numero", "osso: 4×"), E(M.osso10, "estado", "o osso racha"),
  E(M.aparelho, "estado", "o aparelho de metal aparece"), E(M.pernas, "zoom-punch", "push nas articulações"),
  E(BANNER.de + 0.05, "entra", "selo de inscrição"), E(M.sentia, "estado", "os pés apagam"), E(M.pes, "zoom-punch", "push nos pés cinzas"),
  E(M.passa, "estado", "a marca sobe na régua"), E(M.noventa, "numero", "1:37"), E(M.sete, "estado", "passa reto pela marca dele"),
  E(M.esqueleto, "numero", "cronômetro perto de 2:00"), E(M.desiste, "estado", "as pernas cedem"), E(M.dois14, "numero", "2:00"),
  E(M.dez15, "numero", "dias correndo"), E(M.cresce15, "estado", "a régua sobe sozinha"), E(M.parado, "zoom-punch", "corpo parado"),
  E(M.everest16, "estado", "quarto vazio, régua vazia"), E(M.cima, "entra", "Segue"),
];
