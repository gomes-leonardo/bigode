// Tempos do Short "mosquito" ("Por que você não sente o mosquito te picar?"), a 60 fps: 14 planos, 13 cortes duros nos
// quadros pedidos, 8 transições de câmera 3D contínuas (T1–T8, sem corte) e as batidas DENTRO dos planos, com os tempos do
// pedido (que saem do public/mosquito/voice.json). SEM CTA. O último quadro (1619) emenda no quadro 0.
import vozJson from "../../../public/mosquito/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1620; // 27,000 s (períodos dos efeitos: divisores de 1620 — 6, 10, 12, 15, 18, 20, 27, 30, 36, 45, 54, 60…)
const TEXTOS = [
  "Quando um mosquito te pica, ele enfia seis tubos fininhos, que parecem agulhas, na sua pele.",
  "Então, se é assim, por que você nem sempre sente?",
  "Uma dessas agulhas injeta saliva na sua pele, e essa saliva impede o seu sangue de coagular, deixando o mosquito beber o seu sangue com facilidade.",
  "Mas essa saliva também tem uma substância que bloqueia os receptores de dor da sua pele, e isso praticamente anestesia a sua pele.",
  "E é por isso que você nem sempre sente quando ele está sugando o seu sangue.",
];
/** o voice.json do pedido (sem o campo texto: o texto de cada linha vem da tabela do pedido) */
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 13 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [102, 198, 306, 414, 534, 660, 786, 912, 1038, 1176, 1308, 1422, 1524];
export const NP = CORTES.length + 1; // 14 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..14) do plano no quadro f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 15 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 90) throw new Error(`[mosq] cortes ${CORTES[i - 1]} e ${c} a menos de 1,5 s`); });
if (CORTES.length !== 13) throw new Error("[mosq] são 13 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 114, b: 189, plano: 2, nome: "guindaste de 0,8 m + órbita de 35°: do Palito dormindo até o macro do mosquito pousando no braço" },
  T2: { a: 213, b: 294, plano: 3, nome: "dolly macro descendo ao lado da probóscide, da cabeça do mosquito até as pontas das seis agulhas dentro da pele" },
  T3: { a: 429, b: 516, plano: 5, nome: "mergulho acompanhando a agulha da saliva até a ponta que solta a saliva" },
  T4: { a: 549, b: 642, plano: 6, nome: "órbita de 40° em volta do vaso sanguíneo com a ponta da agulha dentro" },
  T5: { a: 801, b: 894, plano: 8, nome: "recuo lento com inclinação do abdômen cheio até o mosquito inteiro e o corte da pele" },
  T6: { a: 927, b: 1020, plano: 9, nome: "dolly lateral acompanhando as partículas da saliva até as terminações nervosas" },
  T7: { a: 1191, b: 1290, plano: 11, nome: "órbita de 30° subindo do corte até a superfície da pele com o mosquito pousado" },
  T8: { a: 1536, b: 1620, plano: 14, nome: "push-in até o enquadramento do quadro 0 (converge no loop)" },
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
  s01: { acao: 0.0, afunda: 0.45, asas: 0.9, brilho: 1.35 },
  s02: { entra: 1.78, t1: 1.9, texto: 2.1, pousa: 2.35, desce: 2.8, fimT1: 3.15 },
  s03: { dobra: 3.35, t2: 3.55, texto: 3.95, entram: 4.4, fimT2: 4.85 },
  s04: { entra: 5.15, texto: 5.6, mexe: 6.05, vaso: 6.5 },
  s05: { contorno: 6.95, t3: 7.15, texto: 7.7, gota: 8.1, fimT3: 8.55 },
  s06: { entra: 8.95, t4: 9.15, ponta: 9.7, texto: 10.2, fimT4: 10.65 },
  s07: { sobe: 11.05, texto: 11.45, cabeca: 11.9, incha: 12.35, mais: 12.8 },
  s08: { pulsa: 13.15, t5: 13.35, luz: 13.85, texto: 14.35, fimT5: 14.85 },
  s09: { gotas: 15.25, t6: 15.45, texto: 16.0, flutua: 16.5, fimT6: 16.95 },
  s10: { punch: 17.35, texto: 17.85, cobre: 18.3, param: 18.8, quietas: 19.25 },
  s11: { veu: 19.65, t7: 19.85, texto: 20.4, superficie: 20.95, fimT7: 21.45 },
  s12: { entra: 21.85, respira: 22.3, texto: 22.85, chega: 23.3 },
  s13: { sobe: 23.75, texto: 24.2, pulsa: 24.65, saliva: 25.1 },
  s14: { volta: 25.45, t8: 25.6, afunda: 26.1, gancho: 26.55, ultimo: 26.9 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: o mosquito pousado, a probóscide afundando, as asas batendo, o gancho cheio", "s01.afunda": "a probóscide afunda mais 8% e a covinha na pele aumenta", "s01.asas": "as asas batem mais rápido (borrão suave de vidro) e a bainha começa a dobrar", "s01.brilho": "o brilho pérola percorre a probóscide e as pontas das agulhas aparecem",
  "s02.entra": "o quarto de maquete entra (mola 0,8) e o abajur acende suave", "s02.t1": "T1 começa: guindaste e órbita descendo para o braço", "s02.texto": "texto ELE TE PICA", "s02.pousa": "o mosquito pousa no braço e dobra as pernas", "s02.desce": "a probóscide desce em direção à pele", "s02.fimT1": "T1 termina: macro do mosquito no braço",
  "s03.dobra": "a bainha externa dobra para trás em 18 quadros e fica de fora", "s03.t2": "T2 começa: dolly descendo ao lado da probóscide", "s03.texto": "texto 6 AGULHAS e as seis agulhas saindo da bainha", "s03.entram": "as seis agulhas entram juntas na pele e se abrem em leque curto", "s03.fimT2": "T2 termina: as pontas das seis agulhas com brilho pérola",
  "s04.entra": "o corte da pele entra (mola 0,8), as agulhas já dentro", "s04.texto": "texto POR QUE NÃO SENTE?", "s04.mexe": "as agulhas fazem um movimento lateral procurando caminho", "s04.vaso": "o vaso sanguíneo aparece no fundo da derme, pulsando",
  "s05.contorno": "a agulha da saliva ganha contorno manteiga em 12 quadros", "s05.t3": "T3 começa: mergulho até a ponta da agulha", "s05.texto": "texto SALIVA", "s05.gota": "a primeira gotinha de saliva sai da ponta e se espalha", "s05.fimT3": "T3 termina: a ponta soltando saliva",
  "s06.entra": "o vaso de vidro entra (mola 0,8) e o sangue corre dentro", "s06.t4": "T4 começa: órbita de 40° em volta do vaso", "s06.ponta": "a ponta das agulhas entra no vaso", "s06.texto": "texto NÃO COAGULA: a saliva se espalha no vaso e as plaquinhas se separam", "s06.fimT4": "T4 termina: o vaso de lado, sangue líquido",
  "s07.sobe": "o sangue começa a subir pelas agulhas em pulsos", "s07.texto": "texto ELE BEBE O SANGUE", "s07.cabeca": "o sangue passa pela cabeça do mosquito", "s07.incha": "o abdômen começa a inchar e fica avermelhado", "s07.mais": "o abdômen incha mais 15% e as asas dão uma batida curta",
  "s08.pulsa": "o abdômen cheio pulsa", "s08.t5": "T5 começa: recuo lento com inclinação", "s08.luz": "uma gotinha de luz percorre o corpo do mosquito", "s08.texto": "texto A MESMA SALIVA", "s08.fimT5": "T5 termina: o mosquito inteiro e o corte",
  "s09.gotas": "as gotas de saliva entram e as partículas manteiga acendem (stagger de 6 quadros)", "s09.t6": "T6 começa: dolly lateral até os nervos", "s09.texto": "texto UMA SUBSTÂNCIA", "s09.flutua": "as partículas saem das gotas e flutuam até os nervos", "s09.fimT6": "T6 termina: as terminações nervosas em quadro",
  "s10.punch": "zoom-punch único 1,10 → 1,00 e os pulsos coral sobem pelos nervos", "s10.texto": "texto BLOQUEIA A DOR", "s10.cobre": "as partículas cobrem as pontinhas receptoras", "s10.param": "os pulsos coral param no meio do fio e somem em 14 quadros", "s10.quietas": "as terminações ficam quietas, só brilho pérola",
  "s11.veu": "o véu menta se espalha em volta da picada em 16 quadros", "s11.t7": "T7 começa: órbita subindo até a superfície", "s11.texto": "texto PELE ANESTESIADA", "s11.superficie": "a superfície lisa e calma aparece com o mosquito pousado", "s11.fimT7": "T7 termina: o mosquito na superfície, véu menta",
  "s12.entra": "o quarto entra (mola 0,8), o Palito dormindo", "s12.respira": "o peito do Palito sobe e desce, ele não se mexe", "s12.texto": "texto SEM SENTIR", "s12.chega": "a câmera chega perto do braço com o mosquito",
  "s13.sobe": "o sangue sobe em pulsos pelas agulhas", "s13.texto": "texto SUGANDO O SANGUE", "s13.pulsa": "o abdômen pulsa e fica mais vermelho", "s13.saliva": "a saliva azul-céu desce ao lado das agulhas",
  "s14.volta": "a câmera começa a voltar para o enquadramento do quadro 0", "s14.t8": "T8 começa: push-in até o quadro 0", "s14.afunda": "a probóscide volta a afundar e as asas batem como no quadro 0", "s14.gancho": "o texto-gancho volta cheio", "s14.ultimo": "o último quadro é o quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[mosq] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[mosq] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|sobe|aparece/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["POR QUE VOCÊ NÃO SENTE", "O MOSQUITO TE PICAR?"];
/** planos com o Palito de longe: a legenda desce para y≈1440 (nunca cobre o personagem); nos macros fica em y≈1250 */
export const PLANOS_PALITO = [2, 12];
export const yLegenda = (f: number) => (PLANOS_PALITO.includes(planoEm(f)) ? 1440 : 1250);

// ---------- trilha: marcos da música (scripts/som_mosquito.py) ----------
export const PAYOFF = B.s11.veu; // 19,65 s: a anestesia (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { s02: TS(2), s04: TS(4), s05: TS(5), s08: TS(8), s11: TS(11), s14: TS(14), payoff: PAYOFF };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
// `pk` = pico alvo (dBFS) do recorte. Whoosh, clique e bolha ≤ −28; o sopro do payoff ≤ −18. `forte` = a música baixa
// 3 dB (rampa de 10 quadros) um instante antes. `ini` = início do recorte dentro do arquivo (s).
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const RE = (pk: number) => Math.min(-22, pk + 8.5);
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42];
const PKW = [-28.6, -29.2, -28.3, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.3];
/** um whoosh baixo e curto começando 6 quadros (0,10 s) antes de cada um dos 13 cortes (o nome vem da cena que ENTRA) */
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31, dur = 0.14, forte = false): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, forte });
const vidro = (t: number, nota: string, pk = -30, ini?: number, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.7, ini, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.7, vel, ini });
/** batimento único: recorte baixo, cada um com volume e início um pouco diferentes (nunca um batimento fixo) */
const coracao = (t: number, nota: string, pk: number, ini: number): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), ini, nota: `${nota} (abafado, passa-baixa 400 Hz, recorte a partir de ${ini.toFixed(3)} s)`, dur: 0.45, pb: 400 });
/** recorte curto de whoosh (0,3–0,6 s; o whoosh-tunnel só 0,8 s), bem baixo */
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
/** as batidas de asa: recorte curtíssimo (0,2 s) de whoosh-air, bem baixo */
const asa = (t: number, nota: string, pk: number, ini: number): Sfx => ({ t, som: "whoosh-air", pk: Math.min(-30, pk), nota: `${nota} (recorte curtíssimo de 0,2 s a partir de ${ini.toFixed(2)} s)`, dur: 0.2, ini });
/** recorte de água/bolha: 0,3–0,5 s, fade 0,05 s, pico ≤ −28 */
const agua = (t: number, som: string, nota: string, dur = 0.35, pk = -30, ini?: number, vel?: number, forte = false): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true, forte });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  asa(b.s01.afunda, "S01: a probóscide afunda (whoosh-air)", -31.5, 0.05), brilho(b.s01.brilho, "S01: o brilho pérola na probóscide (baixo)", -32),
  // S02 — o quarto, o Palito dormindo, T1
  brilho(b.s02.entra, "S02: o quarto entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.42, -32.5), vidro(b.s02.texto, "S02: texto ELE TE PICA (baixo)", -30.5, 0.05),
  asa(b.s02.pousa, "S02: o pouso no braço (whoosh-air)", -32.2, 0.12),
  // S03 — a bainha abre e as 6 agulhas (T2)
  sopro(b.s03.t2, "whoosh-tunnel", "S03: início de T2 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33), vidro(b.s03.texto, "S03: texto 6 AGULHAS (baixo)", -30, 0.2), brilho(b.s03.entram, "S03: as agulhas entram na pele (baixo)", -31.5, 1.04),
  // S04 — a pergunta: as agulhas no corte
  brilho(b.s04.entra, "S04: o corte da pele entra (baixo)", -32.5, 0.95, 0.06), vidro(b.s04.texto, "S04: texto POR QUE NÃO SENTE? (baixo)", -30.5, 0.35), coracao(b.s04.vaso, "S04: o vaso pulsando no fundo da derme", -30.4, 0.02),
  // S05 — a agulha da saliva (T3)
  sopro(b.s05.t3, "whoosh-tunnel", "S05: início de T3 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.1), vidro(b.s05.texto, "S05: texto SALIVA (baixo)", -30.5, 0.55), agua(b.s05.gota, "water-drop-cave", "S05: a gota de saliva (water-drop-cave, recorte curto, baixo)", 0.4, -30, 0.05, undefined, true),
  // S06 — a saliva impede o sangue de coagular (T4)
  sopro(b.s06.t4, "whoosh-swoosh", "S06: início de T4 (baixo)", 0.4, -33, 0.04), vidro(b.s06.ponta, "S06: a ponta entra no vaso (glass-hit, 1 quadro depois)", -30, 0.7, true), agua(b.s06.texto, "liquid-bubble", "S06: a saliva se espalha no vaso + texto NÃO COAGULA (liquid-bubble, baixo)", 0.42, -30.5, 0.02),
  // S07 — o mosquito bebe o sangue (momento-chave)
  agua(b.s07.sobe, "liquid-bubble", "S07: o sangue sobe pelas agulhas (liquid-bubble, outro recorte)", 0.4, -30.8, 0.3, 0.96), vidro(b.s07.texto, "S07: texto ELE BEBE O SANGUE (baixo)", -30.5, 0.9), agua(b.s07.incha, "water-bubble", "S07: o abdômen incha (water-bubble, baixo)", 0.36, -30.5, 0.03),
  // S08 — o abdômen cheio (T5)
  brilho(b.s08.pulsa, "S08: o abdômen pulsa (baixo)", -32, 1.03, 0.12), sopro(b.s08.t5, "whoosh-air", "S08: T5 (recorte curto de whoosh-air, baixo)", 0.36, -32.8, 0.08), vidro(b.s08.texto, "S08: texto A MESMA SALIVA (baixo)", -30.5, 1.05),
  // S09 — a substância (T6)
  brilho(b.s09.gotas, "S09: as partículas acendem (baixo)", -31.5, 0.94), sopro(b.s09.t6, "whoosh-windy", "S09: T6, baixo e curto", 0.4, -33.5, 0.05), vidro(b.s09.texto, "S09: texto UMA SUBSTÂNCIA (baixo)", -30.5, 0.12),
  // S10 — bloqueia os receptores de dor (momento-chave, zoom-punch)
  brilho(b.s10.punch, "S10: os pulsos de dor (baixo)", -31.5, 1.06, 0.05), vidro(b.s10.texto, "S10: texto BLOQUEIA A DOR (baixo)", -30, 0.45), clique(b.s10.cobre, "S10: as partículas cobrem as pontinhas (camera-click, 1 quadro depois)", -31, 0.14, true),
  // S11 — PAYOFF: a anestesia (o SFX mais alto do vídeo, ≤ −18 dBFS), T7
  { t: PAYOFF + F1, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: a anestesia (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  sopro(b.s11.t7, "whoosh-air", "S11: T7 (recorte curto de whoosh-air, bem baixo, sob o payoff)", 0.34, -34, 0.15), vidro(b.s11.texto, "S11: texto PELE ANESTESIADA (bem baixo)", -33, 0.62),
  // S12 — o Palito dormindo sem sentir
  brilho(b.s12.entra, "S12: o quarto entra (baixo)", -32, 1.02, 0.09), vidro(b.s12.texto, "S12: texto SEM SENTIR (baixo)", -30.5, 0.28), asa(b.s12.chega, "S12: a câmera chega no mosquito (whoosh-air)", -32.6, 0.2),
  // S13 — sugando o sangue
  agua(b.s13.sobe, "liquid-bubble", "S13: o sangue sobe (liquid-bubble, terceiro recorte)", 0.38, -31, 0.55, 1.03), vidro(b.s13.texto, "S13: texto SUGANDO O SANGUE (baixo)", -30.5, 0.8), coracao(b.s13.pulsa, "S13: o abdômen pulsa (volume e início diferentes do de S04)", -31.3, 0.05),
  // S14 — o loop
  brilho(b.s14.volta, "S14: a volta ao quadro 0 (baixo)", -32.5, 0.99, 0.15), sopro(b.s14.t8, "whoosh-tunnel", "S14: início de T8 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.04), asa(b.s14.afunda, "S14: as asas batem como no quadro 0 (whoosh-air)", -31.8, 0.08),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[mosq] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drip|footstep|drop/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[mosq] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[mosq] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF - F1) > 1e-6) throw new Error("[mosq] shimmer-whoosh só em 19,65 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[mosq] SFX passa do fim: ${s.nota}`);
});
{ const ag = SFX.filter((s) => s.agua); ag.forEach((s, i) => { if (i && s.t < ag[i - 1].t + ag[i - 1].dur! - 1e-6) throw new Error(`[mosq] dois recortes de água ao mesmo tempo: ${ag[i - 1].nota} / ${s.nota}`); });
  const cor = SFX.filter((s) => s.som === "heartbeat-single"); if (cor.length !== 2) throw new Error("[mosq] são 2 heartbeat-single"); if (cor[0].ini === cor[1].ini || cor[0].pk === cor[1].pk) throw new Error("[mosq] os batimentos precisam de início e volume diferentes");
  const ar = SFX.filter((s) => s.som === "whoosh-air" && s.dur === 0.2); if (ar.length !== 4) throw new Error("[mosq] são 4 recortes curtíssimos de whoosh-air (asas)"); }
