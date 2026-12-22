// Textura única do kit "shampoo" (gerada em código, semente fixa, repete sem emenda, 512x512):
// R,G = inclinação de calotas empacotadas (bolhas), B = altura da calota, A = distância até a borda da célula (rachaduras).
import * as THREE from "three";
import { rng } from "../oleo/base";
let _t: THREE.DataTexture | null = null;
export const texEspuma = () => {
  if (_t) return _t;
  const n = 512;
  const r = rng(77);
  const alt = new Float32Array(n * n).fill(0);
  const nx = new Float32Array(n * n), ny = new Float32Array(n * n);
  const circ: [number, number, number][] = [];
  for (let k = 0; k < 9000 && circ.length < 520; k++) {
    const rr = 9 + 40 * Math.pow(1 - k / 9000, 2.2) * (0.5 + 0.5 * r());
    const x = r() * n, y = r() * n;
    if (circ.every(([a, b, c]) => {
      let dx = Math.abs(a - x), dy = Math.abs(b - y);
      dx = Math.min(dx, n - dx); dy = Math.min(dy, n - dy);
      return Math.hypot(dx, dy) > (c + rr) * 0.72;
    })) circ.push([x, y, rr]);
  }
  for (const [cx, cy, rr] of circ) {
    const m = Math.ceil(rr * 1.15);
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
      const px = Math.round(cx) + i, py = Math.round(cy) + j;
      const dx = px - cx, dy = py - cy, d2 = (dx * dx + dy * dy) / (rr * rr);
      if (d2 >= 1.3) continue;
      const h = Math.sqrt(Math.max(0, 1.3 - d2)) * (0.45 + rr / 60);
      const id = (((py % n) + n) % n) * n + (((px % n) + n) % n);
      if (h > alt[id]) { alt[id] = h; nx[id] = dx / rr; ny[id] = dy / rr; }
    }
  }
  // células grandes para as rachaduras (Voronoi periódico, F2 - F1)
  const cel = Array.from({ length: 46 }, () => [r() * n, r() * n]);
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let f1 = 1e9, f2 = 1e9;
    for (const c of cel) {
      let dx = Math.abs(c[0] - x), dy = Math.abs(c[1] - y);
      if (dx > n / 2) dx = n - dx;
      if (dy > n / 2) dy = n - dy;
      const q = Math.sqrt(dx * dx + dy * dy);
      if (q < f1) { f2 = f1; f1 = q; } else if (q < f2) f2 = q;
    }
    const k = y * n + x;
    d[k * 4] = Math.round(127.5 + 118 * Math.max(-1, Math.min(1, nx[k])));
    d[k * 4 + 1] = Math.round(127.5 + 118 * Math.max(-1, Math.min(1, ny[k])));
    d[k * 4 + 2] = Math.round(255 * Math.min(1, alt[k] / 1.25));
    d[k * 4 + 3] = Math.round(255 * Math.min(1, (f2 - f1) / 60));
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  _t = t;
  return t;
};
