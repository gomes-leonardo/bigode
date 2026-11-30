// Tempos do Short de Saturno (v3 = v2 com as três pausas apontadas pelo Studio encurtadas): tudo sai da narração montada linha a linha (scripts/monta_linhas.py), que grava o
// início, a duração e as palavras (ms) de cada linha. Cena, legenda e SFX sincronizam por aqui.
import narracao from "./narracao.json";

export const FPS = 30;
export type Palavra = { text: string; startMs: number; endMs: number };
export type Linha = { id: number; texto: string; arquivo: string; inicioMs: number; duracaoMs: number; pausaMs: number; enfase: boolean; revela: boolean; palavras: Palavra[] };
export const LINHAS = narracao as Linha[];
// 32,53 s (976 quadros, múltiplo de 16: o áudio AAC fecha no mesmo quadro do vídeo): a fala termina em 32,32 s e o loop
// volta ao frame 0 com 0,21 s de respiro, dentro do limite de 300 ms entre frases; a trilha (16 compassos,
// scripts/som_saturno3.py) fecha junto com o vídeo e emenda no começo
export const DURACAO = 976;
export const msF = (ms: number) => Math.round((ms / 1000) * FPS);
/** quadro em que começa a linha `id` */
export const L = (id: number) => msF(LINHAS[id].inicioMs);
/** quadro em que termina a fala da linha `id` */
export const Lfim = (id: number) => msF(LINHAS[id].inicioMs + LINHAS[id].duracaoMs);
/** quadro em que começa a palavra da linha `id` que contém `trecho` (a `n`-ésima, se houver mais de uma) */
export const P = (id: number, trecho: string, n = 0) => {
  const ws = LINHAS[id].palavras.filter((p) => p.text.toLowerCase().includes(trecho.toLowerCase()));
  if (!ws[n]) throw new Error(`"${trecho}" não está na linha ${id}`);
  return msF(Math.max(ws[n].startMs, LINHAS[id].inicioMs));
};
/** 0..1 enquanto alguém fala (rampas de 3 quadros), para o ducking da música */
export const falaAtiva = (f: number) => {
  let v = 0;
  for (const l of LINHAS) {
    const a = msF(l.inicioMs), b = msF(l.inicioMs + l.duracaoMs);
    if (f >= a - 3 && f <= b + 3) v = Math.max(v, Math.min(1, (f - (a - 3)) / 3, (b + 3 - f) / 3));
  }
  return v;
};
