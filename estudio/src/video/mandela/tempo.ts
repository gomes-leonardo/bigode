// Tempos do Short "E se a sua MEMÓRIA estivesse mentindo pra você?": tudo sai de voz/voice.json (regra 3 das Regras de produção v2), gerado
// por scripts/monta_voz.py com os tempos por palavra do WordBoundary do edge-tts, já na linha do tempo do vídeo final.
import voz from "./voz/voice.json";

export const FPS = 30;
export type Palavra = { w: string; t0: number; t1: number };
export type Linha = { id: number; texto: string; t0: number; t1: number; palavras: Palavra[] };
export const LINHAS = voz as Linha[];
// 33,43 s: a fala (Thalita, com as duas pausas de pensar de 1,0 s) termina em 33,20 s e o loop volta ao frame 0 com
// 0,23 s de respiro (pausa máxima: 0,3 s)
export const DURACAO = 1003;
export const sF = (s: number) => Math.round(s * FPS);
/** quadro em que começa a linha `id` */
export const L = (id: number) => sF(LINHAS[id].t0);
/** quadro em que termina a fala da linha `id` */
export const Lfim = (id: number) => sF(LINHAS[id].t1);
/** quadro do t0 da palavra-chave (a `n`-ésima palavra da linha que contém `trecho`) */
export const P = (id: number, trecho: string, n = 0) => {
  const ws = LINHAS[id].palavras.filter((p) => p.w.toLowerCase().includes(trecho.toLowerCase()));
  if (!ws[n]) throw new Error(`"${trecho}" não está na linha ${id}`);
  return sF(ws[n].t0);
};
/** 0..1 enquanto alguém fala, com rampas de 5 quadros (regra 8: o ducking não liga/desliga seco) */
export const falaAtiva = (f: number) => {
  const R = 5;
  let v = 0;
  for (const l of LINHAS) {
    const a = sF(l.t0), b = sF(l.t1);
    if (f >= a - R && f <= b + R) v = Math.max(v, Math.min(1, (f - (a - R)) / R, (b + R - f) / R));
  }
  return v;
};
/** índice da linha que está valendo no quadro f (a última que já começou) */
export const linhaEm = (f: number) => {
  let k = 0;
  for (let i = 0; i < LINHAS.length; i++) if (f >= L(i)) k = i;
  return k;
};
