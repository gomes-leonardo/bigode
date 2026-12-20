// Materiais novos do kit "oleo" (Short "óleo de fritura na pia"): aço inox escovado, óleo de fritura dourado
// (líquido com fluxo, ficando fosco ao esfriar), gordura endurecida / massa de sabão (granulada), tijolo do esgoto e
// água suja. Shaders próprios no estilo do kit pimenta (luz de estúdio + reflexos de caixas de luz), sem estado:
// todo movimento vem de uniforms calculados a partir do quadro (períodos que dividem 1500 quadros).
import * as THREE from "three";
import { linear } from "./base";
import { GLSL_RIG, GLSL_SAIDA } from "./glsl";
import { type Rig, VERT_PADRAO, texFbm } from "./materiais";

const GLSL_RUIDO = /* glsl */ `
float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn3(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

// ------------------------------------------------------------------ aço inox escovado (pia, ralo, grade, funil)
const FRAG_METAL = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform vec3 uTint; uniform float uEscova; uniform vec2 uEscala; uniform float uBase; uniform float uOpac;
uniform vec3 uMolha; uniform float uMolhaK;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  float e1 = texture2D(uFbm, vUv * uEscala).r;
  float e2 = texture2D(uFbm, vUv * uEscala * vec2(2.7, 1.9) + 0.37).g;
  float esc = (e1 * 0.65 + e2 * 0.35 - 0.5) * uEscova;
  // escovado: borra o reflexo variando a normal só na direção da escovação
  vec3 Rb = normalize(R + vec3(esc * 0.18, esc * 0.05, -esc * 0.12));
  float F = 0.55 + 0.45 * pow(1.0 - ndv, 5.0);
  vec3 refl = (caixas(Rb) * 0.85 + ambiente(Rb)) * F;
  vec3 L = normalize(uKeyDir);
  vec3 H = normalize(L + V);
  float sp = pow(max(dot(N, H), 0.0), 38.0) * (0.75 + esc);
  vec3 col = uTint * (uBase * (uAmb + uKeyCol * clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0) * 0.35) + refl * (0.9 + esc * 0.4) + uKeyCol * sp * 0.5);
  col += uRimCol * pow(1.0 - ndv, 4.0) * 0.35;
  // película molhada (água suja na pia, S06): escurece e deixa o reflexo mais nítido
  col = mix(col, col * 0.6 * uMolha + caixas(R) * 0.45 * F, uMolhaK);
  col *= mix(0.45, 1.0, vAO);
  gl_FragColor = vec4(saida(col * uExpo), uOpac);
}
`;
export const matMetal = (rig: Rig, o: { tint?: string; escova?: number; escala?: [number, number]; base?: number; ao?: boolean; duplo?: boolean }) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uFbm: { value: texFbm() },
      uTint: { value: linear(o.tint ?? "#E4E8EE") },
      uEscova: { value: o.escova ?? 0.6 },
      uEscala: { value: new THREE.Vector2(...(o.escala ?? [40, 0.6])) },
      uBase: { value: o.base ?? 0.35 },
      uOpac: { value: 1 },
      uMolha: { value: linear("#8A96A2") },
      uMolhaK: { value: 0 },
    },
    defines: o.ao ? { USE_AO: "" } : {},
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_METAL,
    side: o.duplo ? THREE.DoubleSide : THREE.FrontSide,
  });

// ------------------------------------------------------------------ óleo de fritura (líquido dourado; fosco quando esfria)
const FRAG_OLEO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform float uT; uniform float uFluxo; uniform vec3 uOuro; uniform vec3 uFosco; uniform float uFrio;
uniform float uIni; uniform float uFim; uniform float uOpac; uniform float uBrilho; uniform float uRepet; uniform float uEspec;
uniform float uFrioU; uniform float uRacha;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  float u = vUv.x;
  float vis = smoothstep(uIni - 0.004, uIni + 0.004, u) * (1.0 - smoothstep(uFim - 0.004, uFim + 0.004, u));
  if (vis <= 0.001) discard;
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  vec3 L = normalize(uKeyDir);
  // listras de fluxo: o desenho escorre ao longo do fio (uFluxo voltas inteiras em 1500 quadros: emenda do loop)
  float s = texture2D(uFbm, vec2(u * uRepet - uT / 1500.0 * uFluxo, vUv.y * 0.5)).r;
  float s2 = texture2D(uFbm, vec2(u * uRepet * 2.3 - uT / 1500.0 * uFluxo * 2.0, vUv.y * 0.9 + 0.31)).g;
  float frio = uFrio * smoothstep(uFrioU, uFrioU + 0.06, u);
  float listra = (s * 0.6 + s2 * 0.4 - 0.5) * (1.0 - frio);
  // corpo: dourado translúcido (mais denso no meio), luz atravessando por trás (key contra)
  float esp = mix(0.55, 1.0, ndv);
  float atras = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 1.5);
  vec3 ouro = uOuro * (0.30 + 0.55 * esp + 0.55 * atras + 0.8 * listra) * uBrilho;
  ouro += uOuro * uOuro * 0.9 * pow(ndv, 3.0) * uBrilho;
  vec3 fosco = uFosco * (uAmb * 1.3 + uKeyCol * clamp(dot(N, L) * 0.6 + 0.4, 0.0, 1.0) * 0.75);
  vec3 corpo = mix(ouro, fosco, frio);
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  vec3 refl = (caixas(R) * (1.0 + listra * 1.5) + ambiente(R) * 0.6) * mix(0.18, 1.0, F) * mix(uEspec, 0.08, frio);
  vec3 H = normalize(L + V);
  refl += uKeyCol * pow(max(dot(N, H), 0.0), mix(160.0, 12.0, frio)) * mix(1.4, 0.1, frio) * uEspec;
  vec3 col = corpo + refl;
  if (uRacha > 0.0) {
    float r1 = texture2D(uFbm, vO.xz * vec2(1.7, 3.1) + vO.y).r;
    float rc = 1.0 - smoothstep(0.0, 0.018, abs(r1 - 0.5));
    col *= 1.0 - 0.32 * rc * uRacha;
  }
  float a = mix(0.78 + 0.2 * (1.0 - ndv), 1.0, frio) * vis * uOpac;
  vec3 c = saida(col * uExpo);
  gl_FragColor = vec4(c * a, a);
}
`;
export const matOleo = (rig: Rig, o: { fluxo?: number; repet?: number; brilho?: number; espec?: number } = {}) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uFbm: { value: texFbm() },
      uT: { value: 0 },
      uFluxo: { value: o.fluxo ?? 60 },
      uRepet: { value: o.repet ?? 1.6 },
      uOuro: { value: linear("#E8A317") },
      uFosco: { value: linear("#EEDF9C") },
      uFrio: { value: 0 },
      uIni: { value: -1 },
      uFim: { value: 2 },
      uOpac: { value: 1 },
      uBrilho: { value: o.brilho ?? 1 },
      uEspec: { value: o.espec ?? 1 },
      uFrioU: { value: -1 },
      uRacha: { value: 0 },
    },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_OLEO,
    transparent: true,
    depthWrite: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });

// ------------------------------------------------------------------ gordura endurecida / massa de sabão (granulada, dura como pedra)
const FRAG_GORDURA = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
${GLSL_RUIDO}
uniform vec3 uCrosta; uniform vec3 uCrosta2; uniform vec3 uPedraCor; uniform vec3 uPedraCor2; uniform float uPedra;
uniform float uGrao; uniform float uOpac; uniform float uLuzDura; uniform float uBrilhoMolhado; uniform vec3 uEmis;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
#ifdef USE_VCOR
varying vec3 vCor;
#endif
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  // granulado: perturba a normal com ruído 3D (mais forte quando vira pedra)
  float fq = mix(14.0, 26.0, uPedra) * uGrao;
  vec3 q = vO * fq;
  float n0 = vn3(q);
  float e = 0.18;
  vec3 g = vec3(vn3(q + vec3(e,0,0)) - n0, vn3(q + vec3(0,e,0)) - n0, vn3(q + vec3(0,0,e)) - n0) / e;
  float bump = mix(0.5, 1.6, uPedra);
  N = normalize(N - g * bump * 0.35);
  float manchas = vn3(vO * 3.1) * 0.6 + vn3(vO * 7.3) * 0.4;
  vec3 alb = mix(uCrosta, uCrosta2, 0.55 * smoothstep(0.35, 0.8, manchas));
  vec3 pedra = mix(uPedraCor, uPedraCor2, smoothstep(0.25, 0.8, manchas));
  float gr = vn3(vO * fq * 2.3);
  float gr2 = vn3(vO * fq * 4.1 + 7.0);
  pedra *= 0.72 + 0.5 * gr;
  pedra = mix(pedra, pedra * 0.55, smoothstep(0.68, 0.78, gr2));
  pedra = mix(pedra, uPedraCor * 1.25, smoothstep(0.74, 0.84, 1.0 - gr2) * 0.6);
  alb = mix(alb, pedra, uPedra);
  #ifdef USE_VCOR
  alb *= vCor;
  #endif
  vec3 L = normalize(uKeyDir);
  float dk = clamp((dot(N, L) + 0.3) / 1.3, 0.0, 1.0);
  float dura = clamp(dot(N, L), 0.0, 1.0);
  dk = mix(dk, dura * dura, uLuzDura * 0.6);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = alb * (uAmb + uKeyCol * dk * (1.0 + uLuzDura * 0.6) + uFillCol * df * df) * vAO;
  vec3 H = normalize(L + V);
  col += uKeyCol * pow(max(dot(N, H), 0.0), mix(22.0, 60.0, uPedra)) * mix(0.12, 0.35, uPedra) * (0.5 + n0);
  vec3 R = reflect(-V, N);
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  col += (caixas(R) * 0.6 + ambiente(R) * 0.4) * F * mix(0.25, 0.08, uPedra) + caixas(R) * uBrilhoMolhado * 0.25;
  col += uRimCol * pow(1.0 - ndv, 3.0) * 0.35;
  col += uEmis;
  gl_FragColor = vec4(saida(col * uExpo), uOpac);
}
`;
export const matGordura = (rig: Rig, o: { grao?: number; ao?: boolean; vcor?: boolean; duplo?: boolean; crosta?: string; crosta2?: string } = {}) => {
  const defines: Record<string, string> = {};
  if (o.ao) defines.USE_AO = "";
  if (o.vcor) defines.USE_VCOR = "";
  return new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uCrosta: { value: linear(o.crosta ?? "#F2E8C9") },
      uCrosta2: { value: linear(o.crosta2 ?? "#E6D486") },
      uPedraCor: { value: linear("#A9A17E") },
      uPedraCor2: { value: linear("#8C876C") },
      uPedra: { value: 0 },
      uGrao: { value: o.grao ?? 1 },
      uOpac: { value: 1 },
      uLuzDura: { value: 0 },
      uBrilhoMolhado: { value: 0 },
      uEmis: { value: new THREE.Vector3(0, 0, 0) },
    },
    defines,
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_GORDURA,
    side: o.duplo ? THREE.DoubleSide : THREE.FrontSide,
  });
};

// ------------------------------------------------------------------ tijolo antigo do esgoto (limpo, estilizado)
const FRAG_TIJOLO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
${GLSL_RUIDO}
uniform vec2 uTam; uniform vec3 uTij; uniform vec3 uTij2; uniform vec3 uRejunte; uniform vec3 uNevoa; uniform float uNevoaD;
uniform vec3 uLampP[4]; uniform vec3 uLampC;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  vec2 b = vUv * uTam;
  float fila = floor(b.y);
  b.x += mod(fila, 2.0) * 0.5;
  vec2 id = vec2(floor(b.x), fila);
  vec2 f = fract(b);
  float jx = min(f.x, 1.0 - f.x) * 2.0;
  float jy = min(f.y, 1.0 - f.y) * 2.0;
  float rej = smoothstep(0.035, 0.09, jx * 0.5) * smoothstep(0.06, 0.16, jy * 0.5);
  float var = h31(vec3(id, 3.0));
  vec3 alb = mix(uTij, uTij2, var) * (0.9 + 0.2 * vn3(vec3(b * 6.0, 1.0)));
  alb = mix(uRejunte, alb, rej);
  // bisel do tijolo
  vec3 L = normalize(uKeyDir);
  float dk = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = alb * (uAmb * 1.3 + uKeyCol * dk * 1.1) * mix(0.55, 1.0, rej);
  for (int i = 0; i < 4; i++) {
    vec3 d = uLampP[i] - vP;
    float q = dot(d, d);
    float lam = clamp(dot(N, normalize(d)), 0.0, 1.0);
    col += alb * uLampC * lam * 5.0 / (1.0 + q * 0.08);
  }
  vec3 R = reflect(-V, N);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  col += caixas(R) * 0.05 * rej * pow(1.0 - ndv, 3.0);
  float dist = length(cameraPosition - vP);
  col = mix(col, uNevoa, 1.0 - exp(-dist / uNevoaD));
  gl_FragColor = vec4(saida(col * uExpo), 1.0);
}
`;
export const matTijolo = (rig: Rig, o: { tam: [number, number]; nevoaD?: number }) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uTam: { value: new THREE.Vector2(...o.tam) },
      uTij: { value: linear("#8A4E3B") },
      uTij2: { value: linear("#6E3F33") },
      uRejunte: { value: linear("#4C4A50") },
      uNevoa: { value: linear("#0E1630", 0.9) },
      uNevoaD: { value: o.nevoaD ?? 22 },
      uLampP: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, -99, 0)) },
      uLampC: { value: linear("#FFD9A8", 0.5) },
    },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_TIJOLO,
    side: THREE.DoubleSide,
  });

// ------------------------------------------------------------------ água (limpa da pia / suja acinzentada)
const FRAG_AGUA = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
uniform sampler2D uFbm; uniform float uT; uniform vec3 uCor; uniform float uAlfa; uniform float uOpac; uniform float uOnda;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  float w1 = texture2D(uFbm, vO.xz * 0.35 + vec2(uT / 1500.0 * 10.0, 0.0)).r - 0.5;
  float w2 = texture2D(uFbm, vO.xy * 0.5 + vec2(0.0, -uT / 1500.0 * 15.0)).g - 0.5;
  N = normalize(N + vec3(w1, 0.0, w2) * uOnda);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  vec3 L = normalize(uKeyDir);
  vec3 corpo = uCor * (uAmb * 1.6 + uKeyCol * 0.45 + uFillCol * 0.3) * (0.85 + 0.3 * (w1 + w2));
  float F = 0.03 + 0.97 * pow(1.0 - ndv, 5.0);
  vec3 refl = (caixas(R) + ambiente(R) * 0.5) * mix(0.12, 1.0, F);
  vec3 H = normalize(L + V);
  refl += uKeyCol * pow(max(dot(N, H), 0.0), 120.0) * 0.9;
  float a = clamp(uAlfa + F * 0.4, 0.0, 1.0) * uOpac;
  vec3 c = saida((corpo * a + refl) * uExpo);
  gl_FragColor = vec4(c, clamp(a + dot(refl, vec3(0.3)) * 0.4, 0.0, 1.0) * uOpac);
}
`;
export const matAgua = (rig: Rig, o: { cor: string; alfa?: number; onda?: number }) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uFbm: { value: texFbm() },
      uT: { value: 0 },
      uCor: { value: linear(o.cor) },
      uAlfa: { value: o.alfa ?? 0.6 },
      uOpac: { value: 1 },
      uOnda: { value: o.onda ?? 0.35 },
    },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_AGUA,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
