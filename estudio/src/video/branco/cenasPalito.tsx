// Cenas com o Palito do Short "cabelo branco (arrancar)": S01 (o gancho: close de frente, "olhando o espelho" — a borda
// prateada do espelho aparece na esquerda —, a pinça de vidro prateado presa no fio branco na frente da testa, o braço
// puxando, careta de susto e dor; o fio sai com o bulbo e as linhas de impacto manteiga saltam da raiz), S08 (inteiro,
// em frente ao espelho de pé: corta o fio branco rente com a tesourinha; o fio cai devagar e o check menta aparece;
// T7 = órbita de 35°), S09 (da cintura para cima atrás da bancada: passa a mão pelo cabelo, acha o fio branco e leva a
// pinça até ele, hesitando; T8 = dolly para frente) e S10 (T9 = push-in até o close do quadro 0: o 1469 É o quadro 0).
// O Palito é 2D (billboard: a cabeça presa a um ponto 3D); pinça, tesourinha, fio, bulbo, linhas, check, espelho e
// bancada são 3D. Coordenadas "em D": relativas ao centro da cabeça, em diâmetros da cabeça, y para baixo (tela).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { lente, quatCam } from "../../kit/banho/base";
import { POSE, PunhoPalito, mixExpr, type ExprPalito } from "../../kit/Palito";
import { Check, LinhasImpacto, Mesa } from "../../kit/pescoco/base";
import { BordaEspelho, CBr, EspelhoPe, Fio3D, Pinca, Tesourinha } from "../../kit/cabelo/branco";
import { AnelImpacto } from "../../kit/pele/bolha";
import { ACHA, ALIVIO, CAB, CALMO, CAM_CLOSE, DW, ESPELHO, HESITA, OLHA, PREOCUPA, SUSTO, CenaPalito, Vinheta, X_CLOSE, Y_CLOSE, camMirada, desprojetar, mundoTela, type Cabeca, type Pal } from "./cena";
import { Rotulo, bat, golpe, graus, mola, sua, useP } from "./comum";
import { B, DURACAO, FPS, LEMBRE_SAI, QI, TRANS, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
type P2 = [number, number];
const mix2 = (a: P2, b: P2, k: number): P2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const add2 = (a: P2, b: P2, k = 1): P2 => [a[0] + b[0] * k, a[1] + b[1] * k];
const nrm = (a: P2): P2 => { const L = Math.hypot(a[0], a[1]) || 1; return [a[0] / L, a[1] / L]; };
const rot2 = (a: P2, g: number): P2 => { const r = graus(g), c = Math.cos(r), s = Math.sin(r); return [a[0] * c - a[1] * s, a[0] * s + a[1] * c]; };
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
const _Z = new THREE.Vector3(0, 0, 1);
/** entrada de plano (1 no corte → 0 com mola 0,8) */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** passos de câmera nas batidas (~2% mais perto por batida, rampa de 18 quadros) */
const passos = (t: number, ts: number[], a = 0.02) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);
const qBill = (h: Cabeca, giro = 0) => quatCam(h.cam).multiply(new THREE.Quaternion().setFromAxisAngle(_Z, giro));
const mundoRel = (h: Cabeca, u: number, v: number, dz = 0): Vec3 => mundoTela(h, h.x + u * h.D, h.y + v * h.D, dz);
/** giro (rad, em torno do eixo da câmera) que leva o +y local na direção de tela d (em D, y para baixo) */
const giroDe = (d: P2) => Math.atan2(-d[0], -d[1]);

// ---------- o cabelo do Palito e o fio branco ----------
/** a raiz do fio branco (na borda da cabeça, em cima à direita) e a direção dele para fora */
export const RAIZ: P2 = [0.44, -0.24];
export const U0: P2 = nrm([0.8, -0.6]);
/** comprimento do fio e onde a pinça prende (a partir da raiz) */
const LF = 0.36, PEGA = 0.12;
/** direção do puxão (para a direita e um pouco para baixo) e do corpo da pinça (da ponta para o punho) */
const DP: P2 = nrm([0.92, 0.38]), DT: P2 = nrm([0.12, 0.99]), LT = 0.4;
/** o ombro direito em D (pose em pé, sem inclinar o tronco): o braço com alvo alcança 1,3 × (0,34 + 0,32) */
const OMBRO: P2 = [0, 0.6], ALC = 1.3 * (0.34 + 0.32) * 0.999;
const alcanca = (p: P2): P2 => { const d = add2(p, OMBRO, -1), L = Math.hypot(d[0], d[1]); return L <= ALC ? p : add2(OMBRO, d, ALC / L); };
/** os fios castanho-escuros do topo da cabeça (raiz no ângulo θ a partir do topo, comprimento, curva) */
const FIOS_CAST = [[-64, 0.15, -1], [-48, 0.17, -1], [-31, 0.16, -1], [-15, 0.18, 1], [12, 0.17, 1], [27, 0.16, 1], [42, 0.15, 1], [52, 0.13, 1]] as const;
const CabeloCastanho: React.FC<{ h: Cabeca; t: number; mexe?: number }> = ({ h, t, mexe = 0 }) => (<g>
  {FIOS_CAST.map(([th, L, cv], i) => {
    const a = graus(th + h.ang), bal = 3 * Math.sin((2 * PI * t) / (98 / 60) + i) + 14 * mexe * Math.sin(PI * i * 0.7 + 6 * mexe), b = graus(th + h.ang + bal);
    const r0 = 0.46, p0: P2 = [r0 * Math.sin(a), -r0 * Math.cos(a)], p1: P2 = [(r0 + L) * Math.sin(b), -(r0 + L) * Math.cos(b)], c: P2 = add2(mix2(p0, p1, 0.5), [Math.cos(b), Math.sin(b)], 0.05 * cv);
    const X = (p: P2) => `${h.x + p[0] * h.D} ${h.y + p[1] * h.D}`;
    return <path key={i} d={`M ${X(p0)} Q ${X(c)} ${X(p1)}`} fill="none" stroke={CBr.castanho} strokeWidth={Math.max(5, 0.02 * h.D)} strokeLinecap="round" />;
  })}
</g>);
/** o fio branco preso à cabeça (sem a pinça), da raiz para fora, com um balanço leve e o corte da tesourinha */
const fioPreso = (h: Cabeca, t: number, ate = LF, de = 0, queda: [number, number, number] = [0, 0, 0]): Vec3[] => {
  const raiz = rot2(RAIZ, h.ang), u = rot2(U0, h.ang + 3 * Math.sin((2 * PI * t) / (70 / 60))), n: P2 = [-u[1], u[0]];
  return Array.from({ length: 6 }, (_, i) => { const s = mix(de, ate, i / 5), cv = 0.05 * (s / LF) ** 2; const p = add2(add2(raiz, u, s), n, -cv); const pq = rot2(add2(p, raiz, -1), queda[2]); return mundoRel(h, raiz[0] + pq[0] + queda[0], raiz[1] + pq[1] + queda[1], 0.02); });
};

// =====================================================================================================================
// O ESTADO DO GANCHO (S01 e S10) em função de t01 (s desde o quadro 0). A S10 chama a mesma função com
// t01 = (f − 1469)/60: o quadro 1469 dá EXATAMENTE o quadro 0. Efeitos periódicos: 30 e 70 quadros (dividem 1470).
// =====================================================================================================================
const T01 = TS(2);
const FIM01 = (DURACAO - 1) / FPS;
const em10 = (t: number) => t - FIM01;
export const zoomGancho = (t01: number) => 1 + 0.05 * sua(t01, 0, T01);
export const estadoGancho = (t01: number) => {
  const b = B.s01, s = B.s10, prende = em10(s.prende), puxa = em10(s.puxa), sai = em10(s.sai);
  // a pinça: chega aberta, fecha no fio (prende), puxa (o fio estica) e arranca (sai); o fio sai inteiro em 0,40
  const chega = sua(t01, prende - 0.4, prende), abre = 1 - bat(t01, prende, 10);
  const pa = 0.025 * sua(t01, puxa, puxa + 0.25) + 0.035 * bat(t01, sai, 14) + 0.06 * sua(t01, 0, b.sai);
  const ext = Math.max(0, pa - 0.025 * sua(t01, puxa, puxa + 0.25)), bulbo = c01(ext / 0.02);
  const desce = 0.06 * sua(t01, b.desce, b.desce + 0.4);
  const hes = (1 - chega) * 0.012 * Math.sin((2 * PI * t01) / 0.5);
  const grip0 = add2(RAIZ, U0, PEGA), espera = add2(grip0, [0.05, 0.07], 1 - chega);
  let P: P2 = add2(add2(espera, DP, pa), [hes, desce]);
  let F = alcanca(add2(P, DT, LT)); P = add2(F, DT, -LT);
  // o fio: antes de sair a raiz fica na cabeça; depois sai com o bulbo e, a partir de 0,40, balança pendurado na pinça
  const solta = mola(t01, b.sai, 0.9, 0.35), giro = 126.87 * solta + 4 * Math.sin((2 * PI * t01) / 0.5) * c01((t01 - b.sai) / 0.3);
  const u = rot2(nrm(add2(P, add2(RAIZ, DP, ext), -1)), giro);
  const R: P2 = add2(P, u, -PEGA), Fl: P2 = add2(P, u, LF - PEGA);
  // a expressão: hesita → tenso (prende) → susto e dor (puxa) → olha o fio (0,80) → preocupado (1,60) → espelho (2,45)
  let expr: ExprPalito = mixExpr(HESITA, SUSTO, 0.45 * bat(t01, prende, 14));
  expr = mixExpr(expr, SUSTO, bat(t01, puxa, 14));
  expr = mixExpr(expr, OLHA, bat(t01, b.olha, 16));
  expr = mixExpr(expr, PREOCUPA, bat(t01, b.franze, 16));
  expr = mixExpr(expr, ESPELHO, bat(t01, b.espelho, 16));
  const cab = -4 * golpe(t01, sai, 0.12, 0.9);
  // as linhas de impacto: saltam no arranco da S10 (24,04 s) e no quadro 0 dão o "pop"; abrem e somem em 1,20
  const lsai = mola(t01, sai, 0.34, 0.7), pop = Math.exp(-((t01 / 0.11) ** 2)), vib = 0.05 * Math.sin((2 * PI * t01) / 0.5);
  const labre = sua(t01, b.abre, b.abre + 0.5);
  const linhas = { op: c01(lsai * 1.4) * (1 - labre), r0: 0.07 + 0.08 * labre + 0.015 * pop, L: (0.15 + 0.04 * pop + 0.4 * vib) * c01(lsai) * (1 + 0.25 * labre), giro: 8 * labre };
  return { t: t01, fase: t01 * FPS, expr, cab, P, F, abre, R, Fl, bulbo, linhas, puxando: sua(t01, puxa, puxa + 0.25) };
};
export type Gancho = ReturnType<typeof estadoGancho>;
/** a borda do espelho presa à câmera (estamos "no espelho"): barra prateada na esquerda do quadro */
const Borda: React.FC<{ cam: Cam; k: string; brilho?: number }> = ({ cam, k, brilho = 0 }) => {
  const prof = 0.4, ppm = 1920 / (2 * prof * Math.tan(((cam.fov ?? 40) * PI) / 360));
  return <BordaEspelho p={desprojetar(cam, 20, 960, prof)} q={quatCam(cam)} w={46 / ppm} h={2400 / ppm} k={k} brilho={brilho} />;
};
const BANCADA = { p: [0, 0, 0.36] as Vec3, w: 1.7, d: 0.5, h: 0.42 };
const Bancada: React.FC = () => <Mesa p={BANCADA.p} w={BANCADA.w} d={BANCADA.d} h={BANCADA.h} />;
/** pinça na mão (ponta em P, punho em F; tudo em D) */
const PincaNaMao: React.FC<{ h: Cabeca; P: P2; F: P2; abre: number; k: string; brilho?: number }> = ({ h, P, F, abre, k, brilho = 0 }) => {
  const d = nrm(add2(F, P, -1)), L = (Math.hypot(F[0] - P[0], F[1] - P[1]) + 0.05) * DW;
  return <Pinca p={mundoRel(h, P[0], P[1], 0.03)} q={qBill(h, giroDe(d))} L={L} abre={abre} k={k} brilho={brilho} />;
};
/** o punho por cima da pinça (camada de cima) */
const PunhoTopo: React.FC<{ h: Cabeca; F: P2 }> = ({ h, F }) => <PunhoPalito x={h.x + F[0] * h.D} y={h.y + F[1] * h.D} r={Math.max(23, 0.075 * h.D)} ang={Math.atan2(F[0] - OMBRO[0], F[1] - OMBRO[1])} />;
const CenaGancho: React.FC<{ cam: Cam; g: Gancho; f: number; borda?: boolean }> = ({ cam, g, borda = true }) => {
  const pal: Pal = { cab: CAB, expr: g.expr, pose: { ...POSE.emPe, cab: g.cab }, punho: "D", cotD: 1, alvoD: g.F, semente: 0.2 };
  return (<CenaPalito cam={cam} t={g.t} fase={g.fase} pal={pal} alvo={CAB}
    meio={(h) => <CabeloCastanho h={h} t={g.t} />}
    frente={(h) => { const L = g.linhas, raiz = rot2(RAIZ, h.ang), ptsFio: Vec3[] = [0, 0.25, 0.5, 0.75, 1].map((k) => { const p = mix2(g.R, g.Fl, k); return mundoRel(h, p[0], p[1], 0.025); });
      return <>
        <Bancada />
        {borda ? <Borda cam={cam} k="gan" /> : null}
        <Fio3D pts={ptsFio} r={0.0075 * DW} cor={CBr.branco} k="gan" bulbo={g.bulbo} rb={0.05 * DW} emis={0.45} />
        <PincaNaMao h={h} P={g.P} F={g.F} abre={g.abre} k="gan" brilho={0.3 * g.puxando} />
        <LinhasImpacto p={mundoRel(h, raiz[0], raiz[1], 0.04)} q={qBill(h, graus(g.linhas.giro))} angs={[-55, -15, 62]} r0={L.r0 * DW} L={L.L * DW} esp={0.03 * DW} op={L.op} k="gan" cor={CBr.mant} />
      </>; }}
    topo={(h) => <PunhoTopo h={h} F={g.F} />} />);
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
/** o Palito inteiro (S08): cabeça ~252 px em y 815 (topo do tufo ≥ 620, pés ≤ 1340: legenda em 1380–1490) */
export const D_L = 252, Y_L = 815;

// =====================================================================================================================
// S08 — cortar com a tesourinha: o Palito inteiro, em frente ao espelho de pé, leva a tesourinha (mão direita) até o fio
// branco e corta rente, sem puxar; o fio cortado cai devagar (a raiz fica) e o check menta aparece; ele sorri aliviado.
// T7 = órbita de 35° em volta do Palito.
// =====================================================================================================================
export const cab08 = (t: number): Vec3 => [CAB[0] - 0.35 * (1 - mola(t, B.s08.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam08 = (f: number): Cam => {
  const t = f / FPS, b = B.s08, en = entra(f, 8, b.entra), k = kTrans("T7", f), pre = sstF(f, QI(8), TRANS.T7.a);
  return camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.aproxima, b.corta, b.cai])), -16 + 11 * pre + 24 * k, 8, 28, mix(560, 520, k), Y_L);
};
const ESPELHO_PE = { p: [-0.95, 0, -0.45] as Vec3, rotY: 0.55, w: 0.72, h: 1.25 };
export const S08: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  const ap = sua(t, b.aproxima - 0.1, b.aproxima + 0.35), corta = bat(t, b.corta, 10), sorri = bat(t, b.sorri, 16);
  let expr = mixExpr(ESPELHO, CALMO, sua(t, b.entra, b.entra + 0.3)); expr = mixExpr(expr, ALIVIO, sorri);
  const pal: Pal = { cab: cab08(t), expr, pose: { ...POSE.emPe, cab: 4 * ap * (1 - sorri) }, punho: "D", semente: 0.5 };
  // a tesourinha: o punho sobe até o lado da cabeça; as lâminas apontam para a raiz; abre → fecha no corte
  const mao: P2 = alcanca(mix2([0.42, 1.05], [0.6, 0.08], ap));
  const abreT = mix(0.08, 0.42, sua(t, b.aproxima, b.aproxima + 0.3)) * (1 - corta) + 0.03 * corta + 0.25 * sua(t, b.cai + 0.2, b.cai + 0.5);
  const caiK = c01((t - b.corta - 0.05) / 1.2), queda: [number, number, number] = [0.05 * caiK, 0.42 * caiK * caiK + 0.05 * caiK, 70 * sua(t, b.corta, b.corta + 1.3)];
  const chk = bat(t, b.cai + 0.04, 20);
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} alvo={CAB} palFn={() => ({ ...pal, alvoD: mao })}
      fundo={<EspelhoPe p={ESPELHO_PE.p} rotY={ESPELHO_PE.rotY} w={ESPELHO_PE.w} h={ESPELHO_PE.h} k="s08" brilho={0.4 * golpe(t, b.entra, 0.15, 0.5)} />}
      meio={(h) => <CabeloCastanho h={h} t={t} />}
      frente={(h) => { const raiz = rot2(RAIZ, h.ang), corteP = add2(raiz, rot2(U0, h.ang), 0.035), dirL = nrm(add2(corteP, mao, -1)), piv = add2(corteP, dirL, -0.2);
        return <>
          {corta < 0.5 ? <Fio3D pts={fioPreso(h, t)} r={0.009 * DW} cor={CBr.branco} k="s08a" emis={0.45} /> : <>
            <Fio3D pts={fioPreso(h, t, 0.035)} r={0.009 * DW} cor={CBr.branco} k="s08b" emis={0.45} />
            <Fio3D pts={fioPreso(h, t, LF, 0.04, queda)} r={0.009 * DW} cor={CBr.branco} k="s08c" emis={0.45} />
          </>}
          <Tesourinha p={mundoRel(h, piv[0], piv[1], 0.05)} q={qBill(h, giroDe([-dirL[0], -dirL[1]]))} s={0.27 * DW * c01(ap * 1.5 + 0.0001)} abre={abreT} k="s08" brilho={golpe(t, b.corta, 0.1, 0.4)} />
          <AnelImpacto p={mundoRel(h, corteP[0], corteP[1], 0.03)} n={[0, 0, 1]} k={c01((t - b.corta) / 0.6)} R={0.12 * DW} kk="s08c" cor={CBr.menta} />
          <Check p={mundoRel(h, 1.15, -0.55, 0.05)} q={qBill(h)} s={0.22 * DW} k={chk} kk="s08" />
          <AnelImpacto p={mundoRel(h, 1.15, -0.55, 0.05)} n={[0, 0, 1]} k={c01((t - b.cai) / 0.6)} R={0.4 * DW} kk="s08k" cor={CBr.menta} />
        </>; }}
      topo={(h) => <PunhoTopo h={h} F={mao} />} />
    <Vinheta />
    <Rotulo t={t} em={b.corta} texto="CORTE COM A TESOURINHA" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — achando um cabelo branco: o Palito da cintura para cima atrás da bancada, de frente para o espelho (a borda
// aparece na esquerda): a mão esquerda passa pelo cabelo, ele acha o fio branco (o fio acende) e a mão direita sobe com
// a pinça até o fio, hesitando. T8 = dolly para frente em direção ao rosto.
// =====================================================================================================================
export const cab09 = (t: number): Vec3 => [CAB[0] - 0.3 * (1 - mola(t, B.s09.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam09 = (f: number): Cam => {
  const t = f / FPS, b = B.s09, en = entra(f, 9, b.entra), k = kTrans("T8", f), pre = sstF(f, QI(9), TRANS.T8.a);
  return camPal(CAB, mix(mix(300, 318, pre), 362, k) * (1 - 0.07 * en) * (1 + passos(t, [b.acha, b.pinca])), 6 - 2 * pre, 8, 35, mix(500, 480, k), mix(800, 805, k));
};
const REPOUSO_E: P2 = [-0.3, 1.22], LADO_E: P2 = [-0.5, -0.02];
export const S09: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f);
  const sobeE = sua(t, b.acha - 0.2, b.acha + 0.05) * (1 - sua(t, b.t8 - 0.05, b.t8 + 0.3)), esfrega = Math.sin((2 * PI * (t - b.acha)) / 0.5) * sua(t, b.acha, b.acha + 0.1) * (1 - sua(t, b.pinca, b.pinca + 0.2));
  const acende = sua(t, b.acha + 0.1, b.acha + 0.3);
  let expr = mixExpr(ESPELHO, ACHA, bat(t, b.acha + 0.12, 16)); expr = mixExpr(expr, HESITA, bat(t, b.hesita, 16));
  const pal: Pal = { cab: cab09(t), expr, pose: { ...POSE.emPe, cab: -6 * sobeE }, punho: "D", cotE: 1, cotD: 1, forma: { E: "palma" }, semente: 0.7 };
  // a pinça: sobe de trás da bancada até perto do fio, aberta, e hesita
  const sobe = sua(t, b.pinca - 0.05, b.pinca + 0.35), hes = 0.012 * Math.sin((2 * PI * t) / 0.5) * sua(t, b.hesita - 0.1, b.hesita + 0.1);
  const espera = add2(add2(RAIZ, U0, PEGA), [0.05, 0.07]);
  let P: P2 = add2(mix2(add2(espera, [0.12, 1.2]), espera, sobe), [hes, 0]);
  const F = alcanca(add2(P, DT, LT)); P = add2(F, DT, -LT);
  const maoE: P2 = mix2(REPOUSO_E, add2(LADO_E, [0.03 * esfrega, 0.06 * esfrega]), sobeE);
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} alvo={CAB} palFn={() => ({ ...pal, alvoE: maoE, alvoD: F })}
      meio={(h) => <CabeloCastanho h={h} t={t} mexe={0.4 * sobeE * Math.abs(esfrega)} />}
      frente={(h) => <>
        <Bancada />
        <Borda cam={cam} k="s09" />
        <Fio3D pts={fioPreso(h, t)} r={0.0075 * DW} cor={CBr.branco} k="s09" emis={0.45 + 0.5 * acende * (1 - 0.5 * sobe)} />
        <AnelImpacto p={mundoRel(h, rot2(RAIZ, h.ang)[0] + 0.08, rot2(RAIZ, h.ang)[1] - 0.06, 0.03)} n={[0, 0, 1]} k={c01((t - b.acha - 0.1) / 0.6)} R={0.18 * DW} kk="s09a" cor={CBr.mant} />
        <PincaNaMao h={h} P={P} F={F} abre={1} k="s09" brilho={0.4 * golpe(t, b.pinca + 0.3, 0.12, 0.5)} />
      </>}
      topo={(h) => <PunhoTopo h={h} F={F} />} />
    <Vinheta />
    <Rotulo t={t} em={b.acha} texto="LEMBRE:" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — volta ao arranco do quadro 0: T9 = push-in até o close do quadro 0; a pinça prende o fio, o braço puxa (careta
// de susto), o fio sai com o bulbo e as linhas de impacto saltam; o gancho volta cheio. Tudo = estadoGancho(f − 1469).
// =====================================================================================================================
const CAM_MEIO10 = () => camPal(CAB, 362, 4, 8, 35, 480, 805);
export const cam10 = (f: number): Cam => {
  const k = kTrans("T9", f), t = f / FPS, en = 1 - mola(t - TS(10), 0, 0.5);
  if (k >= 1) return CAM_CLOSE;
  const a = camPal(CAB, 362 * (1 + 0.04 * (1 - en)), 4, 8, 35, 480, 805), c = CAM_CLOSE;
  return { pos: lerp3(a.pos, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
export const S10: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(10), cam = cam10(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  return (<AbsoluteFill style={{ transform: `scale(${zoomGancho(t01)})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaGancho cam={cam} g={g} f={f} />
    <Vinheta />
    <Rotulo t={t} em={B.s09.acha} texto="LEMBRE:" tom="menta" ate={LEMBRE_SAI} mostra={txt} />
  </AbsoluteFill>);
};
void CAM_MEIO10; void X_CLOSE;
export { CAM_CLOSE };
