// Stills de depuração do Short do frango (câmera livre): node scripts/frango_dbg.mjs <pasta> '<json lista de {nome,f,cam?}>'
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [saida, lista] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "angle" };
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
fs.mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/entrada-frango.tsx"), publicDir: path.join(raiz, "public") });
for (const p of JSON.parse(lista)) {
  const inputProps = { variant: "youtube", soCena: !p.textos, dbg: p.cam, dbgF: p.f };
  const composition = await selectComposition({ serveUrl, id: "Frango", inputProps, browserExecutable, chromiumOptions });
  const output = path.join(saida, `${p.nome}.png`);
  await renderStill({ composition, serveUrl, output, frame: 0, inputProps, browserExecutable, chromiumOptions, imageFormat: "png", logLevel: "error", scale: p.escala ?? 0.5 });
  console.log(output);
}
