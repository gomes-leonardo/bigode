// Velocidade da câmera do Short arrancar-pelo-nariz, calculada quadro a quadro no código: giro (graus/s) e deslocamento (m/s). uso: node scripts/nariz_camera.mjs
import { build } from "esbuild"; import path from "node:path"; import os from "node:os"; import fs from "node:fs";
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."); const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "cam-")), "l.mjs");
await build({ entryPoints: [path.join(raiz, "src/video/arrancar-pelo-nariz/linha.ts")], bundle: true, format: "esm", outfile: out, logLevel: "error" });
const L = await import(out); const C = [0, ...L.CORTES, L.TOTAL], M = L.NOMES.map((n) => ({ S01: 0.006, S02: 0.005, S03: 0.0028, S04: 0.0028, S05: 0.025, S06: 0.025, S07: 0.0028, S08: 0.025, S09: 0.005, S10: 0.006, S11: 0.006 })[n]); // metros por unidade
const dir = (c) => { const p = L.posDe(c); return [0, 1, 2].map((i) => (c.alvo[i] - p[i]) / c.d); };
const v = (f) => { const a = L.camera(f), b = L.camera(f + 1), p = L.posDe(a), q = L.posDe(b), d = dir(a), e = dir(b); return [Math.acos(Math.min(1, d[0] * e[0] + d[1] * e[1] + d[2] * e[2])) * 57.29578 * 60, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 60]; };
const faixa = (n, a, b, k) => { let g = 0, m = 0, fg = 0, fm = 0; for (let f = a; f < b; f++) { const [x, y] = v(f); if (x > g) { g = x; fg = f; } if (y * k > m) { m = y * k; fm = f; } } console.log(`${n} ${a}-${b}: giro máx. ${g.toFixed(1)} graus/s (quadro ${fg}); deslocamento máx. ${m.toFixed(3)} m/s (quadro ${fm})`); };
for (let i = 0; i < L.NOMES.length; i++) faixa(L.NOMES[i], C[i], C[i + 1] - 1, M[i]); for (const t of L.TRANS) faixa(t.id, t.ini, t.fim, M[L.NOMES.indexOf(t.plano)]);
