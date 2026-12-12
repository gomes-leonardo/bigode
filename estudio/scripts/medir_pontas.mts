// Mede a câmera do Short "pontas" quadro a quadro: velocidade (m/s) e giro da direção de olhar (°/s), por plano.
process.on("unhandledRejection", () => {});
const { cam02, cam03, cam04, cam05, cam06, cam07, CAM0 } = await import("../src/video/pontas/cenas");
const { cam09, cam11, cam13, cam15 } = await import("../src/video/pontas/cenas2");
const { CORTES, DURACAO } = await import("../src/video/pontas/tempo");
type C = { pos: number[]; alvo: number[] };
const { S12cam, S14cam } = { S12cam: null, S14cam: null } as any;
const fns: Record<number, (f: number) => C> = { 2: cam02, 3: cam03, 4: cam04, 5: cam05, 6: cam06, 7: cam07, 9: (f) => cam09(f, f / 60), 11: (f) => cam11(f, f / 60), 13: (f) => cam13(f, f / 60), 15: cam15 };
const INI = [0, ...CORTES, DURACAO];
const dir = (c: C) => { const d = c.alvo.map((v, i) => v - c.pos[i]), n = Math.hypot(...d); return d.map((v) => v / n); };
for (const [n, fn] of Object.entries(fns)) {
  let vmax = 0, wmax = 0, fv = 0, fw = 0;
  for (let f = INI[+n - 1] + 1; f < INI[+n]; f++) {
    const a = fn(f - 1), b = fn(f), v = Math.hypot(...b.pos.map((x, i) => x - a.pos[i])) * 60;
    const da = dir(a), db = dir(b), w = (Math.acos(Math.min(1, da.reduce((s, x, i) => s + x * db[i], 0))) * 180) / Math.PI * 60;
    if (v > vmax) { vmax = v; fv = f; } if (w > wmax) { wmax = w; fw = f; }
  }
  console.log(`S${n.padStart(2, "0")}: v máx ${vmax.toFixed(2)} m/s (q${fv}), giro máx ${wmax.toFixed(1)} °/s (q${fw})`);
}
const c = cam15(1859); console.log("cam15(1859) = CAM0:", JSON.stringify(c) === JSON.stringify(CAM0) ? "idêntica" : JSON.stringify(c) + " vs " + JSON.stringify(CAM0));
