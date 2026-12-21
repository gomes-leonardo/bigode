// Cena 3D do Short "lavar o frango cru": um único ThreeCanvas com a cozinha inteira (pia, bancada, cooktop,
// embalagem). Câmera, estados e batidas saem de linha.ts (função pura do quadro): nada guarda estado entre quadros.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { criaVinheta } from "../../../kit/oleo/materiais";
import { linear } from "../../../kit/oleo/base";
import { BANDEJA, BICA, ESC_PANELA, ESPONJA, FRANGO_PIA, PANELA, PIA, TIGELA, criaCozinha, type Cozinha } from "../../../kit/frango/cozinha";
import { geoFrango } from "../../../kit/frango/frango";
import { type Cam, GOTA_S01, camera, clamp, EASE_OBJ, lerp, mola, navyK, planoDe, posGotaS01, smooth, tauDe } from "./linha";

const hh = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7 + 0.123) * 43758.5453;
  return x - Math.floor(x);
};

const criaMundo = () => {
  const raiz = new THREE.Group();
  const K = criaCozinha();
  raiz.add(K.grupo);
  const vin = criaVinheta(0.5);
  raiz.add(vin.mesh);
  const pontos = geoFrango().pontos;
  // pontos do peito / coxas (lado de cima) para as bactérias grudadas
  const pele = pontos.filter((p) => p.n.y > 0.35 && p.p.y > 0.15).slice(0, 46);
  const caixa0 = K.rig.uBoxD.value[0].clone();
  const caixa0T = K.rig.uBoxT.value[0].clone();
  return { raiz, K, vin, pele, caixa0, caixa0T };
};
type Mundo = ReturnType<typeof criaMundo>;

const posCam = (c: Cam) => {
  const az = (c.az * Math.PI) / 180;
  const el = (c.el * Math.PI) / 180;
  const alvo = new THREE.Vector3(...c.alvo);
  const pos = alvo.clone().add(new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(c.d));
  return { pos, alvo };
};

const M4 = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const S = new THREE.Vector3();
const X = new THREE.Vector3();
const Y = new THREE.Vector3();
const Z = new THREE.Vector3();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

/** contador de instâncias de um InstancedMesh (o que sobra fica com escala 0) */
class Pool {
  i = 0;
  constructor(public m: THREE.InstancedMesh) {}
  set(mat: THREE.Matrix4) {
    if (this.i < this.m.count) this.m.setMatrixAt(this.i++, mat);
  }
  fecha() {
    for (let k = this.i; k < this.m.count; k++) this.m.setMatrixAt(k, ZERO);
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** matriz com o eixo z = n (rosto da bactéria para fora), x tangente girado por ang */
const baseNormal = (p: THREE.Vector3, n: THREE.Vector3, ang: number, s: number, afasta: number) => {
  Z.copy(n).normalize();
  const ref = Math.abs(Z.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  X.crossVectors(ref, Z).normalize();
  Y.crossVectors(Z, X);
  const c = Math.cos(ang);
  const si = Math.sin(ang);
  const x2 = X.clone().multiplyScalar(c).addScaledVector(Y, si);
  const y2 = Y.clone().multiplyScalar(c).addScaledVector(X, -si);
  M4.makeBasis(x2, y2, Z);
  Q.setFromRotationMatrix(M4);
  S.setScalar(s);
  M4.compose(p.clone().addScaledVector(Z, afasta * s), Q, S);
  return M4;
};
/** matriz de bactéria olhando para a câmera */
const baseCamera = (p: THREE.Vector3, cam: THREE.Vector3, ang: number, s: number) => baseNormal(p, cam.clone().sub(p), ang, s, 0);

/** gotícula esticada na direção da velocidade */
const matGota = (p: THREE.Vector3, v: THREE.Vector3, r: number) => {
  const vl = v.length();
  Y.copy(vl > 1e-6 ? v : new THREE.Vector3(0, 1, 0)).normalize();
  const ref = Math.abs(Y.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  X.crossVectors(Y, ref).normalize();
  Z.crossVectors(X, Y);
  M4.makeBasis(X, Y, Z);
  Q.setFromRotationMatrix(M4);
  const est = Math.min(0.9, vl * 5.5);
  S.set(r * (1 - 0.15 * est), r * (1 + est), r * (1 - 0.15 * est));
  M4.compose(p, Q, S);
  return M4;
};

type Gota = { p: THREE.Vector3; v: THREE.Vector3; r: number; bact: number };

/** gotícula balística: nasce em f0 em o com velocidade v (unid./quadro), gravidade g; vive vida quadros */
const balistica = (f: number, f0: number, o: THREE.Vector3, v: THREE.Vector3, g: number, vida: number, r: number, bact = 0): Gota | null => {
  const t = f - f0;
  if (t < 0 || t > vida) return null;
  const p = o.clone().addScaledVector(v, t);
  p.y -= 0.5 * g * t * t;
  const vv = v.clone();
  vv.y -= g * t;
  const k = smooth(0, 5, t) * (1 - smooth(vida - 8, vida, t));
  return { p, v: vv, r: r * k, bact: bact * k };
};

/** queda vertical até a superfície em yAlvo, no quadro fBate, com respingo radial de nR gotinhas */
const queda = (f: number, fBate: number, alvo: THREE.Vector3, r: number, seed: number, out: Gota[], bact = 0) => {
  const dur = 26;
  const t = f - (fBate - dur);
  if (t < 0) return;
  if (f <= fBate) {
    const u = t / dur;
    const p = alvo.clone();
    p.y += 3.2 * (1 - u * u);
    p.x -= 0.25 * (1 - u);
    out.push({ p, v: new THREE.Vector3(0.01, -0.25 * u - 0.02, 0), r: r * smooth(0, 6, t) * (1 - 0.6 * smooth(fBate - 2, fBate, f)), bact });
    return;
  }
  // respingo: gotinhas em coroa
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + hh(seed, k) * 0.8;
    const sp = 0.03 + 0.02 * hh(seed + 3, k);
    const g = balistica(f, fBate, alvo.clone().add(new THREE.Vector3(0, 0.03, 0)), new THREE.Vector3(Math.cos(a) * sp, 0.045 + 0.02 * hh(seed, k + 9), Math.sin(a) * sp), 0.006, 16, r * 0.38);
    if (g) out.push(g);
  }
};

export const aplicaQuadro = (m: Mundo, f: number, cam: THREE.PerspectiveCamera, dbg?: Cam) => {
  const K: Cozinha = m.K;
  const c = dbg ?? camera(f);
  const { pos, alvo } = posCam(c);
  cam.position.copy(pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(alvo);
  cam.fov = c.fov;
  cam.near = 0.05;
  cam.far = 300;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  const tau = tauDe(f);
  const pl = planoDe(f) + 1; // 1..9

  // ---- fundo: grafite azulado (pia) <-> azul-noite com luzinhas frias (demais)
  const nk = navyK(f);
  K.fundo.mat.uniforms.uBase.value.copy(linear("#101418")).lerp(linear("#0E1630"), nk);
  K.fundo.mat.uniforms.uTopo.value.copy(linear("#0B0F14")).lerp(linear("#0B1024"), nk);
  K.bokeh.mat.uniforms.uT.value = f;
  K.bokeh.u.uFade.value = 0.25 + 0.75 * nk;
  K.mParede.uniforms.uBase.value.copy(linear("#161C23")).lerp(linear("#1A2240"), nk);
  // poça de luz na bancada: fechada na pia (quadro 0 e planos da pia), aberta na bancada e no fogão
  const pocaPia = pl === 1 ? 1 - smooth(110, 165, f) : pl === 9 ? smooth(1430, 1490, f) : pl === 2 || pl === 3 || pl === 6 ? 1 : 0;
  K.mBanc.uniforms.uPoca.value.set(-0.3, 0, -0.3, lerp(60, 5.5, pocaPia));
  K.mBanc.uniforms.uPocaMin.value = lerp(1, 0.32, pocaPia);

  // ---- brilho especular deslizando pela pele (caixa 0 gira em volta do eixo vertical)
  let ang = 0;
  if (pl === 1) ang = 0.55 * smooth(21, 62, f) - 0.25 * smooth(100, 150, f);
  else if (pl === 9) ang = 0.5 * smooth(1492, 1530, f) - 0.5 * smooth(1536, 1578, f);
  else if (pl === 2 || pl === 6) ang = 0.3 * Math.sin(((f - (pl === 2 ? 188 : 901)) / 150) * Math.PI);
  K.rig.uBoxD.value[0].copy(m.caixa0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ang).normalize();
  K.rig.uBoxT.value[0].copy(m.caixa0T).applyAxisAngle(new THREE.Vector3(0, 1, 0), ang).normalize();

  // ---- frango da pia (leve órbita de 8 graus no S01; volta ao ângulo do quadro 0 no loop)
  const giro = pl === 1 ? ((8 * Math.PI) / 180) * EASE_OBJ(clamp((f - 66) / 40)) : pl === 9 ? 0 : (6 * Math.PI) / 180;
  K.fPia.grupo.rotation.y = FRANGO_PIA.rotY + giro;
  K.fPia.grupo.updateMatrixWorld(true);
  const Mf = K.fPia.grupo.matrixWorld;
  const Nf = new THREE.Matrix3().getNormalMatrix(Mf);
  const impLocal = new THREE.Vector3(-0.2, 0.68, 0.0);
  const IMP = impLocal.clone().applyMatrix4(Mf);

  // ---- jato da torneira (entra descendo no S02 em 5,43 s)
  let jatoFim = 1; // fração do comprimento até o frango
  if (pl === 2) jatoFim = EASE_OBJ(clamp((f - 322) / 18));
  const jatoVis = pl !== 7 && pl !== 8 && jatoFim > 0.001;
  K.jato.mesh.visible = jatoVis;
  const comp = BICA.y - IMP.y;
  K.jato.mesh.position.set(BICA.x, BICA.y, BICA.z);
  K.jato.mesh.scale.set(0.11, Math.max(0.001, comp * jatoFim), 0.11);
  K.jato.mat.uniforms.uT.value = tau;
  K.jato.mat.uniforms.uComp.value = comp;
  // película de água sobre a pele
  const filmeQ = pl === 2 ? smooth(328, 343, f) : pl === 6 ? 1 + 0.6 * smooth(1030, 1046, f) * (1 - smooth(1066, 1090, f)) : pl === 3 ? 1.15 : 1;
  if (K.fPia.mFilme) {
    K.fPia.mFilme.uniforms.uT.value = tau;
    K.fPia.mFilme.uniforms.uQtd.value = pl === 7 || pl === 8 ? 0 : filmeQ;
    K.fPia.mFilme.uniforms.uImpacto.value.copy(impLocal);
  }
  // lâmina de água no fundo da cuba, correndo para o ralo
  K.lamina.mat.uniforms.uT.value = tau;
  K.lamina.mat.uniforms.uOpac.value = pl === 3 ? 0.55 + 0.5 * smooth(428, 446, f) : 0.45;

  // ---- frango da panela / bandeja
  const fp = K.fPan;
  fp.grupo.visible = pl === 7 || pl === 8 || pl === 9;
  fp.grupo.scale.setScalar(ESC_PANELA);
  const yPan = PANELA.y + 0.09 + 0.48 * ESC_PANELA;
  const naPanela = new THREE.Vector3(PANELA.x, yPan, PANELA.z);
  fp.grupo.position.copy(naPanela);
  fp.grupo.rotation.set(0, -0.9, 0);
  fp.pele.uniforms.uCalor.value = 0;
  fp.pele.uniforms.uCoz.value = 0;
  if (pl === 7) {
    fp.pele.uniforms.uCalor.value = 0.18 * smooth(1103, 1150, f) + 0.14 * smooth(1130, 1160, f);
    fp.pele.uniforms.uCoz.value = smooth(1196, 1226, f);
  }
  if (pl === 8) {
    // sai da bandeja (21,20 s) em arco e entra na panela (22,10 s)
    const naBandeja = new THREE.Vector3(BANDEJA.x, 0.12 + 0.48 * ESC_PANELA, BANDEJA.z);
    const u = EASE_OBJ(clamp((f - 1272) / 54));
    const meio = new THREE.Vector3((BANDEJA.x + PANELA.x) / 2, 2.4, 0.45);
    const a = naBandeja.clone().lerp(meio, u);
    const b = meio.clone().lerp(naPanela, u);
    fp.grupo.position.copy(a.lerp(b, u));
    fp.grupo.rotation.set(0.25 * Math.sin(Math.PI * u), -0.3 - 0.6 * u, 0.15 * Math.sin(Math.PI * u));
  }
  K.fBan.grupo.visible = false;

  // ---- bactérias (todas num InstancedMesh só)
  const pb = new Pool(K.bact);
  const wig = (i: number, amp: number) => amp * Math.sin(f * 0.21 + i * 1.7) + amp * 0.5 * Math.sin(f * 0.37 + i * 0.9);
  const naPele = (pl === 2 || pl === 3 || pl === 4 || pl === 6 || pl === 7);
  if (naPele) {
    m.pele.forEach((pt, i) => {
      let s = 1;
      if (pl === 2) s = mola(f, (i < 24 ? 218 : 270) + (i % 24) * 0.8, 18, 0.55);
      if (pl === 6) s = mola(f, 999 + i * 0.6, 18, 0.55);
      if (s <= 0.001) return;
      const p = pt.p.clone().applyMatrix4(Mf);
      const n = pt.n.clone().applyMatrix3(Nf).normalize();
      const amp = pl === 2 ? 0.25 * smooth(244, 256, f) : pl === 3 ? 0.18 : pl === 6 ? 0.14 + 0.22 * smooth(1034, 1046, f) : 0.12;
      const sc = (0.62 + 0.35 * hh(i, 1)) * Math.min(1.12, s);
      pb.set(baseNormal(p, n, hh(i, 2) * 6.28 + wig(i, amp), sc, 0.03));
    });
  }
  // bactérias do frango da panela (S07): encolhem com o calor e somem suavemente
  if (pl === 7) {
    fp.grupo.updateMatrixWorld(true);
    const Mp = fp.grupo.matrixWorld;
    const Np = new THREE.Matrix3().getNormalMatrix(Mp);
    m.pele.slice(0, 40).forEach((pt, i) => {
      const s = 1 - EASE_OBJ(clamp((f - (1157 + (i % 22) * 1.4)) / 30));
      if (s <= 0.002) return;
      const p = pt.p.clone().applyMatrix4(Mp);
      const n = pt.n.clone().applyMatrix3(Np).normalize();
      pb.set(baseNormal(p, n, hh(i, 2) * 6.28 + wig(i, 0.25 * (1 - s)), ESC_PANELA * (0.9 + 0.4 * hh(i, 1)) * s, 0.03));
    });
  }

  // ---- gotículas
  const gotas: Gota[] = [];
  const g0 = 0.0042;
  // (a) spray contínuo do jato batendo no frango (ciclos de 30 quadros, variação por ciclo)
  const spray = (n: number, forca: number, relogio: number) => {
    for (let i = 0; i < n; i++) {
      const P = 30;
      const fase = hh(i, 5) * P;
      const ciclo = Math.floor((relogio + fase) / P);
      const t = relogio + fase - ciclo * P;
      const a = hh(i, ciclo) * Math.PI * 2;
      const vh = (0.03 + 0.04 * hh(i + 7, ciclo)) * forca;
      const vy = (0.05 + 0.05 * hh(i + 13, ciclo)) * forca;
      const r = 0.03 + 0.045 * hh(i + 21, ciclo);
      const g = balistica(t, 0, IMP.clone().add(new THREE.Vector3(0, 0.02, 0)), new THREE.Vector3(Math.cos(a) * vh, vy, Math.sin(a) * vh), g0, 26, r, i % 4 === 0 ? 1 : 0);
      if (g) gotas.push(g);
    }
  };
  if (pl === 1 || pl === 9) spray(58, 1.1, tau);
  if (pl === 3 || pl === 6) spray(40, 0.95, f);
  if (pl === 2 && f >= 330) spray(24, 0.8, f);
  if (pl === 4) spray(30, 0.7, f);
  // (b) S01: gotícula grande (0,35 s), arco com bactérias (0,75 s), a gotícula seguida e o respingo na bancada
  const grande = (f0: number) => {
    const g = balistica(f, f0, IMP.clone().add(new THREE.Vector3(-0.1, 0.05, 0.05)), new THREE.Vector3(-0.055, 0.085, 0.035), g0, 46, 0.12, 1);
    if (g) gotas.push(g);
  };
  if (pl === 1) {
    grande(21);
    for (let k = 0; k < 12; k++) {
      const a = Math.PI * (0.15 + 0.7 * (k / 11)) + 0.2 * hh(k, 40);
      const lado = k % 2 === 0 ? 1 : -1;
      const g = balistica(f, 45 + (k % 4), IMP.clone(), new THREE.Vector3(Math.cos(a) * 0.06 * lado, 0.07 + 0.03 * hh(k, 41), 0.05 * Math.sin(a)), g0 * 0.9, 50, 0.07 + 0.03 * hh(k, 42), k % 3 === 2 ? 0 : 1);
      if (g) gotas.push(g);
    }
    if (f >= GOTA_S01.f0 && f <= GOTA_S01.f1) {
      const p = posGotaS01(f);
      const v = posGotaS01(f + 1).sub(p);
      const k = smooth(GOTA_S01.f0, GOTA_S01.f0 + 6, f) * (1 - 0.7 * smooth(GOTA_S01.f1 - 2, GOTA_S01.f1, f));
      gotas.push({ p, v, r: 0.12 * k, bact: k });
    }
    queda(f, GOTA_S01.f1, new THREE.Vector3(3.55, 0.06, 1.05), 0.12, 77, [], 0);
    if (f > GOTA_S01.f1) {
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2 + hh(k, 50) * 0.5;
        const sp = 0.022 + 0.018 * hh(k, 51);
        const g = balistica(f, GOTA_S01.f1, new THREE.Vector3(3.55, 0.07, 1.05), new THREE.Vector3(Math.cos(a) * sp, 0.04 + 0.025 * hh(k, 52), Math.sin(a) * sp), 0.005, 18, 0.045, k % 3 === 0 ? 1 : 0);
        if (g) gotas.push(g);
      }
    }
  }
  if (pl === 9) grande(1492);
  // (c) S02: a água chega por cima (5,43 s)
  if (pl === 2) {
    for (let k = 0; k < 10; k++) {
      const alvoG = new THREE.Vector3(-0.12 + 0.5 * (hh(k, 60) - 0.5), -0.68, 0.2 + 0.5 * (hh(k, 61) - 0.5));
      queda(f, 330 + Math.floor(10 * hh(k, 62)), alvoG, 0.06 + 0.03 * hh(k, 63), 60 + k, gotas);
    }
  }
  // (d) S03: a água começa a espirrar para cima (8,08 s)
  if (pl === 3) {
    for (let k = 0; k < 16; k++) {
      const a = hh(k, 70) * Math.PI * 2;
      const g = balistica(f, 485 + (k % 5), IMP.clone(), new THREE.Vector3(Math.cos(a) * 0.035, 0.11 + 0.04 * hh(k, 71), Math.sin(a) * 0.035), g0, 40, 0.06 + 0.03 * hh(k, 72), k % 3 === 0 ? 1 : 0);
      if (g) gotas.push(g);
    }
  }
  // (e) S04: câmera lenta do espirro: três rajadas em arco; as bactérias aparecem dentro das gotas em 9,86 s
  if (pl === 4) {
    const gl = 0.0011;
    const bactK = (k: number) => (k % 5 === 4 ? 0 : mola(f, 592 + (k % 9) * 1.2, 18, 0.6));
    for (let k = 0; k < 34; k++) {
      const a = hh(k, 80) * Math.PI * 2;
      const sp = 0.012 + 0.012 * hh(k, 81);
      const g = balistica(f, 508 + (k % 6), IMP.clone(), new THREE.Vector3(Math.cos(a) * sp + 0.004, 0.035 + 0.016 * hh(k, 82), Math.sin(a) * sp), gl, 186, 0.06 + 0.06 * hh(k, 83), 1);
      if (g) gotas.push({ ...g, bact: g.bact * bactK(k) });
    }
    for (let k = 0; k < 26; k++) {
      const a = -0.6 + 1.2 * hh(k, 90);
      const sp = 0.016 + 0.01 * hh(k, 91);
      const g = balistica(f, 535 + (k % 7), IMP.clone(), new THREE.Vector3(Math.cos(a) * sp, 0.048 + 0.014 * hh(k, 92), Math.sin(a) * sp * 0.8), gl, 160, 0.07 + 0.06 * hh(k, 93), 1);
      if (g) gotas.push({ ...g, bact: g.bact * bactK(k + 3) });
    }
    for (let k = 0; k < 26; k++) {
      const a = -0.35 + 0.7 * hh(k, 100);
      const sp = 0.03 + 0.012 * hh(k, 101);
      const o = new THREE.Vector3(0.3 + 0.8 * hh(k, 104), 0.6 + 0.9 * hh(k, 105), IMP.z + 0.4 * (hh(k, 106) - 0.5));
      const g = balistica(f, 622 + (k % 8), o, new THREE.Vector3(Math.cos(a) * sp, 0.02 + 0.012 * hh(k, 102), Math.sin(a) * sp * 0.6 + 0.004), gl, 74, 0.07 + 0.05 * hh(k, 103), 1);
      if (g) gotas.push({ ...g, bact: g.bact * (k % 4 === 3 ? 0 : 1) });
    }
  }
  // (f) S05: as gotas caem na bancada, na esponja e na salada
  if (pl === 5) {
    for (let k = 0; k < 8; k++) {
      const alvoG = new THREE.Vector3(2.75 + 1.0 * hh(k, 110), 0.05, 0.35 + 0.8 * hh(k, 111));
      queda(f, 700 + Math.floor(8 * hh(k, 112)), alvoG, 0.08 + 0.03 * hh(k, 113), 110 + k, gotas, k % 2);
    }
    const topoE = new THREE.Vector3(ESPONJA.x, 0.6, ESPONJA.z);
    for (let k = 0; k < 6; k++) {
      const alvoG = topoE.clone().add(new THREE.Vector3(0.8 * (hh(k, 120) - 0.5), 0, 0.5 * (hh(k, 121) - 0.5)));
      const fb = 781 + Math.floor(6 * hh(k, 122));
      if (f <= fb) queda(f, fb, alvoG, 0.08, 120 + k, gotas, k % 2);
      else {
        // a esponja absorve a gota (achata e encolhe)
        const s = 1 - EASE_OBJ(clamp((f - (811 + k * 2)) / 16));
        if (s > 0.002) gotas.push({ p: alvoG.clone().add(new THREE.Vector3(0, 0.03 * s, 0)), v: new THREE.Vector3(0.0001, 0, 0), r: 0.075 * s, bact: 0 });
        queda(f, fb, alvoG, 0.08, 130 + k, gotas, 0);
      }
    }
    for (let k = 0; k < 9; k++) {
      const a = hh(k, 130) * Math.PI * 2;
      const rr = 0.9 * Math.sqrt(hh(k, 131));
      const alvoG = new THREE.Vector3(TIGELA.x + Math.cos(a) * rr, 1.15 + 0.1 * hh(k, 132), TIGELA.z + Math.sin(a) * rr * 0.8);
      queda(f, 864 + Math.floor(8 * hh(k, 133)), alvoG, 0.085, 140 + k, gotas, k % 2);
    }
    // pontinhos verde-limão (bactérias deitadas) onde as gotas caem
    for (let k = 0; k < 12; k++) {
      const s = mola(f, 727 + k * 1.5, 18, 0.55);
      if (s <= 0.001) continue;
      const p = new THREE.Vector3(2.7 + 1.1 * hh(k, 150), 0.0, 0.3 + 0.9 * hh(k, 151));
      pb.set(baseNormal(p, new THREE.Vector3(0, 1, 0), hh(k, 152) * 6.28 + wig(k, 0.15), 0.62 * s, 0.03));
    }
    for (let k = 0; k < 8; k++) {
      const s = mola(f, 813 + k * 1.6, 18, 0.55);
      if (s <= 0.001) continue;
      const p = new THREE.Vector3(ESPONJA.x + 0.9 * (hh(k, 160) - 0.5), 0.59, ESPONJA.z + 0.55 * (hh(k, 161) - 0.5));
      pb.set(baseNormal(p, new THREE.Vector3(0, 1, 0), hh(k, 162) * 6.28 + wig(k, 0.15), 0.55 * s, 0.03));
    }
    for (let k = 0; k < 9; k++) {
      const s = mola(f, 870 + k * 1.5, 18, 0.55);
      if (s <= 0.001) continue;
      const a = hh(k, 130) * Math.PI * 2;
      const rr = 0.9 * Math.sqrt(hh(k, 131));
      const p = new THREE.Vector3(TIGELA.x + Math.cos(a) * rr, 1.12 + 0.1 * hh(k, 132), TIGELA.z + Math.sin(a) * rr * 0.8);
      pb.set(baseNormal(p, new THREE.Vector3(0.2 * Math.cos(a), 1, 0.2 * Math.sin(a)), hh(k, 172) * 6.28 + wig(k, 0.15), 0.55 * s, 0.03));
    }
  }

  // gotículas -> instâncias (e as bactérias dentro delas, viradas para a câmera)
  const pg = new Pool(K.gotas.mesh);
  gotas.forEach((g, i) => {
    if (g.r <= 0.002) return;
    pg.set(matGota(g.p, g.v, g.r));
    if (g.bact > 0.01) pb.set(baseCamera(g.p, pos, hh(i, 9) * 1.2 - 0.6 + 0.3 * Math.sin(f * 0.15 + i), g.r * 4.2 * g.bact));
  });
  pg.fecha();
  pb.fecha();

  // ---- fogo, panela, tampa, vapor
  const fogo = pl === 7 ? smooth(1103, 1117, f) : pl === 8 || pl === 9 ? 1 : 0;
  K.chamas.mesh.visible = fogo > 0.001;
  K.chamas.mat.uniforms.uT.value = f;
  (K.chamas.mat.uniforms.uQtd as { value: number }).value = fogo;
  K.mBrilho.uniforms.uK.value = fogo * (0.3 + (pl === 7 ? 0.25 * smooth(1130, 1150, f) : 0.1));
  const vq = pl === 7 ? 0.25 * smooth(1105, 1125, f) + 0.6 * smooth(1130, 1150, f) : pl === 8 ? 0.3 + 0.55 * smooth(1380, 1396, f) : pl === 9 ? 0.85 : 0;
  K.vapor.mesh.visible = vq > 0.001;
  K.vapor.mat.uniforms.uT.value = f;
  K.vapor.u.uQtd.value = vq;
  K.vapor.u.uA.value.set(PANELA.x - 0.8, PANELA.y + (pl >= 8 && f >= 1360 ? 1.6 : 1.0), 0);
  K.vapor.u.uB.value.set(PANELA.x + 0.8, PANELA.y + (pl >= 8 && f >= 1360 ? 1.6 : 1.0), 0);
  // tampa: só a partir de 22,60 s (S08), descendo de cima
  const tIn = pl === 8 ? EASE_OBJ(clamp((f - 1352) / 24)) : pl === 9 ? 1 : 0;
  K.tampa.visible = (pl === 8 && f >= 1340) || pl === 9;
  K.tampa.position.set(PANELA.x, PANELA.y + 1.36 + 2.6 * (1 - tIn), PANELA.z);
  K.tampa.rotation.set(0.12 * (1 - tIn), 0, 0);
  K.tampa.scale.setScalar(pl === 9 ? 1 : Math.max(0.001, smooth(1340, 1352, f)));

  // ---- embalagem: o filme desliza para fora antes de o frango sair (S08)
  const fOut = pl === 8 ? EASE_OBJ(clamp((f - 1254) / 18)) : 0;
  K.filmeB.visible = pl === 8 && fOut < 0.999;
  K.filmeB.position.set(BANDEJA.x + 0.6 * fOut, 1.6 * fOut, BANDEJA.z + 2.2 * fOut);
  K.filmeB.rotation.set(-0.5 * fOut, 0, 0);
  K.filmeB.scale.setScalar(Math.max(0.001, 1 - fOut));
  // ---- seta curva menta (21,65 s)
  const rev = pl === 8 ? EASE_OBJ(clamp((f - 1299) / 27)) : 0;
  K.seta.visible = rev > 0.001;
  K.mSeta.uniforms.uRevela.value = rev;
  const pk = pl === 8 ? mola(f, 1318, 16, 0.55) : 0;
  K.ponta.visible = pk > 0.001;
  const fim = K.cSeta.getPointAt(1);
  const tg = K.cSeta.getTangentAt(1);
  K.ponta.position.copy(fim).addScaledVector(tg, 0.15);
  K.ponta.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
  K.ponta.scale.setScalar(Math.max(0.001, pk));
  void PIA;
};

export const Cena3D: React.FC<{ f: number; dbg?: Cam }> = ({ f, dbg }) => {
  const mundo = useMemo(() => criaMundo(), []);
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  aplicaQuadro(mundo, f, cam, dbg);
  React.useLayoutEffect(() => {
    aplicaQuadro(mundo, f, cam, dbg);
  });
  return <primitive object={mundo.raiz} />;
};
