// Kit "estalar-dedos": cores reservadas do pedido (âmbar e laranja um pouco mais fundos: a curva de tom os leva a #E0A458 e #F08A3C)
// e utilitários comuns. Tudo é função do quadro; nada guarda estado.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { G, LUZ, RUIDO, comSombra, lin, solido as solido0, type OpSolido } from "../braço/luz";
import { Fios, Malha, PRE, T, cl, g2, mix, sm } from "../arrancar-cilios/malha";
import { Inst, Nevoa } from "../cabelo-molhado/pecas";
import { geoDe, une, type Pacote } from "../coberta/malhas";

export { G, LUZ, RUIDO, comSombra, lin, type OpSolido, Fios, Malha, PRE, T, cl, g2, mix, sm, Inst, Nevoa, geoDe, une, type Pacote, RoundedBoxGeometry };
export const COR = { pele: "#E8B89A", ambar: "#D9913F", laranja: "#EC6E22", marfim: "#EFE6D2", cart: "#7FB7D9", safira: "#3B82F6", ouro: "#F2C94C", branco: "#F3F5FA", menta: "#6ED3CF", noite: "#141C33", metal: "#B9C6DA" };
export type P3 = [number, number, number];
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** solido do kit braço; `nv` nos trechos extras vira nome próprio (o molde já declara nv depois deles) */
export const solido = (o: OpSolido) => solido0({ ...o, extra: o.extra?.replace(/\bnv\b/g, "nx_") });
/** solido com transparência pré-multiplicada: alfa = expressão glsl (usa n, v, nv, vP, vO, vUv) */
export const vidroso = (o: OpSolido, alfa: string, escreve = true) => { const m = solido(o); Object.assign(m, PRE); m.transparent = true; m.depthWrite = escreve; m.fragmentShader = m.fragmentShader.replace("gl_FragColor=vec4(c+em,1.);", `float al=clamp(${alfa},0.,1.);if(al<.004)discard;gl_FragColor=vec4((c+em)*al,al);`); return m; };
/** forma 2D com chanfro macio */
export const extruda = (s: THREE.Shape | THREE.Shape[], prof: number, chan: number, seg = 5, curva = 32) => { const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: chan, bevelSize: chan, bevelSegments: seg, curveSegments: curva }); g.translate(0, 0, -prof / 2); return g; };
export const grupo = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...o); return g; };
