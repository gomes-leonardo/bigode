// Tempos do Short "bolha" ("Você estoura a bolha do pé?"), a 60 fps: 9 planos, 8 cortes duros nos quadros pedidos, 8
// transições de câmera 3D contínuas (T1–T8, sem corte) e as batidas DENTRO dos planos, com os tempos do pedido (que saem
// do public/bolha/voice.json). SEM CTA. O último quadro (1529) É o quadro 0 (versão YouTube).
import vozJson from "../../../public/bolha/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1530; // 25,500 s (1530 = 2·3²·5·17; períodos dos efeitos: 10, 15, 30, 34, 45, 51, 85, 90, 102, 153, 255, 306, 510, 765)
const TEXTOS = [
  "Essa bolha no seu pé é um curativo.",
  "O atrito machuca a pele, e o corpo enche o vão de líquido.",
  "O teto da bolha é uma barreira contra as bactérias.",
  "Embaixo, a pele nova se refaz protegida.",
  "Estourar abre uma porta para as bactérias.",
  "Infectada, enche de pus e pode virar infecção de pele.",
  "Só vale furar se for enorme e doer muito.",
  "Agulha limpa no álcool, só a borda, e o teto continua lá.",
  "Se não for enorme, deixa quieta, porque",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 83) throw new Error("[bolha] a fala tem 83 palavras");

// ---------- os 8 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [132, 323, 487, 646, 796, 1006, 1160, 1368];
export const NP = CORTES.length + 1; // 9 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[bolha] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 8) throw new Error("[bolha] são 8 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 233, b: 311, plano: 2, nome: "órbita de 35° descendo até a altura do vão da pele" },
  T2: { a: 397, b: 482, plano: 3, nome: "dolly lateral lento ao longo do domo da bolha" },
  T3: { a: 566, b: 639, plano: 4, nome: "guindaste descendo do teto da bolha até o chão de pele nova" },
  T4: { a: 718, b: 790, plano: 5, nome: "push-in atravessando a porta aberta no teto" },
  T5: { a: 917, b: 1000, plano: 6, nome: "órbita de 45° com recuo lento, mostrando o anel coral crescer" },
  T6: { a: 1061, b: 1148, plano: 7, nome: "dolly lateral da bolha pequena até a enorme" },
  T7: { a: 1246, b: 1356, plano: 8, nome: "órbita de 50° da agulha até o corte lateral da bolha" },
  T8: { a: 1419, b: 1529, plano: 9, nome: "push-in até o close do Palito com a agulha perto da bolha (chega no quadro 1529, o último, = enquadramento do quadro 0; o pedido diz 1530, que é o quadro 0 do loop)" },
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
  s01: { acao: 0.05, pulsa: 0.45, mao: 0.85, curativo: 1.25, pisca: 1.65, recua: 2.05 },
  s02: { entra: 2.25, sapato: 2.68, setas: 3.12, texto: 3.5, t1: 3.89, solta: 4.22, liquido: 4.61, texto2: 4.99 },
  s03: { entra: 5.43, chegam: 5.81, bate1: 6.23, t2: 6.61, bate2: 6.99, texto: 7.36, afastam: 7.74 },
  s04: { entra: 8.17, relogio: 8.56, ladrilhos: 9.0, t3: 9.44, texto: 9.82, ultimo: 10.27 },
  s05: { entra: 10.81, fura: 11.16, porta: 11.56, t4: 11.96, texto: 12.37, entram: 12.77 },
  s06: { entra: 13.32, turva: 13.82, anel: 14.31, texto: 14.8, t5: 15.29, cresce: 15.79, texto2: 16.28 },
  s07: { entra: 16.82, selo: 17.25, t6: 17.68, enorme: 18.11, pulso: 18.54, texto: 18.97 },
  s08: { entra: 19.39, mergulha: 19.85, sai: 20.31, t7: 20.76, toca: 21.22, texto: 21.68, texto2: 22.19 },
  s09: { entra: 22.85, ergue: 23.25, t8: 23.65, texto: 24.05, mao: 24.5, curativo: 24.9, gancho: 25.3 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: o Palito com a agulha perto da bolha, texto-gancho cheio", "s01.pulsa": "o brilho âmbar pulsa dentro da bolha", "s01.mao": "a mão com a agulha se aproxima um pouco e para", "s01.curativo": "o curativo menta se desenha em volta da bolha", "s01.pisca": "o Palito pisca e as sobrancelhas sobem", "s01.recua": "o rosto recua de leve",
  "s02.entra": "o macro da pele entra em quadro (mola 0,8)", "s02.sapato": "o bloco de sapato desliza para frente", "s02.setas": "as setas coral de atrito acendem (rampa de 8 quadros)", "s02.texto": "texto ATRITO (coral) e o bloco volta deslizando", "s02.t1": "T1 começa: a câmera orbita e desce até o vão", "s02.solta": "a camada de cima se solta da debaixo", "s02.liquido": "o líquido âmbar entra pelo vão", "s02.texto2": "texto troca para LÍQUIDO e o domo sobe",
  "s03.entra": "o plano aberto entra deslizando (mola 0,8)", "s03.chegam": "as bactérias entram em quadro vindo de fora", "s03.bate1": "a primeira bactéria bate no teto: anel menta e ela quica", "s03.t2": "T2 começa: a câmera desliza ao longo do domo", "s03.bate2": "mais duas batem em pontos diferentes: dois anéis menta", "s03.texto": "texto TETO (menta)", "s03.afastam": "texto troca para BARREIRA e as bactérias se afastam do domo",
  "s04.entra": "o macro entra (mola 0,8)", "s04.relogio": "o relógio fantasma começa a girar", "s04.ladrilhos": "os primeiros ladrilhos rosa se encaixam", "s04.t3": "T3 começa: a câmera desce", "s04.texto": "texto PELE NOVA (menta) e mais ladrilhos se encaixam", "s04.ultimo": "o último ladrilho fecha o quebra-cabeça",
  "s05.entra": "o plano entra (mola 0,8) com o zoom-punch único e a agulha desce do alto", "s05.fura": "a agulha fura o teto: o líquido espirra um fio", "s05.porta": "o domo murcha e o rasgo vira uma porta que abre", "s05.t4": "T4 começa: a câmera avança para a porta", "s05.texto": "texto ABRE UMA PORTA (coral)", "s05.entram": "as bactérias entram em fila pela porta",
  "s06.entra": "o plano entra deslizando (mola 0,8)", "s06.turva": "o líquido da bolha fica turvo", "s06.anel": "o anel coral nasce em volta da bolha", "s06.texto": "texto INFECTOU (coral) e as ondas de calor sobem", "s06.t5": "T5 começa: a câmera orbita e recua", "s06.cresce": "o anel coral cresce", "s06.texto2": "texto troca para PUS e as ondas de calor sobem de novo",
  "s07.entra": "o plano entra (mola 0,8), a câmera sobre o pé da esquerda", "s07.selo": "o selo menta acende na bolha pequena", "s07.t6": "T6 começa: a câmera desliza para a direita", "s07.enorme": "a bolha enorme entra em quadro e incha", "s07.pulso": "o primeiro pulso coral de dor sai da bolha enorme", "s07.texto": "texto ENORME E DOLOROSA (coral)",
  "s08.entra": "o copo de álcool entra em quadro (mola 0,8)", "s08.mergulha": "a agulha mergulha no álcool", "s08.sai": "a agulha sai brilhando em menta", "s08.t7": "T7 começa: a câmera orbita para o corte lateral", "s08.toca": "a agulha toca a borda do domo", "s08.texto": "texto SÓ A BORDA (menta) e o filete âmbar escorre", "s08.texto2": "o contorno menta acende no teto e o texto troca para O TETO FICA",
  "s09.entra": "o Palito inteiro entra em quadro deslizando (mola 0,8)", "s09.ergue": "ele ergue o pé e olha a bolha", "s09.t8": "T8 começa: a câmera avança em direção ao rosto", "s09.texto": "texto DEIXA QUIETA (menta)", "s09.mao": "a mão com a agulha para perto da bolha, olhos arregalados", "s09.curativo": "o curativo menta se desenha em volta da bolha", "s09.gancho": "o texto-gancho surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[bolha] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[bolha] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["ESSA BOLHA", "É UM CURATIVO"];
/** closes de rosto (S01, S09 fim): legenda em y 1500–1600 (centro 1550); Palito inteiro (S09 começo): y 1380–1490
 *  (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T8.a; // começo do push-in T8: a legenda desce para a zona dos closes antes dos pés passarem de 1380
/** a legenda da S09 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 9) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  return 1250;
};

// ---------- trilha: marcos da música (scripts/som_bolha.py) ----------
export const PAYOFF = TS(5); // 10,767 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), abafa: 10.16, payoff: PAYOFF, calma: PAYOFF + 2.0, e: TS(7), loop: TS(9) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3];
const INIW = [undefined, 0.03, 0.06, undefined, 0.03, 0.4, 0.06, 0.12];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: INIW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
/** clique: recorte de 0,1–0,15 s, bem baixo, 1 quadro depois do impacto */
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.12, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30.5, ini?: number, dur = 0.6): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur, ini });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -32.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const agua = (t: number, som: string, nota: string, dur = 0.2, pk = -30.5, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  { t: 0, som: "impact-heartbeat", pk: -33.0, dur: 0.3, ini: 0.0, pb: 2200, forte: true, nota: "S01: quadro 0 (impact-heartbeat, só os primeiros 0,3 s, bem baixo, passa-baixa 2200 Hz)" },
  clique(b.s01.mao, "S01: a agulha que para (camera-click, recorte de 0,12 s, bem baixo)", -32.4, 0.004, 0.12, 1.0), brilho(1.3, "S01: o curativo se desenhando (shimmer-touch baixo)", -33.0, 1.02, 0.02),
  // S02 — corte da pele (T1)
  brilho(b.s02.entra, "S02: o macro da pele entra (baixo)", -32.5, 0.97, 0.06), vidro(b.s02.texto, "S02: texto ATRITO (glass-hit baixo)", -30.5, 0.05),
  agua(b.s02.liquido, "water-bubble", "S02: o líquido entrando (water-bubble, recorte de 0,3 s, baixo)", 0.3, -31.2, 0.0, 1.0), agua(b.s02.texto2, "liquid-bubble", "S02: o domo subindo (liquid-bubble, recorte de 0,3 s, baixo)", 0.3, -31.4, 0.1, 0.96),
  // S03 — o teto barra as bactérias (T2)
  brilho(b.s03.entra, "S03: o plano aberto entra (muito baixo)", -34.0, 1.03, 0.1), vidro(b.s03.bate1, "S03: 1ª batida no teto (glass-hit, recorte de 0,15 s, bem baixo)", -33.0, 0.0, 0.15),
  vidro(b.s03.bate2, "S03: 2ª batida no teto (glass-hit, recorte de 0,15 s, bem baixo, outro início)", -33.4, 0.22, 0.15), brilho(b.s03.texto, "S03: texto TETO (shimmer-touch baixo)", -32.8, 1.1, 0.18),
  // S04 — pele nova (T3)
  brilho(b.s04.entra, "S04: o macro entra (muito baixo)", -34.2, 0.95, 0.06), vidro(b.s04.ladrilhos, "S04: 1º encaixe (glass-hit, recorte de 0,15 s, bem baixo)", -33.2, 0.35, 0.15),
  brilho(b.s04.texto, "S04: texto PELE NOVA (shimmer-touch baixo)", -32.6, 1.06, 0.12), vidro(b.s04.ultimo, "S04: o último encaixe (glass-hit, recorte baixo, outro início)", -32.6, 0.12, 0.2),
  // S05 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música e a agulha descendo (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  { t: b.s05.fura + F1, som: "glass-break", pk: -30.0, dur: 0.3, ini: 0.0, forte: true, nota: "S05: a agulha fura o teto (glass-break, só os primeiros 0,3 s, bem baixo, 1 quadro depois do impacto)" },
  agua(b.s05.porta, "shower-door-slide", "S05: a porta abrindo (shower-door-slide, recorte de 0,3 s, baixo)", 0.3, -31.4, 0.1, 1.04), vidro(b.s05.texto, "S05: texto ABRE UMA PORTA (glass-hit baixo)", -30.5, 0.28),
  { t: b.s05.entram + F1, som: "heartbeat-single", pk: -31.0, dur: 0.35, ini: 0.0, nota: "S05: a 1ª bactéria entrando (heartbeat-single, recorte de 0,35 s, baixo)" },
  // S06 — infecção (T5)
  agua(b.s06.turva, "liquid-bubble", "S06: o líquido ficando turvo (liquid-bubble, recorte de 0,3 s, baixo, outro início)", 0.3, -31.6, 0.4, 0.9),
  { t: b.s06.anel + F1, som: "rumble-bass", pk: -32.0, dur: 0.3, ini: 0.0, pb: 900, forte: true, nota: "S06: o anel coral nascendo (rumble-bass, só os primeiros 0,3 s, bem baixo)" },
  vidro(b.s06.texto, "S06: texto INFECTOU (glass-hit baixo)", -30.5, 0.62), vidro(b.s06.texto2, "S06: troca para PUS (glass-hit, outro recorte)", -31.0, 0.12),
  // S07 — dois pés (T6)
  brilho(b.s07.selo, "S07: o selo menta (shimmer-touch baixo)", -32.2, 1.02, 0.12), agua(b.s07.enorme, "water-bubble", "S07: a bolha enorme inchando (water-bubble, recorte de 0,3 s, baixo, outro início)", 0.3, -31.0, 0.05, 0.9),
  { t: b.s07.pulso + F1, som: "heartbeat-single", pk: -31.4, dur: 0.35, ini: 0.0, vel: 0.92, nota: "S07: o pulso de dor (heartbeat-single, recorte de 0,35 s, baixo, mais lento)" }, vidro(b.s07.texto, "S07: texto ENORME E DOLOROSA (glass-hit baixo)", -30.5, 0.42),
  // S08 — agulha limpa, só a borda (T7)
  agua(b.s08.mergulha, "water-drop-cave", "S08: a agulha entrando no álcool (water-drop-cave, recorte de 0,25 s, baixo)", 0.25, -31.0, 0.0, 1.0), brilho(b.s08.sai, "S08: o brilho menta da agulha (shimmer-touch baixo)", -32.3, 0.98, 0.15),
  clique(b.s08.toca, "S08: a picada na borda (camera-click, recorte de 0,12 s, bem baixo)", -32.0, 0.011, 0.12, 0.9), agua(b.s08.texto, "liquid-bubble", "S08: o filete escorrendo (liquid-bubble, recorte de 0,25 s, baixo, outro início)", 0.25, -31.8, 0.55, 1.1),
  vidro(b.s08.texto2, "S08: troca para O TETO FICA (glass-hit baixo)", -30.5, 0.8),
  // S09 — deixa quieta (T8, loop)
  brilho(b.s09.entra, "S09: o Palito entra (baixo)", -32.5, 1.01, 0.18), sopro(b.s09.t8, "whoosh-transition", "S09: início de T8 (whoosh-transition baixo e curto)", 0.34, -33.5, 0.2, 1.05),
  vidro(b.s09.texto, "S09: texto DEIXA QUIETA (glass-hit baixo)", -30.5, 0.68), brilho(b.s09.curativo, "S09: o curativo se desenhando (shimmer-touch baixo)", -33.0, 0.94, 0.24),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[bolha] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drop|drip|splash|sink|slide|riser/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[bolha] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[bolha] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[bolha] shimmer-whoosh só em 10,76 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[bolha] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[bolha] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[bolha] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[bolha] cliques com início/velocidade repetidos");
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[bolha] recorte de água fora de 0,2–0,4 s: ${s.nota}`); });
}
