// Legendas estilo TikTok (skill edicao-shorts-dark, passo 5): createTikTokStyleCaptions() com os tempos por palavra do
// edge-tts; 2 a 4 palavras por bloco, a palavra falada em amarelo; fonte do canal, contorno e caixa escura; faixa
// y ~1250 (área segura: nada nos 260 px de cima, nos 420 px de baixo nem nos 140 px da direita), sem cobrir rosto nem o
// objeto da cena.
import React from "react";
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from "@remotion/captions";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COR, FONTE_TITULO, SEGURO } from "./tema";
import { L, LINHAS } from "./tempo";

const TAM = 80;
// no gancho (do frame 0 até o corte da linha 2) o rosto do personagem é grande e o zoom-punch o aproxima da faixa da
// legenda: ali a legenda desce 80 px para não cobrir boca e queixo (continua acima dos 420 px de baixo da área segura)
const yLegenda = (f: number) => (f < L(2) ? SEGURO.legendaY + 80 : SEGURO.legendaY);
// 17 letras × 0,66 × 70 px ≈ 785 px: um bloco de até 17 letras cabe nos 800 px da faixa sem a fonte descer de 70 px
const MAX_LETRAS = 17;
// texto que já aparece grande na tela não se repete na legenda: "nem perceber" (manchete da revelação, a partir dessa
// palavra) e a pergunta final inteira (linha 13; "" = desde a primeira palavra)
const SEM_LEGENDA_DESDE: Record<number, string> = { 12: "nem", 13: "" };

type Token = TikTokPage["tokens"][number];
const textoDe = (tokens: Token[]) => tokens.map((t) => t.text).join("").trim();
const pagina = (tokens: Token[], startMs: number, fimMs: number): TikTokPage => ({ text: textoDe(tokens), startMs, durationMs: fimMs - startMs, tokens });

/** bloco comprido demais vira dois, no corte que deixa as metades mais parecidas */
const quebra = (p: TikTokPage): TikTokPage[] => {
  if (textoDe(p.tokens).length <= MAX_LETRAS || p.tokens.length < 2) return [p];
  const dif = (k: number) => Math.abs(textoDe(p.tokens.slice(0, k)).length - textoDe(p.tokens.slice(k)).length);
  let corte = 1;
  for (let k = 2; k < p.tokens.length; k++) if (dif(k) < dif(corte)) corte = k;
  const A = p.tokens.slice(0, corte), B = p.tokens.slice(corte);
  return [...quebra(pagina(A, p.startMs, B[0].fromMs)), ...quebra(pagina(B, B[0].fromMs, p.startMs + p.durationMs))];
};

/** bloco de até 3 letras ("ATÉ", "LÁ") se junta ao vizinho da mesma frase quando os dois cabem juntos */
const junta = (a: TikTokPage, b: TikTokPage) =>
  pagina([...a.tokens, { ...b.tokens[0], text: " " + b.tokens[0].text.trimStart() }, ...b.tokens.slice(1)], a.startMs, b.startMs + b.durationMs);
const cabeJunto = (a: TikTokPage, b: TikTokPage) => textoDe(a.tokens).length + 1 + textoDe(b.tokens).length <= MAX_LETRAS;
const juntaCurtas = (ps: TikTokPage[]) => {
  const r = [...ps];
  for (let i = 0; i < r.length; i++) {
    if (textoDe(r[i].tokens).length > 3) continue;
    if (i + 1 < r.length && cabeJunto(r[i], r[i + 1])) {
      r.splice(i, 2, junta(r[i], r[i + 1]));
      i--;
    } else if (i > 0 && cabeJunto(r[i - 1], r[i])) {
      r.splice(i - 1, 2, junta(r[i - 1], r[i]));
      i -= 2;
    }
  }
  return r;
};

// páginas montadas linha a linha: um bloco nunca junta o fim de uma frase com o começo da próxima ("MINÚSCULO. E")
export const PAGINAS = LINHAS.flatMap((l) => {
  const captions: Caption[] = l.palavras.map((w, k) => ({
    text: (k === 0 ? "" : " ") + w.text,
    // o tempo do edge-tts às vezes começa uns ms antes do som (e do corte de cena): a legenda não entra antes da linha
    startMs: Math.max(w.startMs, l.inicioMs),
    endMs: w.endMs,
    timestampMs: (w.startMs + w.endMs) / 2,
    confidence: null,
  }));
  const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 250 });
  const paginas = juntaCurtas(pages.flatMap(quebra));
  const corte = SEM_LEGENDA_DESDE[l.id];
  if (corte === undefined) return paginas;
  const w = l.palavras.find((p) => p.text.toLowerCase().startsWith(corte));
  if (!w) throw new Error(`"${corte}" não está na linha ${l.id}`);
  return paginas.filter((p) => p.startMs < Math.max(w.startMs, l.inicioMs));
});

export const Legendas: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (f / fps) * 1000;
  const p = PAGINAS.find((x) => ms >= x.startMs && ms < x.startMs + x.durationMs);
  if (!p) return null;
  const k = spring({ frame: f - Math.floor((p.startMs / 1000) * fps), fps, config: { damping: 16, stiffness: 260, mass: 0.5 } });
  const texto = textoDe(p.tokens).toUpperCase();
  const larg = texto.length * TAM * 0.66;
  const cabe = Math.min(1, 800 / larg);
  return (
    <g transform={`translate(505 ${yLegenda(f)}) scale(${((0.88 + 0.12 * k) * cabe).toFixed(3)})`}>
      {/* caixa escura atrás: a palavra amarela continua legível em cima do Sol */}
      <rect x={-larg / 2 - 34} y={-TAM * 0.98} width={larg + 68} height={TAM * 1.42} rx={24} fill={COR.preto} opacity={0.72} />
      <text x={0} y={0} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={TAM} stroke={COR.preto} strokeWidth={TAM * 0.2} strokeLinejoin="round" paintOrder="stroke" fill={COR.branco}>
        {p.tokens.map((t, i) => {
          const ativa = ms >= t.fromMs && ms < t.toMs;
          return <tspan key={i} fill={ativa ? COR.amarelo : COR.branco}>{(i === 0 ? t.text.trimStart() : t.text).toUpperCase()}</tspan>;
        })}
      </text>
    </g>
  );
};
