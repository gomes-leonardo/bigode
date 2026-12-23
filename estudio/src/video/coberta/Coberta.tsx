// Composição do Short "dormir sem coberta": 1080x1920, 60 fps, 1650 quadros, sem voz (a voz entra depois no mux).
// Um ThreeCanvas com a cena 3D + texto da zona A + legendas + (variante tiktok) texto nativo e cartão final.
import React from "react";
import { loadFont } from "@remotion/fonts";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Cena3D, type Pacotes } from "./Cena3D";
import { lePacote } from "../../../kit/coberta/malhas";
import { TOTAL, zoomPunch } from "./linha";
import { CartaoFinalTikTok, FONTE, FONTE_TT, Legenda, TextoNativoTikTok, type Variante, ZonaA, validaTextos } from "./Textos";

export const DURACAO = TOTAL;
const nomes = ["pessoa", "bebe", "objetos", "coberta", "lencol", "mantinha"] as const;
const tudo = Promise.all([
  Promise.all(nomes.map((n) => lePacote(staticFile(`coberta/${n}.bin`)))),
  loadFont({ family: FONTE, url: staticFile("fonts/barlow-condensed-latin-800-normal.woff2"), weight: "800" }),
  loadFont({ family: FONTE_TT, url: staticFile("fonts/inter-latin-600-normal.woff2"), weight: "600" }),
]);
export const Coberta: React.FC<{ variant: Variante; soCena?: boolean; capa?: boolean }> = ({ variant, soCena = false, capa = false }) => {
  const f = useCurrentFrame(); const [h] = React.useState(() => delayRender("malhas e fontes")); const [pk, setPk] = React.useState<Pacotes | null>(null);
  React.useEffect(() => { tudo.then(([ps]) => { validaTextos(); setPk(Object.fromEntries(nomes.map((n, i) => [n, ps[i]])) as Pacotes); continueRender(h); }); }, [h]);
  if (!pk) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1630" }}>
      <AbsoluteFill style={{ transform: `scale(${zoomPunch(f)})`, transformOrigin: "540px 960px" }}>
        <ThreeCanvas width={1080} height={1920} dpr={Math.min(1, window.devicePixelRatio)} flat gl={{ antialias: false, preserveDrawingBuffer: true }}><Cena3D f={f} pk={pk} /></ThreeCanvas>
      </AbsoluteFill>
      {soCena ? null : (<>
        <ZonaA f={f} variante={variant} />
        {capa ? null : <Legenda f={f} />}
        {variant === "tiktok" ? (<><TextoNativoTikTok f={f} /><CartaoFinalTikTok f={f} /></>) : null}
      </>)}
    </AbsoluteFill>
  );
};
