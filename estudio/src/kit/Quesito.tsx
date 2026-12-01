// SEU QUESITO — protagonista fixo do canal, como recorte articulado de sprites PNG gerados pelo motor de tinta
// (scripts/nanquim/sprites.py → public/quesito/*.png + quesito-sprites.json). Seeds fixas: o traço não treme.
// Articulações: ombro, cotovelo, quadril, pescoço, gorro, pompom e as duas asas do bigode. Pisca sozinho a cada ~3 s.
// Unidades do personagem: origem no PESCOÇO; pés em y=424; topo do gorro em y≈−500 (altura total ≈ 924).
import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import manifesto from "./quesito-sprites.json";

export type ExprQuesito = "neutro" | "curioso" | "espantado" | "apavorado" | "triunfante" | "desconfiado";
export type VistaQuesito = "F" | "Q"; // frente | três quartos (olhando para a direita)
type Peca = { w: number; h: number; ox: number; oy: number };
const K = manifesto.K;
const PECAS = manifesto.pecas as Record<string, Peca>;
const VISTAS = manifesto.vistas as Record<VistaQuesito, { ombroE: number[]; ombroD: number[]; quadrilE: number[]; quadrilD: number[]; cabeca: number[]; bigE: number[]; bigD: number[] }>;
const EXPR = manifesto.expr as Record<ExprQuesito, { incl: number; gorro: number; big: number }>;
export const QUESITO = { altura: 924, topoGorro: -500, pes: 424, cotovelo: 118, mao: 138 };

export type QuesitoProps = {
  /** posição do pescoço na tela (px) e px por unidade do personagem (altura total = 924 × escala) */
  x: number;
  y: number;
  escala: number;
  vista?: VistaQuesito;
  expr?: ExprQuesito;
  /** braço esquerdo (o de perto na vista Q) e direito: [ombro, cotovelo] em graus; 0 = pendurado */
  bE?: [number, number];
  bD?: [number, number];
  /** rotação de cada perna no quadril (graus) */
  pernas?: [number, number];
  /** rotação do corpo todo em torno do pescoço (graus) */
  corpo?: number;
  /** rotação extra da cabeça (soma com a inclinação da expressão) e deslocamento (unidades) */
  cabeca?: number;
  cabecaDx?: number;
  cabecaDy?: number;
  /** gorro: deslocamento (unidades) e rotação extras; `visivel: false` esconde (ex.: voou) */
  gorro?: { dx?: number; dy?: number; rot?: number; visivel?: boolean };
  pompom?: number;
  /** rotação extra das asas do bigode (negativo = para cima) */
  bigode?: number;
  /** força os olhos fechados/abertos; sem valor = pisca sozinho a cada ~3 s */
  piscar?: boolean;
  /** pá presa à mão: rot = inclinação da pá na tela (0 = em pé) */
  pa?: { mao: "E" | "D"; rot?: number } | null;
  /** esconde tudo que estiver abaixo desta linha da tela (px): boiando, saindo de um buraco */
  corteY?: number;
  /** desenha só o gorro (com as mesmas articulações) */
  soGorro?: boolean;
  opacidade?: number;
  /** elementos extras em unidades do personagem, por cima (ex.: gotas) */
  children?: React.ReactNode;
};

const Sprite: React.FC<{ nome: string }> = ({ nome }) => {
  const p = PECAS[nome];
  if (!p) throw new Error(`[kit/Quesito] sprite "${nome}" não existe (rode scripts/nanquim/sprites.py)`);
  return <Img src={staticFile(`quesito/${nome}.png`)} style={{ position: "absolute", left: -p.ox / K, top: -p.oy / K, width: p.w / K, height: p.h / K, maxWidth: "none" }} />;
};
/** nó do recorte: transladado para (x, y) e girado em torno desse ponto */
const No: React.FC<{ x?: number; y?: number; rot?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x = 0, y = 0, rot = 0, children, style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) rotate(${rot}deg)`, ...style }}>{children}</div>
);

export const Quesito: React.FC<QuesitoProps> = ({ x, y, escala, vista = "Q", expr = "neutro", bE = [7, 6], bD = [-7, -6], pernas = [0, 0], corpo = 0, cabeca = 0, cabecaDx = 0, cabecaDy = 0, gorro = {}, pompom = 0, bigode = 0, piscar, pa = null, corteY, soGorro = false, opacidade = 1, children }) => {
  const frame = useCurrentFrame();
  const V = VISTAS[vista], E = EXPR[expr];
  const pisca = piscar ?? (frame + 37) % 94 < 3;
  const braco = (lado: "E" | "D", ang: [number, number]) => {
    const o = lado === "E" ? V.ombroE : V.ombroD;
    return (
      <No x={o[0]} y={o[1]} rot={ang[0]}>
        <Sprite nome={`bracoSup${lado}`} />
        <No y={QUESITO.cotovelo} rot={ang[1]}>
          {pa && pa.mao === lado ? (
            <No y={QUESITO.mao} rot={(pa.rot ?? 0) - ang[0] - ang[1] - corpo}>
              <Sprite nome="pa" />
            </No>
          ) : null}
          <Sprite nome={`ante${lado}`} />
        </No>
      </No>
    );
  };
  const gorroEl = gorro.visivel === false ? null : (
    <No x={gorro.dx ?? 0} y={(gorro.dy ?? 0) + E.gorro}>
      <No y={-95} rot={gorro.rot ?? 0}>
        <No y={95}>
          <Sprite nome="gorro" />
          <No x={120} y={-222} rot={pompom}>
            <Sprite nome="pompom" />
          </No>
        </No>
      </No>
    </No>
  );
  const cabecaEl = (
    <No rot={E.incl + cabeca}>
      <No x={V.cabeca[0] + cabecaDx} y={V.cabeca[1] + cabecaDy}>
        {soGorro ? null : (
          <>
            <Sprite nome={`${vista}_cab_${expr}${pisca ? "_pisca" : ""}`} />
            <No x={V.bigD[0]} y={V.bigD[1]} rot={E.big + bigode}>
              <Sprite nome={`${vista}_bigD`} />
            </No>
            <No x={V.bigE[0]} y={V.bigE[1]} rot={-(E.big + bigode)}>
              <Sprite nome="bigE" />
            </No>
          </>
        )}
        {gorroEl}
      </No>
    </No>
  );
  const corpoEl = soGorro ? (
    cabecaEl
  ) : (
    <>
      {vista === "Q" ? braco("D", bD) : null}
      <No x={V.quadrilE[0]} y={V.quadrilE[1]} rot={pernas[0]}>
        <Sprite nome={`${vista}_pernaE`} />
      </No>
      <No x={V.quadrilD[0]} y={V.quadrilD[1]} rot={pernas[1]}>
        <Sprite nome={`${vista}_pernaD`} />
      </No>
      <Sprite nome={`${vista}_tronco`} />
      {vista === "F" ? braco("D", bD) : null}
      {braco("E", bE)}
      {cabecaEl}
      {children}
    </>
  );
  const raiz = (
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) rotate(${corpo}deg) scale(${escala})`, opacity: opacidade }}>{corpoEl}</div>
  );
  if (corteY === undefined) return raiz;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: Math.max(0, corteY), overflow: "hidden" }}>{raiz}</div>;
};

/** peça solta (pá largada, gota): o ponto `origem` (unidades da peça) fica em (x, y) da tela e a peça gira em volta dele */
export const PecaSolta: React.FC<{ nome: string; x: number; y: number; escala: number; rot?: number; origem?: [number, number]; opacidade?: number }> = ({ nome, x, y, escala, rot = 0, origem = [0, 0], opacidade = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${escala}) translate(${-origem[0]}px, ${-origem[1]}px)`, opacity: opacidade }}>
    <Sprite nome={nome} />
  </div>
);

/** posição da mão (unidades do personagem) para um braço com os ângulos dados */
export const maoDoQuesito = (vista: VistaQuesito, lado: "E" | "D", ang: [number, number]): [number, number] => {
  const o = lado === "E" ? VISTAS[vista].ombroE : VISTAS[vista].ombroD;
  const r = (l: number, a: number) => [-l * Math.sin((a * Math.PI) / 180), l * Math.cos((a * Math.PI) / 180)];
  const p1 = r(QUESITO.cotovelo, ang[0]), p2 = r(QUESITO.mao, ang[0] + ang[1]);
  return [o[0] + p1[0] + p2[0], o[1] + p1[1] + p2[1]];
};
