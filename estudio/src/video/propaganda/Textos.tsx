// Textos do anúncio: zona A (y 260-600, um texto por vez, entra com scale 0,9 -> 1,0 em 10 quadros e fica parado)
// e legendas karaokê na zona C (createTikTokStyleCaptions, 1-2 palavras por bloco, palavra falada em manteiga).
// Toda caixa é medida com measureText e validada quadro a quadro (zona, largura, folga mínima de 60 px em y entre
// quaisquer textos, inclusive os textos 3D projetados dos cartões, da placa e da etiqueta; legenda fora do rosto
// do Palito e do celular). A validação lança erro antes de qualquer render errado.
import React from "react";
import { createTikTokStyleCaptions, type TikTokPage } from "@remotion/captions";
import { measureText } from "@remotion/layout-utils";
import * as THREE from "three";
import { CEL } from "../../../kit/propaganda-fabrica/celular";
import { geoPalito } from "./PalitoCamada";
import { VOZ, TOTAL, camera, celular, clamp, EASE_OBJ, montaCamera, planoDe, PLANOS, posCartao, posPlaca, posTag, projeta, retTexto3D, Q_MERGULHO, Q_TV } from "./linha";

export const FONTE = "Barlow Condensed";
export const COR = { branco: "#FFFFFF", manteiga: "#FFD45C", coral: "#E0533F", ciano: "#3FD8FF", menta: "#5BE3B0", dourado: "#FFC93C", navyCaixa: "#0B1024", navy: "#0E1630" };

type TextoA = { linhas: string[]; cor: string; ini: number; fim: number; gancho?: boolean; pulso?: boolean };
export const TEXTOS_A: TextoA[] = [
  { linhas: ["TODO MUNDO", "TÁ VENDO"], cor: COR.manteiga, ini: 0, fim: 168, gancho: true },
  { linhas: ["PARECE", "IMPOSSÍVEL?"], cor: COR.coral, ini: 306, fim: 370 },
  { linhas: ["3D"], cor: COR.branco, ini: 370, fim: 407 },
  { linhas: ["ROTEIRO"], cor: COR.branco, ini: 407, fim: 440 },
  { linhas: ["EDIÇÃO"], cor: COR.branco, ini: 440, fim: 485 },
  { linhas: ["VOZ"], cor: COR.branco, ini: 485, fim: 536 },
  { linhas: ["DIFÍCIL", "DEMAIS?"], cor: COR.coral, ini: 536, fim: 607 },
  { linhas: ["COM IA"], cor: COR.ciano, ini: 723, fim: 786 },
  { linhas: ["SEM", "APARECER"], cor: COR.menta, ini: 786, fim: 849 },
  { linhas: ["SEM SABER", "EDITAR"], cor: COR.menta, ini: 849, fim: 898 },
  { linhas: ["POR SÓ", "R$ 27"], cor: COR.dourado, ini: 1467, fim: 1548 },
  { linhas: ["CLICA", "NO LINK"], cor: COR.menta, ini: 1570, fim: 1619, pulso: true },
  { linhas: ["COMEÇA", "HOJE"], cor: COR.menta, ini: 1619, fim: 1662 },
  { linhas: ["TODO MUNDO", "TÁ VENDO"], cor: COR.manteiga, ini: 1722, fim: 99999, gancho: true },
];
/** todo texto que pode aparecer na tela (para conferir a lista do pedido) */
export const TEXTOS_3D = ["FÁBRICA DE VÍDEOS CURTOS COM IA", "PASSO A PASSO COMPLETO", "PROMPTS PRONTOS", "SEU PRIMEIRO VÍDEO DO ZERO", "ATÉ COM VOZ GRATUITA", "R$ 27"];

const TAM_A = 118;
const ENTRE_A = 0.96;
const PAD_Y_A = 22;
const CY_A = 425;
const RAIO = 22;

export const mede = (t: string, tam: number, peso = "800", fam = FONTE) =>
  measureText({ text: t, fontFamily: fam, fontSize: tam, fontWeight: peso, letterSpacing: "0px", validateFontIsLoaded: true }).width;

type Caixa = { x0: number; y0: number; x1: number; y1: number };
const caixaA = (t: TextoA): Caixa => {
  const w = Math.max(360, Math.max(...t.linhas.map((l) => mede(l, TAM_A))) + 110);
  const h = t.linhas.length * TAM_A * ENTRE_A + 2 * PAD_Y_A;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: CY_A - h / 2, y1: CY_A + h / 2 };
};

/** estado da zona A: um texto por vez; troca rolando dentro da caixa quando um emenda no outro */
export const zonaA = (f: number) => {
  type Vis = { t: TextoA; dy: number; a: number; esc: number };
  const vis: Vis[] = [];
  let caixa: (Caixa & { k: number }) | null = null;
  for (let i = 0; i < TEXTOS_A.length; i++) {
    const t = TEXTOS_A[i];
    if (f < t.ini) continue;
    const prox = TEXTOS_A[i + 1];
    const troca = !!prox && prox.ini === t.fim;
    const ant = TEXTOS_A[i - 1];
    const veio = !!ant && ant.fim === t.ini;
    const entraT = t.ini === 0 ? 1 : EASE_OBJ(clamp((f - t.ini) / 10));
    const saiT = troca ? EASE_OBJ(clamp((f - (t.fim - 4)) / 10)) : EASE_OBJ(clamp((f - t.fim) / 11));
    if (saiT >= 1) continue;
    const cx = caixaA(t);
    const pulso = t.pulso ? 1 + 0.06 * Math.sin(Math.PI * clamp((f - t.ini - 8) / 14)) : 1;
    if (troca) vis.push({ t, dy: -70 * saiT, a: 1 - saiT, esc: pulso });
    else vis.push({ t, dy: -40 * saiT, a: 1 - saiT, esc: (veio ? 1 : 0.9 + 0.1 * entraT) * (1 - 0.04 * saiT) * pulso });
    if (veio) {
      vis[vis.length - 1].dy += 60 * (1 - entraT);
      vis[vis.length - 1].a *= entraT;
      vis[vis.length - 1].esc *= 0.9 + 0.1 * entraT;
    }
    let k = entraT;
    let alvo: Caixa = cx;
    if (veio) {
      const ca = caixaA(ant);
      alvo = { x0: ca.x0 + (cx.x0 - ca.x0) * entraT, x1: ca.x1 + (cx.x1 - ca.x1) * entraT, y0: ca.y0 + (cx.y0 - ca.y0) * entraT, y1: ca.y1 + (cx.y1 - ca.y1) * entraT };
      k = 1;
    }
    if (!troca) k *= 1 - saiT;
    caixa = { ...alvo, k };
  }
  return { vis, caixa };
};

export const ZonaA: React.FC<{ f: number }> = ({ f }) => {
  const { vis, caixa } = zonaA(f);
  if (!caixa || caixa.k <= 0.001) return null;
  const cx = (caixa.x0 + caixa.x1) / 2;
  const cy = (caixa.y0 + caixa.y1) / 2;
  const esc = 0.9 + 0.1 * caixa.k;
  return (
    <div style={{ position: "absolute", left: caixa.x0, top: caixa.y0, width: caixa.x1 - caixa.x0, height: caixa.y1 - caixa.y0, transform: `scale(${esc})`, transformOrigin: `${cx - caixa.x0}px ${cy - caixa.y0}px`, opacity: Math.min(1, caixa.k * 1.3) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: RAIO, background: COR.navyCaixa, opacity: 0.82 }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: RAIO, overflow: "hidden" }}>
        {vis.map((v, i) => (
          <div key={i} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateY(${v.dy}px) scale(${v.esc})`, opacity: v.a }}>
            {v.t.linhas.map((l, j) => (
              <div key={j} style={{ fontFamily: FONTE, fontWeight: 800, fontSize: TAM_A, lineHeight: `${TAM_A * ENTRE_A}px`, color: v.t.cor, letterSpacing: 0, whiteSpace: "nowrap", textShadow: `0 0 28px ${v.t.cor}55` }}>{l}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ legendas (zona C)
const PALAVRAS = VOZ.flatMap((l) => l.palavras);
const paginas = (() => {
  const captions = PALAVRAS.map((w, i) => ({ text: (i === 0 ? "" : " ") + w.w, startMs: w.t0 * 1000, endMs: w.t1 * 1000, timestampMs: null, confidence: null }));
  const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 300 });
  const out: TikTokPage[] = [];
  for (const p of pages) {
    for (let i = 0; i < p.tokens.length; i += 2) {
      const tk = p.tokens.slice(i, i + 2);
      out.push({ ...p, text: tk.map((t) => t.text).join(""), startMs: tk[0].fromMs, tokens: tk, durationMs: tk[tk.length - 1].toMs - tk[0].fromMs });
    }
  }
  return out;
})();
export const PAGINAS = paginas;

const TAM_LEG = 80;
/** altura da legenda por plano (dentro de y 1150-1420; longe do rosto do Palito e do celular) */
const CY_LEG = [1360, 1360, 1360, 1330, 1365, 1365, 1330];
const LEAD = 2;
const FIM_FALA = Math.round(PALAVRAS[PALAVRAS.length - 1].t1 * 60);

export const legendaEm = (f: number) => {
  const ms = ((f + LEAD) / 60) * 1000;
  let idx = 0;
  for (let i = 0; i < paginas.length; i++) if (paginas[i].startMs <= ms) idx = i;
  const p = paginas[idx];
  const iniQ = Math.round((p.startMs / 1000) * 60) - LEAD;
  let entra = idx === 0 ? 1 : EASE_OBJ(clamp((f - iniQ) / 10));
  let pag = p;
  let dest = p.tokens.findIndex((t, j) => t.fromMs <= ms && ms < (p.tokens[j + 1]?.fromMs ?? Infinity));
  // depois do "todo mundo..." final volta ao bloco do quadro 0 ("TODO" aceso), bem antes dos últimos 6 quadros
  if (f > FIM_FALA + 8) {
    const volta = EASE_OBJ(clamp((f - (FIM_FALA + 12)) / 10));
    if (volta > 0) {
      pag = paginas[0];
      dest = 0;
      entra = volta;
    }
  }
  return { pag, dest, entra };
};
/** depois da passagem pela TV (1647) a sala é a do quadro 0: a legenda volta à posição do S01 (loop) */
const planoLeg = (f: number) => (f >= Q_TV ? 0 : planoDe(f));
export const cyLegenda = (f: number) => CY_LEG[planoLeg(f)];
/** centro x da legenda: no S01 vai um pouco para a direita, longe do rosto do Palito sentado à esquerda */
const CX_LEG = [640, 540, 540, 540, 540, 540, 540];
export const cxLegenda = (f: number) => CX_LEG[planoLeg(f)];
export const caixaLegenda = (pag: TikTokPage, f: number) => {
  const w = mede(pag.text.trim().toUpperCase(), TAM_LEG) + 24;
  const cy = cyLegenda(f);
  const cx = cxLegenda(f);
  return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - TAM_LEG * 0.62, y1: cy + TAM_LEG * 0.62 };
};

export const Legenda: React.FC<{ f: number }> = ({ f }) => {
  const { pag, dest, entra } = legendaEm(f);
  const cy = cyLegenda(f);
  const cx = cxLegenda(f);
  return (
    <div style={{ position: "absolute", left: cx - 540, width: 1080, top: cy - TAM_LEG * 0.62, height: TAM_LEG * 1.24, display: "flex", justifyContent: "center", alignItems: "center", transform: `translateY(${(1 - entra) * 14}px)`, opacity: 0.25 + 0.75 * entra }}>
      {pag.tokens.map((t, i) => (
        <span key={i} style={{ fontFamily: FONTE, fontWeight: 800, fontSize: TAM_LEG, lineHeight: 1, whiteSpace: "pre", color: i === dest ? COR.manteiga : COR.branco, WebkitTextStroke: `11px ${COR.navyCaixa}`, paintOrder: "stroke fill", textShadow: "0 4px 14px rgba(11,16,36,0.6)" }}>
          {t.text.toUpperCase()}
        </span>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------ validação
const camV = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.02, 400);
/** retângulos dos textos 3D visíveis no quadro f (projetados com a câmera da cena) */
export const textos3D = (f: number) => {
  const c = camera(f);
  const out: { n: string; c: Caixa }[] = [];
  if (c.conj !== "F") return out;
  const cam = montaCamera(c, camV);
  const pl = PLANOS[planoDe(f)].id;
  const pp = posPlaca(f);
  if (pp.visivel) out.push({ n: "placa do nome", c: retTexto3D(cam, "F", pp.p, [0, 0, 0], pp.esc, [0, 0, 0.03], 1.95, 0.52) });
  if (pl === "S05" || pl === "S06") for (let i = 0; i < 4; i++) {
    const k = posCartao(i, f);
    if (k.visivel && k.k > 0.9) out.push({ n: `cartão ${i + 1}`, c: retTexto3D(cam, "F", k.p, k.rot, k.esc, [0, -0.2, 0.021], 0.5, 0.24) });
  }
  const pt = posTag(f);
  if (pt.visivel && (pl === "S06" || pl === "S07")) out.push({ n: "etiqueta R$ 27", c: retTexto3D(cam, "F", pt.p, pt.rot, pt.esc, [0.1, 0, 0.06], 0.66, 0.3) });
  return out;
};

export const validaTextos = () => {
  const erros: string[] = [];
  let menorGap = Infinity;
  let ondeGap = "";
  for (const t of TEXTOS_A) {
    const c = caixaA(t);
    const palavras = t.linhas.join(" ").split(/\s+/).length;
    if (palavras > 6) erros.push(`zona A com ${palavras} palavras: ${t.linhas.join(" ")}`);
    if (c.y0 < 260 || c.y1 > 600) erros.push(`zona A fora de y 260-600: ${t.linhas.join(" ")} (${c.y0.toFixed(0)}-${c.y1.toFixed(0)})`);
    if (c.x0 < 60 || c.x1 > 940) erros.push(`zona A larga demais: ${t.linhas.join(" ")}`);
  }
  for (const p of paginas) if (p.tokens.length > 2 || p.tokens.length < 1) erros.push(`legenda com ${p.tokens.length} palavras: ${p.text}`);
  let rostoMin = Infinity;
  let rostoOnde = "";
  for (let f = 0; f < TOTAL; f++) {
    const rets: { n: string; c: Caixa }[] = [];
    const za = zonaA(f);
    if (za.caixa && za.caixa.k > 0.001) rets.push({ n: "zona A", c: za.caixa });
    const lg = legendaEm(f);
    const cl = caixaLegenda(lg.pag, f);
    if (cl.y0 < 1150 || cl.y1 > 1420) erros.push(`legenda fora de y 1150-1420 (quadro ${f})`);
    if (cl.x0 < 60 || cl.x1 > 940) erros.push(`legenda larga demais: ${lg.pag.text} (quadro ${f}, ${cl.x0.toFixed(0)}-${cl.x1.toFixed(0)})`);
    rets.push({ n: "legenda", c: cl });
    for (const t of textos3D(f)) rets.push(t);
    for (let i = 0; i < rets.length; i++)
      for (let j = i + 1; j < rets.length; j++) {
        const a = rets[i].c, b = rets[j].c;
        const gx = Math.max(b.x0 - a.x1, a.x0 - b.x1);
        if (gx >= 60) continue; // lado a lado, separados em x
        const gap = Math.max(b.y0 - a.y1, a.y0 - b.y1);
        if (gap < menorGap) { menorGap = gap; ondeGap = `${rets[i].n} x ${rets[j].n} (quadro ${f})`; }
        if (gap < 60) erros.push(`textos a ${gap.toFixed(0)} px: ${rets[i].n} x ${rets[j].n} (quadro ${f})`);
      }
    // legenda x rosto do Palito
    const g = geoPalito(f);
    if (g) {
      const r = g.cabeca;
      const dx = Math.max(cl.x0 - r.x, 0, r.x - cl.x1), dy = Math.max(cl.y0 - r.y, 0, r.y - cl.y1);
      const dist = Math.hypot(dx, dy) - r.r;
      if (dist < rostoMin) { rostoMin = dist; rostoOnde = `quadro ${f}`; }
      if (dist < 0) erros.push(`legenda cobre o rosto do Palito (quadro ${f})`);
      if (za.caixa && za.caixa.k > 0.5) {
        const z = za.caixa;
        const d2 = Math.hypot(Math.max(z.x0 - r.x, 0, r.x - z.x1), Math.max(z.y0 - r.y, 0, r.y - z.y1)) - r.r;
        if (d2 < 0) erros.push(`zona A cobre o rosto do Palito (quadro ${f})`);
      }
    }
    // legenda x celular
    const ce = celular(f);
    const c = camera(f);
    if (ce.visivel && c.conj === "S" && f < Q_MERGULHO - 10) {
      const cam = montaCamera(c, camV);
      const p = projeta(cam, ce.pos, "S");
      const hpx = (CEL.h * 960) / Math.tan((c.fov * Math.PI) / 360) / p.z;
      // no mergulho a tela do celular já é o quadro inteiro (vira o mundo da fábrica): não conta como "objeto"
      if (hpx < 1000 && p.y + hpx * 0.5 > cl.y0 && p.y - hpx * 0.5 < cl.y1 && Math.abs(p.x - 540) < (cl.x1 - cl.x0) / 2 + hpx * 0.25) erros.push(`legenda sobre o celular (quadro ${f})`);
    }
  }
  if (erros.length) throw new Error("Validação de textos falhou:\n" + Array.from(new Set(erros)).slice(0, 400).join("\n"));
  const msg = `VALIDACAO_TEXTOS menor folga em y entre textos ${menorGap.toFixed(1)} px: ${ondeGap}; legenda mais perto do rosto do Palito: ${rostoMin.toFixed(0)} px (${rostoOnde}); blocos de legenda ${paginas.length}, máx. ${Math.max(...paginas.map((p) => p.tokens.length))} palavras`;
  console.log(msg);
  return { menorGap, ondeGap, msg };
};
