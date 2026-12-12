// Peças comuns das cenas do Short "mosquito" (60 fps): relógio do plano, curvas, câmera, o Palito DEITADO de barriga para
// cima na cama (recorte 2D girado −90°, escala pela distância, sombra de contato suave a 30%) com os pontos do mundo
// PRESOS ao desenho (o cotovelo onde o mosquito pousa), o texto-gancho (2 linhas) e os rótulos.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EXPR, PalitoG, mixExpr, troca, type ExprPalito, type PalitoProps, type PosePalito } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, lente, m3, mix, quatCam } from "../../kit/banho/base";
import { CM } from "../../kit/mosquito/base";
import { larguraTexto } from "../../kit/lib/texto";
import { useFontesProntas } from "../../kit";
import { FONTE_NANQUIM } from "../../fontes";
import { Svg } from "../banhoquente/desenho";
import { FPS, QI, TS, bezBat } from "./tempo";

export const PI = Math.PI;
export const lin = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** câmera e grandes movimentos: parte e chega com velocidade zero */
export const sua = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
export const sst = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * (3 - 2 * k); };
/** batida: 0→1 em q quadros com cubic-bezier(0.16, 1, 0.3, 1) (≥ 10 quadros) */
export const bat = (t: number, em: number, q = 14) => bezBat(c01((t - em) / (q / FPS)));
/** expressão/pose: 0→1 em q quadros (12–16) com cubic-bezier(0.16, 1, 0.3, 1) */
export const tr = (t: number, em: number, q = 14) => troca(t, em, q / FPS);
/** mola que parte do repouso, passa ~10% e assenta. `z` = amortecimento (0,8 padrão) */
export const mola = (t: number, em: number, dur = 0.6, z = 0.8) => { const x = (t - em) / dur; if (x <= 0) return 0; const w = 7, a = (5 * z) / 0.8; return 1 - Math.exp(-a * x) * (Math.cos(w * x) + (a / w) * Math.sin(w * x)); };
/** pulso 0→1→0 em `dur` */
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
/** quadro fixo (capas): dentro deste contexto as cenas leem este quadro em vez do quadro atual */
export const QuadroFixo = React.createContext<number | null>(null);
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };

// ---------- câmera ----------
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
/** avança a câmera `k` (fração da distância) na direção do alvo (dolly-in) */
export const avanca = (c: Cam, k: number): Cam => ({ ...c, pos: m3(c.pos, c.alvo, k) });
/** deriva lenta e viva da câmera (períodos que dividem 1620 quadros: 270 e 162): amplitude em m */
export const vivo = (c: Cam, t: number, a = 0.004): Cam => ({ ...c, pos: [c.pos[0] + a * Math.sin((2 * PI * t) / 4.5), c.pos[1] + 0.6 * a * Math.sin((2 * PI * t) / 2.7 + 1), c.pos[2]] });
/** posição de câmera em órbita esférica em volta de `centro` (yaw 0 = do lado +z; el + = de cima) */
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
export const mixCamM = (a: Cam, b: Cam, k: number): Cam => ({ pos: m3(a.pos, b.pos, k), alvo: m3(a.alvo, b.alvo, k), fov: mix(a.fov ?? 30, b.fov ?? 30, k), rolagem: mix(a.rolagem ?? 0, b.rolagem ?? 0, k) });
/** câmera em órbita interpolada em coordenadas esféricas (raio, yaw, elevação) em volta de um centro que também anda */
export const camEsf = (c: Vec3, r: number, yaw: number, el: number, mm: number): Cam => camMM(esf(c, r, yaw, el), c, mm);

// ---------- o Palito deitado ----------
const N0 = EXPR.neutro;
/** DORMINDO tranquilo: olhos em arco fechado, boca pequena e serena */
export const DORME: ExprPalito = { ...EXPR.E2, bw: 0.12, ba: 0.0, bs: 0.3, sobE: 2, sobD: 2 };
export const mixE = mixExpr;
/** DEITADO de barriga para cima (use com rot −90: cabeça à esquerda): pernas retas, braço esquerdo ao longo do corpo,
 *  braço direito dobrado com a mão apoiada sobre a barriga */
/** deitado de barriga para cima, o braço direito apoiado sobre a barriga (o antebraço deitado ao longo do corpo) */
export const POSE_DEITADO: PosePalito = { tr: 0, cab: 0, bE: [-6, -2], bD: [30, -8], pE: [-3, -1], pD: [3, 1] };
/** pontos do esqueleto (em D, relativos ao centro da cabeça, ANTES de girar): ombro, cotovelo e mão direitos */
export const esqueleto = (pose: PosePalito = POSE_DEITADO) => {
  const dir = (g: number): [number, number] => [Math.sin((g * PI) / 180), Math.cos((g * PI) / 180)];
  const om: [number, number] = [0, 0.6], j: [number, number] = [om[0] + 0.34 * dir(pose.bD[0])[0], om[1] + 0.34 * dir(pose.bD[0])[1]], m: [number, number] = [j[0] + 0.32 * dir(pose.bD[1])[0], j[1] + 0.32 * dir(pose.bD[1])[1]];
  return { om, j, m, peito: [0, 0.85] as [number, number] };
};
/** gira um ponto do desenho (em D) pelo `rot` do recorte (graus, sentido do SVG) */
export const gira = (p: [number, number], rot = -90): [number, number] => { const a = (rot * PI) / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
export const DW = 0.5;
export const cabecaPx = (cam: Cam, cab: Vec3, dw = DW) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: dw * q.ppu, prof: q.prof, ppu: q.ppu }; };
/** um ponto do mundo no sistema da POSE do Palito deitado (em D, relativo ao centro da cabeça, ANTES do giro de −90°):
 *  é o `alvoD` que leva a mão do recorte 2D até um objeto 3D (o braço creme no colchão), quadro a quadro */
export const alvoMundo = (cam: Cam, cab: Vec3, dw: number, p: Vec3): [number, number] => { const q = cabecaPx(cam, cab, dw), s = projetar(cam, p); return [-(s.y - q.y) / q.D, (s.x - q.x) / q.D]; };
/** ponto do mundo preso ao recorte: `rel` (em D, já girado, relativo ao centro da cabeça; x→direita, y→baixo na tela) */
export const noPalito = (cam: Cam, cab: Vec3, rel: [number, number], dw = DW, empurra = 0): Vec3 => {
  const q = quatCam(cam), R = new THREE.Vector3(1, 0, 0).applyQuaternion(q), U = new THREE.Vector3(0, 1, 0).applyQuaternion(q), F = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
  return [cab[0] + R.x * rel[0] * dw - U.x * rel[1] * dw - F.x * empurra, cab[1] + R.y * rel[0] * dw - U.y * rel[1] * dw - F.y * empurra, cab[2] + R.z * rel[0] * dw - U.z * rel[1] * dw - F.z * empurra];
};
/** caixa (px) do Palito deitado (rot −90) na tela */
export const caixaDeitado = (cam: Cam, cab: Vec3, dw = DW) => {
  const q = cabecaPx(cam, cab, dw), cantos = [[-0.62, -0.78], [0.62, -0.78], [-0.62, 2.04], [0.62, 2.04]].map((c) => gira(c as [number, number]));
  const xs = cantos.map((c) => q.x + c[0] * q.D), ys = cantos.map((c) => q.y + c[1] * q.D);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), D: q.D, comp: Math.max(...xs) - Math.min(...xs) };
};
type PalP = Omit<PalitoProps, "x" | "y" | "D" | "ancora" | "rot"> & { cam: Cam; cab: Vec3; minAlt?: number; nome?: string; sombra?: number; inteiro?: boolean; dw?: number; /** deslize 2D (px): o Palito sai de quadro inteiro, deslizando */ dx?: number };
/** o Palito recortado (2D) DEITADO (rot −90) com a CABEÇA no ponto `cab` do mundo; `inteiro` = lança erro se a borda cortar;
 *  `minAlt` = comprimento mínimo do corpo inteiro na tela (px) */
export const PalDeitado: React.FC<PalP> = ({ cam, cab, minAlt = 0, nome = "", sombra = 0.3, inteiro = true, dw = DW, pose = POSE_DEITADO, dx = 0, ...r }) => {
  const q = cabecaPx(cam, cab, dw), x = q.x + dx, y = q.y, D = q.D;
  if (q.prof <= 0.05) return null;
  const cx0 = caixaDeitado(cam, cab, dw), cx = { ...cx0, x0: cx0.x0 + dx, x1: cx0.x1 + dx };
  if (cx.x1 < 0) return null;
  if (minAlt && cx.comp < minAlt) throw new Error(`[mosq] Palito ${nome} com ${Math.round(cx.comp)} px (mínimo ${minAlt})`);
  if (inteiro && (cx.x0 < 0 || cx.x1 > 1080 || cx.y0 < 0 || cx.y1 > 1920)) throw new Error(`[mosq] Palito ${nome} cortado pela borda (${Math.round(cx.x0)}–${Math.round(cx.x1)} × ${Math.round(cx.y0)}–${Math.round(cx.y1)})`);
  return (<Svg>
    {sombra > 0 ? <ellipse cx={x + 1.0 * D} cy={y + 0.62 * D} rx={1.35 * D} ry={0.1 * D} fill="#000000" opacity={sombra} /> : null}
    <PalitoG x={x} y={y} D={D} rot={-90} ancora="cabeca" pose={pose} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punhoPx={Math.max(46, 0.18 * D)} {...r} />
  </Svg>);
};

// ---------- o texto-gancho ----------
/** 2 linhas fixas: o maior tamanho (120 → 110 px) e o aperto horizontal mínimo (≥ 0,68 sobre a Oswald bold) que cabem em ~80% da largura */
export const medeGancho = (l: [string, string], maxW = 880) => {
  const med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6);
  for (let tam = 120; tam >= 110; tam -= 2) for (let sx = 1; sx >= 0.679; sx -= 0.01) { const w = Math.max(med(l[0], tam), med(l[1], tam)) * sx; if (w <= maxW) return { tam, sx, w }; }
  throw new Error(`[mosq] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
export const Y0_GANCHO = 268;
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: Y0_GANCHO, y1: Y0_GANCHO + 2 * g.tam * 1.06 + 40 }; };
/** o texto-gancho: caixa #2A1C12 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~80% da largura, y 260–620 */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 10 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 64, 860), y0 = Y0_GANCHO;
  if (y0 < 260 || y0 + h > 620) throw new Error(`[mosq] gancho fora de y 260–620 (${y0}–${Math.round(y0 + h)})`);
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
export type Tom = "mant" | "coral" | "menta" | "claro";
const TOM: Record<Tom, [string, string, string]> = { mant: [CM.traco, CM.mant, CM.traco], coral: [CM.traco, CM.coral, CM.traco], menta: ["#0F3B2C", CM.menta, "#0F3B2C"], claro: [CM.traco, "#F6ECD2", CM.traco] };
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom }> = ({ x = 540, y, texto, tam: tam0 = 84, em, t, tom = "mant" }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  if (texto.split(/\s+/).length > 6) throw new Error(`[mosq] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto) && texto !== "6 AGULHAS") throw new Error(`[mosq] número na tela: ${texto}`);
  if (/virada|plot|maluca|espera/i.test(texto)) throw new Error(`[mosq] meta-comentário proibido: ${texto}`);
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 860 ? Math.floor((tam0 * 850) / w0) : tam0;
  if (tam < 56) throw new Error(`[mosq] rótulo "${texto}" precisa de ${tam} px para caber`);
  const w = mede(tam), xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (y < 250 + tam * 0.6 || y > 1130 - tam * 0.6) throw new Error(`[mosq] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * ent(t, em, 10)})`, opacity: vis(t, em) }}>{texto}</div>;
};
/** um texto por vez: [em, texto, tom, y] */
export const Rotulos: React.FC<{ t: number; lista: [number, string, Tom, number][]; mostra?: boolean }> = ({ t, lista, mostra = true }) => {
  const i = lista.reduce((a, l, k) => (l[0] <= t ? k : a), -1);
  if (i < 0 || !mostra) return null;
  const [em, texto, tom, y] = lista[i];
  return <Rot texto={texto} em={em} t={t} tom={tom} y={y} />;
};
export { EXPR, N0, troca };
export type { ExprPalito, PosePalito };
