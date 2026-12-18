// Peças comuns das cenas do Short "cabelo branco (arrancar)" (60 fps; adaptadas do "estalar o pescoço"): relógio do plano, curvas, câmera, o fundo de luzinhas frias
// desfocadas, o Palito no mundo (recorte 2D com a cabeça presa a um ponto 3D e a rotação tirada do eixo do corpo
// projetado), o holograma em linhas de luz, o texto-gancho, os rótulos (um por vez) e os textos da versão TikTok.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { PalitoG, troca, type PalitoProps } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, lente, m3, mix } from "../../kit/banho/base";
import { CB as CE } from "../../kit/banheiro/base";
import { larguraTexto } from "../../kit/lib/texto";
import { useFontesProntas } from "../../kit";
import { FONTE_NANQUIM } from "../../fontes";
import { FPS, QI, TS, bezBat } from "./tempo";

export const PI = Math.PI;
export const lin = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** grandes movimentos: parte e chega com velocidade zero */
export const sua = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
export const sst = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * (3 - 2 * k); };
/** batida: 0→1 em q quadros com cubic-bezier(0.16, 1, 0.3, 1) (≥ 10 quadros) */
export const bat = (t: number, em: number, q = 14) => bezBat(c01((t - em) / (q / FPS)));
/** mola que parte do repouso, passa ~10% e assenta (amortecimento 0,8 padrão) */
export const mola = (t: number, em: number, dur = 0.6, z = 0.8) => { const x = (t - em) / dur; if (x <= 0) return 0; const w = 7, a = (5 * z) / 0.8; return 1 - Math.exp(-a * x) * (Math.cos(w * x) + (a / w) * Math.sin(w * x)); };
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
/** pulso que sobe em `sobe` s com a curva das batidas e desce em `desce` s (nunca salto) */
export const golpe = (t: number, em: number, sobe = 9 / 60, desce = 0.35) => (t < em ? 0 : t < em + sobe ? bezBat((t - em) / sobe) : 1 - sst(t, em + sobe, em + sobe + desce));
export const QuadroFixo = React.createContext<number | null>(null);
/** "tiktok" troca o texto-gancho dos quadros 0–119 pelo texto nativo e põe o cartão final (1380–1469) */
export const Variante = React.createContext<"youtube" | "tiktok">("youtube");
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };
export const graus = (g: number) => (g * PI) / 180;

// ---------- câmera ----------
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
export type Orb = { c: Vec3; r: number; yaw: number; el: number; mm: number; rol?: number };
export const camOrb = (o: Orb): Cam => camMM(esf(o.c, o.r, o.yaw, o.el), o.c, o.mm, o.rol ?? 0);
export const mixO = (a: Orb, b: Orb, k: number): Orb => ({ c: m3(a.c, b.c, k), r: mix(a.r, b.r, k), yaw: mix(a.yaw, b.yaw, k), el: mix(a.el, b.el, k), mm: mix(a.mm, b.mm, k), rol: mix(a.rol ?? 0, b.rol ?? 0, k) });
export const mixOrb = (a: Orb, b: Orb, k: number): Cam => camOrb(mixO(a, b, k));

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg></AbsoluteFill>
);
/** fundo azul-noite #0E1630 com luzinhas frias desfocadas (bokeh 2D); `dx`/`dy` = paralaxe (px) que vem da câmera */
const BOKEH = Array.from({ length: 26 }, (_, i) => ({ x: 1300 * hash(i, 1) - 110, y: 2100 * hash(i, 2) - 90, r: 26 + 70 * hash(i, 3), a: 0.1 + 0.2 * hash(i, 4), z: 0.4 + 0.8 * hash(i, 5), cor: hash(i, 6) < 0.25 ? "#B9A6E8" : hash(i, 6) < 0.7 ? "#9ED6F7" : "#7C8FD6", per: [70, 98, 105][i % 3] }));
export const Luzinhas: React.FC<{ f: number; dx?: number; dy?: number; op?: number; fundo?: boolean }> = ({ f, dx = 0, dy = 0, op = 1, fundo = true }) => (
  <AbsoluteFill style={{ backgroundColor: fundo ? CE.noite : undefined }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(40,58,110,0.55) 0%, rgba(14,22,48,0) 70%)" }} />
    {BOKEH.map((b, i) => { const ph = (2 * PI * f) / b.per + i, x = b.x + dx * b.z + 6 * Math.sin(ph), y = b.y + dy * b.z + 5 * Math.cos(ph * 0.7), a = op * b.a * (0.85 + 0.15 * Math.sin(ph));
      return <div key={i} style={{ position: "absolute", left: x - b.r, top: y - b.r, width: 2 * b.r, height: 2 * b.r, borderRadius: "50%", background: `radial-gradient(circle, ${b.cor} 0%, ${b.cor}99 38%, ${b.cor}00 70%)`, opacity: a }} />; })}
  </AbsoluteFill>
);
/** escurecimento suave da cena inteira (rampa de 8–12 quadros, nunca flash) */
export const Luz: React.FC<{ k: number; cor?: string; max?: number }> = ({ k, cor = "#050814", max = 0.6 }) => (k >= 0.999 ? null : <AbsoluteFill style={{ backgroundColor: cor, opacity: max * (1 - k) }} />);

// ---------- o Palito no mundo ----------
/** diâmetro da cabeça do Palito no mundo (m): o kit sono usa 0,5 m no quarto de maquete */
export const DW = 0.5;
export const cabecaPx = (cam: Cam, cab: Vec3) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: DW * q.ppu, prof: q.prof }; };
/** ângulo (graus, para o `rot` do Palito) do eixo do corpo projetado: da cabeça `cab` na direção `eixo` (mundo) */
export const rotEixo = (cam: Cam, cab: Vec3, eixo: Vec3) => { const a = projetar(cam, cab), b = projetar(cam, [cab[0] + eixo[0], cab[1] + eixo[1], cab[2] + eixo[2]]); return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / PI - 90; };
/** cantos (em D, relativos ao centro da cabeça, antes de girar) da caixa do Palito inteiro */
export const CAIXA_PAL = { u0: -0.8, u1: 0.8, v0: -0.85, v1: 2.12 };
export const caixaRot = (x: number, y: number, D: number, rot: number, c = CAIXA_PAL) => { const a = (rot * PI) / 180, cs = Math.cos(a), sn = Math.sin(a), pts = [[c.u0, c.v0], [c.u1, c.v0], [c.u0, c.v1], [c.u1, c.v1]].map(([u, v]) => [x + D * (u * cs - v * sn), y + D * (u * sn + v * cs)]); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
type PalCamaP = Omit<PalitoProps, "x" | "y" | "D" | "ancora"> & { cam: Cam; cab: Vec3; minAlt?: number; nome?: string; sombra?: number; inteiro?: boolean; op?: number; escala?: number; maxY?: number; quadril?: Vec3 };
/** caixa do Palito ancorado no QUADRIL (em D, relativa ao quadril, antes de girar) */
export const CAIXA_QUAD = { u0: -0.8, u1: 0.8, v0: -2.05, v1: 0.88 };
/** o Palito recortado (2D) com a CABEÇA no ponto `cab` do mundo; `rot` −90 = deitado com a cabeça à esquerda */
export const PalCama: React.FC<PalCamaP> = ({ cam, cab, rot = -90, minAlt = 0, nome = "", sombra = 0.3, inteiro = false, op = 1, escala = 1, maxY = 1920, quadril, ...r }) => {
  const q0 = cabecaPx(cam, quadril ?? cab), q = q0, D = q.D * escala;
  if (q.prof <= 0.05 || op <= 0.003) return null;
  const cx = caixaRot(q.x, q.y, D, rot, quadril ? CAIXA_QUAD : CAIXA_PAL);
  if (minAlt && Math.max(cx.x1 - cx.x0, cx.y1 - cx.y0) < minAlt) throw new Error(`[branco] Palito ${nome} com ${Math.round(Math.max(cx.x1 - cx.x0, cx.y1 - cx.y0))} px (mínimo ${minAlt})`);
  if (inteiro && (cx.x0 < 0 || cx.x1 > 1080 || cx.y0 < 0 || cx.y1 > maxY)) throw new Error(`[branco] Palito ${nome} cortado (${Math.round(cx.x0)}–${Math.round(cx.x1)} × ${Math.round(cx.y0)}–${Math.round(cx.y1)}, limite y ${maxY})`);
  const a = (rot * PI) / 180, sx = q.x - 1.05 * D * Math.sin(a), sy = q.y + 1.05 * D * Math.cos(a);
  return (<Svg>
    <g opacity={op}>
      {sombra > 0 && !quadril ? <ellipse cx={sx} cy={sy + 0.42 * D * Math.abs(Math.sin(a))} rx={Math.abs(Math.sin(a)) * 1.15 * D + Math.abs(Math.cos(a)) * 0.5 * D} ry={0.1 * D} fill="#000000" opacity={sombra} /> : null}
      <PalitoG x={q.x} y={q.y} D={D} rot={rot} ancora={quadril ? "quadril" : "cabeca"} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punhoPx={Math.max(46, 0.18 * D)} corOlheira="#2B3C66" {...r} />
    </g>
  </Svg>);
};

// ---------- holograma do Palito em linhas de luz manteiga (o mesmo desenho, sem preenchimento) ----------
export const HoloPalito: React.FC<{ x: number; y: number; D: number; rot?: number; abre?: number; op?: number; t: number }> = ({ x, y, D, rot = 0, abre = 1, op = 1, t }) => {
  if (op <= 0.003) return null;
  const s = 0.05, c = CE.mant, bE = mix(-30, -130, abre), bD = -bE, pE = mix(-10, -40, abre), pD = -pE, R = PI / 180, d = (g: number) => [Math.sin(g * R), Math.cos(g * R)];
  const N = [0, 0.7], OM = [0, 0.6], H = [0, 0];
  const membro = (o: number[], g1: number, g2: number, l: number) => { const a = d(g1), b = d(g2), j = [o[0] + l * a[0], o[1] + l * a[1]], f = [j[0] + l * b[0], j[1] + l * b[1]]; return `M ${o[0]} ${o[1]} L ${j[0]} ${j[1]} L ${f[0]} ${f[1]}`; };
  const quad = [0, 1.2];
  const fl = 0.85 + 0.15 * Math.sin((2 * PI * t) / 0.5);
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${D})`} opacity={op * fl} fill="none" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round">
    <circle cx={H[0]} cy={H[1]} r={0.5} />
    {[-1, 0, 1].map((i) => <path key={i} d={`M ${i * 0.05} -0.47 Q ${i * 0.05 + 0.05} -0.62 ${i * 0.24} -0.76`} />)}
    {[-1, 1].map((l) => <g key={l}><ellipse cx={l * 0.155} cy={-0.03} rx={0.11} ry={0.14} /><circle cx={l * 0.155} cy={-0.02} r={0.035} fill={c} /></g>)}
    <ellipse cx={0} cy={0.24} rx={0.07} ry={0.09} />
    <path d={`M ${N[0] - 0} 0.5 L ${quad[0]} ${quad[1]}`} />
    <path d={membro(OM, bE, bE - 20, 0.34)} /><path d={membro(OM, bD, bD + 20, 0.34)} />
    <path d={membro(quad, pE, pE - 10, 0.4)} /><path d={membro(quad, pD, pD + 10, 0.4)} />
  </g>);
};

// ---------- o texto-gancho ----------
export const medeGancho = (l: [string, string], maxW = 820) => {
  const med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6);
  for (let tam = 112; tam >= 110; tam -= 2) for (let sx = 1; sx >= 0.679; sx -= 0.01) { const w = Math.max(med(l[0], tam), med(l[1], tam)) * sx; if (w <= maxW) return { tam, sx, w }; }
  throw new Error(`[branco] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
export const Y0_GANCHO = 272;
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: Y0_GANCHO, y1: Y0_GANCHO + 2 * g.tam * 1.06 + 40, w: Math.max(g.w + 64, 810) }; };
/** o texto-gancho: caixa azul-noite escura #0B1024 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~75% da largura */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number; sai?: number }> = ({ linhas, em, t, q = 10, sai = 0 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em || sai >= 1) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 64, 810), y0 = Y0_GANCHO;
  if (y0 < 260 || y0 + h > 600) throw new Error(`[branco] gancho fora de y 260–600 (${y0}–${Math.round(y0 + h)})`);
  const k = em < 0 ? 1 : bezBat(c01((t - em) / (q / FPS))), op = em < 0 ? 1 : c01(((t - em) * FPS + 1) / 4);
  return (<AbsoluteFill style={{ transform: `scale(${(0.9 + 0.1 * k) * (1 - 0.1 * sai)})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: op * (1 - sai) }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(11,16,36,0.85)" }} />
    <div style={{ position: "absolute", left: 540 - 1500, width: 3000, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${g.sx})`, transformOrigin: "1500px 0" }}>
      {linhas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};

// ---------- rótulos (um texto por vez; scale 0,9→1 em 10 quadros; ≤ 6 palavras) ----------
const ent = (t: number, em: number, q = 10) => troca(t, em, q / FPS);
const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));
export type Tom = "mant" | "coral" | "menta" | "claro" | "claroC" | "dourado" | "branco";
const TOM: Record<Tom, [string, string, string]> = { mant: [CE.noiteE, CE.mant, CE.noiteE], coral: ["#FFFFFF", CE.coral, "#5A160C"], claroC: ["#5A160C", "#F4A08F", "#5A160C"], menta: ["#0F3B2C", CE.menta, "#0F3B2C"], claro: ["#0B2A44", "#9FE3FF", "#0B2A44"], dourado: ["#FFFFFF", "#B07A3A", "#3A2410"], branco: ["#0B1024", "#E8E8EC", "#0B1024"] };
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export const TEXTOS_OK = ["NÃO NASCEM MAIS BRANCOS", "1 FOLÍCULO = 1 FIO", "NÃO AVISA OS VIZINHOS", "MELANÓCITOS", "SEM MELANINA", "NASCE BRANCO DE NOVO", "MACHUCA O FOLÍCULO", "PODE DEIXAR UMA FALHA", "CORTE COM A TESOURINHA", "LEMBRE:"];
/** o único número na tela: o "1" de "1 FOLÍCULO = 1 FIO" */
export const NUMEROS_OK: string[] = ["1 FOLÍCULO = 1 FIO"];
/** a caixa de um rótulo: uma linha se couber a 84 px em 860 px; senão, duas linhas equilibradas (mesma fonte) */
export const caixaRotulo = (texto: string, y: number, tam0 = 84) => {
  const larg = (s: string, z: number) => larguraTexto(s, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06;
  const pad = (z: number) => z * 0.76;
  let linhas = [texto];
  if (larg(texto, tam0) + pad(tam0) > 860) {
    const p = texto.split(" "); let melhor = [texto], mw = Infinity;
    for (let i = 1; i < p.length; i++) { const l = [p.slice(0, i).join(" "), p.slice(i).join(" ")], w = Math.max(larg(l[0], tam0), larg(l[1], tam0)); if (w < mw) { mw = w; melhor = l; } }
    linhas = melhor;
  }
  const mede = (z: number) => Math.max(...linhas.map((l) => larg(l, z))) + pad(z);
  const w0 = mede(tam0), tam = w0 > 860 ? Math.floor((tam0 * 850) / w0) : tam0, h = linhas.length * tam * 1.0 + Math.round(tam * 0.16) + Math.round(tam * 0.2) + 2 * Math.max(4, Math.round(tam * 0.07));
  return { tam, w: mede(tam), y0: y - h / 2, y1: y + h / 2, linhas };
};
const checaTexto = (texto: string) => {
  if (!TEXTOS_OK.includes(texto)) throw new Error(`[branco] texto fora da lista do pedido: ${texto}`);
  if (texto.split(/\s+/).length > 6) throw new Error(`[branco] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto) && !NUMEROS_OK.includes(texto)) throw new Error(`[branco] número na tela: ${texto}`);
  if (/virada|plot|louco vem/i.test(texto)) throw new Error(`[branco] meta-comentário proibido: ${texto}`);
};
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom; ate?: number }> = ({ x = 540, y, texto, tam: tam0 = 84, em, t, tom = "mant", ate = Infinity }) => {
  const pronto = useFontesProntas(), v = React.useContext(Variante);
  // na versão TikTok o cartão final ocupa a zona A a partir do quadro 1380: o rótulo já saiu (sai em 1366–1376 nas duas versões)
  if (v === "tiktok") ate = Math.min(ate, (TT_CARTAO_Q - 12) / FPS);
  if (!pronto || t < em) return null;
  checaTexto(texto);
  const { tam, w, y0, y1, linhas } = caixaRotulo(texto, y, tam0);
  if (tam < 56) throw new Error(`[branco] rótulo "${texto}" precisa de ${tam} px para caber`);
  const xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (y0 < 260 || y1 > 600) throw new Error(`[branco] rótulo "${texto}" fora da zona A (y ${Math.round(y0)}–${Math.round(y1)})`);
  const sai = t >= ate ? c01(((t - ate) * FPS) / 10) : 0;
  if (sai >= 1) return null;
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * ent(t, em, 10)) * (1 - 0.1 * sai)})`, opacity: vis(t, em) * (1 - sai) }}>{linhas.map((l, i) => <div key={i}>{l}</div>)}</div>;
};
export const Y_TXT = 430;
export const Rotulo: React.FC<{ t: number; em: number; texto: string; tom: Tom; mostra?: boolean; ate?: number }> = ({ t, em, texto, tom, mostra = true, ate }) => (mostra ? <Rot texto={texto} em={em} t={t} tom={tom} y={Y_TXT} ate={ate} /> : null);
/** um texto por vez: o primeiro sai (10 quadros) quando o segundo entra */
export const Rotulo2: React.FC<{ t: number; a: [number, string, Tom]; b: [number, string, Tom]; mostra?: boolean; ate?: number }> = ({ t, a, b, mostra = true, ate }) => (mostra ? <>
  <Rot texto={a[1]} em={a[0]} t={t} tom={a[2]} y={Y_TXT} ate={b[0] - 4 / FPS} />
  {t >= b[0] ? <Rot texto={b[1]} em={b[0] + 4 / FPS} t={t} tom={b[2]} y={Y_TXT} ate={ate} /> : null}
</> : null);

/** uma sequência de textos (um por vez): cada um sai (10 quadros) quando o próximo entra */
export const RotuloSeq: React.FC<{ t: number; seq: [number, string, Tom][]; mostra?: boolean; ate?: number }> = ({ t, seq, mostra = true, ate }) => (mostra ? <>
  {seq.map((s, i) => { const prox = seq[i + 1]; if (i && t < s[0]) return null; return <Rot key={i} texto={s[1]} em={s[0] + (i ? 4 / FPS : 0)} t={t} tom={s[2]} y={Y_TXT} ate={prox ? prox[0] - 4 / FPS : ate} />; })}
</> : null);

// ---------- versão TikTok ----------
const FONTE_TT = "Inter";
let interPronto: Promise<unknown> | null = null;
export const useInter = () => {
  const [h] = React.useState(() => delayRender("branco: Inter"));
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => { interPronto ??= loadFont({ family: FONTE_TT, url: staticFile("fonts/inter-latin-600-normal.woff2"), weight: "600" }); interPronto.then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};
export const TT_TEXTO = "arrancar cabelo branco faz nascer mais?";
/** texto exato do pedido ("ARRANCAR CABELO BRANCO FAZ NASCER MAIS? SIM OU NÃO") em 2 linhas equilibradas */
export const TT_CARTAO = ["ARRANCAR CABELO BRANCO", "FAZ NASCER MAIS? SIM OU NÃO"] as const;
/** caixa do texto nativo (y 300–520): branco arredondado (raio 16), preto, Inter semibold 66 px, minúsculas, ≤ 2 linhas */
export const caixaTTNativo = () => { const tam = 66, w = larguraTexto(TT_TEXTO, { fontSize: tam, fontWeight: 600, fontFamily: FONTE_TT }); const linhas = w + 56 > 960 ? 2 : 1; const palavras = TT_TEXTO.split(" "); let melhor = [TT_TEXTO]; if (linhas === 2) { let mn = 1e9; for (let i = 1; i < palavras.length; i++) { const a = palavras.slice(0, i).join(" "), b = palavras.slice(i).join(" "), m = Math.max(larguraTexto(a, { fontSize: tam, fontWeight: 600, fontFamily: FONTE_TT }), larguraTexto(b, { fontSize: tam, fontWeight: 600, fontFamily: FONTE_TT })); if (m < mn) { mn = m; melhor = [a, b]; } } }
  const wl = Math.max(...melhor.map((l) => larguraTexto(l, { fontSize: tam, fontWeight: 600, fontFamily: FONTE_TT }))); const h = linhas * tam * 1.22 + 36; return { tam, linhas: melhor, w: wl + 64, y0: 316, y1: 316 + h }; };
export const TextoNativoTT: React.FC<{ f: number }> = ({ f }) => {
  const ok = useInter();
  if (!ok || f >= 132) return null;
  const c = caixaTTNativo(), sai = f >= 120 ? bezBat(c01((f - 120) / 12)) : 0;
  if (c.y0 < 300 || c.y1 > 520 || c.w > 1000) throw new Error(`[branco] texto nativo do TikTok fora da caixa (${c.y0}–${c.y1}, ${Math.round(c.w)} px)`);
  return (<AbsoluteFill style={{ transform: `translateY(${-90 * sai}px)`, opacity: 1 - sai }}>
    <div style={{ position: "absolute", left: 540 - c.w / 2, top: c.y0, width: c.w, height: c.y1 - c.y0, background: "#FFFFFF", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONTE_TT, fontWeight: 600, fontSize: c.tam, lineHeight: 1.22, color: "#000000", whiteSpace: "nowrap" }}>
      {c.linhas.map((l) => <div key={l}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};
/** o cartão final (versão TikTok, quadros 1380–1469). O pedido diz y 640–990, mas o fim
 *  da S10 é o close do quadro 0 (rosto >= 40% da altura, exigido pelo loop e pelo "idêntica ao YouTube"): ali o cartão
 *  cobriria os olhos. Ele sobe para a zona A (y 272–~510), livre nessa variante (gancho e rótulos escondidos),
 *  com folga >= 60 px até o topo da cabeça */
export const CARTAO_Y0 = 272;
export const caixaCartao = () => { const tam = 78, wn = Math.max(...TT_CARTAO.map((l) => larguraTexto(l, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }))), sx = Math.min(1, 860 / wn), w = wn * sx + 100, h = 2 * tam * 1.08 + 64; return { tam, sx, w, h, y0: CARTAO_Y0, y1: CARTAO_Y0 + h }; };
export const TT_CARTAO_Q = 1380;
export const CartaoFinalTT: React.FC<{ f: number }> = ({ f }) => {
  const pronto = useFontesProntas();
  if (!pronto || f < TT_CARTAO_Q) return null;
  const c = caixaCartao(), k = mola((f - TT_CARTAO_Q) / FPS, 0, 0.5, 0.8), op = c01((f - TT_CARTAO_Q + 1) / 10);
  if (c.w > 1000 || c.y1 > 545 || c.sx < 0.62) throw new Error(`[branco] cartão final fora da caixa (${Math.round(c.w)} px, y ${Math.round(c.y0)}–${Math.round(c.y1)})`);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `540px ${c.y0 + c.h / 2}px`, opacity: op }}>
    <div style={{ position: "absolute", left: 540 - c.w / 2, top: c.y0, width: c.w, height: c.h, boxSizing: "border-box", borderRadius: 26, border: `4px solid ${CE.menta}`, background: "rgba(14,22,48,0.9)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: c.tam, lineHeight: 1.08, color: "#FFFFFF", whiteSpace: "nowrap" }}>
      {TT_CARTAO.map((l) => <div key={l} style={{ transform: `scaleX(${c.sx})` }}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};
