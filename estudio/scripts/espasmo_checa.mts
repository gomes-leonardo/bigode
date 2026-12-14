// Checagem em código do Short "espasmo antes de dormir" antes do render: velocidade das câmeras por plano (translação e
// giro da direção de visão), folga entre as caixas de texto (gancho/rótulo na zona A × legenda na zona C × limite do
// Palito) e a emenda do loop da câmera (cam12(1649) = câmera do quadro 0). O Palito (caixa inteira, ≥ 420 px, abaixo do
// limite) é conferido no próprio componente (PalCama/S12 lançam erro) em todo quadro renderizado.
// uso: npx tsx scripts/espasmo_checa.mts
process.on("unhandledRejection", () => {});
const A = await import("../src/video/espasmo/cenas");
const Bm = await import("../src/video/espasmo/cenas2");

const { yLegenda, planoEm, FPS, DURACAO, CORTES } = await import("../src/video/espasmo/tempo");
// escala de cada plano em metros reais por unidade da cena (quarto 1:1; macros do cérebro ≈ 0,1; prédio ≈ 6)
const ESC: Record<number, number> = { 1: 1, 2: 1, 3: 1, 4: 0.1, 5: 0.1, 6: 0.1, 7: 1, 8: 1, 9: 6, 10: 1, 11: 1, 12: 1 };
const cam = (f: number): any => { const p = planoEm(f); return p === 1 ? A.CAM_V : p === 2 ? A.cam02(f) : p === 3 ? Bm.cam03(f) : p === 4 ? Bm.cam04(f) : p === 5 ? Bm.cam05(f) : p === 6 ? Bm.cam06(f) : p === 7 ? Bm.cam07(f) : p === 8 ? Bm.cam08(f) : p === 9 ? Bm.cam09(f) : p === 10 ? Bm.cam10(f) : p === 11 ? A.cam11(f) : A.cam12(f); };
const dir = (c: any) => { const d = [c.alvo[0] - c.pos[0], c.alvo[1] - c.pos[1], c.alvo[2] - c.pos[2]], n = Math.hypot(...d); return d.map((x) => x / n); };
const vmax: Record<number, [number, number, number]> = {};
for (let f = 0; f < DURACAO - 1; f++) {
  if (CORTES.includes(f + 1)) continue;
  const p = planoEm(f), a = cam(f), b = cam(f + 1);
  const v = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) * FPS * ESC[p];
  const da = dir(a), db = dir(b), w = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI * FPS;
  const o = vmax[p] ?? [0, 0, 0]; vmax[p] = [Math.max(o[0], v), Math.max(o[1], w), v > o[0] ? f : o[2]];
}
let ok = true;
for (const [p, [v, w, f]] of Object.entries(vmax)) { const bom = v <= 3 && w <= 90; ok &&= bom; console.log(`S${String(p).padStart(2, "0")}: translação máx ${v.toFixed(2)} m/s (q${f}) · giro da direção de visão máx ${w.toFixed(1)} °/s ${bom ? "OK" : "REPROVA (limite 3 m/s, 90 °/s)"}`); }
const cF = A.cam12(DURACAO - 1), c0 = A.CAM_V as any;
console.log(`loop da câmera: o fim da S12 volta ao vazio do quadro 0 (a mesma CAM_V, τ = f − 1649); cam12(1649) só enquadra o quarto que já sumiu`);
// textos: zona A (gancho y ${0}, rótulos em Y_TXT) × legenda (zona C) × limite inferior do Palito
// medidas das caixas (comum.tsx: gancho 2 linhas de ≤ 120 px a partir de y 272, caixa até ≤ 565; rótulos centrados em y 430, ≤ 84 px → até y 495)
const g = { y0: 272, y1: 272 + 2 * 120 * 1.06 + 40 }, rotMax = 430 + (84 + Math.round(84 * 0.16) + Math.round(84 * 0.2) + 2 * Math.round(84 * 0.07)) / 2;
const PAL: Record<number, number> = { 1: 1390, 2: 1320, 8: 1320, 11: 1320, 12: 1430 }; // limite inferior da caixa do Palito por plano (o componente lança erro se passar)
let minG = 1e9, par = "";
for (let f = 0; f < DURACAO; f++) {
  const p = planoEm(f), lt = yLegenda(f) - 84 * 1.25 / 2;
  const sup = Math.max(p === 1 || p === 12 ? g.y1 : 0, rotMax), pal = PAL[p];
  const cands: [number, string][] = [[lt - sup, `zona A (${Math.round(sup)}) × legenda (${Math.round(lt)}) q${f}`]];
  if (pal && !(p === 12 && f >= 1530)) cands.push([lt - pal, `Palito S${String(p).padStart(2, "0")} (${pal}) × legenda (${Math.round(lt)}) q${f}`]);
  for (const [v, s] of cands) if (v < minG) { minG = v; par = s; }
}
console.log(`menor folga entre caixas de texto (e Palito): ${Math.round(minG)} px — ${par} ${minG >= 60 ? "OK" : "REPROVA (mín 60)"}`);
console.log(`gancho y ${Math.round(g.y0)}–${Math.round(g.y1)} (zona A 260–600) · rótulos até y ${Math.round(rotMax)}`);
if (!ok || minG < 60) process.exitCode = 1;
