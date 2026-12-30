// Couro cabeludo do kit "cabelo-preso": superfície macro com folículos e fios esticados, e corte anatômico limpo com cápsulas marfim.
// 1 unidade = 1 mm. Tudo liso e estilizado, sem sangue nem ferida.
import * as THREE from "three";
import { COR, Fios, Inst, Malha, type P3, RUIDO, T, extruda, g2, lin, mix, sm, solido, une } from "./base";
import { rng } from "../oleo/base";

export const PROF = 7.3;
/** raio da cápsula na profundidade t = 0 (boca) .. 1 (fundo) */
export const raioCap = (t: number) => (0.46 + 0.30 * sm(0, 0.26, t) + 0.30 * g2(t - 0.84, 0.15)) * Math.sqrt(Math.max(0, 1 - t ** 14));
const GL_CAP = `float smm(float a,float b,float x){return smoothstep(a,b,x);}float rcap(float t){float e=(t-.84)/.15;return (.46+.30*smm(0.,.26,t)+.30*exp(-e*e))*sqrt(max(0.,1.-pow(max(t,0.),14.)));}`;
export const matFio = (extra = "", unis: Record<string, THREE.IUniform> = {}, decl = "") => solido({ cor: COR.cabelo, k: 1.35, rug: 0.42, esp: 0.55, unis, decl, extra: `float es=sin(vUv.x*170.+2.*sin(vUv.y*3.));cor*=.90+.035*es+.18*vn(vec3(vUv.x*14.,vUv.y,1.));${extra}` });

/** estado de cada folículo: q = tamanho (1 saudável .. 0 fechado), fr = fraqueza (perde brilho), inc = inclinação pela tração, sobe = repuxo */
export type EstFol = { q: number; fr: number; inc: number };
export class Foliculo {
  g = new THREE.Group(); u = { uFr: { value: 0 }, uB: { value: 0 } }; raiz: THREE.Mesh; aro: THREE.Mesh; fundo: THREE.Mesh; bulbo: THREE.Mesh;
  constructor() {
    const N = 60, F = (t: number, e: number) => Math.max(0, raioCap(t) - e); const E = 0.21;
    const s = new THREE.Shape(); for (let i = 0; i <= N; i++) { const t = 1 - (1 - i / N) ** 2; i ? s.lineTo(F(t, 0), -t * PROF) : s.moveTo(F(t, 0), 0); } for (let i = N; i >= 0; i--) { const t = 1 - (1 - i / N) ** 2; s.lineTo(-F(t, 0), -t * PROF); };
    const b = 1 - 0.24 / PROF; for (let i = 0; i <= N; i++) { const t = (i / N) * b; s.lineTo(-F(t, E), -t * PROF); } for (let i = N; i >= 0; i--) { const t = (i / N) * b; s.lineTo(F(t, E), -t * PROF); }
    const D = "uniform float uFr,uB;"; const cz = "float lu=dot(cor,vec3(.33));cor=mix(cor,vec3(lu)*vec3(.80,.72,.66),uFr*.75);rug=mix(rug,.85,uFr);esp*=1.-.8*uFr;em+=uCor*uB*.45;";
    this.aro = T(extruda(s, 0.24, 0.045, 4, 12), solido({ cor: "#EBD9B4", k: 0.90, rug: 0.28, esp: 0.6, sss: 0.3, unis: this.u, decl: D, extra: cz + "em+=cor*.05;" }));
    const L: THREE.Vector2[] = []; for (let i = 0; i <= 50; i++) { const t = (i / 50) * b; L.push(new THREE.Vector2(Math.max(1e-3, F(t, E * 0.9)), -t * PROF)); }
    this.fundo = T(new THREE.LatheGeometry(L, 40, Math.PI / 2, Math.PI), solido({ cor: "#E6C795", k: 0.98, rug: 0.5, esp: 0.3, sss: 0.3, lado: THREE.DoubleSide, unis: this.u, decl: D, extra: cz + "cor*=mix(.70,1.,smoothstep(-.9,-.1,vO.z));em+=cor*.12;" })); this.fundo.scale.z = 0.8;
    const R = new Fios(1, 60, 20, matFio("em+=uCor*uB*.2;", this.u, D)); R.poe(0, (t, o) => { o[0] = 0; o[1] = mix(-PROF * 0.86, 0.15, t); o[2] = -0.02; }, (t) => 0.20 + 0.03 * sm(0.2, 0, t)); R.fim(); this.raiz = R.m;
    const P = ([[0.001, -0.34], [0.20, -0.33], [0.40, -0.20], [0.47, 0.02], [0.41, 0.30], [0.27, 0.62], [0.20, 0.98], [0.001, 1.0]] as P3[] | [number, number][]).map((p) => new THREE.Vector2(p[0], p[1])); this.bulbo = T(new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(50), 36), solido({ cor: "#6B4634", k: 1.1, rug: 0.3, esp: 0.6, sss: 0.3, unis: this.u, decl: D, extra: "cor=mix(cor,cor*1.9,smoothstep(.1,-.3,vO.y)*.6);em+=uCor*uB*.4;" })); this.bulbo.position.set(0, -PROF * 0.875, 0);
    this.g.add(this.aro, this.fundo, this.raiz, this.bulbo); this.g.matrixAutoUpdate = false;
  }
  poe(x: number, e: EstFol) { const w = Math.max(0.02, e.q); this.g.visible = e.q > 0.03; const f = 0.55 + 0.45 * w, k = e.inc; /* cisalhamento: a boca vai para o lado, o fundo fica */
    this.g.matrix.set(w, k * f, 0, x + k * PROF, 0, f, 0, 0, 0, 0, w, 0.02, 0, 0, 0, 1); this.u.uFr.value = e.fr; }
}

/** bloco de pele cortado: face da frente em camadas (com as cápsulas recortadas), topo de porcelana arredondado */
export class Bloco {
  g = new THREE.Group(); fol: Foliculo[]; uc = { uX: { value: new Float32Array(8) }, uE: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, 0)) }, uB: { value: 0 }, uLa: { value: lin(COR.laranja) } }; boca: Inst;
  constructor(public larg: number, public alt: number, public prof: number, public xs: number[], canto = 0.7) {
    const W = larg / 2, c = canto; const s = new THREE.Shape(); s.moveTo(-W + c, -alt); s.lineTo(W - c, -alt); s.quadraticCurveTo(W, -alt, W, -alt + c); s.lineTo(W, -c); s.quadraticCurveTo(W, 0, W - c, 0); s.lineTo(-W + c, 0); s.quadraticCurveTo(-W, 0, -W, -c); s.lineTo(-W, -alt + c); s.quadraticCurveTo(-W, -alt, -W + c, -alt);
    const geo = extruda(s, prof - 0.3, 0.14, 5, 10); geo.translate(0, 0, -prof / 2); this.uc.uX.value.set(xs.concat(Array(8 - xs.length).fill(999)));
    const mat = solido({ cor: COR.derme, k: 0.92, rug: 0.5, esp: 0.32, sss: 0.45, unis: { ...this.uc, uPe: { value: lin(COR.pele, 0.95) }, uFu: { value: lin("#E7BE92", 0.95) } }, decl: `uniform float uX[8];uniform vec3 uE[8],uPe,uFu,uLa;uniform float uB;${GL_CAP}`, extra: `
float face=smoothstep(.55,.9,vN.z);float yy=vO.y+.16*sin(vO.x*.9)+.10*sin(vO.x*2.1+1.);float ep=smoothstep(-1.02,-.92,yy);float fu=smoothstep(-8.6,-9.4,yy+.4*sin(vO.x*.6));vec3 de=uCor*(.93+.13*vn(vec3(vO.xy*1.3,1.)))*(1.+.05*sin(vO.y*3.+2.*vn(vO*.8)));
vec2 g=vO.xy*.55;vec2 id=floor(g);float md=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(float(a),float(b));vec2 r=h22(id+o);md=min(md,length(fract(g)-o-r*.7-.15));}vec3 gor=uFu*(1.08-.42*smoothstep(.15,.75,md));
vec3 cf=mix(de,gor,fu);cf=mix(cf,uPe,ep);cf*=1.-.22*smoothstep(.10,.0,abs(yy+.97))*(1.-step(.1,-vO.z-9.));cor=mix(uPe,cf,face);float per=9.;
for(int i=0;i<8;i++){if(uX[i]>900.||uE[i].x<.03)continue;float f=.55+.45*uE[i].x;float t=-vO.y/(PROFUN*f);float x=vO.x-uX[i]-uE[i].z*(vO.y+PROFUN);float r=rcap(clamp(t,0.,1.))*uE[i].x;if(t>-.05&&t<1.&&abs(x)<r-.02&&x*x+vO.z*vO.z*1.7<r*r)discard;float dd=abs(x)-r;if(t<1.02)per=min(per,max(dd,0.));}
cor*=1.-.30*exp(-per*2.6)*face;em+=uLa*uB*exp(-per*1.3)*face*.35;`.replace(/PROFUN/g, PROF.toFixed(2)) }); this.g.add(T(geo, mat));
    this.fol = xs.map(() => new Foliculo()); for (const f of this.fol) this.g.add(f.g);
    this.boca = new Inst(geoBoca(), matBoca(), 90, true); this.g.add(this.boca.m);
  }
  poe(e: EstFol[]) { this.fol.forEach((f, i) => { f.poe(this.xs[i], e[i]); this.uc.uE.value[i].set(e[i].q, e[i].fr, e[i].inc); }); }
  /** boca do folículo i na superfície */
  topo(i: number, e: EstFol): P3 { return [this.xs[i] + e.inc * PROF, 0, 0]; }
}
void Malha; void RUIDO;
/** boca do folículo: montinho liso com furo escuro (raio ~1) */
export const geoBoca = () => { const P = ([[0.16, -0.30], [0.24, -0.02], [0.33, 0.13], [0.48, 0.17], [0.68, 0.11], [0.95, 0.02], [1.18, -0.06]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(26), 32); };
export const matBoca = () => solido({ cor: COR.pele, k: 0.92, rug: 0.45, esp: 0.35, sss: 0.4, lado: THREE.DoubleSide, extra: "float ra=length(vO.xz);cor*=mix(vec3(.30,.17,.13),vec3(1.),smoothstep(.20,.42,ra));cor=mix(cor,cor*vec3(1.02,.90,.86),smoothstep(.8,.45,ra));" });

/** superfície macro: calota lisa de porcelana, folículos em malha irregular e os fios todos puxados para o elástico ao fundo */
export const ELA_M: P3 = [2.4, 3.2, -27];
export class Macro {
  g = new THREE.Group(); raizes: P3[] = []; F: Fios; boca: Inst; sorte: number[] = []; chao: Malha; u = { uK: { value: 0 }, uLa: { value: lin(COR.laranja) } }; dest: P3[] = [];
  y = (x: number, z: number) => -(x * x) / 95 - (z * z) / 120;
  constructor() {
    const R = rng(77); for (let j = -9; j <= 7; j++) for (let i = -9; i <= 9; i++) { const x = (i + (j & 1) * 0.5) * 2.05 + (R() - 0.5) * 0.9, z = j * 1.85 + (R() - 0.5) * 0.9; this.raizes.push([x, this.y(x, z), z]); this.sorte.push(R()); const a = R() * 6.28, r = 2.5 * Math.sqrt(R()); this.dest.push([ELA_M[0] + Math.cos(a) * r, ELA_M[1] + Math.sin(a) * r, ELA_M[2]]); }
    this.chao = new Malha(60, 60, solido({ cor: COR.pele, k: 0.92, rug: 0.5, esp: 0.25, sss: 0.42, lado: THREE.DoubleSide, unis: this.u, decl: "uniform float uK;uniform vec3 uLa;", extra: "cor*=.95+.08*vn(vO*.7);n=normalize(n+.035*(vec3(vn(vO*2.6),vn(vO*2.6+4.),vn(vO*2.6+8.))-.5));em+=uLa*uK*.05;" }), true);
    this.F = new Fios(this.raizes.length, 34, 10, matFio("cor*=vec3(1.12,.92,.78);esp*=.45;")); this.boca = new Inst(geoBoca(), matBoca(), this.raizes.length, true); this.g.add(this.chao.m, this.F.m, this.boca.m);
  }
  curva(k: number, t: number, o: number[], puxa: number, vib: number) { const p = this.raizes[k], d = this.dest[k]; const y0 = p[1] + 0.35 * puxa - 0.15; const s = t ** 1.35, w = 2.6 * Math.exp(-s * 9) * (1 - Math.exp(-s * 30)) * (1 - puxa * 0.5); o[0] = mix(p[0], d[0], s) + vib * Math.sin(s * 22 + k) * s * (1 - s); o[1] = mix(y0, d[1], s) + w + 0.4 * Math.sin(Math.PI * s) * (this.sorte[k] - 0.5); o[2] = mix(p[2], d[2], s) + w * 0.3; }
  poe(puxa: number, vib: number) {
    this.chao.poe((i, j, o) => { const x = mix(-34, 34, j / 59), z = mix(-36, 26, i / 59); o[0] = x; o[1] = this.y(x, z) - 0.02; o[2] = z; });
    this.boca.zera(); this.raizes.forEach((p, k) => { const c = Math.min(1, puxa * (0.7 + 0.6 * this.sorte[k])); this.F.poe(k, (t, o) => this.curva(k, t, o, c, vib), (t) => 0.082 + 0.03 * this.sorte[k]); const s = 0.92 + 0.16 * this.sorte[k]; this.boca.poe(p[0], p[1] + 0.02, p[2], s, s * (1 + 3.4 * c), s, undefined, [-0.20 * c, 0, -0.10 * c]); }); this.F.fim(); this.boca.sobe();
  }
}
/** seta 3D (eixo y, comprimento 1, ponta em y = 1) */
export const geoSeta = () => une([new THREE.CylinderGeometry(0.075, 0.075, 0.60, 20).translate(0, 0.30, 0), new THREE.ConeGeometry(0.20, 0.42, 28).translate(0, 0.79, 0), new THREE.SphereGeometry(0.075, 20, 14)]);
export const matSeta = (u: Record<string, THREE.IUniform>) => solido({ cor: COR.laranja, k: 0.82, rug: 0.45, esp: 0.35, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.34+.4*uB);" });
