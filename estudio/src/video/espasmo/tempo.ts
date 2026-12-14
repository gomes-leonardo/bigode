// Tempos do Short "espasmo antes de dormir" ("Por que você leva um tranco quando está quase dormindo?"), a 60 fps:
// 12 planos, 11 cortes duros nos quadros pedidos, 10 transições de câmera 3D contínuas (T1–T10, sem corte) e as batidas
// DENTRO dos planos, com os tempos do pedido (que saem do public/espasmo/voice.json). SEM CTA. O último quadro (1649) É o
// quadro 0 (versão YouTube).
import vozJson from "../../../public/espasmo/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1650; // 27,500 s (1650 = 2·3·5²·11; períodos dos efeitos: 10, 15, 22, 25, 30, 33, 50, 55, 66, 75)
const TEXTOS = [
  "Seu cérebro acha que você está caindo.",
  "É aquele tranco que te acorda quase dormindo.",
  "Quando você pega no sono, os músculos relaxam de repente.",
  "Uma parte do cérebro pode confundir esse relaxamento com uma queda.",
  "Aí ela dispara um sinal que desce pela coluna até os músculos.",
  "Braço e perna contraem juntos, num tranco só.",
  "Até sete em cada dez pessoas já sentiram isso.",
  "E café, estresse e noite mal dormida deixam o tranco mais frequente.",
  "Da próxima vez que acontecer, lembra:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));

// ---------- os 11 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [132, 279, 468, 570, 684, 780, 900, 1071, 1257, 1368, 1512];
export const NP = CORTES.length + 1; // 12 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[espasmo] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 11) throw new Error("[espasmo] são 11 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 150, b: 270, plano: 2, nome: "órbita de 54° (+17° de elevação) em volta da cama — 60° pedidos, reduzidos para o giro ficar ≤ 90 °/s com a curva pedida — de lado para cima-de-três-quartos, com o Palito dando o tranco" },
  T2: { a: 297, b: 459, plano: 3, nome: "guindaste descendo do cérebro de vidro, pelo pescoço e ombro, até os músculos do braço" },
  T3: { a: 486, b: 564, plano: 4, nome: "órbita de 36° em volta do cérebro (40° pedidos, reduzidos para ≤ 90 °/s) até ficar de frente para o tronco encefálico aceso" },
  T4: { a: 588, b: 678, plano: 5, nome: "push-in lento até o holograma do Palito caindo" },
  T5: { a: 798, b: 894, plano: 7, nome: "travelling vertical descendo junto com o sinal pela coluna até os nervos" },
  T6: { a: 918, b: 1065, plano: 8, nome: "recuo do macro do músculo contraindo até o Palito inteiro na cama" },
  T7: { a: 1089, b: 1251, plano: 9, nome: "órbita de 50° em volta do prédio de dez janelas, de frente para três quartos, subindo de leve" },
  T8: { a: 1275, b: 1362, plano: 10, nome: "órbita de 45° em volta do criado-mudo, da xícara ao celular" },
  T9: { a: 1386, b: 1506, plano: 11, nome: "guindaste subindo e girando sobre a cama, com o Palito sempre inteiro" },
  T10: { a: 1530, b: 1649, plano: 12, nome: "a câmera desce e avança até o close do Palito caindo (chega no quadro 1649, o último, = enquadramento do quadro 0)" },
} as const;
export type IdTrans = keyof typeof TRANS;
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 12; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** ease in-out das transições: cubic-bezier(0.45, 0, 0.15, 1) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
export const kTrans = (k: IdTrans, f: number) => bezTrans(Math.min(1, Math.max(0, (f - TRANS[k].a) / (TRANS[k].b - TRANS[k].a))));
/** cubic-bezier(0.16, 1, 0.3, 1) das batidas */
export const bezBat = (x: number) => bez(0.16, 1, 0.3, 1, x);

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { acao: 0.0, bracos: 0.4, ponto: 0.8, cama: 1.2, particulas: 1.6, tufo: 2.0 },
  s02: { entra: 2.25, t1: 2.5, texto: 2.9, tranco: 3.3, travesseiro: 3.7, texto2: 4.1 },
  s03: { entra: 4.7, t2: 4.95, texto: 5.35, ondas: 5.75, ombro: 6.15, relaxa: 6.55, texto2: 6.95, perna: 7.35 },
  s04: { entra: 7.85, t3: 8.1, escurece: 8.5, texto: 8.9, pulsa: 9.3 },
  s05: { entra: 9.55, t4: 9.8, holo: 10.2, texto: 10.6, alerta: 11.0 },
  s06: { entra: 11.45, texto: 11.85, dispara: 12.25, faiscas: 12.65 },
  s07: { entra: 13.05, t5: 13.3, texto: 13.7, divide: 14.1, nervos: 14.5 },
  s08: { punch: 15.0, entra: 15.05, t6: 15.3, texto: 15.7, tranco: 16.1, volta: 16.5, texto2: 16.9, senta: 17.3 },
  s09: { entra: 17.9, t7: 18.15, texto: 18.55, j2: 18.95, j4: 19.35, j7: 19.75, texto2: 20.15, calmas: 20.55 },
  s10: { entra: 21.0, t8: 21.25, texto: 21.65, texto2: 22.05, notif: 22.45 },
  s11: { entra: 22.85, t9: 23.1, texto: 23.5, tranco1: 23.9, texto2: 24.3, tranco3: 24.7 },
  s12: { entra: 25.25, t10: 25.5, texto: 25.9, vazio: 26.3, cai: 26.7, gancho: 27.1 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: o Palito caindo de costas no vazio, olhos arregalados, texto-gancho cheio", "s01.bracos": "os braços se abrem mais, procurando onde se segurar", "s01.ponto": "o ponto coral na base do cérebro de vidro pisca forte", "s01.cama": "a cama e o travesseiro se afastam mais para cima", "s01.particulas": "partículas de luz sobem rápido passando pela câmera", "s01.tufo": "o tufo balança e o Palito encolhe as pernas",
  "s02.entra": "o quarto entra (mola 0,8), o Palito deitado", "s02.t1": "T1 começa: órbita em volta da cama", "s02.texto": "texto AQUELE TRANCO (coral)", "s02.tranco": "o tranco: braço e perna disparam e a cama balança", "s02.travesseiro": "o travesseiro pula e volta; o Palito abre os olhos assustado", "s02.texto2": "texto QUASE DORMINDO e os olhos pesam de novo",
  "s03.entra": "o corpo de vidro entra (mola 0,8), o cérebro em cima", "s03.t2": "T2 começa: guindaste descendo do cérebro", "s03.texto": "texto PEGA NO SONO (manteiga) e as ondas do sono passam pelo cérebro", "s03.ondas": "as ondas ficam mais largas e mais lentas", "s03.ombro": "a câmera chega ao ombro e os músculos coral aparecem tensos", "s03.relaxa": "os músculos relaxam de repente: fibras longas e azul-lavanda", "s03.texto2": "texto MÚSCULOS RELAXAM e o braço afunda no colchão", "s03.perna": "a perna relaxa também e afunda",
  "s04.entra": "o cérebro de vidro entra (mola 0,8)", "s04.t3": "T3 começa: órbita em volta do cérebro", "s04.escurece": "o resto do cérebro escurece de sono (rampa de 10 quadros)", "s04.texto": "texto UMA PARTE DO CÉREBRO (manteiga) e o tronco encefálico acende em coral", "s04.pulsa": "o tronco encefálico pulsa uma vez, vigiando",
  "s05.entra": "a tela de vidro entra (mola 0,8) dentro do tronco encefálico", "s05.t4": "T4 começa: push-in até o holograma", "s05.holo": "o braço afundando vira o holograma do Palito caindo da cama", "s05.texto": "texto CONFUNDE COM QUEDA (coral)", "s05.alerta": "a seta para baixo e o triângulo de alerta coral acendem",
  "s06.entra": "o macro do tronco encefálico entra (mola 0,8)", "s06.texto": "texto DISPARA UM SINAL (manteiga)", "s06.dispara": "o tronco encefálico se contrai e dispara a bola de luz amarela", "s06.faiscas": "faíscas finas saltam e o sinal entra na coluna",
  "s07.entra": "o corpo de vidro de lado entra (mola 0,8)", "s07.t5": "T5 começa: travelling descendo com o sinal", "s07.texto": "texto DESCE PELA COLUNA (manteiga) e as vértebras acendem uma a uma", "s07.divide": "o sinal se divide em dois raios no ombro e no quadril", "s07.nervos": "os raios correm pelos nervos até o braço e a perna; a música cai à metade",
  "s08.punch": "ZOOM-PUNCH único 1,10 → 1,00 em 12 quadros", "s08.entra": "o músculo de vidro entra (mola 0,8) e a luz sobe em 10 quadros: tudo volta junto", "s08.t6": "T6 começa: recuo do macro do músculo", "s08.texto": "texto BRAÇO E PERNA (coral) e as fibras se contraem juntas", "s08.tranco": "o corpo inteiro dá o tranco e levanta do colchão", "s08.volta": "o colchão afunda e volta; o corpo de vidro volta a ser o desenho do Palito", "s08.texto2": "texto NUM TRANCO SÓ e o Palito abre os olhos", "s08.senta": "o Palito senta assustado e olha em volta",
  "s09.entra": "o prédio entra (mola 0,8), as dez janelas acesas", "s09.t7": "T7 começa: órbita em volta do prédio", "s09.texto": "texto 7 EM CADA 10 (manteiga)", "s09.j2": "as duas primeiras janelas dão o tranco e piscam em coral", "s09.j4": "mais duas janelas dão o tranco", "s09.j7": "mais três janelas dão o tranco: sete no total", "s09.texto2": "texto JÁ SENTIRAM ISSO e as sete janelas ficam marcadas", "s09.calmas": "as três que não pularam ficam paradas, só respirando",
  "s10.entra": "o criado-mudo entra (mola 0,8)", "s10.t8": "T8 começa: órbita em volta do criado-mudo", "s10.texto": "texto CAFÉ (manteiga) e o vapor sobe da xícara", "s10.texto2": "texto ESTRESSE e o celular acende", "s10.notif": "as notificações coral empilham na tela do celular",
  "s11.entra": "o quarto de cima entra (mola 0,8), o Palito revirando", "s11.t9": "T9 começa: guindaste subindo e girando", "s11.texto": "texto NOITE MAL DORMIDA (coral) e o relógio fantasma gira rápido", "s11.tranco1": "o Palito dá um tranco e uma onda coral sai do corpo", "s11.texto2": "texto MAIS TRANCOS e outro tranco, mais perto do anterior", "s11.tranco3": "mais um tranco, ainda mais perto, e o relógio acelera",
  "s12.entra": "o Palito deitado entra (mola 0,8), olhos fechando", "s12.t10": "T10 começa: a câmera desce e avança até o rosto", "s12.texto": "texto LEMBRA: (menta)", "s12.vazio": "a cama se afasta para cima e o quarto vira o vazio azul-noite", "s12.cai": "o Palito começa a cair de costas e abre os olhos arregalados", "s12.gancho": "o texto-gancho surge cheio e as partículas sobem: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[espasmo] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[espasmo] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.filter((b) => b.id !== "s08.punch").map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["POR QUE VOCÊ DÁ", "ESSE TRANCO?"];
/** planos com o Palito inteiro (S02, S08 fim, S11): legenda em y 1380–1490 (centro 1435); closes (S01, S12): y 1500–1600
 *  (centro 1550); nos outros planos y 1150–1350 (centro 1250) */
export const yLegenda = (f: number) => { const p = planoEm(f); if (p === 1 || p === 12) return 1550; if (p === 2 || p === 11 || p === 8) return 1435; return 1250; };

// ---------- trilha: marcos da música (scripts/som_espasmo.py) ----------
export const PAYOFF = TS(8); // 15,00 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), a1: TS(6), abafa: 14.4, payoff: PAYOFF, d2: TS(9), e: TS(12), loop: 26.7 };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38, 0.36, 0.42, 0.34];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.6, -29.1, -29.5];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : i % 3 === 2 ? 0.06 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
/** clique: recorte de 0,1–0,25 s, bem baixo, 1 quadro depois do impacto */
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.14, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30.5, ini?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.6, ini });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -32.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const coracao = (t: number, som: string, nota: string, pk: number, ini: number, dur: number): Sfx => ({ t: t + F1, som, pk: pk + 7.5, ini, dur, pb: 500, forte: true, nota: `${nota} (abafado, passa-baixa 500 Hz, recorte de ${dur.toFixed(2)} s a partir de ${ini.toFixed(3)} s)` });
const agua = (t: number, som: string, nota: string, dur = 0.25, pk = -30.5, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const riser = (t: number, nota: string, dur: number, pk: number, ini = 0): Sfx => ({ t, som: "riser-short", pk, dur, ini, nota });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  sopro(b.s01.bracos, "whoosh-windy", "S01: os braços se abrindo (whoosh-windy, recorte de 0,4 s, baixo)", 0.4, -32.2, 0.35, 1.0), coracao(b.s01.ponto, "heartbeat-single", "S01: o ponto coral piscando (muito baixo)", -34.0, 0.02, 0.45), riser(b.s01.particulas, "S01: as partículas subindo (riser-short, só os primeiros 0,4 s, bem baixo)", 0.4, -31.5),
  // S02 — o tranco na cama (T1)
  brilho(b.s02.entra, "S02: o quarto entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-air", "S02: início de T1 (whoosh-air baixo e curto)", 0.36, -33, 0.05), vidro(b.s02.texto, "S02: texto AQUELE TRANCO (baixo)", -30.5, 0.05),
  coracao(b.s02.tranco, "impact-heartbeat", "S02: o tranco (impact-heartbeat, só os primeiros 0,25 s)", -31.5, 0.0, 0.25), clique(b.s02.travesseiro, "S02: o travesseiro pulando (camera-click baixo e curto)", -31.6, 0.004, 0.12, 1.12), vidro(b.s02.texto2, "S02: troca para QUASE DORMINDO (glass-hit, outro recorte)", -31.2, 0.35),
  // S03 — pega no sono, os músculos relaxam (T2)
  brilho(b.s03.entra, "S03: o corpo de vidro entra (baixo)", -32.4, 1.03, 0.08), sopro(b.s03.t2, "whoosh-swoosh", "S03: início de T2 (whoosh-swoosh baixo)", 0.42, -33), vidro(b.s03.texto, "S03: texto PEGA NO SONO (baixo)", -30.5, 0.2),
  brilho(b.s03.ombro, "S03: os músculos aparecendo (shimmer-touch, outro recorte)", -32.6, 1.08, 0.18), agua(b.s03.relaxa, "water-drop-cave", "S03: as fibras relaxando (water-drop-cave, recorte de 0,25 s, bem baixo)", 0.25, -32.0, 0.0), vidro(b.s03.texto2, "S03: troca para MÚSCULOS RELAXAM (glass-hit, outro recorte)", -31.3, 0.5),
  // S04 — uma parte do cérebro (T3)
  brilho(b.s04.entra, "S04: o cérebro entra (baixo)", -32.5, 0.95, 0.06), sopro(b.s04.t3, "whoosh-air", "S04: início de T3 (whoosh-air baixo e curto)", 0.34, -33.2, 0.1), vidro(b.s04.texto, "S04: texto UMA PARTE DO CÉREBRO (baixo)", -30.5, 0.62), coracao(b.s04.pulsa, "heartbeat-single", "S04: o pulso do tronco encefálico (baixo)", -32.0, 0.06, 0.45),
  // S05 — confunde com queda (T4)
  brilho(b.s05.entra, "S05: a tela de vidro entra (baixo)", -32.2, 1.02, 0.12), sopro(b.s05.t4, "whoosh-transition", "S05: início de T4 (whoosh-transition baixo e curto)", 0.38, -33.4, 0.06), sopro(b.s05.holo, "whoosh-windy", "S05: o holograma caindo (whoosh-windy, recorte de 0,3 s, bem baixo)", 0.3, -33.6, 0.9, 1.06),
  vidro(b.s05.texto, "S05: texto CONFUNDE COM QUEDA (baixo)", -30.5, 0.9), clique(b.s05.alerta, "S05: o alerta acendendo (camera-click baixo e curto)", -31.2, 0.009, 0.15, 0.92),
  // S06 — dispara um sinal
  brilho(b.s06.entra, "S06: o macro do tronco encefálico entra (baixo)", -32.3, 0.98, 0.15), vidro(b.s06.texto, "S06: texto DISPARA UM SINAL (baixo)", -30.5, 0.28), riser(b.s06.dispara + F1, "S06: o sinal disparando (riser-short, só os primeiros 0,35 s, baixo)", 0.35, -31.0, 0.05),
  clique(b.s06.faiscas, "S06: as faíscas (camera-click baixo e curto)", -31.5, 0.0, 0.13, 1.04),
  // S07 — desce pela coluna (T5)
  brilho(b.s07.entra, "S07: o corpo de vidro de lado entra (baixo)", -32.2, 1.06, 0.1), sopro(b.s07.t5, "whoosh-arrow", "S07: início de T5 (whoosh-arrow baixo e curto)", 0.36, -33.5, 0.14), vidro(b.s07.texto, "S07: texto DESCE PELA COLUNA (baixo)", -30.5, 0.28),
  clique(b.s07.divide, "S07: o sinal se dividindo (camera-click baixo e curto)", -31.0, 0.011, 0.18, 0.88),
  // S08 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da luz e da música (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  sopro(b.s08.t6, "whoosh-air", "S08: início de T6 (whoosh-air baixo e curto)", 0.32, -33.4, 0.18), vidro(b.s08.texto, "S08: texto BRAÇO E PERNA (baixo)", -31, 0.8), coracao(b.s08.tranco, "impact-heartbeat", "S08: o tranco do corpo (impact-heartbeat, só os primeiros 0,3 s)", -30.5, 0.0, 0.3),
  clique(b.s08.volta, "S08: o colchão voltando (camera-click baixo e curto)", -31.4, 0.02, 0.16, 0.95), vidro(b.s08.texto2, "S08: troca para NUM TRANCO SÓ (glass-hit, outro recorte)", -31.4, 0.12),
  // S09 — sete em cada dez (T7)
  brilho(b.s09.entra, "S09: o prédio entra (baixo)", -32, 0.98, 0.2), sopro(b.s09.t7, "whoosh-swoosh", "S09: início de T7 (whoosh-swoosh baixo)", 0.4, -33.5, 0.12), vidro(b.s09.texto, "S09: texto 7 EM CADA 10 (baixo)", -30.5, 0.42),
  clique(b.s09.j2, "S09: as duas primeiras janelas (camera-click baixo e curto)", -31.8, 0.006, 0.12, 1.1), clique(b.s09.j4, "S09: mais duas janelas (camera-click, outro recorte e velocidade)", -31.3, 0.015, 0.1, 0.9), coracao(b.s09.j7, "heartbeat-single", "S09: as três últimas janelas (baixo)", -32.5, 0.1, 0.4),
  vidro(b.s09.texto2, "S09: troca para JÁ SENTIRAM ISSO (glass-hit, outro recorte)", -31.3, 0.68),
  // S10 — café e estresse (T8)
  brilho(b.s10.entra, "S10: o criado-mudo entra (baixo)", -32.5, 0.99, 0.22), sopro(b.s10.t8, "whoosh-air", "S10: início de T8 (whoosh-air baixo e curto)", 0.3, -33.2, 0.04), agua(b.s10.texto, "liquid-bubble", "S10: o vapor/café (liquid-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32, 0.05),
  vidro(b.s10.texto2, "S10: texto ESTRESSE (baixo)", -30.5, 0.15), clique(b.s10.notif, "S10: as notificações (camera-click baixo e curto)", -31.0, 0.03, 0.22, 1.18),
  // S11 — noite mal dormida (T9)
  brilho(b.s11.entra, "S11: o quarto de cima entra (baixo)", -32.3, 1.04, 0.05), sopro(b.s11.t9, "whoosh-swoosh", "S11: início de T9 (whoosh-swoosh baixo)", 0.4, -33.6, 0.2), vidro(b.s11.texto, "S11: texto NOITE MAL DORMIDA (baixo)", -30.5, 0.3),
  coracao(b.s11.tranco1, "impact-heartbeat", "S11: o primeiro tranco (impact-heartbeat, só os primeiros 0,2 s, bem baixo)", -33.0, 0.0, 0.2), vidro(b.s11.texto2, "S11: troca para MAIS TRANCOS (glass-hit, outro recorte)", -31.2, 0.55), coracao(b.s11.tranco3, "heartbeat-single", "S11: o tranco seguinte (baixo)", -32.8, 0.04, 0.4),
  // S12 — lembra: (T10, loop)
  brilho(b.s12.entra, "S12: o Palito deitado entra (baixo)", -32.5, 0.99, 0.24), sopro(b.s12.t10, "whoosh-transition", "S12: início de T10 (whoosh-transition baixo e curto)", 0.36, -33.5, 0.12), vidro(b.s12.texto, "S12: texto LEMBRA: (baixo)", -30.5, 0.8),
  sopro(b.s12.cai, "whoosh-windy", "S12: a queda começando (whoosh-windy, recorte de 0,4 s, baixo)", 0.4, -32.8, 0.6, 0.94),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[espasmo] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drop|riser/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[espasmo] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[espasmo] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[espasmo] shimmer-whoosh só em 15,00 s");
  if (s.som === "whoosh-windy" && !s.nota.startsWith("corte") && (s.dur! < 0.3 - 1e-9 || s.dur! > 0.4 + 1e-9)) throw new Error("[espasmo] whoosh-windy só em recortes de 0,3–0,4 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[espasmo] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.25) throw new Error("[espasmo] clique fora de 0,1–0,25 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[espasmo] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[espasmo] cliques com início/velocidade repetidos");
}
