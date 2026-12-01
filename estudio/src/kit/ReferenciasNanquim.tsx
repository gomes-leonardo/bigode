// Referências do estilo nanquim (stills). "nanquim-v3-cenario": o mascote astronauta (ficha v3) caindo de cabeça
// dentro de um túnel 3D de verdade (Three.js, toon + contorno sépia) que atravessa as camadas da Terra: crosta, manto,
// núcleo externo laranja e núcleo interno. O personagem é o sprite inteiro da pose (scripts/nanquim/gera_ficha_v3.py).
import React from "react";
import { AbsoluteFill, Img, Still, random, staticFile } from "remotion";
import { CenaEspaco } from "./CenaEspaco";
import { Traco } from "./Traco";
import { NANQUIM as N } from "./lib/estilo";
import { TunelNanquim, type Cam } from "./nanquim3d";
import manifesto from "./astronauta-sprites.json";

const K = manifesto.K;
const CAMADAS = [
  { ate: 16, parede: N.papelS, anel: N.tintaL, pedra: N.papel }, // crosta
  { ate: 26, parede: N.tintaL, anel: N.papelS, pedra: N.papelS }, // manto
  { ate: 46, parede: N.ferrugemL, anel: N.ferrugem, pedra: N.ocre }, // núcleo externo (laranja)
  { ate: 72, parede: N.ocreL, anel: N.papelL, pedra: N.papelL }, // núcleo interno
];
const CAM: Cam = { pos: [0.25, 0.3, 10], alvo: [0, -5, -30], fov: 40, rolagem: 0.07 };
const PF = { x: 540, y: 612 }; // ponto de fuga do túnel na tela

const CenarioTesteV3: React.FC = () => {
  const p = manifesto.pecas.pose_caindo, esc = 1.1;
  // o meio do tronco (0, 130 nas unidades do personagem) fica em (540, 1080)
  const left = 540 - (p.ox / K) * esc, top = 1080 - (p.oy / K + 130) * esc;
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <CenaEspaco
        nanquim
        estrelas={0}
        fundo={N.papelL}
        cam={CAM}
        camada2D={
          <>
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
              {Array.from({ length: 18 }, (_, k) => {
                const a = (k / 18) * Math.PI * 2 + 0.15, r0 = 470 + 260 * random(`cv${k}`), r1 = r0 + 150 + 170 * random(`cl${k}`);
                return <Traco key={k} pts={[[PF.x + Math.cos(a) * r0, PF.y + Math.sin(a) * r0 * 1.35], [PF.x + Math.cos(a) * r1, PF.y + Math.sin(a) * r1 * 1.35]]} w={10} seed={`cv${k}`} cor={k % 3 ? N.papelL : N.tinta} ponta={[0.5, 0.1]} opacidade={0.9} />;
              })}
            </svg>
            <Img src={staticFile("astronauta/pose_caindo.png")} style={{ position: "absolute", left, top, width: (p.w / K) * esc, height: (p.h / K) * esc, maxWidth: "none" }} />
          </>
        }
      >
        <TunelNanquim avanco={1.3} comprimento={72} camadas={CAMADAS} corFundo={N.papelL} neblina={false} />
      </CenaEspaco>
      <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

export const ReferenciasNanquim: React.FC = () => <Still id="nanquim-v3-cenario" component={CenarioTesteV3} width={1080} height={1920} />;
