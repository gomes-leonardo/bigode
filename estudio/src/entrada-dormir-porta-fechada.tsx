// Entrada só do Short "dormir-porta-fechada" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, DormirPortaFechada } from "./video/dormir-porta-fechada/DormirPortaFechada";
const Raiz: React.FC = () => (
  <>
    <Composition id="DormirPortaFechada" component={DormirPortaFechada} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="DormirPortaFechadaTikTok" component={DormirPortaFechada} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="DormirPortaFechadaCena" component={DormirPortaFechada} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="DormirPortaFechadaCapa" component={DormirPortaFechada} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
