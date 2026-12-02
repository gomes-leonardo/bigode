// Tempos do Short "jupiter" ("E se a Terra tivesse o tamanho de JÚPITER?"): TUDO sai de public/jupiter/voice.json
// (narração da Yasmin) pelo kit (src/kit/lib/voz.ts). 17 planos, um por fala: o plano da linha N entra 2 quadros antes
// do t0 da linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: a Terra no centro. Cor reservada: azul-ciano vivo = só a Terra.
import vozJson from "../../../public/jupiter/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1446; // 48,200 s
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
  terra1: P(1, 1), comeca: P(1, 2), crescer: P(1, 4),
  horizonte: P(2, 2), vai: P(2, 3), afastando: P(2, 5),
  ela3: P(3, 1), duas: P(3, 3), vezes3: P(3, 4), larga3: P(3, 6),
  vezes4: P(4, 1), os4: P(4, 2), continentes: P(4, 3), esticam: P(4, 4),
  vezes5: P(5, 1), larga5: P(5, 3), hoje: P(5, 5),
  agora6: P(6, 1), tem6: P(6, 3), tamanho: P(6, 5), jupiter6: P(6, 7),
  mil: P(7, 1), trezentas: P(7, 3), terras: P(7, 4), dentro: P(7, 6),
  pedra: P(8, 2), embaixo8: P(8, 3), cada: P(8, 5), passo: P(8, 6),
  quanto: P(9, 1), planeta: P(9, 3), embaixo9: P(9, 4), mais9: P(9, 5), puxa9: P(9, 7), voce9: P(9, 8),
  chao: P(10, 2), puxa10: P(10, 3), onze10: P(10, 4), vezes10: P(10, 5), forte: P(10, 7),
  quilos: P(11, 1), viram: P(11, 2), setecentos: P(11, 3), setenta: P(11, 5),
  nao12: P(12, 1), cai: P(12, 2), voce12: P(12, 3), desaba: P(12, 4),
  caca: P(13, 2), aguenta: P(13, 3), nove: P(13, 4), por: P(13, 5), poucos: P(13, 6), segundos: P(13, 7),
  sao: P(14, 1), onze14: P(14, 2), tempo: P(14, 4), todo: P(14, 5),
  ar: P(15, 1), achata: P(15, 3), mar: P(15, 6), vira: P(15, 7), poca: P(15, 8), rasa: P(15, 9),
  mas: P(16, 0), jupiter16: P(16, 2), verdade: P(16, 4), puxa16: P(16, 5), so: P(16, 6), duas16: P(16, 7), meia: P(16, 10),
  dos: P(17, 1), dois: P(17, 2), voce17: P(17, 3), escolher: P(17, 5),
};

export const GANCHO = { texto: "A TERRA ESTÁ CRESCENDO", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "2×", de: M.duas, ate: PLANOS.p04 },
  { texto: "5×", de: T(4), ate: PLANOS.p05 },
  { texto: "10×", de: T(5), ate: PLANOS.p06 },
  { texto: "TAMANHO DE JÚPITER", de: M.tamanho, ate: PLANOS.p07 },
  { texto: "1.300 TERRAS", de: M.terras, ate: PLANOS.p08 },
  { texto: "11× MAIS FORTE", de: M.onze10, ate: PLANOS.p11 },
  { texto: "LIMITE: 9", de: M.nove, ate: PLANOS.p14 },
  { texto: "11, SEM PARAR", de: M.onze14, ate: PLANOS.p15 },
  { texto: "JÚPITER: 2,5×", de: M.puxa16, ate: PLANOS.p17 },
];
/** texto de tela com seta desenhada (a fonte não tem o glifo →): 70 kg → 770 kg */
export const TEXTO_PESO = { de: M.setecentos, ate: PLANOS.p12 };
/** trilha: grave contínuo que sobe a cada degrau de tamanho; cai à metade antes da revelação; segue até o último quadro */
export const TRILHA = { degraus: [M.duas, T(4), T(5), T(6), T(10)], superficie: [[PLANOS.p02, PLANOS.p03], [PLANOS.p10, PLANOS.p13], [PLANOS.p15, PLANOS.p16]], revela: T(16), loop: PLANOS.p17 };

/** SFX: SÓ arquivos gravados de estudio/sfx (nunca sintetizados). `som` = nome do arquivo sem .wav */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number };
const WHOOSH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const LARGO: IdPlano[] = ["p03", "p05", "p13", "p16"]; // zoom-out / corte largo: whoosh-tunnel
const cliques = (de: number, ate: number, n: number, vol: number, nota: string): Sfx[] => Array.from({ length: n }, (_, i) => ({ t: de + ((ate - de) * i) / (n - 1), som: "camera-click", vol, nota: `${nota} ${i + 1}` }));
export const SFX: Sfx[] = [
  { t: 0, som: "impact-movie", vol: 0.7, nota: "hit grave do frame 0: a Terra crescendo" }, { t: 0.02, som: "rumble-bass", vol: 0.4, nota: "a Terra incha", dur: 1.6 },
  ...ORDEM.slice(1).map((id, i) => ({ t: PLANOS[id] - 0.1, som: LARGO.includes(id) ? "whoosh-tunnel" : WHOOSH[i % WHOOSH.length], vol: id === "p16" ? 0.1 : 0.2, nota: `transição para ${id} (começa 3 quadros antes do corte)` })),
  { t: M.horizonte, som: "whoosh-windy", vol: 0.22, nota: "o horizonte recua" },
  { t: M.duas, som: "impact-heartbeat", vol: 0.5, nota: "dobra de largura (2×)", dur: 1.0 }, { t: M.ela3, som: "shimmer-touch", vol: 0.2, nota: "a Terra original fica ao lado" },
  { t: T(4), som: "impact-heartbeat", vol: 0.5, nota: "5×", dur: 1.0 }, { t: M.continentes, som: "rumble-rocket", vol: 0.26, nota: "os continentes esticam", dur: 1.3 }, { t: M.esticam, som: "glass-hit", vol: 0.28, nota: "os litorais abrem", dur: 0.6 },
  { t: T(5), som: "impact-heartbeat", vol: 0.54, nota: "10×", dur: 1.0 }, { t: M.hoje, som: "camera-click", vol: 0.4, nota: "a Terra de hoje vira um ponto" },
  { t: T(6), som: "impact-epic", vol: 0.46, nota: "11×" }, { t: M.agora6, som: "whoosh-swoosh", vol: 0.3, nota: "Júpiter entra pela direita" }, { t: M.jupiter6, som: "impact-movie", vol: 0.44, nota: "lado a lado, mesmo tamanho" },
  ...cliques(M.mil, M.terras, 10, 0.2, "Terras entrando na esfera"), { t: M.terras, som: "impact-movie", vol: 0.4, nota: "1.300 Terras" },
  { t: M.pedra, som: "glass-hit", vol: 0.4, nota: "o corte: pedra por dentro", dur: 0.7 }, { t: M.passo, som: "heartbeat-single", vol: 0.4, nota: "sólida até o centro" },
  { t: M.planeta, som: "whoosh-arrow", vol: 0.24, nota: "setas de atração" }, { t: M.mais9, som: "rumble-bass", vol: 0.4, nota: "a esfera engorda e puxa mais", dur: 1.4 }, { t: M.puxa9, som: "whoosh-arrow", vol: 0.3, nota: "as setas crescem" },
  { t: M.chao, som: "shimmer-whoosh", vol: 0.34, nota: "VIRADA: o chão acende" }, { t: M.onze10, som: "impact-heartbeat", vol: 0.6, nota: "a silhueta afunda de joelhos", dur: 1.1 },
  ...cliques(M.viram, M.setecentos + 0.6, 9, 0.2, "a balança corre"), { t: M.setenta, som: "glass-hit", vol: 0.36, nota: "770 kg", dur: 0.6 },
  { t: M.cai, som: "heartbeat-single", vol: 0.4, nota: "os braços cedem" }, { t: M.desaba, som: "explosion-short", vol: 0.4, nota: "desaba no chão", dur: 1.2 }, { t: M.desaba, som: "impact-heartbeat", vol: 0.6, nota: "o corpo colado no chão", dur: 1.0 },
  { t: PLANOS.p13, som: "ambience-space-engine", vol: 0.4, nota: "cabine do caça (motor)", dur: 6.2 }, { t: M.aguenta - 0.4, som: "riser-short", vol: 0.28, nota: "a agulha sobe", dur: 0.9 }, { t: M.nove, som: "camera-click", vol: 0.56, nota: "trava em 9" },
  { t: M.poucos, som: "heartbeat-fast", vol: 0.36, nota: "o piloto no limite", dur: 1.2 },
  { t: M.onze14, som: "impact-epic", vol: 0.46, nota: "a agulha passa do 9 e chega no 11" }, { t: M.tempo, som: "heartbeat-fast", vol: 0.36, nota: "sem parar", dur: 1.0 },
  { t: M.achata, som: "whoosh-air", vol: 0.3, nota: "o ar se achata" }, { t: M.poca, som: "shimmer-touch", vol: 0.26, nota: "o mar vira poça parada" },
  { t: M.mas, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o hit mais alto do vídeo" }, { t: M.puxa16, som: "whoosh-arrow", vol: 0.24, nota: "setas pequenas em Júpiter" }, { t: M.meia, som: "camera-click", vol: 0.44, nota: "2,5×" },
  { t: T(17), som: "impact-movie", vol: 0.46, nota: "o grave do começo (loop)" },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.terra1, "estado", "a superfície corre"), E(M.comeca, "estado", "os continentes esticam"), E(M.crescer, "zoom-punch", "a Terra incha"),
  E(M.horizonte, "estado", "o horizonte recua"), E(M.vai, "entra", "ilhas surgem atrás do horizonte"), E(M.afastando, "estado", "o horizonte achata"),
  E(M.ela3, "entra", "a Terra original ao lado"), E(M.duas, "zoom-punch", "2×"), E(M.vezes3, "estado", "a superfície corre"), E(M.larga3, "estado", "o contorno da original pisca"),
  E(M.vezes4, "zoom-punch", "5×"), E(M.os4, "estado", "aproxima"), E(M.continentes, "estado", "os continentes alongam"), E(M.esticam, "entra", "os litorais abrem"),
  E(M.vezes5, "zoom-punch", "10×"), E(M.larga5, "estado", "zoom out"), E(M.hoje, "estado", "a original vira um ponto"),
  E(M.agora6, "entra", "Júpiter entra pela direita"), E(M.tem6, "estado", "encosta ao lado"), E(M.tamanho, "zoom-punch", "TAMANHO DE JÚPITER"), E(M.jupiter6, "estado", "os dois giram"),
  E(M.mil, "numero", "o contador corre"), E(M.trezentas, "numero", "centenas"), E(M.terras, "zoom-punch", "1.300 TERRAS"), E(M.dentro, "estado", "a esfera cheia"),
  E(M.pedra, "zoom-punch", "o corte abre"), E(M.embaixo8, "estado", "as camadas de rocha"), E(M.cada, "estado", "gira o corte"), E(M.passo, "zoom-punch", "sólida até o centro"),
  E(M.quanto, "entra", "setas pequenas"), E(M.planeta, "estado", "a esfera engorda"), E(M.embaixo9, "estado", "as setas crescem"), E(M.mais9, "zoom-punch", "engorda de novo"), E(M.puxa9, "estado", "setas enormes"), E(M.voce9, "estado", "as setas pulsam"),
  E(M.chao, "estado", "o chão acende"), E(M.puxa10, "entra", "ondas no chão"), E(M.onze10, "zoom-punch", "afunda de joelhos"), E(M.vezes10, "estado", "as mãos no chão"), E(M.forte, "estado", "o chão pulsa"),
  E(M.quilos, "entra", "a balança"), E(M.viram, "numero", "o número corre"), E(M.setecentos, "numero", "770"), E(M.setenta, "zoom-punch", "a balança cede"),
  E(M.nao12, "estado", "os braços tremem"), E(M.cai, "estado", "os cotovelos cedem"), E(M.voce12, "estado", "puxada reta para baixo"), E(M.desaba, "zoom-punch", "colada no chão"),
  E(M.caca, "estado", "a cabine inclina"), E(M.aguenta, "numero", "a agulha sobe"), E(M.nove, "zoom-punch", "trava em 9"), E(M.por, "entra", "contagem curta"), E(M.poucos, "estado", "a agulha treme"), E(M.segundos, "estado", "a contagem acaba"),
  E(M.sao, "estado", "a agulha passa do 9"), E(M.onze14, "zoom-punch", "11"), E(M.tempo, "estado", "o aro pulsa"), E(M.todo, "estado", "não volta"),
  E(M.ar, "estado", "a atmosfera alta"), E(M.achata, "zoom-punch", "o ar vira uma faixa"), E(M.mar, "estado", "as ondas baixam"), E(M.poca, "estado", "poça"), E(M.rasa, "zoom-punch", "parada"),
  E(M.mas, "zoom-punch", "tela dividida"), E(M.jupiter16, "estado", "Júpiter aberto: só gás"), E(M.verdade, "estado", "as setas enormes da esquerda"), E(M.puxa16, "entra", "setas pequenas"), E(M.duas16, "numero", "2,5×"), E(M.meia, "zoom-punch", "os dois lado a lado"),
  E(M.dos, "estado", "a Terra do frame 0"), E(M.dois, "estado", "o ar achatado"), E(M.voce17, "estado", "o mar parado"), E(M.escolher, "estado", "chega ao quadro do começo"),
];
