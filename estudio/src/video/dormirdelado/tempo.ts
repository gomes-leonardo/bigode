// Tempos do Short "dormir de lado" ("Dormir do mesmo lado faz mal?"), a 60 fps: 22 planos, 21 cortes duros nos quadros
// pedidos, 6 transições de câmera 3D contínuas (T1–T6, sem corte) e as batidas DENTRO dos planos, com os tempos do pedido
// (que saem do public/dormirdelado/voice.json). SEM CTA. O último quadro (2879) emenda no quadro 0.
import vozJson from "../../../public/dormirdelado/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 2880; // 48,000 s (períodos dos efeitos: divisores de 2880 — 30, 48, 60, 96, 120, 160, 240, 288, 480)
const TEXTOS = [
  "Você sempre dorme do mesmo lado? Seu corpo pode estar cobrando a conta.",
  "Mais de seis em cada dez adultos dormem de lado.",
  "E o lado muda o que acontece no estômago: do lado esquerdo, o ácido volta menos.",
  "Em ratos, o cérebro limpou mais lixo de lado do que de bruços. Em gente, falta testar.",
  "Só que o seu ombro não pensa assim.",
  "O lado de baixo carrega o peso do corpo: ombro, quadril e pescoço.",
  "Quem dorme sempre do mesmo lado pode acordar dolorido, ou com o braço dormente.",
  "Mas a virada é esta: você provavelmente nem fica do mesmo lado a noite toda.",
  "A cada ciclo de sono, uns noventa minutos, o corpo costuma virar sozinho.",
  "Só que, se você sempre volta pro mesmo lado, o desequilíbrio pode crescer.",
  "Ajuda: um travesseiro entre as pernas e alternar os lados.",
  "Então, hoje à noite, antes de apagar a luz, se pergunte:",
];
/** o voice.json do pedido (sem o campo texto: o texto de cada linha vem da tabela do pedido) */
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 21 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [102, 246, 414, 570, 696, 852, 1020, 1140, 1260, 1392, 1530, 1656, 1782, 1917, 2046, 2190, 2316, 2448, 2556, 2667, 2772];
export const NP = CORTES.length + 1; // 22 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..22) do plano no quadro f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 23 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 90) throw new Error(`[lado] cortes ${CORTES[i - 1]} e ${c} a menos de 1,5 s`); });
if (CORTES.length !== 21) throw new Error("[lado] são 21 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 144, b: 240, plano: 2, nome: "guindaste de 1,4 m + órbita de 40°: da cama com o Palito até a vista de cima com o calendário" },
  T2: { a: 732, b: 840, plano: 6, nome: "órbita de 45° em volta do rato de vidro + mergulho na cabeça até o cérebro lilás" },
  T3: { a: 1278, b: 1386, plano: 10, nome: "dolly lateral ao longo do tronco de vidro: ombro → quadril → pescoço" },
  T4: { a: 1812, b: 1908, plano: 14, nome: "dolly lateral ao longo da fita de horas da noite" },
  T5: { a: 2352, b: 2436, plano: 18, nome: "inclina 12° + órbita de 30° acompanhando a pendência da gangorra" },
  T6: { a: 2784, b: 2880, plano: 22, nome: "push-in do plano aberto do quarto até o rosto do Palito deitado (converge no quadro 0)" },
} as const;
export type IdTrans = keyof typeof TRANS;
/** cubic-bezier(0.45, 0, 0.15, 1) das transições de câmera (ease in-out, sem tranco) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
/** progresso 0→1 da transição no quadro f (b = quadro em que a câmera chega; padrão: o fim da janela) */
export const kTrans = (k: IdTrans, f: number, b: number = TRANS[k].b, a: number = TRANS[k].a) => bezTrans(Math.min(1, Math.max(0, (f - a) / (b - a))));
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 8; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** deriva lenta antes de uma transição (velocidade v constante de a até b e caindo a zero até c, sem tranco): distância (unid.) */
export const deriva = (t: number, a: number, b: number, c: number, v: number) => { if (t <= a) return 0; if (t <= b) return v * (t - a); const x = Math.min(t, c) - b, L = c - b; return v * (b - a) + v * (x - (x * x) / (2 * L)); };

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { aperta: 0.35, arregala: 0.75, gota: 1.1, relogio: 1.4 },
  s02: { entra: 1.78, texto: 2.15, t1: 2.4, calendario: 3.0, vinco: 3.6, fimT1: 3.9 },
  s03: { camas: 4.15, texto: 4.65, acendem: 5.2, avanca: 5.8, seis: 6.4 },
  s04: { entra: 6.95, texto: 7.35, balanca: 7.8, sobe: 8.3, gota: 8.9 },
  s05: { gira: 9.55, texto: 9.9, desce: 10.3, texto2: 10.8, seca: 11.2 },
  s06: { entra: 11.65, texto: 12.0, t2: 12.2, atravessa: 12.9, pontos: 13.4, fimT2: 13.85 },
  s07: { entram: 14.25, texto: 14.6, corre: 15.0, texto2: 15.5, limpo: 16.0, texto3: 16.45 },
  s08: { entra: 17.05, texto: 17.45, desce: 17.95, xis: 18.4, avanca: 18.8 },
  s09: { entra: 19.05, texto: 19.45, setas: 19.9, afunda: 20.4, deforma: 20.85 },
  s10: { ombro: 21.05, texto: 21.35, quadril: 22.0, pescoco: 22.6, fimT3: 23.0 },
  s11: { entra: 23.25, texto: 23.65, senta: 24.1, mao: 24.6, relogio: 25.1 },
  s12: { entra: 25.55, texto: 25.95, palido: 26.4, faiscas: 26.8, dedos: 27.2 },
  s13: { punch: 27.6, texto: 28.0, vira: 28.5, fantasma: 29.0, texto2: 29.4 },
  s14: { entra: 29.75, texto: 30.1, t4: 30.2, m1: 30.7, m2: 31.2, m3: 31.65 },
  s15: { entra: 32.0, texto: 32.4, anel: 32.9, sino: 33.4, onda2: 33.85 },
  s16: { entra: 34.15, texto: 34.55, vira: 35.0, zz: 35.5, avanca: 36.0 },
  s17: { entra: 36.55, texto: 36.95, volta: 37.4, afunda: 37.9, volta2: 38.3 },
  s18: { entra: 38.65, texto: 39.05, t5: 39.2, pende: 39.7, bloco: 40.2, fimT5: 40.55 },
  s19: { entra: 40.85, texto: 41.2, travesseiro: 41.6, alinha: 42.0, visto: 42.4 },
  s20: { entra: 42.65, texto: 43.05, setas: 43.45, passa: 43.85, visto: 44.3 },
  s21: { entra: 44.5, texto: 44.9, cordinha: 45.3, apaga: 45.7, deita: 46.1 },
  s22: { afasta: 46.25, t6: 46.6, coral: 47.0, rosto: 47.4, ultimo: 47.8 },
} as const;
const NOMES: Record<string, string> = {
  "s01.aperta": "a mão aperta o ombro e o brilho coral cresce 10%", "s01.arregala": "as sobrancelhas tortas sobem e os olhos arregalam mais", "s01.gota": "uma gota de suor azul-céu escorre da testa pela bochecha", "s01.relogio": "o relógio de cabeceira troca o minuto e um ZZ de vidro sobe e some",
  "s02.entra": "a cama de maquete entra (mola 0,8) e a luz da lua varre o lençol", "s02.texto": "texto SEMPRE O MESMO LADO", "s02.t1": "T1 começa: guindaste e órbita para a vista de cima", "s02.calendario": "o calendário entra pela borda; as 7 folhas viram uma de cada vez", "s02.vinco": "o vinco acende em coral em cada folha", "s02.fimT1": "T1 termina: vista de cima com o vinco do mesmo lado",
  "s03.camas": "as 10 camas entram em stagger de 4 quadros", "s03.texto": "texto MAIS DE 6 EM 10", "s03.acendem": "os 6 bonecos de lado acendem em manteiga (stagger de 5 quadros)", "s03.avanca": "os outros 4 ficam apagados; a câmera avança 8%", "s03.seis": "um 6 de vidro gira sobre as camas e para",
  "s04.entra": "o tronco de vidro entra (mola 0,8), luz de lua", "s04.texto": "texto LADO DIREITO", "s04.balanca": "o estômago balança e o ácido chega à boca do tubo", "s04.sobe": "o ácido sobe pelo esôfago em 30 quadros, coral nas bordas", "s04.gota": "a câmera avança 8% e uma gota de ácido salta até a garganta",
  "s05.gira": "o tronco gira 180° e para (mola 0,8), luz menta", "s05.texto": "texto LADO ESQUERDO", "s05.desce": "o ácido desce e fica no fundo do estômago", "s05.texto2": "texto O ÁCIDO VOLTA MENOS + visto menta", "s05.seca": "a boca do esôfago fica seca e brilha em menta",
  "s06.entra": "o rato de vidro entra deslizando (mola 0,8), luz de lua", "s06.texto": "texto ESTUDO COM RATOS", "s06.t2": "T2 começa: órbita e avanço para a cabeça", "s06.atravessa": "a câmera atravessa o vidro da cabeça; o cérebro lilás grande", "s06.pontos": "os pontos cinza-marrom flutuam em volta do cérebro", "s06.fimT2": "T2 termina: a câmera flutua em frente ao cérebro",
  "s07.entram": "os dois cérebros entram em stagger de 6 quadros", "s07.texto": "texto DE LADO: LIMPA MAIS", "s07.corre": "o líquido azul-céu corre pelos canais e arrasta os pontos pela base", "s07.texto2": "texto DE BRUÇOS: MENOS (os pontos parados à direita)", "s07.limpo": "o cérebro da esquerda fica limpo e brilha em menta", "s07.texto3": "a interrogação de vidro surge; texto EM GENTE?",
  "s08.entra": "o ombro de vidro entra (mola 0,8)", "s08.texto": "texto O OMBRO NÃO CONCORDA", "s08.desce": "o osso desce e a cartilagem brilha em coral", "s08.xis": "o prato com o X coral entra", "s08.avanca": "a câmera avança 8% sobre a cartilagem",
  "s09.entra": "o tronco deitado entra; o colchão afunda", "s09.texto": "texto O PESO TODO", "s09.setas": "as setas coral descem uma a uma (stagger de 5 quadros)", "s09.afunda": "o osso do ombro afunda e a cartilagem afina", "s09.deforma": "o colchão se deforma em volta do ombro; a câmera avança 6%",
  "s10.ombro": "o ponto coral do ombro acende e pulsa", "s10.texto": "texto OMBRO; T3 começa", "s10.quadril": "o ponto do quadril acende; texto QUADRIL", "s10.pescoco": "o ponto do pescoço acende; texto PESCOÇO", "s10.fimT3": "T3 termina: os 3 pontos coral acesos",
  "s11.entra": "o quarto entra (mola 0,8); a luz manteiga cresce em 10 quadros", "s11.texto": "texto ACORDA DOLORIDO", "s11.senta": "o Palito se senta na beira da cama (20 quadros)", "s11.mao": "a mão vai ao ombro e o brilho coral acende", "s11.relogio": "o ponteiro do relógio passa um minuto",
  "s12.entra": "o braço entra deslizando (mola 0,8)", "s12.texto": "texto BRAÇO DORMENTE", "s12.palido": "o braço fica pálido em 20 quadros", "s12.faiscas": "as 12 faíscas manteiga faíscam pela mão", "s12.dedos": "os dedos tremem uma vez; a câmera avança 6%",
  "s13.punch": "corte da virada: zoom-punch 1,10 → 1,00", "s13.texto": "texto A VIRADA", "s13.vira": "o Palito gira 180° deitado para o outro lado (40 quadros)", "s13.fantasma": "o fantasma azul-céu fica no lado antigo", "s13.texto2": "a câmera sobe 6%; texto VOCÊ NEM FICA NO MESMO LADO",
  "s14.entra": "a fita de horas entra de baixo (mola 0,8)", "s14.texto": "texto A NOITE TODA?", "s14.t4": "T4 começa: dolly lateral ao longo da fita", "s14.m1": "o boneco muda de lado no 1º marcador; um pino acende", "s14.m2": "muda de novo no 2º marcador; outro pino", "s14.m3": "muda no 3º marcador; T4 termina",
  "s15.entra": "o relógio de vidro entra (mola 0,8), anel aceso", "s15.texto": "texto A CADA 90 MINUTOS", "s15.anel": "o anel completa uma volta em 40 quadros; a onda sobe", "s15.sino": "o sino de vidro toca; o anel recomeça", "s15.onda2": "a segunda onda sobe; a câmera avança 6%",
  "s16.entra": "a cama entra (mola 0,8); o Palito dorme", "s16.texto": "texto VIRA SOZINHO", "s16.vira": "o Palito gira 180° para o outro lado (40 quadros)", "s16.zz": "um ZZ de vidro sobe e some; um check menta no lençol", "s16.avanca": "a câmera avança 6%",
  "s17.entra": "o colchão entra (mola 0,8)", "s17.texto": "texto SEMPRE VOLTA PRO MESMO LADO", "s17.volta": "o boneco sai do vinco, gira e volta (30 quadros)", "s17.afunda": "o vinco afunda 15% e acende em coral", "s17.volta2": "o boneco gira e volta de novo; o vinco afunda mais",
  "s18.entra": "a gangorra entra (mola 0,8)", "s18.texto": "texto DESEQUILÍBRIO", "s18.t5": "T5 começa: a câmera inclina e orbita", "s18.pende": "a gangorra pende para o bloco grosso (mola 0,5)", "s18.bloco": "um 3º bloco menor aparece no lado fino e pisca em coral", "s18.fimT5": "T5 termina com a gangorra inclinada",
  "s19.entra": "as pernas entram (mola 0,8), linha coral acesa", "s19.texto": "texto TRAVESSEIRO ENTRE AS PERNAS", "s19.travesseiro": "o travesseiro bege entra entre os joelhos (20 quadros)", "s19.alinha": "a linha do quadril se alinha: coral → menta", "s19.visto": "o visto menta aparece; a câmera avança 6%",
  "s20.entra": "a cama entra (mola 0,8), o boneco à esquerda", "s20.texto": "texto ALTERNAR OS LADOS", "s20.setas": "as duas setas menta acendem (stagger de 6 quadros)", "s20.passa": "o boneco passa para a direita (40 quadros)", "s20.visto": "o visto menta aparece em cima das setas",
  "s21.entra": "o quarto entra (mola 0,8), abajur aceso", "s21.texto": "texto HOJE À NOITE", "s21.cordinha": "o Palito puxa a cordinha do abajur", "s21.apaga": "a luz do abajur baixa em 10 quadros; a lua domina", "s21.deita": "o Palito deita de lado",
  "s22.afasta": "o quarto se afasta do abajur; a lua cresce desfocada", "s22.t6": "T6 começa: push-in até o rosto", "s22.coral": "o brilho coral volta a pulsar no ombro", "s22.rosto": "o rosto chega em E1; o gancho já cheio", "s22.ultimo": "o último quadro é o quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[lado] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[lado] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|sobe|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["DORMIR DO MESMO LADO", "FAZ MAL?"];
/** no close de rosto (S01 e a S22 inteira, que termina no rosto) a legenda desce para baixo da boca */
export const yLegenda = (f: number) => { const n = planoEm(f); return n === 1 || n === 22 ? 1440 : 1250; };

// ---------- trilha: marcos da música (scripts/som_dormirdelado.py) ----------
export const HIT = TS(19); // 40,80 s: TUDO VOLTA JUNTO (saída prática)
export const TRILHA = { s02: TS(2), s03: TS(3), s05: TS(5), s06: TS(6), s08: TS(8), s11: TS(11), s13: TS(13), s15: TS(15), s17: TS(17), hit: HIT, loop: TS(21) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
// `pk` = pico alvo (dBFS) do recorte. Whoosh, clique e bolha ≤ −28; o sopro do payoff ≤ −18. `forte` = a música baixa
// 3 dB (rampa de 10 quadros) um instante antes. `ini` = início do recorte dentro do arquivo (s).
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const RE = (pk: number) => Math.min(-23, pk + 7.5);
const ROT_W = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy"];
const WHOOSH = CORTES.map((_, i) => ROT_W[i % 6]);
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4, 0.36, 0.38, 0.34, 0.46, 0.42, 0.38, 0.4];
const PKW = [-28.6, -29.2, -28.3, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.6, -29.2, -28.9];
/** um whoosh baixo e curto começando 6 quadros (0,10 s) antes de cada um dos 21 cortes (o nome vem da cena que ENTRA) */
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31, dur = 0.14): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur });
const vidro = (t: number, nota: string, pk = -30, ini?: number, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.7, ini, forte });
const brilho = (t: number, nota: string, pk = -31, vel = 1): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.7, vel });
/** batimento único: recorte baixo, cada um com volume e início um pouco diferentes (nunca um batimento fixo) */
const coracao = (t: number, nota: string, pk: number, ini: number): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), ini, nota: `${nota} (abafado, passa-baixa 400 Hz, recorte a partir de ${ini.toFixed(2)} s)`, dur: 0.45, pb: 400 });
/** recorte de lençol / giro (whoosh-air de 0,3–0,5 s, bem baixo) */
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
/** recorte de água/bolha: 0,3–0,5 s, fade 0,05 s, pico ≤ −28 */
const agua = (t: number, som: string, nota: string, dur = 0.35, pk = -30, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  coracao(b.s01.aperta, "S01: o brilho coral no ombro (heartbeat-single, baixo)", -30.2, 0), brilho(b.s01.gota, "S01: a gota de suor (baixo)", -32), clique(b.s01.relogio, "S01: o relógio troca o minuto (baixo)", -31.5),
  // S02 — a cama de cima (T1)
  brilho(b.s02.entra, "S02: a cama entra (baixo)", -32), vidro(b.s02.texto, "S02: texto SEMPRE O MESMO LADO (baixo)"), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.4, -32.5),
  clique(b.s02.calendario, "S02: as folhas começam a virar (baixo)", -31.5), clique(b.s02.vinco + 0.07, "S02: o vinco acende nas folhas (outro intervalo, baixo)", -32),
  // S03 — dez camas
  vidro(b.s03.camas, "S03: as camas entram (baixo)", -30.5, 0.9), vidro(b.s03.texto, "S03: texto MAIS DE 6 EM 10 (baixo)", -30), brilho(b.s03.acendem, "S03: os bonecos de lado acendem (baixo)", -31.5), clique(b.s03.seis, "S03: o 6 de vidro para (baixo)", -31),
  // S04 — lado direito: o ácido sobe
  brilho(b.s04.entra, "S04: o tronco entra (baixo)", -32), vidro(b.s04.texto, "S04: texto LADO DIREITO (baixo)", -30.5), agua(b.s04.balanca, "liquid-bubble", "S04: o ácido balançando (liquid-bubble, baixo)", 0.4, -30.5, 0.02), agua(b.s04.gota, "water-bubble", "S04: a gota de ácido (water-bubble, baixo)", 0.32, -31),
  // S05 — lado esquerdo: o ácido fica no fundo
  brilho(b.s05.gira, "S05: o tronco gira (baixo)", -32, 0.96), vidro(b.s05.texto, "S05: texto LADO ESQUERDO (baixo)", -30.5), agua(b.s05.desce, "liquid-bubble", "S05: o ácido descendo (liquid-bubble, outro trecho)", 0.4, -31, 0.08, 0.92),
  vidro(b.s05.texto2, "S05: texto O ÁCIDO VOLTA MENOS (baixo)", -31, 0.35), clique(b.s05.texto2 + 0.06, "S05: o visto menta (baixo)", -31.5),
  // S06 — o rato de vidro (T2)
  brilho(b.s06.entra, "S06: o rato entra (baixo)", -32), vidro(b.s06.texto, "S06: texto ESTUDO COM RATOS (baixo)", -30.5), sopro(b.s06.t2, "whoosh-tunnel", "S06: início de T2 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -32.5), agua(b.s06.pontos, "water-bubble", "S06: os pontos flutuam (water-bubble, baixo)", 0.32, -31, 0.03),
  // S07 — o cérebro limpando (momento-chave)
  brilho(b.s07.entram, "S07: os cérebros entram (baixo)", -32), vidro(b.s07.texto, "S07: texto DE LADO: LIMPA MAIS (baixo)", -30.5), agua(b.s07.corre, "liquid-bubble", "S07: o líquido correndo (liquid-bubble, baixo)", 0.45, -30.5, 0.12, 1.05),
  vidro(b.s07.texto2, "S07: texto DE BRUÇOS: MENOS (baixo)", -31, 0.7), clique(b.s07.limpo, "S07: o brilho menta (baixo)", -31), vidro(b.s07.texto3, "S07: texto EM GENTE? (baixo)", -31, 0.2),
  // S08 — o ombro não concorda (a dor: faixa D)
  brilho(b.s08.entra, "S08: o ombro entra (baixo)", -32), vidro(b.s08.texto, "S08: texto O OMBRO NÃO CONCORDA (baixo)", -30.5), coracao(b.s08.desce, "S08: a cartilagem brilha", -30.8, 0.02), clique(b.s08.xis, "S08: o X coral (baixo)", -31),
  // S09 — o peso do corpo (momento-chave)
  brilho(b.s09.entra, "S09: o tronco entra (baixo)", -32), vidro(b.s09.texto, "S09: texto O PESO TODO (baixo)", -30.5), agua(b.s09.setas, "liquid-bubble", "S09: as setas descendo (liquid-bubble, baixo)", 0.35, -31, 0.2, 0.9),
  { t: b.s09.afunda + F1, som: "impact-movie", pk: -29, dur: 0.5, ini: 0.12, nota: "S09: o osso afunda (impact-movie, recorte curto e bem baixo, 1 quadro depois)", forte: true },
  // S10 — ombro, quadril e pescoço (T3)
  coracao(b.s10.ombro, "S10: o ponto do ombro", -31, 0.01), sopro(b.s10.texto, "whoosh-swoosh", "S10: início de T3 (baixo)", 0.4, -33), vidro(b.s10.texto + 0.03, "S10: texto OMBRO (baixo)", -31),
  coracao(b.s10.quadril, "S10: o ponto do quadril (intervalo diferente)", -30.4, 0.04), vidro(b.s10.quadril + 0.05, "S10: texto QUADRIL (baixo)", -31.5, 0.35), coracao(b.s10.pescoco, "S10: o ponto do pescoço (intervalo diferente)", -31.4, 0.025), vidro(b.s10.pescoco + 0.05, "S10: texto PESCOÇO (baixo)", -31.5, 0.7),
  // S11 — acorda dolorido
  brilho(b.s11.entra, "S11: o quarto entra (baixo)", -32), vidro(b.s11.texto, "S11: texto ACORDA DOLORIDO (baixo)", -30.5), coracao(b.s11.mao, "S11: o brilho coral no ombro", -30.6, 0.03), clique(b.s11.relogio, "S11: o ponteiro do relógio (baixo)", -31.5),
  // S12 — o braço dormente
  brilho(b.s12.entra, "S12: o braço entra (baixo)", -32), vidro(b.s12.texto, "S12: texto BRAÇO DORMENTE (baixo)", -30.5), brilho(b.s12.faiscas, "S12: as faíscas — toque 1 (baixo)", -31.5, 1.06), brilho(b.s12.faiscas + 0.27, "S12: as faíscas — toque 2 (outro intervalo, baixo)", -32.5, 0.93),
  // S13 — a virada: a música cai à metade
  { t: b.s13.punch + F1, som: "impact-movie", pk: -28, dur: 0.5, ini: 0.12, nota: "S13: o zoom-punch da virada (impact-movie, recorte curto e baixo, 1 quadro depois)", forte: true },
  vidro(b.s13.texto, "S13: texto A VIRADA (baixo)", -30.5), sopro(b.s13.vira, "whoosh-air", "S13: o giro do Palito (recorte de lençol, whoosh-air)", 0.42, -32, 0.02), brilho(b.s13.fantasma, "S13: o fantasma azul-céu (baixo)", -31.5), vidro(b.s13.texto2, "S13: texto VOCÊ NEM FICA NO MESMO LADO (baixo)", -31, 0.35),
  // S14 — a noite toda (T4)
  vidro(b.s14.entra, "S14: a fita entra (baixo)", -31, 1.1), vidro(b.s14.texto, "S14: texto A NOITE TODA? (baixo)", -30.5), sopro(b.s14.t4, "whoosh-swoosh", "S14: início de T4 (baixo)", 0.4, -33),
  clique(b.s14.m1, "S14: 1º marcador (baixo)", -31), clique(b.s14.m2 + 0.03, "S14: 2º marcador (intervalo diferente)", -31.5), clique(b.s14.m3 - 0.02, "S14: 3º marcador (intervalo diferente)", -31),
  // S15 — o ciclo de 90 minutos (os sinos: 2 recortes diferentes do glass-hit)
  vidro(b.s15.entra, "S15: o relógio entra (baixo)", -31, 0.9), vidro(b.s15.texto, "S15: texto A CADA 90 MINUTOS (baixo)", -30.5), brilho(b.s15.anel, "S15: o anel completa a volta (baixo)", -31.5),
  vidro(b.s15.sino, "S15: o sino de vidro — toque 1 (glass-hit, recorte a partir de 0,55 s, bem baixo)", -32, 0.55), vidro(b.s15.onda2, "S15: o sino de vidro — toque 2 (glass-hit, recorte a partir de 1,05 s, bem baixo)", -32.5, 1.05),
  // S16 — o corpo vira sozinho
  brilho(b.s16.entra, "S16: a cama entra (baixo)", -32), vidro(b.s16.texto, "S16: texto VIRA SOZINHO (baixo)", -30.5), sopro(b.s16.vira, "whoosh-air", "S16: o giro do Palito (recorte de lençol, whoosh-air)", 0.45, -32, 0.06), clique(b.s16.zz, "S16: o check menta (baixo)", -31),
  // S17 — o vinco e o voltar ao mesmo lado
  brilho(b.s17.entra, "S17: o colchão entra (baixo)", -32), vidro(b.s17.texto, "S17: texto SEMPRE VOLTA PRO MESMO LADO (baixo)", -30.5), sopro(b.s17.volta, "whoosh-air", "S17: o boneco gira e volta (recorte de lençol)", 0.38, -32, 0.03),
  { t: b.s17.afunda + F1, som: "impact-movie", pk: -30, dur: 0.45, ini: 0.15, nota: "S17: o vinco afunda (impact-movie, recorte bem baixo, 1 quadro depois)", forte: true }, sopro(b.s17.volta2, "whoosh-air", "S17: o boneco gira de novo (outro recorte, intervalo diferente)", 0.34, -32.5, 0.1),
  // S18 — o desequilíbrio (T5)
  brilho(b.s18.entra, "S18: a gangorra entra (baixo)", -32), vidro(b.s18.texto, "S18: texto DESEQUILÍBRIO (baixo)", -30.5), sopro(b.s18.t5, "whoosh-swoosh", "S18: início de T5 (baixo)", 0.4, -33),
  { t: b.s18.pende + F1, som: "impact-movie", pk: -28.5, dur: 0.5, ini: 0.12, nota: "S18: a gangorra pende (impact-movie, recorte curto e baixo, 1 quadro depois)", forte: true },
  // S19 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: HIT, som: "shimmer-whoosh", pk: -22.5, nota: "PAYOFF: tudo volta (shimmer-whoosh, o alívio)", dur: 1.1, forte: true }, { t: HIT + 0.04, som: "whoosh-windy", pk: -29.5, nota: "PAYOFF: whoosh-windy junto do shimmer (o alívio)", dur: 0.6 },
  brilho(b.s19.entra + 0.1, "S19: as pernas entram (bem baixo, sob o payoff)", -35), vidro(b.s19.texto, "S19: texto TRAVESSEIRO ENTRE AS PERNAS (bem baixo, sob o payoff)", -36), clique(b.s19.travesseiro, "S19: o travesseiro encaixa (baixo)", -31), brilho(b.s19.visto, "S19: o visto menta (baixo)", -31.5),
  // S20 — alternar os lados
  brilho(b.s20.entra, "S20: a cama entra (baixo)", -32), vidro(b.s20.texto, "S20: texto ALTERNAR OS LADOS (baixo)", -30.5), sopro(b.s20.passa, "whoosh-air", "S20: o boneco passa para o outro lado (recorte de lençol)", 0.42, -32, 0.05), clique(b.s20.visto, "S20: o visto menta (baixo)", -31),
  // S21 — antes de apagar a luz
  brilho(b.s21.entra, "S21: o quarto entra (baixo)", -32), vidro(b.s21.texto, "S21: texto HOJE À NOITE (baixo)", -30.5), clique(b.s21.cordinha, "S21: a cordinha do abajur (baixo)", -30.5), sopro(b.s21.deita, "whoosh-air", "S21: o Palito deita (recorte de lençol)", 0.4, -32.5, 0.08),
  // S22 — loop: a música volta ao estado do quadro 0
  brilho(b.s22.afasta, "S22: o quarto se afasta (baixo)", -32.5), sopro(b.s22.t6, "whoosh-tunnel", "S22: início de T6 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5), coracao(b.s22.coral, "S22: o brilho coral volta ao ombro", -31.2, 0.015),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[lado] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drip|footstep/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[lado] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[lado] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[lado] SFX passa do fim: ${s.nota}`);
});
{ const ag = SFX.filter((s) => s.agua); ag.forEach((s, i) => { if (i && s.t < ag[i - 1].t + ag[i - 1].dur! - 1e-6) throw new Error(`[lado] dois recortes de água ao mesmo tempo: ${ag[i - 1].nota} / ${s.nota}`); });
  const sinos = SFX.filter((s) => /sino/.test(s.nota)).map((s) => s.ini); if (new Set(sinos).size !== sinos.length) throw new Error(`[lado] os sinos precisam de recortes diferentes`);
  const cor = SFX.filter((s) => s.som === "heartbeat-single"); if (new Set(cor.map((s) => s.ini)).size !== cor.length || new Set(cor.map((s) => s.pk)).size < 4) throw new Error("[lado] os batimentos precisam de início e volume diferentes"); }
