// Tempos do Short "banho quente" ("Seu banho quente está estragando sua pele?"), a 60 fps: 17 planos, 16 cortes duros
// nos quadros pedidos, 7 transições de câmera 3D contínuas (T1–T7, sem corte) e as batidas DENTRO dos planos, com os
// tempos do pedido (que saem do public/banhoquente/voice.json). SEM CTA. O último quadro (2609) emenda no quadro 0.
import vozJson from "../../../public/banhoquente/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 2610; // 43,500 s (múltiplo de 30, 45 e 90: os efeitos periódicos fecham o ciclo no fim)
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s na voz) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 16 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [102, 300, 404, 605, 807, 966, 1122, 1272, 1462, 1643, 1824, 1926, 2123, 2268, 2412, 2508];
export const NP = CORTES.length + 1; // 17 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..17) do plano no quadro f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 18 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 90) throw new Error(`[banho] cortes ${CORTES[i - 1]} e ${c} a menos de 1,5 s`); });

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 180, b: 264, plano: 2, nome: "órbita de 100° em volta do chuveiro + recuo de 4 m: do close do chuveiro ao box inteiro com o Palito longe" },
  T2: { a: 384, b: 404, plano: 3, nome: "mergulho dentro de uma gota na pele (match cut para S04)" },
  T3: { a: 1302, b: 1404, plano: 9, nome: "órbita de 180° por fora do box, de costas para a frente do Palito, sem aproximar" },
  T4: { a: 1716, b: 1812, plano: 11, nome: "guindaste para cima + órbita de 60°: do box ao calendário de parede" },
  T5: { a: 2016, b: 2106, plano: 13, nome: "dolly pelo vapor até o espelho que embaça" },
  T6: { a: 2316, b: 2394, plano: 15, nome: "dolly lateral do antebraço até o pote de hidratante" },
  T7: { a: 2577, b: 2610, plano: 17, nome: "push-in através do espelho até o rosto do quadro 0 (loop)" },
} as const;
/** cubic-bezier(0.45, 0, 0.15, 1) das transições de câmera (ease in-out, sem tranco) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
/** progresso 0→1 da transição no quadro f */
export const kTrans = (k: keyof typeof TRANS, f: number) => { const T = TRANS[k]; return bezTrans(Math.min(1, Math.max(0, (f - T.a) / (T.b - T.a)))); };
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 8; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { gota: 0.4, vermelha: 0.8, riscos: 1.25 },
  s02: { registro: 1.78, engrossa: 2.15, texto: 2.55, t1: 3.0, palito: 3.6, texto2: 4.05, fimT1: 4.4, duvida: 4.7 },
  s03: { gotas: 5.05, esquenta: 5.45, texto: 5.8, interr: 6.1, mergulho: 6.4 },
  s04: { abre: 6.8, brilho: 7.2, texto: 7.65, seta: 8.1, cadeado: 8.65, texto2: 9.15, gota: 9.6 },
  s05: { chuva: 10.15, buracos: 10.55, texto: 11.0, encolhe: 11.45, escorrem: 11.9, renda: 12.35, texto2: 12.8, anel: 13.2 },
  s06: { falhas: 13.5, sobem: 13.9, texto: 14.3, fila: 14.75, perde: 15.2, setas: 15.65 },
  s07: { fosco: 16.15, rachaduras: 16.55, texto: 16.8, repuxa: 17.2, texto2: 17.6, mao: 18.0, texto3: 18.2 },
  s08: { manchas: 18.75, juntam: 19.2, texto: 19.5, bordas: 19.95, flocos: 20.25, texto2: 20.55, mais: 20.95 },
  s09: { manchas: 21.3, t3: 21.75, texto: 22.15, bracos: 22.65, frente: 23.1, texto2: 23.45, onda: 23.85 },
  s10: { entram: 24.45, halo: 24.9, texto: 25.3, tampa: 25.8, shh: 26.25, cadeado: 26.7 },
  s11: { volta: 27.45, bracos: 27.9, texto: 28.3, t4: 28.6, visto: 29.0, joinha: 29.5, calendario: 30.05 },
  s12: { entra: 30.45, dia1: 30.85, texto: 31.2, dia2: 31.55, gotinha: 31.9 },
  s13: { folhas: 32.15, texto: 32.6, relogio: 33.05, t5: 33.6, texto2: 34.1, embaca: 34.6, branco: 35.05 },
  s14: { entra: 35.45, agulha: 35.85, texto: 36.25, claro: 36.7, timer: 37.1, texto2: 37.5 },
  s15: { sai: 37.85, texto: 38.3, t6: 38.6, tampa: 39.1, dedo: 39.55, saudavel: 39.95 },
  s16: { aparece: 40.25, creme: 40.65, selo: 41.1, texto: 41.5 },
  s17: { gotas: 41.85, limpa: 42.2, reflexo: 42.6, t7: 42.95, abre: 43.1, gancho: 43.3, converge: 43.45 },
} as const;
const NOMES: Record<string, string> = {
  "s01.gota": "uma gota azul-céu escorre da testa pela bochecha", "s01.vermelha": "a bochecha fica mais vermelha e os olhos apertam", "s01.riscos": "3 riscos de coceira coral estalam acima do antebraço",
  "s02.registro": "o registro gira para o vermelho: mostrador e anel coral acendem", "s02.engrossa": "o jato engrossa e o vapor sobe mais forte", "s02.texto": "texto QUASE PELANDO", "s02.t1": "T1 começa: órbita e recuo, o vapor passa na lente",
  "s02.palito": "o Palito pequeno entra em quadro lá longe", "s02.texto2": "texto PARECE ÓTIMO", "s02.fimT1": "T1 termina: o box inteiro", "s02.duvida": "o Palito abre um olho e franze a testa",
  "s03.gotas": "as primeiras gotas quentes batem e escorrem", "s03.esquenta": "a pele esquenta: de creme para rosa", "s03.texto": "texto ESTRAGA SUA PELE?", "s03.interr": "a interrogação gigante cai", "s03.mergulho": "a câmera mergulha dentro de uma gota",
  "s04.abre": "a gota se abre e o corte da pele aparece", "s04.brilho": "o brilho corre pela capinha de óleo", "s04.texto": "texto CAPINHA DE ÓLEO", "s04.seta": "uma seta ocre aponta e a capinha pulsa", "s04.cadeado": "as esferinhas se juntam: cadeado menta",
  "s04.texto2": "texto SEGURA A ÁGUA", "s04.gota": "uma gota quente cai e a capinha treme",
  "s05.chuva": "chuva quente: 10 gotas batem no tapete de óleo", "s05.buracos": "buracos se abrem e bolinhas de óleo rolam", "s05.texto": "texto ÁGUA MUITO QUENTE", "s05.encolhe": "os buracos se juntam: o tapete encolhe",
  "s05.escorrem": "bolinhas de óleo escorrem em fila", "s05.renda": "o tapete vira renda e o vapor sobe dos buracos", "s05.texto2": "texto TIRA O ÓLEO", "s05.anel": "anel coral em volta do tapete",
  "s06.falhas": "3 falhas se abrem na capinha fina", "s06.sobem": "as esferinhas começam a subir", "s06.texto": "texto SEM A CAPINHA", "s06.fila": "fila de esferinhas escapando pelas 3 falhas", "s06.perde": "o bloco de pele perde altura e fica fosco", "s06.setas": "setas coral para cima",
  "s07.fosco": "o brilho da pele some", "s07.rachaduras": "rachaduras coral crescem", "s07.texto": "texto SECA", "s07.repuxa": "a pele repuxa: as rachaduras se afastam", "s07.texto2": "texto REPUXANDO", "s07.mao": "a mão entra e coça: riscos coral", "s07.texto3": "texto COÇANDO",
  "s08.manchas": "manchas coral surgem em 3 pontos", "s08.juntam": "as manchas viram uma placa vermelha", "s08.texto": "texto VERMELHA", "s08.bordas": "as bordas da placa levantam", "s08.flocos": "flocos de pele soltam e caem", "s08.texto2": "texto DESCAMA", "s08.mais": "mais flocos caem; a câmera acompanha um",
  "s09.manchas": "manchas coral nas costas", "s09.t3": "T3 começa: órbita por fora do box", "s09.texto": "texto PELE SENSÍVEL", "s09.bracos": "manchas nos braços", "s09.frente": "de frente, coçando o braço", "s09.texto2": "texto PIORA", "s09.onda": "uma onda coral percorre o corpo",
  "s10.entram": "os dois mostradores entram deslizando", "s10.halo": "o halo muda de coral para manteiga", "s10.texto": "texto O CALOR NÃO AGE SOZINHO", "s10.tampa": "a tampa pisca e a interrogação pulsa", "s10.shh": "a mão sobe: shh", "s10.cadeado": "o cadeado coral fecha a tampa",
  "s11.volta": "TUDO VOLTA: a luz sobe, anéis de vapor", "s11.bracos": "o Palito abre os braços e solta o ar", "s11.texto": "texto BOA NOTÍCIA", "s11.t4": "T4 começa: guindaste e órbita", "s11.visto": "o visto menta gigante cai atrás do box", "s11.joinha": "joinha de longe", "s11.calendario": "o calendário entra em foco",
  "s12.entra": "o calendário entra com mola", "s12.dia1": "1º dia: gota quente + visto menta", "s12.texto": "texto DE VEZ EM QUANDO", "s12.dia2": "2º dia, bem longe: gota + visto", "s12.gotinha": "uma gotinha cai e some",
  "s13.folhas": "o calendário folheia 7 folhas", "s13.texto": "texto BEM QUENTE", "s13.relogio": "o relógio entra e o ponteiro gira: texto DEMORADO", "s13.t5": "T5 começa: dolly pelo vapor", "s13.texto2": "texto TODO DIA", "s13.embaca": "o espelho embaça; gotas escorrem", "s13.branco": "T5 termina: espelho branco",
  "s14.entra": "o mostrador em close, agulha no vermelho", "s14.agulha": "a agulha desce até o morno", "s14.texto": "texto ÁGUA MORNA", "s14.claro": "o vapor some e o jato fica claro", "s14.timer": "o anel menta do timer fecha 1/3", "s14.texto2": "texto BANHO CURTO",
  "s15.sai": "o antebraço sai do chuveiro com gotas", "s15.texto": "texto HIDRATANTE", "s15.t6": "T6 começa: dolly até o pote", "s15.tampa": "a tampa do pote abre", "s15.dedo": "o dedo passa o creme: risco manteiga", "s15.saudavel": "a pele vira creme saudável",
  "s16.aparece": "o corte da pele com gotas na superfície", "s16.creme": "o creme cai como lâmina dourada e sela", "s16.selo": "visto menta + cadeado menta", "s16.texto": "texto PELE ÚMIDA",
  "s17.gotas": "o espelho branco: gotas escorrem", "s17.limpa": "a mão limpa um círculo no vapor", "s17.reflexo": "no círculo aparece o Palito", "s17.t7": "T7 começa: push-in para o reflexo", "s17.abre": "o Palito abre os olhos: E1 se forma",
  "s17.gancho": "o texto-gancho entra", "s17.converge": "a pose converge na do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[banho] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[banho] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|cai|sobe/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO = "Seu banho quente está estragando sua pele?";
/** no close de rosto (S01 e o fim da S17) a legenda desce para baixo da boca */
export const yLegenda = (f: number) => { const n = planoEm(f); return n === 1 || (n === 17 && f >= TRANS.T7.a) ? 1440 : 1250; };

// ---------- trilha: marcos da música (scripts/som_banhoquente.py) ----------
export const HIT = TS(11); // 27,383 s: TUDO VOLTA JUNTO
export const TRILHA = { s02: TS(2), s03: TS(3), s05: TS(5), s06: TS(6), s07: TS(7), s08: TS(8), s10: TS(10), hit: HIT, s13: TS(13), s14: TS(14), loop: TS(17) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
// `pk` = pico alvo (dBFS) do recorte. Whoosh, clique e recortes de água ≤ −28; o sopro do payoff ≤ −18. `forte` = a
// música baixa 3 dB (rampa de 10 quadros) um instante antes. `agua` = recorte de água (0,3–0,9 s, fade 0,05 s, nunca
// dois ao mesmo tempo, soma ≤ 9 s).
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; pico?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const RE = (pk: number) => Math.min(-23, pk + 6.5);
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-tunnel"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.38, 0.32, 0.5, 0.42, 0.4, 0.36, 0.8];
const PKW = [-29, -30, -28.5, -29.5, -30, -29, -28.5, -30, -29, -29.5, -30, -29, -28.5, -30, -29, -31];
/** um whoosh baixo e curto começando 6 quadros (0,10 s) antes de cada um dos 16 cortes (o nome vem da cena que ENTRA) */
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur: 0.14 });
const vidro = (t: number, nota: string, pk = -30, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.4, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.45, vel });
const coracao = (t: number, nota: string, pk = -29): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), nota: `${nota} (abafado, passa-baixa 400 Hz)`, dur: 0.45, pb: 400 });
const subida = (a: number, b: number, nota: string, pk = -31): Sfx => ({ t: a, som: "riser-short", pk: RE(pk), nota, dur: b - a });
const passo = (t: number, nota: string, pk = -30): Sfx => ({ t: t + F1, som: "footstep-grass", pk: RE(pk), nota, dur: 0.3 });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur });
const agua = (t: number, som: string, dur: number, nota: string, pk = -29, forte = false, ini?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, agua: true, forte, ini });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando + o jorro começando NO quadro 0
  agua(-F1, "shower-water", 0.9, "S01: o jorro (recorte de 0,9 s, baixo, começa no quadro 0)", -29.5, false, 0.6), brilho(b.s01.gota, "S01: a gota (baixo)", -32), clique(b.s01.riscos, "S01: riscos de coceira (baixo)", -31.5),
  // S02
  agua(b.s02.registro, "shower-short", 0.34, "S02: o registro abre a água (começo do shower-short)", -29, true), clique(b.s02.registro + 0.07, "S02: o mostrador gira (baixo)", -32),
  agua(b.s02.engrossa, "shower-water", 0.7, "S02: o jato engrossa (recorte de 0,7 s)", -29, false, 1.8), vidro(b.s02.texto, "S02: texto QUASE PELANDO (baixo)"),
  sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.4, -32.5), brilho(b.s02.palito, "S02: o Palito longe (baixo)", -32, 1.06), brilho(b.s02.texto2, "S02: texto PARECE ÓTIMO (baixo)", -32.5, 0.94),
  // S03
  agua(b.s03.gotas, "water-splash", 0.38, "S03: as primeiras gotas batem (recorte)", -29.5), brilho(b.s03.esquenta, "S03: a pele esquenta (baixo)", -32), vidro(b.s03.texto, "S03: texto ESTRAGA SUA PELE? (baixo)", -30.5),
  clique(b.s03.interr + 0.18, "S03: a interrogação pousa (baixo)", -30.5), sopro(b.s03.mergulho, "whoosh-air", "S03: o mergulho na gota (curto, baixo)", 0.3, -32),
  // S04
  sopro(6.74, "whoosh-transition", "S04: match cut (baixo)", 0.3, -33), brilho(b.s04.brilho, "S04: o brilho corre (baixo)", -31.5), vidro(b.s04.texto, "S04: texto CAPINHA DE ÓLEO (baixo)", -30.5),
  clique(b.s04.cadeado, "S04: o cadeado menta (baixo)", -30.5), agua(b.s04.cadeado + 0.12, "water-bubble", 0.3, "S04: as esferinhas (baixo)", -30.5), vidro(b.s04.texto2, "S04: texto SEGURA A ÁGUA (baixo)", -31.5),
  agua(b.s04.gota, "bathroom-drip", 0.4, "S04: a gota quente cai (1 pingo)", -29.5),
  // S05 — o óleo some: A acelera por degraus
  agua(b.s05.chuva, "water-splash", 0.36, "S05: a chuva quente bate (recorte)", -29), agua(b.s05.buracos, "shower-water", 0.6, "S05: buracos no óleo (recorte de 0,6 s)", -30, true, 3.0), vidro(b.s05.texto, "S05: texto ÁGUA MUITO QUENTE (baixo)", -30.5),
  agua(b.s05.encolhe, "liquid-bubble", 0.4, "S05: bolinhas de óleo (baixo)", -30.5), subida(b.s05.escorrem, 13.3, "S05: riser baixo de 11,9 a 13,3 s", -32), vidro(b.s05.texto2, "S05: texto TIRA O ÓLEO (baixo)", -31), clique(b.s05.anel, "S05: o anel coral (baixo)", -30),
  // S06
  agua(b.s06.sobem, "water-bubble", 0.3, "S06: as esferinhas sobem (1)", -30.5), vidro(b.s06.texto, "S06: texto SEM A CAPINHA (baixo)", -30.5), agua(b.s06.fila, "water-bubble", 0.3, "S06: fila escapando (2)", -31, false, 0.05),
  brilho(b.s06.perde, "S06: a pele perde altura (baixo)", -32, 0.92), clique(b.s06.setas, "S06: setas coral (baixo)", -31),
  // S07
  brilho(b.s07.fosco, "S07: o brilho some (baixo)", -32.5, 0.9), clique(b.s07.rachaduras, "S07: rachaduras (baixo)", -31.5), vidro(b.s07.texto, "S07: texto SECA (baixo)", -30.5),
  vidro(b.s07.texto2, "S07: texto REPUXANDO (baixo)", -31.5), passo(b.s07.mao, "S07: a mão entra (baixo)", -31), vidro(b.s07.texto3, "S07: texto COÇANDO (baixo)", -30),
  // S08
  brilho(b.s08.manchas, "S08: as manchas surgem (baixo)", -32, 0.94), vidro(b.s08.texto, "S08: texto VERMELHA (baixo)", -30.5), clique(b.s08.flocos, "S08: flocos (1)", -31), vidro(b.s08.texto2, "S08: texto DESCAMA (baixo)", -31.5), clique(b.s08.mais, "S08: flocos (2)", -30),
  // S09
  agua(b.s09.manchas, "shower-water", 0.6, "S09: o jato quente (recorte de 0,6 s, baixo)", -31, false, 2.4), sopro(b.s09.t3, "whoosh-swoosh", "S09: início de T3 (baixo)", 0.4, -32.5), vidro(b.s09.texto, "S09: texto PELE SENSÍVEL (baixo)", -30.5),
  coracao(b.s09.bracos, "S09: as manchas nos braços", -29), clique(b.s09.frente, "S09: a coceira (baixo)", -31), vidro(b.s09.texto2, "S09: texto PIORA (baixo)", -30),
  // S10 — re-gancho: a música cai à metade
  clique(b.s10.entram + 0.1, "S10: os mostradores entram", -30.5), vidro(b.s10.texto, "S10: texto O CALOR NÃO AGE SOZINHO (baixo)", -30.5), subida(26.2, 27.3, "S10: riser baixo de 26,2 a 27,3 s", -32),
  passo(b.s10.shh, "S10: a mão sobe (baixo)", -31.5), clique(b.s10.cadeado, "S10: o cadeado fecha (baixo)", -30),
  // S11 — PAYOFF: tudo volta junto (os SFX mais altos do vídeo, ≤ −18 dBFS)
  { t: HIT, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: tudo volta (shimmer-whoosh claro)", dur: 1.1, forte: true },
  { t: HIT + 0.08, som: "whoosh-windy", pk: -22.5, nota: "PAYOFF: o sopro de alívio (recorte de 0,8 s do whoosh-windy)", dur: 0.8, ini: 0.35 },
  vidro(b.s11.texto, "S11: texto BOA NOTÍCIA (baixo)", -31), sopro(b.s11.t4, "whoosh-swoosh", "S11: início de T4 (baixo)", 0.4, -33), clique(b.s11.visto, "S11: o visto menta cai", -30.5), brilho(b.s11.joinha, "S11: joinha (baixo)", -31.5, 1.12),
  // S12
  clique(b.s12.dia1, "S12: visto do 1º dia", -31), brilho(b.s12.texto, "S12: texto DE VEZ EM QUANDO (baixo)", -31.5, 1.06), clique(b.s12.dia2, "S12: visto do 2º dia", -30), agua(b.s12.gotinha, "water-drop-cave", 0.45, "S12: a gotinha cai (recorte)", -30),
  // S13 — todo dia
  clique(b.s13.folhas, "S13: as folhas (baixo)", -31), vidro(b.s13.texto, "S13: texto BEM QUENTE (baixo)", -30.5), brilho(b.s13.relogio, "S13: o relógio (baixo)", -31.5), sopro(b.s13.t5, "whoosh-windy", "S13: o dolly pelo vapor (curto, baixo)", 0.4, -32.5),
  vidro(b.s13.texto2, "S13: texto TODO DIA (baixo)", -31), agua(b.s13.embaca, "water-bubble", 0.3, "S13: gotas no espelho (baixo)", -31),
  // S14
  clique(b.s14.entra, "S14: o mostrador entra (baixo)", -31.5), clique(b.s14.agulha, "S14: a agulha gira (baixo)", -30.5), brilho(b.s14.texto, "S14: texto ÁGUA MORNA (baixo)", -31.5, 1.08),
  agua(b.s14.claro, "shower-short", 0.5, "S14: a água mais leve (recorte de 0,5 s, baixo)", -31, false, 1.2), vidro(b.s14.texto2, "S14: texto BANHO CURTO (baixo)", -31),
  // S15
  vidro(b.s15.texto, "S15: texto HIDRATANTE (baixo)", -31), sopro(b.s15.t6, "whoosh-swoosh", "S15: início de T6 (baixo)", 0.4, -33), clique(b.s15.tampa, "S15: a tampa abre (baixo)", -30.5),
  agua(b.s15.dedo, "filling-sink", 0.5, "S15: o creme se espalha (recorte de 0,5 s, bem baixo)", -33, false, 2.0), brilho(b.s15.saudavel, "S15: a pele saudável (baixo)", -31.5, 1.1),
  // S16
  agua(b.s16.aparece, "water-bubble", 0.3, "S16: as gotas na superfície (baixo)", -31), vidro(b.s16.creme, "S16: o creme sela (baixo)", -30.5), clique(b.s16.selo, "S16: o cadeado menta (baixo)", -30.5), brilho(b.s16.texto, "S16: texto PELE ÚMIDA (baixo)", -31.5),
  // S17 — loop: a música volta ao estado do quadro 0; sem som extra no corte do loop
  agua(b.s17.gotas, "water-bubble", 0.3, "S17: gotas no espelho (baixo)", -31.5, false, 0.05), sopro(b.s17.limpa, "shower-door-slide", "S17: a mão limpa o vapor (baixo)", 0.6, -31), brilho(b.s17.reflexo, "S17: o reflexo (baixo)", -32),
  sopro(b.s17.t7, "whoosh-tunnel", "S17: push-in para o reflexo (só 0,5 s, baixo; termina antes do loop)", 0.5, -33),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience") || s.som === "shower-indoor") throw new Error(`[banho] ambiência proibida: ${s.som}`);
  if ((/whoosh|click/.test(s.som) || s.agua) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[banho] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[banho] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.agua && (s.dur! < 0.3 || s.dur! > 0.9)) throw new Error(`[banho] recorte de água fora de 0,3–0,9 s: ${s.nota}`);
});
{ const ag = SFX.filter((s) => s.agua), soma = ag.reduce((a, s) => a + s.dur!, 0); if (soma > 9) throw new Error(`[banho] soma dos recortes de água ${soma.toFixed(2)} s > 9 s`);
  ag.forEach((s, i) => { if (i && s.t < ag[i - 1].t + ag[i - 1].dur! - 1e-6) throw new Error(`[banho] dois recortes de água ao mesmo tempo: ${ag[i - 1].nota} × ${s.nota}`); }); }
