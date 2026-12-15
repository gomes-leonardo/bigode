// stills de conferência num bundle só: npx tsx scripts/descarga_stills.mts <saida> <comp> f1 f2 ... [--tiktok]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [saida, comp, ...resto] = process.argv.slice(2);
const tiktok = resto.includes("--tiktok"), quadros = resto.filter((r) => r !== "--tiktok").map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve("src/entrada-descarga.tsx") });
const props = tiktok ? { variant: "tiktok" } : {};
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "angle" as const };
const composition = await selectComposition({ serveUrl, id: comp, inputProps: props, browserExecutable, chromiumOptions });
for (const q of quadros) {
  const out = path.join(saida, `${tiktok ? "tt-" : ""}${comp}-${String(q).padStart(4, "0")}.png`);
  try { await renderStill({ serveUrl, composition, frame: q, output: out, inputProps: props, browserExecutable, chromiumOptions, logLevel: "error" }); console.log(out); }
  catch (e) { console.log(`ERRO quadro ${q}: ${(e as Error).message.split("\n")[0]}`); }
}
