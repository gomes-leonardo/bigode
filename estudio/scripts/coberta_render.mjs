// Render do Short da coberta (um só, sem áudio: o stem entra no mux depois), com --gl=angle.
// uso: node scripts/coberta_render.mjs <Id> <saida> [ini fim] [prores]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [id, saida, ini, fim, modo] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "angle" };
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/entrada-coberta.tsx"), publicDir: path.join(raiz, "public") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
const frameRange = ini !== undefined ? [Number(ini), Number(fim)] : null;
const prores = modo === "prores";
let ultimo = -1;
const tR = Date.now();
await renderMedia({
  composition, serveUrl, outputLocation: saida, browserExecutable, chromiumOptions, frameRange,
  codec: prores ? "prores" : "h264", ...(prores ? { proResProfile: "4444" } : { crf: Number(process.env.CRF ?? 18), pixelFormat: "yuv420p", x264Preset: "medium" }), colorSpace: "bt709",
  scale: Number(process.env.ESCALA ?? 1), everyNthFrame: Number(process.env.PASSO ?? 1), muted: true, concurrency: Number(process.env.CONC ?? 3), timeoutInMilliseconds: 240000, logLevel: "error",
  onProgress: ({ renderedFrames, encodedFrames }) => {
    const p = Math.floor((renderedFrames / (frameRange ? frameRange[1] - frameRange[0] + 1 : composition.durationInFrames)) * 20);
    if (p !== ultimo) { ultimo = p; console.log(`[${((Date.now() - tR) / 1000).toFixed(0)} s] ${renderedFrames} quadros renderizados, ${encodedFrames} codificados`); }
  },
});
const total = (Date.now() - tR) / 1000;
const n = frameRange ? frameRange[1] - frameRange[0] + 1 : composition.durationInFrames;
console.log(`FIM ${id}: ${n} quadros em ${total.toFixed(0)} s (${(total / n).toFixed(2)} s/quadro), com bundle ${((Date.now() - t0) / 1000).toFixed(0)} s`);
