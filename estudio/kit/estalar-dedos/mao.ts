// Mão escultural em porcelana quente: malha com pesos, 15 juntas articuladas na placa de vídeo, anéis translúcidos nas juntas, contorno
// âmbar, avermelhado estilizado dos nós e modo raio-X (vidro com ossos marfim por dentro). A direita é a esquerda espelhada.
import * as THREE from "three";
import { COR, G, Inst, PRE, type Pacote, T, comSombra, geoDe, lin, sm, solido, v3 } from "./base";

/** pose = 5 dedos (polegar primeiro) x [flexão da base, do meio, da ponta, abertura lateral, giro axial opcional (oposição do polegar)], em graus, somados ao repouso */
export type Pose = number[][];
export const REPOUSO: Pose = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
/** palma aberta, dedos quase retos */
export const ABERTA: Pose = [[-6, -8, -6, -6], [-12, -14, -14, -5], [-14, -15, -14, 0], [-13, -14, -13, 4], [-12, -12, -12, 9]];
export const mixPose = (a: Pose, b: Pose, t: number): Pose => a.map((d, i) => [0, 1, 2, 3, 4].map((k) => (d[k] ?? 0) + ((b[i][k] ?? 0) - (d[k] ?? 0)) * t));
export const soma = (a: Pose, i: number, d: number[]): Pose => a.map((x, k) => (k === i ? x.map((y, j) => y + (d[j] ?? 0)) : x));

const SKIN = /* glsl */ `attribute vec4 ossos;attribute vec4 pesos;attribute vec3 marca;uniform mat4 uB[16];uniform float uInfla;varying vec3 vP,vN,vO,vM;varying vec2 vUv;
void main(){mat4 b=uB[int(ossos.x+.5)]*pesos.x+uB[int(ossos.y+.5)]*pesos.y+uB[int(ossos.z+.5)]*pesos.z+uB[int(ossos.w+.5)]*pesos.w;
vec3 n=normalize(mat3(b)*normal);vec4 q=b*vec4(position,1.);q.xyz+=n*uInfla;vO=position;vM=marca;vUv=vec2(0.);vec4 w=modelMatrix*q;vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const geoMao = (pk: Pacote, n = "mao") => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pk[n + "_p"].a, 3)); g.setAttribute("normal", new THREE.BufferAttribute(pk[n + "_n"].a, 3, true)); g.setAttribute("marca", new THREE.BufferAttribute(pk[n + "_c"].a, 3, true)); g.setAttribute("ossos", new THREE.BufferAttribute(pk[n + "_b"].a, 4)); g.setAttribute("pesos", new THREE.BufferAttribute(pk[n + "_w"].a, 4, true)); g.setIndex(new THREE.BufferAttribute(pk[n + "_i"].a, 1)); return g; };

let geoFal: THREE.BufferGeometry | null = null;
export class Mao {
  g = new THREE.Group(); B = Array.from({ length: 16 }, () => new THREE.Matrix4()); J: THREE.Vector3[][] = []; E: THREE.Vector3[][] = []; D: THREE.Vector3[][] = [];
  u = { uB: { value: this.B }, uInfla: { value: 0 }, uNo: { value: 0 }, uCon: { value: 0 }, uRx: { value: 0 }, uSau: { value: 0 }, uVar: { value: new THREE.Vector2(-9, 0) }, uAm: { value: lin(COR.ambar) }, uMe: { value: lin(COR.menta) }, uLa: { value: lin("#E2553A") } };
  pele: THREE.Mesh; casca: THREE.Mesh; aneis: Inst; uA = { uK: { value: 1 }, uVer: { value: 0 } }; ossos: Inst; uO = { uK: { value: 1 }, uSau: this.u.uSau, uVar: this.u.uVar, uMe: this.u.uMe }; esferas: Inst;
  constructor(pk: Pacote, geo: THREE.BufferGeometry, public direita = false) {
    const le = (k: string, i: number) => { const a = pk[k].a as Float32Array; return v3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); };
    for (let i = 0; i < 5; i++) { this.J.push([0, 1, 2, 3].map((j) => le("jun_p", i * 4 + j))); this.E.push([0, 1, 2].map((j) => le("jun_e", i * 3 + j))); this.D.push([0, 1, 2].map((j) => le("jun_d", i * 3 + j))); }
    const m = solido({ cor: COR.pele, k: 0.90, rug: 0.40, esp: 0.42, sss: 0.55, unis: this.u, decl: "varying vec3 vM;uniform float uNo,uCon,uRx;uniform vec3 uAm,uLa;", extra: `if(uRx>.995)discard;vec3 vm=clamp(vM,0.,1.);cor=mix(cor,cor*vec3(1.05,.93,.90),vm.x*.45);cor=mix(cor,cor*vec3(1.08,1.03,1.02)+.03,vm.y);rug=mix(rug,.20,vm.y);esp=mix(esp,.7,vm.y);
cor=mix(cor,uLa,vm.x*uNo*.62);em+=uLa*vm.x*uNo*.16;em+=cor*.045;float fc=pow(clamp(1.-dot(n,v),0.,1.),2.4);em+=uAm*uCon*(1.9*fc+.05);` });
    // no raio-X a porcelana se dissolve em vidro sem salto: alfa cai por igual
    Object.assign(m, PRE); m.transparent = true; m.vertexShader = SKIN; m.fragmentShader = m.fragmentShader.replace("gl_FragColor=vec4(c+em,1.);", "float al=1.-uRx;vec3 fi=c+em;float so=fi.r+fi.g+fi.b;fi=so>=0.?min(fi,vec3(4.)):cor*.6;gl_FragColor=vec4(fi*al,al);");
    this.pele = new THREE.Mesh(geo, m); this.pele.renderOrder = 6; comSombra(this.pele);
    // vidro do raio-X: borda clara, miolo quase transparente
    const vx = new THREE.ShaderMaterial({ ...PRE, depthWrite: false, uniforms: { ...G, ...this.u, uGl: { value: lin("#7FB2F0") } }, vertexShader: SKIN, fragmentShader: `precision highp float;varying vec3 vP,vN,vO,vM;uniform vec3 uGl,uCam,uKeyDir,uMe,uAm;uniform float uRx,uSau,uCon;uniform vec2 uVar;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float f=pow(1.-nv,1.9);float s=pow(max(dot(n,normalize(uKeyDir+v)),0.),60.);float va=exp(-pow((vP.y-uVar.x)/.55,2.))*uVar.y;
vec3 c=uGl*(.20+1.0*f)+vec3(.8,.9,1.)*s*.5+uMe*(vM.x*uSau*.30+va*(.45+.8*f))+uAm*uCon*f*.9;float a=clamp(.13+.75*f+.4*s+va*.28,0.,1.)*uRx;gl_FragColor=vec4(c*a,a*.80);}` });
    this.casca = new THREE.Mesh(geo, vx); this.casca.renderOrder = 14; this.casca.frustumCulled = false;
    this.aneis = new Inst(new THREE.TorusGeometry(1, 0.105, 16, 56), new THREE.ShaderMaterial({ ...PRE, depthWrite: false, uniforms: { ...G, ...this.uA, uC: { value: lin("#A9DCF4") }, uV: { value: lin(COR.laranja) } }, vertexShader: "varying vec3 vP,vN;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vP=w.xyz;vN=mat3(m)*normal;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "precision highp float;varying vec3 vP,vN;uniform vec3 uC,uV,uCam,uKeyDir;uniform float uK,uVer;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float f=pow(1.-max(dot(n,v),0.),1.6);float s=pow(max(dot(n,normalize(uKeyDir+v)),0.),40.);vec3 c=mix(uC,uV,uVer);float a=clamp(.52+.45*f+.6*s,0.,1.)*min(uK,1.);gl_FragColor=vec4((c*(.50+.75*f)*(.6+.7*uK)+vec3(1.)*s*.7)*a,a*.95);}" }), 14); this.aneis.m.renderOrder = 16;
    geoFal ??= geoDe(pk, "fal"); const mo = solido({ cor: COR.marfim, k: 0.98, rug: 0.42, esp: 0.4, sss: 0.25, unis: this.uO, decl: "uniform float uK,uSau;uniform vec2 uVar;uniform vec3 uMe;", extra: "em+=cor*.16;float pt=smoothstep(.12,.0,vO.y)+smoothstep(.82,.96,vO.y);em+=uMe*pt*uSau*.55;em+=uMe*exp(-pow((vP.y-uVar.x)/.5,2.))*uVar.y*.55;" });
    this.ossos = new Inst(geoFal, mo, 30, true); this.ossos.m.renderOrder = 3;
    this.esferas = new Inst(new THREE.SphereGeometry(1, 30, 22), solido({ cor: COR.menta, k: 0.95, rug: 0.25, esp: 0.8, emis: COR.menta, emisK: 0.55 }), 16); this.esferas.m.renderOrder = 4;
    this.g.add(this.pele, this.casca, this.aneis.m, this.ossos.m, this.esferas.m); if (direita) this.g.scale.x = -1; this.poe(REPOUSO); this.limpa();
  }
  /** escala uniforme mantendo o espelho da mão direita */
  esc(k: number) { this.g.scale.set(this.direita ? -k : k, k, k); return this; }
  limpa() { this.u.uNo.value = this.u.uCon.value = this.u.uRx.value = this.u.uSau.value = 0; this.u.uVar.value.set(-99, 0); this.casca.visible = false; this.pele.visible = true; this.aneis.m.visible = false; this.ossos.m.visible = false; this.esferas.m.visible = false; }
  /** estica[i][j] = quanto a junta j do dedo i se abre ao longo do osso */
  poe(p: Pose, estica: Record<string, number> = {}) {
    const M = new THREE.Matrix4(), R = new THREE.Matrix4(), t = v3(); this.B[0].identity();
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const k = 1 + i * 3 + j, pai = j ? this.B[k - 1] : this.B[0]; const o = this.J[i][j]; const d = this.J[i][j + 1].clone().sub(o).normalize().multiplyScalar(estica[`${i}${j}`] ?? 0);
      M.makeRotationAxis(this.E[i][j], (p[i][j] * Math.PI) / 180); if (j === 0) { M.premultiply(R.makeRotationAxis(this.D[i][0], (-p[i][3] * Math.PI) / 180)); if (p[i][4]) M.multiply(R.makeRotationAxis(this.J[i][1].clone().sub(this.J[i][0]).normalize(), (p[i][4] * Math.PI) / 180)); } t.copy(o).applyMatrix4(M); M.setPosition(o.x - t.x + d.x, o.y - t.y + d.y, o.z - t.z + d.z); this.B[k].multiplyMatrices(pai, M); }
  }
  /** junta (i, j) no espaço local da mão, já posada (j = 3 é a ponta) */
  jun(i: number, j: number) { return this.J[i][j].clone().applyMatrix4(this.B[1 + i * 3 + Math.min(j, 2)]); }
  /** direções posadas da falange j: ao longo do osso, eixo de flexão e dorso */
  eixos(i: number, j: number) { const B = this.B[1 + i * 3 + j]; const d = this.J[i][j + 1].clone().sub(this.J[i][j]).normalize().transformDirection(B); return { d, e: this.E[i][j].clone().transformDirection(B), n: this.D[i][j].clone().transformDirection(B) }; }
  mundo(p: THREE.Vector3) { this.g.updateMatrixWorld(); return p.clone().applyMatrix4(this.g.matrixWorld); }
  /** anéis translúcidos em todas as juntas dos dedos; k(i, j) = 0..1 */
  poeAneis(k: (i: number, j: number) => number, brilho = 1) { const A = this.aneis; A.zera(); for (let i = 0; i < 5; i++) for (let j = i ? 0 : 1; j < 3; j++) { const q = k(i, j); if (q < 0.01) continue; const p = this.jun(i, j), a = this.eixos(i, Math.max(0, j - 1)).d, b = this.eixos(i, j).d; if (j === 0) a.copy(b); const d = a.add(b).normalize(); const r = (j === 0 ? 0.92 : j === 1 ? 0.75 : 0.64) * (i === 0 ? 1.08 : i === 4 ? 0.86 : 1) * q; const Q = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), d); const e = new THREE.Euler().setFromQuaternion(Q); A.poe(p.x, p.y, p.z, r, r, r, undefined, [e.x, e.y, e.z]); } A.sobe(); this.uA.uK.value = brilho; }
  /** raio-X: k = 0 porcelana .. 1 vidro com ossos */
  raioX(k: number, sau = 0) {
    this.u.uRx.value = k; this.u.uSau.value = sau; this.casca.visible = k > 0.003; this.pele.visible = k < 0.995; const O = this.ossos; O.zera(); const S = this.esferas; S.zera(); if (k > 0.02) { const liga = (a: THREE.Vector3, b: THREE.Vector3, g: number) => { const d = b.clone().sub(a), l = d.length(); const u = d.multiplyScalar(1 / l); O.poe(a.x + u.x * 0.05 * l, a.y + u.y * 0.05 * l, a.z + u.z * 0.05 * l, g, l * 0.90, g, [u.x, u.y, u.z]); };
      for (let i = 0; i < 5; i++) { const L = [0.92, 0.95, 0.98, 0.95, 0.90][i]; for (let j = 0; j < 3; j++) { const a = this.jun(i, j); let b = this.jun(i, j + 1); if (j === 2) b = a.clone().lerp(b, 0.92); liga(a, b, (2.25 - 0.38 * j) * L); } if (i) liga(v3([0, -0.62, -0.05, 0.42, 0.92][i], 1.35, 0.05), this.jun(i, 0), 2.55 * L); }
      if (sau > 0.01) for (let i = 0; i < 5; i++) for (let j = i ? 0 : 1; j < 3; j++) { const p = this.jun(i, j); const r = 0.17 * sau; S.poe(p.x, p.y, p.z, r * 1.25, r, r * 1.25); } } O.sobe(); S.sobe(); }
}
/** carpo do raio-X: oito ossinhos lisos */
export const criaCarpo = () => { const L: [number, number, number, number][] = [[-0.95, 0.95, 0.1, 0.42], [-0.38, 0.98, 0, 0.36], [0.16, 0.95, 0, 0.40], [0.72, 0.90, 0.02, 0.38], [-0.72, 0.30, 0.05, 0.44], [-0.06, 0.26, 0, 0.42], [0.55, 0.28, 0.02, 0.38], [-1.35, 1.45, 0.25, 0.32]]; const I = new Inst(new THREE.SphereGeometry(1, 30, 22), solido({ cor: COR.marfim, k: 0.98, rug: 0.42, esp: 0.4, sss: 0.25, extra: "em+=cor*.16;" }), 8, true); L.forEach(([x, y, z, r], i) => I.poe(x, y, z, r * 1.12, r * 0.98, r * 0.85, undefined, [0, 0, i])); I.sobe(); I.m.renderOrder = 3; return I; };
void sm; void T;
/** anel do estalo: toro âmbar luminoso com ondas concêntricas no plano dele */
export const criaEstalo = (n = 3) => {
  const g = new THREE.Group(); const u = { uK: { value: 1 } }; const m = T(new THREE.TorusGeometry(1, 0.085, 24, 110), solido({ cor: COR.ambar, k: 1.0, rug: 0.22, esp: 0.8, unis: u, decl: "uniform float uK;", extra: "em+=uCor*vec3(1.10,.95,.75)*uK*(.55+.5*pow(1.-max(dot(n,v),0.),1.6));" }), false); m.renderOrder = 17; g.add(m);
  const geo = new THREE.TorusGeometry(1, 0.026, 12, 120); const L = Array.from({ length: n }, () => { const w = { uA: { value: 0 }, uC: { value: lin(COR.ambar, 1.5) } }; const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...PRE, depthWrite: false, uniforms: w, vertexShader: "varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: "precision highp float;varying vec3 vN,vW;uniform vec3 uC;uniform float uA;void main(){float nv=abs(dot(normalize(vN),normalize(cameraPosition-vW)));float a=uA*(.35+.65*nv);gl_FragColor=vec4(uC*a,min(a*1.05,1.));}" })); o.renderOrder = 18; o.frustumCulled = false; g.add(o); return { o, w }; });
  /** r = raio do anel; k = brilho; onda(i) = progresso 0..1 de cada onda */
  const poe = (p: THREE.Vector3, d: THREE.Vector3, r: number, k: number, onda: (i: number) => number, abre = 2.6, forca = 0.8) => { g.visible = r > 0.01; g.position.copy(p); g.quaternion.setFromUnitVectors(v3(0, 0, 1), d); m.scale.setScalar(Math.max(r, 1e-3)); u.uK.value = k; L.forEach(({ o, w }, i) => { const q = onda(i); o.visible = q > 0 && q < 1; const e = 1 - (1 - Math.min(1, Math.max(0, q))) ** 1.7; o.scale.setScalar(r * (1.05 + abre * e)); w.uA.value = forca * Math.min(1, q * 8) * (1 - Math.max(0, q)) ** 1.3; }); };
  return { g, m, u, poe };
};
