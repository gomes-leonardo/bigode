// Cena 3D do Short "shampoo duas vezes": três cenários num ThreeCanvas só (H cabeça, F macro do fio, C couro em corte);
// só o do quadro fica visível. Todo estado é recalculado a partir do quadro: nada guarda estado entre quadros.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { linear, rng, tremida } from "../../../kit/oleo/base";
import { criaFundo, criaRig, criaVinheta, matSolido, matVidro } from "../../../kit/oleo/materiais";
import { criaBokeh } from "../../../kit/oleo/vapor";
import { criaLente } from "../../../kit/sabonete/mats";
import { cab, cima, criaCabelo, criaCouro, criaFios, criaManta, curvaFio, matGomo, N_MANCHA } from "../../../kit/shampoo/cabeca";
import { criaCorte, ESP, topo } from "../../../kit/shampoo/corte";
import { criaFio, EIXO, N_LIVRES, N_PRESAS, Y_SUP } from "../../../kit/shampoo/fio";
import { L_CAUDA, matBolha, matJato } from "../../../kit/shampoo/mats";
import { type Cam, camera, clamp, type Conj, conjEm, EASE_CAM, EASE_OBJ, lerp, mola, OFFSET, PASSANTES, planoDe, smooth, tauDe, THREE } from "./linha";

const M4 = new THREE.Matrix4();
const S = new THREE.Vector3();
const Q0 = new THREE.Quaternion();
const Y = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const poe = (m: THREE.InstancedMesh, i: number, p: THREE.Vector3, s: number | THREE.Vector3, q: THREE.Quaternion = Q0) => {
  if (typeof s === "number") S.setScalar(s > 1e-3 ? s : 0); else S.copy(s);
  M4.compose(p, q, S);
  m.setMatrixAt(i, M4);
};
const some = (m: THREE.InstancedMesh, i: number) => { M4.makeScale(0, 0, 0); m.setMatrixAt(i, M4); };
const pulso = (f: number, f0: number, d: number) => { const t = clamp((f - f0) / d); return Math.sin(Math.PI * t); };
const inst = (g: THREE.BufferGeometry, m: THREE.Material, n: number, ordem = 0) => {
  const x = new THREE.InstancedMesh(g, m, n);
  x.frustumCulled = false;
  x.renderOrder = ordem;
  return x;
};
type Mancha = [number, number, number, number]; // a, b, raio, força

const RIG_CABECA = () =>
  criaRig({
    key: [-0.55, 0.8, 0.3], keyCor: "#D3E4FF", keyK: 1.3,
    fill: [0.75, 0.25, 0.6], fillCor: "#7F9CC0", fillK: 0.34,
    rim: [0.35, 0.4, -0.85], rimCor: "#FFB070", rimK: 1.5,
    amb: "#1D343D", ambK: 0.42,
    chao: "#0B1A1F", chaoK: 0.4, ceu: "#40606E", ceuK: 0.55,
    caixas: [
      { dir: [-0.35, 0.88, 0.25], tan: [1, 0, 0.2], w: 1.2, h: 0.1, suave: 0.07, cor: "#EAF3FF", k: 2.9 },
      { dir: [0.55, 0.62, 0.55], tan: [0, 1, 0], w: 0.12, h: 1.0, suave: 0.08, cor: "#CFE2FF", k: 1.8 },
      { dir: [0.3, 0.45, -0.84], tan: [1, 0, 0], w: 0.9, h: 0.14, suave: 0.12, cor: "#FFB87C", k: 2.6 },
      { dir: [-0.85, 0.3, 0.42], tan: [0, 1, 0], w: 0.08, h: 0.8, suave: 0.05, cor: "#FFFFFF", k: 1.5 },
    ],
  });

// ------------------------------------------------------------------ mundo
const criaCabeca = () => {
  const grupo = new THREE.Group();
  const rig = RIG_CABECA();
  grupo.add(criaFundo({ base: "#0B1A1F", baseK: 0.8, halo: "#2F7492", haloK: 0.62, haloDir: [0.05, -0.32, -1], haloLarg: 0.5, topo: "#0C1E26", topoK: 0.85 }).mesh);
  const bokeh = criaBokeh({ n: 26, seed: 31, centro: v3(0, -8, -50), espalha: v3(46, 40, 6), cores: ["#6FB7E0", "#A9D8F0", "#7FA8C8"], k: 0.2, tam: [1.2, 3.4] });
  grupo.add(bokeh.mesh);
  const fios = criaFios();
  const cabelo = criaCabelo(rig, fios);
  const couro = criaCouro(rig, fios);
  const espuma = criaManta(rig, { alt: 1.5, base: 0.55, k: 1.04, na: 180, nb: 210 });
  const agua = criaManta(rig, { liquido: true, cor: "#8CCDF0", alt: 0.45, base: 0.75, na: 70, nb: 80 });
  const ouro = criaManta(rig, { liquido: true, cor: "#E0A93B", alt: 0.5, base: 0.85, na: 70, nb: 80, k: 1.25, dens: 0.3 });
  ouro.mesh.renderOrder = 15;
  grupo.add(couro.mesh, cabelo.fio, cabelo.oleo, espuma.mesh, agua.mesh, ouro.mesh);
  const esf = new THREE.SphereGeometry(1, 30, 22);
  const mGota = matVidro(rig, { alb: "#BFE3F7", aCentro: 0.1, aBorda: 0.5, refl: 1.15, rimK: 0.3, frost: 0, fresPow: 2.2, luz: 0.8 });
  const gotas = inst(esf, mGota, 130, 20);
  const mBolha = matBolha(rig, 1);
  const bolhas = inst(new THREE.SphereGeometry(1, 40, 28), mBolha, 120, 22);
  const mJato = matJato(rig);
  const jatos = inst(new THREE.CylinderGeometry(0.13, 0.085, 30, 14, 60, true), mJato, 34, 24);
  const mGOuro = matVidro(rig, { alb: "#E0A93B", aCentro: 0.55, aBorda: 0.95, refl: 1, rim: "#FFE0A0", rimK: 0.3, frost: 0, fresPow: 2, luz: 1.2 });
  const gotasOuro = inst(esf, mGOuro, 60, 21);
  // porção de shampoo (gota perolada)
  const porcao = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), matVidro(rig, { alb: "#A9D9F5", aCentro: 0.62, aBorda: 0.96, refl: 1.1, rim: "#FFFFFF", rimK: 0.35, frost: 0, fresPow: 1.8, luz: 1.5 }));
  // casquinhas: lascas finas, irregulares e encurvadas
  const gC = new THREE.CylinderGeometry(1, 0.94, 0.09, 11, 1);
  const p = gC.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), an = Math.atan2(z, x), rho = Math.hypot(x, z);
    const k = 1 + 0.2 * Math.sin(an * 2 + 0.6) + 0.13 * Math.sin(an * 5 + 2);
    p.setXYZ(i, x * k, p.getY(i) + 0.22 * rho * rho * Math.cos(an), z * k * 0.72);
  }
  gC.computeVertexNormals();
  const casq = inst(gC, matSolido(rig, { alb: "#F2ECE6", gloss: 30, spec: 0.12, clear: 0.12, sss: "#FFF4EA", sssK: 0.1, rimK: 0.4, wrap: 0.5, duplo: true }), 90);
  porcao.renderOrder = 23;
  const graos = inst(new THREE.SphereGeometry(1, 14, 10), matGomo(rig), 1300, -1);
  grupo.add(graos);
  grupo.add(gotas, bolhas, jatos, gotasOuro, porcao, casq);
  // check menta (tubo liso), preso à câmera
  const pc = new THREE.CurvePath<THREE.Vector3>();
  pc.add(new THREE.LineCurve3(v3(-0.62, 0.02, 0), v3(-0.2, -0.42, 0)));
  pc.add(new THREE.LineCurve3(v3(-0.2, -0.42, 0), v3(0.68, 0.5, 0)));
  const mChk = matSolido(rig, { alb: "#7FE7C4", gloss: 90, spec: 0.6, clear: 0.9, sss: "#7FE7C4", sssK: 0.18, rimK: 0.4, wrap: 0.5 });
  const check = new THREE.Group();
  for (const c of pc.curves as THREE.LineCurve3[]) check.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.17, 24), mChk));
  for (const q of [v3(-0.62, 0.02, 0), v3(-0.2, -0.42, 0), v3(0.68, 0.5, 0)]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), mChk); b.position.copy(q); check.add(b); }
  grupo.add(check);

  // sementes fixas
  const r = rng(404);
  const naTela = fios.map((g, i) => ({ g, i })).filter(({ g }) => Math.abs(g.a0) < 5 && g.b0 > -9 && g.b0 < 7);
  const gotasP = Array.from({ length: 74 }, () => {
    const e = naTela[Math.floor(r() * naTela.length)];
    return { g: e.g, u: 0.12 + 0.62 * r(), r: 0.07 + 0.11 * Math.pow(r(), 1.6), f: r() };
  });
  const melhor = (a: number, b: number, u: number) => fios.reduce((m, g) => { const q = curvaFio(g, u, 0), alvo = cab(a, b, 1.3); return q.distanceTo(alvo) < m.d ? { g, d: q.distanceTo(alvo) } : m; }, { g: fios[0], d: 1e9 }).g;
  const fioGota = melhor(1.9, 1.0, 0.3), fioGota2 = melhor(-1.9, 1.6, 0.3);
  const bolhasP = Array.from({ length: 90 }, (_, i) => ({ a: (r() - 0.5) * 12, b: -9 + r() * 18, r: i < 12 ? 0.42 + 0.35 * r() : 0.12 + 0.24 * Math.pow(r(), 1.5), f: r() }));
  const graosP = Array.from({ length: 1300 }, () => ({ a: (r() - 0.5) * 13, b: -9.5 + r() * 18, r: 0.09 + 0.34 * Math.pow(r(), 2) }));
  const ralas = Array.from({ length: 16 }, (_, i) => ({ a: (r() - 0.5) * 6.5, b: -4 + r() * 10, r: 0.2 + 0.24 * r(), f: i / 16 }));
  const jatosP = Array.from({ length: 34 }, () => ({ a: (r() - 0.5) * 11, b: -9 + r() * 13, f: r() }));
  const pingos = Array.from({ length: 56 }, () => ({ a: (r() - 0.5) * 11, b: -8 + r() * 14, va: (r() - 0.5) * 0.09, vb: 0.02 + 0.07 * r(), vh: 0.13 + 0.09 * r(), f: r(), r: 0.07 + 0.09 * r() }));
  const gO = Array.from({ length: 44 }, () => ({ e: naTela[Math.floor(r() * naTela.length)].g, u: 0.1 + 0.5 * r(), r: 0.13 + 0.13 * r(), f: r() }));
  const casqP = Array.from({ length: 84 }, (_, i) => ({ a: (r() - 0.5) * 8.5, b: -6 + r() * 12, r: 0.09 + 0.12 * r(), f: r(), g: r() * 6.28, onda: i < 26 ? 0 : 1 }));
  return { grupo, rig, bokeh, cabelo, couro, espuma, agua, ouro, gotas, bolhas, mBolha, graos, graosP, jatos, mJato, gotasOuro, porcao, casq, check, gotasP, fioGota, fioGota2, bolhasP, ralas, jatosP, pingos, gO, casqP, caixa0: rig.uBoxD.value[0].clone(), corOleo: linear("#E0A93B") };
};

const criaMundo = () => {
  const raiz = new THREE.Group();
  const Hx = criaCabeca(), F = criaFio(), C = criaCorte();
  const conj = {} as Record<Conj, THREE.Group>;
  for (const [k, g] of [["H", Hx.grupo], ["F", F.grupo], ["C", C.grupo]] as [Conj, THREE.Group][]) {
    const w = new THREE.Group();
    w.position.set(...OFFSET[k]);
    w.add(g);
    raiz.add(w);
    conj[k] = w;
  }
  raiz.add(criaVinheta(0.42).mesh);
  const lenteO = criaLente();
  raiz.add(lenteO.mesh);
  return { raiz, H: Hx, F, C, conj, lenteO };
};
type Mundo = ReturnType<typeof criaMundo>;

const posCam = (c: Cam, cj: Conj) => {
  const az = (c.az * Math.PI) / 180, el = (c.el * Math.PI) / 180, o = OFFSET[cj];
  const alvo = v3(c.alvo[0] + o[0], c.alvo[1] + o[1], c.alvo[2] + o[2]);
  return { alvo, pos: alvo.clone().add(v3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(c.d)) };
};

export const aplicaQuadro = (m: Mundo, f: number, cam: THREE.PerspectiveCamera) => {
  const cj = conjEm(f), c = camera(f);
  for (const k of Object.keys(m.conj) as Conj[]) m.conj[k].visible = k === cj;
  const { pos, alvo } = posCam(c, cj);
  cam.position.copy(pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(alvo);
  cam.fov = c.fov;
  cam.near = 0.1;
  cam.far = 400;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  const tau = tauDe(f), pl = planoDe(f);
  const LU = m.lenteO.mat.uniforms;
  const pass = LU.uPass.value as THREE.Vector4[];
  pass.forEach((p) => p.set(0, 0, 0, 0));
  let np = 0;
  for (const p of PASSANTES) {
    const t = (f - (p.f - p.dur / 2)) / p.dur;
    if (t <= 0 || t >= 1 || np >= 6) continue;
    pass[np].set(lerp(p.x0, p.x1, t), lerp(p.y0, p.y1, t), p.r, 1);
    (LU.uPassCor.value as THREE.Vector3[])[np++].set(0.7, 0.88, 1.0);
  }
  m.lenteO.mesh.visible = np > 0;
  if (cj === "H") aplicaCabeca(m.H, f, tau, pl, cam);
  else if (cj === "F") aplicaFio(m.F, f, tau, pl);
  else aplicaCorte(m.C, f, tau);
};

// ================================================================== cabeça
// espuma do quadro 0: escorre devagar para a frente; o filete do meio (índice 8) desliza no S01 e revela o couro
const ESPUMA0: Mancha[] = [
  [-3.6, -7.0, 2.7, 1.2], [0.8, -8.2, 2.9, 1.2], [4.2, -6.6, 2.6, 1.1], [-0.9, -4.9, 1.8, 0.95], [-3.9, -3.0, 1.55, 0.95],
  [-4.4, -0.2, 1.25, 0.88], [-3.9, 2.3, 0.95, 0.85], [3.4, -3.6, 1.6, 0.95], [0.25, -1.2, 1.35, 0.95], [4.1, -0.9, 1.35, 0.92],
  [3.8, 1.8, 1.05, 0.85], [4.4, 4.2, 0.9, 0.85], [-3.1, 4.6, 0.75, 0.8], [1.5, -5.0, 1.5, 0.8], [-2.0, -1.6, 0.8, 0.75],
];
const FARTA: Mancha[] = [
  [0, 0, 3.4, 1.7], [-3.2, -2.6, 3.1, 1.5], [3.3, -2.2, 3.1, 1.5], [-3.6, 2.6, 2.9, 1.5], [3.6, 2.9, 2.9, 1.5], [0.2, 4.6, 2.9, 1.5], [0, -5.4, 3.2, 1.5],
  [-6, 0, 2.8, 1.3], [6, 0.4, 2.8, 1.3], [-5.4, 5.4, 2.4, 1.2], [5.6, 5.8, 2.4, 1.2], [-4.6, -6.4, 2.8, 1.3], [4.7, -6.4, 2.8, 1.3], [0.4, 7.4, 2.0, 1.1],
];

const aplicaCabeca = (C: Mundo["H"], f: number, tau: number, pl: number, cam: THREE.PerspectiveCamera) => {
  const inicio = pl === 1 || pl === 11;
  const t0 = pl === 11 ? 0 : f; // tempo das batidas do S01 (no S11 fica no estado do quadro 0)
  C.bokeh.mat.uniforms.uT.value = tau;
  C.mBolha.uniforms.uT.value = tau;
  C.mJato.uniforms.uT.value = tau;

  // ---- luz: brilho especular desliza (S01 23, S11 1459, S02 268, S06 699)
  const des = pl === 1 ? pulso(f, 23, 56) : pl === 11 ? pulso(f, 1459, 56) : pl === 2 ? pulso(f, 262, 50) : pl === 6 ? pulso(f, 695, 50) : pl === 10 ? pulso(f, 1300, 50) : 0;
  C.rig.uBoxD.value[0].copy(C.caixa0).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.65 * des).normalize();

  // ---- fios
  const bal = 0.1 * Math.sin((tau / 78) * TAU) + (pl === 1 ? 0.42 * Math.sin((f - 76) * 0.13) * pulso(f, 76, 62) : 0) + (pl === 5 || pl === 6 ? 0.16 * Math.sin(f * 0.21) : 0);
  C.cabelo.uSway.value = bal;
  C.cabelo.recorta(cam);
  const FU = C.cabelo.mFio.uniforms, OU = C.cabelo.mOleo.uniforms;
  const seco = pl === 9 ? smooth(1070, 1125, f) : 0;
  FU.uMolhado.value = 1 - 0.65 * seco;
  FU.uBrilho.value = 1 - 0.45 * seco;
  OU.uT.value = tau;
  OU.uSoA.value = pl === 10 ? 1 : 0;
  OU.uEsp.value = pl === 10 ? 0.12 : 0.05;
  OU.uEspMin.value = pl === 10 ? 0.03 : 0.012;
  OU.uAlfa.value = pl === 10 ? 0.95 : 1;
  OU.uQtd.value = pl === 2 ? 0.86 : pl === 5 ? 0.95 : pl === 6 ? 0.8 : pl === 10 ? 1.05 : 0;
  OU.uLava.value = pl === 5 ? lerp(-16, 15, clamp((f - 596) / 74)) : pl === 6 ? 60 : pl === 10 ? lerp(-16, 16, EASE_CAM(clamp((f - 1262) / 62))) : -99;
  OU.uResto.value = pl === 5 ? 0.6 : pl === 6 ? 0.26 * (1 - 0.35 * smooth(745, 777, f)) : 0;
  OU.uBrilhoO.value = pl === 2 ? 0.2 + pulso(f, 262, 56) : pl === 6 ? 1.5 * pulso(f, 722, 50) : pl === 10 ? 0.12 : pl === 5 ? 0.3 : 0;
  C.cabelo.oleo.visible = (OU.uQtd.value as number) > 0;

  // ---- couro
  const CU = C.couro.mat.uniforms;
  CU.uSeco.value = pl === 9 ? 0.25 + 0.75 * smooth(1090, 1122, f) : pl === 10 ? 1 : 0;
  CU.uRach.value = pl === 9 ? EASE_OBJ(clamp((f - 1124) / 44)) : pl === 10 ? 1 : 0;
  CU.uSoSeco.value = pl === 10 ? 1 : 0;
  CU.uOleoC.value = pl === 10 ? 1 : pl === 2 ? 0.55 : pl === 5 ? 0.55 * (1 - smooth(610, 660, f)) : 0;

  // ---- espuma
  const E = C.espuma, ms = E.manchas;
  for (let i = 0; i < N_MANCHA; i++) ms[i].set(0, 0, 1, 0);
  E.mat.uniforms.uAlt.value = 1.9;
  E.mat.uniforms.uBase.value = 0.55;
  (E.mat.uniforms.uDesl.value as THREE.Vector2).set(0, 0);
  if (inicio) {
    ESPUMA0.forEach(([a, b, r, w], i) => {
      const vel = 0.0035 + 0.0032 * ((i * 0.618) % 1);
      const x = a + 0.12 * Math.sin((tau / 156) * TAU + i * 1.7) - 0.12 * Math.sin(i * 1.7);
      ms[i].set(x, b + vel * tau, r * (1 + 0.035 * Math.sin((tau / 104) * TAU + i * 2.1)), w);
    });
    const d = EASE_CAM(clamp((t0 - 98) / 62)); // filete do meio escorre e revela o couro (S01 103)
    ms[8].set(0.25 + 0.9 * d, -1.2 + 0.0035 * tau + 6.6 * d, 1.5 - 0.65 * d, 0.95 - 0.65 * d);
    ms[15].set(0.5 + 0.5 * d, -1.0 + 3.6 * d, 0.8, 0.75 * smooth(0, 0.35, d) * (1 - 0.7 * d));
    (E.mat.uniforms.uDesl.value as THREE.Vector2).set(0, 0.0045 * tau);
  } else if (pl === 2) {
    const k = EASE_OBJ(clamp((f - 233) / 26)) * (1 - smooth(299, 328, f));
    ([[-2.4, -1.6, 0.9, 0.62], [1.7, 0.6, 1.0, 0.64], [-0.9, 3.0, 0.75, 0.6], [2.9, 3.6, 0.7, 0.58], [0.4, -3.8, 0.85, 0.6]] as Mancha[]).forEach(([a, b, r, w], i) => ms[i].set(a, b, r * (0.5 + 0.5 * k), w * k));
    E.mat.uniforms.uAlt.value = 0.75;
  } else if (pl === 7) {
    // a porção cai no meio (795) e a espuma cresce em ondas até cobrir tudo
    FARTA.forEach(([a, b, r, w], i) => {
      const k = i === 0 ? 0.4 * mola(f, 792, 26, 0.7) + 0.6 * mola(f, 824, 34, 0.75) : mola(f, 818 + i * 2.6, 34, 0.75);
      const q = 0.35 + 0.65 * Math.min(k, 1);
      ms[i].set(a * q + 0.1 * Math.sin(f * 0.04 + i), b * q + 0.1 * Math.cos(f * 0.035 + i * 2), r * (0.3 + 0.7 * k), w * Math.min(1, k * 1.2));
    });
    E.mat.uniforms.uAlt.value = 1.5 + 1.7 * smooth(815, 880, f);
  } else if (pl === 10) {
    // segunda lavada suave: espuma leve entra por cima, desce com a água e sai pela frente
    const t = clamp((f - 1262) / 92), b0 = lerp(-15, 17, t);
    ([[0.4, 0, 2.0, 0.85], [2.9, -1.2, 2.1, 0.9], [5.4, 0.3, 1.9, 0.85], [1.6, -3.4, 1.6, 0.75], [4.4, -3.8, 1.6, 0.75], [-1.2, -1.6, 1.3, 0.65]] as Mancha[]).forEach(([a, b, r, w], i) => ms[i].set(a + 0.3 * Math.sin(f * 0.05 + i), b0 + b, r, w));
    E.mat.uniforms.uAlt.value = 1.1;
  }
  E.mesh.visible = ms.some((q) => q.w > 0.001);

  // ---- água e óleo escorrendo (S05, S06, S10)
  const A = C.agua.manchas, G = C.ouro.manchas;
  for (let i = 0; i < N_MANCHA; i++) { A[i].set(0, 0, 1, 0); G[i].set(0, 0, 1, 0); }
  C.agua.mat.uniforms.uT.value = tau;
  C.agua.mat.uniforms.uOpac.value = pl === 6 ? 0.38 : 0.6;
  C.ouro.mat.uniforms.uT.value = tau;
  if (pl === 5) {
    for (let i = 0; i < 14; i++) {
      const col = (i % 5) - 2, k = EASE_OBJ(clamp((f - 572 - (i % 7) * 4) / 40));
      A[i].set(col * 2.5 + Math.sin(i * 3.1), -7 + Math.floor(i / 5) * 4.6 + 3.0 * k + 0.012 * (f - 560), 2.3, 0.85 * k);
    }
    const fr = lerp(-16, 15, clamp((f - 596) / 74));
    for (let i = 0; i < 12; i++) {
      const col = i - 5.5, k = smooth(604, 632, f);
      G[i].set(col * 1.0 + 0.4 * Math.sin(f * 0.05 + i * 2), fr + 1.0 + 1.5 * Math.sin(i * 2.4) + (i % 3) * -0.9, 0.85 + 0.35 * ((i * 0.618) % 1), 0.85 * k);
    }
  } else if (pl === 6) {
    for (let i = 0; i < 14; i++) {
      const col = (i % 5) - 2, s = smooth(735, 777, f);
      A[i].set(col * 2.5 + Math.sin(i * 3.1), -6 + Math.floor(i / 5) * 5 + 0.02 * (f - 672) + 9 * s, 2.3 - 0.5 * s, 0.85 * (1 - 0.6 * s));
    }
    // o óleo que saiu escorre para longe, por três filetes, e sai do quadro
    for (let i = 0; i < 12; i++) {
      const fil = (i % 3) - 1, n = Math.floor(i / 3);
      const b = -1 - n * 2.2 + 0.055 * (f - 672) + 13 * EASE_CAM(clamp((f - 725) / 60));
      G[i].set(fil * 3.0 + 0.5 * Math.sin(b * 0.7 + i), b, 1.0 - 0.12 * n, 0.72);
    }
  } else if (pl === 10) {
    const b0 = lerp(-16, 17, EASE_CAM(clamp((f - 1262) / 66)));
    for (let i = 0; i < 10; i++) G[i].set(-0.8 + i * 0.85, b0 + 1.6 + 0.9 * Math.sin(i * 2.4), 1.0, 0.9 * smooth(1262, 1276, f));
    const s = clamp((f - 1266) / 92);
    for (let i = 0; i < 9; i++) A[i].set(((i % 3) - 0.6) * 2.7 + 1.2, lerp(-17, 14, s) - Math.floor(i / 3) * 2.6, 2.2, 0.8 * smooth(1262, 1276, f));
  }
  C.agua.mesh.visible = A.some((q) => q.w > 0.001);
  C.ouro.mesh.visible = G.some((q) => q.w > 0.001);

  // ---- gotas presas nos fios + gotas das batidas + pingos do jato
  let gi = 0;
  const seca = pl === 9 ? 1 - smooth(1072, 1110, f) : 1;
  for (const g of C.gotasP) {
    const p = curvaFio(g.g, g.u, bal);
    const up = p.clone().add(v3(0, 15, 0)).normalize();
    poe(C.gotas, gi++, p.add(up.multiplyScalar(g.r * 0.5)), v3(g.r, g.r * 0.92, g.r * 1.15).multiplyScalar(seca));
  }
  const corre = (fio: typeof C.fioGota, u: number, r: number) => {
    const p = curvaFio(fio, u, bal);
    poe(C.gotas, gi++, p.add(p.clone().add(v3(0, 15, 0)).normalize().multiplyScalar(r * 0.55)), v3(r, r * 0.95, r * 1.3));
  };
  if (inicio) {
    corre(C.fioGota, 0.2 + 0.62 * (pl === 1 ? EASE_CAM(clamp((f - 23) / 84)) : 0), 0.27);
    const k2 = pl === 11 ? smooth(1440, 1456, f) * (1 - smooth(1532, 1548, f)) : 0;
    if (k2 > 0.001) corre(C.fioGota2, 0.16 + 0.6 * EASE_CAM(clamp((f - 1459) / 70)), 0.27 * k2);
  }
  if (pl === 5 || (pl === 6 && f < 762)) {
    const forca = pl === 5 ? smooth(572, 590, f) : 1 - smooth(735, 760, f);
    for (const g of C.pingos) {
      const ph = ((f + g.f * 39) % 39) / 39, t = ph * 39;
      poe(C.gotas, gi++, cab(g.a + g.va * t, g.b + g.vb * t, 1.2 + g.vh * t - 0.0052 * t * t), g.r * forca * Math.min(1, Math.sin(Math.PI * ph) * 2.5));
    }
  }
  for (; gi < 130; gi++) some(C.gotas, gi);
  C.gotas.instanceMatrix.needsUpdate = true;

  // ---- gomos brancos da espuma (volume cremoso, borda sem recorte)
  C.graos.visible = E.mesh.visible;
  if (E.mesh.visible) {
    const dy = (E.mat.uniforms.uDesl.value as THREE.Vector2).y;
    C.graosP.forEach((g, i) => {
      const ga = pl === 7 ? g.a * 0.72 : g.a, b = pl === 7 ? g.b * 0.8 + 0.9 : g.b + dy, c = E.campo(ga, b);
      const k = smooth(0.32, 0.55, c) * (inicio ? 0.8 : pl === 7 ? 1.12 : 0.8);
      if (k < 0.02) return some(C.graos, i);
      poe(C.graos, i, cab(ga, b, E.altura(ga, b) - g.r * 0.15), g.r * k);
    });
    C.graos.instanceMatrix.needsUpdate = true;
  }

  // ---- bolhas iridescentes
  let bi = 0;
  const bol = (a: number, b: number, h: number, r: number) => { if (bi < 120) poe(C.bolhas, bi++, cab(a, b, h), r); };
  if (inicio || pl === 7) {
    C.bolhasP.forEach((q, i) => {
      const b = q.b + (inicio ? 0.0045 * tau : 0);
      const c = E.campo(q.a, b);
      let k = (inicio ? smooth(0.36, 0.6, c) : smooth(0.5, 1.0, c)) * (1 + 0.07 * Math.sin((tau / 104) * TAU + q.f * TAU));
      if (inicio) {
        if (i === 3 || i === 7) k *= 1 - EASE_OBJ(clamp((t0 - 50) / 11)); // estouram
        if (i === 5 || i === 9 || i === 10) k *= 0.6 + 0.75 * mola(t0, 50 + i, 32, 0.6); // crescem
        if (i > 14) k *= 1 - smooth(0.93, 1, Math.sin((tau / 312) * TAU + q.f * TAU));
      } else {
        if (i % 4 === 1) k *= 1 - EASE_OBJ(clamp((f - 862 - (i % 9) * 2) / 11));
        if (i % 4 === 2) k *= 1 + 0.7 * mola(f, 862 + (i % 7) * 2, 26, 0.6);
        k *= 1.35;
      }
      if (k > 0.01) bol(q.a, b, E.altura(q.a, b) + q.r * 0.25, q.r * k);
    });
  }
  if (inicio) {
    // bolhas soltas no caminho do mergulho (a câmera passa por elas)
    [[1.5, 5.4, 2.3, 0.5], [-1.5, 6.4, 2.7, 0.62], [1.35, 7.6, 3.6, 0.48], [-1.2, 4.2, 1.8, 0.4]].forEach(([a, b, h, r], i) => bol(a + 0.1 * Math.sin((tau / 120) * TAU + i), b, h, r * (0.55 + 0.45 * smooth(120, 160, t0))));
  }
  if (pl === 2) C.ralas.forEach((q, i) => {
    const k = mola(f, 232 + q.f * 16, 24, 0.6) * (1 - EASE_OBJ(clamp((f - 297 - q.f * 18) / 11)));
    if (k > 0.01) bol(q.a, q.b, 1.05 + 0.1 * Math.sin(f * 0.08 + i), q.r * k * (1 + 0.06 * Math.sin(f * 0.15 + i)));
  });
  if (pl === 10) C.ralas.forEach((q, i) => {
    const b = lerp(-15, 17, clamp((f - 1262) / 92)) + (q.b - 1) * 0.4;
    if (E.campo(q.a + 2.4, b) > 0.4) bol(q.a + 2.4, b, E.altura(q.a + 2.4, b) + 0.1, q.r * (1 + 0.1 * Math.sin(f * 0.1 + i)));
  });
  for (; bi < 120; bi++) some(C.bolhas, bi);
  C.bolhas.instanceMatrix.needsUpdate = true;

  // ---- jato do chuveiro
  const jato = pl === 5 || (pl === 6 && f < 765);
  C.jatos.visible = jato;
  if (jato) {
    C.mJato.uniforms.uFim.value = pl === 5 ? lerp(0.35, 1.12, clamp((f - 558) / 24)) : 1.2;
    C.mJato.uniforms.uIni.value = pl === 6 ? lerp(-0.2, 1.1, clamp((f - 725) / 36)) : -0.2;
    const dir = v3(0.1, -1, 0.34).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(Y, dir.clone().negate());
    C.jatosP.forEach((j, i) => poe(C.jatos, i, cab(j.a, j.b, 0.6).add(dir.clone().multiplyScalar(-15)), v3(1, 1, 1).multiplyScalar(1), q));
    C.jatos.instanceMatrix.needsUpdate = true;
  }

  // ---- gotas de óleo grosso nos fios (S02, S05, S10): saem com a água
  C.gO.forEach((g, i) => {
    let k = 0, u = g.u;
    if (pl === 2 || pl === 5 || pl === 10) {
      const p0 = curvaFio(g.e, g.u, bal);
      const fr = OU.uLava.value as number;
      const passou = smooth(fr + 1.5, fr - 1.5, p0.z);
      u = g.u + 0.3 * (pl === 2 ? 0.0006 * (f - 209) : passou);
      k = (1 - passou) * (pl === 10 ? 1.35 * smooth(-2.5, 0, p0.x) : 0.75);
    }
    if (k < 0.01) return some(C.gotasOuro, i);
    const p = curvaFio(g.e, u, bal);
    poe(C.gotasOuro, i, p, v3(g.r * 0.9, g.r * 0.9, g.r * 1.35).multiplyScalar(k));
  });
  for (let i = C.gO.length; i < 60; i++) some(C.gotasOuro, i);
  C.gotasOuro.instanceMatrix.needsUpdate = true;

  // ---- porção de shampoo que cai (S07, 781 -> 795) e se espalha
  C.porcao.visible = pl === 7 && f < 830;
  if (C.porcao.visible) {
    const q = clamp((f - 776) / 18), k = 1 - smooth(800, 828, f), amassa = EASE_OBJ(clamp((f - 793) / 16));
    C.porcao.position.copy(cab(0, 0.4, lerp(13, 1.5, q * q)));
    C.porcao.scale.set(0.8 * (1 + 0.7 * amassa) * k, 0.8 * (1.35 - 0.8 * amassa) * k, 0.8 * (1 + 0.7 * amassa) * k);
  }

  // ---- casquinhas: soltam do couro, sobem um pouco e descem devagar entre os fios
  const dS9 = pl === 9;
  C.casqP.forEach((q, i) => {
    if (!dS9) {
      // no começo do S10 ainda há algumas casquinhas paradas no lado ressecado
      const k = pl === 10 && i < 30 && q.a < 0 ? 1 : 0;
      if (!k) return some(C.casq, i);
      const e = new THREE.Quaternion().setFromUnitVectors(Y, cima(q.a * 1.4 - 1.6, q.b)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, q.g, 0.15)));
      return poe(C.casq, i, cab(q.a * 1.4 - 1.6, q.b, 0.12), q.r, e);
    }
    const ini = (q.onda ? 1180 : 1150) + q.f * 18;
    const k = EASE_OBJ(clamp((f - ini) / 14));
    if (k <= 0) return some(C.casq, i);
    const t = (f - ini) / 60;
    const h = 0.12 + 1.5 * smooth(0, 0.7, t) * (0.6 + 0.8 * q.f) - 0.25 * Math.max(0, t - 0.7);
    const e = new THREE.Quaternion().setFromUnitVectors(Y, cima(q.a, q.b)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25 + 1.1 * t * (0.4 + q.f), q.g + 0.8 * t, 0.7 * t)));
    poe(C.casq, i, cab(q.a + 0.25 * Math.sin(t * 3 + q.g), q.b + 1.5 * t * t * 0.6 + 0.5 * t, h), q.r * k * 1.15, e);
  });
  for (let i = C.casqP.length; i < 90; i++) some(C.casq, i);
  C.casq.instanceMatrix.needsUpdate = true;
  C.casq.visible = pl === 9 || pl === 10;

  // ---- check menta preso à câmera (S10 1334), abaixo do texto
  C.check.visible = pl === 10 && f >= 1334;
  if (C.check.visible) {
    const k = mola(f, 1333, 26, 0.6);
    C.check.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5 * Math.sin((f - 1334) * 0.05) + 1.2 * (1 - Math.min(1, k)), 0)));
    const alt = 2 * 6 * Math.tan((cam.fov * Math.PI) / 360);
    C.check.position.copy(v3(0, alt * (0.5 - 850 / 1920), -6).applyMatrix4(cam.matrixWorld));
    C.check.scale.setScalar(0.42 * k);
  }
};

// ================================================================== macro do fio (S03, S04)
const aplicaFio = (F: Mundo["F"], f: number, tau: number, pl: number) => {
  F.bokeh.mat.uniforms.uT.value = tau;
  F.mol.mCauda.uniforms.uT.value = tau;
  F.mBolha.uniforms.uT.value = tau;
  F.mSup.uniforms.uT.value = tau;
  F.vagas.forEach((g, i) => {
    const cab_ = g.base.clone().add(g.dir.clone().multiplyScalar((L_CAUDA + 0.36) * g.s));
    let p = cab_, dir = g.dir.clone().negate();
    if (pl === 3) {
      const onda = i % 5 < 3;
      const chega = (onda ? 384 : 413) + (g.seed - 0.5) * 12;
      const t = EASE_CAM(clamp((f - (chega - 50)) / 50));
      const longe = cab_.clone().add(g.longe).add(v3(0.4 * Math.sin(f * 0.03 + g.seed * 6), 0.4 * Math.cos(f * 0.025 + g.seed * 9), 0));
      p = longe.lerp(cab_, t);
      // tranco amortecido quando a cauda gruda
      p.add(g.dir.clone().multiplyScalar(-tremida(f, chega, 0.28, 34, 2.5)));
      const solta = v3(Math.sin(g.seed * 9), -0.6, Math.cos(g.seed * 7)).normalize();
      dir = solta.lerp(dir, smooth(0.35, 0.95, t)).normalize();
    } else {
      // presas: puxam e voltam (vivas), sem sair do óleo
      p = cab_.clone().add(v3(0.09 * Math.sin(f * 0.09 + g.seed * 6), 0.09 * Math.cos(f * 0.07 + g.seed * 9), 0));
      dir = g.base.clone().sub(p).normalize();
    }
    F.mol.poe(i, p, dir, g.s);
  });
  // poucas livres: sobem até a superfície e apontam a cauda para o ar
  for (let k = 0; k < N_LIVRES; k++) {
    const i = N_PRESAS + k;
    const de = v3([-1.7, 0.5, 2.0][k], [3.2, 2.5, 3.8][k], 2.6 - k * 0.5), ate = v3([-0.75, 0.1, 0.85][k], Y_SUP - 0.55, [0.35, 0.8, 0.1][k]);
    const t = EASE_CAM(clamp((f - 440 - k * 5) / 62));
    const p = de.clone().lerp(ate, t).add(v3(0.35 * Math.sin(t * 6 + k * 2) * (1 - t), 0, 0));
    p.y += 0.06 * Math.sin(f * 0.1 + k);
    const dir = v3(Math.sin(k * 2.1) * 0.5, -1, 0.3).normalize().lerp(v3([-0.25, 0, 0.28][k], 1, 0.1).normalize(), smooth(0.2, 0.95, t));
    if (dir.lengthSq() < 0.05) dir.x += 0.4;
    F.mol.poe(i, p, dir.normalize(), pl === 4 ? 0.95 : 0);
  }
  F.mol.fecha();
  F.sup.visible = pl === 4;
  F.mSup.uniforms.uAnel.value = pl === 4 ? smooth(496, 520, f) * (1 - 0.5 * smooth(535, 559, f)) : 0;
  // bolha fraca: nasce em 501, treme em 531 e não cresce
  const k = pl === 4 ? mola(f, 497, 30, 0.6) : 0;
  const tr = 0.13 * Math.sin(f * 0.75) * smooth(526, 536, f) * (1 - 0.5 * smooth(545, 559, f)) + 0.03 * Math.sin(f * 0.2);
  const R1 = 0.82 * (1 - 0.18 * smooth(531, 559, f));
  poe(F.bolhas, 0, v3(0.05, Y_SUP + 0.25, 0.3), v3(R1 * k * (1 + tr), R1 * k * (1 - tr), R1 * k * (1 + tr)));
  for (let i = 1; i < 26; i++) {
    // bolhinhas soltas subindo na água (S03/S04), fundo do quadro
    const s = (i * 0.618) % 1, ph = ((f / 156 + s) % 1 + 1) % 1;
    const topoY = pl === 4 ? Y_SUP - 0.2 : 12;
    poe(F.bolhas, i, v3(((i * 0.381) % 1 - 0.5) * 13, lerp(-9, topoY, ph), -3 - 5 * ((i * 0.77) % 1)), (0.12 + 0.2 * s) * Math.min(1, Math.sin(Math.PI * ph) * 4));
  }
  F.bolhas.instanceMatrix.needsUpdate = true;
  void EIXO;
};

// ================================================================== couro em corte (S08)
const aplicaCorte = (C: Mundo["C"], f: number, tau: number) => {
  C.bokeh.mat.uniforms.uT.value = tau;
  C.mol.mCauda.uniforms.uT.value = tau;
  C.mBolha.uniforms.uT.value = tau;
  const FU = C.mFilme.uniforms;
  FU.uBrilho.value = smooth(944, 962, f);
  FU.uVarre.value = lerp(-10, 13, clamp((f - 940) / 50));
  C.nuvem.forEach((g, i) => {
    const p = g.p.clone().add(v3(0.15 * Math.sin(f * 0.05 + g.f * 6), 0.15 * Math.cos(f * 0.04 + g.f * 9), 0));
    if (g.floco) { poe(C.flocos, i, p, g.r * 1.25); some(C.bolhas, i); } else { poe(C.bolhas, i, p, g.r); some(C.flocos, i); }
  });
  C.flocos.instanceMatrix.needsUpdate = true;
  C.bolhas.instanceMatrix.needsUpdate = true;
  C.flocos.visible = C.bolhas.visible = f < 1000;
  C.pedacos.forEach((g, i) => {
    // sai em ondas: 1ª em 1033, 2ª em 1057
    const ini = (g.ord < 0.62 ? 1029 : 1052) + g.ord * 8;
    const t = clamp((f - ini) / 62);
    const sobe = f < ini ? 0 : 0.55 * EASE_OBJ(clamp((f - ini) / 40)) + 0.45 * t;
    const nasce = EASE_OBJ(clamp((f - ini + 4) / 12));
    const y0 = topo(g.x, g.z) + ESP * 0.7;
    const pos = v3(g.x + g.dx * 0.6 * sobe, y0 + 3.3 * sobe * (0.7 + 0.5 * g.seed), g.z + 0.7 * sobe);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(g.incl * 0.55 * sobe, g.giro + 0.5 * sobe, (g.seed - 0.5) * 1.1 * sobe));
    poe(C.ped, i, pos, v3(g.r * 0.95 * nasce, g.r * 0.9 * nasce, g.r * 0.95 * nasce), q);
    C.uFuros.value[i].z = g.r * 1.02 * EASE_OBJ(clamp((f - ini) / 26));
    for (let k = 0; k < 4; k++) {
      const an = g.giro + k * 1.75, rr = g.r * (k === 0 ? 0.12 : 0.62), s = 0.62;
      const chega = (k % 2 === 0 ? 980 : 1004) + ((i * 7 + k * 5) % 11) - 5;
      const tt = EASE_CAM(clamp((f - (chega - 58)) / 58));
      const loc = v3(Math.cos(an) * rr, 0.05, Math.sin(an) * rr).applyQuaternion(q).add(pos); // onde a cauda gruda
      const inc = v3(Math.cos(an) * 0.35, 1, Math.sin(an) * 0.35).normalize().applyQuaternion(q);
      const fim = loc.clone().add(inc.clone().multiplyScalar((L_CAUDA + 0.3) * s));
      const longe = fim.clone().add(v3((k - 1.5) * 0.9, 7.5 + 2 * g.seed, 1.0));
      const p = longe.lerp(fim, tt).add(inc.clone().multiplyScalar(-tremida(f, chega, 0.16, 30, 2)));
      const solta = v3(Math.sin(i + k * 2), -0.5, Math.cos(i * 2 + k)).normalize();
      C.mol.poe(i * 4 + k, p, solta.lerp(inc.negate(), smooth(0.4, 0.95, tt)).normalize(), s);
    }
  });
  C.ped.instanceMatrix.needsUpdate = true;
  C.mol.fecha();
};

export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => criaMundo(), []);
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  aplicaQuadro(mundo, f, cam);
  React.useLayoutEffect(() => { aplicaQuadro(mundo, f, cam); });
  return <primitive object={mundo.raiz} />;
};
