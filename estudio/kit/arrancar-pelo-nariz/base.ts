// Kit "arrancar-pelo-nariz": cores reservadas do pedido (âmbar e laranja um pouco mais fundos aqui: a curva de tom os leva a #E0A458 e #F08A3C) e utilitários comuns. Tudo é função do quadro; nada guarda estado.
import * as THREE from "three";
import { G, LUZ, RUIDO, VERT, comSombra, lin, solido as solido0, type OpSolido } from "../braço/luz";
import { Fios, Malha, PRE, T, cl, g2, mix, sm } from "../arrancar-cilios/malha";
import { Inst, Nevoa } from "../cabelo-molhado/pecas";
import { geoDe, type Pacote } from "../coberta/malhas";

export { G, LUZ, RUIDO, VERT, comSombra, lin, type OpSolido, Fios, Malha, PRE, T, cl, g2, mix, sm, Inst, Nevoa, geoDe, type Pacote };
export const COR = { ardosia: "#2C3E5A", coral: "#D98A82", grafite: "#1F2937", prata: "#CBD5E1", ambar: "#D98A3A", ar: "#7FB7D9", ouro: "#F2C94C", germe: "#9FB8A8", safira: "#3B82F6", laranja: "#EC6E22", rubi: "#C84B31", menta: "#6ED3CF", noite: "#141C33" };
export type P3 = [number, number, number];
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** solido do kit braço; nos trechos extras `nv` vira nome próprio (o molde já declara nv depois deles) */
export const solido = (o: OpSolido) => solido0({ ...o, extra: o.extra?.replace(/\bnv\b/g, "nx_") });
/** solido com transparência pré-multiplicada: alfa = expressão glsl (usa n, v, nv, vP, vO, vUv) */
export const vidroso = (o: OpSolido, alfa: string, escreve = true) => { const m = solido(o); Object.assign(m, PRE); m.transparent = true; m.depthWrite = escreve; m.fragmentShader = m.fragmentShader.replace("gl_FragColor=vec4(c+em,1.);", `float al=clamp(${alfa},0.,1.);gl_FragColor=vec4((c+em)*al,al);`); return m; };
/** varredura de seção superelíptica ao longo de um eixo: metal com quinas macias */
export class Barra {
  M: Malha;
  constructor(public nu: number, public nv: number, mat: THREE.ShaderMaterial, public pot = 4) { this.M = new Malha(nu, nv + 1, mat); for (let i = 0; i < nu; i++) for (let j = 0; j <= nv; j++) { const k = i * (nv + 1) + j; this.M.U[k * 2] = i / (nu - 1); this.M.U[k * 2 + 1] = j / nv; } this.M.sobeAttr(); }
  /** c(t) = centro; b(t) = [meia espessura em y, meia largura em z] */
  poe(c: (t: number) => P3, b: (t: number) => [number, number]) { const { nu, nv, pot } = this; let ul = -1, q: P3 = [0, 0, 0], s: [number, number] = [0, 0], dx = 1, dy = 0; this.M.poe((i, j, o) => { const t = i / (nu - 1); if (i !== ul) { ul = i; q = c(t); s = b(t); const a = c(cl(t - 0.01)), e = c(cl(t + 0.01)); dx = e[0] - a[0]; dy = e[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; } const w = (j / nv) * 6.283185; const cw = Math.cos(w), sw = Math.sin(w); const r = (Math.abs(cw) ** pot + Math.abs(sw) ** pot) ** (-1 / pot); const y = cw * r * s[0], z = sw * r * s[1]; o[0] = q[0] - dy * y; o[1] = q[1] + dx * y; o[2] = q[2] + z; }); }
}
