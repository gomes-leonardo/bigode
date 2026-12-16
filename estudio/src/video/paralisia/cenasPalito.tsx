// Cenas com o Palito do Short "paralisia do sono": S01 (o gancho), S03 (dorme de lado e sonha; T2), S05 (o fantasma
// tracejado que socaria o abajur; T4), S07 (respira normal e a presença na porta; T6), S09 (de lado, no mesmo horário;
// T8) e S11 (o quarto de cima, ele abre os olhos; T10 = push-in até o close do quadro 0: o quadro 1559 É o quadro 0).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, m3, quatCam } from "../../kit/banho/base";
import { Overlay3D, px } from "../../kit/pele/espinha";
import { RelogioFantasma } from "../../kit/sono/espasmo";
import { Balao, CQ, Lua, Presenca, SetaAr, Traco, membrosPalito } from "../../kit/quarto/base";
import { POSE, PROP, PalitoG, alcance, mixExpr, mixPose, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { CAB, CAM_CLOSE, PRES_PORTA, camMirada, profDe, CAM_LARGA, CALMO, CenaGancho, DORME, PANICO, POSE_COSTAS, POSE_LADO, PRES, PalitoTravado, QuartoCena, Vinheta, Y_CLOSE, cabTela, estadoGancho, rotCorpo, type EstGancho } from "./cena";
import { HoloPalito, PalCama, Rotulo, Rotulo2, Svg, Variante, bat, golpe, graus, lin, mixOrb, mola, sst, sua, useP, type Orb } from "./comum";
import { B, DURACAO, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export type PropsCena = { txt?: boolean };
/** o push-in contínuo 1,00 → 1,05 da S01 (escala 1,00 no quadro 0 e no 1559) */
export const pushS01 = (t01: number) => 1 + 0.05 * sua(t01, 0, 2.2);

// =====================================================================================================================
// S01 — O GANCHO
// =====================================================================================================================
export const S01: React.FC<PropsCena> = () => {
  const { t } = useP(1), e = estadoGancho(t);
  return (<AbsoluteFill style={{ transform: `scale(${pushS01(t)})`, transformOrigin: `540px ${Y_CLOSE}px` }}><CenaGancho cam={CAM_CLOSE} e={e} t01={t} t={t} /></AbsoluteFill>);
};

// =====================================================================================================================
// Ferramentas das cenas com o Palito: câmera "mirada" (cabeça com D px em (X, Y)), a interpolação de vistas, o balão,
// o fantasma tracejado (o soco do sonho) e o abajur tracejado.
// =====================================================================================================================
type Mira = { yaw: number; el: number; D: number; X: number; Y: number; mm: number; c?: Vec3 };
const mixM = (a: Mira, b: Mira, k: number): Mira => ({ yaw: mix(a.yaw, b.yaw, k), el: mix(a.el, b.el, k), D: mix(a.D, b.D, k), X: mix(a.X, b.X, k), Y: mix(a.Y, b.Y, k), mm: mix(a.mm, b.mm, k), c: a.c && b.c ? lerp3(a.c, b.c, k) : a.c });
const camM = (m: Mira, en = 0): Cam => camMirada(m.c ?? CAB, profDe(m.D, m.mm) * (1 + 0.07 * en), graus(m.yaw), graus(m.el), m.mm, m.X, m.Y);
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** limites do Palito inteiro nos planos com legenda em y 1380–1490 */
const PAL_OK = { minAlt: 420, inteiro: true, maxY: 1372 } as const;
const ABAJUR: Vec3 = [-0.62, 0.52, -0.98];
/** o abajur tracejado (o que o soco do sonho derrubaria): balança em volta da base, `ang` em graus */
const AbajurTracejado: React.FC<{ cam: Cam; ang: number; op: number }> = ({ cam, ang, op }) => {
  if (op <= 0.003) return null;
  const b = projetar(cam, ABAJUR), tp = projetar(cam, [ABAJUR[0], ABAJUR[1] + 0.45, ABAJUR[2]]), h = Math.hypot(tp.x - b.x, tp.y - b.y), u = b.ppu;
  const a0 = (Math.atan2(tp.y - b.y, tp.x - b.x) * 180) / PI + 90;
  return (<g transform={`translate(${b.x} ${b.y}) rotate(${a0 + ang})`} opacity={op} fill="none" stroke={CQ.mant} strokeWidth={Math.max(5, 0.012 * u)} strokeDasharray={`${0.035 * u} ${0.025 * u}`} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M ${-0.08 * u} 0 L ${0.08 * u} 0`} />
    <path d={`M 0 0 L 0 ${-h * 0.6}`} />
    <path d={`M ${-0.09 * u} ${-h * 0.6} L ${0.09 * u} ${-h * 0.6} L ${0.06 * u} ${-h} L ${-0.06 * u} ${-h} Z`} />
  </g>);
};
/** o Palito-fantasma tracejado (manteiga): sai do corpo na direção `alvo` (px) e soca; `sai` 0–1, `soco` 0–1 */
const PalitoFantasma: React.FC<{ x: number; y: number; D: number; rot: number; alvo: [number, number]; sai: number; soco: number; op: number }> = ({ x, y, D, rot, alvo, sai, soco, op }) => {
  if (op <= 0.003) return null;
  const vx = alvo[0] - x, vy = alvo[1] - y, n = Math.hypot(vx, vy) || 1, ox = x + (vx / n) * 0.32 * D * sai, oy = y + (vy / n) * 0.32 * D * sai;
  const a = (rot * PI) / 180, cs = Math.cos(a), sn = Math.sin(a), P = (u: number, v: number): [number, number] => [ox + D * (u * cs - v * sn), oy + D * (u * sn + v * cs)];
  const om = P(0, 0.62), qu = P(0, 1.2), mao0 = P(0.3, 1.0), dx = alvo[0] - om[0], dy = alvo[1] - om[1], dn = Math.hypot(dx, dy) || 1, L = Math.min(dn, D * mix(0.55, 1.35, soco));
  const mao: [number, number] = [mix(mao0[0], om[0] + (dx / dn) * L, Math.min(1, soco * 1.4)), mix(mao0[1], om[1] + (dy / dn) * L, Math.min(1, soco * 1.4))];
  const cot: [number, number] = [(om[0] + mao[0]) / 2 + 0.08 * D * (1 - soco), (om[1] + mao[1]) / 2 - 0.06 * D];
  const l = (p: [number, number][]) => "M " + p.map((q) => `${q[0]} ${q[1]}`).join(" L ");
  return (<g opacity={op} fill="none" stroke={CQ.mant} strokeWidth={Math.max(6, 0.05 * D)} strokeDasharray={`${0.11 * D} ${0.08 * D}`} strokeLinecap="round" strokeLinejoin="round">
    <circle cx={ox} cy={oy} r={0.5 * D} />
    <path d={l([P(0, 0.5), qu])} />
    <path d={l([om, P(-0.28, 0.9), P(-0.33, 1.22)])} />
    <path d={l([om, cot, mao])} />
    <circle cx={mao[0]} cy={mao[1]} r={0.1 * D * (1 + 0.4 * soco)} strokeDasharray="none" />
    <path d={l([qu, P(-0.17, 1.62), P(-0.2, 2.05)])} />
    <path d={l([qu, P(0.17, 1.62), P(0.2, 2.05)])} />
  </g>);
};

// =====================================================================================================================
// S03 — o Palito dorme de lado; o balão de sonho cresce acima da cabeça e o Palito do sonho corre pelas nuvens.
// T2 = órbita de 35° ao redor da cama até o balão.
// =====================================================================================================================
const BALAO: Vec3 = [CAB[0] + 0.25, CAB[1] + 0.85, CAB[2] + 0.12];
const M3a: Mira = { yaw: 60, el: 34, D: 178, X: 340, Y: 920, mm: 28 }, M3b: Mira = { yaw: 74, el: 33, D: 182, X: 380, Y: 895, mm: 28 };
export const cam03 = (f: number): Cam => camM(mixM(M3a, M3b, kTrans("T2", f)), entra(f, 3, B.s03.entra));
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f), qc = quatCam(cam);
  const cresce = mola(t, b.balao - 0.05, 0.6), corre = t - b.corre, rot = rotCorpo(cam, CAB);
  const bc = projetar(cam, BALAO), R = 0.36 * bc.ppu * Math.max(0.001, cresce);
  const passo = Math.sin((2 * PI * f) / 20);
  return (<AbsoluteFill>
    <QuartoCena cam={cam} t={t} luz={1} coral={0.25}>
      <Balao c={BALAO} r={0.36} cabeca={CAB} cresce={cresce} desliza={1.2 * Math.max(0, corre)} so="nuvens" k="s03" />
      <Balao c={BALAO} r={0.36} cabeca={CAB} cresce={cresce} desliza={0} so="vidro" k="s03" />
      <group quaternion={qc} />
    </QuartoCena>
    <PalCama cam={cam} cab={CAB} rot={rot} expr={DORME} pose={{ ...POSE_LADO, bE: [-60 + 3 * Math.sin((2 * PI * f) / 156), 30] }} t={t} nome="S03" {...PAL_OK} />
    <Svg><HoloPalito x={bc.x + 0.1 * R * Math.sin((2 * PI * f) / 78)} y={bc.y + 0.05 * R - 0.06 * R * Math.abs(passo) * sst(t, b.corre - 0.1, b.corre + 0.1)} D={0.34 * R} rot={-8 * sst(t, b.corre - 0.1, b.corre + 0.1)} abre={0.35 + 0.65 * Math.abs(passo) * sst(t, b.corre - 0.1, b.corre + 0.1)} op={c01((cresce - 0.5) * 3)} t={t} /></Svg>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="QUANDO VOCÊ SONHA" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — o Palito dorme imóvel de costas; o Palito-fantasma tracejado sai do corpo e soca em direção ao abajur; o abajur
// tracejado balança e o de verdade fica de pé. T4 = dolly lateral da cabeceira até o pé da cama.
// =====================================================================================================================
const M5a: Mira = { yaw: 74, el: 50, D: 188, X: 450, Y: 760, mm: 28 }, M5b: Mira = { yaw: 96, el: 50, D: 184, X: 570, Y: 745, mm: 28 };
export const cam05 = (f: number): Cam => camM(mixM(M5a, M5b, kTrans("T4", f)), entra(f, 5, B.s05.entra));
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), rot = rotCorpo(cam, CAB), h = cabTela(cam, CAB);
  const lamp = projetar(cam, [ABAJUR[0], ABAJUR[1] + 0.36, ABAJUR[2]]);
  const sai = sua(t, b.soco - 0.15, b.soco + 0.25), op = sst(t, b.soco - 0.2, b.soco + 0.1) * (1 - sst(t, b.imovel, b.imovel + 0.17));
  const socos = [b.soco, b.fantasma, b.abajur].reduce((s, em) => Math.max(s, golpe(t, em, 8 / 60, 0.25)), 0);
  const bal = t < b.abajur ? 0 : 16 * Math.exp(-(t - b.abajur) * 2.6) * Math.sin((t - b.abajur) * 2 * PI * 1.6);
  const opL = sst(t, b.abajur - 0.12, b.abajur) * (1 - sst(t, b.imovel, b.imovel + 0.17));
  return (<AbsoluteFill>
    <QuartoCena cam={cam} t={t} luz={1} coral={0.25} abajur={0.15 + 0.25 * golpe(t, b.abajur, 8 / 60, 0.3)} />
    <PalCama cam={cam} cab={CAB} rot={rot} expr={DORME} pose={POSE_COSTAS} t={t} nome="S05" {...PAL_OK} />
    <Svg>
      <AbajurTracejado cam={cam} ang={bal} op={opL} />
      <PalitoFantasma x={h.x} y={h.y} D={h.D} rot={rot} alvo={[lamp.x, lamp.y]} sai={sai} soco={socos} op={0.95 * op} />
    </Svg>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="PRA NÃO SOCAR O SONHO" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — o Palito acordado de costas, imóvel: o peito sobe e desce, setas de ar menta entram e saem; T6 = órbita de 40°
// da cabeceira até a porta: a silhueta lilás se forma, se inclina para a cama e os olhos do Palito acompanham.
// =====================================================================================================================
const M7a: Mira = { yaw: 84, el: 50, D: 210, X: 560, Y: 820, mm: 28 }, M7b: Mira = { yaw: 120, el: 43, D: 203, X: 690, Y: 895, mm: 28 };
export const cam07 = (f: number): Cam => camM(mixM(M7a, M7b, kTrans("T6", f)), entra(f, 7, B.s07.entra));
const ACORDADO: ExprPalito = { ...PANICO, abre: 1.1, sobE: 10, sobD: 10, syE: -0.04, syD: -0.04, bs: -0.1 };
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f), rot = rotCorpo(cam, CAB), qc = quatCam(cam);
  const ciclo = (2 * PI * f) / 156, ar = sst(t, b.ar - 0.1, b.ar + 0.15), entraAr = Math.max(0, Math.sin(ciclo)), saiAr = Math.max(0, -Math.sin(ciclo));
  const olhos = bat(t, b.olhos, 16), pres = sua(t, b.forma, b.forma + 0.7), incl = sua(t, b.inclina, b.inclina + 0.5);
  const alvoOlho = { oxE: -0.6 * olhos, oxD: -0.6 * olhos, oyE: -0.35 * olhos, oyD: -0.35 * olhos };
  const nariz: Vec3 = [CAB[0] + 0.05, CAB[1] + 0.33, CAB[2]];
  return (<AbsoluteFill>
    <QuartoCena cam={cam} t={t} luz={1} coral={0.35}>
      <Presenca p={PRES_PORTA} qCam={qc} fase={f} forma={pres} grossa={0.25 * incl} inclina={0.35 * incl} dir={[1, -0.4]} op={0.95} k="s07" />
      {[0, 1, 2].map((i) => <SetaAr key={i} p={[nariz[0] + 0.06 * (i - 1), nariz[1] + 0.18 + 0.12 * (1 - entraAr) * 0.5, nariz[2] + 0.08 * (i - 1)]} dir={[0, -1, 0]} L={0.16 * entraAr} r={0.012} op={ar * entraAr * 0.9} k={`s07e${i}`} />)}
      {[0, 1].map((i) => <SetaAr key={i} p={[nariz[0] + 0.05 * (i - 0.5), nariz[1] + 0.04, nariz[2] + 0.1 * (i - 0.5)]} dir={[0.1, 1, 0.1 * (i - 0.5)]} L={0.15 * saiAr} r={0.012} op={ar * saiAr * 0.7} k={`s07s${i}`} />)}
    </QuartoCena>
    <PalCama cam={cam} cab={CAB} rot={rot} expr={{ ...ACORDADO, ...alvoOlho }} pose={POSE_COSTAS} t={t} respira nome="S07" {...PAL_OK} />
    <Vinheta coral={0.4} />
    <Rotulo2 t={t} a={[b.texto, "RESPIRA NORMAL", "menta"]} b={[b.texto2, "SENTE UMA PRESENÇA", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — o Palito dorme de lado (DE LADO); T8 = dolly lento até os dois relógios fantasmas no alto, com os ponteiros
// iguais e uma lua ao lado de cada; o traço menta liga os dois (NO MESMO HORÁRIO).
// =====================================================================================================================
const REL1: Vec3 = [-0.1, 1.55, -0.75], REL2: Vec3 = [0.75, 1.55, -0.75];
const M9a: Mira = { yaw: 72, el: 40, D: 195, X: 380, Y: 880, mm: 28 }, M9b: Mira = { yaw: 84, el: 30, D: 175, X: 330, Y: 900, mm: 28 };
export const cam09 = (f: number): Cam => camM(mixM(M9a, M9b, kTrans("T8", f)), entra(f, 9, B.s09.entra));
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), rot = rotCorpo(cam, CAB), qc = quatCam(cam);
  const e = new THREE.Euler().setFromQuaternion(qc), r1 = mola(t, b.relogios - 0.1, 0.6), r2 = mola(t, b.relogios + 0.05, 0.6);
  const min = 0.62 + 0.02 * Math.sin((2 * PI * f) / 120), hora = 0.93;
  return (<AbsoluteFill>
    <QuartoCena cam={cam} t={t} luz={1} coral={0.2}>
      <RelogioFantasma p={REL1} s={0.28 * r1} rot={[e.x, e.y, e.z]} min={min} hora={hora} />
      <RelogioFantasma p={REL2} s={0.28 * r2} rot={[e.x, e.y, e.z]} min={min} hora={hora} />
      <Lua p={[REL1[0] - 0.3, REL1[1] + 0.12, REL1[2]]} s={0.07 * r1} k="s09a" />
      <Lua p={[REL2[0] + 0.3, REL2[1] + 0.12, REL2[2]]} s={0.07 * r2} k="s09b" />
      <Traco a={[REL1[0] + 0.22, REL1[1], REL1[2]]} b={[REL2[0] - 0.22, REL2[1], REL2[2]]} ate={sua(t, b.traco, b.traco + 0.3)} k="s09" />
    </QuartoCena>
    <PalCama cam={cam} cab={CAB} rot={rot} expr={DORME} pose={{ ...POSE_LADO, bE: [-60 + 3 * Math.sin((2 * PI * f) / 156), 30] }} t={t} nome="S09" {...PAL_OK} />
    <Vinheta />
    <Rotulo2 t={t} a={[b.texto, "DE LADO", "menta"]} b={[b.texto2, "NO MESMO HORÁRIO", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — o quarto de cima: o Palito deitado (olhos fechados) abre os olhos; T10 = push-in até o close. Converge para
// estadoGancho(f − 1559) e CAM_CLOSE no quadro 1559.
// =====================================================================================================================
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const cam11 = (f: number): Cam => {
  const k = kTrans("T10", f), t = f / FPS, sobe = sua(t, B.s11.entra - 0.04, B.s11.t10); // antes de T10: o guindaste recua/sobe um pouco
  if (k >= 1) return CAM_CLOSE;
  const a = CAM_LARGA, c = CAM_CLOSE, dz = 0.25 * (1 - sobe);
  const pa: Vec3 = [a.pos[0] - dz * 0.6, a.pos[1] - dz, a.pos[2]];
  return { pos: lerp3(pa, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const tiktok = React.useContext(Variante) === "tiktok";
  const { f, t } = useP(11), b = B.s11, cam = cam11(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  const ent = mola(t, b.entra - 0.05, 0.6), abre = bat(t, b.abre, 16), volta = sua(t, b.travas - 0.2, b.gancho);
  const expr = mixExpr(mixExpr(DORME, { ...PANICO, abre: 1.12 }, abre), g.expr, volta);
  const e: EstGancho = { ...g, expr, pose: mixPose(POSE_COSTAS, g.pose, volta), travasOp: bat(t, b.travas, 14), suorOp: sst(t, b.travas, b.gancho), suor: g.suor, pres: { ...g.pres, forma: sua(t, b.silhueta, b.silhueta + 0.3), op: 1 }, pisca: 0 };
  const zoom = mix(1, pushS01(t01), kTrans("T10", f));
  return (<AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <AbsoluteFill style={{ transform: `translateY(${40 * (1 - ent)}px)` }}>
      <CenaGancho cam={cam} e={e} t01={t01} t={mix(t, t01, volta)} />
    </AbsoluteFill>
    <Rotulo t={t} em={b.texto} texto="E É POR ISSO QUE..." tom="mant" mostra={txt && !tiktok} ate={b.gancho - 14 / FPS} />
  </AbsoluteFill>);
};
export { CAB, CAM_CLOSE, CAM_LARGA };
