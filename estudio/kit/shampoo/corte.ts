// Cenário "corte" do kit "shampoo": couro cabeludo em corte 3D estilizado (vidro rosado fosco em camadas, folículos com
// fio e bulbo, glândulas douradas), o filme contínuo de óleo natural por cima e os pedaços do filme que as moléculas levantam.
import * as THREE from "three";
import { fbm3, linear, rng } from "../oleo/base";
import { curva, grade, tuboVar } from "../oleo/geo";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { matSolido, matVidro, VERT_PADRAO } from "../oleo/materiais";
import { criaBokeh } from "../oleo/vapor";
import { PREMULT } from "./cabeca";
import { fundoMacro, matFioMacro, RIG_MACRO } from "./fio";
import { criaMoleculas, matBolha } from "./mats";
import { texEspuma } from "./texturas";

export const topo = (x: number, z: number) => 0.22 * fbm3(x * 0.28 + 4, 1.5, z * 0.28, 3) - 0.012 * x * x - 0.01 * z * z;
export const ESP = 0.42;
export const Z1 = 4.2;
export const N_PED = 15;
export const N_MOLC = N_PED * 4;
export const criaCorte = () => {
  const grupo = new THREE.Group();
  const rig = RIG_MACRO();
  grupo.add(fundoMacro().mesh);
  const bokeh = criaBokeh({ n: 36, seed: 19, centro: new THREE.Vector3(0, 6, -34), espalha: new THREE.Vector3(34, 24, 6), cores: ["#6FA8FF", "#9CD3FF", "#8FB4E8"], k: 0.28, tam: [0.6, 2.2] });
  grupo.add(bokeh.mesh);
  const X = 13, Z0 = -14;
  const mPele = matSolido(rig, { alb: "#E8B9A6", gloss: 60, spec: 0.35, clear: 0.55, sss: "#FF9A80", sssK: 0.2, rimK: 0.5, wrap: 0.4 });
  mPele.side = THREE.DoubleSide;
  mPele.defines = { USE_VCOR: "" };
  const topoG = grade(110, 80, (i, j) => {
    const x = -X + (2 * X * i) / 110, z = Z0 + ((Z1 - Z0) * j) / 80;
    const k = 0.95 + 0.14 * fbm3(x * 0.7, 2, z * 0.7, 3);
    return { p: new THREE.Vector3(x, topo(x, z), z), cor: [k, k * 0.98, k * 0.98] };
  }, true);
  grupo.add(new THREE.Mesh(topoG, mPele));
  // face do corte: camadas onduladas de vidro fosco
  const face = grade(170, 150, (i, j) => {
    const x = -X + (2 * X * i) / 170, v = j / 150;
    const y = topo(x, Z1) - Math.pow(v, 1.15) * 10;
    const prof = topo(x, Z1) - y;
    const on = 0.22 * Math.sin(x * 1.1) + 0.14 * Math.sin(x * 2.3 + 1);
    const ms = (a: number[], b: number[], lim: number) => { const t = Math.min(1, Math.max(0, (prof - lim) / 0.3 + 0.5)), k = t * t * (3 - 2 * t); return a.map((q, n) => q + (b[n] - q) * k); };
    const cam = ms(ms(ms([1.04, 0.97, 0.94], [0.99, 0.84, 0.82], 0.45 + on * 0.25), [0.92, 0.72, 0.72], 1.7 + on), [0.98, 0.86, 0.68], 5.4 + on * 1.5);
    const e = 0.06 * fbm3(x * 0.8, y * 0.8, 3, 3);
    return { p: new THREE.Vector3(x, y, Z1 + e), cor: [cam[0], cam[1], cam[2]] as [number, number, number] };
  });
  grupo.add(new THREE.Mesh(face, mPele));
  // folículos em corte: bainha, fio, bulbo e glândula
  const mBainha = matSolido(rig, { alb: "#D98F86", gloss: 50, spec: 0.35, clear: 0.6, sss: "#FF8A7A", sssK: 0.2, rimK: 0.4, wrap: 0.4 });
  const mGland = matSolido(rig, { alb: "#E0A93B", gloss: 80, spec: 0.6, clear: 0.9, sss: "#FFC95A", sssK: 0.22, rimK: 0.5, wrap: 0.4 });
  const mFio = matFioMacro(rig);
  mFio.uniforms.uEsc.value.set(34, 5);
  const fioSaindo = (x: number, z: number, corte: boolean, inc: number, giro: number) => {
    const y0 = topo(x, z);
    const c = curva([[x - inc * 2.2, y0 - 5.6, z], [x - inc * 0.9, y0 - 2.6, z], [x, y0, z], [x + inc * 1.6, y0 + 4, z + giro], [x + inc * 4.5, y0 + 9, z + giro * 3], [x + inc * 9, y0 + 14, z + giro * 5]]);
    const g = tuboVar({ curva: c, nT: 150, nR: 22, raio: (t) => 0.27 - 0.05 * t });
    // uv do material: x = volta, y = comprimento
    const uv = g.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
    const m = new THREE.Mesh(g, mFio);
    grupo.add(m);
    if (!corte) return;
    const cb = curva([[x - inc * 2.35, y0 - 6.0, z - 0.12], [x - inc * 0.9, y0 - 2.6, z - 0.12], [x, y0 - 0.1, z - 0.12]]);
    grupo.add(new THREE.Mesh(tuboVar({ curva: cb, nT: 60, nR: 28, raio: (t) => 0.5 + 0.34 * Math.exp(-Math.pow((t - 0.08) / 0.14, 2)) }), mBainha));
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 24), mFio);
    b.position.set(x - inc * 2.25, y0 - 5.75, z + 0.1);
    b.scale.set(1, 1.35, 0.8);
    grupo.add(b);
    for (const [dx, dy, r] of [[0.85, -2.0, 0.42], [1.2, -2.45, 0.36], [0.75, -2.65, 0.33], [1.3, -1.85, 0.25]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mGland);
      s.position.set(x + dx - inc * 0.7, y0 + dy, z + 0.02);
      grupo.add(s);
    }
  };
  fioSaindo(-3.6, Z1 + 0.12, true, -0.35, 0.3);
  fioSaindo(2.9, Z1 + 0.12, true, 0.3, 0.3);
  for (const [x, z, i] of [[-6.4, -1, -0.5], [-1.6, -3.6, -0.2], [1.4, -7, 0.1], [5.6, -2.4, 0.45], [-4.4, -8, -0.3], [4.2, -9.4, 0.3]]) fioSaindo(x, z, false, i, 0);

  // ---------------------------------------------------------------- pedaços do filme
  const r = rng(909);
  const pedacos = Array.from({ length: N_PED }, (_, i) => {
    const col = i % 5, lin = Math.floor(i / 5);
    const x = (col - 2) * 2.25 + (lin % 2 ? 1.0 : 0) + (r() - 0.5) * 0.5;
    const z = 2.2 - lin * 3.0 + (r() - 0.5) * 0.7;
    return { x, z, r: 1.12 + 0.3 * r(), giro: r() * 6.28, ord: r(), dx: (r() - 0.5) * 2.4, incl: 0.5 + 0.5 * r(), seed: r() };
  });
  const uFuros = { value: pedacos.map((p) => new THREE.Vector4(p.x, p.z, 0, p.seed)) };
  // filme contínuo: vidro dourado com furos de borda grossa e irregular
  const mFilme = new THREE.ShaderMaterial({
    uniforms: { ...rig, uTex: { value: texEspuma() }, uFuros, uCor: { value: linear("#DE9F2C", 0.95) }, uBrilho: { value: 0 }, uVarre: { value: -30 }, uOpac: { value: 1 } },
    vertexShader: VERT_PADRAO,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      uniform sampler2D uTex; uniform vec4 uFuros[${N_PED}]; uniform vec3 uCor; uniform float uBrilho; uniform float uVarre; uniform float uOpac;
      varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
      void main(){
        vec4 t = texture2D(uTex, vO.xz * 0.05); vec2 q = vO.xz + (t.rg - 0.5) * 1.1;
        float d = 9.0; vec2 gd = vec2(0.0);
        for (int i = 0; i < ${N_PED}; i++) { vec4 h = uFuros[i]; if (h.z <= 0.001) continue; vec2 v = q - h.xy; float k = length(v) - h.z; if (k < d) { d = k; gd = v / max(length(v), 1e-3); } }
        float m = smoothstep(0.0, 0.1, d);
        if (m <= 0.003) discard;
        float lab = exp(-d * 5.0);
        vec3 N = normalize(vN - vec3(gd.x, 0.0, gd.y) * lab * 0.9 + vec3(t.r - 0.5, 0.0, t.g - 0.5) * 0.12);
        vec3 V = normalize(cameraPosition - vP); float ndv = clamp(dot(N, V), 0.0, 1.0); float F = pow(1.0 - ndv, 2.2);
        vec3 L = normalize(uKeyDir); vec3 H = normalize(L + V); vec3 R = reflect(-V, N);
        vec3 corpo = uCor * (uAmb * 1.5 + uKeyCol * (0.25 + 0.5 * clamp(dot(N, L), 0.0, 1.0)) + uFillCol * 0.3);
        float faixa = exp(-pow((vO.x + vO.z * 0.4 - uVarre) / 1.5, 2.0));
        vec3 br = caixas(R) * mix(0.05, 0.42, F) + ambiente(R) * F * 0.3 + uKeyCol * pow(max(dot(N, H), 0.0), 120.0) * 0.3 + vec3(1.0, 0.7, 0.26) * (F * 0.1 + lab * 0.1 + uBrilho * 0.04 + faixa * 0.22);
        float a = clamp(mix(0.5, 0.86, F) + lab * 0.2, 0.0, 0.92) * m * uOpac;
        gl_FragColor = vec4(paraSRGB(ombro(corpo)) * a + paraSRGB(ombro(br)) * m * uOpac * 0.72, a);
      }`,
    side: THREE.DoubleSide, ...PREMULT,
  });
  const filme = new THREE.Mesh(grade(120, 90, (i, j) => {
    const x = -X + (2 * X * i) / 120, z = Z0 + ((Z1 + 0.05 - Z0) * j) / 90;
    return { p: new THREE.Vector3(x, topo(x, z) + ESP + 0.05 * Math.sin(x * 1.3 + z), z) };
  }, true), mFilme);
  filme.renderOrder = 30;
  grupo.add(filme);
  const borda = new THREE.Mesh(grade(120, 5, (i, j) => {
    const x = -X + (2 * X * i) / 120, v = j / 5;
    return { p: new THREE.Vector3(x, topo(x, Z1) + (ESP + 0.05 * Math.sin(x * 1.3 + Z1)) * v, Z1 + 0.05 + 0.1 * Math.sin(v * Math.PI)) };
  }), mFilme);
  borda.renderOrder = 31;
  grupo.add(borda);
  // pedaço: lentilha irregular encurvada
  const gP = new THREE.SphereGeometry(1, 48, 24);
  const pp = gP.getAttribute("position");
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i);
    const an = Math.atan2(z, x), rr = 1 + 0.14 * Math.sin(an * 3 + 1) + 0.08 * Math.sin(an * 5 + 2.2);
    const rho = Math.hypot(x, z);
    pp.setXYZ(i, x * rr, y * 0.16 + 0.3 * rho * rho, z * rr);
  }
  gP.computeVertexNormals();
  const mPed = matVidro(rig, { alb: "#E0A93B", aCentro: 0.55, aBorda: 0.92, refl: 0.7, rim: "#FFD07A", rimK: 0.35, frost: 0, fresPow: 1.8, emis: "#F2B33A", emisK: 0.06, luz: 1.2 });
  const ped = new THREE.InstancedMesh(gP, mPed, N_PED);
  ped.frustumCulled = false;
  ped.renderOrder = 40;
  grupo.add(ped);
  const mol = criaMoleculas(rig, N_MOLC);
  grupo.add(mol.cab, mol.cauda);

  // ---------------------------------------------------------------- espuma que a câmera atravessa: bolhas grandes + flocos
  const mBolha = matBolha(rig, 1);
  const rb = rng(1212);
  const nuvem = Array.from({ length: 120 }, (_, i) => {
    const y = 6.5 + rb() * 15, ang = rb() * 6.28, rr = 1.2 + 6.2 * Math.sqrt(rb());
    return { p: new THREE.Vector3(Math.cos(ang) * rr, y, 3 + Math.sin(ang) * rr + (y - 6) * 0.75), r: 0.35 + 1.05 * Math.pow(rb(), 2), f: rb(), floco: i % 5 < 3 };
  });
  const bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 40, 28), mBolha, nuvem.length);
  bolhas.frustumCulled = false;
  bolhas.renderOrder = 44;
  grupo.add(bolhas);
  const mFloco = new THREE.ShaderMaterial({
    uniforms: { ...rig, uTex: { value: texEspuma() } },
    vertexShader: VERT_PADRAO,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      uniform sampler2D uTex; varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
      void main(){
        vec3 N0 = normalize(vN); vec3 w = abs(normalize(vO)); w = pow(w, vec3(4.0)); w /= w.x + w.y + w.z;
        vec4 a = texture2D(uTex, vO.yz * 0.3), b = texture2D(uTex, vO.zx * 0.3 + 0.3), c = texture2D(uTex, vO.xy * 0.3 + 0.6);
        vec3 g = vec3(0.0, a.r - 0.5, a.g - 0.5) * w.x + vec3(b.g - 0.5, 0.0, b.r - 0.5) * w.y + vec3(c.r - 0.5, c.g - 0.5, 0.0) * w.z;
        float hh = a.b * w.x + b.b * w.y + c.b * w.z;
        vec3 N = normalize(N0 + g * 0.5); vec3 V = normalize(cameraPosition - vP); float ndv = clamp(dot(N, V), 0.0, 1.0);
        float dk = clamp((dot(N, normalize(uKeyDir)) + 0.6) / 1.6, 0.0, 1.0);
        float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = vec3(1.0, 0.98, 0.95) * (uAmb * 1.6 + uKeyCol * dk * 0.62 + uFillCol * df * 0.6) * mix(0.85, 1.0, smoothstep(0.05, 0.6, hh));
        col += uRimCol * pow(1.0 - ndv, 3.0) * 0.22;
        gl_FragColor = vec4(saida(col), 1.0);
      }`,
  });
  const flocos = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 36, 26), mFloco, nuvem.length);
  flocos.frustumCulled = false;
  grupo.add(flocos);
  return { grupo, rig, bokeh, mol, pedacos, uFuros, mFilme, ped, bolhas, mBolha, nuvem, flocos };
};
