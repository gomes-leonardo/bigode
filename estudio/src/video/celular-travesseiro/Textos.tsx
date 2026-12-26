// Textos do Short "celular-travesseiro" (base do Short parar-de-piscar): rótulo da zona A (y 260-600, um por vez, troca rolando dentro da mesma caixa),
// legendas da narração na zona C (y 1150-1350, createTikTokStyleCaptions, 1-2 palavras por bloco, palavra falada em
// manteiga) e os elementos da versão TikTok (texto nativo 0-119 e cartão final 1590-1679). Toda caixa é medida com
// measureText e validada (zona, largura, distância mínima de 60 px entre retângulos de texto) antes do render.
import React from "react";
import { createTikTokStyleCaptions, type TikTokPage } from "@remotion/captions";
import { measureText } from "@remotion/layout-utils";
import { VOZ, clamp, EASE_OBJ, mola, pulso, smooth } from "./linha";

export const FONTE = "Barlow Condensed";
export const FONTE_TT = "Inter";
export const COR = { branco: "#FFFFFF", manteiga: "#FFD45C", menta: "#6FE0B0", film: "#9FD8F0", navyCaixa: "#0B1024", navy: "#0E1630" };

export type Variante = "youtube" | "tiktok";
type TextoA = { linhas: string[]; cor: string; ini: number; fim: number; gancho?: boolean; tam?: number };

export const TEXTOS_A: TextoA[] = [
  { linhas: ["DORMIR COM O CELULAR", "EMBAIXO DO", "TRAVESSEIRO FAZ MAL?"], cor: COR.branco, ini: 0, fim: 121, gancho: true },
  { linhas: ["O MEDO É", "A RADIAÇÃO"], cor: COR.manteiga, ini: 189, fim: 266 },
  { linhas: ["NÃO É ISSO"], cor: COR.manteiga, ini: 266, fim: 296 },
  { linhas: ["O RISCO É", "CARREGANDO"], cor: COR.manteiga, ini: 364, fim: 463 },
  { linhas: ["A BATERIA", "ESQUENTA"], cor: COR.manteiga, ini: 527, fim: 587 },
  { linhas: ["O TRAVESSEIRO", "ABAFA"], cor: COR.manteiga, ini: 654, fim: 702 },
  { linhas: ["O CALOR DESGASTA", "A BATERIA"], cor: COR.manteiga, ini: 771, fim: 880 },
  { linhas: ["EM CASOS RAROS"], cor: COR.manteiga, ini: 950, fim: 980 },
  { linhas: ["PODE VIRAR FOGO"], cor: COR.manteiga, ini: 980, fim: 1036 },
  { linhas: ["A APPLE PEDE"], cor: COR.manteiga, ini: 1100, fim: 1144 },
  { linhas: ["NÃO CARREGUE", "DEBAIXO DO TRAVESSEIRO"], cor: COR.manteiga, ini: 1213, fim: 1279 },
  { linhas: ["NUMA SUPERFÍCIE", "ABERTA"], cor: COR.manteiga, ini: 1347, fim: 1488 },
  { linhas: ["DORMIR COM O CELULAR", "EMBAIXO DO", "TRAVESSEIRO FAZ MAL?"], cor: COR.branco, ini: 1584, fim: 99999, gancho: true },
];

const TAM_A = 124;
const TAM_GANCHO = 100;
const APERTA = 1;
const ENTRE_A = 0.98;
const PAD_Y_A = 18;
const TOPO_A = 268; // caixa ancorada em cima: 1 ou 2 linhas ficam dentro de y 260-600
const RAIO = 22;

export const mede = (t: string, tam: number, peso = "800", fam = FONTE) =>
  measureText({ text: t, fontFamily: fam, fontSize: tam, fontWeight: peso, letterSpacing: "0px", validateFontIsLoaded: true }).width;

/** corpo do texto da zona A: reduz o necessário para a caixa caber em 900 px (longe dos botões da direita) */
const tamA = (t: TextoA) => {
  if (t.gancho) return TAM_GANCHO;
  const l = Math.max(...t.linhas.map((x) => mede(x, 100))) / 100;
  return Math.min(t.tam ?? TAM_A, Math.floor(810 / l));
};

type Caixa = { x0: number; y0: number; x1: number; y1: number };
const caixaA = (t: TextoA): Caixa & { tam: number } => {
  const tam = tamA(t);
  const w = t.gancho ? Math.max(...t.linhas.map((l) => mede(l, tam))) * APERTA + 64 : Math.max(520, Math.max(...t.linhas.map((l) => mede(l, tam))) + 90);
  const h = t.linhas.length * tam * ENTRE_A + 2 * PAD_Y_A;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: TOPO_A, y1: TOPO_A + h, tam };
};

/** estado da zona A no quadro f: até dois textos (o que sai rolando para cima e o que entra) e a caixa interpolada */
export const zonaA = (f: number, variante: Variante) => {
  const lista = variante === "tiktok" ? TEXTOS_A.map((t) => (t.ini === 0 ? { ...t, ini: 99998 } : t)) : TEXTOS_A;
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
          const tam = tamA(v.t);
          return (
            <div key={i} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateY(${v.dy}px) scale(${v.esc})`, opacity: v.a }}>
              {v.t.linhas.map((l, j) => (
                <div key={j} style={{ fontFamily: FONTE, fontWeight: 800, fontSize: tam, lineHeight: `${tam * ENTRE_A}px`, color: v.t.cor, letterSpacing: 0, whiteSpace: "pre" }}>{v.t.gancho && l.startsWith("TRAVESSEIRO") ? (<><span style={{ display: "inline-block", transform: `scale(${1 + 0.07 * pulso(f, 54, 9, 24)})`, transformOrigin: "50% 60%", whiteSpace: "pre" }}>TRAVESSEIRO</span>{l.slice(11)}</>) : l}</div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ capas (texto próprio, um por imagem)
const CAPAS: { ate: number; linhas: string[] }[] = [
  { ate: 132, linhas: ["CELULAR EMBAIXO", "DO TRAVESSEIRO?"] },
  { ate: 1047, linhas: ["PODE VIRAR", "FOGO"] },
  { ate: 99999, linhas: ["CARREGUE NUMA", "SUPERFÍCIE ABERTA"] },
];
export const TextoCapa: React.FC<{ f: number }> = ({ f }) => {
  const c = CAPAS.find((x) => f < x.ate)!;
  const tam = Math.min(170, Math.floor(860 / (Math.max(...c.linhas.map((x) => mede(x, 100))) / 100)));
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 250, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(11,16,36,0.85)", borderRadius: RAIO, padding: "20px 42px", textAlign: "center" }}>
        {c.linhas.map((l, i) => <div key={i} style={{ fontFamily: FONTE, fontWeight: 800, fontSize: tam, lineHeight: `${tam * 0.98}px`, color: i === c.linhas.length - 1 ? COR.manteiga : COR.branco, whiteSpace: "nowrap" }}>{l}</div>)}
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
    for (let i = 0, n = 2; i < p.tokens.length; i += n) {
      n = /[.?:!]$/.test(p.tokens[i].text.trim()) ? 1 : 2; // não junta o fim de uma frase com o começo da outra
      const tk = p.tokens.slice(i, i + n);
      out.push({ ...p, text: tk.map((t) => t.text).join(""), startMs: tk[0].fromMs, tokens: tk, durationMs: tk[tk.length - 1].toMs - tk[0].fromMs });
    }
  }
  return out;
})();
export const PAGINAS = paginas;

const TAM_LEG = 82;
/** centro da legenda: zona C (y 1150-1350) em todos os planos (sem personagem) */
export const cyLeg = (f: number) => { void f; return 1298; };
const LEAD = 2; // quadros de antecedência do destaque (a palavra acende quando começa a ser dita)
const FIM_FALA = Math.round(PALAVRAS[PALAVRAS.length - 1].t1 * 60); 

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
  // depois da última fala, volta para o primeiro bloco com "Dormir" aceso (igual ao quadro 0) até o fim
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
const TT_LINHAS = ["dormir com o celular embaixo", "do travesseiro faz mal?"];
const TT_TAM = 62;
export const caixaTikTok = () => {
  const w = Math.max(...TT_LINHAS.map((l) => mede(l, TT_TAM, "600", FONTE_TT))) + 52;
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

const CARTAO = ["VOCÊ DORME COM O CELULAR", "EMBAIXO DO TRAVESSEIRO?"];
const CARTAO_TAM = 76;
export const caixaCartao = () => {
  const w = Math.max(...CARTAO.map((l) => mede(l, CARTAO_TAM))) + 90;
  const h = CARTAO.length * CARTAO_TAM * 1.05 + 44;
  const y0 = 662; // no alto da faixa y 640-990
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0, y1: y0 + h };
};
export const CartaoFinalTikTok: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1590) return null;
  const c = caixaCartao();
  const k = mola(f, 1590, 18, 0.6);
  const a = EASE_OBJ(clamp((f - 1590) / 10));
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
    if (palavras > 6 && !t.gancho) erros.push(`zona A com ${palavras} palavras: ${t.linhas.join(" ")}`);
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
    for (let f = 0; f < 1680; f++) {
      const rets: { n: string; c: Caixa }[] = [];
      const za = zonaA(f, variante);
      if (za.caixa && za.caixa.k > 0.001) rets.push({ n: "zona A", c: za.caixa });
      const lg = legendaEm(f);
      rets.push({ n: "legenda", c: caixaLegenda(lg.pag, cyLeg(f)) });
      if (variante === "tiktok" && f < 132) rets.push({ n: "texto nativo", c: caixaTikTok() });
      if (variante === "tiktok" && f >= 1590) rets.push({ n: "cartão final", c: caixaCartao() });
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
