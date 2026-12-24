// Textos do Short "soluco" (base do Short arrepiado): rótulo da zona A (y 260-600, um por vez, troca rolando dentro da mesma caixa),
// legendas da narração na zona C (y 1150-1350, createTikTokStyleCaptions, 1-2 palavras por bloco, palavra falada em
// manteiga) e os elementos da versão TikTok (texto nativo 0-119 e cartão final 1560-1649). Toda caixa é medida com
// measureText e validada (zona, largura, distância mínima de 60 px entre retângulos de texto) antes do render.
import React from "react";
import { createTikTokStyleCaptions, type TikTokPage } from "@remotion/captions";
import { measureText } from "@remotion/layout-utils";
import { CORTES, VOZ, clamp, EASE_OBJ, mola, smooth } from "./linha";

export const FONTE = "Barlow Condensed";
export const FONTE_TT = "Inter";
export const COR = {
  branco: "#FFFFFF",
  manteiga: "#FFD45C",
  ouro: "#F5C95A",
  laranja: "#F08A4B",
  azul: "#8FB4E6",
  eletrico: "#F2E35A",
  menta: "#7FE0C0",
  coral: "#FF8A76",
  pessego: "#E8B08C",
  bebe: "#9FD0F0",
  ar: "#7FD4E8",
  leite: "#F6EEDC",
  navyCaixa: "#0B1024",
  navy: "#0E1630",
};

export type Variante = "youtube" | "tiktok";
type TextoA = { linhas: string[]; cor: string; ini: number; fim: number; gancho?: boolean };

export const TEXTOS_A: TextoA[] = [
  { linhas: ["SOLUÇO: POR QUE FUNCIONA?"], cor: COR.branco, ini: 0, fim: 186, gancho: true },
  { linhas: ["O SOLUÇO VOLTA"], cor: COR.coral, ini: 229, fim: 312 },
  { linhas: ["O OUTRO LADO", "DO COPO"], cor: COR.menta, ini: 388, fim: 500 },
  { linhas: ["DE CABEÇA BAIXA"], cor: COR.menta, ini: 573, fim: 652 },
  { linhas: ["A BARRIGA", "APERTA"], cor: COR.pessego, ini: 695, fim: 755 },
  { linhas: ["ENGOLE", "CONCENTRADO"], cor: COR.manteiga, ini: 755, fim: 812 },
  { linhas: ["NERVO VAGO"], cor: COR.eletrico, ini: 887, fim: 947 },
  { linhas: ["LIGADO", "AO SOLUÇO"], cor: COR.manteiga, ini: 947, fim: 985 },
  { linhas: ["DISTRAI", "O CÉREBRO"], cor: COR.manteiga, ini: 1051, fim: 1103 },
  { linhas: ["ANTES DE NASCER"], cor: COR.bebe, ini: 1142, fim: 1236 },
  { linhas: ["AR ENGOLIDO"], cor: COR.ar, ini: 1275, fim: 1377 },
  { linhas: ["MAIS ESPAÇO", "PRO LEITE"], cor: COR.leite, ini: 1450, fim: 1518 },
  { linhas: ["SOLUÇO: POR QUE FUNCIONA?"], cor: COR.branco, ini: 1590, fim: 99999, gancho: true },
];

const TAM_A = 110;
const TAM_GANCHO = 112;
const APERTA = 0.76; // gancho condensado na horizontal para caber em 1 linha dentro da área segura
const ENTRE_A = 0.98;
const PAD_Y_A = 24;
const TOPO_A = 268; // caixa ancorada em cima: 1 ou 2 linhas ficam dentro de y 260-600
const RAIO = 22;

export const mede = (t: string, tam: number, peso = "800", fam = FONTE) =>
  measureText({ text: t, fontFamily: fam, fontSize: tam, fontWeight: peso, letterSpacing: "0px", validateFontIsLoaded: true }).width;

type Caixa = { x0: number; y0: number; x1: number; y1: number };
const caixaA = (t: TextoA): Caixa & { tam: number } => {
  const tam = t.gancho ? TAM_GANCHO : TAM_A;
  const w = t.gancho ? mede(t.linhas[0], tam) * APERTA + 50 : Math.max(520, Math.max(...t.linhas.map((l) => mede(l, tam))) + 120);
  const h = t.linhas.length * tam * ENTRE_A + 2 * PAD_Y_A;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: TOPO_A, y1: TOPO_A + h, tam };
};

/** estado da zona A no quadro f: até dois textos (o que sai rolando para cima e o que entra) e a caixa interpolada */
export const zonaA = (f: number, variante: Variante) => {
  const lista = variante === "tiktok" ? TEXTOS_A.map((t) => (t.ini === 0 ? { ...t, ini: 134 } : t)) : TEXTOS_A;
  type Vis = { t: TextoA; dy: number; a: number; esc: number };
  const vis: Vis[] = [];
  let caixa: (Caixa & { k: number }) | null = null;
  for (let i = 0; i < lista.length; i++) {
    const t = lista[i];
    const prox = lista[i + 1];
    const troca = prox && prox.ini === t.fim; // o próximo entra rolando no lugar deste
    const entraT = t.ini === 0 ? 1 : EASE_OBJ(clamp((f - t.ini) / 10));
    if (f < t.ini) continue;
    const anterior = lista[i - 1];
    const veioRolando = anterior && anterior.fim === t.ini;
    let saiT = 0;
    if (troca) saiT = EASE_OBJ(clamp((f - (t.fim - 4)) / 10)); // rola para fora: quase some antes do próximo entrar
    else saiT = EASE_OBJ(clamp((f - t.fim) / 11));
    if (saiT >= 1) continue;
    const cx = caixaA(t);
    if (troca) {
      vis.push({ t, dy: -70 * saiT, a: 1 - saiT, esc: 1 });
    } else {
      vis.push({ t, dy: -40 * saiT, a: 1 - saiT, esc: (veioRolando ? 1 : 0.9 + 0.1 * entraT) * (1 - 0.04 * saiT) });
    }
    if (veioRolando) {
      vis[vis.length - 1].dy += 60 * (1 - entraT);
      vis[vis.length - 1].a *= entraT;
      vis[vis.length - 1].esc *= 0.9 + 0.1 * entraT;
    }
    // caixa: interpola do tamanho do anterior durante a troca; entra/sai com escala e opacidade
    let k = entraT;
    let alvo: Caixa = cx;
    if (veioRolando) {
      const ca = caixaA(anterior);
      alvo = { x0: ca.x0 + (cx.x0 - ca.x0) * entraT, x1: ca.x1 + (cx.x1 - ca.x1) * entraT, y0: ca.y0 + (cx.y0 - ca.y0) * entraT, y1: ca.y1 + (cx.y1 - ca.y1) * entraT };
      k = 1;
    }
    if (!troca) k *= 1 - saiT;
    if (!caixa || troca === false || f >= t.ini) caixa = { ...alvo, k };
  }
  return { vis, caixa };
};

export const ZonaA: React.FC<{ f: number; variante: Variante }> = ({ f, variante }) => {
  const { vis, caixa } = zonaA(f, variante);
  if (!caixa || caixa.k <= 0.001) return null;
  const cx = (caixa.x0 + caixa.x1) / 2;
  const cy = (caixa.y0 + caixa.y1) / 2;
  const esc = 0.9 + 0.1 * caixa.k;
  return (
    <div style={{ position: "absolute", left: caixa.x0, top: caixa.y0, width: caixa.x1 - caixa.x0, height: caixa.y1 - caixa.y0, transform: `scale(${esc})`, transformOrigin: `${cx - caixa.x0}px ${cy - caixa.y0}px`, opacity: Math.min(1, caixa.k * 1.3) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: RAIO, background: COR.navyCaixa, opacity: 0.85 }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: RAIO, overflow: "hidden" }}>
        {vis.map((v, i) => {
          const tam = v.t.gancho ? TAM_GANCHO : TAM_A;
          return (
            <div key={i} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateY(${v.dy}px) scale(${v.esc})`, opacity: v.a }}>
              {v.t.linhas.map((l, j) => (
                <div key={j} style={{ fontFamily: FONTE, fontWeight: 800, fontSize: tam, lineHeight: `${tam * ENTRE_A}px`, color: v.t.cor, letterSpacing: 0, whiteSpace: "nowrap", transform: v.t.gancho ? `scaleX(${APERTA})` : undefined }}>{l}</div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ legendas (zona C)
const PALAVRAS = VOZ.flatMap((l) => l.palavras);
const paginas = (() => {
  const captions = PALAVRAS.map((w, i) => ({ text: (i === 0 ? "" : " ") + w.w, startMs: w.t0 * 1000, endMs: w.t1 * 1000, timestampMs: null, confidence: null }));
  const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 300 });
  // no máximo 2 palavras por bloco (divide os blocos maiores mantendo o tempo de cada palavra)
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

const TAM_LEG = 82;
/** centro da legenda: zona C (y 1150-1350) ou, com o Palito (S04 e S05), y 1380-1490 */
export const cyLeg = (f: number) => (f >= CORTES[2] && f < CORTES[4] ? 1435 : 1298);
const LEAD = 2; // quadros de antecedência do destaque (a palavra acende quando começa a ser dita)
const FIM_FALA = Math.round(PALAVRAS[PALAVRAS.length - 1].t1 * 60); // 1601

/** página visível no quadro f e o progresso de entrada; nos últimos quadros volta ao estado do quadro 0 */
export const legendaEm = (f: number) => {
  const ms = ((f + LEAD) / 60) * 1000;
  let idx = 0;
  for (let i = 0; i < paginas.length; i++) if (paginas[i].startMs <= ms) idx = i;
  const p = paginas[idx];
  const iniQ = Math.round((p.startMs / 1000) * 60) - LEAD;
  let entra = idx === 0 ? 1 : EASE_OBJ(clamp((f - iniQ) / 10));
  let pag = p;
  let dest = p.tokens.findIndex((t) => t.fromMs <= ms && ms < (p.tokens[p.tokens.indexOf(t) + 1]?.fromMs ?? Infinity));
  // depois da última fala, volta para o primeiro bloco com "Com" aceso (igual ao quadro 0) até o fim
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

export const caixaLegenda = (pag: TikTokPage, cy = 1298) => {
  const w = mede(pag.text.trim().toUpperCase(), TAM_LEG) + 24;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: cy - TAM_LEG * 0.62, y1: cy + TAM_LEG * 0.62 };
};

export const Legenda: React.FC<{ f: number }> = ({ f }) => {
  const { pag, dest, entra } = legendaEm(f);
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: cyLeg(f) - TAM_LEG * 0.62, height: TAM_LEG * 1.24, display: "flex", justifyContent: "center", alignItems: "center", transform: `translateY(${(1 - entra) * 16}px)`, opacity: 0.25 + 0.75 * entra }}>
      {pag.tokens.map((t, i) => (
        <span key={i} style={{ fontFamily: FONTE, fontWeight: 800, fontSize: TAM_LEG, lineHeight: 1, whiteSpace: "pre", color: i === dest ? COR.manteiga : COR.branco, WebkitTextStroke: `10px ${COR.navyCaixa}`, paintOrder: "stroke fill", textShadow: "0 4px 14px rgba(11,16,36,0.55)" }}>
          {t.text.toUpperCase()}
        </span>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------ versão TikTok
const TT_LINHAS = ["por que beber pelo outro lado", "do copo acaba com o soluço?"];
const TT_TAM = 62;
export const caixaTikTok = () => {
  const w = Math.max(...TT_LINHAS.map((l) => mede(l, TT_TAM, "600", FONTE_TT))) + 64;
  const h = TT_LINHAS.length * TT_TAM * 1.22 + 40;
  const y0 = 410 - h / 2; if (w > 1000) throw new Error("texto nativo largo demais");
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0, y1: y0 + h };
};
export const TextoNativoTikTok: React.FC<{ f: number }> = ({ f }) => {
  if (f >= 132) return null;
  const c = caixaTikTok();
  const s = EASE_OBJ(clamp((f - 120) / 12));
  return (
    <div style={{ position: "absolute", left: c.x0, top: c.y0, width: c.x1 - c.x0, height: c.y1 - c.y0, transform: `translateY(${-90 * s}px)`, opacity: 1 - s, background: "#FFFFFF", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {TT_LINHAS.map((l, i) => (
        <div key={i} style={{ fontFamily: FONTE_TT, fontWeight: 600, fontSize: TT_TAM, lineHeight: `${TT_TAM * 1.22}px`, color: "#000000", whiteSpace: "nowrap" }}>{l}</div>
      ))}
    </div>
  );
};

const CARTAO = ["O TRUQUE DO COPO", "FUNCIONA COM VOCÊ?"];
const CARTAO_TAM = 80;
export const caixaCartao = () => {
  const w = Math.max(...CARTAO.map((l) => mede(l, CARTAO_TAM))) + 110;
  const h = CARTAO.length * CARTAO_TAM * 1.05 + 76;
  const y0 = 646; // no alto da faixa y 640-990
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0, y1: y0 + h };
};
export const CartaoFinalTikTok: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1560) return null;
  const c = caixaCartao();
  const k = mola(f, 1560, 18, 0.6);
  const a = EASE_OBJ(clamp((f - 1560) / 10));
  return (
    <div style={{ position: "absolute", left: c.x0, top: c.y0, width: c.x1 - c.x0, height: c.y1 - c.y0, transform: `scale(${0.9 + 0.1 * Math.min(1.04, k)})`, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: COR.navy, opacity: 0.9 }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, border: `4px solid ${COR.menta}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {CARTAO.map((l, i) => (
          <div key={i} style={{ fontFamily: FONTE, fontWeight: 800, fontSize: CARTAO_TAM, lineHeight: `${CARTAO_TAM * 1.05}px`, color: COR.branco, whiteSpace: "nowrap" }}>{l}</div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ validação (lança erro antes de qualquer render errado)
export const validaTextos = () => {
  const erros: string[] = [];
  let menorGap = Infinity;
  let ondeGap = "";
  for (const t of TEXTOS_A) {
    if (t.ini > 99990) continue;
    const c = caixaA(t);
    const palavras = t.linhas.join(" ").split(/\s+/).length;
    if (palavras > 6) erros.push(`zona A com ${palavras} palavras: ${t.linhas.join(" ")}`);
    if (c.y0 < 260 || c.y1 > 600) erros.push(`zona A fora de y 260-600: ${t.linhas.join(" ")} (${c.y0.toFixed(0)}-${c.y1.toFixed(0)})`);
    if (c.x0 < 60 || c.x1 > 1020) erros.push(`zona A larga demais: ${t.linhas.join(" ")} (${(c.x1 - c.x0).toFixed(0)} px)`);
    for (const l of t.linhas) if (mede(l, c.tam) * (t.gancho ? APERTA : 1) > c.x1 - c.x0 - 40) erros.push(`linha não cabe: ${l}`);
  }
  for (const p of paginas) {
    if (p.tokens.length > 2 || p.tokens.length < 1) erros.push(`legenda com ${p.tokens.length} palavras: ${p.text}`);
    const fp = Math.round((p.startMs / 1000) * 60);
    const cy = cyLeg(fp);
    const c = caixaLegenda(p, cy);
    const [a, b] = cy > 1400 ? [1380, 1490] : [1150, 1350];
    if (c.y0 < a || c.y1 > b) erros.push(`legenda fora de y ${a}-${b}: ${p.text} (${c.y0.toFixed(0)}-${c.y1.toFixed(0)})`);
    if (c.x0 < 60 || c.x1 > 1020) erros.push(`legenda larga demais: ${p.text}`);
  }
  // distância vertical mínima entre retângulos de texto visíveis ao mesmo tempo (quadro a quadro, nas duas versões)
  for (const variante of ["youtube", "tiktok"] as Variante[]) {
    for (let f = 0; f < 1650; f++) {
      const rets: { n: string; c: Caixa }[] = [];
      const za = zonaA(f, variante);
      if (za.caixa && za.caixa.k > 0.001) rets.push({ n: "zona A", c: za.caixa });
      const lg = legendaEm(f);
      rets.push({ n: "legenda", c: caixaLegenda(lg.pag, cyLeg(f)) });
      if (variante === "tiktok" && f < 132) rets.push({ n: "texto nativo", c: caixaTikTok() });
      if (variante === "tiktok" && f >= 1560) rets.push({ n: "cartão final", c: caixaCartao() });
      for (let i = 0; i < rets.length; i++)
        for (let j = i + 1; j < rets.length; j++) {
          const a = rets[i].c;
          const b = rets[j].c;
          const gap = Math.max(b.y0 - a.y1, a.y0 - b.y1);
          if (gap < menorGap) {
            menorGap = gap;
            ondeGap = `${rets[i].n} x ${rets[j].n} (${variante}, quadro ${f})`;
          }
          if (gap < 60) erros.push(`textos a ${gap.toFixed(0)} px: ${rets[i].n} x ${rets[j].n} (${variante}, quadro ${f})`);
        }
    }
  }
  const tt = caixaTikTok();
  if (tt.y0 < 300 || tt.y1 > 520) erros.push(`texto nativo fora de y 300-520 (${tt.y0.toFixed(0)}-${tt.y1.toFixed(0)})`);
  const ct = caixaCartao();
  if (ct.y0 < 640 || ct.y1 > 990) erros.push(`cartão fora de y 640-990 (${ct.y0.toFixed(0)}-${ct.y1.toFixed(0)})`);
  if (erros.length) throw new Error("Validação de textos falhou:\n" + Array.from(new Set(erros)).slice(0, 30).join("\n"));
  console.log(`VALIDACAO_TEXTOS menor distância entre textos ${menorGap.toFixed(1)} px: ${ondeGap}; blocos de legenda ${paginas.length}, máx. ${Math.max(...paginas.map((p) => p.tokens.length))} palavras`);
  return { menorGap, ondeGap };
};

void smooth;
