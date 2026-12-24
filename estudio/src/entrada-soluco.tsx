// Entrada só do Short "soluco" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, Soluco } from "./video/soluco/Soluco";
const Raiz: React.FC = () => (
  <>
    <Composition id="Soluco" component={Soluco} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="SolucoTikTok" component={Soluco} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="SolucoCena" component={Soluco} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="SolucoCapa" component={Soluco} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
