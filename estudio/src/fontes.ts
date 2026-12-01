import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONTE = "Montserrat";
/** fonte bold condensada do estilo nanquim (Oswald 700, OFL) */
export const FONTE_NANQUIM = "Oswald";
export const fontes = Promise.all([
  loadFont({ family: FONTE_NANQUIM, url: staticFile("fonts/oswald-latin-700-normal.woff2"), weight: "700" }),
  loadFont({ family: FONTE, url: staticFile("fonts/montserrat-latin-800-normal.woff2"), weight: "800" }),
  loadFont({ family: FONTE, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" }),
]);
