// Base do kit "celular-travesseiro": cores reservadas, material sólido com plano de corte (x > uCorte some) e sombra que respeita o corte.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { VERT, solido, type OpSolido } from "../braço/luz";

export const COR = { grafite: "#2B2F36", aluminio: "#AEB6C2", creme: "#F1EAE0", laranja: "#F08A3C", vermelho: "#E2582B", ambar: "#F2B544", sinal: "#7FB7D9", bateria: "#5C6B7A", noite: "#141C33", coral: "#E07A5F", cabo: "#DCE1EA", madeira: "#C79A68", verde: "#9BE0A0" };
/** plano de corte comum: tudo com x de mundo maior que isto não é desenhado (99 = sem corte) */
export const CORTE = { value: 99 };
export const DECL_CORTE = "uniform float uCorte;";
export const M = (o: OpSolido) => solido({ ...o, decl: DECL_CORTE + (o.decl ?? ""), unis: { uCorte: CORTE, ...(o.unis ?? {}) }, extra: "if(vP.x>uCorte)discard;" + (o.extra ?? "") });
/** malha com sombra que também respeita o corte */
export const S = (g: THREE.BufferGeometry, mat: THREE.ShaderMaterial) => {
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false;
  m.userData.prof = new THREE.ShaderMaterial({ vertexShader: mat.vertexShader, uniforms: { ...mat.uniforms, uCorte: CORTE }, side: THREE.DoubleSide, fragmentShader: "precision highp float;varying vec3 vP;uniform float uCorte;void main(){if(vP.x>uCorte)discard;gl_FragColor=vec4(1.);}" });
  return m;
};
export const une = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map((g) => { const k = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(k.attributes)) if (!["position", "normal", "uv"].includes(a)) k.deleteAttribute(a); return k; }))!;
/** placa de cantos redondos deitada (plano xz), altura h centrada em y, com quina chanfrada */
export const placa = (w: number, l: number, h: number, r: number, ch = 0.03, seg = 6, furo?: number) => {
  const cam = (W: number, L: number, R: number, p: THREE.Path) => { const a = W / 2, b = L / 2; p.moveTo(-a + R, -b); p.lineTo(a - R, -b); p.absarc(a - R, -b + R, R, -Math.PI / 2, 0, false); p.lineTo(a, b - R); p.absarc(a - R, b - R, R, 0, Math.PI / 2, false); p.lineTo(-a + R, b); p.absarc(-a + R, b - R, R, Math.PI / 2, Math.PI, false); p.lineTo(-a, -b + R); p.absarc(-a + R, -b + R, R, Math.PI, Math.PI * 1.5, false); };
  const s = new THREE.Shape(); cam(w - 2 * ch, l - 2 * ch, Math.max(0.01, r - ch), s); if (furo) { const q = new THREE.Path(); cam(w - 2 * furo, l - 2 * furo, Math.max(0.01, r - furo), q); s.holes.push(q); }
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * ch), bevelEnabled: ch > 0, bevelThickness: ch, bevelSize: ch, bevelSegments: seg, curveSegments: 20 }); g.translate(0, 0, -(h - 2 * ch) / 2); g.rotateX(-Math.PI / 2); return g;
};
export { VERT };
