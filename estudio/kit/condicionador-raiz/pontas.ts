// Pontas ampliadas (S07): cinco fios que terminam abertos em dois, com a cutícula levantada como escamas soltas. Uma frente de creme desce
// pelo fio; atrás dela as escamas assentam, as duas metades da ponta se juntam e a cor volta a ficar funda e brilhante.
import * as THREE from "three";
import { COR, lin, matCreme } from "./base";
import { Manga } from "./creme";
import { FRAG_CUTICULA, Tubos, unisPelo } from "../cabelo-molhado/tubos";
import { lerp, ruido3, smooth } from "../oleo/base";

/** cutícula bem assentada: relevo mais baixo, encaixes menos serrilhados e brilho contido (muda só esta instância) */
export const alisa = (t: Tubos) => { const e = (s: string) => s.replace("+.62*(vn", "+.34*(vn").replace("+.20*(vn(vec3(d*13.", "+.05*(vn(vec3(d*13."); t.mat.vertexShader = e(t.mat.vertexShader); t.mat.fragmentShader = e(t.mat.fragmentShader).replace(".035+.16*", ".015+.16*").replace("mix(.42,1.,smoothstep(0.,.30,e.y))", "mix(.72,1.,smoothstep(0.,.30,e.y))").replace("bd*(.35+.65*", "bd*(.08+.45*").replace("uFrente*2.4*pow", "uFrente*1.3*pow"); (t.m.userData.prof as THREE.ShaderMaterial).vertexShader = t.mat.vertexShader; return t; };
const SEG = 300, COMP = 24, TOPO = 15, FENDA = -1.4, FIM = -6.0;
const F: { x: number; z: number; r: number; inc: number; fim: number }[] = [{ x: -2.85, z: 0.2, r: 0.84, inc: -0.5, fim: 0.3 }, { x: 0.15, z: 0.9, r: 0.92, inc: 0.15, fim: -0.5 }, { x: 3.05, z: 0, r: 0.82, inc: 0.6, fim: 0.7 }, { x: -5.6, z: -5.5, r: 0.8, inc: -0.6, fim: 0.2 }, { x: 5.9, z: -6.0, r: 0.8, inc: 0.5, fim: -0.2 }, { x: 1.4, z: -7.2, r: 0.78, inc: 0.1, fim: 0.5 }];
const LEV = "uniform float uFe,uAb;float lev(float s,float i){return mix(.05,uAb,smoothstep(uFe-.6,uFe+1.5,s+.5*sin(i*2.3)));}";
export class Pontas {
  g = new THREE.Group(); t: Tubos; man: Manga[] = []; uC = { uBr: { value: 0 } }; u;
  constructor() {
    const n = F.length, fr = FRAG_CUTICULA("gl_FragColor=vec4(c,1.);").replace("float a=vQ.z,s=vQ.y;", "float a=vQ.z+vQ.x*1.7,s=vQ.y+vQ.x*3.1;float LV=lev(vQ.y,vQ.x);").replace(/uLev/g, "LV").replace("vec3 cor=uCorP*", "vec3 cor=mix(uCorP,uSe,smoothstep(.2,1.2,LV)*.62)*").replace("float ks=mix(.8,1.35,uMol);", "float ks=mix(.85,.22,smoothstep(.15,1.,LV))*(1.+uBri);");
    this.t = new Tubos(n * 3, SEG, 76, { comp: COMP, ref: new THREE.Vector3(0, 0, 1), decl: LEV + "uniform vec3 uCorP,uSe;uniform float uMol,uLus,uBorda,uBri;", desloca: LEV_V + "float hh=escama(a+aT.x*1.7,sl+aT.x*3.1,uF).x;R*=1.+lev(sl,aT.x)*.125*hh;", unis: { ...unisPelo(), uBorda: { value: 0.05 }, uFe: { value: 0 }, uAb: { value: 1.5 }, uBri: { value: 0 }, uSe: { value: lin("#8C6C58", 0.62) } }, frag: fr });
    this.t.mat.vertexShader = this.t.mat.vertexShader.replace("uniform float uF,uLev;", "uniform float uF,uLev;" + LEV).replace(LEV_V, ""); (this.t.m.userData.prof as THREE.ShaderMaterial).vertexShader = this.t.mat.vertexShader;
    alisa(this.t); this.u = this.t.u; this.u.uF.value = 0.62; this.u.uMol.value = 0.75; (this.u.uCorP.value as THREE.Color).copy(lin("#654A3B", 0.85)); this.g.add(this.t.m);
    for (let i = 0; i < n; i++) { const m = new Manga(130, 52, matCreme({ unis: this.uC, decl: "uniform float uBr;", extra: "em+=vec3(.9,.95,1.)*uBr*.05;" })); this.man.push(m); this.g.add(m.M.m); }
  }
  eixo(i: number, y: number, b: number, o: number[]) { const q = F[i], h = (TOPO - y) / (TOPO - FIM); o[0] = q.x + q.inc * h * h * 1.2 + b * h * h * (1 + 0.15 * i) + 0.16 * Math.sin(h * 5 + i * 2); o[1] = y; o[2] = q.z + 0.3 * Math.sin(h * 4 + i); }
  /** fr = altura da frente do creme (30 = ainda fora); esp = espessura da manga; b = balanço */
  poe(f: number, fr: number, esp: number, b: number) {
    const o = [0, 0, 0]; this.u.uFe.value = ((TOPO - fr) / (TOPO - FIM) - 0.5) * COMP; const sf = (y: number) => smooth(fr - 1.2, fr + 1.6, y);
    F.forEach((q, i) => { const fim = FIM + q.fim, n = F.length; for (let k = 0; k < 3; k++) for (let s = 0; s <= SEG; s++) { const y = lerp(TOPO, fim, s / SEG); this.eixo(i, y, b, o); const ab = smooth(FENDA + q.fim, fim, y), junta = Math.max(sf(lerp(y, fim, 0.6)), 0); const sg = k === 1 ? 1 : -1; let r = q.r * (1 - 0.10 * smooth(4, -2, y)); let x = o[0], z = o[2];
      if (k === 0) { r *= 1 - smooth(FENDA + q.fim - 0.3, FENDA + q.fim - 2.6, y); if (y < FENDA + q.fim - 2.65) r = 0; } else { const a0 = smooth(FENDA + q.fim + 1.4, FENDA + q.fim - 0.8, y); const po = Math.sqrt(Math.max(0, 1 - ab ** 3.2)); r *= (0.60 + 0.24 * junta) * a0 * po * (1 - 0.25 * ab); const d = (0.34 * a0 + ab * ab * (1.15 + 0.3 * Math.sin(i * 3 + k)) * (1 - 0.90 * junta)); x += sg * d * (1 - 0.35 * junta); z += 0.3 * sg * ab; }
      this.t.p(i + k * n, s, x, y, z, r); } }); this.t.sobe();
    F.forEach((q, i) => { const V = this.man[i].M.m, c = fr + 1.9 + 0.5 * Math.sin(i * 2.3), L = 6.4, fim = FIM + q.fim; V.visible = c < TOPO + 3 && esp > 0.01; if (!V.visible) return; this.man[i].poe((t, p) => this.eixo(i, Math.max(fim - 0.55, c + (t - 0.5) * L), b, p), (t, an) => { const y = Math.max(fim - 0.55, c + (t - 0.5) * L), fe = Math.sqrt(Math.max(0, 1 - Math.max(0, (fim + 1.2 - y) / 1.75) ** 2)), e = Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 2.4)); const pt = 1 + 0.42 * smooth(FENDA + q.fim + 0.5, FENDA + q.fim - 2, y); return fe * (q.r * 0.72 * Math.min(1, esp * 2.5) + esp * e * pt * (0.58 + 0.20 * Math.exp(-(((t - 0.2) / 0.16) ** 2)) + 0.20 * ruido3(Math.cos(an) * 1.1 + i * 5, Math.sin(an) * 1.1, y * 0.45) + 0.07 * Math.sin(y * 2.2 + 1.3 * Math.sin(an) + f / 13 + i))); }); });
  }
}
const LEV_V = "/*lev*/";
