// Entrada só do Short "tunel-santos-guaruja" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, TunelSantosGuaruja } from "./video/tunel-santos-guaruja/TunelSantosGuaruja";
const Raiz: React.FC = () => (
  <>
    <Composition id="TunelSantosGuaruja" component={TunelSantosGuaruja} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="TunelSantosGuarujaTikTok" component={TunelSantosGuaruja} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="TunelSantosGuarujaCena" component={TunelSantosGuaruja} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="TunelSantosGuarujaCapa" component={TunelSantosGuaruja} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
