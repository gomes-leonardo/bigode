// Entrada só do Short "estalar-dedos" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, EstalarDedos } from "./video/estalar-dedos/EstalarDedos";
const Raiz: React.FC = () => (
  <>
    <Composition id="EstalarDedos" component={EstalarDedos} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="EstalarDedosTikTok" component={EstalarDedos} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="EstalarDedosCena" component={EstalarDedos} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="EstalarDedosCapa" component={EstalarDedos} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
