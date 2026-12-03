// Tempos do Short "dedos" ("Por que você não atravessa a sua cadeira"): TUDO sai de public/dedos/voice.json (narração
// da Yasmin) pelo kit (src/kit/lib/voz.ts). 17 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; os sub-cortes e os auges caem no t0 de palavras. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: a fresta entre os dois dedos, no centro exato. Cor reservada: azul-elétrico =
// só os elétrons e a nuvem.
import vozJson from "../../../public/dedos/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1262; // 42,067 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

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
  um1: P(1, 1), dedo1: P(1, 2), no1: P(1, 3), outro1: P(1, 4),
  da2: P(2, 1), zoom: P(2, 2),
  voce3: P(3, 1), ve: P(3, 2), linhas: P(3, 4), sua3: P(3, 6), pele: P(3, 7),
  perto4: P(4, 1), celulas: P(4, 3), empilhadas: P(4, 4), igual: P(4, 5), tijolo: P(4, 6),
  perto5: P(5, 1), moleculas: P(5, 3), cada: P(5, 5), celula5: P(5, 6),
  perto6: P(6, 1), ainda: P(6, 2), um6: P(6, 3), atomo: P(6, 4), so6: P(6, 5),
  ele7: P(7, 1), nao7: P(7, 2), bolinha: P(7, 5), dura: P(7, 6),
  nuvem: P(8, 2), borrada: P(8, 3), eletrons: P(8, 5),
  casca: P(9, 1), sem2: P(9, 2), borda: P(9, 3), sem3: P(9, 4), fim: P(9, 5), certo: P(9, 6),
  dois10: P(10, 1), dedos10: P(10, 2), chegam10: P(10, 3), perto10: P(10, 4),
  duas11: P(11, 1), nuvens11: P(11, 2), chegam11: P(11, 3), uma11: P(11, 4), outra11: P(11, 6),
  elas: P(12, 1), misturam: P(12, 3), mesmo12: P(12, 4), isso: P(12, 5), encostar: P(12, 7),
  eletron1: P(13, 2), nao13: P(13, 3), divide: P(13, 4), lugar: P(13, 5), eletron2: P(13, 7),
  dois14: P(14, 1), querem: P(14, 2), mesmo14: P(14, 4), ponto: P(14, 5), eles: P(14, 6), empurram: P(14, 7),
  empurrao: P(15, 1), sobe: P(15, 2), pelo: P(15, 3), seu: P(15, 4), dedo15: P(15, 5),
  e16: P(16, 0), tudo: P(16, 2), que16: P(16, 3), voce16: P(16, 4), chama: P(16, 5), duro: P(16, 7),
  o17: P(17, 1), voce17: P(17, 3), sentiu: P(17, 4), agora17: P(17, 5),
};
const s2 = (t: number) => Math.max(0, t - 2 / FPS);
/** sub-cortes dentro de um plano (cada um entra 2 quadros antes da palavra) */
export const SUB = {
  angulo: s2(M.no1),                                        // L1: a mesma fresta de outro ângulo
  pele2: s2(M.ve), pele3: s2(M.sua3),                        // L3: dois sub-cortes de escala
  sobeMol: s2(M.empurrao), sobeCel: s2(M.sobe), sobePele: s2(M.pelo), sobeDedo: s2(M.dedo15), // L15: quatro cortes
  chao: s2(M.que16), copo: s2(M.chama),                      // L16: mesa (corte da linha) → chão → copo
};

export const GANCHO = { texto: "POR QUE NÃO AFUNDA?", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [];
/** trilha: calma, pulso lento; cresce uma camada a cada passo do zoom; quase inaudível da L12 até a revelação; volta cheia na L16 */
export const TRILHA = { camadas: [T(3), T(4), T(5), T(6), T(8), T(10)], some: T(12), revela: T(16), loop: PLANOS.p17 };

/** SFX: SÓ arquivos gravados de estudio/sfx (nunca sintetizados; nenhum footstep). `som` = nome do arquivo sem .wav */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number };
const WHOOSH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const LARGO: IdPlano[] = ["p10", "p16"]; // zoom-out / corte largo: whoosh-tunnel
const BAIXO: IdPlano[] = ["p12", "p13", "p14"]; // respiro pré-payoff: transições quase mudas
export const SFX: Sfx[] = [
  { t: 0, som: "shimmer-touch", vol: 0.36, nota: "frame 0: as duas pontas quase se tocam" }, { t: 0.02, som: "heartbeat-single", vol: 0.36, nota: "pulso do começo" },
  ...ORDEM.slice(1).map((id, i) => ({ t: PLANOS[id] - 0.1, som: LARGO.includes(id) ? "whoosh-tunnel" : WHOOSH[i % WHOOSH.length], vol: BAIXO.includes(id) ? 0.07 : id === "p16" ? 0.1 : 0.2, nota: `transição para ${id} (começa 3 quadros antes do corte)` })),
  { t: SUB.angulo - 0.08, som: "whoosh-swoosh", vol: 0.14, nota: "sub-corte: a fresta de outro ângulo" },
  { t: M.zoom, som: "riser-short", vol: 0.24, nota: "o zoom começa", dur: 1.2 },
  { t: SUB.pele2 - 0.08, som: "whoosh-fast", vol: 0.14, nota: "sub-corte de escala 1 (pele)" }, { t: SUB.pele3 - 0.08, som: "whoosh-air", vol: 0.14, nota: "sub-corte de escala 2 (pele)" },
  { t: M.celulas, som: "glass-hit", vol: 0.2, nota: "as células aparecem", dur: 0.5 }, ...[0, 1, 2, 3].map((i) => ({ t: M.empilhadas + i * 0.16, som: "camera-click", vol: 0.16, nota: `célula empilhando ${i + 1}` })),
  { t: M.moleculas, som: "shimmer-whoosh", vol: 0.26, nota: "as cadeias se montam" },
  { t: M.atomo, som: "shimmer-touch", vol: 0.34, nota: "um átomo só: o azul entra" },
  { t: M.nao7, som: "glass-hit", vol: 0.3, nota: "a bolinha dura racha", dur: 0.5 }, { t: M.bolinha, som: "glass-break", vol: 0.22, nota: "a bolinha se desfaz", dur: 1.0 },
  { t: M.nuvem, som: "shimmer-whoosh", vol: 0.34, nota: "a nuvem de elétrons" },
  { t: M.casca, som: "camera-click", vol: 0.3, nota: "a casca não fecha" }, { t: M.borda, som: "whoosh-air", vol: 0.2, nota: "a linha de borda escorrega e some" }, { t: M.fim, som: "shimmer-touch", vol: 0.2, nota: "a nuvem continua além da linha" },
  { t: M.chegam10, som: "whoosh-windy", vol: 0.16, nota: "as duas nuvens se aproximam" },
  { t: M.misturam, som: "shimmer-touch", vol: 0.16, nota: "as nuvens se misturam (quase silêncio)" }, { t: M.encostar, som: "heartbeat-single", vol: 0.2, nota: "isso é encostar" },
  { t: M.divide, som: "glass-hit", vol: 0.22, nota: "o ponto pisca e expulsa os dois elétrons", dur: 0.4 }, { t: M.eletron2, som: "glass-hit", vol: 0.24, nota: "tentam de novo: expulsos", dur: 0.4 },
  { t: M.ponto, som: "rumble-bass", vol: 0.24, nota: "a região comum acende", dur: 1.4 }, { t: M.empurram, som: "impact-heartbeat", vol: 0.34, nota: "as nuvens são empurradas", dur: 0.9 },
  { t: SUB.sobeMol - 0.06, som: "whoosh-fast", vol: 0.16, nota: "o empurrão sobe: molécula" }, { t: SUB.sobeCel - 0.06, som: "whoosh-arrow", vol: 0.17, nota: "o empurrão sobe: célula" }, { t: SUB.sobePele - 0.06, som: "whoosh-swoosh", vol: 0.18, nota: "o empurrão sobe: pele" }, { t: SUB.sobeDedo - 0.06, som: "whoosh-transition", vol: 0.2, nota: "o empurrão sobe: dedo" },
  { t: M.e16, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: a mão bate na mesa (o hit mais alto)" },
  { t: SUB.chao - 0.06, som: "whoosh-air", vol: 0.14, nota: "corte: a mão no chão" }, { t: M.que16, som: "impact-heartbeat", vol: 0.5, nota: "a mão apoia no chão", dur: 0.8 },
  { t: SUB.copo - 0.06, som: "whoosh-fast", vol: 0.14, nota: "corte: a mão no copo" }, { t: M.chama, som: "glass-hit", vol: 0.44, nota: "a mão segura o copo", dur: 0.7 },
  { t: T(17), som: "shimmer-touch", vol: 0.4, nota: "as duas pontas encostadas (loop)" }, { t: T(17), som: "heartbeat-single", vol: 0.36, nota: "pulso do começo (loop)" },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.um1, "estado", "a fresta fecha"), E(M.dedo1, "estado", "a luz rasante corre nas digitais"), E(SUB.angulo, "corte", "sub-corte: outro ângulo"), E(M.outro1, "zoom-punch", "quase encostam"),
  E(M.da2, "estado", "a câmera mergulha"), E(M.zoom, "zoom-punch", "o zoom dispara"),
  E(M.voce3, "estado", "as cristas aparecem"), E(SUB.pele2, "corte", "sub-corte de escala 1"), E(M.linhas, "estado", "vales e cristas"), E(SUB.pele3, "corte", "sub-corte de escala 2"), E(M.pele, "estado", "os poros"),
  E(M.perto4, "estado", "aproxima"), E(M.celulas, "zoom-punch", "as células"), E(M.empilhadas, "entra", "empilham uma a uma"), E(M.igual, "estado", "fiadas de tijolo"), E(M.tijolo, "estado", "uma célula solta"),
  E(M.perto5, "estado", "aproxima"), E(M.moleculas, "entra", "as cadeias se montam"), E(M.cada, "estado", "giram"), E(M.celula5, "estado", "foco raso"),
  E(M.perto6, "estado", "aproxima"), E(M.ainda, "estado", "as cadeias saem de foco"), E(M.um6, "estado", "sobra uma bolinha"), E(M.atomo, "zoom-punch", "o azul entra"), E(M.so6, "estado", "um átomo só"),
  E(M.ele7, "estado", "a bolinha dura"), E(M.nao7, "estado", "racha"), E(M.bolinha, "estado", "se desfaz"), E(M.dura, "entra", "a nuvem por cima"),
  E(M.nuvem, "zoom-punch", "a nuvem azul"), E(M.borrada, "estado", "borra e respira"), E(M.eletrons, "estado", "mais clara no centro"),
  E(M.casca, "entra", "uma casca tenta fechar"), E(M.sem2, "estado", "a casca some"), E(M.borda, "entra", "uma linha de borda"), E(M.sem3, "estado", "a linha escorrega"), E(M.fim, "estado", "a nuvem passa da linha"), E(M.certo, "estado", "a linha some"),
  E(M.dois10, "estado", "zoom out de um passo"), E(M.dedos10, "entra", "a segunda nuvem"), E(M.chegam10, "estado", "se aproximam"), E(M.perto10, "estado", "a fresta estreita"),
  E(M.duas11, "estado", "as bordas borradas"), E(M.nuvens11, "estado", "quase tocam"), E(M.chegam11, "estado", "a fresta some"), E(M.outra11, "estado", "encostam"),
  E(M.elas, "estado", "uma entra na outra"), E(M.misturam, "zoom-punch", "região comum mais clara"), E(M.isso, "estado", "sem fresta"), E(M.encostar, "zoom-punch", "isso é encostar"),
  E(M.eletron1, "entra", "dois elétrons"), E(M.nao13, "estado", "correm para o mesmo ponto"), E(M.divide, "zoom-punch", "o ponto pisca e expulsa"), E(M.lugar, "estado", "voltam"), E(M.eletron2, "zoom-punch", "expulsos de novo"),
  E(M.dois14, "estado", "muitos tentam"), E(M.querem, "estado", "a região comum aperta"), E(M.ponto, "zoom-punch", "acende forte"), E(M.eles, "estado", "as nuvens tremem"), E(M.empurram, "zoom-punch", "são afastadas"),
  E(SUB.sobeMol, "corte", "molécula"), E(SUB.sobeCel, "corte", "célula"), E(SUB.sobePele, "corte", "pele"), E(SUB.sobeDedo, "corte", "dedo"),
  E(M.tudo, "estado", "a mesa não cede"), E(SUB.chao, "corte", "mão no chão"), E(SUB.copo, "corte", "mão no copo"), E(M.duro, "zoom-punch", "o contato aceso"),
  E(M.o17, "estado", "as pontas encostadas"), E(M.voce17, "estado", "o contato pulsa em azul"), E(M.sentiu, "zoom-punch", "push"), E(M.agora17, "estado", "chega ao quadro do começo"),
];
