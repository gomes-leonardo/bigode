// Checagem em código do Short "abelha" antes do render: caixa do Palito em todo quadro da S03/S12 (inteiro, ≥ 420 px,
// acima da legenda), menor folga entre caixas de texto nos planos do Palito e velocidade das câmeras por plano.
// uso: npx tsx scripts/abelha_checa.mts
process.on("unhandledRejection", () => {});
const A = await import("../src/video/abelha/cenas");
const Bm = await import("../src/video/abelha/cenas2");
const { caixaPal, noMundo, Y_TXT } = await import("../src/video/abelha/comum");
const { yLegenda, planoEm, FPS, DURACAO, CORTES, B } = await import("../src/video/abelha/tempo");
type Cx = { n: string; y0: number; y1: number; x0?: number; x1?: number };
const rot: Cx = { n: "rótulo", y0: Y_TXT - 63, y1: Y_TXT + 63, x0: 120, x1: 960 };
const leg = (f: number): Cx => ({ n: "legenda", y0: yLegenda(f) - 52, y1: yLegenda(f) + 52, x0: 100, x1: 980 });
const gap = (a: Cx, b: Cx) => (a.x0 !== undefined && b.x0 !== undefined && (Math.max(a.x0, b.x0) >= Math.min(a.x1!, b.x1!))) ? 1e9 : Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1);
let minG = 1e9, par = "", erros: string[] = [], alt = 1e9;
const usa = (f: number, cs: Cx[]) => { for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) { const g = gap(cs[i], cs[j]); if (g < minG) { minG = g; par = `${cs[i].n} × ${cs[j].n} (quadro ${f})`; } } };
for (let f = 270; f < A.TOQUE3; f++) { const c = caixaPal(A.cam03(f), A.HIP3, A.R3); alt = Math.min(alt, c.y1 - c.y0); if (c.x0 < 0 || c.x1 > 1080 || c.y0 < 0 || c.y1 > 1320 || c.y1 - c.y0 < 420) erros.push(`S03 q${f}`); usa(f, [...(f / FPS >= B.s03.texto ? [rot] : []), leg(f), { n: "Palito S03", ...c }]); }
for (let f = 1488; f < Bm.SAI12; f++) { const t = f / FPS, c = caixaPal(Bm.cam12(f), Bm.palS12(t).hip, Bm.R12); alt = Math.min(alt, c.y1 - c.y0); if (c.x0 < 0 || c.x1 > 1080 || c.y0 < 0 || c.y1 > 1320 || c.y1 - c.y0 < 420) erros.push(`S12 q${f}`); const cs: Cx[] = [leg(f), { n: "Palito S12", ...c }]; if (t >= B.s12.texto && t < B.s12.gancho - 12 / FPS) cs.push(rot); usa(f, cs); }
console.log(`Palito: quadros com caixa reprovada: ${erros.length ? erros.join(", ") : "nenhum"} · menor altura ${Math.round(alt)} px (S03 até q${A.TOQUE3}, S12 até q${Bm.SAI12}; sai andando ${Bm.FORA12 - Bm.SAI12} quadros)`);
console.log(`menor folga entre caixas de texto/Palito nos planos do Palito: ${Math.round(minG)} px — ${par}`);
// câmera: escala de cada plano em metros por unidade (macro = 0,03; S09 maquete sobre a mesa ≈ 0,1)
const ESC: Record<number, number> = { 1: 0.03, 2: 0.03, 3: 1, 4: 0.03, 5: 0.03, 6: 0.03, 7: 0.03, 8: 0.03, 9: 0.1, 10: 1, 11: 0.03, 12: 1 };
const cam = (f: number): any => { const p = planoEm(f), t = f / FPS; return p === 1 ? A.camS01(f) : p === 2 ? A.cam02(f) : p === 3 ? A.cam03(f) : p === 4 ? A.cam04(f) : p === 5 ? A.cam05(f) : p === 6 ? A.cam06(f, t) : p === 7 ? Bm.cam07(f) : p === 8 ? Bm.cam08(f) : p === 9 ? Bm.cam09(f) : p === 10 ? Bm.cam10(f) : p === 11 ? Bm.cam11(f, t) : Bm.cam12(f); };
const dir = (c: any) => { const d = [c.alvo[0] - c.pos[0], c.alvo[1] - c.pos[1], c.alvo[2] - c.pos[2]], n = Math.hypot(...d); return d.map((x) => x / n); };
const vmax: Record<number, [number, number, number]> = {};
for (let f = 0; f < DURACAO - 1; f++) { if (CORTES.includes(f + 1)) continue; const p = planoEm(f), a = cam(f), b = cam(f + 1); const v = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) * FPS * ESC[p]; const da = dir(a), db = dir(b); const w = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI * FPS; const o = vmax[p] ?? [0, 0, 0]; vmax[p] = [Math.max(o[0], v), Math.max(o[1], w), v > o[0] ? f : o[2]]; }
for (const [p, [v, w, f]] of Object.entries(vmax)) console.log(`S${String(p).padStart(2, "0")}: translação máx ${v.toFixed(2)} m/s (q${f}) · giro da direção de visão máx ${w.toFixed(1)} °/s`);
const c0 = A.camS01(0), cF = Bm.cam12(1589), cm = noMundo(c0);
console.log(`loop: cam12(1589) = noMundo(camS01(0))? Δpos ${Math.hypot(cF.pos[0] - cm.pos[0], cF.pos[1] - cm.pos[1], cF.pos[2] - cm.pos[2]).toExponential(2)}`);
