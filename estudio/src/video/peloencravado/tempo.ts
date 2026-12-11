// Tempos do Short "pelo encravado" ("Seu pelo está crescendo pra dentro?"), a 60 fps: 15 planos, 14 cortes duros nos
// quadros pedidos, 8 transições de câmera 3D contínuas (T1–T8, sem corte) e as batidas DENTRO dos planos, com os tempos do
// pedido (que saem do public/peloencravado/voice.json). SEM CTA. O último quadro (1589) emenda no quadro 0.
import vozJson from "../../../public/peloencravado/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1590; // 26,500 s (períodos dos efeitos: divisores de 1590 — 10, 15, 30, 53, 106, 159, 265, 318, 530)
const TEXTOS = [
  "Você raspa um pelo e espera que ele cresça normal de novo.",
  "A lâmina corta na diagonal e deixa a ponta bem afiada.",
  "Só que às vezes, enquanto cresce, o pelo se curva e fura a pele de volta.",
  "Isso é um pelo encravado.",
  "Muita gente acha que é só arrancar com a pinça.",
  "Mas arrancar irrita ainda mais a pele, e o caroço vermelho piora.",
  "O certo é, se der, guiar a pontinha do pelo na direção certa, pra ele voltar a crescer direito.",
  "Então olha pra sua pele agora: tem algum pelo crescendo pra dentro?",
];
/** o voice.json do pedido (sem o campo texto: o texto de cada linha vem da tabela do pedido) */
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 14 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [102, 195, 288, 384, 486, 588, 714, 828, 936, 1071, 1170, 1272, 1374, 1476];
export const NP = CORTES.length + 1; // 15 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..15) do plano no quadro f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 16 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 90) throw new Error(`[pelo] cortes ${CORTES[i - 1]} e ${c} a menos de 1,5 s`); });
if (CORTES.length !== 14) throw new Error("[pelo] são 14 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 114, b: 186, plano: 2, nome: "guindaste de 0,8 m + órbita de 35°: do Palito raspando a canela até o macro da lâmina na pele" },
  T2: { a: 300, b: 378, plano: 4, nome: "dolly macro ao longo do pelo cortado até a ponta afiada em bisel" },
  T3: { a: 396, b: 480, plano: 5, nome: "mergulho da superfície da pele até o corte transversal com o folículo" },
  T4: { a: 498, b: 582, plano: 6, nome: "órbita de 40° em volta do pelo que curva" },
  T5: { a: 840, b: 930, plano: 9, nome: "recuo lento com inclinação mostrando a pinça, o pelo saindo e a pele esticada" },
  T6: { a: 1080, b: 1158, plano: 11, nome: "dolly lateral acompanhando o instrumento fino até a ponta do pelo" },
  T7: { a: 1284, b: 1368, plano: 13, nome: "órbita de 30° subindo do corte até a superfície da pele curada" },
  T8: { a: 1488, b: 1590, plano: 15, nome: "push-in da superfície da pele até o enquadramento do quadro 0 (converge no loop)" },
} as const;
export type IdTrans = keyof typeof TRANS;
/** cubic-bezier(0.45, 0, 0.15, 1) das transições de câmera (ease in-out, sem tranco) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
/** progresso 0→1 da transição no quadro f (b = quadro em que a câmera chega; padrão: o fim da janela) */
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
  s01: { acao: 0.0, desce: 0.4, cresce: 0.85, segundo: 1.3 },
  s02: { entra: 1.78, t1: 1.9, texto: 2.1, lamina: 2.6, fimT1: 3.0 },
  s03: { entra: 3.3, corta: 3.75, linha: 4.2, sai: 4.55 },
  s04: { entra: 4.85, t2: 5.0, texto: 5.4, circulo: 5.8, fimT2: 6.15 },
  s05: { entra: 6.45, t3: 6.6, texto: 7.1, raiz: 7.5, fimT3: 7.9 },
  s06: { entra: 8.15, t4: 8.3, texto: 8.75, curva: 9.2, seta: 9.6 },
  s07: { toca: 9.85, fura: 10.3, texto: 10.6, brilho: 11.05, caroco: 11.5 },
  s08: { entra: 11.95, texto: 12.35, pinca: 12.8, destaque: 13.3 },
  s09: { punch: 13.85, t5: 14.0, texto: 14.45, puxa: 14.9, sai: 15.35 },
  s10: { entra: 15.65, incha: 16.1, texto: 16.55, ondas: 17.0, pulsa: 17.45 },
  s11: { entra: 17.9, t6: 18.0, texto: 18.45, encosta: 18.9, sobe: 19.3 },
  s12: { entra: 19.55, texto: 19.95, seta: 20.4, cresce: 20.85 },
  s13: { entra: 21.25, t7: 21.4, texto: 21.9, cura: 22.4, fimT7: 22.7 },
  s14: { entra: 22.95, texto: 23.4, lupa: 23.85, sobe: 24.3 },
  s15: { entra: 24.65, t8: 24.8, curva: 25.4, gancho: 25.9, ultimo: 26.35 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: o pelo curvando, o brilho coral pulsando, o gancho cheio", "s01.desce": "a ponta do pelo desce mais 6% e a pele sob ela afunda", "s01.cresce": "o brilho coral cresce 10% e uma gotinha de luz percorre o pelo da raiz até a ponta", "s01.segundo": "o azulejo desfocado se desloca (paralaxe) e um segundo pelo fino nasce ao lado",
  "s02.entra": "o banheiro de maquete entra (mola 0,8) e a luz do teto varre o azulejo", "s02.t1": "T1 começa: guindaste e órbita descendo para a canela", "s02.texto": "texto VOCÊ RASPA", "s02.lamina": "a lâmina desliza na canela e os pelos cortados caem em cachos", "s02.fimT1": "T1 termina: macro da lâmina com a pele lisa atrás",
  "s03.entra": "a lâmina de vidro entra deslizando pela esquerda (mola 0,8)", "s03.corta": "a lâmina cruza o pelo na diagonal e o pedaço de cima sai girando", "s03.linha": "o pelo curto fica com o topo inclinado e a linha manteiga marca o corte", "s03.sai": "a lâmina sai pela direita e a pele brilha limpa",
  "s04.entra": "o pelo em macro entra de baixo (mola 0,8), a ponta em bisel", "s04.t2": "T2 começa: dolly ao longo do pelo até a ponta", "s04.texto": "texto PONTA AFIADA", "s04.circulo": "o círculo manteiga se desenha em volta da ponta e ela pulsa em coral leve", "s04.fimT2": "T2 termina: a ponta enche o quadro",
  "s05.entra": "a superfície da pele entra (mola 0,8), o pelo curto no meio", "s05.t3": "T3 começa: mergulho da superfície para o corte", "s05.texto": "texto O PELO CRESCE", "s05.raiz": "a raiz escura brilha e o pelo sobe pelo tubo", "s05.fimT3": "T3 termina: o corte transversal inteiro",
  "s06.entra": "o pelo emerge da pele (mola 0,8)", "s06.t4": "T4 começa: órbita de 40° em volta do pelo", "s06.texto": "texto ELE CURVA", "s06.curva": "a ponta do pelo faz a curva para baixo, apontando para a pele", "s06.seta": "a seta coral curta aparece no arco da curva",
  "s07.toca": "a ponta toca a epiderme e a pele afunda em covinha", "s07.fura": "a ponta fura a pele e entra; o pelo fica em arco dentro dela", "s07.texto": "texto PELO ENCRAVADO", "s07.brilho": "o brilho coral pulsa na entrada e o caroço rosa começa a inchar", "s07.caroco": "o caroço cresce 15% e a pele em volta fica rosada",
  "s08.entra": "o banheiro entra (mola 0,8), o Palito sentado com a perna esticada", "s08.texto": "texto É SÓ ARRANCAR?", "s08.pinca": "o Palito levanta a pinça e a aproxima da canela (20 quadros)", "s08.destaque": "o destaque manteiga circula o caroço com o arco de pelo",
  "s09.punch": "zoom-punch único 1,10 → 1,00 e a pinça fecha no pelo", "s09.t5": "T5 começa: recuo lento com inclinação", "s09.texto": "texto ARRANCAR IRRITA", "s09.puxa": "a pinça puxa, a pele estica em cone e fica coral", "s09.sai": "o pelo sai e a pele se solta com uma ondulação",
  "s10.entra": "a pele irritada entra (mola 0,8), o coral se espalha em 14 quadros", "s10.incha": "o caroço incha 20% e pulsa", "s10.texto": "texto O CAROÇO PIORA", "s10.ondas": "as ondas de calor coral saem do caroço (stagger de 6 quadros)", "s10.pulsa": "o caroço pulsa de novo, mais vermelho",
  "s11.entra": "a pele e o pelo em arco entram, menta suave em volta", "s11.t6": "T6 começa: dolly lateral acompanhando o instrumento", "s11.texto": "texto GUIE A PONTA", "s11.encosta": "o instrumento fino entra e encosta debaixo da ponta", "s11.sobe": "a ponta sobe e sai da pele (24 quadros)",
  "s12.entra": "o pelo reto entra (mola 0,8) e aponta para fora", "s12.texto": "texto DIREÇÃO CERTA", "s12.seta": "a seta menta sobe ao lado do pelo, em loop suave", "s12.cresce": "o pelo cresce 10% para fora e a pele clareia",
  "s13.entra": "o corte da pele entra (mola 0,8) e o pelo reto sobe pelo folículo", "s13.t7": "T7 começa: órbita e subida até a superfície", "s13.texto": "texto CRESCER DIREITO", "s13.cura": "o coral some da pele em 16 quadros e entra o pêssego", "s13.fimT7": "T7 termina: a superfície curada com o pelo reto",
  "s14.entra": "o banheiro entra (mola 0,8), o Palito olha a canela", "s14.texto": "texto TEM ALGUM?", "s14.lupa": "a lupa entra pela direita e o círculo manteiga pulsa na canela", "s14.sobe": "as sobrancelhas do Palito sobem e a câmera sobe 10 cm",
  "s15.entra": "a superfície da pele entra (mola 0,8) com o azulejo desfocado", "s15.t8": "T8 começa: push-in em direção ao pelo", "s15.curva": "o pelo se curva devagar e o brilho coral volta a pulsar", "s15.gancho": "o texto-gancho volta cheio", "s15.ultimo": "o último quadro é o quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[pelo] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[pelo] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|sobe|nasce|emerge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["SEU PELO ESTÁ", "CRESCENDO PRA DENTRO?"];
/** planos com o Palito de longe: a legenda desce para y≈1440 (nunca cobre o personagem); nos macros fica em y≈1250 */
export const PLANOS_PALITO = [2, 8, 14];
export const yLegenda = (f: number) => (PLANOS_PALITO.includes(planoEm(f)) ? 1440 : 1250);

// ---------- trilha: marcos da música (scripts/som_peloencravado.py) ----------
export const HIT = TS(11); // 17,85 s: O ALÍVIO (tudo volta junto)
export const TRILHA = { s02: TS(2), s05: TS(5), s07: TS(7), s08: TS(8), s09: TS(9), hit: HIT, loop: TS(14) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
// `pk` = pico alvo (dBFS) do recorte. Whoosh, clique e bolha ≤ −28; o sopro do payoff ≤ −18. `forte` = a música baixa
// 3 dB (rampa de 10 quadros) um instante antes. `ini` = início do recorte dentro do arquivo (s).
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const RE = (pk: number) => Math.min(-22, pk + 8.5);
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4];
const PKW = [-28.6, -29.2, -28.3, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.3, -29.2];
/** um whoosh baixo e curto começando 6 quadros (0,10 s) antes de cada um dos 14 cortes (o nome vem da cena que ENTRA) */
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31, dur = 0.14): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur });
const vidro = (t: number, nota: string, pk = -30, ini?: number, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.7, ini, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.7, vel, ini });
/** batimento único: recorte baixo, cada um com volume e início um pouco diferentes (nunca um batimento fixo) */
const coracao = (t: number, nota: string, pk: number, ini: number): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), ini, nota: `${nota} (abafado, passa-baixa 400 Hz, recorte a partir de ${ini.toFixed(3)} s)`, dur: 0.45, pb: 400 });
/** recorte curto de whoosh (0,3–0,5 s; o whoosh-tunnel só 0,8 s), bem baixo */
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
/** recorte de água/bolha: 0,3–0,5 s, fade 0,05 s, pico ≤ −28 */
const agua = (t: number, som: string, nota: string, dur = 0.35, pk = -30, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  coracao(b.s01.cresce, "S01: o brilho coral no ponto de contato (heartbeat-single, baixo)", -30.2, 0), brilho(b.s01.segundo, "S01: o segundo pelo nasce (baixo)", -32),
  // S02 — o Palito raspa a canela (T1)
  brilho(b.s02.entra, "S02: o banheiro entra (baixo)", -32), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.4, -32.5), vidro(b.s02.texto, "S02: texto VOCÊ RASPA (baixo)"),
  sopro(b.s02.lamina, "whoosh-air", "S02: a lâmina desliza na canela (recorte curto de whoosh-air, bem baixo)", 0.36, -32, 0.04),
  // S03 — a lâmina corta na diagonal
  vidro(b.s03.corta, "S03: a lâmina corta o pelo (glass-hit, baixo, 1 quadro depois)", -30, 0.05), brilho(b.s03.linha, "S03: a linha manteiga do corte (baixo)", -31.5),
  // S04 — a ponta afiada (T2)
  sopro(b.s04.t2, "whoosh-tunnel", "S04: início de T2 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33), vidro(b.s04.texto, "S04: texto PONTA AFIADA (baixo)", -30.5), brilho(b.s04.circulo, "S04: o círculo manteiga (baixo)", -31.5, 1.05),
  // S05 — o mergulho na pele (T3)
  sopro(b.s05.t3, "whoosh-tunnel", "S05: início de T3 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.1), vidro(b.s05.texto, "S05: texto O PELO CRESCE (baixo)", -30.5, 0.35), agua(b.s05.raiz, "liquid-bubble", "S05: a raiz brilha (liquid-bubble, baixo)", 0.4, -30.5, 0.02),
  // S06 — o pelo curva (T4)
  sopro(b.s06.t4, "whoosh-swoosh", "S06: início de T4 (baixo)", 0.4, -33), vidro(b.s06.texto, "S06: texto ELE CURVA (baixo)", -30.5, 0.7), clique(b.s06.seta, "S06: a seta coral (baixo)", -31),
  // S07 — o pelo fura a pele de volta (momento-chave; faixa A)
  vidro(b.s07.toca, "S07: a ponta toca a epiderme (glass-hit, baixo, 1 quadro depois)", -30.5, 0.2, true),
  agua(b.s07.fura, "water-drop-cave", "S07: a perfuração (water-drop-cave, recorte curto, baixo)", 0.4, -30, 0.05),
  vidro(b.s07.texto, "S07: texto PELO ENCRAVADO (baixo)", -30.5, 0.9), coracao(b.s07.brilho, "S07: o brilho coral na entrada", -30.8, 0.02),
  // S08 — a pinça (o Palito)
  brilho(b.s08.entra, "S08: o banheiro entra (baixo)", -32, 0.96), vidro(b.s08.texto, "S08: texto É SÓ ARRANCAR? (baixo)", -30.5, 1.05), clique(b.s08.pinca, "S08: a pinça levantando (baixo)", -31.5),
  // S09 — a pinça arranca (T5; faixa D)
  { t: b.s09.punch + F1, som: "glass-hit", pk: RE(-30), dur: 0.7, ini: 0.12, nota: "S09: a pinça fecha no pelo, no zoom-punch (glass-hit, baixo, 1 quadro depois)", forte: true },
  sopro(b.s09.t5, "whoosh-swoosh", "S09: início de T5 (baixo)", 0.4, -33.5, 0.03), vidro(b.s09.texto, "S09: texto ARRANCAR IRRITA (baixo)", -31, 0.55),
  agua(b.s09.puxa, "water-bubble", "S09: o puxão (water-bubble, baixo)", 0.34, -30.5, 0.03),
  // S10 — a inflamação (momento-chave)
  brilho(b.s10.entra, "S10: a pele irritada entra (baixo)", -32, 0.93), coracao(b.s10.incha, "S10: o caroço incha", -30.4, 0.04), vidro(b.s10.texto, "S10: texto O CAROÇO PIORA (baixo)", -31, 0.3),
  coracao(b.s10.pulsa, "S10: o caroço pulsa de novo (volume diferente)", -31.4, 0.025),
  // S11 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS), guiar a ponta (T6)
  { t: HIT + 0.05, som: "shimmer-whoosh", pk: -19.0, nota: "PAYOFF: o alívio (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  sopro(b.s11.t6, "whoosh-windy", "S11: T6, baixo e curto", 0.4, -33.5), vidro(b.s11.texto, "S11: texto GUIE A PONTA (bem baixo, sob o payoff)", -34, 0.45), clique(b.s11.sobe, "S11: a ponta sai da pele (baixo)", -31),
  // S12 — a direção certa
  brilho(b.s12.entra, "S12: o pelo reto entra (baixo)", -32), vidro(b.s12.texto, "S12: texto DIREÇÃO CERTA (baixo)", -30.5, 0.15), brilho(b.s12.seta, "S12: a seta menta (outro recorte, baixo)", -32.5, 1.06, 0.12),
  // S13 — crescer direito, a cura (T7)
  sopro(b.s13.t7, "whoosh-air", "S13: T7 (recorte curto de whoosh-air, baixo)", 0.4, -32.5, 0.08), vidro(b.s13.texto, "S13: texto CRESCER DIREITO (baixo)", -30.5, 0.6), brilho(b.s13.cura, "S13: a cura (baixo)", -31.5, 0.97),
  // S14 — olha pra sua pele (o Palito; faixa A no estado do quadro 0)
  brilho(b.s14.entra, "S14: o banheiro entra (baixo)", -32, 1.03), vidro(b.s14.texto, "S14: texto TEM ALGUM? (baixo)", -30.5, 0.25), clique(b.s14.lupa, "S14: a lupa (baixo)", -31.5),
  // S15 — loop
  brilho(b.s15.entra, "S15: a superfície entra (baixo)", -32.5), sopro(b.s15.t8, "whoosh-tunnel", "S15: início de T8 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5), coracao(b.s15.curva, "S15: o brilho coral volta", -31.2, 0.015),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[pelo] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drip|footstep/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[pelo] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[pelo] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[pelo] SFX passa do fim: ${s.nota}`);
});
{ const ag = SFX.filter((s) => s.agua); ag.forEach((s, i) => { if (i && s.t < ag[i - 1].t + ag[i - 1].dur! - 1e-6) throw new Error(`[pelo] dois recortes de água ao mesmo tempo: ${ag[i - 1].nota} / ${s.nota}`); });
  const cor = SFX.filter((s) => s.som === "heartbeat-single"); if (cor.length !== 5) throw new Error("[pelo] são 5 heartbeat-single"); if (new Set(cor.map((s) => s.ini)).size !== cor.length || new Set(cor.map((s) => s.pk)).size < 4) throw new Error("[pelo] os batimentos precisam de início e volume diferentes"); }
