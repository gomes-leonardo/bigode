// Peças comuns das cenas do Short "pelo encravado" (60 fps): relógio do plano, curvas, câmera, o Palito SENTADO na borda
// da banheira com uma perna esticada (recorte 2D com escala pela distância e sombra de contato a 30%) e os pontos do mundo
// PRESOS ao recorte (a mão, a canela): calculados a cada quadro pela câmera do quadro, então o que está na mão/canela
// acompanha o desenho sempre. O texto-gancho (2 linhas) e o azulejo azul-petróleo desfocado (bokeh) do fundo dos macros.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EXPR, PalitoG, mixExpr, troca, type ExprPalito, type PalitoProps, type PosePalito } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, lente, m3, mix, quatCam } from "../../kit/banho/base";
import { CP, PER, onda } from "../../kit/pele/base";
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
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
/** quadro fixo (capas): dentro deste contexto as cenas leem este quadro em vez do quadro atual */
export const QuadroFixo = React.createContext<number | null>(null);
export const useP = (n: number) => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };

// ---------- câmera ----------
/** câmera olhando de `pos` para `alvo` com lente de `mm` */
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
/** avança a câmera `k` (fração da distância) na direção do alvo (dolly-in) */
export const avanca = (c: Cam, k: number): Cam => ({ ...c, pos: m3(c.pos, c.alvo, k) });
/** deriva lenta e viva da câmera (períodos que dividem 1590 quadros): amplitude em m */
export const vivo = (c: Cam, t: number, a = 0.004): Cam => ({ ...c, pos: [c.pos[0] + a * onda(t, PER.p265), c.pos[1] + 0.6 * a * onda(t, PER.p159, 1), c.pos[2]] });
/** posição de câmera em órbita esférica em volta de `centro` (yaw 0 = do lado +z; el + = de cima) */
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
export const mixCamM = (a: Cam, b: Cam, k: number): Cam => ({ pos: m3(a.pos, b.pos, k), alvo: m3(a.alvo, b.alvo, k), fov: mix(a.fov ?? 30, b.fov ?? 30, k), rolagem: mix(a.rolagem ?? 0, b.rolagem ?? 0, k) });

// ---------- expressões e poses desta peça ----------
const N0 = EXPR.neutro;
/** atento (raspando): olhos abertos olhando para baixo-direita, boca em linha */
export const ATENTO: ExprPalito = { ...N0, palE: 0.2, palD: 0.2, pup: 0.85, oxE: 0.18, oxD: 0.18, oyE: 0.22, oyD: 0.22, sobE: -4, sobD: -4, bw: 0.15, bs: 0.05 };
/** sobrancelhas levantadas (pinça): olhos abertos, olhando para a canela */
export const LEVANTA: ExprPalito = { ...ATENTO, palE: 0.05, palD: 0.05, abre: 1.1, sobE: 16, sobD: 16, syE: -0.05, syD: -0.05, bw: 0.12, ba: 0.08, bs: 0 };
/** desconfiado (lupa): uma sobrancelha levantada */
export const DESCONFIA: ExprPalito = { ...ATENTO, palE: 0.1, palD: 0.32, sobE: 18, sobD: -8, syE: -0.06, syD: 0.01, bw: 0.14, bs: -0.1, bt: -6 };
export const DESCONFIA2: ExprPalito = { ...DESCONFIA, palE: 0.02, sobE: 24, syE: -0.09, sobD: 4, syD: -0.03 };
export const mixE = mixExpr;
/** SENTADO na borda da banheira com a perna direita ESTICADA ao longo da borda (para +x) e a esquerda caída */
export const POSE_RASPA: PosePalito = { tr: 4, cab: 14, bE: [-22, 10], bD: [40, 70], pE: [8, -2], pD: [86, 90] };
/** a canela esticada (em D, relativo ao centro da cabeça; o quadril fica em [0, 1.2]) */
export const canela = (u: number, pose: PosePalito = POSE_RASPA): [number, number] => {
  const d = (g: number): [number, number] => [Math.sin((g * PI) / 180), Math.cos((g * PI) / 180)];
  const j: [number, number] = [0.4 * d(pose.pD[0])[0], 1.2 + 0.4 * d(pose.pD[0])[1]], q = d(pose.pD[1]);
  return [j[0] + 0.4 * u * q[0], j[1] + 0.4 * u * q[1]];
};

// ---------- o Palito no mundo ----------
/** diâmetro da cabeça do Palito no mundo (m): a maquete do banheiro tem 1 m ≈ 2 cabeças */
export const DW = 0.5;
export const cabecaPx = (cam: Cam, cab: Vec3, dw = DW) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: dw * q.ppu, prof: q.prof, ppu: q.ppu }; };
/** ponto do mundo preso ao recorte: `rel` (em D, relativo ao centro da cabeça, x→direita, y→baixo na tela) */
export const noPalito = (cam: Cam, cab: Vec3, rel: [number, number], dw = DW, empurra = 0): Vec3 => {
  const q = quatCam(cam), R = new THREE.Vector3(1, 0, 0).applyQuaternion(q), U = new THREE.Vector3(0, 1, 0).applyQuaternion(q), F = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
  return [cab[0] + R.x * rel[0] * dw - U.x * rel[1] * dw - F.x * empurra, cab[1] + R.y * rel[0] * dw - U.y * rel[1] * dw - F.y * empurra, cab[2] + R.z * rel[0] * dw - U.z * rel[1] * dw - F.z * empurra];
};
/** caixa do Palito na tela (px) para checar se está inteiro */
export const caixaPalito = (cam: Cam, cab: Vec3, pose: PosePalito, dw = DW) => {
  const q = cabecaPx(cam, cab, dw), pts: [number, number][] = [[-0.62, -0.78], [0.62, -0.78], canela(1, pose), [0.4 * Math.sin((pose.pE[0] * PI) / 180) + 0.4 * Math.sin((pose.pE[1] * PI) / 180), 1.2 + 0.4 * Math.cos((pose.pE[0] * PI) / 180) + 0.4 * Math.cos((pose.pE[1] * PI) / 180) + 0.06], [-0.62, 1.2]];
  const xs = pts.map((p) => q.x + p[0] * q.D), ys = pts.map((p) => q.y + p[1] * q.D);
  return { x0: Math.min(...xs) - 0.06 * q.D, x1: Math.max(...xs) + 0.06 * q.D, y0: Math.min(...ys), y1: Math.max(...ys) + 0.06 * q.D, D: q.D };
};
type PalP = Omit<PalitoProps, "x" | "y" | "D" | "ancora" | "rot"> & {
  cam: Cam; cab: Vec3; minAlt?: number; nome?: string; sombra?: number; inteiro?: boolean; dw?: number; yChao?: number;
  filhos?: (x: number, y: number, D: number) => React.ReactNode;
};
/** o Palito recortado (2D) SENTADO, com a CABEÇA no ponto `cab` do mundo; `inteiro` = lança erro se a borda cortar */
export const PalSentado: React.FC<PalP> = ({ cam, cab, minAlt = 0, nome = "", sombra = 0.3, inteiro = true, dw = DW, filhos, pose = POSE_RASPA, ...r }) => {
  const q = cabecaPx(cam, cab, dw), x = q.x, y = q.y, D = q.D;
  if (q.prof <= 0.05) return null;
  const cx = caixaPalito(cam, cab, pose, dw), alt = cx.y1 - cx.y0;
  if (minAlt && alt < minAlt) throw new Error(`[pelo] Palito ${nome} com ${Math.round(alt)} px (mínimo ${minAlt})`);
  if (inteiro && (cx.x0 < 0 || cx.x1 > 1080 || cx.y0 < 0 || cx.y1 > 1920)) throw new Error(`[pelo] Palito ${nome} cortado pela borda (${Math.round(cx.x0)}–${Math.round(cx.x1)} × ${Math.round(cx.y0)}–${Math.round(cx.y1)})`);
  const pe = canela(1, pose);
  return (<Svg>
    {sombra > 0 ? <ellipse cx={x + 0.25 * D} cy={y + 1.32 * D} rx={0.75 * D} ry={0.07 * D} fill="#000000" opacity={sombra} /> : null}
    {sombra > 0 ? <ellipse cx={x + pe[0] * D} cy={y + (pe[1] + 0.06) * D} rx={0.14 * D} ry={0.035 * D} fill="#000000" opacity={sombra} /> : null}
    <PalitoG x={x} y={y} D={D} rot={0} ancora="cabeca" pose={pose} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punhoPx={Math.max(46, 0.18 * D)} {...r} />
    {filhos ? filhos(x, y, D) : null}
  </Svg>);
};

// ---------- o texto-gancho ----------
/** 2 linhas fixas: escolhe o maior tamanho (120 → 110 px) e o aperto horizontal mínimo (≥ 0,68 sobre a Oswald bold, já condensada) que cabem em 900 px (~83% da largura) */
export const medeGancho = (l: [string, string], maxW = 900) => {
  const med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6);
  for (let tam = 120; tam >= 110; tam -= 2) for (let sx = 1; sx >= 0.679; sx -= 0.01) { const w = Math.max(med(l[0], tam), med(l[1], tam)) * sx; if (w <= maxW) return { tam, sx, w }; }
  throw new Error(`[pelo] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
export const Y0_GANCHO = 268;
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: Y0_GANCHO, y1: Y0_GANCHO + 2 * g.tam * 1.06 + 40 }; };
/** o texto-gancho: caixa #2A1C12 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~80% da largura, y 260–620.
 *  O texto fica num bloco largo (3000 px) centrado em x = 540, então a linha comprida nunca transborda para um lado. */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 12 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 64, 880), y0 = Y0_GANCHO;
  if (y0 < 260 || y0 + h > 620) throw new Error(`[pelo] gancho fora de y 260–620 (${y0}–${Math.round(y0 + h)})`);
  const k = bezBat(c01((t - em) / (q / FPS))), op = t < em ? 0 : c01(((t - em) * FPS + 1) / 4);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: op }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(42,28,18,0.85)" }} />
    <div style={{ position: "absolute", left: 540 - 1500, width: 3000, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${g.sx})`, transformOrigin: "1500px 0" }}>
      {linhas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};

// ---------- azulejo azul-petróleo desfocado (bokeh) atrás dos macros ----------
/** o fundo dos macros: azulejo azul-petróleo #1E3A4A muito desfocado, com bolhas de luz; `dx/dy` = paralaxe (px), `z` = escala */
export const FundoAzulejo: React.FC<{ dx?: number; dy?: number; z?: number; luz?: number; borra?: number }> = ({ dx = 0, dy = 0, z = 1, luz = 1, borra = 22 }) => {
  const L = 150, cols = 12, rows = 18;
  return (<AbsoluteFill style={{ backgroundColor: CP.petroleoF, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -360, top: -360, width: 1800, height: 2640, transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: "900px 1320px", filter: `blur(${borra}px)` }}>
      <svg width={1800} height={2640} viewBox="0 0 1800 2640">
        <rect x={0} y={0} width={1800} height={2640} fill={CP.rejunte} />
        {Array.from({ length: cols * rows }, (_, i) => { const c = i % cols, r = Math.floor(i / cols), v = ((c * 7 + r * 13) % 5) / 5; return <rect key={i} x={c * L + 6} y={r * L + 6} width={L - 12} height={L - 12} rx={12} fill={v > 0.6 ? CP.petroleoL : CP.petroleo} />; })}
        {[[420, 760, 150, 0.35], [1260, 1100, 190, 0.28], [760, 1900, 130, 0.3], [1500, 520, 110, 0.22], [300, 1500, 120, 0.2]].map(([x, y, r, a], i) => <circle key={`b${i}`} cx={x} cy={y} r={r} fill="#FFE2B0" opacity={a * luz} />)}
      </svg>
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(255,214,170,0.10) 0%, rgba(0,0,0,0.0) 45%, rgba(4,12,18,0.45) 100%)" }} />
  </AbsoluteFill>);
};
export { EXPR, troca };
export type { ExprPalito, PosePalito };
