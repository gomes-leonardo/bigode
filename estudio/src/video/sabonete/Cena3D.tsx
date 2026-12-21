// Cena 3D do Short do sabonete: um único ThreeCanvas com os dois cenários (B banheiro, M mundo micro), cada um num
// lugar do mundo; só o cenário do quadro fica visível (a troca acontece com a lente coberta pela bolha). Câmera,
// estados e batidas saem de linha.ts (função pura do quadro): nada guarda estado entre quadros.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { CENTRO_SABAO, criaBanheiro, CUBA, MAOS, RALO, ROT_SABAO, SABONETEIRA, Y_FUNDO_CUBA, Y_FUNDO_SAB } from "../../../kit/sabonete/banheiro";
import { criaMicro, L_CAUDA, N_CAMPO, N_MIC, N_MICROBIOS, N_MOL, POR_MIC, R_CAB, topoGordura, topoPele } from "../../../kit/sabonete/micro";
import { naSuperficieSabao, SAB } from "../../../kit/sabonete/sdf";
import { criaLente } from "../../../kit/sabonete/mats";
import { criaVinheta } from "../../../kit/oleo/materiais";
import { rng } from "../../../kit/oleo/base";
import { C0, type Cam, type Conj, camera, clamp, conjEm, EASE_OBJ, lente, lerp, mola, OFFSET, PASSANTES, setBolhaMergulho, smooth, tauDe } from "./linha";

const M4 = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const Q2 = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;
const esconde = (m: THREE.InstancedMesh, i: number) => {
  M4.makeScale(0, 0, 0);
  m.setMatrixAt(i, M4);
};
const poe = (m: THREE.InstancedMesh, i: number, p: THREE.Vector3, s: number | THREE.Vector3, q: THREE.Quaternion = Q2.identity()) => {
  if (typeof s === "number") S.setScalar(Math.max(s, 0));
  else S.copy(s);
  if (S.x <= 1e-5 || S.y <= 1e-5 || S.z <= 1e-5) return esconde(m, i);
  M4.compose(p, q, S);
  m.setMatrixAt(i, M4);
};
/** pulso que sobe e volta (0 -> 1 -> 0) em d quadros, curva suave */
const pulso = (f: number, f0: number, d: number) => {
  const t = clamp((f - f0) / d);
  return Math.sin(Math.PI * t) * (t > 0 && t < 1 ? 1 : 0);
};
const h = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;

// ------------------------------------------------------------------ mundo
const criaMundo = () => {
  const raiz = new THREE.Group();
  const B = criaBanheiro();
  const M = criaMicro();
  const gB = new THREE.Group();
  gB.position.set(...OFFSET.B);
  gB.add(B.grupo);
  const gM = new THREE.Group();
  gM.position.set(...OFFSET.M);
  gM.add(M.grupo);
  raiz.add(gB, gM);
  const vin = criaVinheta(0.5);
  raiz.add(vin.mesh);
  const lenteO = criaLente();
  raiz.add(lenteO.mesh);
  setBolhaMergulho(B.bolhas[0].p);
  const caixa0B = B.rig.uBoxD.value[0].clone();
  const caixa0M = M.rig.uBoxD.value[0].clone();
  const conj: Record<Conj, THREE.Object3D> = { B: gB, M: gM };

  // gotas do sabonete: 26 paradas + 8 escorrendo (período 265 quadros) + 2 das batidas
  const r = rng(404);
  const gotasP = Array.from({ length: 26 }, () => {
    const ang = r() * TAU;
    const y = -0.2 + r() * 1.35;
    const s = naSuperficieSabao(ang, y);
    return { P: s.P, N: s.N, r: 0.09 + 0.12 * Math.pow(r(), 1.5) };
  });
  const gotasE = Array.from({ length: 8 }, (_, i) => ({ ang: (i / 8) * TAU + 0.3 + 0.4 * r(), fase: Math.floor(r() * 265), r: 0.13 + 0.06 * r() }));
  // tabela de pontos na lateral para as gotas que escorrem (y de 0,9 até -1,05)
  const tabLateral = (ang: number) => Array.from({ length: 24 }, (_, k) => naSuperficieSabao(ang, 0.9 - (1.95 * k) / 23));
  const tabsE = gotasE.map((g) => tabLateral(g.ang));
  const tabBatida = tabLateral(0.55); // gota da batida (S01 0,35 s / S10 24,97 s)

  // micro: posições na esfera (fibonacci) e no anel
  const fib = (n: number) => Array.from({ length: n }, (_, k) => {
    const y = 1 - (2 * (k + 0.5)) / n;
    const rr = Math.sqrt(1 - y * y);
    const th = k * 2.399963;
    return new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
  });
  const esferas = POR_MIC.map((n) => fib(n));
  const rM = rng(99);
  const espalhado = POR_MIC.map((n) => Array.from({ length: n }, () => new THREE.Vector3((rM() - 0.5) * 2, (rM() - 0.5) * 2, (rM() - 0.5) * 2).normalize().multiplyScalar(4 + 3 * rM())));
  const CENTROS_MIC = [new THREE.Vector3(...C0), new THREE.Vector3(-6.2, -1.6, -5.5), new THREE.Vector3(6.6, -0.6, -4.5), new THREE.Vector3(-3.8, 2.6, -9), new THREE.Vector3(4.2, 3.2, -10)];
  return { raiz, B, M, conj, lenteO, caixa0B, caixa0M, gotasP, gotasE, tabsE, tabBatida, esferas, espalhado, CENTROS_MIC };
};
type Mundo = ReturnType<typeof criaMundo>;

const posCam = (c: Cam) => {
  const az = (c.az * Math.PI) / 180;
  const el = (c.el * Math.PI) / 180;
  const o = OFFSET[c.conj];
  const alvo = new THREE.Vector3(c.alvo[0] + o[0], c.alvo[1] + o[1], c.alvo[2] + o[2]);
  const pos = alvo.clone().add(new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(c.d));
  return { pos, alvo };
};

const interpTab = (tab: { P: THREE.Vector3; N: THREE.Vector3 }[], u: number) => {
  const x = clamp(u) * (tab.length - 1);
  const i = Math.min(tab.length - 2, Math.floor(x));
  const t = x - i;
  return { P: tab[i].P.clone().lerp(tab[i + 1].P, t), N: tab[i].N.clone().lerp(tab[i + 1].N, t).normalize() };
};

const plDe = (f: number) => (f < 164 ? 1 : f < 337 ? 2 : f < 490 ? 3 : f < 600 ? 4 : f < 797 ? 5 : f < 918 ? 6 : f < 1036 ? 7 : f < 1243 ? 8 : f < 1406 ? 9 : 10);

// ------------------------------------------------------------------ pose das mãos
const POSE_D = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.85, -Math.PI / 2, 0, "XYZ"));
const POSE_E = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.85, Math.PI / 2, 0, "XYZ"));
const maos = (f: number, pl: number) => {
  // centro, meia-distância entre as palmas e esfregar (período 30 quadros)
  let c = MAOS.clone();
  let sep = 1.45;
  let esf = 0;
  if (pl === 6) esf = smooth(797, 812, f);
  if (pl === 8) esf = 0.35 * (1 - smooth(1180, 1215, f));
  if (pl === 9) {
    const k = EASE_OBJ(clamp((f - 1250) / 60));
    c = MAOS.clone().lerp(new THREE.Vector3(-2.0, 15.5, 1.0), k);
    sep = lerp(1.45, 2.4, k);
    c.y += 0.25 * Math.sin((f / 106) * TAU);
  }
  const w = (f / 30) * TAU;
  const dD = new THREE.Vector3(0, 1.1 * Math.sin(w), 0.7 * Math.cos(w)).multiplyScalar(esf);
  return { c, sep, dD };
};

/** aplica o quadro f em todos os objetos (tudo recalculado a partir de f) */
export const aplicaQuadro = (m: Mundo, f: number, cam: THREE.PerspectiveCamera) => {
  const conjV = conjEm(f);
  const c = { ...camera(f), conj: conjV };
  for (const k of Object.keys(m.conj) as Conj[]) m.conj[k].visible = k === conjV;
  const { pos, alvo } = posCam(c);
  cam.position.copy(pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(alvo);
  cam.fov = c.fov;
  cam.near = c.conj === "B" ? 0.05 : 0.05;
  cam.far = 600;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  const tau = tauDe(f);
  const pl = plDe(f);

  // ---- lente: bolha cobrindo + bolhas desfocadas passando
  const ln = lente(f);
  const LU = m.lenteO.mat.uniforms;
  LU.uT.value = tau;
  LU.uCobre.value = ln.cobre;
  LU.uAbre.value = ln.abre;
  const pass = LU.uPass.value as THREE.Vector4[];
  const passCor = LU.uPassCor.value as THREE.Vector3[];
  pass.forEach((p) => p.set(0, 0, 0, 0));
  let np = 0;
  for (const p of PASSANTES) {
    const t = (f - (p.f - p.dur / 2)) / p.dur;
    if (t <= 0 || t >= 1 || np >= 6) continue;
    const k = t * t * (3 - 2 * t);
    const a = Math.min(1, Math.sin(Math.PI * t) * 1.6);
    pass[np].set(lerp(p.x0, p.x1, k), lerp(p.y0, p.y1, k), p.r, a);
    passCor[np].set(...((conjV === "B" ? [0.75, 0.88, 1.0] : [0.55, 0.8, 1.0]) as [number, number, number]));
    np++;
  }

  if (conjV === "B") aplicaBanheiro(m, f, tau, pl, cam);
  else aplicaMicro(m, f, tau, pl, cam);
};

// ================================================================== banheiro
const aplicaBanheiro = (m: Mundo, f: number, tau: number, pl: number, cam: THREE.PerspectiveCamera) => {
  const B = m.B;
  B.bokeh.mat.uniforms.uT.value = tau;
  B.mBolha.uniforms.uT.value = tau;
  B.mBolhaMao.uniforms.uT.value = tau;
  B.mPoca.uniforms.uT.value = tau;
  B.mJato.uniforms.uT.value = tau;
  B.mRede.uniforms.uT.value = tau;
  B.mAguaCuba.uniforms.uT.value = tau;

  // ---- brilho especular deslizando (caixa de luz principal gira em torno de y): S01 21, S09 1374, S10 1498
  const desliza = pl === 1 ? pulso(f, 21, 44) : pl === 9 ? pulso(f, 1374, 40) : pl === 10 ? pulso(f, 1498, 44) : 0;
  B.rig.uBoxD.value[0].copy(m.caixa0B).applyAxisAngle(Y, 0.75 * desliza).normalize();

  // ---- sabonete
  const giro = pl === 1 ? (8 * Math.PI) / 180 * mola(f, 63, 34, 0.75) : 0;
  B.sabao.rotation.y = ROT_SABAO + giro;
  const mS = B.mSabao.uniforms;
  mS.uContorno.value = pl === 2 ? smooth(221, 233, f) * (1 - smooth(300, 320, f) * 0.5) : 0;
  mS.uDissolve.value = pl === 2 ? 0.62 * smooth(308, 334, f) : 0;
  mS.uEspumaCobre.value = pl === 9 ? 0.9 * smooth(1300, 1350, f) : 0;
  mS.uT.value = tau;
  const matSab = B.sabao.matrixWorld.clone();
  B.sabao.updateMatrix();
  matSab.copy(B.sabao.matrix);
  const noSabao = (p: THREE.Vector3) => p.clone().applyMatrix4(matSab);

  // ---- gotas no sabonete
  let gi = 0;
  for (const g of m.gotasP) {
    const p = noSabao(g.P.clone().add(g.N.clone().multiplyScalar(g.r * 0.55)));
    S.set(g.r, g.r * 0.8, g.r);
    poe(B.gotas, gi++, p, S.clone());
  }
  for (let i = 0; i < m.gotasE.length; i++) {
    const g = m.gotasE[i];
    const ph = (((tau + g.fase) % 265) + 265) % 265;
    const u = EASE_OBJ(clamp((ph - 20) / 150)) * 0.85 + clamp((ph - 20) / 150) * 0.15;
    const cresce = smooth(0, 16, ph) * (1 - smooth(200, 222, ph));
    const s = interpTab(m.tabsE[i], u);
    const p = noSabao(s.P.clone().add(s.N.clone().multiplyScalar(g.r * 0.5)));
    poe(B.gotas, gi++, p, new THREE.Vector3(g.r, g.r * (1.25 + 0.4 * u), g.r).multiplyScalar(cresce));
  }
  // gota da batida: no quadro 0 parada no alto; desce em 21 (S01). No S10 (1498) desce uma segunda gota que some
  // antes do fim; a primeira fica parada no alto (estado do quadro 0).
  {
    const uA = pl === 1 ? EASE_OBJ(clamp((f - 21) / 70)) : 0;
    const sA = interpTab(m.tabBatida, uA);
    const rA = 0.2;
    poe(B.gotas, gi++, noSabao(sA.P.clone().add(sA.N.clone().multiplyScalar(rA * 0.5))), new THREE.Vector3(rA, rA * (1.2 + 0.5 * uA), rA));
    const uB = pl === 10 ? EASE_OBJ(clamp((f - 1498) / 60)) : 0;
    const kB = pl === 10 ? smooth(1478, 1494, f) * (1 - smooth(1560, 1574, f)) : 0;
    const sB = interpTab(m.tabBatida.map((t) => ({ P: t.P.clone().add(new THREE.Vector3(0.6, 0, 0.4)), N: t.N })), uB);
    poe(B.gotas, gi++, noSabao(sB.P.clone().add(sB.N.clone().multiplyScalar(0.1))), new THREE.Vector3(0.18, 0.18 * (1.2 + 0.5 * uB), 0.18).multiplyScalar(kB));
  }
  for (; gi < 40; gi++) esconde(B.gotas, gi);
  B.gotas.instanceMatrix.needsUpdate = true;

  // ---- espuma (bolinhas): respira (período 159), tufo do topo gira com o sabonete, espuma nova no S09
  const centro = CENTRO_SABAO;
  const qGiro = new THREE.Quaternion().setFromAxisAngle(Y, giro);
  B.bolas.forEach((b, i) => {
    let p = b.p;
    let k = 1;
    if (b.grupo === 1 && giro !== 0) p = b.p.clone().sub(centro).applyQuaternion(qGiro).add(centro);
    if (b.grupo === 2) k = pl === 9 ? mola(f, 1300 + b.t * 40, 28, 0.7) : 0;
    const resp = 1 + 0.05 * Math.sin((tau / 159) * TAU + b.t * TAU);
    poe(B.espuma, i, p, b.r * resp * k);
  });
  B.espuma.instanceMatrix.needsUpdate = true;
  // bolhas iridescentes: respiram (106), a 1 estoura no S01 (42), 2 e 3 crescem; a 0 cresce no mergulho
  B.bolhas.forEach((b, i) => {
    let k = 1 + 0.06 * Math.sin((tau / 106) * TAU + b.t * TAU);
    if (pl === 1) {
      if (i === 1) k *= 1 - EASE_OBJ(clamp((f - 42) / 12));
      if (i === 2 || i === 3) k *= 0.72 + 0.28 * mola(f, 42 + (i - 2) * 6, 30, 0.6);
      if (i === 0) k *= 1 + 0.45 * smooth(88, 112, f);
    }
    let p = b.p;
    if (i > 0 && b.p.y > CENTRO_SABAO.y + 0.6 && giro !== 0) p = b.p.clone().sub(centro).applyQuaternion(qGiro).add(centro);
    poe(B.bolhasM, i, p, b.r * k);
  });
  B.bolhasM.instanceMatrix.needsUpdate = true;

  // ---- poça balança (S02 191) e pingos da borda (S02 248)
  const balanca = pl === 2 ? pulso(f, 189, 60) : 0;
  B.mPoca.uniforms.uOnda.value = 0.45 + 1.1 * balanca;
  B.poca.position.y = Y_FUNDO_SAB + 0.2 + 0.08 * balanca * Math.sin((f - 189) * 0.5);
  const PINGOS = [248, 257, 268, 281, 293];
  PINGOS.forEach((f0, i) => {
    if (pl !== 2) return esconde(B.pingos, i);
    const forma = smooth(f0 - 16, f0, f);
    const cai = clamp((f - f0) / 16);
    const chao = smooth(f0 + 16, f0 + 28, f);
    const x = -2.4 + 1.3 * i;
    const zr = 7.05 * Math.sqrt(Math.max(0, 1 - (x / 4.9) ** 2)) + 0.05;
    const p = new THREE.Vector3(SABONETEIRA.x + x, 2.15 - 2.12 * cai * cai, SABONETEIRA.z + zr + 0.2 * cai);
    const r0 = 0.2;
    poe(B.pingos, i, p, new THREE.Vector3(r0 * (1 + chao * 1.4), r0 * (1.2 + 0.6 * cai) * (1 - 0.8 * chao), r0 * (1 + chao * 1.4)).multiplyScalar(forma * (1 - chao)));
  });
  for (let i = PINGOS.length; i < 10; i++) esconde(B.pingos, i);
  B.pingos.instanceMatrix.needsUpdate = true;

  // ---- partículas que se soltam (S02 308): sobem e se espalham
  for (let i = 0; i < 80; i++) {
    if (pl !== 2) {
      esconde(B.particulas, i);
      continue;
    }
    const f0 = 306 + h(i, 1) * 14;
    const k = clamp((f - f0) / 40);
    const x = (h(i, 2) - 0.5) * 5.0;
    const z = (h(i, 3) - 0.5) * 7.6;
    const p0 = noSabao(new THREE.Vector3(x, 1.0, z));
    const p = p0.add(new THREE.Vector3((h(i, 4) - 0.5) * 2 * k, 0.3 + 3.2 * EASE_OBJ(k), (h(i, 5) - 0.5) * 2 * k));
    poe(B.particulas, i, p, (0.06 + 0.09 * h(i, 6)) * smooth(f0, f0 + 10, f));
  }
  B.particulas.instanceMatrix.needsUpdate = true;

  // ---- pia, torneira e água
  const naPia = pl === 6 || pl === 8 || pl === 9;
  const jatoK = pl === 8 ? EASE_OBJ(clamp((f - 1039) / 16)) : 0;
  const jatoFim = pl === 9 ? EASE_OBJ(clamp((f - 1250) / 18)) : 0;
  B.jato.visible = (pl === 8 && f >= 1039) || (pl === 9 && jatoFim < 0.999);
  B.mJato.uniforms.uIni.value = pl === 9 ? -0.1 : 1 - 1.1 * jatoK;
  B.mJato.uniforms.uFim.value = pl === 9 ? 1 - 1.1 * jatoFim : 1.1;
  const agua = pl === 8 ? smooth(1052, 1080, f) : pl === 9 ? 1 - smooth(1262, 1300, f) : 0;
  B.redemoinho.visible = agua > 0.002;
  B.mRede.uniforms.uOpac.value = agua;
  B.mRede.uniforms.uSujo.value = pl === 8 ? smooth(1150, 1184, f) * (1 - smooth(1222, 1242, f)) : 0;
  B.aguaCuba.visible = agua > 0.002 || pl === 9;
  B.mAguaCuba.uniforms.uOpac.value = pl === 9 ? 0.6 + 0.4 * agua : agua;
  void naPia;

  // ---- mãos
  const vMaos = (pl === 6 && f < 843) || pl === 8 || pl === 9;
  B.maoD.visible = vMaos;
  B.maoE.visible = vMaos;
  const mp = maos(f, pl);
  B.maoD.position.copy(mp.c).add(new THREE.Vector3(mp.sep, 0, 0)).add(mp.dD);
  B.maoD.quaternion.copy(POSE_D);
  B.maoE.position.copy(mp.c).add(new THREE.Vector3(-mp.sep, 0, 0)).sub(mp.dD.clone().multiplyScalar(0.6));
  B.maoE.quaternion.copy(POSE_E);
  B.maoD.updateMatrixWorld(true);
  B.maoE.updateMatrixWorld(true);
  const mD = B.maoD.children[0].matrixWorld;
  const mE = B.maoE.children[0].matrixWorld;
  const naMao = (i: number, desloc = 0) => {
    const a = B.amostrasMao[i % B.amostrasMao.length];
    const mm = i % 2 === 0 ? mD : mE;
    const p = a.p.clone().add(a.n.clone().multiplyScalar(desloc)).applyMatrix4(mm);
    return p;
  };
  // brilho que desliza nas mãos limpas (S09 1374) e mãos mais brilhantes no S09
  B.vMao.frente.uniforms.uRefl.value = pl === 9 ? 0.9 + 0.4 * smooth(1262, 1285, f) : 0.9;

  // espuma nas mãos: S06 cresce ao esfregar; S08 escorre (1126) e cai na cuba
  for (let i = 0; i < 220; i++) {
    let k = 0;
    let p = V;
    if (pl === 6 && f < 843) {
      k = smooth(800 + h(i, 7) * 16, 812 + h(i, 7) * 16, f);
      p = naMao(i * 3 + 1, 0.1);
    } else if (pl === 8) {
      const desce = EASE_OBJ(clamp((f - 1126 - h(i, 8) * 14) / 36));
      k = 1 - smooth(1150 + h(i, 9) * 20, 1170 + h(i, 9) * 20, f);
      p = naMao(i * 3 + 1, 0.1).add(new THREE.Vector3(0, -9 * desce, 4 * desce));
    }
    if (k <= 0.001) esconde(B.espumaMao, i);
    else poe(B.espumaMao, i, p, (0.22 + 0.32 * h(i, 10)) * k);
  }
  B.espumaMao.instanceMatrix.needsUpdate = true;

  // bolhas com sujeira e micróbios presos (S06 e S08) — caminho: na mão -> arrastadas -> redemoinho -> ralo
  for (let i = 0; i < 28; i++) {
    const r = 0.55 + 0.45 * h(i, 11);
    let k = 0;
    let p = new THREE.Vector3();
    if (pl === 6 && f < 843) {
      k = smooth(806 + h(i, 12) * 14, 820 + h(i, 12) * 14, f);
      p = naMao(i * 5 + 2, r * 0.9);
    } else if (pl === 8) {
      const p0 = naMao(i * 5 + 2, r * 0.9);
      const arrasta = EASE_OBJ(clamp((f - 1095 - h(i, 13) * 16) / 50));
      const ang0 = h(i, 14) * TAU;
      const rad0 = 5 + 3 * h(i, 15);
      const espir = clamp((f - 1150 - h(i, 16) * 10) / 75);
      const ang = ang0 + espir * 5;
      const rad = rad0 * (1 - EASE_OBJ(espir) * 0.92);
      const pCuba = new THREE.Vector3(RALO.x + Math.cos(ang) * rad, Y_FUNDO_CUBA + 0.2 + r * 0.6, RALO.z + Math.sin(ang) * rad);
      p = p0.clone().lerp(pCuba, arrasta);
      p.y += Math.sin(Math.PI * arrasta) * 2.5;
      k = 1 - EASE_OBJ(clamp((f - 1212 - h(i, 17) * 12) / 14));
    }
    if (k <= 0.001) {
      esconde(B.bolhasMao, i);
      esconde(B.microbinhos, i);
      for (let j = 0; j < 18; j++) esconde(B.cabecinhas, i * 18 + j);
      continue;
    }
    poe(B.bolhasMao, i, p, r * k);
    poe(B.microbinhos, i, p.clone().add(new THREE.Vector3(0.08, -0.05, 0)), r * 0.38 * k);
    for (let j = 0; j < 18; j++) {
      const y = 1 - (2 * (j + 0.5)) / 18;
      const rr = Math.sqrt(1 - y * y);
      const th = j * 2.399963 + (tau / 318) * TAU;
      poe(B.cabecinhas, i * 18 + j, p.clone().add(new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr).multiplyScalar(r * k)), r * 0.13 * k);
    }
  }
  B.bolhasMao.instanceMatrix.needsUpdate = true;
  B.microbinhos.instanceMatrix.needsUpdate = true;
  B.cabecinhas.instanceMatrix.needsUpdate = true;

  // flocos acinzentados que vieram do sabonete (S08): presos nas mãos, descem a partir de 1150, giram no ralo
  for (let i = 0; i < 26; i++) {
    if (pl !== 8) {
      esconde(B.flocos, i);
      continue;
    }
    const p0 = naMao(i * 7 + 4, 0.05);
    const arr = EASE_OBJ(clamp((f - 1150 - h(i, 18) * 12) / 34));
    const espir = clamp((f - 1176 - h(i, 19) * 8) / 60);
    const ang = h(i, 20) * TAU + espir * 6;
    const rad = (3 + 3.5 * h(i, 21)) * (1 - 0.95 * EASE_OBJ(espir));
    const pC = new THREE.Vector3(RALO.x + Math.cos(ang) * rad, Y_FUNDO_CUBA + 0.35, RALO.z + Math.sin(ang) * rad);
    const p = p0.lerp(pC, arr);
    const k = 1 - EASE_OBJ(clamp((f - 1222 - h(i, 22) * 10) / 12));
    E.set(h(i, 23) * 6 + f * 0.05, h(i, 24) * 6, 0);
    Q.setFromEuler(E);
    poe(B.flocos, i, p, new THREE.Vector3(0.42, 0.1, 0.32).multiplyScalar((0.8 + 0.6 * h(i, 25)) * k), Q);
  }
  B.flocos.instanceMatrix.needsUpdate = true;

  // respingos do jato nas mãos (S08) e gotinhas nas mãos limpas (S09)
  const impacto = new THREE.Vector3(MAOS.x, MAOS.y + 4.5, MAOS.z - 1.6);
  for (let i = 0; i < 90; i++) {
    if (pl === 8 && f >= 1048 && i >= 30) {
      const per = 30;
      const ph = (((tau + h(i, 26) * per) % per) + per) % per;
      const t = ph / per;
      const dir = new THREE.Vector3(Math.cos(h(i, 27) * TAU), 0, Math.sin(h(i, 27) * TAU));
      const v0 = 3 + 4 * h(i, 28);
      const p = impacto.clone().add(dir.multiplyScalar(v0 * t)).add(new THREE.Vector3(0, 3.0 * t - 9 * t * t, 0));
      const k = smooth(1048, 1060, f) * Math.sin(Math.PI * t) * (1 - smooth(1205, 1225, f));
      poe(B.respingos, i, p, (0.08 + 0.1 * h(i, 29)) * k);
    } else if (pl === 9 && i < 40) {
      const p = naMao(i * 11 + 6, 0.12);
      const k = smooth(1262 + h(i, 30) * 10, 1274 + h(i, 30) * 10, f);
      poe(B.respingos, i, p, new THREE.Vector3(0.16, 0.2, 0.16).multiplyScalar((0.7 + 0.6 * h(i, 31)) * k));
    } else esconde(B.respingos, i);
  }
  B.respingos.instanceMatrix.needsUpdate = true;
  void cam;
  void CUBA;
  void SAB;
};

// ================================================================== mundo micro
const molecula = (M: Mundo["M"], i: number, p: THREE.Vector3, dir: THREE.Vector3, s: number, cab = 1) => {
  if (s <= 0.001) {
    esconde(M.cabecas, i);
    esconde(M.caudas, i);
    return;
  }
  const d = dir.clone().normalize();
  Q.setFromUnitVectors(X, d);
  poe(M.cabecas, i, p, s * cab);
  poe(M.caudas, i, p.clone().add(d.clone().multiplyScalar(R_CAB * 0.75 * s)), s, Q);
};

const aplicaMicro = (m: Mundo, f: number, tau: number, pl: number, cam: THREE.PerspectiveCamera) => {
  const M = m.M;
  M.bokeh.mat.uniforms.uT.value = tau;
  M.mCauda.uniforms.uT.value = tau;
  M.mCauda.uniforms.uAmp.value = 0.2 + (pl === 3 ? 0.22 * smooth(440, 452, f) : pl === 5 ? 0.18 * pulso(f, 600, 40) : 0);
  M.rig.uBoxD.value[0].copy(m.caixa0M).applyAxisAngle(Y, 0.25 * Math.sin((tau / 795) * TAU));
  const deriva = (i: number) => new THREE.Vector3(Math.sin((tau / 795) * TAU + i) * 0.5, Math.cos((tau / 530) * TAU + i * 1.7) * 0.4, 0);
  const giroLivre = (i: number) => {
    const c0 = M.campo[i];
    const a = (tau / 530) * TAU * (0.5 + c0.f) + c0.giro;
    return c0.dir.clone().applyAxisAngle(Y, a).applyAxisAngle(X, 0.3 * Math.sin(a * 0.7));
  };

  // ---------------- moléculas soltas (0 = a grande)
  for (let i = 0; i < N_CAMPO; i++) {
    const c0 = M.campo[i];
    let p = c0.p.clone().add(deriva(i));
    let dir = giroLivre(i);
    let s = c0.s;
    let cab = 1;
    if (pl === 1) {
      if (i === 0) p = new THREE.Vector3(2.5, 8.5, -2);
    } else if (pl === 3) {
      const ent = mola(f, 338 + h(i, 40) * 18, 40, 0.8);
      const fora = c0.p.clone().normalize().multiplyScalar(7);
      p = p.clone().add(fora.multiplyScalar(1 - ent));
      s *= 0.3 + 0.7 * Math.min(1, ent);
      const alinha = EASE_OBJ(clamp((f - 469 - h(i, 41) * 8) / 22));
      dir = dir.lerp(new THREE.Vector3(-1, -0.25, 0.1).normalize(), alinha).normalize();
      if (i === 0) {
        const vem = mola(f, 389, 34, 0.7);
        p = new THREE.Vector3(5.5, 3.5, -4).lerp(new THREE.Vector3(0, 0.25, 0), Math.min(1.05, vem));
        const gira = (f - 391) / 60;
        dir = new THREE.Vector3(-Math.cos(gira * 1.4), -0.22, Math.sin(gira * 1.4)).normalize();
        s = 1.3;
        cab = 1 + 0.32 * pulso(f, 418, 26);
      } else {
        // as outras ficam ao fundo (não passam na frente da grande)
        p.z = Math.min(p.z, -3.5);
      }
    } else if (pl === 4) {
      p.z = Math.min(p.z, -5) - 4;
      dir = new THREE.Vector3(-1, -0.25, 0.1).normalize();
      if (i === 0) {
        p = new THREE.Vector3(0, 0.25, 0);
        const vira = EASE_OBJ(clamp((f - 517) / 22));
        dir = new THREE.Vector3(0.4, -1, 0.2).normalize().lerp(new THREE.Vector3(-1, -0.12, 0), vira).normalize();
        s = 1.3;
      }
    } else if (pl === 5) {
      const tg = topoGordura(0, 0);
      if (i === 0) {
        const aponta = mola(f, 603, 30, 0.7);
        dir = new THREE.Vector3(-1, -0.12, 0).lerp(new THREE.Vector3(0.05, -1, 0.02), Math.min(1, aponta)).normalize();
        const desce = EASE_OBJ(clamp((f - 683) / 26));
        p = new THREE.Vector3(0, lerp(0.25, tg + 2.35 * 1.3, desce), 0);
        s = 1.3;
      } else if (i <= 26) {
        // pousam na gordura: 1-14 já estão em volta (683), 15-26 chegam de longe (769)
        const ang = h(i, 42) * TAU;
        const rad = 2.4 + 7 * h(i, 43);
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad * 0.8 - 1.5;
        const alvoY = topoGordura(x, z) + 2.35 * c0.s;
        let pr = new THREE.Vector3(x, alvoY + 2.2 + h(i, 44) * 1.5, z);
        if (i <= 14) {
          const desce = EASE_OBJ(clamp((f - 683 - h(i, 45) * 14) / 22));
          pr = pr.lerp(new THREE.Vector3(x, alvoY, z), desce);
        } else {
          const chega = EASE_OBJ(clamp((f - 769 - (i - 15) * 2) / 26));
          const de = new THREE.Vector3(x + Math.sign(x || 1) * 16, alvoY + 5, z - 3);
          pr = de.lerp(new THREE.Vector3(x, alvoY, z), chega);
          s *= chega > 0 ? 1 : 0;
        }
        p = pr;
        dir = new THREE.Vector3(0.12 * Math.sin(i), -1, 0.1 * Math.cos(i)).normalize();
      } else {
        p.y += 5;
        p.z -= 8;
      }
    } else if (pl === 6 || pl === 7) {
      // fundo: soltas ao longe
      p = p.clone().add(new THREE.Vector3(0, 3, -10));
      if (i === 0) s = 1;
    } else {
      s = 0;
    }
    molecula(M, i, p, dir, s, cab);
  }

  // ---------------- micelas (S06 anel -> S07 esfera; S07 outras se formam)
  let base = N_CAMPO;
  for (let k = 0; k < N_MIC; k++) {
    const n = POR_MIC[k];
    const C = m.CENTROS_MIC[k].clone();
    if (k > 0) C.y += 0.6 * Math.sin((tau / 530) * TAU + k) + (pl === 7 ? 1.5 * smooth(1004, 1035, f) : 0);
    const giroMic = (tau / 795) * TAU * (k % 2 ? -1 : 1);
    for (let j = 0; j < n; j++) {
      const idx = base + j;
      let s = 0;
      let p = C.clone();
      let dir = new THREE.Vector3(0, -1, 0);
      const R = k === 0 ? 2.3 : 1.7;
      const sm = k === 0 ? 0.62 : 0.5;
      const esf = m.esferas[k][j].clone().applyAxisAngle(Y, giroMic);
      const espa = m.espalhado[k][j].clone().add(new THREE.Vector3(0, 0, 0));
      if (k === 0 && (pl === 6 || pl === 7)) {
        // anel: as primeiras 24 formam o círculo (arco que fecha), as outras ficam numa casca solta atrás
        const noAnel = j < 24;
        const angA = (j / 24) * TAU;
        const fecha = pl === 7 ? 1 : EASE_OBJ(clamp((f - 885) / 22));
        const arco = lerp(0.82, 1, fecha);
        const pAnel = new THREE.Vector3(Math.cos(angA * arco + 0.6), Math.sin(angA * arco + 0.6), 0).multiplyScalar(R);
        const pCasca = esf.clone().multiplyScalar(R * 1.9).add(new THREE.Vector3(0, 0, -1.5));
        const pEsp = espa.clone();
        const junta = pl === 7 ? 1 : EASE_OBJ(clamp((f - 851 - h(j, 50) * 10) / 26));
        let pr = pEsp.lerp(noAnel ? pAnel : pCasca, junta);
        if (pl === 7) {
          const fechaEsf = EASE_OBJ(clamp((f - 919 - h(j, 51) * 8) / 24));
          pr = (noAnel ? pAnel : pCasca).clone().lerp(esf.clone().multiplyScalar(R), fechaEsf);
        }
        p = C.clone().add(pr);
        dir = C.clone().sub(p).normalize(); // caudas para dentro
        if (junta < 0.3 && pl === 6) dir = dir.lerp(new THREE.Vector3(Math.sin(j), Math.cos(j * 1.3), 0.3).normalize(), 1 - junta / 0.3).normalize();
        s = sm * (pl === 6 ? smooth(836, 850, f) : 1);
        // translúcida (974): as cabeças afinam e mostram o que está preso
        if (pl === 7) s *= 1 - 0.22 * smooth(974, 990, f);
      } else if (k > 0 && pl === 7) {
        const forma = EASE_OBJ(clamp((f - 1002 - (k - 1) * 4 - h(j, 52) * 10) / 28));
        p = C.clone().add(espa.clone().multiplyScalar(1.3).lerp(esf.clone().multiplyScalar(R), forma));
        dir = C.clone().sub(p).normalize();
        s = sm * smooth(1000 + (k - 1) * 4, 1012 + (k - 1) * 4, f);
      }
      molecula(M, idx, p, dir, s);
    }
    base += n;
  }
  M.cabecas.instanceMatrix.needsUpdate = true;
  M.caudas.instanceMatrix.needsUpdate = true;
  // halo de destaque da molécula grande (S03 391-470): realce suave
  const halo = 0;
  M.haloCab.visible = halo > 0.003;
  if (M.haloCab.visible) {
    const m0 = new THREE.Matrix4();
    M.cabecas.getMatrixAt(0, m0);
    M.haloCab.position.setFromMatrixPosition(m0);
    M.haloCab.scale.setScalar(1.3 * (1 + 0.32 * pulso(f, 418, 26)));
    M.mHalo.uniforms.uOpac.value = halo;
  }

  // ---------------- água (S04): massa de gotinhas que vem para a cabeça
  const cabeca = new THREE.Vector3(0, 0.25, 0);
  const W = new THREE.Vector3(3.3, 0.5, -1.6);
  for (let i = 0; i < 90; i++) {
    if (pl !== 4) {
      esconde(M.agua, i);
      continue;
    }
    const a = h(i, 60), b = h(i, 61), c = h(i, 62);
    const th = a * TAU, ph = Math.acos(2 * b - 1);
    const dirU = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
    const massa = W.clone().add(dirU.clone().multiplyScalar(1.45 * Math.cbrt(c))).add(new THREE.Vector3(Math.sin((tau / 106) * TAU + i) * 0.08, Math.cos((tau / 159) * TAU + i) * 0.08, 0));
    const aproxima = EASE_OBJ(clamp((f - 517) / 30));
    massa.lerp(massa.clone().add(new THREE.Vector3(-1.4, -0.1, 0)), aproxima);
    let p = massa;
    let r = 0.13 + 0.15 * h(i, 63);
    // 544: as primeiras 30 se juntam na cabeça; 568: mais 30 fecham em volta
    const grupo = i < 30 ? 544 : i < 60 ? 568 : -1;
    if (grupo > 0) {
      const k = EASE_OBJ(clamp((f - grupo - h(i, 64) * 10) / 24));
      const s = 1.3;
      const naCab = cabeca.clone().add(dirU.clone().multiplyScalar(R_CAB * s + 0.12 + 0.1 * h(i, 65)));
      p = massa.clone().lerp(naCab, k);
      r *= lerp(1, 0.75, k);
    }
    const ent = smooth(486, 500, f);
    poe(M.agua, i, p, r * ent);
  }
  M.agua.instanceMatrix.needsUpdate = true;

  // ---------------- pele e gordura (S05 sobe na 656; S06/S07 de chão)
  const peleVis = pl === 5 || pl === 6 || pl === 7;
  const sobe = pl === 5 ? EASE_OBJ(clamp((f - 650) / 26)) : 1;
  for (const o of [M.pele, M.gordura, M.bordaGord]) {
    o.visible = peleVis;
    o.position.y = -6 * (1 - sobe);
  }
  M.mGord.uniforms.uOpac.value = 1;

  // ---------------- pedaços de gordura (dentro das micelas)
  for (let k = 0; k < N_MIC; k++) {
    let s = 0;
    const C = m.CENTROS_MIC[k].clone();
    if (k > 0) C.y += 0.6 * Math.sin((tau / 530) * TAU + k) + (pl === 7 ? 1.5 * smooth(1004, 1035, f) : 0);
    if (k === 0 && pl === 6) s = 1.0 * smooth(834, 846, f);
    if (k === 0 && pl === 7) s = 1.0;
    if (k > 0 && pl === 7) s = 0.72 * smooth(1000 + k * 4, 1014 + k * 4, f);
    E.set(0.3 * k, (tau / 795) * TAU, 0.2);
    Q.setFromEuler(E);
    poe(M.blocos, k, C, s, Q);
  }
  M.blocos.instanceMatrix.needsUpdate = true;
  M.mBloco.uniforms.uEmisK.value = 0.3 + (pl === 7 ? 0.35 * smooth(974, 990, f) : 0);

  // ---------------- micróbios (carinha virada para a câmera)
  const camLocal = cam.position.clone().sub(new THREE.Vector3(1000, 0, 0));
  for (let i = 0; i < N_MICROBIOS; i++) {
    let s = 0;
    let p = new THREE.Vector3();
    if (pl === 5 && i < 12) {
      const ang = h(i, 70) * TAU;
      const rad = 1.2 + 6 * h(i, 71);
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad * 0.7 - 0.8;
      p = new THREE.Vector3(x, topoPele(x, z) + 0.42, z);
      s = 0.4 * mola(f, 737 + i * 3, 26, 0.55);
    } else if ((pl === 6 || pl === 7) && i < 2) {
      p = new THREE.Vector3(...C0).add(new THREE.Vector3(i === 0 ? -0.42 : 0.45, i === 0 ? 0.12 : -0.2, 0.55));
      s = 0.36 * (pl === 6 ? smooth(834, 846, f) : 1 + 0.25 * mola(f, 974, 26, 0.6));
    } else if (pl === 7 && i >= 2 && i < 6) {
      const k = i - 1;
      const C = m.CENTROS_MIC[k].clone();
      C.y += 0.6 * Math.sin((tau / 530) * TAU + k) + 1.5 * smooth(1004, 1035, f);
      p = C.add(new THREE.Vector3(0.1, 0, 0.35));
      s = 0.3 * smooth(1002 + k * 4, 1016 + k * 4, f);
    }
    if (s <= 0.001) {
      esconde(M.corpos, i);
      esconde(M.olhos, i * 2);
      esconde(M.olhos, i * 2 + 1);
      esconde(M.sorrisos, i);
      continue;
    }
    p.y += 0.05 * Math.sin((tau / 30) * TAU + i * 1.3);
    M4.lookAt(camLocal, p, Y);
    Q.setFromRotationMatrix(M4);
    poe(M.corpos, i, p, s, Q);
    const ol = (x: number) => new THREE.Vector3(x, 0.25, 0.9).applyQuaternion(Q).multiplyScalar(s).add(p);
    poe(M.olhos, i * 2, ol(-0.3), 0.13 * s, Q);
    poe(M.olhos, i * 2 + 1, ol(0.3), 0.13 * s, Q);
    poe(M.sorrisos, i, new THREE.Vector3(0, -0.05, 0.93).applyQuaternion(Q).multiplyScalar(s).add(p), s, Q);
  }
  M.corpos.instanceMatrix.needsUpdate = true;
  M.olhos.instanceMatrix.needsUpdate = true;
  M.sorrisos.instanceMatrix.needsUpdate = true;
  void N_MOL;
  void L_CAUDA;
};

export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => criaMundo(), []);
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  aplicaQuadro(mundo, f, cam);
  React.useLayoutEffect(() => {
    aplicaQuadro(mundo, f, cam);
  });
  return <primitive object={mundo.raiz} />;
};

export { criaMundo };
