// Tempos do Short "pele pendurada" ("Por que você não deve puxar a pelinha do dedo?"), a 60 fps: 10 planos, 9 cortes
// duros nos quadros pedidos, 9 transições de câmera 3D contínuas (T1–T9, sem corte) e as batidas DENTRO dos planos, com
// os tempos do pedido (que saem do public/pelinha/voice.json). SEM CTA. O último quadro (1499) É o quadro 0 (YouTube).
import vozJson from "../../../public/pelinha/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1500; // 25,000 s (1500 = 2²·3·5³; períodos dos efeitos: 10, 15, 20, 30, 50, 60, 75, 100, 125, 150)
const TEXTOS = [
  "Não puxa essa pelinha do seu dedo.",
  "Ela ainda está presa na pele viva.",
  "Ao puxar, o rasgo pode descer fundo na pele e até sangrar.",
  "A pele em volta da unha é uma barreira contra germes.",
  "Rasgada, essa barreira vira uma entrada para bactérias.",
  "Vira infecção na unha: dedo vermelho, inchado e dolorido.",
  "Quem rói unha ou arranca pelinha tem mais risco.",
  "O certo é cortar com cortador limpo e passar hidratante.",
  "E da próxima vez que a mão for até lá, lembra:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 84) throw new Error("[pelinha] a fala tem 84 palavras");

// ---------- os 9 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [132, 230, 331, 431, 596, 772, 970, 1148, 1337];
export const NP = CORTES.length + 1; // 10 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[pelinha] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 9) throw new Error("[pelinha] são 9 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 191, b: 227, plano: 2, nome: "órbita de 35° descendo até a raiz da pelinha" },
  T2: { a: 295, b: 331, plano: 3, nome: "guindaste descendo acompanhando a fenda coral (termina no corte 331)" },
  T3: { a: 378, b: 431, plano: 4, nome: "dolly lento para o fundo da fenda (termina no corte 431)" },
  T4: { a: 497, b: 590, plano: 5, nome: "dolly lateral ao longo do muro de pele em volta da unha" },
  T5: { a: 665, b: 761, plano: 6, nome: "push-in atravessando o portão no rasgo do muro" },
  T6: { a: 853, b: 959, plano: 7, nome: "órbita de 45° com recuo lento em volta do dedo" },
  T7: { a: 1049, b: 1141, plano: 8, nome: "dolly lateral da boca roendo até a pinça arrancando" },
  T8: { a: 1222, b: 1326, plano: 9, nome: "órbita de 40° do cortador até o dedo hidratado" },
  T9: { a: 1385, b: 1499, plano: 10, nome: "push-in até o close do Palito com a pinça de dedos na pelinha (chega no quadro 1499, o último, = enquadramento do quadro 0; o pedido diz 1500, que é o quadro 0 do loop)" },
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
  s01: { acao: 0.05, pulsa: 0.45, aperta: 0.85, range: 1.25, treme: 1.65, recua: 2.05 },
  s02: { entra: 2.24, levanta: 2.54, linha: 2.89, t1: 3.19, texto: 3.49, pulsa: 3.74 },
  s03: { entra: 3.88, estica: 4.23, fenda: 4.62, t2: 4.92, texto: 5.21 },
  s04: { entra: 5.56, gota: 5.91, t3: 6.3, cresce: 6.6, escorre: 6.89 },
  s05: { entra: 7.23, selo: 7.59, germes: 7.94, t4: 8.29, bate1: 8.65, texto: 9.0, bate2: 9.36, afastam: 9.71 },
  s06: { entra: 9.97, apaga: 10.33, portao: 10.73, t5: 11.08, texto: 11.44, entra1: 11.79, fila: 12.15, desce: 12.5 },
  s07: { entra: 12.91, anel: 13.35, texto: 13.78, t6: 14.22, incha: 14.66, pus: 15.1, dor: 15.49, dor2: 15.88 },
  s08: { entra: 16.22, roi: 16.65, aproxE: 17.07, t7: 17.49, arranca: 17.91, texto: 18.34, aproxD: 18.76 },
  s09: { entra: 19.18, brilha: 19.56, corta: 19.99, t8: 20.37, cai: 20.76, texto: 21.14, espalha: 21.57, hidrata: 22.0 },
  s10: { entra: 22.34, mao: 22.71, t9: 23.08, texto: 23.5, belisca: 23.93, careta: 24.3, gancho: 24.72 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: a pinça de dedos segura a pelinha, texto-gancho cheio", "s01.pulsa": "o contorno coral pulsa na base da pelinha", "s01.aperta": "os dedos apertam mais e a pelinha estica", "s01.range": "o Palito fecha mais os olhos e range os dentes", "s01.treme": "a pelinha treme esticada", "s01.recua": "o rosto recua de leve",
  "s02.entra": "o macro entra com mola 0,8", "s02.levanta": "a pelinha se levanta no ar", "s02.linha": "a linha coral acende ligando a pelinha à pele de baixo", "s02.t1": "T1 começa: a câmera orbita e desce até a raiz", "s02.texto": "texto AINDA PRESA NA PELE VIVA (coral)", "s02.pulsa": "a linha coral pulsa",
  "s03.entra": "a pinça entra puxando a pelinha para cima com mola 0,8", "s03.estica": "a pelinha estica e a pele em volta levanta", "s03.fenda": "a fenda coral nasce na raiz", "s03.t2": "T2 começa: a câmera desce acompanhando a fenda", "s03.texto": "texto RASGA MAIS FUNDO (coral) e a fenda desce em zigue-zague",
  "s04.entra": "o ângulo novo entra com mola 0,8", "s04.gota": "a gotinha coral se forma no fim da fenda", "s04.t3": "T3 começa: a câmera avança para o fundo da fenda", "s04.cresce": "a gotinha cresce e começa a escorrer", "s04.escorre": "a gotinha escorre devagar pela camada",
  "s05.entra": "a unha com o muro entra deslizando com mola 0,8", "s05.selo": "o selo menta acende na fresta", "s05.germes": "os germes entram em quadro vindo de fora", "s05.t4": "T4 começa: a câmera desliza ao longo do muro", "s05.bate1": "o primeiro germe bate no muro: anel menta e ele quica", "s05.texto": "texto BARREIRA CONTRA GERMES (menta)", "s05.bate2": "mais dois germes batem e quicam", "s05.afastam": "os germes se afastam",
  "s06.entra": "o muro rasgado entra deslizando com mola 0,8 (zoom-punch único)", "s06.apaga": "o selo menta apaga no trecho rasgado", "s06.portao": "o portão se abre no rasgo, com a borda coral", "s06.t5": "T5 começa: a câmera avança para o portão", "s06.texto": "texto ENTRADA PARA BACTÉRIAS (coral)", "s06.entra1": "a primeira bactéria entra pelo portão", "s06.fila": "as outras entram em fila", "s06.desce": "a fila desce para a fresta",
  "s07.entra": "o dedo entra deslizando com mola 0,8", "s07.anel": "o anel coral nasce em volta da unha", "s07.texto": "texto VERMELHO (coral)", "s07.t6": "T6 começa: a câmera orbita e recua", "s07.incha": "a dobra de pele incha em rampa de 30 quadros e o texto troca para INCHADO", "s07.pus": "o pontinho de pus aparece na dobra", "s07.dor": "a primeira onda de dor coral sai do dedo e o texto troca para DOLORIDO", "s07.dor2": "mais uma onda de dor sai do dedo",
  "s08.entra": "os dois dedos entram deslizando com mola 0,8", "s08.roi": "a boca rói a unha, o anel coral pulsa", "s08.aproxE": "as bactérias se aproximam do dedo da esquerda", "s08.t7": "T7 começa: a câmera desliza para a direita", "s08.arranca": "a pinça arranca a pelinha, o anel coral pulsa", "s08.texto": "texto MAIS RISCO DE INFECÇÃO (coral)", "s08.aproxD": "as bactérias se aproximam do dedo da direita",
  "s09.entra": "o cortador entra deslizando com mola 0,8", "s09.brilha": "o cortador brilha em menta (limpo)", "s09.corta": "o cortador fecha e corta a pelinha rente", "s09.t8": "T8 começa: a câmera orbita para o dedo", "s09.cai": "a pelinha cortada cai e sai de quadro", "s09.texto": "texto CORTA LIMPO (menta) e a gota de creme cai na dobra", "s09.espalha": "o creme se espalha e a pele alisa", "s09.hidrata": "texto troca para HIDRATA e o brilho menta acende",
  "s10.entra": "o Palito inteiro entra em quadro deslizando com mola 0,8", "s10.mao": "a mão dele sobe até o outro dedo", "s10.t9": "T9 começa: a câmera avança em direção ao rosto e à mão", "s10.texto": "texto LEMBRA: (menta)", "s10.belisca": "o polegar e o indicador beliscam a pelinha", "s10.careta": "o Palito faz a careta, o contorno coral pulsa na base", "s10.gancho": "o texto-gancho surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[pelinha] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[pelinha] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["NÃO PUXA", "ESSA PELINHA"];
/** closes de rosto (S01, S10 fim): legenda em y 1500–1600 (centro 1550); Palito inteiro (S10 começo): y 1380–1490
 *  (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T9.a;
/** a legenda da S10 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 10) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  return 1250;
};

// ---------- trilha: marcos da música (scripts/som_pelinha.py) ----------
export const PAYOFF = TS(6); // 9,933 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), abafa: 9.33, payoff: PAYOFF, calma: PAYOFF + 2.0, e: TS(8), loop: TS(10) };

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
const vidro = (t: number, nota: string, pk = -30.5, ini?: number, dur = 0.5, vel?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur, ini, vel });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.12, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: RE(pk), nota, dur, ini, vel });
const agua = (t: number, som: string, nota: string, dur = 0.25, pk = -31, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: RE(pk), dur, nota, ini, vel, agua: true });
const sopro = (t: number, som: string, nota: string, dur = 0.34, pk = -33.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: RE(pk), nota, dur, ini, vel });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  { t: 0, som: "impact-heartbeat", pk: -33.0, dur: 0.3, ini: 0.0, pb: 2200, forte: true, nota: "S01: quadro 0 (impact-heartbeat, só os primeiros 0,3 s, bem baixo, passa-baixa 2200 Hz)" },
  clique(b.s01.aperta, "S01: a pinça apertando (camera-click, recorte de 0,12 s, bem baixo)", -32.6, 0.004, 0.12, 1.0),
  brilho(b.s01.treme, "S01: a pelinha tremendo (shimmer-touch muito baixo)", -34.0, 1.02, 0.02),
  // S02 — a raiz (T1)
  brilho(b.s02.entra, "S02: entrada (shimmer-touch muito baixo)", -34.0, 0.97, 0.06),
  vidro(b.s02.linha, "S02: a linha coral acende (glass-hit, recorte de 0,2 s, baixo)", -32.2, 0.3, 0.2, 0.94),
  vidro(b.s02.texto, "S02: texto AINDA PRESA NA PELE VIVA (glass-hit baixo)", -30.5, 0.05),
  // S03 — o rasgo (T2)
  brilho(b.s03.entra, "S03: a pinça entra (shimmer-touch baixo)", -32.8, 1.02, 0.1),
  { t: b.s03.fenda + F1, som: "glass-break", pk: -31.0, dur: 0.2, ini: 0.0, forte: true, nota: "S03: a fenda nascendo (glass-break, só os primeiros 0,2 s, bem baixo, 1 quadro depois do impacto)" },
  vidro(b.s03.texto, "S03: texto RASGA MAIS FUNDO (glass-hit baixo)", -30.5, 0.18, 0.5, 1.04),
  // S04 — a gotinha (T3)
  brilho(b.s04.entra, "S04: o ângulo novo (shimmer-touch muito baixo)", -34.2, 0.95, 0.18),
  agua(b.s04.gota, "water-drop-cave", "S04: a gotinha (water-drop-cave, recorte de 0,25 s, bem baixo)", 0.25, -31.6, 0.0, 1.0),
  agua(b.s04.cresce, "liquid-bubble", "S04: o escorrer (liquid-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32.0, 0.08, 1.04),
  // S05 — o muro (T4)
  brilho(b.s05.entra, "S05: entrada (shimmer-touch muito baixo)", -34.0, 1.01, 0.08),
  brilho(b.s05.selo, "S05: o selo menta acende (shimmer-touch baixo)", -32.4, 1.05, 0.12),
  vidro(b.s05.bate1, "S05: 1ª batida no muro (glass-hit, recorte de 0,15 s, bem baixo)", -33.0, 0.0, 0.15, 1.0),
  vidro(b.s05.texto, "S05: texto BARREIRA CONTRA GERMES (glass-hit baixo)", -30.5, 0.42, 0.5, 0.97),
  vidro(b.s05.bate2, "S05: 2ª batida no muro (glass-hit, recorte de 0,15 s, bem baixo, outro início)", -33.4, 0.02, 0.15, 1.08),
  vidro(b.s05.bate2 + 0.11, "S05: 3ª batida no muro (glass-hit, recorte de 0,15 s, bem baixo, outro início)", -33.6, 0.01, 0.15, 0.93),
  // S06 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música e o muro rasgado (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  brilho(b.s06.apaga, "S06: o selo apagando (shimmer-touch baixo)", -32.6, 0.9, 0.2),
  agua(b.s06.portao, "shower-door-slide", "S06: o portão abrindo (shower-door-slide, recorte de 0,3 s, baixo)", 0.3, -31.4, 0.1, 1.04),
  vidro(b.s06.texto, "S06: texto ENTRADA PARA BACTÉRIAS (glass-hit baixo)", -30.5, 0.8),
  { t: b.s06.entra1 + F1, som: "heartbeat-single", pk: -32.0, dur: 0.35, ini: 0.0, nota: "S06: a 1ª bactéria entrando (heartbeat-single, recorte de 0,35 s, baixo)" },
  // S07 — a infecção (T6)
  brilho(b.s07.entra, "S07: entrada (shimmer-touch muito baixo)", -34.0, 1.04, 0.15),
  vidro(b.s07.texto, "S07: texto VERMELHO (glass-hit baixo)", -30.5, 0.35, 0.5, 1.02),
  agua(b.s07.incha, "liquid-bubble", "S07: o inchaço (liquid-bubble, recorte de 0,3 s, baixo, outro início)", 0.3, -31.4, 0.4, 0.9),
  vidro(b.s07.incha + 0.12, "S07: troca para INCHADO (glass-hit baixo, outro recorte)", -31.0, 0.22, 0.4, 0.95),
  { t: b.s07.dor + F1, som: "heartbeat-single", pk: -31.4, dur: 0.35, ini: 0.02, vel: 0.92, nota: "S07: a onda de dor (heartbeat-single, recorte baixo, mais lento)" },
  vidro(b.s07.dor + 0.14, "S07: troca para DOLORIDO (glass-hit baixo, outro recorte)", -31.0, 0.6, 0.4, 1.06),
  // S08 — mais risco (T7)
  brilho(b.s08.entra, "S08: os dois dedos entram (shimmer-touch baixo)", -32.8, 0.98, 0.04),
  clique(b.s08.roi, "S08: a mordida (camera-click, recorte de 0,12 s, bem baixo, outro início)", -32.0, 0.011, 0.12, 0.9),
  { t: b.s08.arranca + F1, som: "glass-break", pk: -31.4, dur: 0.15, ini: 0.0, vel: 1.06, forte: true, nota: "S08: a pelinha arrancada (glass-break, só os primeiros 0,15 s, bem baixo)" },
  vidro(b.s08.texto, "S08: texto MAIS RISCO DE INFECÇÃO (glass-hit baixo)", -30.5, 0.68, 0.5, 1.01),
  // S09 — cortar limpo e hidratar (T8)
  brilho(b.s09.entra, "S09: o cortador entra (shimmer-touch baixo)", -32.6, 0.94, 0.12),
  brilho(b.s09.brilha, "S09: o brilho menta do cortador (shimmer-touch baixo)", -32.3, 1.07, 0.3),
  clique(b.s09.corta, "S09: o corte (camera-click, recorte de 0,12 s, baixo, outro início)", -31.0, 0.02, 0.12, 1.08),
  vidro(b.s09.texto, "S09: texto CORTA LIMPO (glass-hit baixo)", -30.5, 0.9, 0.5, 1.03),
  agua(b.s09.texto + 0.26, "liquid-bubble", "S09: a gota de creme (liquid-bubble, recorte de 0,25 s, bem baixo, outro início)", 0.25, -32.0, 0.55, 1.1),
  vidro(b.s09.hidrata, "S09: troca para HIDRATA (glass-hit baixo, outro recorte)", -31.0, 0.12, 0.4, 0.96),
  // S10 — volta ao quadro 0 (T9, loop)
  brilho(b.s10.entra, "S10: o Palito entra (shimmer-touch baixo)", -32.5, 1.01, 0.18),
  sopro(b.s10.t9, "whoosh-transition", "S10: início de T9 (whoosh-transition baixo e curto)", 0.34, -33.5, 0.2, 1.05),
  vidro(b.s10.texto, "S10: texto LEMBRA: (glass-hit baixo)", -30.5, 0.68, 0.5, 0.98),
  clique(b.s10.belisca, "S10: a pinça beliscando (camera-click, recorte de 0,12 s, bem baixo, outro início)", -32.4, 0.03, 0.12, 0.95),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[pelinha] ambiência proibida: ${s.som}`);
  if (s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[pelinha] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[pelinha] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[pelinha] shimmer-whoosh só em 9,93 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[pelinha] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[pelinha] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[pelinha] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[pelinha] cliques com início/velocidade repetidos");
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[pelinha] recorte de água fora de 0,2–0,4 s: ${s.nota}`); });
}
