// Thumbnail 1280×720 do "QI dobrando": fundo escuro; à esquerda o protagonista pequeno com "100"; à direita, bem mais
// longe, a mesma silhueta em linhas de luz âmbar com um número que sai do quadro; vazio entre eles; "DIA 10" enorme.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFontesProntas } from "../../kit";
import { FONTE_NANQUIM } from "../../fontes";
import { Boneco } from "../Boneco";
import { PapelVivo } from "../Longo";
import { AMBAR, N, PRETO } from "../desenho";

const Num: React.FC<{ x: number; y: number; tam: number; children: React.ReactNode; cor?: string; borda?: string; rot?: number; esp?: number }> = ({ x, y, tam, children, cor = AMBAR, borda = N.tinta, rot = -3, esp = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, whiteSpace: "nowrap", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam, lineHeight: 1, letterSpacing: esp, color: cor, WebkitTextStroke: `${Math.max(5, tam * 0.1)}px ${borda}`, paintOrder: "stroke fill", transform: `rotate(${rot}deg)`, transformOrigin: "0 100%" }}>{children}</div>
);
const contorno = (px: number, cor: string) => [[px, 0], [-px, 0], [0, px], [0, -px]].map(([a, b]) => `drop-shadow(${a}px ${b}px 0 ${cor})`).join(" ");
export const QiThumb: React.FC = () => {
  const pronto = useFontesProntas();
  if (!pronto) return <AbsoluteFill style={{ background: PRETO }} />;
  return (
    <AbsoluteFill style={{ background: PRETO, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 640, width: 1280, height: 5, background: N.tintaL }} />
      <Num x={52} y={50} tam={270} cor={N.papelL} borda={N.tinta} rot={0} esp={4}>DIA 10</Num>
      <Num x={850} y={250} tam={230} rot={-4}>102.400</Num>
      <div style={{ position: "absolute", left: 0, top: 0, filter: contorno(3, AMBAR) }}><Boneco x={1080} y={640} esc={0.24} silhueta={1} /></div>
      <Boneco x={170} y={648} esc={0.4} />
      <Num x={212} y={318} tam={92}>100</Num>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: "scale(0.6667)", transformOrigin: "0 0", opacity: 0.8 }}><PapelVivo /></div>
    </AbsoluteFill>
  );
};
