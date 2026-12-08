// Desenho 2D chapado do Short "coçar o olho": os cenários onde o PALITO aparece (fundo liso escuro-quente com halo, a
// mesa com o notebook) e os ícones (riscos de coceira, interrogação, calendário, germes SEM rosto, manchas, alerta,
// medidor de coceira, pano, gelo, pena, linhas de força, anéis, brilhos, lágrima). Formas simples, sem textura.
// Cores reservadas iguais às do 3D (pecas.tsx): azul-céu = água/frio; coral = dano/alerta; menta = ok; pérola = brilho.
import React from "react";
import { PALITO } from "../../kit/Palito";
import { CEU, CEU_L, CEU_S, CORAL, CORAL_L, MANT, MANT_L, MENTA, PEROLA, SUJO, SUJO_S } from "./pecas";

export const K = { fundo: "#1E140D", fundo2: "#2A1C12", parede: "#33231A", mesa: "#7A5236", mesaS: "#5A3B25", mesaL: "#8E6342", note: "#3B2A1F", noteS: "#2A1D14", tela: "#FFF0B8" } as const;
const T = PALITO.traco;
const PI = Math.PI;
export const Palco: React.FC<{ children: React.ReactNode; fundo?: string }> = ({ children, fundo = K.fundo }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, backgroundColor: fundo }}>{children}</svg>
);
/** câmera 2D: o ponto (cx, cy) do mundo cai em (540, py) com escala s; `f` = fator de parallax da camada */
export type Cam = { s: number; cx: number; cy: number; py?: number };
export const Camada: React.FC<{ cam: Cam; f?: number; children: React.ReactNode }> = ({ cam, f = 1, children }) => {
  const sf = 1 + (cam.s - 1) * f, x = 540 + (cam.cx - 540) * f, y = 960 + (cam.cy - 960) * f, py = 960 + ((cam.py ?? 960) - 960) * f;
  return <g transform={`translate(540 ${py}) scale(${sf}) translate(${-x} ${-y})`}>{children}</g>;
};
const useId = () => "od" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
/** fundo liso escuro-quente com halo (manteiga, azul-céu…) atrás do personagem */
export const Fundo: React.FC<{ hx: number; hy: number; r: number; cor?: string; a?: number }> = ({ hx, hy, r, cor = MANT, a = 0.34 }) => { const id = useId();
  return (<g>
    <defs><radialGradient id={id}><stop offset="0" stopColor={cor} stopOpacity={a} /><stop offset="0.45" stopColor={cor} stopOpacity={a * 0.42} /><stop offset="1" stopColor={cor} stopOpacity={0} /></radialGradient></defs>
    <rect x={-1200} y={-1200} width={3480} height={4320} fill={K.fundo} />
    <rect x={-1200} y={-1200} width={3480} height={1900} fill={K.parede} opacity={0.5} />
    <circle cx={hx} cy={hy} r={r} fill={`url(#${id})`} />
  </g>); };
/** fundo do close: escuro-quente com a luz manteiga entrando de lado (da esquerda) */
export const FundoClose: React.FC<{ s?: number; luz?: number; cor?: string }> = ({ s = 1, luz = 1, cor = MANT }) => { const id = useId();
  return (<g transform={`translate(540 960) scale(${s}) translate(-540 -960)`}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stopColor={cor} stopOpacity={0.34 * luz} /><stop offset="0.55" stopColor={cor} stopOpacity={0.06 * luz} /><stop offset="1" stopColor={cor} stopOpacity={0} /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill={K.fundo2} />
    <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id})`} />
    <polygon points="-400,-200 260,-400 1480,1700 1480,2320 600,2320" fill="#3A2718" opacity={0.45} />
  </g>); };
/** a mesa vista de lado (tampo em `y`, de x0 até x1) com o notebook aberto; `tela` = brilho da tela 0–1 */
export const Mesa: React.FC<{ x0: number; x1: number; y: number; note?: number; tela?: number }> = ({ x0, x1, y, note, tela = 1 }) => (<g>
  {note !== undefined ? (<g>
    <polygon points={`${note - 40},${y} ${note + 210},${y} ${note + 214},${y - 16} ${note - 36},${y - 16}`} fill={K.note} stroke={T} strokeWidth={8} strokeLinejoin="round" />
    <g transform={`translate(${note + 200} ${y - 14}) rotate(-14)`}><rect x={-26} y={-300} width={30} height={300} rx={8} fill={K.noteS} stroke={T} strokeWidth={8} /><rect x={-30} y={-292} width={10} height={284} rx={4} fill={K.tela} opacity={0.35 + 0.65 * tela} /></g>
    <polygon points={`${note + 150},${y - 300} ${note + 165},${y - 30} ${note - 520},${y + 120} ${note - 640},${y - 520}`} fill={MANT} opacity={0.11 * tela} />
  </g>) : null}
  <rect x={x0} y={y} width={x1 - x0} height={46} rx={10} fill={K.mesaL} stroke={T} strokeWidth={8} />
  <rect x={x0 + 40} y={y + 40} width={x1 - x0 - 80} height={900} fill={K.mesaS} />
</g>);
/** riscos de coceira em zigue-zague (coral) saindo de (x, y) para o lado `lado`; `k` 0–1 entra */
export const Riscos: React.FC<{ x: number; y: number; k: number; s?: number; lado?: number; n?: number; rot?: number }> = ({ x, y, k, s = 1, lado = -1, n = 3, rot = 0 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (0.6 + 0.4 * k)})`} opacity={Math.min(1, k * 2.5)}>
    {Array.from({ length: n }, (_, i) => { const a = ((-38 + (76 * i) / Math.max(1, n - 1)) * PI) / 180, ux = lado * Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, p = (d: number, w: number) => `${ux * d + vx * w},${uy * d + vy * w}`;
      const d = `M ${p(30, 0)} L ${p(52, 12)} L ${p(72, -12)} L ${p(92, 12)} L ${p(110, 0)}`;
      return <g key={i}><path d={d} fill="none" stroke={T} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={CORAL} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>; })}
  </g>);
/** ponto de interrogação (manteiga, contorno marrom) */
export const Interrog: React.FC<{ x: number; y: number; s: number; rot?: number; o?: number; cor?: string }> = ({ x, y, s, rot = 0, o = 1, cor = MANT }) => o <= 0.01 ? null : (
  <text x={0} y={0} transform={`translate(${x} ${y}) rotate(${rot})`} fontFamily="Oswald" fontWeight={700} fontSize={s} textAnchor="middle" dominantBaseline="central" fill={cor} stroke={T} strokeWidth={s * 0.07} paintOrder="stroke" opacity={o}>?</text>
);
/** visto (menta = ok) */
export const Visto: React.FC<{ x: number; y: number; s: number; k?: number; cor?: string; rot?: number }> = ({ x, y, s, k = 1, cor = MENTA, rot = -6 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(s / 100) * (0.9 + 0.1 * Math.min(1, k))})`} opacity={Math.min(1, k * 2.5)}><path d="M -44 4 L -12 38 L 48 -40" fill="none" stroke={T} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" /><path d="M -44 4 L -12 38 L 48 -40" fill="none" stroke={cor} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" /></g>);
/** X coral (carimbo) */
export const Xis: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(-8) scale(${(s / 100) * (1.25 - 0.25 * Math.min(1, k))})`} opacity={Math.min(1, k * 2.5)}>{[T, CORAL].map((c, i) => <g key={c} stroke={c} strokeWidth={i ? 22 : 38} strokeLinecap="round"><line x1={-42} y1={-42} x2={42} y2={42} /><line x1={42} y1={-42} x2={-42} y2={42} /></g>)}</g>);
/** calendário simples (sem números): `vira` 0–n = páginas viradas (a fração anima a folha subindo); `dias` = quadradinhos marcados (menta); `x` carimbo */
export const Calendario: React.FC<{ x: number; y: number; w: number; vira?: number; dias?: number[]; diasK?: number[]; o?: number; rot?: number }> = ({ x, y, w, vira = 0, dias = [], diasK = [], o = 1, rot = 0 }) => { const h = w * 1.05, f = vira % 1, n = Math.floor(vira);
  const folha = (k: number, sombra = false) => (<g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.07} fill={sombra ? "#D9CBB0" : "#F3E9D6"} stroke={T} strokeWidth={9} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.22} rx={w * 0.07} fill={CORAL_L} opacity={0.0} />
    <rect x={-w / 2 + 5} y={-h / 2 + 5} width={w - 10} height={h * 0.2} rx={w * 0.05} fill="#B9805A" />
    {Array.from({ length: 12 }, (_, i) => { const cx = -w / 2 + w * (0.17 + 0.22 * (i % 4)), cy = -h / 2 + h * (0.38 + 0.19 * Math.floor(i / 4)), m = dias.indexOf(i), km = m >= 0 ? (diasK[m] ?? 1) : 0;
      return <g key={i}><rect x={cx - w * 0.08} y={cy - w * 0.065} width={w * 0.16} height={w * 0.13} rx={w * 0.03} fill={km > 0.01 ? MENTA : "#DCCDB2"} opacity={km > 0.01 ? Math.min(1, 0.3 + km) : 1} stroke={km > 0.01 ? T : "none"} strokeWidth={km > 0.01 ? 4 : 0} />{km > 0.5 ? <path d={`M ${cx - w * 0.04} ${cy} l ${w * 0.03} ${w * 0.03} l ${w * 0.05} ${-w * 0.06}`} fill="none" stroke={T} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}</g>; })}
    {[-0.25, 0.25].map((q) => <rect key={q} x={q * w - 7} y={-h / 2 - 18} width={14} height={36} rx={7} fill={T} />)}
    {k > 0 ? null : null}
  </g>);
  void n;
  return o <= 0.01 ? null : (<g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <g transform={`translate(${w * 0.05} ${h * 0.04})`}>{folha(0, true)}</g>
    {folha(0)}
    {f > 0.001 ? <g transform={`translate(0 ${-h / 2}) scale(1 ${Math.cos(f * PI * 0.92)}) translate(0 ${h / 2})`} opacity={1 - f * 0.6}>{folha(0)}</g> : null}
  </g>); };
/** folha solta voando (página arrancada) */
export const Folha: React.FC<{ x: number; y: number; w: number; rot: number; o?: number }> = ({ x, y, w, rot, o = 1 }) => o <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}><rect x={-w / 2} y={-w * 0.52} width={w} height={w * 1.05} rx={w * 0.07} fill="#F3E9D6" stroke={T} strokeWidth={8} /><rect x={-w / 2 + 5} y={-w * 0.52 + 5} width={w - 10} height={w * 0.2} rx={w * 0.05} fill="#B9805A" /></g>);
/** germe: bolinha coral de contorno com pontinhas (SEM rosto) */
export const Germe: React.FC<{ x: number; y: number; r: number; o?: number; giro?: number }> = ({ x, y, r, o = 1, giro = 0 }) => { if (o <= 0.01) return null; const n = 9, pts = Array.from({ length: n * 2 }, (_, i) => { const a = (i * PI) / n + giro, q = i % 2 ? r * 0.86 : r * 1.12; return `${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)}`; }).join(" ");
  return (<g transform={`translate(${x} ${y})`} opacity={o}><polygon points={pts} fill="none" stroke={T} strokeWidth={r * 0.42} strokeLinejoin="round" /><polygon points={pts} fill={CORAL} fillOpacity={0.22} stroke={CORAL} strokeWidth={r * 0.2} strokeLinejoin="round" /><circle cx={0} cy={0} r={r * 0.3} fill={CORAL} opacity={0.75} /></g>); };
/** mancha de sujeira (marrom/ocre escuro); `esc` 0–1 escurece */
export const Mancha: React.FC<{ x: number; y: number; r: number; k?: number; esc?: number; sem?: number }> = ({ x, y, r, k = 1, esc = 0, sem = 0 }) => { if (k <= 0.01) return null; const n = 10, pts = Array.from({ length: n }, (_, i) => { const a = (2 * PI * i) / n, q = r * (0.78 + 0.3 * Math.abs(Math.sin(i * 2.3 + sem * 1.7))); return `${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)}`; }).join(" ");
  return <g transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * Math.min(1.15, k)})`} opacity={Math.min(1, k * 2.5)}><polygon points={pts} fill={esc > 0.5 ? SUJO_S : SUJO} stroke={T} strokeWidth={5} strokeLinejoin="round" />{esc > 0.01 ? <polygon points={pts} fill={SUJO_S} opacity={esc} transform="scale(0.98)" /> : null}<circle cx={-r * 0.25} cy={-r * 0.22} r={r * 0.18} fill="#8A6A44" opacity={0.6 * (1 - esc)} /></g>; };
/** nuvem de poeira marrom em volta de um ponto (`k` 0–1 abre e some) */
export const Poeira: React.FC<{ x: number; y: number; r: number; k: number; t: number; n?: number; cor?: string }> = ({ x, y, r, k, t, n = 14, cor = "#8A6A44" }) => k <= 0.01 ? null : (
  <g opacity={Math.min(1, k * 3) * (1 - Math.max(0, k - 0.7) / 0.3)}>{Array.from({ length: n }, (_, i) => { const a = i * 2.4 + 0.3 * Math.sin(t * 2 + i), q = r * (0.6 + 0.5 * ((i * 37) % 10) / 10) * (0.7 + 0.5 * k); return <circle key={i} cx={x + Math.cos(a) * q} cy={y + Math.sin(a) * q - 30 * k} r={5 + (i % 4) * 3} fill={cor} opacity={0.75} />; })}</g>);
/** triângulo de alerta coral com "!" */
export const Alerta: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${(s / 100) * (0.9 + 0.1 * Math.min(1, k))})`} opacity={Math.min(1, k * 2.5)}><path d="M 0 -58 L 58 46 L -58 46 Z" fill={CORAL} stroke={T} strokeWidth={14} strokeLinejoin="round" /><rect x={-7} y={-24} width={14} height={42} rx={7} fill={T} /><circle cx={0} cy={32} r={8} fill={T} /></g>);
/** medidor de COCEIRA: termômetro vertical simples, sem números; `nivel` 0–3 degraus cheios (coral) */
export const Medidor: React.FC<{ x: number; y: number; h: number; nivel: number; k?: number; brilho?: number }> = ({ x, y, h, nivel, k = 1, brilho = 0 }) => { if (k <= 0.01) return null; const w = 96, top = y - h / 2, base = y + h / 2 - w * 0.2, hc = (h - w * 1.1) * Math.min(1, nivel / 3);
  return (<g transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * Math.min(1, k)}) translate(${-x} ${-y})`} opacity={Math.min(1, k * 2.5)}>
    <rect x={x - w / 2} y={top} width={w} height={h - w * 0.55} rx={w / 2} fill="#3A2A20" stroke={T} strokeWidth={14} /><circle cx={x} cy={base} r={w * 0.82} fill="#3A2A20" stroke={T} strokeWidth={14} />
    <circle cx={x} cy={base} r={w * 0.62} fill={CORAL} /><rect x={x - w * 0.27} y={base - w * 0.4 - hc} width={w * 0.54} height={hc + w * 0.45} rx={w * 0.27} fill={CORAL} />
    {[1, 2].map((i) => <line key={i} x1={x + w * 0.5} y1={base - w * 0.4 - ((h - w * 1.1) * i) / 3} x2={x + w * 0.85} y2={base - w * 0.4 - ((h - w * 1.1) * i) / 3} stroke={T} strokeWidth={10} strokeLinecap="round" />)}
    {brilho > 0.01 ? <circle cx={x} cy={top + w * 0.4} r={w * (0.7 + 0.5 * brilho)} fill={CORAL} opacity={0.25 * (1 - brilho)} /> : null}
  </g>); };
/** pano dobrado azul-céu (frio e limpo) */
export const Pano: React.FC<{ x: number; y: number; w: number; rot?: number; o?: number }> = ({ x, y, w, rot = 0, o = 1 }) => o <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-w / 2} y={-w * 0.24} width={w} height={w * 0.48} rx={w * 0.1} fill={CEU} stroke={T} strokeWidth={10} />
    <path d={`M ${-w / 2 + 14} ${w * 0.02} Q 0 ${w * 0.1} ${w / 2 - 14} ${w * 0.02}`} fill="none" stroke={CEU_S} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
    <rect x={-w * 0.38} y={-w * 0.17} width={w * 0.5} height={w * 0.07} rx={w * 0.035} fill={CEU_L} opacity={0.8} />
  </g>);
/** cristal de gelo (estrelinha de 6 pontas pérola-azulada) */
export const Cristal: React.FC<{ x: number; y: number; s: number; k?: number; rot?: number }> = ({ x, y, s, k = 1, rot = 0 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(s / 40) * (0.6 + 0.4 * Math.min(1, k))})`} opacity={Math.min(1, k * 2.5)} stroke={CEU_L} strokeWidth={6} strokeLinecap="round">
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-40} x2={0} y2={40} /><line x1={0} y1={-26} x2={-10} y2={-36} /><line x1={0} y1={-26} x2={10} y2={-36} /><line x1={0} y1={26} x2={-10} y2={36} /><line x1={0} y1={26} x2={10} y2={36} /></g>)}
  </g>);
/** brilho de 4 pontas (pérola) */
export const Estrela: React.FC<{ x: number; y: number; s: number; o?: number; cor?: string }> = ({ x, y, s, o = 1, cor = PEROLA }) => o <= 0.01 ? null : (
  <path transform={`translate(${x} ${y}) scale(${s / 40})`} d="M 0 -40 Q 6 -6 40 0 Q 6 6 0 40 Q -6 6 -40 0 Q -6 -6 0 -40 Z" fill={cor} opacity={o} />);
/** pena pérola */
export const Pena: React.FC<{ x: number; y: number; s: number; rot?: number; o?: number }> = ({ x, y, s, rot = 0, o = 1 }) => o <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 100})`} opacity={o}>
    <path d="M 0 -95 Q 42 -40 26 30 Q 12 70 0 92 Q -12 70 -26 30 Q -42 -40 0 -95 Z" fill={PEROLA} stroke={T} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 0 -80 L 0 100" stroke={T} strokeWidth={7} strokeLinecap="round" />
    {[-50, -20, 10, 40].map((q) => <g key={q}><path d={`M 0 ${q} L 22 ${q - 16}`} stroke="#B8C6E6" strokeWidth={5} strokeLinecap="round" /><path d={`M 0 ${q} L -22 ${q - 16}`} stroke="#B8C6E6" strokeWidth={5} strokeLinecap="round" /></g>)}
  </g>);
/** linhas de força radiais (coral) em volta de (x, y); `k` 0–1 abre e some */
export const Forca: React.FC<{ x: number; y: number; r: number; k: number; n?: number; a0?: number; arco?: number }> = ({ x, y, r, k, n = 7, a0 = -150, arco = 300 }) => k <= 0.01 || k >= 1 ? null : (
  <g opacity={1 - Math.max(0, k - 0.6) / 0.4}>{Array.from({ length: n }, (_, i) => { const a = ((a0 + (arco * i) / (n - 1)) * PI) / 180, r1 = r * (1 + 0.25 * k), r2 = r1 + r * (0.3 + 0.2 * (i % 2)); return <g key={i}><line x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2} stroke={T} strokeWidth={18} strokeLinecap="round" /><line x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2} stroke={CORAL} strokeWidth={9} strokeLinecap="round" /></g>; })}</g>);
/** anéis concêntricos pérola saindo de (x, y) */
export const Aneis: React.FC<{ x: number; y: number; r: number; k: number; n?: number }> = ({ x, y, r, k, n = 3 }) => k <= 0.01 ? null : (
  <g>{Array.from({ length: n }, (_, i) => { const q = k * 1.4 - i * 0.2; if (q <= 0 || q >= 1) return null; return <circle key={i} cx={x} cy={y} r={r * (0.4 + q)} fill="none" stroke={PEROLA} strokeWidth={10 * (1 - q) + 2} opacity={(1 - q) * 0.95} />; })}</g>);
/** lágrima azul-céu (gota com contorno) */
export const Lagrima: React.FC<{ x: number; y: number; s: number; o?: number; alonga?: number }> = ({ x, y, s, o = 1, alonga = 0 }) => o <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s / 40} ${(s / 40) * (1 + 0.35 * alonga)})`} opacity={o}><path d="M 0 -40 Q 28 -2 26 14 Q 22 38 0 38 Q -22 38 -26 14 Q -28 -2 0 -40 Z" fill={CEU} stroke={T} strokeWidth={7} strokeLinejoin="round" /><ellipse cx={-8} cy={10} rx={6} ry={10} fill={CEU_L} opacity={0.9} /></g>);
/** seta (coral) de (x0,y0) para (x1,y1) */
export const Seta: React.FC<{ x0: number; y0: number; x1: number; y1: number; e?: number; cor?: string; o?: number }> = ({ x0, y0, x1, y1, e = 40, cor = CORAL, o = 1 }) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / PI, c = e * 1.9;
  return L < 4 || o <= 0.01 ? null : (<g transform={`translate(${x0} ${y0}) rotate(${a})`} opacity={o}><g stroke={T} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" fill={cor}><rect x={0} y={-e / 2} width={Math.max(4, L - c + 4)} height={e} rx={e / 2} /><polygon points={`${L},0 ${L - c},${-e * 1.25} ${L - c},${e * 1.25}`} /></g><rect x={e / 2} y={-e / 2 + 5} width={Math.max(4, L - c - e / 2 + 8)} height={e - 10} fill={cor} /></g>); };
export const corMant = MANT, corMantL = MANT_L;
