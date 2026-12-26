// Bateria de íons de lítio em corte: folhas finas em degraus dentro da moldura do celular, calor que nasce no centro, células que
// desbotam, medidor 3D sem números e ondas de calor. Fica de pé (plano xy), de frente para a câmera (+z).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RUIDO, VERT, lin } from "../braço/luz";
import { COR, M, S, placa, une } from "./mats";

const NF = 15;
export const criaBateria = () => {
  const g = new THREE.Group(); const u = { uQ: { value: 0 }, uR: { value: 0.5 }, uDesb: { value: 0 }, uLa: { value: lin("#EE7E30", 0.92) }, uBri: { value: 0 } }; const H = 4.7, W = 3.3;
  const folhas: THREE.Mesh[] = []; const mt = (i: number) => { const t = i % 3; return M({ cor: t === 0 ? "#5C6B7A" : t === 1 ? "#8594A4" : "#46535F", k: 1.12, rug: t === 1 ? 0.28 : 0.45, esp: 0.75, metal: t === 1 ? 0.35 : 0, unis: { ...u, uI: { value: i / (NF - 1) } }, decl: "uniform float uQ,uR,uDesb,uI,uBri;uniform vec3 uLa;", extra: `
    cor*=.93+.12*vn(vec3(vO.x*3.,vO.y*70.,uI*9.));float ce=smoothstep(.455,.49,abs(fract(vO.y/.78+.5)-.5));cor*=1.-.32*ce;
    float man=smoothstep(.42,.70,vn(vec3(vP.xy*1.35,uI*2.))*.7+vn(vec3(vP.xy*4.,3.))*.3+uDesb*.55-.30);vec3 opa=mix(vec3(dot(cor,vec3(.333))),vec3(.30,.29,.28),.55)*.92;cor=mix(cor,opa,clamp(uDesb*1.15*(.35+.8*man),0.,1.));rug=mix(rug,.95,uDesb);esp*=1.-.85*uDesb;
    vec3 q=vec3(vP.x+.12,vP.y*.72,0.);float d=length(q);float on=.80+.34*vn(vec3(vP.xy*1.8,vP.z*3.-uT*.9));float k=smoothstep(uR+.42,uR-.75,d)*uQ*on;float bd=smoothstep(.35,1.,max(abs(vO.x)/${(W / 2).toFixed(2)},abs(vO.y)/${(H / 2).toFixed(2)}));em+=uLa*k*(.30+.26*uI+.60*bd*step(.5,1.-abs(n.z)))*(1.-.50*uDesb)*(1.+.35*uBri);em+=vec3(.42,.17,.03)*pow(k,3.)*.32*(1.-.7*uDesb);cor*=1.-.50*clamp(k,0.,1.)*(1.-.6*uDesb);` }); };
  for (let i = 0; i < NF; i++) { const w = W - 0.105 * i, h = H - 0.090 * i; const m = S(new RoundedBoxGeometry(w, h, 0.052, 4, 0.022), mt(i)); m.userData.b = [-(W - w) / 2, -(H - h) / 2]; folhas.push(m); g.add(m); }
  // bandeja, invólucro atrás e terminais
  const bj = S(new RoundedBoxGeometry(W + 0.16, H + 0.16, 0.14, 6, 0.06), M({ cor: "#39434F", rug: 0.4, esp: 0.7 })); bj.position.z = -0.17; g.add(bj);
  const te = S(une([-0.85, 0.35].map((x) => new RoundedBoxGeometry(0.46, 0.62, 0.05, 4, 0.02).translate(x, H / 2 + 0.24, -0.02))), M({ cor: "#B9C3D0", metal: 0.9, rug: 0.22, esp: 1 })); g.add(te);
  // moldura do celular em volta, com placa e componentes
  const mol = new THREE.Group(); const fr = S(placa(5.0, 9.4, 0.95, 0.85, 0.10, 8, 0.24).rotateX(Math.PI / 2), M({ cor: "#8D96A4", metal: 0.9, rug: 0.26, esp: 1 })); const f2 = S(placa(4.6, 9.0, 0.10, 0.68, 0.02, 3).rotateX(Math.PI / 2), M({ cor: "#222730", rug: 0.6, esp: 0.35, extra: "vec2 q=vO.xy*2.6;float li=smoothstep(.465,.49,abs(fract(q.x+floor(q.y)*.41)-.5))+smoothstep(.465,.49,abs(fract(q.y)-.5));cor=mix(cor,vec3(.055,.075,.115),clamp(li,0.,1.)*.7);" })); f2.position.z = -0.40; mol.add(fr, f2);
  const R: [number, number, number, number, number][] = [[-1.2, 3.25, 1.5, 0.95, 0.22], [0.55, 3.45, 1.4, 0.55, 0.16], [1.55, 3.2, 0.42, 1.1, 0.2], [0.45, 2.88, 1.0, 0.34, 0.12], [-1.3, -3.25, 1.3, 0.8, 0.18], [0.3, -3.35, 1.3, 0.5, 0.14], [1.5, -3.2, 0.6, 0.9, 0.2]]; mol.add(S(une(R.map(([x, y, a, b, c]) => new RoundedBoxGeometry(a, b, c, 4, 0.04).translate(x, y, -0.35 + c / 2))), M({ cor: "#4B586B", metal: 0.45, rug: 0.32, esp: 0.8 })));
  mol.add(S(une([[-1.95, 3.9], [1.95, 3.9], [-1.95, -3.9], [1.95, -3.9]].map(([x, y]) => new THREE.CylinderGeometry(0.11, 0.11, 0.1, 24).rotateX(Math.PI / 2).translate(x, y, -0.28))), M({ cor: "#C9D0DA", metal: 0.95, rug: 0.2, esp: 1 }))); g.add(mol);
  // tampa translúcida que a câmera atravessa
  const tp = new THREE.Mesh(placa(4.9, 9.3, 0.05, 0.8, 0.015, 3).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 1 } }, vertexShader: VERT, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uK;${RUIDO}void main(){float di=vO.x*.8+vO.y*.42;float fa=smoothstep(-.4,.1,di)*smoothstep(1.4,.7,di);vec3 c=mix(vec3(.030,.036,.048),vec3(.16,.20,.30),fa*.6);gl_FragColor=vec4(c,(.52+.12*fa)*uK);}` })); tp.renderOrder = 30; g.add(tp);
  return { g, u, tp, poe: (abre: number) => { folhas.forEach((m, i) => { const [x, y] = m.userData.b; m.position.set(x, y, -0.05 + i * (0.058 + 0.046 * abre)); }); } };
};
/** medidor de bateria 3D simples, sem números: casca translúcida, barra verde-clara que encolhe */
export const criaMedidor = () => {
  const g = new THREE.Group(); const casco = S(placa(1.5, 2.7, 0.55, 0.34, 0.10, 8, 0.16).rotateX(Math.PI / 2), M({ cor: "#C6D0DE", metal: 0.55, rug: 0.22, esp: 1 })); const fundo = S(placa(1.36, 2.56, 0.10, 0.28, 0.03, 4).rotateX(Math.PI / 2), M({ cor: "#1A2338", rug: 0.5, esp: 0.5 })); fundo.position.z = -0.20; const bico = S(new RoundedBoxGeometry(0.62, 0.24, 0.40, 6, 0.08), M({ cor: "#C6D0DE", metal: 0.55, rug: 0.22, esp: 1 })); bico.position.y = 1.45; g.add(casco, fundo, bico);
  const barra = new THREE.Group(); const u = { uP: { value: 0 } }; const b = S(new RoundedBoxGeometry(1.02, 2.2, 0.30, 8, 0.12).translate(0, 1.1, 0), M({ cor: COR.verde, k: 0.95, rug: 0.25, esp: 0.8, sss: 0.2, emis: COR.verde, emisK: 0.24, unis: u, decl: "uniform float uP;", extra: "em+=uEmis*uP*.25;" })); barra.add(b); barra.position.set(0, -1.1, 0.02); g.add(barra);
  return { g, u, nivel: (k: number) => { barra.scale.y = Math.max(0.02, k); } };
};
/** ondas de calor: fitas onduladas que sobem; uE = quanto já cresceu (0..1), uA = opacidade */
export const criaOndas = (n: number, passo: number, alt: number, raio: number) => {
  const u = { uE: { value: 0 }, uA: { value: 1 }, uT: { value: 0 }, uLa: { value: lin("#FFC79A", 1.05) } }; const gs: THREE.BufferGeometry[] = []; for (let i = 0; i < n; i++) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, k) => new THREE.Vector3((i - (n - 1) / 2) * passo, (k / 23) * alt * (1 - 0.22 * Math.abs(i - (n - 1) / 2)), 0))); gs.push(new THREE.TubeGeometry(c, 70, raio, 12)); }
  const m = new THREE.Mesh(une(gs), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `varying vec2 vUv;varying vec3 vN,vW;uniform float uT;void main(){vUv=uv;vec3 p=position;float a=smoothstep(0.,.3,uv.x);p.x+=a*.13*sin(p.y*4.6-uT*5.+position.x*2.);p.z+=a*.05*cos(p.y*4.6-uT*5.);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `precision highp float;varying vec2 vUv;varying vec3 vN,vW;uniform float uE,uA;uniform vec3 uLa;void main(){float nv=abs(dot(normalize(vN),normalize(cameraPosition-vW)));float a=smoothstep(0.,.12,vUv.x)*smoothstep(uE,uE-.22,vUv.x)*smoothstep(1.,.62,vUv.x);gl_FragColor=vec4(uLa*(.65+.7*nv),a*uA*(.45+.5*nv));}` })); m.frustumCulled = false; m.renderOrder = 32; return { m, u };
};
