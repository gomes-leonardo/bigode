// Cenário "banheiro" do kit "sabonete" (unidades: cm). Bancada escura com parede de azulejo azul-petróleo, saboneteira
// de cerâmica branca fosca com poça rasa, barra de sabonete usada (creme-rosado, manchas acinzentadas suaves, molhada),
// gotas que escorrem, espuma cremosa e bolhas iridescentes, cuba de apoio branca com ralo de metal fosco, torneira,
// jato de água e duas mãos estilizadas de vidro azul-claro. A geometria é fixa; o que muda por quadro vem da cena.
import * as THREE from "three";
import { linear, rng } from "../oleo/base";
import { criaFundo, criaRig, matSolido, matVidro, vidroDuplo } from "../oleo/materiais";
import { matAgua, matMetal } from "../oleo/mats";
import { criaBokeh } from "../oleo/vapor";
import { criaGeoMao, criaGeoSabao, naSuperficieSabao, SAB, topoSabao } from "./sdf";
import { matAzulejo, matBolha, matCeramica, matEspuma, matJato, matRedemoinho, matSabao } from "./mats";

export const RIG_BANHO = () =>
  criaRig({
    key: [-0.55, 0.8, 0.35], keyCor: "#D6E6FF", keyK: 1.35,
    fill: [0.75, 0.2, 0.6], fillCor: "#8FA7C4", fillK: 0.3,
    rim: [0.35, 0.45, -0.85], rimCor: "#FFB070", rimK: 1.15,
    amb: "#1B3038", ambK: 0.36,
    chao: "#0B1A1F", chaoK: 0.4, ceu: "#40606E", ceuK: 0.5,
    caixas: [
      { dir: [-0.35, 0.88, 0.3], tan: [1, 0, 0.2], w: 1.25, h: 0.1, suave: 0.06, cor: "#EAF3FF", k: 3.0 },
      { dir: [0.7, 0.35, 0.62], tan: [0, 1, 0], w: 0.1, h: 1.0, suave: 0.07, cor: "#CFE2FF", k: 2.2 },
      { dir: [0.3, 0.4, -0.86], tan: [0, 1, 0], w: 0.18, h: 0.9, suave: 0.12, cor: "#FFC08A", k: 1.6 },
      { dir: [-0.85, 0.3, 0.42], tan: [0, 1, 0], w: 0.06, h: 0.8, suave: 0.04, cor: "#FFFFFF", k: 1.8 },
    ],
  });

// posições fixas do cenário
export const SABONETEIRA = new THREE.Vector3(0, 0, 0);
export const Y_FUNDO_SAB = 0.95; // fundo interno da saboneteira (onde o sabonete encosta)
export const CENTRO_SABAO = new THREE.Vector3(0, Y_FUNDO_SAB + SAB.hy - 0.08, 0);
export const ROT_SABAO = 0.1; // giro do sabonete em torno de y (rad)
export const CUBA = new THREE.Vector3(-36, 0, 1);
export const R_CUBA = 15.5;
export const Y_FUNDO_CUBA = 2.0;
export const RALO = new THREE.Vector3(CUBA.x, Y_FUNDO_CUBA + 0.12, CUBA.z);
export const BICO = new THREE.Vector3(CUBA.x, 30.5, -3.0); // saída da torneira
export const MAOS = new THREE.Vector3(CUBA.x, 17.5, -1.2); // centro entre as duas mãos

const esfera = (r = 1, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b);

export const criaBanheiro = () => {
  const grupo = new THREE.Group();
  const rig = RIG_BANHO();
  const fundo = criaFundo({ base: "#0B1A1F", baseK: 0.85, halo: "#2E6A86", haloK: 0.55, haloDir: [0.15, 0.25, -1], haloLarg: 0.55, topo: "#0E2430", topoK: 0.9 });
  grupo.add(fundo.mesh);
  const bokeh = criaBokeh({ n: 26, seed: 31, centro: new THREE.Vector3(-10, 22, -60), espalha: new THREE.Vector3(55, 22, 6), cores: ["#6FB7E0", "#A9D8F0", "#FFC08A"], k: 0.22, tam: [1.6, 4.2] });
  grupo.add(bokeh.mesh);

  // bancada (pedra escura levemente polida) e parede de azulejos
  const bancada = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), matAzulejo(rig, { alb: "#152A31", rejunte: "#0C171B", tam: [12, 6], refl: 0.5, nevoa: 150 }));
  bancada.rotation.x = -Math.PI / 2;
  bancada.position.set(-20, 0, 10);
  grupo.add(bancada);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), matAzulejo(rig, { alb: "#12313A", rejunte: "#081216", tam: [24, 12], refl: 0.35, nevoa: 110 }));
  parede.position.set(-20, 60, -26);
  grupo.add(parede);

  // ---------------------------------------------------------------- saboneteira (oval, cerâmica branca fosca)
  const perfilFora: [number, number][] = [[0, 0.0], [4.6, 0.0], [5.4, 0.25], [5.95, 0.9], [6.25, 1.75], [6.35, 2.2], [6.1, 2.35]];
  const perfilDentro: [number, number][] = [[6.1, 2.35], [5.75, 2.15], [5.35, 1.55], [4.75, 1.08], [3.6, Y_FUNDO_SAB], [0, Y_FUNDO_SAB]];
  const pts = [...perfilFora, ...perfilDentro].map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y));
  const geoSab = new THREE.LatheGeometry(pts, 96);
  geoSab.scale(0.78, 1, 1.12); // oval: comprida em z, como o sabonete
  geoSab.computeVertexNormals();
  const saboneteira = new THREE.Mesh(geoSab, matCeramica(rig, { alb: "#E9E7E2", molha: 0.35, duplo: true }));
  saboneteira.position.copy(SABONETEIRA);
  grupo.add(saboneteira);
  // poça rasa no fundo da saboneteira
  const mPoca = matAgua(rig, { cor: "#9CCBE6", alfa: 0.3, onda: 0.45 });
  const poca = new THREE.Mesh(new THREE.CircleGeometry(4.95, 64), mPoca);
  poca.rotation.x = -Math.PI / 2;
  poca.scale.set(0.78, 1.12, 1);
  poca.position.set(0, Y_FUNDO_SAB + 0.2, 0);
  poca.renderOrder = 4;
  grupo.add(poca);

  // ---------------------------------------------------------------- sabonete
  const mSabao = matSabao(rig);
  mSabao.side = THREE.FrontSide;
  const sabao = new THREE.Mesh(criaGeoSabao(), mSabao);
  sabao.position.copy(CENTRO_SABAO);
  sabao.rotation.y = ROT_SABAO;
  sabao.renderOrder = 2;
  grupo.add(sabao);

  // gotas sobre o sabonete (escorrem pelas laterais)
  const mGota = matVidro(rig, { alb: "#CFE8F7", aCentro: 0.06, aBorda: 0.85, refl: 1.6, rimK: 0.6, frost: 0.0, fresPow: 2.0 });
  const gotas = new THREE.InstancedMesh(esfera(1, 20, 14), mGota, 40);
  gotas.renderOrder = 30;
  gotas.frustumCulled = false;
  grupo.add(gotas);

  // ---------------------------------------------------------------- espuma em volta do sabonete
  const r = rng(77);
  type Bola = { p: THREE.Vector3; r: number; grupo: number; t: number };
  const bolas: Bola[] = [];
  const cS = Math.cos(ROT_SABAO), sS = Math.sin(ROT_SABAO);
  const aMundo = (x: number, y: number, z: number) => new THREE.Vector3(x * cS + z * sS, y, -x * sS + z * cS).add(CENTRO_SABAO);
  // anel de espuma na base (dentro da saboneteira), mais denso na frente e à direita
  const anel = Array.from({ length: 64 }, (_, k) => naSuperficieSabao((k / 64) * Math.PI * 2, -0.35));
  for (let i = 0; i < 2600; i++) {
    const ang = r() * Math.PI * 2;
    const frente = 0.5 + 0.5 * Math.cos(ang - 0.5);
    if (r() > 0.45 + 0.55 * frente) continue;
    const s = anel[Math.floor((ang / (Math.PI * 2)) * 64) % 64];
    const out = Math.pow(r(), 1.3) * 1.9;
    const alto = Math.max(0, 1.25 - out * 0.55) * (0.55 + 0.45 * Math.sin(ang * 3 + 1.3) ** 2);
    const p = s.P.clone().add(new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(out - 0.1));
    // só dentro da saboneteira (elipse interna) e sem passar da borda
    const wm = aMundo(p.x, 0, p.z);
    if ((wm.x / 4.25) ** 2 + (wm.z / 6.3) ** 2 > 1) continue;
    p.y = -SAB.hy - 0.05 + r() * alto;
    bolas.push({ p: aMundo(p.x, p.y, p.z), r: 0.06 + 0.16 * Math.pow(r(), 2.2), grupo: 0, t: r() });
  }
  // tufo de espuma no topo, na ponta de trás do sabonete
  for (let i = 0; i < 700; i++) {
    const x = (r() - 0.5) * 3.6;
    const z = -1.2 - r() * 2.6;
    const dx = x / 1.8, dz = (z + 2.5) / 1.4;
    if (dx * dx + dz * dz > 1) continue;
    const y = topoSabao(x, z) + 0.04 + r() * 0.6 * (1 - dx * dx - dz * dz);
    bolas.push({ p: aMundo(x, y, z), r: 0.06 + 0.15 * Math.pow(r(), 2.0), grupo: 1, t: r() });
  }
  // espuma nova (S09): cobre o topo do sabonete
  for (let i = 0; i < 1100; i++) {
    const x = (r() - 0.5) * 5.0;
    const z = (r() - 0.5) * 8.0;
    const dx = x / 2.6, dz = z / 4.1;
    if (dx * dx + dz * dz > 1) continue;
    const y = topoSabao(x, z) + 0.02 + r() * 0.45 * (1 - 0.6 * (dx * dx + dz * dz));
    bolas.push({ p: aMundo(x, y, z), r: 0.07 + 0.16 * Math.pow(r(), 2.0), grupo: 2, t: r() });
  }
  const mEspuma = matEspuma(rig);
  const espuma = new THREE.InstancedMesh(esfera(1, 10, 8), mEspuma, bolas.length);
  espuma.frustumCulled = false;
  grupo.add(espuma);

  // bolhas iridescentes sobre a espuma (a 0 é a bolha grande do mergulho do S01)
  type Bolha = { p: THREE.Vector3; r: number; t: number };
  const bolhas: Bolha[] = [{ p: aMundo(2.2, -SAB.hy + 1.45, 3.9), r: 1.25, t: 0 }];
  for (let i = 0; i < 44; i++) {
    const b = bolas[Math.floor(r() * bolas.length)];
    if (b.grupo === 2) continue;
    const rr = 0.18 + 0.55 * Math.pow(r(), 2.2);
    bolhas.push({ p: b.p.clone().add(new THREE.Vector3(0, b.r * 0.6 + rr * 0.5, 0)), r: rr, t: r() });
  }
  const mBolha = matBolha(rig, 1);
  const bolhasM = new THREE.InstancedMesh(esfera(1, 40, 28), mBolha, bolhas.length);
  bolhasM.frustumCulled = false;
  bolhasM.renderOrder = 40;
  grupo.add(bolhasM);

  // pingos que caem da borda da saboneteira (S02)
  const pingos = new THREE.InstancedMesh(esfera(1, 16, 12), mGota, 10);
  pingos.frustumCulled = false;
  pingos.renderOrder = 31;
  grupo.add(pingos);

  // partículas translúcidas que se soltam da superfície (S02, ponte para as moléculas)
  const mPart = matSolido(rig, { alb: "#F6E3D6", gloss: 80, spec: 0.6, clear: 0.6, sss: "#FFD0B8", sssK: 0.25, transparente: true });
  const particulas = new THREE.InstancedMesh(esfera(1, 12, 8), mPart, 80);
  particulas.frustumCulled = false;
  grupo.add(particulas);

  // ---------------------------------------------------------------- cuba de apoio, ralo, torneira e jato
  const pCuba: [number, number][] = [
    [0, -0.01], [9.0, 0.0], [12.5, 1.0], [14.8, 4.5], [R_CUBA, 9.0], [R_CUBA + 0.05, 11.6], [R_CUBA - 0.55, 12.0],
    [R_CUBA - 1.0, 11.4], [R_CUBA - 1.05, 9.0], [13.4, 5.0], [11.0, 2.6], [6.0, Y_FUNDO_CUBA + 0.05], [2.2, Y_FUNDO_CUBA], [0, Y_FUNDO_CUBA],
  ];
  const cuba = new THREE.Mesh(new THREE.LatheGeometry(pCuba.map(([a, b]) => new THREE.Vector2(Math.max(a, 0.0001), b)), 128), matCeramica(rig, { alb: "#AEB8BF", molha: 0.5, duplo: true }));
  cuba.position.copy(CUBA);
  grupo.add(cuba);
  const mMetal = matMetal(rig, { tint: "#C9CED6", escova: 0.5, escala: [30, 1], base: 0.3 });
  const anelRalo = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.28, 16, 64), mMetal);
  anelRalo.rotation.x = -Math.PI / 2;
  anelRalo.position.copy(RALO);
  grupo.add(anelRalo);
  const fundoRalo = new THREE.Mesh(new THREE.CircleGeometry(1.95, 48), matSolido(rig, { alb: "#05090B", gloss: 30, spec: 0.1, clear: 0.2 }));
  fundoRalo.rotation.x = -Math.PI / 2;
  fundoRalo.position.copy(RALO).add(new THREE.Vector3(0, -0.05, 0));
  grupo.add(fundoRalo);
  // grade do ralo (furinhos em anel)
  const grade = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.45 + 0.5 * k, 0.11, 10, 48), mMetal);
    anel.rotation.x = -Math.PI / 2;
    grade.add(anel);
  }
  for (let k = 0; k < 6; k++) {
    const raio = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.12, 0.18), mMetal);
    raio.rotation.y = (k / 6) * Math.PI;
    grade.add(raio);
  }
  grade.position.copy(RALO).add(new THREE.Vector3(0, 0.02, 0));
  grupo.add(grade);
  const mRede = matRedemoinho(rig);
  const redemoinho = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), mRede);
  redemoinho.rotation.x = -Math.PI / 2;
  redemoinho.position.copy(RALO).add(new THREE.Vector3(0, 0.22, 0));
  redemoinho.renderOrder = 20;
  grupo.add(redemoinho);
  // película de água no fundo da cuba
  const mAguaCuba = matAgua(rig, { cor: "#A9D5F0", alfa: 0.22, onda: 0.6 });
  const aguaCuba = new THREE.Mesh(new THREE.CircleGeometry(8.5, 64), mAguaCuba);
  aguaCuba.rotation.x = -Math.PI / 2;
  aguaCuba.position.copy(CUBA).add(new THREE.Vector3(0, Y_FUNDO_CUBA + 0.15, 0));
  aguaCuba.renderOrder = 19;
  grupo.add(aguaCuba);

  // torneira: coluna, bico curvo e alavanca (metal fosco)
  const torneira = new THREE.Group();
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 24, 40), mMetal);
  coluna.position.set(CUBA.x, 12, -19.5);
  const curvaBico = new THREE.CatmullRomCurve3([
    new THREE.Vector3(CUBA.x, 23.5, -19.5), new THREE.Vector3(CUBA.x, 31.5, -18.5), new THREE.Vector3(CUBA.x, 34.0, -12.0),
    new THREE.Vector3(CUBA.x, 33.0, -5.5), new THREE.Vector3(CUBA.x, BICO.y + 0.6, BICO.z),
  ]);
  const bico = new THREE.Mesh(new THREE.TubeGeometry(curvaBico, 80, 1.1, 32, false), mMetal);
  const ponta = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.9, 32), mMetal);
  ponta.position.copy(BICO).add(new THREE.Vector3(0, 0.3, 0));
  const alavanca = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 6.5, 8, 16), mMetal);
  alavanca.position.set(CUBA.x, 24.5, -16.5);
  torneira.add(coluna, bico, ponta, alavanca);
  grupo.add(torneira);
  const mJato = matJato(rig);
  const altJato = BICO.y - (Y_FUNDO_CUBA + 0.1);
  const geoJato = new THREE.CylinderGeometry(0.62, 0.78, altJato, 32, 24, true);
  geoJato.translate(0, -altJato / 2, 0);
  const jato = new THREE.Mesh(geoJato, mJato);
  jato.position.copy(BICO);
  jato.renderOrder = 35;
  grupo.add(jato);

  // ---------------------------------------------------------------- mãos de vidro (direita e esquerda espelhada)
  const geoMao = criaGeoMao();
  const vMao = vidroDuplo(rig, { alb: "#9FC3E0", aCentro: 0.12, aBorda: 0.75, refl: 0.9, rim: "#DDF0FF", rimK: 0.5, frost: 0.2, fresPow: 2.4, luz: 0.85 }, 0.5);
  const criaMao = (lado: number) => {
    const g = new THREE.Group();
    // só a face da frente: as costas do vidro somavam brilho e deixavam a mão branca
    const frente = new THREE.Mesh(geoMao, vMao.frente);
    frente.renderOrder = 26;
    g.add(frente);
    g.scale.set(lado, 1, 1);
    const pivo = new THREE.Group();
    pivo.add(g);
    return pivo;
  };
  const maoD = criaMao(1);
  const maoE = criaMao(-1);
  grupo.add(maoD, maoE);
  // espuma nas mãos (bolinhas foscas) e bolhas com sujeira e micróbios presos (S06, S08)
  const espumaMao = new THREE.InstancedMesh(esfera(1, 12, 8), mEspuma, 220);
  espumaMao.frustumCulled = false;
  grupo.add(espumaMao);
  const mBolhaMao = matBolha(rig, 1.1, "#9FD0F2");
  const bolhasMao = new THREE.InstancedMesh(esfera(1, 32, 22), mBolhaMao, 28);
  bolhasMao.frustumCulled = false;
  bolhasMao.renderOrder = 42;
  grupo.add(bolhasMao);
  const mMic = matSolido(rig, { alb: "#A8D84A", gloss: 50, spec: 0.5, clear: 0.5, sss: "#C8F070", sssK: 0.35, rimK: 0.5 });
  const microbinhos = new THREE.InstancedMesh(esfera(1, 16, 12), mMic, 28);
  microbinhos.frustumCulled = false;
  grupo.add(microbinhos);
  // cabecinhas azuis das micelas nas mãos (pontos na casca das bolhas)
  const mCab = matSolido(rig, { alb: "#4FB3E8", gloss: 90, spec: 0.8, clear: 0.9, sss: "#7FD0FF", sssK: 0.3, rimK: 0.6 });
  const cabecinhas = new THREE.InstancedMesh(esfera(1, 10, 8), mCab, 28 * 18);
  cabecinhas.frustumCulled = false;
  grupo.add(cabecinhas);
  // manchas acinzentadas que vieram do sabonete (flocos) e gotinhas/respingos de água
  const mFloco = matSolido(rig, { alb: "#9A958F", gloss: 30, spec: 0.2, clear: 0.3, transparente: true });
  const flocos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mFloco, 26);
  flocos.frustumCulled = false;
  grupo.add(flocos);
  const respingos = new THREE.InstancedMesh(esfera(1, 14, 10), mGota, 90);
  respingos.frustumCulled = false;
  respingos.renderOrder = 33;
  grupo.add(respingos);

  // amostras fixas da superfície da mão (para gotinhas e espuma presas a ela)
  const pm = geoMao.getAttribute("position");
  const nm = geoMao.getAttribute("normal");
  const rr = rng(5);
  const amostrasMao: { p: THREE.Vector3; n: THREE.Vector3 }[] = [];
  while (amostrasMao.length < 160) {
    const k = Math.floor(rr() * pm.count);
    const p = new THREE.Vector3(pm.getX(k), pm.getY(k), pm.getZ(k));
    if (p.y < -6 || p.y > 11) continue;
    amostrasMao.push({ p, n: new THREE.Vector3(nm.getX(k), nm.getY(k), nm.getZ(k)) });
  }

  return {
    grupo, rig, fundo, bokeh, bancada, parede, saboneteira, poca, mPoca, sabao, mSabao, gotas, mGota, espuma, bolas, bolhas, bolhasM, mBolha,
    pingos, particulas, mPart, cuba, redemoinho, mRede, aguaCuba, mAguaCuba, torneira, jato, mJato, maoD, maoE, vMao, espumaMao,
    bolhasMao, mBolhaMao, microbinhos, cabecinhas, flocos, mFloco, respingos, amostrasMao, aMundo,
  };
};
export type Banheiro = ReturnType<typeof criaBanheiro>;

void linear;
