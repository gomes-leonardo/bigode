// Tempos do Short "chuva" ("Já imaginou se CHOVESSE sem parar por mil anos?"): TUDO sai de public/chuva/voice.json
// (narração da Yasmin) pelo kit (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros antes
// do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: a montanha com a marca de nível na base, no centro. Cor reservada: azul-petróleo
// = água (mar e chuva).
import vozJson from "../../../public/chuva/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1295; // 43,167 s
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
  chover: P(1, 2), nao1: P(1, 4), para: P(1, 5), mais: P(1, 6),
  um: P(2, 1), rua: P(2, 2), alagada: P(2, 3), rio: P(2, 4), transbordando: P(2, 5),
  tres: P(3, 1), cidade: P(3, 2), inteira: P(3, 3), debaixo: P(3, 4), dagua: P(3, 5),
  dez4: P(4, 1), ceu: P(4, 3), fica4: P(4, 4), sem: P(4, 5), agua4: P(4, 6),
  vapor: P(5, 2), mundo: P(5, 4), da: P(5, 5), dez5: P(5, 6), dias: P(5, 7), chuva5: P(5, 9),
  continua: P(6, 2), chovendo: P(6, 3),
  agua7: P(7, 2), tem: P(7, 3), vir: P(7, 5), algum: P(7, 7), lugar: P(7, 8),
  sobe: P(8, 1), mar8: P(8, 3), vira: P(8, 4), nuvem: P(8, 5), cai: P(8, 7), novo: P(8, 9),
  mar9: P(9, 1), nao9: P(9, 2), enche: P(9, 3), so9: P(9, 5), indo: P(9, 7), voltando: P(9, 9),
  mil10: P(10, 0), anos10: P(10, 1), chuva10: P(10, 3), mar10: P(10, 6), subindo: P(10, 7), descendo: P(10, 9),
  trinta: P(11, 0), seis: P(11, 2), mil11: P(11, 3), vezes: P(11, 4),
  agua12: P(12, 2), que12: P(12, 3), cai12: P(12, 4), nao12: P(12, 5), fica12: P(12, 6), parada: P(12, 7),
  corre: P(13, 1), arrasta: P(13, 2), terra: P(13, 3), raspa: P(13, 4), pedra: P(13, 5),
  mil14: P(14, 0), anos14: P(14, 1), disso: P(14, 2), achata: P(14, 3), montanha14: P(14, 4),
  no: P(15, 0), fim: P(15, 1), mar15: P(15, 3), mesma: P(15, 6), altura: P(15, 7), a15: P(15, 8), montanha15: P(15, 9), nao15: P(15, 10),
  onde: P(16, 1), foi: P(16, 2), montanha16: P(16, 4), entao: P(16, 5),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
// ---------- a constante: a montanha (encolhe) e a marca de nível (nunca se mexe) ----------
/** erosão da montanha (0 = pico inteiro, 1 = morrinho): começa na L13, despenca na L14, morro da revelação em diante */
export const erosao = (t: number) => (t < M.corre ? 0 : t < PLANOS.p14 ? 0.14 * sm((t - M.corre) / (PLANOS.p14 - M.corre)) : t < PLANOS.p15 ? 0.14 + 0.86 * sm((t - PLANOS.p14) / (M.montanha14 + 0.3 - PLANOS.p14)) : 1);
/** força da chuva (0..1.4): forte no começo, afina na L4, some na L5, volta no máximo na L6 */
export const chuva = (t: number) => {
  if (t < M.chover) return 0.8;
  if (t < PLANOS.p04) return 1;
  if (t < PLANOS.p05) return 1 - 0.97 * sm((t - M.ceu) / (M.agua4 - M.ceu));
  if (t < PLANOS.p06) return 0;
  if (t < PLANOS.p07) return 1.4;
  if (t < PLANOS.p15) return 1.05;
  return 0.9;
};
/** a marca acesa (0..1): acesa no frame 0, mais forte na virada e na revelação */
export const marcaAcesa = (t: number) => (t < PLANOS.p02 ? 1 : t >= M.nao9 && t < PLANOS.p10 ? 1 : t >= M.mar15 ? 1 : 0.45);
/** ciclos contados na L11: 0 → 36.500, chega em "mil" */
export const ciclos = (t: number) => Math.round(36500 * cl((t - PLANOS.p11) / (M.mil11 - PLANOS.p11)) ** 1.5);
/** ano do time-lapse da L14: 1 → 1000, chega em "montanha" */
export const ano = (t: number) => Math.max(1, Math.round(1000 * cl((t - PLANOS.p14) / (M.montanha14 - PLANOS.p14))));

export const GANCHO = { texto: "MIL ANOS DE CHUVA", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "DIA 1", de: T(2), ate: PLANOS.p03 },
  { texto: "DIA 3", de: T(3), ate: PLANOS.p04 },
  { texto: "DIA 10", de: T(4), ate: PLANOS.p05 },
  { texto: "10 DIAS, SÓ", de: M.dez5, ate: PLANOS.p06 },
  { texto: "NÍVEL IGUAL", de: M.enche, ate: PLANOS.p10 },
  { texto: "36.500 VEZES", de: M.vezes, ate: PLANOS.p12 },
];
/** a trilha (instrumento) some 0,3 s antes da revelação; na revelação fica só a chuva */
export const INSTRUMENTO = { entra: M.cai, cheio: T(9), pico: T(14), some: T(15) - 0.3 };

/** SFX: SÓ arquivos gravados de estudio/sfx (nunca sintetizados). `som` = nome do arquivo sem .wav */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number };
const WHOOSH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const ABERTO: IdPlano[] = ["p05", "p10", "p14"]; // cortes para plano bem mais aberto: whoosh-tunnel
export const SFX: Sfx[] = [
  { t: 0, som: "impact-movie", vol: 0.7, nota: "hit grave do frame 0: a chuva entra forte" },
  ...ORDEM.slice(1).map((id, i) => ({ t: PLANOS[id] - 0.1, som: ABERTO.includes(id) ? "whoosh-tunnel" : WHOOSH[i % WHOOSH.length], vol: id === "p15" ? 0.12 : 0.22, nota: `transição para ${id} (começa 3 quadros antes do corte)` })),
  { t: M.chover, som: "whoosh-windy", vol: 0.22, nota: "a chuva aperta e fecha o quadro" },
  { t: M.rua, som: "rumble-bass", vol: 0.3, nota: "a água toma a rua", dur: 2.2 },
  { t: M.transbordando, som: "whoosh-swoosh", vol: 0.26, nota: "o rio transborda" },
  { t: M.cidade, som: "riser-short", vol: 0.3, nota: "a água sobe pelos prédios" },
  { t: M.dagua, som: "rumble-bass", vol: 0.34, nota: "tudo debaixo d'água", dur: 1.2 },
  { t: M.agua4, som: "shimmer-touch", vol: 0.3, nota: "a última gota" },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ t: M.da + ((M.dias - M.da) * i) / 9, som: "camera-click", vol: 0.22, nota: `risco ${i + 1} da medida de dez dias` })),
  { t: M.chuva5, som: "whoosh-air", vol: 0.26, nota: "o vapor acaba" },
  { t: M.continua, som: "explosion-distant", vol: 0.5, nota: "trovão: a chuva volta no máximo" },
  { t: M.vir, som: "riser-short", vol: 0.3, nota: "a seta sobe do mar" },
  { t: M.lugar, som: "shimmer-touch", vol: 0.26, nota: "a seta chega na nuvem" },
  { t: M.sobe, som: "whoosh-arrow", vol: 0.24, nota: "ciclo: sobe do mar" },
  { t: M.vira, som: "shimmer-touch", vol: 0.22, nota: "ciclo: vira nuvem" },
  { t: M.cai, som: "whoosh-fast", vol: 0.24, nota: "ciclo: cai de novo" },
  { t: M.enche, som: "shimmer-whoosh", vol: 0.36, nota: "VIRADA: a marca acende e não sai do lugar" },
  { t: M.indo, som: "whoosh-arrow", vol: 0.2, nota: "indo" }, { t: M.voltando, som: "whoosh-fast", vol: 0.2, nota: "voltando" },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t: M.chuva10 + i * ((PLANOS.p11 - M.chuva10) / 8), som: i % 2 ? "whoosh-fast" : "whoosh-swoosh", vol: 0.15, nota: `laço rápido ${i + 1}: o ciclo em velocidade absurda` })),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: T(11) + ((M.mil11 - T(11)) * i) / 6, som: "camera-click", vol: 0.24, nota: `contador ${i + 1}` })),
  { t: M.vezes, som: "impact-movie", vol: 0.5, nota: "36.500 VEZES crava" },
  ...([M.agua12, M.que12, M.cai12, M.nao12, M.fica12, M.parada] as number[]).map((x, i) => ({ t: x, som: i % 2 ? "glass-hit" : "heartbeat-single", vol: i % 2 ? 0.18 : 0.42, nota: `gota ${i + 1} batendo na pedra` })),
  { t: M.corre, som: "footsteps-stones", vol: 0.4, nota: "a enxurrada arrasta cascalho", dur: 2.6 },
  { t: M.arrasta, som: "rumble-rocket", vol: 0.34, nota: "deslizamento", dur: 2.0 },
  { t: M.pedra, som: "impact-epic", vol: 0.42, nota: "a pedra se solta" },
  { t: T(14), som: "rumble-bass", vol: 0.4, nota: "a montanha baixando (time-lapse)", dur: 2.2 },
  { t: T(15) - 0.3 - 2.5, som: "riser-short", vol: 0.3, nota: "subida até a revelação (corta 0,3 s antes)", dur: 2.5 },
  { t: M.no, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o hit mais alto do vídeo" },
  { t: M.montanha15, som: "shimmer-touch", vol: 0.2, nota: "o contorno de onde a montanha estava" },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.chover, "estado", "a chuva aperta"), E(M.nao1, "estado", "as nuvens fecham o quadro"), E(M.para, "zoom-punch", "push na marca acesa"), E(M.mais, "estado", "respingos grandes"),
  E(M.um, "estado", "poças na rua"), E(M.rua, "entra", "a água desce a rua"), E(M.alagada, "zoom-punch", "a rua vira rio"), E(M.rio, "entra", "o carro boiando"), E(M.transbordando, "estado", "a água passa das calçadas"),
  E(M.tres, "estado", "a água na altura das portas"), E(M.cidade, "estado", "a água sobe pelos prédios"), E(M.inteira, "estado", "a primeira fila some"), E(M.debaixo, "estado", "a segunda fila some"), E(M.dagua, "zoom-punch", "só os topos de fora"),
  E(M.dez4, "estado", "as nuvens pesadas"), E(M.ceu, "estado", "a chuva afina"), E(M.fica4, "estado", "as nuvens ficam finas"), E(M.sem, "estado", "as nuvens transparentes"), E(M.agua4, "entra", "a última gota"),
  E(M.vapor, "estado", "a camada de vapor acende"), E(M.mundo, "zoom-punch", "push no planeta"), E(M.da, "entra", "a medida ao lado"), E(M.dez5, "numero", "dez riscos"), E(M.chuva5, "estado", "o vapor cai inteiro e acaba"),
  E(M.continua, "zoom-punch", "a chuva volta no máximo"), E(M.chovendo, "estado", "raio de luz e respingos"),
  E(M.agua7, "estado", "o mar pulsa"), E(M.tem, "entra", "o ponto de interrogação"), E(M.vir, "entra", "a seta sai do mar"), E(M.algum, "estado", "a seta sobe"), E(M.lugar, "zoom-punch", "a seta chega na nuvem"),
  E(M.sobe, "entra", "seta: sobe"), E(M.mar8, "estado", "vapor"), E(M.vira, "entra", "seta: vira nuvem"), E(M.nuvem, "zoom-punch", "a nuvem enche"), E(M.cai, "entra", "seta: cai"), E(M.novo, "estado", "segunda volta"),
  E(M.mar9, "estado", "push na marca"), E(M.nao9, "estado", "a marca acende"), E(M.enche, "zoom-punch", "NÍVEL IGUAL"), E(M.so9, "estado", "a linha de nível cruza o quadro"), E(M.indo, "estado", "indo"), E(M.voltando, "estado", "voltando"),
  E(M.mil10, "estado", "o ciclo dispara"), E(M.chuva10, "estado", "nuvens em time-lapse"), E(M.mar10, "estado", "a marca parada"), E(M.subindo, "zoom-punch", "tudo sobe"), E(M.descendo, "zoom-punch", "tudo desce"),
  E(M.trinta, "numero", "o contador corre"), E(M.seis, "numero", "dezenas de milhar"), E(M.mil11, "numero", "36.500"), E(M.vezes, "zoom-punch", "36.500 VEZES"),
  E(M.agua12, "entra", "gota 1"), E(M.que12, "entra", "gota 2"), E(M.cai12, "entra", "gota 3"), E(M.nao12, "entra", "gota 4"), E(M.fica12, "estado", "os filetes escorrem"), E(M.parada, "zoom-punch", "o filete vira enxurrada"),
  E(M.corre, "estado", "sulcos abrindo"), E(M.arrasta, "estado", "a terra desce"), E(M.terra, "estado", "a terra cai no mar"), E(M.raspa, "estado", "os sulcos fundos"), E(M.pedra, "zoom-punch", "uma lasca se solta"),
  E(M.mil14, "numero", "o ano corre"), E(M.anos14, "estado", "o pico baixa"), E(M.disso, "estado", "as nuvens voam"), E(M.achata, "zoom-punch", "a montanha achata"), E(M.montanha14, "numero", "ano 1000"),
  E(M.no, "zoom-punch", "a marca no mesmo lugar"), E(M.fim, "estado", "só um morro baixo"), E(M.mar15, "estado", "a marca acende"), E(M.mesma, "estado", "a linha de nível"), E(M.a15, "entra", "o contorno de onde estava o pico"), E(M.nao15, "zoom-punch", "o vão"),
  E(M.onde, "estado", "o quadro do frame 0"), E(M.foi, "estado", "o morro"), E(M.montanha16, "estado", "respingos"), E(M.entao, "estado", "a marca acesa"),
];
