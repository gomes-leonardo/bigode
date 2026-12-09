// Peças comuns das cenas do Short "banho quente" (60 fps): relógio do plano, curvas, o Palito posto no mundo 3D (recorte
// 2D com escala pela distância e sombra de contato) e as expressões travadas desta peça.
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
/** mola que parte do repouso, passa ~10% e assenta (`dur` ≈ tempo até assentar) */
export const mola = (t: number, em: number, dur = 0.6) => { const x = (t - em) / dur; return x <= 0 ? 0 : 1 - Math.exp(-5 * x) * (Math.cos(7 * x) + (5 / 7) * Math.sin(7 * x)); };
/** pulso 0→1→0 em `dur` */
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
/** amortecido: 1 no instante `em`, some em `dur` */
export const eco = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const f = useCurrentFrame(), t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };

// ---------- o Palito no mundo ----------
/** quadril do Palito em pé debaixo do chuveiro, altura 1,70 m → cabeça (diâmetro) 0,68 m */
export const HIP: Vec3 = [0, 0.544, 0.05], DW = 0.68, CABECA: Vec3 = [0, 1.36, 0.05];
export const OBST_CABECA = { c: CABECA, r: 0.34 };
type PalMundoP = Omit<PalitoProps, "x" | "y" | "D"> & { cam: Cam; p?: Vec3; minAlt?: number; nome?: string; sombra?: boolean; filhos?: (x: number, y: number, D: number) => React.ReactNode };
/** o Palito recortado (2D) no ponto `p` do mundo: escala pela distância, sombra de contato nos pés */
export const PalMundo: React.FC<PalMundoP> = ({ cam, p = HIP, minAlt = 0, nome = "", sombra = true, filhos, ...r }) => {
  const q = projetar(cam, p), D = DW * q.ppu;
  if (q.prof <= 0.05) return null;
  if (minAlt && 2.5 * D < minAlt && q.x > -200 && q.x < 1280) throw new Error(`[banho] Palito ${nome} com ${Math.round(2.5 * D)} px de altura (mínimo ${minAlt})`);
  return (<Svg>
    {sombra ? <SombraPalito x={q.x} y={q.y + 0.8 * D} w={0.95 * D} /> : null}
    <PalitoG x={q.x} y={q.y} D={D} tracoPx={14} maoPx={22} punhoPx={46} tufoMolhado={1} {...r} />
    {filhos ? filhos(q.x, q.y, D) : null}
  </Svg>);
};
/** altura (px) do Palito no mundo para a câmera (para validar ≥ 380/420 px) */
export const alturaPx = (cam: Cam, p: Vec3 = HIP) => 2.5 * DW * projetar(cam, p).ppu;

// ---------- expressões desta peça ----------
const N0 = EXPR.neutro;
/** E1 PELANDO-COÇANDO (quadro 0): olhos semicerrados, sobrancelhas em V suave, boca em linha ondulada */
export const E1: ExprPalito = { ...N0, palE: 0.46, palD: 0.5, pup: 0.78, oxE: 0.12, oxD: -0.1, oyE: 0.15, oyD: 0.15, sobE: -11, sobD: -13, syE: 0.018, syD: 0.022, sobC: 0.15, ond: 1, bw: 0.22, bs: -0.12, tuf: 0.2, olh: 0.15 };
/** E1 apertado (0,80 s): olhos espremem mais, bochecha mais vermelha (a cor é a prop `pele`) */
export const E1X: ExprPalito = { ...E1, palE: 0.64, palD: 0.7, espE: 0.18, espD: 0.22, sobE: -15, sobD: -17, syE: 0.03, syD: 0.034, bw: 0.24 };
/** reflexo do espelho: olhos fechados, vermelho */
export const FECHADO: ExprPalito = { ...E1, palE: 1, palD: 1, espE: 0.35, espD: 0.35, pup: 0.7 };
/** E3 DESCONFORTO: careta (dentes cerrados), um olho semicerrado, bochecha repuxada */
export const E3: ExprPalito = { ...N0, palE: 0.14, palD: 0.62, pup: 0.7, sobE: -8, sobD: 12, syE: -0.01, syD: 0.03, den: 0.8, bw: 0.24, bt: -6, boch: 0.7, oxE: 0.3, oxD: 0.3, oyE: 0.4, oyD: 0.4 };
/** E4 DESCANSADO: brilho nos olhos, sorriso largo, sobrancelhas levantadas (o E5 da ficha) */
export const E4: ExprPalito = { ...EXPR.E5, bw: 0.32 };
/** PRAZER: olhos fechados em arco ∩, sorrindo */
export const PRAZER: ExprPalito = { ...N0, palE: 1, palD: 1, arc: 1, arcC: -1, bs: 0.85, ba: 0.18, bw: 0.24, sobE: 4, sobD: 4, syE: -0.02, syD: -0.02 };
/** DÚVIDA: abre um olho e franze a testa */
export const DUVIDA: ExprPalito = { ...N0, palE: 0.08, palD: 1, pup: 0.85, oxE: 0.2, oyE: -0.1, sobE: -16, sobD: 8, syE: 0.02, syD: -0.02, bw: 0.14, bs: -0.3, bt: 8 };
export const RELAX: ExprPalito = { ...N0, palE: 0.4, palD: 0.4, bs: 0.4, bw: 0.2 };
export const mixE = mixExpr;
/** poses desta peça */
export const P_RELAX: PosePalito = { tr: 0, cab: 0, bE: [-12, -4], bD: [12, 4], pE: [-8, -4], pD: [8, 4] };
export const P_OMBROS: PosePalito = { tr: 0, cab: -7, bE: [-5, -1], bD: [5, 1], pE: [-8, -4], pD: [8, 4] };
export const P_ABRE: PosePalito = { tr: 0, cab: 0, bE: [-78, -100], bD: [78, 100], pE: [-12, -6], pD: [12, 6] };
export const mixPoseB = (a: PosePalito, b: PosePalito, k: number): PosePalito => ({ tr: mix(a.tr, b.tr, k), cab: mix(a.cab, b.cab, k), bE: [mix(a.bE[0], b.bE[0], k), mix(a.bE[1], b.bE[1], k)], bD: [mix(a.bD[0], b.bD[0], k), mix(a.bD[1], b.bD[1], k)], pE: [mix(a.pE[0], b.pE[0], k), mix(a.pE[1], b.pE[1], k)], pD: [mix(a.pD[0], b.pD[0], k), mix(a.pD[1], b.pD[1], k)] });
