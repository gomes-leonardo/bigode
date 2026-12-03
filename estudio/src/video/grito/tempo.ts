// Tempos do Short "grito" ("E se cada grito fosse 100 vezes mais ALTO?"): TUDO sai de public/grito/voice.json (narração
// da Yasmin) pelo kit (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; os sub-cortes e os auges caem no t0 de palavras. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: a onda do grito, no centro do quadro. Cor reservada: vermelho-coral = só a onda.
import vozJson from "../../../public/grito/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1353; // 45,104 s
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
  grita: P(1, 1), e1: P(1, 2), proximo: P(1, 4), grito1: P(1, 5), e1b: P(1, 6), cem: P(1, 7), vezes: P(1, 8), maior: P(1, 9),
  um: P(2, 1), so: P(2, 2), grito2: P(2, 4), normal: P(2, 5), numa: P(2, 6), rua: P(2, 7),
  dois: P(3, 1), quem: P(3, 2), esta3: P(3, 3), perto: P(3, 4), tapa: P(3, 5), ouvido: P(3, 7),
  alarme: P(4, 2), carro4: P(4, 4), colado: P(4, 5), cara: P(4, 7),
  tres: P(5, 1), vidro5: P(5, 3), janelas: P(5, 5), treme: P(5, 6),
  ja: P(6, 1), doi: P(6, 2), ninguem: P(6, 4), ainda: P(6, 5), caiu: P(6, 6),
  quatro: P(7, 1), vidro7: P(7, 3), estoura: P(7, 4),
  timpano: P(8, 2), quem8: P(8, 4), ouviu: P(8, 5), estoura8: P(8, 6), junto: P(8, 7),
  cinco: P(9, 1), som9: P(9, 3), para: P(9, 4), ser: P(9, 6), som9b: P(9, 7), vira9: P(9, 9), empurrao: P(9, 10),
  sai: P(10, 1), chao: P(10, 3), parede: P(10, 4), racha: P(10, 5),
  pulmao: P(11, 1), quem11: P(11, 3), na11: P(11, 5), rua11: P(11, 6), se11: P(11, 7), rompe: P(11, 8),
  ai: P(12, 1), voce12: P(12, 2), abre: P(12, 3), boca: P(12, 5), sexto12: P(12, 7),
  e13: P(13, 1), ar13: P(13, 3), sendo: P(13, 4), apertado: P(13, 5), solto: P(13, 7),
  nao14: P(14, 1), limite: P(14, 3), soltar: P(14, 4), vira14: P(14, 5), vacuo: P(14, 6),
  no15: P(15, 0), sexto15: P(15, 1), grito15: P(15, 2), o15: P(15, 3), ar15: P(15, 4), acaba: P(15, 5),
  qual: P(16, 1), desses: P(16, 2), gritos: P(16, 3), voce16: P(16, 4), estaria: P(16, 5),
};
const s2 = (t: number) => Math.max(0, t - 2 / FPS);
/** sub-cortes dentro de um plano (cada um entra 2 quadros antes da palavra) */
export const SUB = {
  perfil: s2(M.proximo), cem: s2(M.cem),          // L1: a boca de perfil; volta de frente com o grito 100× maior
  cao: s2(M.grito2),                              // L2: o cachorro
  tapa: s2(M.tapa),                               // L3: quem tapa o ouvido, de perto
  cara: s2(M.colado),                             // L4: o último close: colado na cara
  janela5: s2(M.janelas),                         // L5: as janelas de perto
  alto6: s2(M.ninguem),                           // L6: de cima, todos de joelhos, inteiros
  janela7: s2(M.vidro7),                          // L7: as janelas de perto, antes de estourar
  lado9: s2(M.para), frente9: s2(M.empurrao),     // L9: a parede de som de lado; depois vindo de frente
  parede10: s2(M.parede),                         // L10: a parede que racha
  perto13: s2(M.apertado),                        // L13: uma faixa apertada de perto
  solta14: s2(M.soltar),                          // L14: a metade que solta
  lado15: s2(M.ar15),                             // L15: a parede e o buraco, rente ao chão
};

export const GANCHO = { texto: "CADA GRITO, 100 VEZES MAIOR", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "GRITO 1 · 100", de: PLANOS.p02, ate: PLANOS.p03 },
  { texto: "GRITO 2 · 120", de: PLANOS.p03, ate: PLANOS.p04 },
  { texto: "GRITO 3 · 140", de: PLANOS.p05, ate: PLANOS.p06 },
  { texto: "GRITO 4 · 160", de: PLANOS.p07, ate: PLANOS.p08 },
  { texto: "GRITO 5 · 180", de: PLANOS.p09, ate: PLANOS.p10 },
  { texto: "GRITO 6 · 200", de: PLANOS.p12, ate: PLANOS.p13 },
];
/** trilha: um degrau a cada grito; cai à metade (abafada) pouco antes da revelação; volta cheia no payoff; termina no nível do começo */
export const TRILHA = { degraus: [T(2), T(3), T(5), T(7), T(9), T(12)], cai: T(15) - 1.2, revela: T(15), loop: PLANOS.p16 };

/** SFX: SÓ arquivos gravados de estudio/sfx (nunca sintetizados). `som` = nome do arquivo sem .wav; `ini` = de onde cortar o arquivo (s) */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WHOOSH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const LARGO: IdPlano[] = ["p02", "p09", "p12", "p15"]; // zoom-out / corte largo: whoosh-tunnel
const BAIXO: IdPlano[] = ["p13", "p14"]; // respiro pré-payoff: transições quase mudas
const sub = (t: number, i: number, nota: string, vol = 0.13): Sfx => ({ t: t - 0.08, som: WHOOSH[i % WHOOSH.length], vol, nota: `sub-corte: ${nota}` });
/** alarme do carro: a biblioteca não tem alarme gravado; são 8 fatias curtas do arquivo riser-synth (gravado), alternando um trecho agudo e um médio */
const ALARME: Sfx[] = Array.from({ length: 8 }, (_, i) => ({ t: P(4, 2) + i * 0.235, som: "riser-synth", vol: 0.2, nota: `alarme do carro ${i + 1} (fatia de 0,13 s do arquivo riser-synth, trecho ${i % 2 ? "médio" : "agudo"})`, dur: 0.13, ini: i % 2 ? 4.62 : 6.02 }));
export const SFX: Sfx[] = [
  { t: 0, som: "whoosh-air", vol: 0.3, nota: "frame 0: a onda saindo da boca" }, { t: 0.02, som: "impact-heartbeat", vol: 0.3, nota: "pulso do grito (começo)", dur: 0.8 },
  ...ORDEM.slice(1).map((id, i) => ({ t: PLANOS[id] - 0.1, som: LARGO.includes(id) ? "whoosh-tunnel" : WHOOSH[i % WHOOSH.length], vol: BAIXO.includes(id) ? 0.07 : id === "p15" ? 0.09 : 0.2, nota: `transição para ${id} (começa 3 quadros antes do corte)` })),
  { t: M.grita, som: "whoosh-fast", vol: 0.2, nota: "grita: a onda bate na câmera" },
  sub(SUB.perfil, 4, "a boca de perfil"), sub(SUB.cem, 2, "de frente, cem vezes maior"),
  { t: M.cem, som: "riser-short", vol: 0.24, nota: "cem vezes: a onda cresce", dur: 0.9 }, { t: M.maior, som: "impact-movie", vol: 0.36, nota: "maior: a onda grossa passa pela câmera", dur: 0.9 },
  { t: M.um, som: "whoosh-windy", vol: 0.2, nota: "grito 1: a onda sai pela rua" },
  { t: P(2, 0) + 0.1, som: "footstep-grass", vol: 0.14, nota: "pedestre atravessando 1" }, { t: P(2, 0) + 0.52, som: "footstep-grass-heavy", vol: 0.12, nota: "pedestre atravessando 2" }, { t: P(2, 0) + 0.87, som: "footstep-grass", vol: 0.13, nota: "pedestre atravessando 3" },
  sub(SUB.cao, 0, "o cachorro"), { t: M.normal, som: "camera-click", vol: 0.16, nota: "o cachorro vira a cabeça" },
  { t: M.dois, som: "impact-heartbeat", vol: 0.38, nota: "grito 2: a onda sai mais forte", dur: 0.9 }, { t: M.dois, som: "whoosh-arrow", vol: 0.2, nota: "grito 2: a frente da onda" },
  { t: M.quem + 0.05, som: "footstep-grass-heavy", vol: 0.16, nota: "o primeiro pedestre recua" }, { t: M.perto + 0.08, som: "footstep-grass", vol: 0.15, nota: "o segundo pedestre recua" },
  sub(SUB.tapa, 1, "quem tapa o ouvido"), { t: M.tapa, som: "heartbeat-single", vol: 0.3, nota: "as mãos tapam o ouvido" },
  ...ALARME,
  sub(SUB.cara, 3, "colado na cara"), { t: M.cara, som: "impact-heartbeat", vol: 0.4, nota: "na cara: o close fecha na boca", dur: 0.8 },
  { t: M.tres, som: "impact-movie", vol: 0.4, nota: "grito 3: a onda sai", dur: 1.0 }, { t: M.tres, som: "whoosh-windy", vol: 0.2, nota: "grito 3: a frente da onda" },
  { t: M.vidro5, som: "glass-hit", vol: 0.2, nota: "o vidro começa a tremer", dur: 0.4 }, { t: M.vidro5 + 0.27, som: "glass-hit", vol: 0.15, nota: "vidro tremendo 2", dur: 0.3 },
  sub(SUB.janela5, 5, "as janelas de perto"), { t: M.janelas + 0.12, som: "glass-hit", vol: 0.18, nota: "vidro tremendo 3", dur: 0.3 },
  { t: M.treme, som: "glass-hit", vol: 0.3, nota: "treme: o vidro bate no caixilho", dur: 0.5 }, { t: M.treme + 0.17, som: "glass-hit", vol: 0.2, nota: "treme 2", dur: 0.3 }, { t: M.treme + 0.29, som: "glass-hit", vol: 0.16, nota: "treme 3", dur: 0.3 },
  { t: M.doi, som: "footstep-grass-heavy", vol: 0.3, nota: "o primeiro cai de joelhos" }, { t: M.doi + 0.23, som: "footstep-grass", vol: 0.24, nota: "o segundo cai de joelhos" }, { t: M.doi + 0.52, som: "footstep-grass-heavy", vol: 0.26, nota: "o terceiro cai de joelhos" },
  { t: M.doi, som: "heartbeat-fast", vol: 0.22, nota: "aqui já dói", dur: 1.5 },
  sub(SUB.alto6, 2, "de cima, todos inteiros"), { t: M.caiu, som: "heartbeat-single", vol: 0.3, nota: "ninguém caiu ainda" },
  { t: M.quatro, som: "impact-movie", vol: 0.5, nota: "grito 4: a onda sai", dur: 1.0 }, { t: M.quatro, som: "whoosh-arrow", vol: 0.22, nota: "grito 4: a frente da onda" },
  sub(SUB.janela7, 4, "as janelas de perto"), { t: M.vidro7 + 0.1, som: "glass-hit", vol: 0.2, nota: "o vidro treme antes de estourar", dur: 0.3 },
  { t: M.estoura, som: "glass-break", vol: 0.66, nota: "o vidro estoura" }, { t: M.estoura, som: "explosion-short", vol: 0.34, nota: "o estouro das janelas", dur: 0.9 },
  { t: M.estoura + 0.31, som: "glass-hit", vol: 0.2, nota: "cacos no chão 1", dur: 0.3 }, { t: M.estoura + 0.47, som: "glass-hit", vol: 0.16, nota: "cacos no chão 2", dur: 0.3 },
  { t: M.timpano, som: "heartbeat-single", vol: 0.36, nota: "a membrana do tímpano estufa" }, { t: M.ouviu, som: "whoosh-arrow", vol: 0.16, nota: "a onda entra pelo canal do ouvido" },
  { t: M.estoura8, som: "impact-heartbeat", vol: 0.5, nota: "a membrana rompe", dur: 0.8 }, { t: M.estoura8, som: "camera-click", vol: 0.3, nota: "o estalo do rompimento" }, { t: M.junto, som: "shimmer-touch", vol: 0.26, nota: "o zumbido depois do estouro" },
  { t: M.cinco, som: "impact-epic", vol: 0.62, nota: "grito 5: o som vira parede", dur: 1.6 }, { t: M.cinco, som: "rumble-rocket", vol: 0.3, nota: "a parede de som avança", dur: 3.2 },
  sub(SUB.lado9, 0, "a parede de som de lado", 0.16), { t: M.som9b, som: "whoosh-windy", vol: 0.24, nota: "a parede arrasta o que está na rua" },
  sub(SUB.frente9, 3, "a parede vindo de frente", 0.16), { t: M.empurrao, som: "impact-movie", vol: 0.56, nota: "empurrão: a parede bate", dur: 1.0 },
  { t: M.sai, som: "explosion-distant", vol: 0.4, nota: "o carro sai do chão", dur: 1.2 }, { t: M.sai, som: "whoosh-swoosh", vol: 0.22, nota: "o carro sobe" }, { t: M.chao + 0.3, som: "explosion-short", vol: 0.3, nota: "o carro bate de volta", dur: 0.7 },
  sub(SUB.parede10, 5, "a parede do prédio", 0.16), { t: M.racha, som: "explosion-short", vol: 0.46, nota: "a parede racha", dur: 0.9 }, { t: M.racha + 0.12, som: "footsteps-stones", vol: 0.24, nota: "reboco caindo", dur: 0.9 },
  { t: M.pulmao, som: "whoosh-air", vol: 0.26, nota: "a onda atravessa a silhueta" }, { t: M.pulmao, som: "heartbeat-fast", vol: 0.3, nota: "o coração de quem está na rua", dur: 1.75 },
  { t: M.rompe, som: "footstep-grass-heavy", vol: 0.46, nota: "a silhueta cai de lado" }, { t: M.rompe + 0.02, som: "heartbeat-single", vol: 0.26, nota: "o último pulso" },
  { t: M.ai, som: "footsteps-stones", vol: 0.16, nota: "entulho assentando na rua destruída", dur: 1.2 }, { t: M.abre, som: "riser-synth", vol: 0.22, nota: "abre a boca: o ar entra", dur: 0.85 }, { t: M.sexto12, som: "impact-heartbeat", vol: 0.42, nota: "pro sexto", dur: 0.8 },
  { t: M.ar13, som: "shimmer-whoosh", vol: 0.16, nota: "o ar: faixas apertadas correndo" }, sub(SUB.perto13, 1, "uma faixa apertada de perto", 0.07), { t: M.apertado, som: "heartbeat-single", vol: 0.2, nota: "apertado" }, { t: M.solto, som: "whoosh-air", vol: 0.12, nota: "solto" },
  { t: M.limite, som: "rumble-bass", vol: 0.2, nota: "apertar não tem limite", dur: 1.0 }, sub(SUB.solta14, 4, "a metade que solta", 0.06), { t: M.vacuo, som: "whoosh-air", vol: 0.1, nota: "soltar vira vácuo: o ar some" },
  { t: M.no15, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o sexto grito (o hit mais alto)" }, { t: M.no15 + 0.03, som: "explosion-short", vol: 0.4, nota: "a onda se parte: parede de pressão", dur: 1.0 },
  sub(SUB.lado15, 2, "a parede e o buraco, rente ao chão", 0.14), { t: M.acaba, som: "explosion-distant", vol: 0.36, nota: "o ar acaba: sobra o buraco de vácuo", dur: 1.3 },
  { t: T(16), som: "whoosh-air", vol: 0.3, nota: "a onda saindo da boca (loop)" }, { t: T(16) + 0.02, som: "impact-heartbeat", vol: 0.3, nota: "pulso do grito (loop)", dur: 0.8 },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.grita, "zoom-punch", "a onda bate"), E(SUB.perfil, "corte", "perfil"), E(M.grito1, "estado", "casca maior"), E(SUB.cem, "corte", "de frente"), E(M.cem, "zoom-punch", "cem vezes"), E(M.maior, "estado", "a onda grossa passa"),
  E(M.um, "entra", "a onda sai"), E(M.so, "numero", "GRITO 1"), E(SUB.cao, "corte", "cachorro"), E(M.normal, "estado", "vira a cabeça"), E(M.rua, "estado", "a onda some na rua"),
  E(M.dois, "entra", "onda 2"), E(M.quem, "estado", "o primeiro tapa"), E(M.perto, "estado", "o segundo tapa"), E(SUB.tapa, "corte", "de perto"), E(M.tapa, "zoom-punch", "mãos no ouvido"), E(M.ouvido, "estado", "encolhe"),
  E(M.alarme, "estado", "faróis piscam"), E(M.carro4, "estado", "pisca"), E(SUB.cara, "corte", "colado"), E(M.cara, "zoom-punch", "na cara"),
  E(M.tres, "entra", "onda 3"), E(M.vidro5, "estado", "o vidro treme"), E(SUB.janela5, "corte", "janelas"), E(M.janelas + 0.4, "estado", "a frente cruza a fachada"), E(M.treme, "zoom-punch", "treme"),
  E(M.ja, "estado", "encolhem"), E(M.doi, "estado", "caem de joelhos"), E(SUB.alto6, "corte", "de cima"), E(M.ainda, "estado", "anéis no chão"), E(M.caiu, "zoom-punch", "inteiros"),
  E(M.quatro, "entra", "onda 4"), E(SUB.janela7, "corte", "janelas"), E(M.estoura, "zoom-punch", "estoura"), E(M.estoura + 0.4, "estado", "cacos"),
  E(M.timpano, "estado", "a membrana estufa"), E(M.quem8, "estado", "as frentes chegam"), E(M.ouviu, "estado", "estufa mais"), E(M.estoura8, "zoom-punch", "rompe"), E(M.junto, "estado", "a onda passa"),
  E(M.cinco, "entra", "a parede de som"), E(M.som9, "estado", "engrossa"), E(SUB.lado9, "corte", "de lado"), E(M.ser, "estado", "arrasta"), E(M.som9b, "estado", "placa dobra"), E(M.vira9, "estado", "poste dobra"), E(SUB.frente9, "corte", "de frente"), E(M.empurrao + 0.3, "zoom-punch", "bate"),
  E(M.sai, "zoom-punch", "o carro sobe"), E(M.chao, "estado", "gira no ar"), E(SUB.parede10, "corte", "parede"), E(M.racha, "zoom-punch", "racha"), E(M.racha + 0.3, "estado", "reboco cai"),
  E(M.pulmao, "estado", "a onda atravessa"), E(M.quem11, "estado", "o pulmão apaga"), E(M.na11, "estado", "cambaleia"), E(M.rua11, "estado", "tomba"), E(M.rompe, "zoom-punch", "cai de lado"),
  E(M.ai, "estado", "placa cai"), E(M.voce12, "estado", "poeira"), E(M.abre, "estado", "abre a boca"), E(M.boca, "estado", "aproxima"), E(M.sexto12, "zoom-punch", "pro sexto"),
  E(M.e13, "estado", "as faixas correm"), E(M.ar13, "estado", "apertado e solto"), E(SUB.perto13, "corte", "de perto"), E(M.apertado, "zoom-punch", "apertado"), E(M.solto, "estado", "solto"),
  E(M.nao14, "estado", "aperta mais"), E(M.limite, "zoom-punch", "sem limite"), E(SUB.solta14, "corte", "a metade solta"), E(M.vira14, "estado", "esvazia"), E(M.vacuo, "estado", "vácuo"),
  E(M.no15, "zoom-punch", "o sexto grito"), E(M.sexto15, "estado", "a onda se parte"), E(M.grito15, "estado", "o buraco abre"), E(SUB.lado15, "corte", "rente ao chão"), E(M.acaba, "zoom-punch", "o ar acaba"),
  E(M.qual, "estado", "a boca de volta"), E(M.desses, "estado", "onda partida"), E(M.gritos, "zoom-punch", "pulsa"), E(M.voce16, "estado", "volta ao começo"), E(M.estaria, "estado", "quadro do frame 0"),
];
