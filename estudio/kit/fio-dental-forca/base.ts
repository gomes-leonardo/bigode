// Kit "fio-dental-forca": cores reservadas do pedido, medidas do dente e materiais (esmalte, gengiva que afunda, cortes, placa).
// Branco brilhante = dentes e fio; rosa = gengiva; amarelado = placa; vermelho = só a marca e a gotinha; azul-menta = selo de OK.
// Tudo é função do quadro; nada guarda estado. 1 unidade = 5 mm; colo do dente em y=0.
import * as THREE from "three";
import { lin, solido, vidroso } from "../estalar-dedos/base";
import { VERT } from "../braço/luz";
import { monotona } from "../oleo/geo";
export { G, T, comSombra, lin, solido, vidroso, Fios, Inst, Nevoa, cl, g2, mix, sm, geoDe, grupo, extruda, v3, RoundedBoxGeometry, type Pacote } from "../estalar-dedos/base";
export { naTela } from "../cabelo-preso/base";
export const COR = { dente: "#F7F8FA", fio: "#FFFFFF", gengiva: "#E5828F", placa: "#D8B65C", marca: "#C8141E", fundo: "#0F2230", menta: "#6ED3CF", osso: "#EFE3C8", forca: "#FF8A3D", ceu: "#5AA9F0" };
/** meia largura (x) e meia profundidade (z) do dente por altura: as mesmas tabelas da modelagem */
export const HX = monotona([[-1.9, 0.16], [-1.2, 0.42], [-0.4, 0.66], [0, 0.735], [0.5, 0.82], [1.1, 0.93], [1.8, 0.995], [2.3, 0.97], [2.7, 0.9], [3.1, 0.82]]);
export const HZ = monotona([[-1.9, 0.18], [-1.2, 0.46], [-0.4, 0.7], [0, 0.78], [0.5, 0.88], [1.1, 0.94], [1.8, 0.9], [2.3, 0.82], [2.7, 0.73], [3.1, 0.64]]);
/** uCorte: o que está à frente de z = uCorte não é desenhado (nem faz sombra) */
export const CORTE = { uCorte: { value: 99 } };
/** gengiva: uAf = quanto ela afunda sob o fio, uPt = (x do fio, altura do topo, largura) */
export const criaUGen = () => ({ uAf: { value: 0 }, uPt: { value: new THREE.Vector3(0, 0.72, 0.30) }, uMa: { value: 0 }, uMg: { value: 0 }, uMp: { value: new THREE.Vector3(0, 0.5, 1) } });
const VERT_G = VERT.replace("varying vec2 vUv;", "varying vec2 vUv;uniform float uAf;uniform vec3 uPt;").replace("vO=position;", `vO=position;vec3 q=position,nn=normal;{float d=(q.x-uPt.x)/uPt.z;float L=uAf*exp(-d*d)*smoothstep(uPt.y-.62,uPt.y-.02,q.y);float Bo=uAf*.16*exp(-pow((abs(d)-1.55)/.55,2.))*smoothstep(uPt.y-.62,uPt.y-.1,q.y);q.y+=Bo-L;nn.x+=(-2.*d/uPt.z)*L*max(nn.y,0.);nn=normalize(nn);}`).replace("vec4(position,1.)", "vec4(q,1.)").replace("mat3(m)*normal", "mat3(m)*nn");
/** sombra que respeita o corte */
const comCorte = (k: THREE.Mesh) => { const m = k.material as THREE.ShaderMaterial; k.userData.prof = new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: `precision highp float;varying vec3 vP,vO;uniform float uCorte;${m.userData.disc ?? ""}void main(){if(vP.z>uCorte)discard;${m.userData.lim ?? ""}gl_FragColor=vec4(1.);}`, uniforms: m.uniforms, side: THREE.DoubleSide, defines: m.defines }); k.frustumCulled = false; return k; };
export const M = (g: THREE.BufferGeometry, m: THREE.ShaderMaterial) => comCorte(new THREE.Mesh(g, m));
const DC = "uniform float uCorte;", XC = "if(vP.z>uCorte)discard;";
const vcor = (m: THREE.ShaderMaterial) => { m.defines = { ...(m.defines ?? {}), VCOR: 1 }; m.fragmentShader = m.fragmentShader.replace("varying vec2 vUv;", "varying vec2 vUv;varying vec3 vC;"); return m; };
const ESM = "float nq=max(dot(n,v),0.);float pe=vn(vO*vec3(2.4,1.1,2.4)+3.);cor*=.97+.05*pe;cor*=mix(vec3(1.,.965,.90),vec3(1.),smoothstep(-.1,1.1,vO.y));cor=mix(cor,cor*vec3(.95,.985,1.04),smoothstep(1.7,2.7,vO.y)*.8);n=normalize(n+vec3(0.,.016,0.)*sin(vO.y*34.+2.5*pe)*smoothstep(.2,.8,vO.y));em+=vec3(.46,.52,.58)*pow(1.-nq,2.4)*.14+uCor*(.025+.20*uBri);";
/** esmalte branco brilhante; uBri = brilho extra */
export const matEsmalte = (u: { uBri: THREE.IUniform }) => solido({ cor: COR.dente, k: 0.93, rug: 0.11, esp: 1.1, sss: 0.10, unis: { ...u, ...CORTE }, decl: DC + "uniform float uBri;", extra: XC + ESM });
/** dente de vidro (S08): só o contorno, para a lateral do vizinho aparecer */
export const matVidro = (u: { uBri: THREE.IUniform; uVid: THREE.IUniform }) => vidroso({ cor: "#CFE6F2", k: 0.9, rug: 0.10, esp: 0.8, unis: u, decl: "uniform float uBri,uVid;", extra: "em+=vec3(.55,.80,.95)*pow(1.-max(dot(n,v),0.),2.6)*.5;" }, "(.05+.62*pow(1.-max(dot(n,v),0.),2.2))*uVid", false);
export const matGengiva = (u: ReturnType<typeof criaUGen>) => { const m = solido({ cor: COR.gengiva, k: 0.96, rug: 0.27, esp: 0.55, sss: 0.5, unis: { ...u, ...CORTE, uVe: { value: lin(COR.marca) } }, decl: DC + "uniform float uMa,uMg;uniform vec3 uMp,uVe;", extra: XC + `cor*=.94+.11*vn(vO*2.1);n=normalize(n+.045*(vec3(vn(vO*8.),vn(vO*8.+4.),vn(vO*8.+8.))-.5));em+=uCor*.035;
if(uMa>0.){vec3 q=vO-uMp;float l=(.105+.035*uMg)*uMa,w=.034*(1.+.25*uMg)*uMa;float yc=q.y-q.x*q.x*2.6-.10*q.x;float af=1.-.75*pow(min(abs(q.x)/l,1.),2.);float e=max(abs(yc)/(w*af),abs(q.x)/l);float k=smoothstep(1.12,.88,e)*smoothstep(-.2,.1,q.z+.35);float ha=exp(-pow(length(vec2(q.x,q.y*1.3))/.24,2.))*uMa;cor=mix(cor,cor*vec3(1.05,.62,.62),ha*(.35+.35*uMg));cor=mix(cor,uVe,k);em+=uVe*k*(.10+.20*uMg);rug=mix(rug,.16,k);}` }); m.vertexShader = VERT_G; return m; };
/** dentes em corte: esmalte branco por fora, miolo claro quente na face cortada */
export const matCorteDente = (u: { uBri: THREE.IUniform }) => vcor(solido({ cor: COR.dente, k: 1.0, rug: 0.2, esp: 0.6, sss: 0.10, unis: u, decl: "uniform float uBri;", extra: ESM + "float ct=smoothstep(.5,.9,vC.g)*smoothstep(.6,.9,n.z);cor=mix(cor,vec3(.80,.67,.48)*(.95+.08*vn(vO*6.)),smoothstep(.3,.7,vC.r)*ct*.85);rug=mix(rug,.45,ct);" }));
/** camada fina da gengiva em corte: rosa, com a borda de cima mais viva; uAc acende a camada */
export const matCorteGengiva = (u: ReturnType<typeof criaUGen>, a: { uAc: THREE.IUniform }) => { const m = vcor(solido({ cor: COR.gengiva, k: 0.98, rug: 0.34, esp: 0.40, sss: 0.45, unis: { ...u, ...a }, decl: "uniform float uAc;", extra: "float ct=smoothstep(.5,.9,vC.r)*smoothstep(.6,.9,n.z);cor=mix(cor,cor*vec3(1.05,1.14,1.12),ct);cor=mix(cor,uCor*vec3(.92,.70,.72),ct*smoothstep(.16,.04,vC.g));cor=mix(cor,uCor*vec3(.95,.78,.78),ct*smoothstep(.55,.72,vn(vec3(vO.xy*7.,2.)))*.5);cor*=.95+.09*vn(vO*3.);em+=uCor*(.03+.42*uAc*ct);" })); m.vertexShader = VERT_G; return m; };
/** osso claro poroso; uOs = 0 ainda apagado em rosa profundo .. 1 claro */
export const matOsso = (u: { uOs: THREE.IUniform }) => vcor(solido({ cor: COR.osso, k: 0.90, rug: 0.5, esp: 0.3, sss: 0.3, unis: u, decl: "uniform float uOs;", extra: "float ct=smoothstep(.5,.9,vC.r);float a=vn(vec3(vO.xy*6.,1.)),b=vn(vec3(vO.xy*12.,4.));float po=smoothstep(.58,.74,a*.6+b*.4)*ct;cor*=(1.-.26*po)*(.95+.08*b);float on=smoothstep(-.25,.15,uOs*2.9-1.95-vO.y);cor=mix(vec3(.34,.10,.13)*(.9+.3*a),cor,on);em+=cor*(.04+.10*on)+vec3(1.,.82,.5)*.35*on*(1.-smoothstep(.0,.35,uOs*2.9-1.95-vO.y))*step(uOs,.995);" }));
/** placa amarelada: uCr = 0 dentro do dente .. 1 crescida; uLi = altura acima da qual já saiu */
export const matPlaca = (u: { uCr: THREE.IUniform; uLi: THREE.IUniform }) => { const m = solido({ cor: COR.placa, k: 0.98, rug: 0.36, esp: 0.42, sss: 0.3, lado: THREE.DoubleSide, unis: { ...u, ...CORTE }, decl: DC + "uniform float uLi;", extra: XC + "if(vO.y>uLi+.10*(vn(vO*5.)-.5))discard;float a=vn(vO*6.5),b=vn(vO*15.);cor*=.78+.36*a+.10*b;n=normalize(n+.22*(vec3(vn(vO*12.),vn(vO*12.+4.),vn(vO*12.+8.))-.5));em+=uCor*.05;" }); m.vertexShader = VERT.replace("varying vec2 vUv;", "varying vec2 vUv;uniform float uCr;").replace("vec4(position,1.)", "vec4(position-normal*.15*(1.-uCr),1.)"); m.userData.disc = "uniform float uLi;"; m.userData.lim = "if(vO.y>uLi)discard;"; return m; };
