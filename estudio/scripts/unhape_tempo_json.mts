// Exporta cortes/transições/eventos do Short "unha do pé (unha encravada)" para o QA e para os relatórios de entrega.
// uso: npx tsx scripts/branco_tempo_json.mts <pasta_entrega>  (escreve tempo.json no stdout e os .txt na pasta)
import fs from "node:fs";
const { CORTES, TRANS, EVENTOS, DURACAO, FPS } = await import("../src/video/unhape/tempo");
const out = process.argv[2];
console.log(JSON.stringify({ cortes: CORTES, trans: Object.values(TRANS).map((x: any) => [x.a, x.b]) }));
if (out) {
  const fim = DURACAO / FPS, ev = [...EVENTOS].sort((a: any, b: any) => a.t - b.t);
  const L = [`Eventos da linha do tempo (tempo.ts → EVENTOS: batidas, cortes, transições, textos e legendas): ${ev.length} em ${fim.toFixed(3)} s`, "contagem por janela de 10 s, uma linha por segundo inicial (exigido ≥ 13 em cada):"];
  let mn = 1e9; for (let a = 0; a + 10 <= fim + 1e-9; a++) { const c = ev.filter((e: any) => e.t >= a && e.t < a + 10).length; mn = Math.min(mn, c); L.push(`  ${String(a).padStart(2)}–${String(a + 10).padStart(2)} s: ${c}`); }
  let bur = 0, ant = 0; for (const e of ev as any[]) { bur = Math.max(bur, e.t - ant); ant = e.t; } bur = Math.max(bur, fim - ant);
  L.push(`menor janela: ${mn} · maior buraco entre eventos da timeline: ${bur.toFixed(2)} s (limite 1,6)`);
  fs.writeFileSync(`${out}/eventos-por-janela.txt`, L.join("\n") + "\n");
  const T = Object.entries(TRANS).map(([k, x]: any) => `${k}: quadros ${x.a}–${x.b} (${(x.a / FPS).toFixed(2)}–${(x.b / FPS).toFixed(2)} s, ${x.b - x.a} quadros) · plano S${String(x.plano).padStart(2, "0")} · ${x.nome} · ease cubic-bezier(0.45,0,0.15,1)`);
  fs.writeFileSync(`${out}/transicoes.txt`, `Transições de câmera 3D contínuas (sem corte, sem wipe/crossfade): ${T.length}\n` + T.join("\n") + "\n");
}
