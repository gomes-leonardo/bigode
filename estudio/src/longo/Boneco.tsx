// Boneco de recorte do vídeo longo: o protagonista (PRT, topete) e os figurantes no mesmo traço.
// Peças PNG + pivôs de scripts/nanquim/protagonista.py (public/qi/prt + qi/prt-sprites.json).
import React from "react";
import { Img, staticFile } from "remotion";
import M from "./qi/prt-sprites.json";
import { NumeroMotivo } from "./Longo";

export type Expr = "neutro" | "sorriso" | "riso" | "espanto" | "cansaco" | "tristeza" | "foco" | "forcado" | "fala" | "carinho";
type Par = [number, number];
type Mao = "caneta" | "papel";
const pecas = M.pecas as Record<string, { w: number; h: number; ox: number; oy: number }>;
export const PRT = { cabeca: M.cabeca as Par, ombro: M.ombro as Par, quadril: M.quadril as Par, cotovelo: M.cotovelo, mao: M.mao, joelho: M.joelho, pe: M.pe, altura: M.quadril[1] + M.joelho + M.pe };

export const Peca: React.FC<{ n: string; x?: number; y?: number; rot?: number; sx?: number; sy?: number; children?: React.ReactNode }> = ({ n, x = 0, y = 0, rot = 0, sx = 1, sy = 1, children }) => {
  const p = pecas[n];
  if (!p) throw new Error(`peça ${n} não existe`);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg) scale(${sx}, ${sy})` }}>
      <Img src={staticFile(`qi/prt/${n}.png`)} style={{ position: "absolute", left: -p.ox, top: -p.oy, width: p.w, height: p.h, maxWidth: "none" }} />
      {children}
    </div>
  );
};

export type BonecoProps = {
  /** em pé: (x, y) = chão entre os pés · sentado/busto: (x, y) = quadril (assento) */
  x: number; y: number; esc?: number;
  expr?: Expr;
  /** 0 = protagonista; 1..5 = figurantes */
  cab?: 0 | 1 | 2 | 3 | 4 | 5;
  roupa?: "P" | "S" | "T" | "O" | "V";
  /** braço [ombro, cotovelo] em graus; positivo abre para fora/para cima */
  bE?: Par; bD?: Par;
  pE?: Par; pD?: Par;
  sentado?: boolean; busto?: boolean;
  corpo?: number; cabRot?: number; cabDy?: number;
  maoE?: Mao; maoD?: Mao;
  frenteE?: boolean; frenteD?: boolean;
  espelho?: boolean;
  /** mostra o número-motivo acima e à direita da cabeça (tamanho em px de tela) */
  numero?: number | boolean; valor?: number | string; corNumero?: string;
  /** 0..1: escurece até virar silhueta de tinta chapada */
  silhueta?: number; op?: number;
};
export const Boneco: React.FC<BonecoProps> = ({ x, y, esc = 1, expr = "neutro", cab = 0, roupa, bE = [6, 4], bD = [6, 4], pE, pD, sentado, busto, corpo = 0, cabRot = 0, cabDy = 0, maoE, maoD, frenteE, frenteD, espelho, numero, valor, corNumero, silhueta = 0, op = 1 }) => {
  const r = roupa ?? (cab === 0 ? "P" : (["S", "T", "O", "S", "T"] as const)[cab - 1]);
  const p2 = (cab === 2 || cab === 4) && r !== "P" ? "2" : "";
  const exprFig = expr === "riso" || expr === "espanto" || expr === "sorriso" ? expr : "neutro";
  const cabeca = cab === 0 ? `cab_${expr}` : `fig${cab}_${exprFig}`;
  const [ox, oy] = PRT.ombro, [qx, qy] = PRT.quadril;
  const yPescoco = sentado || busto ? -qy : -PRT.altura;
  const braco = (l: -1 | 1, a: Par, m?: Mao) => (
    <Peca n={`bracoSup_${r}${p2}`} x={l * ox} y={oy} rot={-l * a[0]} sx={-l}>
      <Peca n={m ? `ante_${m}` : `ante${p2}`} y={PRT.cotovelo} rot={a[1]} />
    </Peca>
  );
  const perna = (l: -1 | 1, a: Par) => (
    <Peca n="coxa" x={l * qx} y={qy} rot={-l * a[0]} sx={-l} sy={sentado ? 0.42 : 1}>
      <div style={{ position: "absolute", left: 0, top: PRT.joelho, width: 0, height: 0, transform: sentado ? "scale(1, 2.381)" : undefined }}><Peca n="canela" rot={a[1]} /></div>
    </Peca>
  );
  const tamNum = typeof numero === "number" ? numero : 120;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: op, transform: `scale(${(espelho ? -1 : 1) * esc}, ${esc}) rotate(${corpo}deg)` }}>
      <div style={{ position: "absolute", left: 0, top: yPescoco, width: 0, height: 0 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, filter: silhueta > 0 ? `brightness(${1 - silhueta}) contrast(${1 + silhueta})` : undefined }}>
        {busto ? null : <>{perna(-1, pE ?? (sentado ? [30, -30] : [0, 0]))}{perna(1, pD ?? (sentado ? [30, -30] : [0, 0]))}</>}
        {busto ? null : <Peca n="quadril" />}
        {frenteE ? null : braco(-1, bE, maoE)}
        {frenteD ? null : braco(1, bD, maoD)}
        <Peca n={`pescoco${p2}`} />
        <Peca n={`tronco_${r}`} />
        {frenteE ? braco(-1, bE, maoE) : null}
        {frenteD ? braco(1, bD, maoD) : null}
        <Peca n={cabeca} x={PRT.cabeca[0]} y={PRT.cabeca[1] + cabDy} rot={cabRot} />
        </div>
        {numero ? (
          <div style={{ position: "absolute", left: 70, top: PRT.cabeca[1] - 120, width: 0, height: 0, transform: `scale(${(espelho ? -1 : 1) / esc}, ${1 / esc})` }}>
            <NumeroMotivo x={0} y={0} tam={tamNum} valor={valor} cor={corNumero} />
          </div>
        ) : null}
      </div>
    </div>
  );
};
