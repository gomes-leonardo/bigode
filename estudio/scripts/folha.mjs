// Stills em lote com UM bundle e UM navegador (rápido, sem corrida de cache): node scripts/folha.mjs <comp> <pasta> q1,q2,...
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [comp, pasta, lista] = process.argv.slice(2);
const exe = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: process.env.REMOTION_GL ?? "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable: exe, chromiumOptions });
const composition = await selectComposition({ serveUrl, id: comp, puppeteerInstance: browser, browserExecutable: exe, chromiumOptions });
for (const q of lista.split(",").map(Number)) {
  try {
    await renderStill({ composition, serveUrl, frame: q, output: path.join(pasta, `q${String(q).padStart(5, "0")}.jpeg`), imageFormat: "jpeg", jpegQuality: 88, puppeteerInstance: browser, browserExecutable: exe, chromiumOptions });
    console.log("ok", q);
  } catch (e) { console.log("ERRO", q, String(e.message ?? e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); }
}
await browser.close({ silent: true });
