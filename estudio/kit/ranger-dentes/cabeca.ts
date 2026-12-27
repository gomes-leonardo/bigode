// Mandíbula anatômica com arcadas, osso da articulação, disco, masseter e temporal, cabeça de vidro, setas de compressão, barra de força
// sem números, anéis de sobrecarga; e o cérebro com a trava dourada do freio.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { criaCerebroV } from "../braço/formas";
import { COR, G, PRE, type Pacote, T, geoDe, lin, matMusculo, matOsso, matVidro, solido } from "./mats";

export const COND = new THREE.Vector3(-1.62, 1.80, 1.72);
const matDenteP = () => solido({ cor: COR.marfim, k: 1.02, rug: 0.18, esp: 0.7, sss: 0.10, extra: "cor*=.96+.06*vn(vO*5.);em+=uCor*.05;" });
export const criaMandibula = (pk: Pacote) => {
  const g = new THREE.Group(), uO = { uDor: { value: 0 }, uDp: { value: new THREE.Vector4(0, 0, 0, 1) } }, uC = { uC: { value: 0 } }; const mo = matOsso(uO), md = matDenteP();
  const cranio = new THREE.Group(); cranio.add(T(geoDe(pk, "oss"), mo), T(geoDe(pk, "dts"), md)); g.add(cranio);
  const piv = new THREE.Group(); piv.position.copy(COND); const mand = new THREE.Group(); mand.position.copy(COND).negate(); mand.add(T(geoDe(pk, "man"), mo), T(geoDe(pk, "dti"), md)); piv.add(mand); g.add(piv);
  const disco = new THREE.Group(); for (const s of [1, -1]) { const d = T(new THREE.SphereGeometry(1, 40, 28), solido({ cor: "#BFDDEA", k: 0.9, rug: 0.25, esp: 0.7, sss: 0.2, unis: uO, decl: "uniform float uDor;uniform vec4 uDp;", extra: "em+=vec3(.75,.20,.11)*uDor*.45;" })); d.scale.set(0.30, 0.075, 0.42); d.position.set(COND.x, COND.y + 0.235, s * COND.z); disco.add(d); } g.add(disco);
  const mas = T(geoDe(pk, "mas"), matMusculo(uC, "(vO.x*.88+vO.y*-.35)*4.6+.25*sin(t*4.)")), tem = T(geoDe(pk, "tem"), matMusculo(uC, "atan(vO.x+.55,vO.y-1.45)*5.4")); mas.renderOrder = 14; tem.renderOrder = 13; const musc = new THREE.Group(); musc.add(tem, mas); g.add(musc);
  const vid = T(geoDe(pk, "cab"), matVidro(COR.pulso, 1), false); vid.renderOrder = 26; g.add(vid);
  return { g, uO, uC, piv, musc, mas, tem, vid, disco, cranio, /** rad: positivo abre a boca */ abre: (r: number, dx = 0) => { piv.rotation.z = -r; piv.position.set(COND.x + dx, COND.y, COND.z * 0); mand.position.set(-COND.x, -COND.y, 0); } };
};
/** seta de compressão grossa, ponta em (0,0), corpo para baixo */
export const criaSetaF = () => {
  const s = new THREE.Shape(); const W = 0.62, C = 0.72, w = 0.27, L = 1.75; s.moveTo(0, 0); s.lineTo(W, -C); s.lineTo(w, -C * 0.90); s.lineTo(w * 0.86, -L); s.lineTo(-w * 0.86, -L); s.lineTo(-w, -C * 0.90); s.lineTo(-W, -C); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.20, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.10, bevelSegments: 8, curveSegments: 12 }); geo.translate(0, 0, -0.10);
  const u = { uP: { value: 0 } }; return { g: T(geo, solido({ cor: COR.tensao, k: 0.80, rug: 0.30, esp: 0.55, sss: 0.1, unis: u, decl: "uniform float uP;", extra: "float q=fract(vO.y*.62-uT*.95);em+=uCor*vec3(1.,.78,.6)*(.10+.30*smoothstep(.62,.95,q)*smoothstep(1.,.95,q)+.20*uP);" })), u };
};
/** barra de força: tubo de vidro, nível normal azul-claro com anel, excesso laranja. k = altura 0..1; o nível normal é 0,42 */
export const NORMAL = 0.42;
export const criaBarra = () => {
  const g = new THREE.Group(), H = 4.6; const cap = new THREE.CapsuleGeometry(0.40, H, 12, 40).translate(0, H / 2, 0); const vid = T(cap, matVidro("#BFE0F2", 1.25), false); vid.renderOrder = 28; g.add(vid);
  const u = { uK: { value: 0 }, uAz: { value: lin(COR.pulso) }, uP: { value: 0 } }; const nu = T(new THREE.CapsuleGeometry(0.29, H, 12, 40).translate(0, H / 2, 0), solido({ cor: COR.tensao, k: 0.80, rug: 0.3, esp: 0.5, unis: u, decl: "uniform float uK,uP;uniform vec3 uAz;", extra: `float h=(vO.y+.29)/${(H + 0.58).toFixed(2)};if(h>uK+.006*sin(vO.x*9.+uT*6.))discard;float ex=smoothstep(${NORMAL - 0.01},${NORMAL + 0.03},h);cor=mix(uAz,uCor,ex);em+=cor*mix(vec3(1.),vec3(1.,.75,.55),ex)*(.14+.20*uP*ex+.15*smoothstep(uK-.05,uK,h));` })); nu.userData.prof = undefined; g.add(nu);
  const met = () => solido({ cor: "#C9D3E2", metal: 0.85, rug: 0.25, esp: 1 }); const an = T(new THREE.TorusGeometry(0.44, 0.055, 16, 60).rotateX(Math.PI / 2), met()); an.position.y = -0.29 + NORMAL * (H + 0.58); g.add(an); const ba = T(new RoundedBoxGeometry(1.15, 0.26, 1.0, 6, 0.12), met()); ba.position.y = -0.52; g.add(ba); const tp = T(new RoundedBoxGeometry(0.95, 0.20, 0.9, 6, 0.09), met()); tp.position.y = H + 0.48; g.add(tp); const tr = T(new RoundedBoxGeometry(0.34, 0.075, 0.12, 4, 0.03).translate(0.62, 0, 0), met()); tr.position.y = an.position.y; g.add(tr); return { g, u, an };
};
/** anéis (ondas) voltados para a câmera: usados na mordida, na articulação e na dor */
export const criaAneisF = (n: number, cor: string, fino = 0.035) => { const g = new THREE.Group(); const geo = new THREE.TorusGeometry(1, fino, 14, 120); const l = Array.from({ length: n }, () => { const u = { uA: { value: 0 }, uC: { value: lin(cor, 1.35) } }; const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...PRE, depthWrite: false, depthTest: false, uniforms: u, vertexShader: "varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "precision highp float;varying vec3 vN,vW;uniform vec3 uC;uniform float uA;void main(){float nv=abs(dot(normalize(vN),normalize(cameraPosition-vW)));float a=uA*(.30+.60*nv);gl_FragColor=vec4(uC*(.7+.7*nv)*a,a*.85);}" })); m.renderOrder = 32; m.frustumCulled = false; g.add(m); return { m, u }; }); return { g, l, /** t(i) = progresso 0..1 */ poe: (cam: THREE.Camera, c: THREE.Vector3, r0: number, r1: number, t: (i: number) => number, k: number) => { l.forEach((a, i) => { const q = t(i); a.m.visible = q > 0 && q < 1 && k > 0.003; const e = 1 - (1 - Math.min(1, Math.max(0, q))) ** 1.8; a.m.position.copy(c); a.m.quaternion.copy(cam.quaternion); a.m.scale.setScalar(r0 + (r1 - r0) * e); a.u.uA.value = k * Math.min(1, q * 7) * (1 - Math.max(0, (q - 0.35) / 0.65)) ** 1.3; }); } }; };
/** cérebro translúcido com a trava dourada: pinça que segura a base e alavanca com pomo. ab = 0 travada .. 1 solta */
export const criaCerebroFreio = (pk: Pacote) => {
  const g = new THREE.Group(); const c = criaCerebroV(pk); c.nuc.visible = false; c.uN.uK.value = 0; c.u.uCor.value.copy(lin("#B7CFE8")); c.u.uOuro.value.copy(lin(COR.pulso)); g.add(c.g);
  const u = { uB: { value: 0 } }; const ou = solido({ cor: COR.freio, k: 1.0, metal: 0.55, rug: 0.22, esp: 1, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.30+.60*uB);" }); const tr = new THREE.Group(); g.add(tr);
  const base = T(new THREE.CylinderGeometry(0.19, 0.19, 0.20, 40).rotateX(Math.PI / 2), ou); tr.add(base); const eixo = T(new THREE.CylinderGeometry(0.085, 0.085, 0.30, 30).rotateX(Math.PI / 2), solido({ cor: "#FFF3D6", metal: 0.7, rug: 0.2, esp: 1 })); tr.add(eixo);
  const al = new THREE.Group(); const haste = T(new THREE.CapsuleGeometry(0.068, 0.92, 8, 24).translate(0, 0.52, 0), ou), pomo = T(new THREE.SphereGeometry(0.155, 36, 24), ou); pomo.position.y = 1.05; al.add(haste, pomo); tr.add(al);
  const garra = (s: number) => { const k = new THREE.Group(); const cu = new THREE.CatmullRomCurve3([[0, 0, 0], [s * 0.34, 0.10, 0.02], [s * 0.60, 0.42, 0.0], [s * 0.56, 0.78, -0.03], [s * 0.36, 0.93, -0.04]].map((p) => new THREE.Vector3(...(p as [number, number, number])))); k.add(T(new THREE.TubeGeometry(cu, 50, 0.066, 16), ou)); const sa = T(new RoundedBoxGeometry(0.30, 0.13, 0.20, 5, 0.055), solido({ cor: "#FFF3D6", metal: 0.4, rug: 0.3, esp: 0.9 })); sa.position.set(s * 0.28, 0.955, -0.04); sa.rotation.z = -s * 0.25; k.add(sa); tr.add(k); return k; }; const ge = garra(-1), gd = garra(1);
  return { g, c, tr, u, trava: (ab: number) => { al.rotation.z = -0.55 - 1.15 * ab; ge.rotation.z = 0.72 * ab; gd.rotation.z = -0.72 * ab; } };
};
void G;
