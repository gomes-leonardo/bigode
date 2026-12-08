// Peças 3D do Short "coçar o olho" (Three.js via @remotion/three): o OLHO DE VIDRO (esfera bege translúcida com íris
// ocre e pupila preta, SEM cílios, SEM pálpebras, SEM rosto), a CÓRNEA (cúpula transparente de parede fina, em torno de
// um perfil: pode virar CONE, afinar, mudar de cor e ser mostrada em CORTE DE VIDRO para a espessura da parede ficar à
// vista), o PUNHO e a PONTA DE DEDO de vidro bege, gotas azul-céu, risco coral, anel e brilhos pérola.
// Unidade = raio do olho (1). O eixo do olho/cúpula é o +Z local. Tudo é função fechada dos parâmetros (sem estado).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Inst, Pc, Seg, bola, liso, mat, pinta } from "../mosca/base";
import { c01, mix } from "../papel/base";
import { aro, vidro } from "../pulmoes/base";

export const PEROLA = "#F3F6FD", PEROLA_S = "#B8C6E6"; // córnea, luz de borda, brilhos, anéis
export const CEU = "#9ED6F7", CEU_L = "#D8F0FF", CEU_S = "#4F95C9"; // RESERVADA: lágrima, pano frio, gelo
export const CORAL = "#FF7A66", CORAL_L = "#FFC2B4", CORAL_S = "#D9523F"; // RESERVADA: dano e alerta
export const MENTA = "#5FE0B6", MENTA_S = "#27A681"; // RESERVADA: ok e seguro
export const MANT = "#F7DC72", MANT_L = "#FFF4C2", MANT_S = "#D9AE38"; // luz, interrogações, palavra falada
export const BEGE = "#E9D2A8", OCRE = "#B07A3A", OCRE_S = "#7A4C1E", SUJO = "#6B4A2A", SUJO_S = "#4A3019";
const PI = Math.PI;

// ---------- materiais ----------
type FO = Partial<THREE.MeshPhysicalMaterialParameters>;
const fis = (k: string, c: string, o: FO = {}) => mat(`ol-${k}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.16, ...o }));
/** o vidro bege do canal (olho, punho, dedo): cor cheia, verniz, luz quente por dentro */
export const mBege = () => fis("bege", BEGE, { emissive: new THREE.Color("#C99A5C"), emissiveIntensity: 0.22, roughness: 0.26 });
const mIris = () => fis("iris", OCRE, { emissive: new THREE.Color(OCRE_S), emissiveIntensity: 0.3, roughness: 0.34 });
const mPupila = () => fis("pupila", "#120B06", { roughness: 0.18, clearcoat: 1 });
const aroBege = () => aro(2.2, 0.75, "#FFEBC4");
const aroPerola = () => aro(1.8, 0.95, PEROLA, THREE.DoubleSide);
/** casca de vidro da córnea: quase transparente de frente, pérola nas bordas */
const mCasca = (a1 = 0.62) => vidro(`ol-casca${a1}`, "#F6F8FF", 0.06, a1, 2.0, THREE.DoubleSide);
/** a face do corte (a espessura da parede): pérola → coral pálido conforme enfraquece */
const mCorte = (cor: number, a: number, tinta?: string) => { const q = Math.round(c01(cor) * 40) / 40, qa = Math.round(a * 40) / 40;
  return mat(`ol-corte${q}_${qa}_${tinta ?? ""}`, () => { const m = new THREE.MeshStandardMaterial({ roughness: 0.25, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: qa });
    if (tinta) { m.color.set(tinta); m.emissive.set(tinta); m.emissiveIntensity = 0.38; } else { m.color.set(PEROLA).lerp(new THREE.Color(CORAL_L), q); m.emissive.set("#B8C2DA").lerp(new THREE.Color(CORAL), q); m.emissiveIntensity = 0.42 + 0.2 * q; }
    return m; }); };
const mBrilha = (k: string, c: string, e = 0.8) => fis(`br-${k}`, c, { emissive: new THREE.Color(c), emissiveIntensity: e, roughness: 0.2 });

// ---------- halo (sprite) ----------
const texHalo = () => pinta("ol-halo", 128, 128, (g) => { const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.35, "rgba(255,255,255,0.5)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); });
/** brilho suave (sprite) — `s` = [largura, altura] */
export const Brilho: React.FC<{ p: Vec3; s: number | [number, number]; a?: number; c?: string; soma?: boolean; ordem?: number }> = ({ p, s, a = 1, c = PEROLA, soma = true, ordem = 14 }) => a <= 0.01 ? null : (
  <sprite position={p} scale={[typeof s === "number" ? s : s[0], typeof s === "number" ? s : s[1], 1]} renderOrder={ordem}><spriteMaterial map={texHalo()} color={c} transparent opacity={Math.min(1, a)} depthWrite={false} depthTest={false} blending={soma ? THREE.AdditiveBlending : THREE.NormalBlending} /></sprite>
);

// ---------- a córnea: perfil em torno ----------
export const RC = 0.62, HC = 0.3, Z0 = Math.sqrt(1 - RC * RC);
export type Domo = { /** cone 0–1 */ k?: number; /** espessura da parede (raio do olho = 1) */ th?: number; /** cede para a frente (empurra o topo) */ cede?: number; /** cor da parede 0 pérola → 1 coral pálido */ cor?: number };
const F = (q: number, k: number) => (1 - k) * Math.sqrt(Math.max(0, 1 - q * q)) + k * 1.9 * Math.pow(1 - q, 1.25);
/** altura (eixo z, a partir do centro do olho) da superfície externa no raio r */
export const zDomo = (r: number, d: Domo = {}) => { const k = c01(d.k ?? 0), q = Math.min(1, Math.abs(r) / RC); return Z0 + HC * (F(q, k) + (d.cede ?? 0) * (1 - q * q)); };
const perfil = (d: Domo, n = 36) => { const k = c01(d.k ?? 0), th = d.th ?? 0.07, ext: [number, number][] = [], int: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const r = RC * (1 - i / n); ext.push([r, zDomo(r, d)]); }
  for (let i = n; i >= 0; i--) { const r = RC * (1 - i / n), q = r / RC, e = th * (1 - 0.5 * k * (1 - q) ** 2) * (1 - q ** 6); int.push([r * 0.995, zDomo(r, d) - e]); }
  return { ext, int }; };
const qz = (x: number, p = 200) => Math.round(x * p) / p;
const chave = (d: Domo) => `${qz(d.k ?? 0)}_${qz(d.th ?? 0.07, 1000)}_${qz(d.cede ?? 0)}`;
/** sólido de revolução (casca fechada) — `corte` = só metade (φ 0..π) para mostrar a parede */
const gDomo = (d: Domo, corte: boolean) => G(`ol-domo${chave(d)}${corte}`, () => { const { ext, int } = perfil(d); const pts = [...ext, ...int].map(([r, z]) => new THREE.Vector2(Math.max(0, r), z));
  const g = new THREE.LatheGeometry(pts, 72, corte ? 0 : 0, corte ? PI : 2 * PI); g.computeVertexNormals(); return g; });
/** a face do corte (a espessura da parede), no plano x = 0 do olho */
const gCorte = (d: Domo) => G(`ol-corteF${chave(d)}`, () => { const { ext, int } = perfil(d), s = new THREE.Shape();
  // contorno: externa +r → topo → externa −r, interna −r → topo → interna +r
  const pts = [...ext.map(([r, z]) => [r, z]), ...ext.slice().reverse().map(([r, z]) => [-r, z]), ...int.slice().reverse().map(([r, z]) => [-r, z]), ...int.map(([r, z]) => [r, z])];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  const g = new THREE.ShapeGeometry(s, 4); g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); return g; });
/** a CÓRNEA: casca transparente; `corte` mostra a parede em corte de vidro; `fant` = só o contorno fantasma */
export const Cornea: React.FC<Domo & { corte?: boolean; fant?: number; brilho?: number; a?: number; tinta?: string }> = ({ corte = false, fant = 0, brilho = 0, a = 1, tinta, ...d }) => {
  if (a <= 0.01) return null;
  if (fant > 0) return (<group rotation={[PI / 2, 0, 0]}><mesh geometry={gDomo(d, false)} material={vidro(`ol-fant${Math.round(fant * 20)}`, PEROLA, 0.0, 0.7 * Math.round(fant * 20) / 20, 1.6, THREE.DoubleSide)} renderOrder={20} visible={fant > 0.02} /></group>);
  const cor = d.cor ?? 0;
  return (<group>
    <group rotation={[PI / 2, 0, 0]}><mesh geometry={gDomo(d, corte)} material={mCasca(0.5 + 0.3 * a)} renderOrder={11} /></group>
    {corte ? <mesh geometry={gCorte(d)} material={mCorte(cor, 0.78 * a, tinta)} renderOrder={12} /> : null}
    {brilho > 0.01 ? <Brilho p={[0, 0, zDomo(0, d) + 0.02]} s={0.5 + 0.3 * brilho} a={0.5 * brilho} c={cor > 0.5 ? CORAL : PEROLA} /> : null}
  </group>);
};

// ---------- o olho de vidro ----------
const capa = (k: string, r: number, th: number) => G(`ol-capa${k}`, () => new THREE.SphereGeometry(r, 64, 16, 0, 2 * PI, 0, th));
export type OlhoP = { p?: Vec3; rot?: Vec3; s?: number; /** squash lateral (aperto do punho) */ sq?: number; domo?: Domo & { corte?: boolean; a?: number; brilho?: number; tinta?: string }; /** opacidade da esfera (para deixar a cúpula em primeiro plano) */ esfera?: number; children?: React.ReactNode };
export const Olho: React.FC<OlhoP> = ({ p = [0, 0, 0], rot = [0, 0, 0], s = 1, sq = 0, domo, esfera = 1, children }) => (
  <group position={p} rotation={rot} scale={[s * (1 - 0.1 * sq), s * (1 + 0.06 * sq), s * (1 + 0.03 * sq)]}>
    {esfera > 0.01 ? (<>
      <Pc g={bola(64)} m={mBege()} />
      <mesh geometry={bola(64)} material={aroBege()} scale={1.004} renderOrder={3} />
      <group rotation={[PI / 2, 0, 0]}><Pc g={capa("iris", 1.006, 0.5)} m={mIris()} sombra={false} /><Pc g={capa("pup", 1.009, 0.24)} m={mPupila()} sombra={false} /></group>
      <Brilho p={[-0.32, 0.38, 0.95]} s={0.34} a={0.55} c="#FFF6E0" />
    </>) : null}
    {domo ? <Cornea {...domo} /> : null}
    {children}
  </group>
);

// ---------- punho e ponta de dedo de vidro bege ----------
/** punho fechado de vidro: os nós dos dedos apontam para −X local; `fecha` não muda a forma (é sempre punho) */
export const Punho: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Pc g={bola(40)} m={mBege()} s={[0.62, 0.55, 0.5]} />
    {[-0.3, -0.1, 0.1, 0.3].map((y, i) => <Pc key={i} g={bola(24)} m={mBege()} p={[-0.5, y * 1.05, 0.12]} s={[0.2, 0.15, 0.2]} />)}
    <Seg a={[-0.25, -0.34, 0.32]} b={[-0.5, -0.06, 0.4]} r={0.13} m={mBege()} />
    <Seg a={[0.35, 0, 0]} b={[1.8, -0.2, -0.1]} r={0.36} r2={0.42} m={mBege()} junta={false} />
    <mesh geometry={bola(40)} material={aroBege()} scale={[0.64, 0.57, 0.52]} renderOrder={3} />
  </group>
);
/** ponta de dedo de vidro bege com UNHA pérola (sem mão): a ponta fica na origem, o dedo vai para +X */
export const DedoUnha: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Seg a={[0.18, 0, 0]} b={[3.2, 0.1, 0]} r={0.2} r2={0.24} m={mBege()} />
    <Pc g={bola(32)} m={mBege()} p={[0.2, 0, 0]} s={[0.22, 0.2, 0.2]} />
    <Pc g={bola(32)} m={mBrilha("unha", "#F6F1E8", 0.25)} p={[0.24, 0.14, 0]} s={[0.26, 0.07, 0.17]} />
    <mesh geometry={bola(32)} material={aroPerola()} position={[0.24, 0.14, 0]} scale={[0.265, 0.075, 0.175]} renderOrder={4} />
  </group>
);

// ---------- gotas, risco, anel, raios ----------
const mGota = () => mat("ol-gota", () => new THREE.MeshPhysicalMaterial({ color: CEU, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(CEU_S), emissiveIntensity: 0.35, transparent: true, opacity: 0.92 }));
export const Gota: React.FC<{ p: Vec3; s?: number; alonga?: number }> = ({ p, s = 1, alonga = 0 }) => s <= 0.01 ? null : (
  <group position={p} scale={s}><Pc g={bola(24)} m={mGota()} s={[0.075, 0.09 + 0.06 * alonga, 0.075]} sombra={false} /><mesh geometry={bola(20)} material={aro(1.6, 0.9, CEU_L)} scale={[0.077, 0.092 + 0.06 * alonga, 0.077]} renderOrder={6} /></group>
);
/** ponto da superfície do olho (raio 1,03) em longitude/latitude (rad; lon 0, lat 0 = frente) */
export const naEsfera = (lon: number, lat: number, r = 1.04): Vec3 => [r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.cos(lon)];
/** fita de contas brilhantes ao longo de uma curva (risco coral, rastro de luz) até a fração `ate` */
export const Fita: React.FC<{ pts: (u: number) => Vec3; ate: number; de?: number; n?: number; r?: number; c?: string; halo?: number }> = ({ pts, ate, de = 0, n = 70, r = 0.022, c = CORAL, halo = 2.4 }) => { if (ate - de <= 0.002) return null;
  const f = (esc: number) => (i: number, o: THREE.Object3D) => { const u = mix(de, ate, i / (n - 1)), q = pts(u); o.position.set(q[0], q[1], q[2]); o.scale.setScalar(r * esc); };
  return (<><Inst g={bola(10)} m={mBrilha(`fita${c}`, c, 0.9)} n={n} sombra={false} ordem={15} f={f(1)} /><Inst g={bola(8)} m={mat(`ol-fitaH${c}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending }))} n={n} sombra={false} ordem={16} f={f(halo)} /></>); };
/** anel pérola (arco de 0 a `arco` rad) de raio R, no plano XY local */
export const Anel: React.FC<{ R: number; arco: number; tubo?: number; c?: string }> = ({ R, arco, tubo = 0.014, c = PEROLA }) => arco <= 0.01 ? null : (
  <mesh geometry={G(`ol-anel${R}_${tubo}_${qz(arco, 60)}`, () => new THREE.TorusGeometry(R, tubo, 8, 96, Math.min(2 * PI, qz(arco, 60))))} material={mBrilha(`anel${c}`, c, 1.1)} renderOrder={15} rotation={[0, 0, PI / 2]} />
);
/** raio de luz manteiga: um feixe fino de a até a+(b−a)·k */
export const Raio: React.FC<{ a: Vec3; b: Vec3; k: number; r?: number; c?: string }> = ({ a, b, k, r = 0.012, c = MANT }) => k <= 0.01 ? null : (
  <Seg a={a} b={[mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]} r={r} m={mat(`ol-raio${c}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }))} junta={false} sombra={false} />
);
export { liso };
