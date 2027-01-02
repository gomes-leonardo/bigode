// Quadros soltos do Short condicionador-raiz com um bundle só, guardando o log do navegador (validação dos textos).
// uso: REMOTION_GL=angle node scripts/condicionador_quadros.mjs <pasta> <Id@quadro> [<Id@quadro> ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";

const [saida, ...pedidos] = process.argv.slice(2);
const browserExecutable = [process.env.REMOTION_CHROME, "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"].find((c) => c && fs.existsSync(c)) ?? null;
const chromiumOptions = { gl: process.env.REMOTION_GL ?? "angle" };
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
fs.mkdirSync(saida, { recursive: true });
// pasta pública enxuta (só fontes e malhas deste vídeo): o bundle não copia os 500 MB de public/
const pub = fs.mkdtempSync(path.join(os.tmpdir(), "condicionador-raiz-pub-"));
for (const d of ["fonts", "cabelo-preso", "condicionador-raiz"]) fs.cpSync(path.join(raiz, "public", d), path.join(pub, d), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/entrada-condicionador-raiz.tsx"), publicDir: pub });
const comps = {};
const logs = new Set();
for (const id of new Set(pedidos.map((p) => p.split("@")[0]))) comps[id] = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
const fila = [...pedidos];
await Promise.all([0, 1, 2].map(async () => {
  for (let p = fila.shift(); p; p = fila.shift()) {
    const [id, q] = p.split("@");
    const output = path.join(saida, `${id}-${String(q).padStart(4, "0")}.png`);
    await renderStill({
      composition: comps[id], serveUrl, output, frame: Number(q), browserExecutable, chromiumOptions, imageFormat: "png", scale: Number(process.env.ESCALA ?? 1), logLevel: "error",
      onBrowserLog: (l) => { if (/VALIDACAO|rror|ERROR/.test(l.text)) logs.add(l.text); },
    });
  }
}));
for (const l of logs) console.log(String(l).slice(0, 600));
fs.writeFileSync(path.join(saida, "validacao.txt"), [...logs].join("\n") + "\n");
process.exit(0);
