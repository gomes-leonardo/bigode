// Entrada só do Short "paralisia do sono" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaParalisia1, CapaParalisia2, CapaParalisia3, FIM, QuadroParalisia, VideoParalisia } from "./video/paralisia/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Paralisia" component={VideoParalisia} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="ParalisiaQuadro" component={QuadroParalisia} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="ParalisiaCapa1" component={CapaParalisia1} width={1080} height={1920} />
  <Still id="ParalisiaCapa2" component={CapaParalisia2} width={1080} height={1920} />
  <Still id="ParalisiaCapa3" component={CapaParalisia3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
