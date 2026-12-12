// Kit "cabelo" (Short "Cortar as pontas faz o cabelo crescer mais rápido?"): cores reservadas, a TESOURA de aço escovado
// (duas lâminas extrudadas com brilho de borda azul-céu, parafuso, cabos coral-escuro, envMap simples pintado em canvas),
// a MECHA (feixe de fios castanho-escuros #3A2418 numa malha só, com brilho quente que corre por fios individuais, ondas e
// a dobra na tesoura), o FIO RACHADO EM Y do primeiro plano, o FIO MACRO (haste âmbar translúcida com a CUTÍCULA em
// escamas cinza-azuladas como telhas, interior vazio, ponta cortada reta ou selada, a FENDA coral que sobe como o carrinho
// de um ZÍPER com dentes pérola nos dois lados, a QUEBRA com fragmentos), a RAIZ (bulbo de vidro rosa-claro dentro da
// derme, papila MENTA luminosa, células menta subindo e empurrando o fio), a RÉGUA de vidro com a marca de 1 cm, o
// CALENDÁRIO de maquete, a UNHA marfim, a ETIQUETA 3D, o PONTO DE INTERROGAÇÃO de vidro, o SALÃO DE MAQUETE à noite
// (parede azul-petróleo #1E3A4A, espelho com luzes quentes, bancada, cadeira) e o fundo desfocado do salão (bokeh, CSS).
// Metros. Tudo é função fechada do quadro (nada guarda estado entre quadros).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta } from "../banho/base";
import type { Vec3 } from "../Planeta3D";

export const CC = {
  cabelo: "#3A2418", cabeloL: "#5A3A26", cabeloF: "#24160E", brilhoQ: "#C98A52", // o cabelo e o brilho quente
  ambar: "#C98B4A", ambarL: "#E9B77A", ambarF: "#8A5526", // o fio em macro (queratina translúcida)
  cuticula: "#D8C2A2", cuticulaF: "#A88E6E", // escamas (telhas) âmbar-pálidas
  coral: "#FF7A66", coralL: "#FFC2B4", coralF: "#E2563F", // rachadura, quebra, dano
  menta: "#5FE0B6", mentaL: "#B8F3DE", mentaF: "#2FB88C", // raiz viva, crescimento, corte limpo
  ceu: "#9ED6F7", ceuL: "#D8EFFC", // brilho de borda do aço e da queratina
  petroleo: "#1E3A4A", petroleoF: "#10222C", petroleoL: "#2D5568", // o salão à noite
  pessego: "#F3C9A8", derme: "#F4C4CC", rosa: "#F7CCD6", // epiderme, derme, bulbo
  aco: "#C9D1D9", acoF: "#8D98A5", cabo: "#9A4A3C", // a tesoura e a régua
  perola: "#F3F6FD", mant: "#F7DC72", mantL: "#FFF1B8", marfim: "#F2E6CC", // brilhos, destaques, a unha
  madeira: "#5A3B28", madeiraF: "#3A2618", traco: "#2A1C12", quente: "#FFD59A",
} as const;
/** períodos (s) que dividem os 1860 quadros do vídeo a 60 fps (1860 = 2²·3·5·31) */
export const PERC = { p10: 10 / 60, p12: 0.2, p15: 0.25, p20: 1 / 3, p30: 0.5, p31: 31 / 60, p60: 1, p62: 62 / 60, p93: 1.55, p124: 124 / 60, p155: 155 / 60, p186: 3.1, p310: 310 / 60, p372: 6.2, p465: 7.75, p620: 620 / 60, p930: 15.5 } as const;
export const ondaC = (t: number, per: number, fase = 0) => Math.sin((2 * Math.PI * t) / per + fase);
const V = (a: Vec3) => new THREE.Vector3(...a);
const RAD = Math.PI / 180;

// ---------- materiais ----------
/** material com emissivo ajustável por quadro (um por `k`) */
export const matC = (k: string, cor: string, base: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`cb${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15, ...base })) as THREE.MeshPhysicalMaterial;
export const liga = <T extends THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>(m: T, i: number, emis?: string, cor?: string, op?: number): T => { m.emissiveIntensity = i; if (emis) m.emissive.set(emis); if (cor) m.color.set(cor); if (op !== undefined) m.opacity = op; return m; };
/** casca de vidro barata (transparente, sem transmissão) */
export const matVidroC = (cor: string, op: number, k: string, emis = 0.12) => mat(`cbVidro${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0, depthWrite: false, side: THREE.DoubleSide, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: emis })) as THREE.MeshPhysicalMaterial;
/** o ambiente refletido pelo aço: salão à noite (petróleo escuro, faixa de luzes quentes do espelho, céu claro em cima) */
export const texEnv = () => {
  const t = pinta("envSalaoC", 512, 256, (g) => {
    const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, "#DCEBF5"); lg.addColorStop(0.28, "#6F93A8"); lg.addColorStop(0.5, "#1E3A4A"); lg.addColorStop(1, "#0B1820");
    g.fillStyle = lg; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 9; i++) { const x = 40 + i * 52, r = g.createRadialGradient(x, 118, 0, x, 118, 26); r.addColorStop(0, "rgba(255,230,180,1)"); r.addColorStop(1, "rgba(255,200,130,0)"); g.fillStyle = r; g.fillRect(x - 30, 88, 60, 60); }
    g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(300, 40, 120, 14);
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
};
export const matAco = (k = "a") => mat(`cbAco${k}`, () => new THREE.MeshPhysicalMaterial({ color: CC.aco, metalness: 1, roughness: 0.17, envMap: texEnv(), envMapIntensity: 2.1, clearcoat: 0.5, clearcoatRoughness: 0.2, anisotropy: 0.85, emissive: new THREE.Color(CC.ceu), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
const texHalo = () => pinta("haloCb", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.55)"); r.addColorStop(0.6, "rgba(255,255,255,0.14)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
/** brilho macio (sprite aditivo) */
export const HaloC: React.FC<{ p: Vec3; r: number; cor: string; a: number; k: string; frente?: boolean }> = ({ p, r, cor, a, k, frente = false }) => {
  if (a <= 0.003 || r <= 0) return null;
  const m = mat(`haloCb${k}${frente}`, () => new THREE.SpriteMaterial({ map: texHalo(), transparent: true, depthWrite: false, depthTest: !frente, blending: THREE.AdditiveBlending })) as THREE.SpriteMaterial;
  m.color.set(cor); m.opacity = Math.min(1, a);
  return <sprite position={p} scale={[2 * r, 2 * r, 1]} material={m} renderOrder={frente ? 30 : 12} />;
};

// ---------- tubo de raio variável (uma malha para muitos fios) ----------
/** monta UMA geometria com vários tubos: cada tubo = pontos + raio(u) + cor(u) por vértice */
export const tubos = (fios: { pts: Vec3[]; r: (u: number) => number; cor: (u: number) => [number, number, number] }[], radial = 6) => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  let base = 0;
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1), tmp = new THREE.Vector3();
  for (const f of fios) {
    const n = f.pts.length; if (n < 2) continue;
    const P = f.pts.map(V);
    for (let i = 0; i < n; i++) {
      T.copy(P[Math.min(n - 1, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize();
      tmp.copy(Math.abs(T.z) > 0.9 ? new THREE.Vector3(1, 0, 0) : up); N.crossVectors(T, tmp).normalize(); B.crossVectors(T, N).normalize();
      const u = i / (n - 1), rr = f.r(u), c = f.cor(u);
      for (let k = 0; k <= radial; k++) { const a = (k / radial) * Math.PI * 2, dx = N.x * Math.cos(a) + B.x * Math.sin(a), dy = N.y * Math.cos(a) + B.y * Math.sin(a), dz = N.z * Math.cos(a) + B.z * Math.sin(a); pos.push(P[i].x + dx * rr, P[i].y + dy * rr, P[i].z + dz * rr); nor.push(dx, dy, dz); col.push(c[0], c[1], c[2]); }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < radial; k++) { const a = base + i * (radial + 1) + k, b = a + radial + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
    base += n * (radial + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
};
/** malha que é refeita a cada quadro (a geometria muda com o tempo) */
export const MalhaViva: React.FC<{ geo: THREE.BufferGeometry; m: THREE.Material; ordem?: number; sombra?: boolean }> = ({ geo, m, ordem = 0, sombra = false }) => {
  React.useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={m} renderOrder={ordem} castShadow={sombra} frustumCulled={false} />;
};
const rgb = (c: string): [number, number, number] => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; };
const mixRgb = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// =====================================================================================================================
// A TESOURA (origem = parafuso; lâminas ao longo de −x, cabos em +x; abre no plano XY, eixo do parafuso = z)
// =====================================================================================================================
const LAM = 0.36;
const geoLamina = () => G("cbLamina", () => {
  const s = new THREE.Shape();
  s.moveTo(0.02, 0.0); s.lineTo(-0.02, 0.0); s.quadraticCurveTo(-0.2, 0.0, -LAM, 0.004); // gume (reto)
  s.quadraticCurveTo(-0.25, 0.03, -0.06, 0.03); s.quadraticCurveTo(0.0, 0.03, 0.02, 0.016); s.lineTo(0.02, 0.0); // costas
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0016, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -0.003); return g;
});
const geoCabo = () => G("cbCabo", () => new THREE.TorusGeometry(0.036, 0.009, 12, 40));
const geoHaste = () => G("cbHaste", () => new THREE.BoxGeometry(0.1, 0.014, 0.008));
export type TesouraP = { p: Vec3; rot?: Vec3; s?: number; /** 0 fechada … 1 aberta (meio-ângulo de 20°) */ abre: number; /** brilho de borda azul-céu (0–1) */ borda?: number; /** posição (0–1, da ponta ao parafuso) do brilho que corre pelo aço; < 0 = sem */ corre?: number };
/** a lâmina de cima (sinal +1) e a de baixo (−1) */
const Lamina: React.FC<{ sinal: number; ang: number; borda: number; corre: number }> = ({ sinal, ang, borda, corre }) => {
  const mA = matAco(sinal > 0 ? "a" : "b"); mA.emissiveIntensity = 0.08 * borda;
  const mB = matC(`gume${sinal}`, CC.ceuL, { roughness: 0.1, clearcoat: 1 }); liga(mB, 0.6 + 0.9 * borda, CC.ceu);
  return (<group rotation={[0, 0, sinal * ang]} scale={[1, sinal, 1]}>
    <group position={[0, 0, sinal * 0.0042]}>
      <mesh geometry={geoLamina()} material={mA} castShadow />
      <mesh geometry={G("cbGume", () => new THREE.CylinderGeometry(0.0011, 0.0011, LAM - 0.03, 6))} material={mB} rotation={[0, 0, Math.PI / 2]} position={[-(LAM - 0.03) / 2 - 0.02, 0.0005, 0.0045]} />
      <mesh geometry={geoHaste()} material={mA} position={[0.06, -0.012, 0]} rotation={[0, 0, -0.35]} castShadow />
      <mesh geometry={geoCabo()} material={matC("cabo", CC.cabo, { roughness: 0.42, clearcoat: 0.9 })} position={[0.13, -0.045, 0]} scale={[1.15, 0.85, 1]} castShadow />
      {corre >= 0 && corre <= 1 ? <HaloC p={[-LAM * (1 - corre), 0.004, 0.008]} r={0.05} cor={CC.ceuL} a={0.9 * Math.sin(Math.PI * corre)} k={`corre${sinal}`} frente /> : null}
    </group>
  </group>);
};
export const Tesoura: React.FC<TesouraP> = ({ p, rot = [0, 0, 0], s = 1, abre, borda = 0.3, corre = -1 }) => s <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={s}>
    <Lamina sinal={1} ang={-20 * RAD * c01(abre)} borda={borda} corre={corre} />
    <Lamina sinal={-1} ang={-20 * RAD * c01(abre)} borda={borda} corre={corre} />
    <mesh geometry={G("cbParafuso", () => new THREE.CylinderGeometry(0.009, 0.009, 0.02, 20))} material={matAco("p")} rotation={[Math.PI / 2, 0, 0]} />
  </group>
);
/** ponto do mundo onde as lâminas se cruzam a uma fração `u` do gume (para dobrar a mecha) */
export const pontoGume = (t: TesouraP, u: number): Vec3 => { const o = new THREE.Object3D(); o.position.set(...t.p); o.rotation.set(...(t.rot ?? [0, 0, 0])); o.scale.setScalar(t.s ?? 1); o.updateMatrixWorld(); const v = new THREE.Vector3(-LAM * u, 0, 0).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; };

// =====================================================================================================================
// A MECHA: fios que saem da pele (y = 0) em volta de `raiz`, se juntam e sobem até as pontas (y ≈ alt); uma malha só
// =====================================================================================================================
export type MechaP = {
  raiz: Vec3; n?: number; alt?: number; larg?: number; semente?: number; t: number;
  /** amplitude das ondas (0 = esticada) e fase */ onda?: number;
  /** dobra na tesoura: altura do gume, força (0–1) e x do gume */ dobraY?: number; dobra?: number;
  /** giro da mecha em volta do eixo vertical (rad) */ giro?: number;
  /** mostra só os fios acima de y0 (corta embaixo, fora do quadro) */ r?: number; corte?: number;
};
type Fio = { x0: number; z0: number; xt: number; zt: number; h: number; ph: number; tom: number; g: number };
export const fiosMecha = (n: number, larg: number, alt: number, sem: number): Fio[] => Array.from({ length: n }, (_, i) => {
  const a = hash(i, sem + 1) * 2 * Math.PI, rr = Math.sqrt(hash(i, sem + 2));
  return { x0: 0.5 * larg * rr * Math.cos(a) * 1.6, z0: -0.5 * larg * rr * Math.abs(Math.sin(a)) * 1.4 - 0.004, xt: larg * (hash(i, sem + 3) - 0.5) * 1.25, zt: -larg * 0.45 * hash(i, sem + 4), h: alt * (0.9 + 0.1 * hash(i, sem + 5)), ph: 2 * Math.PI * hash(i, sem + 6), tom: hash(i, sem + 7), g: hash(i, sem + 8) };
});
/** curva de um fio da mecha */
export const curvaFio = (f: Fio, o: Required<Pick<MechaP, "raiz" | "t" | "onda" | "dobraY" | "dobra" | "giro">>, nPts = 30): Vec3[] => {
  const pts: Vec3[] = [], cg = Math.cos(o.giro), sg = Math.sin(o.giro);
  for (let i = 0; i < nPts; i++) {
    const u = i / (nPts - 1), y = f.h * u;
    const junta = Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 0.6; // os fios se juntam no meio e abrem um pouco nas pontas
    let x = mix(f.x0, f.xt, u) * mix(1, 0.55, junta), z = mix(f.z0, f.zt, u) * mix(1, 0.6, junta);
    x += o.onda * 0.016 * Math.sin(11 * u - (2 * Math.PI * o.t) / PERC.p62 + f.ph) * u;
    z += o.onda * 0.006 * Math.sin(7 * u - (2 * Math.PI * o.t) / PERC.p93 + 1.7 * f.ph) * u;
    // a dobra das lâminas: os fios perto do gume são empurrados para o centro e para trás
    const d = Math.exp(-(((y - o.dobraY) / 0.035) ** 2)) * o.dobra; x *= 1 - 0.45 * d; z -= 0.012 * d;
    pts.push([o.raiz[0] + x * cg + z * sg, o.raiz[1] + y, o.raiz[2] - x * sg + z * cg]);
  }
  return pts;
};
const TONS = [rgb("#6A4430"), rgb("#83573A"), rgb("#4E3122")];
const QUENTE = rgb("#E6A464");
export const matCabelo = () => mat("cbCabeloV", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.9, sheenColor: new THREE.Color("#C98A52"), sheenRoughness: 0.35 }));
export const Mecha: React.FC<MechaP> = ({ raiz, n = 46, alt = 0.95, larg = 0.11, semente = 3, t, onda = 1, dobraY = 0.7, dobra = 0, giro = 0, r = 0.0042, corte = -1 }) => {
  const fios = fiosMecha(n, larg, alt, semente);
  const geo = tubos(fios.map((f) => {
    const pts = curvaFio(f, { raiz, t, onda, dobraY, dobra, giro });
    const base = TONS[Math.floor(f.tom * 3) % 3];
    // brilho quente que corre por fios individuais: uma faixa por fio, período de 124 quadros (fase 0 no quadro 0)
    const g = (((t / PERC.p124 + f.g) % 1) + 1) % 1;
    const sel = corte >= 0 ? pts.filter((q) => q[1] >= corte) : pts;
    return { pts: sel.length >= 2 ? sel : pts.slice(-2), r: (u: number) => r * (u > 0.94 ? Math.max(0.25, 1 - (u - 0.94) / 0.06 * 0.6) : 1), cor: (u: number) => mixRgb(base, QUENTE, 0.9 * Math.exp(-(((u - g * 1.3 + 0.15) / 0.1) ** 2)) * (f.g > 0.35 ? 1 : 0.35)) };
  }), 6);
  return <MalhaViva geo={geo} m={matCabelo()} sombra />;
};

// ---------- o fio rachado em Y do primeiro plano (coral na fenda) ----------
export type FioYP = { base: Vec3; alt: number; garfo: number; abre?: number; t: number; balanca?: number; /** brilho coral que percorre a fenda (0–1; < 0 = sem) */ corre?: number; brilho?: number; r?: number; dobraY?: number; dobra?: number };
export const FioY: React.FC<FioYP> = ({ base, alt, garfo, abre = 1, t, balanca = 0, corre = -1, brilho = 1, r = 0.0048, dobraY = 0.7, dobra = 0 }) => {
  const sw = (y: number) => (0.006 * Math.sin((2 * Math.PI * t) / PERC.p62) + balanca * 0.02 * Math.sin((2 * Math.PI * t) / PERC.p31)) * (y / alt) ** 2;
  const dob = (y: number) => 1 - 0.45 * dobra * Math.exp(-(((y - dobraY) / 0.035) ** 2));
  const tronco: Vec3[] = Array.from({ length: 22 }, (_, i) => { const y = garfo * (i / 21); return [base[0] + (0.004 * Math.sin(5 * y) + sw(y)) * dob(y), base[1] + y, base[2] + 0.045 * (y / alt) ** 2]; });
  const top = tronco[tronco.length - 1];
  const ramo = (s: number): Vec3[] => Array.from({ length: 14 }, (_, i) => { const u = i / 13, y = garfo + (alt - garfo) * u; return [top[0] + s * abre * 0.03 * u ** 1.2 + sw(y) - sw(garfo), base[1] + y, base[2] + 0.045 * (y / alt) ** 2 + s * 0.004 * u]; });
  const cB = rgb("#6A4430"), cC = rgb(CC.coral);
  const geo = tubos([
    { pts: tronco, r: () => r, cor: (u) => mixRgb(cB, cC, brilho * 0.95 * c01((u - 0.72) / 0.28)) },
    ...[1, -1].map((s) => ({ pts: ramo(s), r: (u: number) => r * 0.7 * (1 - 0.45 * u), cor: (u: number) => mixRgb(cB, cC, brilho * (0.75 + 0.25 * u)) })),
  ], 7);
  const m = mat("cbFioY", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1, sheen: 0.8, sheenColor: new THREE.Color(CC.coralL), emissive: new THREE.Color(CC.coral), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
  m.emissiveIntensity = 0.35 * brilho;
  const cr = corre >= 0 && corre <= 1 ? [mix(top[0], top[0], corre), base[1] + garfo + (alt - garfo) * corre * 0.6, base[2] + 0.006] as Vec3 : null;
  return (<group>
    <MalhaViva geo={geo} m={m} sombra />
    {/* a fenda acesa entre os dois ramos */}
    <MalhaViva geo={tubos([{ pts: [top, ...ramo(0).slice(1, 8)], r: () => r * 0.22, cor: () => cC }], 5)} m={liga(matC("fendaY", CC.coral, { roughness: 0.2 }), 1.4 * brilho, CC.coral)} />
    <HaloC p={[top[0], top[1], top[2] + 0.004]} r={0.028} cor={CC.coral} a={0.75 * brilho} k="garfoY" />
    {cr ? <HaloC p={cr} r={0.034} cor={CC.coralL} a={0.9 * Math.sin(Math.PI * corre)} k="correY" frente /> : null}
  </group>);
};

// =====================================================================================================================
// O FIO MACRO: haste âmbar translúcida ao longo de +y (base em y = 0, ponta em y = L); cutícula em escamas (telhas) com a
// borda livre apontando para a ponta; FENDA a partir da ponta (comprimento `fenda`) com dois ramos e dentes de zíper.
// =====================================================================================================================
export type FioMacroP = {
  L: number; R?: number; chave: string; t: number;
  /** comprimento da fenda a partir da ponta (0 = inteiro) e abertura dos ramos (0–1) */ fenda?: number; abre?: number;
  /** quantos dentes do zíper estão abertos (0–1, do fim para o garfo) e brilho coral (0–1) */ dentes?: number; coral?: number;
  /** a fenda apaga em menta (0–1) */ menta?: number;
  /** ponta: "reta" (cortada), "selada" (corte limpo com anel menta), "esfiapada" (pontas soltas), "natural" (afina) */ ponta?: "reta" | "selada" | "esfiapada" | "natural";
  selado?: number; /** brilho pérola que corre pela superfície (0–1; < 0 = sem) */ perola?: number;
  /** escamas (cutícula) visíveis */ escamas?: boolean; /** mostra só de y0 em diante (a parte de baixo fica fora do quadro) */ y0?: number;
  /** pulso coral da fenda (0–1) */ pulso?: number;
};
const geoEscama = (R: number) => G(`cbEscama${R}`, () => { const g = new THREE.CylinderGeometry(R * 1.065, R * 1.005, R * 0.95, 10, 1, true, 0, (2 * Math.PI) / 5 * 1.22); return g; });
const matEscama = () => mat("cbEscama", () => new THREE.MeshPhysicalMaterial({ color: CC.cuticula, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.6, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color(CC.ceuL) }));
export const matHaste = () => mat("cbHaste", () => new THREE.MeshPhysicalMaterial({ color: CC.ambar, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.62, emissive: new THREE.Color(CC.ambarF), emissiveIntensity: 0.18, sheen: 0.7, sheenColor: new THREE.Color(CC.ceuL), depthWrite: true })) as THREE.MeshPhysicalMaterial;
const matMedula = () => mat("cbMedula", () => new THREE.MeshPhysicalMaterial({ color: CC.ambarF, roughness: 0.3, transparent: true, opacity: 0.4, depthWrite: false }));
/** ponto dos dois ramos na altura y (dentro da fenda): centro de cada ramo */
export const ramoX = (y: number, L: number, fenda: number, abre: number, R: number, s: number) => { const yc = L - fenda, k = c01((y - yc) / Math.max(1e-6, fenda)); return s * (R * 0.45 * Math.min(1, k * 6) + abre * fenda * 0.16 * k ** 1.5); };
export const FioMacro: React.FC<FioMacroP> = ({ L, R = 0.05, chave, t, fenda = 0, abre = 0, dentes = 0, coral = 1, menta = 0, ponta = "reta", selado = 0, perola = -1, escamas = true, y0 = 0, pulso = 0 }) => {
  const yc = L - Math.max(0, fenda), temFenda = fenda > 0.002, passo = R * 0.78;
  const nAneis = Math.ceil(L / passo) + 1;
  const corF = mixCor(CC.coral, CC.menta, menta);
  // a haste inteira (de y0 até o garfo)
  const yA = Math.max(0, y0), hA = Math.max(0.001, yc - yA);
  const cA = rgb(CC.ambar), cF = rgb(corF);
  const geoRamos = temFenda ? tubos([1, -1].map((s) => ({ pts: Array.from({ length: 16 }, (_, i): Vec3 => { const y = yc + fenda * (i / 15); return [ramoX(y, L, fenda, abre, R, s), y, 0]; }), r: (u: number) => R * (0.58 - (ponta === "esfiapada" ? 0.25 * u : 0)) * (u > 0.96 ? 0.7 : 1), cor: (u: number) => mixRgb(cA, cF, 0.35 * coral * c01(1 - u * 1.2)) })), 14) : null;
  const ehNatural = ponta === "natural";
  return (<group>
    {/* haste e medula (o interior vazio e quieto) */}
    <mesh geometry={G("cbCil", () => new THREE.CylinderGeometry(1, 1, 1, 40, 1, true))} material={matHaste()} position={[0, yA + hA / 2, 0]} scale={[R, hA, R]} renderOrder={4} />
    <mesh geometry={G("cbCil", () => new THREE.CylinderGeometry(1, 1, 1, 40, 1, true))} material={matMedula()} position={[0, yA + hA / 2, 0]} scale={[R * 0.32, hA, R * 0.32]} renderOrder={3} />
    {/* tampa da ponta: reta (cortada) ou selada (anel menta) quando não há fenda */}
    {!temFenda && !ehNatural ? (<group position={[0, yc, 0]}>
      <mesh geometry={G("cbTampa", () => new THREE.CircleGeometry(1, 40))} material={liga(matC(`tampa${chave}`, CC.ambarL, { roughness: 0.18, clearcoat: 1, transparent: true, opacity: 0.92 }), 0.25 + 1.0 * selado, selado > 0 ? CC.menta : CC.ambarL)} rotation={[-Math.PI / 2, 0, 0]} scale={R} renderOrder={5} />
      {selado > 0.01 ? <mesh geometry={G("cbAnel", () => new THREE.TorusGeometry(1, 0.06, 10, 48))} material={liga(matC(`anel${chave}`, CC.menta, { roughness: 0.2 }), 1.2 * selado, CC.menta)} rotation={[Math.PI / 2, 0, 0]} scale={R * 1.02} /> : null}
      {selado > 0.01 ? <HaloC p={[0, 0.002, 0]} r={R * 3.2} cor={CC.menta} a={0.65 * selado} k={`sel${chave}`} /> : null}
    </group>) : null}
    {ehNatural && !temFenda ? <mesh geometry={G("cbCone", () => new THREE.ConeGeometry(1, 1, 40, 1, true))} material={matHaste()} position={[0, yc + R * 1.2, 0]} scale={[R, R * 2.4, R]} renderOrder={4} /> : null}
    {/* escamas da cutícula (instanciadas) só na parte inteira */}
    {escamas ? <Inst g={geoEscama(R)} m={matEscama()} n={nAneis * 5} ordem={6} f={(i, o) => {
      const a = Math.floor(i / 5), k = i % 5, y = a * passo + passo * 0.5;
      if (y < yA - passo || y > yc - R * 0.35) { o.scale.setScalar(0); return; }
      o.position.set(0, y, 0); o.rotation.set(0, (k / 5) * 2 * Math.PI + (a % 2) * (Math.PI / 5) + 0.15 * hash(i, 3), 0);
      o.scale.set(1 + 0.03 * hash(i, 5), 1, 1 + 0.03 * hash(i, 5));
    }} /> : null}
    {/* a fenda: dois ramos, o rasgo aceso e os dentes do zíper */}
    {geoRamos ? <MalhaViva geo={geoRamos} m={matHaste()} ordem={5} /> : null}
    {temFenda ? <MalhaViva geo={tubos([{ pts: Array.from({ length: 12 }, (_, i): Vec3 => { const y = yc + fenda * 0.9 * (i / 11); return [0, y, -R * 0.1]; }), r: (u) => R * 0.14 * (1 - 0.6 * u), cor: () => cF }], 6)} m={liga(matC(`rasgo${chave}`, corF, { roughness: 0.2 }), (1.2 + 0.8 * pulso) * Math.max(coral, menta), corF)} ordem={6} /> : null}
    {temFenda ? <HaloC p={[0, yc + R * 0.2, R * 0.6]} r={R * (2.6 + 1.2 * pulso)} cor={corF} a={(0.85 + 0.3 * pulso) * Math.max(coral * (1 - menta), menta)} k={`carrinho${chave}`} /> : null}
    {temFenda ? <Inst g={G("cbDente", () => new THREE.BoxGeometry(1, 1, 1))} m={mat("cbDenteM", () => new THREE.MeshPhysicalMaterial({ color: CC.perola, roughness: 0.18, clearcoat: 1, emissive: new THREE.Color(CC.perola), emissiveIntensity: 0.25 }))} n={2 * 22} ordem={7} f={(i, o) => {
      const s = i % 2 ? 1 : -1, j = Math.floor(i / 2), y = yc + R * 0.5 + (j + (s > 0 ? 0 : 0.5)) * R * 0.55;
      const vis = c01(dentes * 22 - (21 - j)) * (y < L - R * 0.3 ? 1 : 0);
      if (vis <= 0.001) { o.scale.setScalar(0); return; }
      const x = ramoX(y, L, fenda, abre, R, s) - s * R * 0.5;
      o.position.set(x, y, R * 0.12); o.scale.set(R * 0.42 * vis, R * 0.26 * vis, R * 0.5 * vis);
    }} /> : null}
    {perola >= 0 && perola <= 1 ? <HaloC p={[R * 0.55, mix(yA, yc, perola), R * 0.9]} r={R * 2.2} cor={CC.perola} a={0.85 * Math.sin(Math.PI * perola)} k={`perola${chave}`} frente /> : null}
  </group>);
};

/** fragmentos minúsculos de fio (instanciados): `pts` = posição, giro e tamanho de cada um */
export const Fragmentos: React.FC<{ itens: { p: Vec3; rot: Vec3; s: number }[]; k: string; cor?: string }> = ({ itens, k, cor = CC.coralF }) => (
  <Inst g={G("cbFrag", () => new THREE.CylinderGeometry(0.25, 0.4, 1, 5))} m={mat(`cbFragM${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.3, clearcoat: 1, emissive: new THREE.Color(CC.coral), emissiveIntensity: 0.25 }))} n={Math.max(1, itens.length)} f={(i, o) => { const q = itens[i]; if (!q || q.s <= 0) { o.scale.setScalar(0); return; } o.position.set(...q.p); o.rotation.set(...q.rot); o.scale.setScalar(q.s); }} />
);

// =====================================================================================================================
// A RAIZ: bulbo de vidro rosa-claro (perfil de cebola) dentro da derme, o canal até a pele, a papila MENTA luminosa na base,
// células menta nascendo e subindo, e o fio novo saindo do canal. Origem = ponto do fio na superfície da pele (y = 0).
// =====================================================================================================================
export const RAIZ = { prof: 0.2, rb: 0.036, rc: 0.013, rf: 0.0075 } as const;
const geoBulbo = () => G("cbBulbo", () => {
  const p: THREE.Vector2[] = [], { prof, rb, rc } = RAIZ;
  for (let i = 0; i <= 40; i++) { const u = i / 40, y = -prof + u * (prof + 0.004); const r = u < 0.32 ? rb * Math.sin(Math.PI * (0.12 + 0.88 * (u / 0.32) * 0.5 + 0.5 * (u / 0.32) * 0.5)) : mix(rb * 0.62, rc, c01((u - 0.32) / 0.25)); p.push(new THREE.Vector2(Math.max(0.0015, u < 0.04 ? rb * 0.55 + (u / 0.04) * rb * 0.3 : r), y)); }
  return new THREE.LatheGeometry(p, 40);
});
export type RaizP = { p: Vec3; t: number; /** pulso 0–1 (o brilho e o tamanho da papila) */ pulso: number; /** brilho menta 0–1 */ luz: number; /** células subindo (0–1 densidade) */ celulas?: number; /** fase das células (s) */ fase?: number; /** altura do fio acima da pele */ fioAte: number; k: string; s?: number; /** brilho menta subindo pela base do fio (0–1) */ sobe?: number; corFio?: string; rFio?: number };
export const Raiz: React.FC<RaizP> = ({ p, t, pulso, luz, celulas = 1, fase = 0, fioAte, k, s = 1, sobe = 0, corFio = "#6A4430", rFio }) => {
  const { prof, rb } = RAIZ, rf = rFio ?? RAIZ.rf;
  const mP = liga(matC(`papila${k}`, CC.menta, { roughness: 0.25, clearcoat: 1 }), 0.55 + 0.9 * luz + 0.5 * pulso, CC.menta);
  const y0 = -prof + rb * 0.9;
  const fio: Vec3[] = Array.from({ length: 20 }, (_, i) => [0, y0 + (fioAte - y0) * (i / 19), 0]);
  const cB = rgb(corFio), cM = rgb(CC.mentaL);
  const geoFio = tubos([{ pts: fio, r: (u) => rf * (u < 0.06 ? 1.25 : 1) * (u > 0.985 ? 0.7 : 1), cor: (u) => { const y = mix(y0, fioAte, u); return mixRgb(cB, cM, c01(0.85 * luz * Math.exp(-(((y - y0) / 0.07) ** 2)) + 0.8 * sobe * Math.exp(-(((y - mix(y0, 0.02, sobe)) / 0.05) ** 2)))); } }], 10);
  const nC = Math.round(16 * celulas);
  return (<group position={p} scale={s}>
    <mesh geometry={geoBulbo()} material={matVidroC(CC.rosa, 0.42, "bulbo", 0.22)} renderOrder={8} />
    <mesh geometry={bola(28)} material={mP} position={[0, -prof + rb * 0.55, 0]} scale={[rb * 0.55 * (1 + 0.07 * pulso), rb * 0.42 * (1 + 0.07 * pulso), rb * 0.55 * (1 + 0.07 * pulso)]} />
    <HaloC p={[0, -prof + rb * 0.6, rb * 0.6]} r={rb * (2.4 + 0.5 * pulso)} cor={CC.menta} a={0.35 + 0.45 * luz + 0.25 * pulso} k={`papilaH${k}`} />
    <MalhaViva geo={geoFio} m={mat("cbFioRaiz", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1, sheen: 0.8, sheenColor: new THREE.Color(CC.brilhoQ) }))} ordem={6} sombra />
    {nC > 0 ? <Inst g={bola(10)} m={liga(matC(`cel${k}`, CC.mentaL, { roughness: 0.3 }), 0.8, CC.menta)} n={nC} ordem={7} f={(i, o) => {
      // cada célula nasce na papila e sobe até o fio (ciclo de 62 quadros, defasadas): sobe devagar e encolhe ao virar fio
      const u = ((((t - fase) / PERC.p62 / 1.0 + i / nC) % 1) + 1) % 1, a = 2 * Math.PI * hash(i, 9);
      const y = -prof + rb * 0.85 + u * rb * 1.4, rr = rb * (0.62 - 0.45 * u) * (0.6 + 0.4 * hash(i, 11));
      o.position.set(rr * Math.cos(a), y, rr * Math.sin(a) * 0.8 + rb * 0.15);
      o.scale.setScalar(0.0062 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (0.8 + 0.4 * hash(i, 13)));
    }} /> : null}
  </group>);
};

// =====================================================================================================================
// RÉGUA DE VIDRO (marcas finas, sem números; a marca de 1 cm acende em menta), CALENDÁRIO, UNHA, ETIQUETA, INTERROGAÇÃO
// =====================================================================================================================
const texRegua = () => pinta("cbRegua", 128, 1024, (g) => {
  g.clearRect(0, 0, 128, 1024); g.fillStyle = "rgba(255,255,255,0.95)";
  for (let i = 0; i <= 50; i++) { const y = 1024 - 12 - i * 20, w = i % 10 === 0 ? 70 : i % 5 === 0 ? 48 : 28; g.fillRect(6, y - 2, w, 4); }
});
export const REGUA = { h: 0.5, w: 0.05, d: 0.008 } as const;
/** régua vertical em pé (base em p, y para cima); `marca` = altura (m, a partir da base) da marca de 1 cm; `acende` 0–1 */
export const Regua: React.FC<{ p: Vec3; rotY?: number; s?: number; marca: number; acende: number; marca2?: number; corMarca2?: string; pulso2?: number }> = ({ p, rotY = 0, s = 1, marca, acende, marca2 = -1, corMarca2 = CC.mant, pulso2 = 0 }) => s <= 0.001 ? null : (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh geometry={G("cbReguaB", () => new THREE.BoxGeometry(REGUA.w, REGUA.h, REGUA.d))} material={mat("cbReguaV", () => new THREE.MeshPhysicalMaterial({ color: CC.ceuL, transparent: true, opacity: 0.32, roughness: 0.04, clearcoat: 1, metalness: 0, depthWrite: false, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CC.ceu), emissiveIntensity: 0.12 }))} position={[0, REGUA.h / 2, 0]} renderOrder={9} />
    <mesh geometry={G("cbReguaT", () => new THREE.PlaneGeometry(REGUA.w * 0.9, REGUA.h))} material={mat("cbReguaTM", () => new THREE.MeshBasicMaterial({ map: texRegua(), transparent: true, depthWrite: false, opacity: 0.85 }))} position={[0, REGUA.h / 2, REGUA.d / 2 + 0.0008]} renderOrder={10} />
    <mesh geometry={G("cbReguaM", () => new THREE.BoxGeometry(REGUA.w * 1.25, 0.0035, REGUA.d * 1.4))} material={liga(matC("marca1", CC.menta, { roughness: 0.2 }), 0.3 + 1.5 * acende, CC.menta, mixCor(CC.perola, CC.menta, acende))} position={[0, marca, 0]} />
    {acende > 0.01 ? <HaloC p={[0, marca, 0.01]} r={0.05} cor={CC.menta} a={0.7 * acende} k="marca1H" /> : null}
    {marca2 >= 0 ? <mesh geometry={G("cbReguaM2", () => new THREE.BoxGeometry(REGUA.w * 1.6, 0.004, REGUA.d * 1.6))} material={liga(matC(`marca2${corMarca2}`, corMarca2, { roughness: 0.2 }), 0.9 + 0.8 * pulso2, corMarca2)} position={[-REGUA.w * 0.15, marca2, 0]} scale={[1 + 0.25 * pulso2, 1 + 0.6 * pulso2, 1]} /> : null}
    {marca2 >= 0 ? <HaloC p={[0, marca2, 0.01]} r={0.035 + 0.02 * pulso2} cor={corMarca2} a={0.45 + 0.4 * pulso2} k={`marca2H${corMarca2}`} /> : null}
  </group>
);
const texFolha = (k: string, cor: string) => pinta(`cbFolha${k}`, 256, 320, (g) => {
  g.fillStyle = "#FBF4E4"; g.fillRect(0, 0, 256, 320); g.fillStyle = cor; g.fillRect(0, 0, 256, 70);
  g.fillStyle = "rgba(42,28,18,0.25)"; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(14 + c * 33, 92 + r * 44, 26, 34);
  g.fillStyle = "rgba(42,28,18,0.5)"; g.fillRect(90, 24, 76, 22);
});
/** calendário de mesa: bloco de folhas + a folha de cima que vira (0→1) em volta da borda de cima */
export const Calendario: React.FC<{ p: Vec3; rotY?: number; s?: number; vira: number }> = ({ p, rotY = 0, s = 1, vira }) => {
  const w = 0.2, h = 0.25, mF = mat("cbFolhaA", () => new THREE.MeshStandardMaterial({ map: texFolha("a", CC.coralF), roughness: 0.7, side: THREE.DoubleSide })), mB = mat("cbFolhaB", () => new THREE.MeshStandardMaterial({ map: texFolha("b", CC.mentaF), roughness: 0.7 }));
  return s <= 0.001 ? null : (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh geometry={G("cbCalBloco", () => new THREE.BoxGeometry(w, h, 0.03))} material={mat("cbCalLado", () => new THREE.MeshStandardMaterial({ color: "#E9DFC9", roughness: 0.8 }))} position={[0, h / 2, -0.016]} castShadow />
    <mesh geometry={G("cbCalFolha", () => new THREE.PlaneGeometry(w, h))} material={mB} position={[0, h / 2, 0.0005]} />
    <group position={[0, h, 0.002]} rotation={[-Math.PI * 0.98 * vira, 0, 0]}>
      <mesh geometry={G("cbCalFolha", () => new THREE.PlaneGeometry(w, h))} material={mF} position={[0, -h / 2, 0]} />
    </group>
    <mesh geometry={G("cbCalAro", () => new THREE.TorusGeometry(0.012, 0.003, 8, 20))} material={matAco("aro")} position={[-0.05, h, 0.002]} />
    <mesh geometry={G("cbCalAro", () => new THREE.TorusGeometry(0.012, 0.003, 8, 20))} material={matAco("aro")} position={[0.05, h, 0.002]} />
  </group>);
};
/** a unha marfim recém-cortada (crescente curvo) */
export const Unha: React.FC<{ p: Vec3; rot?: Vec3; s?: number; borda?: number }> = ({ p, rot = [0, 0, 0], s = 1, borda = 0 }) => s <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={G("cbUnha", () => new THREE.TorusGeometry(0.09, 0.016, 10, 40, Math.PI * 0.72))} material={liga(matC("unha", CC.marfim, { roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.6, sheenColor: new THREE.Color(CC.ceuL) }), 0.35 * borda, CC.ceu)} rotation={[Math.PI / 2, 0, Math.PI * 0.14]} scale={[1, 1, 0.35]} castShadow />
  </group>
);
const texEtiqueta = (txt: string) => pinta(`cbEtq${txt}`, 512, 128, (g) => {
  g.fillStyle = CC.mant; g.beginPath(); g.roundRect(4, 4, 504, 120, 26); g.fill(); g.lineWidth = 8; g.strokeStyle = CC.traco; g.stroke();
  g.fillStyle = CC.traco; g.font = "700 78px Oswald, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 68, 460);
});
/** etiqueta 3D pequena (placa manteiga com o texto) presa por um fio fino até `ancora` */
export const Etiqueta: React.FC<{ p: Vec3; texto: string; s: number; ancora?: Vec3; rot?: Vec3 }> = ({ p, texto, s, ancora, rot = [0, 0, 0] }) => s <= 0.001 ? null : (<group>
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={G("cbEtqB", () => new THREE.BoxGeometry(0.2, 0.05, 0.008))} material={mat("cbEtqLado", () => new THREE.MeshStandardMaterial({ color: "#C9A84F", roughness: 0.5 }))} castShadow />
    <mesh geometry={G("cbEtqP", () => new THREE.PlaneGeometry(0.2, 0.05))} material={mat(`cbEtqT${texto}`, () => new THREE.MeshBasicMaterial({ map: texEtiqueta(texto), transparent: true }))} position={[0, 0, 0.0045]} />
  </group>
  {ancora ? <mesh geometry={G("cbEtqFio", () => new THREE.CylinderGeometry(0.0012, 0.0012, 1, 5))} material={mat("cbEtqFioM", () => new THREE.MeshStandardMaterial({ color: CC.traco }))} position={[ancora[0], (p[1] - 0.025 * s + ancora[1]) / 2, ancora[2]]} scale={[1, Math.max(0.001, p[1] - 0.025 * s - ancora[1]), 1]} /> : null}
</group>);
/** ponto de interrogação de vidro (tubo ao longo da curva + ponto) */
export const Interrogacao: React.FC<{ p: Vec3; s: number; giro?: number }> = ({ p, s, giro = 0 }) => s <= 0.001 ? null : (
  <group position={p} scale={s} rotation={[0, giro, 0]}>
    <mesh geometry={G("cbInterr", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.06, 0.1, 0], [-0.05, 0.15, 0], [0.0, 0.175, 0], [0.055, 0.15, 0], [0.06, 0.1, 0], [0.025, 0.06, 0], [0.0, 0.035, 0], [0.0, 0.0, 0]].map((q) => new THREE.Vector3(q[0], q[1], q[2]))), 60, 0.016, 14, false))} material={matVidroC(CC.ceuL, 0.55, "interr", 0.25)} renderOrder={9} />
    <mesh geometry={bola(20)} material={matVidroC(CC.ceuL, 0.55, "interr", 0.25)} position={[0, -0.045, 0]} scale={0.02} renderOrder={9} />
    <HaloC p={[0.02, 0.12, 0.02]} r={0.06} cor={CC.mantL} a={0.4} k="interrH" />
  </group>
);

// ---------- poeira e brilho (instanciados, semente fixa; períodos que dividem 1860) ----------
export const PoeiraC: React.FC<{ c: Vec3; tam: Vec3; t: number; n?: number; r?: number; k: string; a?: number; cor?: string }> = ({ c, tam, t, n = 36, r = 0.003, k, a = 0.5, cor = CC.mantL }) => {
  const m = mat(`poeiraC${k}`, () => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.5, depthWrite: false })) as THREE.MeshBasicMaterial;
  m.opacity = a;
  return <Inst g={bola(8)} m={m} n={n} ordem={3} f={(i, o) => {
    const ph = 2 * Math.PI * hash(i, 31), w = (2 * Math.PI) / PERC.p930;
    o.position.set(c[0] + tam[0] * (hash(i, 33) - 0.5) + 0.05 * tam[0] * Math.sin(w * t + ph), c[1] + tam[1] * (hash(i, 35) - 0.5) + 0.06 * tam[1] * Math.sin(w * 2 * t + ph * 1.3), c[2] + tam[2] * (hash(i, 37) - 0.5));
    o.scale.setScalar(r * (0.5 + hash(i, 39)) * (0.75 + 0.25 * Math.sin((2 * Math.PI * t) / PERC.p93 + ph)));
  }} />;
};

// =====================================================================================================================
// O SALÃO DE MAQUETE à noite: parede azul-petróleo (z = SALAO.parede), espelho grande com lâmpadas quentes em volta,
// bancada embaixo do espelho, cadeira de barbeiro, piso escuro. y = 0 é o piso.
// =====================================================================================================================
export const SALAO = { parede: -0.62, esp: { c: [0.0, 0.95, -0.6] as Vec3, w: 1.1, h: 0.86 }, bancada: { y: 0.46, z: -0.47, w: 1.5, d: 0.26 } } as const;
const texPiso = () => pinta("cbPiso", 512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#2A3A40" : "#D9CDB6"; g.fillRect(i * 64, j * 64, 64, 64); } }, { rep: true });
const texParede = () => pinta("cbParede", 512, 512, (g, r) => { g.fillStyle = "#1E3A4A"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(10,25,33,0.55)"; g.lineWidth = 3; for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(255,255,255,${0.015 + 0.02 * r()})`; g.fillRect(r() * 512, r() * 512, 2, 2); } }, { rep: true });
export const lampadasEspelho = (): Vec3[] => { const { c, w, h } = SALAO.esp, o: Vec3[] = []; for (let i = 0; i < 6; i++) o.push([c[0] - w / 2 + 0.05 + (i * (w - 0.1)) / 5, c[1] + h / 2 + 0.05, c[2] + 0.03]); for (let i = 0; i < 4; i++) { const y = c[1] + h / 2 - 0.1 - (i * (h - 0.2)) / 3; o.push([c[0] - w / 2 - 0.05, y, c[2] + 0.03]); o.push([c[0] + w / 2 + 0.05, y, c[2] + 0.03]); } return o; };
export const Salao: React.FC<{ luz: number; t: number }> = ({ luz, t }) => {
  const { esp, bancada, parede } = SALAO;
  const mL = liga(matC("lampada", CC.quente, { roughness: 0.2 }), 0.3 + 2.2 * luz, CC.quente);
  const mE = mat("cbEspelho", () => new THREE.MeshPhysicalMaterial({ color: "#2B4250", metalness: 1, roughness: 0.08, envMap: texEnv(), envMapIntensity: 0.6, emissive: new THREE.Color("#FFD59A"), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
  mE.emissiveIntensity = 0.06 * luz;
  return (<group>
    <mesh geometry={G("cbParedeG", () => new THREE.PlaneGeometry(6, 3.2))} material={mat("cbParedeM", () => { const tx = texParede().clone(); tx.repeat.set(4, 2); tx.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }); })} position={[0, 1.6, parede]} receiveShadow />
    <mesh geometry={G("cbPisoG", () => new THREE.PlaneGeometry(6, 4))} material={mat("cbPisoM", () => { const tx = texPiso().clone(); tx.repeat.set(5, 3.5); tx.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55 }); })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.2]} receiveShadow />
    {/* espelho com moldura */}
    <mesh geometry={G("cbMoldura", () => new THREE.BoxGeometry(esp.w + 0.16, esp.h + 0.16, 0.03))} material={mat("cbMolduraM", () => new THREE.MeshPhysicalMaterial({ color: "#B08A4E", metalness: 0.7, roughness: 0.35, clearcoat: 0.6 }))} position={[esp.c[0], esp.c[1], esp.c[2] - 0.01]} castShadow />
    <mesh geometry={G("cbEspelhoG", () => new THREE.PlaneGeometry(esp.w, esp.h))} material={mE} position={[esp.c[0], esp.c[1], esp.c[2] + 0.006]} />
    {lampadasEspelho().map((q, i) => <mesh key={i} geometry={bola(16)} material={mL} position={q} scale={0.026} />)}
    {lampadasEspelho().map((q, i) => <HaloC key={`h${i}`} p={[q[0], q[1], q[2] + 0.02]} r={0.07 + 0.01 * Math.sin((2 * Math.PI * t) / PERC.p186 + i)} cor={CC.quente} a={0.15 + 0.5 * luz} k={`lamp${i}`} />)}
    {/* bancada */}
    <mesh geometry={G("cbBancada", () => new THREE.BoxGeometry(bancada.w, 0.05, bancada.d))} material={mat("cbBancadaM", () => new THREE.MeshPhysicalMaterial({ color: "#E6DCCB", roughness: 0.3, clearcoat: 0.8 }))} position={[0, bancada.y, bancada.z]} castShadow receiveShadow />
    <mesh geometry={G("cbArmario", () => new THREE.BoxGeometry(bancada.w - 0.06, bancada.y - 0.03, bancada.d - 0.04))} material={mat("cbArmarioM", () => new THREE.MeshStandardMaterial({ color: CC.madeira, roughness: 0.6 }))} position={[0, (bancada.y - 0.03) / 2, bancada.z - 0.01]} castShadow receiveShadow />
    {[-0.5, -0.38, 0.45].map((x, i) => <mesh key={i} geometry={G(`cbFrasco${i}`, () => new THREE.CylinderGeometry(0.025, 0.03, 0.12 + 0.04 * i, 16))} material={matVidroC(i === 1 ? CC.mentaL : CC.ceuL, 0.5, `frasco${i}`)} position={[x, bancada.y + 0.085 + 0.02 * i, bancada.z]} renderOrder={6} />)}
    {/* cadeira de barbeiro (de lado, à direita) */}
    <group position={[0.72, 0, -0.05]}>
      <mesh geometry={G("cbCadPe", () => new THREE.CylinderGeometry(0.03, 0.12, 0.28, 20))} material={matAco("cad")} position={[0, 0.14, 0]} castShadow />
      <mesh geometry={G("cbCadAs", () => new THREE.BoxGeometry(0.34, 0.07, 0.34))} material={mat("cbCadM", () => new THREE.MeshPhysicalMaterial({ color: "#7E2F2A", roughness: 0.4, clearcoat: 0.7 }))} position={[0, 0.32, 0]} castShadow />
      <mesh geometry={G("cbCadCo", () => new THREE.BoxGeometry(0.34, 0.42, 0.06))} material={mat("cbCadM", () => new THREE.MeshPhysicalMaterial({ color: "#7E2F2A", roughness: 0.4, clearcoat: 0.7 }))} position={[0, 0.55, -0.16]} castShadow />
    </group>
  </group>);
};

// ---------- fundo dos macros: o salão à noite desfocado (parede azul-petróleo, as lâmpadas do espelho em bokeh) ----------
export const FundoSalao: React.FC<{ dx?: number; dy?: number; z?: number; luz?: number; borra?: number }> = ({ dx = 0, dy = 0, z = 1, luz = 1, borra = 30 }) => (
  <AbsoluteFill style={{ backgroundColor: CC.petroleoF, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -360, top: -360, width: 1800, height: 2640, transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: "900px 1320px", filter: `blur(${borra}px)` }}>
      <svg width={1800} height={2640} viewBox="0 0 1800 2640">
        <defs>
          <linearGradient id="cbParede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14303F" /><stop offset="0.55" stopColor={CC.petroleo} /><stop offset="1" stopColor="#102330" /></linearGradient>
          <radialGradient id="cbLamp"><stop offset="0" stopColor="#FFE9BE" stopOpacity={1} /><stop offset="0.45" stopColor="#FFC879" stopOpacity={0.6} /><stop offset="1" stopColor="#FFC879" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={0} y={0} width={1800} height={2640} fill="url(#cbParede)" />
        <rect x={420} y={640} width={960} height={900} rx={30} fill="#2C4A58" opacity={0.75} />
        <rect x={420} y={640} width={960} height={900} rx={30} fill="none" stroke="#B08A4E" strokeWidth={34} opacity={0.6} />
        <rect x={-40} y={1640} width={1900} height={160} rx={30} fill="#E6DCCB" opacity={0.3} />
        <rect x={0} y={1800} width={1800} height={840} fill="#0D1B23" />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={`a${i}`} cx={470 + i * 172} cy={600} r={74} fill="url(#cbLamp)" opacity={0.95 * luz} />)}
        {[0, 1, 2, 3].map((i) => <circle key={`b${i}`} cx={380} cy={760 + i * 230} r={66} fill="url(#cbLamp)" opacity={0.85 * luz} />)}
        {[0, 1, 2, 3].map((i) => <circle key={`c${i}`} cx={1420} cy={760 + i * 230} r={66} fill="url(#cbLamp)" opacity={0.85 * luz} />)}
        {[[220, 1300, 90, 0.18], [1600, 420, 110, 0.16], [980, 1180, 70, 0.14], [1250, 1950, 120, 0.1]].map(([x, y, r, a], i) => <circle key={`d${i}`} cx={x} cy={y} r={r} fill="#FFD9A0" opacity={a * luz} />)}
      </svg>
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 42%, rgba(4,12,18,0.5) 100%)" }} />
  </AbsoluteFill>
);

export { G, bola, c01, hash, mat, mix, mixCor };
export type { Vec3 };
export { V as vec3 };
