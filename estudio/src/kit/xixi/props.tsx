// Aderços 3D do kit "xixi": COPO MEDIDOR (marcas 100–500 ml que acendem), ESCALA com SINO de vidro, MARTELO de borracha,
// PELVE de vidro pérola com RACHADURAS que crescem, BLOCO de concreto, FIBRAS do músculo (elástico grosso que estica, afina e
// desbota) e os ELÁSTICOS novo/velho, TUBO + RIM de vidro (feijão rosa-escuro, também em corte), PEDRA, VÁLVULA (anel que abre
// uma fresta), CÉREBRO de vidro lilás com RISCOS, FIO DE LUZ com pulsos, CHAVE + FECHADURA na porta, BALANÇA de dois pratos
// (ampulheta, relógio de lembretes, ponteiro menta), RELÓGIO de parede, VASO sanitário. Metros; tudo função do quadro.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, std } from "../banho/base";
import type { Vec3 } from "../Planeta3D";
import { CX, GeoViva, matAmbar, matCasca, matVidro, matVidroRosa, onda, PER } from "./base";

export const caixa = (w: number, h: number, d: number, rr = 0.2, seg = 4) => G(`xcx${w}_${h}_${d}_${rr}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(w, h, d) * rr));
export const cil = (r0: number, r1: number, h: number, n = 32, aberto = false) => G(`xcil${r0}_${r1}_${h}_${n}_${aberto}`, () => new THREE.CylinderGeometry(r0, r1, h, n, 1, aberto));
const toro = (R: number, r: number, n = 48, m = 16) => G(`xtoro${R}_${r}_${n}_${m}`, () => new THREE.TorusGeometry(R, r, m, n));
/** material com emissivo ajustável por quadro (um por `k`): quem chama passa a intensidade */
export const matEmis = (k: string, cor: string, emis: string, base: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`xEmis${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, emissive: new THREE.Color(emis), emissiveIntensity: 0, roughness: 0.3, clearcoat: 0.6, ...base }));
const emis = (m: THREE.MeshPhysicalMaterial, i: number, cor?: string) => { m.emissiveIntensity = i; if (cor) m.emissive.set(cor); return m; };
/** texto pintado num plano (rótulos de objetos 3D: marcas do copo, placa) */
export const texTexto = (k: string, linhas: string[], o: { w?: number; h?: number; cor?: string; fundo?: string; tam?: number; peso?: number } = {}) => pinta(`xtxt${k}${typeof document !== "undefined" && document.fonts.check('700 40px "Oswald"') ? "ok" : "fb"}`, o.w ?? 256, o.h ?? 128, (g) => {
  const w = o.w ?? 256, h = o.h ?? 128; g.clearRect(0, 0, w, h); if (o.fundo) { g.fillStyle = o.fundo; g.fillRect(0, 0, w, h); }
  g.fillStyle = o.cor ?? "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle"; const tam = o.tam ?? h * 0.6; g.font = `${o.peso ?? 700} ${tam}px "Oswald", sans-serif`;
  linhas.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (linhas.length - 1) / 2) * tam * 1.05));
});

// =====================================================================================================================
// COPO MEDIDOR (r 0,06 m, h 0,17 m; 500 ml na altura 0,15 m)
// =====================================================================================================================
export const COPO = { r: 0.06, h: 0.17, h500: 0.15 } as const;
export const CopoMedidor: React.FC<{ p: Vec3; s?: number; nivel: number; marcas?: number[]; bolha?: number; t: number; incl?: number }> = ({ p, s = 1, nivel, marcas = [0, 0, 0, 0, 0], bolha = -1, t, incl = 0 }) => {
  if (s <= 0.001) return null;
  const hL = Math.max(0.001, COPO.h500 * c01(nivel) + 0.006), onda1 = 0.0012 * onda(t, PER.p48);
  return (<group position={p} scale={s}>
    <mesh geometry={cil(COPO.r, COPO.r * 0.96, COPO.h, 64, true)} material={matVidro("copo")} position={[0, COPO.h / 2, 0]} castShadow />
    <mesh geometry={cil(COPO.r * 0.96, COPO.r * 0.96, 0.012, 64)} material={matVidro("copoFundo")} position={[0, 0.006, 0]} castShadow receiveShadow />
    {/* o bico */}
    <mesh geometry={G("bicoCopo", () => new THREE.ConeGeometry(0.018, 0.03, 24, 1, true, -Math.PI / 2, Math.PI))} material={matVidro("bico")} position={[COPO.r - 0.004, COPO.h - 0.004, 0]} rotation={[0, 0, -Math.PI / 2 - 0.4]} />
    {/* o líquido âmbar */}
    {nivel > 0.002 ? <group position={[0, 0.012, 0]}>
      <mesh geometry={cil(COPO.r * 0.93, COPO.r * 0.93, 1, 48)} material={matAmbar("copo")} position={[0, hL / 2, 0]} scale={[1, hL, 1]} />
      <mesh geometry={G("tampaLiqCopo", () => new THREE.CircleGeometry(COPO.r * 0.93, 48))} material={matAmbar("copoT")} position={[0, hL + onda1, 0]} rotation={[-Math.PI / 2 + incl, 0, 0]} />
    </group> : null}
    {/* a bolha: sobe do fundo e estoura no topo (escala 1 → 1,4 → 0 em 10 quadros) */}
    {bolha >= 0 && bolha < 1 ? <mesh geometry={bola(16)} material={mat("bolhaCopo", () => new THREE.MeshPhysicalMaterial({ color: CX.ambarL, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }))} position={[0.015, 0.02 + (hL - 0.012) * Math.min(1, bolha / 0.8), 0.02]} scale={0.008 * (bolha < 0.8 ? 0.6 + 0.4 * c01(bolha / 0.2) : bolha < 0.9 ? 1 + 0.4 * c01((bolha - 0.8) / 0.1) : 1.4 * (1 - c01((bolha - 0.9) / 0.1)))} /> : null}
    {/* as marcas 100…500 ml: traço + número, acendem em manteiga */}
    {[1, 2, 3, 4, 5].map((k, i) => { const y = 0.012 + (COPO.h500 * k) / 5, a = c01(marcas[i] ?? 0); return (<group key={k} position={[0, y, 0]}>
      <mesh geometry={G("marcaCopo", () => new THREE.CylinderGeometry(COPO.r + 0.0008, COPO.r + 0.0008, 0.0022, 48, 1, true, -0.5, 1.0))} material={emis(matEmis(`marca${k}`, "#FFFFFF", CX.mant, { roughness: 0.4 }), 0.15 + 1.6 * a)} />
      <mesh geometry={G("numCopo", () => new THREE.PlaneGeometry(0.03, 0.015))} position={[0.034 * Math.sin(0.62), 0.0085, COPO.r * Math.cos(0.42) + 0.006]} rotation={[0, 0.5, 0]} material={(() => { const tx = texTexto(`copo${k}`, [`${k * 100}`], { w: 128, h: 64, cor: "#FFF6D6" }); return mat(`numCopo${k}${tx.uuid}`, () => new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); })()} />
    </group>); })}
  </group>);
};

// =====================================================================================================================
// ESCALA vertical de vidro com o SINO (a vontade): coluna âmbar `nivel` 0–1, sino `sino` 0–1 (coral) e vibração `vib` (rad)
// =====================================================================================================================
export const ESCALA = { h: 0.34, r: 0.016 } as const;
const geoSino = () => G("sinoX", () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, y = 0.05 * (1 - u), r = 0.008 + 0.034 * Math.pow(u, 1.6) + 0.004 * Math.sin(Math.PI * u); pts.push(new THREE.Vector2(r, y)); } pts.push(new THREE.Vector2(0.044, -0.002)); return new THREE.LatheGeometry(pts, 48); });
export const Escala: React.FC<{ p: Vec3; s?: number; nivel: number; sino?: number; vib?: number; menta?: number }> = ({ p, s = 1, nivel, sino = 0, vib = 0, menta = 0 }) => {
  if (s <= 0.001) return null;
  const hC = Math.max(0.002, (ESCALA.h - 0.02) * c01(nivel));
  return (<group position={p} scale={s}>
    <mesh geometry={caixa(0.07, 0.025, 0.07, 0.25)} material={std(CX.marrom, 0.5)} position={[0, 0.012, 0]} castShadow receiveShadow />
    <mesh geometry={cil(ESCALA.r, ESCALA.r, ESCALA.h, 32)} material={matVidro("escala")} position={[0, 0.025 + ESCALA.h / 2, 0]} castShadow />
    <mesh geometry={cil(ESCALA.r * 0.7, ESCALA.r * 0.7, 1, 24)} material={matAmbar("escala")} position={[0, 0.03 + hC / 2, 0]} scale={[1, hC, 1]} />
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} geometry={caixa(i % 2 ? 0.012 : 0.02, 0.0022, 0.002, 0.3, 1)} material={std(CX.perola, 0.4)} position={[ESCALA.r + 0.004, 0.035 + (i + 1) * (ESCALA.h - 0.03) / 10, 0.004]} />)}
    {/* a faixa menta: "ainda cabe muito" (o espaço vazio acima) */}
    {menta > 0.01 ? <mesh geometry={cil(ESCALA.r * 1.25, ESCALA.r * 1.25, 1, 24, true)} material={(() => { const m = matCasca(CX.menta, 0.5, THREE.DoubleSide, "mentaEsc"); m.opacity = 0.55 * menta; return m; })()} position={[0, 0.03 + hC + (ESCALA.h - 0.03 - hC) / 2, 0]} scale={[1, Math.max(0.001, ESCALA.h - 0.03 - hC), 1]} /> : null}
    {/* o sino no topo */}
    <group position={[0, 0.025 + ESCALA.h + 0.004, 0]} rotation={[0, 0, vib]}>
      <mesh geometry={cil(0.003, 0.003, 0.02, 8)} material={std(CX.marrom, 0.4)} position={[0, 0.06, 0]} />
      <mesh geometry={geoSino()} material={emis(matEmis("sino", "#FFE9E4", CX.coral, { transmission: 0.6, thickness: 0.01, roughness: 0.08, ior: 1.5, clearcoat: 1 }), 1.4 * sino)} position={[0, 0.005, 0]} castShadow />
      <mesh geometry={bola(12)} material={emis(matEmis("badalo", "#FFF0EA", CX.coral), 0.8 * sino)} position={[0, 0.006, 0]} scale={0.007} />
    </group>
  </group>);
};

// =====================================================================================================================
// MARTELO de borracha menta (cabeça de borracha + cabo de madeira); o ponto de batida é a ponta da cabeça em +x
// =====================================================================================================================
export const Martelo: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => s <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={G("cabMartelo", () => new THREE.CapsuleGeometry(0.035, 0.09, 8, 24))} material={mat("borrachaMenta", () => new THREE.MeshPhysicalMaterial({ color: CX.menta, roughness: 0.62, sheen: 0.6, sheenColor: new THREE.Color("#DFFFF2"), clearcoat: 0.15 }))} rotation={[0, 0, Math.PI / 2]} castShadow />
    <mesh geometry={cil(0.009, 0.011, 0.26, 20)} material={std("#B98A5A", 0.55)} position={[-0.0, -0.15, 0]} castShadow />
  </group>
);

// =====================================================================================================================
// PELVE de vidro pérola (bacia estilizada: anel largo + duas asas) e as RACHADURAS brancas que crescem (drawRange)
// =====================================================================================================================
const perfilPelve = (u: number): [number, number] => [mix(0.3, 0.17, Math.pow(u, 0.8)) + 0.03 * Math.sin(Math.PI * u), mix(0.07, -0.12, u)];
const geoPelve = (lado: 1 | -1) => G(`pelve${lado}`, () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 24; i++) { const [r, y] = perfilPelve(i / 24); pts.push(new THREE.Vector2(r * (lado > 0 ? 1 : 0.9), y + (lado > 0 ? 0 : 0.012 * (1 - i / 24)))); } return new THREE.LatheGeometry(lado > 0 ? pts : pts.reverse(), 72); });
/** ponto da superfície externa da pelve: ângulo φ (0 = de frente, +z) e u 0 (borda de cima) … 1 (anel de baixo) */
export const naPelve = (phi: number, u: number, afasta = 0.004): THREE.Vector3 => { const [r, y] = perfilPelve(u); return new THREE.Vector3((r + afasta) * Math.sin(phi), y, (r + afasta) * Math.cos(phi)); };
/** as 3 rachaduras: caminhos em zigue-zague da borda de cima (onde o bloco bate) para baixo */
export const RACHAS = [0, 1, 2].map((k) => { const pts: THREE.Vector3[] = []; const phi0 = -0.12 + 0.12 * k; for (let i = 0; i <= 14; i++) { const u = (i / 14) * (0.75 - 0.12 * k), ph = phi0 + (k - 1) * 0.35 * u + 0.045 * Math.sin(i * 2.3 + k * 1.7) * (i > 0 ? 1 : 0); pts.push(naPelve(ph, u)); } return new THREE.CatmullRomCurve3(pts); });
const geoRacha = (k: number) => G(`racha${k}`, () => new THREE.TubeGeometry(RACHAS[k], 80, 0.0022, 6, false));
export const Pelve: React.FC<{ p: Vec3; s?: number; rot?: Vec3; rachas?: number[]; children?: React.ReactNode }> = ({ p, s = 1, rot = [0, 0, 0], rachas = [0, 0, 0], children }) => {
  const mOsso = mat("pelveVidro", () => new THREE.MeshPhysicalMaterial({ color: CX.perola, transmission: 0.55, thickness: 0.03, ior: 1.45, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.5, sheenColor: new THREE.Color("#FFFFFF"), attenuationColor: new THREE.Color("#EDE3D2"), attenuationDistance: 0.4, side: THREE.FrontSide }));
  return (<group position={p} rotation={rot} scale={s}>
    <mesh geometry={geoPelve(1)} material={mOsso} castShadow receiveShadow />
    <mesh geometry={geoPelve(-1)} material={matCasca("#E9E2D6", 0.28, THREE.BackSide, "pelveInt")} />
    {/* as asas (ilíacos), cascas achatadas dos lados */}
    {[-1, 1].map((l) => <mesh key={l} geometry={G("asaPelve", () => new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.55))} material={mOsso} position={[l * 0.27, 0.06, -0.06]} rotation={[0.25, l * 0.6, l * -0.5]} scale={[0.15, 0.13, 0.05]} castShadow />)}
    {rachas.map((k, i) => { if (k <= 0.001) return null; const g = geoRacha(i), n = g.index!.count, seg = Math.floor(80 * c01(k)); return <mesh key={i} geometry={g} material={std("#FFFFFF", 0.3)} onUpdate={(m) => m.geometry.setDrawRange(0, Math.floor((n * seg) / 80))} ref={(m) => { if (m) m.geometry.setDrawRange(0, Math.floor((n * seg) / 80)); }} />; })}
    {children}
  </group>);
};
/** BLOCO de concreto liso cinza */
const texConcreto = () => pinta("concretoX", 256, 256, (g, r) => { g.fillStyle = CX.concreto; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const a = r() > 0.5; g.fillStyle = a ? "rgba(255,255,255,0.05)" : "rgba(30,25,20,0.06)"; const s = 1 + r() * 3; g.fillRect(r() * 256, r() * 256, s, s); } }, { rep: true });
export const Bloco: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => s <= 0.001 ? null : (
  <mesh geometry={caixa(0.26, 0.16, 0.2, 0.08)} material={mat("concretoM", () => new THREE.MeshStandardMaterial({ map: texConcreto(), roughness: 0.92, color: "#FFFFFF" }))} position={p} rotation={rot} scale={s} castShadow receiveShadow />
);

// =====================================================================================================================
// FIBRAS DO MÚSCULO: um elástico grosso de fibras (grade ny × nz) ao longo de x; a bola âmbar empurra de baixo
// =====================================================================================================================
export const FIBRA = { L: 0.7, ny: 5, nz: 3, dy: 0.02, dz: 0.022, r: 0.0085 } as const;
const texFibra = () => pinta("fibraX", 512, 64, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 90; i++) { const x = r() * 512; g.fillStyle = `rgba(150,60,80,${0.05 + 0.08 * r()})`; g.fillRect(x, 0, 2 + r() * 3, 64); } for (let j = 0; j < 4; j++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 10 + j * 14, 512, 2); } }, { rep: true });
export type FibrasP = {
  /** empurrão da bola 0–1 (curva o elástico para cima), esticada 0–1 (afina e separa), cor 0 vivo → 1 pálido, mole 0–1 (balança) */
  empurra: number; estica: number; desbota: number; mole: number; t: number;
  /** entrada em stagger: escala de cada fibra 0–1 (índice = iy * nz + iz) */ entra?: (i: number) => number;
};
/** a curva de uma fibra: o bojo (bola por baixo) + afastamento ao esticar + balanço mole (períodos 0,8 s / 1,6 s) */
export const curvaFibra = (iy: number, iz: number, o: FibrasP) => {
  const y0 = (iy - (FIBRA.ny - 1) / 2) * FIBRA.dy * (1 + 0.55 * o.estica), z0 = (iz - (FIBRA.nz - 1) / 2) * FIBRA.dz * (1 + 0.45 * o.estica), pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 28; i++) { const u = i / 28, x = (u - 0.5) * FIBRA.L * (1 + 0.12 * o.estica), b = Math.exp(-((x / 0.17) ** 2)), sw = o.mole * 0.006 * Math.sin(Math.PI * u) * Math.sin((2 * Math.PI * o.t) / 1.6 + iy * 1.3 + iz * 0.7 + u * 3);
    pts.push(new THREE.Vector3(x, y0 + 0.085 * o.empurra * b - 0.01 * o.mole * Math.sin(Math.PI * u) + sw, z0 + 0.004 * o.mole * Math.sin((2 * Math.PI * o.t) / 0.8 + iy + iz * 2.1 + u * 2))); }
  return new THREE.CatmullRomCurve3(pts);
};
export const Fibras: React.FC<FibrasP> = (o) => {
  const cor = mixCor(CX.rosaV, CX.rosaP, c01(o.desbota)), rr = FIBRA.r * (1 - 0.42 * c01(o.estica));
  const m = mat("fibraM", () => { const tx = texFibra().clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: CX.rosaV, map: tx, bumpMap: tx, bumpScale: 0.6, roughness: 0.55, sheen: 0.7, sheenColor: new THREE.Color("#FFE4EA"), sheenRoughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.4 }); }) as THREE.MeshPhysicalMaterial;
  m.color.set(cor);
  const chave = `${o.empurra.toFixed(4)}_${o.estica.toFixed(4)}_${o.mole.toFixed(3)}_${(o.t * 60).toFixed(0)}`;
  return (<>{Array.from({ length: FIBRA.ny * FIBRA.nz }, (_, i) => { const iy = Math.floor(i / FIBRA.nz), iz = i % FIBRA.nz, e = o.entra ? c01(o.entra(i)) : 1; if (e <= 0.001) return null;
    return (<group key={i} scale={[1, e, e]} position={[(1 - e) * -0.08, 0, 0]}><GeoViva chave={`${chave}_${i}_${e.toFixed(3)}`} monta={() => new THREE.TubeGeometry(curvaFibra(iy, iz, o), 64, rr * (0.92 + 0.16 * hash(i, 3)), 12, false)} material={m} sombra /></group>); })}</>);
};
/** ELÁSTICO de borracha (anel achatado): novo = esticado e rosa vivo; velho = frouxo (cai em onda) e pálido */
export const Elastico: React.FC<{ p: Vec3; rot?: Vec3; s?: number; velho?: boolean; t: number }> = ({ p, rot = [0, 0, 0], s = 1, velho = false, t }) => {
  if (s <= 0.001) return null;
  const pts: THREE.Vector3[] = []; for (let i = 0; i < 40; i++) { const a = (2 * Math.PI * i) / 40, w = velho ? 0.07 : 0.085, h = velho ? 0.03 : 0.02; pts.push(new THREE.Vector3(w * Math.cos(a), h * Math.sin(a) - (velho ? 0.018 * Math.cos(a) ** 2 + 0.004 * Math.sin(3 * a + (2 * Math.PI * t) / 1.6) : 0), 0.008 * Math.sin(2 * a))); }
  const geo = () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, velho ? 0.0075 : 0.006, 10, true);
  return (<group position={p} rotation={rot} scale={s}><GeoViva chave={`el${velho}${velho ? (t * 60).toFixed(0) : ""}`} monta={geo} material={std(velho ? CX.rosaP : CX.rosaV, velho ? 0.75 : 0.5)} sombra /></group>);
};

// =====================================================================================================================
// RIM de vidro (feijão rosa-escuro, liso) + PEDRA + TUBO (ureter estilizado)
// =====================================================================================================================
/** feijão: esfera achatada com o recorte do hilo do lado −x; `metade` = só a metade de trás (z < 0), para o corte */
const geoFeijao = (metade: boolean, esc = 1) => G(`feijao${metade}${esc}`, () => {
  const g = metade ? new THREE.SphereGeometry(1, 64, 48, Math.PI, Math.PI) : new THREE.SphereGeometry(1, 64, 48), pa = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); const rec = 0.42 * Math.exp(-((y / 0.38) ** 2)) * c01(-x * 1.4 + 0.25); x = x * 0.62 + rec; y = y * (1 - 0.06 * x); z = z * 0.42; pa.setXYZ(i, x * esc, y * esc, z * esc); }
  g.computeVertexNormals(); return g;
});
export const Rim: React.FC<{ p: Vec3; s?: number; rot?: Vec3; coral?: number; corte?: boolean; children?: React.ReactNode }> = ({ p, s = 1, rot = [0, 0, 0], coral = 0, corte = false, children }) => {
  const mIn = emis(matEmis(`rimNucleo${corte}`, CX.rosaEL, CX.coral, { roughness: 0.4, transparent: true, opacity: corte ? 0.9 : 1 }), 1.3 * coral);
  return (<group position={p} rotation={rot} scale={s}>
    {corte ? (<>
      <mesh geometry={geoFeijao(true)} material={matCasca(CX.rosaE, 0.55, THREE.DoubleSide, "rimCorte")} />
      <mesh geometry={geoFeijao(true, 0.93)} material={mIn} position={[0, 0, -0.01]} />
      {/* os cálices (lóbulos claros) dentro do corte */}
      {[[-0.05, 0.5], [0.12, 0.2], [0.14, -0.22], [-0.04, -0.52]].map(([x, y], i) => <mesh key={i} geometry={bola(20)} material={std(mixCor(CX.rosaEL, "#FFFFFF", 0.35), 0.45)} position={[x * 0.9 + 0.08, y * 0.85, -0.05]} scale={[0.1, 0.08, 0.04]} />)}
      <mesh geometry={G("rimBorda", () => new THREE.TorusGeometry(1, 0.012, 8, 96))} material={std(CX.rosaE, 0.35)} scale={[0.66, 1.0, 1]} position={[0.03, 0, 0]} />
    </>) : (<>
      <mesh geometry={geoFeijao(false)} material={matVidroRosa("rim", CX.rosaEL)} castShadow />
      <mesh geometry={geoFeijao(false, 0.8)} material={mIn} />
    </>)}
    {children}
  </group>);
};
export const Pedra: React.FC<{ p: Vec3; s: number }> = ({ p, s }) => s <= 0.001 ? null : (
  <mesh geometry={G("pedraX", () => { const g = new THREE.IcosahedronGeometry(1, 3), pa = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pa, i), k = 1 + 0.12 * Math.sin(v.x * 4.1 + 1) * Math.sin(v.y * 3.3) + 0.06 * Math.sin(v.z * 6.7); v.multiplyScalar(k); pa.setXYZ(i, v.x, v.y * 0.85, v.z); } g.computeVertexNormals(); return g; })} material={mat("pedraM", () => new THREE.MeshPhysicalMaterial({ color: "#B9B4AE", roughness: 0.35, clearcoat: 0.6, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF") }))} position={p} scale={s} castShadow />
);
/** tubo de vidro rosa ao longo de uma curva (o ureter estilizado) */
export const Tubo: React.FC<{ curva: THREE.Curve<THREE.Vector3>; r: number; chave: string; cor?: string; casca?: boolean }> = ({ curva, r, chave, cor = CX.rosa, casca = false }) => (
  <mesh geometry={G(`tuboX${chave}`, () => new THREE.TubeGeometry(curva, 120, r, 20, false))} material={casca ? matCasca(cor, 0.35, THREE.DoubleSide, "tubo") : matVidroRosa(`tuboX${chave}`, cor)} />
);

// =====================================================================================================================
// VÁLVULA: tubo de saída que termina num ANEL de vidro rosa; dois lábios macios fecham a passagem e abrem uma fresta
// =====================================================================================================================
export const Valvula: React.FC<{ p: Vec3; s?: number; abre: number; treme?: number; brilho?: number }> = ({ p, s = 1, abre, treme = 0, brilho = 0 }) => {
  const f = 0.004 + 0.018 * c01(abre);
  const mLab = mat("labioValv", () => new THREE.MeshPhysicalMaterial({ color: "#F3A5B9", roughness: 0.32, sheen: 0.8, sheenColor: new THREE.Color("#FFE2EA"), clearcoat: 0.6, clearcoatRoughness: 0.2 }));
  return (<group position={[p[0] + treme, p[1], p[2]]} scale={s}>
    <mesh geometry={cil(0.05, 0.05, 0.2, 48, true)} material={matVidroRosa("valvTubo")} position={[0, 0.11, 0]} />
    <mesh geometry={toro(0.056, 0.018, 64, 20)} material={emis(matEmis("anelValv", CX.rosa, CX.perola, { transmission: 0.75, thickness: 0.02, ior: 1.5, roughness: 0.06, clearcoat: 1 }), 0.25 * brilho)} rotation={[Math.PI / 2, 0, 0]} castShadow />
    {[-1, 1].map((l) => <mesh key={l} geometry={G("labioV", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI))} material={mLab} position={[0, -0.002, l * f]} rotation={[l > 0 ? 0 : Math.PI, 0, Math.PI / 2]} scale={[0.008, 0.052, 0.044 - 0.006 * c01(abre)]} />)}
  </group>);
};

// =====================================================================================================================
// CÉREBRO de vidro lilás (duas metades com sulcos) + RISCOS que se acendem (drawRange) + FIO DE LUZ com pulsos
// =====================================================================================================================
const geoCerebro = () => G("cerebroX", () => { const g = new THREE.SphereGeometry(1, 96, 64), pa = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pa, i); const sulco = 0.045 * Math.sin(9 * v.x + 3 * Math.sin(5 * v.y)) * Math.sin(8 * v.y + 2 * Math.sin(6 * v.z)) + 0.03 * Math.sin(13 * v.z + 4 * v.y); const fiss = -0.13 * Math.exp(-((v.x / 0.07) ** 2)) * c01(v.y + 0.3); const k = 1 + sulco + fiss; pa.setXYZ(i, v.x * k * 0.82, v.y * k * 0.7 * (1 - 0.15 * c01(-v.y)), v.z * k * 1.05); }
  g.computeVertexNormals(); return g; });
/** os riscos (trilhas decoradas) no alto do cérebro */
export const RISCOS = [0, 1, 2].map((k) => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = -1.1 + 2.2 * u, x = 0.5 * Math.sin(a) * (0.82 + 0.1 * k), y = 0.62 - 0.12 * k + 0.05 * Math.sin(u * 7 + k), z = 0.55 * Math.cos(a) * (0.7 - 0.12 * k); pts.push(new THREE.Vector3(x + (k - 1) * 0.12, y, z + 0.1)); } return new THREE.CatmullRomCurve3(pts); });
export const Cerebro: React.FC<{ p: Vec3; s?: number; rot?: Vec3; pulso?: number; riscos?: number[]; transmissivo?: boolean }> = ({ p, s = 1, rot = [0, 0, 0], pulso = 0, riscos = [], transmissivo = true }) => (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={geoCerebro()} material={emis(matEmis(`cerebro${transmissivo}`, CX.lilas, CX.lilas, transmissivo ? { transmission: 0.62, thickness: 0.4, ior: 1.45, roughness: 0.14, clearcoat: 1, attenuationColor: new THREE.Color(CX.lilasF), attenuationDistance: 2 } : { roughness: 0.25, clearcoat: 1, sheen: 0.6, sheenColor: new THREE.Color(CX.lilasL) }), 0.05 + 0.9 * pulso)} castShadow />
    <mesh geometry={bola(24)} material={emis(matEmis("cerebroNucleo", CX.lilasL, CX.lilas), 0.6 + 1.4 * pulso)} scale={[0.45, 0.35, 0.55]} />
    {riscos.map((k, i) => { if (k <= 0.001) return null; const g = G(`riscoC${i}`, () => new THREE.TubeGeometry(RISCOS[i], 64, 0.018, 8, false)), n = g.index!.count, seg = Math.floor(64 * c01(k)); return <mesh key={i} geometry={g} material={std(CX.mant, 0.3)} ref={(m) => { if (m) m.geometry.setDrawRange(0, Math.floor((n * seg) / 64)); }} />; })}
  </group>
);
/** fio de luz manteiga (nervo) ao longo de `curva`; `ate` 0–1 = quanto do fio está aceso (desenhado); pulsos em `pulsos` (0–1 ao longo) */
export const FioLuz: React.FC<{ curva: THREE.Curve<THREE.Vector3>; chave: string; r?: number; ate?: number; forca?: number; pulsos?: number[] }> = ({ curva, chave, r = 0.006, ate = 1, forca = 1, pulsos = [] }) => {
  const g = G(`fioLuz${chave}`, () => new THREE.TubeGeometry(curva, 160, r, 10, false)), n = g.index!.count, seg = Math.floor(160 * c01(ate));
  const m = mat(`fioLuzM${chave}`, () => new THREE.MeshStandardMaterial({ color: CX.mant, emissive: new THREE.Color(CX.mant), emissiveIntensity: 0.6, roughness: 0.4 })) as THREE.MeshStandardMaterial;
  m.emissiveIntensity = 0.35 + 0.9 * forca;
  return (<>
    {seg > 0 ? <mesh geometry={g} material={m} ref={(mm) => { if (mm) mm.geometry.setDrawRange(0, Math.floor((n * seg) / 160)); }} /> : null}
    <Inst g={bola(16)} m={mat("pulsoLuz", () => new THREE.MeshBasicMaterial({ color: "#FFF6CF" }))} n={Math.max(1, pulsos.length)} f={(i, o) => { const u = pulsos[i]; if (u === undefined || u <= 0 || u >= 1) { o.scale.set(0, 0, 0); return; } const q = curva.getPointAt(u); o.position.copy(q); const e = Math.sin(Math.PI * u) ** 0.3; o.scale.setScalar(r * 2.6 * e); }} />
  </>);
};

// =====================================================================================================================
// CHAVE de latão + FECHADURA numa porta marrom
// =====================================================================================================================
const texMadeiraPorta = () => pinta("portaX", 256, 512, (g, r) => { g.fillStyle = CX.porta; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? "255,210,160" : "20,10,4"},${0.04 + 0.05 * r()})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 20 * (r() - 0.5), 170, x + 20 * (r() - 0.5), 340, x + 10 * (r() - 0.5), 512); g.stroke(); } }, { rep: true });
export const matPorta = () => mat("portaM", () => new THREE.MeshStandardMaterial({ map: texMadeiraPorta(), roughness: 0.62, color: "#FFFFFF" }));
export const geoChave = () => G("chaveX", () => {
  const gs: THREE.BufferGeometry[] = [];
  const anel = new THREE.TorusGeometry(0.022, 0.0065, 16, 48); anel.translate(-0.062, 0, 0); gs.push(anel);
  const haste = new THREE.CylinderGeometry(0.0045, 0.0045, 0.075, 20); haste.rotateZ(Math.PI / 2); haste.translate(-0.002, 0, 0); gs.push(haste);
  const colar = new THREE.CylinderGeometry(0.008, 0.008, 0.006, 20); colar.rotateZ(Math.PI / 2); colar.translate(-0.036, 0, 0); gs.push(colar);
  [[0.012, 0.012], [0.022, 0.008], [0.03, 0.014]].forEach(([x, h]) => { const d = new THREE.BoxGeometry(0.0065, h, 0.0035); d.translate(x, -0.004 - h / 2, 0); gs.push(d); });
  const pos: number[] = [], nor: number[] = [], idx: number[] = []; let o = 0;
  gs.forEach((g) => { const ng = g.index ? g : g; const p = ng.attributes.position, n = ng.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); } (ng.index ? Array.from(ng.index.array) : Array.from({ length: p.count }, (_, i) => i)).forEach((i) => idx.push(i + o)); o += p.count; });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
});
export const matLatao = () => mat("lataoM", () => new THREE.MeshPhysicalMaterial({ color: CX.latao, metalness: 1, roughness: 0.22, clearcoat: 0.4, clearcoatRoughness: 0.2 }));
/** a chave: a ponta da haste em +x (entra na fechadura ao longo de −x… quem chama orienta); `giro` = rotação no próprio eixo (rad) */
export const Chave: React.FC<{ p: Vec3; rot?: Vec3; giro?: number; s?: number }> = ({ p, rot = [0, 0, 0], giro = 0, s = 1 }) => s <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={s}><mesh geometry={geoChave()} material={matLatao()} rotation={[giro, 0, 0]} castShadow /></group>
);
/** a fechadura: espelho de ferro escuro com o buraco da chave (na face +z da porta) */
export const Fechadura: React.FC<{ p: Vec3 }> = ({ p }) => (<group position={p}>
  <mesh geometry={caixa(0.05, 0.12, 0.008, 0.3)} material={mat("espelhoF", () => new THREE.MeshPhysicalMaterial({ color: "#3A3A40", metalness: 0.8, roughness: 0.35, clearcoat: 0.3 }))} castShadow />
  <mesh geometry={cil(0.0075, 0.0075, 0.01, 20)} material={std("#0B0806", 0.9)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.012, 0.002]} />
  <mesh geometry={caixa(0.006, 0.02, 0.01, 0.2, 1)} material={std("#0B0806", 0.9)} position={[0, 0.0, 0.002]} />
</group>);

// =====================================================================================================================
// BALANÇA de dois pratos de vidro; ponteiro menta no meio; `ang` = inclinação do braço (rad, + = o prato da esquerda desce)
// =====================================================================================================================
export const Balanca: React.FC<{ p: Vec3; s?: number; ang: number; menta?: number; esq?: React.ReactNode; dir?: React.ReactNode }> = ({ p, s = 1, ang, menta = 0, esq, dir }) => {
  const L = 0.32, hP = 0.5, ponto = (l: number): Vec3 => [l * L * Math.cos(ang), hP + l * -L * Math.sin(ang) * 1, 0];
  const prato = (l: number, filho: React.ReactNode) => { const q = ponto(l); return (<group key={l} position={q}>
    {[0, 1, 2].map((k) => { const a = (2 * Math.PI * k) / 3, dx = 0.09 * Math.cos(a), dz = 0.09 * Math.sin(a); return <mesh key={k} geometry={cil(0.0012, 0.0012, 0.2, 6)} material={std(CX.perola, 0.3, 0.5)} position={[dx / 2, -0.1, dz / 2]} rotation={[dz / 0.2 * 0.5, 0, -dx / 0.2 * 0.5]} />; })}
    <group position={[0, -0.2, 0]}>
      <mesh geometry={cil(0.11, 0.1, 0.012, 48)} material={matVidro("prato")} castShadow receiveShadow />
      <group position={[0, 0.006, 0]}>{filho}</group>
    </group>
  </group>); };
  return (<group position={p} scale={s}>
    <mesh geometry={cil(0.12, 0.14, 0.03, 48)} material={std("#4A3121", 0.5)} position={[0, 0.015, 0]} castShadow receiveShadow />
    <mesh geometry={cil(0.014, 0.018, hP, 24)} material={matVidro("pilar")} position={[0, hP / 2 + 0.03, 0]} castShadow />
    <group position={[0, hP, 0]} rotation={[0, 0, -ang]}>
      <mesh geometry={cil(0.007, 0.007, 2 * L, 16)} material={matVidro("braco")} rotation={[0, 0, Math.PI / 2]} castShadow />
      <mesh geometry={bola(20)} material={std(CX.perola, 0.3, 0.4)} scale={0.016} />
      {/* o ponteiro menta (sobe do eixo) */}
      <mesh geometry={G("ponteiroBal", () => new THREE.ConeGeometry(0.008, 0.13, 16).translate(0, 0.065, 0))} material={emis(matEmis("ponteiroM", CX.menta, CX.menta, { roughness: 0.35 }), 0.1 + 1.3 * menta)} castShadow />
    </group>
    {/* o arco da escala atrás do ponteiro */}
    <mesh geometry={G("arcoBal", () => new THREE.TorusGeometry(0.13, 0.0025, 8, 48, Math.PI * 0.5))} material={std(CX.perola, 0.4)} position={[0, hP, -0.012]} rotation={[0, 0, Math.PI * 0.25]} />
    {prato(-1, esq)}{prato(1, dir)}
  </group>);
};
/** AMPULHETA cheia (vidro + areia pérola) */
export const Ampulheta: React.FC<{ s?: number; t: number }> = ({ s = 1, t }) => (<group scale={s}>
  {[-1, 1].map((l) => <mesh key={l} geometry={cil(0.045, 0.045, 0.008, 32)} material={std("#6B4428", 0.5)} position={[0, l > 0 ? 0.152 : 0.004, 0]} castShadow />)}
  <mesh geometry={G("ampVidro", () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 30; i++) { const u = i / 30, y = 0.008 + u * 0.14, r = 0.006 + 0.03 * Math.pow(Math.abs(2 * u - 1), 0.8); pts.push(new THREE.Vector2(r, y)); } return new THREE.LatheGeometry(pts, 40); })} material={matCasca("#FFFFFF", 0.28, THREE.DoubleSide, "amp")} />
  <mesh geometry={G("ampAreia", () => { const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0.082)]; for (let i = 0; i <= 20; i++) { const u = 0.53 + (i / 20) * 0.4, y = 0.008 + u * 0.14, r = 0.9 * (0.006 + 0.03 * Math.pow(Math.abs(2 * u - 1), 0.8)); pts.push(new THREE.Vector2(r, y)); } pts.push(new THREE.Vector2(0, 0.008 + 0.93 * 0.14)); return new THREE.LatheGeometry(pts, 32); })} material={std("#E6DCC8", 0.8)} />
  <mesh geometry={cil(0.0012, 0.0012, 0.06, 6)} material={std("#E6DCC8", 0.8)} position={[0, 0.05, 0]} scale={[1, 0.9 + 0.1 * onda(t, PER.p30), 1]} />
</group>);
/** RELÓGIO de parede bege (mostrador pintado, ponteiros) — `seg` e `min` em voltas */
const texMostrador = () => pinta("mostradorX", 256, 256, (g) => { g.fillStyle = "#FBF3E3"; g.beginPath(); g.arc(128, 128, 126, 0, 2 * Math.PI); g.fill(); g.strokeStyle = CX.marrom; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = i % 3 ? 4 : 9; g.beginPath(); g.moveTo(128 + 100 * Math.sin(a), 128 - 100 * Math.cos(a)); g.lineTo(128 + 116 * Math.sin(a), 128 - 116 * Math.cos(a)); g.stroke(); } });
export const RelogioParede: React.FC<{ p: Vec3; s?: number; min: number; hora?: number; notas?: number; rot?: Vec3 }> = ({ p, s = 1, min, hora = 0.3, notas = 0, rot = [0, 0, 0] }) => s <= 0.001 ? null : (<group position={p} scale={s} rotation={rot}>
  <mesh geometry={cil(0.16, 0.16, 0.04, 64)} material={std(CX.bege, 0.5)} rotation={[Math.PI / 2, 0, 0]} castShadow />
  <mesh geometry={G("faceRel", () => new THREE.CircleGeometry(0.14, 64))} material={mat("faceRelM", () => new THREE.MeshStandardMaterial({ map: texMostrador(), roughness: 0.6 }))} position={[0, 0, 0.0205]} />
  <mesh geometry={G("pontMin", () => new THREE.BoxGeometry(0.008, 0.11, 0.004).translate(0, 0.045, 0))} material={std(CX.marrom, 0.4)} position={[0, 0, 0.025]} rotation={[0, 0, -2 * Math.PI * min]} />
  <mesh geometry={G("pontHora", () => new THREE.BoxGeometry(0.011, 0.075, 0.004).translate(0, 0.03, 0))} material={std(CX.marrom, 0.4)} position={[0, 0, 0.029]} rotation={[0, 0, -2 * Math.PI * hora]} />
  <mesh geometry={cil(0.012, 0.012, 0.01, 16)} material={std(CX.marrom, 0.4)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} />
  {/* lembretes colados (bilhetes creme) em volta: "ir por garantia" */}
  {notas > 0.001 ? Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 2 * Math.PI + 0.3, k = c01(notas * 7 - i); return k > 0.001 ? <mesh key={i} geometry={caixa(0.07, 0.07, 0.004, 0.1, 1)} material={std(i % 2 ? "#FFF6E0" : "#F7E9CF", 0.7)} position={[0.17 * Math.cos(a), 0.17 * Math.sin(a), 0.03]} rotation={[0, 0, a + 0.3 * (hash(i, 2) - 0.5)]} scale={k} castShadow /> : null; }) : null}
</group>);
/** VASO sanitário creme estilizado (bacia + caixa + assento) */
export const Vaso: React.FC<{ p: Vec3; s?: number; rot?: Vec3 }> = ({ p, s = 1, rot = [0, 0, 0] }) => {
  const m = mat("vasoM", () => new THREE.MeshPhysicalMaterial({ color: CX.creme, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF") }));
  return (<group position={p} scale={s} rotation={rot}>
    <mesh geometry={G("pedVaso", () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new THREE.Vector2(0.11 + 0.08 * Math.pow(u, 2.2), u * 0.36)); } return new THREE.LatheGeometry(pts, 48); })} material={m} scale={[1, 1, 1.25]} castShadow receiveShadow />
    <mesh geometry={G("assentoVaso", () => new THREE.TorusGeometry(0.17, 0.028, 16, 48))} material={m} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.37, 0]} scale={[1, 1.25, 1]} castShadow />
    <mesh geometry={G("aguaVaso", () => new THREE.CircleGeometry(0.15, 40))} material={mat("aguaVasoM", () => new THREE.MeshPhysicalMaterial({ color: "#CFE9F7", roughness: 0.05, clearcoat: 1 }))} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]} scale={[1, 1.25, 1]} />
    <mesh geometry={caixa(0.38, 0.34, 0.16, 0.12)} material={m} position={[0, 0.56, -0.25]} castShadow />
    <mesh geometry={caixa(0.4, 0.035, 0.18, 0.3)} material={m} position={[0, 0.745, -0.25]} castShadow />
  </group>);
};
export { emis };
