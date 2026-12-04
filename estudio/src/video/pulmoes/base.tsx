// Peças do Short "pulmoes": o torso translúcido (silhueta sem cabeça), os pulmões bege-pêssego com a árvore de brônquios
// creme, o diafragma, a água bege-cinza, as partículas (AZUL-CLARO = oxigênio, CORAL = gás carbônico; cores RESERVADAS) e
// os medidores laterais 2D. Unidade ≈ 1 cm (torso com ~100 de altura). Tudo em Three.js via @remotion/three.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaM, G, Inst, Pc, Seg, bola, casca, mat, pinta, type Pov } from "../mosca/base";
import { olha } from "../cachorro/geo";
import { pulso } from "../papel/base";
import { c01, hash, mix } from "../papel/base";

export const AZUL = "#4FC3F7", AZUL_L = "#B5E8FF", AZUL_S = "#1E9AD6"; // RESERVADA: só o oxigênio
export const CORAL = "#FF6B57", CORAL_L = "#FFB3A6", CORAL_S = "#D9432F"; // RESERVADA: só o gás carbônico
export const PESSEGO = "#F2C4A4", PESSEGO_S = "#D9A483", CREME = "#F5EAD0", CREME_S = "#D9C7A0", MUSCULO = "#CFA58C", SANGUE = "#B98672", SEPIA = "#8A7355", AGUA = "#B9B2A0", AMBAR = "#FFD86B";
export const sm = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const SAI = (x: number) => 1 - (1 - c01(x)) ** 3;

// ---------- materiais ----------
/** vidro: quase transparente de frente, mais opaco nas bordas (silhueta legível, miolo à mostra) */
export const vidro = (k: string, c: string, a0: number, a1: number, pot = 2.2, lado: THREE.Side = THREE.FrontSide) => mat(`pv-${k}`, () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: lado, uniforms: { uC: { value: new THREE.Color(c) }, uA: { value: new THREE.Vector3(a0, a1, pot) } },
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;
  #ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform vec3 uC; uniform vec3 uA; varying vec3 vN; varying vec3 vV; void main(){ vec3 n = normalize(vN); float f = pow(1.0 - abs(dot(n, normalize(vV))), uA.z); float l = 0.86 + 0.14 * n.y;
  gl_FragColor = vec4(uC * l, mix(uA.x, uA.y, f));
  #include <colorspace_fragment>
}` }));
/** contorno para peças translúcidas: só a borda (a casca invertida apareceria por dentro do vidro) */
export const aro = (pot = 3, a = 0.92, c: string = SEPIA, lado: THREE.Side = THREE.FrontSide) => vidro(`aro${pot}_${a}_${c}_${lado}`, c, 0, a, pot, lado);
export const std = (k: string, c: string, r = 0.6, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => mat(`ps-${k}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra }));
export const brilha = (k: string, c: string, e = 0.55) => mat(`pb-${k}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, emissive: new THREE.Color(c), emissiveIntensity: e }));
export const mAzul = () => brilha("azul", AZUL), mCoral = () => brilha("coral", CORAL);

// ---------- cena base: fundo bege claro com profundidade ----------
const texFundo = () => pinta("pu-fundo", 1024, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#F8F1E0"); gr.addColorStop(0.5, "#EFE6CF"); gr.addColorStop(1, "#E0D2B4"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 12; i++) { const x = r() * 1024, y = r() * 1024, q = 180 + r() * 280, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, i % 3 ? "rgba(255,251,238,0.6)" : "rgba(210,190,152,0.4)"); rg.addColorStop(1, "rgba(239,230,207,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
});
export const SOL_P: Vec3 = [-0.5, 0.62, 0.6];
export type CenaPP = { pov: Pov; sol?: Vec3; area?: number; alvo?: Vec3; amb?: number; dir?: number; sobre?: React.ReactNode; children?: React.ReactNode };
export const CenaP: React.FC<CenaPP> = ({ pov, sol = SOL_P, area = 80, alvo = [0, 0, 0], amb = 0.66, dir = 0.95, sobre, children }) => (
  <CenaM pov={pov} sol={sol} alvo={alvo} area={area} dist={area * 3} amb={amb} dir={dir} fundo="#EFE6CF" sobre={sobre}>
    <directionalLight position={[80, 30, 160]} intensity={Math.PI * 0.16} />
    <mesh geometry={G("pu-ceu", () => new THREE.SphereGeometry(2600, 32, 20))} material={mat("pu-ceuM", () => new THREE.MeshBasicMaterial({ map: texFundo(), side: THREE.BackSide, depthWrite: false }))} position={pov.p} rotation={[0, -(pov.yaw ?? 0) * 0.3, 0]} renderOrder={-10} />
    {children}
  </CenaM>
);

// ---------- partículas (instanciadas) ----------
const gPt = () => G("pu-pt", () => new THREE.IcosahedronGeometry(1, 2));
const mHalo = (c: string) => mat(`pu-halo${c}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending }));
export type CorGas = "azul" | "coral";
/** partículas de gás: `azul` = oxigênio (duas bolinhas), `coral` = gás carbônico (três); `mol` desenha a molécula (planos de perto) */
export const Pts: React.FC<{ n: number; f: (i: number, o: THREE.Object3D) => void; cor: CorGas; mol?: boolean; halo?: boolean; ordem?: number }> = ({ n, f, cor: c, mol = false, halo = true, ordem = 2 }) => {
  const az = c === "azul", m = az ? mAzul() : mCoral(), lado = (d: number, e: number) => (i: number, o: THREE.Object3D) => { f(i, o); const s = o.scale.x; o.translateX(d * s); o.scale.multiplyScalar(e); };
  return (<>
    {mol && az ? <><Inst g={gPt()} m={m} n={n} f={lado(-0.62, 1)} sombra={false} ordem={ordem} /><Inst g={gPt()} m={m} n={n} f={lado(0.62, 1)} sombra={false} ordem={ordem} /></> : null}
    {mol && !az ? <><Inst g={gPt()} m={brilha("coralS", CORAL_S, 0.35)} n={n} f={lado(0, 0.86)} sombra={false} ordem={ordem} /><Inst g={gPt()} m={m} n={n} f={lado(-1.12, 0.74)} sombra={false} ordem={ordem} /><Inst g={gPt()} m={m} n={n} f={lado(1.12, 0.74)} sombra={false} ordem={ordem} /></> : null}
    {!mol ? <Inst g={gPt()} m={m} n={n} f={f} sombra={false} ordem={ordem} /> : null}
    {halo ? <Inst g={gPt()} m={mHalo(az ? AZUL : CORAL)} n={n} f={(i, o) => { f(i, o); o.scale.multiplyScalar(mol ? 1.9 : 2.1); }} sombra={false} ordem={ordem + 1} /> : null}
  </>);
};
/** poeira clara ao fundo: dá paralaxe e profundidade ao bege */
export const Poeira: React.FC<{ t: number; c?: Vec3; raio?: number; n?: number; s?: number }> = ({ t, c = [0, 0, -260], raio = 420, n = 46, s = 1 }) => (
  <Inst g={gPt()} m={mat("pu-poeira", () => new THREE.MeshBasicMaterial({ color: "#FFF9EA", transparent: true, opacity: 0.5, depthWrite: false }))} n={n} sombra={false} ordem={-5} f={(i, o) => { o.position.set(c[0] + (hash(i, 31) - 0.5) * 2 * raio + 6 * Math.sin(t * 0.3 + i), c[1] + (hash(i, 32) - 0.5) * 2.4 * raio + 8 * Math.sin(t * 0.22 + i * 2), c[2] + (hash(i, 33) - 0.5) * raio * 0.8); o.scale.setScalar(s * (2.5 + 9 * hash(i, 34) ** 2)); }} />
);

// ---------- o torso (silhueta translúcida, sem cabeça) ----------
const chave = (ks: [number, number][], y: number) => { for (let i = 0; i < ks.length - 1; i++) { const [a, va] = ks[i], [b, vb] = ks[i + 1]; if (y <= b) { const k = sm(a, b, y); return va + (vb - va) * k; } } return ks[ks.length - 1][1]; };
const LARG: [number, number][] = [[-62, 27], [-34, 24], [-6, 28.5], [16, 31], [29, 36.5], [36, 30], [40, 9.2], [50, 8.2]];
const FUNDO: [number, number][] = [[-62, 16], [-34, 14.5], [-6, 17.5], [16, 17], [30, 13.5], [38, 8.6], [50, 7.6]];
const geoTorso = () => G("pu-torso", () => {
  const NU = 72, NV = 96, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NV; j++) { const y = mix(-62, 50, j / NV), w = chave(LARG, y), d = chave(FUNDO, y), e = y > 37 ? 2 : 2.7;
    for (let i = 0; i <= NU; i++) { const a = (i / NU) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a); pos.push(Math.sign(cs) * Math.abs(cs) ** (2 / e) * w, y, Math.sign(sn) * Math.abs(sn) ** (2 / e) * d * (sn < 0 ? 0.92 : 1)); if (j < NV && i < NU) { const p = j * (NU + 1) + i, q = p + NU + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
/** i-ésimo ponto fixo dentro do torso (para o gás que inunda o corpo na L19) */
export const dentroTorso = (i: number, o: THREE.Vector3) => { const y = mix(-58, 36, hash(i, 41)), a = hash(i, 42) * 6.283, r = Math.sqrt(hash(i, 43)) * 0.86; return o.set(Math.cos(a) * r * chave(LARG, y), y, Math.sin(a) * r * chave(FUNDO, y)); };
export const Torso: React.FC<{ contrai?: number; cheio?: number; cor?: string; forte?: number }> = ({ contrai = 0, cheio = 1, cor: c = PESSEGO, forte = 0 }) => (
  <group scale={[1 + 0.02 * cheio - 0.035 * contrai, 1 - 0.008 * contrai, 1 + 0.035 * cheio - 0.06 * contrai]}>
    <mesh geometry={geoTorso()} material={vidro(`torso${c}${forte}`, c, 0.05 + 0.3 * forte, 0.5, 1.7, THREE.DoubleSide)} renderOrder={8} />
    <mesh geometry={geoTorso()} material={aro(2.6, 0.95)} renderOrder={9} />
  </group>
);

// ---------- os pulmões ----------
/** lado: −1 = à esquerda da tela, +1 = à direita (este tem o entalhe do coração) */
const geoLobo = (lado: number) => G(`pu-lobo${lado}`, () => {
  const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = -lado * x; let X = x * 11.5 * (1 - 0.3 * y), Y = y * 23, Z = z * 10.5 * (1 - 0.16 * y);
    if (m > 0) X *= 1 - 0.42 * m - (lado > 0 ? 0.3 * m * sm(0.1, -0.35, y) * sm(-0.95, -0.5, y) : 0);
    Y += 5.5 * sm(-0.5, -1, y) * (1 - Math.min(1, x * x + z * z)) + 1.2 * sm(-0.5, -1, y);
    const r = 1 + 0.03 * Math.sin(x * 7 + y * 5) * Math.sin(z * 6 + y * 3); p.setXYZ(i, X * r, Y, Z * r); }
  g.computeVertexNormals(); return g;
});
const texLobo = () => pinta("pu-lobo", 512, 512, (g, r) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 520; i++) { const x = r() * 512, y = r() * 512, q = 8 + r() * 14; g.strokeStyle = `rgba(170,110,80,${0.1 + r() * 0.14})`; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + r() * 0.5; g.lineTo(x + Math.cos(a) * q * (0.7 + r() * 0.5), y + Math.sin(a) * q * (0.7 + r() * 0.5)); } g.closePath(); g.stroke(); if (r() > 0.6) { g.fillStyle = `rgba(255,240,225,${0.25 + r() * 0.3})`; g.fill(); } }
  g.strokeStyle = "rgba(150,90,62,0.55)"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 300); g.bezierCurveTo(140, 250, 330, 330, 512, 250); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(160, 190, 300, 150, 512, 180); g.stroke();
}, true);
/** a árvore de brônquios de um lado (espaço do pulmão cheio): [a, b, r, r2] */
type Ramo = { a: THREE.Vector3; b: THREE.Vector3; r: number; r2: number };
const HILO = (lado: number) => new THREE.Vector3(lado * 5.2, 12, 0), CENTRO = (lado: number) => new THREE.Vector3(lado * 14.5, 6, 0);
const arvore = (lado: number): Ramo[] => { const out: Ramo[] = []; let s = 0;
  const ramo = (a: THREE.Vector3, d: THREE.Vector3, L: number, r: number, n: number) => { const b = a.clone().addScaledVector(d, L), c = CENTRO(lado), q = b.clone().sub(c), e = Math.hypot(q.x / 9.6, q.y / 20, q.z / 8.4); if (e > 0.9) b.copy(c).add(q.multiplyScalar(0.9 / e)); out.push({ a, b, r, r2: r * 0.74 }); if (n <= 0) return;
    [1, -1].forEach((sg) => { s++; const ax = new THREE.Vector3(hash(s, 3) - 0.5, hash(s, 4) - 0.5, 1.2 * (hash(s, 5) - 0.5) + 0.6 * sg).normalize(), nd = b.clone().sub(a).normalize().applyAxisAngle(ax, sg * (0.5 + 0.35 * hash(s, 6))); nd.x += lado * 0.12; nd.y -= 0.18; ramo(b.clone(), nd.normalize(), L * (0.7 + 0.14 * hash(s, 7)), r * 0.72, n - 1); }); };
  ramo(HILO(lado), new THREE.Vector3(lado * 0.82, -0.5, 0).normalize(), 6.5, 1.75, 4); return out; };
const ARV = { [-1]: arvore(-1), [1]: arvore(1) } as Record<number, Ramo[]>;
/** pontos fixos dentro de cada pulmão (onde ficam as partículas de ar) */
export const NP = 240;
const DENTRO = Array.from({ length: NP }, (_, i) => { const lado = i % 2 ? 1 : -1; let x = 0, y = 0, z = 0, k = 0; do { x = hash(i, 11 + k) * 2 - 1; y = hash(i, 12 + k) * 2 - 1; z = hash(i, 13 + k) * 2 - 1; k += 3; } while (x * x + y * y + z * z > 1 && k < 30); return { lado, v: new THREE.Vector3(lado * 14.5 + x * 8.2 * (1 - 0.25 * y), 5 + y * 18.5, z * 7.4), f: hash(i, 14) * 6.28, o: hash(i, 15) }; });
const escLobo = (f: number): Vec3 => [0.6 + 0.4 * f, 0.8 + 0.2 * f, 0.56 + 0.44 * f];
/** posição (mundo) do i-ésimo ponto de ar com os pulmões inflados em `f` */
export const pontoAr = (i: number, f: number, t: number, o: THREE.Vector3) => { const d = DENTRO[i % NP], h = HILO(d.lado), e = escLobo(f); o.set(h.x + (d.v.x - h.x) * e[0] + 1.1 * Math.sin(t * 1.9 + d.f), h.y + (d.v.y - h.y) * e[1] + 1.3 * Math.sin(t * 1.5 + d.f * 2), d.v.z * e[2] + 0.9 * Math.cos(t * 2.1 + d.f)); return d; };
export const Y_GLOTE = 41, Y_CARINA = 17;
const mBronq = () => std("bronq", CREME, 0.55);
/** os dois pulmões + traqueia e brônquios; `infla` 0 = vazios, 1 = cheios; `abre` = a comporta (glote) no alto da traqueia */
export const Pulmoes: React.FC<{ infla: number; abre?: number; vib?: number; opaco?: number }> = ({ infla, abre = 1, vib = 0, opaco = 0.5 }) => {
  const e = escLobo(infla), K = casca(0.14, SEPIA), mL = mat(`pu-loboM${opaco}`, () => { const x = texLobo().clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(2, 2); x.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: PESSEGO, map: x, roughness: 0.5, transparent: true, opacity: opaco, depthWrite: false }); });
  return (
    <group>
      {/* traqueia (com anéis) e a bifurcação */}
      <Seg a={[0, 50, 0]} b={[0, Y_CARINA, 0]} r={2.7} r2={2.6} m={mat("pu-traq", () => { const x = pinta("pu-aneis", 64, 256, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(190,160,110,0.55)"; g.fillRect(0, i * 21.3 + 4, 64, 7); } }, true); return new THREE.MeshStandardMaterial({ color: CREME, map: x, roughness: 0.55, transparent: true, opacity: 0.62, depthWrite: false }); })} k={aro(2.4, 0.9)} junta={false} sombra={false} />
      {[-1, 1].map((l) => <Seg key={l} a={[0, Y_CARINA + 0.6, 0]} b={HILO(l).toArray() as Vec3} r={2.3} r2={1.75} m={mBronq()} k={K} />)}
      {/* a comporta (glote): colar + duas abas que fecham a traqueia (abrem para cima) */}
      <Pc g={G("pu-colar", () => new THREE.TorusGeometry(4.5, 0.75, 12, 40))} m={std("colar", "#6B4A2E", 0.5)} k={casca(0.12, N.tinta)} p={[0, Y_GLOTE - 0.2, 0]} r={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((l) => <Pc key={l} g={G("pu-aba", () => new THREE.CylinderGeometry(4.3, 4.3, 1.1, 24, 1, false, 0, Math.PI))} m={std("aba", "#E8CF9C", 0.5)} k={casca(0.14, N.tinta)} p={[l * 4.3, Y_GLOTE + 0.5, 0]} r={[0, l > 0 ? Math.PI : 0, abre * 1.3 + vib * 0.1 * Math.sin(l * 2 + vib * 37)]} />)}
      {[-1, 1].map((l) => { const h = HILO(l); return (
        <group key={l}>
          {ARV[l].map((r, i) => { const a = h.clone().add(r.a.clone().sub(h).multiply(new THREE.Vector3(...e))), b = h.clone().add(r.b.clone().sub(h).multiply(new THREE.Vector3(...e))); return <Seg key={i} a={a.toArray() as Vec3} b={b.toArray() as Vec3} r={r.r} r2={r.r2} m={mBronq()} k={r.r > 0.8 ? casca(0.09, SEPIA) : null} sombra={false} />; })}
          <group position={[h.x + (l * 14.5 - h.x) * e[0], h.y + (6 - h.y) * e[1], 0]} scale={e}>
            <mesh geometry={geoLobo(l)} material={mL} renderOrder={5} castShadow />
            <mesh geometry={geoLobo(l)} material={vidro("lobo", "#FFE9D6", 0.0, 0.55, 2.6)} renderOrder={6} />
            <mesh geometry={geoLobo(l)} material={aro(2.8, 0.95)} renderOrder={7} />
          </group>
        </group>); })}
    </group>
  );
};
/** o ar dentro dos pulmões: `n` partículas visíveis (de `total` instâncias); `entra` = chegada pela traqueia (0 = fora, 1 = dentro) */
export const Ar: React.FC<{ infla: number; t: number; n: number; cor: CorGas; entra?: number; s?: number; base?: number; total?: number; agita?: number }> = ({ infla, t, n, cor: c, entra = 1, s = 1, base = 0, total = 120, agita = 1 }) => {
  const v = React.useMemo(() => new THREE.Vector3(), []);
  return <Pts n={total} cor={c} f={(i, o) => { if (i >= n || s <= 0.01) { o.scale.setScalar(0); return; } const d = pontoAr(i + base, infla, t * agita, v), k = c01((entra * 1.5 - d.o * 0.9) / 0.6);
    if (k <= 0) { o.scale.setScalar(0); return; } if (k < 1) { const u = k * 2; if (u < 1) o.position.set(0.9 * Math.sin(i * 1.7), mix(64, Y_CARINA, u), 0.9 * Math.cos(i * 2.3)); else o.position.set(mix(0, v.x, u - 1), mix(Y_CARINA, v.y, u - 1), v.z * (u - 1)); } else o.position.copy(v); o.scale.setScalar(s * (0.8 + 0.5 * d.o) * c01(n - i)); }} />;
};

// ---------- o diafragma: músculo em cúpula embaixo dos pulmões ----------
const texMusculo = () => pinta("pu-musc", 512, 512, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { const a = r() * 6.283, r0 = 40 + r() * 60, r1 = 200 + r() * 56; g.strokeStyle = r() > 0.5 ? `rgba(150,96,70,${0.25 + r() * 0.25})` : `rgba(255,238,224,${0.3 + r() * 0.3})`; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a + 0.05) * r1, 256 + Math.sin(a + 0.05) * r1); g.stroke(); } const rg = g.createRadialGradient(256, 256, 0, 256, 256, 80); rg.addColorStop(0, "rgba(255,246,232,0.95)"); rg.addColorStop(1, "rgba(255,246,232,0)"); g.fillStyle = rg; g.fillRect(0, 0, 512, 512); });
const geoDiaf = () => G("pu-diaf", () => { const NR = 28, NA = 64, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const v = j / NR, a = (i / NA) * Math.PI * 2; pos.push(22.5 * v * Math.cos(a), 12.5 * Math.cos((v * Math.PI) / 2) ** 0.9, 13.2 * v * Math.sin(a)); uv.push(0.5 + 0.5 * v * Math.cos(a), 0.5 + 0.5 * v * Math.sin(a)); if (j < NR && i < NA) { const p = j * (NA + 1) + i, q = p + NA + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; });
export const Y_DIAF = -32;
/** `salto` 0..1 = a cúpula achata de repente (o solavanco); `destaque` clareia o músculo */
export const Diafragma: React.FC<{ salto?: number; destaque?: number; sobe?: number }> = ({ salto = 0, destaque = 0, sobe = 0 }) => (
  <group position={[0, Y_DIAF + sobe, 0]} scale={[1 + 0.03 * salto, 1 - 0.6 * salto, 1 + 0.03 * salto]}>
    <mesh geometry={geoDiaf()} material={mat(`pu-diafM${destaque > 0.5 ? 1 : 0}`, () => new THREE.MeshStandardMaterial({ color: destaque > 0.5 ? "#E2B79C" : MUSCULO, map: texMusculo(), roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: destaque > 0.5 ? 0.97 : 0.8 }))} renderOrder={4} castShadow receiveShadow />
    <mesh geometry={geoDiaf()} material={casca(0.22, SEPIA)} />
  </group>
);

// ---------- a água (bege-cinza, nunca azul) e o símbolo de proibido ----------
export const Agua: React.FC<{ nivel: number; t: number }> = ({ nivel, t }) => {
  const g = React.useMemo(() => { const x = new THREE.PlaneGeometry(1800, 1500, 150, 120); x.rotateX(-Math.PI / 2); return x; }, []);
  React.useEffect(() => () => g.dispose(), [g]);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 2.6 * Math.sin(x * 0.045 + t * 2.4) + 1.9 * Math.sin(z * 0.06 - t * 1.9 + x * 0.02) + 1.1 * Math.sin((x + z) * 0.11 + t * 3.1)); }
  p.needsUpdate = true; g.computeVertexNormals();
  return (<group position={[0, nivel, 0]}>
    <mesh geometry={g} material={mat("pu-aguaM", () => new THREE.MeshStandardMaterial({ color: AGUA, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.78, side: THREE.DoubleSide }))} renderOrder={9} receiveShadow />
    <mesh geometry={G("pu-fundoA", () => { const x = new THREE.PlaneGeometry(1800, 1500); x.rotateX(-Math.PI / 2); return x; })} material={std("fundoA", "#A39C8A", 0.9)} position={[0, -70, 0]} />
  </group>);
};
/** círculo riscado (nanquim e creme, nunca vermelho) */
export const Proibido: React.FC<{ p: Vec3; s?: number; r?: Vec3 }> = ({ p, s = 1, r = [0, 0, 0] }) => s <= 0.01 ? null : (
  <group position={p} rotation={r} scale={s}>
    <Pc g={G("pu-prA", () => new THREE.TorusGeometry(15, 2.6, 16, 56))} m={std("tinta", N.tinta, 0.5)} k={casca(0.35, CREME)} />
    <Pc g={G("pu-prB", () => new THREE.CylinderGeometry(2.4, 2.4, 29, 16))} m={std("tinta", N.tinta, 0.5)} k={casca(0.35, CREME)} r={[0, 0, Math.PI / 4]} />
    <mesh geometry={G("pu-prC", () => new THREE.CircleGeometry(14, 48))} material={mat("pu-prCM", () => new THREE.MeshBasicMaterial({ color: CREME, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }))} position={[0, 0, -0.6]} />
  </group>
);

// ---------- 2D: etiqueta, seta e os medidores laterais ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap" };
export const Etq: React.FC<{ x: number; y: number; texto: string; k?: number; tam?: number; escura?: boolean; bate?: number; rot?: number; cor?: string }> = ({ x, y, texto, k = 1, tam = 50, escura = false, bate = 0, rot = 0, cor: c }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, padding: `${Math.round(tam * 0.22)}px ${Math.round(tam * 0.4)}px`, borderRadius: 10, backgroundColor: escura ? N.tinta : N.papelL, color: c ?? (escura ? N.papelL : N.tinta), border: `4px solid ${escura ? N.papelL : N.tinta}`, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${(0.6 + 0.4 * SAI(k)) * (1 + 0.16 * bate)})`, opacity: c01(k * 3), boxShadow: "0 5px 0 rgba(43,29,20,0.22)" }}>{texto}</div>
);
/** medidor lateral (tubo de vidro com o gás dentro): `nivel` 0..1 (>1 transborda), sem porcentagem escrita */
export const Medidor2D: React.FC<{ x: number; y?: number; h?: number; w?: number; nivel: number; cor: string; corL: string; corS: string; rotulo: string; aceso?: number; bate?: number; marca?: number; cruzou?: number; t: number }> = ({ x, y = 760, h = 400, w = 96, nivel, cor: c, corL, corS, rotulo, aceso = 1, bate = 0, marca, cruzou = 0, t }) => {
  const n = Math.min(1, Math.max(0, nivel)), hl = (h - 16) * n, tr = Math.max(0, nivel - 1), op = 0.62 + 0.38 * aceso;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: h + 74, transform: `scale(${1 + 0.07 * bate})`, transformOrigin: "50% 60%" }}>
      {tr > 0.005 ? <div style={{ position: "absolute", left: -10, top: -18 - 40 * Math.min(1, tr * 6), width: w + 20, height: 46 + 40 * Math.min(1, tr * 6), borderRadius: "50% 50% 30% 30%", background: `radial-gradient(ellipse at 40% 40%, ${corL}, ${c} 55%, ${corS})`, border: `4px solid ${N.tinta}`, opacity: 0.95 }} /> : null}
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, boxSizing: "border-box", borderRadius: w / 2, border: `5px solid ${N.tinta}`, background: "linear-gradient(90deg, rgba(120,96,70,0.38), rgba(255,250,236,0.72) 30%, rgba(255,250,236,0.5) 62%, rgba(120,96,70,0.42))", overflow: "hidden", boxShadow: `0 8px 0 rgba(43,29,20,0.2), 0 0 ${28 * aceso}px ${8 * aceso}px ${c}55` }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: hl + 8, background: `linear-gradient(90deg, ${corS}, ${c} 28%, ${corL} 48%, ${c} 70%, ${corS})`, opacity: op, borderTop: `4px solid ${corL}` }}>
          {[0, 1, 2, 3, 4, 5].map((i) => { const f = ((t * (0.25 + 0.07 * i) + i * 0.37) % 1 + 1) % 1; return <div key={i} style={{ position: "absolute", left: 10 + ((i * 29) % (w - 34)), bottom: f * Math.max(0, hl - 12), width: 9 + (i % 3) * 3, height: 9 + (i % 3) * 3, borderRadius: "50%", backgroundColor: corL, opacity: 0.75 * (1 - f) }} />; })}
        </div>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, bottom: ((i + 1) / 10) * (h - 16), width: i % 2 ? 26 : 16, height: 4, backgroundColor: N.tinta, opacity: 0.55 }} />)}
        {marca !== undefined ? <div style={{ position: "absolute", left: 0, bottom: marca * (h - 16) + 4, width: "100%", height: 7, backgroundColor: cruzou > 0.5 ? N.papelL : N.tinta, borderTop: `2px dashed ${N.papelL}`, boxSizing: "border-box" }} /> : null}
        <div style={{ position: "absolute", left: 14, top: 22, width: 12, height: h - 60, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.6)" }} />
      </div>
      {marca !== undefined ? <div style={{ position: "absolute", left: -24, top: h - 8 - marca * (h - 16) - 14, width: 0, height: 0, borderTop: "12px solid transparent", borderBottom: "12px solid transparent", borderLeft: `20px solid ${N.tinta}`, transform: `scale(${1 + 0.5 * cruzou})` }} /> : null}
      <div style={{ ...TXT, left: w / 2, top: h + 14, fontSize: 46, padding: "6px 14px", borderRadius: 8, backgroundColor: N.tinta, color: c, border: `3px solid ${N.papelL}`, transform: "translateX(-50%)", opacity: 0.8 + 0.2 * aceso }}>{rotulo}</div>
    </div>
  );
};

// ---------- câmera e tempo ----------
export const idx = (t: number, cs: number[]) => { let i = 0; cs.forEach((c, j) => { if (t >= c) i = j; }); return i; };
export const u01 = (t: number, a: number, b: number) => c01((t - a) / (b - a));
export const soco = (t: number, em: number, f = 0.12, dur = 0.35) => 1 - f * pulso(t, em, dur);
/** centro horizontal da área segura (x 60–940): a cena 3D é centrada em x = 500, entre os dois medidores */
export const DX = 40;
/** câmera em p olhando para a; k empurra em direção ao alvo; o alvo cai em (540 − dx, 960) na tela */
export const C = (p: Vec3, a: Vec3 = [0, 0, 0], fov = 30, k = 0, rol = 0, dx = DX): Pov => {
  const q: Vec3 = [mix(p[0], a[0], k), mix(p[1], a[1], k), mix(p[2], a[2], k)], d = [a[0] - q[0], a[1] - q[1], a[2] - q[2]], D = Math.hypot(d[0], d[1], d[2]) || 1, n = Math.hypot(d[0], d[2]) || 1, r = [-d[2] / n, 0, d[0] / n];
  const w = (dx * 2 * D * Math.tan((fov * Math.PI) / 360)) / 1920;
  return olha([q[0] + r[0] * w, q[1], q[2] + r[2] * w], [a[0] + r[0] * w, a[1], a[2] + r[2] * w], fov, rol);
};
export { bola };

