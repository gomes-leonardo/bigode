// Cenário "fio" do kit "shampoo": macro de um único fio de cabelo com película de óleo dourado, moléculas de shampoo
// que grudam as caudas no óleo e, em cima, a superfície da água onde nasce uma bolha pequena e fraca.
import * as THREE from "three";
import { fbm3, linear, rng } from "../oleo/base";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { criaFundo, criaRig, matVidro, type Rig, texFbm, VERT_PADRAO } from "../oleo/materiais";
import { criaBokeh } from "../oleo/vapor";
import { PREMULT } from "./cabeca";
import { criaMoleculas, matBolha } from "./mats";

export const RIG_MACRO = () =>
  criaRig({
    key: [-0.5, 0.75, 0.45], keyCor: "#E2ECFF", keyK: 1.3,
    fill: [0.8, 0.1, 0.55], fillCor: "#7F95C8", fillK: 0.35,
    rim: [0.3, 0.4, -0.85], rimCor: "#FFC48C", rimK: 1.1,
    amb: "#22305A", ambK: 0.4,
    chao: "#0E1630", chaoK: 0.4, ceu: "#4B5E92", ceuK: 0.55,
    caixas: [
      { dir: [-0.35, 0.85, 0.4], tan: [1, 0, 0], w: 1.1, h: 0.12, suave: 0.07, cor: "#F0F6FF", k: 2.6 },
      { dir: [0.75, 0.3, 0.6], tan: [0, 1, 0], w: 0.12, h: 1.0, suave: 0.08, cor: "#CFE2FF", k: 2.0 },
      { dir: [0.25, 0.35, -0.9], tan: [0, 1, 0], w: 0.2, h: 0.8, suave: 0.1, cor: "#FFD0A0", k: 1.2 },
      { dir: [-0.8, 0.2, 0.55], tan: [0, 1, 0], w: 0.07, h: 0.8, suave: 0.05, cor: "#FFFFFF", k: 1.6 },
    ],
  });
export const fundoMacro = () => criaFundo({ base: "#0E1630", baseK: 0.8, halo: "#2C4E9A", haloK: 0.3, haloDir: [0.1, 0.15, -1], haloLarg: 0.6, topo: "#121D40", topoK: 0.9 });

/** fio grosso com escamas da cutícula (degraus suaves) e clearcoat */
export const matFioMacro = (rig: Rig) =>
  new THREE.ShaderMaterial({
    uniforms: { ...rig, uFbm: { value: texFbm() }, uAlb: { value: linear("#4A2C1A", 1.35) }, uEsc: { value: new THREE.Vector2(26, 5) } },
    vertexShader: VERT_PADRAO.replace("void main(){", "varying vec3 vEixo;\nvoid main(){\n  vEixo = modelMatrix[1].xyz;"),
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      uniform sampler2D uFbm; uniform vec3 uAlb; uniform vec2 uEsc;
      varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO; varying vec3 vEixo;
      void main(){
        vec3 V = normalize(cameraPosition - vP); vec3 N0 = normalize(vN);
        // escamas: serra ao longo do fio com borda ondulada
        float n = texture2D(uFbm, vec2(vUv.x * 3.0, vUv.y * 4.0)).r;
        float n2 = texture2D(uFbm, vec2(vUv.x * 9.0 + 0.3, vUv.y * 7.0)).g;
        float s = vUv.y * uEsc.x + (n - 0.5) * 2.6;
        float fr = fract(s); float deg = smoothstep(0.0, 0.3, fr) * (1.0 - 0.35 * smoothstep(0.8, 1.0, fr));
        vec3 eixo = normalize(vEixo);
        vec3 N = normalize(N0 + eixo * ((1.0 - deg) * 0.26 - 0.05));
        float ndv = clamp(dot(N, V), 0.0, 1.0); vec3 L = normalize(uKeyDir);
        float dk = clamp((dot(N, L) + 0.35) / 1.35, 0.0, 1.0);
        float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
        vec3 alb = uAlb * (0.75 + 0.5 * n) * mix(0.7, 1.0, deg);
        vec3 col = alb * (uAmb * 1.4 + uKeyCol * dk * 1.2 + uFillCol * df);
        vec3 R = reflect(-V, N); vec3 H = normalize(L + V); float F = 0.05 + 0.95 * pow(1.0 - ndv, 5.0);
        col += (caixas(R) + ambiente(R) * 0.4) * mix(0.1, 1.0, F);
        col += uKeyCol * pow(max(dot(N, H), 0.0), 50.0) * 0.3;
        col += uRimCol * pow(1.0 - ndv, 3.0) * 0.45;
        gl_FragColor = vec4(saida(col * uExpo), 1.0);
      }`,
  });

export const EIXO = new THREE.Vector3(Math.cos(0.62), Math.sin(0.62), 0); // inclinação do fio na tela
export const R_FIO = 1.45;
export const R_OLEO = 1.95;
export const Y_SUP = 8.4;
export const N_PRESAS = 58;
export const N_LIVRES = 3;
export const criaFio = () => {
  const grupo = new THREE.Group();
  const rig = RIG_MACRO();
  grupo.add(fundoMacro().mesh);
  const bokeh = criaBokeh({ n: 40, seed: 9, centro: new THREE.Vector3(0, 2, -34), espalha: new THREE.Vector3(34, 26, 6), cores: ["#6FA8FF", "#9CD3FF", "#8FB4E8"], k: 0.3, tam: [0.6, 2.2] });
  grupo.add(bokeh.mesh);
  const qE = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), EIXO);
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(R_FIO, R_FIO, 46, 72, 160, true), matFioMacro(rig));
  fio.quaternion.copy(qE);
  grupo.add(fio);
  // película de óleo: superfície lisa com espessura variável
  const gO = new THREE.CylinderGeometry(1, 1, 46, 80, 240, true);
  const p = gO.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = R_OLEO + 0.42 * fbm3(x * 0.9 + 3, y * 0.32, z * 0.9, 3);
    p.setXYZ(i, x * r, y, z * r);
  }
  gO.computeVertexNormals();
  const mOleo = matVidro(rig, { alb: "#EDA62A", aCentro: 0.2, aBorda: 0.78, refl: 0.8, rim: "#FFE0A0", rimK: 0.3, frost: 0, fresPow: 2.0, emis: "#F2B33A", emisK: 0.05, luz: 1.3 });
  const oleo = new THREE.Mesh(gO, mOleo);
  oleo.quaternion.copy(qE);
  oleo.renderOrder = 30;
  grupo.add(oleo);
  const mol = criaMoleculas(rig, N_PRESAS + N_LIVRES);
  grupo.add(mol.cab, mol.cauda);
  // superfície da água (disco grande com ondinhas) + bolha fraca
  const mSup = new THREE.ShaderMaterial({
    uniforms: { ...rig, uFbm: { value: texFbm() }, uT: { value: 0 }, uCor: { value: linear("#4FB3E8") }, uAnel: { value: 0 }, uOpac: { value: 1 } },
    vertexShader: VERT_PADRAO,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      uniform sampler2D uFbm; uniform float uT; uniform vec3 uCor; uniform float uAnel; uniform float uOpac;
      varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
      void main(){
        vec2 q = vO.xz; float r = length(q);
        vec2 g = vec2(texture2D(uFbm, q * 0.035 + uT / 1560.0 * 3.0).r - 0.5, texture2D(uFbm, q * 0.035 + 0.4 - uT / 1560.0 * 2.0).g - 0.5) * 0.7;
        g += normalize(q + 1e-4) * uAnel * 0.35 * sin(r * 5.0 - uT * 0.21) * exp(-r * 0.32);
        vec3 V = normalize(cameraPosition - vP); vec3 N = normalize(vec3(g.x, 1.0, g.y));
        if (V.y < 0.0) N = -N;
        float ndv = clamp(dot(N, V), 0.0, 1.0); float F = 0.04 + 0.96 * pow(1.0 - ndv, 3.0);
        vec3 R = reflect(-V, N);
        float perto = smoothstep(2.0, 11.0, length(cameraPosition - vP)); // some perto da lente: a câmera cruza a superfície sem clarão
        float bd = (1.0 - smoothstep(9.0, 22.0, r)) * perto;
        float a = (0.2 + 0.35 * F) * bd * uOpac;
        vec3 br = caixas(R) * mix(0.1, 0.32, F) * perto + ambiente(R) * F * 0.3 + uCor * 0.05;
        gl_FragColor = vec4(paraSRGB(ombro(uCor * (uAmb * 1.6 + uKeyCol * 0.3))) * a + paraSRGB(ombro(br)) * bd * uOpac * 0.7, a);
      }`,
    side: THREE.DoubleSide, ...PREMULT,
  });
  const gS = new THREE.CircleGeometry(24, 64);
  gS.rotateX(-Math.PI / 2);
  const sup = new THREE.Mesh(gS, mSup);
  sup.position.set(0, Y_SUP, 0);
  sup.renderOrder = 34;
  grupo.add(sup);
  const mBolha = matBolha(rig, 1);
  const bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 48, 32), mBolha, 26);
  bolhas.frustumCulled = false;
  bolhas.renderOrder = 36;
  grupo.add(bolhas);
  // vagas no óleo: posições ao longo do fio (t) e volta (th); mais denso na face da câmera
  const r = rng(515);
  const A = new THREE.Vector3(-EIXO.y, EIXO.x, 0);
  const Z = new THREE.Vector3(0, 0, 1);
  const vagas = Array.from({ length: N_PRESAS }, (_, i) => {
    const t = ((i * 0.6180339) % 1) * 21 - 10.5;
    const th = -0.5 + ((i * 0.7548776) % 1) * (Math.PI + 1.0);
    const n = A.clone().multiplyScalar(Math.cos(th)).add(Z.clone().multiplyScalar(Math.sin(th)));
    const inc = n.clone().add(EIXO.clone().multiplyScalar((r() - 0.5) * 0.7)).normalize();
    const s = 0.72 + 0.2 * r();
    return { base: EIXO.clone().multiplyScalar(t).add(n.clone().multiplyScalar(R_FIO + 0.18)), dir: inc, s, t, seed: r(), longe: inc.clone().multiplyScalar(7 + 5 * r()).add(new THREE.Vector3((r() - 0.5) * 7, (r() - 0.5) * 9, 2 + 3 * r())) };
  });
  return { grupo, rig, bokeh, mol, mSup, sup, bolhas, mBolha, vagas, oleo, mOleo };
};
