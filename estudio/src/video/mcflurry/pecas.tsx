// Peças do Short "mcflurry": o copo transparente com sorvete creme, a cobertura (CARAMELO-LARANJA, cor reservada 2), a
// colher oca de marfim (cabo quadrado oco, cabeça achatada — sempre o mesmo desenho), a haste de metal da máquina
// (CIANO-GELO, cor reservada 1) e a máquina genérica (sem logo, sem marca). Tudo em Three.js via @remotion/three.
// Unidade ≈ 1 cm de desenho (copo de 9 de altura; colher de 15,4).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { G, Inst, Pc, Seg, bola, cx, mat, pinta } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";
import { aro, vidro } from "../pulmoes/base";
import { Luz } from "../pontos/pecas";

export const CIANO = "#7FE4F4", CIANO_L = "#D6F9FF", CIANO_S = "#1B9CB6"; // RESERVADA: só a haste de metal da máquina
export const CAR = "#F0861A", CAR_L = "#FFC46E", CAR_S = "#B5540A"; // RESERVADA: só a cobertura (calda e pedaços)
export const MARFIM = "#F6ECD2", CREME = "#FBF2DA";
/** copo: altura, raio da base, raio da boca, nível do sorvete */
export const HC = 9, RB = 2.9, RT = 4.1, YS = 7.6;
export const rCopo = (y: number) => mix(RB, RT, y / HC);
/** colher (origem na ponta da cabeça, +Y ao longo do cabo): cabeça, início do cabo, topo (boca), lado de fora e de dentro */
export const LH = 3.9, YC = 4.9, LT = 15.4, LA = 1.16, LB = 0.84;
/** altura da ponta da colher em pé dentro do copo; y da boca do cabo nessa pose; quanto a haste entra; lado da haste */
export const Y0 = 1.2, BOCA = Y0 + LT, FUNDO = 3.4, HS = 0.66;
/** y de onde a haste sai da máquina */
export const Y_MAQ = 22.5;
const Q = Math.SQRT1_2, PI = Math.PI;
/** direção do eixo (+Y local) de uma peça girada por `r` (Euler XYZ) */
export const eixo = (r: Vec3): Vec3 => { const v = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(r[0], r[1], r[2])); return [v.x, v.y, v.z]; };
export const noEixo = (p: Vec3, r: Vec3, d: number): Vec3 => { const e = eixo(r); return [p[0] + e[0] * d, p[1] + e[1] * d, p[2] + e[2] * d]; };

// ---------- malha em grade atualizada a cada quadro ----------
const useGrade = (nu: number, nv: number, f: (a: number, b: number) => Vec3, uv: (a: number, b: number) => [number, number]) => {
  const g = React.useMemo(() => { const x = new THREE.BufferGeometry(), idx: number[] = [], t = new Float32Array((nu + 1) * (nv + 1) * 2);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = j * (nu + 1) + i, w = uv(i / nu, j / nv); t[q * 2] = w[0]; t[q * 2 + 1] = w[1]; if (j < nv && i < nu) idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
    x.setAttribute("position", new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3), 3)); x.setAttribute("uv", new THREE.BufferAttribute(t, 2)); x.setIndex(idx); return x;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nu, nv]);
  React.useEffect(() => () => g.dispose(), [g]);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.setXYZ(j * (nu + 1) + i, p[0], p[1], p[2]); }
  pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
};

// ---------- texturas ----------
const texCreme = () => pinta("mc-creme", 512, 256, (g, r) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 256); g.lineCap = "round";
  for (let i = 0; i < 30; i++) { const y0 = r() * 256, am = 3 + r() * 9, fa = r() * 6.28, nw = 1 + Math.floor(r() * 3); g.strokeStyle = i % 2 ? `rgba(255,255,255,${0.5 + r() * 0.4})` : `rgba(190,146,84,${0.16 + r() * 0.2})`; g.lineWidth = 3 + r() * 10;
    for (const oy of [-256, 0, 256]) { g.beginPath(); for (let x = -8; x <= 520; x += 8) { const y = y0 + oy + am * Math.sin((x / 512) * 6.283 * nw + fa); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } }
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.7)" : "rgba(190,150,96,0.16)"; g.beginPath(); g.arc(r() * 512, r() * 256, 0.8 + r() * 2.2, 0, 6.283); g.fill(); }
}, true);
const espiral = (g: CanvasRenderingContext2D, a0: number, voltas: number, r0: number, r1: number, w0: number, w1: number, cor: string, des = 0) => {
  g.strokeStyle = cor; g.lineCap = "round"; const p = (s: number): [number, number] => { const ro = mix(r0, r1, s) * 256 + des, th = a0 + voltas * 6.283 * s; return [256 + ro * Math.cos(th), 256 + ro * Math.sin(th)]; };
  for (let i = 0; i < 70; i++) { const A = p(i / 70), B = p((i + 1.3) / 70); g.lineWidth = mix(w0, w1, i / 70); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
};
/** o topo do sorvete: 0 = cobertura só em cima (sem misturar); 1 = redemoinho de calda; 2 = misturado */
const texTopo = (v: number) => pinta(`mc-topo${v}`, 512, 512, (g, r) => {
  const rg = g.createRadialGradient(256, 256, 10, 256, 256, 262); rg.addColorStop(0, v === 2 ? "#FBE7BE" : "#FFF9E8"); rg.addColorStop(1, v === 2 ? "#F4DAA6" : "#F5E6C2"); g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  for (let a = 0; a < 5; a++) espiral(g, a * 1.257 + 0.4, 1.1, 0.06, 1.0, 16, 9, "rgba(196,156,98,0.16)"); for (let a = 0; a < 5; a++) espiral(g, a * 1.257 + 0.55, 1.1, 0.06, 1.0, 7, 4, "rgba(255,255,255,0.7)");
  if (v === 0) { g.beginPath(); for (let i = 0; i <= 90; i++) { const th = (i / 90) * 6.283, ro = (0.6 + 0.07 * Math.sin(3 * th + 1) + 0.045 * Math.sin(7 * th) + 0.03 * Math.sin(11 * th + 2)) * 256, x = 256 + ro * Math.cos(th), y = 256 + ro * Math.sin(th); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath();
    const cg = g.createRadialGradient(226, 220, 10, 256, 256, 180); cg.addColorStop(0, CAR_L); cg.addColorStop(0.5, CAR); cg.addColorStop(1, "#D96F10"); g.fillStyle = cg; g.fill(); g.strokeStyle = CAR_S; g.lineWidth = 5; g.stroke();
    for (let i = 0; i < 9; i++) { const th = r() * 6.283, ro = (0.62 + r() * 0.2) * 256; g.fillStyle = CAR; g.beginPath(); g.ellipse(256 + ro * Math.cos(th), 256 + ro * Math.sin(th), 10 + r() * 14, 7 + r() * 8, th, 0, 6.283); g.fill(); }
    g.strokeStyle = "rgba(255,240,200,0.75)"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.arc(256, 256, 96, 3.5, 4.6); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 128, 3.7, 4.2); g.stroke(); }
  if (v === 1) { for (let a = 0; a < 3; a++) { espiral(g, a * 2.094, 0.95, 0.1, 0.95, 60, 15, CAR_S, 3); espiral(g, a * 2.094, 0.95, 0.1, 0.95, 54, 12, CAR); espiral(g, a * 2.094 - 0.05, 0.95, 0.1, 0.93, 13, 3, "rgba(255,226,160,0.9)", -9); }
    for (let a = 0; a < 3; a++) espiral(g, a * 2.094 + 1.05, 0.8, 0.3, 0.97, 13, 5, "rgba(240,134,26,0.75)");
    const cg = g.createRadialGradient(248, 248, 4, 256, 256, 64); cg.addColorStop(0, CAR_L); cg.addColorStop(1, CAR); g.fillStyle = cg; g.beginPath(); g.arc(256, 256, 60, 0, 6.283); g.fill(); }
  if (v === 2) { for (let a = 0; a < 11; a++) espiral(g, a * 0.571 + r(), 1.5 + 0.4 * r(), 0.05, 1.0, 9 + r() * 12, 3 + r() * 5, `rgba(240,134,26,${0.4 + r() * 0.35})`); for (let a = 0; a < 6; a++) espiral(g, a * 1.047 + 0.3, 1.6, 0.05, 1.0, 5, 2, "rgba(255,246,222,0.7)"); }
  for (let i = 0; i < 220; i++) { const th = r() * 6.283, ro = Math.sqrt(r()) * 250; g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.55)" : "rgba(170,120,60,0.14)"; g.beginPath(); g.arc(256 + ro * Math.cos(th), 256 + ro * Math.sin(th), 0.8 + r() * 2, 0, 6.283); g.fill(); }
});
const texMetal = () => pinta("mc-metal", 256, 256, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 150; i++) { g.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.5 + r() * 0.4})` : `rgba(20,110,130,${0.05 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 1.8; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 3, 256); g.stroke(); } }, true);
const texMarfim = () => pinta("mc-marfim", 256, 256, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = r() > 0.5 ? "rgba(255,255,255,0.6)" : `rgba(176,134,78,${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 4; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 10, 256); g.stroke(); } for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(160,116,64,0.12)"; g.beginPath(); g.arc(r() * 256, r() * 256, 0.8 + r() * 1.6, 0, 6.283); g.fill(); } }, true);
const texMaq = () => pinta("mc-maq", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#F1DFB8"); gr.addColorStop(1, "#DFC694"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.25)" : "rgba(130,90,46,0.08)"; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2); }
  g.strokeStyle = "rgba(110,76,40,0.55)"; g.lineWidth = 5; g.strokeRect(26, 26, 460, 460); g.strokeStyle = "rgba(255,250,232,0.8)"; g.lineWidth = 3; g.strokeRect(32, 32, 448, 448);
  for (let i = 0; i < 7; i++) { g.fillStyle = "rgba(90,60,32,0.6)"; g.fillRect(70, 330 + i * 18, 150, 8); }
  g.fillStyle = "#6B4A2C"; g.beginPath(); g.arc(380, 150, 56, 0, 6.283); g.fill(); g.fillStyle = "#F7E9C8"; g.beginPath(); g.arc(380, 150, 44, 0, 6.283); g.fill(); g.strokeStyle = "#6B4A2C"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(380, 150); g.lineTo(408, 122); g.stroke();
  for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? "#8A6238" : "#F9EED2"; g.strokeStyle = "#6B4A2C"; g.lineWidth = 4; g.beginPath(); g.arc(90 + i * 52, 120, 17, 0, 6.283); g.fill(); g.stroke(); }
});
/** o túnel do cabo por dentro: claro na boca, escuro no fundo, com anéis de profundidade */
const texTunel = () => pinta("mc-tunelT", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#E2C690"); gr.addColorStop(0.12, "#B08A54"); gr.addColorStop(0.5, "#6E4C28"); gr.addColorStop(1, "#3E2814"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  for (let i = 1; i < 14; i++) { g.fillStyle = "rgba(255,236,190,0.16)"; g.fillRect(0, i * 37, 64, 3); g.fillStyle = "rgba(30,16,6,0.2)"; g.fillRect(0, i * 37 + 3, 64, 3); } });
/** palavra em sépia sobre creme (cartão MEXER / COMER) */
const texPalavra = (txt: string) => pinta(`mc-pal${txt}${document.fonts.check(`700 64px "${FONTE_NANQUIM}"`) ? 1 : 0}`, 640, 300, (g) => {
  g.fillStyle = "#FBF3DE"; g.fillRect(0, 0, 640, 300); g.strokeStyle = "#2B1D14"; g.lineWidth = 14; g.strokeRect(12, 12, 616, 276); g.fillStyle = "#2B1D14"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 190px "${FONTE_NANQUIM}", Impact, sans-serif`; g.fillText(txt, 320, 162);
});

// ---------- materiais ----------
export const mMarfim = () => mat("mc-marfimM", () => { const x = texMarfim(); return new THREE.MeshPhysicalMaterial({ color: MARFIM, map: x, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18, emissive: new THREE.Color("#8A6A3A"), emissiveIntensity: 0.14, side: THREE.DoubleSide }); });
const mCabo = (a = 0.5) => mat(`mc-caboM${Math.round(a * 20)}`, () => new THREE.MeshPhysicalMaterial({ color: "#FFF6DE", map: texMarfim(), roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: Math.round(a * 20) / 20, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color("#A8824A"), emissiveIntensity: 0.12 }));
const mTunel = (luz: number, ci: number) => { const m = mat("mc-tunelM", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texTunel(), emissiveMap: texTunel(), roughness: 0.6, side: THREE.BackSide })); m.emissive.set("#FFE2B0").lerp(new THREE.Color(CIANO), c01(ci)); m.emissiveIntensity = 0.5 + 0.3 * luz + 1.5 * ci; m.color.set("#FFFFFF").lerp(new THREE.Color(CIANO), 0.6 * c01(ci)); return m; };
const mFundoT = (luz: number, ci: number) => { const m = mat("mc-fundoTM", () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.color.set("#3A2512").lerp(new THREE.Color("#FFE9B4"), 0.55 * c01(luz)).lerp(new THREE.Color(CIANO_L), c01(ci)); return m; };
const mFeixe = (c: string, a: number) => mat(`mc-feixe${c}${Math.round(a * 20)}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: Math.round(a * 20) / 20, depthWrite: false, blending: THREE.AdditiveBlending }));
const mFant = (a: number) => mat(`mc-fant${Math.round(a * 20)}`, () => new THREE.MeshBasicMaterial({ color: "#8E6A3C", transparent: true, opacity: Math.round(a * 20) / 20, depthTest: false, depthWrite: false }));
export const mCiano = () => mat("mc-ciano", () => new THREE.MeshPhysicalMaterial({ color: CIANO, map: texMetal(), metalness: 0.45, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12, emissive: new THREE.Color(CIANO_S), emissiveIntensity: 0.5 }));
const mCorpo = (op: number) => { const m = mat(`mc-corpoM${op < 0.99 ? 1 : 0}`, () => { const x = texCreme(); x.repeat.set(3, 1); return new THREE.MeshPhysicalMaterial({ color: "#F6E7C4", map: x, bumpMap: x, bumpScale: 0.6, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.45, emissive: new THREE.Color("#A67C42"), emissiveIntensity: 0.1, transparent: op < 0.99, depthWrite: op >= 0.99, side: THREE.DoubleSide }); }); m.opacity = op; return m; };
const mTopo = (v: number, op: number, k: string) => { const m = mat(`mc-topoM${v}${k}`, () => { const x = texTopo(v); return new THREE.MeshPhysicalMaterial({ map: x, bumpMap: x, bumpScale: 0.5, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.25, emissive: new THREE.Color("#FFFFFF"), emissiveMap: x, emissiveIntensity: 0.16, transparent: true, side: THREE.DoubleSide }); }); m.opacity = op; m.depthWrite = op > 0.9; return m; };
export const mCalda = () => mat("mc-calda", () => new THREE.MeshPhysicalMaterial({ color: CAR, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, emissive: new THREE.Color(CAR_S), emissiveIntensity: 0.5 }));
const mPedaco = () => mat("mc-pedaco", () => new THREE.MeshPhysicalMaterial({ color: "#E87A14", roughness: 0.35, clearcoat: 0.6, emissive: new THREE.Color(CAR_S), emissiveIntensity: 0.45, flatShading: true }));
export const mCremeL = () => mat("mc-cremeL", () => new THREE.MeshPhysicalMaterial({ color: CREME, roughness: 0.4, clearcoat: 0.5, emissive: new THREE.Color("#B58C50"), emissiveIntensity: 0.18 }));
const mVidL = (a = 0.55) => mat(`mc-vidL${Math.round(a * 20)}`, () => new THREE.MeshPhysicalMaterial({ color: "#FFF6DE", roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: Math.round(a * 20) / 20, depthWrite: false, emissive: new THREE.Color("#B08A52"), emissiveIntensity: 0.12 }));
const aroV = (a = 0.95, pot = 1.8) => aro(pot, a, "#FFF4D6", THREE.DoubleSide);
const aroS = (a = 0.6) => aro(2.2, a, "#7A5A34", THREE.FrontSide);
const mCopo = () => vidro("mc-copo", "#FFF7E2", 0.07, 0.78, 2.1, THREE.DoubleSide);
const mMaq = () => mat("mc-maqM", () => new THREE.MeshPhysicalMaterial({ map: texMaq(), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: new THREE.Color("#7A5A30"), emissiveIntensity: 0.12 }));
const mMaqL = (c = "#E6CFA0") => mat(`mc-maqL${c}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: new THREE.Color("#7A5A30"), emissiveIntensity: 0.12 }));
const mLuva = () => mat("mc-luva", () => new THREE.MeshPhysicalMaterial({ color: "#F4EBDA", roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35, emissive: new THREE.Color("#8F7350"), emissiveIntensity: 0.16 }));
const mBolha = () => vidro("mc-bolha", "#FFFFFF", 0.22, 0.98, 1.5);

// ---------- o copo transparente ----------
const geoCopo = () => G("mc-copoG", () => new THREE.LatheGeometry([new THREE.Vector2(RB, 0), new THREE.Vector2(RT, HC)], 56));
export const Copo: React.FC<{ p?: Vec3; s?: number; brilho?: boolean }> = ({ p = [0, 0, 0], s = 1, brilho = true }) => (
  <group position={p} scale={s}>
    <mesh geometry={geoCopo()} material={mCopo()} renderOrder={9} />
    <mesh geometry={G("mc-borda", () => new THREE.TorusGeometry(RT, 0.1, 10, 64))} material={mVidL(0.85)} position={[0, HC, 0]} rotation={[PI / 2, 0, 0]} renderOrder={10} />
    <mesh geometry={G("mc-fundo", () => new THREE.CylinderGeometry(RB, RB - 0.12, 0.28, 48))} material={mVidL(0.6)} position={[0, 0.1, 0]} renderOrder={8} />
    <mesh geometry={G("mc-fundo", () => new THREE.CylinderGeometry(RB, RB - 0.12, 0.28, 48))} material={aroV(0.8)} position={[0, 0.1, 0]} renderOrder={10} />
    {brilho ? [[-0.82, 0.07, 0.5], [-0.62, 0.035, 0.3], [0.95, 0.05, 0.34]].map(([f, w, a], i) => <Seg key={i} a={[(rCopo(1.2) + 0.02) * Math.sin(f), 1.2, (rCopo(1.2) + 0.02) * Math.cos(f)]} b={[(rCopo(8.2) + 0.02) * Math.sin(f), 8.2, (rCopo(8.2) + 0.02) * Math.cos(f)]} r={w} m={mat(`mc-reflexo${a}`, () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: a, depthWrite: false }))} junta={false} sombra={false} />) : null}
  </group>
);
/** prato de vidro do mostruário (onde o copo fica quando a máquina não aparece) */
export const Prato: React.FC<{ p?: Vec3; r?: number }> = ({ p = [0, 0, 0], r = 5.4 }) => (<group position={[p[0], p[1] - 0.3, p[2]]}>
  <mesh geometry={G(`mc-prato${r}`, () => new THREE.CylinderGeometry(r, r + 0.25, 0.4, 56))} material={vidro("mc-pratoM", "#F3DDB4", 0.22, 0.8, 2, THREE.DoubleSide)} receiveShadow renderOrder={6} />
  <mesh geometry={G(`mc-prato${r}`, () => new THREE.CylinderGeometry(r, r + 0.25, 0.4, 56))} material={aroV(0.8)} renderOrder={7} />
  <mesh geometry={G(`mc-pratoS${r}`, () => new THREE.CircleGeometry(r, 48))} material={mat("mc-pratoSM", () => new THREE.ShadowMaterial({ opacity: 0.28 }))} rotation={[-PI / 2, 0, 0]} position={[0, 0.21, 0]} receiveShadow />
</group>);

// ---------- o sorvete e a cobertura ----------
const hTopo = (ro: number, th: number, vort: number) => YS + vort * (0.95 * ro * ro - 0.4) + (0.13 * Math.sin(3 * th + 5 * ro) * ro + 0.05 * Math.sin(7 * th - 9 * ro)) * (0.5 + 0.5 * vort) + 0.1 * Math.sin(5 * th) * ro * (1 - vort);
const Topo: React.FC<{ vort: number; v: number; op: number; dy?: number; k: string }> = ({ vort, v, op, dy = 0, k }) => {
  const R = rCopo(YS + 0.55 * vort) - 0.13;
  const g = useGrade(26, 72, (a, q) => { const ro = Math.min(1, a / 0.94), th = q * 2 * PI, cai = a > 0.94 ? ((a - 0.94) / 0.06) * 0.5 : 0; return [R * ro * Math.cos(th), hTopo(ro, th, vort) - cai + dy, R * ro * Math.sin(th)]; }, (a, q) => { const ro = Math.min(1, a / 0.94), th = q * 2 * PI; return [0.5 + 0.49 * ro * Math.cos(th), 0.5 + 0.49 * ro * Math.sin(th)]; });
  return <mesh geometry={g} material={mTopo(v, op, k)} receiveShadow renderOrder={op > 0.9 ? 2 : 4} />;
};
export type SorveteP = { /** ângulo do redemoinho (rad) */ red?: number; /** 0..1: o redemoinho afunda no meio e sobe na parede */ vort?: number; /** topo: 0 cobertura só em cima · 1 redemoinho · 2 misturado (frações misturam) */ fase?: number; /** 0..1: quanto a calda já desceu pela parede */ mist?: number; /** opacidade do corpo (corte translúcido) */ op?: number; /** pedaços de cobertura: 0 = em cima, 1 = no fundo */ afunda?: number; ped?: boolean };
export const Sorvete: React.FC<SorveteP> = ({ red = 0, vort = 0, fase = 1, mist = 0, op = 0.95, afunda = 0, ped = true }) => {
  const kv = Math.round(vort * 20) / 20, yT = YS + 0.55 * kv - 0.12, f0 = Math.floor(Math.min(1.999, fase)), ff = fase - f0;
  const corpo = G(`mc-corpo${kv}`, () => new THREE.LatheGeometry([new THREE.Vector2(0.01, 0.26), new THREE.Vector2(RB - 0.14, 0.26), new THREE.Vector2(rCopo(yT) - 0.13, yT)], 56));
  return (<group>
    <group rotation={[0, red, 0]}>
      <mesh geometry={corpo} material={mCorpo(op)} receiveShadow renderOrder={op < 0.99 ? 5 : 1} />
      <Topo vort={vort} v={f0} op={1} k="a" />
      {ff > 0.02 ? <Topo vort={vort} v={f0 + 1} op={ff} dy={0.012} k="b" /> : null}
    </group>
    {mist > 0.01 ? <Inst g={bola(12)} m={mCalda()} n={130} sombra={false} ordem={3} f={(i, o) => { const k = c01(mist * 1.6 - hash(i, 3) * 0.6); if (k <= 0) { o.scale.setScalar(0); return; }
      const fio = i % 7, s = hash(i, 1), y = YS + 0.5 * vort - s ** 1.15 * (YS - 0.9) * mist, th = fio * 0.898 - red * (0.55 + 0.45 * (y / YS)) + 2.6 * s + 0.25 * hash(i, 2), rr = rCopo(y) - 0.115;
      o.position.set(rr * Math.cos(th), y, rr * Math.sin(th)); o.rotation.set(0, th + PI / 2, 0.5); o.scale.set(0.2 + 0.5 * hash(i, 4), 0.1 + 0.12 * hash(i, 5), 0.07).multiplyScalar(k * (0.75 + 0.5 * hash(i, 6))); }} /> : null}
    {ped ? <Inst g={G("mc-pedG", () => new THREE.IcosahedronGeometry(1, 0))} m={mPedaco()} n={24} sombra={afunda < 0.05} ordem={3} f={(i, o) => { const ro = 0.22 + 0.62 * hash(i, 11), th = hash(i, 12) * 6.283 - red, q = c01(afunda * 1.5 - hash(i, 13) * 0.5), R = rCopo(YS) - 0.3, desce = q * (1.2 + hash(i, 14) * 4.6), y = hTopo(ro, th + red, vort) + 0.1 - desce, rr = Math.min(ro * R * (1 - 0.25 * q), rCopo(Math.max(0.4, y)) - 0.4), th2 = th - q * 2.2;
      o.position.set(rr * Math.cos(th2), y, rr * Math.sin(th2)); o.rotation.set(i, i * 2 + q * 5, i * 3); o.scale.setScalar(0.17 + 0.13 * hash(i, 15)); }} /> : null}
  </group>);
};

// ---------- a colher oca de marfim ----------
const geoCabeca = () => G("mc-cabeca", () => { const g = new THREE.SphereGeometry(1, 44, 30), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sx = Math.sign(x) * Math.abs(x) ** 0.7, sy = Math.sign(y) * Math.abs(y) ** 0.7, rr = Math.min(1, x * x + y * y), ap = y > 0.45 ? 1 - 0.5 * c01((y - 0.45) / 0.55) ** 1.4 : 1;
    p.setXYZ(i, sx * 1.38 * ap, sy * (LH / 2), z * 0.1 - 0.36 * (1 - rr)); }
  g.computeVertexNormals(); return g; });
const geoPescoco = () => G("mc-pescoco", () => { const g = new THREE.CylinderGeometry(LA * Q, 0.42, YC - LH + 0.7, 4, 1); g.rotateY(PI / 4); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setZ(i, p.getZ(i) * 0.45); g.computeVertexNormals(); return g; });
const LCABO = LT - YC;
const geoCabo = () => G("mc-caboG", () => new THREE.CylinderGeometry(LA * Q, LA * Q, LCABO, 4, 1, true));
const geoTunel = () => G("mc-tunelG", () => new THREE.CylinderGeometry(LB * Q, LB * Q, LCABO, 4, 1, true));
const geoBoca = () => G("mc-bocaG", () => new THREE.RingGeometry(LB * Q, LA * Q, 4, 1));
export type ColherP = { p?: Vec3; r?: Vec3; giro?: number; s?: number; /** luz morna atravessando o túnel */ luz?: number; /** o túnel aceso em ciano (revelação) */ ciano?: number; /** pulso ciano percorrendo o cabo: 0 = boca … 1 = fundo */ pulso?: number; /** silhueta da cabeça vista através do sorvete */ fant?: number; /** porção de sorvete com calda na cabeça */ porcao?: number; /** sorvete grudado na cabeça */ suja?: number; /** opacidade das paredes do cabo */ parede?: number };
export const Colher: React.FC<ColherP> = ({ p = [0, Y0, 0], r = [0, 0, 0], giro = 0, s = 1, luz = 1, ciano = 0, pulso = -1, fant = 0, porcao = 0, suja = 0, parede = 0.4 }) => {
  const cor = ciano > 0.5 ? CIANO : "#FFF1C4", f = Math.max(luz * 0.55, ciano * 0.8);
  return (<group position={p} rotation={r} scale={s}><group rotation={[0, giro, 0]}>
    <mesh geometry={geoCabeca()} material={mMarfim()} position={[0, LH / 2, 0]} castShadow receiveShadow />
    <mesh geometry={geoPescoco()} material={mMarfim()} position={[0, (LH - 0.7 + YC) / 2, 0]} castShadow />
    {fant > 0.02 ? <><mesh geometry={geoCabeca()} material={mFant(fant)} position={[0, LH / 2, 0]} renderOrder={30} /><mesh geometry={geoPescoco()} material={mFant(fant)} position={[0, (LH - 0.7 + YC) / 2, 0]} renderOrder={30} /></> : null}
    <group rotation={[0, PI / 4, 0]} position={[0, YC + LCABO / 2, 0]}>
      <mesh geometry={geoTunel()} material={mTunel(luz, ciano)} renderOrder={3} />
      <mesh geometry={geoCabo()} material={mCabo(parede)} castShadow renderOrder={11} />
      <mesh geometry={geoCabo()} material={aroV(0.9, 1.5)} renderOrder={12} />
      <mesh geometry={geoBoca()} material={mMarfim()} position={[0, LCABO / 2, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={12} />
      <mesh geometry={G("mc-fundoT", () => new THREE.PlaneGeometry(LB, LB))} material={mFundoT(luz, ciano)} position={[0, -LCABO / 2 + 0.02, 0]} rotation={[PI / 2, 0, PI / 4]} />
    </group>
    {f > 0.03 ? <><mesh geometry={G("mc-feixeG", () => new THREE.CylinderGeometry(0.2, 0.2, LCABO - 0.3, 12, 1, true))} material={mFeixe(cor, f)} position={[0, YC + LCABO / 2, 0]} renderOrder={4} />
      <Luz p={[0, LT + 0.05, 0]} s={2.3} a={0.75 * f} c={cor} soma ordem={13} /><Luz p={[0, YC + 0.5, 0]} s={1.5} a={0.5 * f} c={cor} soma ordem={13} /><Luz p={[0, (YC + LT) / 2, 0]} s={1.3} a={0.3 * f} c={cor} soma ordem={13} /></> : null}
    {pulso >= 0 && pulso <= 1 ? [0, 0.07, 0.14].map((d, i) => <Luz key={i} p={[0, mix(LT, YC + 0.3, c01(pulso - d)), 0]} s={3.2 - 0.7 * i} a={(0.95 - 0.25 * i) * Math.sin(PI * c01(pulso)) ** 0.4} c={i ? CIANO : CIANO_L} soma ordem={14} />) : null}
    {suja > 0.02 ? <Pc g={bola(22)} m={mCremeL()} p={[0, LH * 0.45, 0.02]} s={[1.5 * suja, 2.0 * suja, 0.55 * suja]} sombra={false} /> : null}
    {porcao > 0.02 ? <group position={[0, LH * 0.5, 0.42]} scale={porcao}>
      <Pc g={bola(26)} m={mCremeL()} s={[1.18, 1.5, 0.8]} /><Pc g={bola(18)} m={mCremeL()} p={[0.2, 0.6, 0.35]} s={[0.75, 0.8, 0.6]} />
      {[[-0.5, 0.5, 0.62, 0.34], [0.35, 0.1, 0.78, 0.4], [-0.1, -0.6, 0.7, 0.36], [0.5, 0.95, 0.72, 0.26], [-0.55, -0.2, 0.62, 0.22]].map(([x, y, z, q], i) => <Pc key={i} g={bola(14)} m={mCalda()} p={[x, y, z]} s={[q * 1.5, q, q * 0.5]} r={[0, 0, i]} sombra={false} />)}
    </group> : null}
  </group></group>);
};

// ---------- a haste de metal da máquina (CIANO) ----------
/** `p` = a PONTA da haste; ela sobe `comp` a partir dali (eixo +Y local); o colar fica a `colar` da ponta */
export const Haste: React.FC<{ p: Vec3; r?: Vec3; giro?: number; comp?: number; colar?: number }> = ({ p, r = [0, 0, 0], giro = 0, comp = 12, colar = FUNDO }) => (
  <group position={p} rotation={r}><group rotation={[0, giro + PI / 4, 0]}>
    <mesh geometry={G("mc-hponta", () => new THREE.CylinderGeometry(HS * Q, HS * Q * 0.55, 0.6, 4, 1))} material={mCiano()} position={[0, 0.3, 0]} castShadow />
    <mesh geometry={G("mc-hcorpo", () => new THREE.CylinderGeometry(HS * Q, HS * Q, 1, 4, 1))} material={mCiano()} position={[0, 0.6 + comp / 2, 0]} scale={[1, comp, 1]} castShadow />
    {colar > 0 ? <><mesh geometry={G("mc-hcolar", () => new THREE.CylinderGeometry(0.8, 0.8, 0.3, 28))} material={mCiano()} position={[0, colar + 0.16, 0]} castShadow /><mesh geometry={G("mc-hcolar2", () => new THREE.CylinderGeometry(0.62, 0.72, 0.5, 28))} material={mCiano()} position={[0, colar + 0.56, 0]} /></> : null}
  </group></group>
);
/** a máquina genérica: coluna, corpo com painel, bocal de onde sai a haste, bandeja de vidro do copo */
export const Maquina: React.FC<{ bandeja?: boolean }> = ({ bandeja = true }) => (<group>
  <Pc g={cx(13, 8.5, 9.5)} m={[mMaqL(), mMaqL(), mMaqL("#F1DFB8"), mMaqL("#CDB382"), mMaq(), mMaqL()]} p={[0, Y_MAQ + 1.4 + 4.25, -1.6]} />
  <Pc g={G("mc-bocal", () => new THREE.CylinderGeometry(1.7, 1.45, 1.4, 36))} m={mMaqL("#C9AE7C")} p={[0, Y_MAQ + 0.7, 0]} />
  <Pc g={G("mc-bocal2", () => new THREE.CylinderGeometry(1.05, 1.05, 0.5, 30))} m={mMaqL("#8C6C40")} p={[0, Y_MAQ - 0.1, 0]} />
  <Pc g={cx(4.4, Y_MAQ + 11, 2.4)} m={mMaqL("#DCC494")} p={[0, (Y_MAQ + 11) / 2 - 1.4, -7.4]} />
  <Pc g={cx(13, 0.9, 12.5)} m={mMaqL("#D6BD8C")} p={[0, -1.25, -2.4]} />
  {bandeja ? <Prato r={4.9} /> : null}
</group>);

// ---------- a mão de luva (só na L02): segura o copo pela direita; sem rosto, sem corpo ----------
export const Luva: React.FC<{ p?: Vec3 }> = ({ p = [0, 0, 0] }) => { const m = mLuva(), K = aroS(0.55), pt = (f: number, y: number, d = 0.5): Vec3 => [(rCopo(y) + d) * Math.sin(f), y, (rCopo(y) + d) * Math.cos(f)], palma = pt(1.82, 4.3, 1.05);
  return (<group position={p}>
    {[0, 1, 2, 3].map((i) => { const y = 2.3 + 1.32 * i, f1 = -0.12 - 0.07 * i, arc = [1.6, 1.15, 0.7, 0.28, f1].map((f, j) => pt(f, y - 0.07 * j)); return <group key={i}>{arc.slice(0, -1).map((a, j) => <Seg key={j} a={a} b={arc[j + 1]} r={0.56 - 0.03 * j} r2={0.53 - 0.03 * j} m={m} k={K} />)}<Pc g={bola(14)} m={m} k={K} p={arc[4]} s={0.46} /></group>; })}
    <Seg a={pt(1.5, 6.9, 0.6)} b={pt(0.95, 8.0, 0.55)} r={0.6} r2={0.52} m={m} k={K} /><Pc g={bola(14)} m={m} k={K} p={pt(0.95, 8.0, 0.55)} s={0.53} />
    <Pc g={bola(26)} m={m} k={K} p={palma} s={[1.25, 3.0, 2.1]} r={[0, 1.82, 0]} />
    <Seg a={[palma[0] + 0.6, palma[1] - 1.2, palma[2] - 0.4]} b={[palma[0] + 6.5, palma[1] - 10, palma[2] - 2]} r={1.75} r2={2.2} m={m} k={K} junta={false} />
    <Pc g={G("mc-punho", () => new THREE.TorusGeometry(1.95, 0.26, 10, 30))} m={mat("mc-punhoM", () => new THREE.MeshPhysicalMaterial({ color: "#E4D6BC", roughness: 0.5 }))} p={[palma[0] + 2.1, palma[1] - 3.5, palma[2] - 0.86]} r={[PI / 2 - 0.25, 0, 0.55]} />
  </group>); };

// ---------- comparação: chave de vidro na fechadura de vidro ----------
/** `k` 0 → 1 = a chave entra; `vira` 0 → 1 = gira um quarto de volta */
export const ChaveFechadura: React.FC<{ p: Vec3; s?: number; r?: Vec3; k: number; vira?: number }> = ({ p, s = 1, r = [0, 0, 0], k, vira = 0 }) => { const V = mVidL(0.62), K = aroV(), E = mat("mc-furo", () => new THREE.MeshBasicMaterial({ color: "#3A2716" }));
  return (<group position={p} rotation={r} scale={s}>
    <Pc g={G("mc-fcil", () => { const g = new THREE.CylinderGeometry(1.3, 1.3, 2.0, 30); g.rotateZ(PI / 2); return g; })} m={V} k={K} p={[-5.1, 0, 0]} sombra={false} ordem={8} />
    <Pc g={cx(0.34, 3.8, 3.3)} m={V} k={K} p={[-4.0, 0, 0]} ordem={8} />
    <Pc g={cx(0.06, 1.5, 0.36)} m={E} p={[-3.8, -0.15, 0]} sombra={false} ordem={9} /><Pc g={G("mc-furoC", () => { const g = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20); g.rotateZ(PI / 2); return g; })} m={E} p={[-3.8, 0.55, 0]} sombra={false} ordem={9} />
    <group position={[-2.3 + mix(3.4, 0, c01(k)), 0, 0]} rotation={[(PI / 2) * vira, 0, 0]}>
      <Pc g={G("mc-chArg", () => new THREE.TorusGeometry(0.85, 0.24, 10, 28))} m={V} k={K} p={[0.3, 0, 0]} ordem={10} />
      <Pc g={cx(2.9, 0.52, 0.2)} m={V} k={K} p={[-2.0, 0, 0]} ordem={10} />
      {[0, 1, 2].map((i) => <Pc key={i} g={cx(0.34, 0.3 + 0.16 * ((i * 2) % 3), 0.2)} m={V} k={K} p={[-2.3 - 0.5 * i, -0.4, 0]} ordem={10} />)}
    </group>
  </group>); };

// ---------- seta circular 3D (marfim), em volta da colher ----------
export const SetaGiro: React.FC<{ y: number; r?: number; a?: number; s?: number }> = ({ y, r = 2.7, a = 0, s = 1 }) => { const ARC = 4.7, m = mat("mc-seta", () => new THREE.MeshPhysicalMaterial({ color: "#FFF9EA", roughness: 0.3, clearcoat: 0.8, emissive: new THREE.Color("#E9C98C"), emissiveIntensity: 0.6 }));
  return s <= 0.01 ? null : (<group position={[0, y, 0]} rotation={[0, a, 0]} scale={s}><group rotation={[-PI / 2, 0, 0]}>
    <mesh geometry={G(`mc-setaT${r}`, () => new THREE.TorusGeometry(r, 0.22, 12, 48, ARC))} material={m} castShadow />
    <mesh geometry={G("mc-setaC", () => new THREE.ConeGeometry(0.58, 1.15, 22))} material={m} position={[r * Math.cos(ARC), r * Math.sin(ARC), 0]} rotation={[0, 0, ARC]} castShadow />
  </group></group>); };

// ---------- batedor: a silhueta de vidro (L06) e o batedor fixo de metal ciano (L07) ----------
export const BatedorVidro: React.FC<{ p: Vec3; r?: Vec3; s?: number; a?: number }> = ({ p, r = [0, 0, 0], s = 1, a = 0.5 }) => { const V = mVidL(a), K = aroV(1, 1.5);
  return (<group position={p} rotation={r} scale={s}>
    <Pc g={G("mc-bvH", () => new THREE.CylinderGeometry(0.34, 0.34, LT - 5.4, 16))} m={V} k={K} p={[0, 5.4 + (LT - 5.4) / 2, 0]} sombra={false} ordem={14} />
    <Pc g={G("mc-bvC", () => new THREE.CylinderGeometry(0.62, 0.5, 0.7, 20))} m={V} k={K} p={[0, 5.6, 0]} sombra={false} ordem={14} />
    {[0, 1, 2].map((i) => <group key={i} rotation={[0, (i * PI) / 3, 0]}><Pc g={G("mc-bvA", () => new THREE.TorusGeometry(1.45, 0.19, 10, 40))} m={V} k={K} p={[0, 2.9, 0]} s={[1, 1.95, 1]} sombra={false} ordem={14} /></group>)}
  </group>); };
/** `p` = ponta de baixo; pás cruzadas em moldura; `sujo` 0..1 = sorvete grudado e pingando */
export const BatedorFixo: React.FC<{ p: Vec3; giro?: number; comp?: number; sujo?: number; t?: number }> = ({ p, giro = 0, comp = 12, sujo = 0, t = 0 }) => { const m = mCiano();
  return (<group position={p}><group rotation={[0, giro, 0]}>
    {[0, 1].map((j) => <group key={j} rotation={[0, (j * PI) / 2, 0]}>{[-1.35, 1.35].map((x) => <Pc key={x} g={cx(0.24, 3.6, 0.2)} m={m} p={[x, 1.8, 0]} />)}{[0.1, 1.8, 3.5].map((y) => <Pc key={y} g={cx(2.94, 0.24, 0.2)} m={m} p={[0, y, 0]} />)}</group>)}
    <mesh geometry={G("mc-hcorpo", () => new THREE.CylinderGeometry(HS * Q, HS * Q, 1, 4, 1))} material={m} position={[0, 3.5 + comp / 2, 0]} scale={[1.1, comp, 1.1]} rotation={[0, PI / 4, 0]} castShadow />
    {sujo > 0.02 ? <Inst g={bola(12)} m={mCremeL()} n={18} sombra={false} f={(i, o) => { const j = i % 2, x = (hash(i, 21) - 0.5) * 2.8, y = 0.2 + hash(i, 22) * 3.3, q = (0.3 + 0.36 * hash(i, 23)) * sujo; o.position.set(j ? 0 : x, y, j ? x : 0); o.scale.set(q * 1.2, q, q * 0.9); }} /> : null}
  </group>
    {sujo > 0.3 ? <Inst g={bola(10)} m={mCremeL()} n={6} sombra={false} f={(i, o) => { const fr = (t * (0.9 + 0.5 * hash(i, 31)) + hash(i, 32)) % 1; o.position.set((hash(i, 33) - 0.5) * 2.4, -fr * fr * 3.4, (hash(i, 34) - 0.5) * 2.4); o.scale.set(0.13, 0.13 + 0.25 * fr, 0.13).multiplyScalar(sujo * (1 - 0.5 * fr)); }} /> : null}
  </group>); };
/** jato de água (branco-vidro, nunca ciano) de `a` até `b`, com bolhas em volta de `b` */
export const Jato: React.FC<{ a: Vec3; b: Vec3; k: number; t: number }> = ({ a, b, k, t }) => k <= 0.02 ? null : (<group>
  <Pc g={G("mc-bico", () => { const g = new THREE.CylinderGeometry(0.34, 0.5, 2.2, 16); g.rotateZ(PI / 2); return g; })} m={mVidL(0.7)} k={aroV()} p={[a[0] - 1.0, a[1] + 0.1, a[2]]} r={[0, 0, -0.18]} sombra={false} ordem={12} />
  <Inst g={bola(10)} m={mBolha()} n={54} sombra={false} ordem={13} f={(i, o) => { const s = (hash(i, 41) + t * 2.4) % 1; if (s > k) { o.scale.setScalar(0); return; } const e = 0.1 + 0.5 * s; o.position.set(mix(a[0], b[0], s) + (hash(i, 42) - 0.5) * e, mix(a[1], b[1], s) - 0.9 * s * s + (hash(i, 43) - 0.5) * e, mix(a[2], b[2], s) + (hash(i, 44) - 0.5) * e); o.scale.setScalar(0.16 + 0.2 * hash(i, 45)); }} />
  <Inst g={bola(12)} m={mBolha()} n={30} sombra={false} ordem={13} f={(i, o) => { const fr = (t * (0.7 + 0.8 * hash(i, 51)) + hash(i, 52)) % 1, an = hash(i, 53) * 6.283, rr = 0.6 + 2.0 * hash(i, 54) * (0.4 + fr); o.position.set(b[0] + rr * Math.cos(an), b[1] - 1.2 + 3.6 * fr + 0.3 * Math.sin(t * 5 + i), b[2] + rr * Math.sin(an) * 0.8 + 0.6); o.scale.setScalar(k * (0.14 + 0.3 * hash(i, 55)) * Math.sin(PI * fr) ** 0.5); }} />
</group>);
/** pilha de copos (ícones 3D, sem número): `n` copos, o último entra com um salto */
export const PilhaCopos: React.FC<{ p: Vec3; n: number; pop?: number; s?: number }> = ({ p, n, pop = 1, s = 0.44 }) => (<group position={p}>
  <Prato r={2.6} />
  {Array.from({ length: Math.ceil(n) }, (_, i) => { const ult = i === Math.ceil(n) - 1, e = ult ? pop : 1; return <group key={i} position={[0, i * 1.5 * s * 2.2 + (ult ? (1 - Math.min(1, e)) * 3 : 0), 0]} scale={s * (ult ? 0.6 + 0.4 * Math.min(1.12, e) : 1)}><Copo brilho={false} /><mesh geometry={G("mc-mini", () => new THREE.CylinderGeometry(rCopo(7.4) - 0.15, RB - 0.15, 7.2, 30))} material={mCremeL()} position={[0, 3.85, 0]} /></group>; })}
</group>);
/** cartão que vira: MEXER na frente, COMER no verso (`vira` 0 → 1) */
export const Cartao: React.FC<{ p: Vec3; r?: Vec3; s?: number; vira: number }> = ({ p, r = [0, 0, 0], s = 1, vira }) => { const W = 6.4, H = 3, pronta = document.fonts.check(`700 64px "${FONTE_NANQUIM}"`) ? 1 : 0, M = (txt: string) => mat(`mc-cartao${txt}${pronta}`, () => new THREE.MeshStandardMaterial({ map: texPalavra(txt), roughness: 0.6 }));
  return (<group position={p} rotation={r} scale={s}><group rotation={[PI * vira, 0, 0]}>
    <Pc g={cx(W, H, 0.16)} m={mat("mc-cartaoB", () => new THREE.MeshStandardMaterial({ color: "#2B1D14", roughness: 0.6 }))} />
    <mesh geometry={G("mc-cartaoP", () => new THREE.PlaneGeometry(W, H))} material={M("MEXER")} position={[0, 0, 0.085]} />
    <mesh geometry={G("mc-cartaoP", () => new THREE.PlaneGeometry(W, H))} material={M("COMER")} position={[0, 0, -0.085]} rotation={[PI, 0, 0]} />
  </group></group>); };
/** pingos de sorvete caindo de `de` */
export const Pingos: React.FC<{ de: Vec3; t: number; n?: number; k?: number }> = ({ de, t, n = 5, k = 1 }) => k <= 0.02 ? null : (
  <Inst g={bola(10)} m={mCremeL()} n={n} sombra={false} f={(i, o) => { const fr = (t * (0.8 + 0.5 * hash(i, 61)) + hash(i, 62)) % 1; o.position.set(de[0] + (hash(i, 63) - 0.5) * 0.9, de[1] - fr * fr * 5.5, de[2] + (hash(i, 64) - 0.5) * 0.5); o.scale.set(0.15, 0.15 + 0.3 * fr, 0.15).multiplyScalar(k * (1.2 - 0.6 * fr)); }} />
);
/** fita de calda puxada para o centro / empurrada pela aba (bolhas de calda ao longo de um arco) */
export const FitaCalda: React.FC<{ c: Vec3; r0: number; r1: number; a0: number; voltas: number; n?: number; g?: number }> = ({ c, r0, r1, a0, voltas, n = 26, g = 0.3 }) => (
  <Inst g={bola(12)} m={mCalda()} n={n} sombra={false} ordem={4} f={(i, o) => { const s = i / (n - 1), rr = mix(r0, r1, s), th = a0 + voltas * 6.283 * s; o.position.set(c[0] + rr * Math.cos(th), c[1] + 0.05 * Math.sin(i), c[2] - rr * Math.sin(th)); o.rotation.set(0, th + PI / 2, 0); o.scale.set(g * (1.5 - 0.6 * s), g * 0.45, g * (0.9 - 0.4 * s)); }} />
);
