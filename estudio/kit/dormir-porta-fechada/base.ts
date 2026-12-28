// Kit "dormir-porta-fechada": cores reservadas, madeira, tecido, luar com a sombra da janela e peças de caixa. 1 unidade = 1 m do quarto
// (que é uma maquete em miniatura: 1 unidade = ~10 cm reais). Tudo é recalculado a partir do quadro; nada guarda estado.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { G, LUZ, RUIDO, T, cl, comSombra, lin, mix, sm, solido, type OpSolido } from "../arrancar-cilios/malha";

export { G, LUZ, RUIDO, T, cl, comSombra, lin, mix, sm, solido, RoundedBoxGeometry };
export const COR = { madeira: "#D9B38C", metal: "#B8BCC6", coberta: "#2F5D8A", ar: "#7FB7D9", gas: "#9FB8A8", ambar: "#E0A458", menta: "#6ED3CF", laranja: "#F08A3C", fumaca: "#6B7280", noite: "#141C33" };
/** luar: a janela projetada pelo raio da lua (caixilho em sombra); uLua = força */
export const LUA = { uLua: { value: 1 }, uJan: { value: new THREE.Vector4(-1.35, 1.52, 0.46, 0.56) }, uLuaD: { value: new THREE.Vector3(0.40, -0.62, 0.70) } };
export const D_LUAR = `uniform float uLua;uniform vec4 uJan;uniform vec3 uLuaD;
float luar(vec3 p){if(p.z<.0)return 0.;vec3 q=p-uLuaD*(p.z/uLuaD.z);vec2 e=(q.xy-uJan.xy);float s=.018+.030*p.z;vec2 b=smoothstep(vec2(s),vec2(-s),abs(e)-uJan.zw);float c=smoothstep(.0,s*1.3,abs(e.x)-.012)*smoothstep(.0,s*1.3,abs(e.y-.10)-.012);return b.x*b.y*(.25+.75*c);}
`;
export type OpMat = OpSolido & { lua?: number };
/** sólido de estúdio que também recebe o luar da janela */
export const mat = (o: OpMat) => (o.lua ? solido({ ...o, unis: { ...LUA, ...(o.unis ?? {}) }, decl: D_LUAR + (o.decl ?? ""), extra: (o.extra ?? "") + `float lu=luar(vP)*uLua*clamp(dot(n,-normalize(uLuaD))*.8+.25,0.,1.)*${o.lua.toFixed(2)};em+=(cor*vec3(.75,1.0,1.55)+vec3(.010,.016,.030))*lu;` }) : solido(o));
/** madeira com veio ao longo de y (eixo 1), x (0) ou z (2) */
export const madeira = (cor = COR.madeira, k = 1, eixo = 1, o: Partial<OpMat> = {}) => mat({ cor, k, rug: 0.46, esp: 0.42, ...o, extra: `vec3 q=${["vO.yxz", "vO.xyz", "vO.xzy"][eixo]};q+=vec3(uSem*3.1,uSem*7.,uSem);float an=vn(vec3(q.x*5.,q.y*.9,q.z*4.)+vn(q*vec3(3.,.8,3.))*.8);float ve=.5+.5*sin((q.x*17.+an*7.+vn(vec3(q.x*6.,q.y*.7,2.))*4.)*2.1);float fi=vn(vec3(q.x*210.,q.y*7.,q.z*60.));float per=1.-smoothstep(4.,11.,length(uCam-vP));cor*=.86+.14*ve+.16*(fi-.5)*per;cor=mix(cor,cor*vec3(.80,.68,.56),smoothstep(.60,.96,ve)*.42);rug=.40+.16*fi;` + (o.extra ?? ""), decl: "uniform float uSem;" + (o.decl ?? ""), unis: { uSem: { value: 0 }, ...(o.unis ?? {}) } });
/** tecido com trama fina que some de longe e borda aveludada */
export const tecido = (cor: string, k: number, extra = "", o: Partial<OpMat> = {}) => mat({ cor, k, rug: 0.85, esp: 0.10, lado: THREE.DoubleSide, ...o, extra: `float dc=length(uCam-vP);float per=1.-smoothstep(2.2,4.6,dc);vec2 qt=vUv*330.;n=normalize(n+vec3(cos(qt.x*3.14),0.,cos(qt.y*3.14))*.045*per+(vec3(vn(vO*32.),vn(vO*32.+3.),vn(vO*32.+6.))-.5)*.10);cor*=(.90+.18*vn(vO*9.));${extra}float nvt=max(dot(n,v),0.);em+=cor*pow(1.-nvt,2.5)*(uCeu+uFrente)*.9;` });
export const cx = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.ShaderMaterial, r = 0.01, seg = 4) => { const k = T(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m); k.position.set(x, y, z); return k; };
export const semente = (m: THREE.ShaderMaterial, s: number) => { m.uniforms.uSem.value = s; return m; };
/** parede sem sombra projetada (a luz do estúdio entra por cima e pela frente) */
export const semSombra = (m: THREE.Mesh) => { delete m.userData.prof; m.frustumCulled = false; return m; };
export const METAL = () => solido({ cor: COR.metal, metal: 0.85, rug: 0.42, esp: 0.9 });

/** folha da porta com quadro, almofadas em relevo e maçaneta nos dois lados; origem no pé, no meio. Vira em torno da dobradiça (x = -W/2) */
export const PW = 1.0, PH = 2.08;
export const criaPorta = (o: { batente?: boolean; costas?: boolean } = {}) => {
  const g = new THREE.Group(), eixo = new THREE.Group(), f = new THREE.Group(); const W = PW, H = PH, E = 0.045; eixo.position.x = -W / 2; f.position.x = W / 2; eixo.add(f); g.add(eixo);
  const mv = (s: number, k = 1) => semente(madeira(COR.madeira, k, 1), s), mh = (s: number, k = 1) => semente(madeira(COR.madeira, k, 0), s);
  const es = 0.125; f.add(cx(es, H, E, -W / 2 + es / 2, H / 2, 0, mv(1), 0.007), cx(es, H, E, W / 2 - es / 2, H / 2, 0, mv(2), 0.007));
  const tr: [number, number][] = [[0.11, 0.22], [0.90, 0.15], [H - 0.065, 0.13]]; tr.forEach(([y, h], i) => f.add(cx(W - 2 * es + 0.004, h, E - 0.002, 0, y, 0, mh(3 + i), 0.006))); f.add(cx(0.10, H - 0.2, E - 0.004, 0, H / 2, 0, mv(7), 0.006));
  const vao: [number, number][] = [[0.22, 0.825], [0.975, H - 0.13]]; let s = 10; for (const [a, b] of vao) for (const lx of [-1, 1]) { const w = (W - 2 * es - 0.10) / 2, xc = lx * (0.05 + w / 2), h = b - a, yc = (a + b) / 2;
    f.add(cx(w + 0.01, h + 0.01, 0.014, xc, yc, 0, mv(s++, 0.80), 0.002)); for (const lz of [1, -1]) { // almofada chanfrada
      const sh = new THREE.Shape(); const p = 0.034, a1 = w / 2 - p, b1 = h / 2 - p; sh.moveTo(-a1, -b1); sh.lineTo(a1, -b1); sh.lineTo(a1, b1); sh.lineTo(-a1, b1); sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.002, bevelEnabled: true, bevelThickness: 0.013, bevelSize: 0.028, bevelOffset: -0.004, bevelSegments: 5 }); if (lz < 0) ge.rotateY(Math.PI); ge.translate(0, 0, lz * 0.004); const m = T(ge, mv(s++)); m.position.set(xc, yc, 0); f.add(m);
      const fr = (ww: number, hh: number, x: number, y: number, mm: THREE.ShaderMaterial) => f.add(cx(ww, hh, 0.012, xc + x, yc + y, lz * 0.017, mm, 0.005)); fr(0.016, h, -w / 2 + 0.006, 0, mv(s, 0.92)); fr(0.016, h, w / 2 - 0.006, 0, mv(s + 1, 0.92)); fr(w, 0.016, 0, h / 2 - 0.006, mh(s + 2, 0.92)); fr(w, 0.016, 0, -h / 2 + 0.006, mh(s + 3, 0.92)); } }
  for (const lz of [1, -1]) { const m = new THREE.Group(); const X = W / 2 - 0.066, Y = 1.0; const R = (ge: THREE.BufferGeometry) => { const k = T(ge, METAL()); m.add(k); return k; }; // roseta, alavanca e fechadura
    R(new RoundedBoxGeometry(0.058, 0.235, 0.012, 6, 0.0058)).position.set(0, -0.05, 0.006); R(new THREE.CylinderGeometry(0.0125, 0.015, 0.052, 32).rotateX(Math.PI / 2)).position.set(0, 0, 0.036); const c = new THREE.CatmullRomCurve3([[0, 0, 0.058], [-0.020, 0.001, 0.063], [-0.07, 0.003, 0.062], [-0.135, -0.003, 0.056]].map((p) => new THREE.Vector3(...(p as [number, number, number])))); R(new THREE.TubeGeometry(c, 48, 0.0125, 20)); R(new THREE.SphereGeometry(0.0125, 24, 16)).position.set(-0.135, -0.003, 0.056); R(new THREE.SphereGeometry(0.0135, 24, 16)).position.set(0, 0, 0.058);
    const bu = T(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 28).rotateX(Math.PI / 2), solido({ cor: "#2A2F3D", rug: 0.4, esp: 0.6 })); bu.position.set(0, -0.115, 0.0125); m.add(bu); m.position.set(X, Y, lz * E / 2); m.scale.z = lz; if (lz < 0) m.traverse((x) => { const q = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (q) q.side = THREE.BackSide; }); f.add(m); }
  for (const y of [0.22, 1.04, 1.86]) { const d = T(new THREE.CapsuleGeometry(0.0095, 0.085, 6, 20), METAL()); d.position.set(-W / 2 - 0.004, y, E / 2 + 0.004); g.add(d); }
  if (o.batente !== false) for (const lz of o.costas ? [1, -1] : [1]) { const b = new THREE.Group(); const L = 0.115, z = 0.022; const p = (w: number, h: number, x: number, y: number, s: number, hz = false) => { b.add(cx(w, h, 0.040, x, y, z, semente(madeira(COR.madeira, 0.98, hz ? 0 : 1), s), 0.009)); }; // guarnição com dois filetes
    const xi = W / 2 + 0.012; p(L, H + 0.02 + L, -xi - L / 2, (H + 0.02 + L) / 2, 31); p(L, H + 0.02 + L, xi + L / 2, (H + 0.02 + L) / 2, 32); p(2 * xi, L, 0, H + 0.02 + L / 2, 33, true);
    const fi = (w: number, h: number, x: number, y: number, s: number, hz = false) => b.add(cx(w, h, 0.054, x, y, z + 0.004, semente(madeira(COR.madeira, 0.94, hz ? 0 : 1), s), 0.007)); fi(0.022, H + 0.02 + L, -xi - L + 0.016, (H + 0.02 + L) / 2, 34); fi(0.022, H + 0.02 + L, xi + L - 0.016, (H + 0.02 + L) / 2, 35); fi(2 * (xi + L), 0.022, 0, H + 0.02 + L - 0.012, 36, true);
    b.position.z = lz > 0 ? 0 : -0.14; b.scale.z = lz; if (lz < 0) b.traverse((x) => { const q = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (q) q.side = THREE.BackSide; }); g.add(b); }
  // forro do vão (jambas), na espessura da parede
  const fo = (w: number, h: number, x: number, y: number, s: number) => g.add(cx(w, h, 0.14, x, y, -0.07, semente(madeira(COR.madeira, 0.72), s), 0.003)); fo(0.014, H + 0.02, -W / 2 - 0.018, H / 2, 41); fo(0.014, H + 0.02, W / 2 + 0.018, H / 2, 42); fo(W + 0.05, 0.014, 0, H + 0.022, 43);
  eixo.position.z = -0.045; for (const c of g.children) if (c !== eixo && (c as THREE.Mesh).isMesh && c.position.z > 0) c.position.z -= 0.045; f.position.y = 0.018; return { g, eixo, f };
};
