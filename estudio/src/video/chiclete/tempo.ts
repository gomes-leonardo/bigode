// Tempos do Short "chiclete" ("O que acontece se você ENGOLIR chiclete?"): TUDO sai de public/chiclete/voice.json
// (narração do Luciano) pelo kit (src/kit/lib/voz.ts). 19 planos, um por fala: o plano da linha N entra 2 quadros antes
// do t0 da linha N; os sub-cortes são divisões iguais do plano (roteiro do Studio) e os auges caem no t0 de palavras.
// Nunca segundo chutado. SEM CTA em ponto nenhum. O último quadro emenda no frame 0.
import vozJson from "../../../public/chiclete/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1744; // 58,133 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);
const quadro = (s: number) => Math.round(s * FPS) / FPS;

export const NL = 19;
const ids = Array.from({ length: NL }, (_, i) => i + 1);
export type IdPlano = `p${string}`;
const pid = (n: number): IdPlano => `p${String(n).padStart(2, "0")}`;
export const PLANOS: Record<IdPlano, number> = Object.fromEntries(ids.map((i) => [pid(i), i === 1 ? 0 : quadro(c(T(i)))]));
export const ORDEM = Object.keys(PLANOS) as IdPlano[];
export const planoEm = (f: number): IdPlano => {
  let k: IdPlano = "p01";
  ORDEM.forEach((id) => { if (f >= fr(PLANOS[id])) k = id; });
  return k;
};
export const TL = DURACAO / FPS;
/** início (s) do plano da linha n (n = 20 → fim do vídeo) */
export const PL = (n: number) => (n > NL ? TL : PLANOS[pid(n)]);

// ---------- sub-cortes: divisões iguais de cada plano (quantidade pedida no roteiro) ----------
export const SUBN = [4, 4, 3, 4, 4, 5, 5, 3, 4, 4, 3, 4, 2, 3, 3, 5, 5, 4, 3];
/** início (s, no quadro) do sub-corte i (0 = o próprio corte da linha) da linha n */
export const S = (n: number, i: number) => (i <= 0 ? PL(n) : i >= SUBN[n - 1] ? PL(n + 1) : quadro(PL(n) + ((PL(n + 1) - PL(n)) * i) / SUBN[n - 1]));
export const SUB: Record<string, number> = Object.fromEntries(ids.flatMap((n) => Array.from({ length: SUBN[n - 1] - 1 }, (_, i) => [`s${String(n).padStart(2, "0")}${"bcdef"[i]}`, S(n, i + 1)])));

// ---------- momentos de ação (s): t0 de palavras ----------
export const M = {
  chiclete1: P(1, 3), veja: P(1, 4), termina: P(1, 7),
  tampinha: P(2, 1), fecha: P(2, 2), ar: P(2, 6), desce2: P(2, 9),
  empurra3: P(3, 1), musculos: P(3, 4), esofago: P(3, 6),
  desce4: P(4, 3), cabeca: P(4, 6), baixo: P(4, 8),
  cai: P(5, 2), estomago5: P(5, 4), acido5: P(5, 7), forte: P(5, 8),
  derrete: P(6, 2), comida6: P(6, 4), mas6: P(6, 5), nao6: P(6, 6), chiclete6: P(6, 9),
  base: P(7, 1), borracha: P(7, 5), sintetica: P(7, 6), estomago7: P(7, 9), nao7: P(7, 10), digere7: P(7, 11),
  sabor: P(8, 2), acucar: P(8, 5), soltam: P(8, 7),
  empurra9: P(9, 3), frente: P(9, 5), nao9: P(9, 9),
  intestino10: P(10, 1), passa: P(10, 3), comida10: P(10, 7),
  inteiro: P(11, 0), casca: P(11, 4), milho: P(11, 6),
  diz: P(12, 2), sete: P(12, 6), anos: P(12, 7),
  isso13: P(13, 0), mito: P(13, 2),
  poucos: P(14, 1), dias: P(14, 2), sai: P(14, 4), coco: P(14, 7),
  perigo: P(15, 2), raro: P(15, 5),
  criancas: P(16, 0), varios: P(16, 3), dia: P(16, 5), travaram: P(16, 7), intestino16: P(16, 9),
  juntaram: P(17, 3), bola: P(17, 5), um17: P(17, 6), so17: P(17, 7), isso17: P(17, 10),
  pro: P(18, 0), corpo18: P(18, 2), chiclete18: P(18, 4), passageiro: P(18, 8),
  proximo: P(19, 1), descendo: P(19, 4),
} as const;

/** L13: o carimbo MITO cai em "mito" — a música para junto */
export const CARIMBO = M.mito;
/** L16: um chiclete por dia (sub-corte b) e a pilha (sub-corte c) */
export const DIAS16 = Array.from({ length: 5 }, (_, i) => S(16, 1) + 0.05 + 0.15 * i);
export const PILHA16 = Array.from({ length: 5 }, (_, i) => S(16, 2) + 0.06 + 0.15 * i);
/** L17: os chicletes se fundem na bola ainda no sub-plano a (palavra "chicletes") */
export const FUNDE = P(17, 1);
/** L18: as quatro estações acendem no sub-corte b; a última (SAÍDA) cai em "chiclete" com o hit mais alto do vídeo */
export const ESTACOES = ["BOCA", "ESTÔMAGO", "INTESTINO", "SAÍDA"];
export const T_EST = ESTACOES.map((_, i) => quadro(S(18, 1) + 0.03 + ((M.chiclete18 - S(18, 1) - 0.03) * i) / 3));
export const HIT = T_EST[3];

export const GANCHO = { texto: "7 ANOS NA BARRIGA?", ate: S(1, 3), volta: S(19, 2) };
/** textos de tela (caixa escura na faixa do título) */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "ONDE TERMINA?", de: S(1, 3), ate: PL(2) },
  { texto: "AR NÃO ENTRA", de: S(2, 1), ate: S(2, 2) },
  { texto: "MÚSCULOS EMPURRAM", de: S(3, 2), ate: PL(4) },
  { texto: "ATÉ DE CABEÇA PRA BAIXO", de: S(4, 3), ate: PL(5) },
  { texto: "ÁCIDO FORTE", de: S(5, 3), ate: PL(6) },
  { texto: "ELE NÃO DERRETE", de: S(6, 3), ate: S(6, 4) },
  { texto: "BORRACHA SINTÉTICA", de: S(7, 1), ate: S(7, 2) },
  { texto: "O ESTÔMAGO NÃO QUEBRA", de: S(7, 4), ate: PL(8) },
  { texto: "SÓ O SABOR SE VAI", de: S(8, 2), ate: PL(9) },
  { texto: "EMPURRA PRA FRENTE", de: S(9, 3), ate: PL(10) },
  { texto: "VAI JUNTO COM A COMIDA", de: S(10, 3), ate: PL(11) },
  { texto: "NÃO DIGERE · PASSA", de: S(11, 2), ate: PL(12) },
  { texto: "O QUE DIZEM", de: PL(12), ate: S(12, 1) },
  { texto: "7 ANOS", de: S(12, 1), ate: S(12, 2) },
  { texto: "POUCOS DIAS", de: PL(14), ate: S(14, 1) },
  { texto: "CASO RARO", de: PL(15), ate: S(15, 1) },
  { texto: "UM POR DIA · VÁRIOS", de: S(16, 1), ate: S(16, 2) },
  { texto: "CRIANÇAS · TODO DIA", de: S(16, 4), ate: PL(17) },
  { texto: "UM SÓ: PASSA", de: S(17, 3), ate: S(17, 4) },
  { texto: "SÓ UM PASSAGEIRO", de: S(18, 3), ate: PL(19) },
];

// ---------- trilha (scripts/som_chiclete.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(3), PL(5), PL(7), PL(9), PL(10)], solavanco: PL(12), para: CARIMBO, volta: PL(14), cai: PL(16), quase: PL(17), revela: T(18), hit: HIT, loop: PL(19) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy", "whoosh-air", "whoosh-tunnel"];
const corte = (t: number, i: number, nota: string, vol = 0.1, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % 6], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.5 });
const toque = (t: number, nota: string, vol = 0.16, dur = 0.4): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur });
const clique = (t: number, nota: string, vol = 0.24): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
const largo = (t: number, nota: string, vol = 0.11): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: "whoosh-tunnel", vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.7 });
export const SFX: Sfx[] = [
  // L01
  { t: 0, som: "whoosh-air", vol: 0.5, nota: "frame 0: o chiclete escorrega esôfago abaixo (whoosh de abertura)", dur: 0.7 }, { t: 0, som: "impact-movie", vol: 0.3, nota: "frame 0: impacto de abertura (a epiglote acaba de dobrar)", dur: 0.6 },
  largo(S(1, 1), "plano lateral largo: a silhueta do corpo", 0.16), clique(S(1, 1) + 0.05, "etiqueta AGORA", 0.2), corte(S(1, 2), 2, "close do chiclete girando", 0.14), largo(S(1, 3), "o corpo inteiro: o caminho tracejado", 0.12),
  { t: M.termina, som: "riser-short", vol: 0.12, nota: "termina: a linha tracejada chega até a saída", dur: 0.7 },
  // L02
  corte(PL(2), 0, "a epiglote em câmera lenta"), { t: M.fecha, som: "impact-movie", vol: 0.2, nota: "fecha: a epiglote tampa a traqueia (baixo)", dur: 0.45 }, corte(S(2, 1), 3, "a seta de ar bloqueada"), { t: S(2, 1) + 0.12, som: "impact-movie", vol: 0.24, nota: "o X cai sobre a seta de ar", dur: 0.35 },
  corte(S(2, 2), 5, "o chiclete passa pelo lado"), { t: S(2, 2) + 0.05, som: "whoosh-air", vol: 0.16, nota: "o chiclete desce pelo esôfago", dur: 0.5 }, corte(S(2, 3), 1, "close da traqueia fechada"),
  // L03
  corte(PL(3), 4, "macro do tubo do esôfago"), toque(PL(3) + 0.2, "as camadas de músculo aparecem", 0.12), corte(S(3, 1), 2, "o anel de músculo aperta"), { t: M.empurra3, som: "rumble-bass", vol: 0.2, nota: "empurra: o anel de músculo aperta atrás do chiclete", dur: 0.6 },
  corte(S(3, 2), 0, "a onda de aperto viaja pelo tubo"), { t: S(3, 2) + 0.08, som: "rumble-bass", vol: 0.16, nota: "a onda de aperto viaja, o chiclete surfa", dur: 0.7, ini: 0.3 },
  // L04
  largo(PL(4), "a silhueta do corpo de pé"), { t: S(4, 1) - 3 / FPS, som: "whoosh-tunnel", vol: 0.14, nota: "transição: a câmera gira 180° e o corpo fica de cabeça pra baixo (começa 3 quadros antes do corte)", dur: 0.9 },
  corte(S(4, 2), 3, "close da onda de músculo contra a gravidade"), { t: M.cabeca, som: "rumble-bass", vol: 0.15, nota: "cabeça: a onda empurra o chiclete contra a gravidade", dur: 0.5 }, corte(S(4, 3), 5, "a etiqueta final"), clique(S(4, 3) + 0.05, "etiqueta ATÉ DE CABEÇA PRA BAIXO", 0.2),
  // L05
  corte(PL(5), 1, "a válvula do estômago"), { t: M.cai, som: "shimmer-whoosh", vol: 0.16, nota: "cai: o chiclete cai no ácido", dur: 1.0 }, largo(S(5, 1), "dentro do estômago: o mar de ácido"), toque(S(5, 1) + 0.15, "bolhas no ácido (1)", 0.1, 0.3), toque(S(5, 1) + 0.52, "bolhas no ácido (2)", 0.09, 0.3),
  corte(S(5, 2), 4, "as paredes do estômago amassam"), { t: S(5, 2) + 0.06, som: "rumble-bass", vol: 0.13, nota: "as paredes do estômago se mexem em ondas", dur: 0.7 }, toque(M.acido5, "ácido: bolhas (3)", 0.1, 0.3), corte(S(5, 3), 2, "a etiqueta"), clique(M.forte, "forte: etiqueta ÁCIDO FORTE", 0.2),
  // L06
  corte(PL(6), 0, "split: o pão e o chiclete no ácido"), clique(PL(6) + 0.05, "o split aparece", 0.14), corte(S(6, 1), 3, "time-lapse do pão"), { t: M.derrete, som: "shimmer-whoosh", vol: 0.15, nota: "derrete: o pão se desmancha em farelo", dur: 1.0 },
  corte(S(6, 2), 5, "o chiclete intacto"), toque(S(6, 2) + 0.12, "o chiclete continua brilhando", 0.14), corte(S(6, 3), 1, "o X sobre DIGERIR"), { t: M.nao6, som: "impact-movie", vol: 0.34, nota: "não: o X cai sobre DIGERIR", dur: 0.35 },
  corte(S(6, 4), 2, "zoom-punch no chiclete", 0.14), { t: M.chiclete6, som: "glass-hit", vol: 0.16, nota: "chiclete: zoom-punch no chiclete limpo", dur: 0.4 },
  // L07
  corte(PL(7), 4, "a vista explodida"), clique(PL(7) + 0.1, "o chiclete se abre em camadas", 0.16), largo(S(7, 1), "macro do núcleo: os fios de borracha"), toque(S(7, 1) + 0.1, "os fios de borracha aparecem", 0.12), corte(S(7, 2), 0, "a borracha estica"),
  { t: M.sintetica, som: "whoosh-swoosh", vol: 0.13, nota: "sintética: o fio de borracha estica e volta", dur: 0.7 }, corte(S(7, 3), 3, "as tesourinhas das enzimas"), toque(M.estomago7, "estômago: a enzima escorrega (1)", 0.14, 0.25), toque(M.nao7, "não: a enzima escorrega (2)", 0.14, 0.25),
  corte(S(7, 4), 5, "a etiqueta"), clique(S(7, 4) + 0.05, "etiqueta O ESTÔMAGO NÃO QUEBRA", 0.2),
  // L08
  corte(PL(8), 1, "os cristais de açúcar se soltam"), ...[0, 1, 2].map((i) => toque(PL(8) + 0.12 + 0.22 * i, `cristal de açúcar se solta (${i + 1})`, 0.13, 0.25)), corte(S(8, 1), 2, "os fiapos de sabor sobem"), { t: M.acucar, som: "shimmer-whoosh", vol: 0.1, nota: "açúcar: os fiapos de sabor sobem e se dissolvem", dur: 0.8 },
  corte(S(8, 2), 4, "o chiclete fosco, mas inteiro"), clique(M.soltam, "soltam: etiqueta SÓ O SABOR SE VAI", 0.18),
  // L09
  corte(PL(9), 0, "o piloro"), { t: PL(9) + 0.08, som: "rumble-bass", vol: 0.18, nota: "o piloro abre e fecha como uma íris", dur: 0.6 }, corte(S(9, 1), 3, "a onda de músculo pelo estômago"), { t: M.empurra9, som: "rumble-bass", vol: 0.16, nota: "empurra: a onda corre pelo estômago", dur: 0.7, ini: 0.3 },
  corte(S(9, 2), 5, "o chiclete passa pela saída"), { t: S(9, 2) + 0.1, som: "whoosh-air", vol: 0.15, nota: "o chiclete é empurrado pela saída", dur: 0.5 }, corte(S(9, 3), 1, "a seta pra frente"), clique(S(9, 3) + 0.05, "etiqueta EMPURRA PRA FRENTE", 0.2),
  // L10
  largo(PL(10), "dentro do intestino: o túnel de dobras"), { t: PL(10) + 0.06, som: "whoosh-air", vol: 0.14, nota: "o túnel do intestino", dur: 0.6 }, corte(S(10, 1), 2, "o chiclete rola entre os grãos"), corte(S(10, 2), 4, "dolly rápido pelo túnel", 0.14), { t: S(10, 2) + 0.04, som: "whoosh-air", vol: 0.13, nota: "o dolly acompanha o chiclete", dur: 0.6, ini: 0.2 },
  corte(S(10, 3), 0, "a curva"), clique(M.comida10, "comida: etiqueta VAI JUNTO COM A COMIDA", 0.18),
  // L11
  corte(PL(11), 3, "split: a casca de milho e o chiclete"), clique(M.inteiro, "Inteiro: o split (1)", 0.24), corte(S(11, 1), 5, "os dois descem lado a lado"), clique(S(11, 1) + 0.05, "o split (2)", 0.2), corte(S(11, 2), 1, "a etiqueta"), clique(M.casca, "casca: etiqueta NÃO DIGERE · PASSA", 0.2),
  // L12
  corte(PL(12), 2, "o calendário enorme", 0.12), clique(T(12), "etiqueta O QUE DIZEM", 0.2), corte(S(12, 1), 4, "as folhas viram"), { t: S(12, 1) + 0.03, som: "riser-short", vol: 0.16, nota: "o calendário vira até 7 ANOS", dur: 0.7 },
  corte(S(12, 2), 0, "o chiclete do mito, com teia e poeira"), toque(S(12, 2) + 0.15, "a poeira pousa no chiclete do mito", 0.1), corte(S(12, 3), 3, "close do chiclete empoeirado"), { t: M.sete, som: "riser-short", vol: 0.18, nota: "sete: o calendário gira atrás, crescendo", dur: 0.9 },
  // L13
  corte(PL(13), 5, "o carimbo", 0.08), { t: CARIMBO, som: "glass-hit", vol: 0.55, nota: "mito: o carimbo MITO cai (1 hit) — a música para junto", dur: 0.7 }, { t: S(13, 1), som: "glass-break", vol: 0.34, nota: "o calendário racha e se despedaça (curto)", dur: 0.5 },
  // L14
  corte(PL(14), 1, "o calendário curto"), ...[0, 1, 2].map((i) => clique(T(14) + 0.1 + 0.2 * i, `folha ${i + 1} do calendário curto`, 0.14)), corte(S(14, 1), 3, "o fim do intestino grosso"), { t: M.sai, som: "whoosh-air", vol: 0.12, nota: "sai: o chiclete sai", dur: 0.4 },
  largo(S(14, 2), "o vaso visto de cima", 0.1), { t: S(14, 2) + 0.12, som: "whoosh-windy", vol: 0.16, nota: "a descarga leva (baixo)", dur: 0.8 },
  // L15
  corte(PL(15), 0, "o alerta"), { t: T(15), som: "heartbeat-single", vol: 0.3, nota: "Só: o triângulo de alerta entra (batida abafada)" }, corte(S(15, 1), 2, "zoom no intestino"), { t: M.perigo, som: "heartbeat-single", vol: 0.24, nota: "perigo: a interrogação pisca (batida abafada)" },
  corte(S(15, 2), 4, "a etiqueta pequena", 0.08), clique(M.raro, "raro: etiqueta MUITO RARO", 0.18),
  // L16
  corte(PL(16), 1, "a silhueta da criança", 0.08), corte(S(16, 1), 3, "um por dia", 0.08), ...DIAS16.map((t, i) => clique(t, `dia ${i + 1}: mais um chiclete entra`, 0.16)), corte(S(16, 2), 5, "os chicletes se empilham", 0.08),
  ...PILHA16.map((t, i) => clique(t, `chiclete ${i + 1} empilha no mesmo ponto`, 0.2)), corte(S(16, 3), 0, "o tubo entope", 0.08), { t: M.travaram, som: "rumble-bass", vol: 0.14, nota: "travaram: as ondas batem no bloqueio e voltam", dur: 0.7 }, corte(S(16, 4), 2, "a etiqueta final", 0.07),
  clique(S(16, 4) + 0.05, "etiqueta CRIANÇAS · TODO DIA", 0.16),
  // L17
  corte(PL(17), 4, "os chicletes se fundem", 0.07), { t: FUNDE, som: "impact-heartbeat", vol: 0.4, nota: "os chicletes se fundem numa bola (hit)", dur: 0.9 }, corte(S(17, 1), 1, "close da bola presa", 0.07), corte(S(17, 2), 3, "um tubo largo, um chiclete sozinho", 0.07),
  { t: S(17, 2) + 0.06, som: "whoosh-air", vol: 0.1, nota: "o chiclete sozinho passa folgado", dur: 0.5 }, corte(S(17, 3), 5, "o carimbo", 0.07), { t: M.so17, som: "glass-hit", vol: 0.2, nota: "só: carimbo UM SÓ: PASSA", dur: 0.4 }, corte(S(17, 4), 0, "split final", 0.07), clique(S(17, 4) + 0.05, "o split final", 0.14),
  // L18
  { t: T(18), som: "whoosh-tunnel", vol: 0.2, nota: "Pro: o corpo vira linha de metrô, a trilha volta cheia", dur: 0.8 }, corte(S(18, 1), 2, "o vagão percorre o tubo", 0.12), ...T_EST.slice(0, 3).map((t, i) => toque(t, `estação ${ESTACOES[i]} acende`, 0.2, 0.3)),
  { t: HIT, som: "impact-trailer", vol: 1.0, nota: "chiclete: REVELAÇÃO — a estação SAÍDA acende (o hit mais alto do vídeo)" }, corte(S(18, 2), 4, "zoom no passageiro rosa"), corte(S(18, 3), 0, "a etiqueta"), { t: M.passageiro, som: "glass-hit", vol: 0.26, nota: "passageiro: etiqueta SÓ UM PASSAGEIRO", dur: 0.5 },
  // L19
  corte(PL(19), 3, "o passageiro sai pela estação SAÍDA", 0.1), corte(S(19, 1), 5, "um chiclete novo entra por cima", 0.1),
  // último sub-corte (volta ao frame 0): corte seco, sem som extra
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)),
  ...Object.entries(M).map(([k, v]) => E(v, "estado", k)), ...DIAS16.map((t) => E(t, "entra", "dia")), ...PILHA16.map((t) => E(t, "entra", "empilha")), ...T_EST.map((t) => E(t, "zoom-punch", "estação")), E(CARIMBO, "zoom-punch", "MITO"),
];
