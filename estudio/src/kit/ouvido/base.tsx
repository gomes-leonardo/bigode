// KIT OUVIDO (Short "água no ouvido"): a ORELHA de vidro pêssego (com lóbulo), o COTONETE (haste branca, pontas de
// algodão felpudo, contorno coral), a GOTA azul-piscina, o CANAL AUDITIVO em corte (tubo curvo de vidro pêssego até o
// TÍMPANO marfim) com a ÁGUA presa, a PELÍCULA da tensão superficial e as setas, a CERA âmbar lisa, o RASTRO coral, os
// ARRANHÕES coral finos, o BRILHO ÚMIDO, o VÉU coral de borda macia e o INCHAÇO; as ONDAS de dor e de som; a TOALHA
// branco-menta, o SECADOR de vidro azul-claro com floco de frio, o SOPRO e a PISCINA de vidro com escada.
// Tudo é função fechada dos parâmetros (nada acumulado; ruído com semente fixa). Unidades: a orelha tem altura 1; o canal
// tem comprimento ~3 (≈ 2,5 cm no mundo real; ESCALA_CANAL m por unidade).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../Planeta3D";
import { G, bola, c01, hash, mat, mix, pinta } from "../banho/base";
import { Halo3D, acende, matE } from "../sono/base";
import { CBo, quatDe, norm, add } from "../pele/bolha";
import { geoTemp } from "../maos/base";

export const PI = Math.PI;
export const ESCALA_CANAL = 0.008;
// ---------- cores reservadas (nunca trocam de dono) ----------
export const CO = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** a pele, a orelha e o canal */ pessego: "#F3C9A8", pessegoF: "#D9A07C", pessegoL: "#FBE0C9",
  /** o tímpano */ marfim: "#F5D9C9",
  /** a água */ piscina: "#3FB8E8", piscinaF: "#1C7FB0", piscinaL: "#BDEBFF",
  /** a tensão superficial, a umidade e o frio do secador */ claro: "#9FE3FF",
  /** só a cera */ ambar: "#E0A93B",
  /** bactérias */ bact: "#B07A3A",
  /** cotonete, empurrão, arranhão, perigo, otite e dor */ coral: "#E0533F", coralL: "#F4A08F",
  /** textos de apoio e palavra falada */ mant: "#FFD45C",
  /** jeito certo e dica */ menta: "#A8F0C6", mentaF: "#3FAF7E",
  toalha: "#E4FBF0", haste: "#F2F5FA", algodao: "#FAFBFD",
} as const;

// ---------- materiais ----------
/** vidro pêssego barato (transparente, sem transmissão): orelha e canal */
export const vidroO = (k: string, cor: string = CO.pessego, op = 0.9, emis = 0.16) => mat(`oVid${k}${cor}${op}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: op < 1, opacity: op, depthWrite: op >= 0.95, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.7, sheenColor: new THREE.Color(CO.pessegoL), sheenRoughness: 0.35, emissive: new THREE.Color(cor), emissiveIntensity: emis, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
/** luz (emissivo forte, ajustável por quadro) */
export const luzO = (k: string, cor: string, i: number, op = 1) => acende(matE(`oL${k}`, cor, { transparent: true, depthWrite: false, roughness: 0.3, clearcoat: 1 }), i, cor, cor, op);
/** a água azul-piscina: translúcida, lisa, com brilho interno */
export const aguaM = (k: string, brilho = 0.35, op = 0.86) => { const m = mat(`oAgua${k}`, () => new THREE.MeshPhysicalMaterial({ color: CO.piscina, transparent: true, opacity: op, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, emissive: new THREE.Color(CO.piscina), emissiveIntensity: brilho, side: THREE.FrontSide })) as THREE.MeshPhysicalMaterial; m.emissiveIntensity = brilho; m.opacity = op; return m; };
const ceraM = () => mat("oCera", () => new THREE.MeshPhysicalMaterial({ color: CO.ambar, transparent: true, opacity: 0.88, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, emissive: new THREE.Color(CO.ambar), emissiveIntensity: 0.3 })) as THREE.MeshPhysicalMaterial;
/** textura de borda macia (alfa): faixa ao longo de u, com feather largo (≥ 12 px na tela) */
const texMacia = () => pinta("oMacia", 256, 8, (g) => { const im = g.createImageData(256, 8); for (let x = 0; x < 256; x++) { const u = x / 255, a = Math.round(255 * Math.min(1, Math.max(0, (u - 0.0) / 0.35))); for (let y = 0; y < 8; y++) { const i = 4 * (y * 256 + x); im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255; im.data[i] = a; im.data[i + 1] = a; im.data[i + 2] = a; } } g.putImageData(im, 0, 0); });

// =====================================================================================================================
// TUBO ao longo de uma curva PLANA (no plano xy): referencial fixo (N no plano, B = z), raio variável r(u)
// =====================================================================================================================
export const tuboGeo = (c: THREE.Curve<THREE.Vector3>, u0: number, u1: number, nS: number, nR: number, rf: (u: number) => number, tampa = false) => {
  const P: number[] = [], UV: number[] = [], I: number[] = [];
  for (let i = 0; i <= nS; i++) {
    const u = mix(u0, u1, i / nS), p = c.getPointAt(c01(u)), T = c.getTangentAt(Math.min(0.9999, Math.max(0.0001, u))), N = new THREE.Vector3(-T.y, T.x, 0).normalize(), r = rf(u);
    for (let j = 0; j <= nR; j++) { const a = (2 * PI * j) / nR; P.push(p.x + r * (Math.cos(a) * N.x), p.y + r * (Math.cos(a) * N.y), p.z + r * Math.sin(a)); UV.push(i / nS, j / nR); }
  }
  for (let i = 0; i < nS; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = a + nR + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  if (tampa) {/* as tampas são esferas desenhadas à parte */}
  return g;
};
const curvaDe = (pts: Vec3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");

// =====================================================================================================================
// A ORELHA (altura 1, de frente para +z; lado 1 = orelha direita do personagem vista de frente: a hélice abaulada
// para +x e presa à cabeça em x ≈ −0,12). `lobulo` 0–1 puxa o lóbulo para baixo; ENTRADA = boca do canal.
// =====================================================================================================================
export const ENTRADA: Vec3 = [0.02, -0.03, 0.05];
const HELICE: Vec3[] = [[-0.13, 0.36, 0], [-0.02, 0.48, 0.01], [0.16, 0.47, 0.02], [0.3, 0.34, 0.03], [0.34, 0.12, 0.03], [0.3, -0.1, 0.03], [0.2, -0.24, 0.02], [0.1, -0.31, 0.01]];
const ANTI: Vec3[] = [[-0.02, 0.3, 0.04], [0.12, 0.27, 0.05], [0.2, 0.14, 0.05], [0.19, -0.02, 0.05], [0.12, -0.13, 0.04]];
const formaOrelha = () => { const s = new THREE.Shape(); s.moveTo(-0.14, 0.34); HELICE.forEach((p) => s.lineTo(p[0], p[1])); s.quadraticCurveTo(0.02, -0.42, -0.06, -0.34); s.quadraticCurveTo(-0.16, -0.2, -0.15, 0.05); s.closePath(); return s; };
export const OrelhaVidro: React.FC<{ p?: Vec3; q?: THREE.Quaternion; s?: number; lado?: 1 | -1; lobulo?: number; k: string; brilho?: number; op?: number; vermelho?: number; boca?: number }> = ({ p = [0, 0, 0], q, s = 1, lado = 1, lobulo = 0, k, brilho = 0, op = 0.94, vermelho = 0, boca = 1 }) => {
  if (s <= 1e-5) return null;
  const m = vidroO(`orelha${k}`, CO.pessego, op, 0.18 + 0.2 * brilho), mF = vidroO(`orelhaF${k}`, CO.pessegoF, Math.min(0.97, op + 0.02), 0.12);
  const ly = -0.4 - 0.07 * lobulo;
  return (<group position={p} quaternion={q} scale={[s * lado, s, s]}>
    <mesh geometry={G("oOrFundo", () => new THREE.ExtrudeGeometry(formaOrelha(), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 4, curveSegments: 24 }))} position={[0, 0, -0.06]} material={mF} />
    <mesh geometry={G("oOrHel", () => new THREE.TubeGeometry(curvaDe(HELICE), 64, 0.068, 14, false))} material={m} />
    {[HELICE[0], HELICE[HELICE.length - 1]].map((c, i) => <mesh key={i} geometry={bola(16)} position={c} scale={0.068} material={m} />)}
    <mesh geometry={G("oOrAnti", () => new THREE.TubeGeometry(curvaDe(ANTI), 48, 0.036, 10, false))} material={m} />
    {/* lóbulo e trago */}
    <mesh geometry={bola(24)} position={[0.03, ly, 0.0]} scale={[0.13, 0.12 + 0.05 * lobulo, 0.075]} material={m} />
    <mesh geometry={bola(16)} position={[-0.07, -0.02, 0.05]} scale={[0.05, 0.06, 0.04]} material={m} />
    {/* a boca do canal (escura, azul-noite) com o aro */}
    <mesh geometry={G("oOrBoca", () => new THREE.CircleGeometry(1, 40))} position={[ENTRADA[0], ENTRADA[1], 0.035]} scale={[0.075, 0.085, 1]} material={(() => { const mb = mat(`oOrBocaM${k}`, () => new THREE.MeshBasicMaterial({ color: "#1A2550", transparent: true, opacity: 0.92, depthWrite: false })) as THREE.MeshBasicMaterial; mb.opacity = 0.92 * c01(boca); return mb; })()} visible={boca > 0.01} />
    <mesh geometry={G("oOrAro", () => new THREE.TorusGeometry(1, 0.13, 8, 40))} position={[ENTRADA[0], ENTRADA[1], 0.04]} scale={[0.08, 0.09, 0.08]} material={m} />
    {vermelho > 0.01 ? <Halo3D p={[ENTRADA[0], ENTRADA[1], 0.08]} r={0.3} cor={CO.coral} a={0.55 * vermelho} k={`orV${k}`} /> : null}
  </group>);
};
/** ponto local da orelha → mundo */
export const orelhaPonto = (l: Vec3, p: Vec3, q: THREE.Quaternion, s: number, lado: 1 | -1): Vec3 => { const v = new THREE.Vector3(l[0] * lado, l[1], l[2]).multiplyScalar(s).applyQuaternion(q); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; };

// =====================================================================================================================
// O COTONETE: ponta em `p`, a haste vai na direção `dir`, comprimento L; algodão felpudo (ruído com semente fixa);
// `contorno` = o contorno coral fino da ponta (pulsa)
// =====================================================================================================================
const geoAlgodao = () => G("oAlg3", () => { const g = new THREE.SphereGeometry(1, 48, 32), a = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).normalize(); const n = 1 + 0.035 * Math.sin(v.x * 9 + v.y * 5) * Math.sin(v.z * 8 - v.y * 3) + 0.02 * Math.sin(v.x * 17 + v.z * 13 + v.y * 11); v.multiplyScalar(n); a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; });
export const Cotonete: React.FC<{ p: Vec3; dir: Vec3; L: number; k: string; contorno?: number; s?: number; duasPontas?: boolean }> = ({ p, dir, L, k, contorno = 0, s = 1, duasPontas = true }) => {
  if (s <= 1e-4) return null;
  const d = norm(dir), q = quatDe(d), rH = 0.018 * L, rA = 0.055 * L, lA = 0.13 * L;
  const alg = mat("oAlgM", () => new THREE.MeshPhysicalMaterial({ color: CO.algodao, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#FFFFFF"), sheenRoughness: 0.6, emissive: new THREE.Color("#DDE6F2"), emissiveIntensity: 0.12 }));
  const has = mat("oHasM", () => new THREE.MeshPhysicalMaterial({ color: CO.haste, roughness: 0.3, clearcoat: 0.8, emissive: new THREE.Color("#D9E2EE"), emissiveIntensity: 0.1 }));
  return (<group position={p} quaternion={q} scale={s}>
    <mesh geometry={G("oHaste", () => new THREE.CylinderGeometry(1, 1, 1, 18))} position={[0, L / 2, 0]} scale={[rH, L * 0.92, rH]} material={has} />
    <mesh geometry={geoAlgodao()} position={[0, lA * 0.42, 0]} scale={[rA, lA * 0.6, rA]} material={alg} />
    {duasPontas ? <mesh geometry={geoAlgodao()} position={[0, L - lA * 0.42, 0]} scale={[rA, lA * 0.6, rA]} material={alg} /> : null}
    {contorno > 0.01 ? <mesh geometry={geoAlgodao()} position={[0, lA * 0.42, 0]} scale={[rA * 1.22, lA * 0.6 * 1.15, rA * 1.22]} material={(() => { const m = mat(`oCont${k}`, () => new THREE.MeshBasicMaterial({ color: CO.coral, side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false })) as THREE.MeshBasicMaterial; m.opacity = c01(contorno); return m; })()} /> : null}
    {contorno > 0.01 ? <Halo3D p={[0, lA * 0.3, 0]} r={rA * 3.2} cor={CO.coral} a={0.35 * c01(contorno)} k={`oContH${k}`} /> : null}
  </group>);
};

// ---------- a GOTA azul-piscina (lágrima apontada para cima) ----------
export const Gota: React.FC<{ p: Vec3; r: number; k: string; brilho?: number; treme?: number; estica?: number; q?: THREE.Quaternion }> = ({ p, r, k, brilho = 0.4, treme = 0, estica = 0, q }) => {
  if (r <= 1e-5) return null;
  const sx = 1 + 0.1 * treme, sy = 1.15 + 0.35 * estica - 0.1 * treme;
  return (<group position={p} quaternion={q}>
    <mesh geometry={bola(28)} scale={[r * sx, r * sy, r * sx]} material={aguaM(`gota${k}`, 0.3 + 0.6 * brilho, 0.9)} />
    <mesh geometry={G("oGotaBico", () => new THREE.ConeGeometry(1, 1, 24))} position={[0, r * sy * 0.9, 0]} scale={[r * 0.62 * sx, r * 1.1, r * 0.62 * sx]} material={aguaM(`gota${k}`, 0.3 + 0.6 * brilho, 0.9)} />
    <mesh geometry={bola(12)} position={[-0.35 * r, 0.25 * r, 0.75 * r]} scale={[0.18 * r, 0.3 * r, 0.1 * r]} material={luzO("gotaBri", "#FFFFFF", 1.2, 0.85)} />
    <Halo3D p={[0, 0, 0]} r={r * (2.6 + 1.2 * brilho)} cor={CO.piscina} a={0.25 + 0.45 * brilho} k={`gotaH${k}`} />
  </group>);
};

// =====================================================================================================================
// O CANAL AUDITIVO em corte: tubo curvo (S) de vidro pêssego de comprimento ~3 ao longo de +x, entrada em x = 0, o
// TÍMPANO marfim no fim (u = 1). `estica` 0–1 endireita o canal (puxar o lóbulo).
// =====================================================================================================================
export const CANAL = { R: 0.34, L: 3.0 } as const;
const PTS_CURVO: Vec3[] = [[0, 0, 0], [0.55, 0.2, 0], [1.15, 0.12, 0], [1.75, -0.16, 0], [2.4, -0.1, 0], [3.0, 0.05, 0]];
const PTS_RETO: Vec3[] = PTS_CURVO.map((p, i) => [p[0] * 1.03, 0.012 * i, 0]);
const _curvas = new Map<number, THREE.CatmullRomCurve3>();
export const canalCurva = (estica = 0) => { const e = Math.round(c01(estica) * 40); if (!_curvas.has(e)) _curvas.set(e, curvaDe(PTS_CURVO.map((p, i) => [mix(p[0], PTS_RETO[i][0], e / 40), mix(p[1], PTS_RETO[i][1], e / 40), 0]))); return _curvas.get(e)!; };
export const canalPt = (u: number, estica = 0, dr: Vec3 = [0, 0, 0]): Vec3 => { const c = canalCurva(estica), v = c.getPointAt(c01(u)); if (u < 0) { const t = c.getTangentAt(0.0001); v.addScaledVector(t, u * c.getLength()); } if (u > 1) { const t = c.getTangentAt(0.9999); v.addScaledVector(t, (u - 1) * c.getLength()); } return [v.x + dr[0], v.y + dr[1], v.z + dr[2]]; };
export const canalTan = (u: number, estica = 0): Vec3 => { const t = canalCurva(estica).getTangentAt(Math.min(0.9999, Math.max(0.0001, u))); return [t.x, t.y, t.z]; };
/** ponto na PAREDE do canal em u, no ângulo a (0 = para cima no plano, π/2 = para a câmera), a uma fração do raio */
export const canalParede = (u: number, a: number, fr = 1, estica = 0, incha = 0): Vec3 => { const p = canalPt(u, estica), T = canalTan(u, estica), N = norm([-T[1], T[0], 0]), r = raioCanal(u, incha) * fr; return [p[0] + r * Math.cos(a) * N[0], p[1] + r * Math.cos(a) * N[1], p[2] + r * Math.sin(a)]; };
const bump = (u: number, c: number, w: number) => Math.exp(-(((u - c) / w) ** 2));
export const raioCanal = (u: number, incha = 0) => CANAL.R * (1 - 0.42 * incha * (bump(u, 0.55, 0.16) + 0.6 * bump(u, 0.8, 0.1)) + 0.08 * (1 - c01(u / 0.12)));
export type CanalEstado = {
  t: number;
  /** a água presa entre u0 e u1 (balanca = oscilação do menisco) */ agua?: { u0: number; u1: number; balanca?: number; brilho?: number; op?: number } | null;
  /** a película da tensão superficial na ponta de fora da água: 0–1 aparece/estica; treme; rompe (0–1 some em gotinhas) */ pelicula?: number; peliTreme?: number;
  /** setas azul-claras da película (0–1 crescem) */ setas?: number;
  /** a cera âmbar na posição u (k = aparece) */ cera?: { u: number; k: number } | null;
  /** o rastro coral do empurrão de u0 até u1 (k cresce) */ rastro?: { u0: number; u1: number; k: number } | null;
  /** os arranhões coral (k acendem, pulso) */ arranhoes?: number; arrPulso?: number;
  /** o brilho úmido azul-claro (0–1 se espalha a partir do fundo) */ umido?: number;
  /** o véu coral (0–1 se espalha a partir do meio), o inchaço (0–1) e o pulso */ veu?: number; incha?: number; pulso?: number;
  /** endireita o canal */ estica?: number;
  /** brilho do tímpano */ timpano?: number;
};
const quant = (x: number, n = 60) => Math.round(c01(x) * n) / n;
/** a seta fina ao longo de pontos (tubo que cresce + ponta cônica) */
export const SetaFina: React.FC<{ pts: Vec3[]; k: number; cor: string; r: number; ch: string; op?: number }> = ({ pts, k, cor, r, ch, op = 1 }) => {
  if (k <= 0.01) return null;
  const c = curvaDe(pts), q = Math.max(2, Math.round(c01(k) * 24));
  const g = G(`oSeta${ch}_${q}`, () => { const sp = c.getSpacedPoints(48).slice(0, Math.max(2, Math.round((q / 24) * 48) + 1)); return new THREE.TubeGeometry(curvaDe(sp.map((v) => [v.x, v.y, v.z] as Vec3)), sp.length * 2, r, 8, false); });
  const u = q / 24, pf = c.getPointAt(Math.min(1, u)), tg = c.getTangentAt(Math.min(0.999, Math.max(0.001, u)));
  const m = luzO(`seta${ch}`, cor, 1.0, op);
  return (<group>
    <mesh geometry={g} material={m} renderOrder={7} />
    <mesh geometry={G("oSetaCone", () => new THREE.ConeGeometry(1, 1, 16))} position={[pf.x, pf.y, pf.z]} quaternion={quatDe([tg.x, tg.y, tg.z])} scale={[r * 3, r * 6, r * 3]} material={m} renderOrder={7} />
  </group>);
};
export const CanalCorte: React.FC<{ e: CanalEstado; k: string; p?: Vec3; s?: number; cabeca?: boolean; orelha?: boolean; rot?: Vec3 }> = ({ e, k, p = [0, 0, 0], s = 1, cabeca = true, orelha = true, rot = [0, 0, 0] }) => {
  const est = e.estica ?? 0, inc = e.incha ?? 0, pul = e.pulso ?? 0, c = canalCurva(est);
  const rf = (u: number) => raioCanal(u, inc) * (1 + 0.035 * pul * bump(u, 0.6, 0.2));
  const gP = geoTemp(`oCanal${k}`, `${quant(est, 40)}_${quant(inc)}_${quant(pul, 20)}`, () => tuboGeo(c, 0, 1, 90, 40, rf));
  const pa = c.getPointAt(1), ta = c.getTangentAt(0.9999), rT = rf(1);
  const ag = e.agua, mPar = vidroO(`canal${k}`, CO.pessego, 0.42, 0.2);
  const veu = e.veu ?? 0, um = e.umido ?? 0;
  // posição da película: na ponta de FORA da água (u0); abaulada para fora quando estica
  const uP = ag ? c01(ag.u0 + aguaOnda(ag.balanca ?? 0, e.t)) : 0.5, pP = canalPt(uP, est), tP = canalTan(uP, est), rP = rf(uP) * 0.97, pel = e.pelicula ?? 0;
  return (<group position={p} scale={s} rotation={rot}>
    {cabeca ? <CorteCabeca k={k} /> : null}
    {orelha ? <OrelhaVidro p={[-0.22, 0.03, 0.02]} s={2.3} lado={1} k={`co${k}`} op={0.6} /> : null}
    {/* a parede do canal (vidro pêssego translúcido) e os aros de vidro na boca e no fundo */}
    <mesh geometry={gP} material={mPar} renderOrder={2} />
    <mesh geometry={G("oAro", () => new THREE.TorusGeometry(1, 0.05, 10, 48))} position={canalPt(0, est)} quaternion={quatDe(canalTan(0, est))} rotation={[0, 0, 0]} scale={rf(0)} material={vidroO(`aro${k}`, CO.pessegoL, 0.9, 0.3)} />
    {/* o tímpano marfim translúcido (membrana em cone raso) */}
    <group position={[pa.x, pa.y, pa.z]} quaternion={quatDe([ta.x, ta.y, ta.z])}>
      <mesh geometry={G("oTimp", () => new THREE.SphereGeometry(1, 40, 16, 0, 2 * PI, 0, 0.6))} position={[0, -0.25 * rT, 0]} rotation={[0, 0, 0]} scale={[rT * 1.18, rT * 0.55, rT * 1.18]} material={(() => { const m = mat(`oTimpM${k}`, () => new THREE.MeshPhysicalMaterial({ color: CO.marfim, transparent: true, opacity: 0.85, roughness: 0.2, clearcoat: 1, sheen: 0.8, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CO.marfim), emissiveIntensity: 0.3, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial; m.emissiveIntensity = 0.3 + 0.5 * (e.timpano ?? 0); return m; })()} />
      <mesh geometry={G("oTimpAro", () => new THREE.TorusGeometry(1, 0.06, 10, 48))} rotation={[PI / 2, 0, 0]} scale={rT * 1.02} material={vidroO(`timpA${k}`, CO.marfim, 0.95, 0.35)} />
    </group>
    {/* o brilho úmido azul-claro (a partir do fundo) */}
    {um > 0.01 ? <mesh geometry={geoTemp(`oUmido${k}`, `${quant(um, 40)}_${quant(est, 40)}_${quant(inc)}`, () => tuboGeo(c, mix(1, 0.02, c01(um)), 1, 60, 36, (u) => rf(u) * 0.985))} material={(() => { const m = luzO(`umido${k}`, CO.claro, 0.55, 0.32 * c01(um * 2)); m.side = THREE.DoubleSide; m.alphaMap = texMacia(); m.alphaMap.wrapS = THREE.ClampToEdgeWrapping; return m; })()} renderOrder={3} /> : null}
    {/* o véu coral de borda macia (a partir do meio do canal) */}
    {veu > 0.01 ? <mesh geometry={geoTemp(`oVeu${k}`, `${quant(veu, 40)}_${quant(inc)}_${quant(pul, 20)}`, () => tuboGeo(c, mix(0.5, 0.05, c01(veu)), Math.min(1, mix(0.62, 1, c01(veu))), 60, 36, (u) => rf(u) * 1.012))} material={(() => { const m = luzO(`veu${k}`, CO.coral, 0.7, 0.5 * c01(veu * 1.6)); m.side = THREE.DoubleSide; m.alphaMap = texVeu(); return m; })()} renderOrder={4} /> : null}
    {/* a água presa */}
    {ag && (ag.op ?? 1) > 0.01 ? <AguaPresa c={c} u0={ag.u0} u1={ag.u1} rf={rf} k={k} balanca={ag.balanca ?? 0} brilho={ag.brilho ?? 0.35} op={ag.op ?? 1} t={e.t} est={est} /> : null}
    {/* a película da tensão superficial */}
    {ag && pel > 0.01 ? <group position={pP} quaternion={quatDe([-tP[0], -tP[1], -tP[2]])}>
      <mesh geometry={G("oPel", () => new THREE.SphereGeometry(1, 48, 16, 0, 2 * PI, 0, 0.9))} position={[0, -0.6 * rP * (0.85 - 0.25 * pel) - 0.14 * rP, 0]} scale={[rP * 1.27 * (1 + 0.03 * (e.peliTreme ?? 0) * Math.sin(e.t * 40)), rP * (0.4 + 0.25 * pel), rP * 1.27 * (1 + 0.03 * (e.peliTreme ?? 0) * Math.sin(e.t * 40))]} material={(() => { const m = luzO(`pel${k}`, CO.claro, 1.1, 0.55 * c01(pel)); m.side = THREE.DoubleSide; return m; })()} renderOrder={6} />
      <mesh geometry={G("oPelAro", () => new THREE.TorusGeometry(1, 0.05, 8, 56))} rotation={[PI / 2, 0, 0]} scale={rP * 0.99 * (1 - 0.04 * (e.peliTreme ?? 0) * (0.5 + 0.5 * Math.sin(e.t * 40)))} material={luzO(`pelA${k}`, CO.claro, 1.6, 0.9 * c01(pel))} renderOrder={6} />
      <Halo3D p={[0, 0.1 * rP, 0]} r={rP * 1.6} cor={CO.claro} a={0.35 * pel} k={`pelH${k}`} />
    </group> : null}
    {/* setas azul-claras: das bordas da película para dentro */}
    {ag && (e.setas ?? 0) > 0.01 ? [0.9, -0.9, PI / 2].map((a, i) => <SetaFina key={i} ch={`${k}${i}`} pts={[0, 0.5, 1].map((w) => canalParede(uP + 0.02 + 0.14 * w, a, 0.62, est, inc))} k={c01((e.setas ?? 0) * 1.3 - 0.15 * i)} cor={CO.claro} r={0.022} op={0.95} />) : null}
    {/* a cera âmbar lisa */}
    {e.cera && e.cera.k > 0.01 ? <mesh geometry={G("oCeraG", () => { const g = new THREE.IcosahedronGeometry(1, 4), a = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); v.multiplyScalar(1 + 0.08 * Math.sin(v.x * 3 + 1) * Math.cos(v.y * 2.4)); a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })} position={canalParede(e.cera.u, PI * 0.12, 0.5, est, inc)} quaternion={quatDe(canalTan(e.cera.u, est))} scale={[rf(e.cera.u) * 0.5 * e.cera.k, rf(e.cera.u) * 0.62 * e.cera.k, rf(e.cera.u) * 0.5 * e.cera.k]} material={ceraM()} renderOrder={5} /> : null}
    {/* o rastro coral do empurrão */}
    {e.rastro && e.rastro.k > 0.01 ? <mesh geometry={geoTemp(`oRastro${k}`, `${quant(e.rastro.k, 50)}_${e.rastro.u0}_${e.rastro.u1}`, () => tuboGeo(c, e.rastro!.u0, mix(e.rastro!.u0, e.rastro!.u1, c01(e.rastro!.k)), 50, 10, (u) => 0.045 + 0.02 * bump(u, e.rastro!.u1, 0.05)))} material={luzO(`rastro${k}`, CO.coral, 1.2, 0.85)} renderOrder={6} /> : null}
    {/* os arranhões coral finos (riscos na parede, sem sangue) */}
    {(e.arranhoes ?? 0) > 0.01 ? ARR.map((a, i) => <Arranhao key={i} pts={a.map(([u, ang]) => canalParede(u, ang, 0.975, est, inc))} k={c01((e.arranhoes ?? 0) * 1.4 - 0.4 * i)} pulso={e.arrPulso ?? 0} ch={`${k}${i}`} />) : null}
  </group>);
};
const texVeu = () => pinta("oVeuT", 256, 8, (g) => { const im = g.createImageData(256, 8); for (let x = 0; x < 256; x++) { const u = x / 255, a = Math.round(255 * Math.min(1, Math.min(u, 1 - u) / 0.22)); for (let y = 0; y < 8; y++) { const i = 4 * (y * 256 + x); im.data[i] = im.data[i + 1] = im.data[i + 2] = a; im.data[i + 3] = 255; } } g.putImageData(im, 0, 0); });
/** os dois arranhões (u, ângulo na parede de baixo-frente) */
export const ARR: [number, number][][] = [[[0.47, 1.9], [0.52, 1.75], [0.57, 1.62], [0.61, 1.55]], [[0.5, 2.25], [0.55, 2.12], [0.6, 2.02], [0.64, 1.95]]];
const Arranhao: React.FC<{ pts: Vec3[]; k: number; pulso: number; ch: string }> = ({ pts, k, pulso, ch }) => {
  if (k <= 0.01) return null;
  const c = curvaDe(pts), q = Math.max(2, Math.round(k * 20));
  const g = G(`oArr${ch}_${q}`, () => { const sp = c.getSpacedPoints(40).slice(0, Math.max(2, Math.round((q / 20) * 40) + 1)); return new THREE.TubeGeometry(curvaDe(sp.map((v) => [v.x, v.y, v.z] as Vec3)), sp.length * 2, 0.012, 6, false); });
  const pm = c.getPointAt(0.5);
  return (<group>
    <mesh geometry={g} material={luzO(`arr${ch}`, CO.coral, 1.4 + 1.2 * pulso, 1)} renderOrder={7} />
    <Halo3D p={[pm.x, pm.y, pm.z]} r={0.16 + 0.06 * pulso} cor={CO.coral} a={(0.3 + 0.4 * pulso) * k} k={`arrH${ch}`} />
  </group>);
};
/** a água presa: trecho do tubo cheio (raio 0,94) com meniscos esféricos nas pontas; `balanca` mexe as pontas */
/** o vaivém do menisco da água presa (em u); a película acompanha o menisco e fica sempre atrás dele (sem cruzar) */
const aguaOnda = (balanca: number, t: number) => 0.012 * balanca * Math.sin(t * 2 * PI * 2.5);
const AguaPresa: React.FC<{ c: THREE.CatmullRomCurve3; u0: number; u1: number; rf: (u: number) => number; k: string; balanca: number; brilho: number; op: number; t: number; est: number }> = ({ c, u0, u1, rf, k, balanca, brilho, op, t, est }) => {
  const b = aguaOnda(balanca, t), a0 = c01(u0 + b), a1 = c01(u1 + b * 0.5);
  const g = geoTemp(`oAguaG${k}`, `${quant(a0, 300)}_${quant(a1, 300)}_${quant(est, 40)}_${quant(rf(0.55) / CANAL.R, 50)}`, () => tuboGeo(c, a0, a1, 40, 32, (u) => rf(u) * 0.93));
  const m = aguaM(`ag${k}`, brilho, 0.8 * op);
  const pEnd = (u: number) => { const v = c.getPointAt(u); return [v.x, v.y, v.z] as Vec3; }, tg = (u: number) => { const v = c.getTangentAt(Math.min(0.9999, Math.max(0.0001, u))); return [v.x, v.y, v.z] as Vec3; };
  return (<group>
    <mesh geometry={g} material={m} renderOrder={5} />
    <mesh geometry={bola(28)} position={pEnd(a0)} quaternion={quatDe(tg(a0))} scale={[rf(a0) * 0.93, rf(a0) * 0.3, rf(a0) * 0.93]} material={m} renderOrder={5} />
    <mesh geometry={bola(28)} position={pEnd(a1)} quaternion={quatDe(tg(a1))} scale={[rf(a1) * 0.93, rf(a1) * 0.4, rf(a1) * 0.93]} material={m} renderOrder={5} />
    <Halo3D p={pEnd((a0 + a1) / 2)} r={rf(0.5) * 2.2} cor={CO.piscina} a={0.18 + 0.3 * brilho} k={`agH${k}`} />
  </group>);
};
/** o corte da cabeça: disco pêssego bem translúcido atrás do canal, com borda macia (gradiente radial) */
const texCorte = () => pinta("oCorteT", 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(255,255,255,0.9)"); r.addColorStop(0.72, "rgba(255,255,255,0.75)"); r.addColorStop(0.9, "rgba(255,255,255,0.25)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
export const CorteCabeca: React.FC<{ k: string }> = ({ k }) => (<group>
  <mesh geometry={G("oCorte", () => new THREE.PlaneGeometry(1, 1))} position={[2.2, 0.2, -1.3]} scale={[6.6, 6.6, 1]} material={mat(`oCorteM`, () => new THREE.MeshBasicMaterial({ color: "#6B4C58", transparent: true, opacity: 0.32, map: texCorte(), depthWrite: false }))} renderOrder={-2} />
  <mesh geometry={G("oCorteAnel", () => new THREE.RingGeometry(0.985, 1, 128))} position={[2.2, 0.2, -1.29]} scale={2.95} material={luzO(`corteAnel${k}`, CO.pessegoF, 0.5, 0.35)} renderOrder={-1} />
</group>);

// ---------- bactérias marrom-dourado (bastonetes lisos com contorno coral, sem rosto) que se DIVIDEM em duas ----------
export const BactDivide: React.FC<{ p: Vec3; dir: Vec3; s: number; div: number; mexe: number; k: string; op?: number }> = ({ p, dir, s, div, mexe, k, op = 1 }) => {
  if (s <= 1e-4) return null;
  const q = quatDe(dir), d = c01(div), sep = 0.36 * d, esc = 1 - 0.2 * d, alon = d < 1 ? 1 + 0.5 * Math.sin(PI * d) : 1;
  const corpo = mat("oBact", () => new THREE.MeshPhysicalMaterial({ color: CO.bact, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, emissive: new THREE.Color(CO.bact), emissiveIntensity: 0.18 }));
  const cont = mat("oBactC", () => new THREE.MeshBasicMaterial({ color: CO.coral, side: THREE.BackSide }));
  const um = (dy: number, i: number) => (<group key={i} position={[0, dy, 0]} rotation={[0.1 * mexe, 0, 0.08 * mexe * (i ? -1 : 1)]} scale={[esc, esc * (d > 0.02 && d < 0.98 ? 1 : alon), esc]}>
    <mesh geometry={G("oBactG", () => new THREE.CapsuleGeometry(0.09, 0.28, 8, 18))} material={corpo} />
    <mesh geometry={G("oBactGC", () => new THREE.CapsuleGeometry(0.105, 0.3, 8, 18))} material={cont} />
  </group>);
  return (<group position={p} quaternion={q} scale={s}>
    {d <= 0.02 ? um(0, 0) : <>{um(sep, 0)}{um(-sep, 1)}</>}
    {d > 0.02 && d < 0.98 ? <Halo3D p={[0, 0, 0]} r={0.5} cor={CO.coral} a={0.4 * Math.sin(PI * d)} k={`bd${k}`} /> : null}
  </group>);
};

// ---------- ondas (anéis) de dor coral e ondas sonoras azul-claras abafadas ----------
/** arco de onda sonora (um quarto de anel) */
export const ArcoSom: React.FC<{ p: Vec3; q: THREE.Quaternion; R: number; op: number; k: string; cor?: string }> = ({ p, q, R, op, k, cor = CO.claro }) => (op <= 0.01 ? null : <group position={p} quaternion={q}>
  <mesh geometry={G("oArcoS", () => new THREE.TorusGeometry(1, 0.035, 8, 40, PI * 0.55))} rotation={[0, 0, PI - PI * 0.275]} scale={R} material={luzO(`arco${k}`, cor, 1.1, op)} renderOrder={8} />
</group>);

// =====================================================================================================================
// A TOALHA (fita macia entre dois pontos, com dobras) e o SECADOR de vidro azul-claro com floco de frio
// =====================================================================================================================
export const Toalha: React.FC<{ de: Vec3; ate: Vec3; larg: number; normal: Vec3; k: string; amassa?: number; t?: number; op?: number; cai?: number }> = ({ de, ate, larg, normal, k, amassa = 0, t = 0, op = 1, cai = 0.25 }) => {
  if (op <= 0.01) return null;
  const n = 24, L = Math.hypot(ate[0] - de[0], ate[1] - de[1], ate[2] - de[2]), dd = norm([ate[0] - de[0], ate[1] - de[1], ate[2] - de[2]]), nn = norm(normal), lado = norm([dd[1] * nn[2] - dd[2] * nn[1], dd[2] * nn[0] - dd[0] * nn[2], dd[0] * nn[1] - dd[1] * nn[0]]);
  const P: number[] = [], I: number[] = [], NW = 6;
  for (let i = 0; i <= n; i++) {
    const u = i / n, sag = cai * L * Math.sin(PI * u), c = add(add(de, dd, u * L), [0, -sag, 0]);
    for (let j = 0; j <= NW; j++) { const w = (j / NW - 0.5) * larg * (1 - 0.25 * u), dob = 0.06 * larg * (Math.sin(j * 2.1 + u * 7 + amassa * 3) + 0.6 * Math.sin(u * 13 + t * 0.6)); const v = add(add(c, lado, w), nn, dob); P.push(v[0], v[1], v[2]); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j, b = a + NW + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = geoTemp(`oToalha${k}`, P.slice(0, 12).map((x) => x.toFixed(4)).join(",") + `_${P.length}_${P[P.length - 1].toFixed(4)}_${amassa.toFixed(3)}_${t.toFixed(2)}`, () => { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return q; });
  const m = mat(`oToalhaM${k}`, () => new THREE.MeshPhysicalMaterial({ color: CO.toalha, roughness: 0.92, sheen: 1, sheenColor: new THREE.Color("#FFFFFF"), sheenRoughness: 0.8, emissive: new THREE.Color(CO.menta), emissiveIntensity: 0.3, side: THREE.DoubleSide, transparent: true })) as THREE.MeshPhysicalMaterial;
  m.opacity = op;
  return <mesh geometry={g} material={m} />;
};
export const Secador: React.FC<{ p: Vec3; q: THREE.Quaternion; s: number; frio: number; k: string }> = ({ p, q, s, frio, k }) => {
  if (s <= 1e-5) return null;
  const v = mat("oSecV", () => new THREE.MeshPhysicalMaterial({ color: CO.claro, transparent: true, opacity: 0.62, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, emissive: new THREE.Color(CO.claro), emissiveIntensity: 0.15, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
  v.emissiveIntensity = 0.15 + 0.35 * frio;
  const fl = luzO(`floco${k}`, CO.claro, 0.6 + 1.8 * frio, 0.35 + 0.65 * frio);
  // o bocal aponta para −x (local); cabo para baixo
  return (<group position={p} quaternion={q} scale={s}>
    <mesh geometry={G("oSecCorpo", () => new THREE.CapsuleGeometry(0.5, 0.9, 10, 28))} rotation={[0, 0, PI / 2]} material={v} />
    <mesh geometry={G("oSecBocal", () => new THREE.CylinderGeometry(0.32, 0.42, 0.5, 28))} position={[-1.05, 0, 0]} rotation={[0, 0, PI / 2]} material={v} />
    <mesh geometry={G("oSecCabo", () => new THREE.CapsuleGeometry(0.2, 0.75, 8, 18))} position={[0.15, -0.8, 0]} rotation={[0, 0, -0.2]} material={v} />
    <mesh geometry={G("oSecGrade", () => new THREE.CircleGeometry(0.42, 32))} position={[0.96, 0, 0]} rotation={[0, PI / 2, 0]} material={luzO(`grade${k}`, "#DCEBFF", 0.3, 0.6)} />
    {/* o floco de frio desenhado no corpo (sem texto) */}
    <group position={[0.05, 0.05, 0.51]} scale={0.3}>
      {[0, 1, 2].map((i) => <mesh key={i} geometry={G("oFlocoB", () => new THREE.BoxGeometry(1.6, 0.12, 0.05))} rotation={[0, 0, (i * PI) / 3]} material={fl} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * PI) / 3; return <mesh key={`r${i}`} geometry={G("oFlocoR", () => new THREE.BoxGeometry(0.34, 0.08, 0.05))} position={[0.55 * Math.cos(a), 0.55 * Math.sin(a), 0.01]} rotation={[0, 0, a + PI / 2]} material={fl} />; })}
    </group>
    {frio > 0.01 ? <Halo3D p={[0.05, 0.05, 0.6]} r={0.6} cor={CO.claro} a={0.45 * frio} k={`flocoH${k}`} /> : null}
  </group>);
};
/** o sopro azul-claro: partículas (semente fixa) que saem do bocal `p` na direção `dir`, abrindo em cone */
export const Sopro: React.FC<{ p: Vec3; dir: Vec3; L: number; k: number; t: number; ch: string }> = ({ p, dir, L, k, t, ch }) => {
  if (k <= 0.01) return null;
  const d = norm(dir), [u, w] = [norm([-d[1], d[0], 0]), [0, 0, 1] as Vec3];
  return (<group>{Array.from({ length: 16 }, (_, i) => { const ph = ((t * 1.25 + hash(i, 7)) % 1), a = 2 * PI * hash(i, 8), sp = 0.25 * ph * L, pos = add(add(add(p, d, ph * L * k), u, Math.cos(a) * sp), w, Math.sin(a) * sp), op = k * Math.sin(PI * ph) * 0.8;
    return <mesh key={i} geometry={bola(10)} position={pos} scale={L * (0.018 + 0.02 * ph)} material={luzO(`sopro${ch}${i}`, CO.claro, 1.2, op)} renderOrder={8} />; })}</group>);
};

// =====================================================================================================================
// A PISCINA de vidro azul-piscina com escada: borda branca, paredes de vidro, superfície com ondulação lenta
// (período 120 quadros = 2 s, divide 1680)
// =====================================================================================================================
export const Piscina: React.FC<{ c: Vec3; w: number; d: number; prof: number; fase: number; escada: Vec3 }> = ({ c, w, d, prof, fase, escada }) => {
  const nx = 36, nz = 28, a = (2 * PI * fase) / 120;
  const g = geoTemp("oPiscinaSup", `${Math.round(fase) % 120}`, () => { const q = new THREE.PlaneGeometry(w, d, nx, nz); q.rotateX(-PI / 2); const pa = q.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); pa.setY(i, 0.012 * Math.sin(x * 4.5 + a) + 0.009 * Math.sin(z * 6 - a + 1.3) + 0.006 * Math.sin((x + z) * 9 + 2 * a)); } q.computeVertexNormals(); return q; });
  const borda = mat("oPiscB", () => new THREE.MeshPhysicalMaterial({ color: "#E8EEF6", roughness: 0.3, clearcoat: 0.7 }));
  const vid = mat("oPiscV", () => new THREE.MeshPhysicalMaterial({ color: CO.piscina, transparent: true, opacity: 0.32, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(CO.piscinaF), emissiveIntensity: 0.25 }));
  const e = 0.12, trilho = mat("oEscada", () => new THREE.MeshPhysicalMaterial({ color: "#DDE6F2", metalness: 0.6, roughness: 0.15, clearcoat: 1 }));
  return (<group>
    <mesh geometry={g} position={[c[0], c[1] - 0.06, c[2]]} material={mat("oPiscA", () => new THREE.MeshPhysicalMaterial({ color: CO.piscina, transparent: true, opacity: 0.88, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, emissive: new THREE.Color(CO.piscina), emissiveIntensity: 0.28 }))} />
    <mesh geometry={G("oPiscFundo", () => new THREE.BoxGeometry(1, 1, 1))} position={[c[0], c[1] - prof / 2 - 0.06, c[2]]} scale={[w, prof, d]} material={vid} />
    {[[0, d / 2 + e / 2, w + 2 * e, e], [0, -d / 2 - e / 2, w + 2 * e, e], [w / 2 + e / 2, 0, e, d], [-w / 2 - e / 2, 0, e, d]].map(([x, z, sx, sz], i) => <mesh key={i} geometry={G("oPiscBorda", () => new THREE.BoxGeometry(1, 1, 1))} position={[c[0] + x, c[1] + 0.015, c[2] + z]} scale={[sx, 0.04, sz]} material={borda} receiveShadow />)}
    {/* a escada: dois corrimãos curvos e três degraus */}
    {[-1, 1].map((l) => <mesh key={l} geometry={G(`oCorr${l}`, () => new THREE.TubeGeometry(curvaDe([[l * 0.16, -0.5, -0.06], [l * 0.16, 0.0, -0.06], [l * 0.16, 0.42, -0.03], [l * 0.16, 0.48, 0.12], [l * 0.16, 0.12, 0.24]]), 40, 0.018, 10, false))} position={escada} material={trilho} />)}
    {[-0.36, -0.2, -0.04].map((y, i) => <mesh key={i} geometry={G("oDegrau", () => new THREE.CylinderGeometry(1, 1, 1, 12))} position={[escada[0], escada[1] + y, escada[2] - 0.06]} rotation={[0, 0, PI / 2]} scale={[0.012, 0.32, 0.012]} material={trilho} />)}
  </group>);
};
export { CBo };
