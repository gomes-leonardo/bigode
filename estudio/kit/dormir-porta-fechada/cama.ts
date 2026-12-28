// Cama com a pessoa coberta até a cabeça: só o volume do corpo sob a coberta azul-petróleo, que respira (uResp). Cabeceira em -x.
// Origem: pé do quarto; x de -2,06 (cabeceira) a 0,02 (pés), z de 1,10 a 2,40, topo do colchão em y = 0,50.
import * as THREE from "three";
import { criaTravesseiro } from "../celular-travesseiro/cama";
import { fbm3, ruido3 } from "../oleo/base";
import { COR, RoundedBoxGeometry, T, cl, cx, madeira, mat, mix, semente, sm, tecido } from "./base";

const crista = (n: number, k: number) => (1 - Math.min(1, Math.abs(n) * k)) ** 2;
export const ZC = 1.74, TOPO = 0.50;
const X = [-2.02, -1.92, -1.80, -1.66, -1.56, -1.42, -1.20, -0.98, -0.72, -0.45, -0.24, -0.08, 0.06], H = [0.20, 0.30, 0.335, 0.27, 0.235, 0.330, 0.250, 0.285, 0.215, 0.165, 0.175, 0.10, 0], L = [0.15, 0.17, 0.175, 0.165, 0.19, 0.245, 0.22, 0.225, 0.20, 0.17, 0.16, 0.14, 0.12], C = [0, 0, 0, 0, 0, 0.01, 0.02, 0.02, 0.07, 0.06, 0.02, 0.0, 0];
const ip = (t: number[], x: number) => { let i = 0; while (i < X.length - 2 && x > X[i + 1]) i++; const k = cl((x - X[i]) / (X[i + 1] - X[i])); return mix(t[i], t[i + 1], k * k * (3 - 2 * k)); };
const altura = (x: number, z: number) => { const d = (z - ZC - ip(C, x)) / ip(L, x); let h = ip(H, x) * Math.exp(-(Math.abs(d) ** 2.5)); h += 0.05 * sm(0.55, 0.1, Math.abs(z - ZC)) * sm(-1.3, -1.7, x); return h; };
export const criaCama = (o: { det?: number; simples?: boolean } = {}) => {
  const g = new THREE.Group(), u = { uResp: { value: 0 } }; const q = o.det ?? 1; const add = (m: THREE.Object3D) => (g.add(m), m);
  add(cx(2.10, 0.20, 1.34, -1.02, 0.17, 1.75, semente(madeira("#8A6A55", 0.75, 0), 1), 0.03)); for (const [x, z] of [[-1.95, 1.16], [-1.95, 2.34], [-0.07, 1.16], [-0.07, 2.34]]) add(cx(0.07, 0.10, 0.07, x, 0.05, z, madeira("#8A6A55", 0.6), 0.01));
  add(cx(2.04, 0.25, 1.28, -1.02, 0.375, 1.75, tecido("#C9D2E6", 0.62, "", { lua: 0.7 }), 0.06, 6));
  add(cx(0.09, 0.98, 1.42, -2.10, 0.60, 1.75, mat({ cor: "#33477C", k: 0.95, rug: 0.85, esp: 0.12, lua: 0.6, extra: "vec2 qq=vec2(vO.z*4.2,vO.y*4.2);vec2 ac=abs(fract(qq)-.5);float co=smoothstep(.5,.40,max(ac.x,ac.y));cor*=.50+.50*co;n=normalize(n+vec3(0.,(fract(qq.y)-.5),(fract(qq.x)-.5))*.35*step(.5,n.x));" }), 0.04, 6));
  // travesseiro
  if (o.simples) add(cx(0.42, 0.13, 0.68, -1.78, 0.565, ZC, tecido("#F1EAE0", 0.8), 0.06, 8)); else { const tv = criaTravesseiro({ px: 0, pz: 0, yaw: 0, topoCel: 0, folga: 0 }); tv.g.scale.set(0.112, 0.070, 0.086); tv.g.rotation.y = Math.PI / 2; tv.g.position.set(-1.78, 0.485, ZC); add(tv.g); }
  // coberta: cobre a cabeça no meio, recua dos lados (o travesseiro aparece) e cai pelas bordas da cama
  const NX = Math.round(230 * q), NZ = Math.round(230 * q), R = 0.055, ZF = 2.40, ZT = 1.10, XF = 0.02, p: number[] = [], uv: number[] = [], id: number[] = []; const arco = (e: number): [number, number] => { const a = cl(e / (R * 1.5708)) * 1.5708; return [R * Math.sin(a), R * (1 - Math.cos(a)) + Math.max(0, e - R * 1.5708)]; };
  const cai = 0.36; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const w = j / NZ, zs = ZT - cai + (ZF - ZT + 2 * cai) * w; const rec = sm(0.17, 0.42, Math.abs(zs - ZC)); const x0 = mix(-2.005, -1.44, rec) + 0.018 * Math.sin(zs * 11), xs = x0 + (XF + cai - x0) * (i / NX); const ezf = Math.max(0, zs - (ZF - R)), ezt = Math.max(0, ZT + R - zs), ex = Math.max(0, xs - (XF - R)); const [az, dz] = arco(ezf || ezt), [ax, dx] = arco(ex); const sz = ezf ? 1 : -1;
    let x = Math.min(xs, XF - R) + ax, z = ezf ? ZF - R + az : ezt ? ZT + R - az : zs; const des = Math.max(dx, dz) + 0.25 * Math.min(dx, dz) * 0; const plano = 1 - cl(Math.max(ex, ezf, ezt) / (R * 1.5)); const on = sm(0.03, 0.25, des);
    if (dz > 0) z += sz * on * (0.072 + 0.026 * Math.sin(xs * 15 + 1.6 * Math.sin(xs * 5.1)) + 0.016 * Math.sin(xs * 31 + 2) * 0.8); if (dx > 0) x += on * (0.026 * Math.sin(zs * 16 + 1.3 * Math.sin(zs * 6)) + 0.066); if (dx > 0.02 && dz > 0.02) { const k = sm(0.02, 0.2, Math.min(dx, dz)); x += 0.03 * k; z += sz * 0.03 * k; }
    let h = altura(xs, zs); const ed = sm(0, 0.10, (xs - x0)); h += 0.022 + 0.018 * crista(ruido3(xs * 3.6 + zs * 2.0, 2.2, zs * 3.4 - xs * 1.2), 3) * plano + 0.018 * fbm3(xs * 5, 8, zs * 5, 3) * plano + 0.018 * crista(ruido3(xs * 6.0 - zs * 2.2, 7.1, zs * 2.6), 3.2) * plano * sm(0.05, 0.2, altura(xs, zs)); h -= 0.020 * (1 - ed) ** 2;
    p.push(x, TOPO + h * (0.15 + 0.85 * plano) - des, z); uv.push(xs, zs); if (i < NX && j < NZ) { const k = j * (NX + 1) + i; id.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(id); ge.computeVertexNormals();
  const m = tecido("#365A78", 0.72, "vec2 qq=vUv*vec2(4.6,4.6);qq=mat2(.7071,-.7071,.7071,.7071)*qq;vec2 ac=abs(fract(qq)-.5);float co=min(.5-ac.x,.5-ac.y);cor*=1.-.26*smoothstep(.040,.0,co);cor*=1.+.10*smoothstep(.05,.30,co);", { lua: 1.0, unis: { uResp: u.uResp } });
  m.vertexShader = "varying vec3 vP,vN,vO;varying vec2 vUv;uniform float uResp;void main(){vO=position;vUv=uv;vec3 q=position;float t=exp(-pow((q.x+1.28)/.34,2.)-pow((q.z-1.75)/.30,2.));float ca=exp(-pow((q.x+1.80)/.16,2.)-pow((q.z-1.75)/.18,2.));q.y+=uResp*(.055*t+.014*ca);vec3 n=normal;n.x+=uResp*.055*t*2.*(q.x+1.28)/.1156;n.z+=uResp*.055*t*2.*(q.z-1.75)/.09;vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}";
  add(T(ge, m)); return { g, u };
};
/** mesa de cabeceira com o abajur apagado */
export const criaMesinha = () => { const g = new THREE.Group(); const w = (s: number, k = 1, e = 0) => semente(madeira("#A9805F", k, e, { lua: 0.8 }), s); g.add(cx(0.42, 0.03, 0.36, 0, 0.515, 0, w(1), 0.012), cx(0.38, 0.36, 0.32, 0, 0.32, 0, w(2, 0.7), 0.012), cx(0.33, 0.14, 0.02, 0, 0.41, 0.163, w(3, 0.95), 0.006), cx(0.33, 0.14, 0.02, 0, 0.245, 0.163, w(4, 0.95), 0.006)); for (const [x, z] of [[-0.16, -0.13], [0.16, -0.13], [-0.16, 0.13], [0.16, 0.13]]) g.add(cx(0.03, 0.14, 0.03, x, 0.07, z, w(5, 0.6, 1), 0.006)); for (const y of [0.41, 0.245]) { const b = T(new THREE.SphereGeometry(0.014, 20, 14), mat({ cor: COR.metal, metal: 0.8, rug: 0.3, esp: 1 })); b.position.set(0, y, 0.182); g.add(b); }
  const la = (pt: [number, number][], m: THREE.ShaderMaterial) => { const k = T(new THREE.LatheGeometry(new THREE.SplineCurve(pt.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(60), 56), m); k.position.set(-0.05, 0.53, 0); g.add(k); }; la([[0.001, 0], [0.065, 0.002], [0.07, 0.012], [0.03, 0.03], [0.038, 0.07], [0.055, 0.11], [0.03, 0.16], [0.012, 0.18], [0.010, 0.25]], mat({ cor: "#7F93C6", rug: 0.25, esp: 0.8 })); const cu = T(new THREE.CylinderGeometry(0.075, 0.125, 0.17, 56, 1, true), tecido("#E9DFCF", 0.55, "", { lua: 0.8 })); cu.position.set(-0.05, 0.85, 0); g.add(cu); return g; };
void RoundedBoxGeometry;
