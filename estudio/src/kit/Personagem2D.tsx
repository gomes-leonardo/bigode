// OPCIONAL — só quando a cena precisa de pessoa. Boneco 2D em SVG (silhueta limpa, contorno, sem rosto),
// cor reservada por prop, membros animados por frame. Vai como camada 2D por cima do 3D (camada2D da CenaEspaco).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "./lib/estilo";
import { checarCaixa } from "./lib/seguro";

export type Pose = "sentado" | "caindo" | "em-pe" | "susto";
export type Personagem2DProps = {
  pose: Pose;
  cor?: string;
  /** pé/base do boneco em px (centro x, base y) */
  x?: number;
  y?: number;
  /** altura total em px (em pé) */
  altura?: number;
  /** espelha horizontalmente */
  espelhar?: boolean;
  /** checa se cabe na área segura (desligue para boneco que entra/sai de quadro) */
  checar?: boolean;
};

// ângulos em graus a partir da vertical para baixo (positivo = gira para a direita do boneco na tela)
type Angulos = { tronco: number; ombroE: number; cotovE: number; ombroD: number; cotovD: number; quadE: number; joelE: number; quadD: number; joelD: number; giro: number; dy: number };

const poseNoTempo = (pose: Pose, t: number): Angulos => {
  const s = Math.sin, PI = Math.PI;
  switch (pose) {
    case "em-pe":
      return { tronco: s(t * 1.6) * 1.5, ombroE: 12 + s(t * 1.6) * 4, cotovE: -8, ombroD: -12 - s(t * 1.6) * 4, cotovD: 8, quadE: 5, joelE: 0, quadD: -5, joelD: 0, giro: 0, dy: s(t * 3.2) * 0.4 };
    case "sentado":
      return { tronco: -4 + s(t * 1.4) * 1.5, ombroE: -35, cotovE: -55 + s(t * 1.4) * 4, ombroD: -25, cotovD: -60, quadE: -90, joelE: 90, quadD: -84, joelD: 86 + s(t * 2) * 3, giro: 0, dy: 0 };
    case "caindo":
      return { tronco: 0, ombroE: 150 + s(t * 9) * 25, cotovE: 20 + s(t * 11) * 20, ombroD: -150 - s(t * 9 + 1) * 25, cotovD: -20 - s(t * 11 + 2) * 20, quadE: 25 + s(t * 8) * 20, joelE: -40, quadD: -25 - s(t * 8 + 1) * 20, joelD: 40, giro: 15 + s(t * 1.3) * 25, dy: 0 };
    case "susto": {
      const pulo = Math.max(0, s(t * PI * 1.5)) * 6;
      return { tronco: -3, ombroE: 140 + s(t * 14) * 8, cotovE: 25, ombroD: -140 - s(t * 14) * 8, cotovD: -25, quadE: 14, joelE: -6, quadD: -14, joelD: 6, giro: 0, dy: -pulo };
    }
  }
};

const rad = (g: number) => (g * Math.PI) / 180;
const ponta = (x: number, y: number, ang: number, l: number): [number, number] => [x + Math.sin(rad(ang)) * l * -1, y + Math.cos(rad(ang)) * l];

export const Personagem2D: React.FC<Personagem2DProps> = ({ pose, cor = "#B5FF3B", x = 500, y = 1400, altura = 520, espelhar = false, checar = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = poseNoTempo(pose, frame / fps);
  // esqueleto em unidades de 100 = altura de pé (quadril em 0,0)
  const L = { tronco: 30, braco: 15, antebraco: 14, coxa: 19, canela: 19, cabeca: 8.5 };
  const sentado = pose === "sentado";
  const baseY = sentado ? L.canela : L.coxa + L.canela; // quadril acima da base
  const pescoco = ponta(0, 0, 180 + a.tronco, L.tronco);
  const ombro = ponta(0, 0, 180 + a.tronco, L.tronco * 0.9);
  const cabeca = ponta(0, 0, 180 + a.tronco, L.tronco + L.cabeca + 1.5);
  const membro = (o: [number, number], a1: number, l1: number, a2: number, l2: number) => {
    const m = ponta(o[0], o[1], a1, l1);
    const f = ponta(m[0], m[1], a1 + a2, l2);
    return `M ${o[0]} ${o[1]} L ${m[0]} ${m[1]} L ${f[0]} ${f[1]}`;
  };
  const bracoE = membro(ombro, a.ombroE, L.braco, a.cotovE, L.antebraco);
  const bracoD = membro(ombro, a.ombroD, L.braco, a.cotovD, L.antebraco);
  const pernaE = membro([0, 0], a.quadE, L.coxa, a.joelE, L.canela);
  const pernaD = membro([0, 0], a.quadD, L.coxa, a.joelD, L.canela);
  const sombra = `color-mix(in srgb, ${cor} 72%, black)`;
  const C = PALETA.contorno;
  const grossura = { membro: 7, tronco: 13, contorno: 2.6 };
  const larg = altura * 0.9;
  const alt = altura * 1.15;
  if (checar) checarCaixa("Personagem2D", { x: x - larg / 2, y: y - alt, w: larg, h: alt });
  const traco = (d: string, w: number, c: string) => <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  return (
    <svg
      width={larg}
      height={alt}
      viewBox={`-45 ${-(L.tronco + L.cabeca * 2 + 12)} 90 ${100 * 1.15}`}
      style={{ position: "absolute", left: x - larg / 2, top: y - alt, overflow: "visible" }}
    >
      <g transform={`translate(0 ${100 * 1.15 - (L.tronco + L.cabeca * 2 + 12) - baseY + a.dy}) rotate(${a.giro}) scale(${espelhar ? -1 : 1} 1)`}>
        {/* membros de trás (mais escuros) */}
        {traco(bracoD, grossura.membro + grossura.contorno * 2, C)}
        {traco(bracoD, grossura.membro, sombra)}
        {traco(pernaD, grossura.membro + 1 + grossura.contorno * 2, C)}
        {traco(pernaD, grossura.membro + 1, sombra)}
        {/* tronco */}
        {traco(`M 0 0 L ${pescoco[0]} ${pescoco[1]}`, grossura.tronco + grossura.contorno * 2, C)}
        {traco(`M 0 0 L ${pescoco[0]} ${pescoco[1]}`, grossura.tronco, cor)}
        {/* membros da frente */}
        {traco(pernaE, grossura.membro + 1 + grossura.contorno * 2, C)}
        {traco(pernaE, grossura.membro + 1, cor)}
        {traco(bracoE, grossura.membro + grossura.contorno * 2, C)}
        {traco(bracoE, grossura.membro, cor)}
        <circle cx={cabeca[0]} cy={cabeca[1]} r={L.cabeca} fill={cor} stroke={C} strokeWidth={grossura.contorno} />
      </g>
    </svg>
  );
};
