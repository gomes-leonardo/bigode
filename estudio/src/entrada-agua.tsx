// Entrada só do Short "água no ouvido" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaAgua1, CapaAgua2, CapaAgua3, FIM, QuadroAgua, VideoAgua } from "./video/agua/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Agua" component={VideoAgua} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="AguaQuadro" component={QuadroAgua} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="AguaCapa1" component={CapaAgua1} width={1080} height={1920} />
  <Still id="AguaCapa2" component={CapaAgua2} width={1080} height={1920} />
  <Still id="AguaCapa3" component={CapaAgua3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
