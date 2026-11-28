// Shorts "e se a IA substituísse todos os empregos" (vertical 1080x1920, 30 fps), em motion graphics (SVG). A narração
// (Thalita) e a trilha (scripts/sfx_empregos.py), que começa junto com o vídeo, tocam por baixo. O primeiro quadro já
// traz o dado do FMI escrito; o último plano volta a ele, e o vídeo fecha em loop.
import React from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { fontes } from "../../fontes";
import { Legendas } from "./legendas";
import { CapaCena, PLANOS } from "./planos";
import { COM_AUDIO, DURACAO, ENTRADA, FPS } from "./tempo";

export const FIM = DURACAO;

const useFontes = () => {
  const [h] = React.useState(() => delayRender("fontes"));
  React.useEffect(() => { fontes.then(() => continueRender(h)); }, [h]);
};

export const VideoEmpregos: React.FC = () => {
  useFontes();
  const f = useCurrentFrame();
  const p = PLANOS.find((x) => f >= x.de && f < x.ate) ?? PLANOS[PLANOS.length - 1];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {COM_AUDIO && <Sequence from={Math.round(ENTRADA * FPS)} layout="none"><Audio src={staticFile("audio/empregos-narracao.mp3")} /></Sequence>}
      <Audio src={staticFile("sfx/empregos/efeitos.mp3")} />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <p.Cena f={f} />
          <Legendas />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** a capa: um robô na mesa de trabalho e "E SE A IA FIZESSE TUDO?", sem legenda */
export const CapaEmpregos: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}><CapaCena /></svg>
    </AbsoluteFill>
  );
};
