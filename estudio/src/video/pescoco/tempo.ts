// Tempos do Short "estalar o pescoço" ("Estalar o PESCOÇO faz mal pra você?"), a 60 fps: 10 planos, 9 cortes duros nos
// quadros pedidos, 9 transições de câmera 3D contínuas (T1–T9, sem corte) e as batidas DENTRO dos planos, com os tempos
// do pedido (que saem do public/pescoco/voice.json). SEM CTA. O último quadro (1499) É o quadro 0.
import vozJson from "../../../public/pescoco/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1500; // 25,000 s (1500 = 2²·3·5³; períodos dos efeitos: 10, 15, 20, 30, 50, 60, 75, 100, 150)
const TEXTOS = [
  "Esse estalo do pescoço não é osso quebrando!",
  "São bolhas de gás no líquido sinovial da articulação.",
  "Ele fica na cápsula entre as vértebras do pescoço.",
  "Mas forçar com um tranco pode machucar uma artéria.",
  "É a artéria vertebral, que leva sangue ao cérebro.",
  "Raro, mas pode causar um derrame.",
  "Estale com cuidado, sem forçar.",
  "Se doer, der tontura ou a visão falhar, procure um médico.",
  "E da próxima vez que o pescoço pedir um estalo, lembre:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 77) throw new Error("[pescoco] a fala tem 77 palavras");

// ---------- os 9 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [151, 331, 496, 675, 835, 956, 1070, 1276, 1376];
export const NP = CORTES.length + 1; // 10 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[pescoco] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 9) throw new Error("[pescoco] são 9 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 226, b: 325, plano: 2, nome: "a câmera mergulha pela lateral do pescoço e orbita 35° até a articulação entre as vértebras" },
  T2: { a: 382, b: 487, plano: 3, nome: "travelling vertical subindo pela coluna cervical até a cápsula" },
  T3: { a: 547, b: 663, plano: 4, nome: "órbita de 40° de trás para a lateral, mostrando a artéria vertebral" },
  T4: { a: 729, b: 825, plano: 5, nome: "guindaste subindo acompanhando a artéria do pescoço até o cérebro" },
  T5: { a: 861, b: 947, plano: 6, nome: "push-in lento pela artéria até o ponto do coágulo" },
  T6: { a: 1003, b: 1064, plano: 7, nome: "órbita de 35° em volta do Palito virando a cabeça (12° de deriva lenta desde o corte 956 + 23° na janela, para não passar de 90 °/s e 3 m/s)" },
  T7: { a: 1127, b: 1264, plano: 8, nome: "dolly lateral acompanhando o Palito com dor, tontura e visão falhando" },
  T8: { a: 1338, b: 1374, plano: 9, nome: "dolly para frente em direção ao rosto do Palito" },
  T9: { a: 1380, b: 1495, plano: 10, nome: "push-in até o close do Palito com as mãos na cabeça, no enquadramento do quadro 0 (loop)" },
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
  s01: { estalo: 0.0, gira: 0.4, alivio: 0.8, abre: 1.2, solta: 1.6, volta: 2.0, maos: 2.35 },
  s02: { entra: 2.56, encostadas: 2.96, brilha: 3.36, t1: 3.76, separa: 4.21, bolha: 4.61, texto2: 5.01, pulsa: 5.36 },
  s03: { entra: 5.56, vertebras: 5.96, t2: 6.36, capsula: 6.81, texto: 7.26, balanca: 7.66, gira: 8.06 },
  s04: { entra: 8.31, arteria: 8.71, t3: 9.11, tranco: 9.56, dobra: 10.0, pulsa: 10.45, volta: 10.85 },
  s05: { entra: 11.25, acende: 11.7, t4: 12.15, pontos: 12.55, texto: 13.0, brilha: 13.45, sobem: 13.75 },
  s06: { entra: 13.97, t5: 14.35, marca: 14.77, coagulo: 15.2, texto2: 15.57 },
  s07: { entra: 15.99, vira: 16.33, t6: 16.72, estalinho: 17.11, check: 17.5 },
  s08: { entra: 17.89, dor: 18.31, t7: 18.78, tonto: 19.24, visao: 19.76, ajuda: 20.28, cruz: 20.75 },
  s09: { entra: 21.31, estica: 21.61, maos: 21.96, t8: 22.3, gira: 22.64 },
  s10: { t9: 23.0, aperta: 23.4, gira: 23.87, estalo: 24.33, gancho: 24.73 },
} as const;
const NOMES: Record<string, string> = {
  "s01.estalo": "quadro 0 já em ação: o estalo, as linhas de impacto saltam do pescoço, texto-gancho cheio", "s01.gira": "a cabeça gira mais um pouco e as mãos apertam", "s01.alivio": "o rosto passa da careta de esforço para o alívio", "s01.abre": "as linhas de impacto se abrem e somem suaves", "s01.solta": "o Palito solta o ar e relaxa os ombros", "s01.volta": "a cabeça volta devagar para o centro", "s01.maos": "as mãos voltam ao queixo, preparando outro estalo",
  "s02.entra": "a articulação entra com mola 0,8", "s02.encostadas": "as duas superfícies ósseas aparecem encostadas dentro da cápsula", "s02.brilha": "o líquido sinovial dourado-claro brilha dentro da cápsula", "s02.t1": "T1 começa: a câmera mergulha e orbita até a articulação", "s02.separa": "as superfícies se separam de repente", "s02.bolha": "a bolha azul-clara surge e cresce de uma vez + texto BOLHAS DE GÁS (azul-claro)", "s02.texto2": "texto troca para NO LÍQUIDO SINOVIAL", "s02.pulsa": "a bolha fica parada, pulsando de leve",
  "s03.entra": "a coluna cervical entra deslizando com mola 0,8", "s03.vertebras": "as vértebras empilhadas aparecem uma a uma, de baixo para cima", "s03.t2": "T2 começa: a câmera sobe pela coluna", "s03.capsula": "a cápsula entre duas vértebras acende com contorno azul-claro", "s03.texto": "texto ENTRE AS VÉRTEBRAS (azul-claro)", "s03.balanca": "o líquido dentro da cápsula balança e a bolha pulsa", "s03.gira": "a coluna gira devagar mostrando as articulações dos dois lados",
  "s04.entra": "a coluna vista de trás entra com mola 0,8", "s04.arteria": "a artéria vermelho-coral aparece subindo ao lado das vértebras", "s04.t3": "T3 começa: a câmera orbita para a lateral", "s04.tranco": "a coluna gira com força além do limite (o tranco)", "s04.dobra": "a vértebra encosta na artéria e a parede se dobra + texto TRANCO NA ARTÉRIA (coral)", "s04.pulsa": "o contorno coral pulsa no ponto dobrado", "s04.volta": "a artéria volta devagar e o contorno coral continua pulsando",
  "s05.entra": "a cabeça em corte entra (zoom-punch único); tudo volta", "s05.acende": "a artéria vertebral acende no pescoço", "s05.t4": "T4 começa: a câmera sobe acompanhando a artéria", "s05.pontos": "os pontinhos de luz viajam pela artéria para cima", "s05.texto": "texto LEVA SANGUE AO CÉREBRO (coral-claro) + os pontinhos chegam ao cérebro", "s05.brilha": "o cérebro brilha de leve ao receber o fluxo", "s05.sobem": "os pontinhos continuam subindo",
  "s06.entra": "o close da artéria entra com mola 0,8", "s06.t5": "T5 começa: a câmera avança pela artéria", "s06.marca": "a marquinha coral aparece na parede por dentro + texto RARO (coral)", "s06.coagulo": "o coágulo vinho-escuro se forma e segura parte dos pontinhos", "s06.texto2": "texto troca para PODE CAUSAR UM DERRAME + a parte de trás do cérebro perde brilho",
  "s07.entra": "o Palito entra deslizando com mola 0,8", "s07.vira": "ele começa a virar a cabeça devagar", "s07.t6": "T6 começa: a câmera orbita o Palito", "s07.estalinho": "o estalinho leve, linha menta pequena + texto SEM FORÇAR (menta)", "s07.check": "o recorte da articulação mostra a bolha pequena surgindo + o check menta aparece",
  "s08.entra": "o Palito entra deslizando com mola 0,8", "s08.dor": "mão no pescoço, careta de dor, ondas coral + texto DOR (coral)", "s08.t7": "T7 começa: a câmera desliza de lado", "s08.tonto": "ele balança tonto, estrelinhas giram + texto troca para TONTURA", "s08.visao": "a faixa cinza-azulada passa na frente dos olhos + texto troca para VISÃO FALHANDO", "s08.ajuda": "ele levanta a mão pedindo ajuda", "s08.cruz": "o ícone menta de cruz médica aparece + texto troca para PROCURE UM MÉDICO",
  "s09.entra": "o Palito entra deslizando com mola 0,8", "s09.estica": "ele estica o pescoço duro para um lado", "s09.maos": "as duas mãos sobem até a cabeça + texto LEMBRE: (menta)", "s09.t8": "T8 começa: a câmera avança em direção ao rosto", "s09.gira": "a cabeça começa a girar, as mãos apertam",
  "s10.t9": "T9 continua: a câmera fecha no close do quadro 0", "s10.aperta": "as mãos apertam a cabeça", "s10.gira": "a cabeça gira para o lado, careta de esforço", "s10.estalo": "o estalo: as linhas de impacto saltam do pescoço", "s10.gancho": "o texto NÃO É OSSO QUEBRANDO surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[pescoco] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[pescoco] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["NÃO É OSSO", "QUEBRANDO"];
/** closes de rosto (S01, fim da S10): legenda em y 1500–1600 (centro 1550); Palito inteiro / da cintura para cima
 *  (S07–S09, começo da S10): y 1380–1490 (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T9.a;
/** a legenda da S10 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 10) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  if (p >= 7) return 1435;
  return 1250;
};
/** o LEMBRE: da S09 continua na S10 e sai (10 quadros) antes do cartão final da versão TikTok (quadro 1410) */
export const LEMBRE_SAI = 1398 / FPS;

// ---------- trilha: marcos da música (scripts/som_pescoco.py) ----------
export const PAYOFF = TS(5); // 11,25 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), abafa: 10.65, payoff: PAYOFF, calma: PAYOFF + 2.0, e: TS(7), loop: TS(9) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38, 0.36];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.7];
const INIW = [undefined, 0.03, 0.06, undefined, 0.03, 0.4, 0.05, 0.12, 0.02];
const VELW = [1.0, 1.0, 1.04, 0.97, 1.0, 1.02, 0.95, 1.03, 0.98];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: INIW[i], vel: VELW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
/** vidro, brilho e recortes: pico ≤ −28,5 dBFS (como whooshes e cliques) */
const RE = (pk: number) => Math.min(-28.5, pk + 2);
const vidro = (t: number, nota: string, pk = -30.5, ini?: number, dur = 0.15, vel?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur, ini, vel });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.12, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: RE(pk), nota, dur, ini, vel });
const bolha = (t: number, som: string, nota: string, dur = 0.25, pk = -31, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: RE(pk), dur, nota, ini, vel, agua: true });
const sopro = (t: number, som: string, nota: string, dur = 0.3, pk = -33.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: RE(pk), nota, dur, ini, vel });
const pulso = (t: number, som: string, nota: string, dur = 0.3, pk = -32, ini = 0, vel?: number, forte = false): Sfx => ({ t: t + F1, som, pk: RE(pk), nota, dur, ini, vel, forte });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  vidro(b.s01.estalo, "S01: o estalo do quadro 0 (glass-hit, recorte de 0,15 s, baixo, 1 quadro depois do impacto)", -31.0, 0.0, 0.15, 1.0),
  brilho(b.s01.alivio, "S01: o alívio (shimmer-touch muito baixo)", -34.0, 0.96, 0.05),
  sopro(b.s01.solta, "whoosh-air", "S01: o suspiro (whoosh-air, recorte de 0,3 s, bem baixo)", 0.3, -33.8, 0.12, 0.92),
  // S02 — a bolha de gás (T1)
  brilho(b.s02.entra, "S02: entrada (shimmer-touch muito baixo)", -34.0, 1.02, 0.08),
  bolha(b.s02.separa, "liquid-bubble", "S02: as superfícies se separando (liquid-bubble, recorte de 0,25 s, baixo)", 0.25, -31.6, 0.05, 0.98),
  vidro(b.s02.bolha, "S02: a bolha surgindo (glass-hit, recorte de 0,15 s, baixo, 1 quadro depois)", -31.2, 0.02, 0.15, 1.05),
  vidro(b.s02.bolha + 0.17, "S02: texto BOLHAS DE GÁS (glass-hit baixo, outro recorte)", -31.5, 0.3, 0.13, 0.94),
  vidro(b.s02.texto2, "S02: troca para NO LÍQUIDO SINOVIAL (glass-hit baixo, outro recorte)", -31.5, 0.12, 0.13, 1.08),
  bolha(b.s02.pulsa, "water-bubble", "S02: a bolha pulsando (water-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32.6, 0.0, 1.0),
  // S03 — a cápsula entre as vértebras (T2)
  brilho(b.s03.entra, "S03: a coluna entra (shimmer-touch baixo)", -33.0, 0.94, 0.12),
  brilho(b.s03.capsula, "S03: a cápsula acendendo (shimmer-touch baixo, outro início)", -32.8, 1.05, 0.3),
  vidro(b.s03.texto, "S03: texto ENTRE AS VÉRTEBRAS (glass-hit baixo)", -31.0, 0.18, 0.14, 1.02),
  bolha(b.s03.balanca, "liquid-bubble", "S03: o líquido balançando (liquid-bubble, recorte de 0,2 s, bem baixo, outro início)", 0.2, -32.6, 0.4, 1.06),
  // S04 — o tranco (T3)
  brilho(b.s04.entra, "S04: entrada (shimmer-touch muito baixo)", -34.2, 0.97, 0.18),
  pulso(b.s04.arteria, "heartbeat-single", "S04: a artéria aparecendo (heartbeat-single, recorte de 0,3 s, baixo)", 0.3, -32.4, 0.0, 1.0),
  sopro(b.s04.tranco, "whoosh-fast", "S04: o tranco (whoosh-fast, recorte de 0,3 s, baixo)", 0.3, -31.0, 0.05, 1.06),
  pulso(b.s04.dobra, "impact-heartbeat", "S04: a dobra da artéria (impact-heartbeat, recorte de 0,3 s, baixo, 1 quadro depois)", 0.3, -31.0, 0.0, 1.0, true),
  vidro(b.s04.dobra + 0.16, "S04: texto TRANCO NA ARTÉRIA (glass-hit baixo)", -31.2, 0.42, 0.13, 0.97),
  // S05 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música, a artéria vertebral levando sangue ao cérebro (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  sopro(b.s05.t4, "whoosh-transition", "S05: início de T4 (whoosh-transition baixo e curto)", 0.34, -33.5, 0.2, 1.05),
  vidro(b.s05.texto, "S05: texto LEVA SANGUE AO CÉREBRO (glass-hit baixo)", -31.0, 0.8, 0.14, 1.0),
  pulso(b.s05.brilha, "heartbeat-single", "S05: o cérebro brilhando (heartbeat-single, recorte de 0,3 s, baixo, outro início)", 0.3, -32.6, 0.02, 0.94),
  // S06 — raro, mas pode causar um derrame (T5)
  brilho(b.s06.entra, "S06: entrada (shimmer-touch muito baixo)", -34.0, 1.04, 0.15),
  vidro(b.s06.marca, "S06: texto RARO (glass-hit baixo)", -31.0, 0.35, 0.14, 1.03),
  bolha(b.s06.coagulo, "liquid-bubble", "S06: o coágulo se formando (liquid-bubble, recorte de 0,25 s, baixo, outro início)", 0.25, -31.8, 0.55, 0.88),
  pulso(b.s06.texto2, "heartbeat-single", "S06: o cérebro perdendo brilho (heartbeat-single, recorte de 0,3 s, baixo, mais lento)", 0.3, -32.4, 0.03, 0.9),
  vidro(b.s06.texto2 + 0.14, "S06: troca para PODE CAUSAR UM DERRAME (glass-hit baixo, outro recorte)", -31.4, 0.6, 0.13, 0.95),
  // S07 — estalar com cuidado, sem forçar (T6)
  brilho(b.s07.entra, "S07: o Palito entra (shimmer-touch baixo)", -32.8, 0.98, 0.04),
  vidro(b.s07.estalinho, "S07: o estalinho leve (glass-hit, recorte de 0,12 s, bem baixo)", -33.0, 0.01, 0.12, 1.12),
  vidro(b.s07.estalinho + 0.15, "S07: texto SEM FORÇAR (glass-hit baixo, outro recorte)", -31.2, 0.22, 0.13, 0.98),
  brilho(b.s07.check, "S07: o check menta (shimmer-touch baixo, outro início)", -32.6, 1.06, 0.2),
  // S08 — dor, tontura, visão falhando, procurar um médico (T7)
  brilho(b.s08.entra, "S08: o Palito entra (shimmer-touch baixo)", -32.6, 0.94, 0.12),
  pulso(b.s08.dor, "heartbeat-single", "S08: a dor (heartbeat-single, recorte de 0,3 s, baixo)", 0.3, -31.6, 0.0, 0.96),
  vidro(b.s08.dor + 0.15, "S08: texto DOR (glass-hit baixo)", -31.2, 0.68, 0.13, 1.01),
  sopro(b.s08.tonto, "whoosh-air", "S08: o balanço da tontura (whoosh-air, recorte de 0,3 s, bem baixo)", 0.3, -33.6, 0.08, 1.08),
  vidro(b.s08.tonto + 0.15, "S08: troca para TONTURA (glass-hit baixo, outro recorte)", -31.4, 0.9, 0.13, 1.03),
  brilho(b.s08.visao, "S08: a visão falhando (shimmer-touch baixo)", -32.6, 0.9, 0.3),
  vidro(b.s08.visao + 0.15, "S08: troca para VISÃO FALHANDO (glass-hit baixo, outro recorte)", -31.4, 0.05, 0.13, 0.92),
  vidro(b.s08.cruz, "S08: troca para PROCURE UM MÉDICO (glass-hit baixo, outro recorte)", -31.0, 0.5, 0.14, 1.06),
  // S09 — o pescoço pedindo um estalo (T8)
  brilho(b.s09.entra, "S09: o Palito entra (shimmer-touch baixo)", -32.5, 1.01, 0.18),
  clique(b.s09.maos, "S09: as mãos na cabeça (camera-click, recorte de 0,12 s, bem baixo)", -32.6, 0.004, 0.12, 1.0),
  vidro(b.s09.maos + 0.04, "S09: texto LEMBRE: (glass-hit baixo)", -31.0, 0.68, 0.13, 0.98),
  sopro(b.s09.t8, "whoosh-transition", "S09: início de T8 (whoosh-transition baixo e curto)", 0.3, -33.5, 0.15, 0.95),
  // S10 — volta ao quadro 0 (T9, loop)
  brilho(b.s10.t9, "S10: o push-in (shimmer-touch muito baixo)", -34.0, 1.03, 0.08),
  vidro(b.s10.estalo, "S10: o estalo (glass-hit, recorte de 0,15 s, baixo, 1 quadro depois)", -31.0, 0.0, 0.15, 0.97),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[pescoco] ambiência proibida: ${s.som}`);
  if (s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[pescoco] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[pescoco] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[pescoco] shimmer-whoosh só em 11,25 s");
  if (s.som === "glass-hit" && (s.dur! < 0.12 - 1e-9 || s.dur! > 0.15 + 1e-9)) throw new Error(`[pescoco] glass-hit fora de 0,12–0,15 s: ${s.nota}`);
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[pescoco] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[pescoco] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[pescoco] dois cliques juntos"); });
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[pescoco] recorte de bolha fora de 0,2–0,4 s: ${s.nota}`); });
}
