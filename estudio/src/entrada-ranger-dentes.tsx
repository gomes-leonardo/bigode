// Entrada só do Short "ranger-dentes" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, RangerDentes } from "./video/ranger-dentes/RangerDentes";
const Raiz: React.FC = () => (
  <>
    <Composition id="RangerDentes" component={RangerDentes} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="RangerDentesTikTok" component={RangerDentes} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="RangerDentesCena" component={RangerDentes} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="RangerDentesCapa" component={RangerDentes} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
