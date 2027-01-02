// Cabelo longo fio a fio com risca no meio (3060 fios da raiz à ponta). Os dois estados (raiz leve e raiz pesada) ficam em texturas e a
// mistura acontece no vértice; volume, balanço, ressecamento das pontas, óleo na raiz e creme por faixa são uniforms do quadro.
import * as THREE from "three";
import { COR, C_CAB, G, LUZ, type Pacote, RUIDO, T, comSombra, geoDe, lin, solido } from "./base";

const LAD = 6;
const VERT = /* glsl */ `precision highp sampler2D;
attribute vec4 aD;uniform sampler2D uL,uPe;uniform float uCz,uM,uEsp,uVol,uSeco,uFas,uRaizC,uOl;uniform vec2 uBal;uniform vec4 uCre;varying vec3 vP,vN,vT,vO;varying vec4 vD;varying float vS,vK,vOl,vW;
${RUIDO}
float mk(){return smoothstep(0.,1.,clamp(uM*1.6-aD.y*.6,0.,1.));}
vec3 pt(int i,int j,float k){i=clamp(i,0,NP-1);vec3 p=mix(texelFetch(uL,ivec2(i,j),0).xyz,texelFetch(uPe,ivec2(i,j),0).xyz,k);float s=float(i)/float(NP-1);
vec3 q=p-vec3(0.,.1,0.);p+=normalize(q*vec3(1.,1.1,1.))*smoothstep(.0,.10,s)*uVol*(.55+.6*aD.z)*smoothstep(-1.5,.55,q.y);
float h=max(0.,(s-.16)/.84),h2=h*h;float w=sin(uFas+s*3.2+aD.w*2.4);p.x+=uBal.x*h2*(.8+.4*aD.w)+.018*h*w;p.z+=uBal.y*h2;
float t=smoothstep(.62,1.,s)*uSeco;if(t>0.){float a=aD.y*61.;p+=t*vec3(sin(a)+.55*sin(s*38.+a),.35*sin(s*31.+a*1.7),cos(a)*.7+.5*cos(s*35.+a*.7))*(.035+.085*fract(aD.y*17.3));}return p;}
void main(){int i=int(position.x+.5),j=int(position.z+.5);float k=mk();vec3 c=pt(i,j,k),d=normalize(pt(i+1,j,k)-pt(i-1,j,k)+vec3(1e-5));vec3 r=abs(d.y)<.96?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 a=normalize(cross(d,r)),b=cross(d,a);
float s=position.x/float(NP-1);float nz=vn(c*3.1)*.7+aD.y*.3;
float cr=smoothstep(uCre.x+.10,uCre.x-.10,c.y+(nz-.5)*.30)*smoothstep(uCre.y-.10,uCre.y+.10,c.y+(nz-.5)*.30)*uCre.z;
float rz=uRaizC*smoothstep(uCre.w+.09,uCre.w-.09,aD.x*.45+s*1.7+(nz-.5)*.18);rz*=smoothstep(uCz+.14,uCz-.14,c.z+(nz-.5)*.3);vK=clamp(max(cr,rz),0.,1.);vOl=uOl*smoothstep(.34,.10,s+(nz-.5)*.20);
float R=uEsp*(.78+.44*fract(aD.y*7.31))*(1.-.60*smoothstep(.80,1.,s)*(1.-.5*uSeco))*(.35+.65*smoothstep(0.,.04,s));R*=1.+vK*(.95+.55*sin(s*46.+aD.y*40.)*sin(s*17.+aD.w*9.))+.22*vOl;
float w=position.y;vec3 n=a*cos(w)+b*sin(w);vO=c;vS=s;vW=w;vD=aD;vec4 q=modelMatrix*vec4(c+n*R,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;vT=mat3(modelMatrix)*d;gl_Position=projectionMatrix*viewMatrix*q;}`;
const FRAG = /* glsl */ `precision highp float;varying vec3 vP,vN,vT,vO;varying vec4 vD;varying float vS,vK,vOl,vW;uniform vec3 uCor,uCrC,uOlC,uSeC;uniform float uBri,uSeco,uBrP,uBrC;
${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN),t=normalize(vT),v=normalize(uCam-vP);float sec=uSeco*smoothstep(.50,.92,vS);float tom=.70+.62*fract(vD.y*13.7);vec3 cor=uCor*tom*mix(vec3(1.),vec3(1.22,1.02,.86),fract(vD.y*5.1));cor=mix(cor,uSeC*(.75+.5*fract(vD.y*3.3)),sec*.62);float fi=.5+.5*sin(vW*3.+vD.y*40.+2.5*vn(vec3(vW*.6,vS*2.,vD.y*50.)));cor*=mix(.72,1.22,fi*fi);n=normalize(n+.20*cos(vW*3.+vD.y*40.)*normalize(cross(t,n)));cor=mix(cor,cor*vec3(.92,.80,.55)+uOlC*.045,vOl*.8);
float nl=dot(n,uKeyDir);float s=nl>-.4?sombra(vP,n):0.;float enr=.35;float df=clamp((nl+enr)/(1.+enr),0.,1.);float ff=clamp((dot(n,uFrenteDir)+.5)/1.5,0.,1.);vec3 amb=mix(uChao,uCeu,n.y*.5+.5);float fx=faixaFx(vP);
float raiz=mix(.50,1.,smoothstep(0.,.10,vS));
vec3 c=cor*(uKeyCor*df*mix(.25,1.,s)*1.30+amb*1.15+uFrente*ff*1.15+loc(vP,n,.5))*raiz;
float j=(fract(vD.y*9.7)-.5)*.16;vec3 t1=normalize(t+n*(j-.06)),t2=normalize(t+n*(j+.12));
vec3 h=normalize(uKeyDir+v),hf=normalize(uFrenteDir+v),hr=normalize(uRimDir+v);float a1=dot(t1,h),a2=dot(t2,h),a3=dot(t1,hf),a4=dot(t1,hr);
float e1=pow(max(1.-a1*a1,0.),80.),e2=pow(max(1.-a2*a2,0.),20.),e3=pow(max(1.-a3*a3,0.),46.),e4=pow(max(1.-a4*a4,0.),26.);
float vis=smoothstep(-.25,.45,nl)*mix(.12,1.,s);float lus=(1.-.88*sec)*(1.+uBri+uBrP*smoothstep(.45,.9,vS))*(1.+.55*vOl);vec3 ce=mix(vec3(1.,.88,.78),vec3(1.,.70,.30),vOl);
c+=uKeyCor*(e1*ce*.17+e2*cor*1.9)*vis*lus*raiz;c+=uFrente*e3*ce*.30*raiz*lus;
float nv=max(dot(n,v),0.);c+=uRim*(e4*.22*(1.-.7*sec)+pow(1.-nv,3.)*.16)*clamp(dot(n,uRimDir)*.7+.4,0.,1.)*raiz;
c+=uFxCor*fx*(cor*1.6+vec3(.20,.17,.15)*(.3+e3)*(1.-.8*sec))*raiz;
if(vK>.003){vec3 nc=normalize(n+.55*(vec3(vn(vO*9.),vn(vO*9.+4.),vn(vO*9.+8.))-.5));float nlc=dot(nc,uKeyDir);vec3 w=uCrC*(uKeyCor*clamp((nlc+.45)/1.45,0.,1.)*mix(.40,1.,s)*.80+amb*1.0+uFrente*clamp((dot(nc,uFrenteDir)+.5)/1.5,0.,1.)*.95+loc(vP,nc,.5));w+=uKeyCor*pow(max(dot(nc,h),0.),60.)*.55*s*(1.+uBrC);w+=uFrente*pow(max(dot(nc,hf),0.),40.)*.6*(1.+uBrC);w+=uFxCor*fx*.22;c=mix(c,w,smoothstep(.10,.55,vK)*.96);}
gl_FragColor=vec4(c,1.);}`;

export class Cabelo {
  m: THREE.Mesh; n: number; np: number; L: Int16Array; F: Float32Array;
  /** uM 0 leve..1 pesada; uVol volume extra; uCre = (topo, base, força, alcance do creme na raiz); uRaizC creme na raiz; uOl óleo na raiz; uSeco pontas secas */
  u = { uL: { value: null as THREE.Texture | null }, uPe: { value: null as THREE.Texture | null }, uM: { value: 0 }, uEsp: { value: 0.0185 }, uVol: { value: 0 }, uSeco: { value: 0 }, uFas: { value: 0 }, uBal: { value: new THREE.Vector2() }, uCre: { value: new THREE.Vector4(9, 9, 0, 0) }, uRaizC: { value: 0 }, uCz: { value: 99 }, uOl: { value: 0 }, uCor: { value: lin("#654A3B", 0.74) }, uCrC: { value: lin(COR.creme, 0.84) }, uOlC: { value: lin(COR.oleo) }, uSeC: { value: lin(COR.seco, 0.85) }, uBri: { value: 0 }, uBrP: { value: 0 }, uBrC: { value: 0 } };
  constructor(pk: Pacote) {
    const s = pk.fL_p.s; this.n = s[0]; this.np = s[1]; this.L = pk.fL_p.a as Int16Array; this.F = pk.fio_d.a as Float32Array; const { n, np } = this;
    const tex = (a: Int16Array) => { const d = new Float32Array(n * np * 4); for (let i = 0, k = 0; i < n * np; i++) { d[i * 4] = (a[k++] * 4) / 32767; d[i * 4 + 1] = (a[k++] * 4) / 32767; d[i * 4 + 2] = (a[k++] * 4) / 32767; } const t = new THREE.DataTexture(d, np, n, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
    this.u.uL.value = tex(this.L); this.u.uPe.value = tex(pk.fP_p.a as Int16Array);
    const pos = new Float32Array(n * np * LAD * 3), aD = new Float32Array(n * np * LAD * 4), id = new Uint32Array(n * (np - 1) * LAD * 6); let k = 0, q = 0;
    for (let f = 0; f < n; f++) for (let i = 0; i < np; i++) for (let j = 0; j < LAD; j++, k++) { pos[k * 3] = i; pos[k * 3 + 1] = (j / LAD) * 6.2831853; pos[k * 3 + 2] = f; for (let c = 0; c < 4; c++) aD[k * 4 + c] = this.F[f * 4 + c]; if (i < np - 1) { const a = k, b = f * np * LAD + i * LAD + ((j + 1) % LAD); id[q++] = a; id[q++] = a + LAD; id[q++] = b; id[q++] = b; id[q++] = a + LAD; id[q++] = b + LAD; } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aD", new THREE.BufferAttribute(aD, 4)); g.setIndex(new THREE.BufferAttribute(id, 1));
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...this.u }, defines: { NP: np }, side: THREE.DoubleSide }); this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; comSombra(this.m, VERT, mat.uniforms, mat.defines);
  }
  limpa() { const u = this.u; u.uM.value = u.uVol.value = u.uSeco.value = u.uRaizC.value = u.uOl.value = u.uBri.value = u.uBrP.value = u.uBrC.value = 0; u.uBal.value.set(0, 0); u.uCre.value.set(9, 9, 0, 0); u.uCz.value = 99; }
  /** ponto s (0..1) do fio f no estado leve */
  le(f: number, s: number, o: THREE.Vector3) { const q = Math.min(0.9999, Math.max(0, s)) * (this.np - 1), i = Math.floor(q), t = q - i, a = (f * this.np + i) * 3, L = this.L, k = 4 / 32767; return o.set((L[a] * (1 - t) + L[a + 3] * t) * k, (L[a + 1] * (1 - t) + L[a + 4] * t) * k, (L[a + 2] * (1 - t) + L[a + 5] * t) * k); }
}
/** raio do crânio na direção unitária (x, y, z) a partir de C_CAB */
export const raioCranio = (pk: Pacote) => { const t = pk.raio_t.a as Float32Array, [NE, NA] = pk.raio_t.s; return (x: number, y: number, z: number) => { const a = ((Math.atan2(x, z) * 57.29578 + 180) / 360) * (NA - 1), b = ((Math.asin(Math.max(-1, Math.min(1, y))) * 57.29578 + 90) / 180) * (NE - 1); const i = Math.min(NA - 2, a | 0), j = Math.min(NE - 2, b | 0), u = a - i, v = b - j; return (t[j * NA + i] * (1 - u) + t[j * NA + i + 1] * u) * (1 - v) + (t[(j + 1) * NA + i] * (1 - u) + t[(j + 1) * NA + i + 1] * u) * v; }; };
const geoMan = (pk: Pacote) => { const g = geoDe(pk, "bus"); g.setAttribute("position", new THREE.BufferAttribute(pk.man_p.a, 3)); g.computeVertexNormals(); return g; };
/** busto sem rosto: couro liso em cima e, do pescoço para baixo, manequim fosco no tom do fundo; uCorta esconde os ombros na vista de cima */
export const criaBusto = (pk: Pacote) => {
  const u = { uCorta: { value: -99 }, uBase: { value: lin("#1F4358", 0.7) }, uSob: { value: lin(COR.cabelo, 0.75) }, uOlB: { value: 0 }, uOlC: { value: lin(COR.oleo) } };
  const mat = solido({ cor: COR.couro, k: 0.92, rug: 0.5, esp: 0.30, sss: 0.45, unis: u, decl: "varying vec3 vC;uniform float uCorta,uOlB;uniform vec3 uBase,uSob,uOlC;", extra: "if(vO.y<uCorta)discard;float ri=smoothstep(.16,.06,abs(vO.x))*smoothstep(.2,.5,vO.y);float mk=vC.r*(1.-ri);cor=mix(cor,uSob,clamp(mk,0.,1.)*.92);cor*=1.+.06*(vn(vO*26.)-.5);esp*=1.-.6*mk;float og=uOlB*ri;cor=mix(cor,cor*.6+uOlC*.35,og);rug=mix(rug,.14,og);esp=mix(esp,.9,og);float pe=smoothstep(-.62,-.78,vO.y);cor=mix(cor,uBase,pe);rug=mix(rug,.85,pe);esp*=1.-.75*pe;cor*=mix(1.,.25,smoothstep(-2.0,-3.6,vO.y));" });
  mat.defines = { VCOR: 1 }; return { m: T(geoMan(pk), mat), u };
};
void C_CAB;
