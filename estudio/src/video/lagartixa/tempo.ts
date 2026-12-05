// Tempos do Short "lagartixa" ("Como é ser uma LAGARTIXA na sua casa?"): TUDO sai de public/lagartixa/voice.json
// (narração do Luciano) pelo kit (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros antes
// do t0 da linha N; os sub-cortes são divisões iguais do plano (roteiro do Studio) e os auges caem no t0 de palavras.
// Nunca segundo chutado. SEM CTA em ponto nenhum. O último quadro emenda no frame 0.
import vozJson from "../../../public/lagartixa/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1685; // 56,167 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
/** t1 da i-ésima palavra da linha id */
export const P1 = (id: number, i: number) => VOZ[id - 1].palavras[i].t1;
const c = (s: number) => Math.max(0, s - 2 / FPS);
const quadro = (s: number) => Math.round(s * FPS) / FPS;

const ids = Array.from({ length: 16 }, (_, i) => i + 1);
export type IdPlano = `p${string}`;
export const PLANOS: Record<IdPlano, number> = Object.fromEntries(ids.map((i) => [`p${String(i).padStart(2, "0")}`, i === 1 ? 0 : quadro(c(T(i)))]));
export const ORDEM = Object.keys(PLANOS) as IdPlano[];
export const planoEm = (f: number): IdPlano => {
  let k: IdPlano = "p01";
  ORDEM.forEach((id) => { if (f >= fr(PLANOS[id])) k = id; });
  return k;
};
export const TL = DURACAO / FPS;
/** início (s) do plano da linha n (n = 17 → fim do vídeo) */
export const PL = (n: number) => (n > 16 ? TL : PLANOS[`p${String(n).padStart(2, "0")}`]);

// ---------- sub-cortes: divisões iguais de cada plano (quantidade pedida no roteiro) ----------
export const SUBN = [4, 5, 5, 4, 5, 6, 4, 3, 4, 3, 4, 5, 3, 4, 5, 4];
/** início (s, no quadro) do sub-corte i (0 = o próprio corte da linha) da linha n */
export const S = (n: number, i: number) => (i <= 0 ? PL(n) : i >= SUBN[n - 1] ? PL(n + 1) : quadro(PL(n) + ((PL(n + 1) - PL(n)) * i) / SUBN[n - 1]));
/** cortes internos de uma linha (para idx) */
export const CORTES = (n: number) => Array.from({ length: SUBN[n - 1] }, (_, i) => S(n, i));
export const SUB: Record<string, number> = Object.fromEntries(ids.flatMap((n) => Array.from({ length: SUBN[n - 1] - 1 }, (_, i) => [`s${String(n).padStart(2, "0")}${"bcdef"[i]}`, S(n, i + 1)])));

// ---------- momentos de ação (s): t0 de palavras ----------
export const M = {
  lagartixa: P(1, 2), essa: P(1, 3), mao1: P(1, 4), vai: P(1, 5), errar: P(1, 7),
  noite: P(2, 2), sala: P(2, 5), restaurante: P(2, 9),
  parede3: P(3, 0), lisa: P(3, 1), ponta: P(3, 3), sem3: P(3, 4), cola: P(3, 5),
  dedo: P(4, 1), milhares: P(4, 4), pelinhos: P(4, 6), minusculos: P(4, 7),
  chegam: P(5, 1), perto: P(5, 3), parede5: P(5, 5), moleculas: P(5, 8), se5: P(5, 9), puxam: P(5, 10),
  esse: P(6, 0), grude: P(6, 4), invisivel: P(6, 5), pra6: P(6, 6), soltar: P(6, 7), vira: P(6, 8), pe: P(6, 10),
  nao7: P(7, 1), palpebra: P(7, 3), entao: P(7, 4), limpa: P(7, 5), olho: P(7, 7), lingua: P(7, 10),
  repente: P(8, 1), mao8: P(8, 3), desce: P(8, 4), parede8: P(8, 6),
  corre: P(9, 1), mas: P(9, 2), agarra: P(9, 4), rabo9: P(9, 7),
  ai: P(10, 0), rabo10: P(10, 2), solta: P(10, 4), proposito: P(10, 6),
  rabo11: P(11, 1), pontos: P(11, 3), quebra: P(11, 5), feitos: P(11, 6), isso: P(11, 8),
  solto: P(12, 0), pula: P(12, 2), chao: P(12, 4), quem: P(12, 6), caca: P(12, 8), olha: P(12, 9), ele: P(12, 11),
  voce13: P(13, 1), some: P(13, 2), atras: P(13, 3), armario: P(13, 5),
  poucos: P(14, 1), meses: P(14, 2), cresce: P(14, 3), rabo14: P(14, 5), novo: P(14, 6),
  pra15: P(15, 0), perder: P(15, 2), rabo15: P(15, 4), nao15: P(15, 5), derrota: P(15, 7), e15: P(15, 8), fuga: P(15, 10),
  amanha: P(16, 0), luz: P(16, 2), acende: P(16, 3), novo16: P(16, 5), a16: P(16, 6), mao16: P(16, 7), tambem: P(16, 8),
} as const;

/** L01: o chinelo acerta a parede em "mão" (close do golpe, sub-corte c) */
export const GOLPE = M.mao1;
/** L06: os três passinhos no teto (sub-corte f), o primeiro em "pé." */
export const PASSOS6 = [M.pe, M.pe + 0.26, M.pe + 0.52];
/** L11: os anéis piscam um por um, da base à ponta, defasagem de 0,2 s (sub-corte b) */
export const ANEIS11 = Array.from({ length: 6 }, (_, i) => S(11, 1) + 0.04 + 0.2 * i);
/** L10: o rabo se desprende em "solta" */
export const ESTALO = M.solta;
/** L15: replay do estalo (sub-corte c): 1× e depois 0,5× */
export const REPLAY = { a: S(15, 2), b: quadro((S(15, 2) + S(15, 3)) / 2 - 0.1) };
/** L12: os pulos do rabo solto no chão */
export const PULOS12 = [S(12, 0) + 0.05, M.pula, M.chao, S(12, 2) + 0.1, S(12, 2) + 0.5, S(12, 4) + 0.15, S(12, 4) + 0.5];
/** L16: a luz acende em "luz" */
export const ACENDE = M.luz;

export const GANCHO = { texto: "ESSA MÃO VAI TE ERRAR", ate: S(1, 3), volta: S(16, 3) };
/** textos de tela (caixa escura na faixa do título) */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "ILESA", de: S(1, 3), ate: PL(2) },
  { texto: "SEM COLA", de: M.sem3, ate: S(3, 4) },
  { texto: "MILHARES DE PELINHOS", de: S(4, 3), ate: PL(5) },
  { texto: "UM NADA DE DISTÂNCIA", de: S(5, 1), ate: S(5, 2) },
  { texto: "AS MOLÉCULAS SE PUXAM", de: S(5, 3), ate: S(5, 4) },
  { texto: "SEU GRUDE INVISÍVEL", de: S(6, 0), ate: S(6, 1) },
  { texto: "SEM PÁLPEBRA", de: S(7, 1), ate: S(7, 2) },
  { texto: "PONTO DE QUEBRA", de: S(11, 3), ate: PL(12) },
  { texto: "NERVOS PRÓPRIOS", de: S(12, 4), ate: PL(13) },
  { texto: "POUCOS MESES", de: S(14, 0), ate: S(14, 1) },
  { texto: "NÃO É DERROTA", de: S(15, 1), ate: M.e15 },
  { texto: "É A FUGA", de: M.e15, ate: PL(16) },
];

// ---------- trilha (scripts/som_lagartixa.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(3), PL(4), PL(5), PL(7)], tensa: PL(8), cai: PL(13), quase: PL(14), revela: T(15), loop: PL(16) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy", "whoosh-air", "whoosh-tunnel"];
const corte = (t: number, i: number, nota: string, vol = 0.1, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % 6], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.5 });
const toque = (t: number, nota: string, vol = 0.18, dur = 0.45): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur });
const clique = (t: number, nota: string, vol = 0.26): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
export const SFX: Sfx[] = [
  // L01
  { t: 0, som: "whoosh-swoosh", vol: 0.5, nota: "frame 0: a mão desce com o chinelo (whoosh grave de abertura)", dur: 0.9 }, { t: 0, som: "impact-movie", vol: 0.3, nota: "frame 0: impacto de abertura", dur: 0.6 },
  corte(S(1, 1), 0, "plano rasante: o chinelo passa em borrão", 0.2), corte(S(1, 2), 2, "close do golpe", 0.14), { t: GOLPE, som: "impact-movie", vol: 0.5, nota: "mão: o chinelo bate seco na parede", dur: 0.55 },
  corte(S(1, 3), 4, "a lagartixa a salvo no alto da parede", 0.1), clique(S(1, 3) + 0.04, "ILESA: o carimbo de texto", 0.2),
  // L02
  corte(PL(2), 1, "a cena volta: a sala vista do rodapé", 0.14, "whoosh-tunnel"), clique(T(2), "carimbo UM MINUTO ANTES", 0.32), corte(S(2, 1), 3, "close da lâmpada"), { t: S(2, 1) + 0.05, som: "shimmer-whoosh", vol: 0.11, nota: "os insetos orbitam a lâmpada", dur: 1.4 },
  corte(S(2, 2), 5, "órbita por cima da lagartixa"), { t: S(2, 2) + 0.34, som: "whoosh-air", vol: 0.1, nota: "a língua lambe o focinho", dur: 0.25 }, corte(S(2, 3), 0, "o cardápio no ar"),
  ...[0, 1, 2].map((i) => toque(S(2, 3) + 0.06 + 0.3 * i, `cardápio: etiqueta ${["MOSQUITO", "MARIPOSA", "ARANHA"][i]}`, 0.16, 0.3)), corte(S(2, 4), 2, "punch-in no olho: a pupila dilata", 0.12),
  // L03
  corte(PL(3), 4, "ela sobe a parede lisa"), ...[0, 1, 2].map((i) => clique(PL(3) + 0.12 + 0.22 * i, `passo ${i + 1} na parede`, 0.1)), { t: S(3, 1) - 3 / FPS, som: "whoosh-tunnel", vol: 0.12, nota: "transição: a câmera gira 180° e a parede vira teto (começa 3 quadros antes do corte)", dur: 0.8 },
  corte(S(3, 2), 1, "close do pé tocando o teto"), clique(S(3, 2) + 0.2, "os dedos abrem e fecham", 0.12), corte(S(3, 3), 3, "o tubo de cola"), { t: M.sem3, som: "impact-movie", vol: 0.3, nota: "Sem: o X cai sobre o tubo de cola", dur: 0.4 },
  corte(S(3, 4), 5, "plano aberto: ela corre no teto", 0.12, "whoosh-tunnel"),
  // L04
  corte(PL(4), 0, "macro da sola do pé"), { t: S(4, 1) - 3 / FPS, som: "whoosh-tunnel", vol: 0.11, nota: "zoom 10×: as almofadinhas viram floresta de pelinhos (começa 3 quadros antes do corte)", dur: 0.6 }, toque(S(4, 1) + 0.12, "os pelinhos menta aparecem", 0.14),
  { t: S(4, 2) - 3 / FPS, som: "whoosh-tunnel", vol: 0.11, nota: "zoom 10× de novo: cada pelinho abre em mil pontinhas (começa 3 quadros antes do corte)", dur: 0.6 }, toque(M.pelinhos, "pelinhos: as pontinhas brilham", 0.14),
  corte(S(4, 3), 2, "os pelinhos acendem em onda"), ...[0, 1, 2].map((i) => toque(S(4, 3) + 0.08 + 0.24 * i, `onda de pelinhos ${i + 1}`, 0.13, 0.35)),
  // L05
  corte(PL(5), 3, "escala microscópica: a ponta do pelinho e a parede"), corte(S(5, 1), 5, "a régua fininha"), clique(S(5, 1) + 0.06, "régua: UM NADA DE DISTÂNCIA", 0.14), corte(S(5, 2), 0, "as moléculas"),
  { t: S(5, 2) + 0.05, som: "riser-short", vol: 0.13, nota: "os fios elásticos esticam entre as moléculas", dur: 1.3 }, corte(S(5, 3), 2, "o puxão"), clique(M.se5, "se: as moléculas se aproximam com um clique", 0.3),
  { t: S(5, 4) - 3 / FPS, som: "whoosh-tunnel", vol: 0.13, nota: "transição: zoom-out rápido para o pé inteiro (começa 3 quadros antes do corte)", dur: 0.6 },
  // L06
  corte(PL(6), 4, "o título sobre o pé grudado"), { t: T(6), som: "glass-hit", vol: 0.3, nota: "Esse: o título SEU GRUDE INVISÍVEL carimba", dur: 0.5 }, corte(S(6, 1), 1, "cabo de guerra das setas"), { t: S(6, 1) + 0.1, som: "riser-short", vol: 0.1, nota: "as duas setas puxam, empate", dur: 0.7 },
  corte(S(6, 2), 3, "de lado: parada no teto"), corte(S(6, 3), 5, "close do dedo descolando"), { t: M.pra6, som: "whoosh-air", vol: 0.1, nota: "Pra: o dedo descola da ponta para trás, como fita", dur: 0.5 }, corte(S(6, 4), 0, "os dois rótulos"),
  clique(S(6, 4) + 0.05, "rótulo PÉ RETO: GRUDA", 0.2), clique(M.vira, "vira: rótulo PÉ VIRADO: SOLTA", 0.24), corte(S(6, 5), 2, "três passinhos no teto"), ...PASSOS6.map((t, i) => clique(t, `passinho ${i + 1} no teto (clique seco)`, 0.24)),
  // L07
  corte(PL(7), 4, "macro extremo do olho"), corte(S(7, 1), 1, "poeira cai no olho"), toque(S(7, 1) + 0.1, "a poeira pousa no olho", 0.15), corte(S(7, 2), 3, "a língua varre o olho"), { t: M.limpa, som: "whoosh-air", vol: 0.16, nota: "limpa: a língua varre o olho", dur: 0.3 },
  corte(S(7, 3), 5, "o olho limpo"), toque(M.lingua, "língua: o olho brilha limpo", 0.16),
  // L08
  corte(PL(8), 0, "CALLBACK do frame 0", 0.14), { t: PL(8) + 0.05, som: "riser-short", vol: 0.2, nota: "a sombra da mão cresce na parede", dur: 0.85 }, { t: M.repente, som: "heartbeat-single", vol: 0.26, nota: "repente: batida abafada" }, corte(S(8, 1), 2, "ela congela"),
  { t: M.mao8, som: "heartbeat-single", vol: 0.3, nota: "mão: a pupila encolhe, batida abafada" }, corte(S(8, 2), 4, "a mão desce pelo ar", 0.14), { t: S(8, 2) + 0.05, som: "whoosh-swoosh", vol: 0.24, nota: "a mão desce em direção ao rabo", dur: 0.8 },
  // L09
  corte(PL(9), 1, "ela dispara pela parede"), { t: PL(9) + 0.04, som: "whoosh-fast", vol: 0.26, nota: "a lagartixa dispara", dur: 0.6 }, corte(S(9, 1), 3, "POV da mão"), corte(S(9, 2), 5, "câmera baixa: os dedos no rabo"),
  { t: M.agarra, som: "impact-movie", vol: 0.42, nota: "agarra: os dedos fecham na ponta do rabo", dur: 0.6 }, corte(S(9, 3), 0, "close do rosto olhando para trás"), { t: M.rabo9, som: "rumble-bass", vol: 0.14, nota: "rabo: o corpo travado, as patas correm no vazio", dur: 0.7 },
  // L10
  corte(PL(10), 2, "close da base do rabo"), toque(M.rabo10, "a linha menta do plano de quebra acende", 0.2), { t: ESTALO, som: "glass-break", vol: 0.4, nota: "solta: o rabo se desprende (curto e seco)", dur: 0.4 }, corte(S(10, 2), 4, "a mão fecha no vazio"),
  { t: S(10, 2) + 0.06, som: "whoosh-air", vol: 0.14, nota: "a mão fecha no vazio com o rabo entre os dedos", dur: 0.4 },
  // L11
  corte(PL(11), 1, "raio-X do rabo"), corte(S(11, 1), 3, "os anéis piscam", 0.08), ...ANEIS11.filter((t) => t < S(11, 2) - 0.05).map((t, i) => toque(t, `anel ${i + 1} pisca`, 0.14 + 0.012 * i, 0.22)), corte(S(11, 2), 5, "zoom numa vértebra"),
  clique(M.quebra, "quebra: o anel se separa limpo", 0.3), corte(S(11, 3), 0, "o rótulo final"), { t: S(11, 3) + 0.04, som: "glass-hit", vol: 0.2, nota: "rótulo PONTO DE QUEBRA", dur: 0.4 },
  // L12
  corte(PL(12), 2, "o rabo pula sozinho no chão"), ...PULOS12.map((t, i): Sfx => ({ t, som: "footsteps-stones", vol: 0.07, nota: `o rabo bate no chão (${i + 1}) — muito baixo e picado`, dur: 0.12, ini: 0.05 + 0.31 * (i % 4) })), corte(S(12, 1), 4, "os dedos parados acompanham"),
  corte(S(12, 2), 1, "plano aberto: o rabo no centro", 0.1, "whoosh-tunnel"), corte(S(12, 3), 3, "ao fundo, ela sobe a parede", 0.08), corte(S(12, 4), 5, "close do rabo"), toque(S(12, 4) + 0.1, "faíscas menta nos nervos (1)", 0.14, 0.3), toque(S(12, 4) + 0.42, "faíscas menta nos nervos (2)", 0.14, 0.3),
  // L13
  corte(PL(13), 0, "corrida baixa até a fresta"), { t: PL(13) + 0.04, som: "whoosh-air", vol: 0.2, nota: "ela corre para trás do armário", dur: 0.6 }, corte(S(13, 1), 2, "ela entra na fresta", 0.08), corte(S(13, 2), 4, "de dentro da fresta", 0.07),
  // L14
  corte(PL(14), 1, "o calendário na fresta", 0.07), { t: T(14), som: "riser-short", vol: 0.1, nota: "o calendário vira as folhas", dur: 0.85 }, toque(S(14, 1) + 0.08, "o broto menta começa no toco do rabo", 0.2), ...[0, 1, 2].map((i) => toque(S(14, 2) + 0.04 + 0.27 * i, `time-lapse: estágio ${i + 1} do rabo novo`, 0.13, 0.25)),
  corte(S(14, 3), 3, "ela sai da fresta de rabo novo", 0.07),
  // L15
  { t: T(15), som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o rabo acende o botão menta (o hit mais alto do vídeo)" }, corte(S(15, 1), 5, "os carimbos"), { t: S(15, 1) + 0.03, som: "camera-click", vol: 0.22, nota: "carimbo DERROTA", dur: 0.14 },
  { t: M.perder, som: "impact-movie", vol: 0.28, nota: "perder: o X risca DERROTA", dur: 0.35 }, { t: M.rabo15, som: "glass-hit", vol: 0.42, nota: "rabo: o carimbo FUGA cai por cima", dur: 0.6 }, corte(S(15, 2), 0, "replay do estalo"),
  { t: REPLAY.a + 0.1, som: "glass-break", vol: 0.2, nota: "replay 1× do estalo do rabo", dur: 0.3 }, { t: REPLAY.b + 0.2, som: "glass-break", vol: 0.16, nota: "replay 0,5× do estalo do rabo", dur: 0.4 }, corte(S(15, 3), 2, "o rabo novo balançando"), corte(S(15, 4), 4, "ela no teto, tranquila"),
  // L16
  corte(PL(16), 1, "no dia seguinte", 0.08), clique(ACENDE, "luz: a lâmpada acende", 0.34), corte(S(16, 1), 3, "os insetos voltam", 0.07), { t: S(16, 1) + 0.05, som: "shimmer-whoosh", vol: 0.1, nota: "os insetos voltam a orbitar", dur: 1.2 }, corte(S(16, 2), 5, "a sombra de mão ao fundo", 0.07),
  { t: S(16, 2) + 0.1, som: "heartbeat-single", vol: 0.2, nota: "a sombra da mão aparece e cresce (batida baixa)" }, { t: M.a16, som: "heartbeat-single", vol: 0.22, nota: "A (mão também): batida baixa" },
  // último sub-corte (volta ao frame 0): corte seco, sem som extra
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)),
  E(M.lagartixa, "estado", "dispara"), E(GOLPE, "zoom-punch", "golpe"), E(M.errar, "estado", "olha para trás"), E(T(2), "entra", "UM MINUTO ANTES"), E(M.noite, "estado", "halo"), E(S(2, 2) + 0.34, "estado", "língua"),
  ...[0, 1, 2].map((i) => E(S(2, 3) + 0.06 + 0.3 * i, "entra", "cardápio")), E(M.restaurante, "estado", "pupila dilata"), E(M.lisa, "estado", "sobe"), E(M.ponta, "estado", "vira teto"), E(M.cola, "estado", "corre no teto"),
  E(M.dedo, "estado", "sola"), E(M.milhares, "estado", "floresta"), E(M.pelinhos, "estado", "pontinhas"), E(M.minusculos, "estado", "onda"), E(M.chegam, "estado", "descem"), E(M.perto, "estado", "régua"), E(M.parede5, "estado", "fios esticam"),
  E(M.se5, "zoom-punch", "clique"), E(M.puxam, "estado", "zoom-out"), E(M.grude, "estado", "fio menta"), E(M.invisivel, "estado", "setas"), E(M.pra6, "estado", "descola"), E(M.vira, "entra", "PÉ VIRADO"), ...PASSOS6.map((t) => E(t, "estado", "passinho")),
  E(M.nao7, "estado", "reflexo"), E(M.palpebra, "estado", "poeira"), E(M.limpa, "estado", "língua varre"), E(M.lingua, "estado", "brilha"), E(M.repente, "estado", "sombra cresce"), E(M.mao8, "estado", "pupila encolhe"), E(M.desce, "estado", "mão desce"),
  E(M.corre, "estado", "dispara"), E(M.mas, "estado", "dedos fecham"), E(M.agarra, "zoom-punch", "agarra"), E(M.rabo9, "estado", "patas no vazio"), E(M.rabo10, "estado", "linha menta"), E(ESTALO, "zoom-punch", "estalo"), E(M.proposito, "estado", "rabo mexe"),
  ...ANEIS11.filter((t) => t < S(11, 2)).map((t) => E(t, "estado", "anel")), E(M.quebra, "zoom-punch", "separa"), ...PULOS12.map((t) => E(t, "estado", "pulo")), E(M.caca, "estado", "dedos seguem"), E(M.voce13, "estado", "corre"), E(M.some, "estado", "entra"), E(M.armario, "estado", "olhos"),
  E(M.poucos, "estado", "folhas"), E(M.cresce, "estado", "broto"), ...[0, 1, 2].map((i) => E(S(14, 2) + 0.04 + 0.27 * i, "estado", "estágio")), E(M.novo, "estado", "sai"),
  E(T(15), "zoom-punch", "botão menta"), E(M.perder, "entra", "X"), E(M.rabo15, "zoom-punch", "FUGA"), E(REPLAY.a + 0.1, "estado", "replay 1×"), E(REPLAY.b + 0.2, "estado", "replay 0,5×"), E(M.fuga, "estado", "olha"),
  E(ACENDE, "zoom-punch", "acende"), E(M.novo16, "estado", "insetos"), E(M.a16, "estado", "sombra"), E(M.mao16, "estado", "cresce"),
];
