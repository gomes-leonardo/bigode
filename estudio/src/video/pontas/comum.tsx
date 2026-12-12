// Peças comuns das cenas do Short "pontas do cabelo" (60 fps): relógio do plano, curvas, câmera, o Palito EM PÉ posto no
// mundo 3D (recorte 2D que sempre olha para a câmera, escala pela distância, sombra de contato a 30%), o CABELO 2D dele
// (comprido e desfiado ↔ curto e arrumado), o reflexo no espelho (máscara de borda suave), o texto-gancho e os rótulos.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EXPR, PalitoG, SombraPalito, mixExpr, troca, type ExprPalito, type PalitoProps, type PosePalito } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, lente, m3, mix } from "../../kit/banho/base";
import { CC } from "../../kit/cabelo/base";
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
/** mola que parte do repouso, passa ~10% e assenta. `z` = amortecimento (0,8 padrão) */
export const mola = (t: number, em: number, dur = 0.6, z = 0.8) => { const x = (t - em) / dur; if (x <= 0) return 0; const w = 7, a = (5 * z) / 0.8; return 1 - Math.exp(-a * x) * (Math.cos(w * x) + (a / w) * Math.sin(w * x)); };
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
export const QuadroFixo = React.createContext<number | null>(null);
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };

// ---------- câmera ----------
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
export const avanca = (c: Cam, k: number): Cam => ({ ...c, pos: m3(c.pos, c.alvo, k) });
/** deriva lenta e viva da câmera (períodos que dividem 1860 quadros: 310 e 186) */
export const vivo = (c: Cam, t: number, a = 0.004): Cam => ({ ...c, pos: [c.pos[0] + a * Math.sin((2 * PI * t) / (310 / 60)), c.pos[1] + 0.6 * a * Math.sin((2 * PI * t) / (186 / 60) + 1), c.pos[2]] });
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
export const mixCamM = (a: Cam, b: Cam, k: number): Cam => ({ pos: m3(a.pos, b.pos, k), alvo: m3(a.alvo, b.alvo, k), fov: mix(a.fov ?? 30, b.fov ?? 30, k), rolagem: mix(a.rolagem ?? 0, b.rolagem ?? 0, k) });
export const camEsf = (c: Vec3, r: number, yaw: number, el: number, mm: number, rol = 0): Cam => camMM(esf(c, r, yaw, el), c, mm, rol);

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg></AbsoluteFill>
);

// ---------- o cabelo 2D do Palito (em D, relativo ao centro da cabeça; y para baixo) ----------
/** `comp` 0 = curto e arrumado (até a orelha), 1 = comprido (até o ombro); `desfia` 0–1 = pontas abertas em Y coral */
export const Cabelo: React.FC<{ x: number; y: number; D: number; comp: number; desfia: number; costas?: boolean; t: number; mecha?: [number, number] | null; lado?: number }> = ({ x, y, D, comp, desfia, costas = false, t, mecha = null, lado = 1 }) => {
  const sw = Math.max(5, 0.032 * D), fios: React.ReactNode[] = [];
  const balanco = 0.012 * Math.sin((2 * PI * t) / (124 / 60));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    if (mecha && s === lado && i >= 3) continue; // esses fios vão para a mão (a mecha)
    const a0 = (-90 + s * (18 + i * 13)) * (PI / 180), p0: [number, number] = [0.5 * Math.cos(a0), 0.5 * Math.sin(a0)];
    const fimY = mix(0.18, 0.95, comp) + 0.03 * i, fimX = s * (0.52 + 0.045 * i + 0.05 * comp) + balanco * comp * s;
    const c1: [number, number] = [s * (0.62 + 0.03 * i), -0.42 + 0.06 * i], c2: [number, number] = [fimX + s * 0.05, mix(0.05, 0.55, comp)];
    const fim: [number, number] = [fimX, fimY];
    const P = (q: [number, number]) => `${x + q[0] * D} ${y + q[1] * D}`;
    fios.push(<path key={`f${s}${i}`} d={`M ${P(p0)} C ${P(c1)} ${P(c2)} ${P(fim)}`} stroke={CC.cabelo} strokeWidth={sw} strokeLinecap="round" fill="none" />);
    // as pontas: abertas em Y (coral) quando desfiado; arrumadas = ponta redonda e lisa
    if (desfia > 0.02) {
      const L = 0.07 * desfia;
      for (const r of [-1, 1]) fios.push(<path key={`y${s}${i}${r}`} d={`M ${P(fim)} L ${P([fim[0] + r * 0.035 * desfia + s * 0.01, fim[1] + L])}`} stroke={CC.coral} strokeWidth={sw * 0.7} strokeLinecap="round" opacity={0.9} />);
    }
  }
  if (mecha) {
    // a mecha que sai do lado da cabeça e vai até a mão (alvo em D)
    for (let k = 0; k < 4; k++) {
      const a0 = (-90 + lado * (40 + k * 12)) * (PI / 180), p0: [number, number] = [0.5 * Math.cos(a0), 0.5 * Math.sin(a0)];
      const c1: [number, number] = [lado * (0.7 + 0.04 * k), -0.3 + 0.05 * k];
      const P = (q: [number, number]) => `${x + q[0] * D} ${y + q[1] * D}`;
      fios.push(<path key={`m${k}`} d={`M ${P(p0)} Q ${P(c1)} ${P([mecha[0] + 0.012 * (k - 1.5), mecha[1]])}`} stroke={CC.cabelo} strokeWidth={sw} strokeLinecap="round" fill="none" />);
    }
  }
  return <g opacity={1}>{fios}{costas ? <path d={`M ${x - 0.48 * D} ${y - 0.05 * D} Q ${x} ${y - 0.75 * D} ${x + 0.48 * D} ${y - 0.05 * D}`} stroke={CC.cabelo} strokeWidth={sw * 1.4} fill="none" strokeLinecap="round" /> : null}</g>;
};

// ---------- o Palito em pé no mundo ----------
/** o Palito tem 1,0 m em pé: cabeça (diâmetro) 0,4 m, quadril a 0,32 m do piso */
export const DW = 0.4;
export const hipDe = (pe: Vec3): Vec3 => [pe[0], pe[1] + 0.8 * DW, pe[2]];
export const cabecaDe = (pe: Vec3): Vec3 => [pe[0], pe[1] + 2.0 * DW, pe[2]];
/** onde o Palito cai na tela: quadril (px), D (px) e a caixa dele */
export const palTela = (cam: Cam, pe: Vec3) => {
  const q = projetar(cam, hipDe(pe)), D = DW * q.ppu;
  return { x: q.x, y: q.y, D, prof: q.prof, hx: q.x, hy: q.y - 1.2 * D, caixa: { x0: q.x - 0.75 * D, x1: q.x + 0.75 * D, y0: q.y - 1.75 * D, y1: q.y + 0.85 * D } };
};
/** um ponto do mundo no sistema do desenho (em D, relativo ao centro da cabeça): alvo das mãos */
export const alvoDe = (cam: Cam, pe: Vec3, p: Vec3): [number, number] => { const s = palTela(cam, pe), q = projetar(cam, p); return [(q.x - s.hx) / s.D, (q.y - s.hy) / s.D]; };
export type PalEmPeP = Omit<PalitoProps, "x" | "y" | "D"> & { cam: Cam; pe: Vec3; nome?: string; minAlt?: number; inteiro?: boolean; cabelo?: { comp: number; desfia: number; mecha?: [number, number] | null; lado?: number }; sombra?: boolean; filhos?: (x: number, y: number, D: number) => React.ReactNode };
export const PalEmPe: React.FC<PalEmPeP> = ({ cam, pe, nome = "", minAlt = 0, inteiro = true, cabelo, sombra = true, filhos, t = 0, ...r }) => {
  const s = palTela(cam, pe);
  if (s.prof <= 0.05) return null;
  if (minAlt && 2.5 * s.D < minAlt) throw new Error(`[pontas] Palito ${nome} com ${Math.round(2.5 * s.D)} px (mínimo ${minAlt})`);
  if (inteiro && (s.caixa.x0 < 0 || s.caixa.x1 > 1080 || s.caixa.y0 < 0 || s.caixa.y1 > 1920)) throw new Error(`[pontas] Palito ${nome} cortado pela borda (${Math.round(s.caixa.x0)}–${Math.round(s.caixa.x1)} × ${Math.round(s.caixa.y0)}–${Math.round(s.caixa.y1)})`);
  return (<Svg>
    {sombra ? <SombraPalito x={s.x} y={s.y + 0.8 * s.D} w={0.95 * s.D} /> : null}
    {cabelo ? <Cabelo x={s.hx} y={s.hy} D={s.D} comp={cabelo.comp} desfia={cabelo.desfia} t={t} mecha={cabelo.mecha} lado={cabelo.lado} costas={r.costas} /> : null}
    <PalitoG x={s.x} y={s.y} D={s.D} t={t} tracoPx={Math.max(14, 0.054 * s.D)} maoPx={Math.max(22, 0.084 * s.D)} punhoPx={Math.max(46, 0.18 * s.D)} {...r} />
    {cabelo && r.costas ? <Cabelo x={s.hx} y={s.hy} D={s.D} comp={cabelo.comp} desfia={cabelo.desfia} t={t} costas /> : null}
    {filhos ? filhos(s.hx, s.hy, s.D) : null}
  </Svg>);
};
/** o reflexo no espelho: o Palito de costas na posição espelhada (z' = 2·zEsp − z), recortado pelo quadro do espelho com
 *  máscara de borda suave (feather ≥ 12 px), sempre função do quadro */
export const Reflexo: React.FC<{ cam: Cam; pe: Vec3; zEsp: number; cantos: Vec3[]; t: number; cabelo: { comp: number; desfia: number }; pose?: PosePalito; expr?: ExprPalito; id: string; opac?: number }> = ({ cam, pe, zEsp, cantos, t, cabelo, pose, expr, id, opac = 0.85 }) => {
  const peR: Vec3 = [pe[0], pe[1], 2 * zEsp - pe[2]], s = palTela(cam, peR), pol = cantos.map((c) => projetar(cam, c)).map((q) => `${q.x},${q.y}`).join(" ");
  return (<Svg>
    <defs>
      <filter id={`pena${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={7} /></filter>
      <mask id={`masc${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><polygon points={pol} fill="#FFFFFF" filter={`url(#pena${id})`} /></mask>
    </defs>
    <g mask={`url(#masc${id})`} opacity={opac}>
      <Cabelo x={s.hx} y={s.hy} D={s.D} comp={cabelo.comp} desfia={cabelo.desfia} t={t} />
      <PalitoG x={s.x} y={s.y} D={s.D} t={t} costas pose={pose} expr={expr} tracoPx={Math.max(10, 0.054 * s.D)} maoPx={Math.max(16, 0.084 * s.D)} />
      <Cabelo x={s.hx} y={s.hy} D={s.D} comp={cabelo.comp} desfia={cabelo.desfia} t={t} costas />
    </g>
  </Svg>);
};

// ---------- o texto-gancho ----------
export const medeGancho = (l: [string, string], maxW = 820) => {
  const med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6);
  for (let tam = 120; tam >= 110; tam -= 2) for (let sx = 1; sx >= 0.679; sx -= 0.01) { const w = Math.max(med(l[0], tam), med(l[1], tam)) * sx; if (w <= maxW) return { tam, sx, w }; }
  throw new Error(`[pontas] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
export const Y0_GANCHO = 272;
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: Y0_GANCHO, y1: Y0_GANCHO + 2 * g.tam * 1.06 + 40, w: Math.max(g.w + 64, 810) }; };
/** o texto-gancho: caixa #2A1C12 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~75% da largura, y 260–600 */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 10 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 64, 810), y0 = Y0_GANCHO;
  if (y0 < 260 || y0 + h > 600) throw new Error(`[pontas] gancho fora de y 260–600 (${y0}–${Math.round(y0 + h)})`);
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
export type Tom = "mant" | "coral" | "menta";
const TOM: Record<Tom, [string, string, string]> = { mant: [CC.traco, CC.mant, CC.traco], coral: [CC.traco, CC.coral, CC.traco], menta: ["#0F3B2C", CC.menta, "#0F3B2C"] };
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom }> = ({ x = 540, y, texto, tam: tam0 = 84, em, t, tom = "mant" }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  if (texto.split(/\s+/).length > 6) throw new Error(`[pontas] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto) && texto !== "1 CM POR MÊS") throw new Error(`[pontas] número na tela: ${texto}`);
  if (/virada|plot|maluca|espera/i.test(texto)) throw new Error(`[pontas] meta-comentário proibido: ${texto}`);
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 860 ? Math.floor((tam0 * 850) / w0) : tam0;
  if (tam < 56) throw new Error(`[pontas] rótulo "${texto}" precisa de ${tam} px para caber`);
  const w = mede(tam), xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (y < 250 + tam * 0.6 || y > 1130 - tam * 0.6) throw new Error(`[pontas] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * ent(t, em, 10)})`, opacity: vis(t, em) }}>{texto}</div>;
};
export const Rotulos: React.FC<{ t: number; lista: [number, string, Tom, number][]; mostra?: boolean }> = ({ t, lista, mostra = true }) => {
  const i = lista.reduce((a, l, k) => (l[0] <= t ? k : a), -1);
  if (i < 0 || !mostra) return null;
  const [em, texto, tom, y] = lista[i];
  return <Rot texto={texto} em={em} t={t} tom={tom} y={y} />;
};
export { EXPR, mixExpr, troca };
export type { ExprPalito, PosePalito };
