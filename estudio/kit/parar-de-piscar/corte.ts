// Corte lateral do globo (plano x = uCorte): tecido desenhado como função sólida (córnea, esclera, íris, cristalino), interior
// real atrás (íris e cristalino em 3D) e raios de luz que atravessam a córnea e convergem no fundo do olho.
import * as THREE from "three";
import { G, LUZ, RUIDO, VERT, lin } from "../braço/luz";
import { COR, GLSL_IRIS } from "./globo";
import { RC, ZC } from "./forma";
export const PRE = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
const LENTE = { z: 0.585, r: 0.40, a: 0.135, p: 0.20 };
const curvaR = (z: number, y: number) => { const d = Math.hypot(z, y); return d; };
export type Raio = [number, number][];
/** raios paralelos: ar, córnea, cristalino, fundo do olho (z, y) */
export const RAIOS: Raio[] = [-0.26, -0.13, 0, 0.13, 0.26].map((h) => { const zc = ZC + Math.sqrt(RC * RC - h * h); const h2 = h * 0.80, zl = LENTE.z + LENTE.a * 0.6; const h3 = h * 0.70, zs = LENTE.z - LENTE.p * 0.6; return [[2.5, h], [zc, h], [zl, h2], [zs, h3], [-0.925, 0]]; });
void curvaR;
export const criaCorte = () => {
  const g = new THREE.Group(); const u = { ...G, uCorte: { value: 0 }, uPup: { value: 0.17 }, uCorF: { value: lin(COR.film) }, uCorE: { value: lin(COR.esclera) }, uFil: { value: 1 }, uFoco: { value: 0 }, uOx: { value: 0 } };
  // interior: íris (disco levemente cônico) e cristalino
  const pi: [number, number][] = [[0.17, 0.835], [0.185, 0.850], [0.24, 0.846], [0.34, 0.825], [0.45, 0.80], [0.49, 0.79]], pt: [number, number][] = [[0.49, 0.765], [0.34, 0.78], [0.2, 0.80], [0.17, 0.815], [0.166, 0.825], [0.17, 0.835]];
  const torno = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([r, z]) => new THREE.Vector2(r, z)), 120).rotateX(Math.PI / 2).scale(1, 1, 1);
  const vira = (ge: THREE.BufferGeometry) => { const p = ge.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) p.setZ(i, -p.getZ(i)); ge.computeVertexNormals(); return ge; };
  const mi = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform float uCorte,uPup;${RUIDO}${LUZ}${GLSL_IRIS}void main(){if(vP.x>uCorte)discard;vec3 v=normalize(uCam-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;float pup;vec3 c=iris(vO.xy,uPup,pup);c*=(.75+.6*max(dot(n,uKeyDir),0.)+.35*n.z)*1.5;c+=vec3(.05,.12,.15)*pow(1.-max(dot(n,v),0.),3.);gl_FragColor=vec4(c,1.);}` });
  g.add(new THREE.Mesh(vira(torno([...pi])), mi), new THREE.Mesh(vira(torno(pt)), new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uCorte;${RUIDO}${LUZ}void main(){if(vP.x>uCorte)discard;vec3 n=normalize(vN);gl_FragColor=vec4(vec3(.045,.075,.10)*(.7+.5*abs(n.x)),1.);}` })));
  const lg = new THREE.SphereGeometry(1, 72, 48); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * LENTE.r, y * LENTE.r, LENTE.z + z * (z > 0 ? LENTE.a : LENTE.p)); } lg.computeVertexNormals(); }
  const lente = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: u, ...PRE, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uCorte;${RUIDO}${LUZ}void main(){if(vP.x>uCorte)discard;vec3 v=normalize(uCam-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;float f=pow(1.-max(dot(n,v),0.),1.8);float a=.34+.6*f;vec3 c=vec3(.50,.66,.74)*(.35+.9*f)+vec3(.9)*smoothstep(.95,.98,dot(reflect(-v,n),normalize(vec3(.7,.6,.35))));gl_FragColor=vec4(c*a,a);}` })); lente.renderOrder = 3; g.add(lente);
  // tampa do corte
  const tampa = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4, 1, 1).rotateY(Math.PI / 2).translate(0, 0, 0.1), new THREE.ShaderMaterial({ uniforms: u, ...PRE, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uCorte,uFil,uFoco,uOx;uniform vec3 uCorF,uCorE;${RUIDO}${LUZ}
float dome(float r,float R){return ${ZC}+sqrt(max(0.,R*R-r*r));}
/* contorno externo e interno: distância aproximada, positiva dentro */
float fora(vec3 p,float o){float r=length(p.xy);float e=1.+o-length(p);float c=${RC}+o-length(vec3(p.xy,p.z-${ZC}));float k=smoothstep(.57,.45,r)*step(.48,p.z);return mix(e,c,k);}
float lente(vec3 p){float z=p.z-${LENTE.z};float a=z>0.?${LENTE.a.toFixed(3)}:${LENTE.p.toFixed(3)};vec3 q=vec3(p.xy/${LENTE.r.toFixed(3)},z/a);float l=length(q);return (1.-l)*.13;}
/* 1 película 2 córnea 3 esclera 4 coroide/retina 5 íris/corpo ciliar 6 cristalino 7 cavidade da frente 8 cavidade do fundo */
vec2 tecido(vec3 p){float r=length(p.xy);float f=fora(p,.050*uFil);float s=fora(p,0.);if(f<0.)return vec2(0.);float fr=smoothstep(.62,.50,r)*step(.48,p.z);
  if(s<0.)return fr>.05?vec2(1.,min(f,-s)):vec2(0.);float esp=mix(.075,.070,fr);if(s<esp){float d=min(s,esp-s);return vec2(fr>.5?2.:3.,d);}
  if(p.z<.44&&s<esp+.032)return vec2(4.,min(s-esp,esp+.032-s));float l=lente(p);if(l>0.)return vec2(6.,l);
  float zi=.808-.085*(r-.17)/.32;float hi=.021+.052*smoothstep(.42,.60,r);float zi2=zi-.06*smoothstep(.42,.60,r);float di=min(hi-abs(p.z-zi2),r-.166);if(di>0.)return vec2(5.,di);
  return vec2(p.z>zi?7.:8.,.05);}
void main(){vec3 p=vec3(uCorte,vP.y,vP.z);vec2 t=tecido(p);if(t.x<.5)discard;float e=.006;
  float dy=tecido(p+vec3(0.,e,0.)).y-tecido(p-vec3(0.,e,0.)).y,dz=tecido(p+vec3(0.,0.,e)).y-tecido(p-vec3(0.,0.,e)).y;float bis=t.x>6.5?0.:smoothstep(.020,.0,t.y);
  vec3 n=normalize(vec3(1.,-clamp(dy/e*.5,-1.,1.)*bis*.9,-clamp(dz/e*.5,-1.,1.)*bis*.9));vec3 v=normalize(uCam-vP);vec3 c;float a=1.;float r=length(p.xy);
  if(t.x<1.5){float pul=.85+.25*sin(p.y*16.-uT*3.);c=uCorF*(1.0+.35*uOx)*pul;a=.92;}
  else if(t.x<2.5){float fib=.88+.20*vn(vec3(p.y*4.,fora(p,0.)*150.,1.));c=mix(vec3(.36,.60,.72),vec3(.62,.84,.92),fib-.3)*(1.+.55*uOx);a=.94;}
  else if(t.x<3.5){c=uCorE*(.80+.16*vn(vec3(p.yz*26.,2.)));}
  else if(t.x<4.5){c=vec3(.66,.27,.20)*(.9+.2*vn(vec3(p.yz*14.,4.)));c+=vec3(1.2,1.1,.9)*uFoco*exp(-dot(p-vec3(0.,0.,-.91),p-vec3(0.,0.,-.91))/.012);}
  else if(t.x<5.5){c=vec3(.040,.21,.30)*(.8+.8*vn(vec3(p.yz*30.,6.)));}
  else if(t.x<6.5){float l=t.y;c=mix(vec3(.52,.68,.75),vec3(.86,.93,.95),smoothstep(0.,.11,l))*(.93+.07*sin(l*230.));a=.90;}
  else{vec3 ag=t.x<7.5?vec3(.30,.62,.78):vec3(.42,.52,.60);c=ag*.55;a=t.x<7.5?.16:.10;c+=vec3(1.,.95,.8)*uFoco*.5*exp(-pow(length(p.yz-vec2(0.,-.9))/.16,2.));}
  if(t.x<6.5){float d=clamp(dot(n,uKeyDir)*.5+.62,0.,1.3);c*=(uKeyCor*d*.72+uCeu*.5+uFrente*.6);vec3 h=normalize(uKeyDir+v);c+=vec3(.5)*pow(max(dot(n,h),0.),50.)*.5*bis;c*=1.-.28*smoothstep(.006,.0,t.y);}
  gl_FragColor=vec4(c*a,a);}` })); tampa.renderOrder = 6; g.add(tampa);
  // raios: plano aditivo com distância às polilinhas; uAte = quanto da luz já avançou (0..1)
  const seg: THREE.Vector4[] = [], ac: THREE.Vector2[] = []; for (const r of RAIOS) { const L = r.slice(1).map((p, i) => Math.hypot(p[0] - r[i][0], p[1] - r[i][1])); const tot = L.reduce((a, b) => a + b, 0); let s = 0; r.slice(1).forEach((p, i) => { seg.push(new THREE.Vector4(r[i][0], r[i][1], p[0], p[1])); ac.push(new THREE.Vector2(s / tot, (s + L[i]) / tot)); s += L[i]; }); }
  const ur = { uT: G.uT, uAte: { value: 0 }, uK: { value: 1 }, uSeg: { value: seg }, uAc: { value: ac } };
  const raios = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2).rotateY(Math.PI / 2).translate(0.012, 0, 0.75), new THREE.ShaderMaterial({ uniforms: ur, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: "varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec3 vP;uniform vec4 uSeg[${seg.length}];uniform vec2 uAc[${seg.length}];uniform float uAte,uK,uT;void main(){vec2 p=vP.zy;vec3 c=vec3(0.);for(int i=0;i<${seg.length};i++){vec2 a=uSeg[i].xy,b=uSeg[i].zw-a;float h=clamp(dot(p-a,b)/dot(b,b),0.,1.);float d=length(p-a-b*h);float s=mix(uAc[i].x,uAc[i].y,h);float on=smoothstep(uAte,uAte-.05,s);float pul=.90+.28*pow(.5+.5*sin(s*34.-uT*9.),6.);float w=.0085;c+=vec3(1.,1.02,1.04)*on*pul*(smoothstep(w,w*.35,d)*1.15+exp(-d*d/.0011)*.26)*step(.0001,h+.00001);}c=min(c,vec3(1.7));c*=smoothstep(2.5,1.9,vP.z);gl_FragColor=vec4(c*uK,1.);}` })); raios.renderOrder = 22; raios.frustumCulled = false;
  return { g, u, raios, ur, poe: (x: number) => { u.uCorte.value = x; tampa.position.x = x; raios.position.x = x; tampa.visible = x < 1.02; } };
};
