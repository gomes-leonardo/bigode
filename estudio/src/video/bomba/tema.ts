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
// Personagem: SEMPRE em contraste com o fundo. O Sol é amarelo/laranja e o espaço é preto, então o personagem é frio:
// pele azul e roupa azul-escura (tons do azul da paleta, nenhuma cor nova), contorno preto grosso e gota de suor branca.
// Nunca amarelo, laranja ou vermelho no corpo (some em cima do Sol, como na v1).
export const PERSONAGEM = { pele: COR.azul, roupa: "#1F3BB0", contorno: COR.preto, suor: COR.branco };
export const FONTE_TITULO = FONTE; // Montserrat 900
export const EASE_SAIDA_EXPO = Easing.bezier(0.16, 1, 0.3, 1); // easeOutExpo
export const EASE_SUAVE = Easing.bezier(0.45, 0, 0.55, 1);
// área segura 1080x1920: ~260 px livres em cima, ~420 embaixo, ~140 à direita; legenda por volta de y = 1150-1350
export const SEGURO = { topo: 260, base: 1500, direita: 940, legendaY: 1250 };
