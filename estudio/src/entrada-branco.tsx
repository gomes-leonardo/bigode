// Entrada só do Short "cabelo branco (arrancar)" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaBranco1, CapaBranco2, CapaBranco3, FIM, QuadroBranco, VideoBranco } from "./video/branco/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Branco" component={VideoBranco} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="BrancoQuadro" component={QuadroBranco} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="BrancoCapa1" component={CapaBranco1} width={1080} height={1920} />
  <Still id="BrancoCapa2" component={CapaBranco2} width={1080} height={1920} />
  <Still id="BrancoCapa3" component={CapaBranco3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
