// Tempos do Short "roer unha" ("Roer unha faz mal pra você?"), a 60 fps: 19 planos, 18 cortes duros nos quadros pedidos,
// 7 transições de câmera 3D contínuas (T1–T7, sem corte) e as batidas DENTRO dos planos, com os tempos do pedido (que
// saem do public/roerunha/voice.json). SEM CTA. O último quadro (2669) emenda no quadro 0.
import vozJson from "../../../public/roerunha/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 2670; // 44,500 s (múltiplo de 30; períodos dos efeitos: divisores de 2670 — 10, 15, 30, 89, 178…)
const TEXTOS = [
  "Você roeu a unha hoje? Olha o que pode ter entrado na sua boca.",
  "Num estudo com crianças, dois em cada três que roem unha tinham bactéria de intestino na boca.",
  "Entre as que não roem, menos de uma em cada dez.",
  "Roer abre rachadinhas minúsculas na pele em volta da unha.",
  "Por elas entram bactérias: o dedo incha, fica vermelho e pode encher de pus.",
  "Os dentes podem lascar e entortar, e a mandíbula pode doer.",
  "Mas a virada é esta: você nem decide roer.",
  "A mão vai sozinha quando você está nervoso, entediado, ou até concentrado.",
  "Por isso volta, mesmo sabendo que faz mal.",
  "Quem rói sempre fica com a unha torta, cheia de ondas, e o dedo machucado.",
  "Ajuda: unha curta, esmalte amargo e uma bolinha de apertar na mão.",
  "Então, da próxima vez que sua mão subir até a boca, se pergunte:",
];
/** o voice.json do pedido (sem o campo texto: o texto de cada linha vem da tabela do pedido) */
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 18 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [102, 300, 417, 525, 687, 882, 1026, 1158, 1368, 1530, 1668, 1797, 1935, 2064, 2193, 2286, 2433, 2541];
export const NP = CORTES.length + 1; // 19 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..19) do plano no quadro f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 20 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 90) throw new Error(`[unha] cortes ${CORTES[i - 1]} e ${c} a menos de 1,5 s`); });

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 138, b: 264, plano: 2, nome: "órbita em volta da ponta do dedo + dolly até o vão debaixo da unha e mergulho na caverna de micróbios" },
  T2: { a: 798, b: 882, plano: 6, nome: "dolly pela borda da unha e mergulho numa rachadinha da pele (match cut para S07)" },
  T3: { a: 1260, b: 1362, plano: 9, nome: "órbita em volta da cabeça de vidro + recuo: dos dentes à mandíbula de vidro" },
  T4: { a: 1404, b: 1524, plano: 10, nome: "guindaste para cima + recuo: da mão no joelho ao Palito inteiro de longe no sofá" },
  T5: { a: 1710, b: 1776, plano: 12, nome: "dolly lateral do relógio quase parado até a tela do laptop" },
  T6: { a: 2352, b: 2400, plano: 17, nome: "dolly lateral do frasco de esmalte até a bolinha de apertar" },
  T7: { a: 2550, b: 2670, plano: 19, nome: "push-in do plano aberto da sala até o rosto do Palito (converge no quadro 0)" },
} as const;
export type IdTrans = keyof typeof TRANS;
/** cubic-bezier(0.45, 0, 0.15, 1) das transições de câmera (ease in-out, sem tranco) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
/** progresso 0→1 da transição no quadro f (b = quadro em que a câmera chega; padrão: o fim da janela) */
export const kTrans = (k: IdTrans, f: number, b: number = TRANS[k].b) => { const T = TRANS[k]; return bezTrans(Math.min(1, Math.max(0, (f - T.a) / (b - T.a)))); };
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 8; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { morde: 0.35, arregala: 0.75, gota: 1.1, voa: 1.4 },
  s02: { dedo: 1.78, texto: 2.15, t1: 2.3, fiapo: 3.0, dentro: 3.62, nuvem: 4.1, fimT1: 4.4, divide: 4.7 },
  s03: { potes: 5.05, texto: 5.45, enche1: 5.85, enche2: 6.25, limpo: 6.6 },
  s04: { boca: 7.0, texto: 7.35, chuva: 7.8, divide: 8.2, dentes: 8.55 },
  s05: { potes: 8.8, texto: 9.3, limpos: 9.8, acende: 10.3, texto2: 10.9, lupa: 11.25 },
  s06: { entra: 11.5, fecha: 11.8, lasca: 12.1, texto: 12.45, rachas: 12.85, t2: 13.3, texto2: 13.75, dentro: 14.3 },
  s07: { abre: 14.75, fila: 15.15, texto: 15.55, espalha: 15.95, inflama: 16.4, recua: 16.8 },
  s08: { entra: 17.15, vermelho: 17.5, pulsa: 17.95, bolha: 18.3, texto2: 18.7, cresce: 19.05 },
  s09: { entra: 19.35, batem: 19.8, lasca: 20.15, entorta: 20.65, t3: 21.0, mandibula: 21.55, dor: 22.1, anel: 22.5 },
  s10: { mao: 22.85, texto: 23.15, t4: 23.4, palito: 23.9, texto2: 24.2, sobe: 24.6, roer: 25.0, queixo: 25.3 },
  s11: { relogio: 25.55, dispara: 25.95, gota: 26.4, caneta: 26.85, texto2: 27.05, mao: 27.5 },
  s12: { texto: 27.85, passo: 28.2, t5: 28.5, texto2: 28.95, linhas: 29.35, fimT5: 29.6, mao: 29.78 },
  s13: { trilho: 30.0, texto: 30.3, mordida: 30.7, nova: 31.15, texto2: 31.3, volta: 31.7, sobe: 32.0 },
  s14: { entra: 32.3, folhas: 32.65, texto: 32.95, torta: 33.4, texto2: 33.75, macro: 34.1 },
  s15: { macro: 34.45, texto: 34.65, ondas: 35.05, recua: 35.35, texto2: 35.6, esfolada: 35.95, curativo: 36.25 },
  s16: { cortador: 36.6, abre: 36.95, texto: 37.35, corta: 37.55, brilho: 37.9 },
  s17: { frasco: 38.15, texto: 38.55, prova: 38.95, t6: 39.2, texto2: 39.55, aperta: 39.95, volta: 40.25, brilho: 40.45 },
  s18: { mao: 40.6, texto: 41.15, cintura: 41.5, para: 41.9, surpresa: 42.2 },
  s19: { cresce: 42.4, retoma: 42.75, encosta: 43.15, gancho: 43.6, e1: 43.95, converge: 44.3 },
} as const;
const NOMES: Record<string, string> = {
  "s01.morde": "a mandíbula aperta: estalo, o fiapo de unha salta", "s01.arregala": "as sobrancelhas sobem e os olhos arregalam", "s01.gota": "uma gota de suor escorre da testa pela bochecha", "s01.voa": "segunda mordida: um pedacinho de unha voa para a câmera",
  "s02.dedo": "o dedo entra com mola e a luz manteiga varre a unha", "s02.texto": "texto NA SUA BOCA?", "s02.t1": "T1 começa: órbita e dolly para a borda da unha", "s02.fiapo": "o fiapo da unha balança e a câmera passa por baixo",
  "s02.dentro": "dentro do vão: micróbios passam na lente; texto ESTUDO COM CRIANÇAS", "s02.nuvem": "a nuvem de micróbios gira em volta da câmera", "s02.fimT1": "T1 termina: a caverna cheia", "s02.divide": "um micróbio grande passa e se divide em dois",
  "s03.potes": "os 3 potes entram deslizando em stagger", "s03.texto": "texto 2 DE CADA 3", "s03.enche1": "o pote da esquerda se enche de micróbios", "s03.enche2": "o pote do meio se enche; os dois brilham", "s03.limpo": "o terceiro continua limpo; a câmera avança",
  "s04.boca": "a boca de vidro desliza para o quadro", "s04.texto": "texto BACTÉRIA DE INTESTINO", "s04.chuva": "chuva de 20 micróbios na língua e nos dentes", "s04.divide": "um micróbio na língua se divide: 2, depois 4", "s04.dentes": "micróbios entre os dentes; a boca fica esverdeada",
  "s05.potes": "os 10 potes entram em stagger", "s05.texto": "texto SE NÃO ROEM", "s05.limpos": "os 10 potes ficam limpos; a câmera avança", "s05.acende": "UM pote acende em verde-germe", "s05.texto2": "texto MENOS DE 1 EM 10", "s05.lupa": "o pote verde pulsa e a lupa passa",
  "s06.entra": "o dedo entra entre os dentes", "s06.fecha": "os dentes fecham: a unha racha", "s06.lasca": "a lasca se solta e gira em câmera lenta", "s06.texto": "texto RACHADINHAS", "s06.rachas": "3 rachadinhas coral crescem na pele",
  "s06.t2": "T2 começa: dolly pela borda da unha", "s06.texto2": "texto NA PELE", "s06.dentro": "a câmera entra na rachadinha",
  "s07.abre": "a rachadinha vira corredor e o corte da pele aparece", "s07.fila": "5 micróbios entram em fila pelo corredor", "s07.texto": "texto ENTRAM BACTÉRIAS", "s07.espalha": "os micróbios se espalham e se dividem: 2, 4, 8", "s07.inflama": "a pele passa de rosa para coral", "s07.recua": "a câmera recua: o dedo vermelho nas bordas",
  "s08.entra": "o dedo entra girando e a pele começa a inchar", "s08.vermelho": "a cor vai para coral; texto VERMELHO", "s08.pulsa": "a pele pulsa 2 vezes", "s08.bolha": "a bolha de pus nasce embaixo da cutícula", "s08.texto2": "texto PODE TER PUS", "s08.cresce": "a bolha cresce e ganha brilho",
  "s09.entra": "os dentes em close, luz de cima", "s09.batem": "os dentes batem: rachadura num incisivo", "s09.lasca": "a lasca cai girando; texto LASCAR", "s09.entorta": "os dentes da frente giram 6°; texto ENTORTAR", "s09.t3": "T3 começa: órbita e recuo",
  "s09.mandibula": "a mandíbula de vidro aparece; texto MANDÍBULA", "s09.dor": "o ponto coral da articulação pulsa", "s09.anel": "T3 termina: anel coral estala na articulação",
  "s10.mao": "close baixo da mão parada no joelho", "s10.texto": "texto A VIRADA", "s10.t4": "T4 começa: guindaste e recuo", "s10.palito": "o Palito inteiro, olhos vidrados, luz de TV", "s10.texto2": "texto VOCÊ NEM DECIDE", "s10.sobe": "a mão sobe sozinha até o peito",
  "s10.roer": "a mão passa do peito; texto ROER", "s10.queixo": "a mão para no queixo, tremendo",
  "s11.relogio": "o relógio entra com mola; a luz volta", "s11.dispara": "o ponteiro dispara; texto A MÃO VAI SOZINHA", "s11.gota": "uma gota de suor escorre pelo vidro do relógio", "s11.caneta": "a caneta treme sobre a prova", "s11.texto2": "texto NERVOSO", "s11.mao": "a mão sobe até a borda da prova",
  "s12.texto": "texto ENTEDIADO; o relógio fica lento", "s12.passo": "o ponteiro avança 1 passo; poeira no feixe", "s12.t5": "T5 começa: dolly lateral até o laptop", "s12.texto2": "texto ATÉ CONCENTRADO", "s12.linhas": "o cursor pisca e 4 linhas aparecem", "s12.fimT5": "T5 termina: a tela aquece a luz", "s12.mao": "a mão entra pela borda de baixo",
  "s13.trilho": "o trilho acende estação por estação; a unha entra", "s13.texto": "texto POR ISSO VOLTA", "s13.mordida": "a unha chega nos dentes: mordida, a lasca voa", "s13.nova": "uma unha nova cresce de volta", "s13.texto2": "texto MESMO SABENDO", "s13.volta": "a unha dá a volta de novo, mais rápida", "s13.sobe": "a câmera sobe: o anel completo",
  "s14.entra": "o calendário entra; a unha lisa em primeiro plano", "s14.folhas": "7 folhas viram uma a uma; a unha encurta", "s14.texto": "texto SEMPRE", "s14.torta": "a borda fica torta com recorte em V", "s14.texto2": "texto UNHA TORTA", "s14.macro": "a câmera avança em macro sobre a unha",
  "s15.macro": "macro da unha ondulada; a luz rasante varre", "s15.texto": "texto CHEIA DE ONDAS", "s15.ondas": "as ondas ficam mais fundas", "s15.recua": "dolly para trás: o dedo inteiro", "s15.texto2": "texto DEDO MACHUCADO", "s15.esfolada": "a cutícula esfolada fica coral", "s15.curativo": "o curativo entra e cola",
  "s16.cortador": "o cortador desliza para dentro do quadro", "s16.abre": "o cortador abre; a unha comprida", "s16.texto": "texto UNHA CURTA", "s16.corta": "o cortador fecha: a lasca voa", "s16.brilho": "a unha curta brilha; visto menta",
  "s17.frasco": "o frasco entra, a tampa abre; o pincel pinta", "s17.texto": "texto ESMALTE AMARGO", "s17.prova": "a boca de vidro prova e faz careta", "s17.t6": "T6 começa: dolly até a bolinha", "s17.texto2": "texto BOLINHA DE APERTAR", "s17.aperta": "a mão aperta a bolinha: amassa 35%", "s17.volta": "a bolinha volta com mola", "s17.brilho": "um brilho menta corre pela bolinha",
  "s18.mao": "a mão sobe devagar do colo; luz de TV", "s18.texto": "texto DA PRÓXIMA VEZ", "s18.cintura": "a mão passa da cintura", "s18.para": "a mão para perto do queixo, tremendo", "s18.surpresa": "os olhos abrem com brilho (E3)",
  "s19.cresce": "o rosto começa a crescer: push-in", "s19.retoma": "a mão retoma o caminho até a boca", "s19.encosta": "o polegar encosta nos dentes; micróbios na lente", "s19.gancho": "o texto-gancho entra", "s19.e1": "a expressão converge para E1", "s19.converge": "a pose converge para a do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[unha] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[unha] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|cai|sobe/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["ROER UNHA", "FAZ MAL PRA VOCÊ?"];
/** no close de rosto (S01 e a S19 do push-in até o fim) a legenda desce para baixo da boca */
export const yLegenda = (f: number) => { const n = planoEm(f); return n === 1 || n === 19 ? 1440 : 1250; };

// ---------- trilha: marcos da música (scripts/som_roerunha.py) ----------
export const HIT = TS(16); // 36,55 s: TUDO VOLTA JUNTO (saída prática)
export const TRILHA = { s02: TS(2), s03: TS(3), s06: TS(6), s07: TS(7), s08: TS(8), s09: TS(9), s10: TS(10), s11: TS(11), s12: TS(12), s13: TS(13), s14: TS(14), hit: HIT, loop: TS(18) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
// `pk` = pico alvo (dBFS) do recorte. Whoosh, clique, crunch e bolha ≤ −28; o sopro do payoff ≤ −18. `forte` = a música
// baixa 3 dB (rampa de 10 quadros) um instante antes. `crunch` = recorte de crunch/vidro quebrando (0,2–0,4 s, fade 0,03 s,
// nunca dois ao mesmo tempo, soma ≤ 3 s, cada mordida com um início diferente dentro do arquivo).
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; crunch?: boolean };
const F1 = 1 / FPS;
const RE = (pk: number) => Math.min(-23, pk + 6.5);
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4, 0.36, 0.38, 0.34, 0.46];
const PKW = [-29, -30, -28.5, -29.5, -30, -29, -28.5, -30, -29, -29.5, -30, -29, -28.5, -30, -29, -29.5, -30, -29];
/** um whoosh baixo e curto começando 6 quadros (0,10 s) antes de cada um dos 18 cortes (o nome vem da cena que ENTRA) */
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31, dur = 0.14): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur });
const vidro = (t: number, nota: string, pk = -30, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.4, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.45, vel });
const coracao = (t: number, nota: string, pk = -29): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), nota: `${nota} (abafado, passa-baixa 400 Hz)`, dur: 0.45, pb: 400 });
const passo = (t: number, nota: string, pk = -30): Sfx => ({ t: t + F1, som: "footstep-grass", pk: RE(pk), nota, dur: 0.3 });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur });
const bolha = (t: number, som: string, nota: string, pk = -30, dur = 0.35, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel });
const crunch = (t: number, som: string, ini: number, dur: number, nota: string, pk = -29.5, forte = true): Sfx => ({ t: t + F1, som, pk, dur, ini, nota, crunch: true, forte });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando; o crunch 1 quadro depois da mordida
  crunch(b.s01.morde, "crunch-chew", 0.08, 0.3, "S01: a mordida estala (crunch-chew, recorte de 0,3 s a partir de 0,08 s, baixo)", -30), brilho(b.s01.gota, "S01: a gota de suor (baixo)", -32), clique(b.s01.voa, "S01: o pedaço de unha voando (baixo)", -31.5),
  // S02
  brilho(b.s02.dedo, "S02: o dedo entra (baixo)", -32), vidro(b.s02.texto, "S02: texto NA SUA BOCA? (baixo)"), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.4, -32.5),
  bolha(b.s02.dentro, "water-bubble", "S02: micróbios passam na lente (1)", -30.5), vidro(b.s02.dentro + 0.02, "S02: texto ESTUDO COM CRIANÇAS (baixo)", -31.5), bolha(b.s02.divide, "water-bubble", "S02: o micróbio se divide (2)", -31, 0.32, 0.05, 0.94),
  // S03
  vidro(b.s03.potes, "S03: os potes entram (baixo)", -30.5), vidro(b.s03.texto, "S03: texto 2 DE CADA 3 (baixo)", -30), bolha(b.s03.enche1, "liquid-bubble", "S03: o 1º pote enche", -30, 0.4),
  bolha(b.s03.enche2, "liquid-bubble", "S03: o 2º pote enche", -30.5, 0.36, 0.12), clique(b.s03.limpo, "S03: o pote limpo (baixo)", -31),
  // S04
  brilho(b.s04.boca, "S04: a boca de vidro entra (baixo)", -32), vidro(b.s04.texto, "S04: texto BACTÉRIA DE INTESTINO (baixo)", -30.5), bolha(b.s04.chuva, "water-bubble", "S04: a chuva de micróbios", -30.5),
  bolha(b.s04.divide, "water-bubble", "S04: a divisão", -31, 0.3, 0.04, 1.08), clique(b.s04.dentes, "S04: micróbios entre os dentes (baixo)", -31),
  // S05
  vidro(b.s05.potes, "S05: os 10 potes entram (baixo)", -30.5), vidro(b.s05.texto, "S05: texto SE NÃO ROEM (baixo)", -31), bolha(b.s05.acende, "liquid-bubble", "S05: o pote que acende", -30, 0.4),
  vidro(b.s05.texto2, "S05: texto MENOS DE 1 EM 10 (baixo)", -30.5), brilho(b.s05.lupa, "S05: a lupa (baixo)", -31.5),
  // S06 — a mordida
  crunch(b.s06.fecha, "crunch-bite", 5.42, 0.3, "S06: os dentes fecham na unha (crunch-bite, crack seco de 0,3 s a partir de 5,42 s, médio-baixo)", -28.5), vidro(b.s06.lasca, "S06: a lasca (bem baixo)", -33),
  vidro(b.s06.texto, "S06: texto RACHADINHAS (baixo)", -30.5), clique(b.s06.rachas, "S06: as rachadinhas (baixo)", -31), sopro(b.s06.t2, "whoosh-tunnel", "S06: início de T2 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -32.5), vidro(b.s06.texto2, "S06: texto NA PELE (baixo)", -31.5),
  // S07
  sopro(TS(7) + 0.02, "whoosh-transition", "S07: o match cut (baixo)", 0.3, -33), brilho(b.s07.abre, "S07: a luz entra (baixo)", -32), bolha(b.s07.fila, "water-bubble", "S07: micróbios entrando (1)", -30.5),
  vidro(b.s07.texto, "S07: texto ENTRAM BACTÉRIAS (baixo)", -30.5), bolha(b.s07.espalha, "water-bubble", "S07: micróbios se dividindo (2)", -31, 0.3, 0.06, 0.92), coracao(b.s07.inflama, "S07: a pele inflamando", -29.5),
  // S08
  vidro(b.s08.vermelho, "S08: texto VERMELHO (baixo)", -30.5), coracao(b.s08.pulsa, "S08: a pulsação", -29), bolha(b.s08.bolha, "liquid-bubble", "S08: a bolha nasce", -30, 0.4, 0.1), vidro(b.s08.texto2, "S08: texto PODE TER PUS (baixo)", -31), brilho(b.s08.cresce, "S08: o brilho na bolha (baixo)", -31.5),
  // S09
  crunch(b.s09.batem, "crunch-bite", 12.55, 0.3, "S09: os dentes batem (crunch-bite, outro recorte: 0,3 s a partir de 12,55 s, baixo)", -30), crunch(b.s09.lasca, "glass-break", 0, 0.3, "S09: a lasca (glass-break, só os primeiros 0,3 s, baixo)", -30.5),
  vidro(b.s09.lasca + 0.03, "S09: texto LASCAR (baixo)", -32), vidro(b.s09.entorta, "S09: texto ENTORTAR (baixo)", -31), sopro(b.s09.t3, "whoosh-swoosh", "S09: início de T3 (baixo)", 0.4, -32.5),
  vidro(b.s09.mandibula, "S09: texto MANDÍBULA (baixo)", -30.5), coracao(b.s09.dor, "S09: a dor na articulação", -29),
  // S10 — a virada: a música cai à metade
  passo(b.s10.mao, "S10: a mão no joelho (baixo)", -31), vidro(b.s10.texto, "S10: texto A VIRADA (baixo)", -30.5), sopro(b.s10.t4, "whoosh-swoosh", "S10: início de T4 (baixo)", 0.4, -33),
  brilho(b.s10.palito, "S10: a luz de TV (baixo)", -32), vidro(b.s10.texto2, "S10: texto VOCÊ NEM DECIDE (baixo)", -31), { t: 24.0, som: "riser-short", pk: RE(-32), nota: "S10: riser baixo de 24,0 a 25,3 s", dur: 1.3 },
  vidro(b.s10.roer, "S10: texto ROER (baixo)", -30.5),
  // S11
  clique(b.s11.dispara, "S11: o ponteiro dispara (baixo)", -31), vidro(b.s11.dispara + 0.02, "S11: texto A MÃO VAI SOZINHA (baixo)", -31.5), bolha(b.s11.gota, "water-drop-cave", "S11: a gota de suor (recorte de 0,4 s)", -30, 0.4),
  coracao(b.s11.caneta, "S11: a caneta tremendo", -29.5), vidro(b.s11.texto2, "S11: texto NERVOSO (baixo)", -30.5), passo(b.s11.mao, "S11: a mão subindo (baixo)", -31),
  // S12
  vidro(b.s12.texto, "S12: texto ENTEDIADO (baixo)", -31), clique(b.s12.passo, "S12: o passo do ponteiro (baixo)", -30.5), sopro(b.s12.t5, "whoosh-swoosh", "S12: início de T5 (baixo)", 0.4, -33), vidro(b.s12.texto2, "S12: texto ATÉ CONCENTRADO (baixo)", -31),
  ...[0, 0.17, 0.31, 0.5].map((d, i) => clique(b.s12.linhas + d, `S12: teclado — linha ${i + 1} (camera-click bem baixo, recorte curto)`, -33.5, 0.08)), passo(b.s12.mao, "S12: a mão entra (baixo)", -31.5),
  // S13 — o ciclo
  brilho(b.s13.trilho, "S13: o trilho acende (baixo)", -32), vidro(b.s13.texto, "S13: texto POR ISSO VOLTA (baixo)", -31), crunch(b.s13.mordida, "crunch-bite", 6.42, 0.25, "S13: a mordida no trilho (crunch-bite, 0,25 s a partir de 6,42 s, baixo e curto)", -31, false),
  brilho(b.s13.nova, "S13: a unha nova (baixo)", -32, 1.06), vidro(b.s13.texto2, "S13: texto MESMO SABENDO (baixo)", -31.5), sopro(b.s13.volta, "whoosh-windy", "S13: a volta rápida (curto, baixo)", 0.35, -32.5),
  // S14
  clique(b.s14.folhas, "S14: as folhas (1 recorte, baixo)", -31), vidro(b.s14.texto, "S14: texto SEMPRE (baixo)", -30.5), crunch(b.s14.torta, "crunch-chew", 0.13, 0.2, "S14: a unha fica torta (crunch-chew, 0,2 s a partir de 0,13 s, bem baixo)", -33, false), vidro(b.s14.texto2, "S14: texto UNHA TORTA (baixo)", -31),
  // S15
  brilho(b.s15.macro, "S15: a luz varrendo (baixo)", -32), vidro(b.s15.texto, "S15: texto CHEIA DE ONDAS (baixo)", -30.5), sopro(b.s15.recua, "whoosh-swoosh", "S15: o recuo (curto, baixo)", 0.3, -33), vidro(b.s15.texto2, "S15: texto DEDO MACHUCADO (baixo)", -31), clique(b.s15.curativo + 0.2, "S15: o curativo cola (baixo)", -31),
  // S16 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: HIT, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: tudo volta (shimmer-whoosh, o alívio)", dur: 1.1, forte: true },
  clique(b.s16.cortador, "S16: o cortador entra (baixo)", -31.5), vidro(b.s16.texto, "S16: texto UNHA CURTA (baixo)", -31), clique(b.s16.corta, "S16: o corte da unha (médio-baixo)", -29), brilho(b.s16.brilho, "S16: o brilho e o visto (baixo)", -31.5, 1.08),
  // S17
  clique(b.s17.frasco, "S17: a tampa (baixo)", -31), bolha(38.2, "water-bubble", "S17: o pincel (baixo)", -31.5, 0.3, 0.03, 0.9), vidro(b.s17.texto, "S17: texto ESMALTE AMARGO (baixo)", -31),
  sopro(b.s17.t6, "whoosh-swoosh", "S17: início de T6 (baixo)", 0.36, -33), vidro(b.s17.texto2, "S17: texto BOLINHA DE APERTAR (baixo)", -31.5), { ...clique(b.s17.aperta, "S17: o aperto (abafado, passa-baixa 1500 Hz)", -30.5), pb: 1500 }, brilho(b.s17.brilho, "S17: o brilho menta (baixo)", -32),
  // S18
  passo(b.s18.mao, "S18: a mão subindo (baixo)", -31.5), vidro(b.s18.texto, "S18: texto DA PRÓXIMA VEZ (baixo)", -31), brilho(b.s18.surpresa, "S18: os olhos abrem (baixo)", -31.5),
  // S19 — loop: a música volta ao estado do quadro 0; sem som extra no corte do loop
  sopro(42.6, "whoosh-tunnel", "S19: push-in (whoosh-tunnel só 0,8 s, baixo; termina antes do loop)", 0.8, -33.5), brilho(b.s19.encosta, "S19: os micróbios aparecem (baixo)", -32.5),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[unha] ambiência proibida: ${s.som}`);
  if ((/whoosh|click|crunch|bubble/.test(s.som) || s.crunch) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[unha] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[unha] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.crunch && (s.dur! < 0.2 || s.dur! > 0.4)) throw new Error(`[unha] recorte de crunch fora de 0,2–0,4 s: ${s.nota}`);
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[unha] SFX passa do fim: ${s.nota}`);
});
{ const cr = SFX.filter((s) => s.crunch), soma = cr.reduce((a, s) => a + s.dur!, 0); if (soma > 3) throw new Error(`[unha] soma dos recortes de crunch ${soma.toFixed(2)} s > 3 s`);
  cr.forEach((s, i) => { if (i && s.t < cr[i - 1].t + cr[i - 1].dur! - 1e-6) throw new Error(`[unha] dois crunches ao mesmo tempo`); });
  const ini = cr.filter((s) => /mordida estala|dentes fecham|dentes batem/.test(s.nota)).map((s) => `${s.som}@${s.ini}`); if (new Set(ini).size !== 3) throw new Error(`[unha] as 3 mordidas precisam de recortes diferentes: ${ini}`); }
