// Legendas do Saturno v2: frase a frase (src/video/comum/legendas-frase.tsx), com os tempos por palavra do edge-tts.
// Blocos cortados na vírgula e nos pontos naturais da fala; a frase do título do frame 0 ("Você pula em Saturno") não se
// repete embaixo. Faixa da legenda: y ~1180-1390, abaixo do rosto e dos objetos de cada cena (área segura).
import React from "react";
import { LegendaFrase, blocosPorFrase } from "../comum/legendas-frase";
import { COR, FONTE_TITULO } from "./tema";
import { L, LINHAS } from "./tempo";

// índices das palavras que abrem um bloco novo (além da pontuação)
const QUEBRAS: Record<number, number[]> = {
  0: [4], // Você pula em Saturno | e o chão nunca chega.
  3: [3], // Setenta quilos viram | setenta e quatro.
  7: [4], // Cinco vezes o furacão | mais forte daqui.
  8: [4], // Você para de cair | e passa a ser arremessado.
  12: [5, 8, 11], // E o planeta que fez | isso com você | é tão leve | que boiaria numa banheira.
};
const OCULTAR: Record<number, number[]> = { 0: [0] }; // "VOCÊ PULA EM SATURNO" já é o título do frame 0
export const BLOCOS = blocosPorFrase(LINHAS, QUEBRAS, OCULTAR, 32);

// no primeiro plano (e na volta dele no fim) o queixo chega a y ~1270: a legenda desce um pouco
const yTopo = (f: number) => (f < L(1) || f >= L(13) ? 1290 : 1180);

export const Legendas: React.FC = () => (
  <LegendaFrase blocos={BLOCOS} yTopo={yTopo} fonte={FONTE_TITULO} acento={COR.acento} branco={COR.branco} preto={COR.preto} />
);
