// Entrada só do Short "arrancar-pelo-nariz" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, ArrancarPeloNariz } from "./video/arrancar-pelo-nariz/ArrancarPeloNariz";
const Raiz: React.FC = () => (
  <>
    <Composition id="ArrancarPeloNariz" component={ArrancarPeloNariz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="ArrancarPeloNarizTikTok" component={ArrancarPeloNariz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="ArrancarPeloNarizCena" component={ArrancarPeloNariz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="ArrancarPeloNarizCapa" component={ArrancarPeloNariz} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
