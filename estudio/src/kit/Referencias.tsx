// Composições de referência do kit (só para stills). Ids "kit-*", 1080x1920, 30 fps.
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { CenaEspaco } from "./CenaEspaco";
import { Cronometro } from "./Cronometro";
import { GanchoFrame0 } from "./GanchoFrame0";
import { LegendaPalavra } from "./LegendaPalavra";
import { Personagem2D } from "./Personagem2D";
import { Planeta3D } from "./Planeta3D";
import { SeloSegue } from "./SeloSegue";
import { ACENTO_EXEMPLO } from "./lib/estilo";
import { criarVoz, type Voz } from "./lib/voz";
import vozJson from "./exemplos/voice-exemplo.json";

const VOZ = vozJson as Voz;
const voz = criarVoz(VOZ);
// x do centro da área segura (500 px) em unidades do mundo (câmera z=10, fov 30 → 1 unidade ≈ 358 px)
const X_SEGURO = -40 / 358;

const PlanetaRef: React.FC<{ tipo: "sol" | "terra" | "lua" | "saturno" }> = ({ tipo }) => (
  <CenaEspaco camera={{ movimento: "parado-vivo", inicio: 0, duracao: 3 }}>
    <Planeta3D tipo={tipo} raio={tipo === "saturno" ? 0.62 : 1.1} posicao={[X_SEGURO, 0, 0]} />
  </CenaEspaco>
);

const CameraRef: React.FC = () => (
  <CenaEspaco camera={{ movimento: "zoom-punch", inicio: 1, duracao: 0.6 }}>
    <Planeta3D tipo="terra" raio={1.05} posicao={[X_SEGURO, 0, 0]} />
  </CenaEspaco>
);

const CronometroRef: React.FC = () => (
  <CenaEspaco
    camada2D={
      <>
        <Cronometro inicio="8:20" fim="0:00" de={0} a={500} canto="sup-dir" cor={ACENTO_EXEMPLO} />
        <Cronometro inicio="8:20" fim="0:00" de={0} a={3} canto="sup-esq" cor="#5BD1FF" congelar={2} rebobinar={{ de: 2.5, a: 2.9 }} />
      </>
    }
  />
);

const SeloRef: React.FC = () => (
  <CenaEspaco
    camada2D={
      <>
        <LegendaPalavra palavras={VOZ} cor={ACENTO_EXEMPLO} />
        <SeloSegue t0Ultimalinha={voz.ultimaLinha().t0} duracao={1.5} />
      </>
    }
  />
);

const GanchoRef: React.FC = () => <CenaEspaco camada2D={<GanchoFrame0 texto="E se o SOL explodisse?" cor={ACENTO_EXEMPLO} />} />;

const LegendaRef: React.FC = () => <CenaEspaco camada2D={<LegendaPalavra palavras={VOZ} cor={ACENTO_EXEMPLO} />} />;

const PersonagemRef: React.FC = () => (
  <CenaEspaco
    camada2D={
      <>
        <Personagem2D pose="em-pe" x={270} y={800} altura={380} />
        <Personagem2D pose="susto" x={730} y={800} altura={380} />
        <Personagem2D pose="sentado" x={270} y={1440} altura={380} />
        <Personagem2D pose="caindo" x={730} y={1400} altura={380} />
      </>
    }
  >
    <Planeta3D tipo="lua" raio={1.1} posicao={[X_SEGURO, -0.2, -2]} />
  </CenaEspaco>
);

const PersonagemCloseRef: React.FC = () => <CenaEspaco camada2D={<Personagem2D pose="susto" expressao="susto" close />} />;
const PersonagemMedoRef: React.FC = () => (
  <CenaEspaco camada2D={<Personagem2D pose="em-pe" expressao="medo" x={500} y={1480} altura={960} />}>
    <Planeta3D tipo="lua" raio={0.9} posicao={[X_SEGURO + 0.5, 1.4, -3]} />
  </CenaEspaco>
);

// frame 0 composto: Sol 3D iluminado + dolly-in + cronômetro + gancho + legenda da 1ª palavra
const RAIO_SOL = 0.7;
const SOL_PX = RAIO_SOL * 358;
const Frame0Ref: React.FC = () => (
  <AbsoluteFill>
    <CenaEspaco
      camera={{ movimento: "dolly-in", inicio: 0, duracao: 3 }}
      camada2D={
        <>
          <Cronometro inicio="8:20" fim="0:00" de={voz.linha(0).t0} a={voz.linha(0).t0 + 500} canto="sup-dir" cor={ACENTO_EXEMPLO} />
          <GanchoFrame0 texto="E se o SOL explodisse?" cor={ACENTO_EXEMPLO} />
          <LegendaPalavra palavras={VOZ} cor={ACENTO_EXEMPLO} yCentro={1280} evitar={[{ x: 500 - SOL_PX, y: 960 - SOL_PX, w: SOL_PX * 2, h: SOL_PX * 2 }]} />
        </>
      }
    >
      <Planeta3D tipo="sol" raio={RAIO_SOL} posicao={[X_SEGURO, 0, 0]} />
    </CenaEspaco>
  </AbsoluteFill>
);

const C = { fps: 30, width: 1080, height: 1920 } as const;
const fimVoz = Math.ceil(voz.fim() * 30) + 15;

/** frames representativos usados nos stills (estudio/kit-stills) */
export const FRAMES_STILL: Record<string, number> = {
  "kit-planeta-sol": 30,
  "kit-planeta-terra": 30,
  "kit-planeta-lua": 30,
  "kit-planeta-saturno": 30,
  "kit-camera": 34, // auge do punch (inicio 1 s + 4 frames)
  "kit-cronometro": 45,
  "kit-selo-segue": Math.round((voz.ultimaLinha().t0 - 0.75) * 30), // meio do selo
  "kit-gancho": 0,
  "kit-legenda": Math.round((voz.linha(2).t0 + 1.2) * 30),
  "kit-personagem": 20,
  "kit-frame0-composto": 0,
  "kit-personagem-susto-close": 10,
  "kit-personagem-medo": 10,
};

export const ComposicoesKit: React.FC = () => (
  <>
    <Composition id="kit-planeta-sol" component={PlanetaRef} defaultProps={{ tipo: "sol" as const }} durationInFrames={60} {...C} />
    <Composition id="kit-planeta-terra" component={PlanetaRef} defaultProps={{ tipo: "terra" as const }} durationInFrames={60} {...C} />
    <Composition id="kit-planeta-lua" component={PlanetaRef} defaultProps={{ tipo: "lua" as const }} durationInFrames={60} {...C} />
    <Composition id="kit-planeta-saturno" component={PlanetaRef} defaultProps={{ tipo: "saturno" as const }} durationInFrames={60} {...C} />
    <Composition id="kit-camera" component={CameraRef} durationInFrames={60} {...C} />
    <Composition id="kit-cronometro" component={CronometroRef} durationInFrames={90} {...C} />
    <Composition id="kit-selo-segue" component={SeloRef} durationInFrames={fimVoz} {...C} />
    <Composition id="kit-gancho" component={GanchoRef} durationInFrames={30} {...C} />
    <Composition id="kit-legenda" component={LegendaRef} durationInFrames={fimVoz} {...C} />
    <Composition id="kit-personagem" component={PersonagemRef} durationInFrames={60} {...C} />
 <Composition id="kit-personagem-susto-close" component={PersonagemCloseRef} durationInFrames={60} {...C} />
    <Composition id="kit-personagem-medo" component={PersonagemMedoRef} durationInFrames={60} {...C} />
    <Composition id="kit-frame0-composto" component={Frame0Ref} durationInFrames={90} {...C} />
  </>
);
