// Kit "frango": água da torneira (jato translúcido azul-claro), gotículas instanciadas (vidro com fresnel e reflexos),
// água escorrendo no fundo da cuba até o ralo e bactérias estilizadas (bastonetes verde-limão com carinha mínima).
// Tudo é função do quadro (uT em quadros; períodos que dividem 1590).
import * as THREE from "three";
import { linear } from "../oleo/base";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { type Rig, VERT_PADRAO, matVidro, texFbm } from "../oleo/materiais";

// ------------------------------------------------------------------ bactérias
const FRAG_BACT = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform vec3 uCor; uniform vec3 uCorEsc; uniform vec3 uRosto; uniform float uBrilho; uniform float uOpac;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 L = normalize(uKeyDir);
  float dk = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
  vec3 alb = mix(uCorEsc, uCor, dk);
  vec3 col = alb * (0.55 + 0.6 * dk) + uCor * 0.35 * uBrilho;
  // brilho suave na borda (halo verde)
  col += uCor * pow(1.0 - ndv, 2.2) * 0.9 * uBrilho;
  vec3 R = reflect(-V, N);
  col += caixas(R) * 0.35 * (0.08 + 0.92 * pow(1.0 - ndv, 4.0)) + uKeyCol * pow(max(dot(N, normalize(L + V)), 0.0), 60.0) * 0.6;
  // carinha (lado +z do bastonete): dois olhinhos com brilho e um sorriso
  vec2 q = vO.xy;
  float frente = smoothstep(0.0, 0.025, vO.z);
  float olho = 0.0; float luz = 0.0;
  for (int i = 0; i < 2; i++) {
    vec2 c = vec2(i == 0 ? -0.032 : 0.032, 0.014);
    float d = length((q - c) * vec2(1.0, 0.85));
    olho = max(olho, 1.0 - smoothstep(0.0105, 0.0135, d));
    luz = max(luz, 1.0 - smoothstep(0.0025, 0.0045, length(q - c - vec2(0.004, 0.005))));
  }
  float ds = abs(length(q - vec2(0.0, 0.013)) - 0.027);
  float sorriso = (1.0 - smoothstep(0.0035, 0.0062, ds)) * step(q.y, 0.004) * (1.0 - smoothstep(0.018, 0.022, abs(q.x)));
  float rosto = max(olho, sorriso) * frente;
  col = mix(col, uRosto, rosto);
  col = mix(col, vec3(1.0), luz * frente * 0.9);
  gl_FragColor = vec4(saida(col * uExpo), uOpac);
}
`;
export const matBacteria = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uCor: { value: linear("#A8D84A") },
      uCorEsc: { value: linear("#5E8F1E") },
      uRosto: { value: linear("#16301A") },
      uBrilho: { value: 1 },
      uOpac: { value: 1 },
    },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_BACT,
  });

/** geometria do bastonete: cápsula deitada no eixo x, comprimento total 0,25, raio 0,055 (rosto no lado +z) */
export const geoBacteria = () => {
  const g = new THREE.CapsuleGeometry(0.055, 0.14, 8, 18);
  g.rotateZ(Math.PI / 2);
  return g;
};
export const criaBacterias = (rig: Rig, n: number) => {
  const m = new THREE.InstancedMesh(geoBacteria(), matBacteria(rig), n);
  m.frustumCulled = false;
  m.renderOrder = 20;
  const z = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) m.setMatrixAt(i, z);
  return m;
};

// ------------------------------------------------------------------ gotículas
export const criaGotas = (rig: Rig, n: number) => {
  const mat = matVidro(rig, { alb: "#BFE6FF", aCentro: 0.16, aBorda: 0.85, fresPow: 2.2, refl: 1.35, rim: "#CFEFFF", rimK: 0.55, frost: 0.05, luz: 1.1 });
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 18), mat, n);
  m.frustumCulled = false;
  m.renderOrder = 40;
  const z = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) m.setMatrixAt(i, z);
  return { mesh: m, mat };
};

// ------------------------------------------------------------------ jato da torneira (cilindro aberto com listras que descem)
const VERT_JATO = /* glsl */ `
uniform float uT; uniform float uAmp;
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main(){
  vUv = uv;
  vec3 p = position;
  // ondulação lenta do jato (período 30 quadros)
  float w = sin(uv.y * 18.0 + uT / 30.0 * 6.2832) * 0.5 + sin(uv.y * 41.0 - uT / 15.0 * 6.2832) * 0.25;
  p.xz *= 1.0 + uAmp * w * (1.0 - uv.y * 0.2);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vP = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;
const FRAG_JATO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform float uT; uniform vec3 uTinta; uniform float uOpac; uniform float uComp;
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = abs(dot(N, V));
  // listras que descem: 1 volta da textura a cada 30 quadros
  float s = texture2D(uFbm, vec2(vUv.x * 2.0, vUv.y * uComp * 0.35 + uT / 30.0)).r;
  float s2 = texture2D(uFbm, vec2(vUv.x * 5.0 + 0.3, vUv.y * uComp * 0.8 + uT / 15.0)).g;
  float listra = s * 0.6 + s2 * 0.4;
  vec3 R = reflect(-V, N);
  float F = pow(1.0 - ndv, 2.0);
  vec3 c = uTinta * (0.25 + 0.35 * listra) + (caixas(R) * 1.2 + ambiente(R) * 0.5) * (0.3 + 0.9 * F) * (0.7 + 0.6 * listra);
  float a = (0.22 + 0.55 * F + 0.25 * smoothstep(0.5, 0.75, listra)) * uOpac;
  vec3 o = saida(c * uExpo);
  gl_FragColor = vec4(o * a, a * 0.5);
}
`;
export const criaJato = (rig: Rig) => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 28, 40, true);
  g.translate(0, -0.5, 0); // topo em y = 0, desce até y = -1
  // uv.y: 0 em cima, 1 embaixo
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...rig, uFbm: { value: texFbm() }, uT: { value: 0 }, uTinta: { value: linear("#8FD3FF") }, uOpac: { value: 1 }, uComp: { value: 3 }, uAmp: { value: 0.08 } },
    vertexShader: VERT_JATO,
    fragmentShader: FRAG_JATO,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 45;
  mesh.frustumCulled = false;
  return { mesh, mat };
};

// ------------------------------------------------------------------ lâmina de água no fundo da cuba, correndo em espiral para o ralo
const FRAG_LAMINA = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform float uT; uniform vec2 uRalo; uniform float uOpac; uniform vec3 uTinta;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec2 d = vP.xz - uRalo;
  float r = length(d);
  float ang = atan(d.y, d.x);
  // espiral para dentro: período 30 quadros
  float u = ang / 6.2832 * 3.0 + log(r + 0.05) * 1.6 + uT / 30.0;
  float s = texture2D(uFbm, vec2(u, r * 0.7)).r;
  float s2 = texture2D(uFbm, vec2(u * 2.0 + 0.5, r * 1.4 - uT / 30.0)).g;
  float listra = smoothstep(0.42, 0.72, s * 0.6 + s2 * 0.5);
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(s - 0.5, 0.0, s2 - 0.5) * 0.25);
  vec3 V = normalize(cameraPosition - vP);
  vec3 R = reflect(-V, N);
  float F = 0.05 + 0.95 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
  vec3 c = (caixas(R) * 1.1 + ambiente(R) * 0.6) * mix(0.3, 1.0, F) + uTinta * 0.12;
  float borda = 1.0 - smoothstep(0.75, 1.0, length((vUv - 0.5) * 2.0));
  float a = (0.12 + 0.5 * listra) * borda * uOpac * mix(0.6, 1.0, F);
  if (a < 0.003) discard;
  vec3 o = saida(c * uExpo);
  gl_FragColor = vec4(o * a, a * 0.5);
}
`;
export const criaLamina = (rig: Rig, larg: number, prof: number) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...rig, uFbm: { value: texFbm() }, uT: { value: 0 }, uRalo: { value: new THREE.Vector2(0, 0) }, uOpac: { value: 1 }, uTinta: { value: linear("#8FD3FF") } },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_LAMINA,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const g = new THREE.PlaneGeometry(larg, prof, 1, 1);
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 12;
  return { mesh, mat };
};
