// Entrada só do Short "sede-noite" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, SedeNoite } from "./video/sede-noite/SedeNoite";
const Raiz: React.FC = () => (
  <>
    <Composition id="SedeNoite" component={SedeNoite} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="SedeNoiteTikTok" component={SedeNoite} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="SedeNoiteCena" component={SedeNoite} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="SedeNoiteCapa" component={SedeNoite} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
