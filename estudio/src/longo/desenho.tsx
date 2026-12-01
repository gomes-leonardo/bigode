// Desenho 2D a nanquim para vídeo longo (1920×1080): blocos chapados com contorno de pena, hachura, texto e
// câmera 2D com paralaxe. Tudo dentro de um <Svg>; o traço vem do kit (Traco / lib/tinta).
import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { NANQUIM as N, Traco } from "../kit";
import { catmull, type Pt } from "../kit/lib/tinta";
import { FONTE_NANQUIM } from "../fontes";

export { N, Traco };
export type { Pt };
export const AMBAR = N.ocre, AMBAR_L = N.ocreL, AMBAR_S = N.ocreS;
export const SEPIA = "#C9A877", SEPIA_S = "#A8865A", PRETO = N.tintaS;
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const VAIVEM = Easing.bezier(0.65, 0, 0.35, 1);
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 0→1 entre dois quadros (easeOutExpo por padrão) */
export const sobe = (f: number, de: number, dur = 8, ease: (n: number) => number = EXPO) => interpolate(f, [de, de + dur], [0, 1], { ...CL, easing: ease });
export const lin = (f: number, a: number, b: number, va = 0, vb = 1) => interpolate(f, [a, b], [va, vb], CL);
/** pulso curto (sobe em 2 quadros, cai em `dur`) */
export const pulso = (f: number, em: number, dur = 9) => (f < em ? 0 : Math.max(0, 1 - (f - em) / dur) ** 2);
export const rng = (seed: string) => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/** traço vivo: o contorno troca entre 3 desenhos a cada `passo` quadros */
export const useBoil = (passo = 6) => Math.floor(useCurrentFrame() / passo) % 3;

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>
);
export const ret = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const elipse = (cx: number, cy: number, rx: number, ry = rx, n = 22): Pt[] => Array.from({ length: n }, (_, k) => [cx + Math.cos((k / n) * Math.PI * 2) * rx, cy + Math.sin((k / n) * Math.PI * 2) * ry] as Pt);
const dDe = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";

type Hach = { ang?: number; passo?: number; cor?: string; op?: number; w?: number; area?: [number, number, number, number] };
/** hachura de pena recortada num polígono (área opcional = só a faixa de sombra) */
export const Hachura: React.FC<{ clip: Pt[]; seed?: string } & Hach> = ({ clip, seed = "h", ang = 58, passo = 13, cor = N.tinta, op = 0.5, w = 2.2, area }) => {
  const id = useId().replace(/:/g, "");
  const xs = clip.map((p) => p[0]), ys = clip.map((p) => p[1]);
  const [x0, y0, x1, y1] = area ?? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) / 2, a = (ang * Math.PI) / 180;
  const dx = Math.cos(a), dy = Math.sin(a), r = rng(seed);
  let d = "";
  for (let c = -L; c <= L; c += passo) {
    const j = (r() - 0.5) * passo * 0.5, k0 = 0.8 + r() * 0.2, k1 = 0.8 + r() * 0.2;
    const px = cx - dy * (c + j), py = cy + dx * (c + j);
    d += `M${(px - dx * L * k0).toFixed(1)} ${(py - dy * L * k0).toFixed(1)}L${(px + dx * L * k1).toFixed(1)} ${(py + dy * L * k1).toFixed(1)}`;
  }
  return (
    <g>
      <clipPath id={`p${id}`}><path d={dDe(clip)} /></clipPath>
      <clipPath id={`a${id}`}><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} /></clipPath>
      <g clipPath={`url(#p${id})`}><path d={d} clipPath={`url(#a${id})`} stroke={cor} strokeWidth={w} strokeLinecap="round" fill="none" opacity={op} /></g>
    </g>
  );
};
/** bloco chapado + hachura na sombra + contorno de pena (vivo) */
export const Bloco: React.FC<{ pts: Pt[]; cor?: string; seed: string; w?: number; suave?: boolean; hach?: boolean | Hach; op?: number; vivo?: boolean; corTraco?: string }> = ({ pts, cor = N.papel, seed, w = 5, suave = false, hach, op = 1, vivo = true, corTraco = N.tinta }) => {
  const b = useBoil();
  const P = suave ? catmull(pts, true, 6) : pts;
  return (
    <g opacity={op}>
      <path d={dDe(P)} fill={cor} />
      {hach ? <Hachura clip={P} seed={seed + "h"} {...(hach === true ? {} : hach)} /> : null}
      {w > 0 ? <Traco pts={pts} w={w} seed={vivo ? `${seed}${b}` : seed} fechado suave={suave} cor={corTraco} /> : null}
    </g>
  );
};
/** linha de pena (aberta), viva */
export const Pena: React.FC<{ pts: Pt[]; w?: number; seed: string; cor?: string; op?: number; progresso?: number; suave?: boolean; ponta?: [number, number]; vivo?: boolean }> = ({ pts, w = 5, seed, cor = N.tinta, op = 1, progresso, suave = true, ponta, vivo = true }) => {
  const b = useBoil();
  return <Traco pts={pts} w={w} seed={vivo ? `${seed}${b}` : seed} cor={cor} opacidade={op} progresso={progresso} suave={suave} ponta={ponta} />;
};
export const Txt: React.FC<{ x: number; y: number; tam: number; children: React.ReactNode; cor?: string; ancora?: "start" | "middle" | "end"; borda?: string; bordaPx?: number; op?: number; esp?: number; rot?: number }> = ({ x, y, tam, children, cor = N.tinta, ancora = "middle", borda, bordaPx, op = 1, esp = 0, rot = 0 }) => (
  <text x={x} y={y} fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={tam} fill={cor} textAnchor={ancora} opacity={op} letterSpacing={esp} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
    stroke={borda} strokeWidth={borda ? bordaPx ?? tam * 0.16 : 0} paintOrder="stroke fill" strokeLinejoin="round">{children}</text>
);
/** luz âmbar desenhada: dois discos de borda dura + raios curtos de pena (nada de brilho difuso) */
export const Luz: React.FC<{ cx: number; cy: number; r: number; seed?: string; k?: number; raios?: number }> = ({ cx, cy, r, seed = "luz", k = 1, raios = 9 }) => (
  <g opacity={Math.min(1, k)}>
    <path d={dDe(elipse(cx, cy, r, r, 28))} fill={AMBAR} opacity={0.3} />
    <path d={dDe(elipse(cx, cy, r * 0.58, r * 0.58, 24))} fill={AMBAR_L} opacity={0.55} />
    {Array.from({ length: raios }, (_, i) => {
      const a = (i / raios) * Math.PI * 2 + 0.3;
      return <Pena key={i} seed={`${seed}${i}`} w={Math.max(3, r * 0.035)} cor={AMBAR_S} pts={[[cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08], [cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 1.3]]} />;
    })}
  </g>
);

export type Cam2 = { x: number; y: number; s: number };
/** câmera 2D (Ken Burns): do enquadramento a ao b ao longo da cena */
export const cam = (f: number, dur: number, a: Partial<Cam2>, b: Partial<Cam2>, ease: (n: number) => number = (n) => n): Cam2 => {
  const k = interpolate(f, [0, Math.max(1, dur)], [0, 1], { ...CL, easing: ease });
  const A = { x: 0, y: 0, s: 1, ...a }, B = { x: 0, y: 0, s: 1, ...b };
  return { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, s: A.s * (B.s / A.s) ** k };
};
/** mistura dois enquadramentos (p = 0..1) — para soco de zoom / pull-out em cima de um objeto */
export const mix = (a: Cam2, b: Partial<Cam2>, p: number): Cam2 => {
  const B = { ...a, ...b };
  return { x: a.x + (B.x - a.x) * p, y: a.y + (B.y - a.y) * p, s: a.s * (B.s / a.s) ** p };
};
/** camada com paralaxe: z = 1 acompanha a câmera, z < 1 fica para trás (fundo), z > 1 passa na frente */
export const Camada: React.FC<{ c: Cam2; z?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ c, z = 1, children, style }) => (
  <AbsoluteFill style={{ transformOrigin: "960px 540px", transform: `scale(${1 + (c.s - 1) * z}) translate(${(-c.x * z).toFixed(2)}px, ${(-c.y * z).toFixed(2)}px)`, ...style }}>{children}</AbsoluteFill>
);
export const Fundo: React.FC<{ cor?: string }> = ({ cor = N.papel }) => <AbsoluteFill style={{ background: cor }} />;
