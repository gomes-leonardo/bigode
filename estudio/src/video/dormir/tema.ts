// Tema do Short "E se você parasse de DORMIR?" (Regras de produção v2 em estudio/CLAUDE.md, por cima da skill
// edicao-shorts-dark). Quarto claro em neutros; o verde-água é a cor reservada da constante (a roupa da pessoa sentada) e
// não aparece em mais nada; amarelo só nos destaques de texto; azul-noite nas sombras e na janela à noite.
import type { Roupa } from "../personagem/avatar";
import { FONTE } from "../../fontes";

export const COR = {
  parede: "#EEE6D6",
  paredeSombra: "#DCD2BF",
  rodape: "#C9B48E",
  piso: "#D6BF98",
  pisoLinha: "#C2A97F",
  madeira: "#8A6A4A",
  madeiraEscura: "#5E4630",
  moldura: "#FFFFFF",
  ceuDia: "#9CC8F0",
  ceuNoite: "#1E2540",
  lencol: "#C8CDD8",
  coberta: "#7D8AA6",
  travesseiro: "#F7F4EE",
  noite: "#141A2E",
  sombra: "#0E1222",
  acento: "#FFC83D",
  branco: "#FFFFFF",
  preto: "#07080C",
  cinza: "#6B6F7A",
  fliperama: "#2A3352",
  fliperamaClaro: "#3A4670",
  tela: "#0A0D1A",
  vermelho: "#E5484D",
};
// a constante: pessoa de roupa verde-água (só ela usa essa cor)
export const ROUPA: Roupa = { estilo: "moletom", cor: "#2EC4B6", sombra: "#1E9A8F", calca: "#2B3344", calcaSombra: "#1C2230", tenis: "#FFFFFF", sola: "#2B3344", aro: "#FFFFFF" };
export const FONTE_TITULO = FONTE; // Montserrat 900
// caixa segura (regra 7): tudo que importa dentro de x 60-940, y 250-1500
export const SEGURO = { x0: 60, x1: 940, y0: 250, y1: 1500 };
