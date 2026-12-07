// Peças do Short "farpa": o bloco de pele da ponta do dedo em "corte de vidro" (camada de cima em tijolos 3D, derme com
// feixes, gordura em lóbulos — sempre o mesmo desenho), a FARPA (MARROM-MADEIRA, cor reservada 1), a bolinha de PUS e as
// setas de pressão (AMARELO-MANTEIGA, cor reservada 2), as CÉLULAS BRANCAS (BRANCO-PÉROLA azulado, cor reservada 3) e o
// CORAL (só sangue, inflamação e alerta). A pele nunca é rosa nem amarela: bege/ocre. Sem rosto, sem mão inteira, sem pinça.
// Unidade ≈ 1 "mm de desenho" (bloco 13 × 8 × 5). Tudo em Three.js via @remotion/three (nada de Blender).
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Inst, Pc, Seg, bola, casca, cascaI, mat, pinta, rng } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";
import { aro, vidro } from "../pulmoes/base";
import { Luz } from "../pontos/pecas";

export const MAD = "#7A3A22", MAD_L = "#B46C42", MAD_S = "#42190E"; // RESERVADA 1: só a farpa
export const MANT = "#F7DC72", MANT_L = "#FFF4C2", MANT_S = "#D9AE38"; // RESERVADA 2: só o pus e as setas de pressão do pus
export const PEROLA = "#F1F4FB", PEROLA_S = "#8FA8DC"; // RESERVADA 3: só as células brancas
export const CORAL = "#FF7A66", CORAL_L = "#FFB5A8", CORAL_S = "#D9523F"; // só sangue, inflamação e alerta
export const BEGE_SETA = "#F3E0B8";
export const WB = 6.5, HB = 8, ZT = -5, EP = 1.3, DER = 6.2;
const PI = Math.PI;

// ---------- a farpa-herói: sempre no mesmo eixo diagonal, dentro do plano de corte ----------
export const TH = (27 * PI) / 180, UX = Math.sin(TH), UY = Math.cos(TH), LF = 5.6, RF = 0.34;
/** onde o eixo cruza a superfície; a ponta de cima no frame 0 (já fora da pele) */
export const XE = 1.1, TIP0: [number, number] = [XE + 0.95 * Math.tan(TH), 0.95];
export const C0: Vec3 = [TIP0[0] - (LF / 2) * UX, TIP0[1] - (LF / 2) * UY, 0];
/** centro da bolinha de pus (fica no tecido; a farpa é que sobe por dentro dela) */
export const PB: Vec3 = [TIP0[0] - (0.95 + 3.6) * Math.tan(TH), -3.6, 0];
/** quanto a farpa está abaixo da pose do frame 0 quando está "funda" */
export const S0 = 3.1;
/** centro da farpa com o deslocamento `s` ao longo do eixo (0 = pose do frame 0; −S0 = funda) */
export const cF = (s: number): Vec3 => [C0[0] + s * UX, C0[1] + s * UY, 0.1];
/** ponto a `d` do centro do frame 0 ao longo do eixo e `lado` para a direita dele */
export const noEixo = (d: number, lado = 0, z = 0): Vec3 => [C0[0] + d * UX + lado * UY, C0[1] + d * UY - lado * UX, z];
/** y da ponta de cima para o deslocamento `s` */
export const yPonta = (s: number) => TIP0[1] + s * UY;

// ---------- o estado da pele e a deformação do bloco ----------
/** tenda = a pele levantada na saída da farpa; calombo = o inchaço largo; aperto = raio da bolinha que empurra o tecido */
export type Est = { tenda?: number; calombo?: number; aperto?: number; pb?: Vec3 };
export const XC = 0.4;
export const def = (e: Est, x: number, y: number, z: number): Vec3 => {
  let dy = (e.tenda ?? 0) * Math.exp(-((x - XE - 0.12) ** 2 + z * z) / 0.42) * Math.exp(y * 0.8);
  dy += (e.calombo ?? 0) * Math.exp(-((x - XC) ** 2 + z * z) / 6.5) * Math.exp(y * 0.28);
  dy += 0.04 * Math.sin(x * 7.4) * Math.exp(y * 5);
  let dx = 0; const R = e.aperto ?? 0;
  if (R > 0.01) { const B = e.pb ?? PB, ax = x - B[0], ay = y - B[1], r = Math.hypot(ax, ay, z) + 1e-3, k = 0.3 * R * Math.exp(-((Math.max(0, r - R) / 1.3) ** 2)) * Math.min(1, r / R); dx = (ax / r) * k; dy += (ay / r) * k; }
  return [x + dx, y + dy, z];
};
/** a junção ondulada entre a camada de cima e a derme */
export const yJ = (x: number) => -EP + 0.13 * Math.sin(x * 2.3 + 0.5) + 0.06 * Math.sin(x * 5.1 + 1);

// ---------- malha em grade atualizada a cada quadro ----------
const useGrade = (nu: number, nv: number, f: (a: number, b: number) => Vec3, uv?: (a: number, b: number) => [number, number]) => {
  const g = React.useMemo(() => { const x = new THREE.BufferGeometry(), idx: number[] = [], t = new Float32Array((nu + 1) * (nv + 1) * 2);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = j * (nu + 1) + i, w = uv ? uv(i / nu, j / nv) : [i / nu, j / nv]; t[q * 2] = w[0]; t[q * 2 + 1] = w[1]; if (j < nv && i < nu) idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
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
const U = 256, TW = 2 * WB * U, TA = HB * U;
/** o corte: gordura (lóbulos bege), derme (feixes ondulados ocre) e o fundo da camada de cima (os tijolos 3D ficam por cima) */
const texSec = () => pinta("fp-sec", TW, TA, (g, r) => {
  const yD = DER * U, ondaD = (X: number) => yD + 26 * Math.sin(X * 0.0105 + 1) + 14 * Math.sin(X * 0.025 + 2), ondaE = (X: number) => -yJ(X / U - WB) * U;
  g.fillStyle = "#D6B684"; g.fillRect(0, 0, TW, TA);
  for (let i = 0; i < 1200; i++) { const x = r() * TW, y = yD - 28 + r() * (TA - yD + 52), q = 38 + r() * 44, rg = g.createRadialGradient(x - q * 0.3, y - q * 0.35, 2, x, y, q); rg.addColorStop(0, "#F8EDD6"); rg.addColorStop(0.7, "#ECD8B2"); rg.addColorStop(1, "#D8BA8A"); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, q, q * (0.78 + r() * 0.3), r() * 3, 0, 6.283); g.fill(); g.strokeStyle = "rgba(132,90,46,0.5)"; g.lineWidth = 5; g.stroke(); }
  g.beginPath(); g.moveTo(0, 0); g.lineTo(TW, 0); for (let x = TW; x >= 0; x -= 16) g.lineTo(x, ondaD(x)); g.closePath(); const gd = g.createLinearGradient(0, EP * U, 0, yD); gd.addColorStop(0, "#ECC690"); gd.addColorStop(1, "#D5A468"); g.fillStyle = gd; g.fill();
  g.save(); g.clip(); g.lineCap = "round";
  for (let i = 0; i < 3300; i++) { const x0 = r() * TW, y0 = EP * U * 0.7 + r() * (yD - EP * U * 0.7 + 20), L = 100 + r() * 230, am = 10 + r() * 18, fq = 0.02 + r() * 0.025, fa = r() * 6.28, inc = (r() - 0.5) * 0.5; g.strokeStyle = i % 2 ? `rgba(255,238,204,${0.3 + r() * 0.3})` : `rgba(142,90,46,${0.15 + r() * 0.2})`; g.lineWidth = 4 + r() * 9; g.beginPath(); for (let k = 0; k <= L; k += 12) { const x = x0 + k, y = y0 + inc * k + am * Math.sin(k * fq + fa); if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 2300; i++) { g.fillStyle = "rgba(120,74,36,0.28)"; g.beginPath(); g.ellipse(r() * TW, EP * U + r() * (yD - EP * U), 4 + r() * 6, 2.4 + r() * 3.2, r() * 3, 0, 6.283); g.fill(); }
  g.restore();
  g.strokeStyle = "rgba(118,76,38,0.55)"; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= TW; x += 16) { if (x === 0) g.moveTo(x, ondaD(x)); else g.lineTo(x, ondaD(x)); } g.stroke();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(TW, 0); for (let x = TW; x >= 0; x -= 8) g.lineTo(x, ondaE(x)); g.closePath(); g.fillStyle = "#C59C62"; g.fill();
  g.strokeStyle = "rgba(112,70,32,0.7)"; g.lineWidth = 8; g.beginPath(); for (let x = 0; x <= TW; x += 8) { if (x === 0) g.moveTo(x, ondaE(x)); else g.lineTo(x, ondaE(x)); } g.stroke();
});
/** a pele vista de cima: as cristas da digital (4 por ladrilho, na fase das cristas do relevo) e poros */
const texPele = () => pinta("fp-pele", 512, 512, (g, r) => {
  for (let x = 0; x < 512; x++) { const k = 0.5 + 0.5 * Math.sin((x / 512) * 6.2832 * 4), v = Math.round(214 + 41 * k); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 512); }
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, q = 30 + r() * 80, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, `rgba(190,138,84,${0.06 + r() * 0.07})`); rg.addColorStop(1, "rgba(190,138,84,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  for (let i = 0; i < 260; i++) { g.fillStyle = "rgba(128,84,44,0.3)"; g.beginPath(); g.arc(Math.round(r() * 4) * 128 + 96 + (r() - 0.5) * 14, r() * 512, 1.2 + r() * 1.6, 0, 6.283); g.fill(); }
}, true);
/** a madeira: fibras ao comprido, escuras e claras */
const texMad = () => pinta("fp-mad", 256, 1024, (g, r) => {
  g.fillStyle = MAD; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 260; i++) { const x = r() * 256, y0 = r() * 1024, L = 120 + r() * 700, w = 1 + r() * 5; g.strokeStyle = i % 3 ? `rgba(58,22,10,${0.25 + r() * 0.4})` : `rgba(206,134,86,${0.25 + r() * 0.4})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + (r() - 0.5) * 16, y0 + L * 0.3, x + (r() - 0.5) * 16, y0 + L * 0.7, x + (r() - 0.5) * 10, y0 + L); g.stroke(); }
  for (let i = 0; i < 5; i++) { const x = r() * 256, y = r() * 1024; g.fillStyle = "rgba(48,18,8,0.55)"; g.beginPath(); g.ellipse(x, y, 5 + r() * 6, 16 + r() * 22, 0, 0, 6.283); g.fill(); }
});
const texFundoPus = () => pinta("fp-marT", 256, 256, (g) => { const rg = g.createRadialGradient(128, 110, 10, 128, 128, 180); rg.addColorStop(0, "#FFF3B4"); rg.addColorStop(0.5, "#F6D768"); rg.addColorStop(1, "#D8A630"); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); });
const texNev = () => pinta("fp-nev", 128, 128, (g) => { const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.45, "rgba(255,255,255,0.45)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); });

// ---------- materiais ----------
const mSec = (b: number) => { const m = mat("fp-secM", () => new THREE.MeshPhysicalMaterial({ map: texSec(), emissiveMap: texSec(), emissive: new THREE.Color("#FFE6BC"), roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.34, side: THREE.DoubleSide })); m.emissiveIntensity = 0.14 + 0.5 * b; return m; };
const mPele = (b = 0) => { const m = mat("fp-peleM", () => { const x = texPele(); return new THREE.MeshPhysicalMaterial({ color: "#EDD0A0", map: x, bumpMap: x, bumpScale: 0.7, emissive: new THREE.Color("#C99A5C"), roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.22, side: THREE.DoubleSide }); }); m.emissiveIntensity = 0.1 + 0.4 * b; return m; };
const mFarpa = (tom: number) => mat(`fp-farpaM${Math.round(tom * 10)}`, () => { const x = texMad(); return new THREE.MeshStandardMaterial({ color: new THREE.Color(tom, tom, tom), map: x, bumpMap: x, bumpScale: 0.8, roughness: 0.78, flatShading: true, emissive: new THREE.Color(MAD_S), emissiveIntensity: 0.4 * tom }); });
const mFarpaF = () => mat("fp-farpaF", () => new THREE.MeshBasicMaterial({ color: MAD_L, transparent: true, opacity: 0.3, depthWrite: false }));
const mPus = () => mat("fp-pusM", () => new THREE.MeshPhysicalMaterial({ color: "#FBDD6C", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.8, emissive: new THREE.Color("#E3B535"), emissiveIntensity: 0.55, depthWrite: false }));
export const mMant = () => mat("fp-mant", () => new THREE.MeshStandardMaterial({ color: "#F6D45C", roughness: 0.35, emissive: new THREE.Color("#C99A22"), emissiveIntensity: 0.55 }));
export const mBege = () => mat("fp-begeS", () => new THREE.MeshStandardMaterial({ color: BEGE_SETA, roughness: 0.4, emissive: new THREE.Color("#B48E56"), emissiveIntensity: 0.5 }));
const mCel = () => mat("fp-celM", () => new THREE.MeshPhysicalMaterial({ color: PEROLA, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18, emissive: new THREE.Color(PEROLA_S), emissiveIntensity: 0.26 }));
/** célula morta: do pérola ao cinza-bege, sem brilho */
const mCelM = (k: number) => { const m = mat("fp-celMorta", () => new THREE.MeshStandardMaterial({ roughness: 0.9 })); m.color.set(PEROLA).lerp(new THREE.Color("#CDBFA0"), c01(k)); m.emissive.set(PEROLA_S).lerp(new THREE.Color("#7A6C50"), c01(k)); m.emissiveIntensity = 0.26 - 0.1 * c01(k); m.roughness = 0.3 + 0.6 * c01(k); return m; };
const mCoral = (a = 0.55) => mat(`fp-coral${Math.round(a * 20)}`, () => new THREE.MeshPhysicalMaterial({ color: CORAL, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: Math.round(a * 20) / 20, emissive: new THREE.Color(CORAL_S), emissiveIntensity: 0.4, depthWrite: a > 0.9, side: THREE.DoubleSide }));
const mCoralS = () => mat("fp-coralS", () => new THREE.MeshStandardMaterial({ color: CORAL, roughness: 0.4, emissive: new THREE.Color(CORAL_S), emissiveIntensity: 0.6 }));
const mElast = (g: boolean) => mat(`fp-elast${g ? 1 : 0}`, () => new THREE.MeshStandardMaterial({ color: g ? "#D6AC70" : "#FBEED2", roughness: 0.35, emissive: new THREE.Color(g ? "#8A6030" : "#B8935A"), emissiveIntensity: 0.4 }));
const CORES_EPI = ["#FFF4D8", "#FCE8C2", "#F5DBAC", "#EECE9A", "#E7C28C", "#E6C492", "#EFD9B2", "#F7EAD0"];
const mEpi = (k: number, novo: number) => { const m = mat(`fp-epi${k}`, () => new THREE.MeshPhysicalMaterial({ color: CORES_EPI[k], roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, emissive: new THREE.Color("#B48A52") })); m.emissiveIntensity = 0.16 + (k < 2 ? 0.5 * novo : 0); if (k < 2) m.emissive.set("#B48A52").lerp(new THREE.Color("#FFE2A6"), novo); return m; };
const mVidL = () => mat("fp-vidL", () => new THREE.MeshStandardMaterial({ color: "#FFF6DE", roughness: 0.16, transparent: true, opacity: 0.6, depthWrite: false }));
const aroV = (a = 0.9) => aro(1.7, a, "#FFF4D6", THREE.DoubleSide);

// ---------- o bloco de pele ----------
export const Bloco: React.FC<{ e?: Est; brilho?: number; base?: boolean }> = ({ e = {}, brilho = 0, base = true }) => {
  const topo = useGrade(84, 26, (a, q) => def(e, mix(-WB, WB, a), 0, mix(ZT, 0, q)), (a, q) => [mix(-WB, WB, a) / 3.3963, (q * -ZT) / 3.3963]);
  const fr = useGrade(104, 60, (a, q) => def(e, mix(-WB, WB, a), -HB * q, 0), (a, q) => [a, 1 - q]);
  const S = mSec(brilho);
  return (<group>
    <mesh geometry={topo} material={mPele(brilho)} castShadow receiveShadow renderOrder={2} />
    <mesh geometry={fr} material={S} receiveShadow renderOrder={2} />
    {[-1, 1].map((s) => <mesh key={s} geometry={G("fp-lado", () => new THREE.PlaneGeometry(-ZT, HB))} material={mPele(brilho)} position={[s * WB, -HB / 2, ZT / 2]} rotation={[0, (s * PI) / 2, 0]} renderOrder={2} />)}
    {base ? <group position={[0, -HB - 0.3, ZT / 2]}><mesh geometry={G("fp-baseG", () => new THREE.BoxGeometry(2 * WB + 1.4, 0.5, -ZT + 1.4))} material={vidro("fp-base", "#F3DDB4", 0.2, 0.75, 2, THREE.DoubleSide)} renderOrder={6} /><mesh geometry={G("fp-baseG", () => new THREE.BoxGeometry(2 * WB + 1.4, 0.5, -ZT + 1.4))} material={aroV(0.8)} renderOrder={7} /></group> : null}
  </group>);
};

// ---------- a camada de cima: células em tijolos 3D que sobem como esteira ----------
export const NR = 7, PX = 0.27, NC = Math.floor((2 * WB) / PX);
const gA = (a: number) => (a - 0.3 * a * a) / 0.7;
/** y (material) de uma célula de "idade" a (0 = nasceu na base, 1 = topo) na coluna x */
export const yCel = (x: number, a: number) => yJ(x) * (1 - gA(c01(a)));
export const xCol = (c: number) => -WB + (c + 0.5) * PX;
const gTij = () => G("fp-tij", () => new RoundedBoxGeometry(1, 1, 1, 3, 0.2));
/** fase = quantas fileiras a esteira já subiu; novo = brilho das recém-nascidas; flocos = quanto descama; tampa(x, y) esconde a célula; domino = [x, k] onda subindo a coluna */
export const Epiderme: React.FC<{ e?: Est; fase?: number; novo?: number; flocos?: number; t?: number; tampa?: (x: number, y: number) => boolean; domino?: [number, number] | null }> = ({ e = {}, fase = 0, novo = 0, flocos = 0, t = 0, tampa, domino = null }) => {
  const cel = (c: number, k: number) => { const x = xCol(c), ph = fase + (c % 2 ? 0.5 : 0) + 0.22 * hash(c, 3), f = ph - Math.floor(ph), a = (k + f) / NR, hc = -yJ(x), h = (hc / NR) * ((1 - 0.6 * c01(a)) / 0.7);
    let y = a < 0 ? yJ(x) + a * hc * 0.5 : yCel(x, a) - h * 0.5; if (a >= 0 && y < yJ(x) + h * 0.2) y = yJ(x) + h * 0.2;
    if (domino && Math.abs(x - domino[0]) < PX * 0.5) y += 0.1 * Math.exp(-((a * NR - domino[1] * (NR + 1.5) + 0.8) ** 2) / 0.7);
    return { x, y, a, h, esc: tampa?.(x, y) ? 0 : a < 0 ? c01(1 + a * NR) : 1 }; };
  const borda = useGrade(104, 1, (a, q) => { const p = def(e, mix(-WB, WB, a), -0.06 * q, 0); return [p[0], p[1], 0.155]; });
  return (<group>
    {Array.from({ length: NR + 1 }, (_, j) => <Inst key={j} g={gTij()} m={mEpi(j, novo)} n={NC} sombra={false} ordem={3} f={(c, o) => { const q = cel(c, j - 1), w = def(e, q.x, q.y, 0); o.position.set(w[0], w[1], 0.04); o.scale.set(PX * 0.93 * q.esc * (1 + 0.04 * q.a), Math.max(0.001, q.h * 0.9 * q.esc), 0.2); }} />)}
    <Inst g={bola(10)} m={mat("fp-nuc", () => new THREE.MeshStandardMaterial({ color: "#B98B55", roughness: 0.6 }))} n={NC * (NR + 1)} sombra={false} ordem={4} f={(i, o) => { const q = cel(i % NC, Math.floor(i / NC) - 1), w = def(e, q.x, q.y, 0), s = q.esc * 0.05 * Math.max(0, 1 - q.a) ** 0.8; o.position.set(w[0], w[1], 0.142); o.scale.set(s * 1.3, s, s * 0.5); }} />
    <mesh geometry={borda} material={mat("fp-borda", () => new THREE.MeshBasicMaterial({ color: "#FFF8E2", transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }))} renderOrder={5} />
    {flocos > 0.01 ? <Inst g={gTij()} m={mat("fp-floco", () => new THREE.MeshStandardMaterial({ color: "#F7EAD0", roughness: 0.5, emissive: new THREE.Color("#B48A52"), emissiveIntensity: 0.3 }))} n={54} sombra={false} ordem={6} f={(i, o) => {
      const ps = (t * (0.5 + 0.4 * hash(i, 31)) + hash(i, 32)) % 1, x = xCol(Math.floor(hash(i, 33) * NC)), w = def(e, x, 0, 0), d = hash(i, 34) > 0.5 ? 1 : -1, s = flocos * Math.sin(PI * Math.min(1, ps * 1.15)) ** 0.5;
      o.position.set(w[0] + d * 0.7 * ps + 0.1 * Math.sin(t * 5 + i), w[1] + 0.02 + 0.9 * ps - 2.3 * ps * ps, 0.16 + 0.7 * ps); o.rotation.set(ps * 5 + i, ps * 3, d * ps * 4); o.scale.set(PX * 0.9 * s, 0.035 * s, 0.17 * s); }} /> : null}
  </group>);
};

// ---------- a farpa ----------
const gFarpa = (seed: number) => G(`fp-farpaG${seed}`, () => { const NN = 60, M = 9, pos: number[] = [], uv: number[] = [], idx: number[] = [], r = rng(seed * 977 + 3), q = Array.from({ length: M }, () => 0.72 + 0.56 * r()), ph = r() * 6.28;
  for (let i = 0; i <= NN; i++) { const t = i / NN, y = (t - 0.5) * LF, rr = RF * Math.min(1, (t / 0.08) ** 0.55, ((1 - t) / 0.3) ** 0.7) * (1 + 0.1 * Math.sin(t * 23 + ph) + 0.06 * Math.sin(t * 51)), bx = 0.09 * Math.sin(t * 3.6 + 0.4 + ph);
    for (let j = 0; j <= M; j++) { const a = (j / M) * 6.2832, k = q[j % M] * (1 + 0.1 * Math.sin(t * 14 + j * 2.1)); pos.push(bx + Math.cos(a) * rr * k, y, Math.sin(a) * rr * k * 0.62); uv.push(j / M, t); if (i < NN && j < M) { const p = i * (M + 1) + j, s = p + M + 1; idx.push(p, s, p + 1, p + 1, s, s + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; });
const gLasca = () => G("fp-lasca", () => { const g = new THREE.ConeGeometry(0.07, 1, 5); g.translate(0, 0.5, 0); return g; });
/** `c` = centro; `s` = escala (1 = farpa-herói, 5,6 de comprimento); `tom` < 1 escurece; `fant` = só a silhueta translúcida */
export const Farpa: React.FC<{ c: Vec3; ang?: number; s?: number; tom?: number; fant?: boolean; seed?: number; rz?: number }> = ({ c, ang = TH, s = 1, tom = 1, fant = false, seed = 1, rz = 0 }) => { const m = fant ? mFarpaF() : mFarpa(tom);
  return (<group position={c} rotation={[0, rz, -ang]} scale={s}>
    <mesh geometry={gFarpa(seed)} material={m} castShadow={!fant} renderOrder={fant ? 9 : 3} />
    {fant ? null : <>
      <mesh geometry={gLasca()} material={m} position={[0.2, 0.5, 0.1]} rotation={[0, 0, -0.22]} scale={[1, 1.1, 1]} castShadow />
      <mesh geometry={gLasca()} material={m} position={[-0.22, -1.3, 0.08]} rotation={[0, 0, 0.2]} scale={[0.9, 0.8, 0.9]} castShadow />
      <mesh geometry={gLasca()} material={m} position={[-0.12, -2.62, 0.05]} rotation={[0, 0, 2.8]} scale={[1, 0.45, 1]} />
      <mesh geometry={gLasca()} material={m} position={[0.15, -2.58, 0.02]} rotation={[0, 0, -2.9]} scale={[0.9, 0.36, 0.9]} />
    </>}
  </group>); };
/** a borda de pele levantada em volta da saída da farpa (abre com `k`) */
export const Labios: React.FC<{ e: Est; k: number }> = ({ e, k }) => { if (k <= 0.02) return null; const w = def(e, XE + 0.2, 0, 0);
  return <mesh geometry={G("fp-labio", () => new THREE.TorusGeometry(0.33, 0.07, 10, 30))} material={mat("fp-labioM", () => new THREE.MeshPhysicalMaterial({ color: "#E6C690", roughness: 0.45, clearcoat: 0.5, emissive: new THREE.Color("#B48A52"), emissiveIntensity: 0.3 }))} position={[w[0], w[1] - 0.1, 0.05]} rotation={[PI / 2, 0, -0.18]} scale={[0.9 + 0.12 * k, 0.72, 0.5 + 0.5 * k]} castShadow renderOrder={4} />; };

// ---------- a bolinha de pus ----------
const gCel = () => G("fp-celG", () => { const g = new THREE.SphereGeometry(1, 30, 22), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.07 * Math.sin(v.x * 5 + 1) * Math.sin(v.y * 5 + 2) * Math.sin(v.z * 5) + 0.04 * Math.sin(v.x * 11) * Math.sin(v.y * 9 + 1) * Math.cos(v.z * 10); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return g; });
const gCelM = () => G("fp-celMG", () => { const g = new THREE.SphereGeometry(1, 26, 18), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.84 + 0.2 * Math.sin(v.x * 6 + 1) * Math.sin(v.y * 7 + 2) * Math.sin(v.z * 6 + 3) + 0.09 * Math.sin(v.x * 13) * Math.cos(v.y * 12); p.setXYZ(i, v.x * k, v.y * k * 0.86, v.z * k); } g.computeVertexNormals(); return g; });
/** `r` = raio; `mortas` 0 → 1 = as células de dentro passam do pérola ao cinza-bege; `coral` = borda de alerta (só L15) */
export const Pus: React.FC<{ c?: Vec3; r: number; t: number; mortas?: number; coral?: number; n?: number }> = ({ c = PB, r, t, mortas = 1, coral = 0, n = 18 }) => { const sq = 1 + 0.025 * Math.sin(t * 5.2);
  return (<group position={c}>
    <Inst g={mortas > 0.5 ? gCelM() : gCel()} m={mCelM(mortas)} n={n} sombra={false} ordem={4} f={(i, o) => { const a = hash(i, 71) * 6.283, b = Math.acos(2 * hash(i, 72) - 1), q = 0.74 * r * hash(i, 73) ** 0.5; o.position.set(q * Math.sin(b) * Math.cos(a) + 0.04 * Math.sin(t * 1.3 + i), q * Math.cos(b) + 0.04 * Math.cos(t * 1.1 + i * 2), Math.abs(q * Math.sin(b) * Math.sin(a)) * 0.8 + 0.06); o.rotation.set(i, t * 0.3 + i, 0); o.scale.setScalar(r * (0.12 + 0.07 * hash(i, 74))); }} />
    <mesh geometry={bola(48)} material={mPus()} scale={[r * sq, r / sq, r * 0.92]} renderOrder={6} />
    <mesh geometry={bola(48)} material={vidro("fp-pusA", MANT_L, 0.02, 0.9, 2.1)} scale={[r * sq * 1.012, (r / sq) * 1.012, r * 0.93]} renderOrder={7} />
    <Luz p={[-0.34 * r, 0.4 * r, 0.95 * r]} s={0.55 * r} a={0.8} c="#FFFDF0" soma ordem={8} />
    {coral > 0.01 ? <><mesh geometry={G("fp-anelC", () => new THREE.TorusGeometry(1, 0.045, 10, 64))} material={mCoralS()} scale={r * 1.07} position={[0, 0, 0.1]} renderOrder={8} /><Luz p={[0, 0, -0.2]} s={r * 4.6} a={0.5 * coral} c={CORAL} ordem={1} /></> : null}
  </group>); };

// ---------- as células brancas ----------
export const Celulas: React.FC<{ n: number; f: (i: number, o: THREE.Object3D) => void; ordem?: number }> = ({ n, f, ordem = 5 }) => (<>
  <Inst g={gCel()} m={mCel()} n={n} sombra={false} ordem={ordem} f={f} />
  <Inst g={bola(16)} m={vidro("fp-celA", "#C6D8FF", 0, 0.8, 2.3)} n={n} sombra={false} ordem={ordem + 1} f={(i, o) => { f(i, o); o.scale.multiplyScalar(1.08); }} />
</>);
export const CelulasMortas: React.FC<{ n: number; f: (i: number, o: THREE.Object3D) => void; k?: number }> = ({ n, f, k = 1 }) => <Inst g={gCelM()} m={mCelM(k)} n={n} sombra={false} ordem={5} f={f} />;
/** o braço (pseudópode) que a célula estica de `a` até `b` */
export const Braco: React.FC<{ a: Vec3; b: Vec3; k: number; r?: number }> = ({ a, b, k, r = 0.1 }) => { if (k <= 0.02) return null; const e: Vec3 = [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  return <><Seg a={a} b={e} r={r} r2={r * 0.55} m={mCel()} junta={false} /><Pc g={gCel()} m={mCel()} p={e} s={r * 0.85} /></>; };
/** gotinhas translúcidas que a célula solta sobre a madeira: de `a` até `b`, cada uma com o seu avanço k(i) */
export const Gotas: React.FC<{ a: Vec3; b: Vec3; k: (i: number) => number; n?: number }> = ({ a, b, k, n = 3 }) => (
  <Inst g={bola(12)} m={mat("fp-gota", () => new THREE.MeshPhysicalMaterial({ color: "#EAF1FF", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75, emissive: new THREE.Color(PEROLA_S), emissiveIntensity: 0.3, depthWrite: false }))} n={n} sombra={false} ordem={8} f={(i, o) => { const q = k(i); if (q <= 0 || q >= 1.6) { o.scale.setScalar(0); return; } const u = c01(q), d = (i - 1) * 0.16, cai = q > 1 ? q - 1 : 0;
    o.position.set(mix(a[0], b[0] + d * UX, u), mix(a[1], b[1] + d * UY, u) + 0.12 * Math.sin(PI * u), mix(a[2], b[2], u)); const s = 0.07 * (1 - 0.9 * c01(cai / 0.6)); o.scale.set(s * (1 + 2 * cai), s * (1 - 0.6 * c01(cai * 3)), s); }} />
);

// ---------- o vaso sanguíneo (coral) e os capilares ----------
const curvaVaso = () => (curvaVaso as unknown as { c?: THREE.CatmullRomCurve3 }).c ??= new THREE.CatmullRomCurve3([[-WB - 2.5, -3.75], [-6.4, -3.6], [-5.2, -3.36], [-4.2, -3.24], [-3.4, -3.22]].map(([x, y]) => new THREE.Vector3(x, y, 0.05)));
export const RV = 0.52;
export const vasoEm = (w: number): Vec3 => { const p = curvaVaso().getPoint(c01(w)); return [p.x, p.y, p.z]; };
/** a abertura na parede de cima, perto do fim do vaso */
export const VO: Vec3 = [-3.75, -3.23 + RV, 0.05];
export const Vaso: React.FC<{ t: number; abre?: number }> = ({ t, abre = 1 }) => { const fim = vasoEm(1);
  return (<group>
    <Inst g={bola(12)} m={mat("fp-hem", () => new THREE.MeshStandardMaterial({ color: "#E0604C", roughness: 0.5, emissive: new THREE.Color(CORAL_S), emissiveIntensity: 0.35 }))} n={34} sombra={false} ordem={3} f={(i, o) => { const w = (hash(i, 81) + t * (0.2 + 0.1 * hash(i, 82))) % 1, p = vasoEm(w), a = hash(i, 83) * 6.283, q = 0.34 * hash(i, 84) ** 0.5; o.position.set(p[0], p[1] + Math.sin(a) * q, p[2] + Math.cos(a) * q); o.rotation.set(i, t + i, 0.4 * i); o.scale.set(0.11, 0.045, 0.11); }} />
    <mesh geometry={G("fp-vasoG", () => new THREE.TubeGeometry(curvaVaso(), 64, RV, 24, false))} material={mCoral(0.5)} renderOrder={6} />
    <mesh geometry={G("fp-vasoG", () => new THREE.TubeGeometry(curvaVaso(), 64, RV, 24, false))} material={vidro("fp-vasoA", CORAL_L, 0.02, 0.85, 2)} renderOrder={7} />
    <mesh geometry={bola(24)} material={mCoral(0.5)} position={fim} scale={RV} renderOrder={6} />
    <mesh geometry={G("fp-bocaV", () => new THREE.TorusGeometry(0.3, 0.06, 10, 32))} material={mCoralS()} position={VO} rotation={[PI / 2, 0, 0]} scale={[0.4 + 0.75 * abre, 0.4 + 0.75 * abre, 1]} renderOrder={8} />
  </group>); };
/** capilares coral que se abrem em volta da farpa funda (crescem com `k`) */
export const Capilares: React.FC<{ k: number; t: number }> = ({ k, t }) => { const cd = cF(-S0), NS = 9;
  const pt = (b: number, q: number): Vec3 => { const lado = b % 2 ? 1 : -1, a0 = -2.5 + 0.55 * b, d = a0 + q * (1.6 + 0.3 * hash(b, 91)), l = lado * (0.42 + 0.3 * Math.sin(q * 3 + b) ** 2 + 0.25 * q); return [cd[0] + d * UX + l * UY + 0.03 * Math.sin(t * 3 + b), cd[1] + d * UY - l * UX, 0.16 + 0.05 * (b % 3)]; };
  return (<group>{Array.from({ length: 8 }, (_, b) => Array.from({ length: NS }, (_, j) => { const q0 = j / NS, q1 = Math.min((j + 1) / NS, k); if (q1 <= q0) return null; const r = 0.06 * (1 - 0.55 * q0); return <Seg key={`${b}-${j}`} a={pt(b, q0)} b={pt(b, q1)} r={r} r2={r * 0.9} m={mCoralS()} sombra={false} />; }))}</group>); };
/** onda de alarme (anel coral) */
export const Onda: React.FC<{ c: Vec3; r: number; a: number }> = ({ c, r, a }) => a <= 0.01 ? null : (
  <mesh geometry={G("fp-onda", () => new THREE.RingGeometry(0.94, 1, 72))} position={[c[0], c[1], 0.5]} scale={r} renderOrder={9}><meshBasicMaterial color={CORAL} transparent opacity={Math.min(1, a)} depthWrite={false} depthTest={false} /></mesh>
);

// ---------- setas, trilha, fibras ----------
/** seta 3D no plano do corte: sai de `a`, aponta em `ang` (0 = para cima, + = anti-horário), comprimento `l` */
export const Seta: React.FC<{ a: Vec3; ang: number; l: number; cor?: "mant" | "bege"; w?: number }> = ({ a, ang, l, cor = "mant", w = 1 }) => { if (l <= 0.05) return null; const m = cor === "mant" ? mMant() : mBege(), hc = Math.min(l * 0.6, 0.5 * w), k = casca(0.03);
  return (<group position={a} rotation={[0, 0, ang]}>
    <Pc g={G("fp-setaH", () => { const g = new THREE.CylinderGeometry(0.1, 0.1, 1, 14); g.translate(0, 0.5, 0); return g; })} m={m} k={k} s={[w, Math.max(0.01, l - hc), w]} sombra={false} ordem={10} />
    <Pc g={G("fp-setaC", () => { const g = new THREE.ConeGeometry(0.26, 1, 22); g.translate(0, 0.5, 0); return g; })} m={m} k={k} p={[0, l - hc, 0]} s={[w, hc, w]} sombra={false} ordem={10} />
  </group>); };
/** trilha tracejada de `a` até `b` (creme), desenhada até `k` */
export const Trilha: React.FC<{ a: Vec3; b: Vec3; k: number; n?: number }> = ({ a, b, k, n = 11 }) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), dl = (Math.hypot(b[0] - a[0], b[1] - a[1]) / n) * 0.56;
  return <Inst g={G("fp-traco", () => new RoundedBoxGeometry(1, 1, 1, 2, 0.3))} m={mat("fp-tracoM", () => new THREE.MeshBasicMaterial({ color: "#FFF6DC" }))} k={cascaI(0.03)} n={n} sombra={false} ordem={10} f={(i, o) => { const q = (i + 0.5) / n, s = c01(k * n - i); o.position.set(mix(a[0], b[0], q), mix(a[1], b[1], q), 0.36); o.rotation.set(0, 0, an); o.scale.set(dl * s, 0.085 * s, 0.06); }} />; };
/** fibras elásticas da derme em arco em volta da bolinha: esticam com o raio; `grossa` = as camadas grossas que seguram a pressão */
export const Elasticas: React.FC<{ r: number; k?: number; grossa?: boolean; lados?: number[] }> = ({ r, k = 1, grossa = false, lados = [PI, 0, -PI / 2] }) => (
  <group position={[PB[0], PB[1], 0.12]}>{lados.map((c, i) => [0, 1, 2, 3].map((j) => { const R = r + 0.16 + (grossa ? 0.26 : 0.17) * j * (1 - 0.35 * k * (grossa ? 0 : 1)); return <mesh key={`${i}-${j}`} geometry={G(`fp-arco${grossa ? 1 : 0}`, () => new THREE.TorusGeometry(1, grossa ? 0.06 : 0.028, 8, 44, 1.5))} material={mElast(grossa)} rotation={[0, 0, c - 0.75]} scale={[R, R, grossa ? 1.6 : 1]} renderOrder={5} />; }))}</group>
);
/** lóbulos de gordura em relevo, embaixo da bolinha (a camada grossa de baixo) */
export const Gordura: React.FC<{ r: number }> = ({ r }) => (
  <Inst g={bola(20)} m={mat("fp-gord", () => new THREE.MeshPhysicalMaterial({ color: "#F2E2C2", roughness: 0.35, clearcoat: 0.7, emissive: new THREE.Color("#B8935A"), emissiveIntensity: 0.25 }))} n={15} ordem={4} f={(i, o) => { const a = -PI / 2 + (hash(i, 95) - 0.5) * 2.1, d = r + 0.95 + 0.75 * hash(i, 96); o.position.set(PB[0] + Math.cos(a) * d * 1.25, PB[1] + Math.sin(a) * d, 0.05); const s = 0.3 + 0.16 * hash(i, 97); o.scale.set(s, s * 0.85, s * 0.6); }} />
);
/** gotas de líquido manteiga escorrendo de vários pontos e se juntando na bolinha (k 0 → 1) */
export const Jorros: React.FC<{ k: number; t: number; c?: Vec3; n?: number }> = ({ k, t, c = PB, n = 16 }) => (
  <Inst g={bola(14)} m={mMant()} n={n} sombra={false} ordem={8} f={(i, o) => { const q = c01(k * 1.5 - 0.5 * hash(i, 101)), a = hash(i, 102) * 6.283, d0 = 1.9 + 1.1 * hash(i, 103), d = d0 * (1 - q) ** 1.3; if (q <= 0 || q >= 1) { o.scale.setScalar(0); return; }
    o.position.set(c[0] + Math.cos(a) * d + 0.04 * Math.sin(t * 6 + i), c[1] + Math.sin(a) * d * 0.9, 0.3 + 0.2 * hash(i, 104)); o.rotation.set(0, 0, a + PI / 2); const s = 0.09 + 0.07 * hash(i, 105); o.scale.set(s, s * (1 + 1.6 * q * (1 - q) * 4 * 0.5), s); }} />
);
/** a célula da base que se divide em duas (k 0 → 1) */
export const Divisao: React.FC<{ p: Vec3; k: number; s?: number }> = ({ p, k, s = 1 }) => { const m = mat("fp-divM", () => new THREE.MeshPhysicalMaterial({ color: "#FFF6DC", roughness: 0.3, clearcoat: 0.8, emissive: new THREE.Color("#FFE2A6"), emissiveIntensity: 0.55 })), d = 0.17 * s * k, e = 1 - 0.22 * k;
  return (<group position={p}>
    {[-1, 1].map((l) => <group key={l} position={[l * d, 0.02 * k, 0]}><Pc g={gTij()} m={m} k={casca(0.012)} s={[0.3 * s * e, 0.3 * s * (1 + 0.1 * (1 - k)), 0.24 * s]} sombra={false} ordem={8} /><Pc g={bola(12)} m={mat("fp-nuc", () => new THREE.MeshStandardMaterial({ color: "#B98B55", roughness: 0.6 }))} p={[0, 0, 0.12 * s]} s={[0.07 * s, 0.07 * s, 0.03 * s]} sombra={false} ordem={9} /></group>)}
    <Luz p={[0, 0, 0.25]} s={1.5 * s} a={0.35 * Math.sin(PI * c01(k)) + 0.15} c="#FFF0C8" soma ordem={7} />
  </group>); };
/** sujeira: pontos escuros (cinza-carvão) que entram junto com a farpa funda */
export const Sujeira: React.FC<{ c: Vec3; k: number; t: number; n?: number }> = ({ c, k, t, n = 26 }) => (
  <Inst g={G("fp-suj", () => new THREE.IcosahedronGeometry(1, 0))} m={mat("fp-sujM", () => new THREE.MeshStandardMaterial({ color: "#34322E", roughness: 0.9, flatShading: true }))} n={n} ordem={6} f={(i, o) => { const d1 = (hash(i, 111) - 0.5) * LF * 0.9, d0 = d1 + 3.5 + 2 * hash(i, 112), q = c01(k * 1.6 - 0.6 * hash(i, 113)), d = mix(d0, d1, 1 - (1 - q) ** 2), l = (hash(i, 114) > 0.5 ? 1 : -1) * (0.26 + 0.3 * hash(i, 115));
    o.position.set(c[0] + d * UX + l * UY, c[1] + d * UY - l * UX + 0.02 * Math.sin(t * 4 + i), 0.22 + 0.1 * hash(i, 116)); o.rotation.set(i, i * 2, t + i); o.scale.setScalar(q <= 0 ? 0 : 0.035 + 0.05 * hash(i, 117)); }} />
);

// ---------- a ponta do dedo inteira (plano largo): palma para cima, cortada ao meio ----------
export const RD = 4.8, XR = 1.2, AT = 5, XF = 1.6, ESC_D = 0.5;
const perfil = (s: number): [number, number] => { if (s < 0.55) return [mix(-19, XR, s / 0.55), RD]; const a = ((s - 0.55) / 0.45) * (PI / 2); return [XR + AT * Math.sin(a), RD * Math.cos(a)]; };
const texDedo = () => pinta("fp-dedoT", 1600, 640, (g, r) => { const Q = 64, px = (x: number) => (x + 19) * Q, caminho = () => { g.beginPath(); g.moveTo(-40, 1); g.lineTo(px(XR), 1); g.ellipse(px(XR), RD * Q, AT * Q, RD * Q - 1, 0, -PI / 2, PI / 2); g.lineTo(-40, 2 * RD * Q - 1); g.closePath(); };
  g.clearRect(0, 0, 1600, 640); caminho(); g.fillStyle = "#EAD3AA"; g.fill(); g.save(); g.clip();
  for (let i = 0; i < 520; i++) { const x = r() * 1600, y = r() * 640, q = 12 + r() * 14, rg = g.createRadialGradient(x - q * 0.3, y - q * 0.3, 1, x, y, q); rg.addColorStop(0, "#F8EDD6"); rg.addColorStop(1, "#DDC092"); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, q, q * 0.85, r() * 3, 0, 6.283); g.fill(); g.strokeStyle = "rgba(132,90,46,0.4)"; g.lineWidth = 1.6; g.stroke(); }
  g.lineJoin = "round"; caminho(); g.strokeStyle = "#D9AC70"; g.lineWidth = 2 * 1.25 * Q; g.stroke();
  for (let i = 0; i < 500; i++) { const a = r() * 1600, b = r() * 640; g.strokeStyle = i % 2 ? "rgba(255,238,204,0.35)" : "rgba(142,90,46,0.22)"; g.lineWidth = 1.5 + r() * 2.5; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 20, b + (r() - 0.5) * 14, a + 34 + r() * 30, b + (r() - 0.5) * 10); g.stroke(); }
  // a gordura do meio de novo por cima dos feixes (o que sobra fora da faixa da derme)
  g.save(); g.beginPath(); g.moveTo(-40, 1.3 * Q); g.lineTo(px(XR), 1.3 * Q); g.ellipse(px(XR), RD * Q, (AT - 1.3) * Q, (RD - 1.3) * Q, 0, -PI / 2, PI / 2); g.lineTo(-40, (2 * RD - 1.3) * Q); g.closePath(); g.clip();
  g.fillStyle = "#EAD3AA"; g.fillRect(0, 0, 1600, 640); for (let i = 0; i < 520; i++) { const x = r() * 1600, y = r() * 640, q = 12 + r() * 14, rg = g.createRadialGradient(x - q * 0.3, y - q * 0.3, 1, x, y, q); rg.addColorStop(0, "#F8EDD6"); rg.addColorStop(1, "#DDC092"); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, q, q * 0.85, r() * 3, 0, 6.283); g.fill(); g.strokeStyle = "rgba(132,90,46,0.4)"; g.lineWidth = 1.6; g.stroke(); }
  // o osso (claro), mais perto das costas do dedo
  g.beginPath(); g.roundRect(-80, 4.5 * Q, px(2.4) + 80, 2.5 * Q, 70); g.fillStyle = "#FBF5E6"; g.fill(); g.strokeStyle = "rgba(150,110,64,0.7)"; g.lineWidth = 5; g.stroke();
  for (let i = 0; i < 160; i++) { g.fillStyle = "rgba(190,150,100,0.3)"; g.beginPath(); g.arc(r() * px(2.2), 4.7 * Q + r() * 2.1 * Q, 2 + r() * 3, 0, 6.283); g.fill(); }
  g.restore();
  caminho(); g.strokeStyle = "#F8E9C8"; g.lineWidth = 2 * 0.42 * Q; g.stroke(); caminho(); g.strokeStyle = "rgba(118,76,38,0.5)"; g.lineWidth = 2 * 0.44 * Q + 4; g.globalCompositeOperation = "destination-over"; g.stroke(); g.globalCompositeOperation = "source-over";
  g.restore();
});
/** `cal` = calombo na polpa; `s` = deslocamento da farpa (null = dedo limpo); `pus` = raio da bolinha (na escala do herói); `coral` = halo de inflamação */
export const PontaDedo: React.FC<{ t: number; cal?: number; s?: number | null; pus?: number; coral?: number; brilho?: number; setas?: number; tom?: number }> = ({ t, cal = 0, s = null, pus = 0, coral = 0, brilho = 0, setas = 0, tom = 1 }) => {
  const bump = (x: number) => cal * Math.exp(-(((x - XF) / 1.5) ** 2));
  const tampa = useGrade(72, 22, (a, q) => { const [x, r] = perfil(a), v = 1 - 2 * q; return [x, -RD + v * r + (v > 0 ? bump(x) * v ** 3 : 0), 0]; }, (a, q) => { const [x, r] = perfil(a), v = 1 - 2 * q; return [(x + 19) / 25, 1 - (RD - v * r) / 10]; });
  const casco = useGrade(72, 20, (a, q) => { const [x, r] = perfil(a), f = q * PI, cz = Math.cos(f); return [x, -RD + r * cz + (cz > 0 ? bump(x) * cz ** 3 : 0), -r * Math.sin(f) * 1.12]; }, (a, q) => [(perfil(a)[0] + 19) / 3.3963, (q * 15) / 3.3963]);
  const m = mat("fp-dedoM", () => new THREE.MeshPhysicalMaterial({ map: texDedo(), emissiveMap: texDedo(), emissive: new THREE.Color("#FFE6BC"), roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.16, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 })); m.emissiveIntensity = 0.16 + 0.5 * brilho;
  const k = ESC_D, base: Vec3 = [XF - XE * k, bump(XF), 0.03], P = (v: Vec3): Vec3 => [base[0] + v[0] * k, base[1] + v[1] * k, base[2] + v[2] * k];
  return (<group>
    <mesh geometry={casco} material={mPele(brilho)} castShadow receiveShadow renderOrder={2} />
    <mesh geometry={tampa} material={m} receiveShadow renderOrder={2} />
    {coral > 0.01 ? <Luz p={[XF, -1.2, 0.3]} s={9 + 1.2 * Math.sin(t * 3.2)} a={0.62 * coral} c={CORAL} ordem={4} /> : null}
    {pus > 0.02 ? <group scale={k} position={base}><Pus c={PB} r={pus} t={t} n={8} coral={coral} /></group> : null}
    {s !== null ? <Farpa c={P(cF(s))} s={k} tom={tom} /> : null}
    {setas > 0.02 ? [-0.5, 0.15, 0.8].map((l, i) => <group key={i} scale={k} position={base}><Seta a={noEixo(-LF / 2 + s! * 1 - 0.9 - 0.5 * i, l, 0.5)} ang={-TH} l={1.3 * setas} w={1.5} /></group>) : null}
  </group>);
};

// ---------- dentro da bolinha: o mar de células no líquido manteiga ----------
export const NMAR = 54;
export const posMar = (i: number, t: number): Vec3 => [(hash(i, 121) - 0.5) * 17 + 0.5 * Math.sin(t * 0.5 + i), (hash(i, 122) - 0.5) * 24 + 0.6 * Math.sin(t * 0.63 + i * 2.1), -hash(i, 123) * 26 + 3];
/** `morte(i)` 0 → 1: a célula i escurece e murcha */
export const MarPus: React.FC<{ t: number; morte: (i: number) => number; fiapos?: number }> = ({ t, morte, fiapos = 0 }) => (<group>
  <mesh geometry={G("fp-marG", () => new THREE.SphereGeometry(70, 32, 20))} material={mat("fp-marM", () => new THREE.MeshBasicMaterial({ map: texFundoPus(), side: THREE.BackSide, depthWrite: false }))} renderOrder={-8} />
  <Inst g={G("fp-nevG", () => new THREE.PlaneGeometry(2, 2))} m={mat("fp-nevM", () => new THREE.MeshBasicMaterial({ color: "#FFF6CC", map: texNev(), transparent: true, opacity: 0.22, depthWrite: false }))} n={18} sombra={false} ordem={-5} f={(i, o) => { o.position.set((hash(i, 131) - 0.5) * 40 + 2 * Math.sin(t * 0.4 + i), (hash(i, 132) - 0.5) * 50 + ((t * (0.8 + hash(i, 135))) % 6), -8 - hash(i, 133) * 30); o.scale.set(7 + 9 * hash(i, 134), 9 + 12 * hash(i, 136), 1); }} />
  <Inst g={gCel()} m={mCel()} n={NMAR} ordem={3} f={(i, o) => { const p = posMar(i, t), k = morte(i), s = (0.9 + 0.7 * hash(i, 124)) * (1 - c01(k * 1.6)); o.position.set(p[0], p[1], p[2]); o.rotation.set(t * 0.2 + i, i * 2, t * 0.15); o.scale.setScalar(s); }} />
  <Inst g={bola(16)} m={vidro("fp-celA", "#C6D8FF", 0, 0.8, 2.3)} n={NMAR} sombra={false} ordem={4} f={(i, o) => { const p = posMar(i, t), k = morte(i), s = (0.9 + 0.7 * hash(i, 124)) * (1 - c01(k * 1.6)) * 1.08; o.position.set(p[0], p[1], p[2]); o.scale.setScalar(s); }} />
  <Inst g={gCelM()} m={mat("fp-celMar", () => new THREE.MeshStandardMaterial({ color: "#B3A387", roughness: 0.92, emissive: new THREE.Color("#5E5340"), emissiveIntensity: 0.16 }))} n={NMAR} ordem={3} f={(i, o) => { const p = posMar(i, t), k = morte(i), s = (0.9 + 0.7 * hash(i, 124)) * c01(k * 1.6 - 0.4) * (1 - 0.28 * c01(k)); o.position.set(p[0], p[1] - 0.5 * c01(k - 1) , p[2]); o.rotation.set(t * 0.1 + i, i * 2, t * 0.12 + i); o.scale.setScalar(s); }} />
  <Inst g={G("fp-pt", () => new THREE.IcosahedronGeometry(1, 1))} m={mat("fp-ptM", () => new THREE.MeshBasicMaterial({ color: "#FFF9DC", transparent: true, opacity: 0.6, depthWrite: false }))} n={90} sombra={false} ordem={5} f={(i, o) => { o.position.set((hash(i, 141) - 0.5) * 22, ((hash(i, 142) + t * 0.03 * (1 + hash(i, 145))) % 1 - 0.5) * 30, 4 - hash(i, 143) * 26); o.scale.setScalar(0.03 + 0.07 * hash(i, 144) ** 2); }} />
  {fiapos > 0.01 ? [0, 1, 2, 3].map((j) => <mesh key={j} geometry={G(`fp-fiapo${j}`, () => { const r = rng(j * 31 + 7), pts = Array.from({ length: 6 }, (_, q) => new THREE.Vector3(q * 1.6 - 4, (r() - 0.5) * 1.6, (r() - 0.5) * 1.2)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.05 + 0.03 * r(), 6, false); })} material={mat("fp-fiapoM", () => new THREE.MeshStandardMaterial({ color: "#EAD6AE", roughness: 0.6, transparent: true, opacity: 0.85, emissive: new THREE.Color("#B8935A"), emissiveIntensity: 0.3 }))} position={[-9 + ((t * (1.6 + 0.5 * j) + j * 5) % 18), 4 - j * 2.6 + 0.4 * Math.sin(t + j), -1.5 - j * 1.7]} rotation={[0.3 * j, 0.2, 0.25 * Math.sin(t * 0.6 + j) + 0.3 * j]} scale={fiapos} renderOrder={4} />) : null}
</group>);
void N; void mVidL;
