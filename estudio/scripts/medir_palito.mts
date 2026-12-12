// Mede a câmera do Short "palito de dente" quadro a quadro: velocidade (m/s) e giro da direção de olhar (°/s), por plano.
process.on("unhandledRejection", () => {});
const A = await import("../src/video/palitodente/cenas");
const Bm = await import("../src/video/palitodente/cenas2");
const { mixOrb, sua } = await import("../src/video/palitodente/comum");
const { CORTES, DURACAO, QI } = await import("../src/video/palitodente/tempo");
type C = { pos: number[]; alvo: number[] };
const u = (n: number, f: number) => (f - QI(n)) / (QI(n + 1) - QI(n));
const fns: Record<number, (f: number) => C> = {
  1: (f) => A.camS01(f), 2: A.cam02, 3: A.cam03, 4: A.cam04, 5: A.cam05, 6: A.cam06, 7: A.cam07, 8: A.cam08, 9: A.cam09,
  10: Bm.cam10, 11: (f) => mixOrb(Bm.ORB11a, Bm.ORB11b, sua(u(11, f), 0, 1)), 12: Bm.cam12, 13: (f) => mixOrb(Bm.ORB13a, Bm.ORB13b, sua(u(13, f), 0, 1)),
  14: Bm.cam14, 15: Bm.cam15, 16: Bm.cam16, 17: (f) => (f >= DURACAO - 1 ? A.CAM0 : Bm.cam17(f)),
};
const INI = [0, ...CORTES, DURACAO];
const dir = (c: C) => { const d = c.alvo.map((v, i) => v - c.pos[i]), n = Math.hypot(...d); return d.map((v) => v / n); };
let pior = 0;
for (const [n, fn] of Object.entries(fns)) {
  let vmax = 0, wmax = 0, fv = 0, fw = 0;
  for (let f = INI[+n - 1] + 1; f < INI[+n]; f++) {
    const a = fn(f - 1), b = fn(f), v = Math.hypot(...b.pos.map((x, i) => x - a.pos[i])) * 60;
    const da = dir(a), db = dir(b), w = (Math.acos(Math.min(1, da.reduce((s, x, i) => s + x * db[i], 0))) * 180) / Math.PI * 60;
    if (v > vmax) { vmax = v; fv = f; } if (w > wmax) { wmax = w; fw = f; }
  }
  pior = Math.max(pior, vmax > 3 || wmax > 90 ? 1 : 0);
  console.log(`S${n.padStart(2, "0")}: v máx ${vmax.toFixed(2)} m/s (q${fv}), giro máx ${wmax.toFixed(1)} °/s (q${fw})${vmax > 3 || wmax > 90 ? "  ← PASSA" : ""}`);
}
const c = Bm.cam17(1979), z = A.CAM0; console.log("cam17(1979) × CAM0:", JSON.stringify(c) === JSON.stringify(z) ? "idêntica" : JSON.stringify(c) + " vs " + JSON.stringify(z));
const c1 = A.camS01(0); console.log("camS01(0) × CAM0:", JSON.stringify(c1) === JSON.stringify(z) ? "idêntica" : "DIFERENTE");
// o Palito saindo de quadro na T1 (S02): do primeiro quadro tocando a borda até sumir por inteiro
{
  const { palTela } = await import("../src/video/palitodente/comum");
  let toca = -1, some = -1;
  for (let f = 114; f < 216; f++) { const c = palTela(A.cam02(f), A.HIP2).caixa; if (toca < 0 && c.x0 < 0) toca = f; if (some < 0 && c.x1 < 0) some = f; }
  console.log(`S02: o Palito toca a borda no quadro ${toca} e sai por inteiro no ${some} (${some - toca} quadros)`);
  for (const f of [114, 1518, 1581, 1643]) { const c = palTela(f < 1000 ? A.cam02(f) : Bm.cam14(f), f < 1000 ? A.HIP2 : Bm.HIP14).caixa; console.log(`  q${f}: Palito x ${Math.round(c.x0)}–${Math.round(c.x1)}, y ${Math.round(c.y0)}–${Math.round(c.y1)} (altura ${Math.round(c.y1 - c.y0)} px)`); }
}
