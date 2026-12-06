// Tempos do Short "pontos" ("Como funcionam os PONTOS na pele?"): TUDO sai de public/pontos/voice.json (narração do
// Luciano) pelo kit (src/kit/lib/voz.ts). 12 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; os sub-cortes são divisões iguais do plano (roteiro do Studio) e os auges caem no t0 de palavras.
// Nunca segundo chutado. SEM CTA em ponto nenhum. O último quadro emenda no frame 0.
import vozJson from "../../../public/pontos/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1491; // 49,700 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);
const quadro = (s: number) => Math.round(s * FPS) / FPS;

export const NL = 12;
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
/** início (s) do plano da linha n (n = 13 → fim do vídeo) */
export const PL = (n: number) => (n > NL ? TL : PLANOS[pid(n)]);

// ---------- sub-cortes: divisões iguais de cada plano (quantidade pedida no roteiro) ----------
export const SUBN = [6, 6, 4, 4, 6, 5, 5, 5, 5, 4, 5, 3];
/** início (s, no quadro) do sub-corte i (0 = o próprio corte da linha) da linha n */
export const S = (n: number, i: number) => (i <= 0 ? PL(n) : i >= SUBN[n - 1] ? PL(n + 1) : quadro(PL(n) + ((PL(n + 1) - PL(n)) * i) / SUBN[n - 1]));
export const SUB: Record<string, number> = Object.fromEntries(ids.flatMap((n) => Array.from({ length: SUBN[n - 1] - 1 }, (_, i) => [`s${String(n).padStart(2, "0")}${"bcdef"[i]}`, S(n, i + 1)])));

// ---------- momentos de ação (s): t0 de palavras ----------
export const M = {
  pontos1: P(1, 3), pele1: P(1, 5), fecha1: P(1, 7), nao1: P(1, 9), ponto1: P(1, 12), fecha1b: P(1, 14),
  agulha2: P(2, 1), passa2: P(2, 2), duas: P(2, 4), corte2: P(2, 7), fio2: P(2, 10), puxa: P(2, 11), outra: P(2, 15),
  ponto3: P(3, 2), coisa: P(3, 6), segurar: P(3, 7),
  fecha4: P(4, 1), verdade: P(4, 3), seu: P(4, 6), corpo4: P(4, 7),
  sangue: P(5, 2), tampa: P(5, 5), celulas: P(5, 8), defesa: P(5, 10), limpam: P(5, 11), local: P(5, 13),
  chegam: P(6, 1), fios: P(6, 2), colageno: P(6, 4), costuram: P(6, 6), lado: P(6, 8), outro: P(6, 10),
  cima: P(7, 1), pele7: P(7, 3), nova: P(7, 4), cobre: P(7, 5), beiras7: P(7, 7), meio: P(7, 9),
  ponto8: P(8, 1), nao8: P(8, 2), cura: P(8, 3), nada: P(8, 4), ele: P(8, 5), deixa: P(8, 7), pertinho: P(8, 10),
  dias: P(9, 1), semanas: P(9, 3), corpo9: P(9, 5), segura9: P(9, 8), sozinho: P(9, 9),
  ponto10: P(10, 1), sai: P(10, 2), fica: P(10, 4), linha: P(10, 7), cicatriz: P(10, 9),
  quem: P(11, 0), fechou: P(11, 1), voce: P(11, 5), ponto11: P(11, 7), ajudante: P(11, 10),
  agulha12: P(12, 2), passando: P(12, 5), novo: P(12, 7),
} as const;

/** L01 e: o carimbo NÃO É O PONTO cai em "não" */
export const CARIMBO1 = Math.max(S(1, 4) + 0.06, M.nao1);
/** L03 d: o carimbo SÓ SEGURA cai em "segurar" */
export const CARIMBO3 = Math.max(S(3, 3) + 0.03, M.segurar);
/** L08 a: o carimbo NÃO CURA cai sobre o fio logo depois de "ponto" (ainda no primeiro sub-corte) */
export const CARIMBO8 = M.ponto8 + 0.1;
/** L10 a: a tesourinha corta o fio em "ponto" */
export const CORTA = M.ponto10 + 0.12;
/** L11: o hit mais alto do vídeo na primeira palavra da revelação; o carimbo QUEM FECHOU: VOCÊ; o hit final em "ajudante" */
export const HIT = T(11);
export const CARIMBO11 = S(11, 1) + 0.1;
export const HIT2 = M.ajudante;
/** L03 c: os três pontos da fileira entram um a um */
export const FILA3 = [0, 1, 2].map((i) => S(3, 2) + 0.06 + 0.2 * i);

export const GANCHO = { texto: "A PELE SE FECHA", ate: PL(2), volta: S(12, 2) };
/** textos de tela (caixa escura na faixa do título); `sub` = segunda linha (caixa menor logo abaixo) */
export const TEXTOS: { texto: string; de: number; ate: number; sub?: string }[] = [
  { texto: "DUAS BEIRAS", de: S(2, 5), ate: PL(3) },
  { texto: "SEU", de: S(4, 3), ate: M.corpo4 },
  { texto: "SEU CORPO", de: M.corpo4, ate: PL(5) },
  { texto: "TAMPA · LIMPEZA", de: S(5, 5), ate: PL(6) },
  { texto: "COSTURA POR DENTRO", de: S(6, 4), ate: PL(7) },
  { texto: "PELE NOVA", de: S(7, 4), ate: PL(8) },
  { texto: "TRABALHO DO CORPO", de: S(8, 3), ate: S(8, 4) },
  { texto: "SÓ APROXIMA", de: S(8, 4), ate: PL(9) },
  { texto: "DIAS OU SEMANAS", de: S(9, 4), ate: PL(10) },
  { texto: "CICATRIZ", de: S(10, 3), ate: PL(11) },
  { texto: "QUEM FECHOU: VOCÊ", de: S(11, 4), ate: PL(12), sub: "O PONTO: AJUDANTE" },
];
/** L01 f: segunda linha sob o gancho ("A PELE SE FECHA · NÃO É O PONTO") */
export const SUB_GANCHO = { texto: "NÃO É O PONTO", de: S(1, 5), ate: PL(2) };

// ---------- trilha (scripts/som_pontos.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(5), PL(6), PL(7), PL(8), PL(9)], esvazia: PL(9), cai: PL(10), quase: S(10, 2), revela: HIT, hit: HIT, loop: PL(12) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy", "whoosh-air", "whoosh-tunnel"];
const corte = (t: number, i: number, nota: string, vol = 0.1, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % 6], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.5 });
const toque = (t: number, nota: string, vol = 0.16, dur = 0.4): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur });
const clique = (t: number, nota: string, vol = 0.24): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
const largo = (t: number, nota: string, vol = 0.11): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: "whoosh-tunnel", vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.7 });
export const SFX: Sfx[] = [
  // L01
  { t: 0, som: "whoosh-swoosh", vol: 0.5, nota: "frame 0: a agulha cruza as duas beiras (whoosh de abertura)", dur: 0.7 }, { t: 0, som: "impact-movie", vol: 0.32, nota: "frame 0: impacto curto no furo da agulha", dur: 0.5 },
  { t: 0.12, som: "riser-short", vol: 0.1, nota: "o fio estica e puxa a pele (baixo)", dur: 0.7 },
  corte(S(1, 1), 0, "push-in na ponta da agulha saindo", 0.15), corte(S(1, 2), 2, "plano rasante: o fio desliza", 0.13), { t: S(1, 2) + 0.08, som: "riser-short", vol: 0.1, nota: "o fio desliza pela beira e estica", dur: 0.7 },
  corte(S(1, 3), 4, "close das duas beiras caminhando"), corte(S(1, 4), 1, "o carimbo sobre o fio"), { t: CARIMBO1, som: "glass-hit", vol: 0.42, nota: "não: carimbo NÃO É O PONTO cai sobre o fio (impacto curto)", dur: 0.5 },
  largo(S(1, 5), "whip pan: a fatia inteira à vista", 0.15), clique(S(1, 5) + 0.06, "texto A PELE SE FECHA · NÃO É O PONTO", 0.18),
  // L02
  corte(PL(2), 5, "vista lateral: o corte em V aberto"), corte(S(2, 1), 0, "a agulha entra na beira esquerda", 0.09), { t: M.passa2, som: "whoosh-fast", vol: 0.1, nota: "passa: a agulha entra por baixo da superfície (baixinho)", dur: 0.4 },
  corte(S(2, 2), 3, "a agulha cruza o vão como ponte"), { t: S(2, 2) + 0.08, som: "whoosh-air", vol: 0.1, nota: "a agulha cruza o vão, o fio atrás", dur: 0.5 },
  corte(S(2, 3), 2, "a agulha sai pela beira direita"), { t: S(2, 3) + 0.1, som: "whoosh-fast", vol: 0.1, nota: "a agulha sai pela beira direita (baixinho)", dur: 0.4 }, { t: M.fio2, som: "riser-short", vol: 0.1, nota: "fio: o fio desliza pelo túnel", dur: 0.6 },
  corte(S(2, 4), 4, "o puxão"), { t: M.puxa, som: "riser-short", vol: 0.14, nota: "puxa: o fio estica e as beiras se aproximam", dur: 0.8 },
  corte(S(2, 5), 1, "plano de cima: o nó"), clique(S(2, 5) + 0.22, "o laço aperta num nó", 0.3), clique(M.outra, "outra: etiqueta DUAS BEIRAS", 0.16),
  // L03
  corte(PL(3), 3, "close do nó travado"), clique(PL(3) + 0.12, "o nó trava", 0.26), corte(S(3, 1), 5, "as setas de força"), toque(S(3, 1) + 0.08, "as setas apontam para dentro (1)", 0.12, 0.25), toque(S(3, 1) + 0.4, "as setas apontam para dentro (2)", 0.1, 0.25),
  largo(S(3, 2), "zoom out: três pontos em fila"), ...FILA3.map((t, i) => clique(t, `ponto ${i + 1} da fileira`, 0.2)), corte(S(3, 3), 0, "a câmera desliza pela fileira"), { t: CARIMBO3, som: "glass-hit", vol: 0.3, nota: "segurar: carimbo SÓ SEGURA", dur: 0.5 },
  // L04
  corte(PL(4), 2, "a fatia fica translúcida"), toque(PL(4) + 0.1, "as camadas ganham brilho por dentro", 0.12), corte(S(4, 1), 4, "o pulso menta nas beiras"), { t: S(4, 1) + 0.04, som: "shimmer-whoosh", vol: 0.14, nota: "um pulso de luz menta nasce nas duas beiras (baixo)", dur: 1.0 },
  corte(S(4, 2), 1, "close na linha do corte"), toque(S(4, 2) + 0.15, "partículas menta sobem pelas bordas", 0.1, 0.3), corte(S(4, 3), 5, "a etiqueta"), { t: Math.max(S(4, 3) + 0.04, M.seu), som: "glass-hit", vol: 0.24, nota: "seu: etiqueta SEU CORPO", dur: 0.45 },
  // L05
  corte(PL(5), 3, "close do vão"), toque(PL(5) + 0.14, "o gel enche o fundo do corte", 0.14), corte(S(5, 1), 0, "a tampa endurece"), toque(M.sangue, "sangue: a tampa de gel endurece, brilho de vidro", 0.16),
  corte(S(5, 2), 2, "as células de defesa chegam"), ...[0, 1, 2].map((i) => toque(S(5, 2) + 0.12 + 0.24 * i, `esfera de defesa rola até a tampa (${i + 1})`, 0.1, 0.25)), corte(S(5, 3), 4, "uma esfera engole um grão"),
  toque(M.celulas + 0.12, "a esfera engole o grão de poeira (pulso curto)", 0.18, 0.3), { t: S(5, 4) - 3 / FPS, som: "whoosh-tunnel", vol: 0.09, nota: "transição: órbita rápida sobre o vão (começa 3 quadros antes do corte)", dur: 0.8 },
  toque(M.limpam, "limpam: as esferas limpam em volta (1)", 0.1, 0.25), toque(M.limpam + 0.3, "limpam: as esferas limpam em volta (2)", 0.09, 0.25), corte(S(5, 5), 1, "whip: a tampa pronta"), clique(S(5, 5) + 0.05, "etiqueta TAMPA · LIMPEZA", 0.18),
  // L06
  corte(PL(6), 5, "os fios de colágeno crescem"), { t: PL(6) + 0.08, som: "shimmer-whoosh", vol: 0.15, nota: "os fios menta crescem do fundo do corte", dur: 1.1 }, corte(S(6, 1), 3, "macro dos fios cruzando"), toque(M.fios, "fios: a trama se entrelaça", 0.12),
  corte(S(6, 2), 0, "o fio do ponto por cima, a trama por baixo"), toque(M.colageno + 0.2, "a trama menta aparece por baixo do ponto", 0.1), { t: S(6, 3) - 3 / FPS, som: "whoosh-tunnel", vol: 0.09, nota: "transição: órbita de 120° sobre a trama (começa 3 quadros antes do corte)", dur: 0.8 },
  corte(S(6, 4), 2, "punch-in na ligação", 0.13), clique(S(6, 4) + 0.05, "etiqueta COSTURA POR DENTRO", 0.18),
  // L07
  corte(PL(7), 4, "vista de cima: a pele nova"), { t: PL(7) + 0.08, som: "whoosh-air", vol: 0.11, nota: "a pele nova avança das duas beiras (baixo)", dur: 0.7 }, corte(S(7, 1), 1, "close na frente da pele nova"), { t: S(7, 1) + 0.1, som: "whoosh-air", vol: 0.09, nota: "a frente avança sobre a trama", dur: 0.6, ini: 0.2 },
  corte(S(7, 2), 3, "as duas frentes se encontram"), toque(S(7, 3) - 0.22, "as frentes se encontram no meio (brilho curto)", 0.2), corte(S(7, 3), 5, "plano lateral: a camada cobre a trama"), largo(S(7, 4), "recuo: a superfície lisa de novo"), clique(S(7, 4) + 0.05, "etiqueta PELE NOVA", 0.18),
  // L08
  corte(PL(8), 0, "o carimbo sobre o fio"), { t: CARIMBO8, som: "glass-hit", vol: 0.34, nota: "ponto: carimbo NÃO CURA cai sobre o fio", dur: 0.5 }, corte(S(8, 1), 2, "split: com ponto e sem ponto"), clique(S(8, 1) + 0.05, "o split aparece", 0.16), clique(S(8, 1) + 0.3, "a régua de vidro mede os dois", 0.14),
  corte(S(8, 2), 4, "close do split"), toque(S(8, 2) + 0.12, "partículas menta: poucas de um lado, muitas do outro", 0.1), corte(S(8, 3), 1, "as duas barras"), clique(S(8, 3) + 0.1, "a barra curta para", 0.2), clique(S(8, 3) + 0.5, "a barra comprida para", 0.22),
  corte(S(8, 4), 3, "volta à fatia com o ponto"), clique(M.pertinho, "pertinho: etiqueta SÓ APROXIMA", 0.18),
  // L09
  corte(PL(9), 5, "o calendário"), { t: PL(9) + 0.05, som: "riser-short", vol: 0.12, nota: "o calendário vira folhas rápido (baixo)", dur: 0.7 }, corte(S(9, 1), 0, "a trama amadurece"), toque(S(9, 1) + 0.15, "a trama fica firme: o menta vira bege", 0.1),
  corte(S(9, 2), 2, "close da trama firme, o fio frouxo"), corte(S(9, 3), 4, "o calendário mostra SEMANAS"), { t: S(9, 3) + 0.03, som: "riser-short", vol: 0.1, nota: "as folhas viram até SEMANAS", dur: 0.6 },
  corte(S(9, 4), 1, "as pinças puxam as beiras"), clique(S(9, 4) + 0.1, "pinça 1 prende a beira", 0.2), clique(S(9, 4) + 0.26, "pinça 2 prende a beira", 0.2), clique(M.sozinho, "sozinho: o tecido segura", 0.16),
  // L10 (a trilha cai à metade; depois quase só a ambiência)
  corte(PL(10), 3, "close do nó e a tesourinha", 0.08), { t: CORTA, som: "glass-hit", vol: 0.22, nota: "ponto: a tesourinha de vidro corta o fio (curto)", dur: 0.25 }, corte(S(10, 1), 5, "o fio sai pelo túnel", 0.08), { t: S(10, 1) + 0.06, som: "whoosh-air", vol: 0.12, nota: "o fio sai deslizando e enrola", dur: 0.7 },
  corte(S(10, 2), 0, "a pele: só uma linha", 0.07), corte(S(10, 3), 2, "close da cicatriz", 0.07), clique(M.cicatriz, "cicatriz: etiqueta CICATRIZ", 0.14),
  // L11
  { t: HIT, som: "impact-trailer", vol: 1.0, nota: "Quem: REVELAÇÃO — o pulso menta percorre a cicatriz (o hit mais alto do vídeo)" }, { t: HIT, som: "whoosh-tunnel", vol: 0.16, nota: "Quem: a fatia inteira, o corte fechado; a trilha volta cheia", dur: 0.8 },
  corte(S(11, 1), 4, "o carimbo grande"), { t: CARIMBO11, som: "glass-hit", vol: 0.34, nota: "carimbo QUEM FECHOU: VOCÊ", dur: 0.5 }, corte(S(11, 2), 1, "a prateleira de vidro"), toque(S(11, 2) + 0.12, "o fio solto na prateleira, etiqueta AJUDANTE", 0.18),
  corte(S(11, 3), 3, "órbita lenta sobre a fatia fechada", 0.08), corte(S(11, 4), 5, "o hit final"), { t: HIT2, som: "impact-movie", vol: 0.4, nota: "ajudante: hit final da revelação (abaixo do hit principal)", dur: 0.7 }, { t: HIT2, som: "glass-hit", vol: 0.2, nota: "ajudante: texto QUEM FECHOU: VOCÊ · O PONTO: AJUDANTE", dur: 0.4 },
  // L12
  corte(PL(12), 3, "corte seco: uma fatia nova, a agulha descendo", 0.14, "whoosh-swoosh"), corte(S(12, 1), 0, "push-in na agulha cruzando as beiras", 0.1),
  // último sub-corte (volta ao frame 0): corte seco, sem som extra
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)),
  ...Object.entries(M).map(([k, v]) => E(v, "estado", k)), ...FILA3.map((t) => E(t, "entra", "ponto")), E(CARIMBO1, "zoom-punch", "NÃO É O PONTO"), E(CARIMBO3, "zoom-punch", "SÓ SEGURA"), E(CARIMBO8, "zoom-punch", "NÃO CURA"), E(HIT, "zoom-punch", "revelação"), E(CARIMBO11, "zoom-punch", "QUEM FECHOU"),
];
