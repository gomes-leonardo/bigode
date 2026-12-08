// Tempos do Short "coçar o olho" ("Coçar o olho faz mal?"): 22 planos, 21 cortes duros nos frames pedidos e ~100
// batidas DENTRO dos planos. Toda batida sai do public/olho/voice.json (t0 de uma palavra + deslocamento), nunca de
// segundo chutado. SEM CTA. O último quadro (1272) é o frame 0.
import vozJson from "../../../public/olho/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const DURACAO = 1273; // 42,433 s
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
/** t0 (+d) da k-ésima palavra (1 = primeira) da linha l */
export const P = (l: number, k: number, d = 0) => VOZ[l - 1].palavras[k - 1].t0 + d;
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s na voz) acende JÁ no frame 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 21 cortes duros (frame do primeiro quadro do plano novo) ----------
export const CORTES = [51, 103, 162, 234, 287, 340, 390, 449, 510, 570, 639, 689, 737, 801, 854, 900, 959, 1013, 1073, 1121, 1199];
export const NP = CORTES.length + 1; // 22 planos
const INI = [0, ...CORTES, DURACAO];
/** índice (1..22) do plano no frame f */
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
/** início (s) do plano n (n = 23 → fim do vídeo) */
export const TS = (n: number) => INI[n - 1] / FPS;
export const ROSTO = [1, 9, 22]; // closes de rosto (o rosto grande só aqui)
INI.slice(1).forEach((c, i) => { const d = c - INI[i]; if (d < 45 || d > 78) throw new Error(`[olho] plano ${i + 1} com ${d} quadros (fora de 1,5–2,6 s)`); });

// ---------- batidas dentro de cada plano (s): t0 de uma palavra da voz + deslocamento ----------
export const B = {
  s01: { inverte: P(1, 3, -0.093), lagrima: P(1, 5, -0.063), boca: P(1, 7, -0.053) },
  s02: { riscos: P(2, 1, -0.283), esfrega: P(2, 2, -0.01), texto: P(2, 3, 0.064), aneis: P(2, 4, -0.003), recosta: P(2, 5, -0.38) },
  s03: { vira: P(2, 5, 0.004), interr: P(2, 7, -0.023), texto: P(2, 9, -0.003), pisca: P(3, 1, -0.178), coca: P(3, 3, -0.183) },
  s04: { surge: P(3, 5, 0.084), gotas: P(3, 6, -0.203), escorre: P(3, 7, 0.117), aperta: P(3, 9, -0.001), espirra: P(3, 10, 0.064) },
  s05: { gira: P(4, 2, 0.026), faixa: P(4, 6, -0.004), anel: P(4, 8, -0.004), texto: P(4, 9, -0.002) },
  s06: { raios: P(4, 10, 0.106), borda: P(4, 11, -0.365), rotulo: P(4, 12, -0.004), inclina: P(4, 12, 0.266) },
  s07: { entra: P(5, 2, -0.057), arrasta: P(5, 4, -0.004), risco: P(5, 4, 0.226), etiqueta: P(5, 5, -0.004) },
  s08: { mao: P(5, 9, -0.091), manchas: P(5, 9, 0.259), germes: P(5, 11, 0.002), etiqueta: P(5, 12, -0.22), voa: P(5, 12) },
  s09: { afunda: P(6, 1, -0.059), forca: P(6, 3, -0.003), pagina: P(6, 4, -0.241), texto: P(6, 5, -0.004), voam: P(6, 5, 0.256) },
  s10: { pulso1: P(6, 6, 0.035), pulso2: P(6, 8, 0.092), afina: P(6, 10, -0.004), texto: P(6, 12, -0.001), treme: P(6, 12, 0.259) },
  s11: { sai: P(7, 1, 0.03), cede: P(7, 3, -0.004), pico: P(7, 5, -0.004), brilho: P(7, 7, 0.004), desliza: P(7, 7, 0.254) },
  s12: { empurra: P(7, 9, -0.018), fantasma: P(7, 9, 0.162), rotulo: P(7, 10, -0.004), pulso: P(7, 10, 0.436) },
  s13: { entram: P(8, 2, -0.004), vistos: P(8, 5, -0.001), texto: P(8, 6, -0.259), decimo: P(8, 6, 0.041) },
  s14: { entram: P(8, 9, -0.074), rotulo: P(8, 11, 0.003), apertam: P(8, 12, -0.005), seta: P(8, 14, -0.004), recua: P(9, 1, -0.288) },
  s15: { volta: P(9, 1, 0.042), texto: P(9, 2, 0.003), pena: P(9, 3), calendario: P(9, 4, 0.003) },
  s16: { entra: P(9, 8, -0.153), texto: P(9, 9, -0.004), visto: P(9, 11, 0.002), acena: P(10, 1, -0.216) },
  s17: { alerta: P(10, 2, 0.106), rastros: P(10, 3, -0.159), texto: P(10, 5, 0.003), acelera: P(10, 6, -0.304), aperta: P(10, 6, -0.004) },
  s18: { entra: P(10, 8, -0.004), manchas: P(10, 10, -0.004), escurece: P(10, 11, -0.204), paginas: P(10, 11, -0.004), xis: P(10, 12, 0.136) },
  s19: { riscos: P(11, 2, -0.081), polen: P(11, 3, -0.001), pisca: P(11, 4, -0.119), rotulo: P(11, 6, -0.001), vermelho: P(11, 7, -0.274) },
  s20: { medidor: P(11, 7, 0.026), sobe1: P(11, 8, 0.003), sobe2: P(11, 9, -0.004), topo: P(11, 10, -0.004), careta: P(12, 1, -0.344) },
  s21: { hesita: P(12, 2, -0.001), pano: P(12, 3, -0.002), gelo: P(12, 5, -0.004), brilhos: P(12, 7, -0.004), visto: P(12, 8, -0.004) },
  s22: { pisca: P(13, 2, -0.072), franze: P(13, 4, -0.004), sobe: P(13, 5, 0.114), encosta: P(13, 9, 0.003), gancho: P(13, 10, -0.003), converge: P(13, 10, 0.307) },
} as const;
const NOMES: Record<string, string> = {
  "s01.inverte": "o punho inverte o círculo; o olho espremido treme", "s01.lagrima": "lágrima azul-céu escorre e estoura em 3 gotinhas", "s01.boca": "a boca abre mais, sobrancelhas sobem, tufo balança",
  "s02.riscos": "pisca forte; 3 riscos de coceira coral estalam", "s02.esfrega": "o punho vai ao olho e esfrega", "s02.texto": "texto ALÍVIO ENORME", "s02.aneis": "anéis pérola saem do olho; ombros caem", "s02.recosta": "recosta; olhos em arco de prazer",
  "s03.vira": "vira o rosto para a câmera, sobrancelha sobe", "s03.interr": "interrogação manteiga gigante cai", "s03.texto": "texto FAZ MAL? em coral", "s03.pisca": "piscada lenta; interrogação pequena orbita", "s03.coca": "risco de coceira coral; a mão hesita no ar",
  "s04.surge": "o olho de vidro surge (mola)", "s04.gotas": "três gotas azul-céu se formam; texto LÁGRIMAS", "s04.escorre": "as gotas escorrem uma a uma", "s04.aperta": "o punho de vidro entra e aperta (squash)", "s04.espirra": "duas gotas novas espirram",
  "s05.gira": "o olho gira 25° e mostra a frente", "s05.faixa": "faixa de luz pérola varre a frente", "s05.anel": "anel pérola desenha a cúpula", "s05.texto": "texto CÚPULA",
  "s06.raios": "raios manteiga atravessam a cúpula", "s06.borda": "luz de borda pérola corre pela curva", "s06.rotulo": "rótulo CÓRNEA", "s06.inclina": "a câmera inclina e mostra a parede fina",
  "s07.entra": "a ponta de dedo com unha entra (mola)", "s07.arrasta": "a unha arrasta pela cúpula", "s07.risco": "risco coral brilha no caminho da unha", "s07.etiqueta": "etiqueta ARRANHÃO",
  "s08.mao": "a mão entra com poeira marrom", "s08.manchas": "três manchas de sujeira estalam no punho", "s08.germes": "quatro germes coral saltam da mão", "s08.etiqueta": "etiqueta GERMES", "s08.voa": "os germes voam em arco até o olho, que fecha",
  "s09.afunda": "o punho afunda no olho; o rosto deforma", "s09.forca": "linhas de força coral no punho", "s09.pagina": "uma página do calendário vira", "s09.texto": "texto TODO DIA", "s09.voam": "três páginas voam em sequência",
  "s10.pulso1": "o punho aperta; a cúpula cede e volta (1)", "s10.pulso2": "pulso 2, cede mais", "s10.afina": "a parede afina; pérola → coral pálido", "s10.texto": "texto MAIS FRACA", "s10.treme": "a cúpula treme e fica fina",
  "s11.sai": "o punho de vidro sai de cena", "s11.cede": "a cúpula começa a ceder para a frente", "s11.pico": "a curva vira um pico", "s11.brilho": "a ponta ganha brilho coral e pulsa", "s11.desliza": "a câmera desliza e mostra o perfil em cone",
  "s12.empurra": "a câmera empurra para o cone", "s12.fantasma": "contorno fantasma da cúpula normal", "s12.rotulo": "rótulo CERATOCONE", "s12.pulso": "o cone pulsa em coral",
  "s13.entram": "os 10 Palitos entram em stagger", "s13.vistos": "nove ganham visto menta", "s13.texto": "texto NÃO É COM TODO MUNDO", "s13.decimo": "o décimo ganha contorno coral pulsando",
  "s14.entram": "os dois domos entram (mola)", "s14.rotulo": "rótulo TENDÊNCIA", "s14.apertam": "dois punhos apertam: um segura, outro cede", "s14.seta": "seta coral sobe", "s14.recua": "a câmera recua",
  "s15.volta": "PAYOFF: zoom-punch, o Palito sorri", "s15.texto": "texto COÇADA LEVE; a ponta do dedo no canto do olho", "s15.pena": "pena pérola flutua", "s15.calendario": "calendário com 2 dias menta",
  "s16.entra": "a cúpula entra girando", "s16.texto": "texto QUASE NUNCA FAZ NADA", "s16.visto": "visto menta sobre a cúpula", "s16.acena": "o Palito acena",
  "s17.alerta": "triângulo de alerta coral", "s17.rastros": "o punho esfrega com dois rastros", "s17.texto": "texto O HÁBITO", "s17.acelera": "mais um rastro, o ritmo acelera", "s17.aperta": "aperta forte; linhas coral; olho vermelho",
  "s18.entra": "o punho sujo entra com poeira", "s18.manchas": "três manchas pulam; texto FORTE · SUJA · TODO DIA", "s18.escurece": "as manchas escurecem", "s18.paginas": "o calendário vira páginas", "s18.xis": "X coral carimba no calendário",
  "s19.riscos": "três riscos de coceira coral", "s19.polen": "pólen entra flutuando", "s19.pisca": "pisca forte e coça", "s19.rotulo": "rótulo ALERGIA; o pólen vai ao olho", "s19.vermelho": "o olho fica vermelho e lacrimeja",
  "s20.medidor": "o medidor de coceira surge", "s20.sobe1": "esfrega; o medidor sobe um degrau", "s20.sobe2": "sobe mais um degrau", "s20.topo": "chega ao topo; texto SÓ PIORA", "s20.careta": "careta, olho vermelho",
  "s21.hesita": "pisca com o olho vermelho e hesita", "s21.pano": "o pano azul-céu pousa no olho; texto PANO FRIO E LIMPO", "s21.gelo": "cristais de gelo; a vermelhidão some", "s21.brilhos": "brilhos pérola de limpo", "s21.visto": "visto menta; o Palito relaxa",
  "s22.pisca": "piscadas fortes", "s22.franze": "as sobrancelhas franzem", "s22.sobe": "o punho sobe rumo ao olho", "s22.encosta": "o punho encosta no olho", "s22.gancho": "o texto-gancho entra", "s22.converge": "a pose converge na do frame 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[olho] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[olho] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /rótulo|texto|etiqueta/.test(b.nome) ? "numero" : /câmera|zoom/.test(b.nome) ? "zoom-punch" : /surge|entra|cai|carimba/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO = "COÇAR O OLHO FAZ MAL?";
/** nos closes de rosto a legenda desce para baixo da boca */
export const yLegenda = (f: number) => { const n = planoEm(f); return ROSTO.includes(n) ? 1440 : n === 13 ? 1300 : n === 16 ? 1350 : 1250; };

// ---------- trilha: marcos da música (scripts/som_olho.py) ----------
export const HIT = B.s15.volta;
export const TRILHA = { dano: TS(9), danoFim: TS(13), quem: P(8, 6), payoff: TS(15), hit: HIT, perigo: TS(17), pano: TS(21), loop: TS(22) };

// ---------- SFX: só gravados da biblioteca (nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; vol: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean };
const F1 = 1 / FPS;
const db = (x: number) => 10 ** (x / 20);
const WHOOSH = ["whoosh-air", "whoosh-air", "whoosh-transition", "whoosh-swoosh", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-air", "whoosh-transition", "whoosh-swoosh", "whoosh-air", "whoosh-transition", "whoosh-tunnel", "whoosh-air", "whoosh-air", "whoosh-swoosh", "whoosh-transition", "whoosh-arrow", "whoosh-air", "whoosh-swoosh", "whoosh-air"];
/** um whoosh baixo e curto começando 3 quadros antes de cada um dos 21 cortes */
const TRANS: Sfx[] = CORTES.map((c, i) => ({ t: c / FPS - 3 * F1, som: WHOOSH[i], vol: WHOOSH[i] === "whoosh-tunnel" ? 0.085 : 0.062, nota: `transição S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 3 quadros antes do corte)`, dur: WHOOSH[i] === "whoosh-tunnel" ? 0.5 : 0.32 }));
/** recortes de 0,25 s de footsteps-snow = a fricção do punho (passa-baixa 3 kHz, 1,3×); cada um num pedaço diferente da gravação */
const NEVE = [0.12, 1.0, 1.86, 2.95, 3.9, 4.8, 5.75, 6.6, 7.5];
let nNeve = 0;
const friccao = (t: number, nota: string, dB = -20, vel = 1.3): Sfx => ({ t, som: "footsteps-snow", vol: db(dB) * 2.2, nota: `${nota} (recorte de 0,25 s em ${NEVE[nNeve % NEVE.length].toFixed(2)} s, ${vel}×, passa-baixa 3 kHz, ${dB} dB)`, ini: NEVE[nNeve++ % NEVE.length], dur: 0.25, pb: 3000, vel });
const clique = (t: number, nota: string, vol = 0.18): Sfx => ({ t: t + F1, som: "camera-click", vol, nota, ini: 0.16, dur: 0.14 });
const vidro = (t: number, nota: string, vol = 0.16, dur = 0.4, pb?: number): Sfx => ({ t: t + F1, som: "glass-hit", vol, nota, ini: 0.03, dur, pb });
const gota = (t: number, nota: string): Sfx => ({ t: t + F1, som: "glass-hit", vol: db(-18) * 2.2, nota: `${nota} (recorte de 0,15 s, passa-baixa 3 kHz, −18 dB)`, ini: 0.03, dur: 0.15, pb: 3000 });
const coracao = (t: number, nota: string, vol = 0.2): Sfx => ({ t, som: "heartbeat-single", vol, nota: `${nota} (abafado)`, dur: 0.45, pb: 400 });
const brilho = (t: number, nota: string, vol = 0.11, vel = 1): Sfx => ({ t, som: "shimmer-touch", vol, nota, ini: 0.45, dur: 0.4, vel });
const grave = (t: number, nota: string, vol = 0.1, dur = 0.55): Sfx => ({ t, som: "rumble-bass", vol, nota, ini: 2.95, dur });
const baque = (t: number, nota: string, vol = 0.2, dur = 0.5): Sfx => ({ t: t + F1, som: "impact-movie", vol, nota, ini: 0.24, dur });
const passo = (t: number, nota: string, vol = 0.12): Sfx => ({ t: t + F1, som: "footstep-grass", vol, nota, ini: 0.1, dur: 0.3 });
export const SFX: Sfx[] = [
  ...TRANS,
  // S01 — frame 0: impacto baixo 1 quadro depois do ataque; a fricção do punho em espaços diferentes; brilho na lágrima
  baque(0, "frame 0: impacto baixo, 1 quadro depois do ataque", 0.2, 0.5),
  friccao(0.1, "S01: fricção do punho (1)"), friccao(0.48, "S01: fricção do punho (2)", -21), friccao(0.83, "S01: fricção do punho (3)", -19.5),
  brilho(B.s01.lagrima, "S01: a lágrima azul-céu escorre (baixo)", 0.09),
  // S02
  clique(B.s02.riscos, "S02: riscos de coceira (baixo)", 0.13), friccao(B.s02.esfrega + 0.06, "S02: esfregada (1)"), friccao(B.s02.esfrega + 0.37, "S02: esfregada (2)", -21),
  brilho(B.s02.aneis, "S02: anéis pérola (baixo)", 0.1), passo(B.s02.recosta + 0.12, "S02: ele se recosta (baixo)", 0.11),
  // S03
  clique(B.s03.interr + 0.13, "S03: a interrogação cai", 0.17), vidro(B.s03.texto, "S03: texto FAZ MAL? (baixo)", 0.13), coracao(P(3, 1, 0), "S03: batida abafada em 4,63 s", 0.18),
  // S04
  { t: B.s04.surge, som: "shimmer-whoosh", vol: 0.09, nota: "S04: o olho de vidro surge (baixo)", dur: 0.6 },
  gota(B.s04.gotas, "S04: gota 1"), gota(B.s04.escorre, "S04: gota escorre (1)"), gota(B.s04.escorre + 0.16, "S04: gota escorre (2)"), gota(B.s04.escorre + 0.32, "S04: gota escorre (3)"),
  { t: B.s04.aperta + 0.1 + F1, som: "footstep-grass-heavy", vol: 0.12, nota: "S04: o punho aperta (baixo)", ini: 0.16, dur: 0.3 }, gota(B.s04.espirra, "S04: gota espirra (1)"), gota(B.s04.espirra + 0.1, "S04: gota espirra (2)"),
  // S05
  brilho(B.s05.faixa, "S05: faixa de luz pérola (baixo)", 0.1), clique(B.s05.anel, "S05: o anel fecha a cúpula", 0.15), vidro(B.s05.texto, "S05: texto CÚPULA (baixo)", 0.12),
  // S06
  { t: B.s06.raios, som: "shimmer-whoosh", vol: 0.08, nota: "S06: raios atravessam a cúpula (baixo)", dur: 0.7 }, vidro(B.s06.rotulo, "S06: rótulo CÓRNEA (baixo)", 0.13),
  // S07
  { t: B.s07.entra - 0.05, som: "whoosh-arrow", vol: 0.1, nota: "S07: a unha entra", dur: 0.4 }, { t: B.s07.arrasta + F1, som: "glass-break", vol: db(-10) * 0.6, nota: "S07: a unha arrasta (recorte de 0,2 s, −10 dB)", ini: 0, dur: 0.2 }, vidro(B.s07.etiqueta, "S07: etiqueta ARRANHÃO (baixo)", 0.12),
  // S08
  clique(B.s08.manchas, "S08: mancha (1)", 0.13), clique(B.s08.manchas + 0.1, "S08: mancha (2, mais alta)", 0.19), { t: B.s08.voa - 0.04, som: "whoosh-arrow", vol: 0.09, nota: "S08: os germes voam até o olho", dur: 0.4 }, vidro(B.s08.etiqueta, "S08: etiqueta GERMES (baixo)", 0.12),
  // S09
  friccao(B.s09.afunda + 0.05, "S09: esfregada forte (1)", -14, 1.2), friccao(B.s09.afunda + 0.42, "S09: esfregada forte (2)", -15, 1.2), friccao(B.s09.forca + 0.27, "S09: esfregada forte (3)", -14.5, 1.2),
  coracao(B.s09.forca, "S09: batida em 15,71 s", 0.2), clique(B.s09.pagina, "S09: página (1)", 0.14), clique(B.s09.voam, "S09: página (2)", 0.17), clique(B.s09.voam + 0.13, "S09: página (3)", 0.12), clique(B.s09.voam + 0.26, "S09: página (4)", 0.15),
  // S10
  vidro(B.s10.pulso1, "S10: pulso 1 (baixo)", 0.1, 0.35, 2500), vidro(B.s10.pulso2, "S10: pulso 2", 0.14, 0.35, 2500), vidro(B.s10.afina, "S10: pulso 3 (mais baixo)", 0.08, 0.35, 2500), grave(B.s10.afina, "S10: a parede afina (curto e baixo)", 0.1, 0.6),
  // S11
  grave(B.s11.pico - 0.2, "S11: a curva vira um pico (baixo)", 0.09, 0.6), { t: B.s11.brilho + F1, som: "impact-heartbeat", vol: 0.2, nota: "S11: pulso da ponta (1 quadro depois)", ini: 0.04, dur: 0.5 },
  // S12
  vidro(B.s12.rotulo, "S12: rótulo CERATOCONE (baixo)", 0.13), coracao(B.s12.pulso, "S12: o cone pulsa", 0.22),
  // S13 (a música cai à metade em "Quem")
  clique(B.s13.vistos, "S13: visto (1)", 0.12), clique(B.s13.vistos + 0.1, "S13: visto (2, mais alto)", 0.17), clique(B.s13.vistos + 0.2, "S13: visto (3)", 0.14), vidro(B.s13.texto, "S13: texto (baixo)", 0.12),
  // S14 (respiro pré-payoff: música à metade)
  coracao(P(8, 11, -0.017), "S14: batida em 25,10 s", 0.18), coracao(P(8, 12, 0.245), "S14: batida em 26,00 s", 0.2), vidro(B.s14.apertam, "S14: aperto (esquerdo)", 0.11), vidro(B.s14.apertam + 0.12, "S14: aperto (direito, cede)", 0.14),
  { t: P(8, 11, 0.083), som: "riser-short", vol: 0.07, nota: "S14: riser baixo de 25,2 a 26,7 s (respiro pré-payoff)", dur: 1.5 },
  // S15 — PAYOFF: tudo volta junto
  { t: HIT + F1, som: "impact-movie", vol: 1.0, nota: "PAYOFF — tudo volta (o SFX mais alto do vídeo, 1 quadro depois do zoom-punch)", ini: 0.24, dur: 1.4, forte: true },
  { t: HIT + F1, som: "shimmer-whoosh", vol: 0.16, nota: "PAYOFF: shimmer claro junto do hit", dur: 1.0 }, clique(B.s15.calendario + 0.1, "S15: dia marcado (1)", 0.14), clique(B.s15.calendario + 0.22, "S15: dia marcado (2)", 0.18),
  // S16
  brilho(B.s16.entra, "S16: a cúpula entra (claro)", 0.12, 1.12), vidro(B.s16.visto, "S16: visto menta (claro)", 0.15),
  // S17
  clique(B.s17.alerta, "S17: o alerta estala", 0.16), coracao(B.s17.texto, "S17: batida", 0.18),
  friccao(B.s17.rastros + 0.04, "S17: esfregada (1)", -16), friccao(B.s17.acelera - 0.02, "S17: esfregada (2)", -17), friccao(B.s17.aperta + 0.03, "S17: esfregada (3)", -15.5),
  // S18
  clique(B.s18.manchas, "S18: mancha (1)", 0.12), clique(B.s18.manchas + 0.08, "S18: mancha (2, mais alta)", 0.18), clique(B.s18.manchas + 0.16, "S18: mancha (3)", 0.14), vidro(B.s18.manchas + 0.05, "S18: texto (baixo)", 0.11),
  baque(B.s18.xis, "S18: o X carimba (bem baixo)", 0.12, 0.35),
  // S19
  brilho(B.s19.polen, "S19: partículas (1)", 0.07), brilho(B.s19.polen + 0.33, "S19: partículas (2, mais aguda)", 0.06, 1.12), brilho(B.s19.rotulo + 0.1, "S19: partículas (3)", 0.07, 0.94), vidro(B.s19.rotulo, "S19: rótulo ALERGIA (baixo)", 0.12),
  // S20
  clique(B.s20.sobe1, "S20: o medidor sobe (1)", 0.13), clique(B.s20.sobe2, "S20: o medidor sobe (2)", 0.16), clique(B.s20.topo, "S20: o medidor chega ao topo (3)", 0.2), grave(B.s20.topo, "S20: o topo (curto e baixo)", 0.09, 0.5),
  friccao(B.s20.sobe1 + 0.03, "S20: esfregada (1)", -18), friccao(B.s20.sobe2 - 0.05, "S20: esfregada (2)", -19),
  // S21
  passo(B.s21.pano + 0.17, "S21: o pano pousa (baixo)", 0.1), brilho(B.s21.gelo, "S21: cristais de gelo (claro)", 0.11, 1.12), brilho(B.s21.brilhos, "S21: brilhos de limpo (claro)", 0.09, 1.26), vidro(B.s21.visto, "S21: visto menta (claro)", 0.14),
  // S22 (a fricção volta como no frame 0 a partir de 41,6 s; o corte do loop não tem som extra)
  friccao(B.s22.encosta + 0.02, "S22: fricção do punho (1)", -20.5), friccao(41.98, "S22: fricção do punho (2)", -20),
].sort((a, b) => a.t - b.t);
SFX.forEach((s) => { if (s.som.startsWith("ambience")) throw new Error(`[olho] ambiência proibida: ${s.som}`); });
