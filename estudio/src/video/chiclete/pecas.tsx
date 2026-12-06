// Peças do Short "chiclete": corte anatômico em bege/ocre translúcido sobre fundo escuro-quente com fumaça fina.
// ROSA-CHICLETE é RESERVADA ao chiclete; AMARELO-LIMÃO ao ácido do estômago; CORAL só nos alertas (L15–L17).
// Unidade ≈ 1 cm. Tudo em Three.js via @remotion/three (nada de Blender).
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaM, G, Inst, Pc, Seg, bola, casca, cascaI, cil, cx, liso, mat, pinta, type Pov } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";
import { aro, sm, std, vidro } from "../pulmoes/base";

export const ROSA = "#FF5C9E", ROSA_L = "#FFA6CB", ROSA_S = "#C93577"; // RESERVADA: só o chiclete
export const LIMA = "#DDF03A", LIMA_L = "#F3FF94", LIMA_S = "#A4B81C"; // RESERVADA: só o ácido
export const CORAL = "#FF6B57", CORAL_S = "#D9432F"; // só alertas (L15–L17)
export const TEC = "#EBCFA0", TEC_L = "#F8E8C6", TEC_S = "#C79A5E", MUSC = "#B98450", CREME = "#F6ECD2", FUNDO = "#2A1B12", MILHO = "#EBDDA0", PAO = "#D8B079";

// ---------- cena base: fundo escuro-quente com fumaça fina ----------
const texFundo = () => pinta("ch-fundo", 1024, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#3A281B"); gr.addColorStop(0.5, "#2E1F15"); gr.addColorStop(1, "#1E130C"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) { const x = r() * 1024, y = r() * 1024, q = 90 + r() * 240, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, i % 4 ? `rgba(150,112,78,${0.1 + r() * 0.14})` : "rgba(18,10,6,0.35)"); rg.addColorStop(1, "rgba(60,40,28,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
});
export const SOL_C: Vec3 = [-0.45, 0.62, 0.64];
export type CenaCP = { pov: Pov; t?: number; sol?: Vec3; area?: number; alvo?: Vec3; amb?: number; dir?: number; sobre?: React.ReactNode; children?: React.ReactNode };
export const CenaC: React.FC<CenaCP> = ({ pov, t = 0, sol = SOL_C, area = 40, alvo = [0, 0, 0], amb = 0.7, dir = 1.0, sobre, children }) => (
  <CenaM pov={pov} sol={sol} alvo={alvo} area={area} dist={area * 3} amb={amb} dir={dir} fundo={FUNDO} sobre={sobre}>
    <directionalLight position={[70, 30, -90]} intensity={Math.PI * 0.3} color="#FFDCA8" />
    <directionalLight position={[40, -60, 120]} intensity={Math.PI * 0.12} color="#FFF1D6" />
    <mesh geometry={G("ch-ceu", () => new THREE.SphereGeometry(2600, 32, 20))} material={mat("ch-ceuM", () => new THREE.MeshBasicMaterial({ map: texFundo(), side: THREE.BackSide, depthWrite: false }))} position={pov.p} rotation={[0.04 * Math.sin(t * 0.4), t * 0.035 - (pov.yaw ?? 0) * 0.3, 0]} renderOrder={-10} />
    {children}
  </CenaM>
);
/** fumaça fina atrás do tubo: bolhas enormes quase transparentes derivando devagar */
const texFumo = () => pinta("ch-fumoT", 128, 128, (g) => { const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.45, "rgba(255,255,255,0.45)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); });
export const Fumaca: React.FC<{ t: number; c?: Vec3; raio?: number; n?: number; s?: number }> = ({ t, c = [0, 0, -40], raio = 40, n = 14, s = 1 }) => (
  <Inst g={G("ch-fumoG", () => new THREE.PlaneGeometry(2, 2))} m={mat("ch-fumo2", () => new THREE.MeshBasicMaterial({ color: "#C49A6C", map: texFumo(), transparent: true, opacity: 0.17, depthWrite: false }))} n={n} sombra={false} ordem={-5} f={(i, o) => { o.position.set(c[0] + (hash(i, 51) - 0.5) * 2 * raio + 3 * Math.sin(t * 0.5 + i), c[1] + (hash(i, 52) - 0.5) * 3 * raio + ((t * (1.5 + hash(i, 55) * 2)) % 8), c[2] - hash(i, 53) * raio * 0.6); o.scale.set(s * (8 + 14 * hash(i, 54)), s * (12 + 20 * hash(i, 56)), 1); }} />
);

// ---------- materiais de tecido ----------
const texTec = () => pinta("ch-tec2", 512, 512, (g, r) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512);
  // manchas macias de mucosa (sem linha reta: nada que lembre madeira)
  for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 512, q = 30 + r() * 90, rg = g.createRadialGradient(x, y, 0, x, y, q), e = r() > 0.4; rg.addColorStop(0, e ? `rgba(188,134,78,${0.1 + r() * 0.12})` : `rgba(255,252,240,${0.3 + r() * 0.3})`); rg.addColorStop(1, e ? "rgba(188,134,78,0)" : "rgba(255,252,240,0)"); g.fillStyle = rg; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.setTransform(1, 0, 0, 1, ox, oy); g.fillRect(x - q, y - q, 2 * q, 2 * q); } g.setTransform(1, 0, 0, 1, 0, 0); }
  // pregas longitudinais onduladas: sombra larga e macia + fio de brilho ao lado
  for (let i = 0; i < 7; i++) { const x0 = (i + 0.5) * (512 / 7) + (r() - 0.5) * 20, am = 8 + r() * 10, fa = r() * 6.28, nw = 1 + Math.floor(r() * 2); const linha = (dx: number) => { g.beginPath(); for (let y = -8; y <= 520; y += 8) { const x = x0 + dx + am * Math.sin((y / 512) * 6.283 * nw + fa); if (y < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); };
    g.lineCap = "round"; g.strokeStyle = "rgba(170,112,60,0.07)"; g.lineWidth = 26; linha(0); g.strokeStyle = "rgba(160,104,56,0.1)"; g.lineWidth = 10; linha(0); g.strokeStyle = "rgba(255,253,244,0.55)"; g.lineWidth = 3; linha(11); }
  // capilares finos, ramificados (ocre-escuro, nunca rosa)
  for (let i = 0; i < 9; i++) { let x = r() * 512, y = r() * 512, a = r() * 6.28; g.strokeStyle = `rgba(146,88,44,${0.16 + r() * 0.14})`; g.lineWidth = 1.2 + r(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 22; y += Math.sin(a) * 22; g.lineTo(x, y); } g.stroke(); }
  // poros e brilhos de umidade
  for (let i = 0; i < 380; i++) { const x = r() * 512, y = r() * 512, q = 0.8 + r() * 2.6; g.fillStyle = r() > 0.45 ? "rgba(255,255,255,0.55)" : "rgba(150,96,52,0.14)"; g.beginPath(); g.arc(x, y, q, 0, 6.283); g.fill(); }
}, true);
/** tecido úmido (bege/ocre, brilho de mucosa); `rep` repete a textura (em volta, ao longo) */
export const mTec = (k = "a", c: string = TEC, rep: [number, number] = [2, 5], lado: THREE.Side = THREE.DoubleSide, rug = 0.3) => mat(`ch-tec2${k}`, () => { const x = texTec().clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(rep[0], rep[1]); x.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: c, map: x, bumpMap: x, bumpScale: 0.6, roughness: rug, clearcoat: 0.7, clearcoatRoughness: 0.22, side: lado }); });
/** face do corte: mucosa clara por dentro, músculo circular e músculo longitudinal por fora (camadas) */
const texCorte = () => pinta("ch-corte", 128, 256, (g, r) => {
  const faixas: [number, number, string][] = [[0, 22, "#FBEFD2"], [22, 34, "#E2BC86"], [34, 82, "#C28B55"], [82, 90, "#EBD0A0"], [90, 128, "#A8743E"]];
  faixas.forEach(([a, b, c]) => { g.fillStyle = c; g.fillRect(a, 0, b - a, 256); });
  for (let i = 0; i < 70; i++) { g.strokeStyle = "rgba(90,52,24,0.35)"; g.lineWidth = 1.5; const y = r() * 256; g.beginPath(); g.moveTo(36, y); g.lineTo(80, y + (r() - 0.5) * 8); g.stroke(); }
  for (let i = 0; i < 26; i++) { g.strokeStyle = "rgba(70,40,18,0.4)"; g.lineWidth = 2; const x = 92 + r() * 34; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 6, 256); g.stroke(); }
  g.fillStyle = "rgba(60,36,18,0.9)"; g.fillRect(0, 0, 3, 256); g.fillRect(125, 0, 3, 256);
}, true);
const mCorte = (rep: number) => mat(`ch-corteM${rep}`, () => { const x = texCorte().clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(1, rep); x.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: x, roughness: 0.5, side: THREE.DoubleSide }); });
export const mVidro = (k = "t", a0 = 0.1, a1 = 0.6) => vidro(`ch-v${k}`, "#F1D9AE", a0, a1, 2, THREE.DoubleSide);
export const aroC = (pot = 2.6, a = 0.9) => aro(pot, a, "#F6E6C4", THREE.DoubleSide);

// ---------- loft: superfície em volta de uma curva plana (raio livre por ponto e por ângulo) ----------
export type RaioF = (p: THREE.Vector3, v: number, a: number) => number;
const _c: Record<string, THREE.CatmullRomCurve3> = {};
export const curva = (k: string, pts: Vec3[], tens = 0.5) => (_c[k] ??= new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, "catmullrom", tens));
const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _n = new THREE.Vector3(), _b = new THREE.Vector3();
const quadro = (cv: THREE.Curve<THREE.Vector3>, v: number, B: Vec3) => { cv.getPointAt(v, _p); cv.getTangentAt(v, _t); _b.set(B[0], B[1], B[2]); _n.crossVectors(_b, _t).normalize(); };
/** ângulo a: cos → normal no plano da curva, sen → eixo B (para B = +Z e curva no plano XY, sen > 0 é a metade da frente) */
export const useLoft = (cv: THREE.Curve<THREE.Vector3>, n: number, m: number, r: RaioF, a0 = 0, a1 = Math.PI * 2, B: Vec3 = [0, 0, 1], v0 = 0, v1 = 1) => {
  const g = React.useMemo(() => { const x = new THREE.BufferGeometry(), idx: number[] = [], uv = new Float32Array((n + 1) * (m + 1) * 2);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const q = j * (m + 1) + i; uv[q * 2] = i / m; uv[q * 2 + 1] = j / n; if (j < n && i < m) idx.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); }
    x.setAttribute("position", new THREE.BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3)); x.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); x.setIndex(idx); return x; }, [n, m]);
  React.useEffect(() => () => g.dispose(), [g]);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let j = 0; j <= n; j++) { const v = mix(v0, v1, j / n); quadro(cv, v, B); for (let i = 0; i <= m; i++) { const a = mix(a0, a1, i / m), R = r(_p, v, a), cs = Math.cos(a) * R, sn = Math.sin(a) * R; pos.setXYZ(j * (m + 1) + i, _p.x + _n.x * cs + _b.x * sn, _p.y + _n.y * cs + _b.y * sn, _p.z + _n.z * cs + _b.z * sn); } }
  pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
};
const useFita = (cv: THREE.Curve<THREE.Vector3>, n: number, r: RaioF, esp: number, a: number, B: Vec3, v0: number, v1: number) => {
  const g = React.useMemo(() => { const x = new THREE.BufferGeometry(), idx: number[] = [], uv = new Float32Array((n + 1) * 4);
    for (let j = 0; j <= n; j++) { uv[j * 4] = 0; uv[j * 4 + 1] = j / n; uv[j * 4 + 2] = 1; uv[j * 4 + 3] = j / n; if (j < n) idx.push(j * 2, j * 2 + 2, j * 2 + 1, j * 2 + 1, j * 2 + 2, j * 2 + 3); }
    x.setAttribute("position", new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); x.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); x.setIndex(idx); return x; }, [n]);
  React.useEffect(() => () => g.dispose(), [g]);
  const pos = g.attributes.position as THREE.BufferAttribute, cs = Math.cos(a), sn = Math.sin(a);
  for (let j = 0; j <= n; j++) { const v = mix(v0, v1, j / n); quadro(cv, v, B); const R = r(_p, v, a); [R, R + esp].forEach((q, k) => pos.setXYZ(j * 2 + k, _p.x + (_n.x * cs + _b.x * sn) * q, _p.y + (_n.y * cs + _b.y * sn) * q, _p.z + (_n.z * cs + _b.z * sn) * q)); }
  pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
};
export type TuboP = { cv: THREE.Curve<THREE.Vector3>; r: RaioF; n?: number; m?: number; esp?: number; /** corte sagital: só a metade de trás, com as faces do corte à mostra */ corte?: boolean; B?: Vec3; v0?: number; v1?: number; mi?: THREE.Material; rep?: number; casco?: boolean };
/** tubo de tecido: parede interna úmida, casca externa translúcida e (no corte) as faces com as camadas de músculo */
export const Tubo: React.FC<TuboP> = ({ cv, r, n = 90, m = 28, esp = 0.5, corte = true, B = [0, 0, 1], v0 = 0, v1 = 1, mi, rep = 6, casco = true }) => {
  const a0 = corte ? Math.PI : 0, a1 = Math.PI * 2, rE: RaioF = (p, v, a) => r(p, v, a) + esp;
  const gi = useLoft(cv, n, m, r, a0, a1, B, v0, v1), ge = useLoft(cv, n, m, rE, a0, a1, B, v0, v1), f0 = useFita(cv, n, r, esp, Math.PI, B, v0, v1), f1 = useFita(cv, n, r, esp, 0, B, v0, v1);
  return (<group>
    <mesh geometry={gi} material={mi ?? mTec("tubo", TEC, [1, 10])} receiveShadow renderOrder={1} />
    {casco ? <mesh geometry={ge} material={mVidro()} renderOrder={3} /> : null}
    {casco ? <mesh geometry={ge} material={aroC()} renderOrder={4} /> : null}
    {corte ? <><mesh geometry={f0} material={mCorte(rep)} renderOrder={2} /><mesh geometry={f1} material={mCorte(rep)} renderOrder={2} /></> : null}
  </group>);
};

// ---------- o chiclete ----------
const DENTES: Vec3[] = [[-0.5, 0.62, 0.6], [-0.17, 0.72, 0.67], [0.17, 0.72, 0.67], [0.5, 0.62, 0.6]];
const geoChiclete = () => G("ch-goma", () => { const g = new THREE.SphereGeometry(1, 64, 44), p = g.attributes.position as THREE.BufferAttribute, d = DENTES.map((q) => new THREE.Vector3(q[0], q[1], q[2]).normalize()), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let s = 1 + 0.08 * Math.sin(3.1 * v.x + 1.3) * Math.sin(2.7 * v.y + 0.4) + 0.06 * Math.sin(4.3 * v.z + 2.1 * v.x) + 0.035 * Math.sin(7 * v.y + 5 * v.z);
    d.forEach((q) => { const e = v.distanceTo(q); s -= 0.2 * Math.exp(-(e * e) / 0.018); }); const e2 = v.distanceTo(new THREE.Vector3(0.2, -0.5, -0.84).normalize()); s -= 0.14 * Math.exp(-(e2 * e2) / 0.09);
    p.setXYZ(i, v.x * 1.2 * s, v.y * 0.84 * s, v.z * s); }
  g.computeVertexNormals(); return g; });
export const mRosa = (fosco = 0, c: string = ROSA) => mat(`ch-rosa${fosco > 0.5 ? 1 : 0}${c}`, () => new THREE.MeshPhysicalMaterial({ color: fosco > 0.5 ? "#EE86AE" : c, roughness: fosco > 0.5 ? 0.9 : 0.2, clearcoat: fosco > 0.5 ? 0 : 1, clearcoatRoughness: 0.18, emissive: new THREE.Color(ROSA_S), emissiveIntensity: fosco > 0.5 ? 0.16 : 0.34 }));
const mHaloR = (a: number) => mat(`ch-halo${a}`, () => new THREE.MeshBasicMaterial({ color: ROSA, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending }));
/** o chiclete mastigado: rosa brilhante, com marcas de dente; `fosco` = depois de perder sabor e açúcar */
export const Chiclete: React.FC<{ p?: Vec3; s?: number | Vec3; r?: Vec3; fosco?: number; halo?: number; tinta?: number }> = ({ p = [0, 0, 0], s = 1, r = [0, 0, 0], fosco = 0, halo = 0, tinta = 0.045 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={geoChiclete()} material={mRosa(fosco)} castShadow renderOrder={5} />
    {tinta > 0 ? <mesh geometry={geoChiclete()} material={casca(tinta, "#5E1438")} /> : null}
    {halo > 0 ? <mesh geometry={bola(20)} material={mHaloR(0.2)} scale={1.5 + 0.9 * halo} renderOrder={6} /> : null}
  </group>
);
/** fios de saliva: do ponto a até b, com barriga */
export const Saliva: React.FC<{ fios: [Vec3, Vec3][]; r?: number }> = ({ fios, r = 0.05 }) => (<>{fios.map(([a, b], i) => { const mid: Vec3 = [(a[0] + b[0]) / 2 + 0.15 * Math.sin(i * 3), (a[1] + b[1]) / 2 - 0.25, (a[2] + b[2]) / 2 + 0.2]; const m = mat("ch-saliva", () => new THREE.MeshStandardMaterial({ color: "#FFF8E6", roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false })); return <group key={i}><Seg a={a} b={mid} r={r} r2={r * 0.5} m={m} sombra={false} /><Seg a={mid} b={b} r={r * 0.5} r2={r} m={m} sombra={false} /></group>; })}</>);

// ---------- a garganta em corte sagital (origem na bifurcação; y para cima; a frente do corpo é +x) ----------
export const CV_ESO = curva("eso", [[1.8, 22, 0], [1.3, 12, 0], [0.2, 5, 0], [-2.2, -1.5, 0], [-2.7, -8, 0], [-2.7, -30, 0], [-2.7, -80, 0]]);
const CV_TRA = curva("tra", [[2.9, 0.4, 0], [2.9, -12, 0], [2.9, -80, 0]]);
const TAB = Array.from({ length: 400 }, (_, i) => CV_ESO.getPointAt(i / 399));
/** centro do esôfago na altura y */
export const esoEm = (y: number): Vec3 => { let k = 0; while (k < 398 && TAB[k + 1].y > y) k++; const a = TAB[k], b = TAB[Math.min(399, k + 1)], u = c01((a.y - y) / Math.max(1e-6, a.y - b.y)); return [mix(a.x, b.x, u), y, 0]; };
/** raio do esôfago: faringe larga em cima, tubo colapsado embaixo, barriga em volta do chiclete (yg) e anel de aperto logo atrás */
export const rEso = (yg: number, aperto = 1, rg = 2.0, onda = -999): RaioF => (p) => { const base = mix(1.25, 3.5, sm(-2.5, 5, p.y)), d = (p.y - yg) / (rg * 1.15), a = (p.y - (yg + rg * 1.55)) / 1.25, o = (p.y - onda) / 1.6;
  return Math.max(0.32, base + Math.max(0, rg + 0.1 - base) * Math.exp(-d * d) - aperto * 0.8 * base * Math.exp(-a * a) * sm(6, 0, p.y) - 0.7 * base * Math.exp(-o * o)); };
export type GargantaP = { yg: number; fecha: number; aperto?: number; t?: number; chiclete?: boolean; giro?: number; saliva?: boolean; onda?: number; v1?: number; ar?: number; semX?: boolean };
export const Garganta: React.FC<GargantaP> = ({ yg, fecha, aperto = 1, t = 0, chiclete = true, giro = 0, saliva = true, onda = -999, v1 = 0.62 }) => {
  const g = esoEm(yg), r = rEso(yg, aperto, 2.0, onda), mE = std("ch-epi", "#F0D6A6", 0.35), K = casca(0.07, "#4A2E16");
  return (<group>
    <Tubo cv={CV_ESO} r={r} n={150} m={30} esp={0.62} v1={v1} rep={14} />
    <Tubo cv={CV_TRA} r={(p) => 2.0 - 0.2 * Math.abs(Math.cos(((p.y + 1.4) * Math.PI) / 1.75)) ** 8} n={230} m={24} esp={0.45} v1={v1 * 0.98} mi={mTec("tra", "#F3E2BE", [1, 8])} rep={14} />
    {/* anéis de cartilagem da traqueia (em C, por trás) */}
    <Inst g={G("ch-anel", () => new THREE.TorusGeometry(2.28, 0.3, 10, 28, Math.PI))} m={std("ch-cart", "#FBF3DC", 0.45)} k={cascaI(0.05, "#4A2E16")} n={28} sombra={false} f={(i, o) => { o.position.set(2.9, -1.4 - i * 1.75, 0); o.rotation.set(-Math.PI / 2, 0, 0); }} />
    {/* a tampinha (epiglote): folha presa na frente da entrada da traqueia; fecha = 1 → dobrada sobre a traqueia */}
    <group position={[4.9, 1.5, 0]} rotation={[0, 0, mix(0.2, 1.72, fecha)]}><Pc g={bola(28)} m={mE} k={K} p={[0, 2.25, 0]} s={[0.5, 2.35, 1.9]} /><Pc g={bola(16)} m={mE} k={K} p={[0, 0.1, 0]} s={[0.7, 0.7, 1.5]} /></group>
    {/* base da língua (na frente, em cima) e a coluna (atrás): dão profundidade ao corte */}
    <Pc g={bola(32)} m={mTec("lingua", "#DDB57E", [2, 2], THREE.FrontSide, 0.42)} k={K} p={[9.2, 8.6, -0.4]} s={[4.4, 7.4, 3.2]} sombra={false} />
    <Inst g={cx(2.3, 2.1, 3)} m={mat("ch-vert", () => new THREE.MeshStandardMaterial({ color: "#F4E8CC", roughness: 0.6, transparent: true, opacity: 0.55 }))} k={cascaI(0.05, "#4A2E16")} n={30} sombra={false} f={(i, o) => { o.position.set(-7.2 + 0.25 * Math.sin(i * 0.5), 14 - i * 2.75, -1.2); o.rotation.set(0, 0, 0.04 * Math.sin(i)); }} />
    {chiclete ? <Chiclete p={[g[0], g[1], 0.15]} s={[1.72, 1.9, 1.72]} r={[0.25 * Math.sin(t * 2.2) + giro, giro * 0.6 + 0.3, -0.25 + 0.2 * Math.sin(t * 3.1)]} /> : null}
    {chiclete && saliva ? <Saliva fios={[[[g[0] - 0.9, g[1] + 1.2, 0.5], [g[0] - 1.25 + 0.2 * Math.sin(t * 5), g[1] + 4.6, 0.1]], [[g[0] + 0.7, g[1] + 1.3, 0.6], [g[0] + 1.0, g[1] + 5.4, 0.2]], [[g[0], g[1] + 1.5, 0.9], [g[0] - 0.2, g[1] + 6.4, 0.3]], [[g[0] + 1.2, g[1] + 0.7, 0.4], [g[0] + 1.45, g[1] + 3.6, 0]]]} /> : null}
  </group>);
};
/** seta de ar (creme) entrando por cima e o X escuro que a barra */
export const SetaAr: React.FC<{ a: Vec3; b: Vec3; x?: number; r?: number }> = ({ a, b, x = 0, r = 0.45 }) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), m = mat("ch-ar", () => new THREE.MeshStandardMaterial({ color: "#FFF8E4", roughness: 0.4, emissive: new THREE.Color("#FFF8E4"), emissiveIntensity: 0.35 })), K = casca(0.07, "#4A2E16");
  return (<group>
    <Seg a={a} b={[b[0] - d.x * r * 3, b[1] - d.y * r * 3, b[2] - d.z * r * 3]} r={r} m={m} k={K} sombra={false} />
    <group position={[b[0] - d.x * r * 3, b[1] - d.y * r * 3, b[2] - d.z * r * 3]} quaternion={q}><Pc g={G("ch-cone", () => new THREE.ConeGeometry(1, 1, 24))} m={m} k={K} p={[0, r * 1.5, 0]} s={[r * 2.4, r * 3, r * 2.4]} sombra={false} /></group>
    {x > 0.01 ? <group position={[b[0], b[1] + 0.2, b[2] + 1.6]} scale={c01(x) * (1 + 0.5 * (1 - c01(x)))}>{[-1, 1].map((l) => <Pc key={l} g={cx(3.4, 0.7, 0.5)} m={std("ch-x", N.tinta, 0.5)} k={casca(0.1, CREME)} r={[0, 0, l * 0.785]} sombra={false} />)}</group> : null}
    {L < 0 ? null : null}
  </group>); };

// ---------- o corpo: silhueta transparente de lado, sem rosto, com o trato dentro ----------
type Ch = [number, number, number, number];
const SEC: Ch[] = [[76, 1, 0.4, 0.4], [73.5, 1, 5.2, 4.8], [67, 1.3, 8.7, 7.5], [60.5, 1.6, 8.3, 7.1], [55, 1.4, 6.0, 5.6], [51, 0.4, 4.5, 4.6], [47.5, 0, 5.0, 6.0], [43, 0, 8.0, 15.5], [36, 0.5, 10.5, 17.5], [20, 1, 11.4, 16], [0, 1.6, 10.8, 14.4], [-14, 1.6, 11.3, 15], [-30, 0.5, 11, 16.6], [-44, -0.6, 10.6, 16], [-56, 0, 9, 15], [-72, 0.6, 7.8, 13.5], [-104, 0.8, 6, 11.5]];
const SEC_C: Ch[] = [[79, 1, 0.4, 0.4], [76, 1, 7.2, 6.6], [68, 1.5, 11.4, 9.8], [59.5, 1.7, 10.8, 9.2], [53.5, 1.4, 7.2, 6.8], [50, 0.4, 4.8, 5], [47.5, 0, 5.2, 6.2], [43, 0, 7.6, 13.5], [36, 0.5, 10.2, 15.5], [20, 1.2, 11.6, 15], [0, 2.2, 12, 14.4], [-14, 2.2, 12, 15], [-30, 0.5, 11, 15.6], [-44, -0.6, 10.2, 15], [-56, 0, 9, 14], [-72, 0.6, 8, 13], [-104, 0.8, 6.4, 11.5]];
const geoCorpo = (cr = false) => G(cr ? "ch-corpoC" : "ch-corpo", () => { const SECS = cr ? SEC_C : SEC, secEm = (y: number): [number, number, number] => { for (let i = 0; i < SECS.length - 1; i++) { const a = SECS[i], b = SECS[i + 1]; if (y >= b[0]) { const k = sm(a[0], b[0], y); return [mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)]; } } const u = SECS[SECS.length - 1]; return [u[1], u[2], u[3]]; }; const NU = 56, NV = 130, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NV; j++) { const y = mix(cr ? 79 : 76, -104, j / NV), [c, dx, dz] = secEm(y); for (let i = 0; i <= NU; i++) { const a = (i / NU) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a), e = y < 46 ? 2.6 : 2; pos.push(c + Math.sign(cs) * Math.abs(cs) ** (2 / e) * dx, y, Math.sign(sn) * Math.abs(sn) ** (2 / e) * dz); if (j < NV && i < NU) { const p = j * (NU + 1) + i, q = p + NU + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; });
/** o caminho inteiro: boca → faringe → esôfago → estômago → delgado (zigue-zague) → grosso (moldura) → saída */
export const TRATO = curva("trato", [[8.6, 59, 0], [4, 58.4, 0], [0.8, 55, 0], [-0.8, 47, 0], [-1.4, 30, 0], [-1, 14, 0], [1, 8.5, 0], [4.6, 5, 0], [5.6, -0.5, 0], [3.2, -4.6, 0], [0, -7.5, 0], [-1.4, -12, 0], [1, -16.5, 1.5], [6.8, -18.5, 1.5], [0, -21, 1.5], [6.8, -23.5, 1.5], [0, -26, 1.5], [6.6, -28.5, 1.5], [9.6, -31.5, 0], [10, -22, -1], [9, -13.5, -1.5], [2, -12.5, -2.5], [-4.6, -14.5, -1.5], [-5, -30, -1], [-4.4, -42, 0], [-5.6, -52, 0]], 0.5);
export const uPerto = (q: [number, number]) => { let b = 0, d = 1e9; for (let i = 0; i <= 600; i++) { const p = TRATO.getPointAt(i / 600), e = Math.hypot(p.x - q[0], p.y - q[1]); if (e < d) { d = e; b = i / 600; } } return b; };
export const U = { boca: 0, garganta: uPerto([0.8, 55]), peito: uPerto([-1.4, 30]), cardia: uPerto([1, 8.5]), estomago: uPerto([5.6, -0.5]), piloro: uPerto([0, -7.5]), delgado: uPerto([0, -21]), grosso: uPerto([10, -22]), reto: uPerto([-5, -30]), fim: 1 };
export const tratoEm = (u: number): Vec3 => { const p = TRATO.getPointAt(c01(u)); return [p.x, p.y, p.z]; };
const geoTrato = () => G("ch-tratoG", () => new THREE.TubeGeometry(TRATO, 520, 1.05, 12, false));
export type CorpoP = { u?: number; t?: number; linha?: number; metro?: number; vidroA?: number; ponto?: number; crianca?: boolean };
/** silhueta lateral (sem rosto) + trato; `u` = onde está o chiclete (ponto rosa); `linha` = quanto do caminho tracejado rosa já se desenhou */
export const Corpo: React.FC<CorpoP> = ({ u = -1, t = 0, linha = 0, metro = 0, vidroA = 0.07, ponto = 1.7, crianca = false }) => {
  const g = u >= 0 ? tratoEm(u) : null;
  return (<group>
    <group><mesh geometry={geoCorpo(crianca)} material={vidro(`ch-corpo${vidroA}`, "#F1DDB8", vidroA, 0.55, 1.8, THREE.DoubleSide)} renderOrder={8} /><mesh geometry={geoCorpo(crianca)} material={aroC(2.4, 0.95)} renderOrder={9} /></group>
    <mesh geometry={geoTrato()} material={metro > 0.5 ? std("ch-trilho", "#F3E3BE", 0.5) : mat("ch-tratoM", () => new THREE.MeshStandardMaterial({ color: TEC, roughness: 0.4, transparent: true, opacity: 0.82 }))} renderOrder={2} />
    {metro > 0.5 ? null : <mesh geometry={geoTrato()} material={casca(0.16, "#4A2E16")} />}
    {/* o estômago: bolsa em J */}
    <Pc g={bola(28)} m={mat("ch-estoW", () => new THREE.MeshStandardMaterial({ color: "#E6C48C", roughness: 0.4, transparent: true, opacity: metro > 0.5 ? 0.35 : 0.85 }))} k={casca(0.14, "#4A2E16")} p={[4.6, 1.4, 0]} r={[0, 0, 0.5]} s={[4.4, 6.6, 3.6]} sombra={false} ordem={3} />
    {linha > 0 ? <Inst g={G("ch-traco", () => new THREE.CapsuleGeometry(0.42, 1.3, 4, 10))} m={mat("ch-tracoM", () => new THREE.MeshBasicMaterial({ color: ROSA }))} n={74} sombra={false} ordem={12} f={(i, o) => { const v = U.garganta + (1 - U.garganta) * (i / 73); if (i / 73 > linha) { o.scale.setScalar(0); return; } const p = TRATO.getPointAt(v), d = TRATO.getTangentAt(v); o.position.set(p.x, p.y, p.z + 1.8); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); }} /> : null}
    {g ? <Chiclete p={[g[0], g[1], g[2] + (metro > 0.5 ? 0 : 0.4)]} s={ponto} halo={1 + 0.3 * Math.sin(t * 6)} r={[0, t * 1.2, 0.3]} tinta={0.06} /> : null}
  </group>);
};

// ---------- estômago por dentro: paredes em ondas, mar de ácido amarelo-limão ----------
const geoEstomago = () => G("ch-esto", () => { const g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), s = 1 - 0.07 * Math.abs(Math.sin(a * 7 + y * 3)) ** 1.5 - 0.03 * Math.sin(y * 16 + a * 3); p.setXYZ(i, x * s, y * s, z * s); } g.computeVertexNormals(); return g; });
export const R_EST = 16;
export type EstomagoP = { t: number; nivel?: number; amassa?: number; bolhas?: number; children?: React.ReactNode };
export const Estomago: React.FC<EstomagoP> = ({ t, nivel = -4, amassa = 0, bolhas = 1, children }) => {
  const g = React.useMemo(() => { const x = new THREE.PlaneGeometry(80, 80, 70, 70); x.rotateX(-Math.PI / 2); return x; }, []);
  React.useEffect(() => () => g.dispose(), [g]);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.32 * Math.sin(x * 0.5 + t * 2.6) + 0.24 * Math.sin(z * 0.62 - t * 2.1 + x * 0.2) + 0.14 * Math.sin((x + z) * 1.1 + t * 3.4)); }
  p.needsUpdate = true; g.computeVertexNormals();
  const w = 0.07 * amassa;
  return (<group>
    <mesh geometry={geoEstomago()} material={mTec("esto", "#E9C794", [8, 5], THREE.BackSide, 0.36)} scale={[R_EST * 1.45 * (1 + w * Math.sin(t * 5)), R_EST * (1 - w * Math.sin(t * 5 + 1)), R_EST * 1.15 * (1 + w * Math.sin(t * 5 + 2.4))]} rotation={[0, 0.3 * amassa * Math.sin(t * 2.2), 0]} renderOrder={0} />
    <mesh geometry={g} material={mat("ch-acido", () => new THREE.MeshStandardMaterial({ color: LIMA, roughness: 0.16, emissive: new THREE.Color(LIMA_S), emissiveIntensity: 0.55, transparent: true, opacity: 0.93 }))} position={[0, nivel, 0]} renderOrder={2} receiveShadow />
    <Inst g={bola(12)} m={mat("ch-bolha", () => new THREE.MeshStandardMaterial({ color: LIMA_L, roughness: 0.1, emissive: new THREE.Color(LIMA), emissiveIntensity: 0.5, transparent: true, opacity: 0.8 }))} n={60} sombra={false} ordem={3} f={(i, o) => { const f = ((t * (0.35 + 0.5 * hash(i, 2)) + hash(i, 3)) % 1 + 1) % 1; if (hash(i, 9) > bolhas) { o.scale.setScalar(0); return; } o.position.set((hash(i, 4) - 0.5) * 30, nivel + 0.25 + 0.9 * f * f, (hash(i, 5) - 0.5) * 26); o.scale.setScalar((0.18 + 0.5 * hash(i, 6)) * Math.sin(Math.PI * Math.min(1, f * 1.15))); }} />
    {children}
  </group>);
};
/** válvula em íris/pétalas (cárdia e piloro): n pétalas presas na borda; abre 0..1 */
export const Iris: React.FC<{ p: Vec3; r?: Vec3; raio?: number; abre: number; n?: number; lado?: number }> = ({ p, r = [0, 0, 0], raio = 3, abre, n = 7, lado = 1 }) => (
  <group position={p} rotation={r}>
    <Pc g={G("ch-irisA", () => new THREE.TorusGeometry(1, 0.2, 14, 44))} m={std("ch-iris", "#D9AE74", 0.4)} k={casca(0.035, "#4A2E16")} s={raio} sombra={false} />
    {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return (<group key={i} rotation={[0, 0, a]}><group position={[raio * 0.98, 0, 0]} rotation={[0, 1.25 * abre * lado, 0]}><Pc g={G(`ch-petala${n}`, () => { const s = new THREE.Shape(), h = Math.tan(Math.PI / n) * 1.12; s.moveTo(0, -h); s.quadraticCurveTo(-0.6, -h * 0.5, -1.04, 0); s.quadraticCurveTo(-0.6, h * 0.5, 0, h); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); })} m={mat("ch-petM", () => new THREE.MeshPhysicalMaterial({ color: "#E6BE86", roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, side: THREE.DoubleSide }))} k={casca(0.02, "#4A2E16")} s={raio} sombra={false} /></group></group>); })}
    <mesh geometry={G("ch-irisF", () => new THREE.CircleGeometry(1, 40))} material={liso("#170D07")} scale={raio * 0.98} position={[0, 0, -0.5]} />
  </group>
);

// ---------- túnel do intestino por dentro (dobras + vilosidades) ----------
export const CV_INT = curva("int", [[0, 0, 40], [0, 0, 0], [0.5, 0, -40], [3, 0, -80], [14, 0, -112], [34, 0, -128], [70, 0, -134]], 0.5);
export const intEm = (v: number): Vec3 => { const p = CV_INT.getPointAt(c01(v)); return [p.x, p.y, p.z]; };
export const R_INT = 4.2;
export const rInt = (onda = -9, amp = 0.16): RaioF => (_p, v, a) => R_INT * (1 - 0.13 * Math.abs(Math.sin(v * 120)) ** 3 - amp * Math.exp(-(((v - onda) / 0.035) ** 2)) + 0.03 * Math.sin(a * 5 + v * 40));
export const Tunel: React.FC<{ t: number; onda?: number; graos?: number; vg?: number; v0?: number; v1?: number }> = ({ t, onda = -9, graos = 0, vg = 0.3, v0 = 0, v1 = 1 }) => {
  const g = useLoft(CV_INT, 150, 40, rInt(onda), 0, Math.PI * 2, [0, 1, 0], v0, v1), v3 = React.useMemo(() => new THREE.Vector3(), []), tg = React.useMemo(() => new THREE.Vector3(), []);
  return (<group>
    <mesh geometry={g} material={mTec("int", "#E7C28A", [10, 24], THREE.DoubleSide, 0.38)} renderOrder={0} />
    {/* vilosidades: dedinhos de tecido na parede */}
    <Inst g={G("ch-vilo", () => new THREE.CapsuleGeometry(0.14, 0.55, 3, 8))} m={std("ch-viloM", "#F3D9A8", 0.4)} n={1500} sombra={false} f={(i, o) => { const v = mix(v0, v1, hash(i, 1)), a = hash(i, 2) * 6.283; CV_INT.getPointAt(v, v3); CV_INT.getTangentAt(v, tg); const nx = tg.z, nz = -tg.x, R = R_INT * (1 - 0.13 * Math.abs(Math.sin(v * 120)) ** 3) - 0.3; o.position.set(v3.x + nx * Math.cos(a) * R, v3.y + Math.sin(a) * R, v3.z + nz * Math.cos(a) * R); o.lookAt(v3.x, v3.y, v3.z); o.rotateX(Math.PI / 2); o.rotateZ(0.25 * Math.sin(t * 3 + i)); o.scale.setScalar(0.8 + 0.9 * hash(i, 3)); }} />
    {graos > 0 ? <Inst g={G("ch-graoG", () => { const g = new THREE.SphereGeometry(1, 20, 14), q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), n = 1 + 0.12 * Math.sin(x * 5 + y * 3) * Math.sin(z * 4 + 1); q.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; })} m={std("ch-grao2", "#BE9052", 0.6)} k={cascaI(0.035, "#4A2E16")} n={30} f={(i, o) => { if (i / 30 > graos) { o.scale.setScalar(0); return; } const v = vg - 0.012 + hash(i, 7) * 0.085, a = hash(i, 8) * 6.283 + t * 0.5 * (hash(i, 14) - 0.5), R = 1.7 + 1.5 * hash(i, 9); CV_INT.getPointAt(c01(v), v3); CV_INT.getTangentAt(c01(v), tg); o.position.set(v3.x + tg.z * Math.cos(a) * R, v3.y - 0.9 + Math.sin(a) * R * 0.8 + 0.12 * Math.sin(t * 4 + i), v3.z - tg.x * Math.cos(a) * R); o.rotation.set(t * (1 + hash(i, 10)), i, t * 0.7); o.scale.set(0.3 + 0.3 * hash(i, 11), 0.22 + 0.2 * hash(i, 12), 0.28 + 0.26 * hash(i, 13)); }} /> : null}
  </group>);
};
/** casca de milho: película amarelo-pálido, inteira */
export const Milho: React.FC<{ p?: Vec3; s?: number; r?: Vec3 }> = ({ p = [0, 0, 0], s = 1, r = [0, 0, 0] }) => (
  <group position={p} rotation={r} scale={s}>
    <Pc g={G("ch-milho", () => { const g = new THREE.SphereGeometry(1, 36, 28), q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 1 - 0.38 * sm(0.1, -1, y); q.setXYZ(i, x * 0.95 * k, y * 1.2 + 0.08 * Math.sin(x * 4), z * 0.5 * k * (1 - 0.25 * Math.exp(-(x * x + (y - 0.5) ** 2) * 5) * Math.sign(z))); } g.computeVertexNormals(); return g; })} m={mat("ch-milhoM", () => new THREE.MeshPhysicalMaterial({ color: MILHO, roughness: 0.3, clearcoat: 0.6, emissive: new THREE.Color("#B9A560"), emissiveIntensity: 0.18 }))} k={casca(0.045, "#4A2E16")} />
    <Pc g={bola(12)} m={std("ch-milhoP", "#F7F0D2", 0.5)} p={[0, -1.05, 0]} s={[0.3, 0.22, 0.2]} sombra={false} />
  </group>
);
/** pedaço de pão que se desmancha (k 0 → 1) */
export const Pao: React.FC<{ p?: Vec3; s?: number; k?: number; t?: number }> = ({ p = [0, 0, 0], s = 1, k = 0, t = 0 }) => (
  <group position={p} scale={s}>
    {k < 0.98 ? <Pc g={G("ch-pao", () => { const g = new THREE.SphereGeometry(1, 30, 22), q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), e = 3.2, f = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / e), n = 1 + 0.06 * Math.sin(x * 9 + y * 7) * Math.sin(z * 8); q.setXYZ(i, f(x) * 1.35 * n, f(y) * 0.95 * n, f(z) * 1.1 * n); } g.computeVertexNormals(); return g; })} m={std("ch-paoM", PAO, 0.85)} k={casca(0.05, "#4A2E16")} s={(1 - k) ** 0.7} r={[0.2 * Math.sin(t * 2), 0.4, 0.15 * Math.sin(t * 1.7)]} /> : null}
    {k > 0.02 ? <Inst g={bola(8)} m={std("ch-farelo", "#E6C691", 0.9)} n={70} sombra={false} f={(i, o) => { const a = hash(i, 21) * 6.283, b = (hash(i, 22) - 0.5) * 2, d = (0.6 + 2.6 * hash(i, 23)) * k; o.position.set(Math.cos(a) * d * 1.3, b * 0.5 - 0.5 * k + 0.2 * Math.sin(t * 3 + i), Math.sin(a) * d); o.scale.setScalar((0.1 + 0.2 * hash(i, 24)) * Math.sin(Math.PI * c01(k * 1.02)) ** 0.6 * (1 - 0.9 * c01((k - 0.6) / 0.4))); }} /> : null}
  </group>
);

// ---------- L07–L08: borracha, tesourinhas, cristais, sabor ----------
const geoFios = () => G("ch-fios2", () => Array.from({ length: 26 }, (_, i) => { const pts: THREE.Vector3[] = []; let x = (hash(i, 1) - 0.5) * 13, y = (hash(i, 2) - 0.5) * 20, z = (hash(i, 3) - 0.5) * 7, a = hash(i, 4) * 6.283, e = (hash(i, 5) - 0.5) * 1.2;
  for (let k = 0; k < 16; k++) { pts.push(new THREE.Vector3(x, y, z)); a += (hash(i, 10 + k) - 0.5) * 2.4; e += (hash(i, 40 + k) - 0.5) * 1.2; e *= 0.8; x += Math.cos(a) * Math.cos(e) * 2.5; y += Math.sin(a) * Math.cos(e) * 2.5; z += Math.sin(e) * 2.5; x *= 0.94; y *= 0.96; z *= 0.9; }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5), 150, 0.46 + 0.16 * hash(i, 77), 12, false); }) as unknown as THREE.BufferGeometry) as unknown as THREE.TubeGeometry[];
/** macro do núcleo: fios longos de borracha sintética, emaranhados como macarrão */
export const Fios: React.FC<{ t: number }> = ({ t }) => (<group rotation={[0.1 * Math.sin(t * 0.8), t * 0.25, 0.05 * Math.sin(t)]}>{geoFios().map((g, i) => <Pc key={i} g={g} m={mRosa(0, [ROSA, ROSA_L, "#FF7FB3", ROSA_S][i % 4])} k={casca(0.07, "#5E1438")} p={[0, 0.4 * Math.sin(t * 1.3 + i), 0]} sombra={i % 2 === 0} />)}</group>);
const CV_RETA = new THREE.LineCurve3(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 0, 0));
/** fio de borracha entre dois nacos: `L` = meia distância; afina no meio quando estica */
export const Elastico: React.FC<{ L: number; t?: number; y?: number; corta?: number }> = ({ L, t = 0, y = 0 }) => {
  const g = useLoft(CV_RETA, 40, 16, (_p, v) => 0.25 + (1.05 - Math.min(0.85, L * 0.075)) * (Math.abs(v - 0.5) * 2) ** 2.2, 0, Math.PI * 2, [0, 0, 1]);
  return (<group position={[0, y, 0]}>
    <mesh geometry={g} material={mRosa()} scale={[L, 1, 1]} castShadow />
    {[-1, 1].map((l) => <Chiclete key={l} p={[l * (L + 0.7), 0, 0]} s={1.25} r={[l * 0.4 + 0.1 * Math.sin(t * 3), l * 0.9, 0.3 * l]} />)}
  </group>);
};
/** enzima: tesourinha translúcida (abre 0..1) */
export const Tesoura: React.FC<{ p: Vec3; r?: Vec3; abre: number; s?: number }> = ({ p, r = [0, 0, 0], abre, s = 1 }) => { const m = mat("ch-tes", () => new THREE.MeshStandardMaterial({ color: "#FFF6DE", roughness: 0.2, transparent: true, opacity: 0.62, depthWrite: false })), K = aroC(1.6, 0.95);
  return (<group position={p} rotation={r} scale={s}>{[-1, 1].map((l) => (<group key={l} rotation={[0, 0, l * (0.12 + 0.42 * abre)]}>
    <Pc g={G("ch-lam", () => { const sh = new THREE.Shape(); sh.moveTo(-0.22, 0); sh.lineTo(0.22, 0); sh.lineTo(0.02, 3.2); sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }); })} m={m} k={K} sombra={false} ordem={7} />
    <Pc g={G("ch-olhal", () => new THREE.TorusGeometry(0.62, 0.16, 10, 28))} m={m} k={K} p={[-l * 0.45, -1.25, 0.06]} sombra={false} ordem={7} /><Pc g={cx(0.3, 1.0, 0.12)} m={m} p={[-l * 0.2, -0.45, 0.06]} r={[0, 0, l * 0.4]} sombra={false} ordem={7} /></group>))}
    <Pc g={bola(10)} m={std("ch-pino", "#D9B880", 0.4)} s={0.16} p={[0, 0, 0.14]} sombra={false} /></group>); };
/** cristais brancos de açúcar que se soltam do ponto c e se desfazem (k 0..1) */
export const Cristais: React.FC<{ c: Vec3; k: number; t: number; n?: number; r?: number }> = ({ c, k, t, n = 30, r = 1 }) => (
  <Inst g={cx(1, 1, 1)} m={mat("ch-cristal", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.15, emissive: new THREE.Color("#FFF6E0"), emissiveIntensity: 0.35, transparent: true, opacity: 0.9 }))} k={cascaI(0.04, "#8A6A4C")} n={n} sombra={false} ordem={6} f={(i, o) => { const u = c01(k * 1.6 - hash(i, 31) * 0.6); if (u <= 0) { const a = hash(i, 32) * 6.283, b = Math.acos(2 * hash(i, 33) - 1); o.position.set(c[0] + r * 1.1 * Math.sin(b) * Math.cos(a), c[1] + r * 0.8 * Math.cos(b), c[2] + r * Math.sin(b) * Math.sin(a)); o.scale.setScalar(0.2); o.rotation.set(i, i * 2, 0); return; }
    const a = hash(i, 32) * 6.283, b = Math.acos(2 * hash(i, 33) - 1), d = r * (1.1 + 3.4 * u); o.position.set(c[0] + d * Math.sin(b) * Math.cos(a), c[1] + d * 0.7 * Math.cos(b) - 0.8 * u * u, c[2] + d * Math.sin(b) * Math.sin(a)); o.rotation.set(t * 2 + i, i * 2 + t, t); o.scale.setScalar(0.24 * (1 - u) ** 0.8); }} />
);
/** fiapos de sabor: fumaça branca fina que sobe e some */
export const Sabor: React.FC<{ c: Vec3; k: number; t: number; n?: number }> = ({ c, k, t, n = 16 }) => (
  <Inst g={bola(10)} m={mat("ch-sabor", () => new THREE.MeshBasicMaterial({ color: "#FFFDF4", transparent: true, opacity: 0.3, depthWrite: false }))} n={n} sombra={false} ordem={7} f={(i, o) => { const u = ((k * 1.3 + hash(i, 41)) % 1 + 1) % 1; o.position.set(c[0] + (hash(i, 42) - 0.5) * 2.2 + 0.5 * Math.sin(t * 3 + i + u * 5), c[1] + 0.8 + 6 * u, c[2] + (hash(i, 43) - 0.5) * 1.6); o.scale.set(0.22 + 0.25 * u, 0.9 + 1.2 * u, 0.2); o.rotation.set(0, 0, 0.4 * Math.sin(t * 2 + i)); if (k <= 0) o.scale.setScalar(0); else o.scale.multiplyScalar(Math.sin(Math.PI * u) * c01(k * 4)); }} />
);

// ---------- calendário 3D (texto livre; racha e se despedaça) ----------
const texFolha = (txt: string, sub: string) => pinta(`ch-folha${txt}${sub}${document.fonts.check(`700 64px "${FONTE_NANQUIM}"`) ? 1 : 0}`, 512, 640, (g) => {
  g.fillStyle = "#FBF3DE"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#5A3A20"; g.fillRect(0, 0, 512, 132); g.fillStyle = "#FBF3DE"; g.font = `700 64px "${FONTE_NANQUIM}", Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(sub, 256, 70);
  g.fillStyle = "#2B1D14"; const ps = txt.split(" "); if (ps.length > 1) { g.font = `700 290px "${FONTE_NANQUIM}", Impact, sans-serif`; g.fillText(ps[0], 256, 320); g.font = `700 150px "${FONTE_NANQUIM}", Impact, sans-serif`; g.fillText(ps.slice(1).join(" "), 256, 540); } else { let f = 190; g.font = `700 ${f}px "${FONTE_NANQUIM}", Impact, sans-serif`; while (g.measureText(txt).width > 452 && f > 60) { f -= 6; g.font = `700 ${f}px "${FONTE_NANQUIM}", Impact, sans-serif`; } g.fillText(txt, 256, 390); }
  g.strokeStyle = "rgba(90,58,32,0.35)"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 620);
});
const CACOS = (() => { const NX = 4, NY = 5, P: [number, number][][] = [], pt = (i: number, j: number): [number, number] => [(i + (i > 0 && i < NX ? (hash(i, j + 60) - 0.5) * 0.6 : 0)) / NX, (j + (j > 0 && j < NY ? (hash(i + 30, j) - 0.5) * 0.6 : 0)) / NY];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); if ((i + j) % 2) { P.push([a, b, c], [a, c, d]); } else { P.push([a, b, d], [b, c, d]); } } return P; })();
export type CalendP = { texto: string; sub?: string; p?: Vec3; s?: number; r?: Vec3; vira?: number; racha?: number; quebra?: number; /** a folha que vira também traz o texto (padrão: folha em branco) */ pag?: boolean };
/** bloco de calendário (10 × 12,5): folha com texto grande; `vira` = folhas virando; `racha` = trincas; `quebra` = cacos voando */
export const Calend: React.FC<CalendP> = ({ texto, sub = "CALENDÁRIO", p = [0, 0, 0], s = 1, r = [0, 0, 0], vira = 0, racha = 0, quebra = 0, pag = false }) => {
  const W = 10, H = 12.5, g = React.useMemo(() => { const x = new THREE.BufferGeometry(); x.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CACOS.length * 9), 3)); const uv = new Float32Array(CACOS.length * 6); CACOS.forEach((tr, i) => tr.forEach((q, k) => { uv[i * 6 + k * 2] = q[0]; uv[i * 6 + k * 2 + 1] = q[1]; })); x.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return x; }, []);
  React.useEffect(() => () => g.dispose(), [g]);
  const pos = g.attributes.position as THREE.BufferAttribute, e = new THREE.Euler(), v = new THREE.Vector3();
  CACOS.forEach((tr, i) => { const cxm = (tr[0][0] + tr[1][0] + tr[2][0]) / 3, cym = (tr[0][1] + tr[1][1] + tr[2][1]) / 3, q = quebra * (0.6 + 0.8 * hash(i, 91)); e.set(q * 5 * (hash(i, 92) - 0.5), q * 5 * (hash(i, 93) - 0.5), q * 4 * (hash(i, 94) - 0.5));
    tr.forEach((pt, k) => { v.set((pt[0] - cxm) * W, (pt[1] - cym) * H, 0).applyEuler(e); pos.setXYZ(i * 3 + k, (cxm - 0.5) * W * (1 + 1.5 * q) + v.x + racha * 0.06 * (cxm - 0.5), (cym - 0.5) * H * (1 + 1.1 * q) - 7 * q * q + v.y, 0.56 + 7 * q * (0.4 + hash(i, 95)) + v.z); }); });
  pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  const pronta = document.fonts.check(`700 64px "${FONTE_NANQUIM}"`) ? 1 : 0, mF = mat(`ch-folhaM${texto}${sub}${pronta}`, () => new THREE.MeshStandardMaterial({ map: texFolha(texto, sub), roughness: 0.7, side: THREE.DoubleSide })), K = casca(0.12, "#2B1D14"), nv = Math.floor(vira), fv = vira - nv;
  return (<group position={p} rotation={r} scale={s}>
    {quebra < 0.6 ? <Pc g={cx(W, H, 1)} m={std("ch-calB", "#E8D9B4", 0.7)} k={K} s={1 - 0.3 * c01(quebra * 2)} /> : null}
    <mesh geometry={g} material={mF} castShadow renderOrder={4} />
    {racha > 0.02 && quebra < 0.05 ? <lineSegments geometry={G("ch-trinca", () => { const pts: number[] = []; CACOS.forEach((tr) => tr.forEach((a, k) => { const b = tr[(k + 1) % 3]; pts.push((a[0] - 0.5) * W, (a[1] - 0.5) * H, 0.6, (b[0] - 0.5) * W, (b[1] - 0.5) * H, 0.6); })); const x = new THREE.BufferGeometry(); x.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); return x; })} material={mat(`ch-trincaM${Math.round(racha * 10)}`, () => new THREE.LineBasicMaterial({ color: "#2B1D14", transparent: true, opacity: c01(racha) }))} renderOrder={5} /> : null}
    {fv > 0.01 && quebra <= 0 ? <group position={[0, H / 2, 0.62]} rotation={[-Math.PI * 0.92 * fv, 0, 0]}><mesh geometry={G("ch-pag", () => { const x = new THREE.PlaneGeometry(W, H); x.translate(0, -H / 2, 0); return x; })} material={pag ? mF : mat("ch-pagM", () => new THREE.MeshStandardMaterial({ color: "#FBF3DE", roughness: 0.7, side: THREE.DoubleSide }))} /></group> : null}
    {quebra <= 0 ? [-1, 1].map((l) => <Pc key={l} g={G("ch-argola", () => new THREE.TorusGeometry(0.7, 0.14, 8, 22))} m={std("ch-arg", "#6B4A2E", 0.4)} p={[l * 2.6, H / 2, 0.2]} r={[0, Math.PI / 2, 0]} sombra={false} />) : null}
  </group>);
};

// ---------- vaso sanitário visto de cima ----------
export const Vaso: React.FC<{ t: number; gira?: number; children?: React.ReactNode }> = ({ t, gira = 0, children }) => { const mL = std("ch-louca", "#FBF6EA", 0.25), K = casca(0.25, "#4A2E16");
  return (<group>
    <Pc g={cx(22, 9, 9)} m={mL} k={K} p={[0, 4.5, -19]} /><Pc g={cx(5, 1, 2.4)} m={std("ch-botao", "#D9C7A0", 0.4)} k={casca(0.12, "#4A2E16")} p={[0, 9.4, -19]} />
    <Pc g={G("ch-borda", () => new THREE.TorusGeometry(10, 2.6, 18, 60))} m={mL} k={K} p={[0, 3, 0]} r={[Math.PI / 2, 0, 0]} s={[1, 1.32, 1]} />
    <Pc g={G("ch-bacia", () => new THREE.LatheGeometry([[0.6, -7], [3, -6.4], [6.5, -3.5], [8.6, 0.5], [9.6, 3]].map(([x, y]) => new THREE.Vector2(x, y)), 48))} m={mat("ch-baciaM", () => new THREE.MeshStandardMaterial({ color: "#F4EEDD", roughness: 0.25, side: THREE.DoubleSide }))} s={[1, 1, 1.32]} sombra={false} />
    <mesh geometry={G("ch-agua", () => { const x = new THREE.CircleGeometry(6.6, 48); x.rotateX(-Math.PI / 2); return x; })} material={mat("ch-aguaM", () => new THREE.MeshStandardMaterial({ color: "#CFC8B4", roughness: 0.08, transparent: true, opacity: 0.85 }))} position={[0, -3.2, 0]} scale={[1, 1, 1.32]} renderOrder={2} />
    {[0, 1, 2].map((i) => { const f = ((t * 0.9 + i / 3) % 1 + 1) % 1; return <mesh key={i} geometry={G("ch-onda", () => { const x = new THREE.RingGeometry(0.93, 1, 48); x.rotateX(-Math.PI / 2); return x; })} material={mat(`ch-ondaM${i}`, () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.5, depthWrite: false }))} position={[0, -3.1, 0]} scale={[0.6 + 5.6 * f, 1, (0.6 + 5.6 * f) * 1.3]} renderOrder={3} />; })}
    {gira > 0 ? Array.from({ length: 5 }, (_, i) => <mesh key={i} geometry={G("ch-espiral", () => { const x = new THREE.RingGeometry(0.86, 1, 40, 1, 0, 2.2); x.rotateX(-Math.PI / 2); return x; })} material={mat("ch-espM", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }))} position={[0, -3.05, 0]} rotation={[0, -t * 7 * gira + i * 1.26, 0]} scale={[1.2 + i * 1.15, 1, (1.2 + i * 1.15) * 1.3]} renderOrder={3} />) : null}
    {children}
  </group>); };

// ---------- alerta coral (só L15–L17) ----------
export const Alerta: React.FC<{ p?: Vec3; s?: number; r?: Vec3 }> = ({ p = [0, 0, 0], s = 1, r = [0, 0, 0] }) => (
  <group position={p} rotation={r} scale={s}>
    <Pc g={G("ch-tri", () => { const sh = new THREE.Shape(), R = 6.6, A = [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 + 4.189].map((a): [number, number] => [R * Math.cos(a), R * Math.sin(a) - 0.8]), em = (i: number, j: number, k: number): [number, number] => [A[i][0] + (A[j][0] - A[i][0]) * k, A[i][1] + (A[j][1] - A[i][1]) * k]; const p0 = em(0, 1, 0.14); sh.moveTo(p0[0], p0[1]); [1, 2, 0].forEach((i) => { const ant = (i + 2) % 3, prox = (i + 1) % 3, e = em(i, ant, 0.14), f = em(i, prox, 0.14); sh.lineTo(e[0], e[1]); sh.quadraticCurveTo(A[i][0], A[i][1], f[0], f[1]); }); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 3 }); g.translate(0, 0, -0.6); return g; })} m={mat("ch-coral", () => new THREE.MeshStandardMaterial({ color: CORAL, roughness: 0.35, emissive: new THREE.Color(CORAL_S), emissiveIntensity: 0.35 }))} k={casca(0.22, "#2B1D14")} />
    <Pc g={cx(1.15, 3.7, 0.5)} m={std("ch-excl", "#2B1D14", 0.5)} p={[0, 0.5, 1.0]} sombra={false} /><Pc g={bola(14)} m={std("ch-excl", "#2B1D14", 0.5)} p={[0, -2.5, 1.0]} s={0.7} sombra={false} />
  </group>
);

// ---------- tubo de intestino em corte, deitado (L11, L15–L17) ----------
export const CV_H = new THREE.LineCurve3(new THREE.Vector3(-30, 0, 0), new THREE.Vector3(30, 0, 0));
export const CV_V = new THREE.LineCurve3(new THREE.Vector3(0, 30, 0), new THREE.Vector3(0, -30, 0));
/** raio com bolsas (haustros), barriga em volta de um bloqueio (xb, rb) e ondas de aperto nas posições `ondas` (−30..30) */
export const rHaustro = (R: number, xb = 999, rb = 0, ondas: number[] = [], eixo: "x" | "y" = "x"): RaioF => (p) => { const s = eixo === "x" ? p.x : p.y, d = (s - xb) / Math.max(0.1, rb * 1.1); let r = R * (1 + 0.1 * Math.abs(Math.sin(s * 0.55)) - 0.05) + Math.max(0, rb + 0.15 - R) * Math.exp(-d * d); ondas.forEach((o) => { const e = (s - o) / 1.5; r -= 0.5 * R * Math.exp(-e * e); }); return Math.max(0.4, r); };

// ---------- L18: o vagão translúcido ----------
export const Vagao: React.FC<{ p: Vec3; r?: Vec3; s?: number; t?: number }> = ({ p, r = [0, 0, 0], s = 1, t = 0 }) => { const mV = vidro("ch-vag", "#FFF3D6", 0.16, 0.7, 1.6, THREE.DoubleSide), K = aroC(1.8, 1);
  return (<group position={p} rotation={r} scale={s}>
    <Pc g={G("ch-vagG", () => { const sh = new THREE.Shape(), w = 3.6, h = 2.3, q = 0.9; sh.moveTo(-w + q, -h); sh.lineTo(w - q, -h); sh.quadraticCurveTo(w, -h, w, -h + q); sh.lineTo(w, h - q); sh.quadraticCurveTo(w, h, w - q, h); sh.lineTo(-w + q, h); sh.quadraticCurveTo(-w, h, -w, h - q); sh.lineTo(-w, -h + q); sh.quadraticCurveTo(-w, -h, -w + q, -h); const g = new THREE.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 3 }); g.translate(0, 0, -2.2); return g; })} m={mV} k={K} sombra={false} ordem={10} />
    <Pc g={cx(7.6, 0.5, 4.9)} m={std("ch-vagB", "#C9A66B", 0.5)} k={casca(0.08, "#2B1D14")} p={[0, -2.5, 0]} /><Pc g={cx(7.4, 0.4, 4.8)} m={std("ch-vagT", "#E8D5A8", 0.5)} k={casca(0.08, "#2B1D14")} p={[0, 2.5, 0]} />
    {[-2.2, 2.2].map((x) => <Pc key={x} g={cil(0.75, 0.75, 5.2, 20)} m={std("ch-roda", "#6B4A2E", 0.5)} k={casca(0.07, "#2B1D14")} p={[x, -3, 0]} r={[Math.PI / 2, 0, 0]} />)}
    {[-2.4, 0, 2.4].map((x) => <Pc key={x} g={cx(0.22, 4.4, 0.22)} m={std("ch-vagC", "#8A6A4C", 0.5)} p={[x === 0 ? 1.3 : x * 1.42, 0, 2.3]} sombra={false} />)}
    <Pc g={cx(2.6, 0.5, 2.6)} m={std("ch-banco", "#B98E58", 0.6)} k={casca(0.06, "#2B1D14")} p={[-0.6, -1.5, 0]} />
    <Chiclete p={[-0.6, -0.35, 0]} s={1.05} r={[0.1 * Math.sin(t * 2), 0.5, 0.1]} />
  </group>); };
export { aro, sm, std, vidro };
