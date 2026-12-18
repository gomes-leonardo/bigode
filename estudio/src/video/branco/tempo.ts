// Tempos do Short "cabelo branco (arrancar)" ("Arrancar CABELO BRANCO faz nascer mais?"), a 60 fps: 10 planos, 9 cortes
// duros nos quadros pedidos, 9 transições de câmera 3D contínuas (T1–T9, sem corte) e as batidas DENTRO dos planos, com
// os tempos do pedido (que saem do public/branco/voice.json). SEM CTA. O último quadro (1469) É o quadro 0.
import vozJson from "../../../public/branco/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1470; // 24,500 s (1470 = 2·3·5·7²; períodos dos efeitos: 10, 15, 30, 35, 42, 49, 70, 98, 105)
const TEXTOS = [
  "Arrancar um cabelo branco não faz nascer mais brancos!",
  "Cada folículo produz um fio só, e não avisa os vizinhos.",
  "O fio fica branco quando os melanócitos param de fazer melanina, a cor do cabelo.",
  "O fio arrancado volta a nascer branco do mesmo jeito.",
  "Mas arrancar sempre machuca o folículo.",
  "Com o tempo, ele pode parar de produzir fio e deixar uma falha.",
  "Prefira cortar o fio branco com uma tesourinha.",
  "E da próxima vez que achar um cabelo branco, lembre:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 82) throw new Error("[branco] a fala tem 82 palavras");

// ---------- os 9 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [168, 367, 500, 626, 796, 926, 1127, 1276, 1373];
export const NP = CORTES.length + 1; // 10 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[branco] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 9) throw new Error("[branco] são 9 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 248, b: 358, plano: 2, nome: "a câmera mergulha pelo couro cabeludo e orbita 35° até o folículo do fio branco" },
  T2: { a: 392, b: 491, plano: 3, nome: "dolly lento para dentro do folículo até o bulbo" },
  T3: { a: 523, b: 617, plano: 4, nome: "órbita de 30° em volta do bulbo acompanhando o fio branco subindo" },
  T4: { a: 680, b: 785, plano: 5, nome: "guindaste subindo acompanhando o fio branco novo" },
  T5: { a: 846, b: 918, plano: 6, nome: "push-in lento no folículo irritado" },
  T6: { a: 1006, b: 1115, plano: 7, nome: "guindaste subindo de dentro do folículo até a superfície do couro cabeludo" },
  T7: { a: 1181, b: 1266, plano: 8, nome: "órbita de 35° em volta do Palito com a tesourinha" },
  T8: { a: 1339, b: 1370, plano: 9, nome: "dolly para frente em direção ao rosto do Palito" },
  T9: { a: 1376, b: 1465, plano: 10, nome: "push-in até o close do Palito com a pinça, no enquadramento do quadro 0 (loop)" },
} as const;
export type IdTrans = keyof typeof TRANS;
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 14; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** ease in-out das transições: cubic-bezier(0.45, 0, 0.15, 1) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
export const kTrans = (k: IdTrans, f: number) => bezTrans(Math.min(1, Math.max(0, (f - TRANS[k].a) / (TRANS[k].b - TRANS[k].a))));
/** cubic-bezier(0.16, 1, 0.3, 1) das batidas */
export const bezBat = (x: number) => bez(0.16, 1, 0.3, 1, x);

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { arranca: 0.0, sai: 0.4, olha: 0.8, abre: 1.2, franze: 1.6, desce: 2.0, espelho: 2.45 },
  s02: { entra: 2.85, foliculos: 3.28, destaca: 3.71, t1: 4.14, texto: 4.63, pontos: 5.11, texto2: 5.54, quietos: 5.92 },
  s03: { entra: 6.17, t2: 6.53, melano: 6.95, graos: 7.36, sobe: 7.78, continua: 8.1 },
  s04: { perde: 8.38, t3: 8.72, param: 9.12, novo: 9.56, sobe: 10.0 },
  s05: { puxa: 10.49, vazio: 10.89, t4: 11.34, cresce: 11.74, texto: 12.19, parados: 12.64, chega: 13.04 },
  s06: { arranca: 13.31, veu: 13.68, t5: 14.1, arranca2: 14.52, torto: 14.99 },
  s07: { entra: 15.49, fino: 15.9, nenhum: 16.35, t6: 16.76, superficie: 17.21, falha: 17.67, contorno: 18.12, lisa: 18.53 },
  s08: { entra: 18.84, aproxima: 19.26, t7: 19.68, corta: 20.1, cai: 20.58, sorri: 21.0 },
  s09: { entra: 21.31, acha: 21.63, pinca: 22.0, t8: 22.32, hesita: 22.65 },
  // o gancho final entra em 1459 (24,317 s ≈ 24,33 s) para terminar de entrar (10 quadros) exatamente no quadro 1469
  s10: { t9: 22.93, prende: 23.27, puxa: 23.65, sai: 24.04, gancho: 1459 / 60 },
} as const;
const NOMES: Record<string, string> = {
  "s01.arranca": "quadro 0 já em ação: a pinça arranca o fio branco com o bulbo, as linhas de impacto saltam, texto-gancho cheio", "s01.sai": "o fio branco sai inteiro e balança na pinça", "s01.olha": "o Palito olha o fio branco arrancado, olhos arregalados", "s01.abre": "as linhas de impacto se abrem e somem suaves", "s01.franze": "o Palito franze a testa, preocupado", "s01.desce": "a pinça com o fio branco desce um pouco", "s01.espelho": "o Palito volta o olhar para o espelho",
  "s02.entra": "o corte do couro cabeludo entra com mola 0,8", "s02.foliculos": "os folículos aparecem um a um, cada um com um fio", "s02.destaca": "o fio branco se destaca entre os castanhos", "s02.t1": "T1 começa: a câmera mergulha e orbita até o folículo do fio branco", "s02.texto": "texto 1 FOLÍCULO = 1 FIO (manteiga)", "s02.pontos": "as linhas pontilhadas entre os folículos aparecem e se apagam", "s02.texto2": "texto troca para NÃO AVISA OS VIZINHOS", "s02.quietos": "os folículos vizinhos seguem quietos, cada um com seu fio",
  "s03.entra": "o folículo em corte entra com mola 0,8", "s03.t2": "T2 começa: a câmera avança até o bulbo", "s03.melano": "os melanócitos em estrela aparecem em volta do bulbo + texto MELANÓCITOS (marrom-dourado)", "s03.graos": "os grãozinhos de melanina saem dos melanócitos e entram no fio", "s03.sobe": "o fio sobe castanho-escuro", "s03.continua": "os grãozinhos continuam entrando no fio",
  "s04.perde": "os melanócitos começam a perder a cor", "s04.t3": "T3 começa: a câmera orbita o bulbo", "s04.param": "os melanócitos ficam cinza-claro e param + texto SEM MELANINA (branco)", "s04.novo": "o fio novo sai branco do bulbo", "s04.sobe": "o fio branco sobe pelo folículo",
  "s05.puxa": "a pinça puxa o fio branco para fora, com o bulbo", "s05.vazio": "o folículo fica vazio", "s05.t4": "T4 começa: a câmera sobe", "s05.cresce": "o fio branco novo começa a crescer do bulbo", "s05.texto": "texto NASCE BRANCO DE NOVO (branco) + o fio novo sobe", "s05.parados": "os melanócitos cinza-claro continuam parados", "s05.chega": "o fio branco novo chega à superfície",
  "s06.arranca": "a pinça arranca de novo (zoom-punch único); tudo volta", "s06.veu": "o véu coral de irritação aparece na parede do folículo", "s06.t5": "T5 começa: a câmera avança no folículo", "s06.arranca2": "mais um arranco + texto MACHUCA O FOLÍCULO (coral)", "s06.torto": "o folículo fica mais estreito e torto",
  "s07.entra": "o folículo fechando entra com mola 0,8", "s07.fino": "o folículo fica fino e cinza-claro", "s07.nenhum": "nenhum fio novo nasce", "s07.t6": "T6 começa: a câmera sobe até a superfície", "s07.superficie": "a superfície aparece com os fios castanhos", "s07.falha": "a falha lisa aparece + texto PODE DEIXAR UMA FALHA (coral)", "s07.contorno": "o contorno coral fino marca a falha", "s07.lisa": "a falha continua lisa entre os fios",
  "s08.entra": "o Palito com a tesourinha entra deslizando com mola 0,8", "s08.aproxima": "a tesourinha se aproxima do fio branco", "s08.t7": "T7 começa: a câmera orbita o Palito", "s08.corta": "a tesourinha corta o fio branco + texto CORTE COM A TESOURINHA (menta)", "s08.cai": "o fio cortado cai devagar + o check menta aparece", "s08.sorri": "o Palito sorri aliviado",
  "s09.entra": "o Palito entra deslizando com mola 0,8", "s09.acha": "ele passa a mão pelo cabelo e acha o fio branco + texto LEMBRE: (menta)", "s09.pinca": "a pinça sobe até o fio branco", "s09.t8": "T8 começa: a câmera avança em direção ao rosto", "s09.hesita": "ele hesita com a pinça no fio",
  "s10.t9": "T9 continua: a câmera fecha no close do quadro 0", "s10.prende": "a pinça prende o fio branco", "s10.puxa": "o braço puxa, careta de susto", "s10.sai": "o fio sai com o bulbo, as linhas de impacto saltam", "s10.gancho": "o texto NÃO NASCEM MAIS BRANCOS surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[branco] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[branco] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["NÃO NASCEM", "MAIS BRANCOS"];
/** closes de rosto (S01, fim da S10): legenda em y 1500–1600 (centro 1550); Palito inteiro / da cintura para cima
 *  (S08, S09, começo da S10): y 1380–1490 (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T9.a;
/** a legenda da S10 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 10) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  if (p >= 8) return 1435;
  return 1250;
};
/** o LEMBRE: da S09 continua no começo da S10 e sai (10 quadros, 1366–1376) antes do cartão final da versão TikTok (1380) */
export const LEMBRE_SAI = 1366 / FPS;

// ---------- trilha: marcos da música (scripts/som_branco.py) ----------
export const PAYOFF = TS(6); // 13,267 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), abafa: 12.66, payoff: PAYOFF, calma: PAYOFF + 2.0, e: TS(8), loop: TS(9) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
// os whooshes dos cortes: o nome de cada um vem da linha "Som" da cena que ENTRA no corte
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38, 0.36];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.7];
const INIW = [undefined, 0.03, 0.06, undefined, 0.03, 0.4, 0.05, 0.12, 0.02];
const VELW = [1.0, 1.0, 1.04, 0.97, 1.0, 1.02, 0.95, 1.03, 0.98];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: INIW[i], vel: VELW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
/** vidro, brilho e recortes: pico ≤ −28,5 dBFS (como whooshes e cliques) */
const RE = (pk: number) => Math.min(-28.5, pk + 2);
const vidro = (t: number, nota: string, pk = -30.5, ini?: number, dur = 0.13, vel?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur, ini, vel });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.12, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: RE(pk), nota, dur, ini, vel });
const bolha = (t: number, som: string, nota: string, dur = 0.2, pk = -31, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: RE(pk), dur, nota, ini, vel, agua: true });
const sopro = (t: number, som: string, nota: string, dur = 0.3, pk = -33.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: RE(pk), nota, dur, ini, vel });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  clique(b.s01.arranca, "S01: o arranco do quadro 0 (camera-click, recorte de 0,12 s, baixo, 1 quadro depois do impacto)", -30.0, 0.0, 0.12, 1.0),
  brilho(b.s01.olha, "S01: o fio balançando (shimmer-touch muito baixo)", -34.0, 0.96, 0.05),
  vidro(b.s01.franze, "S01: a testa franzida (glass-hit, recorte de 0,12 s, bem baixo)", -32.6, 0.02, 0.12, 0.94),
  // S02 — cada folículo produz um fio só (T1)
  brilho(b.s02.entra, "S02: entrada (shimmer-touch muito baixo)", -34.0, 1.02, 0.08),
  vidro(b.s02.texto, "S02: texto 1 FOLÍCULO = 1 FIO (glass-hit baixo)", -31.0, 0.0, 0.13, 1.0),
  brilho(b.s02.pontos, "S02: as linhas pontilhadas (shimmer-touch muito baixo, outro início)", -34.0, 1.08, 0.25),
  vidro(b.s02.texto2, "S02: troca para NÃO AVISA OS VIZINHOS (glass-hit baixo, outro recorte)", -31.4, 0.12, 0.13, 1.06),
  // S03 — o bulbo e os melanócitos (T2)
  brilho(b.s03.entra, "S03: entrada (shimmer-touch baixo)", -33.0, 0.94, 0.12),
  brilho(b.s03.melano, "S03: os melanócitos aparecendo (shimmer-touch baixo, outro início)", -32.8, 1.05, 0.3),
  vidro(b.s03.melano + 0.15, "S03: texto MELANÓCITOS (glass-hit baixo)", -31.0, 0.18, 0.13, 1.02),
  bolha(b.s03.graos, "liquid-bubble", "S03: os grãozinhos de melanina (liquid-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32.6, 0.4, 1.06),
  // S04 — os melanócitos param (T3)
  brilho(b.s04.perde, "S04: a perda de cor (shimmer-touch muito baixo)", -34.2, 0.97, 0.18),
  vidro(b.s04.param, "S04: texto SEM MELANINA (glass-hit baixo)", -31.2, 0.42, 0.13, 0.97),
  sopro(b.s04.novo, "whoosh-air", "S04: o fio branco subindo (whoosh-air, recorte de 0,3 s, bem baixo)", 0.3, -33.8, 0.12, 0.92),
  // S05 — o fio arrancado volta a nascer branco (T4)
  clique(b.s05.puxa, "S05: o arranco (camera-click, recorte de 0,12 s, bem baixo, 1 quadro depois)", -32.4, 0.004, 0.12, 0.96),
  brilho(b.s05.cresce, "S05: o fio novo (shimmer-touch baixo)", -32.6, 1.03, 0.08),
  vidro(b.s05.texto, "S05: texto NASCE BRANCO DE NOVO (glass-hit baixo)", -31.0, 0.6, 0.13, 1.0),
  // S06 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música, a pinça arranca de novo e machuca o folículo (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  clique(b.s06.arranca, "S06: o arranco (camera-click, recorte de 0,12 s, bem baixo, 1 quadro depois)", -32.0, 0.01, 0.12, 1.04),
  clique(b.s06.arranca2, "S06: o novo arranco (camera-click, recorte de 0,1 s, bem baixo, outro início)", -32.4, 0.03, 0.1, 1.1),
  vidro(b.s06.arranca2 + 0.14, "S06: texto MACHUCA O FOLÍCULO (glass-hit baixo)", -31.0, 0.35, 0.13, 1.03),
  // S07 — a falha (T6)
  brilho(b.s07.entra, "S07: entrada (shimmer-touch baixo)", -33.0, 1.04, 0.15),
  bolha(b.s07.nenhum, "liquid-bubble", "S07: o folículo fechando (liquid-bubble, recorte de 0,2 s, bem baixo, outro início)", 0.2, -32.8, 0.55, 0.88),
  sopro(b.s07.t6, "whoosh-transition", "S07: início de T6 (whoosh-transition baixo e curto)", 0.34, -33.5, 0.2, 1.05),
  vidro(b.s07.falha, "S07: texto PODE DEIXAR UMA FALHA (glass-hit baixo)", -31.2, 0.68, 0.13, 0.98),
  // S08 — a tesourinha (T7)
  brilho(b.s08.entra, "S08: o Palito entra (shimmer-touch baixo)", -32.6, 0.94, 0.12),
  clique(b.s08.corta, "S08: o corte da tesourinha (camera-click, recorte de 0,12 s, bem baixo, 1 quadro depois)", -32.0, 0.006, 0.12, 1.08),
  vidro(b.s08.corta + 0.14, "S08: texto CORTE COM A TESOURINHA (glass-hit baixo)", -31.2, 0.9, 0.13, 1.03),
  brilho(b.s08.cai, "S08: o check menta (shimmer-touch baixo, outro início)", -32.6, 1.06, 0.2),
  // S09 — achando um cabelo branco (T8)
  brilho(b.s09.entra, "S09: o Palito entra (shimmer-touch baixo)", -32.5, 1.01, 0.18),
  vidro(b.s09.acha, "S09: texto LEMBRE: (glass-hit baixo)", -31.0, 0.05, 0.13, 0.98),
  clique(b.s09.pinca, "S09: a pinça (camera-click, recorte de 0,1 s, bem baixo)", -32.6, 0.02, 0.1, 0.92),
  sopro(b.s09.t8, "whoosh-transition", "S09: início de T8 (whoosh-transition baixo e curto)", 0.3, -33.5, 0.15, 0.95),
  // S10 — volta ao quadro 0 (T9, loop)
  brilho(b.s10.t9, "S10: o push-in (shimmer-touch muito baixo)", -34.0, 1.03, 0.08),
  clique(b.s10.sai, "S10: o arranco (camera-click, recorte de 0,12 s, baixo, 1 quadro depois)", -30.0, 0.0, 0.12, 1.0),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[branco] ambiência proibida: ${s.som}`);
  if (s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[branco] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[branco] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[branco] shimmer-whoosh só em 13,27 s");
  if (s.som === "glass-hit" && (s.dur! < 0.12 - 1e-9 || s.dur! > 0.15 + 1e-9)) throw new Error(`[branco] glass-hit fora de 0,12–0,15 s: ${s.nota}`);
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[branco] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[branco] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[branco] dois cliques juntos"); });
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[branco] recorte de bolha fora de 0,2–0,4 s: ${s.nota}`); });
}
