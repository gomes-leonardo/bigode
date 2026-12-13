// Peças comuns das cenas do Short "comprimido sem água" (60 fps): relógio do plano, curvas, câmera, camadas 3D (o gabinete
// azul-petróleo desfocado atrás dos macros com a MESMA câmera = paralaxe de verdade), o Palito (recorte 2D que sempre olha
// para a câmera, escala pela distância, sombra de contato a 30%) deitado ou sentado, o texto-gancho e os rótulos.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EXPR, PalitoG, SombraPalito, mixExpr, troca, type ExprPalito, type PalitoProps } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, c01, lente, m3, mix, type CenaBP } from "../../kit/banho/base";
import { CA, Gabinete } from "../../kit/anatomia/base";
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
/** deriva lenta e viva da câmera (períodos que dividem 2100 quadros: 350 e 210) */
export const vivo = (c: Cam, t: number, a = 0.002): Cam => ({ ...c, pos: [c.pos[0] + a * Math.sin((2 * PI * t) / (350 / 60)), c.pos[1] + 0.6 * a * Math.sin((2 * PI * t) / (210 / 60) + 1), c.pos[2]] });
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
export const camEsf = (c: Vec3, r: number, yaw: number, el: number, mm: number, rol = 0): Cam => camMM(esf(c, r, yaw, el), c, mm, rol);
export type Orb = { c: Vec3; r: number; yaw: number; el: number; mm: number; rol?: number };
export const mixOrb = (a: Orb, b: Orb, k: number): Cam => camEsf(m3(a.c, b.c, k), mix(a.r, b.r, k), mix(a.yaw, b.yaw, k), mix(a.el, b.el, k), mix(a.mm, b.mm, k), mix(a.rol ?? 0, b.rol ?? 0, k));
export const camOrb = (o: Orb): Cam => camEsf(o.c, o.r, o.yaw, o.el, o.mm, o.rol ?? 0);
export const graus = (g: number) => (g * PI) / 180;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg></AbsoluteFill>
);

// ---------- camadas ----------
/** a luz fria de laboratório (mesma em todos os macros), canvas transparente por cima do fundo */
export const CenaFria: React.FC<CenaBP & { luz?: number }> = ({ luz = 1, chave = 1, amb = 1, rim = 1, ...p }) => (
  <CenaB corChave="#F2F7FF" hemi={["#DCEBFF", "#0E1A23"]} corAmb="#D6E6F5" corRim={CA.ceuL} fundo={null} chave={chave * luz} amb={amb * luz} rim={rim * luz} {...p} />
);
/** o gabinete azul-petróleo desfocado (bokeh) atrás de um macro: 3D de verdade, borrado em CSS; `luz` escurece */
export const O_GAB: Vec3 = [0, 0, 0];
export const GabDesfocado: React.FC<{ cam: Cam; t: number; borra?: number; luz?: number; dx?: number }> = ({ cam, t, borra = 26, luz = 1, dx = 0 }) => (
  <AbsoluteFill style={{ backgroundColor: CA.petroleo }}>
    <AbsoluteFill style={{ filter: `blur(${borra}px) brightness(${0.45 + 0.55 * luz})`, transform: `translateX(${dx}px) scale(1.08)` }}>
      <CenaB cam={{ ...cam, pos: [cam.pos[0] * 4, cam.pos[1] * 4, cam.pos[2] * 2 + 0.3], alvo: [cam.alvo[0] * 4, cam.alvo[1] * 4, cam.alvo[2] - 1] }} fundo={CA.petroleo} chave={0.3} amb={0.5} rim={0.4} near={0.05} far={30}>
        <Gabinete t={t} luz={luz} />
      </CenaB>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 40%, rgba(5,10,14,0.55) 100%)" }} />
  </AbsoluteFill>
);
export const Macro: React.FC<{ cam: Cam; alvo?: Vec3; children: React.ReactNode; near?: number; area?: number; luz?: number }> = ({ cam, alvo = [0, 0, 0], children, near = 0.005, area = 0.25, luz = 1 }) => (
  <CenaFria cam={cam} alvo={alvo} area={area} chave={0.95} amb={0.9} rim={1.5} luz={luz} near={near} far={30}>{children}</CenaFria>
);
/** escurecimento/clareamento suave da cena inteira (rampa de 8–12 quadros, nunca flash) */
export const Luz: React.FC<{ k: number }> = ({ k }) => (k >= 0.999 ? null : <AbsoluteFill style={{ backgroundColor: "#03080C", opacity: 0.55 * (1 - k) }} />);

// ---------- o Palito no mundo (recorte 2D billboard) ----------
/** o Palito tem 1,0 m em pé: cabeça (diâmetro) DW = 0,4 m */
export const DW = 0.4;
/** onde um ponto do mundo cai na tela (px) e o diâmetro da cabeça (px) nessa profundidade */
export const tela = (cam: Cam, p: Vec3) => { const q = projetar(cam, p); return { ...q, D: DW * q.ppu }; };
export type PalMundoP = Omit<PalitoProps, "x" | "y" | "D"> & { cam: Cam; ancora3: Vec3; nome?: string; caixaRel: { x0: number; x1: number; y0: number; y1: number }; minLarg?: number; minAlt?: number; inteiro?: boolean; faixa?: [number, number]; sombra?: number; opacidade?: number };
/** caixa do Palito na tela (px) a partir de uma caixa relativa (em D) em volta da âncora */
export const caixaPal = (cam: Cam, ancora3: Vec3, rel: { x0: number; x1: number; y0: number; y1: number }) => { const s = tela(cam, ancora3); return { s, x0: s.x + rel.x0 * s.D, x1: s.x + rel.x1 * s.D, y0: s.y + rel.y0 * s.D, y1: s.y + rel.y1 * s.D }; };
export const PalMundo: React.FC<PalMundoP> = ({ cam, ancora3, nome = "", caixaRel, minLarg = 0, minAlt = 0, inteiro = true, faixa, sombra = -1, opacidade = 1, ...r }) => {
  const c = caixaPal(cam, ancora3, caixaRel), s = c.s;
  if (s.prof <= 0.05 || opacidade <= 0.003) return null;
  if (minLarg && c.x1 - c.x0 < minLarg) throw new Error(`[comprimido] Palito ${nome} com ${Math.round(c.x1 - c.x0)} px de largura (mínimo ${minLarg})`);
  if (minAlt && c.y1 - c.y0 < minAlt) throw new Error(`[comprimido] Palito ${nome} com ${Math.round(c.y1 - c.y0)} px de altura (mínimo ${minAlt})`);
  if (inteiro && (c.x0 < 0 || c.x1 > 1080 || c.y0 < 0 || c.y1 > 1920)) throw new Error(`[comprimido] Palito ${nome} cortado pela borda (${Math.round(c.x0)}–${Math.round(c.x1)} × ${Math.round(c.y0)}–${Math.round(c.y1)})`);
  if (faixa && (c.y0 < faixa[0] || c.y1 > faixa[1])) throw new Error(`[comprimido] Palito ${nome} fora da faixa y ${faixa[0]}–${faixa[1]} (${Math.round(c.y0)}–${Math.round(c.y1)})`);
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
  throw new Error(`[comprimido] gancho "${l.join(" / ")}" não cabe a 110–120 px`);
};
export const Y0_GANCHO = 272;
export const caixaGancho = (linhas: [string, string]) => { const g = medeGancho(linhas); return { y0: Y0_GANCHO, y1: Y0_GANCHO + 2 * g.tam * 1.06 + 40, w: Math.max(g.w + 64, 810) }; };
/** o texto-gancho: caixa azul-petróleo escura #0E1A23 a 85%, branco, bold condensada, 2 linhas 110–120 px, ~75% da largura, y 260–600 */
export const Topo: React.FC<{ linhas: [string, string]; em: number; t: number; q?: number }> = ({ linhas, em, t, q = 10 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const g = medeGancho(linhas), padY = 20, h = 2 * g.tam * 1.06 + 2 * padY, w = Math.max(g.w + 64, 810), y0 = Y0_GANCHO;
  if (y0 < 260 || y0 + h > 600) throw new Error(`[comprimido] gancho fora de y 260–600 (${y0}–${Math.round(y0 + h)})`);
  const k = bezBat(c01((t - em) / (q / FPS))), op = c01(((t - em) * FPS + 1) / 4);
  return (<AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `540px ${y0 + h / 2}px`, opacity: op }}>
    <div style={{ position: "absolute", left: 540 - w / 2, top: y0, width: w, height: h, borderRadius: 18, background: "rgba(14,26,35,0.85)" }} />
    <div style={{ position: "absolute", left: 540 - 1500, width: 3000, top: y0 + padY, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: g.tam, lineHeight: 1.06, letterSpacing: "-0.01em", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap", transform: `scaleX(${g.sx})`, transformOrigin: "1500px 0" }}>
      {linhas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  </AbsoluteFill>);
};

// ---------- rótulos (um texto por vez; scale 0,9→1 em 10 quadros; ≤ 6 palavras) ----------
const ent = (t: number, em: number, q = 10) => troca(t, em, q / FPS);
const vis = (t: number, em: number, q = 4) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));
export type Tom = "mant" | "coral" | "menta";
const TOM: Record<Tom, [string, string, string]> = { mant: [CA.petroleoE, CA.mant, CA.petroleoE], coral: [CA.petroleoE, CA.coral, CA.petroleoE], menta: ["#0F3B2C", CA.menta, "#0F3B2C"] };
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
export const TEXTOS_OK = ["COMPRIMIDO SEM ÁGUA FAZ MAL?", "ENGOLIU A SECO", "SECO, NÃO ESCORREGA", "GRUDA NO ESÔFAGO", "O TUBO DA COMIDA", "EMPACA NO MEIO DO PEITO", "A MAIOR ARTÉRIA DO CORPO", "DERRETE PARADO", "MUITOS SÃO ÁCIDOS", "CONCENTRADO NUM PONTO", "CORRÓI A PAREDE", "VIRA ÚLCERA", "DÓI AO ENGOLIR", "TOMAR À NOITE", "DEITAR LOGO DEPOIS PIORA", "SEM GRAVIDADE", "MENOS SALIVA", "FICA MAIS TEMPO", "MUITAS BULAS PEDEM", "COPO CHEIO DE ÁGUA", "E FICAR EM PÉ", "JÁ ENGOLIU A SECO?", "AORTA"];
/** caixa (px) de um rótulo centrado em y com o tamanho padrão */
export const caixaRot = (texto: string, y: number, tam0 = 84) => {
  const mede = (z: number) => larguraTexto(texto, { fontSize: z, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + z * 0.76;
  const w0 = mede(tam0), tam = w0 > 860 ? Math.floor((tam0 * 850) / w0) : tam0, h = tam * 1.0 + Math.round(tam * 0.16) + Math.round(tam * 0.2) + 2 * Math.max(4, Math.round(tam * 0.07));
  return { tam, w: mede(tam), y0: y - h / 2, y1: y + h / 2 };
};
const checaTexto = (texto: string) => {
  if (!TEXTOS_OK.includes(texto)) throw new Error(`[comprimido] texto fora da lista do pedido: ${texto}`);
  if (texto.split(/\s+/).length > 6) throw new Error(`[comprimido] rótulo "${texto}" com mais de 6 palavras`);
  if (/\d/.test(texto)) throw new Error(`[comprimido] número na tela: ${texto}`);
  if (/virada|plot|louco vem/i.test(texto)) throw new Error(`[comprimido] meta-comentário proibido: ${texto}`);
};
export const Rot: React.FC<{ x?: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom; ate?: number }> = ({ x = 540, y, texto, tam: tam0 = 84, em, t, tom = "mant", ate = Infinity }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  checaTexto(texto);
  const { tam, w, y0, y1 } = caixaRot(texto, y, tam0);
  if (tam < 56) throw new Error(`[comprimido] rótulo "${texto}" precisa de ${tam} px para caber`);
  const xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (y0 < 260 || y1 > 600) throw new Error(`[comprimido] rótulo "${texto}" fora da zona A (y ${Math.round(y0)}–${Math.round(y1)})`);
  // saída (quando outro texto troca este): encolhe 1→0,9 e some em 8 quadros, nunca seco
  const sai = t >= ate ? c01((t - ate) * FPS / 8) : 0;
  if (sai >= 1) return null;
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * ent(t, em, 10)) * (1 - 0.1 * sai)})`, opacity: vis(t, em) * (1 - sai) }}>{texto}</div>;
};
export const Y_TXT = 430;
export const Rotulo: React.FC<{ t: number; em: number; texto: string; tom: Tom; mostra?: boolean; ate?: number }> = ({ t, em, texto, tom, mostra = true, ate }) => (mostra ? <Rot texto={texto} em={em} t={t} tom={tom} y={Y_TXT} ate={ate} /> : null);

/** ETIQUETA 3D (S06: AORTA): texto bold condensado sobre uma placa de vidro; a placa é 3D (desenhada na cena), o texto acompanha */
export const caixaEtq = (texto: string, y: number) => { const tam = 58, w = larguraTexto(texto, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.04 + 56, h = 84; return { tam, w, h, y0: y - h / 2, y1: y + h / 2 }; };
export const EtiquetaTexto: React.FC<{ texto: string; x: number; y: number; k: number; tom: "menta" | "coral" | "vinho"; pulso?: number }> = ({ texto, x, y, k, tom, pulso: pu = 0 }) => {
  const pronto = useFontesProntas();
  if (!pronto || k <= 0.003) return null;
  checaTexto(texto);
  const c = caixaEtq(texto, y), cor = tom === "menta" ? CA.menta : tom === "vinho" ? "#8E2A3A" : CA.coral, esc = tom === "menta" ? "#0F3B2C" : tom === "vinho" ? "#3A0A14" : "#3A1008";
  if (c.h > 90) throw new Error(`[comprimido] etiqueta ${texto} com ${c.h} px`);
  return <div style={{ ...TXT, left: x, top: y, width: c.w, height: c.h, marginLeft: -c.w / 2, marginTop: -c.h / 2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: c.tam, color: "#FFFFFF", borderRadius: 16, border: `4px solid ${cor}`, background: `linear-gradient(180deg, ${cor}CC, ${esc}B3)`, boxShadow: `0 0 ${18 + 22 * pu}px ${cor}AA, inset 0 2px 0 rgba(255,255,255,0.55)`, WebkitTextStroke: `2px ${esc}`, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 1.6) }}>{texto}</div>;
};
export { EXPR, mixExpr, troca };
export type { ExprPalito };
