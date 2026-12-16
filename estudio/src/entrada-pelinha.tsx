// Entrada só do Short "pele pendurada" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaPelinha1, CapaPelinha2, CapaPelinha3, FIM, QuadroPelinha, VideoPelinha } from "./video/pelinha/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Pelinha" component={VideoPelinha} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="PelinhaQuadro" component={QuadroPelinha} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="PelinhaCapa1" component={CapaPelinha1} width={1080} height={1920} />
  <Still id="PelinhaCapa2" component={CapaPelinha2} width={1080} height={1920} />
  <Still id="PelinhaCapa3" component={CapaPelinha3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
