// Tempos do Short "comprimido sem água" ("Engolir comprimido sem água faz mal?"), a 60 fps: 18 planos, 17 cortes duros
// nos quadros pedidos, 12 transições de câmera 3D contínuas (T1–T12, sem corte) e as batidas DENTRO dos planos, com os
// tempos do pedido (que saem do public/comprimido/voice.json). SEM CTA. O último quadro (2099) É o quadro 0.
import vozJson from "../../../public/comprimido/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 2100; // 35,000 s (2100 = 2²·3·5²·7; os períodos dos efeitos dividem 2100)
const TEXTOS = [
  "Engolir comprimido sem água pode abrir uma ferida dentro do seu peito.",
  "Seco, ele não escorrega: gruda na parede do esôfago, o tubo da comida.",
  "E costuma empacar onde a maior artéria do corpo aperta esse tubo.",
  "Ali ele derrete parado, e muitos remédios são ácidos.",
  "Concentrado num ponto só, ele corrói a parede e pode virar uma úlcera que dói ao engolir.",
  "Tomar à noite e deitar logo depois piora: sem gravidade e com menos saliva, ele fica ali mais tempo.",
  "Por isso muitas bulas pedem um copo cheio de água e ficar em pé.",
  "E você, já engoliu comprimido a seco? Sentiu ele parar no meio do caminho?",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 17 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [114, 237, 354, 480, 594, 702, 810, 915, 1038, 1137, 1236, 1362, 1482, 1611, 1710, 1848, 1980];
export const NP = CORTES.length + 1; // 18 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[comprimido] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 17) throw new Error("[comprimido] são 17 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 126, b: 228, plano: 2, nome: "dolly do quarto até o peito do Palito; o desenho some por opacidade (25 quadros) antes de tocar a borda e vira o tronco de vidro com o esôfago e o comprimido descendo" },
  T2: { a: 249, b: 348, plano: 3, nome: "travelling vertical descendo junto com o comprimido seco, perdendo velocidade com ele" },
  T3: { a: 366, b: 471, plano: 4, nome: "recuo longo em guindaste de dentro do tubo até ver o esôfago inteiro, da boca ao estômago" },
  T4: { a: 492, b: 588, plano: 5, nome: "órbita de 35° em volta do tronco de vidro até o perfil, com o comprimido no meio do peito" },
  T5: { a: 606, b: 696, plano: 6, nome: "órbita de 40° em volta do cruzamento da aorta com o esôfago, de cima para o lado" },
  T6: { a: 822, b: 909, plano: 8, nome: "push-in lento até o ponto onde as gotas ácidas tocam a parede" },
  T7: { a: 927, b: 1029, plano: 9, nome: "guindaste descendo para dentro do corte das camadas da parede, acompanhando o buraco" },
  T8: { a: 1257, b: 1356, plano: 12, nome: "guindaste subindo e girando até ficar sobre a cama, com o Palito deitado sempre inteiro no quadro" },
  T9: { a: 1374, b: 1476, plano: 13, nome: "órbita de 45° em volta do tronco deitado até o comprimido" },
  T10: { a: 1722, b: 1842, plano: 16, nome: "travelling vertical longo descendo com a coluna de água, da garganta até o estômago" },
  T11: { a: 1860, b: 1974, plano: 17, nome: "travelling descendo pelo tubo junto com o comprimido novo até perto da aorta" },
  T12: { a: 1992, b: 2099, plano: 18, nome: "recuo e reenquadramento até o enquadramento do quadro 0 (loop; chega no quadro 2099, o último, = quadro 0)" },
} as const;
export type IdTrans = keyof typeof TRANS;
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 8; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** ease in-out das transições: cubic-bezier(0.45, 0, 0.15, 1) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
export const kTrans = (k: IdTrans, f: number) => bezTrans(Math.min(1, Math.max(0, (f - TRANS[k].a) / (TRANS[k].b - TRANS[k].a))));
/** cubic-bezier(0.16, 1, 0.3, 1) das batidas */
export const bezBat = (x: number) => bez(0.16, 1, 0.3, 1, x);

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { acao: 0.0, po: 0.4, halo: 0.8, mancha: 1.2, particulas: 1.55 },
  s02: { entra: 1.95, t1: 2.1, texto: 2.45, engole: 2.85, peito: 3.25, desce: 3.6 },
  s03: { entra: 4.0, t2: 4.15, texto: 4.5, dobras: 4.9, flocos: 5.3, freia: 5.65 },
  s04: { entra: 5.95, t3: 6.1, gruda: 6.45, texto: 6.85, tronco: 7.25, linha: 7.65 },
  s05: { entra: 8.05, t4: 8.2, escorrega: 8.55, texto: 8.95, orgaos: 9.35, para: 9.7 },
  s06: { entra: 9.95, t5: 10.1, pulsa: 10.45, texto: 10.85, anel: 11.25 },
  s07: { entra: 11.75, amolece: 12.1, texto: 12.45, nuvem: 12.85, mancha: 13.2 },
  s08: { entra: 13.55, t6: 13.7, gotas: 14.05, texto: 14.4, bolhas: 14.8, coral: 15.1 },
  s09: { entra: 15.3, t7: 15.45, texto: 15.8, flocos: 16.2, texto2: 16.6, pulsa: 16.95 },
  s10: { punch: 17.3, texto: 17.65, anel: 18.0, afunda: 18.35, po: 18.7 },
  s11: { entra: 19.0, saliva: 19.3, aneis: 19.65, texto: 19.95, esterno: 20.3 },
  s12: { entra: 20.65, t8: 20.95, texto: 21.3, deita: 21.7, abajur: 22.1, texto2: 22.45 },
  s13: { entra: 22.75, t9: 22.9, texto: 23.25, seta: 23.65, rola: 24.05, mancha: 24.45 },
  s14: { entra: 24.75, gota: 25.1, texto: 25.45, relogio: 25.85, texto2: 26.25, mancha: 26.6 },
  s15: { entra: 26.9, texto: 27.25, copo: 27.6, luz: 27.95, boneco: 28.25 },
  s16: { entra: 28.55, t10: 28.7, texto: 29.05, solta: 29.45, texto2: 29.85, cai: 30.2, brilho: 30.55 },
  s17: { entra: 30.85, t11: 31.0, texto: 31.35, novo: 31.75, desce: 32.15, freia: 32.55 },
  s18: { entra: 33.05, t12: 33.2, gancho: 33.55, gruda: 33.9, coral: 34.25, fase: 34.6 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: comprimido seco grudado na parede vermelha, aorta apertando o tubo, gancho cheio", "s01.po": "o fio de pó verde-ácido se solta e escorre pela parede", "s01.halo": "o halo coral pulsa e a aorta incha de leve, apertando o tubo", "s01.mancha": "a mancha vermelha da parede cresce em volta do comprimido", "s01.particulas": "partículas de pó giram no tubo e o bokeh desloca em paralaxe",
  "s02.entra": "o quarto de maquete entra (mola 0,8) com o Palito sentado com o comprimido na mão", "s02.t1": "T1 começa: dolly em direção ao peito do Palito", "s02.texto": "texto ENGOLIU A SECO", "s02.engole": "o Palito joga o comprimido na boca, inclina a cabeça e o caroço desce pelo pescoço", "s02.peito": "a câmera chega no peito: o desenho vira tronco de vidro e o esôfago aparece", "s02.desce": "o comprimido branco aparece descendo pelo esôfago de vidro",
  "s03.entra": "o tubo em corte entra (mola 0,8), o comprimido no alto", "s03.t2": "T2 começa: travelling descendo junto com o comprimido", "s03.texto": "texto SECO, NÃO ESCORREGA", "s03.dobras": "as dobras da mucosa se esticam e voltam atrás do comprimido, com linhas de atrito", "s03.flocos": "flocos de pó branco se soltam das bordas do comprimido", "s03.freia": "o comprimido freia e quase para",
  "s04.entra": "o macro da parede entra (mola 0,8), o comprimido encostando", "s04.t3": "T3 começa: recuo longo em guindaste", "s04.gruda": "o comprimido gruda: a mucosa afunda em volta e o anel de contato coral acende", "s04.texto": "texto GRUDA NO ESÔFAGO", "s04.tronco": "o tronco de vidro aparece por inteiro, com o esôfago da boca ao estômago", "s04.linha": "a linha menta tracejada percorre o tubo e o texto troca para O TUBO DA COMIDA",
  "s05.entra": "o tronco de vidro entra (mola 0,8)", "s05.t4": "T4 começa: órbita em volta do tronco", "s05.escorrega": "o comprimido escorrega mais um pouco até o meio do peito", "s05.texto": "texto EMPACA NO MEIO DO PEITO", "s05.orgaos": "as costelas, o coração e o arco da aorta surgem em vidro fosco", "s05.para": "o comprimido para de vez e um anel coral marca o ponto",
  "s06.entra": "o cruzamento aorta-esôfago entra (mola 0,8)", "s06.t5": "T5 começa: órbita em volta do cruzamento", "s06.pulsa": "a aorta pulsa e o tubo fica mais estreito no aperto", "s06.texto": "texto A MAIOR ARTÉRIA DO CORPO e a etiqueta 3D AORTA", "s06.anel": "o anel do estreitamento acende em coral e o comprimido se encaixa no aperto",
  "s07.entra": "o macro do comprimido entra (mola 0,8)", "s07.amolece": "as bordas do comprimido amolecem e os poros abrem", "s07.texto": "texto DERRETE PARADO", "s07.nuvem": "a nuvem de pó verde-ácido se espalha pela parede em volta", "s07.mancha": "a mancha úmida concentrada cresce sob o comprimido",
  "s08.entra": "o comprimido derretendo entra (mola 0,8)", "s08.t6": "T6 começa: push-in até o ponto de contato", "s08.gotas": "as gotas verde-ácido se formam e escorrem", "s08.texto": "texto MUITOS SÃO ÁCIDOS", "s08.bolhas": "as gotas tocam a mucosa e bolhinhas minúsculas estouram", "s08.coral": "a parede sob as gotas fica vermelho-coral (rampa de 12 quadros)",
  "s09.entra": "o corte das camadas entra (mola 0,8)", "s09.t7": "T7 começa: guindaste descendo para dentro do corte", "s09.texto": "texto CONCENTRADO NUM PONTO e as gotas se juntam num círculo", "s09.flocos": "a camada de cima se desfaz em flocos sob o círculo", "s09.texto2": "texto CORRÓI A PAREDE e o buraco afunda mais uma camada", "s09.pulsa": "o brilho coral nas bordas do buraco pulsa",
  "s10.punch": "ZOOM-PUNCH único 1,10 → 1,00 em 12 quadros na cratera", "s10.texto": "texto VIRA ÚLCERA", "s10.anel": "o anel coral da borda da cratera pulsa", "s10.afunda": "a cratera afunda um pouco mais e a borda sobe", "s10.po": "o resto de pó branco escorrega para dentro da cratera",
  "s11.entra": "o tronco de vidro de perfil entra (mola 0,8)", "s11.saliva": "a bolinha de saliva azul-céu desce pelo esôfago", "s11.aneis": "a bolinha passa pela úlcera e anéis coral de dor se expandem no peito", "s11.texto": "texto DÓI AO ENGOLIR", "s11.esterno": "a área atrás do esterno acende em coral e os anéis se apagam devagar",
  "s12.entra": "o quarto entra (mola 0,8), o Palito sentado engolindo o comprimido", "s12.t8": "T8 começa: guindaste subindo e girando sobre a cama", "s12.texto": "texto TOMAR À NOITE", "s12.deita": "o Palito deita de costas em movimento contínuo", "s12.abajur": "o abajur apaga em rampa e fica a luz azul-lua", "s12.texto2": "texto DEITAR LOGO DEPOIS PIORA troca o anterior",
  "s13.entra": "o tronco deitado entra (mola 0,8)", "s13.t9": "T9 começa: órbita em volta do tronco deitado", "s13.texto": "texto SEM GRAVIDADE", "s13.seta": "a seta menta da gravidade perde a cor, fica cinza e encolhe", "s13.rola": "o comprimido rola um pouco para trás e continua grudado", "s13.mancha": "a mancha coral em volta do comprimido cresce",
  "s14.entra": "o macro do comprimido no tubo deitado entra (mola 0,8)", "s14.gota": "uma gota de saliva passa devagar e não solta o comprimido", "s14.texto": "texto MENOS SALIVA", "s14.relogio": "o relógio fantasma surge e os ponteiros giram rápido", "s14.texto2": "texto FICA MAIS TEMPO troca o anterior", "s14.mancha": "a mancha coral se alarga em volta do comprimido",
  "s15.entra": "a bula de papel entra (mola 0,8) e começa a se desdobrar", "s15.texto": "texto MUITAS BULAS PEDEM", "s15.copo": "o ícone do copo cheio se levanta da bula em pop-up", "s15.luz": "a luz baixa um pouco em rampa de 10 quadros", "s15.boneco": "o ícone do boneco em pé se levanta ao lado do copo",
  "s16.entra": "o tronco em pé entra (mola 0,8), a luz sobe em 10 quadros e a coluna de água desce da boca", "s16.t10": "T10 começa: travelling descendo junto com a água", "s16.texto": "texto COPO CHEIO DE ÁGUA", "s16.solta": "a onda de água envolve o comprimido e solta ele da parede", "s16.texto2": "texto E FICAR EM PÉ e a seta menta da gravidade acende", "s16.cai": "o comprimido escorrega até o estômago e cai com um respingo", "s16.brilho": "a parede volta para rosa-salmão e um brilho menta percorre o tubo",
  "s17.entra": "o tubo saudável entra (mola 0,8)", "s17.t11": "T11 começa: travelling descendo pelo tubo", "s17.texto": "texto JÁ ENGOLIU A SECO?", "s17.novo": "um comprimido seco novo aparece no alto do tubo", "s17.desce": "o comprimido desce arrastando e as dobras se esticam atrás dele", "s17.freia": "o comprimido freia perto do estreitamento e a aorta aparece por trás",
  "s18.entra": "o estreitamento entra (mola 0,8), o comprimido chegando", "s18.t12": "T12 começa: recuo e reenquadramento até o quadro 0", "s18.gancho": "o texto-gancho surge cheio", "s18.gruda": "o comprimido gruda no aperto e a mucosa afunda em volta", "s18.coral": "a parede fica vermelho-coral e o halo coral acende", "s18.fase": "a aorta pulsa, o fio de pó e as partículas voltam à fase do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[comprimido] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[comprimido] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.filter((b) => !(b.id === "s10.punch")).map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|cresce|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["COMPRIMIDO SEM ÁGUA", "FAZ MAL?"];
export const PLANOS_PALITO = [2, 12];
/** planos com o Palito: a legenda desce para y 1380–1490 (centro 1435); nos macros fica em y 1150–1350 (centro 1250) */
export const yLegenda = (f: number) => (PLANOS_PALITO.includes(planoEm(f)) ? 1435 : 1250);

// ---------- trilha: marcos da música (scripts/som_comprimido.py) ----------
export const PAYOFF = TS(16); // 28,50 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(4), a2: TS(7), d2: TS(10), a3: TS(12), d3: TS(14), abafa: 27.9, e: PAYOFF, e2: TS(17), loop: TS(18) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean; longo?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4, 0.38, 0.36, 0.34];
const PKW = [-28.6, -29.2, -28.3, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.3, -29.0, -28.8, -29.1, -29.4];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
/** clique (comprimido raspando/grudando, ponteiros, interruptor): recorte de 0,1–0,25 s, bem baixo, 1 quadro depois do impacto */
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.14, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30, ini?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.7, ini });
const brilho = (t: number, nota: string, pk = -31, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.7, vel, ini });
/** batimento único (o pulso da aorta e da dor): recorte baixo, cada um com volume e início diferentes */
const coracao = (t: number, nota: string, pk: number, ini: number, dur = 0.45): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: pk + 7.5, ini, nota: `${nota} (abafado, passa-baixa 400 Hz, recorte a partir de ${ini.toFixed(3)} s)`, dur, pb: 400, forte: true });
/** recorte curto de whoosh (0,3–0,6 s), bem baixo */
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
/** recorte curto de água/bolha (0,2–0,3 s), bem baixo */
const agua = (t: number, som: string, nota: string, dur = 0.25, pk = -30, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  brilho(b.s01.po, "S01: o pó soltando (shimmer-touch muito baixo)", -33.5, 1.0, 0.05), coracao(b.s01.halo, "S01: o pulso do halo e da aorta (muito baixo)", -32.5, 0.02), clique(b.s01.mancha, "S01: a mancha crescendo (camera-click, baixo)", -31.8, undefined, 0.12),
  // S02 — o quarto, o Palito engolindo a seco, T1
  brilho(b.s02.entra, "S02: o quarto entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.42, -32.5), vidro(b.s02.texto, "S02: texto ENGOLIU A SECO (baixo)", -30.5, 0.05),
  clique(b.s02.engole, "S02: o comprimido batendo nos dentes (camera-click, baixo e curto)", -31.6, 0.004, 0.1, 1.12), brilho(b.s02.peito, "S02: o peito virando vidro (outro recorte, baixo)", -32.4, 1.05, 0.12),
  // S03 — a descida seca (T2)
  brilho(b.s03.entra, "S03: o tubo entra (baixo)", -32.4, 1.03, 0.08), sopro(b.s03.t2, "whoosh-air", "S03: início de T2 (whoosh-air baixo e curto)", 0.32, -33, 0.06), vidro(b.s03.texto, "S03: texto SECO, NÃO ESCORREGA (baixo)", -30.5, 0.2), clique(b.s03.dobras, "S03: o comprimido raspando a dobra (camera-click, baixo e curto)", -31.4, 0.009, 0.12, 0.92), brilho(b.s03.flocos, "S03: os flocos de pó (outro recorte, baixo)", -32.2, 1.08, 0.18),
  // S04 — gruda (T3)
  brilho(b.s04.entra, "S04: o macro da parede entra (baixo)", -32.5, 0.95, 0.06), sopro(b.s04.t3, "whoosh-swoosh", "S04: início de T3 (baixo)", 0.4, -33, 0.08), clique(6.46 - F1, "S04: o comprimido grudando (camera-click, baixo)", -31.0, 0.0, 0.18, 0.88), vidro(b.s04.texto, "S04: texto GRUDA NO ESÔFAGO (baixo)", -30.5, 0.35), brilho(b.s04.linha, "S04: a linha menta percorrendo o tubo (outro recorte, baixo)", -32.0, 1.1, 0.21),
  // S05 — empaca no meio do peito (T4)
  brilho(b.s05.entra, "S05: o tronco de vidro entra (baixo)", -32, 1.02, 0.09), sopro(b.s05.t4, "whoosh-air", "S05: início de T4 (whoosh-air baixo e curto)", 0.34, -33.2, 0.1), clique(b.s05.escorrega, "S05: o comprimido escorregando (camera-click, baixo)", -31.6, 0.012, 0.15, 1.04), vidro(b.s05.texto, "S05: texto EMPACA NO MEIO DO PEITO (baixo)", -30.5, 0.55), brilho(b.s05.orgaos, "S05: os órgãos surgindo (outro recorte, baixo)", -32.3, 0.94, 0.15),
  // S06 — a aorta aperta o tubo (T5)
  brilho(b.s06.entra, "S06: o cruzamento entra (baixo)", -32.2, 0.99, 0.12), sopro(b.s06.t5, "whoosh-swoosh", "S06: início de T5 (baixo)", 0.38, -33.5, 0.04), coracao(b.s06.pulsa, "S06: o pulso da aorta", -31.0, 0.045), vidro(b.s06.texto, "S06: texto A MAIOR ARTÉRIA DO CORPO e a etiqueta AORTA (baixo)", -30.5, 0.9), clique(11.26 - F1, "S06: o comprimido encaixando (camera-click, baixo)", -31.2, 0.006, 0.2, 0.96),
  // S07 — derrete parado
  brilho(b.s07.entra, "S07: o macro do comprimido entra (baixo)", -32.5, 1.03, 0.15), agua(b.s07.amolece, "liquid-bubble", "S07: as bordas amolecendo (liquid-bubble, 0,25 s, bem baixo)", 0.25, -31.5, 0.05), vidro(b.s07.texto, "S07: texto DERRETE PARADO (baixo)", -30.5, 0.62), brilho(b.s07.nuvem, "S07: a nuvem de pó (outro recorte, baixo)", -32.0, 0.94, 0.22),
  // S08 — muitos são ácidos (T6)
  brilho(b.s08.entra, "S08: o comprimido derretendo entra (baixo)", -32.3, 0.98, 0.1), sopro(b.s08.t6, "whoosh-air", "S08: início de T6 (whoosh-air baixo e curto)", 0.3, -33.5, 0.14), agua(b.s08.gotas, "water-drop-cave", "S08: a gota se formando (water-drop-cave, recorte de 0,25 s)", 0.25, -31.2, 0.0), vidro(b.s08.texto, "S08: texto MUITOS SÃO ÁCIDOS (baixo)", -30.5, 0.28), agua(b.s08.bolhas, "liquid-bubble", "S08: as bolhinhas (liquid-bubble, outro recorte de 0,25 s)", 0.25, -32.0, 0.35, 1.08),
  // S09 — corrói a parede (T7)
  brilho(b.s09.entra, "S09: o corte das camadas entra (baixo)", -32, 0.98, 0.2), sopro(b.s09.t7, "whoosh-swoosh", "S09: início de T7 (baixo)", 0.38, -33.4, 0.1), vidro(b.s09.texto, "S09: texto CONCENTRADO NUM PONTO (baixo)", -30.5, 0.8), agua(b.s09.flocos, "liquid-bubble", "S09: a camada se desfazendo (liquid-bubble, recorte de 0,2 s)", 0.2, -32.2, 0.6, 0.93), clique(b.s09.texto2, "S09: o buraco afundando (camera-click, baixo)", -31.3, 0.002, 0.2, 0.9), coracao(b.s09.pulsa, "S09: o pulso coral das bordas", -31.4, 0.06),
  // S10 — vira úlcera (o impacto)
  vidro(17.32 - F1, "S10: o impacto da entrada (1 quadro depois do punch)", -29.8, 0.0), vidro(b.s10.texto, "S10: texto VIRA ÚLCERA (outro recorte, mais baixo)", -31.2, 0.42), coracao(b.s10.anel, "S10: o anel coral pulsando", -30.6, 0.015), clique(b.s10.afunda, "S10: a cratera afundando (camera-click, baixo)", -31.5, 0.003, 0.16, 1.15),
  // S11 — dói ao engolir
  brilho(b.s11.entra, "S11: o tronco de perfil entra (baixo)", -32.2, 1.0, 0.1), agua(b.s11.saliva, "water-bubble", "S11: a saliva descendo (water-bubble, curtíssimo)", 0.22, -31.5, 0.02), coracao(b.s11.aneis, "S11: os anéis de dor", -30.9, 0.03), vidro(b.s11.texto, "S11: texto DÓI AO ENGOLIR (baixo)", -30.5, 0.68),
  // S12 — a noite, deitar logo depois (T8)
  brilho(b.s12.entra, "S12: o quarto entra (baixo)", -32.5, 0.99, 0.22), sopro(b.s12.t8, "whoosh-swoosh", "S12: início de T8 (baixo)", 0.4, -33.2, 0.12), vidro(b.s12.texto, "S12: texto TOMAR À NOITE (baixo)", -30.5, 0.3), clique(b.s12.abajur, "S12: o interruptor do abajur (camera-click, baixo e curto)", -31.0, 0.007, 0.11, 1.2), vidro(b.s12.texto2, "S12: texto DEITAR LOGO DEPOIS PIORA (outro recorte, mais baixo)", -31.3, 0.95),
  // S13 — sem gravidade (T9)
  brilho(b.s13.entra, "S13: o tronco deitado entra (baixo)", -32.3, 1.04, 0.05), sopro(b.s13.t9, "whoosh-air", "S13: início de T9 (whoosh-air baixo e curto)", 0.36, -33.5, 0.18), vidro(b.s13.texto, "S13: texto SEM GRAVIDADE (baixo)", -30.5, 0.5), brilho(b.s13.seta, "S13: a seta apagando (outro recorte, baixo)", -32.0, 0.9, 0.24), clique(b.s13.rola, "S13: o comprimido rolando (camera-click, baixo)", -31.4, 0.01, 0.17, 0.86), coracao(b.s13.mancha, "S13: a mancha crescendo", -31.8, 0.075),
  // S14 — menos saliva, fica mais tempo
  brilho(b.s14.entra, "S14: o macro do tubo deitado entra (baixo)", -32.6, 1.02, 0.11), agua(b.s14.gota, "water-bubble", "S14: a gota de saliva (water-bubble, curtíssimo, outro recorte)", 0.24, -31.2, 0.12, 0.92), vidro(b.s14.texto, "S14: texto MENOS SALIVA (baixo)", -30.5, 0.25),
  clique(25.85, "S14: os ponteiros girando (camera-click, recorte curtíssimo 1)", -31.8, 0.001, 0.1, 1.18), clique(26.0, "S14: os ponteiros girando (camera-click, recorte curtíssimo 2)", -32.4, 0.005, 0.1, 1.06), clique(26.19, "S14: os ponteiros girando (camera-click, recorte curtíssimo 3)", -31.9, 0.011, 0.11, 0.95), coracao(b.s14.mancha, "S14: a mancha se alargando", -31.2, 0.05),
  // S15 — a bula
  brilho(b.s15.entra, "S15: a bula entra (baixo)", -32.5, 0.99, 0.24), vidro(b.s15.texto, "S15: texto MUITAS BULAS PEDEM (baixo)", -30.5, 0.12), brilho(b.s15.copo, "S15: o copo subindo (outro recorte, baixo)", -32.1, 1.06, 0.16), clique(b.s15.boneco, "S15: o boneco subindo (camera-click, baixo)", -31.2, 0.008, 0.14, 1.0),
  // S16 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da luz e da música no copo d'água (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  { t: b.s16.entra, som: "filling-sink", pk: -30.5, nota: "S16: a coluna de água descendo (filling-sink, UM recorte de 0,6 s, baixo)", dur: 0.6, ini: 2.0, longo: true },
  vidro(b.s16.texto, "S16: texto COPO CHEIO DE ÁGUA (baixo)", -31, 0.65), agua(b.s16.solta, "water-bubble", "S16: a água soltando o comprimido (water-bubble, curtíssimo)", 0.22, -31.6, 0.2, 1.1),
  { t: b.s16.cai + F1, som: "water-splash", pk: -29.5, nota: "S16: o comprimido caindo no estômago (water-splash, só os primeiros 0,4 s, baixo)", dur: 0.4, ini: 0.0, longo: true },
  // S17 — a pergunta (T11)
  brilho(b.s17.entra, "S17: o tubo saudável entra (baixo)", -32.6, 1.0, 0.16), sopro(b.s17.t11, "whoosh-air", "S17: início de T11 (whoosh-air baixo e curto)", 0.32, -33, 0.2), vidro(b.s17.texto, "S17: texto JÁ ENGOLIU A SECO? (baixo)", -31, 0.3), clique(b.s17.novo, "S17: o comprimido novo surgindo (camera-click, baixo)", -31.3, 0.004, 0.13, 1.1), brilho(b.s17.desce, "S17: as dobras esticando (outro recorte, baixo)", -32.3, 0.93, 0.27),
  // S18 — o loop (T12)
  brilho(b.s18.entra, "S18: o estreitamento entra (baixo)", -32.5, 0.99, 0.24), sopro(b.s18.t12, "whoosh-swoosh", "S18: início de T12 (baixo)", 0.4, -33.5, 0.06), clique(33.91 - F1, "S18: o comprimido grudando (camera-click, baixo)", -31.5, 0.0, 0.15, 1.08), coracao(b.s18.coral, "S18: o halo coral (muito baixo)", -32.6, 0.035, 0.4),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[comprimido] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drop|splash|sink/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[comprimido] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[comprimido] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[comprimido] shimmer-whoosh só em 28,50 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[comprimido] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.25) throw new Error("[comprimido] clique fora de 0,1–0,25 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[comprimido] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[comprimido] cliques com início/velocidade repetidos");
  const cor = SFX.filter((s) => s.som === "heartbeat-single"); if (cor.length !== 8) throw new Error("[comprimido] são 8 heartbeat-single");
  if (new Set(cor.map((s) => s.ini)).size !== 8 || new Set(cor.map((s) => s.pk)).size !== 8) throw new Error("[comprimido] batimentos com início e volume diferentes");
}
