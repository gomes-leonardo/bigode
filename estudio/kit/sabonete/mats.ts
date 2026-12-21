// Materiais do kit "sabonete" (Short "o sabonete sujo ainda limpa?"): sabonete molhado (creme-rosado com manchas
// acinzentadas suaves e clearcoat), bolha de espuma iridescente (filme fino), cerâmica fosca, cauda ondulada da
// molécula de sabão, jato de água e cobertura de bolha na lente. Mesma família de shaders do kit "oleo" (luz de
// estúdio + reflexos longos de caixas de luz). Nada guarda estado: tudo vem de uniforms calculados a partir do quadro.
import * as THREE from "three";
import { linear } from "../oleo/base";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { type Rig, VERT_PADRAO, texFbm } from "../oleo/materiais";

export const GLSL_RUIDO = /* glsl */ `
float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn3(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3g(vec3 p){ return vn3(p) * 0.5 + vn3(p * 2.03 + 7.1) * 0.27 + vn3(p * 4.1 + 3.3) * 0.15 + vn3(p * 8.3 + 1.7) * 0.08; }
`;

// ------------------------------------------------------------------ sabonete molhado
const FRAG_SABAO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
${GLSL_RUIDO}
uniform vec3 uAlb; uniform vec3 uMancha; uniform float uManchaK; uniform float uContorno; uniform vec3 uContCor;
uniform float uMolhado; uniform float uT; uniform float uOpac; uniform float uEspumaCobre; uniform float uDissolve; uniform float uGanho;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  // superfície ondulada pela água: perturba a normal com ruído fixo no objeto
  vec3 q = vO * 0.55;
  float e = 0.08;
  float n0 = fbm3g(q);
  vec3 g = vec3(fbm3g(q + vec3(e,0,0)) - n0, fbm3g(q + vec3(0,e,0)) - n0, fbm3g(q + vec3(0,0,e)) - n0) / e;
  N = normalize(N - g * 0.18);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  vec3 L = normalize(uKeyDir);
  // manchas acinzentadas suaves (encardido leve, nunca gosmento)
  float m = smoothstep(0.56, 0.74, fbm3g(vO * 0.38 + vec3(3.1, 0.0, 1.7)));
  float m2 = smoothstep(0.6, 0.8, fbm3g(vO * 1.1 + 11.0)) * 0.45;
  float mk = clamp(m + m2, 0.0, 1.0) * uManchaK;
  vec3 alb = mix(uAlb, uMancha, mk * 0.5);
  alb *= 0.94 + 0.08 * n0;
  float dk = clamp((dot(N, L) + 0.35) / 1.35, 0.0, 1.0);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = alb * (uAmb + uKeyCol * dk + uFillCol * df * df) * vAO;
  // translucidez do sabonete (luz atravessando as bordas)
  float tr = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 2.0);
  col += alb * vec3(1.0, 0.62, 0.5) * 0.34 * (0.35 + 0.65 * tr) * (1.0 - 0.5 * ndv);
  // contorno suave das manchas (S02): realce frio na borda da mancha
  float borda = smoothstep(0.0, 0.25, mk) * (1.0 - smoothstep(0.35, 0.75, mk));
  col += uContCor * borda * uContorno * 0.55;
  // clearcoat molhado: reflexos especulares longos
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  vec3 H = normalize(L + V);
  col += (caixas(R) * 1.15 + ambiente(R) * 0.25) * mix(0.045, 1.0, F) * uMolhado;
  col += uKeyCol * pow(max(dot(N, H), 0.0), 220.0) * 1.4 * uMolhado;
  // pontinhos de água
  float pt = smoothstep(0.93, 1.0, vn3(vO * 7.0)) * pow(max(dot(N, H), 0.0), 30.0);
  col += uKeyCol * pt * 1.6 * uMolhado;
  col += uRimCol * pow(1.0 - ndv, 3.0) * 0.55;
  // espuma nova cobrindo as manchas (S09)
  float esp = smoothstep(uEspumaCobre - 0.15, uEspumaCobre + 0.05, 1.0 - fbm3g(vO * 1.4 + 5.0) - (vO.y - 1.0) * 0.08);
  col = mix(col, vec3(0.92, 0.93, 0.95) * (0.55 + 0.45 * dk) + caixas(R) * 0.15, (1.0 - esp) * step(0.001, uEspumaCobre));
  // dissolve em partículas (S02): a superfície clareia e fica translúcida por manchas
  float dis = smoothstep(uDissolve - 0.2, uDissolve, fbm3g(vO * 1.7));
  float a = uOpac * mix(1.0, 0.25 + 0.75 * dis, step(0.001, uDissolve));
  col += uContCor * (1.0 - dis) * step(0.001, uDissolve) * 0.35;
  gl_FragColor = vec4(saida(col * uExpo * uGanho) * a, a);
}
`;
export const matSabao = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uAlb: { value: linear("#F1D9C8") },
      uMancha: { value: linear("#8E8C8A") },
      uManchaK: { value: 1 },
      uContorno: { value: 0 },
      uContCor: { value: linear("#BFD7EA") },
      uMolhado: { value: 1 },
      uT: { value: 0 },
      uOpac: { value: 1 },
      uEspumaCobre: { value: 0 },
      uDissolve: { value: 0 },
      uGanho: { value: 0.8 },
    },
    defines: { USE_AO: "" },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_SABAO,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });

// ------------------------------------------------------------------ bolha de espuma (filme fino iridescente)
const FRAG_BOLHA = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
${GLSL_RUIDO}
uniform float uT; uniform float uOpac; uniform float uK; uniform vec3 uTint;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
vec3 filme(float x){
  // cores de interferência de filme fino (magenta, dourado, verde-água, azul)
  return 0.5 + 0.5 * cos(6.2832 * (x + vec3(0.0, 0.33, 0.67)));
}
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  float F = 0.06 + 0.94 * pow(1.0 - ndv, 3.0);
  // espessura do filme escorre devagar (período 530 quadros: divide 1590)
  float esp = vn3(vO * 2.2 + vec3(0.0, uT / 530.0 * 6.2832 * 0.25, 0.0)) * 0.8 + (1.0 - ndv) * 0.9;
  vec3 iri = filme(esp * 1.3 + uT / 1590.0 * 3.0);
  vec3 refl = (caixas(R) * 1.3 + ambiente(R) * 0.6) * F;
  vec3 col = refl * mix(vec3(1.0), iri * 1.4, 0.75) + iri * uTint * F * 0.35;
  vec3 L = normalize(uKeyDir);
  vec3 H = normalize(L + V);
  col += uKeyCol * pow(max(dot(N, H), 0.0), 260.0) * 2.2;
  float a = clamp(F * 0.85 + 0.03, 0.0, 1.0) * uOpac * uK;
  vec3 s = paraSRGB(ombro(col * uExpo)) * uOpac * uK;
  gl_FragColor = vec4(s, a * 0.6);
}
`;
export const matBolha = (rig: Rig, k = 1, tint = "#DDEBFF") =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uT: { value: 0 }, uOpac: { value: 1 }, uK: { value: k }, uTint: { value: linear(tint) } },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_BOLHA,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });

// ------------------------------------------------------------------ espuma cremosa (bolinhas brancas foscas, instanciadas)
const FRAG_ESPUMA = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform vec3 uAlb; uniform float uOpac;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 L = normalize(uKeyDir);
  float dk = clamp((dot(N, L) + 0.8) / 1.8, 0.0, 1.0);
  vec3 col = uAlb * (uAmb * 1.6 + uKeyCol * dk * 0.75 + uFillCol * 0.3);
  vec3 R = reflect(-V, N);
  float F = pow(1.0 - ndv, 3.0);
  col += caixas(R) * (0.03 + 0.25 * F);
  col *= mix(0.86, 1.0, ndv);
  vec3 H = normalize(L + V);
  col += uKeyCol * pow(max(dot(N, H), 0.0), 140.0) * 0.45;
  col += uRimCol * F * 0.3;
  gl_FragColor = vec4(saida(col * uExpo), uOpac);
}
`;
export const matEspuma = (rig: Rig, alb = "#F2F4F6") =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uAlb: { value: linear(alb) }, uOpac: { value: 1 } },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_ESPUMA,
  });

// ------------------------------------------------------------------ cerâmica branca fosca (saboneteira, cuba)
const FRAG_CERAMICA = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
${GLSL_RUIDO}
uniform vec3 uAlb; uniform float uMolha;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 L = normalize(uKeyDir);
  float dk = clamp((dot(N, L) + 0.3) / 1.3, 0.0, 1.0);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 alb = uAlb * (0.96 + 0.06 * vn3(vO * 3.0));
  vec3 col = alb * (uAmb + uKeyCol * dk * 0.85 + uFillCol * df * 0.5) * vAO;
  vec3 R = reflect(-V, N);
  float F = 0.03 + 0.97 * pow(1.0 - ndv, 5.0);
  // fosco: reflexo largo e fraco; molhado: reflexo nítido
  col += (ambiente(R) * 0.25 + caixas(R) * (0.08 + 0.7 * uMolha)) * F;
  col += uRimCol * pow(1.0 - ndv, 3.0) * 0.25;
  gl_FragColor = vec4(saida(col * uExpo), 1.0);
}
`;
export const matCeramica = (rig: Rig, o: { alb?: string; molha?: number; ao?: boolean; duplo?: boolean } = {}) =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uAlb: { value: linear(o.alb ?? "#E8E6E1") }, uMolha: { value: o.molha ?? 0.25 } },
    defines: o.ao ? { USE_AO: "" } : {},
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_CERAMICA,
    side: o.duplo ? THREE.DoubleSide : THREE.FrontSide,
  });

// ------------------------------------------------------------------ bancada / parede de azulejo escuro
const FRAG_AZULEJO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
${GLSL_RUIDO}
uniform vec3 uAlb; uniform vec3 uRejunte; uniform vec2 uTam; uniform float uRefl; uniform float uNevoa; uniform vec3 uNevoaCor;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec2 b = vUv * uTam;
  vec2 f = fract(b);
  float j = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
  float rej = smoothstep(0.012, 0.04, j);
  vec3 alb = mix(uRejunte, uAlb * (0.9 + 0.2 * h31(vec3(floor(b), 2.0))), rej);
  vec3 L = normalize(uKeyDir);
  float dk = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = alb * (uAmb * 1.2 + uKeyCol * dk * 0.6);
  vec3 R = reflect(-V, N);
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  col += caixas(R) * F * uRefl * rej;
  float d = length(cameraPosition - vP);
  col = mix(col, uNevoaCor, 1.0 - exp(-d / uNevoa));
  gl_FragColor = vec4(saida(col * uExpo), 1.0);
}
`;
export const matAzulejo = (rig: Rig, o: { alb: string; rejunte: string; tam: [number, number]; refl?: number; nevoa?: number; nevoaCor?: string }) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uAlb: { value: linear(o.alb) },
      uRejunte: { value: linear(o.rejunte) },
      uTam: { value: new THREE.Vector2(...o.tam) },
      uRefl: { value: o.refl ?? 0.6 },
      uNevoa: { value: o.nevoa ?? 200 },
      uNevoaCor: { value: linear(o.nevoaCor ?? "#0B1A1F") },
    },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_AZULEJO,
  });

// ------------------------------------------------------------------ sólido instanciado com cauda ondulada (molécula)
export const VERT_CAUDA = /* glsl */ `
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
uniform float uT; uniform float uAmp; uniform float uComp;
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  float ph = dot(instanceMatrix[3].xyz, vec3(1.37, 2.11, 0.73));
  float amp = uAmp * (0.75 + 0.5 * fract(ph * 0.31));
  #else
  float ph = 0.0;
  float amp = uAmp;
  #endif
  // a cauda nasce na cabeça (x = 0) e vai até x = uComp; ondula mais na ponta (período 30 quadros)
  float u = clamp(position.x / uComp, 0.0, 1.0);
  float w = uT / 30.0 * 6.2832;
  vec3 p = position;
  p.y += amp * u * sin(u * 7.5 - w + ph);
  p.z += amp * 0.45 * u * cos(u * 6.0 - w * 0.5 + ph * 1.7);
  vec3 n = normal;
  float dy = amp * (sin(u * 7.5 - w + ph) + u * 7.5 * cos(u * 7.5 - w + ph)) / uComp;
  n = normalize(vec3(n.x - n.y * dy, n.y, n.z));
  vec4 wp = m * vec4(p, 1.0);
  vP = wp.xyz;
  vO = p;
  vN = normalize(mat3(m) * n);
  vUv = uv;
  vAO = 1.0;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// ------------------------------------------------------------------ jato de água da torneira (cilindro que escorre)
const FRAG_JATO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform float uT; uniform vec3 uCor; uniform float uOpac; uniform float uFim; uniform float uIni;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  float v = vUv.y;
  float vis = smoothstep(uIni - 0.02, uIni, v) * (1.0 - smoothstep(uFim, uFim + 0.02, v));
  if (vis <= 0.001) discard;
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  // estrias escorrendo para baixo (uT/1590 x 53 voltas: emenda exata)
  float s1 = texture2D(uFbm, vec2(vUv.x * 2.0, v * 1.5 + uT / 1590.0 * 53.0)).r;
  float s2 = texture2D(uFbm, vec2(vUv.x * 5.0 + 0.3, v * 3.0 + uT / 1590.0 * 106.0)).g;
  float st = s1 * 0.6 + s2 * 0.4 - 0.5;
  vec3 R = reflect(-V, N);
  float F = 0.05 + 0.95 * pow(1.0 - ndv, 4.0);
  vec3 col = uCor * (uAmb * 1.1 + uKeyCol * 0.2) * (0.8 + st);
  col += (caixas(R) * (0.6 + st * 1.6) + ambiente(R) * 0.3) * mix(0.12, 0.8, F);
  float a = clamp(0.14 + 0.5 * F + st * 0.2, 0.0, 1.0) * vis * uOpac;
  gl_FragColor = vec4(saida(col * uExpo) * a, a);
}
`;
export const matJato = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uFbm: { value: texFbm() }, uT: { value: 0 }, uCor: { value: linear("#BFE3F7") }, uOpac: { value: 1 }, uFim: { value: 1.1 }, uIni: { value: -0.1 } },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_JATO,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });

// ------------------------------------------------------------------ redemoinho de água sobre o ralo (disco com espiral)
const FRAG_REDEMOINHO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform float uT; uniform vec3 uCor; uniform float uOpac; uniform float uSujo; uniform vec3 uSujoCor;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec2 q = vUv * 2.0 - 1.0;
  float r = length(q);
  if (r > 1.0) discard;
  float ang = atan(q.y, q.x);
  float sp = ang / 6.2832 + log(max(r, 0.02)) * 0.55 + uT / 1590.0 * 53.0;
  float s = texture2D(uFbm, vec2(sp, r * 0.7)).r;
  float bandas = 0.5 + 0.5 * sin(sp * 6.2832 * 3.0 + s * 4.0);
  vec3 V = normalize(cameraPosition - vP);
  vec3 N = normalize(vec3(q.x * 0.25 * bandas, 1.0, q.y * 0.25 * bandas));
  vec3 R = reflect(-V, N);
  vec3 col = mix(uCor, uSujoCor, uSujo * bandas) * (uAmb * 1.6 + uKeyCol * 0.4);
  col += caixas(R) * (0.2 + 0.6 * bandas) + ambiente(R) * 0.2;
  float buraco = smoothstep(0.08, 0.3, r);
  float a = (0.35 + 0.4 * bandas) * (1.0 - smoothstep(0.75, 1.0, r)) * uOpac;
  col *= mix(0.25, 1.0, buraco);
  gl_FragColor = vec4(saida(col * uExpo) * a, a);
}
`;
export const matRedemoinho = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uFbm: { value: texFbm() }, uT: { value: 0 }, uCor: { value: linear("#A9D5F0") }, uOpac: { value: 1 }, uSujo: { value: 0 }, uSujoCor: { value: linear("#9A9690") } },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_REDEMOINHO,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });

// ------------------------------------------------------------------ lente: bolha cobrindo/abrindo + bolhas desfocadas passando
const VERT_TELA = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const criaLente = () => {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uFbm: { value: texFbm() },
      uT: { value: 0 },
      uCobre: { value: 0 },
      uAbre: { value: 0 },
      uBase: { value: linear("#1C3A55") },
      uPass: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uPassCor: { value: Array.from({ length: 6 }, () => new THREE.Vector3(1, 1, 1)) },
    },
    vertexShader: VERT_TELA,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      uniform sampler2D uFbm; uniform float uT; uniform float uCobre; uniform float uAbre; uniform vec3 uBase;
      uniform vec4 uPass[6]; uniform vec3 uPassCor[6];
      varying vec2 vUv;
      vec3 filme(float x){ return 0.5 + 0.5 * cos(6.2832 * (x + vec3(0.0, 0.33, 0.67))); }
      void main(){
        vec2 p = vec2(vUv.x, vUv.y * 1.7778);
        vec2 c = vec2(0.5, 0.8889);
        float r = length(p - c);
        vec3 acc = vec3(0.0); float aa = 0.0;
        // bolha cobrindo a lente: o filme fecha das bordas para o centro (uCobre) e abre do centro (uAbre)
        if (uCobre > 0.001) {
          float n = texture2D(uFbm, p * 0.8 + vec2(uT / 1590.0 * 3.0, 0.0)).r;
          float n2 = texture2D(uFbm, p * 2.1 + vec2(0.0, uT / 1590.0 * 6.0)).g;
          float borda = 1.15 * (1.0 - uCobre);
          float k = smoothstep(borda - 0.18, borda + 0.06, r + (n - 0.5) * 0.25);
          k = max(k, smoothstep(0.82, 1.0, uCobre));
          float ab = smoothstep(uAbre * 1.25 - 0.12, uAbre * 1.25 + 0.1, r + (n2 - 0.5) * 0.2);
          k *= mix(1.0, ab, step(0.0001, uAbre));
          float anel = exp(-pow((r - borda) / 0.07, 2.0)) * (1.0 - step(0.0001, uAbre)) + exp(-pow((r - uAbre * 1.25) / 0.07, 2.0)) * step(0.0001, uAbre);
          vec3 iri = filme(n * 1.6 + r * 1.2 + n2 * 0.5);
          vec3 col = uBase * (0.55 + 0.5 * n) + iri * (0.12 + 0.22 * n2) + iri * anel * 0.45 * uCobre;
          float a = clamp(k * 0.94 + anel * 0.5 * uCobre, 0.0, 1.0);
          acc = col; aa = a;
        }
        // bolhas desfocadas passando na frente da lente (aro claro + miolo translúcido)
        vec3 add = vec3(0.0); float aP = 0.0;
        for (int i = 0; i < 6; i++) {
          vec4 b = uPass[i];
          if (b.w <= 0.0) continue;
          vec2 q = vec2(b.x, b.y * 1.7778);
          float d = length(p - q) / b.z;
          float disco = 1.0 - smoothstep(0.9, 1.0, d);
          float aro = smoothstep(0.72, 0.96, d) * (1.0 - smoothstep(0.96, 1.0, d));
          float brilho = exp(-pow(length(p - q - vec2(-0.35, 0.35) * b.z) / (0.22 * b.z), 2.0));
          vec3 iri = filme(d * 0.9 + float(i) * 0.21);
          // miolo escurece um pouco a cena (lente desfocada); só o aro fino e o reflexo somam luz
          add += (uPassCor[i] * (0.015 * disco + 0.16 * aro) + iri * aro * 0.12 + vec3(1.0) * brilho * 0.1) * b.w;
          aP = max(aP, (0.34 * disco + 0.2 * aro) * b.w);
        }
        vec3 s = paraSRGB(ombro(acc)) * aa + paraSRGB(ombro(add));
        float alpha = clamp(aa + aP * (1.0 - aa), 0.0, 1.0);
        if (alpha <= 0.001 && dot(add, add) < 1e-6) discard;
        gl_FragColor = vec4(s, alpha);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    // o alfa do quadro fica intacto (senão o fundo da página vaza pela tela onde a bolha passa)
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 850;
  return { mesh, mat };
};
