// Tema do Short "E se a sua MEMÓRIA estivesse mentindo pra você?" (Regras de produção v2 e Regras extras em
// estudio/CLAUDE.md). Fundo, textos e legendas em branco e cinza; o amarelo-ouro é a cor reservada da constante (o
// contorno da moldura vazia no centro) e não aparece em mais nada; o vermelho só na marca do "mesmo detalhe".
import { FONTE } from "../../fontes";

export const COR = {
  fundo: "#121315",
  fundoMoldura: "#1A1B1E",
  ouro: "#D9A520",
  amareloPalido: "#F1EBC9",
  amareloPalidoMoldura: "#F7F3DE",
  branco: "#FFFFFF",
  cinza: "#A7ABB2",
  cinzaMedio: "#6B6F76",
  cinzaEscuro: "#3A3D42",
  preto: "#07080C",
  vermelho: "#E5484D",
  pele: "#C99A7B",
  peleSombra: "#A97C60",
  manga: "#4A4E55",
  nota: "#8FAE8B",
  notaEscura: "#6D8A69",
  prata: "#C9CDD3",
  acento: "#FFFFFF", // palavra falada na legenda: branco (as outras ficam cinza)
};
export const FONTE_TITULO = FONTE; // Montserrat 900
// caixa segura (regra 7): tudo que importa dentro de x 60-940, y 250-1500
export const SEGURO = { x0: 60, x1: 940, y0: 250, y1: 1500 };
// a constante: a moldura vazia, sempre no centro exato da tela
export const MOLDURA = { cx: 540, cy: 960, w: 480, h: 600, borda: 26 };
