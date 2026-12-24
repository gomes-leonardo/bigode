// Kit "soluco": copo de vidro com refração (lê a cena desenhada sem o vidro), água cortada pelo plano do nível (a superfície
// fica na horizontal quando o copo inclina), borda oposta com contorno menta, fio d'água com gotas e mesa clara fosca.
import * as THREE from "three";
import { G, LUZ, RUIDO, comSombra, lin, solido } from "../braço/luz";
import { Tubo } from "../braço/corte";
import { torno } from "../coberta/malhas";
import { COR, PRE } from "./torso";

export const uAtras = { value: null as THREE.Texture | null };
export const uTela = { value: new THREE.Vector2(1080, 1920) };
export const H = 1.9, R0 = 0.60, R1 = 0.80; // altura, raio de fora embaixo e em cima
const rf = (h: number) => R0 + (R1 - R0) * (h / H) ** 0.9;
const VS = "varying vec3 vP,vN,vO;void main(){vO=position;vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}";

export const criaCopo = () => {
  const g = new THREE.Group(); const e = 0.062, fundo = 0.17; const pf: [number, number][] = [];
  pf.push([0, 0.03], [R0 * 0.75, 0.03], [R0 * 0.86, 0]); for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); pf.push([R0 - 0.07 + 0.07 * Math.sin(a), 0.07 - 0.07 * Math.cos(a)]); }
  for (let i = 1; i <= 24; i++) pf.push([rf((i / 24) * (H - 0.04) + 0.0) , 0.07 + (i / 24) * (H - 0.10)]);
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; pf.push([rf(H) - e / 2 + (e / 2) * Math.cos(a), H - 0.03 + 0.036 * Math.sin(a)]); }
  for (let i = 24; i >= 0; i--) pf.push([rf((i / 24) * H) - e, fundo + (i / 24) * (H - fundo - 0.03)]); pf.push([R0 * 0.6, fundo - 0.02], [0, fundo - 0.03]);
  const geo = torno(pf, 96);
  const uV = { ...G, uAtras, uTela, uA: { value: 1 } };
  const vidro = (frente: boolean) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uV, ...PRE, depthWrite: false, side: frente ? THREE.FrontSide : THREE.BackSide, vertexShader: VS, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform sampler2D uAtras;uniform vec2 uTela;uniform float uA;${RUIDO}${LUZ}
    float cx(vec3 r,vec3 d,float a,float b){return smoothstep(a,b,dot(r,normalize(d)));}
    void main(){vec3 n=normalize(vN)${frente ? "" : "*-1."},v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float f=.05+.95*pow(1.-nv,4.);vec3 r=reflect(-v,n);
    float s=cx(r,vec3(-.75,.30,.55),.90,.965)+.7*cx(r,vec3(.85,.15,.45),.955,.985)+.8*cx(r,vec3(-.1,.95,.3),.93,.975);float fino=pow(1.-nv,2.);
    vec3 am=mix(uChao,uCeu*2.4,smoothstep(-.4,.8,r.y));vec3 br=vec3(.85,.95,1.12);
    ${frente ? `vec3 vn_=normalize((viewMatrix*vec4(n,0.)).xyz);vec2 uv=gl_FragCoord.xy/uTela;vec2 o=-vn_.xy*(.018+.060*fino);vec3 b=texture2D(uAtras,clamp(uv+o*vec2(1.,.5625),.001,.999)).rgb;b*=mix(vec3(.985,1.,1.01),vec3(.52,.66,.76),fino);float bs=smoothstep(.26,.0,vO.y);b=mix(b,b*vec3(.72,.84,.92)+vec3(.05,.08,.11),bs*.7);
    vec3 c=mix(b,am,f*.55)+br*s*.85+br*pow(fino,3.)*.40;gl_FragColor=vec4(c*uA,uA);` : `float a=(.10*fino+.35*s*.6)*uA;gl_FragColor=vec4(br*a,a*.4);`}}` })); m.renderOrder = frente ? 26 : 20; m.userData.vidro = true; m.frustumCulled = false; g.add(m); return m; };
  vidro(false); vidro(true);
  // água: volume de dentro cortado pelo plano do nível (normal, constante) no mundo
  const pa: [number, number][] = [[0, fundo + 0.012], [R0 - e - 0.06, fundo + 0.014]]; for (let i = 1; i <= 30; i++) pa.push([rf((i / 30) * H) - e - 0.008, fundo + 0.02 + (i / 30) * (H - fundo - 0.04)]); pa.push([0, H - 0.02]);
  const uW = { ...G, uPl: { value: new THREE.Vector4(0, 1, 0, 0) }, uCor: { value: lin(COR.agua) }, uOnda: { value: 0.03 }, uFas: { value: 0 }, uA: { value: 1 } };
  const agua = new THREE.Mesh(torno(pa, 96), new THREE.ShaderMaterial({ uniforms: uW, ...PRE, side: THREE.DoubleSide, vertexShader: VS, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec4 uPl;uniform vec3 uCor;uniform float uOnda,uFas,uA;${RUIDO}${LUZ}
    float on(vec2 q){return uOnda*(sin(q.x*7.+uFas*3.)*.5+sin(q.y*9.-uFas*2.3+q.x*3.)*.35+(vn(vec3(q*4.5,uFas*.9))-.5)*1.2);}
    void main(){vec3 v=normalize(uCam-vP);float d=dot(vP,uPl.xyz)-uPl.w-on(vP.xz)*.6;if(d>0.)discard;vec3 n=normalize(vN);bool topo=dot(n,v)<0.;vec3 c;float a;
    if(topo){vec3 rd=-v;float t=(uPl.w-dot(uCam,uPl.xyz))/dot(rd,uPl.xyz);vec3 q=uCam+rd*t;float h=.03;vec3 nn=normalize(vec3(on(q.xz)-on(q.xz+vec2(h,0.)),h*.8,on(q.xz)-on(q.xz+vec2(0.,h))));float nv=max(dot(nn,v),0.);vec3 r=reflect(-v,nn);float s=smoothstep(.86,.97,dot(r,normalize(vec3(-.4,.75,-.4))));c=uCor*(.70+.35*nn.x+.3*nn.z)+uCeu*1.2*pow(1.-nv,3.)+vec3(.85,.95,1.05)*s*.75;a=.90;}
    else{float nv=max(dot(n,v),0.);float ca=smoothstep(.45,.75,vn(vec3(vP.xy*3.+uFas*.4,uFas*.6)));c=uCor*(.42+.40*nv+.16*ca)+uCor*loc(vP,n,.8)*.5;c+=uCor*smoothstep(-.09,0.,d)*.55;a=mix(.86,.62,nv);}gl_FragColor=vec4(c*a*uA,a*uA);}` })); agua.renderOrder = 14; agua.frustumCulled = false; g.add(agua);
  // borda oposta (+x) em menta: cresce do meio para os lados
  const uM = { ...G, uAte: { value: 0 }, uCor: { value: lin(COR.menta) }, uPul: { value: 0 } };
  const arco = (r: number, halo: boolean) => { const t = new THREE.TorusGeometry(R1 - 0.03, r, 14, 110, Math.PI); t.rotateX(-Math.PI / 2); t.rotateY(-Math.PI / 2); t.rotateX(0); const m = new THREE.Mesh(t, new THREE.ShaderMaterial({ uniforms: uM, ...PRE, depthWrite: false, depthTest: false, vertexShader: "varying vec2 vU;varying vec3 vP,vN;void main(){vU=uv;vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `precision highp float;varying vec2 vU;varying vec3 vP,vN;uniform vec3 uCor,uCam;uniform float uAte,uPul;void main(){float d=abs(vU.x-.5)*2.;float w=smoothstep(uAte,uAte-.08,d);float nv=max(dot(normalize(vN),normalize(uCam-vP)),0.);${halo ? "float a=w*pow(nv,2.)*(.30+.22*uPul);gl_FragColor=vec4(uCor*a,a*.2);" : "float a=w;gl_FragColor=vec4((uCor*(.85+.5*nv+.4*uPul)+vec3(.35)*pow(nv,6.))*a,a);"}}` })); m.position.y = H - 0.02; m.renderOrder = halo ? 28 : 29; g.add(m); return m; };
  arco(0.115, true); arco(0.040, false);
  return { g, uV, uW, uM, agua };
};

/** plano do nível: passa 'folga' abaixo do ponto mais baixo da borda, ou a altura dada (no eixo do copo) */
export const nivel = (c: { g: THREE.Object3D; uW: { uPl: { value: THREE.Vector4 } } }, altura: number) => {
  c.g.updateMatrixWorld(true); const s = c.g.getWorldScale(new THREE.Vector3()).x; const m = c.g.matrixWorld; const eixo = new THREE.Vector3(0, altura, 0).applyMatrix4(m); void s;
  const cen = new THREE.Vector3(0, H - 0.02, 0).applyMatrix4(m), up = new THREE.Vector3(0, 1, 0).transformDirection(m); const lado = new THREE.Vector3(0, -1, 0).addScaledVector(up, up.y); let baixo = cen.y;
  if (lado.length() > 1e-3) baixo = cen.clone().addScaledVector(lado.normalize(), (R1 - 0.06) * s).y;
  const y = Math.min(eixo.y, baixo + 0.012 * s); c.uW.uPl.value.set(0, 1, 0, y); return { y, borda: lado.length() > 0.5 ? cen.clone().addScaledVector(lado, (R1 - 0.02) * s) : cen };
};

const mAgua = () => new THREE.ShaderMaterial({ uniforms: { ...G, uCor: { value: lin(COR.agua) }, uAt: { value: new THREE.Vector2(0, 1) } }, ...PRE, vertexShader: "varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 q=modelMatrix*vec4(position,1.);\n#ifdef USE_INSTANCING\nq=modelMatrix*instanceMatrix*vec4(position,1.);\n#endif\nvP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `precision highp float;varying vec3 vP,vN;varying vec2 vU;uniform vec3 uCor;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float f=pow(1.-max(dot(n,v),0.),2.);vec3 r=reflect(-v,n);float s=smoothstep(.90,.97,dot(r,normalize(vec3(-.6,.5,.6))))+.5*smoothstep(.94,.98,dot(r,normalize(vec3(.8,.3,.5))));vec3 c=uCor*(.62+.35*n.y+.4*f)+vec3(.9,1.,1.1)*s*.9;float a=mix(.72,.96,f+s*.5);gl_FragColor=vec4(c*a,min(a,1.));}` });
export const criaFio = (max = 26) => {
  const mt = mAgua(); const t = new Tubo(60, 14, mt); t.m.renderOrder = 22; const gt = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), mAgua(), max); gt.frustumCulled = false; gt.renderOrder = 23; const g = new THREE.Group(); g.add(t.m, gt); const M = new THREE.Matrix4();
  return { g, t, gotas: (l: [number, number, number, number, number][]) => { gt.count = Math.min(max, l.length); gt.visible = gt.count > 0; l.slice(0, max).forEach(([x, y, z, r, e], i) => { M.makeScale(r / Math.sqrt(e), r * e, r / Math.sqrt(e)).setPosition(x, y, z); gt.setMatrixAt(i, M); }); gt.instanceMatrix.needsUpdate = true; } };
};
export const matAgua = mAgua;
export const criaMesa = (w: number, d: number, e = 0.22) => { const s = new THREE.Shape(), r = Math.min(0.5, w * 0.2); const x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: e - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 5, curveSegments: 20 }); g.rotateX(-Math.PI / 2); g.translate(0, -e + 0.04, 0);
  return comSombra(new THREE.Mesh(g, solido({ cor: "#C2CCDC", k: 0.62, rug: 0.85, esp: 0.12, extra: "cor*=.96+.07*vn(vO*vec3(1.6,1.,9.));" }))) as THREE.Mesh; };
