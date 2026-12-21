// Cenário "micro" do kit "sabonete": moléculas de sabão estilizadas (cabeça redonda azul-céu + cauda ondulada
// amarelo-manteiga), massa de água translúcida (gotinhas azul-claras), pele em corte de vidro rosado com camada fina
// de gordura dourada translúcida, pedaços de gordura, micróbios verde-limão com carinhas mínimas e simpáticas.
// Fundo azul-noite com luzinhas frias desfocadas. Unidades arbitrárias (cabeça da molécula = raio 0,5).
import * as THREE from "three";
import { fbm3, rng } from "../oleo/base";
import { grade } from "../oleo/geo";
import { criaFundo, criaRig, matSolido, matVidro, VERT_PADRAO } from "../oleo/materiais";
import { criaBokeh } from "../oleo/vapor";
import { criaGeoMicrobio } from "./sdf";
import { VERT_CAUDA } from "./mats";

export const RIG_MICRO = () =>
  criaRig({
    key: [-0.5, 0.75, 0.45], keyCor: "#E2ECFF", keyK: 1.3,
    fill: [0.8, 0.1, 0.55], fillCor: "#7F95C8", fillK: 0.35,
    rim: [0.3, 0.4, -0.85], rimCor: "#9CC8FF", rimK: 1.1,
    amb: "#22305A", ambK: 0.35,
    chao: "#0E1630", chaoK: 0.4, ceu: "#4B5E92", ceuK: 0.55,
    caixas: [
      { dir: [-0.35, 0.85, 0.4], tan: [1, 0, 0], w: 1.1, h: 0.12, suave: 0.07, cor: "#F0F6FF", k: 2.6 },
      { dir: [0.75, 0.3, 0.6], tan: [0, 1, 0], w: 0.12, h: 1.0, suave: 0.08, cor: "#CFE2FF", k: 2.0 },
      { dir: [0.25, 0.35, -0.9], tan: [0, 1, 0], w: 0.2, h: 0.8, suave: 0.1, cor: "#B8D6FF", k: 1.2 },
      { dir: [-0.8, 0.2, 0.55], tan: [0, 1, 0], w: 0.07, h: 0.8, suave: 0.05, cor: "#FFFFFF", k: 1.6 },
    ],
  });

export const R_CAB = 0.5;
export const L_CAUDA = 2.6;
export const Y_PELE = -6.0; // topo da pele (embaixo da gordura)
export const ESP_GORD = 0.75;
export const N_CAMPO = 60; // moléculas soltas (0 = a molécula grande)
export const N_MIC = 5; // micelas
export const POR_MIC = [46, 30, 30, 26, 26];
export const N_MOL = N_CAMPO + POR_MIC.reduce((a, b) => a + b, 0);
export const N_MICROBIOS = 18;

/** altura do topo da gordura em (x, z) */
export const topoGordura = (x: number, z: number) => Y_PELE + ESP_GORD + 0.18 * fbm3(x * 0.22, 0.5, z * 0.22, 3);
export const topoPele = (x: number, z: number) => Y_PELE + 0.22 * fbm3(x * 0.3 + 4.0, 1.5, z * 0.3, 3);

export const criaMicro = () => {
  const grupo = new THREE.Group();
  const rig = RIG_MICRO();
  const fundo = criaFundo({ base: "#0E1630", baseK: 0.9, halo: "#2C4E9A", haloK: 0.28, haloDir: [0.1, 0.2, -1], haloLarg: 0.6, topo: "#121D40", topoK: 0.9 });
  grupo.add(fundo.mesh);
  const bokeh = criaBokeh({ n: 40, seed: 9, centro: new THREE.Vector3(0, 2, -34), espalha: new THREE.Vector3(34, 26, 6), cores: ["#6FA8FF", "#9CD3FF", "#7FE7C4"], k: 0.3, tam: [0.6, 2.2] });
  grupo.add(bokeh.mesh);

  // ---------------------------------------------------------------- moléculas (cabeças + caudas instanciadas)
  const mCab = matSolido(rig, { alb: "#4FB3E8", gloss: 110, spec: 0.9, clear: 1.0, sss: "#8AD6FF", sssK: 0.35, rimK: 0.7, wrap: 0.3 });
  const cabecas = new THREE.InstancedMesh(new THREE.SphereGeometry(R_CAB, 32, 24), mCab, N_MOL);
  cabecas.frustumCulled = false;
  grupo.add(cabecas);
  const geoCauda = new THREE.CylinderGeometry(0.045, 0.13, L_CAUDA, 14, 40, false);
  geoCauda.rotateZ(-Math.PI / 2); // ao longo de +x
  geoCauda.translate(L_CAUDA / 2, 0, 0);
  const base = matSolido(rig, { alb: "#FFD45C", gloss: 70, spec: 0.6, clear: 0.6, sss: "#FFE08A", sssK: 0.3, rimK: 0.5, wrap: 0.35 });
  const mCauda = new THREE.ShaderMaterial({
    uniforms: { ...base.uniforms, uT: { value: 0 }, uAmp: { value: 0.22 }, uComp: { value: L_CAUDA } },
    vertexShader: VERT_CAUDA,
    fragmentShader: base.fragmentShader,
  });
  const caudas = new THREE.InstancedMesh(geoCauda, mCauda, N_MOL);
  caudas.frustumCulled = false;
  grupo.add(caudas);
  // contorno de destaque (halo suave) da molécula grande: casca de vidro levemente azulada
  const mHalo = matVidro(rig, { alb: "#9CD3FF", aCentro: 0.0, aBorda: 0.5, refl: 0.4, rimK: 0.8, frost: 0, emis: "#4FB3E8", emisK: 0.0 });
  const haloCab = new THREE.Mesh(new THREE.SphereGeometry(R_CAB * 1.35, 32, 24), mHalo);
  haloCab.renderOrder = 45;
  grupo.add(haloCab);

  // ---------------------------------------------------------------- água (gotinhas translúcidas azul-claras)
  const mAgua = matVidro(rig, { alb: "#9FD4F2", aCentro: 0.1, aBorda: 0.55, refl: 0.75, rimK: 0.35, frost: 0.05, fresPow: 2.4, emis: "#4FB3E8", emisK: 0.06, luz: 0.9 });
  const agua = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), mAgua, 90);
  agua.frustumCulled = false;
  agua.renderOrder = 36;
  grupo.add(agua);

  // ---------------------------------------------------------------- pele em corte + gordura
  const X0 = -26, X1 = 26, Z0 = -22, Z1 = 8;
  const corPele = (x: number, z: number): [number, number, number] => {
    const n = fbm3(x * 0.5, 2.0, z * 0.5, 3);
    const k = 0.93 + 0.12 * n;
    return [k, k * 0.98, k * 0.98];
  };
  const topoP = grade(160, 90, (i, j) => {
    const x = X0 + ((X1 - X0) * i) / 160;
    const z = Z0 + ((Z1 - Z0) * j) / 90;
    return { p: new THREE.Vector3(x, topoPele(x, z), z), cor: corPele(x, z) };
  }, true);
  const mPele = matSolido(rig, { alb: "#F3B9B4", gloss: 60, spec: 0.45, clear: 0.55, sss: "#FF9A92", sssK: 0.35, rimK: 0.5, wrap: 0.4 });
  mPele.defines = { ...(mPele.defines ?? {}), USE_VCOR: "" };
  mPele.side = THREE.DoubleSide;
  const pele = new THREE.Group();
  pele.add(new THREE.Mesh(topoP, mPele));
  // face do corte (frente, z = Z1): camadas da pele em vidro rosado (mais escuro embaixo)
  const corte = grade(160, 12, (i, j) => {
    const x = X0 + ((X1 - X0) * i) / 160;
    const yTop = topoPele(x, Z1);
    const y = yTop - (j / 12) * 9;
    const k = 1 - 0.45 * (j / 12);
    const veia = 0.08 * Math.max(0, Math.sin(x * 0.8 + j * 0.6));
    return { p: new THREE.Vector3(x, y, Z1), cor: [k + veia, k * 0.86, k * 0.88] };
  });
  const mCorte = matSolido(rig, { alb: "#F2A9A6", gloss: 40, spec: 0.3, clear: 0.4, sss: "#FF8A80", sssK: 0.45, rimK: 0.3, wrap: 0.5 });
  mCorte.defines = { ...(mCorte.defines ?? {}), USE_VCOR: "" };
  mCorte.side = THREE.DoubleSide;
  pele.add(new THREE.Mesh(corte, mCorte));
  grupo.add(pele);
  const geoGord = grade(160, 90, (i, j) => {
    const x = X0 + ((X1 - X0) * i) / 160;
    const z = Z0 + ((Z1 - Z0) * j) / 90;
    return { p: new THREE.Vector3(x, topoGordura(x, z), z) };
  }, true);
  const mGord = matVidro(rig, { alb: "#D9A53A", aCentro: 0.16, aBorda: 0.55, refl: 0.55, rim: "#FFE7A0", rimK: 0.3, frost: 0.1, fresPow: 2.5, emis: "#F2B33A", emisK: 0.05, luz: 0.85, duplo: true });
  const gordura = new THREE.Mesh(geoGord, mGord);
  gordura.renderOrder = 30;
  grupo.add(gordura);
  // borda da gordura no corte (faixa dourada)
  const bordaG = grade(160, 2, (i, j) => {
    const x = X0 + ((X1 - X0) * i) / 160;
    const y = topoPele(x, Z1) + (topoGordura(x, Z1) - topoPele(x, Z1)) * (j / 2);
    return { p: new THREE.Vector3(x, y, Z1 + 0.01) };
  });
  const bordaGord = new THREE.Mesh(bordaG, mGord);
  bordaGord.renderOrder = 31;
  grupo.add(bordaGord);

  // pedaços de gordura (dentro das micelas): vidro dourado
  const mBloco = matVidro(rig, { alb: "#E0AE40", aCentro: 0.4, aBorda: 0.8, refl: 0.7, rim: "#FFE7A0", rimK: 0.4, frost: 0.1, emis: "#FFC94A", emisK: 0.15, luz: 1.0 });
  const geoBloco = new THREE.IcosahedronGeometry(1, 4);
  {
    const p = geoBloco.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      v.multiplyScalar(1 + 0.16 * fbm3(v.x * 1.4 + 2, v.y * 1.4, v.z * 1.4, 3));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geoBloco.computeVertexNormals();
  }
  const blocos = new THREE.InstancedMesh(geoBloco, mBloco, N_MIC);
  blocos.frustumCulled = false;
  blocos.renderOrder = 28;
  grupo.add(blocos);

  // ---------------------------------------------------------------- micróbios (corpo + olhinhos + sorriso)
  const mMic = matSolido(rig, { alb: "#A8D84A", gloss: 55, spec: 0.5, clear: 0.55, sss: "#CDF27A", sssK: 0.4, rimK: 0.55, wrap: 0.4 });
  const corpos = new THREE.InstancedMesh(criaGeoMicrobio(), mMic, N_MICROBIOS);
  corpos.frustumCulled = false;
  grupo.add(corpos);
  const mOlho = matSolido(rig, { alb: "#13233A", gloss: 120, spec: 1.2, clear: 0.9, rimK: 0.2 });
  const olhos = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), mOlho, N_MICROBIOS * 2);
  olhos.frustumCulled = false;
  grupo.add(olhos);
  const geoSorriso = new THREE.TorusGeometry(0.26, 0.055, 8, 24, Math.PI * 0.8);
  geoSorriso.rotateZ(Math.PI + Math.PI * 0.1);
  const sorrisos = new THREE.InstancedMesh(geoSorriso, mOlho, N_MICROBIOS);
  sorrisos.frustumCulled = false;
  grupo.add(sorrisos);

  // ---------------------------------------------------------------- sementes fixas das moléculas soltas
  const r = rng(2024);
  const campo = Array.from({ length: N_CAMPO }, (_, i) => {
    const p = new THREE.Vector3((r() - 0.5) * 20, -3.0 + r() * 15, -13 + r() * 16);
    if (i === 0) p.set(0, 0, 0);
    const th = r() * Math.PI * 2;
    const ph = Math.acos(2 * r() - 1);
    return { p, dir: new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)), giro: r() * 6.28, f: r(), s: 0.85 + 0.3 * r() };
  });

  void VERT_PADRAO;
  return { grupo, rig, fundo, bokeh, cabecas, caudas, mCauda, mCab, haloCab, mHalo, agua, mAgua, pele, gordura, bordaGord, mGord, blocos, mBloco, corpos, olhos, sorrisos, campo };
};
export type Micro = ReturnType<typeof criaMicro>;
