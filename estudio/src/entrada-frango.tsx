// Entrada só do Short "lavar o frango cru" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, Frango } from "./video/frango/Frango";
const Raiz: React.FC = () => (
  <>
    <Composition id="Frango" component={Frango} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="FrangoTikTok" component={Frango} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="FrangoCena" component={Frango} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
  </>
);
registerRoot(Raiz);
