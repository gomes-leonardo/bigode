// Menor folga entre caixas de texto (e Palito) nos quadros-chave da S02, S06 e S12. uso: npx tsx scripts/folgas_comprimido.mts
process.on("unhandledRejection", () => {});
const A = await import("../src/video/comprimido/cenas");
const Bm = await import("../src/video/comprimido/cenas2");
const { caixaPal, Y_TXT } = await import("../src/video/comprimido/comum");
const { yLegenda } = await import("../src/video/comprimido/tempo");
const THREE = await import("three");
const { pontoAorta } = await import("../src/kit/esofago/base");
const etq = (f: number) => { const cam = A.cam06(f), q = new THREE.Vector3(...pontoAorta(A.AORTA_ETQ_U)); const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.001, 10); c.position.set(...(cam.pos as [number, number, number])); c.lookAt(...(cam.alvo as [number, number, number])); c.updateMatrixWorld(); q.project(c); const ay = (1 - (q.y * 0.5 + 0.5)) * 1920; return { y: Math.min(1040, Math.max(700, ay - 120)) }; };
type Cx = { n: string; y0: number; y1: number };
const rot = (n: string): Cx => ({ n: `rótulo ${n}`, y0: Y_TXT - 63, y1: Y_TXT + 63 });
const leg = (f: number): Cx => ({ n: "legenda", y0: yLegenda(f) - 55, y1: yLegenda(f) + 55 });
const folga = (c: Cx[]) => { let m = 1e9, par = ""; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const a = c[i], b = c[j], g = Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1); if (g < m) { m = g; par = `${a.n} × ${b.n}`; } } return `${Math.round(m)} px (${par})`; };
const pal = (cam: any, p: any, r: any): Cx => { const c = caixaPal(cam, p, r); return { n: "Palito", y0: c.y0, y1: c.y1 }; };
for (const f of [150, 171, 183]) console.log(`S02 q${f}: ${folga([rot("ENGOLIU A SECO"), leg(f), ...(f < A.TOQUE2 ? [pal(A.cam02(f), A.HIP2, A.R2)] : [])])}`);
for (const f of [660, 690]) { const e = etq(f); console.log(`S06 q${f}: ${folga([rot("A MAIOR ARTÉRIA DO CORPO"), { n: "etiqueta AORTA", y0: e.y - 42, y1: e.y + 42 }, leg(f)])}`); }
for (const f of [1290, 1320, 1350]) console.log(`S12 q${f}: ${folga([rot("TOMAR/DEITAR"), leg(f), pal(Bm.cam12(f), Bm.hip12(f / 60), Bm.caixaRel12(f / 60))])}`);
