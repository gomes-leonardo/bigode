// Quadros soltos do anúncio da fábrica com um bundle só, guardando o log do navegador (validação dos textos).
// uso: REMOTION_GL=angle node scripts/pimenta_quadros.mjs <pasta> <Id@quadro> [<Id@quadro> ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [saida, ...pedidos] = process.argv.slice(2);
const browserExecutable = [process.env.REMOTION_CHROME, "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"].find((c) => c && fs.existsSync(c)) ?? null;
const chromiumOptions = { gl: process.env.REMOTION_GL ?? "angle" };
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
fs.mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/entrada-propaganda.tsx"), publicDir: path.join(raiz, "public") });
const comps = {};
const logs = new Set();
for (const p of pedidos) {
  const [id, q] = p.split("@");
  comps[id] ??= await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
  const output = path.join(saida, `${id}-${String(q).padStart(4, "0")}.png`);
  await renderStill({
    composition: comps[id], serveUrl, output, frame: Number(q), browserExecutable, chromiumOptions, imageFormat: "png", logLevel: "error",
    onBrowserLog: (l) => { if (l.text.includes("VALIDACAO") || l.type === "error") logs.add(l.text.slice(0, 3000)); },
  });
  console.log(output);
}
for (const l of logs) console.log(l);
fs.writeFileSync(path.join(saida, "validacao.txt"), [...logs].join("\n") + "\n");
