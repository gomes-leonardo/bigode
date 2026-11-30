// Tema do Short da Lua (roteiro novo do Studio; skill edicao-shorts-dark: paleta de até 3 cores + preto/branco e uma
// família de fonte). Lua, céu, prédios e o corte da Terra em neutros (cinzas e marrons); cores: azul (mar e marés),
// amarelo (acento dos textos, janelas acesas, rachaduras e lava) e o ciano do personagem. Nenhum componente inventa cor
// ou easing fora daqui.
import { Easing } from "remotion";
import type { Roupa } from "../personagem/avatar";
import { FONTE } from "../../fontes";

export const COR = {
  // Lua (cinzas)
  luaClara: "#DCDFE6",
  lua: "#BCC1CC",
  luaEscura: "#8F95A4",
  cratera: "#A6ACB9",
  // céu e cidade
  ceu: "#0A0D1A",
  ceuLua: "#1E2540", // céu clareado pela Lua enorme
  predio: "#141A2E",
  predioClaro: "#222A46",
  janela: "#FFC83D",
  // mar e marés
  mar: "#2F6FE0",
  marClaro: "#7FA8F5",
  marEscuro: "#1C46A8",
  marFundo: "#0B2560",
  espuma: "#EAF2FF",
  // Terra: continentes no mapa e o corte (crosta, manto, núcleo)
  continente: "#6E6A64",
  terra: "#3A2E2A",
  crosta: "#7A5C4A",
  manto: "#4A3A34",
  nucleoExt: "#8F95A4",
  nucleoInt: "#DCDFE6",
  // acento dos textos (palavra falada na legenda, números das manchetes), rachaduras e lava
  acento: "#FFC83D",
  preto: "#07080C",
  branco: "#FFFFFF",
  fumaca: "#B8BCC8",
};

// O mesmo personagem do canal (rosto fixo); só a roupa muda. Fundo: Lua cinza, céu azul-noite, prédios escuros e mar
// azul: jaqueta ciano saturada (estoura no cinza, no preto e no azul-escuro), calça azul-marinho, tênis branco. Em fundo
// escuro entra a luz de recorte clara (aro), para a calça e a silhueta não sumirem nos prédios.
export const ROUPA: Roupa = { estilo: "jaqueta", cor: "#14D4EC", sombra: "#0A9DB3", calca: "#1C2550", calcaSombra: "#121836", tenis: "#FFFFFF", sola: "#1C2550", aro: "#D4F8FF" };

export const FONTE_TITULO = FONTE; // Montserrat 900
export const EASE_SAIDA_EXPO = Easing.bezier(0.16, 1, 0.3, 1); // easeOutExpo
export const EASE_SUAVE = Easing.bezier(0.45, 0, 0.55, 1);
// área segura 1080x1920: ~260 px livres em cima, ~420 embaixo, ~140 à direita; legenda por volta de y = 1150-1350
export const SEGURO = { topo: 260, base: 1500, direita: 940, legendaY: 1250 };
