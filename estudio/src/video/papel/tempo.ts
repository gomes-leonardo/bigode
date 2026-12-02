// Tempos do Short "papel" ("E se você dobrasse um papel 103 VEZES?"): TUDO sai de public/papel/voice.json (narração
// da Yasmin) pelo kit (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; o auge cai no t0 da palavra-chave. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: a folha / pilha de papel no centro exato. Cor reservada: marfim claro = papel.
import vozJson from "../../../public/papel/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1332; // 44,400 s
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
  uma1: P(1, 1), folha1: P(1, 2), papel1: P(1, 4), ao: P(1, 5), meio: P(1, 6),
  ela: P(2, 1), tem2: P(2, 2), dobro: P(2, 4), da2: P(2, 5), espessura: P(2, 6),
  dobre3: P(3, 0), novo1: P(3, 2), e3: P(3, 3), novo2: P(3, 5),
  sete: P(4, 0), dobras4: P(4, 1), ja: P(4, 3), altura4: P(4, 6), caderno: P(4, 9),
  dez: P(5, 0), dobras5: P(5, 1), altura5: P(5, 3), tijolo: P(5, 6),
  vinte: P(6, 0), dobras6: P(6, 1), predio: P(6, 3), trinta6: P(6, 5), andares: P(6, 6),
  papel7: P(7, 1), nao7: P(7, 2), cresceu1: P(7, 3), quem: P(7, 4), cresceu2: P(7, 5), foi: P(7, 6), conta: P(7, 8),
  trinta8: P(8, 0), dobras8: P(8, 1), passam: P(8, 2), ceu: P(8, 4), onde: P(8, 5), avioes: P(8, 7), voam: P(8, 8),
  dobra9: P(9, 1), quarenta: P(9, 2), dois: P(9, 4), papel9: P(9, 6), sai: P(9, 7), terra: P(9, 9),
  encosta: P(10, 1), lua: P(10, 3),
  cinquenta: P(11, 0), uma11: P(11, 2), passa11: P(11, 3), sol: P(11, 5),
  oitenta: P(12, 0), tres12: P(12, 2), atravessa: P(12, 3), galaxia: P(12, 5), inteira: P(12, 6),
  cento: P(13, 1), tres13: P(13, 3), chega: P(13, 4), borda: P(13, 6), tudo13: P(13, 8),
  tudo14: P(14, 0), da14: P(14, 2), enxergar: P(14, 4), ponta1: P(14, 6), ponta2: P(14, 8),
  mas: P(15, 0), vida: P(15, 2), real: P(15, 3), papel15: P(15, 5), trava: P(15, 6), setima: P(15, 8),
  voce: P(16, 1), consegue: P(16, 2), fazer: P(16, 3), com: P(16, 4), folha16: P(16, 6),
};
/** sub-cortes dentro de um plano (também saem de palavras) */
export const SUB = { sombra: M.ao, quatro: M.espessura, contagem: M.altura4, tela2: M.quem };

export const GANCHO = { texto: "DOBRE 103 VEZES", ate: PLANOS.p02 };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "7 DOBRAS", de: T(4), ate: PLANOS.p05 },
  { texto: "10 DOBRAS", de: T(5), ate: PLANOS.p06 },
  { texto: "20 DOBRAS", de: T(6), ate: PLANOS.p07 },
  { texto: "30 DOBRAS", de: T(8), ate: PLANOS.p09 },
  { texto: "42 DOBRAS", de: M.quarenta, ate: PLANOS.p10 },
  { texto: "51 DOBRAS", de: T(11), ate: PLANOS.p12 },
  { texto: "83 DOBRAS", de: T(12), ate: PLANOS.p13 },
  { texto: "103 DOBRAS", de: M.cento, ate: PLANOS.p14 },
  { texto: "RECORDE: 12 DOBRAS", de: M.setima, ate: PLANOS.p16 },
];
/** trilha: grave contínuo que sobe a cada degrau de dobras; some 0,3 s antes da revelação; silêncio na linha 16 */
export const TRILHA = { degraus: [T(4), T(5), T(6), T(8), T(9), T(11), T(12), T(13)], espaco: T(9), some: T(15) - 0.3, silencio: PLANOS.p16 };

/** SFX: SÓ arquivos gravados de estudio/sfx (nunca sintetizados). `som` = nome do arquivo sem .wav. A biblioteca não
 *  tem som de papel: vinco/assentar = footstep-grass (farfalhar), papel grosso = footstep-grass-heavy, fibra rasgando
 *  = recortes de footsteps-snow / footsteps-stones. */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number };
const WHOOSH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const LARGO: IdPlano[] = ["p06", "p09", "p12", "p13"]; // zoom-out / corte largo: whoosh-tunnel
const cliques = (de: number, ate: number, n: number, vol: number, nota: string): Sfx[] => Array.from({ length: n }, (_, i) => ({ t: de + ((ate - de) * i) / (n - 1), som: "camera-click", vol, nota: `${nota} ${i + 1}` }));
export const SFX: Sfx[] = [
  { t: 0, som: "footstep-grass", vol: 0.7, nota: "vinco de papel no frame 0" },
  ...ORDEM.slice(1).map((id, i) => ({ t: PLANOS[id] - 0.1, som: LARGO.includes(id) ? "whoosh-tunnel" : WHOOSH[i % WHOOSH.length], vol: id === "p15" ? 0.1 : id === "p16" ? 0.14 : 0.2, nota: `transição para ${id} (começa 3 quadros antes do corte)` })),
  { t: SUB.sombra - 0.08, som: "whoosh-swoosh", vol: 0.14, nota: "sub-corte: a sombra do vinco" }, { t: SUB.quatro - 0.08, som: "whoosh-fast", vol: 0.14, nota: "sub-corte: quatro camadas" },
  { t: SUB.contagem - 0.08, som: "whoosh-air", vol: 0.14, nota: "sub-corte: a pilha ao lado do caderno" }, { t: SUB.tela2 - 0.08, som: "whoosh-arrow", vol: 0.16, nota: "sub-corte: tela dividida" },
  { t: M.papel1, som: "footsteps-snow", vol: 0.3, nota: "as fibras do vinco esticando", dur: 0.5 }, { t: M.meio, som: "footstep-grass-heavy", vol: 0.5, nota: "a dobra fecha" },
  { t: M.dobro, som: "footstep-grass", vol: 0.55, nota: "papel assentando: duas camadas" }, { t: SUB.quatro + 0.14, som: "footstep-grass-heavy", vol: 0.5, nota: "papel assentando: quatro camadas" },
  { t: M.novo1, som: "footstep-grass", vol: 0.55, nota: "vinco 1 (8 camadas)" }, { t: M.e3, som: "footstep-grass-heavy", vol: 0.5, nota: "vinco 2 (16 camadas)" }, { t: M.novo2, som: "footstep-grass", vol: 0.62, nota: "vinco 3 (32 camadas)" },
  ...cliques(T(4), M.ja, 7, 0.2, "contagem de camadas"),
  { t: M.caderno, som: "footstep-grass-heavy", vol: 0.5, nota: "papel grosso: a pilha ao lado do caderno" },
  { t: T(5), som: "footstep-grass-heavy", vol: 0.4, nota: "a pilha sobe (256)" }, { t: M.dobras5, som: "footstep-grass", vol: 0.42, nota: "a pilha sobe (512)" }, { t: M.altura5, som: "footstep-grass-heavy", vol: 0.46, nota: "a pilha sobe (1.024)" },
  { t: M.tijolo, som: "impact-heartbeat", vol: 0.6, nota: "o tijolo pousa", dur: 1.0 },
  { t: PLANOS.p06, som: "ambience-wind", vol: 0.34, nota: "vento no alto da torre", dur: 3.6 }, { t: M.predio, som: "impact-movie", vol: 0.36, nota: "o prédio de trinta andares" },
  { t: M.nao7, som: "footstep-grass", vol: 0.5, nota: "som de papel: a folha intacta" },
  ...cliques(M.cresceu2, M.conta, 9, 0.2, "a conta correndo"), { t: M.conta, som: "impact-movie", vol: 0.4, nota: "1.048.576 camadas" },
  { t: M.ceu, som: "whoosh-windy", vol: 0.24, nota: "a torre fura as nuvens" }, { t: M.avioes - 0.3, som: "ambience-space-engine", vol: 0.36, nota: "turbina distante do avião", dur: 1.5 },
  { t: PLANOS.p09, som: "rumble-rocket", vol: 0.3, nota: "atravessando a atmosfera", dur: 2.4 }, { t: M.quarenta, som: "shimmer-whoosh", vol: 0.34, nota: "VIRADA: a trilha vira espacial" },
  { t: M.encosta, som: "impact-heartbeat", vol: 0.66, nota: "impacto surdo: encosta na Lua", dur: 1.1 },
  { t: M.passa11, som: "rumble-bass", vol: 0.46, nota: "grave: passa do Sol", dur: 1.6 },
  { t: M.atravessa, som: "shimmer-whoosh", vol: 0.36, nota: "coro (brilho longo): atravessa a galáxia" }, { t: M.inteira, som: "shimmer-touch", vol: 0.26, nota: "a ponta de cima da galáxia" },
  { t: M.borda - 2.4, som: "riser-short", vol: 0.3, nota: "subida até a borda", dur: 2.4 }, { t: M.borda, som: "impact-epic", vol: 0.5, nota: "auge: a borda de tudo" },
  { t: M.ponta1, som: "shimmer-touch", vol: 0.24, nota: "uma ponta" }, { t: M.ponta2, som: "shimmer-touch", vol: 0.24, nota: "a outra ponta" },
  { t: M.mas, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o hit mais alto do vídeo" },
  { t: M.vida, som: "footsteps-snow", vol: 0.5, nota: "o papel grosso resistindo (fibras)", dur: 1.3 }, { t: M.trava, som: "footsteps-stones", vol: 0.5, nota: "as fibras rasgando", dur: 0.6 }, { t: M.setima, som: "footstep-grass-heavy", vol: 0.56, nota: "o papel volta sem fechar" },
  { t: T(16), som: "footstep-grass", vol: 0.7, nota: "o vinco do começo (loop)" },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)),
  E(M.uma1, "entra", "as mãos entram pelas laterais"), E(M.folha1, "estado", "a aba de trás sobe"), E(M.papel1, "estado", "as fibras do vinco esticam"), E(SUB.sombra, "corte", "sub-corte: a sombra do vinco na mesa"), E(M.meio, "zoom-punch", "a dobra fecha"),
  E(M.ela, "estado", "a aba vem descendo"), E(M.dobro, "zoom-punch", "duas camadas"), E(M.dobro + 0.1, "entra", "o dedo aperta"), E(SUB.quatro, "corte", "sub-corte: quatro camadas"), E(SUB.quatro + 0.14, "estado", "assenta em quatro"),
  E(M.dobre3, "estado", "a aba sobe"), E(M.novo1, "zoom-punch", "8 camadas"), E(M.novo1 + 0.3, "estado", "a aba de trás sobe"), E(M.e3, "zoom-punch", "16 camadas"), E(M.e3 + 0.15, "estado", "outra aba"), E(M.novo2, "zoom-punch", "32 camadas"),
  E(M.sete, "numero", "contagem de camadas"), E(M.dobras4, "numero", "16, 32, 64"), E(M.ja, "numero", "128 camadas"), E(SUB.contagem, "corte", "sub-corte: a pilha ao lado do caderno"), E(M.caderno, "zoom-punch", "mesma altura"),
  E(M.dez, "estado", "a pilha dobra de altura"), E(M.dobras5, "estado", "dobra de novo"), E(M.altura5, "estado", "e de novo"), E(M.tijolo - 0.3, "entra", "o tijolo cai"), E(M.tijolo, "zoom-punch", "o tijolo pousa"),
  E(M.vinte, "estado", "zoom out violento"), E(M.dobras6, "estado", "a torre inteira"), E(M.predio, "zoom-punch", "o prédio ao lado"), E(M.trinta6, "entra", "a nuvem baixa"), E(M.andares, "zoom-punch", "mesma altura"),
  E(M.papel7, "estado", "a folha intacta"), E(M.nao7, "zoom-punch", "push na folha"), E(SUB.tela2, "corte", "tela dividida"), E(M.cresceu2, "numero", "a conta corre"), E(M.foi, "numero", "milhares"), E(M.conta, "zoom-punch", "1.048.576"),
  E(M.trinta8, "estado", "a câmera sobe pela torre"), E(M.passam, "estado", "as nuvens ficam para baixo"), E(M.ceu, "zoom-punch", "o azul escuro no alto"), E(M.avioes - 0.25, "entra", "o avião"), E(M.voam, "estado", "o avião passa a torre"),
  E(M.dobra9, "estado", "as estrelas aparecem"), E(M.quarenta, "zoom-punch", "42 DOBRAS"), E(M.dois, "estado", "o fundo vira preto"), E(M.papel9, "estado", "a Terra encolhe"), E(M.sai, "zoom-punch", "a Terra desce"), E(M.terra, "estado", "a Terra sai do quadro"),
  E(M.encosta, "zoom-punch", "a ponta toca a Lua"), E(M.encosta + 0.1, "entra", "poeira"), E(M.lua, "estado", "a poeira assenta"),
  E(M.cinquenta, "estado", "a silhueta contra o Sol"), E(M.uma11, "estado", "zoom out"), E(M.passa11, "entra", "as órbitas"), E(M.sol, "zoom-punch", "o Sol vira um ponto"),
  E(M.oitenta, "estado", "a galáxia gira"), E(M.tres12, "estado", "a linha parada no centro"), E(M.atravessa, "estado", "a linha sobe"), E(M.galaxia, "estado", "passa o núcleo"), E(M.inteira, "zoom-punch", "de ponta a ponta"),
  E(M.cento, "estado", "zoom out final"), E(M.tres13, "estado", "a teia inteira"), E(M.chega, "estado", "a linha cresce"), E(M.borda, "zoom-punch", "toca a borda"), E(M.tudo13, "zoom-punch", "a esfera inteira"),
  E(M.tudo14, "estado", "a esfera gira"), E(M.enxergar, "zoom-punch", "push"), E(M.ponta1, "entra", "uma ponta"), E(M.ponta2, "entra", "a outra ponta"),
  E(M.mas, "zoom-punch", "corte seco para a mesa"), E(M.vida, "estado", "a pilha dobra à força"), E(M.papel15, "estado", "treme"), E(M.trava, "zoom-punch", "as fibras rasgam"), E(M.setima, "estado", "volta sem fechar"), E(M.setima + 0.02, "entra", "RECORDE: 12 DOBRAS"),
  E(M.voce, "estado", "o vinco do frame 0"), E(M.consegue, "estado", "o rasgo no meio"), E(M.fazer, "estado", "o pedacinho solto"), E(M.folha16, "estado", "a câmera chega ao quadro do começo"),
];
