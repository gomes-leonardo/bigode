// Tempos do Short "segurar o xixi" ("Segurar o xixi faz mal?"), a 60 fps: 21 planos, 20 cortes duros nos quadros pedidos,
// 6 transições de câmera 3D contínuas (T1–T6, sem corte) e as batidas DENTRO dos planos, com os tempos do pedido (que
// saem do public/segurarxixi/voice.json). SEM CTA. O último quadro (2879) emenda no quadro 0.
import vozJson from "../../../public/segurarxixi/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 2880; // 48,000 s (períodos dos efeitos: divisores de 2880 — 30, 48, 60, 96, 120, 160, 240, 288, 480)
const TEXTOS = [
  "Você está segurando o xixi agora? Olha o que acontece aí dentro.",
  "Sua bexiga cabe até meio litro de xixi, ou mais.",
  "Mas a vontade já aparece bem antes de ela encher.",
  "Então, não: ela não estoura. Isso só acontece em acidente grave.",
  "O problema é fazer isso sempre: o músculo estica e fica mais difícil esvaziar.",
  "O xixi que sobra pode virar casa pra bactéria, e a infecção urinária chega mais perto.",
  "Mas a virada é esta: sua bexiga aprende.",
  "Se você sempre corre pro banheiro quando chega em casa, o cérebro decora isso.",
  "Aí a vontade explode só de você pôr a chave na porta.",
  "Quem segura sempre pode ter infecção, pedra no rim e até escapar xixi sem querer.",
  "Ajuda: ir quando a vontade aperta, sem aguentar demais e sem ir só por garantia.",
  "Então, da próxima vez que a vontade apertar no meio do caminho, se pergunte:",
];
/** o voice.json do pedido (sem o campo texto: o texto de cada linha vem da tabela do pedido) */
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 20 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [102, 258, 414, 582, 696, 834, 972, 1122, 1260, 1413, 1572, 1728, 1842, 1944, 2040, 2172, 2322, 2478, 2634, 2760];
export const NP = CORTES.length + 1; // 21 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..21) do plano no quadro f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 22 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 90) throw new Error(`[xixi] cortes ${CORTES[i - 1]} e ${c} a menos de 1,5 s`); });

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 138, b: 252, plano: 2, nome: "órbita em volta da bexiga de vidro + mergulho através da parede: o mar âmbar por dentro" },
  T2: { a: 864, b: 954, plano: 7, nome: "dolly e mergulho entre as fibras esticadas do músculo da bexiga" },
  T3: { a: 1296, b: 1404, plano: 10, nome: "dolly vertical seguindo os micróbios pelo tubo até o rim" },
  T4: { a: 1608, b: 1722, plano: 12, nome: "guindaste + recuo: do Palito na calçada ao plano alto da casa com a porta" },
  T5: { a: 2358, b: 2472, plano: 18, nome: "dolly lateral da bexiga calma até o vaso sanitário" },
  T6: { a: 2784, b: 2880, plano: 21, nome: "push-in do plano aberto da estrada até o rosto do Palito (converge no quadro 0)" },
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
/** deriva lenta antes de uma transição (velocidade v constante de a até b e caindo a zero até c, sem tranco): distância (unid.) */
export const deriva = (t: number, a: number, b: number, c: number, v: number) => { if (t <= a) return 0; if (t <= b) return v * (t - a); const x = Math.min(t, c) - b, L = c - b; return v * (b - a) + v * (x - (x * x) / (2 * L)); };

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { sobe: 0.35, arregala: 0.75, gota: 1.1, treme: 1.4 },
  s02: { entra: 1.78, texto: 2.15, t1: 2.3, balanca: 3.0, atravessa: 3.6, calma: 4.05 },
  s03: { copo: 4.35, texto: 4.8, enche: 5.3, bolha: 5.85, avanca: 6.35 },
  s04: { entra: 6.95, texto: 7.35, sobe: 7.85, sino: 8.4, vazio: 8.95 },
  s05: { entra: 9.75, texto: 10.15, martelo: 10.55, nao: 11.0, balanca: 11.35 },
  s06: { entra: 11.65, texto: 12.0, cai: 12.5, impacto: 12.9, gota: 13.3 },
  s07: { fibras: 13.95, texto: 14.3, t2: 14.4, empurra: 14.6, palida: 15.1, fimT2: 15.6 },
  s08: { entra: 16.25, texto: 16.6, aperta: 17.1, poca: 17.7, avanca: 18.15 },
  s09: { entra: 18.75, texto: 19.15, caem: 19.6, divide: 20.0, verde: 20.5 },
  s10: { fila: 21.05, texto: 21.4, t3: 21.6, rim: 22.4, pulsa: 23.0 },
  s11: { punch: 23.55, texto: 23.95, pulso: 24.4, texto2: 24.9, responde: 25.45 },
  s12: { entra: 26.25, texto: 26.6, t4: 26.8, acelera: 27.5, porta: 28.1, fimT4: 28.6 },
  s13: { entra: 28.85, texto: 29.2, fio: 29.55, risco: 29.95, fio2: 30.35 },
  s14: { entra: 30.75, texto: 31.1, treme: 31.45, gotas: 31.85, sino: 32.2 },
  s15: { chave: 32.45, texto: 32.85, encaixa: 33.2, halo: 33.6 },
  s16: { entra: 34.05, texto: 34.4, espalha: 34.9, texto2: 35.4, pedra: 35.8 },
  s17: { entra: 36.25, texto: 36.65, abre: 37.1, gota1: 37.5, gotas: 38.1 },
  s18: { entra: 38.75, texto: 39.1, t5: 39.3, relogio: 40.0, visto: 40.7, fimT5: 41.1 },
  s19: { entra: 41.35, texto: 41.75, texto2: 42.3, meio: 42.85, visto: 43.35 },
  s20: { entra: 43.95, texto: 44.35, palito: 44.8, placa: 45.3, olha: 45.7 },
  s21: { anda: 46.05, t6: 46.4, bexiga: 46.9, rosto: 47.4 },
} as const;
const NOMES: Record<string, string> = {
  "s01.sobe": "o líquido da bexiga sobe 6% e ela estica; brilho de borda no vidro", "s01.arregala": "as sobrancelhas sobem e os olhos arregalam mais", "s01.gota": "uma gota de suor azul-céu escorre da testa pela bochecha", "s01.treme": "a bexiga treme (mola 0,5) e um pingo âmbar sobe e cai",
  "s02.entra": "a bexiga entra de baixo para cima e a luz manteiga varre o vidro", "s02.texto": "texto AQUI DENTRO", "s02.t1": "T1 começa: órbita e avanço para a parede", "s02.balanca": "o líquido balança; a câmera passa rente ao tubo de saída", "s02.atravessa": "a câmera atravessa a parede de vidro; texto ATÉ MEIO LITRO", "s02.calma": "dentro: a superfície âmbar se acalma",
  "s03.copo": "o copo medidor entra deslizando; as marcas acendem em stagger", "s03.texto": "texto ATÉ MEIO LITRO", "s03.enche": "o líquido sobe no copo até 500 ml", "s03.bolha": "uma bolha sobe do fundo do copo e estoura", "s03.avanca": "a câmera avança 8%; texto 500 ML OU MAIS",
  "s04.entra": "a bexiga e a escala deslizam para o quadro", "s04.texto": "texto A VONTADE APARECE", "s04.sobe": "o líquido sobe e a escala acompanha", "s04.sino": "o sino acende em coral e vibra 3 vezes", "s04.vazio": "o espaço vazio pulsa em menta; texto BEM ANTES DE ENCHER",
  "s05.entra": "a bexiga cheia entra; brilho de borda", "s05.texto": "texto ESTOURA?", "s05.martelo": "o martelo de borracha bate: a parede afunda e volta", "s05.nao": "texto NÃO e visto menta", "s05.balanca": "o líquido balança; a câmera avança 6%",
  "s06.entra": "a pelve de vidro com a bexiga entra", "s06.texto": "texto SÓ EM ACIDENTE GRAVE", "s06.cai": "o bloco de concreto cai do alto", "s06.impacto": "impacto: a pelve racha em 3 linhas brancas", "s06.gota": "uma gota âmbar escorre pela rachadura; texto RARO",
  "s07.fibras": "as fibras do músculo entram em stagger, firmes e rosa vivo", "s07.texto": "texto O MÚSCULO ESTICA", "s07.t2": "T2 começa: dolly e mergulho", "s07.empurra": "a bola âmbar empurra: as fibras esticam e afinam", "s07.palida": "as fibras ficam rosa pálido e moles; o elástico velho aparece", "s07.fimT2": "T2 termina: a câmera para entre as fibras moles",
  "s08.entra": "o corte da bexiga desliza para o quadro", "s08.texto": "texto MAIS DIFÍCIL ESVAZIAR", "s08.aperta": "a parede aperta 3 vezes; só um fio fino sai", "s08.poca": "o fio acaba e a poça fica; texto SOBRA XIXI", "s08.avanca": "a poça balança e a câmera avança 8%",
  "s09.entra": "a poça âmbar desliza para o quadro", "s09.texto": "texto BACTÉRIA", "s09.caem": "3 micróbios caem e pousam na poça", "s09.divide": "um micróbio se divide em dois, depois em quatro", "s09.verde": "mais divisões; a poça fica esverdeada; texto NA POÇA",
  "s10.fila": "os micróbios entram no tubo em fila", "s10.texto": "texto INFECÇÃO URINÁRIA", "s10.t3": "T3 começa: a câmera sobe pelo tubo", "s10.rim": "os micróbios chegam ao rim, que acende em coral", "s10.pulsa": "o rim pulsa em coral; a câmera para",
  "s11.punch": "corte da virada: zoom-punch 1,10 → 1,00", "s11.texto": "texto A VIRADA", "s11.pulso": "um pulso de luz corre do cérebro para a bexiga", "s11.texto2": "texto SUA BEXIGA APRENDE; o cérebro pulsa em lilás", "s11.responde": "a bexiga responde com brilho de borda; a câmera avança 6%",
  "s12.entra": "o Palito entra andando pela borda esquerda", "s12.texto": "texto TODO DIA", "s12.t4": "T4 começa: guindaste e recuo", "s12.acelera": "o Palito acelera o passo; texto CHEGA E CORRE", "s12.porta": "o Palito chega à porta", "s12.fimT4": "T4 termina: plano alto da casa com a porta ao centro",
  "s13.entra": "o corte da casa desliza para o quadro", "s13.texto": "texto O CÉREBRO DECORA", "s13.fio": "o fio de luz percorre o corredor da porta até o vaso", "s13.risco": "o cérebro ganha um risco novo e pulsa", "s13.fio2": "o fio percorre de novo, mais forte; mais um risco",
  "s14.entra": "a bexiga entra com o sino em coral", "s14.texto": "texto A VONTADE EXPLODE", "s14.treme": "a bexiga treme 3 vezes e incha 4%", "s14.gotas": "gotas âmbar saltam da superfície", "s14.sino": "o sino vibra forte; a câmera avança 6%",
  "s15.chave": "a chave entra da direita; a luz varre o metal", "s15.texto": "texto CHAVE NA PORTA", "s15.encaixa": "a chave encaixa e gira 20 graus", "s15.halo": "o halo coral acende no canto e pulsa 2 vezes",
  "s16.entra": "o corte do rim desliza para o quadro", "s16.texto": "texto INFECÇÃO; os micróbios aparecem por dentro", "s16.espalha": "os micróbios se espalham; o rim pisca em coral", "s16.texto2": "texto PEDRA NO RIM", "s16.pedra": "a pedra cinza-pérola cresce em 30 quadros",
  "s17.entra": "o anel da válvula entra; a luz varre o vidro", "s17.texto": "texto ESCAPA SEM QUERER", "s17.abre": "o anel treme e abre uma fresta", "s17.gota1": "a primeira gota escapa e cai em câmera lenta", "s17.gotas": "mais duas gotas; a poça se abre no chão",
  "s18.entra": "a bexiga calma e o relógio entram; luz menta", "s18.texto": "texto VONTADE APERTOU, VAI", "s18.t5": "T5 começa: dolly lateral até o vaso", "s18.relogio": "o ponteiro anda rápido; o líquido sobe um pouco", "s18.visto": "o visto menta aparece em cima do vaso", "s18.fimT5": "T5 termina com o vaso em primeiro plano",
  "s19.entra": "a balança entra", "s19.texto": "texto SEM AGUENTAR DEMAIS; o prato da esquerda desce", "s19.texto2": "texto SEM IR SÓ POR GARANTIA; o prato da direita desce", "s19.meio": "os pratos voltam ao meio; o ponteiro menta acende", "s19.visto": "o visto menta aparece no meio da balança",
  "s20.entra": "a estrada e a placa entram", "s20.texto": "texto NO MEIO DO CAMINHO", "s20.palito": "o Palito aparece no acostamento, pernas cruzadas", "s20.placa": "a placa balança no vento", "s20.olha": "o Palito olha para a câmera em E1",
  "s21.anda": "o Palito vem andando para a câmera", "s21.t6": "T6 começa: push-in até o rosto", "s21.bexiga": "a bexiga surge embaixo desfocada", "s21.rosto": "o rosto chega em E1; o gancho já cheio",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[xixi] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[xixi] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|cai|sobe/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["SEGURAR O XIXI", "FAZ MAL?"];
/** no close de rosto (S01 e a S21 inteira, que termina no rosto) a legenda desce para baixo da boca */
export const yLegenda = (f: number) => { const n = planoEm(f); return n === 1 || n === 21 ? 1440 : 1250; };

// ---------- trilha: marcos da música (scripts/som_segurarxixi.py) ----------
export const HIT = TS(18); // 38,70 s: TUDO VOLTA JUNTO (saída prática)
export const TRILHA = { s02: TS(2), s03: TS(3), s05: TS(5), s06: TS(6), s07: TS(7), s09: TS(9), s10: TS(10), s11: TS(11), s12: TS(12), s14: TS(14), s16: TS(16), hit: HIT, loop: TS(20) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
// `pk` = pico alvo (dBFS) do recorte. Whoosh, clique e bolha ≤ −28; o sopro do payoff ≤ −18. `forte` = a música baixa
// 3 dB (rampa de 10 quadros) um instante antes. `agua` = recorte de água/bolha (0,2–0,6 s, fade 0,05 s, nunca dois ao
// mesmo tempo, soma ≤ 8 s). `ini` = início do recorte dentro do arquivo (s).
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const RE = (pk: number) => Math.min(-23, pk + 6.5);
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4, 0.36, 0.38, 0.34, 0.46, 0.42, 0.38];
const PKW = [-29, -30, -28.5, -29.5, -30, -29, -28.5, -30, -29, -29.5, -30, -29, -28.5, -30, -29, -29.5, -30, -29, -29, -30];
/** um whoosh baixo e curto começando 6 quadros (0,10 s) antes de cada um dos 20 cortes (o nome vem da cena que ENTRA) */
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31, dur = 0.14): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur });
const vidro = (t: number, nota: string, pk = -30, ini?: number, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.4, ini, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.45, vel });
const coracao = (t: number, nota: string, pk = -29): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), nota: `${nota} (abafado, passa-baixa 400 Hz)`, dur: 0.45, pb: 400 });
const passos = (t: number, ini: number, nota: string, pk = -30.5): Sfx => ({ t: t + F1, som: "footsteps-stones", pk, ini, nota: `${nota} (recorte de passos de 0,4 s a partir de ${ini} s)`, dur: 0.4 });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur });
/** recorte de água/bolha: 0,2–0,6 s, fade 0,05 s, pico ≤ −28 */
const agua = (t: number, som: string, nota: string, dur = 0.3, pk = -30, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  agua(b.s01.sobe, "liquid-bubble", "S01: o líquido subindo (liquid-bubble, baixo)", 0.32, -30.5, 0), brilho(b.s01.gota, "S01: a gota de suor (baixo)", -32), agua(b.s01.treme, "water-bubble", "S01: o pingo âmbar (water-bubble, baixo)", 0.3, -31),
  // S02 — a bexiga por fora e por dentro (T1)
  brilho(b.s02.entra, "S02: a bexiga entra (baixo)", -32), vidro(b.s02.texto, "S02: texto AQUI DENTRO (baixo)"), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.4, -32.5),
  agua(b.s02.atravessa, "liquid-bubble", "S02: a câmera atravessa a parede (liquid-bubble, baixo)", 0.36, -30.5, 0.03), vidro(b.s02.atravessa + 0.04, "S02: texto ATÉ MEIO LITRO (baixo)", -31.5),
  // S03 — o copo medidor
  vidro(b.s03.copo, "S03: o copo entra (baixo)", -30.5, 0.9), vidro(b.s03.texto, "S03: texto ATÉ MEIO LITRO (baixo)", -30), agua(b.s03.enche, "liquid-bubble", "S03: o líquido sobe no copo", 0.4, -30, 0.06, 0.95),
  agua(b.s03.bolha, "water-bubble", "S03: a bolha estoura", 0.3, -30.5, 0.04, 0.94), vidro(b.s03.avanca, "S03: texto 500 ML OU MAIS (baixo)", -31),
  // S04 — a vontade aparece (o sino: 3 toques com intervalos diferentes, recortes diferentes do glass-hit)
  brilho(b.s04.entra, "S04: a bexiga e a escala entram (baixo)", -32), vidro(b.s04.texto, "S04: texto A VONTADE APARECE (baixo)", -30.5), agua(b.s04.sobe, "liquid-bubble", "S04: o líquido subindo", 0.36, -30.5, 0, 0.9),
  vidro(b.s04.sino, "S04: o sino da vontade — toque 1 (glass-hit, recorte do início, médio-baixo)", -30.5, 0), vidro(b.s04.sino + 0.19, "S04: o sino — toque 2 (outro trecho do glass-hit, médio-baixo)", -31.5, 0.35), vidro(b.s04.sino + 0.47, "S04: o sino — toque 3 (outro trecho do glass-hit, médio-baixo)", -32, 0.7),
  clique(b.s04.vazio, "S04: o espaço vazio pulsa em menta (baixo)", -31.5), vidro(b.s04.vazio + 0.05, "S04: texto BEM ANTES DE ENCHER (bem baixo)", -32.5),
  // S05 — não estoura
  vidro(b.s05.texto, "S05: texto ESTOURA? (baixo)", -30.5), vidro(b.s05.martelo, "S05: o martelo de borracha bate (glass-hit médio-baixo, 1 quadro depois)", -28.5, 0.2, true), clique(b.s05.nao, "S05: o visto menta (baixo)", -31),
  // S06 — acidente grave
  vidro(b.s06.texto, "S06: texto SÓ EM ACIDENTE GRAVE (baixo)", -30.5), { t: b.s06.impacto + F1, som: "impact-movie", pk: -27, dur: 0.6, ini: 0.12, nota: "S06: impacto do bloco (impact-movie, recorte curto e baixo, 1 quadro depois)", forte: true },
  { t: b.s06.impacto + 0.02, som: "glass-break", pk: -29, dur: 0.3, ini: 0, nota: "S06: as rachaduras (glass-break, só os primeiros 0,3 s, baixo)" }, agua(b.s06.gota, "water-bubble", "S06: a gota escorre", 0.28, -31), vidro(b.s06.gota + 0.05, "S06: texto RARO (bem baixo)", -32.5),
  // S07 — o músculo estica (T2)
  brilho(b.s07.fibras, "S07: as fibras entram (baixo)", -32), vidro(b.s07.texto, "S07: texto O MÚSCULO ESTICA (baixo)", -30.5), sopro(b.s07.t2, "whoosh-tunnel", "S07: início de T2 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -32.5),
  agua(b.s07.empurra, "liquid-bubble", "S07: a bola âmbar empurra", 0.4, -30.5, 0.02, 0.92), clique(b.s07.palida, "S07: o elástico velho (baixo)", -31.5),
  // S08 — mais difícil esvaziar
  brilho(b.s08.entra, "S08: o corte da bexiga entra (baixo)", -32), vidro(b.s08.texto, "S08: texto MAIS DIFÍCIL ESVAZIAR (baixo)", -30.5), agua(b.s08.aperta, "bathroom-drip", "S08: o fio fino (bathroom-drip, um pingo)", 0.3, -30, 0.95),
  agua(b.s08.poca, "water-bubble", "S08: a poça fica", 0.3, -30.5, 0.06, 0.9), vidro(b.s08.poca + 0.05, "S08: texto SOBRA XIXI (baixo)", -31.5),
  // S09 — bactéria na poça
  brilho(b.s09.entra, "S09: a poça entra (baixo)", -32), vidro(b.s09.texto, "S09: texto BACTÉRIA (baixo)", -30.5), agua(b.s09.caem, "water-bubble", "S09: os micróbios pousam", 0.3, -30.5),
  agua(b.s09.divide + 0.07, "water-bubble", "S09: a divisão (outro intervalo)", 0.28, -31, 0.03, 1.08), clique(b.s09.verde, "S09: a poça esverdeada (baixo)", -31.5), vidro(b.s09.verde + 0.05, "S09: texto NA POÇA (bem baixo)", -32.5),
  // S10 — a infecção sobe (T3)
  agua(b.s10.fila, "water-bubble", "S10: os micróbios entram no tubo", 0.3, -31, 0.02, 0.96), vidro(b.s10.texto, "S10: texto INFECÇÃO URINÁRIA (baixo)", -30.5), sopro(b.s10.t3, "whoosh-swoosh", "S10: início de T3 (baixo)", 0.4, -32.5), coracao(b.s10.pulsa, "S10: o pulso do rim", -29),
  // S11 — a virada: a música cai à metade
  { t: b.s11.punch + F1, som: "impact-movie", pk: -28, dur: 0.5, ini: 0.12, nota: "S11: o zoom-punch da virada (impact-movie, recorte curto e baixo, 1 quadro depois)", forte: true },
  vidro(b.s11.texto, "S11: texto A VIRADA (baixo)", -30.5), brilho(b.s11.pulso, "S11: o pulso de luz no fio (baixo)", -31.5), coracao(b.s11.texto2, "S11: o cérebro pulsa", -29.5), vidro(b.s11.texto2 + 0.05, "S11: texto SUA BEXIGA APRENDE (bem baixo)", -32.5),
  // S12 — a corrida para casa (T4)
  passos(b.s12.entra, 5.2, "S12: os passos do Palito (footsteps-stones, baixo)"), vidro(b.s12.texto, "S12: texto TODO DIA (baixo)", -30.5), sopro(b.s12.t4, "whoosh-swoosh", "S12: início de T4 (baixo)", 0.4, -33),
  passos(b.s12.acelera, 7.0, "S12: os passos acelerando (outro trecho, intervalo diferente)", -31), vidro(b.s12.acelera + 0.05, "S12: texto CHEGA E CORRE (bem baixo)", -32.5),
  // S13 — o cérebro decora
  brilho(b.s13.entra, "S13: o corte da casa entra (baixo)", -32), vidro(b.s13.texto, "S13: texto O CÉREBRO DECORA (baixo)", -30.5), brilho(b.s13.risco, "S13: o risco novo no cérebro (baixo)", -31.5, 1.06), brilho(b.s13.fio2 + 0.05, "S13: o segundo risco (intervalo diferente, baixo)", -31.5, 0.94),
  // S14 — a vontade explode (o sino: 2 recortes diferentes do glass-hit)
  brilho(b.s14.entra, "S14: a bexiga entra (baixo)", -32), vidro(b.s14.texto, "S14: texto A VONTADE EXPLODE (baixo)", -30.5), vidro(b.s14.treme, "S14: o sino da vontade (glass-hit, recorte a partir de 1,05 s, médio-baixo)", -28.5, 1.05),
  agua(b.s14.gotas, "water-bubble", "S14: as gotas saltam", 0.3, -30.5, 0.05, 1.05), vidro(b.s14.sino, "S14: o sino vibra forte (glass-hit, recorte a partir de 0,55 s, médio-baixo)", -28.2, 0.55),
  // S15 — a chave na porta
  brilho(b.s15.chave, "S15: a chave entra (baixo)", -32), vidro(b.s15.texto, "S15: texto CHAVE NA PORTA (baixo)", -30.5), clique(b.s15.encaixa, "S15: o encaixe da chave (camera-click, baixo)", -30), coracao(b.s15.halo, "S15: o halo da vontade", -29),
  // S16 — infecção e pedra no rim
  brilho(b.s16.entra, "S16: o corte do rim entra (baixo)", -32), vidro(b.s16.texto, "S16: texto INFECÇÃO (baixo)", -30.5), agua(b.s16.espalha, "water-bubble", "S16: os micróbios se espalham", 0.3, -31, 0.04, 0.92),
  vidro(b.s16.texto2, "S16: texto PEDRA NO RIM (baixo)", -31), clique(b.s16.pedra, "S16: a pedra se forma (baixo)", -31),
  // S17 — escapa sem querer
  brilho(b.s17.entra, "S17: a válvula entra (baixo)", -32), vidro(b.s17.texto, "S17: texto ESCAPA SEM QUERER (baixo)", -30.5), agua(b.s17.gota1 + 0.55, "bathroom-drip", "S17: a 1ª gota toca o chão (um pingo)", 0.3, -30.5, 1.35),
  agua(b.s17.gotas + 0.38, "bathroom-drip", "S17: a 2ª gota (outro pingo, intervalo diferente)", 0.3, -31, 2.25), agua(b.s17.gotas + 0.79, "bathroom-drip", "S17: a 3ª gota (outro pingo)", 0.28, -31.5, 7.05),
  // S18 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: HIT, som: "shimmer-whoosh", pk: -21, nota: "PAYOFF: tudo volta (shimmer-whoosh, o alívio)", dur: 1.1, forte: true }, { t: HIT + 0.04, som: "whoosh-windy", pk: -28, nota: "PAYOFF: whoosh-windy junto do shimmer (o alívio)", dur: 0.6 },
  brilho(b.s18.entra + 0.1, "S18: a bexiga calma e o relógio entram (bem baixo, sob o payoff)", -35), vidro(b.s18.texto, "S18: texto VONTADE APERTOU, VAI (bem baixo, sob o payoff)", -34.5), sopro(b.s18.t5, "whoosh-swoosh", "S18: início de T5 (baixo)", 0.4, -33),
  agua(b.s18.relogio, "liquid-bubble", "S18: o líquido sobe um pouco", 0.36, -31, 0.04, 1.05), clique(b.s18.visto, "S18: o visto menta (baixo)", -31),
  // S19 — a balança
  vidro(b.s19.entra, "S19: a balança entra (baixo)", -30.5, 1.2), vidro(b.s19.texto, "S19: texto SEM AGUENTAR DEMAIS (baixo)", -31), agua(b.s19.texto + 0.08, "liquid-bubble", "S19: o prato desce", 0.32, -31, 0, 0.9),
  vidro(b.s19.texto2, "S19: texto SEM IR SÓ POR GARANTIA (baixo)", -31), clique(b.s19.meio, "S19: o ponteiro menta (baixo)", -31), brilho(b.s19.visto, "S19: o visto menta (baixo)", -31.5),
  // S20 — no meio do caminho
  brilho(b.s20.entra, "S20: a estrada e a placa entram (baixo)", -32), vidro(b.s20.texto, "S20: texto NO MEIO DO CAMINHO (baixo)", -30.5), passos(b.s20.palito - 0.3, 8.6, "S20: os passos do Palito", -31.5), clique(b.s20.placa, "S20: a placa balança (baixo)", -31.5),
  // S21 — loop: a música volta ao estado do quadro 0; sem som extra no corte do loop
  brilho(b.s21.anda, "S21: a estrada desliza (baixo)", -32.5), sopro(b.s21.t6, "whoosh-tunnel", "S21: início de T6 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5), agua(b.s21.bexiga, "water-bubble", "S21: a bexiga surge", 0.28, -31.5),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[xixi] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drip|footstep/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[xixi] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[xixi] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.agua && (s.dur! < 0.2 || s.dur! > 0.6)) throw new Error(`[xixi] recorte de água fora de 0,2–0,6 s: ${s.nota}`);
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[xixi] SFX passa do fim: ${s.nota}`);
});
{ const ag = SFX.filter((s) => s.agua), soma = ag.reduce((a, s) => a + s.dur!, 0); if (soma > 8) throw new Error(`[xixi] soma dos recortes de água ${soma.toFixed(2)} s > 8 s`);
  ag.forEach((s, i) => { if (i && s.t < ag[i - 1].t + ag[i - 1].dur! - 1e-6) throw new Error(`[xixi] dois recortes de água ao mesmo tempo: ${ag[i - 1].nota} / ${s.nota}`); });
  const sinos = SFX.filter((s) => /sino/.test(s.nota)).map((s) => s.ini); if (new Set(sinos).size !== sinos.length) throw new Error(`[xixi] os sinos precisam de recortes diferentes`); }
