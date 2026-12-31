// Objetos do kit "cabelo-cacheado-frizz": ponto de interrogação laranja, gotinha de óleo, relógio na paleta ameixa e o laço que segura a mecha.
import * as THREE from "three";
import { criaRelogio } from "../cabelo-preso/objetos";
import { COR, Fios, G, LUZ, PRE, RUIDO, T, grupo, lin, solido, v3 } from "./base";

/** "?" em tubo roliço, altura ~2,9 (centro em 0) */
export const criaPergunta = () => {
  const u = { uB: { value: 0 } }; const m = () => solido({ cor: COR.laranja, k: 1, rug: 0.20, esp: 0.9, sss: 0.15, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.14+.55*uB);" });
  const c = new THREE.CatmullRomCurve3(([[-0.80, 0.62], [-0.70, 1.12], [-0.22, 1.44], [0.36, 1.36], [0.76, 0.96], [0.70, 0.42], [0.32, 0.06], [0.04, -0.24], [0, -0.66]] as [number, number][]).map(([x, y]) => v3(x, y, 0)), false, "centripetal");
  const g = grupo(T(new THREE.TubeGeometry(c, 160, 0.25, 30), m())); for (const [p, r] of [[c.getPoint(0), 0.25], [c.getPoint(1), 0.25], [v3(0, -1.24, 0), 0.31]] as [THREE.Vector3, number][]) { const e = T(new THREE.SphereGeometry(r, 36, 26), m()); e.position.copy(p); g.add(e); } return { g, u };
};
/** gotinha de óleo dourado em forma de pingo (raio 1) */
export const criaOleo = () => {
  const p = Array.from({ length: 50 }, (_, i) => { const t = i / 49, a = Math.PI * t, c = Math.max(0, (t - 0.5) * 2); return new THREE.Vector2(Math.max(1e-4, Math.sin(a) * (1 - 0.42 * c ** 1.2)), -Math.cos(a) * (1 + 0.95 * c ** 2.2)); });
  const m = new THREE.ShaderMaterial({ ...PRE, uniforms: { ...G, uC: { value: lin(COR.capa) } }, vertexShader: "varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec3 vP,vN;uniform vec3 uC;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.),f=pow(1.-nv,2.);float ca=pow(clamp(dot(n,-normalize(uKeyDir-v*dot(uKeyDir,v)))*.5+.5,0.,1.),2.6);vec3 c=uC*vec3(1.,.86,.62)*(.34+1.0*ca+.55*f);float a=clamp(.72+.3*f+.3*ca,0.,1.);c*=a;c+=vec3(1.,.96,.86)*(smoothstep(.955,.985,dot(n,normalize(uKeyDir+v)))*1.7+smoothstep(.97,.99,dot(n,normalize(uFrenteDir+v)))*.9);gl_FragColor=vec4(c,a);}` });
  const k = T(new THREE.LatheGeometry(p, 56), m, false); k.renderOrder = 12; return k;
};
/** relógio de mesa com a carcaça ameixa-rosada */
export const criaRelogioAmeixa = () => { const r = criaRelogio(); const azul = lin("#3C5FA8", 0.95); r.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; const c = m?.uniforms?.uCor?.value as THREE.Color | undefined; if (!c) return; if (Math.abs(c.r - azul.r) + Math.abs(c.b - azul.b) < 0.01) c.copy(lin("#8E5A86")); else if (m!.uniforms.uMetal.value > 0.5) c.copy(lin("#D8C3B4")); }); return r; };
/** laço de cetim que junta a mecha no alto */
export const criaLaco = () => { const F = new Fios(3, 120, 16, solido({ cor: "#5A3668", k: 0.9, rug: 0.5, esp: 0.4, sss: 0.15, extra: "cor*=.85+.22*sin(vUv.x*260.+vUv.y*2.);" })); for (let k = 0; k < 3; k++) F.poe(k, (t, o) => { const a = t * Math.PI * 2; const r = 1.42 + 0.04 * Math.sin(a * 3 + k); o[0] = r * Math.cos(a); o[2] = r * Math.sin(a); o[1] = (k - 1) * 0.42 + 0.10 * Math.sin(a * 2 + k * 2); }, () => 0.27); F.fim(); return F.m; };
/** punho de cetim que arremata a mão escultural (a mão termina aqui: sem braço nem corpo) */
export const criaPunho = () => { const p = ([[1.45, -0.9], [1.80, -1.15], [1.98, -1.5], [2.0, -3.4], [1.92, -4.2], [1.55, -4.75], [0.9, -4.98], [0.0001, -5.02]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)); const m = T(new THREE.LatheGeometry(new THREE.SplineCurve(p.reverse()).getPoints(70), 72).scale(1.08, 1, 0.80), solido({ cor: "#4B2E57", k: 0.9, rug: 0.85, esp: 0.10, sss: 0.10, lado: THREE.DoubleSide, extra: "float fr=smoothstep(.10,.0,abs(vO.y+1.75))+smoothstep(.10,.0,abs(vO.y+2.05));cor*=1.-.25*min(fr,1.);" })); m.position.set(0, 0, 0.55); return m; };
