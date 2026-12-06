// Cenas do Short "pontos": 12 planos (um por fala), sub-cortes em divisões iguais (tempo.ts). A câmera fica sempre
// dentro/ao redor da MESMA fatia de pele em vidro, de perto, sobre o fundo escuro-quente com partículas finas.
// Sem mão, sem rosto, sem sangue: a agulha e o fio se movem sozinhos.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { G, Inst, bola, mat, type Pov } from "../mosca/base";
import { c01, hash, mix, mola, pulso, useT } from "../papel/base";
import { l3, olha, proj } from "../cachorro/geo";
import { Etq, SAI, u01 } from "../pulmoes/base";
import { Calend, CenaC, Fumaca, Tesoura } from "../chiclete/pecas";
import { Agulha, Barra, COMP, Cura, Fatia, Fio, Luz, MENTA, MENTA_L, No, PartM, Pinca, Poeira, Ponto, Prateleira, Regua, Seta, W, XH, ZB, ZF, ZP, abre, amostra, arco, circ, def, mCoralV, noEm, pArco, tunel, type Est } from "./pecas";
import { CARIMBO1, CARIMBO11, CARIMBO3, CARIMBO8, CORTA, FILA3, HIT, HIT2, M, P, S, SUBN, TL, type IdPlano } from "./tempo";

const sub = (n: number, t: number) => { let i = 0; for (let k = 0; k < SUBN[n - 1]; k++) if (t >= S(n, k)) i = k; const a = S(n, i), b = S(n, i + 1); return { i, a, b, tl: t - a, u: c01((t - a) / (b - a)) }; };
/** câmera em órbita: olha para `alvo` a `dist`, girada `yaw` (0 = de frente, + = pela direita) e erguida `el`; o alvo cai em (540 − dx, 960 − dy) px */
const orb = (alvo: Vec3, dist: number, yaw: number, el: number, fov = 34, rol = 0, dy = 70, dx = 40): Pov => {
  const f: Vec3 = [-Math.sin(yaw) * Math.cos(el), -Math.sin(el), -Math.cos(yaw) * Math.cos(el)], r: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], u: Vec3 = [-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el)];
  const k = (2 * dist * Math.tan((fov * Math.PI) / 360)) / 1920, a: Vec3 = [alvo[0] + r[0] * dx * k - u[0] * dy * k, alvo[1] + r[1] * dx * k - u[1] * dy * k, alvo[2] + r[2] * dx * k - u[2] * dy * k];
  return olha([a[0] - f[0] * dist, a[1] - f[1] * dist, a[2] - f[2] * dist], a, fov, rol);
};
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center" };
/** carimbo seco (sépia-escuro sobre creme, nunca numa cor reservada); cai de 2,3× para 1× */
const Carimbo: React.FC<{ x: number; y: number; texto: string; sub?: string; tam: number; rot: number; k: number; bate?: number }> = ({ x, y, texto, sub: s2, tam, rot, k, bate = 0 }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, color: N.tinta, padding: `${Math.round(tam * 0.14)}px ${Math.round(tam * 0.3)}px`, border: `${Math.round(tam * 0.085)}px solid ${N.tinta}`, borderRadius: Math.round(tam * 0.12), backgroundColor: "rgba(249,242,224,0.93)", transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${mix(2.3, 1, c01(k)) * (1 + 0.1 * bate)})`, opacity: c01(k * 4), boxShadow: "0 8px 0 rgba(20,12,6,0.45)", letterSpacing: "0.02em" }}>{texto}{s2 ? <div style={{ fontSize: Math.round(tam * 1.7), marginTop: Math.round(tam * 0.06) }}>{s2}</div> : null}</div>
);
const Divisor: React.FC = () => <div style={{ position: "absolute", left: 496, top: 640, width: 8, height: 560, borderRadius: 4, backgroundColor: N.papelL, opacity: 0.9, boxShadow: "0 0 0 3px rgba(43,29,20,0.6)" }} />;
const compr = (pts: Vec3[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) : 0), 0);

// ---------- o mundo: fundo escuro-quente, fumaça fina, partículas, a fatia ----------
type MP = { t: number; pov: Pov; e: Est; brilho?: number; vid?: number; sobre?: React.ReactNode; children?: React.ReactNode };
const Mundo: React.FC<MP> = ({ t, pov, e, brilho, vid, sobre, children }) => (
  <CenaC t={t} pov={pov} area={11} alvo={[0, -1, 0]} amb={0.6} dir={0.95} sobre={sobre}>
    <Fumaca t={t} c={[0, -2, -24]} raio={28} n={14} s={1.1} /><Poeira t={t} />
    <Fatia e={e} brilho={brilho} vid={vid} />
    {children}
  </CenaC>
);
const Z0 = ZP[0];
const E0: Est = {};
const e1 = (a: number, f?: number): Est => ({ pts: [[Z0, a, f]] });
const E3 = (fecha = 0, a = 0.85): Est => ({ fecha, pts: ZP.map((z) => [z, a] as [number, number]) });
const Pontos3: React.FC<{ e: Est; folga?: number; n?: number }> = ({ e, folga = 0, n = 3 }) => <>{ZP.slice(0, n).map((z) => <Ponto key={z} e={e} z={z} folga={folga} />)}</>;
/** de onde o fio vem esticado (fora do quadro, no alto à esquerda) */
const A0: Vec3 = [-9, 6.6, Z0 + 0.7];
/** a agulha passando pelo círculo do ponto, com o fio atrás; `al` = ângulo da ponta (graus) */
const Passa: React.FC<{ al: number; e: Est }> = ({ al, e }) => { const k = circ(e), be = al - COMP, hL: Vec3 = [-k.xh - 0.1, 0.1, Z0 + 0.02], cauda = pArco(k.c, be);
  const pts: Vec3[] = be <= k.ae ? [A0, [mix(A0[0], cauda[0], 0.5), mix(A0[1], cauda[1], 0.5) - 0.25, mix(A0[2], cauda[2], 0.5)], cauda] : [A0, l3(A0, hL, 0.6), hL, ...arco(k.ae + 2, Math.min(be, k.as), k.c, 10), ...(be > k.as ? [cauda] : [])];
  return <><Agulha a={al} c={k.c} /><Fio pts={pts} /></>; };
/** depois de sair: a agulha sobe e puxa o fio pelo túnel (`q` 0 → 1 = afasta; `sag` = barriga do fio ainda frouxo) */
const Puxa: React.FC<{ e: Est; q: number; sag?: number }> = ({ e, q, sag = 0 }) => { const c: Vec3 = [mix(0.5, 4.6, q), mix(1.7, 5.6, q), Z0], a = 470 + 40 * Math.min(q, 1.5), T = tunel(e, Z0), L = T[0], R = T[T.length - 1], cauda = pArco(c, a - COMP), m = l3(R, cauda, 0.5);
  return <><Agulha a={a} c={c} /><Fio pts={[A0, l3(A0, L, 0.6), [L[0] - 0.1, L[1] + 0.2, Z0], ...T, [R[0] + 0.08, R[1] + 0.2, Z0], [m[0] + 0.3 * sag, m[1] - 0.9 * sag, m[2] + 0.5 * sag], cauda]} /></>; };

// ================= FRAME 0 (e o fim do loop): a agulha JÁ atravessando as duas beiras, o fio esticado, a pele franzindo =================
export const Zero: React.FC<{ tl: number; t?: number; perto?: boolean }> = ({ tl, t = tl, perto = false }) => {
  const e = e1(Math.max(0, 0.14 + 0.12 * tl), 0.95), pov = perto ? orb([0.4, 0.3, Z0], 24.5 - 5 * tl, -0.34, 0.6, 34, 0.025) : orb([0, 0.2, Z0 - 0.6], 37 - 6 * tl, 0.2, 0.5, 34);
  return <Mundo t={t} pov={pov} e={e}><Passa al={384 + 62 * tl} e={e} /></Mundo>;
};

// ================= L01 · gancho =================
export const P01: React.FC = () => {
  const t = useT(), s = sub(1, t);
  if (s.i === 0) return <Zero tl={t} perto={t >= P(1, 1)} />;
  if (s.i === 1) { const e = e1(0.24, 1), k = circ(e); return <Mundo t={t} pov={orb([k.xh, 0.55, Z0], mix(11, 8.4, s.u), 0.78, 0.36, 36, 0.03)} e={e}><Passa al={mix(350, 418, SAI(s.u))} e={e} /></Mundo>; }
  if (s.i === 2) { const e = e1(mix(0.24, 0.42, s.u), 1); return <Mundo t={t} pov={orb([0.3, 0.7, Z0], mix(15, 13.4, s.u), -0.62, 0.1, 36)} e={e}><Puxa e={e} q={mix(0.22, 0.6, s.u)} sag={1 - SAI(s.u * 1.5)} /></Mundo>; }
  if (s.i === 3) { const e = e1(mix(0.42, 0.64, SAI(s.u)), 1); return <Mundo t={t} pov={orb([0, 0, Z0 - 0.3], mix(10.6, 9.4, s.u), 0.22, 0.95, 36, -0.04)} e={e}><Puxa e={e} q={0.72} /></Mundo>; }
  const e = e1(0.66, 1);
  if (s.i === 4) { const b = pulso(t, CARIMBO1, 0.3), pov = orb([0.5, 1.0, Z0], 16.4 - 0.5 * s.u, -0.28, 0.42, 34, 0.02 * b * Math.sin(t * 90)), q = proj(pov, [2.9, 2.0, Z0]);
    return <Mundo t={t} pov={pov} e={e} sobre={<Carimbo x={Math.min(560, Math.max(440, q[0]))} y={Math.min(960, Math.max(780, q[1]))} texto="NÃO É O PONTO" tam={96} rot={-7} k={u01(t, CARIMBO1 - 0.1, CARIMBO1)} bate={b} />}><Puxa e={e} q={0.78} /></Mundo>; }
  return <Mundo t={t} pov={orb([0, -1.6, 0], mix(47, 45, s.u), 0.3 + 1.1 * pulso(t, s.a, 0.22), 0.4, 34, 0, -40)} e={e}><Puxa e={e} q={mix(0.9, 1.7, s.u)} /></Mundo>;
};

// ================= L02 · a agulha passa pelas duas beiras, o fio puxa =================
export const P02: React.FC = () => {
  const t = useT(), s = sub(2, t);
  if (s.i === 0) return <Mundo t={t} pov={orb([0, -1.9, 0], mix(45, 41, s.u), 0.14, 0.13, 34, 0, -60)} e={E0}><Passa al={mix(140, 190, s.u)} e={E0} /></Mundo>;
  if (s.i === 1) return <Mundo t={t} pov={orb([-XH, 0.15, Z0], mix(9.6, 8, s.u), -0.55, 0.32, 36)} e={e1(0, 0.4 + 0.6 * s.u)}><Passa al={mix(192, 250, s.u)} e={E0} /></Mundo>;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, -1.15, ZF], mix(9.6, 8.3, s.u), 0.28, 0.34, 36)} e={e1(0, 1)}><Passa al={mix(250, 322, s.u)} e={E0} /></Mundo>;
  if (s.i === 3) return <Mundo t={t} pov={orb([XH - 0.3, 0.4, Z0], mix(11.4, 9.8, s.u), 0.3, 0.8, 36, 0.05)} e={e1(0, 1)}><Passa al={mix(338, 446, s.u)} e={E0} /></Mundo>;
  if (s.i === 4) { const a = 0.85 * Math.min(1.08, mola(t, M.puxa, 0.55)), e = e1(a, 1); return <Mundo t={t} pov={orb([0.2, -0.2, Z0], mix(20, 18, s.u), 0.32, 0.5)} e={e}><Puxa e={e} q={mix(0.45, 0.85, c01(a / 0.85) * 0.6 + 0.4 * s.u)} sag={1 - u01(t, s.a, s.a + 0.14)} /></Mundo>; }
  const lk = c01(mola(t, s.a + 0.22, 0.42)), e = e1(0.85, 1);
  return <Mundo t={t} pov={orb([0, 0, Z0 - 0.5], mix(15, 13.6, s.u), 0, 1.25, 34, 0.08 - 0.06 * s.u)} e={e}><Ponto e={e} z={Z0} laco={lk} no={0.25 + 0.75 * lk} /></Mundo>;
};

// ================= L03 · o ponto só segura =================
export const P03: React.FC = () => {
  const t = useT(), s = sub(3, t), e = e1(0.85, 1), K = noEm(e, Z0);
  if (s.i === 0) return <Mundo t={t} pov={orb(K, mix(6.4, 5.6, s.u), -0.45 + 0.12 * s.u, 0.5, 36)} e={e}><Ponto e={e} z={Z0} no={1 + 0.12 * pulso(t, s.a + 0.12, 0.25)} /></Mundo>;
  if (s.i === 1) return <Mundo t={t} pov={orb([0, 0.1, Z0], mix(21.5, 20, s.u), 0.25 + 0.1 * s.u, 0.72)} e={e}><Ponto e={e} z={Z0} />
    {[-1, 1].flatMap((l) => [-0.8, 0.8].map((dz, j) => <Seta key={`${l}${j}`} p={[l * (3.35 - 0.5 * ((s.tl * 1.6 + 0.3 * j) % 1)), 0.4, Z0 + dz * 0.9]} d={-l} s={c01(mola(t, s.a - 0.05 + 0.07 * j, 0.25)) * 1.7} />))}</Mundo>;
  if (s.i === 2) { const a = (i: number) => 0.85 * Math.min(1.06, mola(t, FILA3[i], 0.3)), e3: Est = { pts: [[ZP[0], 0.85, 1], [ZP[1], a(1)], [ZP[2], a(2)]] };
    return <Mundo t={t} pov={orb([0, -0.3, 0], mix(27, 24.5, s.u), 0.5, 0.62)} e={e3}>{ZP.map((z, i) => (i === 0 || t >= FILA3[i] ? <Ponto key={z} e={e3} z={z} no={i === 0 ? 1 + 0.2 * pulso(t, FILA3[0], 0.2) : c01(mola(t, FILA3[i], 0.25))} laco={i === 0 ? 1 : c01(mola(t, FILA3[i], 0.25))} /> : null))}</Mundo>; }
  const b = pulso(t, CARIMBO3, 0.3);
  return <Mundo t={t} pov={orb([0, 0.2, mix(2.6, -1.8, SAI(s.u))], 11.5, 0.72, 0.32, 36, 0.015 * b * Math.sin(t * 90))} e={E3()} sobre={<Carimbo x={500} y={930} texto="SÓ SEGURA" tam={122} rot={-6} k={u01(t, CARIMBO3 - 0.1, CARIMBO3)} bate={b} />}><Pontos3 e={E3()} /></Mundo>;
};

// ---------- luz menta nas duas beiras do corte ----------
const Beiras: React.FC<{ e: Est; k: number; t: number; s?: number }> = ({ e, k, t, s = 1 }) => (<>{[-1, 1].flatMap((l) => [...Array.from({ length: 8 }, (_, i) => { const z = mix(ZB + 0.4, ZF - 0.2, i / 7), p = def(e, l * 0.05, 0, z); return <Luz key={`${l}t${i}`} p={[p[0], p[1] + 0.12, z]} s={1.5 * s} a={k * (0.5 + 0.14 * Math.sin(t * 5 + i * 1.3))} />; }),
  ...[0.9, 1.9, 2.8].map((d, i) => { const p = def(e, l * 0.05, -d, ZF); return <Luz key={`${l}f${i}`} p={[p[0], p[1], ZF + 0.15]} s={1.3 * s} a={k * 0.5} />; })])}</>);

// ================= L04 · quem fecha é o corpo =================
export const P04: React.FC = () => {
  const t = useT(), s = sub(4, t), e = E3();
  if (s.i === 0) { const k = SAI(s.u); return <Mundo t={t} pov={orb([0, -1.6, 0], mix(44, 40, s.u), -0.28, 0.2, 34, 0, -40)} e={e} brilho={0.75 * k} vid={0.7 * k}><Pontos3 e={e} /></Mundo>; }
  if (s.i === 1) return <Mundo t={t} pov={orb([0, -0.7, ZF - 0.6], mix(15, 13.5, s.u), 0.22, 0.45)} e={e} brilho={0.75} vid={0.7}><Pontos3 e={e} /><Beiras e={e} k={Math.min(1.25, mola(t, s.a + 0.04, 0.4))} t={t} /></Mundo>;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, -0.3, 1.2], mix(9.6, 8.6, s.u), 0.22, 0.8, 34, 0.04)} e={e} brilho={0.75} vid={0.7}><Pontos3 e={e} /><Beiras e={e} k={0.7} t={t} s={0.7} /><PartM e={e} t={t * 1.6} n={70} s={1.2} /></Mundo>;
  return <Mundo t={t} pov={orb([0, -1.6, 0], mix(31, 28.5, s.u), 0.3, 0.36, 34, 0, -40)} e={e} brilho={0.75} vid={0.7}><Pontos3 e={e} /><Beiras e={e} k={0.8 + 0.3 * pulso(t, M.corpo4, 0.4)} t={t} /><PartM e={e} t={t * 1.4} n={70} s={1.6} /></Mundo>;
};

// ---------- L05: as células de defesa (esferas coral de vidro) e os grãos de poeira ----------
const R_CEL = 0.36, ZC = [1.3, -1.1, 0.9, -1.45, 1.65, -0.8, 3.15];
const celula = (e: Est, i: number, q: number, t: number): Vec3 => { const sd = i % 2 ? 1 : -1, z = ZC[i % ZC.length] + (q >= 1 ? 0.22 * Math.sin(t * 1.5 + i * 2) : 0), lip = def(e, 1e-4, 0, z)[1], yc = lip + Math.sqrt(Math.max(0.03, R_CEL * R_CEL - abre(e, z) ** 2)), x0 = 2.4 + 1.5 * hash(i, 72);
  if (q >= 1) return [0.05 * Math.sin(t * 2 + i), yc, z]; const k = SAI(c01(q)), u = sd * mix(x0, 0.02, k), w = def(e, u, 0, z); return [w[0], mix(w[1] + R_CEL, yc, c01((k - 0.8) / 0.2)), z]; };
const GR = Array.from({ length: 12 }, (_, i) => ({ u: (i % 2 ? 1 : -1) * (0.2 + 0.55 * hash(i, 81)), z: [1.5, -0.9, 0.7, -1.6, 1.9, -0.6, 3.2, 1.1, -1.25, 0.45, -2.0, 2.95][i], s: 0.07 + 0.05 * hash(i, 82) }));
const Celulas: React.FC<{ e: Est; t: number; q: (i: number) => number; n?: number }> = ({ e, t, q, n = 7 }) => { const f = (esc: number, dy = 0) => (i: number, o: THREE.Object3D) => { const p = celula(e, i, q(i), t); o.position.set(p[0] + dy * 0.3, p[1] + dy, p[2]); o.rotation.set(0, 0, -p[0] / R_CEL); o.scale.setScalar(esc); };
  return (<><Inst g={bola(18)} m={mat("pt-nucleo", () => new THREE.MeshStandardMaterial({ color: "#E0503C", roughness: 0.4 }))} n={n} sombra={false} ordem={6} f={f(R_CEL * 0.42)} /><Inst g={bola(28)} m={mCoralV()} n={n} ordem={7} f={f(R_CEL)} /><Inst g={bola(10)} m={mat("pt-brilhoC", () => new THREE.MeshBasicMaterial({ color: "#FFF1EA", transparent: true, opacity: 0.85 }))} n={n} sombra={false} ordem={8} f={f(R_CEL * 0.14, R_CEL * 0.62)} /></>); };
const Graos: React.FC<{ e: Est; k?: number }> = ({ e, k = 0 }) => <Inst g={G("pt-grao", () => new THREE.IcosahedronGeometry(1, 0))} m={mat("pt-graoM", () => new THREE.MeshStandardMaterial({ color: "#6E4A26", roughness: 0.8, flatShading: true }))} n={GR.length} f={(i, o) => { if (i / GR.length < k) { o.scale.setScalar(0); return; } const g = GR[i], p = def(e, g.u, 0, g.z); o.position.set(p[0], p[1] + g.s * 0.7, p[2]); o.rotation.set(i, i * 2, i * 3); o.scale.setScalar(g.s); }} />;

// ================= L05 · a tampa e as células de defesa (CORAL, só aqui; gel translúcido) =================
export const P05: React.FC = () => {
  const t = useT(), s = sub(5, t), e = E3(), G1 = 0.95;
  if (s.i === 0) return <Mundo t={t} pov={orb([0, -1.6, ZF], mix(9.8, 8.6, s.u), 0.22, 0.26, 36)} e={e}><Pontos3 e={e} /><Graos e={e} /><Cura e={e} gel={Math.max(0.12, G1 * SAI(s.u * 1.15))} coral duro={0} onda={1} t={t} /></Mundo>;
  if (s.i === 1) { const d = SAI(s.u); return <Mundo t={t} pov={orb([0, -0.75, ZF - 0.3], mix(6.9, 6.2, s.u), -0.38, 0.55, 36)} e={e}><Pontos3 e={e} /><Graos e={e} /><Cura e={e} gel={G1} coral duro={d} onda={1 - d} t={t} /><Luz p={[mix(-0.4, 0.4, s.u), -0.45, ZF - mix(0.1, 1.6, s.u)]} s={0.9} a={0.5 * Math.sin(Math.PI * s.u)} c="#FFFFFF" soma /></Mundo>; }
  const tc = t - S(5, 2), q = (i: number) => (tc + 0.5 - 0.2 * i) / 0.9;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, 0.1, 0.6], mix(14.5, 13.2, s.u), 0.5, 0.82)} e={e}><Pontos3 e={e} /><Graos e={e} /><Cura e={e} gel={G1} coral t={t} /><Celulas e={e} t={t} q={q} /></Mundo>;
  if (s.i === 3) { const te = M.celulas + 0.12, k = SAI(u01(t, s.a, te)), g = GR[0], pg = def(e, g.u, 0, g.z), c = celula(e, 0, 1, 0), pc: Vec3 = [mix(c[0] - 0.25, pg[0] * 0.75, k), c[1], mix(c[2], g.z, k)], b = pulso(t, te, 0.3), dentro = u01(t, te - 0.1, te + 0.12);
    return <Mundo t={t} pov={orb([(pg[0] + c[0]) / 2 - 0.1, 0.3, (g.z + c[2]) / 2], mix(7.4, 6.6, s.u), 0.34, 0.6, 36)} e={e}><Pontos3 e={e} /><Cura e={e} gel={G1} coral t={t} />
      <mesh geometry={G("pt-grao", () => new THREE.IcosahedronGeometry(1, 0))} material={mat("pt-graoM", () => new THREE.MeshStandardMaterial({ color: "#6E4A26", roughness: 0.8, flatShading: true }))} position={[mix(pg[0], pc[0], dentro), mix(pg[1] + 0.08, pc[1], dentro), mix(pg[2], pc[2], dentro)]} scale={0.11 * (1 - 0.75 * u01(t, te + 0.1, te + 0.4))} rotation={[t * 3, 1, 2]} castShadow />
      <group position={pc} scale={R_CEL * (1 + 0.3 * b)}><mesh geometry={bola(18)} material={mat("pt-nucleo", () => new THREE.MeshStandardMaterial({ color: "#E0503C", roughness: 0.4 }))} scale={0.42} position={[-0.25, 0.1, -0.2]} /><mesh geometry={bola(32)} material={mCoralV()} castShadow renderOrder={7} /><mesh geometry={bola(10)} material={mat("pt-brilhoC", () => new THREE.MeshBasicMaterial({ color: "#FFF1EA", transparent: true, opacity: 0.85 }))} scale={0.14} position={[0.2, 0.62, 0.5]} renderOrder={8} /></group>
      <Luz p={[pc[0], pc[1], pc[2]]} s={2.6} a={0.55 * b} c={CORAL_GLOW} soma /></Mundo>; }
  if (s.i === 4) return <Mundo t={t} pov={orb([0, -0.3, 0.6], 11.5, mix(0.95, -0.4, s.u), 0.78)} e={e}><Pontos3 e={e} /><Graos e={e} k={0.25 + 0.75 * s.u} /><Cura e={e} gel={G1} coral t={t} /><Celulas e={e} t={t * 1.8} q={() => 1} /></Mundo>;
  return <Mundo t={t} pov={orb([0, -1.0, Z0], mix(19.5, 18.5, s.u), 0.3 + 1.0 * pulso(t, s.a, 0.22), 0.42)} e={e}><Pontos3 e={e} /><Cura e={e} gel={G1} coral t={t} /><Celulas e={e} t={t} q={() => 1} /></Mundo>;
};
const CORAL_GLOW = "#FF9C8C";

// ================= L06 · os fios de colágeno (MENTA) costuram por dentro =================
export const P06: React.FC = () => {
  const t = useT(), s = sub(6, t), e = E3(), G1 = 0.95;
  if (s.i === 0) return <Mundo t={t} pov={orb([0, -1.75, ZF], mix(9.2, 8.2, s.u), -0.16, 0.2, 36)} e={e}><Pontos3 e={e} /><Cura e={e} gel={G1} fib={0.08 + 0.56 * s.u} /></Mundo>;
  if (s.i === 1) return <Mundo t={t} pov={olha([0.14, -0.55 - 0.25 * s.u, ZF + 2.5 - 0.6 * s.u], [0, -1.75, 0], 42, 0.03 * Math.sin(s.u * 3))} e={e}><Pontos3 e={e} /><Cura e={e} gel={G1} fib={0.62 + 0.3 * s.u} /></Mundo>;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, -0.2, Z0 - 0.5], mix(12, 11, s.u), 0.12, 1.2, 34, 0.05)} e={e}><Pontos3 e={e} /><Cura e={e} gel={G1} fib={0.94} /><Beiras e={e} k={0.25} t={t} s={0.6} /></Mundo>;
  if (s.i === 3) return <Mundo t={t} pov={orb([0, -0.7, 1.6], 12, mix(-1.0, 1.05, s.u), 0.62)} e={e}><Pontos3 e={e} /><Cura e={e} gel={G1} fib={0.94 + 0.06 * s.u} /></Mundo>;
  return <Mundo t={t} pov={orb([0, -1.3, ZF], mix(7.6, 6.2, SAI(s.u * 2.5)), 0.3, 0.3, 36)} e={e}><Pontos3 e={e} /><Cura e={e} gel={G1} fib={1} /><Luz p={[0, -1.4, ZF + 0.2]} s={3.2} a={0.45 * pulso(t, s.a, 0.5)} /></Mundo>;
};

// ================= L07 · a pele nova cobre das beiras para o meio =================
export const P07: React.FC = () => {
  const t = useT(), s = sub(7, t), e = E3(), C = { e, gel: 0.95, fib: 1 };
  if (s.i === 0) return <Mundo t={t} pov={orb([0, 0, 0.8], mix(15.5, 14.4, s.u), 0, 1.3, 34, 0.1)} e={e}><Pontos3 e={e} /><Cura {...C} pele={0.06 + 0.4 * s.u} /></Mundo>;
  if (s.i === 1) return <Mundo t={t} pov={orb([-0.1, -0.1, 2.0 - 0.5 * s.u], 5.2, 0.95, 0.5, 36)} e={e}><Pontos3 e={e} /><Cura {...C} pele={0.42 + 0.3 * s.u} /></Mundo>;
  if (s.i === 2) { const te = s.b - 0.22, k = u01(t, s.a, te); return <Mundo t={t} pov={orb([0, 0, 1.2], mix(7.6, 7, s.u), 0.3, 1.05, 36)} e={e}><Pontos3 e={e} /><Cura {...C} pele={0.72 + 0.28 * k} luz={pulso(t, te, 0.3)} />{[0.2, 0.8, 1.4, 2.0].map((z) => <Luz key={z} p={[0, 0.1, z]} s={1.5} a={0.9 * pulso(t, te, 0.25)} c={MENTA_L} soma />)}</Mundo>; }
  if (s.i === 3) return <Mundo t={t} pov={orb([0, -0.6, ZF], mix(6.8, 6.2, s.u), -0.22, 0.12, 36)} e={e}><Pontos3 e={e} /><Cura {...C} pele={1} /></Mundo>;
  return <Mundo t={t} pov={orb([0, -0.9, 0], mix(18, 30, SAI(s.u)), 0.42, 0.56)} e={e}><Pontos3 e={e} /><Cura {...C} pele={1} /></Mundo>;
};

// ================= L08 · o ponto não cura nada, só aproxima =================
const EL: Est = { larg: 2.6, pts: ZP.map((z) => [z, 0.85] as [number, number]) }, ER: Est = { larg: 2.6 }, XS = 3.1;
const Duas: React.FC<{ t: number; pov: Pov; regua?: number; part?: number; barras?: [number, number]; sobre?: React.ReactNode }> = ({ t, pov, regua = 0, part = 0, barras, sobre }) => { const zr = 1.2, aL = abre(EL, zr), aR = abre(ER, zr);
  return (<CenaC t={t} pov={pov} area={12} alvo={[0, -1, 0]} amb={0.6} dir={0.95} sobre={sobre}>
    <Fumaca t={t} c={[0, -2, -24]} raio={28} n={14} s={1.1} /><Poeira t={t} />
    <group position={[-XS, 0, 0]}><Fatia e={EL} /><Pontos3 e={EL} /><Cura e={EL} gel={0.95} fib={1} pele={1} />{regua > 0 ? <Regua x0={-aL} x1={aL} z={zr} y={0.4 + 0.6 * regua} /> : null}{part > 0 ? <PartM e={EL} t={t * 1.3} n={60} k={0.12} s={1.9} /> : null}{barras ? <Barra p={[0, 0.25, 0.4]} h={barras[0]} hmax={6.3} /> : null}</group>
    <group position={[XS, 0, 0]}><Fatia e={ER} /><Cura e={ER} gel={0.55} fib={0.5} pele={0.22} />{regua > 0 ? <Regua x0={-aR} x1={aR} z={zr} y={0.4 + 0.6 * regua} /> : null}{part > 0 ? <PartM e={ER} t={t * 1.3} n={60} k={1} s={1.9} /> : null}{barras ? <Barra p={[0, 0.25, 0.4]} h={barras[1]} hmax={6.3} /> : null}</group>
  </CenaC>); };
export const P08: React.FC = () => {
  const t = useT(), s = sub(8, t), e = E3(), C = { e, gel: 0.95, fib: 1, pele: 1 };
  if (s.i === 0) { const b = pulso(t, CARIMBO8, 0.3); return <Mundo t={t} pov={orb([0, 0.25, Z0], mix(9.6, 9, s.u), -0.32, 0.52, 36, 0.015 * b * Math.sin(t * 90))} e={e} sobre={<Carimbo x={500} y={880} texto="NÃO CURA" tam={128} rot={-7} k={u01(t, CARIMBO8 - 0.1, CARIMBO8)} bate={b} />}><Pontos3 e={e} /><Cura {...C} /></Mundo>; }
  if (s.i === 1) return <Duas t={t} pov={orb([0, -1.3, 0.4], mix(39, 37.5, s.u), 0, 0.5, 34)} regua={c01(mola(t, s.a + 0.2, 0.3))} sobre={<Divisor />} />;
  if (s.i === 2) return <Duas t={t} pov={orb([0, -0.2, 1.0], mix(29, 27.5, s.u), 0, 0.85, 34)} regua={1} part={1} sobre={<Divisor />} />;
  if (s.i === 3) return <Duas t={t} pov={orb([0, 0.25, 0.4], 40, 0, 0.3, 34, 0, -170)} barras={[1.3 * SAI(u01(t, s.a, s.a + 0.14)), 5.7 * SAI(u01(t, s.a, s.a + 0.54))]} part={1} />;
  return <Mundo t={t} pov={orb([0, 0, Z0 - 0.4], mix(20.5, 19, s.u), 0.36, 0.6)} e={e}><Pontos3 e={e} /><Cura {...C} />{[-1, 1].map((l) => <Seta key={l} p={[l * (3.35 - 0.5 * ((s.tl * 1.5) % 1)), 0.4, Z0 + 0.7]} d={-l} s={1.7} />)}</Mundo>;
};

// ================= L09 · em dias ou semanas o corpo se segura sozinho =================
export const P09: React.FC = () => {
  const t = useT(), s = sub(9, t);
  const cal = (texto: string, vira: number, yaw: number) => { const e = E3(0.2), C = { e, gel: 0.95, fib: 1, pele: 1, matura: texto === "DIAS" ? 0.15 : 0.9 };
    return <Mundo t={t} pov={orb([0, 1.3, 2.4], mix(27, 25.4, s.u), yaw, 0.3, 34, 0, 40)} e={e}><Pontos3 e={e} folga={texto === "DIAS" ? 0 : 1} /><Cura {...C} /><Calend texto={texto} sub="CALENDÁRIO" p={[0.3, 3.5, 3.6]} s={0.46} r={[-0.12, yaw * 0.8, 0.03]} vira={vira} pag /></Mundo>; };
  if (s.i === 0) return cal("DIAS", 0.5 + s.tl * 7, 0.3);
  if (s.i === 1) { const m = 0.15 + 0.6 * s.u, e = E3(0.2 + 0.15 * s.u); return <Mundo t={t} pov={orb([0, -1.2, ZF], mix(8.4, 7.8, s.u), 0.26, 0.26, 36)} e={e}><Pontos3 e={e} /><Cura e={e} gel={0.95} fib={1} pele={1} matura={m} /><Calend texto="DIAS" sub="CALENDÁRIO" p={[-2.5, 1.5, 1.4]} s={0.2} r={[-0.1, 0.3, 0]} vira={s.tl * 8} pag /></Mundo>; }
  if (s.i === 2) { const e = E3(0.38); return <Mundo t={t} pov={orb([0, 0.3, Z0], mix(8.8, 8.1, s.u), -0.5, 0.6, 36)} e={e}><Pontos3 e={e} folga={SAI(s.u * 1.3)} /><Cura e={e} gel={0.95} fib={1} pele={1} matura={0.75 + 0.2 * s.u} /></Mundo>; }
  if (s.i === 3) return cal("SEMANAS", Math.min(3, 0.4 + s.tl * 9), -0.25);
  const e = E3(0.45 - 0.035 * Math.max(0, Math.sin((t - s.a - 0.26) * 9)) * u01(t, s.a + 0.26, s.a + 0.3)), zt = 1.2, pg = (l: number) => def(e, l * 0.42, 0, zt), puxa = 0.12 * Math.max(0, Math.sin((t - s.a - 0.26) * 9)) * u01(t, s.a + 0.26, s.a + 0.3);
  return <Mundo t={t} pov={orb([0, 0.9, 0.9], mix(15.5, 14.5, s.u), 0.28, 0.52)} e={e}><Pontos3 e={e} folga={1} /><Cura e={e} gel={0.95} fib={1} pele={1} matura={1} />
    {[-1, 1].map((l, i) => { const p = pg(l), k = u01(t, s.a + 0.1 + 0.16 * i - 0.12, s.a + 0.1 + 0.16 * i); return <Pinca key={l} p={[p[0] + l * (puxa + 0.8 * (1 - SAI(k))), p[1] - 0.05 + 0.6 * (1 - SAI(k)), zt]} r={[0, 0, -l * 0.62]} abre={1 - k} s={0.8} />; })}</Mundo>;
};

// ================= L10 · o ponto sai, fica a linha =================
const EF = (f = 0.6) => E3(f);
const Cicatriz: React.FC<{ e: Est; luz?: number }> = ({ e, luz = 0 }) => <Cura e={e} gel={0.95} fib={1} pele={1} matura={1} luz={Math.min(1, luz)} />;
export const P10: React.FC = () => {
  const t = useT(), s = sub(10, t), e = EF(0.55);
  const T = tunel(e, Z0), L = T[0], R = T[T.length - 1], K = noEm(e, Z0, 1), lip = def(e, 1e-4, 0, Z0)[1], xc = mix(R[0], K[0], 0.45);
  if (s.i === 0) { const k = u01(t, CORTA, CORTA + 0.14), cortado = t >= CORTA, salta = 0.35 * Math.min(1.1, mola(t, CORTA, 0.3));
    return <Mundo t={t} pov={orb([0.1, 0.5, Z0], mix(8.6, 7.9, s.u), -0.3, 0.5, 36)} e={e}>
      {cortado ? <><Fio pts={[[xc - 0.2 - salta * 0.4, lip + 0.5 + salta, Z0 + 0.25], K, [L[0] + 0.06, L[1] + 0.14, Z0], ...T, [R[0] - 0.05, R[1] + 0.14, Z0], [xc + 0.15 + salta * 0.5, lip + 0.45 + salta, Z0 - 0.1]]} /><No p={K} r={[1, 0.3, 0.4]} /></> : <Ponto e={e} z={Z0} folga={1} />}
      {ZP.slice(1).map((z) => <Ponto key={z} e={e} z={z} folga={1} />)}<Cicatriz e={e} />
      <Tesoura p={[xc + 0.05, lip + 0.55 + 2.75 + 1.6 * (1 - SAI(u01(t, s.a - 0.05, CORTA - 0.14))) + 1.2 * SAI(k), Z0 + 0.05]} r={[0, 0.95, Math.PI]} abre={cortado ? 0.25 * k : 1 - u01(t, CORTA - 0.1, CORTA)} s={0.9} /></Mundo>; }
  if (s.i === 1) { const curl: Vec3[] = Array.from({ length: 16 }, (_, j) => { const f = (j + 1) * 0.75; return [K[0] - 0.4 - 0.26 * (j + 1) + 0.4 * Math.sin(f), K[1] + 0.3 + 0.34 * (j + 1), Z0 + 0.5 * Math.cos(f)] as Vec3; });
    const base: Vec3[] = [[xc + 0.6, lip + 0.8, Z0 - 0.1], [R[0] - 0.05, R[1] + 0.14, Z0], ...[...T].reverse(), [L[0] + 0.06, L[1] + 0.14, Z0], K], L0 = compr(base), cam = [...base, ...curl], d = (compr(cam) - L0) * SAI(s.u * 1.05), tr = amostra(cam, d, d + L0, 30);
    return <Mundo t={t} pov={orb([-1.5, 1.4, Z0], mix(11, 12, s.u), -0.4, 0.42, 36)} e={e}><Fio pts={tr} /><No p={tr[tr.length - 1]} r={[1 + s.tl * 5, 0.3, 0.4]} />{ZP.slice(1).map((z) => <Ponto key={z} e={e} z={z} folga={1} />)}<Cicatriz e={e} /></Mundo>; }
  const ef = EF(0.6 + 0.04 * s.u);
  if (s.i === 2) return <Mundo t={t} pov={orb([0, 0, 0], mix(17.5, 16.4, s.u), 0.15, 1.2, 34, 0.06)} e={ef}><Cicatriz e={ef} /></Mundo>;
  return <Mundo t={t} pov={orb([0, 0, 1.2 - 0.4 * s.u], mix(6.8, 6.2, s.u), 0.85, 0.55, 36)} e={ef}><Cicatriz e={ef} /></Mundo>;
};

// ================= L11 · revelação: quem fechou foi você; o ponto foi o ajudante =================
const PRAT: Vec3 = [6.9, 0.2, -0.3];
const Fechada: React.FC<{ t: number; pov: Pov; luz?: number; onda?: number; sobre?: React.ReactNode; prat?: boolean }> = ({ t, pov, luz = 0, onda = -1, sobre, prat = true }) => { const e = EF(0.66);
  return <Mundo t={t} pov={pov} e={e} sobre={sobre}><Cicatriz e={e} luz={luz} />{prat ? <Prateleira p={PRAT} /> : null}
    {onda >= 0 && onda <= 1 ? [0, 0.06, 0.12].map((d, i) => <Luz key={i} p={[0, 0.3, mix(ZB, ZF, c01(onda - d))]} s={2.6 - 0.6 * i} a={(0.95 - 0.25 * i) * Math.sin(Math.PI * c01(onda)) ** 0.5} c={i ? MENTA : MENTA_L} soma={i === 0} />) : null}
    {luz > 0.05 ? [-2.6, -1.3, 0, 1.3, 2.6].map((z) => <Luz key={z} p={[0, 0.2, z]} s={1.7} a={0.3 * luz} />) : null}</Mundo>; };
export const P11: React.FC = () => {
  const t = useT(), s = sub(11, t), soco = (em: number, f = 0.12) => 1 - f * pulso(t, em, 0.4);
  if (s.i === 0) return <Fechada t={t} pov={orb([0, -1.6, 0], mix(40, 37.5, s.u) * soco(HIT), 0.36, 0.44, 34, 0.02 * pulso(t, HIT, 0.3) * Math.sin(t * 80), -40)} onda={u01(t, HIT + 0.05, s.b - 0.05)} luz={0.5} prat={false} />;
  if (s.i === 1) { const b = pulso(t, CARIMBO11, 0.3); return <Fechada t={t} pov={orb([0, -1.6, 0], mix(36, 34.5, s.u), -0.3, 0.5, 34, 0.015 * b * Math.sin(t * 90), -60)} luz={0.6} prat={false} sobre={<Carimbo x={500} y={830} texto="QUEM FECHOU:" sub="VOCÊ" tam={92} rot={-5} k={u01(t, CARIMBO11 - 0.1, CARIMBO11)} bate={b} />} />; }
  if (s.i === 2) { const pov = orb([PRAT[0], PRAT[1] + 0.2, PRAT[2]], mix(9.8, 9, s.u), 0.38, 0.36, 36), q = proj(pov, [PRAT[0], PRAT[1] + 1.55, PRAT[2]]); return <Fechada t={t} pov={pov} luz={0.4} sobre={<Etq x={q[0]} y={q[1]} texto="AJUDANTE" k={u01(t, s.a + 0.02, s.a + 0.14)} tam={72} bate={pulso(t, s.a + 0.12, 0.3)} />} />; }
  if (s.i === 3) return <Fechada t={t} pov={orb([1.4, -1.4, 0], 34, mix(-0.5, 0, s.u), 0.6, 34, 0, -40)} luz={0.75 + 0.2 * Math.sin(s.tl * 5)} />;
  return <Fechada t={t} pov={orb([1.7, -1.6, 0], 48 * soco(HIT2, 0.09), 0.3, 0.42, 34, 0.015 * pulso(t, HIT2, 0.3) * Math.sin(t * 80), -110)} luz={0.6 + 0.4 * pulso(t, HIT2, 0.5)} onda={u01(t, HIT2 + 0.05, s.b)} />;
};

// ================= L12 · loop: uma fatia nova, a agulha já passando de novo =================
export const P12: React.FC = () => {
  const t = useT(), s = sub(12, t);
  if (s.i === 0) return <Mundo t={t} pov={orb([0, 0.2, Z0 - 0.6], mix(45, 43, s.u), 0.2, 0.5, 34)} e={E0}><Passa al={mix(96, 190, SAI(s.u))} e={E0} /></Mundo>;
  if (s.i === 1) return <Mundo t={t} pov={orb([-0.2, 0.2, Z0 + 0.4], mix(24, 15, SAI(s.u)), 0.3, 0.42, 36)} e={e1(0, s.u)}><Passa al={mix(214, 330, s.u)} e={E0} /></Mundo>;
  return <Zero tl={t - TL} />;
};

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12 };

// ================= capas =================
/** capa 1 (principal): o frame 0 */
export const CenaCapa1: React.FC = () => <Zero tl={0} />;
/** capa 2: close do nó cobalto apertado segurando as duas beiras, a trama menta começando a aparecer por baixo */
export const CenaCapa2: React.FC = () => { const e = E3(); return <Mundo t={2} pov={orb([-0.1, -0.5, Z0 + 0.3], 13, -0.3, 0.6, 36, 0, -170)} e={e}><Pontos3 e={e} /><Cura e={e} gel={0.7} fib={0.8} /></Mundo>; };
/** capa 3: a fatia fechada com a cicatriz brilhando em menta, o fio cobalto pequeno e solto na prateleira ao lado */
export const CenaCapa3: React.FC = () => <Fechada t={3} pov={orb([1.7, -1.4, 0], 44, 0.3, 0.5, 34, 0, 0)} luz={2.2} onda={0.62} />;
void W; void MENTA; void No; void Agulha;
