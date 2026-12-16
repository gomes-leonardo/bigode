// Entrada só do Short "úvula" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaUvula1, CapaUvula2, CapaUvula3, FIM, QuadroUvula, VideoUvula } from "./video/uvula/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Uvula" component={VideoUvula} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="UvulaQuadro" component={QuadroUvula} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="UvulaCapa1" component={CapaUvula1} width={1080} height={1920} />
  <Still id="UvulaCapa2" component={CapaUvula2} width={1080} height={1920} />
  <Still id="UvulaCapa3" component={CapaUvula3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
