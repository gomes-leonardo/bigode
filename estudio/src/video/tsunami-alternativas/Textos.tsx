// Textos do Short "tsunami-alternativas": rótulo da zona A (y 260-600, um por vez, troca rolando dentro da mesma caixa),
// legendas da narração na zona C (y 1150-1350, createTikTokStyleCaptions, 1-2 palavras por bloco, palavra falada em
// manteiga) e os elementos da versão TikTok (texto nativo 0-119 e cartão final 3900-3989). Toda caixa é medida com
// measureText e validada (zona, largura, distância mínima de 60 px entre retângulos de texto) antes do render.
import React from "react";
import { createTikTokStyleCaptions, type TikTokPage } from "@remotion/captions";
import { measureText } from "@remotion/layout-utils";
import { VOZ, clamp, EASE_OBJ, mola, smooth } from "./linha";

export const FONTE = "Barlow Condensed";
export const FONTE_TT = "Inter";
export const COR = { branco: "#FFFFFF", manteiga: "#FFD45C", menta: "#6FE0B0", film: "#9FD8F0", navyCaixa: "#0B1024", navy: "#0E1630" };

export type Variante = "youtube" | "tiktok";
type TextoA = { linhas: string[]; cor: string; ini: number; fim: number; gancho?: boolean; tam?: number };

export const TEXTOS_A: TextoA[] = [
  { linhas: ["COMO SOBREVIVER", "A UM TSUNAMI?"], cor: COR.branco, ini: 0, fim: 183, gancho: true },
  { linhas: ["A RUA LOTA"], cor: COR.manteiga, ini: 253, fim: 320 },
  { linhas: ["PRESO", "NO TRÂNSITO"], cor: COR.manteiga, ini: 320, fim: 352 },
  { linhas: ["VÁ A PÉ"], cor: COR.manteiga, ini: 416, fim: 476 },
  { linhas: ["LUGAR ALTO"], cor: COR.manteiga, ini: 476, fim: 532 },
  { linhas: ["SEM MORRO", "POR PERTO"], cor: COR.manteiga, ini: 596, fim: 642 },
  { linhas: ["EM MINUTOS"], cor: COR.manteiga, ini: 707, fim: 768 },
  { linhas: ["A OUTRA", "ALTERNATIVA"], cor: COR.manteiga, ini: 832, fim: 876 },
  { linhas: ["SUBIR"], cor: COR.manteiga, ini: 941, fim: 1007 },
  { linhas: ["CASA COMUM"], cor: COR.manteiga, ini: 1070, fim: 1114 },
  { linhas: ["A ÁGUA ENTRA"], cor: COR.manteiga, ini: 1185, fim: 1252 },
  { linhas: ["BATE", "NA PAREDE"], cor: COR.manteiga, ini: 1252, fim: 1303 },
  { linhas: ["TORRE DE", "CONCRETO ARMADO"], cor: COR.manteiga, ini: 1373, fim: 1460 },
  { linhas: ["TERREMOTO", "E ONDA"], cor: COR.manteiga, ini: 1525, fim: 1575 },
  { linhas: ["TÉRREO", "ABERTO"], cor: COR.manteiga, ini: 1638, fim: 1684 },
  { linhas: ["A ÁGUA PASSA"], cor: COR.manteiga, ini: 1743, fim: 1782 },
  { linhas: ["PAREDE", "FECHADA? NÃO"], cor: COR.manteiga, ini: 1845, fim: 1891 },
  { linhas: ["A ONDA TRAZ"], cor: COR.manteiga, ini: 1961, fim: 2087 },
  { linhas: ["COLUNAS", "GROSSAS"], cor: COR.manteiga, ini: 2149, fim: 2187 },
  { linhas: ["O LEVE", "PODE QUEBRAR"], cor: COR.manteiga, ini: 2275, fim: 2332 },
  { linhas: ["A TORRE", "FICA DE PÉ"], cor: COR.manteiga, ini: 2332, fim: 2350 },
  { linhas: ["ANTES,", "O TREMOR"], cor: COR.manteiga, ini: 2407, fim: 2464 },
  { linhas: ["PENSADA PARA", "O TERREMOTO"], cor: COR.manteiga, ini: 2501, fim: 2560 },
  { linhas: ["CONTINUA", "DE PÉ"], cor: COR.manteiga, ini: 2560, fim: 2580 },
  { linhas: ["CONTINUA", "DE PÉ"], cor: COR.manteiga, ini: 2628, fim: 2688 },
  { linhas: ["ESCADA", "POR FORA"], cor: COR.manteiga, ini: 2749, fim: 2790 },
  { linhas: ["SUBIR DIRETO"], cor: COR.manteiga, ini: 2848, fim: 2906 },
  { linhas: ["NÃO É", "A ÚLTIMA"], cor: COR.manteiga, ini: 2971, fim: 3035 },
  { linhas: ["POR HORAS"], cor: COR.manteiga, ini: 3097, fim: 3142 },
  { linhas: ["FIQUE LÁ", "EM CIMA"], cor: COR.manteiga, ini: 3213, fim: 3318 },
  { linhas: ["QUANDO DÁ TEMPO:", "LUGAR ALTO"], cor: COR.manteiga, ini: 3422, fim: 3515 },
  { linhas: ["QUANDO NÃO DÁ:", "SUBIR"], cor: COR.manteiga, ini: 3577, fim: 3657 },
  { linhas: ["PARABÉNS!"], cor: COR.manteiga, ini: 3721, fim: 3762 },
  { linhas: ["UMA TORRE", "PARA SOBREVIVER"], cor: COR.manteiga, ini: 3826, fim: 3870 },
  { linhas: ["COMO SOBREVIVER", "A UM TSUNAMI?"], cor: COR.branco, ini: 3930, fim: 99999, gancho: true },
];

const TAM_A = 124;
const TAM_GANCHO = 110;
const APERTA = 0.93; // gancho levemente condensado: 2 linhas em ~80% da largura
const ENTRE_A = 0.98;
const PAD_Y_A = 24;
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
  const w = t.gancho ? Math.max(...t.linhas.map((l) => mede(l, tam))) * APERTA + 60 : Math.max(520, Math.max(...t.linhas.map((l) => mede(l, tam))) + 90);
  const h = t.linhas.length * tam * ENTRE_A + 2 * PAD_Y_A;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: TOPO_A, y1: TOPO_A + h, tam };
};

/** opacidade das caixas: mesma duração da mola, mas sem o salto de meio quadro que o QA leria como corte */
const suave = (x: number) => 1 - (1 - x) ** 2.4;
const brando = (x: number) => x * x * (3 - 2 * x);
/** estado da zona A no quadro f: até dois textos (o que sai rolando para cima e o que entra) e a caixa interpolada */
export const zonaA = (f: number, variante: Variante) => {
  const lista = variante === "tiktok" ? TEXTOS_A.map((t) => (t.ini === 0 ? { ...t, ini: 99998 } : t)) : TEXTOS_A;
  type Vis = { t: TextoA; dy: number; a: number; esc: number };
  const vis: Vis[] = [];
  let caixa: (Caixa & { k: number; op: number }) | null = null;
  for (let i = 0; i < lista.length; i++) {
    const t = lista[i];
    const prox = lista[i + 1];
    const troca = prox && prox.ini === t.fim; // o próximo entra rolando no lugar deste
    const entraT = t.ini === 0 ? 1 : EASE_OBJ(clamp((f - t.ini) / 10));
    if (f < t.ini) continue;
    const anterior = lista[i - 1];
    const veioRolando = anterior && anterior.fim === t.ini;
    let saiT = 0;
    const entraO = t.ini === 0 ? 1 : suave(clamp((f - t.ini) / 10));
    const saiO = troca ? 0 : brando(clamp((f - t.fim) / 11));
    if (troca) saiT = EASE_OBJ(clamp((f - (t.fim - 4)) / 10)); // rola para fora: quase some antes do próximo entrar
    else saiT = EASE_OBJ(clamp((f - t.fim) / 11));
    if (saiT >= 1 && (troca || saiO >= 1)) continue;
    const cx = caixaA(t);
    if (troca) {
      vis.push({ t, dy: -70 * saiT, a: 1 - saiT, esc: 1 });
    } else {
      vis.push({ t, dy: -26 * saiT, a: 1 - saiO, esc: (veioRolando ? 1 : 0.9 + 0.1 * entraT) * (1 - 0.04 * saiO) });
    }
    if (veioRolando) {
      vis[vis.length - 1].dy += 60 * (1 - entraT);
      vis[vis.length - 1].a *= entraT;
      vis[vis.length - 1].esc *= 0.9 + 0.1 * entraT;
    }
    // caixa: interpola do tamanho do anterior durante a troca; entra/sai com escala e opacidade
    let k = entraT;
    let op = veioRolando ? 1 : entraO;
    let alvo: Caixa = cx;
    if (veioRolando) {
      const ca = caixaA(anterior);
      alvo = { x0: ca.x0 + (cx.x0 - ca.x0) * entraT, x1: ca.x1 + (cx.x1 - ca.x1) * entraT, y0: ca.y0 + (cx.y0 - ca.y0) * entraT, y1: ca.y1 + (cx.y1 - ca.y1) * entraT };
      k = 1;
    }
    if (!troca) { k *= 1 - saiO; op *= 1 - saiO; }
    if (!caixa || troca === false || f >= t.ini) caixa = { ...alvo, k, op };
  }
  return { vis, caixa };
};

export const ZonaA: React.FC<{ f: number; variante: Variante }> = ({ f, variante }) => {
  const { vis, caixa } = zonaA(f, variante);
  if (!caixa || caixa.op <= 0.001) return null;
  const cx = (caixa.x0 + caixa.x1) / 2;
  const cy = (caixa.y0 + caixa.y1) / 2;
  const esc = 0.9 + 0.1 * caixa.k;
  return (
    <div style={{ position: "absolute", left: caixa.x0, top: caixa.y0, width: caixa.x1 - caixa.x0, height: caixa.y1 - caixa.y0, transform: `scale(${esc})`, transformOrigin: `${cx - caixa.x0}px ${cy - caixa.y0}px`, opacity: caixa.op }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: RAIO, background: COR.navyCaixa, opacity: 0.85 }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: RAIO, overflow: "hidden" }}>
        {vis.map((v, i) => {
          const tam = tamA(v.t);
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
  // depois da última fala, volta para o primeiro bloco com "Se" aceso (igual ao quadro 0) até o fim
  if (f > FIM_FALA + 5) {
    const volta = EASE_OBJ(clamp((f - (FIM_FALA + 5)) / 10));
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
const TT_LINHAS = ["como sobreviver", "a um tsunami?"];
const TT_TAM = 68;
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
    <div style={{ position: "absolute", left: c.x0, top: c.y0, width: c.x1 - c.x0, height: c.y1 - c.y0, transform: `translateY(${-90 * s}px)`, opacity: 1 - brando(clamp((f - 120) / 12)), background: "#FFFFFF", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {TT_LINHAS.map((l, i) => (
        <div key={i} style={{ fontFamily: FONTE_TT, fontWeight: 600, fontSize: TT_TAM, lineHeight: `${TT_TAM * 1.22}px`, color: "#000000", whiteSpace: "nowrap" }}>{l}</div>
      ))}
    </div>
  );
};

const CARTAO = ["LUGAR ALTO OU TORRE:", "QUAL VOCÊ ESCOLHERIA?"];
const CARTAO_TAM = 80;
export const caixaCartao = () => {
  const w = Math.max(...CARTAO.map((l) => mede(l, CARTAO_TAM))) + 110;
  const h = CARTAO.length * CARTAO_TAM * 1.05 + 44;
  const y0 = 646; // no alto da faixa y 640-990
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0, y1: y0 + h };
};
export const CartaoFinalTikTok: React.FC<{ f: number }> = ({ f }) => {
  if (f < 3900) return null;
  const c = caixaCartao();
  const k = mola(f, 3900, 18, 0.6);
  const a = suave(clamp((f - 3900) / 10));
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
    for (let f = 0; f < 3990; f++) {
      const rets: { n: string; c: Caixa }[] = [];
      const za = zonaA(f, variante);
      if (za.caixa && za.caixa.k > 0.001) rets.push({ n: "zona A", c: za.caixa });
      const lg = legendaEm(f);
      rets.push({ n: "legenda", c: caixaLegenda(lg.pag, cyLeg(f)) });
      if (variante === "tiktok" && f < 132) rets.push({ n: "texto nativo", c: caixaTikTok() });
      if (variante === "tiktok" && f >= 3900) rets.push({ n: "cartão final", c: caixaCartao() });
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
