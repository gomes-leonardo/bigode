// Estilo único do canal "Já imaginou se?": paleta fixa, uma família de fonte e as curvas padrão.
// O acento NÃO mora aqui: cada vídeo escolhe a sua cor reservada e passa por prop.
import React from "react";
import { Easing, continueRender, delayRender } from "remotion";
import { FONTE, fontes } from "../../fontes";

export const PALETA = {
  fundo: "#05060B", // espaço / fundo escuro
  branco: "#FFFFFF",
  cinza: "#8A8F9C",
  cinzaEscuro: "#2A2D36",
  contorno: "#000000",
  caixa: "rgba(5, 6, 11, 0.78)", // caixa escura atrás de texto
} as const;

/** paleta TRAVADA do estilo nanquim (base, S = sombra, L = luz). Traço sempre em `tinta`, nunca preto puro.
 *  ferrugem é RESERVADA ao gorro do Seu Quesito; petróleo = mar e interior profundo; ocre = legendas e setas. */
export const NANQUIM = {
  papel: "#EDE2C8", papelS: "#D3C29D", papelL: "#F9F2E0",
  tinta: "#2B1D14", tintaS: "#17100A", tintaL: "#5B4534",
  ferrugem: "#B4472C", ferrugemS: "#7E2E1C", ferrugemL: "#D66D49",
  petroleo: "#2F5F6B", petroleoS: "#1E414A", petroleoL: "#56909B",
  ocre: "#D9A548", ocreS: "#A8762A", ocreL: "#EFCB7C",
} as const;

/** acento de exemplo (só nas referências do kit; cada vídeo define o seu) */
export const ACENTO_EXEMPLO = "#FFC83D";

/** fonte única do canal (Montserrat, pesos 800 e 900 em public/fonts) */
export const FONTE_KIT = FONTE;
export const PESO_TITULO = 900 as const;
export const PESO_TEXTO = 800 as const;

// curvas padrão (nunca linear em movimento)
export const EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const SPRING_SUAVE = { damping: 200 } as const;
export const SPRING_CURTO = { damping: 14, stiffness: 180, mass: 0.6 } as const;

/** segura o render até as fontes do canal carregarem (necessário antes de medir texto) */
export const useFontesProntas = (): boolean => {
  const [handle] = React.useState(() => delayRender("kit: fontes"));
  const [pronto, setPronto] = React.useState(false);
  React.useEffect(() => {
    fontes.then(() => {
      setPronto(true);
      continueRender(handle);
    });
  }, [handle]);
  return pronto;
};
