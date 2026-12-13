// Tempos do Short "respirar pela boca" ("Respirar pela boca muda o formato do rosto?"), a 60 fps: 18 planos, 17 cortes
// duros nos quadros pedidos, 12 transições de câmera 3D contínuas (T1–T12, sem corte) e as batidas DENTRO dos planos, com
// os tempos do pedido (que saem do public/respirarboca/voice.json). SEM CTA. O último quadro (2099) É o quadro 0.
import vozJson from "../../../public/respirarboca/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 2100; // 35,000 s (2100 = 2²·3·5²·7; períodos dos efeitos dividem 2100: 10, 12, 14, 15, 20, 21, 25, 28, 30, 35, 42, 50, 60, 70…)
const TEXTOS = [
  "Respirar pela boca pode mudar o formato do seu rosto, e tudo começa na língua.",
  "Com a boca aberta, a língua cai e para de sustentar o céu da boca.",
  "Sem apoio, o céu da boca fica alto e estreito, e o maxilar de cima não cresce direito.",
  "A mandíbula gira pra trás, o queixo recua, o rosto alonga e os dentes se apertam.",
  "Até a cabeça vai pra frente, só pra abrir caminho pro ar.",
  "Isso pesa mais na criança, porque o rosto ainda está crescendo.",
  "No adulto, o osso já fechou, mas boca seca, ronco e olheiras podem piorar.",
  "Agora, sem mexer a cabeça, onde está a sua língua? No céu da boca ou caída?",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => (i ? l : { ...l, t0: 0, palavras: l.palavras.map((p, j) => (j ? p : { ...p, t0: 0 })) }));

// ---------- os 17 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [114, 216, 336, 450, 564, 678, 804, 906, 1014, 1110, 1218, 1314, 1506, 1614, 1710, 1806, 1998];
export const NP = CORTES.length + 1; // 18 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[respirar] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 17) throw new Error("[respirar] são 17 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
export const TRANS = {
  T1: { a: 126, b: 210, plano: 2, nome: "dolly + guindaste de 1,3 m do quarto até a boca aberta do Palito; o desenho some por opacidade (25 quadros) e a cabeça de vidro, já em volta da boca, gira 90° para pôr o perfil em pé" },
  T2: { a: 228, b: 324, plano: 3, nome: "dolly lateral até a língua enquanto a boca se abre e a língua se solta do palato" },
  T3: { a: 348, b: 444, plano: 4, nome: "órbita de 30° em volta da língua que cai" },
  T4: { a: 462, b: 558, plano: 5, nome: "guindaste subindo e girando 25° até olhar o palato de baixo para cima" },
  T5: { a: 576, b: 672, plano: 6, nome: "dolly-in pelo meio da arcada, as paredes dos dois lados se fechando" },
  T6: { a: 816, b: 900, plano: 8, nome: "órbita de 35° em volta da articulação da mandíbula girando" },
  T7: { a: 915, b: 1008, plano: 9, nome: "travelling lateral do queixo até a testa acompanhando o rosto esticar" },
  T8: { a: 1023, b: 1104, plano: 10, nome: "órbita de 45° descendo sobre a arcada até o apinhamento dos dentes" },
  T9: { a: 1122, b: 1212, plano: 11, nome: "dolly circular de 20° em torno do Palito sentado, sempre inteiro no quadro" },
  T10: { a: 1326, b: 1494, plano: 13, nome: "recuo longo em guindaste enquanto o crânio da criança cresce" },
  T11: { a: 1818, b: 1986, plano: 17, nome: "push-in longo e lento da cabeça inteira até a boca e a língua" },
  T12: { a: 2010, b: 2099, plano: 18, nome: "recuo e reenquadramento até o enquadramento do quadro 0 (loop; chega em 2099 = 35,00 s − 1 quadro, o último quadro)" },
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
  s01: { acao: 0.0, ar: 0.45, halo: 0.9, lingua: 1.3, particulas: 1.7 },
  s02: { entra: 1.95, t1: 2.1, texto: 2.4, z1: 2.8, z2: 3.2, fimT1: 3.5 },
  s03: { entra: 3.65, t2: 3.8, texto: 4.15, brilho: 4.55, abre: 4.95, solta: 5.35 },
  s04: { entra: 5.65, t3: 5.8, desce: 6.15, texto: 6.55, seta: 6.95, pulsa: 7.35 },
  s05: { entra: 7.55, t4: 7.7, setas: 8.1, texto: 8.5, afunda: 8.9, fimT4: 9.25 },
  s06: { entra: 9.45, t5: 9.6, estreita: 9.95, texto: 10.3, sobe: 10.7, fecha: 11.1 },
  s07: { entra: 11.35, fant: 11.7, texto: 12.05, tenta: 12.45, seta: 12.85 },
  s08: { punch: 13.45, t6: 13.6, texto: 13.95, gira: 14.3, arco: 14.65 },
  s09: { entra: 15.15, t7: 15.25, texto: 15.55, recua: 15.9, texto2: 16.25, estica: 16.55 },
  s10: { entra: 16.95, t8: 17.05, texto: 17.4, apinha: 17.75, halos: 18.1, fimT8: 18.4 },
  s11: { entra: 18.55, t9: 18.7, frente: 19.0, texto: 19.35, linha: 19.75, respira: 20.1 },
  s12: { entra: 20.35, endireita: 20.7, texto: 21.05, acelera: 21.4, anel: 21.75 },
  s13: { entra: 21.95, t10: 22.1, texto: 22.45, faixas: 22.85, cresce: 23.25, texto2: 23.65, faixas2: 24.05, cresce2: 24.5 },
  s14: { entra: 25.15, cadeado: 25.5, texto: 25.85, fecha: 26.2, halo: 26.6 },
  s15: { entra: 26.95, seca: 27.3, texto: 27.65, fosca: 28.0, ronco: 28.3 },
  s16: { entra: 28.55, olheiras: 28.9, texto: 29.25, escurece: 29.6, perto: 29.95 },
  s17: { entra: 30.15, t11: 30.3, texto: 30.65, brilho: 31.05, sobeDesce: 31.45, etq1: 31.85, cai: 32.3, etq2: 32.7, saem: 33.05 },
  s18: { entra: 33.35, t12: 33.5, abre: 33.85, cai: 34.2, queixo: 34.55, fase: 34.85 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: boca entreaberta, língua caída com o vão escuro, queixo atrás do contorno menta, gancho cheio", "s01.ar": "a corrente de ar azul-céu pulsa e entra mais fundo pela boca", "s01.halo": "o halo coral no queixo pulsa e o contorno menta brilha", "s01.lingua": "a língua vibra de leve e o vão escuro alarga", "s01.particulas": "partículas de ar giram na garganta e o bokeh desloca em paralaxe",
  "s02.entra": "o quarto de maquete entra (mola 0,8) com o Palito deitado de boca aberta", "s02.t1": "T1 começa: dolly e guindaste em direção à boca aberta", "s02.texto": "texto DORMINDO DE BOCA ABERTA", "s02.z1": "o 1º Z de vidro sobe e a corrente de ar entra pela boca", "s02.z2": "o 2º Z sobe e o peito do Palito sobe e desce", "s02.fimT1": "T1 termina: a boca aberta vira o corte lateral",
  "s03.entra": "a boca fechada entra (mola 0,8), língua grudada no céu da boca com brilho menta", "s03.t2": "T2 começa: dolly lateral em direção à língua", "s03.texto": "texto TUDO COMEÇA NA LÍNGUA", "s03.brilho": "o brilho menta da linha de contato pulsa", "s03.abre": "a boca se abre 8° e os lábios se separam", "s03.solta": "a ponta da língua se solta do palato e o vão escuro aparece",
  "s04.entra": "o corte lateral entra (mola 0,8), a língua quase no palato", "s04.t3": "T3 começa: órbita em volta da língua", "s04.desce": "a língua desce até o assoalho e o vão escuro abre", "s04.texto": "texto A LÍNGUA CAI", "s04.seta": "a setinha de vidro de apoio sob o palato perde a cor e cai", "s04.pulsa": "o vão escuro pulsa em coral",
  "s05.entra": "o palato entra (mola 0,8), a língua já embaixo", "s05.t4": "T4 começa: guindaste subindo e girando", "s05.setas": "as setas menta que sustentavam o palato se apagam", "s05.texto": "texto SEM APOIO", "s05.afunda": "o arco do palato afunda 10% (mola 0,5)", "s05.fimT4": "T4 termina: o arco do palato visto de baixo",
  "s06.entra": "a arcada de cima entra (mola 0,8) com a largura normal", "s06.t5": "T5 começa: dolly-in pelo meio da arcada", "s06.estreita": "os dois lados da ferradura se aproximam 20% (mola 0,5)", "s06.texto": "texto ALTO E ESTREITO", "s06.sobe": "a abóbada sobe e o contorno menta fantasma fica abaixo", "s06.fecha": "as paredes se fecham mais 10% e a abóbada pulsa em coral",
  "s07.entra": "o crânio de vidro entra (mola 0,8) com o maxilar destacado", "s07.fant": "o contorno menta fantasma do maxilar aparece à frente", "s07.texto": "texto MAXILAR NÃO CRESCE DIREITO", "s07.tenta": "o maxilar tenta avançar e para no meio do caminho", "s07.seta": "a setinha coral aponta o espaço e pulsa",
  "s08.punch": "ZOOM-PUNCH único 1,10 → 1,00 em 12 quadros; o crânio entra com a mandíbula normal", "s08.t6": "T6 começa: órbita em volta da articulação", "s08.texto": "texto MANDÍBULA GIRA PRA TRÁS", "s08.gira": "a mandíbula gira 12° para trás e para baixo (mola 0,5)", "s08.arco": "o arco coral do ângulo se desenha e pulsa",
  "s09.entra": "a cabeça de vidro de perfil entra (mola 0,8), o queixo no contorno menta", "s09.t7": "T7 começa: travelling do queixo até a testa", "s09.texto": "texto QUEIXO RECUA", "s09.recua": "o queixo desliza para trás do contorno menta (mola 0,5)", "s09.texto2": "texto ROSTO ALONGA troca o anterior", "s09.estica": "o rosto estica 15% para baixo e a régua coral mostra a diferença",
  "s10.entra": "a arcada de baixo entra (mola 0,8), dentes alinhados", "s10.t8": "T8 começa: órbita descendo sobre a arcada", "s10.texto": "texto DENTES SE APERTAM", "s10.apinha": "os dentes da frente avançam e giram, um a um, se sobrepondo (mola 0,5)", "s10.halos": "halos coral pulsam nos pontos de encontro", "s10.fimT8": "T8 termina: o apinhamento em foco",
  "s11.entra": "a sala de maquete entra (mola 0,8), o Palito sentado com a cabeça alinhada", "s11.t9": "T9 começa: dolly circular em torno do Palito", "s11.frente": "a cabeça e o pescoço deslizam para frente (mola 0,5) e a boca se abre", "s11.texto": "texto CABEÇA PRA FRENTE", "s11.linha": "a linha menta vertical aparece e o arco coral mostra a distância", "s11.respira": "o Palito respira de boca aberta e a corrente de ar entra",
  "s12.entra": "o corte da cabeça e do pescoço entra (mola 0,8), o canal curvo e estreito", "s12.endireita": "a cabeça vai para frente e o canal se endireita (mola 0,5)", "s12.texto": "texto CAMINHO PRO AR", "s12.acelera": "o fluxo de partículas acelera pelo canal alargado", "s12.anel": "um anel de ar percorre o canal de cima a baixo",
  "s13.entra": "o crânio de criança entra (mola 0,8), faixas de crescimento acesas", "s13.t10": "T10 começa: recuo longo em guindaste", "s13.texto": "texto PESA MAIS NA CRIANÇA", "s13.faixas": "as faixas de crescimento pulsam uma por uma", "s13.cresce": "o crânio cresce 15% (mola 0,5) e o queixo vai para trás do contorno coral", "s13.texto2": "texto ROSTO AINDA CRESCE troca o anterior", "s13.faixas2": "as faixas acendem de novo, da testa ao queixo", "s13.cresce2": "o crânio cresce mais 10% e o rosto fica mais longo",
  "s14.entra": "o crânio de adulto entra (mola 0,8), as faixas apagadas", "s14.cadeado": "o cadeado de vidro menta cresce de escala 0", "s14.texto": "texto OSSO JÁ FECHOU", "s14.fecha": "o cadeado fecha (mola 0,5) e as linhas do osso brilham", "s14.halo": "um halo menta pulsa em volta do crânio",
  "s15.entra": "a língua e o palato úmidos entram (mola 0,8) com gotas de saliva", "s15.seca": "a corrente de ar passa e as gotas encolhem (10 quadros)", "s15.texto": "texto BOCA SECA", "s15.fosca": "a língua fica fosca e as rachaduras coral aparecem", "s15.ronco": "três anéis de vidro saem da garganta: o ronco",
  "s16.entra": "a cabeça de vidro frontal entra (mola 0,8) com os anéis do ronco", "s16.olheiras": "as meias-luas lilás aparecem e escurecem (12 quadros)", "s16.texto": "texto RONCO E OLHEIRAS", "s16.escurece": "as olheiras escurecem mais 20% e os anéis alargam", "s16.perto": "a câmera chega perto dos olhos e as luas pulsam",
  "s17.entra": "a cabeça de vidro entra (mola 0,8) e a luz sobe em 10 quadros: tudo volta junto", "s17.t11": "T11 começa: push-in da cabeça até a boca", "s17.texto": "texto ONDE ESTÁ A SUA LÍNGUA?", "s17.brilho": "o brilho menta percorre a língua e o céu da boca", "s17.sobeDesce": "a língua sobe e desce em câmera lenta", "s17.etq1": "a etiqueta NO CÉU DA BOCA surge sobre o palato", "s17.cai": "a língua cai devagar até o assoalho", "s17.etq2": "a etiqueta CAÍDA surge ao lado da língua caída", "s17.saem": "as duas etiquetas saem deslizando do quadro",
  "s18.entra": "a cabeça de vidro entra (mola 0,8), a língua menta no palato", "s18.t12": "T12 começa: recuo e reenquadramento", "s18.abre": "a boca se abre e o texto-gancho surge cheio", "s18.cai": "a língua cai até o assoalho e muda de menta para rosa", "s18.queixo": "o queixo desliza para trás do contorno menta e o halo coral acende", "s18.fase": "a corrente de ar e as partículas voltam à fase do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[respirar] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[respirar] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|cresce|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["RESPIRAR PELA BOCA", "MUDA O ROSTO?"];
export const PLANOS_PALITO = [2, 11];
/** planos com o Palito: a legenda desce para y 1380–1490 (centro 1435); nos macros fica em y 1150–1350 (centro 1250) */
export const yLegenda = (f: number) => (PLANOS_PALITO.includes(planoEm(f)) ? 1435 : 1250);

// ---------- trilha: marcos da música (scripts/som_respirar.py) ----------
export const PAYOFF = TS(17); // 30,10 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(4), a2: TS(7), d2: TS(11), a3: TS(13), d3: TS(14), abafa: 29.4, e: PAYOFF, loop: TS(18) };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast"];
const DURW = [0.42, 0.4, 0.38, 0.4, 0.34, 0.5, 0.44, 0.38, 0.4, 0.36, 0.32, 0.48, 0.42, 0.4, 0.38, 0.36, 0.34];
const PKW = [-28.6, -29.2, -28.3, -28.9, -29.3, -28.6, -28.3, -29.2, -28.6, -28.9, -29.3, -28.6, -28.3, -29.0, -28.8, -29.1, -29.4];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
/** clique do osso/articulação/etiqueta: recorte de 0,1–0,25 s, bem baixo, 1 quadro depois do impacto */
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.14, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30, ini?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.7, ini });
const brilho = (t: number, nota: string, pk = -31, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.7, vel, ini });
/** batimento único (pulso de alerta): recorte baixo, cada um com volume e início diferentes */
const coracao = (t: number, nota: string, pk: number, ini: number, dur = 0.45): Sfx => ({ t: t + F1, som: "heartbeat-single", pk: pk + 7.5, ini, nota: `${nota} (abafado, passa-baixa 400 Hz, recorte a partir de ${ini.toFixed(3)} s)`, dur, pb: 400, forte: true });
/** recorte curto de whoosh (0,3–0,6 s; o whoosh-tunnel só 0,8 s), bem baixo */
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -31.5, ini?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini });
const agua = (t: number, som: string, nota: string, dur = 0.25, pk = -30, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const ronco = (t: number, nota: string, ini: number, pk: number, vel: number): Sfx => ({ t, som: "rumble-bass", pk, ini, dur: 0.4, vel, pb: 900, nota: `${nota} (recorte de 0,4 s a partir de ${ini.toFixed(2)} s, ${vel.toFixed(2)}×, bem baixo)` });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  sopro(b.s01.ar, "whoosh-air", "S01: a corrente de ar entrando (whoosh-air curtíssimo e baixo)", 0.3, -33.5, 0.05), coracao(b.s01.halo, "S01: o halo coral (heartbeat muito baixo)", -32.5, 0.02), clique(b.s01.lingua, "S01: a língua vibrando (camera-click, baixo)", -31.8, undefined, 0.12),
  // S02 — o quarto, o Palito dormindo, T1
  brilho(b.s02.entra, "S02: o quarto entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-swoosh", "S02: início de T1 (baixo)", 0.42, -32.5), vidro(b.s02.texto, "S02: texto DORMINDO DE BOCA ABERTA (baixo)", -30.5, 0.05),
  sopro(b.s02.z1, "whoosh-air", "S02: a corrente de ar entrando (whoosh-air curtíssimo, outro recorte)", 0.3, -33.8, 0.12), agua(b.s02.z2, "water-bubble", "S02: o Z subindo (water-bubble, curtíssimo)", 0.22, -31.5, 0.02),
  // S03 — a língua encostada (T2)
  brilho(b.s03.entra, "S03: a boca entra (baixo)", -32.4, 1.03, 0.08), sopro(b.s03.t2, "whoosh-swoosh", "S03: início de T2 (baixo)", 0.4, -33, 0.06), vidro(b.s03.texto, "S03: texto TUDO COMEÇA NA LÍNGUA (baixo)", -30.5, 0.2), brilho(b.s03.brilho, "S03: o brilho menta (outro recorte, baixo)", -32.2, 1.08, 0.18), clique(b.s03.solta, "S03: a ponta da língua soltando (camera-click, baixo)", -31.4, 0.004, 0.16, 1.05),
  // S04 — a língua cai (T3)
  brilho(b.s04.entra, "S04: o corte lateral entra (baixo)", -32.5, 0.95, 0.06), sopro(b.s04.t3, "whoosh-air", "S04: início de T3 (whoosh-air curto, baixo)", 0.34, -33, 0.08), clique(6.2 - F1, "S04: a língua chegando embaixo (camera-click, baixo)", -31.0, 0.008, 0.18, 0.92), vidro(b.s04.texto, "S04: texto A LÍNGUA CAI (baixo)", -30.5, 0.35), coracao(b.s04.seta, "S04: o vão pulsando", -31.5, 0.045),
  // S05 — sem apoio (T4)
  brilho(b.s05.entra, "S05: o palato entra (baixo)", -32, 1.02, 0.09), sopro(b.s05.t4, "whoosh-swoosh", "S05: início de T4 (baixo)", 0.38, -33.2, 0.1), clique(b.s05.setas, "S05: as setas apagando (camera-click, baixo)", -31.6, 0.012, 0.13, 1.12), vidro(b.s05.texto, "S05: texto SEM APOIO (baixo)", -30.5, 0.55), coracao(b.s05.afunda, "S05: o arco afundando (muito baixo)", -32.8, 0.07),
  // S06 — alto e estreito (T5)
  brilho(b.s06.entra, "S06: a arcada entra (baixo)", -32.2, 0.99, 0.12), sopro(b.s06.t5, "whoosh-tunnel", "S06: início de T5 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.04), clique(b.s06.estreita, "S06: a ferradura estreitando (camera-click, baixo)", -31.3, 0.002, 0.2, 0.88), vidro(b.s06.texto, "S06: texto ALTO E ESTREITO (baixo)", -30.5, 0.9), coracao(b.s06.sobe, "S06: a abóbada subindo", -31.0, 0.03),
  // S07 — o maxilar não cresce
  brilho(b.s07.entra, "S07: o crânio entra (baixo)", -32.5, 1.03, 0.15), brilho(b.s07.fant, "S07: o contorno menta (outro recorte, baixo)", -32.0, 0.94, 0.22), vidro(b.s07.texto, "S07: texto MAXILAR NÃO CRESCE DIREITO (baixo)", -30.5, 0.62), clique(b.s07.tenta, "S07: o osso parando (camera-click, baixo)", -31.2, 0.006, 0.22, 0.96),
  // S08 — a mandíbula gira (T6)
  brilho(b.s08.punch, "S08: o crânio entra (baixo)", -31.5, 0.94), sopro(b.s08.t6, "whoosh-swoosh", "S08: início de T6 (baixo)", 0.38, -33.5, 0.05), vidro(b.s08.texto, "S08: texto MANDÍBULA GIRA PRA TRÁS (baixo)", -30.5, 0.28), clique(b.s08.gira, "S08: o osso girando e travando (camera-click, baixo)", -30.6, 0.0, 0.25, 0.9), coracao(b.s08.arco, "S08: o arco coral", -30.6, 0.06),
  // S09 — o queixo recua, o rosto alonga (T7)
  brilho(b.s09.entra, "S09: a cabeça entra (baixo)", -32, 0.98, 0.2), sopro(b.s09.t7, "whoosh-windy", "S09: início de T7 (baixo e curto)", 0.4, -33.5, 0.05), vidro(b.s09.texto, "S09: texto QUEIXO RECUA (baixo)", -30.5, 0.8), clique(b.s09.recua, "S09: o queixo recuando (camera-click, baixo)", -31.6, 0.01, 0.15, 1.15), vidro(b.s09.texto2, "S09: texto ROSTO ALONGA (outro recorte, baixo)", -30.8, 0.15),
  // S10 — os dentes se apertam (T8)
  brilho(b.s10.entra, "S10: a arcada entra (baixo)", -32.4, 1.01, 0.07), sopro(b.s10.t8, "whoosh-swoosh", "S10: início de T8 (baixo)", 0.38, -33.4, 0.1), vidro(b.s10.texto, "S10: texto DENTES SE APERTAM (baixo)", -30.5, 0.42), coracao(b.s10.apinha, "S10: o apinhamento", -31.2, 0.015), clique(b.s10.halos, "S10: o último dente travando (camera-click, outro recorte)", -31.9, 0.003, 0.12, 1.2),
  // S11 — a cabeça vai para frente (T9)
  brilho(b.s11.entra, "S11: a sala entra (baixo)", -32.2, 1.0, 0.1), sopro(b.s11.t9, "whoosh-air", "S11: início de T9 (whoosh-air curto, baixo)", 0.36, -33, 0.15), clique(b.s11.frente, "S11: a cabeça deslizando (camera-click, baixo)", -31.5, 0.005, 0.17, 1.02), vidro(b.s11.texto, "S11: texto CABEÇA PRA FRENTE (baixo)", -30.5, 0.68), brilho(b.s11.linha, "S11: a linha menta (baixo)", -31.6, 1.07, 0.21),
  // S12 — a via aérea
  brilho(b.s12.entra, "S12: o corte do pescoço entra (baixo)", -32.5, 0.99, 0.22), clique(b.s12.endireita, "S12: o canal endireitando (camera-click, baixo)", -31.7, 0.007, 0.19, 0.95), vidro(b.s12.texto, "S12: texto CAMINHO PRO AR (baixo)", -30.5, 0.3), sopro(b.s12.acelera, "whoosh-air", "S12: o fluxo acelerando (whoosh-air curtíssimo, baixo)", 0.32, -33.6, 0.2),
  // S13 — a criança crescendo (T10)
  brilho(b.s13.entra, "S13: o crânio de criança entra (baixo)", -32.3, 1.04, 0.05), sopro(b.s13.t10, "whoosh-windy", "S13: início de T10 (whoosh-windy baixo e curto)", 0.44, -33.5, 0.1), vidro(b.s13.texto, "S13: texto PESA MAIS NA CRIANÇA (baixo)", -30.5, 0.5), brilho(b.s13.faixas, "S13: as faixas acendendo (baixo)", -31.8, 1.05, 0.18), clique(b.s13.cresce, "S13: o crescimento (camera-click, baixo)", -31.4, 0.009, 0.21, 0.85), vidro(b.s13.texto2, "S13: texto ROSTO AINDA CRESCE (outro recorte, baixo)", -30.8, 0.95),
  // S14 — o osso já fechou
  brilho(b.s14.entra, "S14: o crânio de adulto entra (baixo)", -32, 0.96, 0.13), brilho(b.s14.cadeado, "S14: o cadeado crescendo (outro recorte, baixo)", -31.9, 1.1, 0.25), vidro(b.s14.texto, "S14: texto OSSO JÁ FECHOU (baixo)", -30.5, 0.75), clique(b.s14.fecha, "S14: o cadeado fechando (camera-click, baixo)", -30.8, 0.001, 0.24, 0.87),
  // S15 — boca seca
  brilho(b.s15.entra, "S15: a língua úmida entra (baixo)", -32.6, 1.02, 0.11), agua(b.s15.seca, "water-bubble", "S15: as gotas encolhendo (water-bubble, outro recorte)", 0.24, -31.2, 0.12, 0.92), coracao(27.6, "S15: a língua secando", -30.2, 0.075), vidro(b.s15.texto, "S15: texto BOCA SECA (baixo)", -30.5, 0.25), ronco(b.s15.ronco, "S15: o ronco", 0.6, -33.0, 0.9),
  // S16 — ronco e olheiras
  brilho(b.s16.entra, "S16: a cabeça frontal entra (baixo)", -32.5, 0.99, 0.24), ronco(28.6, "S16: os anéis do ronco (outro recorte)", 2.1, -33.6, 1.08), brilho(b.s16.olheiras, "S16: as olheiras surgindo (baixo)", -32.0, 1.06, 0.16), vidro(b.s16.texto, "S16: texto RONCO E OLHEIRAS (baixo)", -30.5, 0.12), coracao(b.s16.perto, "S16: as olheiras pulsando (muito baixo)", -32.9, 0.05),
  // S17 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da luz e da música na checagem da língua (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  brilho(b.s17.entra, "S17: a cabeça entra (baixo, sob o payoff)", -33.5, 1.0, 0.16), sopro(b.s17.t11, "whoosh-air", "S17: início de T11 (whoosh-air curto, baixo)", 0.32, -33, 0.2), vidro(b.s17.texto, "S17: texto ONDE ESTÁ A SUA LÍNGUA? (baixo)", -31, 0.65), brilho(b.s17.brilho, "S17: o brilho menta (outro recorte, baixo)", -32.3, 0.93, 0.27),
  clique(b.s17.etq1, "S17: a etiqueta NO CÉU DA BOCA (camera-click, baixo)", -31.3, 0.004, 0.13, 1.1), clique(b.s17.etq2, "S17: a etiqueta CAÍDA (camera-click, outro recorte)", -31.7, 0.011, 0.11, 0.97),
  // S18 — o loop
  brilho(b.s18.entra, "S18: a cabeça entra (baixo)", -32.5, 0.99, 0.24), sopro(b.s18.t12, "whoosh-tunnel", "S18: início de T12 (whoosh-tunnel só 0,8 s, baixo)", 0.8, -33.5, 0.06), clique(b.s18.cai, "S18: a língua caindo (camera-click, baixo)", -31.5, 0.0, 0.15, 1.08), coracao(b.s18.queixo, "S18: o halo coral (muito baixo)", -32.6, 0.035, 0.4),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[respirar] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drop|rumble/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[respirar] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[respirar] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[respirar] shimmer-whoosh só em 30,10 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[respirar] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.25) throw new Error("[respirar] clique fora de 0,1–0,25 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[respirar] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[respirar] cliques com início/velocidade repetidos");
  const cor = SFX.filter((s) => s.som === "heartbeat-single"); if (cor.length !== 9) throw new Error("[respirar] são 9 heartbeat-single");
  if (new Set(cor.map((s) => s.ini)).size !== 9 || new Set(cor.map((s) => s.pk)).size !== 9) throw new Error("[respirar] batimentos com início e volume diferentes");
  const rb = SFX.filter((s) => s.som === "rumble-bass"); if (rb.length !== 2) throw new Error("[respirar] são 2 recortes de rumble-bass");
}
