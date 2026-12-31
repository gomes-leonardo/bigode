// Entrada só do Short "ventilador-cara" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, VentiladorCara } from "./video/ventilador-cara/VentiladorCara";
const Raiz: React.FC = () => (
  <>
    <Composition id="VentiladorCara" component={VentiladorCara} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="VentiladorCaraTikTok" component={VentiladorCara} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="VentiladorCaraCena" component={VentiladorCara} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="VentiladorCaraCapa" component={VentiladorCara} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
