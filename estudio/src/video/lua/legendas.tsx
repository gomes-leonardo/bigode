// Legendas da Lua v2: frase a frase (src/video/comum/legendas-frase.tsx), com os tempos por palavra do edge-tts. Blocos
// cortados na vírgula e nos pontos naturais da fala; faixa y ~1180-1390 (área segura).
import React from "react";
import { LegendaFrase, blocosPorFrase } from "../comum/legendas-frase";
import { COR, FONTE_TITULO } from "./tema";
import { LINHAS } from "./tempo";

// índices das palavras que abrem um bloco novo (além da pontuação)
const QUEBRAS: Record<number, number[]> = {
  1: [5], // Hoje ela está a quase | quatrocentos mil quilômetros.
  10: [4, 7, 11], // Aí a Terra puxa | um lado dela | mais forte do que | ela consegue aguentar.
  11: [6], // A Lua racha e se desmancha | num anel de pedras.
};
export const BLOCOS = blocosPorFrase(LINHAS, QUEBRAS, {}, 32);

export const Legendas: React.FC = () => (
  <LegendaFrase blocos={BLOCOS} yTopo={() => 1180} fonte={FONTE_TITULO} acento={COR.acento} branco={COR.branco} preto={COR.preto} />
);
