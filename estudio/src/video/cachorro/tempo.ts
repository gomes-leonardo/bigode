// Tempos do Short "cachorro" ("Por que o cachorro escolhe a SUA cama?"): TUDO sai de public/cachorro/voice.json (narração
// do Yuri) pelo kit (src/kit/lib/voz.ts). 19 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; sub-cortes e auges caem no t0 de palavras. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: o mesmo quarto bege, câmera na altura dos olhos do cachorro, a caminha dele (vazia)
// e a sua cama (desfeita). Cores reservadas: CORAL = o cheiro de VOCÊ; MENTA = o cheiro DELE.
import vozJson from "../../../public/cachorro/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1716; // 57,200 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
export const T1 = (id: number) => voz.linha(id).t1;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

const ids = Array.from({ length: 19 }, (_, i) => i + 1);
export type IdPlano = `p${string}`;
export const PLANOS: Record<IdPlano, number> = Object.fromEntries(ids.map((i) => [`p${String(i).padStart(2, "0")}`, i === 1 ? 0 : c(T(i))]));
export const ORDEM = Object.keys(PLANOS) as IdPlano[];
export const planoEm = (f: number): IdPlano => {
  let k: IdPlano = "p01";
  ORDEM.forEach((id) => { if (f >= fr(PLANOS[id])) k = id; });
  return k;
};
/** início (s) do plano da linha n */
export const PL = (n: number) => PLANOS[`p${String(n).padStart(2, "0")}`];

// ---------- sub-cortes (s): sempre 2 quadros antes do t0 de uma palavra ----------
export const SUB = {
  alto1: c(P(1, 3)), patas1: c(P(1, 5)), relogio1: c(P(1, 9)),          // dois | Ele | sua
  osso2: c(P(2, 4)), olha2: c(P(2, 7)),                                 // ali | macia
  fung2: c(P(4, 4)), fung3: c(P(4, 5)),                                 // lençol, | devagar.
  mapa5: c(P(5, 5)),                                                    // enxergar.
  rel9: c(P(9, 5)), cima9: c(P(9, 6)),                                  // horas | depois
  aereo10: c(P(10, 4)),                                                 // se (enrola)
  perto11: c(P(11, 4)), cheira11: c(P(11, 7)),                          // cérebro | cheirando
  area12: c(P(12, 6)),                                                  // acendeu
  baixo13: c(P(13, 6)),                                                 // mandar
  enrola17: c(P(17, 6)),                                                // mais
  abraco18: c(P(18, 7)),                                                // abraço
} as const;

// ---------- momentos de ação (s) ----------
export const M = {
  salto: P(1, 2), pouso: P(1, 4),                                       // decola em "faz", aterrissa em "minutos."
  amassa: [P(1, 5), P(1, 7), P(1, 8)],                                  // as patas afundam no lençol
  x: P(3, 3),                                                           // o X cai em "passa"
  fungadas: [P(4, 2), P(4, 4), P(4, 5)],                                // cheira | lençol, | devagar.
  pontos6: [P(6, 3), P(6, 4), P(6, 4) + 0.24, P(6, 6), P(6, 6) + 0.27, P(6, 8)], // seis … nariz.
  cascata: [P(7, 3), P(7, 9)], punch7: P(7, 9),                         // cento → trezentos
  etiquetas: [P(8, 5), P(8, 7), P(8, 9)],                               // suor, | pele, | shampoo.
  sobe: P(10, 2), gira: P(10, 5), afunda: P(10, 7), envolve: P(10, 9),  // sobe | enrola | lugar | cheiroso.
  passadas: [P(11, 2), P(11, 6)], amostra: P(11, 7),                    // escaneou | cachorros | cheirando
  gaze: P(12, 1), fio12: P(12, 5), acende: P(12, 6), pulsa: P(12, 8),   // cheiro | conhecida | acendeu | área
  coroa: P(13, 2), balao: P(13, 5),                                     // achava | queria
  racha: P(14, 2), po: P(14, 3), carimbo: P(14, 5),                     // cientistas | sabem | não
  vira: P(15, 1), push: P(15, 3),                                       // só | ficar
  funga17: P(17, 2), fio17: P(17, 4), enrola: P(17, 7),                 // fica | lugar | cheira
  revela: P(18, 0), encaixa: P(18, 4), aperta: P(18, 7),                // Pra | cama | abraço
  porta: P(19, 2), fecha: P(19, 4), alerta: P(19, 5), arranca: P(19, 7), // sai | novo. | Ele | sabe
} as const;

export const GANCHO = { texto: "POR QUE NA SUA CAMA?", ate: PL(2) };
export const SAIU = { texto: "SAIU HÁ 00:02", ate: PL(2) };
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "MACIA", de: P(2, 1), ate: P(2, 4) },
  { texto: "MACIA · LIMPA", de: P(2, 4), ate: P(2, 9) },
  { texto: "MACIA · LIMPA · VAZIA", de: P(2, 9), ate: PL(3) },
  { texto: "PASSOU DIRETO", de: M.x, ate: PL(4) },
  { texto: "CHEIRAR = ENXERGAR", de: P(5, 2), ate: PL(6) },
  { texto: "VOCÊ: 6 MILHÕES", de: P(6, 3), ate: PL(7) },
  { texto: "ELE: 125 A 300 MILHÕES", de: P(7, 3), ate: PL(8) },
  { texto: "HORAS DEPOIS", de: P(9, 5), ate: PL(10) },
  { texto: "ESTUDO COM RESSONÂNCIA", de: P(11, 1), ate: PL(12) },
  { texto: "ÁREA DO PRAZER", de: M.pulsa, ate: PL(13) },
  { texto: "ELE MANDA NA CASA", de: M.balao, ate: PL(14) },
  { texto: "VOCÊ AINDA NÃO VOLTOU", de: PL(16), ate: PL(17) },
  { texto: "A CAMA CHEIRA A VOCÊ", de: M.encaixa, ate: PL(19) },
];

// ---------- trilha (scripts/som_cachorro.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(4), PL(8), PL(11)], cai: PL(16), revela: M.revela, loop: PL(19) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const corte = (t: number, i: number, nota: string, vol = 0.18, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % WH.length], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)` });
const passos = (t0: number, t1: number, nota: string, vol = 0.12): Sfx[] => {
  const out: Sfx[] = []; let t = t0, i = 0;
  while (t < t1) { out.push({ t, som: i % 2 ? "footstep-grass-heavy" : "footstep-grass", vol: vol * (0.8 + 0.4 * ((i * 7) % 5) / 4), nota: `${nota} (pata ${i + 1})`, dur: 0.14 }); t += [0.11, 0.16, 0.09, 0.18, 0.13][i % 5]; i++; }
  return out;
};
export const SFX: Sfx[] = [
  { t: 0, som: "whoosh-air", vol: 0.24, nota: "frame 0: o cachorro cruza o quadro correndo" }, ...passos(0.02, M.salto, "corrida no piso"),
  { t: M.salto, som: "whoosh-arrow", vol: 0.2, nota: "faz: ele salta" }, corte(SUB.alto1, 1, "plano alto: ele no ar"),
  { t: M.pouso, som: "footstep-grass-heavy", vol: 0.4, nota: "minutos: aterrissa na cama" }, { t: M.pouso + 0.03, som: "rumble-bass", vol: 0.16, nota: "o colchão afunda e o travesseiro quica", dur: 0.7 },
  corte(SUB.patas1, 2, "close das patas"), ...M.amassa.map((t, i): Sfx => ({ t, som: "footsteps-snow", vol: 0.2, nota: `as patas afundam no lençol ${i + 1}`, dur: 0.25, ini: 0.4 * i })),
  corte(SUB.relogio1, 3, "o relógio da parede"), { t: P(1, 10), som: "camera-click", vol: 0.24, nota: "cama: o relógio marca 08:02" },
  corte(PL(2), 4, "a caminha dele"), { t: P(2, 1), som: "shimmer-touch", vol: 0.18, nota: "caminha: MACIA" }, corte(SUB.osso2, 5, "o osso de brinquedo", 0.14), { t: P(2, 4), som: "camera-click", vol: 0.2, nota: "ali: LIMPA (o osso)" },
  corte(SUB.olha2, 0, "ele olha a caminha por cima do ombro", 0.14), { t: P(2, 9), som: "heartbeat-single", vol: 0.24, nota: "vazia: VAZIA" },
  corte(PL(3), 1, "replay visto de cima"), { t: PL(3), som: "riser-short", vol: 0.14, nota: "replay em câmera lenta: a trajetória se desenha", dur: 0.95 }, ...passos(P(3, 0), M.x - 0.1, "replay lento: passadas", 0.06),
  { t: M.x, som: "impact-movie", vol: 0.42, nota: "passa: o X cai na caminha", dur: 0.7 },
  corte(PL(4), 2, "o focinho no lençol"), ...M.fungadas.map((t, i): Sfx => ({ t, som: "whoosh-air", vol: 0.2, nota: `fungada ${i + 1}`, dur: 0.28, ini: 0.05 })),
  corte(SUB.fung2, 3, "sub-corte: outro ângulo do focinho", 0.1), corte(SUB.fung3, 4, "sub-corte: as narinas de frente", 0.1),
  corte(PL(5), 5, "o quarto escurece"), { t: P(5, 2), som: "rumble-bass", vol: 0.2, nota: "cheirar: o quarto escurece em volta", dur: 1.2 }, { t: P(5, 2) + 0.1, som: "shimmer-touch", vol: 0.16, nota: "as primeiras manchas de cheiro acendem" },
  corte(SUB.mapa5, 0, "o mapa de cheiros visto de cima", 0.14), { t: P(5, 5), som: "shimmer-whoosh", vol: 0.24, nota: "enxergar: o mapa de cheiros inteiro" },
  corte(PL(6), 1, "os dois narizes"), ...M.pontos6.map((t, i): Sfx => ({ t, som: "camera-click", vol: 0.16 + 0.01 * i, nota: `sensor ${i + 1} de 6 acende (1 ponto = 1 milhão)`, dur: 0.09 })),
  corte(PL(7), 2, "o nariz dele toma a tela", 0.2, "whoosh-tunnel"), { t: M.cascata[0], som: "riser-synth", vol: 0.12, nota: "cento e vinte e cinco: os pontos caem em cascata", dur: 1.5, ini: 1 },
  ...[0, 1, 2, 3, 4, 5, 6].map((i): Sfx => ({ t: M.cascata[0] + i * 0.19, som: "camera-click", vol: 0.08, nota: `cascata de sensores ${i + 1}`, dur: 0.06 })),
  { t: M.punch7, som: "impact-movie", vol: 0.36, nota: "trezentos: a grade enche a tela", dur: 0.9 }, { t: P(7, 10), som: "shimmer-whoosh", vol: 0.16, nota: "milhões: 300 MI" },
  corte(PL(8), 3, "de volta ao lençol"), ...M.etiquetas.map((t, i): Sfx => ({ t, som: "shimmer-touch", vol: 0.22, nota: `etiqueta ${["SUOR", "PELE", "SHAMPOO"][i]}` })), { t: P(8, 3), som: "whoosh-windy", vol: 0.1, nota: "sente: os fios de cheiro sobem", dur: 1.2 },
  corte(PL(9), 4, "time-lapse da cama"), { t: PL(9), som: "riser-short", vol: 0.18, nota: "time-lapse: o relógio dispara", dur: 2.4 }, corte(SUB.rel9, 5, "o relógio girando", 0.14),
  ...[0, 1, 2, 3, 4].map((i): Sfx => ({ t: P(9, 5) + i * 0.085, som: "camera-click", vol: 0.1, nota: `horas: tique ${i + 1}`, dur: 0.05 })), corte(SUB.cima9, 0, "a mancha de cheiro vista de cima", 0.14), { t: P(9, 9), som: "shimmer-touch", vol: 0.16, nota: "sai: 18:00 e a mancha continua" },
  corte(PL(10), 1, "ele sobe na cama"), { t: M.sobe, som: "footstep-grass-heavy", vol: 0.34, nota: "sobe: pula na cama" }, corte(SUB.aereo10, 2, "câmera aérea girando", 0.2, "whoosh-swoosh"),
  { t: M.gira, som: "footsteps-snow", vol: 0.2, nota: "enrola: gira sobre o lençol", dur: 0.6 }, { t: M.afunda, som: "footstep-grass-heavy", vol: 0.26, nota: "lugar: afunda no ponto mais cheiroso" }, { t: M.envolve, som: "shimmer-whoosh", vol: 0.2, nota: "cheiroso: o cheiro envolve o focinho" },
  corte(PL(11), 3, "o scanner", 0.2, "whoosh-tunnel"), { t: PL(11), som: "rumble-bass", vol: 0.12, nota: "o scanner ligado (grave)", dur: 3.6 }, { t: M.passadas[0], som: "whoosh-tunnel", vol: 0.12, nota: "escaneou: o anel passa (1)", dur: 0.8 },
  corte(SUB.perto11, 4, "dentro do tubo", 0.12), { t: M.passadas[1], som: "whoosh-tunnel", vol: 0.12, nota: "cachorros: o anel passa (2)", dur: 0.8 }, corte(SUB.cheira11, 5, "a amostra de cheiro", 0.12), { t: M.amostra, som: "shimmer-touch", vol: 0.2, nota: "cheirando: a amostra chega ao nariz" },
  corte(PL(12), 0, "o cérebro em fatia"), { t: M.gaze, som: "shimmer-whoosh", vol: 0.16, nota: "cheiro: a gaze aparece na frente do nariz" }, { t: M.fio12, som: "whoosh-arrow", vol: 0.14, nota: "conhecida: o cheiro entra" },
  corte(SUB.area12, 1, "a área de perto", 0.12), { t: M.acende, som: "impact-heartbeat", vol: 0.4, nota: "acendeu: a área acende", dur: 0.9 }, { t: M.pulsa, som: "heartbeat-single", vol: 0.3, nota: "área: pulsa" }, { t: P(12, 10), som: "heartbeat-single", vol: 0.3, nota: "prazer: pulsa" },
  corte(PL(13), 2, "virada: o mito"), { t: PL(13), som: "impact-epic", vol: 0.3, nota: "VIRADA", dur: 1.2 }, { t: M.coroa, som: "shimmer-touch", vol: 0.22, nota: "achava: a coroa aparece" }, { t: M.balao, som: "camera-click", vol: 0.22, nota: "queria: o balão de pensamento" },
  corte(SUB.baixo13, 3, "câmera baixa", 0.14), { t: P(13, 6), som: "rumble-bass", vol: 0.2, nota: "mandar: ele visto de baixo", dur: 0.9 },
  corte(PL(14), 4, "a coroa racha"), { t: M.racha, som: "glass-break", vol: 0.2, nota: "cientistas: a coroa racha", dur: 0.7 }, { t: M.po, som: "footsteps-stones", vol: 0.16, nota: "sabem: a coroa vira pó", dur: 0.5 }, { t: M.po + 0.12, som: "camera-click", vol: 0.2, nota: "o balão estoura" },
  { t: M.carimbo, som: "impact-movie", vol: 0.44, nota: "não: o carimbo MITO cai", dur: 0.8 }, { t: M.carimbo + 0.02, som: "glass-hit", vol: 0.14, nota: "carimbo (estalo)", dur: 0.25 },
  corte(PL(15), 5, "ele olha a porta"), { t: M.vira, som: "whoosh-swoosh", vol: 0.14, nota: "só: vira a cabeça, orelhas em pé" }, { t: M.push, som: "riser-short", vol: 0.12, nota: "ficar: a câmera chega ao olho", dur: 1.4 }, { t: P(15, 6), som: "heartbeat-single", vol: 0.26, nota: "você: a porta no olho dele" },
  corte(PL(16), 0, "plano largo: a porta fechada", 0.2, "whoosh-tunnel"), { t: P(16, 3), som: "heartbeat-single", vol: 0.22, nota: "está: 18:00, ninguém" },
  corte(PL(17), 1, "de cima: o focinho no lençol", 0.12), { t: M.funga17, som: "whoosh-air", vol: 0.18, nota: "fica: respira fundo", dur: 0.5, ini: 0.05 }, { t: M.fio17, som: "shimmer-touch", vol: 0.14, nota: "lugar: o fio de cheiro entra" },
  corte(SUB.enrola17, 2, "ele se enrola", 0.1), { t: M.enrola, som: "footsteps-snow", vol: 0.18, nota: "cheira: se enrola no lugar do travesseiro", dur: 0.7 },
  { t: M.revela, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o cheiro desenha um abraço (o hit mais alto)" }, { t: M.revela + 0.08, som: "shimmer-whoosh", vol: 0.24, nota: "os braços se desenham" },
  { t: M.encaixa, som: "shimmer-touch", vol: 0.2, nota: "cama: ele se encaixa" }, corte(SUB.abraco18, 3, "o abraço inteiro", 0.12), { t: M.aperta, som: "impact-heartbeat", vol: 0.26, nota: "abraço: aperta", dur: 0.8 },
  corte(PL(19), 4, "manhã de novo", 0.22), { t: P(19, 1), som: "footsteps-stones", vol: 0.1, nota: "você: seus passos saindo", dur: 0.9 }, { t: M.fecha, som: "footstep-grass-heavy", vol: 0.3, nota: "novo: a porta fecha" }, { t: M.fecha + 0.04, som: "camera-click", vol: 0.22, nota: "o trinco" },
  { t: M.arranca, som: "whoosh-air", vol: 0.22, nota: "sabe: ele arranca (loop)" }, ...passos(M.arranca + 0.05, DURACAO / FPS - 0.05, "corrida (loop)"),
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)),
  E(M.salto, "estado", "salta"), E(M.pouso, "zoom-punch", "aterrissa"), ...M.amassa.map((t) => E(t, "estado", "pata afunda")), E(P(1, 10), "numero", "08:02"),
  ...TEXTOS.map((x) => E(x.de, "entra", x.texto)), ...M.fungadas.map((t) => E(t, "estado", "fungada")), E(P(5, 2), "estado", "escurece"), E(P(5, 3), "estado", "manchas"),
  ...M.pontos6.map((t) => E(t, "numero", "ponto")), E(M.cascata[0], "estado", "cascata"), E(P(7, 5), "numero", "125"), E(P(7, 7), "estado", "cascata 2"), E(M.punch7, "zoom-punch", "300"),
  E(P(8, 1), "estado", "órbita"), E(P(8, 3), "estado", "fios sobem"), ...M.etiquetas.map((t) => E(t, "entra", "etiqueta")), E(P(9, 1), "estado", "relógio dispara"), E(P(9, 3), "estado", "luz cruza"), E(P(9, 9), "numero", "18:00"),
  E(M.sobe, "estado", "sobe"), E(M.gira, "estado", "gira"), E(M.afunda, "estado", "afunda"), E(M.envolve, "estado", "cheiro envolve"),
  ...M.passadas.map((t) => E(t, "estado", "anel passa")), E(M.amostra, "entra", "amostra"), E(M.gaze, "entra", "gaze"), E(P(12, 4), "estado", "fio"), E(M.fio12, "estado", "entra"), E(M.acende, "zoom-punch", "acende"), E(P(12, 10), "estado", "pulsa"),
  E(M.coroa, "entra", "coroa"), E(M.racha, "estado", "racha"), E(M.po, "estado", "pó"), E(M.carimbo, "zoom-punch", "MITO"), E(M.vira, "estado", "vira"), E(M.push, "estado", "push-in"), E(P(15, 6), "estado", "olho"),
  E(P(16, 1), "estado", "luz cai"), E(P(16, 3), "numero", "18:00"), E(M.funga17, "estado", "funga"), E(M.fio17, "estado", "fio"), E(M.enrola, "estado", "enrola"),
  E(M.revela, "zoom-punch", "abraço"), E(P(18, 2), "estado", "braços"), E(M.aperta, "estado", "aperta"), E(P(19, 0), "numero", "08:00"), E(M.porta, "estado", "porta"), E(M.fecha, "estado", "fecha"), E(M.alerta, "estado", "orelhas"), E(M.arranca, "estado", "arranca"), E(P(19, 9), "estado", "quadro do frame 0"),
];
