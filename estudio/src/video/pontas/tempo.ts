// Tempos do Short "pontas do cabelo" ("Cortar as pontas faz o cabelo crescer mais rápido?"), a 60 fps: 15 planos, 14
// cortes duros nos quadros pedidos, 10 transições de câmera 3D contínuas (T1–T10, sem corte) e as batidas DENTRO dos
// planos, com os tempos do pedido (que saem do public/pontas/voice.json). SEM CTA. O último quadro (1859) É o quadro 0.
import vozJson from "../../../public/pontas/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1860; // 31,000 s (períodos dos efeitos: divisores de 1860 — 10, 12, 15, 20, 30, 31, 60, 62, 93, 124…)
const TEXTOS = [
  "Você acha que cortar as pontas faz o cabelo crescer mais rápido?",
  "O fio que a tesoura corta já está morto: é só queratina, como a unha.",
  "Quem fabrica o cabelo é a raiz, escondida na pele, e ela cresce só um centímetro por mês, com ou sem tesoura.",
  "Então por que parece que cresce mais rápido?",
  "Porque a ponta dupla é uma rachadura que sobe pelo fio como um zíper.",
  "Sem cortar, o fio quebra no meio do caminho e perde o comprimento que tinha ganhado.",
  "Quando você corta a parte estragada, a rachadura para, e o cabelo deixa de quebrar.",
  "A raiz nem sentiu a tesoura.",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 14 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [120, 240, 372, 516, 648, 756, 864, 960, 1092, 1224, 1344, 1458, 1590, 1710];
export const NP = CORTES.length + 1; // 15 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 90) throw new Error(`[pontas] cortes ${CORTES[i - 1]} e ${c} a menos de 1,5 s`); });
if (CORTES.length !== 14) throw new Error("[pontas] são 14 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 132, b: 222, plano: 2, nome: "guindaste de 0,7 m + órbita de 30°: do Palito diante do espelho até o macro da mecha com as pontas duplas" },
  T2: { a: 258, b: 354, plano: 3, nome: "dolly macro ao longo do fio cortado, da ponta lisa até as escamas da cutícula" },
  T3: { a: 435, b: 510, plano: 4, nome: "mergulho seguindo o fio pela haste até atravessar a pele do couro cabeludo" },
  T4: { a: 552, b: 642, plano: 5, nome: "órbita de 40° em volta do bulbo do folículo, subindo até o fio sair da pele" },
  T5: { a: 660, b: 750, plano: 6, nome: "guindaste subindo ao lado da régua acompanhando o fio crescer 1 cm" },
  T6: { a: 768, b: 858, plano: 7, nome: "recuo descendo ao longo do fio, da ponta cortada até o bulbo calmo na raiz" },
  T7: { a: 972, b: 1074, plano: 9, nome: "travelling vertical acompanhando a rachadura subir pela haste como um zíper" },
  T8: { a: 1236, b: 1338, plano: 11, nome: "órbita de 35° em volta do ponto da quebra acompanhando o pedaço caindo" },
  T9: { a: 1470, b: 1578, plano: 13, nome: "push-in ao longo do fio até a ponta nova, reta e lisa" },
  T10: { a: 1740, b: 1859, plano: 15, nome: "subida ao longo do fio, atravessando a pele, até o enquadramento do quadro 0 (loop)" },
} as const;
export type IdTrans = keyof typeof TRANS;
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
/** progresso 0→1 da transição no quadro f */
export const kTrans = (k: IdTrans, f: number, b: number = TRANS[k].b, a: number = TRANS[k].a) => bezTrans(Math.min(1, Math.max(0, (f - a) / (b - a))));
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 8; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** cubic-bezier(0.16, 1, 0.3, 1) das batidas */
export const bezBat = (x: number) => bez(0.16, 1, 0.3, 1, x);

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { acao: 0.0, fecha: 0.45, racha: 0.9, abre: 1.35, gira: 1.8 },
  s02: { entra: 2.05, t1: 2.2, texto: 2.45, levanta: 2.65, pontas: 3.15, fimT1: 3.65 },
  s03: { entra: 4.05, t2: 4.3, texto: 4.75, escamas: 5.2, perola: 5.65, fimT2: 5.85 },
  s04: { entra: 6.25, texto: 6.7, brilho: 7.0, t3: 7.25, pele: 7.9, fimT3: 8.45 },
  s05: { entra: 8.65, texto: 9.05, t4: 9.2, celulas: 9.65, sobe: 10.15, fimT4: 10.65 },
  s06: { entra: 10.85, t5: 11.0, texto: 11.45, folha: 11.95, encosta: 12.45, fimT5: 12.5 },
  s07: { entra: 12.65, t6: 12.8, corta: 13.1, texto: 13.55, pulsa: 14.0, fimT6: 14.3 },
  s08: { entra: 14.45, interr: 14.85, texto: 15.25, reflexo: 15.55, chega: 15.85 },
  s09: { entra: 16.05, t7: 16.2, texto: 16.6, dentes: 17.0, sobe: 17.45, fimT7: 17.85 },
  s10: { entra: 18.25, texto: 18.7, sobe: 19.1, afasta: 19.6 },
  s11: { punch: 20.45, t8: 20.6, quebra: 20.95, texto: 21.4, frag: 21.85, fimT8: 22.25 },
  s12: { entra: 22.45, ganha: 22.85, texto: 23.25, perde: 23.65, marca: 24.05 },
  s13: { entra: 24.35, t9: 24.5, corta: 24.95, texto: 25.4, apaga: 25.85, fimT9: 26.3 },
  s14: { entra: 26.55, texto: 26.95, sobe: 27.35, degrau: 27.8, brilha: 28.2 },
  s15: { entra: 28.55, pulsa: 28.95, t10: 29.0, pele: 29.7, tesoura: 30.3, gancho: 30.75 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: as lâminas a 30% do fechamento sobre a mecha, o fio rachado em Y brilhando, o gancho cheio", "s01.fecha": "as lâminas fecham até 60%, a mecha se estica e os fios ondulam", "s01.racha": "o fio rachado em Y balança e um brilho coral percorre a rachadura", "s01.abre": "as lâminas abrem de novo 15% e um brilho azul-céu corre pelo aço", "s01.gira": "a mecha gira 5° e o bokeh desloca em paralaxe",
  "s02.entra": "o salão de maquete entra (mola 0,8) e o espelho acende suave", "s02.t1": "T1 começa: guindaste e órbita descendo para a mecha", "s02.texto": "texto SERÁ MESMO?", "s02.levanta": "o Palito levanta a mecha na altura dos olhos e a tesoura se aproxima", "s02.pontas": "as pontas duplas aparecem em close, abertas em Y", "s02.fimT1": "T1 termina: macro da mecha com as pontas duplas",
  "s03.entra": "o fio entra (mola 0,8), translúcido e quieto", "s03.t2": "T2 começa: dolly ao longo do fio", "s03.texto": "texto FIO MORTO", "s03.escamas": "as escamas da cutícula passam sob a câmera como telhas", "s03.perola": "um brilho pérola corre pela superfície e some", "s03.fimT2": "T2 termina: o fio quieto e translúcido em quadro",
  "s04.entra": "a bancada entra (mola 0,8), o fio e a unha lado a lado", "s04.texto": "texto COMO A UNHA", "s04.brilho": "o mesmo brilho azul-céu percorre o fio e a unha + a etiqueta QUERATINA", "s04.t3": "T3 começa: mergulho pela haste até a pele", "s04.pele": "o fio atravessa a superfície da pele e a câmera segue por dentro", "s04.fimT3": "T3 termina: o interior da pele escuro-quente em quadro",
  "s05.entra": "o corte do couro cabeludo entra (mola 0,8) e o bulbo acende em menta", "s05.texto": "texto A RAIZ FABRICA", "s05.t4": "T4 começa: órbita em volta do bulbo", "s05.celulas": "células menta nascem na base e empurram o fio novo", "s05.sobe": "o fio sobe pelo canal do folículo em pulsos", "s05.fimT4": "T4 termina: o fio saindo da superfície da pele",
  "s06.entra": "a régua de vidro entra deslizando, o fio ao lado", "s06.t5": "T5 começa: guindaste subindo ao lado da régua", "s06.texto": "texto 1 CM POR MÊS", "s06.folha": "a folha do calendário vira em 20 quadros e o fio sobe", "s06.encosta": "o fio encosta na marca de 1 cm e a marca acende menta", "s06.fimT5": "T5 termina: a ponta do fio na marca",
  "s07.entra": "a tesoura entra de cima (mola 0,8) na ponta do fio", "s07.t6": "T6 começa: a câmera desce ao longo do fio", "s07.corta": "a tesoura fecha, a ponta cortada cai girando em câmera lenta", "s07.texto": "texto A RAIZ NÃO SENTE", "s07.pulsa": "o bulbo menta pulsa calmo, no mesmo ritmo", "s07.fimT6": "T6 termina: o bulbo em quadro",
  "s08.entra": "o salão entra (mola 0,8) e o Palito passa a mão no cabelo", "s08.interr": "o ponto de interrogação de vidro cresce de escala 0", "s08.texto": "texto POR QUE PARECE?", "s08.reflexo": "o reflexo do espelho vira de desfiado para arrumado em 18 quadros", "s08.chega": "a câmera chega perto do espelho",
  "s09.entra": "a ponta do fio entra (mola 0,8) já aberta em Y", "s09.t7": "T7 começa: travelling vertical com a rachadura", "s09.texto": "texto PONTA DUPLA", "s09.dentes": "os dentes do zíper aparecem nos dois lados da fenda", "s09.sobe": "a rachadura sobe mais 20% pela haste", "s09.fimT7": "T7 termina: a rachadura no meio da haste",
  "s10.entra": "a haste entra (mola 0,8) com a fenda aberta embaixo", "s10.texto": "texto RACHA PRA CIMA", "s10.sobe": "a fenda sobe mais um palmo, os dentes abrem em stagger de 4 quadros", "s10.afasta": "os dois ramos se afastam e o brilho coral pulsa",
  "s11.punch": "zoom-punch único 1,10 → 1,00 e o fio se dobra no ponto da fenda", "s11.t8": "T8 começa: órbita em volta do ponto da quebra", "s11.quebra": "o fio quebra e o pedaço de baixo cai girando", "s11.texto": "texto QUEBRA NO MEIO", "s11.frag": "fragmentos minúsculos flutuam em câmera lenta", "s11.fimT8": "T8 termina: o fio mais curto, a ponta esfiapada",
  "s12.entra": "a régua e o fio entram (mola 0,8), a marca no meio", "s12.ganha": "brilho menta sobe pela base, o fio ganha embaixo", "s12.texto": "texto PERDE O QUE GANHOU", "s12.perde": "a ponta esfiapada solta um pedaço coral", "s12.marca": "a marca de comprimento parada pulsa",
  "s13.entra": "a tesoura entra de lado (mola 0,8) acima da fenda", "s13.t9": "T9 começa: push-in ao longo do fio", "s13.corta": "a tesoura fecha, a parte estragada cai girando", "s13.texto": "texto CORTA O ESTRAGADO", "s13.apaga": "a fenda coral para e apaga em menta", "s13.fimT9": "T9 termina: a ponta nova, reta e lisa, brilhando",
  "s14.entra": "a régua e o fio saudável entram (mola 0,8)", "s14.texto": "texto PARA DE QUEBRAR", "s14.sobe": "o brilho menta sobe pela base e a marca sobe junto", "s14.degrau": "a marca sobe mais um degrau", "s14.brilha": "a ponta lisa brilha em pérola e a câmera inclina 3°",
  "s15.entra": "o bulbo menta entra (mola 0,8), pulsando calmo", "s15.pulsa": "o pulso segue no mesmo ritmo e as células sobem", "s15.t10": "T10 começa: a câmera sobe ao longo do fio", "s15.pele": "o fio atravessa a pele e o salão desfocado aparece ao fundo", "s15.tesoura": "a tesoura entra em quadro por cima, abrindo em câmera lenta", "s15.gancho": "o texto-gancho cheio; o último quadro é o quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[pontas] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[pontas] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|sobe|aparece/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["CORTAR AS PONTAS", "FAZ CRESCER?"];
export const PLANOS_PALITO = [2, 8];
/** planos com o Palito de longe: a legenda desce para y≈1440; nos macros fica em y≈1250 */
export const yLegenda = (f: number) => (PLANOS_PALITO.includes(planoEm(f)) ? 1440 : 1250);

// ---------- trilha: marcos da música (scripts/som_pontas.py) ----------
export const PAYOFF = TS(13); // 24,30 s: o corte limpo (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { s02: TS(2), s04: TS(4), s06: TS(6), s08: TS(8), s09: TS(9), s12: TS(12), abafa: 23.8, s13: TS(13), s15: TS(15), payoff: PAYOFF };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const RE = (pk: number) => Math.min(-22, pk + 8.5);
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4];
const PKW = [-28.6, -29.2, -28.3, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.3, -29.0];
/** um whoosh baixo e curto começando 6 quadros (0,10 s) antes de cada um dos 14 cortes (o nome vem da cena que ENTRA) */
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31, dur = 0.14, forte = false): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, forte });
const vidro = (t: number, nota: string, pk = -30, ini?: number, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.7, ini, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.7, vel, ini });
/** batimento único: recorte baixo, cada um com volume e início diferentes (nunca um batimento fixo) */
const coracao = (t: number, nota: string, pk: number, ini: number): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), ini, nota: `${nota} (abafado, passa-baixa 400 Hz, recorte a partir de ${ini.toFixed(3)} s)`, dur: 0.45, pb: 400 });
/** recorte curto de whoosh (0,3–0,6 s; o whoosh-tunnel só 0,8 s), bem baixo */
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
/** recorte da tesoura (0,2–0,4 s), bem baixo, cada um com início diferente; 1 quadro depois do fechamento na imagem */
const tesoura = (t: number, nota: string, dur: number, ini: number, pk: number): Sfx => ({ t: t + F1, som: "scissors-cut", pk: Math.min(-28.5, pk), nota: `${nota} (recorte de ${dur.toFixed(2)} s a partir de ${ini.toFixed(2)} s)`, dur, ini, forte: true });
const vidroQ = (t: number, nota: string, dur: number, pk: number): Sfx => ({ t: t + F1, som: "glass-break", pk, nota: `${nota} (só os primeiros ${dur.toFixed(2)} s)`, dur, ini: 0, forte: true });
const agua = (t: number, som: string, nota: string, dur = 0.35, pk = -30, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  tesoura(b.s01.fecha, "S01: as lâminas fecham até 60%", 0.25, 0.06, -30.5), brilho(b.s01.racha, "S01: o brilho coral na rachadura (baixo)", -32),
  // S02 — o salão, o Palito, T1
  brilho(b.s02.entra, "S02: o salão entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.42, -32.5), vidro(b.s02.texto, "S02: texto SERÁ MESMO? (baixo)", -30.5, 0.05),
  tesoura(b.s02.levanta, "S02: a tesoura abrindo e se aproximando", 0.22, 0.52, -31.5),
  // S03 — o fio morto (T2)
  sopro(b.s03.t2, "whoosh-tunnel", "S03: início de T2 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33), vidro(b.s03.texto, "S03: texto FIO MORTO (baixo)", -30, 0.2), brilho(b.s03.perola, "S03: o brilho pérola (baixo)", -31.5, 1.04),
  // S04 — como a unha (T3)
  brilho(b.s04.entra, "S04: a bancada entra (baixo)", -32.5, 0.95, 0.06), vidro(b.s04.texto, "S04: texto COMO A UNHA (baixo)", -30.5, 0.35), sopro(b.s04.t3, "whoosh-tunnel", "S04: início de T3 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.1),
  // S05 — a raiz fabrica (T4)
  brilho(b.s05.entra, "S05: o bulbo acende (baixo)", -32, 1.02, 0.09), vidro(b.s05.texto, "S05: texto A RAIZ FABRICA (baixo)", -30.5, 0.55), sopro(b.s05.t4, "whoosh-swoosh", "S05: início de T4 (baixo)", 0.4, -33, 0.04), coracao(b.s05.celulas, "S05: o pulso do bulbo", -30.4, 0.02),
  // S06 — 1 cm por mês (T5)
  brilho(b.s06.entra, "S06: a régua entra (baixo)", -32.2, 0.99, 0.12), sopro(b.s06.t5, "whoosh-air", "S06: T5 (recorte curto de whoosh-air, baixo)", 0.36, -32.8, 0.08), vidro(b.s06.texto, "S06: texto 1 CM POR MÊS (baixo)", -30.5, 0.9), clique(b.s06.folha, "S06: a folha do calendário virando (camera-click, baixo)", -31.5, 0.14),
  // S07 — a raiz não sente (T6)
  sopro(b.s07.t6, "whoosh-swoosh", "S07: início de T6 (baixo)", 0.4, -33.2, 0.07), tesoura(b.s07.corta, "S07: a tesoura fecha na ponta", 0.3, 1.18, -30.8), vidro(b.s07.texto, "S07: texto A RAIZ NÃO SENTE (baixo)", -30.5, 1.05), coracao(b.s07.pulsa, "S07: o bulbo pulsa calmo (volume e início diferentes)", -31.3, 0.05),
  // S08 — a dúvida
  brilho(b.s08.entra, "S08: o salão entra (baixo)", -32.5, 1.03, 0.15), vidro(b.s08.interr, "S08: o ponto de interrogação (baixo)", -31, 0.12), vidro(b.s08.texto, "S08: texto POR QUE PARECE? (baixo)", -30.5, 0.62), clique(b.s08.reflexo + 0.1, "S08: o reflexo trocando (camera-click, baixo)", -31.8, 0.14),
  // S09 — a ponta dupla (T7)
  brilho(b.s09.entra, "S09: a ponta abrindo (baixo)", -31.5, 0.94), sopro(b.s09.t7, "whoosh-windy", "S09: T7, baixo e curto", 0.4, -33.5, 0.05), vidro(b.s09.texto, "S09: texto PONTA DUPLA (baixo)", -30.5, 0.28), vidroQ(b.s09.dentes, "S09: o estalo da fenda", 0.15, -31.5),
  // S10 — racha pra cima
  brilho(b.s10.entra, "S10: a haste entra (baixo)", -32, 0.98, 0.2), vidro(b.s10.texto, "S10: texto RACHA PRA CIMA (baixo)", -30.5, 0.8), clique(b.s10.sobe, "S10: os dentes abrindo (camera-click, baixo)", -31.2, 0.14),
  // S11 — quebra (T8)
  sopro(b.s11.t8, "whoosh-air", "S11: T8 (recorte curto de whoosh-air, baixo)", 0.34, -33, 0.15), vidroQ(b.s11.quebra, "S11: a quebra", 0.2, -29.5), vidro(b.s11.texto, "S11: texto QUEBRA NO MEIO (baixo)", -30.5, 0.45), brilho(b.s11.frag, "S11: os fragmentos (baixo)", -32.5, 1.06, 0.05),
  // S12 — perde o que ganhou
  brilho(b.s12.entra, "S12: a régua entra (baixo)", -32.4, 1.01, 0.07), agua(b.s12.ganha, "liquid-bubble", "S12: o brilho menta subindo (liquid-bubble, baixo)", 0.42, -30.8, 0.02), vidro(b.s12.texto, "S12: texto PERDE O QUE GANHOU (baixo)", -30.5, 0.15), clique(b.s12.marca, "S12: a marca pulsando (camera-click, baixo)", -31.6, 0.14),
  // S13 — PAYOFF: o corte limpo (o SFX mais alto do vídeo, ≤ −18 dBFS), T9
  { t: PAYOFF + F1, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o alívio do corte limpo (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  sopro(b.s13.t9, "whoosh-swoosh", "S13: início de T9 (bem baixo, sob o payoff)", 0.38, -34, 0.1), tesoura(b.s13.corta, "S13: a tesoura fecha acima da fenda", 0.28, 1.74, -30.2), vidro(b.s13.texto, "S13: texto CORTA O ESTRAGADO (baixo)", -31, 0.75), brilho(b.s13.apaga, "S13: a fenda apagando (baixo)", -32.5, 0.96, 0.18),
  // S14 — para de quebrar
  brilho(b.s14.entra, "S14: a régua e o fio saudável entram (baixo)", -32.2, 1.0, 0.1), vidro(b.s14.texto, "S14: texto PARA DE QUEBRAR (baixo)", -30.5, 0.95), agua(b.s14.sobe, "liquid-bubble", "S14: o brilho menta (liquid-bubble, outro recorte)", 0.4, -31, 0.3, 0.96), clique(b.s14.degrau, "S14: a marca subindo (camera-click, baixo)", -31.4, 0.14),
  // S15 — o loop
  brilho(b.s15.entra, "S15: o bulbo entra (baixo)", -32.5, 0.99, 0.22), coracao(b.s15.pulsa, "S15: o bulbo (volume e início diferentes dos outros)", -30.9, 0.035), sopro(b.s15.t10, "whoosh-tunnel", "S15: início de T10 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.04), tesoura(b.s15.tesoura, "S15: a tesoura entrando por cima", 0.22, 2.3, -32),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[pontas] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|scissors|glass-break/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[pontas] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[pontas] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF - F1) > 1e-6) throw new Error("[pontas] shimmer-whoosh só em 24,30 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[pontas] SFX passa do fim: ${s.nota}`);
});
{
  const te = SFX.filter((s) => s.som === "scissors-cut"); if (te.length !== 5) throw new Error("[pontas] são 5 recortes de tesoura");
  if (te.reduce((a, s) => a + s.dur!, 0) > 2) throw new Error("[pontas] soma dos recortes de tesoura > 2 s");
  if (new Set(te.map((s) => s.ini)).size !== 5) throw new Error("[pontas] cada tesoura com início diferente");
  te.forEach((s, i) => { if (s.dur! < 0.2 || s.dur! > 0.4) throw new Error("[pontas] tesoura fora de 0,2–0,4 s"); if (i && s.t < te[i - 1].t + te[i - 1].dur!) throw new Error("[pontas] duas tesouras ao mesmo tempo"); });
  const cor = SFX.filter((s) => s.som === "heartbeat-single"); if (cor.length !== 3) throw new Error("[pontas] são 3 heartbeat-single");
  if (new Set(cor.map((s) => s.ini)).size !== 3 || new Set(cor.map((s) => s.pk)).size !== 3) throw new Error("[pontas] batimentos com início e volume diferentes");
}
