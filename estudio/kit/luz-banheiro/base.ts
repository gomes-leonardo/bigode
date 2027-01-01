// Kit "luz-banheiro": cores reservadas do pedido e a luz que passa pela fresta da porta. 1 unidade = 1 m no quarto.
// A faixa de luz não é uma textura: cada ponto do quarto é ligado à lâmpada do banheiro e só acende se a reta passa pela fresta real
// (entre a borda da porta e o batente). Por isso ela afina e some sozinha quando a porta se fecha. Nada guarda estado.
import * as THREE from "three";
import { lin } from "../sede-noite/base";

export * from "../sede-noite/base";
export { tecido } from "../dormir-porta-fechada/base";
/** amarelo = luz do banheiro e cérebro aceso; branco = travesseiro; claro = cérebro; roxo = melatonina; menta = OK */
export const CB = { amarelo: "#F6C453", noite: "#10162B", branco: "#F6F8FC", claro: "#A9CBEE", roxo: "#8E6BE0", menta: "#6ED3CF", palpebra: "#E3B3A6", laranja: "#F0803A", coberta: "#2B3F7C" };
export const BANHO = {
  uBaL: { value: new THREE.Vector3(0.455, 2.35, -1.75) }, // lâmpada do banheiro
  uBaP: { value: new THREE.Vector4(0.35, -0.5, 0, 0) }, // borda da porta (x, z), força da luz, luz rebatida
  uBaC: { value: lin(CB.amarelo) },
  uBaT: { value: new THREE.Vector4(0, -9, 0, 0.2) }, // travesseiro (centro e raio) para a sombra dele
  uBaO: { value: new THREE.Vector4(0, -9, 0, 0.1) }, // olho, idem
};
/** porta aberta em `a` graus para dentro do banheiro */
export const abrePorta = (a: number) => { const r = (a * Math.PI) / 180; BANHO.uBaP.value.x = -0.5 + Math.cos(r); BANHO.uBaP.value.y = -0.045 - Math.sin(r); };
export const GLSL_BANHO = /* glsl */ `uniform vec3 uBaL,uBaC;uniform vec4 uBaP,uBaT,uBaO;
float baSo(vec3 p,vec3 d,vec4 e){vec3 m=p-e.xyz;m.y*=2.4;vec3 k=vec3(d.x,d.y*2.4,d.z);float t=-dot(m,k)/dot(k,k);if(t<=0.||dot(m,m)<e.w*e.w*1.7)return 1.;return smoothstep(e.w*.72,e.w*1.06,length(m+k*t));}
float fresta(vec3 p){if(p.z<-.012)return 1.;vec3 d=p-uBaL;float s=.006+.018*max(p.z,0.);vec2 q=uBaL.xy-d.xy*(uBaL.z/d.z);float x2=uBaL.x+d.x*((uBaP.y-uBaL.z)/d.z);
float vao=smoothstep(.0,.035,.5-uBaP.x);float b=step(2.2,p.z)*step(p.y,.10)>.5?0.:1.;
return vao*b*smoothstep(-s,s,x2-uBaP.x)*smoothstep(s,-s,q.x-.5)*smoothstep(s,-s,q.y-2.08);}
vec3 banho(vec3 p,vec3 n,vec3 v,vec3 cor,float rug,float esp){if(uBaP.z<=0.&&uBaP.w<=0.)return vec3(0.);vec3 l=uBaL-p;float r=length(l);l/=r;float nl=clamp((dot(n,l)+.22)/1.22,0.,1.);
cor=mix(cor,vec3(dot(cor,vec3(.35,.45,.2))),p.z<-.012?0.:.35);float k=p.z<-.012?.66:fresta(p)*(1.55/(1.+.055*r*r));if(p.z>=0.)k*=baSo(p,l,uBaT)*baSo(p,l,uBaO);
vec3 h=normalize(l+v);float g=mix(90.,6.,rug);vec3 c=uBaC*uBaP.z*k*(cor*nl*1.9+vec3(.10)*esp*pow(max(dot(n,h),0.),g)*step(0.,dot(n,l)));
vec2 a=vec2(.42,.0),e=vec2(.33,2.9);vec2 w=e-a;float t=clamp(dot(p.xz-a,w)/dot(w,w),0.,1.);vec3 o=vec3(a+w*t,0.);vec3 m=vec3(o.x,mix(.05,.55,smoothstep(.7,.8,t)),o.y)-p;float D=length(m);
c+=uBaC*uBaP.w*cor*exp(-D*1.55)*(.35+.65*clamp(dot(n,m/max(D,1e-3))*.6+.4,0.,1.));return c;}
`;
/** ensina todos os materiais sólidos de um grupo a receber a luz da fresta */
export const comBanho = (g: THREE.Object3D) => { const vi = new Set<THREE.ShaderMaterial>(); g.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (!m?.isShaderMaterial || vi.has(m) || !m.fragmentShader.includes("vec3 ilumina(") || m.fragmentShader.includes("uBaL")) return; vi.add(m); Object.assign(m.uniforms, BANHO); m.fragmentShader = m.fragmentShader.replace("varying vec2 vUv;", "varying vec2 vUv;\n" + GLSL_BANHO).replace("gl_FragColor=vec4(c+em,1.);", "c+=banho(vP,n,v,cor,rug,esp);gl_FragColor=vec4(c+em,1.);"); m.needsUpdate = true; }); return g; };
/** troca um trecho do shader em todos os materiais do grupo (ex.: distância em que a trama do tecido some) */
export const troca = (g: THREE.Object3D, de: string, para: string) => { g.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.isShaderMaterial && m.fragmentShader.includes(de)) m.fragmentShader = m.fragmentShader.replace(de, para); }); return g; };
/** casca de revolução em torno do eixo x cortada ao meio (fica a metade de trás, z < 0), com as duas faces do corte. Contorno em (x, r) */
export const meiaCasca = (c: [number, number][], seg = 96) => {
  const la = new THREE.LatheGeometry([...c, c[0]].map(([x, r]) => new THREE.Vector2(Math.max(r, 0.0001), x)), seg, Math.PI / 2, Math.PI); la.rotateZ(-Math.PI / 2); // eixo y vira x
  const fa = [1, -1].map((s) => { const sh = new THREE.Shape(c.map(([x, r]) => new THREE.Vector2(x, s * r))); return new THREE.ShapeGeometry(sh, 4); }); return { la, fa };
};
