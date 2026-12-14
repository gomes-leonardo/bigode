// Cenas com o Palito do Short "espasmo": S01 (o gancho: o Palito em close caindo de costas no VAZIO azul-noite, a cama se
// afastando para cima, partículas subindo, o cérebro de vidro com o ponto coral), S02 (o quarto de maquete: o tranco na
// cama, T1), S11 (o quarto de cima: trancos cada vez mais próximos, relógio fantasma, T9) e S12 (deitado de costas, o quarto
// vira o vazio e a câmera chega no enquadramento EXATO do quadro 0 no quadro 1649, T10).
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, c01, hash, mix, std } from "../../kit/banho/base";
import { CS, CenaNoite, Colchao, QUARTO, Quarto, Travesseiro, caixa, cil, type ColchaoP } from "../../kit/sono/base";
import { CE, CamaSolta, CerebroVidro, OndaCoral, Particulas, RelogioFantasma } from "../../kit/sono/espasmo";
import { EXPR, PalitoG, mixExpr, mixPose, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { Variante, Luz, Luzinhas, PalCama, Rotulo, Rotulo2, Svg, bat, cabecaPx, caixaRot, camMM, golpe, graus, lin, mixOrb, mola, rotEixo, sst, sua, useP, type Orb } from "./comum";
import { B, DURACAO, FPS, QI, TRANS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };

// ---------- expressões e poses ----------
export const N0 = EXPR.neutro;
/** arregalado, boca em O, tufo em pé (a queda) */
export const QUEDA: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.2, pup: 0.42, syE: -0.06, syD: -0.06, sobE: -8, sobD: -8, bw: 0.13, ba: 1.0, bs: 0, tuf: 1 };
export const SONO: ExprPalito = { ...EXPR.E2, bw: 0.12, ba: 0, bs: 0.2, sobE: 3, sobD: 3 };
export const PESADO: ExprPalito = { ...N0, palE: 0.62, palD: 0.62, pup: 0.8, sobE: 6, sobD: 6, bw: 0.12, ba: 0, bs: 0.1 };
export const SUSTO: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.18, pup: 0.45, syE: -0.05, syD: -0.05, sobE: -6, sobD: -6, bw: 0.12, ba: 0.75, bs: 0, tuf: 0.8 };
/** deitado de lado (rot −90): joelhos dobrados, braço de cima ao longo do corpo */
export const POSE_LADO: PosePalito = { tr: 0, cab: 0, bE: [-60, 30], bD: [10, 4], pE: [-30, 6], pD: [-20, 14] };
/** o tranco: braço e perna de cima disparam juntos */
export const POSE_TRANCO: PosePalito = { tr: 0, cab: -6, bE: [-60, 30], bD: [75, 110], pE: [-30, 6], pD: [32, 62] };
export const MAO_SOB: [number, number] = [-0.52, 0.12];
/** troca de expressão/pose: 12–16 quadros com a curva das batidas */
export const tr = (t: number, em: number, q = 14) => bat(t, em, q);

// =====================================================================================================================
// O PALITO CAINDO (close do gancho): o mesmo desenho; o corpo em escorço (a câmera olha de frente para ele caindo de
// costas), a cabeça é o PalitoG (corpo = false) no mesmo grupo. Unidade D; origem = centro da cabeça.
// =====================================================================================================================
export type QuedaP = { x: number; y: number; D: number; rot: number; expr: ExprPalito; t: number; abre: number; encolhe: number; esc: number; tufG?: number; pisca?: number; respira?: boolean };
export const PalitoQueda: React.FC<QuedaP> = ({ x, y, D, rot, expr, t, abre, encolhe, esc, tufG = 0, pisca = 0, respira = true }) => {
  const f = mix(1, 0.58, esc), sw = 0.054, rM = 0.042, R = PI / 180, dir = (g: number): [number, number] => [Math.sin(g * R), Math.cos(g * R)];
  const resp = respira ? 0.02 * Math.sin((2 * PI * t) / 1.65) : 0;
  const OM: [number, number] = [0, 0.5 + 0.1 * f], Q: [number, number] = [0.04 * esc, 0.5 + 0.7 * f * (1 + resp)];
  const m2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  const bE = m2([-14, -6], [-112, -150], abre), bD: [number, number] = [-bE[0], -bE[1]];
  const pE: [number, number] = [mix(-8, -42, abre) - 38 * encolhe, mix(-4, -12, abre) + 52 * encolhe], pD: [number, number] = [-pE[0], -pE[1]];
  const mem = (o: [number, number], g: [number, number], l1: number, l2: number) => { const a = dir(g[0]), b = dir(g[1]), j: [number, number] = [o[0] + l1 * a[0], o[1] + l1 * a[1]]; return { j, f: [j[0] + l2 * b[0], j[1] + l2 * b[1]] as [number, number] }; };
  const lb = mix(1, 0.9, esc), lp = mix(1, 0.78, esc);
  const bra = [mem(OM, bE, 0.34 * lb, 0.32 * lb), mem(OM, bD, 0.34 * lb, 0.32 * lb)], per = [mem(Q, pE, 0.4 * lp, 0.4 * lp), mem(Q, pD, 0.4 * lp, 0.4 * lp)];
  const C = "#2A1C12", pl = (o: [number, number], m: { j: [number, number]; f: [number, number] }) => `${o[0]},${o[1]} ${m.j[0]},${m.j[1]} ${m.f[0]},${m.f[1]}`;
  return (<g>
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${D})`}>
      {per.map((m, i) => <g key={`p${i}`}><polyline points={pl(Q, m)} fill="none" stroke={C} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" /><circle cx={m.f[0]} cy={m.f[1]} r={rM} fill={C} /></g>)}
      <line x1={0} y1={0.45} x2={Q[0]} y2={Q[1]} stroke={C} strokeWidth={sw} strokeLinecap="round" />
      {bra.map((m, i) => <g key={`b${i}`}><polyline points={pl(OM, m)} fill="none" stroke={C} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" /><circle cx={m.f[0]} cy={m.f[1]} r={rM} fill={C} /></g>)}
    </g>
    <PalitoG x={x} y={y} D={D} rot={rot} ancora="cabeca" corpo={false} expr={{ ...expr, tufG }} t={t} piscaAuto={false} pisca={pisca} respira={false} tracoPx={Math.max(14, 0.054 * D)} />
  </g>);
};
/** o close do quadro 0: centro da cabeça, diâmetro (≥ 768 px = 40% da altura), giro */
export const CLOSE = { x: 520, y: 1000, D: 790, rot: -8 } as const;
if (CLOSE.D < 768) throw new Error("[espasmo] rosto do close < 40% da altura");

// =====================================================================================================================
// O VAZIO (S01 e fim da S12). τ = quadros desde o estado do quadro 0 (S01: τ = f; S12: τ = f − 1649 ≤ 0) → o último quadro
// É o quadro 0. Fases periódicas: partículas 50/66/75 quadros, ponto coral 30, balanço 66, respiração 99 (= 1,65 s).
// =====================================================================================================================
export const CAM_V: Cam = camMM([0, 0.2, 3.4], [0, 0.55, 0], 50);
/** a cama no vazio: sobe e se afasta (deriva contínua + a batida de 1,2 s só na S01) */
export const camaVazio = (tau: number, extra: number): Vec3 => { const s = tau / FPS; return [-1.6 - 0.12 * s - 0.5 * extra, 5.3 + 0.55 * s + 1.1 * extra, -9 - 0.9 * s - 2.0 * extra]; };
const STREAKS = Array.from({ length: 16 }, (_, i) => ({ x: 1080 * hash(i, 21), P: [50, 66, 75][i % 3], f0: hash(i, 22), w: 1.5 + 2.5 * hash(i, 23), L: 120 + 260 * hash(i, 24), a: 0.12 + 0.2 * hash(i, 25) }));
export type VazioEstado = { tau: number; abre: number; ponto: number; camaExtra: number; vel: number; encolhe: number; tufo: number; pisca: number; expr?: ExprPalito; palito?: boolean; op?: number };
/** fase pura do quadro 0 (τ ≤ 0 também, para a S12) */
export const fasesVazio = (tau: number) => ({ ponto: 0.5 + 0.5 * Math.cos((2 * PI * tau) / 30), balanco: Math.sin((2 * PI * tau) / 66) });
export const VazioCena: React.FC<{ e: VazioEstado; push: number }> = ({ e, push }) => {
  const { tau } = e, ph = fasesVazio(tau), op = e.op ?? 1;
  const cama = camaVazio(tau, e.camaExtra), dz = 0;
  const rotP = -8 + 2.2 * ph.balanco, ext = (e.vel - 1) * 30; // a aceleração das partículas entra como deslocamento extra (τ=0 intacto)
  return (<AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${CLOSE.x}px ${CLOSE.y}px`, opacity: op }}>
    <Luzinhas f={tau} dy={-0.6 * (tau % 1650)} op={0.8} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 52% 55%, rgba(224,83,63,0.10) 0%, rgba(14,22,48,0) 55%)" }} />
    <CenaB cam={CAM_V} fundo={null} transparente alvo={[0, 0.6, 0]} chave={0.75} amb={0.75} rim={1.4} corChave="#B9DCF7" hemi={["#8FB2E0", "#141B2C"]} corAmb="#AFC6EA" corRim={CE.lua} near={0.05} far={80}>
      <pointLight position={[0.9, 1.4, 1.2]} intensity={1.4} distance={0} decay={0} color={CE.coral} />
      <CamaSolta p={[cama[0], cama[1], cama[2] + dz]} s={1} rot={[0.55, 0.5, 0.18]} />
      <Particulas tau={tau + ext} n={240} caixa={[9, 9, 7]} centro={[0, 0.6, -3]} vel={e.vel} r={0.013} k="vazio" />
      <CerebroVidro p={[0.36, 0.86, 0.6]} s={0.13} rot={[0.15, -0.5 + 0.08 * ph.balanco, 0.12]} vigia={0.55 + 0.45 * Math.max(ph.ponto, e.ponto)} pulso={e.ponto * 0.9} op={1} k="vazio" />
    </CenaB>
    {e.palito === false ? null : <Svg>
      <PalitoQueda x={CLOSE.x} y={CLOSE.y} D={CLOSE.D} rot={rotP} expr={e.expr ?? QUEDA} t={tau / FPS} abre={e.abre} encolhe={e.encolhe} esc={1} tufG={e.tufo} pisca={e.pisca} />
    </Svg>}
    {/* partículas da frente: riscos de luz que sobem passando pela câmera (2D, períodos 50/66/75) */}
    <Svg>{STREAKS.map((s, i) => { const ph2 = (((tau + ext * 1.2) / s.P + s.f0) % 1 + 1) % 1, y = 2100 - ph2 * 2500; return <line key={i} x1={s.x} y1={y} x2={s.x} y2={y + s.L} stroke="#DCEBFF" strokeWidth={s.w} strokeLinecap="round" opacity={s.a * Math.sin(PI * ph2)} />; })}</Svg>
  </AbsoluteFill>);
};
/** estado do vazio no quadro f da S01 (τ = f) */
export const estadoS01 = (f: number): VazioEstado => {
  const t = f / FPS, b = B.s01;
  return { tau: f, abre: 0.62 + 0.38 * tr(t, b.bracos, 16), ponto: golpe(t, b.ponto, 10 / FPS, 0.35), camaExtra: sua(t, b.cama, b.cama + 0.55), vel: 1 + 0.9 * tr(t, b.particulas, 14), encolhe: tr(t, b.tufo, 14), tufo: 14 * Math.sin(PI * lin(t, b.tufo, b.tufo + 0.2)) * (1 - lin(t, b.tufo + 0.1, 2.2)), pisca: Math.sin(PI * lin(t, 1.38, 1.6)) ** 2 };
};
/** o push-in contínuo 1,00 → 1,05 da S01 (mesma escala 1,00 no quadro 0 e no 1649) */
export const pushS01 = (f: number) => 1 + 0.05 * sua(f / FPS, 0, 2.2);
export const S01: React.FC<PropsCena> = () => { const { f } = useP(1); return <VazioCena e={estadoS01(f)} push={pushS01(f)} />; };

// =====================================================================================================================
// A CAMA DO QUARTO (cópia da cama do kit, com balanço, travesseiro que pula e colchão que afunda)
// =====================================================================================================================
export const CamaQ: React.FC<{ bal?: number; pulo?: number; covinha?: ColchaoP["covinha"]; vinco?: ColchaoP["vinco"]; semTravesseiro?: boolean; sobe?: number }> = ({ bal = 0, pulo = 0, covinha = null, vinco = null, semTravesseiro = false, sobe = 0 }) => (
  <group rotation={[0.012 * bal + 0.5 * sobe, 0, 0.006 * bal]} position={[0, 0.006 * Math.abs(bal) + 2.4 * sobe, -1.4 * sobe]}>
    <mesh geometry={caixa(1.96, 0.22, 1.04, 0.12)} material={std(CS.madeira, 0.55)} position={[0, 0.2, 0]} castShadow receiveShadow />
    {[[-0.9, -0.44], [0.9, -0.44], [-0.9, 0.44], [0.9, 0.44]].map(([x, z], i) => <mesh key={i} geometry={cil(0.035, 0.03, 0.1, 12)} material={std(CS.madeiraF, 0.5)} position={[x, 0.05, z]} />)}
    <mesh geometry={caixa(0.08, 0.72, 1.08, 0.25)} material={std(CS.madeira, 0.5)} position={[-1.0, 0.5, 0]} castShadow receiveShadow />
    <mesh geometry={caixa(0.08, 0.34, 1.08, 0.25)} material={std(CS.madeira, 0.5)} position={[1.0, 0.33, 0]} castShadow receiveShadow />
    <Colchao p={[0, QUARTO.yColchao - 0.08, 0]} covinha={covinha} vinco={vinco} chave="espasmo" />
    {semTravesseiro ? null : <Travesseiro p={[QUARTO.travesseiro[0], QUARTO.travesseiro[1] + 0.09 * pulo, QUARTO.travesseiro[2]]} rot={[0.05 * pulo, 0, 0.12 * pulo]} />}
  </group>
);
/** o quarto à noite (sem a cama do kit) + a nossa cama; `lua`/`abajur` 0–1 */
export const QuartoNoite: React.FC<{ cam: Cam; t: number; lua?: number; abajur?: number; luz?: number; cama?: React.ComponentProps<typeof CamaQ>; children?: React.ReactNode; relogio?: { min: number; hora: number } }> = ({ cam, t, lua = 1, abajur = 0, luz = 1, cama = {}, children, relogio }) => (
  <CenaNoite cam={cam} alvo={[0, 0.6, 0]} area={2.4} chave={0.55 * luz} amb={0.7 * luz} rim={0.9 * luz} near={0.03} far={40}>
    <Quarto t={t} semCama lua={lua * luz} abajur={abajur} relogio={relogio} />
    <CamaQ {...cama} />
    {children}
  </CenaNoite>
);

// =====================================================================================================================
// S02 — O TRANCO NA CAMA (T1: órbita de 60° de lado para cima-de-três-quartos)
// =====================================================================================================================
export const CAB2: Vec3 = [-0.6, 0.83, 0.05];
const O2a: Orb = { c: [-0.26, 0.62, 0.02], r: 3.95, yaw: graus(4), el: graus(9), mm: 35 };
const O2b: Orb = { c: [-0.22, 0.48, 0.02], r: 4.3, yaw: graus(-50), el: graus(26), mm: 35 };
export const cam02 = (f: number): Cam => { const k = kTrans("T1", f), d = 0.06 * c01((f - QI(2)) / 18); return mixOrb({ ...O2a, r: O2a.r + 0.06 - d }, O2b, k); };
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), ent = mola(t, b.entra - 0.08, 0.6);
  const g = golpe(t, b.tranco, 9 / FPS, 0.45), bal = Math.sin((t - b.tranco) * 26) * Math.exp(-(t - b.tranco) * 5) * (t > b.tranco ? 1 : 0);
  const pulo = Math.sin(PI * lin(t, b.travesseiro, b.travesseiro + 0.32));
  const fecha = sst(t, 2.2, 3.1), assusta = tr(t, b.travesseiro, 12), pesa = tr(t, b.texto2, 16);
  const e0 = mixExpr(PESADO, mixExpr(PESADO, SONO, 0.75), fecha), expr = mixExpr(mixExpr(e0, SUSTO, assusta), mixExpr(PESADO, SONO, 0.35), pesa);
  const pose = mixPose(POSE_LADO, POSE_TRANCO, g), rot = rotEixo(cam, CAB2, [1, 0, 0]);
  const cab: Vec3 = [CAB2[0], CAB2[1] + 0.03 * g - 0.04 * (1 - ent), CAB2[2]];
  return (<AbsoluteFill>
    <QuartoNoite cam={cam} t={t} abajur={0.25 * (1 - sst(t, 2.25, 2.9))} cama={{ bal, pulo, vinco: { z: 0.05, x0: -0.6, x1: 0.75, larg: 0.2, prof: 0.035 + 0.025 * g } }} />
    <PalCama cam={cam} cab={cab} rot={rot} expr={expr} pose={pose} alvoE={MAO_SOB} cotD={-1} t={t} semente={3} sombra={0} minAlt={420} inteiro maxY={1320} nome="S02" />
    <Rotulo2 t={t} a={[b.texto, "AQUELE TRANCO", "coral"]} b={[b.texto2, "QUASE DORMINDO", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — NOITE MAL DORMIDA (o quarto de cima; T9: guindaste subindo e girando; trancos cada vez mais próximos)
// =====================================================================================================================
export const TRANCOS11 = [23.25, 23.9, 24.33, 24.66, 24.9, 25.08];
const iv = TRANCOS11.slice(1).map((x, i) => x - TRANCOS11[i]); iv.forEach((d, i) => { if (i && d >= iv[i - 1]) throw new Error("[espasmo] trancos da S11 têm de ficar cada vez mais próximos"); });
export const CAB11: Vec3 = [-0.6, 0.62, 0.0];
const O11a: Orb = { c: [-0.2, 0.55, 0.05], r: 3.95, yaw: graus(25), el: graus(52), mm: 35 };
const O11b: Orb = { c: [-0.22, 0.55, 0.02], r: 4.1, yaw: graus(-18), el: graus(82), mm: 35 };
export const cam11 = (f: number): Cam => { const k = kTrans("T9", f), d = 0.08 * c01((f - QI(11)) / 18); return mixOrb({ ...O11a, r: O11a.r + 0.08 - d }, O11b, k); };
export const tranco11 = (t: number) => Math.max(...TRANCOS11.map((x) => golpe(t, x, 9 / FPS, 0.3)));
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f), ent = mola(t, b.entra - 0.08, 0.6), g = tranco11(t);
  // revirando: o corpo gira de leve para um lado e para o outro (meia volta de 1,9 s), mais os trancos
  const vira = 0.5 + 0.5 * Math.sin((2 * PI * (t - 22.8)) / 1.9), rot = rotEixo(cam, CAB11, [1, 0, 0]) + mix(-9, 9, vira) + 6 * g;
  const pose = mixPose(mixPose({ tr: 0, cab: 0, bE: [-14, -6], bD: [14, 6], pE: [-6, -3], pD: [6, 3] }, { tr: 0, cab: 10, bE: [-30, -50], bD: [20, 40], pE: [-4, 12], pD: [24, 40] }, vira), { tr: 0, cab: -8, bE: [-80, -120], bD: [70, 110], pE: [-30, -50], pD: [34, 60] }, g);
  const expr = mixExpr(mixExpr(PESADO, { ...PESADO, palE: 0.85, palD: 0.85, sobE: 12, sobD: -4, bs: -0.4, bt: 8 }, vira), SUSTO, 0.85 * g);
  const vel = 1 + 2.5 * sst(t, b.texto, b.texto + 0.4) + 3 * sst(t, b.tranco3, b.tranco3 + 0.3), ang = 0.4 * (t - 22.8) + 1.2 * c01(t - b.texto) ** 2 + 1.6 * c01(t - b.tranco3) ** 2;
  const relS = 0.32 * mola(t, b.texto - 0.05, 0.6);
  return (<AbsoluteFill>
    <QuartoNoite cam={cam} t={t} cama={{ bal: 0.6 * Math.sin(PI * g) * 0, covinha: { x: -0.1 + 0.05 * vira, z: 0.0, r: 0.42, prof: 0.03 + 0.02 * g } }} relogio={{ min: 0.1 + ang * 0.9, hora: 0.2 + ang * 0.075 }}>
      <RelogioFantasma p={[0.55, 1.05, 0.62]} s={relS} rot={[-1.1, 0, 0.3]} min={0.1 + 0.9 * ang * vel * 0.25} hora={0.3 + 0.075 * ang} op={c01(relS / 0.2)} />
      {TRANCOS11.map((x, i) => <OndaCoral key={i} p={[-0.05, 0.47, 0.02]} k={lin(t, x, x + 0.6)} r0={0.25} r1={0.75} id={`s11${i}`} />)}
    </QuartoNoite>
    <PalCama cam={cam} cab={[CAB11[0], CAB11[1] + 0.03 * g, CAB11[2] - 0.05 * (1 - ent)]} rot={rot} expr={expr} pose={pose} t={t} semente={5} sombra={0} minAlt={420} inteiro maxY={1320} nome="S11" />
    <Rotulo2 t={t} a={[b.texto, "NOITE MAL DORMIDA", "coral"]} b={[b.texto2, "MAIS TRANCOS", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — LEMBRA: (T10: a câmera desce e avança; o quarto vira o vazio; no quadro 1649 o enquadramento é o do quadro 0)
// =====================================================================================================================
export const CAB12: Vec3 = [-0.6, 0.62, 0.02];
const O12a: Orb = { c: [-0.2, 0.6, 0.0], r: 3.4, yaw: graus(-8), el: graus(55), mm: 35 };
const O12b: Orb = { c: [-0.52, 0.66, 0.02], r: 1.15, yaw: graus(-2), el: graus(24), mm: 35 };
export const cam12 = (f: number): Cam => mixOrb(O12a, O12b, kTrans("T10", f));
/** progresso da queda (o Palito vai do deitado no quarto ao close do quadro 0): parte em 26,7 s e chega no quadro 1649 */
export const kQueda = (f: number) => sua(f, B.s12.cai * FPS, DURACAO - 1);
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const tiktok = React.useContext(Variante) === "tiktok";
  const { f, t } = useP(12), b = B.s12, cam = cam12(f), ent = mola(t, b.entra - 0.08, 0.6), tau = f - (DURACAO - 1);
  const vazio = sst(t, b.vazio, b.vazio + 0.45), kq = kQueda(f);
  // o Palito deitado de costas (visto de cima, de frente) → o close caindo
  const q = cabecaPx(cam, [CAB12[0], CAB12[1] - 0.04 * (1 - ent), CAB12[2]]), rot0 = rotEixo(cam, CAB12, [1, 0, 0]);
  const e1 = { x: q.x, y: q.y, D: q.D, rot: rot0 }, ph = (2 * PI * tau) / 66, rotV = -8 + 2.2 * Math.sin(ph);
  const x = mix(e1.x, CLOSE.x, kq), y = mix(e1.y, CLOSE.y, kq), D = e1.D * Math.pow(CLOSE.D / e1.D, kq), rot = mix(e1.rot, rotV, kq);
  const fecha = sst(t, b.entra, b.entra + 0.9), abre = tr(t, b.cai, 12);
  const expr = mixExpr(mixExpr(PESADO, SONO, fecha), QUEDA, abre);
  const sobe = sua(t, b.vazio, b.vazio + 0.9);
  const st = estadoS01(0), eV: VazioEstado = { ...st, tau, palito: false, op: vazio };
  const caixa = caixaRot(x, y, D, rot);
  if (f < TRANS.T10.a && (caixa.x0 < 0 || caixa.x1 > 1080 || caixa.y0 < 0 || caixa.y1 > 1430)) throw new Error(`[espasmo] Palito S12 cortado no q${f} (${Math.round(caixa.x0)}–${Math.round(caixa.x1)} × ${Math.round(caixa.y0)}–${Math.round(caixa.y1)}, limite y 1430)`);
  if (f < TRANS.T10.a && Math.max(caixa.x1 - caixa.x0, caixa.y1 - caixa.y0) < 420) throw new Error(`[espasmo] Palito S12 pequeno no q${f}`);
  return (<AbsoluteFill style={{ backgroundColor: CE.noite }}>
    {vazio < 0.999 ? <AbsoluteFill style={{ opacity: 1 - vazio }}>
      <QuartoNoite cam={cam} t={t} luz={1 - 0.6 * vazio} cama={{ covinha: { x: -0.05, z: 0, r: 0.4, prof: 0.03 * (1 - sobe) }, sobe }} />
      <Luz k={1 - vazio} />
    </AbsoluteFill> : null}
    {vazio > 0.001 ? <VazioCena e={eV} push={1} /> : null}
    <Svg><PalitoQueda x={x} y={y} D={D} rot={rot} expr={expr} t={kq >= 1 ? 0 : t} abre={mix(0, st.abre, kq)} encolhe={0} esc={kq} tufG={0} pisca={0} respira={kq < 1} /></Svg>
    <Rotulo t={t} em={b.texto} texto="LEMBRA:" tom="menta" mostra={txt && !tiktok} ate={b.gancho - 10 / FPS} />
  </AbsoluteFill>);
};
export { THREE };
