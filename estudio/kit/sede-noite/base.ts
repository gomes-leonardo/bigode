// Kit "sede-noite": cores reservadas do pedido (âmbar e laranja mais fundos aqui: a curva de tom os leva a #E0A458 e #F08A3C) e utilitários comuns. Tudo é função do quadro; nada guarda estado.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Fios, G, Inst, LUZ, PRE, RUIDO, T, VERT, cl, comSombra, geoDe, lin, mix, sm, solido, vidroso, type P3, type Pacote } from "../arrancar-pelo-nariz/base";
import { Caminho, Fitas, Fumo } from "../dormir-porta-fechada/ar";
import { madeira, semente } from "../dormir-porta-fechada/base";

export { Caminho, Fios, Fitas, Fumo, G, Inst, LUZ, PRE, RUIDO, RoundedBoxGeometry, T, VERT, cl, comSombra, geoDe, lin, madeira, mergeGeometries, mix, semente, sm, solido, vidroso, type P3, type Pacote };
/** azul = água, saliva, glândulas e ar; rosado = língua e mucosa; âmbar = cérebro e ronco; laranja = X e vias entupidas; menta = bactérias e OK */
export const COR = { agua: "#7FC8F0", rosa: "#E58C8C", ambar: "#D48430", laranja: "#EA5F0E", menta: "#6ED3CF", noite: "#141C33", dente: "#F6F5F1", osso: "#EFE4D2", ardosia: "#5D77A8", gengiva: "#DE8189" };
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const cxr = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.ShaderMaterial, r = 0.02, seg = 6) => { const k = T(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m); k.position.set(x, y, z); return k; };
export const torno = (p: [number, number][], seg = 96) => new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(q[0], q[1])), seg);
/** perfil suave (spline) para torno */
export const perfil = (p: [number, number][], n = 90): [number, number][] => new THREE.SplineCurve(p.map((q) => new THREE.Vector2(...q))).getPoints(n).map((q) => [Math.max(0.0001, q.x), q.y]);
export const METAL = (cor = "#C6D0E2", k = 1) => solido({ cor, k, metal: 0.85, rug: 0.26, esp: 1 });
/** contorno de gota no plano xy, ponta para cima, altura ~2 */
export const gotaPts = (n = 90, e = 1): THREE.Vector3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const s = Math.sin(a / 2); return new THREE.Vector3(e * 0.80 * Math.sin(a) * s ** 1.5, e * (Math.cos(a) * 1.0 - 0.1), 0); });
