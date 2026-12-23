// Kit "coberta": leitura dos binários gerados por kit/coberta/modelagem/*.py e geometrias simples de acabamento arredondado.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Pacote = Record<string, { a: Float32Array | Int16Array | Uint32Array | Uint8Array | Int32Array; s: number[] }>;
const TIPOS: Record<string, any> = { float32: Float32Array, int16: Int16Array, uint32: Uint32Array, uint8: Uint8Array, int32: Int32Array };
export const lePacote = async (url: string): Promise<Pacote> => {
  const b = await (await fetch(url)).arrayBuffer();
  const n = new DataView(b).getUint32(0, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const r: Pacote = {};
  for (const k of Object.keys(cab)) {
    const { t, s, o } = cab[k];
    r[k] = { a: new TIPOS[t](b, 4 + n + o, s.reduce((x: number, y: number) => x * y, 1)), s };
  }
  return r;
};
export const geoDe = (p: Pacote, n: string) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p[n + "_p"].a, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(p[n + "_n"].a, 3, true));
  if (p[n + "_c"]) g.setAttribute("cor", new THREE.BufferAttribute(p[n + "_c"].a, 3, true));
  if (p[n + "_e"]) g.setAttribute("morfo", new THREE.BufferAttribute(p[n + "_e"].a, 3));
  g.setIndex(new THREE.BufferAttribute(p[n + "_i"].a, 1));
  return g;
};
type V3 = [number, number, number];
export const caixaR = (c: V3, t: V3, r = 0.02, seg = 3) => { const g = new RoundedBoxGeometry(t[0], t[1], t[2], seg, Math.min(r, t[0] / 2.01, t[1] / 2.01, t[2] / 2.01)); g.translate(...c); return g; };
export const cil = (a: V3, b: V3, ra: number, rb = ra, seg = 20) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const g = new THREE.CylinderGeometry(rb, ra, d.length(), seg, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  const m = A.add(B).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g;
};
export const tubo = (pts: V3[], r: number, seg = 40, rad = 10, fecha = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), fecha), seg, r, rad, fecha);
export const torno = (perfil: [number, number][], seg = 40) => new THREE.LatheGeometry(perfil.map((p) => new THREE.Vector2(p[0], p[1])), seg);
export const bola = (c: V3, r: number, e: V3 = [1, 1, 1]) => { const g = new THREE.SphereGeometry(r, 24, 16); g.scale(...e); g.translate(...c); return g; };
export const une = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") h.deleteAttribute(k); return h; }))!;
export { THREE };
