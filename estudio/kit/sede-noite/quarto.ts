// Quarto à noite em miniatura (1 unidade = ~10 cm; tampo da cabeceira em y = 0): cabeceira de madeira clara, despertador, janela com a lua,
// garrafa de água, frasco de soro, selo de OK, porta-retrato com o corte da boca e ícone da garrafa com X.
import * as THREE from "three";
import { COR, G, METAL, RUIDO, T, cxr, gotaPts, lin, madeira, mergeGeometries, perfil, semente, sm, solido, torno, vidroso } from "./base";

const VS = "varying vec2 vUv;varying vec3 vO;void main(){vUv=uv;vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const chapa = (m: THREE.Mesh) => { delete m.userData.prof; return m; };
export const criaCabeceira = () => {
  const g = new THREE.Group(); const w = (s: number, e = 0, k = 1, x = "") => semente(madeira("#D9AE80", k * 0.76, e, { extra: x }), s);
  // tampo: sombra de contato do copo e a luz que ele junta (azul fria, do lado oposto à lua)
  const uC = { uCop: { value: new THREE.Vector4(0, 0, 1, 1) } }; const tp = semente(madeira("#D9AE80", 0.70, 0, { unis: uC, decl: "uniform vec4 uCop;", extra: "vec2 qc=(vP.xz-uCop.xy)/uCop.z;float rc=length(qc);cor*=1.-uCop.w*.62*smoothstep(.56,.27,rc)*step(.5,n.y);vec2 qk=qc-vec2(-.42,.30);qk=vec2(qk.x*.82-qk.y*.57,qk.x*.57+qk.y*.82);float ka=exp(-dot(qk*vec2(1.7,3.4),qk*vec2(1.7,3.4))*2.);em+=uCop.w*vec3(.32,.52,.80)*ka*(.10+.32*pow(vn(vec3(qk*vec2(9.,16.)+3.,uT*.5)),2.))*step(.5,n.y);" }), 1); g.add(cxr(4.4, 0.17, 3.7, 0, -0.085, -0.62, tp, 0.05, 8));
  g.add(cxr(4.0, 1.9, 3.3, 0, -1.12, -0.66, w(2, 0, 0.72), 0.03)); for (const y of [-0.52, -1.32]) { g.add(cxr(3.6, 0.68, 0.08, 0, y, 1.02, w(3 + y, 0, 0.92), 0.03)); const p = T(new THREE.SphereGeometry(0.085, 40, 28), METAL("#D9DEE8")); p.position.set(0, y, 1.13); g.add(p); }
  return { g, uC };
};
export const criaJanela = () => {
  const g = new THREE.Group(); const u = { uT: G.uT, uLu: { value: 1 } };
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: `precision highp float;varying vec2 vUv;varying vec3 vO;uniform float uT,uLu;${RUIDO}void main(){vec3 c=mix(vec3(.034,.062,.165),vec3(.012,.021,.066),vUv.y);vec2 q=vO.xy-vec2(-.60,-.80);float r=length(q);vec3 lu=vec3(.72,.86,1.18)*(.80+.30*vn(vec3(q*7.,2.))-.22*smoothstep(.42,.6,vn(vec3(q*4.+3.,1.))));c+=vec3(.20,.36,.85)*(exp(-r*2.6)*.62+exp(-r*8.)*.4)*uLu;c=mix(c,lu*1.25*uLu,smoothstep(.335,.322,r));vec2 e=vO.xy*8.+.3;float s=h12(floor(e));c+=vec3(.7,.85,1.2)*step(.93,s)*.8*smoothstep(.06,.0,length(fract(e)-.5))*smoothstep(.40,.6,r);gl_FragColor=vec4(c,1.);}` })); ce.frustumCulled = false; ce.position.z = -0.12; g.add(ce);
  const m = () => solido({ cor: "#B9C6E4", k: 0.62, rug: 0.45, esp: 0.4 }); for (const [w, h, x, y] of [[0.10, 3.3, -1.55, 0], [0.10, 3.3, 1.55, 0], [3.2, 0.10, 0, -1.55], [3.2, 0.10, 0, 1.55], [0.055, 3.2, 0.12, 0], [3.1, 0.055, 0, 0.42]] as const) g.add(cxr(w, h, 0.12, x, y, 0, m(), 0.02)); g.add(cxr(3.5, 0.10, 0.36, 0, -1.63, 0.10, m(), 0.03));
  const ge = new THREE.PlaneGeometry(0.95, 4.2, 130, 30), P = ge.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, 0.075 * Math.sin(x * 27 + 0.6 * Math.sin(y * 1.3))); } ge.computeVertexNormals(); const c = T(ge, solido({ cor: "#5B78C0", k: 0.62, rug: 0.9, esp: 0.06, lado: THREE.DoubleSide, extra: "em+=cor*.05;" })); c.position.set(-1.95, 0, 0.28); g.add(c); return { g, u };
};
/** parede com lambri e a luz quente do abajur vindo do lado */
export const criaParede = () => { const u = { uAbj: { value: 1 } }; const m = T(new THREE.PlaneGeometry(16, 12), solido({ cor: "#1C2A50", k: 0.75, rug: 0.92, esp: 0.04, unis: u, decl: "uniform float uAbj;", extra: "float q=abs(fract(vO.x*1.15)-.5);cor*=1.-.28*smoothstep(.485,.5,q);cor*=.92+.14*vn(vO*2.);vec2 d=vP.xy-vec2(-2.1,.85);em+=vec3(.95,.50,.20)*exp(-dot(d,d)*.62)*.30*uAbj;" }), false); return { m, u }; };

/** despertador redondo de dois sinos, com pezinhos e ponteiros (sem números); R = 1 no aro */
export const criaDespertador = () => {
  const g = new THREE.Group(); const az = () => solido({ cor: "#5F86D6", k: 0.80, rug: 0.24, esp: 0.9 }), me = () => METAL("#D3DBEA");
  const p: [number, number][] = [[0.0001, -0.42], [0.55, -0.41], [0.86, -0.33], [1.0, -0.12], [1.03, 0.10], [1.02, 0.26], [0.97, 0.33], [0.90, 0.33], [0.88, 0.24]]; g.add(T(torno(perfil(p, 60), 96).rotateX(Math.PI / 2), az()));
  g.add(T(new THREE.TorusGeometry(0.955, 0.062, 20, 110).translate(0, 0, 0.32), me()));
  const uH = { uHo: { value: 0 }, uMi: { value: 0 }, uBr: { value: 0 } }; const md = solido({ cor: "#EEF3FC", k: 0.62, rug: 0.5, esp: 0.2, unis: uH, decl: "uniform float uHo,uMi,uBr;float ma(vec2 p,float a,float l,float w){vec2 d=vec2(sin(a),cos(a));float t=clamp(dot(p,d),-.12,l);return smoothstep(w,w-.018,length(p-d*t)*(1.+.25*step(.6*l,t)));}", extra: "vec2 q=vO.xy;float r=length(q),a=atan(q.x,q.y);float h=abs(fract(a/6.2831853*12.+.5)-.5)*6.2831853/12.*r;float g4=step(.5,fract(a/6.2831853*4.+.5+.125)*0.+step(abs(fract(a/6.2831853*4.+.5)-.5),.06));float t1=smoothstep(.030+.014*g4,.018+.014*g4,h)*smoothstep(.62-.05*g4,.64-.05*g4,r)*smoothstep(.80,.78,r);cor=mix(cor,vec3(.055,.10,.25),t1);cor=mix(cor,vec3(.055,.10,.25),max(ma(q,uHo,.42,.052),ma(q,uMi,.64,.036)));cor=mix(cor,vec3(.35,.55,.95),smoothstep(.085,.07,r));em+=cor*(.16+.30*uBr);" }); g.add(T(new THREE.CircleGeometry(0.90, 96).translate(0, 0, 0.255), md, false));
  for (const s of [-1, 1]) { const b = new THREE.Group(); b.add(T(torno(perfil([[0.0001, 0.27], [0.18, 0.245], [0.33, 0.13], [0.385, 0.0], [0.37, -0.03]], 40), 56), me())); const h = T(new THREE.CylinderGeometry(0.035, 0.035, 0.30, 20), me()); h.position.y = -0.12; b.add(h); const bo = T(new THREE.SphereGeometry(0.055, 24, 18), me()); bo.position.y = 0.29; b.add(bo); b.position.set(s * 0.60, 1.0, 0); b.rotation.z = -s * 0.58; g.add(b); const pe = T(new THREE.CapsuleGeometry(0.075, 0.26, 8, 20), me()); pe.position.set(s * 0.62, -0.98, 0.05); pe.rotation.z = s * 0.55; g.add(pe); }
  const al = T(new THREE.TorusGeometry(0.30, 0.040, 16, 60, Math.PI).translate(0, 1.18, 0), me()); g.add(al); const ma = T(new THREE.CapsuleGeometry(0.05, 0.16, 8, 18), me()); ma.position.set(0, 1.13, 0); g.add(ma); return { g, u: uH };
};

const matPlast = (cor: string, k: number, alfa: string, extra = "", unis: Record<string, THREE.IUniform> = {}, decl = "") => vidroso({ cor, k, rug: 0.12, esp: 1, unis, decl, extra: `float nv=max(dot(n,v),0.);em+=uCor*(.10+.55*pow(1.-nv,2.));${extra}` }, alfa);
/** garrafa de água; altura ~2, base em y = 0. O mesmo corpo serve ao ícone da S02 */
export const criaGarrafa = () => {
  const g = new THREE.Group(); const p: [number, number][] = [[0.0001, 0.02], [0.24, 0.0], [0.315, 0.035], [0.335, 0.12], [0.335, 0.40], [0.318, 0.46], [0.335, 0.52], [0.318, 0.60], [0.335, 0.68], [0.335, 1.02], [0.325, 1.16], [0.25, 1.36], [0.14, 1.52], [0.118, 1.60], [0.118, 1.70]]; const pf = perfil(p, 150);
  const den = pf.filter((q) => q[1] < 1.17).map((q) => [q[0] * 0.93, 0.02 + q[1] * 0.985] as [number, number]); den.push([0.0001, den[den.length - 1][1]]);
  const ag = T(torno(den, 72), matPlast(COR.agua, 0.80, "mix(.72,.97,pow(1.-nv,1.4))", "em+=uCor*.22*smoothstep(.0,1.2,vO.y);float ts=smoothstep(1.150,1.165,vO.y);em+=vec3(.35,.5,.6)*ts*.5;")); ag.renderOrder = 8; g.add(ag);
  const co = T(torno(pf, 96), matPlast("#D8ECFA", 0.55, "clamp(.10+.75*pow(1.-nv,2.0)+.9*pow(max(dot(n,normalize(uKeyDir+v)),0.),60.),0.,1.)", "float fr=.5+.5*sin(vO.y*46.);n=normalize(n+vec3(0.,(fr-.5)*.0,0.));"), false); co.renderOrder = 10; g.add(co);
  const rt = T(new THREE.CylinderGeometry(0.340, 0.340, 0.26, 72, 1, true).translate(0, 0.86, 0), solido({ cor: "#3F78CF", k: 0.9, rug: 0.35, esp: 0.6, extra: "float on=smoothstep(.012,.0,abs(vO.y-.86-.045*sin(atan(vO.x,vO.z)*5.))-.022);cor=mix(cor,vec3(.80,.92,1.),on);" })); rt.renderOrder = 11; g.add(rt);
  const tN = 40, tg: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.142, 0.146, 0.17, 60).toNonIndexed()]; for (let i = 0; i < tN; i++) { const a = (i / tN) * Math.PI * 2; tg.push(new THREE.CapsuleGeometry(0.0075, 0.12, 3, 6).translate(Math.cos(a) * 0.144, 0, Math.sin(a) * 0.144).toNonIndexed()); } const ta = T(mergeGeometries(tg)!, solido({ cor: "#3F78CF", k: 1, rug: 0.3, esp: 0.7 })); ta.position.y = 1.74; g.add(ta); return g;
};
/** frasco de soro com bico nasal; altura ~1,35 */
export const criaSoro = () => {
  const g = new THREE.Group(); const br = (e = "") => solido({ cor: "#EDF3FB", k: 0.66, rug: 0.30, esp: 0.6, sss: 0.1, extra: e });
  g.add(T(torno(perfil([[0.0001, 0.02], [0.22, 0.0], [0.285, 0.05], [0.295, 0.2], [0.295, 0.60], [0.27, 0.72], [0.17, 0.80], [0.13, 0.84]], 80), 72), br()));
  g.add(T(new THREE.CylinderGeometry(0.2985, 0.2985, 0.40, 72, 1, true).translate(0, 0.39, 0), solido({ cor: COR.agua, k: 0.72, rug: 0.38, esp: 0.5, extra: "float a=atan(vO.x,vO.z);vec2 q=vec2(a*.2985,vO.y-.375);float r=length(q-vec2(0.,-.02));float go=min(r-.075,max(abs(q.x)*1.25+(q.y-.125)*.62-.0,-(q.y)-.0));float d=smoothstep(.006,-.004,go);cor=mix(cor,vec3(.93,.97,1.),d);float b=smoothstep(.010,.004,abs(abs(vO.y-.39)-.165));cor=mix(cor,vec3(.93,.97,1.),b);" })));
  g.add(T(torno(perfil([[0.145, 0.82], [0.155, 0.86], [0.150, 0.92], [0.105, 0.97], [0.075, 1.06], [0.055, 1.18], [0.045, 1.27], [0.030, 1.305], [0.0001, 1.312]], 60), 56), solido({ cor: "#3F78CF", k: 0.95, rug: 0.25, esp: 0.8 }))); return g;
};
/** selo de OK: disco menta com aro e sinal de certo em relevo; raio 1 */
export const criaSelo = () => {
  const g = new THREE.Group(); const u = { uB: { value: 0 } }; const m = solido({ cor: COR.menta, k: 0.92, rug: 0.26, esp: 0.8, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.14+.45*uB);" }); g.add(T(torno(perfil([[0.0001, -0.13], [0.80, -0.13], [0.97, -0.08], [1.0, 0.0], [0.97, 0.09], [0.88, 0.12], [0.80, 0.09], [0.76, 0.055], [0.0001, 0.055]], 90), 96).rotateX(Math.PI / 2), m));
  const c = new THREE.CatmullRomCurve3([[-0.40, 0.0], [-0.27, -0.13], [-0.13, -0.27], [-0.10, -0.29], [-0.06, -0.26], [0.14, 0.02], [0.42, 0.36]].map(([x, y]) => new THREE.Vector3(x, y, 0.13)), false, "catmullrom", 0.2); const w = solido({ cor: "#FFFFFF", k: 0.88, rug: 0.25, esp: 0.7, emis: "#FFFFFF", emisK: 0.10 }); g.add(T(new THREE.TubeGeometry(c, 60, 0.088, 20), w)); for (const p of [c.getPoint(0), c.getPoint(1)]) { const b = T(new THREE.SphereGeometry(0.088, 24, 18), w); b.position.copy(p); g.add(b); } return { g, u };
};
/** X em relevo, laranja; uDes 0..1 desfaz em grãos */
export const criaX = () => { const u = { uDes: { value: 0 } }; const m = solido({ cor: COR.laranja, k: 0.95, rug: 0.28, esp: 0.8, unis: u, decl: "uniform float uDes;", extra: "rug=.4;float ds=vn(vO*9.)*.65+vn(vO*21.)*.35;float li=uDes*1.25-.12;if(ds<li)discard;em+=uCor*.06+vec3(1.,.45,.12)*smoothstep(li+.10,li,ds)*step(.01,uDes)*1.4;" }); const g = new THREE.Group(); for (const s of [1, -1]) { const b = T(new THREE.CapsuleGeometry(0.105, 1.55, 10, 28), m); b.rotation.z = (s * Math.PI) / 4; b.position.z = s * 0.02; g.add(b); } return { g, u }; };
/** moldura do porta-retrato (abertura w x h) com haste até a mesa */
export const criaMoldura = (w: number, h: number, alt: number) => { const g = new THREE.Group(); const b = 0.036, m = (s: number, e: number) => semente(madeira("#E9CBA6", 1, e), s); for (const s of [1, -1]) { g.add(cxr(w + 2 * b, b, 0.10, 0, s * (h / 2 + b / 2), 0, m(5, 0), 0.012)); g.add(cxr(b, h + 0.01, 0.10, s * (w / 2 + b / 2), 0, 0, m(6, 1), 0.012)); } g.add(chapa(T(new THREE.PlaneGeometry(w + 0.02, h + 0.02).translate(0, 0, -0.40), solido({ cor: "#16224A", k: 0.9, rug: 0.8, esp: 0.05 }), false))); g.add(T(new THREE.CylinderGeometry(0.016, 0.016, alt, 24).translate(0, -h / 2 - b - alt / 2, 0), METAL()), T(torno(perfil([[0.0001, 0.03], [0.05, 0.028], [0.15, 0.012], [0.17, 0.0]], 30), 48).translate(0, -h / 2 - b - alt, 0), METAL())); return g; };
export const tuboGota = (r = 0.075) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gotaPts(80), true), 200, r, 18, true);
void sm; void lin;
/** tubo de vidro com líquido luminoso que desce: altura 1, raio 0,075 */
export const criaMedidor = () => {
  const g = new THREE.Group(), R = 0.078, H = 1; const u = { uN: { value: 0.9 }, uAc: { value: 1 } };
  const e = T(new THREE.CylinderGeometry(R * 0.78, R * 0.78, 1, 48, 40).translate(0, 0.5, 0), solido({ cor: COR.agua, k: 0.8, rug: 0.3, esp: 0.6, unis: u, decl: "uniform float uN,uAc;", extra: "float bo=vn(vec3(vO.xz*22.,vO.y*uN*13.-uT*1.4));em+=uCor*uAc*(.42+.35*bo+.5*pow(1.-max(dot(n,v),0.),2.))+vec3(.7,.9,1.)*smoothstep(.975,.995,vO.y)*.45;" }), false); g.add(e);
  const vi = T(new THREE.CylinderGeometry(R, R, H, 64, 1, true).translate(0, H / 2, 0), vidroso({ cor: "#CFE6FA", k: 0.4, rug: 0.1, esp: 1 }, ".07+.60*pow(1.-nv,2.2)+smoothstep(.955,.99,dot(normalize(vec3(n.x,0.,n.z)),normalize(vec3(uKeyDir.x+v.x,0.,uKeyDir.z+v.z))))*.5", false), false); vi.renderOrder = 28; g.add(vi);
  const me = () => METAL("#D5DDEE"); for (const [y, h, r] of [[-0.03, 0.06, 1.5], [0.02, 0.04, 1.2], [H + 0.01, 0.045, 1.25]] as const) { const k = T(new THREE.CylinderGeometry(R * r, R * r, h, 56), me()); k.position.y = y; g.add(k); } const b = T(new THREE.SphereGeometry(R * 0.55, 32, 20), me()); b.position.y = H + 0.05; g.add(b); for (let i = 1; i < 6; i++) { const k = T(new THREE.TorusGeometry(R * 1.02, 0.0045, 8, 48).rotateX(Math.PI / 2), me(), false); k.position.y = i / 6; g.add(k); }
  return { g, u, poe: () => { e.scale.y = Math.max(0.001, u.uN.value * 0.97); e.position.y = 0.02; } };
};
/** ar-condicionado de parede: corpo claro arredondado, grelha, aleta que abre e luzinha; largura 2 */
export const criaArCond = () => {
  const g = new THREE.Group(); const br = (k = 0.70, e = "") => solido({ cor: "#E6EDF8", k, rug: 0.34, esp: 0.5, extra: e }); g.add(cxr(2.0, 0.66, 0.52, 0, 0, 0, br(0.70, "float s=smoothstep(.006,.002,abs(vO.y+.10));cor*=1.-.35*s*step(.5,n.z);"), 0.13, 10)); g.add(cxr(1.72, 0.13, 0.30, 0, -0.245, 0.135, solido({ cor: "#1B2A55", k: 1, rug: 0.7, esp: 0.2 }), 0.04)); for (let i = 0; i < 9; i++) g.add(cxr(0.018, 0.12, 0.05, -0.74 + i * 0.185, -0.245, 0.275, br(0.5), 0.006)); for (let i = 0; i < 4; i++) g.add(cxr(1.5, 0.014, 0.02, 0, 0.12 + i * 0.045, 0.262, br(0.48), 0.005));
  const al = new THREE.Group(); al.add(cxr(1.70, 0.035, 0.20, 0, 0, 0.09, br(0.78), 0.015)); al.position.set(0, -0.31, 0.16); g.add(al); const l = T(new THREE.SphereGeometry(0.022, 20, 14), solido({ cor: COR.agua, k: 1, emis: COR.agua, emisK: 0.9 }), false); l.position.set(0.80, 0.0, 0.262); g.add(l); return { g, al };
};
/** lua pequena para o relógio da S07 */
export const criaLuaP = () => T(new THREE.SphereGeometry(1, 56, 40), solido({ cor: "#C9DBFA", k: 0.9, rug: 0.8, esp: 0.1, extra: "float cr=smoothstep(.52,.66,vn(vO*2.3+1.))*.5+smoothstep(.6,.72,vn(vO*5.1))*.35;cor*=1.-.32*cr;em+=cor*.42;" }), false);
