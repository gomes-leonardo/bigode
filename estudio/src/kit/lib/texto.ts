// Quebra de linha medida (measureText) — mesma fonte/peso do render.
import { measureText } from "@remotion/layout-utils";
import { FONTE_KIT } from "./estilo";

export type EstiloTexto = { fontSize: number; fontWeight: number; letterSpacing?: string; fontFamily?: string };

export const larguraTexto = (texto: string, e: EstiloTexto): number =>
  measureText({ text: texto, fontFamily: e.fontFamily ?? FONTE_KIT, fontSize: e.fontSize, fontWeight: e.fontWeight, letterSpacing: e.letterSpacing, validateFontIsLoaded: true }).width;

/** quebra gulosa por palavra; devolve as linhas e a maior largura */
export const quebrar = (palavras: string[], maxW: number, e: EstiloTexto) => {
  const linhas: string[][] = [];
  let atual: string[] = [];
  for (const p of palavras) {
    const tentativa = [...atual, p];
    if (atual.length && larguraTexto(tentativa.join(" "), e) > maxW) {
      linhas.push(atual);
      atual = [p];
    } else atual = tentativa;
  }
  if (atual.length) linhas.push(atual);
  const larguraMax = Math.max(...linhas.map((l) => larguraTexto(l.join(" "), e)));
  return { linhas, larguraMax };
};
