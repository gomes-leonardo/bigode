// Base do Short "mosca": POV (câmera da mosca), cena com sol e sombra, pós-efeito do OLHO COMPOSTO (mosaico hexagonal,
// olho de peixe de quase 360° e tela dividida), e os utilitários de malha (peça + contorno de desenho).
// Unidade = centímetro. Tudo em Three.js via @remotion/three; nada de som ou imagem sintetizada fora da cena.
import React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { CenaEspaco, NANQUIM as N, matContorno, type Cam } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";

export const AMBAR = "#E9A23B", AMBAR_L = "#FAD27F", AMBAR_S = "#8F5413"; // âmbar translúcido: RESERVADO ao corpo da mosca
export const SOL: Vec3 = [0.1, 0.8, -0.59]; // de onde vem o sol da manhã (entra pela janela da parede norte)
export const VFOV = 78, INCL = -0.14; // campo vertical do POV e inclinação padrão (o horizonte fica acima do meio)

// ---------- utilitários de malha ----------
export const rng = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const _tex = new Map<string, THREE.CanvasTexture>();
export const pinta = (k: string, w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void, rep = false, cor = true) => {
  if (!_tex.has(k)) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!, rng(k.length * 811 + w + h * 3)); const t = new THREE.CanvasTexture(c); if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; _tex.set(k, t); }
  return _tex.get(k)!;
};
const _g: Record<string, THREE.BufferGeometry> = {};
export const G = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => (_g[k] ??= f()) as T;
export const bola = (n = 24) => G(`bola${n}`, () => new THREE.SphereGeometry(1, n, Math.max(8, Math.round(n * 0.66))));
const r3 = (x: number) => Math.round(x * 1000) / 1000;
export const cx = (x: number, y: number, z: number) => G(`cx${r3(x)}_${r3(y)}_${r3(z)}`, () => new THREE.BoxGeometry(x, y, z));
export const cil = (r1: number, r2: number, h: number, n = 20) => G(`cil${r1}_${r2}_${h}_${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n));
const _m = new Map<string, THREE.Material>();
export const mat = <T extends THREE.Material>(k: string, f: () => T): T => { if (!_m.has(k)) _m.set(k, f()); return _m.get(k) as T; };
export const cor = (c: string, r = 0.9) => mat(`c${c}_${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
export const liso = (c: string, a = 1) => mat(`b${c}_${a}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: a < 1, opacity: a, depthWrite: a >= 1 }));
export const casca = (e: number, c: string = N.tinta) => mat(`k${e}_${c}`, () => matContorno(e, false, c));
/** contorno para malha instanciada (o do kit ignora instanceMatrix) */
export const cascaI = (e: number, c: string = N.tinta) => mat(`ki${e}_${c}`, () => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uE: { value: e }, uC: { value: new THREE.Color(c) } },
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
export const Pc: React.FC<Tr & { g: THREE.BufferGeometry; m: THREE.Material | THREE.Material[]; k?: THREE.Material | null; sombra?: boolean; recebe?: boolean; ordem?: number; children?: React.ReactNode }> = ({ g, m, k = null, p, r, s, sombra = true, recebe = true, ordem = 0, children }) => (
  <group position={p} rotation={r} scale={s}><mesh geometry={g} material={m} castShadow={sombra} receiveShadow={recebe} renderOrder={ordem} />{k ? <mesh geometry={g} material={k} /> : null}{children}</group>
);
/** caixa de canto a canto (a = mínimo, b = máximo) */
export const Cx: React.FC<{ a: Vec3; b: Vec3; m: THREE.Material | THREE.Material[]; k?: number; sombra?: boolean }> = ({ a, b, m, k = 0.12, sombra = true }) => (
  <Pc g={cx(b[0] - a[0], b[1] - a[1], b[2] - a[2])} m={m} k={k ? casca(k) : null} p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} sombra={sombra} />
);
/** malha instanciada (+ contorno) atualizada a cada quadro por `f` */
export const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; k?: THREE.Material | null; n: number; f: (i: number, o: THREE.Object3D) => void; sombra?: boolean; ordem?: number }> = ({ g, m, k = null, n, f, sombra = true, ordem = 0 }) => {
  const a = React.useRef<THREE.InstancedMesh>(null), b = React.useRef<THREE.InstancedMesh>(null), o = React.useMemo(() => new THREE.Object3D(), []);
  React.useLayoutEffect(() => {
    for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); f(i, o); o.updateMatrix(); a.current?.setMatrixAt(i, o.matrix); b.current?.setMatrixAt(i, o.matrix); }
    if (a.current) a.current.instanceMatrix.needsUpdate = true;
    if (b.current) b.current.instanceMatrix.needsUpdate = true;
  });
  return (<><instancedMesh ref={a} args={[g, m, n]} castShadow={sombra} receiveShadow frustumCulled={false} renderOrder={ordem} />{k ? <instancedMesh ref={b} args={[g, k, n]} frustumCulled={false} /> : null}</>);
};
const _Y = new THREE.Vector3(0, 1, 0);
/** segmento redondo de `a` até `b` (raio `r` em a, `r2` em b) com uma bolinha na junta `a` */
export const Seg: React.FC<{ a: Vec3; b: Vec3; r: number; r2?: number; m: THREE.Material; k?: THREE.Material | null; junta?: boolean; sombra?: boolean }> = ({ a, b, r, r2 = r, m, k = null, junta = true, sombra = true }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() || 1e-4, q = new THREE.Quaternion().setFromUnitVectors(_Y, d.multiplyScalar(1 / L));
  const g = G(`seg${r3(r)}_${r3(r2)}`, () => new THREE.CylinderGeometry(r2, r, 1, 14, 1));
  return (<>
    <group position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[1, L, 1]}><mesh geometry={g} material={m} castShadow={sombra} receiveShadow />{k ? <mesh geometry={g} material={k} /> : null}</group>
    {junta ? <Pc g={bola(14)} m={m} k={k} p={a} s={r * 1.04} sombra={sombra} /> : null}
  </>);
};

// ---------- POV ----------
export type Pov = { p: Vec3; yaw?: number; pitch?: number; rol?: number; fov?: number };
/** direção do olhar: yaw 0 = norte (−z), positivo vira à esquerda (oeste); pitch positivo olha para cima */
export const dirPov = (yaw = 0, pitch = 0): Vec3 => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
export const camPov = (o: Pov): Cam => { const d = dirPov(o.yaw, o.pitch ?? INCL); return { pos: o.p, alvo: [o.p[0] + d[0] * 10, o.p[1] + d[1] * 10, o.p[2] + d[2] * 10], fov: o.fov ?? VFOV, rolagem: o.rol ?? 0 }; };
/** grupo preso ao corpo da mosca: na posição da câmera, com o yaw e a rolagem dela; `nivel` 1 = corpo nivelado com a
 *  superfície (patas tocam o chão), 0 = preso ao olhar (as patas ficam no rodapé do quadro para onde quer que se olhe) */
export const Preso: React.FC<{ pov: Pov; nivel?: number; esc?: number; children?: React.ReactNode }> = ({ pov, nivel = 1, esc = 1, children }) => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(((pov.pitch ?? INCL) - INCL) * (1 - nivel), pov.yaw ?? 0, -(pov.rol ?? 0), "YXZ"));
  return <group position={pov.p} quaternion={q} scale={esc}>{children}</group>;
};

// ---------- pós-efeito: o olho composto ----------
export type EfeitoP = {
  /** tamanho da faceta hexagonal em px (0 = sem mosaico) */ hex?: number;
  /** cobertura do mosaico: 0 = nada; ~0,15 = só as bordas; ≥ 1,3 = a tela toda */ cob?: number;
  /** 1 = o mosaico também desce do alto do quadro */ modo?: number;
  /** quanto de imagem cabe dentro de cada faceta (0 = cor chapada/borrão, 1 = imagem inteira) */ lente?: number;
  /** olho de peixe: ângulo (rad) a partir do eixo do olhar na borda de cima/baixo do quadro (0 = desligado) */ ang?: number;
  /** tela dividida: dois grupos da cena, um por metade (mesma câmera) */ split?: [React.RefObject<THREE.Group | null>, React.RefObject<THREE.Group | null>];
  /** multiplicador final de luz (1 = normal) */ luz?: number;
  /** embaralha: cada faceta mostra um pedaço deslocado da cena (fração do quadro) */ emb?: number;
  /** grupo (no referencial do corpo) desenhado NÍTIDO por cima do efeito, com câmera própria: as patas, como HUD de jogo; continua fazendo sombra na cena */ hud?: React.RefObject<THREE.Group | null>;
};
const FRAG = `uniform sampler2D tA; uniform sampler2D tB; uniform samplerCube tCubo; uniform vec2 uRes; uniform float uHex; uniform float uCob; uniform float uModo; uniform float uLente; uniform float uAng; uniform float uSplit; uniform float uLuz; uniform float uEmb; uniform mat3 uRot; varying vec2 vUv;
vec3 cena(vec2 px){ vec2 uv = clamp(px / uRes, 0.003, 0.997);
  if (uAng > 0.01) { vec2 q = (px - 0.5 * uRes) / (0.5 * uRes.y); float r = max(length(q), 1e-5); if (r * uAng > 3.1416) return vec3(0.024, 0.012, 0.007); float th = r * uAng; vec3 d = vec3(sin(th) * q / r, -cos(th)); return textureCube(tCubo, uRot * d).rgb; }
  if (uSplit > 0.5) { return uv.x < 0.5 ? texture2D(tA, vec2(uv.x + 0.25, uv.y)).rgb : texture2D(tB, vec2(uv.x - 0.25, uv.y)).rgb; }
  return texture2D(tA, uv).rgb; }
vec4 hexa(vec2 p, float s){ vec2 r = vec2(1.0, 1.7320508), h = r * 0.5; vec2 a = mod(p / s, r) - h, b = mod(p / s - h, r) - h; vec2 g = dot(a, a) < dot(b, b) ? a : b; vec2 c = p - g * s; vec2 ag = abs(g);
  float d = max(dot(ag, normalize(r)), ag.x); return vec4(c, d * 2.0, fract(sin(dot(floor(c / s * 2.0 + 0.5), vec2(127.1, 311.7))) * 43758.5453)); }
void main(){ vec2 px = vUv * uRes; vec3 col = cena(px);
  if (uHex > 0.5 && uCob > 0.001) { vec4 h = hexa(px - 0.5 * uRes, uHex); vec2 c = h.xy + 0.5 * uRes; vec2 n = (c - 0.5 * uRes) / (0.5 * uRes);
    float mb = 1.0 - max(abs(n.x), abs(n.y)); float mt = (0.5 - 0.5 * n.y) * 1.5; float m = mix(mb, min(mb, mt), uModo);
    float a = smoothstep(0.0, 0.10, uCob - m - (h.w - 0.5) * 0.24);
    if (a > 0.002 && h.z < a * 1.03) { vec2 dd = (vec2(h.w, fract(h.w * 57.31 + 0.37)) - 0.5) * uEmb * uRes; vec3 f = cena(c + dd + (px - c) * uLente);
      if (uLente < 0.05) { float o = uHex * 0.3; f = 0.36 * f + 0.16 * (cena(c + dd + vec2(o, 0.0)) + cena(c + dd - vec2(o, 0.0)) + cena(c + dd + vec2(0.0, o)) + cena(c + dd - vec2(0.0, o))); }
      float e = h.z / max(a, 0.001); vec2 g = normalize(px - c + 1e-4);
      f *= 1.0 + 0.11 * dot(g, vec2(-0.6, 0.8)) * smoothstep(0.3, 1.0, e); f = mix(f, f * vec3(0.40, 0.31, 0.25), smoothstep(0.84, 0.97, e)); col = f; } }
  gl_FragColor = vec4(col * uLuz, 1.0);
  #include <colorspace_fragment>
}`;
export const Efeito: React.FC<EfeitoP> = (p) => {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  const R = React.useMemo(() => {
    const novo = () => { const a = new THREE.WebGLRenderTarget(1080, 1920, { samples: 4 }); a.texture.colorSpace = THREE.SRGBColorSpace; return a; };
    const cuboRT = new THREE.WebGLCubeRenderTarget(1536, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); cuboRT.texture.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fragmentShader: FRAG, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      uniforms: { tA: { value: null }, tB: { value: null }, tCubo: { value: cuboRT.texture }, uRes: { value: new THREE.Vector2(1080, 1920) }, uHex: { value: 0 }, uCob: { value: 0 }, uModo: { value: 0 }, uLente: { value: 0 }, uAng: { value: 0 }, uSplit: { value: 0 }, uLuz: { value: 1 }, uEmb: { value: 0 }, uRot: { value: new THREE.Matrix3() } } });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); quad.frustumCulled = false;
    const cena2 = new THREE.Scene(); cena2.add(quad);
    return { a: novo(), b: novo(), cuboRT, cubo: new THREE.CubeCamera(0.1, 3000, cuboRT), m, cena2, cam2: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam: new THREE.Vector2(), hudCam: new THREE.PerspectiveCamera(VFOV, 1080 / 1920, 0.02, 200), v1: new THREE.Vector3(), v2: new THREE.Vector3(), qi: new THREE.Quaternion().setFromEuler(new THREE.Euler(INCL, 0, 0)) };
  }, []);
  React.useEffect(() => () => { R.a.dispose(); R.b.dispose(); R.cuboRT.dispose(); R.m.dispose(); }, [R]);
  const ref = React.useRef(p); ref.current = p;
  useFrame(() => {
    const q = ref.current, u = R.m.uniforms; gl.getDrawingBufferSize(R.tam);
    if (R.a.width !== R.tam.x || R.a.height !== R.tam.y) { R.a.setSize(R.tam.x, R.tam.y); R.b.setSize(R.tam.x, R.tam.y); }
    u.uRes.value.copy(R.tam); u.uHex.value = q.hex ?? 0; u.uCob.value = q.cob ?? 0; u.uModo.value = q.modo ?? 0; u.uLente.value = q.lente ?? 0; u.uAng.value = q.ang ?? 0; u.uLuz.value = q.luz ?? 1; u.uEmb.value = q.emb ?? 0; u.uSplit.value = 0; u.tA.value = R.a.texture; u.tB.value = R.b.texture;
    const [ga, gb] = q.split ? [q.split[0].current, q.split[1].current] : [null, null];
    // HUD: na passada da cena as peças do grupo não pintam cor (mas fazem sombra) e as luzes dele ficam apagadas
    const hud = q.hud?.current ?? null, mats = new Set<THREE.Material>(), luzes: THREE.Light[] = [];
    if (hud) { hud.visible = true; hud.traverse((o) => { const m = (o as THREE.Mesh).material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => mats.add(x)); if ((o as THREE.Light).isLight) luzes.push(o as THREE.Light); });
      mats.forEach((m) => { m.userData.cw = m.colorWrite; m.userData.dw = m.depthWrite; m.colorWrite = false; m.depthWrite = false; }); luzes.forEach((l) => { l.visible = false; }); }
    if ((q.ang ?? 0) > 0.01) { R.cubo.position.copy(camera.position); gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; R.cubo.update(gl, scene); gl.shadowMap.autoUpdate = true; u.uRot.value.setFromMatrix4(camera.matrixWorld); }
    else if (ga && gb) { u.uSplit.value = 1; ga.visible = true; gb.visible = false; gl.setRenderTarget(R.a); gl.clear(); gl.render(scene, camera); ga.visible = false; gb.visible = true; gl.setRenderTarget(R.b); gl.clear(); gl.render(scene, camera); ga.visible = true; }
    else { gl.setRenderTarget(R.a); gl.clear(); gl.render(scene, camera); }
    gl.setRenderTarget(null); gl.clear(); gl.render(R.cena2, R.cam2);
    if (hud) { mats.forEach((m) => { m.colorWrite = m.userData.cw; m.depthWrite = m.userData.dw; }); luzes.forEach((l) => { l.visible = true; });
      // câmera própria do HUD: no referencial do corpo, com o campo e a inclinação padrão → as patas ficam SEMPRE no mesmo lugar da tela
      hud.updateWorldMatrix(true, false); hud.matrixWorld.decompose(R.v1, R.hudCam.quaternion, R.v2); R.hudCam.position.copy(R.v1); R.hudCam.quaternion.multiply(R.qi); R.hudCam.near = 0.05 * R.v2.y; R.hudCam.far = 60 * R.v2.y; R.hudCam.aspect = R.tam.x / R.tam.y; R.hudCam.updateProjectionMatrix(); R.hudCam.updateMatrixWorld();
      const ac = gl.autoClear; gl.autoClear = false; gl.clearDepth(); gl.render(hud, R.hudCam); gl.autoClear = ac; luzes.forEach((l) => { l.visible = false; }); }
  }, 1);
  return null;
};

// ---------- cena: sol com sombra + ambiente + pós-efeito ----------
const Sol: React.FC<{ dir: Vec3; alvo: Vec3; forca: number; area: number; dist: number }> = ({ dir, alvo, forca, area, dist }) => {
  const ref = React.useRef<THREE.DirectionalLight>(null), n = Math.hypot(...dir) || 1, pos: Vec3 = [alvo[0] + (dir[0] / n) * dist, alvo[1] + (dir[1] / n) * dist, alvo[2] + (dir[2] / n) * dist];
  React.useLayoutEffect(() => { const l = ref.current; if (!l) return; l.target.position.set(...alvo); l.target.updateMatrixWorld(); l.shadow.camera.left = -area; l.shadow.camera.right = area; l.shadow.camera.top = area; l.shadow.camera.bottom = -area; l.shadow.camera.near = dist * 0.05; l.shadow.camera.far = dist * 2 + area * 2; l.shadow.normalBias = area * 0.0014; l.shadow.camera.updateProjectionMatrix(); });
  return <directionalLight ref={ref} position={pos} intensity={Math.PI * forca} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0009} />;
};
export type CenaP = { pov: Pov; sol?: Vec3; alvo?: Vec3; amb?: number; dir?: number; area?: number; dist?: number; ef?: EfeitoP; fundo?: string; sobre?: React.ReactNode; children?: React.ReactNode };
/** `area` = meia largura da sombra em volta de `alvo` (padrão: o chão logo à frente da câmera) */
export const CenaM: React.FC<CenaP> = ({ pov, sol = SOL, alvo, amb = 0.62, dir = 0.95, area = 70, dist = 150, ef = {}, fundo = "#EFE6CF", sobre, children }) => {
  const f = dirPov(pov.yaw, 0), al: Vec3 = alvo ?? [pov.p[0] + f[0] * area * 0.6, pov.p[1] - 2, pov.p[2] + f[2] * area * 0.6];
  return (
    <CenaEspaco nanquim cam={camPov(pov)} estrelas={0} fundo={fundo} ambNq={amb} luzNq={0} camada2D={sobre}>
      <Sol dir={sol} alvo={al} forca={dir} area={area} dist={dist} />
      {children}
      <Efeito {...ef} />
    </CenaEspaco>
  );
};

// ---------- ruído ----------
export const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const ruido = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
export const fbm = (x: number, y: number) => 0.5 * ruido(x, y) + 0.25 * ruido(x * 2.1 + 5, y * 2.1 + 3) + 0.125 * ruido(x * 4.3 + 1, y * 4.3 + 9) + 0.0625 * ruido(x * 8.7, y * 8.7);
