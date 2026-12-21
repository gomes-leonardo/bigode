// Kit "frango" (Short "lavar o frango cru"): frango cru inteiro estilizado, modelado por SDF (elipsoides e cones
// arredondados unidos com smooth-min) e poligonizado uma vez por marching cubes. Normais e oclusão saem do próprio
// SDF (suaves, sem facetas). Eixos locais: x = comprimento (pescoço em -x, coxinhas em +x), y = para cima (peito),
// z = largura. 1 unidade = 10 cm. Nada aqui guarda estado entre quadros.
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { linear, rng } from "../oleo/base";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { type Rig, texFbm } from "../oleo/materiais";

type P = [number, number, number];
const len3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
/** elipsoide (aproximação de Quilez) */
const sdElip = (px: number, py: number, pz: number, c: P, r: P) => {
  const x = (px - c[0]) / r[0];
  const y = (py - c[1]) / r[1];
  const z = (pz - c[2]) / r[2];
  const k0 = len3(x, y, z);
  const k1 = len3(x / r[0], y / r[1], z / r[2]);
  return (k0 * (k0 - 1)) / Math.max(k1, 1e-6);
};
/** cone arredondado entre a (raio ra) e b (raio rb) */
const sdCone = (px: number, py: number, pz: number, a: P, b: P, ra: number, rb: number) => {
  const bx = b[0] - a[0];
  const by = b[1] - a[1];
  const bz = b[2] - a[2];
  const qx = px - a[0];
  const qy = py - a[1];
  const qz = pz - a[2];
  const l2 = bx * bx + by * by + bz * bz;
  const h = Math.min(1, Math.max(0, (qx * bx + qy * by + qz * bz) / l2));
  const dx = qx - bx * h;
  const dy = qy - by * h;
  const dz = qz - bz * h;
  return len3(dx, dy, dz) - (ra + (rb - ra) * h);
};

/** SDF do frango (negativo dentro) */
export const sdfFrango = (x: number, y: number, z: number) => {
  const az = Math.abs(z); // simétrico em z
  // corpo: costas largas, assenta achatado embaixo
  let d = sdElip(x, y, z, [0, 0.04, 0], [1.1, 0.68, 0.8]);
  // peito: dois lobos com o vinco do osso no meio
  d = smin(d, sdElip(x, y, az, [-0.12, 0.3, 0.22], [0.86, 0.52, 0.46]), 0.3);
  // ombros / ponta do pescoço
  d = smin(d, sdElip(x, y, z, [-0.95, 0.02, 0], [0.38, 0.36, 0.5]), 0.2);
  d = smin(d, sdCone(x, y, z, [-1.02, 0.0, 0], [-1.3, 0.04, 0], 0.24, 0.17), 0.14);
  // sobrecoxa
  d = smin(d, sdElip(x, y, az, [0.5, 0.08, 0.62], [0.56, 0.46, 0.38]), 0.2);
  // coxinha (sobe e afina até o joelho) + nó da ponta
  d = smin(d, sdCone(x, y, az, [0.7, 0.16, 0.6], [1.52, 0.62, 0.4], 0.3, 0.115), 0.16);
  d = smin(d, sdElip(x, y, az, [1.62, 0.68, 0.38], [0.17, 0.14, 0.15]), 0.07);
  // asas dobradas junto do corpo
  d = smin(d, sdCone(x, y, az, [-0.62, 0.05, 0.8], [-0.08, -0.12, 0.93], 0.19, 0.15), 0.12);
  d = smin(d, sdCone(x, y, az, [-0.08, -0.12, 0.93], [-0.62, -0.28, 0.9], 0.14, 0.09), 0.08);
  // sobrecu entre as coxinhas
  d = smin(d, sdElip(x, y, z, [1.0, 0.02, 0], [0.22, 0.18, 0.2]), 0.16);
  // base achatada
  d = smax(d, -(y + 0.48), 0.12);
  return d;
};

const nSdf = (x: number, y: number, z: number, e = 0.004) => {
  const nx = sdfFrango(x + e, y, z) - sdfFrango(x - e, y, z);
  const ny = sdfFrango(x, y + e, z) - sdfFrango(x, y - e, z);
  const nz = sdfFrango(x, y, z + e) - sdfFrango(x, y, z - e);
  const l = len3(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l] as P;
};

export type GeoFrango = { geo: THREE.BufferGeometry; pontos: { p: THREE.Vector3; n: THREE.Vector3 }[] };
let _geo: GeoFrango | null = null;

/** geometria do frango (uma vez): marching cubes 120^3 + normais e oclusão do SDF + amostras da superfície */
export const geoFrango = (): GeoFrango => {
  if (_geo) return _geo;
  const R = 120;
  const C: P = [0.15, 0.2, 0];
  const S = 3.6; // lado do cubo do campo
  const mc = new MarchingCubes(R, new THREE.MeshBasicMaterial(), false, false, 220000);
  mc.isolation = 0;
  for (let k = 0; k < R; k++)
    for (let j = 0; j < R; j++)
      for (let i = 0; i < R; i++) {
        const x = C[0] + ((i - R / 2) / (R / 2)) * (S / 2);
        const y = C[1] + ((j - R / 2) / (R / 2)) * (S / 2);
        const z = C[2] + ((k - R / 2) / (R / 2)) * (S / 2);
        mc.field[k * R * R + j * R + i] = -sdfFrango(x, y, z);
      }
  mc.update();
  const n = mc.count;
  const src = (mc.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const ao = new Float32Array(n);
  for (let v = 0; v < n; v++) {
    // MC devolve no cubo [-1,1]: volta para o espaço do frango e reprojeta na superfície exata (um passo de Newton)
    let x = C[0] + src[v * 3] * (S / 2);
    let y = C[1] + src[v * 3 + 1] * (S / 2);
    let z = C[2] + src[v * 3 + 2] * (S / 2);
    const nn = nSdf(x, y, z);
    const d = sdfFrango(x, y, z);
    x -= nn[0] * d;
    y -= nn[1] * d;
    z -= nn[2] * d;
    const m = nSdf(x, y, z);
    pos.set([x, y, z], v * 3);
    nor.set(m, v * 3);
    // oclusão pelo SDF: amostras ao longo da normal
    let occ = 0;
    for (let s = 1; s <= 4; s++) {
      const h = 0.05 * s;
      occ += (h - sdfFrango(x + m[0] * h, y + m[1] * h, z + m[2] * h)) / Math.pow(2, s);
    }
    ao[v] = Math.max(0.35, Math.min(1, 1 - 2.6 * occ));
  }
  // corrige a ordem dos triângulos para a frente ficar para fora
  for (let t = 0; t < n; t += 3) {
    const a = new THREE.Vector3().fromArray(pos, t * 3);
    const b = new THREE.Vector3().fromArray(pos, t * 3 + 3);
    const c = new THREE.Vector3().fromArray(pos, t * 3 + 6);
    const fn = b.clone().sub(a).cross(c.clone().sub(a));
    const nm = new THREE.Vector3().fromArray(nor, t * 3);
    if (fn.dot(nm) < 0) {
      for (const arr of [pos, nor]) for (let q = 0; q < 3; q++) [arr[t * 3 + 3 + q], arr[t * 3 + 6 + q]] = [arr[t * 3 + 6 + q], arr[t * 3 + 3 + q]];
      [ao[t + 1], ao[t + 2]] = [ao[t + 2], ao[t + 1]];
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("aAO", new THREE.BufferAttribute(ao, 1));
  geo.computeBoundingSphere();
  mc.geometry.dispose();
  // amostras determinísticas da superfície de cima (para as bactérias grudadas e para a película de água)
  const r = rng(4242);
  const pontos: { p: THREE.Vector3; n: THREE.Vector3 }[] = [];
  let guard = 0;
  while (pontos.length < 400 && guard++ < 20000) {
    const v = Math.floor(r() * n);
    const ny = nor[v * 3 + 1];
    if (ny < 0.15 || ao[v] < 0.75) continue;
    const p = new THREE.Vector3().fromArray(pos, v * 3);
    if (pontos.some((q) => q.p.distanceTo(p) < 0.11)) continue;
    pontos.push({ p, n: new THREE.Vector3().fromArray(nor, v * 3) });
  }
  _geo = { geo, pontos };
  return _geo;
};

// ------------------------------------------------------------------ pele (rosada-clara, úmida, clearcoat; cozida = dourada)
const VERT_PELE = /* glsl */ `
attribute float aAO;
uniform float uInfla;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying float vAO;
void main(){
  vec3 p = position + normal * uInfla;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vP = wp.xyz; vO = position; vAO = aAO;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;
const FRAG_PELE = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform vec3 uPele; uniform vec3 uPeleSombra; uniform vec3 uCozido; uniform vec3 uCozidoEsc;
uniform float uCoz; uniform vec3 uCalorCor; uniform float uCalor; uniform float uMolhado; uniform float uOpac;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying float vAO;
float tri(vec3 p, float s){
  vec3 w = abs(normalize(vN)); w = w / (w.x + w.y + w.z);
  return texture2D(uFbm, p.yz * s).r * w.x + texture2D(uFbm, p.xz * s).r * w.y + texture2D(uFbm, p.xy * s).r * w.z;
}
void main(){
  vec3 N = normalize(vN);
  // poros e leve relevo da pele (perturbação pequena da normal, fixa na superfície)
  float b1 = tri(vO, 2.2);
  float b2 = tri(vO + 3.1, 14.0);
  vec3 g = vec3(tri(vO + vec3(0.015,0,0), 14.0) - b2, tri(vO + vec3(0,0.015,0), 14.0) - b2, tri(vO + vec3(0,0,0.015), 14.0) - b2);
  N = normalize(N - g * 0.12);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  vec3 L = normalize(uKeyDir);
  // albedo: rosado-claro com variação suave; vincos um pouco mais rosados
  vec3 alb = mix(uPeleSombra, uPele, smoothstep(0.45, 1.0, vAO)) * (0.93 + 0.14 * b1);
  vec3 coz = mix(uCozidoEsc, uCozido, smoothstep(0.3, 0.75, b1 * 0.6 + vAO * 0.6 - 0.1 + 0.25 * N.y));
  alb = mix(alb, coz, uCoz);
  float dk = clamp((dot(N, L) + 0.35) / 1.35, 0.0, 1.0);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = alb * (uAmb + uKeyCol * dk + uFillCol * df * df) * vAO;
  // translucidez quente (subsuperfície)
  float tr = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 2.0);
  col += alb * vec3(0.42, 0.24, 0.22) * (0.2 + 0.4 * tr) * (1.0 - 0.6 * ndv) * vAO * (1.0 - 0.6 * uCoz);
  // clearcoat úmido: reflexos longos das caixas de luz
  float F = 0.045 + 0.955 * pow(1.0 - ndv, 5.0);
  vec3 refl = caixas(R) * mix(0.16, 1.0, F) + ambiente(R) * mix(0.05, 0.6, F);
  col += refl * mix(0.45, 1.0, vAO) * (0.85 + 0.4 * uMolhado);
  vec3 H = normalize(L + V);
  col += uKeyCol * pow(max(dot(N, H), 0.0), 140.0) * 1.6;
  // microbrilhos molhados (pontinhos fixos na pele)
  float gl = smoothstep(0.7, 0.74, texture2D(uFbm, vO.xz * 23.0 + vO.y * 11.0).g) * pow(max(dot(N, H), 0.0), 60.0);
  col += uKeyCol * gl * 0.8 * uMolhado;
  // recorte quente atrás
  col += uRimCol * pow(1.0 - ndv, 3.0) * clamp(dot(N, normalize(uRimDir)) * 0.6 + 0.4, 0.0, 1.0) * 0.45;
  // calor do fogo (de baixo), na panela
  col += uCalorCor * uCalor * (0.35 + 0.65 * clamp(-N.y * 0.5 + 0.5, 0.0, 1.0)) * (0.4 + 0.6 * pow(1.0 - ndv, 2.0));
  gl_FragColor = vec4(saida(col * uExpo), uOpac);
}
`;
export const matPele = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uFbm: { value: texFbm() },
      uPele: { value: linear("#F2C9B0") },
      uPeleSombra: { value: linear("#E8A894") },
      uCozido: { value: linear("#D99A52") },
      uCozidoEsc: { value: linear("#93532A") },
      uCoz: { value: 0 },
      uCalorCor: { value: linear("#FF9A3C") },
      uCalor: { value: 0 },
      uMolhado: { value: 1 },
      uOpac: { value: 1 },
      uInfla: { value: 0 },
    },
    vertexShader: VERT_PELE,
    fragmentShader: FRAG_PELE,
  });

// ------------------------------------------------------------------ película de água escorrendo sobre a pele
const FRAG_FILME = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform float uT; uniform vec3 uImpacto; uniform float uRaio; uniform float uQtd; uniform vec3 uTinta;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  // máscara: perto do ponto do jato e escorrendo para baixo (dos lados)
  vec3 d = vO - uImpacto;
  float perto = exp(-dot(d.xz, d.xz) / (uRaio * uRaio)) ;
  float desce = smoothstep(0.35, -0.4, d.y) * exp(-dot(d.xz, d.xz) / (uRaio * uRaio * 5.0));
  float m = clamp(perto + desce * 0.8, 0.0, 1.0) * uQtd;
  // listras de escorrimento que descem (período 30 quadros: emenda do loop)
  float fl = texture2D(uFbm, vec2(atan(d.z, d.x) * 0.9, vO.y * 0.8 + uT / 30.0 * 0.25)).r;
  float fl2 = texture2D(uFbm, vec2(atan(d.z, d.x) * 2.3 + 0.4, vO.y * 1.7 + uT / 30.0 * 0.5)).g;
  float listra = smoothstep(0.45, 0.75, fl * 0.6 + fl2 * 0.5);
  vec3 R = reflect(-V, N);
  float F = 0.05 + 0.95 * pow(1.0 - ndv, 4.0);
  vec3 c = (caixas(R) * 1.3 + ambiente(R) * 0.7) * mix(0.25, 1.0, F) + uTinta * 0.25;
  float a = m * (0.18 + 0.55 * listra) * mix(0.5, 1.0, F);
  if (a < 0.003) discard;
  vec3 s = saida(c * uExpo);
  gl_FragColor = vec4(s * a, a * 0.6);
}
`;
export const matFilme = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uFbm: { value: texFbm() },
      uT: { value: 0 },
      uImpacto: { value: new THREE.Vector3(0, 0.6, 0) },
      uRaio: { value: 0.45 },
      uQtd: { value: 1 },
      uTinta: { value: linear("#9FD8FF") },
      uInfla: { value: 0.012 },
    },
    vertexShader: VERT_PELE,
    fragmentShader: FRAG_FILME,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

/** um frango (pele + película de água) pronto para pôr na cena */
export const criaFrango = (rig: Rig, comFilme = true) => {
  const { geo } = geoFrango();
  const pele = matPele(rig);
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(geo, pele);
  grupo.add(corpo);
  let filme: THREE.Mesh | null = null;
  let mFilme: THREE.ShaderMaterial | null = null;
  if (comFilme) {
    mFilme = matFilme(rig);
    filme = new THREE.Mesh(geo, mFilme);
    filme.renderOrder = 30;
    grupo.add(filme);
  }
  return { grupo, corpo, pele, filme, mFilme };
};
