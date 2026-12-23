// Pano simulado (quadros-chave de tecido.py): interpola a simulação, aplica deformações do quadro (respiração, ajeitadas, folga de
// ar), recalcula normais e desenha: face de cima com pelos em camadas (coberta), face de baixo e a fatia do corte.
import * as THREE from "three";
import { G, LUZ, RUIDO, lin, mat, type OpMat } from "./luz";
import type { Pacote } from "./malhas";

const VERT_PELO = /* glsl */ `
attribute float camada;varying vec3 vP,vN;varying vec2 vU;varying float vH;uniform float uComp;
void main(){vH=camada;float h=camada;vec3 p=position+normal*(h*uComp)+vec3(.0,-.35,.25)*uComp*h*h*.6;vU=uv;vP=p;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FRAG_PELO = /* glsl */ `
precision highp float;varying vec3 vP,vN;varying vec2 vU;varying float vH;uniform vec3 uCor;uniform float uCorteX,uDens,uBrilho,uCalorP,uCalorT;
${RUIDO}${LUZ}
void main(){
  if(vP.x>uCorteX)discard;
  vec2 u=vU;float tufo=vn2(u*26.)*.6+vn2(u*61.)*.4;vec2 dir=vec2(vn2(u*9.)-.5,vn2(u*9.+7.)-.5);
  vec2 q=u*uDens+dir*vH*2.4+vec2(.5,.9)*vH*vH*1.1;vec2 i=floor(q),f=fract(q)-.5;vec2 r=h22(i);float d=length(f-(r-.5)*.45);
  float alt=.40+.60*h12(i+3.7);alt*=.62+.55*tufo;float raio=.52*(1.-vH/max(alt,.01))+.04;float px=max(fwidth(q.x)+fwidth(q.y),.02)*.5;
  float a=vH<.01?1.:clamp((raio-d)/px+.5,0.,1.)*step(vH,alt);if(a<.06)discard;
  vec3 n=normalize(vN);vec3 v=normalize(uCam-vP);vec3 n2=normalize(n+vec3(dir.x*.55+(r.x-.5)*.55,0.,dir.y*.55+(r.y-.5)*.55));
  float occ=mix(.30,1.18,pow(vH,.75));vec3 c=uCor*(.80+.42*tufo)*(.86+.28*r.y);
  vec3 o=ilumina(vP,n2,v,c,.75,.035,1.25+uBrilho*1.6,.28)*occ;
  float nv=1.-max(dot(n,v),0.);o+=uCor*uBrilho*vec3(1.1,1.2,1.3)*vH*vH*(.35+r.x)*.6;
  // calor do corpo visto através do tecido
  float m=smoothstep(.06,.30,vP.y)*exp(-pow((vP.x-.08)/.34,2.))*smoothstep(-.62,-.40,vP.z)*smoothstep(1.02,.70,vP.z);
  vec3 cq=mix(vec3(.95,.29,.07),vec3(.17,.42,.72),uCalorT);float mq=clamp(m*uCalorP*(.8+.4*vn(vP*7.+vec3(0,-uT*.7,0))),0.,1.);mq=smoothstep(.10,.78,mq);float lm=dot(o,vec3(.2126,.7152,.0722));o=mix(o,cq*(.62+1.7*lm)*(.55+.6*vH),mq*.90);
  gl_FragColor=vec4(o,a);}`;

export type OpPano = { cor: string; avesso: string; espessura: number; pelo?: number; camadas?: number; dens?: number; matCima?: OpMat };
export class Pano {
  grupo = new THREE.Group(); nx: number; nz: number; base: Float32Array; pos: Float32Array; nor: Float32Array;
  cima = new THREE.BufferGeometry(); baixo = new THREE.BufferGeometry(); malhaCima: THREE.Mesh; malhaBaixo: THREE.Mesh; pelo?: THREE.ShaderMaterial; matC?: THREE.ShaderMaterial; matB: THREE.ShaderMaterial;
  perfil: Float32Array; fatia: THREE.Mesh; esp: number; pc: Float32Array; nc: Float32Array; pb: Float32Array; nb: Float32Array;
  constructor(public pk: Pacote, public op: OpPano) {
    const [nx, nz] = Array.from(pk.grade.a); this.nx = nx; this.nz = nz; const n = nx * nz; this.esp = op.espessura;
    this.base = new Float32Array(n * 3); this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.pc = new Float32Array(n * 3); this.nc = this.nor; this.pb = new Float32Array(n * 3); this.nb = new Float32Array(n * 3);
    this.perfil = new Float32Array(n); const uv = new Float32Array(n * 2); const passo = 0.0175;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const b = Math.min(i, nx - 1 - i, j, nz - 1 - j) / 2.2; this.perfil[j * nx + i] = Math.sqrt(1 - Math.pow(1 - Math.min(1, b), 2)); uv[(j * nx + i) * 2] = i * passo; uv[(j * nx + i) * 2 + 1] = j * passo; }
    const a: number[] = [], b: number[] = [];
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const p = j * nx + i; const q = [p, p + nx, p + 1, p + 1, p + nx, p + nx + 1]; a.push(...q); b.push(q[0], q[2], q[1], q[3], q[5], q[4]); }
    const at = (x: Float32Array) => { const t = new THREE.BufferAttribute(x, 3); t.setUsage(THREE.DynamicDrawUsage); return t; };
    this.cima.setAttribute("position", at(this.pc)); this.cima.setAttribute("normal", at(this.nc)); this.cima.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); this.cima.setIndex(a);
    this.baixo.setAttribute("position", at(this.pb)); this.baixo.setAttribute("normal", at(this.nb)); this.baixo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); this.baixo.setIndex(b);
    if (op.pelo) {
      const N = op.camadas ?? 14; const ig = new THREE.InstancedBufferGeometry(); ig.index = this.cima.index; for (const k of ["position", "normal", "uv"]) ig.setAttribute(k, this.cima.attributes[k]);
      ig.setAttribute("camada", new THREE.InstancedBufferAttribute(new Float32Array(N).map((_, i) => i / (N - 1)), 1)); ig.instanceCount = N;
      this.pelo = new THREE.ShaderMaterial({ vertexShader: VERT_PELO, fragmentShader: FRAG_PELO, alphaToCoverage: true, uniforms: { ...G, uCor: { value: lin(op.cor) }, uComp: { value: op.pelo }, uDens: { value: op.dens ?? 210 }, uBrilho: { value: 0 }, uCalorP: { value: 0 }, uCalorT: { value: 0 } } });
      this.malhaCima = new THREE.Mesh(ig, this.pelo);
      const som = new THREE.Mesh(this.cima, new THREE.MeshBasicMaterial()); som.layers.set(1); som.frustumCulled = false; this.grupo.add(som);
    } else { this.matC = mat({ cor: op.cor, rug: 0.7, esp: 0.06, vel: 0.5, enr: 0.3, tipo: ["TECIDO", "CORTE"], ...(op.matCima ?? {}) }); this.malhaCima = new THREE.Mesh(this.cima, this.matC); this.malhaCima.layers.enable(1); }
    this.matB = mat({ cor: op.avesso, rug: 0.9, esp: 0.0, vel: op.pelo ? 0.08 : 0.3, enr: 0.2, tipo: ["TECIDO", "CORTE"] }); this.malhaBaixo = new THREE.Mesh(this.baixo, this.matB);
    this.malhaCima.frustumCulled = this.malhaBaixo.frustumCulled = false; this.grupo.add(this.malhaCima, this.malhaBaixo);
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", at(new Float32Array(nz * 5 * 3))); fg.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nz * 5 * 3).map((_, i) => (i % 3 === 0 ? 1 : 0)), 3));
    const cf = new Float32Array(nz * 15); const cs = [lin("#4C93B8"), lin("#CFE0EC"), lin("#E8F0F7"), lin("#CFE0EC"), lin("#4C93B8")]; for (let j = 0; j < nz; j++) cs.forEach((c, k) => { const e = [c.r, c.g, c.b].map((x) => Math.pow(x, 1 / 2.2)); cf.set(e, (j * 5 + k) * 3); });
    fg.setAttribute("cor", new THREE.BufferAttribute(cf, 3)); const fi: number[] = []; for (let j = 0; j < nz - 1; j++) for (let k = 0; k < 4; k++) { const p = j * 5 + k; fi.push(p, p + 1, p + 5, p + 1, p + 6, p + 5); } fg.setIndex(fi);
    this.fatia = new THREE.Mesh(fg, mat({ tipo: ["VCOR"], rug: 0.8, esp: 0.03, enr: 0.4, lado: THREE.DoubleSide, preen: 0.55 })); this.fatia.frustumCulled = false; this.fatia.visible = false; this.grupo.add(this.fatia);
  }
  /** posição base: quadro fracionário q (em quadros de vídeo) da sequência seq, Catmull-Rom entre as chaves de 3 em 3 */
  chave(seq: string, q: number) {
    const s = this.pk[seq]; const n = this.nx * this.nz * 3; const a = s.a as Int16Array;
    if (s.s.length === 2) { for (let i = 0; i < n; i++) this.base[i] = a[i] * 1e-4; return; }
    const K = s.s[0]; const t = Math.min(K - 1, Math.max(0, q / 3)); const k = Math.min(K - 2, Math.floor(t)); const u = t - k; const o = (j: number) => Math.min(K - 1, Math.max(0, j)) * n;
    const [o0, o1, o2, o3] = [o(k - 1), o(k), o(k + 1), o(k + 2)]; const w0 = ((-u + 2) * u - 1) * u * 0.5, w1 = ((3 * u - 5) * u * u + 2) * 0.5, w2 = ((-3 * u + 4) * u + 1) * u * 0.5, w3 = (u - 1) * u * u * 0.5;
    for (let i = 0; i < n; i++) this.base[i] = (a[o0 + i] * w0 + a[o1 + i] * w1 + a[o2 + i] * w2 + a[o3 + i] * w3) * 1e-4;
  }
  /** aplica a deformação do quadro, recalcula normais e sobe os buffers */
  atualiza(def?: (p: number[], x: number, y: number, z: number, i: number) => void) {
    const { nx, nz, base, pos, nor, pc, pb, nb, perfil, esp } = this; const n = nx * nz; const t = [0, 0, 0];
    for (let i = 0; i < n; i++) { t[0] = base[i * 3]; t[1] = base[i * 3 + 1]; t[2] = base[i * 3 + 2]; if (def) def(t, t[0], t[1], t[2], i); pos[i * 3] = t[0]; pos[i * 3 + 1] = t[1]; pos[i * 3 + 2] = t[2]; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const c = j * nx + i, l = (i > 0 ? c - 1 : c) * 3, r = (i < nx - 1 ? c + 1 : c) * 3, u = (j > 0 ? c - nx : c) * 3, d = (j < nz - 1 ? c + nx : c) * 3;
      const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2], bx = pos[d] - pos[u], by = pos[d + 1] - pos[u + 1], bz = pos[d + 2] - pos[u + 2];
      let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax; const m = 1 / (Math.hypot(x, y, z) + 1e-12); x *= m; y *= m; z *= m; const k = c * 3;
      nor[k] = x; nor[k + 1] = y; nor[k + 2] = z; nb[k] = -x; nb[k + 1] = -y; nb[k + 2] = -z; const e = perfil[c] * esp;
      pc[k] = pos[k] + x * e; pc[k + 1] = pos[k + 1] + y * e; pc[k + 2] = pos[k + 2] + z * e; pb[k] = pos[k] - x * e * 0.6; pb[k + 1] = pos[k + 1] - y * e * 0.6; pb[k + 2] = pos[k + 2] - z * e * 0.6;
    }
    for (const g of [this.cima, this.baixo]) { g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; }
  }
  /** curva (z, y) do pano no plano x = xc, uma amostra por linha */
  curva(xc: number) {
    const out: [number, number][] = [];
    for (let j = 0; j < this.nz; j++) for (let i = this.nx - 2; i >= 0; i--) { const a = (j * this.nx + i) * 3; const xa = this.pos[a], xb = this.pos[a + 3]; if ((xa - xc) * (xb - xc) <= 0 && xa !== xb) { const u = (xc - xa) / (xb - xa); out.push([this.pos[a + 2] + (this.pos[a + 5] - this.pos[a + 2]) * u, this.pos[a + 1] + (this.pos[a + 4] - this.pos[a + 1]) * u]); break; } if (i === 0) out.push(out.length ? out[out.length - 1] : [0, 0]); }
    return out;
  }
  corta(xc: number, visivel: boolean, esp = 0.021) {
    this.fatia.visible = visivel; const c = this.curva(xc); if (!visivel) return c;
    const p = this.fatia.geometry.attributes.position as THREE.BufferAttribute; const a = p.array as Float32Array;
    for (let j = 0; j < this.nz; j++) {
      const u = c[Math.max(0, j - 1)], d = c[Math.min(this.nz - 1, j + 1)]; let tz = d[0] - u[0], ty = d[1] - u[1]; const m = Math.hypot(tz, ty) + 1e-9; tz /= m; ty /= m; const b = Math.min(1, Math.min(j, this.nz - 1 - j) / 2); const e = esp * Math.sqrt(1 - (1 - b) * (1 - b));
      [-0.75, -0.55, 0, 0.75, 1].forEach((k, i) => { const o = (j * 5 + i) * 3; a[o] = xc + 0.001; a[o + 1] = c[j][1] + tz * e * k; a[o + 2] = c[j][0] - ty * e * k; });
    }
    p.needsUpdate = true; return c;
  }
}
