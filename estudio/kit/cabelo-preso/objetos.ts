// Objetos do kit "cabelo-preso": relógio de mesa, lua com crateras, rótulo 3D em placa translúcida, selo laranja e trilho da linha do tempo.
import * as THREE from "three";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import letras from "./letras.json";
import { COR, RoundedBoxGeometry, T, extruda, grupo, lin, solido, une, vidroso } from "./base";

const fonte = new Font(letras as any);
/** linhas de texto 3D centralizadas; h = altura da letra maiúscula */
export const texto3D = (linhas: string[], h: number, prof: number, mat: THREE.ShaderMaterial, entre = 1.22) => { const g = new THREE.Group(); const cap = 0.70; let larg = 0; linhas.forEach((l, i) => { const t = new TextGeometry(l, { font: fonte, size: h / cap, depth: prof, curveSegments: 10, bevelEnabled: true, bevelThickness: prof * 0.35, bevelSize: h * 0.018, bevelSegments: 4 }); t.computeBoundingBox(); const b = t.boundingBox!; larg = Math.max(larg, b.max.x - b.min.x); t.translate(-(b.max.x + b.min.x) / 2, ((linhas.length - 1) / 2 - i) * h * entre - h / 2, 0); g.add(T(t, mat, false)); }); return { g, larg }; };

/** relógio de mesa: raio 1, dois sinos, pés; ponteiros giram em volta de z */
export const criaRelogio = () => {
  const g = new THREE.Group(); const met = () => solido({ cor: "#C9D3E6", metal: 0.75, rug: 0.18, esp: 1 }), az = () => solido({ cor: "#3C5FA8", k: 0.95, rug: 0.24, esp: 0.85 });
  const casca = ([[0.0001, -0.34], [0.72, -0.34], [0.94, -0.26], [1.02, -0.06], [1.02, 0.10], [0.98, 0.20], [0.90, 0.215], [0.865, 0.16], [0.86, 0.06]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)); g.add(T(new THREE.LatheGeometry(new THREE.SplineCurve(casca).getPoints(80), 90).rotateX(Math.PI / 2), az()));
  g.add(T(new THREE.CircleGeometry(0.88, 80).translate(0, 0, 0.07), solido({ cor: "#F2ECDD", k: 0.92, rug: 0.5, esp: 0.3, extra: "float ra=length(vO.xy);cor*=1.-.10*smoothstep(.70,.88,ra);float an=atan(vO.x,vO.y)/6.2832*12.;float f=abs(fract(an+.5)-.5)*ra*.5236;float q3=step(abs(fract(an/3.+.5)-.5),.10);float mk=smoothstep(.030,.020,f/(1.+q3*.7))*smoothstep(mix(.70,.62,q3)-.01,mix(.70,.62,q3)+.01,ra)*smoothstep(.81,.80,ra);cor=mix(cor,vec3(.035,.055,.13),mk);" })));
  g.add(T(new THREE.TorusGeometry(0.93, 0.055, 20, 90).translate(0, 0, 0.19), met()));
  const pon = (l: number, w: number, z: number, c: string) => { const s = new THREE.Shape(); s.moveTo(-w, -0.14); s.lineTo(w, -0.14); s.lineTo(w * 0.8, l - w * 2); s.quadraticCurveTo(0, l + w * 0.6, -w * 0.8, l - w * 2); s.closePath(); const m = T(extruda(s, 0.025, 0.012, 3), solido({ cor: c, rug: 0.3, esp: 0.7, extra: "em+=uCor*.1;" })); m.position.z = z; return m; };
  const hora = pon(0.44, 0.052, 0.115, "#16203C"), minu = pon(0.68, 0.036, 0.15, "#16203C"); const eixo = T(new THREE.SphereGeometry(0.075, 24, 16), met()); eixo.position.z = 0.17; g.add(hora, minu, eixo);
  for (const s of [-1, 1]) { const b = grupo(T(new THREE.SphereGeometry(0.40, 50, 24, 0, Math.PI * 2, 0, Math.PI * 0.46).scale(1, 0.78, 1), met()), T(new THREE.TorusGeometry(0.395, 0.03, 12, 60).rotateX(Math.PI / 2).translate(0, 0.035, 0), met()), T(new THREE.SphereGeometry(0.06, 20, 14).translate(0, 0.34, 0), az())); b.position.set(s * 0.60, 1.0, -0.06); b.rotation.z = -s * 0.55; g.add(b); const h = T(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 14), met()); h.position.set(s * 0.555, 0.94, -0.06); h.rotation.z = -s * 0.55; g.add(h); const p = T(new THREE.CapsuleGeometry(0.075, 0.34, 8, 18), az()); p.position.set(s * 0.64, -0.98, -0.02); p.rotation.z = s * 0.55; g.add(p); }
  const al = T(new THREE.TorusGeometry(0.24, 0.035, 14, 40, Math.PI), met()); al.position.set(0, 1.34, -0.06); g.add(al); const ma = T(new THREE.CapsuleGeometry(0.05, 0.18, 8, 14), met()); ma.position.set(0, 1.14, -0.06); g.add(ma);
  return { g, hora, minu, al };
};

/** lua cheia estilizada com crateras rasas; uB = brilho próprio */
export const criaLua = () => { const u = { uB: { value: 0.3 } }; const m = T(new THREE.SphereGeometry(1, 72, 54), solido({ cor: "#D9DEEA", k: 0.92, rug: 0.75, esp: 0.15, unis: u, decl: "uniform float uB;", extra: `float cr=0.,bo=0.;for(int i=0;i<16;i++){vec3 c=normalize(vec3(h12(vec2(float(i),1.)),h12(vec2(float(i),2.)),h12(vec2(float(i),3.)))-.5);float R=.10+.20*h12(vec2(float(i),4.));float d=acos(clamp(dot(normalize(vO),c),-1.,1.));cr=max(cr,smoothstep(R,R*.72,d));bo+=exp(-pow((d-R)/(R*.18),2.));}
cor*=1.-.26*cr-.10*vn(vO*3.);cor+=.06*min(bo,1.);em+=vec3(.86,.90,1.)*uB*(.30+.30*max(dot(n,v),0.))*(1.-.22*cr);` }), false); return { m, u }; };

/** rótulo 3D: placa de vidro com moldura e letras em relevo. Mede 1 unidade por px: escale com naTela() */
export const criaRotulo = (linhas: string[], h: number, padX: number, padY: number, est: "vidro" | "laranja") => {
  const g = new THREE.Group(), u = { uB: { value: 0 }, uLar: { value: 1 }, uMo: { value: lin("#A8D8F0") } }; const la = est === "laranja"; const tx = texto3D(linhas, h, h * 0.16, solido({ cor: la ? "#FFF6EA" : COR.branco, k: 1, rug: 0.3, esp: 0.6, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.34+.35*uB);" })); const W = tx.larg + 2 * padX, H = linhas.length * h * 1.22 - h * 0.22 + 2 * padY; u.uLar.value = W;
  if (la) { const c = new RoundedBoxGeometry(W, H, h * 0.36, 8, h * 0.17); const p = T(c, solido({ cor: COR.laranja, k: 0.98, rug: 0.3, esp: 0.7, unis: { ...u, uTa: { value: new THREE.Vector2(W / 2, H / 2) } }, decl: "uniform float uB;uniform vec2 uTa;", extra: "vec2 q=abs(vO.xy)-uTa+15.;float mo=smoothstep(3.2,1.8,abs(max(q.x,q.y)))*step(1.,vO.z);cor=mix(cor,vec3(1.,.82,.60),mo*.85);em+=uCor*(.20+.5*uB)+vec3(1.,.8,.5)*mo*.25;" })); p.position.z = -h * 0.17; g.add(p); }
  else { const p = T(new RoundedBoxGeometry(W, H, h * 0.26, 8, h * 0.12), vidroso({ cor: "#22356B", k: 0.9, rug: 0.12, esp: 0.9, unis: { ...u, uTa: { value: new THREE.Vector2(W / 2, H / 2) } }, decl: "uniform float uB,uLar;uniform vec2 uTa;uniform vec3 uMo;", extra: "vec2 q=abs(vO.xy)-uTa;float mo=smoothstep(9.,5.,abs(max(q.x,q.y)+9.));float va=exp(-pow((vO.x/uLar+vO.y/uLar*.5-mix(-1.,1.2,uB))/.10,2.));em+=uMo*(mo*.75+va*.40*step(.01,uB));" }, "mix(.80,.96,pow(1.-max(dot(n,v),0.),2.))+mo*.2"), false); p.position.z = -h * 0.14; p.renderOrder = 60; g.add(p); }
  for (const c of tx.g.children) (c as THREE.Mesh).renderOrder = 61; g.add(tx.g); return { g, u, W, H };
};
/** trilho da linha do tempo: barra com nós luminosos a cada passo */
export const criaTrilho = (n: number, passo: number) => { const u = { uX: { value: -99 }, uLa: { value: lin(COR.laranja) } }; const L: THREE.BufferGeometry[] = [new THREE.CapsuleGeometry(0.16, (n + 3) * passo, 10, 24).rotateZ(Math.PI / 2).translate(((n - 1) * passo) / 2, 0, 0)]; for (let i = 0; i < n; i++) L.push(new THREE.SphereGeometry(0.42, 34, 24).translate(i * passo, 0, 0)); return { m: T(une(L), solido({ cor: "#4C68B0", k: 0.95, rug: 0.25, esp: 0.8, unis: u, decl: "uniform float uX;uniform vec3 uLa;", extra: "float li=smoothstep(uX+.4,uX-.4,vO.x);cor=mix(cor,uLa,li*.85);em+=uLa*li*.45;" })), u }; };
