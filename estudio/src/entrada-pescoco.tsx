// Entrada só do Short "estalar o pescoço" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaPescoco1, CapaPescoco2, CapaPescoco3, FIM, QuadroPescoco, VideoPescoco } from "./video/pescoco/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Pescoco" component={VideoPescoco} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="PescocoQuadro" component={QuadroPescoco} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="PescocoCapa1" component={CapaPescoco1} width={1080} height={1920} />
  <Still id="PescocoCapa2" component={CapaPescoco2} width={1080} height={1920} />
  <Still id="PescocoCapa3" component={CapaPescoco3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
