// Entrada só do anúncio "Fábrica de Vídeos Curtos com IA" (bundle menor para stills/render).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACAO, Propaganda } from "./video/propaganda/Propaganda";
const Raiz: React.FC = () => (
  <>
    <Composition id="Propaganda" component={Propaganda} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ estrito: true }} />
    <Composition id="PropagandaRascunho" component={Propaganda} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ estrito: false }} />
    {/* capas: a mesma cena e o texto da zona A, sem a legenda karaokê */}
    <Composition id="PropagandaCapa" component={Propaganda} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ estrito: true, capa: true }} />
    <Composition id="PropagandaCena" component={Propaganda} durationInFrames={DURACAO} fps={60} width={1080} height={1920} defaultProps={{ estrito: true, soCena: true }} />
  </>
);
registerRoot(Raiz);
