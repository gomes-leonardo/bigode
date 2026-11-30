// Tema do Short "Você pula em Saturno" v2 (roteiro novo do Studio; skill edicao-shorts-dark: paleta de até 3 cores +
// preto/branco e uma família de fonte). Cores: a família creme de Saturno, dessaturada (nuvens creme -> areia -> taupe
// -> marrom nas camadas fundas), o amarelo do personagem e dos destaques, e o azul (Terra, água, calça marinho).
// Nenhum componente inventa cor ou easing fora daqui.
import { Easing } from "remotion";
import type { Roupa } from "../personagem/avatar";
import { FONTE } from "../../fontes";

export const COR = {
  // Saturno: creme dessaturado, do claro ao escuro (camadas mais fundas ficam mais escuras)
  creme: "#EEE6D3",
  bege: "#D8CBAE",
  areia: "#BFAE8A",
  taupe: "#9A8766",
  taupeEscuro: "#76644A",
  marrom: "#4E4130",
  fundo: "#2C241B",
  nucleo: "#5A5560",
  // céu e espaço
  preto: "#07080C",
  noite: "#0E1124",
  // azul: Terra, furacão e água
  azul: "#3D7BFF",
  azulClaro: "#9CC0FF",
  // acento dos textos (palavra falada na legenda, números das manchetes)
  acento: "#FFC83D",
  branco: "#FFFFFF",
  fumaca: "#B8B2C8",
};

// O personagem do canal (rosto fixo), só a roupa muda: moletom amarelo saturado contra as nuvens creme dessaturadas
// (o contraste vem da saturação e do contorno escuro grosso) e contra o céu preto; calça azul-marinho; tênis branco.
// Em fundo escuro (camadas fundas) entra a luz de recorte (aro) clara e quente.
export const ROUPA: Roupa = { estilo: "moletom", cor: "#FFCC14", sombra: "#E09E00", calca: "#1C2550", calcaSombra: "#121836", tenis: "#FFFFFF", sola: "#1C2550", aro: "#FFF1B8" };

export const FONTE_TITULO = FONTE; // Montserrat 900
export const EASE_SAIDA_EXPO = Easing.bezier(0.16, 1, 0.3, 1); // easeOutExpo
export const EASE_SUAVE = Easing.bezier(0.45, 0, 0.55, 1);
// área segura 1080x1920: ~260 px livres em cima, ~420 embaixo, ~140 à direita; legenda por volta de y = 1150-1350
export const SEGURO = { topo: 260, base: 1500, direita: 940, legendaY: 1250 };
