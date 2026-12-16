// Kit "mãos" (Short "pele pendurada"): a PONTA DE DEDO DE VIDRO cor de pêssego com a unha marfim (casca do kit unha) e a
// PELINHA (tira fina de pele translúcida presa pela raiz na dobra lateral), o contorno coral na raiz, a vermelhidão de
// borda macia (cor de vértice, sem máscara), a dobra que incha, o pontinho de pus, a gota de creme que se espalha e o
// brilho menta; a PINÇA DE DEDOS 3D (polegar + indicador de vidro); o CORTE DO CANTO DA UNHA (camadas de vidro pêssego,
// raiz coral, fenda coral em zigue-zague que cresce e UMA gotinha coral lisa); o MURO DE PELE em volta da unha (tubo em U
// com o selo menta na fresta, trecho rasgado com borda coral) e o CORTADOR de vidro prateado com brilho menta; a PINÇA
// 2D do Palito (punho + polegar + indicador) para os closes. Tudo função fechada do quadro (sem estado, sem acaso).
// Dedo: eixo +Y (a ponta em y = 0), dorso (unha) = +Z, metros (raio 9 mm, como o kit unha).
import React from "react";
import * as THREE from "three";
import { G, c01, hash, mat, mix, mixCor } from "../banho/base";
import { Halo3D, acende, caixa, matE } from "../sono/base";
import { CBo } from "../pele/bolha";
import { DEDO_R, Y_BASE, geoUnha, naPele, naUnha } from "../unha/dedo";
import type { Vec3 } from "../Planeta3D";

export const PI = Math.PI;
// ---------- cores reservadas (nunca trocam de dono) ----------
export const CM = {
  ...CBo,
  /** a pele e o dedo */ pessego: "#F3C9A8", pessegoF: "#D9A07C", pessegoL: "#FBE0C9", pessegoE: "#C98B6A",
  /** a unha */ unha: "#F5D9C9", unhaL: "#FCEDE4",
  /** bactérias e germes */ bact: "#B07A3A",
  /** puxar, rasgo, perigo, infecção, dor */ coral: "#E0533F", coralL: "#F4A08F",
  /** só o pus */ pus: "#D8D26A",
  /** barreira, limpeza e dica */ menta: "#A8F0C6", mentaF: "#3FAF7E", creme: "#F2FFF8",
  prata: "#D6DEE8", prataF: "#8E9AAB",
} as const;
const r = DEDO_R;

// ---------- materiais ----------
/** vidro pêssego do dedo (cor de vértice: a vermelhidão). `barato` = sem transmissão (camada transparente da frente) */
export const vidroDedo = (k: string, barato: boolean) => mat(`mDedo${k}${barato}`, () => new THREE.MeshPhysicalMaterial(barato
  ? { color: "#FFFFFF", vertexColors: true, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.7, sheenColor: new THREE.Color(CM.pessegoL), sheenRoughness: 0.35, emissive: new THREE.Color(CM.pessegoF), emissiveIntensity: 0.14 }
  : { color: "#FFFFFF", vertexColors: true, transmission: 0.42, thickness: 0.012, ior: 1.42, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, attenuationColor: new THREE.Color(CM.pessegoF), attenuationDistance: 0.03, sheen: 0.6, sheenColor: new THREE.Color(CM.pessegoL), sheenRoughness: 0.4, emissive: new THREE.Color(CM.pessegoF), emissiveIntensity: 0.1 })) as THREE.MeshPhysicalMaterial;
/** vidro pêssego liso (sem cor de vértice): dobra, pinça, camadas, muro */
export const vidroP = (k: string, cor: string = CM.pessego, op = 1, emis = 0.12) => mat(`mVp${k}${cor}${op}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: op < 1, opacity: op, depthWrite: op >= 1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color(CM.pessegoL), sheenRoughness: 0.35, emissive: new THREE.Color(cor), emissiveIntensity: emis, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
export const unhaM = (k = "") => mat(`mUnha${k}`, () => new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.35, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color("#FFF1E6"), emissiveIntensity: 0.08, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
export const unhaLisa = () => mat("mUnhaLisa", () => new THREE.MeshPhysicalMaterial({ color: CM.unha, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CM.unhaL), emissiveIntensity: 0.1 })) as THREE.MeshPhysicalMaterial;
/** luz (emissivo, ajustável por quadro) */
export const luzM = (k: string, cor: string, i: number, op = 1) => acende(matE(`mL${k}`, cor, { transparent: true, depthWrite: false, roughness: 0.3, clearcoat: 1 }), i, cor, cor, op);
/** a pelinha: pele fina translúcida (um pouco mais clara que o dedo) */
export const pelM = (k: string, barato: boolean) => mat(`mPel${k}${barato}`, () => new THREE.MeshPhysicalMaterial({ color: CM.pessegoL, transparent: true, opacity: barato ? 0.97 : 0.92, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.1, sheen: 0.8, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CM.pessegoL), emissiveIntensity: 0.55, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
export const prataM = (menta = 0) => { const m = mat("mPrata", () => new THREE.MeshPhysicalMaterial({ color: CM.prata, metalness: 0.55, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.92, emissive: new THREE.Color(CM.menta), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial; m.emissiveIntensity = 0.04 + 0.28 * menta; return m; };

// ---------- geometria temporária (refeita quando a chave muda; a anterior é liberada) ----------
const _tmp = new Map<string, THREE.BufferGeometry>();
export const geoTemp = (slot: string, chave: string, f: () => THREE.BufferGeometry) => {
  const k = `${slot}|${chave}`, velho = [..._tmp.keys()].find((q) => q.startsWith(`${slot}|`));
  if (velho === k) return _tmp.get(k)!;
  if (velho) { _tmp.get(velho)!.dispose(); _tmp.delete(velho); }
  const g = f(); _tmp.set(k, g); return g;
};
/** fita (pontos centrais + vetor de largura por ponto + larguras) */
export const geoFita = (c: Vec3[], lado: Vec3[], larg: number[]) => {
  const P: number[] = [], I: number[] = [], UV: number[] = [];
  c.forEach((q, i) => { const w = larg[i] / 2, l = lado[i]; P.push(q[0] - l[0] * w, q[1] - l[1] * w, q[2] - l[2] * w, q[0] + l[0] * w, q[1] + l[1] * w, q[2] + l[2] * w); UV.push(0, i / (c.length - 1), 1, i / (c.length - 1)); });
  for (let i = 0; i < c.length - 1; i++) { const a = 2 * i; I.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const curva = (pts: Vec3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
/** tubo que cresce (drawRange por anel) */
export const TuboCresce: React.FC<{ k: string; pts: () => Vec3[]; raio: number; m: THREE.Material; cresce: number; seg?: number; ordem?: number }> = ({ k, pts, raio, m, cresce, seg = 64, ordem = 0 }) => {
  const g = G(`mTubo${k}`, () => new THREE.TubeGeometry(curva(pts()), seg, raio, 8, false));
  const n = g.index!.count, c = Math.floor((c01(cresce) * n) / 48) * 48;
  if (c <= 0) return null;
  return <mesh geometry={g} material={m} renderOrder={ordem} ref={(me) => { if (me) me.geometry.setDrawRange(0, c); }} />;
};

// =====================================================================================================================
// A PELINHA (no dedo): raiz na dobra lateral direita (θ = TH_P), a tira sobe para a ponta; `lev` levanta a ponta solta
// para fora, `estica` alonga (o puxão), `treme` vibra (período de 10 quadros), `queda` (cortada: cai e gira)
// =====================================================================================================================
export const TH_P = 1.08, Y_P = Y_BASE + 0.42 * r, L_P = 1.05 * r;
export type PelEstado = { lev: number; estica?: number; treme?: number; t?: number; arranca?: number };
/** ponto central da pelinha em u (0 = raiz, 1 = ponta solta), coordenadas locais do dedo */
export const pelPonto = (e: PelEstado, u: number): Vec3 => {
  const L = L_P * (1 + 0.38 * (e.estica ?? 0)), tr = (e.treme ?? 0) * 0.05 * r * Math.sin((2 * PI * (e.t ?? 0) * 60) / 10) * u;
  const lev = c01(e.lev), y = Y_P + u * L * (1 - 0.35 * lev), th = TH_P + 0.1 * u * (1 - lev) + 0.12 * lev * u;
  const dr = 0.03 * r + lev * L * 0.95 * Math.pow(u, 1.5) + tr + (e.arranca ?? 0) * 2.2 * r * u;
  return naPele(th, y + (e.arranca ?? 0) * 0.9 * r * u, dr);
};
const pelGeo = (e: PelEstado) => {
  const n = 14, c: Vec3[] = [], lado: Vec3[] = [], larg: number[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = pelPonto(e, u), th = Math.atan2(p[0], p[2]); c.push(p); lado.push([Math.cos(th), 0, -Math.sin(th)]); larg.push(r * mix(0.46, 0.16, Math.pow(u, 1.3))); }
  return geoFita(c, lado, larg);
};
export const Pelinha: React.FC<{ e: PelEstado; k: string; barato?: boolean; contorno?: number; queda?: number }> = ({ e, k, barato = false, contorno = 0, queda = 0 }) => {
  const q = (x: number, s = 0.02) => Math.round((x ?? 0) / s) * s;
  const g = geoTemp(`pel${k}`, `${q(e.lev)}_${q(e.estica ?? 0)}_${q((e.treme ?? 0) * Math.sin((2 * PI * (e.t ?? 0) * 60) / 10), 0.05)}_${q(e.arranca ?? 0)}`, () => pelGeo(e));
  const raiz = pelPonto(e, 0), th = Math.atan2(raiz[0], raiz[2]), n: Vec3 = [Math.sin(th), 0, Math.cos(th)];
  const qd = c01(queda);
  return (<group>
    {qd < 1 ? <group position={[0.6 * r * qd, -26 * r * qd * qd, 3 * r * qd]} rotation={[0, 0, -2.4 * qd]}>
      <mesh geometry={g} material={pelM(k, barato)} renderOrder={2} />
    </group> : null}
    {contorno > 0.003 ? <group position={[raiz[0] + n[0] * 0.02 * r, raiz[1], raiz[2] + n[2] * 0.02 * r]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n))}>
      <mesh geometry={G("mContorno", () => new THREE.TorusGeometry(1, 0.11, 10, 48))} scale={[0.27 * r, 0.2 * r, 0.27 * r]} material={luzM(`cont${k}`, CM.coral, 1.1 + 0.6 * contorno, 0.4 + 0.6 * c01(contorno))} renderOrder={6} />
      <Halo3D p={[0, 0, 0.02 * r]} r={0.55 * r} cor={CM.coral} a={0.35 * c01(contorno)} k={`contH${k}`} />
    </group> : null}
  </group>);
};

// =====================================================================================================================
// O DEDO DE VIDRO
// =====================================================================================================================
export type DedoEstado = {
  /** a pelinha (null = sem) */ pel?: PelEstado | null; contorno?: number; queda?: number;
  /** vermelhidão em volta da unha 0–1 e quanto ela se espalha 0–1 */ anel?: number; espalha?: number;
  /** a dobra de pele incha 0–1 (escala 1,00 → 1,25) */ incha?: number;
  /** pontinho de pus 0–1 */ pus?: number;
  /** creme espalhado 0–1 e brilho menta (hidratado) 0–1 */ creme?: number; menta?: number;
  /** escala da pelinha em volta da raiz (closes: 1,6) */ escPel?: number;
};
/** distância (m) da superfície da pele até a borda da unha (0 dentro da unha) */
const distUnha = (th: number, y: number) => { const TH = 0.95, dth = Math.max(0, Math.abs(th) - TH) * r, dyb = Math.max(0, Y_BASE - y); return Math.hypot(dth, dyb); };
export const DedoVidro: React.FC<{ p?: Vec3; rot?: Vec3; s?: number; comp?: number; e?: DedoEstado; k: string; barato?: boolean; sombra?: boolean }> = ({ p = [0, 0, 0], rot = [0, 0, 0], s = 1, comp = 7, e = {}, k, barato = false, sombra = true }) => {
  const anel = c01(e.anel ?? 0), esp = c01(e.espalha ?? 0), incha = c01(e.incha ?? 0), menta = c01(e.menta ?? 0);
  // perfil de revolução (a ponta em y = 0): muitos anéis ao longo do comprimento, para a vermelhidão de borda macia
  const geo = React.useMemo(() => {
    const pts: THREE.Vector2[] = [], yb = -(comp + 1) * r;
    for (let i = 0; i <= 60; i++) { const y = mix(yb, -r, i / 60); pts.push(new THREE.Vector2(r, y)); }
    for (let i = 1; i <= 24; i++) { const a = (i / 24) * (PI / 2); pts.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), -r + r * Math.sin(a))); }
    const g = new THREE.LatheGeometry(pts, 72); g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g;
  }, [comp]);
  React.useLayoutEffect(() => {
    const P = geo.attributes.position, C = geo.attributes.color as THREE.BufferAttribute, a = new THREE.Color(CM.pessego), b = new THREE.Color(CM.coral), mm = new THREE.Color(CM.pessegoL), c = new THREE.Color();
    const larg = r * (0.45 + 1.1 * esp);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), th = Math.atan2(x, z), d = distUnha(th, y), dentro = Math.abs(th) < 0.95 && y > Y_BASE;
      const w = dentro ? 0 : Math.exp(-((d / larg) ** 2)) * c01(1 - (Math.abs(th) - 2.5) / 0.6) * (0.85 + 0.15 * Math.sin(th * 4.1 + y * 600));
      c.copy(a).lerp(mm, 0.35 * menta * Math.exp(-((d / (1.2 * r)) ** 2))).lerp(b, 0.95 * anel * w); C.setXYZ(i, c.r, c.g, c.b);
    }
    C.needsUpdate = true;
  }, [geo, anel, esp, menta]);
  // dobra da cutícula (U em volta da base e das laterais da unha): incha e fica coral; tubo refeito a cada 0,05 de inchaço
  const qi = Math.round(incha * 20) / 20;
  const dobra = G(`mDobra${qi}`, () => { const pts: Vec3[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20; let th, y; if (u < 0.24) { th = -1.03; y = mix(-1.0 * r, Y_BASE + 0.05 * r, u / 0.24); } else if (u > 0.76) { th = 1.03; y = mix(Y_BASE + 0.05 * r, -1.0 * r, (u - 0.76) / 0.24); } else { th = mix(-1.03, 1.03, (u - 0.24) / 0.52); y = Y_BASE - 0.06 * r - 0.08 * r * Math.cos(th * 1.6); } pts.push(naPele(th, y, 0.04 * r + 0.14 * r * qi)); } return new THREE.TubeGeometry(curva(pts), 72, 0.3 * r * (1 + 0.25 * qi), 14, false); });
  const mD = mat(`mDobraM${k}`, () => new THREE.MeshPhysicalMaterial({ roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color(CM.pessegoL), emissive: new THREE.Color(CM.pessegoF), emissiveIntensity: 0.12 })) as THREE.MeshPhysicalMaterial;
  mD.color.set(mixCor(mixCor(CM.pessego, CM.pessegoL, 0.35 * menta), CM.coral, 0.75 * anel)); mD.emissive.set(anel > 0.02 ? CM.coral : menta > 0.02 ? CM.menta : CM.pessegoF); mD.emissiveIntensity = 0.12 + 0.25 * anel + 0.3 * menta;
  const pPus = naPele(0.74, Y_BASE - 0.18 * r, 0.3 * r + 0.14 * r * qi), rPus = 0.15 * r * c01(e.pus ?? 0);
  const cre = c01(e.creme ?? 0), pCre = naPele(0.0, Y_BASE - 0.32 * r, 0.32 * r);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geo} material={vidroDedo(k, barato)} castShadow={sombra} receiveShadow />
      <mesh geometry={dobra} material={mD} castShadow={sombra} receiveShadow />
      <mesh geometry={geoUnha({ livre: 0.26 })} material={unhaLisa()} castShadow={sombra} receiveShadow />
      {e.pel ? (() => { const z = e.escPel ?? 1, rz = pelPonto(e.pel, 0); return <group position={[rz[0] * (1 - z), rz[1] * (1 - z), rz[2] * (1 - z)]} scale={z}><Pelinha e={e.pel} k={k} barato={barato} contorno={e.contorno ?? 0} queda={e.queda ?? 0} /></group>; })() : null}
      {rPus > 0.0001 ? <mesh geometry={G("mPusG", () => new THREE.SphereGeometry(1, 28, 18))} position={pPus} scale={[rPus * 1.15, rPus, rPus]} material={mat("mPusM", () => new THREE.MeshPhysicalMaterial({ color: CM.pus, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color("#A9A23C"), emissiveIntensity: 0.25 }))} /> : null}
      {cre > 0.003 ? <mesh geometry={G("mCreG", () => new THREE.SphereGeometry(1, 32, 20))} position={pCre} rotation={[0.35, 0, 0]} scale={[r * mix(0.25, 1.25, cre), r * mix(0.25, 0.07, cre), r * mix(0.25, 0.55, cre)]} material={mat("mCreM", () => new THREE.MeshPhysicalMaterial({ color: CM.creme, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.88, emissive: new THREE.Color(CM.menta), emissiveIntensity: 0.25 }))} renderOrder={3} /> : null}
      {menta > 0.003 ? <Halo3D p={naPele(0, Y_BASE - 0.2 * r, 0.6 * r)} r={2.2 * r} cor={CM.menta} a={0.45 * menta} k={`menta${k}`} /> : null}
    </group>
  );
};
/** ponto local do dedo → mundo (p, rot Euler XYZ, s) */
export const dedoMundo = (pl: Vec3, p: Vec3, rot: Vec3, s: number): Vec3 => { const v = new THREE.Vector3(...pl).multiplyScalar(s).applyEuler(new THREE.Euler(...rot)); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; };
export { DEDO_R, Y_BASE, naPele, naUnha };

// =====================================================================================================================
// PINÇA DE DEDOS 3D: polegar e indicador de vidro (cápsulas com unha marfim) cujas pontas se encontram em `p`, vindo da
// direção `dir` (da ponta para a mão); `abre` 0 = beliscando, 1 = aberta; `rolo` gira o par em volta de `dir`
// =====================================================================================================================
export const PincaDedos: React.FC<{ p: Vec3; dir: Vec3; L: number; rr: number; abre?: number; rolo?: number; s?: number; k: string; barato?: boolean }> = ({ p, dir, L, rr, abre = 0, rolo = 0, s = 1, k, barato = false }) => {
  if (s <= 0.002) return null;
  const d = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), qr = new THREE.Quaternion().setFromAxisAngle(d, rolo);
  q.premultiply(qr);
  const m = vidroP(`pinca${k}${barato}`, mixCor(CM.pessego, CM.pessegoF, 0.18), 1, 0.12), g = G("mPincaDedo", () => { const c = new THREE.CapsuleGeometry(1, 3.2, 10, 24); c.translate(0, 2.6, 0); return c; });
  const ab = 0.2 + 1.6 * c01(abre);
  return (<group position={p} quaternion={q} scale={s}>
    {[-1, 1].map((l) => <group key={l} rotation={[0, 0, l * (0.16 + 0.12 * abre)]} position={[l * rr * ab, 0, 0]}>
      <mesh geometry={g} material={m} scale={[rr, rr * (L / (5.2 * rr)) * (l < 0 ? 0.85 : 1), rr]} castShadow />
      <mesh geometry={G("mPincaUnha", () => new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2))} material={unhaLisa()} position={[-l * rr * 0.2, rr * 1.35, rr * 0.55]} rotation={[0.9, 0, 0]} scale={[rr * 0.62, rr * 0.3, rr * 0.75]} />
    </group>)}
    <mesh geometry={G("mPincaMao", () => new THREE.SphereGeometry(1, 24, 16))} material={m} position={[0, L * 0.98, 0]} scale={[rr * 2.4, rr * 1.6, rr * 1.7]} />
  </group>);
};

// =====================================================================================================================
// CORTE DO CANTO DA UNHA (S02–S04), em mm: bloco x ∈ [−1,8; 1,8], z ∈ [−1,2; 0] (a face cortada é z = 0, de frente para a
// câmera), três camadas de vidro pêssego, a placa da unha à esquerda; a PELINHA nasce em RAIZ e se levanta; a LINHA de
// luz coral liga a raiz às camadas; a FENDA coral desce em zigue-zague pela face cortada; UMA gotinha coral lisa
// =====================================================================================================================
export const CC = { x0: -1.8, x1: 1.8, z0: -1.2, y1: -0.16, y2: -0.62, y3: -1.25, xu: -0.3, hu: 0.15 } as const;
export const RAIZ: Vec3 = [0.02, 0, -0.16];
/** a pelinha do corte: fita da raiz para +x; `lev` levanta a ponta, `puxa` sobe tudo (o puxão: ponta presa na pinça) */
export const pelCorte = (u: number, lev: number, puxa: number): Vec3 => {
  const L = 0.75 * (1 + 0.3 * puxa), x = RAIZ[0] + u * L * (1 - 0.4 * lev - 0.25 * puxa), y = 0.025 + lev * 0.42 * Math.pow(u, 1.4) + puxa * 0.6 * Math.pow(u, 1.1);
  return [x, y, RAIZ[2] + 0.02 * u];
};
const geoPelCorte = (lev: number, puxa: number) => { const n = 14, c: Vec3[] = [], lado: Vec3[] = [], w: number[] = []; for (let i = 0; i <= n; i++) { const u = i / n, a = pelCorte(Math.max(0, u - 0.02), lev, puxa), b = pelCorte(Math.min(1, u + 0.02), lev, puxa), tx = b[0] - a[0], ty = b[1] - a[1], q = Math.hypot(tx, ty) || 1, l: Vec3 = [-0.8 * ty / q, 0.8 * tx / q, 0.6]; c.push(pelCorte(u, lev, puxa)); lado.push(l); w.push(mix(0.36, 0.14, u)); } return geoFita(c, lado, w); };
/** a fenda: zigue-zague na face cortada (z ≈ 0,004) da raiz até o fundo */
export const FENDA: Vec3[] = [[0.02, 0.0, 0.004], [0.13, -0.12, 0.004], [-0.06, -0.26, 0.004], [0.12, -0.4, 0.004], [-0.04, -0.55, 0.004], [0.1, -0.7, 0.004], [-0.02, -0.84, 0.004], [0.06, -0.95, 0.004]];
export const FUNDO_FENDA: Vec3 = FENDA[FENDA.length - 1];
export type CorteCantoEstado = { lev: number; puxa?: number; liga?: number; pulso?: number; fenda?: number; abre?: number; gota?: number; escorre?: number; pele?: number; t: number };
export const CorteCanto: React.FC<{ e: CorteCantoEstado; k: string }> = ({ e, k }) => {
  const q = (x: number) => Math.round(x * 50) / 50;
  const gP = geoTemp(`pc${k}`, `${q(e.lev)}_${q(e.puxa ?? 0)}`, () => geoPelCorte(e.lev, e.puxa ?? 0));
  const W = CC.x1 - CC.x0, D = -CC.z0, cx = (CC.x0 + CC.x1) / 2, cz = CC.z0 / 2, pel = c01(e.pele ?? 0);
  const camada = (y0: number, y1: number, cor: string, op: number, kk: string) => <mesh geometry={caixa(1, 1, 1, 0.02, 2)} position={[cx, (y0 + y1) / 2, cz]} scale={[W, y0 - y1, D]} material={vidroP(`cc${kk}`, cor, op, 0.16)} receiveShadow />;
  const fl = 0.25 + 0.75 * c01(e.liga ?? 0), pul = c01(e.pulso ?? 0);
  const fen = c01(e.fenda ?? 0), ab = c01(e.abre ?? 0), go = c01(e.gota ?? 0), esc = c01(e.escorre ?? 0);
  const gp: Vec3 = [FUNDO_FENDA[0] + 0.02 * esc, FUNDO_FENDA[1] - 0.05 - 0.22 * esc, 0.06];
  return (<group>
    {camada(0, CC.y1, CM.pessegoL, 0.8, "1")}
    {camada(CC.y1, CC.y2, CM.pessego, 0.86, "2")}
    {camada(CC.y2, CC.y3, mixCor(CM.pessego, CM.pessegoE, 0.55), 0.92, "3")}
    {/* linhas finas entre as camadas (face cortada) */}
    {[CC.y1, CC.y2].map((y, i) => <mesh key={i} geometry={caixa(1, 1, 1, 0.3, 2)} position={[cx, y, 0.004]} scale={[W, 0.012, 0.01]} material={luzM(`lin${i}`, CM.pessegoL, 0.4, 0.6)} />)}
    {/* a placa da unha (marfim) sobre a pele, à esquerda */}
    <mesh geometry={caixa(1, 1, 1, 0.18, 3)} position={[(CC.x0 + CC.xu) / 2 - 0.05, CC.hu / 2, cz]} scale={[CC.xu - CC.x0 + 0.1, CC.hu, D]} material={unhaLisa()} castShadow receiveShadow />
    {/* a dobra de pele ao lado da unha (levanta com o puxão) */}
    <group position={[0.75, 0, 0]} rotation={[0, 0, 0.18 * pel]}>
      <mesh geometry={caixa(1, 1, 1, 0.4, 3)} position={[-0.6, 0.03 + 0.04 * pel, cz]} scale={[1.0, 0.12, D]} material={vidroP("ccDobra", CM.pessegoL, 0.9, 0.18)} castShadow />
    </group>
    {/* a pelinha */}
    <mesh geometry={gP} material={pelM(`cc${k}`, true)} castShadow renderOrder={2} />
    {/* a raiz: linha de luz coral da base da pelinha até as camadas de baixo */}
    <TuboCresce k="raiz" pts={() => [RAIZ, [0.04, -0.1, -0.12], [0.1, -0.22, -0.07], [0.06, -0.34, -0.03], [0.0, -0.44, -0.005]]} raio={0.022} m={luzM(`raiz${k}`, CM.coral, 1.2 + 1.4 * pul, 0.95)} cresce={e.liga ?? 0} ordem={5} />
    {(e.liga ?? 0) > 0.01 ? <Halo3D p={[0.06, -0.22, -0.03]} r={0.28 * fl + 0.12 * pul} cor={CM.coral} a={0.32 * c01(e.liga ?? 0) + 0.3 * pul} k={`raizH${k}`} /> : null}
    {/* a fenda coral em zigue-zague, descendo pelas camadas */}
    <TuboCresce k="fenda" pts={() => FENDA} raio={0.022} m={luzM(`fenda${k}`, CM.coral, 1.3, 1)} cresce={fen} seg={96} ordem={5} />
    {fen > 0.01 ? <TuboCresce k="fendaL" pts={() => FENDA.map((p) => [p[0], p[1], p[2] + 0.002] as Vec3)} raio={0.024 + 0.03 * ab} m={luzM(`fendaL${k}`, CM.coralL, 0.8, 0.35)} cresce={fen} seg={96} ordem={4} /> : null}
    {/* a gotinha coral lisa (forma de lágrima) no fim da fenda */}
    {go > 0.003 ? <group position={gp} scale={0.085 * go * (1 + 0.15 * esc)}>
      <mesh geometry={G("mGota", () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * PI, rr = Math.sin(a) * (1 - 0.55 * Math.pow(Math.max(0, Math.cos(a)), 1.6)); pts.push(new THREE.Vector2(Math.max(0.0001, rr), -Math.cos(a) * 1.35)); } return new THREE.LatheGeometry(pts, 40); })} rotation={[PI, 0, 0]} material={mat("mGotaM", () => new THREE.MeshPhysicalMaterial({ color: CM.coral, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, emissive: new THREE.Color(CM.coral), emissiveIntensity: 0.35, sheen: 0.5, sheenColor: new THREE.Color("#FFD0C6") }))} castShadow />
    </group> : null}
    {go > 0.003 && esc > 0.01 ? <TuboCresce k="rastro" pts={() => [[FUNDO_FENDA[0], FUNDO_FENDA[1] - 0.04, 0.03], [FUNDO_FENDA[0] + 0.01, FUNDO_FENDA[1] - 0.15, 0.035], [FUNDO_FENDA[0] + 0.02, FUNDO_FENDA[1] - 0.27, 0.035]]} raio={0.018} m={luzM(`rastro${k}`, CM.coral, 0.7, 0.55)} cresce={esc} ordem={4} /> : null}
  </group>);
};

// =====================================================================================================================
// O MURO DE PELE em volta da unha (S05, S06), em cm: a ponta do dedo vista de cima; a unha marfim; o muro = tubo em U de
// vidro pêssego (base perto da câmera, +z); o SELO menta na fresta entre unha e muro; `rasgo` abre o trecho da lateral
// direita (borda coral) onde fica o portão
// =====================================================================================================================
export const MURO = { xL: 0.95, zT: -1.35, zB: 0.8, R: 0.2, rasgoZ: [-0.6, 0.05] as [number, number] } as const;
/** a curva do muro (u 0 → 1: da ponta esquerda, pela base, até a ponta direita), `dr` = recuo para dentro (selo) */
export const muroPt = (u: number, dr = 0): Vec3 => {
  const xL = MURO.xL - dr, zT = MURO.zT, zB = MURO.zB - dr, Lr = zB - zT, arc = PI * xL / 2 * 1.0, tot = 2 * Lr + arc * 2 * 0.5;
  const s = u * tot;
  if (s < Lr) return [-xL, 0.12, zT + s];
  if (s < Lr + arc) { const a = PI - ((s - Lr) / arc) * PI; return [xL * Math.cos(a), 0.12, zB + 0.45 * Math.sin(a) * xL * 0.55]; }
  return [xL, 0.12, zB - (s - Lr - arc)];
};
/** u da curva do muro na lateral direita para um z */
export const uDireita = (z: number) => { const Lr = MURO.zB - MURO.zT, arc = PI * MURO.xL / 2, tot = 2 * Lr + arc; return (Lr + arc + (MURO.zB - z)) / tot; };
const tuboMuro = (u0: number, u1: number, dr: number, raio: number, k: string) => G(`mMuro${k}${u0.toFixed(3)}_${u1.toFixed(3)}`, () => { const pts: Vec3[] = []; for (let i = 0; i <= 40; i++) pts.push(muroPt(mix(u0, u1, i / 40), dr)); return new THREE.TubeGeometry(curva(pts), 120, raio, 16, false); });
export const MuroUnha: React.FC<{ selo: number; rasgo?: number; seloRasgo?: number; borda?: number; t: number; k: string }> = ({ selo, rasgo = 0, seloRasgo = 1, borda = 0, t, k }) => {
  const ua = uDireita(MURO.rasgoZ[1]), ub = uDireita(MURO.rasgoZ[0]);
  const mM = vidroP("muro", CM.pessego, 0.93, 0.16), mS = luzM(`selo${k}`, CM.menta, 0.4 + 1.3 * selo, 0.25 + 0.75 * c01(selo));
  const mSr = luzM(`seloR${k}`, mixCor(CM.menta, "#3A4A66", 1 - seloRasgo), 0.2 + 1.3 * selo * seloRasgo, 0.25 + 0.75 * c01(selo * seloRasgo));
  const fim = (u: number, i: number) => { const p = muroPt(u); return <group key={i} position={p}><mesh geometry={G("mBorda", () => new THREE.SphereGeometry(1, 20, 14))} scale={MURO.R * 0.62} material={luzM(`borda${k}${i}`, CM.coral, 0.9 + 0.4 * borda, 0.95)} /><Halo3D p={[0, 0.05, 0]} r={0.45} cor={CM.coral} a={0.35 * borda} k={`bordaH${k}${i}`} /></group>; };
  return (<group>
    {/* o dorso do dedo (bloco liso) e a unha */}
    <mesh geometry={caixa(1, 1, 1, 0.12, 4)} position={[0, -0.32, -0.25]} scale={[3.2, 0.62, 3.6]} material={vidroP("dorso", CM.pessego, 1, 0.14)} receiveShadow />
    <mesh geometry={caixa(1, 1, 1, 0.45, 5)} position={[0, 0.05, MURO.zT / 2 + MURO.zB / 2 - 0.12]} scale={[1.62, 0.14, MURO.zB - MURO.zT + 0.1]} material={unhaLisa()} castShadow receiveShadow />
    {/* o muro */}
    {rasgo < 0.001 ? <mesh geometry={tuboMuro(0, 1, 0, MURO.R, "a")} material={mM} castShadow receiveShadow />
      : <><mesh geometry={tuboMuro(0, ua, 0, MURO.R, "b")} material={mM} castShadow receiveShadow /><mesh geometry={tuboMuro(ub, 1, 0, MURO.R, "c")} material={mM} castShadow receiveShadow />{fim(ua, 0)}{fim(ub, 1)}</>}
    {/* o selo menta na fresta (recuado para dentro) */}
    {rasgo < 0.001 ? <mesh geometry={tuboMuro(0, 1, 0.16, 0.045, "s")} material={mS} renderOrder={4} />
      : <><mesh geometry={tuboMuro(0, ua, 0.16, 0.045, "s1")} material={mS} renderOrder={4} /><mesh geometry={tuboMuro(ub, 1, 0.16, 0.045, "s2")} material={mS} renderOrder={4} /><mesh geometry={tuboMuro(ua, ub, 0.16, 0.045, "s3")} material={mSr} renderOrder={4} /></>}
    {selo > 0.01 ? [0.12, 0.5, 0.88].map((u, i) => <Halo3D key={i} p={muroPt(u, 0.16)} r={0.5} cor={CM.menta} a={0.22 * selo * (0.85 + 0.15 * Math.sin(t * 2 * PI / 1.25 + i))} k={`seloH${k}${i}`} />) : null}
  </group>);
};

// =====================================================================================================================
// CORTADOR DE UNHAS de vidro prateado com brilho menta (kit unha, material trocado): o fio fica em x = 0
// =====================================================================================================================
export { Cortador } from "../unha/props";

// =====================================================================================================================
// A PINÇA 2D DO PALITO (closes): punho marrom ≥ 46 px + polegar e indicador (traço marrom) cujas pontas apertam `ponta`;
// `ang` = direção da mão para a ponta (rad, tela), `abre` 0–1, `aperta` 0–1 (dedos mais juntos)
// =====================================================================================================================
export const PincaPalito: React.FC<{ ponta: [number, number]; ang: number; R: number; abre?: number; aperta?: number; cor?: string }> = ({ ponta, ang, R, abre = 0, aperta = 0, cor = "#2A1C12" }) => {
  const u = [Math.cos(ang), Math.sin(ang)], v = [-u[1], u[0]], L = 1.9 * R, gap = R * (0.1 + 0.55 * abre - 0.08 * aperta);
  const pu: [number, number] = [ponta[0] - u[0] * (L + 0.7 * R), ponta[1] - u[1] * (L + 0.7 * R)];
  const tip = (l: number): [number, number] => [ponta[0] + v[0] * l * gap, ponta[1] + v[1] * l * gap];
  const base = (l: number): [number, number] => [pu[0] + v[0] * l * R * 0.55 + u[0] * R * 0.55, pu[1] + v[1] * l * R * 0.55 + u[1] * R * 0.55];
  const sw = 0.5 * R;
  return (<g>
    {[-1, 1].map((l) => { const a = base(l), b = tip(l), m: [number, number] = [(a[0] + b[0]) / 2 + v[0] * l * R * 0.35, (a[1] + b[1]) / 2 + v[1] * l * R * 0.35]; return <path key={l} d={`M ${a[0]} ${a[1]} Q ${m[0]} ${m[1]} ${b[0]} ${b[1]}`} fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" />; })}
    <circle cx={pu[0]} cy={pu[1]} r={R} fill={cor} />
    {[-0.42, 0, 0.42].map((q) => <line key={q} x1={pu[0] + v[0] * q * R - u[0] * R * 0.38} y1={pu[1] + v[1] * q * R - u[1] * R * 0.38} x2={pu[0] + v[0] * q * R - u[0] * R * 0.8} y2={pu[1] + v[1] * q * R - u[1] * R * 0.8} stroke="#F3E6CF" strokeWidth={R * 0.13} strokeLinecap="round" opacity={0.8} />)}
  </g>);
};
/** onde fica o punho da pinça (para o braço do Palito chegar até ele) */
export const punhoPinca = (ponta: [number, number], ang: number, R: number): [number, number] => [ponta[0] - Math.cos(ang) * (2.6 * R), ponta[1] - Math.sin(ang) * (2.6 * R)];

// ---------- gotas de suor azul-céu (unidades de D, relativas ao centro da cabeça); `k` = a gota da direita escorre ----------
const SUOR = [{ x: -0.3, y: -0.28, r: 0.03 }, { x: 0.29, y: -0.31, r: 0.026 }];
export const Suor: React.FC<{ x: number; y: number; D: number; k: number; op: number }> = ({ x, y, D, k, op }) => op <= 0.003 ? null : (<g opacity={op}>
  {SUOR.map((s, i) => { const dy = i === 1 ? 0.18 * k : 0, sx = x + s.x * D, sy = y + (s.y + dy) * D, rr = s.r * D * (i === 1 ? 1 - 0.2 * k : 1);
    return <g key={i}>
      <path d={`M ${sx} ${sy - 1.7 * rr} Q ${sx + 1.05 * rr} ${sy - 0.2 * rr} ${sx + rr} ${sy + 0.2 * rr} A ${rr} ${rr} 0 1 1 ${sx - rr} ${sy + 0.2 * rr} Q ${sx - 1.05 * rr} ${sy - 0.2 * rr} ${sx} ${sy - 1.7 * rr} Z`} fill="#9ED6F7" stroke="#4E9FD0" strokeWidth={Math.max(2, 0.006 * D)} />
      <ellipse cx={sx - 0.35 * rr} cy={sy - 0.1 * rr} rx={0.25 * rr} ry={0.4 * rr} fill="#FFFFFF" opacity={0.8} />
    </g>; })}
</g>);
export { hash };
