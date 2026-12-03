// Tempos do Short "mosca" ("Como é ser uma MOSCA por 24 horas?"): TUDO sai de public/mosca/voice.json (narração da
// Yasmin) pelo kit (src/kit/lib/voz.ts). 24 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; sub-cortes e auges caem no t0 de palavras. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: o POV da mosca, rente ao chão, com as pontas das patas no rodapé do quadro.
// Cor reservada: âmbar translúcido = só o corpo da mosca (patas, tromba, borda da asa).
import vozJson from "../../../public/mosca/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1722; // 57,400 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
export const T1 = (id: number) => voz.linha(id).t1;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

const ids = Array.from({ length: 24 }, (_, i) => i + 1);
export type IdPlano = `p${string}`;
export const PLANOS: Record<IdPlano, number> = Object.fromEntries(ids.map((i) => [`p${String(i).padStart(2, "0")}`, i === 1 ? 0 : c(T(i))]));
export const ORDEM = Object.keys(PLANOS) as IdPlano[];
export const planoEm = (f: number): IdPlano => {
  let k: IdPlano = "p01";
  ORDEM.forEach((id) => { if (f >= fr(PLANOS[id])) k = id; });
  return k;
};
/** início (s) do plano da linha n */
export const PL = (n: number) => PLANOS[`p${String(n).padStart(2, "0")}`];

// ---------- sub-cortes (s): sempre 2 quadros antes do t0 de uma palavra ----------
export const SUB = {
  hex2: c(P(4, 3)), hex3: c(P(4, 4)), hex4: c(P(4, 7)),                 // imagem. | São | pedacinhos.
  foco2: c(P(5, 1)), foco3: c(P(5, 2)), foco4: c(P(5, 4)),              // borrado, | sem | nenhum.
  olho2: c(P(6, 3)), olho3: c(P(6, 4)), olho4: c(P(6, 8)),              // quase | tudo | uma (vez)
  num8: c(P(8, 2)), perto8: c(P(8, 5)),                                 // quatro | rápido
  cheiro2: c(P(10, 1)), cheiro3: c(P(10, 4)), cheiro4: c(P(10, 7)),     // segue | mais | casa.
  sola2: c(P(17, 2)), sola3: c(P(17, 3)), sola4: c(P(17, 4)),           // gigante | descendo | devagar.
} as const;

export const GANCHO = { texto: "VOCÊ ACORDA COMO UMA MOSCA", ate: PL(2) };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "60 · 250", de: SUB.num8, ate: PL(9) },
  { texto: "MANHÃ", de: PL(9), ate: PL(10) },
  { texto: "TARDE", de: PL(19), ate: PL(20) },
  { texto: "NOITE", de: PL(20), ate: PL(21) },
  { texto: "1 DE 20 DIAS", de: PL(23), ate: PL(24) },
];
/** os vinte amanheceres da linha 22: do t0 de "Só" ao fim da fala */
export const DIAS = { de: P(22, 0), ate: T1(22), n: 20 };

// ---------- trilha (scripts/som_mosca.py lê estes tempos) ----------
export const TRILHA = { tensa: PL(16), esvazia: PL(20), so_zumbido: PL(21), revela: P(22, 0), loop: PL(24) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const corte = (t: number, i: number, nota: string, vol = 0.2, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % WH.length], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)` });
const passos = (t0: number, t1: number, nota: string, vol = 0.07): Sfx[] => {
  const out: Sfx[] = []; let t = t0, i = 0;
  while (t < t1) { out.push({ t, som: i % 2 ? "footstep-grass-heavy" : "footstep-grass", vol: vol * (0.8 + 0.4 * ((i * 7) % 5) / 4), nota: `${nota} (patinha ${i + 1})`, dur: 0.12 }); t += [0.17, 0.23, 0.14, 0.26, 0.19][i % 5]; i++; }
  return out;
};
export const SFX: Sfx[] = [
  { t: 0, som: "whoosh-air", vol: 0.26, nota: "frame 0: o chão deslizando, a sombra do chinelo entrando" },
  { t: P(1, 2), som: "footstep-grass-heavy", vol: 0.3, nota: "como: o chinelo pisa ao lado (passo gigante)" },
  { t: P(1, 4), som: "impact-heartbeat", vol: 0.3, nota: "mosca: a câmera passa rente ao pé plantado", dur: 0.8 },
  corte(PL(2), 1, "o chão vira campo"), ...passos(PL(2) + 0.1, PL(3), "andando no ladrilho"),
  { t: P(2, 3), som: "whoosh-arrow", vol: 0.14, nota: "o pé da mesa passa como poste" }, { t: P(2, 6), som: "rumble-bass", vol: 0.16, nota: "campo: o chão se abre", dur: 1.2 },
  corte(PL(3), 2, "a vista começa a quebrar"), { t: P(3, 3), som: "shimmer-touch", vol: 0.2, nota: "estranha: as bordas viram facetas" }, { t: P(3, 6), som: "glass-hit", vol: 0.12, nota: "vista: mais facetas", dur: 0.3 },
  corte(PL(4), 3, "o mosaico toma a tela"), { t: P(4, 0), som: "glass-hit", vol: 0.2, nota: "facetas grandes", dur: 0.4 },
  corte(SUB.hex2, 4, "sub-corte: facetas menores", 0.14), { t: P(4, 3), som: "camera-click", vol: 0.22, nota: "imagem: troca de pedaço" },
  corte(SUB.hex3, 5, "sub-corte: outro lado da cozinha", 0.14), { t: P(4, 4), som: "camera-click", vol: 0.2, nota: "são: troca de pedaço" }, { t: P(4, 5), som: "shimmer-whoosh", vol: 0.16, nota: "milhares: as facetas se multiplicam" },
  corte(SUB.hex4, 0, "sub-corte: milhares de pedacinhos", 0.14), { t: P(4, 7), som: "glass-break", vol: 0.16, nota: "pedacinhos: o mosaico fecha", dur: 0.7 },
  corte(PL(5), 1, "o rótulo da embalagem"), ...passos(SUB.foco2, SUB.foco2 + 0.5, "chega mais perto"), corte(SUB.foco2, 2, "mais perto", 0.1),
  ...passos(SUB.foco3, SUB.foco3 + 0.4, "mais perto ainda"), corte(SUB.foco4, 3, "colado no rótulo", 0.12), { t: P(5, 4), som: "heartbeat-single", vol: 0.24, nota: "nenhum: o rótulo não resolve" },
  corte(PL(6), 0, "a vista abre", 0.2, "whoosh-tunnel"), corte(SUB.olho2, 4, "abre mais", 0.14), corte(SUB.olho3, 5, "em volta", 0.14), corte(SUB.olho4, 0, "quase 360°", 0.2, "whoosh-tunnel"),
  { t: P(6, 8), som: "impact-movie", vol: 0.3, nota: "de uma vez: geladeira, porta, teto e o próprio corpo", dur: 1.0 },
  corte(PL(7), 2, "a gota da pia"), { t: P(7, 2), som: "riser-short", vol: 0.14, nota: "a gota se forma na torneira", dur: 1.0 }, { t: P(7, 5), som: "heartbeat-single", vol: 0.26, nota: "câmera lenta: a gota solta" },
  { t: P(7, 6) + 0.25, som: "shimmer-touch", vol: 0.14, nota: "a gota cai devagar" },
  corte(PL(8), 3, "tela dividida"), { t: P(8, 0), som: "camera-click", vol: 0.26, nota: "split: a mesma gota dos dois lados" },
  { t: P(8, 0) + 0.45, som: "glass-hit", vol: 0.12, nota: "pingo (lado da pessoa) 1", dur: 0.2 }, { t: P(8, 0) + 1.15, som: "glass-hit", vol: 0.1, nota: "pingo (lado da pessoa) 2", dur: 0.2 },
  { t: P(8, 2), som: "impact-movie", vol: 0.34, nota: "quatro vezes: 60 · 250 entra", dur: 0.9 }, { t: P(8, 2) + 0.7, som: "glass-hit", vol: 0.1, nota: "pingo (lado da pessoa) 3", dur: 0.2 },
  corte(SUB.perto8, 4, "sub-corte: a gota fatiada de perto", 0.12), ...[0, 1, 2, 3, 4, 5].map((i): Sfx => ({ t: P(8, 5) + i * 0.11, som: "camera-click", vol: 0.1, nota: `rápido: fatia ${i + 1} da gota`, dur: 0.06 })),
  { t: P(8, 8), som: "glass-hit", vol: 0.14, nota: "pessoa: o pingo bate", dur: 0.25 },
  corte(PL(9), 5, "voo para a janela", 0.24), { t: P(9, 1), som: "whoosh-windy", vol: 0.2, nota: "manhã: decola" }, { t: P(9, 5), som: "shimmer-whoosh", vol: 0.2, nota: "luz: a poeira atravessa o feixe" }, { t: P(9, 7), som: "shimmer-touch", vol: 0.18, nota: "janela: o sol toma o quadro" },
  corte(PL(10), 0, "as trilhas de cheiro"), corte(SUB.cheiro2, 1, "três trilhas", 0.14), { t: P(10, 3), som: "shimmer-whoosh", vol: 0.14, nota: "cheiro: as trilhas convergem" },
  corte(SUB.cheiro3, 2, "a mais densa", 0.14), { t: P(10, 5), som: "rumble-bass", vol: 0.14, nota: "forte: a trilha engrossa", dur: 1.0 }, corte(SUB.cheiro4, 3, "direto para a mesa", 0.16),
  corte(PL(11), 4, "o pouso"), { t: P(11, 1), som: "whoosh-arrow", vol: 0.16, nota: "pousa: desce" }, { t: P(11, 5), som: "footstep-grass-heavy", vol: 0.34, nota: "comida: as patas tocam o pão" }, { t: P(11, 5) + 0.12, som: "footsteps-snow", vol: 0.16, nota: "o miolo cede", dur: 0.5 },
  corte(PL(12), 5, "as patas de perto"),
  ...[1, 3, 4, 6].map((i, k): Sfx => ({ t: P(12, i), som: k % 2 ? "footstep-grass" : "footstep-grass-heavy", vol: 0.2, nota: `pata encosta ${k + 1}`, dur: 0.15 })),
  ...[1, 3, 4, 6].map((i, k): Sfx => ({ t: P(12, i) + 0.05, som: "shimmer-touch", vol: 0.16, nota: `o sinal de gosto acende ${k + 1}`, dur: 0.5 })),
  corte(PL(13), 0, "a tromba desce"), { t: P(13, 2), som: "whoosh-swoosh", vol: 0.12, nota: "a tromba desce" },
  ...[3, 4, 5, 6].map((i, k): Sfx => ({ t: P(13, i), som: "footsteps-snow", vol: 0.16, nota: `a esponja aperta e não corta ${k + 1}`, dur: 0.22, ini: 0.3 * k })),
  corte(PL(14), 1, "a saliva"), { t: P(14, 2), som: "camera-click", vol: 0.16, nota: "cospe: a gota sai" }, { t: P(14, 4), som: "glass-hit", vol: 0.16, nota: "em cima: a gota bate", dur: 0.25 },
  { t: P(14, 6), som: "ambience-rain", vol: 0.2, nota: "derreter: o miolo afunda e vira poça (chiado)", dur: 0.9, ini: 2 }, { t: P(14, 6), som: "riser-short", vol: 0.14, nota: "derreter: time-lapse", dur: 0.9 },
  corte(PL(15), 2, "chupa de volta"), { t: P(15, 1), som: "whoosh-tunnel", vol: 0.16, nota: "chupa: a poça sobe pela tromba", dur: 1.2 }, { t: P(15, 3), som: "heartbeat-fast", vol: 0.18, nota: "de volta: goles", dur: 1.0 }, { t: P(15, 5), som: "camera-click", vol: 0.16, nota: "canudo: a poça acaba" },
  { t: PL(16), som: "impact-epic", vol: 0.52, nota: "VIRADA: o teto escurece", dur: 1.8 }, { t: P(16, 3), som: "rumble-bass", vol: 0.3, nota: "escurece: a sombra avança", dur: 1.6 }, { t: P(16, 6), som: "heartbeat-single", vol: 0.3, nota: "de um lado só" },
  corte(PL(17), 3, "a sola por baixo", 0.22), { t: P(17, 1), som: "rumble-rocket", vol: 0.2, nota: "a sola desce (grave, câmera lenta)", dur: 2.4 }, corte(SUB.sola2, 4, "gigante", 0.14), { t: P(17, 2), som: "impact-heartbeat", vol: 0.34, nota: "gigante: a sola enche o quadro", dur: 0.8 },
  corte(SUB.sola3, 5, "de lado", 0.14), { t: P(17, 3), som: "heartbeat-fast", vol: 0.24, nota: "descendo", dur: 1.1 }, corte(SUB.sola4, 0, "os sulcos", 0.14),
  corte(PL(18), 1, "sai andando"), ...passos(P(18, 0), P(18, 4) + 0.3, "sai andando sem pressa", 0.09), { t: P(18, 4), som: "explosion-short", vol: 0.34, nota: "a sola bate atrás (abafada)", dur: 0.9 }, { t: P(18, 4) + 0.06, som: "footsteps-stones", vol: 0.16, nota: "migalhas pulam", dur: 0.6 },
  corte(PL(19), 0, "o teto", 0.22, "whoosh-tunnel"), { t: P(19, 1), som: "whoosh-swoosh", vol: 0.2, nota: "tarde: a câmera gira 180°" }, ...passos(P(19, 3), PL(20), "andando no teto"),
  corte(PL(20), 2, "a noite"), { t: P(20, 3), som: "riser-synth", vol: 0.1, nota: "a luz some", dur: 1.2, ini: 1 }, { t: P(20, 7), som: "heartbeat-single", vol: 0.26, nota: "para" },
  { t: P(21, 1), som: "heartbeat-single", vol: 0.2, nota: "sobreviveu: as patas se esfregam no escuro" }, { t: P(21, 4), som: "heartbeat-single", vol: 0.16, nota: "inteiro" },
  { t: DIAS.de, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o primeiro amanhecer (o hit mais alto)" },
  ...Array.from({ length: 19 }, (_, i): Sfx => ({ t: DIAS.de + ((i + 1) * (DIAS.ate - DIAS.de)) / DIAS.n, som: "camera-click", vol: 0.12 + 0.004 * i, nota: `amanhecer ${i + 2} de 20`, dur: 0.07 })),
  { t: P(22, 5), som: "shimmer-whoosh", vol: 0.2, nota: "horas: os dias correm" },
  corte(PL(23), 4, "a fileira de vinte dias", 0.22, "whoosh-tunnel"), { t: P(23, 2), som: "impact-movie", vol: 0.44, nota: "um vigésimo: um dia acende", dur: 1.0 }, { t: P(23, 2) + 0.05, som: "shimmer-touch", vol: 0.2, nota: "a janela acesa" },
  corte(PL(24), 5, "manhã de novo", 0.24), { t: T(24), som: "whoosh-air", vol: 0.26, nota: "o chão deslizando de novo (loop)" }, ...passos(T(24) + 0.1, T(24) + 1.1, "andando (loop)", 0.06),
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)),
  E(P(1, 1), "estado", "o chinelo cruza"), E(P(1, 4), "estado", "a sombra passa"), E(P(2, 3), "estado", "pé de mesa"), E(P(2, 6), "zoom-punch", "campo"),
  E(P(3, 3), "estado", "bordas em facetas"), E(P(3, 6), "estado", "mais facetas"), E(P(4, 5), "estado", "milhares"), E(P(5, 4), "zoom-punch", "não resolve"),
  E(P(6, 1), "estado", "abre"), E(P(6, 9), "estado", "o corpo aparece"), E(P(7, 2), "estado", "a gota se forma"), E(P(7, 5), "estado", "a gota solta"), E(P(7, 6) + 0.25, "estado", "cai devagar"),
  E(P(8, 0) + 0.45, "estado", "pingo"), E(P(8, 2), "numero", "60 · 250"), E(P(8, 8), "estado", "pingo bate"),
  E(P(9, 1), "estado", "decola"), E(P(9, 3), "estado", "sobe"), E(P(9, 5), "estado", "poeira no feixe"), E(P(9, 7), "zoom-punch", "janela"),
  E(P(10, 3), "estado", "convergem"), E(P(10, 5), "estado", "engrossa"), E(P(11, 1), "estado", "desce"), E(P(11, 3), "estado", "o pão cresce"), E(P(11, 5), "zoom-punch", "toca"),
  ...[1, 3, 4, 6].map((i) => E(P(12, i), "estado", "pata encosta")), E(P(13, 2), "entra", "tromba"), ...[3, 4, 5, 6].map((i) => E(P(13, i), "estado", "aperta")),
  E(P(14, 2), "estado", "cospe"), E(P(14, 4), "estado", "bate"), E(P(14, 6), "estado", "derrete"), E(P(14, 6) + 0.5, "estado", "poça"), E(P(15, 1), "estado", "chupa"), E(P(15, 3), "estado", "nível baixa"), E(P(15, 5), "estado", "seca"),
  E(P(16, 2), "estado", "sombra entra"), E(P(16, 3), "estado", "avança"), E(P(16, 6), "estado", "metade escura"), E(P(17, 1), "estado", "sola"), E(P(17, 4) + 0.3, "estado", "poeira cai"),
  E(P(18, 1), "estado", "anda"), E(P(18, 3), "estado", "sai"), E(P(18, 4), "zoom-punch", "bate atrás"), E(P(19, 1), "estado", "gira 180"), E(P(19, 3), "estado", "anda no teto"), E(P(19, 5), "estado", "lustre passa"),
  E(P(20, 1), "estado", "anoitece"), E(P(20, 3), "estado", "a luz some"), E(P(20, 4), "estado", "escuro"), E(P(20, 7), "estado", "para"), E(P(21, 1), "estado", "esfrega as patas"), E(P(21, 3), "estado", "esfrega"), E(P(21, 4), "estado", "quieta"),
  ...Array.from({ length: 7 }, (_, i) => E(DIAS.de + (i * (DIAS.ate - DIAS.de)) / 7, "estado", "amanheceres")), E(P(23, 2), "zoom-punch", "um acende"), E(P(23, 3), "estado", "1 de 20"),
  E(P(24, 0), "estado", "chão de novo"), E(P(24, 1), "estado", "chinelo entra"), E(P(24, 3), "estado", "quadro do frame 0"),
];
