// PALITO — o personagem fixo do canal (a partir do Short "soneca" v3): boneco de palito 2D vetorial (SVG), cabeção creme
// com tufo de 3 fios, corpo de traço único marrom. O ROSTO faz toda a atuação: olhos ovais com pálpebra (0–1), pupila,
// sobrancelhas grossas, boca de traço que vira forma, olheiras ocre. Expressões travadas E1–E6 (EXPR) e poses (POSE) são
// só números: toda troca é interpolada (mixExpr/mixPose + `troca`, 6–8 quadros em cubic-bezier(0.16, 1, 0.3, 1)).
// Uso: <svg viewBox="0 0 1080 1920"><PalitoG x y D expr pose t /></svg>  ou  <Palito ... /> (svg de quadro inteiro).
// Unidade interna = diâmetro da cabeça (D px). Cabeça = 40% da altura em pé (1 D de 2,5 D).
import React from "react";
import { Easing } from "remotion";

export const PALITO = { creme: "#F3E6CF", traco: "#2A1C12", ocre: "#B07A3A", ocreS: "#8A5722", palp: "#E6D4B2", nevoa: "#94A1B4", branco: "#FFFFFF", pupila: "#17100A" } as const;

export type ExprPalito = {
  /** pálpebra de cima (0 aberta … 1 fechada), olho esquerdo (E, do espectador) e direito (D) */ palE: number; palD: number;
  /** tamanho da pupila (1 = grande; 0,3 = pontinho) */ pup: number;
  /** para onde cada pupila olha (−1…1): desalinhadas = sem foco */ oxE: number; oyE: number; oxD: number; oyD: number;
  /** sobrancelhas: rotação em graus (+ = ponta de fora caída) e altura (− = levantada, em D) */ sobE: number; sobD: number; syE: number; syD: number;
  /** boca: largura (D), abertura 0–1, sorriso −1…1, torção (graus) e assimetria */ bw: number; ba: number; bs: number; bt: number; bk: number;
  /** olheiras ocre 0–1 */ olh: number;
  /** olho fechado em arco (dormindo) 0–1 */ arc: number;
  /** ponto de brilho no olho 0–1 */ bri: number;
  /** névoa cinza-azulada dentro da cabeça 0–1 (enche de cima para baixo) */ nev: number;
  /** tufo arrepiado 0–1 */ tuf: number;
  /** abertura do olho (1 normal; 1,18 arregalado) */ abre: number;
  /** olho ESPREMIDO 0–1 (o olho vira uma linha curva grossa), esquerdo/direito */ espE: number; espD: number;
  /** OLHO VERMELHO 0–1: o branco tinge de coral pálido com veinhas finas */ verE: number; verD: number;
  /** boca de DENTES CERRADOS 0–1 */ den: number;
  /** bochecha esquerda repuxada 0–1 (dobra sob o olho esquerdo) */ boch: number;
  /** giro do tufo (graus; balanço) */ tufG: number;
  /** curvatura do olho em arco: 1 = ∪ (dormindo), −1 = ∩ (prazer) */ arcC: number;
  /** NARIZINHO de um traço (curva em L, só contorno) 0–1 — exceção da peça "espirro"; 0 = sem nariz (ficha padrão) */ nar: number;
  /** BOCHECHAS INFLADAS 0–1 (o contorno da cabeça estufa embaixo dos lados + duas dobras) */ inch: number;
  /** BOCA SELADA ONDULADA 0–1 (linha em onda que treme com `t`) */ ond: number;
  /** sobrancelha em ARCO alto 0–1 (0 = barra reta) */ sobC: number;
  /** rosto virado de PERFIL −1…1 (+ = olhando para a direita do quadro) */ perf: number;
};
const N0: ExprPalito = { palE: 0.12, palD: 0.12, pup: 1, oxE: 0, oyE: 0, oxD: 0, oyD: 0, sobE: 0, sobD: 0, syE: 0, syD: 0, bw: 0.2, ba: 0, bs: 0.15, bt: 0, bk: 0, olh: 0, arc: 0, bri: 0, nev: 0, tuf: 0, abre: 1, espE: 0, espD: 0, verE: 0, verD: 0, den: 0, boch: 0, tufG: 0, arcC: 1, nar: 0, inch: 0, ond: 0, sobC: 0, perf: 0 };
/** expressões travadas da ficha do personagem */
export const EXPR = {
  neutro: N0,
  /** E1 DESTRUÍDO (frame 0): pálpebras ~55%, pupilas pequenas e desalinhadas, sobrancelhas caídas, olheiras, boca torta meio aberta, tufo arrepiado */
  E1: { ...N0, palE: 0.52, palD: 0.6, pup: 0.62, oxE: -0.5, oyE: 0.35, oxD: 0.42, oyD: 0.1, sobE: 15, sobD: 19, syE: 0.012, syD: 0.02, bw: 0.21, ba: 0.55, bs: -0.3, bt: -9, bk: 0.6, olh: 0.8, tuf: 1 },
  /** E2 DORMINDO: olhos em arco fechado, boca pequena */
  E2: { ...N0, palE: 1, palD: 1, arc: 1, sobE: 5, sobD: 5, syE: 0.01, syD: 0.01, bw: 0.07, ba: 0.4, bs: 0 },
  /** E3 SUSTO VAZIO: olhos arregalados, pupilas em pontinho, sobrancelhas altas, boca reta */
  E3: { ...N0, palE: 0, palD: 0, abre: 1.18, pup: 0.3, syE: -0.05, syD: -0.05, bw: 0.15, ba: 0, bs: 0 },
  /** E4 CABEÇA PESADA: pálpebras 50%, névoa na cabeça (a inclinação de 20° é da pose: `cab`) */
  E4: { ...N0, palE: 0.5, palD: 0.5, pup: 0.8, oyE: 0.3, oyD: 0.3, sobE: 11, sobD: 11, syE: 0.01, syD: 0.01, bw: 0.15, ba: 0.14, bs: -0.35, olh: 0.45, nev: 1 },
  /** E5 DESCANSADO: olhos abertos com brilho, sorriso largo, sobrancelhas levantadas */
  E5: { ...N0, palE: 0, palD: 0, pup: 1, bri: 1, sobE: 5, sobD: 5, syE: -0.045, syD: -0.045, bw: 0.3, ba: 0.6, bs: 1 },
  /** E6 PENSATIVO: uma sobrancelha levantada, olhar para cima */
  E6: { ...N0, palE: 0.08, palD: 0.08, oxE: 0.35, oyE: -0.7, oxD: 0.35, oyD: -0.7, sobE: -15, syE: -0.055, sobD: 7, bw: 0.12, ba: 0, bs: -0.1, bt: 6 },
} satisfies Record<string, ExprPalito>;
export const mixExpr = (a: ExprPalito, b: ExprPalito, k: number): ExprPalito => { const o = {} as ExprPalito; (Object.keys(N0) as (keyof ExprPalito)[]).forEach((q) => { o[q] = a[q] + (b[q] - a[q]) * k; }); return o; };

/** pose: ângulos em graus a partir de "para baixo" (+ = para a direita do quadro). [ombro/quadril, cotovelo/joelho] absolutos */
export type PosePalito = { /** inclinação do tronco */ tr: number; /** inclinação extra da cabeça */ cab: number; bE: [number, number]; bD: [number, number]; pE: [number, number]; pD: [number, number] };
export const POSE = {
  emPe: { tr: 0, cab: 0, bE: [-14, -6], bD: [14, 6], pE: [-8, -4], pD: [8, 4] },
  /** sentado de frente (coxas abertas, canelas para baixo) */
  sentado: { tr: 0, cab: 0, bE: [-20, 8], bD: [20, -8], pE: [-52, -6], pD: [52, 6] },
  /** sentado com as pernas esticadas para a direita (sofá, cama) */
  sentadoLado: { tr: 0, cab: 0, bE: [-16, 12], bD: [22, 40], pE: [84, 88], pD: [78, 86] },
  /** deitado (use com rot ±90): braços ao longo do corpo, pernas retas */
  deitado: { tr: 0, cab: 0, bE: [-10, -4], bD: [10, 4], pE: [-5, -3], pD: [5, 3] },
  /** ombros e cabeça desabados */
  desabado: { tr: 9, cab: 16, bE: [-6, 4], bD: [10, 14], pE: [84, 88], pD: [78, 86] },
  /** braços para cima (espreguiçando / pulo de alegria) */
  bracosCima: { tr: 0, cab: 0, bE: [-150, -172], bD: [150, 172], pE: [-10, -5], pD: [10, 5] },
  /** passo arrastado para a direita */
  passo: { tr: 10, cab: 8, bE: [-24, -4], bD: [22, 34], pE: [-26, -40], pD: [30, 8] },
  passo2: { tr: 12, cab: 10, bE: [18, 30], bD: [-20, -2], pE: [26, 6], pD: [-28, -44] },
} satisfies Record<string, PosePalito>;
const m2 = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const mixPose = (a: PosePalito, b: PosePalito, k: number): PosePalito => ({ tr: a.tr + (b.tr - a.tr) * k, cab: a.cab + (b.cab - a.cab) * k, bE: m2(a.bE, b.bE, k), bD: m2(a.bD, b.bD, k), pE: m2(a.pE, b.pE, k), pD: m2(a.pD, b.pD, k) });

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mixCor = (a: string, b: string, k: number) => { const h = (c: string, i: number) => parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16); return "#" + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, "0")).join(""); };
/** contorno da cabeça (raio 0,5) com um trecho puxado: `ang` em graus no sentido do SVG (0 = direita, 90 = baixo) */
const contornoPuxado = (p: { ang: number; d: [number, number]; larg?: number }) => { const n = 96, w = ((p.larg ?? 45) * Math.PI) / 180, a0 = (p.ang * Math.PI) / 180;
  const pts = Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n; let da = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); const k = Math.exp(-((da / w) ** 2)); return [0.5 * Math.cos(a) + p.d[0] * k, 0.5 * Math.sin(a) + p.d[1] * k]; });
  return "M" + pts.map((q) => `${q[0].toFixed(4)} ${q[1].toFixed(4)}`).join("L") + "Z"; };
/** contorno com bochechas infladas (`inch`) e/ou trecho puxado (`puxa`) */
const contornoGeral = (inch: number, p?: { ang: number; d: [number, number]; larg?: number }) => { const n = 120, w = (((p?.larg ?? 45) * Math.PI) / 180), a0 = ((p?.ang ?? 0) * Math.PI) / 180;
  const bump = (a: number, c: number) => { const da = Math.atan2(Math.sin(a - c), Math.cos(a - c)); return Math.exp(-((da / 0.42) ** 2)); };
  const pts = Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n, r = 0.5 * (1 + inch * 0.085 * (bump(a, (38 * Math.PI) / 180) + bump(a, (142 * Math.PI) / 180))); let x = r * Math.cos(a), y = r * Math.sin(a);
    if (p) { const da = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)), k = Math.exp(-((da / w) ** 2)); x += p.d[0] * k; y += p.d[1] * k; } return [x, y]; });
  return "M" + pts.map((q) => `${q[0].toFixed(4)} ${q[1].toFixed(4)}`).join("L") + "Z"; };
export type FormaMao = "pinca" | "palma" | "joinha" | "dedo";
/** mãos em forma (unidade = D): `f` = ponta do braço, `j` = cotovelo (dá a direção do antebraço) */
const MaoForma: React.FC<{ f: [number, number]; j: [number, number]; forma: FormaMao; cor: string; t: number }> = ({ f, j, forma, cor, t }) => {
  const L = Math.hypot(f[0] - j[0], f[1] - j[1]) || 1, d = [(f[0] - j[0]) / L, (f[1] - j[1]) / L], pp = [-d[1], d[0]], m = PROP.mao, sw = 0.03;
  if (forma === "pinca") { const tr = 0.0015 * Math.sin(t * 47), a: [number, number] = [f[0] + pp[0] * 0.05 + tr, f[1] + pp[1] * 0.05], b: [number, number] = [f[0] - pp[0] * 0.05 - tr, f[1] - pp[1] * 0.05], k: [number, number] = [f[0] - d[0] * 0.075, f[1] - d[1] * 0.075];
    return <g><line x1={k[0]} y1={k[1]} x2={a[0]} y2={a[1]} stroke={cor} strokeWidth={sw} strokeLinecap="round" /><line x1={k[0]} y1={k[1]} x2={b[0]} y2={b[1]} stroke={cor} strokeWidth={sw} strokeLinecap="round" /><circle cx={k[0]} cy={k[1]} r={m * 1.25} fill={cor} /><circle cx={a[0]} cy={a[1]} r={m} fill={cor} /><circle cx={b[0]} cy={b[1]} r={m} fill={cor} /></g>; }
  if (forma === "palma") return <g><circle cx={f[0]} cy={f[1]} r={m * 1.55} fill={cor} />{[-34, -12, 10, 32, 70].map((g, i) => { const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180), u = [d[0] * c - d[1] * s, d[0] * s + d[1] * c], l = i === 4 ? 0.06 : 0.085; return <line key={i} x1={f[0] + u[0] * m} y1={f[1] + u[1] * m} x2={f[0] + u[0] * (m + l)} y2={f[1] + u[1] * (m + l)} stroke={cor} strokeWidth={0.024} strokeLinecap="round" />; })}</g>;
  if (forma === "joinha") return <g><circle cx={f[0]} cy={f[1]} r={m * 1.75} fill={cor} /><line x1={f[0]} y1={f[1] - m} x2={f[0]} y2={f[1] - m - 0.085} stroke={cor} strokeWidth={0.034} strokeLinecap="round" />{[-0.4, 0.05, 0.5].map((q) => <line key={q} x1={f[0] + m * 0.35} y1={f[1] + q * m} x2={f[0] + m * 1.1} y2={f[1] + q * m} stroke={PALITO.creme} strokeWidth={m * 0.24} strokeLinecap="round" opacity={0.75} />)}</g>;
  return <g><circle cx={f[0]} cy={f[1]} r={m * 1.3} fill={cor} /><line x1={f[0]} y1={f[1]} x2={f[0] + d[0] * 0.1} y2={f[1] + d[1] * 0.1} stroke={cor} strokeWidth={0.028} strokeLinecap="round" /></g>;
};
/** o PUNHO do Palito: bolinha marrom com 3 riscos curtos de dedos (creme). `ang` = direção do antebraço (rad, sistema da pose) */
export const PunhoPalito: React.FC<{ x: number; y: number; r: number; ang?: number; cor?: string }> = ({ x, y, r, ang = 0, cor = PALITO.traco }) => (
  <g transform={`translate(${x} ${y}) rotate(${(-ang * 180) / Math.PI})`}>
    <circle cx={0} cy={0} r={r} fill={cor} />
    {[-0.42, 0, 0.42].map((q) => <line key={q} x1={q * r} y1={r * 0.38} x2={q * r} y2={r * 0.82} stroke={PALITO.creme} strokeWidth={r * 0.13} strokeLinecap="round" opacity={0.8} />)}
  </g>
);
/** a curva de toda troca de expressão/pose do Palito */
export const suavePalito = Easing.bezier(0.16, 1, 0.3, 1);
/** 0→1 a partir de `em` (s) em `dur` s (padrão 7 quadros a 30 fps), nunca troca seca */
export const troca = (t: number, em: number, dur = 7 / 30) => suavePalito(c01((t - em) / dur));

// proporções (em D): tronco visível 0,7 (1,2 D do centro da cabeça ao quadril), pernas 0,8, braços 0,66
export const PROP = { tronco: 0.7, ombro: 0.1, b1: 0.34, b2: 0.32, p1: 0.4, p2: 0.4, traco: 0.054, mao: 0.042 } as const;
/** altura do Palito em pé (px) para um diâmetro de cabeça D */
export const alturaPalito = (D: number) => D * (1 + PROP.tronco + PROP.p1 + PROP.p2);
const RAD = Math.PI / 180;
const dir = (g: number): [number, number] => [Math.sin(g * RAD), Math.cos(g * RAD)];

export type PalitoProps = {
  /** posição (px) da âncora e diâmetro da cabeça (px) */ x: number; y: number; D: number;
  expr?: ExprPalito; pose?: PosePalito;
  /** gira o boneco inteiro em torno da âncora (graus; −90 = deitado com a cabeça para a esquerda) */ rot?: number;
  /** "quadril" (padrão) ou "cabeca" (o centro da cabeça fica em x,y: closes) */ ancora?: "quadril" | "cabeca";
  /** tempo (s): respiração e piscadas automáticas */ t?: number;
  /** piscada dirigida 0–1 (soma com a automática) */ pisca?: number; piscaAuto?: boolean; respira?: boolean;
  /** desenha o corpo (padrão sim) */ corpo?: boolean; semente?: number; opacidade?: number;
  /** a mão esquerda/direita vai até este ponto (em D, relativo ao centro da cabeça; o braço resolve o cotovelo sozinho) */ alvoE?: [number, number]; alvoD?: [number, number];
  /** braços com alvo cujo traço passa ATRÁS da cabeça (só a mão/punho fica por cima); padrão "" = como antes */ bracoAtras?: "" | "E" | "D" | "ED";
  /** lado do cotovelo no alcance (1 = para fora, −1 = para dentro) */ cotE?: number; cotD?: number;
  /** a mão vira PUNHO (bolinha 2,1× maior com 3 riscos de dedo): "E", "D" ou "ED" */ punho?: "" | "E" | "D" | "ED";
  /** deformação leve do contorno da cabeça (bochecha puxada): ângulo (graus, 0 = para baixo, + = sentido horário... ver código), deslocamento [dx, dy] em D */ puxa?: { ang: number; d: [number, number]; larg?: number };
  /** forma das mãos (pinça no nariz, palma aberta, joinha, dedo apontando); sem isso, a bolinha/punho de sempre */ forma?: { E?: FormaMao; D?: FormaMao };
  /** de COSTAS: a cabeça sem rosto (só contorno e tufo) */ costas?: boolean;
  /** espessuras fixas em px (sem isso, proporcionais a D): traço do corpo, diâmetro da bolinha da mão e do punho */ tracoPx?: number; maoPx?: number; punhoPx?: number;
  /** PELE VERMELHA 0–1: manchas macias coral-pálido sobre o creme da cabeça (e o traço do corpo puxa para coral) */ pele?: number;
  /** TUFO MOLHADO 0–1: os 3 fios caem e grudam na testa */ tufoMolhado?: number;
  /** desenha o tufo também POR CIMA da cabeça (fios grudados na testa visíveis no close); padrão false */ tufoPorCima?: boolean;
  /** opacidade da boca desenhada (1 = padrão; 0 = sem boca, para uma boca desenhada por cima, ex.: roendo a unha) */ boca?: number;
  /** cor das olheiras (padrão: ocre da ficha) */ corOlheira?: string;
};
/** o Palito como <g> (para usar dentro de um <svg> de cena) */
/** dois segmentos (l1, l2) do ponto o até o alvo a: ângulos absolutos [ombro, cotovelo] no sistema da POSE */
export const alcance = (o: [number, number], a: [number, number], l1: number = PROP.b1, l2: number = PROP.b2, lado = 1): [number, number] => {
  let dx = a[0] - o[0], dy = a[1] - o[1]; const d0 = Math.hypot(dx, dy) || 1e-6, d = Math.min(d0, (l1 + l2) * 0.999); dx *= d / d0; dy *= d / d0;
  const base = Math.atan2(dx, dy) / RAD, al = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) / RAD, g1 = base + lado * al;
  const j = [o[0] + l1 * Math.sin(g1 * RAD), o[1] + l1 * Math.cos(g1 * RAD)]; return [g1, Math.atan2(o[0] + dx - j[0], o[1] + dy - j[1]) / RAD];
};
export const PalitoG: React.FC<PalitoProps> = ({ x, y, D, expr = EXPR.neutro, pose: pose0 = POSE.emPe, rot = 0, ancora = "quadril", t = 0, pisca = 0, piscaAuto = true, respira = true, corpo = true, semente = 0, opacidade = 1, alvoE, alvoD, cotE = 1, cotD = 1, punho = "", puxa, forma, costas = false, tracoPx, maoPx, punhoPx, pele = 0, tufoMolhado = 0, tufoPorCima = false, boca: bocaO = 1, corOlheira, bracoAtras = "" }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const e = expr, C = PALITO;
  const resp = respira ? 0.02 * Math.sin((2 * Math.PI * t) / 1.6) : 0;
  const TR = PROP.tronco * (1 + resp);
  const up = (g: number): [number, number] => [Math.sin(g * RAD), -Math.cos(g * RAD)];
  const uT = up(pose0.tr), N: [number, number] = [TR * uT[0], TR * uT[1]], uC = up(pose0.tr + pose0.cab), CB: [number, number] = [N[0] + 0.5 * uC[0], N[1] + 0.5 * uC[1]];
  const OM: [number, number] = [N[0] - PROP.ombro * uT[0], N[1] - PROP.ombro * uT[1]];
  // com alvo o braço estica 1,3× (a mão alcança o rosto com o cotovelo para fora) e é desenhado por cima da cabeça
  const LA = 1.3, lE1 = alvoE ? PROP.b1 * LA : PROP.b1, lE2 = alvoE ? PROP.b2 * LA : PROP.b2, lD1 = alvoD ? PROP.b1 * LA : PROP.b1, lD2 = alvoD ? PROP.b2 * LA : PROP.b2;
  const pose: PosePalito = { ...pose0, bE: alvoE ? alcance(OM, [CB[0] + alvoE[0], CB[1] + alvoE[1]], lE1, lE2, cotE) : pose0.bE, bD: alvoD ? alcance(OM, [CB[0] + alvoD[0], CB[1] + alvoD[1]], lD1, lD2, -cotD) : pose0.bD };
  const membro = (o: [number, number], a: [number, number], l1: number, l2: number) => { const d1 = dir(a[0]), d2 = dir(a[1]), j: [number, number] = [o[0] + l1 * d1[0], o[1] + l1 * d1[1]], f: [number, number] = [j[0] + l2 * d2[0], j[1] + l2 * d2[1]]; return { j, f }; };
  const bE = membro(OM, pose.bE, lE1, lE2), bD = membro(OM, pose.bD, lD1, lD2), pE = membro([0, 0], pose.pE, PROP.p1, PROP.p2), pD = membro([0, 0], pose.pD, PROP.p1, PROP.p2);
  const o = ancora === "cabeca" ? CB : [0, 0];
  const sw = tracoPx ? tracoPx / D : PROP.traco, rM = maoPx ? maoPx / 2 / D : PROP.mao, rP = punhoPx ? punhoPx / 2 / D : PROP.mao * 2.1, ow = Math.max(0.011, 6 / D), el = Math.max(0.0052, 3 / D);
  const ph = (((t + semente * 1.37) % 3.1) + 3.1) % 3.1, auto = piscaAuto && ph < 0.22 ? Math.sin((Math.PI * ph) / 0.22) ** 2 : 0, pk = Math.max(pisca, auto);
  const braco = (b: { j: [number, number]; f: [number, number] }, q: "E" | "D", mostra: boolean, parte: "tudo" | "traco" | "mao" = "tudo") => mostra ? <g key={q}>{parte !== "mao" ? linha(OM, b.j, b.f) : null}{parte === "traco" ? null : forma?.[q] ? <MaoForma f={b.f} j={b.j} forma={forma[q]!} cor={C.traco} t={t} /> : punho.includes(q) ? <PunhoPalito x={b.f[0]} y={b.f[1]} r={rP} ang={Math.atan2(b.f[0] - b.j[0], b.f[1] - b.j[1])} /> : <circle cx={b.f[0]} cy={b.f[1]} r={rM} fill={C.traco} />}</g> : null;
  const linha = (a: [number, number], b: [number, number], c: [number, number]) => <polyline points={`${a[0]},${a[1]} ${b[0]},${b[1]} ${c[0]},${c[1]}`} fill="none" stroke={C.traco} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />;
  // tufo: 3 fios curvos; arrepiado = mais altos, abertos e retos
  const fio = (i: number) => { const k = e.tuf, bx = i * 0.05, w = c01(tufoMolhado), tx0 = i * (0.12 + 0.1 * k) + 0.04 * (1 - k), ty0 = -0.5 - (0.15 + 0.11 * k) - (i === 0 ? 0.035 : 0), cx0 = bx + (i === 0 ? 0.07 : i * 0.02) * (1 - 0.7 * k) + 0.05 * (1 - k), cy0 = (-0.5 + ty0) / 2 - 0.02;
    const tx = tx0 + (0.13 + i * 0.075 - tx0) * w, ty = ty0 + (-0.355 + i * 0.022 - ty0) * w, cx = cx0 + (bx + 0.1 - cx0) * w, cy = cy0 + (-0.545 - cy0) * w;
    return <path key={i} d={`M ${bx} -0.47 Q ${cx} ${cy} ${tx} ${ty}`} fill="none" stroke={C.traco} strokeWidth={sw * 0.82} strokeLinecap="round" />; };
  const fx = 0.17 * e.perf, ap = 1 - 0.42 * Math.abs(e.perf), exOf = (s: number) => s * 0.155 * ap + fx, ryOf = (s: number) => 0.118 * e.abre * (1 - 0.3 * c01(-s * e.perf)), rxOf = (s: number) => 0.11 * (1 - 0.38 * c01(-s * e.perf));
  const olho = (s: -1 | 1) => { const ex = exOf(s), ey = -0.03, rx = rxOf(s), ry = ryOf(s), pal = Math.max(s < 0 ? e.palE : e.palD, pk), ox = s < 0 ? e.oxE : e.oxD, oy = s < 0 ? e.oyE : e.oyD, pr = 0.064 * e.pup, px = ex + ox * 0.045, py = ey + oy * 0.05, yl = ey - ry + pal * 2 * ry;
    const sob = s < 0 ? e.sobE : e.sobD, sy = s < 0 ? e.syE : e.syD, olhK = c01(e.olh), esp = c01(s < 0 ? e.espE : e.espD), ver = c01(s < 0 ? e.verE : e.verD);
    return (<g key={s}>
      {olhK > 0.02 ? <path d={`M ${ex - 0.1} ${ey + 0.118 + 0.022} Q ${ex} ${ey + 0.118 + 0.085} ${ex + 0.1} ${ey + 0.118 + 0.022}`} fill="none" stroke={corOlheira ?? (olhK > 0.85 ? C.ocreS : C.ocre)} strokeWidth={0.016 + 0.014 * olhK} strokeLinecap="round" opacity={Math.min(1, 0.25 + olhK)} /> : null}
      <g opacity={1 - Math.max(c01(e.arc), esp)}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill={ver > 0.01 ? mixCor(C.branco, "#FFC2B4", ver) : C.branco} />
        {ver > 0.01 ? <g opacity={ver} fill="none" stroke="#E2563F" strokeWidth={0.006} strokeLinecap="round">{[[-1, -0.3], [-1, 0.35], [1, 0.1], [1, -0.45]].map(([lx, ly], i) => <path key={i} d={`M ${ex + lx * rx * 0.98} ${ey + ly * ry} q ${-lx * 0.03} ${0.012 * (i % 2 ? 1 : -1)} ${-lx * 0.05} ${0.004} m ${lx * 0.025} ${-0.002} l ${-lx * 0.012} ${0.018 * (i % 2 ? -1 : 1)}`} />)}</g> : null}
        <g clipPath={`url(#${id}o${s < 0 ? "e" : "d"})`}>
          <circle cx={px} cy={py} r={pr} fill={C.pupila} />
          {e.bri > 0.02 ? <circle cx={px - pr * 0.36} cy={py - pr * 0.4} r={pr * 0.3} fill={C.branco} opacity={c01(e.bri)} /> : null}
          {pal > 0.01 ? <><rect x={ex - rx - 0.02} y={ey - ry - 0.03} width={2 * rx + 0.04} height={pal * 2 * ry + 0.03} fill={C.palp} /><path d={`M ${ex - rx} ${yl} Q ${ex} ${yl + 0.022 * (1 - pal)} ${ex + rx} ${yl}`} fill="none" stroke={C.traco} strokeWidth={el * 1.6} /></> : null}
        </g>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="none" stroke={C.traco} strokeWidth={el} />
      </g>
      {e.arc > 0.02 ? <path d={`M ${ex - rx * 0.85} ${ey + 0.01 + (1 - e.arcC) * 0.03} Q ${ex} ${ey + 0.01 + 0.09 * e.arcC + (1 - e.arcC) * 0.03} ${ex + rx * 0.85} ${ey + 0.01 + (1 - e.arcC) * 0.03}`} fill="none" stroke={C.traco} strokeWidth={0.02} strokeLinecap="round" opacity={c01(e.arc)} /> : null}
      {esp > 0.02 ? <path d={`M ${ex - rx * 1.02} ${ey + 0.012} Q ${ex} ${ey - 0.07} ${ex + rx * 1.02} ${ey + 0.012}`} fill="none" stroke={C.traco} strokeWidth={0.03} strokeLinecap="round" opacity={esp} /> : null}
      {s < 0 && e.boch > 0.02 ? <path d={`M ${ex - 0.09} ${ey + 0.165} Q ${ex + 0.01} ${ey + 0.215} ${ex + 0.085} ${ey + 0.155}`} fill="none" stroke={C.traco} strokeWidth={0.012} strokeLinecap="round" opacity={c01(e.boch) * 0.85} /> : null}
      <g transform={`translate(${s * 0.16 * ap + fx} ${ey - ry - 0.05 + sy}) rotate(${s * sob})`}><path d={`M ${-0.1 * (rx / 0.11)} 0 Q 0 ${-0.075 * e.sobC} ${0.1 * (rx / 0.11)} 0`} fill="none" stroke={C.traco} strokeWidth={0.036} strokeLinecap="round" /></g>
    </g>); };
  // boca: duas curvas entre os cantos; abertura 0 = as duas coincidem (um traço)
  const w = e.bw / 2, cs = e.bs * 0.085, yE = e.bk * 0.02, yD = -e.bk * 0.02, cU = cs - e.ba * 0.05, cL = cs + e.ba * 0.13;
  const boca = `M ${-w} ${yE} Q 0 ${cU * 2 - (yE + yD) / 2} ${w} ${yD} Q 0 ${cL * 2 - (yE + yD) / 2} ${-w} ${yE} Z`;
  const yN = -0.5 + c01(e.nev) * 0.78;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${D}) translate(${-o[0]} ${-o[1]})`} opacity={opacidade}>
      <defs>
        <clipPath id={`${id}oe`}><ellipse cx={exOf(-1)} cy={-0.03} rx={rxOf(-1)} ry={ryOf(-1)} /></clipPath>
        <clipPath id={`${id}od`}><ellipse cx={exOf(1)} cy={-0.03} rx={rxOf(1)} ry={ryOf(1)} /></clipPath>
        <clipPath id={`${id}c`}><circle cx={0} cy={0} r={0.5 - ow / 2} /></clipPath>
        {pele > 0.01 ? <radialGradient id={`${id}pl`}><stop offset="0" stopColor="#FFA492" stopOpacity={0.85} /><stop offset="0.55" stopColor="#FFC2B4" stopOpacity={0.6} /><stop offset="1" stopColor="#FFC2B4" stopOpacity={0} /></radialGradient> : null}
      </defs>
      {corpo ? (<>
        {linha([0, 0], pE.j, pE.f)}{linha([0, 0], pD.j, pD.f)}
        <line x1={0} y1={0} x2={N[0]} y2={N[1]} stroke={C.traco} strokeWidth={sw} strokeLinecap="round" />
        {[pE.f, pD.f].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={rM} fill={C.traco} />)}
        {braco(bE, "E", !alvoE)}{braco(bD, "D", !alvoD)}
        {alvoE && bracoAtras.includes("E") ? braco(bE, "E", true, "traco") : null}{alvoD && bracoAtras.includes("D") ? braco(bD, "D", true, "traco") : null}
      </>) : null}
      <g transform={`translate(${CB[0]} ${CB[1]}) rotate(${pose.tr + pose.cab})`}>
        <g transform={`rotate(${e.tufG} 0 -0.47)`}>{[-1, 0, 1].map(fio)}</g>
        {e.inch > 0.002 ? <path d={contornoGeral(e.inch, puxa)} fill={C.creme} stroke={C.traco} strokeWidth={ow} strokeLinejoin="round" /> : puxa ? <path d={contornoPuxado(puxa)} fill={C.creme} stroke={C.traco} strokeWidth={ow} strokeLinejoin="round" /> : <circle cx={0} cy={0} r={0.5} fill={C.creme} stroke={C.traco} strokeWidth={ow} />}
        {tufoPorCima ? <g transform={`rotate(${e.tufG} 0 -0.47)`}>{[-1, 0, 1].map(fio)}</g> : null}
        {pele > 0.01 ? <g clipPath={`url(#${id}c)`} opacity={c01(pele)}>{[[-0.25, 0.12, 0.2], [0.26, 0.13, 0.19], [0.02, -0.3, 0.24], [-0.1, 0.36, 0.16], [0.17, 0.33, 0.14], [-0.33, -0.16, 0.13], [0.34, -0.2, 0.12]].map(([px, py, pr], i) => <circle key={i} cx={px} cy={py} r={pr} fill={`url(#${id}pl)`} />)}</g> : null}
        {e.nev > 0.02 ? <g clipPath={`url(#${id}c)`}><path d={`M -0.6 -0.6 H 0.6 V ${yN} Q 0.45 ${yN + 0.05 + 0.012 * Math.sin(t * 1.7)} 0.3 ${yN} T 0 ${yN} T -0.3 ${yN} T -0.6 ${yN} Z`} fill={C.nevoa} opacity={0.62} /><path d={`M -0.6 -0.6 H 0.6 V ${yN - 0.2} Q 0.4 ${yN - 0.13 + 0.012 * Math.cos(t * 1.3)} 0.2 ${yN - 0.2} T -0.2 ${yN - 0.2} T -0.6 ${yN - 0.2} Z`} fill={C.nevoa} opacity={0.4} /></g> : null}
        {costas ? null : (<>
        {olho(-1)}{olho(1)}
        {e.inch > 0.02 ? <g opacity={c01(e.inch * 1.4)} fill="none" stroke={C.traco} strokeWidth={0.013} strokeLinecap="round">{[-1, 1].map((q) => <path key={q} d={`M ${q * 0.25 + fx} 0.13 Q ${q * (0.33 + 0.03 * e.inch) + fx} 0.2 ${q * 0.26 + fx} 0.29`} />)}</g> : null}
        {e.nar > 0.02 ? <path d={`M ${fx * 1.25 + 0.012} 0.03 Q ${fx * 1.25 + 0.004 + 0.03 * e.perf} 0.1 ${fx * 1.25 - 0.018 + 0.05 * e.perf} 0.13 Q ${fx * 1.25 + 0.0} 0.152 ${fx * 1.25 + 0.042 + 0.03 * e.perf} 0.142`} fill="none" stroke={C.traco} strokeWidth={0.02} strokeLinecap="round" strokeLinejoin="round" opacity={c01(e.nar)} /> : null}
        <g transform={`translate(${fx * 1.15} 0.225) rotate(${e.bt}) scale(${ap} 1)`} opacity={bocaO}><path d={boca} fill={C.traco} stroke={C.traco} strokeWidth={0.016} strokeLinejoin="round" strokeLinecap="round" opacity={(1 - c01(e.den)) * (1 - c01(e.ond))} />
          {e.ond > 0.02 ? <polyline points={Array.from({ length: 13 }, (_, i) => { const u = i / 12, xx = (u - 0.5) * e.bw * 1.05, yy = (0.013 + 0.004 * Math.sin(t * 37)) * Math.sin(u * Math.PI * 4 + t * 21) * Math.sin(u * Math.PI) + e.bs * 0.04 * (1 - 4 * (u - 0.5) ** 2); return `${xx.toFixed(4)},${yy.toFixed(4)}`; }).join(" ")} fill="none" stroke={C.traco} strokeWidth={0.02} strokeLinecap="round" strokeLinejoin="round" opacity={c01(e.ond)} /> : null}
          {e.den > 0.02 ? <g opacity={c01(e.den)}><rect x={-0.12} y={-0.045} width={0.24} height={0.09} rx={0.035} fill={C.branco} stroke={C.traco} strokeWidth={0.014} /><line x1={-0.115} y1={0} x2={0.115} y2={0} stroke={C.traco} strokeWidth={0.009} />{[-0.06, 0, 0.06].map((q) => <line key={q} x1={q} y1={-0.043} x2={q} y2={0.043} stroke={C.traco} strokeWidth={0.008} />)}</g> : null}</g>
        </>)}
      </g>
      {corpo ? <>{braco(bE, "E", !!alvoE, bracoAtras.includes("E") ? "mao" : "tudo")}{braco(bD, "D", !!alvoD, bracoAtras.includes("D") ? "mao" : "tudo")}</> : null}
    </g>
  );
};
/** o Palito num <svg> de quadro inteiro (1080×1920 por padrão), por cima da cena */
export const Palito: React.FC<PalitoProps & { largura?: number; altura?: number }> = ({ largura = 1080, altura = 1920, ...p }) => (
  <svg viewBox={`0 0 ${largura} ${altura}`} width={largura} height={altura} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><PalitoG {...p} /></svg>
);
/** sombra de contato suave no chão (elipse escura a 30%) */
export const SombraPalito: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.09} fill="#000000" opacity={0.3} />;
