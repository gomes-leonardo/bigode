// Checagem em código do Short "pele pendurada" antes do render: velocidade das câmeras por plano (translação em m/s reais e giro
// da direção de visão em °/s), a emenda do loop da câmera (cam10(1499) = CAM_CLOSE do quadro 0), a folga entre as caixas
// de texto (zona A × legenda) e os pés do Palito acima da legenda enquanto ele está inteiro (começo da S09).
// uso: npx tsx scripts/pelinha_checa.mts
process.on("unhandledRejection", () => {});
const P = await import("../src/video/pelinha/cenasPalito");
const C = await import("../src/video/pelinha/cenas3d");
const { CAM_CLOSE, CAB, DW } = await import("../src/video/pelinha/cena");
const { projetar } = await import("../src/kit/nanquim3d");
const { yLegenda, planoEm, FPS, DURACAO, CORTES, B } = await import("../src/video/pelinha/tempo");
// metros reais por unidade: o Palito 1:1 (cabeça de 0,5 m ≈ boneco de 1,5 m); o corte da pele em cm; os pés de vidro 1:4
const ESC: Record<number, number> = C.ESCALA;
const cam = (f: number): any => { const p = planoEm(f); return p === 1 ? CAM_CLOSE : p === 2 ? C.cam02(f) : p === 3 ? C.cam03(f) : p === 4 ? C.cam04(f) : p === 5 ? C.cam05(f) : p === 6 ? C.cam06(f) : p === 7 ? C.cam07(f) : p === 8 ? C.cam08(f) : p === 9 ? C.cam09(f) : P.cam10(f); };
const dir = (c: any) => { const d = [c.alvo[0] - c.pos[0], c.alvo[1] - c.pos[1], c.alvo[2] - c.pos[2]], n = Math.hypot(...d); return d.map((x) => x / n); };
const vmax: Record<number, [number, number, number]> = {};
for (let f = 0; f < DURACAO - 1; f++) {
  if (CORTES.includes(f + 1)) continue;
  const p = planoEm(f), a = cam(f), b = cam(f + 1);
  const v = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) * FPS * (ESC[p] ?? 1);
  const da = dir(a), db = dir(b), w = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI * FPS;
  const o = vmax[p] ?? [0, 0, 0]; vmax[p] = [Math.max(o[0], v), Math.max(o[1], w), v > o[0] ? f : o[2]];
}
let ok = true;
for (const [p, [v, w, f]] of Object.entries(vmax)) { const bom = v <= 3 && w <= 90; ok &&= bom; console.log(`S${String(p).padStart(2, "0")}: translação máx ${v.toFixed(2)} m/s (q${f}) · giro da direção de visão máx ${w.toFixed(1)} °/s ${bom ? "OK" : "REPROVA (limite 3 m/s, 90 °/s)"}`); }
const cF = P.cam10(DURACAO - 1) as any, c0 = CAM_CLOSE as any;
const dl = Math.hypot(cF.pos[0] - c0.pos[0], cF.pos[1] - c0.pos[1], cF.pos[2] - c0.pos[2]) + Math.abs(cF.fov - c0.fov);
console.log(`loop da câmera: cam10(1499) × CAM_CLOSE (quadro 0): diferença ${dl.toExponential(2)} ${dl < 1e-9 ? "OK" : "REPROVA"}`); if (dl >= 1e-9) ok = false;
// pés do Palito × legenda (y 1380–1490) enquanto ele está inteiro (até a legenda descer para a zona dos closes)
let piorPe = -1e9, qPe = 0;
for (let f = CORTES[8]; f < DURACAO; f++) {
  const y = yLegenda(f); if (y > 1440) continue;
  const c = cam(f), q = projetar(c, [CAB[0] + P.desliza10(f / FPS), CAB[1], CAB[2]] as any), pe = q.y + 2.12 * DW * q.ppu;
  if (pe > piorPe) { piorPe = pe; qPe = f; }
}
console.log(`pés do Palito com a legenda em 1380–1490: mais baixo y ${Math.round(piorPe)} (q${qPe}) ${piorPe < 1380 ? "OK" : "REPROVA (tem de ficar acima de 1380)"}`); if (piorPe >= 1380) ok = false;
const g = { y0: 272, y1: 272 + 2 * 110 * 1.06 + 40 }, rotMax = 430 + (84 + Math.round(84 * 0.16) + Math.round(84 * 0.2) + 2 * Math.round(84 * 0.07)) / 2;
let minG = 1e9, par = "";
for (let f = 0; f < DURACAO; f++) {
  const p = planoEm(f), lt = yLegenda(f) - (84 * 1.25) / 2;
  const sup = Math.max(p === 1 || (p === 10 && f / FPS >= B.s10.gancho) ? g.y1 : 0, rotMax);
  if (lt - sup < minG) { minG = lt - sup; par = `zona A (até y ${Math.round(sup)}) × legenda (de y ${Math.round(lt)}) q${f}`; }
}
console.log(`menor folga entre caixas de texto: ${Math.round(minG)} px — ${par} ${minG >= 60 ? "OK" : "REPROVA (mín 60)"}`);
console.log(`gancho y ${Math.round(g.y0)}–${Math.round(g.y1)} (zona A 260–600) · rótulos até y ${Math.round(rotMax)}`);
if (!ok || minG < 60) process.exitCode = 1;
