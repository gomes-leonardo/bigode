// Atores dos planos de perto do Short "pulmoes": túnel do brônquio, cachos de alvéolos, alvéolo + capilar, coração e
// artérias, destinos (mão, cérebro, perna), célula, veia, comporta (glote) de perto, cérebro com o anel-sensor, medidores
// 3D e a placa "FALTA DE AR". AZUL-CLARO só no oxigênio; CORAL só no gás carbônico.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Inst, Pc, Seg, bola, casca, cil, cx, mat, pinta } from "../mosca/base";
import { c01, hash, mix, mola, pulso } from "../papel/base";
import { Tubo } from "../cabelo/fio";
import { AMBAR, AZUL, AZUL_L, CORAL, CREME, PESSEGO, Pts, SANGUE, SEPIA, aro, sm, std, vidro, type CorGas } from "./base";

const V = (p: Vec3) => new THREE.Vector3(...p);
const _cv: Record<string, Vec3[]> = {};
/** pontos igualmente espaçados numa curva suave que passa por `pts` */
export const curvaPts = (k: string, pts: Vec3[], n = 60): Vec3[] => (_cv[k] ??= new THREE.CatmullRomCurve3(pts.map(V)).getSpacedPoints(n).map((v) => v.toArray() as Vec3));
export const naCurva = (pts: Vec3[], u: number, o: THREE.Vector3) => { const x = c01(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), f = x - i; return o.set(mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f), mix(pts[i][2], pts[i + 1][2], f)); };
const fib = (i: number, n: number): Vec3 => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; };
const mVaso = (k: string, c: string, a = 0.5) => mat(`pa-vaso${k}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, transparent: true, opacity: a, depthWrite: false }));
const mGlobulo = () => std("globulo", "#C99A86", 0.5);
const gDisco = () => G("pa-disco", () => { const g = new THREE.SphereGeometry(1, 16, 10); g.scale(1, 0.42, 1); return g; });
const _v = new THREE.Vector3();

// ================= L03: por dentro do brônquio =================
const TUNEL_C = new THREE.CatmullRomCurve3([[0, 0, 0], [3, -5, -28], [-4, -11, -58], [4, -19, -88], [0, -24, -120]].map((p) => V(p as Vec3)));
export const tunelEm = (u: number): Vec3 => TUNEL_C.getPointAt(c01(u)).toArray() as Vec3;
const texTunel = () => pinta("pa-tunel", 512, 256, (g, r) => {
  g.fillStyle = "#F6E2C6"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4; i++) { const x = i * 128, gr = g.createLinearGradient(x, 0, x + 128, 0); gr.addColorStop(0, "rgba(176,120,86,0.75)"); gr.addColorStop(0.18, "rgba(226,178,140,0.5)"); gr.addColorStop(0.5, "rgba(255,244,226,0.55)"); gr.addColorStop(0.82, "rgba(226,178,140,0.4)"); gr.addColorStop(1, "rgba(176,120,86,0.75)"); g.fillStyle = gr; g.fillRect(x, 0, 128, 256); }
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(190,110,84,${0.12 + r() * 0.16})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * 512, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
}, true);
/** o túnel do brônquio (visto por dentro) com o ar azul correndo à frente */
export const Tunel: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const p = tunelEm(u);
  return (<group>
    <mesh geometry={G("pa-tunelG", () => new THREE.TubeGeometry(TUNEL_C, 160, 7.5, 36, false))} material={mat("pa-tunelM", () => { const x = texTunel(); x.repeat.set(26, 1); return new THREE.MeshStandardMaterial({ color: "#FFF4E2", map: x, side: THREE.BackSide, roughness: 0.55 }); })} />
    <pointLight position={p} intensity={2.4} distance={70} decay={0} color="#FFF1DC" />
    <Pts n={70} cor="azul" f={(i, o) => { const w = (hash(i, 51) + t * (0.1 + 0.05 * hash(i, 52))) % 1, a = hash(i, 53) * 6.283 + t * 0.6, q = TUNEL_C.getPointAt(w), r = 1 + 4.6 * hash(i, 54); o.position.set(q.x + r * Math.cos(a), q.y + r * Math.sin(a), q.z); o.scale.setScalar(0.5 + 0.4 * hash(i, 55)); }} />
  </group>);
};

// ================= L03: cachos de alvéolos =================
const CACHOS: { c: Vec3; n: number; r: number }[] = [{ c: [-7.5, 3, 0], n: 13, r: 4.3 }, { c: [7.5, 5, -3], n: 12, r: 4.1 }, { c: [-1.5, -8.5, 3], n: 14, r: 4.5 }, { c: [9, -7, 1], n: 11, r: 3.9 }, { c: [0.5, 6, -9], n: 10, r: 3.8 }, { c: [-10, -9, -5], n: 10, r: 3.8 }];
const SACOS = CACHOS.flatMap((k, j) => Array.from({ length: k.n }, (_, i) => { const d = fib(i, k.n), e = 0.82 + 0.3 * hash(i, 60 + j); return { p: [k.c[0] + d[0] * k.r * 0.72, k.c[1] + d[1] * k.r * 0.72 - 0.4, k.c[2] + d[2] * k.r * 0.72] as Vec3, s: 2.2 * e, j }; }));
/** cachos de bolinhas translúcidas (como uvas) cheias de partículas azuis */
export const Cachos: React.FC<{ t: number; brilho?: number; cheio?: number }> = ({ t, brilho = 0, cheio = 1 }) => (
  <group>
    <Seg a={[0, 40, -3]} b={[0, 16, -2]} r={1.7} r2={1.4} m={std("bronq", CREME, 0.55)} k={casca(0.14, SEPIA)} />
    <Seg a={[0, 16, -2]} b={[-2, 6, -2]} r={1.4} r2={1.1} m={std("bronq", CREME, 0.55)} k={casca(0.12, SEPIA)} />
    {CACHOS.map((k, i) => <Seg key={i} a={i % 2 ? [-2, 6, -2] : [0, 16, -2]} b={[k.c[0] * 0.8, k.c[1] + k.r * 0.5, k.c[2]]} r={1} r2={0.7} m={std("bronq", CREME, 0.55)} k={casca(0.1, SEPIA)} />)}
    <Inst g={bola(28)} m={mat("pa-sacoIn", () => new THREE.MeshStandardMaterial({ color: "#F8D2B8", roughness: 0.35, transparent: true, opacity: 0.42, depthWrite: false }))} k={aro(2.2, 0.9)} n={SACOS.length} sombra={false} ordem={4} f={(i, o) => { const a = SACOS[i]; o.position.set(...a.p); o.scale.setScalar(a.s * (1 + 0.03 * Math.sin(t * 2 + i) + 0.07 * brilho)); }} />
    <Inst g={bola(28)} m={vidro("saco", "#FFE3CF", 0.05, 0.85, 1.7)} n={SACOS.length} sombra={false} ordem={6} f={(i, o) => { const a = SACOS[i]; o.position.set(...a.p); o.scale.setScalar(a.s * (1 + 0.03 * Math.sin(t * 2 + i) + 0.07 * brilho)); }} />
    <Pts n={SACOS.length * 4} cor="azul" f={(i, o) => { const a = SACOS[i >> 2], q = i & 3, w = t * (1.3 + 0.4 * q) + i; if (hash(i, 66) > cheio) { o.scale.setScalar(0); return; } o.position.set(a.p[0] + a.s * 0.5 * Math.cos(w + q * 1.6), a.p[1] + a.s * 0.5 * Math.sin(w * 1.3 + q), a.p[2] + a.s * 0.5 * Math.sin(w * 0.8 + q * 2.1)); o.scale.setScalar(0.42 * (1 + 0.5 * brilho)); }} />
  </group>
);

// ================= L04: um alvéolo e o capilar =================
const RA = 10, ARCO = Array.from({ length: 70 }, (_, i): Vec3 => { const a = mix(-2.95, -0.2, i / 69); return [13.2 * Math.cos(a), 13.2 * Math.sin(a), 2]; });
const texFavo = () => pinta("pa-favo", 512, 512, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { const x = r() * 512, y = r() * 512, q = 12 + r() * 16; g.strokeStyle = `rgba(176,112,84,${0.16 + r() * 0.2})`; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + r() * 0.4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.stroke(); } }, true);
/** `cruza` = instantes (s) em que uma partícula atravessa a parede; `fluxo` 0..1 = quanto oxigênio já corre no capilar */
export const Alveolo: React.FC<{ t: number; cruza: number[]; fluxo: number; brilho: number }> = ({ t, cruza, fluxo, brilho }) => {
  const pos = (i: number, tt: number, o: THREE.Vector3) => { const a = hash(i, 71) * 6.283 + tt * (0.5 + 0.5 * hash(i, 72)), b = hash(i, 73) * 6.283 + tt * 0.4, r = 7.6 * Math.sqrt(hash(i, 74)); return o.set(r * Math.cos(a) * Math.cos(b * 0.5), r * Math.sin(a) * 0.9, r * Math.sin(b) * 0.7); };
  const NH = cruza.length, NF = 26;
  return (<group>
    <Pc g={bola(56)} m={mat("pa-alvIn", () => { const x = texFavo(); x.repeat.set(3, 2); return new THREE.MeshStandardMaterial({ color: "#F8D2B8", map: x, roughness: 0.35, transparent: true, opacity: 0.34, depthWrite: false }); })} k={aro(3.4, 0.95)} s={RA} sombra={false} ordem={4} />
    <mesh geometry={bola(56)} material={vidro("alv", "#FFE6D2", 0.03, 0.8, 1.9)} scale={RA} renderOrder={7} />
    {/* o capilar que abraça o alvéolo por baixo */}
    <Tubo pts={ARCO} r={2.5} ns={18} m={mVaso("cap", SANGUE, 0.5)} k={aro(2.2, 0.9, "#6B4638")} sombra={false} />
    {brilho > 0.02 ? <Tubo pts={ARCO} r={3.3 + 0.5 * brilho} ns={14} m={mat("pa-capGlow", () => new THREE.MeshBasicMaterial({ color: AZUL_L, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }))} sombra={false} /> : null}
    <Inst g={gDisco()} m={mGlobulo()} k={casca(0.05, SEPIA)} n={16} sombra={false} f={(i, o) => { const u = ((i / 16 + t * 0.16) % 1 + 1) % 1; naCurva(ARCO, u, o.position); o.position.y += 0.7 * Math.sin(i * 2.1); o.position.z += 0.8 * Math.cos(i * 1.7); o.rotation.set(i + t, i * 2, t * 0.7 + i); o.scale.setScalar(1.05 * sm(0, 0.04, u) * sm(1, 0.96, u)); }} />
    {/* o ar dentro do alvéolo */}
    <Pts n={34} cor="azul" mol f={(i, o) => { pos(i + NH, t, o.position); o.rotation.set(t + i, i, t * 0.8 + i * 2); o.scale.setScalar(0.62); }} />
    {/* as que atravessam a parede fina, uma por tique */}
    <Pts n={NH} cor="azul" mol f={(i, o) => { const d = t - cruza[i], a = -1.9 + 0.42 * i; pos(i, Math.min(t, cruza[i] - 0.5), _v);
      if (d < -0.5) o.position.copy(_v); else if (d < 0.25) { const k = sm(-0.5, 0.25, d), r = mix(7.2, 13.2, k); o.position.set(mix(_v.x, r * Math.cos(a), sm(-0.5, -0.2, d)), mix(_v.y, r * Math.sin(a), sm(-0.5, -0.2, d)), mix(_v.z, 2, k)); }
      else { const u0 = (a + 2.95) / 2.75, u = u0 + (d - 0.25) * 0.16; naCurva(ARCO, u, o.position); o.scale.setScalar(u > 1 ? 0 : 0.7); o.rotation.set(t, i, t); return; }
      o.rotation.set(t + i, i, t); o.scale.setScalar(0.7 * (1 + 0.6 * pulso(t, cruza[i], 0.3))); }} />
    {cruza.map((c, i) => { const k = pulso(t, c - 0.05, 0.45), a = -1.9 + 0.42 * i; return k > 0.01 ? <mesh key={i} geometry={G("pa-anelF", () => new THREE.TorusGeometry(1, 0.07, 8, 28))} material={mat("pa-anelFM", () => new THREE.MeshBasicMaterial({ color: "#FFFBEF", transparent: true, opacity: 0.85, depthWrite: false }))} position={[10.2 * Math.cos(a), 10.2 * Math.sin(a), 2]} rotation={[0, 0, a + Math.PI / 2]} scale={0.9 + 1.5 * (1 - k)} renderOrder={9} /> : null; })}
    {/* o oxigênio já dentro do sangue */}
    <Pts n={NF} cor="azul" mol f={(i, o) => { if (i / NF >= fluxo) { o.scale.setScalar(0); return; } const u = ((hash(i, 76) + t * 0.16) % 1 + 1) % 1; naCurva(ARCO, u, o.position); o.position.y += 0.9 * Math.sin(i * 3.1); o.position.z += 0.9 * Math.cos(i * 2.3); o.rotation.set(t, i, t + i); o.scale.setScalar(0.6 * sm(0, 0.05, u) * sm(1, 0.95, u)); }} />
  </group>);
};

// ================= L05: coração, artérias e destinos =================
const geoCoracao = () => G("pa-cor", () => { const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ap = 1 - 0.42 * sm(0, -1, y); p.setXYZ(i, x * 7.4 * (1 + 0.22 * y) * ap, y * 8.8 - 2.6 * Math.exp(-x * x * 10) * sm(0.2, 1, y), z * 6 * (1 + 0.12 * y) * ap); }
  g.computeVertexNormals(); return g; });
const texCoracao = () => pinta("pa-corT", 512, 512, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 160; i++) { g.strokeStyle = r() > 0.5 ? `rgba(140,84,66,${0.14 + r() * 0.18})` : `rgba(255,236,222,${0.2 + r() * 0.3})`; g.lineWidth = 2 + r() * 4; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 60 * (r() - 0.5), 340, y + 90 * (r() - 0.5), 512, y + 40); g.stroke(); } }, true);
export const H: Vec3 = [5, -4, 5];
const ARTERIAS: Vec3[][] = [
  curvaPts("a-cima", [[5, 5, 5], [3.5, 22, 3], [2.6, 38, 1], [2.6, 56, 0]], 40),
  curvaPts("a-be", [[4, 13, 4], [-10, 25, 2], [-24, 29, 0], [-36, 22, 0]], 40),
  curvaPts("a-bd", [[5, 14, 4], [14, 25, 2], [26, 29, 0], [36, 22, 0]], 40),
  curvaPts("a-baixo", [[3, -8, 3], [1.5, -28, -1], [0, -46, -2], [-9, -64, 0]], 40),
  curvaPts("a-baixo2", [[3, -8, 3], [2, -28, -1], [1, -46, -2], [10, -64, 0]], 40),
];
const ARCO_AO = curvaPts("a-arco", [[1, 2, 2], [2, 9, 1], [0, 13.5, -1], [-4, 11, -3], [-5, 2, -4]], 30);
/** o coração (terracota-bege, nunca coral) com as artérias; `bate` 0..1 */
export const Coracao: React.FC<{ t: number; bate: number; fluxo?: number }> = ({ t, bate, fluxo = 1 }) => (
  <group>
    <group position={H} rotation={[0, 0, 0.32]} scale={1 + 0.13 * bate}>
      <Pc g={geoCoracao()} m={mat("pa-corM", () => new THREE.MeshStandardMaterial({ color: "#C89078", map: texCoracao(), roughness: 0.42 }))} k={casca(0.16, "#5C3A2C")} />
      <Tubo pts={ARCO_AO} r={2.1} ns={14} m={std("aorta", "#DDB49E", 0.45)} k={casca(0.12, "#5C3A2C")} />
      <Seg a={[-2.5, 5, 2.5]} b={[-6.5, 10, 1.5]} r={1.7} r2={1.4} m={std("aorta", "#DDB49E", 0.45)} k={casca(0.1, "#5C3A2C")} />
    </group>
    {ARTERIAS.map((a, i) => <Tubo key={i} pts={a} r={(u) => 1.5 - 0.6 * u} ns={10} m={mVaso("art", "#C99A86", 0.55)} k={casca(0.07, SEPIA)} sombra={false} />)}
    <Pts n={60} cor="azul" f={(i, o) => { const a = ARTERIAS[i % 5], u = ((hash(i, 81) + t * 0.5 + 0.12 * bate) % 1 + 1) % 1; if (hash(i, 83) > fluxo) { o.scale.setScalar(0); return; } naCurva(a, u, o.position); o.scale.setScalar(0.78 * sm(0, 0.06, u) * sm(1, 0.92, u)); }} />
  </group>
);
const mMembro = () => vidro("membro", PESSEGO, 0.1, 0.6, 1.6), kMembro = () => aro(2.6, 0.95), mArt = () => std("artfina", "#C99A86", 0.5);
const DEDOS: { a: Vec3; b: Vec3; r: number }[] = [{ a: [-6.6, 7, 0], b: [-9.5, 21, 0.6], r: 1.9 }, { a: [-2.3, 9, 0], b: [-2.9, 26, 0.8], r: 2.05 }, { a: [2.3, 9, 0], b: [3.4, 25, 0.8], r: 2 }, { a: [6.4, 7.2, 0], b: [9.2, 20, 0.6], r: 1.75 }, { a: [-8.6, -3, 0.6], b: [-17.5, 5, 2.4], r: 2.3 }];
/** a mão de vidro (sem pele, sem rosto): o oxigênio chega até a ponta dos dedos */
export const Mao: React.FC<{ t: number; chega: number }> = ({ t, chega }) => (
  <group>
    <Pc g={bola(32)} m={mMembro()} k={kMembro()} s={[9.2, 10.2, 3.4]} sombra={false} ordem={6} />
    <Seg a={[0, -8, 0]} b={[0, -40, 0]} r={5.6} r2={6.6} m={mMembro()} k={kMembro()} junta={false} sombra={false} />
    {DEDOS.map((d, i) => <group key={i}><Seg a={d.a} b={d.b} r={d.r} r2={d.r * 0.86} m={mMembro()} k={kMembro()} sombra={false} /><Pc g={bola(16)} m={mMembro()} k={kMembro()} p={d.b} s={d.r * 0.88} sombra={false} />
      <Seg a={[0, -6, 0.4]} b={d.a} r={0.5} m={mArt()} sombra={false} /><Seg a={d.a} b={d.b} r={0.42} r2={0.25} m={mArt()} sombra={false} />
      <mesh geometry={bola(16)} material={mat("pa-chegaM", () => new THREE.MeshBasicMaterial({ color: AZUL, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending }))} position={d.b} scale={d.r * (0.9 + 0.9 * chega + 0.2 * Math.sin(t * 6 + i))} renderOrder={8} /></group>)}
    <Seg a={[0, -40, 0.4]} b={[0, -6, 0.4]} r={0.9} r2={0.6} m={mArt()} sombra={false} />
    <Pts n={45} cor="azul" f={(i, o) => { const d = DEDOS[i % 5], u = ((hash(i, 91) + t * 0.85) % 1 + 1) % 1; if (u < 0.45) o.position.set(0, mix(-40, -6, u / 0.45), 0.4); else if (u < 0.6) o.position.set(mix(0, d.a[0], (u - 0.45) / 0.15), mix(-6, d.a[1], (u - 0.45) / 0.15), 0.4); else o.position.set(mix(d.a[0], d.b[0], (u - 0.6) / 0.4), mix(d.a[1], d.b[1], (u - 0.6) / 0.4), mix(0.4, d.b[2], (u - 0.6) / 0.4)); o.scale.setScalar(0.85 * sm(1, 0.93, u)); }} />
  </group>
);
const PERNA: Vec3[] = [[-9, 44, 0], [7, 4, 5], [-5, -40, 0]];
export const Perna: React.FC<{ t: number; chega: number }> = ({ t, chega }) => (
  <group>
    <Seg a={PERNA[0]} b={PERNA[1]} r={10.5} r2={7} m={mMembro()} k={kMembro()} junta={false} sombra={false} />
    <Seg a={PERNA[1]} b={PERNA[2]} r={6.8} r2={4} m={mMembro()} k={kMembro()} sombra={false} />
    <Pc g={bola(24)} m={mMembro()} k={kMembro()} p={[-1, -44.5, 5]} s={[10.5, 3.6, 5]} sombra={false} />
    <Seg a={PERNA[0]} b={PERNA[1]} r={1} r2={0.7} m={mArt()} sombra={false} /><Seg a={PERNA[1]} b={PERNA[2]} r={0.7} r2={0.45} m={mArt()} sombra={false} /><Seg a={PERNA[2]} b={[6, -44.5, 5]} r={0.45} r2={0.3} m={mArt()} sombra={false} />
    <mesh geometry={bola(16)} material={mat("pa-chegaM", () => new THREE.MeshBasicMaterial({ color: AZUL, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }))} position={[5, -44.5, 5]} scale={3 + 3 * chega + 0.6 * Math.sin(t * 6)} renderOrder={8} />
    <Pts n={36} cor="azul" f={(i, o) => { const u = ((hash(i, 95) + t * 0.8) % 1 + 1) % 1; const [a, b, c] = PERNA; if (u < 0.45) { const w = u / 0.45; o.position.set(mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)); } else if (u < 0.88) { const w = (u - 0.45) / 0.43; o.position.set(mix(b[0], c[0], w), mix(b[1], c[1], w), mix(b[2], c[2], w)); } else { const w = (u - 0.88) / 0.12; o.position.set(mix(c[0], 6, w), mix(c[1], -44.5, w), mix(c[2], 5, w)); } o.scale.setScalar(0.95 * sm(1, 0.95, u)); }} />
  </group>
);

// ================= L06/L07: a célula, a fumaça coral e a veia =================
/** partículas de oxigênio engolidas pela célula (uma por instante de `come`) + as que chegam */
export const Comida: React.FC<{ t: number; come: number[]; c?: Vec3; raio?: number }> = ({ t, come, c = [0, 0, 0], raio = 10 }) => (
  <>
    <Pts n={come.length} cor="azul" mol f={(i, o) => { const d = t - come[i], a = 2.5 + 0.9 * i, k = sm(-0.9, 0, d), r = mix(raio * 2.3, raio * 0.3, k); o.position.set(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.8, c[2] + 2); o.rotation.set(t * 2, i, t * 1.5); o.scale.setScalar(d > 0.25 ? 0 : 1.15 * (1 - sm(0, 0.25, d))); }} />
    <Pts n={7} cor="azul" mol f={(i, o) => { const a = 1.6 + i * 0.75 + 0.15 * Math.sin(t + i), r = raio * (1.9 + 0.5 * hash(i, 97)) - 0.6 * t; o.position.set(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.85, c[2] - 3 + 6 * hash(i, 98)); o.rotation.set(t + i, i, t * 0.7); o.scale.setScalar(0.9); }} />
  </>
);
/** fumaça coral: baforadas que saem da célula a partir de cada instante de `solta` */
export const Fumaca: React.FC<{ t: number; solta: number[]; c?: Vec3; raio?: number; dir?: number; n?: number }> = ({ t, solta, c = [0, 0, 0], raio = 10, dir = -0.5, n = 22 }) => (
  <>
    {solta.map((s0, j) => { const d = t - s0; return d < 0 ? null : <React.Fragment key={j}>
      <Pts n={n} cor="coral" mol f={(i, o) => { const a = dir + (hash(i, 101 + j) - 0.5) * 1.5, v = 9 + 9 * hash(i, 102 + j), dd = d - 0.25 * hash(i, 103 + j), r = raio * 0.95 + v * (1 - Math.exp(-1.4 * Math.max(0, dd))) * 1.6; if (dd < 0) { o.scale.setScalar(0); return; } o.position.set(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) + 2.5 * dd, c[2] + (hash(i, 104 + j) - 0.5) * 9); o.rotation.set(t + i, i * 2, t * 1.3 + i); o.scale.setScalar(0.95 * sm(0, 0.2, dd)); }} />
      {[0, 1, 2, 3].map((q) => { const dd = d - 0.1 * q, a = dir + (q - 1.5) * 0.3; return dd < 0 || dd > 1.6 ? null : <mesh key={q} geometry={bola(20)} material={mat("pa-fumo", () => new THREE.MeshBasicMaterial({ color: CORAL, transparent: true, opacity: 0.2, depthWrite: false }))} position={[c[0] + (raio + 9 * dd) * Math.cos(a), c[1] + (raio + 9 * dd) * Math.sin(a), c[2]]} scale={(2.5 + 5 * dd) * (1 - sm(1.1, 1.6, dd))} renderOrder={7} />; })}
    </React.Fragment>; })}
  </>
);
export const VEIA = curvaPts("veia", [[-70, -30, -6], [-36, -19, 0], [-8, -23, 2], [20, -14, 0], [48, -22, -3], [80, -10, -8]], 90);
/** posição da i-ésima partícula coral dentro da veia (devolve o avanço 0..1) */
export const veiaPos = (i: number, t: number, o: THREE.Vector3) => { const u = ((hash(i, 111) * 0.9 + t * 0.11) % 1 + 1) % 1; naCurva(VEIA, u, o); o.y += 3 * Math.sin(i * 3.3 + t); o.z += 2.6 * Math.cos(i * 2.9); return u; };
/** a veia (bege-terracota translúcida) com os glóbulos e o gás carbônico correndo dentro; `n` = quantas partículas coral */
export const Veia: React.FC<{ t: number; n: number; entra?: number }> = ({ t, n, entra = 1 }) => (
  <group>
    <Tubo pts={VEIA} r={6} ns={20} m={mVaso("veia", "#C4A090", 0.42)} k={aro(2.2, 0.9, "#6B4638")} sombra={false} />
    <Tubo pts={VEIA} r={6.1} ns={20} m={vidro("veiaV", "#FFE6D6", 0.0, 0.6, 2.2)} sombra={false} />
    <Inst g={gDisco()} m={mGlobulo()} k={casca(0.06, SEPIA)} n={26} sombra={false} f={(i, o) => { const u = ((i / 26 + t * 0.11) % 1 + 1) % 1; naCurva(VEIA, u, o.position); o.position.y += 2.6 * Math.sin(i * 2.1); o.position.z += 2.4 * Math.cos(i * 1.7); o.rotation.set(i + t * 0.8, i * 2, t * 0.5 + i); o.scale.setScalar(2.1 * sm(0, 0.03, u) * sm(1, 0.97, u)); }} />
    <Pts n={30} cor="coral" mol f={(i, o) => { if (i >= n) { o.scale.setScalar(0); return; } const u = veiaPos(i, t, o.position); o.rotation.set(t + i, i, t * 0.9 + i * 2); o.scale.setScalar(1.05 * sm(0, 0.04, u) * sm(1, 0.96, u) * c01(n - i) * entra); }} />
  </group>
);

/** a célula: bolha creme translúcida com núcleo e organelas; `bate` = pulso quando engole/solta */
export const Celula: React.FC<{ p?: Vec3; s?: number; bate: number; t: number }> = ({ p = [0, 0, 0], s = 1, bate, t }) => {
  const b = bola(40);
  return (<group position={p} scale={s * (1 + 0.08 * bate + 0.02 * Math.sin(t * 5))}>
    <Pc g={b} m={mat("pa-nucleo2", () => new THREE.MeshStandardMaterial({ color: "#D9A866", roughness: 0.5, emissive: new THREE.Color("#E9B467"), emissiveIntensity: 0.25 }))} k={casca(0.03, "#7A5A30")} p={[0.2 * Math.sin(t * 1.3), 0.16 * Math.cos(t * 1.7), 0]} s={0.4 + 0.03 * bate} sombra={false} />
    {Array.from({ length: 11 }, (_, i) => { const a = i * 0.62 + t * 0.4 * (i % 2 ? 1 : -1), r = 0.64 + 0.1 * Math.sin(i * 2.1); return <Pc key={i} g={b} m={std(`org${i % 2}`, i % 2 ? "#EBCB8C" : "#F8E9CC", 0.5)} k={casca(0.018, "#7A5A30")} p={[r * Math.cos(a), r * Math.sin(a) * 0.82, 0.25 * Math.sin(i * 1.7 + t)]} s={[0.13, 0.07, 0.07]} r={[0, 0, a + 1]} sombra={false} />; })}
    <mesh geometry={b} material={mat("pa-membrana", () => new THREE.MeshStandardMaterial({ color: "#FBEBC6", roughness: 0.25, transparent: true, opacity: 0.42, depthWrite: false }))} renderOrder={4} />
    <mesh geometry={b} material={vidro("celula", "#FFF6DC", 0.05, 0.7, 1.8)} renderOrder={6} />
    <mesh geometry={b} material={aro(3.2, 0.95, "#6B5236")} renderOrder={7} />
  </group>);
};

// ================= L09/L15/L18/L19: a comporta (glote) de perto =================
const RT = 6;
const texCartilagem = () => pinta("pa-cart", 256, 256, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(170,130,84,${0.1 + r() * 0.16})`; g.lineWidth = 1 + r() * 2; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + (r() - 0.5) * 14); g.stroke(); } }, true);
/** traqueia de vidro com anéis + comporta de duas abas em y = 0. `abre` 0 = fechada, 1 = aberta; `vib` = tremor;
 *  `fechaEm`/`abreEm` (s) mandam nas partículas coral: antes de fechar passam, depois batem e voltam; ao abrir saem em jato */
export const Glote: React.FC<{ t: number; abre: number; vib?: number; fechaEm?: number; abreEm?: number; n?: number; pressao?: number; azulEm?: number }> = ({ t, abre, vib = 0, fechaEm = -1e9, abreEm = 1e9, n = 40, pressao = 0, azulEm = 1e9 }) => {
  const tr = vib * Math.sin(t * 61), mAba = mat("pa-abaM", () => new THREE.MeshStandardMaterial({ color: "#EBD3A2", map: texCartilagem(), roughness: 0.5 }));
  return (<group>
    <mesh geometry={G("pa-traqG", () => new THREE.CylinderGeometry(RT, RT, 110, 40, 1, true))} material={vidro("traq", "#F6DFC4", 0.17, 0.6, 1.6, THREE.DoubleSide)} position={[0, -8, 0]} renderOrder={8} />
    <mesh geometry={G("pa-traqG", () => new THREE.CylinderGeometry(RT, RT, 110, 40, 1, true))} material={aro(2.6, 0.95, SEPIA, THREE.DoubleSide)} position={[0, -8, 0]} renderOrder={9} />
    {Array.from({ length: 14 }, (_, i) => { const y = -62 + i * 8; return Math.abs(y) < 3 ? null : <Pc key={i} g={G("pa-anelT", () => new THREE.TorusGeometry(RT + 0.25, 0.75, 10, 48, Math.PI * 1.5))} m={std("anelT", "#F2E2BE", 0.5)} k={casca(0.1, SEPIA)} p={[0, y, 0]} r={[Math.PI / 2, 0, -Math.PI * 0.25]} sombra={false} />; })}
    {/* moldura + abas */}
    <Pc g={G("pa-moldura", () => new THREE.TorusGeometry(RT + 0.9, 1.15, 14, 56))} m={std("moldura", "#6B4A2E", 0.45)} k={casca(0.12, N.tinta)} p={[0, -0.4, 0]} r={[Math.PI / 2, 0, 0]} />
    {[-1, 1].map((l) => (
      <group key={l} position={[l * (RT + 0.2), 0.4 + 0.25 * tr * l, 0]} rotation={[0, l > 0 ? Math.PI : 0, abre * 1.32 + 0.07 * tr + 0.05 * vib * Math.sin(t * 43 + l)]}>
        <Pc g={G("pa-abaG", () => new THREE.CylinderGeometry(RT + 0.15, RT + 0.15, 1.5, 36, 1, false, 0, Math.PI))} m={mAba} k={casca(0.14, N.tinta)} />
        <Pc g={cx(1.1, 0.5, 8)} m={std("moldura", "#6B4A2E", 0.45)} p={[3.2, 0.85, 0]} sombra={false} />
        <Pc g={cil(0.75, 0.75, 13, 12)} m={std("moldura", "#6B4A2E", 0.45)} k={casca(0.08, N.tinta)} r={[Math.PI / 2, 0, 0]} sombra={false} />
      </group>))}
    {/* o gás carbônico embaixo da comporta */}
    <Pts n={n} cor="coral" mol f={(i, o) => { const a = hash(i, 121) * 6.283 + t * 0.7, r = (RT - 1.6) * Math.sqrt(hash(i, 122)), v = 12 + 6 * hash(i, 123), L = 78, y0 = -48; let y = y0 + (((hash(i, 124) * L + t * v) % L) + L) % L, e = 1;
      if (t >= fechaEm && t < abreEm) { const yf = y0 + (((hash(i, 124) * L + fechaEm * v) % L) + L) % L; if (yf > 0.5) { y = yf + (t - fechaEm) * v; e = y > 34 ? 0 : 1; } else { const top = -2.2 - 1.2 * hash(i, 125), per = 2 * (14 + 22 * hash(i, 126) * (1 - 0.7 * pressao)), z = (top - yf + (t - fechaEm) * v * (1 + 1.5 * pressao)) % per; y = top - (z < per / 2 ? z : per - z); } }
      else if (t >= abreEm) { const top = -2.2 - 1.2 * hash(i, 125), d = t - abreEm - 0.25 * hash(i, 127); y = top - 14 * hash(i, 126) * (d < 0 ? 1 : 0) + Math.max(0, d) * (70 + 50 * hash(i, 128)) - (d < 0 ? 0 : 14 * hash(i, 126) * Math.exp(-6 * d)); e = y > 40 ? 0 : 1; }
      o.position.set(r * Math.cos(a), y, r * Math.sin(a)); o.rotation.set(t * 1.4 + i, i, t + i * 2); o.scale.setScalar(0.92 * e); }} />
    {t >= azulEm ? <Pts n={34} cor="azul" mol f={(i, o) => { const d = t - azulEm - 0.5 * hash(i, 131), a = hash(i, 132) * 6.283, r = (RT - 1.8) * Math.sqrt(hash(i, 133)), y = 36 - Math.max(0, d) * (34 + 20 * hash(i, 134)); o.position.set(r * Math.cos(a), y, r * Math.sin(a)); o.rotation.set(t + i, i, t); o.scale.setScalar(d < 0 || y < -50 ? 0 : 0.92); }} /> : null}
  </group>);
};

// ================= L11/L12: o cérebro e o anel-sensor =================
const geoHemi = (lado: number) => G(`pa-hemi${lado}`, () => { const g = new THREE.SphereGeometry(1, 72, 52), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), dentro = lado * x < 0, f = dentro ? 0 : 1; const rug = 1 + f * (0.05 * Math.sin(9 * x + 6 * Math.sin(5 * y + 2 * z)) * Math.sin(8 * y + 5 * Math.sin(4 * z + x)) + 0.03 * Math.sin(15 * z + 6 * Math.sin(7 * x)));
    p.setXYZ(i, (dentro ? x * 0.12 : x) * 7.6 * rug + lado * 0.5, y * 8.4 * rug * (1 + 0.1 * z) + 1.6 * sm(0.2, -0.8, y) * (dentro ? 0 : 0.4), z * 11 * rug); }
  g.computeVertexNormals(); return g; });
const texGiros = () => pinta("pa-giros", 1024, 512, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 230; i++) { let x = r() * 1024, y = r() * 512, a = r() * 6.283; g.strokeStyle = `rgba(150,92,72,${0.3 + r() * 0.3})`; g.lineWidth = 3 + r() * 4; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.9; x += Math.cos(a) * 20; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 150; i++) { const x = r() * 1024, y = r() * 512; g.fillStyle = `rgba(255,244,234,${0.2 + r() * 0.25})`; g.beginPath(); g.ellipse(x, y, 10 + r() * 16, 6 + r() * 8, r() * 3, 0, 6.283); g.fill(); } }, true);
export const ANEL: Vec3 = [0, -12.2, 2.75];
/** cérebro translúcido (dois hemisférios, cerebelo e tronco) com o anel-sensor no tronco cerebral; nenhum rosto */
export const Cerebro: React.FC<{ t: number; aceso?: number; bip?: number; anel?: boolean }> = ({ t, aceso = 0, bip = 0, anel = true }) => {
  const mC = mat("pa-cerM", () => new THREE.MeshStandardMaterial({ color: "#F1C6AC", map: texGiros(), roughness: 0.42, transparent: true, opacity: 0.8, depthWrite: true }));
  return (<group>
    {[-1, 1].map((l) => <group key={l} position={[l * 0.2, 0, 0]}><mesh geometry={geoHemi(l)} material={mC} castShadow /><mesh geometry={geoHemi(l)} material={vidro("cer", "#FFE9DA", 0.0, 0.6, 2.4)} renderOrder={6} /><mesh geometry={geoHemi(l)} material={casca(0.1, SEPIA)} /></group>)}
    <Pc g={G("pa-cerebelo", () => new THREE.SphereGeometry(1, 36, 24))} m={mat("pa-cbM", () => { const x = pinta("pa-cbT", 64, 256, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(150,96,74,0.5)"; g.fillRect(0, i * 12.8, 64, 3.5); } }, true); return new THREE.MeshStandardMaterial({ color: "#E9BCA2", map: x, roughness: 0.5 }); })} k={casca(0.11, SEPIA)} p={[0, -6.6, -6.4]} s={[6.4, 3.9, 4.6]} />
    <Seg a={[0, -3.5, -1.4]} b={[0, -9, 0.2]} r={3} r2={2.6} m={std("tronco", "#F3DDBE", 0.5)} k={casca(0.11, SEPIA)} junta={false} />
    <Seg a={[0, -9, 0.2]} b={[0, -22, 1]} r={2.6} r2={1.7} m={std("tronco", "#F3DDBE", 0.5)} k={casca(0.11, SEPIA)} />
    {anel ? <group position={ANEL} rotation={[-0.08, 0, 0]} scale={1 + 0.22 * bip}>
      <Pc g={G("pa-anelS", () => new THREE.TorusGeometry(1.45, 0.3, 14, 44))} m={mat(`pa-anelSM${aceso > 0.5 ? 1 : 0}`, () => new THREE.MeshStandardMaterial({ color: aceso > 0.5 ? AMBAR : "#D9C28E", roughness: 0.35, emissive: new THREE.Color(AMBAR), emissiveIntensity: aceso > 0.5 ? 0.7 : 0.05 }))} k={casca(0.05, N.tinta)} sombra={false} />
      <mesh geometry={G("pa-miolo", () => new THREE.CircleGeometry(1.2, 32))} material={mat("pa-mioloM", () => new THREE.MeshBasicMaterial({ color: "#FFF3C4", transparent: true, opacity: 0.85 }))} position={[0, 0, 0.02]} scale={0.3 + 0.7 * aceso} />
      {aceso > 0.02 ? <mesh geometry={bola(20)} material={mat("pa-anelH", () => new THREE.MeshBasicMaterial({ color: AMBAR, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }))} scale={(2.3 + 1.2 * bip + 0.2 * Math.sin(t * 7)) * aceso} renderOrder={9} /> : null}
    </group> : null}
  </group>);
};
const texTecido = () => pinta("pa-tecido", 512, 512, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 420; i++) { const x = r() * 512, y = r() * 512, q = 9 + r() * 15; g.strokeStyle = `rgba(160,120,80,${0.12 + r() * 0.18})`; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + r() * 0.4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.stroke(); if (r() > 0.7) { g.fillStyle = "rgba(255,246,226,0.5)"; g.fill(); } } }, true);
/** o anel-sensor de perto (raio 10) sobre o tecido do tronco: `bip` 0..1 pulsa, `ondas` = instantes dos bipes (ondas que se abrem) */
export const AnelSensor: React.FC<{ t: number; bip: number; ondas: number[]; nCoral?: number }> = ({ t, bip, ondas, nCoral = 0 }) => (
  <group>
    <Pc g={G("pa-parede", () => new THREE.SphereGeometry(90, 64, 40))} m={mat("pa-paredeM", () => { const x = texTecido(); x.repeat.set(9, 5); return new THREE.MeshStandardMaterial({ color: "#F3DDBE", map: x, roughness: 0.6 }); })} p={[0, 0, -91.5]} sombra={false} />
    <group scale={1 + 0.1 * bip}>
      <Pc g={G("pa-anelG", () => new THREE.TorusGeometry(10, 1.9, 20, 72))} m={mat("pa-anelGM", () => new THREE.MeshStandardMaterial({ color: AMBAR, roughness: 0.3, emissive: new THREE.Color(AMBAR), emissiveIntensity: 0.55 }))} k={casca(0.2, N.tinta)} />
      {Array.from({ length: 12 }, (_, i) => <Pc key={i} g={bola(12)} m={std("rebite", "#8A6A2C", 0.4)} p={[10 * Math.cos((i / 12) * 6.283), 10 * Math.sin((i / 12) * 6.283), 1.75]} s={0.5} sombra={false} />)}
      <mesh geometry={G("pa-mioloG", () => new THREE.CircleGeometry(8.4, 48))} material={mat("pa-mioloGM", () => { const x = texTecido().clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(2, 2); x.needsUpdate = true; return new THREE.MeshBasicMaterial({ color: "#FFF0BE", map: x }); })} position={[0, 0, -0.6]} />
      <mesh geometry={bola(24)} material={mat("pa-nucleo", () => new THREE.MeshBasicMaterial({ color: "#FFF9E0", transparent: true, opacity: 0.9, depthWrite: false }))} scale={[2.2 + 3.4 * bip, 2.2 + 3.4 * bip, 0.6]} renderOrder={5} />
    </group>
    {ondas.map((o0, i) => { const d = t - o0; return d < 0 || d > 0.75 ? null : <mesh key={i} geometry={G("pa-onda", () => new THREE.TorusGeometry(10, 0.55, 8, 72))} material={mat(`pa-ondaM${Math.round((1 - d / 0.75) * 6)}`, () => new THREE.MeshBasicMaterial({ color: "#FFE9A6", transparent: true, opacity: 0.12 + 0.13 * Math.round((1 - d / 0.75) * 6), depthWrite: false }))} position={[0, 0, 0.5]} scale={1.15 + 2.3 * (d / 0.75)} renderOrder={8} />; })}
    {nCoral > 0 ? <Pts n={26} cor="coral" mol f={(i, o) => { if (i >= nCoral) { o.scale.setScalar(0); return; } const u = ((hash(i, 141) + t * (0.22 + 0.1 * hash(i, 142))) % 1 + 1) % 1, a = hash(i, 143) * 6.283, r = mix(34, 2.5 + 4 * hash(i, 144), sm(0, 0.8, u)); o.position.set(r * Math.cos(a + u), r * Math.sin(a + u), 2.5 + 5 * hash(i, 145) * (1 - u)); o.rotation.set(t + i, i, t * 1.2); o.scale.setScalar(1.2 * sm(0, 0.08, u) * sm(1, 0.86, u)); }} /> : null}
  </group>
);

// ================= L16–L18: os medidores em 3D =================
export const RM = 12, HM = 50;
/** medidor de vidro cheio de partículas do gás. `nivel` 0..1; `tDerr` = segundos desde que começou a transbordar (só o coral) */
export const Medidor3D: React.FC<{ p?: Vec3; nivel: number; cor: CorGas; t: number; marca?: number; tDerr?: number; destaque?: number; bate?: number }> = ({ p = [0, 0, 0], nivel, cor: c, t, marca, tDerr = -1, destaque = 0, bate = 0 }) => {
  const az = c === "azul", cor = az ? AZUL : CORAL, n = c01(nivel), h = HM * n, mEsc = std("medEsc", "#4A3424", 0.45);
  return (<group position={p} scale={1 + 0.05 * bate}>
    <Pc g={cil(RM + 1.6, RM + 2.6, 3.4, 40)} m={mEsc} k={casca(0.18, N.tinta)} p={[0, -HM / 2 - 1.7, 0]} />
    <Pc g={G("pa-medTopo", () => new THREE.TorusGeometry(RM + 0.4, 1.05, 12, 56))} m={mEsc} k={casca(0.14, N.tinta)} p={[0, HM / 2, 0]} r={[Math.PI / 2, 0, 0]} />
    {Array.from({ length: 9 }, (_, i) => <Pc key={i} g={G("pa-medTick", () => new THREE.TorusGeometry(RM + 0.12, 0.2, 6, 48, Math.PI * (i % 2 ? 0.9 : 0.5)))} m={std("medTick", "#7A5C3C", 0.5)} p={[0, -HM / 2 + ((i + 1) / 10) * HM, 0]} r={[Math.PI / 2, 0, Math.PI * (i % 2 ? 1.05 : 1.25)]} sombra={false} />)}
    {marca !== undefined ? <Pc g={G("pa-medMarca", () => new THREE.TorusGeometry(RM + 0.5, 0.55, 10, 56))} m={std("medMarca", N.tinta, 0.5)} k={casca(0.1, CREME)} p={[0, -HM / 2 + marca * HM, 0]} r={[Math.PI / 2, 0, 0]} sombra={false} /> : null}
    {/* o gás */}
    <mesh geometry={G("pa-medGas", () => new THREE.CylinderGeometry(RM - 0.5, RM - 0.5, 1, 40))} material={mat(`pa-medGasM${c}`, () => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.26, depthWrite: false }))} position={[0, -HM / 2 + h / 2, 0]} scale={[1, Math.max(0.01, h), 1]} renderOrder={5} />
    <mesh geometry={G("pa-medSup", () => { const g = new THREE.CircleGeometry(RM - 0.5, 40); g.rotateX(-Math.PI / 2); return g; })} material={mat(`pa-medSupM${c}`, () => new THREE.MeshBasicMaterial({ color: az ? AZUL_L : "#FFB3A6", transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }))} position={[0, -HM / 2 + h + 0.3 * Math.sin(t * 3), 0]} renderOrder={6} />
    <Pts n={260} cor={c} f={(i, o) => { const y = hash(i, 151 + (az ? 0 : 7)); if (y > n) { o.scale.setScalar(0); return; } const a = hash(i, 152) * 6.283 + t * (0.3 + 0.5 * hash(i, 153)), r = (RM - 1.6) * Math.sqrt(hash(i, 154)); o.position.set(r * Math.cos(a), -HM / 2 + 1 + y * (HM - 2) + 0.7 * Math.sin(t * 2.2 + i), r * Math.sin(a)); o.scale.setScalar((0.75 + 0.45 * hash(i, 155)) * sm(n, n - 0.04, y)); }} />
    {tDerr >= 0 ? <Pts n={90} cor="coral" f={(i, o) => { const d = (((tDerr - hash(i, 161) * 1.3) % 1.3) + 1.3) % 1.3, vivo = tDerr >= hash(i, 161) * 1.3, a = hash(i, 162) * 6.283, r = RM * (0.5 + 0.5 * c01(d * 5)) + 9 * d * (0.6 + 0.6 * hash(i, 163)); o.position.set(r * Math.cos(a), HM / 2 + 7 * d * (1 + hash(i, 164)) - 62 * d * d, r * Math.sin(a)); o.scale.setScalar(vivo ? 0.95 * sm(1.3, 1.05, d) : 0); }} /> : null}
    {/* o vidro */}
    <mesh geometry={G("pa-medVidro", () => new THREE.CylinderGeometry(RM, RM, HM, 48, 1, true))} material={vidro("med", "#FFF7E6", 0.05, 0.7, 2.1, THREE.DoubleSide)} renderOrder={8} />
    <mesh geometry={G("pa-medVidro", () => new THREE.CylinderGeometry(RM, RM, HM, 48, 1, true))} material={aro(3, 0.95, SEPIA, THREE.DoubleSide)} renderOrder={9} />
    <mesh geometry={G("pa-medReflexo", () => new THREE.CylinderGeometry(RM + 0.05, RM + 0.05, HM - 6, 8, 1, true, -1.1, 0.22))} material={mat("pa-medRefM", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.5, depthWrite: false }))} renderOrder={9} />
    {destaque > 2 ? <mesh geometry={G("pa-medHalo", () => new THREE.CylinderGeometry(RM + 2.4, RM + 2.4, 1, 40, 1, true))} material={mat(`pa-medHaloM${c}`, () => new THREE.MeshBasicMaterial({ color: az ? AZUL_L : CORAL, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }))} position={[0, -HM / 2 + h / 2, 0]} scale={[1 + 0.08 * destaque, Math.max(0.01, h), 1 + 0.08 * destaque]} renderOrder={10} /> : null}
  </group>);
};

// ================= L18: a placa "FALTA DE AR" e o X =================
const texPlaca = () => pinta("pa-placa", 1024, 384, (g) => { g.fillStyle = N.papelL; g.fillRect(0, 0, 1024, 384); g.strokeStyle = N.tinta; g.lineWidth = 18; g.strokeRect(22, 22, 980, 340); g.fillStyle = N.tinta; g.font = "700 190px Oswald"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FALTA DE AR", 512, 202); });
/** `cai` = segundos desde que o X caiu (negativo = ainda não) */
export const Placa: React.FC<{ t: number; cai: number }> = ({ t, cai }) => {
  const pronto = typeof document !== "undefined" && document.fonts.check('700 190px "Oswald"'), k = cai < -0.16 ? 0 : cai < 0 ? sm(-0.16, 0, cai) : 1, tr = pulso(cai, 0, 0.4), mX = std("xis", N.tinta, 0.5);
  return (<group rotation={[0, 0, 0.02 * Math.sin(t * 1.3) + 0.05 * tr * Math.sin(t * 50)]} position={[0, -1.5 * tr, 0]}>
    <Pc g={cx(48, 18, 2.4)} m={pronto ? [0, 1, 2, 3, 4, 5].map((i) => i === 4 ? mat("pa-placaM", () => new THREE.MeshStandardMaterial({ color: "#F6EBD0", map: texPlaca(), roughness: 0.6 })) : std("placaL", "#E3D3AE", 0.7)) : std("placaL", "#E3D3AE", 0.7)} k={casca(0.3, N.tinta)} />
    {[-17, 17].map((x) => <Seg key={x} a={[x, 9, -1]} b={[x * 0.8, 44, -1]} r={0.4} m={std("corda", "#8A7355", 0.7)} junta={false} />)}
    {k > 0 ? <group position={[0, 0, mix(36, 2.4, k)]} scale={(1 + 0.2 * tr) * mix(1.25, 1, k)} rotation={[0, 0, mix(0.5, 0, k)]}>
      {[-1, 1].map((s) => <Pc key={s} g={cx(50, 3.4, 2.2)} m={mX} k={casca(0.35, N.papelL)} r={[0, 0, s * 0.36]} p={[0, 0, s * 0.4]} />)}
    </group> : null}
  </group>);
};
export { mola };
