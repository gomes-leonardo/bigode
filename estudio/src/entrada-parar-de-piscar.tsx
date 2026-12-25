// Entrada só do Short "parar-de-piscar" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, PararDePiscar } from "./video/parar-de-piscar/PararDePiscar";
const Raiz: React.FC = () => (
  <>
    <Composition id="PararDePiscar" component={PararDePiscar} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="PararDePiscarTikTok" component={PararDePiscar} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="PararDePiscarCena" component={PararDePiscar} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="PararDePiscarCapa" component={PararDePiscar} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
