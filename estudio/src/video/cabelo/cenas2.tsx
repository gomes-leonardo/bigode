// Cenas L06–L20 do Short "cabelo" + as capas. A fresta dedo × fio (ou o próprio fio / o nó) fica no centro exato da tela.
// Nenhum rosto. Rosa-quente só nas escamas levantadas, no dano e no nó.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { c01, hash, mix, mola, pulso, useT } from "../papel/base";
import { G, Inst, casca, mat, type Pov } from "../mosca/base";
import { proj } from "../cachorro/geo";
import { Brilho, C_FIO, C_ROSA, CenaF, EXP, Estilhaco, NA, PeleMacro, ROSA, SEPIA, TINTA_F, Tubo, hE, mFioTex, mixCor, ondeE, rgb, sm, type EstadoE } from "./fio";
import { Cachos, Calendario, CelulaViva, Couro, Frizz, MaoSilhueta, Mecha, N_NO, N_RAB, Pente, PontaQuebrada, SecaoFio, cacho, fioComNo, noEm, type Situacao } from "./atores";
import { C, CAM_A, Etq, FioMacro, Mao0, O, P01, P02, P03, P04, P05, P21, SAI, SOL_RAS, idx, soco, u01 } from "./cenas";
import { M, P, PL, SUB, cresceEm, diaEm, numeroAno, type IdPlano } from "./tempo";

// ================= o estado das escamas ao longo do vídeo =================
const jPerto = (k: number, fi: number) => { let b = 0, d = 9; for (let j = 0; j < NA; j++) { const e = Math.abs(Math.atan2(Math.sin(ondeE(k, j).fi - fi), Math.cos(ondeE(k, j).fi - fi))); if (e < d) { d = e; b = j; } } return b; };
const HER7 = [-1, 1, 3].map((k) => ({ k, j: jPerto(k, 1.95) })); // as três primeiras (L07): embaixo, na frente, onde a pele esfrega
const HER11 = [-2, 0, 2].map((k) => ({ k, j: jPerto(k, 0.85) })); // "uma por uma" (L11): em cima, na frente
const danoEm = (t: number) => (t < PL(11) ? 0 : 0.004 + 0.13 * u01(t, PL(11), PL(12)) ** 1.4);
const estadoEm = (t: number) => (k: number, j: number): EstadoE | null => {
  const a = HER7.findIndex((e) => e.k === k && e.j === j);
  if (a >= 0) { const m = mola(t, M.flips[a], 0.45); return m <= 0 ? null : { lev: m * (1 + 0.3 * pulso(t, M.nada, 0.4)), rosa: c01((t - M.flips[a]) / 0.12) }; }
  const b = HER11.findIndex((e) => e.k === k && e.j === j);
  if (b >= 0) { const m = mola(t, M.umas[b], 0.4); return m <= 0 ? null : { lev: m, rosa: c01((t - M.umas[b]) / 0.1) }; }
  const d = danoEm(t); if (d <= 0) return null; const e = c01((d - hE(k, j)) / 0.02); return e <= 0 ? null : { lev: SAI(e), rosa: e };
};
/** o dedo rodando: a pele desliza contra a borda livre das escamas (para −x) */
const giraEm = (t: number) => -0.5 * sm(M.volta6, M.flips[2] + 0.4, t) - 0.012 * Math.sin(t * 11) * sm(M.esfrega, M.esfrega + 0.3, t);
const CONTATO: Vec3 = [0, -1.0, 0];
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap" };
/** anel sépia marcando um ponto pequeno (2D) */
const Anel: React.FC<{ x?: number; y?: number; r?: number; k: number; bate?: number }> = ({ x = 540, y = 960, r = 90, k, bate = 0 }) => k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `7px solid ${SEPIA}`, boxShadow: `0 0 0 3px ${N.papelL}`, transform: `scale(${(1.6 - 0.6 * SAI(k)) * (1 + 0.14 * bate)})`, opacity: c01(k * 3) }} />
);

// ================= L06: o ponto de contato pele × escamas: o dedo chega · o dedo roda (VOLTA 1) =================
export const P06: React.FC = () => {
  const t = useT(), s = idx(t, [PL(6), SUB.volta6]), dy = 1.3 + 4.5 * (1 - sm(PL(6), M.primeira, t)) - 0.12 * pulso(t, M.primeira, 0.3);
  const corpo = <><FioMacro estado={estadoEm(t)} /><PeleMacro gira={giraEm(t)} dy={dy} /></>;
  if (s === 0) return <CenaF pov={C([mix(-8, -6, u01(t, PL(6), SUB.volta6)), 2.2, 11], CONTATO, 40)} area={26} longe={[560, 5]} perto={[1420, 6]}>{corpo}</CenaF>;
  return <CenaF pov={C([10, mix(1.0, 1.5, u01(t, SUB.volta6, PL(7))), 5.2], CONTATO, 38)} area={26} longe={[520, 5]} perto={[1440, 6]}>{corpo}</CenaF>;
};

// ================= L07: a pele desliza · três escamas levantam (rosa-quente) · as três de perto =================
export const P07: React.FC = () => {
  const t = useT(), s = idx(t, [PL(7), SUB.flip7, SUB.perto7]);
  const corpo = <><FioMacro estado={estadoEm(t)} /><PeleMacro gira={giraEm(t)} dy={1.3} /></>;
  if (s === 0) return <CenaF pov={C([-3.2, 0.5, mix(7, 6.2, u01(t, PL(7), SUB.flip7))], CONTATO, 40)} area={18} longe={[540, 5]} perto={[1440, 6]}>{corpo}</CenaF>;
  if (s === 1) return <CenaF pov={C([5.2, -0.1, 4.6 * soco(t, M.flips[0], 0.07) * soco(t, M.flips[1], 0.07)], [0.3, -0.7, 0.5], 40)} area={14} longe={[520, 6]} perto={[1460, 6]}>{corpo}</CenaF>;
  return <CenaF pov={C([2.2, 0.1, 7 * soco(t, M.flips[2], 0.1)], [0.4, -0.5, 0.6], 40)} sol={[-0.4, 0.5, 0.75]} area={10} longe={[480, 6]} perto={[1480, 7]}>{corpo}</CenaF>;
};

// ================= L08: plano aberto: três pontos rosa em milhares de escamas · carimbo QUASE NADA =================
export const P08: React.FC = () => {
  const t = useT(), D = 9 * Math.pow(5, sm(PL(8), PL(8) + 0.75, t)) + 2.5 * u01(t, PL(8), PL(9));
  const pov = C([-0.12 * D, 0.3 * D, D], [0.34, -0.3, 0.6], 40, 0, -0.5);
  return (
    <CenaF pov={pov} area={44} sobre={<>
      <Anel k={u01(t, M.quase - 0.05, M.quase + 0.25)} bate={pulso(t, M.nada, 0.4)} r={100} />
      <Etq x={560} y={770} texto="QUASE NADA" k={u01(t, M.quase, M.quase + 0.22)} tam={78} rot={-7} bate={pulso(t, M.quase, 0.3)} />
    </>}><FioMacro estado={estadoEm(t)} /></CenaF>
  );
};

// ================= L09: o mesmo gesto em quatro situações (mãos em silhueta bege) =================
const SITS: { sit: Situacao; cam: Vec3; rol: number }[] = [
  { sit: "celular", cam: [-14, 4, 76], rol: 0 }, { sit: "livro", cam: [20, 12, 72], rol: 0.05 }, { sit: "controle", cam: [-22, 0, 70], rol: -0.05 }, { sit: "mesa", cam: [8, 6, 80], rol: 0 },
];
const ALVO9: Vec3 = [-1.4, 5.4, 0];
export const P09: React.FC = () => {
  const t = useT(), cs = [PL(9), SUB.livro9, SUB.controle9, SUB.mesa9], s = idx(t, cs), a = cs[s], b = s < 3 ? cs[s + 1] : PL(10), k = u01(t, a, b), x = SITS[s];
  return <CenaF pov={C(x.cam, ALVO9, 40, 0.08 * k, x.rol)} area={90} alvo={[0, -6, 0]} amb={0.8} dir={0.75}><MaoSilhueta k={0.15 + 0.7 * k + s * 0.25} sit={x.sit} /></CenaF>;
};

// ================= L10: 20 POR DIA → 7.300 POR ANO (EXEMPLO), o calendário de 365 folhas passando =================
const SOLTAS10 = (() => { const out: number[] = []; let d = 1; for (let t = M.conta0; t <= M.conta1 + 0.01; t += 1 / 240) { const x = diaEm(t); if (x > d) { if (Math.floor(x / 8) > Math.floor(d / 8)) out.push(t); d = x; } } return out; })();
const Placar: React.FC<{ num: string; rot: string; bate: number }> = ({ num, rot, bate }) => (
  <div style={{ position: "absolute", left: 0, top: 236, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <div style={{ padding: "6px 40px 14px", borderRadius: 14, backgroundColor: N.tinta, border: `6px solid ${N.papelL}`, boxShadow: "0 8px 0 rgba(43,29,20,0.25)", transform: `scale(${1 + 0.16 * bate})`, display: "flex", alignItems: "baseline", gap: 22 }}>
      <span style={{ ...TXT, position: "static", fontSize: 196, color: "#FFF1C4", fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>{num}</span>
      <span style={{ ...TXT, position: "static", fontSize: 66, color: N.papelL, letterSpacing: "0.02em" }}>{rot}</span>
    </div>
    <div style={{ ...TXT, position: "static", padding: "7px 18px", borderRadius: 8, backgroundColor: N.papelL, border: `4px solid ${N.tinta}`, fontSize: 40, color: N.tinta, letterSpacing: "0.08em", transform: "rotate(-3deg)" }}>EXEMPLO</div>
  </div>
);
export const P10: React.FC = () => {
  const t = useT(), s = idx(t, [PL(10), SUB.folhas10, SUB.longe10, SUB.ano10]), conta = t >= M.conta0, dia = t >= M.conta1 ? 365 : conta ? diaEm(t) : 1;
  const placar = <Placar num={conta ? numeroAno(t) : "20"} rot={conta ? "POR ANO" : "POR DIA"} bate={pulso(t, M.vinte, 0.3) + pulso(t, M.conta1, 0.4)} />;
  const cal = <Calendario dia={dia} t={t} soltas={SOLTAS10} resto={1 - 0.85 * (dia / 365)} />;
  const pov: Pov = s === 0 ? C([0, 4, 94], [0, 1, 0], 40, 0.06 * u01(t, PL(10), SUB.folhas10)) : s === 1 ? C([mix(-40, -30, u01(t, SUB.folhas10, SUB.longe10)), 14, 74], [0, 2, 4], 40) : s === 2 ? C([36, 30, mix(120, 108, u01(t, SUB.longe10, SUB.ano10))], [0, 8, 10], 40) : C([0, 4, 90 * soco(t, M.conta1, 0.1)], [0, 1, 0], 40);
  return <CenaF pov={pov} area={70} alvo={[0, 0, 10]} sol={[-0.45, 0.6, 0.66]} sobre={placar}>{cal}</CenaF>;
};

// ================= L11: time-lapse: as escamas levantam (rosa) · mais longe · uma por uma =================
export const P11: React.FC = () => {
  const t = useT(), s = idx(t, [PL(11), SUB.longe11, SUB.uma11]), e = estadoEm(t);
  if (s === 0) return <CenaF pov={C([mix(-3.5, -2.5, u01(t, PL(11), SUB.longe11)), 0.8, 7.5], CONTATO, 40)} area={18} longe={[540, 5]} perto={[1440, 6]}><FioMacro estado={e} /><PeleMacro gira={-0.5 + 0.1 * Math.sin(t * 16)} dy={1.3} /></CenaF>;
  if (s === 1) return <CenaF pov={C([-6, 9, mix(26, 30, u01(t, SUB.longe11, SUB.uma11))], O, 40, 0, -0.5)} area={44}><FioMacro estado={e} /></CenaF>;
  return <CenaF pov={C([0.4, 2.8, 6.6 * soco(t, M.umas[0], 0.05) * soco(t, M.umas[1], 0.05) * soco(t, M.umas[2], 0.07)], [0.2, 0.7, 0.75], 40)} sol={[-0.5, 0.6, 0.62]} area={10} longe={[470, 6]} perto={[1480, 7]}><FioMacro estado={e} /></CenaF>;
};

// ================= L12: a luz chega · o brilho se estilhaça em mil pontinhos · o fio fica fosco =================
const SOL_CHAPA: Vec3 = [0.05, 0.35, 0.93];
export const P12: React.FC = () => {
  const t = useT(), s = idx(t, [PL(12), SUB.luz12, SUB.fosco12]), e = estadoEm(t);
  const xb = mix(-13, 2, sm(PL(12) + 0.05, M.luz12, t)), q = sm(M.luz12 - 0.05, M.reflete + 0.1, t), f = (1.3 + 0.9 * pulso(t, M.luz12, 0.3)) * (1 - sm(M.nao12, M.reflete + 0.25, t));
  const luz = <><Brilho x={xb} larg={5.5} forca={f} ang={0.7} quebra={q} /><Estilhaco k={u01(t, M.luz12, M.direito + 0.15)} x0={xb - 6} x1={xb + 6} ang={0.7} n={520} s={0.085} /></>;
  if (s === 0) return <CenaF pov={C([mix(-7, -4.5, u01(t, PL(12), SUB.luz12)), 4.4, 13], [xb * 0.3, 0, 0], 40)} sol={SOL_RAS} area={24} longe={[600, 6]} perto={[1340, 6]}><FioMacro estado={e}>{luz}</FioMacro></CenaF>;
  if (s === 1) return <CenaF pov={C([xb - 2.2, 3.2, 8.4 * soco(t, M.luz12, 0.1)], [xb, 0.3, 0], 40)} sol={SOL_RAS} area={18} longe={[560, 6]} perto={[1380, 7]}><FioMacro estado={e}>{luz}</FioMacro></CenaF>;
  return <CenaF pov={C([mix(-5, -3.5, u01(t, SUB.fosco12, PL(13))), 3.6, 11], O, 40)} sol={SOL_CHAPA} amb={0.78} dir={0.6} area={24} longe={[600, 6]} perto={[1340, 6]}><FioMacro estado={e} /></CenaF>;
};

// ================= L13: o fio sem brilho · a mecha · os fiozinhos arrepiam (frizz) =================
const PintasMecha: React.FC<{ n?: number }> = ({ n = 150 }) => (
  <Inst g={G("cb-pintaM", () => new THREE.IcosahedronGeometry(1, 1))} m={mat("cb-pintaMM", () => new THREE.MeshStandardMaterial({ color: ROSA, roughness: 0.5, emissive: new THREE.Color(ROSA), emissiveIntensity: 0.3 }))} n={n} sombra={false}
    f={(i, o) => { const a = -0.5 + hash(i, 41) * 2.6, r = 8.1 + 0.5 * hash(i, 42), e = 0.34 + 0.3 * hash(i, 43); o.position.set(-50 + 100 * hash(i, 44), r * Math.cos(a), r * Math.sin(a)); o.scale.set(e * 1.5, e, e); }} />
);
export const P13: React.FC = () => {
  const t = useT(), s = idx(t, [PL(13), SUB.mecha13, SUB.frizz13]);
  if (s === 0) return <CenaF pov={C([mix(-4, -2.5, u01(t, PL(13), SUB.mecha13)), 3, 8.5], O, 40)} sol={SOL_CHAPA} amb={0.78} dir={0.6} area={22} longe={[580, 6]} perto={[1360, 6]}><FioMacro estado={estadoEm(t)}><Brilho x={-1} larg={4} forca={0.5 * (1 - sm(PL(13), M.perde + 0.15, t)) * (0.6 + 0.4 * Math.sin(t * 40))} ang={0.7} quebra={0.55} /></FioMacro></CenaF>;
  const k = u01(t, M.comeca - 0.05, PL(14) - 0.12), D = s === 1 ? mix(62, 56, u01(t, SUB.mecha13, SUB.frizz13)) : mix(92, 100, u01(t, SUB.frizz13, PL(14)));
  return <CenaF pov={C([s === 1 ? -22 : 14, s === 1 ? 14 : 8, D], O, 40, 0, s === 1 ? -0.16 : 0.1)} sol={[-0.3, 0.6, 0.74]} amb={0.72} dir={0.8} area={90}><Mecha dano={0} /><PintasMecha /><Frizz k={s === 1 ? 0 : k} t={t} /></CenaF>;
};

// ================= os cachos e o nó (L14–L18) =================
const C_CACHO = mixCor(C_FIO, rgb("#6E472A"), 0.5);
const NF = 2 * N_RAB + N_NO;
/** o fio herói com o nó no meio (origem); pontos de cima para baixo; `ate` desenha só até ali (a ponta ainda passando) */
const FioNo: React.FC<{ s: number; rosa?: number; dobra?: number; A?: number; t?: number; ate?: number; r?: number; dy?: number; de?: number }> = ({ s, rosa = 1, dobra = 0, A = 6, t = 0, ate = 1, r = 1, dy = 0, de = 0 }) => {
  const pts = fioComNo(s, { A, dobra, t }).reverse(), iT = ate * (NF - 1);
  return <group position={[0, dy, 0]}><Tubo pts={pts} r={(_u, i) => r * (ate < 1 ? 1 - 0.85 * sm(iT - 8, iT, i) : 1)} ns={12} m={mFioTex(1)} k={casca(0.09, TINTA_F)} cor={(_u, i) => mixCor(C_CACHO, C_ROSA, noEm(NF - 1 - i) * rosa)} ate={ate} de={de} /></group>;
};
const passIni = (i: number) => (i === 0 ? PL(17) + 0.02 : M.passes[i] - 0.12);
/** quanto cada passada do pente já apertou (0..3) */
const apertoEm = (t: number) => [0, 1, 2].reduce((a, i) => a + sm(passIni(i) + 0.22, passIni(i) + 0.42, t), 0);
const sNoEm = (t: number) => t < SUB.passa15 ? 3.4 : t < SUB.fecha15 ? mix(3.4, 2.5, sm(SUB.passa15, SUB.fecha15, t)) : t < PL(17) ? mix(2.5, 1.9, c01(mola(t, M.no15 - 0.12, 0.3))) : [1.9, 1.65, 1.45, 1.27][Math.floor(apertoEm(t))] + (([1.65, 1.45, 1.27, 1.27][Math.floor(apertoEm(t))] - [1.9, 1.65, 1.45, 1.27][Math.floor(apertoEm(t))]) * (apertoEm(t) % 1));
const rosaNo = (t: number) => sm(SUB.fecha15, M.no15, t);

// ================= L14: [virada] o fio liso vira cacheado (mola) · a câmera desce junto =================
export const P14: React.FC = () => {
  const t = useT(), s = idx(t, [PL(14), SUB.segue14]), curl = c01(mola(t, M.cacheado - 0.2, 0.55) * 0.92 + 0.08 * sm(PL(14), M.cacheado, t));
  const heroi = <Tubo pts={cacho({ x: 0, z: 0, A: 6, passo: 11, fase: 0.4, y0: 150, y1: -150, n: 480, curl, t })} r={1} ns={12} m={mFioTex(1)} k={casca(0.09, TINTA_F)} cor={() => C_CACHO} />;
  if (s === 0) return <CenaF pov={C([mix(8, 0, u01(t, PL(14), SUB.segue14)), 4, 62 * soco(t, M.cacheado, 0.06)], O, 40)} area={80} sol={[-0.5, 0.5, 0.7]}>{heroi}</CenaF>;
  const y = mix(26, -34, u01(t, SUB.segue14, PL(15)));
  return <CenaF pov={C([24, y + 14, 44], [0, y, 0], 40)} area={90} alvo={[0, y, 0]} sol={[-0.5, 0.5, 0.7]}>{heroi}<Cachos t={t} /></CenaF>;
};

// ================= L15: duas voltas se cruzam · uma passa por dentro da outra · o nó fecha (rosa-quente) =================
export const P15: React.FC = () => {
  const t = useT(), s = idx(t, [PL(15), SUB.passa15, SUB.fecha15]);
  const f0 = (N_RAB + 0.5 * N_NO) / NF, f1 = (N_RAB + 0.68 * N_NO) / NF, ate = t < SUB.passa15 ? mix(f0, f1, sm(PL(15), SUB.passa15, t)) : mix(f1, 1, sm(SUB.passa15, M.mesmo + 0.25, t) ** 1.3);
  const fio = <><FioNo s={sNoEm(t)} rosa={rosaNo(t)} t={t} ate={ate} /><Cachos t={t} /></>, sol: Vec3 = [-0.5, 0.5, 0.7];
  if (s === 0) return <CenaF pov={C([mix(-10, -4, u01(t, PL(15), SUB.passa15)), 6, 48], [-7, 0, 0], 40)} area={70} sol={sol}>{fio}</CenaF>;
  if (s === 1) return <CenaF pov={C([20, mix(-6, -2, u01(t, SUB.passa15, SUB.fecha15)), 30], [-7, 0, 0], 40)} area={60} sol={sol}>{fio}</CenaF>;
  const cx = -3 * sNoEm(t) * 0.75;
  return <CenaF pov={C([-8, 4, 34 * soco(t, M.no15, 0.22, 0.4)], [cx, 0, 0], 40)} area={50} sol={sol}>{fio}</CenaF>;
};

// ================= L16: zoom-out rápido: o nó vira um ponto quase invisível na mecha =================
export const P16: React.FC = () => {
  const t = useT(), s = idx(t, [PL(16), SUB.mecha16]), D = s === 0 ? 22 * Math.pow(7, sm(PL(16), SUB.mecha16, t)) : mix(300, 325, u01(t, SUB.mecha16, PL(17)));
  const pov = C([-0.2 * D, 0.1 * D, D], [-4, 0, 0], 40);
  return <CenaF pov={pov} area={200} sol={[-0.5, 0.5, 0.7]} sobre={s === 1 ? <Anel k={u01(t, M.nem - 0.05, M.nem + 0.25)} bate={pulso(t, M.ve, 0.35)} r={70} /> : null}><FioNo s={1.9} t={t} /><Cachos t={t} /></CenaF>;
};

// ================= L17: o pente desce três vezes · cada passada aperta o nó · o fio dobra duro =================
const penteY = (t: number) => { let y = 110; [0, 1, 2].forEach((i) => { const a = passIni(i); if (t >= a) y = mix(70, -80, u01(t, a, a + 0.6)); }); return y; };
export const P17: React.FC = () => {
  const t = useT(), s = idx(t, [PL(17), SUB.dente17, SUB.duro17]), ap = apertoEm(t), dy = -2.4 * ap - 2.5 * [0, 1, 2].reduce((a, i) => a + pulso(t, passIni(i) + 0.22, 0.3), 0), sol: Vec3 = [-0.5, 0.5, 0.7];
  const cena = <><FioNo s={sNoEm(t)} dobra={0.33 * ap} t={t} dy={dy} A={mix(6, 3.5, ap / 3)} /><Cachos t={t} /><Pente p={[2.25, penteY(t), 17]} r={[Math.PI / 2, 0, 0]} s={0.5} /></>;
  if (s === 0) return <CenaF pov={C([70, 30, 150], [-2, 0, 0], 40)} area={150} sol={sol}>{cena}</CenaF>;
  if (s === 1) return <CenaF pov={C([30, 12, 38], [-3.5, dy, 0], 40)} area={60} sol={sol}>{cena}</CenaF>;
  return <CenaF pov={C([-22, 5, 30 * soco(t, M.aperta17, 0.08) * soco(t, M.no17, 0.1)], [-3.2, dy, 0], 40)} area={60} sol={sol}>{cena}</CenaF>;
};

// ================= L18: corte seco, câmera lenta: o fio parte no nó, a ponta voa · a ponta quebrada =================
const Lascas: React.FC<{ k: number }> = ({ k }) => k <= 0 || k >= 1 ? null : (
  <Inst g={G("cb-lascaR", () => new THREE.OctahedronGeometry(1, 0))} m={mat("cb-lascaRM", () => new THREE.MeshStandardMaterial({ color: ROSA, roughness: 0.4, emissive: new THREE.Color(ROSA), emissiveIntensity: 0.4 }))} n={18} sombra={false}
    f={(i, o) => { const a = hash(i, 21) * 6.28, v = 6 + 16 * hash(i, 22), e = (0.16 + 0.3 * hash(i, 23)) * (1 - k); o.position.set(Math.cos(a) * v * k, 4 + Math.sin(a) * v * k * 0.7 - 6 * k * k, (hash(i, 24) - 0.3) * 10 * k); o.rotation.set(k * 9 * hash(i, 25), k * 7, i); o.scale.set(e, e * 2.2, e); }} />
);
export const P18: React.FC = () => {
  const t = useT(), s = idx(t, [PL(18), SUB.ponta18]), dt = Math.max(0, t - M.quebra) * 0.42, DY = -7.2, sol: Vec3 = [-0.5, 0.5, 0.7];
  const pts = fioComNo(1.27, { A: 3.5, dobra: 1 + 0.25 * pulso(t, M.quebra - 0.25, 0.25), t }).reverse(), iB = N_RAB - 3;
  const cima = pts.slice(0, iB).map((p, i): Vec3 => { const u = i / (iB - 1), k = 1 - Math.exp(-5 * dt); return [p[0] + 5 * k * u * u * Math.sin(dt * 9), p[1] + (16 * k + 2.2 * Math.sin(dt * 14) * Math.exp(-3 * dt)) * u, p[2]]; });
  const baixo = pts.slice(iB - 1);
  if (s === 0) return (
    <CenaF pov={C([-22, 5, 32 * soco(t, M.quebra, 0.14, 0.5)], [-3.2, DY + 3, 0], 40)} area={70} sol={sol}>
      <group position={[0, DY, 0]}>
        {dt <= 0 ? <Tubo key="i" pts={pts} r={1} ns={12} m={mFioTex(1)} k={casca(0.09, TINTA_F)} cor={(_u, i) => mixCor(C_CACHO, C_ROSA, noEm(NF - 1 - i))} /> : <>
          <Tubo key="c" pts={cima} r={(u) => 1 - 0.4 * sm(0.9, 1, u)} ns={12} m={mFioTex(1)} k={casca(0.09, TINTA_F)} cor={(u) => mixCor(C_CACHO, C_ROSA, sm(0.93, 1, u))} />
          <group position={[9 * dt, 4 - 22 * dt - 30 * dt * dt, 6 * dt]} rotation={[0, 0, -2.2 * dt]}><group position={[0, -4, 0]}><Tubo key="b" pts={baixo} r={(u) => 1 - 0.4 * (1 - sm(0, 0.03, u))} ns={12} m={mFioTex(1)} k={casca(0.09, TINTA_F)} cor={(_u, i) => mixCor(C_CACHO, C_ROSA, noEm(NF - iB - i))} /></group></group>
          <Lascas k={c01(dt / 0.5)} />
        </>}
      </group>
      <Cachos t={t} />
    </CenaF>
  );
  const k = u01(t, SUB.ponta18, PL(19));
  return (
    <CenaF pov={C([mix(7, 5, k), -2, 15], [0, 1.2, 0], 40)} area={30} sol={sol} sobre={<Anel y={900} k={u01(t, M.ali - 0.05, M.ali + 0.2)} bate={pulso(t, M.ali, 0.3)} r={150} />}>
      <PontaQuebrada a={[1.5, 30, -1]} b={[0, 2.2 + 0.25 * Math.sin(t * 3), 0]} abre={0.6 + 0.4 * k} />
      <Cachos t={t} />
    </CenaF>
  );
};

// ================= L19: a raiz no couro cabeludo, a régua de 1 cm e o calendário: 1 cm = 1 mês =================
const SOLTAS19 = (() => { const out: number[] = []; let d = 1; for (let t = P(19, 4); t <= M.mes + 0.01; t += 1 / 240) { const x = 1 + Math.round(29 * cresceEm(t)); if (x > d) { out.push(t); d = x; } } return out; })();
export const P19: React.FC = () => {
  const t = useT(), s = idx(t, [PL(19), SUB.cresce19, SUB.mes19]), cm = cresceEm(t), dia = 1 + Math.round(29 * cm);
  const pov: Pov = s === 0 ? C([mix(-4, 0, u01(t, PL(19), SUB.cresce19)), 7, 60], [0, 2.5, 0], 40) : s === 1 ? C([9, 8, mix(50, 46, u01(t, SUB.cresce19, SUB.mes19))], [0.5, 3.5, 0], 40) : C([0, 7, 56 * soco(t, M.mes, 0.08)], [0, 2.5, 0], 40);
  const ponta = proj(pov, [0, 1.6 + 10 * cm, 0.05]);
  return (
    <CenaF pov={pov} area={50} alvo={[0, 0, 0]} sol={[-0.45, 0.65, 0.62]} sobre={<Etq x={Math.min(820, ponta[0] + 250)} y={ponta[1]} texto={`${cm.toFixed(1).replace(".", ",")} CM`} tam={58} escura bate={pulso(t, M.mes, 0.35)} />}>
      <Couro cm={cm} t={t} />
      <Calendario dia={dia} t={t} soltas={SOLTAS19} p={[-7.6, 9.4, -3]} s={0.52} r={[-0.1, 0.25, 0]} rotulo="DIA" resto={0.5} />
    </CenaF>
  );
};

// ================= L20: [revelação] o fio por dentro: células achatadas, imóveis × célula viva · o pedaço cai e some =================
export const P20: React.FC = () => {
  const t = useT(), s = idx(t, [PL(20), SUB.vivo20, SUB.cai20]);
  if (s === 0) return <CenaF pov={C([mix(6, 2, u01(t, PL(20), SUB.vivo20)), 3, 37 * (1 - 0.2 * pulso(t, M.revela, 0.5))], O, 40)} area={34} sol={[-0.5, 0.55, 0.67]}><SecaoFio /></CenaF>;
  if (s === 1) {
    const pov = C([0, 4, 80], [0, -1.5, 0], 40), b = pulso(t, M.vivo, 0.4) + pulso(t, M.dentro, 0.4);
    return (
      <CenaF pov={pov} area={60} sol={[-0.5, 0.55, 0.67]} sobre={<><Etq x={285} y={1185} texto="FIO" tam={56} escura /><Etq x={795} y={1185} texto="PELE VIVA" tam={56} bate={b} /></>}>
        <group position={[-8.8, 0, 0]} rotation={[0, 0.3, 0]}><SecaoFio comp={40} /></group>
        <CelulaViva p={[8.8, 0, 0]} s={6.2} bate={b} t={t} />
      </CenaF>
    );
  }
  const q = Math.max(0, t - M.quebrou), some = 1 - sm(M.nao20 - 0.05, M.volta20 + 0.1, t), y = -4 - 10 * q - 26 * q * q;
  return (
    <CenaF pov={C([5, 0, 34], [0, -2, 0], 40)} area={50} sol={[-0.5, 0.55, 0.67]} sobre={<Etq x={540} y={1030} texto="NÃO VOLTA" k={u01(t, M.volta20, M.volta20 + 0.2)} tam={84} rot={-6} bate={pulso(t, M.volta20, 0.3)} />}>
      <PontaQuebrada a={[1, 40, -1]} b={[0, 5, 0]} />
      {some > 0.02 ? <group position={[1.5 * q, y, 2 * q]} rotation={[0.4 * q, 0, -1.3 * q]} scale={some}><PontaQuebrada a={[0.6, -15, 0]} b={[0, 0, 0]} abre={0.8} /></group> : null}
      <Cachos t={t} />
    </CenaF>
  );
};

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17, p18: P18, p19: P19, p20: P20, p21: P21 };

// ================= capas =================
const estadoCapa = (k: number, j: number): EstadoE | null => (hE(k, j) < 0.34 ? { lev: 1, rosa: 1 } : null);
/** capa 1: o dedo com o fio dando a volta; em primeiro plano, o fio em macro com as escamas levantadas em rosa-quente */
export const CenaCapa1: React.FC = () => (
  <Mao0 tl={0.3} pov={CAM_A} dano>
    <group position={[-62, -13, 55]} rotation={[0, -0.845, 0.1]} scale={6.5}><FioMacro estado={estadoCapa} k0={-40} k1={40} /></group>
  </Mao0>
);
/** capa 2: o nó em super close, rosa-quente, o fio dobrando quase no ponto de partir */
export const CenaCapa2: React.FC = () => (
  <CenaF pov={C([-14, 5, 23], [-3.2, 2.2, 0], 40)} area={50} sol={[-0.5, 0.5, 0.7]}><FioNo s={1.27} dobra={1} A={3.5} dy={-1} /><Cachos /></CenaF>
);
/** capa 3: o calendário de 365 folhas ao fundo, o dedo enrolando o fio em primeiro plano */
export const CenaCapa3: React.FC = () => (
  <Mao0 tl={0.3} pov={CAM_A} dano pintas={30}>
    <Calendario dia={365} t={0} p={[105, -62, -95]} s={6.4} r={[-0.1, -0.84, 0]} resto={0.6} />
  </Mao0>
);
export const _EXP = EXP;
