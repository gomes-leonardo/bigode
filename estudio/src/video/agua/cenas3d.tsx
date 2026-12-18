// Cenas 3D sem o Palito do Short "água no ouvido": S02 (a água presa no canal pela película da tensão superficial, T1 =
// a câmera mergulha pela orelha), S03 (o cotonete empurra a água e a cera para dentro, T2 = travelling lateral), S04 (a
// ponta raspa a parede: dois arranhões coral, T3 = dolly para a parede), S05 (o canal úmido e as bactérias que se
// dividem, T4 = órbita de 40°, zoom-punch único no corte) e S06 (otite de nadador: véu coral e parede inchada, T5 =
// push-in pelo canal estreitando).
// MUNDO: a orelha de vidro de frente para +z com a boca do canal em (0, 0, 0); o canal (kit ouvido, eixo local +x) vai
// para −z (grupo girado 90° em y: local (x, y, z) → mundo (z, y, −x)). Câmeras = funções fechadas do quadro (camNN),
// conferidas em scripts/agua_checa.mts (≤ 90 °/s e ≤ 3 m/s).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { AnelImpacto } from "../../kit/pele/bolha";
import { Halo3D } from "../../kit/sono/base";
import { ARR, BactDivide, CO, CanalCorte, Cotonete, ENTRADA, ESCALA_CANAL, OrelhaVidro, canalParede, canalPt, canalTan, type CanalEstado } from "../../kit/ouvido/base";
import { Bokeh, CenaBo, Vinheta } from "./cena";
import { Rotulo, bat, camMM, golpe, graus, mola, sua, useP } from "./comum";
import { B, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (para a checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: ESCALA_CANAL, 3: ESCALA_CANAL, 4: ESCALA_CANAL, 5: ESCALA_CANAL, 6: ESCALA_CANAL };
/** local do canal → mundo (rotação de 90° em y) */
export const L2W = (v: Vec3): Vec3 => [v[2], v[1], -v[0]];
export const cPt = (u: number, est = 0) => L2W(canalPt(u, est));
export const cPar = (u: number, a: number, fr = 1, est = 0, inc = 0) => L2W(canalParede(u, a, fr, est, inc));
const ROT_CANAL: Vec3 = [0, PI / 2, 0];
const S_OR = 4.2;
const P_OR: Vec3 = [-ENTRADA[0] * S_OR, -ENTRADA[1] * S_OR, -0.05 * S_OR + 0.03];
/** entrada de plano: a câmera chega 6–8% mais perto com mola (0,8 de amortecimento) — nada parado no corte */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** passos de câmera nas batidas: a cada batida a câmera chega ~3% mais perto (rampa de 18 quadros, sem volta) */
const passos = (t: number, ts: number[], a = 0.03) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
/** câmera numa esfera em volta de c (yaw 0 = em +z; + gira para +x) */
const orb = (c: Vec3, r: number, yaw: number, el: number, mm: number): Cam => camMM([c[0] + r * Math.sin(yaw) * Math.cos(el), c[1] + r * Math.sin(el), c[2] + r * Math.cos(yaw) * Math.cos(el)], c, mm);
const catmull = (P: Vec3[], k: number): Vec3 => { const n = P.length - 1, x = c01(k) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)]; return [0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u * u * u)) as Vec3; };

/** o cenário comum: a orelha (por fora), o canal em corte com o tímpano e o corte da cabeça */
const Ouvido: React.FC<{ e: CanalEstado; k: string; boca?: number; orelhaOp?: number }> = ({ e, k, boca = 1, orelhaOp = 0.9 }) => (<>
  <CanalCorte e={e} k={k} rot={ROT_CANAL} orelha={false} />
  <OrelhaVidro p={P_OR} s={S_OR} lado={1} k={`or${k}`} op={orelhaOp} boca={boca} />
</>);

// =====================================================================================================================
// S02 — a água presa: a bolha de água azul-piscina parada no canal, a película azul-clara esticada entre as paredes
// segura a água; setas finas puxam para dentro. T1 = mergulho pela boca da orelha e órbita de 35° dentro do canal.
// =====================================================================================================================
export const AG = { u0: 0.3, u1: 0.62 } as const;
const C2a = { c: [0.15, 0.1, -1.35] as Vec3, r: 7.4, yaw: graus(40), el: graus(12) };
export const cam02 = (f: number): Cam => {
  const pre = sstF(f, QI(2), TRANS_A(1)), k = kTrans("T1", f), en = entra(f, 2, B.s02.entra), t = f / FPS, pa = passos(t, [B.s02.balanca, B.s02.estica], 0.03);
  const yaw = C2a.yaw - graus(12) * pre, r = C2a.r * (1 + 0.07 * en) * (1 - pa);
  const A = orb(C2a.c, r, yaw, C2a.el, 35);
  if (k <= 0) return A;
  // o mergulho: A → em frente da boca → dentro do canal (órbita de 35° em volta do eixo, olhando a película)
  const ang = graus(35) * c01((k - 0.45) / 0.55), uc = 0.1, ax = cPt(uc), tg = L2W(canalTan(uc)), off: Vec3 = L2W([0, 0.1 * Math.cos(ang + 1.2), 0.1 * Math.sin(ang + 1.2)]);
  const Pin = add(ax, off), Bc: Vec3 = [0.2, 0.3, 2.2];
  const pos = catmull([A.pos, add(Bc, [0.8, 0.25, 1.0]), Bc, add(cPt(-0.02), [0, 0.02, 0.1]), Pin], k);
  // a direção de visão gira por slerp (taxa controlada: ≤ 90 °/s) da mirada de fora até a mirada ao longo do canal
  const alvoIn = add(cPt(AG.u0 - 0.02), L2W([0, 0.04 * Math.sin(ang), 0])), d0 = new THREE.Vector3(...A.alvo).sub(new THREE.Vector3(...A.pos)).normalize(), d1 = new THREE.Vector3(...alvoIn).sub(new THREE.Vector3(...Pin)).normalize();
  const qd = new THREE.Quaternion().setFromUnitVectors(d0, d1), qk = new THREE.Quaternion().slerp(qd, k), dd = d0.clone().applyQuaternion(qk);
  const alvo: Vec3 = [pos[0] + dd.x, pos[1] + dd.y, pos[2] + dd.z];
  void tg;
  return { pos, alvo, fov: mix(A.fov ?? 40, 2 * Math.atan(18 / 24) * 180 / PI, c01((k - 0.5) / 0.5)), rolagem: graus(12) * c01((k - 0.5) / 0.5) };
};
const TRANS_A = (n: number) => (n === 1 ? 229 : 0);
export const estado02 = (t: number): CanalEstado => {
  const b = B.s02;
  const bal = golpe(t, b.balanca, 0.1, 0.6) + 0.7 * golpe(t, b.balanca2, 0.1, 0.5) + 0.25;
  return {
    t, agua: { u0: AG.u0, u1: AG.u1, balanca: bal, brilho: 0.35 + 0.25 * golpe(t, b.estica, 0.15, 0.5) },
    pelicula: 0.25 + 0.75 * bat(t, b.estica, 18), peliTreme: 0.25 + golpe(t, b.treme, 0.08, 0.5) + 0.5 * golpe(t, b.balanca2, 0.08, 0.4),
    setas: sua(t, b.setas, b.setas + 0.45), cera: { u: 0.47, k: 1 },
  };
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), e = estado02(t), k = kTrans("T1", f);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0, -1.4]} area={3.5}>
      <Bokeh c={[0, 0, -1.4]} fase={f} esc={0.9} />
      <Ouvido e={e} k="s02" boca={1 - c01((k - 0.5) / 0.15)} orelhaOp={0.9 - 0.4 * c01((k - 0.55) / 0.2)} />
      <AnelImpacto p={cPt(AG.u0 - 0.01)} n={L2W([-1, 0, 0])} k={c01((t - b.estica) / 0.6)} R={0.42} kk="s02" cor={CO.claro} />
      <AnelImpacto p={cPt(AG.u0 - 0.01)} n={L2W([-1, 0, 0])} k={c01((t - b.treme) / 0.6)} R={0.42} kk="s02b" cor={CO.claro} />
      {/* 4,48 s (T1): a boca da orelha acende — anel azul-claro grande e brilho saindo da entrada do canal */}
      <AnelImpacto p={cPt(-0.03)} n={[0, 0, 1]} k={c01((t - b.acende) / 0.7)} R={1.05} kk="s02c" cor={CO.claro} />
      <Halo3D p={cPt(0.02)} r={1.3} cor={CO.claro} a={0.7 * golpe(t, b.acende, 6 / FPS, 0.5)} k="s02h" />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="PRESA PELA TENSÃO SUPERFICIAL" tom="claro" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — o empurrão: o cotonete entra pela boca e empurra a água presa e a cera para dentro até perto do tímpano; o
// rastro coral marca o caminho (T2 = travelling lateral acompanhando o cotonete)
// =====================================================================================================================
/** a ponta do cotonete ao longo do canal (u; negativo = fora) */
export const ponta03 = (t: number) => { const b = B.s03; return mix(-1.25, AG.u0 - 0.075, mola(t, b.entra - 0.05, 0.55, 0.85)) + (AG.u0 + 0.36 - (AG.u0 - 0.075)) * sua(t, b.empurra, b.para) - 0.32 * sua(t, b.recua, b.recua + 0.5); };
export const estado03 = (t: number): CanalEstado => {
  const b = B.s03, emp = sua(t, b.empurra, b.para), du = 0.36 * emp;
  return {
    t, agua: { u0: AG.u0 + du, u1: Math.min(0.97, AG.u1 + 0.35 * emp), balanca: 0.3 + golpe(t, b.encosta, 0.08, 0.4) + golpe(t, b.para, 0.08, 0.5), brilho: 0.35 },
    pelicula: 1 - 0.6 * emp, peliTreme: golpe(t, b.encosta, 0.08, 0.5), cera: { u: 0.47 + 0.42 * sua(t, b.empurra + 0.05, b.para), k: 1 },
    rastro: { u0: 0.04, u1: AG.u0 + 0.33, k: sua(t, b.empurra, b.para) }, timpano: golpe(t, b.para, 0.1, 0.6),
  };
};
export const cam03 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T2", f), en = entra(f, 3, B.s03.entra), pre = sstF(f, QI(3), 391), pa = passos(t, [B.s03.encosta, B.s03.empurra], 0.025);
  const z = mix(mix(-0.55, -0.85, pre), -2.15, k), d = 4.4 * (1 + 0.07 * en) * (1 - pa);
  return camMM([d, 0.55 + 0.2 * (1 - k), z + 0.9], [0, 0.0, z], 35);
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f), e = estado03(t), u = ponta03(t), tp = cPt(u), dir = L2W(canalTan(Math.max(0.001, Math.min(0.999, u))).map((x) => -x) as Vec3);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0, -1.4]} area={3.5}>
      <Bokeh c={[0, 0, -1.4]} fase={f} esc={0.9} />
      <Ouvido e={e} k="s03" />
      <Cotonete p={tp} dir={u < 0.02 ? [0, 0.12, 1] : dir} L={5.2} k="s03" contorno={0.55 + 0.3 * Math.sin((2 * PI * f) / 30) + 0.5 * golpe(t, b.empurra, 0.1, 0.5)} duasPontas={false} />
      <AnelImpacto p={cPt(AG.u0 - 0.03)} n={L2W([-1, 0, 0])} k={c01((t - b.encosta) / 0.6)} R={0.42} kk="s03" cor={CO.coral} />
      <AnelImpacto p={cPt(0.93)} n={L2W([-1, 0, 0])} k={c01((t - b.para) / 0.6)} R={0.5} kk="s03b" cor={CO.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="EMPURRA PRA DENTRO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — o arranhão: macro da parede (camada fininha de vidro pêssego); a ponta do cotonete raspa e deixa dois riscos
// coral que acendem e pulsam (T3 = dolly lento para a parede arranhada)
// =====================================================================================================================
const UA = 0.555, AA = 2.05;
export const cam04 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T3", f), en = entra(f, 4, B.s04.entra), pre = sstF(f, QI(4), 544), pa = passos(t, [B.s04.raspa], 0.03);
  const fr = mix(mix(5.6, 5.1, pre), 3.2, k) * (1 + 0.08 * en) * (1 - pa);
  const alvo = cPar(UA, AA, 0.9), pos = add(cPar(UA, AA, fr), [0, 0.35 - 0.12 * k, 0.15]);
  return camMM(pos, alvo, 40);
};
/** a ponta: entra, raspa ao longo do 1º e do 2º arranhão e sai de quadro */
export const ponta04 = (t: number): { p: Vec3; dir: Vec3; s: number } => {
  // 1º arranhão → desliza (12 quadros, afastando da parede) até o começo do 2º → 2º arranhão: sem salto de posição
  const b = B.s04, r1 = sua(t, b.raspa - 0.05, b.raspa + 0.3), tr = sua(t, b.raspa + 0.3, b.raspa + 0.3 + 12 / FPS), r2 = sua(t, b.raspa + 0.3 + 12 / FPS, b.t3 + 0.3), sai = sua(t, b.sai, b.sai + 0.2);
  const a = ARR[0], c = ARR[1], q = (pts: [number, number][], k: number) => { const x = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), u = x - i; return [mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u)]; };
  const qa = q(a, r1), qc = q(c, r2), u1 = mix(qa[0], qc[0], tr), a1 = mix(qa[1], qc[1], tr), p0 = cPar(u1, a1, 0.62 - 0.12 * Math.sin(PI * tr)), fora = cPt(-0.4);
  const p = lerp3(lerp3(add(cPt(0.3), [0, 0.1, 0.0]), p0, mola(t, b.entra - 0.05, 0.45)), fora, sai);
  return { p, dir: L2W([-1, 0.12, -0.15]), s: 1 };
};
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f);
  const arr = 0.55 * sua(t, b.raspa, b.t3 + 0.3) + 0.45 * bat(t, b.arranhoes, 14);
  const e: CanalEstado = { t, agua: { u0: AG.u0 + 0.36, u1: 0.97, balanca: 0.3, brilho: 0.35 }, pelicula: 0.4, cera: { u: 0.89, k: 1 }, arranhoes: arr, arrPulso: golpe(t, b.arranhoes, 0.12, 0.4) + golpe(t, b.texto, 0.1, 0.4) + 0.3 * (0.5 + 0.5 * Math.sin((2 * PI * f) / 30)) * c01((t - b.arranhoes) / 0.3) };
  const pt = ponta04(t);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={cPt(UA)} area={2.5}>
      <Bokeh c={[0, 0, -1.4]} fase={f} esc={0.9} />
      <Ouvido e={e} k="s04" />
      <Cotonete p={pt.p} dir={pt.dir} L={3.2} k="s04" contorno={0.5 + 0.4 * golpe(t, b.raspa, 0.08, 0.4)} duasPontas={false} s={pt.s} />
      <AnelImpacto p={cPar(0.52, 1.85, 0.99)} n={L2W([0, -0.4, 1])} k={c01((t - b.raspa) / 0.6)} R={0.16} kk="s04" cor={CO.coral} />
      <AnelImpacto p={cPar(0.56, 2.1, 0.99)} n={L2W([0, -0.4, 1])} k={c01((t - b.arranhoes) / 0.6)} R={0.22} kk="s04b" cor={CO.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="PODE ARRANHAR A PELE" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — o canal úmido (maquete vista de lado): a água parada no fundo, o brilho úmido se espalha; as bactérias
// entram pela orelha e se dividem perto da água e dos arranhões (T4 = órbita de 40° em volta do canal úmido)
// =====================================================================================================================
const C5 = { c: [0.4, 0.05, -1.45] as Vec3, r: 6.6 };
export const cam05 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T4", f), en = entra(f, 5, B.s05.entra), pre = sstF(f, QI(5), 705), pa = passos(t, [B.s05.balanca, B.s05.umido, B.s05.bact, B.s05.divide1], 0.025);
  const yaw = graus(mix(mix(78, 72, pre), 32, k)), el = graus(mix(14, 22, k));
  return orb(C5.c, C5.r * (1 + 0.09 * en) * (1 - pa), yaw, el, 35);
};
/** as bactérias: chegam de fora, entram pela boca e vão até o alvo (u, ângulo na parede); dividem em `td` */
const BAC5 = [
  { u: 0.74, a: 0.6, td: B.s05.divide1, te: 0.0 }, { u: 0.82, a: 2.4, td: B.s05.divide1 + 0.12, te: 0.1 }, { u: 0.7, a: -1.6, td: B.s05.divide1 + 0.24, te: 0.2 },
  { u: 0.55, a: 1.95, td: B.s05.divide2, te: 0.15 }, { u: 0.6, a: 2.3, td: B.s05.divide2 + 0.12, te: 0.27 }, { u: 0.5, a: 1.5, td: B.s05.divide2 + 0.22, te: 0.35 },
];
export const bact05 = (i: number, t: number) => {
  const q = BAC5[i], te = B.s05.bact + q.te, ch = sua(t, te, te + 0.55), dentro = sua(t, te + 0.35, te + 1.0);
  const fora: Vec3 = [0.8 + 0.35 * Math.sin(i * 2.3), 0.5 + 0.3 * Math.cos(i * 1.7), 3.2 + 0.4 * i], boca = cPt(-0.05), alvo = cPar(q.u, q.a, 0.72);
  let p = lerp3(fora, boca, ch); p = lerp3(p, alvo, dentro);
  const w = 0.02 * Math.sin(t * 7 + i);
  return { p: add(p, [w, w, 0]), s: 0.55 * mola(t, te - 0.05, 0.4) * (1 - 0.0 * dentro), div: bat(t, q.td, 20), dir: L2W([1, 0.2 * Math.sin(i), 0.3 * Math.cos(i)]) };
};
export const estado05 = (t: number): CanalEstado => {
  const b = B.s05;
  return { t, agua: { u0: AG.u0 + 0.36, u1: 0.97, balanca: 0.3 + golpe(t, b.balanca, 0.1, 0.6), brilho: 0.4 + 0.3 * golpe(t, b.balanca, 0.12, 0.5) }, pelicula: 0.35, cera: { u: 0.89, k: 1 }, arranhoes: 1, arrPulso: 0.2 + 0.4 * golpe(t, b.divide2, 0.1, 0.5), umido: 0.18 + 0.82 * sua(t, b.umido, b.umido + 0.7) };
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), e = estado05(t);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0, -1.4]} area={3.5}>
      <Bokeh c={[0, 0, -1.4]} fase={f} esc={0.9} />
      <Ouvido e={e} k="s05" />
      {BAC5.map((_, i) => { const q = bact05(i, t); return <BactDivide key={i} p={q.p} dir={q.dir} s={q.s} div={q.div} mexe={Math.sin(t * 9 + i)} k={`b5${i}`} />; })}
      <Halo3D p={cPt(0.8)} r={1.6} cor={CO.claro} a={0.25 * sua(t, b.umido, b.umido + 0.7)} k="s05u" />
      <AnelImpacto p={cPt(0.75)} n={L2W([0, 0, 1])} k={c01((t - b.divide1) / 0.6)} R={0.6} kk="s05" cor={CO.coral} />
      <AnelImpacto p={cPt(0.56)} n={L2W([0, 0, 1])} k={c01((t - b.divide2) / 0.6)} R={0.6} kk="s05b" cor={CO.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="PERFEITO PARA BACTÉRIAS" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — a otite de nadador (risco): a parede fica vermelha (véu coral de borda macia) e incha para dentro, estreitando
// o tubo; as bactérias ficam na parede inchada (T5 = push-in lento pelo canal estreitando)
// =====================================================================================================================
export const cam06 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T5", f), en = entra(f, 6, B.s06.entra), pre = sstF(f, QI(6), 880), pa = passos(t, [B.s06.veu], 0.03);
  const kk = 0.15 * pre + 0.85 * k, d = (1 + 0.07 * en) * (1 - pa);
  const alvo = lerp3(cPt(0.45), cPt(0.62), kk), dir: Vec3 = [0.62, 0.42, 0.66], dist = mix(5.0, 2.7, kk) * d;
  return camMM(add(alvo, dir, dist), alvo, 35);
};
const BAC6 = [{ u: 0.5, a: 0.4 }, { u: 0.58, a: 1.9 }, { u: 0.64, a: -0.9 }, { u: 0.72, a: 2.6 }, { u: 0.55, a: 3.6 }, { u: 0.8, a: 1.2 }];
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f);
  const inc = sua(t, b.incha, b.incha + 0.55), pul = golpe(t, b.pulsa, 0.12, 0.45) * 1.5 + 0.35 * inc * (0.5 + 0.5 * Math.sin((2 * PI * f) / 30));
  const e: CanalEstado = { t, agua: { u0: AG.u0 + 0.36, u1: 0.97, balanca: 0.3, brilho: 0.35 }, pelicula: 0.35, cera: { u: 0.89, k: 1 }, arranhoes: 1, arrPulso: 0.2, umido: 1, veu: 0.12 + 0.88 * sua(t, b.veu, b.veu + 0.7), incha: inc, pulso: pul };
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={cPt(0.55)} area={3}>
      <Bokeh c={[0, 0, -1.4]} fase={f} esc={0.9} />
      <Ouvido e={e} k="s06" />
      {BAC6.map((q, i) => <BactDivide key={i} p={cPar(q.u, q.a, 0.78 - 0.0 * inc, 0, inc)} dir={L2W([1, 0.3 * Math.sin(i), 0.4 * Math.cos(i)])} s={0.5} div={i < 3 ? 1 : 0} mexe={Math.sin(t * 8 + i)} k={`b6${i}`} />)}
      <Halo3D p={cPt(0.6)} r={1.4} cor={CO.coral} a={0.18 + 0.3 * sua(t, b.veu, b.veu + 0.7) + 0.25 * golpe(t, b.pulsa, 0.12, 0.45)} k="s06v" />
      <AnelImpacto p={cPt(0.58)} n={L2W([1, 0, 0])} k={c01((t - b.incha) / 0.6)} R={0.55} kk="s06" cor={CO.coral} />
      <AnelImpacto p={cPt(0.58)} n={L2W([1, 0, 0])} k={c01((t - b.pulsa) / 0.6)} R={0.55} kk="s06b" cor={CO.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="OTITE DE NADADOR" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};
export { THREE };
