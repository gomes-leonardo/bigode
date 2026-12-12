// Tempos do Short "palito de dente" ("Seu palito de dente está estragando sua gengiva?"), a 60 fps: 17 planos, 16 cortes
// duros nos quadros pedidos, 12 transições de câmera 3D contínuas (T1–T12, sem corte) e as batidas DENTRO dos planos, com
// os tempos do pedido (que saem do public/palitodente/voice.json). SEM CTA. O último quadro (1979) É o quadro 0.
import vozJson from "../../../public/palitodente/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1980; // 33,000 s (1980 = 2²·3²·5·11; períodos dos efeitos dividem 1980: 30, 36, 44, 45, 55, 60, 66, 90, 99, 110…)
const TEXTOS = [
  "Aquele palito depois do almoço está estragando a sua gengiva?",
  "A ponta dura da madeira empurra e arranha a gengiva que fica entre dois dentes.",
  "Cada arranhão vira uma feridinha, e é por ali que as bactérias da boca entram.",
  "A gengiva incha, e um pedacinho de madeira ainda pode lascar e ficar preso nela.",
  "Com o tempo ela recua e mostra a raiz do dente, que não tem esmalte e fica sensível.",
  "Só que o espaço entre os dentes aumenta, e agora cabe ainda mais comida.",
  "Então você palita mais, a gengiva recua mais, e o buraco só cresce.",
  "Antes de pegar o palito de novo, passa o fio dental.",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 16 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [114, 216, 336, 462, 576, 696, 816, 960, 1080, 1188, 1290, 1404, 1518, 1644, 1770, 1878];
export const NP = CORTES.length + 1; // 17 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[palito] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 16) throw new Error("[palito] são 16 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 126, b: 210, plano: 2, nome: "guindaste + órbita de 24°: da mesa com o Palito (que sai de quadro pela esquerda em 25 quadros) até o macro do palito de madeira subindo do pote" },
  T2: { a: 228, b: 324, plano: 3, nome: "dolly macro do cabo até a ponta fina e rígida do palito de madeira" },
  T3: { a: 348, b: 450, plano: 4, nome: "órbita de 35° em volta do ponto onde a ponta arranha a gengiva" },
  T4: { a: 474, b: 564, plano: 5, nome: "mergulho em dolly-in até a fenda da microferida, que vira a entrada de um corredor" },
  T5: { a: 588, b: 684, plano: 6, nome: "avanço pelo corredor acompanhando o enxame de bactérias" },
  T6: { a: 708, b: 804, plano: 7, nome: "recuo em guindaste mostrando a gengiva inchada ao lado da vizinha saudável" },
  T7: { a: 828, b: 942, plano: 8, nome: "órbita de 30° em volta da lasca presa na gengiva" },
  T8: { a: 972, b: 1068, plano: 9, nome: "travelling lateral acompanhando a linha da gengiva recuando pelo dente" },
  T9: { a: 1092, b: 1176, plano: 10, nome: "dolly vertical descendo da coroa de esmalte até a raiz amarelada" },
  T10: { a: 1302, b: 1392, plano: 12, nome: "push-in até o vão entre os dentes, que vira uma caverna escura" },
  T11: { a: 1656, b: 1752, plano: 15, nome: "push-in até o buraco grande entre os dentes" },
  T12: { a: 1890, b: 1979, plano: 17, nome: "recuo e reenquadramento até o enquadramento do quadro 0 (loop; chega em 1979 = 33,00 s − 1 quadro)" },
} as const;
export type IdTrans = keyof typeof TRANS;
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 8; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** ease in-out das transições: cubic-bezier(0.45, 0, 0.15, 1) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
/** progresso 0→1 da transição no quadro f */
export const kTrans = (k: IdTrans, f: number) => bezTrans(Math.min(1, Math.max(0, (f - TRANS[k].a) / (TRANS[k].b - TRANS[k].a))));
/** cubic-bezier(0.16, 1, 0.3, 1) das batidas */
export const bezBat = (x: number) => bez(0.16, 1, 0.3, 1, x);

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { acao: 0.0, avanca: 0.45, halo: 0.9, farpa: 1.3, saliva: 1.7 },
  s02: { entra: 1.95, t1: 2.1, texto: 2.4, levanta: 2.8, fiapo: 3.2, fimT1: 3.5 },
  s03: { entra: 3.65, t2: 3.8, texto: 4.15, fibras: 4.55, farpa: 4.95, fimT2: 5.35 },
  s04: { entra: 5.65, t3: 5.8, toca: 6.15, texto: 6.55, riscos: 6.95, pulsa: 7.35, fimT3: 7.5 },
  s05: { entra: 7.75, t4: 7.9, abrem: 8.25, texto: 8.65, gota: 9.05, fimT4: 9.4 },
  s06: { entra: 9.65, t5: 9.8, primeiras: 10.1, texto: 10.55, enxame: 10.95, espalham: 11.35 },
  s07: { entra: 11.65, t6: 11.8, texto: 12.15, incha: 12.55, pulso: 12.95, halo: 13.35 },
  s08: { entra: 13.65, t7: 13.8, estala: 14.15, texto: 14.55, crava: 14.95, halo: 15.35, fimT7: 15.7 },
  s09: { entra: 16.05, t8: 16.2, texto: 16.5, folha1: 16.9, folha2: 17.35, folha3: 17.75 },
  s10: { punch: 18.0, t9: 18.2, texto: 18.5, esmalte: 18.9, raiz: 19.3, fimT9: 19.6 },
  s11: { entra: 19.85, encosta: 20.2, texto: 20.55, anel1: 20.9, anel2: 21.25 },
  s12: { entra: 21.55, t10: 21.7, texto: 22.05, cresce: 22.45, degrau: 22.85, fimT10: 23.2 },
  s13: { entra: 23.45, texto: 23.85, milho: 24.15, carne: 24.55, folha: 24.95, pulsa: 25.25 },
  s14: { entra: 25.35, texto: 25.75, boca: 26.05, seta: 26.45, pilha: 26.85, gira: 27.25 },
  s15: { entra: 27.45, t11: 27.6, texto: 28.0, passa1: 28.35, passa2: 28.75, luz: 29.0, passa3: 29.1 },
  s16: { entra: 29.55, texto: 29.95, fio: 30.3, curva: 30.7, brilho: 31.1 },
  s17: { entra: 31.35, t12: 31.5, novo: 31.85, gancho: 32.2, chega: 32.6 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: a ponta do palito a 30% entre os incisivos, a gengiva amassada com halo coral, o gancho cheio", "s01.avanca": "o palito avança até 55% e a gengiva amassa mais, a borda ficando branca", "s01.halo": "o halo coral pulsa uma vez e as fibras brilham na ponta", "s01.farpa": "a ponta raspa e solta uma farpinha que gira em câmera lenta", "s01.saliva": "gotas de saliva azul-céu escorrem no dente e o bokeh do prato desloca em paralaxe",
  "s02.entra": "a mesa de maquete entra (mola 0,8) com o prato vazio", "s02.t1": "T1 começa: guindaste e órbita descendo para o pote de palitos", "s02.texto": "texto DEPOIS DO ALMOÇO", "s02.levanta": "um palito de madeira sobe do pote raspando a borda", "s02.fiapo": "um fiapo de comida no prato balança", "s02.fimT1": "T1 termina: macro da ponta fina do palito de madeira",
  "s03.entra": "a ponta do palito entra (mola 0,8), fibras visíveis", "s03.t2": "T2 começa: dolly macro do cabo até a ponta", "s03.texto": "texto PONTA DURA", "s03.fibras": "as fibras brilham em sequência ao longo da haste", "s03.farpa": "uma farpinha se desprende da ponta e gira", "s03.fimT2": "T2 termina: a ponta fina e rígida em foco",
  "s04.entra": "os dois dentes e a gengiva entram (mola 0,8)", "s04.t3": "T3 começa: órbita em volta do ponto de contato", "s04.toca": "a ponta toca a gengiva e ela amassa, branca-rosada", "s04.texto": "texto ARRANHA A GENGIVA", "s04.riscos": "a ponta desliza e deixa três riscos coral", "s04.pulsa": "a gengiva pulsa vermelha em volta dos riscos", "s04.fimT3": "T3 termina: os riscos em foco",
  "s05.entra": "a superfície da gengiva entra (mola 0,8)", "s05.t4": "T4 começa: dolly-in até a fenda", "s05.abrem": "os riscos se abrem em fendas e o brilho coral acende", "s05.texto": "texto MICROFERIDA", "s05.gota": "a fenda abre mais 20% e uma gotinha escorre", "s05.fimT4": "T4 termina: a boca da fenda enorme em quadro",
  "s06.entra": "o corredor entra (mola 0,8), a abertura brilhando", "s06.t5": "T5 começa: a câmera segue pelo corredor", "s06.primeiras": "as primeiras bactérias entram pela abertura", "s06.texto": "texto BACTÉRIAS ENTRAM", "s06.enxame": "o enxame entra e uma bactéria se divide em duas", "s06.espalham": "as bactérias se espalham pelas paredes e pulsam",
  "s07.entra": "os dentes e a gengiva entram (mola 0,8), ainda rosa", "s07.t6": "T6 começa: recuo em guindaste", "s07.texto": "texto GENGIVA INCHA", "s07.incha": "a gengiva incha 20% e vira vermelho-inflamado (rampa de 10 quadros)", "s07.pulso": "pulso lento da gengiva inchada", "s07.halo": "um halo coral pulsa em volta do inchaço",
  "s08.entra": "o palito entra de lado (mola 0,8) tocando a gengiva", "s08.t7": "T7 começa: órbita em volta da lasca", "s08.estala": "a ponta estala e a lasca se solta girando", "s08.texto": "texto LASCA PRESA", "s08.crava": "a lasca se crava na gengiva e ela ondula", "s08.halo": "o halo coral pulsa em volta da lasca", "s08.fimT7": "T7 termina: a lasca em foco; o palito sai deslizando",
  "s09.entra": "o dente, a gengiva e o calendário entram (mola 0,8)", "s09.t8": "T8 começa: travelling lateral", "s09.texto": "texto COM O TEMPO", "s09.folha1": "a 1ª folha vira e a gengiva recua um degrau", "s09.folha2": "a 2ª folha vira e a gengiva recua mais", "s09.folha3": "a 3ª folha vira e a gengiva recua o 3º degrau",
  "s10.punch": "ZOOM-PUNCH único 1,10 → 1,00 em 12 quadros; o dente com a gengiva recuada", "s10.t9": "T9 começa: dolly vertical da coroa para a raiz", "s10.texto": "texto RAIZ SEM ESMALTE", "s10.esmalte": "a etiqueta ESMALTE surge sobre a coroa", "s10.raiz": "a etiqueta RAIZ surge e a raiz pulsa", "s10.fimT9": "T9 termina: a raiz em foco",
  "s11.entra": "a raiz entra (mola 0,8) com o cubo de gelo acima", "s11.encosta": "o cubo de gelo desce e encosta na raiz", "s11.texto": "texto SENSÍVEL", "s11.anel1": "o 1º anel coral se expande e o dente treme", "s11.anel2": "o 2º anel coral e o cubo sobe",
  "s12.entra": "os dois dentes entram (mola 0,8), o vão pequeno", "s12.t10": "T10 começa: push-in para o vão", "s12.texto": "texto O ESPAÇO AUMENTA", "s12.cresce": "o vão cresce 30% (mola 0,5) e a gengiva desce", "s12.degrau": "a gengiva desce mais um degrau e o vão alarga", "s12.fimT10": "T10 termina: o vão como caverna",
  "s13.entra": "o vão grande entra (mola 0,8), vazio", "s13.texto": "texto CABE MAIS COMIDA", "s13.milho": "o grão de milho cai e se encaixa", "s13.carne": "a fibra de carne desliza e fica presa", "s13.folha": "a folhinha entra e enche o vão", "s13.pulsa": "o vão cheio pulsa em coral",
  "s14.entra": "a mesa entra (mola 0,8), o Palito com o palito na mão", "s14.texto": "texto PALITA MAIS", "s14.boca": "o Palito leva o palito de madeira à boca", "s14.seta": "a seta circular de vidro coral cresce de escala 0", "s14.pilha": "um palito usado cai na pilha do pote", "s14.gira": "a câmera chega perto e a seta gira um quarto de volta",
  "s15.entra": "os dois dentes entram (mola 0,8)", "s15.t11": "T11 começa: push-in para o vão", "s15.texto": "texto O BURACO CRESCE", "s15.passa1": "1ª passada: a gengiva recua e o vão cresce 25%", "s15.passa2": "2ª passada: o vão cresce mais 25%", "s15.luz": "a luz cai suave em 10 quadros", "s15.passa3": "3ª passada: o vão fica grande e escuro",
  "s16.entra": "os dentes entram (mola 0,8) e a luz sobe em 10 quadros", "s16.texto": "texto FIO DENTAL", "s16.fio": "o fio dental menta entra deslizando", "s16.curva": "o fio curva em C e a comida sai do vão", "s16.brilho": "o brilho menta percorre o dente e a gengiva volta ao rosa",
  "s17.entra": "os dentes limpos entram (mola 0,8) e o fio sai deslizando", "s17.t12": "T12 começa: recuo e reenquadramento", "s17.novo": "um palito novo entra de cima pela borda", "s17.gancho": "o texto-gancho cheio e a ponta se aproxima", "s17.chega": "a ponta chega a 30% entre os incisivos (fase do quadro 0)",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[palito] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[palito] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|cresce|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["PALITO ESTRAGA", "A GENGIVA?"];
export const PLANOS_PALITO = [2, 14];
/** planos com o Palito de longe: a legenda desce para y 1380–1490 (centro 1435); nos macros fica em y 1150–1350 (centro 1250) */
export const yLegenda = (f: number) => (PLANOS_PALITO.includes(planoEm(f)) ? 1435 : 1250);

// ---------- trilha: marcos da música (scripts/som_palito.py) ----------
export const PAYOFF = TS(16); // 29,50 s: o fio dental (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { s03: TS(3), s05: TS(5), s07: TS(7), s09: TS(9), s12: TS(12), s14: TS(14), abafa: 28.95, s16: PAYOFF, s17: TS(17) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4, 0.38, 0.36];
const PKW = [-28.6, -29.2, -28.3, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.3, -29.0, -28.8, -29.1];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
const clique = (t: number, nota: string, pk = -31, ini?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur: 0.14, ini });
const vidro = (t: number, nota: string, pk = -30, ini?: number, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.7, ini, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.7, vel, ini });
/** batimento único: recorte baixo, cada um com volume e início diferentes (nunca um batimento fixo) */
const coracao = (t: number, nota: string, pk: number, ini: number): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: pk + 7.5, ini, nota: `${nota} (abafado, passa-baixa 400 Hz, recorte a partir de ${ini.toFixed(3)} s)`, dur: 0.45, pb: 400, forte: true });
/** recorte curto de whoosh (0,3–0,6 s; o whoosh-tunnel só 0,8 s), bem baixo */
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
/** recorte de madeira (wood-hard-hit, 0,15–0,3 s), bem baixo, cada um com início e velocidade diferentes; 1 quadro depois do impacto */
const madeira = (t: number, nota: string, dur: number, ini: number, vel: number, pk: number): Sfx => ({ t: t + F1, som: "wood-hard-hit", pk: Math.min(-28.5, pk), nota: `${nota} (recorte de ${dur.toFixed(2)} s a partir de ${ini.toFixed(3)} s, ${vel.toFixed(2)}×)`, dur, ini, vel, forte: true });
const agua = (t: number, som: string, nota: string, dur = 0.25, pk = -30, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  madeira(0.05 - F1, "S01: a ponta encostando (0,05 s)", 0.15, 0.045, 1.0, -30.5), coracao(b.s01.halo, "S01: o halo coral", -31.5, 0.02), clique(b.s01.farpa, "S01: a farpinha soltando (camera-click, baixo)", -31.8),
  // S02 — a mesa, o Palito, T1
  brilho(b.s02.entra, "S02: a mesa entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.42, -32.5), vidro(b.s02.texto, "S02: texto DEPOIS DO ALMOÇO (baixo)", -30.5, 0.05),
  madeira(b.s02.levanta, "S02: o palito encostando no copo", 0.2, 0.11, 1.12, -31.2),
  // S03 — a ponta dura (T2)
  brilho(b.s03.entra, "S03: a ponta entra (baixo)", -32.4, 1.03, 0.08), sopro(b.s03.t2, "whoosh-swoosh", "S03: início de T2 (baixo)", 0.4, -33, 0.06), vidro(b.s03.texto, "S03: texto PONTA DURA (baixo)", -30.5, 0.2), madeira(b.s03.farpa, "S03: a farpinha soltando (outro recorte)", 0.16, 0.017, 1.21, -32),
  // S04 — arranha (T3)
  brilho(b.s04.entra, "S04: os dentes entram (baixo)", -32.5, 0.95, 0.06), sopro(b.s04.t3, "whoosh-air", "S04: início de T3 (whoosh-air curto, baixo)", 0.34, -33, 0.08), madeira(b.s04.toca, "S04: o contato da ponta", 0.22, 0.06, 0.93, -30.2), vidro(b.s04.texto, "S04: texto ARRANHA A GENGIVA (baixo)", -30.5, 0.35), clique(b.s04.riscos, "S04: os riscos aparecendo (camera-click, baixo)", -31.4, 0.004),
  // S05 — a feridinha (T4)
  brilho(b.s05.entra, "S05: a superfície entra (baixo)", -32, 1.02, 0.09), sopro(b.s05.t4, "whoosh-tunnel", "S05: início de T4 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.04), coracao(b.s05.abrem, "S05: o brilho coral acendendo", -30.8, 0.045), vidro(b.s05.texto, "S05: texto MICROFERIDA (baixo)", -30.5, 0.55), agua(b.s05.gota, "water-drop-cave", "S05: a gotinha (water-drop-cave, recorte curtíssimo)", 0.22, -31, 0.0),
  // S06 — as bactérias (T5)
  brilho(b.s06.entra, "S06: o corredor (baixo)", -32.2, 0.99, 0.12), sopro(b.s06.t5, "whoosh-swoosh", "S06: início de T5 (baixo)", 0.4, -33.2, 0.07), agua(b.s06.primeiras, "water-bubble", "S06: as primeiras bactérias (water-bubble, curtíssimo)", 0.22, -31, 0.02), vidro(b.s06.texto, "S06: texto BACTÉRIAS ENTRAM (baixo)", -30.5, 0.9), agua(b.s06.enxame, "liquid-bubble", "S06: a divisão (liquid-bubble, recorte de 0,25 s)", 0.25, -30.8, 0.1),
  // S07 — a gengiva incha (T6)
  brilho(b.s07.entra, "S07: os dentes entram (baixo)", -32.5, 1.03, 0.15), sopro(b.s07.t6, "whoosh-air", "S07: início de T6 (whoosh-air curto, baixo)", 0.36, -33, 0.15), vidro(b.s07.texto, "S07: texto GENGIVA INCHA (baixo)", -30.5, 0.62), coracao(b.s07.incha, "S07: o inchaço", -31.2, 0.03),
  // S08 — a lasca presa (T7)
  brilho(b.s08.entra, "S08: o palito entra (baixo)", -31.5, 0.94), sopro(b.s08.t7, "whoosh-swoosh", "S08: início de T7 (baixo)", 0.38, -33.5, 0.05), madeira(b.s08.estala, "S08: o estalo da ponta", 0.28, 0.105, 0.96, -29.4), vidro(b.s08.texto, "S08: texto LASCA PRESA (baixo)", -30.5, 0.28), clique(b.s08.crava, "S08: a lasca cravando (camera-click, baixo)", -31.2, 0.008),
  // S09 — com o tempo (T8)
  brilho(b.s09.entra, "S09: o dente e o calendário entram (baixo)", -32, 0.98, 0.2), sopro(b.s09.t8, "whoosh-windy", "S09: início de T8 (baixo e curto)", 0.4, -33.5, 0.05), vidro(b.s09.texto, "S09: texto COM O TEMPO (baixo)", -30.5, 0.8), clique(b.s09.folha1, "S09: a 1ª folha do calendário (camera-click, baixo)", -31.6), clique(b.s09.folha2, "S09: a 2ª folha (camera-click, outro recorte)", -32.0, 0.012),
  // S10 — a raiz sem esmalte (T9)
  brilho(b.s10.punch + 0.05, "S10: o dente entra (baixo)", -32.4, 1.01, 0.07), sopro(b.s10.t9, "whoosh-swoosh", "S10: início de T9 (baixo)", 0.38, -33.4, 0.1), vidro(b.s10.texto, "S10: texto RAIZ SEM ESMALTE (baixo)", -30.5, 0.15), brilho(b.s10.esmalte, "S10: a etiqueta ESMALTE (baixo)", -31.8, 1.05, 0.18), clique(b.s10.raiz, "S10: a etiqueta RAIZ (camera-click, baixo)", -31.4, 0.006),
  // S11 — sensível
  brilho(b.s11.entra, "S11: a raiz entra (baixo)", -32.2, 1.0, 0.1), vidro(b.s11.encosta, "S11: o gelo encostando na raiz (baixo)", -30.2, 0.02, true), vidro(b.s11.texto, "S11: texto SENSÍVEL (outro recorte, baixo)", -30.8, 0.95), coracao(b.s11.anel1, "S11: o 1º anel de alerta", -30.4, 0.06),
  // S12 — o espaço aumenta (T10)
  brilho(b.s12.entra, "S12: os dentes entram (baixo)", -32.5, 0.99, 0.22), sopro(b.s12.t10, "whoosh-tunnel", "S12: início de T10 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.1), vidro(b.s12.texto, "S12: texto O ESPAÇO AUMENTA (baixo)", -30.5, 0.42), coracao(b.s12.cresce, "S12: o vão crescendo", -31.8, 0.015), clique(b.s12.degrau, "S12: o 2º degrau (camera-click, baixo)", -31.9, 0.01),
  // S13 — cabe mais comida
  brilho(b.s13.entra, "S13: o vão entra (baixo)", -32.3, 1.04, 0.05), vidro(b.s13.texto, "S13: texto CABE MAIS COMIDA (baixo)", -30.5, 0.68), madeira(b.s13.milho, "S13: o milho encaixando", 0.15, 0.135, 1.18, -32.2), clique(b.s13.carne, "S13: a fibra de carne (camera-click, baixo)", -31.5, 0.003), agua(b.s13.folha, "water-bubble", "S13: a folhinha (water-bubble, outro recorte)", 0.2, -31.5, 0.08, 0.92),
  // S14 — palita mais
  brilho(b.s14.entra, "S14: a mesa entra (baixo)", -32, 0.96, 0.13), vidro(b.s14.texto, "S14: texto PALITA MAIS (baixo)", -30.5, 0.3), madeira(b.s14.boca, "S14: o palito indo à boca", 0.25, 0.03, 1.06, -31), brilho(b.s14.seta, "S14: a seta circular (baixo)", -31.6, 1.07, 0.21), madeira(b.s14.pilha, "S14: o palito caindo na pilha (outro recorte)", 0.18, 0.2, 1.25, -31.8),
  // S15 — o buraco cresce (T11)
  brilho(b.s15.entra, "S15: os dentes entram (baixo)", -32.6, 1.02, 0.11), sopro(b.s15.t11, "whoosh-tunnel", "S15: início de T11 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.02), vidro(b.s15.texto, "S15: texto O BURACO CRESCE (baixo)", -30.5, 0.5), madeira(b.s15.passa1, "S15: a 1ª passada", 0.24, 0.075, 0.88, -30.6), coracao(b.s15.passa2, "S15: o vão crescendo (volume e início diferentes)", -30.0, 0.075),
  // S16 — PAYOFF: o fio dental (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF + F1, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o alívio do fio dental (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  brilho(b.s16.entra, "S16: os dentes entram (baixo, sob o payoff)", -33.5, 1.0, 0.16), vidro(b.s16.texto, "S16: texto FIO DENTAL (baixo)", -31, 0.75), sopro(b.s16.fio, "whoosh-air", "S16: o fio entrando (whoosh-air curto, baixo)", 0.32, -33, 0.2), agua(b.s16.curva, "water-bubble", "S16: a comida saindo (water-bubble, recorte curtíssimo)", 0.22, -31.2, 0.15, 1.08),
  // S17 — o loop
  brilho(b.s17.entra, "S17: os dentes limpos entram (baixo)", -32.5, 0.99, 0.24), sopro(b.s17.t12, "whoosh-tunnel", "S17: início de T12 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.06), madeira(b.s17.chega, "S17: a ponta encostando", 0.2, 0.09, 1.03, -31.5),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[palito] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|wood|drop/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[palito] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[palito] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF - F1) > 1e-6) throw new Error("[palito] shimmer-whoosh só em 29,50 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[palito] SFX passa do fim: ${s.nota}`);
});
{
  const md = SFX.filter((s) => s.som === "wood-hard-hit"); if (md.length !== 10) throw new Error("[palito] são 10 recortes de madeira");
  if (md.reduce((a, s) => a + s.dur!, 0) > 2.5) throw new Error("[palito] soma dos recortes de madeira > 2,5 s");
  if (new Set(md.map((s) => s.ini)).size !== md.length || new Set(md.map((s) => s.vel)).size !== md.length) throw new Error("[palito] cada madeira com início e velocidade diferentes");
  md.forEach((s, i) => { if (s.dur! < 0.15 || s.dur! > 0.3) throw new Error("[palito] madeira fora de 0,15–0,3 s"); if (i && s.t < md[i - 1].t + md[i - 1].dur!) throw new Error("[palito] duas madeiras ao mesmo tempo"); });
  const cor = SFX.filter((s) => s.som === "heartbeat-single"); if (cor.length !== 6) throw new Error("[palito] são 6 heartbeat-single");
  if (new Set(cor.map((s) => s.ini)).size !== 6 || new Set(cor.map((s) => s.pk)).size !== 6) throw new Error("[palito] batimentos com início e volume diferentes");
}
