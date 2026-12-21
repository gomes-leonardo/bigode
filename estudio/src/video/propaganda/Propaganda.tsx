// Composição do anúncio "Fábrica de Vídeos Curtos com IA": 1080x1920, 60 fps, 1770 quadros, sem voz (a voz entra
// depois no mux). ThreeCanvas com a cena 3D inteira + o Palito (recorte 2D no espaço 3D) + zona A + legendas.
// O único zoom-punch (1455) escala só a camada 3D.
import React from "react";
import { loadFont } from "@remotion/fonts";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Cena3D } from "./Cena3D";
import { PalitoCamada } from "./PalitoCamada";
import { TOTAL, zoomPunch } from "./linha";
import { FONTE, Legenda, ZonaA, validaTextos } from "./Textos";

export const DURACAO = TOTAL;

const fontes = loadFont({ family: FONTE, url: staticFile("fonts/barlow-condensed-latin-800-normal.woff2"), weight: "800" });

const useFontes = (estrito: boolean) => {
  const [h] = React.useState(() => delayRender("fontes propaganda"));
  const [pronto, setPronto] = React.useState(false);
  React.useEffect(() => {
    fontes.then(async () => {
      await document.fonts.load(`800 120px "${FONTE}"`);
      try {
        validaTextos();
      } catch (e) {
        console.log("VALIDACAO_ERRO " + String((e as Error).message));
        if (estrito) throw e;
      }
      setPronto(true);
      continueRender(h);
    });
  }, [h, estrito]);
  return pronto;
};

export const Propaganda: React.FC<{ estrito?: boolean; soCena?: boolean; capa?: boolean }> = ({ estrito = false, soCena = false, capa = false }) => {
  const f = useCurrentFrame();
  const pronto = useFontes(estrito);
  const z = zoomPunch(f);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1630" }}>
      {pronto ? (
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 960px" }}>
          <ThreeCanvas width={1080} height={1920} flat linear={false} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.02, far: 400 }}>
            <Cena3D f={f} />
          </ThreeCanvas>
          <PalitoCamada f={f} />
        </AbsoluteFill>
      ) : null}
      {pronto && !soCena ? (
        <>
          <ZonaA f={f} />
          {capa ? null : <Legenda f={f} />}
        </>
      ) : null}
    </AbsoluteFill>
  );
};
