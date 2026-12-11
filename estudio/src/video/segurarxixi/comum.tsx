// Peças comuns das cenas do Short "segurar o xixi" (60 fps): relógio do plano, curvas, o Palito posto no mundo 3D (recorte 2D
// em pé, com escala pela distância e sombra de contato a 30% no piso) e as expressões/poses travadas desta peça
// (E1 APERTADO, ANDANDO APRESSADO, NO ACOSTAMENTO).
import React from "react";
import { useCurrentFrame } from "remotion";
import { EXPR, PalitoG, SombraPalito, mixExpr, troca, type ExprPalito, type PalitoProps, type PosePalito } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, mix } from "../../kit/banho/base";
import { Svg } from "./desenho";
import { FPS, QI, TS } from "./tempo";

export const PI = Math.PI;
export const lin = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** câmera e grandes movimentos: parte e chega com velocidade zero */
export const sua = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
export const sst = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * (3 - 2 * k); };
/** expressão/pose: 0→1 em q quadros (12–16) com cubic-bezier(0.16, 1, 0.3, 1) */
export const tr = (t: number, em: number, q = 14) => troca(t, em, q / FPS);
/** mola que parte do repouso, passa ~10% e assenta. `z` = amortecimento (0,8 padrão; 0,5 = mais elástica) */
export const mola = (t: number, em: number, dur = 0.6, z = 0.8) => { const x = (t - em) / dur; if (x <= 0) return 0; const w = 7, a = (5 * z) / 0.8; return 1 - Math.exp(-a * x) * (Math.cos(w * x) + (a / w) * Math.sin(w * x)); };
/** tremor amortecido (oscila e some): 0 antes de `em` */
export const tremor = (t: number, em: number, dur = 0.5, ciclos = 3) => { const x = (t - em) / dur; if (x <= 0 || x >= 1) return 0; return Math.sin(2 * PI * ciclos * x) * (1 - x) ** 1.5; };
/** pulso 0→1→0 em `dur` */
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const f = useCurrentFrame(), t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };

// ---------- o Palito no mundo ----------
/** diâmetro da cabeça no mundo (m); altura do centro da cabeça acima dos pés (pernas 0,8 D + tronco 0,7 D + meia cabeça) */
export const DW = 0.5, ALT_CAB = 2.0 * DW;
export const cabecaDe = (pe: Vec3): Vec3 => [pe[0], pe[1] + ALT_CAB, pe[2]];
type PalMundoP = Omit<PalitoProps, "x" | "y" | "D" | "ancora"> & { cam: Cam; pe: Vec3; minAlt?: number; nome?: string; sombra?: boolean; filhos?: (x: number, y: number, D: number) => React.ReactNode; inteiro?: boolean; dy?: number };
/** o Palito recortado (2D) em pé no ponto `pe` (pés no chão): escala pela distância, sombra de contato a 30% */
export const PalMundo: React.FC<PalMundoP> = ({ cam, pe, minAlt = 0, nome = "", sombra = true, filhos, inteiro = false, dy = 0, ...r }) => {
  const q = projetar(cam, cabecaDe(pe)), D = DW * q.ppu, h = projetar(cam, pe), y = q.y + dy * D;
  if (q.prof <= 0.05) return null;
  if (minAlt && 2.5 * D < minAlt) throw new Error(`[xixi] Palito ${nome} com ${Math.round(2.5 * D)} px de altura (mínimo ${minAlt})`);
  if (inteiro) { const topo = y - 0.75 * D, pe2 = y + 2.08 * D, xe = q.x - 0.7 * D, xd = q.x + 0.7 * D; if (topo < 0 || pe2 > 1920 || xe < 0 || xd > 1080) throw new Error(`[xixi] Palito ${nome} cortado pela borda (${Math.round(xe)}–${Math.round(xd)} × ${Math.round(topo)}–${Math.round(pe2)})`); }
  return (<Svg>
    {sombra ? <SombraPalito x={h.x} y={h.y} w={1.0 * D} /> : null}
    <PalitoG x={q.x} y={y} D={D} ancora="cabeca" tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punhoPx={Math.max(46, 0.18 * D)} {...r} />
    {filhos ? filhos(q.x, y, D) : null}
  </Svg>);
};
/** altura (px) do Palito em pé para a câmera */
export const alturaPx = (cam: Cam, pe: Vec3) => 2.5 * DW * projetar(cam, cabecaDe(pe)).ppu;

// ---------- expressões desta peça ----------
const N0 = EXPR.neutro;
/** E1 APERTADO (quadro 0): olhos arregalados com pupilas pequenas, sobrancelhas altas inclinadas para dentro, boca em linha ondulada tremendo */
export const E1: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.22, pup: 0.42, sobE: 14, sobD: 14, syE: -0.07, syD: -0.07, sobC: 0.25, bw: 0.21, ba: 0, bs: 0, ond: 1, tuf: 0 };
/** E1 arregalando mais (0,75 s) */
export const E1X: ExprPalito = { ...E1, abre: 1.34, pup: 0.33, sobE: 18, sobD: 18, syE: -0.092, syD: -0.092 };
/** ANDANDO APRESSADO: olhos abertos, pupilas médias, boca em linha tensa; de três quartos para a direita */
export const APRESSADO: ExprPalito = { ...N0, palE: 0.04, palD: 0.04, pup: 0.7, oxE: 0.35, oxD: 0.35, sobE: 9, sobD: 9, syE: -0.035, syD: -0.035, bw: 0.15, ba: 0, bs: -0.25, perf: 0.45 };
export const mixE = mixExpr;
const m2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export const mixPoseB = (a: PosePalito, b: PosePalito, k: number): PosePalito => ({ tr: mix(a.tr, b.tr, k), cab: mix(a.cab, b.cab, k), bE: m2(a.bE, b.bE, k), bD: m2(a.bD, b.bD, k), pE: m2(a.pE, b.pE, k), pD: m2(a.pD, b.pD, k) });
/** NO ACOSTAMENTO: em pé com as pernas cruzadas, as mãos juntas na frente; `bal` = balanço de um pé para o outro (−1…1) */
export const poseCruzado = (bal = 0): PosePalito => ({ tr: 2 * bal, cab: -2 * bal, bE: [-10, 16], bD: [10, -16], pE: [13 + 3 * bal, 4 + 2 * bal], pD: [-13 + 3 * bal, -4 + 2 * bal] });
/** passo apressado (de lado, para a direita), pernas meio cruzadas; período do passo 0,5 s (30 quadros) */
export const posePasso = (t: number, amp = 1, per = 0.5): PosePalito => {
  const s = Math.sin((2 * PI * t) / per), c = Math.cos((2 * PI * t) / per);
  return { tr: 7 * amp, cab: 3 * amp, bE: [-16 - 18 * s * amp, -4 - 22 * s * amp], bD: [16 + 18 * s * amp, 4 + 22 * s * amp], pE: [7 + 18 * s * amp, 7 + 18 * s * amp - 16 * Math.max(0, -c) * amp], pD: [-7 - 18 * s * amp, -7 - 18 * s * amp - 16 * Math.max(0, c) * amp] };
};
/** quique vertical do passo (em D) */
export const quique = (t: number, amp = 1, per = 0.5) => -0.025 * amp * Math.abs(Math.cos((2 * PI * t) / per));
