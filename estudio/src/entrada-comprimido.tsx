// Entrada só do Short "comprimido sem água" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaComprimido1, CapaComprimido2, CapaComprimido3, FIM, QuadroComprimido, VideoComprimido } from "./video/comprimido/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Comprimido" component={VideoComprimido} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Composition id="ComprimidoQuadro" component={QuadroComprimido} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="ComprimidoCapa1" component={CapaComprimido1} width={1080} height={1920} />
  <Still id="ComprimidoCapa2" component={CapaComprimido2} width={1080} height={1920} />
  <Still id="ComprimidoCapa3" component={CapaComprimido3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
