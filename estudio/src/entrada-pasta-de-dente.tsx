// Entrada só do Short "pasta-de-dente" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, PastaDeDente } from "./video/pasta-de-dente/PastaDeDente";
const Raiz: React.FC = () => (
  <>
    <Composition id="PastaDeDente" component={PastaDeDente} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="PastaDeDenteTikTok" component={PastaDeDente} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="PastaDeDenteCena" component={PastaDeDente} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="PastaDeDenteCapa" component={PastaDeDente} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
