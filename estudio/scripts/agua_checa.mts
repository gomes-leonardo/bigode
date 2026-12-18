// Checagem em código do Short "água no ouvido" antes do render: velocidade das câmeras por plano (translação em m/s
// reais e giro da direção de visão em °/s), a emenda do loop da câmera (cam11(1679) = CAM_CLOSE do quadro 0), a folga
// entre as caixas de texto (zona A × legenda), o Palito inteiro dentro do quadro e os pés acima da legenda (S07–S11).
// uso: npx tsx scripts/agua_checa.mts
process.on("unhandledRejection", () => {});
const P = await import("../src/video/agua/cenasPalito");
const C = await import("../src/video/agua/cenas3d");
const { CAM_CLOSE, DW } = await import("../src/video/agua/cena");
const { projetar } = await import("../src/kit/nanquim3d");
const { yLegenda, planoEm, FPS, DURACAO, CORTES, B, TRANS } = await import("../src/video/agua/tempo");
// metros reais por unidade: o Palito 1:1 (cabeça de 0,5 m); o canal em maquete (ESCALA_CANAL)
const ESC: Record<number, number> = C.ESCALA;
const CAMS: Record<number, (f: number) => any> = { 1: () => CAM_CLOSE, 2: C.cam02, 3: C.cam03, 4: C.cam04, 5: C.cam05, 6: C.cam06, 7: P.cam07, 8: P.cam08, 9: P.cam09, 10: P.cam10, 11: P.cam11 };
const CABS: Record<number, (t: number) => any> = { 7: P.cab07, 8: P.cab08, 9: P.cab09, 10: P.cab10, 11: P.cab11 };
const cam = (f: number) => CAMS[planoEm(f)](f);
const dir = (c: any) => { const d = [c.alvo[0] - c.pos[0], c.alvo[1] - c.pos[1], c.alvo[2] - c.pos[2]], n = Math.hypot(...d); return d.map((x) => x / n); };
const vmax: Record<number, [number, number, number, number]> = {};
for (let f = 0; f < DURACAO - 1; f++) {
  if (CORTES.includes(f + 1)) continue;
  const p = planoEm(f), a = cam(f), b = cam(f + 1);
  const v = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) * FPS * (ESC[p] ?? 1);
  const da = dir(a), db = dir(b), w = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI * FPS;
  const o = vmax[p] ?? [0, 0, 0, 0]; vmax[p] = [Math.max(o[0], v), Math.max(o[1], w), v > o[0] ? f : o[2], w > o[1] ? f : o[3]];
}
let ok = true;
const linhas: string[] = [];
for (const [p, [v, w, f, fw]] of Object.entries(vmax)) { const bom = v <= 3 && w <= 90; ok &&= bom; linhas.push(`S${String(p).padStart(2, "0")}: translação máx ${v.toFixed(2)} m/s (q${f}) · giro da direção de visão máx ${w.toFixed(1)} °/s (q${fw}) ${bom ? "OK" : "REPROVA (limite 3 m/s, 90 °/s)"}`); }
const cF = P.cam11(DURACAO - 1) as any, c0 = CAM_CLOSE as any;
const dl = Math.hypot(cF.pos[0] - c0.pos[0], cF.pos[1] - c0.pos[1], cF.pos[2] - c0.pos[2]) + Math.abs(cF.fov - c0.fov);
linhas.push(`loop da câmera: cam11(1679) × CAM_CLOSE (quadro 0): diferença ${dl.toExponential(2)} ${dl < 1e-9 ? "OK" : "REPROVA"}`); if (dl >= 1e-9) ok = false;
// o Palito inteiro (S07 até o começo de T10): dentro de x 0–1080, topo do tufo abaixo da zona A (≥ 600) e pés acima da legenda
let piorPe = -1e9, qPe = 0, piorTopo = 1e9, qTopo = 0, piorX0 = 1e9, piorX1 = -1e9;
for (let f = CORTES[5]; f < TRANS.T10.a; f++) {
  const p = planoEm(f), c = cam(f), q = projetar(c, CABS[p](f / FPS)), D = DW * q.ppu, pe = q.y + 2.05 * D, topo = q.y - 0.75 * D;
  if (pe > piorPe) { piorPe = pe; qPe = f; } if (topo < piorTopo) { piorTopo = topo; qTopo = f; }
  piorX0 = Math.min(piorX0, q.x - 0.85 * D); piorX1 = Math.max(piorX1, q.x + 0.85 * D);
}
linhas.push(`Palito inteiro (S07–S11 até T10): pés no máximo em y ${Math.round(piorPe)} (q${qPe}) ${piorPe < 1380 ? "OK" : "REPROVA (legenda em 1380–1490)"} · topo do tufo no mínimo em y ${Math.round(piorTopo)} (q${qTopo}) · x ${Math.round(piorX0)}–${Math.round(piorX1)}`);
if (piorPe >= 1380 || piorX0 < 0 || piorX1 > 1080) ok = false;
// folga entre caixas: gancho (2 linhas de 110 px) ou rótulo de 2 linhas (pior caso) × topo da legenda
const g = { y0: 272, y1: 272 + 2 * 110 * 1.06 + 40 }, rotMax = 430 + (2 * 84 + Math.round(84 * 0.16) + Math.round(84 * 0.2) + 2 * Math.round(84 * 0.07)) / 2;
let minG = 1e9, par = "";
for (let f = 0; f < DURACAO; f++) {
  const p = planoEm(f), lt = yLegenda(f) - (84 * 1.25) / 2;
  const sup = Math.max(p === 1 || (p === 11 && f / FPS >= B.s11.gancho) ? g.y1 : 0, rotMax);
  if (lt - sup < minG) { minG = lt - sup; par = `zona A (até y ${Math.round(sup)}) × legenda (de y ${Math.round(lt)}) q${f}`; }
}
linhas.push(`menor folga entre caixas de texto: ${Math.round(minG)} px — ${par} ${minG >= 60 ? "OK" : "REPROVA (mín 60)"}`);
linhas.push(`gancho y ${Math.round(g.y0)}–${Math.round(g.y1)} (zona A 260–600) · rótulos até y ${Math.round(rotMax)} (pior caso, 2 linhas)`);
console.log(linhas.join("\n"));
if (!ok || minG < 60) process.exitCode = 1;
