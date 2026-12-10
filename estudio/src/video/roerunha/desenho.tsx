// Desenhos 2D por cima do 3D no Short "roer unha": rótulo que estala (scale 0,9→1 em 10 quadros a 60 fps, uma família de
// fonte), o texto-gancho (2 linhas fixas: ROER UNHA / FAZ MAL PRA VOCÊ?), a BOCA ROENDO do Palito (dentes cerrados pérola
// mordendo a unha marfim do polegar, com o fiapo), luz de TV no rosto, visto menta. Gota/mão/halo vêm do banho quente.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFontesProntas } from "../../kit";
import { PALITO, troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CU } from "../../kit/unha/base";
import { c01 } from "../../kit/banho/base";
export { GotaRosto, Halo, Mao, Svg } from "../banhoquente/desenho";
export { Visto } from "../olho/desenho";

export const FPS = 60;
const T = PALITO.traco;
/** batida: 0→1 em q quadros (cubic-bezier(0.16, 1, 0.3, 1)) */
export const ent = (t: number, em: number, q = 12) => troca(t, em, q / FPS);
/** opacidade de quem entra: sobe em q quadros */
export const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));

// ---------- textos ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export type Tom = "claro" | "germe" | "coral" | "ceu" | "menta" | "mant" | "ocre";
/** [cor do texto, fundo, borda]: a cor reservada vai no fundo da plaquinha */
const TOM: Record<Tom, [string, string, string]> = {
  claro: [T, "#F6ECD2", T], germe: ["#1F2B0A", CU.germe, "#1F2B0A"], coral: [T, CU.coral, T], ceu: ["#12324A", CU.ceu, "#12324A"],
  menta: ["#0F3B2C", CU.menta, "#0F3B2C"], mant: [T, CU.mant, T], ocre: [T, CU.ocre, T],
};
/** rótulo: scale 0,9→1 em 10 quadros, opacidade em 4; medido (lança erro se não couber em x 60–940 ou y 250–1130) */
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom }> = ({ x = 500, y, texto, tam: tam0 = 84, em, t, tom = "claro" }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  if (texto.split(/\s+/).length > 6) throw new Error(`[unha] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto) && !["2 DE CADA 3", "MENOS DE 1 EM 10"].includes(texto)) throw new Error(`[unha] número fora dos permitidos: ${texto}`);
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 880 ? Math.floor((tam0 * 870) / w0) : tam0;
  if (tam < 56) throw new Error(`[unha] rótulo "${texto}" precisa de ${tam} px para caber`);
  const w = mede(tam), xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (w > 880) throw new Error(`[unha] rótulo "${texto}" com ${Math.round(w)} px não cabe na área segura`);
  if (y < 250 + tam * 0.6 || y > 1130 - tam * 0.6) throw new Error(`[unha] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre (250–1130)`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * ent(t, em, 10)})`, opacity: vis(t, em) }}>{texto}</div>;
};
/** um texto por vez: a lista de [em, texto, tom, y] de um plano; cada um some quando o próximo entra */
export const Rotulos: React.FC<{ t: number; lista: [number, string, Tom, number][]; tam?: number; x?: number }> = ({ t, lista, tam, x }) => {
  const i = lista.reduce((a, l, k) => (l[0] <= t ? k : a), -1);
  if (i < 0) return null;
  const [em, texto, tom, y] = lista[i];
  return <Rot texto={texto} em={em} t={t} tom={tom} y={y} tam={tam} x={x} />;
};
/** o gancho em 2 linhas fixas: escolhe o maior tamanho (120 → 110 px) e o aperto horizontal mínimo (≥ 0,88) que cabem em 900 px */
export const medeGancho = (l: [string, string], maxW = 900) => {
  const med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6);
  for (let tam = 120; tam >= 110; tam -= 2) for (let sx = 1; sx >= 0.879; sx -= 0.01) { const w = Math.max(med(l[0], tam), med(l[1], tam)) * sx; if (w <= maxW) return { tam, sx, w }; }
  throw new Error(`[unha] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
/** o texto-gancho: caixa #2A1C12 a 85%, branco, bold condensada, 2 linhas 110–120 px, y 260–620 (não cobre os olhos) */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 12 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padX = 30, padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = g.w + 2 * padX, y0 = 268;
  if (y0 < 260 || y0 + h > 620) throw new Error(`[unha] gancho fora de y 260–620 (${y0}–${Math.round(y0 + h)})`);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * ent(t, em, q)})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: vis(t, em, 4) }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(42,28,18,0.85)" }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${g.sx})`, transformOrigin: "540px 0" }}>
      {linhas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};
/** caixa do gancho (para validar que não cobre os olhos) */
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: 268, y1: 268 + 2 * g.tam * 1.06 + 40 }; };

// ---------- a boca roendo (E1) ----------
export type RoendoP = {
  /** centro da cabeça (px) e diâmetro (px) */ x: number; y: number; D: number;
  /** visibilidade 0–1 (troca de expressão em 12–16 quadros) */ k: number;
  /** punho (px): de onde sai o polegar; `pol` 0–1 = o polegar chega na boca */ punho: [number, number]; pol: number;
  /** aperto da mandíbula 0–1 (estalo), fiapo [dx, dy, escala] em D */ aperto?: number; fiapo?: [number, number, number];
};
/** o polegar (traço marrom 22 px na escala da ficha) com a unha marfim #F5D9C9 ENTRE os dentes cerrados pérola */
export const BocaRoendo: React.FC<RoendoP> = ({ x, y, D, k, punho, pol, aperto = 0, fiapo }) => {
  if (k <= 0.005 && pol <= 0.005) return null;
  const mx = x + 0.012 * D, my = y + 0.225 * D, sw = Math.max(22, 0.052 * D);
  const tip: [number, number] = [punho[0] + (mx + 0.01 * D - punho[0]) * pol, punho[1] + (my - punho[1]) * pol];
  const ang = (Math.atan2(tip[1] - punho[1], tip[0] - punho[0]) * 180) / Math.PI;
  const wB = 0.34 * D, hD = 0.062 * D, gap = 0.028 * D * (1 - 0.35 * aperto), uw = 0.11 * D, uh = 0.085 * D;
  const dentes = (cy: number, sup: boolean) => (<g>
    <rect x={mx - wB / 2} y={cy - hD / 2} width={wB} height={hD} rx={hD * 0.42} fill={CU.perola} stroke={T} strokeWidth={Math.max(5, 0.009 * D)} />
    {[-0.3, -0.1, 0.1, 0.3].map((q) => <line key={q} x1={mx + q * wB} y1={cy - hD * 0.42} x2={mx + q * wB} y2={cy + hD * 0.42} stroke={T} strokeWidth={Math.max(3, 0.006 * D)} strokeLinecap="round" />)}
    <path d={`M ${mx - wB * 0.4} ${cy + (sup ? -1 : 1) * hD * 0.12} q ${wB * 0.05} ${(sup ? -1 : 1) * hD * 0.2} ${wB * 0.1} 0`} stroke="#FFFFFF" strokeWidth={Math.max(3, 0.006 * D)} fill="none" opacity={0.8} />
  </g>);
  return (<g opacity={1}>
    {/* a boca escura atrás (abertura mínima) */}
    <g opacity={k}><rect x={mx - wB / 2 - 0.01 * D} y={my - gap / 2 - hD * 0.6} width={wB + 0.02 * D} height={gap + hD * 1.2} rx={hD * 0.6} fill={T} /></g>
    <g opacity={k}>{dentes(my + gap / 2 + hD / 2, false)}</g>
    {/* o polegar e a unha: na frente dos dentes de baixo, a ponta da unha presa embaixo dos dentes de cima */}
    {pol > 0.005 ? (<g>
      <line x1={punho[0]} y1={punho[1]} x2={tip[0]} y2={tip[1]} stroke={T} strokeWidth={sw} strokeLinecap="round" />
      <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${ang + 90})`}><rect x={-uw / 2} y={-uh * 0.82} width={uw} height={uh} rx={uh * 0.34} fill={CU.unha} stroke={T} strokeWidth={Math.max(5, 0.008 * D)} /><path d={`M ${-uw * 0.28} ${-uh * 0.2} q ${uw * 0.28} ${-uh * 0.1} ${uw * 0.56} 0`} stroke="#FFF6EE" strokeWidth={Math.max(3, 0.006 * D)} fill="none" /></g>
    </g>) : null}
    <g opacity={k}>
      {dentes(my - gap / 2 - hD / 2, true)}
      {fiapo && fiapo[2] > 0.01 ? <g transform={`translate(${mx + fiapo[0] * D} ${my + fiapo[1] * D}) rotate(-28) scale(${fiapo[2]})`}><path d={`M 0 0 L ${0.07 * D} ${-0.012 * D} L ${0.074 * D} ${0.004 * D} L 0 ${0.012 * D} Z`} fill={CU.unha} stroke={T} strokeWidth={Math.max(4, 0.006 * D)} strokeLinejoin="round" /></g> : null}
    </g>
  </g>);
};
/** pedacinho de unha voando (2D, marfim com contorno) */
export const PedacoUnha: React.FC<{ x: number; y: number; s: number; rot: number }> = ({ x, y, s, rot }) => s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -30 -10 Q 0 -22 30 -10 L 26 8 Q 0 0 -26 8 Z" fill={CU.unha} stroke={T} strokeWidth={6} strokeLinejoin="round" /><path d="M -18 -9 Q 0 -15 18 -9" stroke="#FFF6EE" strokeWidth={3} fill="none" /></g>
);
/** luz de TV azul-céu no rosto: gradiente macio recortado na cabeça (intensidade `a`) */
export const LuzTVRosto: React.FC<{ x: number; y: number; D: number; a: number }> = ({ x, y, D, a }) => { const id = "tv" + React.useId().replace(/[^a-zA-Z0-9]/g, ""); return a <= 0.005 ? null : (<g>
  <defs><clipPath id={`${id}c`}><circle cx={x} cy={y} r={D / 2 - 2} /></clipPath><radialGradient id={`${id}g`} cx="0.35" cy="0.4" r="0.8"><stop offset="0" stopColor={CU.ceu} stopOpacity={0.65 * a} /><stop offset="0.6" stopColor={CU.ceu} stopOpacity={0.3 * a} /><stop offset="1" stopColor={CU.ceu} stopOpacity={0.08 * a} /></radialGradient></defs>
  <rect x={x - D / 2} y={y - D / 2} width={D} height={D} fill={`url(#${id}g)`} clipPath={`url(#${id}c)`} style={{ mixBlendMode: "multiply" }} />
</g>); };
