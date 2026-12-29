// Busto escultural em vidro fosco azul-ardósia, triângulo do perigo pousado no relevo do rosto, veias azul-safira até a rede atrás dos olhos
// (com pulsos e rastro laranja) e cérebro luminoso. Coordenadas do busto em dm (x lateral, y altura, z frente).
import * as THREE from "three";
import { criaCerebroV } from "../braço/formas";
import { COR, Fios, G, PRE, type P3, type Pacote, T, geoDe, lin, sm, solido, vidroso } from "./base";

/** centro da rede de vasos atrás dos olhos */
export const REDE: P3 = [0.15, 7.37, 0.50];
export const criaBusto = (pk: Pacote) => {
  const g = new THREE.Group(); const u = { uTri: { value: new THREE.Vector4(0, 0, 0, 0) }, uLa: { value: lin(COR.laranja) }, uSa: { value: lin(COR.safira) }, uAlf: { value: 1 }, uOm: { value: new THREE.Vector2(2.7, 1.6) }, uGlo: { value: new THREE.Vector4(0, 0, 0, 1) }, uGloC: { value: lin(COR.safira) }, uVar: { value: new THREE.Vector2(-9, 0) } };
  /* uTri: x = preenchimento, y = pulso do contorno, z = onda, w = força da onda */
  const m = T(geoDe(pk, "bus"), vidroso({ cor: COR.ardosia, k: 2.0, rug: 0.72, esp: 0.16, sss: 0.10, unis: u, decl: `uniform vec4 uTri,uGlo;uniform vec3 uLa,uSa,uGloC;uniform vec2 uVar;uniform float uAlf;uniform vec2 uOm;
float lado(vec2 p,vec2 a,vec2 b){vec2 e=b-a;return dot(p-a,vec2(e.y,-e.x))/length(e);}`, extra: `float nv=max(dot(n,v),0.);
n=normalize(n+.010*(vec3(vn(vO*22.),vn(vO*22.+4.),vn(vO*22.+8.))-.5));
em+=vec3(.30,.46,.74)*(.05+.95*pow(1.-nv,2.6));em+=uCor*.10;
float fz=smoothstep(.9,1.2,vO.z)*smoothstep(-.05,.25,vN.z);vec2 p=vO.xy;float d=max(max(lado(p,vec2(0.,7.44),vec2(.315,6.60))*-1.,lado(p,vec2(.315,6.60),vec2(-.315,6.60))*-1.),lado(p,vec2(-.315,6.60),vec2(0.,7.44))*-1.);
float de=smoothstep(.012,-.012,d)*fz;float bor=exp(-abs(d)*30.);cor=mix(cor,uLa*.95,de*uTri.x*.62);em+=uLa*fz*(de*uTri.x*(.20+.10*sin(p.y*40.-uT*5.)*.5+.35*bor)+uTri.y*(de*.22+.45*exp(-max(d,0.)*16.)*(1.-de)));em+=uLa*fz*uTri.w*exp(-pow((max(d,0.)-uTri.z)/.06,2.))*(1.-de)*.8;
float gl=exp(-pow(length(vO-uGlo.xyz)/uGlo.w,2.));em+=uGloC*gl*(.55+.8*pow(1.-nv,1.5));
float va=exp(-pow((vO.y-uVar.x)/.22,2.))*uVar.y;em+=vec3(.45,.65,1.)*va*(.05+.32*pow(1.-nv,1.6));` }, "mix(uAlf,1.,pow(1.-nv,1.7))*smoothstep(4.15,5.5,vO.y)*mix(smoothstep(uOm.x,uOm.y,abs(vO.x)),1.,smoothstep(6.2,6.5,vO.y))"));
  m.renderOrder = 18; g.add(m);
  // arestas luminosas: três tubos pousados no relevo
  const uE = { uP: { value: 0 }, uB: { value: 0 } }; const E = new Fios(3, 88, 12, solido({ cor: COR.laranja, k: 0.95, rug: 0.25, esp: 0.8, unis: uE, decl: "uniform float uP,uB;", extra: "float ini=vUv.y/3.;float k=clamp((uP-ini)*3.,0.,1.);if(vUv.x>k||k<=0.)discard;em+=uCor*(.75+.9*uB+1.6*smoothstep(k-.10,k,vUv.x)*(1.-step(.9999,k)))+vec3(1.,.8,.5)*.12;" }), false); E.m.renderOrder = 22;
  const tp = pk.tri_p.a as Float32Array; for (let e = 0; e < 3; e++) E.poe(e, (t, o) => { const q = Math.min(88.999, t * 89), i = Math.floor(q), f = q - i; for (let r = 0; r < 3; r++) o[r] = tp[(e * 90 + i) * 3 + r] * (1 - f) + tp[(e * 90 + Math.min(89, i + 1)) * 3 + r] * f; }, () => 0.0135); E.fim(); g.add(E.m);
  return { g, m, u, E: E.m, uE };
};

/** veias: s = distância na rota (0 = nariz, 1 = rede atrás dos olhos) */
export const criaVeias = (pk: Pacote) => {
  const g = new THREE.Group(); const vf = pk.vfa_p.a as Float32Array; const fa = (i: number): P3 => [vf[i * 3], vf[i * 3 + 1], vf[i * 3 + 2]];
  type R = { p: P3[]; s0: number; s1: number; r0: number; r1: number }; const L: R[] = [];
  const [cx, cy, cz] = REDE;
  L.push({ p: [[0.105, 6.96, 1.40], [0.165, 7.03, 1.32], fa(34), fa(44), fa(54), [0.185, 7.415, 1.05], [0.235, 7.425, 0.86], [0.215, 7.405, 0.68], [cx, cy, cz]], s0: 0, s1: 1, r0: 0.020, r1: 0.029 });
  L.push({ p: [fa(0), fa(10), fa(20), fa(30), fa(36)], s0: -0.45, s1: 0.18, r0: 0.013, r1: 0.019 });
  L.push({ p: [[0.03, 7.05, 1.56], [0.07, 7.10, 1.47], [0.12, 7.13, 1.36], fa(40)], s0: -0.1, s1: 0.25, r0: 0.010, r1: 0.014 });
  L.push({ p: [[0.02, 7.24, 1.42], [0.07, 7.28, 1.37], [0.11, 7.31, 1.29], fa(50)], s0: 0.05, s1: 0.42, r0: 0.009, r1: 0.013 });
  L.push({ p: [[0.24, 6.98, 1.22], [0.30, 7.02, 1.02], [0.31, 7.12, 0.82], [0.25, 7.24, 0.64], [cx + 0.02, cy - 0.05, cz + 0.02]], s0: 0.15, s1: 1.0, r0: 0.014, r1: 0.020 });
  L.push({ p: [[0.17, 7.78, 1.28], [0.17, 7.62, 1.27], [0.165, 7.50, 1.21], [0.19, 7.42, 1.06]], s0: 0.0, s1: 0.52, r0: 0.009, r1: 0.015 });
  // rede trançada
  for (let k = 0; k < 6; k++) { const a0 = (k / 6) * 6.283; const p: P3[] = []; for (let i = 0; i <= 14; i++) { const t = (i / 14) * 6.283; p.push([cx + 0.050 * Math.cos(2 * t + a0) + 0.018 * Math.sin(3 * t + k), cy + (0.082 + 0.018 * Math.cos(3 * t + a0)) * Math.sin(t + a0 * 0.5), cz + (0.125 + 0.022 * Math.sin(2 * t + a0)) * Math.cos(t + a0 * 0.5)]); } L.push({ p, s0: 1.0, s1: 1.45, r0: 0.0165, r1: 0.0165 }); }
  L.push({ p: [[cx, cy - 0.03, cz - 0.08], [0.21, 7.25, 0.28], [0.27, 7.08, 0.12], [0.30, 6.75, 0.06], [0.30, 6.0, 0.10], [0.26, 4.6, 0.10]], s0: 1.45, s1: 3.0, r0: 0.026, r1: 0.022 });
  const NV = L.length * 2 + 2; const S0 = new Float32Array(32), S1 = new Float32Array(32);
  const uV = { uF: { value: 0 }, uAt: { value: 1 }, uRe: { value: 1 }, uInf: { value: -1 }, uInfK: { value: 0 }, uNet: { value: 0 }, uAr: { value: lin(COR.ar) }, uLa: { value: lin(COR.laranja) }, uS0: { value: S0 }, uS1: { value: S1 }, uPu: { value: 1 } };
  const mat = solido({ cor: COR.safira, k: 0.95, rug: 0.24, esp: 0.8, sss: 0.1, unis: uV, decl: "uniform float uS0[32],uS1[32];uniform float uF,uAt,uInf,uInfK,uNet,uPu;uniform vec3 uAr,uLa;", extra: `int id=int(vUv.y+.5);float s=mix(uS0[id],uS1[id],vUv.x);if(s>uAt)discard;float nv=max(dot(n,v),0.);float net=smoothstep(.96,1.02,s)*smoothstep(1.7,1.4,s);
float p=fract(s*2.1-uF);float pu=smoothstep(.0,.5,p)*smoothstep(1.,.88,p)*step(.5,p*.6+.5);em+=uCor*(.24+.50*pow(1.-nv,2.))+uAr*pu*pu*uPu*.62*smoothstep(-.4,-.1,s)*smoothstep(1.6,1.3,s);em+=(uCor*.95+uAr*.10)*net*uNet;
float qi=smoothstep(uInf+.02,uInf-.05,s)*smoothstep(-.35,-.05,s)*smoothstep(1.55,1.46,s)*uInfK;cor=mix(cor,uLa,qi*.95);em=mix(em,uLa*(.60+.5*pow(1.-nv,2.)+.5*pu),qi);em+=uLa*exp(-pow((s-uInf)/.05,2.))*uInfK*1.5;` });
  const F = new Fios(NV, 70, 12, mat); let k = 0; const o3 = new THREE.Vector3();
  for (const l of L) for (const lado of [1, -1]) { const c = new THREE.CatmullRomCurve3(l.p.map((q) => new THREE.Vector3(q[0] * lado, q[1], q[2])), false, "centripetal"); S0[k] = l.s0; S1[k] = l.s1; F.poe(k, (t, o) => { c.getPoint(t, o3); o[0] = o3.x; o[1] = o3.y; o[2] = o3.z; }, (t) => (l.r0 + (l.r1 - l.r0) * t) * (l.s0 < 1 ? 0.08 + 0.92 * sm(0, 0.22, t) : 1)); k++; }
  for (const dz of [0.10, -0.08]) { const c = new THREE.CatmullRomCurve3([[cx, cy, cz + dz], [cx * 0.5, cy - 0.03, cz + dz * 1.3], [0, cy - 0.035, cz + dz * 1.35], [-cx * 0.5, cy - 0.03, cz + dz * 1.3], [-cx, cy, cz + dz]].map((q) => new THREE.Vector3(...(q as P3)))); S0[k] = 1.1; S1[k] = 1.3; F.poe(k, (t, o) => { c.getPoint(t, o3); o[0] = o3.x; o[1] = o3.y; o[2] = o3.z; }, () => 0.015); k++; }
  F.fim(); g.add(F.m); const main = [1, -1].map((l) => new THREE.CatmullRomCurve3(L[0].p.map((q) => new THREE.Vector3(q[0] * l, q[1], q[2])), false, "centripetal"));
  // globos oculares estilizados: só a borda, para dizer "atrás dos olhos"
  const uO = { uK: { value: 1 }, uCor: { value: lin("#BFD8F2") } }; const mo = new THREE.ShaderMaterial({ ...PRE, depthWrite: false, uniforms: { ...G, ...uO }, vertexShader: "varying vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor,uCam,uKeyDir;uniform float uK;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float f=pow(1.-nv,2.2);float ir=exp(-pow((length(vO.xy)-.48)/.05,2.))*step(0.,vO.z);float s=pow(max(dot(n,normalize(uKeyDir+v)),0.),50.);float a=(.10+.62*f+.35*ir+.5*s)*uK;gl_FragColor=vec4((uCor*(.55+.6*f)+vec3(.5)*s)*a,a*.8);}" });
  for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mo); e.scale.setScalar(0.118); e.position.set(s * 0.300, 7.365, 1.16); e.renderOrder = 8; e.frustumCulled = false; g.add(e); }
  return { g, uV, uO, main };
};

export const criaCerebro = (pk: Pacote) => { const c = criaCerebroV(pk); c.nuc.visible = false; c.uN.uK.value = 0; c.u.uCor.value.copy(lin(COR.ar)); c.u.uOuro.value.copy(lin(COR.laranja)); const g = new THREE.Group(); g.add(c.g); c.g.rotation.y = Math.PI / 2; g.scale.setScalar(0.66); g.position.set(0, 7.86, 0.27); return { g, u: c.u }; };
