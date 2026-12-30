// Cabelo fio a fio (kit "cabelo-preso"): 1600 fios contínuos da raiz à ponta em três penteados com as mesmas raízes (apertado, solto, trança).
// A CPU mistura os penteados por quadro numa textura de pontos; o vertex shader monta os tubos. Nada guarda estado entre quadros.
import * as THREE from "three";
import { COR, C_CAB, Fios, G, LUZ, type Pacote, RUIDO, T, comSombra, geoDe, lin, sm, solido, v3 } from "./base";

const LAD = 6;
const VERT = /* glsl */ `
attribute vec4 aD;uniform sampler2D uPts;uniform float uRalo,uEsp,uSolto;varying vec3 vP,vN,vT,vO;varying vec4 vD;varying float vS;
vec3 pt(int i,int j){return texelFetch(uPts,ivec2(clamp(i,0,NP-1),j),0).xyz;}
void main(){int i=int(position.x+.5),j=int(position.z+.5);vec3 c=pt(i,j),d=normalize(pt(i+1,j)-pt(i-1,j)+vec3(1e-5));vec3 r=abs(d.y)<.96?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 a=normalize(cross(d,r)),b=cross(d,a);
float s=position.x/float(NP-1);float sr=uSolto*(1.-aD.x)*smoothstep(.72,.45,pt(0,j).y);float so=smoothstep(aD.y*.86-.10,aD.y*.86+.06,uRalo*aD.x);float R=uEsp*(.78+.44*fract(aD.y*7.31))*mix(1.,.62,smoothstep(.26,.40,s)*(1.-smoothstep(.44,.60,s)))*(1.-.62*smoothstep(.80,1.,s))*smoothstep(-.02+sr*.06,.03+sr*.17,s)*(1.-so)*(1.-.30*uRalo*aD.x);
float w=position.y;vec3 n=a*cos(w)+b*sin(w);vO=c;vS=s;vD=aD;vec4 q=modelMatrix*vec4(c+n*R,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;vT=mat3(modelMatrix)*d;gl_Position=so>.999?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*q;}`;
/** onda de dor âmbar: anéis que se afastam do elástico pelo couro (uDor: x = fase, y = força, z = alcance em radianos) */
export const GLSL_DOR = `uniform vec3 uDor,uDorC,uEla;float dor(vec3 o){vec3 q=o-vec3(0.,.1,0.);float a=acos(clamp(dot(normalize(q),uEla),-1.,1.));float f=fract(a*1.15-uDor.x);float k=smoothstep(.0,.30,f)*smoothstep(.62,.34,f);return k*uDor.y*smoothstep(uDor.z,uDor.z-.45,a)*smoothstep(1.75,1.35,length(q));}`;
const FRAG = /* glsl */ `precision highp float;varying vec3 vP,vN,vT,vO;varying vec4 vD;varying float vS;uniform vec3 uCor;uniform float uBri;
${RUIDO}${LUZ}${GLSL_DOR}
void main(){vec3 n=normalize(vN),t=normalize(vT),v=normalize(uCam-vP);float tom=.72+.62*fract(vD.y*13.7);vec3 cor=uCor*tom*mix(vec3(1.),vec3(1.25,1.,.82),fract(vD.y*5.1));
float nl=dot(n,uKeyDir);float s=nl>-.4?sombra(vP,n):0.;float enr=.35;float df=clamp((nl+enr)/(1.+enr),0.,1.);float ff=clamp((dot(n,uFrenteDir)+.5)/1.5,0.,1.);vec3 amb=mix(uChao,uCeu,n.y*.5+.5);float fx=faixaFx(vP);
float raiz=mix(.40,1.,smoothstep(0.,.15,vS));
vec3 c=cor*(uKeyCor*df*mix(.25,1.,s)*1.25+amb*1.1+uFrente*ff*1.1+loc(vP,n,.5))*raiz;
float j=(fract(vD.y*9.7)-.5)*.16;vec3 t1=normalize(t+n*(j-.06)),t2=normalize(t+n*(j+.12));
vec3 h=normalize(uKeyDir+v),hf=normalize(uFrenteDir+v),hr=normalize(uRimDir+v);
float a1=dot(t1,h),a2=dot(t2,h),a3=dot(t1,hf),a4=dot(t1,hr);
float e1=pow(max(1.-a1*a1,0.),70.),e2=pow(max(1.-a2*a2,0.),18.),e3=pow(max(1.-a3*a3,0.),42.),e4=pow(max(1.-a4*a4,0.),26.);
float vis=smoothstep(-.25,.45,nl)*mix(.12,1.,s);
c+=uKeyCor*(e1*vec3(1.,.80,.64)*.20+e2*cor*1.55)*vis*(1.+uBri)*raiz;c+=uFrente*(e3*vec3(1.,.82,.68)*.32)*raiz*(1.+uBri);
float nv=max(dot(n,v),0.);c+=uRim*(e4*.24+pow(1.-nv,3.)*.16)*clamp(dot(n,uRimDir)*.7+.4,0.,1.)*raiz;
c+=uFxCor*fx*(cor*1.6+vec3(.20,.17,.15)*(.3+e3))*raiz;
float dd=dor(vO);c=mix(c,uDorC*(.55+.75*nv),dd*.80);c+=uDorC*dd*.45;
gl_FragColor=vec4(c,1.);}`;

export type Penteado = "T" | "S" | "B";
export class Cabelo {
  m: THREE.Mesh; n: number; np: number; tx: THREE.DataTexture; d: Float32Array; P: Record<Penteado, Int16Array>; F: Float32Array; tab: Float32Array;
  u = { uPts: { value: null as THREE.Texture | null }, uRalo: { value: 0 }, uEsp: { value: 0.0205 }, uSolto: { value: 0 }, uCor: { value: lin(COR.cabelo, 0.92) }, uBri: { value: 0 }, uDor: { value: v3(0, 0, 3) }, uDorC: { value: lin(COR.ambar) }, uEla: { value: v3(0, 1, 0) } };
  constructor(pk: Pacote) {
    const s = pk.fT_p.s; this.n = s[0]; this.np = s[1]; this.P = { T: pk.fT_p.a as Int16Array, S: pk.fS_p.a as Int16Array, B: pk.fB_p.a as Int16Array }; this.F = pk.fio_d.a as Float32Array; this.tab = pk.raio_t.a as Float32Array;
    const { n, np } = this; this.d = new Float32Array(n * np * 4); this.tx = new THREE.DataTexture(this.d, np, n, THREE.RGBAFormat, THREE.FloatType); this.tx.minFilter = this.tx.magFilter = THREE.NearestFilter; this.u.uPts.value = this.tx;
    const e = pk.ela_p.a as Float32Array; this.u.uEla.value.set(e[0], e[1], e[2]).sub(C_CAB).normalize();
    const pos = new Float32Array(n * np * LAD * 3), aD = new Float32Array(n * np * LAD * 4), id = new Uint32Array(n * (np - 1) * LAD * 6); let k = 0, q = 0;
    for (let f = 0; f < n; f++) for (let i = 0; i < np; i++) for (let j = 0; j < LAD; j++, k++) { pos[k * 3] = i; pos[k * 3 + 1] = (j / LAD) * 6.2831853; pos[k * 3 + 2] = f; for (let c = 0; c < 4; c++) aD[k * 4 + c] = this.F[f * 4 + c]; if (i < np - 1) { const a = k, b = f * np * LAD + i * LAD + ((j + 1) % LAD); id[q++] = a; id[q++] = a + LAD; id[q++] = b; id[q++] = b; id[q++] = a + LAD; id[q++] = b + LAD; } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aD", new THREE.BufferAttribute(aD, 4)); g.setIndex(new THREE.BufferAttribute(id, 1));
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...this.u }, defines: { NP: np }, side: THREE.DoubleSide }); this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; comSombra(this.m, VERT, mat.uniforms, mat.defines);
  }
  /** raio do crânio na direção (x, y, z) unitária */
  raio(x: number, y: number, z: number) { const NA = 97, NE = 49; const a = ((Math.atan2(x, z) * 57.29578 + 180) / 360) * (NA - 1), b = ((Math.asin(Math.max(-1, Math.min(1, y))) * 57.29578 + 90) / 180) * (NE - 1); const i = Math.min(NA - 2, a | 0), j = Math.min(NE - 2, b | 0), u = a - i, v = b - j, t = this.tab; return (t[j * NA + i] * (1 - u) + t[j * NA + i + 1] * u) * (1 - v) + (t[(j + 1) * NA + i] * (1 - u) + t[(j + 1) * NA + i + 1] * u) * v; }
  /** mistura a -> b; k(i, s) = progresso 0..1 por fio e posição; bal = balanço (x, z) da parte solta; ondas fecham com o quadro */
  poe(a: Penteado, b: Penteado = a, k?: (sorte: number, s: number, dist: number) => number, bal: [number, number] = [0, 0], vivo = 0, abre = 0) {
    const { n, np, d } = this, A = this.P[a], B = this.P[b], q = 4 / 32767; const mistura = k && a !== b;
    for (let f = 0, o = 0, w = 0; f < n; f++) { const so = this.F[f * 4 + 1], di = this.F[f * 4 + 2]; for (let i = 0; i < np; i++, o += 3, w += 4) {
      const s = i / (np - 1); let x = A[o] * q, y = A[o + 1] * q, z = A[o + 2] * q;
      if (mistura) { const t = k!(so, s, di); if (t > 0) { const bx = B[o] * q, by = B[o + 1] * q, bz = B[o + 2] * q; x += (bx - x) * t; y += (by - y) * t; z += (bz - z) * t; const c = 4 * t * (1 - t); if (c > 0.001) { x += c * abre * (so - 0.5) * 1.6 * s; z += c * abre * (0.25 + 0.4 * so) * s; const vx = x, vy = y - 0.1, vz = z, l = Math.hypot(vx, vy, vz); if (y > -0.8 && l < 1.5) { const R = this.raio(vx / l, vy / l, vz / l) + 0.02 + 0.06 * so; if (l < R) { const g = R / l; x = vx * g; y = vy * g + 0.1; z = vz * g; } } } } }
      const h = Math.max(0, (s - 0.40) / 0.60), h2 = h * h; x += bal[0] * h2 + vivo * 0.030 * h * Math.sin(so * 40 + bal[0] * 9 + s * 5); z += bal[1] * h2; d[w] = x; d[w + 1] = y; d[w + 2] = z; } }
    this.tx.needsUpdate = true;
  }
}

/** busto de porcelana quente; o couro sob os fios escurece com a máscara do cabelo e clareia perto da testa quando rareia */
export const criaBusto = (pk: Pacote, h: Cabelo) => {
  const u = { uSob: { value: lin(COR.cabelo, 0.55) }, uRalo: h.u.uRalo, uDor: h.u.uDor, uDorC: h.u.uDorC, uEla: h.u.uEla }; const mat = solido({ cor: COR.pele, k: 0.80, rug: 0.72, esp: 0.14, sss: 0.45, unis: u, decl: `varying vec3 vC;uniform vec3 uSob;uniform float uRalo;${GLSL_DOR}`, extra: "float fr=smoothstep(.05,.8,vC.g);float mk=vC.r*(1.-.86*uRalo*fr);mk*=mix(1.,.80+.4*vn(vO*30.),fr);cor=mix(cor,uSob,clamp(mk,0.,1.)*.95);rug=mix(rug,.7,mk);esp*=1.-.8*mk;float dd=dor(vO);cor=mix(cor,uDorC,dd*.75);em+=uDorC*dd*.35;" });
  mat.defines = { VCOR: 1 }; const m = T(geoDe(pk, "bus"), mat); return { m, u };
};

/** elástico: três voltas torcidas de tecido fino, raio 1 = o do rabo apertado */
export const criaElastico = (cor = COR.vinho, fofo = 0) => {
  const g = new THREE.Group(); const u = { uB: { value: 0 } }; const F = new Fios(3, 150, 18, solido({ cor, k: 0.92, rug: 0.6, esp: 0.22, sss: 0.15, unis: u, decl: "uniform float uB;", extra: "float tr=sin(vUv.x*" + (fofo ? "150." : "330.") + "+vUv.y*2.);cor*=.80+.26*tr;n=normalize(n+.16*tr*normalize(vec3(vN.y,-vN.x,.3)));em+=uCor*uB*.8;" }));
  for (let k = 0; k < 3; k++) F.poe(k, (t, o) => { const a = t * Math.PI * 2; const r = 0.215 + (fofo ? 0.02 * Math.sin(a * 9 + k * 2) : 0.006 * Math.sin(a * 3 + k)); o[0] = r * Math.cos(a); o[1] = r * Math.sin(a); o[2] = (k - 1) * (fofo ? 0.075 : 0.062) + 0.014 * Math.sin(a * 2 + k * 2.1) + (fofo ? 0.018 * Math.cos(a * 11 + k) : 0); }, (t) => (fofo ? 0.062 + 0.014 * Math.sin(t * 88 + k * 2) : 0.038)); F.fim(); g.add(F.m); return { g, u };
};

/** linhas de tensão laranja: 16 linhas da raiz ao elástico, com um pulso que corre; uK = brilho, uF = fase do pulso, uC = quanto já apareceu */
export const criaTensao = (pk: Pacote) => {
  const p = pk.ten_p.a as Float32Array, [nl, np] = pk.ten_p.s; const u = { uK: { value: 1 }, uF: { value: 0 }, uC: { value: 1 } };
  const F = new Fios(nl, 80, 10, solido({ cor: COR.laranja, k: 1, rug: 0.25, esp: 0.6, unis: u, decl: "uniform float uK,uF,uC;", extra: "if(vUv.x>uC)discard;float ph=fract(vUv.x*1.0-uF+.13*vUv.y);float pu=smoothstep(.0,.42,ph)*smoothstep(.62,.44,ph);em+=uCor*(.62+.55*uK*(.35+1.5*pu))+vec3(1.,.62,.28)*pu*uK*.22;" }), false);
  const ponto = (l: number, t: number, o: number[]) => { const q = Math.min(np - 1.001, Math.max(0, t * (np - 1))), i = q | 0, f = q - i; for (let r = 0; r < 3; r++) o[r] = p[(l * np + i) * 3 + r] * (1 - f) + p[(l * np + i + 1) * 3 + r] * f; };
  const poe = (raio: number) => { for (let l = 0; l < nl; l++) F.poe(l, (t, o) => ponto(l, t, o), (t) => raio * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.62 + 0.12))) * sm(0, 0.03, t) * sm(1, 0.985, t)); F.fim(); }; poe(0.0165); F.m.renderOrder = 4;
  return { m: F.m, u, ponto, nl, poe };
};

/** contorno âmbar na linha do cabelo (testa e têmporas); uC = quanto já acendeu a partir da orelha */
export const criaContorno = (pk: Pacote) => {
  const p = pk.hl_p.a as Float32Array, np = pk.hl_p.s[1]; const u = { uC: { value: 0 }, uK: { value: 0 } };
  const F = new Fios(2, 160, 12, solido({ cor: COR.ambar, k: 1, rug: 0.22, esp: 0.8, unis: u, decl: "uniform float uC,uK;", extra: "if(vUv.x>uC)discard;em+=uCor*vec3(1.1,.95,.75)*(.55+.7*uK)+vec3(1.,.8,.5)*.5*smoothstep(uC-.10,uC,vUv.x)*(1.-step(.999,uC));" }), false);
  for (let l = 0; l < 2; l++) F.poe(l, (t, o) => { const q = Math.min(np - 1.001, (0.28 + 0.72 * t) * (np - 1)), i = q | 0, f = q - i; for (let r = 0; r < 3; r++) o[r] = p[(l * np + i) * 3 + r] * (1 - f) + p[(l * np + i + 1) * 3 + r] * f; }, () => 0.017); F.fim(); return { m: F.m, u };
};
