// Entrada só do Short "som-de-chuva" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, SomDeChuva } from "./video/som-de-chuva/SomDeChuva";
const Raiz: React.FC = () => (
  <>
    <Composition id="SomDeChuva" component={SomDeChuva} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="SomDeChuvaTikTok" component={SomDeChuva} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="SomDeChuvaCena" component={SomDeChuva} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="SomDeChuvaCapa" component={SomDeChuva} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
