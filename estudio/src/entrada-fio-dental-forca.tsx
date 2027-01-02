// Entrada só do Short "fio-dental-forca" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, FioDentalForca } from "./video/fio-dental-forca/FioDentalForca";
const Raiz: React.FC = () => (
  <>
    <Composition id="FioDentalForca" component={FioDentalForca} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const }} />
    <Composition id="FioDentalForcaTikTok" component={FioDentalForca} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "tiktok" as const }} />
    <Composition id="FioDentalForcaCena" component={FioDentalForca} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, soCena: true }} />
    <Composition id="FioDentalForcaCapa" component={FioDentalForca} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ variant: "youtube" as const, capa: true }} />
  </>
);
registerRoot(Raiz);
