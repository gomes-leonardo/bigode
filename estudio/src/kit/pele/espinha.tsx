// Kit "pele / espinha" (Short "Por que você nunca deveria estourar uma espinha?"): maquete de museu de ciências, nada
// realista nem nojento. Peças: cores reservadas (CE), a camada 3D ORTOGRÁFICA por cima do Palito (unidade = px: a espinha
// em domo, os dedos lisos, a linha de luz coral, o cérebro de vidro lilás, os pontos de luz), o BLOCO DE PELE EM CORTE
// (camadas lisas; a espinha em corte como saco de creme que se rompe por baixo; bactérias em cápsulas verde-limão; anel
// coral de inflamação), a CABEÇA DE VIDRO (triângulo coral do nariz aos cantos da boca, cérebro lilás, olhos de vidro),
// as VEIAS azuis com GLÓBULOS em disco, a ALMOFADA DE VEIAS atrás do olho colada no cérebro, o COÁGULO com a rede de fios
// coral, o TÚNEL DE VEIA com a placa de seta, o TRIÂNGULO DE ALERTA (e o check menta), a ENFERMARIA ANTIGA sépia, a
// CÁPSULA DE ANTIBIÓTICO com a onda menta e o BANHEIRO DE MAQUETE (espelho redondo, pia). Tudo é função fechada do quadro.
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { G, Inst, alinha, bola, c01, hash, mat, mix, mixCor, pinta, quatCam } from "../banho/base";
import { Halo3D, acende, caixa, capsula, cil, matE } from "../sono/base";
import type { Cam } from "../nanquim3d";
import type { Vec3 } from "../Planeta3D";

export const CE = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  coral: "#E0533F", coralL: "#F4A08F", mant: "#FFD45C", lilas: "#B9A6E8", lilasF: "#7E68BE",
  azul: "#4F7BE0", azulF: "#2F4FA8", azulE: "#1B2C66", vinho: "#9E2A3A", vinhoF: "#6E1A28", lima: "#A8D94A", limaF: "#6F9A22",
  creme: "#F3E3B0", domo: "#E8707A", peleA: "#F2C4B8", peleB: "#E59A8C", peleC: "#F5E6C9", dedo: "#F3CDB4",
  menta: "#5FE0B6", mentaF: "#2FB88C", branco: "#F6F7FB", vidro: "#CFE6FF",
  sepia: "#B48A5E", sepiaF: "#6B4E33", sepiaE: "#3E2D1E", sepiaL: "#E9D6B4", lencol: "#F1E9D8", ferro: "#4A3A2C",
  azulejo: "#E9DCC6", rejunte: "#CDBB9C", madeira: "#8A5A3A",
} as const;
const PI = Math.PI;
export const capsulaG = (r: number, h: number) => capsula(r, h);
export const sst = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---------- materiais ----------
/** material liso de maquete (pele, dedos, lençol): plástico fosco com verniz */
export const lisa = (cor: string, k = "", r = 0.42, cc = 0.5) => mat(`eLisa${cor}${k}${r}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: r, clearcoat: cc, clearcoatRoughness: 0.25, sheen: 0.3, sheenColor: new THREE.Color("#FFFFFF") })) as THREE.MeshPhysicalMaterial;
/** brilhante (creme do pus, domo da espinha, glóbulos, bactérias): verniz forte */
export const gloss = (cor: string, k: string) => mat(`eGl${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(cor), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
/** vidro barato (transparente, sem transmissão): setas de pressão, placa, frascos */
export const vidroT = (cor: string, op: number, k: string, emis = 0.1) => mat(`eVt${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color(cor), emissiveIntensity: emis })) as THREE.MeshPhysicalMaterial;
/** vidro transmissivo (cérebro lilás, cabeça de vidro, cápsula) — poucos por quadro */
export const vidroTr = (cor: string, k: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`eTr${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.6, thickness: 0.4, ior: 1.35, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(cor), emissiveIntensity: 0.05, ...o })) as THREE.MeshPhysicalMaterial;
export const brilhaM = (k: string, cor: string, i: number, op = 1) => acende(matE(`eB${k}`, cor, { transparent: op < 1, depthWrite: op >= 1, roughness: 0.25, clearcoat: 1 }), i, cor, cor, op);

// ---------- curvas ----------
const CURVAS = new Map<string, THREE.CatmullRomCurve3>();
export const curva = (k: string, pts: Vec3[]) => { let c = CURVAS.get(k); if (!c) { c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"); CURVAS.set(k, c); } return c; };
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();
export const naCurva = (c: THREE.CatmullRomCurve3, u: number): Vec3 => { c.getPointAt(c01(u), _v1); return [_v1.x, _v1.y, _v1.z]; };
export const tangente = (c: THREE.CatmullRomCurve3, u: number): Vec3 => { c.getTangentAt(Math.min(0.999, Math.max(0.001, u)), _v2); return [_v2.x, _v2.y, _v2.z]; };
/** tubo ao longo de uma curva, desenhado até `ate` (0–1); a geometria é cacheada em 60 passos */
export const Tubo: React.FC<{ c: THREE.CatmullRomCurve3; k: string; r: number; ate?: number; m: THREE.Material; ordem?: number }> = ({ c, k, r, ate = 1, m, ordem = 0 }) => {
  const q = Math.round(c01(ate) * 60);
  if (q <= 0) return null;
  const g = G(`eTubo${k}_${r}_${q}`, () => { const pts = c.getSpacedPoints(120).slice(0, Math.max(2, Math.round((q / 60) * 120) + 1)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(4, pts.length * 2), r, 12, false); });
  return <mesh geometry={g} material={m} renderOrder={ordem} />;
};

// =====================================================================================================================
// CAMADA ORTOGRÁFICA (px): por cima do Palito 2D. x para a direita, y para BAIXO (como o SVG), z para a câmera.
// =====================================================================================================================
export const px = (x: number, y: number, z = 0): Vec3 => [x - 540, 960 - y, z];
export const Overlay3D: React.FC<{ children: React.ReactNode; quente?: number; frio?: number }> = ({ children, quente = 1, frio = 1 }) => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} orthographic flat camera={{ position: [0, 0, 2000], near: 1, far: 6000, zoom: 1 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
      <hemisphereLight args={["#FFF1D6", "#2A1C30", Math.PI * 0.45]} />
      <ambientLight intensity={Math.PI * 0.14} color="#FFE9C9" />
      <directionalLight position={[-600, 900, 900]} intensity={Math.PI * 1.05 * quente} color="#FFE2B0" />
      <directionalLight position={[700, 300, -500]} intensity={Math.PI * 0.8 * frio} color="#9EC4FF" />
      <directionalLight position={[300, -200, 800]} intensity={Math.PI * 0.25} color="#FFFFFF" />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);
/** a espinha em domo (vista de frente, px): domo liso #E8707A com a ponta creme brilhante; `estufa` aumenta o domo */
export const Espinha3D: React.FC<{ p: Vec3; r: number; estufa?: number; brilho?: number; s?: number; k: string }> = ({ p, r, estufa = 0, brilho = 0, s = 1, k }) => {
  if (s <= 0.002) return null;
  const R = r * (1 + 0.16 * estufa) * s;
  return (<group position={p}>
    <mesh geometry={bola(40)} scale={[R, R * (1 + 0.05 * estufa), R * 0.62]} material={acende(gloss(CE.domo, `domo${k}`), 0.05 + 0.08 * brilho, CE.domo)} />
    <mesh geometry={bola(28)} position={[0, -R * 0.05, R * 0.5]} scale={[R * 0.36, R * 0.34, R * 0.22]} material={acende(gloss(CE.creme, `ponta${k}`), 0.12 + 0.55 * brilho, CE.creme)} />
    <Halo3D p={[0, -R * 0.05, R * 0.75]} r={R * (0.55 + 0.5 * brilho)} cor={CE.creme} a={0.12 + 0.5 * brilho} k={`hEsp${k}`} />
  </group>);
};
/** a cicatriz (px): buraquinho raso e mancha rosa-escura suave */
export const Cicatriz3D: React.FC<{ p: Vec3; r: number; s?: number }> = ({ p, r, s = 1 }) => s <= 0.002 ? null : (<group position={p} scale={s}>
  <mesh geometry={G("discoCic", () => new THREE.CircleGeometry(1, 48))} scale={[r * 1.2, r, 1]} material={vidroT("#C9677A", 0.32, "cicM", 0)} />
  <mesh geometry={bola(24)} position={[0, 0, -r * 0.25]} scale={[r * 0.42, r * 0.36, r * 0.3]} material={lisa("#B4566A", "cic", 0.5, 0.3)} />
</group>);
/** um dedo liso (px), sem unha: cápsula da base até a ponta */
export const Dedo3D: React.FC<{ de: Vec3; ate: Vec3; r: number; s?: number; cor?: string }> = ({ de, ate, r, s = 1, cor = CE.dedo }) => {
  if (s <= 0.002) return null;
  const d: Vec3 = [ate[0] - de[0], ate[1] - de[1], ate[2] - de[2]], L = Math.max(1e-3, Math.hypot(...d)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(d[0] / L, d[1] / L, d[2] / L));
  const Lc = Math.max(0.01, L - 2 * r);
  return (<group position={[(de[0] + ate[0]) / 2, (de[1] + ate[1]) / 2, (de[2] + ate[2]) / 2]} quaternion={q} scale={s}>
    <mesh geometry={capsula(1, 1)} scale={[r, (Lc + 2 * r) / 3, r]} material={lisa(cor, "dedo", 0.38, 0.6)} />
    <mesh geometry={bola(20)} position={[0, -L * 0.18, r * 0.2]} scale={[r * 0.86, r * 0.32, r * 0.9]} material={lisa(mixCor(cor, "#D99C84", 0.5), "dobra", 0.5, 0.3)} />
  </group>);
};

// ---------- o cérebro de vidro lilás ----------
const cerebroGeo = () => G("eCerebro", () => {
  const g = new THREE.SphereGeometry(1, 96, 72), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const x = v.x, y = v.y, z = v.z;
    let d = 0.05 * Math.sin(9 * x + 3 * Math.sin(7 * y)) * Math.sin(8 * y + 2 * Math.cos(6 * z)) + 0.03 * Math.sin(13 * z + 5 * x) * Math.cos(11 * y);
    d -= 0.16 * Math.exp(-((x / 0.09) ** 2)) * c01((y + 0.2) / 0.5);
    v.multiplyScalar(1 + d); v.y *= 1 - 0.18 * c01(-y);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
});
/** cérebro lilás de vidro: `s` = meia largura (unidades da cena), `pulso` 0–1 acende em coral */
export const CerebroVidro3D: React.FC<{ p: Vec3; s: number; pulso?: number; op?: number; k: string; rot?: Vec3; transm?: boolean }> = ({ p, s, pulso = 0, op = 1, k, rot = [0, 0, 0], transm = true }) => {
  if (op <= 0.003 || s <= 1e-4) return null;
  const m = transm ? vidroTr(CE.lilas, `cer${k}`, { transmission: 0.45, thickness: 0.6 * s, attenuationColor: new THREE.Color(CE.lilasF), attenuationDistance: 2 * s, transparent: op < 1 }) : gloss(CE.lilas, `cerO${k}`);
  m.emissive.set(mixCor(CE.lilas, CE.coral, c01(pulso))); m.emissiveIntensity = 0.1 + 0.55 * pulso; m.opacity = op; m.transparent = op < 0.999;
  return (<group position={p} rotation={rot} scale={s * (1 + 0.04 * pulso)}>
    <mesh geometry={cerebroGeo()} scale={[1, 0.74, 1.08]} material={m} />
    <mesh geometry={cil(0.16, 0.1, 0.5, 20)} position={[0, -0.72, 0.02]} material={m} />
    <Halo3D p={[0, 0, 0]} r={1.7} cor={pulso > 0.02 ? mixCor(CE.lilas, CE.coral, pulso) : CE.lilas} a={op * (0.14 + 0.4 * pulso)} k={`hCer${k}`} />
  </group>);
};

// =====================================================================================================================
// BLOCO DE PELE EM CORTE (S02, S03). Unidades: 1 = 1 cm da maquete. Topo em y = 0, frente (o corte) em z = 0.
// =====================================================================================================================
export const BL = { w: 2.6, d: 1.6, yA: -0.2, yB: -0.95, yC: -1.6, saco: [0, -0.5, 0] as Vec3, rS: [0.38, 0.42, 0.38] as Vec3, piscina: [0, -1.22, 0] as Vec3 } as const;
export type BlocoEstado = {
  aperta: number; saida: number; rompe: number; escorre: number; bact: number; anel: number; setasP: number; setasD: number; t: number;
  /** bactérias visíveis no saco (escala de entrada) */ bactIn: number;
};
const meiaEsf = (k: string, th0: number, th1: number) => G(`eMeia${k}`, () => new THREE.SphereGeometry(1, 48, 32, PI, PI, th0, th1 - th0));
const elipse = (k: string, a0 = 0, a1 = 2 * PI) => G(`eElip${k}`, () => new THREE.CircleGeometry(1, 64, a0, a1 - a0));
export const BlocoEspinha: React.FC<{ e: BlocoEstado }> = ({ e }) => {
  const sq = e.aperta, W = BL.w, D = BL.d;
  // camadas: a de cima se curva para cima no meio quando aperta (o domo estufa)
  const camada = (y0: number, y1: number, cor: string, k: string) => <mesh geometry={caixa(W, y0 - y1, D, 0.04, 3)} position={[0, (y0 + y1) / 2, -D / 2]} material={lisa(cor, `cam${k}`, 0.5, 0.35)} receiveShadow castShadow />;
  const domoR = 0.42 * (1 + 0.12 * sq), domoH = 0.26 * (1 + 0.35 * sq);
  const sY = BL.saco[1], rS = BL.rS;
  // creme que sai pela ponta
  const sai = e.saida;
  // a fissura no fundo e o creme escorrendo (cadeia de gotas lisas, meio embutidas no corte)
  const fundo: Vec3 = [0, sY - rS[1] * 0.92, 0];
  const gotas = Array.from({ length: 9 }, (_, i) => { const u = i / 8, y = mix(fundo[1], BL.piscina[1] + 0.06, u), atraso = u * 0.6, k = sst(atraso, atraso + 0.4, e.escorre); return { p: [0.06 * Math.sin(u * 5 + 1), y, -0.02] as Vec3, r: mix(0.12, 0.17, u) * k }; });
  const pisc = sst(0.55, 1, e.escorre);
  return (<group>
    {camada(0, BL.yA, CE.peleA, "A")}{camada(BL.yA, BL.yB, CE.peleB, "B")}{camada(BL.yB, BL.yC, CE.peleC, "C")}
    {/* domo da espinha no topo (metade de trás do corte) e a face cortada */}
    <mesh geometry={meiaEsf("domo", 0, PI / 2)} position={[0, -0.02, 0]} scale={[domoR, domoH, domoR]} material={lisa(CE.domo, "domoB", 0.3, 0.8)} />
    <mesh geometry={elipse("semi", 0, PI)} position={[0, -0.02, 0.004]} scale={[domoR, domoH, 1]} material={lisa(mixCor(CE.domo, CE.peleA, 0.35), "domoC", 0.45, 0.4)} />
    {/* o canal do poro até o saco */}
    <mesh geometry={caixa(0.07, 0.62, 0.02, 0.4)} position={[0, -0.12, 0.006]} material={gloss(CE.creme, "canal")} />
    <mesh geometry={bola(24)} position={[0, domoH - 0.04, -0.06]} scale={[0.08, 0.05, 0.08]} material={gloss(CE.creme, "poro")} />
    {/* o saco de pus (metade de trás) + o corte do creme na frente */}
    <mesh geometry={meiaEsf("saco", 0, PI)} position={BL.saco} scale={[rS[0] * (1 - 0.08 * sq), rS[1] * (1 + 0.05 * sq), rS[2]]} material={acende(gloss(CE.creme, "sacoI"), 0.06, CE.creme)} />
    <mesh geometry={elipse("saco")} position={[0, sY, 0.006]} scale={[rS[0] * (1 - 0.08 * sq), rS[1] * (1 + 0.05 * sq), 1]} material={acende(gloss(mixCor(CE.creme, "#FFFFFF", 0.15), "sacoC"), 0.08, CE.creme)} />
    <mesh geometry={G("eAnelSaco", () => new THREE.TorusGeometry(1, 0.035, 10, 80))} position={[0, sY, 0.01]} scale={[rS[0] * (1 - 0.08 * sq) + 0.02, rS[1] * (1 + 0.05 * sq) + 0.02, 1]} material={lisa(mixCor(CE.domo, CE.peleB, 0.4), "parede", 0.3, 0.8)} />
    {/* um pouco de creme saindo pela ponta (a maior parte fica) */}
    {sai > 0.01 ? <mesh geometry={bola(28)} position={[0, domoH + 0.05 * sai - 0.02, -0.06]} scale={[0.1 * sai, 0.08 * sai, 0.1 * sai]} material={gloss(CE.creme, "sai")} /> : null}
    {/* a fissura (borda suave: um rasgo que se abre em escala, com contorno coral-pálido) */}
    {e.rompe > 0.01 ? <mesh geometry={G("eFis", () => new THREE.TorusGeometry(1, 0.22, 10, 48))} position={[fundo[0], fundo[1] + 0.02, 0.012]} scale={[0.15 * e.rompe, 0.05 * e.rompe, 0.08]} material={lisa(CE.coralL, "fis", 0.4, 0.5)} /> : null}
    {gotas.map((g, i) => g.r > 0.004 ? <mesh key={i} geometry={bola(24)} position={g.p} scale={[g.r, g.r * 1.1, g.r * 0.6]} material={gloss(CE.creme, "gota")} /> : null)}
    {pisc > 0.01 ? <mesh geometry={bola(40)} position={[BL.piscina[0], BL.piscina[1], -0.05]} scale={[0.6 * pisc, 0.18 * pisc, 0.25]} material={gloss(CE.creme, "pisc")} /> : null}
    {/* o anel coral de inflamação na camada funda */}
    {e.anel > 0.01 ? <group position={[BL.piscina[0], BL.piscina[1], 0.02]}>
      {[0, 1].map((j) => { const kk = c01(e.anel * 1.15 - j * 0.15); return kk > 0.01 ? <mesh key={j} geometry={G("eAnelInf", () => new THREE.TorusGeometry(1, 0.03, 10, 96))} scale={[mix(0.3, 0.95 + 0.25 * j, kk), mix(0.12, 0.38 + 0.1 * j, kk), 1]} material={brilhaM(`anel${j}`, CE.coral, 1.2, (1 - 0.45 * j) * Math.min(1, kk * 2))} /> : null; })}
      <Halo3D p={[0, 0, 0.05]} r={0.9 * e.anel} cor={CE.coral} a={0.45 * e.anel * (0.85 + 0.15 * Math.sin(e.t * 2 * PI / 0.65))} k="hInf" />
    </group> : null}
    <Bacterias e={e} />
    {/* setas de vidro de pressão (dos dois lados) e setas manteiga para baixo */}
    {e.setasP > 0.01 ? [-1, 1].map((s) => <SetaVidro key={s} c={[s * 0.95, 0.25, 0.1]} R={0.32} a0={s > 0 ? PI * 0.15 : PI * 0.85} a1={s > 0 ? PI * 0.95 : PI * 0.05} k={e.setasP} chave={`sp${s}`} />) : null}
    {e.setasD > 0.01 ? [-1, 1].map((s) => <SetaReta key={s} de={[s * 0.72, -0.45, 0.06]} dir={[-s * 0.25, -1, 0]} L={0.7} cor={CE.mant} k={e.setasD} chave={`sd${s}`} r={0.03} />) : null}
  </group>);
};
/** bactérias = cápsulas verde-limão lisas, sem rosto (24, semente fixa): no saco, depois descem com o creme */
export const Bacterias: React.FC<{ e: BlocoEstado }> = ({ e }) => {
  const n = 22;
  if (e.bactIn <= 0.002) return null;
  return <Inst g={capsula(1, 1.6)} m={gloss(CE.lima, "bact")} n={n} f={(i, o) => {
    const a = 2 * PI * hash(i, 31), rr = 0.25 * Math.sqrt(hash(i, 32)), p0: Vec3 = [rr * Math.cos(a), BL.saco[1] + rr * 0.9 * Math.sin(a), 0.04];
    const atraso = 0.35 * hash(i, 33), k = sst(atraso, atraso + 0.6, e.bact);
    const p1: Vec3 = [BL.piscina[0] + 0.5 * (hash(i, 34) - 0.5) * 2, BL.piscina[1] + 0.12 * (hash(i, 35) - 0.5) * 2, 0.07];
    const mid: Vec3 = [0.06 * Math.sin(i), mix(p0[1], p1[1], 0.5), 0.06];
    const q = (1 - k) * (1 - k), w = 2 * k * (1 - k), z = k * k;
    o.position.set(q * p0[0] + w * mid[0] + z * p1[0], q * p0[1] + w * mid[1] + z * p1[1], q * p0[2] + w * mid[2] + z * p1[2]);
    o.rotation.set(0.3 * hash(i, 36), 0.4 * hash(i, 37), 2 * PI * hash(i, 38) + 0.4 * Math.sin(e.t * 2 * PI / 1.3 + i));
    const s = 0.045 * e.bactIn * (0.85 + 0.3 * hash(i, 39)); o.scale.set(s, s, s);
  }} />;
};
/** seta de vidro curva (pressão): arco no plano xy, cresce com k */
export const SetaVidro: React.FC<{ c: Vec3; R: number; a0: number; a1: number; k: number; chave: string }> = ({ c, R, a0, a1, k, chave }) => {
  const af = mix(a0, a1, c01(k)), n = 32, pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const a = mix(a0, af, i / n); pts.push(new THREE.Vector3(c[0] + R * Math.cos(a), c[1] + R * Math.sin(a), c[2])); }
  const q = Math.round(c01(k) * 30), g = G(`eSV${chave}_${q}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 10, false));
  const sg = Math.sign(a1 - a0), tg = new THREE.Vector3(-Math.sin(af) * sg, Math.cos(af) * sg, 0), qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg), pf = pts[pts.length - 1];
  const m = vidroT("#DCEBFF", 0.55, "setaV", 0.35);
  return (<group><mesh geometry={g} material={m} /><mesh geometry={G("eCone", () => new THREE.ConeGeometry(1, 1, 24))} position={[pf.x, pf.y, pf.z]} quaternion={qt} scale={[0.09, 0.16, 0.09]} material={m} /></group>);
};
/** seta reta com brilho (manteiga) */
export const SetaReta: React.FC<{ de: Vec3; dir: Vec3; L: number; cor: string; k: number; r?: number; chave: string; luz?: number }> = ({ de, dir, L, cor, k, r = 0.02, chave, luz = 0.9 }) => {
  if (k <= 0.003) return null;
  const v = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v), Lk = L * c01(k), m = brilhaM(`seta${chave}`, cor, luz);
  return (<group position={de} quaternion={q}>
    <mesh geometry={cil(1, 1, 1, 14)} scale={[r, Math.max(0.001, Lk - r * 4), r]} position={[0, (Lk - r * 4) / 2, 0]} material={m} />
    <mesh geometry={G("eCone", () => new THREE.ConeGeometry(1, 1, 24))} scale={[r * 2.6, r * 4.6 * Math.min(1, k * 2), r * 2.6]} position={[0, Lk - r * 2.2, 0]} material={m} />
  </group>);
};

// =====================================================================================================================
// CABEÇA DE VIDRO (S05–S09, S11). Unidades: raio da cabeça = 1 (≈ 10 cm). Rosto em +z; y para cima.
// Os traços batem com o Palito (unidade D = 2): olhos em (±0,31, 0,06), boca em y −0,45 (cantos ±0,26), espinha em
// (0,2, −0,24), alto do nariz (entre os olhos) em (0, 0,04).
// =====================================================================================================================
export const sup = (x: number, y: number, f = 1): Vec3 => [x * f, y * f, Math.sqrt(Math.max(0, 1 - x * x - y * y)) * f];
export const CAB = {
  olho: (s: number): Vec3 => sup(0.31 * s, 0.06, 0.93), topoNariz: sup(0, 0.04, 1.005), boca: (s: number): Vec3 => sup(0.26 * s, -0.45, 1.005), espinha: sup(0.2, -0.24, 1.0),
  cerebro: [0, 0.4, -0.16] as Vec3, almofada: [0, 0.03, 0.38] as Vec3,
} as const;
/** caminho da veia (lado s = ±1): canto da boca → lateral do nariz → canto do olho → atrás do olho → almofada */
export const caminhoVeia = (s: number): Vec3[] => [sup(0.27 * s, -0.47, 0.975), sup(0.2 * s, -0.33, 0.97), sup(0.13 * s, -0.17, 0.965), sup(0.14 * s, -0.02, 0.95), [0.2 * s, 0.03, 0.72], [0.17 * s, 0.04, 0.55], [0.09 * s, 0.03, 0.42]];
export const veia = (s: number) => curva(`veia${s}`, caminhoVeia(s));
export type CabecaEstado = {
  vidro: number; tri: number; triPulso: number; espBrilho: number; veias: number; fluxo: number; t: number; setas: number;
  almofada: number; enche: number; escurece: number; cerebroPulso: number; anel: number; casca?: number; olhos?: number; triOp?: number; pontos?: number;
};
export const discoGeoE = () => discoGeo();
const discoGeo = () => G("eDisco", () => { const g = new THREE.CylinderGeometry(1, 1, 0.38, 28, 1); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.7) p.setY(i, p.getY(i) * (0.35 + 0.65 * (r / 0.7) ** 2)); } g.computeVertexNormals(); return g; });
export const CabecaVidro: React.FC<{ e: CabecaEstado; children?: React.ReactNode }> = ({ e, children }) => {
  const casca = e.casca ?? 1, cv = e.vidro;
  const mCasca = mat("eCasca", () => new THREE.MeshPhysicalMaterial({ color: CE.vidro, transmission: 0.2, roughness: 0.25, thickness: 0.3, ior: 1.3, transparent: true, opacity: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, depthWrite: false, side: THREE.FrontSide, emissive: new THREE.Color("#7FA6E8"), emissiveIntensity: 0.06 })) as THREE.MeshPhysicalMaterial;
  mCasca.opacity = 0.32 * cv * casca;
  const veiaM = (s: number) => { const m = brilhaM(`veia${s}`, CE.azul, 0.25 + 0.9 * e.veias * (1 - 0.75 * e.escurece)); m.color.set(mixCor(CE.azul, CE.azulE, e.escurece)); m.emissive.set(mixCor(CE.azul, CE.azulE, e.escurece)); return m; };
  const tri = c01(e.tri), A = CAB.topoNariz, Bp = CAB.boca(-1), Cp = CAB.boca(1);
  const triPts: Vec3[] = [A, Bp, Cp];
  return (<group>
    {casca * cv > 0.003 ? <mesh geometry={bola(72)} material={mCasca} renderOrder={5} /> : null}
    {/* olhos de vidro (com a íris azul-noite) e o nariz de vidro */}
    {(e.olhos ?? 1) > 0.003 ? [-1, 1].map((s) => <group key={s} position={CAB.olho(s)}>
      <mesh geometry={bola(40)} scale={0.17} material={vidroT("#EAF3FF", 0.55 * cv * (e.olhos ?? 1), "olho", 0.12)} renderOrder={4} />
      <mesh geometry={bola(24)} position={[0, 0, 0.13]} scale={[0.07, 0.07, 0.04]} material={lisa("#22305C", "iris", 0.2, 1)} />
    </group>) : null}
    {casca * cv > 0.003 ? <mesh geometry={bola(32)} position={sup(0.0, -0.17, 0.985)} scale={[0.09, 0.15, 0.1]} material={vidroT(CE.vidro, 0.4 * cv * casca, "nariz", 0.1)} renderOrder={4} /> : null}
    <CerebroVidro3D p={CAB.cerebro} s={0.64} pulso={e.cerebroPulso} op={cv} k="cab" />
    {/* o triângulo coral de vidro do alto do nariz aos cantos da boca */}
    {tri > 0.003 || (e.pontos ?? 0) > 0.003 ? <group>
      {[0, 1, 2].map((i) => { const a = triPts[i], b = triPts[(i + 1) % 3], kk = c01(tri * 3 - i); if (kk <= 0) return null; const p: Vec3 = [mix(a[0], b[0], kk), mix(a[1], b[1], kk), mix(a[2], b[2], kk)], d: Vec3 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], L = Math.hypot(...d);
        const o = new THREE.Object3D(); alinha(o, d[0], d[1], d[2]);
        return <mesh key={i} geometry={cil(1, 1, 1, 12)} position={[(a[0] + p[0]) / 2, (a[1] + p[1]) / 2, (a[2] + p[2]) / 2 + 0.01]} quaternion={o.quaternion} scale={[0.022, L, 0.022]} material={brilhaM("triL", CE.coral, 1.0 + 0.8 * e.triPulso, e.triOp ?? 1)} renderOrder={7} />; })}
      {tri > 0.66 && tri > 0.003 ? <mesh geometry={G("eTriF", () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([...A, ...Bp, ...Cp].map((v, i) => v + (i % 3 === 2 ? 0.012 : 0)), 3)); g.computeVertexNormals(); return g; })} material={(() => { const m = vidroT(CE.coral, 0.3, "triF", 0.6); m.opacity = (0.18 + 0.2 * e.triPulso) * c01((tri - 0.66) * 3) * (e.triOp ?? 1); return m; })()} renderOrder={6} /> : null}
      {[A, Bp, Cp].map((p, i) => <Halo3D key={i} p={[p[0], p[1], p[2] + 0.03]} r={0.12 + 0.05 * e.triPulso} cor={CE.mant} a={0.55 * Math.max(e.pontos ?? 0, Math.min(1, tri * 3 - i)) * (e.triOp ?? 1)} k={`hTri${i}`} />)}
    </group> : null}
    <group position={CAB.espinha}><mesh geometry={bola(28)} scale={[0.07, 0.07, 0.04]} material={acende(gloss(CE.domo, "espC"), 0.1 + 0.6 * e.espBrilho, CE.domo)} /><Halo3D p={[0, 0, 0.04]} r={0.1 + 0.08 * e.espBrilho} cor={CE.creme} a={0.25 + 0.5 * e.espBrilho} k="hEspC" /></group>
    {/* as veias do triângulo (azuis) e os glóbulos subindo */}
    {e.veias > 0.003 ? [-1, 1].map((s) => <Tubo key={s} c={veia(s)} k={`v${s}`} r={0.028} ate={e.veias} m={veiaM(s)} ordem={2} />) : null}
    {e.veias > 0.003 && e.fluxo > 0.003 ? <Globulos t={e.t} fluxo={e.fluxo} veias={e.veias} enche={e.enche} /> : null}
    {e.setas > 0.003 ? [-1, 1].map((s) => [0.3, 0.62].map((u, j) => { const p = naCurva(veia(s), u), d = tangente(veia(s), u); return <SetaReta key={`${s}${j}`} de={[p[0] + 0.07 * s, p[1], p[2] + 0.05]} dir={d} L={0.13} r={0.012} cor={CE.mant} k={c01(e.setas * 1.6 - j * 0.6)} chave={`sv${s}${j}`} luz={1.1} />; })) : null}
    {e.almofada > 0.003 ? <Almofada s={e.almofada} enche={e.enche} escurece={e.escurece} t={e.t} anel={e.anel} /> : null}
    {children}
  </group>);
};
/** glóbulos de sangue (discos vinho lisos) correndo nas veias para cima, em fila; `enche` = os que chegam ficam na almofada */
export const Globulos: React.FC<{ t: number; fluxo: number; veias: number; enche: number; n?: number; vel?: number }> = ({ t, fluxo, veias, enche, n = 16, vel = 0.42 }) => (
  <Inst g={discoGeo()} m={gloss(CE.vinho, "glob")} n={2 * n} f={(i, o) => {
    const s = i < n ? -1 : 1, j = i % n, c = veia(s), u = ((j / n + vel * t + 0.13 * (s > 0 ? 1 : 0)) % 1 + 1) % 1;
    if (u > veias - 0.02) { o.scale.set(0, 0, 0); return; }
    const p = naCurva(c, u), d = tangente(c, u), sc = 0.034 * c01(fluxo * 1.5 - j / n * 0.5) * sst(0, 0.06, u) * (1 - 0.6 * enche * sst(0.9, 1, u));
    o.position.set(p[0], p[1], p[2]); alinha(o, d[0], d[1], d[2]); o.rotateX(0.5 * Math.sin(j * 1.7)); o.scale.set(sc, sc, sc);
  }} />
);
const almofadaGeo = () => G("eAlmof", () => { const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = 0.06 * Math.sin(11 * v.x + 2) * Math.sin(9 * v.y + 1) * Math.sin(10 * v.z) + 0.04 * Math.sin(17 * v.x + 13 * v.z); v.multiplyScalar(1 + d); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; });
/** almofada de veias (seio cavernoso estilizado): bolsa azul-escura lisa e esponjosa, logo atrás do olho, colada na base do cérebro */
export const Almofada: React.FC<{ s: number; enche: number; escurece: number; t: number; anel: number }> = ({ s, enche, escurece, t, anel }) => {
  const m = gloss(CE.azulF, "almof"); m.color.set(mixCor(CE.azulF, "#1A2550", escurece)); m.emissive.set(CE.azul); m.emissiveIntensity = (0.08 + 0.2 * enche) * (1 - 0.7 * escurece) * (1 + 0.08 * Math.sin(2 * PI * t / 0.65));
  return (<group position={CAB.almofada} scale={s}>
    <mesh geometry={almofadaGeo()} scale={[0.27, 0.1 + 0.015 * enche, 0.15]} material={m} />
    {[-1, 1].map((q) => <mesh key={q} geometry={almofadaGeo()} position={[0.2 * q, 0.0, 0.02]} scale={[0.09, 0.07, 0.09]} material={m} />)}
    {anel > 0.01 ? <group position={[0, 0.1, 0]} rotation={[PI / 2, 0, 0]}>
      <mesh geometry={G("eAnelA", () => new THREE.TorusGeometry(1, 0.035, 10, 96))} scale={mix(0.1, 0.42, anel)} material={brilhaM("anelA", CE.coral, 1.3, Math.min(1, anel * 1.6))} />
    </group> : null}
  </group>);
};
/** glóbulos parados em volta do coágulo (posições com semente fixa) */
export const PRESOS = Array.from({ length: 18 }, (_, i) => { const a = 2 * PI * hash(i, 51), b = (hash(i, 52) - 0.5) * 1.6, r = 0.12 + 0.05 * hash(i, 53); return [CAB.almofada[0] + r * Math.cos(a) * Math.cos(b) * 1.5, CAB.almofada[1] + r * Math.sin(b) * 0.6 + 0.01, CAB.almofada[2] + r * Math.sin(a) * Math.cos(b) * 0.8] as Vec3; });
export const FIOS: [number, number][] = Array.from({ length: 16 }, (_, i) => [i % 18, (i * 7 + 3) % 18]).filter(([a, b]) => a !== b) as [number, number][];
const coagGeo = () => G("eCoag", () => { const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = 0.09 * Math.sin(5 * v.x + 1) * Math.sin(6 * v.y + 2) + 0.05 * Math.sin(8 * v.z + 4 * v.x); v.multiplyScalar(1 + d); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; });
/** o COÁGULO: os glóbulos chegam e grudam (`gruda`), os fios coral se tecem (`fios`), o bolo liso cresce (`bolo`);
 *  `desfaz` 0–1 (antibiótico) encolhe tudo por escala */
export const Coagulo: React.FC<{ chega: number; gruda: number; fios: number; bolo: number; desfaz: number; t: number; bactS?: number }> = ({ chega, gruda, fios, bolo, desfaz, t, bactS = 1 }) => {
  const vive = 1 - desfaz;
  if (vive <= 0.002) return null;
  const pos = (i: number): Vec3 => { const p = PRESOS[i], s = i % 2 ? 1 : -1, de = naCurva(veia(s), 0.78 + 0.04 * hash(i, 55)), k = sst(0.04 * (i % 6), 0.04 * (i % 6) + 0.7, chega); const j = 0.008 * (1 - gruda) * Math.sin(2 * PI * t / 0.4 + i); return [mix(de[0], p[0], k) + j, mix(de[1], p[1], k), mix(de[2], p[2], k)]; };
  const mb = gloss(CE.vinho, "coag"); mb.emissive.set(CE.coral); mb.emissiveIntensity = 0.15 + 0.25 * bolo;
  return (<group position={[0, 0.09, 0.05]}>
    <Inst g={discoGeo()} m={gloss(CE.vinho, "presos")} n={PRESOS.length} f={(i, o) => { const p = pos(i); o.position.set(...p); o.rotation.set(hash(i, 56) * 3, hash(i, 57) * 3, 0); const s = 0.03 * vive * c01(chega * 3 - (i % 6) * 0.3); o.scale.set(s, s, s); }} />
    <Inst g={capsula(1, 1.6)} m={gloss(CE.lima, "bactC")} n={10} f={(i, o) => { const p = pos(i); o.position.set(p[0] + 0.025, p[1] + 0.02, p[2] + 0.01); o.rotation.set(0, 0, hash(i, 58) * 3); const s = 0.011 * vive * bactS * c01(chega * 3 - (i % 6) * 0.3); o.scale.set(s, s, s); }} />
    {FIOS.map(([a, b], i) => { const k = c01((fios - i * 0.035) / 0.42); if (k <= 0.01) return null; const pa = pos(a), pb = pos(b), d: Vec3 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]], L = Math.hypot(...d) * k, o = new THREE.Object3D(); alinha(o, d[0], d[1], d[2]);
      return <mesh key={i} geometry={cil(1, 1, 1, 8)} position={[pa[0] + d[0] * k / 2, pa[1] + d[1] * k / 2, pa[2] + d[2] * k / 2]} quaternion={o.quaternion} scale={[0.0045 * vive, L, 0.0045 * vive]} material={brilhaM("fio", CE.coral, 1.2, 0.9)} />; })}
    {bolo > 0.01 ? <mesh geometry={coagGeo()} position={[CAB.almofada[0], CAB.almofada[1] + 0.02, CAB.almofada[2] + 0.02]} scale={[0.15 * bolo * vive, 0.09 * bolo * vive, 0.11 * bolo * vive]} rotation={[0, 0.3, 0]} material={mb} /> : null}
  </group>);
};
/** triângulo de alerta coral SEM texto (contorno + vidro) que vira um CHECK menta (`check` 0–1); sempre de frente p/ câmera */
export const Alerta3D: React.FC<{ p: Vec3; s: number; cam: Cam; check?: number; pulso?: number }> = ({ p, s, cam, check = 0, pulso = 0 }) => {
  if (s <= 0.003) return null;
  const tri = 1 - sst(0, 0.6, check), ck = sst(0.4, 1, check);
  const T: Vec3[] = [[0, 0.58, 0], [-0.5, -0.29, 0], [0.5, -0.29, 0]];
  const seg = (a: Vec3, b: Vec3, r: number, m: THREE.Material, key: string, k = 1) => { const d: Vec3 = [b[0] - a[0], b[1] - a[1], 0], L = Math.hypot(d[0], d[1]) * k, o = new THREE.Object3D(); alinha(o, d[0], d[1], 0); return <mesh key={key} geometry={capsula(1, 1)} position={[a[0] + d[0] * k / 2, a[1] + d[1] * k / 2, 0]} quaternion={o.quaternion} scale={[r, L / 3 + r * 0.66, r]} material={m} />; };
  return (<group position={p} quaternion={quatCam(cam)} scale={s * (1 + 0.06 * pulso)}>
    {tri > 0.01 ? <group scale={tri}>{[0, 1, 2].map((i) => seg(T[i], T[(i + 1) % 3], 0.06, brilhaM("alerta", CE.coral, 1.1 + 0.6 * pulso), `t${i}`))}
      <mesh geometry={G("eTriA", () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.58, -0.02, -0.5, -0.29, -0.02, 0.5, -0.29, -0.02], 3)); g.computeVertexNormals(); return g; })} material={vidroT(CE.coral, 0.3, "triAl", 0.5)} />
      <Halo3D p={[0, 0, -0.05]} r={1.0} cor={CE.coral} a={0.35 * tri} k="hAl" /></group> : null}
    {ck > 0.01 ? <group>{seg([-0.42, 0.02, 0], [-0.12, -0.3, 0], 0.07, brilhaM("check", CE.menta, 1.1), "c1", c01(ck * 2))}{ck > 0.5 ? seg([-0.12, -0.3, 0], [0.5, 0.45, 0], 0.07, brilhaM("check", CE.menta, 1.1), "c2", c01(ck * 2 - 1)) : null}<Halo3D p={[0, 0, -0.05]} r={1.0} cor={CE.menta} a={0.35 * ck} k="hCk" /></group> : null}
  </group>);
};
/** cápsula de antibiótico de vidro (metade menta, metade branca), ao longo de x; `abre` separa as metades */
export const Capsula3D: React.FC<{ p: Vec3; s: number; abre: number; rot?: Vec3 }> = ({ p, s, abre, rot = [0, 0, 0] }) => s <= 0.002 ? null : (<group position={p} rotation={rot} scale={s}>
  {[-1, 1].map((q) => <group key={q} position={[q * (0.55 + 0.9 * abre), 0, 0]} rotation={[0, 0, q * 0.5 * abre]}>
    <mesh geometry={cil(0.5, 0.5, 1.1, 40, true)} rotation={[0, 0, PI / 2]} position={[q * 0.0, 0, 0]} material={q < 0 ? vidroTr(CE.menta, "capM", { transmission: 0.5, thickness: 0.3, side: THREE.DoubleSide }) : vidroTr("#F4F6FA", "capB", { transmission: 0.5, thickness: 0.3, side: THREE.DoubleSide })} />
    <mesh geometry={G(`eCapP${q}`, () => new THREE.SphereGeometry(0.5, 40, 20, 0, 2 * PI, 0, PI / 2))} position={[q * 0.55, 0, 0]} rotation={[0, 0, -q * PI / 2]} material={q < 0 ? vidroTr(CE.menta, "capM") : vidroTr("#F4F6FA", "capB")} />
  </group>)}
  {abre < 0.2 ? <mesh geometry={bola(24)} scale={0.3 * (1 - abre * 5)} material={brilhaM("capN", CE.menta, 1.2)} /> : null}
</group>);
/** onda de partículas menta (casca esférica que cresce a partir de `c`), semente fixa */
export const OndaMenta: React.FC<{ c: Vec3; k: number; R: number; n?: number }> = ({ c, k, R, n = 240 }) => k <= 0.002 || k >= 0.999 ? null : (
  <Inst g={bola(8)} m={brilhaM("onda", CE.menta, 1.4, 0.95)} n={n} f={(i, o) => {
    const u = 2 * hash(i, 61) - 1, a = 2 * PI * hash(i, 62), r0 = Math.sqrt(1 - u * u), lag = 0.25 * hash(i, 63), kk = c01((k - lag) / (1 - lag)), rr = R * (1 - (1 - kk) ** 2) * (0.85 + 0.25 * hash(i, 64));
    o.position.set(c[0] + rr * r0 * Math.cos(a), c[1] + rr * u * 0.7, c[2] + rr * r0 * Math.sin(a)); const s = 0.0055 * (0.6 + 0.8 * hash(i, 65)) * Math.sin(PI * kk); o.scale.set(s, s, s);
  }} />
);

// =====================================================================================================================
// TÚNEL DE VEIA (S08): interior liso azul ao longo de −z (raio 1), anéis que dão paralaxe, placa de vidro com seta
// =====================================================================================================================
const texTunel = () => pinta("eTunel", 256, 512, (g) => { const r = g.createLinearGradient(0, 0, 256, 0); r.addColorStop(0, "#3A63C8"); r.addColorStop(0.5, "#4F7BE0"); r.addColorStop(1, "#3A63C8"); g.fillStyle = r; g.fillRect(0, 0, 256, 512); g.globalAlpha = 0.18; for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? "#2F4FA8" : "#7EA2F2"; g.beginPath(); g.ellipse(256 * ((i * 37) % 100) / 100, 512 * ((i * 61) % 100) / 100, 30, 70, 0, 0, 2 * PI); g.fill(); } }, { rep: true });
export const TunelVeia: React.FC<{ z0: number; z1: number }> = ({ z0, z1 }) => {
  const L = z0 - z1, mT = mat("eTunelM", () => { const t = texTunel(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 12); return new THREE.MeshPhysicalMaterial({ map: t, side: THREE.BackSide, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2, emissive: new THREE.Color("#1E3A88"), emissiveIntensity: 0.35 }); });
  return (<group>
    <mesh geometry={G(`eTunelG${L}`, () => new THREE.CylinderGeometry(1, 1, L, 64, 1, true))} rotation={[PI / 2, 0, 0]} position={[0, 0, (z0 + z1) / 2]} material={mT} />
    {Array.from({ length: Math.floor(L / 1.6) }, (_, i) => <mesh key={i} geometry={G("eAnelT", () => new THREE.TorusGeometry(0.985, 0.03, 10, 96))} position={[0, 0, z0 - 0.8 - i * 1.6]} material={lisa("#6E93EE", "anelT", 0.3, 0.8)} />)}
  </group>);
};
export const PlacaSeta: React.FC<{ p: Vec3; s?: number; rot?: Vec3 }> = ({ p, s = 1, rot = [0, 0, 0] }) => (<group position={p} rotation={rot} scale={s}>
  <mesh geometry={caixa(0.55, 0.42, 0.03, 0.2)} material={vidroT("#DDEBFF", 0.38, "placa", 0.25)} />
  <mesh geometry={cil(0.018, 0.018, 0.4, 8)} position={[0, -0.38, 0]} material={lisa("#9FB6E8", "haste", 0.3, 0.6)} />
  <SetaReta de={[0, -0.14, 0.03]} dir={[0, 1, 0]} L={0.28} r={0.03} cor={CE.mant} k={1} chave="placa" luz={1.2} />
</group>);

// =====================================================================================================================
// ENFERMARIA ANTIGA (S10): maquete sépia. Fileira de camas ao longo de x em z = −1,4; luminárias penduradas; janelas
// altas no fundo (z = −3); estante de frascos vazios à esquerda; calendário de parede sem número legível. Metros.
// =====================================================================================================================
export const ENF = { n: 7, x0: -2.4, dx: 1.1, z: -1.4, yLamp: 2.35 } as const;
const texParede = () => pinta("eParedeS", 512, 512, (g) => { g.fillStyle = "#CDB08A"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#B8976E"; g.fillRect(0, 330, 512, 182); g.fillStyle = "#8E6E4C"; g.fillRect(0, 322, 512, 10); g.globalAlpha = 0.1; for (let i = 0; i < 120; i++) { g.fillStyle = i % 2 ? "#6B4E33" : "#E9D6B4"; g.fillRect((i * 97) % 512, (i * 53) % 512, 30, 3); } });
const texPiso = () => pinta("ePisoS", 256, 256, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#7A5C40" : "#A07E5A"; g.fillRect(i * 32, j * 32, 32, 32); } }, { rep: true });
export const Cama: React.FC<{ x: number; z: number; k: number }> = ({ x, z, k }) => {
  const fe = lisa(CE.ferro, "ferro", 0.35, 0.6), le = lisa(CE.lencol, "lencol", 0.65, 0.2);
  return (<group position={[x, 0, z]}>
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} geometry={cil(0.025, 0.025, 0.55, 10)} position={[sx * 0.4, 0.275, sz * 0.9]} material={fe} />))}
    {[-1, 1].map((sz) => <group key={sz}><mesh geometry={cil(0.02, 0.02, 0.8, 10)} rotation={[0, 0, PI / 2]} position={[0, sz < 0 ? 0.95 : 0.75, sz * 0.92]} material={fe} />{[-0.25, 0, 0.25].map((q) => <mesh key={q} geometry={cil(0.012, 0.012, sz < 0 ? 0.45 : 0.25, 8)} position={[q, sz < 0 ? 0.72 : 0.62, sz * 0.92]} material={fe} />)}<mesh geometry={cil(0.025, 0.025, sz < 0 ? 0.42 : 0.22, 10)} position={[-0.4, sz < 0 ? 0.76 : 0.65, sz * 0.92]} material={fe} /><mesh geometry={cil(0.025, 0.025, sz < 0 ? 0.42 : 0.22, 10)} position={[0.4, sz < 0 ? 0.76 : 0.65, sz * 0.92]} material={fe} /></group>)}
    <mesh geometry={caixa(0.82, 0.16, 1.8, 0.25)} position={[0, 0.6, 0]} material={le} castShadow receiveShadow />
    <mesh geometry={caixa(0.55, 0.1, 0.3, 0.45)} position={[0, 0.72, -0.68]} material={le} castShadow />
    {/* o lençol dobrado (volume liso, sem corpo nenhum) */}
    <mesh geometry={caixa(0.86, 0.06, 0.6, 0.4)} position={[0, 0.7, 0.45 + 0.02 * k]} material={lisa("#E4D8BF", "dobrado", 0.7, 0.2)} castShadow />
  </group>);
};
export const Luminaria: React.FC<{ p: Vec3; luz: number; k: string }> = ({ p, luz, k }) => (<group position={p}>
  <mesh geometry={cil(0.006, 0.006, 0.5, 6)} position={[0, 0.25, 0]} material={lisa("#2C2118", "fioL", 0.5, 0)} />
  <mesh geometry={G("eCupula", () => new THREE.ConeGeometry(0.2, 0.16, 32, 1, true))} material={lisa("#5C4632", "cupula", 0.4, 0.5)} />
  <mesh geometry={bola(20)} position={[0, -0.07, 0]} scale={0.055} material={acende(matE(`lamp${k}`, "#FFE3A6", { roughness: 0.2 }), 0.15 + 2.2 * luz, "#FFD58A", mixCor("#7A6650", "#FFF1CC", luz))} />
  <Halo3D p={[0, -0.12, 0]} r={0.45} cor="#FFD28A" a={0.5 * luz} k={`hL${k}`} />
  {luz > 0.01 ? <pointLight position={[0, -0.2, 0]} intensity={2.6 * luz} distance={3.2} decay={1.6} color="#FFCE85" /> : null}
</group>);
export const Enfermaria: React.FC<{ luzes: number[]; t: number; balanca?: number }> = ({ luzes, t, balanca = 0 }) => {
  const pw = mat("eParedeM", () => new THREE.MeshStandardMaterial({ map: texParede(), roughness: 0.9 }));
  const pp = mat("ePisoM", () => { const tx = texPiso(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(10, 6); return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }); });
  return (<group>
    <mesh geometry={G("ePisoE", () => new THREE.PlaneGeometry(14, 8))} rotation={[-PI / 2, 0, 0]} position={[0, 0, -0.5]} material={pp} receiveShadow />
    <mesh geometry={G("eParedeE", () => new THREE.PlaneGeometry(14, 4))} position={[0, 2, -3]} material={pw} receiveShadow />
    <mesh geometry={G("eParedeL", () => new THREE.PlaneGeometry(8, 4))} rotation={[0, PI / 2, 0]} position={[-4.6, 2, -0.5]} material={pw} />
    {/* janelas altas com luz quente (sépia) */}
    {[-3, -1.1, 0.8, 2.7].map((x, i) => <group key={i} position={[x, 2.2, -2.98]}>
      <mesh geometry={caixa(0.9, 1.7, 0.04, 0.05)} material={lisa(CE.sepiaE, "caixilho", 0.6, 0.1)} />
      <mesh geometry={G("eVidroJ", () => new THREE.PlaneGeometry(0.78, 1.58))} position={[0, 0, 0.025]} material={acende(matE("janela", "#F3DDB0", { roughness: 0.3 }), 0.75, "#F0D29A")} />
      <mesh geometry={caixa(0.03, 1.58, 0.03, 0.1)} position={[0, 0, 0.04]} material={lisa(CE.sepiaE, "caixilho", 0.6, 0.1)} /><mesh geometry={caixa(0.78, 0.03, 0.03, 0.1)} position={[0, 0.2, 0.04]} material={lisa(CE.sepiaE, "caixilho", 0.6, 0.1)} />
    </group>)}
    {/* calendário de parede sem número legível (grade lisa) */}
    <group position={[3.9, 1.7, -2.97]}><mesh geometry={caixa(0.5, 0.62, 0.01, 0.05)} material={lisa("#EFE2C6", "cal", 0.8, 0)} /><mesh geometry={caixa(0.5, 0.14, 0.012, 0.05)} position={[0, 0.24, 0.002]} material={lisa("#8E4A34", "calT", 0.7, 0)} />
      {Array.from({ length: 20 }, (_, i) => <mesh key={i} geometry={caixa(0.07, 0.07, 0.006, 0.1)} position={[-0.18 + (i % 5) * 0.09, 0.1 - Math.floor(i / 5) * 0.09, 0.006]} material={lisa("#CDBB98", "calQ", 0.8, 0)} />)}</group>
    {/* estante com frascos de vidro vazios */}
    <group position={[-3.7, 0, -2.2]}>
      {[0.55, 1.05, 1.55].map((y) => <mesh key={y} geometry={caixa(1.3, 0.04, 0.4, 0.1)} position={[0, y, 0]} material={lisa(CE.madeira, "estante", 0.6, 0.2)} castShadow />)}
      {[-1, 1].map((s) => <mesh key={s} geometry={caixa(0.05, 1.7, 0.4, 0.1)} position={[s * 0.66, 0.85, 0]} material={lisa(CE.madeira, "estante", 0.6, 0.2)} />)}
      {Array.from({ length: 12 }, (_, i) => { const y = [0.57, 1.07, 1.57][i % 3], x = -0.5 + Math.floor(i / 3) * 0.33 + 0.05 * hash(i, 71), h = 0.18 + 0.12 * hash(i, 72), sw = i === 4 ? 0.12 * balanca * Math.sin(2 * PI * t / 0.4) : 0;
        return <group key={i} position={[x, y, 0.02]} rotation={[0, 0, sw]}><mesh geometry={cil(0.06, 0.06, h, 20)} position={[0, h / 2 + 0.01, 0]} material={vidroT("#E8F0E8", 0.35, "frasco", 0.08)} /><mesh geometry={cil(0.025, 0.035, 0.06, 12)} position={[0, h + 0.04, 0]} material={vidroT("#E8F0E8", 0.35, "frasco", 0.08)} /></group>; })}
    </group>
    {Array.from({ length: ENF.n }, (_, i) => <React.Fragment key={i}><Cama x={ENF.x0 + i * ENF.dx} z={ENF.z} k={hash(i, 73)} /><Luminaria p={[ENF.x0 + i * ENF.dx, ENF.yLamp, ENF.z + 0.1]} luz={luzes[i] ?? 0} k={`${i}`} /></React.Fragment>)}
  </group>);
};

// =====================================================================================================================
// BANHEIRO DE MAQUETE (S01 fundo, S04, S12, S13): parede de azulejo creme em z = −1, espelho redondo, pia de coluna, luz
// quente de teto. O Palito (recorte 2D) fica em (PAL.x, chão, PAL.z), à esquerda do espelho.
// =====================================================================================================================
export const BAN = { parede: -1.0, espelho: [0.48, 1.2, -0.985] as Vec3, rEsp: 0.3, pia: [0.48, 0, -0.78] as Vec3 } as const;
const texAzulejo = () => pinta("eAzulejo", 512, 512, (g) => { g.fillStyle = CE.rejunte; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const r = g.createLinearGradient(i * 64, j * 64, i * 64 + 64, j * 64 + 64); r.addColorStop(0, "#F1E6D2"); r.addColorStop(1, "#E2D2B8"); g.fillStyle = r; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); } }, { rep: true });
const texEspelho = () => pinta("eEspelho", 256, 256, (g) => { const r = g.createLinearGradient(0, 0, 256, 256); r.addColorStop(0, "#D6E4EC"); r.addColorStop(0.45, "#9DB5C4"); r.addColorStop(0.55, "#B9CCD8"); r.addColorStop(1, "#7D97A8"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
export const Banheiro: React.FC<{ luz?: number }> = ({ luz = 1 }) => {
  const az = mat("eAzM", () => { const t = texAzulejo(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 4); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }); });
  const pi = mat("ePisoB", () => { const t = texAzulejo(); const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(8, 8); c.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: c, color: "#C9B79A", roughness: 0.45 }); });
  return (<group>
    <mesh geometry={G("eParB", () => new THREE.PlaneGeometry(6, 3.2))} position={[0, 1.6, BAN.parede]} material={az} receiveShadow />
    <mesh geometry={G("eParBL", () => new THREE.PlaneGeometry(6, 3.2))} rotation={[0, PI / 2, 0]} position={[-1.6, 1.6, 2]} material={az} receiveShadow />
    <mesh geometry={G("ePisoBan", () => new THREE.PlaneGeometry(6, 7))} rotation={[-PI / 2, 0, 0]} position={[0, 0, 2.4]} material={pi} receiveShadow />
    {/* espelho redondo com moldura */}
    <group position={BAN.espelho}>
      <mesh geometry={G("eDiscoE", () => new THREE.CircleGeometry(1, 72))} scale={BAN.rEsp} material={mat("eEspM", () => new THREE.MeshPhysicalMaterial({ map: texEspelho(), roughness: 0.08, metalness: 0.3, clearcoat: 1, emissive: new THREE.Color("#9FB8C8"), emissiveIntensity: 0.12 }))} />
      <mesh geometry={G("eMolduraE", () => new THREE.TorusGeometry(1, 0.06, 16, 96))} scale={[BAN.rEsp, BAN.rEsp, BAN.rEsp]} material={lisa("#C79A5B", "moldura", 0.28, 0.9)} castShadow />
    </group>
    {/* pia de coluna */}
    <group position={BAN.pia}>
      <mesh geometry={cil(0.07, 0.1, 0.72, 28)} position={[0, 0.36, -0.05]} material={lisa("#F4F1EA", "louca", 0.2, 1)} castShadow />
      <mesh geometry={G("ePiaB", () => new THREE.SphereGeometry(1, 40, 20, 0, 2 * PI, PI / 2, PI / 2))} position={[0, 0.84, 0]} scale={[0.28, 0.14, 0.2]} material={lisa("#F4F1EA", "louca", 0.2, 1)} castShadow />
      <mesh geometry={G("eBordaP", () => new THREE.TorusGeometry(1, 0.06, 12, 64))} rotation={[PI / 2, 0, 0]} position={[0, 0.84, 0]} scale={[0.28, 0.2, 0.28]} material={lisa("#F4F1EA", "louca", 0.2, 1)} />
      <mesh geometry={cil(0.015, 0.015, 0.14, 12)} position={[0, 0.92, -0.17]} material={lisa("#C8CDD4", "metal", 0.15, 1)} />
      <mesh geometry={cil(0.012, 0.012, 0.1, 12)} rotation={[PI / 2, 0, 0]} position={[0, 0.99, -0.12]} material={lisa("#C8CDD4", "metal", 0.15, 1)} />
    </group>
    {/* toalha e prateleira (fora do espelho) */}
    <mesh geometry={caixa(0.36, 0.5, 0.04, 0.2)} position={[-0.95, 1.05, -0.97]} material={lisa("#7FB5A8", "toalha", 0.8, 0)} castShadow />
    <mesh geometry={caixa(0.5, 0.03, 0.14, 0.2)} position={[-0.6, 1.55, -0.93]} material={lisa("#F4F1EA", "prat", 0.3, 0.6)} castShadow />
    <mesh geometry={cil(0.035, 0.035, 0.14, 16)} position={[-0.72, 1.64, -0.93]} material={lisa("#E8A09A", "pote", 0.3, 0.8)} />
    <mesh geometry={cil(0.03, 0.03, 0.18, 16)} position={[-0.55, 1.66, -0.93]} material={lisa("#9EC4E8", "pote2", 0.3, 0.8)} />
    <pointLight position={[0.1, 2.6, 0.6]} intensity={3.2 * luz} distance={7} decay={1.2} color="#FFD9A0" />
  </group>);
};
