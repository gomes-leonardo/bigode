// Tempos do Short "segurar espirro" ("Segurar espirro faz mal?"): 24 planos, 23 cortes duros nos frames pedidos e 128
// batidas DENTRO dos planos. Toda batida sai do public/espirro/voice.json (t0 de uma palavra + deslocamento), nunca de
// segundo chutado. SEM CTA. O último quadro (1297) é o frame 0.
import vozJson from "../../../public/espirro/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1298; // 43,267 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
/** t0 (+d) da k-ésima palavra (1 = primeira) da linha l */
export const P = (l: number, k: number, d = 0) => VOZ[l - 1].palavras[k - 1].t0 + d;
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s na voz) acende JÁ no frame 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 23 cortes duros (frame do primeiro quadro do plano novo) ----------
export const CORTES = [51, 100, 150, 198, 249, 299, 346, 399, 448, 495, 542, 608, 684, 735, 812, 860, 936, 984, 1044, 1095, 1146, 1198, 1246];
export const NP = CORTES.length + 1; // 24 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..24) do plano no frame f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 25 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const ROSTO = [1, 21, 23, 24]; // closes de rosto (o rosto grande só aqui)
INI.slice(1).forEach((c, i) => { const d = c - INI[i]; if (d < 45 || d > 78) throw new Error(`[espirro] plano ${i + 1} com ${d} quadros (fora de 1,5–2,6 s)`); });

// ---------- batidas dentro de cada plano (s): t0 de uma palavra da voz + deslocamento ----------
export const B = {
  s01: { suor: P(1, 2, 0.133), incha: P(1, 4, 0.09), riscos: P(1, 5, 0.167) },
  s02: { aperta: P(1, 7, 0.157), riscos: P(1, 9, -0.117), texto: P(1, 10, -0.103), gota: P(1, 11, 0.088), olha: P(2, 1, -0.23) },
  s03: { forca: P(2, 1, 0.05), texto: P(2, 2), joinha: P(2, 2, 0.32), anel: P(2, 3, -0.173), duvida: P(2, 4, 0.079) },
  s04: { interr: P(2, 7, -0.079), texto: P(2, 8, 0.001), orbita: P(3, 1, -0.246), coca: P(3, 1, 0.004), hesita: P(3, 3, -0.18) },
  s05: { gira: P(3, 5, 0.063), po: P(3, 6, -0.11), texto: P(3, 7, -0.003), sopro: P(3, 8, -0.002), pulsa: P(3, 10, 0.02) },
  s06: { jorro: P(3, 12, -0.06), voam: P(3, 14, 0.137), texto: P(3, 15, 0.05), aneis: P(3, 16, 0.24), somem: P(4, 1, -0.212) },
  s07: { dedo: P(4, 2, -0.018), corre: P(4, 3, 0.01), texto: P(4, 4, -0.27), volta: P(4, 5, -0.033), terceira: P(4, 6, 0.11) },
  s08: { entra: P(4, 7, 0.09), incha: P(4, 8, -0.162), texto: P(4, 9, -0.003), setas: P(4, 10, -0.131), vibra: P(4, 11, -0.125), setas2: P(4, 12, 0.075) },
  s09: { cabeca: P(4, 13, -0.065), pulsa: P(4, 14, 0.028), texto: P(5, 1, -0.328), onda: P(5, 1, 0.002), seta: P(5, 2, 0.171) },
  s10: { dolly: P(5, 3, 0.039), tubo: P(5, 5, -0.109), texto: P(5, 6, 0.031), viaja: P(5, 7, -0.278), timpano: P(5, 8, -0.013) },
  s11: { anel: P(5, 9, 0.174), texto: P(5, 10, -0.026), pontos: P(5, 11, -0.043), palito: P(5, 12, 0.184), brilha: P(6, 1, -0.245) },
  s12: { selo: P(6, 1, 0.055), setas: P(6, 3, 0.115), estufa: P(6, 5, 0.098), racha: P(6, 7, 0.003), texto: P(6, 8, -0.179), pop: P(6, 8, 0.151) },
  s13: { palito: P(7, 2, 0.036), anel: P(7, 4, 0.001), desce: P(7, 6, -0.007), texto: P(7, 8, -0.035), mancha: P(7, 9, -0.172), corte: P(7, 10, 0.016), pescoco: P(8, 1, -0.355) },
  s14: { palmas: P(8, 1, -0.005), texto: P(8, 2, 0.147), halo: P(8, 3, -0.023), pisca: P(8, 5, -0.14), dedo: P(8, 6, 0.047) },
  s15: { cartas: P(8, 7, -0.021), texto: P(8, 9, -0.003), vira1: P(8, 11, -0.043), vira2: P(8, 12, -0.348), tampa: P(8, 12, 0.002), shh: P(8, 14, 0.008), cadeado: P(9, 1, -0.251) },
  s16: { volta: P(9, 1, -0.001), texto: P(9, 2, -0.135), visto: P(9, 4, -0.119), joinha: P(9, 4, 0.231) },
  s17: { grade: P(9, 5, -0.112), texto: P(9, 7, -0.059), vistos: P(9, 7, 0.291), push: P(9, 8, 0.08), careta: P(9, 9, 0.184), onda: P(9, 11, -0.022), aneis: P(9, 13, 0.021), alivio: P(9, 13, 0.221) },
  s18: { halo: P(10, 1, -0.35), texto: P(10, 1, -0.1), boca: P(10, 3, -0.062), pinca: P(10, 4, -0.272), tufo: P(10, 5, -0.057) },
  s19: { mao: P(10, 6, -0.042), bate: P(10, 8, -0.072), texto: P(10, 10, 0.046), volta: P(10, 12, 0.055), setas: P(10, 13, -0.039), anel: P(11, 1, -0.247) },
  s20: { luz: P(11, 1, 0.053), texto: P(11, 2, 0.025), calendario: P(11, 3, 0.204), vistos: P(11, 5, -0.022), ombros: P(11, 6, 0.035) },
  s21: { close: P(11, 7, 0.176), visto: P(11, 8, 0.037), texto: P(11, 9, -0.005), timpano: P(11, 10, 0.044), ok: P(11, 10, 0.394) },
  s22: { inspira: P(12, 1, -0.034), braco: P(12, 3, -0.112), texto: P(12, 4, 0.15), setas: P(12, 5, 0.148), inclina: P(12, 6, -0.146) },
  s23: { close: P(12, 7, -0.105), espirro: P(12, 8, 0.005), texto: P(12, 8, 0.285), aneis: P(13, 1, -0.088), ombros: P(13, 3, -0.03) },
  s24: { franze: P(13, 4, 0.088), riscos: P(13, 5, 0.029), pinca: P(13, 7, -0.042), incha: P(13, 9, 0.098), gancho: P(13, 10, -0.009), converge: P(13, 10, 0.241) },
} as const;
const NOMES: Record<string, string> = {
  "s01.suor": "duas gotas de suor azul-céu escorrem da testa", "s01.incha": "as bochechas incham mais e os olhos arregalam", "s01.riscos": "3 riscos de coceira coral estalam acima da pinça", "s02.aperta": "a pinça aperta o nariz: anel pérola de pressão",
  "s02.riscos": "3 riscos de coceira coral pulam acima da cabeça", "s02.texto": "texto SEGURA", "s02.gota": "a bochecha incha e uma gota cai na mesa", "s02.olha": "ele olha de lado; o colega vira a página",
  "s03.forca": "piscada e sorriso forçado tremendo", "s03.texto": "texto NINGUÉM PERCEBE", "s03.joinha": "joinha tremendo e uma gota escorre", "s03.anel": "o anel pérola pulsa duas vezes na pinça",
  "s03.duvida": "a sobrancelha esquerda sobe: dúvida", "s04.interr": "a interrogação gigante cai (mola)", "s04.texto": "texto FAZ MAL?", "s04.orbita": "uma interrogação pequena orbita a cabeça",
  "s04.coca": "ele coça o lugar do nariz e franze", "s04.hesita": "risco coral estala e a mão hesita", "s05.gira": "a cabeça de vidro gira até o perfil e a cavidade acende", "s05.po": "o pó ocre entra pela narina e assenta",
  "s05.texto": "texto EXPLOSÃO DE AR", "s05.sopro": "o sopro pérola vira nuvem na cavidade", "s05.pulsa": "a cavidade pulsa coral pálido 3 vezes", "s06.jorro": "a rajada pérola sai pela narina empurrando o pó",
  "s06.voam": "as partículas ocre voam e giram", "s06.texto": "texto PRA FORA", "s06.aneis": "anéis pérola saem da narina", "s06.somem": "o pó vira pontinhos que somem",
  "s07.dedo": "o dedo de vidro cai e fecha a narina (mola)", "s07.corre": "o ar pérola corre e bate no dedo", "s07.texto": "texto O AR NÃO SAI", "s07.volta": "o ar volta e bate: anel coral",
  "s07.terceira": "terceira batida: o dedo treme", "s08.entra": "a câmera entra na cavidade: a bolha colada na parede", "s08.incha": "a bolha incha", "s08.texto": "texto FICA PRESO",
  "s08.setas": "setas coral surgem nas paredes", "s08.vibra": "a bolha incha mais e a parede vibra", "s08.setas2": "mais duas setas coral estalam", "s09.cabeca": "a cabeça inteira com setas coral por dentro",
  "s09.pulsa": "a cabeça incha 2% e pulsa", "s09.texto": "texto APERTA POR DENTRO", "s09.onda": "segunda onda de setas coral", "s09.seta": "seta grande coral aponta para o ouvido",
  "s10.dolly": "câmera desliza: a cavidade sai, o ouvido entra", "s10.tubo": "o ar pérola entra no tubinho", "s10.texto": "texto OUVIDO", "s10.viaja": "o fluxo viaja até a câmara do ouvido",
  "s10.timpano": "o tímpano aparece e vibra", "s11.anel": "plano aberto: o anel pérola contorna o tubinho", "s11.texto": "texto TUBINHO com linha apontando", "s11.pontos": "pontos pérola correm pelo tubo",
  "s11.palito": "o Palito pequeno entra apontando e pisca", "s11.brilha": "o tubo brilha e os pontos aceleram", "s12.selo": "selo CASO REAL cai no canto", "s12.setas": "close do tímpano com setas coral empurrando",
  "s12.estufa": "o disco estufa", "s12.racha": "a rachadura coral se abre", "s12.texto": "texto TÍMPANO", "s12.pop": "pop: anéis coral e fragmentos de vidro",
  "s13.palito": "o Palito pequeno entra ao lado da cabeça", "s13.anel": "um anel pérola circula a garganta", "s13.desce": "câmera desce pelo tubo da garganta", "s13.texto": "texto GARGANTA",
  "s13.mancha": "uma mancha coral aparece na parede", "s13.corte": "a mancha vira um cortezinho coral com brilho", "s13.pescoco": "o Palito leva a mão ao pescoço e faz careta", "s14.palmas": "as duas palmas sobem: calma",
  "s14.texto": "texto CALMA", "s14.halo": "o halo muda de coral para manteiga", "s14.pisca": "a sobrancelha sobe e ele pisca devagar", "s14.dedo": "um dedo sobe: um detalhe",
  "s15.cartas": "duas cartas de vidro entram deslizando", "s15.texto": "texto UM JEITO", "s15.vira1": "a carta da esquerda vira: mão em pinça", "s15.vira2": "a carta da direita vira: sem mão",
  "s15.tampa": "as cartas viram de volta e a tampa desce", "s15.shh": "o Palito sobe com o dedo nos lábios", "s15.cadeado": "o cadeado coral fecha a tampa", "s16.volta": "TUDO VOLTA: a luz sobe, braços abertos, anéis pérola",
  "s16.texto": "texto BOA NOTÍCIA", "s16.visto": "o visto menta gigante cai atrás", "s16.joinha": "joinha e olhos em arco", "s17.grade": "a grade de 9 Palitos de pinça no nariz",
  "s17.texto": "texto É RARO", "s17.vistos": "8 viram carinhas tranquilas com visto menta", "s17.push": "câmera em push-in no do centro", "s17.careta": "o do centro faz careta e leva a mão ao ouvido",
  "s17.onda": "uma onda coral vira dois riscos acima da orelha", "s17.aneis": "os outros soltam o ar: anéis pérola", "s17.alivio": "o do centro respira aliviado", "s18.halo": "o halo volta a coral pálido",
  "s18.texto": "texto PERIGOSO", "s18.boca": "a mão esquerda tapa a boca", "s18.pinca": "a outra mão pinça o nariz: bochechas incham", "s18.tufo": "o tufo vibra e uma gota de suor cai",
  "s19.mao": "a mão de vidro fecha narina e boca", "s19.bate": "o ar bate nas duas saídas: dois X coral", "s19.texto": "texto SEM SAÍDA", "s19.volta": "o ar volta pelo tubinho para o ouvido",
  "s19.setas": "setas coral por todos os lados; a cabeça treme", "s19.anel": "anel coral no tímpano", "s20.luz": "a luz volta à manteiga; o dedo encosta no nariz", "s20.texto": "texto DE LEVE",
  "s20.calendario": "o calendário entra com 3 dias riscados em menta", "s20.vistos": "dois vistos menta estalam", "s20.ombros": "ele dá de ombros", "s21.close": "close: olhos com brilho, sorriso largo",
  "s21.visto": "visto menta enorme atrás da cabeça", "s21.texto": "texto QUASE NUNCA MACHUCA", "s21.timpano": "o tímpano mini intacto com visto menta", "s21.ok": "ele pisca e faz sinal de ok",
  "s22.inspira": "de perfil, ele inspira: o peito sobe", "s22.braco": "ele dobra o braço e leva o cotovelo à frente do rosto", "s22.texto": "texto DEIXA SAIR", "s22.setas": "setas pérola curvas mostram o caminho livre",
  "s22.inclina": "ele inclina a cabeça para trás: vai espirrar", "s23.close": "close: o rosto entra no cotovelo", "s23.espirro": "O ESPIRRO: rajada pérola no cotovelo; a cabeça recua", "s23.texto": "texto NO COTOVELO",
  "s23.aneis": "a nuvem vira anéis; olhos em arco", "s23.ombros": "os ombros caem e o tufo balança", "s24.franze": "o nariz coça: ele franze o rosto", "s24.riscos": "3 riscos de coceira coral estalam",
  "s24.pinca": "a pinça sobe devagar até o nariz", "s24.incha": "as bochechas incham e os olhos arregalam", "s24.gancho": "o texto-gancho entra", "s24.converge": "a pose converge na do frame 0",
};

export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[espirro] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[espirro] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto|selo/.test(b.nome) ? "numero" : /câmera/.test(b.nome) ? "zoom-punch" : /entra|cai|sobe/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO = "SEGURAR ESPIRRO FAZ MAL?";
/** nos closes de rosto a legenda desce para baixo da boca; na grade (S17) fica abaixo da última fileira */
export const yLegenda = (f: number) => { const n = planoEm(f); return ROSTO.includes(n) ? 1440 : n === 17 ? 1440 : 1250; };

// ---------- trilha: marcos da música (scripts/som_espirro.py) ----------
export const HIT = 27.05;
export const TRILHA = { s05: TS(5), s07: TS(7), s08: TS(8), s09: TS(9), tapado: TS(12), regancho: TS(14), regancho2: P(8, 1, 0.005), hit: HIT, perigo: TS(18), leve: TS(20), loop: 41.55 };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
// `pk` = pico alvo em dBFS do recorte já processado (a regra de volume de 08/12: whoosh e clique ≤ −28; espirro e sopro
// do payoff ≤ −18). O script corta o silêncio do começo de cada arquivo (ataque no instante t) ou, com `pico`, põe o
// ponto mais alto do recorte no instante t. `forte` = a música baixa 3 dB um instante antes.
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; pico?: boolean };
const F1 = 1 / FPS;
/** realce dos efeitos de ação (vidro, coração, brilho, grave, riser, passo, explosão): +4 dB, nunca acima de −21 dBFS */
const RE = (pk: number) => Math.min(-21, pk + 4);
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-tunnel", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast"];
const DURW = [0.42, 0.36, 0.4, 0.38, 0.32, 0.5, 0.45, 0.34, 0.4, 0.36, 0.3, 0.55, 0.8, 0.38, 0.4, 0.36, 0.33, 0.5, 0.44, 0.35, 0.4, 0.37, 0.31];
const PKW = [-31, -32, -30.5, -31.5, -32, -31, -30.5, -32, -31, -31.5, -32, -31, -32.5, -31, -30.5, -31.5, -32, -31, -30.5, -32, -31, -31.5, -32];
/** um whoosh baixo e curto começando 3 quadros antes de cada um dos 23 cortes (o nome vem da cena que ENTRA) */
const TRANS: Sfx[] = CORTES.map((c, i) => ({ t: c / FPS - 3 * F1, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], nota: `transição S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 3 quadros antes do corte, ${DURW[i]} s)` }));
const clique = (t: number, nota: string, pk = -31): Sfx => ({ t: t + F1, som: "camera-click", pk, nota, dur: 0.14 });
const vidro = (t: number, nota: string, pk = -30, dur = 0.4, forte = false): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur, forte });
const coracao = (t: number, nota: string, pk = -29): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: RE(pk), nota: `${nota} (abafado, passa-baixa 400 Hz)`, dur: 0.45, pb: 400 });
const brilho = (t: number, nota: string, pk = -31, vel = 1): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.45, vel });
const grave = (t: number, nota: string, dur = 0.6, pk = -27): Sfx => ({ t, som: "rumble-bass", pk: RE(pk), nota, dur });
const subida = (a: number, b: number, nota: string, pk = -31): Sfx => ({ t: a, som: "riser-short", pk: RE(pk), nota, dur: b - a });
const passo = (t: number, nota: string, pk = -30): Sfx => ({ t: t + F1, som: "footstep-grass", pk: RE(pk), nota, dur: 0.3 });
const b = B;
export const SFX: Sfx[] = [
  ...TRANS,
  // S01 — frame 0: a caixinha A já tocando + batida abafada 1 quadro depois do ataque
  coracao(0, "S01: batida abafada no frame 0 (1 quadro depois do ataque)", -28), brilho(b.s01.suor, "S01: as gotas de suor (baixo)", -32), clique(b.s01.riscos, "S01: riscos de coceira (baixo)", -31.5),
  // S02
  clique(b.s02.aperta, "S02: anel de pressão (baixo)", -32), clique(b.s02.riscos, "S02: riscos de coceira (baixo)", -30.5), vidro(b.s02.texto, "S02: texto SEGURA (baixo)"), coracao(b.s02.gota, "S02: batida abafada"),
  // S03
  vidro(b.s03.texto, "S03: texto NINGUÉM PERCEBE (baixo)", -30.5), brilho(b.s03.joinha, "S03: joinha (baixo)", -32, 1.08), coracao(b.s03.anel, "S03: batida abafada", -29.5),
  // S04
  clique(b.s04.interr + 0.12, "S04: a interrogação cai e pousa", -30), vidro(b.s04.texto, "S04: texto FAZ MAL? (baixo)", -30), coracao(b.s04.hesita, "S04: batida abafada", -28.5),
  // S05 — a pressão começa
  brilho(b.s05.po, "S05: o pó entra (baixo)", -32, 0.94), { t: b.s05.texto + F1, som: "explosion-short", pk: RE(-26), nota: "S05: explosão de ar (baixo)", dur: 0.6, forte: true }, subida(b.s05.sopro, 8.25, "S05: o sopro cresce (riser curto 7,62–8,25 s)"),
  // S06
  { t: b.s06.jorro + F1, som: "explosion-short", pk: RE(-25), nota: "S06: o jorro sai pela narina (1 quadro depois)", dur: 0.7, forte: true, vel: 1.08 }, vidro(b.s06.texto, "S06: texto PRA FORA (baixo)", -30.5), brilho(b.s06.aneis, "S06: anéis pérola (baixo)", -31.5),
  // S07
  vidro(b.s07.dedo, "S07: o dedo de vidro fecha a narina", -27.5, 0.45, true), coracao(b.s07.corre, "S07: o ar bate (abafado)", -28.5), vidro(b.s07.texto, "S07: texto O AR NÃO SAI (baixo)", -31), coracao(b.s07.volta, "S07: o ar bate de novo (abafado)", -27.5),
  // S08
  subida(b.s08.incha, 13.2, "S08: riser baixo de 11,9 a 13,2 s", -32), clique(b.s08.setas, "S08: setas coral (1)", -31), clique(b.s08.setas2, "S08: setas coral (2)", -30), grave(b.s08.vibra, "S08: a parede vibra (baixo)", 0.55, -28), vidro(b.s08.texto, "S08: texto FICA PRESO (baixo)", -31.5),
  // S09
  coracao(b.s09.pulsa, "S09: a cabeça pulsa (abafado)", -28.5), vidro(b.s09.texto, "S09: texto APERTA POR DENTRO (baixo)", -30.5), coracao(b.s09.onda, "S09: segunda onda (abafado)", -31), grave(b.s09.onda + 0.05, "S09: segunda onda (baixo)", 0.6, -30),
  // S10
  brilho(b.s10.tubo, "S10: o ar entra no tubinho (baixo)", -31.5, 1.06), vidro(b.s10.texto, "S10: texto OUVIDO (baixo)", -30.5), clique(b.s10.timpano, "S10: o tímpano aparece e vibra", -30.5),
  // S11
  brilho(b.s11.texto, "S11: rótulo TUBINHO (baixo)", -31.5, 0.94), passo(b.s11.palito, "S11: o Palito pequeno entra (baixo)", -31), clique(b.s11.brilha, "S11: o tubo brilha (baixo)", -31.5),
  // S12 — ouvido tapado: a música fecha em 900 Hz
  clique(b.s12.selo, "S12: o carimbo CASO REAL", -30), subida(b.s12.setas, b.s12.racha, "S12: riser baixo de 18,5 a 19,3 s", -31.5), { t: b.s12.racha + F1, som: "glass-break", pk: RE(-25), nota: "S12: a rachadura (1 quadro depois)", dur: 0.6, forte: true }, vidro(b.s12.texto, "S12: texto TÍMPANO (baixo)", -30.5),
  // S13
  brilho(b.s13.anel, "S13: anel na garganta (baixo)", -32), vidro(b.s13.texto, "S13: texto GARGANTA (baixo)", -30.5), coracao(b.s13.mancha, "S13: a mancha coral (abafado)", -28), clique(b.s13.corte, "S13: o cortezinho coral (baixo)", -31),
  // S14 — a música cai à metade a partir de "Mas" (re-gancho)
  passo(b.s14.palmas, "S14: as palmas sobem (baixo)", -31), brilho(b.s14.texto, "S14: texto CALMA em menta (baixo)", -31.5, 1.1),
  // S15
  vidro(b.s15.texto, "S15: texto UM JEITO (baixo)", -30.5), clique(b.s15.vira1, "S15: a carta da esquerda vira", -30.5), clique(b.s15.vira2, "S15: a carta da direita vira", -29.5), vidro(b.s15.tampa, "S15: a tampa de vidro desce", -28.5, 0.5, true),
  subida(b.s15.tampa + 0.05, 27.0, "S15: riser baixo de 26,2 a 27,0 s", -32), passo(b.s15.shh, "S15: o Palito sobe (baixo)", -31.5), clique(b.s15.cadeado, "S15: o cadeado fecha (baixo)", -30),
  // S16 — PAYOFF: tudo volta junto (os dois SFX mais altos junto com o espirro, ≤ −18 dBFS)
  { t: HIT, som: "shimmer-whoosh", pk: -22, nota: "PAYOFF: tudo volta (shimmer-whoosh claro)", dur: 1.1, forte: true },
  { t: HIT + 0.08, som: "whoosh-windy", pk: -24, nota: "PAYOFF: o sopro de alívio (recorte de 0,8 s do whoosh-windy)", dur: 0.8, ini: 0.35 },
  vidro(b.s16.texto, "S16: texto BOA NOTÍCIA (baixo)", -31), clique(b.s16.visto, "S16: o visto menta cai", -30), brilho(b.s16.joinha, "S16: joinha (baixo)", -31.5, 1.12),
  // S17
  vidro(b.s17.texto, "S17: texto É RARO (baixo)", -30.5), clique(b.s17.vistos, "S17: vistos menta (1)", -31.5), clique(b.s17.vistos + 0.11, "S17: vistos menta (2)", -30.5), coracao(b.s17.careta, "S17: o do centro sente o incômodo (abafado)", -28.5), brilho(b.s17.aneis, "S17: anéis pérola (baixo)", -31.5),
  // S18 — o perigo: a valsa volta escura
  vidro(b.s18.texto, "S18: texto PERIGOSO (baixo)", -30.5), coracao(b.s18.boca, "S18: a mão tapa a boca (abafado)", -28.5), clique(b.s18.pinca, "S18: a pinça aperta (baixo)", -30.5), grave(b.s18.pinca, "S18: pressão (baixo, 32,2–32,8 s)", 0.6, -27.5),
  // S19
  vidro(b.s19.mao, "S19: a mão de vidro fecha narina e boca", -27.5, 0.45, true), clique(b.s19.bate, "S19: X coral (1)", -30.5), clique(b.s19.bate + 0.09, "S19: X coral (2)", -31.5), vidro(b.s19.texto, "S19: texto SEM SAÍDA (baixo)", -31), grave(b.s19.setas, "S19: setas por todos os lados (baixo)", 0.6, -27), coracao(b.s19.anel, "S19: anel no tímpano (abafado)", -28),
  // S20 — de leve: a faixa B clara volta
  brilho(b.s20.texto, "S20: texto DE LEVE (baixo)", -31.5, 1.06), clique(b.s20.vistos, "S20: vistos menta", -30.5), passo(b.s20.ombros, "S20: dá de ombros (baixo)", -31),
  // S21
  clique(b.s21.visto, "S21: o visto menta enorme", -30.5), vidro(b.s21.texto, "S21: texto QUASE NUNCA MACHUCA (baixo)", -31), brilho(b.s21.timpano, "S21: o tímpano mini intacto (baixo)", -31.5, 1.1),
  // S22
  passo(b.s22.braco, "S22: dobra o braço (baixo)", -31), vidro(b.s22.texto, "S22: texto DEIXA SAIR (baixo)", -31), brilho(b.s22.setas, "S22: setas pérola (baixo)", -32), subida(b.s22.braco, 39.95, "S22: riser baixo de 38,6 a 39,95 s", -31.5),
  // S23 — o único som "grande": o espirro gravado (o pico do recorte cai 1 quadro depois do espirro na imagem)
  { t: b.s23.espirro + F1, som: "sneeze-adult", pk: -19.8, nota: "S23: O ESPIRRO gravado (Mixkit Adult sneeze; o pico cai 1 quadro depois da imagem)", forte: true, pico: true },
  { t: b.s23.espirro + F1, som: "whoosh-windy", pk: -29, nota: "S23: o jorro no cotovelo (recorte de 0,5 s, baixo)", dur: 0.5, ini: 1.1 },
  vidro(b.s23.texto, "S23: texto NO COTOVELO (baixo)", -31), brilho(b.s23.aneis, "S23: anéis pérola (baixo)", -31.5),
  // S24 — loop: a música volta ao estado do frame 0; sem som extra no corte do loop
  clique(b.s24.riscos, "S24: riscos de coceira (baixo)", -31.5), coracao(b.s24.incha, "S24: batida abafada", -29),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => { if (s.som.startsWith("ambience")) throw new Error(`[espirro] ambiência proibida: ${s.som}`); if (/whoosh|click/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[espirro] ${s.som} acima de −28 dBFS`); if (s.pk > -18) throw new Error(`[espirro] SFX acima de −18 dBFS: ${s.nota}`); });
