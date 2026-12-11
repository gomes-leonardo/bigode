// Peças comuns das cenas do Short "dormir de lado" (60 fps): relógio do plano, curvas, o Palito posto no mundo 3D (recorte 2D
// com escala pela distância, sombra de contato a 30%): DEITADO DE LADO (o mesmo desenho girado 90°, cabeça no travesseiro,
// mão sob a cabeça) e SENTADO na beira da cama; as expressões travadas desta peça (E1 ACORDADO DOLORIDO, E2 DOLORIDO
// sentado, DORMINDO SERENO) e o FANTASMA azul-céu (silhueta do Palito).
import React from "react";
import { useCurrentFrame } from "remotion";
import { EXPR, PalitoG, mixExpr, troca, type ExprPalito, type PalitoProps, type PosePalito } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, mix } from "../../kit/banho/base";
import { CS, DW } from "../../kit/sono/base";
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

// ---------- expressões desta peça ----------
const N0 = EXPR.neutro;
/** E1 ACORDADO DOLORIDO (quadro 0): olhos arregalados e cansados, olheiras azul-noite, sobrancelhas tortas, boca em linha ondulada */
export const E1: ExprPalito = { ...N0, palE: 0.1, palD: 0.14, abre: 1.16, pup: 0.5, oxE: 0.1, oxD: 0.1, sobE: 17, sobD: -9, syE: -0.04, syD: 0.0, sobC: 0.1, bw: 0.22, ba: 0, bs: -0.15, ond: 1, olh: 1, tuf: 0.2 };
/** E1 arregalando mais (0,75 s): as sobrancelhas tortas sobem */
export const E1X: ExprPalito = { ...E1, palE: 0.02, palD: 0.05, abre: 1.3, pup: 0.4, syE: -0.075, syD: -0.035, sobE: 21, sobD: -5 };
/** E2 DOLORIDO sentado: olhos meio fechados, boca torta */
export const E2: ExprPalito = { ...N0, palE: 0.48, palD: 0.56, pup: 0.75, oyE: 0.2, oyD: 0.2, sobE: 13, sobD: 17, syE: 0.0, syD: 0.01, bw: 0.19, ba: 0.12, bs: -0.45, bt: -11, bk: 0.7, olh: 0.7 };
/** DORMINDO SERENO: olhos fechados em arco, boca em linha relaxada */
export const SERENO: ExprPalito = { ...EXPR.E2, bw: 0.13, ba: 0.0, bs: 0.25, sobE: 3, sobD: 3 };
/** acordado tranquilo (antes de apagar a luz) */
export const CALMO: ExprPalito = { ...N0, palE: 0.3, palD: 0.3, pup: 0.85, bw: 0.15, bs: 0.2, olh: 0.3 };
export const mixE = mixExpr;
const m2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export const mixPoseB = (a: PosePalito, b: PosePalito, k: number): PosePalito => ({ tr: mix(a.tr, b.tr, k), cab: mix(a.cab, b.cab, k), bE: m2(a.bE, b.bE, k), bD: m2(a.bD, b.bD, k), pE: m2(a.pE, b.pE, k), pD: m2(a.pD, b.pD, k) });
/** DEITADO DE LADO (use com rot −90: cabeça para a esquerda): joelhos levemente dobrados, braço de cima ao longo do corpo */
export const POSE_LADO: PosePalito = { tr: 0, cab: 0, bE: [-60, 30], bD: [10, 4], pE: [-30, 6], pD: [-20, 14] };
/** SENTADO na beira da cama, de frente */
export const POSE_SENTADO: PosePalito = { tr: 0, cab: 10, bE: [-18, 6], bD: [18, -6], pE: [-58, -6], pD: [58, 6] };
/** a mão de baixo sob a cabeça (alvo em D, relativo ao centro da cabeça, antes de girar) */
export const MAO_SOB: [number, number] = [-0.52, 0.12];

// ---------- o Palito no mundo ----------
export const cabecaPx = (cam: Cam, cab: Vec3) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: DW * q.ppu, prof: q.prof }; };
type PalCamaP = Omit<PalitoProps, "x" | "y" | "D" | "ancora" | "rot"> & {
  cam: Cam; cab: Vec3; rot?: number; minAlt?: number; nome?: string; sombra?: number; inteiro?: boolean;
  /** virar 0–1: o recorte gira em volta do eixo do corpo (escala perpendicular cos(πk); passa a meio e fica espelhado) */ virar?: number;
  /** fantasma (silhueta azul-céu) e opacidade */ fantasma?: boolean; op?: number;
  filhos?: (x: number, y: number, D: number) => React.ReactNode; dxy?: [number, number];
};
/** o Palito recortado (2D) com a CABEÇA no ponto `cab` do mundo; `rot` −90 = deitado de lado com a cabeça à esquerda */
export const PalCama: React.FC<PalCamaP> = ({ cam, cab, rot = -90, minAlt = 0, nome = "", sombra = 0.3, inteiro = false, virar = 0, fantasma = false, op = 1, filhos, dxy = [0, 0], ...r }) => {
  const q = cabecaPx(cam, cab), x = q.x + dxy[0] * q.D, y = q.y + dxy[1] * q.D, D = q.D, id = "fp" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (q.prof <= 0.05) return null;
  if (minAlt && 2.5 * D < minAlt) throw new Error(`[lado] Palito ${nome} com ${Math.round(2.5 * D)} px (mínimo ${minAlt})`);
  if (inteiro) {
    const a = (rot * PI) / 180, cs = Math.cos(a), sn = Math.sin(a), cantos = [[-0.78, -0.8], [0.78, -0.8], [-0.78, 2.1], [0.78, 2.1]].map(([u, v]) => [x + D * (u * cs - v * sn), y + D * (u * sn + v * cs)]);
    const xs = cantos.map((c) => c[0]), ys = cantos.map((c) => c[1]);
    if (Math.min(...xs) < 0 || Math.max(...xs) > 1080 || Math.min(...ys) < 0 || Math.max(...ys) > 1920) throw new Error(`[lado] Palito ${nome} cortado pela borda (${Math.round(Math.min(...xs))}–${Math.round(Math.max(...xs))} × ${Math.round(Math.min(...ys))}–${Math.round(Math.max(...ys))})`);
  }
  const sp = Math.cos(PI * c01(virar)), spS = Math.sign(sp || 1) * Math.max(0.12, Math.abs(sp));
  const a = (rot * PI) / 180, sx = x + Math.sin(-a) * 0 + 1.05 * D * -Math.sin(a), sy = y + 1.05 * D * Math.cos(a);
  return (<Svg>
    {fantasma ? <defs><filter id={id} x="-0.5" y="-0.5" width="2" height="2"><feFlood floodColor={CS.ceu} result="c" /><feComposite in="c" in2="SourceAlpha" operator="in" result="s" /><feGaussianBlur in="s" stdDeviation={Math.max(1.5, D * 0.012)} /></filter></defs> : null}
    {sombra > 0 && !fantasma ? <ellipse cx={sx} cy={sy + 0.42 * D * Math.abs(Math.sin(a))} rx={Math.abs(Math.sin(a)) * 1.15 * D + Math.abs(Math.cos(a)) * 0.5 * D} ry={0.1 * D} fill="#000000" opacity={sombra} /> : null}
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${spS} 1) rotate(${-rot}) translate(${-x} ${-y})`} filter={fantasma ? `url(#${id})` : undefined} opacity={op}>
      <PalitoG x={x} y={y} D={D} rot={rot} ancora="cabeca" tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punhoPx={Math.max(46, 0.18 * D)} corOlheira="#2B3C66" {...r} />
    </g>
    {filhos ? filhos(x, y, D) : null}
  </Svg>);
};
export { EXPR, troca };
export type { ExprPalito, PosePalito };
