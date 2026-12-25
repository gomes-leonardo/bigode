// Quarto à noite: fundo azul-noite desfocado com abajur quente, lençol, travesseiro branco-creme com costura e mancha de umidade,
// e a toalha azul-clara felpuda. As alturas são lidas pela mecha para os fios pousarem no tecido.
import * as THREE from "three";
import { G, LUZ, RUIDO, VERT, comSombra, lin, solido } from "../braço/luz";
import { fbm3, ruido3, smooth } from "../oleo/base";
import { COR } from "./tubos";

export const AX = 5.2, BZ = 3.75, HT = 1.3;
/** guia da mecha no plano do travesseiro (x, z): entra por trás e termina em leque na frente */
export const GUIA: [number, number][] = [[-3.35, -5.3], [-2.55, -3.9], [-1.75, -2.55], [-0.95, -1.35], [-0.30, -0.35], [0.22, 0.55], [0.72, 1.40], [1.28, 2.15], [1.80, 2.80]];
const curva = new THREE.CatmullRomCurve3(GUIA.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
export const NG = 160;
export const GP = curva.getSpacedPoints(NG);
export const GN = GP.map((_, i) => { const a = GP[Math.max(0, i - 1)], b = GP[Math.min(NG, i + 1)]; const d = b.clone().sub(a).normalize(); return new THREE.Vector3(-d.z, 0, d.x); });

const perf = (u: number, v: number) => Math.max(0, (1 - Math.abs(u) ** 2.7) * (1 - Math.abs(v) ** 2.7));
const distGuia = (x: number, z: number) => { let m = 1e9; for (let i = 0; i <= NG; i += 4) { const p = GP[i]; m = Math.min(m, (p.x - x) ** 2 + (p.z - z) ** 2); } return Math.sqrt(m); };
const crista = (n: number, k: number) => (1 - Math.min(1, Math.abs(n) * k)) ** 2;
const dobras = (x: number, z: number, u: number, v: number) => {
  const bu = smooth(0.45, 1, Math.abs(u)), bv = smooth(0.40, 1, Math.abs(v));
  let h = 0.055 * fbm3(x * 0.55, 3.1, z * 0.55, 3); const w = 0.5 * ruido3(x * 0.4, 9, z * 0.4);
  h += 0.080 * crista(ruido3(x * 0.42 + z * 0.30 + w, 1.7, z * 0.55 - x * 0.18), 4.5) * (0.4 + 0.6 * Math.max(bu, bv)) * (0.10 + 0.90 * smooth(1.2, 2.3, distGuia(x, z)));
  h += 0.085 * bv * (1 - bv * 0.55) * ruido3(x * 2.3 + 0.5 * w, 4, z * 0.5) * 1.3 + 0.085 * bu * (1 - bu * 0.55) * ruido3(x * 0.5, 6, z * 2.3 + w) * 1.3;
  h += 0.06 * crista(ruido3(x * 0.9 - z * 0.7, 12.3, z * 0.35 + x * 0.3), 6) * smooth(0.9, 2.2, distGuia(x, z));
  return h;
};
const lado = (u: number, v: number): [number, number] => [AX * u * (1 - 0.055 * (1 - v * v)), BZ * v * (1 - 0.075 * (1 - u * u))];
const topo = (u: number, v: number) => { const e = perf(u, v), [x, z] = lado(u, v); const b = Math.pow(e, 0.44); return HT * b + dobras(x, z, u, v) * smooth(0, 0.35, e) - 0.17 * Math.exp(-((distGuia(x, z) / 0.85) ** 2)) * smooth(0.05, 0.5, e); };

const NX = 340, NZ = 260;
const casca = (f: (u: number, v: number) => number) => {
  const p = new Float32Array((NX + 1) * (NZ + 1) * 3), id: number[] = [], esp = (t: number) => Math.sin((t * 2 - 1) * Math.PI / 2 * 0.98) / Math.sin(Math.PI / 2 * 0.98);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = esp(i / NX), v = esp(j / NZ), [x, z] = lado(u, v), o = (j * (NX + 1) + i) * 3; p[o] = x; p[o + 1] = f(u, v); p[o + 2] = z; if (i < NX && j < NZ) { const a = j * (NX + 1) + i; id.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(id); g.computeVertexNormals(); return g;
};
/** mapa de altura regular (x, z) do travesseiro para pousar fios, gotas e escamas */
const MX = 220, MZ = 180, X0 = -6, Z0 = -6.2, TX = 12, TZ = 12.4; let mapa: Float32Array | null = null;
const monta = () => { const m = new Float32Array((MX + 1) * (MZ + 1)); for (let j = 0; j <= MZ; j++) for (let i = 0; i <= MX; i++) { const x = X0 + (i / MX) * TX, z = Z0 + (j / MZ) * TZ; let u = x / AX, v = z / BZ; for (let k = 0; k < 5; k++) { u = x / (AX * (1 - 0.055 * (1 - Math.min(1, v * v)))); v = z / (BZ * (1 - 0.075 * (1 - Math.min(1, u * u)))); } m[j * (MX + 1) + i] = Math.abs(u) < 1 && Math.abs(v) < 1 ? Math.max(topo(u, v), -0.28) : -0.28; } return m; };
export const altura = (x: number, z: number) => { mapa ??= monta(); const a = Math.min(MX - 0.001, Math.max(0, ((x - X0) / TX) * MX)), b = Math.min(MZ - 0.001, Math.max(0, ((z - Z0) / TZ) * MZ)); const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, o = j * (MX + 1) + i; return (mapa[o] * (1 - f) + mapa[o + 1] * f) * (1 - g) + (mapa[o + MX + 1] * (1 - f) + mapa[o + MX + 2] * f) * g; };

/** mancha de umidade: distância até a guia (e às gotas que caem), borda orgânica e macia */
const GLSL_MANCHA = /* glsl */ `uniform vec2 uGui[9];uniform float uMan,uManK;uniform vec4 uPingo[4];
float mancha(vec2 p){float d=1e3;for(int i=2;i<7;i++){vec2 a=uGui[i],b=uGui[i+1],q=p-a,s=b-a;float t=clamp(dot(q,s)/dot(s,s),0.,1.);d=min(d,length(q-s*t)-.12*sin(float(i)*2.3+t*3.));}
  float w=(vn(vec3(p.x*.9+p.y*.5,p.y*.9-p.x*.5,2.))-.5)*.60+(vn(vec3(p.x*2.1-p.y*1.3,p.y*2.1+p.x*1.3,5.))-.5)*.24+(vn(vec3(p.y*4.3-p.x*3.1,p.x*4.3+p.y*3.1,8.))-.5)*.10;float m=1.-smoothstep(uMan-.46,uMan+.24,d+w);for(int i=0;i<4;i++){vec4 g=uPingo[i];m=max(m,g.w*(1.-smoothstep(g.z*.72,g.z,length(p-g.xy)+(vn(vec3(p*7.,float(i)))-.5)*.10)));}return m*uManK;}`;
const unisMancha = () => ({ uGui: { value: GUIA.map(([x, z]) => new THREE.Vector2(x, z)) }, uMan: { value: 0.8 }, uManK: { value: 1 }, uPingo: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0.1, 0)) } });

export const matTecido = (cor: string, molhada: string, u: Record<string, THREE.IUniform>, k = 1) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERT, uniforms: { ...G, uCor: { value: lin(cor, k) }, uCorM: { value: lin(molhada) }, ...u }, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform vec3 uCor,uCorM;${RUIDO}${LUZ}${GLSL_MANCHA}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vP);float dc=length(uCam-vP);
  vec2 q=vO.xz*34.;float per=1.-smoothstep(11.,26.,dc);float wa=sin(q.x*3.1416)*sin(q.y*3.1416);n=normalize(n+vec3(cos(q.x*3.1416),0.,cos(q.y*3.1416))*.10*per+vec3(vn(vO*9.)-.5,0.,vn(vO*9.+4.)-.5)*.07);
  float m=mancha(vO.xz);float bo=m*(1.-m)*4.;vec3 c=uCor*(.95+.05*wa*per)*(.96+.07*vn(vO*2.2));c=mix(c,uCorM*(.80+.18*vn(vO*5.)),m*.80);c*=1.-.16*bo;
  vec3 r=ilumina(vP,n,v,c,mix(.85,.62,m),mix(.10,.18,m),.10,1.);float nv=max(dot(n,v),0.);r+=c*pow(1.-nv,2.5)*(uCeu+uFrente)*.8;gl_FragColor=vec4(r,1.);}` });

export const criaTravesseiro = () => {
  const g = new THREE.Group(), u = unisMancha(); const M = matTecido(COR.creme, COR.mancha, u);
  const a = comSombra(new THREE.Mesh(casca(topo), M)), gb = casca((x, y) => -0.30 * Math.pow(perf(x, y), 0.4)); const b = comSombra(new THREE.Mesh(gb, M)); g.add(a, b);
  // vivo da costura em toda a volta
  const pts: THREE.Vector3[] = []; const K = 60; for (let e = 0; e < 4; e++) for (let i = 0; i < K; i++) { const t = -1 + (2 * i) / K; const [u0, v0] = e === 0 ? [t, 1] : e === 1 ? [1, -t] : e === 2 ? [-t, -1] : [-1, t]; const [x, z] = lado(u0, v0); pts.push(new THREE.Vector3(x, 0.012 * Math.sin(i * 1.7), z)); }
  const vivo = comSombra(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 700, 0.055, 10, true), matTecido(COR.creme, COR.mancha, { ...unisMancha(), uManK: { value: 0 } }, 0.93))); g.add(vivo);
  return { g, u };
};
export const criaLencol = () => {
  const s = 26, N = 150, geo = new THREE.PlaneGeometry(s, s, N, N); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const f = smooth(3.2, 6, Math.hypot(x * 0.75, z)); p.setY(i, -0.30 + f * (0.22 * crista(ruido3(x * 0.32 + z * 0.2, 2.2, z * 0.2), 3) + 0.10 * fbm3(x * 0.4, 8, z * 0.4, 3))); } geo.computeVertexNormals();
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, transparent: true, uniforms: { ...G, uCor: { value: lin("#222E50", 0.85) } }, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);vec3 c=ilumina(vP,n,v,uCor*(.9+.2*vn(vO*3.)),.8,.15,0.,1.);gl_FragColor=vec4(c,1.-smoothstep(6.5,11.5,length(vO.xz*vec2(.8,1.))));}` });
  const k = comSombra(new THREE.Mesh(geo, m)); k.renderOrder = -50; return k;
};
/** toalha felpuda: camadas finas com laços (cascas) por cima do travesseiro, com barra lisa e canto dobrado */
export const TOALHA = { ax: 3.05, bz: 2.95, giro: 0.16, alt: 0.15 };
export const alturaToalha = (x: number, z: number) => altura(x, z) + TOALHA.alt;
export const criaToalha = () => {
  const NXT = 190, NZT = 180, CAM = 9; const g = new THREE.Group(), u = unisMancha(); const cs = Math.cos(TOALHA.giro), sn = Math.sin(TOALHA.giro);
  const p: number[] = [], uv: number[] = [], id: number[] = []; for (let j = 0; j <= NZT; j++) for (let i = 0; i <= NXT; i++) { const a = (i / NXT) * 2 - 1, b = (j / NZT) * 2 - 1; const lx = a * TOALHA.ax * (1 + 0.012 * Math.sin(b * 9)), lz = b * TOALHA.bz * (1 + 0.012 * Math.sin(a * 8)); const x = lx * cs - lz * sn + 0.1, z = lx * sn + lz * cs - 0.1; const bd = Math.max(Math.abs(a), Math.abs(b)); p.push(x, altura(x, z) + 0.10 * (1 - smooth(0.975, 1, bd)) + 0.03 * ruido3(x * 0.9, 2, z * 0.9) + 0.004, z); uv.push(a, b); if (i < NXT && j < NZT) { const o = j * (NXT + 1) + i; id.push(o, o + NXT + 1, o + 1, o + 1, o + NXT + 1, o + NXT + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(id); geo.computeVertexNormals();
  for (let k = 0; k < CAM; k++) { const h = k / (CAM - 1); const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...G, ...u, uH: { value: h }, uCor: { value: lin(COR.agua, 0.92) }, uCorM: { value: lin("#5F9CBD", 0.9) } }, vertexShader: `varying vec3 vP,vN,vO;varying vec2 vUv;uniform float uH;void main(){vUv=uv;vO=position;float l=smoothstep(.70,.72,abs(uv.y))*(1.-smoothstep(.80,.82,abs(uv.y)));vec3 q=position+normal*uH*.085*(1.-l*.8);vP=(modelMatrix*vec4(q,1.)).xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform float uH;uniform vec3 uCor,uCorM;${RUIDO}${LUZ}${GLSL_MANCHA}void main(){float l=smoothstep(.70,.72,abs(vUv.y))*(1.-smoothstep(.80,.82,abs(vUv.y)));vec2 g=vUv*vec2(${TOALHA.ax},${TOALHA.bz})*17.;g.x+=.5*mod(floor(g.y),2.);vec2 ci=floor(g),f=fract(g)-.5+(h22(ci)-.5)*.45*uH;float r=length(f*vec2(1.,1.25));float hh=h12(ci+3.);if(uH>0.&&(l>.5||r>.56*(1.-uH*.62)||uH>.55+.45*hh))discard;
      float m=mancha(vO.xz);vec3 n=normalize(normalize(vN)+vec3(f.x,0.,f.y)*(l>.5?.12:1.1*uH));vec3 v=normalize(uCam-vP);vec3 c=mix(uCor,uCorM,m*.85)*(l>.5?1.02+.06*sin(g.x*6.283):mix(.50,1.08,uH))*(.93+.14*hh);vec3 o=ilumina(vP,n,v,c,.9,.06,.05,mix(.6,1.,uH));gl_FragColor=vec4(o,1.);}` }); const k0 = new THREE.Mesh(geo, m); k0.frustumCulled = false; if (k === 0) comSombra(k0); g.add(k0); }
  return { g, u };
};

/** fundo do quarto fora de foco: parede azul-noite, cabeceira, abajur quente com halo e círculos de luz; segue o giro da câmera */
export const criaFundoQuarto = () => {
  const u = { uD: { value: new THREE.Vector2() }, uK: { value: 1 }, uAba: { value: 1 }, uFase: { value: 0 }, uN: { value: lin(COR.noite, 1.0) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, depthTest: false, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.99999,1.);}", fragmentShader: `precision highp float;varying vec2 vUv;uniform vec2 uD;uniform vec3 uN;uniform float uK,uAba,uFase;${RUIDO}
  float cx(vec2 p,vec2 c,vec2 h,float w){vec2 d=abs(p-c)-h;return (1.-smoothstep(-w,w,d.x))*(1.-smoothstep(-w,w,d.y));}
  void main(){vec2 p=vec2(vUv.x-.5,(vUv.y-.5)*1.7778)+uD;float w=6.2832*uFase;vec3 c=uN*(.75+.75*smoothstep(-.5,.95,p.y))*(.86+.28*vn(vec3(p*2.4+vec2(cos(w),sin(w))*.3,1.)));
    c+=uN*1.1*exp(-pow(length((p-vec2(-.42,.62))*vec2(1.,.8))/.42,2.)); /* luar na parede */
    c=mix(c,uN*vec3(1.6,1.35,1.5),cx(p,vec2(-.25,.13),vec2(.72,.17),.05)*.55); /* cabeceira */
    vec2 q=p-vec2(.335,.545);float cu=smoothstep(-.13,.13,q.y);float la=(1.-smoothstep(-.035,.035,abs(q.x)-mix(.135,.085,cu)))*(1.-smoothstep(-.03,.03,abs(q.y)-.10));
    vec3 qu=vec3(1.,.50,.18);c+=qu*uAba*(.42*exp(-dot(q,q)*9.)+.16*exp(-dot(q,q)*2.2));c=mix(c,vec3(1.75,1.0,.46)*(.72+.4*exp(-pow(q.y/.07,2.)))*uAba,la);c=mix(c,vec3(.10,.07,.07),cx(p,vec2(.335,.375),vec2(.020,.075),.022)*.8);
    for(int i=0;i<9;i++){vec2 r=h22(vec2(float(i),5.));vec2 o=vec2(r.x*1.1-.55,.18+r.y*.72)+.02*vec2(sin(w*2.+r.x*20.),cos(w+r.y*20.));float R=.018+.034*h12(vec2(float(i),9.)),e=length(p-o);c+=mix(vec3(.30,.45,.85),vec3(.9,.55,.25),step(.72,r.x))*.11*smoothstep(R,R*.8,e)*(.6+.4*smoothstep(R*.5,R,e))*(.6+.4*sin(w*3.+float(i)*2.));}
    gl_FragColor=vec4(c*uK,1.);}` }));
  m.frustumCulled = false; m.renderOrder = -100; return { m, u };
};
void solido;
