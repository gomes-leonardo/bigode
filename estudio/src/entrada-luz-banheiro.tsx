// Entrada só do Short "luz-banheiro" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, LuzBanheiro } from "./video/luz-banheiro/LuzBanheiro";
const Raiz: React.FC = () => (
  <>
    <Composition id="LuzBanheiro" component={LuzBanheiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="LuzBanheiroTikTok" component={LuzBanheiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="LuzBanheiroCena" component={LuzBanheiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="LuzBanheiroCapa" component={LuzBanheiro} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
