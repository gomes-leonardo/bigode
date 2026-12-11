// Textos 2D do Short "pelo encravado": rótulo que estala (scale 0,9→1 em 10 quadros, uma família de fonte, a cor reservada
// no fundo da plaquinha: coral = dor/alerta, menta = ok, creme = neutro). Um texto por vez, ≤ 6 palavras, sem números.
import React from "react";
import { useFontesProntas } from "../../kit";
import { PALITO, troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { c01 } from "../../kit/banho/base";
import { CP } from "../../kit/pele/base";
import { FPS } from "./tempo";
export { Svg } from "../banhoquente/desenho";

const T = PALITO.traco;
export const ent = (t: number, em: number, q = 12) => troca(t, em, q / FPS);
const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export type Tom = "claro" | "coral" | "menta";
const TOM: Record<Tom, [string, string, string]> = { claro: [T, "#F6ECD2", T], coral: [T, CP.coral, T], menta: ["#0F3B2C", CP.menta, "#0F3B2C"] };
/** rótulo: scale 0,9→1 em 10 quadros (opacidade em 4); lança erro se não couber em x 60–940 / y 250–1130 */
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom }> = ({ x = 540, y, texto, tam: tam0 = 84, em, t, tom = "claro" }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  if (texto.split(/\s+/).length > 6) throw new Error(`[pelo] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto)) throw new Error(`[pelo] número na tela: ${texto}`);
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 860 ? Math.floor((tam0 * 850) / w0) : tam0;
  if (tam < 56) throw new Error(`[pelo] rótulo "${texto}" precisa de ${tam} px para caber`);
  const w = mede(tam), xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (y < 250 + tam * 0.6 || y > 1130 - tam * 0.6) throw new Error(`[pelo] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * ent(t, em, 10)})`, opacity: vis(t, em) }}>{texto}</div>;
};
/** um texto por vez: [em, texto, tom, y] */
export const Rotulos: React.FC<{ t: number; lista: [number, string, Tom, number][]; mostra?: boolean }> = ({ t, lista, mostra = true }) => {
  const i = lista.reduce((a, l, k) => (l[0] <= t ? k : a), -1);
  if (i < 0 || !mostra) return null;
  const [em, texto, tom, y] = lista[i];
  return <Rot texto={texto} em={em} t={t} tom={tom} y={y} />;
};
