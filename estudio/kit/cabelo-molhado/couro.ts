// Couro cabeludo em corte: bloco de pele estilizado com camadas, folículos com bulbo, fios saindo e curvando sob o travesseiro.
import * as THREE from "three";
import { G, LUZ, RUIDO, VERT, comSombra, lin } from "../braço/luz";
import { fbm3, lerp, rng, ruido3, smooth } from "../oleo/base";
import { COR, criaCuticula } from "./tubos";

const FOL = [-3.7, -2.25, -0.85, 0.65, 2.05, 3.5]; const PROF = [2.7, 3.2, 2.9, 3.3, 2.8, 3.1]; const DX = -0.62;
const N_TRAS = 66, SEG = 70, NTOT = FOL.length + N_TRAS;
const furos: [number, number][] = [];
{ const R = rng(303); let k = 0; while (furos.length < N_TRAS && k++ < 5000) { const x = (R() - 0.5) * 11, z = -0.75 - 7.5 * R(); if (furos.every(([a, b]) => Math.hypot(a - x, b - z) > 0.62) && FOL.every((a) => Math.hypot(a - x, z) > 0.8)) furos.push([x, z]); } }
const todos: [number, number][] = [...FOL.map((x) => [x, 0.02] as [number, number]), ...furos];
export const topoPele = (x: number, z: number) => { let h = -0.012 * x * x + 0.16 * fbm3(x * 0.5, 2, z * 0.5, 3) + 0.030 * ruido3(x * 2.6, 5, z * 2.6); for (const [a, b] of todos) { const d = (x - a) ** 2 + (z - b) ** 2; if (d < 0.5) h += 0.10 * Math.exp(-d / 0.055) - 0.17 * Math.exp(-d / 0.016); } return h; };
export const criaCouro = () => {
  const g = new THREE.Group(); const u = { ...G, uUmid: { value: 0 }, uBri: { value: 0 }, uFol: { value: FOL.map((x, i) => new THREE.Vector3(x, topoPele(x, 0), PROF[i])) }, uCor: { value: lin(COR.pele) } };
  const geoT = new THREE.PlaneGeometry(13, 9, 300, 220).rotateX(-Math.PI / 2).translate(0, 0, -4.5); { const p = geoT.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, topoPele(p.getX(i), p.getZ(i))); geoT.computeVertexNormals(); }
  const topo = comSombra(new THREE.Mesh(geoT, new THREE.ShaderMaterial({ vertexShader: VERT, side: THREE.DoubleSide, uniforms: u, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor;uniform float uUmid,uBri;${RUIDO}${LUZ}
    float cel(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));float d=length(o+.5+(h22(i+o)-.5)*.75-f);if(d<a){b=a;a=d;}else b=min(b,d);}return smoothstep(.0,.13,b-a);}
    void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);vec2 q=vO.xz;float ce=cel(q*3.4+vn(vec3(q*2.,1.))*.5);float e=.01;vec2 gr=vec2(vn(vec3((q+vec2(e,0.))*16.,2.))-vn(vec3((q-vec2(e,0.))*16.,2.)),vn(vec3((q+vec2(0.,e))*16.,2.))-vn(vec3((q-vec2(0.,e))*16.,2.)));n=normalize(n-vec3(gr.x,0.,gr.y)*.55);
    float po=smoothstep(.35,.75,vn(vec3(q*1.4,uT*.05+3.)))*uUmid;vec3 c=uCor*(.90+.12*vn(vO*2.))*mix(vec3(.93,.86,.83),vec3(1.),ce);c=mix(c,c*vec3(.93,.96,1.0)*.93,po*.6);vec3 r=ilumina(vP,n,v,c,mix(.55,.22,po),mix(.28,.65,po),.75,1.);
    vec3 h=normalize(uKeyDir+v);r+=uKeyCor*pow(max(dot(n,h),0.),90.)*po*.35;r+=lin_*uBri*po*.32;gl_FragColor=vec4(r,1.);}`.replace("lin_", "vec3(.35,.68,.86)") })));
  const geoF = new THREE.PlaneGeometry(13, 1, 300, 60); { const p = geoF.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + 0.5, t = topoPele(x, 0); p.setXYZ(i, x, lerp(-7.5, t, v), 0.03 * Math.sin(v * 40) * 0); } }
  const frente = comSombra(new THREE.Mesh(geoF, new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: u, side: THREE.DoubleSide, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform vec3 uCor;uniform vec3 uFol[${FOL.length}];uniform float uUmid,uBri;${RUIDO}${LUZ}
    float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
    float fol(vec2 p,out float di){float d=9.;di=9.;for(int i=0;i<${FOL.length};i++){vec3 q=uFol[i];vec2 a=vec2(q.x,q.y+.1),b=vec2(q.x+${DX.toFixed(2)},-q.z);vec2 w=p-a,s=b-a;float t=clamp(dot(w,s)/dot(s,s),0.,1.);float e=length(w-s*t);float c=e-mix(.155,.235,t);c=sm(c,length((p-b)*vec2(1.,.82))-.46,.22);d=min(d,c);di=min(di,sm(e-.115,length((p-b-vec2(0.,.02))*vec2(1.,.85))-.29,.16));}return d;}
    vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));float d=length(o+.5+(h22(i+o)-.5)*.8-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b-a);}
    void main(){vec2 p=vO.xy;float d=(1.-vUv.y)*7.5;vec3 n=vec3(0.,0.,1.);float w=.012;
    float pap=.30+.075*sin(p.x*5.3+sin(p.x*2.1)*1.5)+.03*vn(vec3(p.x*7.,1.,1.));vec3 co=mix(vec3(1.05,1.02,.98),vec3(1.),smoothstep(.05,.09,d))*uCor;vec3 ep=uCor*vec3(.93,.76,.70);vec3 de=uCor*vec3(1.,.90,.86);
    vec3 c=co;c=mix(c,ep,smoothstep(.07,.11,d));c=mix(c,de,smoothstep(pap-.02,pap+.03,d));float f1=vn(vec3(p.x*1.1+p.y*.4,p.y*5.5+sin(p.x*1.6)*.9,1.)),f2=vn(vec3(p.x*2.3-p.y*.5,p.y*11.+sin(p.x*2.2)*1.2,4.));c*=mix(1.,.86+.20*f1+.09*f2,smoothstep(pap,pap+.2,d));n.xy+=vec2(0.,(f1-.5)*.35+(f2-.5)*.2)*smoothstep(pap,pap+.2,d);
    float gd=smoothstep(3.75,4.0,d+.22*sin(p.x*1.7+1.));vec2 vo=vor(p*vec2(1.5,1.7)+3.);vec3 fat=mix(uCor*vec3(.90,.70,.60),uCor*vec3(1.08,.98,.84),smoothstep(.02,.16,vo.y));c=mix(c,fat*(1.08-.30*vo.x),gd);n.xy+=(vec2(vn(vec3(p*3.,7.)),vn(vec3(p*3.,9.)))-.5)*.7*gd;
    float di;float e=.02,k2;float s=fol(p,di);vec2 gr=vec2(fol(p+vec2(e,0.),k2)-fol(p-vec2(e,0.),k2),fol(p+vec2(0.,e),k2)-fol(p-vec2(0.,e),k2))/(2.*e);
    float dent=smoothstep(w,-w,s);vec3 ba=mix(uCor*vec3(.90,.66,.60),uCor*vec3(1.02,.84,.78),smoothstep(0.,-.09,s));ba=mix(ba,uCor*vec3(.80,.55,.50),smoothstep(w*2.,-w*2.,di)*.8);c=mix(c,ba,dent);c*=1.-.28*smoothstep(.10,.0,abs(s))*(1.-dent*.4);n.xy-=gr*dent*(1.-smoothstep(0.,.20,-s))*.95;n=normalize(n);
    vec3 v=normalize(uCam-vP);float um=uUmid*smoothstep(.9,.0,d)*smoothstep(.3,.7,vn(vec3(p*2.4,uT*.1)));vec3 r=ilumina(vP,n,v,c,mix(.5,.25,um),mix(.30,.6,um),.55,1.);r+=vec3(.35,.68,.86)*um*(.05+.30*uBri);gl_FragColor=vec4(r,1.);}` }))); g.add(topo, frente);
  const fios = criaCuticula(NTOT, SEG, 18, 8); fios.u.uF.value = 5.5; fios.u.uLev.value = 0.35; fios.u.uMol.value = 1; g.add(fios.m); const R = rng(12); const par = todos.map((_, i) => ({ az: (R() - 0.5) * 0.9, r: 0.078 + 0.022 * R(), l: 5.0 + 2.5 * R(), h: R(), k: i, t: R() }));
  /** ab = quanto o travesseiro aperta (0 livre .. 1 deitado) */
  const poe = (ab: number, bal = 0) => { todos.forEach(([x0, z0], i) => { const a = par[i], fr = i < FOL.length; const y0 = topoPele(x0, z0); let x = x0, y = y0, z = z0; const nR = fr ? 22 : 6; if (fr) for (let s = 0; s <= nR; s++) { const u = s / nR; fios.p(i, s, lerp(x0 + DX, x0, u), lerp(-PROF[i] - 0.02, y0, u), 0.05 * smooth(0, 0.6, u), a.r * lerp(0.9, 1.15, u) * (s === 0 ? 0 : 1)); } else for (let s = 0; s <= nR; s++) { const u = s / nR; fios.p(i, s, x0 - 0.06 * (1 - u), y0 - 0.35 * (1 - u), z0, a.r); }
      const m = SEG - nR, ds = a.l / m; x = x0; y = y0; z = fr ? 0.05 : z0; for (let s = 1; s <= m; s++) { const u = s / m; const teto = 1.0 + 0.55 * a.h; const an0 = 1.28 - 0.25 * a.t; const livre = lerp(an0, 0.55 - 0.3 * a.h, smooth(0, 0.8, u)) + bal * 0.05 * Math.sin(u * 4 + i); const press = lerp(an0, -0.02, smooth(0, 0.20 + 0.06 * a.h, u)); let an = lerp(livre, press, ab); if (ab > 0.5 && y > teto) an = Math.min(an, 0); x += Math.cos(an) * Math.cos(a.az) * ds; z += Math.cos(an) * Math.sin(a.az) * ds * (fr ? 0.35 : 1); y += Math.sin(an) * ds; fios.p(i, nR + s, x, y, z, a.r * Math.pow(1 - u, 0.12) * (s === m ? 0 : 1)); } }); fios.sobe(); };
  return { g, u, fios, poe, todos };
};
