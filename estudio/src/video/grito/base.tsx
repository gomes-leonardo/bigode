// Peças do Short "grito": a cabeça de boca aberta, os bonecos da rua, o cachorro, o carro, a rua de concreto com
// vidraças que tremem e estouram, a onda do grito (cascas e frentes: ÚNICA coisa vermelho-coral), o ouvido em corte e
// a faixa de ar. Tudo em Three.js (materiais Standard sob a luz dura da Cena do papel), com contorno de desenho.
// Unidade = metro; a boca de quem grita fica na ORIGEM (o chão está em y = −ALT).
import React from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { NANQUIM as N, matContorno, texFibraRelevo, type Cam } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, mix } from "../papel/base";

export const CORAL = "#F2553F", CORAL_L = "#FF9C86", CORAL_S = "#BF3526"; // vermelho-coral: RESERVADO à onda do grito
export const PELE = "#E6CDA4", PELE_S = "#C9A877", CABELO = "#5E4836", LABIO = "#C79A7A", DENTE = "#FBF5E2", LINGUA = "#B48A72", BOCA = "#2A1810";
export const ASFALTO = "#C6BAA0", CALCADA = "#E3D8BE", VIDRO = "#C7D3CB", CEU = "#EFE6CF";
export const ALT = 1.55, MEIA = 3.3, FACH = 4.8, HS = 0.115; // altura da boca, meia pista, plano das fachadas, escala da cabeça (m por unidade)
const CONCRETO = ["#DDD2B8", "#D2C6AA", "#E4DAC2", "#CBBFA2", "#D9CCAE"];

const rng = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const _tex = new Map<string, THREE.CanvasTexture>();
const pinta = (k: string, w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void, rep = false) => {
  if (!_tex.has(k)) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!, rng(k.length * 811 + w + h * 3)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; _tex.set(k, t); }
  return _tex.get(k)!;
};
const _g: Record<string, THREE.BufferGeometry> = {};
const G = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => (_g[k] ??= f()) as T;
const bola = (n = 24) => G(`bola${n}`, () => new THREE.SphereGeometry(1, n, Math.max(8, Math.round(n * 0.66))));
const cx = (x: number, y: number, z: number) => G(`cx${x}_${y}_${z}`, () => new THREE.BoxGeometry(x, y, z));
const cil = (r1: number, r2: number, h: number, n = 20) => G(`cil${r1}_${r2}_${h}_${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n));
/** cápsula que DESCE da origem: o eixo vai de y = 0 a y = −c (as pontas redondas sobram) */
const cap = (r: number, c: number) => G(`cap${r}_${c}`, () => { const g = new THREE.CapsuleGeometry(r, c, 6, 14); g.translate(0, -c / 2, 0); return g; });
const _m = new Map<string, THREE.Material>();
const mat = <T extends THREE.Material>(k: string, f: () => T): T => { if (!_m.has(k)) _m.set(k, f()); return _m.get(k) as T; };
const cor = (c: string, r = 0.95) => mat(`c${c}_${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
const liso = (c: string) => mat(`b${c}`, () => new THREE.MeshBasicMaterial({ color: c }));
const casca = (e: number, c: string = N.tinta) => mat(`k${e}_${c}`, () => matContorno(e, false, c));
/** contorno para malha instanciada (o do kit ignora instanceMatrix e desenharia todas as cópias na origem) */
const cascaI = (e: number, c: string = N.tinta) => mat(`ki${e}_${c}`, () => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uE: { value: e }, uC: { value: new THREE.Color(c) } },
  vertexShader: `uniform float uE; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;
  #ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  float L = length(n); p.xyz += (L > 0.0001 ? n / L : vec3(0.0)) * uE * step(0.0001, L); gl_Position = projectionMatrix * modelViewMatrix * p; }`,
  fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0);
  #include <colorspace_fragment>
}` }));

type Tr = { p?: Vec3; r?: Vec3; s?: Vec3 | number };
/** uma peça: malha + contorno de desenho (casca invertida) */
export const Pc: React.FC<Tr & { g: THREE.BufferGeometry; m: THREE.Material | THREE.Material[]; k?: THREE.Material | null; sombra?: boolean; children?: React.ReactNode }> = ({ g, m, k = null, p, r, s, sombra = true, children }) => (
  <group position={p} rotation={r} scale={s}><mesh geometry={g} material={m} castShadow={sombra} receiveShadow />{k ? <mesh geometry={g} material={k} /> : null}{children}</group>
);
/** malha instanciada (+ contorno) atualizada a cada quadro por `f` */
export const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; k?: THREE.Material | null; n: number; f: (i: number, o: THREE.Object3D) => void; sombra?: boolean }> = ({ g, m, k = null, n, f, sombra = true }) => {
  const a = React.useRef<THREE.InstancedMesh>(null), b = React.useRef<THREE.InstancedMesh>(null), o = React.useMemo(() => new THREE.Object3D(), []);
  React.useLayoutEffect(() => {
    for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); f(i, o); o.updateMatrix(); a.current?.setMatrixAt(i, o.matrix); b.current?.setMatrixAt(i, o.matrix); }
    if (a.current) a.current.instanceMatrix.needsUpdate = true;
    if (b.current) b.current.instanceMatrix.needsUpdate = true;
  });
  return (<><instancedMesh ref={a} args={[g, m, n]} castShadow={sombra} receiveShadow frustumCulled={false} />{k ? <instancedMesh ref={b} args={[g, k, n]} frustumCulled={false} /> : null}</>);
};

// =====================================================================================================================
// A ONDA DO GRITO (coral): cascas esféricas com borda de fresnel, frentes no chão e nas fachadas, ar desfocado em 2D
// =====================================================================================================================
const VERT_ONDA = `varying vec3 vN; varying vec3 vV; varying vec3 vD; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vD = normalize(position); gl_Position = projectionMatrix * mv; }`;
const FRAG_ONDA = `uniform vec3 uC; uniform vec3 uS; uniform vec3 uL; uniform float uA; uniform float uP; uniform float uF; uniform float uDir; uniform float uT; varying vec3 vN; varying vec3 vV; varying vec3 vD;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){ float k = 1.0 - abs(dot(normalize(vN), normalize(vV))); float rim = pow(k, uP); float linha = smoothstep(0.84, 0.95, k);
  float fr = mix(1.0, smoothstep(-0.55, 0.25, vD.z), uDir); float n = 0.82 + 0.36 * nz(vD.xy * 7.0 + vD.z * 3.0 + uT);
  float a = clamp((rim * uA * n + uF) * fr + linha * uA * 0.55 * fr, 0.0, 1.0);
  vec3 c = mix(mix(uL, uC, smoothstep(0.15, 0.75, k)), uS, linha * 0.75); gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;
/** r = raio (m); a = força da borda; p = expoente do fresnel (menor = casca mais grossa); f = véu no miolo; dir = some atrás da cabeça */
export type CascaP = { r: number; a: number; p?: number; f?: number; dir?: number };
export const Cascas: React.FC<{ lista: CascaP[]; t: number; max?: number; pos?: Vec3 }> = ({ lista, t, max = 12, pos = [0, 0, 0] }) => {
  const mats = React.useMemo(() => Array.from({ length: max }, () => new THREE.ShaderMaterial({ vertexShader: VERT_ONDA, fragmentShader: FRAG_ONDA, transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: { uC: { value: new THREE.Color(CORAL) }, uS: { value: new THREE.Color(CORAL_S) }, uL: { value: new THREE.Color(CORAL_L) }, uA: { value: 0 }, uP: { value: 2.6 }, uF: { value: 0 }, uDir: { value: 0 }, uT: { value: 0 } } })), [max]);
  const g = G("casca", () => new THREE.SphereGeometry(1, 96, 64));
  return (<group position={pos}>{lista.slice(0, max).map((c, i) => {
    if (c.a <= 0.004 || c.r <= 0.0005) return null;
    const u = mats[i].uniforms; u.uA.value = c.a; u.uP.value = c.p ?? 2.6; u.uF.value = c.f ?? 0; u.uDir.value = c.dir ?? 0; u.uT.value = t * 1.7 + i * 3.1;
    return <mesh key={i} geometry={g} material={mats[i]} scale={c.r} renderOrder={30 + i} />;
  })}</group>);
};
const VERT_FRENTE = `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG_FRENTE = `uniform float uR[6]; uniform float uA[6]; uniform float uW; uniform vec3 uC; uniform vec3 uS; varying vec2 vP;
void main(){ float d = length(vP); float a = 0.0; float l = 0.0;
  for (int i = 0; i < 6; i++) { float x = d - uR[i]; float w = uW * (0.5 + 0.1 * uR[i]); float b = smoothstep(-w, 0.0, x) * (1.0 - smoothstep(0.0, 0.05 * w + 0.01, x)); a = max(a, b * b * uA[i]); l = max(l, (1.0 - smoothstep(0.0, 0.04 * w + 0.012, abs(x + 0.02 * w))) * uA[i]); }
  if (a + l < 0.004) discard; gl_FragColor = vec4(mix(uC, uS, l * 0.8), clamp(a * 0.8 + l * 0.6, 0.0, 1.0));
  #include <colorspace_fragment>
}`;
/** a frente da onda riscada num plano (chão ou fachada): faixa coral com a borda de fora dura e a de dentro esfumada. `raios` já no plano */
export const Frente: React.FC<Tr & { raios: number[]; forcas: number[]; larg?: number; tam?: [number, number] }> = ({ raios, forcas, larg = 1, tam = [180, 180], p, r }) => {
  const m = React.useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT_FRENTE, fragmentShader: FRAG_FRENTE, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uR: { value: [0, 0, 0, 0, 0, 0] }, uA: { value: [0, 0, 0, 0, 0, 0] }, uW: { value: 1 }, uC: { value: new THREE.Color(CORAL) }, uS: { value: new THREE.Color(CORAL_S) } } }), []);
  const R = [0, 0, 0, 0, 0, 0], A = [0, 0, 0, 0, 0, 0]; raios.slice(0, 6).forEach((x, i) => { R[i] = x; A[i] = x > 0.01 ? forcas[i] ?? 0 : 0; });
  m.uniforms.uR.value = R; m.uniforms.uA.value = A; m.uniforms.uW.value = larg;
  if (!A.some((x) => x > 0.004)) return null;
  return <mesh geometry={G(`plano${tam[0]}_${tam[1]}`, () => new THREE.PlaneGeometry(tam[0], tam[1]))} material={m} position={p} rotation={r} renderOrder={20} />;
};
/** frentes de uma lista de cascas no chão (y = −ALT) e nas duas fachadas (x = ±FACH) */
export const FrentesRua: React.FC<{ lista: CascaP[]; larg?: number; fach?: boolean; K?: number }> = ({ lista, larg = 1, fach = true }) => {
  const corta = (h: number) => lista.map((c) => (c.r > h ? Math.sqrt(c.r * c.r - h * h) : 0)), fs = lista.map((c) => Math.min(1, c.a * 1.15));
  return (<>
    <Frente raios={corta(ALT)} forcas={fs} larg={larg} p={[0, -ALT + 0.035, 0]} r={[-Math.PI / 2, 0, 0]} />
    {fach ? <Frente raios={corta(FACH)} forcas={fs} larg={larg} tam={[180, 70]} p={[-FACH + 0.13, 0, 0]} r={[0, Math.PI / 2, 0]} /> : null}
    {fach ? <Frente raios={corta(FACH)} forcas={fs} larg={larg} tam={[180, 70]} p={[FACH - 0.13, 0, 0]} r={[0, -Math.PI / 2, 0]} /> : null}
  </>);
};
/** raio na tela (px) de uma casca de raio R centrada no alvo da câmera (0 = a câmera já está dentro dela) */
export const raioTela = (R: number, cam: Cam) => {
  const d = Math.hypot(cam.pos[0] - cam.alvo[0], cam.pos[1] - cam.alvo[1], cam.pos[2] - cam.alvo[2]);
  return R >= d * 0.985 ? 0 : ((960 / Math.tan(((cam.fov ?? 30) * Math.PI) / 360)) * R) / Math.sqrt(d * d - R * R);
};
/** o ar deformado: um anel de desfoque logo atrás de cada borda coral (2D, casado com as cascas pelo raio na tela) */
export const ArDeformado: React.FC<{ raios: number[]; forca?: number; larg?: number; cx?: number; cy?: number }> = ({ raios, forca = 5, larg = 0.2, cx = 540, cy = 960 }) => {
  const rs = raios.filter((r) => r > 40 && r < 1700).sort((a, b) => a - b);
  if (!rs.length || forca < 0.3) return null;
  const st: string[] = ["transparent 0px"]; let ult = 0;
  rs.forEach((r) => { const w = Math.max(16, r * larg), a = Math.max(ult + 1, r - w), b = Math.max(a + 1, r - w * 0.3); st.push(`transparent ${a.toFixed(0)}px`, `black ${b.toFixed(0)}px`, `black ${(r - 2).toFixed(0)}px`, `transparent ${r.toFixed(0)}px`); ult = r; });
  const mk = `radial-gradient(circle at ${cx}px ${cy}px, ${st.join(", ")})`;
  return <div style={{ position: "absolute", inset: 0, backdropFilter: `blur(${forca.toFixed(1)}px)`, WebkitBackdropFilter: `blur(${forca.toFixed(1)}px)`, maskImage: mk, WebkitMaskImage: mk }} />;
};

// =====================================================================================================================
// A CABEÇA (unidade própria: raio ≈ 1; o centro da BOCA é a origem; o rosto olha para +z)
// =====================================================================================================================
const texPele = () => pinta("pele", 512, 512, (g, r) => {
  g.fillStyle = PELE; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) { const x = r() * 512, y = r() * 512, q = 18 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, i % 2 ? "rgba(201,168,119,0.2)" : "rgba(246,231,202,0.4)"); gr.addColorStop(1, "rgba(201,168,119,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,112,70,${0.05 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 1.6, 1.6); }
}, true);
const texBoca = () => pinta("boca", 256, 256, (g) => { const gr = g.createRadialGradient(128, 118, 6, 128, 128, 128); gr.addColorStop(0, "#150A06"); gr.addColorStop(0.6, "#2A160D"); gr.addColorStop(0.86, "#553222"); gr.addColorStop(1, "#7A4E36"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const texCabelo = () => pinta("cabelo", 512, 512, (g, r) => { g.fillStyle = CABELO; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 420; i++) { g.strokeStyle = i % 3 ? "rgba(43,29,20,0.5)" : "rgba(140,112,84,0.5)"; g.lineWidth = 1 + r() * 2.4; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 10 - r() * 20, y + 30, x + 16 - r() * 32, y + 60, x + 20 - r() * 40, y + 90 + r() * 50); g.stroke(); } }, true);
const zRosto = (x: number, y: number, a: number) => -0.75 + 0.74 * Math.sqrt(Math.max(0.03, 1 - (x / 0.78) ** 2 - ((y + 0.12 * a) / (0.95 + 0.14 * a)) ** 2));
const _labio = new Map<string, THREE.TubeGeometry>();
/** `abre` 0..1 = quanto a boca está aberta (1 = no meio do grito); `corpo` = pescoço e ombros (o close) */
export const Cabeca: React.FC<Tr & { abre?: number; corpo?: boolean; simples?: boolean }> = ({ abre = 1, corpo = true, simples = false, p, r, s }) => {
  const a = Math.round(c01(abre) * 40) / 40, yc = -0.1 - 0.1 * a, hh = 0.07 + 0.37 * a, hw = 0.3 + 0.07 * a, z0 = zRosto(0, yc, a);
  const pele = mat("pele", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texPele(), bumpMap: texFibraRelevo(), bumpScale: 0.1, roughness: 0.82 }));
  const k1 = casca(0.014), k2 = casca(0.008), sombra = cor(PELE_S, 0.9), cab = mat("cabelo", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texCabelo(), roughness: 0.9 }));
  const kl = `${a}`; if (!_labio.has(kl)) { const pts = Array.from({ length: 44 }, (_, i) => { const th = (i / 44) * Math.PI * 2, x = hw * 1.05 * Math.cos(th), y = yc + (hh + 0.02) * 1.04 * Math.sin(th) + (Math.sin(th) > 0 ? 0.02 * Math.cos(2 * th) : 0); return new THREE.Vector3(x, y, zRosto(x, y, a) + 0.03); }); _labio.set(kl, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 88, 0.058, 10, true)); }
  const dentes = (cima: boolean) => [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((i) => {
    const x = i * 0.074, q = 1 - (x / hw) ** 2; if (q < 0.18) return null;
    const alto = (cima ? (Math.abs(i) < 1 ? 0.17 : Math.abs(i) < 2 ? 0.15 : 0.12) : 0.09) * Math.min(1, 0.35 + a), borda = yc + (cima ? 1 : -1) * hh * Math.sqrt(q), y = cima ? borda + 0.035 - alto / 2 : borda - 0.02 + alto / 2;
    return <Pc key={`${cima}${i}`} g={cx(0.068, 1, 0.045)} m={cor(DENTE, 0.5)} k={k2} p={[x, y, zRosto(x, borda, a) + 0.035 - 0.25 * x * x]} r={[0, -x * 0.5, 0]} s={[1, alto, 1]} sombra={false} />;
  });
  return (
    <group position={p} rotation={r} scale={s}>
      <Pc g={bola(48)} m={pele} k={k1} p={[0, 0.8, -0.98]} s={[0.96, 1.12, 1.04]} />
      <Pc g={bola(48)} m={pele} k={k1} p={[0, -0.12 * a, -0.75]} s={[0.78, 0.95 + 0.14 * a, 0.74]} />
      <Pc g={bola(24)} m={pele} p={[0.47, 0.4 + 0.05 * a, -0.42]} s={[0.3, 0.26, 0.3]} /><Pc g={bola(24)} m={pele} p={[-0.47, 0.4 + 0.05 * a, -0.42]} s={[0.3, 0.26, 0.3]} />
      {/* a boca: fundo escuro, garganta, língua, dentes, lábios */}
      <mesh geometry={bola(40)} material={mat("fundoboca", () => new THREE.MeshBasicMaterial({ map: texBoca() }))} position={[0, yc, z0 - 0.045]} scale={[0.09, hh, hw]} rotation={[0, -Math.PI / 2, 0]} />
      {a > 0.3 ? <mesh geometry={bola(20)} material={liso("#100704")} position={[0, yc + hh * 0.12, z0 + 0.03]} scale={[hw * 0.5, hh * 0.46, 0.02]} /> : null}
      {a > 0.45 && !simples ? <Pc g={bola(14)} m={cor("#7C5A48", 0.6)} p={[0, yc + hh * 0.36, z0 + 0.055]} s={[0.035, 0.07, 0.03]} sombra={false} /> : null}
      {a > 0.2 ? <Pc g={bola(28)} m={cor(LINGUA, 0.55)} k={k2} p={[0, yc - hh * 0.58, z0 + 0.04]} s={[hw * 0.66, 0.05 + 0.1 * a, 0.085]} sombra={false} /> : null}
      {a > 0.2 && !simples ? <Pc g={cx(0.014, 1, 0.02)} m={liso("#8A634F")} p={[0, yc - hh * 0.5, z0 + 0.125]} s={[1, 0.1 + 0.1 * a, 1]} sombra={false} /> : null}
      {a > 0.12 ? dentes(true) : null}{a > 0.3 ? dentes(false) : null}
      <mesh geometry={_labio.get(kl)!} material={cor(LABIO, 0.6)} castShadow /><mesh geometry={_labio.get(kl)!} material={k2} />
      {/* nariz, sulcos, olhos apertados, sobrancelhas */}
      <Pc g={bola(24)} m={pele} k={k2} p={[0, 0.61, 0.1]} s={[0.17, 0.16, 0.2]} /><Pc g={bola(20)} m={pele} p={[0, 0.92, 0.0]} s={[0.11, 0.4, 0.14]} />
      {[-1, 1].map((l) => (<group key={l}>
        <Pc g={bola(16)} m={pele} k={k2} p={[l * 0.15, 0.56, 0.0]} s={[0.1, 0.1, 0.12]} />
        <mesh geometry={bola(12)} material={liso(BOCA)} position={[l * 0.08, 0.5, 0.11]} scale={[0.046, 0.03, 0.05]} />
        {simples ? null : <group position={[l * 0.27, 0.5, zRosto(0.27, 0.5, a) + 0.01]} rotation={[0.25, 0, l * 0.5]}><mesh geometry={cap(0.012, 0.52)} material={liso(N.tintaL)} /></group>}
        <Pc g={bola(16)} m={pele} p={[l * 0.38, 1.1, -0.04]} s={[0.2, 0.12, 0.1]} sombra={false} />
        <group position={[l * 0.22, 1.05, 0.065]} rotation={[0, 0, l * (Math.PI / 2 + 0.22)]}><mesh geometry={cap(0.016, 0.3)} material={liso(N.tinta)} /></group>
        {simples ? null : [0.5, -0.1].map((q, j) => <group key={j} position={[l * 0.5, 1.09, 0.0]} rotation={[0, 0, l * (Math.PI / 2 + q)]}><mesh geometry={cap(0.01, 0.13)} material={liso(N.tintaL)} /></group>)}
        <group position={[l * 0.17, 1.2, 0.07]} rotation={[0, 0, l * (Math.PI / 2 + 0.36)]}><mesh geometry={cap(0.04, 0.36)} material={cab} /><mesh geometry={cap(0.04, 0.36)} material={k2} /></group>
        <Pc g={bola(16)} m={pele} k={k1} p={[l * 0.97, 0.76, -1.0]} s={[0.09, 0.26, 0.17]} /><mesh geometry={bola(12)} material={sombra} position={[l * 1.02, 0.76, -0.97]} scale={[0.05, 0.16, 0.1]} />
      </group>))}
      <Pc g={bola(40)} m={cab} k={k1} p={[0, 1.04, -1.12]} s={[1.0, 1.02, 1.06]} />
      {corpo ? (<>
        <Pc g={cil(0.4, 0.46, 1.5, 28)} m={pele} k={k1} p={[0, -1.5, -1.05]} />
        <Pc g={G("ombros", () => new THREE.CapsuleGeometry(0.68, 2.3, 8, 24))} m={cor("#CFC4A8", 0.95)} k={k1} p={[0, -2.75, -1.12]} r={[0, 0, Math.PI / 2]} s={[1, 1, 0.8]} />
        <Pc g={G("gola", () => new THREE.TorusGeometry(0.5, 0.09, 10, 28))} m={cor("#BFB392", 0.95)} k={k2} p={[0, -2.08, -1.05]} r={[Math.PI / 2 - 0.12, 0, 0]} />
      </>) : null}
    </group>
  );
};

// =====================================================================================================================
// BONECOS (metros; origem = os pés no chão; olham para +z)
// =====================================================================================================================
export type Pose = { hy: number; tronco: number; coxa: [number, number]; joelho: [number, number]; ombroX: [number, number]; ombroZ: [number, number]; cotX: [number, number]; cotZ: [number, number]; cab: [number, number]; tomba: number };
const P0: Pose = { hy: 0.93, tronco: 0.03, coxa: [0, 0], joelho: [0, 0], ombroX: [0, 0], ombroZ: [0.1, 0.1], cotX: [-0.15, -0.15], cotZ: [0, 0], cab: [0, 0], tomba: 0 };
export const POSES = {
  pe: P0,
  ouvido: { ...P0, hy: 0.9, tronco: 0.22, coxa: [-0.25, -0.2], joelho: [0.42, 0.36], ombroZ: [2.48, 2.48], cotZ: [2.23, 2.23], cotX: [0, 0], cab: [0.3, 0] } as Pose,
  joelhos: { ...P0, hy: 0.5, tronco: 0.5, coxa: [-0.12, -0.2], joelho: [1.7, 1.78], ombroZ: [2.48, 2.48], cotZ: [2.23, 2.23], cotX: [0, 0], cab: [0.45, 0] } as Pose,
  grita: { ...P0, hy: 0.9, tronco: 0.14, coxa: [-0.22, 0.16], joelho: [0.2, 0.12], ombroX: [0.3, 0.3], ombroZ: [0.42, 0.42], cotX: [-1.1, -1.1], cab: [0, 0] } as Pose,
  mole: { ...P0, hy: 0.86, tronco: 0.3, coxa: [-0.2, -0.1], joelho: [0.4, 0.3], ombroZ: [0.2, 0.2], cotX: [-0.2, -0.3], cab: [0.5, 0] } as Pose,
};
export const anda = (f: number): Pose => { const s = Math.sin(f), c = Math.cos(f); return { ...P0, hy: 0.92 + 0.012 * Math.cos(2 * f), tronco: 0.06, coxa: [-0.42 * s, 0.42 * s], joelho: [Math.max(0, 0.7 * c), Math.max(0, -0.7 * c)], ombroX: [0.4 * s, -0.4 * s], cotX: [-0.35, -0.35] }; };
const m2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export const mixPose = (a: Pose, b: Pose, k: number): Pose => (k <= 0 ? a : k >= 1 ? b : { hy: mix(a.hy, b.hy, k), tronco: mix(a.tronco, b.tronco, k), coxa: m2(a.coxa, b.coxa, k), joelho: m2(a.joelho, b.joelho, k), ombroX: m2(a.ombroX, b.ombroX, k), ombroZ: m2(a.ombroZ, b.ombroZ, k), cotX: m2(a.cotX, b.cotX, k), cotZ: m2(a.cotZ, b.cotZ, k), cab: m2(a.cab, b.cab, k), tomba: mix(a.tomba, b.tomba, k) });
const ROUPAS: [string, string][] = [["#CFC4A8", "#8E7B5E"], ["#BDAF90", "#6E5E4C"], ["#E4DAC2", "#A38C68"], ["#B9A98A", "#7A6850"], ["#D9CCAE", "#5B4534"]];
/** `sil` = silhueta chapada (linha 11); `semCabeca` = só o corpo (quem grita usa a Cabeca); `pulmao` 0..1 = os dois lobos claros no peito */
export const Boneco: React.FC<{ pose: Pose; pos?: Vec3; ry?: number; esc?: number; roupa?: number; sil?: boolean; semCabeca?: boolean; pulmao?: number }> = ({ pose, pos = [0, 0, 0], ry = 0, esc = 1, roupa = 0, sil = false, semCabeca = false, pulmao = -1 }) => {
  const S = "#3B2A1E", [c1, c2] = ROUPAS[roupa % ROUPAS.length], k = sil ? null : casca(0.013);
  const camisa = sil ? liso(S) : cor(c1), calca = sil ? liso(S) : cor(c2), pele = sil ? liso(S) : cor(PELE, 0.85), cab = sil ? liso(S) : cor(roupa % 2 ? "#4A382A" : CABELO, 0.9), sap = sil ? liso(S) : cor("#5B4534");
  return (
    <group position={pos} rotation={[0, ry, 0]} scale={esc}>
      <group position={[0, 0.2 * Math.sin(pose.tomba), 0]} rotation={[0, 0, pose.tomba]}>
        <group position={[0, pose.hy, 0]}>
          {[0, 1].map((i) => { const l = i ? -1 : 1; return (
            <group key={i} position={[l * 0.095, 0, 0]} rotation={[pose.coxa[i], 0, 0]}>
              <Pc g={cap(0.078, 0.44)} m={calca} k={k} />
              <group position={[0, -0.44, 0]} rotation={[pose.joelho[i], 0, 0]}><Pc g={cap(0.064, 0.42)} m={calca} k={k} /><Pc g={bola(14)} m={sap} k={k} p={[0, -0.44, 0.06]} s={[0.07, 0.05, 0.13]} /></group>
            </group>); })}
          <group rotation={[pose.tronco, 0, 0]}>
            <Pc g={bola(20)} m={calca} k={k} p={[0, 0.02, 0]} s={[0.185, 0.13, 0.13]} />
            <Pc g={G("tronco", () => { const g = new THREE.CapsuleGeometry(0.15, 0.34, 6, 18); g.translate(0, 0.3, 0); return g; })} m={camisa} k={k} s={[1.22, 1, 0.82]} />
            {pulmao >= 0 ? [-1, 1].map((l) => <mesh key={l} geometry={bola(16)} material={mat(`pulmao${Math.round(pulmao * 20)}`, () => new THREE.MeshBasicMaterial({ color: new THREE.Color("#F4EAD0").lerp(new THREE.Color(S), 1 - pulmao) }))} position={[l * 0.075, 0.32, 0.105]} scale={[0.06, 0.13 * (0.55 + 0.45 * pulmao), 0.02]} />) : null}
            {[0, 1].map((i) => { const l = i ? -1 : 1; return (
              <group key={i} position={[l * 0.215, 0.5, 0]} rotation={[pose.ombroX[i], 0, l * pose.ombroZ[i]]}>
                <Pc g={cap(0.054, 0.27)} m={camisa} k={k} />
                <group position={[0, -0.27, 0]} rotation={[pose.cotX[i], 0, l * pose.cotZ[i]]}><Pc g={cap(0.045, 0.24)} m={pele} k={k} /><Pc g={bola(12)} m={pele} k={k} p={[0, -0.27, 0]} s={0.058} /></group>
              </group>); })}
            {semCabeca ? null : (
              <group position={[0, 0.62, 0]} rotation={[pose.cab[0], pose.cab[1], 0]}>
                <Pc g={cil(0.05, 0.055, 0.1, 12)} m={pele} p={[0, 0, 0]} />
                <Pc g={bola(24)} m={pele} k={k} p={[0, 0.14, 0.01]} s={[0.1, 0.118, 0.108]} />
                <Pc g={bola(20)} m={cab} k={k} p={[0, 0.17, -0.015]} s={[0.106, 0.108, 0.112]} />
                {sil ? null : <Pc g={bola(10)} m={pele} p={[0, 0.125, 0.115]} s={[0.016, 0.022, 0.02]} sombra={false} />}
              </group>)}
          </group>
        </group>
      </group>
    </group>
  );
};
/** quem grita, de corpo inteiro: a BOCA fica na origem do mundo (pés em y = −ALT) */
export const Gritador: React.FC<{ abre?: number; tremor?: number; pose?: Pose }> = ({ abre = 1, tremor = 0, pose = POSES.grita }) => (
  <group rotation={[0, 0, tremor]}>
    <Cabeca abre={abre} corpo={false} simples s={HS} r={[-0.1, 0, 0]} />
    <Boneco pose={{ ...pose, tronco: pose.tronco - 0.04 }} semCabeca pos={[0, -ALT, -0.2]} esc={0.985} roupa={0} />
    <Pc g={cil(0.05, 0.055, 0.14, 12)} m={cor(PELE, 0.85)} k={casca(0.012)} p={[0, -0.14, -0.13]} r={[0.2, 0, 0]} />
  </group>
);
/** cachorro (origem = patas no chão; olha para +z); `vira` = ângulo da cabeça (rad), `alerta` 0..1 = orelhas em pé */
export const Cachorro: React.FC<{ pos?: Vec3; ry?: number; vira?: number; alerta?: number; rabo?: number }> = ({ pos = [0, 0, 0], ry = 0, vira = 0, alerta = 0, rabo = 0 }) => {
  const pelo = cor("#CDB083", 0.9), escuro = cor("#8E7353", 0.9), k = casca(0.011);
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <Pc g={G("cao-corpo", () => { const g = new THREE.CapsuleGeometry(0.115, 0.36, 6, 16); g.rotateX(Math.PI / 2); return g; })} m={pelo} k={k} p={[0, 0.36, 0]} s={[1, 1, 1]} />
      {[[-0.07, 0.17], [0.07, 0.17], [-0.07, -0.17], [0.07, -0.17]].map(([x, z], i) => <Pc key={i} g={cap(0.034, 0.27)} m={pelo} k={k} p={[x, 0.3, z]} r={[i < 2 ? -0.06 : 0.1, 0, 0]} />)}
      <group position={[0, 0.42, 0.22]} rotation={[0, vira, 0]}>
        <Pc g={cap(0.07, 0.14)} m={pelo} k={k} p={[0, 0, 0]} r={[-2.35, 0, 0]} />
        <group position={[0, 0.16, 0.1]} rotation={[0.1 - 0.25 * alerta, 0, 0]}>
          <Pc g={bola(20)} m={pelo} k={k} s={[0.095, 0.09, 0.105]} />
          <Pc g={bola(16)} m={pelo} k={k} p={[0, -0.025, 0.11]} s={[0.052, 0.045, 0.085]} /><Pc g={bola(10)} m={cor("#3B2A1E", 0.4)} p={[0, -0.012, 0.19]} s={0.022} sombra={false} />
          {[-1, 1].map((l) => <Pc key={l} g={bola(12)} m={escuro} k={k} p={[l * 0.075, mix(0.01, 0.1, alerta), -0.02]} r={[0, 0, l * mix(-0.5, 0.25, alerta)]} s={[0.03, 0.075, 0.05]} />)}
          {[-1, 1].map((l) => <mesh key={l} geometry={bola(8)} material={liso(N.tinta)} position={[l * 0.045, 0.02, 0.085]} scale={0.014} />)}
        </group>
      </group>
      <Pc g={cap(0.026, 0.22)} m={escuro} k={k} p={[0, 0.42, -0.26]} r={[-2.2 + 0.5 * rabo, 0, 0.5 * Math.sin(rabo * 9)]} />
    </group>
  );
};

// =====================================================================================================================
// CARRO (origem = centro, rodas no chão; a frente olha para +z); `luz` 0..1 = faróis e lanternas acesos
// =====================================================================================================================
const geoCarro = () => G("carro", () => {
  const s = new THREE.Shape(); s.moveTo(-2.05, 0.3);
  ([[-2.05, 0.74], [-1.78, 0.84], [-1.22, 0.88], [-0.78, 1.34], [0.32, 1.38], [0.98, 0.92], [1.76, 0.82], [2.05, 0.68], [2.05, 0.3], [1.63, 0.3]] as [number, number][]).forEach((q) => s.lineTo(q[0], q[1]));
  s.absarc(1.25, 0.3, 0.38, 0, Math.PI, false); s.lineTo(-0.87, 0.3); s.absarc(-1.25, 0.3, 0.38, 0, Math.PI, false); s.lineTo(-2.05, 0.3);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.56, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 12 }); g.translate(0, 0, -0.78); g.rotateY(-Math.PI / 2); return g;
});
const geoVidroCarro = () => G("carro-vidro", () => {
  const s = new THREE.Shape(); s.moveTo(-1.12, 0.92); s.lineTo(-0.74, 1.28); s.lineTo(0.28, 1.31); s.lineTo(0.84, 0.94); s.lineTo(-1.12, 0.92);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }); g.translate(0, 0, -0.85); g.rotateY(-Math.PI / 2); return g;
});
export const Carro: React.FC<{ pos?: Vec3; rot?: Vec3; luz?: number; tinta?: string; ordem?: THREE.EulerOrder }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], luz = 0, tinta = "#BDB093" }) => {
  const k = casca(0.022), farol = mat(`farol${Math.round(luz * 10)}`, () => new THREE.MeshStandardMaterial({ color: "#F6EFD8", emissive: "#FFF2B8", emissiveIntensity: 2.4 * luz, roughness: 0.3 }));
  return (
    <group position={pos} rotation={rot}>
      <Pc g={geoCarro()} m={cor(tinta, 0.55)} k={k} />
      <mesh geometry={geoVidroCarro()} material={cor("#6F6352", 0.25)} />
      <Pc g={cx(1.3, 0.4, 0.04)} m={cor("#6F6352", 0.25)} p={[0, 1.12, 0.66]} r={[-0.92, 0, 0]} sombra={false} /><Pc g={cx(1.3, 0.4, 0.04)} m={cor("#6F6352", 0.25)} p={[0, 1.1, -1.01]} r={[0.82, 0, 0]} sombra={false} />
      {[-1, 1].map((l) => [-1.25, 1.25].map((z) => (<group key={`${l}${z}`} position={[l * 0.76, 0.34, z]} rotation={[0, 0, Math.PI / 2]}><Pc g={cil(0.34, 0.34, 0.24, 24)} m={cor("#4A3A2C", 0.9)} k={casca(0.018)} /><Pc g={cil(0.17, 0.17, 0.26, 16)} m={cor("#E4DAC2", 0.5)} sombra={false} /></group>)))}
      {[-1, 1].map((l) => (<group key={l}>
        <Pc g={cx(0.36, 0.15, 0.08)} m={farol} k={casca(0.012)} p={[l * 0.56, 0.7, 2.06]} sombra={false} />
        <Pc g={cx(0.3, 0.12, 0.08)} m={farol} k={casca(0.012)} p={[l * 0.6, 0.74, -2.07]} sombra={false} />
        <mesh geometry={cx(0.012, 0.5, 0.02)} material={liso(N.tintaL)} position={[l * 0.835, 0.72, 0.12]} /><mesh geometry={cx(0.012, 0.02, 1.9)} material={liso(N.tintaL)} position={[l * 0.835, 0.9, -0.1]} />
      </group>))}
      <Pc g={cx(1.74, 0.14, 0.12)} m={cor("#8E7B5E", 0.7)} k={casca(0.014)} p={[0, 0.4, 2.08]} /><Pc g={cx(1.74, 0.14, 0.12)} m={cor("#8E7B5E", 0.7)} k={casca(0.014)} p={[0, 0.4, -2.08]} />
      {luz > 0.05 ? <pointLight color="#FFF0C0" position={[0, 0.7, 2.6]} intensity={5 * luz} distance={7} decay={1.5} /> : null}
    </group>
  );
};

// =====================================================================================================================
// A RUA: asfalto, calçadas, faixa de pedestre, prédios de concreto com vidraças, postes, placas e lixeiras
// =====================================================================================================================
export type Pred = { lado: -1 | 1; zc: number; larg: number; andares: number; cols: number; cor: string; alt: number; hi: boolean; i: number };
export const PREDIOS: Pred[] = (() => {
  const out: Pred[] = [];
  ([-1, 1] as const).forEach((lado) => { let z = 44, i = 0; while (z > -120) { const larg = 7.5 + Math.round(hash(i, lado * 7 + 3) * 4) * 1.0, andares = 4 + Math.floor(hash(i + 5, lado * 3 + 1) * 4.2), zc = z - larg / 2; out.push({ lado, zc, larg, andares, cols: Math.round(larg / 2.3), cor: CONCRETO[(i + (lado > 0 ? 2 : 0)) % CONCRETO.length], alt: 3.4 + (andares - 1) * 3.0 + 0.9, hi: zc + larg / 2 > -13 && zc - larg / 2 < -3, i: out.length }); z -= larg + (hash(i, lado * 11) < 0.22 ? 1.4 : 0); i++; } });
  return out;
})();
export type Janela = { p: Vec3; lado: -1 | 1; pred: number; i: number };
export const JANELAS: Janela[] = (() => {
  const out: Janela[] = [];
  PREDIOS.forEach((b) => { for (let f = 1; f < b.andares; f++) for (let c = 0; c < b.cols; c++) out.push({ p: [b.lado * FACH, -ALT + 3.4 + (f - 1) * 3.0 + 1.6, b.zc - b.larg / 2 + ((c + 0.5) * b.larg) / b.cols], lado: b.lado, pred: b.i, i: out.length }); });
  return out;
})();
const JW = 1.3, JH = 1.6;
const texParede = (b: Pred) => pinta(`parede${b.i}`, b.hi ? 2048 : 512, b.hi ? Math.min(4096, Math.round((2048 * b.alt) / b.larg)) : Math.round((512 * b.alt) / b.larg), (g, r) => {
  const W = g.canvas.width, H = g.canvas.height, px = W / b.larg, Y = (m: number) => H - m * px;
  g.fillStyle = b.cor; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, q = (0.4 + r() * 1.6) * px, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, i % 2 ? "rgba(120,100,70,0.10)" : "rgba(255,250,235,0.16)"); gr.addColorStop(1, "rgba(120,100,70,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < (b.hi ? 2600 : 300); i++) { g.fillStyle = `rgba(90,70,50,${0.04 + r() * 0.07})`; g.fillRect(r() * W, r() * H, 0.02 * px + 1, 0.02 * px + 1); }
  g.strokeStyle = "rgba(43,29,20,0.42)"; g.lineWidth = Math.max(1.5, 0.035 * px);
  for (let f = 1; f < b.andares; f++) { const y = Y(3.4 + (f - 1) * 3.0); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.fillStyle = "rgba(255,250,235,0.3)"; g.fillRect(0, y - 0.16 * px, W, 0.13 * px); }
  g.fillStyle = "rgba(255,250,235,0.35)"; g.fillRect(0, 0, W, 0.5 * px); g.fillStyle = "rgba(43,29,20,0.5)"; g.fillRect(0, 0.5 * px, W, Math.max(2, 0.05 * px));
  for (let f = 1; f < b.andares; f++) for (let c = 0; c < b.cols; c++) {
    const xc = ((c + 0.5) * W) / b.cols, yc = Y(3.4 + (f - 1) * 3.0 + 1.6), w = JW * px, h = JH * px;
    g.fillStyle = "#57493B"; g.fillRect(xc - w / 2, yc - h / 2, w, h); g.fillStyle = "#3F3329"; g.fillRect(xc - w / 2, yc - h / 2, w, h * 0.16);
    g.fillStyle = r() < 0.5 ? "rgba(214,200,170,0.5)" : "rgba(160,140,110,0.5)"; const cw = w * (0.25 + r() * 0.25); g.fillRect(r() < 0.5 ? xc - w / 2 : xc + w / 2 - cw, yc - h / 2 + h * 0.16, cw, h * 0.84);
    const gr = g.createLinearGradient(0, yc + h / 2, 0, yc + h / 2 + 0.7 * px); gr.addColorStop(0, "rgba(90,70,50,0.22)"); gr.addColorStop(1, "rgba(90,70,50,0)"); g.fillStyle = gr; g.fillRect(xc - w * 0.42, yc + h / 2, w * 0.84, 0.7 * px);
  }
  const porta = Math.floor(r() * b.cols);
  for (let c = 0; c < b.cols; c++) {
    const xc = ((c + 0.5) * W) / b.cols, w = (b.larg / b.cols) * px * 0.74, y0 = Y(2.75), y1 = Y(c === porta ? 0.02 : 0.75);
    g.fillStyle = c === porta ? "#6B5A47" : "#5E5040"; g.fillRect(xc - w / 2, y0, w, y1 - y0); g.strokeStyle = "#F1E8D0"; g.lineWidth = Math.max(2, 0.07 * px); g.strokeRect(xc - w / 2, y0, w, y1 - y0);
    if (c === porta) { g.strokeStyle = "rgba(43,29,20,0.6)"; g.lineWidth = Math.max(1, 0.03 * px); g.beginPath(); g.moveTo(xc, y0); g.lineTo(xc, y1); g.stroke(); } else { g.fillStyle = "rgba(230,220,195,0.35)"; g.fillRect(xc - w / 2 + 0.1 * px, y0 + 0.1 * px, w * 0.3, (y1 - y0) * 0.8); }
  }
  g.fillStyle = "rgba(43,29,20,0.35)"; g.fillRect(0, Y(0.32), W, 0.32 * px);
  g.strokeStyle = "rgba(43,29,20,0.22)"; g.lineWidth = Math.max(1, 0.02 * px);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H * 0.8 + 0.6 * px; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x + (j % 2) * 0.2 * px, y + j * 0.12 * px); g.lineTo(x + 0.5 * px + (j % 2) * 0.2 * px, y + j * 0.12 * px); g.stroke(); } }
});
const texAsfalto = () => pinta("asfalto", 512, 512, (g, r) => {
  g.fillStyle = ASFALTO; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { g.fillStyle = i % 3 ? `rgba(80,64,46,${0.05 + r() * 0.12})` : `rgba(255,250,236,${0.08 + r() * 0.14})`; const q = 1 + r() * 2.2; g.fillRect(r() * 512, r() * 512, q, q); }
  g.strokeStyle = "rgba(60,45,30,0.28)"; g.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { x += 24 - r() * 48; y += 10 + r() * 30; g.lineTo(x, y); } g.stroke(); }
}, true);
const texCalcada = () => pinta("calcada", 256, 256, (g, r) => {
  g.fillStyle = CALCADA; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(90,70,50,${0.04 + r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 1.5, 1.5); }
  g.strokeStyle = "rgba(43,29,20,0.34)"; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(256, i * 128); g.stroke(); }
}, true);
const texVidro = () => pinta("vidro", 256, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 320); gr.addColorStop(0, "#E3ECE4"); gr.addColorStop(0.5, VIDRO); gr.addColorStop(1, "#A9B8AE"); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "rgba(255,255,255,0.55)"; [[40, 26], [96, 12], [176, 30]].forEach(([x, w]) => { g.beginPath(); g.moveTo(x, 320); g.lineTo(x + w, 320); g.lineTo(x + w + 150, 0); g.lineTo(x + 150, 0); g.fill(); });
  g.fillStyle = "#F1E8D0"; g.fillRect(122, 0, 12, 320); g.fillRect(0, 150, 256, 12); g.strokeStyle = "rgba(43,29,20,0.55)"; g.lineWidth = 2; g.strokeRect(122, -2, 12, 324); g.strokeRect(-2, 150, 260, 12);
});
const geoCaixilho = () => G("caixilho", () => {
  const b = (x: number, y: number, z: number, px: number, py: number, pz: number) => { const g = new THREE.BoxGeometry(x, y, z); g.translate(px, py, pz); return g; };
  return mergeGeometries([b(0.12, 0.09, JW + 0.18, 0, JH / 2 + 0.045, 0), b(0.24, 0.09, JW + 0.3, 0.04, -JH / 2 - 0.045, 0), b(0.12, JH, 0.09, 0, 0, JW / 2 + 0.045), b(0.12, JH, 0.09, 0, 0, -JW / 2 - 0.045)])!;
});
const geoCaco = () => G("caco", () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0.5, 0, -0.42, -0.34, 0, 0.36, -0.42, 0.04]), 3)); g.computeVertexNormals(); return g; });
const CACOS = 7;
/** estado de uma vidraça: [treme 0..1, segundos desde que quebrou (< 0 = inteira)] */
export type EstadoVidro = (j: Janela) => [number, number];
const Vidracas: React.FC<{ t: number; estado?: EstadoVidro; ruina: number; lados: [boolean, boolean] }> = ({ t, estado, ruina, lados }) => {
  const vidro = mat("vidro", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texVidro(), roughness: 0.25, metalness: 0.1 })), caco = mat("caco", () => new THREE.MeshStandardMaterial({ color: "#DCE7DE", roughness: 0.2, side: THREE.DoubleSide }));
  const est = (j: Janela): [number, number] => { if (!lados[j.lado < 0 ? 0 : 1]) return [0, 99]; if (ruina > 0 && hash(j.i, 17) < ruina) return [0, 50]; return estado ? estado(j) : [0, -1]; };
  const algumCaco = !!estado && JANELAS.some((j) => { const q = estado(j)[1]; return q >= 0 && q < 2.4; });
  return (<>
    <Inst g={cx(0.035, JH, JW)} m={vidro} n={JANELAS.length} sombra={false} f={(i, o) => { const j = JANELAS[i], [tr, q] = est(j); if (q >= 0) { o.scale.set(0, 0, 0); return; } o.position.set(j.p[0] - j.lado * (0.03 + 0.03 * tr * Math.sin(t * 61 + i * 2.3)), j.p[1], j.p[2]); o.rotation.set(0, tr * 0.035 * Math.sin(t * 47 + i * 1.7), tr * 0.012 * Math.sin(t * 53 + i)); }} />
    <Inst g={geoCaixilho()} m={cor("#F1E8D0", 0.8)} k={cascaI(0.014)} n={JANELAS.length} f={(i, o) => { const j = JANELAS[i]; if (!lados[j.lado < 0 ? 0 : 1]) { o.scale.set(0, 0, 0); return; } o.position.set(j.p[0] - j.lado * 0.05, j.p[1], j.p[2]); o.rotation.set(0, j.lado < 0 ? 0 : Math.PI, 0); }} />
    {algumCaco ? <Inst g={geoCaco()} m={caco} n={JANELAS.length * CACOS} sombra={false} f={(n, o) => {
      const i = Math.floor(n / CACOS), c = n % CACOS, j = JANELAS[i], q = est(j)[1]; if (q < 0 || q > 2.4) { o.scale.set(0, 0, 0); return; }
      const h = (a: number) => hash(i * 7 + c, a), vx = -j.lado * (2.5 + 5.5 * h(1)), vy = 1.5 - 3 * h(2) + 1.2, vz = 4 * h(3) - 2, y0 = j.p[1] + (h(4) - 0.5) * JH, chao = -ALT + 0.03, tq = (-vy - Math.sqrt(vy * vy + 2 * 9.8 * (y0 - chao))) / -9.8, qq = Math.min(q, tq);
      o.position.set(j.p[0] - j.lado * 0.05 + vx * qq, y0 + vy * qq - 4.9 * qq * qq, j.p[2] + (h(5) - 0.5) * JW + vz * qq); o.rotation.set(q < tq ? qq * (4 + 9 * h(6)) : Math.PI / 2, qq * (3 + 7 * h(7)), h(8) * 6); const s = 0.22 + 0.42 * h(9); o.scale.set(s, s, s);
    }} /> : null}
  </>);
};
/** rachadura que cresce na fachada do lado `lado`, a partir de (y0, z0): segmentos em ziguezague com galhos; k = 0..1 */
export const Rachadura: React.FC<{ lado: -1 | 1; y0: number; z0: number; k: number; tam?: number; seed?: number }> = ({ lado, y0, z0, k, tam = 9, seed = 1 }) => {
  const segs = React.useMemo(() => { const r = rng(seed * 977), out: { a: [number, number]; b: [number, number]; ord: number; g: number }[] = []; const ramo = (y: number, z: number, ang: number, n: number, ord: number, g: number) => { for (let i = 0; i < n; i++) { const L = (0.35 + r() * 0.5) * (tam / 9), a2 = ang + (r() - 0.5) * 1.5, y2 = y + Math.sin(a2) * L, z2 = z + Math.cos(a2) * L; out.push({ a: [y, z], b: [y2, z2], ord: ord + i, g }); if (g > 0.012 && r() < 0.42) ramo(y2, z2, a2 + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.6), Math.ceil((n - i) * 0.5), ord + i + 1, g * 0.6); y = y2; z = z2; } }; ramo(y0, z0, Math.PI / 2 + 0.2, 18, 0, 0.045); ramo(y0, z0, -Math.PI / 2 + 0.5, 8, 0, 0.036); ramo(y0, z0, 0.3, 9, 1, 0.03); ramo(y0, z0, Math.PI - 0.2, 9, 1, 0.03); return out; }, [y0, z0, tam, seed]);
  const max = Math.max(...segs.map((s) => s.ord)) + 1;
  if (k <= 0) return null;
  return <Inst g={cx(0.03, 1, 1)} m={liso("#2B1D14")} n={segs.length} sombra={false} f={(i, o) => { const s = segs[i], v = c01(k * max - s.ord); if (v <= 0) { o.scale.set(0, 0, 0); return; } const dy = (s.b[0] - s.a[0]) * v, dz = (s.b[1] - s.a[1]) * v, L = Math.hypot(dy, dz); o.position.set(lado * (FACH - 0.02), s.a[0] + dy / 2, s.a[1] + dz / 2); o.rotation.set(Math.atan2(dy, dz) * -1, 0, 0); o.scale.set(1, s.g * (0.5 + 0.5 * v), L + 0.02); }} />;
};
export const POSTES: { x: number; z: number }[] = Array.from({ length: 9 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 3.85, z: 33 - i * 11.5 }));
/** objetos soltos da rua (lixeiras, placas, cones): [x, z, tipo] */
export const SOLTOS: [number, number, number][] = [[-3.9, 2.6, 0], [3.95, -7.5, 0], [-3.8, -13, 0], [3.8, 4.2, 1], [-3.75, -5.5, 1], [3.7, -15, 1], [1.4, -9.5, 2], [-0.9, -12.5, 2], [2.6, -17, 2], [-2.5, -20, 2], [1.7, 5.2, 2], [-1.3, 7.4, 2], [2.5, 8.6, 0], [-2.4, 4.6, 0], [0.6, 6.4, 2]];
export type EstadoSolto = { d?: number; sobe?: number; gira?: number; dobra?: number };
const Entulho: React.FC<{ ruina: number }> = ({ ruina }) => (ruina <= 0.02 ? null : (
  <Inst g={cx(1, 1, 1)} m={cor("#CFC3A6")} k={cascaI(0.014)} n={90} f={(i, o) => { if (hash(i, 31) > ruina * 1.1) { o.scale.set(0, 0, 0); return; } const lado = hash(i, 3) < 0.5 ? -1 : 1, perto = hash(i, 5) < 0.6, x = perto ? lado * (FACH - 0.3 - hash(i, 7) * 1.9) : (hash(i, 9) - 0.5) * 6, z = 12 - hash(i, 11) * 60, s = 0.12 + hash(i, 13) * (perto ? 0.5 : 0.22); o.position.set(x, -ALT + (Math.abs(x) > MEIA ? 0.14 : 0) + s * 0.3, z); o.rotation.set(hash(i, 15) * 3, hash(i, 17) * 3, hash(i, 19) * 3); o.scale.set(s * (0.6 + hash(i, 21)), s * 0.6, s * (0.6 + hash(i, 23))); }} />
));
export type RuaP = { t: number; vidro?: EstadoVidro; ruina?: number; poste?: (i: number) => number; solto?: (i: number, p: [number, number, number]) => EstadoSolto; lados?: [boolean, boolean]; zMin?: number; rachas?: React.ReactNode };
export const Rua: React.FC<RuaP> = ({ t, vidro, ruina = 0, poste, solto, lados = [true, true], zMin = -120, rachas }) => {
  const asf = mat("asfalto", () => { const tx = texAsfalto().clone(); tx.needsUpdate = true; tx.repeat.set(2, 50); return new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: tx, roughness: 1 }); });
  const calc = mat("calcada", () => { const tx = texCalcada().clone(); tx.needsUpdate = true; tx.repeat.set(1, 110); return new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: tx, roughness: 1 }); });
  const faixa = cor("#F3EBD6", 0.9), k = casca(0.03), kf = casca(0.014), metal = cor("#8E7B5E", 0.6), base = cor("#D0C4A8");
  return (
    <group>
      <mesh geometry={G("pista", () => new THREE.PlaneGeometry(2 * MEIA + 0.02, 170))} material={asf} rotation={[-Math.PI / 2, 0, 0]} position={[0, -ALT, -40]} receiveShadow />
      {[-1, 1].map((l) => (<group key={l}>
        <Pc g={G("calc", () => new THREE.BoxGeometry(FACH - MEIA, 0.15, 170))} m={[base, base, calc, base, base, base]} k={kf} p={[l * (MEIA + (FACH - MEIA) / 2), -ALT + 0.075, -40]} />
        <mesh geometry={cx(0.06, 0.16, 170)} material={cor("#BDB093")} position={[l * MEIA, -ALT + 0.08, -40]} />
      </group>))}
      {Array.from({ length: 30 }, (_, i) => <mesh key={i} geometry={cx(0.14, 0.012, 2.2)} material={faixa} position={[0, -ALT + 0.008, 38 - i * 5.2]} receiveShadow />).filter((_, i) => Math.abs(38 - i * 5.2 - 1.1) > 2.4)}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} geometry={cx(0.46, 0.012, 2.3)} material={faixa} position={[-2.9 + i * 0.725, -ALT + 0.008, 1.3]} receiveShadow />)}
      <Pc g={cil(0.36, 0.36, 0.02, 24)} m={cor("#A99A7E", 0.7)} k={casca(0.012)} p={[-1.3, -ALT + 0.012, -4.4]} sombra={false} />
      {PREDIOS.filter((b) => lados[b.lado < 0 ? 0 : 1] && b.zc + b.larg / 2 > zMin).map((b) => {
        const liso2 = cor(b.cor), frente = mat(`par${b.i}`, () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texParede(b), roughness: 1 })), prof = 9;
        return (<group key={b.i} position={[b.lado * (FACH + prof / 2), -ALT, b.zc]}>
          <Pc g={G(`pred${prof}_${b.alt}_${b.larg}`, () => new THREE.BoxGeometry(prof, b.alt, b.larg))} m={b.lado < 0 ? [frente, liso2, liso2, liso2, liso2, liso2] : [liso2, frente, liso2, liso2, liso2, liso2]} k={k} p={[0, b.alt / 2, 0]} />
          <Pc g={cx(prof + 0.3, 0.26, b.larg + 0.1)} m={cor("#BFB294")} k={casca(0.02)} p={[0, b.alt + 0.13, 0]} />
          {hash(b.i, 41) < 0.6 ? <Pc g={cx(1.6, 1.4, 1.6)} m={cor("#C9BC9F")} k={casca(0.02)} p={[-b.lado * (1.5 + hash(b.i, 43) * 2), b.alt + 0.96, (hash(b.i, 45) - 0.5) * b.larg * 0.5]} /> : null}
          {hash(b.i, 47) < 0.55 ? <Pc g={cx(1.0, 0.1, b.larg * 0.55)} m={cor(b.i % 2 ? "#F1E8D0" : "#BCAA86")} k={casca(0.016)} p={[-b.lado * (prof / 2 + 0.45), 2.95, (hash(b.i, 49) - 0.5) * b.larg * 0.3]} r={[0, 0, b.lado * 0.3]} /> : null}
        </group>);
      })}
      <Vidracas t={t} estado={vidro} ruina={ruina} lados={lados} />
      {rachas}
      {POSTES.map((q, i) => { const inc = poste ? poste(i) : 0, l = q.x < 0 ? 1 : -1; return (
        <group key={i} position={[q.x, -ALT + 0.15, q.z]} rotation={[inc * 0.6, 0, -l * inc * 0.25]}>
          <Pc g={cil(0.06, 0.085, 5.4, 12)} m={metal} k={kf} p={[0, 2.7, 0]} /><Pc g={cx(1.5, 0.07, 0.07)} m={metal} k={kf} p={[l * 0.72, 5.36, 0]} /><Pc g={cx(0.5, 0.11, 0.2)} m={cor("#F4ECD4", 0.4)} k={kf} p={[l * 1.4, 5.28, 0]} />
        </group>); })}
      {SOLTOS.map((q, i) => { const e = solto ? solto(i, q) : {}, d = e.d ?? 0, ang = Math.atan2(q[0], q[1]), x = q[0] + Math.sin(ang) * d, z = q[1] + Math.cos(ang) * d, y = -ALT + (Math.abs(q[0]) > MEIA && d < 0.3 ? 0.15 : 0) + (e.sobe ?? 0), g = e.gira ?? 0;
        return q[2] === 0 ? (<group key={i} position={[x, y + 0.42, z]} rotation={[g * 1.3, g * 0.7, g]}><Pc g={cil(0.27, 0.22, 0.84, 16)} m={cor("#A99A7E", 0.7)} k={kf} /><Pc g={cil(0.29, 0.29, 0.07, 16)} m={metal} k={kf} p={[0, 0.44, 0]} /></group>)
          : q[2] === 1 ? (<group key={i} position={[x, y, z]} rotation={[(e.dobra ?? 0) * Math.cos(ang) * 1.2 + g, 0, -(e.dobra ?? 0) * Math.sin(ang) * 1.2]}><Pc g={cil(0.035, 0.035, 2.5, 8)} m={metal} k={kf} p={[0, 1.25, 0]} /><Pc g={cil(0.3, 0.3, 0.04, 20)} m={cor("#F1E8D0", 0.6)} k={kf} p={[0, 2.35, 0.04]} r={[Math.PI / 2, 0, 0]} /><mesh geometry={cx(0.34, 0.07, 0.01)} material={liso(N.tintaL)} position={[0, 2.35, 0.065]} /></group>)
          : (<group key={i} position={[x, y, z]} rotation={[g * 1.6, g, g * 0.6]}><Pc g={cil(0.04, 0.17, 0.52, 14)} m={cor("#D8C9A4", 0.8)} k={kf} p={[0, 0.27, 0]} /><Pc g={cx(0.42, 0.03, 0.42)} m={cor("#B9A98A")} k={kf} p={[0, 0.015, 0]} /></group>);
      })}
      <Entulho ruina={ruina} />
    </group>
  );
};
/** poeira / grãos de ar suspensos na rua: `f` devolve a posição (ou null para sumir) */
export const Graos: React.FC<{ n: number; f: (i: number) => Vec3 | null; raio?: number; tom?: string }> = ({ n, f, raio = 0.03, tom = "#8E7B5E" }) => (
  <Inst g={G("grao", () => new THREE.SphereGeometry(1, 8, 6))} m={cor(tom, 0.8)} n={n} sombra={false} f={(i, o) => { const p = f(i); if (!p) { o.scale.set(0, 0, 0); return; } o.position.set(p[0], p[1], p[2]); const s = raio * (0.6 + 0.8 * hash(i, 77)); o.scale.set(s, s, s); }} />
);

// =====================================================================================================================
// O OUVIDO EM CORTE (unidade própria; o centro da MEMBRANA é a origem; a onda entra pela esquerda, eixo +x)
// =====================================================================================================================
const texCorte = () => pinta("corte", 512, 512, (g, r) => {
  g.fillStyle = "#EAD8B6"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(150,112,70,0.3)"; g.lineWidth = 2; for (let i = -12; i < 26; i++) { g.beginPath(); g.moveTo(i * 22, 0); g.lineTo(i * 22 + 512, 512); g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(150,112,70,${0.06 + r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
}, true);
const texMembrana = () => pinta("membrana", 256, 256, (g) => {
  const gr = g.createRadialGradient(118, 118, 4, 128, 128, 128); gr.addColorStop(0, "#FBF3DD"); gr.addColorStop(0.7, "#F0E1C0"); gr.addColorStop(1, "#D9C49C"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(150,112,70,0.3)"; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 14, 128 + Math.sin(a) * 14); g.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.stroke(); }
  [50, 86, 112].forEach((q) => { g.beginPath(); g.arc(128, 128, q, 0, Math.PI * 2); g.stroke(); });
});
const CANAL = 0.5, RM = 0.56, NF = 8;
const geoOuvido = () => G("ouvido", () => {
  const s = new THREE.Shape(); s.moveTo(-4.4, 8); s.lineTo(10, 8); s.lineTo(10, -8); s.lineTo(-4.4, -8);
  s.lineTo(-4.4, -CANAL - 0.5); s.quadraticCurveTo(-3.6, -CANAL - 0.1, -2.6, -CANAL - 0.06); s.bezierCurveTo(-1.6, -CANAL - 0.12, -0.9, -CANAL + 0.04, -0.05, -CANAL - 0.06);
  s.bezierCurveTo(0.3, -1.25, 1.9, -1.35, 2.2, -0.4); s.bezierCurveTo(2.4, 0.3, 2.3, 1.15, 1.5, 1.3); s.bezierCurveTo(0.8, 1.42, 0.25, 1.1, 0.05, CANAL + 0.06);
  s.bezierCurveTo(-0.9, CANAL + 0.14, -1.6, CANAL, -2.6, CANAL + 0.1); s.quadraticCurveTo(-3.6, CANAL + 0.18, -4.4, CANAL + 0.6); s.lineTo(-4.4, 8);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -1.7); return g;
});
const geoOrelha = () => G("orelha", () => {
  const s = new THREE.Shape(); s.moveTo(-4.4, CANAL + 0.6); s.bezierCurveTo(-4.9, 1.2, -5.0, 2.6, -5.6, 3.1); s.bezierCurveTo(-6.5, 3.5, -6.9, 2.2, -6.5, 0.9); s.bezierCurveTo(-6.3, 0.2, -6.5, -0.9, -6.2, -1.8); s.bezierCurveTo(-5.9, -2.9, -5.0, -2.9, -4.9, -2.0); s.bezierCurveTo(-4.85, -1.5, -4.6, -1.3, -4.4, -CANAL - 0.5); s.lineTo(-4.4, -8); s.lineTo(-4.75, -8); s.lineTo(-4.75, 8); s.lineTo(-4.4, 8); s.lineTo(-4.4, CANAL + 0.6);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, -1.7); return g;
});
/** `estufa` 0..1 = a membrana cedendo; `rompe` 0..1 = as abas abrindo; `frentes` = posição x de cada frente coral no canal; `t` para o tremor */
export const Ouvido: React.FC<{ t: number; estufa: number; rompe: number; frentes: { x: number; a: number }[] }> = ({ t, estufa, rompe, frentes }) => {
  const corte = mat("ocorte", () => { const tx = texCorte().clone(); tx.needsUpdate = true; tx.repeat.set(0.16, 0.16); return new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: tx, roughness: 1 }); }), fundo = cor("#C9AE86", 1), k = casca(0.035);
  const mem = mat("membrana", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texMembrana(), roughness: 0.5, side: THREE.DoubleSide })), osso = cor("#F6EDD6", 0.5), onda = React.useMemo(() => Array.from({ length: 7 }, () => new THREE.MeshBasicMaterial({ color: CORAL, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })), []);
  const aba = G("aba", () => { const g = new THREE.CircleGeometry(RM, 6, -Math.PI / NF, (2 * Math.PI) / NF); g.translate(-RM, 0, 0); return g; });
  const INC = 0.42; // a membrana fica oblíqua (como no ouvido de verdade) e meio de frente para a câmera
  return (
    <group>
      <Pc g={geoOuvido()} m={[corte, fundo]} k={k} />
      <Pc g={geoOrelha()} m={[mat("opele", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texPele(), roughness: 0.85 })), cor(PELE_S)]} k={k} />
      <mesh geometry={cx(15.2, 16.4, 0.1)} material={fundo} position={[2.6, 0, -1.76]} receiveShadow />
      {[1, -1].map((l) => <Pc key={l} g={cx(0.34, 7.2, 0.03)} m={cor(PELE, 0.9)} k={casca(0.012)} p={[-4.22, l * 4.4, 0.012]} sombra={false} />)}
      {/* caracol e canais (enfeite anatômico no fundo da cavidade) */}
      <Pc g={G("caracol", () => { const pts = Array.from({ length: 60 }, (_, i) => { const a = (i / 59) * Math.PI * 4.6, rr = 0.62 - 0.1 * (a / Math.PI); return new THREE.Vector3(3.15 + Math.cos(a) * rr, -0.55 + Math.sin(a) * rr, -0.5 - 0.02 * i); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.15, 10, false); })} m={cor("#E7D3AC", 0.7)} k={casca(0.02)} />
      {[0, 1, 2].map((i) => <Pc key={i} g={G("canalsemi", () => new THREE.TorusGeometry(0.46, 0.085, 8, 28))} m={cor("#E7D3AC", 0.7)} k={casca(0.02)} p={[3.0 + i * 0.22, 1.25 + (i % 2) * 0.2, -0.75]} r={[i * 0.9, i * 1.1, 0]} />)}
      {/* a membrana do tímpano: 8 abas presas na borda */}
      <group rotation={[0, -Math.PI / 2 + INC, 0]} position={[0, 0, -0.78]}>
        <Pc g={G("anel", () => new THREE.TorusGeometry(RM, 0.045, 8, 40))} m={cor("#D9C49C", 0.7)} k={casca(0.014)} sombra={false} />
        {Array.from({ length: NF }, (_, i) => { const fi = (i / NF) * Math.PI * 2, ab = -rompe * (0.75 + 0.6 * hash(i, 5)) - estufa * 0.2 * (1 - rompe) + (rompe > 0 && rompe < 1 ? 0.05 * Math.sin(t * 50 + i) : 0); return (
          <group key={i} rotation={[0, 0, fi]}><group position={[RM, 0, 0]} rotation={[0, ab, 0]}><mesh geometry={aba} material={mem} castShadow receiveShadow /></group></group>); })}
        {/* o cabo do martelo colado na membrana, e os ossinhos atrás */}
        <group position={[0, 0.12, -0.03 - 0.1 * estufa - 0.25 * rompe]} rotation={[0, 0, 0.2 + 0.8 * rompe]}><Pc g={cap(0.04, 0.5)} m={osso} k={casca(0.012)} p={[0, 0.3, 0]} /></group>
      </group>
      <group position={[0.42 + 0.14 * estufa + 0.3 * rompe, 0.5, -0.8]} rotation={[0, 0, -0.3 - 0.7 * rompe]}>
        <Pc g={bola(14)} m={osso} k={casca(0.012)} s={[0.17, 0.13, 0.12]} /><Pc g={cap(0.045, 0.42)} m={osso} k={casca(0.012)} p={[0.1, 0, 0]} r={[0, 0, 1.2]} />
        <Pc g={G("estribo", () => new THREE.TorusGeometry(0.13, 0.035, 8, 16))} m={osso} k={casca(0.01)} p={[0.62, -0.26, 0]} r={[0, 0.5, 0.3]} />
      </group>
      {/* as frentes da onda no canal: lâminas coral atravessando o corte */}
      {frentes.slice(0, 7).map((f, i) => { if (f.a <= 0.01) return null; onda[i].opacity = 0.62 * f.a; const alto = f.x < -0.1 ? CANAL * 2 + 0.08 + 0.5 * c01((-f.x - 2.6) / 1.8) : 1.9; return (
        <group key={i} position={[f.x, f.x < -0.1 ? 0 : 0.02, -0.82]} rotation={[0, 0, 0.06 * Math.sin(i * 2.1)]}>
          <mesh geometry={cx(0.05, 1, 1.66)} material={onda[i]} scale={[1, alto, 1]} renderOrder={40 + i} /><mesh geometry={cx(0.012, 1, 1.7)} material={liso(CORAL_S)} scale={[1, alto, 1]} position={[0.03, 0, 0]} renderOrder={41 + i} />
        </group>); })}
    </group>
  );
};

// =====================================================================================================================
// A FAIXA DE AR (unidade própria): grãos de ar num corredor; `f` devolve o x de cada grão (ou null) a partir do x de repouso
// =====================================================================================================================
export const FAIXA = { meio: 6, alto: 0.95, n: 1500 };
export const FaixaAr: React.FC<{ f: (x0: number, i: number) => number | null; faixas: { x: number; larg: number; a: number }[]; extra?: (i: number) => Vec3 | null; nExtra?: number; moldura?: [number, number][] }> = ({ f, faixas, extra, nExtra = 0, moldura = [[-FAIXA.meio, FAIXA.meio]] }) => {
  const mats = React.useMemo(() => Array.from({ length: 8 }, () => new THREE.MeshBasicMaterial({ color: CORAL, transparent: true, opacity: 0.3, depthWrite: false })), []), A = FAIXA.alto, fio = cor("#8E7B5E", 0.6);
  const yz = (i: number): [number, number] => [(hash(i, 3) * 2 - 1) * (A - 0.08), (hash(i, 5) * 2 - 1) * (A - 0.08)];
  return (
    <group>
      <Pc g={cx(14.6, 0.4, 7.4)} m={cor("#E9DFC6", 1)} k={casca(0.03)} p={[0.7, -A - 0.7, 0]} />
      {moldura.map(([a, b], j) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([y, z]) => <Pc key={`${j}${y}${z}`} g={cx(1, 0.045, 0.045)} m={fio} k={casca(0.012)} p={[(a + b) / 2, y * A, z * A]} s={[b - a, 1, 1]} />))}
      {moldura.flatMap(([a, b]) => [a, b]).map((x, j) => [[0, -1, 0], [0, 1, 0], [1, 0, -1], [1, 0, 1]].map(([v, y, z]) => <Pc key={`${j}${v}${y}${z}`} g={cx(0.045, 0.045, 0.045)} m={fio} p={[x, y * A, z * A]} s={v ? [1, (2 * A) / 0.045, 1] : [1, 1, (2 * A) / 0.045]} sombra={false} />))}
      <Inst g={G("graoAr", () => new THREE.SphereGeometry(1, 10, 8))} m={cor("#7E6A50", 0.7)} n={FAIXA.n} f={(i, o) => { const x0 = (hash(i, 1) * 2 - 1) * FAIXA.meio, x = f(x0, i); if (x === null) { o.scale.set(0, 0, 0); return; } const [y, z] = yz(i); o.position.set(x, y, z); const s = 0.05 + 0.03 * hash(i, 9); o.scale.set(s, s, s); }} />
      {extra && nExtra ? <Inst g={G("graoAr", () => new THREE.SphereGeometry(1, 10, 8))} m={cor("#7E6A50", 0.7)} n={nExtra} f={(i, o) => { const p = extra(i); if (!p) { o.scale.set(0, 0, 0); return; } o.position.set(p[0], p[1], p[2]); const s = 0.05 + 0.03 * hash(i, 9); o.scale.set(s, s, s); }} /> : null}
      {faixas.slice(0, 8).map((q, i) => { if (q.a <= 0.01) return null; mats[i].opacity = Math.min(0.85, q.a); return <mesh key={i} geometry={cx(1, 2 * A - 0.02, 2 * A - 0.02)} material={mats[i]} position={[q.x, 0, 0]} scale={[q.larg, 1, 1]} renderOrder={40 + i} />; })}
    </group>
  );
};
