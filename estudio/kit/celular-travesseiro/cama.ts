// Cama à noite: travesseiro branco-creme que afunda sobre o celular (com corte lateral e enchimento de fibra), lençol azul-noite,
// colchão em corte e mesa de cabeceira de madeira clara. 1 unidade = ~6 cm.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { G, LUZ, RUIDO, VERT, lin } from "../braço/luz";
import { clamp, fbm3, ruido3, smooth } from "../oleo/base";
import { COR, CORTE, M, S } from "./mats";
import { CEL } from "./celular";

export const AX = 3.55, BZ = 2.7, HT = 1.55, SY = 0.56;
export type OpTrav = { px: number; pz: number; yaw: number; topoCel: number; folga: number };
const perf = (u: number, v: number) => Math.max(0, (1 - Math.abs(u) ** 2.6) * (1 - Math.abs(v) ** 2.6));
const lado = (u: number, v: number): [number, number] => [AX * u * (1 - 0.06 * (1 - v * v)), BZ * v * (1 - 0.075 * (1 - u * u))];
const crista = (n: number, k: number) => (1 - Math.min(1, Math.abs(n) * k)) ** 2;
const distCel = (o: OpTrav, x: number, z: number) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), dx = x - o.px, dz = z - o.pz; const lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.hypot(Math.max(0, Math.abs(lx) - CEL.w / 2), Math.max(0, Math.abs(lz) - CEL.l / 2)); };
export const fundoTrav = (o: OpTrav, u: number, v: number) => { const e = perf(u, v), [x, z] = lado(u, v); const b0 = SY * (1 - Math.min(1, e * 2.6) ** 0.55); const b1 = (o.topoCel + o.folga) * (1 - smooth(0, 1.0, distCel(o, x, z))); const k = 0.18, h = clamp(0.5 + (0.5 * (b0 - b1)) / k); const y = b1 + (b0 - b1) * h + k * h * (1 - h); return SY + (y - SY) * smooth(0, 0.22, e); };
const dobras = (o: OpTrav, x: number, z: number, u: number, v: number) => {
  const bu = smooth(0.45, 1, Math.abs(u)), bv = smooth(0.40, 1, Math.abs(v)); const w = 0.5 * ruido3(x * 0.6, 9, z * 0.6);
  let h = 0.060 * fbm3(x * 0.8, 3.1, z * 0.8, 3) + 0.085 * crista(ruido3(x * 0.6 + z * 0.4 + w, 1.7, z * 0.75 - x * 0.25), 4.2) * (0.35 + 0.65 * Math.max(bu, bv));
  h += 0.10 * bv * (1 - bv * 0.55) * ruido3(x * 2.6 + 0.5 * w, 4, z * 0.6) * 1.3 + 0.10 * bu * (1 - bu * 0.55) * ruido3(x * 0.6, 6, z * 2.6 + w) * 1.3;
  // pregas que nascem no peso sobre o celular
  const ax = x - o.px, az = z - (BZ - 0.15), r = Math.hypot(ax, az), an = Math.atan2(ax, -az); h += 0.13 * crista(ruido3(an * 2.4, 21.5, r * 0.35), 3.4) * smooth(0.35, 1.0, r) * (1 - smooth(1.5, 3.3, r));
  return h;
};
export const topoTrav = (o: OpTrav, u: number, v: number) => { const e = perf(u, v), [x, z] = lado(u, v); const afunda = 0.20 * Math.exp(-(((x - o.px) / 0.95) ** 2) - ((z - 1.5) / 1.0) ** 2); return SY + HT * Math.pow(e, 0.46) * (1 + 0.05 * Math.cos(x)) + (dobras(o, x, z, u, v) - afunda) * smooth(0, 0.35, e); };

const casca = (f: (u: number, v: number) => number, NX = 260, NZ = 220) => {
  const p = new Float32Array((NX + 1) * (NZ + 1) * 3), uv = new Float32Array((NX + 1) * (NZ + 1) * 2), id: number[] = [], esp = (t: number) => Math.sin(((t * 2 - 1) * Math.PI) / 2);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = esp(i / NX), v = esp(j / NZ), [x, z] = lado(u, v), k = j * (NX + 1) + i; p.set([x, f(u, v), z], k * 3); uv.set([u, v], k * 2); if (i < NX && j < NZ) id.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
};
/** o tecido afunda sobre o celular (uAfunda) e respira de leve; a normal acompanha */
const VERT_TRAV = `varying vec3 vP,vN,vO;varying vec2 vUv;uniform float uAfunda;uniform vec2 uPe;void main(){vUv=uv;vO=position;vec3 q=position,n=normal;vec2 d=q.xz-uPe;float w=exp(-d.x*d.x/1.6-d.y*d.y/1.3)*smoothstep(.35,.9,q.y);q.y-=uAfunda*w;n.xz-=uAfunda*w*2.*d/vec2(1.6,1.3)*step(0.,n.y);vec4 k=modelMatrix*vec4(q,1.);vP=k.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*k;}`;
const matTecido = (u: Record<string, THREE.IUniform>, k = 1) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERT_TRAV, uniforms: { ...G, uCorte: CORTE, uCor: { value: lin(COR.creme, k) }, ...u }, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform vec3 uCor,uQuente;uniform float uCorte;${RUIDO}${LUZ}
void main(){if(vP.x>uCorte)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vP);float dc=length(uCam-vP);vec2 q=vO.xz*56.;float per=1.-smoothstep(11.,21.,dc);float wa=sin(q.x*3.1416)*sin(q.y*3.1416);
  n=normalize(n+vec3(cos(q.x*3.1416),0.,cos(q.y*3.1416))*.09*per+vec3(vn(vO*10.)-.5,0.,vn(vO*10.+4.)-.5)*.06);vec3 c=uCor*(.95+.05*wa*per)*(.95+.08*vn(vO*2.2));
  vec3 r=ilumina(vP,n,v,c,.85,.10,.12,1.);float nv=max(dot(n,v),0.);r+=c*pow(1.-nv,2.5)*(uCeu+uFrente)*.8;
  vec3 h=vP-uLoc.xyz;float ca=exp(-dot(h,h)/(uLoc.w*uLoc.w*1.9));r+=uLocCor*ca*(.10+.16*vn(vO*3.+vec3(0.,-uT*.5,0.)))*c;gl_FragColor=vec4(r,1.);}` });
export const criaTravesseiro = (o: OpTrav) => {
  const g = new THREE.Group(), u = { uAfunda: { value: 0 }, uPe: { value: new THREE.Vector2(o.px, BZ - 0.5) } }; const mt = matTecido(u); g.add(S(casca((a, b) => topoTrav(o, a, b)), mt), S(casca((a, b) => fundoTrav(o, a, b)), mt));
  const pts: THREE.Vector3[] = [], K = 60; for (let e = 0; e < 4; e++) for (let i = 0; i < K; i++) { const t = Math.sin((-1 + (2 * i) / K) * Math.PI / 2); const [a, b] = e === 0 ? [t, 1] : e === 1 ? [1, -t] : e === 2 ? [-t, -1] : [-1, t]; const [x, z] = lado(a, b); pts.push(new THREE.Vector3(x, SY + 0.010 * Math.sin(i * 1.7), z)); }
  g.add(S(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 800, 0.050, 10, true), matTecido(u, 0.95)));
  // ponto de costura ao longo do vivo
  const cu = new THREE.CatmullRomCurve3(pts, true), n = 230, pt = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.011, 0.045, 4, 8).rotateX(Math.PI / 2), M({ cor: "#D9CFC0", rug: 0.7, esp: 0.2 }), n), A = new THREE.Object3D(); for (let i = 0; i < n; i++) { const q = cu.getPointAt(i / n), t = cu.getTangentAt(i / n); const f = 0.965; A.position.set(q.x * f, q.y + 0.20, q.z * f); A.lookAt(A.position.x + t.x, A.position.y, A.position.z + t.z); A.updateMatrix(); pt.setMatrixAt(i, A.matrix); } pt.frustumCulled = false; pt.visible = false; g.add(pt);
  return { g, u, o };
};
/** face do corte (x = 0): enchimento de fibra entre o tecido de cima e o de baixo; o calor preso tinge a fibra por baixo */
export const criaCorteTrav = (o: OpTrav, u: { uPreso: THREE.IUniform; uVerm: THREE.IUniform }) => {
  const N = 220, K = 40, p: number[] = [], uv: number[] = [], id: number[] = []; for (let j = 0; j <= N; j++) { const v = Math.sin(((j / N) * 2 - 1) * Math.PI / 2), z = lado(0, v)[1], a = fundoTrav(o, 0, v), b = topoTrav(o, 0, v); for (let k = 0; k <= K; k++) { const t = k / K, y = a + (b - a) * t; const h = b - a; p.push(0.02 + 0.07 * Math.min(1, h) * Math.sin(Math.PI * t) + 0.05 * fbm3(z * 2.2, y * 2.2, 5, 3) * Math.min(1, h), y, z); uv.push(Math.min(y - a, b - y), t); if (j < N && k < K) { const q = j * (K + 1) + k; id.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERT, uniforms: { ...G, ...u, uCor: { value: lin(COR.creme, 0.92) }, uLa: { value: lin(COR.laranja, 0.85) }, uVe: { value: lin(COR.vermelho) }, uPz: { value: new THREE.Vector2(o.pz, o.topoCel + o.folga) } }, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform vec3 uCor,uLa,uVe;uniform vec2 uPz;uniform float uPreso,uVerm;${RUIDO}${LUZ}
  void main(){vec3 n=normalize(vN);if(n.x<0.)n=-n;vec3 v=normalize(uCam-vP);vec2 q=vP.zy;vec2 w=vec2(vn(vec3(q*1.3,1.)),vn(vec3(q*1.3,7.)))*.35;
    float f1=vn(vec3((q+w)*vec2(6.,8.),2.)),f2=vn(vec3((q-w)*vec2(15.,12.),4.)),f3=vn(vec3((q+w.yx)*vec2(38.,34.),6.));float fi=f1*.45+f2*.33+f3*.22;float to=vn(vec3(q*2.6,3.));
    n=normalize(n+vec3(0.,f1-.5,f2-.5)*.62);vec3 c=uCor*(.70+.36*fi)*(.86+.22*to);float bd=smoothstep(.075,.045,vUv.x);c=mix(c,uCor*1.08,bd);c*=1.-.35*smoothstep(.045,.09,vUv.x)*smoothstep(.17,.09,vUv.x);
    vec3 r=ilumina(vP,n,v,c,.9,.05,.18,1.);float dz=max(abs(q.x-uPz.x)-1.35,0.);float dy=max(q.y-uPz.y,0.);float d=length(vec2(dz*1.1,dy));float on=.88+.24*vn(vec3(q.x*1.6+q.y*.8,q.y*1.8-q.x*.6-uT*.55,uT*.25));float k=exp(-d*d/(.22+.85*uPreso))*uPreso*on;vec3 hc=mix(uLa,uVe*1.15,uVerm);r=mix(r,r*hc*1.6,.86*(1.-exp(-1.7*k)));r+=hc*k*(.34+.26*fi);gl_FragColor=vec4(r,1.);}` });
  const k = new THREE.Mesh(g, m); k.frustumCulled = false; k.userData.prof = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: "void main(){gl_FragColor=vec4(1.);}", side: THREE.DoubleSide }); return k;
};
/** camada de calor preso entre o celular e o tecido, na face do corte */
export const criaCalorPreso = (o: OpTrav, u: { uPreso: THREE.IUniform; uVerm: THREE.IUniform }) => {
  const N = 160, K = 16, p: number[] = [], uv: number[] = [], id: number[] = []; const z0 = o.pz - CEL.l / 2 - 0.35, z1 = BZ + 0.25; const inv = (z: number) => clamp(z / (BZ * 0.925), -1, 1); for (let j = 0; j <= N; j++) { const t = j / N, z = z0 + (z1 - z0) * t; const a = z > o.pz - CEL.l / 2 ? o.topoCel - 0.02 : 0.02, b = Math.max(a + 0.02, fundoTrav(o, 0, inv(z)) + 0.03); for (let k = 0; k <= K; k++) { p.push(0.035, a + ((b - a) * k) / K, z); uv.push(t, k / K); if (j < N && k < K) { const q = j * (K + 1) + k; id.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 ? 0 : 1)), 3)); g.setIndex(id);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: VERT, uniforms: { ...u, uT: G.uT, uLa: { value: lin(COR.laranja) }, uVe: { value: lin(COR.vermelho) } }, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform vec3 uLa,uVe;uniform float uPreso,uVerm,uT;${RUIDO}void main(){vec2 q=vP.zy;float a=vn(vec3(q.x*1.9+uT*.30,q.y*3.2-uT*.8,uT*.4)),b=vn(vec3(q.x*4.2-uT*.4,q.y*6.-uT*1.2,uT*.3));float s=a*.65+b*.35;float pt=smoothstep(0.,.26,vUv.x)*smoothstep(1.,.84,vUv.x);float en=smoothstep(1.15-1.25*uPreso,1.35-1.25*uPreso,1.05-vUv.y*.35+.35*(s-.5));
    vec3 c=mix(uLa,uVe,uVerm)*(.85+.75*s);c+=vec3(.75,.36,.08)*smoothstep(.50,.90,s)*.45;gl_FragColor=vec4(c,clamp((.62+.5*s)*pt*en*min(1.,uPreso*1.6),0.,.97));}` })); m.frustumCulled = false; m.renderOrder = 8; return m;
};
/** altura do lençol (onde o cabo pousa) */
export const alturaLencol = (s: number, z: number) => smooth(3.0, 5.2, Math.hypot(s * 0.8, z - 0.6)) * (0.17 * crista(ruido3(s * 0.34 + z * 0.22, 2.2, z * 0.24), 3) + 0.09 * fbm3(s * 0.4, 8, z * 0.4, 3));
export const criaLencol = () => {
  // plano com borda arredondada à direita (o colchão acaba em x = BX) e caimento lateral
  const BX = 9.2, NX = 220, NZ = 170, p: number[] = [], id: number[] = [], uv: number[] = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const s = -13 + (i / NX) * 29, z = -10 + (j / NZ) * 24; const R = 0.9; const a = clamp((s - (BX - R)) / (R * 1.5708)) * 1.5708, e = Math.max(0, s - (BX - R) - R * 1.5708); const x = s < BX - R ? s : BX - R + R * Math.sin(a), y0 = s < BX - R ? 0 : -R * (1 - Math.cos(a)) - e; const f = smooth(3.0, 5.2, Math.hypot(s * 0.8, z - 0.6)); p.push(x + 0.10 * smooth(0, 1.2, e) * Math.sin(z * 1.9 + Math.sin(z)), y0 + (1 - a / 1.6) * f * (0.17 * crista(ruido3(s * 0.34 + z * 0.22, 2.2, z * 0.24), 3) + 0.09 * fbm3(s * 0.4, 8, z * 0.4, 3)), z); uv.push(s, z); if (i < NX && j < NZ) { const k = j * (NX + 1) + i; id.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(id); geo.computeVertexNormals();
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERT, transparent: true, uniforms: { ...G, uCorte: CORTE, uCor: { value: lin("#232F54", 0.90) } }, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform vec3 uCor;uniform float uCorte;${RUIDO}${LUZ}void main(){if(vP.x>uCorte)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vP);float per=.55*(1.-smoothstep(9.,19.,length(uCam-vP)));vec2 q=vUv*44.;float fi=smoothstep(.40,.5,abs(fract(vUv.x*.9)-.5));n=normalize(n+vec3(cos(q.x*3.1416),0.,cos(q.y*3.1416))*.07*per);vec3 c=uCor*(.88+.24*vn(vO*3.))*(1.+.13*fi)*(.96+.05*sin(q.x*3.14)*sin(q.y*3.14)*per);vec3 r=ilumina(vP,n,v,c,.8,.15,0.,1.);gl_FragColor=vec4(r,smoothstep(-9.5,-5.5,vO.z));}` });
  const k = S(geo, m); k.renderOrder = -50; return k;
};
/** face de corte do colchão: lençol, manta macia, espuma e molas ensacadas */
export const criaColchao = () => {
  const g = new THREE.PlaneGeometry(26, 8, 1, 1).rotateY(Math.PI / 2); g.translate(-0.003, -4, 0); const m = new THREE.Mesh(g, M({ cor: "#4A5A85", rug: 0.85, esp: 0.08, lado: THREE.DoubleSide, extra: `float y=-vP.y,z=vP.z;float on=.05*sin(z*1.3)+.03*sin(z*2.9);vec3 a=vec3(.020,.032,.085),b=vec3(.19,.24,.40),e=vec3(.115,.15,.28),d=vec3(.040,.055,.12);
    float s1=smoothstep(.10,.13,y),s2=smoothstep(.72,.76,y+on),s3=smoothstep(1.75,1.80,y+on*.6);cor=mix(a,b*(.80+.16*vn(vec3(z*7.+y*4.,y*7.-z*4.,1.))+.12*vn(vec3(z*17.-y*11.,y*17.+z*11.,1.))),s1);float ac=abs(fract(z*.62)-.5);cor*=1.-.35*s1*(1.-s2)*smoothstep(.03,.0,ac)*smoothstep(.1,.4,y);cor=mix(cor,e*(.84+.14*vn(vec3(z*19.+y*12.,y*19.-z*12.,2.))+.14*vn(vec3(z*43.-y*27.,y*43.+z*27.,2.))),s2);
    float k=fract(z*.80)-.5;float yy=(y-1.8);vec3 bol=mix(d*1.7,d*.7,smoothstep(.30,.48,abs(k)));float mo=abs(k-.30*sin(yy*9.));vec3 aco=vec3(.42,.50,.66);bol=mix(bol,aco*(.55+.6*cos(yy*9.)*.5+.3),smoothstep(.055,.025,mo));cor=mix(cor,bol,s3);cor*=1.-.45*smoothstep(.10,.13,y)*smoothstep(.24,.13,y);cor*=.80;ao=1.-.45*smoothstep(.6,3.6,y);` }));
  m.frustumCulled = false; m.userData.prof = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: "void main(){gl_FragColor=vec4(1.);}", side: THREE.DoubleSide }); return m;
};
/** mesa de cabeceira em madeira clara: tampo de quina redonda, gaveta com puxador, pés */
export const MESA = { x: 6.9, y: 0.15, z: 0.4, w: 4.7, l: 4.7 };
export const criaMesa = () => {
  const g = new THREE.Group(); const mad = (k = 1, eixo = 0) => M({ cor: COR.madeira, k, rug: 0.42, esp: 0.45, extra: `vec3 q=vO;${eixo ? "q=q.yxz;" : ""}float an=vn(vec3(q.x*.7,q.y*2.5,q.z*3.2)+vn(q*.9)*.9);float ve=.5+.5*sin((q.z*5.5+an*6.5+vn(vec3(q.x*.5,3.,q.z*2.))*4.)*2.2);float fi=vn(vec3(q.x*2.2,q.y*30.,q.z*62.));cor*=.80+.20*ve+.15*(fi-.5);cor=mix(cor,cor*vec3(.74,.62,.50),smoothstep(.62,.95,ve)*.45);rug=.36+.18*fi;` });
  const bx = (w: number, h: number, l: number, x: number, y: number, z: number, m: THREE.ShaderMaterial, r = 0.06) => { const k = S(new RoundedBoxGeometry(w, h, l, 6, r), m); k.position.set(x, y, z); g.add(k); return k; };
  bx(MESA.w, 0.30, MESA.l, 0, -0.15, 0, mad(1.0), 0.11); bx(MESA.w - 0.4, 2.4, MESA.l - 0.4, 0, -1.5, 0, mad(0.72), 0.08); bx(MESA.w - 0.7, 1.35, 0.12, 0, -1.15, MESA.l / 2 - 0.18, mad(0.95), 0.05); bx(0.12, 1.35, MESA.l - 0.7, MESA.w / 2 - 0.18, -1.15, 0, mad(0.92), 0.05);
  const pu = S(new THREE.SphereGeometry(0.15, 28, 20), M({ cor: "#D9C08A", metal: 0.8, rug: 0.25, esp: 1 })); pu.position.set(0, -1.1, MESA.l / 2 + 0.02); g.add(pu); const p2 = S(pu.geometry, pu.material as THREE.ShaderMaterial); p2.position.set(MESA.w / 2 + 0.02, -1.1, 0); g.add(p2);
  g.position.set(MESA.x, MESA.y, MESA.z); return g;
};
