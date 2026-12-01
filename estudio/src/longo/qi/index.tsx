// Composições do "QI dobrando": um capítulo por composição (render e QA separados) + o vídeo completo em Series.
import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { Longo, type Capitulo } from "../Longo";
import { PRETO } from "../desenho";
import { Cap1 } from "./cap1";
import { Cap2 } from "./cap2";
import { Cap3 } from "./cap3";
import { Cap4 } from "./cap4";
import { Cap5 } from "./cap5";
import { Cap6 } from "./cap6";
import { Cap7 } from "./cap7";
import { FRAMES_COMPLETO } from "./dados";

export const CAPITULOS: Capitulo[] = [Cap1, Cap2, Cap3, Cap4, Cap5, Cap6, Cap7];
export const QiCap: React.FC<{ n: number }> = ({ n }) => <Longo cap={CAPITULOS[n - 1]} />;
/** vídeo inteiro: capítulos em sequência, corte seco em preto entre eles (4–7 entram no pedido 2) */
export const QiCompleto: React.FC = () => (
  <AbsoluteFill style={{ background: PRETO }}>
    <Series>{CAPITULOS.map((c) => <Series.Sequence key={c.id} durationInFrames={c.frames}><Longo cap={c} /></Series.Sequence>)}</Series>
  </AbsoluteFill>
);
export { FRAMES_COMPLETO };
