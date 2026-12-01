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

// ---------- mapa da Terra (continentes aproximados à mão, lon/lat; sem download e sem licença de terceiros) ----------
type Poly = [number, number][];
export const CONTINENTES: Record<string, Poly> = {
  americaSul: [[-80, 10], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -6], [-39, -15], [-41, -22], [-48, -28], [-53, -34], [-58, -38], [-65, -42], [-68, -50], [-72, -54], [-75, -50], [-74, -40], [-72, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0], [-78, 6]],
  americaNorte: [[-168, 66], [-156, 71], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-62, 62], [-56, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-84, 30], [-90, 29], [-97, 26], [-97, 20], [-92, 18], [-88, 15], [-83, 9], [-78, 8], [-80, 7], [-86, 12], [-92, 14], [-105, 20], [-112, 30], [-117, 32], [-124, 40], [-124, 48], [-133, 56], [-150, 60], [-160, 58], [-165, 62]],
  groenlandia: [[-50, 60], [-42, 60], [-20, 70], [-18, 80], [-40, 83], [-60, 80], [-70, 76], [-55, 68]],
  africa: [[-17, 15], [-17, 21], [-13, 28], [-6, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [44, -2], [40, -15], [35, -24], [27, -34], [20, -35], [17, -29], [12, -17], [13, -6], [9, 4], [-4, 5], [-12, 7]],
  europa: [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [0, 50], [5, 53], [8, 57], [10, 59], [5, 62], [15, 69], [25, 71], [40, 68], [45, 65], [60, 68], [60, 55], [50, 45], [40, 41], [28, 41], [26, 38], [20, 40], [15, 38], [12, 44], [6, 43], [3, 42], [0, 39], [-6, 37]],
  reinoUnido: [[-6, 50], [1, 51], [2, 53], [-3, 58], [-6, 57], [-5, 53]],
  asia: [[26, 40], [36, 36], [35, 32], [43, 13], [52, 16], [57, 23], [60, 25], [67, 25], [73, 20], [77, 8], [80, 15], [87, 22], [92, 22], [98, 16], [98, 8], [103, 1], [104, 10], [109, 12], [108, 20], [110, 21], [117, 23], [121, 30], [122, 37], [121, 40], [125, 40], [127, 38], [129, 35], [130, 42], [140, 48], [142, 54], [136, 55], [140, 60], [155, 60], [163, 62], [180, 66], [180, 70], [160, 71], [140, 73], [110, 77], [100, 78], [80, 73], [70, 73], [60, 69], [45, 65], [40, 68], [50, 45], [40, 41]],
  japao: [[130, 31], [131, 34], [133, 35], [136, 35], [140, 36], [141, 38], [142, 41], [140, 41], [139, 38], [137, 37], [135, 34], [132, 33]],
  hokkaido: [[140, 42], [143, 42], [145, 44], [142, 45], [140, 43]],
  taiwan: [[120, 22], [121.5, 22], [122, 25], [121, 25.3], [120, 23.5]],
  luzon: [[120, 14], [122, 14], [124, 13], [122, 18.5], [120.5, 18.5], [119.8, 16]],
  mindanao: [[122, 10], [124, 10], [126, 7], [126, 9], [125, 11], [123, 12], [122, 11], [121, 7], [124, 6], [126, 6]],
  okinawa: [[127.5, 26], [128.4, 26.9], [128.1, 27.1], [127.3, 26.3]],
  borneo: [[109, 1], [111, -3], [116, -4], [118, 1], [117, 7], [115, 5]],
  sumatra: [[95, 5], [98, 4], [106, -6], [104, -6], [100, -1]],
  java: [[105, -6], [114, -8], [106, -7.5]],
  novaGuine: [[131, -1], [141, -3], [150, -10], [141, -9], [137, -5]],
  australia: [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [150, -37], [141, -38], [135, -35], [129, -32], [116, -35], [114, -29]],
  novaZelandia: [[172, -34], [178, -38], [174, -41], [167, -46], [170, -46], [174, -41]],
  madagascar: [[44, -25], [49, -15], [50, -15], [47, -25]],
};

/** Terra com continentes de verdade (aproximados): equiretangular, u = (lon+180)/360, v = (90−lat)/180 */
export const texturaTerraMapa = (seed = 5, w = 2048, h = 1024): Mapas => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fff";
  const px = (lon: number, lat: number): [number, number] => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];
  Object.values(CONTINENTES).forEach((p) => {
    ctx.beginPath();
    p.forEach(([lo, la], i) => (i ? ctx.lineTo(...px(lo, la)) : ctx.moveTo(...px(lo, la))));
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillRect(0, px(0, -68)[1], w, h); // Antártida
  const mascara = ctx.getImageData(0, 0, w, h).data;
  const { fbm } = criarRuido(seed);
  const oceano: RGB = hex("#0C3B78"), raso: RGB = hex("#1F6DB5"), verde: RGB = hex("#3D7A34"), seco: RGB = hex("#A48C5A"), gelo: RGB = hex("#EEF3F7");
  const img = ctx.createImageData(w, h);
  for (let j = 0; j < h; j++) {
    const lat = 90 - (j / h) * 180;
    const cl = Math.cos((lat * Math.PI) / 180), sl = Math.sin((lat * Math.PI) / 180);
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      const lon = (i / w) * 2 * Math.PI;
      const x = cl * Math.cos(lon), z = cl * Math.sin(lon);
      const n = fbm(x * 3 + 7, sl * 3, z * 3, 4);
      let c: RGB;
      if (mascara[k] > 127) {
        const deserto = Math.abs(Math.abs(lat) - 24) < 9 ? 0.35 : 0;
        c = Math.abs(lat) > 66 ? gelo : mix(verde, seco, smooth(0.42, 0.66, n + deserto));
      } else {
        c = Math.abs(lat) > 72 ? gelo : mix(oceano, raso, smooth(0.45, 0.75, n) * 0.5);
      }
      img.data[k] = c[0];
      img.data[k + 1] = c[1];
      img.data[k + 2] = c[2];
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const n2 = criarRuido(seed + 50);
  const nuvens = pintar(w / 2, h / 2, (x, y, z) => [255, 255, 255, Math.round(smooth(0.6, 0.78, n2.fbm(x * 3, y * 6, z * 3, 5)) * 150)]);
  return { mapa: comoTextura(canvas), nuvens: comoTextura(nuvens) };
};

/** rocha para paredes de túnel (repete nas duas direções) */
export const texturaRocha = (seed = 17, w = 512, h = 512): THREE.Texture => {
  const { fbm } = criarRuido(seed);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const claro: RGB = hex("#8A7563"), escuro: RGB = hex("#3B3028");
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      // ruído sobre um toro → repete sem costura
      const a = (i / w) * Math.PI * 2, b = (j / h) * Math.PI * 2;
      const x = (2 + Math.cos(b)) * Math.cos(a), y = (2 + Math.cos(b)) * Math.sin(a), z = Math.sin(b);
      const v = fbm(x * 1.6, y * 1.6, z * 1.6, 5);
      const veio = Math.abs(Math.sin(z * 6 + v * 8)) < 0.08 ? 0.25 : 0;
      const c = mix(escuro, claro, clamp01(smooth(0.3, 0.7, v) + veio));
      const k = (j * w + i) * 4;
      img.data[k] = c[0];
      img.data[k + 1] = c[1];
      img.data[k + 2] = c[2];
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = comoTextura(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
