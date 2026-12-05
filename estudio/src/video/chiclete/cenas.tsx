// Cenas do Short "chiclete": 19 planos (um por fala), sub-cortes em divisões iguais (tempo.ts). A câmera fica sempre
// dentro do corpo, num corte anatômico translúcido, seguindo o chiclete rosa. Fundo escuro-quente com fumaça fina.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { G, Inst, Pc, Seg, bola, casca, cx, liso, mat, type Pov } from "../mosca/base";
import { c01, hash, mix, mola, pulso, useT } from "../papel/base";
import { l3, olha, proj } from "../cachorro/geo";
import { Etq, SAI, u01 } from "../pulmoes/base";
import { Alerta, CORAL, CV_H, CV_V, Calend, CenaC, Chiclete, Corpo, Cristais, Elastico, Estomago, Fios, Fumaca, Garganta, Iris, Milho, Pao, R_INT, Sabor, SetaAr, TRATO, Tesoura, Tubo, Tunel, U, Vagao, Vaso, intEm, mTec, rHaustro, sm, std, tratoEm, uPerto } from "./pecas";
import { CARIMBO, DIAS16, ESTACOES, HIT, M, P, PILHA16, PL, S, SUBN, T, TL, T_EST, type IdPlano } from "./tempo";

const sub = (n: number, t: number) => { let i = 0; for (let k = 0; k < SUBN[n - 1]; k++) if (t >= S(n, k)) i = k; const a = S(n, i), b = S(n, i + 1); return { i, a, b, tl: t - a, u: c01((t - a) / (b - a)) }; };
const cam = (p0: Vec3, p1: Vec3, a0: Vec3, a1: Vec3, u: number, fov: number, rol = 0) => olha(l3(p0, p1, u), l3(a0, a1, u), fov, rol);
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap" };
const Carimbo: React.FC<{ x: number; y: number; texto: string; cor: string; tam: number; rot: number; k: number; bate?: number }> = ({ x, y, texto, cor, tam, rot, k, bate = 0 }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, color: cor, padding: `${Math.round(tam * 0.14)}px ${Math.round(tam * 0.3)}px`, border: `${Math.round(tam * 0.085)}px solid ${cor}`, borderRadius: Math.round(tam * 0.12), backgroundColor: "rgba(249,242,224,0.9)", transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${mix(2.3, 1, c01(k)) * (1 + 0.1 * bate)})`, opacity: c01(k * 4), boxShadow: "0 8px 0 rgba(20,12,6,0.4)", letterSpacing: "0.02em" }}>{texto}</div>
);
const Divisor: React.FC = () => <div style={{ position: "absolute", left: 496, top: 600, width: 8, height: 640, borderRadius: 4, backgroundColor: N.papelL, opacity: 0.9, boxShadow: "0 0 0 3px rgba(43,29,20,0.6)" }} />;
const XIS: React.FC<{ x: number; y: number; k: number; tam?: number }> = ({ x, y, k, tam = 150 }) => k <= 0.01 ? null : (<>{[-1, 1].map((l) => <div key={l} style={{ position: "absolute", left: x - tam / 2, top: y - Math.round(tam * 0.055), width: tam, height: Math.round(tam * 0.11), borderRadius: 10, backgroundColor: N.tinta, border: `4px solid ${N.papelL}`, boxSizing: "border-box", transform: `rotate(${l * 45}deg) scale(${mix(2, 1, c01(k))})`, opacity: c01(k * 3) }} />)}</>);
const rotY = (p: Vec3, a: number): Vec3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];

// ================= FRAME 0 (e o fim do loop): corte sagital, o chiclete já escorregando, a epiglote acabando de dobrar =================
const ygZero = (tl: number) => -3.7 - 9.5 * tl;
export const Zero: React.FC<{ tl: number; t?: number; perto?: boolean; largo?: boolean }> = ({ tl, t = tl, perto = false, largo = false }) => {
  const yg = ygZero(tl), D = 42.5 - (tl > 0 ? 14 * tl : 5 * tl), ay = tl > 0 ? yg + (1.8 * D) / 42.5 : -1.9 - 1.2 * tl;
  const pov = perto ? olha([7.5, yg + 3.4, 17 - 2 * tl], [-1.5, yg + 0.9, 0], 40, 0.03 * Math.sin(tl * 8)) : largo ? olha([4.5, 5 - 2 * tl, 54 + 4 * tl], [1.1, 2.4 - 1.5 * tl, 0], 34) : olha([3.4, ay + 1.3, D], [0.85, ay, 0], 34, 0.012 * Math.sin(tl * 9));
  return (<CenaC t={t} pov={pov} area={30} alvo={[0, ay, 0]}><Fumaca t={t} c={[0, ay, -30]} /><Garganta yg={yg} fecha={sm(-0.5, 0.06, tl)} t={t} /></CenaC>);
};

// ---------- o corpo nos planos largos: 3/4 de lado, sem rosto ----------
const BY = -0.42;
const corpoPov = (cy: number, ext: number, dx = 0, rol = 0): Pov => { const D = ext * 2.4; return olha([dx + 10 + (ext * 40) / 1920, cy + ext * 0.02, D], [dx + (ext * 40) / 1920, cy, 0], 30, rol); };
const CenaCorpo: React.FC<{ pov: Pov; t: number; sobre?: React.ReactNode; children?: React.ReactNode } & React.ComponentProps<typeof Corpo>> = ({ pov, t, sobre, children, ...c }) => (
  <CenaC t={t} pov={pov} area={90} alvo={[0, 10, 0]} sobre={sobre}><Fumaca t={t} c={[0, 20, -60]} raio={90} s={3} /><group rotation={[0, BY, 0]}><Corpo t={t} {...c} />{children}</group></CenaC>
);

// ================= L01 · gancho =================
export const P01: React.FC = () => {
  const t = useT(), s = sub(1, t);
  if (s.i === 0) return <Zero tl={t} perto={t >= P(1, 1)} />;
  if (s.i === 1) { const u = mix(U.garganta + 0.004, U.garganta + 0.05, s.u), g = rotY(tratoEm(u), BY), pov = corpoPov(mix(55, 52, s.u), mix(104, 92, s.u)), q = proj(pov, g);
    return <CenaCorpo t={t} pov={pov} u={u} ponto={2.2} sobre={<Etq x={q[0] + 210} y={q[1] - 20} texto="AGORA" k={u01(t, s.a + 0.03, s.a + 0.15)} tam={64} bate={pulso(t, s.a + 0.05, 0.3)} />} />; }
  if (s.i === 2) { const yg = -16 - 3 * s.tl; return (
    <CenaC t={t} pov={cam([5, yg + 3, 15], [3.4, yg + 2, 13], [-2.7, yg + 0.9, 0], [-2.7, yg + 0.9, 0], s.u, 38)} area={16} alvo={[-2.7, yg, 0]}><Fumaca t={t} c={[0, yg, -30]} /><Garganta yg={yg} fecha={1} aperto={0.5} giro={s.tl * 1.9} t={t} /></CenaC>); }
  const k = u01(t, s.a, M.termina + 0.35);
  return <CenaCorpo t={t} pov={corpoPov(mix(30, -6, SAI(k)), 112)} u={U.peito - 0.02 + 0.03 * s.u} linha={k} ponto={2.1} />;
};

// ================= L02 · a tampinha fecha o caminho do ar =================
export const P02: React.FC = () => {
  const t = useT(), s = sub(2, t);
  if (s.i === 0) { const yg = 10 - 3.2 * s.u; return (
    <CenaC t={t} pov={cam([8, 5.5, 23], [7, 4.6, 20], [3.2, 3.2, 0], [3.2, 2.8, 0], s.u, 36)} area={20} alvo={[2, 2, 0]}><Fumaca t={t} /><Garganta yg={yg} fecha={sm(P(2, 1) - 0.1, M.fecha + 0.25, t)} aperto={0} saliva={false} t={t} /></CenaC>); }
  if (s.i === 1) { const yg = 6.4 - 2.6 * s.u, k = u01(t, s.a + 0.1, s.a + 0.2), v = SAI(u01(t, s.a, s.a + 0.12)); return (
    <CenaC t={t} pov={cam([5, 7, 37], [4.6, 6.6, 34], [1.7, 5.2, 0], [1.7, 4.8, 0], s.u, 34)} area={24} alvo={[2, 3, 0]}><Fumaca t={t} /><Garganta yg={yg} fecha={1} aperto={0} saliva={false} t={t} />
      <SetaAr a={[5.6, 15.5, 1.6]} b={[mix(5.6, 4.6, v), mix(15.5, 5.9 + 0.25 * Math.sin(t * 22) * (1 - k), v), 1.6]} x={k} /></CenaC>); }
  if (s.i === 2) { const yg = 3 - 10.5 * SAI(s.u * 0.9) * 0.9; return (
    <CenaC t={t} pov={olha([4, yg + 5.5, 40], [0.9, yg + 2.6, 0], 34)} area={26} alvo={[0, yg, 0]}><Fumaca t={t} c={[0, yg, -30]} /><Garganta yg={yg} fecha={1} t={t} /></CenaC>); }
  const yg = -1.2 - 6.5 * s.u;
  return (<CenaC t={t} pov={cam([9.5, 1.5, 22], [8.5, 0.5, 20], [1.4, -1.6, 0], [1.2, -3.4, 0], s.u, 38)} area={20} alvo={[0, -2, 0]}><Fumaca t={t} /><Garganta yg={yg} fecha={1} t={t} /></CenaC>);
};

// ================= L03 · quem empurra são os músculos do esôfago =================
export const P03: React.FC = () => {
  const t = useT(), s = sub(3, t);
  if (s.i === 0) { const yg = -20 - 1.6 * s.tl; return (
    <CenaC t={t} pov={cam([8.5, yg + 6.5, 17], [7.2, yg + 5.6, 15], [-2.4, yg + 2.6, 0], [-2.4, yg + 2.4, 0], s.u, 40)} area={18} alvo={[-2.7, yg, 0]}><Fumaca t={t} c={[0, yg, -30]} /><Garganta yg={yg} fecha={0} aperto={0.15} t={t} v1={0.8} /></CenaC>); }
  if (s.i === 1) { const k = mola(t, M.empurra3 - 0.05, 0.4), yg = -22.5 - 5 * SAI(u01(t, M.empurra3, s.b)); return (
    <CenaC t={t} pov={olha([3.5, yg + 3.6, 27 - 2 * s.u], [-2.2, yg + 1.9, 0], 36)} area={18} alvo={[-2.7, yg, 0]}><Fumaca t={t} c={[0, yg, -30]} /><Garganta yg={yg} fecha={0} aperto={0.15 + 1.1 * c01(k)} t={t} v1={0.8} /></CenaC>); }
  const yg = -29 - 15 * s.u;
  return (<CenaC t={t} pov={olha([5, yg + 6 + 3 * s.u, 40], [-1.6, yg + 2.2 + 3 * s.u, 0], 34)} area={26} alvo={[-2.7, yg, 0]}><Fumaca t={t} c={[0, yg, -30]} /><Garganta yg={yg} fecha={0} aperto={1.15} onda={yg + 9 - ((s.tl * 22) % 16)} t={t} v1={0.86} /></CenaC>);
};

// ================= L04 · desce até de cabeça pra baixo =================
export const P04: React.FC = () => {
  const t = useT(), s = sub(4, t), uu = mix(U.garganta + 0.03, U.cardia - 0.01, u01(t, S(4, 0), S(4, 3)));
  if (s.i === 0) return <CenaCorpo t={t} pov={corpoPov(mix(34, 31, s.u), mix(118, 110, s.u))} u={uu} ponto={2.1} />;
  if (s.i === 1) { const e = sm(0, 0.8, s.u); return <CenaCorpo t={t} pov={corpoPov(31, 110, 0, Math.PI * e)} u={uu} ponto={2.1} />; }
  if (s.i === 2) { const yg = -30 - 7 * s.u; return (
    <CenaC t={t} pov={olha([4, yg + 1.5, 26], [-1.9, yg + 1.2, 0], 36, Math.PI)} area={18} alvo={[-2.7, yg, 0]}><Fumaca t={t} c={[0, yg, -30]} /><Garganta yg={yg} fecha={0} aperto={0.5 + 0.7 * c01(mola(t, M.cabeca - 0.05, 0.4))} t={t} v1={0.8} /></CenaC>); }
  return <CenaCorpo t={t} pov={corpoPov(mix(26, 22, s.u), mix(100, 92, s.u), 0, Math.PI)} u={uu} ponto={2.3} />;
};

// ================= L05 · cai no estômago, cheio de ácido forte =================
const NIV = -4;
const boia = (t: number, x = 0, z = 0): Vec3 => [x + 0.3 * Math.sin(t * 1.3), NIV + 0.25 + 0.22 * Math.sin(t * 2.6), z + 0.25 * Math.cos(t * 1.1)];
const giroB = (t: number): Vec3 => [0.15 * Math.sin(t * 1.7), t * 0.5, 0.2 * Math.sin(t * 2.1)];
export const P05: React.FC = () => {
  const t = useT(), s = sub(5, t);
  if (s.i === 0) { const ab = SAI(u01(t, s.a + 0.05, M.cai - 0.1)), q = u01(t, M.cai - 0.12, s.b - 0.05), y = mix(14.5, NIV + 0.6, q * q); return (
    <CenaC t={t} pov={cam([8, -1.5, 17], [7, -1.8, 15], [0, 7.5, 0], [0, 5.5, 0], s.u, 62)} area={30} amb={0.78}><Estomago t={t} nivel={NIV}><Iris p={[0, 14.6, 0]} r={[Math.PI / 2, 0, 0]} raio={3.6} abre={ab} /><Chiclete p={[0.3 * Math.sin(t * 9) * (1 - q), y, 0]} s={1.5} r={[t * 3, t * 2, 0]} />
      {q >= 1 ? null : null}</Estomago></CenaC>); }
  if (s.i === 1) { const g = boia(t); return (
    <CenaC t={t} pov={cam([-3, -1.6, 13], [-2, -1.9, 11], [0, -3.2, 0], [0, -3.4, 0], s.u, 56)} area={30} amb={0.78}><Estomago t={t} nivel={NIV}><Chiclete p={g} s={1.5} r={giroB(t)} /></Estomago></CenaC>); }
  if (s.i === 2) { const g = boia(t, 2 * Math.sin(t * 2)); return (
    <CenaC t={t} pov={cam([-9, 2.5, 15], [-8, 2, 14], [3, -1, -2], [3, -1.4, -2], s.u, 74)} area={30} amb={0.78}><Estomago t={t} nivel={NIV} amassa={1}><Chiclete p={g} s={1.5} r={giroB(t)} /></Estomago></CenaC>); }
  const g = boia(t);
  return (<CenaC t={t} pov={cam([4, -1.2, 10.5], [3.4, -1.6, 9], [0, -3.3, 0], [0, -3.5, 0], s.u, 50)} area={30} amb={0.78}><Estomago t={t} nivel={NIV} amassa={0.4}><Chiclete p={g} s={1.5} r={giroB(t)} /></Estomago></CenaC>);
};

// ================= L06 · o ácido derrete a comida, mas não o chiclete =================
export const P06: React.FC = () => {
  const t = useT(), s = sub(6, t), kp = u01(t, S(6, 1), S(6, 2) - 0.08), gP: Vec3 = [-3.3, NIV + 0.35 + 0.2 * Math.sin(t * 2.2), 0], gC = boia(t, 3.3);
  const cena = (pov: Pov, sobre?: React.ReactNode) => (<CenaC t={t} pov={pov} area={30} amb={0.78} sobre={sobre}><Estomago t={t} nivel={NIV} amassa={0.3}><Pao p={gP} s={1.35} k={kp} t={t} /><Chiclete p={gC} s={1.5} r={giroB(t)} /></Estomago></CenaC>);
  if (s.i === 0) return cena(cam([0.35, -0.6, 17], [0.35, -1, 16], [0.35, -3.1, 0], [0.35, -3.2, 0], s.u, 70), <Divisor />);
  if (s.i === 1) return cena(cam([-2.5, -1.4, 10], [-3, -1.8, 8.5], [-3.1, -3.5, 0], [-3.1, -3.6, 0], s.u, 50));
  if (s.i === 2) return cena(cam([5.5, -1.2, 10], [4.8, -1.6, 8.6], [3.5, -3.4, 0], [3.5, -3.5, 0], s.u, 48));
  if (s.i === 3) { const pov = cam([2, -1.4, 12.5], [2.2, -1.6, 11.8], [1.5, -3.2, 0], [1.5, -3.3, 0], s.u, 50), kx = u01(t, M.nao6, M.nao6 + 0.1); return cena(pov, <><Etq x={300} y={800} texto="DIGERIR" tam={84} k={u01(t, s.a + 0.02, s.a + 0.12)} /><XIS x={300} y={800} k={kx} tam={360} /></>); }
  const z = pulso(t, M.chiclete6, 0.4);
  return cena(olha([4.4, -1.8, 8.2 - 1.6 * s.u - 1.2 * z], [3.4, -3.5, 0], 46));
};

// ================= L07 · a base é uma borracha sintética que o estômago não digere =================
const geoCasca = () => G("ch-cascaA", () => new THREE.SphereGeometry(1.32, 40, 28, 0, Math.PI));
export const P07: React.FC = () => {
  const t = useT(), s = sub(7, t);
  if (s.i === 0) { const ab = SAI(u01(t, s.a + 0.05, M.base + 0.25)), mC = mat("ch-cascaM", () => new THREE.MeshStandardMaterial({ color: "#FFFDF6", roughness: 0.25, transparent: true, opacity: 0.86, side: THREE.DoubleSide, emissive: new THREE.Color("#FFF3DC"), emissiveIntensity: 0.2 })); return (
    <CenaC t={t} pov={cam([3, 2.5, 19], [2.4, 2, 17], [0, 0.2, 0], [0, 0.2, 0], s.u, 38)} area={14}><Fumaca t={t} c={[0, 0, -26]} />
      <group rotation={[0.2, t * 0.5, 0.1]}><Chiclete s={[1.25, 1.45, 1.25]} />{[-1, 1].map((l) => <group key={l} position={[l * 2.5 * ab, 0, 0]} rotation={[0, l > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} scale={[1.42, 1.38, 1.5]}><mesh geometry={geoCasca()} material={mC} renderOrder={6} /><mesh geometry={geoCasca()} material={casca(0.03, "#8A6A4C")} /></group>)}
        <Cristais c={[0, 0, 0]} k={0} t={t} n={26} r={1.75 + 1.9 * ab} /></group></CenaC>); }
  if (s.i === 1) return (<CenaC t={t} pov={cam([3, 2, 31], [2, 1, 25], [0, 0, 0], [0, 0, 0], s.u, 40)} area={22}><Fumaca t={t} c={[0, 0, -30]} /><Fios t={t} /></CenaC>);
  if (s.i === 2) { const L = 1.4 + 5.6 * Math.sin(Math.PI * c01(s.u * 1.06)) ** 0.8; return (
    <CenaC t={t} pov={olha([3, 1, 30], [0.5, 0, 0], 38)} area={16}><Fumaca t={t} c={[0, 0, -26]} /><group rotation={[0, 0, 1.25]}><Elastico L={L} t={t} /></group></CenaC>); }
  if (s.i === 3) { const f = (em: number) => 1 - c01(mola(t, em - 0.18, 0.25)), d = (em: number) => SAI(u01(t, em + 0.02, em + 0.5)), d1 = d(M.estomago7), d2 = d(M.nao7); return (
    <CenaC t={t} pov={cam([2.5, 0.8, 22], [2, 0.6, 20], [0.5, 0, 0], [0.5, 0, 0], s.u, 38)} area={16}><Fumaca t={t} c={[0, 0, -26]} /><group rotation={[0, 0, 1.25]}><Elastico L={4.6} t={t} /></group>
      <Tesoura p={[-2.5 - 1.3 * d1, 1.9 + 2.2 * d1, 0.6]} r={[0, 0, -1.9 - 1.3 * d1]} abre={f(M.estomago7)} s={1.2} /><Tesoura p={[2.9 + 1.1 * d2, -1.5 - 2.2 * d2, 0.6]} r={[0, 0, 1.3 + 1.3 * d2]} abre={f(M.nao7)} s={1.2} /></CenaC>); }
  const g = boia(t);
  return (<CenaC t={t} pov={cam([3.5, -1.2, 11], [3, -1.5, 9.8], [0, -3.2, 0], [0, -3.4, 0], s.u, 50)} area={30} amb={0.78}><Estomago t={t} nivel={NIV} amassa={0.3}><Chiclete p={g} s={1.5} r={giroB(t)} />
    {[0, 1, 2].map((i) => <Tesoura key={i} p={[g[0] + [-3.6, 3.4, 0.6][i] * (1 + 0.5 * s.u), NIV + 2.2 + [0.4, 1, 2.6][i] + s.u, [1, 0.4, -2][i]]} r={[0.3, i, [2.2, -2, 0.4][i] + s.u * (i - 1)]} abre={0.6 + 0.4 * Math.sin(t * 9 + i)} s={0.75} />)}</Estomago></CenaC>);
};

// ================= L08 · só o sabor e o açúcar se soltam =================
export const P08: React.FC = () => {
  const t = useT(), s = sub(8, t), g = boia(t), k = u01(t, S(8, 2) - 0.05, S(8, 2) + 0.2);
  const pov = s.i === 0 ? cam([-3, -1.4, 9.5], [-2.4, -1.6, 8.6], [0, -3.2, 0], [0, -3.2, 0], s.u, 50) : s.i === 1 ? cam([2.5, -0.6, 11], [2, -0.2, 10.4], [0, -1.6, 0], [0, -1.2, 0], s.u, 52) : cam([3.4, -1.5, 9.4], [2.8, -1.8, 8.2], [0, -3.3, 0], [0, -3.4, 0], s.u, 48);
  return (<CenaC t={t} pov={pov} area={30} amb={0.78}><Estomago t={t} nivel={NIV} amassa={0.3}><Chiclete p={g} s={1.5 - 0.28 * k} r={giroB(t)} fosco={k} />
    {s.i === 0 ? <Cristais c={g} k={s.u * 0.95} t={t} n={34} r={1.5} /> : null}{s.i === 1 ? <Sabor c={g} k={0.15 + s.u} t={t} /> : null}{s.i === 2 ? <Sabor c={g} k={0.3 * (1 - s.u)} t={t} n={6} /> : null}</Estomago></CenaC>);
};

// ================= L09 · o corpo empurra pra frente até o que não digere =================
const PIL: Vec3 = [20.2, -1.6, 0];
export const P09: React.FC = () => {
  const t = useT(), s = sub(9, t);
  if (s.i === 0) { const ab = 0.5 - 0.5 * Math.cos(s.tl * 9.5); return (
    <CenaC t={t} pov={cam([7.5, -0.6, 6.5], [9, -0.8, 5.6], PIL, PIL, s.u, 52)} area={30} amb={0.78}><Estomago t={t} nivel={NIV - 1.6} amassa={0.2}><Iris p={PIL} r={[0, -Math.PI / 2, 0]} raio={2.9} lado={-1} abre={ab} /><Chiclete p={[13.5, -2.2 + 0.2 * Math.sin(t * 3), 1.4]} s={1.15} r={giroB(t)} fosco={1} /></Estomago></CenaC>); }
  if (s.i === 1) { const gx = mix(-2, 11.5, SAI(u01(t, M.empurra9 - 0.1, s.b))); return (
    <CenaC t={t} pov={olha([gx - 1, 2.6, 17], [gx + 2.5, -2.4, 0], 62)} area={30} amb={0.78}><Estomago t={t} nivel={NIV - 1.6} amassa={1.6}><Iris p={PIL} r={[0, -Math.PI / 2, 0]} raio={2.9} lado={-1} abre={0.2} /><Chiclete p={[gx, -3 + 0.5 * Math.sin(t * 7), 0.5]} s={1.2} r={[t * 2, t, 0]} fosco={1} /></Estomago></CenaC>); }
  if (s.i === 2) { const gx = mix(12, 23.5, s.u * s.u * 0.6 + 0.4 * s.u); return (
    <CenaC t={t} pov={cam([6, 0.4, 5], [10, -0.2, 3.6], PIL, PIL, s.u, 56)} area={30} amb={0.78}><Estomago t={t} nivel={NIV - 1.6} amassa={0.8}><Iris p={PIL} r={[0, -Math.PI / 2, 0]} raio={2.9} lado={-1} abre={c01(0.25 + s.u * 2.4)} /><Chiclete p={[gx, -1.9, 0.2]} s={1.15} r={[t * 2, t, 0]} fosco={1} /></Estomago></CenaC>); }
  const v = 0.06 + 0.05 * s.u, g = intEm(v + 0.035), c = intEm(v), a = intEm(v + 0.09);
  return (<CenaC t={t} pov={olha([c[0], 0.9, c[2]], [a[0], -0.5, a[2]], 62)} area={30} amb={0.8} sobre={<>{[0, 1, 2].map((i) => { const f = ((s.tl * 1.6 - i * 0.33) % 1 + 1) % 1, e = 1 - 0.55 * f; return (
      <svg key={i} width={260} height={150} viewBox="0 0 260 150" style={{ position: "absolute", left: 500 - 130, top: 1010 - 250 * f - 75, transform: `scale(${e})`, opacity: Math.sin(Math.PI * f) ** 0.6 }}><path d="M 26 122 L 130 30 L 234 122" fill="none" stroke={N.tinta} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" /><path d="M 26 122 L 130 30 L 234 122" fill="none" stroke={N.papelL} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" /></svg>); })}</>}>
    <Tunel t={t} onda={v + 0.012} v1={0.5} /><Chiclete p={[g[0], -1.5, g[2]]} s={1.05} r={[t * 2, 0, t]} fosco={1} /></CenaC>);
};

// ================= L10 · no intestino, ele passa junto com a comida =================
export const P10: React.FC = () => {
  const t = useT(), s = sub(10, t);
  const vv = s.i === 0 ? 0.1 + 0.03 * s.u : s.i === 1 ? 0.2 + 0.035 * s.u : s.i === 2 ? 0.27 + 0.2 * s.u : 0.52 + 0.14 * s.u, atras = s.i === 0 ? 0.075 : s.i === 1 ? 0.03 : 0.045, g = intEm(vv), c = intEm(vv - atras), a = intEm(vv + 0.04);
  return (<CenaC t={t} pov={olha([c[0], s.i === 1 ? 0.2 : 0.7, c[2]], [a[0], -0.7, a[2]], s.i === 2 ? 74 : 62, s.i === 2 ? 0.06 * Math.sin(t * 6) : 0)} area={30} amb={0.8}>
    <Tunel t={t} onda={vv - 0.03} graos={1} vg={vv} v0={Math.max(0, vv - 0.14)} v1={Math.min(1, vv + 0.42)} /><Chiclete p={[g[0], -1.2 + 0.25 * Math.sin(t * 5), g[2]]} s={1.05} r={[t * 2.6, 0.4, t * 1.4]} fosco={1} /></CenaC>);
};

// ================= L11 · inteiro, igual a uma casca de milho =================
const ParTubo: React.FC<{ t: number; y: number; pov: Pov }> = ({ t, y, pov }) => (
  <CenaC t={t} pov={pov} area={30} alvo={[0, y, 0]}><Fumaca t={t} c={[0, y, -30]} /><Tubo cv={CV_V} r={rHaustro(4.3, 999, 0, [y + 5.5], "y")} n={110} m={30} esp={0.7} rep={10} mi={mTec("grosso", "#E3BC84", [2, 9])} />
    <Milho p={[-1.75, y + 0.3 * Math.sin(t * 3), 0.5]} s={1.25} r={[0.2 * Math.sin(t * 2), 0.5 + 0.3 * Math.sin(t), 0.25]} /><Chiclete p={[1.75, y + 0.2 + 0.3 * Math.cos(t * 3), 0.5]} s={1.3} r={[t, 0.4, 0.2]} fosco={1} /></CenaC>
);
const ParTunel: React.FC<{ t: number; u: number }> = ({ t, u }) => { const z = -8 - 5 * u; return (
  <CenaC t={t} pov={olha([0.15, 0.3, z + 11.5 - 1 * u], [0.15, -0.55, z], 52)} area={30} amb={0.8}><Tunel t={t} onda={0.19} v0={0.08} v1={0.62} />
    <Milho p={[-1.5, -0.6 + 0.15 * Math.sin(t * 3), z]} s={1.1} r={[0.2 * Math.sin(t * 2), 0.5, 0.2]} /><Chiclete p={[1.5, -0.6 + 0.15 * Math.cos(t * 3), z]} s={1.1} r={[0.3, t * 0.8, 0.2]} fosco={1} /></CenaC>); };
export const P11: React.FC = () => {
  const t = useT(), s = sub(11, t);
  if (s.i === 0) return <><ParTunel t={t} u={s.u} /><Divisor /></>;
  if (s.i === 1) { const y = 8 - 11 * s.u; return <ParTubo t={t} y={y} pov={olha([3, y + 5, 40], [0.5, y + 2.4, 0], 34)} />; }
  const y = -3 - 6 * s.u;
  return <ParTubo t={t} y={y} pov={olha([4, y + 3.6, 25 - 2 * s.u], [0.4, y + 1.6, 0], 36)} />;
};

// ================= L12 · muita gente diz que ele fica sete anos =================
const CAL: Vec3 = [0.5, 1.3, 0];
const Poeira: React.FC<{ c: Vec3; t: number }> = ({ c, t }) => (<Inst g={bola(8)} m={liso("#CFC1A4", 0.85)} n={46} sombra={false} ordem={8} f={(i, o) => { const a = hash(i, 61) * 6.283, b = hash(i, 62) * 1.2; o.position.set(c[0] + 1.7 * Math.sin(b) * Math.cos(a), c[1] + 1.25 * Math.cos(b) + 0.03 * Math.sin(t * 2 + i), c[2] + 1.6 * Math.sin(b) * Math.sin(a)); o.scale.setScalar(0.07 + 0.12 * hash(i, 63)); }} />);
const Teia: React.FC<{ c: Vec3; fim: Vec3[] }> = ({ c, fim }) => { const m = liso("#E6DCC4", 0.6); return (<>{fim.map((f, i) => <Seg key={i} a={[c[0] + (f[0] - c[0]) * 0.12, c[1] + (f[1] - c[1]) * 0.12, c[2] + (f[2] - c[2]) * 0.12]} b={f} r={0.035} m={m} sombra={false} junta={false} />)}
  {[0.4, 0.62, 0.84].map((k) => fim.map((f, i) => { const n = fim[(i + 1) % fim.length], p = (q: Vec3): Vec3 => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k - 0.25 * k, c[2] + (q[2] - c[2]) * k]; return <Seg key={`${k}${i}`} a={p(f)} b={p(n)} r={0.025} m={m} sombra={false} junta={false} />; }))}</>); };
const anos = (n: number) => `${n} ${n > 1 ? "ANOS" : "ANO"}`;
export const P12: React.FC = () => {
  const t = useT(), s = sub(12, t);
  if (s.i <= 1) { const v = s.i === 0 ? 0.9 * s.u : 1 + 5.99 * SAI(s.u * 1.05), n = Math.min(7, 1 + Math.floor(v)); return (
    <CenaC t={t} pov={cam([4, 2, 44], [2.5, 1.6, 39], [0.6, 0.2, 0], [0.6, 0.2, 0], u01(t, S(12, 0), S(12, 2)), 36)} area={20}><Fumaca t={t} c={[0, 0, -30]} />
      <Calend texto={anos(n)} sub="TEMPO NA BARRIGA" p={CAL} r={[-0.06, 0.18 * Math.sin(t * 1.4), 0]} vira={v} s={1 + 0.05 * pulso(t, S(12, 1) + 0.6, 0.3)} /><Chiclete p={[4.3, -7.3 + 0.2 * Math.sin(t * 3), 1.5]} s={1.25} r={[0.2, t * 0.6, 0.2]} /></CenaC>); }
  if (s.i === 2) { const g: Vec3 = [0, 2.2, -15.3], w = (x: number, y: number): Vec3 => [x, y, -16.6 + 0.02 * x * x]; return (
    <CenaC t={t} pov={cam([4, 3.2, -4], [3.2, 3, -5.4], [0, 2.2, -15], [0, 2.2, -15], s.u, 46)} area={30} amb={0.74}><Estomago t={t} nivel={NIV - 3} bolhas={0.3}>
      <Chiclete p={g} s={[1.5, 1.3, 1.1]} r={[0.2, 0.3, 0.1]} fosco={1} /><Poeira c={g} t={t} /><Teia c={[g[0], g[1] + 0.9, g[2] + 0.6]} fim={[w(-5.5, 6.5), w(-1, 8.5), w(4.5, 7), w(6.5, 2.5), w(4, -1.8), w(-4.5, -1.2), w(-7, 2.6)]} /></Estomago></CenaC>); }
  const g: Vec3 = [0.4, 0.6 + 0.3 * Math.sin(t * 2.4), 6];
  return (<CenaC t={t} pov={cam([2.5, 1.6, 17.5], [2, 1.3, 16], [0.4, 0.8, 5], [0.4, 0.8, 5], s.u, 44)} area={20}><Fumaca t={t} c={[0, 0, -34]} />
    <Calend texto="7 ANOS" sub="TEMPO NA BARRIGA" p={[0.5, 3.4, -16]} r={[0, s.tl * 2.6 + 0.4, 0.05]} s={1.1 + 0.25 * s.u} /><Chiclete p={g} s={[1.6, 1.4, 1.3]} r={[0.2, t * 0.5, 0.1]} fosco={1} /><Poeira c={g} t={t} /></CenaC>);
};

// ================= L13 · isso é mito =================
const MITO_COR = "#7A5A34";
const CenaMito: React.FC<{ t: number; k: number; racha: number; quebra: number; bate?: number; u?: number; goma?: Vec3; dy?: number }> = ({ t, k, racha, quebra, bate = 0, u = 0, goma = [4.4, -4.6, 4.5], dy = 0 }) => { const pov = cam([3, 1.8 + dy, 39], [2.4, 1.6 + dy, 36], [0.6, 0.2 + dy, 0], [0.6, 0.2 + dy, 0], u, 36), q = proj(pov, [CAL[0], CAL[1] - 0.6, 1]); return (
  <CenaC t={t} pov={pov} area={20} sobre={quebra < 0.5 ? <Carimbo x={q[0]} y={q[1]} texto="MITO" cor={MITO_COR} tam={190} rot={-11} k={k} bate={bate} /> : <Carimbo x={q[0]} y={q[1] + 300 * (quebra - 0.5)} texto="MITO" cor={MITO_COR} tam={190} rot={-11 - 14 * (quebra - 0.5)} k={1} />}><Fumaca t={t} c={[0, 0, -30]} />
    <Calend texto="7 ANOS" sub="TEMPO NA BARRIGA" p={CAL} r={[-0.06, 0.1, 0.02 * bate]} racha={racha} quebra={quebra} s={1 - 0.04 * bate} /><Chiclete p={[goma[0], goma[1] + 0.25 * Math.sin(t * 3), goma[2]]} s={1.35} r={[0.2, t * 0.7, 0.15]} /></CenaC>); };
export const P13: React.FC = () => {
  const t = useT(), s = sub(13, t);
  if (s.i === 0) return <CenaMito t={t} u={s.u} k={u01(t, CARIMBO - 0.2, CARIMBO)} bate={pulso(t, CARIMBO, 0.25)} racha={u01(t, CARIMBO, CARIMBO + 0.05)} quebra={0} />;
  return <CenaMito t={t} u={1} k={1} racha={1} quebra={u01(t, S(13, 1) + 0.03, S(13, 2) + 0.25) ** 1.3 * 1.15} />;
};

// ================= L14 · em poucos dias, ele sai com o cocô =================
export const P14: React.FC = () => {
  const t = useT(), s = sub(14, t);
  if (s.i === 0) { const v = Math.min(2.999, [0, 1, 2].reduce((m, i) => m + SAI(u01(t, T(14) + 0.1 + 0.2 * i, T(14) + 0.28 + 0.2 * i)), 0)), n = Math.floor(v); return (
    <CenaC t={t} pov={cam([3.6, 1.8, 40], [2.6, 1.5, 36], [0.6, 0.2, 0], [0.6, 0.2, 0], s.u, 36)} area={20}><Fumaca t={t} c={[0, 0, -30]} /><Calend texto={["SEG", "TER", "QUA"][n]} sub="DIA" p={[CAL[0], -0.6, 0]} r={[-0.06, 0.15 * Math.sin(t * 1.6), 0]} vira={v} s={0.86} /><Chiclete p={[4.4, -8 + 0.2 * Math.sin(t * 3), 1.5]} s={1.25} r={[0.2, t * 0.6, 0.2]} fosco={1} /></CenaC>); }
  if (s.i === 1) { const y = mix(5, -15, sm(0.05, 0.95, s.u)), pov = olha([3.2, -3.4, 44], [0.6, -6, 0], 34), q = proj(pov, [3.2, -9.6, 0]); return (
    <CenaC t={t} pov={pov} area={30} sobre={<Etq x={q[0] + 100} y={q[1]} texto="SAÍDA ↓" tam={54} k={u01(t, s.a + 0.03, s.a + 0.13)} />}><Fumaca t={t} c={[0, 0, -30]} />
      <Tubo cv={CV_V} r={(p) => rHaustro(3.6, 999, 0, [y + 5], "y")(p, 0, 0) * mix(0.42, 1, sm(-8.8, -3.5, p.y)) + 1.2 * Math.exp(-(((p.y - y) / 2) ** 2)) * sm(-3.5, -8.8, p.y)} n={110} m={30} esp={0.7} rep={10} v1={0.652} mi={mTec("grosso", "#E3BC84", [2, 9])} /><Chiclete p={[0, y, 0.4]} s={1.3} r={[t, 0.4, 0.2]} fosco={1} /></CenaC>); }
  const k = u01(t, s.a + 0.12, s.b), R = 5.2 * (1 - k) ** 1.4 + 0.3, a = 1.2 + k * 9;
  return (<CenaC t={t} pov={cam([0, 86, 9], [0, 76, 7], [0, 0, -6], [0, 0, -5], s.u, 40)} area={34} sol={[-0.3, 0.9, 0.3]} amb={0.74}><Fumaca t={t} c={[0, -30, 0]} /><Vaso t={t} gira={c01(k * 5)}><Chiclete p={[R * Math.cos(a), -2.9 - 3.4 * c01((k - 0.72) / 0.28), R * 1.3 * Math.sin(a)]} s={1.15 * (1 - 0.75 * c01((k - 0.75) / 0.25))} r={[0, a, 0.2]} fosco={1} /></Vaso></CenaC>);
};

// ================= L15 · só existe perigo num caso raro =================
const TuboH: React.FC<{ r: ReturnType<typeof rHaustro>; children?: React.ReactNode }> = ({ r, children }) => (<><Tubo cv={CV_H} r={r} n={130} m={30} esp={0.7} rep={12} mi={mTec("fino", "#E7C28A", [2, 11])} />{children}</>);
export const P15: React.FC = () => {
  const t = useT(), s = sub(15, t), gx = -6 + 3 * u01(t, PL(15), PL(16));
  if (s.i === 0) { const k = c01(mola(t, T(15) - 0.03, 0.3)); return (
    <CenaC t={t} pov={cam([3, 4, 44], [2.4, 3.4, 40], [0.5, 1.5, 0], [0.5, 1.5, 0], s.u, 36)} area={30}><Fumaca t={t} c={[0, 0, -30]} /><group position={[0, -6.5, 0]}><TuboH r={rHaustro(3.1)}><Chiclete p={[gx, -1.2, 0.4]} s={1.2} r={[t, 0.4, 0.2]} fosco={1} /></TuboH></group><Alerta p={[0.5, 3.6, 3]} s={1.05 * k} r={[0, 0.25 * Math.sin(t * 2.5), 0.06 * Math.sin(t * 9) * (1 - c01((t - T(15)) * 3))]} /></CenaC>); }
  if (s.i === 1) { const pov = cam([3, 2, 30], [2.2, 1.4, 24], [0.5, -0.4, 0], [0.5, -0.4, 0], s.u, 36), on = Math.sin((t - s.a) * 15) > -0.3 ? 1 : 0.25; return (
    <CenaC t={t} pov={pov} area={30} sobre={<div style={{ ...TXT, left: 500, top: 660, fontSize: 300, color: CORAL, WebkitTextStroke: `10px ${N.tinta}`, paintOrder: "stroke fill", transform: `translate(-50%, -50%) scale(${1 + 0.12 * pulso(t, M.perigo, 0.3)})`, opacity: on }}>?</div>}><Fumaca t={t} c={[0, 0, -30]} /><TuboH r={rHaustro(3.1)}><Chiclete p={[gx, -1.2, 0.4]} s={1.2} r={[t, 0.4, 0.2]} fosco={1} /></TuboH></CenaC>); }
  return (<CenaC t={t} pov={cam([3, 3, 40], [2.6, 2.8, 37], [0.5, 1.6, 0], [0.5, 1.6, 0], s.u, 36)} area={30} sobre={<Etq x={500} y={1085} texto="MUITO RARO" tam={56} k={u01(t, M.raro - 0.03, M.raro + 0.08)} bate={pulso(t, M.raro, 0.3)} />}><Fumaca t={t} c={[0, 0, -30]} />
    <group position={[0, -1.5, 0]}><TuboH r={rHaustro(3.1)}><Chiclete p={[gx, -1.2, 0.4]} s={1.2} r={[t, 0.4, 0.2]} fosco={1} /></TuboH></group><Alerta p={[0.5, 8.6, 2]} s={0.62} r={[0, 0.25 * Math.sin(t * 2.5), 0]} /></CenaC>);
};

// ================= L16 · crianças que engoliam vários por dia já travaram o intestino =================
const PILHA: Vec3[] = [[4.6, -1.5, 0.3], [3.3, -1.3, 0.9], [4.2, 0.2, 0.5], [2.6, 0.3, 0.2], [3.5, 1.5, 0.7]];
const UB = U.delgado + 0.012;
const Dias: React.FC<{ t: number }> = ({ t }) => (<div style={{ position: "absolute", left: 500 - 395, top: 600, width: 790, display: "flex", gap: 10 }}>{DIAS16.map((d, i) => { const on = t >= d, b = pulso(t, d, 0.25); return (
  <div key={i} style={{ flex: 1, height: 150, borderRadius: 12, border: `5px solid ${N.tinta}`, backgroundColor: N.papelL, overflow: "hidden", transform: `scale(${1 + 0.12 * b})`, boxShadow: "0 6px 0 rgba(20,12,6,0.4)" }}>
    <div style={{ ...TXT, position: "relative", fontSize: 30, color: N.papelL, backgroundColor: "#5A3A20", textAlign: "center", padding: "7px 0" }}>DIA {i + 1}</div>
    {on ? <div style={{ width: 62, height: 52, margin: "22px auto 0", borderRadius: "46% 54% 50% 50%", background: "radial-gradient(circle at 35% 30%, #FFA6CB, #FF5C9E 55%, #C93577)", border: `4px solid #5E1438` }} /> : null}</div>); })}</div>);
const Monte: React.FC<{ n: (i: number) => number; funde?: number; t: number }> = ({ n, funde = 0, t }) => (<>{PILHA.map((p, i) => { const k = n(i); return k <= 0 ? null : <Chiclete key={i} p={[mix(-26, p[0], SAI(k)) * (1 - funde) + 3.6 * funde, mix(-0.8, p[1], SAI(k)) * (1 - funde), p[2]]} s={1.15 * (1 - 0.5 * funde)} r={[i, i * 2 + 0.1 * Math.sin(t * 3 + i), i * 0.7]} />; })}</>);
export const P16: React.FC = () => {
  const t = useT(), s = sub(16, t), E: Vec3 = [0.62, 0.6, 0.62];
  if (s.i <= 1 || s.i === 4) { const pov = s.i === 0 ? corpoPov(mix(8, -4, s.u) * 0.6, mix(96, 64, s.u), 0) : s.i === 1 ? corpoPov(2, 78) : corpoPov(mix(0, 3, s.u), mix(74, 84, s.u)); return (
    <CenaC t={t} pov={pov} area={70} alvo={[0, 0, 0]} sobre={s.i === 1 ? <Dias t={t} /> : null}><Fumaca t={t} c={[0, 10, -60]} raio={80} s={3} />
      <group rotation={[0, BY, 0]} scale={E}><Corpo t={t} crianca u={s.i === 0 ? U.peito : -1} ponto={2.4} />
        {s.i === 1 ? DIAS16.map((d, i) => { const k = u01(t, d, d + 0.55); return k <= 0 ? null : <Chiclete key={i} p={tratoEm(mix(U.boca + 0.01, UB - 0.006 * i, SAI(k)))} s={2.1} halo={1} r={[i, t, 0]} tinta={0.06} />; }) : null}
        {s.i === 4 ? <>{PILHA.map((p, i) => { const g = tratoEm(UB); return <Chiclete key={i} p={[g[0] + (p[0] - 3.6) * 0.8, g[1] + p[1] * 0.8, g[2] + 2 + p[2]]} s={1.7} halo={1 + 0.4 * Math.sin(t * 7)} r={[i, i * 2, 0]} tinta={0.06} />; })}<Alerta p={[19, -14, 4]} s={1.25} r={[0, -BY, 0]} /></> : null}</group></CenaC>); }
  if (s.i === 2) return (<CenaC t={t} pov={cam([3, 3, 36], [3.6, 2.4, 31], [1.4, 0, 0], [2.4, 0, 0], s.u, 36)} area={30}><Fumaca t={t} c={[0, 0, -30]} /><TuboH r={rHaustro(3.1, 3.6, 2.4 + 0.25 * PILHA16.filter((d) => t >= d).length)}><Monte t={t} n={(i) => u01(t, PILHA16[i] - 0.14, PILHA16[i])} /></TuboH></CenaC>);
  const o = -24 + ((s.tl * 30) % 22), volta = pulso(t, s.a + 0.72, 0.5) + pulso(t, M.travaram + 0.08, 0.5);
  return (<CenaC t={t} pov={cam([2.5, 3, 40], [1.5, 2.6, 37], [-0.5, 0, 0], [-0.5, 0, 0], s.u, 36)} area={30}><Fumaca t={t} c={[0, 0, -30]} /><TuboH r={rHaustro(3.1, 3.6, 3.7, [Math.min(-1.8, o) - 3.5 * volta, Math.min(-1.8, o - 11)])}><Monte t={t} n={() => 1} /></TuboH></CenaC>);
};

// ================= L17 · se juntaram numa bola; um só não faz isso =================
const FUNDE17 = P(17, 1);
const Bola: React.FC<{ p: Vec3; s: number; t: number }> = ({ p, s, t }) => s <= 0.01 ? null : (<group position={p} scale={s}><Chiclete s={[2.9, 3.3, 2.9]} r={[0.3, 0.2 * Math.sin(t), 0.4]} tinta={0.02} />{[[1.9, 1.5, 1.6], [-1.6, -1.8, 1.7], [-2, 1.4, 1.2], [1.4, -2, 1.4], [0, 0.3, 2.9]].map((q, i) => <Chiclete key={i} p={q as Vec3} s={1.25} r={[i, i * 2, i]} tinta={0.03} />)}</group>);
export const P17: React.FC = () => {
  const t = useT(), s = sub(17, t);
  if (s.i === 0) { const f = c01(mola(t, FUNDE17 - 0.04, 0.35)), b = pulso(t, FUNDE17, 0.3); return (
    <CenaC t={t} pov={olha([3.4, 2.4, 33 - 2 * s.u - 2 * b], [3.2, 0, 0], 36)} area={30}><Fumaca t={t} c={[0, 0, -30]} /><TuboH r={rHaustro(3.1, 3.6, 3.7 + 0.9 * f)}><Monte t={t} n={() => 1} funde={c01(f)} /><Bola p={[3.6, 0, 0.3]} s={f} t={t} /></TuboH></CenaC>); }
  if (s.i === 1) { const o = -20 + ((s.tl * 30) % 17); return (
    <CenaC t={t} pov={cam([7, 3, 21], [6, 2.4, 18], [3.4, 0, 0], [3.4, 0, 0], s.u, 40)} area={30}><Fumaca t={t} c={[0, 0, -30]} /><TuboH r={rHaustro(3.1, 3.6, 4.6 + 0.12 * Math.sin(t * 8), [Math.min(-3, o)])}><Bola p={[3.6, 0, 0.3]} s={1 + 0.02 * Math.sin(t * 8)} t={t} /></TuboH></CenaC>); }
  if (s.i === 2 || s.i === 3) { const gx = mix(-13, 13, u01(t, S(17, 2), S(17, 4))); return (
    <CenaC t={t} pov={olha([gx * 0.3 + 2, 3, 34], [gx * 0.3 + 0.5, 0, 0], 36)} area={30}><Fumaca t={t} c={[0, 0, -30]} /><TuboH r={rHaustro(4.2, gx, 1.2, [gx - 4.5])}><Chiclete p={[gx, -1.6 + 0.3 * Math.sin(t * 4), 0.4]} s={1.25} r={[t * 2, 0.4, t]} /></TuboH></CenaC>); }
  const y = 9 - 16 * s.u;
  return (<><CenaC t={t} pov={cam([0.6, 2, 76], [0.6, 1.6, 72], [0.6, 0, 0], [0.6, 0, 0], s.u, 34)} area={40}><Fumaca t={t} c={[0, 0, -30]} />
    <group position={[-6.2, 0, 0]}><Tubo cv={CV_V} r={rHaustro(2.6, 0, 4.1, [9 - ((s.tl * 14) % 7)], "y")} n={110} m={30} esp={0.6} rep={10} mi={mTec("fino", "#E7C28A", [2, 11])} /><Bola p={[0, 0, 0.3]} s={0.86} t={t} /></group>
    <group position={[6.9, 0, 0]}><Tubo cv={CV_V} r={rHaustro(3.3, y, 1.2, [y + 4.5], "y")} n={110} m={30} esp={0.6} rep={10} mi={mTec("fino", "#E7C28A", [2, 11])} /><Chiclete p={[0, y, 0.4]} s={1.25} r={[t * 2, 0.4, t]} /></group></CenaC><Divisor /></>);
};

// ================= L18 · revelação: pro seu corpo, o chiclete é só um passageiro =================
const U_EST = [U.boca + 0.012, U.estomago, U.delgado, 0.986], U_TRANS = uPerto([2, -12.5]);
const Estacao: React.FC<{ u: number; on: number; bate?: number }> = ({ u, on, bate = 0 }) => { const p = tratoEm(u); return (<group position={[p[0], p[1], p[2] + 1.3]} scale={1 + 0.35 * bate}>
  <Pc g={G("ch-estG", () => { const x = new THREE.CylinderGeometry(2.3, 2.3, 0.9, 32); x.rotateX(Math.PI / 2); return x; })} m={std("ch-estB", "#5A3A20", 0.5)} k={casca(0.12, "#F6E6C4")} sombra={false} ordem={11} />
  <Pc g={G("ch-estL", () => { const x = new THREE.CylinderGeometry(1.5, 1.5, 1.1, 28); x.rotateX(Math.PI / 2); return x; })} m={on > 0.5 ? mat("ch-estOn", () => new THREE.MeshStandardMaterial({ color: "#FFF6D6", emissive: new THREE.Color("#FFE9A8"), emissiveIntensity: 0.9, roughness: 0.3 })) : std("ch-estOff", "#8A6A4C", 0.6)} sombra={false} ordem={12} /></group>); };
const vagaoEm = (u: number, extra = 0): { p: Vec3; r: Vec3 } => { const q = TRATO.getPointAt(c01(u)), d = TRATO.getTangentAt(c01(u)); return { p: [q.x + d.x * extra, q.y + d.y * extra, q.z + 2.6], r: [0, 0, 0.5 * Math.atan2(d.y, Math.abs(d.x) + 0.25)] }; };
const Metro: React.FC<{ t: number; pov: Pov; u: number; extra?: number; sv?: number; rotulos?: boolean; sobre?: React.ReactNode }> = ({ t, pov, u, extra = 0, sv = 1, rotulos = false, sobre }) => { const v = vagaoEm(u, extra); return (
  <CenaC t={t} pov={pov} area={90} alvo={[0, 10, 0]} sobre={<>{rotulos ? U_EST.map((ue, i) => { const q = proj(pov, rotY(tratoEm(ue), BY)), on = t >= T_EST[i], esq = i === 1 || i === 3; return <Etq key={i} x={q[0] + (esq ? 215 : -215) + (i === 0 ? 30 : 0)} y={q[1] + (i === 0 ? -70 : 0)} texto={ESTACOES[i]} tam={52} escura={!on} bate={pulso(t, T_EST[i], 0.3)} />; }) : null}{sobre}</>}>
    <Fumaca t={t} c={[0, 20, -60]} raio={90} s={3} /><group rotation={[0, BY, 0]}><Corpo t={t} metro={1} vidroA={0.05} />{U_EST.map((ue, i) => <Estacao key={i} u={ue} on={t >= T_EST[i] ? 1 : 0} bate={pulso(t, T_EST[i], 0.35)} />)}<Vagao p={v.p} r={v.r} s={sv} t={t} /></group></CenaC>); };
const uMetro = (t: number) => { const ks: [number, number][] = [[S(18, 1), 0.004], [T_EST[0], U_EST[0]], [T_EST[1], U_EST[1]], [T_EST[2], U_EST[2]], [T_EST[3], U_EST[3] - 0.012], [S(18, 2), U_EST[3] - 0.006]]; for (let i = 0; i < ks.length - 1; i++) if (t <= ks[i + 1][0]) return mix(ks[i][1], ks[i + 1][1], c01((t - ks[i][0]) / (ks[i + 1][0] - ks[i][0]))); return ks[ks.length - 1][1]; };
const perto = (u: number, d: number, fov = 30, dy = 0): Pov => { const v = vagaoEm(u), w = rotY(v.p, BY); return olha([w[0] + d * 0.16, w[1] + d * 0.06 + dy, w[2] + d], [w[0], w[1] + dy, w[2]], fov); };
export const P18: React.FC = () => {
  const t = useT(), s = sub(18, t);
  if (s.i === 0) return <Metro t={t} pov={perto(0.004, mix(64, 52, s.u), 30, -3)} u={0.002 + 0.002 * s.u} sv={1.25} />;
  if (s.i === 1) { const z = pulso(t, HIT, 0.4); return <Metro t={t} pov={corpoPov(-21.5, 183 - 7 * z)} u={uMetro(t)} sv={2.3} rotulos />; }
  if (s.i === 2) { const u = U_TRANS + 0.012 - 0.014 * s.u; return <Metro t={t} pov={perto(u, mix(21, 17.5, s.u), 30, 0.2)} u={u} sv={1.25} />; }
  const u = mix(0.93, 0.972, s.u);
  return <Metro t={t} pov={perto(0.965, mix(70, 60, s.u), 30, 4)} u={u} sv={1.5} />;
};

// ================= L19 · o próximo já está descendo (loop) =================
export const P19: React.FC = () => {
  const t = useT(), s = sub(19, t);
  if (s.i === 0) { const k = s.u, f = c01((k - 0.35) / 0.65); return <Metro t={t} pov={perto(0.975, mix(60, 54, k), 30, 2 - 4 * k)} u={mix(0.972, 1, c01(k * 1.6))} extra={18 * c01((k - 0.62) / 0.38) ** 1.5} sv={1.5}
    sobre={<div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 90% at 50% 50%, #33231A, #1E130C)", opacity: 0.88 * f * f }} />} />; }
  if (s.i === 1) return <Zero tl={t - TL} t={t} largo />;
  return <Zero tl={t - TL} t={t} />;
};

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17, p18: P18, p19: P19 };

// ================= capas =================
/** capa 1 (principal): o frame 0 */
export const CenaCapa1: React.FC = () => <Zero tl={0} />;
/** capa 2: o chiclete ao lado de uma casca de milho no túnel do intestino, os dois inteiros */
export const CenaCapa2: React.FC = () => <ParTunel t={1.3} u={0.4} />;
/** capa 3: o calendário "7 ANOS" rachando sob o carimbo MITO, o chiclete pairando no centro */
export const CenaCapa3: React.FC = () => <CenaMito t={0.6} u={0.6} k={1} racha={1} quebra={0.07} goma={[0.5, -5.3, 4.5]} dy={1.7} />;
void [cx, R_INT, CV_H, PL, ESTACOES];
