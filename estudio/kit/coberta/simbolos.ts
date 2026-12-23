// Elementos estilizados: cérebro translúcido com luzes, coração, feixe menta, linhas de respiração, Zzz, termômetro, bolsa de ar
// morno, check e partículas. Todos entram e saem crescendo/deslizando; nada depende de quadros anteriores.
import * as THREE from "three";
import { G, RUIDO, lin, mat } from "./luz";
import { bola, caixaR, cil, geoDe, torno, tubo, une, type Pacote } from "./malhas";

export const MENTA = lin("#7FE0C0"), LARANJA = lin("#F08A4B"), AZUL = lin("#7FB3E0"), CORAL = lin("#E0605A");
const VS = "varying vec3 vN,vP,vO;varying vec2 vU;void main(){vO=position;vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}";
const cam = G.uCam;
/** sólido luminoso macio (menta, coral, laranja): volume próprio, sem depender da luz do quarto */
export const matBrilho = (cor: THREE.Color, op: { alfa?: number; prof?: boolean; forca?: number } = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: op.prof !== false, depthTest: op.prof !== false, uniforms: { uCor: { value: cor.clone() }, uAl: { value: op.alfa ?? 1 }, uF: { value: op.forca ?? 1 }, uCam: cam }, vertexShader: VS,
  fragmentShader: "precision highp float;varying vec3 vN,vP;uniform vec3 uCor,uCam;uniform float uAl,uF;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float d=dot(n,normalize(vec3(-.35,.8,.45)))*.5+.5;float f=pow(1.-max(dot(n,v),0.),3.);float s=pow(max(dot(n,normalize(v+vec3(-.35,.8,.45))),0.),50.);gl_FragColor=vec4(uCor*uF*(.42+.75*d)+uCor*f*.5+vec3(.7)*s*.55,uAl);}" });

/** partículas/luzes macias aditivas com posição, tamanho, cor e força por quadro */
export class Luzes {
  p: THREE.Points; n = 0; pos: Float32Array; cor: Float32Array; tam: Float32Array;
  constructor(public max: number, prof = true, ordem = 20) {
    const g = new THREE.BufferGeometry(); this.pos = new Float32Array(max * 3); this.cor = new Float32Array(max * 3); this.tam = new Float32Array(max); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("c", new THREE.BufferAttribute(this.cor, 3)); g.setAttribute("t", new THREE.BufferAttribute(this.tam, 1));
    this.p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: prof, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 1 } }, vertexShader: "attribute vec3 c;attribute float t;varying vec3 vC;uniform float uPx;void main(){vC=c;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=min(t*uPx*projectionMatrix[1][1]/-v.z,900.);gl_Position=projectionMatrix*v;}", fragmentShader: "precision highp float;varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=pow(1.-r,2.)*.55+smoothstep(.20,.05,r)*.8;gl_FragColor=vec4(vC*a,1.);}" }));
    this.p.frustumCulled = false; this.p.renderOrder = ordem;
  }
  zera() { this.n = 0; }
  poe(x: number, y: number, z: number, t: number, c: THREE.Color, k: number) { if (this.n >= this.max || t <= 0 || k <= 0) return; const i = this.n++; this.pos.set([x, y, z], i * 3); this.cor.set([c.r * k, c.g * k, c.b * k], i * 3); this.tam[i] = t; }
  sobe(h: number) { const g = this.p.geometry; for (const k of ["position", "c", "t"]) (g.attributes[k] as THREE.BufferAttribute).needsUpdate = true; g.setDrawRange(0, this.n); (this.p.material as THREE.ShaderMaterial).uniforms.uPx.value = h / 2; }
}

export const criaCerebro = (ob: Pacote) => {
  const g = new THREE.Group(); const geo = geoDe(ob, "cer"); const u = { uCam: cam, uCalma: { value: 0 }, uPis: { value: 0 }, uT: G.uT };
  const f = (frente: boolean) => new THREE.ShaderMaterial({ transparent: true, depthWrite: frente, side: frente ? THREE.FrontSide : THREE.BackSide, uniforms: u, vertexShader: VS,
    fragmentShader: `precision highp float;varying vec3 vN,vP,vO;uniform vec3 uCam;uniform float uCalma,uPis,uT;${RUIDO}void main(){vec3 n=normalize(vN)*${frente ? "1." : "-1."},v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float fr=pow(1.-nv,1.7);vec3 a=vec3(.155,.41,.71);
    float s=pow(max(dot(n,normalize(v+vec3(-.4,.9,.3))),0.),42.);float d=dot(n,vec3(-.35,.85,.35))*.5+.5;float in_=.5+.5*vn(vO*26.+vec3(0,uT*mix(1.6,.4,uCalma),0));vec3 m=mix(vec3(.55,.80,1.2),vec3(.21,.75,.53),uCalma*.75);
    vec3 c=a*(.30+.75*d)+a*fr*1.5+m*in_*uPis*.32*(1.-fr)+vec3(.9)*s*.6;gl_FragColor=vec4(c,${frente ? "mix(.60,.97,fr)" : ".85"});}` });
  const a = new THREE.Mesh(geo, f(false)), b = new THREE.Mesh(geo, f(true)); a.renderOrder = 8; b.renderOrder = 10; g.add(a, b);
  const pts: [number, number, number, number][] = []; let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  while (pts.length < 26) { const p = [(r() - 0.5) * 0.17, (r() - 0.45) * 0.11, (r() - 0.5) * 0.13] as const; if ((p[0] / 0.085) ** 2 + ((p[1] - 0.012) / 0.055) ** 2 + (p[2] / 0.066) ** 2 < 1) pts.push([...p, r()]); }
  return { g, u, pts };
};
export const criaCoracao = (ob: Pacote) => { const m = matBrilho(CORAL, { prof: false, forca: 1.25 }); const k = new THREE.Mesh(geoDe(ob, "cor"), m); m.depthWrite = false; m.side = THREE.FrontSide; k.renderOrder = 30; return { k, m }; };

/** feixe menta: sobe do peito à cabeça (uAte = 0..1) */
export const criaFeixe = (pts: [number, number, number][]) => {
  const f = (r: number, forca: number, halo: boolean) => { const g = tubo(pts, r, 80, 14); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uAte: { value: 0 }, uT: G.uT, uCam: cam, uK: { value: 1 } }, vertexShader: VS, fragmentShader: `precision highp float;varying vec3 vN,vP;varying vec2 vU;uniform vec3 uCam;uniform float uAte,uT,uK;void main(){float nv=max(dot(normalize(vN),normalize(uCam-vP)),0.);float m=smoothstep(uAte,uAte-.06,vU.x)*smoothstep(0.,.03,vU.x);float p=.65+.5*sin(vU.x*30.-uT*7.);float c=smoothstep(.10,.0,abs(vU.x-uAte+.05))*step(uAte,.995);gl_FragColor=vec4(vec3(.21,.75,.53)*(p+c*2.)*m*uK*${forca.toFixed(2)}*${halo ? "pow(nv,2.6)" : "(.5+.8*nv)"},1.);}` })); m.renderOrder = halo ? 26 : 27; return m; };
  const g = new THREE.Group(); const a = f(0.055, 0.42, true), b = f(0.0095, 1.5, false); g.add(a, b); return { g, ate: (t: number, k = 1) => { for (const m of [a, b]) { (m.material as THREE.ShaderMaterial).uniforms.uAte.value = t * 1.06; (m.material as THREE.ShaderMaterial).uniforms.uK.value = k; } g.visible = t > 0.001 && k > 0.001; } };
};
/** fita de linha macia atualizada por quadro (linhas de respiração) */
export class Linha {
  m: THREE.Mesh; mat: THREE.ShaderMaterial; N = 40;
  constructor(cor: THREE.Color, public r: number) { const g = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(1, 0, 0)), this.N, r, 8); this.mat = matBrilho(cor, { alfa: 1, prof: false, forca: 1.2 }); this.m = new THREE.Mesh(g, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 28; }
  poe(fn: (u: number) => [number, number, number], raio: (u: number) => number) { const a = this.m.geometry.attributes.position.array as Float32Array, nn = this.m.geometry.attributes.normal.array as Float32Array; const t = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), up = new THREE.Vector3(0.7, 0.5, 0.5);
    for (let i = 0; i <= this.N; i++) { const p = fn(i / this.N), q = fn(Math.min(1, i / this.N + 0.01)), o = fn(Math.max(0, i / this.N - 0.01)); t.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(); b.crossVectors(t, up).normalize(); c.crossVectors(t, b); const r = raio(i / this.N) * this.r; for (let k = 0; k <= 8; k++) { const w = (k / 8) * Math.PI * 2; const j = (i * 9 + k) * 3; for (let e = 0; e < 3; e++) { const n = b.getComponent(e) * Math.cos(w) + c.getComponent(e) * Math.sin(w); nn[j + e] = n; a[j + e] = p[e] + n * r; } } }
    this.m.geometry.attributes.position.needsUpdate = true; this.m.geometry.attributes.normal.needsUpdate = true; }
}
export const criaZ = () => { const w = 0.03; const g = une([caixaR([0, 0.075, 0], [0.13, w, w], 0.012), caixaR([0, -0.075, 0], [0.13, w, w], 0.012), (() => { const d = caixaR([0, 0, 0], [0.185, w, w * 0.98], 0.012); d.rotateZ(0.86); return d; })()]); const m = new THREE.Mesh(g, matBrilho(MENTA, { forca: 1.05 })); m.renderOrder = 31; return m; };
export const criaCheck = () => { const g = une([tubo([[-0.085, 0.005, 0], [-0.055, -0.028, 0], [-0.025, -0.06, 0]], 0.021, 20, 14), tubo([[-0.025, -0.06, 0], [0.035, 0.015, 0], [0.10, 0.09, 0]], 0.021, 24, 14), bola([-0.085, 0.005, 0], 0.021), bola([-0.025, -0.06, 0], 0.021), bola([0.10, 0.09, 0], 0.021)]); const m = new THREE.Mesh(g, matBrilho(MENTA, { forca: 1.1 })); m.renderOrder = 32; const aro = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 14, 64), matBrilho(MENTA, { forca: 1.0 })); aro.renderOrder = 32; const gr = new THREE.Group(); gr.add(m, aro); return gr; };
export const criaTermometro = () => {
  const g = new THREE.Group(); const R = 0.05, H = 0.62, B = 0.092; const perf: [number, number][] = []; for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + (i / 18) * (Math.PI / 2 + Math.acos(R / B)); perf.push([Math.cos(a) * B, Math.sin(a) * B]); } for (let i = 0; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); perf.push([Math.cos(a) * R, H + Math.sin(a) * R]); }
  const vidro = new THREE.Mesh(torno(perf, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCam: cam }, vertexShader: VS, fragmentShader: "precision highp float;varying vec3 vN,vP;uniform vec3 uCam;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float f=pow(1.-max(dot(n,v),0.),2.2);float s=pow(max(dot(n,normalize(v+vec3(-.6,.5,.4))),0.),60.);gl_FragColor=vec4(vec3(.55,.70,1.)*(.25+f*.9)+vec3(1.6)*s,.13+.75*f+s);}" })); vidro.renderOrder = 14;
  const u = { uCor: { value: new THREE.Color() }, uCam: cam }; const mL = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: "precision highp float;varying vec3 vN,vP;uniform vec3 uCor,uCam;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float d=dot(n,vec3(-.4,.6,.6))*.5+.5;float s=pow(max(dot(n,normalize(v+vec3(-.5,.6,.4))),0.),40.);gl_FragColor=vec4(uCor*(.55+.8*d)+vec3(.8)*s*.5,1.);}" });
  const bu = new THREE.Mesh(new THREE.SphereGeometry(0.070, 32, 24), mL); const col = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 24).translate(0, 0.5, 0), mL); const tp = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 12), mL); g.add(bu, col, tp, vidro);
  const mr = une(Array.from({ length: 9 }, (_, i) => caixaR([0.072, 0.13 + i * 0.058, 0], [i % 2 ? 0.026 : 0.044, 0.009, 0.012], 0.004))); const risc = new THREE.Mesh(mr, mat({ cor: "#DCE4F6", rug: 0.5, preen: 0.8 })); g.add(risc);
  return { g, nivel: (t: number) => { const h = 0.05 + (H - 0.06) * t; col.scale.y = h; tp.position.y = h; u.uCor.value.copy(AZUL).lerp(LARANJA, Math.min(1, Math.max(0, (t - 0.28) / 0.5))).multiplyScalar(1.25); } };
};
/** bolsa de ar morno: preenchimento translúcido entre o colchão e a curva da coberta, no plano do corte */
export const criaBolsa = (nz: number) => {
  const g = new THREE.BufferGeometry(); const L = 14; const p = new Float32Array(nz * L * 3), uv = new Float32Array(nz * L * 2); for (let j = 0; j < nz; j++) for (let k = 0; k < L; k++) { uv[(j * L + k) * 2] = j / (nz - 1); uv[(j * L + k) * 2 + 1] = k / (L - 1); } const id: number[] = []; for (let j = 0; j < nz - 1; j++) for (let k = 0; k < L - 1; k++) { const o = j * L + k; id.push(o, o + 1, o + L, o + 1, o + L + 1, o + L); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nz * L * 3), 3)); g.setIndex(id);
  const u = { uK: { value: 0 }, uT: G.uT, uH: { value: 0 } }; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: VS,
    fragmentShader: `precision highp float;varying vec3 vP;varying vec2 vU;uniform float uK,uT,uH;${RUIDO}void main(){float n=vn(vec3(vP.z*7.,vP.y*9.-uT*.9,uT*.5))*.6+vn(vec3(vP.z*15.,vP.y*18.-uT*1.3,3.))*.4;float cx=smoothstep(.0,.05,vU.x)*smoothstep(1.,.78,vU.x);float t=smoothstep(uH+.25,uH-.05,vU.y);float b=pow(vU.y,3.)*.8;vec3 c=mix(vec3(.80,.17,.035),vec3(1.05,.34,.085),n*.8+b*.5);gl_FragColor=vec4(c*(.75+.75*n+b*.5),clamp((.40+.45*n+.30*b)*cx*t*uK,0.,.92));}` }));
  m.frustumCulled = false; m.renderOrder = 6;
  return { m, u, poe: (x: number, c: [number, number][], base: number, folga: number) => { for (let j = 0; j < nz; j++) for (let k = 0; k < L; k++) { const o = (j * L + k) * 3; p[o] = x; p[o + 1] = base + (Math.max(base + 0.004, c[j][1] - folga) - base) * (k / (L - 1)); p[o + 2] = c[j][0]; } g.attributes.position.needsUpdate = true; } };
};
void cil;
