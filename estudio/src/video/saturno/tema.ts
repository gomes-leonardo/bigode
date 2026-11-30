// Tema do Short "E se você pulasse em Saturno?" (skill edicao-shorts-dark: paleta de até 3 cores + preto/branco e
// uma família de fonte). Cores: a família de Saturno (creme, bege, dourado, ocre, marrom), o violeta do personagem e
// o azul (Terra, água, calça marinho). Nenhum componente inventa cor ou easing fora daqui.
import { Easing } from "remotion";
import { FONTE } from "../../fontes";

export const COR = {
  // Saturno: uma família só, do claro ao escuro (camadas mais fundas ficam mais escuras)
  creme: "#F3E6C4",
  bege: "#E3CB97",
  dourado: "#D9A441",
  ocre: "#B9802F",
  ocreEscuro: "#8A5A24",
  marrom: "#5B3A1C",
  fundo: "#3A2412",
  // céu e espaço
  preto: "#07080C",
  noite: "#0E1124",
  // azul: Terra e água
  azul: "#3D7BFF",
  azulClaro: "#9CC0FF",
  // acento dos textos (palavra falada na legenda, destaque das manchetes)
  acento: "#FFC83D",
  branco: "#FFFFFF",
  fumaca: "#B8B2C8",
};

// Personagem humanizado (o mesmo do canal desde a bomba no Sol), SEMPRE em contraste com o fundo. Saturno é ocre,
// dourado, creme e bege: nada disso no corpo. Moletom violeta elétrico, calça azul-marinho, cabelo preto azulado,
// pele morena natural de fundo avermelhado (sem tom amarelado), contorno escuro. Em fundo escuro (camadas fundas),
// entra a "luz de recorte" (aro): um contorno claro e frio em volta da silhueta, para o contraste continuar.
export const AVATAR = {
  pele: "#8A5440",
  peleSombra: "#6B3E2E",
  cabelo: "#12141F",
  cabeloLuz: "#3A4472",
  iris: "#3B2418",
  boca: "#3A1214",
  labio: "#6E3028",
  lingua: "#D9506A",
  moletom: "#7B3FF2",
  moletomSombra: "#5A28C8",
  calca: "#1C2550",
  calcaSombra: "#121836",
  tenis: "#FFFFFF",
  sola: "#1C2550",
  contorno: "#07080C",
  suor: "#FFFFFF",
  aro: "#C9D8FF",
};

export const FONTE_TITULO = FONTE; // Montserrat 900
export const EASE_SAIDA_EXPO = Easing.bezier(0.16, 1, 0.3, 1); // easeOutExpo
export const EASE_SUAVE = Easing.bezier(0.45, 0, 0.55, 1);
// área segura 1080x1920: ~260 px livres em cima, ~420 embaixo, ~140 à direita; legenda por volta de y = 1150-1350
export const SEGURO = { topo: 260, base: 1500, direita: 940, legendaY: 1250 };
