// Entrada só do Short "descarga" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaDescarga1, CapaDescarga2, CapaDescarga3, FIM, QuadroDescarga, VideoDescarga } from "./video/descarga/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Descarga" component={VideoDescarga} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="DescargaQuadro" component={QuadroDescarga} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="DescargaCapa1" component={CapaDescarga1} width={1080} height={1920} />
  <Still id="DescargaCapa2" component={CapaDescarga2} width={1080} height={1920} />
  <Still id="DescargaCapa3" component={CapaDescarga3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
