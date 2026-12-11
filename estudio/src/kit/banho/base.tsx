// Kit "banho" (Short banho quente): base 3D em metros. Cena com câmera livre (Cam do nanquim3d), luz-chave manteiga de
// cima-esquerda com sombra, contraluz pérola, névoa quente; cores reservadas; texturas pintadas em canvas; tudo é função
// fechada do quadro (nada de estado entre quadros): o mesmo quadro sempre dá a mesma imagem.
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CameraLivre3D, type Cam } from "../nanquim3d";
import type { Vec3 } from "../Planeta3D";

// ---------- cores reservadas ----------
export const COR = {
  ceu: "#9ED6F7", ceuF: "#5DB4EA", ceuE: "#2E7FB8", // água / frio / morno
  coral: "#FF7A66", coralL: "#FFC2B4", coralF: "#E2563F", // calor, dano, alerta
  menta: "#5FE0B6", mentaF: "#2FB88C", // ok / seguro
  perola: "#F3F6FD", // vapor, contraluz, brilho
  mant: "#F7DC72", // luz, interrogação, palavra falada
  oleo: "#D9A441", oleoL: "#F0C873", oleoF: "#A8761F", // o ÓLEO e o creme
  creme: "#F3E6CF", rosa: "#F2C4B8", bege: "#E3CBA4", begeF: "#C9A87C", // pele
  fundo: "#1E140D", azulejo: "#3B2A1F", rejunte: "#1A110B", traco: "#2A1C12", ocreM: "#B88A4E", ocreMF: "#7E5A2C",
} as const;

// ---------- ruído determinístico ----------
export const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
export const rng = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const m3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const mixCor = (a: string, b: string, k: number) => { const h = (c: string, i: number) => parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16); return "#" + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * c01(k)).toString(16).padStart(2, "0")).join(""); };

// ---------- caches ----------
const _tex = new Map<string, THREE.Texture>();
export const pinta = (k: string, w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void, o: { rep?: boolean; cor?: boolean } = {}) => {
  if (!_tex.has(k)) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!, rng(k.length * 811 + w + h * 3)); const t = new THREE.CanvasTexture(c); if (o.cor !== false) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (o.rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; _tex.set(k, t); }
  return _tex.get(k)!;
};
const _g: Record<string, THREE.BufferGeometry> = {};
export const G = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => (_g[k] ??= f()) as T;
const _m = new Map<string, THREE.Material>();
export const mat = <T extends THREE.Material>(k: string, f: () => T): T => { if (!_m.has(k)) _m.set(k, f()); return _m.get(k) as T; };
export const std = (c: string, r = 0.6, m = 0) => mat(`s${c}_${r}_${m}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
export const basico = (c: string, a = 1) => mat(`b${c}_${a}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: a < 1, opacity: a, depthWrite: a >= 1 }));
export const bola = (n = 20) => G(`bola${n}`, () => new THREE.SphereGeometry(1, n, Math.max(8, Math.round(n * 0.7))));

/** malha instanciada atualizada a cada quadro por `f` (escala 0 = escondida) */
export const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; n: number; f: (i: number, o: THREE.Object3D) => void; sombra?: boolean; recebe?: boolean; ordem?: number }> = ({ g, m, n, f, sombra = false, recebe = false, ordem = 0 }) => {
  const a = React.useRef<THREE.InstancedMesh>(null), o = React.useMemo(() => new THREE.Object3D(), []);
  React.useLayoutEffect(() => {
    const im = a.current; if (!im) return;
    for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); f(i, o); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={a} args={[g, m, n]} castShadow={sombra} receiveShadow={recebe} frustumCulled={false} renderOrder={ordem} />;
};
const _Y = new THREE.Vector3(0, 1, 0), _v = new THREE.Vector3();
/** orienta o eixo Y do objeto ao longo de (dx, dy, dz) */
export const alinha = (o: THREE.Object3D, dx: number, dy: number, dz: number) => { _v.set(dx, dy, dz); const L = _v.length(); if (L < 1e-9) return; o.quaternion.setFromUnitVectors(_Y, _v.multiplyScalar(1 / L)); };

// ---------- câmera ----------
/** campo vertical (graus) de uma lente de `mm` num quadro em pé (sensor 36 mm na vertical) */
export const lente = (mm: number) => (2 * Math.atan(18 / mm) * 180) / Math.PI;
/** câmera em órbita: `yaw` 0 = olhando para −z (de frente para a parede do fundo), + gira para a direita; `el` + = de cima */
export const orbita = (alvo: Vec3, dist: number, yaw: number, el: number, fov: number, rol = 0): Cam => ({
  pos: [alvo[0] + dist * Math.sin(yaw) * Math.cos(el), alvo[1] + dist * Math.sin(el), alvo[2] + dist * Math.cos(yaw) * Math.cos(el)], alvo, fov, rolagem: rol,
});
export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({ pos: m3(a.pos, b.pos, k), alvo: m3(a.alvo, b.alvo, k), fov: mix(a.fov ?? 30, b.fov ?? 30, k), rolagem: mix(a.rolagem ?? 0, b.rolagem ?? 0, k) });
/** quaternion da câmera (para os sprites olharem para ela) */
export const quatCam = (cam: Cam) => { const c = new THREE.PerspectiveCamera(); c.position.set(...cam.pos); const r = cam.rolagem ?? 0; c.up.set(Math.sin(r), Math.cos(r), 0); c.lookAt(...cam.alvo); return c.quaternion.clone(); };

// ---------- cena ----------
const LuzChave: React.FC<{ alvo: Vec3; dir: Vec3; forca: number; area: number; cor: string }> = ({ alvo, dir, forca, area, cor }) => {
  const ref = React.useRef<THREE.DirectionalLight>(null), n = Math.hypot(...dir) || 1, d = area * 4, pos: Vec3 = [alvo[0] + (dir[0] / n) * d, alvo[1] + (dir[1] / n) * d, alvo[2] + (dir[2] / n) * d];
  React.useLayoutEffect(() => { const l = ref.current; if (!l) return; l.target.position.set(...alvo); l.target.updateMatrixWorld(); const c = l.shadow.camera; c.left = -area; c.right = area; c.top = area; c.bottom = -area; c.near = d * 0.05; c.far = d * 3; l.shadow.normalBias = area * 0.004; c.updateProjectionMatrix(); });
  return <directionalLight ref={ref} position={pos} color={cor} intensity={Math.PI * forca} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />;
};
export type CenaBP = {
  cam: Cam; children?: React.ReactNode;
  /** ponto que a luz-chave acompanha e meia largura da sombra (m) */ alvo?: Vec3; area?: number;
  /** multiplicadores de luz: chave manteiga, ambiente, contraluz pérola */ chave?: number; amb?: number; rim?: number;
  /** cor da luz-chave (manteiga) e do fundo */ corChave?: string; fundo?: string | null;
  /** névoa quente: [perto, longe] em m (null = sem) */ nevoa?: [number, number] | null;
  /** canvas transparente (camada da frente) */ transparente?: boolean;
  /** planos de recorte da câmera (m) */ near?: number; far?: number;
  /** cores da luz de céu/chão (hemisfério), do ambiente e da contraluz (padrão: as quentes de sempre) */ hemi?: [string, string]; corAmb?: string; corRim?: string;
};
export const CenaB: React.FC<CenaBP> = ({ cam, children, alvo = [0, 1, 0], area = 2, chave = 1, amb = 1, rim = 1, corChave = "#FFE7A8", fundo = COR.fundo, nevoa = null, transparente = false, near = 0.01, far = 60, hemi = ["#FFF1D6", "#3A2618"], corAmb = "#FFE9C9", corRim = COR.perola }) => (
  <AbsoluteFill style={{ backgroundColor: transparente || !fundo ? undefined : fundo }}>
    <ThreeCanvas width={1080} height={1920} shadows={!transparente} flat camera={{ position: [0, 0, 5], fov: 30, near, far }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
      <CameraLivre3D cam={cam} />
      {nevoa && fundo ? <fog attach="fog" args={[fundo, nevoa[0], nevoa[1]]} /> : null}
      <hemisphereLight args={[hemi[0], hemi[1], Math.PI * 0.42 * amb]} />
      <ambientLight intensity={Math.PI * 0.12 * amb} color={corAmb} />
      {transparente ? <directionalLight position={[-3, 5, 3]} intensity={Math.PI * 0.9 * chave} color={corChave} /> : <LuzChave alvo={alvo} dir={[-0.55, 0.85, 0.45]} forca={0.95 * chave} area={area} cor={corChave} />}
      <directionalLight position={[alvo[0] + 2.5, alvo[1] + 1.2, alvo[2] - 4]} intensity={Math.PI * 0.55 * rim} color={corRim} />
      <pointLight position={[alvo[0] - 0.4, alvo[1] + 0.8, alvo[2] + 1.6]} intensity={0.7 * amb} distance={0} decay={0} color="#FFD9A0" />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);
