// Medidas da linha do tempo do anúncio (sem render): projeções da TV, do Palito e do celular; velocidades de câmera.
// uso: node scripts/propaganda_medir.mjs [quadros...]   (compilado com esbuild)
import { camera, montaCamera, posCam, projeta, celular, TOTAL, PLANOS, planoDe, CORTES } from "../src/video/propaganda/linha";
import { geoPalito } from "../src/video/propaganda/PalitoCamada";
import * as THREE from "three";

const args = process.argv.slice(2).map(Number);
const cam = new THREE.PerspectiveCamera();
const TV = { c: [0.25, 1.55, -3.05], w: 2.56, h: 1.44 };
for (const f of args) {
  const c = camera(f);
  montaCamera(c, cam);
  const o: string[] = [`q${f} ${PLANOS[planoDe(f)].id} ${c.conj} fov ${c.fov.toFixed(0)} d ${c.d.toFixed(2)} az ${c.az.toFixed(0)} el ${c.el.toFixed(0)}`];
  if (c.conj === "S") {
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => projeta(cam, [TV.c[0] + (sx * TV.w) / 2, TV.c[1] + (sy * TV.h) / 2, TV.c[2] + 0.03], "S"));
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    o.push(`TV x ${Math.min(...xs).toFixed(0)}..${Math.max(...xs).toFixed(0)} y ${Math.min(...ys).toFixed(0)}..${Math.max(...ys).toFixed(0)}`);
    const ce = celular(f);
    if (ce.visivel) { const p = projeta(cam, ce.pos, "S"); o.push(`cel ${p.x.toFixed(0)},${p.y.toFixed(0)} z ${p.z.toFixed(2)}`); }
  }
  const g = geoPalito(f);
  if (g) o.push(`Palito quadril ${g.x.toFixed(0)},${g.y.toFixed(0)} D ${g.D.toFixed(0)} cabeça ${g.cabeca.x.toFixed(0)},${g.cabeca.y.toFixed(0)} altura~${(g.D * 2.3).toFixed(0)}`);
  console.log(o.join(" | "));
}
if (!args.length) {
  // velocidades (m/s e graus/s) da câmera, fora dos cortes e das trocas de conjunto
  let vmax = 0, wmax = 0, qv = 0, qw = 0;
  for (let f = 1; f < TOTAL; f++) {
    const a = camera(f - 1), b = camera(f);
    if (CORTES.includes(f) || a.conj !== b.conj) continue;
    const pa = posCam(a).pos, pb = posCam(b).pos;
    const v = pa.distanceTo(pb) * 60;
    const w = Math.abs(b.az - a.az) * 60;
    if (v > vmax) { vmax = v; qv = f; }
    if (w > wmax) { wmax = w; qw = f; }
  }
  console.log(`vel. máx. da câmera ${vmax.toFixed(2)} m/s (quadro ${qv}); órbita máx. ${wmax.toFixed(1)} graus/s (quadro ${qw})`);
}
