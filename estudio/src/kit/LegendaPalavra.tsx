// Legenda palavra a palavra (createTikTokStyleCaptions): blocos de 2–4 palavras, palavra falada em destaque.
// ≥ 50 px (alvo 80), contorno, y ≈ 1150–1350, desvia de `evitar`; lança erro se sair da área segura.
import React from "react";
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from "@remotion/captions";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE_KIT, PALETA, PESO_TITULO, useFontesProntas } from "./lib/estilo";
import { CENTRO_X, FAIXA_LEGENDA, LARGURA_SEGURA, SEGURO, checarCaixa, sobrepoe, type Caixa } from "./lib/seguro";
import { larguraTexto } from "./lib/texto";
import { validarVoz, type Voz } from "./lib/voz";

export type LegendaPalavraProps = {
  /** o voice.json do vídeo */
  palavras: Voz;
  /** cor da palavra falada (acento do vídeo) */
  cor?: string;
  /** retângulos que a legenda não pode cobrir (objeto da cena) */
  evitar?: Caixa[];
  tamanho?: number;
  tamanhoMin?: number;
  /** centro vertical preferido */
  yCentro?: number;
  /** valida ritmo ≤ 3,5 palavras/s e gaps ≤ 0,3 s do voice.json (lança erro) */
  validar?: boolean;
  /** "aviso": linha acima de 3,5 palavras/s só avisa (texto aprovado que não pode mudar); gaps continuam dando erro */
  ritmo?: "erro" | "aviso";
  /** cor das palavras não faladas (padrão branco) */
  corBase?: string;
  /** máximo de palavras por bloco (padrão 4; estilo nanquim usa 3 → blocos de 1–3) */
  maxPalavras?: number;
  /** família e peso da fonte (padrão: fonte do kit, 900) */
  fonte?: string;
  peso?: number;
  /** cor do contorno (padrão preto; nanquim usa sépia) e sombra suave atrás (padrão ligada) */
  corContorno?: string;
  sombra?: boolean;
  /** limite inferior da área da legenda (padrão SEGURO.y1 = 1500; closes do Palito usam a faixa 1500–1600) */
  limiteY1?: number;
};

type Bloco = { tokens: TikTokPage["tokens"]; inicioMs: number; fimMs: number };

/** voice.json → blocos de 2–4 palavras, sem cruzar linhas da narração */
export const blocosDaVoz = (voz: Voz, max = 4): Bloco[] => {
  const blocos: Bloco[] = [];
  voz.forEach((linha, li) => {
    const captions: Caption[] = linha.palavras.map((p, i) => ({
      text: (i === 0 ? "" : " ") + p.w,
      startMs: p.t0 * 1000,
      endMs: p.t1 * 1000,
      timestampMs: ((p.t0 + p.t1) / 2) * 1000,
      confidence: null,
    }));
    const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 1400 });
    // reparte páginas grandes em blocos de ≤ 4 (equilibrados) e junta palavra sozinha ao vizinho
    const grupos: TikTokPage["tokens"][] = [];
    for (const pg of pages) {
      const n = pg.tokens.length, partes = Math.ceil(n / max);
      let k = 0;
      for (let i = 0; i < partes; i++) {
        const tam = Math.floor(n / partes) + (i < n % partes ? 1 : 0);
        grupos.push(pg.tokens.slice(k, k + tam));
        k += tam;
      }
    }
    for (let i = 0; i < grupos.length; i++) {
      if (grupos[i].length === 1 && grupos.length > 1) {
        const viz = i > 0 ? i - 1 : i + 1;
        if (grupos[viz].length < max) {
          grupos[viz] = viz < i ? [...grupos[viz], ...grupos[i]] : [...grupos[i], ...grupos[viz]];
          grupos.splice(i, 1);
          i--;
        }
      }
    }
    const proxT0 = voz[li + 1]?.t0;
    grupos.forEach((g, gi) => {
      const fimLinha = gi === grupos.length - 1 ? (proxT0 !== undefined ? proxT0 * 1000 : linha.t1 * 1000 + 400) : grupos[gi + 1][0].fromMs;
      // o espaço entre palavras é sempre refeito aqui (a biblioteca apara o 1º token de cada página, e juntar blocos colava as palavras)
      blocos.push({ tokens: g.map((t, ti) => ({ ...t, text: (ti === 0 ? "" : " ") + t.text.trim() })), inicioMs: g[0].fromMs, fimMs: fimLinha });
    });
  });
  return blocos;
};

export const LegendaPalavra: React.FC<LegendaPalavraProps> = ({ palavras, cor = "#FFC83D", evitar = [], tamanho = 80, tamanhoMin = 50, yCentro = 1250, validar = true, ritmo = "erro", corBase = PALETA.branco, maxPalavras = 4, fonte = FONTE_KIT, peso = PESO_TITULO, corContorno = PALETA.contorno, sombra = true, limiteY1 = SEGURO.y1 }) => {
  const pronto = useFontesProntas();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blocos = React.useMemo(() => {
    if (validar) {
      validarVoz(palavras, 0.3, ritmo === "aviso" ? Infinity : 3.5);
      if (ritmo === "aviso")
        palavras.forEach((l) => {
          const pps = l.palavras.length / Math.max(l.t1 - l.t0, 0.001);
          if (pps > 3.5) console.warn(`[kit/LegendaPalavra] AVISO linha ${l.id}: ${pps.toFixed(2)} palavras/s (limite 3,5)`);
        });
    }
    return blocosDaVoz(palavras, maxPalavras);
  }, [palavras, validar, ritmo, maxPalavras]);
  if (!pronto) return null;
  const ms = (frame / fps) * 1000;
  const bloco = blocos.find((b) => ms >= b.inicioMs && ms < b.fimMs);
  if (!bloco) return null;

  const texto = bloco.tokens.map((t) => t.text).join("");
  const padX = 20;
  // destaque = fonte 1,1× na palavra falada: mede com 10% de folga
  let tam = tamanho;
  while (tam > tamanhoMin && larguraTexto(texto, { fontSize: tam, fontWeight: peso, fontFamily: fonte }) * 1.1 + padX * 2 > LARGURA_SEGURA) tam -= 2;
  const w = larguraTexto(texto, { fontSize: tam, fontWeight: peso, fontFamily: fonte }) * 1.1 + padX * 2;
  if (w > LARGURA_SEGURA) throw new Error(`[kit/LegendaPalavra] "${texto}" não cabe na largura segura nem a ${tamanhoMin}px`);
  const h = tam * 1.25;
  // y: faixa da legenda primeiro, depois o resto da área segura, sempre desviando de `evitar`
  const candidatos = [yCentro, 1200, 1300, FAIXA_LEGENDA.y0 + h / 2, FAIXA_LEGENDA.y1 - h / 2, 1420, 1050, 950, 400];
  const yc = candidatos.find((c) => {
    const cx = { x: CENTRO_X - w / 2, y: c - h / 2, w, h };
    return cx.y >= SEGURO.y0 && cx.y + h <= limiteY1 && !evitar.some((e) => sobrepoe(cx, e));
  });
  if (yc === undefined) throw new Error(`[kit/LegendaPalavra] sem lugar livre para "${texto}" (evitar cobre a área)`);
  const caixa = checarCaixa("LegendaPalavra", { x: CENTRO_X - w / 2, y: yc - h / 2, w, h }, { ...SEGURO, y1: Math.max(SEGURO.y1, limiteY1) });
  return (
    <div
      style={{
        position: "absolute",
        left: caixa.x,
        top: caixa.y,
        width: caixa.w,
        height: caixa.h,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: fonte,
        fontWeight: peso,
        fontSize: tam,
        lineHeight: 1,
        color: corBase,
        whiteSpace: "pre",
        WebkitTextStroke: `${Math.round(tam * 0.12)}px ${corContorno}`,
        paintOrder: "stroke fill",
        textShadow: sombra ? "0 6px 18px rgba(0,0,0,0.6)" : undefined,
      }}
    >
      <span style={{ whiteSpace: "pre" }}>
      {bloco.tokens.map((t, i) => {
        const ativa = ms >= t.fromMs && ms < (bloco.tokens[i + 1]?.fromMs ?? bloco.fimMs);
        return (
          <React.Fragment key={i}>
            {t.text.startsWith(" ") ? " " : ""}
            <span style={{ color: ativa ? cor : undefined, fontSize: ativa ? "1.1em" : "1em" }}>{t.text.trim()}</span>
          </React.Fragment>
        );
      })}
      </span>
    </div>
  );
};
