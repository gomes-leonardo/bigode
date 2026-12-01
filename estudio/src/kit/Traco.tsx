// Traços de pena em SVG (usar dentro de um <svg>): polígono preenchido de largura variável (lib/tinta.ts).
import React from "react";
import { NANQUIM } from "./lib/estilo";
import { tintaD, type OpTinta, type Pt } from "./lib/tinta";

export const Traco: React.FC<{ pts: Pt[]; cor?: string; opacidade?: number } & OpTinta> = ({ pts, cor = NANQUIM.tinta, opacidade = 1, ...o }) => {
  const d = tintaD(pts, o);
  return d ? <path d={d} fill={cor} fillRule="evenodd" opacity={opacidade} /> : null;
};
/** seta de pena (haste + ponta), com contorno sépia por baixo; aponta para +y (baixo) quando rot = 0 */
export const SetaTinta: React.FC<{ x: number; y: number; rot?: number; tam?: number; cor?: string; seed?: string; progresso?: number }> = ({ x, y, rot = 0, tam = 150, cor = NANQUIM.ocre, seed = "seta", progresso = 1 }) => {
  const h = tam / 2;
  const haste: Pt[] = [[0, -h], [2, 0], [0, h * 0.8]];
  const ponta: Pt[] = [[-h * 0.42, h * 0.3], [0, h], [h * 0.42, h * 0.3]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <Traco pts={haste} w={tam * 0.2} seed={seed + "a"} ponta={[0.05, 0.05]} progresso={progresso} />
      <Traco pts={ponta} w={tam * 0.2} seed={seed + "b"} ponta={[0.1, 0.1]} progresso={progresso} />
      <Traco pts={haste} w={tam * 0.12} seed={seed + "a"} cor={cor} ponta={[0.05, 0.05]} progresso={progresso} />
      <Traco pts={ponta} w={tam * 0.12} seed={seed + "b"} cor={cor} ponta={[0.1, 0.1]} progresso={progresso} />
    </g>
  );
};
