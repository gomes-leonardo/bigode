// Tempos do Short "unha do pé (unha encravada)" ("Você corta a UNHA do pé do jeito errado?"), a 60 fps: 10 planos, 9
// cortes duros nos quadros pedidos, 9 transições de câmera 3D contínuas (T1–T9, sem corte) e as batidas DENTRO dos planos,
// com os tempos do pedido (que saem do public/unhape/voice.json). SEM CTA. O último quadro (1469) É o quadro 0.
import vozJson from "../../../public/unhape/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1470; // 24,500 s (1470 = 2·3·5·7²; períodos dos efeitos: 10, 15, 30, 35, 42, 49, 70, 98, 105)
const TEXTOS = [
  "Cortar a unha do pé assim pode encravar!",
  "Cortar os cantos arredondados, ou bem curtos, deixa a pele da lateral dobrar por cima da unha.",
  "Quando a unha cresce, a ponta fura a carne como uma lâmina.",
  "A pele incha, fica vermelha e pode sair pus.",
  "Essa é a unha encravada, que dói até para andar.",
  "O jeito certo é cortar reto, sem arredondar os cantos.",
  "Deixe os cantos livres, passando um pouco da pele.",
  "E da próxima vez que pegar o cortador de unha, lembre:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 86) throw new Error("[unhape] a fala tem 86 palavras");

// ---------- os 9 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [134, 297, 429, 609, 784, 956, 1132, 1268, 1369];
export const NP = CORTES.length + 1; // 10 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[unhape] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 9) throw new Error("[unhape] são 9 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 192, b: 287, plano: 2, nome: "órbita de 35° de cima para a frente do dedão" },
  T2: { a: 346, b: 421, plano: 3, nome: "dolly lateral curto até a lateral do dedão" },
  T3: { a: 485, b: 596, plano: 4, nome: "push-in lento até o canto que fura a pele" },
  T4: { a: 663, b: 771, plano: 5, nome: "órbita de 40° em volta da lateral inflamada" },
  T5: { a: 837, b: 943, plano: 6, nome: "órbita de 35° em volta do Palito com dor no dedão" },
  T6: { a: 1009, b: 1120, plano: 7, nome: "dolly de cima descendo até a borda reta" },
  T7: { a: 1154, b: 1257, plano: 8, nome: "órbita de 30° da frente para o lado, mostrando o canto livre" },
  T8: { a: 1337, b: 1366, plano: 9, nome: "dolly para frente em direção ao rosto e ao pé" },
  T9: { a: 1372, b: 1464, plano: 10, nome: "push-in até o close do Palito com o cortador, no enquadramento do quadro 0 (loop)" },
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
  s01: { corta: 0.0, gira: 0.35, outro: 0.7, lingua: 1.05, arred: 1.4, olha: 1.75, volta: 2.05 },
  s02: { entra: 2.3, corta: 2.75, t1: 3.2, outro: 3.65, curta: 4.16, texto2: 4.61 },
  s03: { entra: 5.0, dobra: 5.38, t2: 5.76, cobre: 6.15, setas: 6.58, outra: 6.91 },
  s04: { entra: 7.15, cresce: 7.62, t3: 8.08, empurra: 8.55, fura: 9.01, marca: 9.48, continua: 9.89 },
  s05: { entra: 10.2, incha: 10.63, t4: 11.05, veu: 11.47, pus: 11.95, pulsa: 12.43, cresce: 12.8 },
  s06: { entra: 13.11, pisa: 13.53, t5: 13.95, ondas: 14.36, recorte: 14.83, pula: 15.3, pulsam: 15.67 },
  s07: { entra: 15.98, encosta: 16.4, t6: 16.82, corta: 17.24, linha: 17.71, cantos: 18.19, brilha: 18.61 },
  s08: { entra: 18.92, t7: 19.24, livres: 19.66, setas: 20.07, check: 20.49, tranquila: 20.86 },
  s09: { entra: 21.19, pega: 21.54, levanta: 21.93, t8: 22.28, aproxima: 22.62 },
  // o gancho final entra em 1459 (24,317 s ≈ 24,30 s) para terminar de entrar (10 quadros) exatamente no quadro 1469
  s10: { t9: 22.87, encosta: 23.23, lingua: 23.63, corta: 23.99, gancho: 1459 / 60 },
} as const;
const NOMES: Record<string, string> = {
  "s01.corta": "quadro 0 já em ação: o cortador corta o canto em curva, o pedacinho salta, linhas de impacto, texto-gancho cheio", "s01.gira": "o pedacinho curvo gira no ar e cai", "s01.outro": "o cortador passa para o outro canto e arredonda também", "s01.lingua": "o Palito põe a língua mais para fora, concentrado", "s01.arred": "a unha fica com os cantos arredondados (brilho)", "s01.olha": "o Palito olha a unha cortada, satisfeito", "s01.volta": "o cortador volta para perto da unha",
  "s02.entra": "o dedão entra com mola 0,8", "s02.corta": "o cortador corta o canto em curva (pedacinho salta)", "s02.t1": "T1 começa: a câmera orbita para a frente", "s02.outro": "o outro canto é cortado em curva + texto CANTOS ARREDONDADOS (coral)", "s02.curta": "o cortador corta a unha bem curta (a tira cai)", "s02.texto2": "texto troca para OU BEM CURTOS + o contorno coral marca a borda curta",
  "s03.entra": "o corte transversal entra com mola 0,8", "s03.dobra": "a pele da lateral começa a dobrar por cima da borda", "s03.t2": "T2 começa: a câmera desliza até a lateral", "s03.cobre": "a pele cobre o canto da unha + texto PELE POR CIMA DA UNHA (coral)", "s03.setas": "as setas coral mostram a pele fechando", "s03.outra": "a outra lateral também dobra por cima",
  "s04.entra": "o close da lateral entra (zoom-punch único); tudo volta", "s04.cresce": "a unha começa a crescer para frente", "s04.t3": "T3 começa: a câmera avança até o canto", "s04.empurra": "o canto pontudo empurra a carne", "s04.fura": "a ponta fura a carne + linhas de impacto coral + texto COMO UMA LÂMINA (coral)", "s04.marca": "a marquinha coral aparece no ponto furado", "s04.continua": "a unha continua empurrando",
  "s05.entra": "a lateral entra com mola 0,8", "s05.incha": "a pele começa a inchar + texto INCHA (coral)", "s05.t4": "T4 começa: a câmera orbita a lateral", "s05.veu": "o véu coral se espalha + texto troca para VERMELHA", "s05.pus": "a gotinha de pus amarelo-claro aparece + texto troca para PODE SAIR PUS", "s05.pulsa": "a pele inchada pulsa de leve", "s05.cresce": "a gotinha cresce um pouco",
  "s06.entra": "o Palito entra deslizando com mola 0,8", "s06.pisa": "ele pisa e levanta o pé, careta de dor", "s06.t5": "T5 começa: a câmera orbita o Palito", "s06.ondas": "ondas de dor coral saem do dedão + texto UNHA ENCRAVADA (coral)", "s06.recorte": "o recorte 3D do dedão inflamado entra", "s06.pula": "ele pula num pé só + texto troca para DÓI ATÉ PARA ANDAR", "s06.pulsam": "as ondas de dor pulsam",
  "s07.entra": "o dedão visto de cima entra com mola 0,8", "s07.encosta": "o cortador encosta na unha", "s07.t6": "T6 começa: a câmera desce", "s07.corta": "o cortador corta reto, de um lado ao outro (a tira cai)", "s07.linha": "a linha menta reta aparece na borda + texto CORTE RETO (menta)", "s07.cantos": "os cantos quadrados ficam visíveis + texto troca para SEM ARREDONDAR", "s07.brilha": "a unha reta brilha de leve",
  "s08.entra": "o dedão de frente entra com mola 0,8", "s08.t7": "T7 começa: a câmera orbita para o lado", "s08.livres": "os cantos livres aparecem passando da pele + texto CANTOS LIVRES (menta)", "s08.setas": "as setas menta apontam os cantos", "s08.check": "o check menta aparece", "s08.tranquila": "a pele das laterais fica tranquila, sem dobrar",
  "s09.entra": "o Palito entra deslizando com mola 0,8", "s09.pega": "ele pega o cortador + texto LEMBRE: (menta)", "s09.levanta": "ele levanta o pé descalço", "s09.t8": "T8 começa: a câmera avança", "s09.aproxima": "o cortador se aproxima da unha",
  "s10.t9": "T9 continua: a câmera fecha no close do quadro 0", "s10.encosta": "o cortador encosta no canto da unha", "s10.lingua": "a língua aparece, concentrado", "s10.corta": "o corte em curva: o pedacinho salta, linhas de impacto", "s10.gancho": "o texto NÃO CORTE ASSIM surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[unhape] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[unhape] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["NÃO CORTE", "ASSIM"];
/** closes de rosto (S01, fim da S10): legenda em y 1500–1600 (centro 1550); Palito inteiro / da cintura para cima
 *  (S06, S09, começo da S10): y 1380–1490 (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T9.a;
/** a legenda da S10 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 10) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  if (p === 6 || p === 9) return 1435;
  return 1250;
};
/** o LEMBRE: da S09 continua no começo da S10 e sai (10 quadros, 1366–1376) antes do cartão final da versão TikTok (1380) */
export const LEMBRE_SAI = 1366 / FPS;

// ---------- trilha: marcos da música (scripts/som_unhape.py) ----------
export const PAYOFF = TS(4); // 7,15 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(2), abafa: 6.55, payoff: PAYOFF, calma: PAYOFF + 2.0, e: TS(7), loop: TS(9) };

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
const curto = (t: number, som: string, nota: string, dur = 0.2, pk = -32, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: RE(pk), dur, nota, ini, vel });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  clique(b.s01.corta, "S01: o corte do cortador no quadro 0 (camera-click, recorte de 0,12 s, baixo, 1 quadro depois do impacto)", -30.0, 0.0, 0.12, 1.0),
  clique(b.s01.outro, "S01: o segundo canto (camera-click, recorte de 0,1 s, bem baixo, outro início)", -32.0, 0.02, 0.1, 1.08),
  brilho(b.s01.arred, "S01: a unha arredondada (shimmer-touch muito baixo)", -34.0, 0.96, 0.05),
  // S02 — cantos arredondados ou bem curtos (T1)
  brilho(b.s02.entra, "S02: entrada (shimmer-touch muito baixo)", -34.0, 1.02, 0.08),
  clique(b.s02.corta, "S02: o corte em curva (camera-click, recorte de 0,12 s, bem baixo)", -32.2, 0.005, 0.12, 0.95),
  clique(b.s02.outro, "S02: o outro canto (camera-click, recorte de 0,1 s, bem baixo, outro início)", -32.4, 0.03, 0.1, 1.06),
  vidro(b.s02.outro + 0.12, "S02: texto CANTOS ARREDONDADOS (glass-hit baixo)", -31.0, 0.0, 0.13, 1.0),
  clique(b.s02.curta, "S02: o corte bem curto (camera-click, recorte de 0,12 s, bem baixo)", -32.0, 0.01, 0.12, 0.92),
  vidro(b.s02.texto2, "S02: troca para OU BEM CURTOS (glass-hit baixo, outro recorte)", -31.4, 0.12, 0.13, 1.06),
  // S03 — a pele da lateral dobra por cima (T2)
  brilho(b.s03.entra, "S03: entrada (shimmer-touch baixo)", -33.0, 0.94, 0.12),
  bolha(b.s03.dobra, "liquid-bubble", "S03: a pele dobrando (liquid-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32.6, 0.4, 1.06),
  vidro(b.s03.cobre, "S03: texto PELE POR CIMA DA UNHA (glass-hit baixo)", -31.0, 0.18, 0.13, 1.02),
  bolha(b.s03.outra, "liquid-bubble", "S03: a outra lateral dobrando (liquid-bubble, recorte de 0,25 s, bem baixo, outro início)", 0.25, -32.8, 0.55, 0.9),
  // S04 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música, a ponta da unha fura a carne (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  sopro(b.s04.cresce, "whoosh-air", "S04: a unha crescendo (whoosh-air, recorte de 0,3 s, bem baixo)", 0.3, -33.8, 0.12, 0.92),
  curto(b.s04.fura, "glass-break", "S04: a ponta furando (glass-break, primeiros 0,15 s, baixo, 1 quadro depois)", 0.15, -31.0, 0.0, 1.0),
  vidro(b.s04.fura + 0.16, "S04: texto COMO UMA LÂMINA (glass-hit baixo)", -31.2, 0.42, 0.13, 0.97),
  curto(b.s04.marca, "heartbeat-single", "S04: a marquinha coral (heartbeat-single, recorte curto e baixo)", 0.25, -32.0, undefined, 1.0),
  // S05 — incha, vermelha, pus (T4)
  brilho(b.s05.entra, "S05: entrada (shimmer-touch baixo)", -33.0, 1.03, 0.08),
  bolha(b.s05.incha, "liquid-bubble", "S05: o inchaço (liquid-bubble, recorte de 0,25 s, baixo)", 0.25, -31.6, 0.1, 0.95),
  vidro(b.s05.incha + 0.27, "S05: texto INCHA (glass-hit baixo)", -31.0, 0.6, 0.13, 1.0),
  vidro(b.s05.veu, "S05: troca para VERMELHA (glass-hit baixo, outro recorte)", -31.2, 0.3, 0.13, 1.05),
  bolha(b.s05.pus, "water-bubble", "S05: a gotinha (water-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32.4, 0.05, 1.04),
  vidro(b.s05.pus + 0.22, "S05: troca para PODE SAIR PUS (glass-hit baixo)", -31.2, 0.08, 0.13, 0.94),
  // S06 — dói até para andar (T5)
  brilho(b.s06.entra, "S06: o Palito entra (shimmer-touch baixo)", -32.6, 0.94, 0.12),
  curto(b.s06.pisa, "footstep-grass", "S06: o passo (footstep-grass, recorte de 0,2 s, bem baixo)", 0.2, -32.4, undefined, 1.0),
  curto(b.s06.ondas, "heartbeat-single", "S06: a dor (heartbeat-single, recorte curto e baixo)", 0.25, -32.0, undefined, 0.95),
  vidro(b.s06.ondas + 0.27, "S06: texto UNHA ENCRAVADA (glass-hit baixo)", -31.0, 0.05, 0.13, 0.98),
  curto(b.s06.pula, "footstep-grass", "S06: o pulo num pé só (footstep-grass, recorte de 0,2 s, bem baixo, outro início)", 0.2, -32.6, 0.25, 1.1),
  vidro(b.s06.pula + 0.22, "S06: troca para DÓI ATÉ PARA ANDAR (glass-hit baixo)", -31.2, 0.35, 0.13, 1.03),
  // S07 — o jeito certo: cortar reto (T6)
  brilho(b.s07.entra, "S07: entrada (shimmer-touch baixo)", -33.0, 1.04, 0.15),
  clique(b.s07.corta, "S07: o corte reto (camera-click, recorte de 0,12 s, bem baixo, 1 quadro depois)", -32.0, 0.006, 0.12, 1.02),
  vidro(b.s07.linha, "S07: texto CORTE RETO (glass-hit baixo)", -31.2, 0.68, 0.13, 0.98),
  vidro(b.s07.cantos, "S07: troca para SEM ARREDONDAR (glass-hit baixo)", -31.2, 0.9, 0.13, 1.03),
  // S08 — cantos livres (T7)
  brilho(b.s08.entra, "S08: entrada (shimmer-touch baixo)", -32.6, 0.94, 0.12),
  vidro(b.s08.livres, "S08: texto CANTOS LIVRES (glass-hit baixo)", -31.0, 0.05, 0.13, 1.0),
  brilho(b.s08.check, "S08: o check menta (shimmer-touch baixo, outro início)", -32.6, 1.06, 0.2),
  // S09 — pegando o cortador (T8)
  brilho(b.s09.entra, "S09: o Palito entra (shimmer-touch baixo)", -32.5, 1.01, 0.18),
  clique(b.s09.pega, "S09: o cortador (camera-click, recorte de 0,1 s, bem baixo)", -32.6, 0.02, 0.1, 0.92),
  vidro(b.s09.pega + 0.12, "S09: texto LEMBRE: (glass-hit baixo)", -31.0, 0.05, 0.13, 0.98),
  sopro(b.s09.t8, "whoosh-transition", "S09: início de T8 (whoosh-transition baixo e curto)", 0.3, -33.5, 0.15, 0.95),
  // S10 — volta ao quadro 0 (T9, loop)
  brilho(b.s10.t9, "S10: o push-in (shimmer-touch muito baixo)", -34.0, 1.03, 0.08),
  clique(b.s10.corta, "S10: o corte em curva (camera-click, recorte de 0,12 s, baixo, 1 quadro depois)", -30.0, 0.0, 0.12, 1.0),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[unhape] ambiência proibida: ${s.som}`);
  if (s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[unhape] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[unhape] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[unhape] shimmer-whoosh só em 7,15 s");
  if (s.som === "glass-hit" && (s.dur! < 0.12 - 1e-9 || s.dur! > 0.15 + 1e-9)) throw new Error(`[unhape] glass-hit fora de 0,12–0,15 s: ${s.nota}`);
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[unhape] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[unhape] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[unhape] dois cliques juntos"); });
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[unhape] recorte de bolha fora de 0,2–0,4 s: ${s.nota}`); });
}
