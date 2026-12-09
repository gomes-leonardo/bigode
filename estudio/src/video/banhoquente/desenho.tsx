// Desenhos 2D por cima do 3D no Short "banho quente": rótulo que estala (scale 0,9→1 em 10 quadros a 60 fps), gancho,
// cadeado (cor livre), halo, anel de timer, mão (antebraço + bolinha/punho/dedo/joinha/palma), gotas no rosto e o
// vapor que cruza a lente (2D, sobe e desce em ≥ 12 quadros: nunca um flash). Ícones prontos vêm de ../olho/desenho.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFontesProntas } from "../../kit";
import { PALITO, PunhoPalito, troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { COR, c01 } from "../../kit/banho/base";
export { Aneis, Interrog, Lagrima, Riscos, Seta, Visto } from "../olho/desenho";

export const FPS = 60;
const T = PALITO.traco;
/** batida: 0→1 em q quadros (cubic-bezier(0.16, 1, 0.3, 1)) */
export const ent = (t: number, em: number, q = 12) => troca(t, em, q / FPS);
/** opacidade de quem entra: sobe em q quadros */
export const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));

// ---------- textos ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export type Tom = "claro" | "escuro" | "coral" | "ceu" | "menta" | "mentaF" | "oleo";
const TOM: Record<Tom, [string, string, string]> = {
  claro: [T, "#F6ECD2", T], escuro: ["#FFFFFF", "rgba(42,28,18,0.9)", "#F3E6CF"], coral: [T, COR.coral, T], ceu: ["#12324A", COR.ceu, "#12324A"],
  menta: ["#0F3B2C", COR.menta, "#0F3B2C"], mentaF: [COR.menta, "rgba(42,28,18,0.82)", COR.menta], oleo: [T, COR.oleo, T],
};
/** rótulo: scale 0,9→1 em 10 quadros, opacidade em 4; medido (lança erro se não couber em x 60–940 ou y 250–1130) */
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom; ate?: number }> = ({ x = 500, y, texto, tam = 84, em, t, tom = "claro", ate = Infinity }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em || t >= ate) return null;
  if (texto.split(/\s+/).length > 6) throw new Error(`[banho] rótulo "${texto}" com mais de 6 palavras`);
  const w = larguraTexto(texto, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + tam * 0.76, xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (w > 880) throw new Error(`[banho] rótulo "${texto}" com ${Math.round(w)} px não cabe na área segura`);
  if (y < 250 + tam * 0.6 || y > 1130 - tam * 0.6) throw new Error(`[banho] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre (250–1130)`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * ent(t, em, 10)})`, opacity: vis(t, em) }}>{texto}</div>;
};
/** um texto por vez: a lista de [em, texto, tom, y] de um plano; cada um some quando o próximo entra */
export const Rotulos: React.FC<{ t: number; lista: [number, string, Tom, number][]; tam?: number }> = ({ t, lista, tam }) => {
  const i = lista.reduce((a, l, k) => (l[0] <= t ? k : a), -1);
  if (i < 0) return null;
  const [em, texto, tom, y] = lista[i];
  return <Rot texto={texto} em={em} t={t} tom={tom} y={y} tam={tam} />;
};
/** escolhe o tamanho do gancho (120 → 110 px; abaixo disso só se não couber) e a quebra em 2 linhas mais equilibrada */
/** largura de linha do gancho: Oswald 700 já condensada + aperto horizontal leve (SX) para caber 2 linhas a ≥110 px */
export const GANCHO_SX = 0.93;
export const medeGancho = (texto: string, maxW = 960) => {
  const p = texto.split(/\s+/), med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6) * GANCHO_SX;
  for (let tam = 120; tam >= 110; tam -= 2) {
    let melhor: { l: [string, string]; w: number } | null = null;
    for (let i = 1; i < p.length; i++) { const l: [string, string] = [p.slice(0, i).join(" "), p.slice(i).join(" ")], w = Math.max(med(l[0], tam), med(l[1], tam)); if (w <= maxW && (!melhor || w < melhor.w)) melhor = { l, w }; }
    if (melhor) return { tam, ...melhor };
  }
  throw new Error(`[banho] gancho "${texto}" não cabe em 2 linhas a 110–120 px`);
};
/** o texto-gancho: caixa #2A1C12 a 85%, branco, bold condensada, 2 linhas 110–120 px, y 260–620 */
export const Topo: React.FC<{ texto: string; em: number; t: number; q?: number }> = ({ texto, em, t, q = 10 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(texto), padX = 26, padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = g.w + 2 * padX, y0 = 272;
  if (y0 < 260 || y0 + h > 620) throw new Error(`[banho] gancho fora de y 260–620 (${y0}–${Math.round(y0 + h)})`);
  if (w > 1010) throw new Error(`[banho] caixa do gancho com ${Math.round(w)} px`);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * ent(t, em, q)})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: vis(t, em, 4) }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(42,28,18,0.85)" }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${GANCHO_SX})`, transformOrigin: "540px 0" }}>
      {g.l.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>;

// ---------- ícones ----------
/** cadeado (arco fecha com `k`), cor livre: menta = seguro, coral = trancado/alerta */
export const Cadeado: React.FC<{ x: number; y: number; s: number; k: number; o?: number; cor?: string }> = ({ x, y, s, k, o = 1, cor = COR.menta }) => o <= 0.01 ? null : (<g transform={`translate(${x} ${y}) scale(${s / 100})`} opacity={o}>
  {[22, 10].map((w, i) => <path key={w} d="M -28 -10 L -28 -46 Q -28 -78 0 -78 Q 28 -78 28 -46 L 28 -10" transform={`translate(0 ${-26 * (1 - k)})`} fill="none" stroke={i ? cor : T} strokeWidth={w} strokeLinecap="round" />)}
  <rect x={-48} y={-22} width={96} height={80} rx={14} fill={cor} stroke={T} strokeWidth={9} />
  <circle cx={0} cy={12} r={10} fill={T} /><rect x={-4} y={12} width={8} height={22} rx={3} fill={T} />
</g>);
/** anel de timer (menta) que fecha até `k` (0–1) em volta de (x,y) */
export const AnelTimer: React.FC<{ x: number; y: number; r: number; k: number; o?: number }> = ({ x, y, r, k, o = 1 }) => {
  if (o <= 0.01) return null; const a = Math.max(0.001, k) * 2 * Math.PI, x1 = x + r * Math.sin(a), y1 = y - r * Math.cos(a), grande = k > 0.5 ? 1 : 0;
  return (<g opacity={o}><circle cx={x} cy={y} r={r} fill="none" stroke={T} strokeOpacity={0.45} strokeWidth={30} />
    <path d={`M ${x} ${y - r} A ${r} ${r} 0 ${grande} 1 ${x1} ${y1}`} fill="none" stroke={T} strokeWidth={34} strokeLinecap="round" /><path d={`M ${x} ${y - r} A ${r} ${r} 0 ${grande} 1 ${x1} ${y1}`} fill="none" stroke={COR.menta} strokeWidth={20} strokeLinecap="round" /></g>);
};
/** gota azul-céu escorrendo no rosto (com rastro molhado) */
export const GotaRosto: React.FC<{ x: number; y: number; s: number; rastro?: number; o?: number }> = ({ x, y, s, rastro = 0, o = 1 }) => o <= 0.01 ? null : (<g opacity={o}>
  {rastro > 2 ? <line x1={x} y1={y - rastro} x2={x} y2={y - s * 0.4} stroke={COR.ceu} strokeOpacity={0.55} strokeWidth={s * 0.32} strokeLinecap="round" /> : null}
  <g transform={`translate(${x} ${y}) scale(${s / 40})`}><path d="M 0 -40 Q 28 -2 26 14 Q 22 38 0 38 Q -22 38 -26 14 Q -28 -2 0 -40 Z" fill={COR.ceu} stroke={T} strokeWidth={6} strokeLinejoin="round" /><ellipse cx={-8} cy={10} rx={6} ry={10} fill="#E4F4FF" opacity={0.9} /></g>
</g>);
/** gota coral (calor) para o calendário */
export const GotaCoral: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => k <= 0.01 ? null : (<g transform={`translate(${x} ${y}) scale(${(s / 40) * (0.85 + 0.15 * c01(k))})`} opacity={c01(k * 2.5)}><path d="M 0 -40 Q 28 -2 26 14 Q 22 38 0 38 Q -22 38 -26 14 Q -28 -2 0 -40 Z" fill={COR.coral} stroke={T} strokeWidth={7} strokeLinejoin="round" /><ellipse cx={-8} cy={10} rx={6} ry={10} fill="#FFE0D8" opacity={0.85} /></g>);
/** mão do Palito: antebraço (traço) de `de` até `a`, com a ponta em forma */
export const Mao: React.FC<{ de: [number, number]; a: [number, number]; forma?: "bola" | "punho" | "dedo" | "joinha" | "palma"; traco?: number; bola?: number; punho?: number; cor?: string }> = ({ de, a, forma = "bola", traco = 14, bola = 22, punho = 46, cor = T }) => {
  const L = Math.hypot(a[0] - de[0], a[1] - de[1]) || 1, d = [(a[0] - de[0]) / L, (a[1] - de[1]) / L], ang = Math.atan2(a[0] - de[0], a[1] - de[1]);
  return (<g>
    <line x1={de[0]} y1={de[1]} x2={a[0]} y2={a[1]} stroke={cor} strokeWidth={traco} strokeLinecap="round" />
    {forma === "punho" ? <PunhoPalito x={a[0]} y={a[1]} r={punho / 2} ang={ang} cor={cor} /> : null}
    {forma === "bola" ? <circle cx={a[0]} cy={a[1]} r={bola / 2} fill={cor} /> : null}
    {forma === "dedo" ? <><circle cx={a[0]} cy={a[1]} r={bola * 0.65} fill={cor} /><line x1={a[0]} y1={a[1]} x2={a[0] + d[0] * bola * 1.4} y2={a[1] + d[1] * bola * 1.4} stroke={cor} strokeWidth={bola * 0.55} strokeLinecap="round" /></> : null}
    {forma === "joinha" ? <><circle cx={a[0]} cy={a[1]} r={bola * 0.8} fill={cor} /><line x1={a[0]} y1={a[1] - bola * 0.5} x2={a[0]} y2={a[1] - bola * 1.7} stroke={cor} strokeWidth={bola * 0.6} strokeLinecap="round" /></> : null}
    {forma === "palma" ? <><circle cx={a[0]} cy={a[1]} r={bola * 0.9} fill={cor} />{[-34, -12, 10, 32, 70].map((g, i) => { const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180), u = [d[0] * c - d[1] * s, d[0] * s + d[1] * c], l = i === 4 ? bola * 1.0 : bola * 1.4; return <line key={i} x1={a[0] + u[0] * bola * 0.7} y1={a[1] + u[1] * bola * 0.7} x2={a[0] + u[0] * (bola * 0.7 + l)} y2={a[1] + u[1] * (bola * 0.7 + l)} stroke={cor} strokeWidth={bola * 0.42} strokeLinecap="round" />; })}</> : null}
  </g>);
};
/** halo atrás de algo (gradiente radial suave): sem brilho estourado, só cor */
export const Halo: React.FC<{ x: number; y: number; r: number; cor: string; a?: number }> = ({ x, y, r, cor, a = 0.5 }) => { const id = "h" + React.useId().replace(/[^a-zA-Z0-9]/g, ""); return a <= 0.01 ? null : (<g><defs><radialGradient id={id}><stop offset="0" stopColor={cor} stopOpacity={a} /><stop offset="0.55" stopColor={cor} stopOpacity={a * 0.45} /><stop offset="1" stopColor={cor} stopOpacity={0} /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>); };
/** nuvem de vapor que cruza a lente: `k` 0→1→0 (opacidade) e `x` desliza; blobs pérola macios */
export const VaporLente: React.FC<{ k: number; x: number; y?: number; s?: number }> = ({ k, x, y = 960, s = 1 }) => { const id = "v" + React.useId().replace(/[^a-zA-Z0-9]/g, ""); if (k <= 0.005) return null;
  const blobs: [number, number, number][] = [[0, 0, 520], [-330, -260, 380], [300, -220, 400], [-260, 300, 420], [320, 320, 380], [0, -480, 330], [0, 480, 350], [-520, 40, 300], [520, 0, 320]];
  return (<Svg><defs><radialGradient id={id}><stop offset="0" stopColor={COR.perola} stopOpacity={1} /><stop offset="0.5" stopColor={COR.perola} stopOpacity={0.55} /><stop offset="1" stopColor={COR.perola} stopOpacity={0} /></radialGradient></defs>
    <g opacity={k * 0.92} transform={`translate(${x} ${y}) scale(${s})`}>{blobs.map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill={`url(#${id})`} />)}</g></Svg>);
};
export { c01 };
