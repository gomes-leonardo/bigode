// Composição do Short "luz-banheiro": 1080x1920, 60 fps, 1680 quadros, sem voz (a voz entra depois no mux).
// Um ThreeCanvas com a cena 3D + texto da zona A + legendas + (variante tiktok) texto nativo e cartão final.
import React from "react";
import { loadFont } from "@remotion/fonts";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Cena3D } from "./Cena3D";
import { TOTAL, zoomPunch } from "./linha";
import { CartaoFinalTikTok, FONTE, FONTE_TT, Legenda, TextoNativoTikTok, type Variante, TextoCapa, ZonaA, validaTextos } from "./Textos";

export const DURACAO = TOTAL;
const tudo = Promise.all([
  loadFont({ family: FONTE, url: staticFile("fonts/barlow-condensed-latin-800-normal.woff2"), weight: "800" }),
  loadFont({ family: FONTE_TT, url: staticFile("fonts/inter-latin-600-normal.woff2"), weight: "600" }),
]);
export const LuzBanheiro: React.FC<{ variant: Variante; soCena?: boolean; capa?: boolean }> = ({ variant, soCena = false, capa = false }) => {
  const f = useCurrentFrame(); const [h] = React.useState(() => delayRender("fontes")); const [pronto, setPronto] = React.useState(false);
  React.useEffect(() => { tudo.then(() => { validaTextos(); setPronto(true); continueRender(h); }); }, [h]);
  if (!pronto) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#10162B" }}>
      <AbsoluteFill style={{ transform: `scale(${zoomPunch(f)})`, transformOrigin: "540px 1000px" }}>
        <ThreeCanvas width={1080} height={1920} dpr={Math.min(1, window.devicePixelRatio)} flat gl={{ antialias: false, preserveDrawingBuffer: true }}><Cena3D f={f} /></ThreeCanvas>
      </AbsoluteFill>
      {soCena ? null : (<>
        {capa ? <TextoCapa f={f} /> : <ZonaA f={f} variante={variant} />}
        {capa ? null : <Legenda f={f} />}
        {variant === "tiktok" ? (<><TextoNativoTikTok f={f} /><CartaoFinalTikTok f={f} /></>) : null}
      </>)}
    </AbsoluteFill>
  );
};
