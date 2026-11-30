// Tema único do Short "bomba nuclear no Sol" (skill edicao-shorts-dark: paleta de até 3 cores + preto/branco e uma
// família de fonte). Nenhum componente inventa cor ou easing fora daqui.
import { Easing } from "remotion";
import { FONTE } from "../../fontes";

export const COR = {
  amarelo: "#FFC83D",
  vermelho: "#FF4B3E",
  azul: "#3D7BFF",
  preto: "#07080C",
  branco: "#FFFFFF",
  // tons de preto/branco (cinzas), para profundidade sem cor nova
  grafite: "#22252E",
  fumaca: "#9AA0AC",
};
// Personagem humanizado e SEMPRE em contraste com o fundo. O Sol é amarelo/laranja e o espaço é preto: pele morena média
// (bem mais escura que o Sol e bem mais clara que o espaço), cabelo castanho-escuro com mechas mais claras (para não sumir
// no preto), moletom azul (cor fria) e contorno preto. Pele clara ou amarelada some em cima do Sol (o problema da v1).
// Tons de pele e de cabelo são naturais e não contam como cor da paleta (amarelo, vermelho e azul).
export const PERSONAGEM = {
  pele: "#A8693F", peleSombra: "#86502D", cabelo: "#2B1E17", cabeloLuz: "#5B4031",
  iris: "#4A2E1C", boca: "#3A1214", labio: "#7A3A2A", lingua: "#E2586C",
  roupa: "#2F55D4", roupaSombra: "#2141A8", contorno: COR.preto, suor: COR.branco,
};
export const FONTE_TITULO = FONTE; // Montserrat 900
export const EASE_SAIDA_EXPO = Easing.bezier(0.16, 1, 0.3, 1); // easeOutExpo
export const EASE_SUAVE = Easing.bezier(0.45, 0, 0.55, 1);
// área segura 1080x1920: ~260 px livres em cima, ~420 embaixo, ~140 à direita; legenda por volta de y = 1150-1350
export const SEGURO = { topo: 260, base: 1500, direita: 940, legendaY: 1250 };
