// Cenário "esgoto de Londres" do kit "oleo": túnel de tijolo antigo, limpo e estilizado, com um corte em cima à
// direita (mostra a espessura do tijolo e o fundo azul-noite), passarela, canal de água acinzentada, lâmpadas de
// serviço, o bloco gigante de gordura (fatberg) entupindo o túnel, plaquinha 2017, escada de manutenção e carrinho
// pequenos para dar escala. Escala: 1 unidade = 1 m. O túnel corre ao longo de -z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { fbm3, linear } from "./base";
import { criaFundo, criaRig, matSolido } from "./materiais";
import { matAgua, matGordura, matMetal, matTijolo } from "./mats";
import { criaBokeh } from "./vapor";
import { gradeIdx } from "./cano";
import { criaSombra } from "./cozinha";

export const R_TUN = 3.0;
const ESP = 0.45;
const Z0 = 6;
const Z1 = -40;
const CORTE_A = (18 * Math.PI) / 180; // arco removido (em cima à direita)
const CORTE_B = (78 * Math.PI) / 180;
export const Y_PISO = -2.05;
export const Z_BLOCO = -18; // frente do bloco

const arcoTunel = (r: number, nA: number, nZ: number) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const a0 = CORTE_B;
  const a1 = CORTE_A + Math.PI * 2;
  for (let j = 0; j <= nA; j++)
    for (let i = 0; i <= nZ; i++) {
      const a = a0 + ((a1 - a0) * j) / nA;
      const z = Z0 + ((Z1 - Z0) * i) / nZ;
      pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
      // uv em metros: u = ao longo (z), v = ao redor
      uv.push(-z / 0.9, (a * r) / 0.9);
    }
  return gradeIdx(pos, uv, nZ, nA);
};

export const criaEsgoto = () => {
  const rig = criaRig({
    key: [-0.3, 0.6, 0.75], keyCor: "#FFE0B8", keyK: 1.1,
    fill: [0.7, 0.2, 0.6], fillCor: "#9FB3DA", fillK: 0.3,
    rim: [0.3, 0.5, -0.8], rimCor: "#8FB6FF", rimK: 0.9,
    amb: "#3A4366", ambK: 0.55,
    chao: "#141A2E", chaoK: 0.3, ceu: "#4C5A82", ceuK: 0.45,
    caixas: [
      { dir: [-0.2, 0.9, 0.4], tan: [1, 0, 0], w: 1.2, h: 0.1, suave: 0.07, cor: "#FFF0DC", k: 2.4 },
      { dir: [0.8, 0.35, 0.5], tan: [0, 1, 0], w: 0.12, h: 1.0, suave: 0.08, cor: "#D6E4FF", k: 1.8 },
      { dir: [-0.7, 0.3, 0.6], tan: [0, 1, 0], w: 0.08, h: 0.9, suave: 0.05, cor: "#FFFFFF", k: 1.6 },
      { dir: [0.0, 0.4, 1.0], tan: [1, 0, 0], w: 0.6, h: 0.3, suave: 0.2, cor: "#FFE7CF", k: 0.5 },
    ],
  });
  const grupo = new THREE.Group();
  const fundo = criaFundo({ base: "#0E1630", baseK: 0.9, halo: "#3B55A8", haloK: 0.14, haloDir: [0.5, 0.6, -0.6], haloLarg: 0.7, topo: "#0B1024", topoK: 0.85 });
  grupo.add(fundo.mesh);
  const bokeh = criaBokeh({ n: 16, seed: 23, centro: new THREE.Vector3(9, 9, -20), espalha: new THREE.Vector3(6, 4, 14), cores: ["#8FB8FF", "#B9D3FF", "#6E8CE0"], k: 0.14, tam: [0.8, 2.0] });
  grupo.add(bokeh.mesh);

  // tijolo: dentro e fora do arco + as duas faces do corte
  const mTij = matTijolo(rig, { tam: [1, 1], nevoaD: 45 });
  mTij.uniforms.uTam.value.set(0.9 / 0.42, 0.9 / 0.16);
  mTij.uniforms.uTij.value = linear("#B06A4E");
  mTij.uniforms.uTij2.value = linear("#8E5240");
  mTij.uniforms.uRejunte.value = linear("#7A767C");
  const dentro = new THREE.Mesh(arcoTunel(R_TUN, 120, 90), mTij);
  const mTijFora = matTijolo(rig, { tam: [1, 1] });
  mTijFora.uniforms.uTam.value.copy(mTij.uniforms.uTam.value);
  mTijFora.uniforms.uTij.value = linear("#7E4A3A");
  mTijFora.uniforms.uTij2.value = linear("#6A3D30");
  const fora = new THREE.Mesh(arcoTunel(R_TUN + ESP, 120, 90), mTijFora);
  grupo.add(dentro, fora);
  const mCorte = matSolido(rig, { alb: "#7A4A3C", gloss: 18, spec: 0.08, clear: 0.1, wrap: 0.35, rimK: 0.3, duplo: true });
  for (const a of [CORTE_A, CORTE_B]) {
    const g = new THREE.PlaneGeometry(Z0 - Z1, ESP);
    const m = new THREE.Mesh(g, mCorte);
    m.rotation.y = Math.PI / 2;
    const r = R_TUN + ESP / 2;
    m.position.set(Math.cos(a) * r, Math.sin(a) * r, (Z0 + Z1) / 2);
    m.rotateX(a);
    grupo.add(m);
  }

  // passarelas e canal
  const mPiso = matSolido(rig, { alb: "#8C8782", gloss: 20, spec: 0.1, clear: 0.15, wrap: 0.35, rimK: 0.2 });
  const larguraPiso = 2 * Math.sqrt(R_TUN * R_TUN - Y_PISO * Y_PISO);
  for (const lado of [-1, 1]) {
    const w = larguraPiso / 2 - 0.75;
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, Z0 - Z1), mPiso);
    p.position.set(lado * (0.75 + w / 2), Y_PISO - 0.15, (Z0 + Z1) / 2);
    grupo.add(p);
  }
  const canal = new THREE.Mesh(new THREE.PlaneGeometry(1.5, Z0 - Z1, 8, 60), matAgua(rig, { cor: "#6F8090", alfa: 0.85, onda: 0.4 }));
  canal.rotation.x = -Math.PI / 2;
  canal.position.set(0, Y_PISO - 0.32, (Z0 + Z1) / 2);
  grupo.add(canal);

  // lâmpadas de serviço (bolinhas quentes) na parede esquerda; luz delas entra no shader do tijolo
  const lamps = [-3, -9, -14.5, -26].map((z) => new THREE.Vector3(-2.45, 1.2, z));
  const mLamp = matSolido(rig, { alb: "#FFE9C4", emis: "#FFD7A0", emisK: 2.2, gloss: 10, spec: 0, clear: 0 });
  lamps.forEach((p, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mLamp);
    m.position.copy(p);
    grupo.add(m);
    (mTij.uniforms.uLampP.value as THREE.Vector3[])[i].copy(p);
  });

  // bloco gigante de gordura: elipsoide deformado por ruído (frente achatada), preso pelas paredes e pelo piso
  const gBloco = new THREE.SphereGeometry(1, 128, 72);
  const pos = gBloco.getAttribute("position") as THREE.BufferAttribute;
  const RZ = 7;
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k);
    const y = pos.getY(k);
    const z = pos.getZ(k);
    const n = fbm3(x * 1.7 + 3.1, y * 1.7, z * 2.4, 5);
    const n2 = fbm3(x * 5.3, y * 5.3 + 1.7, z * 6.1, 3);
    const k1 = 1 + 0.16 * n + 0.04 * n2;
    const rxy = Math.hypot(x, y);
    const cil = rxy > 1e-5 ? Math.pow(rxy, 0.28) / rxy : 0;
    let px = x * cil * (R_TUN - 0.1) * k1;
    let py = y * cil * (R_TUN - 0.1) * k1;
    let pz = z * RZ * (z > 0 ? 0.36 : 1) * (1 + 0.08 * n);
    const r = Math.hypot(px, py);
    const lim = R_TUN - 0.04;
    if (r > lim) {
      px *= lim / r;
      py *= lim / r;
    }
    py = Math.max(py, Y_PISO - 0.3);
    pos.setXYZ(k, px, py, Z_BLOCO - RZ * 0.36 + pz);
  }
  gBloco.computeVertexNormals();
  const mBloco = matGordura(rig, { grao: 0.5, crosta: "#F0E4BE", crosta2: "#E2CF78" });
  mBloco.uniforms.uRimCol = { value: linear("#FFE9C0", 0.35) };
  const bloco = new THREE.Mesh(gBloco, mBloco);
  grupo.add(bloco);

  // plaquinha 2017 na parede (objeto discreto)
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 256;
  const cx = cv.getContext("2d")!;
  cx.fillStyle = "#2B3B5C";
  cx.fillRect(0, 0, 512, 256);
  cx.strokeStyle = "#D9E1EE";
  cx.lineWidth = 14;
  cx.strokeRect(14, 14, 484, 228);
  cx.fillStyle = "#F2F5FA";
  cx.font = "bold 170px sans-serif";
  cx.textAlign = "center";
  cx.textBaseline = "middle";
  cx.fillText("2017", 256, 136);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const placa = new THREE.Group();
  const placaFrente = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  placaFrente.position.z = 0.026;
  const placaCorpo = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.53, 0.05, 2, 0.02), matMetal(rig, { tint: "#C9D2DE", escova: 0.4, base: 0.4 }));
  placa.add(placaCorpo, placaFrente);
  grupo.add(placa);

  // escada de manutenção (pequena) encostada na parede, perto do bloco
  const mFerro = matMetal(rig, { tint: "#B9C1CC", escova: 0.3, escala: [6, 6], base: 0.5 });
  const escada = new THREE.Group();
  for (const lado of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 10), mFerro);
    t.position.set(lado * 0.2, 0.75, 0);
    escada.add(t);
  }
  for (let k = 0; k < 5; k++) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.4, 8), mFerro);
    d.rotation.z = Math.PI / 2;
    d.position.set(0, 0.2 + k * 0.28, 0);
    escada.add(d);
  }
  grupo.add(escada);
  const sombraE = criaSombra(0.7, 0.35, 0.35);
  grupo.add(sombraE.mesh);

  // carrinho pequeno de manutenção
  const carrinho = new THREE.Group();
  const mCar = matSolido(rig, { alb: "#E0A33A", gloss: 50, spec: 0.35, clear: 0.4, wrap: 0.3, rimK: 0.5 });
  const cacamba = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.28, 0.36, 2, 0.04), mCar);
  cacamba.position.y = 0.3;
  carrinho.add(cacamba);
  const mRoda = matSolido(rig, { alb: "#222428", gloss: 20, spec: 0.1, clear: 0.1 });
  for (const lx of [-0.2, 0.2])
    for (const lz of [-0.14, 0.14]) {
      const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16), mRoda);
      rd.rotation.x = Math.PI / 2;
      rd.position.set(lx, 0.08, lz);
      carrinho.add(rd);
    }
  const alca = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 8), mFerro);
  alca.rotation.z = 0.9;
  alca.position.set(0.38, 0.52, 0);
  carrinho.add(alca);
  grupo.add(carrinho);
  const sombraC = criaSombra(0.8, 0.5, 0.4);
  grupo.add(sombraC.mesh);

  return { grupo, rig, fundo, bokeh, mTij, mTijFora, bloco, mBloco, placa, escada, sombraE, carrinho, sombraC, lamps, mLamp };
};
export type Esgoto = ReturnType<typeof criaEsgoto>;
