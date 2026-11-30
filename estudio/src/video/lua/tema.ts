// Tema do Short da Lua v2 (roteiro refeito pelo Studio, sem personagem; skill edicao-shorts-dark: paleta de até 3 cores
// + preto/branco e uma família de fonte). Lua, céu, casas, asfalto e areia em neutros; cores: azul (mar e marés),
// amarelo (acento dos textos e janelas acesas) e laranja (a luz da fenda e a lava). Nenhum componente inventa cor ou
// easing fora daqui.
import { Easing } from "remotion";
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
  // acento dos textos (palavra falada na legenda, números das manchetes)
  acento: "#FFC83D",
  // fenda e lava
  laranja: "#FF7A1A",
  laranjaClaro: "#FFB347",
  // dia (manhã do terremoto) e fim de tarde (vulcão)
  ceuManha: "#8FB8F2",
  ceuTarde: "#E8743B",
  sol: "#FFE08A",
  // areia, asfalto, casas e carros
  areia: "#C9B08A",
  areiaMolhada: "#8E7A5C",
  asfalto: "#3A3D46",
  calcada: "#6B6F7A",
  casa: "#1B2238",
  casaClara: "#2A3352",
  telhado: "#0E1222",
  preto: "#07080C",
  branco: "#FFFFFF",
  fumaca: "#B8BCC8",
};

export const FONTE_TITULO = FONTE; // Montserrat 900
export const EASE_SAIDA_EXPO = Easing.bezier(0.16, 1, 0.3, 1); // easeOutExpo
export const EASE_SUAVE = Easing.bezier(0.45, 0, 0.55, 1);
// área segura 1080x1920: ~260 px livres em cima, ~420 embaixo, ~140 à direita; legenda por volta de y = 1150-1350
export const SEGURO = { topo: 260, base: 1500, direita: 940, legendaY: 1250 };
