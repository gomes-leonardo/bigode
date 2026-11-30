// Legendas do Short "E se você parasse de DORMIR?": frase a frase, com a palavra falada em amarelo (sincronizada pelo
// voice.json), no máximo 2 linhas de 60 px, faixa y 1230+ (abaixo do rosto e do livro). Cada bloco é medido com measureText e entra
// na validação de textos (área segura e sobreposição).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { blocosPorFrase, emLinhas, type Bloco } from "../comum/legendas-frase";
import { layout, type ItemTexto } from "./textos";
import { COR, FONTE_TITULO } from "./tema";
import { FPS, LINHAS, sF } from "./tempo";

const TAM = 60, TOPO = 1230, MAX_LINHA = 19;
const QUEBRAS: Record<number, number[]> = {
  2: [3], // Em 1964, um garoto | de dezessete anos tentou.
  4: [7], // Dia dois, | ele lê a mesma frase | três vezes.
  6: [6], // Dia quatro, | começa a ver coisas | que não estão ali.
  // 7: Dia dez, | ele ganha de todo mundo no fliperama. (um bloco só: 3,4 palavras/s)
  10: [3], // Mas ninguém fica | acordado de verdade.
  12: [3], // O cérebro dorme | em pedaços de segundos, | de olho aberto.
  13: [3], // Quantos desses pedaços | você já teve hoje?
};
const comoLegenda = LINHAS.map((l) => ({
  id: l.id, inicioMs: l.t0 * 1000, duracaoMs: (l.t1 - l.t0) * 1000,
  palavras: l.palavras.map((p) => ({ text: p.w, startMs: p.t0 * 1000, endMs: p.t1 * 1000 })),
}));
export const BLOCOS: Bloco[] = blocosPorFrase(comoLegenda, QUEBRAS, {}, 38);
const linhasDe = (b: Bloco) => emLinhas(b.tokens, MAX_LINHA).map((ts) => ts.map((t) => t.text.toUpperCase()).join(" "));
const layDe = (b: Bloco) => layout(linhasDe(b).map((t) => ({ t, tam: TAM })), 505, TOPO);

/** as legendas como itens de texto, para a validação */
export const textosLegenda = (): ItemTexto[] => BLOCOS.map((b, i) => ({ id: `legenda ${i} "${b.tokens.map((t) => t.text).join(" ")}"`, de: sF(b.startMs / 1000), ate: sF(b.endMs / 1000), lay: layDe(b), legenda: true, minTam: TAM }));
/** palavras por segundo de cada bloco (regra 7: no máximo 3,5) */
export const ritmoLegendas = () => BLOCOS.map((b) => b.tokens.length / Math.max(0.001, (b.tokens[b.tokens.length - 1].toMs - b.tokens[0].fromMs) / 1000 + 0.25));

export const Legendas: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (f / fps) * 1000;
  const b = BLOCOS.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!b) return null;
  const lay = layDe(b);
  const grupos = emLinhas(b.tokens, MAX_LINHA);
  const cx = (lay.x0 + lay.x1) / 2;
  return (
    <g>
      <rect x={lay.x0} y={lay.y0} width={lay.x1 - lay.x0} height={lay.y1 - lay.y0} rx={22} fill={COR.preto} opacity={0.78} />
      {grupos.map((ts, i) => (
        <text key={i} x={cx} y={lay.linhas[i].y.toFixed(1)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={TAM}
          stroke={COR.preto} strokeWidth={TAM * 0.12} strokeLinejoin="round" paintOrder="stroke" fill={COR.branco}>
          {ts.map((t, j) => {
            const ativa = ms >= t.fromMs && ms < Math.max(t.toMs, t.fromMs + 120);
            return <tspan key={j} fill={ativa ? COR.acento : COR.branco}>{(j === 0 ? "" : " ") + t.text.toUpperCase()}</tspan>;
          })}
        </text>
      ))}
    </g>
  );
};
export { FPS };
