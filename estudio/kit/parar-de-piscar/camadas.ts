// Macro da superfície da córnea em corte: camadas da película (oleosa, de água, de muco) e células da córnea; partículas de oxigênio.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { G, LUZ, RUIDO, comSombra, lin, solido } from "../braço/luz";
import { COR } from "./globo";
import { PRE } from "./corte";

const CURVA = 0.030; // a córnea é curva: y desce com x²
export const arco = (x: number) => -CURVA * x * x;
/** uma camada: seção superelíptica extrudada em x, com ondas lentas na face de cima */
const camada = (frag: string, ordem: number, extra: Record<string, THREE.IUniform> = {}) => {
  const NX = 220, NA = 72, p: number[] = [], id: number[] = []; for (let i = 0; i <= NX; i++) for (let j = 0; j < NA; j++) { const a = (j / NA) * Math.PI * 2; p.push((i / NX) * 2 - 1, Math.cos(a), Math.sin(a)); if (i < NX) { const k = i * NA + j, l = i * NA + ((j + 1) % NA); id.push(k, l, k + NA, l, l + NA, k + NA); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id);
  const u = { ...G, uY: { value: 0 }, uH: { value: 0.3 }, uOnda: { value: 0.04 }, uBri: { value: 0 }, uAl: { value: 1 }, ...extra };
  const m = new THREE.ShaderMaterial({ uniforms: u, ...PRE, side: THREE.FrontSide, vertexShader: /* glsl */ `varying vec3 vP,vN;varying vec2 vS;uniform float uY,uH,uOnda,uT;
  float on(float x,float z){return sin(x*1.35+uT*1.5)*.6+sin(x*2.6-uT*1.1+z*1.4)*.4;}
  vec3 pos(vec3 q){float x=q.x*7.;float n=.40;float c=sign(q.y)*pow(abs(q.y),n),s=sign(q.z)*pow(abs(q.z),n);float z=s*1.35;float y=uY-${CURVA.toFixed(3)}*x*x+c*uH*.5+uOnda*on(x,z)*(.55+.45*c);return vec3(x,y,z);}
  void main(){vec3 q=position;vec3 w=pos(q);float e=.012;vec2 t=normalize(vec2(-q.z,q.y)+vec2(1e-5));vec3 dx=pos(q+vec3(e,0.,0.))-pos(q-vec3(e,0.,0.));vec2 a=normalize(q.yz+t*.05),b=normalize(q.yz-t*.05);vec3 dt=pos(vec3(q.x,a))-pos(vec3(q.x,b));vN=normalize(cross(dx,dt));vP=w;vS=vec2(w.x,(c0(q)));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`.replace("(c0(q))", "sign(q.y)*pow(abs(q.y),.40)"), fragmentShader: `precision highp float;varying vec3 vP,vN;varying vec2 vS;uniform float uBri,uAl;${RUIDO}${LUZ}
  float cx(vec3 r,vec3 d,float a,float b){return smoothstep(a,b,dot(r,normalize(d)));}
  void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);if(dot(n,v)<0.)n=-n;float nv=max(dot(n,v),0.);float f=pow(1.-nv,2.2);vec3 r=reflect(-v,n);float bx=cx(r,vec3(-.5,.75,.45),.90,.95)+.5*cx(r,vec3(.6,.6,.6),.93,.97);float sp=0.;vec3 c;float a;${frag}
  gl_FragColor=vec4(c*a*uAl,a*uAl);}` });
  const k = new THREE.Mesh(g, m); k.frustumCulled = false; k.renderOrder = ordem; return { m: k, u };
};
export const criaCamadas = () => {
  const g = new THREE.Group();
  const muco = camada("float w=vn(vec3(vP.x*1.6,vP.y*5.,uT*.2));c=vec3(.52,.60,.80)*(.62+.45*w+.5*max(n.y,0.))*(1.+uBri*.5);c+=vec3(.7,.8,1.)*f*.45+vec3(.9)*bx*.45;a=.80;", 8);
  const agua = camada("float w=vn(vec3(vP.x*.9+uT*.15,vP.y*1.7-uT*.12,vP.z+uT*.1));float ca=smoothstep(.56,.80,vn(vec3(vP.x*2.0-uT*.25,vP.y*2.4,uT*.35)));c=vec3(.16,.50,.70)*(.55+.55*w)+vec3(.30,.62,.75)*(.5+.5*vS.y)*.38+vec3(.45,.80,.95)*ca*.28;c*=1.+uBri*.45;c+=vec3(.55,.85,1.)*f*.6+vec3(1.1)*bx*.65;a=mix(.60,.93,clamp(f*1.3+max(n.y,0.)*.35,0.,1.));", 14);
  const oleo = camada("float h=vP.x*.16+vS.y*.22+vn(vec3(vP.x*.8,vP.z*1.4,uT*.22))*.9+nv*.55;vec3 i=.5+.5*cos(6.2832*(h*vec3(1.,1.18,1.42)+vec3(.0,.30,.60)));c=mix(vec3(.55,.70,.80),mix(vec3(dot(i,vec3(.33))),i,.55)*vec3(1.02,.98,1.05),.55)*(.62+.55*max(n.y,0.)+.25*uFrente);c+=vec3(1.)*bx*.9+i*f*.5;c*=1.+uBri*.3;a=.88;", 16);
  g.add(muco.m, agua.m, oleo.m);
  // células da córnea: três fileiras de blocos macios
  const LIN = 4, COL = 17, PRO = 2, mx = LIN * COL * PRO; const uC = { uLuz: { value: new THREE.Vector4(0, 0, 0, 0) }, uCorF: { value: lin(COR.film) } };
  const mc = solido({ cor: "#B9DDE9", k: 0.86, rug: 0.24, esp: 0.62, sss: 0.02, unis: uC, decl: "uniform vec4 uLuz;uniform vec3 uCorF;", extra: `float nu=smoothstep(.30,.24,length(vec2((vO.x)*.95,vO.y*1.15)));cor=mix(cor,vec3(.13,.36,.50),nu*.62*step(.0,vO.z));cor*=.90+.18*vn(vP*3.);float lu=uLuz.x*smoothstep(uLuz.y-1.2,uLuz.y+.2,vP.y)*(.75+.25*sin(vP.x*1.7+uT*2.));em+=uCorF*lu*(.16+.55*pow(1.-max(dot(n,v),0.),1.6)+.20*nu);` });
  const im = comSombra(new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 7, 0.27), mc, mx)) as THREE.InstancedMesh; g.add(im); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const poe = (o: { sep: number; bri: number; luz: number; luzY: number; f: number }) => {
    const s = o.sep; muco.u.uY.value = -0.02 + 0.10 * s; muco.u.uH.value = 0.17 + 0.07 * s; muco.u.uOnda.value = 0.03; agua.u.uY.value = 0.52 + 0.30 * s; agua.u.uH.value = 0.84 + 0.10 * s; agua.u.uOnda.value = 0.05; oleo.u.uY.value = 1.05 + 0.50 * s; oleo.u.uH.value = 0.15 + 0.11 * s; oleo.u.uOnda.value = 0.06;
    for (const k of [muco, agua, oleo]) k.u.uBri.value = o.bri; uC.uLuz.value.set(o.luz, o.luzY, 0, 0);
    let i = 0; for (let l = 0; l < LIN; l++) for (let c = 0; c < COL; c++) for (let p = 0; p < PRO; p++) { const w = 0.98, x = (c - (COL - 1) / 2 + (l % 2) * 0.5) * w; const y = -0.62 - l * 0.92 + arco(x) - 0.02 * Math.sin(c * 2.1 + l + o.f * 0.03); E.set(0, 0, Math.atan(-2 * CURVA * x)); Q.setFromEuler(E); M.compose(new THREE.Vector3(x, y, 0.72 - p * 1.0), Q, new THREE.Vector3(w * 0.955, 0.88, 0.96)); im.setMatrixAt(i++, M); } im.count = i; im.instanceMatrix.needsUpdate = true;
  };
  return { g, poe };
};
/** oxigênio: esferinhas azul-claras com brilho próprio, [x, y, z, raio] */
export const criaOxigenio = (max = 400) => {
  const mat = solido({ cor: COR.film, k: 0.75, rug: 0.18, esp: 0.7, extra: "float nq=max(dot(n,v),0.);em+=uCor*(.26+.55*pow(1.-nq,1.8));" }); const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), mat, max); m.frustumCulled = false; m.renderOrder = 20; const M = new THREE.Matrix4();
  return { m, poe: (l: number[][]) => { m.count = Math.min(max, l.length); m.visible = m.count > 0; for (let i = 0; i < m.count; i++) { const q = l[i]; M.makeScale(q[3], q[3], q[3]).setPosition(q[0], q[1], q[2]); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; } };
};
