// Borda estilizada da pálpebra com cílios (macro). x ao longo da borda; s = distância pela superfície a partir da linha das raízes
// (s < 0 vai para o olho, s > 0 desce pela pele da frente). 1 unidade = ~2,8 mm (cílio = ~3,5 un).
import * as THREE from "three";
import { rng } from "../oleo/base";
import { COR, Fios, Malha, cl, g2, lin, mix, sm, solido } from "./malha";

// perfil da pálpebra (z, y): costas, quina do olho, margem, quina dos cílios, pele da frente
const PTS = [[-1.25, -3.0], [-1.18, -1.7], [-1.10, -0.75], [-0.98, -0.28], [-0.74, -0.05], [-0.32, 0.03], [0.20, 0.03], [0.62, -0.05], [0.90, -0.27], [1.06, -0.70], [1.26, -1.45], [1.44, -2.3], [1.44, -3.2], [1.18, -4.1], [0.55, -4.9], [-0.5, -5.5]];
const TAB = (() => { const c = new THREE.CatmullRomCurve3(PTS.map(([z, y]) => new THREE.Vector3(0, y, z)), false, "centripetal"); c.arcLengthDivisions = 2000; const L = c.getLength(), n = 700; const p = c.getSpacedPoints(n); let iz = 0, best = 9; p.forEach((q, i) => { const d = Math.hypot(q.z - 0.66, q.y + 0.065); if (d < best) { best = d; iz = i; } }); return { p, n, dl: L / n, i0: iz }; })();
export const S0 = -TAB.i0 * TAB.dl, S1 = (TAB.n - TAB.i0) * TAB.dl;
const LX = 7.2;
/** superfície sem deformação */
export const base = (x: number, s: number, o: number[]) => {
  const q = cl(s / TAB.dl + TAB.i0, 0, TAB.n - 0.001), i = Math.floor(q), f = q - i, a = TAB.p[i], b = TAB.p[i + 1]; const y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f; const k = Math.max(0, 1 - Math.abs(x / LX) ** 3) ** 0.5;
  o[0] = x; o[1] = -2.4 + (y + 2.4) * k - 0.034 * x * x; o[2] = 0.15 + (z - 0.15) * k - 0.042 * x * x;
};
export type Poro = { x: number; r: number; fundo: number };
export type Estado = {
  /** cílio puxado (índice 0): 0 solto .. 1 esticado; tenda = altura da pele puxada */
  puxa: number; tenda: number; some: number; poros: Poro[]; tercol: number; sela: number; torto: number; vento: number; fase: number;
};
export const NEUTRO: Estado = { puxa: 0, tenda: 0, some: 0, poros: [], tercol: 0, sela: 0, torto: 0, vento: 0, fase: 0 };
const XS = 1.12; // folículo selado (S08)
const OUT = [0, 0.72, 0.69]; // para fora, na linha das raízes
export const criaBorda = () => {
  const u = { uRz: { value: new THREE.Vector4(0, 0, 0, 0) }, uFas: { value: 0 }, uOnda: { value: new THREE.Vector2(0, 0) }, uPo: { value: new THREE.Vector4(0, 0, 0.2, 0) }, uHa: { value: 0 }, uTe: { value: 0 }, uAn: { value: new THREE.Vector2(-1, 0) }, uSe: { value: 0 }, uFr: { value: 0 }, uXs: { value: XS }, uOr: { value: lin(COR.tensao) }, uCo: { value: lin(COR.coral) }, uOu: { value: lin(COR.ouro) }, uCi: { value: lin(COR.cicatriz) }, uCic: { value: 0 }, uBr: { value: 0 } };
  const mat = solido({ cor: COR.pele, k: 0.92, rug: 0.40, esp: 0.46, sss: 0.42, unis: u, decl: `uniform vec4 uRz,uPo;uniform vec2 uOnda,uAn;uniform float uFas,uHa,uTe,uSe,uFr,uXs,uCic,uBr;uniform vec3 uOr,uCo,uOu,uCi;
/* fio + bulbo do folículo visto através da pele: distância com sinal; w desce pela pele */
float fol(vec2 q){float h=max(abs(q.x)-.055,max(-q.y,q.y-.62));vec2 e=(q-vec2(0.,.80))/vec2(.20,.27);float b=(length(e)-1.)*.22;return min(max(h,-9.),b);}`, extra: `
float mg=smoothstep(-2.1,-1.7,vUv.y)*smoothstep(.55,-.35,vUv.y);float na=vn(vO*2.0);
cor*=.93+.12*na;cor=mix(cor,cor*vec3(1.06,.84,.80),mg*.62);cor=mix(cor,cor*vec3(1.10,.74,.70),smoothstep(-1.55,-1.95,vUv.y)*smoothstep(-2.7,-2.1,vUv.y)*.8);
rug=mix(rug,.24,mg);esp=mix(esp,.66,mg);
/* poros finos e linhas da pele, bocas das glândulas na margem */
vec2 pc=vUv*vec2(5.2,5.2);vec2 pi=floor(pc);vec2 pj=h22(pi)*.6+.2;float po=smoothstep(.13,.03,length(fract(pc)-pj))*step(.45,h12(pi+7.))*smoothstep(.45,1.1,vUv.y);cor*=1.-.16*po;
float glb=length(vec2(fract(vUv.x/.62+.5)-.5,(vUv.y+1.30+.03*sin(vUv.x*3.))/.62));cor=mix(cor,cor*vec3(.80,.52,.48),smoothstep(.135,.07,glb)*.8);cor=mix(cor,cor*1.10,smoothstep(.22,.16,glb)*smoothstep(.10,.15,glb)*.7);
n=normalize(n+(.045+.03*smoothstep(.3,1.,vUv.y))*(vec3(vn(vO*17.),vn(vO*17.+5.),vn(vO*17.+11.))-.5)+.03*(vec3(vn(vO*52.),vn(vO*52.+5.),vn(vO*52.+11.))-.5));
/* colarinho de cada cílio */
cor=mix(cor,cor*vec3(.60,.42,.40),smoothstep(.30,.95,vC.x)*.75);
/* folículo selado (cicatriz lisa e clara) */
float rs=length((vUv-vec2(uXs,0.))*vec2(1.,.9));float ss=uSe*smoothstep(.50,.28,rs+.10*(vn(vO*7.)-.5));cor=mix(cor,mix(uCi,vec3(.93,.78,.68),.42),ss*.85);rug=mix(rug,.20,ss);cor=mix(cor,uCi*.62,uSe*exp(-pow((rs-.40-.05*(vn(vO*6.)-.5))/.055,2.))*.75);float es=0.;for(int i=0;i<5;i++){float a=float(i)*1.2566+.4;vec2 dq=(vUv-vec2(uXs,0.));es+=smoothstep(.03,.008,abs(dot(dq,vec2(-sin(a),cos(a)))+.03*sin(rs*16.+float(i))))*step(0.,dot(dq,vec2(cos(a),sin(a))));}cor=mix(cor,uCi*.70,es*uSe*smoothstep(.55,.12,rs)*.5);{float cf=clamp(uFr*(.85*exp(-pow((rs-.55)/.15,2.))+.25*exp(-rs*rs*2.)),0.,1.);cor=mix(cor,vec3(.10,.34,.72),cf*.62);}em+=vec3(.16,.46,1.)*uFr*(.80*exp(-pow((rs-.52)/.12,2.))+.34*exp(-rs*rs*3.));
float rc=length(vUv);cor=mix(cor,mix(uCi,uCo,.4)*.95,uCic*smoothstep(.62,.18,rc+.14*(vn(vO*6.)-.5))*.75);em+=uCo*uCic*.20*exp(-rc*rc*2.2);
/* poro aberto */
float rp=length((vUv-uPo.xy)*vec2(1.,.92));float pd=uPo.z;float dn=smoothstep(pd*1.02,pd*.72,rp)*uPo.w;cor=mix(cor,vec3(.23,.055,.045),dn*.92);esp*=1.-.6*dn;
float ha=exp(-pow((rp-pd*1.30)/(pd*.38),2.));cor=mix(cor,uCo,clamp(uHa*(ha*.75+.45*exp(-rp*rp*1.1)),0.,.85)*(1.-dn));em+=uCo*uHa*(1.05*ha+.36*exp(-rp*1.7))*(1.-dn*.7);em+=uCo*dn*uHa*.10;
/* terçol: relevo coral limpo */
float te=uTe*exp(-pow(rp/1.18,2.5));cor=mix(cor,uCo*vec3(1.05,.98,.96),clamp(te*1.05,0.,.90));rug=mix(rug,.20,te);esp=mix(esp,.75,te);em+=uCo*te*(.13+.22*pow(1.-max(dot(n,v),0.),2.));
float an=0.;for(int i=0;i<3;i++){float p=uAn.x-float(i)*.30;float e=smoothstep(0.,.12,p)*smoothstep(1.3,.6,p);an+=e*exp(-pow((rp-.9-p*2.6)/(.10+.10*p),2.));}em+=uCo*an*uAn.y*1.15;cor*=1.-.35*clamp(an*uAn.y,0.,1.);
/* tensão: bulbo aceso por baixo da pele, linhas que o contornam, raios na margem e onda que corre a borda */
if(uRz.w>.002){vec2 q=vUv-uRz.xy;float fr_=smoothstep(-.05,.18,q.y);float d=fol(q);float dd=max(d,0.);float ri=fract(dd*6.2-uFas);float li=smoothstep(.0,.10,ri)*smoothstep(.36,.16,ri)*smoothstep(.02,.07,dd)*exp(-dd*2.9)*smoothstep(1.55,.9,q.y);
float de=smoothstep(.035,-.03,d);float bo=exp(-pow(d/.030,2.));float K=uRz.w;
float r=length(q);float ag=atan(q.x,-q.y);float ra=pow(.5+.5*cos(ag*7.+.8*sin(r*3.)),14.)*smoothstep(.10,.24,r)*exp(-r*1.55)*(.55+.45*sin(r*9.-uFas*6.2832))*(1.-fr_*.75);
float tot=clamp((li*1.2+bo+de*.9+ra)*K,0.,1.);cor*=1.-vec3(.22,.82,.98)*tot;
em+=fr_*K*(uOr*vec3(1.1,.42,.25)*(li*1.7+bo*1.05)+mix(uOr*vec3(1.,.7,.5),uOu,.22)*de*(.50+.35*vn(vec3(q*9.,uFas))))+uOr*vec3(1.,.55,.35)*ra*K*1.6+uOr*K*(.62*exp(-r*2.8)+fr_*.30*exp(-dd*3.2));}
float on=exp(-pow((abs(vUv.x-uRz.x)-uOnda.x)/.26,2.))*smoothstep(1.7,.1,abs(vUv.y));float on2=exp(-pow((abs(vUv.x-uRz.x)-uOnda.x+.55)/.16,2.))*smoothstep(1.3,.1,abs(vUv.y));em+=uOr*(on+.6*on2)*uOnda.y*.75;
em+=vec3(1.,.93,.88)*uBr*mg*.18;
float bx_=max(smoothstep(3.1,5.4,vUv.y),smoothstep(4.6,6.9,abs(vUv.x)));cor*=mix(vec3(1.),vec3(.13,.11,.16),bx_);esp*=1.-.85*bx_;em+=uCor*vec3(.050,.022,.018)*(1.-bx_);` });
  // grade mais densa junto da raiz central e da margem
  const NU = 321, NV = 170; const X = Float64Array.from({ length: NU }, (_, i) => { const w = (i / (NU - 1)) * 2 - 1; return LX * 0.9995 * (0.36 * w + 0.64 * w ** 3); }); const SV = Float64Array.from({ length: NV }, (_, j) => { const w = j / (NV - 1); const a = 0.40, sg = 0.07; void sg; const t = w < a ? -((a - w) / a) : (w - a) / (1 - a); return t < 0 ? S0 * (0.32 * -t + 0.68 * (-t) ** 2.4) : S1 * (0.13 * t + 0.87 * t ** 2.5); });
  const M = new Malha(NU, NV, mat, true); const R = rng(417);
  // cílios: índice 0 é o do centro
  type C = { x: number; s: number; c: number; a0: number; a1: number; leq: number; r: number; j: number }; const L: C[] = [{ x: 0, s: 0, c: 3.55, a0: 1.02, a1: -0.12, leq: 0.0, r: 0.066, j: 0.5 }];
  for (const sn of [-1, 1]) { let x = 0.50; let k = 0; while (x < 6.3) { const e = sm(6.6, 4.2, x); L.push({ x: sn * x, s: ((k % 3) - 1) * 0.16 + (R() - 0.5) * 0.12, c: (2.5 + 1.15 * e) * (0.84 + 0.26 * R()), a0: 1.10 + (R() - 0.5) * 0.22, a1: -0.16 + (R() - 0.5) * 0.36, leq: sn * (0.05 + 0.085 * x) + (R() - 0.5) * 0.20, r: 0.050 + 0.014 * R(), j: R() }); x += 0.205 + 0.12 * R(); k++; } }
  const NC = L.length; const mc = solido({ cor: COR.cilio, k: 1.25, rug: 0.30, esp: 0.95, unis: { uQ: { value: 0 }, uOr: u.uOr, uTo: { value: 0 } }, decl: "uniform float uQ,uTo;uniform vec3 uOr;", extra: "float ce=step(vUv.y,.5);em+=uOr*ce*(uQ*1.5*exp(-vUv.x*7.5)+uTo*(.10+.16*smoothstep(.2,1.,vUv.x)));em+=vec3(.05,.08,.15)*pow(1.-max(dot(n,v),0.),2.);" });
  const F = new Fios(NC, 26, 9, mc);
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const k = i * NV + j; M.U[k * 2] = X[i]; M.U[k * 2 + 1] = SV[j]; let a = 0; for (let q = 1; q < NC; q++) { const d = Math.hypot(X[i] - L[q].x, SV[j] - L[q].s); if (d < 0.4) a = Math.max(a, Math.exp(-((d / 0.10) ** 2))); } M.C[k * 3] = a; } M.sobeAttr();
  const tmp = [0, 0, 0];
  /** superfície deformada no estado e */
  const sup = (x: number, s: number, e: Estado, o: number[]) => {
    base(x, s, o); const r = Math.hypot(x, s * 0.92);
    if (e.tenda) { const h = e.tenda * (0.75 * Math.exp(-Math.sqrt(r * r + 0.004) / 0.30) + 0.25 * g2(r, 1.0)); o[1] += h * 0.94; o[2] += h * 0.22; }
    if (e.tercol) { const h = e.tercol * 0.92 * Math.exp(-((r / 1.05) ** 2.4)); o[1] += h * OUT[1] * 0.85; o[2] += h * 1.05; }
    for (const p of e.poros) { const q = Math.hypot(x - p.x, s * 0.92); if (p.r > 0.004) { const h = -p.fundo * sm(p.r * 1.05, p.r * 0.55, q) + 0.055 * cl(p.r / 0.12) * g2(q - p.r * 1.35, 0.10); o[1] += h * 0.80; o[2] += h * 0.60; } }
    if (e.sela) { const q = Math.hypot(x - XS, s * 0.9), a = Math.atan2(s, x - XS); const h = e.sela * (-0.15 * g2(q, 0.24) + 0.050 * g2(q - 0.42, 0.10) * (1 + 0.5 * Math.sin(a * 5 + 1))); o[1] += h * 0.75; o[2] += h * 0.65; const h2 = e.sela * 0.10 * g2(r, 0.34) * (1 + 0.4 * Math.sin(Math.atan2(s, x) * 4)); o[1] += h2 * 0.75; o[2] += h2 * 0.65; }
  };
  const g = new THREE.Group(); g.add(M.m, F.m); let ult = "";
  /** curva de um cílio */
  const cilio = (q: number, e: Estado) => {
    const c = L[q]; const raiz = [0, 0, 0]; sup(c.x, c.s, e, raiz); const cen = q === 0; const w = 0.045 * Math.sin(6.28318 * (e.fase * 10 + c.x * 0.23 + c.j)) + e.vento * (0.10 + 0.10 * Math.sin(6.28318 * (e.fase * 30 + c.x * 0.16)));
    let a0 = c.a0, a1 = c.a1 + w, C = c.c, leq = c.leq, k = 0.8; if (cen) { a0 = mix(a0, 0.40, e.puxa); a1 = mix(a1, 0.02, e.puxa); C = mix(C, 3.95, e.puxa); if (e.torto) { a0 = mix(a0, 0.62, e.torto); a1 = mix(a1, -2.55, e.torto); C = mix(C, 3.3, e.torto); k = mix(k, 1.05, e.torto); leq = mix(leq, -0.10, e.torto); } }
    const n = 26, h = C / n; const P = new Float64Array((n + 1) * 3); let x = raiz[0], y = raiz[1] - (0.16 + 0.34 * (cen ? e.torto : 0)) * Math.cos(a0), z = raiz[2] - (0.16 + 0.34 * (cen ? e.torto : 0)) * Math.sin(a0); for (let i = 0; i <= n; i++) { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; const t = i / n, a = a0 + (a1 - a0) * t ** k; const l = leq * (0.55 + 0.75 * t); const cx = Math.cos(l); x += h * Math.sin(l); y += h * Math.cos(a) * cx; z += h * Math.sin(a) * cx; } return P;
  };
  const poe = (e: Estado) => {
    const ch = JSON.stringify([e.puxa, e.tenda, e.poros, e.tercol, e.sela]); if (ch !== ult) { ult = ch; M.poe((i, j, o) => { sup(X[i], SV[j], e, o); const a = M.C[(i * NV + j) * 3]; if (a > 0.02) { o[1] += 0.035 * a; o[2] += 0.028 * a; } }); }
    for (let q = 0; q < NC; q++) { const c = L[q]; const fora = (q === 0 && e.some > 0) || (e.sela > 0 && (c.x > XS - 0.42 && c.x < XS + 0.80)) || (e.sela > 0 && q > 0 && Math.abs(c.x) < 0.45) ; if (fora) { F.poe(q, (_t, o) => { o[0] = 0; o[1] = -3; o[2] = -0.2; }, () => 0); continue; } const P = cilio(q, e); F.poe(q, (t, o) => { const i = Math.round(t * 26) * 3; o[0] = P[i]; o[1] = P[i + 1]; o[2] = P[i + 2]; }, (t) => c.r * (q === 0 ? 1.12 : 1) * (1 - t ** 1.7) ** 0.75 * (0.86 + 0.14 * sm(0, 0.12, t)) + 0.0015); }
    F.fim();
  };
  void tmp; return { g, M, F, u, uc: mc.uniforms, poe, sup, cilio, XS };
};
export type Borda = ReturnType<typeof criaBorda>;
