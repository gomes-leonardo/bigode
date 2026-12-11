// Desenhos 2D por cima do 3D no Short "segurar o xixi": rótulo que estala (scale 0,9→1 em 10 quadros a 60 fps, uma família
// de fonte, a cor reservada no fundo da plaquinha), o texto-gancho (2 linhas fixas: SEGURAR O XIXI / FAZ MAL?), visto menta,
// halo coral e a gota de suor azul-céu (do banho quente).
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFontesProntas } from "../../kit";
import { PALITO, troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CX } from "../../kit/xixi/base";
import { c01 } from "../../kit/banho/base";
export { GotaRosto, Halo, Svg } from "../banhoquente/desenho";
export { Visto } from "../olho/desenho";

export const FPS = 60;
const T = PALITO.traco;
/** batida: 0→1 em q quadros (cubic-bezier(0.16, 1, 0.3, 1)) */
export const ent = (t: number, em: number, q = 12) => troca(t, em, q / FPS);
/** opacidade de quem entra: sobe em q quadros */
export const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));

// ---------- textos ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export type Tom = "claro" | "ambar" | "germe" | "coral" | "menta" | "mant" | "lilas";
/** [cor do texto, fundo, borda]: a cor reservada vai no fundo da plaquinha */
const TOM: Record<Tom, [string, string, string]> = {
  claro: [T, "#F6ECD2", T], ambar: [T, CX.ambar, T], germe: ["#1F2B0A", CX.germe, "#1F2B0A"], coral: [T, CX.coral, T],
  menta: ["#0F3B2C", CX.menta, "#0F3B2C"], mant: [T, CX.mant, T], lilas: ["#2A1D4A", CX.lilas, "#2A1D4A"],
};
/** os únicos números permitidos na tela (seção 7) */
const NUM_OK = ["ATÉ MEIO LITRO", "500 ML OU MAIS"];
/** rótulo: scale 0,9→1 em 10 quadros, opacidade em 4; medido (lança erro se não couber em x 60–940 ou y 250–1130) */
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom }> = ({ x = 500, y, texto, tam: tam0 = 84, em, t, tom = "claro" }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  if (texto.split(/\s+/).length > 6) throw new Error(`[xixi] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto) && !NUM_OK.includes(texto)) throw new Error(`[xixi] número fora dos permitidos: ${texto}`);
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 880 ? Math.floor((tam0 * 870) / w0) : tam0;
  if (tam < 56) throw new Error(`[xixi] rótulo "${texto}" precisa de ${tam} px para caber`);
  const w = mede(tam), xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (w > 880) throw new Error(`[xixi] rótulo "${texto}" com ${Math.round(w)} px não cabe na área segura`);
  if (y < 250 + tam * 0.6 || y > 1130 - tam * 0.6) throw new Error(`[xixi] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre (250–1130)`);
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
  throw new Error(`[xixi] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
/** o texto-gancho: caixa #2A1C12 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~80% da largura, y 260–620 */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 12 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 60, 864), y0 = 268;
  if (y0 < 260 || y0 + h > 620) throw new Error(`[xixi] gancho fora de y 260–620 (${y0}–${Math.round(y0 + h)})`);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * ent(t, em, q)})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: vis(t, em, 4) }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(42,28,18,0.85)" }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${g.sx})`, transformOrigin: "540px 0" }}>
      {linhas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};
/** caixa do gancho (para validar que não cobre os olhos) */
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: 268, y1: 268 + 2 * g.tam * 1.06 + 40 }; };
