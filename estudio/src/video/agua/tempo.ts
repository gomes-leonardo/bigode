// Tempos do Short "água no ouvido (cotonete)" ("Como tirar a ÁGUA do ouvido do jeito certo?"), a 60 fps: 11 planos,
// 10 cortes duros nos quadros pedidos, 10 transições de câmera 3D contínuas (T1–T10, sem corte) e as batidas DENTRO dos
// planos, com os tempos do pedido (que saem do public/agua/voice.json). SEM CTA. O último quadro (1679) É o quadro 0.
import vozJson from "../../../public/agua/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1680; // 28,000 s (1680 = 2⁴·3·5·7; períodos dos efeitos: 10, 15, 20, 30, 48, 60, 80, 84, 105, 120)
const TEXTOS = [
  "Não enfie o cotonete para tirar a água do ouvido!",
  "Essa água fica presa no canal pela tensão superficial.",
  "O cotonete empurra a água e a cera para dentro.",
  "E pode arranhar a pele fininha do canal.",
  "Água parada deixa o ouvido úmido, perfeito para bactérias.",
  "Pode virar a otite de nadador: coceira, dor e ouvido tampado.",
  "Incline a cabeça, puxe o lóbulo de leve e deixe escorrer.",
  "Depois seque por fora com uma toalha ou secador frio, de longe.",
  "E da próxima vez que sair da piscina, lembre:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 89) throw new Error("[agua] a fala tem 89 palavras");

// ---------- os 10 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [154, 340, 496, 627, 825, 970, 1079, 1280, 1420, 1519];
export const NP = CORTES.length + 1; // 11 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[agua] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 10) throw new Error("[agua] são 10 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 229, b: 334, plano: 2, nome: "a câmera mergulha pela entrada da orelha e orbita 35° dentro do canal até a película da tensão superficial" },
  T2: { a: 391, b: 487, plano: 3, nome: "travelling lateral acompanhando o cotonete pelo canal" },
  T3: { a: 544, b: 621, plano: 4, nome: "dolly lento para a parede arranhada do canal" },
  T4: { a: 705, b: 813, plano: 5, nome: "órbita de 40° em volta do canal úmido" },
  T5: { a: 880, b: 963, plano: 6, nome: "push-in lento pelo canal estreitando" },
  T6: { a: 1012, b: 1074, plano: 7, nome: "órbita de 45° em volta do Palito (21° de deriva lenta desde o corte 970 + 24° na janela, para não passar de 90 °/s e 3 m/s)" },
  T7: { a: 1134, b: 1268, plano: 8, nome: "guindaste descendo acompanhando as gotas que escorrem" },
  T8: { a: 1308, b: 1412, plano: 9, nome: "dolly lateral curto até a orelha secada pela toalha" },
  T9: { a: 1461, b: 1513, plano: 10, nome: "órbita de 35° do secador até a orelha (16° de deriva lenta desde o corte 1420 + 19° na janela)" },
  T10: { a: 1570, b: 1674, plano: 11, nome: "push-in até o close do Palito com o cotonete na orelha, no enquadramento do quadro 0 (loop)" },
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
  s01: { acao: 0.05, brilha: 0.45, avanca: 0.85, aperta: 1.25, treme: 1.65, inclina: 2.05, tremeC: 2.4 },
  s02: { entra: 2.62, balanca: 3.02, estica: 3.42, t1: 3.82, texto: 4.26, acende: 4.48, setas: 4.71, treme: 5.16, balanca2: 5.51 },
  s03: { entra: 5.71, encosta: 6.11, t2: 6.51, empurra: 6.91, texto: 7.36, para: 7.76, recua: 8.11 },
  s04: { entra: 8.31, raspa: 8.66, t3: 9.06, arranhoes: 9.45, texto: 9.85, sai: 10.25 },
  s05: { entra: 10.5, balanca: 10.9, umido: 11.35, t4: 11.75, bact: 12.15, texto: 12.55, divide1: 12.95, divide2: 13.35 },
  s06: { entra: 13.81, veu: 14.21, t5: 14.67, incha: 15.13, texto: 15.59, pulsa: 16.0 },
  s07: { entra: 16.21, coca: 16.52, t6: 16.86, dor: 17.21, bate: 17.56, balanca: 17.86 },
  s08: { entra: 18.04, inclina: 18.45, t7: 18.9, puxa: 19.31, texto: 19.71, rompe: 20.12, escorre: 20.52, ultimas: 20.98 },
  s09: { entra: 21.39, t8: 21.8, encosta: 22.26, texto: 22.73, seca: 23.25 },
  s10: { entra: 23.7, frio: 24.01, t9: 24.35, linha: 24.66, sopro: 25.01 },
  s11: { entra: 25.36, mao: 25.76, t10: 26.16, texto: 26.61, chega: 27.05, careta: 27.45, gancho: 27.81 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: o cotonete encosta na entrada da orelha, texto-gancho cheio", "s01.brilha": "a gota azul-piscina brilha na entrada da orelha", "s01.avanca": "o cotonete avança um pouco e o contorno coral pulsa na ponta", "s01.aperta": "o Palito aperta mais o olho e torce a boca", "s01.treme": "a gota treme na entrada da orelha", "s01.inclina": "a cabeça inclina mais para o lado", "s01.tremeC": "o cotonete treme perto da orelha",
  "s02.entra": "o corte da cabeça entra com mola 0,8", "s02.balanca": "a água azul balança dentro do canal", "s02.estica": "a película azul-clara se estica entre as paredes e segura a água", "s02.t1": "T1 começa: a câmera mergulha pela orelha e orbita dentro do canal", "s02.texto": "texto PRESA PELA TENSÃO SUPERFICIAL (azul-claro)", "s02.acende": "a boca da orelha acende: anel azul-claro grande e brilho saindo do canal (evento visual na T1)", "s02.setas": "as setas azul-claras puxam a água para dentro", "s02.treme": "a película treme e segura a água de novo", "s02.balanca2": "a água presa balança",
  "s03.entra": "o cotonete entra pela orelha com mola 0,8", "s03.encosta": "o cotonete encosta na água presa", "s03.t2": "T2 começa: a câmera acompanha o cotonete pelo canal", "s03.empurra": "a água e a cera são empurradas para dentro, rastro coral", "s03.texto": "texto EMPURRA PRA DENTRO (coral)", "s03.para": "a água e a cera param perto do tímpano", "s03.recua": "o cotonete recua",
  "s04.entra": "o macro da parede entra com mola 0,8", "s04.raspa": "a ponta do cotonete raspa a parede", "s04.t3": "T3 começa: a câmera avança para a parede", "s04.arranhoes": "os dois arranhões coral acendem", "s04.texto": "texto PODE ARRANHAR A PELE (coral) e os arranhões pulsam", "s04.sai": "o cotonete sai de quadro",
  "s05.entra": "o canal em maquete entra deslizando com mola 0,8 (zoom-punch único)", "s05.balanca": "a água parada balança no fundo", "s05.umido": "o brilho úmido azul-claro se espalha pela parede", "s05.t4": "T4 começa: a câmera orbita o canal", "s05.bact": "as bactérias entram pela orelha", "s05.texto": "texto PERFEITO PARA BACTÉRIAS (coral)", "s05.divide1": "as bactérias se dividem perto da água", "s05.divide2": "mais bactérias se dividem perto dos arranhões",
  "s06.entra": "o canal entra com mola 0,8", "s06.veu": "o véu coral se espalha pela parede", "s06.t5": "T5 começa: a câmera avança pelo canal", "s06.incha": "a parede incha e estreita o tubo", "s06.texto": "texto OTITE DE NADADOR (coral)", "s06.pulsa": "a parede inchada pulsa",
  "s07.entra": "o Palito entra deslizando com mola 0,8", "s07.coca": "ele coça a orelha e o texto COCEIRA (coral) estala", "s07.t6": "T6 começa: a câmera orbita o Palito", "s07.dor": "careta de dor, ondas coral saem da orelha, texto troca para DOR", "s07.bate": "ele bate de leve na orelha, as ondas sonoras somem, texto troca para OUVIDO TAMPADO", "s07.balanca": "o Palito balança a cabeça",
  "s08.entra": "o Palito de perfil entra deslizando com mola 0,8", "s08.inclina": "ele inclina a cabeça, a orelha aponta para baixo", "s08.t7": "T7 começa: a câmera desce", "s08.puxa": "ele puxa o lóbulo de leve, o canal se estica no recorte translúcido", "s08.texto": "texto INCLINA + PUXA O LÓBULO (menta)", "s08.rompe": "a película se rompe", "s08.escorre": "a água escorre em gotas e o texto troca para DEIXA ESCORRER", "s08.ultimas": "as últimas gotas caem",
  "s09.entra": "o Palito com a toalha entra deslizando com mola 0,8", "s09.t8": "T8 começa: a câmera desliza até a orelha", "s09.encosta": "a toalha encosta só por fora da orelha", "s09.texto": "texto TOALHA POR FORA (menta) e as gotinhas somem", "s09.seca": "a toalha dá mais uma secada leve",
  "s10.entra": "o secador entra deslizando com mola 0,8", "s10.frio": "a luz de frio azul-clara acende no secador", "s10.t9": "T9 começa: a câmera orbita até a orelha", "s10.linha": "a linha menta tracejada mostra a distância e o texto SECADOR FRIO, DE LONGE (menta) estala", "s10.sopro": "o sopro sai e as gotinhas evaporam em brilhos menta",
  "s11.entra": "o Palito sai da piscina pela escada, deslizando com mola 0,8", "s11.mao": "a mão com o cotonete sobe até a orelha", "s11.t10": "T10 começa: a câmera avança em direção ao rosto e à orelha", "s11.texto": "texto LEMBRE: (menta)", "s11.chega": "o cotonete chega na entrada da orelha, ele hesita", "s11.careta": "o Palito faz a careta, o contorno coral pulsa na ponta", "s11.gancho": "o texto NÃO ENFIA O COTONETE surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[agua] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[agua] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["NÃO ENFIA", "O COTONETE"];
/** closes de rosto (S01, fim da S11): legenda em y 1500–1600 (centro 1550); Palito inteiro (S07–S10, começo da S11):
 *  y 1380–1490 (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T10.a;
/** a legenda da S11 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 11) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  if (p >= 7) return 1435;
  return 1250;
};

// ---------- trilha: marcos da música (scripts/som_agua.py) ----------
export const PAYOFF = TS(5); // 10,45 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), abafa: 9.85, payoff: PAYOFF, calma: PAYOFF + 2.0, e: TS(8), loop: TS(11) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38, 0.36, 0.42];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.7, -29.1];
const INIW = [undefined, 0.03, 0.06, undefined, 0.03, 0.4, 0.05, 0.12, 0.02, 0.07];
const VELW = [1.0, 1.0, 1.04, 0.97, 1.0, 1.02, 0.95, 1.03, 0.98, 1.01];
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
  { t: 0, som: "water-drop-cave", pk: -32.6, dur: 0.25, ini: 0.0, agua: true, nota: "S01: a gota na orelha no quadro 0 (water-drop-cave, recorte de 0,25 s, bem baixo)" },
  clique(b.s01.avanca, "S01: o cotonete avançando (camera-click, recorte de 0,12 s, bem baixo)", -32.6, 0.004, 0.12, 1.0),
  agua(b.s01.treme, "liquid-bubble", "S01: a gota tremendo (liquid-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32.4, 0.05, 1.02),
  // S02 — a água presa (T1)
  brilho(b.s02.entra, "S02: entrada (shimmer-touch muito baixo)", -34.0, 0.97, 0.06),
  agua(b.s02.estica, "liquid-bubble", "S02: a película se esticando (liquid-bubble, recorte de 0,25 s, bem baixo)", 0.25, -32.0, 0.12, 0.96),
  vidro(b.s02.texto, "S02: texto PRESA PELA TENSÃO SUPERFICIAL (glass-hit baixo)", -30.5, 0.05),
  agua(b.s02.treme, "water-bubble", "S02: a película tremendo (water-bubble, recorte de 0,2 s, bem baixo)", 0.2, -32.2, 0.0, 1.0),
  // S03 — o empurrão (T2)
  brilho(b.s03.entra, "S03: o cotonete entra (shimmer-touch baixo)", -32.8, 1.02, 0.1),
  agua(b.s03.empurra, "water-bubble", "S03: a água empurrada (water-bubble, recorte de 0,3 s, baixo)", 0.3, -31.2, 0.04, 0.92),
  vidro(b.s03.texto, "S03: texto EMPURRA PRA DENTRO (glass-hit baixo)", -30.5, 0.18, 0.5, 1.04),
  agua(b.s03.para, "liquid-bubble", "S03: a parada perto do tímpano (liquid-bubble, recorte de 0,2 s, bem baixo, outro início)", 0.2, -32.4, 0.3, 1.06),
  // S04 — o arranhão (T3)
  brilho(b.s04.entra, "S04: o ângulo novo (shimmer-touch muito baixo)", -34.2, 0.95, 0.18),
  { t: b.s04.raspa + F1, som: "glass-break", pk: -31.0, dur: 0.15, ini: 0.0, forte: true, nota: "S04: a raspagem (glass-break, só os primeiros 0,15 s, bem baixo, 1 quadro depois do impacto)" },
  vidro(b.s04.texto, "S04: texto PODE ARRANHAR A PELE (glass-hit baixo)", -30.5, 0.42, 0.5, 0.97),
  // S05 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música, a água parada e as bactérias (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  agua(b.s05.umido, "liquid-bubble", "S05: o brilho úmido (liquid-bubble, recorte de 0,25 s, bem baixo, outro início)", 0.25, -32.0, 0.55, 0.9),
  vidro(b.s05.texto, "S05: texto PERFEITO PARA BACTÉRIAS (glass-hit baixo)", -30.5, 0.8),
  { t: b.s05.divide1 + F1, som: "heartbeat-single", pk: -32.0, dur: 0.35, ini: 0.0, nota: "S05: as bactérias se dividindo (heartbeat-single, recorte de 0,35 s, baixo)" },
  // S06 — a otite (T5)
  brilho(b.s06.entra, "S06: entrada (shimmer-touch muito baixo)", -34.0, 1.04, 0.15),
  agua(b.s06.incha, "liquid-bubble", "S06: o inchaço (liquid-bubble, recorte de 0,3 s, baixo, outro início)", 0.3, -31.4, 0.4, 0.88),
  vidro(b.s06.texto, "S06: texto OTITE DE NADADOR (glass-hit baixo)", -30.5, 0.35, 0.5, 1.02),
  // S07 — coceira, dor e ouvido tampado (T6)
  brilho(b.s07.entra, "S07: o Palito entra (shimmer-touch baixo)", -32.8, 0.98, 0.04),
  clique(b.s07.coca, "S07: a coçada (camera-click, recorte de 0,12 s, bem baixo, outro início)", -32.0, 0.011, 0.12, 0.9),
  vidro(b.s07.coca + 0.13, "S07: texto COCEIRA (glass-hit baixo, outro recorte)", -31.0, 0.6, 0.35, 1.06),
  { t: b.s07.dor + F1, som: "heartbeat-single", pk: -31.4, dur: 0.35, ini: 0.02, vel: 0.92, nota: "S07: a dor (heartbeat-single, recorte baixo, mais lento)" },
  vidro(b.s07.dor + 0.13, "S07: texto DOR (glass-hit baixo, outro recorte)", -31.0, 0.22, 0.3, 0.95),
  vidro(b.s07.bate, "S07: troca para OUVIDO TAMPADO (glass-hit baixo, outro recorte)", -31.0, 0.12, 0.3, 1.08),
  // S08 — inclinar, puxar o lóbulo e deixar escorrer (T7)
  brilho(b.s08.entra, "S08: o Palito de perfil entra (shimmer-touch baixo)", -32.6, 0.94, 0.12),
  clique(b.s08.puxa, "S08: o puxão do lóbulo (camera-click, recorte de 0,12 s, bem baixo, outro início)", -32.4, 0.03, 0.12, 0.95),
  vidro(b.s08.texto, "S08: texto INCLINA + PUXA O LÓBULO (glass-hit baixo)", -30.5, 0.68, 0.5, 1.01),
  agua(b.s08.rompe, "liquid-bubble", "S08: a película rompendo (liquid-bubble, recorte de 0,2 s, bem baixo, outro início)", 0.2, -32.2, 0.7, 1.1),
  agua(b.s08.escorre, "water-drop-cave", "S08: 1ª gota escorrendo (water-drop-cave, recorte de 0,25 s, bem baixo)", 0.25, -32.0, 0.0, 1.0),
  agua(b.s08.ultimas, "water-drop-cave", "S08: as últimas gotas (water-drop-cave, recorte de 0,25 s, bem baixo, outro início e velocidade)", 0.25, -32.6, 0.01, 1.12),
  // S09 — a toalha por fora (T8)
  brilho(b.s09.entra, "S09: o Palito com a toalha entra (shimmer-touch baixo)", -32.5, 1.01, 0.18),
  brilho(b.s09.encosta, "S09: a toalha encostando (shimmer-touch baixo, outro início)", -32.8, 0.9, 0.3),
  vidro(b.s09.texto, "S09: texto TOALHA POR FORA (glass-hit baixo)", -30.5, 0.9, 0.5, 1.03),
  // S10 — o secador frio, de longe (T9)
  brilho(b.s10.entra, "S10: o secador entra (shimmer-touch baixo)", -32.6, 1.05, 0.08),
  vidro(b.s10.frio, "S10: a luz de frio (glass-hit, recorte de 0,15 s, bem baixo)", -33.0, 0.0, 0.15, 1.0),
  vidro(b.s10.linha, "S10: texto SECADOR FRIO, DE LONGE (glass-hit baixo)", -30.5, 0.68, 0.5, 0.98),
  sopro(b.s10.sopro, "whoosh-air", "S10: o sopro do secador (whoosh-air, recorte de 0,35 s, baixo)", 0.35, -32.0, 0.1, 1.04),
  // S11 — volta ao quadro 0 (T10, loop)
  agua(b.s11.entra, "water-splash", "S11: a saída da piscina (water-splash, recorte de 0,3 s, bem baixo)", 0.3, -32.4, 0.05, 1.0),
  sopro(b.s11.t10, "whoosh-transition", "S11: início de T10 (whoosh-transition baixo e curto)", 0.34, -33.5, 0.2, 1.05),
  vidro(b.s11.texto, "S11: texto LEMBRE: (glass-hit baixo)", -30.5, 0.68, 0.5, 0.98),
  clique(b.s11.chega, "S11: o cotonete na orelha (camera-click, recorte de 0,12 s, bem baixo, outro início)", -32.4, 0.02, 0.12, 1.08),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[agua] ambiência proibida: ${s.som}`);
  if (s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[agua] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[agua] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[agua] shimmer-whoosh só em 10,45 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[agua] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[agua] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[agua] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[agua] cliques com início/velocidade repetidos");
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[agua] recorte de água fora de 0,2–0,4 s: ${s.nota}`); });
}
