// Tempos do Short "mcflurry" ("Por que a colher do MCFLURRY é assim?"): TUDO sai de public/mcflurry/voice.json (narração
// do Luciano) pelo kit (src/kit/lib/voz.ts). 11 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; os sub-cortes são divisões iguais do plano (roteiro do Studio) e os auges caem no t0 de palavras.
// Nunca segundo chutado. SEM CTA em ponto nenhum. O último quadro emenda no frame 0.
import vozJson from "../../../public/mcflurry/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1236; // 41,200 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);
const quadro = (s: number) => Math.round(s * FPS) / FPS;
/** a legenda usa a mesma voz; só a 1ª palavra (0,008 s) é presa ao quadro 0 para já estar acesa no frame 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

export const NL = 11;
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
/** início (s) do plano da linha n (n = 12 → fim do vídeo) */
export const PL = (n: number) => (n > NL ? TL : PLANOS[pid(n)]);

// ---------- sub-cortes: divisões iguais de cada plano (quantidade pedida no roteiro) ----------
export const SUBN = [4, 4, 5, 5, 5, 2, 7, 6, 4, 4, 3];
/** início (s, no quadro) do sub-corte i (0 = o próprio corte da linha) da linha n */
/** L10 corta nas palavras (cada carimbo precisa do tempo da sua palavra): "nem", "É" e logo depois de "encaixe" entrar */
const SUBX: Record<number, number[]> = { 10: [quadro(P(10, 3) - 2 / FPS), quadro(P(10, 5) - 2 / FPS), quadro(P(10, 7) + 0.12)] };
export const S = (n: number, i: number) => (i <= 0 ? PL(n) : i >= SUBN[n - 1] ? PL(n + 1) : SUBX[n] ? SUBX[n][i - 1] : quadro(PL(n) + ((PL(n + 1) - PL(n)) * i) / SUBN[n - 1]));
export const SUB: Record<string, number> = Object.fromEntries(ids.flatMap((n) => Array.from({ length: SUBN[n - 1] - 1 }, (_, i) => [`s${String(n).padStart(2, "0")}${"bcdefg"[i]}`, S(n, i + 1)])));

// ---------- momentos de ação (s): t0 de palavras ----------
export const M = {
  colher1: P(1, 3), mcflurry: P(1, 5), isso: P(1, 7), oca: P(1, 10),
  atendente: P(2, 1), encaixa: P(2, 2), haste2: P(2, 5), metal: P(2, 7), maquina2: P(2, 9),
  haste3: P(3, 1), entra: P(3, 2), cabo3: P(3, 5), oco3: P(3, 6), chave: P(3, 9), fechadura: P(3, 11),
  maquina4: P(4, 1), gira4: P(4, 2), voce4: P(4, 4), gira4b: P(4, 5), junto: P(4, 6), dentro4: P(4, 7), copo4: P(4, 9),
  formato: P(5, 1), achatado: P(5, 2), empurra: P(5, 3), cobertura: P(5, 5), dentro5: P(5, 7), sorvete5: P(5, 9),
  voce6: P(6, 0), batedor6: P(6, 3),
  sem: P(7, 0), maquina7: P(7, 3), batedor7: P(7, 7), fixo: P(7, 8), alguem: P(7, 10), lavaria: P(7, 11), cada: P(7, 14), sorvete7: P(7, 15),
  maquina8: P(8, 2), solta: P(8, 3), voce8: P(8, 4), colher8: P(8, 7), mexer: P(8, 9), vira: P(8, 10), comer: P(8, 14),
  cabo9: P(9, 1), oco9: P(9, 3), porque: P(9, 4), ali: P(9, 7), maquina9: P(9, 10), pega: P(9, 12),
  nao10: P(10, 0), defeito: P(10, 2), enfeite: P(10, 4), e10: P(10, 5), encaixe: P(10, 7),
  outro: P(11, 3), copo11: P(11, 4), girando: P(11, 5),
} as const;

/** L01 d: o carimbo OCA cai em "oca" */
export const CARIMBO1 = Math.max(S(1, 3) + 0.06, M.oca);
/** L02 d: o clique do encaixe em "máquina" */
export const CLIQUE2 = Math.max(S(2, 3) + 0.06, M.maquina2);
/** L03 c: a chave de vidro entra em "oco" e gira; L03 d: o encaixe trava em "chave" */
export const CHAVE3 = Math.max(S(3, 2) + 0.06, M.oco3);
export const TRAVA3 = Math.max(S(3, 3) + 0.06, M.chave);
/** L04: a máquina começa a girar logo depois do corte e chega ao giro cheio em "gira" */
export const GIRA = S(4, 0) + 2 / FPS;
/** L06: o carimbo BATEDOR em "Você"; a silhueta do batedor de vidro encaixa em "batedor" */
export const CARIMBO6 = T(6) + 0.04;
export const ENCAIXA6 = Math.max(S(6, 1) + 0.04, M.batedor6);
/** L07 g: o carimbo SEM LAVAR logo depois do corte seco (em "sorvete") */
export const CARIMBO7 = Math.max(S(7, 6) + 0.08, M.sorvete7 + 0.08);
/** L07 e–f: entram os copos da fila (ícones) e os ciclos lavar–sujar */
export const FILA7 = [S(7, 4) + 0.1, S(7, 4) + 0.5, S(7, 5) + 0.08, S(7, 5) + 0.5];
export const CICLOS7 = [S(7, 5) + 0.02, S(7, 5) + 0.46];
/** L08 a: a haste solta a colher em "máquina"; L08 d: o cartão vira em "mexer" */
export const SOLTA8 = M.maquina8;
export const VIRA8 = Math.max(S(8, 3) + 0.2, M.mexer);
/** L09: o hit mais alto do vídeo na primeira palavra da revelação; o segundo hit (mais baixo) em "pega" */
export const HIT = T(9);
export const HIT2 = Math.max(S(9, 3) + 0.06, M.pega);
/** L10: os carimbos nas palavras; os riscos logo depois */
export const CAR_DEF = M.defeito, RISCO_DEF = M.defeito + 0.14;
export const CAR_ENF = M.enfeite, RISCO_ENF = M.enfeite + 0.1;
export const CAR_ENC = M.e10;
/** vista explodida: o instante em que haste e cabo se juntam de novo */
export const JUNTA10 = S(10, 3) + 0.46;

export const GANCHO = { texto: "POR ISSO É OCA", ate: PL(2), volta: S(11, 2) };
/** textos de tela (caixa escura na faixa do título) */
export const TEXTOS: { texto: string; de: number; ate: number; seta?: [string, string] }[] = [
  { texto: "HASTE DA MÁQUINA", de: CLIQUE2, ate: PL(3) },
  { texto: "CHAVE NA FECHADURA", de: S(3, 4), ate: PL(4) },
  { texto: "GIRA JUNTO", de: S(4, 4), ate: PL(5) },
  { texto: "EMPURRA A COBERTURA", de: S(5, 4), ate: PL(6) },
  { texto: "VOCÊ É O BATEDOR", de: S(6, 1), ate: PL(7) },
  { texto: "BATEDOR FIXO", de: S(7, 0), ate: S(7, 3) },
  { texto: "LAVAR", de: S(7, 3), ate: S(7, 6) },
  { texto: "MEXER COMER", de: S(8, 5), ate: PL(9), seta: ["MEXER", "COMER"] },
  { texto: "É POR ALI QUE A MÁQUINA PEGA", de: S(9, 3), ate: PL(10) },
  { texto: "É O ENCAIXE", de: M.encaixe, ate: PL(11) },
];

// ---------- trilha (scripts/som_mcflurry.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(3), PL(4), PL(5), PL(6)], travado: PL(7), cai: PL(8), quase: S(8, 3), revela: HIT, hit: HIT, loop: PL(11) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy", "whoosh-air", "whoosh-tunnel"];
const corte = (t: number, i: number, nota: string, vol = 0.1, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % 6], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.5 });
const toque = (t: number, nota: string, vol = 0.16, dur = 0.4): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur });
const clique = (t: number, nota: string, vol = 0.24): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
const largo = (t: number, nota: string, vol = 0.11): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: "whoosh-tunnel", vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.7 });
const vidro = (t: number, nota: string, vol = 0.3, dur = 0.45): Sfx => ({ t, som: "glass-hit", vol, nota, dur });
export const SFX: Sfx[] = [
  // L01
  { t: 0, som: "whoosh-swoosh", vol: 0.5, nota: "frame 0: a colher oca já girando no copo (whoosh de abertura)", dur: 0.7 }, { t: 0, som: "impact-movie", vol: 0.32, nota: "frame 0: impacto curto no ataque", dur: 0.5 },
  largo(S(1, 1), "push-in ao longo do cabo oco, entrando no túnel", 0.16), corte(S(1, 2), 2, "plano rasante sobre a borda do copo", 0.13), corte(S(1, 3), 4, "o carimbo ao lado do cabo"), vidro(CARIMBO1, "oca: carimbo OCA cai ao lado do cabo", 0.42, 0.5),
  // L02
  corte(PL(2), 5, "a mão de luva sobe o copo"), { t: PL(2) + 0.06, som: "whoosh-air", vol: 0.1, nota: "a mão de luva leva o copo para cima (baixinho)", dur: 0.7 },
  corte(S(2, 1), 0, "a haste desce do alto da máquina", 0.09), { t: S(2, 1) + 0.05, som: "riser-short", vol: 0.11, nota: "a haste ciano desce em direção ao cabo (baixo)", dur: 0.85 },
  corte(S(2, 2), 3, "macro do alinhamento: a ponta da haste e a boca do cabo"), toque(M.haste2 + 0.1, "haste: a ponta da haste brilha a milímetros da boca do cabo", 0.1, 0.3),
  corte(S(2, 3), 1, "o encaixe"), clique(CLIQUE2, "máquina: clique — a haste encaixa no cabo", 0.34),
  // L03
  corte(PL(3), 2, "corte de vidro: a haste por dentro do cabo"), { t: PL(3) + 0.08, som: "riser-short", vol: 0.1, nota: "a haste desliza por dentro do cabo oco", dur: 0.7 },
  corte(S(3, 1), 4, "close da conexão"), clique(S(3, 1) + 0.18, "o encaixe e a haste travando", 0.26),
  corte(S(3, 2), 5, "a chave de vidro e a fechadura"), toque(CHAVE3, "oco: a chave de vidro entra na fechadura de vidro", 0.2), toque(CHAVE3 + 0.3, "a chave gira na fechadura", 0.13, 0.3),
  corte(S(3, 3), 0, "volta ao cabo"), clique(TRAVA3, "chave: o encaixe trava", 0.3),
  { t: S(3, 4) - 3 / FPS, som: "whoosh-tunnel", vol: 0.08, nota: "transição: órbita de 90° sobre haste + cabo (começa 3 quadros antes do corte; baixinho)", dur: 0.85 }, clique(S(3, 4) + 0.05, "texto CHAVE NA FECHADURA", 0.14),
  // L04
  corte(PL(4), 3, "a haste começa a girar"), { t: GIRA, som: "rumble-bass", vol: 0.07, nota: "a máquina gira (MUITO baixo), até o fim da L05", dur: PL(6) - GIRA }, { t: GIRA, som: "whoosh-swoosh", vol: 0.12, nota: "a colher começa a girar junto", dur: 0.6 },
  corte(S(4, 1), 1, "vista de cima: o redemoinho"), corte(S(4, 2), 4, "corte lateral: a colher girando no fundo do copo"), corte(S(4, 3), 2, "close da calda puxada para o centro"), toque(S(4, 3) + 0.2, "a calda é puxada para o centro", 0.09, 0.3),
  corte(S(4, 4), 5, "a seta circular"), { t: S(4, 4) + 0.04, som: "shimmer-whoosh", vol: 0.15, nota: "seta circular GIRA JUNTO em volta da colher", dur: 0.9 },
  // L05
  corte(PL(5), 0, "close da cabeça achatada cortando o sorvete"), corte(S(5, 1), 3, "corte translúcido: os pedaços entram no sorvete"), toque(S(5, 1) + 0.12, "pedaço de cobertura entra no sorvete (1)", 0.1, 0.25), toque(S(5, 1) + 0.5, "pedaço de cobertura entra no sorvete (2)", 0.09, 0.25),
  corte(S(5, 2), 1, "vista de cima: a cobertura se espalha"), toque(M.cobertura, "cobertura: a calda se espalha no sorvete", 0.1, 0.3), corte(S(5, 3), 4, "punch-in na aba plana", 0.12), toque(S(5, 3) + 0.3, "a aba plana empurra a calda", 0.09, 0.25),
  corte(S(5, 4), 2, "split: antes e depois"), clique(S(5, 4) + 0.05, "split antes/depois: cobertura só em cima x misturada", 0.2),
  // L06
  corte(PL(6), 5, "o carimbo sobre a colher girando"), { t: CARIMBO6, som: "impact-movie", vol: 0.36, nota: "Você: carimbo BATEDOR bate sobre a colher girando (impacto curto)", dur: 0.5 },
  corte(S(6, 1), 3, "a silhueta do batedor de vidro"), vidro(ENCAIXA6, "batedor: a silhueta do batedor de vidro encaixa na colher", 0.22, 0.4),
  // L07 (tom mais travado na trilha)
  corte(PL(7), 0, "a máquina com um batedor fixo"), { t: PL(7) + 0.06, som: "whoosh-fast", vol: 0.09, nota: "o batedor fixo no lugar da colher (baixinho)", dur: 0.45 },
  corte(S(7, 1), 2, "o batedor fixo entra no copo"), corte(S(7, 2), 4, "sorvete grudado no batedor"), toque(S(7, 2) + 0.2, "o sorvete pinga do batedor", 0.07, 0.25),
  corte(S(7, 3), 1, "o jato de água"), { t: S(7, 3) + 0.04, som: "whoosh-windy", vol: 0.13, nota: "jato de água e bolhas lavando o batedor (baixo)", dur: 0.85 },
  corte(S(7, 4), 5, "a fila de copos cresce"), ...FILA7.slice(0, 2).map((t, i) => clique(t, `entra outro copo na fila (${i + 1})`, 0.16)),
  corte(S(7, 5), 3, "o ciclo lavar–sujar, mais rápido"), ...CICLOS7.map((t, i) => clique(t, `ciclo lavar–sujar ${i + 1}`, 0.22)), ...CICLOS7.map((t, i) => ({ t: t + 0.04, som: "whoosh-windy", vol: 0.09, nota: `jato de água do ciclo ${i + 1} (curto)`, dur: 0.35 })),
  corte(S(7, 6), 0, "corte seco: a colher de plástico no copo", 0.12), vidro(CARIMBO7, "sorvete: carimbo SEM LAVAR", 0.32, 0.5),
  // L08 (a trilha cai à metade; depois quase só a ambiência)
  corte(PL(8), 2, "a haste sobe e solta a colher", 0.08), clique(SOLTA8, "máquina: clique do desencaixe — a haste solta a colher", 0.3),
  corte(S(8, 1), 5, "a colher sai do copo", 0.08), corte(S(8, 2), 4, "a colher gira 180°", 0.07), corte(S(8, 3), 1, "o cartão MEXER", 0.07), { t: VIRA8, som: "whoosh-air", vol: 0.16, nota: "mexer: o cartão MEXER vira e mostra COMER", dur: 0.5 },
  corte(S(8, 4), 3, "a colher pega uma porção", 0.07), corte(S(8, 5), 0, "close da porção na colher", 0.07), toque(S(8, 5) + 0.12, "brilho na porção de sorvete com calda", 0.1, 0.3),
  { t: HIT - 0.62, som: "riser-short", vol: 0.16, nota: "subida curta antes da revelação (o túnel vai acender)", dur: 0.6 },
  // L09
  { t: HIT, som: "impact-trailer", vol: 1.0, nota: "O: REVELAÇÃO — a haste entra e o túnel todo acende em ciano (o hit mais alto do vídeo)" }, { t: HIT, som: "whoosh-tunnel", vol: 0.16, nota: "O: a trilha volta cheia", dur: 0.8 },
  corte(S(9, 1), 4, "close na boca do cabo oco"), corte(S(9, 2), 1, "o pulso ciano"), { t: S(9, 2) + 0.03, som: "shimmer-whoosh", vol: 0.18, nota: "pulso ciano percorre o cabo de ponta a ponta", dur: 0.8 },
  largo(S(9, 3), "zoom out: a colher inteira com o túnel iluminado", 0.14), { t: HIT2, som: "impact-movie", vol: 0.4, nota: "pega: hit final da revelação (abaixo do hit principal)", dur: 0.7 },
  // L10
  corte(PL(10), 3, "o carimbo DEFEITO"), vidro(CAR_DEF, "defeito: carimbo DEFEITO (curto)", 0.26, 0.3), { t: RISCO_DEF, som: "whoosh-fast", vol: 0.1, nota: "risco por cima de DEFEITO", dur: 0.25 },
  corte(S(10, 1), 5, "o carimbo ENFEITE"), vidro(CAR_ENF, "enfeite: carimbo ENFEITE (curto)", 0.26, 0.3), { t: RISCO_ENF, som: "whoosh-fast", vol: 0.1, nota: "risco por cima de ENFEITE", dur: 0.25 },
  corte(S(10, 2), 0, "o carimbo ENCAIXE"), vidro(CAR_ENC, "É: carimbo ENCAIXE, grande, sem risco", 0.36, 0.5), clique(CAR_ENC, "É: o clique do encaixe junto do carimbo", 0.3),
  corte(S(10, 3), 2, "vista explodida: haste e cabo"), toque(S(10, 3) + 0.1, "a haste e o cabo se separam", 0.12, 0.3), toque(JUNTA10, "a haste e o cabo se juntam de novo", 0.14, 0.3),
  // L11
  corte(PL(11), 3, "corte seco: outro copo, outra colher já girando", 0.14, "whoosh-swoosh"),
  // depois do corte seco do loop: sem som extra
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)),
  ...Object.entries(M).map(([k, v]) => E(v, "estado", k)), ...FILA7.map((t) => E(t, "entra", "copo")), E(CARIMBO1, "zoom-punch", "OCA"), E(CARIMBO6, "zoom-punch", "BATEDOR"), E(CARIMBO7, "zoom-punch", "SEM LAVAR"), E(HIT, "zoom-punch", "revelação"), E(CAR_ENC, "zoom-punch", "ENCAIXE"),
];
