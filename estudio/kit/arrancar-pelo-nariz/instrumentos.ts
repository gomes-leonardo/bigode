// Pinça metálica prateada, aparador arredondado seguro com detalhe azul-menta, X de "não", anel de tensão âmbar e escudo da raiz.
import * as THREE from "three";
import { Barra, COR, G, LUZ, PRE, RUIDO, T, cl, lin, mix, sm, solido, type P3 } from "./base";

/** pinça: a ponta que aperta fica na origem e o corpo segue para +x. ab = abertura (0 fechada) */
export const criaPinca = () => {
  const g = new THREE.Group(); const u = { uBrX: { value: -9 }, uBr: { value: 0 }, uLa: { value: 0 }, uLc: { value: lin(COR.laranja) } };
  const mat = () => solido({ cor: COR.prata, k: 1.02, metal: 0.55, rug: 0.22, esp: 1.0, unis: u, decl: "uniform float uBrX,uBr,uLa;uniform vec3 uLc;", extra: `float es=vn(vec3(vO.x*3.,vO.y*90.,vO.z*90.));rug=mix(rug,.34,es*.5);cor*=.94+.08*es;em+=uCor*vec3(1.,.97,.92)*(.10+.14*pow(max(dot(n,v),0.),2.));
/* serrilha de apoio dos dedos e ponta lixada */
float se=smoothstep(4.9,5.1,vO.x)*smoothstep(7.4,7.2,vO.x);float s1=.5+.5*sin(vO.x*24.);n=normalize(n+vec3(cos(vO.x*24.)*.45*se,0.,0.));cor*=1.-.22*se*(1.-s1);
float br=exp(-pow((vO.x-uBrX)/.75,2.))*uBr;em+=vec3(.92,.96,1.)*br*(.25+.55*pow(max(dot(n,v),0.),3.));em+=uLc*uLa*(.10+.75*pow(1.-max(dot(n,v),0.),2.2));` });
  const A = [1, -1].map((s) => { const b = new Barra(120, 32, mat()); g.add(b.M.m); return { s, b }; });
  const poe = (ab: number) => { for (const { s, b } of A) b.poe((t): P3 => { const x = 15 * t; const y = 0.075 + 0.02 + (0.62 + 0.55 * ab) * sm(0.35, 5.2, x) ** 1.1 * (1 - sm(6.5, 14.2, x)) + ab * 0.42 * (1 - x / 15) ** 2; const dob = -0.10 * (1 - sm(0, 0.9, x)); return [x, s * (y + dob * 0.2), 0]; }, (t) => { const x = 15 * t; const p = Math.sqrt(cl(x / 0.16 + 0.02)) * Math.sqrt(cl((15 - x) / 0.35 + 0.001)); return [(0.070 + 0.050 * sm(0.4, 3, x)) * (0.35 + 0.65 * p), (0.17 + 0.42 * sm(0.3, 5.5, x)) * p + 0.002]; }); };
  poe(0); const base = T(new THREE.SphereGeometry(1, 30, 20), mat()); base.scale.set(0.55, 0.24, 0.42); base.position.set(14.8, 0, 0); g.add(base);
  return { g, u, poe };
};

/** aparador: ponta arredondada na origem, corpo para -x */
export const criaAparador = () => {
  const g = new THREE.Group(), gira = new THREE.Group(), u = { uMn: { value: lin(COR.menta) }, uLig: { value: 0 }, uGi: { value: 0 } };
  const torno = (p: [number, number][], m: THREE.ShaderMaterial, sm_ = true) => { let pts = p.map(([x, r]) => new THREE.Vector2(Math.max(r, 1e-4), x)); if (sm_) pts = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q.x, q.y, 0)), false, "centripetal").getPoints(120).map((q) => new THREE.Vector2(Math.max(q.x, 1e-4), q.y)); const geo = new THREE.LatheGeometry(pts, 72).rotateZ(Math.PI / 2); return T(geo, m); };
  // eixo: após rotateZ(90°) o y do perfil vira -x
  const cab = torno([[0, 0.0001], [0.03, 0.17], [0.13, 0.31], [0.30, 0.385], [0.6, 0.40], [1.15, 0.40], [1.5, 0.41]], solido({ cor: COR.prata, k: 0.85, metal: 0.75, rug: 0.22, esp: 1, unis: u, decl: "uniform float uGi;uniform vec3 uMn;", extra: `float an=atan(vO.z,vO.y);float ra=abs(fract(an*14./6.2832)-.5);float fe=smoothstep(.20,.13,ra)*smoothstep(-.20,-.34,vO.x)*smoothstep(-1.08,-.95,vO.x);cor=mix(cor,vec3(.03,.05,.09),fe*.92);esp*=1.-.8*fe;float la=smoothstep(.3,.1,abs(fract(an*6./6.2832+uGi)-.5));em+=vec3(.7,.85,.95)*fe*la*.55;` })); gira.add(cab);
  const anel = torno([[1.48, 0.40], [1.5, 0.50], [1.60, 0.55], [1.78, 0.55], [1.88, 0.50], [1.90, 0.42]], solido({ cor: COR.menta, k: 0.95, rug: 0.25, esp: 0.9, emis: COR.menta, emisK: 0.35 }));
  const corpo = torno([[1.86, 0.44], [2.1, 0.60], [2.7, 0.78], [3.8, 0.90], [6.0, 0.93], [9.0, 0.88], [11.5, 0.80], [12.4, 0.6], [12.6, 0.0001]], solido({ cor: "#EAF1F8", k: 0.80, rug: 0.26, esp: 0.7, unis: u, decl: "uniform vec3 uMn;uniform float uLig;", extra: `float fa=smoothstep(.13,.10,abs(vO.y+.02))*step(0.,vO.z)*smoothstep(-3.0,-3.3,vO.x)*smoothstep(-8.4,-8.1,vO.x);cor=mix(cor,uMn*.9,fa);em+=uMn*fa*(.35+.5*uLig);float ju=exp(-pow((vO.x+9.2)/.05,2.));cor*=1.-.5*ju;` }));
  const bot = T(new THREE.CapsuleGeometry(0.17, 0.55, 10, 30).rotateZ(Math.PI / 2), solido({ cor: COR.menta, k: 0.95, rug: 0.25, esp: 0.9, emis: COR.menta, emisK: 0.30 })); bot.position.set(-4.7, 0.52, 0.72); bot.scale.set(1, 1, 0.5); bot.rotation.x = -0.6;
  g.add(gira, anel, corpo, bot); return { g, u };
};

/** X de "não faça": duas hastes laranja com brilho próprio */
export const criaX = () => { const g = new THREE.Group(); const m = solido({ cor: COR.laranja, k: 0.95, rug: 0.25, esp: 0.8, emis: COR.laranja, emisK: 0.55 }); for (const s of [1, -1]) { const b = T(new THREE.CapsuleGeometry(0.17, 1.75, 14, 30), m); b.rotation.z = (s * Math.PI) / 4; b.position.z = s * 0.03; g.add(b); } return g; };

/** anel de tensão: toro âmbar luminoso com pulso (uK) */
export const criaAnel = (cor = COR.ambar, fino = 0.085) => { const u = { uK: { value: 1 } }; const m = T(new THREE.TorusGeometry(1, fino, 22, 96), solido({ cor, k: 0.95, rug: 0.22, esp: 0.8, unis: u, decl: "uniform float uK;", extra: "em+=uCor*vec3(1.05,.95,.8)*uK*(.55+.5*pow(1.-max(dot(n,v),0.),1.6));" }), false); return { m, u }; };

/** escudo: casca translúcida azul-menta com favos finos e borda clara */
export const criaEscudo = () => { const u = { uCor: { value: lin(COR.menta) }, uA: { value: 0 }, uOn: { value: 0 } }; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), new THREE.ShaderMaterial({ ...PRE, depthWrite: false, uniforms: { ...G, ...u }, vertexShader: "varying vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*(normal/vec3(dot(modelMatrix[0].xyz,modelMatrix[0].xyz),dot(modelMatrix[1].xyz,modelMatrix[1].xyz),dot(modelMatrix[2].xyz,modelMatrix[2].xyz))));gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor;uniform float uA,uOn;${RUIDO}${LUZ}
float hexa(vec2 p){p*=vec2(1.,1.1547);vec2 a=vec2(p.x+.5*p.y*.0,p.y);vec2 s=vec2(1.,1.732);vec2 h1=mod(p,s)-s*.5,h2=mod(p-s*.5,s)-s*.5;vec2 q=dot(h1,h1)<dot(h2,h2)?h1:h2;q=abs(q);return .5-max(dot(q,normalize(s)),q.x);}
void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=abs(dot(n,v));float f=pow(1.-nv,2.);vec2 p=vec2(atan(vO.x,vO.z)*2.2,vO.y*2.6)*1.9;float hx=smoothstep(.07,.015,hexa(p));float on=exp(-pow((vO.y-uOn)/.22,2.));float s=smoothstep(.93,.98,dot(reflect(-v,n),normalize(vec3(-.45,.6,.65))));
float a=(.05+.80*f+.22*hx*(.4+.6*nv)+.45*on*(.35+.65*hx)+.35*s)*uA;gl_FragColor=vec4((uCor*(.72+.7*f+.6*on)+vec3(1.)*s*.6)*a,min(a*.72,.95));}` })); m.frustumCulled = false; m.renderOrder = 34; return { m, u }; };
void mix;
