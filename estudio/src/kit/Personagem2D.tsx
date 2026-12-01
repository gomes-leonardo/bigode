// OPCIONAL — só quando a cena precisa de pessoa. Boneco 2D em SVG (silhueta limpa, contorno, rosto mínimo:
// olhos e boca por `expressao`), cor reservada por prop, membros animados por frame. `close` = cabeça + tronco. Vai como camada 2D por cima do 3D (camada2D da CenaEspaco).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "./lib/estilo";
import { checarCaixa } from "./lib/seguro";

export type Pose = "sentado" | "caindo" | "em-pe" | "susto";
export type Expressao = "neutro" | "susto" | "riso" | "medo";
export type Personagem2DProps = {
  pose: Pose;
  cor?: string;
  /** pé/base do boneco em px (centro x, base y) */
  x?: number;
  y?: number;
  /** altura total em px (em pé); com `close`, altura do recorte (padrão 820; erro se cabeça+tronco < 35% do quadro) */
  altura?: number;
  /** olhos e boca simples */
  expressao?: Expressao;
  /** enquadra só cabeça e tronco (base do recorte em y) */
  close?: boolean;
  /** close: largura do recorte em unidades (padrão 60; 52 cabe centrado em x 540 com altura 820) */
  larguraClose?: number;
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

// rosto em unidades da cabeça (raio 8,5), centro (0,0); traço preto grosso para ler a 360 px
const Rosto: React.FC<{ expressao: Expressao; t: number }> = ({ expressao, t }) => {
  const C = PALETA.contorno, B = PALETA.branco;
  const lw = 1.3;
  const olhoGrande = (cx: number, dx: number, dy: number, r: number, rp: number) => (
    <>
      <circle cx={cx} cy={-1.2} r={r} fill={B} stroke={C} strokeWidth={lw * 0.8} />
      <circle cx={cx + dx} cy={-1.2 + dy} r={rp} fill={C} />
    </>
  );
  switch (expressao) {
    case "neutro":
      return (
        <>
          <circle cx={-3} cy={-1.5} r={1.25} fill={C} />
          <circle cx={3} cy={-1.5} r={1.25} fill={C} />
          <path d="M -2.4 3.6 L 2.4 3.6" stroke={C} strokeWidth={lw} strokeLinecap="round" />
        </>
      );
    case "susto":
      return (
        <>
          {olhoGrande(-3.1, 0, 0, 2.3, 1)}
          {olhoGrande(3.1, 0, 0, 2.3, 1)}
          <path d="M -5.2 -5.6 Q -3.1 -7.4 -1.2 -5.9 M 1.2 -5.9 Q 3.1 -7.4 5.2 -5.6" stroke={C} strokeWidth={lw} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={4.3} rx={1.8} ry={2.3 + Math.sin(t * 12) * 0.2} fill={C} />
        </>
      );
    case "riso":
      return (
        <>
          <path d="M -4.6 -1 Q -3 -3.4 -1.4 -1 M 1.4 -1 Q 3 -3.4 4.6 -1" stroke={C} strokeWidth={lw} fill="none" strokeLinecap="round" />
          <path d={`M -4 2.2 Q 0 ${7.4 + Math.sin(t * 10) * 0.4} 4 2.2 Z`} fill={C} stroke={C} strokeWidth={lw * 0.6} strokeLinejoin="round" />
        </>
      );
    case "medo": {
      const olhar = Math.sin(t * 5) > 0 ? 0.7 : -0.7; // olhos correndo de um lado pro outro
      return (
        <>
          {olhoGrande(-3.1, olhar, 0.3, 2.1, 0.85)}
          {olhoGrande(3.1, olhar, 0.3, 2.1, 0.85)}
          <path d="M -5.4 -4.6 L -1.4 -6 M 1.4 -6 L 5.4 -4.6" stroke={C} strokeWidth={lw} strokeLinecap="round" />
          <path d="M -3.2 4.4 Q -2.1 3.3 -1.05 4.4 T 1.05 4.4 T 3.2 4.4" stroke={C} strokeWidth={lw} fill="none" strokeLinecap="round" />
        </>
      );
    }
  }
};

export const Personagem2D: React.FC<Personagem2DProps> = ({ pose, cor = "#B5FF3B", x = 500, y, altura, espelhar = false, checar = true, expressao = "neutro", close = false, larguraClose = 60 }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  y = y ?? (close ? 1500 : 1400);
  altura = altura ?? (close ? 820 : 520);
  const a = poseNoTempo(pose, frame / fps);
  // esqueleto em unidades de 100 = altura de pé (quadril em 0,0)
  const L = { tronco: 30, braco: 15, antebraco: 14, coxa: 19, canela: 19, cabeca: 8.5 };
  // close: recorte de 60×56 unidades (quadril na base); cabeça+tronco tem que ocupar ≥ 35% da altura do quadro
  const CLOSE_W = larguraClose, CLOSE_H = 56;
  const cabecaTronco = L.tronco + 1.5 + L.cabeca * 2;
  if (close && (cabecaTronco * altura) / CLOSE_H < height * 0.35) {
    throw new Error(`[kit/Personagem2D] close: cabeça+tronco com ${Math.round((cabecaTronco * altura) / CLOSE_H)}px < 35% do quadro (${Math.ceil(height * 0.35)}px); aumente altura`);
  }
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
  // recorte normal: corpo inteiro (90×115 unidades); close: cabeça+tronco (CLOSE_W×CLOSE_H, mãos levantadas podem cortar)
  const larg = close ? (altura * CLOSE_W) / CLOSE_H : altura * 0.9;
  const alt = altura * (close ? 1 : 1.15);
  if (checar) checarCaixa("Personagem2D", { x: x - larg / 2, y: y - alt, w: larg, h: alt });
  const traco = (d: string, w: number, c: string) => <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  return (
    <svg
      width={larg}
      height={alt}
      viewBox={close ? `${-CLOSE_W / 2} ${2 - CLOSE_H} ${CLOSE_W} ${CLOSE_H}` : `-45 ${-(L.tronco + L.cabeca * 2 + 12)} 90 ${100 * 1.15}`}
      style={{ position: "absolute", left: x - larg / 2, top: y - alt, overflow: close ? "hidden" : "visible" }}
    >
      <g transform={`translate(0 ${close ? a.dy * 0.5 : 100 * 1.15 - (L.tronco + L.cabeca * 2 + 12) - baseY + a.dy}) rotate(${a.giro}) scale(${espelhar ? -1 : 1} 1)`}>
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
        <g transform={`translate(${cabeca[0]} ${cabeca[1]}) rotate(${a.tronco})`}>
          <Rosto expressao={expressao} t={frame / fps} />
        </g>
      </g>
    </svg>
  );
};
