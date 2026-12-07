// Tempos do Short "farpa" ("Por que a FARPA sai sozinha do seu dedo?"): TUDO sai de public/farpa/voice.json (narração
// do Will) pelo kit (src/kit/lib/voz.ts). 17 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; os sub-cortes são divisões iguais do plano (roteiro do Studio) e os auges caem no t0 de palavras.
// Nunca segundo chutado. SEM CTA em ponto nenhum. O último quadro emenda no frame 0.
import vozJson from "../../../public/farpa/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1519; // 50,633 s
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

export const NL = 17;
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
/** início (s) do plano da linha n (n = 18 → fim do vídeo) */
export const PL = (n: number) => (n > NL ? TL : PLANOS[pid(n)]);

// ---------- sub-cortes: divisões iguais de cada plano (quantidade pedida no roteiro) ----------
export const SUBN = [4, 3, 4, 3, 4, 4, 4, 4, 4, 3, 3, 4, 4, 3, 4, 5, 2];
/** início (s, no quadro) do sub-corte i (0 = o próprio corte da linha) da linha n */
export const S = (n: number, i: number) => (i <= 0 ? PL(n) : i >= SUBN[n - 1] ? PL(n + 1) : quadro(PL(n) + ((PL(n + 1) - PL(n)) * i) / SUBN[n - 1]));
export const SUB: Record<string, number> = Object.fromEntries(ids.flatMap((n) => Array.from({ length: SUBN[n - 1] - 1 }, (_, i) => [`s${String(n).padStart(2, "0")}${"bcdefg"[i]}`, S(n, i + 1)])));

// ---------- momentos de ação (s): t0 de palavras ----------
export const M = {
  dedo: P(1, 2), expulsando: P(1, 4), farpa1: P(1, 6), veja: P(1, 7), como: P(1, 8),
  corpo2: P(2, 1), farpa2: P(2, 3), invasor: P(2, 6),
  manda: P(3, 1), soldados: P(3, 2), celulas3: P(3, 4), brancas3: P(3, 5), sangue: P(3, 7),
  nao4: P(4, 2), desmanchar: P(4, 4), madeira: P(4, 5),
  juntar: P(5, 4), bolinha5: P(5, 6), pus5: P(5, 8), volta5: P(5, 10),
  pus6: P(6, 1), celulas6: P(6, 5), morreram: P(6, 8), luta: P(6, 10),
  ocupa: P(7, 1), bolinha7: P(7, 5), incha: P(7, 6), aperta: P(7, 8), pele7: P(7, 10),
  pressao: P(8, 1), caminho: P(8, 4), facil1: P(8, 6), facil2: P(8, 10), cima8: P(8, 13),
  pouco: P(9, 0), farpa9: P(9, 4), sobe: P(9, 5), superficie: P(9, 9),
  segunda: P(10, 3), forca10: P(10, 4), baixo10: P(10, 7),
  camada: P(11, 1), renova: P(11, 7), todo: P(11, 10),
  novas: P(12, 1), nascem: P(12, 2), empurram: P(12, 5), velhas: P(12, 7), cima12: P(12, 9),
  rasa: P(13, 2), esteira: P(13, 4), basta: P(13, 8), tirar: P(13, 10),
  nem14: P(14, 1), toda: P(14, 2), sai14: P(14, 4), sozinha: P(14, 5),
  funda: P(15, 3), suja: P(15, 5), infeccao: P(15, 9), verdade: P(15, 11),
  certo: P(16, 2), duas: P(16, 4), forcas: P(16, 5), pus16: P(16, 7), dentro16: P(16, 9), pele16: P(16, 12), nova16: P(16, 13), baixo16: P(16, 15),
  outra: P(17, 3), farpa17: P(17, 4), subindo: P(17, 5),
} as const;

/** L01 b: a farpa sobe um degrau (ponta do dedo inteira); L01 d: o carimbo VEJA COMO em "Veja" */
export const DEGRAU1 = S(1, 1) + 0.16;
export const VEJA1 = Math.max(S(1, 3) + 0.04, M.veja);
/** L02 a: a farpa entra (replay rápido) e bate no fundo; L02 c: três ondas coral e o carimbo INVASOR em "invasor" */
export const ENTRA2 = PL(2) + 0.05, BATE2 = PL(2) + 0.36;
export const CARIMBO2 = Math.max(S(2, 2) + 0.05, M.invasor);
export const ONDAS2 = [S(2, 2) + 0.02, S(2, 2) + 0.2, S(2, 2) + 0.38];
/** L03: as células brancas saem do vaso em fila (3 quadros entre uma e outra); L03 d: o braço toca a farpa em "sangue" */
export const SAIDA3 = PL(3) + 0.06, FILA3 = 3 / FPS;
export const TOQUE3 = Math.max(S(3, 3) + 0.14, M.sangue + 0.1);
/** L04 a: gotinhas sobre a madeira; L04 c: o X coral em "madeira" */
export const GOTAS4 = [PL(4) + 0.14, PL(4) + 0.34, PL(4) + 0.54];
export const X4 = Math.max(S(4, 2) + 0.05, M.madeira);
/** L05: o anel fecha até o 2º sub-corte; a bolinha infla (mola 0,8) logo depois; as gotas se juntam em "bolinha" */
export const INFLA5 = S(5, 1) + 0.1;
export const JUNTA5 = S(5, 2) + 0.06;
/** L06 b: as células murcham uma a uma (em "células"); L06 d: recuo */
export const MORRE6 = S(6, 1) + 0.04;
/** L07 a: três pulsos da bolinha; L07 b: as setas manteiga saem */
export const PULSOS7 = [PL(7) + 0.1, PL(7) + 0.36, PL(7) + 0.62];
export const SETAS7 = S(7, 1) + 0.06;
/** L08 a: as setas dos lados e de baixo batem nas camadas grossas (X em cada); L08 b: as de cima passam */
export const BATIDAS8 = [PL(8) + 0.3, PL(8) + 0.45, PL(8) + 0.6];
export const PASSA8 = S(8, 1) + 0.08;
export const PUNCH8 = Math.max(S(8, 3) + 0.06, M.cima8 - 0.1);
/** L09 b: a farpa sobe em três degraus; L09 c: a ponta encosta na camada de cima */
export const DEGRAUS9 = [S(9, 1) + 0.1, S(9, 1) + 0.33, S(9, 1) + 0.56];
export const TOCA9 = S(9, 2) + 0.3;
/** L10 b: carimbo SEGUNDA FORÇA em "força" */
export const CARIMBO10 = Math.max(S(10, 1) + 0.05, M.forca10);
/** L12 a: a célula se divide em "novas"; L12 b: o dominó sobe a coluna */
export const DIVIDE12 = Math.max(PL(12) + 0.28, M.novas);
export const DOMINO12 = S(12, 1) + 0.1;
/** L13 c: a farpa rasa se solta no topo */
export const SOLTA13 = S(13, 2) + 0.16;
/** L14 a: carimbo NEM TODA em "nem" (a música dá o solavanco aqui) */
export const CARIMBO14 = Math.max(PL(14) + 0.08, M.nem14);
/** L16: o hit mais alto na primeira palavra da revelação; setas (a 2ª 9 quadros depois do corte); etiquetas batem nas palavras */
export const HIT = T(16);
export const SETA_PUS = S(16, 1) + 0.05, SETA_PELE = S(16, 2) + 9 / FPS;
export const BATE_PUS = M.pus16, BATE_PELE = M.pele16;
export const DEGRAU16 = Math.max(S(16, 3) + 0.3, M.pele16);
export const SALTO16 = S(16, 4) + 0.12;
/** L17 a: a ponta da outra farpa aparece em "outra" */
export const PONTA17 = Math.max(PL(17) + 0.2, M.outra - 0.25);

/** re-edição v2 (densidade): zoom-punches extras no trecho 8–24 s, todos em t0 de palavra ou no auge de uma ação já marcada */
export const PUNCH4 = M.nao4, PUNCH5 = INFLA5 + 0.3, PUNCH7B = M.bolinha7, PUNCH7D = M.pele7, PUNCH8B = M.facil1;

/** re-edição v3 (densidade de 22 s até o fim): uma troca clara (zoom-punch + ângulo) dentro de cada sub-plano longo,
 *  sempre em t0 de palavra — exceções: p15b = fim de "suja," e p15d = início do respiro de 0,3 s antes do hit */
export const V3 = {
  p8c: M.facil2, p10a: M.segunda, p10b: P(10, 5), p10c: M.baixo10, p11a: P(11, 3), p11b: M.renova, p11c: M.todo,
  p12a: M.novas, p12b: P(12, 3), p12c: P(12, 6), p12d: M.cima12, p13a: M.rasa, p13b: M.esteira, p13c: M.basta, p13d: P(13, 11),
  p15a: M.funda, p15b: VOZ[14].palavras[5].t1, p15c: M.infeccao, p15d: HIT - 0.3,
  p16a: M.certo, p16b: M.forcas, p16c: M.pus16, p16d: DEGRAU16, p16e: M.baixo16, p17a: PONTA17, p17z: M.subindo,
} as const;

export const GANCHO = { texto: "SEU DEDO EXPULSA A FARPA", ate: PL(2), volta: S(17, 1) };
/** textos de tela (caixa escura na faixa do título) */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "CÉLULAS BRANCAS", de: S(3, 3), ate: PL(4) },
  { texto: "MADEIRA NÃO DESMANCHA", de: S(4, 2), ate: PL(5) },
  { texto: "BOLINHA DE PUS", de: S(5, 3), ate: PL(6) },
  { texto: "CÉLULAS QUE MORRERAM", de: S(6, 3), ate: PL(7) },
  { texto: "INCHA E APERTA", de: S(7, 3), ate: PL(8) },
  { texto: "CAMINHO FÁCIL: PRA CIMA", de: S(8, 3), ate: PL(9) },
  { texto: "SOBE", de: S(9, 3), ate: PL(10) },
  { texto: "PELE SE RENOVA", de: S(11, 2), ate: PL(12) },
  { texto: "ESTEIRA DE PELE", de: S(12, 3), ate: PL(13) },
  { texto: "RASA: SAI SÓ", de: S(13, 3), ate: PL(14) },
  { texto: "NEM TODA SAI", de: S(14, 2), ate: PL(15) },
  { texto: "FUNDA OU SUJA: RISCO", de: S(15, 3), ate: PL(16) },
  { texto: "PUS + PELE NOVA", de: S(16, 4), ate: PL(17) },
];

// ---------- trilha (scripts/som_farpa.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(5), PL(6), PL(7), PL(8), PL(9)], viva: PL(10), solavanco: CARIMBO14, cai: PL(14), quase: PL(15), revela: HIT, hit: HIT, loop: PL(17) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy", "whoosh-air", "whoosh-tunnel"];
const corte = (t: number, i: number, nota: string, vol = 0.1, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % 6], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.5 });
const toque = (t: number, nota: string, vol = 0.14, dur = 0.35): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur });
const clique = (t: number, nota: string, vol = 0.22): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
const largo = (t: number, nota: string, vol = 0.11): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: "whoosh-tunnel", vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.7 });
const vidro = (t: number, nota: string, vol = 0.3, dur = 0.45): Sfx => ({ t, som: "glass-hit", vol, nota, dur });
const coracao = (t: number, nota: string, vol = 0.3): Sfx => ({ t, som: "heartbeat-single", vol, nota, dur: 0.4 });
export const SFX: Sfx[] = [
  // L01
  { t: 0, som: "whoosh-fast", vol: 0.5, nota: "frame 0: a farpa já subindo no corte de vidro (whoosh de abertura)", dur: 0.6 }, { t: 1 / FPS, som: "impact-movie", vol: 0.26, nota: "frame 0: impacto baixo, 1 quadro depois do ataque", dur: 0.5 },
  largo(S(1, 1), "a ponta do dedo inteira em corte", 0.15), clique(DEGRAU1, "a farpa sobe um degrau", 0.2),
  corte(S(1, 2), 2, "close da bolinha manteiga pulsando", 0.12), coracao(S(1, 2) + 0.12, "a bolinha pulsa na base da farpa (abafado)", 0.22),
  corte(S(1, 3), 4, "punch-in: a pele se abre sobre a ponta"), vidro(VEJA1, "Veja: carimbo VEJA COMO", 0.26, 0.4),
  // L02
  corte(PL(2), 0, "replay: a farpa entra pela pele", 0.13), { t: BATE2, som: "impact-movie", vol: 0.24, nota: "a farpa entra e para no fundo (baixo)", dur: 0.5 },
  corte(S(2, 1), 5, "close: capilares coral se abrem"), toque(S(2, 1) + 0.18, "os capilares coral se abrem em volta da farpa", 0.1, 0.3),
  corte(S(2, 2), 3, "o alarme"), { t: ONDAS2[0], som: "shimmer-whoosh", vol: 0.12, nota: "três ondas coral de alarme partem da farpa (baixo)", dur: 0.8 }, vidro(CARIMBO2, "invasor: carimbo INVASOR", 0.4, 0.5),
  // L03
  corte(PL(3), 1, "corte lateral do vaso sanguíneo"), { t: SAIDA3, som: "whoosh-air", vol: 0.13, nota: "as células brancas saem do vaso em fila", dur: 0.7 },
  corte(S(3, 1), 2, "travelling rente seguindo a primeira célula"), toque(S(3, 1) + 0.15, "a célula atravessa a parede do vaso", 0.1, 0.3), toque(S(3, 1) + 0.47, "as células rolam pelo tecido", 0.08, 0.3),
  largo(S(3, 2), "plano largo: as células correm até a farpa", 0.12), toque(S(3, 2) + 0.2, "célula chegando (1)", 0.08, 0.25), toque(S(3, 2) + 0.52, "célula chegando (2)", 0.08, 0.25),
  corte(S(3, 3), 4, "close: a célula estica um braço"), toque(TOQUE3, "sangue: o braço da célula toca a farpa", 0.18, 0.4),
  // L04
  corte(PL(4), 5, "close: gotinhas sobre a madeira"), ...GOTAS4.map((t, i) => toque(t + 0.16, `gotinha cai na madeira (${i + 1})`, 0.09, 0.22)),
  corte(S(4, 1), 0, "macro das fibras da madeira"), { t: S(4, 1) + 0.12, som: "whoosh-air", vol: 0.07, nota: "a célula escorrega pela madeira sem arranhar (baixinho)", dur: 0.5 },
  corte(S(4, 2), 3, "o X sobre a farpa"), { t: X4, som: "impact-movie", vol: 0.34, nota: "madeira: X coral sobre a farpa (hit seco, curto)", dur: 0.45 },
  // L05 (a trilha começa a crescer)
  corte(PL(5), 1, "as células cercam a farpa"), { t: PL(5) + 0.1, som: "rumble-bass", vol: 0.1, nota: "as células fecham o anel em volta da farpa (curto)", dur: 0.7 },
  corte(S(5, 1), 2, "o líquido manteiga aparece"), { t: INFLA5, som: "shimmer-whoosh", vol: 0.13, nota: "a bolinha começa a inflar (baixo)", dur: 0.8 },
  corte(S(5, 2), 4, "plano lateral: o líquido se junta"), toque(JUNTA5 + 0.2, "as gotas manteiga se juntam numa bolinha só", 0.1, 0.3),
  { t: S(5, 3) - 3 / FPS, som: "whoosh-tunnel", vol: 0.08, nota: "transição: órbita de 90° sobre a bolinha (começa 3 quadros antes do corte; baixinho)", dur: 0.85 }, clique(S(5, 3) + 0.05, "texto BOLINHA DE PUS", 0.13),
  // L06
  corte(PL(6), 3, "zoom para dentro da bolinha", 0.13), corte(S(6, 1), 5, "as células murcham"), toque(MORRE6 + 0.1, "célula murcha (1)", 0.09, 0.3), toque(MORRE6 + 0.38, "célula murcha (2)", 0.08, 0.3),
  corte(S(6, 2), 0, "as células cinza boiam", 0.08), toque(S(6, 2) + 0.3, "célula murcha (3)", 0.07, 0.3), largo(S(6, 3), "recuo rápido: a bolinha cheia", 0.13),
  // L07
  corte(PL(7), 1, "a bolinha incha"), ...PULSOS7.map((t, i) => coracao(t, `pulso ${i + 1} da bolinha (abafado)`, 0.3 + 0.04 * i)),
  corte(S(7, 1), 2, "as setas manteiga saem da bolinha"), { t: SETAS7, som: "riser-short", vol: 0.13, nota: "tensão: as setas de pressão crescem para todos os lados", dur: 0.75 },
  corte(S(7, 2), 4, "a pele comprimida, as fibras esticam"), toque(S(7, 2) + 0.25, "as fibras elásticas esticam", 0.09, 0.3),
  largo(S(7, 3), "plano largo: o calombo na ponta do dedo", 0.12), coracao(S(7, 3) + 0.12, "o calombo levanta a pele (abafado)", 0.2),
  // L08
  corte(PL(8), 5, "as setas tentam os lados e para baixo"), ...BATIDAS8.map((t, i) => ({ t, som: "impact-heartbeat", vol: 0.26, nota: `seta bloqueada ${["à esquerda", "à direita", "embaixo"][i]}: X (curto)`, dur: 0.3 })),
  corte(S(8, 1), 3, "as setas de cima passam"), { t: PASSA8, som: "whoosh-arrow", vol: 0.2, nota: "as setas para cima atravessam a camada fina", dur: 0.6 },
  corte(S(8, 2), 0, "a câmera sobe com as setas", 0.09), corte(S(8, 3), 2, "punch-zoom na seta de cima", 0.12), { t: PUNCH8, som: "whoosh-arrow", vol: 0.16, nota: "cima: a seta de cima (punch)", dur: 0.5 },
  // L09
  corte(PL(9), 4, "a trilha tracejada até a superfície"), toque(PL(9) + 0.25, "a trilha tracejada se desenha", 0.09, 0.3),
  corte(S(9, 1), 1, "a farpa sobe em degraus", 0.08), ...DEGRAUS9.map((t, i) => clique(t, `degrau ${i + 1} da farpa`, 0.24)),
  corte(S(9, 2), 5, "close: a ponta encosta na pele de cima"), toque(TOCA9, "a ponta da farpa levanta a camada de cima", 0.12, 0.3),
  largo(S(9, 3), "plano largo: a farpa mais perto da superfície", 0.12), clique(S(9, 3) + 0.05, "texto SOBE", 0.13),
  // L10 (entra o pulso mais vivo)
  { t: PL(10) - 3 / FPS, som: "whoosh-tunnel", vol: 0.16, nota: "transição: whip-pan descendo pelo corte (começa 3 quadros antes do corte)", dur: 0.8 },
  corte(S(10, 1), 2, "o carimbo SEGUNDA FORÇA"), vidro(CARIMBO10, "força: carimbo SEGUNDA FORÇA", 0.38, 0.5),
  corte(S(10, 2), 0, "macro da base da pele de cima"), toque(S(10, 2) + 0.3, "células novas brotam", 0.1, 0.3),
  // L11
  corte(PL(11), 3, "macro: células empilhadas como tijolos"), corte(S(11, 1), 5, "time-lapse da pele", 0.08), { t: S(11, 1) + 0.04, som: "whoosh-air", vol: 0.1, nota: "time-lapse: as células sobem e achatam (baixo)", dur: 0.85 },
  corte(S(11, 2), 1, "as células do topo se soltam"), toque(S(11, 2) + 0.2, "flocos se soltam do topo", 0.09, 0.3),
  // L12
  corte(PL(12), 4, "close da base: a célula se divide"), clique(DIVIDE12, "novas: a célula se divide em duas", 0.24),
  corte(S(12, 1), 2, "o dominó coluna acima"), toque(DOMINO12 + 0.1, "a célula nova empurra a de cima (1)", 0.1, 0.25), toque(DOMINO12 + 0.36, "a célula nova empurra a de cima (2)", 0.09, 0.25),
  corte(S(12, 2), 0, "vista lateral: as colunas sobem"), toque(S(12, 2) + 0.4, "a esteira de células sobe", 0.08, 0.3),
  corte(S(12, 3), 5, "no topo, a célula velha cai"), toque(S(12, 3) + 0.25, "a célula velha se solta em flocos", 0.09, 0.3),
  // L13
  corte(PL(13), 3, "a farpa rasa na camada de cima"), corte(S(13, 1), 1, "a esteira carrega a farpa"), toque(S(13, 1) + 0.3, "o fio de luz marca o caminho", 0.1, 0.3),
  corte(S(13, 2), 4, "a farpa se solta no topo"), vidro(SOLTA13, "a farpa rasa se solta e cai da pele (baixo)", 0.18, 0.4),
  largo(S(13, 3), "plano largo: a ponta do dedo limpa", 0.11), clique(S(13, 3) + 0.05, "texto RASA: SAI SÓ", 0.13),
  // L14 (solavanco: a trilha cai à metade)
  corte(PL(14), 2, "o carimbo NEM TODA"), { t: CARIMBO14, som: "impact-movie", vol: 0.5, nota: "nem: carimbo NEM TODA (hit seco; a trilha dá o solavanco e cai à metade)", dur: 0.6 },
  corte(S(14, 1), 0, "corte para a farpa funda", 0.08), corte(S(14, 2), 5, "a esteira passa por cima", 0.07),
  // L15 (quase só a ambiência)
  corte(PL(15), 3, "a sujeira entra junto", 0.07), coracao(PL(15) + 0.12, "a sujeira entra com a farpa funda (abafado)", 0.22), { t: PL(15) + 0.2, som: "rumble-bass", vol: 0.08, nota: "a farpa funda e suja (curto)", dur: 0.6 },
  corte(S(15, 1), 1, "a bolinha cresce com a borda coral", 0.07), coracao(S(15, 1) + 0.3, "a bolinha com borda de alerta (abafado)", 0.2),
  corte(S(15, 2), 4, "o tecido em volta pulsa", 0.07), coracao(S(15, 2) + 0.25, "o tecido coral pulsa devagar (abafado)", 0.2),
  corte(S(15, 3), 2, "a ponta do dedo inchada", 0.07), { t: HIT - 0.6, som: "riser-short", vol: 0.14, nota: "subida curta antes da revelação", dur: 0.58 },
  // L16 (revelação: tudo volta junto)
  { t: HIT, som: "impact-trailer", vol: 1.0, nota: "Quando: REVELAÇÃO — volta ao corte da farpa-herói, a luz sobe (o hit mais alto do vídeo)" }, { t: HIT, som: "whoosh-tunnel", vol: 0.15, nota: "Quando: a trilha volta cheia", dur: 0.8 },
  corte(S(16, 1), 5, "a seta PUS"), { t: SETA_PUS, som: "whoosh-arrow", vol: 0.2, nota: "seta manteiga PUS empurra de dentro", dur: 0.5 },
  corte(S(16, 2), 3, "a seta PELE NOVA"), { t: SETA_PELE, som: "whoosh-arrow", vol: 0.2, nota: "seta bege PELE NOVA empurra por baixo (9 quadros depois)", dur: 0.5 },
  corte(S(16, 3), 1, "as duas setas somam"), clique(DEGRAU16, "pele: as duas forças somam, a farpa dá um degrau grande", 0.28),
  corte(S(16, 4), 0, "a farpa pula para fora", 0.12), { t: SALTO16 + 1 / FPS, som: "impact-epic", vol: 0.5, nota: "a farpa pula para fora da pele (1 quadro depois do salto; abaixo do hit da revelação)", dur: 0.9 },
  // L17
  corte(PL(17), 4, "push-in no dedo limpo: outra farpa já sobe", 0.13, "whoosh-swoosh"),
  // corte seco do loop (último plano = pose do frame 0): sem som extra
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)),
  ...Object.entries(M).map(([k, v]) => E(v, "estado", k)), E(VEJA1, "zoom-punch", "VEJA COMO"), E(CARIMBO2, "zoom-punch", "INVASOR"), E(X4, "zoom-punch", "X"), E(CARIMBO10, "zoom-punch", "SEGUNDA FORÇA"), E(CARIMBO14, "zoom-punch", "NEM TODA"), E(HIT, "zoom-punch", "revelação"), E(SALTO16, "zoom-punch", "salto"),
  E(PUNCH4, "zoom-punch", "gotas"), E(PUNCH5, "zoom-punch", "bolinha infla"), E(PUNCH7B, "zoom-punch", "setas"), E(PUNCH7D, "zoom-punch", "calombo"), E(PUNCH8B, "zoom-punch", "setas passam"),
  ...Object.entries(V3).map(([k, v]) => E(v, "zoom-punch", `v3 ${k}`)),
];
