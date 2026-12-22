// Kit "shampoo" (Short "shampoo duas vezes"): topo da cabeça como uma calota de raio R. Tudo que mora na cabeça usa
// coordenadas (a, b, h): a = arco para o lado (x), b = arco para a frente (z), h = altura acima do couro.
// Fios = curvas 3D lisas calculadas no vertex shader a partir de atributos por instância; a mesma conta existe aqui em
// JS (curvaFio) para pousar gotas nos fios. Nada guarda estado.
import * as THREE from "three";
import { clamp, linear, rng, smooth } from "../oleo/base";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { type Rig, texFbm } from "../oleo/materiais";
import { texEspuma } from "./texturas";

export const R = 15;
export const cab = (a: number, b: number, h: number) => {
  const t = a / R, p = b / R;
  return new THREE.Vector3(Math.sin(t), Math.cos(t) * Math.cos(p), Math.cos(t) * Math.sin(p)).multiplyScalar(R + h).add(new THREE.Vector3(0, -R, 0));
};
export const cima = (a: number, b: number) => cab(a, b, 1).sub(cab(a, b, 0)).normalize();
export const GLSL_CAB = /* glsl */ `
const float RC = ${R.toFixed(1)};
vec3 dirCab(vec2 ab){ float t = ab.x / RC; float p = ab.y / RC; return vec3(sin(t), cos(t) * cos(p), cos(t) * sin(p)); }
vec3 cab(vec3 q){ return dirCab(q.xy) * (RC + q.z) - vec3(0.0, RC, 0.0); }
vec3 eA(vec2 ab){ float t = ab.x / RC; float p = ab.y / RC; return vec3(cos(t), -sin(t) * cos(p), -sin(t) * sin(p)); }
vec3 eB(vec2 ab){ float p = ab.y / RC; return vec3(0.0, -sin(p), cos(p)); }
`;

// ------------------------------------------------------------------ fios
export type Fio = { a0: number; b0: number; s: number; len: number; drift: number; lift: number; raio: number; fase: number; da: number; db: number; tom: number; onda: number };
export const criaFios = (seed = 31): Fio[] => {
  const r = rng(seed);
  const out: Fio[] = [];
  // risca no meio (a = 0): mechas molhadas saem dos dois lados, em grupos, e descem para a frente
  for (const s of [-1, 1])
    for (let fila = 0; fila < 6; fila++)
      for (let k = 0; k < 24; k++) {
        const a0 = s * (0.5 + fila * 1.5 + 0.75 * r());
        const b0 = -17 + k * 1.38 + (fila % 2) * 0.7 + 1.1 * (r() - 0.5);
        const len = 7.5 + 3.5 * r();
        const drift = 6.2 + 4.2 * r();
        const lift = 0.42 + 0.6 * r() + fila * 0.05;
        const fase = r() * 6.28;
        const n = 6 + Math.floor(r() * 4);
        const grosso = 0.85 + 0.3 * r();
        for (let i = 0; i < n; i++) {
          const ang = r() * 6.28;
          const rr = 0.74 * Math.sqrt(r());
          out.push({ a0, b0, s, len: len * (0.9 + 0.2 * r()), drift: drift + 0.9 * (r() - 0.5), lift: lift * (0.55 + 0.75 * r()), raio: (0.045 + 0.036 * r()) * grosso, fase: fase + 0.9 * r(), da: Math.cos(ang) * rr, db: Math.sin(ang) * rr * 1.3, tom: 0.7 + 0.65 * r(), onda: 0.55 + 0.6 * r() });
        }
      }
  // fios soltos na risca e atravessando as mechas
  for (let i = 0; i < 260; i++) {
    const s = r() < 0.5 ? -1 : 1;
    const perto = i < 170;
    out.push({ a0: s * (perto ? 0.05 + 0.6 * r() : r() * 6), b0: -14 + 24 * r(), s, len: 4 + 6 * r(), drift: 4 + 8 * r(), lift: 0.35 + 0.9 * r(), raio: 0.034 + 0.022 * r(), fase: r() * 6.28, da: 0, db: 0, tom: 0.8 + 0.6 * r(), onda: 0.5 + 0.6 * r() });
  }
  return out;
};
export const curvaFio = (g: Fio, u: number, sway: number) => {
  const cl = 1 - 0.62 * smooth(0.05, 0.65, u);
  const a = g.a0 + g.da * cl + g.s * g.len * (0.22 * u + 0.78 * Math.pow(u, 1.5));
  const b = g.b0 + g.db * cl + g.drift * Math.pow(u, 1.35) + g.onda * Math.sin(u * 7 + g.fase) * u + sway * Math.sin(g.fase + u * 3) * u;
  const h = -0.12 + (g.lift + 0.12) * (1 - Math.exp(-u * 11)) * (1 - 0.35 * u) + 0.1 * Math.sin(u * 9 + g.fase * 1.7) * u;
  return cab(a, b, h);
};
const VERT_FIO = /* glsl */ `
${GLSL_CAB}
attribute vec4 aA; attribute vec4 aB; attribute vec4 aC;
uniform float uSway; uniform float uEsp; uniform float uEspMin;
centroid varying vec3 vN; centroid varying vec3 vP; centroid varying vec3 vT; varying float vU; varying float vTom; varying float vAO; varying float vFase; varying vec2 vAB; varying float vVolta;
vec3 curva(float u, out vec2 ab){
  float cl = 1.0 - 0.62 * smoothstep(0.05, 0.65, u);
  float a = aA.x + aC.x * cl + aA.z * aA.w * (0.22 * u + 0.78 * pow(u, 1.5));
  float b = aA.y + aC.y * cl + aB.x * pow(u, 1.35) + aC.w * sin(u * 7.0 + aB.w) * u + uSway * sin(aB.w + u * 3.0) * u;
  float h = -0.12 + (aB.y + 0.12) * (1.0 - exp(-u * 11.0)) * (1.0 - 0.35 * u) + 0.1 * sin(u * 9.0 + aB.w * 1.7) * u;
  ab = vec2(a, b);
  return cab(vec3(a, b, h));
}
void main(){
  float u = position.x; vec2 ab; vec2 ig;
  vec3 c = curva(u, ab);
  vec3 T = normalize(curva(min(u + 0.012, 1.0), ig) - curva(max(u - 0.012, 0.0), ig));
  vec3 up = dirCab(ab);
  vec3 B = normalize(cross(T, up)); vec3 N = cross(B, T);
  float ca = cos(position.y), sa = sin(position.y);
  vec3 n = N * ca + B * sa;
  float ponta = 1.0 - 0.45 * smoothstep(0.75, 1.0, u);
  float r = aB.z * (1.0 + 0.12 * sin(u * 23.0 + aB.w * 3.0)) * ponta;
  // película de óleo: casca um pouco mais grossa, com espessura que varia ao longo do fio
  r += uEsp * (0.55 + 0.45 * sin(u * 16.0 + aB.w * 5.0)) + uEspMin;
  vec4 wp = modelMatrix * vec4(c + n * r, 1.0);
  vP = wp.xyz; vN = normalize(mat3(modelMatrix) * n); vT = normalize(mat3(modelMatrix) * T);
  vU = u; vTom = aC.z; vFase = aB.w; vAB = ab; vVolta = position.y;
  vAO = mix(0.35, 1.0, smoothstep(0.0, 0.16, u)) * (0.62 + 0.38 * ca);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FRAG_FIO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform vec3 uAlb; uniform float uMolhado; uniform float uBrilho;
centroid varying vec3 vN; centroid varying vec3 vP; centroid varying vec3 vT; varying float vU; varying float vTom; varying float vAO; varying float vFase; varying vec2 vAB; varying float vVolta;
void main(){
  vec3 N = normalize(vN); vec3 T = normalize(vT); vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 L = normalize(uKeyDir); vec3 Lr = normalize(uRimDir);
  float dk = clamp((dot(N, L) + 0.4) / 1.4, 0.0, 1.0);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 alb = uAlb * vTom;
  vec3 col = alb * (uAmb * 1.3 + uKeyCol * dk * 1.25 + uFillCol * df) * vAO;
  // brilho especular longo que acompanha o fio (anisotrópico) + clearcoat molhado
  vec3 H = normalize(L + V); vec3 Hr = normalize(Lr + V);
  float th = dot(T, H); float s1 = pow(sqrt(max(0.0, 1.0 - th * th)), 95.0) * smoothstep(-0.1, 0.5, dot(N, L));
  float tr = dot(T, Hr); float s2 = pow(sqrt(max(0.0, 1.0 - tr * tr)), 38.0);
  col += uKeyCol * vec3(1.0, 0.74, 0.54) * s1 * pow(max(dot(N, H), 0.0), 7.0) * 0.42 * uBrilho * vAO;
  col += vec3(0.55, 0.27, 0.13) * uRimCol * s2 * 0.11 * vAO;
  float bor = smoothstep(0.02, 0.42, ndv); // sem brilho na última beirada do tubo (evita pontilhado de serrilha)
  vec3 R_ = reflect(-V, N);
  float F = 0.05 + 0.95 * pow(1.0 - ndv, 5.0);
  col += (caixas(R_) * vec3(1.0, 0.76, 0.58) + ambiente(R_) * vec3(0.4, 0.28, 0.2)) * mix(0.06, 0.4, F) * bor * uMolhado * vAO;
  col += uRimCol * pow(1.0 - ndv, 3.0) * clamp(dot(N, Lr) * 0.6 + 0.4, 0.0, 1.0) * vec3(1.0, 0.7, 0.5) * 0.2 * bor * vAO;
  gl_FragColor = vec4(saida(col * uExpo), 1.0);
}`;
// película de óleo dourado: uQtd = quanto cobre; uLava = frente da água (0..1.3 ao longo do fio) que arrasta o óleo
const FRAG_OLEO_FIO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform vec3 uCor; uniform float uQtd; uniform float uLava; uniform float uResto; uniform float uBrilhoO; uniform float uT; uniform float uAlfa; uniform float uSoA;
centroid varying vec3 vN; centroid varying vec3 vP; centroid varying vec3 vT; varying float vU; varying float vTom; varying float vAO; varying float vFase; varying vec2 vAB; varying float vVolta;
void main(){
  float n = 0.5 + 0.5 * sin(vU * 11.0 + vFase * 4.0) * sin(vU * 27.0 + vFase * 2.0);
  float cob = smoothstep(1.0 - uQtd - 0.08, 1.0 - uQtd + 0.12, n * 0.92 + 0.04);
  // a frente da água sobe b (para a frente da cabeça) e leva o óleo; sobra uResto
  float fr = smoothstep(uLava, uLava + 2.6, vAB.y + 1.1 * sin(vFase * 3.0) + 0.8 * sin(vAB.x * 1.3));
  cob *= mix(uResto * step(0.55, fract(vFase * 7.3)), 1.0, fr);
  cob *= mix(1.0, smoothstep(-3.5, 0.5, vAB.x), uSoA);
  if (cob <= 0.004) discard;
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vP); vec3 L = normalize(uKeyDir);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float F = pow(1.0 - ndv, 2.0);
  vec3 corpo = uCor * vec3(1.12, 0.92, 0.8) * (0.16 + 1.15 * (0.25 + 0.6 * clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0)));
  vec3 H = normalize(L + V); vec3 T = normalize(vT); float th = dot(T, H);
  float s1 = pow(sqrt(max(0.0, 1.0 - th * th)), 60.0) * pow(max(dot(N, H), 0.0), 6.0);
  float onda = exp(-pow((fract(vU * 0.8 - uT / 78.0 + vFase * 0.05) - 0.5) / 0.09, 2.0));
  vec3 R_ = reflect(-V, N);
  vec3 br = (vec3(1.2, 0.95, 0.6) * s1 * 0.3 + caixas(R_) * vec3(1.0, 0.8, 0.45) * (0.03 + 0.2 * F)) * uAlfa + vec3(1.0, 0.62, 0.18) * (F * 0.07 * uAlfa + onda * uBrilhoO * 0.4);
  float a = clamp(mix(0.16, 0.55, F) * uAlfa, 0.0, 1.0) * cob * mix(0.5, 1.0, vAO);
  vec3 s = paraSRGB(ombro(corpo * uExpo)) * a + paraSRGB(ombro(br * uExpo)) * cob * 0.62 * vAO;
  gl_FragColor = vec4(s, a);
}`;
export const PREMULT = {
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
} as const;
const geoFio = (fios: Fio[], nu: number, nr: number) => {
  const g = new THREE.InstancedBufferGeometry();
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nr; j++) pos.push(Math.pow(i / nu, 1.35), (j / nr) * Math.PI * 2, 0);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nr; j++) {
    const p = i * (nr + 1) + j;
    idx.push(p, p + 1, p + nr + 1, p + 1, p + nr + 2, p + nr + 1);
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const at = (f: (g: Fio) => number[]) => new THREE.InstancedBufferAttribute(new Float32Array(fios.flatMap(f)), 4);
  g.setAttribute("aA", at((f) => [f.a0, f.b0, f.s, f.len]));
  g.setAttribute("aB", at((f) => [f.drift, f.lift, f.raio, f.fase]));
  g.setAttribute("aC", at((f) => [f.da, f.db, f.tom, f.onda]));
  g.instanceCount = fios.length;
  return g;
};
export const criaCabelo = (rig: Rig, fios: Fio[]) => {
  const geo = geoFio(fios, 26, 7);
  const uSway = { value: 0 };
  const mFio = new THREE.ShaderMaterial({
    uniforms: { ...rig, uSway, uEsp: { value: 0 }, uEspMin: { value: 0 }, uAlb: { value: linear("#4A2C1A", 1.05) }, uMolhado: { value: 1 }, uBrilho: { value: 1 } },
    vertexShader: VERT_FIO, fragmentShader: FRAG_FIO, side: THREE.FrontSide,
  });
  const mOleo = new THREE.ShaderMaterial({
    uniforms: { ...rig, uSway, uEsp: { value: 0.05 }, uEspMin: { value: 0.012 }, uCor: { value: linear("#E0A93B", 1.15) }, uQtd: { value: 0 }, uLava: { value: -99 }, uResto: { value: 0 }, uBrilhoO: { value: 0 }, uT: { value: 0 }, uAlfa: { value: 1 }, uSoA: { value: 0 } },
    vertexShader: VERT_FIO, fragmentShader: FRAG_OLEO_FIO, side: THREE.DoubleSide, ...PREMULT,
  });
  const fio = new THREE.Mesh(geo, mFio);
  const oleo = new THREE.Mesh(geo, mOleo);
  fio.frustumCulled = oleo.frustumCulled = false;
  oleo.renderOrder = 10;
  // recorte por quadro: só vão para a GPU os fios que tocam o quadro (esfera envolvente no frustum, com folga, e à frente do
  // horizonte da cabeça). A ordem é mantida e nada visível muda; só poupa vértices.
  const nomes = ["aA", "aB", "aC"] as const;
  const todos = nomes.map((n) => (geo.getAttribute(n).array as Float32Array).slice());
  const esfs = fios.map((g) => new THREE.Sphere().setFromPoints([0, 0.12, 0.3, 0.5, 0.7, 0.85, 1].map((u) => curvaFio(g, u, 0))));
  for (const e of esfs) e.radius += 0.9;
  const ups = fios.map((g) => [0, 0.5, 1].map((u) => curvaFio(g, u, 0).add(new THREE.Vector3(0, R, 0)).normalize()));
  const fr = new THREE.Frustum(), mm = new THREE.Matrix4(), dc = new THREE.Vector3();
  const recorta = (cam: THREE.PerspectiveCamera) => {
    fr.setFromProjectionMatrix(mm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    dc.copy(cam.position).add(new THREE.Vector3(0, R, 0));
    const lim = Math.cos(Math.min(Math.PI, Math.acos(Math.min(1, R / dc.length())) + 0.5));
    dc.normalize();
    let n = 0;
    for (let i = 0; i < fios.length; i++) {
      if (!fr.intersectsSphere(esfs[i]) || ups[i].every((q) => q.dot(dc) < lim)) continue;
      for (let k = 0; k < 3; k++) (geo.getAttribute(nomes[k]).array as Float32Array).set(todos[k].subarray(i * 4, i * 4 + 4), n * 4);
      n++;
    }
    for (const k of nomes) geo.getAttribute(k).needsUpdate = true;
    geo.instanceCount = n;
  };
  return { recorta, fio, oleo, mFio, mOleo, uSway };
};

/** sombra de contato dos fios assada numa textura (a em +-17, b em +-20): escura na raiz, mais larga e leve onde o fio está alto */
const texSombra = (fios: Fio[]) => {
  const n = 1024, m = new Float32Array(n * n);
  for (const g of fios) for (let k = 0; k <= 34; k++) {
    const u = Math.pow(k / 34, 1.3) * 0.8, cl = 1 - 0.62 * smooth(0.05, 0.65, u);
    const h = Math.max(0, (g.lift + 0.12) * (1 - Math.exp(-u * 11)) * (1 - 0.35 * u) - 0.12);
    const a = g.a0 + g.da * cl + g.s * g.len * (0.22 * u + 0.78 * Math.pow(u, 1.5)) + h * 0.45;
    const b = g.b0 + g.db * cl + g.drift * Math.pow(u, 1.35) + g.onda * Math.sin(u * 7 + g.fase) * u + h * 0.1;
    const x = ((a + 17) / 34) * n, y = ((b + 20) / 40) * n, rp = (0.1 + h * 0.2) * 30, w = 0.62 / (1 + h * 3.2), q = Math.ceil(rp * 1.8);
    if (x < q || y < q || x >= n - q || y >= n - q) continue;
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) m[(Math.round(y) + j) * n + Math.round(x) + i] += w * Math.exp(-(i * i + j * j) / (rp * rp));
  }
  for (const g of fios) { // poro escuro na raiz de cada fio
    const x = Math.round(((g.a0 + g.da + 17) / 34) * n), y = Math.round(((g.b0 + g.db + 20) / 40) * n);
    if (x > 9 && y > 9 && x < n - 9 && y < n - 9) for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) m[(y + j) * n + x + i] += 2.4 * Math.exp(-(i * i + j * j) / 16);
  }
  const d = new Uint8Array(n * n * 4);
  for (let k = 0; k < n * n; k++) { d[k * 4] = Math.round(255 * Math.exp(-m[k] * 0.55)); d[k * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
};

// ------------------------------------------------------------------ couro cabeludo (calota de vidro rosado fosco)
const geoCalota = (na: number, nb: number, A = 17, B = 20) => {
  const pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) pos.push(-A + (2 * A * i) / na, -B + (2 * B * j) / nb, 0);
  for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) {
    const p = j * (na + 1) + i;
    idx.push(p, p + na + 1, p + 1, p + 1, p + na + 1, p + na + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
};
const FRAG_COURO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
${GLSL_CAB}
uniform sampler2D uTex; uniform sampler2D uFbm; uniform sampler2D uSombra; uniform vec3 uAlb; uniform float uSeco; uniform float uRach; uniform float uSoSeco; uniform float uOleoC; uniform float uMolhado;
varying vec2 vAB; varying vec3 vP;
void main(){
  vec4 e1 = texture2D(uTex, vAB * 0.31); vec4 e2 = texture2D(uTex, vAB * 0.075 + 0.37); vec4 e3 = texture2D(uTex, vAB * 0.021 + 0.11);
  float lado = mix(1.0, 1.0 - smoothstep(-3.6, -0.4, vAB.x + (e3.b - 0.5) * 2.0), uSoSeco);
  float seco = clamp(uSeco * lado * 1.15 - (e3.a) * 0.15, 0.0, 1.0);
  // rachaduras: bordas de células (canal separado), finas e estilizadas, com a grade torcida por ruído
  vec2 q = vAB * 0.105 + (texture2D(uFbm, vAB * 0.05 + 0.2).rg - 0.5) * 0.16 + (texture2D(uFbm, vAB * 0.17).rg - 0.5) * 0.045;
  float borda = texture2D(uTex, q + 0.5).a;
  float larg = 0.06 * uRach * lado;
  float rach = (1.0 - smoothstep(larg * 0.45, larg + 0.02, borda)) * step(0.001, uRach) * lado;
  float labio = smoothstep(larg, larg + 0.05, borda) * (1.0 - smoothstep(larg + 0.05, larg + 0.2, borda)) * step(0.001, uRach) * lado;
  vec3 er = dirCab(vAB); vec3 A = eA(vAB); vec3 Bv = eB(vAB);
  vec4 f1 = texture2D(uFbm, vAB * 0.045); vec4 f2 = texture2D(uFbm, vAB * 0.21 + 0.3);
  // textura suave de pele: ondulação larga + poros pequenos e rasos
  float eps = 0.004;
  vec2 gf = vec2(texture2D(uFbm, vAB * 0.045 + vec2(eps, 0.0)).r - f1.r, texture2D(uFbm, vAB * 0.045 + vec2(0.0, eps)).r - f1.r) / eps * 0.045;
  vec4 po = texture2D(uTex, vAB * 0.52);
  float poro = smoothstep(0.42, 0.1, po.b);
  vec2 g = gf * mix(0.7, 1.3, seco) + (f2.rg - 0.5) * mix(0.06, 0.3, seco) + (po.rg - 0.5) * mix(0.0, 0.05, seco);
  float sb = texture2D(uSombra, vec2((vAB.x + 17.0) / 34.0, (vAB.y + 20.0) / 40.0)).r;
  vec3 N = normalize(er + A * g.x + Bv * g.y);
  vec3 V = normalize(cameraPosition - vP); vec3 L = normalize(uKeyDir);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float dk = clamp((dot(N, L) + 0.35) / 1.35, 0.0, 1.0);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 alb = uAlb * (0.8 + 0.4 * f1.g) * (1.0 - 0.1 * poro) * mix(vec3(1.0), vec3(1.0, 0.86, 0.84), f2.g * 0.6);
  alb = mix(alb, vec3(0.80, 0.60, 0.52) * (0.86 + 0.2 * e2.b), seco * 0.85);
  alb = mix(alb, uAlb * vec3(0.42, 0.24, 0.22), rach * 0.85);
  alb = mix(alb, vec3(0.92, 0.80, 0.74), labio * 0.35);
  vec3 col = alb * (uAmb * 1.2 + uKeyCol * vec3(1.1, 0.95, 0.84) * dk * 0.82 + uFillCol * df * 0.6);
  // luz atravessando o vidro fosco
  col += uAlb * vec3(1.0, 0.42, 0.34) * (0.16 + 0.22 * pow(1.0 - ndv, 1.5)) * (1.0 - 0.8 * seco);
  vec3 R_ = reflect(-V, N); vec3 H = normalize(L + V);
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  float mol = uMolhado * (1.0 - seco);
  col += (caixas(R_) * 0.4 + ambiente(R_) * 0.3) * mix(0.03, 0.6, F) * mol;
  col += uKeyCol * pow(max(dot(N, H), 0.0), 40.0) * 0.16 * mol;
  float ol = uOleoC * (1.0 - lado * uSoSeco);
  col = mix(col, col * vec3(1.05, 0.82, 0.42), ol * 0.55);
  col += vec3(1.0, 0.78, 0.36) * (caixas(R_) * 0.05 + 0.03) * ol;
  col += uRimCol * pow(1.0 - ndv, 3.0) * 0.35 * (1.0 - 0.6 * seco);
  col *= mix(vec3(0.2, 0.11, 0.1), vec3(1.0), sb);
  gl_FragColor = vec4(saida(col * uExpo), 1.0);
}`;
export const criaCouro = (rig: Rig, fios: Fio[]) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...rig, uTex: { value: texEspuma() }, uFbm: { value: texFbm() }, uSombra: { value: texSombra(fios) }, uAlb: { value: linear("#E8B9A6", 0.95) }, uSeco: { value: 0 }, uRach: { value: 0 }, uSoSeco: { value: 0 }, uOleoC: { value: 0 }, uMolhado: { value: 1 } },
    vertexShader: `${GLSL_CAB} varying vec2 vAB; varying vec3 vP; void main(){ vAB = position.xy; vec4 wp = modelMatrix * vec4(cab(vec3(position.xy, 0.0)), 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: FRAG_COURO,
  });
  const mesh = new THREE.Mesh(geoCalota(80, 90), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2; // depois dos fios: o z já descarta o couro coberto
  return { mesh, mat };
};

// ------------------------------------------------------------------ manta: espuma cremosa ou líquido deitado na cabeça
// (campo de até 18 manchas (a, b, raio, força) que se fundem; altura e normal vêm do mesmo campo, por pixel)
export const N_MANCHA = 18;
const GLSL_CAMPO = /* glsl */ `
uniform vec4 uM[${N_MANCHA}]; uniform float uAlt; uniform float uBase; uniform float uLim; uniform sampler2D uFbm; uniform vec2 uDesl;
vec2 torce(vec2 q){ vec2 p = q - uDesl; return (texture2D(uFbm, p * 0.035).rg - 0.5) * 2.6 + (texture2D(uFbm, p * 0.12).rg - 0.5) * 0.8; }
vec3 campo(vec2 p){
  float f = 0.0; vec2 g = vec2(0.0);
  for (int i = 0; i < ${N_MANCHA}; i++) {
    vec4 m = uM[i]; if (m.w <= 0.0005) continue;
    vec2 d = p - m.xy; float r2 = m.z * m.z; float e = m.w * exp(-dot(d, d) / r2);
    f += e; g += -2.0 * d / r2 * e;
  }
  return vec3(f, g);
}
float alturaDe(float f){ return uAlt * sqrt(max(1.0 - exp(-1.5 * max(f - uLim, 0.0)), 0.0)); }
`;
export const criaManta = (rig: Rig, o: { liquido?: boolean; cor?: string; alt: number; base: number; na?: number; nb?: number; k?: number; dens?: number }) => {
  const manchas = Array.from({ length: N_MANCHA }, () => new THREE.Vector4());
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...rig, uTex: { value: texEspuma() }, uFbm: { value: texFbm() }, uM: { value: manchas }, uAlt: { value: o.alt }, uBase: { value: o.base }, uLim: { value: 0.35 }, uCor: { value: linear(o.cor ?? "#F1F4F8", o.k ?? 1) }, uT: { value: 0 }, uOpac: { value: 1 }, uDens: { value: o.dens ?? 0.1 }, uDesl: { value: new THREE.Vector2() } },
    vertexShader: `${GLSL_CAB} ${GLSL_CAMPO} varying vec2 vAB; varying vec3 vP;
      void main(){ vAB = position.xy; vec3 c = campo(vAB + torce(vAB)); float h = alturaDe(c.x); vec4 wp = modelMatrix * vec4(cab(vec3(vAB, uBase + h)), 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp;
        if (c.x < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      ${GLSL_CAB}
      ${GLSL_CAMPO}
      uniform sampler2D uTex; uniform vec3 uCor; uniform float uT; uniform float uOpac; uniform float uDens;
      varying vec2 vAB; varying vec3 vP;
      vec3 filme(float x){ return 0.5 + 0.5 * cos(6.2832 * (x + vec3(0.0, 0.33, 0.67))); }
      void main(){
        vec2 p = vAB - uDesl;
        vec2 w = torce(vAB);
        vec3 c = campo(vAB + w);
        float x = c.x - uLim;
        if (x <= 0.0) discard;
        float ex = exp(-1.5 * x);
        float dh = uAlt * 1.5 * ex / (2.0 * sqrt(max(1.0 - ex, 0.02)));
        vec2 gh = c.yz * dh;
        vec3 er = dirCab(vAB); vec3 A = eA(vAB); vec3 Bv = eB(vAB);
        vec3 V = normalize(cameraPosition - vP); vec3 L = normalize(uKeyDir);
        #ifdef LIQUIDO
        // água/óleo: estrias que descem para a frente (+b)
        vec2 u1 = vec2(vAB.x * 0.16, vAB.y * 0.05 - uT / 60.0 * 0.3), u2 = vec2(vAB.x * 0.33 + 0.3, vAB.y * 0.11 - uT / 60.0 * 0.6);
        const float ep = 0.006;
        vec2 gt = vec2(texture2D(uFbm, u1 + vec2(ep, 0.0)).r - texture2D(uFbm, u1 - vec2(ep, 0.0)).r, texture2D(uFbm, u1 + vec2(0.0, ep)).r - texture2D(uFbm, u1 - vec2(0.0, ep)).r) * 2.4
                + vec2(texture2D(uFbm, u2 + vec2(ep, 0.0)).g - texture2D(uFbm, u2 - vec2(ep, 0.0)).g, texture2D(uFbm, u2 + vec2(0.0, ep)).g - texture2D(uFbm, u2 - vec2(0.0, ep)).g) * 1.5;
        vec3 N = normalize(er - A * gh.x * 0.5 - Bv * gh.y * 0.5 + A * gt.x + Bv * gt.y);
        float ndv = clamp(dot(N, V), 0.0, 1.0); float F = 0.05 + 0.95 * pow(1.0 - ndv, 3.0);
        vec3 R_ = reflect(-V, N); vec3 H = normalize(L + V);
        float bd = smoothstep(0.0, 0.14, x);
        float a = clamp((uDens + 0.4 * F + 0.22 * (1.0 - bd)) * smoothstep(0.0, 0.05, x), 0.0, 0.9) * uOpac;
        vec3 corpo = uCor * (0.2 + 0.55 * clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0));
        vec3 tin = mix(vec3(1.0), uCor / max(uCor.r, max(uCor.g, uCor.b)), 0.55);
        vec3 br = (caixas(R_) * mix(0.015, 0.4, F) + ambiente(R_) * F * 0.4 + uKeyCol * pow(max(dot(N, H), 0.0), 70.0) * 0.3 + vec3(0.16) * smoothstep(0.06, 0.2, abs(gt.x))) * tin;
        gl_FragColor = vec4(paraSRGB(ombro(corpo * uExpo)) * a + paraSRGB(ombro(br * uExpo)) * smoothstep(0.0, 0.05, x) * uOpac * 0.62, a);
        #else
        // espuma: volumes grandes + bolhas médias + microbolhas (mapas de calotas empacotadas)
        vec4 e1 = texture2D(uTex, p * 0.085); vec4 e2 = texture2D(uTex, p * 0.24 + 0.31); vec4 e3 = texture2D(uTex, p * 0.8 + 0.7);
        float dens = smoothstep(0.0, 0.55, x);
        const float ep = 0.008;
        vec2 bq = p * 0.06;
        vec2 gb = vec2(texture2D(uFbm, bq + vec2(ep, 0.0)).g - texture2D(uFbm, bq - vec2(ep, 0.0)).g, texture2D(uFbm, bq + vec2(0.0, ep)).g - texture2D(uFbm, bq - vec2(0.0, ep)).g);
        float vol = texture2D(uFbm, bq).g;
        vec2 gt = -gb * 5.5 * dens + (e1.rg - 0.5) * 0.1 * dens + (e2.rg - 0.5) * 0.14 + (e3.rg - 0.5) * 0.2 - vec2(texture2D(uFbm, p * 0.17 + vec2(ep, 0.0)).r - texture2D(uFbm, p * 0.17 - vec2(ep, 0.0)).r, texture2D(uFbm, p * 0.17 + vec2(0.0, ep)).r - texture2D(uFbm, p * 0.17 - vec2(0.0, ep)).r) * 3.0 * dens;
        vec3 N = normalize(er - A * gh.x * 0.85 - Bv * gh.y * 0.85 + A * gt.x + Bv * gt.y);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float dk = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
        float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
        float oc = mix(0.3, 1.0, smoothstep(0.32, 0.6, vol)) * mix(0.86, 1.0, smoothstep(0.02, 0.5, e2.b)) * mix(0.82, 1.0, smoothstep(0.02, 0.5, e3.b));
        vec3 luz = vec3(0.13, 0.14, 0.15) + vec3(1.0, 0.97, 0.92) * dk * dk * 0.92 + uFillCol * df * 0.35;
        vec3 col = uCor * luz * mix(vec3(0.66, 0.74, 0.84), vec3(1.0), oc);
        vec3 R_ = reflect(-V, N); vec3 H = normalize(L + V);
        float F = pow(1.0 - ndv, 3.0);
        vec3 iri = filme(e2.b * 0.9 + ndv * 0.8 + e1.b * 0.6);
        col += caixas(R_) * (0.035 + 0.2 * F) * mix(vec3(1.0), iri * 1.5, 0.55);
        col += (iri - 0.5) * 0.055 * (0.4 + F);
        col += uKeyCol * pow(max(dot(N, H), 0.0), 70.0) * 0.22;
        col += uRimCol * F * 0.22;
        // borda fina: a espuma rareia em bolhinhas antes de acabar
        float a = smoothstep(0.0, 0.05, x) * uOpac;
        a *= mix(0.8, 1.0, smoothstep(0.0, 0.2, x));
        gl_FragColor = vec4(saida(col * uExpo) * a, a);
        #endif
      }`,
    defines: o.liquido ? { LIQUIDO: "" } : {},
    ...PREMULT,
    depthWrite: !o.liquido,
  });
  const mesh = new THREE.Mesh(geoCalota(o.na ?? 90, o.nb ?? 110), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = o.liquido ? 14 : 12;
  const campoJS = (a: number, b: number) => {
    let f = 0;
    for (const m of manchas) if (m.w > 0) f += m.w * Math.exp(-((a - m.x) ** 2 + (b - m.y) ** 2) / (m.z * m.z));
    return f;
  };
  const altura = (a: number, b: number) => o.base + (mat.uniforms.uAlt.value as number) * Math.sqrt(Math.max(1 - Math.exp(-1.5 * Math.max(campoJS(a, b) - 0.35, 0)), 0));
  return { mesh, mat, manchas, campo: campoJS, altura };
};
/** gomos da espuma: bolhas foscas brancas meio enterradas na manta, com a mesma luz dela e sombra de contato na base */
export const matGomo = (rig: Rig) => new THREE.ShaderMaterial({
  uniforms: { ...rig, uCor: { value: linear("#F1F4F8", 1.04) } },
  vertexShader: `varying vec3 vN; varying vec3 vP; varying vec3 vC; void main(){ mat4 m = modelMatrix * instanceMatrix; vec4 wp = m * vec4(position, 1.0); vP = wp.xyz; vN = mat3(m) * normal; vC = normalize(m[3].xyz + vec3(0.0, 15.0, 0.0)); gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: /* glsl */ `
    ${GLSL_SAIDA}
    ${GLSL_RIG}
    uniform vec3 uCor; varying vec3 vN; varying vec3 vP; varying vec3 vC;
    void main(){
      vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vP); vec3 L = normalize(uKeyDir);
      float up = dot(N, vC); float ndv = clamp(dot(N, V), 0.0, 1.0);
      vec3 Ns = normalize(N + vC * 0.7);
      float dk = clamp((dot(Ns, L) + 0.55) / 1.55, 0.0, 1.0); float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
      float oc = smoothstep(-0.25, 0.65, up);
      vec3 luz = vec3(0.24, 0.25, 0.265) + vec3(1.0, 0.97, 0.92) * dk * 0.76 + uFillCol * df * 0.35;
      vec3 col = uCor * luz * mix(vec3(0.7, 0.76, 0.84), vec3(1.08), oc);
      float F = pow(1.0 - ndv, 3.0); vec3 H = normalize(L + V);
      col += (0.5 + 0.5 * cos(6.2832 * (ndv * 1.1 + vec3(0.0, 0.33, 0.67))) - 0.5) * 0.05 + uKeyCol * pow(max(dot(N, H), 0.0), 60.0) * 0.12 + uRimCol * F * 0.12;
      gl_FragColor = vec4(saida(col * uExpo), 1.0);
    }`,
});
void clamp;
