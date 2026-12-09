// Desenhos 2D do Short "segurar espirro" que não existem no "coçar o olho": cartas de vidro, tampa, cadeado, selo
// CASO REAL, livro, tímpano mini, seta curva pérola, mão em pinça / ok / cotovelo para os closes (unidade px).
// O resto (fundo, halo, riscos, interrogação, visto, X, calendário, anéis, gota, seta) vem de ../olho/desenho.
import React from "react";
import { PALITO } from "../../kit/Palito";
import { CORAL, MENTA, PEROLA } from "../olho/pecas";
export { Aneis, Calendario, Camada, Fundo, FundoClose, Interrog, K, Lagrima, Mesa, Palco, Riscos, Seta, Visto, Xis, type Cam } from "../olho/desenho";

const T = PALITO.traco, PI = Math.PI;
const useId = () => "es" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
/** carta de vidro (frente/verso). `vira` 0 = verso, 1 = frente (gira em torno do eixo vertical) */
export const Carta: React.FC<{ x: number; y: number; w: number; vira: number; frente: React.ReactNode; rot?: number; o?: number }> = ({ x, y, w, vira, frente, rot = 0, o = 1 }) => {
  const id = useId(), h = w * 1.42, c = Math.cos(PI * vira), mostra = c < 0;
  return o <= 0.01 ? null : (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.max(0.02, Math.abs(c))} 1)`} opacity={o}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF4DC" stopOpacity={0.95} /><stop offset="0.5" stopColor="#E9D2A8" stopOpacity={0.85} /><stop offset="1" stopColor="#C99A5C" stopOpacity={0.9} /></linearGradient></defs>
    <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={w * 0.1} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.1} fill={`url(#${id})`} stroke={T} strokeWidth={9} />
    <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={w * 0.07} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={5} />
    {mostra ? <g transform={`scale(${-1} 1)`}><g transform="scale(-1 1)">{frente}</g></g> : <g opacity={0.5}>{[-1, 0, 1].map((i) => <circle key={i} cx={i * w * 0.2} cy={0} r={w * 0.06} fill="#B07A3A" />)}</g>}
    <path d={`M ${-w / 2 + 20} ${-h / 2 + 30} Q ${-w / 2 + 30} ${-h / 4} ${-w / 2 + 22} ${0}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={8} strokeLinecap="round" />
  </g>);
};
/** silhueta: mão em pinça (2 bolinhas + punho + antebraço) */
export const SilPinca: React.FC<{ s: number }> = ({ s }) => (<g transform={`scale(${s / 100})`}>
  <line x1={30} y1={70} x2={0} y2={10} stroke={T} strokeWidth={14} strokeLinecap="round" /><circle cx={0} cy={10} r={16} fill={T} />
  <line x1={0} y1={10} x2={-18} y2={-22} stroke={T} strokeWidth={10} strokeLinecap="round" /><line x1={0} y1={10} x2={18} y2={-22} stroke={T} strokeWidth={10} strokeLinecap="round" />
  <circle cx={-18} cy={-24} r={11} fill={T} /><circle cx={18} cy={-24} r={11} fill={T} /></g>);
/** tampa de vidro (campânula baixa) */
export const Tampa: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 1 }) => { const id = useId(); return o <= 0.01 ? null : (<g transform={`translate(${x} ${y})`} opacity={o}>
  <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6E2" stopOpacity={0.55} /><stop offset="1" stopColor="#E9D2A8" stopOpacity={0.25} /></linearGradient></defs>
  <path d={`M ${-w / 2} 0 L ${-w / 2} ${-w * 0.42} Q ${-w / 2} ${-w * 0.62} ${-w * 0.3} ${-w * 0.62} L ${w * 0.3} ${-w * 0.62} Q ${w / 2} ${-w * 0.62} ${w / 2} ${-w * 0.42} L ${w / 2} 0 Z`} fill={`url(#${id})`} stroke={T} strokeWidth={9} strokeLinejoin="round" />
  <rect x={-w * 0.08} y={-w * 0.7} width={w * 0.16} height={w * 0.1} rx={w * 0.03} fill="#E9D2A8" stroke={T} strokeWidth={8} />
  <path d={`M ${-w / 2 + 26} ${-w * 0.45} Q ${-w / 2 + 30} ${-w * 0.25} ${-w / 2 + 26} ${-w * 0.1}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={9} strokeLinecap="round" />
</g>); };
/** cadeado coral (arco fecha com `k`) */
export const Cadeado: React.FC<{ x: number; y: number; s: number; k: number; o?: number }> = ({ x, y, s, k, o = 1 }) => o <= 0.01 ? null : (<g transform={`translate(${x} ${y}) scale(${s / 100})`} opacity={o}>
  <path d={`M -28 ${-10 - 26 * (1 - k)} L -28 -46 Q -28 -78 0 -78 Q 28 -78 28 -46 L 28 ${-10}`} transform={`translate(0 ${-22 * (1 - k)})`} fill="none" stroke={T} strokeWidth={22} strokeLinecap="round" />
  <path d={`M -28 ${-10 - 26 * (1 - k)} L -28 -46 Q -28 -78 0 -78 Q 28 -78 28 -46 L 28 ${-10}`} transform={`translate(0 ${-22 * (1 - k)})`} fill="none" stroke={CORAL} strokeWidth={10} strokeLinecap="round" />
  <rect x={-48} y={-22} width={96} height={80} rx={14} fill={CORAL} stroke={T} strokeWidth={9} />
  <circle cx={0} cy={12} r={10} fill={T} /><rect x={-4} y={12} width={8} height={22} rx={3} fill={T} />
</g>);
/** selo CASO REAL (carimbo coral, inclinado) */
export const Selo: React.FC<{ x: number; y: number; s: number; k: number; texto?: string }> = ({ x, y, s, k, texto = "CASO REAL" }) => k <= 0.01 ? null : (<g transform={`translate(${x} ${y}) rotate(-10) scale(${(s / 100) * (1.3 - 0.3 * Math.min(1, k))})`} opacity={Math.min(1, k * 2.5)}>
  <rect x={-150} y={-44} width={300} height={88} rx={16} fill="#2A1C12" fillOpacity={0.55} stroke={CORAL} strokeWidth={10} />
  <rect x={-138} y={-32} width={276} height={64} rx={10} fill="none" stroke={CORAL} strokeWidth={4} />
  <text x={0} y={4} fontFamily="Oswald" fontWeight={700} fontSize={50} textAnchor="middle" dominantBaseline="central" fill={CORAL} letterSpacing="2">{texto}</text>
</g>);
/** livro aberto (os colegas lendo na biblioteca); `pag` 0–1 = uma página virando */
export const Livro: React.FC<{ x: number; y: number; w: number; pag?: number; rot?: number }> = ({ x, y, w, pag = 0, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
  <path d={`M ${-w / 2} 0 L 0 ${w * 0.08} L ${w / 2} 0 L ${w / 2} ${-w * 0.5} L 0 ${-w * 0.42} L ${-w / 2} ${-w * 0.5} Z`} fill="#F3E9D6" stroke={T} strokeWidth={7} strokeLinejoin="round" />
  <line x1={0} y1={-w * 0.42} x2={0} y2={w * 0.08} stroke={T} strokeWidth={5} />
  {pag > 0.01 && pag < 0.99 ? <path d={`M 0 ${-w * 0.42} L ${(w / 2) * Math.cos(PI * pag)} ${-w * 0.5 - Math.sin(PI * pag) * w * 0.12} L ${(w / 2) * Math.cos(PI * pag)} ${-Math.sin(PI * pag) * w * 0.1} L 0 ${w * 0.08} Z`} fill="#FFF8EA" stroke={T} strokeWidth={6} strokeLinejoin="round" /> : null}
</g>);
/** tímpano de vidro mini (disco pérola com brilho), intacto */
export const TimpanoMini: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => { const id = useId(); return o <= 0.01 ? null : (<g transform={`translate(${x} ${y})`} opacity={o}>
  <defs><radialGradient id={id} cx="0.4" cy="0.35"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} /><stop offset="0.6" stopColor="#F3E6CF" stopOpacity={0.75} /><stop offset="1" stopColor="#C9B48C" stopOpacity={0.8} /></radialGradient></defs>
  <ellipse cx={0} cy={0} rx={r} ry={r * 0.96} fill={`url(#${id})`} stroke={T} strokeWidth={8} />
  <ellipse cx={0} cy={0} rx={r * 0.72} ry={r * 0.68} fill="none" stroke={PEROLA} strokeWidth={5} opacity={0.8} />
  <path d={`M ${-r * 0.5} ${-r * 0.45} Q ${-r * 0.2} ${-r * 0.72} ${r * 0.15} ${-r * 0.62}`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
</g>); };
/** seta curva pérola (caminho livre do ar): arco de (x0,y0) até (x1,y1) passando por (cx,cy), desenhada até `k` */
export const SetaCurva: React.FC<{ x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; k: number; cor?: string; e?: number }> = ({ x0, y0, cx, cy, x1, y1, k, cor = PEROLA, e = 16 }) => { if (k <= 0.01) return null;
  const n = 24, pts = Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * k; return [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1]; });
  const [ax, ay] = pts[n], [bx, by] = pts[n - 2], a = Math.atan2(ay - by, ax - bx), d = pts.map((p) => p.join(",")).join(" ");
  return (<g><polyline points={d} fill="none" stroke={T} strokeWidth={e + 12} strokeLinecap="round" strokeLinejoin="round" /><polyline points={d} fill="none" stroke={cor} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" />
    <g transform={`translate(${ax} ${ay}) rotate(${(a * 180) / PI})`}><polygon points={`${e * 1.6},0 ${-e * 0.8},${-e * 1.4} ${-e * 0.8},${e * 1.4}`} fill={cor} stroke={T} strokeWidth={7} strokeLinejoin="round" /></g></g>); };
/** a mão em PINÇA do close (polegar e indicador nas laterais do nariz; o antebraço vem de baixo à direita) */
export const PincaClose: React.FC<{ x: number; y: number; D: number; t: number; abre?: number }> = ({ x, y, D, t, abre = 0 }) => {
  const tr = 1.5 * Math.sin(t * 47), r = 0.042 * D, g = 0.058 * D * (1 + 0.6 * abre), kx = x + 0.07 * D, ky = y + 0.1 * D, sw = 0.054 * D;
  return (<g>
    <line x1={kx} y1={ky} x2={x + 0.55 * D} y2={y + 1.25 * D} stroke={T} strokeWidth={sw} strokeLinecap="round" />
    <line x1={kx} y1={ky} x2={x - g + tr} y2={y} stroke={T} strokeWidth={0.03 * D} strokeLinecap="round" /><line x1={kx} y1={ky} x2={x + g - tr} y2={y} stroke={T} strokeWidth={0.03 * D} strokeLinecap="round" />
    <circle cx={kx} cy={ky} r={r * 1.3} fill={T} /><circle cx={x - g + tr} cy={y} r={r} fill={T} /><circle cx={x + g - tr} cy={y} r={r} fill={T} />
  </g>); };
/** sinal de OK (círculo de polegar e indicador + 3 dedos) */
export const OkClose: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => k <= 0.01 ? null : (<g transform={`translate(${x} ${y}) scale(${(s / 100) * (0.85 + 0.15 * Math.min(1, k))})`} opacity={Math.min(1, k * 2.5)}>
  <line x1={30} y1={150} x2={10} y2={30} stroke={T} strokeWidth={28} strokeLinecap="round" />
  <circle cx={0} cy={0} r={34} fill="none" stroke={T} strokeWidth={20} /><circle cx={6} cy={18} r={26} fill={T} />
  {[0, 1, 2].map((i) => <line key={i} x1={20 + i * 12} y1={-6 - i * 4} x2={38 + i * 16} y2={-62 - i * 2} stroke={T} strokeWidth={16} strokeLinecap="round" />)}
</g>);
/** visto + texto menta: nada — vistos vêm de ../olho/desenho */
export const cores2D = { CORAL, MENTA, PEROLA };
