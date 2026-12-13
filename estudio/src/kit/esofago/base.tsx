// Kit "esôfago" (Short comprimido sem água): ESÔFAGO de vidro orgânico em CORTE LONGITUDINAL (meio tubo com dobras de
// mucosa, parede com camadas no corte, estreitamento pela aorta, afundamento em volta do comprimido, manchas por cor de
// vértice = borda sempre macia), o COMPRIMIDO oval branco-giz (seco → derretendo, pó nas bordas), a AORTA de vidro vinho
// com pulso, o TRONCO HUMANO DE VIDRO (cabeça, costelas, esterno, coluna, coração e estômago foscos, faringe), FIOS de pó /
// GOTAS ácidas / BOLHAS / SALIVA (instâncias com semente fixa), o CORTE TRANSVERSAL em camadas com cratera, a ÚLCERA, os
// ANÉIS DE DOR, a COLUNA DE ÁGUA, a SETA DA GRAVIDADE, o RELÓGIO FANTASMA (sem números), a BULA pop-up com o copo e o
// boneco-pictograma, a LINHA TRACEJADA menta, e o QUARTO À NOITE (abajur aceso/apagado, copo vazio, cartela).
// Metros, escala real (luz do esôfago R = 12 mm). Tudo é função fechada dos parâmetros/quadro e de semente fixa.
import React from "react";
import * as THREE from "three";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta } from "../banho/base";
import { acende, caixa, cil, matE } from "../pele/base";
import { useGeo } from "../anatomia/base";
import type { Vec3 } from "../Planeta3D";
import type { Cam } from "../nanquim3d";

export const CE = {
  mucosa: "#E8A0A0", mucosaL: "#F7C9C3", mucosaF: "#C77A82", umida: "#B9606C",
  coral: "#E0533F", coralL: "#FF8A70", coralF: "#B83A2C",
  giz: "#F4F1EA", gizF: "#D6D0C2", pasta: "#ECE7D8",
  vinho: "#8E2A3A", vinhoL: "#B84A5C",
  acido: "#B8D94A", acidoL: "#DDF28A",
  ceu: "#A9DDF7", ceuF: "#5DB4EA", ceuL: "#DDF3FD",
  petroleo: "#14232E", petroleoE: "#0E1A23",
  menta: "#5FE0B6", mentaL: "#BDF5E2", mentaF: "#2FB88C",
  mant: "#F7DC72", cinza: "#8D99A6",
  vidro: "#9CC4E0", vidroL: "#D6ECF8", fosco: "#DCE6EE",
  camada1: "#E9A9A6", camada2: "#F5DCCF", camada3: "#D98F8F", camada4: "#F0C7B6", fundoUlc: "#F4E3C8",
} as const;
export const ESO = { R: 0.012, E: 0.0035, y0: -0.13, y1: 0.13, yAp: 0.035 } as const;
/** o comprimido: semi-eixos (largura x, comprimento y, espessura z) */
export const PIL = { a: 0.0042, b: 0.0072, c: 0.0032 } as const;
const gau = (x: number) => Math.exp(-x * x);
const sst = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const chaveDe = (...v: unknown[]) => JSON.stringify(v, (_, x) => (typeof x === "number" ? +x.toFixed(5) : x));
const _c = new THREE.Color(), _d = new THREE.Color();

// =====================================================================================================================
// ESÔFAGO EM CORTE LONGITUDINAL — eixo em y; o meio tubo que fica é o de trás (z ≤ 0), a câmera olha de +z para dentro.
// φ ∈ [π, 2π]: x = r cos φ, z = r sin φ. O ponto do fundo é φ = 3π/2. Manchas/afundamento em coordenadas (y, φ).
// =====================================================================================================================
export type Mancha = { y: number; phi?: number; r: number; cor: string; k: number; ry?: number };
export type EsoP = {
  /** estreitamento pela aorta 0–1 (em y = ESO.yAp) */ aperto?: number;
  /** o comprimido afundado na parede: centro (y, φ) e força 0–1 */ dente?: { y: number; phi?: number; k: number };
  /** o comprimido passando: dobras esticadas atrás dele (acima) e a luz alargando em volta */ arrasto?: { y: number; k: number };
  manchas?: Mancha[];
  y0?: number; y1?: number; nY?: number; nPhi?: number;
  /** tubo inteiro (para a faringe/torso de longe) em vez do meio tubo */ inteiro?: boolean;
};
export const PHI_FUNDO = 1.5 * Math.PI;
/** raio interno da luz em (φ, y) */
export const raioEso = (p: EsoP, phi: number, y: number) => {
  const R = ESO.R, dob = (0.5 + 0.5 * Math.cos(8 * phi + 0.4)) ** 2;
  let flat = 0;
  if (p.arrasto && p.arrasto.k > 0) { const dy = y - p.arrasto.y; flat = p.arrasto.k * (dy > 0 ? Math.exp(-dy / 0.014) : gau(dy / 0.006)); }
  let r = R * (1 - 0.2 * dob * (1 - 0.85 * c01(flat)));
  if (p.arrasto && p.arrasto.k > 0) r += 0.0016 * p.arrasto.k * gau((y - p.arrasto.y) / 0.008);
  const ap = p.aperto ?? 0;
  if (ap > 0) { const s = gau((y - ESO.yAp) / 0.011), w = 0.55 + 0.45 * Math.max(0, -Math.sin(phi)) + 0.25 * Math.max(0, Math.cos(phi)); r *= 1 - 0.3 * ap * s * w; }
  if (p.dente && p.dente.k > 0) {
    const d = Math.hypot(y - p.dente.y, R * (phi - (p.dente.phi ?? PHI_FUNDO)));
    r += 0.0021 * p.dente.k * gau(d / 0.0058) - 0.0008 * p.dente.k * gau((d - 0.0092) / 0.0022);
  }
  return r;
};
/** ponto 3D na parede interna em (φ, y), com um recuo `dr` para dentro (m) */
export const pontoParede = (p: EsoP, phi: number, y: number, dr = 0): Vec3 => { const r = raioEso(p, phi, y) - dr; return [r * Math.cos(phi), y, r * Math.sin(phi)]; };
const corEso = (p: EsoP, phi: number, y: number, base: THREE.Color) => {
  const dob = (0.5 + 0.5 * Math.cos(8 * phi + 0.4)) ** 2;
  base.set(CE.mucosaF).lerp(_d.set(CE.mucosaL), 0.25 + 0.55 * (1 - dob));
  for (const m of p.manchas ?? []) {
    if (m.k <= 0.001) continue;
    const d = Math.hypot((y - m.y) / (m.ry ?? m.r), (ESO.R * (phi - (m.phi ?? PHI_FUNDO))) / m.r), w = m.k * Math.exp(-d * d * 1.6);
    if (w > 0.002) base.lerp(_d.set(m.cor), Math.min(1, w));
  }
  return base;
};
export const geoEsofago = (p: EsoP) => {
  const meio = !p.inteiro, nY = p.nY ?? 150, nP = p.nPhi ?? (meio ? 40 : 64), y0 = p.y0 ?? ESO.y0, y1 = p.y1 ?? ESO.y1;
  const f0 = meio ? Math.PI : 0, f1 = 2 * Math.PI;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const grade = (nu: number, nv: number, fn: (i: number, j: number) => [Vec3, THREE.Color], inv = false) => {
    const o = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [q, c] = fn(i, j); pos.push(...q); col.push(c.r, c.g, c.b); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (inv) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  };
  const Y = (j: number) => mix(y0, y1, j / nY), F = (i: number) => mix(f0, f1, i / nP);
  const ap = p.aperto ?? 0;
  const rOut = (phi: number, y: number) => { const s = gau((y - ESO.yAp) / 0.013), w = 0.55 + 0.45 * Math.max(0, -Math.sin(phi)) + 0.25 * Math.max(0, Math.cos(phi)); return (ESO.R + ESO.E) * (1 - 0.24 * ap * s * w); };
  // superfície interna (mucosa)
  grade(nP, nY, (i, j) => { const f = F(i), y = Y(j), r = raioEso(p, f, y); return [[r * Math.cos(f), y, r * Math.sin(f)], corEso(p, f, y, _c).clone()]; });
  // superfície externa (músculo)
  const cOut = new THREE.Color(CE.camada3);
  grade(nP, nY, (i, j) => { const f = F(i), y = Y(j), r = rOut(f, y); return [[r * Math.cos(f), y, r * Math.sin(f)], cOut]; }, true);
  if (meio) {
    // as duas faixas do corte: mucosa → submucosa clara → músculo → camada externa
    const camadas = [new THREE.Color(CE.mucosa), new THREE.Color(CE.camada2), new THREE.Color(CE.camada3), new THREE.Color(CE.camada1)];
    for (const f of [f0, f1]) grade(3, nY, (i, j) => { const y = Y(j), ri = raioEso(p, f, y), ro = rOut(f, y), r = mix(ri, ro, [0, 0.3, 0.65, 1][i]); return [[r * Math.cos(f), y, r * Math.sin(f) + 0.00001], camadas[i]]; }, f === f1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};
export const matMucosa = (k: string) => mat(`eMuc${k}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: new THREE.Color("#FFE3E0"), side: THREE.DoubleSide, transparent: true, opacity: 1 })) as THREE.MeshPhysicalMaterial;
export const Esofago: React.FC<EsoP & { k: string; op?: number }> = ({ k, op = 1, ...p }) => {
  const g = useGeo(`eso${k}${chaveDe(p)}`, () => geoEsofago(p));
  if (op <= 0.003) return null;
  const m = matMucosa(k); m.opacity = op; m.depthWrite = op > 0.98; m.transparent = op < 0.999;
  return <mesh geometry={g} material={m} castShadow receiveShadow />;
};

// =====================================================================================================================
// O COMPRIMIDO — oval branco-giz, fosco, com pó solto nas bordas; `derrete` 0–1: bordas amolecidas, poros, pasta.
// Eixo longo em y, espessura em z (deitado na parede, a face de fora para +z local).
// =====================================================================================================================
const geoComp = (derrete: number) => G(`comp${derrete.toFixed(2)}`, () => {
  const g = new THREE.SphereGeometry(1, 44, 30), P = g.attributes.position as THREE.BufferAttribute, cor: number[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    // tablete: achata o topo/fundo (superelipse) e dá a borda (cinta)
    const zz = Math.sign(v.z) * Math.pow(Math.abs(v.z), 1.35);
    const n = Math.sin(v.x * 17 + v.y * 11) * Math.sin(v.y * 13 - v.z * 9) + 0.6 * Math.sin(v.x * 31 - v.y * 23 + v.z * 19);
    const amolece = derrete * (0.08 * n - 0.06 + 0.12 * sst(0.55, 1, Math.hypot(v.x, v.y)) * (0.5 + 0.5 * n));
    const s = 1 + amolece;
    P.setXYZ(i, v.x * PIL.a * s, v.y * PIL.b * s, zz * PIL.c * (1 - 0.25 * derrete * (zz < 0 ? 1 : 0.3)) * s);
    const poro = derrete * sst(0.82, 0.97, 0.5 + 0.5 * Math.sin(v.x * 41 + 3.1 * Math.sin(v.y * 37)) * Math.sin(v.y * 29 + v.z * 23));
    _c.set(CE.giz).lerp(_d.set(CE.pasta), 0.6 * derrete).lerp(_d.set("#B9B2A2"), 0.7 * poro).lerp(_d.set(CE.acidoL), 0.12 * derrete * (0.5 + 0.5 * n));
    cor.push(_c.r, _c.g, _c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals(); return g;
});
export const Comprimido: React.FC<{ p: Vec3; rot?: Vec3; s?: number; derrete?: number; po?: number; t?: number; k: string; brilho?: number }> = ({ p, rot = [0, 0, 0], s = 1, derrete = 0, po = 1, t = 0, k, brilho = 0 }) => {
  if (s <= 0.002) return null;
  const m = mat(`comp${k}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.9, clearcoat: 0, sheen: 0.3, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CE.giz), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
  m.roughness = mix(0.9, 0.45, derrete); m.clearcoat = 0.5 * derrete; m.emissiveIntensity = 0.06 + 0.25 * brilho;
  const mP = mat(`compPo${k}`, () => new THREE.MeshStandardMaterial({ color: CE.giz, roughness: 1 })) as THREE.MeshStandardMaterial;
  const mPa = mat(`compPa${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.pasta, transparent: true, opacity: 0.5, roughness: 0.3, clearcoat: 1, depthWrite: false })) as THREE.MeshPhysicalMaterial;
  mPa.opacity = 0.55 * derrete;
  return (<group position={p} rotation={rot} scale={s}>
    <mesh geometry={geoComp(Math.round(derrete * 50) / 50)} material={m} castShadow receiveShadow />
    {derrete > 0.01 ? <mesh geometry={bola(24)} material={mPa} scale={[PIL.a * (1.08 + 0.12 * derrete), PIL.b * (1.04 + 0.08 * derrete), PIL.c * 0.75]} position={[0, -0.0008 * derrete, -0.0006]} renderOrder={5} /> : null}
    {po > 0.003 ? <Inst g={bola(6)} m={mP} n={46} f={(i, o) => {
      const a = 2 * Math.PI * hash(i, 61), rr = 1.02 + 0.22 * hash(i, 63), lado = hash(i, 67) > 0.5 ? 1 : -1, dr = 0.00015 * Math.sin((2 * Math.PI * t) / 1.0 + 6 * hash(i, 71));
      o.position.set(Math.cos(a) * PIL.a * rr, Math.sin(a) * PIL.b * rr, lado * PIL.c * 0.25 * hash(i, 69) - 0.0012 + dr);
      o.scale.setScalar(po * (0.00018 + 0.00032 * hash(i, 73)));
    }} /> : null}
  </group>);
};

// =====================================================================================================================
// AORTA — arco grosso de vidro vinho (transmissão 0,25): sobe do coração (na frente), passa por cima e desce por trás/à
// direita do esôfago, apertando o tubo em y ≈ ESO.yAp. `de`/`ate` cortam o trecho (nos macros, só a parte de trás).
// =====================================================================================================================
export const AORTA_PTS: Vec3[] = [[0.03, -0.075, 0.07], [0.022, 0.0, 0.07], [0.008, 0.062, 0.05], [-0.016, 0.085, 0.012], [-0.02, 0.074, -0.018], [-0.004, 0.052, -0.03], [0.016, 0.03, -0.028], [0.024, 0.0, -0.026], [0.026, -0.05, -0.026], [0.026, -0.16, -0.026]];
export const RA = 0.0115;
const curvaAorta = new THREE.CatmullRomCurve3(AORTA_PTS.map((q) => new THREE.Vector3(...q)), false, "centripetal");
export const pontoAorta = (u: number): Vec3 => { const v = curvaAorta.getPointAt(c01(u)); return [v.x, v.y, v.z]; };
export const Aorta: React.FC<{ k: string; pulso?: number; de?: number; ate?: number; s?: number; op?: number; brilho?: number }> = ({ k, pulso = 0, de = 0, ate = 1, s = 1, op = 1, brilho = 0 }) => {
  const g = useGeo(`aorta${k}${de.toFixed(3)}${ate.toFixed(3)}`, () => {
    const n = 40, pts = Array.from({ length: n + 1 }, (_, i) => curvaAorta.getPointAt(mix(de, ate, i / n)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), 120, RA, 28, false);
  });
  if (s <= 0.003 || op <= 0.003) return null;
  const m = mat(`aorta${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.vinho, transmission: 0.25, thickness: 0.01, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, ior: 1.45, sheen: 0.6, sheenColor: new THREE.Color(CE.vinhoL), emissive: new THREE.Color(CE.vinho), emissiveIntensity: 0.12, transparent: true, opacity: 1 })) as THREE.MeshPhysicalMaterial;
  m.opacity = op; m.emissiveIntensity = 0.12 + 0.35 * brilho;
  // o pulso incha o tubo em volta da linha central (escala radial ≈ 1,00 → 1,04): aproximação por escala em volta do centro do trecho
  const c = pontoAorta((de + ate) / 2), z = s * (1 + 0.04 * pulso);
  return (<group position={c} scale={z}><group position={[-c[0], -c[1], -c[2]]}><mesh geometry={g} material={m} castShadow receiveShadow /></group></group>);
};
/** anel do estreitamento (coral) em volta do tubo */
export const AnelAperto: React.FC<{ a: number; k: string; y?: number; r?: number }> = ({ a, k, y = ESO.yAp, r = ESO.R + ESO.E * 0.4 }) => {
  if (a <= 0.003) return null;
  const m = acende(matE(`anelAp${k}`, CE.coral, { transparent: true, depthWrite: false, roughness: 0.3 }), 1.3 * a, CE.coralL, CE.coral, Math.min(1, a));
  return <mesh geometry={G("anelApG", () => new THREE.TorusGeometry(1, 0.06, 12, 80, Math.PI))} material={m} position={[0, y, 0]} rotation={[Math.PI / 2, 0, Math.PI]} scale={r} renderOrder={8} />;
};

// =====================================================================================================================
// PARTÍCULAS — fio de pó/gotas ao longo de um caminho, poeira no tubo, bolhas, saliva (semente fixa, função do tempo)
// =====================================================================================================================
export const Fio: React.FC<{ caminho: Vec3[]; t: number; n?: number; perQ?: number; a?: number; r?: number; esp?: number; cor?: string; k: string; ate?: number; emis?: number }> = ({ caminho, t, n = 60, perQ = 70, a = 1, r = 0.00045, esp = 0.0009, cor = CE.acido, k, ate = 1, emis = 0.6 }) => {
  const curva = React.useMemo(() => new THREE.CatmullRomCurve3(caminho.map((q) => new THREE.Vector3(...q)), false, "centripetal"), [chaveDe(caminho)]); // eslint-disable-line react-hooks/exhaustive-deps
  if (a <= 0.003) return null;
  const m = acende(matE(`fio${k}`, cor, { roughness: 0.35, transparent: true, depthWrite: false }), emis, cor, cor, Math.min(1, a));
  const v = new THREE.Vector3();
  return <Inst g={bola(8)} m={m} n={n} ordem={11} f={(i, o) => {
    const u = ((((t * 60) / perQ + hash(i, 3)) % 1) + 1) % 1;
    if (u > ate) { o.scale.setScalar(0); return; }
    curva.getPointAt(u, v);
    o.position.set(v.x + (hash(i, 5) - 0.5) * 2 * esp, v.y + (hash(i, 9) - 0.5) * esp, v.z + (hash(i, 7) - 0.5) * esp * 0.6);
    const env = Math.min(1, u / 0.08) * Math.min(1, (ate - u) / 0.08 + 0.2);
    o.scale.setScalar(r * (0.5 + 0.8 * hash(i, 11)) * c01(env));
  }} />;
};
/** poeira flutuando dentro do tubo (gira em volta do eixo; período 60 quadros) */
export const Poeira: React.FC<{ t: number; c: Vec3; raio: number; alto: number; n?: number; a?: number; giro?: number; k: string; cor?: string }> = ({ t, c, raio, alto, n = 70, a = 1, giro = 0, k, cor = CE.giz }) => {
  if (a <= 0.003) return null;
  const m = acende(matE(`poe${k}`, cor, { roughness: 0.6, transparent: true, depthWrite: false }), 0.5, cor, cor, 0.85 * Math.min(1, a));
  return <Inst g={bola(6)} m={m} n={n} ordem={11} f={(i, o) => {
    const fase = (2 * Math.PI * (t * 60)) / 60 * (hash(i, 13) > 0.5 ? 1 : -1) / 5 + 6.283 * hash(i, 17) + giro * (0.5 + hash(i, 19));
    const rr = raio * Math.sqrt(hash(i, 23)), yy = (hash(i, 29) - 0.5) * alto + 0.0008 * Math.sin((2 * Math.PI * t) / 1.0 + 7 * hash(i, 31));
    o.position.set(c[0] + rr * Math.cos(fase), c[1] + yy, c[2] + rr * Math.sin(fase) * 0.5);
    o.scale.setScalar((0.00012 + 0.00022 * hash(i, 37)) * Math.min(1, a));
  }} />;
};
/** gotas (ácido ou saliva) descendo por um caminho: gota i nasce em t0 + i·dt e leva `dur` s; cresce e some por escala */
export const Gotas: React.FC<{ caminho: Vec3[]; t: number; t0: number; nG?: number; dt?: number; dur?: number; r?: number; cor?: string; k: string; emis?: number; alongar?: number; loop?: number }> = ({ caminho, t, t0, nG = 6, dt = 0.18, dur = 0.9, r = 0.0011, cor = CE.acido, k, emis = 0.55, alongar = 1.6, loop = 0 }) => {
  const curva = React.useMemo(() => new THREE.CatmullRomCurve3(caminho.map((q) => new THREE.Vector3(...q)), false, "centripetal"), [chaveDe(caminho)]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = acende(matE(`gota${k}`, cor, { roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.9, transmission: 0.1 }), emis, cor, cor, 0.92);
  const v = new THREE.Vector3(), tg = new THREE.Vector3();
  return <Inst g={bola(16)} m={m} n={nG} ordem={12} f={(i, o) => {
    let tt = t - t0 - i * dt; if (loop > 0 && tt > 0) tt %= loop;
    const u = tt / dur; if (u <= 0 || u >= 1) { o.scale.setScalar(0); return; }
    const uu = u * u * (1.4 - 0.4 * u); curva.getPointAt(c01(uu), v); curva.getTangentAt(c01(uu), tg);
    o.position.copy(v); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
    const e = Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.15), rr = r * (0.75 + 0.5 * hash(i, 41)) * e;
    o.scale.set(rr, rr * alongar, rr);
  }} />;
};
/** bolhinhas que nascem, incham e estouram (sempre por escala, ~0,4 s) numa região da parede */
export const Bolhas: React.FC<{ pontos: (i: number) => Vec3; t: number; t0: number; n?: number; r?: number; vida?: number; a?: number; cor?: string; k: string }> = ({ pontos, t, t0, n = 40, r = 0.0005, vida = 0.42, a = 1, cor = CE.acidoL, k }) => {
  if (a <= 0.003 || t < t0) return null;
  const m = acende(matE(`bol${k}`, cor, { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75, depthWrite: false }), 0.4, cor, cor, 0.75 * Math.min(1, a));
  return <Inst g={bola(10)} m={m} n={n} ordem={13} f={(i, o) => {
    const per = vida * (0.8 + 0.5 * hash(i, 43)), tt = t - t0 - per * hash(i, 47) * 1.5; if (tt <= 0) { o.scale.setScalar(0); return; }
    const u = (tt % per) / per, ciclo = Math.floor(tt / per), q = pontos(i * 7 + ciclo * 131);
    o.position.set(...q);
    o.scale.setScalar(r * (0.5 + 0.9 * hash(i + ciclo * 3, 53)) * Math.sin(Math.PI * u) ** 0.7 * Math.min(1, a));
  }} />;
};
/** brilho macio (sprite) com material próprio por chave */
const texHaloE = () => pinta("haloEso", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(255,255,255,0.5)"); r.addColorStop(0.65, "rgba(255,255,255,0.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const Brilho: React.FC<{ p: Vec3; r: number; cor: string; a: number; k: string; aditivo?: boolean }> = ({ p, r, cor, a, k, aditivo = true }) => {
  if (a <= 0.003 || r <= 0) return null;
  const m = mat(`brE${k}`, () => new THREE.SpriteMaterial({ map: texHaloE(), transparent: true, depthWrite: false, depthTest: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending })) as THREE.SpriteMaterial;
  m.color.set(cor); m.opacity = Math.min(1, a);
  return <sprite position={p} scale={[2 * r, 2 * r, 1]} material={m} renderOrder={20} />;
};
/** anéis (de dor, coral) que se expandem de um ponto, virados para a câmera; período fixo */
export const AneisDor: React.FC<{ p: Vec3; cam: Cam; t: number; t0: number; n?: number; r0?: number; r1?: number; vida?: number; dt?: number; a?: number; k: string; cor?: string }> = ({ p, cam, t, t0, n = 4, r0 = 0.01, r1 = 0.09, vida = 0.9, dt = 0.22, a = 1, k, cor = CE.coral }) => {
  if (a <= 0.003) return null;
  const q = new THREE.Quaternion(), c = new THREE.PerspectiveCamera(); c.position.set(...cam.pos); c.lookAt(...cam.alvo); q.copy(c.quaternion);
  return (<group position={p} quaternion={q}>
    {Array.from({ length: n }, (_, i) => { const u = (t - t0 - i * dt) / vida; if (u <= 0 || u >= 1) return null; const e = 1 - (1 - u) ** 2, op = a * Math.sin(Math.PI * u) ** 1.3;
      return <mesh key={i} scale={mix(r0, r1, e)} geometry={G("anelDor", () => new THREE.TorusGeometry(1, 0.03, 10, 90))} material={acende(matE(`dor${k}${i}`, cor, { transparent: true, opacity: 0.8, depthWrite: false, roughness: 0.4 }), 1.0, cor, cor, 0.8 * op)} renderOrder={14} />; })}
  </group>);
};

// =====================================================================================================================
// TRONCO HUMANO DE VIDRO — manequim liso (torno elíptico), esterno, costelas, coluna, coração e estômago foscos, faringe.
// Coordenadas do esôfago (o eixo do esôfago em x = 0, z = 0; peito para +z). Altura total ≈ 0,9 m.
// =====================================================================================================================
const PERFIL: [number, number][] = [[0.001, -0.44], [0.12, -0.435], [0.155, -0.4], [0.165, -0.3], [0.15, -0.2], [0.155, -0.1], [0.172, 0.0], [0.185, 0.09], [0.19, 0.14], [0.17, 0.18], [0.11, 0.205], [0.052, 0.22], [0.046, 0.25], [0.05, 0.275], [0.08, 0.3], [0.098, 0.34], [0.1, 0.38], [0.09, 0.42], [0.062, 0.455], [0.025, 0.47], [0.001, 0.472]];
export const TORSO = { zc: 0.03, prof: 0.62, boca: [0, 0.322, 0.082] as Vec3, cabeca: [0, 0.37, 0.03] as Vec3 } as const;
export const ESTOMAGO_PTS: Vec3[] = [[0.0, -0.128, 0.0], [0.012, -0.16, 0.008], [0.05, -0.186, 0.016], [0.092, -0.17, 0.02], [0.11, -0.128, 0.018], [0.1, -0.095, 0.012]];
export const FARINGE_PTS: Vec3[] = [[0, 0.322, 0.075], [0, 0.31, 0.04], [0, 0.285, 0.012], [0, 0.235, 0.002], [0, 0.17, 0], [0, 0.128, 0]];
export const matVidroCorpo = (k: string) => mat(`tVidro${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.vidro, transparent: true, opacity: 0.28, transmission: 0.2, thickness: 0.02, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, ior: 1.4, sheen: 0.6, sheenColor: new THREE.Color(CE.vidroL), emissive: new THREE.Color(CE.ceuF), emissiveIntensity: 0.06, depthWrite: false, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
export const matFosco = (k: string, cor: string = CE.fosco) => mat(`tFosco${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: 0.55, roughness: 0.6, clearcoat: 0.4, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: 0.05, depthWrite: false })) as THREE.MeshPhysicalMaterial;
const geoCostela = (i: number) => G(`costela${i}`, () => {
  const y = 0.135 - i * 0.034, rx = 0.13 + 0.012 * Math.sin((i / 6) * Math.PI), rz = 0.082, pts: THREE.Vector3[] = [];
  for (let s = 0; s <= 30; s++) { const a = mix(0.32, 2.85, s / 30); pts.push(new THREE.Vector3(rx * Math.sin(a), y - 0.035 * (1 - a / 3) + 0.03 * 0.5, TORSO.zc + rz * Math.cos(a))); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0055, 8, false);
});
export type TroncoP = { k: string; op?: number; orgaos?: number; pele?: number; faringe?: number; estomago?: number; coracao?: number; brilhoEsterno?: number };
export const TroncoVidro: React.FC<TroncoP> = ({ k, op = 1, orgaos = 1, pele = 1, faringe = 1, estomago = 1, coracao = 1, brilhoEsterno = 0 }) => {
  const gPele = G("troncoLathe", () => { const g = new THREE.LatheGeometry(PERFIL.map(([r, y]) => new THREE.Vector2(r, y)), 72); g.scale(1, 1, TORSO.prof); g.translate(0, 0, TORSO.zc); g.computeVertexNormals(); return g; });
  const mP = matVidroCorpo(k); mP.opacity = 0.26 * op * pele;
  const mO = matFosco(`o${k}`); mO.opacity = 0.5 * op * orgaos;
  const mC = matFosco(`c${k}`, "#E7CAD2"); mC.opacity = 0.5 * op * orgaos * coracao;
  const mE = matFosco(`e${k}`, "#F0D2C6"); mE.opacity = 0.62 * op * estomago;
  const mEst = acende(matFosco(`es${k}`), 0.05 + 1.2 * brilhoEsterno, brilhoEsterno > 0.01 ? CE.coral : CE.fosco); mEst.opacity = 0.55 * op * orgaos;
  const mF = mat(`tFar${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.mucosa, roughness: 0.3, clearcoat: 1, transparent: true, opacity: 1, sheen: 0.4, sheenColor: new THREE.Color("#FFE3E0") })) as THREE.MeshPhysicalMaterial;
  mF.opacity = op * faringe; mF.depthWrite = op * faringe > 0.98;
  const gEst = G("estomago", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ESTOMAGO_PTS.map((q) => new THREE.Vector3(...q)), false, "centripetal"), 60, 0.03, 24, false));
  const gFar = G("faringe", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(FARINGE_PTS.map((q) => new THREE.Vector3(...q)), false, "centripetal"), 60, 0.0105, 20, false));
  if (op <= 0.003) return null;
  return (<group>
    {pele > 0.003 ? <mesh geometry={gPele} material={mP} renderOrder={15} /> : null}
    {faringe > 0.003 ? <mesh geometry={gFar} material={mF} /> : null}
    {estomago > 0.003 ? <group><mesh geometry={gEst} material={mE} renderOrder={4} /><mesh geometry={bola(20)} material={mE} position={ESTOMAGO_PTS[ESTOMAGO_PTS.length - 1]} scale={0.03} renderOrder={4} /><mesh geometry={bola(20)} material={mE} position={ESTOMAGO_PTS[2]} scale={[0.04, 0.036, 0.034]} renderOrder={4} /></group> : null}
    {orgaos > 0.003 ? <group>
      {Array.from({ length: 7 }, (_, i) => <group key={i}><mesh geometry={geoCostela(i)} material={mO} renderOrder={6} /><mesh geometry={geoCostela(i)} material={mO} scale={[-1, 1, 1]} renderOrder={6} /></group>)}
      <mesh geometry={caixa(0.03, 0.17, 0.012, 0.4, 3)} material={mEst} position={[0, 0.05, TORSO.zc + 0.086]} renderOrder={7} />
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} geometry={caixa(0.026, 0.02, 0.024, 0.35, 2)} material={mO} position={[0, 0.2 - i * 0.03, -0.05]} renderOrder={6} />)}
      {coracao > 0.003 ? <mesh geometry={bola(28)} material={mC} position={[0.024, -0.03, 0.062]} rotation={[0, 0, -0.45]} scale={[0.042, 0.054, 0.036]} renderOrder={5} /> : null}
    </group> : null}
  </group>);
};
/** a linha tracejada menta: o caminho da comida da boca até o estômago (traços instanciados) */
export const CAMINHO_COMIDA: Vec3[] = [...FARINGE_PTS.map((q) => [q[0], q[1], q[2] + 0.012] as Vec3), [0, 0.06, 0.012], [0, -0.06, 0.012], [0, -0.128, 0.012], [0.02, -0.165, 0.03], [0.05, -0.18, 0.04]];
export const Tracejado: React.FC<{ pts: Vec3[]; ate: number; a?: number; k: string; t?: number; cor?: string; r?: number; n?: number }> = ({ pts, ate, a = 1, k, t = 0, cor = CE.menta, r = 0.0016, n = 60 }) => {
  const curva = React.useMemo(() => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, "centripetal"), [chaveDe(pts)]); // eslint-disable-line react-hooks/exhaustive-deps
  if (a <= 0.003 || ate <= 0.003) return null;
  const m = acende(matE(`trac${k}`, cor, { roughness: 0.15, clearcoat: 1, transparent: true }), 1.1, cor, cor, Math.min(1, a));
  const v = new THREE.Vector3(), tg = new THREE.Vector3(), L = curva.getLength();
  return <Inst g={cil(1, 1, 1, 10)} m={m} n={n} ordem={16} f={(i, o) => {
    const u = (i + 0.5 + ((t * 60) / 60) % 1) / n; if (u > ate) { o.scale.setScalar(0); return; }
    curva.getPointAt(c01(u), v); curva.getTangentAt(c01(u), tg); o.position.copy(v); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
    const e = c01((ate - u) * n / 1.5); o.scale.set(r, (L / n) * 0.55 * e, r);
  }} />;
};
/** a seta da gravidade (vidro menta → cinza, apontando para baixo); `k` cresce, `cinza` 0–1 */
export const SetaGravidade: React.FC<{ p: Vec3; L: number; k: number; cinza?: number; r?: number; chave: string; dir?: Vec3 }> = ({ p, L, k, cinza = 0, r = 0.006, chave, dir = [0, -1, 0] }) => {
  if (k <= 0.003) return null;
  const cor = mixCor(CE.menta, CE.cinza, cinza), v = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v), Lk = L * k;
  const m = acende(matE(`grav${chave}`, cor, { roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85, transmission: 0.15 }), 0.9 * (1 - 0.85 * cinza), cor, cor, 0.88);
  return (<group position={p} quaternion={q}>
    <mesh geometry={cil(1, 1, 1, 18)} scale={[r, Math.max(0.0001, Lk - r * 4.5), r]} position={[0, (Lk - r * 4.5) / 2, 0]} material={m} />
    <mesh geometry={G("pontaGrav", () => new THREE.ConeGeometry(1, 1, 24))} scale={[r * 2.6, r * 4.6 * Math.min(1, k * 2), r * 2.6]} position={[0, Lk - r * 2.3, 0]} material={m} />
  </group>);
};

// =====================================================================================================================
// CORTE TRANSVERSAL DA PAREDE EM CAMADAS (S09) e a ÚLCERA vista de cima (S10): lajes com topo em grade (altura h(x,z)),
// frente cortada em z = 0. A cratera é uma bacia redonda em (cx, cz) com raio e profundidade; as camadas de baixo aparecem
// nas paredes da cratera e no corte da frente. Cores por vértice: borda coral (brilho), fundo claro, ácido verde.
// =====================================================================================================================
export const CAMADAS = [{ ep: 0.0035, cor: CE.mucosa }, { ep: 0.0045, cor: CE.camada2 }, { ep: 0.006, cor: CE.camada3 }, { ep: 0.003, cor: CE.camada4 }];
export type CrateraP = { cx: number; cz: number; raio: number; prof: number; borda?: number; brilho?: number; acido?: number; fundoClaro?: number };
const bacia = (c: CrateraP, x: number, z: number) => { const d = Math.hypot(x - c.cx, z - c.cz) / c.raio; return c.prof * (d >= 1 ? 0 : (1 - d * d) ** 1.6); };
const relevo = (x: number, z: number) => 0.00025 * Math.sin(x * 410 + 1.3) * Math.sin(z * 380) + 0.00018 * Math.sin(x * 900 - z * 700);
export const geoCamadas = (c: CrateraP, w = 0.07, d = 0.06, n = 110) => {
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const add = (q: Vec3, cc: THREE.Color) => { pos.push(...q); col.push(cc.r, cc.g, cc.b); return pos.length / 3 - 1; };
  const topo = (x: number, z: number) => relevo(x, z) + 0.0009 * (c.borda ?? 0) * gau((Math.hypot(x - c.cx, z - c.cz) - c.raio) / (c.raio * 0.22)) - bacia(c, x, z);
  let base = 0; const lim: number[] = [0];
  CAMADAS.forEach((L) => { base -= L.ep; lim.push(base); });
  const X = (i: number) => -w / 2 + (w * i) / n, Z = (j: number) => -d + (d * j) / n;
  CAMADAS.forEach((L, li) => {
    const yTop = (x: number, z: number) => Math.min(li === 0 ? topo(x, z) : lim[li], topo(x, z)), yBot = lim[li + 1];
    // topo da camada (só onde a camada existe: yTop > yBot)
    const o = pos.length / 3;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const x = X(i), z = Z(j), y = Math.max(yBot, yTop(x, z));
      _c.set(L.cor);
      if (li === 0) {
        const dd = Math.hypot(x - c.cx, z - c.cz) / c.raio;
        _c.lerp(_d.set(CE.coral), c01((c.brilho ?? 0) * gau((dd - 1) / 0.28) + 0.6 * (c.brilho ?? 0) * sst(1.6, 0.9, dd)));
        _c.lerp(_d.set(CE.acido), c01((c.acido ?? 0) * gau(dd / 0.75) * 0.75));
      }
      if (y <= yTop(x, z) - 1e-6 || yTop(x, z) < lim[li] - 1e-6) { /* fundo exposto da camada */ _c.lerp(_d.set(CE.fundoUlc), 0.35 * (c.fundoClaro ?? 0)); }
      add([x, y, z], _c);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    // frente (corte em z = 0): faixa entre o fundo e o topo da camada
    const o2 = pos.length / 3, cf = new THREE.Color(L.cor).multiplyScalar(0.94);
    for (let i = 0; i <= n; i++) { const x = X(i), yt = Math.max(yBot, yTop(x, 0)); add([x, yt, 0], cf); add([x, yBot, 0], cf); }
    for (let i = 0; i < n; i++) { const a = o2 + 2 * i; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    // laterais
    for (const xs of [-w / 2, w / 2]) { const o3 = pos.length / 3; for (let j = 0; j <= n; j++) { const z = Z(j), yt = Math.max(yBot, yTop(xs, z)); add([xs, yt, z], cf); add([xs, yBot, z], cf); } for (let j = 0; j < n; j++) { const a = o3 + 2 * j; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
export const alturaCamadas = (c: CrateraP, x: number, z: number) => relevo(x, z) + 0.0009 * (c.borda ?? 0) * gau((Math.hypot(x - c.cx, z - c.cz) - c.raio) / (c.raio * 0.22)) - bacia(c, x, z);
export const Camadas: React.FC<{ c: CrateraP; k: string; w?: number; d?: number; n?: number }> = ({ c, k, w, d, n }) => {
  const g = useGeo(`cam${k}${chaveDe(c, w, d, n)}`, () => geoCamadas(c, w, d, n));
  const m = mat(`camM${k}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color("#FFE3E0"), side: THREE.DoubleSide }));
  return <mesh geometry={g} material={m} castShadow receiveShadow />;
};
/** a úlcera vista de cima: superfície de mucosa com dobras suaves e a cratera (borda coral elevada, fundo claro) */
export const geoUlcera = (c: CrateraP, w = 0.08, n = 160) => {
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = -w / 2 + (w * i) / n, z = -w / 2 + (w * j) / n, dd = Math.hypot(x - c.cx, z - c.cz) / c.raio;
    const dob = 0.0006 * (0.5 + 0.5 * Math.cos(x * 260 + 0.6 * Math.sin(z * 90))) ** 2;
    const y = dob + relevo(x, z) + 0.0016 * (c.borda ?? 1) * gau((dd - 1) / 0.3) - bacia(c, x, z);
    _c.set(CE.mucosaF).lerp(_d.set(CE.mucosaL), 0.3 + 0.5 * (dob / 0.0006));
    _c.lerp(_d.set(CE.coral), c01(gau((dd - 1) / 0.42) * (0.85 + 0.15 * (c.brilho ?? 0)) + 0.5 * sst(1.9, 1.0, dd)));
    _c.lerp(_d.set(CE.fundoUlc), c01(sst(0.85, 0.35, dd) * (c.fundoClaro ?? 1)));
    pos.push(x, y, z); col.push(_c.r, _c.g, _c.b);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
export const alturaUlcera = (c: CrateraP, x: number, z: number) => { const dd = Math.hypot(x - c.cx, z - c.cz) / c.raio; return 0.0003 + 0.0016 * (c.borda ?? 1) * gau((dd - 1) / 0.3) - bacia(c, x, z); };
export const Ulcera: React.FC<{ c: CrateraP; k: string }> = ({ c, k }) => {
  const g = useGeo(`ulc${k}${chaveDe(c)}`, () => geoUlcera(c));
  const m = mat(`ulcM${k}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: new THREE.Color("#FFE3E0") }));
  return <mesh geometry={g} material={m} castShadow receiveShadow />;
};

// =====================================================================================================================
// COLUNA DE ÁGUA (S16): meio cilindro azul-céu dentro do tubo, do topo até a frente `yf`, com a onda na frente, superfície
// ondulando e espuma leve (instâncias). Saliva = bolinha azul-céu.
// =====================================================================================================================
export const ColunaAgua: React.FC<{ yTopo: number; yf: number; t: number; k: string; a?: number; r?: number }> = ({ yTopo, yf, t, k, a = 1, r = ESO.R * 0.86 }) => {
  const L = Math.max(0.001, yTopo - yf), ph = (2 * Math.PI * t) / (30 / 60);
  const g = useGeo(`agua${k}${L.toFixed(4)}${Math.round(t * 60) % 30}`, () => {
    const nY = 60, nP = 24, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nY; j++) for (let i = 0; i <= nP; i++) {
      const u = j / nY, y = yf + L * u, f = Math.PI + (Math.PI * i) / nP, onda = 1 + 0.06 * Math.sin(y * 900 - ph + f * 2) + 0.18 * gau((u) / 0.08);
      const rr = r * onda * (1 - 0.35 * (1 - c01(u / 0.05)) ** 2);
      pos.push(rr * Math.cos(f), y, rr * Math.sin(f) * 1.0 + 0.0025 * Math.sin(y * 700 - ph));
    }
    for (let j = 0; j < nY; j++) for (let i = 0; i < nP; i++) { const a0 = j * (nP + 1) + i; idx.push(a0, a0 + 1, a0 + nP + 1, a0 + 1, a0 + nP + 2, a0 + nP + 1); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals(); return gg;
  });
  if (a <= 0.003 || yTopo - yf < 0.001) return null;
  const m = mat(`aguaM${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.ceu, transparent: true, opacity: 0.7, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.33, emissive: new THREE.Color(CE.ceuF), emissiveIntensity: 0.25, side: THREE.DoubleSide, depthWrite: false })) as THREE.MeshPhysicalMaterial;
  m.opacity = 0.72 * a;
  const mE = acende(matE(`espuma${k}`, "#FFFFFF", { transparent: true, roughness: 0.2, depthWrite: false }), 0.5, CE.ceuL, "#FFFFFF", 0.85 * a);
  return (<group>
    <mesh geometry={g} material={m} renderOrder={9} />
    <Inst g={bola(8)} m={mE} n={70} ordem={10} f={(i, o) => {
      const u = hash(i, 81) ** 2 * 0.25, f = Math.PI + Math.PI * hash(i, 83), rr = r * (0.9 + 0.12 * hash(i, 85)), y = yf + L * u + 0.0012 * Math.sin(ph + 5 * hash(i, 87));
      o.position.set(rr * Math.cos(f), y, rr * Math.sin(f) + 0.002);
      o.scale.setScalar(0.00028 * (0.6 + hash(i, 89)) * c01(L / 0.01));
    }} />
  </group>);
};

// =====================================================================================================================
// RELÓGIO FANTASMA (S14): só aro, marcas e ponteiros em vidro, SEM números
// =====================================================================================================================
export const RelogioFantasma: React.FC<{ p: Vec3; R: number; s: number; giro: number; k: string; rot?: Vec3 }> = ({ p, R, s, giro, k, rot = [0, 0, 0] }) => {
  if (s <= 0.003) return null;
  const m = acende(matE(`rel${k}`, CE.ceuL, { transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, depthWrite: false }), 0.45, CE.ceu, CE.ceuL, 0.6);
  const mp = acende(matE(`relP${k}`, CE.mant, { transparent: true, opacity: 0.8, roughness: 0.1, clearcoat: 1, depthWrite: false }), 0.7, CE.mant, "#FFF1B8", 0.85);
  return (<group position={p} rotation={rot} scale={s}>
    <mesh geometry={G("relAro", () => new THREE.TorusGeometry(1, 0.035, 12, 96))} material={m} scale={R} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return <mesh key={i} geometry={caixa(0.06, i % 3 === 0 ? 0.2 : 0.12, 0.04, 0.3, 2)} material={m} scale={R} position={[R * 0.85 * Math.sin(a), R * 0.85 * Math.cos(a), 0]} rotation={[0, 0, -a]} />; })}
    <mesh geometry={caixa(0.05, 0.62, 0.03, 0.4, 2)} material={mp} scale={R} position={[R * 0.31 * Math.sin(giro), R * 0.31 * Math.cos(giro), 0.01 * R]} rotation={[0, 0, -giro]} />
    <mesh geometry={caixa(0.07, 0.42, 0.03, 0.4, 2)} material={mp} scale={R} position={[R * 0.21 * Math.sin(giro / 12), R * 0.21 * Math.cos(giro / 12), 0.02 * R]} rotation={[0, 0, -giro / 12]} />
    <mesh geometry={bola(16)} material={mp} scale={R * 0.07} />
  </group>);
};

// =====================================================================================================================
// BULA pop-up (S15): papel de 3 painéis que se desdobra sobre a mesa (linhas cinza abstratas, sem texto) e os dois ícones
// de vidro que se levantam: o COPO CHEIO de água azul-céu e o BONECO-PICTOGRAMA em pé (não é o Palito).
// =====================================================================================================================
export const BULA = { w: 0.12, h: 0.17 } as const;
const PainelBula: React.FC<{ k: string; seed: number }> = ({ k, seed }) => {
  const mPap = mat(`bulaP${k}`, () => new THREE.MeshStandardMaterial({ color: "#EEF0F3", roughness: 0.85, side: THREE.DoubleSide }));
  const mLin = mat(`bulaL${k}`, () => new THREE.MeshStandardMaterial({ color: "#A3ACB8", roughness: 0.9 }));
  return (<group>
    <mesh geometry={caixa(BULA.w, 0.0012, BULA.h, 0.1, 2)} material={mPap} receiveShadow castShadow />
    {Array.from({ length: 13 }, (_, i) => { const L = BULA.w * (0.45 + 0.4 * hash(i + seed, 91)); return <mesh key={i} geometry={caixa(1, 1, 1, 0.3, 1)} material={mLin} position={[-BULA.w / 2 + 0.012 + L / 2, 0.0008, -BULA.h / 2 + 0.018 + i * 0.0108]} scale={[L, 0.0004, 0.0028]} />; })}
  </group>);
};
export const Bula: React.FC<{ abre: number; k: string }> = ({ abre, k }) => {
  const a = (1 - c01(abre)) * Math.PI * 0.96;
  return (<group>
    <PainelBula k={k} seed={0} />
    <group position={[-BULA.w / 2, 0.0006, 0]} rotation={[0, 0, -a]}><group position={[-BULA.w / 2, 0.0006, 0]}><PainelBula k={k} seed={20} /></group></group>
    <group position={[BULA.w / 2, 0.0012, 0]} rotation={[0, 0, a * 0.98]}><group position={[BULA.w / 2, 0.0006, 0]}><PainelBula k={k} seed={40} /></group></group>
  </group>);
};
export const CopoIcone: React.FC<{ p: Vec3; k: number; s?: number; chave: string; cheio?: number; vazio?: boolean }> = ({ p, k, s = 1, chave, cheio = 1, vazio = false }) => {
  if (k <= 0.003) return null;
  const mV = mat(`copoV${chave}`, () => new THREE.MeshPhysicalMaterial({ color: "#E6F4FF", transparent: true, opacity: 0.3, roughness: 0.03, clearcoat: 1, transmission: 0.3, thickness: 0.003, side: THREE.DoubleSide, depthWrite: false, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF") }));
  const mA = mat(`copoA${chave}`, () => new THREE.MeshPhysicalMaterial({ color: CE.ceu, transparent: true, opacity: 0.8, roughness: 0.04, clearcoat: 1, emissive: new THREE.Color(CE.ceuF), emissiveIntensity: 0.3 }));
  const H = 0.05, R = 0.019;
  return (<group position={p} scale={s * k} rotation={[-(1 - k) * Math.PI * 0.5, 0, 0]}>
    <mesh geometry={cil(R, R * 0.82, H, 40, true)} material={mV} position={[0, H / 2, 0]} renderOrder={10} />
    <mesh geometry={cil(R * 0.82, R * 0.82, 0.003, 40)} material={mV} position={[0, 0.0015, 0]} />
    {!vazio && cheio > 0.01 ? <mesh geometry={cil(R * 0.94, R * 0.8, H * 0.82, 40)} material={mA} position={[0, (H * 0.82 * cheio) / 2 + 0.002, 0]} scale={[1, cheio, 1]} renderOrder={9} /> : null}
  </group>);
};
export const BonecoIcone: React.FC<{ p: Vec3; k: number; s?: number; chave: string }> = ({ p, k, s = 1, chave }) => {
  if (k <= 0.003) return null;
  const m = acende(matE(`bon${chave}`, CE.menta, { transparent: true, opacity: 0.8, roughness: 0.05, clearcoat: 1, transmission: 0.2 }), 0.35, CE.menta, CE.mentaL, 0.85);
  const r = 0.0045;
  return (<group position={p} scale={s * k} rotation={[-(1 - k) * Math.PI * 0.5, 0, 0]}>
    <mesh geometry={bola(20)} material={m} position={[0, 0.056, 0]} scale={0.009} />
    <mesh geometry={cil(r, r, 0.024, 14)} material={m} position={[0, 0.036, 0]} />
    <mesh geometry={cil(r * 0.8, r * 0.8, 0.024, 12)} material={m} position={[-0.0045, 0.012, 0]} rotation={[0, 0, -0.12]} />
    <mesh geometry={cil(r * 0.8, r * 0.8, 0.024, 12)} material={m} position={[0.0045, 0.012, 0]} rotation={[0, 0, 0.12]} />
    <mesh geometry={cil(r * 0.7, r * 0.7, 0.02, 12)} material={m} position={[-0.011, 0.036, 0]} rotation={[0, 0, 0.35]} />
    <mesh geometry={cil(r * 0.7, r * 0.7, 0.02, 12)} material={m} position={[0.011, 0.036, 0]} rotation={[0, 0, -0.35]} />
    <mesh geometry={cil(0.016, 0.016, 0.002, 30)} material={m} position={[0, 0.001, 0]} />
  </group>);
};
export const Mesa: React.FC = () => {
  const m = mat("mesaE", () => new THREE.MeshStandardMaterial({ color: "#3B4A5C", roughness: 0.75 }));
  const mp = mat("mesaP", () => new THREE.MeshStandardMaterial({ color: "#1C2733", roughness: 0.95 }));
  return (<group>
    <mesh geometry={caixa(0.9, 0.02, 0.6, 0.1, 2)} material={m} position={[0, -0.011, 0]} receiveShadow />
    <mesh geometry={G("mesaParede", () => new THREE.PlaneGeometry(3, 2))} material={mp} position={[0, 0.5, -0.32]} />
  </group>);
};

// =====================================================================================================================
// EXTRAS DO QUARTO À NOITE (o quarto é o do kit anatomia): abajur aceso (luz quente com rampa), copo VAZIO e cartela
// =====================================================================================================================
export const QuartoExtras: React.FC<{ abajur: number; x0: number }> = ({ abajur, x0 }) => {
  const mCart = mat("qCart", () => new THREE.MeshPhysicalMaterial({ color: "#C9D2DC", metalness: 0.6, roughness: 0.3 }));
  const mBol = mat("qBol", () => new THREE.MeshStandardMaterial({ color: CE.giz, roughness: 0.8 }));
  const mCup = mat("qCupula", () => new THREE.MeshStandardMaterial({ color: "#F2E3C2", roughness: 0.9, emissive: new THREE.Color("#FFC66B"), emissiveIntensity: 0, side: THREE.DoubleSide })) as THREE.MeshStandardMaterial;
  mCup.emissiveIntensity = 1.4 * abajur;
  const xl = x0 - 0.5;
  return (<group>
    <mesh geometry={cil(0.06, 0.1, 0.12, 20, true)} material={mCup} position={[xl, 0.8, -0.25]} />
    {abajur > 0.003 ? <pointLight position={[xl, 0.78, -0.25]} intensity={2.4 * abajur} distance={3.2} decay={1.6} color="#FFC67A" /> : null}
    {abajur > 0.003 ? <Brilho p={[xl, 0.8, -0.2]} r={0.32} cor="#FFC67A" a={0.55 * abajur} k="abajur" /> : null}
    <CopoIcone p={[x0 - 0.3, 0.5, -0.08]} k={1} s={1.5} chave="quarto" vazio />
    <group position={[x0 - 0.42, 0.503, 0.0]} rotation={[0, 0.5, 0]}>
      <mesh geometry={caixa(0.09, 0.004, 0.05, 0.2, 2)} material={mCart} receiveShadow />
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={bola(12)} material={mBol} position={[-0.03 + (i % 4) * 0.02, 0.003, -0.011 + Math.floor(i / 4) * 0.022]} scale={[0.0055, 0.0025, 0.0035]} />)}
    </group>
  </group>);
};
