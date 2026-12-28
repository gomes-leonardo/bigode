// Corte transversal 3D da pálpebra: bloco de pele com camadas, canal do folículo escavado na face do corte, bulbo vivo dourado com
// filamentos azuis, fibras de cicatriz e fios. A face do corte é z = 0, a superfície da pele é y = 0. Mesma escala da borda.
import * as THREE from "three";
import { rng } from "../oleo/base";
import { COR, Fios, Malha, PRE, RUIDO, LUZ, G, T, cl, g2, lin, mix, sm, solido } from "./malha";

export const FUNDO = -4.05; // fundo do canal
const VIZ = [-4.75, -2.42, 2.42, 4.75];
export type EstadoC = {
  /** altura do bulbo acima do lugar normal; tam = tamanho do bulbo; fio = comprimento acima do bulbo (1 = inteiro) */
  sobe: number; tam: number; fio: number; cic: number; estica: number; fase: number; treme: number; nervo: number;
};
/** meia-largura do canal na altura y (0 = superfície) */
const larg0 = (y: number) => { if (y > 0) return 0.33; const t = y / FUNDO; if (t >= 1) return 0; const w = 0.23 + 0.10 * Math.exp(-(((-y) / 0.28) ** 2)) + 0.40 * sm(0.52, 0.86, t); return t > 0.86 ? w * Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.14) ** 2)) : w; };
export const largura = (y: number, e: EstadoC) => { let w = larg0(y); if (y > FUNDO && y < 0.02) { const yb = -3.45 + e.sobe; w = Math.max(w, (0.60 * e.tam) * Math.sqrt(Math.max(0, 1 - ((y - yb - 0.08) / 1.0) ** 2)) * sm(0.5, 1.2, e.sobe)); if (e.cic) w *= 1 - e.cic * (0.62 * g2(y + 2.75, 0.62) + 0.34 * g2(y + 3.6, 0.45) + 0.40 * g2(y + 1.5, 0.55)) + 0.10 * e.cic * Math.sin(y * 9); if (e.treme) w *= 1 + e.treme * 0.10 * Math.sin(y * 7 + e.fase * 6283); } return w; };
export const eixo = (y: number, e: EstadoC) => (e.cic ? e.cic * 0.20 * Math.sin((y + 0.4) * 1.75) * sm(0, -0.9, y) * sm(FUNDO, FUNDO + 0.6, y) : 0) + (e.treme ? e.treme * 0.045 * Math.sin(y * 3 + e.fase * 4000) * sm(0, -1, y) : 0);

export const criaCorteFol = () => {
  const u = { uTr: { value: new THREE.Vector2(0, 0) }, uTr0: { value: -3.4 }, uMe: { value: 0 }, uCic: { value: 0 }, uAl: { value: 0 }, uVz: { value: 0 }, uCo: { value: lin(COR.coral) }, uOr: { value: lin(COR.tensao) }, uMn: { value: lin(COR.menta) }, uCi: { value: lin(COR.cicatriz) }, uBo: { value: 0 } };
  // vC.x = distância até a parede do canal (negativa dentro), vC.y = 1 no folículo principal, vC.z = 1 na superfície de cima
  const mat = solido({ cor: COR.pele, k: 0.94, rug: 0.46, esp: 0.34, sss: 0.42, unis: u, decl: "uniform vec2 uTr;uniform float uTr0,uMe,uCic,uAl,uVz,uBo;uniform vec3 uCo,uOr,uMn,uCi;", extra: `
float d=vC.x,pr=clamp(vC.y,0.,1.),tp=clamp(vC.z,0.,1.);float y=vO.y+.10*sin(vO.x*1.3+.5)+.05*sin(vO.x*3.1);float dn=smoothstep(.004,-.02,d);float fa=(1.-tp);
/* camadas: epiderme fina e rosada, derme com colágeno, camada funda clara em lóbulos */
float ep=smoothstep(-.42,-.36,y);float ep2=smoothstep(-.13,-.10,y);float fu=smoothstep(-5.0,-5.35,y+.12*vn(vO*3.));
float co=vn(vec3(vO.x*2.6+1.6*vn(vO*1.3),vO.y*7.,1.))*.6+vn(vec3(vO.x*5.+2.*vn(vO*2.),vO.y*15.,4.))*.4;
vec3 de=mix(uCor*vec3(.90,.76,.74),uCor*vec3(1.04,.98,.95),smoothstep(.30,.72,co));vec3 eps=uCor*vec3(.93,.60,.55)*(.94+.12*vn(vO*9.));eps=mix(eps,uCor*vec3(1.02,.86,.80),ep2);
vec2 lo=vO.xy*1.55;vec2 li=floor(lo);float m1=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 k=vec2(float(a),float(b));vec2 q=k+h22(li+k)*.8+.1-fract(lo);m1=min(m1,length(q));}vec3 go=mix(vec3(.93,.74,.52),vec3(.80,.50,.42),smoothstep(.42,.75,m1));
vec3 fc=mix(de,eps,ep);fc=mix(fc,go,fu);n=normalize(n+fa*(1.-dn)*(.10*(vec3(vn(vO*vec3(5.,12.,5.)),vn(vO*vec3(5.,12.,5.)+4.),.5)-.5)+fu*.25*vec3(0.,0.,smoothstep(.2,.7,m1)-.5)));
fc*=1.+.22*exp(-pow((y+.40)/.035,2.));
/* bainha do folículo: anel claro e contorno rosado na face do corte */
float ba=smoothstep(.17,.15,d)*(1.-dn);fc=mix(fc,vec3(.96,.80,.70),ba*.85);fc=mix(fc,uCor*vec3(.80,.42,.38),exp(-pow((d-.185)/.028,2.))*.75);fc=mix(fc,uCor*vec3(.88,.58,.52),exp(-pow((d-.075)/.014,2.))*.45);
/* parede do canal */
vec3 pa=mix(vec3(.86,.50,.42),vec3(.93,.66,.56),vn(vec3(vO.x*3.,vO.y*8.,2.)))*(.62+.38*smoothstep(-.60,-.05,vO.z));pa=mix(pa,pa*vec3(.72,.60,.62),uVz*.45);fc=mix(fc,pa,dn);
vec3 tpc=uCor*(.95+.10*vn(vO*3.));tpc=mix(tpc,uCor*vec3(.72,.46,.42),smoothstep(.20,.03,d)*.7);cor=mix(fc,tpc,tp);rug=mix(mix(.50,.30,dn),.36,tp);esp=mix(mix(.26,.6,dn),.5,tp);n=normalize(n+tp*.05*(vec3(vn(vO*17.),vn(vO*17.+5.),vn(vO*17.+11.))-.5));
/* anéis de microtrauma: sobem pelas paredes e abrem na pele em volta */
float r=length(vec2(vO.x,(vO.y-uTr0)*.62));float an=0.;for(int i=0;i<4;i++){float p=uTr.x-float(i)*.24;float e=smoothstep(0.,.10,p)*smoothstep(1.25,.55,p);an+=e*exp(-pow((r-.35-p*2.7)/(.075+.07*p),2.));}
float per=exp(-max(d,0.)*1.5);cor*=1.-.45*clamp(an*uTr.y,0.,1.);em+=uOr*an*uTr.y*(.55+1.2*per)*pr*(1.-.4*tp);
/* canal em alerta coral */
em+=uCo*uAl*pr*(dn*.38+.70*exp(-max(d,0.)*4.)*(1.-dn)+.18*exp(-max(d,0.)*1.1));cor=mix(cor,uCo,clamp(uAl*pr*(dn*.45+.5*exp(-max(d,0.)*5.)*(1.-dn)),0.,.7));
/* regeneração em menta, mais forte perto do bulbo */
float gb=exp(-pow(length(vec2(vO.x,(vO.y+3.45)*.8))/1.25,2.));em+=uMn*uMe*pr*(gb*.62+.55*gb*dn+.40*exp(-max(d,0.)*6.)*(1.-dn)*smoothstep(-4.2,-3.,vO.y)*.6);
/* tecido cicatricial em volta do canal */
float zc=uCic*pr*smoothstep(1.15,.10,d+.35*(vn(vO*3.5)-.5))*smoothstep(-.9,-2.0,vO.y)*fa;float fi=smoothstep(.45,.62,vn(vec3(vO.x*3.+vO.y*2.,vO.y*3.-vO.x*5.,3.)*1.6));cor=mix(cor,mix(uCi*.80,mix(uCi,uCo,.5)*1.1,fi),zc*.82);n=normalize(n+zc*.35*vec3(fi-.5,.3*(fi-.5),0.));
em+=uCor*vec3(.05,.022,.018);float bx_=max(smoothstep(-5.6,-7.6,vO.y),smoothstep(3.6,6.2,abs(vO.x)));cor*=mix(vec3(1.),vec3(.10,.10,.17),bx_);esp*=1.-.8*bx_;em*=1.-.7*bx_;` });
  const xs: number[] = []; { let x = -6.4; while (x < 6.4) { xs.push(x); const c = [0, ...VIZ].reduce((m, v) => Math.min(m, Math.abs(x - v)), 9); const pa = Math.abs(x) < 0.95 ? 0.018 : c < 0.55 ? 0.036 : 0.11; x += pa; } xs.push(6.4); }
  const NF = 210, NT = 46, NU = xs.length, NV = NF + NT; const ys = Array.from({ length: NF }, (_, j) => { const t = j / (NF - 1); return mix(-8.2, -0.10, 0.25 * t + 0.75 * (1 - (1 - t) ** 1.55)); });
  const M = new Malha(NU, NV, mat, false); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const k = i * NV + j; M.U[k * 2] = xs[i]; M.U[k * 2 + 1] = j / NV; }
  const topo = (x: number, z: number) => 0.05 * Math.sin(x * 0.9 + 0.4) - 0.03 * x * x * 0.4 - 0.10 * z * z * 0.12;
  const canal = (x: number, y: number, e: EstadoC): [number, number, number] => { let d = 9, z = 0, p = 0; const w = largura(y, e), dx = x - eixo(y, e); if (Math.abs(x) < 1.6) { d = Math.abs(dx) - w; p = 1; if (y < FUNDO + 0.3) d = Math.max(d, Math.hypot(dx, y - (FUNDO + 0.62)) - 0.62); if (d < 0) z = -Math.sqrt(Math.max(0, w * w - dx * dx)); }
    for (const v of VIZ) { const q = Math.abs(x - v); if (q > 1.1) continue; const s = 0.80, w2 = larg0(y / s) * s, d2 = q - w2; if (d2 < d) { d = d2; p = 0; if (d < 0) z = -Math.sqrt(Math.max(0, w2 * w2 - q * q)); } } return [z, d, p]; };
  // fios: 0 = principal; vizinhos parados com bulbo pequeno
  const uH = { uYb: { value: 0 }, uQ: { value: 0 }, uOu: { value: lin(COR.ouro) }, uOr: u.uOr, uMn: u.uMn, uMh: { value: 0 } };
  const mh = solido({ cor: COR.cilio, k: 1.25, rug: 0.30, esp: 0.95, unis: uH, decl: "uniform float uYb,uQ,uMh;uniform vec3 uOu,uOr,uMn;", extra: "float ce=step(vUv.y,.5);float yb=mix(-2.85,uYb,ce);float go=smoothstep(yb+1.15,yb+.25,vO.y);cor=mix(cor,uOu*.72,go*.8);em+=uOu*go*.10;em+=uOr*ce*uQ*(.75*exp(-pow(max(vO.y-yb,0.)/1.5,2.)));em+=uMn*ce*uMh*(.10+.5*pow(1.-max(dot(n,v),0.),2.));em+=vec3(.05,.08,.15)*pow(1.-max(dot(n,v),0.),2.);" });
  const F = new Fios(5, 60, 12, mh);
  const curva = (cx: number, yb: number, comp: number, lado: number, abre: number, eixoY: ((y: number) => number) | null, o: number[], t: number) => { // reto dentro do canal, curvo do lado de fora
    const s = t * comp, y0 = yb; const dentro = Math.max(0, 0.15 - y0); if (s <= dentro) { const y = y0 + s; o[0] = cx + (eixoY ? eixoY(y) : 0); o[1] = y; o[2] = -0.03; } else { const q = s - dentro; const R = 3.0 / abre; const a = (q / R) ** 1.25; const n = 10; let x = cx + (eixoY ? eixoY(0.1) : 0), y = Math.max(y0, 0.15), z = -0.03; for (let i = 0; i < n; i++) { const aa = a * ((i + 0.5) / n); x += (q / n) * Math.sin(aa) * lado; y += (q / n) * Math.cos(aa); z += (q / n) * 0.10; } o[0] = x; o[1] = y; o[2] = z; } };
  // bulbo: gota com concavidade na base
  const matB = solido({ cor: COR.ouro, k: 0.92, rug: 0.22, esp: 0.85, sss: 0.55, unis: { uAc: { value: 0.3 }, uMe: u.uMe, uMn: u.uMn, uPal: { value: 0 }, uCi: u.uCi, uNe: { value: lin(COR.nervo) } }, decl: "uniform float uAc,uMe,uPal;uniform vec3 uMn,uCi,uNe;", extra: "float nv0=max(dot(n,v),0.);float st=.5+.5*sin(atan(vO.x,vO.z)*13.+vO.y*2.5);cor*=.86+.16*st;cor=mix(cor,uCi*.75,uPal*.7);float nu=exp(-pow(length((vO-vec3(0.,-.22,.1))*vec3(1.6,1.1,1.6))/.42,2.));em+=mix(uCor,vec3(1.,.86,.55),.4)*(nu*.55+.10)*uAc*(1.-.7*uPal);em+=uCor*pow(1.-nv0,2.3)*.45*uAc;em+=uMn*uMe*(.35*nu+.75*pow(1.-nv0,2.));float ne=smoothstep(-.30,-.62,vO.y)*smoothstep(.80,.98,st);em+=uNe*ne*uAc*.9;" });
  const perfilB: THREE.Vector2[] = []; for (let i = 0; i <= 60; i++) { const t = i / 60; const y = mix(-0.62, 0.95, t); const r = t < 0.02 ? 0.12 : 0.52 * Math.sqrt(cl(1 - ((y + 0.16) / 0.50) ** 2)) * (y < -0.16 ? 1 : 0) + (y >= -0.16 ? mix(0.07, 0.52, (1 - sm(-0.16, 0.95, y)) ** 1.25) : 0); perfilB.push(new THREE.Vector2(Math.max(0.05, r), y)); } perfilB.unshift(new THREE.Vector2(0.0001, -0.44), new THREE.Vector2(0.16, -0.50)); perfilB.push(new THREE.Vector2(0.0001, 0.98));
  const B = T(new THREE.LatheGeometry(perfilB, 72), matB); B.geometry.computeVertexNormals();
  const viz = VIZ.map((v) => { const m = T(B.geometry, matB.clone(), true); (m.material as THREE.ShaderMaterial).uniforms = { ...matB.uniforms, uAc: { value: 0.16 }, uMe: { value: 0 }, uPal: { value: 0 } }; m.scale.setScalar(0.62); m.position.set(v, -2.78, -0.05); return m; });
  // nervos: feixe azul que sobe do fundo e abraça a base do bulbo
  const uN = { uK: { value: 0.4 }, uF: { value: 0 }, uV: { value: 1 } }; const matN = solido({ cor: COR.nervo, k: 0.80, rug: 0.3, esp: 0.6, unis: uN, decl: "uniform float uK,uF,uV;", extra: "if(vUv.x>uV)discard;float p=fract(vUv.x*1.2-uF+vUv.y*.13);em+=uCor*(.20+1.5*uK*exp(-pow((p-.5)/.11,2.))+.45*uK);" });
  const NN = 9; const N = new Fios(NN, 34, 8, matN); const Rn = rng(77), nr = Array.from({ length: NN }, () => [Rn(), Rn(), Rn(), Rn()]);
  // fibras de cicatriz que se entrelaçam no fundo da cavidade
  const NC = 46; const uC = { uCr: { value: 0 }, uCo: u.uCo, uBr: { value: 0 } }; const matC = solido({ cor: COR.cicatriz, k: 0.92, rug: 0.38, esp: 0.55, sss: 0.25, unis: uC, decl: "uniform float uCr,uBr;uniform vec3 uCo;", extra: "float at=vUv.y/46.*.55;float k=clamp((uCr-at)/.45,0.,1.);if(vUv.x>k*1.001||k<=0.)discard;cor=mix(cor,uCo*.95,step(.6,fract(vUv.y*.381)));float fb=.5+.5*sin(vUv.x*60.+vUv.y);cor*=.88+.16*fb;em+=cor*(.05+.55*uBr)+uCo*smoothstep(k-.07,k,vUv.x)*(1.-step(.999,k))*1.4;" });
  matC.fragmentShader = matC.fragmentShader; const C = new Fios(NC, 30, 9, matC); C.m.userData.prof = undefined; const Rc = rng(501), cr = Array.from({ length: NC }, (_, i) => [Rc(), Rc(), Rc(), Rc(), i % 2 ? 1 : -1, Rc()]);
  // glândulas sebáceas: cachos de lóbulos ao lado do canal
  const gla = new THREE.Group(); { const m = solido({ cor: "#F0C489", k: 0.86, rug: 0.34, esp: 0.5, sss: 0.5, extra: "cor*=.90+.18*vn(vO*4.);em+=uCor*.05;" }); const sph = new THREE.SphereGeometry(1, 24, 18); for (const [cx, sn] of [[0, 1], [0, -1], [-2.42, 1], [2.42, -1]]) { const R = rng(9 + cx * 3 + sn); for (let i = 0; i < 7; i++) { const a = R() * 6.28, q = 0.20 * Math.sqrt(R()); const s = 0.13 + 0.07 * R(); const k = T(sph, m); k.scale.set(s, s * 1.15, s * 0.8); k.position.set(cx + sn * (0.62 + q * Math.cos(a) * 1.1), -1.28 + q * Math.sin(a) * 1.5, 0.0); gla.add(k); } } }
  const g = new THREE.Group(); g.add(M.m, F.m, B, ...viz, N.m, C.m, gla); let ult = "";
  const poe = (e: EstadoC) => {
    const ch = JSON.stringify([e.sobe > 0.4 ? e.sobe : 0, e.tam, e.cic, e.treme ? [e.treme, e.fase] : 0]);
    if (ch !== ult) { ult = ch; const w0 = largura(-0.02, e);
      M.poe((i, j, o) => { const x = xs[i], k = (i * NV + j) * 3; if (j < NF) { const y = ys[j]; const [z, d, p] = canal(x, y, e); o[0] = x; o[1] = y + topo(x, 0) * sm(-1.5, 0, y); o[2] = z; M.C[k] = d; M.C[k + 1] = p; M.C[k + 2] = 0; }
        else { const t = (j - NF + 1) / NT; const q = 4.2 * t ** 1.6 + 0.06 * t; const cr_ = cl(1 - q / 0.10); const [zc, , p] = canal(x, -0.02, e); const z = Math.min(-q, zc); let hd = 9; for (const v of [0, ...VIZ]) { const w = v === 0 ? w0 : larg0(-0.02) * 0.8; hd = Math.min(hd, Math.hypot(x - v, q) - w); } o[0] = x; o[1] = topo(x, z) - 0.10 * cr_ * cr_ + 0.075 * g2(hd - 0.08, 0.10) * (hd > -0.05 ? 1 : 0); o[2] = z; M.C[k] = hd; M.C[k + 1] = p; M.C[k + 2] = sm(0, 0.12, t); } }); M.sobeAttr(); }
    const yb = -3.45 + e.sobe; uH.uYb.value = yb; B.position.set(yb < 0.2 ? eixo(yb, e) : 0, yb, -0.03); const est = 1 + 0.25 * e.estica; B.scale.set(e.tam / Math.sqrt(est) + 1e-4, e.tam * est + 1e-4, e.tam / Math.sqrt(est) + 1e-4); B.visible = e.tam > 0.01;
    // fora do canal o bulbo acompanha o fio, que segue reto para cima
    F.poe(0, (t, o) => curva(0, yb + 0.35 * e.tam, 6.6 * e.fio, 1, mix(1, 0.35, cl(e.estica + sm(0.6, 2.4, e.sobe))), (y) => (y < 0.2 ? eixo(y, e) : 0), o, t), (t) => (e.fio < 0.01 ? 0 : 0.105 * (1 - t ** 2.2) ** 0.7 * (0.85 + 0.15 * e.tam)) + 0.0015);
    VIZ.forEach((v, i) => F.poe(i + 1, (t, o) => { curva(v, -2.6, 5.45 - 0.25 * (i % 2), 1, 1 + 0.12 * Math.sin(e.fase * 62.8 * 3 + i), null, o, t); }, (t) => 0.088 * (1 - t ** 2.2) ** 0.7 + 0.0015));
    const ne = e.nervo; for (let k = 0; k < NN; k++) { const [a, b, c, d] = nr[k]; const sx = (k / (NN - 1) - 0.5) * 2; const bx = B.position.x + sx * 0.40 * e.tam, by = yb - 0.36 * e.tam + 0.22 * Math.abs(sx) * e.tam; const x0 = 0.35 * sx + (a - 0.5) * 0.3 + sx * 1.0, y0 = -7.6; const ty = mix(FUNDO - 0.15 - 0.25 * b, by, ne), tx = mix(sx * 0.42, bx, ne);
      N.poe(k, (t, o) => { const q = sm(0, 1, t); const w = 0.10 * Math.sin(t * 7 + c * 6) * Math.sin(Math.PI * t); o[0] = mix(x0, tx, Math.min(1, 1.15 * q)) + w; o[1] = mix(y0, ty, t); o[2] = mix(0.02, 0.06, t) + (t > 0.85 ? 0.30 * (t - 0.85) / 0.15 * ne * (1 - Math.abs(sx) * 0.6) : 0); void d; }, (t) => 0.050 * (1 - 0.45 * t) * mix(1, 0.45 + 0.55 * e.tam, t) + 0.004); }
    N.fim(); F.fim();
    if (e.cic > 0.001 || C.m.visible) { for (let k = 0; k < NC; k++) { const [a, b, c, d, s, h] = cr[k]; const y0 = mix(-3.95, -2.1, a), y1 = cl(y0 + (b - 0.5) * 0.9, -4.0, -1.9); const w0 = largura(y0, e) * 1.02 + 0.10 * d, w1 = largura(y1, e) * 1.02 + 0.10 * h; C.poe(k, (t, o) => { const y = mix(y0, y1, t) + 0.16 * Math.sin(Math.PI * t) * (c - 0.5) * 2; o[0] = eixo(y, e) + s * mix(-w0, w1, t); o[1] = y + 0.05 * Math.sin(t * 9 + k); o[2] = -0.02 + (0.12 + 0.42 * c) * Math.sin(Math.PI * t) ** 0.8; }, (t) => (0.020 + 0.026 * d) * (0.45 + 0.55 * Math.sin(Math.PI * cl(t, 0.05, 0.95)))); } C.fim(); }
  };
  return { g, M, F, B, uB: matB.uniforms, u, uH, uN, N, C, uC, poe };
};

// ---------- peças soltas ----------
/** bactérias estilizadas: esferas translúcidas verde-lima com núcleo e brotinho */
export const criaBacterias = (n: number) => {
  const mat = new THREE.ShaderMaterial({ ...PRE, uniforms: { ...G, uCor: { value: lin(COR.bact) } }, vertexShader: "varying vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor;${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);vec3 c=ilumina(vP,n,v,uCor*.80,.22,.9,.3,1.);float nu=smoothstep(.55,.95,nv)*(.6+.4*vn(vO*4.));c=mix(c,uCor*vec3(.10,.42,.20),nu*.50);c+=uCor*(.22+.85*pow(1.-nv,2.2));float s=smoothstep(.93,.975,dot(reflect(-v,n),normalize(vec3(-.45,.65,.6))));c+=vec3(1.)*s*.8;float a=mix(.80,.98,pow(1.-nv,1.4));gl_FragColor=vec4(c*a,a);}` });
  const g = new THREE.SphereGeometry(1, 30, 22); { const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); let k = 1; for (let q = 0; q < 14; q++) { const y = 1 - (2 * (q + 0.5)) / 14, r = Math.sqrt(1 - y * y), a = q * 2.39996; k += 0.055 * Math.exp(-((v.angleTo(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a))) / 0.17) ** 2)); } v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); }
  const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.renderOrder = 20; const o = new THREE.Object3D(); return { m, poe: (i: number, x: number, y: number, z: number, s: number, rot: number) => { o.position.set(x, y, z); o.scale.setScalar(Math.max(1e-4, s)); o.rotation.set(rot, rot * 1.3, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }, fim: () => { m.instanceMatrix.needsUpdate = true; } };
};
/** arco temporal: blocos arredondados que acendem em sequência (sem números) */
export const criaArco = (n: number, R: number) => {
  const g = new THREE.Group(); const s = new THREE.Shape(); const w = 0.30, h = 0.46, r = 0.10; s.moveTo(-w + r, -h / 2); s.lineTo(w - r, -h / 2); s.quadraticCurveTo(w, -h / 2, w, -h / 2 + r); s.lineTo(w, h / 2 - r); s.quadraticCurveTo(w, h / 2, w - r, h / 2); s.lineTo(-w + r, h / 2); s.quadraticCurveTo(-w, h / 2, -w, h / 2 - r); s.lineTo(-w, -h / 2 + r); s.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 6, curveSegments: 10 }).translate(0, 0, -0.06);
  const l = Array.from({ length: n }, (_, i) => { const u = { uK: { value: 0 }, uMn: { value: lin(COR.menta) }, uOu: { value: lin(COR.ouro) } }; const m = T(geo, solido({ cor: "#5A6FA6", k: 0.75, rug: 0.24, esp: 0.8, unis: u, decl: "uniform float uK;uniform vec3 uMn,uOu;", extra: `vec3 ac=mix(uMn,uOu,${(i / (n - 1)).toFixed(3)}*.0);cor=mix(cor,ac*.75,uK);em+=ac*uK*(.55+.35*pow(1.-max(dot(n,v),0.),2.))+uCor*.10;` })); const a = Math.PI * (1 - (i + 0.5) / n); m.userData.a = a; m.userData.p = [R * Math.cos(a), R * Math.sin(a)]; m.position.set(R * Math.cos(a), R * Math.sin(a), 0); m.rotation.z = a - Math.PI / 2; g.add(m); return { m, u }; }); return { g, l };
};
/** seta translúcida curta (ponta em 0,0; corpo para cima) */
export const criaSetaT = (cor: string) => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.50, 0.62); s.lineTo(0.20, 0.56); s.lineTo(0.17, 1.45); s.lineTo(-0.17, 1.45); s.lineTo(-0.20, 0.56); s.lineTo(-0.50, 0.62); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 8 }).translate(0, 0, -0.07);
  const u = { uA: { value: 0 }, uCor: { value: lin(cor) } }; const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...PRE, uniforms: { ...G, ...u }, vertexShader: "varying vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor,uCam,uKeyDir;uniform float uA,uT;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=abs(dot(n,v));float f=pow(1.-nv,1.8);float s=pow(max(dot(n,normalize(uKeyDir+v)),0.),40.);float q=fract(vO.y*.7+uT*1.2);float a=(.58+.38*f+.18*smoothstep(.6,.95,q)*smoothstep(1.,.95,q))*uA;gl_FragColor=vec4((uCor*(.75+.9*f+.35*smoothstep(.6,.95,q)*smoothstep(1.,.95,q))+vec3(1.)*s*.35)*a,min(a,.97));}" })); m.frustumCulled = false; m.renderOrder = 26; return { m, u };
};
