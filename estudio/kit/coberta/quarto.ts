// Quarto do casal à noite: piso, paredes, janela com lua, cortinas, cama, mesa e abajur apagado, ventilador de pedestal, relógio.
// Coordenadas: metros, colchão em y=0, piso em y=-0,55, cabeceira em -z. Também o quarto do bebê (berço, porta, relógio).
import * as THREE from "three";
import { G, RUIDO, mat, type OpMat } from "./luz";
import { bola, caixaR, cil, geoDe, torno, tubo, une, type Pacote } from "./malhas";

export const PISO = -0.55;
export const poe = (g: THREE.BufferGeometry, m: THREE.Material | OpMat, pai: THREE.Object3D, sombra = true) => {
  const k = new THREE.Mesh(g, m instanceof THREE.Material ? m : mat(m)); if (sombra) k.layers.enable(1); pai.add(k); return k;
};
const giraX = (g: THREE.BufferGeometry, a: number) => { g.rotateX(a); return g; };

/** céu da janela: degradê noturno, estrelas fixas e lua */
export const matCeu = () => new THREE.ShaderMaterial({
  uniforms: { uLuaP: { value: new THREE.Vector2(-0.18, 0.42) }, uMadr: { value: 0 }, uT: G.uT },
  vertexShader: "varying vec2 vU;void main(){vU=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `precision highp float;varying vec2 vU;uniform vec2 uLuaP;uniform float uMadr,uT;${RUIDO}
  void main(){float y=vU.y*.6+.5;vec3 a=mix(vec3(.20,.30,.62),vec3(.045,.085,.26),smoothstep(.0,1.,y));a=mix(a,mix(vec3(.05,.11,.27),vec3(.012,.028,.10),smoothstep(0.,1.,y)),uMadr);
  float n=vn2(vU*vec2(2.4,5.)+vec2(uT*.03,0.))*.6+vn2(vU*vec2(6.,11.)+vec2(uT*.05,3.))*.4;a+=vec3(.10,.14,.26)*smoothstep(.5,.85,n)*(1.-uMadr*.7);
  vec2 q=vU*17.;vec2 i=floor(q);float s=h12(i);vec2 r=h22(i+3.)*.6+.2;a+=vec3(1.1,1.2,1.5)*step(.80,s)*smoothstep(.075,.0,length(fract(q)-r))*(.5+uMadr);
  float d=length(vU-uLuaP);float m=smoothstep(.133,.126,d);vec2 e=(vU-uLuaP)/.13;float cr=vn2(e*2.3+4.)*.6+vn2(e*5.+1.)*.4;
  a=mix(a,vec3(1.9,2.05,2.35)*(.74+.34*cr)*(1.-.25*d/.13),m);a+=vec3(.35,.48,.9)*exp(-max(d-.12,0.)*6.)*.42;gl_FragColor=vec4(a,1.);}`,
});
/** feixe de luar: lâminas translúcidas que vão da janela à cama */
const matFeixe = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: G.uT, uK: { value: 1 } },
  vertexShader: "varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `precision highp float;varying vec2 vU;varying vec3 vP;uniform float uT,uK;${RUIDO}void main(){float b=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x)*smoothstep(0.,.08,vU.y)*smoothstep(1.,.35,vU.y);b*=.55+.7*vn(vP*vec3(2.2,1.2,1.2)+vec3(uT*.10,-uT*.06,0.));gl_FragColor=vec4(vec3(.20,.29,.55)*b*.115*uK,1.);}` });

export type Cortina = { m: THREE.Mesh; lado: number; larg: number; x0: number; z: number; y0: number; y1: number };
const NCX = 64, NCY = 22;
export const criaCortina = (x0: number, larg: number, z: number, y0: number, y1: number, lado: number, pai: THREE.Object3D, cor = "#5A6796"): Cortina => {
  const g = new THREE.PlaneGeometry(1, 1, NCX, NCY); const m = poe(g, { cor, rug: 0.85, esp: 0.04, vel: 0.6, enr: 0.45, tipo: ["TECIDO"], lado: THREE.DoubleSide }, pai, false); m.frustumCulled = false;
  return { m, lado, larg, x0, z, y0, y1 };
};
export const moveCortina = (c: Cortina, vento: number, fase: number) => {
  const p = c.m.geometry.attributes.position as THREE.BufferAttribute; const a = p.array as Float32Array;
  for (let j = 0; j <= NCY; j++) for (let i = 0; i <= NCX; i++) {
    const u = i / NCX, v = j / NCY; const k = (j * (NCX + 1) + i) * 3; const s = v * v; const ab = 1 - 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.2));
    const on = Math.sin(u * 44 + 0.6 * Math.sin(v * 3)) * 0.030 + Math.sin(u * 19 + 1.1) * 0.016;
    a[k] = c.x0 + c.lado * (u * c.larg * ab) + vento * s * 0.10 * (0.5 + u) * c.lado; a[k + 1] = c.y1 + (c.y0 - c.y1) * v + vento * s * 0.02;
    a[k + 2] = c.z + on * (0.7 + 0.5 * v) + vento * s * (0.16 * (0.4 + u) + 0.045 * Math.sin(u * 7 - fase + v * 2));
  }
  p.needsUpdate = true; c.m.geometry.computeVertexNormals();
};

export const criaQuarto = (ob: Pacote) => {
  const q = new THREE.Group(); const mad: OpMat = { cor: "#3E2A22", cor2: "#7A543C", rug: 0.45, esp: 0.35, tipo: ["MADEIRA"], eixo: [1, 1, 1] };
  const plano = new THREE.PlaneGeometry(9, 9); plano.rotateX(-Math.PI / 2); plano.translate(0, PISO, 1); poe(plano, { cor: "#33262B", cor2: "#5E4640", rug: 0.42, esp: 0.35, tipo: ["PISO"] }, q, false);
  // tapete felpudo
  const tp = caixaR([0.35, PISO + 0.012, 0.75], [3.4, 0.024, 2.2], 0.012); poe(tp, { cor: "#4A5078", rug: 0.95, esp: 0.02, vel: 0.9, enr: 0.3, tipo: ["TECIDO"] }, q, false);
  // paredes com o vão da janela
  const par: OpMat = { cor: "#27355F", rug: 0.9, esp: 0.05, tipo: ["PAREDE"] }; const J = { x0: -1.62, x1: -0.12, y0: 0.52, y1: 1.92, z: -1.95 };
  const chapa = (x0: number, x1: number, y0: number, y1: number) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, J.z); return g; };
  poe(une([chapa(-2.35, J.x0, PISO, 2.6), chapa(J.x1, 4, PISO, 2.6), chapa(J.x0, J.x1, PISO, J.y0), chapa(J.x0, J.x1, J.y1, 2.6)]), par, q, false);
  const esq = new THREE.PlaneGeometry(9, 3.2); esq.rotateY(Math.PI / 2); esq.translate(-2.35, PISO + 1.6, 2.4); poe(esq, par, q, false);
  const teto = new THREE.PlaneGeometry(9, 9); teto.rotateX(Math.PI / 2); teto.translate(0, 2.6, 1); poe(teto, { cor: "#1D2848", rug: 0.9, esp: 0 }, q, false);
  // moldura e caixilho
  const jx = (J.x0 + J.x1) / 2, jy = (J.y0 + J.y1) / 2, w = J.x1 - J.x0, h = J.y1 - J.y0; const br: OpMat = { cor: "#C9CFE2", rug: 0.5, esp: 0.25 };
  poe(une([caixaR([jx, J.y0 - 0.03, J.z + 0.05], [w + 0.26, 0.06, 0.18], 0.015), caixaR([jx, J.y1 + 0.03, J.z + 0.01], [w + 0.18, 0.08, 0.08], 0.012), caixaR([J.x0 - 0.03, jy, J.z + 0.01], [0.08, h, 0.08], 0.012), caixaR([J.x1 + 0.03, jy, J.z + 0.01], [0.08, h, 0.08], 0.012), caixaR([jx, jy, J.z - 0.02], [0.045, h, 0.05], 0.01), caixaR([jx, J.y0 + h * 0.62, J.z - 0.02], [w, 0.04, 0.05], 0.01)]), br, q, false);
  const ceuM = matCeu(); const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), ceuM); ceu.position.set(jx, jy, J.z - 0.22); q.add(ceu);
  // cortinas e varão
  poe(une([cil([J.x0 - 0.42, J.y1 + 0.17, J.z + 0.16], [J.x1 + 0.42, J.y1 + 0.17, J.z + 0.16], 0.014), bola([J.x0 - 0.43, J.y1 + 0.17, J.z + 0.16], 0.03), bola([J.x1 + 0.43, J.y1 + 0.17, J.z + 0.16], 0.03)]), { cor: "#8A6A4A", rug: 0.35, esp: 0.8 }, q, false);
  const cort = [criaCortina(J.x0 - 0.36, 0.60, J.z + 0.16, PISO + 0.05, J.y1 + 0.17, 1, q), criaCortina(J.x1 + 0.36, 0.60, J.z + 0.16, PISO + 0.05, J.y1 + 0.17, -1, q)];
  // cama
  const cama = new THREE.Group(); q.add(cama);
  poe(caixaR([0, -0.13, 0], [1.6, 0.26, 2.0], 0.055, 5), { cor: "#C3CBE2", rug: 0.8, esp: 0.05, vel: 0.25, enr: 0.2, tipo: ["TECIDO"] }, cama);
  poe(une([caixaR([0, -0.13, 1.0], [1.42, 0.008, 0.03], 0.003)]), { cor: "#9CA7C9", rug: 0.8, esp: 0.05 }, cama, false);
  poe(caixaR([0, -0.36, 0], [1.68, 0.24, 2.08], 0.03), { ...mad, eixo: [1, 1, 0.12] }, cama);
  poe(une([[-0.74, 0.94], [0.74, 0.94], [-0.74, -0.94], [0.74, -0.94]].map(([x, z]) => cil([x, PISO, z], [x, -0.46, z], 0.022, 0.034))), { cor: "#2B1E19", rug: 0.4, esp: 0.4 }, cama);
  const cab = [caixaR([0, 0.0, -1.105], [1.80, 1.06, 0.05], 0.025)]; poe(une(cab), { ...mad, eixo: [0.12, 1, 1] }, cama);
  const gomos = Array.from({ length: 5 }, (_, i) => caixaR([-0.70 + i * 0.35, 0.19, -1.062], [0.345, 0.60, 0.09], 0.043, 6)); poe(une(gomos), { cor: "#6B5E86", rug: 0.8, esp: 0.05, vel: 0.7, enr: 0.25, tipo: ["TECIDO"] }, cama);
  const fr: OpMat = { cor: "#DDE3F2", rug: 0.8, esp: 0.05, vel: 0.35, enr: 0.3, tipo: ["TECIDO"] }; poe(geoDe(ob, "tr1"), fr, cama); poe(geoDe(ob, "tr2"), fr, cama);
  // mesa de cabeceira, abajur apagado, livro e copo
  const mesa = new THREE.Group(); mesa.position.set(-1.30, 0, -1.36); q.add(mesa);
  poe(une([caixaR([0, -0.10, 0], [0.50, 0.035, 0.44], 0.012), caixaR([0, -0.27, 0], [0.46, 0.30, 0.40], 0.018)]), { ...mad, eixo: [0.12, 1, 1] }, mesa);
  poe(une([caixaR([0, -0.20, 0.203], [0.41, 0.115, 0.012], 0.006), caixaR([0, -0.335, 0.203], [0.41, 0.115, 0.012], 0.006)]), { ...mad, cor: "#4C3429", cor2: "#8A6147", eixo: [0.12, 1, 1] }, mesa, false);
  poe(une([bola([0, -0.20, 0.216], 0.012), bola([0, -0.335, 0.216], 0.012), ...[[-0.2, 0.17], [0.2, 0.17], [-0.2, -0.17], [0.2, -0.17]].map(([x, z]) => cil([x, PISO, z], [x, -0.41, z], 0.014, 0.02))]), { cor: "#C79A5E", rug: 0.3, esp: 0.9 }, mesa, false);
  const base = torno([[0, -0.08], [0.075, -0.08], [0.08, -0.07], [0.05, -0.055], [0.03, -0.02], [0.065, 0.04], [0.072, 0.09], [0.045, 0.145], [0.016, 0.17], [0.012, 0.22], [0, 0.22]].map(([a, b]) => [a, b] as [number, number])); base.translate(-0.04, 0, -0.03); poe(base, { cor: "#7F86AE", rug: 0.25, esp: 0.9 }, mesa);
  const cup = torno([[0.155, 0.19], [0.105, 0.42], [0.101, 0.42], [0.151, 0.19], [0.155, 0.19]] as [number, number][], 48); cup.translate(-0.04, 0, -0.03); poe(cup, { cor: "#C9C3CF", rug: 0.9, esp: 0.03, enr: 0.5, vel: 0.2, tipo: ["TECIDO"], lado: THREE.DoubleSide }, mesa);
  poe(une([caixaR([0.13, -0.066, 0.10], [0.13, 0.026, 0.18], 0.006), caixaR([0.135, -0.042, 0.095], [0.12, 0.022, 0.165], 0.006)]), { cor: "#8E5A6B", rug: 0.6, esp: 0.15 }, mesa);
  // quadro na parede
  poe(caixaR([1.02, 1.03, -1.935], [0.46, 0.58, 0.03], 0.008), { ...mad, eixo: [1, 1, 1] }, q, false); poe(caixaR([1.02, 1.03, -1.918], [0.38, 0.50, 0.012], 0.003), { cor: "#8B95BD", rug: 0.8, esp: 0.05 }, q, false);
  poe(une([bola([1.07, 1.10, -1.910], 0.075, [1, 1, 0.05]), bola([0.95, 0.90, -1.910], 0.11, [1.2, 0.55, 0.03]), bola([1.10, 0.86, -1.910], 0.10, [1.2, 0.5, 0.035])]), { cor: "#4C5A8C", rug: 0.8, esp: 0.05 }, q, false);
  // feixes
  const fm = matFeixe(); const L = new THREE.Vector3(0.42, -0.70, 0.80).normalize();
  for (let i = 0; i < 5; i++) { const x = J.x0 + 0.12 + (w - 0.24) * (i / 4); const g = new THREE.BufferGeometry(); const a = [x, J.y0, J.z + 0.05], b = [x, J.y1, J.z + 0.05], k = 2.1; const v: number[] = [], uv: number[] = [], id: number[] = [];
    for (let j = 0; j <= 12; j++) for (const [p, u] of [[a, 0], [b, 1]] as [number[], number][]) { const t = (j / 12) * k; v.push(p[0] + L.x * t, p[1] + L.y * t, p[2] + L.z * t); uv.push(u, j / 12); } for (let j = 0; j < 12; j++) { const o = j * 2; id.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); const m = new THREE.Mesh(g, fm); m.renderOrder = 5; q.add(m); }
  const rel = criaRelogio(0.20); rel.g.position.set(0.42, 1.30, -1.93); q.add(rel.g);
  const vent = criaVentilador(); vent.g.position.set(-1.12, PISO, -0.36); vent.g.rotation.y = 0.95; q.add(vent.g);
  return { q, cama, ceuM, cort, rel, vent, feixe: fm };
};

export const criaRelogio = (r: number) => {
  const g = new THREE.Group(); const aro = new THREE.TorusGeometry(r, r * 0.09, 14, 56); poe(aro, { cor: "#8A6A4A", cor2: "#B58E62", rug: 0.35, esp: 0.6 }, g, false);
  const f = new THREE.CylinderGeometry(r, r, 0.012, 56); poe(giraX(f, Math.PI / 2), { cor: "#E3E8F5", rug: 0.6, esp: 0.15, preen: 0.35 }, g, false);
  const tr: THREE.BufferGeometry[] = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const b = i % 3 === 0; const t = caixaR([0, r * 0.82, 0.009], [r * (b ? 0.055 : 0.03), r * (b ? 0.17 : 0.10), 0.006], 0.002); t.rotateZ(-a); tr.push(t); }
  poe(une(tr), { cor: "#1A2140", rug: 0.5 }, g, false);
  const pont = (l: number, w: number, z: number) => { const p = new THREE.Group(); poe(caixaR([0, l / 2 - 0.12 * r, z], [w, l + 0.12 * r, 0.006], 0.003), { cor: "#0E1630", rug: 0.4, esp: 0.3 }, p, false); g.add(p); return p; };
  const hora = pont(r * 0.50, r * 0.085, 0.016), min = pont(r * 0.74, r * 0.055, 0.023); poe(bola([0, 0, 0.024], r * 0.07, [1, 1, 0.5]), { cor: "#8A6A4A", rug: 0.3, esp: 0.7 }, g, false);
  return { g, marca: (h: number) => { hora.rotation.z = -(h / 12) * Math.PI * 2; min.rotation.z = -(h % 1) * Math.PI * 2; } };
};

const matPas = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...G, uA: { value: 0 } },
  vertexShader: "varying vec2 vU;varying vec3 vP;void main(){vU=position.xy;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  // três pás com rastro angular (desfoque de movimento integrado no obturador)
  fragmentShader: `precision highp float;varying vec2 vU;varying vec3 vP;uniform float uA;uniform float uLua;
  float pa(float a,float r){float g=.52-.9*(r-.10)+.55*sin(r*14.);a=mod(a+r*2.2,2.0944)-1.0472;return 1.-smoothstep(g*.72,g*.72+.10,abs(a));}
  void main(){float r=length(vU);float a=atan(vU.y,vU.x);float s=0.;for(int i=0;i<7;i++)s+=pa(a-uA+float(i)*.045,r);s/=7.;
  float m=smoothstep(.212,.205,r)*smoothstep(.035,.045,r);vec3 c=mix(vec3(.17,.25,.46),vec3(.52,.66,1.0),s)*(.55+1.4*r/.21*.5);gl_FragColor=vec4(c*.62,m*mix(.13,.82,s));}` });
export const criaVentilador = () => {
  const g = new THREE.Group(); const br: OpMat = { cor: "#AEB9D8", rug: 0.35, esp: 0.6 }, me: OpMat = { cor: "#8D9AC2", rug: 0.25, esp: 1.0 };
  poe(torno([[0, 0], [0.20, 0], [0.205, 0.012], [0.19, 0.028], [0.06, 0.05], [0.03, 0.07], [0, 0.07]] as [number, number][], 48), br, g);
  poe(une([cil([0, 0.05, 0], [0, 0.62, 0], 0.019), cil([0, 0.60, 0], [0, 0.77, 0], 0.013)]), me, g); poe(une([cil([0, 0.585, 0], [0, 0.645, 0], 0.028), caixaR([0, 0.83, 0.035], [0.085, 0.14, 0.05], 0.018)]), br, g);
  const c = new THREE.Group(); c.position.set(0, 0.84, 0); c.rotation.x = -0.02; g.add(c);
  poe(une([bola([0, 0, -0.07], 0.075, [1, 1, 1.25]), cil([0, -0.09, -0.05], [0, -0.03, -0.05], 0.03)]), br, c);
  const fio: THREE.BufferGeometry[] = []; const R = 0.235;
  for (const [z, s] of [[0.045, 1], [-0.045, -1]]) {
    for (const k of [0.36, 0.68]) { const t = new THREE.TorusGeometry(R * k, 0.0022, 6, 48); t.translate(0, 0, z + s * 0.035 * Math.sqrt(1 - k * k)); fio.push(t); }
    for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; const p = [0.05, 0.12, 0.19, 0.225, R].map((r) => { const k = r / R; const tw = a + (r - 0.05) * 0.9 * s; return [Math.cos(tw) * r, Math.sin(tw) * r, z * (k > 0.98 ? 0.2 : 1) + s * 0.035 * Math.sqrt(Math.max(0, 1 - k * k))] as [number, number, number]; }); fio.push(tubo(p, 0.0017, 10, 5)); }
  }
  const aro = new THREE.TorusGeometry(R, 0.008, 10, 64); fio.push(aro); poe(une(fio), { cor: "#C6D0EA", rug: 0.25, esp: 1.0 }, c, false); poe(aro.clone(), br, c);
  poe(une([giraX(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 32), Math.PI / 2).translate(0, 0, 0.083) as THREE.BufferGeometry, giraX(new THREE.CylinderGeometry(0.034, 0.04, 0.05, 24), Math.PI / 2) as THREE.BufferGeometry]), br, c, false);
  const pm = matPas(); const pas = new THREE.Mesh(new THREE.CircleGeometry(0.215, 48), pm); pas.renderOrder = 2; c.add(pas);
  return { g, cabeca: c, gira: (a: number) => { pm.uniforms.uA.value = a; } };
};

// ------------------------------------------------------------------ quarto do bebê (com a porta por onde a câmera entra)
export const criaBercario = (bb: Pacote) => {
  const q = new THREE.Group(); const mad: OpMat = { cor: "#4A342B", cor2: "#87614A", rug: 0.5, esp: 0.3, tipo: ["MADEIRA"] }; const br: OpMat = { cor: "#DDE3F2", rug: 0.45, esp: 0.3, enr: 0.2 };
  const P = -0.62;
  const piso = new THREE.PlaneGeometry(7, 7); piso.rotateX(-Math.PI / 2); piso.translate(0, P, 0.6); poe(piso, { cor: "#3A2D35", cor2: "#66505A", rug: 0.45, esp: 0.3, tipo: ["PISO"] }, q, false);
  const tp = new THREE.CylinderGeometry(0.95, 0.95, 0.02, 64); tp.translate(0, P + 0.01, 0.1); poe(tp, { cor: "#59648F", rug: 0.95, vel: 0.9, esp: 0.02, enr: 0.3, tipo: ["TECIDO"] }, q, false);
  const par: OpMat = { cor: "#2B3A68", rug: 0.9, esp: 0.04, tipo: ["PAREDE"] };
  const fu = new THREE.PlaneGeometry(6, 3); fu.translate(0, P + 1.5, -1.25); poe(fu, par, q, false); const es = new THREE.PlaneGeometry(6, 3); es.rotateY(Math.PI / 2); es.translate(-1.45, P + 1.5, 0); poe(es, par, q, false);
  // lua e nuvens de parede (decoração em relevo)
  const nuvem = (x: number, y: number, s: number) => [bola([x, y, -1.24], 0.11 * s, [1, 1, 0.22]), bola([x + 0.12 * s, y - 0.02 * s, -1.24], 0.085 * s, [1, 1, 0.25]), bola([x - 0.12 * s, y - 0.025 * s, -1.24], 0.08 * s, [1, 1, 0.25])];
  poe(une([...nuvem(-0.78, 0.98, 1), ...nuvem(0.10, 0.62, 0.72)]), { cor: "#7C8BC0", rug: 0.8, esp: 0.05, vel: 0.3 }, q, false);
  // berço branco arredondado
  const b = new THREE.Group(); q.add(b); const g: THREE.BufferGeometry[] = []; const X = 0.345, Z0 = -0.53, Z1 = 0.65, T = 0.30, C = -0.20;
  for (const x of [-X, X]) { const topo = x > 0 ? T - 0.13 : T; g.push(tubo([[x, topo, Z0], [x, topo, (Z0 + Z1) / 2], [x, topo, Z1]], 0.021, 30, 14), tubo([[x, C, Z0], [x, C, 0], [x, C, Z1]], 0.019, 30, 12)); for (let i = 1; i < 14; i++) { const z = Z0 + ((Z1 - Z0) * i) / 14; g.push(cil([x, C, z], [x, topo, z], 0.0085, 0.0085, 12)); } }
  for (const z of [Z0, Z1]) { const h = z < 0 ? 0.44 : 0.36; g.push(tubo([[-X, z < 0 ? T : T, z], [-X * 0.72, h - 0.02, z], [0, h, z], [X * 0.72, h - 0.02, z], [X, T - (0.0), z]], 0.021, 40, 14), tubo([[-X, C, z], [0, C, z], [X, C, z]], 0.019, 20, 12)); for (let i = 1; i < 8; i++) { const x = -X + (2 * X * i) / 8; g.push(cil([x, C, z], [x, h - 0.10 * Math.pow(Math.abs(x) / X, 2.4), z], 0.0085, 0.0085, 12)); } }
  for (const x of [-X, X]) for (const z of [Z0, Z1]) g.push(cil([x, P, z], [x, T, z], 0.022, 0.024, 16), bola([x, T + 0.012, z], 0.036), bola([x, P + 0.02, z], 0.03));
  poe(une(g), br, b); poe(caixaR([0, -0.06, 0.06], [0.62, 0.12, 1.12], 0.03, 4), { cor: "#C9D1E8", rug: 0.8, esp: 0.04, vel: 0.2, enr: 0.2, tipo: ["TECIDO"] }, b); poe(caixaR([0, -0.155, 0.06], [0.68, 0.06, 1.16], 0.015), br, b);
  // móbile
  const mb = new THREE.Group(); mb.position.set(-0.05, 0.86, -0.12); q.add(mb); poe(une([cil([-0.20, 0, 0], [0.20, 0, 0], 0.006), cil([0, 0, -0.20], [0, 0, 0.20], 0.006), cil([0, 0, 0], [0, 0.9, 0], 0.003), ...[[-0.2, 0], [0.2, 0], [0, -0.2], [0, 0.2]].map(([x, z]) => cil([x, 0, z], [x, -0.14, z], 0.0018))]), br, mb, false);
  poe(une([bola([-0.2, -0.17, 0], 0.036), bola([0, -0.17, 0.2], 0.036)]), { cor: "#8FA0D6", rug: 0.6, esp: 0.15, vel: 0.4 }, mb, false); poe(une([bola([0.2, -0.17, 0], 0.030, [1.4, 0.85, 1]), bola([0, -0.17, -0.2], 0.030, [1.4, 0.85, 1])]), { cor: "#E3E8F5", rug: 0.6, esp: 0.15, vel: 0.4 }, mb, false);
  // porta (batente + folha aberta), na frente
  const pt = new THREE.Group(); pt.position.set(0.72, 0, 1.42); pt.rotation.y = 0.46; q.add(pt); const alt = 1.62, lw = 0.62;
  poe(une([caixaR([-lw - 0.05, P + alt / 2, 0], [0.11, alt, 0.15], 0.012), caixaR([lw + 0.05, P + alt / 2, 0], [0.11, alt, 0.15], 0.012), caixaR([0, P + alt + 0.05, 0], [2 * lw + 0.21, 0.11, 0.15], 0.012)]), br, pt, false);
  const pw = (x0: number, x1: number, y0: number, y1: number) => { const k = new THREE.PlaneGeometry(x1 - x0, y1 - y0); k.translate((x0 + x1) / 2, (y0 + y1) / 2, 0.02); return k; };
  poe(une([pw(-4, -lw - 0.05, P, 2.6), pw(lw + 0.05, 4, P, 2.6), pw(-lw - 0.06, lw + 0.06, P + alt + 0.05, 2.6)]), { ...par, lado: THREE.DoubleSide }, pt, false);
  const rel = criaRelogio(0.155); rel.g.position.set(-0.36, 0.72, -1.235); q.add(rel.g);
  const bebe = new THREE.Group(); q.add(bebe);
  return { q, rel, mb, bebe, bb, mad };
};
