// Peças comuns das cenas do Short "abelha" (60 fps): relógio do plano, curvas, câmera, as duas camadas 3D (o JARDIM de
// maquete ao entardecer, desfocado em CSS atrás dos macros e renderizado com a MESMA câmera = paralaxe de verdade; e o
// MACRO por cima, num grupo em escala de maquete), o Palito (recorte 2D billboard), o texto-gancho, os rótulos e os textos
// da versão TikTok.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { PalitoG, SombraPalito, troca, type PalitoProps } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, c01, lente, m3, mix } from "../../kit/banho/base";
import { CB, Jardim } from "../../kit/abelha/base";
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
/** mola que parte do repouso, passa ~10% e assenta. `z` = amortecimento (0,8 padrão) */
export const mola = (t: number, em: number, dur = 0.6, z = 0.8) => { const x = (t - em) / dur; if (x <= 0) return 0; const w = 7, a = (5 * z) / 0.8; return 1 - Math.exp(-a * x) * (Math.cos(w * x) + (a / w) * Math.sin(w * x)); };
export const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
export const QuadroFixo = React.createContext<number | null>(null);
/** "tiktok" troca o texto-gancho dos quadros 0–119 pelo texto nativo e põe o cartão final (1500–1589) */
export const Variante = React.createContext<"youtube" | "tiktok">("youtube");
/** relógio do plano n: f (quadro do vídeo), t (s), tl (s desde o corte), u (0–1 no plano) */
export const useP = (n: number) => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, a = TS(n), b = TS(n + 1); return { f, t, tl: t - a, u: c01((f - QI(n)) / (QI(n + 1) - QI(n))), a, b }; };
export const graus = (g: number) => (g * PI) / 180;

// ---------- câmera ----------
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
export const avanca = (c: Cam, k: number): Cam => ({ ...c, pos: m3(c.pos, c.alvo, k) });
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
export type Orb = { c: Vec3; r: number; yaw: number; el: number; mm: number; rol?: number };
export const camOrb = (o: Orb): Cam => camMM(esf(o.c, o.r, o.yaw, o.el), o.c, o.mm, o.rol ?? 0);
export const mixOrb = (a: Orb, b: Orb, k: number): Cam => camOrb({ c: m3(a.c, b.c, k), r: mix(a.r, b.r, k), yaw: mix(a.yaw, b.yaw, k), el: mix(a.el, b.el, k), mm: mix(a.mm, b.mm, k), rol: mix(a.rol ?? 0, b.rol ?? 0, k) });

// ---------- o macro dentro do jardim ----------
/** onde fica o grupo do macro no jardim (m) e a escala (a abelha de ~1,25 unidade mede 3,75 cm) */
export const Q: Vec3 = [-0.45, 0.62, 1.25];
export const SQ = 0.03;
/** câmera do macro (unidades locais) → câmera do jardim (m) */
export const noMundo = (c: Cam, q: Vec3 = Q, s = SQ): Cam => ({ ...c, pos: [q[0] + s * c.pos[0], q[1] + s * c.pos[1], q[2] + s * c.pos[2]], alvo: [q[0] + s * c.alvo[0], q[1] + s * c.alvo[1], q[2] + s * c.alvo[2]] });
export const doMundo = (c: Cam, q: Vec3 = Q, s = SQ): Cam => ({ ...c, pos: [(c.pos[0] - q[0]) / s, (c.pos[1] - q[1]) / s, (c.pos[2] - q[2]) / s], alvo: [(c.alvo[0] - q[0]) / s, (c.alvo[1] - q[1]) / s, (c.alvo[2] - q[2]) / s] });

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg></AbsoluteFill>
);
/** o JARDIM com a câmera do mundo; `borra` = desfoque (px) do bokeh dos macros; `luz` escurece (rampa suave) */
export const JardimCam: React.FC<{ cam: Cam; t: number; borra?: number; luz?: number; dx?: number; children?: React.ReactNode; semBanco?: boolean }> = ({ cam, t, borra = 0, luz = 1, dx = 0, children, semBanco }) => (
  <AbsoluteFill style={{ backgroundColor: CB.fundo }}>
    <AbsoluteFill style={{ filter: borra > 0.3 || luz < 0.999 ? `blur(${borra}px) brightness(${0.35 + 0.65 * luz})` : undefined, transform: borra > 0.3 ? `translateX(${dx}px) scale(${1 + 0.0035 * borra})` : undefined }}>
      <CenaB cam={cam} fundo={CB.fundo} alvo={[0, 0.5, 0]} area={4} chave={0.55 * luz} amb={0.55 * luz} rim={1.1 * luz} corChave="#FFC888" hemi={["#FFE2B0", "#0E1A12"]} corAmb="#FFE0B8" corRim="#FFB060" near={0.004} far={80} nevoa={[6, 26]}>
        <Jardim t={t} luz={luz} semBanco={semBanco} />
        {children}
      </CenaB>
    </AbsoluteFill>
    {borra > 0.3 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(6,12,8,0.5) 100%)" }} /> : null}
  </AbsoluteFill>
);
/** o MACRO (canvas transparente por cima): luz dourada de recorte do entardecer */
export const Macro: React.FC<{ cam: Cam; alvo?: Vec3; children: React.ReactNode; luz?: number; fria?: number; area?: number; near?: number }> = ({ cam, alvo = [0, 0.3, 0], children, luz = 1, fria = 0, area = 2.2, near = 0.02 }) => (
  <CenaB cam={cam} alvo={alvo} area={area} fundo={null} near={near} far={400} chave={0.95 * luz} amb={0.85 * luz} rim={1.7 * luz} corChave={fria > 0.5 ? "#D8E6FF" : "#FFE2B4"} hemi={[fria > 0.5 ? "#DCE8FF" : "#FFF1D6", "#1A2A1E"]} corAmb={fria > 0.5 ? "#D6E2F5" : "#FFE9C9"} corRim={fria > 0.5 ? "#BFD4FF" : "#FFC270"}>
    {children}
  </CenaB>
);
/** escurecimento/esfriamento suave da cena inteira (rampa de 8–12 quadros, nunca flash) */
export const Luz: React.FC<{ k: number; cor?: string; max?: number }> = ({ k, cor = "#020604", max = 0.55 }) => (k >= 0.999 ? null : <AbsoluteFill style={{ backgroundColor: cor, opacity: max * (1 - k) }} />);

// ---------- o Palito no mundo (recorte 2D billboard) ----------
/** o Palito tem 1,0 m em pé: cabeça (diâmetro) DW = 0,4 m */
export const DW = 0.4;
export const tela = (cam: Cam, p: Vec3) => { const q = projetar(cam, p); return { ...q, D: DW * q.ppu }; };
export type Caixa = { x0: number; x1: number; y0: number; y1: number };
export const caixaPal = (cam: Cam, ancora3: Vec3, rel: Caixa) => { const s = tela(cam, ancora3); return { s, x0: s.x + rel.x0 * s.D, x1: s.x + rel.x1 * s.D, y0: s.y + rel.y0 * s.D, y1: s.y + rel.y1 * s.D }; };
export type PalMundoP = Omit<PalitoProps, "x" | "y" | "D"> & { cam: Cam; ancora3: Vec3; nome?: string; caixaRel: Caixa; minAlt?: number; inteiro?: boolean; faixa?: [number, number]; sombra?: number; opacidade?: number };
export const PalMundo: React.FC<PalMundoP> = ({ cam, ancora3, nome = "", caixaRel, minAlt = 0, inteiro = true, faixa, sombra = -1, opacidade = 1, ...r }) => {
  const c = caixaPal(cam, ancora3, caixaRel), s = c.s;
  if (s.prof <= 0.05 || opacidade <= 0.003) return null;
  if (minAlt && c.y1 - c.y0 < minAlt) throw new Error(`[abelha] Palito ${nome} com ${Math.round(c.y1 - c.y0)} px de altura (mínimo ${minAlt})`);
  if (inteiro && (c.x0 < 0 || c.x1 > 1080 || c.y0 < 0 || c.y1 > 1920)) throw new Error(`[abelha] Palito ${nome} cortado pela borda (${Math.round(c.x0)}–${Math.round(c.x1)} × ${Math.round(c.y0)}–${Math.round(c.y1)})`);
  if (faixa && (c.y0 < faixa[0] || c.y1 > faixa[1])) throw new Error(`[abelha] Palito ${nome} fora da faixa y ${faixa[0]}–${faixa[1]} (${Math.round(c.y0)}–${Math.round(c.y1)})`);
  return (<Svg>
    <g opacity={opacidade}>
      {sombra > -1 ? <SombraPalito x={s.x + sombra * s.D} y={c.y1 + 0.02 * s.D} w={0.95 * s.D} /> : null}
      <PalitoG x={s.x} y={s.y} D={s.D} tracoPx={Math.max(14, 0.054 * s.D)} maoPx={Math.max(22, 0.084 * s.D)} punhoPx={Math.max(46, 0.18 * s.D)} {...r} />
    </g>
  </Svg>);
};

// ---------- o texto-gancho ----------
export const medeGancho = (l: [string, string], maxW = 820) => {
  const med = (s: string, tam: number) => larguraTexto(s, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * (1 - 0.01 * 0.6);
  for (let tam = 120; tam >= 110; tam -= 2) for (let sx = 1; sx >= 0.679; sx -= 0.01) { const w = Math.max(med(l[0], tam), med(l[1], tam)) * sx; if (w <= maxW) return { tam, sx, w }; }
  throw new Error(`[abelha] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
export const Y0_GANCHO = 272;
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: Y0_GANCHO, y1: Y0_GANCHO + 2 * g.tam * 1.06 + 40, w: Math.max(g.w + 64, 810) }; };
/** o texto-gancho: caixa verde-folha escura #0E1A12 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~75% da largura, y 260–600 */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 10 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 64, 810), y0 = Y0_GANCHO;
  if (y0 < 260 || y0 + h > 600) throw new Error(`[abelha] gancho fora de y 260–600 (${y0}–${Math.round(y0 + h)})`);
  const k = bezBat(c01((t - em) / (q / FPS))), op = c01(((t - em) * FPS + 1) / 4);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: op }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(14,26,18,0.85)" }} />
    <div style={{ position: "absolute", left: 540 - 1500, width: 3000, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${g.sx})`, transformOrigin: "1500px 0" }}>
      {linhas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};

// ---------- rótulos (um texto por vez; scale 0,9→1 em 10 quadros; ≤ 6 palavras) ----------
const ent = (t: number, em: number, q = 10) => troca(t, em, q / FPS);
const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));
export type Tom = "mant" | "coral" | "menta";
const TOM: Record<Tom, [string, string, string]> = { mant: [CB.fundoE, CB.mant, CB.fundoE], coral: ["#FFFFFF", CB.coral, "#5A160C"], menta: ["#0F3B2C", CB.menta, "#0F3B2C"] };
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export const TEXTOS_OK = ["POR QUE ELA MORRE AO PICAR?", "FERRÃO COM FARPAS", "COMO UM ANZOL", "TRAVA NA PELE", "ELA TENTA FUGIR", "ARRANCA O VENENO", "E PARTE DA BARRIGA", "MORRE POUCO DEPOIS", "CONTINUA BOMBEANDO", "SOZINHO", "CHEIRO DE BANANA", "CHAMA AS OUTRAS", "NO BRASIL", "QUASE TODAS AFRICANIZADAS", "ATACAM EM GRUPO", "TIRE NA HORA", "E SAIA DE PERTO"];
export const caixaRot = (texto: string, y: number, tam0 = 84) => {
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 860 ? Math.floor((tam0 * 850) / w0) : tam0, h = tam * 1.0 + Math.round(tam * 0.16) + Math.round(tam * 0.2) + 2 * Math.max(4, Math.round(tam * 0.07));
  return { tam, w: mede(tam), y0: y - h / 2, y1: y + h / 2 };
};
const checaTexto = (texto: string) => {
  if (!TEXTOS_OK.includes(texto)) throw new Error(`[abelha] texto fora da lista do pedido: ${texto}`);
  if (texto.split(/\s+/).length > 6) throw new Error(`[abelha] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto)) throw new Error(`[abelha] número na tela: ${texto}`);
  if (/virada|plot|louco vem/i.test(texto)) throw new Error(`[abelha] meta-comentário proibido: ${texto}`);
};
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom; ate?: number }> = ({ x = 540, y, texto, tam: tam0 = 84, em, t, tom = "mant", ate = Infinity }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  checaTexto(texto);
  const { tam, w, y0, y1 } = caixaRot(texto, y, tam0);
  if (tam < 56) throw new Error(`[abelha] rótulo "${texto}" precisa de ${tam} px para caber`);
  const xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (y0 < 260 || y1 > 600) throw new Error(`[abelha] rótulo "${texto}" fora da zona A (y ${Math.round(y0)}–${Math.round(y1)})`);
  // saída (quando outro texto troca este): encolhe 1→0,9 e some em 10 quadros, nunca seco
  const sai = t >= ate ? c01(((t - ate) * FPS) / 10) : 0;
  if (sai >= 1) return null;
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * ent(t, em, 10)) * (1 - 0.1 * sai)})`, opacity: vis(t, em) * (1 - sai) }}>{texto}</div>;
};
export const Y_TXT = 430;
/** um texto por vez: o primeiro sai (10 quadros) quando o segundo entra */
export const Rotulo: React.FC<{ t: number; em: number; texto: string; tom: Tom; mostra?: boolean; ate?: number }> = ({ t, em, texto, tom, mostra = true, ate }) => (mostra ? <Rot texto={texto} em={em} t={t} tom={tom} y={Y_TXT} ate={ate} /> : null);
export const Rotulo2: React.FC<{ t: number; a: [number, string, Tom]; b: [number, string, Tom]; mostra?: boolean }> = ({ t, a, b, mostra = true }) => (mostra ? <>
  <Rot texto={a[1]} em={a[0]} t={t} tom={a[2]} y={Y_TXT} ate={b[0] - 4 / FPS} />
  {t >= b[0] ? <Rot texto={b[1]} em={b[0] + 4 / FPS} t={t} tom={b[2]} y={Y_TXT} /> : null}
</> : null);

// ---------- versão TikTok ----------
const FONTE_TT = "Inter";
let interPronto: Promise<unknown> | null = null;
export const useInter = () => {
  const [h] = React.useState(() => delayRender("abelha: Inter"));
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => { interPronto ??= loadFont({ family: FONTE_TT, url: staticFile("fonts/inter-latin-600-normal.woff2"), weight: "600" }); interPronto.then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};
export const TT_TEXTO = "ela morre só por ter te picado";
export const TT_CARTAO = ["MANDA PRA QUEM TEM", "PAVOR DE ABELHA"] as const;
/** caixa do texto nativo (y 300–520): branco arredondado (raio 16), preto, Inter semibold 66 px, minúsculas */
export const caixaTTNativo = () => { const tam = 66, w = larguraTexto(TT_TEXTO, { fontSize: tam, fontWeight: 600, fontFamily: FONTE_TT }); const linhas = w + 56 > 900 ? 2 : 1; const h = linhas * tam * 1.2 + 32; return { tam, linhas, w: Math.min(900, w + 56), y0: 316, y1: 316 + h }; };
export const TextoNativoTT: React.FC<{ f: number }> = ({ f }) => {
  const ok = useInter();
  if (!ok || f >= 132) return null;
  const c = caixaTTNativo(), sai = f >= 120 ? bezBat(c01((f - 120) / 12)) : 0;
  if (c.y0 < 300 || c.y1 > 520) throw new Error(`[abelha] texto nativo do TikTok fora de y 300–520 (${c.y0}–${c.y1})`);
  const palavras = TT_TEXTO.split(" "), meio = Math.ceil(palavras.length / 2), ls = c.linhas === 2 ? [palavras.slice(0, meio).join(" "), palavras.slice(meio).join(" ")] : [TT_TEXTO];
  return (<AbsoluteFill style={{ transform: `translateY(${-90 * sai}px)`, opacity: 1 - sai }}>
    <div style={{ position: "absolute", left: 540 - c.w / 2, top: c.y0, width: c.w, height: c.y1 - c.y0, background: "#FFFFFF", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONTE_TT, fontWeight: 600, fontSize: c.tam, lineHeight: 1.22, color: "#000000", whiteSpace: "nowrap" }}>
      {ls.map((l) => <div key={l}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};
/** caixa do cartão final (y 700–1050): azul-noite #0E1A23 a 90% com borda menta de 4 px, branco bold condensada */
export const caixaCartao = () => { const tam = 80, w = Math.max(...TT_CARTAO.map((l) => larguraTexto(l, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }))) + 96, h = 2 * tam * 1.08 + 72; return { tam, w, h, y0: 875 - h / 2, y1: 875 + h / 2 }; };
export const CartaoFinalTT: React.FC<{ f: number }> = ({ f }) => {
  const pronto = useFontesProntas();
  if (!pronto || f < 1500) return null;
  const c = caixaCartao(), k = mola((f - 1500) / FPS, 0, 0.5, 0.8), op = c01((f - 1500 + 1) / 10);
  if (c.y0 < 700 || c.y1 > 1050 || c.w > 1000) throw new Error(`[abelha] cartão final fora da caixa (${Math.round(c.y0)}–${Math.round(c.y1)}, ${Math.round(c.w)} px)`);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: "540px 875px", opacity: op }}>
    <div style={{ position: "absolute", left: 540 - c.w / 2, top: c.y0, width: c.w, height: c.h, boxSizing: "border-box", borderRadius: 26, border: `4px solid ${CB.menta}`, background: "rgba(14,26,35,0.9)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: c.tam, lineHeight: 1.08, color: "#FFFFFF", whiteSpace: "nowrap" }}>
      {TT_CARTAO.map((l) => <div key={l}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};
