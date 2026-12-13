// Entrada só do Short "respirar pela boca" (bundle menor para stills/render). As mesmas composições estão no Root.tsx.
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaRespirar1, CapaRespirar2, CapaRespirar3, FIM, QuadroRespirar, VideoRespirar } from "./video/respirarboca/Video";
const Raiz: React.FC = () => (<>
  <Composition id="RespirarBoca" component={VideoRespirar} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Composition id="RespirarBocaQuadro" component={QuadroRespirar} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="RespirarBocaCapa1" component={CapaRespirar1} width={1080} height={1920} />
  <Still id="RespirarBocaCapa2" component={CapaRespirar2} width={1080} height={1920} />
  <Still id="RespirarBocaCapa3" component={CapaRespirar3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
