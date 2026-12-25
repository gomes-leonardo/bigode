// Kit "tunel-santos-guaruja": base 3D da maquete (luz de dia, material único com cor por vértice, água por absorção no
// caminho da luz, céu com nuvens, molde que junta peças numa malha só, instâncias, tracejados e cadeia de imagem).
// Nada guarda estado entre quadros: tudo sai dos uniforms calculados pelo número do quadro.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { rng } from "../oleo/base";

export const lin = (h: string, k = 1) => new THREE.Color(h).multiplyScalar(k);
export type P3 = [number, number, number];
const V3 = THREE.Vector3;

export const G = {
  uKeyDir: { value: new V3(-0.5, 0.75, 0.45).normalize() },
  uKeyCor: { value: new THREE.Color(1.5, 1.38, 1.2) },
  uCeu: { value: new THREE.Color(0.42, 0.55, 0.72) },
  uChao: { value: new THREE.Color(0.2, 0.19, 0.17) },
  uFre: { value: new THREE.Color(0.22, 0.24, 0.27) },
  uFreDir: { value: new V3(0.35, 0.35, 0.87).normalize() },
  uCam: { value: new V3() },
  uT: { value: 0 },
  uSombra: { value: null as THREE.Texture | null },
  uSombraMat: { value: new THREE.Matrix4() },
  uSombraB: { value: 0.03 },
  // duas caixas de água (mínimo e máximo); a segunda serve para a doca
  uA0: { value: new V3(1, 1, 1) }, uA1: { value: new V3(0, 0, 0) },
  uB0: { value: new V3(1, 1, 1) }, uB1: { value: new V3(0, 0, 0) },
  uAgCor: { value: lin("#1F6F8B", 1.25) },
  uAgK: { value: 1 }, uBK: { value: 1 },
  uNeb: { value: new THREE.Vector2(60, 90) },
  uHor: { value: lin("#CFE6F0") },
  // luz local: posição e raio; cor
  uLoc: { value: new THREE.Vector4(0, 0, 0, 1) },
  uLocCor: { value: new THREE.Color(0, 0, 0) },
};

export const RUIDO = /* glsl */ `
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
export const LUZ = /* glsl */ `
uniform vec3 uKeyDir,uKeyCor,uCeu,uChao,uFre,uFreDir,uCam,uA0,uA1,uB0,uB1,uAgCor,uHor,uLocCor;uniform vec4 uLoc;uniform vec2 uNeb;
uniform sampler2D uSombra;uniform mat4 uSombraMat;uniform float uSombraB,uT,uAgK,uBK;
float sombra(vec3 p,vec3 n){
  vec4 q=uSombraMat*vec4(p+n*uSombraB,1.);vec3 s=q.xyz*.5+.5;if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z>1.)return 1.;
  float a=h12(floor(gl_FragCoord.xy))*6.283;float ca=cos(a),sa=sin(a);mat2 R=mat2(ca,sa,-sa,ca);float v=0.;
  for(int i=0;i<6;i++){float t=float(i)*2.39996;vec2 o=R*vec2(cos(t),sin(t))*sqrt((float(i)+.5)/6.)*.0016;v+=step(s.z-.0005,texture2D(uSombra,s.xy+o).r);}
  return v/6.;}
float trecho(vec3 o,vec3 p,vec3 a,vec3 b){if(a.x>b.x)return 0.;vec3 d=p-o;d+=vec3(equal(d,vec3(0.)))*1e-5;vec3 t0=(a-o)/d,t1=(b-o)/d;vec3 m=min(t0,t1),M=max(t0,t1);float e=max(max(m.x,m.y),max(m.z,0.)),s=min(min(M.x,M.y),min(M.z,1.));return max(0.,s-e)*length(d);}
bool dentroDe(vec3 p,vec3 a,vec3 b){return all(greaterThan(p,a-.02))&&all(lessThan(p,b+.02));}
float molhado(vec3 p){return dentroDe(p,uA0,uA1)?uA1.y-p.y:dentroDe(p,uB0,uB1)?uB1.y-p.y:-1.;}
/* absorção e espalhamento da água entre a câmera e o ponto */
vec3 agua(vec3 c,vec3 p){float L=(trecho(uCam,p,uA0,uA1)+trecho(uCam,p,uB0,uB1)*uBK)*uAgK;if(L<=0.)return c;
  vec3 t=exp(-L*vec3(.105,.030,.020));float pr=clamp((p.y-uA0.y)/max(.1,uA1.y-uA0.y),0.,1.);
  return c*t+uAgCor*(.75+.75*pr)*(1.-exp(-L*.062));}
vec3 nevoa(vec3 c,vec3 p){float d=length(p-uCam);return mix(c,uHor,1.-exp(-max(0.,d-uNeb.x)/uNeb.y));}
float caus(vec3 p){vec2 q=p.xz*.9+p.y*.25;float t=uT*.35;float a=vn2(q+vec2(t,-t*.7)),b=vn2(q*1.7-vec2(t*.8,t));return pow(1.-abs(a-b),9.);}
vec3 ceuR(vec3 r){vec3 c=mix(uChao*1.1,uHor*.85,smoothstep(-.25,.05,r.y));return mix(c,uCeu*1.35,smoothstep(.0,.8,r.y));}
vec3 ilumina(vec3 p,vec3 n,vec3 v,vec3 cor,float rug,float esp,float met){
  float nl=dot(n,uKeyDir);float s=nl>0.?sombra(p,n):0.;float w=molhado(p);vec3 K=uKeyCor;
  if(w>=0.){K*=exp(-w*vec3(.075,.028,.02))*(.72+.95*caus(p)*smoothstep(0.,.8,w));}
  vec3 amb=mix(uChao,uCeu,n.y*.5+.5);float ff=clamp((dot(n,uFreDir)+.4)/1.4,0.,1.);
  vec3 q=uLoc.xyz-p;float dl=length(q);vec3 loc=uLocCor*clamp(dot(n,q/dl)*.6+.4,0.,1.)/(1.+pow(dl/uLoc.w,2.)*3.);
  vec3 c=cor*(1.-met*.6)*(K*max(nl,0.)*s+amb+uFre*ff+loc);
  vec3 h=normalize(uKeyDir+v);float nv=max(dot(n,v),1e-3),nh=max(dot(n,h),0.);float g=mix(220.,6.,sqrt(rug));float fr=pow(1.-nv,5.);
  c+=K*s*pow(nh,g)*(g+8.)*.035*esp*smoothstep(0.,.1,nl);
  vec3 r=reflect(-v,n);c+=ceuR(r)*mix(vec3(.04+.7*fr)*esp,cor*(.7+.5*fr),met)*(1.-rug*.85);
  return c;}
`;
/* bloco comum que transforma o vértice (deslocamentos próprios entram em ANTES) */
export const vert = (decl = "", antes = "") => /* glsl */ `
attribute vec3 cor;attribute vec3 mt;varying vec3 vC,vM,vP,vN,vO,vNo;
${decl}
void main(){vec3 pos=position,nor=normal;vC=cor;vM=mt;
${antes}
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;vC*=instanceColor;
#endif
vO=pos;vNo=nor;vec4 w=m*vec4(pos,1.);vP=w.xyz;vN=mat3(m)*nor;gl_Position=projectionMatrix*viewMatrix*w;}`;

/* tipos de superfície (mt.z): 0 liso, 1 concreto, 2 terra em camadas (corte), 3 leito/areia, 4 grama, 5 prédio com janelas,
   6 contêiner corrugado, 7 madeira, 8 asfalto, 9 rocha, 10 argila úmida */
const SUPERFICIE = /* glsl */ `
float tp=vM.z;vec3 q=vO;vec3 an=abs(vNo);
if(tp<.5){}
else if(tp<1.5){vec2 u=an.y>.6?q.xz:(an.x>.6?q.zy:q.xy);float g=vn2(u*1.7)*.6+vn2(u*7.)*.4;cor*=.90+.17*g;float l=min(abs(fract(u.x*.5)-.5),abs(fract(u.y*1.)-.5));cor*=1.-.10*(1.-smoothstep(.0,.02,.5-max(abs(fract(u.x*.5)-.5),0.)))-.0*l;vec2 k=fract(u*vec2(1.,2.))-.5;cor*=1.-.18*(1.-smoothstep(.02,.035,length(k/vec2(1.,2.))));cor*=.93+.07*smoothstep(.45,.75,vn2(u*vec2(3.,.35)));}
else if(tp<2.5){if(an.y>.6){cor*=.9+.2*vn2(q.xz*1.4);}else{float o=vn2(q.xz*.16+3.)*1.6+vn2(q.xz*.5)*.5;float y=q.y+o;float f=y*.62;float i=floor(f);float k=fract(f);vec3 a=mix(vec3(.30,.235,.165),vec3(.205,.225,.185),h12(vec2(i,3.)));vec3 b=mix(vec3(.38,.30,.205),vec3(.25,.265,.215),h12(vec2(i,7.)));cor=mix(cor,mix(a,b,vn(vec3(q.xy*vec2(1.2,4.),i))),.72);cor*=1.-.20*(1.-smoothstep(0.,.07,k));float pd=vn2(q.xy*3.1+i*9.);cor=mix(cor,cor*1.35,smoothstep(.80,.86,pd)*.7);cor*=.92+.16*vn2(q.xy*13.);cor*=mix(.62,1.,smoothstep(-24.,-9.,q.y));rug=.9;}}
else if(tp<3.5){float g=vn2(q.xz*.6)*.5+vn2(q.xz*2.3)*.3+vn2(q.xz*9.)*.2;cor*=.80+.42*g;float rp=sin(q.x*2.2+q.z*3.6+vn2(q.xz*.8)*5.);n=normalize(n+vec3(.10,0.,.16)*rp*.5);}
else if(tp<4.5){float g=vn2(q.xz*1.1)*.5+vn2(q.xz*6.)*.5;cor*=.72+.5*g;}
else if(tp<5.5){if(an.y<.5){vec2 u=vec2(an.x>.5?q.z:q.x,q.y);vec2 k=fract(u*vec2(2.6,2.2)+vec2(.5,.1));vec2 i=floor(u*vec2(2.6,2.2)+vec2(.5,.1));float j=step(.24,k.x)*step(k.x,.76)*step(.28,k.y)*step(k.y,.78);j*=1.-smoothstep(9.,42.,length(uCam-vP))*.55;cor=mix(cor,mix(vec3(.05,.10,.15),vec3(.16,.28,.36),h12(i)),j);rug=mix(rug,.15,j);esp=mix(esp,.9,j);}else cor*=.82;}
else if(tp<6.5){float u=an.x>.6?q.z:q.x;float r=sin(u*34.);if(an.y<.5){cor*=.88+.13*r;}cor*=.94+.1*vn2(q.xy*5.+q.z);}
else if(tp<7.5){float g=vn(vec3(q.x*1.2,q.y*9.,q.z*1.2));cor*=.75+.45*g;cor*=1.-.25*(1.-smoothstep(0.,.06,fract(q.y*2.4)));}
else if(tp<8.5){cor*=.88+.22*vn2(q.xz*9.);}
else if(tp<9.5){float g=vn(q*3.+vC.x*20.);cor*=.72+.5*g;}
else if(tp>10.5){float b=q.y;vec3 bx=vec3(.10,.035,.030);cor=b<0.?bx:(b<.13?vec3(.72):cor);cor*=.92+.12*vn2(vec2(q.z*2.+q.x,q.y*1.3));cor*=1.-.10*(1.-smoothstep(0.,.03,abs(fract(q.z*.55)-.5)));}
else {float g=vn(q*vec3(1.1,2.6,1.1))*.6+vn(q*5.)*.4;cor*=.78+.42*g;n=normalize(n+(vec3(vn(q*2.2+9.),vn(q*2.2+17.),vn(q*2.2+31.))-.5)*.22);rug=.5;esp=.35;}
`;
export type OpMat = { unis?: Record<string, THREE.IUniform>; vd?: string; va?: string; fd?: string; extra?: string; fim?: string; alfa?: number; lado?: THREE.Side };
export const material = (o: OpMat = {}) => new THREE.ShaderMaterial({
  vertexShader: vert(o.vd, o.va), side: o.lado ?? THREE.FrontSide, transparent: o.alfa !== undefined, depthWrite: true,
  uniforms: { ...G, uAlfa: { value: o.alfa ?? 1 }, ...(o.unis ?? {}) },
  fragmentShader: /* glsl */ `precision highp float;varying vec3 vC,vM,vP,vN,vO,vNo;uniform float uAlfa;
${RUIDO}${LUZ}${o.fd ?? ""}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vP);vec3 cor=vC;float rug=vM.x,esp=.45,met=0.,al=uAlfa;vec3 em=vC*max(vM.y,0.);if(vM.y<0.)met=-vM.y;
${SUPERFICIE}
${o.extra ?? ""}
vec3 c=ilumina(vP,n,v,cor,rug,esp,met)+em;
${o.fim ?? ""}
gl_FragColor=vec4(nevoa(agua(c,vP),vP),al);}`,
});

/** malha com material de sombra próprio (mesmo vértice) */
export const comSombra = <T extends THREE.Mesh>(m: T): T => {
  const mt = m.material as THREE.ShaderMaterial;
  m.userData.prof = new THREE.ShaderMaterial({ vertexShader: mt.vertexShader, fragmentShader: "void main(){gl_FragColor=vec4(1.);}", uniforms: mt.uniforms, side: THREE.DoubleSide });
  m.frustumCulled = false; return m;
};

// ------------------------------------------------------------------ molde: junta peças numa malha só
export type OpPeca = { rug?: number; emi?: number; met?: number; t?: number; c?: number; rot?: P3; esc?: P3 };
export class Molde {
  p: number[] = []; n: number[] = []; c: number[] = []; m: number[] = []; i: number[] = [];
  base = new THREE.Matrix4();
  em(x = 0, y = 0, z = 0, rot: P3 = [0, 0, 0], esc: P3 | number = 1) { const e = typeof esc === "number" ? [esc, esc, esc] : esc; this.base.compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V3(...(e as P3))); return this; }
  add(g: THREE.BufferGeometry, x: number, y: number, z: number, cor: string | THREE.Color, o: OpPeca = {}) {
    const M = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot ?? [0, 0, 0]))), new V3(...(o.esc ?? [1, 1, 1]))).premultiply(this.base);
    const N = new THREE.Matrix3().getNormalMatrix(M); const a = g.getAttribute("position"), b = g.getAttribute("normal"); const k = this.p.length / 3; const C = typeof cor === "string" ? lin(cor) : cor; const v = new V3();
    const mt = [o.rug ?? 0.55, o.met ? -o.met : (o.emi ?? 0), o.t ?? 0];
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(b, i).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(C.r, C.g, C.b); this.m.push(mt[0], mt[1], mt[2]); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(k + g.index.getX(i)); else for (let i = 0; i < a.count; i++) this.i.push(k + i);
    return this;
  }
  /** caixa pelo centro; c = raio do canto (0 = canto vivo) */
  cx(x: number, y: number, z: number, w: number, h: number, d: number, cor: string | THREE.Color, o: OpPeca = {}) { const r = Math.min(o.c ?? 0.04, Math.min(w, h, d) * 0.45); return this.add(r > 0.004 ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d), x, y, z, cor, o); }
  /** cilindro com eixo y (ou x/z) */
  cil(x: number, y: number, z: number, r1: number, r2: number, h: number, cor: string | THREE.Color, o: OpPeca & { eixo?: "x" | "y" | "z"; s?: number; aberto?: boolean } = {}) { const rot: P3 = o.rot ?? (o.eixo === "x" ? [0, 0, Math.PI / 2] : o.eixo === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0]); return this.add(new THREE.CylinderGeometry(r2, r1, h, o.s ?? 14, 1, o.aberto ?? false), x, y, z, cor, { ...o, rot }); }
  /** barra entre dois pontos */
  barra(a: P3, b: P3, r: number, cor: string | THREE.Color, o: OpPeca & { quad?: boolean } = {}) { const A = new V3(...a), B = new V3(...b), D = B.clone().sub(A), L = D.length(); const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), D.clone().normalize()); const e = new THREE.Euler().setFromQuaternion(q); const c = A.add(B).multiplyScalar(0.5); return this.add(o.quad ? new THREE.BoxGeometry(r * 2, L, r * 2) : new THREE.CylinderGeometry(r, r, L, 6, 1), c.x, c.y, c.z, cor, { ...o, rot: [e.x, e.y, e.z] }); }
  esf(x: number, y: number, z: number, r: number, cor: string | THREE.Color, o: OpPeca = {}) { return this.add(new THREE.SphereGeometry(r, 14, 10), x, y, z, cor, o); }
  /** perfil fechado no plano xy extrudado em z de z0 a z1 */
  extr(pts: [number, number][], z0: number, z1: number, cor: string | THREE.Color, o: OpPeca = {}, furos: [number, number][][] = []) { const s = new THREE.Shape(pts.map((q) => new THREE.Vector2(...q))); for (const f of furos) s.holes.push(new THREE.Path(f.map((q) => new THREE.Vector2(...q)))); const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 6 }); return this.add(g, 0, 0, z0, cor, o); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute("cor", new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute("mt", new THREE.Float32BufferAttribute(this.m, 3)); g.setIndex(this.i); return g; }
  malha(mat: THREE.ShaderMaterial = PADRAO) { return comSombra(new THREE.Mesh(this.geo(), mat)); }
}
export const PADRAO = material();
export const DUPLO = material({ lado: THREE.DoubleSide });

/** instâncias refeitas a cada quadro */
export class Inst {
  m: THREE.InstancedMesh; k = 0; private M = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private a = new V3(); private b = new V3();
  constructor(public max: number, geo: THREE.BufferGeometry, mat: THREE.ShaderMaterial = PADRAO, sombra = true) { this.m = new THREE.InstancedMesh(geo, mat, max); this.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); this.m.frustumCulled = false; if (sombra) comSombra(this.m); }
  zera() { this.k = 0; }
  poe(x: number, y: number, z: number, s: number | P3 = 1, rot: P3 = [0, 0, 0], cor?: THREE.Color) { if (this.k >= this.max) return; this.e.set(...rot); this.q.setFromEuler(this.e); if (typeof s === "number") this.b.set(s, s, s); else this.b.set(...s); this.M.compose(this.a.set(x, y, z), this.q, this.b); this.m.setMatrixAt(this.k, this.M); if (cor) this.m.setColorAt(this.k, cor); this.k++; }
  /** instância alongada em y entre dois pontos */
  entre(a: P3, b: P3, r: number, cor?: THREE.Color) { if (this.k >= this.max) return; const A = new V3(...a), B = new V3(...b), D = B.clone().sub(A), L = Math.max(1e-4, D.length()); this.q.setFromUnitVectors(new V3(0, 1, 0), D.multiplyScalar(1 / L)); this.M.compose(A.add(B).multiplyScalar(0.5), this.q, this.b.set(r, L, r)); this.m.setMatrixAt(this.k, this.M); if (cor) this.m.setColorAt(this.k, cor); this.k++; }
  sobe() { this.m.count = this.k; this.m.visible = this.k > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}
const BR = "#FFFFFF";
export const gBarra = () => new Molde().cil(0, 0, 0, 1, 1, 1, BR, { s: 8, rug: 0.4 }).geo();
export const gCaixa = (o: OpPeca = {}) => new Molde().cx(0, 0, 0, 1, 1, 1, BR, { c: 0.06, ...o }).geo();
export const gEsfera = (o: OpPeca = {}) => new Molde().esf(0, 0, 0, 1, BR, o).geo();

/** material de sinal (setas, tracejados, cotas): cor quase chapada, com um pouco de volume; atravessa a água sem perder a cor */
export const matSinal = (alfa?: number) => new THREE.ShaderMaterial({ vertexShader: vert(), uniforms: { ...G, uAlfa: { value: alfa ?? 1 } }, transparent: alfa !== undefined,
  fragmentShader: `precision highp float;varying vec3 vC,vM,vP,vN,vO,vNo;uniform float uAlfa;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN);vec3 v=normalize(uCam-vP);float d=.78+.30*max(dot(n,uKeyDir),0.)+.10*n.y+.12*pow(1.-max(dot(n,v),0.),2.);gl_FragColor=vec4(vC*d*(1.05+vM.y),uAlfa);}` });

/** tracejado ao longo de uma polilinha: cada traço cresce quando o progresso passa por ele */
export class Tracos {
  i: Inst; cor: THREE.Color; pts: THREE.Vector3[] = []; ac: number[] = [0];
  constructor(max: number, cor: string, k = 1) { this.i = new Inst(max, gBarra(), matSinal(), false); this.cor = lin(cor, k); }
  zera() { this.i.zera(); }
  em(p: THREE.Vector3[], ac: number[], s: number, o: THREE.Vector3) { let j = 1; while (j < ac.length - 1 && ac[j] < s) j++; return o.lerpVectors(p[j - 1], p[j], Math.min(1, Math.max(0, (s - ac[j - 1]) / Math.max(1e-6, ac[j] - ac[j - 1])))); }
  linha(pontos: P3[], r: number, passo: number, prog = 1, cheio = 0.62, corre = 0, k = 1) {
    const p = pontos.map((q) => new V3(...q)); const ac = [0]; for (let j = 1; j < p.length; j++) ac.push(ac[j - 1] + p[j].distanceTo(p[j - 1])); const L = ac[ac.length - 1]; const a = new V3(), b = new V3(); const c = this.cor.clone().multiplyScalar(k); const n = Math.floor(L / passo) + 1; const off = ((corre % 1) + 1) % 1;
    for (let j = -1; j < n; j++) { let s0 = (j + off) * passo, s1 = s0 + passo * cheio; s0 = Math.max(0, s0); s1 = Math.min(L, s1, L * prog); if (s1 - s0 < 0.01) continue; this.em(p, ac, s0, a); this.em(p, ac, s1, b); this.i.entre([a.x, a.y, a.z], [b.x, b.y, b.z], r, c); }
  }
  sobe() { this.i.sobe(); }
}

// ------------------------------------------------------------------ água: superfície e face do corte
export type Agua = { g: THREE.Group; sup: THREE.Mesh; face: THREE.Mesh | null; u: Record<string, THREE.IUniform> };
/** superfície (retângulo x0..x1, z0..z1 em y=0) e face frontal do corte (perfil xy em z=zf) */
export const criaAgua = (x0: number, x1: number, z0: number, z1: number, perfil: [number, number][] | null, zf = 0, seg = 1): Agua => {
  const u: Record<string, THREE.IUniform> = { ...G, uNav: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uBri: { value: 0 }, uFaixa: { value: 0.5 }, uOnda: { value: 1 } };
  const ps = new THREE.PlaneGeometry(x1 - x0, z1 - z0, seg, seg); ps.rotateX(-Math.PI / 2); ps.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const comum = `precision highp float;varying vec3 vP;varying vec3 vO;uniform vec4 uNav[4];uniform float uBri,uFaixa,uOnda;${RUIDO}${LUZ}`;
  const vs = "varying vec3 vP;varying vec3 vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
  const sup = new THREE.Mesh(ps, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, transparent: true, depthWrite: false, side: THREE.DoubleSide, fragmentShader: `${comum}
  float H(vec2 p){float t=uT;return vn2(p*.55+vec2(t*.22,-t*.13))*.55+vn2(p*1.6-vec2(t*.33,t*.21))*.28+vn2(p*4.6+vec2(-t*.5,t*.42))*.14;}
  void main(){vec3 v=normalize(uCam-vP);float d=length(uCam-vP);vec2 p=vP.xz;float e=.05+d*.0009;float h=H(p);vec3 n=normalize(vec3(-(H(p+vec2(e,0.))-h)/e*.20*uOnda,1.,-(H(p+vec2(0.,e))-h)/e*.20*uOnda));
    n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(20.,110.,d)*.7));bool baixo=v.y<0.;if(baixo)n.y=-n.y;
    float nv=max(dot(n,v),0.);float fr=.03+.97*pow(1.-nv,5.);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 c=ceuR(r);
    vec3 hh=normalize(uKeyDir+v);float s=sombra(vP,vec3(0.,1.,0.));float gl=pow(max(dot(n,hh),0.),260.)*9.*s;
    vec3 base=uAgCor*(1.05+.55*h)*(.55+.45*s);float a=.40+.55*fr;c=mix(base,c,clamp(fr*1.1+.05,0.,1.));
    float fx=exp(-pow((p.x*.75+p.y*.35-uFaixa)/2.2,2.));c+=vec3(.55,.66,.70)*uBri*fx*smoothstep(.50,.68,h)*1.5;
    float es=0.;for(int i=0;i<4;i++){vec4 q=uNav[i];if(q.z<=0.)continue;float sg=sign(q.w),L=abs(q.w);float along=(q.y-p.y)*sg;float lat=abs(p.x-q.x);
      float bx=q.z*(1.-pow(clamp(1.-along/(L*.22),0.,1.),2.));float bord=smoothstep(.62,.0,abs(lat-bx))*step(-.15,along)*step(along,L);float V=smoothstep(.75,0.,abs(lat-q.z*.7-max(0.,along)*.16))*step(0.,along)*exp(-along*.035);float cauda=smoothstep(q.z*1.25,q.z*.2,lat)*step(L,along)*exp(-(along-L)*.09);es=max(es,max(bord*.8,max(V*.42,cauda*.75)));}
    es*=smoothstep(.28,.72,vn2(p*2.6+vec2(0.,uT*.5))*.6+vn2(p*7.)*.4);c=mix(c,vec3(.80,.90,.92),es*.85);a=max(a,es*.9);c+=vec3(1.,.96,.88)*gl;
    if(baixo){c=uAgCor*1.7+vec3(.35,.5,.5)*pow(vn2(p*1.3+uT*.3),3.);a=.55;}
    gl_FragColor=vec4(nevoa(c,vP),clamp(a+gl,0.,1.));}` }));
  sup.renderOrder = 5; sup.frustumCulled = false; const g = new THREE.Group(); g.add(sup); let face: THREE.Mesh | null = null;
  if (perfil) {
    const s = new THREE.Shape(perfil.map((q) => new THREE.Vector2(...q))); const gf = new THREE.ShapeGeometry(s); gf.translate(0, 0, zf);
    face = new THREE.Mesh(gf, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, transparent: true, depthWrite: false, fragmentShader: `${comum}
    void main(){vec3 v=normalize(uCam-vP);float w=.045*sin(vP.x*1.3+uT*1.9)+.035*sin(vP.x*2.9-uT*2.6);float y=uA1.y-vP.y+w;float d=length(uCam-vP)*.0011;
      float ln=1.-smoothstep(.05+d,.12+d*1.6,y);float ra=smoothstep(.55,.9,vn2(vec2(vP.x*.55+vP.y*.32-uT*.12,7.)))*exp(-y*.16);
      float fx=exp(-pow((vP.x*.75-vP.y*.5-uFaixa)/1.7,2.))*uBri;
      vec3 c=mix(uAgCor*1.5,vec3(.70,.90,.96),max(ln,ra*.35+fx*.5));gl_FragColor=vec4(c,max(ln*.85,.08+ra*.17+fx*.22));}` }));
    face.renderOrder = 6; face.frustumCulled = false; g.add(face);
  }
  return { g, sup, face, u };
};

/** céu: gradiente pela direção do olhar, com nuvens largas e macias */
export const criaCeu = () => {
  const u = { uPI: { value: new THREE.Matrix4() }, uCam: G.uCam, uT: G.uT, uTopo: { value: lin("#8CC7E6") }, uMeio: { value: lin("#BFE3F2", 1.04) }, uHor: G.uHor, uBaixo: { value: lin("#AFCBD6") }, uNuv: { value: 1 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,.99999,1.);}",
    fragmentShader: `precision highp float;varying vec2 vU;uniform mat4 uPI;uniform vec3 uCam,uTopo,uMeio,uHor,uBaixo;uniform float uT,uNuv;${RUIDO}
    float fb(vec2 p){return vn2(p)*.5+vn2(p*2.1+3.)*.27+vn2(p*4.3+7.)*.15+vn2(p*9.+1.)*.08;}
    void main(){vec4 q=uPI*vec4(vU,1.,1.);vec3 r=normalize(q.xyz/q.w-uCam);vec3 c=mix(uHor,uMeio,smoothstep(0.,.13,r.y));c=mix(c,uTopo,smoothstep(.10,.55,r.y));c=mix(c,uBaixo,smoothstep(0.,-.25,r.y));
      vec2 p=vec2(atan(r.x,-r.z)*3.4+uT*.012,r.y*9.);float k=smoothstep(.50,.74,fb(p+vec2(0.,1.7)))*smoothstep(.02,.10,r.y)*uNuv;float s=fb(p+vec2(.16,1.98));c=mix(c,mix(vec3(.80,.87,.92),vec3(1.12),smoothstep(.75,.35,s)),k*.82);gl_FragColor=vec4(c,1.);}` }));
  m.frustumCulled = false; m.renderOrder = -100; return { m, u };
};

// ------------------------------------------------------------------ cadeia de imagem (sombra, oclusão, profundidade de campo, tom)
const tela = (frag: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: "varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "precision highp float;varying vec2 vUv;\n" + frag, uniforms, depthTest: false, depthWrite: false });
export type OpImagem = { foco: number; abre: number; expo: number; vinh: number; ao: number; centro: THREE.Vector3; raio: number };
export class Imagem {
  cena; ao; ao2; meia; bor; som; luz = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 30); quad; qs = new THREE.Scene(); qc = new THREE.Camera(); mAo; mBl; mMeia; mDof; mFim;
  constructor(w: number, h: number) {
    const hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const; const w2 = w >> 1, h2 = h >> 1;
    this.cena = new THREE.WebGLRenderTarget(w, h, { ...hf, samples: 4 }); this.cena.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    this.ao = new THREE.WebGLRenderTarget(w2, h2, { depthBuffer: false }); this.ao2 = new THREE.WebGLRenderTarget(w2, h2, { depthBuffer: false }); this.meia = new THREE.WebGLRenderTarget(w2, h2, { ...hf, depthBuffer: false }); this.bor = new THREE.WebGLRenderTarget(w2, h2, { ...hf, depthBuffer: false });
    this.som = new THREE.WebGLRenderTarget(2048, 2048, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.som.depthTexture = new THREE.DepthTexture(2048, 2048, THREE.FloatType);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs.add(this.quad);
    const D = { uD: { value: this.cena.depthTexture }, uPI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2(1 / w, 1 / h) }, uFoco: { value: 5 }, uAbre: { value: 10 } };
    const POS = "uniform sampler2D uD;uniform mat4 uPI,uP;uniform vec2 uPx;uniform float uFoco,uAbre;vec3 pos(vec2 u){float z=texture2D(uD,u).r;vec4 q=uPI*vec4(vec3(u,z)*2.-1.,1.);return q.xyz/q.w;}\nfloat coc(float z){float c=(z-uFoco)/z;float s=sign(c);c=max(abs(c)-.13,0.);return s*min(c*uAbre*2.4,uAbre);}\n";
    this.mAo = tela(POS + `uniform float uR;void main(){vec3 p=pos(vUv);if(-p.z>120.){gl_FragColor=vec4(1.);return;}vec2 e=uPx*2.;vec3 dx1=pos(vUv+vec2(e.x,0.))-p,dx2=p-pos(vUv-vec2(e.x,0.)),dy1=pos(vUv+vec2(0.,e.y))-p,dy2=p-pos(vUv-vec2(0.,e.y));
      vec3 n=normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2));vec2 fc=mod(floor(gl_FragCoord.xy),4.);float a0=(fc.x*4.+fc.y)/16.*6.283;float o=0.;
      for(int i=0;i<9;i++){float k=(float(i)+.5)/9.;float a=a0+float(i)*2.39996;float R=uR*(.12+k*k);vec2 s=vec2(cos(a),sin(a))*R*vec2(uP[0][0],uP[1][1])*.5/(-p.z);vec3 q=pos(vUv+s)-p;float d=length(q);o+=max(0.,dot(n,q)/max(d,1e-4)-.18)*smoothstep(uR*1.4,uR*.3,d);}
      gl_FragColor=vec4(vec3(clamp(1.-o/9.*2.2,0.,1.)),1.);}`, { ...D, uR: { value: 0.25 } });
    this.mBl = tela(POS + `uniform sampler2D uA;void main(){float z=pos(vUv).z,s=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 u=vUv+(vec2(float(i),float(j))-1.5)*uPx*2.;float k=exp(-abs(pos(u).z-z)*6.);s+=texture2D(uA,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`, { ...D, uA: { value: this.ao.texture } });
    this.mMeia = tela(POS + `uniform sampler2D uC,uAo;void main(){vec3 s=vec3(0.);float ao=mix(1.,texture2D(uAo,vUv).r,.85);for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2),float(i/2))-.5)*uPx;s+=min(texture2D(uC,vUv+o).rgb,vec3(4.));}gl_FragColor=vec4(s*.25*ao,coc(-pos(vUv).z));}`, { ...D, uC: { value: this.cena.texture }, uAo: { value: this.ao2.texture } });
    this.mDof = tela(POS + `uniform sampler2D uA;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec4 c=texture2D(uA,vUv);float cc=abs(c.a);if(cc<.6){gl_FragColor=vec4(c.rgb,0.);return;}vec3 s=c.rgb;float w=1.;float a0=h(gl_FragCoord.xy)*6.283;
      for(int i=1;i<=24;i++){float k=float(i)/24.;float r=sqrt(k)*uAbre;float a=a0+float(i)*2.39996;vec4 t=texture2D(uA,vUv+vec2(cos(a),sin(a))*r*uPx);float ct=abs(t.a);if(t.a>c.a)ct=min(ct,cc*1.6);float m=smoothstep(r-2.,r+2.,ct);s+=t.rgb*m;w+=m;}gl_FragColor=vec4(s/w,cc);}`, { ...D, uA: { value: this.meia.texture } });
    this.mFim = tela(POS + `uniform sampler2D uC,uAo,uB;uniform float uExp,uVin;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 tom(vec3 x){x*=uExp;vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
      void main(){vec3 c=texture2D(uC,vUv).rgb*mix(1.,texture2D(uAo,vUv).r,.85);vec4 b=texture2D(uB,vUv);if(b.a>1.){b*=.36;for(int i=0;i<4;i++){float a=float(i)*1.5708+.6;b+=texture2D(uB,vUv+vec2(cos(a),sin(a))*uPx*2.8)*.16;}}
      c=mix(c,b.rgb,smoothstep(1.2,4.,b.a));vec2 q=(vUv-.5)*vec2(.95,1.05);c*=1.-uVin*smoothstep(.30,.85,length(q));
      c=tom(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.12);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)/220.;gl_FragColor=vec4(c,1.);}`, { ...D, uC: { value: this.cena.texture }, uAo: { value: this.ao2.texture }, uB: { value: this.bor.texture }, uExp: { value: 1 }, uVin: { value: 0.3 } });
  }
  passa(r: THREE.WebGLRenderer, m: THREE.ShaderMaterial, alvo: THREE.WebGLRenderTarget | null) { this.quad.material = m; r.setRenderTarget(alvo); r.render(this.qs, this.qc); }
  desenha(r: THREE.WebGLRenderer, cena: THREE.Scene, cam: THREE.PerspectiveCamera, o: OpImagem) {
    r.autoClear = true; const L = this.luz, R = o.raio; L.left = -R; L.right = R; L.top = R; L.bottom = -R; L.near = 0.1; L.far = R * 5; L.position.copy(o.centro).addScaledVector(G.uKeyDir.value, R * 2.5); L.up.set(0, 1, 0); L.lookAt(o.centro); L.updateMatrixWorld(); L.updateProjectionMatrix(); G.uSombraMat.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); G.uSombraB.value = R * 0.004;
    const volta: [THREE.Mesh, THREE.Material | THREE.Material[], boolean][] = [];
    cena.traverseVisible((x) => { const m = x as THREE.Mesh; if (m.isMesh) volta.push([m, m.material, m.visible]); });
    for (const [m] of volta) { if (m.userData.prof) m.material = m.userData.prof; else m.visible = false; }
    G.uSombra.value = null; r.setClearColor(0x000000, 1); r.setRenderTarget(this.som); r.clear(); r.render(cena, L); for (const [m, a, v] of volta) { m.material = a; m.visible = v; }
    G.uSombra.value = this.som.depthTexture; r.setRenderTarget(this.cena); r.clear(); r.render(cena, cam); const ab = o.abre * (this.cena.height / 1920);
    for (const m of [this.mAo, this.mBl, this.mMeia, this.mDof, this.mFim]) { m.uniforms.uP.value.copy(cam.projectionMatrix); m.uniforms.uPI.value.copy(cam.projectionMatrixInverse); m.uniforms.uFoco.value = o.foco; m.uniforms.uAbre.value = ab; }
    this.mAo.uniforms.uR.value = o.ao; this.mFim.uniforms.uExp.value = o.expo; this.mFim.uniforms.uVin.value = o.vinh;
    this.passa(r, this.mAo, this.ao); this.passa(r, this.mBl, this.ao2); this.passa(r, this.mMeia, this.meia); this.passa(r, this.mDof, this.bor); this.passa(r, this.mFim, null);
  }
}
export { rng };
