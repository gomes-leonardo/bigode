// Kit "cabelo-preso": cores reservadas do pedido (laranja e âmbar um pouco mais fundos: a curva de tom os leva a #F08A3C e #E0A458) e utilitários.
import * as THREE from "three";
import { v3 } from "../estalar-dedos/base";
export { G, LUZ, RUIDO, comSombra, lin, Fios, Malha, PRE, T, cl, g2, mix, sm, Inst, Nevoa, geoDe, une, RoundedBoxGeometry, solido, vidroso, extruda, grupo, v3, type P3, type Pacote } from "../estalar-dedos/base";
export const COR = { pele: "#E8B89A", cabelo: "#3B2A22", vinho: "#8E3B5A", laranja: "#EC6E22", ambar: "#D9913F", marfim: "#EFE6D2", menta: "#6ED3CF", noite: "#141C33", derme: "#DB9C84", fundo: "#C98570", lua: "#E9EDF6", branco: "#F3F5FA" };
export const C_CAB = v3(0, 0.1, 0); // centro do crânio
/** põe um objeto preso ao quadro: (x, y) em px de 1080x1920 e distância d da câmera; devolve quantas unidades vale 1 px ali */
export const naTela = (cam: THREE.PerspectiveCamera, o: THREE.Object3D, x: number, y: number, d: number) => { const u = (2 * d * Math.tan((cam.fov * Math.PI) / 360)) / 1920; o.position.set((x - 540) * u, (960 - y) * u, -d).applyMatrix4(cam.matrixWorld); o.quaternion.copy(cam.quaternion); return u; };
