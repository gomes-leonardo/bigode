// Tempos do Short "soneca" v2 (re-render completo com a voz Will curioso): TUDO sai de public/soneca2/voice.json pelo kit
// (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da linha N; os sub-cortes
// são divisões iguais do plano (roteiro do Studio v2: 76 sub-cortes) e os auges caem no t0 de palavras. Nunca segundo
// chutado. SEM CTA em ponto nenhum. O último quadro emenda no frame 0. As cenas e a câmera são as do v1
// (src/video/soneca), só com os tempos novos.
import vozJson from "../../../public/soneca2/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1423; // 47,433 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);
const quadro = (s: number) => Math.round(s * FPS) / FPS;
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s na voz) acende JÁ no frame 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

export const NL = 16;
const ids = Array.from({ length: NL }, (_, i) => i + 1);
export type IdPlano = `p${string}`;
const pid = (n: number): IdPlano => `p${String(n).padStart(2, "0")}`;
export const PLANOS: Record<IdPlano, number> = Object.fromEntries(ids.map((i) => [pid(i), i === 1 ? 0 : quadro(c(T(i)))]));
export const ORDEM = Object.keys(PLANOS) as IdPlano[];
export const planoEm = (f: number): IdPlano => {
  let k: IdPlano = "p01";
  ORDEM.forEach((id) => { if (f >= fr(PLANOS[id])) k = id; });
  return k;
};
export const TL = DURACAO / FPS;
/** início (s) do plano da linha n (n = 17 → fim do vídeo) */
export const PL = (n: number) => (n > NL ? TL : PLANOS[pid(n)]);

// ---------- sub-cortes: divisões iguais de cada plano (quantidade pedida no roteiro) ----------
export const SUBN = [6, 4, 4, 5, 4, 5, 5, 4, 3, 5, 5, 3, 5, 7, 6, 5];
/** início (s, no quadro) do sub-corte i (0 = o próprio corte da linha) da linha n */
export const S = (n: number, i: number) => (i <= 0 ? PL(n) : i >= SUBN[n - 1] ? PL(n + 1) : quadro(PL(n) + ((PL(n + 1) - PL(n)) * i) / SUBN[n - 1]));
export const SUB: Record<string, number> = Object.fromEntries(ids.flatMap((n) => Array.from({ length: SUBN[n - 1] - 1 }, (_, i) => [`s${String(n).padStart(2, "0")}${"bcdefgh"[i]}`, S(n, i + 1)])));
/** todos os cortes (planos + sub-cortes), em ordem */
export const CORTES = [...Object.values(PLANOS), ...Object.values(SUB)].sort((a, b) => a - b);

// ---------- momentos de ação (s): t0 de palavras (ou o corte + poucos quadros quando a ação é do próprio sub-plano) ----------
const dep = (corte: number, palavra: number, folga = 0.05) => Math.max(corte + folga, palavra);
/** L01: piscada lenta aos 0,5 s (roteiro); a cabeça tomba; a tela VEJA POR QUÊ em "Veja" */
export const PISCA0 = 0.5, TOMBA1 = S(1, 1) + 0.2, VEJA1 = dep(S(1, 4), P(1, 8));
/** L02: a bolinha pula do topo para o degrau 1 em "desce" */
export const PULO2 = dep(S(2, 2), P(2, 5));
/** L03: o despertador toca em "fácil"; carimbo SONO LEVE */
export const TOCA3 = dep(S(3, 2), P(3, 5)), CARIMBO3 = S(3, 3) + 0.05;
/** L04: o marcador passa de 20 MIN em "vinte"; a bolinha desce (degrau 2 e, em "trinta", o 3); pouso no fundo em "chega"; carimbo SONO PROFUNDO em "profundo" */
export const VINTE4 = P(4, 3), DEG4B = S(4, 1) + 0.06, DEG4C = dep(S(4, 1) + 0.3, P(4, 5)), POUSA4 = dep(S(4, 3), P(4, 8)), CARIMBO4 = dep(S(4, 4), P(4, 11));
/** L05: as luzinhas apagam em escada de 4 quadros; carimbo QUASE DESLIGADO em "desliga" */
export const APAGA5 = S(5, 1) + 0.04, ULTIMA5 = S(5, 2) + 0.3, CARIMBO5 = dep(S(5, 3), P(5, 5));
/** L06: a mão agarra; o puxão em "puxar"; a máquina apaga; o susto */
export const AGARRA6 = dep(S(6, 1), P(6, 2)), PUXA6 = dep(S(6, 2), P(6, 6)), APAGA6 = S(6, 3) + 0.1, SUSTO6 = S(6, 4) + 0.06;
/** L07: os braços cedem depois de "levanta"; a bolinha escorrega em "cérebro"; as duas etiquetas */
export const CEDE7 = dep(S(7, 1), P(7, 2)) + 0.12, ESCORREGA7 = dep(S(7, 2), P(7, 5)), ETQ7 = [S(7, 4) + 0.05, S(7, 4) + 0.2];
/** L08: o ? coral ao lado do rosto; o tropeço */
export const INTERROG8 = S(8, 2) + 0.14, TROPECA8 = S(8, 3) + 0.14;
/** L09: carimbo INÉRCIA DO SONO em "Isso"; a seta empurra em "inércia"; a bola rola em "sono" */
export const CARIMBO9 = dep(S(9, 0), T(9)), EMPURRA9 = dep(S(9, 1), P(9, 3)), ROLA9 = dep(S(9, 2), P(9, 5));
/** L10: o despertador toca dentro da zona índigo; o alçapão abre em "cai" */
export const TOCA10 = S(10, 2) + 0.05, ALCAPAO10 = dep(S(10, 3), P(10, 8)), QUICA10 = S(10, 4);
/** L11: o visto em "dormir"; o zoom-punch na barra é o próprio corte */
export const VISTO11 = dep(S(11, 1), P(11, 4));
/** L12: o ? pérola pousa em "Então" */
export const INTERROG12 = dep(S(12, 0), T(12));
/** L13 [revelação]: o marcador cai em 20 MIN na 1ª palavra (hit); o despertador toca; carimbo 20 MIN em "leve" */
export const HIT = T(13), TOCA13 = S(13, 1) + 0.05, SOBE13 = S(13, 2) + 0.1, CARIMBO13 = dep(S(13, 4), P(13, 8));
/** L14: o despertador toca no topo em "cérebro"; carimbo CICLO INTEIRO */
export const TOCA14 = dep(S(14, 4), P(14, 8)), CARIMBO14 = S(14, 6) + 0.05;
/** L15: o marcador para no meio em "pior"; X coral; a bolinha é arrancada; os três resultados */
export const PARA15 = Math.min(S(15, 1) - 0.04, P(15, 1)), X15 = S(15, 1) + 0.05, ARRANCA15 = S(15, 2) + 0.14, NOMEIO15 = S(15, 4), VISTOS15 = [S(15, 4) + 0.06, S(15, 4) + 0.15, S(15, 4) + 0.24];
/** L16: o dedo empurra o marcador para o meio em "Senão" */
export const DEDO16 = dep(S(16, 0), T(16)) + 0.12;

export const GANCHO = { texto: "SUA SONECA TE DEIXOU PIOR", ate: S(1, 4), volta: S(16, 4) };
/** textos de tela (caixa escura na faixa do título); os únicos números são 20 MIN, 30 MIN e 90 MIN */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "VEJA POR QUÊ", de: S(1, 4), ate: S(1, 5) },
  { texto: "ESCADA DO SONO", de: S(2, 3), ate: PL(3) },
  { texto: "SONO LEVE", de: S(3, 3), ate: PL(4) },
  { texto: "SONO PROFUNDO", de: S(4, 4), ate: PL(5) },
  { texto: "QUASE DESLIGA", de: S(5, 3), ate: PL(6) },
  { texto: "CABEÇA PESADA", de: S(8, 3), ate: PL(9) },
  { texto: "INÉRCIA DO SONO", de: S(9, 2), ate: PL(10) },
  { texto: "PASSOU DE 30 MIN: ARMADILHA", de: S(10, 4), ate: PL(11) },
  { texto: "DORMIR DE TARDE: OK", de: S(11, 1), ate: S(11, 2) },
  { texto: "O ERRO É O TAMANHO", de: S(11, 3), ate: S(11, 4) },
  { texto: "QUAL É O TAMANHO?", de: S(12, 2), ate: PL(13) },
  { texto: "20 MIN = SONO LEVE", de: S(13, 4), ate: PL(14) },
  { texto: "90 MIN", de: S(14, 1), ate: S(14, 2) },
  { texto: "CICLO INTEIRO", de: S(14, 6), ate: PL(15) },
  { texto: "NO MEIO = PIOR", de: S(15, 5), ate: PL(16) },
];
/** closes de rosto: a legenda desce para y ≈ 1445 (abaixo da boca); no resto fica em y ≈ 1250 */
export const CLOSES: [number, number][] = [[0, S(1, 1)], [S(1, 3), S(1, 4)], [S(6, 4), PL(7)], [S(7, 3), S(7, 4)], [S(8, 2), S(8, 3)], [S(11, 4), PL(12)], [S(12, 1), S(12, 2)], [S(13, 1), S(13, 2)], [S(14, 5), S(14, 6)], [S(15, 3), S(15, 4)], [S(16, 1), TL + 1]];
export const yLegenda = (t: number) => (CLOSES.some(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ? 1445 : 1250);

// ---------- trilha (scripts/som_soneca2.py lê estes tempos): UMA caixinha de música gravada, sem ambiência ----------
export const TRILHA = {
  /** o passa-baixa fecha um degrau (e o volume cai ~1 dB) a cada degrau que a bolinha desce */
  degraus: [PULO2, DEG4B, DEG4C, POUSA4],
  /** L04–L05: a faixa A passa de 0,9× para 0,85× */
  lenta: PL(4),
  /** L06: no puxão a música corta seco 0,25 s e volta abafada ("debaixo d'água" até a L10) */
  puxao: PUXA6,
  /** L11: solavanco e cai à metade; L12: quase some */
  solavanco: T(11), quase: PL(12),
  /** L13: a faixa B clara entra com o hit mais alto; L15: no X a faixa A abafada volta (cruzamento de 0,2 s) */
  revela: HIT, pesada: X15,
  /** L16: a faixa A no MESMO estado do frame 0 */
  loop: PL(16),
};

// ---------- SFX: só arquivos gravados de estudio/sfx (nenhum ambience-*) ----------
/** `ini`/`dur` = recorte da gravação (s); `pb` = passa-baixa (Hz, abafado); `vel` = velocidade de reprodução; `forte` = a música abaixa um instante antes */
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean };
const WH = ["whoosh-air", "whoosh-arrow", "whoosh-transition", "whoosh-swoosh", "whoosh-fast"];
const corte = (t: number, i: number, nota: string, vol = 0.085): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: WH[i % 5], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.4 });
const largo = (t: number, nota: string, vol = 0.11): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: "whoosh-tunnel", vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.6 });
const toque = (t: number, nota: string, vol = 0.12, vel = 1, dur = 0.3): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur, vel });
const clique = (t: number, nota: string, vol = 0.22): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
const vidro = (t: number, nota: string, vol = 0.24, dur = 0.4): Sfx => ({ t, som: "glass-hit", vol, nota, dur });
const coracao = (t: number, nota: string, vol = 0.26): Sfx => ({ t, som: "heartbeat-single", vol, nota, dur: 0.45, pb: 400 });
const grave = (t: number, nota: string, vol = 0.1, dur = 0.7): Sfx => ({ t, som: "rumble-bass", vol, nota, dur });
const baque = (t: number, nota: string, vol = 0.3, dur = 0.5): Sfx => ({ t, som: "impact-movie", vol, nota, dur, forte: vol >= 0.3 });
const passo = (t: number, nota: string, vol = 0.2): Sfx => ({ t, som: "footstep-grass-heavy", vol, nota, dur: 0.3 });
const ar = (t: number, nota: string, vol = 0.09): Sfx => ({ t, som: "whoosh-air", vol, nota, dur: 0.45 });
/** recorte do tique-taque (um tique + um taque): só em "tempo passando", nunca como fundo */
const tique = (t: number, nota: string, dur = 0.8, vol = 0.2): Sfx => ({ t, som: "clock-tick-tock", vol, nota: `${nota} (recorte de ${dur.toFixed(1)} s)`, ini: 0.06, dur });
/** um bipe do despertador digital (recorte de 0,3 s) */
const bipe = (t: number, nota: string, vol = 0.12): Sfx => ({ t, som: "clock-alarm-beep", vol, nota: `${nota} (recorte de 0,3 s)`, ini: 0, dur: 0.3 });
/** a campainha do despertador clássico: clara no payoff, abafada (passa-baixa) quando toca no sono profundo */
const campainha = (t: number, nota: string, dur: number, vol: number, pb?: number): Sfx => ({ t, som: "clock-morning-alarm", vol, nota: `${nota} (recorte de ${dur.toFixed(1)} s${pb ? `, abafado com passa-baixa em ${pb} Hz` : ", claro"})`, ini: 0.12, dur, pb });
/** recorte do bocejo (a parte sonora da gravação, de 1,5 s em diante), baixo, sob a voz */
const bocejo = (t: number, nota: string, vol = 0.16, dur = 1.1): Sfx => ({ t, som: "yawn-deep", vol, nota: `${nota} (recorte de ${dur.toFixed(1)} s, sob a voz)`, ini: 1.55, dur });
/** o que acontece em cada sub-corte (vira a nota do whoosh de transição) */
const NOTAS: Record<string, string> = {
  s01b: "o boneco no sofá, a cabeça tomba", s01c: "a luz da janela corre do meio-dia para a tarde", s01d: "close dos olhos abrindo devagar", s01e: "de pé, cambaleando", s01f: "mergulho para dentro da cabeça",
  p02: "o cérebro de vidro acordado", s02b: "a escada de vidro surge", s02c: "a bolinha no topo", s02d: "plano largo da escada",
  p03: "close do degrau azul-céu", s03b: "o boneco dormindo de lado", s03c: "o despertador na mesinha", s03d: "o carimbo SONO LEVE",
  p04: "a régua do cochilo", s04b: "a bolinha desce o degrau 3", s04c: "órbita baixa olhando a escada", s04d: "o último degrau", s04e: "o carimbo SONO PROFUNDO",
  p05: "close da bolinha no fundo", s05b: "o cérebro de vidro", s05c: "quase tudo apagado", s05d: "o carimbo QUASE DESLIGADO",
  p06: "close do plugue na tomada", s06b: "a mão de luva entra", s06c: "o puxão", s06d: "a máquina-cérebro", s06e: "close do boneco no susto",
  p07: "tela dividida: corpo em cima, bolinha embaixo", s07b: "ele tenta levantar", s07c: "a bolinha tenta subir", s07d: "close do rosto sem foco", s07e: "as duas etiquetas",
  p08: "a cabeça pesa", s08b: "dentro da cabeça: a névoa", s08c: "close do rosto confuso", s08d: "ele tropeça no tapete",
  p09: "o carimbo INÉRCIA DO SONO", s09b: "a bola parada na ladeira", s09c: "a bola começa a rolar",
  p10: "a régua do cochilo toma o quadro", s10b: "o marcador anda pela barra", s10c: "close do despertador tocando", s10d: "o alçapão", s10e: "plano largo da régua",
  p11: "o boneco dormindo no sofá", s11b: "o visto", s11c: "a seta estica e encolhe a barra", s11d: "zoom-punch na barra", s11e: "close do boneco pensativo",
  p12: "o ponto de interrogação", s12b: "close do boneco coçando a cabeça", s12c: "a régua vazia, o marcador no zero",
  p13: "o marcador cai em 20 MIN", s13b: "close: ele acorda desperto", s13c: "a bolinha sobe fácil", s13d: "ele se espreguiça na sala", s13e: "o carimbo 20 MIN",
  p14: "a escada completa em curva", s14b: "o marcador desliza até o fim", s14c: "a bolinha sobe a curva", s14d: "close do cérebro acendendo", s14e: "a bolinha no topo manteiga", s14f: "close: ele acorda leve", s14g: "o carimbo CICLO INTEIRO",
  p15: "a régua inteira", s15b: "o X coral", s15c: "a bolinha arrancada do fundo", s15d: "close da cara destruída", s15e: "os três resultados lado a lado", s15f: "push-in no X",
  p16: "o boneco volta ao sofá", s16b: "push-in no rosto", s16c: "corte seco: ele abre os olhos", s16d: "push-in na cara destruída", s16e: "corte seco do loop",
};
const LARGOS = new Set(["s01f", "s02d", "p10", "s10e", "p14", "s15e"]);
/** um whoosh por corte (J-cut de 3 quadros), variando os 5 curtos; o whoosh-tunnel fica para zoom-out/corte largo; a revelação e o loop não têm whoosh */
const TRANS: Sfx[] = [...Object.entries(PLANOS), ...Object.entries(SUB)].filter(([k]) => k !== "p01" && k !== "p13" && k !== "s16e").sort((a, b) => a[1] - b[1]).map(([k, t], i) => {
  const quieto = t >= PL(12) && t < PL(13), v = (k.startsWith("p") ? 0.1 : 0.075) * (quieto ? 0.5 : 1);
  if (!NOTAS[k]) throw new Error(`[soneca2] corte ${k} sem nota`);
  return LARGOS.has(k) ? largo(t, NOTAS[k], v * 1.3) : corte(t, i, NOTAS[k], v);
});
export const SFX: Sfx[] = [
  // abertura do frame 0: whoosh no ataque e impacto baixo 1 quadro depois
  { t: 0, som: "whoosh-fast", vol: 0.42, nota: "frame 0: close do rosto destruído (whoosh de abertura no ataque)", dur: 0.55 }, baque(1 / FPS, "frame 0: impacto baixo, 1 quadro depois do ataque", 0.24),
  ...TRANS,
  // L01
  baque(TOMBA1, "a cabeça tomba no sofá (bem baixo)", 0.1, 0.4), ar(TOMBA1 - 0.04, "a cabeça tomba: o pano do sofá (a biblioteca não tem som de travesseiro)", 0.08),
  tique(S(1, 2) + 0.03, "a luz da janela corre até a tarde: tempo passando", 0.6, 0.2), { t: S(1, 2) + 0.03, som: "whoosh-windy", vol: 0.07, nota: "a luz da janela corre até a tarde (baixo)", dur: 0.55 },
  bocejo(S(1, 3) + 0.02, "os olhos abrem devagar", 0.16, 0.6), passo(S(1, 4) + 0.1, "cambaleia: passo 1"), passo(S(1, 4) + 0.37, "cambaleia: passo 2", 0.17),
  // L02
  { t: S(2, 1) + 0.03, som: "shimmer-whoosh", vol: 0.1, nota: "a escada de vidro surge (baixo)", dur: 0.6 }, clique(PULO2 + 0.2, "desce: a bolinha pula para o degrau 1"),
  // L03
  bipe(TOCA3, "fácil: um toque suave do despertador na mesinha", 0.11), vidro(CARIMBO3, "carimbo SONO LEVE (baixo)", 0.2, 0.4),
  // L04
  tique(S(4, 0) + 0.12, "o marcador passa de 20 MIN e 30 MIN na régua", 0.55, 0.2), clique(DEG4B + 0.22, "a bolinha desce o degrau 2", 0.2), clique(DEG4C + 0.25, "trinta: a bolinha desce o degrau 3", 0.2), grave(DEG4C + 0.1, "a cor vai para índigo, a luz cai (baixo)", 0.08, 0.7),
  coracao(POUSA4, "chega: a bolinha pousa no último degrau (batida grave)", 0.3), grave(POUSA4 + 0.02, "o índigo toma o quadro (baixo)", 0.1, 0.6),
  { t: CARIMBO4, som: "impact-heartbeat", vol: 0.34, nota: "profundo: carimbo SONO PROFUNDO", dur: 0.5, forte: true },
  // L05
  coracao(S(5, 0) + 0.15, "as ondas ficam longas e lentas (lento, abafado)", 0.2), toque(APAGA5 + 0.08, "luzinha apaga (1)", 0.08, 1.0, 0.25), toque(APAGA5 + 0.3, "luzinha apaga (2, mais grave)", 0.07, 0.84, 0.25), toque(APAGA5 + 0.5, "luzinha apaga (3, mais grave)", 0.06, 0.7, 0.25),
  coracao(S(5, 2) + 0.12, "só um pulso fraco no centro (lento, abafado)", 0.24), coracao(CARIMBO5, "desliga: carimbo QUASE DESLIGADO (abafado)", 0.26),
  // L06
  clique(AGARRA6, "a mão de luva agarra o cabo", 0.24), baque(PUXA6, "puxar: o plugue sai da tomada (curto)", 0.4, 0.35), { t: PUXA6 + 0.02, som: "explosion-short", vol: 0.06, nota: "o puxão (estalo bem baixo)", dur: 0.3 },
  grave(APAGA6, "a máquina-cérebro dá um tranco e apaga (curto)", 0.15, 0.45), coracao(SUSTO6, "o boneco acorda num susto (abafado)", 0.22),
  // L07
  coracao(S(7, 0) + 0.2, "corpo em cima, cérebro embaixo (abafado)", 0.22), baque(CEDE7 + 0.12, "os braços cedem, ele cai de volta (bem baixo)", 0.1, 0.35), ar(CEDE7 + 0.06, "ele cai de volta no sofá (baixo)", 0.08),
  clique(ESCORREGA7 + 0.25, "cérebro: a bolinha escorrega de volta", 0.16), coracao(S(7, 3) + 0.2, "piscada lenta, sem foco (abafado)", 0.2), clique(ETQ7[0], "etiqueta CORPO SIM", 0.2), clique(ETQ7[1], "embaixo: etiqueta CÉREBRO NÃO", 0.22),
  // L08
  grave(S(8, 0) + 0.08, "a cabeça pesa (baixo)", 0.09, 0.55), coracao(S(8, 1) + 0.2, "a névoa cobre o cérebro (abafado)", 0.22), clique(INTERROG8, "o ? coral carimba ao lado do rosto", 0.22),
  passo(TROPECA8, "ele tropeça no tapete"), passo(TROPECA8 + 0.24, "e se apoia na parede", 0.16),
  // L09
  baque(CARIMBO9, "Isso: carimbo INÉRCIA DO SONO (hit seco)", 0.44, 0.55), grave(EMPURRA9, "inércia: a seta empurra a bola e ela quase não se mexe (lento, baixo)", 0.09, 0.6), grave(ROLA9 + 0.08, "sono: a bola começa a rolar devagar (baixo)", 0.09, 0.45),
  // L10
  tique(S(10, 1) + 0.04, "o marcador passa de 30 MIN", 0.5, 0.2), campainha(TOCA10, "o despertador toca dentro da zona índigo", 0.9, 0.2, 900),
  { t: ALCAPAO10, som: "glass-break", vol: 0.13, nota: "cai: o alçapão de vidro se abre (baixo)", dur: 0.5 }, grave(S(10, 4) + 0.05, "a zona índigo pulsa (baixo)", 0.08, 0.5),
  // L11 (solavanco: a música cai à metade)
  clique(VISTO11, "dormir: visto bege sobre o sofá", 0.24), { t: S(11, 3) - 2 / FPS, som: "whoosh-arrow", vol: 0.14, nota: "zoom-punch na barra esticada", dur: 0.45 },
  // L12 (a música quase some: só o coração e o riser)
  coracao(INTERROG12 + 0.05, "Então: o ? pérola pousa na régua (abafado)", 0.24), coracao(S(12, 1) + 0.2, "ele coça a cabeça (abafado)", 0.2), coracao(S(12, 2) + 0.2, "o marcador parado no zero, esperando (abafado)", 0.2),
  { t: HIT - 1.9, som: "riser-short", vol: 0.1, nota: "tensão baixa nos últimos 2 s antes da revelação", dur: 1.9 },
  // L13 (payoff: tudo volta junto)
  { t: HIT + 1 / FPS, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO — Uns: o marcador cai em 20 MIN (o hit mais alto do vídeo, 1 quadro depois da imagem)", dur: 1.4 },
  campainha(HIT + 2 / FPS, "REVELAÇÃO: o despertador toca em 20 MIN, junto do hit", 1.5, 0.3),
  clique(SOBE13 + 0.2, "a bolinha sobe fácil ao topo", 0.18), ar(S(13, 3) + 0.08, "ele se espreguiça (baixo)", 0.09), clique(CARIMBO13, "leve: carimbo 20 MIN", 0.28),
  // L14
  baque(S(14, 1) + 0.3, "o marcador chega ao fim: carimbo 90 MIN (baixo)", 0.2, 0.45), clique(S(14, 2) + 0.24, "a bolinha sobe um degrau", 0.16), clique(S(14, 2) + 0.5, "a bolinha sobe outro degrau", 0.16),
  toque(S(14, 3) + 0.08, "luzinha acende (1)", 0.09, 0.84), toque(S(14, 3) + 0.26, "luzinha acende (2, mais aguda)", 0.09, 1.0), toque(S(14, 3) + 0.44, "luzinha acende (3, mais aguda)", 0.09, 1.19),
  bipe(TOCA14, "cérebro: o despertador toca no topo (bipe 1)", 0.13), bipe(TOCA14 + 0.24, "o despertador toca no topo (bipe 2)", 0.12), bocejo(S(14, 5) + 0.03, "ele acorda leve e se espreguiça", 0.12, 0.55), vidro(CARIMBO14, "carimbo CICLO INTEIRO (baixo)", 0.2, 0.4),
  // L15 (no X a música fica pesada de novo)
  clique(PARA15, "pior: o marcador para no meio", 0.2), baque(X15, "X coral gigante (hit seco, curto)", 0.42, 0.4), campainha(S(15, 2) + 0.02, "o despertador toca no meio", 0.5, 0.16, 900),
  { t: ARRANCA15, som: "whoosh-arrow", vol: 0.2, nota: "a bolinha é arrancada do fundo como um elástico", dur: 0.45 }, vidro(ARRANCA15 + 0.16, "o elástico estala (baixo)", 0.16, 0.3),
  ...VISTOS15.map((t, i) => clique(t, ["visto em 20 MIN", "visto em 90 MIN", "X no meio"][i], 0.18)), baque(S(15, 5) + 0.1, "push-in no X: NO MEIO = PIOR (baixo)", 0.2, 0.4),
  // L16 (a música volta ao estado do frame 0; o corte seco do loop não tem som extra)
  ar(S(16, 0) + 0.04, "ele se deita no sofá (baixo)", 0.08), baque(S(16, 0) + 0.2, "ele se deita no sofá (bem baixo)", 0.08, 0.35),
  clique(DEDO16, "Senão: o dedo empurra o marcador", 0.2), clique(DEDO16 + 0.2, "o marcador para no meio da régua", 0.2), tique(DEDO16 + 0.02, "o dedo no marcador: tempo passando", 0.5, 0.16),
  bocejo(S(16, 1) + 0.04, "os olhos fechando", 0.13, 0.55),
].sort((a, b) => a.t - b.t);

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k))];
