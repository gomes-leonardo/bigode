// Kit "pimenta" (Shorts Explica Só): utilitários puros, sem estado. Tudo é função do quadro (60 fps) e de semente fixa.
import * as THREE from "three";

export const FPS = 60;

/** gerador pseudoaleatório determinístico (mulberry32) */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** cubic-bezier CSS (x1,y1,x2,y2) como função de 0..1 */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (bx(m) < x) lo = m;
      else hi = m;
    }
    return by((lo + hi) / 2);
  };
};

/** entrada/saída de objeto e texto: cubic-bezier(0.16, 1, 0.3, 1) */
export const EASE_OBJ = bezier(0.16, 1, 0.3, 1);
/** câmera: ease in-out cubic-bezier(0.45, 0, 0.15, 1) */
export const EASE_CAM = bezier(0.45, 0, 0.15, 1);

/** progresso 0..1 com a curva de objeto, começando em f0 e durando d quadros */
export const entra = (f: number, f0: number, d = 12) => EASE_OBJ(clamp((f - f0) / d));
/** progresso 0..1 com a curva de câmera entre f0 e f1 */
export const camT = (f: number, f0: number, f1: number) => EASE_CAM(clamp((f - f0) / (f1 - f0)));
/** rampa suave (smoothstep) entre dois quadros, para luz e brilho (nunca flash) */
export const rampa = (f: number, f0: number, f1: number) => smooth(f0, f1, f);

/** mola amortecida analítica (sem estado): 0 -> 1 a partir de f0, com leve sobrepasso; d = quadros até assentar */
export const mola = (f: number, f0: number, d = 24, zeta = 0.55) => {
  if (f <= f0) return 0;
  const t = (f - f0) / d;
  const w = 7.0;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const v = 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
  return t >= 3 ? 1 : v;
};

/** tremida amortecida (do objeto, nunca da câmera) */
export const tremida = (f: number, f0: number, amp: number, d = 40, ciclos = 5) => {
  if (f < f0 || f > f0 + d) return 0;
  const t = (f - f0) / d;
  return amp * Math.sin(t * ciclos * Math.PI * 2) * Math.pow(1 - t, 2) * smooth(0, 0.08, t);
};

// ---------- ruído 3D (gradiente, determinístico) para deformar geometria ----------
const PERM = (() => {
  const r = rng(1234567);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  return [...p, ...p];
})();
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h: number, x: number, y: number, z: number) => {
  const g = h & 15;
  const u = g < 8 ? x : y;
  const v = g < 4 ? y : g === 12 || g === 14 ? x : z;
  return ((g & 1) === 0 ? u : -u) + ((g & 2) === 0 ? v : -v);
};
export const ruido3 = (x: number, y: number, z: number) => {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  z -= Math.floor(z);
  const u = fade(x);
  const v = fade(y);
  const w = fade(z);
  const A = PERM[X] + Y;
  const AA = PERM[A] + Z;
  const AB = PERM[A + 1] + Z;
  const B = PERM[X + 1] + Y;
  const BA = PERM[B] + Z;
  const BB = PERM[B + 1] + Z;
  return lerp(
    lerp(lerp(grad(PERM[AA], x, y, z), grad(PERM[BA], x - 1, y, z), u), lerp(grad(PERM[AB], x, y - 1, z), grad(PERM[BB], x - 1, y - 1, z), u), v),
    lerp(lerp(grad(PERM[AA + 1], x, y, z - 1), grad(PERM[BA + 1], x - 1, y, z - 1), u), lerp(grad(PERM[AB + 1], x, y - 1, z - 1), grad(PERM[BB + 1], x - 1, y - 1, z - 1), u), v),
    w,
  );
};
export const fbm3 = (x: number, y: number, z: number, oit = 4) => {
  let s = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < oit; i++) {
    s += a * ruido3(x * f, y * f, z * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s;
};

export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type V3 = [number, number, number];
export const cor = (hex: string) => new THREE.Color(hex);
/** cor em espaço linear (para os shaders próprios) */
export const linear = (hex: string, k = 1) => {
  const c = new THREE.Color(hex);
  return new THREE.Vector3(c.r * k, c.g * k, c.b * k);
};
