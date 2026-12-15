// Tempos do Short "descarga" ("Você dá descarga com a tampa aberta?"), a 60 fps: 12 planos, 11 cortes duros nos quadros
// pedidos, 11 transições de câmera 3D contínuas (T1–T11, sem corte) e as batidas DENTRO dos planos, com os tempos do
// pedido (que saem do public/descarga/voice.json). SEM CTA. O último quadro (1649) É o quadro 0 (versão YouTube).
import vozJson from "../../../public/descarga/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1650; // 27,500 s (1650 = 2·3·5²·11; períodos dos efeitos: 15, 30, 50, 55, 66, 75, 275, 330, 550, 825)
const TEXTOS = [
  "Sua descarga solta uma nuvem invisível.",
  "Gotinhas da privada sobem como um foguete.",
  "Num teste com laser, elas sobem um metro e meio em oito segundos.",
  "As maiores caem nas superfícies em volta.",
  "As menores ficam boiando no ar por minutos.",
  "Seis em cada dez escovas em banheiro compartilhado tinham bactéria de cocô.",
  "Fechar a tampa ajuda, mas não segura tudo: escapa pelas frestas.",
  "Guarda a escova longe da privada e abre a janela.",
  "Da próxima vez que apertar, lembra:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 80) throw new Error("[descarga] a fala tem 80 palavras");

// ---------- os 11 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [132, 276, 384, 513, 651, 816, 930, 1074, 1176, 1326, 1506];
export const NP = CORTES.length + 1; // 12 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[descarga] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 11) throw new Error("[descarga] são 11 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
// Giro máximo da curva (0.45,0,0.15,1) = 3,14 × a velocidade média: T2 40° em 1,45 s → 87 °/s; T4 50° em 1,95 s → 81 °/s;
// T8 40° em 1,40 s → 90 °/s; T9 60° em 2,15 s → 88 °/s (todas ≤ 90 °/s, os ângulos pedidos).
export const TRANS = {
  T1: { a: 147, b: 267, plano: 2, nome: "guindaste subindo junto com o jato de gotinhas, de dentro da bacia até acima da borda" },
  T2: { a: 291, b: 378, plano: 3, nome: "órbita de 40° em volta da privada e da folha de laser verde" },
  T3: { a: 399, b: 507, plano: 4, nome: "guindaste subindo junto com a nuvem, do chão até a marca de 1,5 m da régua" },
  T4: { a: 528, b: 645, plano: 5, nome: "órbita de 50° em volta do banheiro, da privada até a pia" },
  T5: { a: 666, b: 810, plano: 6, nome: "dolly lento atravessando a nuvem de gotinhas no feixe de luz" },
  T6: { a: 831, b: 924, plano: 7, nome: "travelling lateral ao longo da prateleira das dez escovas" },
  T7: { a: 945, b: 1068, plano: 8, nome: "push-in contínuo para dentro das cerdas" },
  T8: { a: 1086, b: 1170, plano: 9, nome: "órbita de 40° em volta da privada enquanto a tampa fecha" },
  T9: { a: 1191, b: 1320, plano: 10, nome: "órbita baixa de 60° em volta da fresta, acompanhando os jatos" },
  T10: { a: 1341, b: 1500, plano: 11, nome: "guindaste acompanhando o Palito, da pia até a janela" },
  T11: { a: 1521, b: 1649, plano: 12, nome: "push-in até o close do Palito escovando com a nuvem subindo (chega no quadro 1649, o último, = enquadramento do quadro 0; o pedido diz 1650, que é o quadro 0 do loop)" },
} as const;
export type IdTrans = keyof typeof TRANS;
export function bez(x1: number, y1: number, x2: number, y2: number, x: number) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let u = x; for (let i = 0; i < 14; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - x, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(d) < 1e-6) break; u = Math.min(1, Math.max(0, u - cx / d)); }
  return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
}
/** ease in-out das transições: cubic-bezier(0.45, 0, 0.15, 1) */
export const bezTrans = (x: number) => bez(0.45, 0, 0.15, 1, x);
export const kTrans = (k: IdTrans, f: number) => bezTrans(Math.min(1, Math.max(0, (f - TRANS[k].a) / (TRANS[k].b - TRANS[k].a))));
/** cubic-bezier(0.16, 1, 0.3, 1) das batidas */
export const bezBat = (x: number) => bez(0.16, 1, 0.3, 1, x);

// ---------- batidas dentro de cada plano (s), como no pedido ----------
export const B = {
  s01: { acao: 0.0, giro: 0.4, peito: 0.8, para: 1.2, cintila: 1.6, inclina: 2.0 },
  s02: { entra: 2.25, t1: 2.45, saltam: 2.75, texto: 3.15, foguete: 3.55, texto2: 3.95, sai: 4.35 },
  s03: { entra: 4.65, t2: 4.85, laser: 5.15, texto: 5.55, descarga: 5.95 },
  s04: { entra: 6.45, t3: 6.65, marcas: 6.95, texto: 7.35, ponteiro: 7.75, texto2: 8.15 },
  s05: { entra: 8.6, t4: 8.8, caem: 9.1, pingos: 9.5, texto: 9.9, copo: 10.3 },
  s06: { feixe: 10.9, t5: 11.1, boiam: 11.45, texto: 11.85, relogio: 12.25, texto2: 12.65, meio: 13.05 },
  s07: { entra: 13.65, t6: 13.85, primeiras: 14.15, texto: 14.55, sexta: 14.95, texto2: 15.3 },
  s08: { entra: 15.55, t7: 15.75, bact: 16.05, texto: 16.45, lupa: 16.85, texto2: 17.3 },
  s09: { entra: 17.95, t8: 18.1, fecha: 18.4, texto: 18.8, nuvem: 19.2 },
  s10: { punch: 19.6, t9: 19.85, texto: 20.15, setas: 20.55, texto2: 20.95, espalham: 21.35, fim: 21.75 },
  s11: { entra: 22.15, t10: 22.35, pega: 22.65, texto: 23.05, linha: 23.45, anda: 23.85, abre: 24.25, setas: 24.65 },
  s12: { entra: 25.15, t11: 25.35, mao: 25.75, texto: 26.15, aperta: 26.55, nuvem: 26.95, gancho: 27.3 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: o Palito escovando os dentes e a nuvem subindo da privada, texto-gancho cheio", "s01.giro": "o redemoinho da água gira mais rápido", "s01.peito": "a nuvem de gotinhas sobe e passa pela altura do peito dele", "s01.para": "o Palito para de escovar, a escova parada na boca", "s01.cintila": "as gotinhas cintilam na faixa de luz bem perto do rosto", "s01.inclina": "o Palito se inclina para trás com os olhos arregalados",
  "s02.entra": "o macro da bacia entra em quadro (mola 0,8)", "s02.t1": "T1 começa: a câmera sobe junto com o jato", "s02.saltam": "as gotinhas saltam do redemoinho em jato", "s02.texto": "texto SOBEM (coral)", "s02.foguete": "o foguetinho de vidro sobe junto com as gotinhas", "s02.texto2": "texto COMO UM FOGUETE e o jato passa da borda", "s02.sai": "o foguetinho sai pelo alto do quadro",
  "s03.entra": "o laboratório escuro entra em quadro (mola 0,8)", "s03.t2": "T2 começa: órbita em volta da privada", "s03.laser": "o aparelho acende e a folha de laser verde corta o ar", "s03.texto": "texto TESTE COM LASER (manteiga)", "s03.descarga": "a descarga dispara e a nuvem aparece na folha de luz",
  "s04.entra": "a régua de vidro entra em quadro (mola 0,8)", "s04.t3": "T3 começa: a câmera sobe junto com a nuvem", "s04.marcas": "as marcas da régua acendem de baixo para cima", "s04.texto": "texto 1,5 M (coral) na marca de cima", "s04.ponteiro": "o ponteiro do relógio fantasma completa a volta", "s04.texto2": "texto EM 8 SEGUNDOS e a nuvem chega na altura do espelho",
  "s05.entra": "o banheiro de maquete entra em quadro (mola 0,8)", "s05.t4": "T4 começa: órbita da privada até a pia", "s05.caem": "as gotas maiores caem em arco", "s05.pingos": "pingos coral acendem no assento e no chão", "s05.texto": "texto CAEM AO REDOR (coral)", "s05.copo": "um pingo coral acende no copo com as escovas",
  "s06.feixe": "o feixe de luz entra pela janela e revela as gotinhas", "s06.t5": "T5 começa: a câmera atravessa a nuvem", "s06.boiam": "as gotinhas boiam e giram devagar no feixe", "s06.texto": "texto BOIANDO NO AR (manteiga)", "s06.relogio": "o relógio fantasma gira os ponteiros rápido", "s06.texto2": "texto POR MINUTOS e as gotinhas continuam no ar", "s06.meio": "a câmera passa bem no meio das gotinhas",
  "s07.entra": "a prateleira com dez escovas entra em quadro (mola 0,8)", "s07.t6": "T6 começa: travelling ao longo da prateleira", "s07.primeiras": "as primeiras escovas acendem em coral", "s07.texto": "texto 6 EM CADA 10 (coral)", "s07.sexta": "a sexta escova acende e quatro ficam normais", "s07.texto2": "texto ESCOVAS (coral)",
  "s08.entra": "o macro das cerdas entra em quadro (mola 0,8)", "s08.t7": "T7 começa: push-in para dentro das cerdas", "s08.bact": "as bactérias aparecem grudadas nas pontas das cerdas", "s08.texto": "texto BACTÉRIA (coral)", "s08.lupa": "a lupa de vidro passa aumentando uma bactéria", "s08.texto2": "texto DE COCÔ e as bactérias se mexem devagar",
  "s09.entra": "a privada entra em quadro (mola 0,8), tampa aberta", "s09.t8": "T8 começa: órbita em volta da privada", "s09.fecha": "a tampa desce e fecha com contorno menta", "s09.texto": "texto FECHAR A TAMPA (menta) e a descarga dispara", "s09.nuvem": "a nuvem bate por baixo da tampa e fica quase toda dentro",
  "s10.punch": "TUDO VOLTA: a fresta em close com o zoom-punch único (1,10 → 1,00 em 12 quadros) e os jatos escapando", "s10.t9": "T9 começa: órbita baixa em volta da fresta", "s10.texto": "texto NÃO SEGURA TUDO (coral)", "s10.setas": "as setas coral curvas acendem em cada jato", "s10.texto2": "texto ESCAPA PELAS FRESTAS (coral)", "s10.espalham": "os jatos se espalham pelo chão e pela pia", "s10.fim": "a câmera termina a órbita do outro lado da fresta",
  "s11.entra": "o Palito no banheiro entra em quadro (mola 0,8)", "s11.t10": "T10 começa: a câmera acompanha o Palito", "s11.pega": "o Palito pega o copo com a escova", "s11.texto": "texto ESCOVA LONGE (menta) e ele guarda no armarinho", "s11.linha": "a linha pontilhada menta mostra a distância da privada", "s11.anda": "o Palito vai até a janela", "s11.abre": "ele abre a janela e o texto troca para JANELA ABERTA (menta)", "s11.setas": "as setas de ar menta carregam as gotinhas para fora",
  "s12.entra": "o Palito com a escova na boca entra em quadro (mola 0,8)", "s12.t11": "T11 começa: a câmera avança até o rosto", "s12.mao": "a mão dele para no botão da descarga", "s12.texto": "texto LEMBRA: (menta)", "s12.aperta": "ele aperta o botão com a tampa aberta e o redemoinho começa", "s12.nuvem": "a nuvem começa a subir e ele arregala os olhos", "s12.gancho": "o texto-gancho surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[descarga] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[descarga] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.map((b): Evento => ({ t: b.t, tipo: b.id === "s10.punch" ? "zoom-punch" : /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["DESCARGA COM", "A TAMPA ABERTA?"];
/** closes de rosto (S01, S12 fim): legenda em y 1500–1600 (centro 1550); Palito inteiro (S11, S12 começo): y 1380–1490
 *  (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const Q_LEG_CLOSE = 1522; // começo do push-in T11: a legenda desce para a zona dos closes antes dos pés passarem de 1380
/** a legenda da S12 desliza de 1435 para 1550 em 14 quadros (cubic-bezier(0.16,1,0.3,1)), nunca pula */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1) return 1550;
  if (p === 11) return 1435;
  if (p === 12) return 1435 + 115 * bezBat(Math.min(1, Math.max(0, (f - Q_LEG_CLOSE) / 14)));
  return 1250;
};

// ---------- trilha: marcos da música (scripts/som_descarga.py) ----------
export const PAYOFF = TS(10); // 19,60 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(3), a1: TS(7), abafa: 19.0, payoff: PAYOFF, e: TS(11), loop: 26.6 };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38, 0.36, 0.42, 0.34];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.6, -29.1, -29.5];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : i % 3 === 2 ? 0.06 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
/** clique: recorte de 0,1–0,15 s, bem baixo, 1 quadro depois do impacto */
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.12, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30.5, ini?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.6, ini });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -32.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const agua = (t: number, som: string, nota: string, dur = 0.2, pk = -30.5, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  agua(b.s01.giro, "filling-sink", "S01: o redemoinho acelerando (filling-sink, recorte de 0,4 s, baixo)", 0.4, -31.0, 0.6, 1.0), sopro(b.s01.peito, "whoosh-windy", "S01: a nuvem subindo (whoosh-windy, recorte de 0,35 s, baixo)", 0.35, -33.0, 0.25, 1.02),
  clique(b.s01.para, "S01: a escova parando (camera-click, recorte de 0,12 s, bem baixo)", -32.4, 0.004, 0.12, 1.0), brilho(b.s01.cintila, "S01: as gotinhas cintilando (shimmer-touch, muito baixo)", -34.5, 1.04, 0.02),
  // S02 — o jato-foguete (T1)
  brilho(b.s02.entra, "S02: o macro da bacia entra (baixo)", -32.5, 0.97, 0.06), sopro(b.s02.t1, "whoosh-air", "S02: início de T1 (whoosh-air baixo e curto)", 0.36, -33.2, 0.05), agua(b.s02.saltam, "water-splash", "S02: as gotinhas saltando (water-splash, recorte de 0,3 s, baixo)", 0.3, -31.2, 0.05, 1.04),
  vidro(b.s02.texto, "S02: texto SOBEM (glass-hit baixo)", -30.5, 0.05), { t: b.s02.foguete + F1, som: "rumble-rocket", pk: -31.5, dur: 0.3, ini: 0.0, pb: 2500, nota: "S02: o foguetinho subindo (rumble-rocket, só os primeiros 0,3 s, bem baixo, passa-baixa 2500 Hz)" },
  vidro(b.s02.texto2, "S02: troca para COMO UM FOGUETE (glass-hit, outro recorte)", -31.2, 0.35),
  // S03 — o teste com laser (T2)
  brilho(b.s03.entra, "S03: o laboratório entra (baixo)", -32.4, 1.03, 0.1), sopro(b.s03.t2, "whoosh-transition", "S03: início de T2 (whoosh-transition baixo e curto)", 0.38, -33.0), brilho(b.s03.laser + F1, "S03: o laser acendendo (shimmer-touch, outro recorte)", -32.8, 1.1, 0.18),
  vidro(b.s03.texto, "S03: texto TESTE COM LASER (glass-hit baixo)", -30.5, 0.2), agua(b.s03.descarga, "filling-sink", "S03: a descarga disparando (filling-sink, recorte de 0,35 s, baixo)", 0.35, -31.0, 1.4, 0.96),
  // S04 — 1,5 m em 8 s (T3)
  brilho(b.s04.entra, "S04: a régua entra (baixo)", -32.6, 0.95, 0.06), sopro(b.s04.t3, "whoosh-arrow", "S04: início de T3 (whoosh-arrow baixo e curto)", 0.34, -33.2, 0.1), clique(b.s04.marcas, "S04: as marcas acendendo (camera-click, recorte de 0,12 s, bem baixo)", -32.2, 0.01, 0.12, 0.92),
  vidro(b.s04.texto, "S04: texto 1,5 M (glass-hit baixo)", -30.5, 0.62), clique(b.s04.ponteiro, "S04: o ponteiro (camera-click, recorte de 0,1 s, outro início)", -32.6, 0.03, 0.1, 1.1), vidro(b.s04.texto2, "S04: troca para EM 8 SEGUNDOS (glass-hit, outro recorte)", -31.0, 0.12),
  // S05 — as maiores caem (T4)
  brilho(b.s05.entra, "S05: o banheiro entra (baixo)", -32.2, 1.02, 0.12), sopro(b.s05.t4, "whoosh-swoosh", "S05: início de T4 (whoosh-swoosh baixo e curto)", 0.36, -33.4, 0.06), agua(b.s05.caem, "water-drop-cave", "S05: as gotas caindo (water-drop-cave, recorte de 0,2 s, baixo)", 0.2, -31.0, 0.0, 1.0),
  agua(b.s05.pingos, "bathroom-drip", "S05: os pingos no assento e no chão (bathroom-drip, recorte de 0,2 s, baixo)", 0.2, -31.4, 0.1, 1.06), vidro(b.s05.texto, "S05: texto CAEM AO REDOR (glass-hit baixo)", -30.5, 0.28), agua(b.s05.copo, "water-drop-cave", "S05: o pingo no copo (water-drop-cave, recorte de 0,2 s, bem baixo, outro início)", 0.2, -32.4, 0.03, 1.12),
  // S06 — as menores boiam (T5)
  brilho(b.s06.feixe, "S06: o feixe entrando (shimmer-touch baixo)", -32.3, 0.98, 0.15), sopro(b.s06.t5, "whoosh-windy", "S06: início de T5 (whoosh-windy, recorte de 0,3 s, baixo)", 0.3, -33.5, 0.4, 0.94), vidro(b.s06.texto, "S06: texto BOIANDO NO AR (glass-hit baixo)", -30.5, 0.28),
  clique(b.s06.relogio, "S06: o ponteiro girando (camera-click, recorte de 0,12 s, bem baixo)", -32.0, 0.011, 0.12, 0.9), vidro(b.s06.texto2, "S06: troca para POR MINUTOS (glass-hit, outro recorte)", -31.2, 0.55), brilho(b.s06.meio, "S06: as gotinhas passando pela câmera (shimmer-touch, muito baixo, outro recorte)", -34.2, 1.08, 0.24),
  // S07 — dez escovas (T6)
  brilho(b.s07.entra, "S07: a prateleira entra (baixo)", -32.2, 1.06, 0.1), sopro(b.s07.t6, "whoosh-arrow", "S07: início de T6 (whoosh-arrow baixo e curto)", 0.32, -33.4, 0.18), vidro(b.s07.primeiras, "S07: as primeiras escovas acendendo (glass-hit baixo)", -30.8, 0.7),
  clique(b.s07.texto, "S07: texto 6 EM CADA 10 (camera-click, recorte de 0,12 s, bem baixo)", -31.8, 0.004, 0.12, 1.06), vidro(b.s07.sexta, "S07: a sexta escova (glass-hit, outro recorte)", -31.0, 0.42),
  // S08 — bactéria nas cerdas (T7)
  brilho(b.s08.entra, "S08: o macro das cerdas entra (baixo)", -32, 0.98, 0.2), sopro(b.s08.t7, "whoosh-tunnel", "S08: início de T7 (whoosh-tunnel, só os primeiros 0,8 s, baixo)", 0.8, -33.0, 0.0), agua(b.s08.bact, "liquid-bubble", "S08: as bactérias aparecendo (liquid-bubble, recorte de 0,2 s, baixo)", 0.2, -31.4, 0.02, 1.16),
  vidro(b.s08.texto, "S08: texto BACTÉRIA (glass-hit baixo)", -30.5, 0.9), sopro(b.s08.lupa, "whoosh-swoosh", "S08: a lupa passando (whoosh-swoosh, recorte curto e baixo)", 0.3, -33.2, 0.08, 1.06), vidro(b.s08.texto2, "S08: troca para DE COCÔ (glass-hit, outro recorte)", -31.3, 0.5),
  // S09 — a tampa fecha (T8)
  brilho(b.s09.entra, "S09: a privada entra (baixo)", -32.5, 0.99, 0.22), sopro(b.s09.t8, "whoosh-air", "S09: início de T8 (whoosh-air baixo e curto)", 0.34, -33.2, 0.14), { t: b.s09.fecha + F1, som: "impact-movie", pk: -30.5, dur: 0.2, ini: 0.0, pb: 1800, forte: true, nota: "S09: a tampa fechando (impact-movie, só os primeiros 0,2 s, bem baixo, passa-baixa 1800 Hz)" },
  vidro(b.s09.texto, "S09: texto FECHAR A TAMPA (glass-hit baixo)", -30.5, 0.8),
  // S10 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da música e os jatos escapando (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  sopro(b.s10.t9 + F1, "whoosh-fast", "S10: os jatos escapando (whoosh-fast, recorte curto e baixo)", 0.3, -33.4, 0.12, 1.04), vidro(b.s10.texto, "S10: texto NÃO SEGURA TUDO (glass-hit baixo)", -30.5, 0.12),
  agua(b.s10.setas, "water-splash", "S10: as setas acendendo (water-splash, recorte de 0,25 s, baixo)", 0.25, -31.4, 0.4, 0.92), vidro(b.s10.texto2, "S10: troca para ESCAPA PELAS FRESTAS (glass-hit, outro recorte)", -31.2, 0.3), agua(b.s10.espalham, "water-drop-cave", "S10: os jatos no chão (water-drop-cave, recorte de 0,2 s, bem baixo)", 0.2, -32.2, 0.06, 0.9),
  // S11 — escova longe e janela aberta (T10)
  brilho(b.s11.entra, "S11: o Palito no banheiro entra (baixo)", -32.5, 0.99, 0.24), sopro(b.s11.t10, "whoosh-air", "S11: início de T10 (whoosh-air baixo e curto)", 0.36, -33.5, 0.2), vidro(b.s11.pega, "S11: o copo (glass-hit muito baixo)", -33.0, 0.7),
  agua(b.s11.texto, "shower-door-slide", "S11: o armarinho fechando (shower-door-slide, recorte de 0,3 s, baixo)", 0.3, -31.6, 0.1, 1.08), clique(b.s11.linha, "S11: a linha pontilhada (camera-click, recorte de 0,12 s, bem baixo)", -32.4, 0.006, 0.12, 1.04),
  agua(b.s11.abre, "shower-door-slide", "S11: a janela abrindo (shower-door-slide, recorte de 0,4 s, baixo, outro início)", 0.4, -31.2, 0.5, 0.92), sopro(b.s11.setas, "whoosh-windy", "S11: as setas de ar (whoosh-windy, recorte de 0,3 s, baixo)", 0.3, -33.4, 0.6, 1.06),
  // S12 — da próxima vez que apertar, lembra: (T11, loop)
  brilho(b.s12.entra, "S12: o Palito com a escova entra (baixo)", -32.5, 1.01, 0.18), sopro(b.s12.t11, "whoosh-transition", "S12: início de T11 (whoosh-transition baixo e curto)", 0.36, -33.5, 0.12), clique(b.s12.mao, "S12: a mão no botão (camera-click, recorte de 0,12 s, bem baixo)", -32.0, 0.015, 0.12, 0.86),
  vidro(b.s12.texto, "S12: texto LEMBRA: (glass-hit baixo)", -30.5, 0.68), agua(b.s12.aperta, "filling-sink", "S12: a descarga começando (filling-sink, recorte de 0,35 s, baixo, outro início)", 0.35, -31.0, 1.0, 1.02),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[descarga] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drop|drip|splash|sink|slide|riser/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[descarga] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[descarga] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[descarga] shimmer-whoosh só em 19,60 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[descarga] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[descarga] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[descarga] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[descarga] cliques com início/velocidade repetidos");
  SFX.filter((s) => s.agua).forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.4 + 1e-9) throw new Error(`[descarga] recorte de água fora de 0,2–0,4 s: ${s.nota}`); });
}
