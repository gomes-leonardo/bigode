// Peças pequenas do kit "cabelo-molhado": gotas, névoa/vapor, vírus, micro-organismos, escamas, lua, termômetro, X, relógio,
// calendário de papel e secador. Todas entram e saem por escala ou deslize calculados no quadro.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { G, LUZ, RUIDO, VERT, comSombra, lin, solido } from "../braço/luz";
import { rng } from "../oleo/base";
import { COR } from "./tubos";

const une = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map((g) => { const k = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(k.attributes)) if (!["position", "normal", "uv"].includes(a)) k.deleteAttribute(a); return k; }))!;
const em = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return g; };

/** instâncias com posição, eixo e escala por quadro */
export class Inst {
  m: THREE.InstancedMesh; n = 0; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private P = new THREE.Vector3(); private S = new THREE.Vector3(); private Y = new THREE.Vector3(0, 1, 0); private D = new THREE.Vector3(); private E = new THREE.Euler();
  constructor(g: THREE.BufferGeometry, mat: THREE.Material, public max: number, sombra = false) { this.m = new THREE.InstancedMesh(g, mat, max); this.m.frustumCulled = false; if (sombra) comSombra(this.m); }
  zera() { this.n = 0; }
  /** eixo y local aponta para d */
  poe(x: number, y: number, z: number, sx: number, sy: number, sz: number, d?: [number, number, number], eu?: [number, number, number]) { if (this.n >= this.max || sx < 1e-4) return; if (d) this.Q.setFromUnitVectors(this.Y, this.D.set(...d).normalize()); else if (eu) this.Q.setFromEuler(this.E.set(...eu)); else this.Q.identity(); this.M.compose(this.P.set(x, y, z), this.Q, this.S.set(sx, sy, sz)); this.m.setMatrixAt(this.n++, this.M); }
  sobe() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; }
}
const PRE = { transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
/** gota d'água: corpo translúcido azul-claro, cáustica do lado oposto à luz, brilho nítido e borda clara */
export const matGota = (o: { a?: number; k?: number } = {}) => new THREE.ShaderMaterial({ ...PRE, uniforms: { ...G, uAg: { value: lin(COR.agua) }, uA: { value: o.a ?? 0.34 }, uK: { value: o.k ?? 1 }, uBr: { value: 0 } }, vertexShader: VERT, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uAg;uniform float uA,uK,uBr;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float fr=pow(1.-nv,2.6);
  float ca=pow(clamp(dot(n,-normalize(uKeyDir-v*dot(uKeyDir,v)))*.5+.5,0.,1.),3.5)*smoothstep(.02,.5,nv);vec3 h=normalize(uKeyDir+v),h2=normalize(uFrenteDir+v),h3=normalize(uRimDir+v);float fx=faixaFx(vP);
  vec3 lz=uKeyCor*(1.+fx)+uCeu;vec3 c=uAg*lz*(.10+.95*ca+.55*fr)*uK;vec3 r=reflect(-v,n);c+=mix(uChao,uCeu*2.5+uFrente,smoothstep(-.1,.9,r.y))*(.08+.8*fr);
  float a=clamp(uA+.62*fr+.45*ca,0.,1.);c*=a;c+=lz*(smoothstep(.965,.985,dot(n,h))*1.5+pow(max(dot(n,h),0.),40.)*.25)*(1.+uBr)+uFrente*2.*smoothstep(.985,.995,dot(n,h2))+uRim*pow(max(dot(n,h3),0.),60.)*.9+uAg*uBr*(.25+.9*fr)*.6;gl_FragColor=vec4(c,a);}` });
export const geoGota = () => new THREE.SphereGeometry(1, 28, 20);

/** névoa macia em pontos (vapor, ar morno, umidade no ar) */
export class Nevoa {
  p: THREE.Points; n = 0; pos: Float32Array; dado: Float32Array; u;
  constructor(public max: number, cor: string, adit = false, ordem = 40) { const g = new THREE.BufferGeometry(); this.pos = new Float32Array(max * 3); this.dado = new Float32Array(max * 3); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("d", new THREE.BufferAttribute(this.dado, 3)); this.u = { uPx: { value: 1 }, uCor: { value: lin(cor) }, uT: G.uT };
    this.p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: adit ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: this.u, vertexShader: "attribute vec3 d;varying vec3 vD;uniform float uPx;void main(){vD=d;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=min(d.x*uPx*projectionMatrix[1][1]/-v.z,1000.);gl_Position=projectionMatrix*v;}", fragmentShader: `precision highp float;varying vec3 vD;uniform vec3 uCor;uniform float uT;${RUIDO}void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float s=vn(vec3(q*1.6+vD.z*9.,vD.z*20.+uT*.35))*.65+vn(vec3(q*3.4-vD.z*5.,uT*.5+vD.z*7.))*.35;float a=smoothstep(1.,.15,r)*smoothstep(.22,.78,s);gl_FragColor=vec4(uCor,a*vD.y);}` })); this.p.frustumCulled = false; this.p.renderOrder = ordem; }
  zera() { this.n = 0; }
  poe(x: number, y: number, z: number, t: number, a: number, sem: number) { if (this.n >= this.max || a <= 0.002) return; this.pos.set([x, y, z], this.n * 3); this.dado.set([t, a, sem], this.n * 3); this.n++; }
  sobe(h: number) { const g = this.p.geometry; (g.attributes.position as THREE.BufferAttribute).needsUpdate = true; (g.attributes.d as THREE.BufferAttribute).needsUpdate = true; g.setDrawRange(0, this.n); this.u.uPx.value = h / 2; this.p.visible = this.n > 0; }
}

export const geoVirus = () => { const l: THREE.BufferGeometry[] = [new THREE.SphereGeometry(1, 40, 28)]; const N = 26; for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; const d = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); for (const g of [new THREE.CylinderGeometry(0.055, 0.10, 0.34, 10).translate(0, 1.12, 0), new THREE.SphereGeometry(0.125, 12, 10).translate(0, 1.31, 0)]) l.push(g.applyQuaternion(q)); } return une(l); };
export const matVirus = () => solido({ cor: COR.lilas, rug: 0.45, esp: 0.5, sss: 0.25, extra: "cor*=.86+.24*vn(vO*3.);" });
/** micro-organismo estilizado: bolinha com um brotinho */
export const geoMicro = () => { const g = une([new THREE.SphereGeometry(1, 30, 22).scale(1, 1.12, 1), new THREE.SphereGeometry(0.55, 24, 18).translate(0.28, 1.28, 0.1)]); return g; };
export const matMicro = () => solido({ cor: COR.micro, k: 1.05, rug: 0.35, esp: 0.65, sss: 0.3, extra: "cor=mix(cor,cor*1.35,smoothstep(.35,.0,length(vO-vec3(-.3,.45,.75))));cor*=.88+.2*vn(vO*2.5);float nb=pow(1.-max(dot(n,v),0.),2.2);em+=vec3(.30,.24,.42)*nb*.5;" });
/** escama clara: lasca fina e curva de contorno irregular */
export const geoEscama = () => { const N = 14, p: number[] = [], id: number[] = []; const R = rng(77); const ra = Array.from({ length: N }, () => 0.72 + 0.4 * R()); for (const lado of [0, 1]) { const o = p.length / 3; p.push(0, 0.10 - lado * 0.05, 0); for (const k of [0.55, 1]) for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832, r = ra[i] * k; p.push(r * Math.cos(a), 0.10 * (1 - k * k * 1.6) - lado * 0.05 * (1 - k * 0.8) + 0.05 * Math.sin(a * 2) * k, r * Math.sin(a) * 0.8); } for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = o + 1 + i, b = o + 1 + j, c = a + N, d = b + N; const f = [o, b, a, a, b, c, b, d, c]; if (lado) f.reverse(); id.push(...f); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(id); g.computeVertexNormals(); return g; };
export const matEscama = () => solido({ cor: COR.escama, k: 0.95, rug: 0.6, esp: 0.25, sss: 0.15, lado: THREE.DoubleSide, extra: "cor*=.90+.16*vn(vO*4.);" });

const pele3 = (o: Parameters<typeof solido>[0]) => solido(o);
/** lua crescente estilizada com crateras rasas e brilho próprio */
export const criaLua = () => {
  const s = new THREE.Shape(); s.absarc(0, 0, 1, 0.95, 5.33, false); s.absarc(0.62, 0, 0.815, 4.99, 1.29, true); const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.17, bevelSize: 0.13, bevelSegments: 10, curveSegments: 60 }); g.translate(0.15, 0, -0.08);
  const m = new THREE.Mesh(g, pele3({ cor: "#E9EDF8", rug: 0.5, esp: 0.3, sss: 0.1, emis: "#8FA6DE", emisK: 0.30, extra: "float cr=smoothstep(.62,.72,vn(vec3(vO.xy*4.,2.)));cor*=1.-.14*cr;" })); const gr = new THREE.Group(); gr.add(m);
  const h = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 1 } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "precision highp float;varying vec2 vUv;uniform float uK;void main(){float r=length(vUv);gl_FragColor=vec4(vec3(.16,.24,.52)*pow(max(1.-r,0.),2.6)*uK,1.);}" })); h.position.z = -0.4; h.renderOrder = 5; gr.add(h); return gr;
};
/** termômetro clínico estilizado (branco-pérola, coluna prateada) e X coral em dois traços */
export const criaTermometro = () => {
  const g = new THREE.Group(); const corpo = new RoundedBoxGeometry(0.62, 2.5, 0.40, 8, 0.19); const c = new THREE.Mesh(corpo, pele3({ cor: "#E4EAF6", rug: 0.25, esp: 0.8 })); c.position.y = 0.55; const ponta = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.95, 12, 28), pele3({ cor: "#AEB9CF", rug: 0.18, esp: 1, metal: 0.8 })); ponta.position.y = -1.05;
  const vis = new THREE.Mesh(new RoundedBoxGeometry(0.40, 0.98, 0.10, 6, 0.045), pele3({ cor: "#33425F", rug: 0.2, esp: 0.9 })); vis.position.set(0, 0.88, 0.17); const col = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.66, 0.08, 6, 0.035), pele3({ cor: "#DDE6F5", rug: 0.2, esp: 0.8, emis: "#9FB2D8", emisK: 0.5 })); col.position.set(0, 0.80, 0.21); const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.09, 32).rotateX(Math.PI / 2), pele3({ cor: "#8B9BC0", rug: 0.3, esp: 0.7 })); bt.position.set(0, 0.0, 0.21); g.add(c, ponta, vis, col, bt); return { g, col };
};
export const criaX = () => { const mt = () => pele3({ cor: COR.coral, k: 1.15, rug: 0.35, esp: 0.6, sss: 0.2, emis: COR.coral, emisK: 0.18 }); const g = new THREE.Group(); const br = [0.78, -0.78].map((r) => { const e = new THREE.Group(); e.rotation.z = r; const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 3.0, 12, 28).translate(0, 1.67, 0), mt()); const h = new THREE.Group(); h.add(k); h.position.y = -1.67; e.add(h); g.add(e); return h; }); return { g, poe: (a: number, b: number) => { [a, b].forEach((t, i) => { const q = Math.max(1e-3, t); br[i].scale.set(Math.min(1, q * 2.5), q, Math.min(1, q * 2.5)); br[i].visible = t > 0.002; }); } }; };
export const criaRelogio = () => {
  const g = new THREE.Group(); const aro = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 20, 72), pele3({ cor: "#5D73A8", rug: 0.25, esp: 0.9 })); const face = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.12, 64).rotateX(Math.PI / 2), pele3({ cor: "#E8EDF8", rug: 0.55, esp: 0.25 })); const tr: THREE.BufferGeometry[] = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; tr.push(em(new RoundedBoxGeometry(i % 3 ? 0.045 : 0.075, i % 3 ? 0.12 : 0.18, 0.05, 2, 0.015), Math.sin(a) * 0.78, Math.cos(a) * 0.78, 0.08, 0, 0, -a)); } const mk = pele3({ cor: "#26345C", rug: 0.4, esp: 0.4 }); const marc = new THREE.Mesh(une(tr), mk);
  const pon = (l: number, w: number, z: number) => { const k = new THREE.Mesh(new RoundedBoxGeometry(w, l, 0.06, 4, 0.028).translate(0, l * 0.42, z), mk); g.add(k); return k; }; const h = pon(0.50, 0.12, 0.12), m = pon(0.74, 0.085, 0.17); const pin = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 14), mk); pin.position.z = 0.19; g.add(aro, face, marc, pin); return { g, hora: (t: number) => { h.rotation.z = -t; m.rotation.z = -t * 12; } };
};
/** calendário de mesa em papel: folha com grade sem números, espiral e base; uMar = quantas noites já marcadas (contínuo) */
export const criaCalendario = () => {
  const g = new THREE.Group(); const W = 3.3, H = 3.5; const u = { uMar: { value: 0 } }; const geo = new THREE.PlaneGeometry(W, H, 40, 40); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / H + 0.5, x = p.getX(i) / W; p.setZ(i, 0.10 * (1 - y) ** 2 * (0.6 + 1.2 * (x + 0.5) ** 2) + 0.055); } geo.computeVertexNormals();
  const folha = new THREE.Mesh(geo, solido({ cor: "#F3F1EC", k: 0.9, rug: 0.8, esp: 0.1, lado: THREE.DoubleSide, unis: u, decl: `uniform float uMar;float rb(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}`, extra: `vec2 p=vec2(vUv.x-.5,vUv.y)*vec2(${W.toFixed(1)},${H.toFixed(1)});float w=.012;cor*=.97+.05*vn(vec3(p*22.,1.));
    float cb=smoothstep(w,-w,rb(p-vec2(0.,${(H - 0.47).toFixed(2)}),vec2(1.48,.24),.08));cor=mix(cor,vec3(.055,.085,.19),cb);float li=smoothstep(w,-w,rb(p-vec2(0.,${(H - 0.47).toFixed(2)}),vec2(.62,.045),.045));cor=mix(cor,vec3(.62,.70,.88),li);
    vec2 q=(p-vec2(-1.47,.20))/vec2(.42,.51);vec2 ci=floor(q);if(ci.x>=0.&&ci.x<7.&&ci.y>=0.&&ci.y<5.){vec2 f=(fract(q)-.5)*vec2(.42,.51);float d=rb(f,vec2(.185,.225),.05);cor=mix(cor,vec3(.60,.655,.76),smoothstep(w*1.2,0.,abs(d)-.004)*.75);float id=(4.-ci.y)*7.+ci.x;float k=clamp(uMar-id,0.,1.);cor=mix(cor,vec3(.42,.53,.80),smoothstep(w,-w,d)*k*.42);
      float s=.150*(k<1.?k*(1.+.5*sin(k*3.1416)):1.);if(k>.01){float a=length(f)-s,b=length(f-vec2(.48,.26)*s)-s*.80;float lua=max(a,-b);cor=mix(cor,vec3(.045,.075,.21),smoothstep(w*.8,-w*.8,lua));}}` })); comSombra(folha); g.add(folha);
  const pilha = comSombra(new THREE.Mesh(new RoundedBoxGeometry(W + 0.02, H + 0.02, 0.08, 3, 0.02), solido({ cor: "#DAD8D2", rug: 0.9, esp: 0.05, extra: "cor*=.9+.12*sin(vO.z*300.);" }))); g.add(pilha); const base = comSombra(new THREE.Mesh(new RoundedBoxGeometry(W + 0.25, H + 0.30, 0.10, 4, 0.05), solido({ cor: "#33477C", rug: 0.5, esp: 0.4 }))); base.position.set(0, -0.02, -0.10); g.add(base);
  const pe = comSombra(new THREE.Mesh(new RoundedBoxGeometry(W + 0.25, H + 0.1, 0.10, 4, 0.05).translate(0, -H / 2, 0), solido({ cor: "#2A3B6A", rug: 0.6, esp: 0.3 }))); pe.position.set(0, H / 2 + 0.08, -0.12); pe.rotation.x = 0.42; g.add(pe);
  const an: THREE.BufferGeometry[] = []; for (let i = 0; i < 15; i++) an.push(em(new THREE.TorusGeometry(0.13, 0.024, 10, 28), -W / 2 + 0.22 + (i * (W - 0.44)) / 14, H / 2 + 0.03, -0.03, 0, Math.PI / 2 + 0.12, 0)); g.add(comSombra(new THREE.Mesh(une(an), solido({ cor: "#C9D3E6", rug: 0.15, esp: 1, metal: 0.8 })))); return { g, u, H };
};
/** secador: corpo, bico, grade traseira, cabo e botões; o bico aponta para -x */
export const criaSecador = () => {
  const g = new THREE.Group(); const L = (pt: [number, number][], n = 72) => new THREE.LatheGeometry(new THREE.SplineCurve(pt.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(90), n).rotateZ(Math.PI / 2); const perola = () => solido({ cor: "#C4CFE4", rug: 0.22, esp: 0.9, lado: THREE.DoubleSide }), esc = () => solido({ cor: "#31406B", rug: 0.35, esp: 0.7, lado: THREE.DoubleSide });
  const ad = (geo: THREE.BufferGeometry, m: THREE.Material) => { const k = comSombra(new THREE.Mesh(geo, m)); g.add(k); return k; };
  ad(L([[0.60, 1.55], [0.63, 1.45], [0.66, 1.1], [0.76, 0.5], [0.90, -0.2], [0.98, -0.75], [0.95, -1.15], [0.80, -1.42], [0.62, -1.50]]), perola()); // corpo (y vira -x)
  ad(L([[0.50, 2.62], [0.545, 2.60], [0.56, 2.45], [0.60, 1.9], [0.665, 1.5], [0.67, 1.38]]), esc()); ad(new THREE.TorusGeometry(0.665, 0.045, 16, 72).rotateY(Math.PI / 2).translate(-1.42, 0, 0), solido({ cor: "#E4EAF6", rug: 0.12, esp: 1, metal: 0.85 }));
  ad(new THREE.CylinderGeometry(0.50, 0.50, 0.05, 48).rotateZ(Math.PI / 2).translate(-2.40, 0, 0), solido({ cor: "#1A2340", rug: 0.6, esp: 0.2, emis: "#FF9A4A", emisK: 0.16, extra: "vec2 q=vO.yz*9.;cor*=.5+.9*smoothstep(.35,.5,max(abs(fract(q.x)-.5),abs(fract(q.y)-.5)));" }));
  ad(new THREE.SphereGeometry(0.64, 48, 24).scale(0.28, 1, 1).translate(1.46, 0, 0), solido({ cor: "#26335A", rug: 0.5, esp: 0.4, extra: "float r=length(vO.yz);cor*=.45+.9*smoothstep(.3,.5,abs(fract(r*9.)-.5));" }));
  const cabo = new THREE.CatmullRomCurve3([[0.55, -0.55, 0], [0.62, -1.3, 0], [0.74, -2.1, 0], [0.92, -3.0, 0]].map((q) => new THREE.Vector3(...(q as [number, number, number])))); const cg = new THREE.TubeGeometry(cabo, 60, 0.40, 36); const P = cg.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) * 0.80); cg.computeVertexNormals(); ad(cg, perola()); ad(new THREE.SphereGeometry(0.40, 36, 20).scale(1, 0.55, 0.8).rotateZ(0.2).translate(0.92, -3.0, 0), esc());
  ad(em(new RoundedBoxGeometry(0.16, 0.52, 0.30, 5, 0.06), 0.255, -1.52, 0, 0, 0, 0.13), esc()); ad(em(new RoundedBoxGeometry(0.14, 0.30, 0.26, 5, 0.05), 0.37, -2.02, 0, 0, 0, 0.14), solido({ cor: "#E4EAF6", rug: 0.3, esp: 0.7 })); return g;
};
