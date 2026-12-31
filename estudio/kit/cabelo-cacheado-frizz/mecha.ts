// Mecha de cabelo cacheado (kit "cabelo-cacheado-frizz"): cachos em espiral montados fio a fio no vertex shader, a capinha translúcida da
// gelatina em volta de cada cacho, gotinhas de água, fios arrepiados e as micropartículas da capinha quebrada. As cinco malhas usam a
// mesma função de curva P(), então amassar, balançar ou soltar os fios move tudo junto. Nada guarda estado: só uniforms do quadro.
// Medidas em cm; o alto da mecha fica em y = topo e as pontas descem.
import * as THREE from "three";
import { rng } from "../oleo/base";
import { COR, G, LUZ, PRE, RUIDO, comSombra, lin } from "./base";

export type OpMecha = { cachos: { x: number; z: number; fase: number; comp: number; raio: number; voltas: number; mao: number; sem: number }[]; fios: number; seg: number; lad: number; esp: number; larg: number; fundo: number; topo: number; gotas: number; pos: number; soltos: number; reta?: boolean };

const CURVA = /* glsl */ `
attribute vec4 aA,aB;uniform vec4 uDim;uniform vec2 uSw;uniform float uAm,uAp,uFas,uViv,uFrz,uMole,uAbre,uReta;uniform vec2 uFre;
/* t: raiz 0 .. ponta 1; o = deslocamento (ao longo do eixo, para fora); q = sementes do fio (0 = capinha) */
float solta(float s,float t){return smoothstep(s*.72,s*.72+.28,uFrz)*mix(1.,smoothstep(uFre.x-.06,uFre.x+.10,t),uFre.y);}
vec3 P(float t,vec2 o,vec3 q,float f0){
  /* poucos fios fogem de vez; a maioria só perde a fase, e o cacho continua legível dentro do halo */
  float f=f0*(.10+.90*pow(q.x,8.));
  float am=uAm*t*t*(1.6-.6*t);float y=uDim.x-aA.w*(t-.34*am);
  float ab=mix(mix(.16,1.,smoothstep(0.,.30,t)),1.,uReta);
  vec2 c=aA.xy*ab*(1.+.26*uAm*smoothstep(.25,.7,t)-uAp*.34*smoothstep(.45,.95,t));
  float tt=t*t;c+=uSw*tt*(.8+.4*aB.w)+uViv*tt*.42*vec2(sin(uFas+aB.w*6.2832),cos(uFas+aB.w*9.));
  float an=aB.z*(6.2832*aB.y*t)+aA.z+.10*uViv*sin(uFas+t*5.+aB.w*6.2832);
  float R=aB.x*mix(smoothstep(-.02,.20,t),1.,uReta)*mix(1.,.70,smoothstep(.72,1.,t)*(1.-uReta))*(1.+.30*uAm*t);
  float tw=t*5.+aB.w*6.;float k=mix(mix(.50,1.,smoothstep(0.,.16,t))*(1.-.70*smoothstep(.84,1.,t)),1.,uReta);
  float ct=cos(tw*.35),st=sin(tw*.35);vec2 oo=vec2(o.x*ct-o.y*st*1.6,o.x*st*.45+o.y*ct)*k;
  /* capinha mole: a película escorre e ondula */
  R+=uMole*.16*sin(t*31.+aB.w*20.)*(1.-f);oo.x+=uMole*.20*sin(t*19.+aA.z)*(1.-f);
  /* fio solto: perde a fase da espiral, abre o raio e ondula por conta própria */
  an+=f*(q.x-.5)*1.5*smoothstep(0.,.5,t);R*=1.+f*(q.y-.35)*.75;oo*=1.+f*.9;
  vec2 e=vec2(cos(an),sin(an));vec3 p=vec3(c.x,y,c.y)+vec3(e.x,0.,e.y)*(R+oo.y);p.y+=oo.x;
  if(f>.001){float a=q.z*6.2832;vec2 d=normalize(c+vec2(cos(a),sin(a))*1.6+1e-4);float ar=f*smoothstep(.06,.75,t);p.xz+=d*ar*(.5+1.7*q.x)*uAbre;p.y+=ar*(q.y-.35)*1.1*uAbre;p+=ar*.15*(.6+.4*uAbre)*vec3(sin(t*37.+q.x*40.),cos(t*29.+q.y*40.)*.7,sin(t*33.+q.z*40.));}
  return p;}`;
const FIO = /* glsl */ `${CURVA}
attribute vec4 aO;attribute vec2 aE;uniform float uEsp,uArr;varying vec3 vP,vN,vT;varying vec4 vD;varying vec2 vS;
#ifdef SOLTO
vec3 C(float s){float t=aO.x;float e=aO.w*uArr*(1.+.6*uFrz);vec2 o=vec2(aO.y-.5,.9)*uDim.yz;vec3 a=P(t+.012*s,o,vec3(aO.yzx),0.);vec3 b=P(t,vec2(o.x,o.y+.6),vec3(aO.yzx),0.);vec3 c0=P(t,o,vec3(aO.yzx),0.);vec3 d=normalize(b-c0+vec3(0.,.55*(aO.z-.25),0.));vec3 l=normalize(cross(d,vec3(.2,1.,.1)));float w=s*(3.+3.*aO.y)+uFas+aO.z*20.;return a+d*e*s*1.0+l*e*.17*sin(w)*s+vec3(0.,1.,0.)*e*(.22*s*s*(aO.z-.3)+.10*cos(w)*s);}
#else
vec3 C(float s){return P(s,aO.xy,vec3(fract(aO.z*7.13),fract(aO.z*13.7),aO.w),solta(aO.z,s));}
#endif
void main(){float s=position.x;float h=1./float(SEG);vec3 c=C(s),d=normalize(C(min(s+h,1.))-C(max(s-h,0.))+1e-6);
  vec3 r=abs(d.y)<.94?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 a=normalize(cross(d,r)),b=cross(d,a);vec3 n=a*cos(position.y)+b*sin(position.y);
#ifdef SOLTO
  float f=1.,R=uEsp*.85*(1.-.75*s)*smoothstep(.02,.20,uArr*aO.w);vS=vec2(aO.x,s);
#else
  float f=solta(aO.z,s)*(.08+.92*pow(fract(aO.z*7.13),8.)),R=uEsp*(.72+.5*fract(aO.z*5.3))*(1.-.6*smoothstep(.90,1.,s))*mix(1.,.62,f);vS=vec2(s,0.);
#endif
  vec4 w=modelMatrix*vec4(c+n*R,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;vT=mat3(modelMatrix)*d;
  vec2 ei=aA.xy*mix(smoothstep(0.,.30,s),1.,uReta);vD=vec4(aO.z,clamp(length(c.xz)/uDim.w,0.,1.),f,aO.y/uDim.z);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FIO_F = /* glsl */ `precision highp float;varying vec3 vP,vN,vT;varying vec4 vD;varying vec2 vS;uniform vec3 uCor,uLar,uCapa;uniform float uBri,uUmi,uLarK,uOl;
${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN),t=normalize(vT),v=normalize(uCam-vP);float r1=fract(vD.x*13.7),r2=fract(vD.x*5.1);
  vec3 cor=uCor*(.66+.66*r1)*mix(vec3(1.),vec3(1.20,.98,.80),r2)*mix(1.,.72,uUmi);
#ifdef SOLTO
  float la=uLarK*smoothstep(.05,.7,vS.y);
#else
  float la=uLarK*smoothstep(.14,.6,vD.z)*(.30+.70*smoothstep(.35,.9,vD.y));
#endif
  cor=mix(cor,uLar,la*.72);
  float den=mix(.34,1.,smoothstep(.15,.85,vD.y))*mix(mix(.62,1.,smoothstep(-1.,.6,vD.w)),1.,vD.z);
  float nl=dot(n,uKeyDir);float s=nl>-.4?sombra(vP,n):0.;float df=clamp((nl+.35)/1.35,0.,1.);float ff=clamp((dot(n,uFrenteDir)+.5)/1.5,0.,1.);
  vec3 amb=mix(uChao,uCeu,n.y*.5+.5);float fx=faixaFx(vP);
  vec3 c=cor*(uKeyCor*df*mix(.22,1.,s)*1.35+amb*1.15+uFrente*ff*1.15+loc(vP,n,.5))*den;
  float j=(r1-.5)*.18;vec3 t1=normalize(t+n*(j-.06)),t2=normalize(t+n*(j+.13));vec3 h=normalize(uKeyDir+v),hf=normalize(uFrenteDir+v),hr=normalize(uRimDir+v);
  float a1=dot(t1,h),a2=dot(t2,h),a3=dot(t1,hf),a4=dot(t1,hr);
  float e1=pow(max(1.-a1*a1,0.),90.),e2=pow(max(1.-a2*a2,0.),20.),e3=pow(max(1.-a3*a3,0.),48.),e4=pow(max(1.-a4*a4,0.),26.);
  float vis=smoothstep(-.25,.45,nl)*mix(.10,1.,s);float bk=(1.+uBri+.8*uUmi);
  c+=uKeyCor*(e1*vec3(1.,.80,.60)*.26+e2*cor*1.35)*vis*bk*den;c+=uFrente*e3*vec3(1.,.80,.62)*.42*den*bk;
  float nv=max(dot(n,v),0.);c+=uRim*(e4*.30+pow(1.-nv,3.)*.18)*clamp(dot(n,uRimDir)*.7+.4,0.,1.)*den;
  c+=uFxCor*fx*(cor*1.7+vec3(.24,.17,.10)*(.3+e3))*den;c+=uLar*la*.16;c+=uCapa*uOl*(e3*.35+e2*.20)*den;
  gl_FragColor=vec4(c,1.);}`;
const CAPA_V = /* glsl */ `${CURVA}
uniform float uFol;varying vec3 vP,vN;varying vec2 vUv;varying float vSe,vDe;
vec3 S(float t,float w){return P(t,vec2(cos(w)*(uDim.y+uFol),sin(w)*(uDim.z+uFol*.9)),vec3(.5,.3,.5),0.);}
void main(){float t=position.x,w=position.y;vec3 c=S(t,w);vec3 a=S(min(t+.004,1.),w)-S(max(t-.004,0.),w),b=S(t,w+.12)-S(t,w-.12);vec3 n=normalize(cross(b,a))*aB.z;vec3 fo=c-P(t,vec2(0.),vec3(.5,.3,.5),0.);if(dot(n,fo)<0.)n=-n;
  vec4 q=modelMatrix*vec4(c,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;vUv=vec2(t,w/6.2832);vSe=aB.w;vDe=clamp(length(c.xz)/uDim.w,0.,1.);gl_Position=projectionMatrix*viewMatrix*q;}`;
const CAPA_F = /* glsl */ `precision highp float;varying vec3 vP,vN;varying vec2 vUv;varying float vSe,vDe;uniform vec3 uCapa;uniform float uVeu,uCb,uCa,uQb,uCx,uLt,uUmiC,uTam;
${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);if(vUv.x>uCx||dot(n,v)<-.12)discard;
  vec3 g=vec3(vUv.x*uTam,cos(vUv.y*6.2832)*1.3,sin(vUv.y*6.2832)*1.3)+vSe*37.;float ra=vn(g*1.5)*.60+vn(g*3.7)*.40;
  float lm=mix(-.05,1.02,uQb);if(uQb>.001&&ra<lm)discard;float bo=uQb>.001?smoothstep(lm+.07,lm,ra):0.;
  float rach=(1.-smoothstep(.0,.035,abs(vn(g*2.3)-.5)))*smoothstep(0.,.25,uQb);
  n=normalize(n+(vn(g*2.2)-.5)*.16+uUmiC*.22*vec3(sin(vUv.x*70.+vSe*9.),cos(vUv.x*47.),0.)*.5);
  float nv=max(dot(n,v),0.),f=pow(1.-nv,2.1);float s=sombra(vP,n);vec3 h=normalize(uKeyDir+v),h2=normalize(uFrenteDir+v),h3=normalize(uRimDir+v);
  float e=pow(max(dot(n,h),0.),120.)*1.6+pow(max(dot(n,h),0.),26.)*.17,e2=pow(max(dot(n,h2),0.),90.)*1.6,e3=pow(max(dot(n,h3),0.),40.);
  float fx=faixaFx(vP);float co=exp(-pow((vUv.x-uLt)/.055,2.));float fre=smoothstep(uCx-.05,uCx,vUv.x)*step(uCx,.999);
  float den=mix(.45,1.,smoothstep(.2,.8,vDe));vec3 lz=uKeyCor*mix(.35,1.,s)+uCeu+uFrente;vec3 c=uCapa*lz*(.20+.42*f)*(1.+uCb*.7);
  float a=clamp(uVeu+.36*f*f+.25*e+.045*uCb+fx*.08+co*.10+fre*.16+bo*.5+rach*.35,0.,1.)*uCa*den;
  c=c*a+(uKeyCor*e*mix(.3,1.,s)+uFrente*e2*1.2+uRim*e3*.5)*(1.+uCb*.8)*uCa*den+uCapa*(co*.20+fre*.30+bo*.8+rach*.35+fx*.13+.045*uCb)*uCa*den;
  float bd=uQb>.001?smoothstep(lm,lm+.035,ra):1.;bd*=uCx<.999?1.-smoothstep(uCx-.03,uCx,vUv.x):1.;gl_FragColor=vec4(c,a)*bd;}`;
const GOTA_V = /* glsl */ `${CURVA}
attribute vec4 aG;uniform float uGo,uDes;uniform float uFol;varying vec3 vP,vN,vO;
void main(){float t=clamp(aG.x+uDes*(.25+.75*aG.w)*.10,0.,.985),w=aG.y;vec2 o=vec2(cos(w)*(uDim.y+uFol),sin(w)*(uDim.z+uFol));vec3 c=P(t,o,vec3(.5,.3,.5),0.);vec3 ce=P(t,vec2(0.),vec3(.5,.3,.5),0.);vec3 n=normalize(c-ce);
  float k=aG.z*smoothstep(aG.w*.7,aG.w*.7+.3,uGo);vec3 u=normalize(vec3(0.,1.,0.)-n*n.y+1e-4),l=cross(u,n);vec3 e=position*vec3(1.,1.+.35*uDes*aG.w,.72);vec3 p=c+(l*e.x+u*e.y+n*(e.z+.62))*k;
  vO=position;vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*normalize(l*normal.x+u*normal.y+n*normal.z);gl_Position=k<.002?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*q;}`;
const GOTA_F = /* glsl */ `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uAg;uniform float uBr;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.),fr=pow(1.-nv,2.4);
  float ca=pow(clamp(dot(n,-normalize(uKeyDir-v*dot(uKeyDir,v)))*.5+.5,0.,1.),3.)*smoothstep(.02,.5,nv);vec3 h=normalize(uKeyDir+v),h2=normalize(uFrenteDir+v);vec3 lz=vec3(.95,.98,1.)*(.9+.3*uBr);
  vec3 c=uAg*lz*(.10+1.05*ca+.42*fr);float a=clamp(.42+.5*fr+.4*ca,0.,1.);c*=a;c+=vec3(1.)*(smoothstep(.955,.98,dot(n,h))*1.6+pow(max(dot(n,h),0.),40.)*.25)*(1.+uBr)+uFrente*2.*smoothstep(.985,.995,dot(n,h2))+uAg*uBr*(.2+.6*fr);gl_FragColor=vec4(c,a);}`;
const PO_V = /* glsl */ `${CURVA}
attribute vec4 aG;uniform vec3 uPo;uniform float uFol;varying vec3 vN,vP;varying float vA;
void main(){float t=aG.x,w=aG.y;float q=clamp((uPo.x-aG.w*uPo.y)/uPo.z,0.,1.);vec2 o=vec2(cos(w)*(uDim.y+uFol),sin(w)*(uDim.z+uFol));vec3 c=P(t,o,vec3(.5,.3,.5),0.);vec3 ce=P(t,vec2(0.),vec3(.5,.3,.5),0.);
  float a=aG.w*47.;vec3 d=normalize(normalize(c-ce)*.6+vec3(c.x,0.,c.z)/uDim.w*1.2+.5*vec3(sin(a),cos(a*1.7),sin(a*2.3)));float e=1.-pow(1.-q,2.2);vec3 p=c+d*e*(2.2+4.2*fract(aG.w*17.))+vec3(0.,-2.6*q*q+.8*q,0.);
  float k=aG.z*smoothstep(0.,.10,q)*(1.-smoothstep(.55,1.,q));float r=q*7.+a;mat3 R=mat3(cos(r),sin(r),0.,-sin(r),cos(r),0.,0.,0.,1.)*mat3(1.,0.,0.,0.,cos(r*1.3),sin(r*1.3),0.,-sin(r*1.3),cos(r*1.3));vec3 g=R*(position*vec3(1.,.8,.30))*k;
  vN=mat3(modelMatrix)*(R*normal);vec4 m=modelMatrix*vec4(p+g,1.);vP=m.xyz;vA=q;gl_Position=k<.001?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*m;}`;
const PO_F = /* glsl */ `precision highp float;varying vec3 vN,vP;varying float vA;uniform vec3 uCapa;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);if(!gl_FrontFacing)n=-n;float s=pow(max(dot(n,normalize(uKeyDir+v)),0.),30.);float l=.55+.6*max(dot(n,uKeyDir),0.)+.4*pow(1.-max(dot(n,v),0.),2.);gl_FragColor=vec4(uCapa*l*1.15+uKeyCor*s*1.1,1.);}`;

export const uniMecha = (o: OpMecha) => { const R = Math.max(...o.cachos.map((c) => Math.hypot(c.x, c.z) + c.raio)); return {
  uDim: { value: new THREE.Vector4(o.topo, o.larg, o.fundo, R) }, uReta: { value: o.reta ? 1 : 0 }, uSw: { value: new THREE.Vector2() }, uAm: { value: 0 }, uAp: { value: 0 }, uFas: { value: 0 }, uViv: { value: 1 }, uFrz: { value: 0 }, uFre: { value: new THREE.Vector2(0, 0) }, uMole: { value: 0 }, uAbre: { value: 1 },
  uEsp: { value: o.esp }, uArr: { value: 0 }, uCor: { value: lin(COR.cabelo, 0.86).multiply(new THREE.Color(0.92, 1.0, 1.12)) }, uLar: { value: lin(COR.laranja) }, uCapa: { value: lin(COR.capa) }, uBri: { value: 0 }, uUmi: { value: 0 }, uLarK: { value: 0 }, uOl: { value: 0 },
  uFol: { value: 0.07 }, uVeu: { value: 0.07 }, uCb: { value: 0 }, uCa: { value: 1 }, uQb: { value: 0 }, uCx: { value: 1.1 }, uLt: { value: -9 }, uUmiC: { value: 0 }, uTam: { value: o.cachos[0].comp * 1.4 },
  uAg: { value: lin(COR.agua) }, uBr: { value: 0 }, uGo: { value: 0 }, uDes: { value: 0 }, uPo: { value: new THREE.Vector3(-1, 20, 50) },
}; };
const geoTubo = (n: number, seg: number, lad: number, at: Record<string, [number, (k: number) => number[]]>) => {
  const g = new THREE.BufferGeometry(), nv = n * (seg + 1) * lad, pos = new Float32Array(nv * 3), id = new Uint32Array(n * seg * lad * 6); const A = Object.entries(at).map(([k, [s, f]]) => ({ k, s, f, a: new Float32Array(nv * s) })); let q = 0, k = 0;
  for (let f = 0; f < n; f++) { const d = A.map((x) => x.f(f)); for (let i = 0; i <= seg; i++) for (let j = 0; j < lad; j++, k++) { pos[k * 3] = i / seg; pos[k * 3 + 1] = (j / lad) * 6.2831853; A.forEach((x, m) => { for (let c = 0; c < x.s; c++) x.a[k * x.s + c] = d[m][c]; }); if (i < seg) { const b = f * (seg + 1) * lad + i * lad + ((j + 1) % lad); id[q++] = k; id[q++] = b; id[q++] = k + lad; id[q++] = b; id[q++] = b + lad; id[q++] = k + lad; } } }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); for (const x of A) g.setAttribute(x.k, new THREE.BufferAttribute(x.a, x.s)); g.setIndex(new THREE.BufferAttribute(id, 1)); return g; };
export const geosMecha = (o: OpMecha) => {
  const S = rng(77), C = o.cachos, n = C.length; const aA = (c: number) => [C[c].x, C[c].z, C[c].fase, C[c].comp], aB = (c: number) => [C[c].raio, C[c].voltas, C[c].mao, C[c].sem]; const nf = n * o.fios;
  // seção elíptica do cacho, com mais fios perto da borda para o contorno ficar cheio
  const D = Array.from({ length: nf }, (_, k) => { const i = k % o.fios, a = i * 2.39996, r = Math.sqrt((i + 0.5) / o.fios) ** 0.8; return [Math.cos(a) * r * o.larg, Math.sin(a) * r * o.fundo, S(), S()]; });
  const fio = geoTubo(nf, o.seg, o.lad, { aA: [4, (k) => aA((k / o.fios) | 0)], aB: [4, (k) => aB((k / o.fios) | 0)], aO: [4, (k) => D[k]] });
  const E = Array.from({ length: o.soltos }, (_, k) => ({ c: k % n, d: [0.22 + 0.74 * S(), S(), S(), 1.1 + 2.3 * S() ** 1.5] })); const solto = geoTubo(o.soltos, 26, 5, { aA: [4, (k) => aA(E[k].c)], aB: [4, (k) => aB(E[k].c)], aO: [4, (k) => E[k].d] });
  const capa = geoTubo(n, o.seg, 18, { aA: [4, aA], aB: [4, aB] });
  const inst = (g0: THREE.BufferGeometry, m: number, f: () => number[]) => { const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; g.setAttribute("position", g0.attributes.position); g.setAttribute("normal", g0.attributes.normal); const a = new Float32Array(m * 4), b = new Float32Array(m * 4), c = new Float32Array(m * 4); for (let i = 0; i < m; i++) { const q = (S() * n) | 0; a.set(aA(q), i * 4); b.set(aB(q), i * 4); c.set(f(), i * 4); } g.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute("aB", new THREE.InstancedBufferAttribute(b, 4)); g.setAttribute("aG", new THREE.InstancedBufferAttribute(c, 4)); g.instanceCount = m; return g; };
  const e = Math.max(o.larg, 0.3); return { fio, solto, capa, gota: inst(new THREE.SphereGeometry(1, 20, 14), o.gotas, () => [0.12 + 0.82 * S(), 0.35 + 2.4 * S(), (0.16 + 0.20 * S() ** 2) * 1.05, S()]), po: inst(new THREE.IcosahedronGeometry(1, 0), o.pos, () => [0.2 + 0.78 * S(), S() * 6.28, (0.07 + 0.15 * S() ** 2) * e * 1.25, S()]) };
};
export class Mecha {
  g = new THREE.Group(); u; fio: THREE.Mesh; solto: THREE.Mesh; capa: THREE.Mesh; gota: THREE.Mesh; po: THREE.Mesh;
  constructor(public o: OpMecha, geo: ReturnType<typeof geosMecha>) {
    this.u = uniMecha(o); const un = { ...G, ...this.u }; const M = (v: string, f: string, d: Record<string, unknown>, extra = {}) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: un, defines: d as any, side: THREE.DoubleSide, ...extra });
    this.fio = new THREE.Mesh(geo.fio, M(FIO, FIO_F, { SEG: o.seg })); this.solto = new THREE.Mesh(geo.solto, M(FIO, FIO_F, { SEG: 26, SOLTO: 1 })); comSombra(this.fio); comSombra(this.solto);
    this.capa = new THREE.Mesh(geo.capa, M(CAPA_V, CAPA_F, {}, { ...PRE, depthWrite: true })); this.capa.renderOrder = 8; this.gota = new THREE.Mesh(geo.gota, M(GOTA_V, GOTA_F, {}, { ...PRE, side: THREE.FrontSide })); this.gota.renderOrder = 10; this.po = new THREE.Mesh(geo.po, M(PO_V, PO_F, {})); this.po.renderOrder = 9;
    for (const m of [this.fio, this.solto, this.capa, this.gota, this.po]) { m.frustumCulled = false; this.g.add(m); }
  }
  /** estado neutro: mecha definida, sem capinha, seca */
  limpa() { const u = this.u; for (const k of ["uAm", "uAp", "uFrz", "uMole", "uArr", "uBri", "uUmi", "uLarK", "uOl", "uCb", "uQb", "uUmiC", "uBr", "uGo", "uDes"] as const) u[k].value = 0; u.uSw.value.set(0, 0); u.uViv.value = 1; u.uAbre.value = 1; u.uCa.value = 1; u.uCx.value = 1.1; u.uLt.value = -9; u.uFre.value.set(0, 0); u.uPo.value.set(-1, 20, 50); }
  pronta() { const u = this.u; this.capa.visible = u.uCa.value > 0.004 && u.uQb.value < 0.995 && u.uCx.value > 0; this.gota.visible = u.uGo.value > 0.002; this.solto.visible = u.uArr.value > 0.01; this.po.visible = u.uPo.value.x > 0 && u.uPo.value.x < u.uPo.value.y + u.uPo.value.z; }
}
/** cachos espalhados num disco, os de fora um pouco mais curtos */
export const cachosDisco = (n: number, R: number, comp: number, raio: number, voltas: number, sem = 3) => { const S = rng(sem); return Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + 0.6, r = R * Math.sqrt((i + 0.35) / n); return { x: Math.cos(a) * r * 1.12, z: Math.sin(a) * r * 0.86, fase: S() * 6.28, comp: comp * (1 - 0.13 * (r / R) - 0.10 * S()), raio: raio * (0.86 + 0.3 * S()), voltas: voltas * (0.92 + 0.18 * S()), mao: i % 3 === 1 ? -1 : 1, sem: S() }; }); };
