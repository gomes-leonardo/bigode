// Kit "condicionador-raiz": cores reservadas do pedido (o dourado entra mais fundo: a curva de tom o leva a #E8B23A) e utilitários. castanho = cabelo, branco = creme, dourado = óleo, petróleo = fundo,
// azul-menta = selo de OK. Tudo é função do quadro; nada guarda estado.
import * as THREE from "three";
export { G, LUZ, RUIDO, comSombra, lin, Fios, Malha, PRE, T, cl, g2, mix, sm, Inst, Nevoa, geoDe, une, RoundedBoxGeometry, solido, vidroso, extruda, grupo, v3, type P3, type Pacote } from "../estalar-dedos/base";
export { C_CAB, naTela } from "../cabelo-preso/base";
import { lin, solido, type P3 } from "../estalar-dedos/base";
export const COR = { cabelo: "#6B4226", creme: "#F6F4EF", oleo: "#DE9420", fundo: "#0F2230", menta: "#6ED3CF", couro: "#D9A07E", pele: "#E8B89A", glandula: "#E2A036", derme: "#DC9E88", gordura: "#E9C08E", seco: "#917460", marfim: "#F2E8D2", grafite: "#1B2A38" };
/** creme de condicionador: branco, macio e muito brilhante; uB = brilho extra */
export const matCreme = (o: { unis?: Record<string, THREE.IUniform>; decl?: string; extra?: string; lado?: THREE.Side } = {}) => solido({ cor: COR.creme, k: 0.90, rug: 0.18, esp: 0.75, sss: 0.10, lado: o.lado ?? THREE.DoubleSide, unis: o.unis, decl: o.decl, extra: "cor*=mix(vec3(.80,.84,.90),vec3(1.),smoothstep(-.3,.7,dot(n,normalize(uKeyDir+uFrenteDir))));" + (o.extra ?? "") });
/** filme de óleo dourado */
export const matOleo = (o: { unis?: Record<string, THREE.IUniform>; decl?: string; extra?: string } = {}) => solido({ cor: COR.oleo, k: 0.92, rug: 0.08, esp: 1.0, sss: 0.25, lado: THREE.DoubleSide, unis: o.unis, decl: o.decl, extra: "em+=uCor*.10;" + (o.extra ?? "") });
/** tubo de contorno livre em volta de um eixo: posição e raio por (t ao longo, a em volta) */
export const centro = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
void lin;
