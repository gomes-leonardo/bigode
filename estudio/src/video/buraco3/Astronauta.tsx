// O astronauta da ficha v3 (commit b212a5b) como recorte articulado — SÓ deste vídeo (não é mascote fixo do canal).
// Peças PNG do motor de tinta em public/astronauta/ + pivôs em src/kit/astronauta-sprites.json (seeds fixas).
// Articulações: ombro, cotovelo, quadril, joelho, cabeça e o corpo inteiro (gira em torno do meio do tronco).
// Unidades: origem no colarinho; capacete centrado em (0, −150) com raio 150; antena até −360; pés em 425.
import React from "react";
import { Img, staticFile } from "remotion";
import manifesto from "../../kit/astronauta-sprites.json";

export type ExprAstro = "neutro" | "medo" | "espanto" | "alegria" | "confusao" | "determinacao" | "alivio";
type Peca = { w: number; h: number; ox: number; oy: number };
const K = manifesto.K;
const PECAS = manifesto.pecas as Record<string, Peca>;
const VISTAS = manifesto.vistas as Record<"F" | "Q", { ombroE: number[]; ombroD: number[]; quadrilE: number[]; quadrilD: number[]; cabeca: number[] }>;
const EXPR = manifesto.expr as Record<ExprAstro, { incl: number }>;
export const ASTRO = { topo: -360, pes: 425, altura: 785, tronco: 130, cotovelo: 90, mao: 120, joelho: 50 };

export type AstronautaProps = {
  /** posição do MEIO DO TRONCO na tela (px) e px por unidade (altura total = 785 × escala) */
  x: number;
  y: number;
  escala: number;
  vista?: "F" | "Q";
  expr?: ExprAstro;
  bE?: [number, number];
  bD?: [number, number];
  pE?: [number, number];
  pD?: [number, number];
  /** rotação do corpo todo em torno do meio do tronco (graus) e inclinação extra da cabeça */
  corpo?: number;
  cab?: number;
  /** com o capacete na cabeça (padrão) ou na mão */
  capacete?: boolean;
  capaceteNaMao?: "E" | "D" | null;
  /** esconde o que estiver abaixo desta linha da tela (px) */
  corteY?: number;
};

const Sprite: React.FC<{ nome: string }> = ({ nome }) => {
  const p = PECAS[nome];
  if (!p) throw new Error(`[buraco3/Astronauta] sprite "${nome}" não existe (rode scripts/nanquim/gera_ficha_v3.py sprites)`);
  return <Img src={staticFile(`astronauta/${nome}.png`)} style={{ position: "absolute", left: -p.ox / K, top: -p.oy / K, width: p.w / K, height: p.h / K, maxWidth: "none" }} />;
};
const No: React.FC<{ x?: number; y?: number; rot?: number; children?: React.ReactNode }> = ({ x = 0, y = 0, rot = 0, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) rotate(${rot}deg)` }}>{children}</div>
);
const Capacete: React.FC = () => (
  <>
    <Sprite nome="capacete_fundo" />
    <Sprite nome="capacete_vidro" />
  </>
);

export const Astronauta: React.FC<AstronautaProps> = ({ x, y, escala, vista = "F", expr = "neutro", bE = [9, 8], bD = [-9, -8], pE = [4, 0], pD = [-4, 0], corpo = 0, cab = 0, capacete = true, capaceteNaMao = null, corteY }) => {
  const V = VISTAS[vista];
  const braco = (lado: "E" | "D", ang: [number, number]) => {
    const o = lado === "E" ? V.ombroE : V.ombroD;
    return (
      <No x={o[0]} y={o[1]} rot={ang[0]}>
        <Sprite nome={`bracoSup${lado}`} />
        <No y={ASTRO.cotovelo} rot={ang[1]}>
          {capaceteNaMao === lado ? (
            <No y={ASTRO.mao} rot={-ang[0] - ang[1] - corpo + 8}>
              <No y={262}>
                <Capacete />
              </No>
            </No>
          ) : null}
          <Sprite nome={`ante${lado}`} />
        </No>
      </No>
    );
  };
  const perna = (lado: "E" | "D", ang: [number, number]) => {
    const q = lado === "E" ? V.quadrilE : V.quadrilD;
    return (
      <No x={q[0]} y={q[1]} rot={ang[0]}>
        <Sprite nome={`coxa${lado}`} />
        <No y={ASTRO.joelho} rot={ang[1]}>
          <Sprite nome={lado === "E" ? `${vista}_canelaE` : "canelaD"} />
        </No>
      </No>
    );
  };
  const cabeca = (
    <>
      {capacete ? <Sprite nome="capacete_fundo" /> : <Sprite nome="pescoco" />}
      <No x={V.cabeca[0]} y={V.cabeca[1]} rot={EXPR[expr].incl + cab}>
        <Sprite nome={`${vista}_cab_${expr}`} />
      </No>
      {capacete ? <Sprite nome="capacete_vidro" /> : null}
      <Sprite nome={`${vista}_aro`} />
    </>
  );
  const pecas =
    vista === "F" ? (
      <>
        <Sprite nome="F_mochila" />
        {perna("E", pE)}
        {perna("D", pD)}
        <Sprite nome="F_tronco" />
        {braco("D", bD)}
        {braco("E", bE)}
        {cabeca}
      </>
    ) : (
      <>
        {braco("D", bD)}
        <Sprite nome="Q_mochila" />
        {perna("D", pD)}
        {perna("E", pE)}
        <Sprite nome="Q_tronco" />
        {braco("E", bE)}
        {cabeca}
      </>
    );
  const raiz = (
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${escala}) rotate(${corpo}deg) translate(0px, ${-ASTRO.tronco}px)` }}>{pecas}</div>
  );
  if (corteY === undefined) return raiz;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: Math.max(0, corteY), overflow: "hidden" }}>{raiz}</div>;
};

/** capacete solto (largado na borda): (x, y) = centro da base do capacete */
export const CapaceteSolto: React.FC<{ x: number; y: number; escala: number; rot?: number }> = ({ x, y, escala, rot = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${escala})` }}>
    <Capacete />
  </div>
);
