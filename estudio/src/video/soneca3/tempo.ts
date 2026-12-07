// Tempos do Short "soneca" v3 (refeito do zero, personagem PALITO): 22 planos, 21 cortes duros nos frames pedidos pelo
// roteiro e ~80 batidas DENTRO dos planos. Toda batida sai do public/soneca3/voice.json (t0/t1 de palavras) pelo kit
// (src/kit/lib/voz.ts). Nunca segundo chutado. SEM CTA. O último quadro (1316) é o frame 0.
import vozJson from "../../../public/soneca3/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1317; // 43,900 s
export const TL = DURACAO / FPS;
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
/** t0 (+d) da k-ésima palavra (1 = primeira) da linha l */
export const P = (l: number, k: number, d = 0) => VOZ[l - 1].palavras[k - 1].t0 + d;
/** t1 (+d) da k-ésima palavra da linha l */
export const Q = (l: number, k: number, d = 0) => VOZ[l - 1].palavras[k - 1].t1 + d;
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s na voz) acende JÁ no frame 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 21 cortes duros (frame do primeiro quadro do plano novo) ----------
export const CORTES = [50, 105, 152, 216, 276, 354, 417, 469, 546, 600, 652, 748, 805, 868, 943, 1000, 1049, 1108, 1167, 1226, 1272];
export const NP = CORTES.length + 1; // 22 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..22) do plano no frame f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 23 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
/** linha da narração de cada plano (para a nota do corte) */
export const LINHA = [1, 1, 2, 2, 3, 4, 5, 5, 6, 7, 7, 8, 9, 9, 10, 11, 11, 12, 12, 13, 13, 14];
export const ROSTO = [1, 13, 17, 22]; // closes de rosto (o rosto grande só aqui)
CORTES.forEach((c, i) => { const d = c - INI[i]; if (d < 45 || d > 96) throw new Error(`[soneca3] plano ${i + 1} com ${d} quadros (fora de 1,5–3,2 s)`); });
if (DURACAO - CORTES[20] < 45) throw new Error("[soneca3] último plano curto demais");

// ---------- batidas dentro de cada plano (s), todas em palavras da voz ----------
export const B = {
  s01: { pisca: P(1, 2, 0.18), z: P(1, 4), sobr: Q(1, 4, -0.25) },
  s02: { senta: P(1, 6), bat: P(1, 7), esvazia: Q(1, 7, -0.08), desaba: P(1, 8) },
  s03: { seta: P(2, 3), etq: Q(2, 4, 0.01), visto: P(2, 7) },
  s04: { seta: P(2, 10), gira: Q(2, 10, -0.18), recua: P(3, 1), fecha: P(3, 3) },
  s05: { surge: P(3, 5), pula: P(3, 7), acende: P(3, 9) },
  s06: { ondas: P(4, 2), rot: P(4, 5), sino: P(4, 6), pula: P(4, 8), volta: P(4, 8, 0.35) },
  s07: { vinte: P(5, 2), trinta: P(5, 4), inclina: P(5, 6) },
  s08: { pousa: P(5, 8), indigo: P(5, 10), rot: P(5, 11), ondas: P(5, 11, 0.4) },
  s09: { ondas: P(6, 2), apaga: P(6, 4), pulso: P(6, 5), rot: P(6, 6) },
  s10: { acende: P(7, 3), toca: P(7, 4), selo: P(7, 6) },
  s11: { mao: P(7, 9), puxa: P(7, 11), apaga: P(7, 11, 0.27) },
  s12: { senta: P(8, 3), foco: P(8, 4), tenta1: P(8, 6), tenta2: P(8, 7), etq: P(8, 10) },
  s13: { nevoa: P(9, 4), palp: P(9, 5), tomba: P(9, 6), pisca: Q(9, 6) },
  s14: { bola: P(9, 8), rot: P(9, 9), passo1: P(9, 10), passo2: P(9, 11, 0.24) },
  s15: { interr: P(10, 2), estica: P(10, 5), encolhe: P(10, 6, 0.1), texto: P(10, 8) },
  s16: { cai: P(11, 2), rot: P(11, 3), desliza: P(11, 4), pula: P(11, 5) },
  s17: { visto: P(11, 7), texto: P(11, 9), olha: P(12, 1) },
  s18: { monta: P(12, 4), corre: P(12, 5), rot: P(12, 6), brilha: P(12, 6, 0.38) },
  s19: { pula: P(12, 8), luzes: P(12, 9), topo: P(12, 10), sino: P(12, 12) },
  s20: { anda: P(13, 2), para: P(13, 5), x: P(13, 7), texto: P(13, 7, 0.32) },
  s21: { toca: P(13, 8, 0.17), estica: P(13, 9), arranca: P(13, 11), assenta: P(13, 11, 0.35) },
  s22: { abre: P(14, 3), olheira: P(14, 4), gancho: P(14, 5), converge: P(14, 6, 0.23) },
} as const;
const NOMES: Record<string, string> = {
  "s01.pisca": "piscada pesada e lenta", "s01.z": "um z escapa do tufo e estoura", "s01.sobr": "sobrancelhas caem, olheiras escurecem",
  "s02.senta": "senta num tranco", "s02.bat": "bateria pérola surge cheia", "s02.esvazia": "a bateria esvazia até coral", "s02.desaba": "ombros e cabeça desabam; texto MAIS CANSADO",
  "s03.seta": "seta coral entra girando", "s03.etq": "etiqueta CULPADO?", "s03.visto": "visto bege no travesseiro; a seta sai",
  "s04.seta": "seta coral aponta o relógio; texto É DO RELÓGIO", "s04.gira": "ponteiros giram rápido", "s04.recua": "câmera recua 35%", "s04.fecha": "olhos fecham, zZz sobe",
  "s05.surge": "a bolinha-cérebro surge no topo", "s05.pula": "pulinho para o degrau 1", "s05.acende": "degraus acendem em sequência; texto ESCADA DO SONO",
  "s06.ondas": "ondas pequenas e rápidas", "s06.rot": "rótulo SONO LEVE", "s06.sino": "sininho manteiga toca", "s06.pula": "a bolinha pula um degrau para cima", "s06.volta": "a bolinha volta ao degrau",
  "s07.vinte": "rótulo 20 MIN", "s07.trinta": "rótulo 30 MIN; a barra depois fica índigo", "s07.inclina": "câmera inclina; a escada escura aparece",
  "s08.pousa": "a bolinha pousa no degrau índigo", "s08.indigo": "o índigo toma o quadro", "s08.rot": "rótulo SONO PROFUNDO", "s08.ondas": "ondas longas e lentas",
  "s09.ondas": "as ondas ficam longas e lentas", "s09.apaga": "as luzinhas apagam uma a uma", "s09.pulso": "sobra um pulso fraco", "s09.rot": "rótulo QUASE DESLIGA",
  "s10.acende": "o despertador acende manteiga", "s10.toca": "o martelinho bate, o despertador pula", "s10.selo": "selo índigo SONO PROFUNDO",
  "s11.mao": "a mão do Palito agarra o cabo", "s11.puxa": "puxão seco; texto PUXAR A TOMADA", "s11.apaga": "a bolinha-cérebro apaga",
  "s12.senta": "em cima: o Palito senta, olhos vazios", "s12.foco": "a metade de baixo ganha luz", "s12.tenta1": "a bolinha tenta subir e escorrega", "s12.tenta2": "tenta de novo e escorrega", "s12.etq": "etiquetas CORPO SIM / CÉREBRO NÃO",
  "s13.nevoa": "névoa enche a cabeça", "s13.palp": "pálpebras caem até a metade", "s13.tomba": "a cabeça tomba; texto CABEÇA PESADA", "s13.pisca": "piscada lenta",
  "s14.bola": "a bola de ferro cai no chão", "s14.rot": "rótulo INÉRCIA DO SONO", "s14.passo1": "arrasta um passo", "s14.passo2": "segundo passo",
  "s15.interr": "ponto de interrogação pérola cai na régua", "s15.estica": "a seta estica a barra", "s15.encolhe": "a seta encolhe a barra", "s15.texto": "texto QUAL O TAMANHO CERTO?",
  "s16.cai": "PAYOFF: o marcador cai em 20 MIN (zoom-punch)", "s16.rot": "rótulo 20 MIN", "s16.desliza": "câmera desliza até o Palito pequeno", "s16.pula": "o Palito pula de pé",
  "s17.visto": "visto azul-céu ao lado do rosto", "s17.texto": "texto 20 MIN = SONO LEVE", "s17.olha": "os olhos viram para a direita",
  "s18.monta": "o lado que sobe se monta", "s18.corre": "o marcador corre até o fim", "s18.rot": "rótulo 90 MIN", "s18.brilha": "a curva inteira brilha",
  "s19.pula": "primeiro pulinho para cima", "s19.luzes": "as luzinhas acendem", "s19.topo": "chega ao degrau manteiga", "s19.sino": "sininho no topo; o Palito se espreguiça; texto CICLO INTEIRO",
  "s20.anda": "o marcador começa a andar", "s20.para": "o marcador para no meio do índigo", "s20.x": "X coral carimba", "s20.texto": "texto NO MEIO = PIOR",
  "s21.toca": "o despertador coral toca no alto", "s21.estica": "o elástico estica", "s21.arranca": "a bolinha é arrancada para cima", "s21.assenta": "o elástico balança e assenta",
  "s22.abre": "olhos pesados abrem pela metade", "s22.olheira": "olheiras escurecem, tufo arrepia", "s22.gancho": "o texto-gancho entra", "s22.converge": "pose converge na do frame 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[soneca3] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[soneca3] batida ${b.id} (${b.t.toFixed(2)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /rótulo|texto|etiqueta/.test(b.nome) ? "numero" : /câmera|zoom/.test(b.nome) ? "zoom-punch" : /surge|entra|cai|carimba/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO = "SONECA DEIXA MAIS CANSADO?";
/** a legenda desce nos closes de rosto (abaixo da boca) */
export const yLegenda = (f: number) => (ROSTO.includes(planoEm(f)) ? 1440 : planoEm(f) === 12 ? 1150 : 1250); // S12 (tela dividida): a legenda sobe para a bolinha caber acima de y 1500

// ---------- trilha: marcos da música (scripts/som_soneca3.py) ----------
export const HIT = B.s16.cai;
export const TRILHA = {
  /** o passa-baixa fecha um degrau em cada marco da descida (S05–S09) */
  degraus: [B.s05.pula, TS(7), B.s08.pousa, TS(9)],
  lenta: B.s08.pousa, puxao: B.s11.puxa, metade: B.s15.estica, revela: HIT, pesada: TS(20), loop: TS(22),
};

// ---------- SFX: só gravados da biblioteca (nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-transition", "whoosh-air", "whoosh-swoosh", "whoosh-transition", "whoosh-air", "whoosh-arrow", "whoosh-swoosh", "whoosh-transition", "whoosh-air", "whoosh-swoosh", "whoosh-fast", "whoosh-transition", "whoosh-tunnel", "whoosh-swoosh", "whoosh-air", "whoosh-transition", "whoosh-air"];
const PLANO_NOTA = ["", "o Palito no sofá", "o Palito dormindo na cama", "close do despertador", "a escada do sono", "close do degrau azul-céu", "a régua do cochilo", "a escada vista de baixo", "close da bolinha no fundo", "o quarto com o despertador", "close do plugue na tomada", "tela dividida", "close do rosto: cabeça pesada", "o Palito andando na sala", "a régua vazia", "PAYOFF: o começo da régua", "close do rosto descansado", "zoom-out: a escada em V", "a bolinha sobe a curva", "a régua inteira", "o fundo índigo e o elástico", "close do loop"];
/** um whoosh baixo e curto começando 3 quadros antes de cada um dos 21 cortes */
const TRANS: Sfx[] = CORTES.map((c, i) => ({ t: c / FPS - 3 * F1, som: WHOOSH[i + 1], vol: WHOOSH[i + 1] === "whoosh-tunnel" ? 0.085 : i + 2 === 16 ? 0.045 : 0.065, nota: `transição S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}: ${PLANO_NOTA[i + 1]} (começa 3 quadros antes do corte)`, dur: WHOOSH[i + 1] === "whoosh-tunnel" ? 0.55 : 0.34 }));
const clique = (t: number, nota: string, vol = 0.2): Sfx => ({ t, som: "camera-click", vol, nota, dur: 0.14 });
const vidro = (t: number, nota: string, vol = 0.2, dur = 0.4): Sfx => ({ t, som: "glass-hit", vol, nota, dur });
const coracao = (t: number, nota: string, vol = 0.24): Sfx => ({ t, som: "heartbeat-single", vol, nota, dur: 0.45, pb: 400 });
const grave = (t: number, nota: string, vol = 0.1, dur = 0.6): Sfx => ({ t, som: "rumble-bass", vol, nota, dur });
const baque = (t: number, nota: string, vol = 0.2, dur = 0.45): Sfx => ({ t, som: "impact-movie", vol, nota, dur });
const ar = (t: number, nota: string, vol = 0.08, dur = 0.45): Sfx => ({ t, som: "whoosh-air", vol, nota, dur });
const toque = (t: number, nota: string, vol = 0.12, vel = 1): Sfx => ({ t, som: "shimmer-touch", vol, nota, dur: 0.3, vel });
const tique = (t: number, nota: string, dur: number, vol = 0.2): Sfx => ({ t, som: "clock-tick-tock", vol, nota: `${nota} (recorte de ${dur.toFixed(1)} s)`, ini: 0.06, dur });
const bipe = (t: number, nota: string, vol = 0.12): Sfx => ({ t, som: "clock-alarm-beep", vol, nota: `${nota} (recorte de 0,3 s)`, ini: 0, dur: 0.3 });
const campainha = (t: number, nota: string, dur: number, vol: number, pb?: number): Sfx => ({ t, som: "clock-morning-alarm", vol, nota: `${nota} (recorte de ${dur.toFixed(1)} s${pb ? `, abafado com passa-baixa em ${pb} Hz` : ", claro"})`, ini: 0.12, dur, pb });
const bocejo = (t: number, nota: string, vol: number, dur: number): Sfx => ({ t, som: "yawn-deep", vol, nota: `${nota} (recorte de ${dur.toFixed(1)} s, sob a voz)`, ini: 1.55, dur });
/** duração de um pulinho da bolinha (o som cai 1 quadro depois do pouso) */
export const PULO = 0.26;
export const SFX: Sfx[] = [
  ...TRANS,
  // S01 — frame 0
  baque(F1, "frame 0: impacto baixo, 1 quadro depois do ataque", 0.22, 0.5), bocejo(B.s01.pisca, "S01: a piscada pesada (bocejo baixo, −16 dB)", 0.16, 0.9),
  // S02
  { t: B.s02.senta + 0.12, som: "footstep-grass-heavy", vol: 0.13, nota: "S02: senta num tranco (o corpo no sofá, baixo)", dur: 0.3 },
  ...[0, 1, 2].map((i) => clique(B.s02.esvazia + i * 0.075 + F1, `S02: a bateria esvazia, degrau ${i + 1}`, 0.12 + 0.02 * i)),
  // S03
  { t: B.s03.seta, som: "whoosh-arrow", vol: 0.1, nota: "S03: a seta coral entra girando", dur: 0.4 }, vidro(B.s03.visto + F1, "S03: visto bege no travesseiro (baixo)", 0.16),
  // S04
  tique(B.s04.gira, "S04: os ponteiros giram rápido, tempo passando", 0.7, 0.2), ar(B.s04.recua, "S04: a câmera recua (baixo)", 0.06, 0.5),
  // S05
  { t: B.s05.surge, som: "shimmer-whoosh", vol: 0.1, nota: "S05: a bolinha-cérebro surge no topo (baixo)", dur: 0.6 }, clique(B.s05.pula + PULO + F1, "S05: pulinho para o degrau 1"),
  // S06
  bipe(B.s06.sino, "S06: sininho manteiga ao lado (baixo)", 0.11), clique(B.s06.pula + PULO + F1, "S06: a bolinha pula fácil um degrau para cima", 0.18),
  // S07
  tique(TS(7) + 0.06, "S07: o marcador anda pela régua", 0.6, 0.18), clique(B.s07.vinte + F1, "S07: rótulo 20 MIN", 0.17), clique(B.s07.trinta + F1, "S07: rótulo 30 MIN", 0.2),
  // S08
  { t: B.s08.pousa + F1, som: "impact-heartbeat", vol: 0.26, nota: "S08: a bolinha pousa no degrau índigo", dur: 0.6 }, grave(B.s08.indigo, "S08: o índigo toma o quadro (curto e baixo)", 0.1, 0.6),
  // S09
  toque(B.s09.apaga, "S09: luzinha apaga (1)", 0.12, 1), toque(B.s09.apaga + 8 * F1, "S09: luzinha apaga (2, mais grave)", 0.1, 0.84), toque(B.s09.apaga + 16 * F1, "S09: luzinha apaga (3, mais grave)", 0.08, 0.7),
  coracao(B.s09.pulso, "S09: só um pulso fraco no centro (lento, abafado)", 0.22),
  // S10
  campainha(B.s10.toca + F1, "S10: o despertador toca no quarto", 1.0, 0.13, 900),
  // S11
  clique(B.s11.mao + 0.2, "S11: a mão do Palito agarra o cabo", 0.18), baque(B.s11.puxa + F1, "S11: puxão seco, o plugue sai (curto)", 0.26, 0.35), grave(B.s11.apaga, "S11: a bolinha-cérebro apaga (curto)", 0.1, 0.45),
  // S12
  ar(B.s12.senta, "S12: o Palito senta na cama (baixo)", 0.06, 0.4), vidro(B.s12.tenta1 + 0.3, "S12: a bolinha escorrega (1, baixo)", 0.12, 0.3), vidro(B.s12.tenta2 + 0.3, "S12: a bolinha escorrega (2, mais baixo)", 0.09, 0.3),
  // S13
  grave(B.s13.nevoa, "S13: a névoa enche a cabeça (baixo)", 0.08, 0.6), coracao(B.s13.tomba + F1, "S13: a cabeça tomba (abafado)", 0.2),
  // S14
  baque(B.s14.bola + 0.14, "S14: a bola de ferro cai no chão (bem baixo)", 0.11, 0.4),
  { t: B.s14.passo1 + 0.1, som: "footstep-grass-heavy", vol: 0.16, nota: "S14: arrasta um passo", dur: 0.3 }, { t: B.s14.passo2 + 0.1, som: "footstep-grass", vol: 0.14, nota: "S14: segundo passo", dur: 0.3 },
  // S15 (a música cai à metade em "tamanho"; coração + riser baixo nos últimos 1,5 s)
  clique(B.s15.interr + 0.16, "S15: o ponto de interrogação pousa na régua", 0.18),
  { t: HIT - 1.5, som: "riser-short", vol: 0.07, nota: "S15: tensão baixa nos últimos 1,5 s antes do payoff", dur: 1.5 }, coracao(HIT - 1.4, "S15: espera (abafado)", 0.18), coracao(HIT - 0.7, "S15: espera (abafado)", 0.2),
  // S16 — PAYOFF: tudo volta junto
  { t: HIT + F1, som: "impact-trailer", vol: 1.0, nota: "PAYOFF — o marcador cai em 20 MIN (o hit mais alto do vídeo, 1 quadro depois da imagem)", dur: 1.4, forte: true },
  campainha(HIT + 2 * F1, "PAYOFF: o despertador toca em 20 MIN, junto do hit", 1.5, 0.3), clique(B.s16.rot + F1, "S16: rótulo 20 MIN", 0.14), ar(B.s16.desliza, "S16: a câmera desliza até o Palito", 0.07, 0.4),
  // S17
  vidro(B.s17.visto + F1, "S17: visto azul-céu (baixo)", 0.14), bocejo(B.s17.texto + 0.05, "S17: espreguiçada", 0.11, 0.5),
  // S18
  ...[0, 1, 2].map((i) => clique(B.s18.monta + i * 0.16 + F1, `S18: degrau ${i + 1} do lado que sobe`, [0.13, 0.17, 0.21][i])), baque(B.s18.rot + F1, "S18: rótulo 90 MIN (baixo)", 0.14, 0.4),
  // S19
  clique(B.s19.pula + PULO + F1, "S19: pulinho para cima (1)", 0.15), clique(B.s19.pula + 0.32 + PULO + F1, "S19: pulinho para cima (2)", 0.17), clique(B.s19.topo + PULO + F1, "S19: chega ao degrau manteiga", 0.19),
  toque(B.s19.luzes, "S19: luzinha acende (1)", 0.09, 1), toque(B.s19.luzes + 0.1, "S19: luzinha acende (2, mais aguda)", 0.09, 1.19), toque(B.s19.luzes + 0.2, "S19: luzinha acende (3, mais aguda)", 0.09, 1.41),
  bipe(B.s19.sino, "S19: sininho no topo (bipe 1)", 0.12), bipe(B.s19.sino + 0.24, "S19: sininho no topo (bipe 2)", 0.12),
  // S20
  tique(B.s20.anda, "S20: o marcador anda", 0.5, 0.16), baque(B.s20.x + F1, "S20: X coral (curto)", 0.2, 0.35),
  // S21
  campainha(B.s21.toca, "S21: o despertador coral toca no alto", 0.8, 0.1, 900), { t: B.s21.arranca, som: "whoosh-arrow", vol: 0.11, nota: "S21: a bolinha é arrancada para cima", dur: 0.4 }, vidro(B.s21.arranca + 0.08, "S21: o elástico estala (baixo)", 0.12, 0.3),
  // S22 (a música volta ao estado do frame 0; o corte do loop não tem som extra)
  bocejo(B.s22.abre, "S22: os olhos abrem pela metade (bocejo baixo)", 0.12, 0.6),
].sort((a, b) => a.t - b.t);
SFX.forEach((s) => { if (s.som.startsWith("ambience")) throw new Error(`[soneca3] ambiência proibida: ${s.som}`); });
