// Tempos do Short "oxigenio" ("Já imaginou se o OXIGÊNIO sumisse por 5 segundos?"): TUDO sai de
// public/oxigenio/voice.json (narração da Yasmin) pelo kit (src/kit/lib/voz.ts). 19 planos, um por fala: o plano da
// linha N entra 2 quadros antes do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: o copo d'água no centro exato. Cor reservada: ciano = oxigênio.
import vozJson from "../../../public/oxigenio/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1343; // 44,767 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

export const PLANOS = {
  p01: 0, p02: c(T(2)), p03: c(T(3)), p04: c(T(4)), p05: c(T(5)), p06: c(T(6)), p07: c(T(7)), p08: c(T(8)), p09: c(T(9)), p10: c(T(10)),
  p11: c(T(11)), p12: c(T(12)), p13: c(T(13)), p14: c(T(14)), p15: c(T(15)), p16: c(T(16)), p17: c(T(17)), p18: c(T(18)), p19: c(T(19)),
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
  oxigenio1: P(1, 1), some: P(1, 2), planeta: P(1, 4), inteiro: P(1, 5),
  um: P(2, 1), ar2: P(2, 3), mais: P(2, 5), fino: P(2, 6),
  ouvidos: P(3, 1), estalam: P(3, 2), igual: P(3, 3), aviao3: P(3, 4), subindo: P(3, 5),
  dois: P(4, 1), todo: P(4, 2), fogo4: P(4, 3), mundo4: P(4, 5), apaga: P(4, 6),
  vela: P(5, 0), fogao: P(5, 1), motor: P(5, 2), carro: P(5, 4),
  chama: P(6, 1), sobra: P(6, 2), terra: P(6, 4),
  ceu7: P(7, 2), perde: P(7, 3), motores: P(7, 5),
  tres: P(8, 1), ceu8: P(8, 3), dia: P(8, 5), escurece: P(8, 6),
  tudo: P(9, 1), ainda: P(9, 3), so: P(9, 5), ar9: P(9, 7),
  oxigenio10: P(10, 2), tambem: P(10, 3), dentro: P(10, 5), coisas: P(10, 7),
  agua: P(11, 1), quase: P(11, 3), toda: P(11, 4), oxigenio11: P(11, 5),
  sobra12: P(12, 0), hidrogenio: P(12, 1),
  quatro: P(13, 1), mar13: P(13, 3), sobe: P(13, 4),
  concreto: P(14, 1), solta: P(14, 2), vidro: P(14, 4), vira: P(14, 5), po: P(14, 6),
  predios15: P(15, 1), caem: P(15, 2), juntos: P(15, 3),
  cinco: P(16, 1), oxigenio16: P(16, 3), volta16: P(16, 4),
  ar17: P(17, 1), volta17: P(17, 2), fogo17: P(17, 4), volta17b: P(17, 5),
  os18: P(18, 0), predios18: P(18, 1), nao: P(18, 2), mar18: P(18, 4), ficou: P(18, 5), ceu18: P(18, 7),
  tempo: P(19, 1), alguem: P(19, 3), perceber: P(19, 4), isso: P(19, 5),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
// ---------- a constante: o copo d'água no centro exato ----------
/** desfoque do copo (px): desfocado à frente do rosto no gancho; entra em foco na L2. No loop (L19) volta a desfocar */
export const desfoqueCopo = (t: number) => (t < PLANOS.p02 ? 11 : t < PLANOS.p19 ? 11 * (1 - cl((t - PLANOS.p02) / 0.3)) : 11 * cl((t - PLANOS.p19) / 0.3));
/** nível da água (0..1): cheio até a L12, esvazia na L12, vazio até a revelação, cheio de novo a partir da L18 */
export const nivelCopo = (t: number) => (t < T(12) ? 1 : t < PLANOS.p18 ? 1 - cl((t - T(12)) / (PLANOS.p13 - T(12))) : 1);
/** ciano dentro do copo (0..1): acende na virada (L10), em "oxigênio" */
export const cianoCopo = (t: number) => (t < M.oxigenio10 ? 0 : 1);
/** oxigênio no ar (0..1): some em "some" (L1) e volta em "oxigênio" (L16) */
export const cianoAr = (t: number) => (t < M.some ? 1 : t < M.oxigenio16 ? 1 - cl((t - M.some) / 0.2) : cl((t - M.oxigenio16) / 0.6));

export const GANCHO = { texto: "O OXIGÊNIO SOME", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "SEGUNDO 1", de: T(2), ate: PLANOS.p03 },
  { texto: "SEGUNDO 2", de: T(4), ate: PLANOS.p05 },
  { texto: "SEGUNDO 3", de: T(8), ate: PLANOS.p09 },
  { texto: "DENTRO DAS COISAS", de: M.dentro, ate: PLANOS.p11 },
  { texto: "QUASE 90%", de: M.quase, ate: PLANOS.p12 },
  { texto: "SEGUNDO 4", de: T(13), ate: PLANOS.p14 },
  { texto: "SEGUNDO 5", de: T(16), ate: PLANOS.p17 },
];
/** silêncio total na linha 16 (trilha, ambiência e SFX); a voz segue no mux */
export const SILENCIO: [number, number] = [PLANOS.p16, PLANOS.p17];

/** SFX: SÓ arquivos gravados de estudio/sfx (nunca sintetizados). `som` = nome do arquivo sem .wav */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number };
const WHOOSH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
export const SFX: Sfx[] = [
  { t: 0, som: "impact-movie", vol: 0.8, nota: "hit grave do frame 0" },
  ...ORDEM.slice(1).filter((id) => id !== "p16").map((id, i) => ({ t: id === "p17" ? PLANOS[id] : PLANOS[id] - 0.1, som: id === "p09" || id === "p18" ? "whoosh-tunnel" : WHOOSH[i % WHOOSH.length], vol: 0.22, nota: `transição para ${id} (começa 3 quadros antes do corte)` })),
  { t: M.ar2, som: "shimmer-touch", vol: 0.26, nota: "zumbido agudo: o ar fica fino" },
  { t: M.estalam, som: "camera-click", vol: 0.5, nota: "estalo no ouvido" }, { t: M.estalam + 0.2, som: "camera-click", vol: 0.34, nota: "segundo estalo" },
  { t: M.apaga, som: "whoosh-air", vol: 0.3, nota: "a chama morre" },
  { t: M.vela, som: "camera-click", vol: 0.4, nota: "clique 1: vela" }, { t: M.fogao, som: "camera-click", vol: 0.4, nota: "clique 2: fogão" }, { t: M.motor, som: "camera-click", vol: 0.4, nota: "clique 3: motor" },
  { t: M.chama, som: "rumble-bass", vol: 0.4, nota: "grave sobe: as luzes de fogo apagam" },
  { t: PLANOS.p07, som: "ambience-space-engine", vol: 0.42, nota: "motor do avião, morrendo até 'motores'", dur: M.motores - PLANOS.p07 + 0.3 },
  { t: M.ceu8, som: "rumble-bass", vol: 0.42, nota: "grave sobe: o céu escurece" },
  { t: M.oxigenio10, som: "shimmer-whoosh", vol: 0.34, nota: "nota longa: o ciano acende dentro das coisas" },
  { t: M.hidrogenio, som: "whoosh-arrow", vol: 0.3, nota: "assobio: o hidrogênio sobe" },
  { t: M.mar13, som: "rumble-rocket", vol: 0.5, nota: "rugido: o mar vira vapor", dur: 2.4 },
  { t: M.solta, som: "glass-hit", vol: 0.42, nota: "estalo seco: o concreto solta" }, { t: M.vidro, som: "glass-break", vol: 0.4, nota: "o vidro vira pó" },
  { t: M.caem, som: "explosion-distant", vol: 0.6, nota: "estrondo: os prédios caem" }, { t: M.caem, som: "impact-epic", vol: 0.5, nota: "impacto da queda" },
  { t: M.fogo17, som: "shimmer-touch", vol: 0.24, nota: "a vela reacende" },
  { t: M.os18, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o hit mais alto do vídeo" },
  { t: T(19), som: "impact-movie", vol: 0.5, nota: "grave do começo (loop)" },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.some, "estado", "o ciano drena do quadro"), E(M.planeta, "zoom-punch", "push no rosto"), E(M.inteiro, "estado", "as mãos apertam os ouvidos"),
  E(M.um, "estado", "o copo entra em foco"), E(M.ar2, "estado", "o cabelo sobe"), E(M.mais, "estado", "setas de pressão"), E(M.fino, "zoom-punch", "punch nos olhos"),
  E(M.ouvidos, "estado", "onda de pressão"), E(M.estalam, "zoom-punch", "estalo"), E(M.aviao3, "entra", "avião subindo"), E(M.subindo, "estado", "segunda onda"),
  E(M.dois, "estado", "a chama treme"), E(M.todo, "entra", "outras chamas ao fundo"), E(M.fogo4, "estado", "a chama encolhe por baixo"), E(M.apaga, "zoom-punch", "apaga"), E(M.apaga + 0.3, "estado", "fumaça"),
  E(M.fogao, "corte", "fogão"), E(M.motor, "corte", "motor de carro"), E(M.vela + 0.25, "estado", "vela sem chama"), E(M.fogao + 0.25, "estado", "boca do fogão apaga"), E(M.carro, "estado", "o carro para"),
  E(M.chama, "estado", "luzes apagando"), E(M.sobra, "estado", "mais luzes apagam"), E(M.terra, "zoom-punch", "nenhuma luz"),
  E(M.ceu7, "estado", "a hélice desacelera"), E(M.perde, "estado", "a turbina para"), E(M.motores, "zoom-punch", "parada"),
  E(M.tres, "estado", "o sol alto"), E(M.ceu8, "estado", "o azul perde cor"), E(M.dia, "estado", "cinza"), E(M.escurece, "zoom-punch", "chumbo"),
  E(M.tudo, "estado", "zoom out"), E(M.ainda, "estado", "o ar fica transparente"), E(M.so, "estado", "o mundo intacto"), E(M.ar9, "estado", "pausa"),
  E(M.oxigenio10, "zoom-punch", "o ciano acende no copo"), E(M.tambem, "estado", "no concreto"), E(M.dentro, "estado", "no vidro"), E(M.coisas, "estado", "no mar"),
  E(M.agua, "entra", "molécula"), E(M.quase, "numero", "QUASE 90%"), E(M.toda, "estado", "copo em corte"), E(M.oxigenio11, "zoom-punch", "a bola grande acende"),
  E(M.sobra12 + 0.05, "estado", "a bola grande some"), E(M.hidrogenio, "estado", "as pequenas sobem"),
  E(M.quatro, "estado", "o mar treme"), E(M.mar13, "estado", "vira vapor de baixo pra cima"), E(M.sobe, "zoom-punch", "o mar sobe"),
  E(M.concreto, "estado", "o pilar racha"), E(M.solta, "estado", "o concreto solta"), E(M.vidro, "estado", "a janela embaça"), E(M.vira, "estado", "vira areia"), E(M.po, "zoom-punch", "pó"),
  E(M.predios15, "estado", "a skyline treme"), E(M.caem, "zoom-punch", "tudo desce junto"), E(M.juntos, "estado", "poeira"),
  E(M.cinco, "estado", "silêncio"), E(M.oxigenio16, "estado", "o ciano volta ao ar"), E(M.volta16, "estado", "o ar cheio"),
  E(M.ar17, "estado", "o céu volta a azul"), E(M.volta17, "estado", "azul"), E(M.fogo17, "estado", "a vela reacende"), E(M.volta17b, "zoom-punch", "chama cheia"),
  E(M.predios18, "estado", "escombros até o horizonte"), E(M.nao, "estado", "a câmera sobe"), E(M.mar18, "estado", "a nuvem gigante"), E(M.ficou, "estado", "onde era o oceano"), E(M.ceu18, "zoom-punch", "o mar no céu"),
  E(M.tempo, "estado", "o rosto de novo"), E(M.alguem, "estado", "escombros atrás"), E(M.perceber, "zoom-punch", "push"), E(M.isso, "estado", "copo cheio no mesmo lugar"),
];
