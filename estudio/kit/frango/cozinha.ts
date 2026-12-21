// Kit "frango": a cozinha inteira num só mundo 3D (para as transições de câmera serem contínuas).
// Pia de aço escovado com torneira cromada (x 0), bancada clara fosca com esponja amarela e tigela de vidro com
// salada (à direita, x +4 a +9), cooktop com panela no fogo, tampa e vapor (à esquerda, x -8) e a bandeja da
// embalagem com filme (x -13). Fundo grafite azulado / azul-noite trocável e luzinhas frias desfocadas.
// 1 unidade = 10 cm. A geometria é fixa; o que muda por quadro é aplicado na cena a partir do quadro.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { linear, rng } from "../oleo/base";
import { GLSL_RIG, GLSL_SAIDA } from "../oleo/glsl";
import { grade } from "../oleo/geo";
import { type Rig, VERT_PADRAO, criaFundo, criaParticulas, criaRig, matLinha, matSolido, texFbm, vidroDuplo, matVidro } from "../oleo/materiais";
import { matMetal } from "../oleo/mats";
import { criaBokeh, criaVapor } from "../oleo/vapor";
import { criaFrango } from "./frango";
import { criaBacterias, criaGotas, criaJato, criaLamina } from "./agua";

// ------------------------------------------------------------------ medidas do mundo
export const PIA = { a: 2.6, b: 2.1, rc: 0.55, fundo: -1.2 };
export const RALO = new THREE.Vector3(1.6, PIA.fundo, 1.15);
export const FRANGO_PIA = { pos: new THREE.Vector3(-0.3, PIA.fundo + 0.48, -0.45), rotY: -Math.PI / 2 + 0.62 };
export const BICA = new THREE.Vector3(-0.3, 3.0, -0.65);
export const ESPONJA = new THREE.Vector3(5.0, 0, 0.85);
export const TIGELA = new THREE.Vector3(8.3, 0, 0.25);
export const PANELA = new THREE.Vector3(-8.2, 0.32, 0.0);
export const BANDEJA = new THREE.Vector3(-12.3, 0, 0.45);
export const ESC_PANELA = 0.6;

export const RIG_FRANGO = () =>
  criaRig({
    key: [-0.55, 0.78, 0.3], keyCor: "#DCE7FF", keyK: 1.45,
    fill: [0.75, 0.2, 0.65], fillCor: "#9FB2D8", fillK: 0.32,
    rim: [0.35, 0.45, -0.85], rimCor: "#FFB46E", rimK: 1.25,
    amb: "#26314A", ambK: 0.36,
    chao: "#10151E", chaoK: 0.35, ceu: "#55627E", ceuK: 0.5,
    caixas: [
      { dir: [-0.35, 0.88, 0.3], tan: [1, 0, 0], w: 1.4, h: 0.13, suave: 0.08, cor: "#F2F6FF", k: 3.0 },
      { dir: [0.78, 0.35, 0.5], tan: [0, 1, 0], w: 0.11, h: 1.2, suave: 0.08, cor: "#DDE8FF", k: 2.3 },
      { dir: [0.3, 0.4, -0.85], tan: [0, 1, 0], w: 0.09, h: 1.0, suave: 0.06, cor: "#FFC58A", k: 2.4 },
      { dir: [-0.85, 0.3, 0.4], tan: [0, 1, 0], w: 0.07, h: 0.9, suave: 0.05, cor: "#FFFFFF", k: 1.6 },
    ],
  });

// ------------------------------------------------------------------ sólido com textura (poros da esponja, pintinhas da bancada, isopor)
const FRAG_POROSO = /* glsl */ `
${GLSL_SAIDA}
${GLSL_RIG}
float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn3(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
uniform sampler2D uFbm; uniform vec3 uAlb; uniform vec3 uAlb2; uniform float uEscala; uniform float uLimiar; uniform float uGloss;
uniform float uSpec; uniform float uClear; uniform float uOpac; uniform vec3 uSSS; uniform vec4 uPoca; uniform float uPocaMin;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
void main(){
  vec3 N = normalize(vN);
  vec3 p = vO * uEscala;
  // ruído de valor 3D de alta frequência: pintinhas (bancada, isopor) ou poros (esponja)
  float t = vn3(p) * 0.65 + vn3(p * 2.7 + 5.1) * 0.35;
  float poro = smoothstep(uLimiar, uLimiar + 0.06, t);
  vec3 alb = mix(uAlb, uAlb2, poro);
  vec3 V = normalize(cameraPosition - vP);
  vec3 L = normalize(uKeyDir);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float dk = clamp((dot(N, L) + 0.3) / 1.3, 0.0, 1.0);
  float df = clamp(dot(N, normalize(uFillDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = alb * (uAmb + uKeyCol * dk + uFillCol * df * df) * vAO * (1.0 - 0.25 * poro);
  col += uSSS * (1.0 - ndv) * 0.5;
  vec3 R = reflect(-V, N);
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  col += (caixas(R) + ambiente(R)) * uClear * mix(0.1, 1.0, F) * (1.0 - poro * 0.8);
  col += uKeyCol * pow(max(dot(N, normalize(L + V)), 0.0), uGloss) * uSpec * (1.0 - poro);
  col += uRimCol * pow(1.0 - ndv, 3.0) * 0.4;
  // poça de luz: fora do círculo a luz cai (cena dramática nos planos da pia)
  vec3 dp = vP - uPoca.xyz;
  col *= mix(uPocaMin, 1.0, exp(-dot(dp.xz, dp.xz) / (uPoca.w * uPoca.w)));
  gl_FragColor = vec4(saida(col * uExpo), uOpac);
}
`;
export const matPoroso = (rig: Rig, o: { alb: string; alb2: string; escala: number; limiar: number; gloss?: number; spec?: number; clear?: number; sss?: string; sssK?: number }) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...rig,
      uFbm: { value: texFbm() },
      uAlb: { value: linear(o.alb) },
      uAlb2: { value: linear(o.alb2) },
      uEscala: { value: o.escala },
      uLimiar: { value: o.limiar },
      uGloss: { value: o.gloss ?? 30 },
      uSpec: { value: o.spec ?? 0.15 },
      uClear: { value: o.clear ?? 0.15 },
      uOpac: { value: 1 },
      uSSS: { value: linear(o.sss ?? "#000000", o.sssK ?? 0) },
      uPoca: { value: new THREE.Vector4(0, 0, 0, 1000) },
      uPocaMin: { value: 1 },
    },
    vertexShader: VERT_PADRAO,
    fragmentShader: FRAG_POROSO,
  });

/** retângulo arredondado (contorno) com meia-largura a, meia-profundidade b e raio r; u em 0..1 */
const retArred = (a: number, b: number, r: number, u: number): [number, number] => {
  const la = 2 * (a - r);
  const lb = 2 * (b - r);
  const arco = (Math.PI / 2) * r;
  const per = 2 * la + 2 * lb + 4 * arco;
  let s = (((u % 1) + 1) % 1) * per;
  const seg: [number, (t: number) => [number, number]][] = [
    [la, (t) => [-(a - r) + t, b]],
    [arco, (t) => { const q = t / r; return [a - r + Math.sin(q) * r, b - r + Math.cos(q) * r]; }],
    [lb, (t) => [a, b - r - t]],
    [arco, (t) => { const q = t / r; return [a - r + Math.cos(q) * r, -(b - r) - Math.sin(q) * r]; }],
    [la, (t) => [a - r - t, -b]],
    [arco, (t) => { const q = t / r; return [-(a - r) - Math.sin(q) * r, -(b - r) - Math.cos(q) * r]; }],
    [lb, (t) => [-a, -(b - r) + t]],
    [arco, (t) => { const q = t / r; return [-(a - r) - Math.cos(q) * r, b - r + Math.sin(q) * r]; }],
  ];
  for (const [l, fn] of seg) {
    if (s <= l) return fn(s);
    s -= l;
  }
  return [-(a - r), b];
};

const formaRet = (a: number, b: number, r: number, cx = 0, cz = 0, n = 96) => {
  const sh = new THREE.Shape();
  for (let i = 0; i <= n; i++) {
    const [x, z] = retArred(a, b, r, i / n);
    if (i === 0) sh.moveTo(cx + x, -(cz + z));
    else sh.lineTo(cx + x, -(cz + z));
  }
  return sh;
};

const lathe = (pts: [number, number][], seg = 72) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// ------------------------------------------------------------------ folha de alface
const folha = (seed: number) => {
  const r = rng(seed);
  const fase = r() * 6.28;
  const comp = 1.05 + 0.3 * r();
  return grade(44, 26, (i, j) => {
    const u = i / 44;
    const v = j / 26 * 2 - 1;
    const larg = Math.sin(Math.PI * Math.pow(u, 0.75)) * 0.5 * comp;
    const x = u * comp;
    const z = v * larg;
    const babado = 0.06 * Math.sin(u * 26 + fase + v * 2) * Math.abs(v) ** 2.2 + 0.025 * Math.sin(v * 7 + u * 5);
    const y = 0.42 * v * v * larg + 0.25 * u * u + babado;
    const borda = Math.abs(v);
    const nerv = Math.exp(-(v * v) / 0.004);
    const c: [number, number, number] = [
      0.42 + 0.35 * (1 - borda) * (1 - u) + 0.2 * nerv,
      0.78 + 0.15 * (1 - borda) + 0.1 * nerv,
      0.25 + 0.3 * (1 - borda) * (1 - u) + 0.2 * nerv,
    ];
    return { p: new THREE.Vector3(x, y, z), cor: c, ao: 0.75 + 0.25 * borda };
  });
};

export const criaCozinha = () => {
  const rig = RIG_FRANGO();
  const grupo = new THREE.Group();

  // ---- fundo (grafite azulado <-> azul-noite) e luzinhas frias desfocadas
  const fundo = criaFundo({ base: "#101418", baseK: 1, halo: "#3E5F9E", haloK: 0.16, haloDir: [0.05, 0.25, -1], haloLarg: 0.5, topo: "#0B0F14", topoK: 1 });
  grupo.add(fundo.mesh);
  const bokeh = criaBokeh({ n: 26, seed: 21, centro: new THREE.Vector3(0, 4, -24), espalha: new THREE.Vector3(20, 7, 2), cores: ["#8FB8FF", "#B9D3FF", "#6E8CE0"], k: 0.2, tam: [0.7, 1.8] });
  grupo.add(bokeh.mesh);

  // ---- parede do fundo (azulejo escuro) e bancada clara fosca com o buraco da pia
  const mParede = new THREE.ShaderMaterial({
    uniforms: { ...rig, uBase: { value: linear("#1A2129") }, uFbm: { value: texFbm() } },
    vertexShader: VERT_PADRAO,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      uniform vec3 uBase; uniform sampler2D uFbm;
      varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
      void main(){
        vec2 t = vP.xy / vec2(1.5, 1.5);
        vec2 f = abs(fract(t) - 0.5);
        float rejunte = smoothstep(0.47, 0.49, max(f.x, f.y));
        float var = texture2D(uFbm, floor(t) * 0.137).r;
        vec3 c = uBase * (0.85 + 0.3 * var) * (1.0 - 0.45 * rejunte);
        vec3 V = normalize(cameraPosition - vP);
        vec3 R = reflect(-V, vec3(0.0, 0.0, 1.0));
        c += caixas(R) * 0.05 * (1.0 - rejunte);
        float h = smoothstep(-0.5, 6.0, vP.y);
        c *= mix(1.0, 0.55, h);
        gl_FragColor = vec4(saida(c * uExpo), 1.0);
      }
    `,
  });
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), mParede);
  parede.position.set(-2, 6.5, -3.45);
  grupo.add(parede);

  const shB = new THREE.Shape();
  shB.moveTo(-17, 3.2);
  shB.lineTo(15, 3.2);
  shB.lineTo(15, -3.4);
  shB.lineTo(-17, -3.4);
  shB.closePath();
  shB.holes.push(formaRet(PIA.a + 0.12, PIA.b + 0.12, PIA.rc + 0.1) as unknown as THREE.Path);
  const gBanc = new THREE.ExtrudeGeometry(shB, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 });
  gBanc.rotateX(-Math.PI / 2);
  gBanc.translate(0, -0.6, 0);
  const mBanc = matPoroso(rig, { alb: "#A49E96", alb2: "#8F8982", escala: 34, limiar: 0.72, gloss: 40, spec: 0.12, clear: 0.2 });
  const bancada = new THREE.Mesh(gBanc, mBanc);
  grupo.add(bancada);

  // ---- cuba de aço escovado
  const mInox = matMetal(rig, { tint: "#E1E6EC", escova: 0.75, escala: [30, 0.6], base: 0.26, ao: true });
  mInox.side = THREE.DoubleSide;
  const prof: [number, number][] = [];
  prof.push([-0.12, 0.0], [0.0, 0.0], [0.02, -0.3], [0.03, PIA.fundo + 0.35]);
  for (let k = 1; k <= 8; k++) {
    const q = (k / 8) * (Math.PI / 2);
    prof.push([0.03 + 0.35 * (1 - Math.cos(q)), PIA.fundo + 0.35 - 0.35 * Math.sin(q)]);
  }
  const nU = 160;
  const parede1 = grade(nU, prof.length - 1, (i, j) => {
    const [d, y] = prof[j];
    const [x, z] = retArred(PIA.a - d, PIA.b - d, Math.max(0.05, PIA.rc - d), i / nU);
    return { p: new THREE.Vector3(x, y, z), ao: j >= prof.length - 4 ? 0.7 + 0.3 * ((prof.length - 1 - j) / 3) : 1 };
  });
  const cuba = new THREE.Mesh(parede1, mInox);
  grupo.add(cuba);
  // fundo da cuba com o furo do ralo
  const shF = formaRet(PIA.a - 0.38, PIA.b - 0.38, PIA.rc - 0.33);
  const furo = new THREE.Path();
  furo.absarc(RALO.x, -RALO.z, 0.36, 0, Math.PI * 2, true);
  shF.holes.push(furo);
  const gF = new THREE.ShapeGeometry(shF, 48);
  gF.rotateX(-Math.PI / 2);
  gF.translate(0, PIA.fundo, 0);
  const mInoxF = matMetal(rig, { tint: "#D9DEE5", escova: 0.8, escala: [26, 0.5], base: 0.24 });
  grupo.add(new THREE.Mesh(gF, mInoxF));
  // aba de inox em volta da cuba (sobre a bancada)
  const aba = grade(nU, 3, (i, j) => {
    const d = [-0.32, -0.3, -0.12, 0.0][j];
    const y = [0.0, 0.025, 0.035, 0.0][j];
    const [x, z] = retArred(PIA.a - d, PIA.b - d, PIA.rc - d, i / nU);
    return { p: new THREE.Vector3(x, y + 0.003, z) };
  });
  grupo.add(new THREE.Mesh(aba, mInox));

  // ---- ralo: aro, fundo escuro com furinhos (shader) e cruzeta
  const ralo = new THREE.Group();
  ralo.position.copy(RALO);
  const aroR = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 12, 48), mInox);
  aroR.rotation.x = -Math.PI / 2;
  aroR.position.y = 0.0;
  ralo.add(aroR);
  const mFuro = new THREE.ShaderMaterial({
    uniforms: { ...rig },
    vertexShader: VERT_PADRAO,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      ${GLSL_RIG}
      varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec2 vUv; varying float vAO;
      void main(){
        vec2 q = vO.xy;
        float r = length(q);
        float ang = atan(q.y, q.x);
        float an = floor(r / 0.075);
        float k = fract(ang / 6.2832 * (6.0 + an * 6.0));
        float fr = fract(r / 0.075);
        float furo = step(0.3, fr) * step(fr, 0.7) * step(0.3, k) * step(k, 0.7) * step(0.06, r);
        vec3 V = normalize(cameraPosition - vP);
        vec3 R = reflect(-V, vec3(0.0, 1.0, 0.0));
        vec3 metal = vec3(0.32, 0.35, 0.4) + caixas(R) * 0.5 + ambiente(R) * 0.6;
        vec3 c = mix(metal, vec3(0.008, 0.009, 0.012), furo);
        gl_FragColor = vec4(saida(c * uExpo), 1.0);
      }
    `,
  });
  const discoR = new THREE.Mesh(new THREE.CircleGeometry(0.36, 48), mFuro);
  discoR.rotation.x = -Math.PI / 2;
  discoR.position.y = -0.03;
  ralo.add(discoR);
  const tampaR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mInox);
  tampaR.position.y = -0.03;
  ralo.add(tampaR);
  grupo.add(ralo);

  // ---- torneira cromada (pescoço de ganso) com alavanca
  const mCromo = matMetal(rig, { tint: "#F2F5F9", escova: 0.08, escala: [4, 4], base: 0.12 });
  const cTor = new THREE.CatmullRomCurve3([
    new THREE.Vector3(BICA.x, 0.25, -2.8),
    new THREE.Vector3(BICA.x, 2.6, -2.8),
    new THREE.Vector3(BICA.x, 3.95, -2.55),
    new THREE.Vector3(BICA.x, 4.35, -1.75),
    new THREE.Vector3(BICA.x, 3.95, -0.95),
    new THREE.Vector3(BICA.x, 3.35, BICA.z - 0.02),
    new THREE.Vector3(BICA.x, BICA.y + 0.05, BICA.z),
  ]);
  const torneira = new THREE.Group();
  torneira.add(new THREE.Mesh(new THREE.TubeGeometry(cTor, 140, 0.13, 24, false), mCromo));
  const base = new THREE.Mesh(lathe([[0.0, 0.0], [0.34, 0.0], [0.36, 0.05], [0.28, 0.14], [0.2, 0.3], [0.0, 0.3]], 48), mCromo);
  base.position.set(BICA.x, 0.0, -2.8);
  torneira.add(base);
  const bico = new THREE.Mesh(lathe([[0.0, 0.0], [0.115, 0.0], [0.16, 0.06], [0.15, 0.22], [0.0, 0.22]], 32), mCromo);
  bico.position.set(BICA.x, BICA.y - 0.02, BICA.z);
  torneira.add(bico);
  const alav = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.9, 6, 16), mCromo);
  alav.rotation.z = Math.PI / 2 - 0.35;
  alav.position.set(BICA.x + 0.55, 1.45, -2.8);
  torneira.add(alav);
  grupo.add(torneira);

  // ---- água: jato, lâmina no fundo e gotículas
  const jato = criaJato(rig);
  grupo.add(jato.mesh);
  const lamina = criaLamina(rig, 2 * PIA.a - 0.5, 2 * PIA.b - 0.5);
  lamina.mesh.position.set(0, PIA.fundo + 0.012, 0);
  lamina.mat.uniforms.uRalo.value.set(RALO.x, RALO.z);
  grupo.add(lamina.mesh);
  const gotas = criaGotas(rig, 240);
  grupo.add(gotas.mesh);
  const bact = criaBacterias(rig, 300);
  grupo.add(bact);

  // ---- frangos: o da pia, o da panela e o da bandeja (mesma geometria)
  const fPia = criaFrango(rig, true);
  fPia.grupo.position.copy(FRANGO_PIA.pos);
  fPia.grupo.rotation.y = FRANGO_PIA.rotY;
  grupo.add(fPia.grupo);
  const fPan = criaFrango(rig, false);
  grupo.add(fPan.grupo);

  // ---- esponja amarela com a camada verde de cima
  const esponja = new THREE.Group();
  esponja.position.copy(ESPONJA);
  esponja.rotation.y = 0.35;
  const mEsp = matPoroso(rig, { alb: "#F7C640", alb2: "#D9A12A", escala: 48, limiar: 0.66, gloss: 12, spec: 0.05, clear: 0.05, sss: "#FFB020", sssK: 0.25 });
  const corpoE = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.46, 0.82, 4, 0.1), mEsp);
  corpoE.position.y = 0.23;
  const mVerde = matPoroso(rig, { alb: "#2F8A3E", alb2: "#1D5A28", escala: 40, limiar: 0.55, gloss: 10, spec: 0.05, clear: 0.05 });
  const topoE = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.13, 0.82, 3, 0.05), mVerde);
  topoE.position.y = 0.52;
  esponja.add(corpoE, topoE);
  grupo.add(esponja);

  // ---- tigela de vidro com salada
  const tigela = new THREE.Group();
  tigela.position.copy(TIGELA);
  const perfilT: [number, number][] = [[0.0, 0.02], [0.75, 0.02], [0.85, 0.06], [1.25, 0.3], [1.6, 0.7], [1.72, 0.98], [1.76, 1.0]];
  const vT = vidroDuplo(rig, { alb: "#DDF1F5", aCentro: 0.05, aBorda: 0.32, fresPow: 3.0, refl: 0.55, rim: "#E8FBFF", rimK: 0.25, frost: 0.04 });
  const gT = lathe(perfilT, 72);
  const tigCostas = new THREE.Mesh(gT, vT.costas);
  tigCostas.renderOrder = 8;
  const tigFrente = new THREE.Mesh(gT, vT.frente);
  tigFrente.renderOrder = 60;
  tigela.add(tigCostas, tigFrente);
  const mFolha = matSolido(rig, { alb: "#A8E07A", gloss: 50, spec: 0.35, clear: 0.35, wrap: 0.5, sss: "#7BC043", sssK: 0.3, rimK: 0.4, ao: true, duplo: true });
  mFolha.defines = { ...mFolha.defines, USE_VCOR: "" };
  const rr = rng(77);
  for (let k = 0; k < 15; k++) {
    const f = new THREE.Mesh(folha(100 + k), mFolha);
    const ang = (k / 15) * Math.PI * 2 + rr() * 0.3;
    const anel = k < 10 ? 0.35 : 0.0;
    f.position.set(Math.cos(ang) * anel, 0.35 + 0.12 * rr(), Math.sin(ang) * anel);
    f.rotation.set(0, -ang, 0.45 + 0.35 * rr());
    f.scale.setScalar(k < 10 ? 1.2 : 0.95);
    tigela.add(f);
  }
  const mTom = matSolido(rig, { alb: "#D8352A", gloss: 120, spec: 0.7, clear: 0.9, sss: "#FF3A20", sssK: 0.25, rimK: 0.5 });
  for (const [x, z, y] of [[0.45, 0.3, 1.0], [-0.5, 0.2, 1.05], [0.1, -0.55, 0.98], [-0.15, 0.6, 1.05]] as [number, number, number][]) {
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.26, 28, 18), mTom);
    t.position.set(x, y, z);
    tigela.add(t);
  }
  const mPep1 = matSolido(rig, { alb: "#3E7A2E", gloss: 60, spec: 0.4, clear: 0.5 });
  const mPep2 = matSolido(rig, { alb: "#CFE6A8", gloss: 40, spec: 0.2, clear: 0.4, sss: "#B8E07A", sssK: 0.2 });
  for (const [x, z, y, rx] of [[0.0, 0.15, 1.12, 0.3], [0.55, -0.25, 1.05, -0.4], [-0.45, -0.35, 1.08, 0.5]] as [number, number, number, number][]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 28), [mPep1, mPep2, mPep2]);
    c.position.set(x, y, z);
    c.rotation.set(rx, 0, 0.2);
    tigela.add(c);
  }
  grupo.add(tigela);

  // ---- cooktop, queimador com chamas e brilho, panela, tampa e vapor
  const mVidroPreto = matSolido(rig, { alb: "#0C0F14", gloss: 200, spec: 0.8, clear: 1.0, rimK: 0.1 });
  const cook = new THREE.Mesh(new RoundedBoxGeometry(4.5, 0.06, 4.4, 2, 0.03), mVidroPreto);
  cook.position.set(PANELA.x, 0.03, 0);
  grupo.add(cook);
  const mFerro = matMetal(rig, { tint: "#3B3F46", escova: 0.4, escala: [6, 6], base: 0.2 });
  const queim = new THREE.Mesh(lathe([[0.0, 0.0], [0.62, 0.0], [0.66, 0.08], [0.6, 0.16], [0.3, 0.18], [0.0, 0.18]], 48), mFerro);
  queim.position.set(PANELA.x, 0.06, 0);
  grupo.add(queim);
  for (let k = 0; k < 4; k++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.07, 0.09), mFerro);
    b.position.set(PANELA.x, PANELA.y - 0.035, 0);
    b.rotation.y = (k * Math.PI) / 4;
    grupo.add(b);
  }
  // chamas (partículas aditivas em volta do anel; período 15/30 quadros)
  const chamas = criaParticulas({
    n: 90, seed: 31, aditivo: true, ordem: 70,
    uniforms: { uC: { value: new THREE.Vector3(PANELA.x, 0.17, 0) }, uQtd: { value: 1 }, uAzul: { value: linear("#4F8BFF") }, uLar: { value: linear("#FF9A3C") } },
    corpo: /* glsl */ `
      uniform vec3 uC; uniform float uQtd; uniform vec3 uAzul; uniform vec3 uLar;
      void particula(out vec3 centro, out float tam, out vec4 cor, out float giro, out vec2 estica){
        float P = aS2.w < 0.5 ? 15.0 : 30.0;
        float id = fract((uT + aS1.x * P) / P);
        float ang = aS1.y * 6.2832;
        float r = 0.6 + 0.06 * aS1.z;
        centro = uC + vec3(cos(ang) * r * (1.0 + 0.35 * id), id * (0.08 + 0.05 * aS2.x), sin(ang) * r * (1.0 + 0.35 * id));
        tam = (0.07 + 0.05 * aS2.y) * (1.0 - 0.6 * id);
        vec3 c = mix(uAzul, uLar, smoothstep(0.15, 0.7, id));
        cor = vec4(c * 1.4, (1.0 - smoothstep(0.5, 1.0, id)) * smoothstep(0.0, 0.1, id) * uQtd * 0.85);
        giro = 0.0; estica = vec2(0.7, 1.6);
      }
    `,
  });
  grupo.add(chamas.mesh);
  // brilho quente embaixo da panela (disco aditivo de borda macia)
  const mBrilho = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uCor: { value: linear("#FF8A2A") } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `${GLSL_SAIDA} uniform float uK; uniform vec3 uCor; varying vec2 vUv; void main(){ float d = length((vUv - 0.5) * 2.0); float a = exp(-d * d * 3.0) * uK; vec3 c = paraSRGB(ombro(uCor)); gl_FragColor = vec4(c * a, 0.0); }`,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), mBrilho);
  brilho.rotation.x = -Math.PI / 2;
  brilho.position.set(PANELA.x, 0.08, 0);
  brilho.renderOrder = 65;
  grupo.add(brilho);

  const panela = new THREE.Group();
  panela.position.copy(PANELA);
  const mPan = matMetal(rig, { tint: "#59616C", escova: 0.35, escala: [20, 0.6], base: 0.18 });
  mPan.side = THREE.DoubleSide;
  const perfilP: [number, number][] = [[0.0, 0.0], [1.6, 0.0], [1.74, 0.06], [1.8, 0.2], [1.8, 1.3], [1.86, 1.36], [1.9, 1.32], [1.88, 1.25], [1.72, 1.25], [1.72, 0.16], [1.6, 0.09], [0.0, 0.09]];
  panela.add(new THREE.Mesh(lathe(perfilP, 96), mPan));
  for (const s of [1, -1]) {
    const al = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 12, 32, Math.PI), mPan);
    al.position.set(s * 1.95, 1.08, 0);
    al.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    panela.add(al);
  }
  grupo.add(panela);
  const tampa = new THREE.Group();
  const perfilTa: [number, number][] = [[0.0, 0.42], [0.5, 0.39], [1.2, 0.27], [1.7, 0.08], [1.9, 0.0], [1.92, -0.04], [1.86, -0.04], [1.84, 0.0], [0.0, 0.36]];
  tampa.add(new THREE.Mesh(lathe(perfilTa, 96), mPan));
  const puxador = new THREE.Mesh(lathe([[0.0, 0.0], [0.12, 0.0], [0.1, 0.12], [0.22, 0.18], [0.22, 0.24], [0.0, 0.26]], 32), mFerro);
  puxador.position.y = 0.4;
  tampa.add(puxador);
  grupo.add(tampa);
  const vapor = criaVapor({ n: 70, seed: 5, a: new THREE.Vector3(PANELA.x - 0.8, PANELA.y + 1.0, 0), b: new THREE.Vector3(PANELA.x + 0.8, PANELA.y + 1.0, 0), largura: 1.6, altura: 4.5, ordem: 80 });
  vapor.u.uCorJovem.value.copy(linear("#F2F5FA", 0.8));
  vapor.u.uCorMeio.value.copy(linear("#DCE3EC", 0.7));
  vapor.u.uCorVelha.value.copy(linear("#B9C3D2", 0.55));
  vapor.u.uVento.value.set(0.05, 0, 0.02);
  vapor.u.uTam.value = 1.9;
  vapor.u.uQtd.value = 0;
  grupo.add(vapor.mesh);

  // ---- bandeja da embalagem (isopor claro) com filme transparente e o frango cru
  const bandeja = new THREE.Group();
  bandeja.position.copy(BANDEJA);
  const mIso = matPoroso(rig, { alb: "#C9CDD2", alb2: "#B8BDC3", escala: 18, limiar: 0.6, gloss: 20, spec: 0.05, clear: 0.08 });
  const bBase = new THREE.Mesh(new RoundedBoxGeometry(3.3, 0.12, 2.4, 3, 0.05), mIso);
  bBase.position.y = 0.06;
  bandeja.add(bBase);
  for (const [w, d, x, z] of [[3.3, 0.14, 0, 1.13], [3.3, 0.14, 0, -1.13], [0.14, 2.4, 1.58, 0], [0.14, 2.4, -1.58, 0]] as [number, number, number, number][]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, 0.36, d, 2, 0.05), mIso);
    b.position.set(x, 0.18, z);
    bandeja.add(b);
  }
  grupo.add(bandeja);
  const fBan = criaFrango(rig, false);
  grupo.add(fBan.grupo);
  const filmeV = matVidro(rig, { alb: "#F4F8FF", aCentro: 0.04, aBorda: 0.45, fresPow: 2.0, refl: 1.6, rim: "#FFFFFF", rimK: 0.3, frost: 0.3, duplo: true });
  const gFilme = grade(40, 30, (i, j) => {
    const u = i / 40 * 2 - 1;
    const v = j / 30 * 2 - 1;
    const dome = Math.max(0, 1 - u * u * 0.9) * Math.max(0, 1 - v * v * 0.85);
    const ruga = 0.02 * Math.sin(u * 23 + v * 7) * Math.sin(v * 17 - u * 5);
    return { p: new THREE.Vector3(u * 1.62, 0.36 + 0.62 * Math.pow(dome, 0.7) + ruga, v * 1.18) };
  });
  const filmeB = new THREE.Mesh(gFilme, filmeV);
  filmeB.renderOrder = 55;
  grupo.add(filmeB);

  // ---- seta curva menta (bandeja -> panela)
  const cSeta = new THREE.CatmullRomCurve3([
    new THREE.Vector3(BANDEJA.x + 0.2, 1.35, BANDEJA.z + 0.3),
    new THREE.Vector3(BANDEJA.x + 1.5, 2.45, 0.6),
    new THREE.Vector3(PANELA.x - 1.5, 2.7, 0.45),
    new THREE.Vector3(PANELA.x - 0.35, 2.15, 0.3),
  ]);
  const mSeta = matLinha({ cor: "#7FE7C4", corK: 1.0, base: 1.0, larg: 0.05 });
  const seta = new THREE.Mesh(new THREE.TubeGeometry(cSeta, 120, 0.085, 14, false), mSeta);
  seta.renderOrder = 75;
  grupo.add(seta);
  const mPonta = matSolido(rig, { alb: "#7FE7C4", emis: "#7FE7C4", emisK: 0.45, gloss: 40, spec: 0.3, clear: 0.3 });
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 24), mPonta);
  grupo.add(ponta);

  const vinheta = { forca: 0.5 };
  return {
    rig, grupo, fundo, bokeh, mParede, bancada, mBanc, cuba, ralo, torneira, jato, lamina, gotas, bact, fPia, fPan, fBan,
    esponja, tigela, cook, chamas, brilho, mBrilho, panela, tampa, vapor, bandeja, filmeB, filmeV, seta, mSeta, ponta, cSeta, vinheta, mInox,
  };
};
export type Cozinha = ReturnType<typeof criaCozinha>;
