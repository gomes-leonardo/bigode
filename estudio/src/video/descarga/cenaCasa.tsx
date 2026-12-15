// O banheiro de casa com o Palito (S01, S11, S12 e, sem o Palito, S05, S06, S09, S10): cena 3D (BanheiroCasa + Privada +
// feixe + gotinhas de trás), o Palito recortado (SVG) com a cabeça presa a um ponto 3D, a escova e a espuma 3D numa camada
// ortográfica (px) por cima, e as gotinhas da FRENTE (as que passam diante do rosto) numa camada 3D transparente.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB } from "../../kit/banho/base";
import { CB, Escova, Espuma, Gotas, Halo3D, Privada, c01, type GotaOut, type PrivadaP } from "../../kit/banheiro/base";
import { BanheiroCasa, Feixe, type CasaP } from "../../kit/banheiro/cenarios";
import { Overlay3D, px } from "../../kit/pele/espinha";
import { EXPR, POSE, PalitoG, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { Svg } from "./comum";

export const PI = Math.PI;
/** onde ficam as coisas no banheiro de casa (m) */
export const PRIV_P: Vec3 = [-0.06, 0, -0.5];
/** a privada gira um pouco para a direita (o vaso aponta para o Palito; a tampa aberta aparece de lado) */
export const PRIV_ROT = 0.5;
/** a cabeça do Palito quando ele escova na frente da privada (S01, S12) */
export const CAB_ESC: Vec3 = [0.22, 1.0, 0.05];
export const DW = 0.5;
export const N0 = EXPR.neutro;
/** olhos ARREGALADOS olhando para baixo (para a privada), sobrancelhas de susto, boca em O em volta da escova */
export const ARREG: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.2, pup: 0.5, oxE: -0.55, oyE: 0.85, oxD: -0.55, oyD: 0.85, sobE: 16, sobD: 16, syE: -0.07, syD: -0.07, bw: 0.13, ba: 0.5, bs: 0, tuf: 0.7 };
/** escovando distraído (S12 começo) */
export const DISTRAIDO: ExprPalito = { ...N0, palE: 0.3, palD: 0.3, pup: 0.95, oxE: 0.2, oyE: -0.1, oxD: 0.2, oyD: -0.1, sobE: 3, sobD: 3, bw: 0.13, ba: 0.45, bs: 0.1 };
export const HESITA: ExprPalito = { ...N0, palE: 0.1, palD: 0.1, pup: 0.9, oxE: -0.7, oyE: 0.45, oxD: -0.7, oyD: 0.45, sobE: -14, syE: -0.05, sobD: 6, bw: 0.13, ba: 0.45, bs: -0.1, bt: 5 };
export const SATISFEITO: ExprPalito = { ...N0, palE: 0.05, palD: 0.05, pup: 1, bri: 0.8, sobE: 4, sobD: 4, syE: -0.04, syD: -0.04, bw: 0.28, ba: 0.35, bs: 0.9 };
export const ATENTO: ExprPalito = { ...N0, palE: 0.06, palD: 0.06, pup: 1, bri: 0.5, oxE: 0.5, oxD: 0.5, sobE: -4, sobD: -4, syE: -0.03, syD: -0.03, bw: 0.18, ba: 0.05, bs: 0.35 };

export const cabecaTela = (cam: Cam, cab: Vec3) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: DW * q.ppu, prof: q.prof }; };
export type EstEscova = { /** 0–1 */ s: number; /** vaivém (fração de D) */ vai: number; /** espuma 0–1 */ espuma: number; fase: number };
export type EstCasa = {
  cam: Cam; t: number; fase: number;
  privada?: PrivadaP; casa?: CasaP; feixe?: number; feixeOp?: number;
  /** gotinhas: n e cálculo (mundo, m). As que passam na frente do plano z = zFrente vão para a camada da frente */
  gotas?: { n: number; calc: (i: number, o: GotaOut) => void; k: string }[]; zFrente?: number;
  /** o Palito: cabeça no mundo, expressão, pose, alvos das mãos (em D), escova, escala extra, deslocamento (px) */
  pal?: { cab: Vec3; expr: ExprPalito; pose?: PosePalito; alvoE?: [number, number]; alvoD?: [number, number]; esc?: EstEscova; dx?: number; dy?: number; escala?: number; pisca?: number; corpo?: boolean; op?: number };
  /** brilhos (halos) em pontos do mundo: as gotinhas cintilando perto do rosto */
  halos?: { p: Vec3; r: number; a: number }[];
  extra?: React.ReactNode; extraFrente?: React.ReactNode;
};
const corte = (calc: (i: number, o: GotaOut) => void, z: number, frente: boolean) => (i: number, o: GotaOut) => { calc(i, o); if ((o.p[2] > z) !== frente) o.s = 0; };
/** a escova na boca (px): cabeça da escova no canto da boca, cabo descendo para a mão direita (do espectador) */
export const escovaPx = (x: number, y: number, D: number, e: EstEscova) => {
  const vai = e.vai * D, bx = x + 0.1 * D + vai, by = y + 0.235 * D, mao: [number, number] = [0.5 + e.vai, 0.66];
  return { boca: [bx, by] as [number, number], mao, ponta: [x + mao[0] * D, y + mao[1] * D] as [number, number] };
};
export const CenaCasa: React.FC<{ e: EstCasa }> = ({ e }) => {
  const zF = e.zFrente ?? (e.pal ? e.pal.cab[2] + 0.02 : 99);
  const h = e.pal ? cabecaTela(e.cam, e.pal.cab) : null;
  const D = h ? h.D * (e.pal!.escala ?? 1) : 0, x = h ? h.x + (e.pal!.dx ?? 0) : 0, y = h ? h.y + (e.pal!.dy ?? 0) : 0;
  const pe = e.pal ? projetar(e.cam, [e.pal.cab[0], 0, e.pal.cab[2]]) : null;
  const esc = e.pal?.esc && e.pal.esc.s > 0.002 ? escovaPx(x, y, D, e.pal.esc) : null;
  const alvoD = esc ? esc.mao : e.pal?.alvoD;
  const temFrente = (e.gotas ?? []).length > 0 && zF < 98;
  return (<AbsoluteFill>
    <CenaB cam={e.cam} alvo={[0.2, 0.7, -0.5]} area={2.0} fundo={CB.noite} chave={0.78} amb={0.85} rim={1.0} corChave="#E4ECFF" corRim="#FFC890" hemi={["#DCE6FF", "#1A2238"]} corAmb="#C8D4F0">
      <BanheiroCasa {...(e.casa ?? {})} />
      <Privada p={PRIV_P} rotY={PRIV_ROT} {...(e.privada ?? {})} />
      <Feixe k={e.feixe ?? 0} op={e.feixeOp ?? 0.18} />
      {(e.gotas ?? []).map((g) => <Gotas key={g.k} n={g.n} calc={temFrente ? corte(g.calc, zF, false) : g.calc} k={`${g.k}T`} />)}
      {e.extra}
    </CenaB>
    {/* recorte quente na borda esquerda e vinheta fria */}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(255,170,90,0.10) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 74%, rgba(20,30,70,0.22) 100%)" }} />
    {e.pal && h && h.prof > 0.05 ? <Svg>
      <g opacity={e.pal.op ?? 1}>
        {e.pal.corpo !== false && pe && pe.prof > 0 ? <ellipse cx={pe.x} cy={pe.y} rx={0.62 * D} ry={0.09 * D} fill="#000000" opacity={0.3} /> : null}
        <PalitoG x={x} y={y} D={D} ancora="cabeca" expr={e.pal.expr} pose={e.pal.pose ?? POSE.emPe} t={e.t} piscaAuto pisca={e.pal.pisca ?? 0} alvoE={e.pal.alvoE} alvoD={alvoD} corpo={e.pal.corpo !== false} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} />
        {/* recorte frio: arco azul na borda direita da cabeça e quente na esquerda */}
        <path d={`M ${x + 0.5 * D * Math.cos(-1.1)} ${y + 0.5 * D * Math.sin(-1.1)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(0.75)} ${y + 0.5 * D * Math.sin(0.75)}`} fill="none" stroke="#A9CCFF" strokeWidth={Math.max(3, 0.012 * D)} strokeLinecap="round" opacity={0.5} />
        <path d={`M ${x + 0.5 * D * Math.cos(2.3)} ${y + 0.5 * D * Math.sin(2.3)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(3.9)} ${y + 0.5 * D * Math.sin(3.9)}`} fill="none" stroke="#FFC890" strokeWidth={Math.max(3, 0.01 * D)} strokeLinecap="round" opacity={0.45} />
      </g>
    </Svg> : null}
    {esc ? <Overlay3D>
      <Escova p={px(esc.boca[0], esc.boca[1], 30)} dir={[esc.ponta[0] - esc.boca[0], -(esc.ponta[1] - esc.boca[1]), 0]} L={Math.hypot(esc.ponta[0] - esc.boca[0], esc.ponta[1] - esc.boca[1]) / (0.95 * D * 0.5)} s={D * 0.5 * e.pal!.esc!.s} k="boca" />
      <Espuma c={px(x + 0.06 * D, y + 0.235 * D, 60)} R={0.1 * D} k={e.pal!.esc!.espuma} fase={e.pal!.esc!.fase} n={22} />
    </Overlay3D> : null}
    {temFrente || (e.halos ?? []).length || e.extraFrente ? <CenaB cam={e.cam} transparente fundo={null}>
      {temFrente ? (e.gotas ?? []).map((g) => <Gotas key={g.k} n={g.n} calc={corte(g.calc, zF, true)} k={`${g.k}F`} />) : null}
      {(e.halos ?? []).map((q, i) => <Halo3D key={i} p={q.p} r={q.r} cor={CB.gota} a={q.a} k={`hG${i}`} />)}
      {e.extraFrente}
    </CenaB> : null}
  </AbsoluteFill>);
};
export { c01 };
