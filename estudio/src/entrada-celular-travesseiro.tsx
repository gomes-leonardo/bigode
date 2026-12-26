// Entrada só do Short "celular-travesseiro" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, CelularTravesseiro } from "./video/celular-travesseiro/CelularTravesseiro";
const Raiz: React.FC = () => (
  <>
    <Composition id="CelularTravesseiro" component={CelularTravesseiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="CelularTravesseiroTikTok" component={CelularTravesseiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="CelularTravesseiroCena" component={CelularTravesseiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="CelularTravesseiroCapa" component={CelularTravesseiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
