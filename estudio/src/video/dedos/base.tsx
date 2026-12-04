// Peças do Short "dedos": a ponta do dedo com a digital em relevo, a pele em vales e cristas, as células empilhadas,
// as cadeias de moléculas, a nuvem de elétrons (única coisa em azul-elétrico), a mão 3D e os objetos da revelação.
// Tudo em Three.js (materiais Standard sob a luz rasante da Cena do papel), com contorno de desenho. Fundo bege claro.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N, matContorno, texFibraCor, texFibraRelevo, type Cam } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { hash, mix } from "../papel/base";

export const PELE = "#E6CDA4", PELE_S = "#C9A877", PELE_L = "#F3E2C2", UNHA = "#F4E3CF", CELULA = "#F6ECD2", MOL = ["#8E7B5E", "#B49F78", "#6E5E4C", "#A38C68"];
export const AZUL = "#1F6BFF", AZUL_L = "#6FA2FF", AZUL_C = "#EEF5FF"; // azul-elétrico: RESERVADO aos elétrons e à nuvem
const mul = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const _tex = new Map<string, THREE.CanvasTexture>();
const pinta = (k: string, w: number, h: number, cor: boolean, f: (g: CanvasRenderingContext2D, r: () => number) => void) => { if (!_tex.has(k)) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!, mul(k.length * 811 + w)); const t = new THREE.CanvasTexture(c); if (cor) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; _tex.set(k, t); } return _tex.get(k)!; };

// ---------- a ponta do dedo ----------
const LEN = 5.2, CD = 1.0, TW = 2048, TH = 1536;
const sm = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const perfil = (s: number) => (s < CD ? Math.pow(1 - Math.pow(1 - s / CD, 2.4), 1 / 2.4) : 1) * (1 - 0.06 * Math.exp(-(((s - 2.75) / 0.3) ** 2)) + 0.04 * Math.exp(-(((s - 3.6) / 0.6) ** 2)));
export const escY = (y: number, s: number) => (y > 0 ? 0.74 : 0.9 * (1 + 0.07 * Math.exp(-(((s - 1.05) / 0.75) ** 2))));
/** a digital: cristas em volta de um centro na polpa do dedo (em 3D, para não repuxar na ponta); some no lado da unha e depois da dobra */
const digital = (u: number, s: number): [number, number, number] => {
  const fi = u * 6.2832, r = perfil(s), y0 = -r * Math.sin(fi), y = y0 * escY(y0, s), z = -r * Math.cos(fi), dx = (1.0 - s) / 1.4, dy = y + 0.92;
  const rho = Math.sqrt(dx * dx + dy * dy + z * z) + 0.03 * Math.sin(z * 4.1 + s * 3.3) + 0.022 * Math.sin(y * 6.3 - s * 5.1 + 1) + 0.015 * Math.sin(z * 9.7 + y * 7.9);
  const m = (1 - sm(0.12, 0.5, y)) * (1 - sm(2.35, 2.62, s));
  return [sm(0.22, 0.78, 0.5 + 0.5 * Math.cos((rho / 0.058) * 6.2832)), m, y];
};
let _texDedo: { cor: THREE.CanvasTexture; relevo: THREE.CanvasTexture } | null = null;
export const texDedo = () => (_texDedo ??= (() => {
  const mk = () => { const c = document.createElement("canvas"); c.width = TW; c.height = TH; return c; };
  const c1 = mk(), c2 = mk(), g1 = c1.getContext("2d")!, g2 = c2.getContext("2d")!, d1 = g1.createImageData(TW, TH), d2 = g2.createImageData(TW, TH);
  const A = [0xe8, 0xd0, 0xa8], V = [0xb0, 0x8a, 0x58], Lz = [0xf6, 0xe7, 0xca];
  for (let py = 0; py < TH; py++) {
    const s = (1 - (py + 0.5) / TH) * LEN, dob = Math.max(Math.exp(-(((s - 2.72) / 0.03) ** 2)), 0.7 * Math.exp(-(((s - 2.85) / 0.026) ** 2)), 0.45 * Math.exp(-(((s - 2.6) / 0.02) ** 2)), 0.6 * Math.exp(-(((s - 4.5) / 0.035) ** 2)));
    for (let px = 0; px < TW; px++) {
      const u = (px + 0.5) / TW, [cr, m, y] = digital(u, s), i = (py * TW + px) * 4, man = 0.5 + 0.25 * Math.sin(u * 12.566 + s * 2.1) + 0.25 * Math.sin(u * 31.416 - s * 4.3 + 1);
      const d = dob * (1 - sm(0.2, 0.55, y)), k = cr * m, esc = Math.min(1, m * (1 - cr) * 0.25 + d * 0.75), ruido = ((px * 7919 + py * 104729) % 17) / 17 - 0.5;
      for (let c = 0; c < 3; c++) { const v = A[c] + (Lz[c] - A[c]) * (0.12 * k + 0.16 * man); d1.data[i + c] = v + (V[c] - v) * esc + ruido * 3; }
      d1.data[i + 3] = 255; const h = 100 + 120 * k + 20 * (1 - m) - 85 * d + ruido * 10; d2.data[i] = d2.data[i + 1] = d2.data[i + 2] = h; d2.data[i + 3] = 255;
    }
  }
  g1.putImageData(d1, 0, 0); g2.putImageData(d2, 0, 0);
  const cor = new THREE.CanvasTexture(c1), relevo = new THREE.CanvasTexture(c2); cor.colorSpace = THREE.SRGBColorSpace;
  [cor, relevo].forEach((t) => { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; });
  return { cor, relevo };
})());
const _g: Record<string, THREE.BufferGeometry> = {};
/** dedo ao longo de −x com o ápice na origem; unha em +y (u = 0,75), polpa em −y (u = 0,25), emenda atrás (−z) */
export const geoDedo = () => (_g.dedo ??= (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 34; i++) { const s = CD * Math.pow(i / 34, 1.6); pts.push(new THREE.Vector2(perfil(s), s)); }
  for (let i = 1; i <= 30; i++) { const s = CD + (i / 30) * (LEN - CD); pts.push(new THREE.Vector2(perfil(s), s)); }
  const g = new THREE.LatheGeometry(pts, 72), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const s = p.getY(i), fi = uv.getX(i) * Math.PI * 2, r = Math.hypot(p.getX(i), p.getZ(i)), y = -r * Math.sin(fi); p.setXYZ(i, -s, y * escY(y, s), -r * Math.cos(fi)); uv.setY(i, s / LEN); }
  g.computeVertexNormals(); return g;
})());
const bola = (seg = 28) => (_g[`bola${seg}`] ??= new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)));
const _ext = new Map<string, [number, number]>();
/** ponto mais avançado (em +x) do dedo da esquerda depois de rolar (`rola`, em volta do próprio eixo) e inclinar (`rot`) */
export const extremoDedo = (rot: number, rola: number): [number, number] => {
  const k = `${rot.toFixed(3)}_${rola.toFixed(3)}`;
  if (!_ext.has(k)) { const p = geoDedo().attributes.position, cr = Math.cos(rola), sr = Math.sin(rola), cz = Math.cos(rot), sz = Math.sin(rot); let mx = -1e9, my = 0; for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x < -2.2) continue; const y = p.getY(i) * cr - p.getZ(i) * sr, X = x * cz - y * sz; if (X > mx) { mx = X; my = x * sz + y * cz; } } if (_ext.size > 3000) _ext.clear(); _ext.set(k, [mx, my]); }
  return _ext.get(k)!;
};
/** ponta de um dedo; o ponto mais avançado fica em x = ∓fresta/2, y = 0 (a fresta fica na origem). `rot` inclina (a base desce), `rola` gira em volta do eixo (negativo = polpa para a câmera) */
export const PontaDedo: React.FC<{ lado: -1 | 1; fresta?: number; rot?: number; rola?: number; amassa?: number; relevo?: number; pos?: Vec3 }> = ({ lado, fresta = 0, rot = 0, rola = 0, amassa = 0, relevo = 1, pos }) => {
  const m = React.useMemo(() => ({ pele: new THREE.MeshStandardMaterial({ map: texDedo().cor, bumpMap: texDedo().relevo, bumpScale: 0.45 * relevo, roughness: 0.8 }), unha: new THREE.MeshStandardMaterial({ color: UNHA, roughness: 0.35 }), casca: matContorno(0.028, false, N.tinta), cascaU: matContorno(0.03, false, N.tinta) }), [relevo]);
  const [ex, ey] = extremoDedo(rot, rola), p: Vec3 = pos ?? [lado * (fresta / 2 + ex), -ey, 0];
  return (
    <group position={p} rotation={[0, lado > 0 ? Math.PI : 0, rot]}>
      <group rotation={[lado > 0 ? -rola : rola, 0, 0]} scale={[1, 1 + 0.05 * amassa, 1 + 0.05 * amassa]}>
        <mesh geometry={geoDedo()} material={m.pele} castShadow receiveShadow /><mesh geometry={geoDedo()} material={m.casca} />
        <group position={[-1.3, 0.685, 0]} rotation={[0, 0, 0.02]} scale={[0.9, 0.075, 0.56]}><mesh geometry={bola()} material={m.unha} castShadow /><mesh geometry={bola()} material={m.cascaU} /></group>
      </group>
    </group>
  );
};

// ---------- a pele de perto: vales e cristas de verdade (geometria deslocada, com sombra própria) ----------
const RB = 10; // raio da "cúpula" da ponta do dedo nesta escala
const geoPele = () => (_g.pele ??= (() => {
  const nt = 330, nf = 220, tmax = 1.02, pos: number[] = [], cor: number[] = [], uv: number[] = [], idx: number[] = [], cA = new THREE.Color("#B08A58"), cB = new THREE.Color("#F6E7CA"), cM = new THREE.Color(PELE), k = new THREE.Color();
  for (let i = 0; i <= nt; i++) for (let j = 0; j <= nf; j++) {
    const th = (i / nt) * tmax, fi = (j / nf) * Math.PI * 2, fase = (th * RB) / 0.34 + 0.26 * Math.sin(2 * fi + 1) + 0.13 * Math.sin(5 * fi) + 0.05 * Math.sin(11 * fi + 2), crista = sm(0.1, 0.9, 0.5 + 0.5 * Math.cos(fase * Math.PI * 2));
    const poro = crista > 0.93 && hash(Math.floor(fase) * 3 + 1, Math.floor(j / 3) * 7) < 0.16 && j % 3 === 1 ? 1 : 0, h = 0.085 * crista, rr = RB + h, d: Vec3 = [Math.cos(th), Math.sin(th) * Math.cos(fi), Math.sin(th) * Math.sin(fi)];
    pos.push(d[0] * rr - RB, d[1] * rr, d[2] * rr); uv.push((j / nf) * 22, (i / nt) * 16);
    k.copy(cA).lerp(cM, Math.min(1, crista * 1.5)).lerp(cB, Math.max(0, crista - 0.55) * 1.5); if (poro) k.multiplyScalar(0.7); cor.push(k.r, k.g, k.b);
    if (i < nt && j < nf) { const a = i * (nf + 1) + j, b = a + 1, c = a + nf + 1, e = c + 1; idx.push(a, c, b, b, c, e); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
})());
/** as duas pontas vistas de perto: cúpulas com cristas; `fresta` = distância entre os ápices; `empurra` afasta as duas */
export const PeleRelevo: React.FC<{ fresta: number; empurra?: number }> = ({ fresta, empurra = 0 }) => {
  const m = React.useMemo(() => ({ pele: new THREE.MeshStandardMaterial({ vertexColors: true, bumpMap: texFibraRelevo(), bumpScale: 0.2, roughness: 0.85, side: THREE.DoubleSide }), casca: matContorno(0.011, false, N.tinta) }), []);
  return (<group>{[-1, 1].map((l) => <group key={l} position={[l * (fresta / 2 + empurra), 0, 0]} rotation={[0, l > 0 ? Math.PI : 0, 0]}><mesh geometry={geoPele()} material={m.pele} castShadow receiveShadow /><mesh geometry={geoPele()} material={m.casca} /></group>)}</group>);
};

// ---------- as células da pele: achatadas, translúcidas, empilhadas igual tijolo (fiadas desencontradas) ----------
type Placa = { p: Vec3; s: Vec3; r: Vec3; ord: number; tom: number; solta: number };
const NL = 9, CG = 0.3, CR = 0.42; // fiadas, grossura e raio de cada célula
const PLACAS: Placa[] = (() => { const out: Placa[] = []; for (let l = 0; l < NL; l++) for (let iy = -12; iy <= 12; iy++) for (let iz = -3; iz <= 3; iz++) { const k = l * 1000 + iy * 37 + iz * 7; out.push({ p: [CG / 2 + 0.02 + l * 0.345 + (hash(k, 1) - 0.5) * 0.02, iy * 0.79 + (l % 2) * 0.395 + (hash(k, 2) - 0.5) * 0.05, iz * 0.8 + (l % 2) * 0.4 + (hash(k, 3) - 0.5) * 0.05], s: [0.92 + 0.12 * hash(k, 12), 0.9 + 0.14 * hash(k, 4), 0.9 + 0.14 * hash(k, 5)], r: [Math.PI / 6 + (hash(k, 6) - 0.5) * 0.12, (hash(k, 7) - 0.5) * 0.03, (hash(k, 8) - 0.5) * 0.04], ord: (NL - 1 - l) + hash(k, 9) * 0.6, tom: hash(k, 10), solta: l === 0 && hash(k, 11) < 0.07 ? 1 : 0 }); } return out; })();
export const ParedeCelulas: React.FC<{ fresta: number; n?: number; t: number; empurra?: number }> = ({ fresta, n = 1, t, empurra = 0 }) => {
  const g = React.useMemo(() => { const c = new THREE.CylinderGeometry(CR, CR, CG, 6); c.rotateZ(Math.PI / 2); return c; }, []);
  const m = React.useMemo(() => ({ cel: new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texFibraCor(), roughness: 0.5, transparent: true, opacity: 0.94, emissive: new THREE.Color(CELULA), emissiveIntensity: 0.1 }), tinta: new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }) }), []);
  const refs = [React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null)], cascas = [React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null)];
  React.useLayoutEffect(() => { const o = new THREE.Object3D(), c = new THREE.Color(); [-1, 1].forEach((l, li) => { PLACAS.forEach((p, i) => {
    const vis = Math.min(1, Math.max(0, (n * (NL + 1) - p.ord) * 2.5)), sol = p.solta * (0.22 + 0.1 * Math.sin(t * 1.6 + i)), x = fresta / 2 + p.p[0] + empurra * (1 + 0.6 * Math.exp(-p.p[0] * 1.5)) - sol, cai = (1 - vis) * (1 - vis) * 11, um = vis > 0.001 ? 1 : 0;
    o.position.set(l * x, p.p[1] + cai, p.p[2]); o.rotation.set(p.r[0], p.r[1] + p.solta * 0.3 * Math.sin(t + i), p.r[2] * l + p.solta * 0.3); o.scale.set(p.s[0] * um, p.s[1] * um, p.s[2] * um); o.updateMatrix(); refs[li].current?.setMatrixAt(i, o.matrix);
    c.set(p.tom < 0.3 ? "#FBF3DE" : p.tom < 0.7 ? "#F1E4C6" : "#E6D5B0"); refs[li].current?.setColorAt(i, c);
    o.scale.set((p.s[0] + 0.17) * um, (p.s[1] + 0.06) * um, (p.s[2] + 0.06) * um); o.updateMatrix(); cascas[li].current?.setMatrixAt(i, o.matrix);
  }); const r = refs[li].current, k = cascas[li].current; if (r) { r.instanceMatrix.needsUpdate = true; if (r.instanceColor) r.instanceColor.needsUpdate = true; } if (k) k.instanceMatrix.needsUpdate = true; }); });
  return (<group>{[0, 1].map((li) => <group key={li}><instancedMesh ref={cascas[li]} args={[g, m.tinta, PLACAS.length]} frustumCulled={false} /><instancedMesh ref={refs[li]} args={[g, m.cel, PLACAS.length]} frustumCulled={false} castShadow receiveShadow /></group>)}</group>);
};

// ---------- as moléculas: cadeias (hélices duplas de contas sépia) se montando e girando ----------
const CADEIAS = Array.from({ length: 7 }, (_, c) => ({ x: 0.55 + c * 0.62 + (hash(c, 21) - 0.5) * 0.2, z: (hash(c, 22) - 0.5) * 3.4, f: hash(c, 23) * 6, v: 0.5 + hash(c, 24), inc: (hash(c, 25) - 0.5) * 0.3 }));
const NC = 70;
export const Cadeias: React.FC<{ fresta: number; t: number; monta?: number; empurra?: number }> = ({ fresta, t, monta = 1, empurra = 0 }) => {
  const m = React.useMemo(() => ({ conta: new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.6 }), tinta: new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }) }), []), total = CADEIAS.length * NC * 2 * 2;
  const ref = React.useRef<THREE.InstancedMesh>(null), casca = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const o = new THREE.Object3D(), c = new THREE.Color(); let i = 0; [-1, 1].forEach((l) => CADEIAS.forEach((cd, ci) => { for (let s = 0; s < 2; s++) for (let j = 0; j < NC; j++) {
    const u = j / NC, y = -4.2 + u * 8.4, a = (y * Math.PI * 2) / 0.9 + t * cd.v * 1.6 + cd.f + s * Math.PI, vis = Math.min(1, Math.max(0, (monta * 1.25 - u * 0.9 - ci * 0.04) * 6)), rr = 0.115 * (0.8 + 0.4 * hash(j, ci + s * 9)) * vis;
    o.position.set(l * (fresta / 2 + cd.x + Math.cos(a) * 0.24 + empurra * Math.exp(-cd.x)), y + cd.inc * (y * 0.2), cd.z + Math.sin(a) * 0.24); o.rotation.set(0, 0, 0); o.scale.setScalar(rr); o.updateMatrix(); ref.current?.setMatrixAt(i, o.matrix);
    c.set(MOL[(j + ci + s) % 4]); ref.current?.setColorAt(i, c); o.scale.setScalar(rr * 1.22); o.updateMatrix(); casca.current?.setMatrixAt(i, o.matrix); i++;
  } })); if (ref.current) { ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; } if (casca.current) casca.current.instanceMatrix.needsUpdate = true; });
  return (<group><instancedMesh ref={casca} args={[bola(12), m.tinta, total]} frustumCulled={false} /><instancedMesh ref={ref} args={[bola(12), m.conta, total]} frustumCulled={false} castShadow /></group>);
};

// ---------- a nuvem de elétrons: camadas de névoa azul viradas para a câmera (densa, contínua, mais clara no centro) ----------
const VERT_NUVEM = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG_NUVEM = `uniform float uT; uniform float uS; uniform float uA; uniform float uClaro; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; varying vec2 vUv;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * nz(p); p = p * 2.03 + 7.1; a *= 0.5; } return v; }
void main(){ vec2 p = (vUv - 0.5) * 2.0; float r = length(p); float n = fbm(p * 2.4 + uS + vec2(uT * 0.16, -uT * 0.11)); float n2 = fbm(p * 5.0 - uS + vec2(-uT * 0.2, uT * 0.14));
  float rr = r * (0.74 + 0.62 * n); float d = 1.0 - smoothstep(0.04, 1.0, rr); float a = pow(d, 0.9) * uA * (0.86 + 0.28 * n2); a *= 1.0 - smoothstep(0.86, 1.0, r);
  vec3 c = mix(uC0, uC1, smoothstep(0.4, 0.92, d)); c = mix(c, uC2, smoothstep(0.72, 1.0, d) * uClaro); gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;
const _plano = { g: null as THREE.PlaneGeometry | null };
/** `forca` = densidade (0..1,5); `claro` = quanto o centro clareia; `cam` = a câmera da cena (as camadas olham para ela) */
export const Nuvem: React.FC<{ pos: Vec3; raio: number; cam: Cam; t: number; forca?: number; claro?: number; seed?: number; camadas?: number; chata?: boolean; sx?: number; sy?: number; tons?: [string, string, string] }> = ({ pos, raio, cam, t, forca = 1, claro = 1, seed = 1, camadas = 5, chata = false, sx = 1, sy = 1, tons }) => {
  const mats = React.useMemo(() => Array.from({ length: camadas }, (_, i) => new THREE.ShaderMaterial({ vertexShader: VERT_NUVEM, fragmentShader: FRAG_NUVEM, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uS: { value: seed * 13.7 + i * 5.3 }, uA: { value: 0.4 }, uClaro: { value: 1 }, uC0: { value: new THREE.Color(AZUL) }, uC1: { value: new THREE.Color(AZUL_L) }, uC2: { value: new THREE.Color(AZUL_C) } } })), [camadas, seed]);
  const q = React.useMemo(() => new THREE.Quaternion(), []), eixo = new THREE.Vector3(cam.pos[0] - pos[0], cam.pos[1] - pos[1], cam.pos[2] - pos[2]).normalize();
  if (chata) q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); else q.setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...pos), new THREE.Vector3(0, 1, 0)));
  if (forca <= 0.005) return null;
  _plano.g ??= new THREE.PlaneGeometry(2, 2);
  return (<group>{mats.map((m, i) => { m.uniforms.uT.value = t * (0.7 + 0.12 * i) + i; m.uniforms.uA.value = 0.5 * forca; m.uniforms.uClaro.value = claro; if (tons) { m.uniforms.uC0.value.set(tons[0]); m.uniforms.uC1.value.set(tons[1]); m.uniforms.uC2.value.set(tons[2]); } const d = chata ? 0 : (i - (camadas - 1) / 2) * raio * 0.22, s = raio * (1.12 - 0.05 * i); return <mesh key={i} geometry={_plano.g!} material={m} position={chata ? [pos[0], pos[1] + i * 0.004, pos[2]] : [pos[0] + eixo.x * d, pos[1] + eixo.y * d, pos[2] + eixo.z * d]} quaternion={q} scale={[s * sx, s * sy, 1]} renderOrder={10 + i} />; })}</group>);
};

// ---------- a mão 3D (só a mão, sem rosto): palma + quatro dedos de três falanges + polegar ----------
export type PoseMao = { curva: [number, number, number][]; abre: number; polegar: { rot: Vec3; curva: [number, number] }; pulso: number };
export const POSES: Record<"espalmada" | "apoiada" | "agarra", PoseMao> = {
  espalmada: { curva: [[0.05, 0.06, 0.04], [0.04, 0.05, 0.04], [0.05, 0.06, 0.04], [0.07, 0.08, 0.05]], abre: 0.13, polegar: { rot: [0, 0.75, -0.25], curva: [0.08, 0.1] }, pulso: -0.5 },
  apoiada: { curva: [[-0.12, 0.2, 0.1], [-0.14, 0.2, 0.1], [-0.12, 0.2, 0.1], [-0.1, 0.22, 0.1]], abre: 0.22, polegar: { rot: [0, 1.05, -0.25], curva: [0.05, 0.05] }, pulso: -1.25 },
  agarra: { curva: [[0.45, 0.7, 0.5], [0.45, 0.72, 0.5], [0.47, 0.74, 0.52], [0.5, 0.78, 0.55]], abre: 0.02, polegar: { rot: [-1.0, -0.2, 0], curva: [0.3, 0.5] }, pulso: -0.1 },
};
const texPeleMao = () => pinta("pele-mao", 512, 512, true, (g, r) => {
  g.fillStyle = PELE; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, q = 20 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, i % 2 ? "rgba(201,168,119,0.2)" : "rgba(246,231,202,0.4)"); gr.addColorStop(1, "rgba(201,168,119,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
});
const DEDOS_MAO: { x: number; c: number; r: number }[] = [{ x: -0.6, c: 1.32, r: 0.175 }, { x: -0.2, c: 1.48, r: 0.18 }, { x: 0.2, c: 1.38, r: 0.172 }, { x: 0.58, c: 1.08, r: 0.15 }];
export const Mao: React.FC<{ pose: PoseMao; pos?: Vec3; rot?: Vec3; esc?: number }> = ({ pose, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => {
  const m = React.useMemo(() => ({ pele: new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texPeleMao(), bumpMap: texFibraRelevo(), bumpScale: 0.12, roughness: 0.8 }), unha: new THREE.MeshStandardMaterial({ color: UNHA, roughness: 0.45 }), casca: matContorno(0.03, false, N.tinta) }), []);
  const cap = (r: number, c: number) => (_g[`cap${r.toFixed(3)}_${c.toFixed(3)}`] ??= (() => { const g = new THREE.CapsuleGeometry(r, c, 6, 14); g.rotateX(Math.PI / 2); g.translate(0, 0, -c / 2); return g; })());
  const Seg: React.FC<{ r: number; c: number; curva: number; abre?: number; children?: React.ReactNode; unha?: boolean }> = ({ r, c, curva, abre = 0, children, unha }) => (
    <group rotation={[-curva, abre, 0]}><mesh geometry={cap(r, c)} material={m.pele} castShadow receiveShadow /><mesh geometry={cap(r, c)} material={m.casca} />{unha ? <group position={[0, r * 0.72, -c * 0.72]} scale={[r * 0.78, r * 0.2, c * 0.5]}><mesh geometry={bola(16)} material={m.unha} /><mesh geometry={bola(16)} material={m.casca} /></group> : null}<group position={[0, 0, -c]}>{children}</group></group>
  );
  return (
    <group position={pos} rotation={rot} scale={esc}>
      <group position={[0, 0.2, 0]} scale={[0.92, 0.24, 0.98]}><mesh geometry={bola(32)} material={m.pele} castShadow receiveShadow /><mesh geometry={bola(32)} material={m.casca} /></group>
      <group position={[-0.5, 0.2, 0.35]} scale={[0.42, 0.25, 0.55]}><mesh geometry={bola(24)} material={m.pele} castShadow /><mesh geometry={bola(24)} material={m.casca} /></group>
      {DEDOS_MAO.map((d, i) => { const cv = pose.curva[i]; return (<group key={i} position={[d.x, 0.2, -0.82]}><Seg r={d.r} c={d.c * 0.44} curva={cv[0]} abre={-(i - 1.5) * pose.abre}><Seg r={d.r * 0.92} c={d.c * 0.31} curva={cv[1]}><Seg r={d.r * 0.84} c={d.c * 0.25} curva={cv[2]} unha /></Seg></Seg></group>); })}
      <group position={[-0.78, 0.2, 0.3]} rotation={pose.polegar.rot}><Seg r={0.2} c={0.62} curva={pose.polegar.curva[0]}><Seg r={0.18} c={0.5} curva={pose.polegar.curva[1]} unha /></Seg></group>
      <group position={[0, 0.22, 0.86]} rotation={[pose.pulso, 0, 0]}><group rotation={[0, Math.PI, 0]}><mesh geometry={cap(0.52, 5)} material={m.pele} scale={[1, 0.72, 1]} castShadow /><mesh geometry={cap(0.52, 5)} material={m.casca} scale={[1, 0.72, 1]} /></group></group>
    </group>
  );
};

// ---------- objetos da revelação: mesa de madeira, chão de pedra, copo ----------
const texMadeira = () => pinta("madeira", 1024, 1024, true, (g, r) => {
  g.fillStyle = "#D9C29A"; g.fillRect(0, 0, 1024, 1024);
  for (let t = 0; t < 5; t++) { g.fillStyle = t % 2 ? "#D2B98E" : "#DEC9A4"; g.fillRect(0, t * 205, 1024, 205); g.strokeStyle = N.tinta; g.globalAlpha = 0.55; g.lineWidth = 4; g.beginPath(); g.moveTo(0, t * 205); g.lineTo(1024, t * 205); g.stroke(); g.globalAlpha = 1; }
  for (let i = 0; i < 150; i++) { const y = r() * 1024, x = r() * 1024, l = 120 + r() * 420; g.strokeStyle = r() > 0.5 ? "#B99B6A" : "#EBDAB8"; g.globalAlpha = 0.5; g.lineWidth = 1.5 + r() * 2.5; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 12, x + l * 0.7, y + (r() - 0.5) * 12, x + l, y + (r() - 0.5) * 8); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = r() * 1024, y = r() * 1024; for (let k = 1; k < 5; k++) { g.strokeStyle = "#A98958"; g.globalAlpha = 0.5; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, k * 9, k * 4, 0, 0, 7); g.stroke(); } }
  g.globalAlpha = 1;
});
const texPedra = () => pinta("pedra", 1024, 1024, true, (g, r) => {
  g.fillStyle = "#DDD2BA"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "#C9BDA2" : "#EAE1CC"; g.globalAlpha = 0.5; g.fillRect(r() * 1024, r() * 1024, 3 + r() * 8, 3 + r() * 8); }
  g.globalAlpha = 0.7; g.strokeStyle = N.tinta; g.lineWidth = 5; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.stroke(); g.beginPath(); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke(); }
  g.globalAlpha = 1;
});
/** tampo no plano y = 0: "madeira" (tábuas com veios) ou "pedra" (piso de lajotas) */
export const Tampo: React.FC<{ tipo: "madeira" | "pedra"; tam?: number; grosso?: number }> = ({ tipo, tam = 40, grosso = 0.5 }) => {
  const m = React.useMemo(() => { const t = (tipo === "madeira" ? texMadeira() : texPedra()).clone(); t.needsUpdate = true; t.repeat.set(tam / 8, tam / 8); return { topo: new THREE.MeshStandardMaterial({ map: t, bumpMap: texFibraRelevo(), bumpScale: 0.2, roughness: 0.9 }), casca: matContorno(0.05, false, N.tinta) }; }, [tipo, tam]);
  const g = React.useMemo(() => new THREE.BoxGeometry(tam, grosso, tam), [tam, grosso]);
  return (<group position={[0, -grosso / 2, 0]}><mesh geometry={g} material={m.topo} receiveShadow /><mesh geometry={g} material={m.casca} /></group>);
};
/** copo de vidro claro com chá (nada azul): em pé, base em y = 0 */
export const Copo: React.FC<{ pos?: Vec3; raio?: number; alt?: number }> = ({ pos = [0, 0, 0], raio = 0.54, alt = 2.2 }) => {
  const g = React.useMemo(() => ({ corpo: new THREE.CylinderGeometry(raio, raio * 0.86, alt, 40, 1, true), cha: new THREE.CylinderGeometry(raio * 0.92, raio * 0.82, alt * 0.6, 40), aro: new THREE.TorusGeometry(raio, 0.035, 8, 48), fundo: new THREE.CylinderGeometry(raio * 0.86, raio * 0.86, 0.1, 40) }), [raio, alt]);
  const m = React.useMemo(() => ({ vidro: new THREE.MeshStandardMaterial({ color: "#F6F2E6", transparent: true, opacity: 0.34, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }), cha: new THREE.MeshStandardMaterial({ color: "#C9A46A", transparent: true, opacity: 0.85, roughness: 0.3 }), tinta: new THREE.MeshBasicMaterial({ color: N.tinta }), fundo: new THREE.MeshBasicMaterial({ color: "#EFE7D2", side: THREE.BackSide }), casca: matContorno(0.03, false, N.tinta) }), []);
  return (<group position={pos}><mesh geometry={g.corpo} material={m.fundo} position={[0, alt / 2, 0]} scale={[0.985, 1, 0.985]} /><mesh geometry={g.cha} material={m.cha} position={[0, alt * 0.32, 0]} /><mesh geometry={g.fundo} material={m.vidro} position={[0, 0.05, 0]} /><mesh geometry={g.corpo} material={m.casca} position={[0, alt / 2, 0]} /><mesh geometry={g.corpo} material={m.vidro} position={[0, alt / 2, 0]} /><mesh geometry={g.aro} material={m.tinta} rotation={[Math.PI / 2, 0, 0]} position={[0, alt, 0]} /><mesh geometry={g.aro} material={m.tinta} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[0.86, 0.86, 1]} /></group>);
};

// ---------- escala do átomo: a rede de contas (os outros átomos), a bolinha dura que se desfaz, as nuvens ao fundo ----------
/** posições dos outros átomos do dedo, relativas ao átomo-herói (que fica virado para a fresta); −x = para dentro do dedo */
export const REDE: { p: Vec3; k: number }[] = (() => { const out: { p: Vec3; k: number }[] = []; ([[0.75, 0, 0, 0], [3.3, 0.4, -0.8, 1], [5.9, -0.3, -1.7, 2.2]] as number[][]).forEach(([ax, dy, dz, f], c) => { for (let s = 0; s < 2; s++) for (let j = -11; j <= 11; j++) { const y = j * 0.95, a = y * 1.3 + s * Math.PI + f; if (Math.hypot(-ax + 0.75 * Math.cos(a), y + dy) < 1.3) continue; out.push({ p: [-ax + 0.75 * Math.cos(a), y + dy, dz + 0.75 * Math.sin(a)], k: c * 100 + s * 50 + j + 11 }); } }); return out; })();
export const COR_CONTA = "#B49F78";
/** contas sépia dos dois dedos (o herói da esquerda fica de fora: é desenhado à parte); `palido` 0..1 desbota as contas */
export const Contas: React.FC<{ dx: number; palido?: number; heroiDir?: boolean; raio?: number; t?: number }> = ({ dx, palido = 0, heroiDir = true, raio = 0.45, t = 0 }) => {
  const m = React.useMemo(() => ({ conta: new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.55 }), tinta: new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }) }), []), total = REDE.length * 2 + 1;
  const ref = React.useRef<THREE.InstancedMesh>(null), casca = React.useRef<THREE.InstancedMesh>(null);
  m.tinta.color.set(N.tinta).lerp(new THREE.Color("#C2B292"), palido);
  React.useLayoutEffect(() => { const o = new THREE.Object3D(), c = new THREE.Color(), pal = new THREE.Color("#E6DABD"); let i = 0;
    const poe = (x: number, y: number, z: number, k: number, r: number) => { o.position.set(x, y + 0.04 * Math.sin(t * 1.3 + k), z); o.scale.setScalar(r); o.updateMatrix(); ref.current?.setMatrixAt(i, o.matrix); c.set(MOL[k % 4]).lerp(pal, palido); ref.current?.setColorAt(i, c); o.scale.setScalar(r * 1.045); o.updateMatrix(); casca.current?.setMatrixAt(i, o.matrix); i++; };
    REDE.forEach((b) => { poe(-dx + b.p[0], b.p[1], b.p[2], b.k, raio); poe(dx - b.p[0], -b.p[1], b.p[2], b.k + 1, raio); }); poe(dx, 0, 0, 1, heroiDir ? raio : 0);
    if (ref.current) { ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; } if (casca.current) casca.current.instanceMatrix.needsUpdate = true; });
  return (<group><instancedMesh ref={casca} args={[bola(24), m.tinta, total]} frustumCulled={false} /><instancedMesh ref={ref} args={[bola(24), m.conta, total]} frustumCulled={false} castShadow receiveShadow /></group>);
};
const texBorrao = () => pinta("borrao", 256, 256, true, (g, r) => {
  g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 30; i++) { const a = r() * 6.283, d = r() * 44, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, q = 44 + r() * 38, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, "rgba(60,128,255,0.2)"); gr.addColorStop(1, "rgba(31,107,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 62); gr.addColorStop(0, "rgba(200,222,255,0.55)"); gr.addColorStop(1, "rgba(169,204,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** os outros átomos dos dois dedos como nuvens azuis borradas (mais fracas que as duas da frente) */
export const RedeNuvens: React.FC<{ dx: number; t: number; op?: number; tam?: number }> = ({ dx, t, op = 0.32, tam = 2.3 }) => {
  const m = React.useMemo(() => new THREE.MeshBasicMaterial({ map: texBorrao(), transparent: true, depthWrite: false, opacity: 1 }), []), total = REDE.length * 2;
  const ref = React.useRef<THREE.InstancedMesh>(null); m.opacity = op; _plano.g ??= new THREE.PlaneGeometry(2, 2);
  React.useLayoutEffect(() => { const o = new THREE.Object3D(); let i = 0; const ord = [...REDE].sort((a, b) => a.p[2] - b.p[2]);
    ord.forEach((b) => [-1, 1].forEach((l) => { const s = (tam / 2) * (0.9 + 0.2 * hash(b.k, 5)) * (1 + 0.05 * Math.sin(t * 1.7 + b.k)); o.position.set(l * (dx - b.p[0]), -l * b.p[1], b.p[2]); o.rotation.set(0, 0, hash(b.k, 3) * 6 + t * 0.25 * (hash(b.k, 4) - 0.5)); o.scale.set(s, s, 1); o.updateMatrix(); ref.current?.setMatrixAt(i++, o.matrix); }));
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[_plano.g!, m, total]} frustumCulled={false} renderOrder={5} />;
};
/** a ideia errada: uma bolinha dura (sépia, lisa, com contorno). `racha` 0..1 abre as trincas; `cai` = segundos desde que começou a se desfazer (< 0 = inteira) */
const CACOS = (() => { const out: { g: THREE.BufferGeometry; n: Vec3; k: number }[] = [], nT = 4, nP = 6; for (let a = 0; a < nT; a++) for (let b = 0; b < nP; b++) { const t0 = (a / nT) * Math.PI, t1 = ((a + 1) / nT) * Math.PI, off = a * 0.5, p0 = (b / nP) * Math.PI * 2 + off, tm = (t0 + t1) / 2, pm = p0 + Math.PI / nP; out.push({ g: null as unknown as THREE.BufferGeometry, n: [-Math.cos(pm) * Math.sin(tm), Math.cos(tm), Math.sin(pm) * Math.sin(tm)], k: a * 10 + b }); (out[out.length - 1] as { g: THREE.BufferGeometry }).g = new THREE.SphereGeometry(1, 10, 8, p0, (Math.PI * 2) / nP, t0, t1 - t0); } return out; });
let _cacos: ReturnType<typeof CACOS> | null = null;
export const BolaDura: React.FC<{ pos: Vec3; raio?: number; racha?: number; cai?: number }> = ({ pos, raio = 0.45, racha = 0, cai = -1 }) => {
  const m = React.useMemo(() => ({ fora: new THREE.MeshStandardMaterial({ color: COR_CONTA, roughness: 0.3 }), dentro: new THREE.MeshBasicMaterial({ color: "#4A3A28", side: THREE.BackSide }), casca: new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }) }), []);
  _cacos ??= CACOS(); const tau = Math.max(0, cai);
  if (tau > 0.8) return null;
  return (
    <group position={pos} scale={raio}>
      {cai < 0 ? <mesh geometry={bola(24)} material={m.casca} scale={1.045} /> : null}
      {_cacos.map((c) => { const h1 = hash(c.k, 1), h2 = hash(c.k, 2), h3 = hash(c.k, 3), d = 0.045 * racha + tau * (1.1 + 1.4 * h1), s = 1 - Math.min(1, Math.max(0, (tau - 0.3 - 0.2 * h2) / 0.3)), ar = 0.07 * racha + tau * 5;
        return (<group key={c.k} position={[c.n[0] * d, c.n[1] * d - 9 * tau * tau * (0.6 + 0.8 * h3), c.n[2] * d]} rotation={[(h1 - 0.5) * ar, (h2 - 0.5) * ar, (h3 - 0.5) * ar]} scale={s}><mesh geometry={c.g} material={m.fora} castShadow /><mesh geometry={c.g} material={m.dentro} scale={0.97} /></group>); })}
    </group>
  );
};
export { bola, mix };
