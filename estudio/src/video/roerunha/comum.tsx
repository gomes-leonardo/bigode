// Peças comuns das cenas do Short "roer unha" (60 fps): relógio do plano, curvas, o Palito posto no mundo 3D (recorte 2D
// com escala pela distância e sombra de contato) e as expressões travadas desta peça (E1 ROENDO, OLHAR VIDRADO, E3).
import React from "react";
import { useCurrentFrame } from "remotion";
import { EXPR, PalitoG, POSE, SombraPalito, mixExpr, troca, type ExprPalito, type PalitoProps, type PosePalito } from "../../kit/Palito";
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
export const mola = (t: number, em: number, dur = 0.6, z = 0.8) => { const x = (t - em) / dur; if (x <= 0) return 0; const w = 7, a = 5 * z / 0.8; return 1 - Math.exp(-a * x) * (Math.cos(w * x) + (a / w) * Math.sin(w * x)); };
/** pulso 0→1→0 em `dur` */
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const f = useCurrentFrame(), t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };

// ---------- o Palito no mundo (sala do sofá) ----------
/** diâmetro da cabeça no mundo (m); quadril sentado no sofá; centro da cabeça */
export const DW = 0.5, HIP: Vec3 = [0.05, 0.5, 0.12], CABECA: Vec3 = [HIP[0], HIP[1] + 1.2 * DW, HIP[2]];
type PalMundoP = Omit<PalitoProps, "x" | "y" | "D" | "ancora"> & { cam: Cam; minAlt?: number; nome?: string; sombra?: boolean; filhos?: (x: number, y: number, D: number) => React.ReactNode; inteiro?: boolean };
/** o Palito recortado (2D) com a cabeça no ponto CABECA: escala pela distância, sombra de contato no assento */
export const PalMundo: React.FC<PalMundoP> = ({ cam, minAlt = 0, nome = "", sombra = true, filhos, inteiro = false, ...r }) => {
  const q = projetar(cam, CABECA), D = DW * q.ppu, h = projetar(cam, HIP);
  if (q.prof <= 0.05) return null;
  if (minAlt && 2.2 * D < minAlt) throw new Error(`[unha] Palito ${nome} com ${Math.round(2.2 * D)} px de altura (mínimo ${minAlt})`);
  if (inteiro) { const topo = q.y - 0.75 * D, pe = q.y + 2.1 * D, xe = q.x - 0.75 * D, xd = q.x + 0.75 * D; if (topo < 0 || pe > 1920 || xe < 0 || xd > 1080) throw new Error(`[unha] Palito ${nome} cortado pela borda (${Math.round(xe)}–${Math.round(xd)} × ${Math.round(topo)}–${Math.round(pe)})`); }
  return (<Svg>
    {sombra ? <SombraPalito x={h.x} y={h.y + 0.08 * D} w={1.1 * D} /> : null}
    <PalitoG x={q.x} y={q.y} D={D} ancora="cabeca" tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punhoPx={Math.max(46, 0.18 * D)} punho="D" pose={P_SENTADO} {...r} />
    {filhos ? filhos(q.x, q.y, D) : null}
  </Svg>);
};
/** altura (px) do Palito sentado (topo do tufo aos pés) para a câmera */
export const alturaPx = (cam: Cam) => 2.2 * DW * projetar(cam, CABECA).ppu;

// ---------- expressões desta peça ----------
const N0 = EXPR.neutro;
/** E1 ROENDO (quadro 0): olhos arregalados com pupilas pequenas olhando para a própria mão, sobrancelhas altas em arco (a boca é a BocaRoendo) */
export const E1: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.18, pup: 0.46, oxE: 0.18, oyE: 0.5, oxD: 0.02, oyD: 0.5, sobE: -5, sobD: -5, syE: -0.06, syD: -0.06, sobC: 1, bw: 0.12, bs: 0, tuf: 0.5 };
/** E1 se dá conta (0,75 s): sobrancelhas sobem mais, olhos arregalam */
export const E1X: ExprPalito = { ...E1, abre: 1.3, pup: 0.36, syE: -0.085, syD: -0.085, sobE: -9, sobD: -9, tuf: 0.8 };
/** OLHAR VIDRADO: olhos abertos parados na frente, pupilas médias, boca em linha reta relaxada */
export const VIDRADO: ExprPalito = { ...N0, palE: 0.2, palD: 0.2, pup: 0.68, sobE: 2, sobD: 2, syE: 0.005, syD: 0.005, bw: 0.17, ba: 0, bs: 0 };
/** E3 SURPRESA: olhos bem abertos com ponto de brilho, sobrancelhas levantadas */
export const E3: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.2, pup: 0.72, bri: 1, sobE: -4, sobD: -4, syE: -0.075, syD: -0.075, sobC: 0.8, bw: 0.1, ba: 0.55, bs: 0 };
export const mixE = mixExpr;
/** sentado no sofá, de frente: coxas abertas, canelas para baixo; braço esquerdo no colo */
export const P_SENTADO: PosePalito = { ...POSE.sentado, bE: [-24, 30], bD: [24, -20] };
export const mixPoseB = (a: PosePalito, b: PosePalito, k: number): PosePalito => ({ tr: mix(a.tr, b.tr, k), cab: mix(a.cab, b.cab, k), bE: [mix(a.bE[0], b.bE[0], k), mix(a.bE[1], b.bE[1], k)], bD: [mix(a.bD[0], b.bD[0], k), mix(a.bD[1], b.bD[1], k)], pE: [mix(a.pE[0], b.pE[0], k), mix(a.pE[1], b.pE[1], k)], pD: [mix(a.pD[0], b.pD[0], k), mix(a.pD[1], b.pD[1], k)] });
/** caminho da mão direita (em D, relativo ao centro da cabeça): joelho → peito → queixo → punho do quadro 0 */
export const MAO = { joelho: [0.36, 1.42] as [number, number], peito: [0.2, 0.86] as [number, number], queixo: [0.16, 0.52] as [number, number], boca: [0.3, 0.4] as [number, number] };
export const caminhoMao = (k: number): [number, number] => {
  // k 0 → joelho, 0,5 → peito, 1 → queixo (curva suave)
  const a = MAO.joelho, b = MAO.peito, c = MAO.queixo, u = c01(k);
  const p = (x: number, y: number, z: number) => (1 - u) * (1 - u) * x + 2 * u * (1 - u) * y + u * u * z;
  return [p(a[0], b[0] + 0.12, c[0]), p(a[1], b[1], c[1])];
};
