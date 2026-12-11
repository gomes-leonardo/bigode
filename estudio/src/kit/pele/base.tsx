// Kit "pele" (Short pelo encravado): cores reservadas, a CENA MACRO (luz quente, fundo transparente para o azulejo
// desfocado em CSS por trás), o BLOCO DE PELE EM CORTE (epiderme pêssego por cima, derme rosa-claro, poros; a frente é o
// corte transversal; o topo afunda em COVINHA, incha em CAROÇO e estica em CONE; tintas coral/menta por região), o PELO
// (tubo escuro #2A1C12 de raio variável ao longo de um caminho: sobe, curva como anzol, desce e fura a pele; a ponta em
// BISEL é afiada de um lado só), o FOLÍCULO de vidro com a raiz escura, a LÂMINA de vidro azul-céu, a PINÇA metálica, o
// INSTRUMENTO fino, as ONDAS DE CALOR, setas, o CÍRCULO manteiga, a LUPA e o BANHEIRO DE MAQUETE (azulejo azul-petróleo
// #1E3A4A, banheira bege, luz quente de teto). Metros. Tudo é função fechada do quadro: nada guarda estado entre quadros.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CenaB, G, bola, c01, hash, mat, mix, mixCor, pinta, quatCam, type CenaBP } from "../banho/base";
import type { Cam } from "../nanquim3d";
import type { Vec3 } from "../Planeta3D";

export const CP = {
  pessego: "#F3C9A8", pessegoF: "#D9A07C", pessegoL: "#FBE0C9", // epiderme saudável
  derme: "#F4C4CC", dermeF: "#DE97A6", dermeL: "#FADDE2", // derme
  pelo: "#2A1C12", raiz: "#1A100A", // o pelo e a raiz
  coral: "#FF7A66", coralL: "#FFC2B4", coralF: "#E2563F", // dor, irritação, alerta
  menta: "#5FE0B6", mentaF: "#2FB88C", // ok, direção certa, cura
  ceu: "#9ED6F7", ceuL: "#D8EFFC", ceuF: "#5DB4EA", // lâmina de vidro e brilhos de borda
  petroleo: "#1E3A4A", petroleoL: "#2D5568", petroleoF: "#12252F", rejunte: "#0E1C24", // azulejo
  perola: "#F3F6FD", mant: "#F7DC72", mantL: "#FFF1B8", // brilhos e destaques
  creme: "#F3E6CF", bege: "#E9DCC4", begeF: "#C9B596", metal: "#C9D0DA", metalF: "#8C96A4", traco: "#2A1C12",
} as const;
/** períodos (s) que dividem os 1590 quadros do vídeo (a 60 fps): 10, 15, 30, 53, 106, 159, 265, 318, 530 quadros */
export const PER = { p30: 0.5, p53: 53 / 60, p106: 106 / 60, p159: 159 / 60, p265: 265 / 60, p318: 318 / 60, p530: 530 / 60 } as const;
export const onda = (t: number, per: number, fase = 0) => Math.sin((2 * Math.PI * t) / per + fase);
export const caixa = (w: number, h: number, d: number, rr = 0.2, seg = 4) => G(`pcx${w}_${h}_${d}_${rr}_${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(w, h, d) * rr));
export const cil = (r0: number, r1: number, h: number, n = 32, aberto = false) => G(`pcil${r0}_${r1}_${h}_${n}_${aberto}`, () => new THREE.CylinderGeometry(r0, r1, h, n, 1, aberto));

// ---------- materiais ----------
/** casca de vidro transparente barata (folículo, lâmina, lupa) */
export const matVidro = (cor: string = CP.ceu, op = 0.34, k = "") => mat(`pVidro${cor}${op}${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0, depthWrite: false, side: THREE.DoubleSide, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: 0.14 }));
/** material com emissivo ajustável por quadro (um por `k`) */
export const matE = (k: string, cor: string, base: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`pE${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0, roughness: 0.3, clearcoat: 0.6, ...base })) as THREE.MeshPhysicalMaterial;
export const acende = <T extends THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>(m: T, i: number, emis?: string, cor?: string, op?: number): T => { m.emissiveIntensity = i; if (emis) m.emissive.set(emis); if (cor) m.color.set(cor); if (op !== undefined) m.opacity = op; return m; };
export const matMetal = () => mat("pMetal", () => new THREE.MeshPhysicalMaterial({ color: CP.metal, metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF") }));
export const matPelo = () => mat("pPelo", () => new THREE.MeshPhysicalMaterial({ color: CP.pelo, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.5, sheenColor: new THREE.Color("#8A6A52") }));
/** brilho macio (sprite aditivo com gradiente radial) */
const texHalo = () => pinta("haloP", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.55)"); r.addColorStop(0.6, "rgba(255,255,255,0.14)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const Halo3D: React.FC<{ p: Vec3; r: number; cor: string; a: number; k: string }> = ({ p, r, cor, a, k }) => {
  if (a <= 0.003 || r <= 0) return null;
  const m = mat(`haloP${k}`, () => new THREE.SpriteMaterial({ map: texHalo(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })) as THREE.SpriteMaterial;
  m.color.set(cor); m.opacity = Math.min(1, a);
  return <sprite position={p} scale={[2 * r, 2 * r, 1]} material={m} renderOrder={20} />;
};

// ---------- a cena ----------
/** CenaB com luz quente de banheiro e fundo transparente (o azulejo desfocado vem de trás, em CSS) */
export const CenaPele: React.FC<CenaBP & { quente?: number }> = ({ quente = 1, ...p }) => (
  <CenaB corChave={mixCor("#FFF4E0", "#FFE2B0", quente)} hemi={["#FFF1DC", "#2A3E48"]} corAmb="#FFE9D6" corRim={CP.ceuL} fundo={null} {...p} />
);

// =====================================================================================================================
// BLOCO DE PELE EM CORTE: topo em grade (x ∈ ±w/2, z ∈ [−d, 0]) com relevo; a FRENTE (z = 0) é o corte transversal com a
// epiderme pêssego (espessura `ep`) e a derme rosa até `prof`. Relevo = soma de gaussianas (h > 0 caroço/cone, h < 0
// covinha); tintas = cores por região (gaussiana) no topo e no corte.
// =====================================================================================================================
export type Relevo = { x: number; z?: number; r: number; h: number; rz?: number };
export type Tinta = { x: number; z?: number; r: number; cor: string; k: number; corte?: boolean };
export type BlocoP = { p?: Vec3; w?: number; d?: number; ep?: number; prof?: number; relevo?: Relevo[]; tintas?: Tinta[]; brilho?: number; chave: string; nx?: number; poros?: boolean; base?: string; derme?: string };
const altura = (x: number, z: number, rel: Relevo[]) => rel.reduce((s, q) => s + q.h * Math.exp(-((x - q.x) ** 2) / (q.r * q.r) - ((z - (q.z ?? 0)) ** 2) / ((q.rz ?? q.r) ** 2)), 0);
const texPoros = () => pinta("porosPele", 512, 512, (g, r) => {
  g.fillStyle = "#B4B4B4"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(150,150,150,0.6)"; g.lineWidth = 1.5;
  for (let i = 0; i < 22; i++) { const y0 = r() * 512, a = (r() - 0.5) * 0.8; g.beginPath(); for (let x = -20; x < 540; x += 16) { const y = y0 + x * a + 4 * Math.sin(x * 0.05 + i); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 520; i++) { const x = r() * 512, y = r() * 512, q = 0.8 + r() * 2.4; g.fillStyle = r() > 0.35 ? "#6A6A6A" : "#E4E4E4"; g.beginPath(); g.arc(x, y, q, 0, 6.283); g.fill(); }
}, { rep: true, cor: false });
export const BlocoPele: React.FC<BlocoP> = ({ p = [0, 0, 0], w = 1.2, d = 0.6, ep = 0.035, prof = 0.26, relevo = [], tintas = [], brilho = 0, chave, nx = 150, poros = true, base = CP.pessego, derme = CP.derme }) => {
  const nz = Math.max(24, Math.round((nx * d) / w)), ny = 34;
  const kr = relevo.map((q) => `${q.x.toFixed(4)},${(q.z ?? 0).toFixed(4)},${q.r.toFixed(4)},${q.h.toFixed(5)},${(q.rz ?? q.r).toFixed(4)}`).join(";");
  const kt = tintas.map((q) => `${q.x.toFixed(4)},${(q.z ?? 0).toFixed(3)},${q.r.toFixed(4)},${q.cor},${q.k.toFixed(3)},${q.corte ? 1 : 0}`).join(";");
  const geo = React.useMemo(() => {
    const cB = new THREE.Color(base), cD = new THREE.Color(derme), cDF = new THREE.Color(CP.dermeF), cBF = new THREE.Color(CP.pessegoF), q = new THREE.Color(), tc = tintas.map((t) => new THREE.Color(t.cor));
    const pinte = (x: number, z: number, c: THREE.Color, corte: boolean) => { tintas.forEach((t, i) => { if (corte && t.corte === false) return; const r2 = (x - t.x) ** 2 + (z - (t.z ?? 0)) ** 2, k = t.k * Math.exp(-r2 / (t.r * t.r)); c.lerp(tc[i], c01(k)); }); };
    // topo
    const pT: number[] = [], cT: number[] = [], uT: number[] = [], iT: number[] = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * w, z = -d + (j / nz) * d, y = altura(x, z, relevo);
      pT.push(x, y, z); uT.push(x * 3.2, z * 3.2);
      q.copy(cB); pinte(x, z, q, false); cT.push(q.r, q.g, q.b);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b2 = a + nx + 1; iT.push(a, b2, a + 1, b2, b2 + 1, a + 1); }
    const gT = new THREE.BufferGeometry(); gT.setAttribute("position", new THREE.Float32BufferAttribute(pT, 3)); gT.setAttribute("color", new THREE.Float32BufferAttribute(cT, 3)); gT.setAttribute("uv", new THREE.Float32BufferAttribute(uT, 2)); gT.setIndex(iT); gT.computeVertexNormals();
    // corte (frente, z = 0): do perfil do topo até −prof
    const pF: number[] = [], cF: number[] = [], iF: number[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * w, yt = altura(x, 0, relevo), v = j / ny, prof0 = ep * 1.6, y = v < 0.3 ? yt - (v / 0.3) * prof0 : yt - prof0 - ((v - 0.3) / 0.7) * (prof - prof0 + yt), dd = yt - y;
      pF.push(x, y, 0);
      const kE = c01((dd - ep) / (ep * 0.18) + 0.5); q.copy(cBF).lerp(cB, c01(1 - dd / ep) * 0.7).lerp(cD, kE).lerp(cDF, c01((dd - ep) / prof) * 0.55);
      if (Math.abs(dd - ep) < ep * 0.09) q.lerp(cBF, 0.35);
      pinte(x, 0, q, true); cF.push(q.r, q.g, q.b);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b2 = a + nx + 1; iF.push(a, a + 1, b2, a + 1, b2 + 1, b2); }
    const gF = new THREE.BufferGeometry(); gF.setAttribute("position", new THREE.Float32BufferAttribute(pF, 3)); gF.setAttribute("color", new THREE.Float32BufferAttribute(cF, 3)); gF.setIndex(iF); gF.computeVertexNormals();
    return { gT, gF };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, w, d, ep, prof, kr, kt, nx, base, derme]);
  React.useEffect(() => () => { geo.gT.dispose(); geo.gF.dispose(); }, [geo]);
  const mT = mat(`peleTopo${poros}`, () => { const b = texPoros().clone(); b.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, bumpMap: poros ? b : null, bumpScale: 0.9, clearcoat: 0.35, clearcoatRoughness: 0.3, sheen: 0.5, sheenColor: new THREE.Color("#FFE6D2"), emissive: new THREE.Color(CP.coral), emissiveIntensity: 0 }); }) as THREE.MeshPhysicalMaterial;
  mT.emissiveIntensity = 0.12 * brilho;
  const mF = mat("peleCorte", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }));
  return (<group position={p}>
    <mesh geometry={geo.gT} material={mT} receiveShadow castShadow />
    <mesh geometry={geo.gF} material={mF} receiveShadow />
    <mesh geometry={caixa(w * 0.999, prof - 0.03, d * 0.999, 0.02, 2)} material={mat("peleLado", () => new THREE.MeshStandardMaterial({ color: CP.dermeF, roughness: 0.7 }))} position={[0, -0.03 - (prof - 0.03) / 2 + 0.0005, -d / 2 - 0.0008]} />
  </group>);
};
/** altura do topo da pele (para pousar coisas): mesma soma de gaussianas */
export const alturaPele = altura;

// =====================================================================================================================
// O PELO: tubo de raio variável ao longo de um caminho (polilinha suavizada); a ponta em BISEL afina por 4 raios com o
// centro indo para um lado (um lado reto, o outro inclinado = afiada). `ate` corta o caminho (crescimento).
// =====================================================================================================================
/** caminho do pelo: sobe L1 da raiz, curva em arco de raio R por `th` rad (0 = reto, π = virado para baixo), desce Ld.
 *  `dir` = +1 curva para +x, −1 para −x. Devolve pontos a cada ~`passo` m. */
export const caminhoPelo = (o: { raiz: Vec3; L1: number; R?: number; th?: number; Ld?: number; dir?: number; passo?: number; inclina?: number }): Vec3[] => {
  const { raiz, L1, R = 0.06, th = 0, Ld = 0, dir = 1, passo = 0.003, inclina = 0 } = o;
  const pts: Vec3[] = [], ux = Math.sin(inclina), uy = Math.cos(inclina);
  const n1 = Math.max(2, Math.ceil(L1 / passo)); for (let i = 0; i <= n1; i++) { const s = (i / n1) * L1; pts.push([raiz[0] + dir * ux * s, raiz[1] + uy * s, raiz[2]]); }
  const topo = pts[pts.length - 1], a0 = Math.PI / 2 + inclina;
  if (th > 1e-4) {
    // centro do arco à direita (dir) do eixo; ângulo vai de a0+π/2 (lado do eixo)… girando no sentido de dir
    const cx = topo[0] + dir * R * Math.cos(a0 - Math.PI / 2), cy = topo[1] + R * Math.sin(a0 - Math.PI / 2);
    const aIni = Math.atan2(topo[1] - cy, (topo[0] - cx) * dir), n2 = Math.max(2, Math.ceil((R * th) / passo));
    for (let i = 1; i <= n2; i++) { const a = aIni - (i / n2) * th; pts.push([cx + dir * R * Math.cos(a), cy + R * Math.sin(a), raiz[2]]); }
    if (Ld > 1e-4) { const a = aIni - th, tx = dir * Math.sin(a), ty = -Math.cos(a), last = pts[pts.length - 1], n3 = Math.max(2, Math.ceil(Ld / passo)); for (let i = 1; i <= n3; i++) { const s = (i / n3) * Ld; pts.push([last[0] + tx * s, last[1] + ty * s, raiz[2]]); } }
  } else if (Ld > 1e-4) { const n3 = Math.max(2, Math.ceil(Ld / passo)); for (let i = 1; i <= n3; i++) { const s = (i / n3) * Ld; pts.push([topo[0] + dir * ux * s, topo[1] + uy * s, raiz[2]]); } }
  return pts;
};
/** comprimento de uma polilinha */
export const comprimento = (pts: Vec3[]) => pts.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], q[2] - pts[i - 1][2]) : 0), 0);
/** recorta a polilinha no comprimento `L` (devolve também o ponto e a direção na ponta) */
export const recorta = (pts: Vec3[], L: number): Vec3[] => {
  const out: Vec3[] = [pts[0]]; let s = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b2 = pts[i], dl = Math.hypot(b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]); if (s + dl >= L) { const k = (L - s) / (dl || 1); out.push([mix(a[0], b2[0], k), mix(a[1], b2[1], k), mix(a[2], b2[2], k)]); return out; } s += dl; out.push(b2); }
  return out;
};
/** ponto a uma fração `u` (0–1) do comprimento */
export const pontoEm = (pts: Vec3[], u: number): Vec3 => { const L = comprimento(pts), r = recorta(pts, Math.max(1e-6, c01(u) * L)); return r[r.length - 1]; };
/** tubo de raio variável `r(u)` (u 0→1) ao longo dos pontos; `lado` = direção (no plano normal) para onde vai o bisel */
const tuboVar = (pts: Vec3[], r: (u: number) => number, desl: (u: number) => number, radial = 14) => {
  const n = pts.length, P = pts.map((q) => new THREE.Vector3(...q)), T: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) T.push(P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize());
  // quadro paralelo: normal inicial perpendicular a T0 e o mais próximo de +z
  let N = new THREE.Vector3(0, 0, 1).sub(T[0].clone().multiplyScalar(T[0].z)).normalize(); if (N.lengthSq() < 1e-6) N = new THREE.Vector3(1, 0, 0);
  const Ns: THREE.Vector3[] = [N.clone()];
  for (let i = 1; i < n; i++) { const ax = new THREE.Vector3().crossVectors(T[i - 1], T[i]), sn = ax.length(); if (sn > 1e-8) { ax.normalize(); const ang = Math.acos(Math.min(1, Math.max(-1, T[i - 1].dot(T[i])))); N = N.clone().applyAxisAngle(ax, ang); } Ns.push(N.clone()); }
  const L: number[] = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); const Lt = L[n - 1] || 1;
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = L[i] / Lt, rr = r(u), Bn = new THREE.Vector3().crossVectors(T[i], Ns[i]).normalize(), c = P[i].clone().add(Bn.clone().multiplyScalar(desl(u)));
    for (let k = 0; k <= radial; k++) { const a = (k / radial) * Math.PI * 2, d = Ns[i].clone().multiplyScalar(Math.cos(a)).add(Bn.clone().multiplyScalar(Math.sin(a))); pos.push(c.x + d.x * rr, c.y + d.y * rr, c.z + d.z * rr); nor.push(d.x, d.y, d.z); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < radial; k++) { const a = i * (radial + 1) + k, b2 = a + radial + 1; idx.push(a, b2, a + 1, b2, b2 + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
};
export type PeloP = { pts: Vec3[]; r?: number; bisel?: boolean; chave: string; brilho?: number; luz?: number; cor?: string; ate?: number };
/** o pelo: `ate` (0–1) = quanto do caminho aparece (cresce da raiz); `luz` (0–1) = a gotinha de luz que percorre o fio */
export const Pelo: React.FC<PeloP> = ({ pts: pts0, r = 0.006, bisel = true, chave, brilho = 0, luz = -1, cor = CP.pelo, ate = 1 }) => {
  const Ltot = comprimento(pts0), pts = ate >= 0.9999 ? pts0 : recorta(pts0, Math.max(r * 2, Ltot * c01(ate)));
  const k = `${chave}_${pts.length}_${pts[pts.length - 1].map((v) => v.toFixed(4)).join(",")}_${pts[Math.floor(pts.length / 2)].map((v) => v.toFixed(4)).join(",")}_${r}_${bisel}`;
  const geo = React.useMemo(() => {
    const L = comprimento(pts), fb = Math.min(0.45, (4.5 * r) / (L || 1));
    const raio = (u: number) => { const base = r * (1 + 0.25 * Math.exp(-u * 30)); if (u < 1 - fb) return base; const x = (u - (1 - fb)) / fb; return bisel ? base * Math.max(0.0, 1 - x) : base * Math.max(0.05, 1 - x * x); };
    const desl = (u: number) => { if (!bisel || u < 1 - fb) return 0; const x = (u - (1 - fb)) / fb; return r * x * 0.98; };
    return tuboVar(pts, raio, desl, 16);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  React.useEffect(() => () => geo.dispose(), [geo]);
  const m = brilho > 0.002 || cor !== CP.pelo ? acende(matE(`pelo${chave}`, cor, { roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }), 0.6 * brilho, CP.coral, cor) : matPelo();
  const gl = luz >= 0 && luz <= 1 ? pontoEm(pts0, luz) : null;
  return (<group>
    <mesh geometry={geo} material={m} castShadow />
    {gl ? <Halo3D p={gl} r={r * 5} cor={CP.mantL} a={0.95 * Math.sin(Math.PI * luz)} k={`luz${chave}`} /> : null}
  </group>);
};
/** pedaço solto de pelo (reto, com as duas pontas cortadas) */
export const PedacoPelo: React.FC<{ p: Vec3; L: number; r?: number; rot: Vec3; s?: number }> = ({ p, L, r = 0.006, rot, s = 1 }) => s <= 0.001 ? null : (
  <mesh position={p} rotation={rot} scale={s} geometry={cil(r, r, L, 16)} material={matPelo()} castShadow />
);

// ---------- folículo de vidro + raiz ----------
/** tubo de vidro do folículo (de `y0` até o topo da pele), meio embutido no corte; a raiz escura no fundo (bulbo) */
export const Foliculo: React.FC<{ x: number; y0: number; z?: number; r?: number; brilho?: number; k: string }> = ({ x, y0, z = 0.004, r = 0.016, brilho = 0, k }) => {
  const h = -y0 + 0.006;
  return (<group position={[x, y0 + h / 2, z]}>
    <mesh geometry={cil(r, r * 1.1, h, 32, true)} material={matVidro(CP.ceuL, 0.3, "fol")} renderOrder={6} />
    <mesh geometry={bola(28)} material={acende(matE(`raiz${k}`, CP.raiz, { roughness: 0.35, clearcoat: 1 }), 0.9 * brilho, CP.mant)} position={[0, -h / 2 + r * 0.55, 0]} scale={[r * 0.85, r * 1.15, r * 0.85]} castShadow />
    <Halo3D p={[0, -h / 2 + r * 0.6, 0.01]} r={r * 3.2} cor={CP.mant} a={0.7 * brilho} k={`raizH${k}`} />
  </group>);
};

// ---------- lâmina, pinça, instrumento ----------
/** lâmina de vidro azul-céu (placa fina com o fio pérola na borda de baixo); comprimento ao longo de x */
export const Lamina: React.FC<{ p: Vec3; rot?: Vec3; s?: number; brilho?: number }> = ({ p, rot = [0, 0, 0], s = 1, brilho = 0 }) => s <= 0.001 ? null : (<group position={p} rotation={rot} scale={s}>
  <mesh geometry={caixa(0.34, 0.11, 0.008, 0.3, 3)} material={matVidro(CP.ceu, 0.55, "lam")} position={[0, 0.055, 0]} renderOrder={7} />
  <mesh geometry={cil(0.0025, 0.0025, 0.34, 10)} rotation={[0, 0, Math.PI / 2]} material={acende(matE("fioLam", CP.perola, { roughness: 0.1, clearcoat: 1 }), 0.5 + 0.8 * brilho, CP.ceuL)} />
  <mesh geometry={caixa(0.36, 0.03, 0.016, 0.4, 3)} material={matMetal()} position={[0, 0.115, 0]} castShadow />
</group>);
/** barbeador (cabo + cabeça com a lâmina azul-céu), para o banheiro: o cabo ao longo de y */
export const Barbeador: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => s <= 0.001 ? null : (<group position={p} rotation={rot} scale={s}>
  <mesh geometry={cil(0.012, 0.014, 0.2, 16)} material={matE("cabo", CP.ceuF, { roughness: 0.3, clearcoat: 1 })} position={[0, 0.1, 0]} castShadow />
  <mesh geometry={caixa(0.11, 0.03, 0.035, 0.35, 3)} material={matMetal()} position={[0, 0.215, 0]} castShadow />
  <mesh geometry={caixa(0.1, 0.012, 0.02, 0.3, 2)} material={matVidro(CP.ceu, 0.7, "barbL")} position={[0, 0.2, 0.02]} />
</group>);
/** pinça: dois braços metálicos do eixo (em cima, y = L) até as pontas (y = 0); `abre` 0–1 = a distância entre as pontas */
export const Pinca: React.FC<{ p: Vec3; rot?: Vec3; s?: number; abre?: number; L?: number }> = ({ p, rot = [0, 0, 0], s = 1, abre = 0.6, L = 0.32 }) => {
  if (s <= 0.001) return null;
  const a = Math.atan2(0.012 + 0.03 * abre, L);
  return (<group position={p} rotation={rot} scale={s}>
    {[-1, 1].map((q) => (<group key={q} position={[0, L, 0]} rotation={[0, 0, q * a]}>
      <mesh geometry={caixa(0.012, L, 0.01, 0.3, 2)} material={matMetal()} position={[0, -L / 2, 0]} castShadow />
      <mesh geometry={cil(0.0015, 0.006, 0.03, 10)} material={matMetal()} position={[0, -L - 0.006, 0]} castShadow />
    </group>))}
    <mesh geometry={caixa(0.03, 0.02, 0.014, 0.4, 2)} material={matMetal()} position={[0, L, 0]} castShadow />
  </group>);
};
/** instrumento fino de ponta sutil (agulha levemente curva na ponta), ao longo de −x a partir de `p` (a ponta em `p`) */
export const Instrumento: React.FC<{ p: Vec3; rot?: Vec3; s?: number; brilho?: number }> = ({ p, rot = [0, 0, 0], s = 1, brilho = 0 }) => s <= 0.001 ? null : (<group position={p} rotation={rot} scale={s}>
  <mesh geometry={cil(0.0035, 0.0006, 0.06, 16)} material={acende(matE("instP", CP.metal, { metalness: 0.5, roughness: 0.2, clearcoat: 1 }), 0.3 * brilho, CP.menta)} rotation={[0, 0, Math.PI / 2 - 0.35]} position={[-0.026, -0.009, 0]} castShadow />
  <mesh geometry={cil(0.0045, 0.0035, 0.38, 16)} material={matMetal()} rotation={[0, 0, Math.PI / 2]} position={[-0.245, 0, 0]} castShadow />
  <mesh geometry={cil(0.01, 0.01, 0.16, 16)} material={matE("instC", CP.mentaF, { roughness: 0.3, clearcoat: 1 })} rotation={[0, 0, Math.PI / 2]} position={[-0.47, 0, 0]} castShadow />
</group>);

// ---------- caroço, ondas de calor, seta, círculo, lupa ----------
/** caroço de inflamação no corte: esfera achatada rosa-coral, meio embutida na frente; `pulso` 0–1 */
export const Caroco: React.FC<{ p: Vec3; r: number; h?: number; cor?: number; pulso?: number; k: string }> = ({ p, r, h = 0.6, cor = 0.5, pulso = 0, k }) => r <= 0.0005 ? null : (<group position={p}>
  <mesh geometry={bola(36)} material={acende(matE(`caroco${k}`, CP.coralL, { roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.88 }), 0.25 + 0.45 * pulso + 0.3 * cor, CP.coral, mixCor(CP.coralL, CP.coral, cor))} scale={[r, r * h, r * 0.7]} />
  <Halo3D p={[0, 0, r * 0.8]} r={r * 2.6} cor={CP.coral} a={0.35 + 0.4 * pulso} k={`carH${k}`} />
</group>);
/** ondas de calor: anéis coral que sobem e abrem a partir de `p`, um a cada `stagger` s desde `t0` */
export const OndasCalor: React.FC<{ p: Vec3; t: number; t0: number; n?: number; stagger?: number; vida?: number; r0?: number; r1?: number; sobe?: number; a?: number }> = ({ p, t, t0, n = 5, stagger = 0.1, vida = 1.1, r0 = 0.03, r1 = 0.16, sobe = 0.12, a = 1 }) => (<group position={p}>
  {Array.from({ length: n }, (_, i) => { const u = (t - t0 - i * stagger) / vida; if (u <= 0 || u >= 1) return null; const e = 1 - (1 - u) ** 2, op = a * Math.sin(Math.PI * u) ** 1.2;
    return <mesh key={i} position={[0, sobe * e, 0]} rotation={[Math.PI / 2, 0, 0]} scale={mix(r0, r1, e)} geometry={G("anelCalor", () => new THREE.TorusGeometry(1, 0.035, 10, 72))} material={acende(matE(`onda${i}`, CP.coral, { transparent: true, opacity: 0.8, depthWrite: false, roughness: 0.4 }), 1.1, CP.coral, CP.coral, 0.75 * op)} />; })}
</group>);
/** seta 3D (haste + ponta) de `de` na direção `dir`, comprimento `L`, cor; `k` 0–1 = cresce */
export const Seta3D: React.FC<{ de: Vec3; dir: Vec3; L: number; cor: string; k: number; r?: number; chave: string; luz?: number }> = ({ de, dir, L, cor, k, r = 0.006, chave, luz = 0.8 }) => {
  if (k <= 0.003) return null;
  const v = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v), Lk = L * k, m = acende(matE(`seta${chave}`, cor, { roughness: 0.3 }), luz, cor, cor);
  return (<group position={de} quaternion={q}>
    <mesh geometry={cil(r, r, 1, 14)} scale={[1, Math.max(0.001, Lk - r * 4), 1]} position={[0, (Lk - r * 4) / 2, 0]} material={m} />
    <mesh geometry={G("pontaSeta", () => new THREE.ConeGeometry(1, 1, 20))} scale={[r * 2.4, r * 4.4 * Math.min(1, k * 2), r * 2.4]} position={[0, Lk - r * 2.2, 0]} material={m} />
  </group>);
};
/** seta curva no plano xy (arco de raio `R` em volta de `c`, de a0 até a1 rad), cresce com `k` */
export const SetaArco: React.FC<{ c: Vec3; R: number; a0: number; a1: number; k: number; cor: string; r?: number; chave: string }> = ({ c, R, a0, a1, k, cor, r = 0.005, chave }) => {
  if (k <= 0.003) return null;
  const n = 40, af = mix(a0, a1, c01(k)), pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const a = mix(a0, af, i / n); pts.push(new THREE.Vector3(c[0] + R * Math.cos(a), c[1] + R * Math.sin(a), c[2])); }
  const kk = `${chave}_${af.toFixed(3)}`, g = G(`arco${kk}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 10, false)), m = acende(matE(`setaA${chave}`, cor, { roughness: 0.3 }), 0.9, cor, cor);
  const sg = Math.sign(a1 - a0), tg = new THREE.Vector3(-Math.sin(af) * sg, Math.cos(af) * sg, 0), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg), pf = pts[pts.length - 1];
  return (<group>
    <mesh geometry={g} material={m} />
    <mesh geometry={G("pontaSeta", () => new THREE.ConeGeometry(1, 1, 20))} position={[pf.x, pf.y, pf.z]} quaternion={q} scale={[r * 2.6, r * 5, r * 2.6]} material={m} />
  </group>);
};
/** círculo manteiga que se desenha (0–1) em volta de `p`, virado para a câmera */
export const Circulo3D: React.FC<{ p: Vec3; R: number; k: number; cam: Cam; cor?: string; r?: number; pulso?: number; chave: string }> = ({ p, R, k, cam, cor = CP.mant, r = 0.08, pulso = 0, chave }) => {
  if (k <= 0.003) return null;
  const arco = Math.round(c01(k) * 50) / 50, g = G(`circ${arco}`, () => new THREE.TorusGeometry(1, r, 10, 96, Math.max(0.05, arco * Math.PI * 2)));
  const s = R * (1 + 0.08 * pulso);
  return <mesh position={p} quaternion={quatCam(cam)} scale={s} geometry={g} material={acende(matE(`circ${chave}`, cor, { roughness: 0.3, transparent: true, opacity: 0.95, depthTest: false }), 0.9 + 0.5 * pulso, cor, cor)} renderOrder={25} />;
};
/** lupa: aro manteiga, vidro e cabo; o aro em volta de `p`, virado para a câmera, cabo para baixo-direita */
export const Lupa: React.FC<{ p: Vec3; R: number; cam: Cam; s?: number; giro?: number }> = ({ p, R, cam, s = 1, giro = 0 }) => s <= 0.001 ? null : (<group position={p} quaternion={quatCam(cam).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), giro))} scale={s}>
  <mesh geometry={G("aroLupa", () => new THREE.TorusGeometry(1, 0.09, 14, 72))} scale={R} material={matE("aroLupa", CP.mant, { roughness: 0.3, clearcoat: 1, metalness: 0.2 })} />
  <mesh geometry={G("vidroLupa", () => new THREE.CircleGeometry(1, 48))} scale={R * 0.95} material={matVidro(CP.ceuL, 0.18, "lupa")} />
  <mesh geometry={cil(0.09, 0.11, 1, 16)} scale={[R, R * 1.3, R]} position={[R * 0.95, -R * 1.25, 0]} rotation={[0, 0, 0.62]} material={matE("caboLupa", CP.begeF, { roughness: 0.4 })} />
</group>);

// =====================================================================================================================
// BANHEIRO DE MAQUETE: parede do fundo e do lado em azulejo azul-petróleo #1E3A4A (rejunte escuro), piso, banheira bege
// ao longo de x (borda da frente em z = 0, altura `BANHO.aro`), luminária de teto quente. A borda da frente é o assento.
// =====================================================================================================================
export const BANHO = { aro: 0.42, x0: -1.0, x1: 1.1, z0: -0.78, z1: 0.0, borda: 0.08, parede: -0.86, lateral: -1.4, teto: 2.6 } as const;
const texAzulejo = (cor: string, k: string) => pinta(`azulejo${k}`, 512, 512, (g, r) => {
  g.fillStyle = CP.rejunte; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = (r() - 0.5) * 0.08, c = new THREE.Color(cor).offsetHSL(0, 0, v); const x = i * 128 + 5, y = j * 128 + 5, w = 118; const gr = g.createLinearGradient(x, y, x + w, y + w); gr.addColorStop(0, "#" + c.clone().offsetHSL(0, 0, 0.06).getHexString()); gr.addColorStop(1, "#" + c.getHexString()); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, w, 10); g.fill(); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x + 8, y + 8, w * 0.5, 6); }
}, { rep: true });
const matAzulejo = (w: number, h: number, cor: string = CP.petroleo, k = "p") => mat(`azul${k}${w}_${h}`, () => { const t = texAzulejo(cor, k).clone(); t.repeat.set(w / 0.6, h / 0.6); t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }); });
export const Banheiro: React.FC<{ luz?: number; varre?: number }> = ({ luz = 1, varre = -9 }) => {
  const B = BANHO, wT = B.x1 - B.x0, dT = B.z1 - B.z0;
  return (<group>
    <mesh position={[0, 1.5, B.parede]} receiveShadow geometry={G("parFundo", () => new THREE.PlaneGeometry(6, 3))} material={matAzulejo(6, 3)} />
    <mesh position={[B.lateral, 1.5, 1.0]} rotation={[0, Math.PI / 2, 0]} receiveShadow geometry={G("parLado", () => new THREE.PlaneGeometry(4, 3))} material={matAzulejo(4, 3)} />
    <mesh position={[0, 0, 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow geometry={G("piso", () => new THREE.PlaneGeometry(6, 4.2))} material={matAzulejo(6, 4.2, "#3B4A52", "piso")} />
    {/* banheira: casco bege e o miolo fundo */}
    <mesh position={[(B.x0 + B.x1) / 2, B.aro / 2, (B.z0 + B.z1) / 2]} castShadow receiveShadow geometry={caixa(wT, B.aro, dT, 0.12, 4)} material={mat("banheira", () => new THREE.MeshPhysicalMaterial({ color: CP.bege, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }))} />
    <mesh position={[(B.x0 + B.x1) / 2, B.aro + 0.0015, (B.z0 + B.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} geometry={G("miolo", () => new THREE.PlaneGeometry(wT - 2 * B.borda, dT - 2 * B.borda))} material={mat("miolo", () => new THREE.MeshStandardMaterial({ color: CP.begeF, roughness: 0.4 }))} receiveShadow />
    {/* luminária de teto quente */}
    <mesh position={[0.2, B.teto - 0.05, 0.6]} geometry={G("lum", () => new THREE.CylinderGeometry(0.22, 0.26, 0.06, 40))} material={acende(matE("lum", CP.mantL, { roughness: 0.3 }), 1.4 * luz, CP.mant)} />
    <pointLight position={[0.2, B.teto - 0.25, 0.6]} intensity={2.2 * luz} distance={0} decay={0} color="#FFD9A0" />
    {/* a luz que varre o azulejo (faixa manteiga suave na parede do fundo) */}
    {varre > -1 && varre < 2 ? <mesh position={[mix(-2.2, 2.4, c01(varre)), 1.4, B.parede + 0.004]} geometry={G("varre", () => new THREE.PlaneGeometry(0.7, 3))} material={acende(matE("varre", CP.mantL, { transparent: true, opacity: 0.12, depthWrite: false }), 0.6, CP.mant, CP.mantL, 0.16 * Math.sin(Math.PI * c01(varre)))} /> : null}
  </group>);
};

// ---------- canela gigante (macro da raspagem): cilindro de pele com pelinhos curtos ----------
/** a pele da canela em macro: cilindro deitado ao longo de x (raio `R`), pelinhos curtos; os de x local < `xCorte` já foram raspados (transição em 2 cm) */
export const CanelaMacro: React.FC<{ p: Vec3; R: number; L: number; xCorte: number; s?: number; n?: number }> = ({ p, R, L, xCorte, s = 1, n = 160 }) => {
  if (s <= 0.001) return null;
  const m = mat("canelaM", () => { const b = texPoros().clone(); b.repeat.set(6, 3); b.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: CP.pessego, roughness: 0.5, bumpMap: b, bumpScale: 0.8, clearcoat: 0.3, sheen: 0.5, sheenColor: new THREE.Color("#FFE6D2") }); });
  const pelos = React.useMemo(() => Array.from({ length: n }, (_, i) => ({ x: (hash(i, 3) - 0.5) * L, a: (hash(i, 7) - 0.5) * 1.6, h: 0.5 + 0.5 * hash(i, 11), inc: (hash(i, 13) - 0.5) * 0.5 })), [n, L]);
  return (<group position={p} scale={s}>
    <mesh geometry={G(`canela${R}_${L}`, () => new THREE.CylinderGeometry(R, R * 1.02, L, 96, 1))} rotation={[0, 0, Math.PI / 2]} material={m} castShadow receiveShadow />
    {pelos.map((q, i) => { const raspado = c01((xCorte - q.x) / 0.02), hh = mix(0.2 * q.h, 0.025, raspado) * R, y = R * Math.cos(q.a), z = R * Math.sin(q.a);
      return <mesh key={i} geometry={cil(0.012 * R, 0.009 * R, 1, 6)} material={matPelo()} position={[q.x, y + (hh / 2) * Math.cos(q.a), z + (hh / 2) * Math.sin(q.a)]} rotation={[q.a + q.inc * 0.3, 0, -q.inc]} scale={[1, hh, 1]} />; })}
  </group>);
};
/** cachinhos de pelo cortado caindo (instanciados, semente fixa): saem de `o` a partir de `t0` */
export const Cachos: React.FC<{ o: Vec3; t: number; t0: number; n?: number; esc?: number; chao?: number }> = ({ o, t, t0, n = 28, esc = 1, chao = -1 }) => (<group>
  {Array.from({ length: n }, (_, i) => { const nasc = t0 + hash(i, 5) * 0.4, u = t - nasc; if (u <= 0) return null; const vx = (hash(i, 9) - 0.3) * 0.12 * esc, vz = (hash(i, 17) - 0.5) * 0.08 * esc, y = o[1] - 0.5 * 0.9 * u * u * esc + 0.02 * esc * u; if (y < chao) return null;
    const cresce = c01(u / 0.18), k = cresce * cresce * (3 - 2 * cresce); // nasce do tamanho zero em ~11 quadros (nada aparece do nada)
    return <mesh key={i} geometry={cil(0.0012 * esc, 0.0012 * esc, 1, 6)} material={matPelo()} position={[o[0] + vx * u + (hash(i, 2) - 0.5) * 0.03 * esc * k, y, o[2] + vz * u]} rotation={[hash(i, 4) * 6 + u * 4, hash(i, 6) * 6, hash(i, 8) * 6 + u * 3]} scale={[Math.max(0.001, k), Math.max(0.0001, (0.008 + 0.012 * hash(i, 1)) * esc * k), Math.max(0.001, k)]} />; })}
</group>);

export { G, bola, c01, hash, mat, mix, mixCor, pinta, quatCam };
