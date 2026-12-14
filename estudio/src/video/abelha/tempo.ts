// Tempos do Short "abelha" ("Por que a abelha morre depois de picar?"), a 60 fps: 12 planos, 11 cortes duros nos quadros
// pedidos, 9 transições de câmera 3D contínuas (T1–T9, sem corte) e as batidas DENTRO dos planos, com os tempos do pedido
// (que saem do public/abelha/voice.json). SEM CTA. O último quadro (1589) É o quadro 0 (versão YouTube).
import vozJson from "../../../public/abelha/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1590; // 26,500 s (1590 = 2·3·5·53; os períodos dos efeitos dividem 1590: 2, 10, 15, 30, 53, 106, 159)
const TEXTOS = [
  "Essa abelha arrancou a própria barriga.",
  "O ferrão dela tem farpas, como um anzol.",
  "Na pele humana, ele trava e não sai.",
  "Quando ela tenta fugir, o ferrão fica e arranca junto a bolsa de veneno e parte da barriga.",
  "Ela morre pouco depois.",
  "Só que o ferrão continua bombeando o veneno sozinho.",
  "E solta um cheiro de banana que chama as outras abelhas.",
  "No Brasil, quase todas são africanizadas e atacam em grupo.",
  "Por isso, tire o ferrão na hora e saia de perto.",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0. "O ferrão" (as duas começam em 2,168 s): o "O"
 *  fica com 2,168–2,198 e "ferrão" começa em 2,198 (só para a ordem dos tokens; nada mais muda) */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({
  ...l, t0: i ? l.t0 : 0,
  palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : i === 1 && j === 0 ? { ...p, t1: 2.198 } : i === 1 && j === 1 ? { ...p, t0: 2.198 } : i === 6 && j === 1 ? { ...p, t0: 16.451 } : p)),
}));

// ---------- os 11 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [126, 270, 417, 543, 723, 819, 978, 1155, 1293, 1392, 1488];
export const NP = CORTES.length + 1; // 12 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[abelha] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 11) throw new Error("[abelha] são 11 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 135, b: 264, plano: 2, nome: "órbita de 50° em volta do ferrão, da lateral para três quartos, revelando as farpas uma a uma" },
  T2: { a: 279, b: 411, plano: 3, nome: "dolly da praça até o antebraço do Palito e para dentro do corte da pele (o desenho some por opacidade em 25 quadros)" },
  T3: { a: 438, b: 537, plano: 4, nome: "órbita lenta de 40° em volta da abelha presa, com o ponto da picada no centro" },
  T4: { a: 552, b: 717, plano: 5, nome: "recuo em guindaste subindo com a abelha que foge, com o conjunto do ferrão visível na pele" },
  T5: { a: 828, b: 972, plano: 7, nome: "push-in até a bolsa de veneno pulsando e para dentro da pele com as gotas" },
  T6: { a: 987, b: 1149, plano: 8, nome: "guindaste subindo pelas fitas do cheiro de banana até as abelhas no alto" },
  T7: { a: 1164, b: 1287, plano: 9, nome: "órbita de 45° em volta do mapa do Brasil de favo, de cima para três quartos, terminando perto do Sudeste" },
  T8: { a: 1302, b: 1386, plano: 10, nome: "dolly para trás enquanto o enxame avança, sem encostar na câmera" },
  T9: { a: 1497, b: 1589, plano: 12, nome: "a câmera sobe, atravessa a nuvem de abelhas e mergulha até o enquadramento do quadro 0 (chega no quadro 1589, o último, = quadro 0)" },
} as const;
export type IdTrans = keyof typeof TRANS;
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 10; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** ease in-out das transições: cubic-bezier(0.45, 0, 0.15, 1) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
export const kTrans = (k: IdTrans, f: number) => bezTrans(Math.min(1, Math.max(0, (f - TRANS[k].a) / (TRANS[k].b - TRANS[k].a))));
/** cubic-bezier(0.16, 1, 0.3, 1) das batidas */
export const bezBat = (x: number) => bez(0.16, 1, 0.3, 1, x);

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { acao: 0.0, asas: 0.4, halo: 0.8, barriga: 1.2, polen: 1.6, pele: 2.0 },
  s02: { entra: 2.15, t1: 2.25, texto: 2.6, farpas: 3.0, anzol: 3.4, texto2: 3.8, luz: 4.2 },
  s03: { entra: 4.55, t2: 4.65, pica: 5.0, texto: 5.4, atravessa: 5.8, engancha: 6.2, puxa: 6.6 },
  s04: { entra: 7.0, t3: 7.3, texto: 7.7, tenda: 8.1, puxao: 8.5, estica: 8.9 },
  s05: { entra: 9.1, t4: 9.2, solta: 9.5, texto: 9.9, bolsa: 10.3, musculos: 10.7, texto2: 11.1, torta: 11.5, some: 11.9 },
  s06: { entra: 12.1, texto: 12.5, pousa: 12.9, para: 13.3 },
  s07: { punch: 13.65, entra: 13.7, t5: 13.8, texto: 14.15, pulsa: 14.55, ganglio: 14.95, gotas: 15.35, texto2: 15.75 },
  s08: { entra: 16.35, t6: 16.45, texto: 16.8, banana: 17.2, abelhas: 17.6, texto2: 18.0, rota: 18.4, mais: 18.8 },
  s09: { entra: 19.3, t7: 19.4, texto: 19.75, ondas: 20.15, texto2: 20.55, saem: 20.95, nuvem: 21.3 },
  s10: { entra: 21.6, t8: 21.7, texto: 22.05, densa: 22.45, leque: 22.85 },
  s11: { entra: 23.25, texto: 23.6, raspa: 24.0, cai: 24.4 },
  s12: { entra: 24.85, t9: 24.95, texto: 25.3, mergulha: 25.7, gancho: 26.05, fase: 26.35 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: abelha puxando, ferrão cravado, barriga esticada, texto-gancho cheio", "s01.asas": "as asas aceleram e a abelha dá um puxão mais forte para cima", "s01.halo": "o halo coral pulsa e a pele afunda em volta do ferrão", "s01.barriga": "a barriga estica mais e a bolsa de veneno violeta aparece por dentro", "s01.polen": "pelinhos e pólen se soltam do corpo e o bokeh desloca em paralaxe", "s01.pele": "a pele sobe junto com o puxão e volta",
  "s02.entra": "o ferrão entra (mola 0,8), girando devagar", "s02.t1": "T1 começa: órbita em volta do ferrão", "s02.texto": "texto FERRÃO COM FARPAS (coral)", "s02.farpas": "as farpas acendem em sequência da ponta para trás", "s02.anzol": "o anzol de metal entra deslizando ao lado", "s02.texto2": "texto COMO UM ANZOL e as farpas se alinham", "s02.luz": "a luz de recorte corre pelas farpas do ferrão e do anzol",
  "s03.entra": "a praça entra (mola 0,8), o Palito sentado e a abelha chegando", "s03.t2": "T2 começa: dolly até o antebraço", "s03.pica": "a abelha pousa e pica; o Palito arregala os olhos", "s03.texto": "texto TRAVA NA PELE (coral)", "s03.atravessa": "a câmera atravessa a pele e o corte em camadas aparece", "s03.engancha": "as farpas engancham na camada elástica, que se fecha em volta", "s03.puxa": "a abelha puxa uma vez e o ferrão não sai: a pele estica junto",
  "s04.entra": "o macro de perfil entra (mola 0,8), a abelha presa", "s04.t3": "T3 começa: órbita em volta da abelha", "s04.texto": "texto ELA TENTA FUGIR (manteiga)", "s04.tenda": "as asas aceleram e a pele sobe junto como uma tenda", "s04.puxao": "a pele volta e a abelha dá outro puxão, mais forte", "s04.estica": "a ponta da barriga começa a esticar, âmbar translúcido",
  "s05.entra": "o macro do rasgo entra (mola 0,8), a barriga no limite", "s05.t4": "T4 começa: recuo em guindaste", "s05.solta": "a ponta da barriga se solta e a abelha voa, desequilibrada", "s05.texto": "texto ARRANCA O VENENO (coral)", "s05.bolsa": "a bolsa de veneno violeta fica pendurada no ferrão", "s05.musculos": "os músculos âmbar e o fio do intestino se assentam junto ao ferrão", "s05.texto2": "texto E PARTE DA BARRIGA", "s05.torta": "a abelha lá no alto voa torta, perdendo altura", "s05.some": "a abelha sai pelo alto e a câmera para sobre a pele",
  "s06.entra": "a folha entra (mola 0,8) e a abelha desce em espiral", "s06.texto": "texto MORRE POUCO DEPOIS (manteiga)", "s06.pousa": "a abelha pousa de lado na folha e as asas desaceleram", "s06.para": "as asas param, as antenas baixam e a luz esfria (10 quadros)",
  "s07.punch": "ZOOM-PUNCH único 1,10 → 1,00 em 12 quadros", "s07.entra": "o conjunto do ferrão entra (mola 0,8) e a luz sobe em 10 quadros", "s07.t5": "T5 começa: push-in até a bolsa", "s07.texto": "texto CONTINUA BOMBEANDO (coral)", "s07.pulsa": "a bolsa pulsa e as lancetas descem alternadas", "s07.ganglio": "o gânglio pisca no topo e a bolsa pulsa de novo", "s07.gotas": "gotas violeta descem pelo canal e se espalham na pele", "s07.texto2": "texto SOZINHO e a mancha coral cresce",
  "s08.entra": "a base do ferrão entra (mola 0,8) e a névoa amarela começa a subir", "s08.t6": "T6 começa: guindaste subindo com a névoa", "s08.texto": "texto CHEIRO DE BANANA e a banana de vidro aparece", "s08.banana": "a banana se desfaz em fitas que sobem enroladas", "s08.abelhas": "três abelhas entram lá no alto", "s08.texto2": "texto CHAMA AS OUTRAS e as abelhas viram a cabeça juntas", "s08.rota": "as abelhas mudam de rota e mergulham para a névoa", "s08.mais": "mais abelhas surgem atrás, desfocadas",
  "s09.entra": "o mapa de favo entra (mola 0,8)", "s09.t7": "T7 começa: órbita em volta do mapa", "s09.texto": "texto NO BRASIL (manteiga)", "s09.ondas": "os alvéolos acendem em ondas âmbar a partir do Sudeste", "s09.texto2": "texto QUASE TODAS AFRICANIZADAS e quase o mapa inteiro brilha", "s09.saem": "pequenas abelhas saem dos alvéolos acesos", "s09.nuvem": "as abelhas se juntam numa nuvem acima do mapa",
  "s10.entra": "o jardim entra (mola 0,8) e a nuvem de abelhas aparece ao fundo", "s10.t8": "T8 começa: dolly para trás", "s10.texto": "texto ATACAM EM GRUPO (coral)", "s10.densa": "a nuvem fica mais densa e se aproxima", "s10.leque": "as abelhas da frente ficam grandes e o enxame se abre em leque",
  "s11.entra": "o antebraço entra (mola 0,8), o ferrão ainda cravado", "s11.texto": "texto TIRE NA HORA (menta) e o relógio fantasma aparece", "s11.raspa": "a unha raspa de lado e o ferrão sai de uma vez", "s11.cai": "o ferrão cai girando e a mancha coral começa a clarear",
  "s12.entra": "o jardim aberto entra (mola 0,8) e o Palito se levanta", "s12.t9": "T9 começa: a câmera sobe e o Palito sai andando por inteiro", "s12.texto": "texto E SAIA DE PERTO (menta)", "s12.mergulha": "a câmera mergulha pela nuvem de abelhas", "s12.gancho": "o texto-gancho surge cheio e o macro da abelha presa entra em foco", "s12.fase": "as asas, o halo e o bokeh voltam à fase do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[abelha] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[abelha] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.filter((b) => b.id !== "s07.punch").map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["POR QUE ELA MORRE", "AO PICAR?"];
export const PLANOS_PALITO = [3, 11, 12];
/** planos com o Palito: a legenda desce para y 1380–1490 (centro 1435); nos outros fica em y 1150–1350 (centro 1250) */
export const yLegenda = (f: number) => (PLANOS_PALITO.includes(planoEm(f)) && f < DURACAO - 6 ? 1435 : 1250);

// ---------- trilha: marcos da música (scripts/som_abelha.py) ----------
export const PAYOFF = TS(7); // 13,65 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(4), d2: TS(6), abafa: 13.05, a2: PAYOFF, a3: TS(8), e: TS(11), loop: TS(12) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean; zumbido?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.5, 0.4, 0.38, 0.36, 0.42, 0.34];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.6, -29.1, -29.5];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
/** clique (farpas enganchando, unha raspando): recorte de 0,1–0,25 s, bem baixo, 1 quadro depois do impacto */
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.14, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30.5, ini?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.6, ini });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -32.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
const coracao = (t: number, som: string, nota: string, pk: number, ini: number, dur: number): Sfx => ({ t: t + F1, som, pk: pk + 7.5, ini, dur, pb: 500, forte: true, nota: `${nota} (abafado, passa-baixa 500 Hz, recorte de ${dur.toFixed(2)} s a partir de ${ini.toFixed(3)} s)` });
const agua = (t: number, som: string, nota: string, dur = 0.25, pk = -30.5, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
/** recorte de zumbido de abelha (0,3–0,6 s), um por ação, nunca colado em outro; ganho bem reduzido */
const zum = (t: number, som: "bee-fly-hard" | "bee-buzz", nota: string, dur: number, pk: number, ini: number, vel = 1): Sfx => ({ t, som, pk, dur, ini, vel, zumbido: true, nota });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  zum(b.s01.asas, "bee-fly-hard", "S01: as asas acelerando (recorte de 0,5 s, baixo)", 0.5, -30.5, 0.35, 1.0), coracao(b.s01.halo, "heartbeat-single", "S01: o halo pulsando (muito baixo)", -33.0, 0.02, 0.45), clique(b.s01.barriga, "S01: a barriga esticando (camera-click baixo e curto)", -31.8, undefined, 0.12),
  // S02 — o ferrão farpado (T1)
  brilho(b.s02.entra, "S02: o ferrão entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-air", "S02: início de T1 (whoosh-air baixo e curto)", 0.36, -33, 0.05), vidro(b.s02.texto, "S02: texto FERRÃO COM FARPAS (baixo)", -30.5, 0.05), clique(b.s02.farpas, "S02: as farpas acendendo (camera-click baixo e curto)", -31.6, 0.004, 0.12, 1.12), vidro(b.s02.anzol, "S02: o anzol encostando (glass-hit, outro recorte)", -31.2, 0.35),
  // S03 — a praça, a picada, o corte da pele (T2)
  brilho(b.s03.entra, "S03: a praça entra (baixo)", -32.4, 1.03, 0.08), sopro(b.s03.t2, "whoosh-swoosh", "S03: início de T2 (whoosh-swoosh baixo)", 0.42, -33), zum(b.s03.pica, "bee-fly-hard", "S03: a abelha pousando (recorte de 0,4 s, baixo)", 0.4, -31.5, 1.05, 1.08), vidro(b.s03.texto, "S03: texto TRAVA NA PELE (baixo)", -30.5, 0.2), clique(6.21 - F1, "S03: as farpas enganchando (camera-click baixo e curto)", -31.2, 0.009, 0.15, 0.92),
  // S04 — ela tenta fugir (T3)
  brilho(b.s04.entra, "S04: o macro de perfil entra (baixo)", -32.5, 0.95, 0.06), sopro(b.s04.t3, "whoosh-air", "S04: início de T3 (whoosh-air baixo e curto)", 0.34, -33.2, 0.1), vidro(b.s04.texto, "S04: texto ELA TENTA FUGIR (baixo)", -30.5, 0.5), zum(b.s04.tenda, "bee-fly-hard", "S04: as asas acelerando (recorte de 0,5 s, baixo)", 0.5, -31.0, 0.15, 0.95), clique(8.51 - F1, "S04: a pele voltando (camera-click baixo e curto)", -31.5, 0.0, 0.13, 1.04),
  // S05 — o rasgo (T4)
  brilho(b.s05.entra, "S05: o macro do rasgo entra (baixo)", -32.2, 1.02, 0.12), sopro(b.s05.t4, "whoosh-swoosh", "S05: início de T4 (whoosh-swoosh baixo)", 0.4, -33.4, 0.06), coracao(9.51 - F1, "impact-heartbeat", "S05: o rasgo (impact-heartbeat, só os primeiros 0,3 s)", -31.0, 0.0, 0.3),
  vidro(b.s05.texto, "S05: texto ARRANCA O VENENO (baixo)", -30.5, 0.62), agua(b.s05.bolsa, "liquid-bubble", "S05: a bolsa pendurada (liquid-bubble, 0,2 s, bem baixo)", 0.2, -32, 0.05), vidro(b.s05.texto2, "S05: troca para E PARTE DA BARRIGA (glass-hit, outro recorte)", -31.3, 0.9), zum(b.s05.torta, "bee-fly-hard", "S05: a abelha voando torta (recorte de 0,4 s, bem baixo e lento 0,85×)", 0.4, -33.0, 0.7, 0.85),
  // S06 — ela morre
  brilho(b.s06.entra, "S06: a folha entra (muito baixo)", -33.5, 0.98, 0.15), vidro(b.s06.texto, "S06: texto MORRE POUCO DEPOIS (baixo)", -30.5, 0.28), zum(b.s06.pousa, "bee-buzz", "S06: as asas parando (bee-buzz 0,4 s, bem baixo e desacelerando 0,85×)", 0.4, -33.5, 0.4, 0.85),
  // S07 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da luz e da música (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  vidro(b.s07.texto, "S07: texto CONTINUA BOMBEANDO (baixo)", -31, 0.8), agua(b.s07.pulsa, "liquid-bubble", "S07: o primeiro pulso da bolsa (liquid-bubble, 0,2 s, baixo)", 0.2, -31.2, 0.45, 1.08), coracao(b.s07.ganglio, "heartbeat-single", "S07: o gânglio piscando (baixo)", -31.5, 0.06, 0.45),
  agua(b.s07.gotas, "water-drop-cave", "S07: as gotas descendo (water-drop-cave, recorte de 0,25 s, bem baixo)", 0.25, -32.0, 0.0), vidro(b.s07.texto2, "S07: troca para SOZINHO (glass-hit, outro recorte)", -31.4, 0.12),
  // S08 — o cheiro de banana (T6)
  brilho(b.s08.entra, "S08: a névoa subindo (baixo)", -32.3, 1.06, 0.1), sopro(b.s08.t6, "whoosh-windy", "S08: início de T6 (whoosh-windy baixo e curto)", 0.4, -33.5, 0.14), vidro(b.s08.texto, "S08: texto CHEIRO DE BANANA (baixo)", -30.5, 0.28),
  zum(b.s08.abelhas, "bee-buzz", "S08: as abelhas entrando (bee-buzz 0,5 s, baixo)", 0.5, -31.5, 1.1, 1.0), vidro(b.s08.texto2, "S08: troca para CHAMA AS OUTRAS (glass-hit, outro recorte)", -31.2, 0.55), zum(b.s08.rota, "bee-fly-hard", "S08: as abelhas mergulhando (recorte de 0,4 s, baixo)", 0.4, -31.5, 1.45, 1.12),
  // S09 — o Brasil de favo (T7)
  brilho(b.s09.entra, "S09: o mapa entra (baixo)", -32, 0.98, 0.2), sopro(b.s09.t7, "whoosh-air", "S09: início de T7 (whoosh-air baixo e curto)", 0.32, -33.4, 0.18), vidro(b.s09.texto, "S09: texto NO BRASIL (baixo)", -30.5, 0.8), brilho(b.s09.ondas, "S09: os alvéolos acendendo (shimmer-touch, outro recorte)", -32.0, 1.1, 0.24), vidro(b.s09.texto2, "S09: troca para QUASE TODAS AFRICANIZADAS (glass-hit, outro recorte)", -31.3, 0.42), zum(b.s09.saem, "bee-buzz", "S09: as abelhas saindo (bee-buzz 0,4 s, bem baixo)", 0.4, -33.0, 2.2, 1.05),
  // S10 — o enxame (T8)
  brilho(b.s10.entra, "S10: o jardim entra (baixo)", -32.5, 0.99, 0.22), sopro(b.s10.t8, "whoosh-fast", "S10: início de T8 (whoosh-fast baixo e curto)", 0.32, -33.2, 0.04), vidro(b.s10.texto, "S10: texto ATACAM EM GRUPO (baixo)", -30.5, 0.68), zum(b.s10.densa, "bee-buzz", "S10: a nuvem densa (bee-buzz 0,33 s, baixo)", 0.33, -31.0, 0.6, 1.15), zum(b.s10.leque, "bee-fly-hard", "S10: as abelhas da frente (recorte de 0,4 s, baixo)", 0.4, -31.0, 0.55, 1.2),
  // S11 — tire na hora
  brilho(b.s11.entra, "S11: o antebraço entra (baixo)", -32.3, 1.04, 0.05), vidro(b.s11.texto, "S11: texto TIRE NA HORA (baixo)", -30.5, 0.15), clique(24.01 - F1, "S11: a unha raspando (camera-click baixo e curto)", -31.0, 0.011, 0.2, 0.88), agua(b.s11.cai, "water-drop-cave", "S11: o ferrão caindo (water-drop-cave, outro recorte de 0,25 s, bem baixo)", 0.25, -32.4, 0.03, 1.1),
  // S12 — saia de perto (T9, loop)
  brilho(b.s12.entra, "S12: o jardim aberto entra (baixo)", -32.5, 0.99, 0.24), sopro(b.s12.t9, "whoosh-swoosh", "S12: início de T9 (whoosh-swoosh baixo)", 0.4, -33.5, 0.12), { t: 25.0, som: "footsteps-stones", pk: -31.5, dur: 0.4, ini: 1.2, nota: "S12: o Palito saindo (footsteps-stones, um recorte de 0,4 s, baixo)" },
  vidro(b.s12.texto, "S12: texto E SAIA DE PERTO (baixo)", -30.5, 0.3), zum(b.s12.mergulha, "bee-buzz", "S12: o mergulho pela nuvem (bee-buzz 0,3 s, bem baixo)", 0.3, -33.5, 1.7, 0.92),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[abelha] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drop|bee|footsteps/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[abelha] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[abelha] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[abelha] shimmer-whoosh só em 13,65 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[abelha] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.25) throw new Error("[abelha] clique fora de 0,1–0,25 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[abelha] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[abelha] cliques com início/velocidade repetidos");
  const z = SFX.filter((s) => s.zumbido);
  z.forEach((s, i) => { if (s.dur! < 0.3 - 1e-9 || s.dur! > 0.6 + 1e-9) throw new Error("[abelha] zumbido fora de 0,3–0,6 s"); if (i && s.t < z[i - 1].t + z[i - 1].dur! + 0.05) throw new Error(`[abelha] zumbidos colados em ${s.t}`); });
  if (new Set(z.map((s) => `${s.ini}_${s.vel}`)).size !== z.length) throw new Error("[abelha] zumbidos com início/velocidade repetidos");
}
