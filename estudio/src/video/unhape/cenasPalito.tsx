// Cenas com o Palito do Short "unha do pé (unha encravada)": S01 (o gancho: close, sentado, o pé descalço levantado com
// o dedão grande à direita do rosto; o cortador prateado na mão (punho) já corta o canto da unha em curva, o pedacinho
// curvo salta e as linhas de impacto manteiga saltam do canto; careta de concentração com a língua de fora e um olho
// apertado), S06 (inteiro, de pé: pisa, levanta o pé com dor, pula num pé só; ondas de dor coral saem do dedão e o
// recorte 3D do dedão inflamado aparece ao lado; T5 = órbita de 35°), S09 (da cintura para cima atrás da bancada: pega
// o cortador e levanta o pé; T8 = dolly para frente) e S10 (T9 = push-in até o close do quadro 0: o 1469 É o quadro 0).
// O Palito é 2D (billboard: a cabeça presa a um ponto 3D); pé, dedão, unha, cortador, pedacinho, linhas, ondas, recorte e
// bancada são 3D. Coordenadas "em D": relativas ao centro da cabeça, em diâmetros da cabeça, y para baixo (tela).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { lente, quatCam } from "../../kit/banho/base";
import { POSE, PunhoPalito, mixExpr, mixPose, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { LinhasImpacto, Mesa, OndasDor } from "../../kit/pescoco/base";
import { CPe, Contorno, Cortador, Dedao, MolduraRecorte, Pedacinho, cantoUnha, pontosBorda, type DedaoEstado, type UnhaForma } from "../../kit/unha/pe";
import { CAB, CALMO, CAM_CLOSE, CONCENTRA, DOR, DW, LEMBRA, SATISFEITO, CenaPalito, Vinheta, X_CLOSE, Y_CLOSE, camMirada, mundoTela, type Cabeca, type Pal } from "./cena";
import { RotuloSeq, Rotulo, bat, golpe, graus, mola, sua, useP } from "./comum";
import { B, DURACAO, FPS, LEMBRE_SAI, QI, TRANS, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
type P2 = [number, number];
const mix2 = (a: P2, b: P2, k: number): P2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
const _Z = new THREE.Vector3(0, 0, 1);
/** entrada de plano (1 no corte → 0 com mola 0,8) */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** passos de câmera nas batidas (~2% mais perto por batida, rampa de 18 quadros) */
const passos = (t: number, ts: number[], a = 0.02) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);
const qBill = (h: Cabeca, giro = 0) => quatCam(h.cam).multiply(new THREE.Quaternion().setFromAxisAngle(_Z, giro));
const mundoRel = (h: Cabeca, u: number, v: number, dz = 0): Vec3 => mundoTela(h, h.x + u * h.D, h.y + v * h.D, dz);

// ---------- o pé levantado (preso à cabeça projetada) ----------
/** escala do dedão (m por cm do kit) e o ponto (em D) do centro do dedão no close */
const S_PE = 0.083, PE_UV: P2 = [0.5, 0.53], PE_DZ = 0.16;
/** orientação do dedão no referencial da câmera: a ponta para cima (um pouco para a esquerda), a unha virada para a câmera */
const qPe = (h: Cabeca, balanco = 0, extra = 0) => {
  const T = new THREE.Vector3(-0.16 + 0.04 * balanco, 0.9, -0.42 + extra).normalize(), Z0 = new THREE.Vector3(0, 0.28, 1);
  const N = Z0.sub(T.clone().multiplyScalar(Z0.dot(T))).normalize(), X = new THREE.Vector3().crossVectors(N, T);
  const qL = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, N, T));
  return quatCam(h.cam).multiply(qL);
};
/** do espaço local do dedão (cm) para a tela (px), dado o centro do dedão no mundo */
const localMundo = (c: Vec3, q: THREE.Quaternion, s: number, p: Vec3): Vec3 => { const v = new THREE.Vector3(...p).multiplyScalar(s).applyQuaternion(q); return [c[0] + v.x, c[1] + v.y, c[2] + v.z]; };

// =====================================================================================================================
// O ESTADO DO GANCHO (S01 e S10) em função de t01 (s desde o quadro 0). A S10 chama a mesma função com
// t01 = (f − 1469)/60: o quadro 1469 dá EXATAMENTE o quadro 0. Efeitos periódicos: 70 quadros (divide 1470).
// =====================================================================================================================
const T01 = TS(2);
const FIM01 = (DURACAO - 1) / FPS;
const em10 = (t: number) => t - FIM01;
export const zoomGancho = (t01: number) => 1 + 0.05 * sua(t01, 0, T01);
const RC0 = 0.03, RC1 = 0.55;
/** o cortador (no espaço do dedão): posição do fio de corte, giro em y (0 = corpo por cima do dedão, para −z) */
type CortEst = { p: Vec3; giro: number; abre: number; s: number };
const CANTO_D: Vec3 = [0.62, 0.86, 1.62], CANTO_E: Vec3 = [-0.62, 0.86, 1.62], LONGE: Vec3 = [0.9, 0.5, -1.2];
export const estadoGancho = (t01: number) => {
  const b = B.s01, s = B.s10, enc = em10(s.encosta), lin10 = em10(s.lingua), tc = em10(s.corta);
  // os cantos: o direito é cortado em tc (S10, −0,49 s); o esquerdo em 0,70 (S01)
  const rcD = t01 < tc ? RC0 : RC1, rcE = t01 < b.outro ? RC0 : RC1;
  const unha: UnhaForma = { L: 1.9, rcD, rcE };
  // o cortador: chega (S10) → encosta no canto direito (enc) → fecha (corta em tc) → fica fechado até 0,2 → abre →
  // passa ao canto esquerdo (0,40–0,62) → fecha (0,70) → abre e se afasta um pouco (0,9–1,2) → volta perto da unha (2,05)
  const chega = sua(t01, enc - 0.4, enc), paraE = sua(t01, 0.36, 0.62), afasta = sua(t01, 0.92, 1.25), volta = sua(t01, b.volta, b.volta + 0.4);
  let p: Vec3 = lerp3(LONGE, CANTO_D, chega);
  p = lerp3(p, CANTO_E, paraE);
  p = lerp3(p, [-0.2, 1.05, 2.6], afasta);
  p = lerp3(p, [0.75, 1.0, 2.25], volta);
  const giro = mix(mix(mix(0.62, 0.62, chega), -0.62, paraE), mix(-0.2, 0.45, volta), afasta);
  const fecha1 = sua(t01, tc - 0.14, tc), abre1 = sua(t01, 0.2, 0.36), fecha2 = sua(t01, b.outro - 0.12, b.outro), abre2 = sua(t01, b.outro + 0.18, b.outro + 0.36);
  const abre = 0.85 - 0.85 * fecha1 + 0.75 * abre1 - 0.75 * fecha2 + 0.8 * abre2;
  const cort: CortEst = { p, giro, abre: c01(abre), s: 1 };
  // os pedacinhos: o do canto direito (tc) gira no ar (0,35) e cai; o do esquerdo (0,70) cai para o outro lado
  const pedaco = (em: number, lado: 1 | -1, giroExtra: number) => {
    const u = t01 - em; if (u < 0) return null;
    const v = Math.min(u, 1.4), cai = sua(t01, em + 0.55, em + 1.25);
    const pos: Vec3 = [lado * (0.75 + 1.1 * v), 1.0 + 1.6 * v - 2.2 * v * v, 1.75 + 0.9 * v];
    return { p: pos, rot: [0.4 + 5 * v, lado * (1 + 2 * v) + giroExtra, 1.2 * v] as Vec3, s: 1 - cai };
  };
  const ped1 = pedaco(tc, 1, 2.2 * sua(t01, b.gira, b.gira + 0.3)), ped2 = pedaco(b.outro, -1, 0);
  // linhas de impacto: saltam no corte (tc) e ainda estão cheias no quadro 0; somem 0,45–0,8. As do 2º canto são menores
  const vib = 0.04 * Math.sin((2 * PI * t01) / (10 / 60));
  const l1 = { op: c01(mola(t01, tc, 0.3, 0.7) * 1.3) * (1 - sua(t01, 0.45, 0.8)), L: 0.9 * c01(mola(t01, tc, 0.3, 0.7)) * (1 + vib) };
  const l2 = { op: 0.85 * c01(mola(t01, b.outro, 0.3, 0.7) * 1.3) * (1 - sua(t01, b.outro + 0.5, b.outro + 0.85)), L: 0.7 * c01(mola(t01, b.outro, 0.3, 0.7)) };
  // a expressão: calmo (S10) → concentrado (encosta) → mais concentrado (língua) … satisfeito (1,75)
  let expr: ExprPalito = mixExpr(CALMO, CONCENTRA, bat(t01, enc, 16));
  expr = mixExpr(expr, SATISFEITO, bat(t01, b.olha, 16));
  const lingua = 0.62 * sua(t01, lin10 - 0.05, lin10 + 0.25) + 0.38 * bat(t01, b.lingua, 14) - 0.9 * bat(t01, b.olha, 16);
  // a unha arredondada (1,40): brilho e contorno coral fino nos dois cantos
  const arred = sua(t01, b.arred, b.arred + 0.3), brilho = 0.7 * golpe(t01, b.arred, 0.15, 0.5);
  const balanco = Math.sin((2 * PI * t01) / (70 / 60));
  return { t: t01, fase: t01 * FPS, expr, lingua: c01(lingua), unha, cort, ped1, ped2, l1, l2, arred, brilho, balanco };
};
export type Gancho = ReturnType<typeof estadoGancho>;

/** a língua de fora (rosa, contorno marrom), saindo do canto direito da boca */
const LinguaPalito: React.FC<{ h: Cabeca; k: number }> = ({ h, k }) => {
  if (k <= 0.01) return null;
  const a = graus(h.ang), cs = Math.cos(a), sn = Math.sin(a), u = 0.07, v = 0.255 + 0.03 * k, x = h.x + h.D * (u * cs - v * sn), y = h.y + h.D * (u * sn + v * cs);
  return <ellipse cx={x} cy={y} rx={0.05 * h.D * (0.6 + 0.4 * k)} ry={0.065 * h.D * k} transform={`rotate(${-18 + h.ang} ${x} ${y})`} fill="#E58A9A" stroke="#2A1C12" strokeWidth={Math.max(4, 0.011 * h.D)} />;
};
const K_CORT = 0.8;
const BANCADA = { p: [0, 0, 0.36] as Vec3, w: 1.7, d: 0.5, h: 0.42 };
const Bancada: React.FC = () => <Mesa p={BANCADA.p} w={BANCADA.w} d={BANCADA.d} h={BANCADA.h} />;
/** o pé levantado + o cortador + pedacinhos + linhas (camada 3D da frente), no referencial da cabeça projetada */
const PeLevantado: React.FC<{ h: Cabeca; g: Gancho; sobe?: number; k: string; cortVis?: number; cortMundo?: Vec3 | null }> = ({ h, g, sobe = 1, k, cortVis = 1, cortMundo = null }) => {
  const dy = 1.6 * (1 - sobe), c = mundoRel(h, PE_UV[0], PE_UV[1] + dy, PE_DZ), q = qPe(h, g.balanco), sc = S_PE;
  const e: DedaoEstado = { unha: g.unha, brilho: g.brilho };
  const L = (p: Vec3) => localMundo(c, q, sc, p);
  const qG = (giro: number) => q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, giro, 0)));
  const cD = cantoUnha(g.unha, 1), cE = cantoUnha(g.unha, -1);
  return (<>
    <Dedao e={e} k={k} p={c} q={q} s={sc} />
    <Contorno pts={pontosBorda(g.unha, 0.35, 1.0, 14).map(L)} r={0.03 * sc} cor={CPe.coral} op={g.arred * ((g.unha.rcD ?? 0) > 0.1 ? 1 : 0)} k={`${k}cd`} />
    <Contorno pts={pontosBorda(g.unha, -1.0, -0.35, 14).map(L)} r={0.03 * sc} cor={CPe.coral} op={g.arred * ((g.unha.rcE ?? 0) > 0.1 ? 1 : 0)} k={`${k}ce`} />
    {cortVis > 0.001 ? <Cortador p={cortMundo ?? L(g.cort.p)} q={qG(g.cort.giro)} s={sc * K_CORT * cortVis} abre={g.cort.abre} k={k} brilho={0.3 * g.brilho} /> : null}
    {g.ped1 ? <Pedacinho p={L(g.ped1.p)} rot={g.ped1.rot} s={sc * g.ped1.s} k={`${k}1`} /> : null}
    {g.ped2 ? <Pedacinho p={L(g.ped2.p)} rot={g.ped2.rot} s={sc * 0.85 * g.ped2.s} k={`${k}2`} /> : null}
    <LinhasImpacto p={L([cD[0] + 0.1, cD[1] + 0.1, cD[2] + 0.1])} q={qBill(h)} angs={[150, 195, 240]} r0={0.35 * sc} L={g.l1.L * sc} esp={0.075 * sc} op={g.l1.op} k={`${k}l1`} cor={CPe.mant} />
    <LinhasImpacto p={L([cE[0] - 0.1, cE[1] + 0.1, cE[2] + 0.1])} q={qBill(h)} angs={[-30, 15, 60]} r0={0.3 * sc} L={g.l2.L * sc} esp={0.065 * sc} op={g.l2.op} k={`${k}l2`} cor={CPe.mant} />
  </>);
};
/** a ponta do corpo do cortador (onde o punho segura), em D */
const maoCortador = (h: Cabeca, g: Gancho, cortMundo: Vec3 | null = null): P2 => {
  const c = mundoRel(h, PE_UV[0], PE_UV[1], PE_DZ), q = qPe(h, g.balanco).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, g.cort.giro, 0)));
  const base = cortMundo ?? localMundo(c, qPe(h, g.balanco), S_PE, g.cort.p);
  const fim = new THREE.Vector3(0, 0.45, -4.6).multiplyScalar(S_PE * K_CORT).applyQuaternion(q).add(new THREE.Vector3(...base));
  const pr = projetarCab(h, [fim.x, fim.y, fim.z]);
  return [(pr[0] - h.x) / h.D, (pr[1] - h.y) / h.D];
};
import { projetar } from "../../kit/nanquim3d";
const projetarCab = (h: Cabeca, p: Vec3): P2 => { const q = projetar(h.cam, p); return [q.x, q.y]; };
/** o ombro direito em D e o alcance do braço (1,3 × (0,34 + 0,32)) */
const OMBRO: P2 = [0, 0.6], ALC = 1.3 * (0.34 + 0.32) * 0.999;
const alcanca = (p: P2): P2 => { const d: P2 = [p[0] - OMBRO[0], p[1] - OMBRO[1]], L = Math.hypot(d[0], d[1]); return L <= ALC ? p : [OMBRO[0] + (d[0] * ALC) / L, OMBRO[1] + (d[1] * ALC) / L]; };
const PunhoTopo: React.FC<{ h: Cabeca; F: P2 }> = ({ h, F }) => <PunhoPalito x={h.x + F[0] * h.D} y={h.y + F[1] * h.D} r={Math.max(23, 0.075 * h.D)} ang={Math.atan2(F[0] - OMBRO[0], F[1] - OMBRO[1])} />;
const POSE_SENTADO: PosePalito = { ...POSE.sentado, bE: [-24, -10] };
const CenaGancho: React.FC<{ cam: Cam; g: Gancho; f: number }> = ({ cam, g }) => {
  const pal: Pal = { cab: CAB, expr: g.expr, pose: POSE_SENTADO, punho: "D", cotD: -1, semente: 0.2 };
  return (<CenaPalito cam={cam} t={g.t} fase={g.fase} pal={pal} alvo={CAB} palFn={(h) => ({ ...pal, alvoD: alcanca(maoCortador(h, g)) })}
    meio={(h) => <LinguaPalito h={h} k={g.lingua} />}
    frente={(h) => <><Bancada /><PeLevantado h={h} g={g} k="gan" /></>}
    topo={(h) => <PunhoTopo h={h} F={alcanca(maoCortador(h, g))} />} />);
};
export const S01: React.FC = () => {
  const { f, t } = useP(1), g = estadoGancho(t);
  return (<AbsoluteFill style={{ transform: `scale(${zoomGancho(t)})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaGancho cam={CAM_CLOSE} g={g} f={f} />
    <Vinheta />
  </AbsoluteFill>);
};

// ---------- câmeras do mundo do Palito ----------
/** câmera mirada na cabeça `cab` para a cabeça ter D px e cair em (X, Y) */
export const camPal = (cab: Vec3, D: number, yaw: number, el: number, mm: number, X: number, Y: number): Cam => camMirada(cab, (960 * DW) / (Math.tan((lente(mm) * PI) / 360) * D), graus(yaw), graus(el), mm, X, Y);
/** o Palito inteiro (S06): cabeça ~252 px em y 790 (topo do tufo ≥ 600, pés ≤ 1340: legenda em 1380–1490) */
export const D_L = 250, Y_L = 800;

// =====================================================================================================================
// S06 — dói até para andar: o Palito inteiro, de pé, tenta dar um passo, levanta o pé com dor (ondas de dor coral saem do
// dedão) e pula num pé só; o recorte 3D do dedão inflamado (moldura coral) aparece ao lado. T5 = órbita de 35°.
// =====================================================================================================================
/** o pulo: a cabeça sobe e desce (sem salto: curvas suaves), dois pulinhos a partir de 15,30 */
const pulo = (t: number) => { const b = B.s06; let y = 0; [b.pula, b.pula + 0.42].forEach((em) => { const u = c01((t - em) / 0.38); y += Math.sin(PI * u) ** 1.2 * (u > 0 && u < 1 ? 1 : 0); }); return 0.13 * y; };
export const cab06 = (t: number): Vec3 => [CAB[0] - 0.22 - 0.4 * (1 - mola(t, B.s06.entra - 0.05, 0.6)), CAB[1] + pulo(t), CAB[2]];
export const cam06 = (f: number): Cam => {
  const t = f / FPS, b = B.s06, en = entra(f, 6, b.entra), k = kTrans("T5", f), pre = sstF(f, QI(6), TRANS.T5.a);
  return camPal([CAB[0] - 0.22, CAB[1], CAB[2]], D_L * (1 - 0.07 * en) * (1 + passos(t, [b.pisa, b.ondas, b.recorte])), -14 + 6 * pre + 29 * k, 8, 28, mix(430, 400, k), Y_L);
};
const POSE_LEVANTA: PosePalito = { tr: -4, cab: -6, bE: [-58, -95], bD: [62, 100], pE: [-6, -3], pD: [62, -12] };
/** o pé direito (em D) para a pose */
const peDe = (pose: PosePalito): P2 => { const R = PI / 180, hip: P2 = [0, 1.2], j: P2 = [hip[0] + 0.4 * Math.sin(pose.pD[0] * R), hip[1] + 0.4 * Math.cos(pose.pD[0] * R)]; return [j[0] + 0.4 * Math.sin(pose.pD[1] * R), j[1] + 0.4 * Math.cos(pose.pD[1] * R)]; };
const RECORTE: Vec3 = [0.55, 1.12, 0.05];
export const S06: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f);
  const passo = sua(t, b.pisa - 0.25, b.pisa), levanta = sua(t, b.pisa, b.pisa + 0.3);
  let pose = mixPose(POSE.emPe, POSE.passo, passo * (1 - levanta));
  pose = mixPose(pose, POSE_LEVANTA, levanta);
  const balanca = Math.sin((2 * PI * t) / (42 / 60)) * levanta;
  pose = { ...pose, bE: [pose.bE[0] - 10 * balanca, pose.bE[1] - 12 * balanca], bD: [pose.bD[0] + 10 * balanca, pose.bD[1] + 12 * balanca] };
  let expr = mixExpr(CALMO, DOR, bat(t, b.pisa + 0.04, 14));
  const pal: Pal = { cab: cab06(t), expr, pose, semente: 0.5, pele: 0.25 * levanta };
  const ondas = sua(t, b.ondas, b.ondas + 0.25), fases = [0, 1, 2].map((i) => ((t - b.ondas) * FPS / 42 + i / 3) % 1).map((x) => (x < 0 ? x + 1 : x)), pulsam = 1 + 0.35 * golpe(t, b.pulsam, 0.15, 0.4) + 0.25 * golpe(t, b.pula, 0.12, 0.4);
  const rec = mola(t, b.recorte, 0.55, 0.8), ped = peDe(pose);
  const e: DedaoEstado = { unha: { L: 1.75, rcD: 0.55, rcE: 0.55 }, dobraD: 1, dobraE: 0.6, inchaD: 0.9, vermD: 1, pulso: 0.5 + 0.5 * Math.sin((2 * PI * f) / 30) };
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} alvo={CAB}
      frente={(h) => { const pe = mundoRel(h, ped[0], ped[1], 0.04), qb = qBill(h), rc = RECORTE;
        return <>
          <OndasDor p={pe} q={qb} R={0.42 * DW * pulsam} fases={fases} op={ondas} k="s06" />
          <MolduraRecorte p={rc} q={quatCam(cam)} R={0.36} k={rec} kk="s06" />
          {rec > 0.003 ? <group position={rc} scale={rec}>
            <Dedao e={e} k="s06r" p={[0, -0.02, 0.06]} rot={[0.55, -0.75 + 0.25 * Math.sin((2 * PI * f) / 105), 0]} s={0.058} />
          </group> : null}
        </>; }} />
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.ondas, "UNHA ENCRAVADA", "coral"], [b.pula, "DÓI ATÉ PARA ANDAR", "coral"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — pegando o cortador: o Palito da cintura para cima, sentado atrás da bancada: a mão direita pega o cortador que
// está na bancada e o levanta; o pé descalço sobe de trás da bancada até o lugar do close. T8 = dolly para frente.
// =====================================================================================================================
export const cab09 = (t: number): Vec3 => [CAB[0] - 0.3 * (1 - mola(t, B.s09.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam09 = (f: number): Cam => {
  const t = f / FPS, b = B.s09, en = entra(f, 9, b.entra), k = kTrans("T8", f), pre = sstF(f, QI(9), TRANS.T8.a);
  return camPal(CAB, mix(mix(300, 318, pre), 362, k) * (1 - 0.07 * en) * (1 + passos(t, [b.pega, b.levanta])), 6 - 2 * pre, 8, 35, mix(470, 455, k), mix(780, 790, k));
};
/** o estado do gancho "antes" (S09): unha inteira, cortador aberto */
const ganchoS09 = (t: number): Gancho => ({ ...estadoGancho(-10), t, fase: t * FPS, balanco: Math.sin((2 * PI * t) / (70 / 60)) });
const NA_MESA: Vec3 = [0.42, 0.42 + 0.035, 0.42];
/** posições da S09 (dependem da cabeça projetada): o cortador no mundo e o punho em D */
const posS09 = (h: Cabeca, g: Gancho, t: number) => {
  const b = B.s09, pega = sua(t, b.pega - 0.3, b.pega), ergue = sua(t, b.pega + 0.05, b.pega + 0.45), aprox = sua(t, b.aproxima - 0.1, b.aproxima + 0.3);
  const m0 = projetarCab(h, NA_MESA), mMesa: P2 = [(m0[0] - h.x) / h.D, (m0[1] - h.y) / h.D];
  const cPe = mundoRel(h, PE_UV[0], PE_UV[1], PE_DZ), qp = qPe(h, g.balanco), alvoC = localMundo(cPe, qp, S_PE, mix3(LONGE_S09, LONGE, aprox));
  const cortM = lerp3(NA_MESA, alvoC, ergue), gC: Gancho = { ...g, cort: { ...g.cort, p: mix3(LONGE_S09, LONGE, aprox) } };
  const repouso: P2 = [0.35, 1.25], mao = alcanca(mix2(mix2(repouso, mMesa, pega), maoCortador(h, gC, cortM), ergue));
  return { cortM, gC, mao };
};
export const S09: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), g0 = ganchoS09(t);
  const sobe = sua(t, b.levanta - 0.05, b.levanta + 0.4);
  let expr = mixExpr(CALMO, LEMBRA, bat(t, b.pega, 16)); expr = mixExpr(expr, CALMO, bat(t, b.levanta + 0.1, 16));
  const g: Gancho = { ...g0, expr, cort: { ...g0.cort, abre: 0.85 } };
  const pal: Pal = { cab: cab09(t), expr, pose: POSE_SENTADO, punho: "D", cotD: -1, semente: 0.7 };
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} alvo={CAB}
      palFn={(h) => ({ ...pal, alvoD: posS09(h, g, t).mao })}
      frente={(h) => { const P = posS09(h, g, t);
        return <>
          <Bancada />
          <PeLevantado h={h} g={P.gC} sobe={sobe} k="s09" cortMundo={P.cortM} />
        </>; }}
      topo={(h) => <PunhoTopo h={h} F={posS09(h, g, t).mao} />} />
    <Vinheta />
    <Rotulo t={t} em={b.pega} texto="LEMBRE:" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};
const LONGE_S09: Vec3 = [1.4, 0.2, -2.2];
const mix3 = lerp3;

// =====================================================================================================================
// S10 — volta ao corte do quadro 0: T9 = push-in até o close do quadro 0; o cortador encosta no canto, a língua aparece,
// o corte em curva (pedacinho salta, linhas de impacto); o gancho volta cheio. Tudo = estadoGancho(f − 1469).
// =====================================================================================================================
export const cam10 = (f: number): Cam => {
  const k = kTrans("T9", f), t = f / FPS, en = 1 - mola(t - TS(10), 0, 0.5);
  if (k >= 1) return CAM_CLOSE;
  const a = camPal(CAB, 362 * (1 + 0.04 * (1 - en)), 4, 8, 35, 455, 790), c = CAM_CLOSE;
  return { pos: lerp3(a.pos, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
export const S10: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(10), cam = cam10(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  return (<AbsoluteFill style={{ transform: `scale(${zoomGancho(t01)})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaGancho cam={cam} g={g} f={f} />
    <Vinheta />
    <Rotulo t={t} em={B.s09.pega} texto="LEMBRE:" tom="menta" ate={LEMBRE_SAI} mostra={txt} />
  </AbsoluteFill>);
};
void X_CLOSE; void mix2;
export { CAM_CLOSE };
