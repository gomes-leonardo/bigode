// transicoes.txt: início e fim reais de T1..T6 medidos na câmera do código (quadro a quadro), com velocidade máxima
// de avanço/recuo (m/s), de órbita (graus/s) e a lente. uso: npx esbuild ... && node <saida.txt>
import fs from "node:fs";
import { TRANS, camera, posCam, CORTES, Q_MERGULHO, Q_TV, TOTAL, planoDe } from "../src/video/propaganda/linha";

const out: string[] = [
  "Transições de câmera 3D (quadros a 60 fps; medidas na função de câmera do código, a mesma do render).",
  "Início/fim reais = primeiro e último quadro em que a câmera anda mais de 5% da velocidade de pico da transição",
  "(o push-in lento de fundo fica abaixo disso). Curva: cubic-bezier(0.45, 0, 0.15, 1). Limites: órbita <= 90 graus/s, avanço/recuo <= 3 m/s.",
  "",
];
const passo = (f: number) => {
  const a = camera(f - 1), b = camera(f);
  if (CORTES.includes(f) || a.conj !== b.conj) return null;
  const v = posCam(a).pos.distanceTo(posCam(b).pos) * 60;
  let daz = Math.abs(b.az - a.az);
  if (daz > 180) daz = 360 - daz;
  const w = Math.max(daz, Math.abs(b.el - a.el)) * 60;
  const lente = Math.abs(b.fov - a.fov) * 60;
  return { v, w, lente };
};
for (const t of TRANS) {
  const qs: { f: number; v: number; w: number; lente: number }[] = [];
  for (let f = Math.max(1, t.ini - 12); f <= Math.min(TOTAL - 1, t.fim + 12); f++) { if (planoDe(f) !== planoDe(t.ini) || planoDe(f - 1) !== planoDe(t.ini)) continue; const p = passo(f); if (p) qs.push({ f, ...p }); }
  const vmax = Math.max(...qs.map((q) => q.v)), wmax = Math.max(...qs.map((q) => q.w)), lmax = Math.max(...qs.map((q) => q.lente));
  const ativo = qs.filter((q) => q.v > 0.05 * vmax || q.w > 0.05 * wmax || q.lente > 0.05 * lmax);
  const ini = ativo[0].f - 1, fim = ativo[ativo.length - 1].f;
  out.push(`${t.id}: pedido ${t.ini}-${t.fim}, real ${ini}-${fim} (${(ini / 60).toFixed(2)}-${(fim / 60).toFixed(2)} s); avanço/recuo máx. ${vmax.toFixed(2)} m/s, órbita máx. ${wmax.toFixed(1)} graus/s, lente máx. ${lmax.toFixed(1)} graus/s ${vmax <= 3.0 && wmax <= 90 ? "OK" : "ACIMA DO LIMITE"}`);
  out.push(`    ${t.desc}`);
}
out.push("", `Passagens por tela (sem flash): celular enche o quadro em ${Q_MERGULHO} (T4); tela da TV enche o quadro em ${Q_TV} (T6).`);
fs.writeFileSync(process.argv[2], out.join("\n") + "\n");
console.log(out.join("\n"));
