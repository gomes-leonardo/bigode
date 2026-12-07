// Tempos do Short "soneca" ("Por que você acorda MAIS CANSADO depois da soneca?"): TUDO sai de public/soneca/voice.json
// (narração do Will) pelo kit (src/kit/lib/voz.ts). 16 planos, um por fala: o plano da linha N entra 2 quadros antes do
// t0 da linha N; os sub-cortes são divisões iguais do plano (roteiro do Studio: 91 sub-cortes) e os auges caem no t0 de
// palavras. Nunca segundo chutado. SEM CTA em ponto nenhum. O último quadro emenda no frame 0.
import vozJson from "../../../public/soneca/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1711; // 57,033 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);
const quadro = (s: number) => Math.round(s * FPS) / FPS;
/** a legenda usa a mesma voz (a 1ª palavra já está em 0.000 s: acesa no frame 0) */
export const VOZ_LEGENDA: Voz = VOZ;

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
export const SUBN = [7, 5, 5, 7, 5, 6, 5, 5, 4, 6, 6, 4, 6, 8, 7, 5];
/** início (s, no quadro) do sub-corte i (0 = o próprio corte da linha) da linha n */
export const S = (n: number, i: number) => (i <= 0 ? PL(n) : i >= SUBN[n - 1] ? PL(n + 1) : quadro(PL(n) + ((PL(n + 1) - PL(n)) * i) / SUBN[n - 1]));
export const SUB: Record<string, number> = Object.fromEntries(ids.flatMap((n) => Array.from({ length: SUBN[n - 1] - 1 }, (_, i) => [`s${String(n).padStart(2, "0")}${"bcdefgh"[i]}`, S(n, i + 1)])));
/** todos os cortes (planos + sub-cortes), em ordem */
export const CORTES = [...Object.values(PLANOS), ...Object.values(SUB)].sort((a, b) => a - b);

// ---------- momentos de ação (s): t0 de palavras (ou o corte + poucos quadros quando a ação é do próprio sub-plano) ----------
const dep = (corte: number, palavra: number, folga = 0.05) => Math.max(corte + folga, palavra);
/** L01: piscada lenta aos 0,5 s (roteiro); a cabeça tomba; o carimbo/tela VEJA POR QUÊ em "Veja" */
export const PISCA0 = 0.5, TOMBA1 = S(1, 1) + 0.2, VEJA1 = dep(S(1, 5), P(1, 8));
/** L02: a bolinha pula para o degrau 1 em "cérebro" e para o 2º tom em "desce" */
export const PULO2 = dep(S(2, 2), P(2, 4)), DESCE2 = dep(S(2, 3), P(2, 5));
/** L03: o despertador toca em "leve"; a bolinha volta ao topo; carimbo SONO LEVE */
export const TOCA3 = dep(S(3, 2), P(3, 4)), SOBE3 = S(3, 3) + 0.1, CARIMBO3 = S(3, 4) + 0.05;
/** L04: degraus; o marcador passa de 20 MIN em "vinte"; pouso no fundo em "chega"; carimbo SONO PROFUNDO */
export const DEG4A = dep(S(4, 0), T(4)), VINTE4 = P(4, 3), DEG4C = S(4, 2) + 0.08, POUSA4 = dep(S(4, 4), P(4, 8)), CARIMBO4 = S(4, 6) + 0.05;
/** L05: as luzinhas apagam em escada de 4 quadros; a última treme e apaga em "desliga"; carimbo QUASE DESLIGADO */
export const APAGA5 = S(5, 1) + 0.04, ULTIMA5 = dep(S(5, 3), P(5, 5)), CARIMBO5 = S(5, 4) + 0.05;
/** L06: a mão agarra em "acorda"; puxão; a máquina apaga em "puxar"; o susto em "cabo" */
export const AGARRA6 = dep(S(6, 1), P(6, 2)), PUXA6 = S(6, 2) + 0.05, APAGA6 = dep(S(6, 3), P(6, 6)), SUSTO6 = dep(S(6, 4), P(6, 8));
/** L07: os braços cedem em "levanta"; a bolinha escorrega em "cérebro"; as duas etiquetas */
export const CEDE7 = dep(S(7, 1), P(7, 2)) + 0.12, ESCORREGA7 = dep(S(7, 2), P(7, 5)), ETQ7 = [S(7, 4) + 0.05, dep(S(7, 4) + 0.3, P(7, 9))];
/** L08: o ? coral em "confusa"; o tropeço */
export const INTERROG8 = Math.min(dep(S(8, 3), P(8, 7)), S(8, 3) + 0.14), TROPECA8 = S(8, 4) + 0.14;
/** L09: carimbo INÉRCIA DO SONO em "Isso"; a seta empurra em "nome"; a bola rola em "inércia" */
export const CARIMBO9 = dep(S(9, 0), T(9)), EMPURRA9 = dep(S(9, 1), P(9, 2)), ROLA9 = dep(S(9, 2), P(9, 3));
/** L10: o despertador toca; o alçapão abre em "hora"; a bolinha quica em "armadilha" */
export const TOCA10 = S(10, 2) + 0.05, ALCAPAO10 = dep(S(10, 3), P(10, 7)), QUICA10 = dep(S(10, 4), P(10, 10));
/** L11: o visto em "não"; o zoom-punch na barra é o próprio corte */
export const VISTO11 = dep(S(11, 1), P(11, 2));
/** L12: o ? pérola pousa em "Então" */
export const INTERROG12 = dep(S(12, 0), T(12));
/** L13 [revelação]: o marcador cai em 20 MIN na 1ª palavra (hit); o despertador toca em "vinte"; carimbo 20 MIN em "leve" */
export const HIT = T(13), TOCA13 = dep(S(13, 1), P(13, 1)), SOBE13 = S(13, 2) + 0.1, CARIMBO13 = dep(S(13, 5), P(13, 8));
/** L14: o despertador toca no topo em "cérebro"; carimbo CICLO INTEIRO */
export const TOCA14 = dep(S(14, 5), P(14, 8)), CARIMBO14 = S(14, 7) + 0.05;
/** L15: o marcador para no meio em "pior"; X coral; a bolinha é arrancada; etiqueta NO MEIO em "caminho" */
export const PARA15 = Math.min(S(15, 1) - 0.04, P(15, 1)), X15 = S(15, 1) + 0.05, ARRANCA15 = S(15, 2) + 0.14, NOMEIO15 = dep(S(15, 4), P(15, 7)), VISTOS15 = [S(15, 5) + 0.08, S(15, 5) + 0.2, S(15, 5) + 0.32];
/** L16: o dedo empurra o marcador para o meio em "Senão" */
export const DEDO16 = dep(S(16, 0), T(16)) + 0.12;

export const GANCHO = { texto: "SUA SONECA TE DEIXOU PIOR", ate: S(1, 5), volta: S(16, 4) };
/** textos de tela (caixa escura na faixa do título); os únicos números são 20 MIN, 30 MIN e 90 MIN */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "VEJA POR QUÊ", de: S(1, 5), ate: S(1, 6) },
  { texto: "ESCADA DO SONO", de: S(2, 4), ate: PL(3) },
  { texto: "SONO LEVE", de: S(3, 4), ate: PL(4) },
  { texto: "SONO PROFUNDO", de: S(4, 6), ate: PL(5) },
  { texto: "QUASE DESLIGA", de: S(5, 4), ate: PL(6) },
  { texto: "PUXAR A TOMADA", de: S(6, 5), ate: PL(7) },
  { texto: "CABEÇA PESADA", de: S(8, 4), ate: PL(9) },
  { texto: "INÉRCIA DO SONO", de: S(9, 2), ate: S(9, 3) },
  { texto: "PASSOU DE 30 MIN: ARMADILHA", de: S(10, 5), ate: PL(11) },
  { texto: "DORMIR DE TARDE: OK", de: S(11, 1), ate: S(11, 2) },
  { texto: "O ERRO É O TAMANHO", de: S(11, 4), ate: S(11, 5) },
  { texto: "QUAL É O TAMANHO?", de: S(12, 3), ate: PL(13) },
  { texto: "20 MIN = SONO LEVE", de: S(13, 5), ate: PL(14) },
  { texto: "90 MIN", de: S(14, 1), ate: S(14, 2) },
  { texto: "CICLO INTEIRO", de: S(14, 7), ate: PL(15) },
  { texto: "NO MEIO = PIOR", de: S(15, 6), ate: PL(16) },
];
/** closes de rosto: a legenda desce para y ≈ 1440 (abaixo da boca); no resto fica em y ≈ 1250 */
export const CLOSES: [number, number][] = [[0, S(1, 1)], [S(1, 3), S(1, 4)], [S(6, 4), S(6, 5)], [S(7, 3), S(7, 4)], [S(8, 3), S(8, 4)], [S(11, 5), PL(12)], [S(12, 1), S(12, 2)], [S(13, 1), S(13, 2)], [S(14, 6), S(14, 7)], [S(15, 3), S(15, 4)], [S(16, 1), TL + 1]];
export const yLegenda = (t: number) => (CLOSES.some(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ? 1445 : 1250);

// ---------- trilha (scripts/som_soneca.py lê estes tempos) ----------
export const TRILHA = { desce: [PL(2), PULO2, DESCE2, DEG4A, DEG4C, POUSA4], fundo: [PL(4), PL(10)], camadas: [PL(6), PL(7), PL(8), PL(9), PL(10)], solavanco: T(11), cai: PL(11), quase: PL(12), revela: HIT, hit: HIT, loop: PL(16), drone: [PL(4), PL(11)] };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-air", "whoosh-arrow", "whoosh-transition", "whoosh-swoosh", "whoosh-fast"];
const corte = (t: number, i: number, nota: string, vol = 0.085, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % 5], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.45 });
const toque = (t: number, nota: string, vol = 0.14, dur = 0.35): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur });
const clique = (t: number, nota: string, vol = 0.22): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
const largo = (t: number, nota: string, vol = 0.11): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: "whoosh-tunnel", vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)`, dur: 0.7 });
const vidro = (t: number, nota: string, vol = 0.3, dur = 0.45): Sfx => ({ t, som: "glass-hit", vol, nota, dur });
const coracao = (t: number, nota: string, vol = 0.26): Sfx => ({ t, som: "heartbeat-single", vol, nota, dur: 0.4 });
const grave = (t: number, nota: string, vol = 0.1, dur = 0.7): Sfx => ({ t, som: "rumble-bass", vol, nota, dur });
const baque = (t: number, nota: string, vol = 0.3, dur = 0.5): Sfx => ({ t, som: "impact-movie", vol, nota, dur });
const passo = (t: number, i: number, nota: string, vol = 0.2): Sfx => ({ t, som: i % 2 ? "footstep-grass" : "footstep-grass-heavy", vol, nota, dur: 0.3 });
const despertador = (t: number, nota: string, vol = 0.2): Sfx[] => [toque(t, `${nota} (toque 1; a biblioteca não tem despertador)`, vol, 0.3), toque(t + 0.14, `${nota} (toque 2)`, vol * 0.85, 0.3), toque(t + 0.28, `${nota} (toque 3)`, vol * 0.7, 0.3)];
/** o que acontece em cada sub-corte (vira a nota do whoosh de transição) */
const NOTAS: Record<string, string> = {
  s01b: "o boneco no sofá, a cabeça tomba", s01c: "a luz da janela corre do meio-dia para a tarde", s01d: "close dos olhos abrindo devagar", s01e: "ele se senta de uma vez", s01f: "de pé, cambaleando", s01g: "mergulho para dentro da cabeça",
  p02: "o cérebro de vidro acordado", s02b: "a escada de vidro surge", s02c: "a bolinha no topo", s02d: "a bolinha desce um tom", s02e: "plano largo da escada",
  p03: "close do degrau azul-céu", s03b: "o boneco dormindo de lado", s03c: "o despertador na mesinha", s03d: "a bolinha volta ao topo", s03e: "o carimbo SONO LEVE",
  p04: "a bolinha desce o degrau 2", s04b: "a régua do cochilo", s04c: "a bolinha desce o degrau 3", s04d: "órbita baixa olhando a escada", s04e: "o último degrau", s04f: "plano largo do fundo", s04g: "o carimbo SONO PROFUNDO",
  p05: "close da bolinha no fundo", s05b: "o cérebro de vidro", s05c: "quase tudo apagado", s05d: "macro de uma luzinha", s05e: "o carimbo QUASE DESLIGADO",
  p06: "close do plugue na tomada", s06b: "a mão de luva entra", s06c: "o puxão", s06d: "a máquina-cérebro", s06e: "close do boneco no susto", s06f: "plano largo da tomada vazia",
  p07: "tela dividida: corpo em cima, bolinha embaixo", s07b: "ele tenta levantar", s07c: "a bolinha tenta subir", s07d: "close do rosto sem foco", s07e: "as duas etiquetas",
  p08: "a cabeça pesa", s08b: "dentro da cabeça: a névoa", s08c: "a visão dele: imagem dupla", s08d: "close do rosto confuso", s08e: "ele tropeça no tapete",
  p09: "o carimbo INÉRCIA DO SONO", s09b: "a bola parada na ladeira", s09c: "a bola começa a rolar", s09d: "o cérebro acendendo devagar",
  p10: "a régua do cochilo toma o quadro", s10b: "o marcador anda pela barra", s10c: "close do despertador tocando", s10d: "o alçapão", s10e: "a queda", s10f: "plano largo da régua",
  p11: "o boneco dormindo no sofá", s11b: "o visto", s11c: "corte brusco para a régua", s11d: "a seta estica e encolhe a barra", s11e: "zoom-punch na barra", s11f: "close do boneco pensativo",
  p12: "o ponto de interrogação", s12b: "close do boneco coçando a cabeça", s12c: "whip-pan rente à barra", s12d: "a régua vazia, o marcador no zero",
  p13: "o marcador cai em 20 MIN", s13b: "close: ele acorda desperto", s13c: "a bolinha sobe fácil", s13d: "ele se espreguiça na sala", s13e: "close da bolinha no topo", s13f: "o carimbo 20 MIN",
  p14: "a escada completa em curva", s14b: "o marcador desliza até o fim", s14c: "a bolinha no fundo índigo", s14d: "a bolinha sobe a curva", s14e: "close do cérebro acendendo", s14f: "a bolinha no topo manteiga", s14g: "close: ele acorda leve", s14h: "o carimbo CICLO INTEIRO",
  p15: "a régua inteira", s15b: "o X coral", s15c: "a bolinha arrancada do fundo", s15d: "close da cara destruída", s15e: "pan pela zona índigo", s15f: "os três resultados lado a lado", s15g: "push-in no X",
  p16: "o boneco volta ao sofá", s16b: "push-in no rosto", s16c: "corte seco: ele abre os olhos", s16d: "push-in na cara destruída", s16e: "corte seco do loop",
};
const LARGOS = new Set(["s01g", "s02e", "s04f", "p10", "s10f", "p14", "s15f"]);
/** um whoosh por corte (J-cut de 3 quadros), variando os 5 curtos; o whoosh-tunnel fica para zoom-out/corte largo; a revelação e o loop não têm whoosh */
const TRANS: Sfx[] = [...Object.entries(PLANOS), ...Object.entries(SUB)].filter(([k]) => k !== "p01" && k !== "p13" && k !== "s16e").sort((a, b) => a[1] - b[1]).map(([k, t], i) => {
  const quieto = t >= PL(11) && t < PL(13), v = (k.startsWith("p") ? 0.11 : 0.08) * (quieto ? 0.75 : 1);
  return LARGOS.has(k) ? largo(t, NOTAS[k], v * 1.3) : corte(t, i, NOTAS[k], v);
});
export const SFX: Sfx[] = [
  // abertura do frame 0
  { t: 0, som: "whoosh-fast", vol: 0.5, nota: "frame 0: close do rosto destruído (whoosh de abertura no ataque)", dur: 0.6 }, baque(1 / FPS, "frame 0: impacto baixo, 1 quadro depois do ataque", 0.26), grave(0, "frame 0: grave curto e abafado embaixo", 0.12, 0.8),
  ...TRANS,
  // L01
  baque(TOMBA1, "a cabeça tomba no sofá (bem baixo)", 0.12, 0.4), { t: S(1, 2) + 0.05, som: "whoosh-windy", vol: 0.1, nota: "a luz da janela corre até a tarde (baixo)", dur: 0.6 }, toque(S(1, 3) + 0.12, "os olhos abrem devagar", 0.12, 0.4),
  passo(S(1, 5) + 0.1, 0, "cambaleia: passo 1"), passo(S(1, 5) + 0.37, 1, "cambaleia: passo 2", 0.17),
  // L02
  { t: S(2, 1) + 0.03, som: "shimmer-whoosh", vol: 0.1, nota: "a escada de vidro surge (baixo)", dur: 0.6 }, clique(PULO2 + 0.2, "cérebro: a bolinha pula para o degrau 1"), clique(DESCE2 + 0.2, "desce: a bolinha pula para o degrau azul-céu", 0.2),
  // L03
  ...despertador(TOCA3, "leve: o despertador toca na mesinha", 0.2), clique(SOBE3 + 0.2, "a bolinha volta ao topo num pulo", 0.18), vidro(CARIMBO3, "carimbo SONO LEVE (baixo)", 0.22, 0.4),
  // L04
  clique(DEG4A + 0.2, "a bolinha desce o degrau 2"), clique(VINTE4, "vinte: o marcador passa de 20 MIN na régua", 0.14), clique(DEG4C + 0.2, "a bolinha desce o degrau 3"), grave(DEG4C + 0.1, "a cor vai para índigo, a luz cai (baixo)", 0.09, 0.8),
  { t: POUSA4, som: "impact-heartbeat", vol: 0.3, nota: "chega: a bolinha pousa no último degrau (batida grave)", dur: 0.5 }, grave(POUSA4 + 0.02, "o índigo toma o quadro", 0.12, 0.9),
  { t: CARIMBO4, som: "impact-heartbeat", vol: 0.34, nota: "carimbo SONO PROFUNDO", dur: 0.5 },
  // L05
  coracao(S(5, 0) + 0.15, "as ondas ficam longas e lentas (abafado)", 0.2), toque(APAGA5 + 0.1, "luzinha apaga (1)", 0.08, 0.25), toque(APAGA5 + 0.34, "luzinha apaga (2)", 0.07, 0.25),
  coracao(S(5, 2) + 0.12, "só um pulso fraco no centro (abafado, lento)", 0.24), toque(ULTIMA5, "desliga: a última luzinha treme e apaga", 0.1, 0.3), coracao(CARIMBO5, "carimbo QUASE DESLIGADO (abafado)", 0.26),
  // L06 (a trilha começa a crescer)
  clique(AGARRA6, "acorda: a mão de luva agarra o cabo", 0.24), baque(PUXA6, "o puxão: o plugue sai da tomada", 0.4, 0.4), { t: PUXA6 + 0.02, som: "explosion-short", vol: 0.07, nota: "o puxão (estalo bem baixo)", dur: 0.35 },
  grave(APAGA6, "puxar: a máquina-cérebro dá um tranco e apaga", 0.16, 0.6), toque(SUSTO6, "cabo: o boneco acorda num susto", 0.1, 0.25),
  // L07
  coracao(S(7, 0) + 0.2, "corpo em cima, cérebro embaixo (abafado)", 0.22), baque(CEDE7 + 0.12, "os braços cedem, ele cai de volta (baixo)", 0.13, 0.35), clique(ESCORREGA7 + 0.25, "cérebro: a bolinha escorrega de volta", 0.16),
  coracao(S(7, 3) + 0.2, "piscada lenta, sem foco (abafado)", 0.2), vidro(ETQ7[0], "etiqueta CORPO SIM", 0.2, 0.3), vidro(ETQ7[1], "embaixo: etiqueta CÉREBRO NÃO", 0.24, 0.35),
  // L08
  grave(S(8, 0) + 0.08, "a cabeça pesa (baixo)", 0.1, 0.7), coracao(S(8, 1) + 0.2, "a névoa cobre o cérebro (abafado)", 0.22), vidro(INTERROG8, "confusa: o ? coral carimba ao lado do rosto", 0.24, 0.35),
  passo(TROPECA8, 0, "ele tropeça no tapete"), passo(TROPECA8 + 0.24, 1, "e se apoia na parede", 0.16),
  // L09
  baque(CARIMBO9, "Isso: carimbo INÉRCIA DO SONO (hit seco)", 0.46, 0.6), grave(EMPURRA9, "nome: a seta empurra a bola e ela quase não se mexe (lento, baixo)", 0.1, 0.9), grave(ROLA9 + 0.1, "inércia: a bola começa a rolar devagar (baixo)", 0.09, 0.9),
  toque(S(9, 3) + 0.15, "luzinha acende (1)", 0.08, 0.3), toque(S(9, 3) + 0.45, "luzinha acende (2)", 0.08, 0.3),
  // L10
  clique(S(10, 1) + 0.4, "o marcador passa de 30 MIN", 0.14), ...despertador(TOCA10, "o despertador toca dentro da zona índigo", 0.2),
  { t: ALCAPAO10, som: "glass-break", vol: 0.14, nota: "hora: o alçapão de vidro se abre (baixo)", dur: 0.5 }, vidro(QUICA10, "armadilha: a bolinha quica no fundo (baixo)", 0.2, 0.35), grave(S(10, 5) + 0.05, "a zona índigo pulsa (baixo)", 0.09, 0.7),
  // L11 (solavanco: a trilha cai à metade)
  clique(VISTO11, "não: visto bege sobre o sofá", 0.26), { t: S(11, 4) - 2 / FPS, som: "whoosh-arrow", vol: 0.15, nota: "zoom-punch na barra esticada", dur: 0.5 },
  // L12 (quase só a ambiência)
  coracao(INTERROG12 + 0.05, "Então: o ? pérola pousa na régua (abafado)", 0.22), coracao(S(12, 1) + 0.2, "ele coça a cabeça (abafado)", 0.18), { t: HIT - 1.9, som: "riser-short", vol: 0.1, nota: "tensão baixa nos últimos 2 s antes da revelação", dur: 1.9 },
  // L13 (revelação: a trilha volta cheia)
  { t: HIT + 1 / FPS, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO — Uns: o marcador cai em 20 MIN (o hit mais alto do vídeo, 1 quadro depois da imagem)", dur: 1.4 },
  ...despertador(TOCA13, "vinte: o despertador toca em 20 MIN", 0.22), clique(SOBE13 + 0.2, "a bolinha sobe fácil ao topo", 0.18), toque(S(13, 4) + 0.1, "a bolinha brilha no topo", 0.1, 0.3), clique(CARIMBO13, "leve: carimbo 20 MIN", 0.28),
  // L14
  baque(S(14, 1) + 0.3, "o marcador chega ao fim: 90 MIN (baixo)", 0.2, 0.45), clique(S(14, 3) + 0.2, "a bolinha sobe um degrau", 0.16), clique(S(14, 3) + 0.45, "a bolinha sobe outro degrau", 0.16),
  toque(S(14, 4) + 0.1, "luzinha acende (1)", 0.09, 0.3), toque(S(14, 4) + 0.36, "luzinha acende (2)", 0.09, 0.3), ...despertador(TOCA14, "cérebro: o despertador toca no topo", 0.2), vidro(CARIMBO14, "carimbo CICLO INTEIRO (baixo)", 0.22, 0.4),
  // L15
  clique(PARA15, "pior: o marcador para no meio", 0.2), baque(X15, "X coral gigante (hit seco, curto)", 0.42, 0.45), ...despertador(S(15, 2) + 0.02, "o despertador toca no meio", 0.16).slice(0, 2),
  { t: ARRANCA15, som: "whoosh-arrow", vol: 0.2, nota: "a bolinha é arrancada do fundo como um elástico", dur: 0.5 }, vidro(ARRANCA15 + 0.16, "o elástico estala (baixo)", 0.18, 0.3),
  clique(NOMEIO15, "caminho: etiqueta coral NO MEIO", 0.2), ...VISTOS15.map((t, i) => clique(t, ["visto em 20 MIN", "visto em 90 MIN", "X no meio"][i], 0.18)), baque(S(15, 6) + 0.1, "NO MEIO = PIOR (baixo)", 0.2, 0.4),
  // L16 (volta ao estado do começo; o corte seco do loop não tem som extra)
  clique(DEDO16 + 0.15, "Senão: o dedo põe o marcador no meio da régua", 0.2), toque(S(16, 2) + 0.15, "ele abre os olhos, destruído", 0.1, 0.3),
].sort((a, b) => a.t - b.t);

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k))];
