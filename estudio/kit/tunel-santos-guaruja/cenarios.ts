// Kit "tunel-santos-guaruja": cenários da maquete. CANAL (corte geral com as margens), FUNDO (vala e blocos de perto),
// DOCA (doca seca vista de cima), SUBSOLO (argila mole e tuneladora) e JUNTA (corte da emenda com a borracha).
import * as THREE from "three";
import { DUPLO, G, Inst, LUZ, Molde, PADRAO, RUIDO, comSombra, criaAgua, gEsfera, lin, material, rng, vert, type P3 } from "./base3d";
import { BH, BW, COR, arvore, criaBloco, criaBlocoCorte, criaGuindaste, grupo, palmeira, poeCidade } from "./pecas";

type P2 = [number, number];
const enche = (g: THREE.BufferGeometry, cor: string, mt: P3) => { const n = g.getAttribute("position").count, c = lin(cor), a = new Float32Array(n * 3), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a.set([c.r, c.g, c.b], i * 3); b.set(mt, i * 3); } g.setAttribute("cor", new THREE.BufferAttribute(a, 3)); g.setAttribute("mt", new THREE.BufferAttribute(b, 3)); return g; };
const parede = (x0: number, x1: number, y0: number, y1: number, z: number) => { const m = new Molde().cx((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, 0.2, lin("#2A7F9C"), { c: 0, rug: 1 }).malha(); m.userData.prof = undefined; return m; };

// ------------------------------------------------------------------ CANAL
export const CH = { margem: 1.2, cais: 8.2, pe: 5.8, leito: -7.0 };
const PERFIL: P2[] = [[-60, 1.2], [-8.2, 1.2], [-8.2, -2.6], [-5.8, -7], [5.8, -7], [8.2, -2.6], [8.2, 1.2], [60, 1.2]];
/** base do túnel no CANAL em função de x (reta sob o canal, rampas nas margens) */
export const yTunel = (x: number) => { const a = Math.abs(x), t = Math.min(1, Math.max(0, (a - 6.0) / 17)); const s = t < 0.12 ? (t * t) / 0.24 : t - 0.06; return -9.0 + s * 10.6; };
export const TH = 1.5, TZ = 2.3;
const faixa = (y0: number, y1: number, X = 24): P2[] => { const a: P2[] = [], b: P2[] = []; for (let i = 0; i <= 60; i++) { const x = -X + (2 * X * i) / 60; a.push([x, yTunel(x) + y1]); b.unshift([x, yTunel(x) + y0]); } return [...a, ...b]; };
const TERRA = material({ extra: `if(vNo.z<.6){ if(vO.y>1.0){float r=vn2(vO.xz*.5);float cs=smoothstep(11.6,11.9,abs(vO.x));if(vO.x<0.&&vO.z>-11.)cs*=smoothstep(-23.6,-24.,vO.x);cor=mix(vec3(.40,.41,.40)*(.9+.2*r),vec3(.185,.30,.115)*(.75+.6*vn2(vO.xz*1.7)),cs);vec2 g=fract(vO.xz/2.5+vec2(0.,.0));float ru=step(.0,cs)*cs*max(step(g.x,.17),step(g.y,.17));cor=mix(cor,vec3(.115,.125,.14),ru*.9);rug=.9;}
  else if(abs(vO.x)>8.1){cor=vec3(.50,.50,.48)*(.85+.25*vn2(vO.zy*vec2(1.2,3.)));cor*=1.-.25*(1.-smoothstep(0.,.05,abs(fract(vO.z*.5)-.5)));cor=mix(cor,vec3(.12,.17,.12),smoothstep(.1,-1.4,vO.y)*.6);}
  else {cor=vec3(.27,.215,.145)*(.75+.5*vn2(vO.xz*.8)*.6+.35*vn2(vO.xz*4.));float rp=sin(vO.x*2.4+vO.z*4.+vn2(vO.xz)*5.);n=normalize(n+vec3(.12,0.,.18)*rp*.5);} }` });
export const criaCanal = () => {
  const fundo = new Molde().extr([...PERFIL, [60, -30], [-60, -30]], -78, -TZ - 0.4, "#8A7B66", { t: 2, rug: 0.9 }).malha(TERRA);
  const A = new Molde().extr([...PERFIL, [60, -30], [-60, -30]], -TZ - 0.4, 0, "#8A7B66", { t: 2, rug: 0.9 }).malha(TERRA); // sem túnel
  const base: P2[] = [[-60, 1.2], [-24, 1.2]]; for (let i = 0; i <= 60; i++) { const x = -24 + (48 * i) / 60; base.push([x, Math.min(1.2, yTunel(x))]); } base.push([24, 1.2], [60, 1.2], [60, -30], [-60, -30]);
  const mB = new Molde().extr(base, -TZ - 0.4, 0, "#8A7B66", { t: 2, rug: 0.9 }); for (const s of [-1, 1]) { const q: P2[] = [[s * 8.2, 1.2]]; for (let i = 0; i <= 30; i++) { const x = 21.0 - (15.2 * i) / 30; const y = yTunel(x) + TH; if (y < 1.15) q.push([s * x, y]); } q.push([s * 5.8, -7], [s * 8.2, -2.6]); mB.extr(q, -TZ - 0.4, 0, "#8A7B66", { t: 2, rug: 0.9 }); } const B = mB.malha(TERRA);
  // túnel cortado seguindo a rampa
  const luz = { value: 1 }; const T = new Molde(); T.extr(faixa(0, 0.2), -TZ, -0.02, COR.concreto, { t: 0, rug: 0.8 }).extr(faixa(TH - 0.24, TH), -TZ, -0.02, COR.concreto, { rug: 0.8 }).extr(faixa(0.1, TH - 0.1), -TZ, -TZ + 0.16, "#E3E5E5", { rug: 0.8 }).extr(faixa(0.2, 0.225), -TZ + 0.1, -0.05, COR.asfalto, { rug: 0.95 });
  for (let x = -20; x <= 20; x += 0.7) { const y = yTunel(x), a = Math.atan2(yTunel(x + 0.1) - y, 0.1); T.cx(x, y + TH - 0.27, -1.0, 0.42, 0.04, 0.16, "#FFF1CF", { c: 0, emi: 8, rot: [0, 0, a] }).cx(x, y + 0.235, -1.12, 0.32, 0.01, 0.04, "#F1F1EA", { c: 0, rot: [0, 0, a] }); }
  for (let i = -2; i <= 2; i++) T.cx(i * 2.32, -9 + TH / 2, -0.01, 0.05, TH, 0.05, COR.borracha, { c: 0 });
  const tunel = comSombra(new THREE.Mesh(T.geo(), material({ unis: { uLuz: luz }, fd: "uniform float uLuz;", extra: `em*=uLuz;if(vO.z<-.06&&vNo.y>-.5)em+=cor*vec3(1.,.82,.55)*.75*uLuz;` })));
  // margens: cais, guindastes, cidade, pátio
  const M = new Molde(); M.em(0, CH.margem, 0); for (const s of [-1, 1]) { poeCidade(M, s < 0 ? -46 : 12.3, s < 0 ? -12.3 : 46, -66, s < 0 ? -11.5 : -1.2, s < 0 ? 5 : 11); for (let i = 0; i < 9; i++) if (s > 0 || i > 1) palmeira(M, s * 11.6, 0, -2.2 - i * 6.6, 2.1 + 0.4 * ((i * 0.618) % 1)); M.cx(s * 8.4, 0.05, -39, 0.4, 0.22, 77.8, "#C9CCCB", { c: 0 }); for (const x of [8.95, 10.45]) M.cx(s * x, 0.02, -39, 0.09, 0.05, 77.6, "#5B626B", { c: 0 }); for (let i = 0; i < 24; i++) M.cil(s * 8.36, 0.24, -0.8 - i * 3, 0.10, 0.13, 0.26, "#2F353C", { s: 8 }); }
  const R = rng(4), CT = ["#B5483C", "#2F6EA3", "#D9DBDC", "#3E8A6B", "#C98B3B", "#41525F"]; for (const s of [-1, 1]) for (let b = 0; b < 7; b++) for (let k = 0; k < 3; k++) if (R() < 0.8 - 0.2 * k || k === 0) M.cx(s * 11.0, 0.24 + k * 0.45, -13.2 - b * 6.6 + 1.6, 0.6, 0.43, 1.3, CT[Math.floor(R() * 6)], { t: 6, c: 0 });
  const margens = M.malha(DUPLO); const patio = new Molde().em(0, CH.margem, 0); for (let i = 0; i < 4; i++) patio.cx(-14.5 - i * 2.2, 0.03, -5, 0.08, 0.02, 8, "#E8E6DA", { c: 0 }); for (let i = 0; i < 5; i++) for (let k = 0; k < 2 + (i % 2); k++) patio.cx(-21.5, 0.26 + k * 0.5, -1.4 - i * 1.7, 0.7, 0.48, 1.5, CT[(i * 2 + k) % 6], { t: 6, c: 0.02 }); const pat = patio.malha();
  const H = new Molde(); const Rh = rng(77); for (let i = 0; i < 17; i++) { const x = -96 + i * 12 + 5 * Rh(), h = 9 + 8 * Rh() + 5 * Math.abs(x) / 90; H.add(new THREE.IcosahedronGeometry(1, 3), x, -3, -92 - 12 * Rh(), "#5F8A6B", { esc: [13 + 6 * Rh(), h, 12], rug: 1, t: 4 }); } const serra = H.malha(); serra.userData.prof = undefined;
  const chao = new Molde().cx(0, -0.5, -128, 400, 1, 100, "#86A98A", { c: 0, rug: 1 }).malha(); chao.userData.prof = undefined;
  const gd: ReturnType<typeof criaGuindaste>[] = []; for (const [x, z, r] of [[-9.7, -4.2, 0.35], [9.7, -5.4, Math.PI - 0.45], [-9.7, -21, 0.2], [9.7, -24, Math.PI - 0.3], [-9.7, -40, 0.1], [9.7, -44, Math.PI]] as P3[]) { const g = criaGuindaste(9.2, 5.6, 0.95); g.g.position.set(x, CH.margem, z); g.topo.rotation.y = r; g.topo.userData.r = r; gd.push(g); }
  const ag = criaAgua(-8.2, 8.2, -78, 0, [[-8.2, 0], [-8.2, -2.6], [-5.8, -7], [5.8, -7], [8.2, -2.6], [8.2, 0]], 0.0); const tras = parede(-8.2, 8.2, -7, -0.05, -77.7);
  return { g: grupo(fundo, A, B, tunel, margens, pat, serra, chao, ag.g, tras, ...gd.map((x) => x.g)), A, B, tunel, luz, gd, ag, pat };
};

// ------------------------------------------------------------------ FUNDO: vala ao longo de x; corte na frente em z = 0,3
export const FU = { leito: -9.0, vala: -12.6, zc: 0.3 };
const H_FUNDO = /* glsl */ `uniform float uXv,uVz,uAss;
float h12f(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vnf(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12f(i),h12f(i+vec2(1,0)),f.x),mix(h12f(i+vec2(0,1)),h12f(i+vec2(1,1)),f.x),f.y);}
float hf(vec2 p){float r=(vnf(p*.35)-.5)*.75+(vnf(p*1.1)-.5)*.28;float tz=smoothstep(-8.6,-5.2,p.y);float tx=1.-smoothstep(uXv-2.6,uXv+1.2,p.x);float t=tz*tx*uVz;return -9.+r*(1.-.86*t)-3.6*t;}`;
export const criaFundo = () => {
  const u = { uXv: { value: 60 }, uVz: { value: 1 }, uAss: { value: 0 } };
  const gt = new THREE.PlaneGeometry(1, 1, 130, 60); { const p = gt.getAttribute("position"); for (let i = 0; i < p.count; i++) { const a = p.getX(i) + 0.5, b = p.getY(i) + 0.5; p.setXYZ(i, -28 + 56 * a, 0, FU.zc - 42 * (1 - b) ** 1.7); } } enche(gt, COR.leito, [0.9, 0, 3]);
  const topo = comSombra(new THREE.Mesh(gt, material({ lado: THREE.DoubleSide, unis: u, vd: H_FUNDO, va: "pos.y=hf(pos.xz);float e=.12;nor=normalize(vec3(hf(pos.xz-vec2(e,0.))-hf(pos.xz+vec2(e,0.)),2.*e,hf(pos.xz-vec2(0.,e))-hf(pos.xz+vec2(0.,e))));", extra: "cor=mix(cor,vec3(.20,.185,.15),smoothstep(-9.6,-12.2,vO.y)*.75);" })));
  const gf = new THREE.PlaneGeometry(56, 1, 220, 1); { const p = gf.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) + 0.5, FU.zc); } enche(gf, COR.leito, [0.9, 0, 2]);
  const face = comSombra(new THREE.Mesh(gf, material({ unis: u, vd: H_FUNDO, va: "float tp0=hf(vec2(pos.x,.3));float vv=pos.y;pos.y=mix(-34.,tp0,vv);vM.x=.9;", extra: "" })));
  const ag = criaAgua(-28, 28, -42, FU.zc, [[-28, 0], [-28, -34], [28, -34], [28, 0]], FU.zc + 0.01); const fF = ag.face!; fF.visible = true; const tras = parede(-28, 28, -14, -0.05, -41.5);
  // areia injetada: faixa com topo que sobe a partir dos tubos
  const uS = { uEn: { value: 0 }, uTopo: { value: 0.9 } }; const HS = `uniform float uEn,uTopo;float hs(float x){float s=0.;for(int i=0;i<4;i++){float px=-4.05+2.7*float(i);s=max(s,clamp(uEn*2.6-.12*float(i)-abs(x-px)*.95,0.,1.));}s=s*s*(3.-2.*s);return uTopo*s;}`;
  const gs = new THREE.PlaneGeometry(1, 1, 150, 2); { const p = gs.getAttribute("position"), n = gs.getAttribute("normal"); for (let i = 0; i < p.count; i++) { const a = p.getX(i) + 0.5, b = p.getY(i) + 0.5; p.setXYZ(i, -5.6 + 11.2 * a, b > 0.2 ? 1 : 0, b > 0.7 ? -4.6 : 0.24); n.setXYZ(i, 0, b > 0.7 ? 1 : 0, b > 0.7 ? 0 : 1); } } enche(gs, COR.areia, [0.95, 0, 3]);
  const areia = comSombra(new THREE.Mesh(gs, material({ lado: THREE.DoubleSide, unis: uS, vd: HS, fd: "uniform float uEn;", va: "pos.y*=hs(pos.x);", extra: "cor=vC*(.82+.36*vn2(vP.xy*7.)*vn2(vP.xy*2.+3.)+.16*h12(floor(vP.xy*26.)));if(vO.y<.004&&uEn<.01)discard;" }))); areia.position.y = FU.vala;
  return { g: grupo(topo, face, ag.g, tras, areia), topo, face, u, ag, areia, uS };
};

// ------------------------------------------------------------------ DOCA SECA: bacia x -10..10, z -36..6; canal em z > 6,8
export const DO = { piso: -5.4, nivel: -1.2, zPort: 6.4, L: 10.4, z0: (i: number) => -0.4 - i * 5.9 };
export const criaDoca = () => {
  const M = new Molde(), P = COR.patio; const chao = (x0: number, x1: number, z0: number, z1: number, y = 0) => M.cx((x0 + x1) / 2, y - 6, (z0 + z1) / 2, x1 - x0, 12, z1 - z0, P, { c: 0, t: 8, rug: 0.95 });
  chao(-70, -10.6, -60, 6.8); chao(10.6, 70, -60, 6.8); chao(-10.6, 10.6, -60, -36.4); M.cx(0, DO.piso - 1, -14.8, 21.2, 2, 43.2, "#B9BCBA", { t: 1, c: 0, rug: 0.9 });
  for (const s of [-1, 1]) { M.cx(s * 10.35, -2.7, -14.8, 0.7, 5.6, 43.2, "#C3C6C5", { t: 1, c: 0 }).cx(s * 10.15, -4.4, -14.8, 0.9, 2.0, 42.6, "#B4B8B7", { t: 1, c: 0 }).cx(s * 10.5, 0.08, -14.8, 1.0, 0.2, 43.2, "#D7DAD9", { c: 0.03 }); for (const x of [11.9, 14.3]) M.cx(s * x, 0.03, -20, 0.1, 0.07, 52, "#5B626B", { c: 0 }); M.cx(s * 16.6, 0.012, -20, 2.4, 0.03, 60, COR.asfalto, { c: 0, t: 8 }); for (let i = 0; i < 26; i++) M.cx(s * 16.6, 0.034, -48 + i * 2.1, 0.07, 0.01, 0.9, "#F1F1EA", { c: 0 }); for (let i = 0; i < 20; i++) M.barra([s * 10.95, 0.1, -32 + i * 2], [s * 10.95, 0.75, -32 + i * 2], 0.035, "#D7DAD9"); M.barra([s * 10.95, 0.75, -32], [s * 10.95, 0.75, 6], 0.035, "#D7DAD9"); }
  M.cx(0, -2.7, -36.2, 20.6, 5.6, 0.6, "#C3C6C5", { t: 1, c: 0 }); for (const s of [-1, 1]) M.cx(s * 10.8, -2.6, 6.6, 1.6, 6.4, 1.6, "#C3C6C5", { t: 1, c: 0.06 }).cx(s * 10.8, 0.75, 6.6, 1.1, 0.5, 1.1, "#5B626B"); M.cx(0, -5.9, 6.6, 21, 1.0, 1.7, "#A9ADAB", { t: 1, c: 0 });
  M.cx(-41.8, 0, 6.95, 60, 0.35, 0.5, "#D7DAD9", { c: 0 }).cx(41.8, 0, 6.95, 60, 0.35, 0.5, "#D7DAD9", { c: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) M.cil(s * (13 + i * 3), 0.2, 6.6, 0.13, 0.16, 0.36, "#2F353C", { s: 8 });
  M.cx(0, -9, 40, 140, 2, 68, "#6F6A58", { c: 0, t: 3 }); // leito do canal
  M.em(0, 0, 0); poeCidade(M, 20, 54, -58, 2, 21); poeCidade(M, -54, -20, -58, 2, 33); poeCidade(M, -16, 16, -58, -42, 8);
  const R = rng(15), CT = ["#8C949B", "#C9A46A", "#A9ADB1", "#7B8B6B"]; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -29 + i * 3.9; if (R() < 0.75) M.cx(s * 18.7, 0.3, z, 1.2, 0.6, 1.6, CT[Math.floor(R() * 4)], { t: 7, c: 0.02 }); else arvore(M, s * 18.9, 0, z, 0.5); } for (let i = 0; i < 9; i++) for (const s of [-1, 1]) palmeira(M, s * 19.6, 0, -30 + i * 4, 2.4);
  const terreno = M.malha(DUPLO);
  const Gp = new Molde(); Gp.cx(0, -2.5, 0, 20.2, 5.6, 0.5, "#5F7C90", { c: 0.05, rug: 0.45 }); for (let i = 0; i < 13; i++) Gp.cx(-9.6 + i * 1.6, -2.5, -0.34, 0.2, 5.4, 0.3, "#4E697B", { c: 0.02 }); for (const y of [-0.2, -1.8, -3.4, -4.9]) Gp.cx(0, y, -0.36, 20, 0.2, 0.3, "#4E697B", { c: 0.02 }); Gp.cx(0, 0.36, 0, 20.2, 0.1, 0.9, "#D7DAD9", { c: 0.02 }); const portao = Gp.malha(); portao.position.z = DO.zPort;
  const agC = criaAgua(-70, 70, 6.8, 74, null), agD = criaAgua(-10.0, 10.0, -36, 6.4, null); agC.g.position.y = DO.nivel;
  // queda d'água por cima do portão
  const uQ = { ...G, uK: { value: 0 } }; const queda = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 20, 24, 1, true, 0, Math.PI / 2).rotateZ(Math.PI / 2), new THREE.ShaderMaterial({ uniforms: uQ, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "varying vec3 vO;void main(){vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `precision highp float;varying vec3 vO;uniform float uT,uK;${RUIDO}void main(){float a=atan(vO.y,-vO.z);float n=vn2(vec2(vO.x*3.2,a*2.5+uT*4.5))*.6+vn2(vec2(vO.x*9.,a*5.+uT*7.))*.4;vec3 c=mix(vec3(.10,.38,.48),vec3(.86,.95,.97),smoothstep(.35,.75,n));gl_FragColor=vec4(c,uK*(.62+.35*n));}` })); queda.frustumCulled = false; queda.renderOrder = 6;
  const gd = ([[-13.1, -2.6, 0], [13.1, -2.6, Math.PI], [-13.1, -18.5, 0.25], [13.1, -21.5, Math.PI - 0.3]] as P3[]).map(([x, z, r]) => { const g = criaGuindaste(9.6, 9.6, 1.05); g.g.position.set(x, 0, z); g.topo.rotation.y = r; g.topo.userData.r = r; return g; });
  return { g: grupo(terreno, portao, agC.g, agD.g, queda, ...gd.map((x) => x.g)), portao, agC, agD, queda, uQ, gd };
};
/** forma de madeira e ferragem em volta de um bloco sendo moldado */
export const criaForma = (L: number) => { const M = new Molde(); for (const z of [0.35, -BW - 0.35]) { M.cx(0, 0.8, z, L + 0.4, 1.6, 0.16, "#B98B55", { t: 7, c: 0.02 }); for (let i = 0; i < 9; i++) M.cx(-L / 2 + 0.4 + (i * (L - 0.8)) / 8, 0.95, z + Math.sign(z + 2) * 0.15, 0.14, 1.95, 0.16, "#6F767D", { c: 0.02 }); } const f = M.malha(); const F = new Molde(); for (let i = 0; i < 26; i++) for (const z of [-0.18, -2.2, -4.2]) F.barra([-L / 2 + 0.25 + (i * (L - 0.5)) / 25, 0, z], [-L / 2 + 0.25 + (i * (L - 0.5)) / 25, 3.55, z], 0.035, "#7A4B38", { rug: 0.6 }); for (const y of [3.05, 3.4]) for (const z of [-0.18, -2.2, -4.2]) F.barra([-L / 2 + 0.2, y, z], [L / 2 - 0.2, y, z], 0.03, "#7A4B38", { rug: 0.6 }); return { forma: f, ferro: F.malha() }; };

// ------------------------------------------------------------------ SUBSOLO: leito em y = 0, água acima, argila mole abaixo; furo no corte z = 0
export const criaSubsolo = () => {
  const u = { uXh: { value: -30 }, uSag: { value: 0 }, uDip: { value: 0 } };
  const RF = `uniform float uXh,uSag,uDip;float h1(float x){return fract(sin(x*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
  float raio(float x,float s){float a=exp(-pow((x-uXh+4.6)/2.4,2.)),b=exp(-pow((x-uXh+7.6)/2.0,2.));float g=2.12-uSag*(s>0.?(1.35*a+1.05*b+.35*n1(x*1.9)):(.35*a+.75*b+.25*n1(x*1.3+7.)));float fim=clamp((uXh+.55-x)/1.1,0.,1.);return g*sqrt(max(0.,1.-pow(1.-fim,2.)));}`;
  const gf = new THREE.PlaneGeometry(64, 26, 320, 130); gf.translate(0, -13, 0); enche(gf, COR.argila, [0.35, 0, 10]);
  const CAM = `float o=vn2(vO.xx*.22+3.)*1.8+vn2(vO.xy*.5)*.6-uDip*.8*exp(-pow((vO.x-uXh+5.)/3.5,2.))*smoothstep(-6.,0.,vO.y);float yy=(vO.y+o)*.42;float ii=floor(yy);vec3 ca=mix(vec3(.225,.275,.235),vec3(.155,.205,.180),h12(vec2(ii,5.)));cor=mix(cor,ca,.7)*(.85+.3*vn(vO*2.));cor*=1.-.22*(1.-smoothstep(0.,.09,fract(yy)));if(vO.y>-.55+.2*vn2(vO.xx*.7))cor=vec3(.27,.215,.145)*(.85+.3*vn2(vO.xy*5.));`;
  const face = comSombra(new THREE.Mesh(gf, material({ unis: u, vd: RF, va: "float dd=uDip*exp(-pow((pos.x-uXh+5.)/3.5,2.));pos.y-=dd*smoothstep(-7.,0.,pos.y);pos.z=0.;", fd: RF, extra: `${CAM}float dy=vO.y+7.5;float rr=raio(vO.x,dy);if(abs(dy)<rr)discard;cor*=1.-.45*smoothstep(.5,0.,abs(dy)-rr);` })));
  const gb = new THREE.PlaneGeometry(1, 1, 280, 26); { const p = gb.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setXYZ(i, -32 + 64 * (p.getX(i) + 0.5), (p.getY(i) + 0.5) * Math.PI, 0); } enche(gb, COR.argila, [0.35, 0, 10]);
  const furo = comSombra(new THREE.Mesh(gb, material({ unis: u, vd: RF, lado: THREE.DoubleSide, va: "float th=pos.y;float c=cos(th),sn=sin(th);float r=mix(raio(pos.x,-1.),raio(pos.x,1.),c*.5+.5)*(1.+.06*uSag*n1(pos.x*3.+th*4.));pos=vec3(pos.x,-7.5+r*c,-r*sn);nor=vec3(0.,-c,sn);", extra: "cor*=.62;" })));
  const topo = new THREE.PlaneGeometry(64, 34, 100, 30); topo.rotateX(-Math.PI / 2); topo.translate(0, 0, -17); enche(topo, COR.leito, [0.9, 0, 3]); const leito = comSombra(new THREE.Mesh(topo, material({ unis: u, vd: RF, va: "pos.y-=uDip*exp(-pow((pos.x-uXh+5.)/3.5,2.))*smoothstep(-10.,0.,pos.z);" })));
  const ag = criaAgua(-32, 32, -34, 0, [[-32, 9], [-32, 0], [32, 0], [32, 9]], 0.01); ag.sup.position.y = 9; const tras = parede(-32, 32, 0, 9, -33.7);
  return { g: grupo(face, furo, leito, ag.g, tras), u, ag };
};

// ------------------------------------------------------------------ JUNTA: corte da laje do teto dos dois blocos; borracha no vão
export const JU = { esp: 3.0, prof: 9 };
export const criaJunta = () => {
  const lado = (s: number) => { const M = new Molde(); const L = 12; const x = (s * L) / 2; M.cx(x, JU.esp / 2, -JU.prof / 2, L, JU.esp, JU.prof, COR.concreto, { t: 1, c: 0.02, rug: 0.8 }); // laje
    const R = rng(3 + s); for (let i = 0; i < 90; i++) M.add(new THREE.IcosahedronGeometry(0.09 + 0.12 * R(), 0), s * (0.5 + 11 * R()), 0.25 + (JU.esp - 0.5) * R(), 0.0, R() < 0.5 ? "#A9ADAF" : "#B9B4A8", { esc: [1, 0.8, 0.16], rot: [0, 0, R() * 3], rug: 0.9 });
    for (const y of [0.45, 2.55]) for (let i = 0; i < 11; i++) M.cil(s * (0.9 + i * 1.05), y, 0.03, 0.10, 0.10, 0.06, "#7A4B38", { eixo: "z", s: 12, rug: 0.5 }); M.cx(s * 6, 0.45, 0.02, 11, 0.07, 0.05, "#8A5843", { c: 0 }).cx(s * 6, 2.55, 0.02, 11, 0.07, 0.05, "#8A5843", { c: 0 });
    M.cx(s * 0.10, JU.esp / 2, -JU.prof / 2, 0.22, JU.esp + 0.04, JU.prof + 0.1, "#6F767D", { c: 0.03, rug: 0.35, met: 0.6 }); // chapa de aço da ponta
    M.cx(x, -4.5, -JU.prof - 0.1, L, 9, 0.3, "#DADDDD", { t: 1, c: 0 }); for (let i = 0; i < 5; i++) M.cx(s * (1.6 + i * 2.3), -0.08, -3, 1.3, 0.12, 0.5, "#FFF1CF", { c: 0.02, emi: s < 0 ? 5 : 1.2 }); return M.malha(); };
  const esq = lado(-1), dir = lado(1); const TP = new Molde().cx(1.3, -2.6, -JU.prof / 2, 0.22, 5.2, JU.prof, COR.tampa, { c: 0.03, rug: 0.5 }); for (let i = 0; i < 6; i++) TP.cx(1.12, -2.6, -0.6 - i * 1.5, 0.16, 5.2, 0.14, "#A9511F", { c: 0.02 }); const tampa = TP.malha();
  // perfil "Gina": base na chapa da direita (x = 0), nariz para a esquerda (x = -1)
  const s = new THREE.Shape(); s.moveTo(0, -0.72); s.lineTo(-0.22, -0.72); s.bezierCurveTo(-0.34, -0.70, -0.40, -0.56, -0.62, -0.44); s.bezierCurveTo(-0.86, -0.32, -1.0, -0.20, -1.0, 0); s.bezierCurveTo(-1.0, 0.20, -0.86, 0.32, -0.62, 0.44); s.bezierCurveTo(-0.40, 0.56, -0.34, 0.70, -0.22, 0.72); s.lineTo(0, 0.72); s.closePath();
  const furo = new THREE.Path(); furo.absellipse(-0.36, 0, 0.12, 0.17, 0, Math.PI * 2, true); s.holes.push(furo); const g = new THREE.ExtrudeGeometry(s, { depth: JU.prof - 0.1, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -JU.prof + 0.18); enche(g, COR.borracha, [0.38, 0, 0]);
  const u = { uW: { value: 1.7 }, uC: { value: 0 }, uBr: { value: 0 } }; const bor = comSombra(new THREE.Mesh(g, material({ unis: u, vd: "uniform float uW,uC;", va: "float a=-pos.x;float inc=1.+uC*(.62*smoothstep(.0,.5,a)*smoothstep(1.35,.6,a)+.95*smoothstep(.55,1.,a));pos.x*=uW*(1.-uC*.52);pos.y*=inc;", fd: "uniform float uBr;", extra: "cor*=.8+.4*vn2(vP.xz*vec2(3.,1.2));esp=.6;", fim: "c+=vec3(.35,.62,.72)*uBr*(.25+pow(1.-max(dot(n,v),0.),2.));" })));
  const ag = criaAgua(-12, 12, -JU.prof, 0.05, null); ag.sup.visible = false; const tras = parede(-14, 14, JU.esp, 16, -JU.prof - 14); const chao = new Molde().cx(0, -9, -5, 30, 0.4, 30, COR.asfalto, { t: 8, c: 0 }).cx(0, JU.esp - 0.3, -JU.prof - 8, 40, 0.5, 15.9, COR.leito, { t: 3, c: 0, rug: 0.9 }).cx(0, -4, -JU.prof - 0.6, 40, 13, 0.3, "#C9CCCB", { t: 1, c: 0 }).malha();
  return { g: grupo(esq, dir, tampa, bor, tras, chao), esq, dir, tampa, bor, u };
};
export { BH, BW, DUPLO, Inst, LUZ, PADRAO, criaBloco, criaBlocoCorte, gEsfera, vert };
