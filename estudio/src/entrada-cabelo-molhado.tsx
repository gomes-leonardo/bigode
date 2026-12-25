// Entrada só do Short "cabelo-molhado" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, CabeloMolhado } from "./video/cabelo-molhado/CabeloMolhado";
const Raiz: React.FC = () => (
  <>
    <Composition id="CabeloMolhado" component={CabeloMolhado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="CabeloMolhadoTikTok" component={CabeloMolhado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="CabeloMolhadoCena" component={CabeloMolhado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="CabeloMolhadoCapa" component={CabeloMolhado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
