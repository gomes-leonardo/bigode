// Entrada só do Short "óleo de fritura na pia (cano entupido)" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, Oleo } from "./video/oleo/Oleo";
const Raiz: React.FC = () => (
  <>
    <Composition id="Oleo" component={Oleo} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="OleoTikTok" component={Oleo} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="OleoCena" component={Oleo} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
  </>
);
registerRoot(Raiz);
