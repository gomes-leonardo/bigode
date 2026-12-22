// Bolha iridescente (filme fino), jato do chuveiro e moléculas de shampoo do kit "shampoo" (períodos dividem 1560).
import * as THREE from "three";
import { linear } from "../oleo/base";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { matSolido, type Rig, texFbm, VERT_PADRAO } from "../oleo/materiais";
import { GLSL_RUIDO, VERT_CAUDA } from "../sabonete/mats";
import { PREMULT } from "./cabeca";

export const matBolha = (rig: Rig, k = 1, tint = "#DDEBFF") =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uT: { value: 0 }, uK: { value: k }, uTint: { value: linear(tint) } },
    vertexShader: VERT_PADRAO,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      ${GLSL_RUIDO}
      uniform float uT; uniform float uK; uniform vec3 uTint;
      varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
      vec3 filme(float x){ return 0.5 + 0.5 * cos(6.2832 * (x + vec3(0.0, 0.33, 0.67))); }
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vP);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        vec3 R = reflect(-V, N);
        float F = 0.05 + 0.95 * pow(1.0 - ndv, 3.2);
        // a espessura do filme escorre devagar (período 520 quadros)
        float w = uT / 520.0 * 6.2832;
        float esp = vn3(vO * 2.0 + vec3(cos(w), sin(w), 0.0) * 0.35) * 0.8 + (1.0 - ndv) * 0.9;
        vec3 iri = filme(esp * 1.25);
        // reflexo da frente + reflexo invertido da parede de trás (dá volume de bolha)
        vec3 refl = (caixas(R) * 1.3 + ambiente(R) * 0.5) * F + caixas(reflect(-V, -N * vec3(1.0, 1.0, 0.6))) * 0.1;
        vec3 col = refl * mix(vec3(1.0), iri * 1.4, 0.6) + iri * uTint * F * 0.42;
        vec3 H = normalize(normalize(uKeyDir) + V);
        col += uKeyCol * pow(max(dot(N, H), 0.0), 240.0) * 1.8;
        vec3 s = paraSRGB(ombro(col * uExpo)) * uK;
        gl_FragColor = vec4(s, clamp(F * 0.5 + 0.02, 0.0, 1.0) * uK);
      }`,
    ...PREMULT,
  });

/** jato fino do chuveiro: cilindro instanciado com estrias que correm; uFim = até onde a água já caiu (0..1.1) */
export const matJato = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uFbm: { value: texFbm() }, uT: { value: 0 }, uCor: { value: linear("#9AD6F7") }, uOpac: { value: 1 }, uFim: { value: 0 }, uIni: { value: -0.2 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vP; varying vec2 vUv; varying float vS; uniform float uT;
      void main(){
        float s = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9, 78.2))) * 437.5);
        vec3 p = position; float q = 1.0 - uv.y;
        p.xz *= 0.8 + 0.28 * sin(q * 26.0 - uT * 0.75 + s * 6.0) * smoothstep(0.1, 0.6, q);
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vP = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vUv = vec2(uv.x, q); vS = s;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      uniform sampler2D uFbm; uniform float uT; uniform vec3 uCor; uniform float uOpac; uniform float uFim; uniform float uIni;
      varying vec3 vN; varying vec3 vP; varying vec2 vUv; varying float vS;
      void main(){
        float v = vUv.y + 0.12 * (vS - 0.5);
        float vis = (1.0 - smoothstep(uFim - 0.05, uFim, v)) * smoothstep(uIni, uIni + 0.08, v);
        if (vis <= 0.003) discard;
        vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vP);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float st = texture2D(uFbm, vec2(vUv.x * 1.0 + vS, vUv.y * 1.6 - uT / 60.0 * 2.0)).r - 0.5;
        vec3 R = reflect(-V, N); float F = 0.05 + 0.95 * pow(1.0 - ndv, 3.0);
        vec3 corpo = uCor * (uAmb * 1.5 + uKeyCol * 0.45);
        vec3 br = (caixas(R) * (0.5 + st) + ambiente(R) * 0.35) * mix(0.25, 0.9, F) + uCor * F * 0.16;
        float a = clamp(0.2 + 0.4 * F + st * 0.4, 0.0, 0.9) * vis * uOpac;
        gl_FragColor = vec4(paraSRGB(ombro(corpo)) * a + paraSRGB(ombro(br)) * vis * uOpac * 0.8, a);
      }`,
    ...PREMULT,
  });

export const R_CAB = 0.5;
export const L_CAUDA = 2.4;
/** moléculas de shampoo: cabeça redonda azul-céu + cauda ondulada amarelo-manteiga (a cauda nasce na cabeça) */
export const criaMoleculas = (rig: Rig, n: number) => {
  const mCab = matSolido(rig, { alb: "#4FB3E8", gloss: 110, spec: 0.8, clear: 1.0, sss: "#8AD6FF", sssK: 0.22, rimK: 0.6, wrap: 0.3 });
  const cab = new THREE.InstancedMesh(new THREE.SphereGeometry(R_CAB, 40, 28), mCab, n);
  const geo = new THREE.CylinderGeometry(0.05, 0.12, L_CAUDA, 16, 44, false);
  geo.rotateZ(-Math.PI / 2);
  geo.translate(L_CAUDA / 2 + 0.36, 0, 0);
  const base = matSolido(rig, { alb: "#FFD45C", gloss: 70, spec: 0.5, clear: 0.6, sss: "#FFE08A", sssK: 0.2, rimK: 0.4, wrap: 0.35 });
  const mCauda = new THREE.ShaderMaterial({ uniforms: { ...base.uniforms, uT: { value: 0 }, uAmp: { value: 0.2 }, uComp: { value: L_CAUDA + 0.36 } }, vertexShader: VERT_CAUDA, fragmentShader: base.fragmentShader });
  const cauda = new THREE.InstancedMesh(geo, mCauda, n);
  cab.frustumCulled = cauda.frustumCulled = false;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  /** p = centro da cabeça, dir = para onde a cauda aponta, s = escala */
  const poe = (i: number, p: THREE.Vector3, dir: THREE.Vector3, s: number) => {
    Q.setFromUnitVectors(X, dir);
    S.setScalar(s > 1e-3 ? s : 0);
    M.compose(p, Q, S);
    cab.setMatrixAt(i, M);
    cauda.setMatrixAt(i, M);
  };
  const fecha = () => {
    cab.instanceMatrix.needsUpdate = true;
    cauda.instanceMatrix.needsUpdate = true;
  };
  return { cab, cauda, mCauda, poe, fecha, n };
};
