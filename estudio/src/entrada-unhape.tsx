// Entrada só do Short "unha do pé (unha encravada)" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaUnhaPe1, CapaUnhaPe2, CapaUnhaPe3, FIM, QuadroUnhaPe, VideoUnhaPe } from "./video/unhape/Video";
const Raiz: React.FC = () => (<>
  <Composition id="UnhaPe" component={VideoUnhaPe} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="UnhaPeQuadro" component={QuadroUnhaPe} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="UnhaPeCapa1" component={CapaUnhaPe1} width={1080} height={1920} />
  <Still id="UnhaPeCapa2" component={CapaUnhaPe2} width={1080} height={1920} />
  <Still id="UnhaPeCapa3" component={CapaUnhaPe3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
