// Entrada só do Short "tsunami-alternativas" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, TsunamiAlternativas } from "./video/tsunami-alternativas/TsunamiAlternativas";
const Raiz: React.FC = () => (
  <>
    <Composition id="TsunamiAlternativas" component={TsunamiAlternativas} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="TsunamiAlternativasTikTok" component={TsunamiAlternativas} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="TsunamiAlternativasCena" component={TsunamiAlternativas} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="TsunamiAlternativasCapa" component={TsunamiAlternativas} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
