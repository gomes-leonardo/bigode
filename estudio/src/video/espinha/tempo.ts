// Tempos do Short "espinha" ("Por que você nunca deveria estourar uma espinha?"), a 60 fps: 13 planos, 12 cortes duros
// nos quadros pedidos, 11 transições de câmera 3D contínuas (T1–T11, sem corte) e as batidas DENTRO dos planos, com os
// tempos do pedido (que saem do public/espinha/voice.json). SEM CTA. O último quadro (1559) É o quadro 0 (versão YouTube).
import vozJson from "../../../public/espinha/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 60;
export const DURACAO = 1560; // 26,000 s (1560 = 2³·3·5·13; períodos dos efeitos: 12, 13, 15, 20, 24, 26, 30, 39, 40, 52, 60, 65, 78)
const TEXTOS = [
  "Essa espinha tem um atalho pro seu cérebro.",
  "Quando você aperta, o pus não sai todo.",
  "Uma parte vai mais fundo na pele, com bactérias.",
  "Entre o nariz e os cantos da boca, fica o triângulo do perigo.",
  "As veias dali levam o sangue direto pra perto do cérebro.",
  "Se a infecção pegar carona, pode formar um coágulo lá.",
  "Antes dos antibióticos, quase ninguém sobrevivia a isso.",
  "Hoje isso é raro. Já a cicatriz de espremer é comum.",
  "Então, antes de apertar, lembra:",
];
export const VOZ = (vozJson as unknown as Omit<Voz[number], "texto">[]).map((l, i) => ({ ...l, texto: TEXTOS[i] })) as Voz;
export const voz = criarVoz(VOZ);
/** a legenda usa a mesma voz; a 1ª palavra (0,008 s) acende JÁ no quadro 0 */
export const VOZ_LEGENDA: Voz = VOZ.map((l, i) => ({ ...l, t0: i ? l.t0 : 0, palavras: l.palavras.map((p, j) => (i === 0 && j === 0 ? { ...p, t0: 0 } : p)) }));
if (VOZ.reduce((s, l) => s + l.palavras.length, 0) !== 83) throw new Error("[espinha] a fala tem 83 palavras");

// ---------- os 12 cortes duros (quadro do primeiro frame do plano novo) ----------
export const CORTES = [132, 270, 441, 549, 645, 741, 837, 933, 1029, 1212, 1311, 1428];
export const NP = CORTES.length + 1; // 13 planos
const INI = [0, ...CORTES, DURACAO];
export const planoEm = (f: number) => { let n = 1; CORTES.forEach((c, i) => { if (f >= c) n = i + 2; }); return n; };
export const TS = (n: number) => INI[n - 1] / FPS;
export const QI = (n: number) => INI[n - 1];
CORTES.forEach((c, i) => { if (i && c - CORTES[i - 1] < 96) throw new Error(`[espinha] cortes ${CORTES[i - 1]} e ${c} a menos de 1,6 s`); });
if (CORTES.length !== 12) throw new Error("[espinha] são 12 cortes");

// ---------- transições de câmera 3D (quadros; movimento contínuo no mesmo cenário, sem corte) ----------
// Giro máximo da curva (0.45,0,0.15,1) = 3,14 × a velocidade média: para ficar ≤ 90 °/s, T1 = 50° + 15° de elevação (60 pedidos), T4 = 35°
// (40 pedidos) e T8 = 37° (50 pedidos).
export const ANG = { T1: 50, T4: 35, T8: 37 } as const;
export const TRANS = {
  T1: { a: 150, b: 264, plano: 2, nome: `órbita de ${ANG.T1}° (+15° de elevação) em volta do bloco de pele (60° pedidos, reduzidos para o giro ficar ≤ 90 °/s com a curva pedida), de lado para três-quartos de cima, enquanto os dedos apertam` },
  T2: { a: 288, b: 432, plano: 3, nome: "guindaste descendo junto com o creme, da boca do poro até a camada funda da pele" },
  T3: { a: 456, b: 543, plano: 4, nome: "recuo contínuo do macro da pele (a bochecha) até o rosto inteiro do Palito" },
  T4: { a: 564, b: 639, plano: 5, nome: `órbita de ${ANG.T4}° em volta da cabeça de vidro com o triângulo coral (40° pedidos, reduzidos para ≤ 90 °/s), de frente para três-quartos` },
  T5: { a: 660, b: 735, plano: 6, nome: "travelling subindo junto com o sangue, do canto da boca até trás do olho" },
  T6: { a: 753, b: 831, plano: 7, nome: "push-in lento por trás do olho até a almofada de veias colada no cérebro" },
  T7: { a: 849, b: 927, plano: 8, nome: "travelling acompanhando o glóbulo com as bactérias pelo túnel da veia" },
  T8: { a: 945, b: 1023, plano: 9, nome: `órbita de ${ANG.T8}° em volta do coágulo se formando (50° pedidos, reduzidos para ≤ 90 °/s)` },
  T9: { a: 1044, b: 1203, plano: 10, nome: "dolly lento ao longo da fileira de camas da enfermaria antiga" },
  T10: { a: 1323, b: 1422, plano: 12, nome: "recuo da bochecha com a cicatriz até o Palito inteiro diante do espelho" },
  T11: { a: 1440, b: 1559, plano: 13, nome: "push-in do espelho até o close do Palito apertando a espinha (chega no quadro 1559, o último, = enquadramento do quadro 0)" },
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
  s01: { acao: 0.0, aperta: 0.4, linha: 0.8, pulsa: 1.2, olho: 1.6, brilho: 2.0 },
  s02: { entra: 2.25, t1: 2.5, dedos: 2.65, texto: 3.05, creme: 3.45, setas: 3.85, texto2: 4.2 },
  s03: { entra: 4.55, t2: 4.8, rompe: 5.1, escorre: 5.5, texto: 5.9, bact: 6.3, anel: 6.7, texto2: 7.05 },
  s04: { entra: 7.4, t3: 7.6, p1: 7.95, p2: 8.35, p3: 8.75 },
  s05: { vidro: 9.2, t4: 9.4, tri: 9.6, texto: 10.0, pulsa: 10.4 },
  s06: { veias: 10.8, t5: 11.0, texto: 11.25, globulos: 11.65, setas: 12.05 },
  s07: { entra: 12.4, t6: 12.55, texto: 12.85, enche: 13.25, anel: 13.65 },
  s08: { entra: 14.0, t7: 14.15, grudam: 14.45, texto: 14.8, placa: 15.2 },
  s09: { entra: 15.6, t8: 15.75, fios: 16.05, texto: 16.4, alerta: 16.8 },
  s10: { entra: 17.2, t9: 17.4, texto: 17.75, frascos: 18.15, luz1: 18.55, texto2: 18.95, luz3: 19.35, ultima: 19.75 },
  s11: { punch: 20.2, abre: 20.6, texto: 21.0, desfaz: 21.4 },
  s12: { entra: 21.9, t10: 22.05, texto: 22.35, dedo: 22.75, texto2: 23.15, suspira: 23.55 },
  s13: { entra: 23.85, t11: 24.0, dedos: 24.4, texto: 24.8, encosta: 25.2, texto2: 25.55, gancho: 25.85 },
} as const;
const NOMES: Record<string, string> = {
  "s01.acao": "quadro 0 já em ação: os dedos apertando a espinha, olhos vesgos, texto-gancho cheio", "s01.aperta": "os dedos apertam mais e a espinha estufa", "s01.linha": "a linha de luz coral corre da espinha até o cérebro de vidro", "s01.pulsa": "o cérebro de vidro pulsa em coral", "s01.olho": "o Palito arregala um olho, ainda apertando", "s01.brilho": "a ponta creme da espinha brilha mais forte",
  "s02.entra": "o bloco de pele entra (mola 0,8), já cortado", "s02.t1": "T1 começa: órbita em volta do bloco", "s02.dedos": "os dois dedos entram dos lados e apertam", "s02.texto": "texto VOCÊ APERTA (coral)", "s02.creme": "um pouco de creme sai pela ponta da espinha", "s02.setas": "as setas de pressão de vidro aparecem dos dois lados", "s02.texto2": "texto NÃO SAI TUDO e o saco ainda está cheio",
  "s03.entra": "o macro do saco cheio entra (mola 0,8)", "s03.t2": "T2 começa: a câmera desce junto", "s03.rompe": "o fundo do saco se rompe com uma fissura de borda suave", "s03.escorre": "o creme escorre para a camada funda", "s03.texto": "texto MAIS FUNDO (coral)", "s03.bact": "as bactérias verdes descem junto com o creme", "s03.anel": "o brilho coral da inflamação se espalha em anel", "s03.texto2": "texto COM BACTÉRIAS e as setas manteiga apontam para baixo",
  "s04.entra": "o rosto do Palito entra (mola 0,8) no fim do recuo", "s04.t3": "T3 começa: recuo da pele até o rosto", "s04.p1": "o ponto manteiga acende no alto do nariz e o texto ENTRE O NARIZ E A BOCA entra", "s04.p2": "o ponto acende no canto esquerdo da boca", "s04.p3": "o ponto acende no canto direito da boca e os olhos do Palito seguem",
  "s05.vidro": "o desenho vira cabeça de vidro por dentro da silhueta, sem borda dura", "s05.t4": "T4 começa: órbita em volta da cabeça", "s05.tri": "as linhas ligam os três pontos e o triângulo coral se fecha", "s05.texto": "texto TRIÂNGULO DO PERIGO (coral)", "s05.pulsa": "o triângulo pulsa e a espinha dentro dele brilha",
  "s06.veias": "as veias azuis acendem em sequência a partir do canto da boca", "s06.t5": "T5 começa: a câmera sobe junto com o fluxo", "s06.texto": "texto AS VEIAS DALI (manteiga)", "s06.globulos": "os glóbulos de sangue correm em fila para cima", "s06.setas": "as setas manteiga apontam para trás do olho",
  "s07.entra": "a almofada de veias atrás do olho entra (mola 0,8)", "s07.t6": "T6 começa: push-in por trás do olho", "s07.texto": "texto PERTO DO CÉREBRO (coral)", "s07.enche": "os glóbulos chegam e enchem a almofada", "s07.anel": "o anel coral se abre mostrando que o cérebro está colado",
  "s08.entra": "o túnel da veia entra (mola 0,8)", "s08.t7": "T7 começa: a câmera acompanha o glóbulo", "s08.grudam": "as bactérias verdes grudam no glóbulo", "s08.texto": "texto PEGA CARONA (coral)", "s08.placa": "a placa de vidro com a seta para cima passa pela câmera",
  "s09.entra": "a almofada entra (mola 0,8), os glóbulos chegando", "s09.t8": "T8 começa: órbita em volta do coágulo", "s09.fios": "os fios coral se tecem e os glóbulos grudam", "s09.texto": "texto COÁGULO (coral) e o fluxo para", "s09.alerta": "o triângulo de alerta coral acende e as veias atrás escurecem",
  "s10.entra": "a enfermaria sépia entra (mola 0,8)", "s10.t9": "T9 começa: dolly ao longo da fileira", "s10.texto": "texto ANTES DOS ANTIBIÓTICOS (manteiga)", "s10.frascos": "a câmera passa pela estante de frascos vazios", "s10.luz1": "a primeira luminária apaga em rampa", "s10.texto2": "texto QUASE NINGUÉM SOBREVIVIA e mais duas luminárias apagam", "s10.luz3": "mais luminárias apagam em intervalos diferentes", "s10.ultima": "só uma luminária fica acesa no fim da fila",
  "s11.punch": "ZOOM-PUNCH único 1,10 → 1,00 em 12 quadros", "s11.abre": "a cápsula abre e solta a onda menta", "s11.texto": "texto HOJE É RARO (menta) e as bactérias encolhem", "s11.desfaz": "o coágulo se desfaz e o fluxo de glóbulos volta a correr",
  "s12.entra": "o close da bochecha entra (mola 0,8)", "s12.t10": "T10 começa: recuo até o Palito no espelho", "s12.texto": "texto CICATRIZ (coral)", "s12.dedo": "o Palito passa o dedo na cicatriz e faz cara de chateado", "s12.texto2": "texto É COMUM e o reflexo mostra a mesma marca", "s12.suspira": "o Palito suspira e chega mais perto do espelho",
  "s13.entra": "o Palito com a espinha nova entra (mola 0,8)", "s13.t11": "T11 começa: a câmera avança até o rosto", "s13.dedos": "os dois dedos sobem e param no ar", "s13.texto": "texto ANTES DE APERTAR (menta)", "s13.encosta": "os dedos encostam na espinha e a linha coral começa a acender", "s13.texto2": "texto LEMBRA: (menta) e o cérebro de vidro aparece no alto", "s13.gancho": "o texto-gancho surge cheio: estado do quadro 0",
};
export type Batida = { t: number; plano: number; id: string; nome: string };
export const BATIDAS: Batida[] = Object.entries(B).flatMap(([s, o]) => Object.entries(o).map(([k, t]) => ({ t: t as number, plano: Number(s.slice(1)), id: `${s}.${k}`, nome: NOMES[`${s}.${k}`] }))).sort((a, b) => a.t - b.t);
BATIDAS.forEach((b) => { if (!b.nome) throw new Error(`[espinha] batida ${b.id} sem nome`); if (b.t < TS(b.plano) - 1e-6 || b.t >= TS(b.plano + 1)) throw new Error(`[espinha] batida ${b.id} (${b.t.toFixed(3)} s) fora do plano S${b.plano}`); });
export const EVENTOS: Evento[] = [...CORTES.map((c, i): Evento => ({ t: c / FPS, tipo: "corte", nome: `S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")}` })), ...BATIDAS.filter((b) => b.id !== "s11.punch").map((b): Evento => ({ t: b.t, tipo: /texto/.test(b.nome) ? "numero" : /entra|surge/.test(b.nome) ? "entra" : "estado", nome: b.id }))].sort((a, b) => a.t - b.t);

// ---------- o gancho e a legenda ----------
export const GANCHO: [string, string] = ["ESPINHA COM ATALHO", "PRO CÉREBRO?"];
/** closes de rosto (S01, S04, S12 começo, S13 fim): legenda em y 1500–1600 (centro 1550); Palito inteiro (S12 fim,
 *  S13 começo): y 1380–1490 (centro 1435); planos sem o Palito: y 1150–1350 (centro 1250) */
export const yLegenda = (f: number) => {
  const p = planoEm(f);
  if (p === 1 || p === 4) return 1550;
  if (p === 12) return f < 1360 ? 1550 : 1435;
  if (p === 13) return f < 1500 ? 1435 : 1550;
  return 1250;
};

// ---------- trilha: marcos da música (scripts/som_espinha.py) ----------
export const PAYOFF = TS(11); // 20,20 s: tudo volta junto (shimmer-whoosh, o SFX mais alto)
export const TRILHA = { d1: TS(2), a1: TS(6), d2: TS(10), abafa: 19.6, payoff: PAYOFF, d3: TS(12), e: TS(13), loop: 25.4 };

// ---------- SFX: só gravados (estudio/sfx, nunca ambience-*), um por ação ----------
export type Sfx = { t: number; som: string; pk: number; nota: string; dur?: number; ini?: number; pb?: number; vel?: number; forte?: boolean; agua?: boolean };
const F1 = 1 / FPS;
const WHOOSH = ["whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy", "whoosh-air", "whoosh-transition", "whoosh-arrow", "whoosh-swoosh", "whoosh-fast", "whoosh-windy"];
const DURW = [0.42, 0.4, 0.38, 0.44, 0.34, 0.36, 0.4, 0.38, 0.36, 0.42, 0.34, 0.38];
const PKW = [-28.8, -29.2, -28.6, -29.0, -29.4, -28.7, -28.9, -29.3, -28.6, -29.1, -29.5, -28.9];
const WCORTE: Sfx[] = CORTES.map((c, i) => ({ t: (c - 6) / FPS, som: WHOOSH[i], pk: PKW[i], dur: DURW[i], ini: i % 3 === 1 ? 0.03 : i % 3 === 2 ? 0.06 : undefined, nota: `corte S${String(i + 1).padStart(2, "0")}→S${String(i + 2).padStart(2, "0")} (começa 6 quadros antes, ${DURW[i]} s)` }));
const RE = (pk: number) => Math.min(-22, pk + 8.5);
/** clique: recorte de 0,1–0,15 s, bem baixo, 1 quadro depois do impacto */
const clique = (t: number, nota: string, pk = -31, ini?: number, dur = 0.12, vel?: number): Sfx => ({ t: t + F1, som: "camera-click", pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const vidro = (t: number, nota: string, pk = -30.5, ini?: number): Sfx => ({ t: t + F1, som: "glass-hit", pk: RE(pk), nota, dur: 0.6, ini });
const brilho = (t: number, nota: string, pk = -32, vel = 1, ini?: number): Sfx => ({ t, som: "shimmer-touch", pk: RE(pk), nota, dur: 0.6, vel, ini });
const sopro = (t: number, som: string, nota: string, dur = 0.4, pk = -32.5, ini?: number, vel?: number): Sfx => ({ t, som, pk: Math.min(-28.5, pk + 2), nota, dur, ini, vel });
const coracao = (t: number, som: string, nota: string, pk: number, ini: number, dur: number): Sfx => ({ t: t + F1, som, pk: pk + 7.5, ini, dur, pb: 500, forte: true, nota: `${nota} (abafado, passa-baixa 500 Hz, recorte de ${dur.toFixed(2)} s a partir de ${ini.toFixed(3)} s)` });
const agua = (t: number, som: string, nota: string, dur = 0.2, pk = -30.5, ini?: number, vel?: number): Sfx => ({ t: t + F1, som, pk: Math.min(-28.2, pk + 1.5), dur, nota, ini, vel, agua: true });
const b = B;
export const SFX: Sfx[] = [
  ...WCORTE,
  // S01 — quadro 0: faixa A já tocando
  agua(b.s01.aperta, "liquid-bubble", "S01: os dedos apertando (liquid-bubble, recorte de 0,2 s, baixo)", 0.2, -31.5, 0.02, 0.96), sopro(b.s01.linha, "whoosh-arrow", "S01: a linha correndo até o cérebro (whoosh-arrow, recorte de 0,3 s, baixo)", 0.3, -32.8, 0.05, 1.04), coracao(b.s01.pulsa, "heartbeat-single", "S01: o cérebro pulsando (muito baixo)", -34.0, 0.02, 0.45),
  // S02 — o aperto (T1)
  brilho(b.s02.entra, "S02: o bloco entra (baixo)", -32, 0.97, 0.03), sopro(b.s02.t1, "whoosh-air", "S02: início de T1 (whoosh-air baixo e curto)", 0.36, -33, 0.05), agua(b.s02.dedos, "liquid-bubble", "S02: o aperto (liquid-bubble, recorte de 0,2 s, baixo)", 0.2, -31.0, 0.12, 1.05),
  vidro(b.s02.texto, "S02: texto VOCÊ APERTA (baixo)", -30.5, 0.05), agua(b.s02.creme, "water-bubble", "S02: o creme saindo (water-bubble, recorte de 0,2 s, baixo)", 0.2, -31.2, 0.0, 0.94), vidro(b.s02.texto2, "S02: troca para NÃO SAI TUDO (glass-hit, outro recorte)", -31.2, 0.35),
  // S03 — mais fundo, com bactérias (T2)
  brilho(b.s03.entra, "S03: o macro entra (baixo)", -32.4, 1.03, 0.08), sopro(b.s03.t2, "whoosh-transition", "S03: início de T2 (whoosh-transition baixo e curto)", 0.38, -33), { t: b.s03.rompe + F1, som: "glass-break", pk: -26.0, dur: 0.2, pb: 2500, nota: "S03: o fundo do saco rompendo (glass-break, só os primeiros 0,2 s, baixo, passa-baixa 2500 Hz)" },
  agua(b.s03.escorre, "liquid-bubble", "S03: o creme escorrendo (liquid-bubble, recorte de 0,25 s, baixo)", 0.25, -31.4, 0.3, 0.9), vidro(b.s03.texto, "S03: texto MAIS FUNDO (baixo)", -30.5, 0.2), agua(b.s03.bact, "water-bubble", "S03: as bactérias descendo (water-bubble, recorte de 0,2 s, baixo)", 0.2, -31.6, 0.06, 1.1),
  coracao(b.s03.anel, "heartbeat-single", "S03: o anel de inflamação (baixo)", -32.6, 0.04, 0.42), vidro(b.s03.texto2, "S03: troca para COM BACTÉRIAS (glass-hit, outro recorte)", -31.3, 0.5),
  // S04 — o rosto: nariz e cantos da boca (T3)
  brilho(b.s04.entra, "S04: o rosto entra (baixo)", -32.5, 0.95, 0.06), sopro(b.s04.t3, "whoosh-air", "S04: início de T3 (whoosh-air baixo e curto)", 0.34, -33.2, 0.1), vidro(b.s04.p1, "S04: o primeiro ponto (glass-hit baixo)", -30.8, 0.62),
  clique(b.s04.p2, "S04: o segundo ponto (camera-click, recorte de 0,15 s, bem baixo)", -31.8, 0.004, 0.15, 1.08), vidro(b.s04.p3, "S04: o terceiro ponto (glass-hit, outro recorte)", -31.0, 0.12),
  // S05 — o triângulo do perigo (T4)
  brilho(b.s05.vidro, "S05: a cabeça virando vidro (baixo)", -32.2, 1.02, 0.12), sopro(b.s05.t4, "whoosh-transition", "S05: início de T4 (whoosh-transition baixo e curto)", 0.36, -33.4, 0.06), vidro(b.s05.tri, "S05: o triângulo fechando (glass-hit baixo)", -30.5, 0.9),
  coracao(b.s05.texto, "impact-heartbeat", "S05: texto TRIÂNGULO DO PERIGO (impact-heartbeat, só os primeiros 0,2 s)", -31.5, 0.0, 0.2), coracao(b.s05.pulsa, "heartbeat-single", "S05: o pulso do triângulo (baixo)", -32.8, 0.06, 0.42),
  // S06 — as veias acendem e o sangue sobe (T5)
  brilho(b.s06.veias, "S06: as veias acendendo (baixo)", -32.3, 0.98, 0.15), sopro(b.s06.t5, "whoosh-arrow", "S06: início de T5 (whoosh-arrow baixo e curto)", 0.34, -33.5, 0.14), vidro(b.s06.texto, "S06: texto AS VEIAS DALI (baixo)", -30.5, 0.28),
  agua(b.s06.globulos, "water-bubble", "S06: os glóbulos correndo (water-bubble, recorte de 0,2 s, baixo)", 0.2, -31.8, 0.1, 0.92), clique(b.s06.setas, "S06: as setas (camera-click, recorte de 0,12 s, bem baixo)", -32.0, 0.011, 0.12, 0.9),
  // S07 — atrás do olho, colado no cérebro (T6)
  brilho(b.s07.entra, "S07: a almofada entra (baixo)", -32.2, 1.06, 0.1), sopro(b.s07.t6, "whoosh-air", "S07: início de T6 (whoosh-air baixo e curto)", 0.32, -33.4, 0.18), vidro(b.s07.texto, "S07: texto PERTO DO CÉREBRO (baixo)", -30.5, 0.28),
  agua(b.s07.enche, "liquid-bubble", "S07: a almofada enchendo (liquid-bubble, recorte de 0,2 s, baixo)", 0.2, -31.6, 0.5, 1.08), coracao(b.s07.anel, "heartbeat-single", "S07: o anel coral (baixo)", -32.4, 0.1, 0.4),
  // S08 — pega carona (T7)
  brilho(b.s08.entra, "S08: o túnel entra (baixo)", -32, 0.98, 0.2), sopro(b.s08.t7, "whoosh-tunnel", "S08: início de T7 (whoosh-tunnel, só os primeiros 0,8 s, baixo)", 0.8, -33.0, 0.0), agua(b.s08.grudam, "water-bubble", "S08: as bactérias grudando (water-bubble, recorte de 0,2 s, baixo)", 0.2, -31.4, 0.02, 1.16),
  vidro(b.s08.texto, "S08: texto PEGA CARONA (baixo)", -30.5, 0.42), sopro(b.s08.placa, "whoosh-swoosh", "S08: a placa passando (whoosh-swoosh, recorte curto e baixo)", 0.3, -33.2, 0.08, 1.06),
  // S09 — o coágulo (T8)
  brilho(b.s09.entra, "S09: a almofada entra (baixo)", -32.5, 0.99, 0.22), sopro(b.s09.t8, "whoosh-transition", "S09: início de T8 (whoosh-transition baixo e curto)", 0.34, -33.2, 0.04), agua(b.s09.fios, "liquid-bubble", "S09: os glóbulos grudando (liquid-bubble, recorte de 0,2 s, baixo)", 0.2, -31.8, 0.7, 0.94),
  coracao(b.s09.texto, "impact-heartbeat", "S09: texto COÁGULO e o fluxo parando (impact-heartbeat, só os primeiros 0,25 s)", -30.2, 0.0, 0.25), coracao(b.s09.alerta, "heartbeat-single", "S09: o triângulo de alerta (baixo)", -32.0, 0.03, 0.42),
  // S10 — a enfermaria antiga (T9)
  brilho(b.s10.entra, "S10: a enfermaria entra (baixo)", -32.3, 1.04, 0.05), sopro(b.s10.t9, "whoosh-air", "S10: início de T9 (whoosh-air baixo e curto)", 0.4, -33.6, 0.2), vidro(b.s10.texto, "S10: texto ANTES DOS ANTIBIÓTICOS (baixo)", -30.5, 0.3),
  vidro(b.s10.frascos, "S10: um frasco balançando (glass-hit muito baixo, outro recorte)", -33.0, 0.7), clique(b.s10.luz1, "S10: a primeira luminária (camera-click, recorte de 0,12 s, bem baixo)", -32.2, 0.02, 0.12, 0.95),
  vidro(b.s10.texto2, "S10: troca para QUASE NINGUÉM SOBREVIVIA (glass-hit, outro recorte)", -31.2, 0.55), clique(b.s10.luz3, "S10: mais luminárias (camera-click, recorte de 0,1 s, outro início)", -32.6, 0.03, 0.1, 1.12),
  // S11 — PAYOFF: tudo volta junto (o SFX mais alto do vídeo, ≤ −18 dBFS)
  { t: PAYOFF, som: "shimmer-whoosh", pk: -19.5, nota: "PAYOFF: o retorno da luz e da música (shimmer-whoosh, o SFX mais alto do vídeo)", dur: 1.1, forte: true },
  vidro(b.s11.abre, "S11: a cápsula abrindo (glass-hit baixo)", -31, 0.8), agua(b.s11.texto, "liquid-bubble", "S11: as bactérias encolhendo (liquid-bubble, recorte de 0,2 s, baixo)", 0.2, -31.8, 0.2, 1.12), agua(b.s11.desfaz, "water-bubble", "S11: o fluxo voltando (water-bubble, recorte de 0,2 s, baixo)", 0.2, -31.5, 0.14, 0.88),
  // S12 — a cicatriz (T10)
  brilho(b.s12.entra, "S12: o close da bochecha entra (baixo)", -32.5, 0.99, 0.24), sopro(b.s12.t10, "whoosh-air", "S12: início de T10 (whoosh-air baixo e curto)", 0.36, -33.5, 0.12), vidro(b.s12.texto, "S12: texto CICATRIZ (baixo)", -30.5, 0.8),
  agua(b.s12.dedo, "water-drop-cave", "S12: o dedo na cicatriz (water-drop-cave, recorte de 0,2 s, bem baixo)", 0.2, -32.4, 0.0), vidro(b.s12.texto2, "S12: troca para É COMUM (glass-hit, outro recorte)", -31.4, 0.12), clique(b.s12.suspira, "S12: o passo até o espelho (camera-click, recorte de 0,12 s, bem baixo)", -32.4, 0.006, 0.12, 1.04),
  // S13 — antes de apertar, lembra: (T11, loop)
  brilho(b.s13.entra, "S13: o Palito com a espinha nova entra (baixo)", -32.5, 1.01, 0.18), sopro(b.s13.t11, "whoosh-transition", "S13: início de T11 (whoosh-transition baixo e curto)", 0.36, -33.5, 0.12), clique(b.s13.dedos, "S13: os dedos parando no ar (camera-click, recorte de 0,12 s, bem baixo)", -32.0, 0.015, 0.12, 0.86),
  vidro(b.s13.texto, "S13: texto ANTES DE APERTAR (baixo)", -30.5, 0.68), agua(b.s13.encosta, "liquid-bubble", "S13: os dedos encostando (liquid-bubble, recorte de 0,2 s, baixo)", 0.2, -31.6, 0.62, 1.02),
].sort((a, c) => a.t - c.t);
SFX.forEach((s) => {
  if (s.som.startsWith("ambience")) throw new Error(`[espinha] ambiência proibida: ${s.som}`);
  if (/whoosh|click|bubble|drop|riser/.test(s.som) && s.pk > -28 && !s.nota.startsWith("PAYOFF")) throw new Error(`[espinha] ${s.som} acima de −28 dBFS`);
  if (s.pk > -18) throw new Error(`[espinha] SFX acima de −18 dBFS: ${s.nota}`);
  if (s.som === "shimmer-whoosh" && Math.abs(s.t - PAYOFF) > 1e-6) throw new Error("[espinha] shimmer-whoosh só em 20,20 s");
  if (s.t + (s.dur ?? 0.5) > DURACAO / FPS + 0.01) throw new Error(`[espinha] SFX passa do fim: ${s.nota}`);
});
{
  const cl = SFX.filter((s) => s.som === "camera-click");
  cl.forEach((s, i) => { if (s.dur! < 0.1 || s.dur! > 0.15 + 1e-9) throw new Error("[espinha] clique fora de 0,1–0,15 s"); if (i && s.t < cl[i - 1].t + cl[i - 1].dur!) throw new Error("[espinha] dois cliques juntos"); });
  if (new Set(cl.map((s) => `${s.ini}_${s.vel}`)).size !== cl.length) throw new Error("[espinha] cliques com início/velocidade repetidos");
  const ag = SFX.filter((s) => s.agua);
  ag.forEach((s) => { if (s.dur! < 0.2 - 1e-9 || s.dur! > 0.25 + 1e-9) throw new Error(`[espinha] recorte de água fora de 0,2–0,25 s: ${s.nota}`); });
}
