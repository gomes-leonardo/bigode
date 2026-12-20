// Composição do Short "óleo de fritura na pia (cano entupido)": 1080x1920, 60 fps, 1500 quadros, sem voz (a voz
// entra depois no mux). Um ThreeCanvas com a cena 3D inteira + textos da zona A + legendas + (variante tiktok)
// texto nativo e cartão final. O único zoom-punch (408) escala só a camada 3D.
import React from "react";
import { loadFont } from "@remotion/fonts";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Cena3D } from "./Cena3D";
import { zoomPunch } from "./linha";
import { CartaoFinalTikTok, FONTE, FONTE_TT, Legenda, TextoNativoTikTok, type Variante, ZonaA, validaTextos } from "./Textos";

export const DURACAO = 1500;

const fontes = Promise.all([
  loadFont({ family: FONTE, url: staticFile("fonts/barlow-condensed-latin-800-normal.woff2"), weight: "800" }),
  loadFont({ family: FONTE_TT, url: staticFile("fonts/inter-latin-600-normal.woff2"), weight: "600" }),
]);

const useFontes = () => {
  const [h] = React.useState(() => delayRender("fontes oleo"));
  const [pronto, setPronto] = React.useState(false);
  React.useEffect(() => {
    fontes.then(() => {
      validaTextos(); // lança erro (e falha o render) se algum texto sair da zona ou chegar a menos de 60 px de outro
      setPronto(true);
      continueRender(h);
    });
  }, [h]);
  return pronto;
};

export const Oleo: React.FC<{ variant: Variante; soCena?: boolean }> = ({ variant, soCena = false }) => {
  const f = useCurrentFrame();
  const pronto = useFontes();
  const z = zoomPunch(f);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1630" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 960px" }}>
        <ThreeCanvas width={1080} height={1920} flat gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.02, far: 400 }}>
          <Cena3D f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      {pronto && !soCena ? (
        <>
          <ZonaA f={f} variante={variant} />
          <Legenda f={f} />
          {variant === "tiktok" ? (
            <>
              <TextoNativoTikTok f={f} />
              <CartaoFinalTikTok f={f} />
            </>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};
