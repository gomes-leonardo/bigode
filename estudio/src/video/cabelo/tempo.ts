// Tempos do Short "cabelo" ("O que acontece se você ENROLAR o cabelo no dedo?"): TUDO sai de public/cabelo/voice.json
// (narração do Yuri) pelo kit (src/kit/lib/voz.ts). 21 planos, um por fala: o plano da linha N entra 2 quadros antes do
// t0 da linha N; sub-cortes e auges caem no t0 de palavras. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: a fresta onde o dedo toca o fio fica no centro exato da tela.
// Cor reservada: ROSA-QUENTE só nas escamas levantadas / zonas de dano e no nó. Brilho = branco quente.
import vozJson from "../../../public/cabelo/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1760; // 58,667 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

const ids = Array.from({ length: 21 }, (_, i) => i + 1);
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
export const TL = DURACAO / FPS;

// ---------- sub-cortes (s): sempre 2 quadros antes do t0 de uma palavra ----------
export const SUB = {
  cima1: c(P(1, 3)), nova1: c(P(1, 6)),                                 // cabelo | sem
  luz3: c(P(3, 3)), perto3: c(P(3, 7)),                                 // mas | escamas.
  pilha4: c(P(4, 2)), telha4: c(P(4, 3)),                               // empilhadas | igual
  fio5: c(P(5, 3)),                                                     // o (fio brilha)
  volta6: c(P(6, 3)),                                                   // volta
  flip7: c(P(7, 3)), perto7: c(P(7, 6)),                                // e (algumas) | levantam.
  livro9: c(P(9, 3)), controle9: c(P(9, 5)), mesa9: c(P(9, 7)),         // faz | o (dia) | todo.
  folhas10: c(P(10, 3)), longe10: c(P(10, 7)), ano10: c(P(10, 10)),     // dia | sete | ano.
  longe11: c(P(11, 3)), uma11: c(P(11, 4)),                             // levantando, | uma
  luz12: c(P(12, 3)), fosco12: c(P(12, 7)),                             // a (luz) | direito.
  mecha13: c(P(13, 4)), frizz13: c(P(13, 6)),                           // brilho | começa
  segue14: c(P(14, 3)),                                                 // tem
  passa15: c(P(15, 3)), fecha15: c(P(15, 6)),                           // enrola | e (dá um nó)
  mecha16: c(P(16, 4)),                                                 // que (você nem vê)
  dente17: c(P(17, 2)), duro17: c(P(17, 5)),                            // do (pente) | mais
  ponta18: c(P(18, 4)),                                                 // exatamente
  cresce19: c(P(19, 4)), mes19: c(P(19, 7)),                            // o (cabelo) | um (mês)
  vivo20: c(P(20, 4)), cai20: c(P(20, 7)),                              // nada (vivo) | Quebrou,
} as const;

// ---------- momentos de ação (s) ----------
export const M = {
  fecha1: P(1, 1), aperta1: P(1, 2), volta2: P(1, 3), estica: P(1, 5), escorrega: P(1, 6), volta3: P(1, 8),
  zoom: P(2, 1), cano: P(2, 3),
  liso: P(3, 2), luz3: P(3, 3), coberto: P(3, 5), escamas3: P(3, 7),
  pequenas: P(4, 1), empilhadas: P(4, 2), igual: P(4, 3), telhas: P(4, 4),
  deitadas: P(5, 2), fio5: P(5, 4), brilha: P(5, 5),
  agora: P(6, 0), primeira: P(6, 2), volta6: P(6, 3), dedo6: P(6, 5),
  esfrega: P(7, 2), flips: [P(7, 4), P(7, 5), P(7, 6)],
  quase: P(8, 2), nada: P(8, 5),
  dia9: P(9, 6),
  vinte: P(10, 0), conta0: P(10, 2), sete: P(10, 7), mil: P(10, 8), conta1: P(10, 10),
  lev11: P(11, 3), umas: [P(11, 4), P(11, 5), P(11, 6)],
  levantadas: P(12, 2), luz12: P(12, 4), nao12: P(12, 5), reflete: P(12, 6), direito: P(12, 7),
  perde: P(13, 2), brilho13: P(13, 4), comeca: P(13, 6), frisar: P(13, 8),
  cacheado: P(14, 2), tem14: P(14, 3), problema: P(14, 6),
  enrola15: P(15, 3), mesmo: P(15, 5), da15: P(15, 7), no15: P(15, 9),
  minusculo: P(16, 3), voce16: P(16, 5), nem: P(16, 6), ve: P(16, 7),
  passes: [P(17, 1), P(17, 3), P(17, 5)], aperta17: P(17, 4), no17: P(17, 7),
  quebra: P(18, 3), exat: P(18, 4), ali: P(18, 5),
  repor: P(19, 1), cm: P(19, 3), cabelo19: P(19, 5), leva: P(19, 6), mes: P(19, 8),
  revela: P(20, 0), nada20: P(20, 4), vivo: P(20, 5), dentro: P(20, 6), quebrou: P(20, 7), nao20: P(20, 8), volta20: P(20, 9),
  dedo21: P(21, 3), enrolando: P(21, 6), novo: P(21, 8),
} as const;

/** contagem da L10: de 20 (por dia) a 7.300 (por ano), entre "por (dia)" e "ano." */
export const diaEm = (t: number) => { const k = Math.min(1, Math.max(0, (t - M.conta0) / (M.conta1 - M.conta0))); return Math.max(1, Math.min(365, Math.round(1 + 364 * (k * k * (3 - 2 * k))))); };
const milhar = (n: number) => (n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, "0")}` : String(n));
export const numeroAno = (t: number) => milhar(t >= M.conta1 ? 7300 : 20 * diaEm(t));
/** os ticks da L10: um a cada 5 centenas (25 dias) */
export const TICKS10 = Array.from({ length: 14 }, (_, i) => { const alvo = (i + 1) * 25; let t = M.conta0; while (diaEm(t) < alvo && t < M.conta1) t += 1 / 120; return t; });

// ---------- o contador de voltas (pílula sob o título) ----------
/** [início (s), texto | null (some)] */
export const VOLTAS: [number, string | null][] = [
  [0, "VOLTA 1"], [M.volta2, "VOLTA 2"], [M.volta3, "VOLTA 3"], [PL(2), null],
  [M.primeira, "VOLTA 1"], [PL(9), "VOLTA 2"], [SUB.livro9, "VOLTA 3"], [SUB.controle9, "VOLTA 4"], [SUB.mesa9, "VOLTA 5"], [PL(10), null],
  [PL(11), "corre"], [PL(12), "VOLTA 7.300"], [PL(14), null], [PL(21), "VOLTA 1"],
];
export const voltaEm = (t: number) => { let k = 0; VOLTAS.forEach(([t0], i) => { if (t >= t0) k = i; }); return { i: k, desde: VOLTAS[k][0], texto: VOLTAS[k][1] }; };
/** quanto o fio cresceu na L19 (0..1 cm): cresce entre "o (cabelo)" e "mês." */
export const cresceEm = (t: number) => { const k = Math.min(1, Math.max(0, (t - P(19, 4)) / (M.mes - P(19, 4)))); return k * k * (3 - 2 * k); };
export const voltaTela = (t: number): string | null => {
  const v = voltaEm(t);
  if (v.texto === "corre") { const k = Math.min(1, Math.max(0, (t - PL(11)) / (PL(12) - PL(11) - 0.15))); return `VOLTA ${milhar(Math.max(2, Math.round(7300 * k ** 1.6)))}`; }
  if (v.texto === "cm") return `${cresceEm(t).toFixed(1).replace(".", ",")} CM`;
  return v.texto;
};

export const GANCHO = { texto: "ISSO ESTRAGA SEU CABELO?", ate: PL(2) };
/** textos de tela (caixa escura no alto) */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "ESCAMAS = TELHAS", de: M.igual, ate: PL(5) },
  { texto: "DEITADAS = BRILHO", de: M.deitadas, ate: PL(6) },
  { texto: "1 VOLTA = QUASE NADA", de: M.quase, ate: PL(9) },
  { texto: "TODO DIA", de: M.dia9, ate: PL(10) },
  { texto: "SEM BRILHO", de: M.nao12, ate: PL(13) },
  { texto: "FRIZZ", de: M.frisar, ate: PL(14) },
  { texto: "CACHEADO: UM PROBLEMA A MAIS", de: M.tem14, ate: PL(15) },
  { texto: "NÓ", de: M.no15, ate: PL(16) },
  { texto: "QUASE INVISÍVEL", de: M.voce16, ate: PL(17) },
  { texto: "QUEBROU", de: M.quebra, ate: PL(19) },
  { texto: "1 CM = 1 MÊS", de: P(19, 7), ate: PL(20) },
  { texto: "NÃO SE CONSERTA", de: M.quebrou, ate: PL(21) },
];

// ---------- trilha (scripts/som_cabelo.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(7), PL(10), PL(11), PL(13)], tensa: PL(14), corte: [M.quebra - 0.06, M.quebra + 0.34], cai: PL(19), quase: M.leva, revela: M.revela, loop: PL(21) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const corte = (t: number, i: number, nota: string, vol = 0.14, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % WH.length], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)` });
const tique = (t: number, txt: string, vol = 0.22): Sfx => ({ t, som: "camera-click", vol, nota: `contador: ${txt}`, dur: 0.12 });
/** pedacinhos esparsos e irregulares */
const esparso = (t0: number, t1: number, som: string, vol: number, nota: string, passo = [0.31, 0.44, 0.27, 0.52, 0.36], dur = 0.3): Sfx[] => { const out: Sfx[] = []; let t = t0, i = 0; while (t < t1) { out.push({ t, som, vol: vol * (0.75 + 0.5 * ((i * 7) % 5) / 4), nota: `${nota} ${i + 1}`, dur }); t += passo[i % passo.length]; i++; } return out; };
export const SFX: Sfx[] = [
  // L01
  { t: 0, som: "whoosh-air", vol: 0.2, nota: "frame 0: o fio dá a volta no dedo", dur: 0.55 }, { t: M.aperta1, som: "impact-heartbeat", vol: 0.16, nota: "o: a volta aperta o dedo", dur: 0.5 },
  corte(SUB.cima1, 1, "o mesmo gesto visto de cima", 0.12), tique(M.volta2, "VOLTA 2", 0.16), { t: M.volta2, som: "whoosh-air", vol: 0.16, nota: "cabelo: segunda volta", dur: 0.5, ini: 0.05 }, { t: M.estica, som: "whoosh-windy", vol: 0.1, nota: "dedo: o fio estica", dur: 0.4 },
  corte(SUB.nova1, 2, "o fio escorrega", 0.12), tique(M.volta3, "VOLTA 3", 0.16), { t: M.volta3, som: "whoosh-air", vol: 0.18, nota: "perceber: uma nova volta começa", dur: 0.55 },
  // L02
  corte(PL(2), 3, "zoom da mão para o fio", 0.16, "whoosh-tunnel"), { t: M.cano, som: "rumble-bass", vol: 0.14, nota: "fio: o fio enche a tela como um cano", dur: 0.7 },
  // L03
  corte(PL(3), 4, "o fio gira 90°"), { t: M.luz3, som: "shimmer-whoosh", vol: 0.18, nota: "mas: a luz rasante passa" }, corte(SUB.luz3, 5, "a luz rasante", 0.1), corte(SUB.perto3, 0, "o relevo das escamas de perto", 0.1), { t: M.escamas3, som: "shimmer-touch", vol: 0.2, nota: "escamas: o relevo aparece" },
  // L04
  corte(PL(4), 1, "corte ao longo do fio"), ...esparso(P(4, 0), SUB.pilha4 - 0.05, "footsteps-stones", 0.09, "escama encaixa", [0.1, 0.13, 0.09, 0.12, 0.11], 0.07), corte(SUB.pilha4, 2, "a pilha de perto", 0.1),
  ...esparso(M.empilhadas, SUB.telha4 - 0.05, "footsteps-stones", 0.1, "escama empilha", [0.14, 0.19, 0.12, 0.17], 0.08), corte(SUB.telha4, 3, "as telhas de telhado", 0.1), { t: M.igual, som: "footstep-grass-heavy", vol: 0.24, nota: "igual: a fileira de telhas aparece" }, { t: M.telhas, som: "shimmer-touch", vol: 0.16, nota: "telhas: a fileira dissolve" },
  // L05
  corte(PL(5), 4, "o fio liso sob a luz"), { t: M.deitadas, som: "camera-click", vol: 0.16, nota: "deitadas: o texto entra", dur: 0.12 }, corte(SUB.fio5, 5, "a câmera segue o brilho", 0.1), { t: M.brilha - 0.1, som: "shimmer-whoosh", vol: 0.26, nota: "brilha: o brilho branco corre pelo fio" },
  // L06
  corte(PL(6), 0, "o ponto de contato"), { t: M.agora, som: "rumble-bass", vol: 0.14, nota: "Agora: o dedo se aproxima", dur: 0.9 }, tique(M.primeira, "volta para VOLTA 1"), corte(SUB.volta6, 1, "o dedo roda", 0.1), { t: M.volta6, som: "whoosh-air", vol: 0.2, nota: "volta: a volta no dedo", dur: 0.55 },
  // L07
  corte(PL(7), 2, "a pele desliza sobre as escamas"), { t: M.esfrega, som: "whoosh-windy", vol: 0.14, nota: "esfrega: a pele raspa", dur: 0.7 }, corte(SUB.flip7, 3, "outro ângulo", 0.1), ...M.flips.map((t, i): Sfx => ({ t, som: "shimmer-touch", vol: 0.2 + 0.03 * i, nota: `escama ${i + 1} levanta (rosa-quente)`, dur: 0.5 })), corte(SUB.perto7, 4, "as três de perto", 0.1),
  // L08
  corte(PL(8), 5, "plano aberto do fio", 0.16, "whoosh-tunnel"), { t: M.quase, som: "camera-click", vol: 0.36, nota: "quase: carimbo QUASE NADA" }, { t: M.nada, som: "heartbeat-single", vol: 0.18, nota: "nada: os três pontos pulsam" },
  // L09
  { t: PL(9), som: "camera-click", vol: 0.26, nota: "montagem: celular" }, { t: SUB.livro9, som: "camera-click", vol: 0.26, nota: "montagem: livro" }, { t: SUB.controle9, som: "camera-click", vol: 0.26, nota: "montagem: controle remoto" }, { t: SUB.mesa9, som: "camera-click", vol: 0.28, nota: "montagem: mesa" },
  corte(PL(9), 0, "as quatro mãos", 0.1), corte(SUB.livro9, 1, "livro", 0.08), corte(SUB.controle9, 2, "controle remoto", 0.08), corte(SUB.mesa9, 3, "mesa", 0.08),
  // L10
  corte(PL(10), 4, "o contador"), { t: M.vinte, som: "impact-heartbeat", vol: 0.24, nota: "Vinte: 20 POR DIA", dur: 0.6 }, corte(SUB.folhas10, 5, "o calendário", 0.1), { t: M.conta0, som: "riser-short", vol: 0.26, nota: "o contador sobe de 20 a 7.300" },
  ...TICKS10.map((t, i): Sfx => ({ t, som: "camera-click", vol: 0.06 + 0.006 * i, nota: `tick do contador ${i + 1} (a cada 500)`, dur: 0.05 })), corte(SUB.longe10, 0, "as folhas voando", 0.1), corte(SUB.ano10, 1, "7.300 POR ANO", 0.1), { t: M.conta1, som: "impact-movie", vol: 0.36, nota: "ano: 7.300 POR ANO", dur: 0.9 },
  // L11
  corte(PL(11), 2, "o fio em time-lapse"), ...esparso(P(11, 1), SUB.longe11 - 0.05, "shimmer-touch", 0.1, "escama levanta", [0.16, 0.22, 0.13, 0.19], 0.3), corte(SUB.longe11, 3, "mais longe", 0.1), ...esparso(M.lev11, SUB.uma11 - 0.05, "shimmer-touch", 0.11, "mais escamas levantam", [0.11, 0.15, 0.09, 0.13], 0.3),
  corte(SUB.uma11, 4, "uma por uma, de perto", 0.1), ...M.umas.map((t, i): Sfx => ({ t, som: "shimmer-touch", vol: 0.22, nota: `uma por uma: escama ${i + 1}`, dur: 0.5 })),
  // L12
  corte(PL(12), 5, "a luz rasante de novo"), { t: M.levantadas, som: "shimmer-whoosh", vol: 0.14, nota: "levantadas: a luz chega" }, corte(SUB.luz12, 0, "o brilho corre", 0.1), { t: M.luz12, som: "glass-hit", vol: 0.16, nota: "luz: o brilho se estilhaça", dur: 0.5 }, { t: M.reflete, som: "glass-hit", vol: 0.1, nota: "reflete: os pontinhos somem", dur: 0.3, ini: 0.02 }, corte(SUB.fosco12, 1, "o fio fosco", 0.1),
  // L13
  corte(PL(13), 2, "o fio sem brilho"), corte(SUB.mecha13, 3, "a mecha", 0.12, "whoosh-tunnel"), corte(SUB.frizz13, 4, "o frizz", 0.1), ...esparso(M.comeca, PL(14) - 0.15, "shimmer-touch", 0.08, "fiozinho arrepia", [0.21, 0.33, 0.17, 0.29], 0.3),
  // L14
  corte(PL(14), 5, "virada: o fio cacheado", 0.18, "whoosh-swoosh"), { t: PL(14), som: "impact-epic", vol: 0.26, nota: "VIRADA", dur: 1.0 }, { t: M.cacheado, som: "whoosh-windy", vol: 0.14, nota: "cacheado: o fio vira mola", dur: 0.7 }, corte(SUB.segue14, 0, "a câmera segue a espiral", 0.1),
  // L15
  corte(PL(15), 1, "duas voltas se cruzam"), corte(SUB.passa15, 2, "uma passa por dentro da outra", 0.1), { t: M.enrola15, som: "whoosh-air", vol: 0.16, nota: "enrola: a volta atravessa", dur: 0.5 }, corte(SUB.fecha15, 3, "o nó fecha", 0.1), { t: M.no15, som: "impact-movie", vol: 0.34, nota: "nó: fechou (rosa-quente)", dur: 0.7 },
  // L16
  corte(PL(16), 4, "zoom-out do nó", 0.18, "whoosh-tunnel"), corte(SUB.mecha16, 5, "a mecha inteira", 0.1), { t: M.nem, som: "camera-click", vol: 0.2, nota: "nem: o anel marca o ponto" },
  // L17
  corte(PL(17), 0, "o pente"), ...M.passes.map((t, i): Sfx => ({ t, som: "whoosh-air", vol: 0.2 + 0.03 * i, nota: `passada ${i + 1} do pente`, dur: 0.5, ini: 0.03 * i })), corte(SUB.dente17, 1, "o dente no nó", 0.1), corte(SUB.duro17, 2, "o fio dobra duro", 0.1),
  { t: M.aperta17, som: "impact-heartbeat", vol: 0.2, nota: "aperta: o nó aperta", dur: 0.5 }, { t: M.no17, som: "heartbeat-single", vol: 0.24, nota: "nó: no limite" },
  // L18
  corte(PL(18), 3, "câmera lenta", 0.08), { t: M.quebra, som: "glass-break", vol: 0.5, nota: "quebra: o fio parte (estalo curto e seco)", dur: 0.32 }, corte(SUB.ponta18, 4, "a ponta quebrada", 0.1), { t: M.ali, som: "camera-click", vol: 0.22, nota: "ali: o ponto da quebra" },
  // L19
  corte(PL(19), 5, "a raiz e a régua"), { t: M.cm, som: "camera-click", vol: 0.18, nota: "centímetro: a régua" }, corte(SUB.cresce19, 0, "o fio cresce", 0.08), { t: P(19, 4), som: "riser-short", vol: 0.12, nota: "o calendário passa 30 folhas" }, corte(SUB.mes19, 1, "um mês", 0.06), { t: M.mes, som: "camera-click", vol: 0.2, nota: "mês: 1 CM" },
  // L20
  { t: M.revela, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o fio por dentro (o hit mais alto)" }, { t: M.revela + 0.08, som: "shimmer-whoosh", vol: 0.2, nota: "o corte do fio aparece" },
  corte(SUB.vivo20, 2, "fio × célula viva", 0.1), { t: M.vivo, som: "heartbeat-single", vol: 0.26, nota: "vivo: a célula viva pulsa" }, { t: M.dentro, som: "heartbeat-single", vol: 0.2, nota: "dentro: pulsa de novo" },
  corte(SUB.cai20, 3, "o pedaço quebrado cai", 0.1), { t: M.quebrou, som: "glass-hit", vol: 0.16, nota: "Quebrou: o pedaço cai", dur: 0.3 }, { t: M.volta20, som: "camera-click", vol: 0.3, nota: "volta: NÃO SE CONSERTA" },
  // L21: corte seco, sem som extra
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)), ...VOLTAS.slice(1).filter(([, x]) => x).map(([t, x]) => E(t, "numero", String(x))),
  E(M.fecha1, "estado", "fecha"), E(M.aperta1, "estado", "aperta"), E(M.estica, "estado", "estica"), E(M.escorrega, "estado", "escorrega"), E(M.zoom, "estado", "zoom"), E(M.cano, "zoom-punch", "cano"), E(M.liso, "estado", "liso"), E(M.luz3, "estado", "luz"), E(M.escamas3, "estado", "relevo"),
  E(P(4, 0), "estado", "escamas entram"), E(M.pequenas, "estado", "pequenas"), E(M.empilhadas, "estado", "pilha"), E(M.telhas, "estado", "dissolve"), E(M.fio5, "estado", "segue"), E(M.brilha, "zoom-punch", "brilho"),
  E(M.agora, "estado", "aproxima"), E(M.volta6, "estado", "roda"), E(M.dedo6, "estado", "encosta"), E(M.esfrega, "estado", "esfrega"), ...M.flips.map((t, i) => E(t, "estado", `flip ${i + 1}`)), E(M.nada, "estado", "pulsam"),
  E(M.vinte, "numero", "20"), E(M.conta0, "numero", "sobe"), ...TICKS10.filter((_, i) => i % 3 === 0).map((t) => E(t, "numero", "tick")), E(M.conta1, "zoom-punch", "7.300"),
  E(P(11, 1), "estado", "levantam"), E(M.lev11, "estado", "mais"), ...M.umas.map((t, i) => E(t, "estado", `uma ${i + 1}`)), E(M.levantadas, "estado", "luz chega"), E(M.luz12, "estado", "estilhaça"), E(M.reflete, "estado", "some"),
  E(M.perde, "estado", "fosco"), E(M.comeca, "estado", "arrepia"), E(M.cacheado, "estado", "mola"), E(M.problema, "estado", "espiral"), E(M.enrola15, "estado", "atravessa"), E(M.mesmo, "estado", "laço"), E(M.no15, "zoom-punch", "nó"),
  E(M.minusculo, "estado", "zoom-out"), E(M.nem, "entra", "anel"), ...M.passes.map((t, i) => E(t, "estado", `passada ${i + 1}`)), E(M.aperta17, "estado", "aperta"), E(M.no17, "estado", "limite"), E(M.quebra, "zoom-punch", "quebra"), E(M.ali, "entra", "ali"),
  E(M.repor, "estado", "raiz"), E(M.cm, "entra", "régua"), E(M.cabelo19, "estado", "cresce"), E(M.mes, "numero", "1 cm"), E(M.revela, "zoom-punch", "por dentro"), E(M.vivo, "estado", "pulsa"), E(M.dentro, "estado", "pulsa"), E(M.nao20, "estado", "some"), E(M.volta20, "entra", "carimbo"),
  E(M.dedo21, "estado", "volta"), E(M.enrolando, "estado", "enrola"), E(M.novo, "estado", "fecha"),
];
