// Termômetro 3D, caixinha com lenço de papel (os dois se desfazem em grãos por uDes) e ácaros estilizados em bolinhas simpáticas.
import * as THREE from "three";
import { CV, Inst, METAL, RUIDO, T, cxr, mergeGeometries, perfil, solido, torno, vidroso } from "./base";
import { fbm3 } from "../oleo/base";

const DD = "uniform float uDes;", DX = "float ds=vn(vP*13.)*.62+vn(vP*31.)*.38;float li=uDes*1.30-.15;if(ds<li)discard;em+=vec3(.55,.80,1.)*smoothstep(li+.09,li,ds)*step(.01,uDes)*1.1;";
/** a sombra se desfaz junto com o objeto (mesmo ruído do material) */
const sombraDesfaz = (g: THREE.Group) => { g.traverse((x) => { const m = x.userData.prof as THREE.ShaderMaterial | undefined; if (m) m.fragmentShader = `precision highp float;varying vec3 vP;${RUIDO}${DD}void main(){if(vn(vP*13.)*.62+vn(vP*31.)*.38<uDes*1.30-.15)discard;gl_FragColor=vec4(1.);}`; }); return g; };
/** termômetro: tubo claro com coluna vermelha macia, bulbo e marcas (sem números); altura ~2,3, base em y = 0 */
export const criaTermometro = () => {
  const g = new THREE.Group(), u = { uDes: { value: 0 }, uN: { value: 0.6 } }; const so = (cor: string, k: number, extra = "", rug = 0.28) => solido({ cor, k, rug, esp: 0.8, unis: u, decl: DD + "uniform float uN;", extra: DX + extra });
  g.add(T(torno(perfil([[0.0001, 0.0], [0.17, 0.02], [0.285, 0.13], [0.31, 0.29], [0.25, 0.46], [0.205, 0.60], [0.20, 0.8], [0.20, 1.95], [0.185, 2.10], [0.11, 2.21], [0.0001, 2.24]], 140), 80), so("#EEF3FC", 0.82, "float a=atan(vO.x,vO.z);float jan=smoothstep(.012,.0,max(abs(a)*.2-.062,abs(vO.y-1.28)-.70));float co=smoothstep(.010,.0,max(abs(a)*.2-.030,max(vO.y-(.60+1.32*uN),.55-vO.y)));cor=mix(cor,vec3(.60,.70,.86),jan);cor=mix(cor,vec3(.80,.10,.09),co);em+=vec3(.75,.10,.08)*co*.35;float mk=smoothstep(.008,.002,abs(fract(vO.y*6.)-.5)/6.)*step(.085,a*.2)*step(a*.2,.155)*step(.65,vO.y)*step(vO.y,1.95);cor=mix(cor,vec3(.12,.18,.36),mk);float bu=smoothstep(.40,.30,vO.y);cor=mix(cor,vec3(.80,.10,.09),bu);em+=vec3(.6,.07,.05)*bu*.25;"))); return { g: sombraDesfaz(g), u };
};
/** caixinha com lenço saindo; largura ~1,5, base em y = 0 */
export const criaLenco = () => {
  const g = new THREE.Group(), u = { uDes: { value: 0 } }; const so = (cor: string, k: number, extra = "", rug = 0.5) => solido({ cor, k, rug, esp: 0.4, unis: u, decl: DD, lado: THREE.DoubleSide, extra: DX + extra });
  g.add(cxr(1.42, 0.62, 0.92, 0, 0.31, 0, so("#6C86D8", 0.72, "float on=smoothstep(.02,.0,abs(vO.y+.06-.07*sin(vO.x*9.+vO.z*9.))-.045);cor=mix(cor,vec3(.62,.76,1.),on*step(.3,1.-abs(n.y)));"), 0.09, 8)); const fe = T(new THREE.CylinderGeometry(0.40, 0.40, 0.012, 70).scale(1.15, 1, 0.55), so("#1B2A55", 0.8)); fe.position.y = 0.622; g.add(fe);
  // lenço: leque de papel com pregas que nasce na fenda e abre para cima
  const NA = 200, NR = 60, p: number[] = [], uv: number[] = [], id: number[] = []; for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const t = j / NR, a = (i / NA) * Math.PI * 2; const pr = 0.5 + 0.5 * Math.sin(a * 5 + 0.8 * Math.sin(a * 2)); const bo = 0.62 + 0.20 * Math.cos(a * 4 + 0.6) + 0.06 * Math.sin(a * 3); const r = (0.10 + 0.52 * t ** 1.25) * (0.66 + 0.42 * pr * (0.35 + 0.65 * t)); const y = 0.58 + (0.62 + 0.55 * bo) * t - 0.34 * t ** 3 * (1 - pr) + 0.05 * fbm3(Math.cos(a) * 2, t * 3, Math.sin(a) * 2, 2); p.push(r * Math.cos(a) * 1.18, y, r * Math.sin(a) * 0.72); uv.push(i / NA, t); if (i < NA && j < NR) { const k = j * (NA + 1) + i; id.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(id); ge.computeVertexNormals(); g.add(T(ge, so("#FBFCFF", 0.92, "cor*=.96+.05*vn(vO*26.);em+=cor*.10;", 0.9))); return { g: sombraDesfaz(g), u };
};
/** ácaro-bolinha: corpo redondo com seis pezinhos e dois olhinhos pintados; raio 1, frente em +z */
export const criaAcaros = (n: number) => {
  const l: THREE.BufferGeometry[] = [new THREE.SphereGeometry(1, 48, 36)]; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; l.push(new THREE.SphereGeometry(0.27, 20, 14).translate(1.02 * Math.cos(a), 1.02 * Math.sin(a), 0.05)); } for (const s of [-1, 1]) l.push(new THREE.SphereGeometry(0.16, 18, 12).translate(s * 0.34, 1.10, 0.35));
  const ge = mergeGeometries(l)!; return new Inst(ge, solido({ cor: CV.acaro, k: 0.95, rug: 0.32, esp: 0.7, sss: 0.15, extra: "vec2 q=vec2(abs(vO.x)-.34,vO.y-.16);float ol=smoothstep(.17,.14,length(q*vec2(1.,.85)))*step(.3,vO.z)*step(length(vO),1.02);cor=mix(cor,cor*1.25,smoothstep(.8,.2,length(vO.xy-vec2(0.,-.25)))*step(0.,vO.z));cor=mix(cor,vec3(.05,.05,.14),ol);float br=smoothstep(.055,.035,length(q-vec2(.045,.055)));cor=mix(cor,vec3(1.),br*ol);em+=uCor*(.10+.35*pow(1.-max(dot(n,v),0.),2.2))*(1.-ol);" }), n, true);
};
/** grãos de poeira: bolinhas irregulares cinza-claras */
export const criaGraos = (n: number, cor = CV.poeira) => { const g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.45 * fbm3(x * 1.6, y * 1.6, z * 1.6, 2); P.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return new Inst(g, solido({ cor, k: 0.85, rug: 0.9, esp: 0.1, sss: 0.1, extra: "em+=cor*.16;" }), n); };
void METAL; void vidroso;
