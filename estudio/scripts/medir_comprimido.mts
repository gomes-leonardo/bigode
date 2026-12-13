// Mede a câmera do Short "comprimido sem água" quadro a quadro: velocidade (m/s) e giro da direção de olhar (°/s), por
// plano; confere cam18(2099) = CAM0 = camS01(0) e a caixa do Palito na S02/S12. uso: npx tsx scripts/medir_comprimido.mts
process.on("unhandledRejection", () => {});
const A = await import("../src/video/comprimido/cenas");
const Bm = await import("../src/video/comprimido/cenas2");
const { caixaPal } = await import("../src/video/comprimido/comum");
const { CORTES, DURACAO } = await import("../src/video/comprimido/tempo");
type C = { pos: number[]; alvo: number[] };
const fns: Record<number, (f: number) => C> = {
  1: A.camS01, 2: A.cam02, 3: A.cam03, 4: A.cam04, 5: A.cam05, 6: A.cam06, 7: A.cam07, 8: A.cam08, 9: A.cam09,
  10: Bm.cam10, 11: Bm.cam11, 12: Bm.cam12, 13: Bm.cam13, 14: Bm.cam14, 15: Bm.cam15, 16: Bm.cam16, 17: Bm.cam17, 18: Bm.cam18,
};
const INI = [0, ...CORTES, DURACAO];
const dir = (c: C) => { const d = c.alvo.map((v, i) => v - c.pos[i]), n = Math.hypot(...d); return d.map((v) => v / n); };
let falha = 0;
for (const [n, fn] of Object.entries(fns)) {
  let vmax = 0, wmax = 0, fv = 0, fw = 0;
  for (let f = INI[+n - 1] + 1; f < INI[+n]; f++) {
    const a = fn(f - 1), b = fn(f), v = Math.hypot(...b.pos.map((x, i) => x - a.pos[i])) * 60;
    const da = dir(a), db = dir(b), w = (Math.acos(Math.min(1, da.reduce((s, x, i) => s + x * db[i], 0))) * 180) / Math.PI * 60;
    if (v > vmax) { vmax = v; fv = f; } if (w > wmax) { wmax = w; fw = f; }
  }
  if (vmax > 3 || wmax > 90) falha++;
  console.log(`S${n.padStart(2, "0")}: v máx ${vmax.toFixed(2)} m/s (q${fv}), giro máx ${wmax.toFixed(1)} °/s (q${fw})${vmax > 3 || wmax > 90 ? "  ← PASSA DO LIMITE" : ""}`);
}
const z = A.CAM0;
console.log("cam18(2099) × CAM0:", JSON.stringify(Bm.cam18(DURACAO - 1)) === JSON.stringify(z) ? "idêntica" : "DIFERENTE");
console.log("camS01(0) × CAM0:", JSON.stringify(A.camS01(0)) === JSON.stringify(z) ? "idêntica" : "DIFERENTE");
const cx = (cam: C, p: number[], r: any) => { const c = caixaPal(cam as any, p as any, r); return `x ${Math.round(c.x0)}–${Math.round(c.x1)}, y ${Math.round(c.y0)}–${Math.round(c.y1)} (${Math.round(c.x1 - c.x0)}×${Math.round(c.y1 - c.y0)} px)`; };
for (let f = 114; f < 237; f += 6) console.log(`S02 q${f}: Palito ${cx(A.cam02(f), A.HIP2, A.R2)}`);
console.log(`S02: o desenho tocaria a borda no quadro ${A.TOQUE2}; some por opacidade em ${A.FADE2[0]}–${A.FADE2[1]}`);
for (let f = 1236; f < 1362; f += 9) console.log(`S12 q${f}: Palito ${cx(Bm.cam12(f), Bm.hip12(f / 60), Bm.caixaRel12(f / 60))}`);
// todos os quadros com Palito: inteiro, altura/largura ≥ 420 px, faixa (mesmas regras do PalMundo)
for (let f = 114; f < A.TOQUE2; f++) { const c = caixaPal(A.cam02(f) as any, A.HIP2 as any, A.R2); if (c.x0 < 0 || c.x1 > 1080 || c.y0 < 0 || c.y1 > 1920 || c.y1 - c.y0 < 420 || (f < 150 && (c.y0 < 640 || c.y1 > 1340))) { console.log(`S02 q${f} REPROVA`); falha++; } }
for (let f = 1236; f < 1362; f++) { const t = f / 60, k = Bm.deita12(t), c = caixaPal(Bm.cam12(f) as any, Bm.hip12(t) as any, Bm.caixaRel12(t)); if (c.x0 < 0 || c.x1 > 1080 || c.y0 < 560 || c.y1 > 1370 || (k < 0.02 && c.y1 - c.y0 < 420) || (k > 0.98 && c.x1 - c.x0 < 420)) { console.log(`S12 q${f} REPROVA ${Math.round(c.y0)}–${Math.round(c.y1)}`); falha++; } }
console.log(falha ? "REPROVADO" : "Palito S02/S12: todos os quadros aprovados");
process.exit(falha ? 1 : 0);
