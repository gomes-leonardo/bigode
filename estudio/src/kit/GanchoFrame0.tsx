// Texto do frame 0 no padrão "E se ... MAIÚSCULA?": palavra toda em maiúsculas vai na cor de acento.
// Já visível e legível no frame 0 (sem entrada). 90–130 px, no máximo 2 linhas; lança erro se não couber.
import React from "react";
import { fitText } from "@remotion/layout-utils";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE_KIT, PALETA, PESO_TITULO, useFontesProntas } from "./lib/estilo";
import { CENTRO_X, LARGURA_SEGURA, checarCaixa } from "./lib/seguro";
import { quebrar } from "./lib/texto";

export type GanchoFrame0Props = {
  texto: string;
  /** cor de acento (cor reservada do vídeo) para a palavra em MAIÚSCULAS */
  cor?: string;
  /** topo da caixa (px); padrão 400 = abaixo do Cronometro de canto */
  y?: number;
  /** some a partir deste segundo (opcional) */
  ate?: number;
  /** aparece a partir deste segundo (opcional; o gancho do frame 0 não usa). Serve para textos de tela do vídeo */
  de?: number;
  tamanhoMax?: number;
  tamanhoMin?: number;
  /** cor das palavras sem destaque (padrão branco) */
  corBase?: string;
  /** fundo da caixa (padrão PALETA.caixa); use mais opaco sobre fundo claro */
  fundoCaixa?: string;
  /** família/peso da fonte (padrão: fonte do kit, 900), cor do contorno das letras ("nenhum" = sem contorno) */
  fonte?: string;
  peso?: number;
  corContorno?: string;
  /** centro horizontal da caixa (padrão: centro da área segura) e raio dos cantos */
  xCentro?: number;
  raio?: number;
};

const PAD_X = 34, PAD_Y = 22, ENTRELINHA = 1.08, ESPACAMENTO = "-0.02em";
export const ehDestaque = (palavra: string) => {
  const letras = palavra.replace(/[^\p{L}]/gu, "");
  return letras.length >= 2 && letras === letras.toLocaleUpperCase("pt-BR") && letras !== letras.toLocaleLowerCase("pt-BR");
};

export const GanchoFrame0: React.FC<GanchoFrame0Props> = ({ texto, cor = "#FFC83D", y = 400, ate, de, tamanhoMax = 130, tamanhoMin = 90, corBase = PALETA.branco, fundoCaixa = PALETA.caixa, fonte = FONTE_KIT, peso = PESO_TITULO, corContorno = PALETA.contorno, xCentro = CENTRO_X, raio = 28 }) => {
  const pronto = useFontesProntas();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!pronto || (ate !== undefined && frame / fps >= ate) || (de !== undefined && frame / fps < de)) return null;
  const palavras = texto.trim().split(/\s+/);
  const maxW = LARGURA_SEGURA - PAD_X * 2;
  // maior tamanho em que cabe em ≤ 2 linhas (fitText dá o teto de uma linha só)
  const teto = fitText({ text: texto, withinWidth: maxW, fontFamily: fonte, fontWeight: peso, letterSpacing: ESPACAMENTO, validateFontIsLoaded: true }).fontSize;
  let escolha: { tam: number; linhas: string[][]; larguraMax: number } | null = null;
  // cabe numa linha só no tamanho máximo? começa por ele; senão desce de 2 em 2 px até caber em 2 linhas
  for (let tam = teto >= tamanhoMax ? tamanhoMax : Math.min(tamanhoMax, Math.max(tamanhoMin, Math.floor(teto * 2))); tam >= tamanhoMin; tam -= 2) {
    const q = quebrar(palavras, maxW, { fontSize: tam, fontWeight: peso, letterSpacing: ESPACAMENTO, fontFamily: fonte });
    if (q.linhas.length <= 2 && q.larguraMax <= maxW) {
      escolha = { tam, ...q };
      break;
    }
  }
  if (!escolha) throw new Error(`[kit/GanchoFrame0] "${texto}" não cabe em 2 linhas a ${tamanhoMin}px na caixa segura (${maxW}px)`);
  const w = escolha.larguraMax + PAD_X * 2;
  const h = escolha.linhas.length * escolha.tam * ENTRELINHA + PAD_Y * 2;
  const x = xCentro - w / 2;
  checarCaixa("GanchoFrame0", { x, y, w, h });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: `${PAD_Y}px ${PAD_X}px`,
        borderRadius: raio,
        background: fundoCaixa,
        fontFamily: fonte,
        fontWeight: peso,
        fontSize: escolha.tam,
        letterSpacing: ESPACAMENTO,
        lineHeight: ENTRELINHA,
        textAlign: "center",
        color: corBase,
        WebkitTextStroke: corContorno === "nenhum" ? undefined : `${Math.round(escolha.tam * 0.09)}px ${corContorno}`,
        paintOrder: "stroke fill",
        whiteSpace: "nowrap",
      }}
    >
      {escolha.linhas.map((linha, i) => (
        <div key={i}>
          {linha.map((p, j) => (
            <React.Fragment key={j}>
              {j > 0 ? " " : ""}
              <span style={{ color: ehDestaque(p) ? cor : undefined }}>{p}</span>
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};
