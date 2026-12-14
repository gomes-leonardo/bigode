// Entrada só do Short "abelha" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaAbelha1, CapaAbelha2, CapaAbelha3, FIM, QuadroAbelha, VideoAbelha } from "./video/abelha/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Abelha" component={VideoAbelha} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="AbelhaQuadro" component={QuadroAbelha} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="AbelhaCapa1" component={CapaAbelha1} width={1080} height={1920} />
  <Still id="AbelhaCapa2" component={CapaAbelha2} width={1080} height={1920} />
  <Still id="AbelhaCapa3" component={CapaAbelha3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
