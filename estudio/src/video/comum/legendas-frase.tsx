// Legendas frase a frase (pedido do Studio para os Shorts do canal, sobre a skill edicao-shorts-dark, passo 5): cada bloco
// é uma frase ou um pedaço natural dela (corte na vírgula, nos dois-pontos e onde o roteiro pede), nunca junta duas
// frases, fica na tela até o próximo bloco começar (sem piscar nas pausas de até 300 ms) e tem no máximo 2 linhas.
// A palavra falada fica na cor de acento. Fonte do canal, contorno e caixa escura, dentro da área segura.
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export type PalavraLeg = { text: string; startMs: number; endMs: number };
export type LinhaLeg = { id: number; inicioMs: number; duracaoMs: number; palavras: PalavraLeg[] };
type Tok = { text: string; fromMs: number; toMs: number };
export type Bloco = { linha: number; tokens: Tok[]; startMs: number; endMs: number };

const letras = (ts: Tok[]) => ts.map((t) => t.text).join(" ").length;

/** divide uma lista de palavras em 1 ou 2 linhas de texto, no corte que deixa as duas mais parecidas */
export const emLinhas = (ts: Tok[], maxLinha: number): Tok[][] => {
  if (letras(ts) <= maxLinha || ts.length < 2) return [ts];
  let melhor = 1;
  const dif = (k: number) => Math.abs(letras(ts.slice(0, k)) - letras(ts.slice(k)));
  for (let k = 2; k < ts.length; k++) if (dif(k) < dif(melhor)) melhor = k;
  return [ts.slice(0, melhor), ts.slice(melhor)];
};

/**
 * blocos frase a frase. `quebras[id]` = índices das palavras da linha `id` que abrem um bloco novo (além das vírgulas,
 * dois-pontos e ponto e vírgula); `ocultar[id]` = índices de palavras cujo bloco não aparece (o texto já está grande
 * na tela, como o título do frame 0). Um bloco com mais de `maxBloco` letras é dividido ao meio (reserva).
 */
export const blocosPorFrase = (linhas: LinhaLeg[], quebras: Record<number, number[]> = {}, ocultar: Record<number, number[]> = {}, maxBloco = 30): Bloco[] => {
  const todos: Bloco[] = [];
  linhas.forEach((l, li) => {
    const toks: Tok[] = l.palavras.map((w) => ({ text: w.text, fromMs: Math.max(w.startMs, l.inicioMs), toMs: w.endMs }));
    const grupos: Tok[][] = [];
    toks.forEach((t, k) => {
      const abre = k === 0 || /[,;:]$/.test(toks[k - 1].text) || (quebras[l.id] ?? []).includes(k);
      if (abre) grupos.push([]);
      grupos[grupos.length - 1].push(t);
    });
    const divide = (g: Tok[]): Tok[][] => {
      if (letras(g) <= maxBloco || g.length < 2) return [g];
      const [a, b] = emLinhas(g, Math.ceil(letras(g) / 2));
      return [...divide(a), ...divide(b)];
    };
    // um pedaço de até 3 letras ("Aí,") não vira bloco sozinho (piscaria): junta com o seguinte da mesma frase
    for (let i = 0; i < grupos.length - 1; i++) if (letras(grupos[i]) <= 3) { grupos.splice(i, 2, [...grupos[i], ...grupos[i + 1]]); i--; }
    const blocos = grupos.flatMap(divide);
    // fim do bloco: começo do próximo da mesma frase; o último segura até a próxima frase (pausa <= 400 ms)
    const proxLinha = linhas[li + 1];
    const fimLinha = l.inicioMs + l.duracaoMs;
    const segura = proxLinha && proxLinha.inicioMs - fimLinha <= 400 ? proxLinha.inicioMs : fimLinha + 200;
    let idx = 0;
    blocos.forEach((b, i) => {
      const esconde = (ocultar[l.id] ?? []).some((k) => k >= idx && k < idx + b.length);
      idx += b.length;
      const fim = i + 1 < blocos.length ? blocos[i + 1][0].fromMs : segura;
      if (!esconde) todos.push({ linha: l.id, tokens: b, startMs: b[0].fromMs, endMs: fim });
    });
  });
  return todos;
};

export const LegendaFrase: React.FC<{
  blocos: Bloco[]; yTopo: (f: number) => number; fonte: string; acento: string; branco: string; preto: string;
  tam?: number; maxLinha?: number; cx?: number;
}> = ({ blocos, yTopo, fonte, acento, branco, preto, tam = 74, maxLinha = 17, cx = 505 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (f / fps) * 1000;
  const b = blocos.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!b) return null;
  const k = spring({ frame: f - Math.floor((b.startMs / 1000) * fps), fps, config: { damping: 16, stiffness: 260, mass: 0.5 } });
  const linhas = emLinhas(b.tokens, maxLinha);
  const passo = tam * 1.08;
  const larg = Math.max(...linhas.map((ts) => letras(ts) * tam * 0.64));
  const cabe = Math.min(1, 830 / larg);
  const alt = passo * linhas.length + 36;
  const y0 = yTopo(f);
  return (
    <g transform={`translate(${cx} ${(y0 + alt / 2).toFixed(1)}) scale(${((0.9 + 0.1 * k) * cabe).toFixed(3)})`}>
      <rect x={-larg / 2 - 32} y={-alt / 2} width={larg + 64} height={alt} rx={24} fill={preto} opacity={0.74} />
      {linhas.map((ts, i) => (
        <text key={i} x={0} y={(-alt / 2 + 18 + passo * (i + 1) - tam * 0.22).toFixed(1)} textAnchor="middle" fontFamily={fonte} fontWeight={900} fontSize={tam}
          stroke={preto} strokeWidth={tam * 0.2} strokeLinejoin="round" paintOrder="stroke" fill={branco} letterSpacing={-0.5}>
          {ts.map((t, j) => {
            const ativa = ms >= t.fromMs && ms < Math.max(t.toMs, t.fromMs + 120);
            return <tspan key={j} fill={ativa ? acento : branco}>{(j === 0 ? "" : " ") + t.text.toUpperCase()}</tspan>;
          })}
        </text>
      ))}
    </g>
  );
};
