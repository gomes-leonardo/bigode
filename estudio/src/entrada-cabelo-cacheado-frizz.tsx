// Entrada só do Short "cabelo-cacheado-frizz" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, CabeloCacheado } from "./video/cabelo-cacheado-frizz/CabeloCacheado";
const Raiz: React.FC = () => (
  <>
    <Composition id="CabeloCacheado" component={CabeloCacheado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="CabeloCacheadoTikTok" component={CabeloCacheado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="CabeloCacheadoCena" component={CabeloCacheado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="CabeloCacheadoCapa" component={CabeloCacheado} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
