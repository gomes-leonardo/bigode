// Entrada só do Short "espinha" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaEspinha1, CapaEspinha2, CapaEspinha3, FIM, QuadroEspinha, VideoEspinha } from "./video/espinha/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Espinha" component={VideoEspinha} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="EspinhaQuadro" component={QuadroEspinha} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="EspinhaCapa1" component={CapaEspinha1} width={1080} height={1920} />
  <Still id="EspinhaCapa2" component={CapaEspinha2} width={1080} height={1920} />
  <Still id="EspinhaCapa3" component={CapaEspinha3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
