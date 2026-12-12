// Peças comuns das cenas do Short "palito de dente" (60 fps): relógio do plano, curvas, câmera, camadas 3D (a sala de
// almoço desfocada atrás dos macros com a MESMA câmera = paralaxe de verdade), o Palito SENTADO no mundo 3D (recorte 2D que
// sempre olha para a câmera, escala pela distância, sombra de contato a 30%), o texto-gancho e os rótulos.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EXPR, PalitoG, SombraPalito, mixExpr, troca, type ExprPalito, type PalitoProps, type PosePalito } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, lente, m3, mix } from "../../kit/banho/base";
import { CenaPele } from "../../kit/pele/base";
import { CB, Mesa } from "../../kit/boca/base";
import { larguraTexto } from "../../kit/lib/texto";
import { useFontesProntas } from "../../kit";
import { FONTE_NANQUIM } from "../../fontes";
import { FPS, QI, TS, bezBat } from "./tempo";

export const PI = Math.PI;
export const lin = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** câmera e grandes movimentos: parte e chega com velocidade zero */
export const sua = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
export const sst = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * (3 - 2 * k); };
/** batida: 0→1 em q quadros com cubic-bezier(0.16, 1, 0.3, 1) (≥ 10 quadros) */
export const bat = (t: number, em: number, q = 14) => bezBat(c01((t - em) / (q / FPS)));
export const tr = (t: number, em: number, q = 14) => troca(t, em, q / FPS);
/** mola que parte do repouso, passa ~10% e assenta. `z` = amortecimento (0,8 padrão; 0,5 = mais elástica) */
export const mola = (t: number, em: number, dur = 0.6, z = 0.8) => { const x = (t - em) / dur; if (x <= 0) return 0; const w = 7, a = (5 * z) / 0.8; return 1 - Math.exp(-a * x) * (Math.cos(w * x) + (a / w) * Math.sin(w * x)); };
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
export const QuadroFixo = React.createContext<number | null>(null);
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };

// ---------- câmera ----------
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
export const avanca = (c: Cam, k: number): Cam => ({ ...c, pos: m3(c.pos, c.alvo, k) });
/** deriva lenta e viva da câmera (períodos que dividem 1980 quadros: 330 e 198) */
export const vivo = (c: Cam, t: number, a = 0.004): Cam => ({ ...c, pos: [c.pos[0] + a * Math.sin((2 * PI * t) / (330 / 60)), c.pos[1] + 0.6 * a * Math.sin((2 * PI * t) / (198 / 60) + 1), c.pos[2]] });
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
export const mixCamM = (a: Cam, b: Cam, k: number): Cam => ({ pos: m3(a.pos, b.pos, k), alvo: m3(a.alvo, b.alvo, k), fov: mix(a.fov ?? 30, b.fov ?? 30, k), rolagem: mix(a.rolagem ?? 0, b.rolagem ?? 0, k) });
export const camEsf = (c: Vec3, r: number, yaw: number, el: number, mm: number, rol = 0): Cam => camMM(esf(c, r, yaw, el), c, mm, rol);
/** câmera em órbita esférica interpolada (yaw/elevação/raio/alvo/lente), para órbitas de verdade nas transições */
export type Orb = { c: Vec3; r: number; yaw: number; el: number; mm: number; rol?: number };
export const mixOrb = (a: Orb, b: Orb, k: number): Cam => camEsf(m3(a.c, b.c, k), mix(a.r, b.r, k), mix(a.yaw, b.yaw, k), mix(a.el, b.el, k), mix(a.mm, b.mm, k), mix(a.rol ?? 0, b.rol ?? 0, k));
export const camOrb = (o: Orb): Cam => camEsf(o.c, o.r, o.yaw, o.el, o.mm, o.rol ?? 0);
export const graus = (g: number) => (g * PI) / 180;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg></AbsoluteFill>
);

// ---------- camadas ----------
/** os dentes ficam no mundo da sala de almoço em O_DENTES: a sala desfocada atrás dos macros usa a mesma câmera, deslocada */
export const O_DENTES: Vec3 = [0.02, 0.6, 0.62];
const desloca = (c: Cam, o: Vec3): Cam => ({ ...c, pos: [c.pos[0] + o[0], c.pos[1] + o[1], c.pos[2] + o[2]], alvo: [c.alvo[0] + o[0], c.alvo[1] + o[1], c.alvo[2] + o[2]] });
/** a sala de almoço desfocada (bokeh) atrás de um macro: 3D de verdade, borrado em CSS; `luz` escurece */
export const SalaDesfocada: React.FC<{ cam: Cam; t: number; borra?: number; luz?: number; dx?: number; children?: React.ReactNode }> = ({ cam, t, borra = 22, luz = 1, dx = 0, children }) => (
  <AbsoluteFill style={{ backgroundColor: "#3A2A1E" }}>
    <AbsoluteFill style={{ filter: `blur(${borra}px) brightness(${0.55 + 0.45 * luz})`, transform: `translateX(${dx}px) scale(1.06)` }}>
      <CenaPele cam={desloca(cam, O_DENTES)} alvo={[0, 0.5, 0]} area={1.2} chave={0.9} amb={1.0} rim={0.8} near={0.02} far={20}>
        <Mesa t={t} luz={luz} />
        {children ? <group position={O_DENTES}>{children}</group> : null}
      </CenaPele>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(20,10,6,0.45) 100%)" }} />
  </AbsoluteFill>
);
/** a luz macro de sempre (mesmos parâmetros em todos os macros), canvas transparente por cima do fundo */
export const Macro: React.FC<{ cam: Cam; alvo?: Vec3; children: React.ReactNode; near?: number; area?: number; luz?: number }> = ({ cam, alvo = [0, 0.05, 0], children, near = 0.005, area = 0.25, luz = 1 }) => (
  <CenaPele cam={cam} alvo={alvo} area={area} chave={0.95 * luz} amb={0.85 * luz} rim={1.35 * luz} near={near} far={30}>{children}</CenaPele>
);
/** escurecimento/clareamento suave da cena inteira (rampa de 8–12 quadros, nunca flash) */
export const Luz: React.FC<{ k: number }> = ({ k }) => (k >= 0.999 ? null : <AbsoluteFill style={{ backgroundColor: "#0B0604", opacity: 0.55 * (1 - k) }} />);

// ---------- o Palito sentado no mundo ----------
/** o Palito tem 1,0 m em pé: cabeça (diâmetro) DW = 0,4 m; sentado, o quadril fica no assento */
export const DW = 0.4;
export const ASSENTO = 0.644 * DW + 0.004;
export const cabecaDe = (hip: Vec3): Vec3 => [hip[0], hip[1] + 1.2 * DW, hip[2]];
export const bocaDe = (hip: Vec3): Vec3 => [hip[0], hip[1] + 1.2 * DW - 0.18 * DW, hip[2] + 0.05];
/** onde o Palito cai na tela: quadril (px), D (px) e a caixa dele (sentado: do tufo até os pés) */
export const palTela = (cam: Cam, hip: Vec3) => {
  const q = projetar(cam, hip), D = DW * q.ppu;
  return { x: q.x, y: q.y, D, prof: q.prof, hx: q.x, hy: q.y - 1.2 * D, caixa: { x0: q.x - 0.78 * D, x1: q.x + 0.78 * D, y0: q.y - 1.98 * D, y1: q.y + 0.68 * D } };
};
/** um ponto do mundo no sistema do desenho (em D, relativo ao centro da cabeça): alvo das mãos */
export const alvoDe = (cam: Cam, hip: Vec3, p: Vec3): [number, number] => { const s = palTela(cam, hip), q = projetar(cam, p); return [(q.x - s.hx) / s.D, (q.y - s.hy) / s.D]; };
export type PalSentP = Omit<PalitoProps, "x" | "y" | "D"> & { cam: Cam; hip: Vec3; nome?: string; minAlt?: number; inteiro?: boolean; faixa?: [number, number] };
export const POSE_LADO: PosePalito = { tr: 4, cab: 0, bE: [-16, 10], bD: [22, 40], pE: [78, 4], pD: [86, 8] };
export const PalSentado: React.FC<PalSentP> = ({ cam, hip, nome = "", minAlt = 0, inteiro = true, faixa, t = 0, ...r }) => {
  const s = palTela(cam, hip);
  if (s.prof <= 0.05) return null;
  const alt = s.caixa.y1 - s.caixa.y0;
  if (minAlt && alt < minAlt) throw new Error(`[palito] Palito ${nome} com ${Math.round(alt)} px (mínimo ${minAlt})`);
  if (inteiro && (s.caixa.x0 < 0 || s.caixa.x1 > 1080 || s.caixa.y0 < 0 || s.caixa.y1 > 1920)) throw new Error(`[palito] Palito ${nome} cortado pela borda (${Math.round(s.caixa.x0)}–${Math.round(s.caixa.x1)} × ${Math.round(s.caixa.y0)}–${Math.round(s.caixa.y1)})`);
  if (faixa && (s.caixa.y0 < faixa[0] || s.caixa.y1 > faixa[1])) throw new Error(`[palito] Palito ${nome} fora da faixa y ${faixa[0]}–${faixa[1]} (${Math.round(s.caixa.y0)}–${Math.round(s.caixa.y1)})`);
  return (<Svg>
    <SombraPalito x={s.x} y={s.y + 0.66 * s.D} w={0.95 * s.D} />
    <PalitoG x={s.x} y={s.y} D={s.D} t={t} tracoPx={Math.max(14, 0.054 * s.D)} maoPx={Math.max(22, 0.084 * s.D)} punhoPx={Math.max(46, 0.18 * s.D)} {...r} />
  </Svg>);
};

// ---------- o texto-gancho ----------
export const medeGancho = (l: [string, string], maxW = 820) => {
  const med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6);
  for (let tam = 120; tam >= 110; tam -= 2) for (let sx = 1; sx >= 0.679; sx -= 0.01) { const w = Math.max(med(l[0], tam), med(l[1], tam)) * sx; if (w <= maxW) return { tam, sx, w }; }
  throw new Error(`[palito] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
export const Y0_GANCHO = 272;
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: Y0_GANCHO, y1: Y0_GANCHO + 2 * g.tam * 1.06 + 40, w: Math.max(g.w + 64, 810) }; };
/** o texto-gancho: caixa #2A1C12 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~75% da largura, y 260–600 */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 10 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 64, 810), y0 = Y0_GANCHO;
  if (y0 < 260 || y0 + h > 600) throw new Error(`[palito] gancho fora de y 260–600 (${y0}–${Math.round(y0 + h)})`);
  const k = bezBat(c01((t - em) / (q / FPS))), op = c01(((t - em) * FPS + 1) / 4);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: op }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(42,28,18,0.85)" }} />
    <div style={{ position: "absolute", left: 540 - 1500, width: 3000, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${g.sx})`, transformOrigin: "1500px 0" }}>
      {linhas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};

// ---------- rótulos (um texto por vez; scale 0,9→1 em 10 quadros; ≤ 6 palavras) ----------
const ent = (t: number, em: number, q = 10) => troca(t, em, q / FPS);
const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));
export type Tom = "mant" | "coral" | "menta" | "germe";
const TOM: Record<Tom, [string, string, string]> = { mant: [CB.traco, CB.mant, CB.traco], coral: [CB.traco, CB.coral, CB.traco], menta: ["#0F3B2C", CB.menta, "#0F3B2C"], germe: ["#1F2E08", CB.germe, "#1F2E08"] };
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export const TEXTOS_OK = ["PALITO ESTRAGA A GENGIVA?", "DEPOIS DO ALMOÇO", "PONTA DURA", "ARRANHA A GENGIVA", "MICROFERIDA", "BACTÉRIAS ENTRAM", "GENGIVA INCHA", "LASCA PRESA", "COM O TEMPO", "RAIZ SEM ESMALTE", "SENSÍVEL", "O ESPAÇO AUMENTA", "CABE MAIS COMIDA", "PALITA MAIS", "O BURACO CRESCE", "FIO DENTAL", "ESMALTE", "RAIZ"];
/** caixa (px) de um rótulo centrado em y com o tamanho padrão */
export const caixaRot = (texto: string, y: number, tam0 = 84) => {
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 860 ? Math.floor((tam0 * 850) / w0) : tam0, h = tam * 1.0 + Math.round(tam * 0.16) + Math.round(tam * 0.2) + 2 * Math.max(4, Math.round(tam * 0.07));
  return { tam, w: mede(tam), y0: y - h / 2, y1: y + h / 2 };
};
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom }> = ({ x = 540, y, texto, tam: tam0 = 84, em, t, tom = "mant" }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  if (!TEXTOS_OK.includes(texto)) throw new Error(`[palito] texto fora da lista do pedido: ${texto}`);
  if (texto.split(/\s+/).length > 6) throw new Error(`[palito] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto)) throw new Error(`[palito] número na tela: ${texto}`);
  if (/virada|plot|pior vem/i.test(texto)) throw new Error(`[palito] meta-comentário proibido: ${texto}`);
  const { tam, w, y0, y1 } = caixaRot(texto, y, tam0);
  if (tam < 56) throw new Error(`[palito] rótulo "${texto}" precisa de ${tam} px para caber`);
  const xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (y0 < 260 || y1 > 600) throw new Error(`[palito] rótulo "${texto}" fora da zona A (y ${Math.round(y0)}–${Math.round(y1)})`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * ent(t, em, 10)})`, opacity: vis(t, em) }}>{texto}</div>;
};
export const Y_TXT = 430;
export const Rotulo: React.FC<{ t: number; em: number; texto: string; tom: Tom; mostra?: boolean }> = ({ t, em, texto, tom, mostra = true }) => (mostra ? <Rot texto={texto} em={em} t={t} tom={tom} y={Y_TXT} /> : null);
export { EXPR, mixExpr, troca, CB };
export type { ExprPalito, PosePalito };
