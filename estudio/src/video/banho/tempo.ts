// Tempos do Short "banho" ("O que acontece se você dorme SEM tomar banho?"): TUDO sai de public/banho/voice.json (narração
// do Yuri) pelo kit (src/kit/lib/voz.ts). 20 planos, um por fala: o plano da linha N entra 2 quadros antes do t0 da
// linha N; sub-cortes e auges caem no t0 de palavras. Nunca segundo chutado.
// SEM CTA em ponto nenhum. Constante: a câmera macro dentro/sobre a trama do lençol e o despertador digital no canto.
// Cor reservada: VERDE-LIMÃO só nas bactérias (cor de código). Suor e óleo = mel translúcido. Ácaros = creme.
import vozJson from "../../../public/banho/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1780; // 59,333 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
/** t0 da i-ésima palavra (0 = primeira) da linha id */
export const P = (id: number, i: number) => VOZ[id - 1].palavras[i].t0;
const c = (s: number) => Math.max(0, s - 2 / FPS);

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

// ---------- sub-cortes (s): sempre 2 quadros antes do t0 de uma palavra ----------
export const SUB = {
  part1: c(P(1, 3)), aberto1: c(P(1, 6)),                               // cama | banho.
  esc2: c(P(2, 3)), esc3: c(P(2, 6)),                                   // ficou | você.
  ful3: c(P(3, 2)), pol3: c(P(3, 3)), suor3: c(P(3, 4)),                // rua, | pólen, | suor
  mancha4: c(P(4, 4)), trav4: c(P(4, 7)),                               // lençol | travesseiro.
  apaga5: c(P(5, 4)),                                                   // Você (apaga)
  escama6: c(P(6, 4)), pousa6: c(P(6, 6)),                              // solta | dela
  perto7: c(P(7, 2)), lados7: c(P(7, 5)),                               // Todo | tome
  gota8: c(P(8, 4)), brilho8: c(P(8, 8)),                               // junto | gordura.
  anda9: c(P(9, 4)), grupo9: c(P(9, 8)),                                // moram | isso
  toca10: c(P(10, 6)), nuvem10: c(P(10, 9)),                            // O (cheiro) | delas
  sobe11: c(P(11, 4)),                                                  // chegando
  patas12: c(P(12, 1)), boca12: c(P(12, 4)),                            // bichinhos | comem
  atras13: c(P(13, 3)), po13: c(P(13, 8)),                              // O (problema) | deles.
  nuvem14: c(P(14, 4)),                                                 // essa
  dentro15: c(P(15, 3)), fecha15: c(P(15, 7)),                          // acorda | entupido.
  quarto16: c(P(16, 2)), rel16: c(P(16, 9)),                            // uma | doente.
  dir17: c(P(17, 7)), fim17: c(P(17, 10)),                              // comida | cama.
  conv18: c(P(18, 4)), cima18: c(P(18, 6)),                             // servindo | jantar
  luz19: c(P(19, 1)), resto19: c(P(19, 4)),                             // Oito | banquete.
} as const;

// ---------- momentos de ação (s) ----------
export const M = {
  pousam: [P(1, 4), P(1, 5), P(1, 6)],                                  // sem | tomar | banho.: partículas pousam
  gruda: [P(2, 2), P(2, 4), P(2, 6)],                                   // inteiro | grudado | você.
  etiquetas: [P(3, 0), P(3, 2), P(3, 3), P(3, 4)],                      // Poeira | rua (fuligem) | pólen | suor (seco)
  escorre: P(4, 2), espalha: P(4, 4), punch4: P(4, 7),                  // escorre | lençol | travesseiro.
  rola5: P(5, 2), hora5: P(5, 3), apaga: P(5, 5),                       // primeira → hora. (00:00 → 01:00) | apaga.
  solta6: P(6, 4), pedacos: P(6, 5), pousa6: P(6, 8),                   // solta | pedacinhos | tempo
  normal: P(7, 1), todos: P(7, 2), banho7: P(7, 6), nao7: P(7, 8),      // normal. | Todo | banho | não.
  sem8: P(8, 2), suor8: P(8, 6), gordura8: P(8, 8),                     // sem | suor | gordura.
  chegam: P(9, 1), moram: P(9, 4), banquete: P(9, 10),                  // bactérias | moram | banquete.
  semCheiro: P(10, 3), toca: P(10, 6), cheiro: P(10, 7), delas: P(10, 9), comendo: P(10, 10), // não | O | cheiro | delas | comendo.
  desce: P(11, 1), silhuetas: P(11, 4), jantar11: P(11, 6),             // tem | chegando | jantar.
  acaro: P(12, 0), ticks0: P(12, 1), ticks1: P(12, 3), come: P(12, 4), morta: P(12, 6), // Ácaros | bichinhos → que | comem | morta.
  picam: P(13, 2), problema: P(13, 4), coco: P(13, 7), deles: P(13, 8), // picam. | problema | cocô | deles.
  onda: P(14, 3), poeira: P(14, 5), sobe: P(14, 6),                     // vira, | poeira | sobe.
  alergia: P(15, 2), acorda: P(15, 3), nariz: P(15, 6), entupido: P(15, 7),
  calma: P(16, 1), noite: P(16, 3), selo: P(16, 6), doente: P(16, 9),   // calma: | noite | não (selo) | doente.
  muda: P(17, 2), quantidade: P(17, 5), comida: P(17, 7), cama17: P(17, 10),
  revela: P(18, 0), deita: P(18, 3), servindo: P(18, 4), jantar: P(18, 6), deles18: P(18, 7),
  amanheceu: P(19, 0), oito: P(19, 1), horas: P(19, 2), banquete19: P(19, 4),
  hoje: P(20, 1), noite20: P(20, 3), novo: P(20, 6),
} as const;

/** os 8 ticks do contador de patas do ácaro (L12): de "bichinhos" a "que" */
export const TICKS = Array.from({ length: 8 }, (_, i) => M.ticks0 + ((M.ticks1 - M.ticks0) * i) / 7);

// ---------- o relógio (despertador 3D e contador de tela): cada salto é um corte/hit ----------
/** [início (s), "HH:MM"] */
export const HORAS: [number, string][] = [[0, "00:00"], [M.hora5, "01:00"], [PL(6), "02:00"], [PL(9), "04:00"], [PL(14), "06:00"], [SUB.quarto16, "07:59"], [PL(19), "08:00"], [PL(20), "00:00"]];
export const horaEm = (t: number) => { let k = 0; HORAS.forEach(([t0], i) => { if (t >= t0) k = i; }); return { i: k, texto: HORAS[k][1], desde: HORAS[k][0] }; };

export const GANCHO = { texto: "8 HORAS SEM BANHO", ate: PL(2) };
/** textos de tela (caixa escura no alto) */
export const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "O DIA INTEIRO NA PELE", de: P(2, 1), ate: PL(3) },
  { texto: "POEIRA", de: P(3, 0), ate: P(3, 3) },
  { texto: "POEIRA · PÓLEN", de: P(3, 3), ate: P(3, 4) },
  { texto: "POEIRA · PÓLEN · SUOR SECO", de: P(3, 4), ate: PL(4) },
  { texto: "PELE MORTA CAINDO", de: P(6, 3), ate: PL(7) },
  { texto: "TODO MUNDO SOLTA", de: P(7, 2), ate: PL(8) },
  { texto: "+ SUOR", de: P(8, 6), ate: P(8, 8) },
  { texto: "+ SUOR + GORDURA", de: P(8, 8), ate: PL(9) },
  { texto: "BANQUETE", de: P(9, 10), ate: PL(10) },
  { texto: "O CHEIRO É DELAS", de: P(10, 9), ate: PL(11) },
  { texto: "ÁCARO: COME PELE MORTA", de: P(12, 4), ate: PL(13) },
  { texto: "O PROBLEMA É O COCÔ", de: P(13, 4), ate: PL(14) },
  { texto: "ALERGIA", de: P(15, 2), ate: PL(16) },
  { texto: "NÃO É PERIGOSO", de: P(16, 6), ate: PL(17) },
  { texto: "POUCA × MUITA COMIDA", de: P(17, 5), ate: PL(18) },
  { texto: "VOCÊ SERVIU O JANTAR", de: P(18, 4), ate: PL(19) },
];

// ---------- trilha (scripts/som_banho.py lê estes tempos): cresce a cada salto do relógio ----------
export const TRILHA = { camadas: [PL(5), PL(9), PL(14)], cai: PL(16), revela: M.revela, loop: PL(20) };

// ---------- SFX: só arquivos gravados de estudio/sfx ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number };
const WH = ["whoosh-air", "whoosh-fast", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-windy"];
const corte = (t: number, i: number, nota: string, vol = 0.16, som?: string): Sfx => ({ t: Math.max(0, t - 3 / FPS), som: som ?? WH[i % WH.length], vol, nota: `transição: ${nota} (começa 3 quadros antes do corte)` });
const salto = (t: number, h: string): Sfx => ({ t, som: "camera-click", vol: 0.3, nota: `o relógio salta para ${h}`, dur: 0.12 });
/** pedacinhos esparsos e irregulares */
const esparso = (t0: number, t1: number, som: string, vol: number, nota: string, passo = [0.31, 0.44, 0.27, 0.52, 0.36], dur = 0.3): Sfx[] => { const out: Sfx[] = []; let t = t0, i = 0; while (t < t1) { out.push({ t, som, vol: vol * (0.75 + 0.5 * ((i * 7) % 5) / 4), nota: `${nota} ${i + 1}`, dur }); t += passo[i % passo.length]; i++; } return out; };
export const SFX: Sfx[] = [
  { t: 0, som: "rumble-bass", vol: 0.22, nota: "frame 0: o lençol afunda (alguém deita)", dur: 0.9 }, { t: 0.02, som: "shimmer-whoosh", vol: 0.16, nota: "frame 0: a chuva de partículas começa" },
  corte(SUB.part1, 0, "partículas pousando em câmera lenta"), ...M.pousam.map((t, i): Sfx => ({ t, som: i % 2 ? "footstep-grass" : "footsteps-snow", vol: 0.14, nota: `partícula pousa na trama ${i + 1}`, dur: 0.16, ini: 0.3 * i })),
  corte(SUB.aberto1, 1, "a cama inteira vista de cima", 0.2, "whoosh-tunnel"), { t: SUB.aberto1 + 0.1, som: "footstep-grass-heavy", vol: 0.26, nota: "a cama afunda (plano aberto)" },
  corte(PL(2), 2, "as partículas grudam na trama"), ...M.gruda.map((t, i): Sfx => ({ t, som: "footsteps-snow", vol: 0.14, nota: `grudam: montinho ${i + 1}`, dur: 0.2, ini: 0.5 * i })), corte(SUB.esc2, 3, "dolly-in: escala 2", 0.12), corte(SUB.esc3, 4, "dolly-in: escala 3", 0.12),
  corte(PL(3), 5, "close na poeira"), ...M.etiquetas.map((t, i): Sfx => ({ t, som: "shimmer-touch", vol: 0.2, nota: `etiqueta ${["POEIRA", "FULIGEM", "PÓLEN", "SUOR SECO"][i]}` })), corte(SUB.ful3, 0, "close na fuligem", 0.12), corte(SUB.pol3, 1, "close no pólen", 0.12), corte(SUB.suor3, 2, "close no suor seco", 0.12),
  corte(PL(4), 3, "corte lateral: lençol e travesseiro"), { t: M.escorre, som: "whoosh-windy", vol: 0.1, nota: "escorre: a gordura desce pelo fio", dur: 0.9 }, corte(SUB.mancha4, 4, "a mancha se espalha", 0.12), { t: M.espalha, som: "shimmer-whoosh", vol: 0.14, nota: "lençol: a mancha se espalha" },
  corte(SUB.trav4, 5, "o travesseiro", 0.14), { t: M.punch4, som: "impact-heartbeat", vol: 0.26, nota: "travesseiro: zoom-punch", dur: 0.7 },
  corte(PL(5), 0, "o despertador"), ...[0, 1, 2, 3].map((i): Sfx => ({ t: M.rola5 + ((M.hora5 - M.rola5) * i) / 4, som: "camera-click", vol: 0.1, nota: `primeira: os dígitos rolam ${i + 1}`, dur: 0.05 })), salto(M.hora5, "01:00"),
  { t: M.hora5 + 0.02, som: "impact-movie", vol: 0.34, nota: "hora: 01:00 (hit grave)", dur: 0.9 }, corte(SUB.apaga5, 1, "a trama no escuro", 0.12), { t: M.apaga, som: "camera-click", vol: 0.34, nota: "apaga: a luminária desliga" }, { t: M.apaga + 0.03, som: "rumble-bass", vol: 0.24, nota: "apaga: o quarto escurece (grave curto)", dur: 0.8 },
  corte(PL(6), 2, "a ilha de pele"), salto(PL(6), "02:00"), corte(SUB.escama6, 3, "uma escama se solta", 0.12), { t: M.solta6, som: "shimmer-touch", vol: 0.16, nota: "solta: a escama descola" },
  corte(SUB.pousa6, 4, "os flocos pousam", 0.12), ...esparso(M.pedacos, PL(7) - 0.2, "shimmer-touch", 0.1, "floco de pele caindo"),
  corte(PL(7), 5, "duas camas lado a lado"), { t: M.normal, som: "camera-click", vol: 0.2, nota: "normal: as duas etiquetas (BANHO / SEM BANHO)" }, corte(SUB.perto7, 0, "os flocos caem nas duas", 0.12), ...esparso(M.todos, SUB.lados7 - 0.15, "shimmer-touch", 0.09, "flocos nas duas camas"),
  corte(SUB.lados7, 1, "as duas camas de novo", 0.12), { t: M.banho7, som: "camera-click", vol: 0.2, nota: "banho: a etiqueta BANHO pulsa" }, { t: M.nao7, som: "camera-click", vol: 0.22, nota: "não: a etiqueta SEM BANHO pulsa" },
  corte(PL(8), 2, "o lado sem banho"), { t: M.sem8, som: "heartbeat-single", vol: 0.24, nota: "sem: o lado sem banho" }, corte(SUB.gota8, 3, "as gotas pousam nos flocos", 0.12), ...[0, 1, 2].map((i): Sfx => ({ t: M.suor8 + 0.17 * i, som: "glass-hit", vol: 0.1, nota: `suor: gota ${i + 1} gruda no floco`, dur: 0.18 })),
  corte(SUB.brilho8, 4, "seco × brilhante", 0.12), { t: M.gordura8, som: "shimmer-whoosh", vol: 0.2, nota: "gordura: os flocos viram pratos brilhantes" },
  corte(PL(9), 5, "as bactérias chegam"), salto(PL(9), "04:00"), ...Array.from({ length: 6 }, (_, i): Sfx => ({ t: M.chegam + 0.13 * i, som: "shimmer-touch", vol: 0.12 + 0.01 * i, nota: `bactérias: chegam em fila ${i + 1}`, dur: 0.25 })),
  corte(SUB.anda9, 0, "elas andam pelo fio", 0.12), ...Array.from({ length: 5 }, (_, i): Sfx => ({ t: M.moram + 0.19 * i, som: "shimmer-touch", vol: 0.12, nota: `moram: mais bactérias ${i + 1}`, dur: 0.25 })),
  corte(SUB.grupo9, 1, "zoom no grupo", 0.18, "whoosh-fast"), { t: M.banquete, som: "impact-epic", vol: 0.3, nota: "banquete: em volta da mesa", dur: 1.1 },
  corte(PL(10), 2, "close na gota"), { t: M.semCheiro, som: "camera-click", vol: 0.2, nota: "não: a gota sozinha, SEM CHEIRO" }, corte(SUB.toca10, 3, "a bactéria encosta na gota", 0.12), { t: M.toca, som: "glass-hit", vol: 0.12, nota: "O: a bactéria encosta", dur: 0.2 },
  { t: M.cheiro, som: "whoosh-air", vol: 0.22, nota: "cheiro: sai a nuvem parda", dur: 0.6 }, corte(SUB.nuvem10, 4, "o cheiro sobe", 0.12), { t: M.comendo, som: "whoosh-air", vol: 0.2, nota: "comendo: mais nuvens de cheiro", dur: 0.6, ini: 0.1 },
  corte(PL(11), 5, "a câmera desce pela trama", 0.18, "whoosh-tunnel"), { t: M.desce, som: "rumble-bass", vol: 0.16, nota: "tem: descendo para o colchão", dur: 1.6 }, corte(SUB.sobe11, 0, "debaixo do lençol", 0.12), { t: M.silhuetas, som: "riser-short", vol: 0.16, nota: "chegando: as silhuetas sobem (suspense)", dur: 1.1 },
  ...esparso(M.silhuetas + 0.1, PL(12) - 0.1, "footsteps-stones", 0.06, "passinhos subindo", [0.17, 0.26, 0.13, 0.22], 0.08),
  corte(PL(12), 1, "o ácaro"), { t: M.acaro, som: "impact-movie", vol: 0.3, nota: "Ácaros: ele entra em close", dur: 0.8 }, corte(SUB.patas12, 2, "as oito patas", 0.12), ...TICKS.map((t, i): Sfx => ({ t, som: "camera-click", vol: 0.12 + 0.012 * i, nota: `contador de patas: ${i + 1}`, dur: 0.06 })),
  corte(SUB.boca12, 3, "ele mastiga o floco", 0.12), ...esparso(M.come, PL(13) - 0.1, "footsteps-stones", 0.07, "mastigando (bem baixo e picado)", [0.15, 0.23, 0.12, 0.2, 0.17], 0.07),
  corte(PL(13), 4, "ele de frente"), { t: M.picam, som: "camera-click", vol: 0.2, nota: "picam: NÃO PICA" }, corte(SUB.atras13, 5, "por trás do ácaro", 0.12), { t: M.coco, som: "impact-heartbeat", vol: 0.3, nota: "cocô: zoom-punch na bolinha", dur: 0.7 }, { t: M.coco + 0.02, som: "glass-hit", vol: 0.1, nota: "cocô: a bolinha sai", dur: 0.15 },
  corte(SUB.po13, 0, "as bolinhas viram poeira", 0.12), { t: M.deles, som: "shimmer-whoosh", vol: 0.14, nota: "deles: a poeira cinza paira" },
  corte(PL(14), 1, "virada: o lençol se move"), salto(PL(14), "06:00"), { t: PL(14), som: "impact-epic", vol: 0.26, nota: "VIRADA", dur: 1.0 }, { t: M.onda - 0.12, som: "whoosh-swoosh", vol: 0.26, nota: "vira: a onda passa pelo lençol" }, { t: M.onda, som: "rumble-bass", vol: 0.22, nota: "vira: o tecido sacode", dur: 0.9 },
  corte(SUB.nuvem14, 2, "a nuvem de poeira", 0.12), { t: M.sobe, som: "riser-short", vol: 0.16, nota: "sobe: a nuvem sobe com a câmera", dur: 0.8 },
  corte(PL(15), 3, "a narina", 0.2, "whoosh-tunnel"), { t: M.alergia, som: "whoosh-air", vol: 0.2, nota: "alergia: a poeira é puxada para dentro", dur: 0.7 }, corte(SUB.dentro15, 4, "dentro do túnel", 0.12), { t: M.nariz, som: "rumble-bass", vol: 0.2, nota: "nariz: a parede incha", dur: 0.9 },
  corte(SUB.fecha15, 5, "o túnel quase fecha", 0.12), { t: M.entupido, som: "heartbeat-single", vol: 0.3, nota: "entupido: fechou" },
  corte(PL(16), 0, "zoom-out do túnel", 0.2, "whoosh-tunnel"), corte(SUB.quarto16, 1, "o quarto", 0.12), salto(SUB.quarto16, "07:59"), { t: M.selo, som: "glass-hit", vol: 0.36, nota: "não: o selo de check cai" }, corte(SUB.rel16, 2, "de perto", 0.1),
  corte(PL(17), 3, "os dois lençóis", 0.1), { t: M.quantidade, som: "camera-click", vol: 0.18, nota: "quantidade: POUCA" }, corte(SUB.dir17, 4, "o lado sem banho de perto", 0.08), { t: M.comida, som: "camera-click", vol: 0.2, nota: "comida: MUITA" }, corte(SUB.fim17, 5, "os dois lados", 0.08),
  { t: M.revela, som: "impact-trailer", vol: 1.0, nota: "REVELAÇÃO: o lençol é a mesa posta (o hit mais alto)" }, { t: M.revela + 0.08, som: "shimmer-whoosh", vol: 0.22, nota: "a mesa posta aparece" },
  corte(SUB.conv18, 0, "os convidados", 0.12), { t: M.servindo, som: "glass-hit", vol: 0.14, nota: "servindo: os pratos", dur: 0.3 }, corte(SUB.cima18, 1, "a mesa vista de cima", 0.12), { t: M.jantar, som: "impact-heartbeat", vol: 0.26, nota: "jantar: a mesa inteira", dur: 0.8 },
  corte(PL(19), 2, "amanheceu: o despertador"), salto(PL(19), "08:00"), { t: M.amanheceu, som: "heartbeat-fast", vol: 0.3, nota: "Amanheceu: o despertador vibra (alarme)", dur: 0.85 }, { t: M.amanheceu, som: "impact-movie", vol: 0.3, nota: "08:00 em zoom-punch", dur: 0.8 },
  corte(SUB.luz19, 3, "a luz da janela invade a trama", 0.12), { t: M.oito, som: "shimmer-whoosh", vol: 0.2, nota: "Oito: a luz da janela" }, corte(SUB.resto19, 4, "o que sobrou do banquete", 0.12), { t: M.banquete19, som: "heartbeat-single", vol: 0.24, nota: "banquete: as sobras" },
  corte(PL(20), 5, "noite de novo: o mesmo macro do frame 0", 0.2), salto(PL(20), "00:00"), { t: M.noite20, som: "shimmer-whoosh", vol: 0.14, nota: "noite: a chuva de partículas recomeça (loop)" }, { t: DURACAO / FPS - 0.3, som: "rumble-bass", vol: 0.16, nota: "o lençol começa a afundar de novo (emenda no frame 0)", dur: 0.3 },
];

const E = (t: number, tipo: Evento["tipo"], nome: string): Evento => ({ t, tipo, nome });
export const EVENTOS: Evento[] = [
  ...ORDEM.map((id) => E(PLANOS[id], "corte", id)), ...Object.entries(SUB).map(([k, v]) => E(v, "corte", k)), ...TEXTOS.map((x) => E(x.de, "entra", x.texto)), ...HORAS.slice(1).map(([t, h]) => E(t, "numero", h)),
  ...M.pousam.map((t) => E(t, "estado", "pousa")), ...M.gruda.map((t) => E(t, "estado", "gruda")), ...M.etiquetas.map((t) => E(t, "entra", "etiqueta")), E(M.escorre, "estado", "escorre"), E(M.espalha, "estado", "espalha"), E(M.punch4, "zoom-punch", "travesseiro"),
  E(M.rola5, "estado", "dígitos rolam"), E(M.apaga, "estado", "apaga"), E(M.solta6, "estado", "escama"), E(M.pedacos, "estado", "flocos"), E(M.pousa6, "estado", "pousam"), E(M.normal, "entra", "etiquetas"), E(M.banho7, "estado", "banho"), E(M.nao7, "estado", "sem banho"),
  E(M.sem8, "estado", "lado"), E(M.suor8, "estado", "gotas"), E(M.gordura8, "estado", "brilho"), E(M.chegam, "estado", "chegam"), E(M.moram, "estado", "andam"), E(M.banquete, "zoom-punch", "banquete"), E(M.semCheiro, "entra", "sem cheiro"), E(M.toca, "estado", "encosta"), E(M.cheiro, "estado", "nuvem"), E(M.comendo, "estado", "nuvens"),
  E(M.desce, "estado", "desce"), E(M.silhuetas, "estado", "silhuetas"), E(M.jantar11, "estado", "chegam"), E(M.acaro, "zoom-punch", "ácaro"), ...TICKS.map((t, i) => E(t, "numero", `pata ${i + 1}`)), E(M.come, "estado", "mastiga"), E(M.morta, "estado", "morde"),
  E(M.picam, "entra", "não pica"), E(M.coco, "zoom-punch", "cocô"), E(M.deles, "estado", "poeira"), E(M.onda, "estado", "onda"), E(M.poeira, "estado", "nuvem"), E(M.sobe, "estado", "sobe"), E(M.acorda, "estado", "entra"), E(M.nariz, "estado", "incha"), E(M.entupido, "estado", "fecha"),
  E(M.calma, "estado", "zoom-out"), E(M.selo, "zoom-punch", "selo"), E(M.muda, "entra", "etiquetas"), E(M.comida, "entra", "muita"), E(M.cama17, "zoom-punch", "cama"), E(M.revela, "zoom-punch", "mesa posta"), E(M.deita, "estado", "convidados"), E(M.jantar, "estado", "de cima"), E(M.deles18, "estado", "brinde"),
  E(M.amanheceu, "zoom-punch", "08:00"), E(M.horas, "estado", "luz"), E(M.banquete19, "estado", "sobras"), E(M.hoje, "estado", "noite"), E(M.noite20, "estado", "chuva"), E(M.novo, "estado", "afunda"),
];

/** a hora mostrada no quadro (na L05 os dígitos rolam de 00:00 a 01:00 entre "primeira" e "hora") */
export const horaTela = (t: number) => {
  if (t >= M.rola5 && t < M.hora5) return `00:${String(Math.min(45, 15 * (1 + Math.floor(((t - M.rola5) / (M.hora5 - M.rola5)) * 3)))).padStart(2, "0")}`;
  return horaEm(t).texto;
};
