// Cena 3D do Short do óleo: um único ThreeCanvas com os dois cenários (K cozinha + cano em corte, L esgoto de
// Londres), cada um num lugar do mundo; só o cenário do plano atual fica visível. Câmera, estados e batidas saem
// de linha.ts (função pura do quadro): nada guarda estado entre quadros.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { criaCozinha, LABIO, raioCubaEm } from "../../../kit/oleo/cozinha";
import { criaEsgoto, R_TUN, Y_PISO, Z_BLOCO } from "../../../kit/oleo/esgoto";
import { L_TOTAL, R_IN, Y_HORIZ, Y_RALO, noCano, radial, relevo, sDeX } from "../../../kit/oleo/cano";
import { criaVinheta } from "../../../kit/oleo/materiais";
import { tremida } from "../../../kit/oleo/base";
import { type Cam, type Conj, GARRAFA_X, GARRAFA_Z, OFFSET, camera, clamp, EASE_OBJ, lerp, mola, smooth, tauDe } from "./linha";

// ------------------------------------------------------------------ espessuras (unidades de 10 cm)
const espCrosta = (s: number, th: number) => 0.035 + 0.085 * relevo(s, th, 0);
const xDeS = (s: number) => 0.9 + (s - sDeX(0.9));
/** perfil ao longo do cano da faixa de gordura / massa (x de 4,6 a 8,2, bordas macias) */
const perfilFaixa = (s: number) => {
  const x = xDeS(s);
  return smooth(4.4, 5.3, x) * (1 - smooth(7.6, 8.6, x));
};
const perfilFecha = (s: number) => {
  const x = xDeS(s);
  return smooth(4.9, 5.9, x) * (1 - smooth(7.0, 8.2, x));
};
/** peso por ângulo: mais grosso embaixo (gravidade), fino em cima */
const pesoFundo = (th: number) => 0.4 + 0.6 * (0.5 + 0.5 * Math.cos(th - Math.PI));

type EstadoMassa = { faixa: number; fecha: number; pedra: number };
const estadoMassa = (f: number): EstadoMassa => {
  if (f < 408 || f >= 929) return { faixa: 0, fecha: 0, pedra: 0 };
  const faixa = 0.13 * mola(f, 433, 40, 0.7) + 0.035 * smooth(532, 548, f) + 0.05 * smooth(653, 668, f);
  const pedra = f < 547 ? 0 : 0.55 * smooth(627, 645, f) + 0.45 * smooth(680, 694, f);
  const fecha = f < 731 ? 0 : EASE_OBJ(clamp((f - 734) / 26));
  return { faixa, fecha, pedra: f >= 731 ? 1 : pedra };
};
const espMassaExtra = (s: number, th: number, e: EstadoMassa, rel2: number) => {
  const base = e.faixa * perfilFaixa(s) * pesoFundo(th) * (0.6 + 0.6 * rel2);
  const alvoFecha = (R_IN - 0.075) - espCrosta(s, th);
  return base + Math.max(0, alvoFecha - base) * e.fecha * perfilFecha(s);
};

const criaMundo = () => {
  const raiz = new THREE.Group();
  const K = criaCozinha();
  const L = criaEsgoto();
  const gK = new THREE.Group();
  gK.position.set(...OFFSET.K);
  gK.add(K.grupo);
  const gL = new THREE.Group();
  gL.position.set(...OFFSET.L);
  gL.add(L.grupo);
  raiz.add(gK, gL);
  const vin = criaVinheta(0.42);
  raiz.add(vin.mesh);

  // crosta fixa (relevo por vértice calculado uma vez)
  K.crosta.atualiza((s, th) => espCrosta(s, th), (s, th) => {
    const r = relevo(s, th, 7);
    const k = 0.9 + 0.16 * r;
    return [k, k, k * 0.98];
  });
  // tabelas de relevo das cascas que mudam por quadro
  const tabela = (c: { amostras: { s: number }[]; nS: number; nTh: number; thA: (s: number) => number; thB: (s: number) => number }, semente: number) =>
    c.amostras.map((a) => Array.from({ length: c.nTh + 1 }, (_, j) => {
      const th = c.thA(a.s) + ((c.thB(a.s) - c.thA(a.s)) * j) / c.nTh;
      return { cr: espCrosta(a.s, th), r2: relevo(a.s, th, semente) };
    }));
  const tMassa = tabela(K.massa, 13);
  const tFilme = tabela(K.filme, 3);
  const tCamada = tabela(K.camada, 5);
  const tAgua = tabela(K.aguaFio, 9);
  // a crosta guarda uma cópia da relevância para a luz rasante
  const keyCrosta = new THREE.Vector3();
  K.mCrosta.uniforms.uKeyDir = { value: keyCrosta };
  const keyBloco = new THREE.Vector3();
  L.mBloco.uniforms.uKeyDir = { value: keyBloco };
  const keyBase = K.rig.uKeyDir.value.clone();
  const keyBaseL = L.rig.uKeyDir.value.clone();
  const caixa0K = K.rig.uBoxD.value[0].clone();
  const conj: Record<Conj, THREE.Object3D> = { K: gK, L: gL };
  return { raiz, K, L, conj, tMassa, tFilme, tCamada, tAgua, keyCrosta, keyBloco, keyBase, keyBaseL, caixa0K };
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

const M4 = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
const esconde = (m: THREE.InstancedMesh, i: number) => {
  M4.makeScale(0, 0, 0);
  m.setMatrixAt(i, M4);
};
/** ponto na superfície interna (sobre a crosta e a massa) com um afastamento extra */
const naSuperficie = (s: number, th: number, extra: number, e: EstadoMassa) => {
  const c = noCano(s);
  const esp = espCrosta(s, th) + espMassaExtra(s, th, e, 0.5);
  return c.p.clone().add(radial(c.t, th).multiplyScalar(R_IN - esp - extra));
};

/** aplica o quadro f em todos os objetos (tudo recalculado a partir de f) */
export const aplicaQuadro = (m: Mundo, f: number, cam: THREE.PerspectiveCamera) => {
  const c = camera(f);
  for (const k of Object.keys(m.conj) as Conj[]) m.conj[k].visible = k === c.conj;
  const { pos, alvo } = posCam(c);
  cam.position.copy(pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(alvo);
  cam.fov = c.fov;
  cam.near = c.conj === "L" ? 0.05 : 0.02;
  cam.far = 400;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  const tau = tauDe(f);
  const pl = f < 132 ? 1 : f < 298 ? 2 : f < 408 ? 3 : f < 547 ? 4 : f < 731 ? 5 : f < 929 ? 6 : f < 1097 ? 7 : f < 1246 ? 8 : f < 1398 ? 9 : 10;

  if (c.conj === "K") {
    const K = m.K;
    K.bokeh.mat.uniforms.uT.value = tau;
    // ---- luz: rasante na crosta (S01 63-100) e brilhos correndo no óleo (S02 256-280)
    const ras = pl === 1 ? smooth(63, 75, f) * (1 - smooth(78, 104, f)) : 0;
    m.keyCrosta.copy(m.keyBase).lerp(new THREE.Vector3(0.92, -0.12, 0.38).normalize(), ras).normalize();
    K.mCrosta.uniforms.uBrilhoMolhado.value = 0.9 * ras;
    const varre = pl === 2 ? smooth(256, 282, f) : 0;
    K.rig.uBoxD.value[0].copy(m.caixa0K).applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.9 * varre).normalize();

    // ---- frigideira e fio de óleo (S01, S02 e S10)
    const comFio = pl === 1 || pl === 2 || pl === 10;
    K.panela.visible = pl === 1 || pl === 10 || pl === 2;
    K.fio.visible = comFio;
    K.mFio.uniforms.uT.value = tau;
    K.mFio.uniforms.uBrilho.value = 1.1 + (pl === 1 ? 0.3 * smooth(21, 31, f) * (1 - smooth(34, 70, f)) : 0);
    K.mFio.uniforms.uIni.value = -1;
    K.mFio.uniforms.uFim.value = pl === 10 ? lerp(0.0, 1.06, EASE_OBJ(clamp((f - 1422) / 26))) : 2;
    if (pl === 10 && f < 1422) K.fio.visible = false;
    // ---- gotas douradas que espirram na parede (S01 a partir de 105)
    for (let i = 0; i < 18; i++) {
      const t0 = 105 + (i % 6) * 2;
      const k = clamp((f - t0) / 14);
      if (pl !== 1 || f < t0) {
        esconde(K.gotas, i);
        continue;
      }
      const ang = Math.PI * (1.08 + 0.84 * ((i * 0.618) % 1));
      const alvoS = 0.9 + 1.0 * ((i * 0.37) % 1);
      const p0 = new THREE.Vector3(0.08, -1.65 - 0.25 * ((i * 0.53) % 1), -0.15);
      const pAlvo = naSuperficie(alvoS, ang, 0.02, { faixa: 0, fecha: 0, pedra: 0 });
      const e = EASE_OBJ(k);
      V.copy(p0).lerp(pAlvo, e);
      V.y += 0.18 * Math.sin(Math.PI * Math.min(1, k * 1.1));
      const r = 0.022 + 0.018 * ((i * 0.71) % 1);
      const sc = r * smooth(0, 0.25, k);
      S.set(sc, sc * (1 + 0.6 * (1 - k)), sc);
      M4.compose(V, Q.identity(), S);
      K.gotas.setMatrixAt(i, M4);
    }
    K.gotas.instanceMatrix.needsUpdate = true;
    K.gotas.material.uniforms.uT.value = tau;

    // ---- película de óleo quente sobre a crosta (S01 84+, S02)
    const filmeVis = (pl === 1 && f >= 84) || pl === 2;
    K.filmeMesh.visible = filmeVis;
    if (filmeVis) {
      const frente = pl === 1 ? lerp(0.08, 2.4, EASE_OBJ(clamp((f - 84) / 47))) : lerp(0.25, 6.2, clamp((f - 132) / 150) ** 0.9);
      K.mFilme.uniforms.uIni.value = -1;
      K.mFilme.uniforms.uFim.value = frente / L_TOTAL;
      K.mFilme.uniforms.uT.value = tau;
      K.mFilme.uniforms.uFrio.value = pl === 2 ? 0.55 * smooth(284, 296, f) : 0;
      K.mFilme.uniforms.uFrioU.value = sDeX(1.6) / L_TOTAL;
      const tf = m.tFilme;
      K.filme.atualiza((s, th, i, j) => {
        const ta = K.filme.thA(s);
        const tb = K.filme.thB(s);
        const u = (th - ta) / (tb - ta);
        const borda = Math.sin(Math.PI * u);
        return tf[i][j].cr + 0.004 + 0.034 * Math.pow(borda, 0.6) * (0.75 + 0.5 * tf[i][j].r2);
      });
    }
    // ---- ondas de calor (S02)
    m.K.calor.mat.uniforms.uT.value = tau;
    m.K.calorU.uQtd.value = pl === 2 ? 0.45 + 0.55 * smooth(163, 175, f) - 0.6 * smooth(284, 297, f) : 0;
    m.K.calor.mesh.visible = pl === 2;

    // ---- camada que esfria no fundo (S03)
    K.camadaMesh.visible = pl === 3;
    if (pl === 3) {
      const frente = lerp(3.4, 6.9, EASE_OBJ(clamp((f - 298) / 34)));
      K.mCamada.uniforms.uFim.value = frente / L_TOTAL;
      K.mCamada.uniforms.uIni.value = -1;
      K.mCamada.uniforms.uT.value = f;
      // esfria: perde o brilho (317), fica opaca (355), para de correr e solidifica (373)
      K.mCamada.uniforms.uFrio.value = 0.35 * smooth(317, 345, f) + 0.45 * smooth(352, 366, f) + 0.2 * smooth(372, 384, f);
      K.mCamada.uniforms.uFluxo.value = 30;
      K.mCamada.uniforms.uRacha.value = smooth(374, 392, f);
      const enc = 1 - 0.18 * smooth(372, 386, f);
      const tc = m.tCamada;
      K.camada.atualiza((s, th, i, j) => {
        const u = (th - Math.PI) / (0.55 * Math.PI);
        const perfil = Math.pow(Math.max(0, 1 - u), 0.7) * smooth(0.0, 0.08, 1 - u + 0.08);
        return tc[i][j].cr + 0.004 + 0.075 * perfil * enc * (0.8 + 0.4 * tc[i][j].r2);
      });
    }
    // manteiga (S03, 391): mola de escala no pires
    const mt = pl === 3 ? mola(f, 391, 26, 0.55) : 0;
    K.manteiga.visible = mt > 0.001;
    K.manteiga.position.set(4.12, -5.0, 0.5);
    K.manteiga.scale.setScalar(0.36 * Math.max(0.001, mt));
    K.manteiga.rotation.set(0.1, -0.5 + 0.25 * (1 - Math.min(1, mt)), 0);

    // ---- faixa de gordura / massa (S04-S06)
    const em = estadoMassa(f);
    const massaVis = pl >= 4 && pl <= 6 && (em.faixa > 0.002 || em.fecha > 0);
    K.massaMesh.visible = massaVis;
    if (massaVis) {
      const tm = m.tMassa;
      K.massa.atualiza((s, th, i, j) => tm[i][j].cr + 0.003 + espMassaExtra(s, th, em, tm[i][j].r2), (s, th, i, j) => {
        const k = 0.92 + 0.14 * tm[i][j].r2;
        return [k, k, k];
      });
      K.mMassa.uniforms.uPedra.value = em.pedra;
      K.mMassa.uniforms.uLuzDura.value = pl === 5 ? smooth(707, 719, f) : pl === 6 ? 1 - smooth(731, 760, f) : 0;
    }
    // ---- água correndo no fundo (S04 e começo do S05): leva os restos e as bolhas
    const aguaK = pl === 4 ? smooth(410, 424, f) : pl === 5 ? 1 - smooth(628, 660, f) : 0;
    K.aguaFioMesh.visible = aguaK > 0.002;
    if (aguaK > 0.002) {
      K.mAguaFio.uniforms.uOpac.value = aguaK;
      K.mAguaFio.uniforms.uT.value = f;
      const ta = m.tAgua;
      K.aguaFio.atualiza((s, th, i, j) => ta[i][j].cr + espMassaExtra(s, th, em, 0.5) + 0.03);
    }
    // ---- restos de comida presos (S04-S06): descem com a água e grudam na gordura
    const RESTOS: { tipo: "arroz" | "migalha" | "casca"; i: number; f0: number; x: number; th: number; tam: number; rot: number }[] = [
      { tipo: "arroz", i: 0, f0: 470, x: 5.55, th: 1.13, tam: 1.0, rot: 0.3 },
      { tipo: "arroz", i: 1, f0: 512, x: 6.9, th: 1.2, tam: 0.9, rot: 1.1 },
      { tipo: "arroz", i: 2, f0: 530, x: 6.2, th: 1.28, tam: 1.0, rot: 2.0 },
      { tipo: "arroz", i: 3, f0: 536, x: 7.4, th: 1.1, tam: 0.85, rot: 0.8 },
      { tipo: "migalha", i: 0, f0: 498, x: 6.15, th: 1.1, tam: 1.0, rot: 0.2 },
      { tipo: "migalha", i: 1, f0: 504, x: 6.6, th: 1.22, tam: 0.8, rot: 1.4 },
      { tipo: "migalha", i: 2, f0: 510, x: 5.9, th: 1.33, tam: 1.1, rot: 2.3 },
      { tipo: "migalha", i: 3, f0: 520, x: 7.15, th: 1.16, tam: 0.9, rot: 0.6 },
      { tipo: "migalha", i: 4, f0: 527, x: 6.4, th: 1.4, tam: 0.75, rot: 1.9 },
      { tipo: "casca", i: 0, f0: 500, x: 6.75, th: 1.08, tam: 1.0, rot: 0.4 },
      { tipo: "casca", i: 1, f0: 514, x: 5.7, th: 1.2, tam: 0.9, rot: 1.6 },
      { tipo: "casca", i: 2, f0: 524, x: 7.0, th: 1.34, tam: 0.85, rot: 2.6 },
      { tipo: "casca", i: 3, f0: 533, x: 6.05, th: 1.05, tam: 0.8, rot: 1.0 },
    ];
    const usados = { arroz: new Set<number>(), migalha: new Set<number>(), casca: new Set<number>() };
    for (const r of RESTOS) {
      const mesh = K.restos[r.tipo];
      if (pl < 4 || pl > 6 || f < r.f0 - 26) {
        esconde(mesh, r.i);
        continue;
      }
      usados[r.tipo].add(r.i);
      // chega deslizando de fora do quadro (x - 2,2) e assenta na gordura com uma mola curta
      const k = EASE_OBJ(clamp((f - (r.f0 - 26)) / 26));
      const x = r.x - 2.2 * (1 - k);
      const s = sDeX(x);
      const th = Math.PI * r.th;
      const afunda = 0.2 * smooth(r.f0, r.f0 + 14, f);
      const dim = r.tipo === "arroz" ? 0.05 : r.tipo === "migalha" ? 0.045 : 0.06;
      V.copy(naSuperficie(s, th, dim * (1 - afunda) * r.tam, em));
      const sc = r.tam * smooth(r.f0 - 26, r.f0 - 16, f) * (r.tipo === "casca" ? 1 : 1);
      E.set(r.rot + (1 - k) * 2.0, r.rot * 1.7, Math.PI / 2 + r.rot * 0.5);
      Q.setFromEuler(E);
      if (r.tipo === "casca") S.set(0.085 * sc, 0.022 * sc, 0.065 * sc);
      else S.set(sc, sc, sc);
      M4.compose(V, Q, S);
      mesh.setMatrixAt(r.i, M4);
    }
    for (const [tipo, n] of [["arroz", 6], ["migalha", 8], ["casca", 6]] as const) {
      for (let i = 0; i < n; i++) if (!usados[tipo].has(i)) esconde(K.restos[tipo], i);
      K.restos[tipo].instanceMatrix.needsUpdate = true;
    }

    // ---- bolhas de sabão (S05): entram deslizando (550), misturam-se na gordura (574+)
    for (let i = 0; i < 26; i++) {
      if (pl !== 5) {
        esconde(K.bolhas, i);
        continue;
      }
      const a = (i * 0.618034) % 1;
      const b = (i * 0.414214) % 1;
      const ent = EASE_OBJ(clamp((f - 550 - 8 * a) / 30));
      const x = 5.85 + 1.25 * b - 1.9 * (1 - ent);
      const th = Math.PI * (1.04 + 0.42 * a);
      const r = 0.035 + 0.06 * ((i * 0.7548) % 1);
      const some = smooth(574 + 40 * b, 600 + 40 * b, f);
      const raio = r * smooth(550 + 8 * a, 562 + 8 * a, f) * (1 - some);
      if (raio < 1e-4) {
        esconde(K.bolhas, i);
        continue;
      }
      V.copy(naSuperficie(sDeX(x), th, raio * 0.9, em));
      S.setScalar(raio);
      M4.compose(V, Q.identity(), S);
      K.bolhas.setMatrixAt(i, M4);
    }
    K.bolhas.instanceMatrix.needsUpdate = true;

    // ---- água suja que volta (S06)
    const s06 = pl === 6;
    K.aguaCorte.visible = s06 && f >= 786;
    K.topoAgua.visible = false;
    K.poca.visible = false;
    K.mInox.uniforms.uMolhaK.value = s06 ? 0.4 * smooth(880, 920, f) : 0;
    if (s06 && f >= 786) {
      const yFundo = Y_HORIZ - R_IN + 0.1;
      const frente = lerp(sDeX(0.9) - 0.4, sDeX(5.35), EASE_OBJ(clamp((f - 786) / 22)));
      const subida = smooth(806, 872, f);
      const nivel = f < 806 ? yFundo + 0.1 * EASE_OBJ(clamp((f - 786) / 22)) : lerp(yFundo + 0.1, -1.47, subida);
      const ateS = f < 806 ? frente : sDeX(5.35);
      K.poeAgua(nivel, ateS, (s, th) => espCrosta(s, th) + espMassaExtra(s, th, em, 0.5), sDeX(5.6));
      K.mAguaSuja.uniforms.uT.value = f;
      K.mAguaTopo.uniforms.uT.value = f;
      // superfície no cano vertical
      if (nivel > -3.6 && nivel < -1.5) {
        K.topoAgua.visible = true;
        K.topoAgua.position.set(0, nivel, 0);
        K.topoAgua.scale.setScalar(R_IN - 0.08);
      }
      // poça na cuba: a água passa pela grade (871) e espalha (899)
      const p = smooth(871, 925, f);
      if (p > 0) {
        const y = lerp(-1.5, -1.33, p);
        K.poca.visible = true;
        K.poca.position.set(0, y, 0);
        K.poca.scale.setScalar(lerp(0.5, raioCubaEm(y) - 0.02, EASE_OBJ(p)));
      }
    }

    // ---- garrafa PET, funil, frigideira 2 e check (S09)
    const s09 = pl === 9;
    const gEnt = s09 ? mola(f, 1249, 30, 0.8) : 0;
    K.garrafa.visible = gEnt > 0.001;
    K.garrafa.position.set(GARRAFA_X, 0, GARRAFA_Z);
    K.garrafa.scale.setScalar(Math.max(0.001, gEnt));
    K.sombraG.mesh.visible = K.garrafa.visible;
    K.sombraG.mesh.position.set(GARRAFA_X + 0.1, 0.006, GARRAFA_Z + 0.05);
    K.sombraG.mesh.scale.setScalar(Math.max(0.001, gEnt));
    K.mOleoG.uniforms.uT.value = f;
    const nivelG = s09 ? lerp(0.0, 0.92, smooth(1308, 1338, f)) : 0;
    K.oleoG.visible = nivelG > 0.004;
    K.oleoG.scale.set(1, Math.max(0.001, nivelG), 1);
    // funil: desce no gargalo (1262-1280) e sai subindo (1336-1352)
    const fEnt = s09 ? EASE_OBJ(clamp((f - 1262) / 18)) : 0;
    const fSai = s09 ? EASE_OBJ(clamp((f - 1336) / 16)) : 0;
    K.funil.visible = s09 && f >= 1262 && fSai < 0.999;
    K.funil.position.set(GARRAFA_X, 2.3 + 2.2 * (1 - fEnt) + 2.6 * fSai, GARRAFA_Z);
    K.funil.scale.setScalar(Math.max(0.001, smooth(1262, 1272, f) * (1 - fSai)));
    // frigideira 2: entra por cima (1282-1302), despeja (1305-1334), sai por cima (1334-1352)
    const pEnt = s09 ? EASE_OBJ(clamp((f - 1282) / 20)) : 0;
    const pSai = s09 ? EASE_OBJ(clamp((f - 1334) / 18)) : 0;
    K.panela2.visible = s09 && f >= 1282 && pSai < 0.999;
    K.panela2.rotation.set(0, 0, 0.66 + 0.06 * (1 - pEnt));
    const lab = new THREE.Vector3(GARRAFA_X + 0.08, 3.25, GARRAFA_Z + 0.05);
    const b0 = new THREE.Vector3(-1.3, 0.41, 0).applyEuler(K.panela2.rotation);
    K.panela2.position.copy(lab).sub(b0).add(new THREE.Vector3(0.6 * (1 - pEnt) + 0.4 * pSai, 3.2 * (1 - pEnt) + 3.4 * pSai, 0));
    // fio 2 (cilindro do lábio até dentro do funil)
    const topo = s09 ? 3.22 - 0.62 * smooth(1334, 1342, f) : 0;
    const baixo = s09 ? lerp(3.2, 2.55, EASE_OBJ(clamp((f - 1305) / 8))) : 0;
    const comp = topo - baixo;
    K.fio2.visible = s09 && f >= 1305 && comp > 0.01;
    K.fio2.position.set(GARRAFA_X + 0.08, (topo + baixo) / 2, GARRAFA_Z + 0.05);
    K.fio2.scale.set(0.05, Math.max(0.001, comp), 0.05);
    (K.fio2.material as THREE.ShaderMaterial).uniforms.uT.value = f;
    // tampa: desce girando (1341-1353)
    const tEnt = s09 ? EASE_OBJ(clamp((f - 1341) / 13)) : 0;
    K.tampa.visible = s09 && f >= 1341;
    K.tampa.position.set(GARRAFA_X, 2.2 + 0.9 * (1 - tEnt), GARRAFA_Z);
    K.tampa.rotation.y = -6.0 * (1 - tEnt);
    K.tampa.scale.setScalar(Math.max(0.001, smooth(1341, 1347, f)));
    // check menta (1367)
    const ck = s09 ? mola(f, 1367, 24, 0.5) : 0;
    K.check.visible = ck > 0.001;
    K.check.position.set(GARRAFA_X + 1.0, 1.55, GARRAFA_Z + 0.45);
    K.check.scale.setScalar(1.25 * Math.max(0.001, ck));
    K.check.rotation.set(0, -0.15, 0.08 * (1 - Math.min(1, ck)));
    void LABIO;
    void Y_RALO;
  }

  if (c.conj === "L") {
    const L = m.L;
    L.bokeh.mat.uniforms.uT.value = f;
    const s07 = f < 1097;
    // lâmpadas: as do fundo acendem em rampa quando o bloco "aparece" (1027)
    const acende = s07 ? smooth(1027, 1039, f) : 1;
    const lampK = [1, 1, 0.15 + 0.85 * acende, 0.1 + 0.9 * acende];
    const base = new THREE.Vector3(1, 0.851, 0.659).multiplyScalar(0.5);
    (L.mTij.uniforms.uLampC.value as THREE.Vector3).copy(base);
    (L.mTij.uniforms.uLampP.value as THREE.Vector3[]).forEach((p, i) => {
      p.copy(L.lamps[i]);
      if (lampK[i] < 0.5) p.y = 1.2 - 60 * (1 - lampK[i] * 2);
    });
    // túnel "entra" (932): a névoa abre e a luz sobe em rampa
    L.mTij.uniforms.uNevoaD.value = s07 ? lerp(14, 45, smooth(932, 960, f)) : 45;
    // luz rasante no bloco: 1062 (S07) e 1232 (S08)
    const rasa = s07 ? smooth(1062, 1074, f) * (1 - smooth(1080, 1096, f)) : smooth(1232, 1244, f) * 0.85 + 0.15 * smooth(1100, 1120, f) * (1 - smooth(1200, 1232, f));
    m.keyBloco.copy(m.keyBaseL).lerp(new THREE.Vector3(0.95, 0.05, 0.3).normalize(), rasa).normalize();
    L.mBloco.uniforms.uLuzDura.value = 0.5 * rasa;
    L.mBloco.uniforms.uEmis.value.set(0, 0, 0);
    // o bloco "aparece" (1027): sai da névoa (fica mais claro)
    const blocoK = s07 ? 0.35 + 0.65 * smooth(1027, 1040, f) : 1;
    L.mBloco.uniforms.uOpac.value = 1;
    L.mBloco.uniforms.uCrosta.value.set(0.871, 0.776, 0.51).multiplyScalar(blocoK);
    L.mBloco.uniforms.uCrosta2.value.set(0.76, 0.625, 0.18).multiplyScalar(blocoK);
    // plaquinha 2017 (960): estala na parede esquerda
    const pk = s07 ? mola(f, 960, 24, 0.5) : 0;
    L.placa.visible = pk > 0.001;
    L.placa.position.set(-R_TUN + 0.62, 0.55, -6.5);
    L.placa.rotation.set(0, 0.72, 0);
    L.placa.scale.setScalar(Math.max(0.001, pk) * 1.3);
    // escada (1122) e carrinho (1178): pequenos, ao lado do bloco
    const es = s07 ? 0 : mola(f, 1122, 26, 0.6);
    L.escada.visible = es > 0.001;
    L.escada.position.set(-2.05, Y_PISO + 0.0, Z_BLOCO + 1.4);
    L.escada.rotation.set(-0.12, 0.35, 0);
    L.escada.scale.set(Math.max(0.001, es), Math.max(0.001, es), Math.max(0.001, es));
    L.sombraE.mesh.visible = L.escada.visible;
    L.sombraE.mesh.position.set(-2.0, Y_PISO + 0.01, Z_BLOCO + 1.35);
    L.sombraE.mesh.scale.setScalar(Math.max(0.001, es));
    const cr = s07 ? 0 : EASE_OBJ(clamp((f - 1178) / 18));
    L.carrinho.visible = !s07 && f >= 1178;
    L.carrinho.position.set(1.75 + 1.4 * (1 - cr), Y_PISO, Z_BLOCO + 1.9);
    L.carrinho.rotation.set(0, -0.5, 0);
    L.carrinho.scale.setScalar(Math.max(0.001, smooth(1178, 1188, f)));
    L.sombraC.mesh.visible = L.carrinho.visible;
    L.sombraC.mesh.position.set(L.carrinho.position.x, Y_PISO + 0.01, L.carrinho.position.z);
    L.sombraC.mesh.scale.setScalar(Math.max(0.001, smooth(1178, 1188, f)));
    void tremida;
  }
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
