// Tempos do Short "paralisia do sono" ("Por que você acorda sem conseguir se mexer?"), a 60 fps: 11 planos, 10 cortes
// duros nos quadros pedidos, 10 transições de câmera 3D contínuas (T1–T10, sem corte) e as batidas DENTRO dos planos, com
// os tempos do pedido (que saem do public/paralisia/voice.json). SEM CTA. O último quadro (1559) É o quadro 0 (YouTube).
import vozJson from "../../../public/paralisia/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1560; // 26,000 s (1560 = 2³·3·5·13; períodos dos efeitos: 10, 15, 20, 24, 30, 40, 52, 60, 78, 120, 156)
const TEXTOS = [
  "Você acorda e não consegue se mexer.",
  "O cérebro acordou, mas o corpo continua desligado.",
  "Toda noite, quando você sonha, o cérebro trava seus músculos.",
  "Pra você não sair socando dentro do sonho.",
  "Aqui, você acorda antes de o travamento soltar.",
  "Você respira normal, e muita gente sente uma presença.",
  "Assusta, mas é inofensiva: cerca de 8 em 100 já tiveram.",
  "Se repete: durma de lado, no mesmo horário, e fale com um médico.",
  "E é por isso que, de vez em quando,",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 83) throw new Error("[paralisia] a fala tem 83 palavras");

// ---------- os 10 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [132, 309, 409, 506, 631, 793, 975, 1181, 1303, 1421];
export const NP = CORTES.length + 1; // 11 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[paralisia] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 10) throw new Error("[paralisia] são 10 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 203, b: 303, plano: 2, nome: "guindaste descendo do cérebro aceso até a alavanca e o corpo apagado" },
  T2: { a: 351, b: 409, plano: 3, nome: "órbita de 35° ao redor da cama até o balão de sonho (termina no corte 409)" },
  T3: { a: 450, b: 506, plano: 4, nome: "guindaste descendo seguindo as linhas de luz do cérebro até os músculos (termina no corte 506)" },
  T4: { a: 566, b: 631, plano: 5, nome: "dolly lateral da cabeceira até o pé da cama (termina no corte 631)" },
  T5: { a: 703, b: 793, plano: 6, nome: "travelling lateral ao longo das duas trilhas da linha do tempo (termina no corte 793)" },
  T6: { a: 867, b: 975, plano: 7, nome: "órbita de 40° da cabeceira até a porta, revelando a silhueta lilás (termina no corte 975)" },
  T7: { a: 1034, b: 1175, plano: 8, nome: "guindaste subindo e dolly lento mostrando a grade de cem bonequinhos" },
  T8: { a: 1230, b: 1303, plano: 9, nome: "dolly lento da cama até os dois relógios fantasmas (termina no corte 1303)" },
  T9: { a: 1350, b: 1421, plano: 10, nome: "órbita de 40° em volta da mesa do consultório (termina no corte 1421)" },
  T10: { a: 1465, b: 1559, plano: 11, nome: "push-in até o close do Palito de olhos arregalados (chega no quadro 1559, o último, = enquadramento do quadro 0; o pedido diz 1560, que é o quadro 0 do loop)" },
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
  s01: { acao: 0.05, braco: 0.45, suor: 0.85, engrossa: 1.25, olhos: 1.65, juntas: 2.05 },
  s02: { entra: 2.25, acende: 2.59, linhas: 2.99, t1: 3.38, texto: 3.77, alavanca: 4.17, texto2: 4.56, respira: 4.95 },
  s03: { entra: 5.2, balao: 5.52, t2: 5.85, corre: 6.17, texto: 6.5 },
  s04: { entra: 6.87, linhas: 7.18, t3: 7.5, cad1: 7.81, cads: 8.04, texto: 8.3 },
  s05: { entra: 8.48, soco: 8.77, fantasma: 9.11, t4: 9.44, abajur: 9.73, texto: 10.06, imovel: 10.35 },
  s06: { entra: 10.57, relogio: 10.92, olho: 11.32, t5: 11.72, vao: 12.12, texto: 12.52, fechados: 12.92 },
  s07: { entra: 13.27, ar: 13.65, texto: 14.02, t6: 14.45, forma: 14.88, texto2: 15.3, inclina: 15.73, olhos: 16.11 },
  s08: { entra: 16.3, ondas: 16.77, t7: 17.24, escudo: 17.71, texto: 18.18, pulsam: 18.65, inteira: 19.17 },
  s09: { entra: 19.74, texto: 20.1, t8: 20.5, relogios: 20.91, traco: 21.26, texto2: 21.57 },
  s10: { entra: 21.77, folha: 1312 / 60, esteto: 22.11, t9: 22.5, push: 1352 / 60, prancheta: 22.9, visto: 23.24, selo: 1395 / 60, texto: 23.53 },
  s11: { entra: 23.72, abre: 24.07, t10: 24.41, texto: 24.75, travas: 25.14, silhueta: 25.48, gancho: 25.83 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: olhos arregalados, travas coral pulsando, texto-gancho cheio", "s01.braco": "a trava do braço direito pulsa e a mão tenta mexer: nada", "s01.suor": "o suor escorre pela testa", "s01.engrossa": "a silhueta lilás no canto engrossa de leve", "s01.olhos": "os olhos se movem para o canto", "s01.juntas": "as travas coral pulsam juntas",
  "s02.entra": "o plano entra (mola 0,8)", "s02.acende": "o cérebro acende em menta", "s02.linhas": "o cérebro pulsa e dispara linhas que somem no caminho", "s02.t1": "T1 começa: a câmera desce", "s02.texto": "texto CÉREBRO LIGADO (menta)", "s02.alavanca": "a alavanca vira para baixo e a luzinha coral pisca", "s02.texto2": "texto troca para CORPO DESLIGADO", "s02.respira": "o corpo apagado respira com uma luz suave",
  "s03.entra": "o Palito dormindo entra deslizando (mola 0,8)", "s03.balao": "o balão de sonho cresce acima da cabeça", "s03.t2": "T2 começa: a câmera orbita a cama", "s03.corre": "o Palito do sonho corre pelas nuvens", "s03.texto": "texto QUANDO VOCÊ SONHA (manteiga)",
  "s04.entra": "o corte do corpo entra (mola 0,8)", "s04.linhas": "as linhas menta saem do cérebro", "s04.t3": "T3 começa: a câmera desce seguindo as linhas", "s04.cad1": "o primeiro cadeado fecha no braço", "s04.cads": "os outros três cadeados fecham, um depois do outro", "s04.texto": "texto O CÉREBRO TRAVA OS MÚSCULOS (coral)",
  "s05.entra": "a cama entra deslizando (mola 0,8)", "s05.soco": "o Palito do sonho começa a socar o ar", "s05.fantasma": "o fantasma tracejado acompanha o soco", "s05.t4": "T4 começa: a câmera desliza ao longo da cama", "s05.abajur": "o punho fantasma encosta no abajur: o abajur tracejado balança", "s05.texto": "texto PRA NÃO SOCAR O SONHO (menta)", "s05.imovel": "o corpo de verdade imóvel, o abajur de pé",
  "s06.entra": "as trilhas entram deslizando (mola 0,8) com o zoom-punch único", "s06.relogio": "o relógio fantasma começa a correr", "s06.olho": "o olho da trilha de cima acende em menta", "s06.t5": "T5 começa: a câmera desliza ao longo das trilhas", "s06.vao": "o vão coral acende entre o olho e os cadeados", "s06.texto": "texto OLHOS ABREM, MÚSCULOS TRAVADOS (coral)", "s06.fechados": "os cadeados de baixo seguem fechados (pulso coral)",
  "s07.entra": "o Palito deitado entra (mola 0,8)", "s07.ar": "o peito sobe e as setas de ar menta entram", "s07.texto": "texto RESPIRA NORMAL (menta) e o peito desce", "s07.t6": "T6 começa: a câmera orbita para a porta", "s07.forma": "a silhueta lilás começa a se formar na porta", "s07.texto2": "texto troca para SENTE UMA PRESENÇA", "s07.inclina": "a silhueta se inclina na direção da cama", "s07.olhos": "os olhos do Palito acompanham, o corpo imóvel",
  "s08.entra": "a grade entra deslizando (mola 0,8)", "s08.ondas": "os bonequinhos acendem em ondas, até oito", "s08.t7": "T7 começa: a câmera sobe", "s08.escudo": "o escudo menta pulsa sobre a grade", "s08.texto": "texto CERCA DE 8 EM 100 (manteiga)", "s08.pulsam": "os oito acesos pulsam juntos", "s08.inteira": "a câmera mostra a grade inteira",
  "s09.entra": "o Palito dormindo de lado entra (mola 0,8)", "s09.texto": "texto DE LADO (menta)", "s09.t8": "T8 começa: a câmera sobe para os relógios", "s09.relogios": "os dois relógios aparecem com os ponteiros iguais", "s09.traco": "o traço menta liga os dois", "s09.texto2": "texto troca para NO MESMO HORÁRIO",
  "s10.entra": "a mesa entra deslizando (mola 0,8)", "s10.esteto": "o estetoscópio de vidro entra e pousa", "s10.t9": "T9 começa: a câmera orbita a mesa", "s10.prancheta": "a prancheta se acende", "s10.visto": "o visto menta se desenha na prancheta", "s10.texto": "texto SE REPETE: MÉDICO (menta)", "s10.folha": "a folha de exame grande entra rápido pela direita (~25% da tela) e sai pela esquerda", "s10.push": "push-in de câmera +15% em 10 quadros até a prancheta", "s10.selo": "o selo menta grande com o visto aparece com pop de escala",
  "s11.entra": "o quarto e o Palito deitado entram (mola 0,8)", "s11.abre": "o Palito abre os olhos", "s11.t10": "T10 começa: a câmera avança em direção ao rosto", "s11.texto": "texto E É POR ISSO QUE... (manteiga)", "s11.travas": "as travas coral acendem em volta do corpo", "s11.silhueta": "a silhueta lilás aparece no canto", "s11.gancho": "o texto-gancho surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[paralisia] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[paralisia] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["ACORDOU E", "NÃO MEXE?"];
/** closes de rosto (S01, S11 fim): legenda em y 1500–1600 (centro 1550); Palito inteiro (S03, S05, S07, S09, S11 começo):
 *  y 1380–1490 (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T10.a;
const COM_PALITO = [3, 5, 7, 9];
/** a legenda da S11 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 11) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  return COM_PALITO.includes(p) ? 1435 : 1250;
};

// ---------- trilha: marcos da música (scripts/som_paralisia.py) ----------
export const PAYOFF = TS(6); // 10,517 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d2: TS(3), abafa: 9.92, payoff: PAYOFF, calma: PAYOFF + 2.0, e: TS(8), loop: TS(11) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38, 0.36, 0.42];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.7, -29.1];
const INIW = [undefined, 0.03, 0.06, undefined, 0.03, 0.4, 0.05, 0.12, 0.02, 0.04];
const VELW = [1.0, 1.0, 1.04, 0.97, 1.0, 1.02, 0.95, 1.03, 0.98, 1.01];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: INIW[i], vel: VELW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
/** vidro e brilho: recortes curtos, pico ≤ −28,5 dBFS (como whooshes e cliques) */
const RE = (pk: number) => Math.min(-28.5, pk + 2);
const vidro = (t: number, nota: string, pk = -30.5, ini?: number, dur = 0.6, vel?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur, ini, vel });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -32.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa D já tocando
  { t: 0, som: "heartbeat-single", pk: -33.5, dur: 0.35, ini: 0.0, pb: 2400, forte: true, nota: "S01: quadro 0 (heartbeat-single, uma batida só, bem baixo)" },
  vidro(b.s01.braco, "S01: a trava do braço pulsa (glass-hit, recorte de 0,15 s, bem baixo)", -33.0, 0.0, 0.15),
  brilho(b.s01.engrossa, "S01: a silhueta engrossando (shimmer-touch muito baixo)", -34.0, 0.92, 0.04),
  // S02 — cérebro ligado, corpo desligado (T1)
  brilho(b.s02.entra, "S02: entrada (shimmer-touch muito baixo)", -34.0, 0.97, 0.06),
  brilho(b.s02.acende, "S02: o cérebro acende (shimmer-touch baixo)", -32.4, 1.05, 0.12),
  vidro(b.s02.texto, "S02: texto CÉREBRO LIGADO (glass-hit baixo)", -30.5, 0.05),
  vidro(b.s02.alavanca, "S02: a alavanca vira (glass-hit, recorte de 0,2 s, baixo)", -32.0, 0.3, 0.2, 0.94),
  vidro(b.s02.texto2, "S02: troca para CORPO DESLIGADO (glass-hit baixo, outro recorte)", -31.0, 0.55, 0.5, 1.03),
  // S03 — o sonho (T2)
  brilho(b.s03.entra, "S03: o Palito dormindo entra (shimmer-touch baixo)", -32.8, 1.02, 0.1),
  { t: b.s03.balao + F1, som: "liquid-bubble", pk: -31.6, dur: 0.3, ini: 0.08, vel: 1.04, agua: true, nota: "S03: o balão crescendo (liquid-bubble, recorte de 0,3 s, bem baixo)" },
  vidro(b.s03.texto, "S03: texto QUANDO VOCÊ SONHA (glass-hit baixo)", -30.5, 0.18, 0.5, 1.04),
  // S04 — os cadeados (T3)
  brilho(b.s04.entra, "S04: entrada (shimmer-touch muito baixo)", -34.2, 0.95, 0.18),
  vidro(b.s04.cad1, "S04: o 1º cadeado (glass-hit, recorte de 0,15 s, bem baixo)", -32.6, 0.0, 0.15, 1.0),
  vidro(b.s04.cads, "S04: o 2º cadeado (glass-hit, recorte de 0,15 s, bem baixo)", -33.2, 0.02, 0.15, 1.08),
  vidro(b.s04.cads + 0.11, "S04: o 3º cadeado (glass-hit, recorte de 0,15 s, bem baixo)", -33.0, 0.0, 0.15, 0.93),
  vidro(b.s04.cads + 0.19, "S04: o 4º cadeado (glass-hit, recorte de 0,15 s, bem baixo)", -33.4, 0.01, 0.15, 1.12),
  vidro(b.s04.texto, "S04: texto O CÉREBRO TRAVA OS MÚSCULOS (glass-hit baixo)", -30.5, 0.62, 0.5, 0.98),
  // S05 — o fantasma que socaria (T4)
  brilho(b.s05.entra, "S05: a cama entra (shimmer-touch baixo)", -32.5, 1.01, 0.08),
  sopro(b.s05.soco, "whoosh-arrow", "S05: o 1º soco do sonho (whoosh-arrow, recorte de 0,3 s, bem baixo)", 0.3, -33.5, 0.02, 1.08),
  vidro(b.s05.abajur, "S05: o abajur tracejado (glass-hit, recorte de 0,15 s, bem baixo)", -33.0, 0.28, 0.15, 1.06),
  vidro(b.s05.texto, "S05: texto PRA NÃO SOCAR O SONHO (glass-hit baixo)", -30.5, 0.42, 0.5, 0.97),
  // S06 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música e a linha do tempo (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  brilho(b.s06.olho, "S06: o olho acende (shimmer-touch baixo)", -32.4, 1.0, 0.12),
  vidro(b.s06.vao, "S06: o vão coral (glass-hit, recorte de 0,2 s, baixo)", -32.6, 0.12, 0.2, 0.96),
  vidro(b.s06.texto, "S06: texto OLHOS ABREM, MÚSCULOS TRAVADOS (glass-hit baixo)", -30.5, 0.8),
  // S07 — respira normal e a presença (T6)
  brilho(b.s07.entra, "S07: entrada (shimmer-touch muito baixo)", -34.0, 1.04, 0.15),
  vidro(b.s07.texto, "S07: texto RESPIRA NORMAL (glass-hit baixo)", -30.5, 0.35, 0.5, 1.02),
  { t: b.s07.forma + F1, som: "rumble-bass", pk: -33.0, dur: 0.3, ini: 0.0, pb: 800, forte: true, nota: "S07: a silhueta se formando (rumble-bass, só os primeiros 0,3 s, bem baixo)" },
  vidro(b.s07.texto2, "S07: troca para SENTE UMA PRESENÇA (glass-hit baixo, outro recorte)", -31.0, 0.22, 0.5, 0.95),
  { t: b.s07.inclina + F1, som: "heartbeat-single", pk: -32.0, dur: 0.35, ini: 0.02, vel: 0.92, nota: "S07: a silhueta inclinando (heartbeat-single, recorte baixo, outro início, mais lento)" },
  // S08 — 8 em 100 (T7)
  brilho(b.s08.entra, "S08: a grade entra (shimmer-touch baixo)", -32.8, 0.98, 0.04),
  vidro(b.s08.ondas, "S08: 1º acendimento (glass-hit, recorte de 0,12 s, bem baixo)", -33.0, 0.0, 0.12, 1.1),
  vidro(b.s08.ondas + 0.13, "S08: 2º acendimento (glass-hit, recorte de 0,12 s, bem baixo)", -33.4, 0.03, 0.12, 0.96),
  vidro(b.s08.ondas + 0.31, "S08: 3º acendimento (glass-hit, recorte de 0,12 s, bem baixo)", -33.6, 0.01, 0.12, 1.18),
  brilho(b.s08.escudo, "S08: o escudo menta (shimmer-touch baixo)", -32.3, 1.0, 0.2),
  vidro(b.s08.texto, "S08: texto CERCA DE 8 EM 100 (glass-hit baixo)", -30.5, 0.68, 0.5, 1.01),
  // S09 — de lado, no mesmo horário (T8)
  brilho(b.s09.entra, "S09: o Palito entra (shimmer-touch baixo)", -32.6, 0.94, 0.12),
  vidro(b.s09.texto, "S09: texto DE LADO (glass-hit baixo)", -30.5, 0.9, 0.5, 1.03),
  vidro(b.s09.relogios, "S09: o 1º relógio (glass-hit, recorte de 0,2 s, baixo)", -32.4, 0.16, 0.2, 0.97),
  brilho(b.s09.traco, "S09: o traço menta (shimmer-touch baixo)", -32.6, 1.07, 0.3),
  // S10 — o médico (T9)
  vidro(b.s10.esteto, "S10: o estetoscópio pousando (glass-hit, recorte de 0,2 s, baixo)", -32.0, 0.4, 0.2, 0.9),
  brilho(b.s10.visto, "S10: o visto menta (shimmer-touch baixo)", -32.4, 1.03, 0.08),
  vidro(b.s10.texto, "S10: texto SE REPETE: MÉDICO (glass-hit baixo)", -30.5, 0.72, 0.5, 1.0),
  // S11 — volta ao quadro 0 (T10, loop)
  brilho(b.s11.entra, "S11: o quarto entra (shimmer-touch baixo)", -32.5, 1.01, 0.18), sopro(b.s11.t10, "whoosh-transition", "S11: início de T10 (whoosh-transition baixo e curto)", 0.34, -33.5, 0.2, 1.05),
  vidro(b.s11.texto, "S11: texto E É POR ISSO QUE... (glass-hit baixo)", -30.5, 0.9, 0.5, 1.03),
  vidro(b.s11.travas, "S11: as travas acendem (glass-hit, recorte de 0,2 s, baixo)", -32.6, 0.24, 0.2, 0.92),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[paralisia] ambiência proibida: ${s.som}`);
  if (s.som === "camera-click") throw new Error("[paralisia] camera-click não é usado neste vídeo");
  if (s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[paralisia] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[paralisia] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[paralisia] shimmer-whoosh só em 10,52 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[paralisia] SFX passa do fim: ${s.nota}`);
});
SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[paralisia] recorte de água fora de 0,2–0,4 s: ${s.nota}`); });
