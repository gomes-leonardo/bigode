// Tempos do Short "úvula" ("Para que serve essa campainha na sua garganta?"), a 60 fps: 11 planos, 10 cortes duros nos
// quadros pedidos, 10 transições de câmera 3D contínuas (T1–T10, sem corte) e as batidas DENTRO dos planos, com os tempos
// do pedido (que saem do public/uvula/voice.json). SEM CTA. O último quadro (1619) É o quadro 0 (versão YouTube).
import vozJson from "../../../public/uvula/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1620; // 27,000 s (1620 = 2²·3⁴·5; períodos dos efeitos: 10, 15, 20, 30, 36, 45, 54, 60, 81, 90, 108, 135, 162, 180)
const TEXTOS = [
  "Tem algo pendurado na sua garganta.",
  "Quando você engole, ela sobe e tampa o caminho do nariz.",
  "Ela também fabrica saliva, e muita.",
  "Quem opera e perde ela pode ficar com a garganta seca.",
  "Num estudo com mamíferos, só dois babuínos tinham uma.",
  "Os cientistas ainda não sabem todos os motivos dela existir.",
  "Ela incha com alergia, infecção, ronco e desidratação.",
  "Inchou e ficou difícil respirar ou engolir? Pronto-socorro.",
  "Agora abre a boca no espelho e olha:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 77) throw new Error("[uvula] a fala tem 77 palavras");

// ---------- os 10 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [132, 324, 460, 655, 839, 938, 1037, 1244, 1366, 1472];
export const NP = CORTES.length + 1; // 11 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[uvula] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 10) throw new Error("[uvula] são 10 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 234, b: 313, plano: 2, nome: "guindaste subindo do fundo da boca até o caminho do nariz" },
  T2: { a: 376, b: 454, plano: 3, nome: "push-in lento até a ponta da úvula" },
  T3: { a: 542, b: 649, plano: 4, nome: "dolly para dentro da garganta, atravessando o vazio onde estava a úvula" },
  T4: { a: 704, b: 827, plano: 5, nome: "travelling lateral ao longo da fileira de pedestais da vitrine" },
  T5: { a: 878, b: 938, plano: 6, nome: "dolly lento da bancada até o painel de funções (termina no corte 938)" },
  T6: { a: 977, b: 1037, plano: 7, nome: "órbita de 40° em volta do pedestal do modelo de vidro (termina no corte 1037)" },
  T7: { a: 1128, b: 1244, plano: 8, nome: "dolly lento recuando para mostrar a úvula inchada (termina no corte 1244)" },
  T8: { a: 1315, b: 1366, plano: 9, nome: "push-in até o estreito do caminho do ar (termina no corte 1366)" },
  T9: { a: 1408, b: 1472, plano: 10, nome: "push-in em direção à porta de vidro que se abre (termina no corte 1472)" },
  T10: { a: 1519, b: 1619, plano: 11, nome: "push-in até o close do Palito de boca aberta (chega no quadro 1619, o último, = enquadramento do quadro 0; o pedido diz 1620, que é o quadro 0 do loop)" },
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
  s01: { acao: 0.05, balanca: 0.45, luz: 0.85, arregala: 1.25, sobe: 1.65, recua: 2.05 },
  s02: { entra: 2.25, gole: 2.68, sobe: 3.12, texto: 3.51, t1: 3.9, passa: 4.28, texto2: 4.72, para: 5.11 },
  s03: { entra: 5.45, gota1: 5.83, t2: 6.26, gotas: 6.64, texto: 7.02, pingam: 7.4 },
  s04: { entra: 7.72, encolhe: 8.14, param: 8.61, t3: 9.03, empalidece: 9.45, texto: 9.87, racha: 10.29, para: 10.71 },
  s05: { entra: 10.97, boca1: 11.35, t4: 11.73, tres: 12.12, bab1: 12.5, texto: 12.88, bab2: 13.26, pulsam: 13.65 },
  s06: { entra: 14.02, menta: 14.33, t5: 14.64, pulsa: 14.94, lupa: 15.25, texto: 15.55 },
  s07: { entra: 15.68, gira: 15.99, t6: 16.29, hip: 16.6, troca: 16.9, lupaSai: 17.2 },
  s08: { entra: 17.34, polen: 17.78, bact: 18.31, t7: 18.8, ronco: 19.23, copo: 19.88, pulsa: 20.42 },
  s09: { entra: 20.79, encosta: 21.17, setas: 21.54, t8: 21.92, apertam: 22.29, alerta: 22.66 },
  s10: { entra: 22.82, cruz: 23.14, t9: 23.47, texto: 23.79, porta: 24.12, luz: 24.45 },
  s11: { entra: 24.59, abre: 24.95, t10: 25.31, texto: 25.68, lanterna: 26.09, balanca: 26.45, gancho: 26.82 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: boca aberta, a úvula balançando, texto-gancho cheio", "s01.balanca": "a úvula balança mais e o contorno coral pulsa", "s01.luz": "a luz da lanterna varre a garganta", "s01.arregala": "o Palito arregala mais os olhos", "s01.sobe": "a úvula sobe um instante e volta a pender", "s01.recua": "o rosto recua de leve",
  "s02.entra": "o corte da cabeça entra (mola 0,8)", "s02.gole": "o gole de água entra na boca", "s02.sobe": "o palato e a úvula sobem", "s02.texto": "texto SOBE E TAMPA (menta) e a tampa menta fecha o nariz", "s02.t1": "T1 começa: a câmera sobe até o nariz", "s02.passa": "a água passa por baixo e desce pela garganta", "s02.texto2": "texto troca para O NARIZ e a tampa abre de novo", "s02.para": "a câmera para olhando o caminho do nariz livre",
  "s03.entra": "o macro da úvula entra (mola 0,8)", "s03.gota1": "a primeira gotinha se forma e escorre", "s03.t2": "T2 começa: a câmera avança", "s03.gotas": "mais gotinhas saem, uma depois da outra", "s03.texto": "texto FABRICA SALIVA (menta)", "s03.pingam": "as gotinhas pingam na língua",
  "s04.entra": "o plano entra deslizando (mola 0,8)", "s04.encolhe": "a úvula encolhe e sai de cena", "s04.param": "as gotinhas de saliva param", "s04.t3": "T3 começa: a câmera avança para dentro", "s04.empalidece": "a mucosa empalidece (rampa de 12 quadros)", "s04.texto": "texto GARGANTA SECA (coral)", "s04.racha": "rachadinhas finas aparecem e as poeirinhas sobem", "s04.para": "a câmera para no fundo seco",
  "s05.entra": "a vitrine entra deslizando (mola 0,8) com o zoom-punch único", "s05.boca1": "o feixe ilumina a primeira boca: vazia", "s05.t4": "T4 começa: a câmera desliza ao longo da fileira", "s05.tres": "o feixe ilumina mais três bocas: vazias", "s05.bab1": "o feixe chega ao primeiro babuíno: a úvula minúscula acende", "s05.texto": "texto SÓ DOIS BABUÍNOS (menta)", "s05.bab2": "o segundo babuíno acende a sua úvula", "s05.pulsam": "os dois anéis menta pulsam",
  "s06.entra": "a bancada entra (mola 0,8)", "s06.menta": "os dois quadros menta acendem", "s06.t5": "T5 começa: a câmera avança para o painel", "s06.pulsa": "os quadros vazios coral começam a pulsar", "s06.lupa": "a lupa passa sobre o painel", "s06.texto": "texto AINDA NÃO SABEMOS TUDO (coral)",
  "s07.entra": "o ângulo novo entra (mola 0,8)", "s07.gira": "o modelo de vidro gira devagar", "s07.t6": "T6 começa: a câmera orbita o pedestal", "s07.hip": "um quadro vazio acende em tracejado menta", "s07.troca": "o quadro apaga e outro acende", "s07.lupaSai": "a lupa sobe e sai de quadro",
  "s08.entra": "a garganta entra (mola 0,8), a úvula normal", "s08.polen": "o pólen bate e a úvula incha um degrau, texto ALERGIA", "s08.bact": "a bactéria bate: outro degrau, texto INFECÇÃO", "s08.t7": "T7 começa: a câmera recua devagar", "s08.ronco": "as ondas de ronco batem: outro degrau, texto RONCO", "s08.copo": "o copo vazio passa: último degrau, texto DESIDRATAÇÃO", "s08.pulsa": "a úvula inchada pulsa em coral",
  "s09.entra": "o corte entra (mola 0,8)", "s09.encosta": "a úvula inchada encosta na língua", "s09.setas": "as setas menta de ar entram e o texto DIFÍCIL RESPIRAR OU ENGOLIR? estala", "s09.t8": "T8 começa: a câmera avança para o estreito", "s09.apertam": "as setas ficam apertadas e fracas", "s09.alerta": "o pulso coral de alerta acende no estreito",
  "s10.entra": "a fachada entra deslizando (mola 0,8)", "s10.cruz": "a cruz menta acende (rampa de 8 quadros)", "s10.t9": "T9 começa: a câmera avança para a porta", "s10.texto": "texto PRONTO-SOCORRO (menta)", "s10.porta": "a porta de vidro desliza e abre", "s10.luz": "a luz quente sai pela porta",
  "s11.entra": "o Palito inteiro entra em quadro deslizando (mola 0,8)", "s11.abre": "ele inclina a cabeça e abre a boca", "s11.t10": "T10 começa: a câmera avança em direção ao rosto", "s11.texto": "texto ABRE A BOCA E OLHA (menta)", "s11.lanterna": "a lanterna acende dentro da boca", "s11.balanca": "a úvula balança no fundo", "s11.gancho": "o texto-gancho surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[uvula] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[uvula] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["O QUE É ISSO", "NA GARGANTA?"];
/** closes de rosto (S01, S11 fim): legenda em y 1500–1600 (centro 1550); Palito inteiro (S11 começo): y 1380–1490
 *  (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = TRANS.T10.a;
/** a legenda da S11 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 11) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  return 1250;
};

// ---------- trilha: marcos da música (scripts/som_uvula.py) ----------
export const PAYOFF = TS(5); // 10,917 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), abafa: 10.32, payoff: PAYOFF, calma: PAYOFF + 2.0, d2: TS(6), a3: TS(8), loop: TS(11) };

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
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.12, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30.5, ini?: number, dur = 0.6, vel?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur, ini, vel });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -32.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const agua = (t: number, som: string, nota: string, dur = 0.2, pk = -30.5, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  { t: 0, som: "impact-heartbeat", pk: -33.0, dur: 0.3, ini: 0.0, pb: 2200, forte: true, nota: "S01: quadro 0 (impact-heartbeat, só os primeiros 0,3 s, bem baixo, passa-baixa 2200 Hz)" },
  brilho(b.s01.luz, "S01: a luz da lanterna varrendo (shimmer-touch baixo)", -33.0, 1.02, 0.02),
  agua(b.s01.sobe, "water-bubble", "S01: a úvula subindo (water-bubble, recorte de 0,2 s, bem baixo)", 0.2, -31.8, 0.0, 1.05),
  // S02 — corte lateral da cabeça (T1)
  brilho(b.s02.entra, "S02: o corte da cabeça entra (baixo)", -32.5, 0.97, 0.06),
  agua(b.s02.gole, "water-bubble", "S02: o gole (water-bubble, recorte de 0,3 s, baixo, outro início)", 0.3, -31.2, 0.04, 0.94),
  vidro(b.s02.texto, "S02: texto SOBE E TAMPA (glass-hit baixo)", -30.5, 0.05), brilho(b.s02.texto, "S02: a tampa menta fecha (shimmer-touch baixo)", -33.4, 1.08, 0.2),
  vidro(b.s02.texto2, "S02: troca para O NARIZ (glass-hit baixo, outro recorte)", -31.0, 0.3, 0.5, 0.96),
  // S03 — saliva (T2)
  brilho(b.s03.entra, "S03: o macro entra (muito baixo)", -34.0, 1.03, 0.1),
  agua(b.s03.gota1, "water-drop-cave", "S03: a 1ª gotinha (water-drop-cave, recorte de 0,25 s, bem baixo)", 0.25, -31.6, 0.0, 1.0),
  agua(b.s03.gotas, "liquid-bubble", "S03: as gotinhas saindo (liquid-bubble, recorte de 0,3 s, baixo)", 0.3, -31.4, 0.1, 0.96),
  vidro(b.s03.texto, "S03: texto FABRICA SALIVA (glass-hit baixo)", -30.5, 0.18, 0.5, 1.04),
  // S04 — garganta seca (T3)
  brilho(b.s04.encolhe, "S04: a úvula saindo (shimmer-touch baixo)", -33.0, 0.92, 0.06),
  { t: b.s04.empalidece + F1, som: "rumble-bass", pk: -32.0, dur: 0.3, ini: 0.0, pb: 900, forte: true, nota: "S04: a mucosa empalidecendo (rumble-bass, só os primeiros 0,3 s, bem baixo)" },
  vidro(b.s04.texto, "S04: texto GARGANTA SECA (glass-hit baixo)", -30.5, 0.62),
  // S05 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música e a vitrine (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  vidro(b.s05.boca1, "S05: 1ª boca iluminada (glass-hit, recorte de 0,15 s, bem baixo)", -33.0, 0.0, 0.15),
  brilho(b.s05.bab1, "S05: a 1ª úvula acende (shimmer-touch baixo)", -32.4, 1.0, 0.12),
  vidro(b.s05.texto, "S05: texto SÓ DOIS BABUÍNOS (glass-hit baixo)", -30.5, 0.42, 0.5, 0.97),
  brilho(b.s05.bab2, "S05: a 2ª úvula acende (shimmer-touch baixo, outro recorte)", -32.6, 1.07, 0.3),
  // S06 — painel (T5)
  brilho(b.s06.entra, "S06: a bancada entra (muito baixo)", -34.2, 0.95, 0.08),
  vidro(b.s06.menta, "S06: os dois quadros menta (glass-hit, recorte de 0,2 s, baixo)", -32.6, 0.12, 0.2, 1.02),
  clique(b.s06.lupa, "S06: a lupa passando (camera-click, recorte de 0,12 s, bem baixo)", -32.4, 0.004, 0.12, 1.0),
  vidro(b.s06.texto, "S06: texto AINDA NÃO SABEMOS TUDO (glass-hit baixo)", -30.5, 0.8),
  // S07 — os quadros vazios (T6)
  brilho(b.s07.entra, "S07: o ângulo novo (muito baixo)", -34.0, 1.04, 0.15),
  vidro(b.s07.hip, "S07: o quadro tracejado acende (glass-hit, recorte de 0,2 s, baixo)", -32.8, 0.35, 0.2, 0.95),
  vidro(b.s07.troca, "S07: o outro quadro acende (glass-hit, recorte de 0,2 s, baixo, outro início)", -33.0, 0.22, 0.2, 1.06),
  // S08 — a úvula incha (T7)
  brilho(b.s08.entra, "S08: a garganta entra (muito baixo)", -34.0, 0.98, 0.04),
  agua(b.s08.polen, "water-bubble", "S08: o pólen bate (water-bubble, recorte de 0,25 s, baixo)", 0.25, -31.0, 0.08, 1.08),
  vidro(b.s08.bact, "S08: a bactéria bate (glass-hit baixo)", -31.0, 0.55, 0.45, 0.92),
  { t: b.s08.ronco + F1, som: "rumble-bass", pk: -32.5, dur: 0.3, ini: 0.0, pb: 700, forte: true, vel: 0.9, nota: "S08: as ondas de ronco (rumble-bass, só os primeiros 0,3 s, bem baixo, mais lento)" },
  agua(b.s08.copo, "water-drop-cave", "S08: a gota do copo (water-drop-cave, recorte de 0,25 s, baixo, outro início)", 0.25, -31.2, 0.02, 1.1),
  // S09 — o estreito do ar (T8)
  { t: b.s09.entra + F1, som: "heartbeat-single", pk: -31.0, dur: 0.35, ini: 0.0, nota: "S09: o corte entra (heartbeat-single, recorte de 0,35 s, baixo)" },
  sopro(b.s09.setas, "whoosh-windy", "S09: o ar entrando (whoosh-windy, recorte de 0,3 s, bem baixo)", 0.3, -33.5, 0.55, 1.05),
  { t: b.s09.alerta + F1, som: "heartbeat-single", pk: -31.4, dur: 0.35, ini: 0.0, vel: 0.92, nota: "S09: o pulso coral (heartbeat-single, recorte de 0,35 s, baixo, mais lento)" },
  // S10 — pronto-socorro (T9)
  brilho(b.s10.cruz, "S10: a cruz acendendo (shimmer-touch baixo)", -32.3, 0.98, 0.15),
  vidro(b.s10.texto, "S10: texto PRONTO-SOCORRO (glass-hit baixo)", -30.5, 0.68),
  agua(b.s10.porta, "shower-door-slide", "S10: a porta deslizando (shower-door-slide, recorte de 0,3 s, baixo)", 0.3, -31.4, 0.1, 1.04),
  // S11 — abre a boca no espelho (T10, loop)
  brilho(b.s11.entra, "S11: o Palito entra (baixo)", -32.5, 1.01, 0.18), sopro(b.s11.t10, "whoosh-transition", "S11: início de T10 (whoosh-transition baixo e curto)", 0.34, -33.5, 0.2, 1.05),
  vidro(b.s11.texto, "S11: texto ABRE A BOCA E OLHA (glass-hit baixo)", -30.5, 0.9, 0.5, 1.03), brilho(b.s11.lanterna, "S11: a lanterna acende (shimmer-touch baixo)", -33.0, 0.94, 0.24),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[uvula] ambiência proibida: ${s.som}`);
  if (s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[uvula] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[uvula] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[uvula] shimmer-whoosh só em 10,92 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[uvula] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[uvula] clique fora de 0,1–0,15 s"); });
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[uvula] recorte de água fora de 0,2–0,4 s: ${s.nota}`); });
}
