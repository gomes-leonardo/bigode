// Entrada só do Short "arrancar-cilios" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, ArrancarCilios } from "./video/arrancar-cilios/ArrancarCilios";
const Raiz: React.FC = () => (
  <>
    <Composition id="ArrancarCilios" component={ArrancarCilios} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="ArrancarCiliosTikTok" component={ArrancarCilios} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="ArrancarCiliosCena" component={ArrancarCilios} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="ArrancarCiliosCapa" component={ArrancarCilios} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
