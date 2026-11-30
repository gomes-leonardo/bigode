/// <reference lib="dom" />
// Texturas procedurais (canvas + ruído com seed): sem download e sem licença de terceiros.
// Equiretangulares e amostradas na esfera (ruído 3D), então não têm costura.
import * as THREE from "three";

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** value noise 3D com seed + fbm */
export const criarRuido = (seed: number) => {
  const r = mulberry32(seed);
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const val = new Float32Array(256).map(() => r());
  const h = (x: number, y: number, z: number) => val[perm[perm[perm[x & 255] + (y & 255)] + (z & 255)]];
  const s = (t: number) => t * t * (3 - 2 * t);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const ruido = (x: number, y: number, z: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = s(x - xi), yf = s(y - yi), zf = s(z - zi);
    const x00 = lerp(h(xi, yi, zi), h(xi + 1, yi, zi), xf);
    const x10 = lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), xf);
    const x01 = lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), xf);
    const x11 = lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), xf);
    return lerp(lerp(x00, x10, yf), lerp(x01, x11, yf), zf);
  };
  const fbm = (x: number, y: number, z: number, oitavas = 5) => {
    let a = 0.5, f = 1, soma = 0, norm = 0;
    for (let i = 0; i < oitavas; i++) {
      soma += a * ruido(x * f, y * f, z * f);
      norm += a;
      a *= 0.5;
      f *= 2.03;
    }
    return soma / norm;
  };
  return { ruido, fbm, aleatorio: r };
};

type RGB = [number, number, number];
const hex = (c: string): RGB => {
  const n = parseInt(c.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (e0: number, e1: number, v: number) => {
  const t = clamp01((v - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** pinta um mapa equiretangular chamando fn(x,y,z,lat) para cada pixel */
const pintar = (w: number, h: number, fn: (x: number, y: number, z: number, lat: number) => [number, number, number, number?]) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  for (let j = 0; j < h; j++) {
    const lat = Math.PI / 2 - (j / h) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let i = 0; i < w; i++) {
      const lon = (i / w) * Math.PI * 2;
      const [r, g, b, a] = fn(cl * Math.cos(lon), sl, cl * Math.sin(lon), lat);
      const k = (j * w + i) * 4;
      img.data[k] = r;
      img.data[k + 1] = g;
      img.data[k + 2] = b;
      img.data[k + 3] = a ?? 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
};

const comoTextura = (canvas: HTMLCanvasElement, cor = true) => {
  const t = new THREE.CanvasTexture(canvas);
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

export type Mapas = { mapa: THREE.Texture; relevo?: THREE.Texture; nuvens?: THREE.Texture };

export const texturaTerra = (seed = 7, w = 1024, h = 512): Mapas => {
  const { fbm } = criarRuido(seed);
  const n2 = criarRuido(seed + 101);
  const oceano: RGB = hex("#0B3A7A"), raso: RGB = hex("#1E6FB8"), verde: RGB = hex("#3E7D35"), seco: RGB = hex("#A08A55"), gelo: RGB = hex("#F2F5F8");
  const mapa = pintar(w, h, (x, y, z, lat) => {
    const e = fbm(x * 1.8 + 3, y * 1.8, z * 1.8, 6);
    const polo = Math.abs(lat) / (Math.PI / 2);
    if (polo > 0.86 + (e - 0.5) * 0.1) return gelo;
    if (e < 0.52) return mix(oceano, raso, smooth(0.42, 0.52, e)) as RGB;
    const umid = fbm(x * 3 + 9, y * 3, z * 3, 4);
    return mix(verde, seco, smooth(0.45, 0.62, umid + Math.abs(lat) * -0.15 + (Math.abs(lat) < 0.45 ? 0.08 : 0))) as RGB;
  });
  const nuvens = pintar(w, h, (x, y, z) => {
    const c = n2.fbm(x * 3, y * 6, z * 3, 6);
    return [255, 255, 255, Math.round(smooth(0.5, 0.72, c) * 230)];
  });
  return { mapa: comoTextura(mapa), nuvens: comoTextura(nuvens) };
};

export const texturaLua = (seed = 3, w = 1024, h = 512): Mapas => {
  const { fbm, aleatorio } = criarRuido(seed);
  const crateras = Array.from({ length: 90 }, () => {
    const u = aleatorio() * 2 - 1, th = aleatorio() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    return { c: [s * Math.cos(th), u, s * Math.sin(th)], r: 0.03 + Math.pow(aleatorio(), 3) * 0.22 };
  });
  const alt = (x: number, y: number, z: number) => {
    let v = fbm(x * 2.5, y * 2.5, z * 2.5, 6) * 0.6;
    for (const k of crateras) {
      const d = Math.hypot(x - k.c[0], y - k.c[1], z - k.c[2]) / k.r;
      if (d < 1.3) v += d < 1 ? -0.25 * (1 - d * d) : 0.18 * (1.3 - d) / 0.3;
    }
    return v;
  };
  const claro: RGB = hex("#C9C7C2"), escuro: RGB = hex("#5C5B58");
  const mapa = pintar(w, h, (x, y, z) => {
    const mar = smooth(0.5, 0.56, fbm(x * 1.3 + 5, y * 1.3, z * 1.3, 4));
    const v = clamp01(0.35 + alt(x, y, z));
    return mix(mix(escuro, claro, v), escuro, mar * 0.55) as RGB;
  });
  const relevo = pintar(w / 2, h / 2, (x, y, z) => {
    const v = Math.round(clamp01(0.5 + alt(x, y, z)) * 255);
    return [v, v, v];
  });
  return { mapa: comoTextura(mapa), relevo: comoTextura(relevo, false) };
};

export const texturaSaturno = (seed = 11, w = 1024, h = 512): Mapas => {
  const { fbm } = criarRuido(seed);
  const cores = ["#E3CE9B", "#C9A86A", "#EFE0B8", "#B89060", "#D9BE85"].map(hex);
  const mapa = pintar(w, h, (x, y, z, lat) => {
    const turb = (fbm(x * 4, y * 1.5, z * 4, 4) - 0.5) * 0.25;
    const b = (Math.sin((lat + turb) * 22) * 0.5 + 0.5) * (cores.length - 1);
    const i = Math.floor(b);
    return mix(cores[i], cores[Math.min(i + 1, cores.length - 1)], b - i) as RGB;
  });
  return { mapa: comoTextura(mapa) };
};

/** faixas do anel: canvas 1D (raio → cor/alfa) */
export const texturaAnel = (seed = 13, w = 512): THREE.Texture => {
  const { ruido } = criarRuido(seed);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = 4;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, 4);
  for (let i = 0; i < w; i++) {
    const t = i / w;
    const divisao = t > 0.62 && t < 0.67 ? 0.1 : 1; // divisão de Cassini
    const a = clamp01((0.35 + 0.65 * ruido(t * 60, 0.5, 0.5)) * divisao * smooth(0, 0.08, t) * smooth(1, 0.9, t));
    const c = mix(hex("#9C8462"), hex("#E8D8B0"), ruido(t * 25, 3.1, 1.7));
    for (let j = 0; j < 4; j++) {
      const k = (j * w + i) * 4;
      img.data[k] = c[0];
      img.data[k + 1] = c[1];
      img.data[k + 2] = c[2];
      img.data[k + 3] = Math.round(a * 235);
    }
  }
  ctx.putImageData(img, 0, 0);
  return comoTextura(canvas);
};

/** planeta genérico rochoso/gasoso tingido pela cor */
export const texturaGenerica = (cor: string, seed = 21, w = 1024, h = 512): Mapas => {
  const { fbm } = criarRuido(seed);
  const base = hex(cor);
  const escuro = mix(base, [0, 0, 0], 0.55), claro = mix(base, [255, 255, 255], 0.35);
  const mapa = pintar(w, h, (x, y, z) => {
    const v = fbm(x * 2.2, y * 2.2, z * 2.2, 6);
    return mix(escuro, claro, smooth(0.3, 0.72, v)) as RGB;
  });
  return { mapa: comoTextura(mapa) };
};

/** halo radial (aditivo) para o Sol */
export const texturaHalo = (cor: string, w = 256): THREE.Texture => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = w;
  const ctx = canvas.getContext("2d")!;
  const [r, g, b] = hex(cor);
  const grad = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(0.28, `rgba(${r},${g},${b},0.55)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.14)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, w);
  return comoTextura(canvas);
};
