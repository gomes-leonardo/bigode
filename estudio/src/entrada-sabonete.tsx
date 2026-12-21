// Entrada só do Short "o sabonete sujo ainda limpa?" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, Sabonete } from "./video/sabonete/Sabonete";
const Raiz: React.FC = () => (
  <>
    <Composition id="Sabonete" component={Sabonete} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="SaboneteTikTok" component={Sabonete} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="SaboneteCena" component={Sabonete} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
  </>
);
registerRoot(Raiz);
