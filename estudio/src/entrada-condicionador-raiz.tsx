// Entrada só do Short "condicionador-raiz" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, CondicionadorRaiz } from "./video/condicionador-raiz/CondicionadorRaiz";
const Raiz: React.FC = () => (
  <>
    <Composition id="CondicionadorRaiz" component={CondicionadorRaiz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="CondicionadorRaizTikTok" component={CondicionadorRaiz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="CondicionadorRaizCena" component={CondicionadorRaiz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="CondicionadorRaizCapa" component={CondicionadorRaiz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
