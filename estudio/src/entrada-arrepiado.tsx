// Entrada só do Short "arrepiado" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, Arrepiado } from "./video/arrepiado/Arrepiado";
const Raiz: React.FC = () => (
  <>
    <Composition id="Arrepiado" component={Arrepiado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="ArrepiadoTikTok" component={Arrepiado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="ArrepiadoCena" component={Arrepiado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="ArrepiadoCapa" component={Arrepiado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
