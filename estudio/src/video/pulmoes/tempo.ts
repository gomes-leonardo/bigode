// Tempos do Short "pulmoes" ("O que acontece se você SEGURAR a respiração?"): TUDO sai de public/pulmoes/voice.json
// (narração do Yuri) pelo kit (src/kit/lib/voz.ts). 20 planos, um por fala: o plano da linha N entra 2 quadros antes do
// t0 da linha N; sub-cortes e auges caem no t0 (ou t1) de palavras. Nunca segundo chutado.
// Constantes: cronômetro grande no topo em TEMPO REAL do vídeo + dois medidores laterais (O2 azul-claro, CO2 coral).
// SEM CTA em ponto nenhum. O último quadro emenda no frame 0.
import vozJson from "../../../public/pulmoes/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1722; // 57,400 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
/** t1 da i-ésima palavra da linha id */
export const P1 = (id: number, i: number) => VOZ[id - 1].palavras[i].t1;
const c = (s: number) => Math.max(0, s - 2 / FPS);
const cl = (x: number) => Math.min(1, Math.max(0, x));

const ids = Array.from({ length: 20 }, (_, i) => i + 1);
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
export const TL = DURACAO / FPS;

/** os três solavancos do diafragma (L14): "solavancos" (t0), fim de "solavancos" (t1) e "diafragma." (t0) */
export const SOLAVANCOS = [P(14, 3), P1(14, 3), P(14, 5)];

// ---------- sub-cortes (s): sempre 2 quadros antes de uma palavra ----------
export const SUB = {
  dolly1: c(P(1, 2)), med1: c(P(1, 4)),                                  // e (segura) | O (relógio)
  agua2: c(P(2, 3)), volta2: c(P(2, 7)),                                 // e (nunca) | dentro
  cacho3: c(P(3, 3)),                                                    // cheios
  parede4: c(P(4, 4)), capilar4: c(P(4, 7)),                             // passa | sangue.
  mao5: c(P(5, 5)), cerebro5: c(P(5, 6)), perna5: c(P(5, 8)),            // oxigênio | pro | inteiro.
  usa6: c(P(6, 2)), solta6: c(P(6, 5)), residuo6: c(P(6, 8)),            // usa | e (solta) | resíduo.
  veia7: c(P(7, 4)),                                                     // gás
  sai8: c(P(8, 2)), lado8: c(P(8, 6)),                                   // sai | quando
  porta9: c(P(9, 3)),                                                    // saída
  enche10: c(P(10, 3)), seg10: c(P(10, 5)),                              // só | segundo
  anel11: c(P(11, 4)),                                                   // tem
  fluxo12: c(P(12, 2)), frente12: c(P(12, 4)), ondas12: c(P(12, 6)),     // gás | mais | alarme
  peito13: c(P(13, 4)),                                                  // respirar.
  j1: c(SOLAVANCOS[0]), j2: c(SOLAVANCOS[1]), j3: c(SOLAVANCOS[2]),      // um corte por solavanco
  lado15: c(P(15, 3)), perto15: c(P(15, 4)),                             // respirando | sem
  porta18: c(P(18, 2)), placa18: c(P(18, 5)), lado18: c(P(18, 9)),       // soltou | quase | falta
  abre19: c(P(19, 2)),                                                   // carbônico
} as const;

// ---------- momentos de ação (s) ----------
export const M = {
  fundo: P(1, 1), segura: P(1, 3), relogio: P(1, 5), ja: P(1, 6), comecou: P(1, 7),
  solta2: P(2, 0), precisar: P(2, 2), nunca: P(2, 4), isso: P(2, 6), dentro2: P(2, 7), agua: P(2, 9),
  pulmoes3: P(3, 1), cheios: P(3, 3), ar3: P(3, 5),
  dentro4: P(4, 1), oxi4: P(4, 3), passa: P(4, 4), sangue4: P(4, 7),
  sangue5: P(5, 2), leva: P(5, 3), oxi5: P(5, 5), pro5: P(5, 6), inteiro: P(5, 8),
  celula: P(6, 1), usa: P(6, 2), oxi6: P(6, 4), solta6: P(6, 6), residuo: P(6, 8),
  residuo7: P(7, 1), gas7: P(7, 4), carbonico7: P(7, 5),
  sai: P(8, 2), ar8: P(8, 5), respira8: P(8, 8),
  agora9: P(9, 1), saida: P(9, 3), fechada: P(9, 5),
  gas10: P(10, 1), so: P(10, 3), sobe: P(10, 4), seg10a: P(10, 5), seg10b: P(10, 7),
  cerebro: P(11, 3), tem11: P(11, 4), sensor: P(11, 6), ele11: P(11, 8),
  mais12a: P(12, 1), gas12: P(12, 2), mais12b: P(12, 4), alarme: P(12, 6), apita: P(12, 7),
  aparece: P(13, 0), vontade: P(13, 2), respirar: P(13, 4),
  depois: P(14, 0), vem: P(14, 1), diafragma: P(14, 5),
  corpo15: P(15, 2), respirando: P(15, 3), sem: P(15, 4), pedir: P(15, 5), licenca: P(15, 6),
  olha: P(16, 1), oxi16: P(16, 4),
  ainda: P(17, 1), sobra: P(17, 4),
  se: P(18, 0), soltou: P(18, 2), ar18: P(18, 4), quase: P(18, 5), nao18: P(18, 7), foi18: P(18, 8), falta: P(18, 9), oxi18: P(18, 11),
  foi19: P(19, 0), gas19: P(19, 1), abre: P(19, 2), demais: P(19, 3),
  tenta: P(20, 0), novo: P(20, 2),
} as const;

// ---------- o cronômetro (tempo real do vídeo) e os medidores ----------
/** segundos mostrados no cronômetro: o tempo real do vídeo; congela 0,3 s quando a comporta abre (L19) e volta a 00:00 na L20 */
export const relogioEm = (t: number) => {
  if (t < M.abre) return t;
  if (t < M.abre + 0.3) return M.abre;
  if (t < PL(20)) return t - 0.3;
  const k = cl((t - PL(20)) / 0.3); return (PL(20) - 0.3) * (1 - k) ** 3;
};
const curva = (pts: [number, number][]) => (t: number) => { let v = pts[0][1]; for (let i = 0; i < pts.length - 1; i++) { const [a, va] = pts[i], [b, vb] = pts[i + 1]; if (t >= a) v = t >= b ? vb : va + (vb - va) * ((t - a) / (b - a)); } return v; };
/** a linha marcada no medidor de CO2: quando o nível cruza, aparece a vontade de respirar (L13) */
export const LIMITE = 0.72;
/** nível ilustrativo do CO2 (0..1; > 1 = transborda): quase vazio no começo, sobe de forma contínua */
export const co2Em = curva([[0, 0.08], [M.gas7, 0.17], [M.gas7 + 0.4, 0.25], [PL(10), 0.33], [PL(11), 0.55], [M.vontade, LIMITE], [PL(16), 0.93], [PL(18), 1.0], [M.se + 0.45, 1.13], [M.abre, 1.13], [M.abre + 0.9, 0.36], [PL(20), 0.3], [PL(20) + 0.42, 0.08], [TL, 0.08]]);
/** nível ilustrativo do O2: começa cheio e desce bem pouco */
export const o2Em = curva([[0, 1], [PL(16), 0.84], [M.abre, 0.8], [M.demais + 0.5, 0.93], [PL(20) + 0.42, 1], [TL, 1]]);
/** os medidores "acendem" na L01 (O2 em "relógio", CO2 em "já") e voltam ao estado do frame 0 no fim */
export const acesoEm = (t: number, qual: 0 | 1) => { const a = qual === 0 ? M.relogio : M.ja; return cl((t - a) / 0.2) * (1 - cl((t - PL(20)) / 0.4)); };
/** os bipes do alarme (L12): cada vez mais juntos */
export const BIPES = (() => { const out: number[] = []; let t = PL(12) + 0.08, dt = 0.62; while (t < PL(13) - 0.05) { out.push(t); t += dt; dt = Math.max(0.17, dt * 0.84); } return out; })();
/** batidas do coração na L05 */
export const BATIDAS5 = [PL(5) + 0.04, M.sangue5 + 0.25, M.leva + 0.2];
/** respiração normal (L08): laço de 1 s (inspira 0–0,45 · expira 0,5–0,95) */
export const respiro8 = (t: number) => { const f = ((t - PL(8)) % 1 + 1) % 1; return { f, entra: cl(f / 0.45), sai: cl((f - 0.5) / 0.45) }; };
/** segundos inteiros do cronômetro dentro da L10 ("segundo a segundo") */
export const TIQUES10 = Array.from({ length: 6 }, (_, i) => Math.ceil(PL(10)) + i).filter((s) => s < PL(11));

export const GANCHO = { texto: "SEGURA O AR AGORA", ate: PL(2) };
/** textos de tela (caixa escura sob o cronômetro) */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "NUNCA NA ÁGUA", de: M.nunca, ate: PL(3) },
  { texto: "O2 → SANGUE", de: M.oxi4, ate: PL(5) },
  { texto: "CO2", de: M.gas7, ate: PL(8) },
  { texto: "SAÍDA FECHADA", de: M.fechada, ate: PL(10) },
  { texto: "SENSOR NO CÉREBRO", de: M.sensor, ate: PL(12) },
  { texto: "ALARME", de: M.alarme, ate: PL(13) },
  { texto: "VONTADE DE RESPIRAR", de: M.vontade, ate: PL(14) },
  { texto: "DIAFRAGMA", de: M.diafragma, ate: PL(15) },
  { texto: "OXIGÊNIO", de: M.oxi16, ate: PL(17) },
  { texto: "AINDA SOBRA", de: M.ainda, ate: PL(18) },
  { texto: "NÃO FOI FALTA DE AR", de: M.foi18, ate: PL(19) },
  { texto: "GÁS CARBÔNICO", de: M.gas19, ate: PL(20) },
];

// ---------- trilha (scripts/som_pulmoes.py lê estes tempos) ----------
export const TRILHA = { camadas: [PL(4), PL(7), PL(10), PL(12), PL(14)], cai: PL(16), quase: PL(17), revela: M.se, abre: M.abre, loop: PL(20), co2: Array.from({ length: 116 }, (_, i) => [i * 0.5, co2Em(i * 0.5)]) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy", "whoosh-air"];
const corte = (t: number, i: number, nota: string, vol = 0.12, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % WH.length], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)` });
const toque = (t: number, nota: string, vol = 0.18, dur = 0.45): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur });
export const SFX: Sfx[] = [
  // L01
  { t: 0, som: "whoosh-air", vol: 0.3, nota: "frame 0: os pulmões inflam", dur: 0.8 }, corte(SUB.dolly1, 0, "dolly-in nos brônquios cheios de ar"), { t: M.segura, som: "rumble-bass", vol: 0.14, nota: "segura: o ar fica preso", dur: 0.6 },
  corte(SUB.med1, 1, "os medidores acendem"), { t: M.relogio, som: "camera-click", vol: 0.26, nota: "relógio: o medidor de O2 acende", dur: 0.12 }, { t: M.ja, som: "camera-click", vol: 0.26, nota: "já: o medidor de CO2 acende", dur: 0.12 }, { t: M.comecou, som: "impact-heartbeat", vol: 0.2, nota: "começou: o cronômetro pulsa", dur: 0.5 },
  // L02
  corte(PL(2), 2, "o torso por fora, a água sobe"), { t: M.solta2, som: "whoosh-windy", vol: 0.14, nota: "Solta: as ondas sobem em volta do torso", dur: 0.9 }, corte(SUB.agua2, 3, "a água de longe"), { t: M.nunca, som: "impact-movie", vol: 0.22, nota: "nunca: o símbolo de proibido cai na água", dur: 0.7 },
  { t: M.isso, som: "whoosh-air", vol: 0.12, nota: "isso: o símbolo some", dur: 0.35 }, corte(SUB.volta2, 4, "volta para o pulmão"),
  // L03
  corte(PL(3), 5, "por dentro de um brônquio", 0.14, "whoosh-tunnel"), corte(SUB.cacho3, 0, "os alvéolos (cachos de bolinhas)"), toque(M.cheios, "cheios: os alvéolos cheios de partículas azuis", 0.16), toque(M.ar3, "ar: as partículas brilham", 0.14),
  // L04
  corte(PL(4), 1, "um alvéolo de perto"), toque(M.oxi4, "oxigênio: partícula encosta na parede", 0.16), corte(SUB.parede4, 2, "a parede fina"), toque(M.passa, "passa: partícula atravessa a parede (1)"), toque(P(4, 5), "partícula atravessa (2)", 0.16), toque(P(4, 6), "partícula atravessa (3)", 0.17),
  corte(SUB.capilar4, 3, "o capilar"), { t: M.sangue4, som: "shimmer-whoosh", vol: 0.18, nota: "sangue: o capilar brilha azulado" },
  // L05
  corte(PL(5), 4, "o coração"), ...BATIDAS5.map((t, i): Sfx => ({ t, som: "heartbeat-single", vol: 0.3, nota: `coração: batida ${i + 1}` })), corte(SUB.mao5, 5, "destino: a mão"), corte(SUB.cerebro5, 0, "destino: o cérebro"), corte(SUB.perna5, 1, "destino: a perna"),
  toque(M.oxi5, "o oxigênio chega à mão", 0.12), toque(M.pro5, "o oxigênio chega ao cérebro", 0.12), toque(M.inteiro, "o oxigênio chega à perna", 0.12),
  // L06
  corte(PL(6), 2, "uma célula"), corte(SUB.usa6, 3, "a célula engole o oxigênio", 0.1), toque(M.usa, "usa: a célula engole uma partícula azul (tick)", 0.2), toque(M.oxi6, "oxigênio: engole outra (tick)", 0.2), corte(SUB.solta6, 4, "a fumaça coral", 0.1),
  { t: M.solta6, som: "whoosh-air", vol: 0.14, nota: "solta: a fumaça coral sai", dur: 0.5 }, corte(SUB.residuo6, 5, "o resíduo de perto", 0.1), { t: M.residuo, som: "whoosh-windy", vol: 0.12, nota: "resíduo: mais fumaça coral", dur: 0.5 },
  // L07
  corte(PL(7), 0, "as partículas coral"), corte(SUB.veia7, 1, "a veia", 0.1), { t: M.gas7, som: "camera-click", vol: 0.3, nota: "gás: a etiqueta CO2 entra" }, { t: M.carbonico7, som: "riser-short", vol: 0.12, nota: "carbônico: o medidor de CO2 sobe um pouco", dur: 0.6 },
  // L08
  corte(PL(8), 2, "respiração normal"), ...[0, 1, 2].flatMap((k): Sfx[] => [{ t: PL(8) + k, som: "whoosh-air", vol: 0.13, nota: `respiração normal ${k + 1}: inspira (azul)`, dur: 0.45 }, { t: PL(8) + k + 0.5, som: "whoosh-windy", vol: 0.12, nota: `respiração normal ${k + 1}: expira (coral)`, dur: 0.45 }]).filter((s) => s.t < PL(9) - 0.2),
  corte(SUB.sai8, 3, "o coral saindo pela traqueia", 0.1), corte(SUB.lado8, 4, "o caminho de lado", 0.1),
  // L09
  corte(PL(9), 5, "a traqueia"), corte(SUB.porta9, 0, "a comporta de perto", 0.1), { t: M.fechada, som: "impact-movie", vol: 0.36, nota: "fechada: a comporta (glote) fecha", dur: 0.6 }, toque(M.fechada + 0.3, "o coral bate na comporta e volta", 0.12, 0.3),
  // L10
  corte(PL(10), 1, "o coral se acumula"), { t: M.gas10, som: "riser-short", vol: 0.2, nota: "o medidor de CO2 sobe sem parar" }, corte(SUB.enche10, 2, "os pulmões enchendo de coral", 0.1), corte(SUB.seg10, 3, "o medidor ao lado do cronômetro", 0.1),
  ...TIQUES10.map((t): Sfx => ({ t, som: "camera-click", vol: 0.2, nota: `segundo a segundo: o cronômetro vira ${Math.round(t)} s`, dur: 0.1 })),
  // L11
  corte(PL(11), 4, "o cérebro", 0.14, "whoosh-tunnel"), corte(SUB.anel11, 5, "o tronco cerebral", 0.1), { t: M.sensor, som: "shimmer-whoosh", vol: 0.24, nota: "sensor: o anel acende" },
  // L12
  corte(PL(12), 0, "o alarme"), ...BIPES.map((t, i): Sfx => ({ t, som: "heartbeat-fast", vol: 0.1 + 0.012 * i, nota: `alarme: pulso ${i + 1} (cada vez mais junto)`, dur: 0.16 })), corte(SUB.fluxo12, 1, "o coral passando pelo sensor", 0.1), corte(SUB.frente12, 2, "o anel de frente", 0.1), corte(SUB.ondas12, 3, "as ondas do alarme", 0.1),
  // L13
  corte(PL(13), 4, "virada: o torso", 0.16, "whoosh-swoosh"), { t: PL(13), som: "impact-epic", vol: 0.24, nota: "VIRADA", dur: 0.9 }, { t: M.vontade, som: "rumble-bass", vol: 0.3, nota: "vontade: o CO2 cruza a linha, o torso contrai", dur: 0.8 }, corte(SUB.peito13, 5, "o peito de perto", 0.1),
  // L14
  corte(PL(14), 0, "o diafragma"), ...SOLAVANCOS.map((t, i): Sfx => ({ t, som: "impact-heartbeat", vol: 0.34 + 0.04 * i, nota: `solavanco ${i + 1} do diafragma`, dur: 0.5 })), corte(SUB.j1, 1, "solavanco 1", 0.08), corte(SUB.j2, 2, "solavanco 2", 0.08), corte(SUB.j3, 3, "solavanco 3", 0.08),
  // L15
  corte(PL(15), 4, "a comporta por baixo"), { t: PL(15) + 0.05, som: "rumble-bass", vol: 0.26, nota: "a comporta vibra, o ar quer sair", dur: 1.6 }, corte(SUB.lado15, 5, "o corpo de lado", 0.1), corte(SUB.perto15, 0, "a comporta tremendo", 0.1), { t: M.licenca, som: "impact-epic", vol: 0.34, nota: "licença: hit grave", dur: 0.9 },
  // L16
  { t: M.olha, som: "camera-click", vol: 0.2, nota: "olha: o medidor de O2 enche a tela" },
  // L17
  { t: M.sobra, som: "glass-hit", vol: 0.26, nota: "sobra: zoom no O2, a reserva destacada", dur: 0.5 },
  // L18
  { t: M.se, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o CO2 transborda (o hit mais alto)" }, corte(SUB.porta18, 1, "a comporta sacode", 0.1), { t: M.soltou, som: "rumble-bass", vol: 0.2, nota: "soltou: a comporta sacode", dur: 0.9 },
  corte(SUB.placa18, 2, "a placa FALTA DE AR", 0.1), { t: M.nao18, som: "impact-movie", vol: 0.36, nota: "não: o X cai sobre FALTA DE AR", dur: 0.7 }, corte(SUB.lado18, 3, "os dois medidores lado a lado", 0.1), { t: M.oxi18, som: "glass-hit", vol: 0.2, nota: "oxigênio: o O2 ainda alto", dur: 0.4 },
  // L19
  corte(PL(19), 4, "o coral inunda o torso"), { t: M.gas19, som: "riser-short", vol: 0.16, nota: "gás: o coral toma o torso", dur: 0.6 }, corte(SUB.abre19, 5, "a comporta abre", 0.1), { t: M.abre, som: "whoosh-windy", vol: 0.4, nota: "carbônico: a comporta abre e o CO2 sai em jato" }, { t: M.demais, som: "whoosh-air", vol: 0.26, nota: "demais: o ar azul entra", dur: 0.7 },
  // L20: corte seco, sem som extra
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)),
  ...Array.from({ length: 57 }, (_, i) => E(i + 1, "numero", `cronômetro ${i + 1}`)).filter((e) => e.t < M.abre),
  E(M.fundo, "estado", "infla"), E(M.segura, "estado", "segura"), E(M.relogio, "entra", "O2"), E(M.ja, "entra", "CO2"), E(M.comecou, "zoom-punch", "relógio"),
  E(M.solta2, "estado", "ondas"), E(M.precisar, "estado", "sobe"), E(M.nunca, "entra", "proibido"), E(M.isso, "estado", "some"), E(M.agua, "estado", "pulmão"),
  E(M.pulmoes3, "estado", "dolly"), E(M.cheios, "estado", "alvéolos"), E(M.ar3, "estado", "brilho"), E(M.dentro4, "estado", "parede"), E(M.passa, "estado", "atravessa"), E(P(4, 5), "estado", "atravessa"), E(M.sangue4, "estado", "capilar"),
  ...BATIDAS5.map((t) => E(t, "estado", "batida")), E(M.oxi5, "estado", "mão"), E(M.pro5, "estado", "cérebro"), E(M.inteiro, "estado", "perna"),
  E(M.celula, "estado", "célula"), E(M.usa, "estado", "engole"), E(M.oxi6, "estado", "engole"), E(M.solta6, "estado", "fumaça"), E(M.residuo, "estado", "fumaça"), E(M.residuo7, "estado", "coral"), E(M.carbonico7, "numero", "CO2 sobe"),
  E(PL(8) + 0.5, "estado", "expira"), E(M.sai, "estado", "sai"), E(M.ar8, "estado", "inspira"), E(M.respira8, "estado", "expira"), E(M.agora9, "estado", "sobe"), E(M.fechada, "zoom-punch", "fecha"),
  E(M.gas10, "numero", "CO2"), E(M.sobe, "estado", "acumula"), ...TIQUES10.map((t) => E(t, "numero", "tique")), E(M.cerebro, "estado", "cérebro"), E(M.ele11, "estado", "entra no anel"),
  ...BIPES.filter((_, i) => i % 2 === 0).map((t) => E(t, "estado", "bipe")), E(M.vontade, "zoom-punch", "cruza a linha"), E(M.respirar, "estado", "contrai"),
  E(M.vem, "estado", "diafragma"), ...SOLAVANCOS.map((t, i) => E(t, "zoom-punch", `solavanco ${i + 1}`)), E(M.corpo15, "estado", "vibra"), E(M.pedir, "estado", "empurra"), E(M.licenca, "zoom-punch", "hit"),
  E(M.olha, "estado", "O2"), E(M.sobra, "zoom-punch", "sobra"), E(M.se, "zoom-punch", "transborda"), E(M.soltou, "estado", "sacode"), E(M.nao18, "entra", "X"), E(M.oxi18, "estado", "O2 alto"),
  E(M.foi19, "estado", "inunda"), E(M.abre, "zoom-punch", "abre"), E(M.demais, "estado", "ar entra"), E(M.tenta, "estado", "esvazia"), E(M.novo, "numero", "00:00"),
];
