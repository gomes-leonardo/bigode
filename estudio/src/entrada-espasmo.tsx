// Entrada só do Short "espasmo antes de dormir" (bundle menor para stills/render).
import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { CapaEspasmo1, CapaEspasmo2, CapaEspasmo3, FIM, QuadroEspasmo, VideoEspasmo } from "./video/espasmo/Video";
const Raiz: React.FC = () => (<>
  <Composition id="Espasmo" component={VideoEspasmo} durationInFrames={FIM} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
  <Composition id="EspasmoQuadro" component={QuadroEspasmo} durationInFrames={FIM} fps={60} width={1080} height={1920} />
  <Still id="EspasmoCapa1" component={CapaEspasmo1} width={1080} height={1920} />
  <Still id="EspasmoCapa2" component={CapaEspasmo2} width={1080} height={1920} />
  <Still id="EspasmoCapa3" component={CapaEspasmo3} width={1080} height={1920} />
</>);
registerRoot(Raiz);
