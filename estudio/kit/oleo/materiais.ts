// Materiais do kit "oleo" (base copiada do kit pimenta): shaders próprios (mais leves que a transmissão do three.js no render por software)
// com luz de estúdio, reflexos longos de caixas de luz, vidro com fresnel e bordas, brilho aditivo de partículas,
// fundos com halo e quadros de tela inteira (vinheta e vapor na lente). Nada aqui guarda estado entre quadros.
import * as THREE from "three";
import { linear, rng } from "./base";
import { GLSL_RIG, GLSL_SAIDA } from "./glsl";

type U<T> = { value: T };
export type Rig = {
  uKeyDir: U<THREE.Vector3>; uKeyCol: U<THREE.Vector3>;
  uFillDir: U<THREE.Vector3>; uFillCol: U<THREE.Vector3>;
  uRimDir: U<THREE.Vector3>; uRimCol: U<THREE.Vector3>;
  uAmb: U<THREE.Vector3>; uChao: U<THREE.Vector3>; uCeu: U<THREE.Vector3>;
  uBoxD: U<THREE.Vector3[]>; uBoxT: U<THREE.Vector3[]>; uBoxS: U<THREE.Vector4[]>; uBoxC: U<THREE.Vector3[]>;
  uExpo: U<number>;
};

export type Caixa = { dir: [number, number, number]; tan: [number, number, number]; w: number; h: number; suave: number; cor: string; k: number };

const nv = (a: [number, number, number]) => new THREE.Vector3(...a).normalize();

/** monta o rig de luz de um cenário (uniforms compartilhados por referência entre os materiais do cenário) */
export const criaRig = (o: {
  key: [number, number, number]; keyCor: string; keyK: number;
  fill: [number, number, number]; fillCor: string; fillK: number;
  rim: [number, number, number]; rimCor: string; rimK: number;
  amb: string; ambK: number; chao: string; chaoK: number; ceu: string; ceuK: number;
  caixas: Caixa[]; expo?: number;
}): Rig => {
  const cx = [...o.caixas];
  while (cx.length < 4) cx.push({ dir: [0, -1, 0], tan: [1, 0, 0], w: 0, h: 0, suave: 0.01, cor: "#000000", k: 0 });
  return {
    uKeyDir: { value: nv(o.key) }, uKeyCol: { value: linear(o.keyCor, o.keyK) },
    uFillDir: { value: nv(o.fill) }, uFillCol: { value: linear(o.fillCor, o.fillK) },
    uRimDir: { value: nv(o.rim) }, uRimCol: { value: linear(o.rimCor, o.rimK) },
    uAmb: { value: linear(o.amb, o.ambK) }, uChao: { value: linear(o.chao, o.chaoK) }, uCeu: { value: linear(o.ceu, o.ceuK) },
    uBoxD: { value: cx.map((c) => nv(c.dir)) },
    uBoxT: { value: cx.map((c) => nv(c.tan)) },
    uBoxS: { value: cx.map((c) => new THREE.Vector4(c.w, c.h, c.suave, 0)) },
    uBoxC: { value: cx.map((c) => linear(c.cor, c.k)) },
    uExpo: { value: o.expo ?? 1 },
  };
};

/** gira a caixa i do rig para a direção dada (brilho especular que desliza pela pele) */
export const apontaCaixa = (rig: Rig, i: number, dir: THREE.Vector3, tan: THREE.Vector3) => {
  rig.uBoxD.value[i].copy(dir).normalize();
  rig.uBoxT.value[i].copy(tan).normalize();
};

export const VERT_PADRAO = /* glsl */ `
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
#ifdef USE_AO
attribute float aAO;
#endif
#ifdef USE_VCOR
attribute vec3 aCor; varying vec3 vCor;
#endif
void main(){
  #ifdef USE_VCOR
  vCor = aCor;
  #endif
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vec4 wp = m * vec4(position, 1.0);
  vP = wp.xyz;
  vO = position;
  vN = normalize(mat3(m) * normal);
  vUv = uv;
  #ifdef USE_AO
  vAO = aAO;
  #else
  vAO = 1.0;
  #endif
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// ---------------------------------------------------------------- sólido de estúdio (pele, polpa, sementes, cabo)
const FRAG_SOLIDO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform vec3 uAlb; uniform float uGloss; uniform float uSpec; uniform float uClear; uniform vec3 uSSS;
uniform vec3 uEmis; uniform float uWrap; uniform float uRimK; uniform float uOpac; uniform float uMolhado;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
#ifdef USE_VCOR
varying vec3 vCor;
#endif
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  vec3 L = normalize(uKeyDir);
  vec3 alb = uAlb;
  #ifdef USE_VCOR
  alb *= pow(max(vCor, vec3(0.0)), vec3(2.2));
  #endif
  float dk = clamp((dot(N, L) + uWrap) / (1.0 + uWrap), 0.0, 1.0);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 dif = uAmb + uKeyCol * dk + uFillCol * df * df;
  vec3 col = alb * dif * vAO;
  float tr = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 2.0);
  col += uSSS * (0.4 + 0.6 * tr) * (1.0 - 0.55 * ndv) * vAO;
  vec3 H = normalize(L + V);
  col += uKeyCol * pow(max(dot(N, H), 0.0), uGloss) * uSpec * vAO;
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  col += (caixas(R) + ambiente(R)) * uClear * mix(0.1, 1.0, F) * mix(0.55, 1.0, vAO);
  // micro reflexos molhados (pontinhos que piscam pouco, fixos na superfície)
  if (uMolhado > 0.0) {
    float g = hash12(floor(vO.xz * 90.0) + floor(vO.y * 90.0));
    float pt = smoothstep(0.985, 1.0, g) * pow(max(dot(N, H), 0.0), 18.0);
    col += uKeyCol * pt * uMolhado;
  }
  col += uRimCol * pow(1.0 - ndv, 3.0) * clamp(dot(N, normalize(uRimDir)) * 0.6 + 0.4, 0.0, 1.0) * uRimK;
  col += uEmis;
  gl_FragColor = vec4(saida(col * uExpo), uOpac);
}
`;

export type OpSolido = {
  alb: string; albK?: number; gloss?: number; spec?: number; clear?: number; sss?: string; sssK?: number;
  emis?: string; emisK?: number; wrap?: number; rimK?: number; ao?: boolean; duplo?: boolean; molhado?: number; transparente?: boolean;
};
export const matSolido = (rig: Rig, o: OpSolido) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uAlb: { value: linear(o.alb, o.albK ?? 1) },
      uGloss: { value: o.gloss ?? 60 },
      uSpec: { value: o.spec ?? 0.4 },
      uClear: { value: o.clear ?? 0.6 },
      uSSS: { value: linear(o.sss ?? "#000000", o.sssK ?? 0) },
      uEmis: { value: linear(o.emis ?? "#000000", o.emisK ?? 0) },
      uWrap: { value: o.wrap ?? 0.25 },
      uRimK: { value: o.rimK ?? 0.6 },
      uOpac: { value: 1 },
      uMolhado: { value: o.molhado ?? 0 },
    },
    defines: o.ao ? { USE_AO: "" } : {},
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_SOLIDO,
    side: o.duplo ? THREE.DoubleSide : THREE.FrontSide,
    transparent: !!o.transparente,
  });

// ---------------------------------------------------------------- vidro (cabeça, garganta, cérebro, laringe)
const FRAG_VIDRO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform vec3 uAlb; uniform float uACentro; uniform float uABorda; uniform float uFresPow; uniform float uRefl;
uniform vec3 uRim2; uniform float uRimK; uniform vec3 uEmis; uniform float uEmisK; uniform float uOpac; uniform float uLuz;
uniform float uFrost;
#ifdef SPOTS
uniform vec4 uSpots[24]; uniform vec3 uSpotCor; uniform float uVeu;
#endif
#ifdef FAIXA
uniform vec4 uFaixa; // (yMin, yMax, suave, k) no espaço do objeto
uniform vec3 uFaixaCor;
#endif
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float F = pow(1.0 - ndv, uFresPow);
  vec3 R = reflect(-V, N);
  vec3 L = normalize(uKeyDir);
  float dk = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
  float fr = 1.0 + uFrost * (hash12(floor(vO.xy * 140.0) + vO.z * 37.0) - 0.5);
  float a = mix(uACentro, uABorda, F) * fr * uOpac;
  vec3 corpo = uAlb * (uAmb * 1.4 + uKeyCol * dk * 0.55 + uFillCol * 0.25) * uLuz;
  vec3 refl = (caixas(R) + ambiente(R)) * mix(0.07, 1.0, F) * uRefl;
  vec3 rim = uRim2 * F * uRimK;
  vec3 em = uEmis * uEmisK * (0.45 + 0.55 * ndv);
  #ifdef SPOTS
  float sp = 0.0; float veu = 0.0;
  for (int i = 0; i < 24; i++) {
    vec4 s = uSpots[i];
    if (s.w <= 0.0) continue;
    vec3 d = vO - s.xyz;
    float q = dot(d, d);
    sp += s.w * exp(-q / 0.0022);
    veu += s.w * exp(-q / 0.09);
  }
  em += uSpotCor * (sp * 1.6 + veu * uVeu);
  a = max(a, min(0.85, sp * 0.8 + veu * uVeu * 0.35) * uOpac);
  #endif
  #ifdef FAIXA
  float fx = smoothstep(uFaixa.x - uFaixa.z, uFaixa.x + uFaixa.z, vO.y) * (1.0 - smoothstep(uFaixa.y - uFaixa.z, uFaixa.y + uFaixa.z, vO.y));
  em += uFaixaCor * fx * uFaixa.w;
  a = max(a, min(0.8, fx * uFaixa.w * 0.5) * uOpac);
  #endif
  vec3 cBase = paraSRGB(ombro(corpo * uExpo));
  vec3 cBrilho = paraSRGB(ombro((refl + rim + em) * uExpo));
  float aBrilho = clamp(dot(cBrilho, vec3(0.3333)) * 0.9, 0.0, 1.0) * uOpac;
  vec3 rgb = cBase * a + cBrilho * uOpac;
  float alpha = clamp(a + aBrilho * 0.6, 0.0, 1.0);
  rgb += (hash12(gl_FragCoord.xy) - 0.5) / 255.0 * alpha;
  gl_FragColor = vec4(rgb, alpha);
}
`;

export type OpVidro = {
  alb: string; aCentro?: number; aBorda?: number; fresPow?: number; refl?: number; rim?: string; rimK?: number;
  emis?: string; emisK?: number; costas?: boolean; spots?: boolean; spotCor?: string; faixa?: boolean; faixaCor?: string;
  frost?: number; luz?: number; duplo?: boolean;
};
export const matVidro = (rig: Rig, o: OpVidro) => {
  const defines: Record<string, string> = {};
  if (o.spots) defines.SPOTS = "";
  if (o.faixa) defines.FAIXA = "";
  const m = new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uAlb: { value: linear(o.alb) },
      uACentro: { value: o.aCentro ?? 0.12 },
      uABorda: { value: o.aBorda ?? 0.7 },
      uFresPow: { value: o.fresPow ?? 2.6 },
      uRefl: { value: o.refl ?? 1 },
      uRim2: { value: linear(o.rim ?? "#ffffff", 1) },
      uRimK: { value: o.rimK ?? 0.35 },
      uEmis: { value: linear(o.emis ?? "#FF6A2A") },
      uEmisK: { value: o.emisK ?? 0 },
      uOpac: { value: 1 },
      uLuz: { value: o.luz ?? 1 },
      uFrost: { value: o.frost ?? 0.25 },
      uSpots: { value: Array.from({ length: 24 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uSpotCor: { value: linear(o.spotCor ?? "#FF6A2A", 1) },
      uVeu: { value: 0 },
      uFaixa: { value: new THREE.Vector4(0, 0, 0.05, 0) },
      uFaixaCor: { value: linear(o.faixaCor ?? "#FF6A2A", 1) },
    },
    defines,
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_VIDRO,
    transparent: true,
    depthWrite: false,
    side: o.duplo ? THREE.DoubleSide : o.costas ? THREE.BackSide : THREE.FrontSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  return m;
};

/** par frente+costas do mesmo vidro: as costas desenham antes (mais escuras), a frente por cima */
export const vidroDuplo = (rig: Rig, o: OpVidro, costasK = 0.55) => {
  const frente = matVidro(rig, o);
  const costas = matVidro(rig, { ...o, costas: true, aCentro: (o.aCentro ?? 0.12) * costasK, aBorda: (o.aBorda ?? 0.7) * costasK, refl: (o.refl ?? 1) * 0.35 });
  return { frente, costas };
};

// ---------------------------------------------------------------- texturas procedurais (sem arquivo, semente fixa)
const ruidoPeriodico = (n: number, periodo: number, seed: number) => {
  const r = rng(seed);
  const g = Array.from({ length: periodo * periodo }, () => r());
  const v = (x: number, y: number) => g[((y % periodo) + periodo) % periodo * periodo + (((x % periodo) + periodo) % periodo)];
  const out = new Float32Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i / n) * periodo;
      const y = (j / n) * periodo;
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      let fx = x - xi;
      let fy = y - yi;
      fx = fx * fx * (3 - 2 * fx);
      fy = fy * fy * (3 - 2 * fy);
      const a = v(xi, yi) * (1 - fx) + v(xi + 1, yi) * fx;
      const b = v(xi, yi + 1) * (1 - fx) + v(xi + 1, yi + 1) * fx;
      out[j * n + i] = a * (1 - fy) + b * fy;
    }
  return out;
};
const fbmPeriodico = (n: number, seed: number) => {
  const acc = new Float32Array(n * n);
  let amp = 0.5;
  let tot = 0;
  for (let o = 0; o < 5; o++) {
    const p = 4 * Math.pow(2, o);
    const r = ruidoPeriodico(n, p, seed + o * 101);
    for (let k = 0; k < n * n; k++) acc[k] += r[k] * amp;
    tot += amp;
    amp *= 0.5;
  }
  for (let k = 0; k < n * n; k++) acc[k] /= tot;
  return acc;
};

let _fbm: THREE.DataTexture | null = null;
/** 256x256 fbm periódico (R e G com sementes diferentes), repete sem emenda */
export const texFbm = () => {
  if (_fbm) return _fbm;
  const n = 256;
  const a = fbmPeriodico(n, 11);
  const b = fbmPeriodico(n, 77);
  const d = new Uint8Array(n * n * 4);
  for (let k = 0; k < n * n; k++) {
    d[k * 4] = Math.round(a[k] * 255);
    d[k * 4 + 1] = Math.round(b[k] * 255);
    d[k * 4 + 2] = 0;
    d[k * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  _fbm = t;
  return t;
};

let _puff: THREE.DataTexture | null = null;
/** 128x128 nuvenzinha macia (alfa), borda suave e miolo com textura de fumaça */
export const texPuff = () => {
  if (_puff) return _puff;
  const n = 128;
  const f = fbmPeriodico(n, 5);
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * 2 - 1;
      const y = (j + 0.5) / n * 2 - 1;
      const r = Math.sqrt(x * x + y * y);
      const borda = Math.max(0, 1 - r);
      const base = borda * borda * (3 - 2 * borda);
      const t = 0.55 + 0.9 * (f[j * n + i] - 0.5);
      const a = Math.max(0, Math.min(1, base * t * 1.25));
      const k = (j * n + i) * 4;
      d[k] = d[k + 1] = d[k + 2] = 255;
      d[k + 3] = Math.round(a * 255);
    }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  _puff = t;
  return t;
};

// ---------------------------------------------------------------- partículas instanciadas (quadrados virados para a câmera)
const FRAG_PARTICULA = /* glsl */ `
${GLSL_SAIDA}
uniform sampler2D uTex; uniform float uUsaTex; uniform float uExpo2;
varying vec2 vQ; varying vec4 vCor; varying float vMix;
void main(){
  float r = length(vQ);
  float disco = 1.0 - smoothstep(0.55, 1.0, r);
  float a = uUsaTex > 0.5 ? texture2D(uTex, vQ * 0.5 + 0.5).a : disco * disco;
  #ifdef BOKEH
  float aro = smoothstep(0.62, 0.86, r) * (1.0 - smoothstep(0.86, 1.0, r));
  a = (1.0 - smoothstep(0.84, 1.0, r)) * (0.55 + 0.45 * aro);
  #endif
  a *= vCor.a;
  if (a < 0.002) discard;
  vec3 c = paraSRGB(ombro(vCor.rgb * uExpo2));
  #ifdef ADITIVO
  gl_FragColor = vec4(c * a, 0.0);
  #else
  gl_FragColor = vec4(c * a, a * vMix);
  #endif
}
`;

/** cria um sistema de N quadrados; o movimento vem do trecho GLSL `corpo` (função só de uT e das sementes) */
export const criaParticulas = (o: {
  n: number; seed: number; corpo: string; uniforms: Record<string, { value: unknown }>; aditivo?: boolean; bokeh?: boolean;
  textura?: boolean; mix?: number; ordem?: number;
}) => {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const r = rng(o.seed);
  const s1 = new Float32Array(o.n * 4);
  const s2 = new Float32Array(o.n * 4);
  for (let i = 0; i < o.n * 4; i++) {
    s1[i] = r();
    s2[i] = r();
  }
  g.setAttribute("aS1", new THREE.InstancedBufferAttribute(s1, 4));
  g.setAttribute("aS2", new THREE.InstancedBufferAttribute(s2, 4));
  g.instanceCount = o.n;
  const defines: Record<string, string> = {};
  if (o.aditivo) defines.ADITIVO = "";
  if (o.bokeh) defines.BOKEH = "";
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uTex: { value: texPuff() }, uUsaTex: { value: o.textura ? 1 : 0 }, uExpo2: { value: 1 }, ...o.uniforms },
    defines,
    vertexShader: /* glsl */ `
      attribute vec4 aS1; attribute vec4 aS2;
      uniform float uT;
      varying vec2 vQ; varying vec4 vCor; varying float vMix;
      ${o.corpo}
      void main(){
        vec3 centro; float tam; vec4 cor; float giro = 0.0; vec2 estica = vec2(1.0);
        particula(centro, tam, cor, giro, estica);
        vQ = position.xy;
        vCor = cor;
        vMix = ${(o.mix ?? 1).toFixed(3)};
        vec4 mv = modelViewMatrix * vec4(centro, 1.0);
        float cs = cos(giro), sn = sin(giro);
        vec2 q = vec2(position.x * estica.x, position.y * estica.y);
        q = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
        // o tamanho acompanha a escala do grupo (partículas dentro de um conjunto escalado)
        mv.xy += q * tam * length(modelMatrix[0].xyz);
        gl_Position = projectionMatrix * mv;
        if (cor.a <= 0.0005) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }
    `,
    fragmentShader: FRAG_PARTICULA,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: o.aditivo ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = o.ordem ?? 50;
  return { mesh, mat };
};

// ---------------------------------------------------------------- fundo (esfera grande vista por dentro)
export const criaFundo = (o: { base: string; baseK?: number; halo: string; haloK: number; haloDir: [number, number, number]; haloLarg: number; topo?: string; topoK?: number }) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: linear(o.base, o.baseK ?? 1) },
      uHalo: { value: linear(o.halo, o.haloK) },
      uHaloDir: { value: new THREE.Vector3(...o.haloDir).normalize() },
      uHaloLarg: { value: o.haloLarg },
      uTopo: { value: linear(o.topo ?? o.base, o.topoK ?? 1) },
      uExpo: { value: 1 },
    },
    vertexShader: /* glsl */ `varying vec3 vD; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vD = wp.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      uniform vec3 uBase; uniform vec3 uHalo; uniform vec3 uHaloDir; uniform float uHaloLarg; uniform vec3 uTopo; uniform float uExpo;
      varying vec3 vD;
      void main(){
        vec3 d = normalize(vD);
        float ang = acos(clamp(dot(d, uHaloDir), -1.0, 1.0));
        float h = exp(-(ang * ang) / (uHaloLarg * uHaloLarg));
        vec3 c = mix(uBase, uTopo, smoothstep(-0.3, 0.8, d.y)) + uHalo * h;
        gl_FragColor = vec4(saida(c * uExpo), 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 32), mat);
  mesh.renderOrder = -100;
  mesh.frustumCulled = false;
  return { mesh, mat };
};

// ---------------------------------------------------------------- linhas luminosas (nervos, fitas, contornos) com revelação e pulsos
export const matLinha = (o: { cor: string; corK?: number; base?: number; pulsoCor?: string; pulsoK?: number; larg?: number; aditivo?: boolean }) =>
  new THREE.ShaderMaterial({
    uniforms: {
      uCor: { value: linear(o.cor, o.corK ?? 1) },
      uBase: { value: o.base ?? 0.5 },
      uPulsoCor: { value: linear(o.pulsoCor ?? o.cor, o.pulsoK ?? 2) },
      uPulsos: { value: new THREE.Vector4(-9, -9, -9, -9) },
      uLarg: { value: o.larg ?? 0.06 },
      uRevela: { value: 1 },
      uIni: { value: 0 },
      uOpac: { value: 1 },
      uAcende: { value: 0 },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vN; varying vec3 vP; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position,1.0); vP = wp.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      uniform vec3 uCor; uniform float uBase; uniform vec3 uPulsoCor; uniform vec4 uPulsos; uniform float uLarg;
      uniform float uRevela; uniform float uIni; uniform float uOpac; uniform float uAcende;
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      void main(){
        float u = vUv.x;
        float vis = (1.0 - smoothstep(uRevela - 0.02, uRevela, u)) * smoothstep(uIni, uIni + 0.02, u);
        if (vis <= 0.0) discard;
        vec3 V = normalize(cameraPosition - vP);
        float ndv = abs(dot(normalize(vN), V));
        float miolo = 0.55 + 0.45 * ndv;
        float p = 0.0;
        for (int i = 0; i < 4; i++) { float d = (u - uPulsos[i]) / uLarg; p += exp(-d * d); }
        vec3 c = uCor * (uBase + uAcende) * miolo + uPulsoCor * p;
        float a = clamp((0.55 + 0.45 * ndv) * vis * uOpac, 0.0, 1.0);
        vec3 s = paraSRGB(ombro(c));
        #ifdef ADITIVO
        gl_FragColor = vec4(s * a, 0.0);
        #else
        gl_FragColor = vec4(s * a, a);
        #endif
      }
    `,
    defines: o.aditivo ? { ADITIVO: "" } : {},
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: o.aditivo ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

// ---------------------------------------------------------------- quadros de tela inteira (desenhados por último)
const VERT_TELA = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** vinheta suave (escurece as bordas) */
export const criaVinheta = (forca = 0.55) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uForca: { value: forca } },
    vertexShader: VERT_TELA,
    fragmentShader: /* glsl */ `
      uniform float uForca; varying vec2 vUv;
      void main(){ vec2 q = (vUv - 0.5) * vec2(1.0, 1.55); float d = length(q) * 1.35; float a = smoothstep(0.42, 1.05, d) * uForca; gl_FragColor = vec4(0.0, 0.0, 0.0, a); }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 900;
  return { mesh, mat };
};

/** vapor de capsaicina cobrindo a lente: uCobre 0..1 cobre a tela, uAbre 0..1 abre do centro para fora */
export const criaVaporLente = () => {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uFbm: { value: texFbm() },
      uT: { value: 0 },
      uCobre: { value: 0 },
      uAbre: { value: 0 },
      uEscuro: { value: linear("#7A1E0C") },
      uClaro: { value: linear("#FF6A2A") },
      uQuente: { value: linear("#FF9A55") },
    },
    vertexShader: VERT_TELA,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      uniform sampler2D uFbm; uniform float uT; uniform float uCobre; uniform float uAbre;
      uniform vec3 uEscuro; uniform vec3 uClaro; uniform vec3 uQuente;
      varying vec2 vUv;
      void main(){
        if (uCobre <= 0.001) discard;
        vec2 p = vec2(vUv.x, vUv.y * 1.78);
        float t = uT / 1500.0;
        float n1 = texture2D(uFbm, p * 0.9 + vec2(0.0, -t * 6.0)).r;
        float n2 = texture2D(uFbm, p * 1.9 + vec2(t * 4.0, -t * 10.0)).g;
        float n = n1 * 0.62 + n2 * 0.38;
        float r = length((vUv - 0.5) * vec2(1.0, 1.78));
        float a = clamp(uCobre * 1.7 - 0.55 + (n - 0.5) * 1.1 + (1.0 - r) * 0.25 * uCobre, 0.0, 1.0);
        a = max(a, smoothstep(0.8, 1.0, uCobre));
        float abre = smoothstep(uAbre * 1.45 - 0.25, uAbre * 1.45 + 0.08, r + (n - 0.5) * 0.35);
        a *= mix(1.0, abre, step(0.0001, uAbre));
        if (a <= 0.002) discard;
        vec3 c = mix(uEscuro, uClaro, smoothstep(0.25, 0.75, n)) + uQuente * pow(n, 3.0) * 0.35;
        c *= 0.55 + 0.25 * (1.0 - r);
        vec3 s = saida(c);
        gl_FragColor = vec4(s, a);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 800;
  return { mesh, mat };
};
