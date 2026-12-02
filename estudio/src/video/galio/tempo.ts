// Tempos do Short "galio" ("Já imaginou se um METAL derretesse na sua mão?"): TUDO sai de public/galio/voice.json
// (narração da Yasmin) pelo kit (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros antes
// do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: o pedaço de gálio no centro exato (540, 960). Cor reservada: prata espelhada =
// só o gálio.
import vozJson from "../../../public/galio/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1160; // 38,667 s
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
  metal1: P(1, 1), derrete: P(1, 2), sua1: P(1, 4), mao1: P(1, 5),
  chama: P(2, 2), galio2: P(2, 3),
  mesa3: P(3, 1), duro: P(3, 4), igual3: P(3, 5), aluminio3: P(3, 6),
  pega: P(4, 1), mao4: P(4, 3), espera: P(4, 5),
  vinte: P(5, 1), nove: P(5, 3), graus: P(5, 4), meio: P(5, 6), ja: P(5, 8), vira: P(5, 9), liquido5: P(5, 10),
  mao6: P(6, 1), tem6: P(6, 2), trinta: P(6, 3), sete: P(6, 5),
  ele7: P(7, 1), escorre: P(7, 2), entre7: P(7, 3), dedos: P(7, 6),
  esta: P(8, 1), quente: P(8, 2), nunca: P(8, 3), esteve: P(8, 4),
  devolve: P(9, 1), mesa9: P(9, 3), ele9: P(9, 5), endurece: P(9, 6), novo: P(9, 8),
  liquido10: P(10, 1), passa1: P(10, 3), onde: P(10, 4), metal10: P(10, 5), solido: P(10, 6), nao10: P(10, 7), passa2: P(10, 8),
  uma: P(11, 1), gota: P(11, 2), pedaco: P(11, 4), aluminio11: P(11, 6),
  por: P(12, 1), dentro: P(12, 2), feito: P(12, 4), graozinhos: P(12, 6), colados: P(12, 7),
  galio13: P(13, 1), entra: P(13, 2), cola: P(13, 4), entre13: P(13, 5), eles: P(13, 6),
  solta: P(14, 1), um14: P(14, 2), grao: P(14, 3), outro: P(14, 5),
  a15: P(15, 0), lata: P(15, 1), voce15: P(15, 3), amassava: P(15, 5), rasga: P(15, 6), igual15: P(15, 7), papel: P(15, 8),
  ia: P(16, 1), querer: P(16, 2), segurar: P(16, 3), isso: P(16, 4), mao16: P(16, 6),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
/** quanto o gálio já derreteu na mão (0 = barra dura, 1 = poça): começa a ceder em "vira" (L5) e termina na L6 */
export const derretido = (t: number) => (t < M.vira ? 0 : t < PLANOS.p06 ? 0.3 * sm((t - M.vira) / (PLANOS.p06 - M.vira)) : t < PLANOS.p07 ? 0.3 + 0.7 * sm((t - PLANOS.p06) / (M.sete - PLANOS.p06)) : 1);
/** termômetro 1 (°C): sobe de 22 até 29,8, chega em "meio" */
export const temp1 = (t: number) => 22 + 7.8 * sm((t - PLANOS.p05) / (M.meio - PLANOS.p05));
/** termômetro 2 (°C): sobe de 29,8 até 37, chega em "sete" */
export const temp2 = (t: number) => 29.8 + 7.2 * sm((t - M.tem6) / (M.sete - M.tem6));

export const GANCHO = { texto: "DERRETE NA SUA MÃO", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "GÁLIO", de: M.galio2, ate: PLANOS.p03 },
  { texto: "29,8°", de: M.graus, ate: PLANOS.p06 },
  { texto: "37°", de: M.trinta, ate: PLANOS.p07 },
];
/** trilha: caixinha (tique + brilho) leve até a L9; tensa e baixa da L10 em diante; some 0,3 s antes da revelação */
export const TRILHA = { tensa: T(10), some: T(15) - 0.3, volta: T(16) };

/** SFX: SÓ arquivos gravados de estudio/sfx (nunca sintetizados). `som` = nome do arquivo sem .wav */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number };
const WHOOSH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const ABERTO: IdPlano[] = ["p12", "p15"]; // corte de escala grande: whoosh-tunnel
export const SFX: Sfx[] = [
  { t: 0, som: "shimmer-whoosh", vol: 0.4, nota: "brilho do frame 0: o reflexo prateado no queixo" },
  ...ORDEM.slice(1).map((id, i) => ({ t: PLANOS[id] - 0.1, som: ABERTO.includes(id) ? "whoosh-tunnel" : WHOOSH[i % WHOOSH.length], vol: id === "p15" ? 0.12 : 0.2, nota: `transição para ${id} (começa 3 quadros antes do corte)` })),
  { t: M.derrete, som: "shimmer-touch", vol: 0.24, nota: "a barra começa a ceder" },
  { t: M.galio2, som: "camera-click", vol: 0.5, nota: "clique: GÁLIO" },
  { t: M.duro, som: "glass-hit", vol: 0.34, nota: "unha batendo no metal 1", dur: 0.5 }, { t: M.aluminio3, som: "glass-hit", vol: 0.38, nota: "unha batendo no metal 2", dur: 0.6 },
  { t: M.pega, som: "whoosh-air", vol: 0.2, nota: "a mão fecha em volta" },
  { t: PLANOS.p05, som: "riser-short", vol: 0.26, nota: "o termômetro sobe até 29,8" }, { t: M.meio, som: "camera-click", vol: 0.4, nota: "29,8 cravado" },
  { t: M.vira, som: "shimmer-touch", vol: 0.26, nota: "a superfície cede" },
  { t: M.tem6, som: "riser-short", vol: 0.22, nota: "o segundo termômetro sobe", dur: 0.7 }, { t: M.sete, som: "camera-click", vol: 0.44, nota: "37 cravado" },
  { t: M.escorre, som: "shimmer-whoosh", vol: 0.34, nota: "o metal líquido escorre" },
  { t: M.quente, som: "heartbeat-single", vol: 0.3, nota: "sem dor: batida calma" }, { t: M.nunca, som: "heartbeat-single", vol: 0.26, nota: "batida calma 2" },
  { t: M.mesa9, som: "heartbeat-single", vol: 0.4, nota: "a poça cai na mesa" },
  { t: M.endurece, som: "footsteps-snow", vol: 0.36, nota: "cristalizando (estalinhos)", dur: 1.0 }, { t: M.novo, som: "glass-hit", vol: 0.3, nota: "duro de novo", dur: 0.5 },
  { t: T(10), som: "impact-movie", vol: 0.5, nota: "VIRADA: a trilha fica tensa" }, { t: T(10), som: "rumble-bass", vol: 0.36, nota: "grave da tensão", dur: 3.0 },
  { t: M.solido, som: "glass-hit", vol: 0.34, nota: "o metal sólido bate e não passa", dur: 0.5 },
  { t: M.gota, som: "impact-heartbeat", vol: 0.5, nota: "impacto surdo: a gota encosta no alumínio", dur: 1.2 },
  { t: M.dentro, som: "rumble-bass", vol: 0.3, nota: "mergulho no metal", dur: 1.4 },
  ...[0, 1, 2, 3, 4].map((i) => ({ t: M.graozinhos + i * 0.11, som: "camera-click", vol: 0.2, nota: `grão ${i + 1} aparecendo` })),
  { t: M.entra, som: "shimmer-whoosh", vol: 0.32, nota: "o gálio infiltra entre os grãos" },
  { t: M.solta, som: "glass-hit", vol: 0.3, nota: "estalo seco 1", dur: 0.4 }, { t: M.um14, som: "camera-click", vol: 0.5, nota: "estalo seco 2" }, { t: M.grao, som: "glass-break", vol: 0.24, nota: "os grãos se soltam", dur: 1.0 }, { t: M.outro, som: "camera-click", vol: 0.5, nota: "estalo seco 3" },
  { t: M.a15, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o hit mais alto do vídeo" },
  { t: M.lata, som: "footsteps-snow", vol: 0.3, nota: "a lata começa a rasgar", dur: 0.9 },
  { t: M.rasga, som: "whoosh-fast", vol: 0.34, nota: "rasga de uma vez" }, { t: M.rasga, som: "footsteps-stones", vol: 0.4, nota: "o rasgo (papel molhado)", dur: 0.8 },
  { t: T(16), som: "shimmer-whoosh", vol: 0.3, nota: "o brilho do começo (loop)" },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.metal1, "estado", "os olhos descem para o metal"), E(M.derrete, "zoom-punch", "push: a barra cede no canto"), E(M.sua1, "estado", "o reflexo corre no queixo"), E(M.mao1, "estado", "a mão sobe"),
  E(M.chama, "estado", "a barra gira"), E(M.galio2, "zoom-punch", "GÁLIO"),
  E(M.mesa3, "entra", "o dedo entra"), E(M.duro, "zoom-punch", "batida 1"), E(M.igual3, "estado", "a lata ao lado"), E(M.aluminio3, "zoom-punch", "batida 2"),
  E(M.pega, "estado", "os dedos fecham"), E(M.mao4, "zoom-punch", "na palma"), E(M.espera, "estado", "espera"),
  E(M.vinte, "numero", "termômetro subindo"), E(M.graus, "numero", "29,8°"), E(M.meio, "zoom-punch", "crava em 29,8"), E(M.vira, "estado", "a quina amolece"), E(M.liquido5, "estado", "a primeira gota"),
  E(M.mao6, "entra", "segundo termômetro"), E(M.trinta, "numero", "37°"), E(M.sete, "zoom-punch", "crava em 37, bem acima"),
  E(M.ele7, "estado", "a poça treme"), E(M.escorre, "estado", "três filetes descem"), E(M.entre7, "estado", "passam entre os dedos"), E(M.dedos, "zoom-punch", "pingam"),
  E(M.esta, "estado", "o rosto calmo"), E(M.quente, "entra", "chama riscada"), E(M.nunca, "estado", "sorriso"), E(M.esteve, "zoom-punch", "push na poça"),
  E(M.devolve, "estado", "a mão vira"), E(M.mesa9, "estado", "a poça cai na mesa"), E(M.ele9, "estado", "a mão sai"), E(M.endurece, "estado", "os cristais crescem"), E(M.novo, "zoom-punch", "duro de novo"),
  E(M.liquido10, "estado", "a gota pende"), E(M.passa1, "estado", "a chapa cinza sobe"), E(M.metal10, "entra", "a barra sólida cai"), E(M.solido, "zoom-punch", "bate e para"), E(M.nao10, "estado", "X"), E(M.passa2, "estado", "a gota quase encosta"),
  E(M.uma, "estado", "a lata sobe"), E(M.gota, "zoom-punch", "encosta"), E(M.pedaco, "estado", "o dedo sai"), E(M.aluminio11, "estado", "a gota se espalha"),
  E(M.por, "estado", "mergulho"), E(M.dentro, "zoom-punch", "o mosaico"), E(M.feito, "estado", "as linhas aparecem"), E(M.graozinhos, "estado", "os grãos acendem um a um"), E(M.colados, "estado", "a cola escura"),
  E(M.galio13, "estado", "a gota afunda"), E(M.entra, "estado", "a prata entra nas linhas"), E(M.cola, "estado", "corre igual raiz"), E(M.eles, "zoom-punch", "chega nas bordas"),
  E(M.solta, "estado", "o primeiro grão solta"), E(M.um14, "zoom-punch", "um grão salta"), E(M.grao, "estado", "os vizinhos soltam"), E(M.outro, "zoom-punch", "outro salta"),
  E(M.a15, "zoom-punch", "dois dedos na lata"), E(M.lata, "estado", "o rasgo abre no alto"), E(M.voce15, "estado", "desce"), E(M.amassava, "estado", "fio de prata"), E(M.rasga, "zoom-punch", "rasga de uma vez"), E(M.papel, "estado", "as metades caem"),
  E(M.ia, "estado", "o rosto do frame 0"), E(M.querer, "estado", "pedaços de lata na mesa"), E(M.segurar, "zoom-punch", "push"), E(M.mao16, "estado", "o reflexo no queixo"),
];
