// Cenário "cozinha + cano em corte" do kit "oleo": bancada fosca com pia de aço inox escovado (cortada no plano
// z = 0), ralo de inox com grade, cano de PVC cinza em corte (descida, cotovelo, trecho horizontal) com crosta de
// gordura, frigideira escura fosca (só a borda entra no quadro), fio de óleo dourado, gotas, ondas de calor,
// bloquinho de manteiga, restos de comida, bolhas de sabão, água (no cano e na pia), garrafa PET, funil e check.
// A geometria é fixa; o que muda por quadro é recalculado em linha/Cena3D a partir do quadro.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { linear, rng } from "./base";
import { GLSL_SAIDA } from "./glsl";
import { criaFundo, criaParticulas, criaRig, matSolido, matVidro } from "./materiais";
import { matAgua, matGordura, matMetal, matOleo } from "./mats";
import { criaBokeh } from "./vapor";
import { CurvaCano, L_TOTAL, R_COT, R_IN, R_OUT, Y_COT, Y_HORIZ, Y_RALO, criaCasca, faixaCorte, meiaCana, noCano, radial } from "./cano";
import { tuboVar, curva, raioPerfil } from "./geo";

export const RIG_COZINHA = () =>
  criaRig({
    key: [-0.55, 0.7, 0.55], keyCor: "#FFE6C8", keyK: 1.55,
    fill: [0.7, 0.15, 0.7], fillCor: "#BCC9E2", fillK: 0.38,
    rim: [0.45, 0.35, -0.85], rimCor: "#9EC6FF", rimK: 1.2,
    amb: "#2B3450", ambK: 0.32,
    chao: "#141A2E", chaoK: 0.35, ceu: "#5A6688", ceuK: 0.55,
    caixas: [
      { dir: [-0.3, 0.9, 0.35], tan: [1, 0, 0], w: 1.3, h: 0.12, suave: 0.07, cor: "#FFF3E4", k: 3.2 },
      { dir: [0.75, 0.3, 0.6], tan: [0, 1, 0], w: 0.12, h: 1.1, suave: 0.08, cor: "#DCE8FF", k: 2.4 },
      { dir: [-0.8, 0.25, 0.55], tan: [0, 1, 0], w: 0.07, h: 0.9, suave: 0.05, cor: "#FFFFFF", k: 2.2 },
      { dir: [0.0, 0.35, 1.0], tan: [1, 0, 0], w: 0.6, h: 0.3, suave: 0.2, cor: "#FFE7CF", k: 0.6 },
    ],
  });

/** sombra de contato (elipse escura de borda macia) */
export const criaSombra = (larg: number, prof: number, forca = 0.45) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uForca: { value: forca } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `uniform float uForca; varying vec2 vUv; void main(){ float d = length((vUv - 0.5) * 2.0); float a = (1.0 - smoothstep(0.2, 1.0, d)) * uForca; gl_FragColor = vec4(0.0, 0.0, 0.0, a); }`,
    transparent: true,
    depthWrite: false,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, prof), mat);
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 5;
  return { mesh: m, mat };
};

// perfil da cuba (raio, y) da borda ao ralo: superfície de dentro
const PERFIL_CUBA: [number, number][] = [
  [2.6, 0.0], [2.56, -0.08], [2.42, -0.7], [2.2, -1.12], [1.8, -1.36], [1.25, -1.45], [0.76, -1.5],
];
export const raioCubaEm = (y: number) => {
  // raio da superfície interna da cuba na altura y (para a poça)
  for (let i = 0; i < PERFIL_CUBA.length - 1; i++) {
    const [r0, y0] = PERFIL_CUBA[i];
    const [r1, y1] = PERFIL_CUBA[i + 1];
    if (y <= y0 && y >= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return y > 0 ? 2.6 : 0.62;
};

const lathe = (pts: [number, number][], seg = 64, meia = true) =>
  new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, meia ? Math.PI / 2 : 0, meia ? Math.PI : Math.PI * 2);

/** polígono do corte (plano z = 0) entre um perfil interno e um externo, dos dois lados */
const corteDePerfil = (dentro: [number, number][], fora: [number, number][]) => {
  const g: THREE.BufferGeometry[] = [];
  for (const lado of [1, -1]) {
    const sh = new THREE.Shape();
    const pts = [...dentro.map(([r, y]) => [r * lado, y]), ...[...fora].reverse().map(([r, y]) => [r * lado, y])];
    sh.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) sh.lineTo(p[0], p[1]);
    const s = new THREE.ShapeGeometry(sh);
    s.translate(0, 0, 0.001);
    g.push(s);
  }
  return g;
};

export const LABIO = new THREE.Vector3(0.95, -0.98, 0.35); // borda da frigideira de onde o óleo cai (quadro 0)

export const criaCozinha = () => {
  const rig = RIG_COZINHA();
  const grupo = new THREE.Group();

  // fundo azul-noite + luzinhas frias desfocadas
  const fundo = criaFundo({ base: "#0E1630", baseK: 0.85, halo: "#3B55A8", haloK: 0.12, haloDir: [0.1, 0.1, -1], haloLarg: 0.6, topo: "#0B1024", topoK: 0.8 });
  grupo.add(fundo.mesh);
  const bokeh = criaBokeh({ n: 22, seed: 9, centro: new THREE.Vector3(3, -2, -16), espalha: new THREE.Vector3(14, 7, 2), cores: ["#8FB8FF", "#B9D3FF", "#6E8CE0"], k: 0.16, tam: [0.5, 1.4] });
  grupo.add(bokeh.mesh);

  // bancada fosca com o buraco da cuba (metade de trás)
  const sh = new THREE.Shape();
  sh.moveTo(-9, 0);
  sh.lineTo(-2.66, 0);
  sh.absarc(0, 0, 2.66, Math.PI, 0, true);
  sh.lineTo(13, 0);
  sh.lineTo(13, 5);
  sh.lineTo(-9, 5);
  sh.closePath();
  const gBanc = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 48 });
  const matBanc = matSolido(rig, { alb: "#8E8A86", gloss: 30, spec: 0.12, clear: 0.18, wrap: 0.3, rimK: 0.25 });
  const bancada = new THREE.Mesh(gBanc, matBanc);
  bancada.rotation.x = -Math.PI / 2;
  bancada.position.y = -0.45;
  grupo.add(bancada);
  // parede do fundo (azulejo escuro liso) para a cozinha ter um fundo perto
  const matParede = matSolido(rig, { alb: "#2A3354", gloss: 20, spec: 0.08, clear: 0.12, rimK: 0 });
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(26, 6), matParede);
  parede.position.set(2, 3, -5);
  grupo.add(parede);

  // cuba de inox: dentro (escovado), fora, borda e o corte
  const mInox = matMetal(rig, { tint: "#E6EAF0", escova: 0.7, escala: [36, 0.5], base: 0.28 });
  const mInoxCorte = matMetal(rig, { tint: "#F4F6F9", escova: 0.25, escala: [4, 4], base: 0.45 });
  const fora = PERFIL_CUBA.map(([r, y]) => [r + 0.06, y - 0.06] as [number, number]);
  fora[0] = [2.66, 0.0];
  const cubaDentro = new THREE.Mesh(lathe(PERFIL_CUBA), mInox);
  const cubaFora = new THREE.Mesh(lathe(fora), mInox);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(2.63, 0.035, 10, 64, Math.PI), mInox);
  borda.rotation.x = -Math.PI / 2;
  borda.rotation.z = Math.PI; // metade de trás
  borda.position.y = 0.01;
  grupo.add(cubaDentro, cubaFora, borda);
  for (const g of corteDePerfil(PERFIL_CUBA, fora)) grupo.add(new THREE.Mesh(g, mInoxCorte));
  mInox.side = THREE.DoubleSide;

  // ralo: flange e grade (metade de trás), anéis e raios com espessura
  const ralo = new THREE.Group();
  const flange = new THREE.Mesh(lathe([[0.64, -1.49], [0.6, -1.47], [0.52, -1.48], [0.5, -1.53]], 48), mInox);
  ralo.add(flange);
  const anel = (r: number, tubo: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tubo, 8, 40, Math.PI), mInox);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = Math.PI;
    m.position.y = -1.53;
    return m;
  };
  ralo.add(anel(0.49, 0.025), anel(0.3, 0.022), anel(0.11, 0.022));
  const gRaio = new THREE.BoxGeometry(0.38, 0.035, 0.03);
  for (let k = 0; k < 6; k++) {
    const a = Math.PI + (Math.PI * (k + 0.5)) / 6;
    const m = new THREE.Mesh(gRaio, mInox);
    m.position.set(Math.cos(a) * 0.3, -1.53, Math.sin(a) * 0.3);
    m.rotation.y = -a;
    ralo.add(m);
  }
  ralo.scale.set(1.22, 1, 1.22);
  grupo.add(ralo);

  // cano de PVC em corte
  const mPvc = matSolido(rig, { alb: "#8A93A2", gloss: 50, spec: 0.3, clear: 0.4, wrap: 0.25, rimK: 0.5, duplo: true });
  const mPvcDentro = matSolido(rig, { alb: "#59616E", gloss: 30, spec: 0.15, clear: 0.2, wrap: 0.35, rimK: 0.2, duplo: true });
  const mPvcCorte = matSolido(rig, { alb: "#C3CAD4", gloss: 40, spec: 0.2, clear: 0.25, wrap: 0.4, rimK: 0.2, duplo: true });
  const S0 = 0.0;
  const S1 = L_TOTAL;
  const nS = 420;
  grupo.add(new THREE.Mesh(meiaCana(S0, S1, R_OUT, nS, 28), mPvc));
  grupo.add(new THREE.Mesh(meiaCana(S0, S1, R_IN, nS, 28), mPvcDentro));
  grupo.add(new THREE.Mesh(faixaCorte(S0, S1, R_IN, R_OUT, nS, Math.PI), mPvcCorte));
  grupo.add(new THREE.Mesh(faixaCorte(S0, S1, R_IN, R_OUT, nS, 2 * Math.PI), mPvcCorte));
  // tampa do fim do cano (meia-arruela) e anel da conexão sob o ralo
  const conexao = new THREE.Mesh(lathe([[0.72, -1.52], [0.75, -1.6], [0.75, -1.88], [0.68, -1.94]], 40), mPvc);
  grupo.add(conexao);

  // crosta de gordura (sempre presente, espessura por quadro), com as faixas do corte
  const mCrosta = matGordura(rig, { vcor: true, duplo: true });
  const crosta = criaCasca({ s0: 0.06, s1: L_TOTAL - 0.05, nS: 380, nTh: 30, corte: true, vcor: true });
  const crostaMesh = new THREE.Mesh(crosta.geo, mCrosta);
  grupo.add(crostaMesh);

  // massa (sabão + gordura): segunda casca no trecho horizontal, cresce para o centro (S05/S06)
  const mMassa = matGordura(rig, { vcor: true, duplo: true, grao: 1.2 });
  const massa = criaCasca({ s0: 6.6, s1: 11.6, nS: 150, nTh: 30, corte: true, vcor: true, zCorte: 0.006 });
  const massaMesh = new THREE.Mesh(massa.geo, mMassa);
  grupo.add(massaMesh);

  // película de óleo quente escorrendo pela parede (S01/S02) e camada que esfria no fundo (S03)
  const mFilme = matOleo(rig, { fluxo: 50, repet: 5, brilho: 1.05 });
  mFilme.side = THREE.DoubleSide;
  const filme = criaCasca({
    s0: 0.05, s1: 8.5, nS: 260, nTh: 14,
    thA: (s) => (s < 2.1 ? Math.PI * 1.3 : Math.PI * 1.06),
    thB: (s) => (s < 2.1 ? Math.PI * 1.7 : Math.PI * 1.46),
  });
  const filmeMesh = new THREE.Mesh(filme.geo, mFilme);
  filmeMesh.renderOrder = 10;
  grupo.add(filmeMesh);
  const mCamada = matOleo(rig, { fluxo: 30, repet: 3, brilho: 1.0 });
  mCamada.side = THREE.DoubleSide;
  const camada = criaCasca({ s0: 3.3, s1: 7.0, nS: 110, nTh: 18, thA: () => Math.PI * 1.0, thB: () => Math.PI * 1.55 });
  const camadaMesh = new THREE.Mesh(camada.geo, mCamada);
  camadaMesh.renderOrder = 11;
  grupo.add(camadaMesh);

  // água correndo no fundo (S04/S05: leva os restos e as bolhas)
  const mAguaFio = matAgua(rig, { cor: "#9DB4C8", alfa: 0.28, onda: 0.5 });
  const aguaFio = criaCasca({ s0: 3.2, s1: 10.5, nS: 120, nTh: 10, thA: () => Math.PI * 1.02, thB: () => Math.PI * 1.42 });
  const aguaFioMesh = new THREE.Mesh(aguaFio.geo, mAguaFio);
  aguaFioMesh.renderOrder = 12;
  grupo.add(aguaFioMesh);

  // água suja parada (S06): corte (plano z = 0) do volume de água, preso abaixo do nível
  const mAguaSuja = matAgua(rig, { cor: "#66717C", alfa: 0.7, onda: 0.25 });
  const nA = 200;
  const aguaPos = new Float32Array((nA + 1) * 2 * 3);
  const aguaUv = new Float32Array((nA + 1) * 2 * 2);
  const aguaIdx: number[] = [];
  for (let i = 0; i < nA; i++) aguaIdx.push(i, i + nA + 1, i + 1, i + 1, i + nA + 1, i + nA + 2);
  const gAgua = new THREE.BufferGeometry();
  gAgua.setAttribute("position", new THREE.BufferAttribute(aguaPos, 3));
  gAgua.setAttribute("uv", new THREE.BufferAttribute(aguaUv, 2));
  gAgua.setAttribute("normal", new THREE.BufferAttribute(new Float32Array((nA + 1) * 2 * 3).map((_, k) => (k % 3 === 2 ? 1 : 0)), 3));
  gAgua.setIndex(aguaIdx);
  const aguaCorte = new THREE.Mesh(gAgua, mAguaSuja);
  aguaCorte.renderOrder = 14;
  aguaCorte.frustumCulled = false;
  grupo.add(aguaCorte);
  // superfície da água no cano vertical (meio disco) e poça na cuba (meio disco)
  const mAguaTopo = matAgua(rig, { cor: "#56626E", alfa: 0.82, onda: 0.6 });
  const topoAgua = new THREE.Mesh(new THREE.CircleGeometry(1, 40, Math.PI, Math.PI), mAguaTopo);
  topoAgua.rotation.x = Math.PI / 2;
  topoAgua.renderOrder = 15;
  grupo.add(topoAgua);
  const poca = new THREE.Mesh(new THREE.CircleGeometry(1, 64, Math.PI, Math.PI), mAguaTopo);
  poca.rotation.x = Math.PI / 2;
  poca.renderOrder = 15;
  grupo.add(poca);
  /** nível da água (y) e frente da água no trecho horizontal (x até onde já chegou) */
  const poeAgua = (nivel: number, ateS: number, esp: (s: number, th: number) => number, fim: number) => {
    for (let i = 0; i <= nA; i++) {
      const s = 0.02 + ((fim - 0.02) * i) / nA;
      const c = noCano(s);
      for (let lado = 0; lado < 2; lado++) {
        const th = lado ? 2 * Math.PI : Math.PI;
        const p = c.p.clone().add(radial(c.t, th).multiplyScalar(R_IN - esp(s, th) - 0.005));
        const y = Math.min(p.y, nivel);
        const k = lado * (nA + 1) + i;
        const vis = s <= ateS ? 1 : 0;
        aguaPos[k * 3] = p.x;
        aguaPos[k * 3 + 1] = vis ? y : Math.min(p.y, Y_HORIZ - R_IN);
        aguaPos[k * 3 + 2] = -0.004;
        aguaUv[k * 2] = s / L_TOTAL;
        aguaUv[k * 2 + 1] = lado;
      }
    }
    (gAgua.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    gAgua.computeBoundingSphere();
  };

  // frigideira escura fosca (só a borda aparece): bacia + borda arredondada + cabo, inclinada
  const mPanela = matSolido(rig, { alb: "#2A2B2F", gloss: 26, spec: 0.22, clear: 0.28, wrap: 0.3, rimK: 0.7, duplo: true });
  const mPanelaDentro = matSolido(rig, { alb: "#1B1C1F", gloss: 60, spec: 0.35, clear: 0.4, wrap: 0.3, rimK: 0.3, duplo: true });
  const criaPanela = () => {
    const p = new THREE.Group();
    const perfil: [number, number][] = [[0.0, 0.0], [0.95, 0.0], [1.12, 0.05], [1.25, 0.28], [1.3, 0.4]];
    p.add(new THREE.Mesh(lathe(perfil, 72, false), mPanela));
    const dentro = new THREE.Mesh(lathe(perfil.map(([r, y]) => [Math.max(0, r - 0.04), y + 0.04] as [number, number]), 72, false), mPanelaDentro);
    p.add(dentro);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(1.29, 0.035, 10, 96), mPanela);
    aro.rotation.x = Math.PI / 2;
    aro.position.y = 0.41;
    p.add(aro);
    const cabo = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.14, 0.24, 3, 0.06), mPanela);
    cabo.position.set(2.0, 0.42, 0);
    cabo.rotation.z = 0.12;
    p.add(cabo);
    // óleo dentro da frigideira (poça dourada)
    const poçaOleo = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), matOleo(rig, { fluxo: 10, repet: 1 }));
    poçaOleo.rotation.x = -Math.PI / 2;
    poçaOleo.position.y = 0.08;
    p.add(poçaOleo);
    return p;
  };
  const panela = criaPanela();
  panela.rotation.z = 0.62;
  // o ponto mais baixo da borda fica no LABIO
  const borda0 = new THREE.Vector3(-1.3, 0.41, 0).applyEuler(new THREE.Euler(0, 0, 0.62));
  panela.position.copy(LABIO).sub(borda0);
  grupo.add(panela);

  // fio de óleo: do lábio da frigideira ao ralo e descendo pelo cano até o cotovelo
  const mFio = matOleo(rig, { fluxo: 90, repet: 2.2, brilho: 1.1 });
  const caminhoFio = curva([
    [LABIO.x, LABIO.y, LABIO.z], [LABIO.x - 0.14, LABIO.y - 0.08, 0.3], [0.45, -1.2, 0.12], [0.2, -1.5, -0.06], [0.14, -1.8, -0.15], [0.1, -2.6, -0.18], [0.06, -3.5, -0.18], [0.04, -4.45, -0.18],
  ], 0.5);
  const raioFio = raioPerfil([[0, 0.075], [0.12, 0.085], [0.3, 0.07], [0.55, 0.062], [1, 0.055]], 0.02);
  const fio = new THREE.Mesh(tuboVar({ curva: caminhoFio, nT: 160, nR: 18, raio: raioFio }), mFio);
  fio.renderOrder = 9;
  grupo.add(fio);

  // gotas douradas (espirram na parede), instanciadas
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), matOleo(rig, { fluxo: 0, repet: 1 }), 18);
  gotas.frustumCulled = false;
  gotas.renderOrder = 9;
  grupo.add(gotas);

  // ondas de calor (S02): nuvenzinhas quentes, quase transparentes, subindo do óleo
  const calorU = { uA: { value: new THREE.Vector3(0.1, -1.9, -0.25) }, uB: { value: new THREE.Vector3(0.7, -4.1, -0.25) }, uQtd: { value: 0 } };
  const calor = criaParticulas({
    n: 70, seed: 41, textura: true, mix: 0.25, ordem: 30, uniforms: { ...calorU, uCor: { value: linear("#FFC56B") } },
    corpo: /* glsl */ `
      uniform vec3 uA; uniform vec3 uB; uniform float uQtd; uniform vec3 uCor;
      void particula(out vec3 centro, out float tam, out vec4 cor, out float giro, out vec2 estica){
        float P = aS2.w < 0.5 ? 150.0 : 300.0;
        float idade = fract((uT + aS1.x * P) / P);
        vec3 base = mix(uA, uB, aS1.y);
        centro = base + vec3(sin(idade * 6.2832 + aS2.x * 6.2832) * 0.08, idade * 0.55, (aS1.z - 0.5) * 0.25);
        tam = mix(0.09, 0.26, idade) * (0.7 + 0.6 * aS2.y);
        float vida = smoothstep(0.0, 0.2, idade) * (1.0 - smoothstep(0.55, 1.0, idade));
        cor = vec4(uCor, vida * uQtd * 0.11 * (0.6 + 0.8 * aS1.w));
        giro = aS2.x * 6.2832 + idade * 1.5;
        estica = vec2(1.0, 1.8);
      }
    `,
  });
  grupo.add(calor.mesh);

  // bloquinho de manteiga firme num pires (S03)
  const manteiga = new THREE.Group();
  const mManteiga = matSolido(rig, { alb: "#F7E6A2", gloss: 30, spec: 0.18, clear: 0.2, sss: "#FFE08A", sssK: 0.18, wrap: 0.45, rimK: 0.4 });
  const bloco = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.5, 0.6, 4, 0.07), mManteiga);
  bloco.position.y = 0.29;
  const pires = new THREE.Mesh(lathe([[0, 0.0], [0.62, 0.0], [0.8, 0.06], [0.86, 0.08]], 48, false), matSolido(rig, { alb: "#E9ECF2", gloss: 80, spec: 0.5, clear: 0.6, wrap: 0.3, rimK: 0.3, duplo: true }));
  manteiga.add(pires, bloco);
  grupo.add(manteiga);

  // restos de comida estilizados (grão de arroz, migalhas, casquinhas)
  const mArroz = matSolido(rig, { alb: "#F6F1E4", gloss: 40, spec: 0.25, clear: 0.3, sss: "#FFF8E8", sssK: 0.15, wrap: 0.4 });
  const mMigalha = matSolido(rig, { alb: "#C99A52", gloss: 20, spec: 0.12, clear: 0.15, wrap: 0.35 });
  const mCasca = matSolido(rig, { alb: "#B3742F", gloss: 35, spec: 0.25, clear: 0.25, wrap: 0.3 });
  const restos = {
    arroz: new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 10), mArroz, 6),
    migalha: new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.04, 1), mMigalha, 8),
    casca: new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), mCasca, 6),
  };
  for (const m of Object.values(restos)) {
    m.frustumCulled = false;
    grupo.add(m);
  }

  // bolhas de sabão (azul-claro translúcido)
  const mBolha = matVidro(rig, { alb: "#A8DCFF", aCentro: 0.06, aBorda: 0.75, fresPow: 2.2, refl: 1.1, rim: "#D8F2FF", rimK: 0.6, frost: 0.05 });
  const bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), mBolha, 26);
  bolhas.frustumCulled = false;
  bolhas.renderOrder = 20;
  grupo.add(bolhas);

  // garrafa PET, funil, frigideira 2 e check menta (bancada, à direita da pia)
  const BANC_X = 7.2;
  const BANC_Z = -2.3;
  const perfilGarrafa: [number, number][] = [[0.0, 0.02], [0.36, 0.0], [0.44, 0.06], [0.46, 0.2], [0.46, 1.25], [0.42, 1.42], [0.26, 1.72], [0.15, 1.88], [0.14, 2.06], [0.155, 2.08], [0.155, 2.12]];
  const garrafa = new THREE.Group();
  const vidroPet = matVidro(rig, { alb: "#DDEBF5", aCentro: 0.05, aBorda: 0.55, fresPow: 2.4, refl: 1.15, rim: "#FFFFFF", rimK: 0.45, frost: 0.04, duplo: false });
  const vidroPetCostas = matVidro(rig, { alb: "#DDEBF5", aCentro: 0.03, aBorda: 0.3, fresPow: 2.4, refl: 0.4, rim: "#FFFFFF", rimK: 0.2, frost: 0.04, costas: true });
  const corpoG = lathe(perfilGarrafa, 64, false);
  const gCostas = new THREE.Mesh(corpoG, vidroPetCostas);
  const gFrente = new THREE.Mesh(corpoG, vidroPet);
  gCostas.renderOrder = 30;
  gFrente.renderOrder = 33;
  // óleo dentro: cilindro que enche (escala y)
  const mOleoG = matOleo(rig, { fluxo: 0, repet: 1, brilho: 0.9 });
  const oleoG = new THREE.Mesh(lathe([[0, 0], [0.4, 0], [0.43, 0.04], [0.43, 1.0], [0, 1.0]], 48, false), mOleoG);
  oleoG.position.y = 0.04;
  oleoG.renderOrder = 31;
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 32), matSolido(rig, { alb: "#3FBF95", gloss: 60, spec: 0.4, clear: 0.5, wrap: 0.3, rimK: 0.5 }));
  garrafa.add(gCostas, oleoG, gFrente);
  const sombraG = criaSombra(1.5, 1.5, 0.5);
  sombraG.mesh.position.set(BANC_X, 0.005, BANC_Z);
  grupo.add(sombraG.mesh);
  garrafa.position.set(BANC_X, 0, BANC_Z);
  grupo.add(garrafa);
  tampa.position.set(BANC_X, 2.2, BANC_Z);
  grupo.add(tampa);
  const funil = new THREE.Group();
  const mFunil = matVidro(rig, { alb: "#F2F5F8", aCentro: 0.22, aBorda: 0.75, fresPow: 2.0, refl: 0.9, rim: "#FFFFFF", rimK: 0.4, frost: 0.1, duplo: true });
  const gFunil = new THREE.Mesh(lathe([[0.06, -0.35], [0.07, 0.0], [0.5, 0.55], [0.53, 0.6]], 48, false), mFunil);
  gFunil.renderOrder = 34;
  funil.add(gFunil);
  grupo.add(funil);
  const panela2 = criaPanela();
  grupo.add(panela2);
  const fio2 = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 1, true), matOleo(rig, { fluxo: 90, repet: 2, brilho: 1.1 }));
  fio2.renderOrder = 32;
  grupo.add(fio2);
  const mCheck = matSolido(rig, { alb: "#62E3B8", gloss: 70, spec: 0.5, clear: 0.55, wrap: 0.35, rimK: 0.6, emis: "#2FA884", emisK: 0.25 });
  const check = new THREE.Mesh(tuboVar({ curva: curva([[-0.32, 0.02, 0], [-0.1, -0.22, 0], [0.12, 0.05, 0], [0.38, 0.38, 0]], 0.1), nT: 60, nR: 14, raio: raioPerfil([[0, 0.075], [1, 0.075]], 0.06) }), mCheck);
  grupo.add(check);

  return {
    grupo, rig, fundo, bokeh, mInox, crosta, crostaMesh, mCrosta, massa, massaMesh, mMassa, filme, filmeMesh, mFilme, camada, camadaMesh, mCamada,
    aguaFio, aguaFioMesh, mAguaFio, aguaCorte, mAguaSuja, topoAgua, poca, mAguaTopo, poeAgua, panela, fio, mFio, caminhoFio, gotas, calor, calorU,
    manteiga, restos, bolhas, garrafa, oleoG, mOleoG, tampa, funil, panela2, fio2, check, BANC_X, BANC_Z, sombraG,
  };
};
export type Cozinha = ReturnType<typeof criaCozinha>;
void Y_COT; void R_COT; void Y_RALO; void CurvaCano; void GLSL_SAIDA; void rng;
