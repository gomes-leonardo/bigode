// Folha do personagem do Short de Saturno: as poses e expressões em cima das cores de Saturno (conferência de contraste).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Avatar, POSES } from "./avatar";
import { COR } from "./tema";

export const FolhaAvatarSaturno: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COR.noite }}>
    <svg width={1080} height={1920}>
      {[COR.creme, COR.bege, COR.dourado, COR.ocre, COR.ocreEscuro, COR.marrom].map((c, i) => <rect key={i} x={0} y={i * 320} width={1080} height={320} fill={c} />)}
      <Avatar id="a1" x={190} y={300} s={0.32} pose={POSES.emPe} expr="neutro" />
      <Avatar id="a2" x={540} y={300} s={0.32} pose={POSES.boiando} expr="esperanca" boia />
      <Avatar id="a3" x={890} y={300} s={0.32} pose={POSES.queda} expr="choque" vento={1} />
      <Avatar id="a4" x={190} y={1150} s={0.32} pose={POSES.caindo} expr="panico" rot={-18} vento={1} />
      <Avatar id="a5" x={540} y={1150} s={0.32} pose={POSES.esmagado} expr="aperto" esmaga={[1.25, 0.7]} aro />
      <Avatar id="a6" x={890} y={1150} s={0.32} pose={POSES.caindo} expr="panico" rot={20} aro />
    </svg>
  </AbsoluteFill>
);
