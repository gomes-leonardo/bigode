// Entrada só do Short "bolha" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaBolha1, CapaBolha2, CapaBolha3, FIM, QuadroBolha, VideoBolha } from "./video/bolha/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Bolha" component={VideoBolha} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="BolhaQuadro" component={QuadroBolha} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="BolhaCapa1" component={CapaBolha1} width={1080} height={1920} />
  <Still id="BolhaCapa2" component={CapaBolha2} width={1080} height={1920} />
  <Still id="BolhaCapa3" component={CapaBolha3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
