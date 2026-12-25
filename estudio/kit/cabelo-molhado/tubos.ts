// Kit "cabelo-molhado": sistema de tubos. A linha central de cada tubo (xyz + raio) é calculada na CPU a cada quadro e vai para
// uma textura; o vértice só expande a seção. Serve para fios de cabelo, cutícula em macro, fibras de queratina e fios do tecido.
import * as THREE from "three";
import { G, LUZ, RUIDO, comSombra } from "../braço/luz";

export const COR = { cabelo: "#3B2A22", agua: "#9FD8F0", creme: "#F1EAE0", mancha: "#8FA9BC", noite: "#141C33", caramelo: "#B07A4E", pele: "#E8C4A8", coral: "#E07A5F", lilas: "#B9A6DC", micro: "#ADA3C4", escama: "#F4F1EC", manteiga: "#FFD45C" };

/** escamas da cutícula: serra ao longo do fio com borda irregular; x = altura 0..1, y = fase dentro da escama, z = número da escama */
export const GLSL_ESCAMA = /* glsl */ `
vec3 escama(float a,float s,float fr){vec2 d=vec2(cos(a),sin(a));float r=s*fr+1.5*(vn(vec3(d*1.5+7.,s*fr*.22))-.5)+.62*(vn(vec3(d*4.6+3.,s*fr*.55))-.5)+.20*(vn(vec3(d*13.,s*fr*.9))-.5);
float f=fract(r);float h=smoothstep(0.,.88,f)*(.35+.65*f)*(1.-smoothstep(.93,1.,f));return vec3(h,f,floor(r));}`;

const VS = (desloca: string) => /* glsl */ `
precision highp sampler2D;
attribute vec3 aT;uniform sampler2D uPos;uniform float uSeg,uComp;uniform vec3 uRef;varying vec3 vP,vN,vT,vB;varying vec3 vQv;varying float vR;
${RUIDO}${GLSL_ESCAMA}
uniform float uF,uLev;
void main(){int i=int(aT.x+.5),s=int(aT.y+.5),S=int(uSeg+.5);vec4 c=texelFetch(uPos,ivec2(s,i),0);vec3 p=texelFetch(uPos,ivec2(max(s-1,0),i),0).xyz,q=texelFetch(uPos,ivec2(min(s+1,S),i),0).xyz;
vec3 T=q-p;float l=length(T);T=l>1e-7?T/l:vec3(1.,0.,0.);vec3 B=cross(T,uRef);float bl=length(B);B=bl>1e-3?B/bl:normalize(cross(T,vec3(.31,.2,.93)));vec3 N=cross(B,T);float a=aT.z;
vec3 d=cos(a)*N+sin(a)*B;float R=c.w;float sl=(aT.y/uSeg-.5)*uComp;
${desloca}
vec3 w=(modelMatrix*vec4(c.xyz+d*R,1.)).xyz;vP=w;vN=mat3(modelMatrix)*d;vT=mat3(modelMatrix)*T;vB=mat3(modelMatrix)*(-sin(a)*N+cos(a)*B);vQv=vec3(aT.x,sl,a);vR=c.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;

export class Tubos {
  m: THREE.Mesh; dado: Float32Array; tex: THREE.DataTexture; mat: THREE.ShaderMaterial; u: Record<string, THREE.IUniform>;
  constructor(public n: number, public seg: number, lados: number, o: { frag: string; decl?: string; desloca?: string; unis?: Record<string, THREE.IUniform>; comp?: number; ref?: THREE.Vector3; transp?: boolean; sombra?: boolean }) {
    const L = seg + 1, V = lados + 1; const at = new Float32Array(n * L * V * 3); const id = new Uint32Array(n * seg * lados * 6); let k = 0, j = 0;
    for (let i = 0; i < n; i++) for (let s = 0; s < L; s++) for (let a = 0; a < V; a++) { at[k++] = i; at[k++] = s; at[k++] = (a / lados) * Math.PI * 2; }
    for (let i = 0; i < n; i++) for (let s = 0; s < seg; s++) for (let a = 0; a < lados; a++) { const o0 = (i * L + s) * V + a, o1 = o0 + V; id[j++] = o0; id[j++] = o0 + 1; id[j++] = o1; id[j++] = o0 + 1; id[j++] = o1 + 1; id[j++] = o1; }
    const g = new THREE.BufferGeometry(); g.setAttribute("aT", new THREE.BufferAttribute(at, 3)); g.setAttribute("position", g.attributes.aT); g.setIndex(new THREE.BufferAttribute(id, 1));
    this.dado = new Float32Array(L * n * 4); this.tex = new THREE.DataTexture(this.dado, L, n, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    this.u = { ...G, uPos: { value: this.tex }, uSeg: { value: seg }, uComp: { value: o.comp ?? 1 }, uRef: { value: o.ref ?? new THREE.Vector3(0, 1, 0) }, uF: { value: 1 }, uLev: { value: 0 }, ...(o.unis ?? {}) };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VS(o.desloca ?? ""), side: THREE.DoubleSide, transparent: !!o.transp,
      fragmentShader: `precision highp float;varying vec3 vP,vN,vT,vB,vQv;varying float vR;vec3 vQ;uniform float uF,uLev;${RUIDO}${LUZ}${GLSL_ESCAMA}${o.decl ?? ""}\nvoid main(){vQ=vec3(floor(vQv.x+.5),vQv.yz);vec3 n=normalize(vN),v=normalize(uCam-vP),T=normalize(vT);${o.frag}}` });
    this.m = new THREE.Mesh(g, this.mat); this.m.frustumCulled = false; if (o.sombra !== false) comSombra(this.m);
  }
  /** grava o ponto s do tubo i */
  p(i: number, s: number, x: number, y: number, z: number, r: number) { const o = (i * (this.seg + 1) + s) * 4; this.dado[o] = x; this.dado[o + 1] = y; this.dado[o + 2] = z; this.dado[o + 3] = r; }
  /** lê o ponto na fração t (0..1) do tubo i */
  le(i: number, t: number, v: THREE.Vector3) { const q = Math.min(0.99999, Math.max(0, t)) * this.seg, s = Math.floor(q), f = q - s, o = (i * (this.seg + 1) + s) * 4, D = this.dado; return v.set(D[o] + (D[o + 4] - D[o]) * f, D[o + 1] + (D[o + 5] - D[o + 1]) * f, D[o + 2] + (D[o + 6] - D[o + 2]) * f); }
  raio(i: number, t: number) { return this.dado[(i * (this.seg + 1) + Math.round(Math.min(1, Math.max(0, t)) * this.seg)) * 4 + 3]; }
  sobe() { this.tex.needsUpdate = true; }
}

/** brilho anisotrópico em faixa: uMol 1 = molhado (faixa estreita e forte), 0 = seco (faixa larga e sedosa) */
export const GLSL_PELO = /* glsl */ `
uniform vec3 uCorP;uniform float uMol,uLus;
/* sombra dentro da mecha: atenua pela espessura (sem o ruído por pixel da sombra dura, que cintila em fio fino) */
float sombraPelo(vec3 p,vec3 n){vec4 q=uSombraMat*vec4(p+n*uSombraB*.5,1.);vec3 s=q.xyz*.5+.5;if(s.x<.001||s.x>.999||s.y<.001||s.y>.999||s.z>1.)return 1.;float v=0.;for(int i=0;i<12;i++){float t=float(i)*2.39996;vec2 o=vec2(cos(t),sin(t))*sqrt((float(i)+.5)/12.)*.0036;v+=exp(-clamp((s.z-.0010-texture2D(uSombra,s.xy+o).r)*130.,0.,6.));}return v/12.;}
float kk(vec3 T,vec3 H,float e){float d=dot(T,H);return pow(max(1.-d*d,0.),e*.5)*smoothstep(-1.,0.,d);}
vec3 pelo(vec3 p,vec3 n,vec3 v,vec3 T,vec3 cor,float id,float sl,float ang,float ao){
  float r1=h12(vec2(id,3.)),r2=h12(vec2(id,7.));float af=smoothstep(.014,.034,vR);float st=vn(vec3(cos(ang)*4.*af+id,sin(ang)*4.*af,sl*.9+r1*9.)),st2=vn(vec3(cos(ang)*9.*af+id*3.,sin(ang)*9.*af,sl*1.4));
  vec3 nn=normalize(n+cross(T,n)*((st-.5)*1.1+(st2-.5)*.8)*af);
  float sh=(r1-.5)*.30+(st-.5)*.20+.05*sin(sl*1.3+id*1.7);float fio=mix(.25,1.5,smoothstep(.35,.9,st2)*(.4+.6*r2)+.15*st);float s=sombraPelo(p,n);
  vec3 c=cor*(.70+.6*r2)*(.72+.55*st2);float nl=dot(nn,uKeyDir);float tl=dot(T,uKeyDir);float dif=sqrt(max(1.-tl*tl,0.))*clamp(nl*.6+.5,0.,1.);
  float fx=faixaFx(p);vec3 L=uKeyCor*(1.+fx*.8);vec3 amb=mix(uChao,uCeu,nn.y*.5+.5);
  vec3 o=c*(L*dif*mix(.12,1.,s)+amb*1.1*ao+uFrente*1.2*ao+loc(p,nn,.5));
  vec3 H=normalize(uKeyDir+v);float e1=mix(46.,190.,uMol),e2=mix(12.,30.,uMol);
  float a1=kk(normalize(T+nn*(sh-.06)),H,e1),a2=kk(normalize(T+nn*(sh+.12)),H,e2);float fc=smoothstep(-.25,.55,nl);
  o+=L*s*fc*(a1*mix(.24,.62,uMol)*fio*vec3(1.,.95,.89)+a2*.32*cor*7.)*uLus;
  vec3 H2=normalize(uRimDir+v);float b1=kk(normalize(T+nn*(sh-.02)),H2,e1*.7);o+=mix(uRim,vec3(.66,.56,.50),.72)*b1*.40*fio*clamp(dot(nn,uRimDir)+.6,0.,1.)*uLus*ao;
  vec3 H3=normalize(uFrenteDir+v);o+=uFrente*1.5*kk(normalize(T+nn*sh),H3,e1*.5)*fio*.6*uLus*ao;
  float nv=max(dot(nn,v),0.);vec3 r=reflect(-v,nn);o+=mix(uChao,uCeu*2.2+uFrente,smoothstep(-.1,.9,r.y))*(.02+.24*pow(1.-nv,4.))*mix(.35,1.1,uMol)*ao;
  o+=uFxCor*fx*(cor*1.4+.06*(a1+a2+.4));return o;}`;
export const unisPelo = () => ({ uCorP: { value: new THREE.Color(COR.cabelo).multiplyScalar(1.25) }, uMol: { value: 1 }, uLus: { value: 1 } });
/** fio em macro com cutícula (S02, S03, S05) */
export const DESLOCA_ESCAMA = "float hh=escama(a,sl,uF).x;R*=1.+uLev*.16*hh;";
export const FRAG_CUTICULA = (fim: string) => /* glsl */ `
  float a=vQ.z,s=vQ.y;vec3 e=escama(a,s,uF);float ea=escama(a+.02,s,uF).x,es=escama(a,s+.012,uF).x;float am=vR*(.035+.16*uLev);
  float da=(ea-e.x)/.02*am/vR,ds=(es-e.x)/.012*am;da=clamp(da,-1.6,1.6);ds=clamp(ds,-1.5,1.1);vec3 B=normalize(vB);vec3 nn=normalize(n-B*da*.8-T*ds*.8);
  float g1=vn(vec3(cos(a)*7.,sin(a)*7.,s*1.6)),g2=vn(vec3(cos(a)*26.,sin(a)*26.,s*2.4));nn=normalize(nn+B*(g2-.5)*.16);
  float ao=mix(.42,1.,smoothstep(0.,.30,e.y))*mix(1.,.86,uLev);float bd=smoothstep(.70,.90,e.y)*(1.-smoothstep(.95,1.,e.y));
  vec3 cor=uCorP*(.80+.55*h12(vec2(e.z,floor(a*1.2))))*(.75+.5*g1);cor=mix(cor,cor*1.7+vec3(.05,.024,.010),bd*(.35+.65*uLev));
  float sm=sombra(vP,n);float nl=dot(nn,uKeyDir);float nv=max(dot(nn,v),0.);vec3 amb=mix(uChao,uCeu,nn.y*.5+.5);float fx=faixaFx(vP);vec3 L=uKeyCor*(1.+fx*.7);
  vec3 c=cor*(L*clamp((nl+.25)/1.25,0.,1.)*mix(.18,1.,sm)*1.5+(amb+uFrente*clamp(dot(nn,uFrenteDir)*.6+.4,0.,1.))*ao*1.7+loc(vP,nn,.4));
  vec3 H=normalize(uKeyDir+v),H2=normalize(uFrenteDir+v),H3=normalize(uRimDir+v);float ks=mix(.8,1.35,uMol);
  c+=L*sm*pow(max(dot(nn,H),0.),mix(26.,70.,uMol))*.75*ks*ao*(.55+.7*g2)*smoothstep(-.05,.2,nl);c+=uFrente*2.4*pow(max(dot(nn,H2),0.),40.)*.7*ao*ks;c+=uRim*(pow(1.-max(dot(n,v),0.),2.6)*clamp(dot(nn,uRimDir)*.7+.5,0.,1.)*.95+pow(max(dot(nn,H3),0.),30.)*.4)*ao;
  vec3 r=reflect(-v,nn);c+=mix(uChao,uCeu*2.+uFrente,smoothstep(-.2,.8,r.y))*(.04+.55*pow(1.-nv,4.))*ks*ao;c+=vec3(.95,.55,.28)*bd*uLev*uBorda*(.25+.75*g1);c+=uFxCor*fx*(cor*1.3+.10*pow(nv,2.))*ao;${fim}`;
export const criaCuticula = (n: number, seg: number, lados: number, comp: number, o: { fim?: string; decl?: string; unis?: Record<string, THREE.IUniform>; transp?: boolean; ref?: THREE.Vector3 } = {}) =>
  new Tubos(n, seg, lados, { comp, desloca: DESLOCA_ESCAMA, decl: "uniform vec3 uCorP;uniform float uMol,uLus,uBorda;" + (o.decl ?? ""), frag: FRAG_CUTICULA(o.fim ?? "gl_FragColor=vec4(c,1.);"), unis: { ...unisPelo(), uBorda: { value: 0.12 }, ...(o.unis ?? {}) }, transp: o.transp, ref: o.ref });
