// Corte macro do folículo (base: kit arrancar-cilios), com tecido coral-suave, fio grafite, bulbo translúcido claro e um vaso azul-safira
// logo abaixo do fundo do canal, onde as bactérias caem.
import * as THREE from "three";
import { FUNDO, criaCorteFol, type EstadoC } from "../arrancar-cilios/corte";
import { COR, Fios, G, type P3, cl, lin, mix, sm, solido } from "./base";
export { FUNDO, type EstadoC };
export const VEIA: { y: number; r: number } = { y: -5.15, r: 0.62 };
export const criaFoliculo = () => {
  const c = criaCorteFol(); const g = new THREE.Group(); g.add(c.g); c.N.m.visible = false; c.C.m.visible = false;
  (c.M.m.material as THREE.ShaderMaterial).uniforms.uCor.value.copy(lin("#E3988E", 0.95)); c.u.uCo.value.copy(lin(COR.laranja)); c.u.uOr.value.copy(lin(COR.laranja)); c.u.uMn.value.copy(lin(COR.menta));
  (c.F.m.material as THREE.ShaderMaterial).uniforms.uCor.value.copy(lin(COR.grafite, 1.35)); c.uH.uOu.value.copy(lin("#E9D3BE")); c.uH.uOr.value.copy(lin(COR.ambar));
  // bulbo translúcido: marfim rosado com miolo aceso
  c.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.uniforms?.uNe) { m.uniforms.uCor.value.copy(lin("#F0DCC6", 0.95)); m.uniforms.uNe.value.copy(lin(COR.ambar)); } });
  // vaso azul-safira que cruza o bloco, com tinta laranja que começa no ponto de entrada
  const uV = { uF: { value: 0 }, uTi: { value: 0 }, uPt: { value: 0 }, uAr: { value: lin(COR.ar) }, uLa: { value: lin(COR.laranja) } };
  const V = new Fios(3, 90, 40, solido({ cor: COR.safira, k: 0.95, rug: 0.18, esp: 0.95, sss: 0.1, unis: uV, decl: "uniform float uF,uTi,uPt;uniform vec3 uAr,uLa;", extra: `float nv=max(dot(n,v),0.);float p=fract(vO.x*.16-uF+.06*vn(vO*2.));em+=uCor*(.20+.65*pow(1.-nv,2.))+uAr*smoothstep(.5,.85,p)*smoothstep(1.,.9,p)*.34;
float d=length(vec2(vO.x*.75,(vO.y+4.55)*1.0));float fr=smoothstep(uTi+.35,uTi-.55,d-.22*vn(vO*1.8))*smoothstep(0.,.25,uTi);cor=mix(cor,uLa,fr*.92);em=mix(em,uLa*(.35+.5*pow(1.-nv,2.)+.25*smoothstep(.5,.85,p)),fr);em+=uLa*uPt*exp(-d*d*3.2)*.9;` }));
  const eixoV = (x: number) => VEIA.y + 0.16 * Math.sin(x * 0.55 + 0.6) - 0.16 * Math.sin(0.6);
  V.poe(0, (t, o) => { const x = mix(-7.5, 7.5, t); o[0] = x; o[1] = eixoV(x); o[2] = 0.10; }, (t) => VEIA.r * (1 + 0.05 * Math.sin(t * 21)));
  V.poe(1, (t, o) => { o[0] = 2.4 + 1.7 * t; o[1] = eixoV(2.4 + 1.7 * t) + 2.0 * t ** 1.4; o[2] = 0.06; }, (t) => 0.30 * (1 - 0.72 * t)); V.poe(2, (t, o) => { o[0] = -2.3 - 1.9 * t; o[1] = eixoV(-2.3 - 1.9 * t) + 1.7 * t ** 1.4; o[2] = 0.06; }, (t) => 0.27 * (1 - 0.72 * t)); V.fim(); g.add(V.m);
  // passagem fina do fundo do canal ao vaso: abre com as bactérias
  const uP = { uK: { value: 0 }, uLa: { value: lin(COR.laranja) } }; const P = new Fios(1, 40, 24, solido({ cor: "#B86E5E", k: 0.8, rug: 0.35, esp: 0.5, unis: uP, decl: "uniform float uK;uniform vec3 uLa;", extra: "if(vUv.x>uK)discard;cor=mix(cor,uLa,.65);em+=uLa*(.30+.4*pow(max(dot(n,v),0.),2.));" }), false); g.add(P.m);
  P.poe(0, (t, o) => { o[0] = 0.05 * Math.sin(t * 3); o[1] = mix(FUNDO + 0.10, VEIA.y + VEIA.r * 0.8, t); o[2] = 0.02; }, (t) => 0.17 + 0.05 * Math.cos(t * 6.28)); P.fim();
  const zera = () => { g.visible = true; c.u.uTr.value.set(0, 0); c.u.uMe.value = c.u.uAl.value = c.u.uCic.value = c.u.uVz.value = 0; c.uH.uQ.value = c.uH.uMh.value = 0; c.uB.uAc.value = 0.5; c.uB.uPal.value = 0; uV.uTi.value = uV.uPt.value = 0; uP.uK.value = 0; P.m.visible = false; };
  const poe = (e: EstadoC) => { c.poe(e); c.N.m.visible = false; };
  return { g, c, V, uV, P, uP, zera, poe };
};
void G; void cl; void sm; void (0 as unknown as P3);
