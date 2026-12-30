// Entrada só do Short "cabelo-preso" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, CabeloPreso } from "./video/cabelo-preso/CabeloPreso";
const Raiz: React.FC = () => (
  <>
    <Composition id="CabeloPreso" component={CabeloPreso} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="CabeloPresoTikTok" component={CabeloPreso} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="CabeloPresoCena" component={CabeloPreso} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="CabeloPresoCapa" component={CabeloPreso} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
