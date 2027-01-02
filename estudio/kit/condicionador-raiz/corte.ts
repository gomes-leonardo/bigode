// Corte limpo do couro cabeludo (S03 e S04) e superfície macro com o fio ampliado (S02): bloco de pele em camadas, folículos, glândulas
// sebáceas amarelo-douradas com ducto, película de óleo que sobe pelo fio e a manga de creme que forma a segunda camada por cima.
// 1 unidade ~ 0,2 mm; o fio tem raio 0,42. Tudo liso e estilizado.
import * as THREE from "three";
import { COR, Inst, Malha, RUIDO, T, extruda, lin, matCreme, matOleo, sm, solido, une, vidroso } from "./base";
import { Manga } from "./creme";
import { criaCuticula as cuticulaCrua } from "../cabelo-molhado/tubos";
import { alisa } from "./pontas";
import { lerp, rng, ruido3 } from "../oleo/base";

const criaCuticula = (...a: Parameters<typeof cuticulaCrua>) => alisa(cuticulaCrua(...a));
export const PROF = 8.8, RF = 0.42, XS = [-5.6, 0, 5.6];
/** raio do canal na profundidade t (0 boca .. 1 fundo) */
export const canal = (t: number) => (1.12 - 0.42 * sm(0, 0.10, t) + 0.10 * sm(0.3, 0.6, t) + 0.42 * Math.exp(-(((t - 0.86) / 0.13) ** 2))) * Math.sqrt(Math.max(0, 1 - Math.max(0, t) ** 16));
const GL_CANAL = "float canal(float t){float e=(t-.86)/.13;return (1.12-.42*smoothstep(0.,.10,t)+.10*smoothstep(.3,.6,t)+.42*exp(-e*e))*sqrt(max(0.,1.-pow(max(t,0.),16.)));}";
/** glândula: bolsa de gomos lisos (união macia de esferas vista do centro) */
export const geoGlandula = (sem: number, n = 11, seg = 64) => {
  const R = rng(sem); const L: [THREE.Vector3, number][] = []; for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + R() * 0.5; L.push([new THREE.Vector3(r * Math.cos(a), y * 1.12, r * Math.sin(a) * 0.85).multiplyScalar(0.56), 0.44 + 0.08 * R()]); }
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)); const p = g.attributes.position as THREE.BufferAttribute, d = new THREE.Vector3(); const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let s = 0, mx = 0, seg2 = 0; for (const [q, r] of L) { const b = q.dot(d), de = r * r - q.lengthSq() + b * b; const v = de > 0 ? b + Math.sqrt(de) : 0.2; s += Math.exp(v * 15); if (v > mx) { seg2 = mx; mx = v; } else if (v > seg2) seg2 = v; } const r = Math.log(s) / 15; p.setXYZ(i, d.x * r, d.y * r, d.z * r); c[i * 3] = Math.min(1, (mx - seg2) * 5); }
  g.computeVertexNormals(); g.setAttribute("cor", new THREE.BufferAttribute(c, 3)); return g;
};
export const matGlandula = (u: Record<string, THREE.IUniform>) => { const m = solido({ cor: COR.glandula, k: 0.92, rug: 0.22, esp: 0.75, sss: 0.35, unis: u, decl: "varying vec3 vC;uniform float uB;", extra: "cor*=mix(vec3(.72,.56,.40),vec3(1.05,1.02,.95),smoothstep(0.,.75,vC.r));cor*=.95+.10*vn(vO*4.);em+=uCor*(.06+.35*uB);" }); m.defines = { VCOR: 1 }; return m; };

const rabo = (o: number[]) => o;
void rabo;
export class Corte {
  g = new THREE.Group(); fios; gl: THREE.Group[] = []; oleo: Manga[] = []; creme: Manga[] = []; gotas: Inst; poca: Inst; cu;
  u = { uB: { value: 0 }, uGl: { value: Array.from({ length: 4 }, () => new THREE.Vector4(99, 99, 1, 0)) } }; uO = { uBr: { value: 0 } }; uC = { uBr: { value: 0 } };
  /** glândulas: x, y, escala, lado do ducto, fio */
  GL: [number, number, number, number, number][] = [[-2.02, -3.35, 1.20, 1, 1], [2.10, -3.05, 1.12, -1, 1], [-7.55, -3.15, 1.08, 1, 0], [7.60, -3.40, 1.14, -1, 2]];
  constructor() {
    const W = 11.5, ALT = 13.5, FU = 9, c = 0.8; const s = new THREE.Shape(); s.moveTo(-W + c, -ALT); s.lineTo(W - c, -ALT); s.quadraticCurveTo(W, -ALT, W, -ALT + c); s.lineTo(W, -c); s.quadraticCurveTo(W, 0, W - c, 0); s.lineTo(-W + c, 0); s.quadraticCurveTo(-W, 0, -W, -c); s.lineTo(-W, -ALT + c); s.quadraticCurveTo(-W, -ALT, -W + c, -ALT);
    const geo = extruda(s, FU - 0.3, 0.15, 5, 10); geo.translate(0, 0, -FU / 2);
    this.g.add(T(geo, solido({ cor: COR.derme, k: 0.92, rug: 0.5, esp: 0.32, sss: 0.45, unis: { ...this.u, uPe: { value: lin(COR.couro, 1.0) }, uGo: { value: lin(COR.gordura, 0.95) } }, decl: `uniform vec3 uPe,uGo;uniform vec4 uGl[4];${GL_CANAL}`, extra: `
float face=smoothstep(.55,.9,vN.z);float yy=vO.y+.20*sin(vO.x*.7)+.10*sin(vO.x*1.9+1.);float ep=smoothstep(-1.10,-.98,yy);float fu=smoothstep(-9.7,-10.5,yy+.5*sin(vO.x*.6));vec3 de=uCor*(.92+.14*vn(vec3(vO.xy*1.1,1.)))*(1.+.045*sin(vO.y*2.6+2.*vn(vO*.7)));
vec2 g=vO.xy*.48;vec2 id=floor(g);float md=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(float(a),float(b));vec2 r=h22(id+o);md=min(md,length(fract(g)-o-r*.7-.15));}vec3 gor=uGo*(1.08-.40*smoothstep(.15,.75,md));
vec3 cf=mix(de,gor,fu);cf=mix(cf,uPe*1.04,ep);cf*=1.-.20*smoothstep(.12,.0,abs(yy+1.04));cor=mix(uPe,cf,face);float per=9.;
for(int i=0;i<3;i++){float x=vO.x-float(i-1)*5.6;float t=-vO.y/${PROF.toFixed(2)};float r=canal(clamp(t,0.,1.));if(t>-.05&&t<1.&&x*x+vO.z*vO.z*1.5<r*r)discard;if(t<1.03)per=min(per,max(abs(x)-r,0.));}
float og=9.;for(int i=0;i<4;i++){vec2 q=vO.xy-uGl[i].xy;og=min(og,length(q*vec2(1.,.90))-uGl[i].z*.92);}cor*=1.-.34*exp(-per*2.4)*face;cor*=1.-.42*exp(-max(og,0.)*3.2)*face;` })));
    // parede do folículo: meia-casca marfim atrás do fio e aro liso na face do corte
    const N = 70, F = (t: number, e: number) => Math.max(0, canal(t) - e); const sh = new THREE.Shape(); const E = 0.17, b = 1 - 0.20 / PROF;
    for (let i = 0; i <= N; i++) { const t = 1 - (1 - i / N) ** 2; i ? sh.lineTo(F(t, 0), -t * PROF) : sh.moveTo(F(t, 0), -0.02); } for (let i = N; i >= 0; i--) { const t = 1 - (1 - i / N) ** 2; sh.lineTo(-F(t, 0), -t * PROF - 0.02); } for (let i = 0; i <= N; i++) { const t = (i / N) * b; sh.lineTo(-F(t, E), -t * PROF - 0.02); } for (let i = N; i >= 0; i--) { const t = (i / N) * b; sh.lineTo(F(t, E), -t * PROF - 0.02); }
    const aro = extruda(sh, 0.16, 0.05, 4, 12); const L: THREE.Vector2[] = [new THREE.Vector2(canal(0) + 0.22, 0.03)]; for (let i = 0; i <= 60; i++) { const t = (i / 60) * b; L.push(new THREE.Vector2(Math.max(1e-3, F(t, E * 0.8)), -t * PROF)); } const fun = new THREE.LatheGeometry(L, 44, Math.PI / 2 - 0.12, Math.PI + 0.24);
    const mA = solido({ cor: "#F0DDBB", k: 0.90, rug: 0.28, esp: 0.6, sss: 0.3, extra: "em+=cor*.04;" }), mF = solido({ cor: "#E8C79C", k: 0.95, rug: 0.45, esp: 0.35, sss: 0.3, lado: THREE.DoubleSide, extra: "cor*=mix(.62,1.,smoothstep(-1.0,-.05,vO.z));em+=cor*.10;" });
    const P = ([[0.001, -0.62], [0.36, -0.60], [0.70, -0.38], [0.82, 0.02], [0.72, 0.50], [0.52, 1.0], [0.43, 1.6], [0.001, 1.62]] as [number, number][]).map((p) => new THREE.Vector2(p[0], p[1])); const bul = new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(50), 40); const mB = solido({ cor: COR.cabelo, k: 1.35, rug: 0.3, esp: 0.6, sss: 0.25, extra: "cor=mix(cor,cor*1.8,smoothstep(.2,-.5,vO.y)*.6);" });
    for (const x of XS) { const a = T(aro, mA), f = T(fun, mF), k = T(bul, mB); a.position.x = f.position.x = k.position.x = x; k.position.y = -PROF * 0.885; this.g.add(a, f, k); }
    // glândulas com ducto até o canal
    this.GL.forEach(([x, y, e, lado, fio], i) => { const G0 = new THREE.Group(); G0.position.set(x, y, 0.05); const cu = matGlandula(this.u); const m = T(geoGlandula(30 + i, 11), cu); m.scale.setScalar(e); const alvo = XS[fio] - lado * 0.0 - x; const c3 = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(alvo * 0.28, 0.95 * e, 0.02), new THREE.Vector3(alvo * 0.52, 1.28 * e, 0), new THREE.Vector3(alvo - Math.sign(alvo) * 0.60, 1.60 * e, -0.02)]); const du = T(new THREE.TubeGeometry(c3, 40, 0.24, 20), solido({ cor: COR.glandula, k: 0.95, rug: 0.25, esp: 0.7, sss: 0.3, unis: this.u, decl: "uniform float uB;", extra: "cor*=.90;em+=uCor*(.06+.35*uB);" })); G0.add(m, du); this.g.add(G0); this.gl.push(G0); });
    // fios: 3 no corte + 7 atrás
    this.cu = criaCuticula(10, 260, 40, 27, { ref: new THREE.Vector3(0, 0, 1) }); this.cu.u.uF.value = 0.85; this.cu.u.uMol.value = 0.45; this.cu.u.uBorda.value = 0.02; (this.cu.u.uCorP.value as THREE.Color).copy(lin("#654A3B", 0.85)); this.fios = this.cu.m; this.g.add(this.fios);
    for (let i = 0; i < 3; i++) { this.oleo.push(new Manga(120, 44, vidroso({ cor: COR.oleo, k: 1.0, rug: 0.07, esp: 1.0, sss: 0.2, lado: THREE.DoubleSide, unis: this.uO, decl: "uniform float uBr;", extra: "em+=uCor*(.14+.30*uBr);" }, "mix(.74,1.,pow(1.-max(dot(n,v),0.),1.4))"))); this.creme.push(new Manga(150, 48, matCreme({ unis: this.uC, decl: "uniform float uBr;", extra: "em+=vec3(.9,.95,1.)*uBr*.05;" }))); this.g.add(this.oleo[i].M.m, this.creme[i].M.m); this.oleo[i].M.m.renderOrder = 6; }
    this.gotas = new Inst(new THREE.SphereGeometry(1, 30, 22), matOleo(), 40, true); this.poca = new Inst(new THREE.TorusGeometry(0.80, 0.24, 18, 48).rotateX(Math.PI / 2), matOleo(), 10, true); this.g.add(this.gotas.m, this.poca.m);
    const boca = new Inst(geoBoca(), matBoca(), 12, true); for (const [x, z] of TRAS) boca.poe(x, 0.02, z, 1, 1, 1); boca.sobe(); this.g.add(boca.m);
  }
  /** eixo do fio i na altura y (curva leve e balanço b) */
  eixo(i: number, y: number, b: number, o: number[]) { const h = Math.max(0, y) / 18, tr = i > 2 ? TRAS[i - 3] : null; const k = i > 2 ? 1.6 * Math.sin(i * 2.3) : [-1.0, 0.35, 1.2][i]; o[0] = (tr ? tr[0] : XS[i]) + (k * h * h + b * h * h * 1.6) * 1; o[1] = y; o[2] = (tr ? tr[1] : -0.02) - 0.9 * h * h * (i > 2 ? 1 : 0.5); }
  /** glB = tamanho das glândulas 0..1; oy = altura do topo do óleo; cy = altura da borda do creme (99 = fora); gros = espessura extra; bal = balanço */
  poe(f: number, a: { gl: (i: number) => number; oy: number; flu: number; cy: number; gros: number; bal: number }) {
    const o = [0, 0, 0]; for (let i = 0; i < 10; i++) for (let s = 0; s <= 260; s++) { const t = s / 260, y = lerp(-PROF * 0.80, 18.5, t); this.eixo(i, y, a.bal, o); this.cu.p(i, s, o[0], o[1], o[2], i > 2 ? 0.36 : RF); } this.cu.sobe();
    this.GL.forEach(([x, y, e], i) => { const k = a.gl(i), pu = 1 + 0.05 * a.flu * Math.sin(f / 7 + i * 1.9); this.gl[i].visible = k > 0.01; this.gl[i].scale.set(Math.max(0.01, k) * pu, Math.max(0.01, k) * (2 - pu), Math.max(0.01, k) * pu); this.u.uGl.value[i].set(x, y, e * k, 0); });
    for (let i = 0; i < 3; i++) { const oy = a.oy - (i === 1 ? 0 : 0.5), vis = oy > -2.35; this.oleo[i].M.m.visible = vis; if (vis) { const y0 = -2.6; this.oleo[i].poe((t, q) => this.eixo(i, lerp(y0, oy, t), a.bal, q), (t, an) => { const y = lerp(y0, oy, t), L = oy - y0, ca = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - ((1 - t) * L) / 0.30) ** 2)); return RF * 0.94 + 0.14 * ca * Math.sqrt(Math.min(1, (t * L) / 0.5 + 0.02)) * (1 + 0.20 * Math.sin(y * 2.1 - f / 9 + i) + 0.14 * Math.sin(an * 2 + y)) + 0.10 * ca * Math.exp(-(((oy - 0.35 - y) / 0.35) ** 2)); }); } }
    // gotas de óleo: saem do ducto e sobem coladas ao fio
    this.gotas.zera(); if (a.flu > 0.01) this.GL.forEach(([, y, e, lado, fio], i) => { for (let k = 0; k < 4; k++) { const ph = (((f - 352) / 62 + k / 4 + i * 0.13) % 1 + 1) % 1, nasc = f - ph * 62; if (nasc < 350) continue; const y0 = y + 1.60 * e, yy = lerp(y0, Math.min(a.oy, y0 + 2.6), sm(0.22, 1, ph)); const sx = -lado; const x = XS[fio] + sx * lerp(0.66, 0.50, sm(0.1, 0.4, ph)); const r = 0.27 * sm(0, 0.22, ph) * (1 - sm(0.8, 1, ph)) * a.flu; this.gotas.poe(x, yy, 0.26, r, r * (1 + 0.5 * sm(0.2, 0.5, ph)), r); } }); this.gotas.sobe();
    this.poca.zera(); const po = sm(-0.4, 0.8, a.oy); if (po > 0.01) for (let i = 0; i < 3; i++) this.poca.poe(XS[i], 0.02, -0.04, 0.95 * po, 0.6 * po, 0.95 * po); this.poca.sobe();
    for (let i = 0; i < 3; i++) { const cy = a.cy + (i === 1 ? 0 : 0.9 + 0.5 * i); const vis = cy < 18; this.creme[i].M.m.visible = vis; if (!vis) continue; const g = a.gros * (i === 1 ? 1 : 0.8);
      this.creme[i].poe((t, q) => this.eixo(i, lerp(cy, 18.4, t ** 1.25), a.bal, q), (t, an) => { const y = lerp(cy, 18.4, t ** 1.25), d = y - cy; const ca = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - d / 0.55) ** 2)); const do_ = 0.10 * ruido3(Math.cos(an) * 1.1 + i * 9, Math.sin(an) * 1.1, y * 0.55 - f / 130) + 0.055 * Math.sin(y * 2.3 + 1.4 * Math.sin(an + y * 0.5) - f / 16); return RF * 0.9 + ca * (0.34 + 0.24 * g + do_ * (1 + g) + 0.20 * (1 + 0.5 * g) * Math.exp(-(((d - 0.75) / 0.6) ** 2))); }); }
  }
}
const TRAS: [number, number][] = [[-8.6, -3.2], [-2.9, -3.0], [2.7, -3.4], [8.3, -2.8], [-5.4, -6.3], [0.3, -6.4], [5.8, -6.1]];
export const geoBoca = () => { const P = ([[0.40, -0.35], [0.47, -0.02], [0.58, 0.14], [0.78, 0.18], [1.05, 0.11], [1.40, 0.02], [1.70, -0.07]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(28), 40); };
export const matBoca = () => solido({ cor: COR.couro, k: 1.0, rug: 0.42, esp: 0.38, sss: 0.4, lado: THREE.DoubleSide, extra: "float ra=length(vO.xz);cor*=mix(vec3(.36,.22,.17),vec3(1.),smoothstep(.44,.66,ra));" });

/** S02: couro liso em domo, fios castanhos ampliados, um fio herói com cutícula fechada e o creme que desliza por ele */
export class Macro {
  g = new THREE.Group(); heroi; outros; raiz: [number, number, number][] = []; manga: Manga; gl: Inst; u = { uB: { value: 0 } }; uC = { uBr: { value: 0 } };
  y = (x: number, z: number) => -(x * x) / 190 - (z * z) / 210 + 0.10 * ruido3(x * 0.16, 1.5, z * 0.16);
  constructor() {
    const R = rng(91); for (let j = -5; j <= 3; j++) for (let i = -4; i <= 4; i++) { const x = (i + (j & 1) * 0.5) * 4.3 + (R() - 0.5) * 1.5, z = j * 3.9 + (R() - 0.5) * 1.5; if (Math.hypot(x, z) < 3.0 || (z > 3 && Math.abs(x) < 4.2)) continue; this.raiz.push([x, z, R()]); }
    const chao = new Malha(70, 70, solido({ cor: COR.couro, k: 1.0, rug: 0.46, esp: 0.32, sss: 0.45, lado: THREE.DoubleSide, extra: "cor*=.95+.09*vn(vO*.5);n=normalize(n+.03*(vec3(vn(vO*2.),vn(vO*2.+4.),vn(vO*2.+8.))-.5));" }), true); chao.poe((i, j, o) => { o[0] = lerp(-46, 46, j / 69); o[2] = lerp(-52, 30, i / 69); o[1] = this.y(o[0], o[2]) - 0.02; });
    this.heroi = criaCuticula(1, 520, 84, 30, { ref: new THREE.Vector3(0, 0, 1) }); this.outros = criaCuticula(this.raiz.length, 90, 22, 30, { ref: new THREE.Vector3(0, 0, 1) }); for (const c of [this.heroi, this.outros]) { c.u.uF.value = 0.95; c.u.uMol.value = 0.7; c.u.uLev.value = 0.06; c.u.uBorda.value = 0.02; (c.u.uCorP.value as THREE.Color).copy(lin("#654A3B", 0.85)); }
    this.manga = new Manga(150, 60, matCreme({ unis: this.uC, decl: "uniform float uBr;", extra: "em+=vec3(.9,.95,1.)*uBr*.05;" })); const b = new Inst(geoBoca(), matBoca(), this.raiz.length + 1, true); b.poe(0, this.y(0, 0), 0, 1, 1, 1); for (const [x, z] of this.raiz) b.poe(x, this.y(x, z), z, 0.9, 0.9, 0.9); b.sobe();
    const gg = geoGlandula(5, 6, 40); this.gl = new Inst(gg, matGlandula(this.u), 120, true); this.g.add(chao.m, this.heroi.m, this.outros.m, this.manga.M.m, b.m, this.gl.m);
  }
  eixo(y: number, b: number, o: number[]) { const h = Math.max(0, y) / 26; o[0] = 1.1 * h * h + b * h * h; o[1] = y; o[2] = 0.6 * h * h; }
  /** my = altura do centro do creme no fio (99 = fora), gl(i) = tamanho de cada glândula, b = balanço */
  poe(f: number, my: number, mk: number, gl: (r: number, d: number) => number, b: number) {
    const o = [0, 0, 0]; for (let s = 0; s <= 520; s++) { this.eixo(lerp(-0.6, 27, s / 520), b, o); this.heroi.p(0, s, o[0], o[1], o[2], RF); } this.heroi.sobe();
    this.raiz.forEach(([x, z, r], i) => { const a = r * 6.28, y0 = this.y(x, z) - 0.5; for (let s = 0; s <= 90; s++) { const h = s / 90; this.outros.p(i, s, x + (1.8 * Math.cos(a) + 0.10 * x + b * 1.4) * h * h + 0.25 * Math.sin(h * 5 + a), y0 + 27 * h, z + (1.4 * Math.sin(a) - 1.2) * h * h, 0.37 + 0.06 * r); } }); this.outros.sobe();
    const V = this.manga.M.m; V.visible = my < 30; if (V.visible) { const L = 5.6; this.manga.poe((t, q) => this.eixo(my + (t - 0.5) * L, b, q), (t, an) => { const e = Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 2.6)), y = (t - 0.5) * L; return RF * 0.93 + mk * e * (0.34 + 0.14 * Math.exp(-(((t - 0.22) / 0.16) ** 2)) + 0.13 * ruido3(Math.cos(an) * 1.2, Math.sin(an) * 1.2, y * 0.7 + 3) + 0.05 * Math.sin(y * 3.1 + 1.2 * Math.sin(an) + f / 12)); }); }
    this.gl.zera(); const por = (x: number, z: number, r: number) => { for (let k = 0; k < 2; k++) { const an = r * 6.28 + k * 2.6 + 0.5, q = gl((r + k * 0.37) % 1, Math.hypot(x, z)) * (0.40 + 0.10 * ((r * 7 + k * 0.4) % 1)); if (q < 0.01) continue; const X = x + Math.cos(an) * 1.42, Z = z + Math.sin(an) * 1.42; this.gl.poe(X, this.y(X, Z) + 0.10 * q, Z, q, q * 0.8, q, undefined, [0, an, 0]); } }; por(0, 0, 0.18); for (const [x, z, r] of this.raiz) if (Math.hypot(x, z) < 17) por(x, z, r); this.gl.sobe();
  }
}
void RUIDO; void une;
