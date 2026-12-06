// Peças do Short "pontos": a fatia de pele em "vidro" (epiderme, derme, gordura — sempre o mesmo desenho) com o corte em V
// que abre e fecha, a agulha curva e o fio (AZUL-COBALTO, cor reservada 1), o tecido novo (MENTA, cor reservada 2) e a
// tampa/células de defesa (CORAL, cor reservada 3, só na L05; gel translúcido, sem gore). Sem mão, sem rosto.
// Unidade ≈ 1 mm de desenho (fatia 10 × 7 × 7,2). Tudo em Three.js via @remotion/three (nada de Blender).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Inst, Pc, Seg, bola, cx, mat, pinta } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";
import { aro, vidro } from "../pulmoes/base";

export const COB = "#1F4FD8", COB_L = "#5C88FF", COB_S = "#12318F"; // RESERVADA: só a agulha e o fio do ponto
export const MENTA = "#5FE0B6", MENTA_L = "#B4F5DE", MENTA_S = "#27A681"; // RESERVADA: só o tecido novo
export const CORAL = "#FF7A66", CORAL_L = "#FFB5A8", CORAL_S = "#D9523F"; // RESERVADA: só a tampa e as células (L05)
export const BEGE_N = "#EAD2A6", CLARO = "#F8EBCF";
export const W = 5, H = 7, ZF = 3.6, ZB = -3.6, D = 3.4, HG = 1.3, AH = 1.6, YN = 0.9, SIG = 1.75;
/** z dos três pontos da fileira (o primeiro é o da frente) */
export const ZP = [2.4, 0, -2.4];
export const XH = AH + HG * (1 - AH / W) ** 1.3; // furo (mundo) com o corte todo aberto
export const RN = Math.hypot(XH, YN), PROF = RN - YN, RM = (AH * AH + PROF * PROF) / (2 * PROF), COMP = 172;
const rad = (g: number) => (g * Math.PI) / 180;

// ---------- o estado do corte e a deformação da fatia ----------
/** fecha = fechamento geral (0 aberto … 1 fechado); pts = [z, aperto, franzido?] de cada ponto; larg = meia largura */
export type Est = { fecha?: number; pts?: [number, number, number?][]; larg?: number };
/** meia abertura do corte na superfície, na altura z */
export const abre = (e: Est, z: number) => { let h = HG * (1 - (e.fecha ?? 0)); e.pts?.forEach(([zi, a]) => { h *= 1 - a * Math.exp(-(((z - zi) / SIG) ** 2)); }); return h; };
/** material (u, y, z) → mundo: o V abre para os lados; perto de cada ponto a pele levanta na beira e afunda/franze no furo */
export const def = (e: Est, u: number, y: number, z: number): Vec3 => {
  const Wd = e.larg ?? W, s = u < 0 ? -1 : 1, a = Math.abs(u), ab = y > -D ? abre(e, z) * Math.max(0, 1 + y / D) ** 0.8 : 0, w = Math.max(0, 1 - a / Wd) ** 1.3, raso = Math.exp(y * 1.4);
  let dy = 0;
  e.pts?.forEach(([zi, ap, f]) => { const dz = z - zi, q = f ?? ap, r2 = (a - AH) ** 2 + dz * dz;
    dy += ap * 0.2 * Math.exp(-(a * a)) * Math.exp(-((dz / 1.5) ** 2)) - q * 0.2 * Math.exp(-r2 / 0.22) + q * 0.06 * Math.cos(7 * Math.atan2(dz, a - AH)) * Math.exp(-r2 / 0.9) * c01(r2 * 6); });
  return [u + s * ab * w, y + dy * raso, z];
};
/** círculo (mundo) por onde a agulha passa neste estado: centro, furo, ângulos de entrada e de saída (graus) */
export const circ = (e: Est, z = ZP[0]) => { const xh = def({ ...e, pts: e.pts?.map(([a, b]) => [a, b, 0] as [number, number, number]) }, AH, 0, z)[0], yc = Math.sqrt(Math.max(0.01, RN * RN - xh * xh)), ae = 180 + (Math.atan2(yc, xh) * 180) / Math.PI; return { c: [0, yc, z] as Vec3, xh, ae, as: 540 - ae }; };
export const pArco = (c: Vec3, ang: number, R = RN): Vec3 => [c[0] + R * Math.cos(rad(ang)), c[1] + R * Math.sin(rad(ang)), c[2]];
export const arco = (a0: number, a1: number, c: Vec3, n = 12): Vec3[] => Array.from({ length: n + 1 }, (_, i) => pArco(c, mix(a0, a1, i / n)));
/** o túnel do ponto (do furo esquerdo ao direito), preso ao tecido: acompanha o corte abrindo e fechando */
export const tunel = (e: Est, z: number, n = 8): Vec3[] => { const yc = RM - PROF, t0 = Math.atan2(-yc, -AH), t1 = 2 * Math.PI + Math.atan2(-yc, AH), o: Vec3[] = [];
  for (let i = 0; i < n; i++) { const th = mix(t0, 1.5 * Math.PI, i / n); o.push(def(e, Math.min(-1e-4, RM * Math.cos(th)), yc + RM * Math.sin(th), z)); }
  o.push(def(e, -1e-4, -PROF, z), def(e, 1e-4, -PROF, z));
  for (let i = n - 1; i >= 0; i--) { const th = mix(t1, 1.5 * Math.PI, i / n); o.push(def(e, Math.max(1e-4, RM * Math.cos(th)), yc + RM * Math.sin(th), z)); }
  return o; };
/** trecho [s0, s1] (em comprimento) de uma linha quebrada */
export const amostra = (pts: Vec3[], s0: number, s1: number, n = 26): Vec3[] => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const T = L[L.length - 1], em = (s: number): Vec3 => { const d = c01(s / T) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k), mix(pts[i - 1][2], pts[i][2], k)]; };
  return Array.from({ length: n + 1 }, (_, i) => em(mix(s0, s1, i / n))); };

// ---------- malha em grade atualizada a cada quadro ----------
const useGrade = (nu: number, nv: number, f: (a: number, b: number) => Vec3, uv?: (a: number, b: number) => [number, number], k = 0) => {
  const g = React.useMemo(() => { const x = new THREE.BufferGeometry(), idx: number[] = [], t = new Float32Array((nu + 1) * (nv + 1) * 2);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = j * (nu + 1) + i, w = uv ? uv(i / nu, j / nv) : [i / nu, j / nv]; t[q * 2] = w[0]; t[q * 2 + 1] = w[1]; if (j < nv && i < nu) idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
    x.setAttribute("position", new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3), 3)); x.setAttribute("uv", new THREE.BufferAttribute(t, 2)); x.setIndex(idx); return x;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nu, nv, k]);
  React.useEffect(() => () => g.dispose(), [g]);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.setXYZ(j * (nu + 1) + i, p[0], p[1], p[2]); }
  pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
};

// ---------- texturas: o desenho das camadas (sempre o mesmo) ----------
const texSec = () => pinta("pt-sec", 1280, 896, (g, r) => {
  const U = 128, yE = 0.55 * U, yD = 4.2 * U, ondaD = (x: number) => yD + 13 * Math.sin(x * 0.021 + 1) + 7 * Math.sin(x * 0.05 + 2), ondaE = (x: number) => yE + 13 * Math.abs(Math.sin(x * 0.043)) ** 1.6 - 4;
  // gordura: lóbulos redondos, creme-amarelado com contorno ocre
  g.fillStyle = "#DDB572"; g.fillRect(0, 0, 1280, 896);
  for (let i = 0; i < 330; i++) { const x = r() * 1280, y = yD - 14 + r() * (896 - yD + 26), q = 19 + r() * 22, rg = g.createRadialGradient(x - q * 0.3, y - q * 0.35, 1, x, y, q); rg.addColorStop(0, "#FCEFC8"); rg.addColorStop(0.7, "#F0D498"); rg.addColorStop(1, "#DDB473"); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, q, q * (0.78 + r() * 0.3), r() * 3, 0, 6.283); g.fill(); g.strokeStyle = "rgba(132,86,40,0.5)"; g.lineWidth = 2.5; g.stroke(); }
  // derme: fundo ocre com feixes ondulados (claros e escuros)
  g.beginPath(); g.moveTo(0, 0); g.lineTo(1280, 0); for (let x = 1280; x >= 0; x -= 8) g.lineTo(x, ondaD(x)); g.closePath(); const gd = g.createLinearGradient(0, yE, 0, yD); gd.addColorStop(0, "#EBC48E"); gd.addColorStop(1, "#D6A56A"); g.fillStyle = gd; g.fill();
  g.save(); g.clip(); g.lineCap = "round";
  for (let i = 0; i < 520; i++) { const x0 = r() * 1280, y0 = yE + r() * (yD - yE + 10), L = 50 + r() * 110, am = 5 + r() * 9, fq = 0.04 + r() * 0.05, fa = r() * 6.28, inc = (r() - 0.5) * 0.5; g.strokeStyle = i % 2 ? `rgba(255,238,204,${0.3 + r() * 0.3})` : `rgba(140,88,44,${0.16 + r() * 0.2})`; g.lineWidth = 2 + r() * 4.5; g.beginPath(); for (let k = 0; k <= L; k += 6) { const x = x0 + k, y = y0 + inc * k + am * Math.sin(k * fq + fa); if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 380; i++) { g.fillStyle = "rgba(116,70,34,0.3)"; g.beginPath(); g.ellipse(r() * 1280, yE + r() * (yD - yE), 2 + r() * 3, 1.2 + r() * 1.6, r() * 3, 0, 6.283); g.fill(); }
  g.restore();
  g.strokeStyle = "rgba(116,74,36,0.55)"; g.lineWidth = 3.5; g.beginPath(); for (let x = 0; x <= 1280; x += 8) { if (x === 0) g.moveTo(x, ondaD(x)); else g.lineTo(x, ondaD(x)); } g.stroke();
  // epiderme: faixa clara de células em coluna, com as papilas na junção
  g.beginPath(); g.moveTo(0, 0); g.lineTo(1280, 0); for (let x = 1280; x >= 0; x -= 4) g.lineTo(x, ondaE(x)); g.closePath(); g.fillStyle = "#F8E6C2"; g.fill();
  for (let x = 4; x < 1280; x += 9) { g.strokeStyle = `rgba(170,120,70,${0.22 + r() * 0.2})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + (r() - 0.5) * 3, 17); g.lineTo(x + (r() - 0.5) * 4, ondaE(x) - 4); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = "rgba(150,100,56,0.3)"; g.beginPath(); g.arc(r() * 1280, 20 + r() * (yE - 24), 1.6 + r() * 1.6, 0, 6.283); g.fill(); }
  g.strokeStyle = "rgba(122,76,36,0.75)"; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 1280; x += 4) { if (x === 0) g.moveTo(x, ondaE(x)); else g.lineTo(x, ondaE(x)); } g.stroke();
  g.fillStyle = "#FFF4DA"; g.fillRect(0, 0, 1280, 13); g.fillStyle = "rgba(150,104,58,0.55)"; g.fillRect(0, 13, 1280, 2.5);
});
const texPele = () => pinta("pt-pele", 512, 512, (g, r) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 34; i++) { const x = r() * 512, y = r() * 512, q = 40 + r() * 90, rg = g.createRadialGradient(x, y, 0, x, y, q), es = r() > 0.45; rg.addColorStop(0, es ? `rgba(186,134,80,${0.07 + r() * 0.08})` : `rgba(255,251,238,${0.3 + r() * 0.3})`); rg.addColorStop(1, es ? "rgba(186,134,80,0)" : "rgba(255,251,238,0)"); g.fillStyle = rg; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.setTransform(1, 0, 0, 1, ox, oy); g.fillRect(x - q, y - q, 2 * q, 2 * q); } g.setTransform(1, 0, 0, 1, 0, 0); }
  g.strokeStyle = "rgba(146,98,54,0.12)"; g.lineWidth = 1.3; for (let k = -16; k < 32; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 512, 512); g.stroke(); g.beginPath(); g.moveTo(k * 32 + 512, 0); g.lineTo(k * 32, 512); g.stroke(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? "rgba(136,90,48,0.24)" : "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(r() * 512, r() * 512, 0.9 + r() * 1.8, 0, 6.283); g.fill(); }
}, true);
const texHalo = () => pinta("pt-halo", 128, 128, (g) => { const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.35, "rgba(255,255,255,0.55)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); });

// ---------- materiais ----------
const mSec = (b: number, v: number) => { const m = mat("pt-secM", () => new THREE.MeshPhysicalMaterial({ map: texSec(), emissiveMap: texSec(), emissive: new THREE.Color("#FFE6BC"), roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.16, transparent: true, side: THREE.DoubleSide })); m.emissiveIntensity = 0.12 + 0.5 * b; m.opacity = 0.97 - 0.3 * v; return m; };
const mPele = (b: number, v: number) => { const m = mat("pt-peleM", () => { const x = texPele(); x.repeat.set(1, 1); return new THREE.MeshPhysicalMaterial({ color: "#EFD3A4", map: x, bumpMap: x, bumpScale: 0.5, emissive: new THREE.Color("#C99A5C"), roughness: 0.36, clearcoat: 0.75, clearcoatRoughness: 0.2, transparent: true, side: THREE.DoubleSide }); }); m.emissiveIntensity = 0.08 + 0.45 * b; m.opacity = 0.98 - 0.3 * v; return m; };
const mBisel = () => mat("pt-bisel", () => new THREE.MeshBasicMaterial({ color: "#FFF6DC", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }));
export const mCob = () => mat("pt-cob", () => new THREE.MeshPhysicalMaterial({ color: COB, roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, emissive: new THREE.Color(COB_S), emissiveIntensity: 0.55 }));
export const mFio = () => mat("pt-fio", () => new THREE.MeshPhysicalMaterial({ color: "#2A5CE8", roughness: 0.45, clearcoat: 0.5, emissive: new THREE.Color(COB_S), emissiveIntensity: 0.55 }));
const mFant = (a: number) => mat(`pt-fant${Math.round(a * 20)}`, () => new THREE.MeshBasicMaterial({ color: COB_L, transparent: true, opacity: Math.round(a * 20) / 20, depthTest: false, depthWrite: false }));
/** tecido novo: menta; `matura` 0 → 1 leva ao bege (o colágeno firme, a cicatriz) */
export const mMenta = (matura = 0) => { const m = mat("pt-menta", () => new THREE.MeshStandardMaterial({ roughness: 0.35 })); m.color.set(MENTA).lerp(new THREE.Color("#E6CB9C"), matura); m.emissive.set(MENTA_S).lerp(new THREE.Color("#6B4A26"), matura); m.emissiveIntensity = 0.5 - 0.3 * matura; return m; };
const mPeleN = (matura = 0, luz = 0) => { const m = mat("pt-peleN", () => new THREE.MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2, transparent: true, side: THREE.DoubleSide })); m.color.set(MENTA_L).lerp(new THREE.Color("#FBEFD6"), matura); m.emissive.set(MENTA_S).lerp(new THREE.Color(MENTA), luz).lerp(new THREE.Color("#8A6A40"), matura * (1 - luz)); m.emissiveIntensity = 0.4 - 0.22 * matura + 0.5 * luz; m.opacity = 0.9 + 0.1 * matura; return m; };
const mGel = (coral: boolean, duro = 1) => { const m = mat(`pt-gel${coral ? 1 : 0}`, () => new THREE.MeshPhysicalMaterial({ color: coral ? CORAL : "#D7A45E", clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, emissive: new THREE.Color(coral ? CORAL_S : "#7A4E22"), emissiveIntensity: 0.32, side: THREE.DoubleSide })); m.roughness = 0.05 + 0.22 * duro; m.opacity = coral ? 0.7 + 0.18 * duro : 0.55; return m; };
export const mCoralV = () => mat("pt-coralV", () => new THREE.MeshPhysicalMaterial({ color: CORAL, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.84, emissive: new THREE.Color(CORAL_S), emissiveIntensity: 0.4 }));
export const mVid = () => mat("pt-vid", () => new THREE.MeshStandardMaterial({ color: "#FFF6DE", roughness: 0.16, transparent: true, opacity: 0.62, depthWrite: false }));
export const aroV = (a = 0.95) => aro(1.7, a, "#FFF4D6", THREE.DoubleSide);

// ---------- a fatia de pele ----------
const Metade: React.FC<{ e: Est; s: number; b: number; v: number }> = ({ e, s, b, v }) => {
  const Wd = e.larg ?? W, ua = (a: number) => s * (Wd * a ** 1.5 + 1e-4), zb = (q: number) => mix(ZB, ZF, q), uvS = (a: number, q: number): [number, number] => [(ua(a) + W) / (2 * W), 1 - q];
  const topo = useGrade(26, 44, (a, q) => def(e, ua(a), 0, zb(q)), (a, q) => [ua(a) / 4.2, zb(q) / 4.2], Wd * s);
  const fr = useGrade(26, 35, (a, q) => def(e, ua(a), -H * q, ZF), uvS, Wd * s), tr = useGrade(26, 35, (a, q) => def(e, ua(a), -H * q, ZB), uvS, Wd * s);
  const pa = useGrade(17, 44, (a, q) => def(e, s * 1e-4, -D * a, zb(q)), (a, q) => [0.5 + s * 0.03 + 0.25 * (q - 0.5), 1 - (D * a) / H], Wd * s);
  const bi = useGrade(26, 1, (a, q) => { const p = def(e, ua(a), -0.07 * q, ZF); return [p[0], p[1], p[2] + 0.012]; }, undefined, Wd * s);
  const bv = useGrade(17, 1, (a, q) => { const p = def(e, s * (1e-4 + 0.07 * q * (1 - a)), -D * a, ZF); return [p[0], p[1], p[2] + 0.012]; }, undefined, Wd * s);
  const bt = useGrade(1, 44, (a, q) => { const p = def(e, s * (1e-4 + 0.08 * a), 0, zb(q)); return [p[0], p[1] + 0.012, p[2]]; }, undefined, Wd * s);
  const S = mSec(b, v);
  return (<group>
    <mesh geometry={topo} material={mPele(b, v)} castShadow receiveShadow renderOrder={2} />
    <mesh geometry={fr} material={S} receiveShadow renderOrder={2} /><mesh geometry={tr} material={S} renderOrder={2} /><mesh geometry={pa} material={S} receiveShadow renderOrder={2} />
    <mesh geometry={G("pt-lado", () => new THREE.PlaneGeometry(ZF - ZB, H))} material={S} position={[s * Wd, -H / 2, 0]} rotation={[0, (s * Math.PI) / 2, 0]} renderOrder={2} />
    {[bi, bv, bt].map((g, i) => <mesh key={i} geometry={g} material={mBisel()} renderOrder={3} />)}
  </group>);
};
/** a fatia: `brilho` = as camadas acendem por dentro; `vid` = mais translúcida; a base é a placa de vidro do mostruário */
export const Fatia: React.FC<{ e: Est; brilho?: number; vid?: number; base?: boolean }> = ({ e, brilho = 0, vid = 0, base = true }) => { const Wd = e.larg ?? W;
  return (<group>
    <Metade e={e} s={-1} b={brilho} v={vid} /><Metade e={e} s={1} b={brilho} v={vid} />
    {base ? <group position={[0, -H - 0.3, 0]}><mesh geometry={cx(2 * Wd + 1.5, 0.5, ZF - ZB + 1.5)} material={vidro("pt-base", "#F3DDB4", 0.2, 0.75, 2, THREE.DoubleSide)} renderOrder={6} /><mesh geometry={cx(2 * Wd + 1.5, 0.5, ZF - ZB + 1.5)} material={aroV(0.8)} renderOrder={7} /></group> : null}
  </group>); };

// ---------- a agulha curva e o fio (cobalto) ----------
const geoAgulha = () => G("pt-agulha", () => { const N = 110, M = 12, pos: number[] = [], idx: number[] = [], cr = rad(COMP);
  for (let i = 0; i <= N; i++) { const u = i / N, th = cr * u, r = 0.15 * (u > 0.78 ? Math.max(0.03, ((1 - u) / 0.22) ** 0.75) : u < 0.05 ? 0.8 + 4 * u : 1), c = Math.cos(th), s = Math.sin(th);
    for (let j = 0; j <= M; j++) { const f = (j / M) * Math.PI * 2, a = Math.cos(f) * r, b = Math.sin(f) * r * 0.85; pos.push((RN + a) * c, (RN + a) * s, b); if (i < N && j < M) { const p = i * (M + 1) + j, q = p + M + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; });
/** `a` = ângulo (graus) da PONTA no círculo de centro `c`; o corpo vem atrás (COMP graus); sentido anti-horário */
export const Agulha: React.FC<{ a: number; c: Vec3; fant?: number }> = ({ a, c, fant = 0.5 }) => (
  <group position={c} rotation={[0, 0, rad(a - COMP)]}>
    <mesh geometry={geoAgulha()} material={mCob()} castShadow renderOrder={1} />
    <mesh geometry={bola(10)} material={mCob()} position={[RN, 0, 0]} scale={0.115} />
    {fant > 0 ? <mesh geometry={geoAgulha()} material={mFant(fant)} renderOrder={30} /> : null}
  </group>
);
/** fio: tubo que passa pelos pontos dados; `fant` = silhueta azul-clara vista através do tecido (vidro) */
export const Fio: React.FC<{ pts: Vec3[]; r?: number; fant?: number; sombra?: boolean }> = ({ pts, r = 0.085, fant = 0.4, sombra = true }) => {
  const k = pts.map((p) => `${p[0].toFixed(3)},${p[1].toFixed(3)},${p[2].toFixed(3)}`).join(";");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, "centripetal"), Math.max(16, pts.length * 5), r, 8, false), [k, r]);
  React.useEffect(() => () => g.dispose(), [g]);
  const a = pts[0], b = pts[pts.length - 1];
  return (<group>
    <mesh geometry={g} material={mFio()} castShadow={sombra} renderOrder={1} />
    <mesh geometry={bola(8)} material={mFio()} position={a} scale={r} /><mesh geometry={bola(8)} material={mFio()} position={b} scale={r} />
    {fant > 0 ? <mesh geometry={g} material={mFant(fant)} renderOrder={30} /> : null}
  </group>);
};
/** o nó (trevo) com as duas pontinhas cortadas */
export const No: React.FC<{ p: Vec3; s?: number; r?: Vec3; pontas?: number }> = ({ p, s = 1, r = [0.5, 0.3, 0], pontas = 1 }) => s <= 0.01 ? null : (
  <group position={p} scale={s}>
    <Pc g={G("pt-no", () => new THREE.TorusKnotGeometry(0.15, 0.068, 64, 8, 2, 3))} m={mFio()} r={r} />
    {pontas > 0 ? [-1, 1].map((l) => <Seg key={l} a={[l * 0.06, 0.05, 0]} b={[l * 0.4 * pontas, 0.5 * pontas, l * 0.14]} r={0.075} r2={0.07} m={mFio()} junta={false} />) : null}
  </group>
);
/** onde fica o nó do ponto em z */
export const noEm = (e: Est, z: number, folga = 0): Vec3 => { const L = tunel(e, z)[0]; return [L[0] + 0.34, L[1] + 0.3 + 0.22 * folga, z + 0.2 * folga]; };
/** o ponto pronto: laçada pelo túnel + trecho por cima do corte + nó. `laco` 0 → 1 aperta a laçada; `folga` afrouxa */
export const Ponto: React.FC<{ e: Est; z: number; laco?: number; folga?: number; no?: number; fant?: number }> = ({ e, z, laco = 1, folga = 0, no = 1, fant = 0.13 }) => {
  const T = tunel(e, z), L = T[0], R = T[T.length - 1], K = noEm(e, z, folga), lip = def(e, 1e-4, 0, z)[1], alt = lip + 0.12 + 2.0 * (1 - laco) + 0.42 * folga, zz = 1.1 * (1 - laco) + 0.3 * folga;
  const pts: Vec3[] = [K, [L[0] + 0.06, L[1] + 0.14, z], ...T, [R[0] - 0.05, R[1] + 0.14, z], [mix(R[0], K[0], 0.3), mix(R[1] + 0.2, alt, 0.8), z + zz * 0.6], [mix(R[0], K[0], 0.66), alt, z + zz], K];
  return <group><Fio pts={pts} fant={fant} /><No p={K} s={no} r={[0.5 + folga * 0.5, 0.3, 0.4 * folga]} /></group>;
};
/** setinha cobalto deitada na pele: aponta para +x (d > 0) ou −x */
export const Seta: React.FC<{ p: Vec3; d: number; s?: number }> = ({ p, d, s = 1 }) => s <= 0.01 ? null : (
  <group position={p} rotation={[0, 0, d > 0 ? -Math.PI / 2 : Math.PI / 2]} scale={s}>
    <Pc g={G("pt-setaH", () => new THREE.CylinderGeometry(0.09, 0.09, 0.7, 12))} m={mCob()} p={[0, -0.35, 0]} />
    <Pc g={G("pt-setaC", () => new THREE.ConeGeometry(0.25, 0.46, 20))} m={mCob()} p={[0, 0.2, 0]} />
  </group>
);

// ---------- a cura dentro do V ----------
/** volume entre as duas paredes do corte, de y0 a y1 (a tampa de gel, a pele nova); `fa(z)` = trecho [a0, a1] da largura */
export const Cunha: React.FC<{ e: Est; y0?: number; y1: number; m: THREE.Material; fa?: (z: number) => [number, number]; onda?: number; t?: number; ordem?: number }> = ({ e, y0 = -D, y1, m, fa, onda = 0, t = 0, ordem = 5 }) => {
  const em = (a: number, y: number, z: number): Vec3 => { const [a0, a1] = fa ? fa(z) : [0, 1], k = mix(a0, a1, a), l = def(e, -1e-4, y, z), r = def(e, 1e-4, y, z); return [mix(l[0], r[0], k), mix(l[1], r[1], k), z]; };
  const bojo = (a: number, z: number) => Math.sin(Math.PI * a) * (0.05 + onda * 0.06 * Math.sin(z * 3.1 + t * 6) + onda * 0.04 * Math.sin(z * 7.3 - t * 9));
  const topo = useGrade(8, 40, (a, q) => { const z = mix(ZB, ZF, q), p = em(a, y1, z); return [p[0], p[1] + bojo(a, z), p[2]]; });
  const fr = useGrade(8, 12, (a, q) => { const p = em(a, mix(y0, y1, q), ZF); return [p[0], p[1] + q * bojo(a, ZF), ZF + 0.008]; });
  const tr = useGrade(8, 12, (a, q) => { const p = em(a, mix(y0, y1, q), ZB); return [p[0], p[1] + q * bojo(a, ZB), ZB - 0.008]; });
  return <group>{[topo, fr, tr].map((g, i) => <mesh key={i} geometry={g} material={m} renderOrder={ordem} receiveShadow />)}</group>;
};
export const Y_GEL = (g: number) => -D + (D - 0.36) * g;
/** fios de colágeno (menta) de uma parede à outra; crescem do fundo para cima conforme `k` */
export const Fibras: React.FC<{ e: Est; k: number; matura?: number; n?: number; r?: number }> = ({ e, k, matura = 0, n = 96, r = 0.042 }) => { const v = React.useMemo(() => new THREE.Vector3(), []), Y = React.useMemo(() => new THREE.Vector3(0, 1, 0), []);
  return <Inst g={G("pt-fibra", () => new THREE.CylinderGeometry(1, 1, 1, 7))} m={mMenta(matura)} n={n} sombra={false} ordem={4} f={(i, o) => {
    const z = ZF - 0.04 - hash(i, 1) ** 1.7 * (ZF - ZB - 0.2), yy = -D * (0.93 - 0.85 * hash(i, 2)), g = c01((k * 1.3 - ((yy + D) / D) * 0.9 - 0.1 * hash(i, 6)) / 0.3);
    if (g <= 0) { o.scale.setScalar(0); return; }
    const dy = (hash(i, 3) - 0.5) * 0.5, dz = (hash(i, 4) - 0.5) * 0.8, zc = (q: number) => Math.min(ZF - 0.03, Math.max(ZB + 0.03, q)), A = def(e, -1e-4, yy + dy, zc(z + dz)), B = def(e, 1e-4, yy - dy, zc(z - dz)), ini = i % 2 ? B : A, fim = i % 2 ? A : B;
    v.set(fim[0] - ini[0], fim[1] - ini[1], fim[2] - ini[2]); const L = v.length(); v.normalize(); const Lg = (L + 0.2) * g, q = r * (0.7 + 0.7 * hash(i, 5));
    o.position.set(ini[0] + v.x * (Lg / 2 - 0.1), ini[1] + v.y * (Lg / 2 - 0.1), ini[2] + v.z * (Lg / 2 - 0.1)); o.quaternion.setFromUnitVectors(Y, v); o.scale.set(q, Lg, q); }} />; };
/** a pele nova (menta): duas frentes finas que avançam das beiras para o meio (`k` 0 → 1 = encontraram) */
export const PeleNova: React.FC<{ e: Est; k: number; matura?: number; luz?: number }> = ({ e, k, matura = 0, luz = 0 }) => { const kk = (z: number) => c01(k * 1.25 - 0.25 * (0.5 + 0.5 * Math.sin(z * 2.3 + 1) * Math.cos(z * 5.1))) * 0.5, m = mPeleN(matura, luz);
  return (<group><Cunha e={e} y0={-0.3} y1={-0.05} m={m} fa={(z) => [0, kk(z) + 0.004]} ordem={6} /><Cunha e={e} y0={-0.3} y1={-0.05} m={m} fa={(z) => [1 - kk(z) - 0.004, 1]} ordem={6} /></group>); };
/** a cura toda: gel (tampa) → fibras → pele nova */
export const Cura: React.FC<{ e: Est; gel?: number; coral?: boolean; duro?: number; onda?: number; fib?: number; pele?: number; matura?: number; luz?: number; t?: number }> = ({ e, gel = 0, coral = false, duro = 1, onda = 0, fib = 0, pele = 0, matura = 0, luz = 0, t = 0 }) => (<group>
  {gel > 0.01 ? <Cunha e={e} y1={Y_GEL(gel)} m={mGel(coral, duro)} onda={onda} t={t} /> : null}
  {fib > 0.01 ? <Fibras e={e} k={fib} matura={matura} /> : null}
  {pele > 0.01 ? <PeleNova e={e} k={pele} matura={matura} luz={luz} /> : null}
</group>);
/** mancha de luz (sprite): menta por padrão */
export const Luz: React.FC<{ p: Vec3; s: number; a?: number; c?: string; soma?: boolean; ordem?: number }> = ({ p, s, a = 1, c = MENTA, soma = false, ordem = 12 }) => a <= 0.01 ? null : (
  <sprite position={p} scale={[s, s, 1]} renderOrder={ordem}><spriteMaterial map={texHalo()} color={c} transparent opacity={Math.min(1, a)} depthWrite={false} blending={soma ? THREE.AdditiveBlending : THREE.NormalBlending} /></sprite>
);
const gPt = () => G("pt-pt", () => new THREE.IcosahedronGeometry(1, 1));
/** partículas menta de cura subindo pelas duas beiras do corte; `k` = quanto delas (0..1) */
export const PartM: React.FC<{ e: Est; t: number; n?: number; k?: number; s?: number }> = ({ e, t, n = 60, k = 1, s = 1 }) => { const f = (esc: number) => (i: number, o: THREE.Object3D) => { if (hash(i, 9) > k) { o.scale.setScalar(0); return; } const sd = i % 2 ? 1 : -1, z = mix(ZB + 0.2, ZF - 0.1, hash(i, 1)), fr = ((t * (0.3 + 0.35 * hash(i, 2)) + hash(i, 3)) % 1 + 1) % 1, y = mix(-D * 0.8, 0.7, fr), w = def(e, sd * 1e-4, Math.min(0, y), z);
    o.position.set(w[0] - sd * (0.07 - 0.25 * Math.max(0, y)) + 0.05 * Math.sin(t * 3 + i), w[1] + Math.max(0, y), z + 0.08 * Math.sin(t * 2 + i * 2)); o.scale.setScalar(s * esc * (0.05 + 0.05 * hash(i, 4)) * Math.sin(Math.PI * fr) ** 0.6); };
  return (<><Inst g={gPt()} m={mat("pt-ptM", () => new THREE.MeshBasicMaterial({ color: MENTA_L }))} n={n} sombra={false} ordem={9} f={f(1)} /><Inst g={gPt()} m={mat("pt-ptH", () => new THREE.MeshBasicMaterial({ color: MENTA, transparent: true, opacity: 0.3, depthWrite: false }))} n={n} sombra={false} ordem={10} f={f(2.4)} /></>); };
/** partículas finas no ar (fundo escuro-quente) */
export const Poeira: React.FC<{ t: number; n?: number; c?: Vec3; raio?: number }> = ({ t, n = 70, c = [0, -1, 0], raio = 11 }) => (
  <Inst g={gPt()} m={mat("pt-poeira", () => new THREE.MeshBasicMaterial({ color: "#F6DDB0", transparent: true, opacity: 0.55, depthWrite: false }))} n={n} sombra={false} ordem={-4} f={(i, o) => { o.position.set(c[0] + (hash(i, 61) - 0.5) * 2.4 * raio + 0.3 * Math.sin(t * 0.5 + i), c[1] + (hash(i, 62) - 0.5) * 2 * raio + ((t * (0.12 + 0.2 * hash(i, 65))) % 2), c[2] + (hash(i, 63) - 0.62) * 2 * raio); o.scale.setScalar(0.025 + 0.06 * hash(i, 64) ** 2); }} />
);

// ---------- objetos de vidro (sem mão): pinça, prateleira, régua e barras ----------
export const Pinca: React.FC<{ p: Vec3; r?: Vec3; abre?: number; s?: number }> = ({ p, r = [0, 0, 0], abre = 0, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    {[-1, 1].map((l) => <group key={l} position={[0, 4.2, 0]} rotation={[0, 0, l * (0.1 * abre - 0.036)]}><Pc g={G("pt-haste", () => { const g = new THREE.CylinderGeometry(0.22, 0.06, 4.2, 4); g.scale(0.45, 1, 1.5); g.translate(0, -2.1, 0); return g; })} m={mVid()} k={aroV()} p={[l * 0.16, 0, 0]} sombra={false} ordem={8} /></group>)}
    <Pc g={cx(0.62, 0.7, 0.5)} m={mVid()} k={aroV()} p={[0, 4.35, 0]} sombra={false} ordem={8} />
  </group>
);
/** prateleira de vidro com o fio solto e pequeno em cima */
export const Prateleira: React.FC<{ p: Vec3; s?: number }> = ({ p, s = 1 }) => { const pts: Vec3[] = Array.from({ length: 22 }, (_, i) => { const q = i / 21; return [-1.15 + 1.9 * q + 0.22 * Math.sin(q * 9), 0.17 + 0.05 * Math.abs(Math.sin(q * 7)), 0.42 * Math.sin(q * 11) * (1 - 0.3 * q)] as Vec3; });
  return (<group position={p} scale={s}>
    <Pc g={cx(3.3, 0.16, 1.9)} m={mVid()} k={aroV()} sombra={false} ordem={8} />
    {[-1, 1].map((l) => <Pc key={l} g={cx(0.14, 1.2, 0.14)} m={mVid()} k={aroV()} p={[l * 1.35, -0.66, -0.75]} sombra={false} ordem={8} />)}
    <Fio pts={pts} r={0.075} fant={0} /><No p={[0.95, 0.3, 0.1]} s={0.95} r={[1.3, 0.3, 0.2]} pontas={0.8} />
  </group>); };
/** régua/paquímetro de vidro medindo o vão entre x0 e x1 */
export const Regua: React.FC<{ x0: number; x1: number; y?: number; z: number }> = ({ x0, x1, y = 0.95, z }) => { const L = x1 - x0 + 1.5, xc = (x0 + x1) / 2;
  return (<group>
    <mesh geometry={G("pt-reg", () => new THREE.BoxGeometry(1, 0.2, 0.55))} material={mVid()} position={[xc, y, z]} scale={[L, 1, 1]} renderOrder={8} /><mesh geometry={G("pt-reg", () => new THREE.BoxGeometry(1, 0.2, 0.55))} material={aroV()} position={[xc, y, z]} scale={[L, 1, 1]} renderOrder={9} />
    {[x0, x1].map((x, i) => <mesh key={i} geometry={cx(0.09, 1, 0.55)} material={mat("pt-regJ", () => new THREE.MeshStandardMaterial({ color: "#FFF8E4", roughness: 0.2, transparent: true, opacity: 0.85 }))} position={[x, y / 2 + 0.12, z]} scale={[1, y - 0.25, 1]} renderOrder={8} />)}
    <Inst g={cx(0.035, 0.03, 0.3)} m={mat("pt-regT", () => new THREE.MeshBasicMaterial({ color: "#5A3A20" }))} n={Math.max(2, Math.round(L / 0.25))} sombra={false} ordem={10} f={(i, o) => { o.position.set(xc - L / 2 + 0.12 + i * 0.25, y + 0.11, z + 0.1); o.scale.set(1, 1, i % 4 ? 0.6 : 1); }} />
  </group>); };
/** barra de vidro (sem número) que enche de menta até `h` */
export const Barra: React.FC<{ p: Vec3; h: number; hmax: number; r?: number }> = ({ p, h, hmax, r = 0.5 }) => { const gc = G("pt-barra", () => new THREE.CylinderGeometry(1, 1, 1, 28));
  return (<group position={p}>
    <mesh geometry={gc} material={mMenta(0)} position={[0, h / 2, 0]} scale={[r * 0.74, Math.max(0.01, h), r * 0.74]} renderOrder={7} /><mesh geometry={bola(18)} material={mMenta(0)} position={[0, h, 0]} scale={[r * 0.74, r * 0.3, r * 0.74]} renderOrder={7} />
    <mesh geometry={gc} material={mVid()} position={[0, hmax / 2, 0]} scale={[r, hmax, r]} renderOrder={8} /><mesh geometry={gc} material={aroV()} position={[0, hmax / 2, 0]} scale={[r, hmax, r]} renderOrder={9} />
    <mesh geometry={gc} material={mat("pt-barraB", () => new THREE.MeshStandardMaterial({ color: "#FFF6DE", roughness: 0.2, transparent: true, opacity: 0.8 }))} position={[0, -0.06, 0]} scale={[r * 1.5, 0.12, r * 1.5]} renderOrder={8} />
  </group>); };
