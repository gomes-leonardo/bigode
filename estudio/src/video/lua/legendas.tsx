// Legendas da Lua: frase a frase (src/video/comum/legendas-frase.tsx), com os tempos por palavra do edge-tts. Blocos
// cortados na vírgula, nos dois-pontos e nos pontos naturais da fala; faixa y ~1180-1390, abaixo dos objetos de cada
// cena (área segura).
import React from "react";
import { LegendaFrase, blocosPorFrase } from "../comum/legendas-frase";
import { COR, FONTE_TITULO } from "./tema";
import { L, LINHAS } from "./tempo";

// índices das palavras que abrem um bloco novo (além da pontuação)
const QUEBRAS: Record<number, number[]> = {
  2: [4, 9], // Maré é uma força | que cresce com o cubo | da distância.
  3: [9], // Corta a distância pela metade, | e a maré fica | oito vezes mais forte.
  4: [3], // O oceano inteiro | começa a subir atrás dela.
  9: [3], // Aí, a uns | dezoito mil quilômetros, | a Terra vence.
  10: [4], // Ela despedaça a Lua | antes de encostar nela.
};
export const BLOCOS = blocosPorFrase(LINHAS, QUEBRAS, {}, 32);

// no primeiro plano (e na volta dele no fim) o queixo chega a y ~1270: a legenda desce um pouco
const yTopo = (f: number) => (f < L(1) || f >= L(14) ? 1290 : 1180);

export const Legendas: React.FC = () => (
  <LegendaFrase blocos={BLOCOS} yTopo={yTopo} fonte={FONTE_TITULO} acento={COR.acento} branco={COR.branco} preto={COR.preto} />
);
