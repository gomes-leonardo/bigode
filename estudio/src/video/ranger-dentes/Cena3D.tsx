// Cena 3D do Short "ranger-dentes": molares rangendo, Palito dormindo com o cérebro e a trava, mandíbula com barra de força, molar em corte,
// três dentes com raízes, articulação, arcada e placa num ThreeCanvas só; cada quadro é recalculado a partir do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo, lin } from "../../../kit/braço/luz";
import type { Pacote } from "../../../kit/coberta/malhas";
import { rng } from "../../../kit/oleo/base";
import { Nevoa, criaLua } from "../../../kit/cabelo-molhado/pecas";
import { COR, TEN, T, geoDe, matVidro } from "../../../kit/ranger-dentes/mats";
import { criaArcada, criaCorteMolar, criaFileiras, criaMolarSolto, criaPo, criaTrio } from "../../../kit/ranger-dentes/dentes";
import { COND, NORMAL, criaAneisF, criaBarra, criaCerebroFreio, criaMandibula, criaSetaF } from "../../../kit/ranger-dentes/cabeca";
import { type P3, criaPalito } from "../../../kit/ranger-dentes/palito";
import { criaQuarto } from "../../../kit/ranger-dentes/quarto";
import { ABRE, EASE_CAM, EASE_OBJ, PAGA, SENTA, TOTAL, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const ESTUDIO: Clima = { key: c3(0.86, 0.81, 0.76), ceu: c3(0.17, 0.22, 0.36), chao: c3(0.045, 0.05, 0.095), fre: c3(0.13, 0.15, 0.22), rim: c3(0.40, 0.62, 1.05), a: lin(COR.noite), b: lin("#2A3F7A", 0.95), kd: [-0.72, 0.42, 0.55], fd: [0.75, 0.10, 0.65], rd: [0.55, 0.45, -0.70] };
const CORTE: Clima = { ...ESTUDIO, key: c3(0.84, 0.80, 0.76), fre: c3(0.17, 0.19, 0.26), kd: [-0.45, 0.62, 0.64], fd: [0.7, 0.0, 0.7] };
const NOITE: Clima = { key: c3(0.50, 0.58, 0.82), ceu: c3(0.15, 0.19, 0.34), chao: c3(0.045, 0.05, 0.085), fre: c3(0.13, 0.13, 0.17), rim: c3(0.36, 0.50, 0.90), a: lin(COR.noite), b: lin("#26386B"), kd: [0.40, 0.66, 0.55], fd: [-0.55, 0.45, 0.70], rd: [0.35, 0.55, -0.75] };
const MANHA: Clima = { key: c3(0.74, 0.80, 0.94), ceu: c3(0.24, 0.29, 0.44), chao: c3(0.07, 0.07, 0.10), fre: c3(0.20, 0.17, 0.16), rim: c3(0.62, 0.78, 1.10), a: lin(COR.noite), b: lin("#2F4680"), kd: [0.62, 0.62, 0.48], fd: [-0.65, 0.25, 0.70], rd: [0.45, 0.55, -0.70] };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 120); img?: Imagem; fundo = criaFundo();
  fil; po = criaPo(150, 21); poC = criaPo(110, 22, 0.030); corte; alto; trio; arcada; mand; vel; velU = { value: 1 }; cer; pal = criaPalito(); quarto = criaQuarto(); setas = [criaSetaF(), criaSetaF()]; barra = criaBarra(); aneis = criaAneisF(5, COR.tensao); dor = criaAneisF(5, COR.coral, 0.03); frio = criaAneisF(4, COR.nervo, 0.03);
  luas = [0, 1, 2].map(() => criaLua()); azul = new Nevoa(60, COR.pulso, true, 44); quente = new Nevoa(40, COR.tensao, true, 43); poe = new Nevoa(70, "#E9EEF8", false, 42); grupoCab = new THREE.Group(); todos: THREE.Object3D[];
  constructor(pk: Pacote) {
    this.fil = criaFileiras(pk); this.corte = criaCorteMolar(pk); this.alto = criaMolarSolto(pk); this.trio = criaTrio(pk); this.arcada = criaArcada(pk); this.mand = criaMandibula(pk); this.cer = criaCerebroFreio(pk);
    const mv = matVidro("#DCE6F5", 1); mv.uniforms.uA = this.velU; mv.fragmentShader = mv.fragmentShader.replace("*smoothstep(-5.2,-2.6,vP.y)", ""); this.vel = new THREE.Group(); for (const n of ["man", "dti"]) { const m = T(geoDe(pk, n), mv, false); m.renderOrder = 38; this.vel.add(m); }
    this.pal.cab.add(this.cer.g);
    this.todos = [this.fil.g, this.po.m, this.poC.m, this.corte.g, this.alto.g, this.trio.g, this.arcada.g, this.mand.g, this.vel, this.cer.g, this.pal.g, this.quarto.g, ...this.setas.map((s) => s.g), this.barra.g, this.aneis.g, this.dor.g, this.frio.g, ...this.luas]; this.cer.g.visible = false;
    for (const n of [this.azul, this.quente]) (n.p.material as THREE.ShaderMaterial).depthTest = false;
    this.cena.add(this.fundo.m, ...this.todos.filter((o) => o !== this.cer.g), this.azul.p, this.quente.p, this.poe.p);
  }
  clima(a: Clima, lz: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.15 * lz); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.10 * lz); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.18 * lz); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.45 * lz); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.42 * lz); }
  /** molares rangendo: g = quadro contado a partir do quadro 0 (negativo antes do loop). ten = força das linhas; abre = folga */
  range(g: number, ten: number, abre: number, poK: (q: number) => number) {
    const F = this.fil; F.g.visible = true; const A = 0.15 + 0.07 * pulso(g, 24, 16, 60) + 0.05 * pulso(g, 118, 14, 40); const x = A * Math.cos((g / 84) * 2 * Math.PI); const ap = 0.030 * pulso(g, 122, 10, 30); F.poe(x, abre - 0.10 - ap + 0.03 * Math.cos((g / 42) * 2 * Math.PI)); F.placa.visible = false;
    TEN.value.set(0, 0.53 + x * 0.5, ten, g / 84 - (0.8 / (2 * Math.PI)) * Math.sin((g / 84) * 2 * Math.PI)); /* as linhas correm devagar na emenda do loop */ this.po.m.visible = true; const R = [-1.52, -0.51, 0.53, 1.55, 2.5];
    this.po.poe(g, (s) => [R[Math.floor(s[0] * 4.999)] + (s[3] - 0.5) * 0.5, (s[2] - 0.5) * 0.12, 0.45 + 0.5 * s[4]], poK);
    const S = rng(9); for (let i = 0; i < 16; i++) { const r = [S(), S(), S(), S()]; const L = [105, 120, 140][i % 3]; const t = ((((g + r[0] * L) % L) + L) % L) / L; const k = poK(g - t * L); this.poe.poe(R[i % 5] + (r[1] - 0.5) * 0.7 * t, 0.05 + 0.35 * (r[2] - 0.3) * t, 0.9 + 0.5 * t, 0.7 + 1.0 * t, 0.10 * k * Math.sin(Math.PI * t), r[3]); }
  }
  /** pó do gancho: intensidade pelo quadro de nascimento */
  poGancho = (q: number) => smooth(-52, -30, q) * (0.55 + 0.45 * pulso(q, -42, 12, 40) + 0.60 * pulso(q, 56, 10, 36) + 0.3 * pulso(q, 120, 10, 30));
  tenGancho = (g: number) => 0.62 + 0.55 * pulso(g, 26, 12, 34) + 0.60 * pulso(g, 90, 12, 34) + 0.35 * pulso(g, 122, 10, 26) + 0.35 * pulso(g, -78, 12, 40);
  cena7Dor(f: number, k: number) { this.mand.uO.uDor.value = k * (0.75 + 0.25 * Math.sin(f * 0.21)); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.06; cam.far = Math.max(60, c.d * 3); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1531 ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; this.fundo.m.visible = true; this.azul.zera(); this.quente.zera(); this.poe.zera(); TEN.value.set(0, 0, 0, 0);
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.72, 0.98); FU.uHalo.value.set(0.36, 0.62, 0.85, 1);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.92, 0.30, -0.25).normalize(); const faixa = (larg: number, amp: number, forca: number) => G.uFx.value.set(fx * amp + dir.dot(v3(...c.alvo)), larg, fk * forca); G.uFxCor.value.setRGB(0.95, 0.98, 1.10);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.42, ao: 0.34, centro: v3(0, 0, 0), raio: 6.0 };
    if (P === "S01" || P === "S09") {
      this.clima(ESTUDIO, lz); const cp = this.fil.placa, uP = this.fil.uP; const s9 = P === "S09"; const dis = s9 ? clamp((f - 1533) / 32) : 1; const junta = s9 ? EASE_CAM(clamp((f - 1540) / 30)) : 1;
      const ac = s9 ? EASE_CAM(clamp((f - 1590) / 26)) : 1; this.range(g, this.tenGancho(g) * ac, lerp(0.66, 0, junta), this.poGancho); if (s9 && dis < 1) { cp.visible = true; uP.uDis.value = dis; uP.uBri.value = 1 - dis; uP.uVar.value = -2 + 5 * dis; uP.uOnda.value.set(0, 0); uP.uPl.value.set(-0.17, 0.3); }
      const loc = (0.9 + 0.5 * this.tenGancho(g)) * ac; G.uLoc.value.set(0.5, 0, 1.15, 0.55); G.uLocCor.value.copy(lin(COR.tensao)).multiplyScalar(0.62 * loc); faixa(0.9, 3.6, 0.5); img.raio = 5.2; img.ao = 0.40;
      for (let i = 0; i < 5; i++) this.quente.poe(-1.52 + 1.02 * i, 0, 1.0, 1.15, 0.085 * loc, i * 0.17);
    }
    if (P === "S02") this.dormindo(f, cam, img, lz, () => faixa(0.8, 2.6, 0.38));
    if (P === "S03") this.forca(f, cam, img, lz, () => faixa(1.4, 5.5, 0.66));
    if (P === "S04" || P === "S05") this.desgaste(f, P === "S05", cam, img, lz, () => faixa(0.75, 2.6, 0.45));
    if (P === "S06") {
      this.clima(CORTE, lz); const t3 = this.trio; t3.g.visible = true; const ach = 0.6 * EASE_OBJ(clamp((f - 946) / 24)) + 0.4 * EASE_CAM(clamp((f - 960) / 26)); t3.ws.forEach((w, i) => (w.uW.value = lerp(1.92, 1.42 + 0.03 * i, ach)));
      const q = clamp((f - 988) / 102), e = EASE_OBJ(clamp((f - 988) / 40)); t3.las.position.set(t3.cen.x + 0.62 * e + 0.35 * q, t3.cen.y + 0.34 * e - 0.75 * q * q, t3.cen.z + 0.55 * e + 0.2 * q); t3.las.rotation.set(0.5 * e + 0.9 * q, 0.3 * e + 0.6 * q, -0.5 * e - 1.1 * q); const sl = 1 + 0.55 * e; t3.las.scale.setScalar(sl);
      this.poC.m.visible = f > 944; this.poC.poe(f, (s) => (s[0] < 0.55 ? [(Math.floor(s[1] * 2.99) - 1) * 2.14 + (s[3] - 0.5) * 1.4, 1.55, (s[4] - 0.3) * 1.4] : [2.14 + 0.75 + 0.2 * s[1], 1.35 + 0.3 * s[2], 0.6]), (b) => pulso(b, 944, 8, 34) + 1.1 * pulso(b, 987, 4, 16), 1.5, 0.95);
      t3.uRa.value = EASE_CAM(clamp((f - 1018) / 36)) * 1.0; t3.uRk.value = 0.80 + 0.75 * pulso(f, 1059, 9, 26) + 0.30 * pulso(f, 1078, 8, 20); const ra = t3.uRa.value; const yr = lerp(1.6, -2.6, ra); G.uLoc.value.set(0.25, yr, 0.9, 1.0); G.uLocCor.value.copy(lin(COR.coral)).multiplyScalar(1.1 * smooth(0.02, 0.2, ra) * t3.uRk.value);
      for (let i = 0; i < 9; i++) { const y = lerp(1.4, -2.7, i / 8); this.quente.poe(lerp(0.0, 0.52, smooth(1.4, -1.2, y)), y, 0.7, 1.5, 0.11 * smooth(y - 0.2, y + 0.4, lerp(1.95, -3.05, ra) < y ? y + 0.4 : y - 0.2) * t3.uRk.value, i * 0.11); }
      faixa(1.2, 5, 0.42); img.centro.set(0, -1, 0); img.raio = 6.2; img.ao = 0.45; FU.uHalo.value.set(0.5, 0.62, 0.8, 1);
    }
    if (P === "S07") this.acorda(f, c.d, cam, img, lz, () => faixa(0.9, 3.0, 0.34 * smooth(1168, 1200, f)));
    if (P === "S08") {
      this.clima(ESTUDIO, lz); G.uKeyDir.value.set(-0.45, 0.50, 0.74).normalize(); const A = this.arcada; A.g.visible = true; const e = clamp((f - 1299) / (PAGA - 1299)); const desce = e ** 1.9; const q = 1 - desce; const as = f < PAGA ? 0 : Math.exp(-(f - PAGA) / 5) * Math.sin((f - PAGA) / 2.4) * 0.05;
      A.sup.position.set(0, 1.12, 0); A.placa.visible = true; A.placa.position.set(0, 1.12 - 0.95 * q * (1 - 0.3 * q) - as, 1.9 * q); A.placa.rotation.set(0.55 * q, 0, 0); const sobe = EASE_CAM(clamp((f - 1379) / 24)); const des = smooth(1390, 1402, f) * 0.26 * Math.sin((f - 1390) / 9.5); A.inf.position.set(des, lerp(-2.05, -1.42, sobe) + 0.05 * Math.sin(f * 0.11) * (1 - sobe), 0); A.inf.rotation.set(-lerp(0.10, 0.0, sobe), 0, Math.PI);
      const U = A.uP; U.uDis.value = 0; U.uBri.value = 0.35 + 0.9 * pulso(f, PAGA - 2, 10, 30) + 0.95 * pulso(f, 1356, 10, 34); U.uVar.value = f < 1350 ? 0 : lerp(-4.4, 4.6, EASE_CAM(clamp((f - 1354) / 38))); U.uOnda.value.set(0, 0); U.uPl.value.set(-5, -4); G.uLoc.value.set(0, 0.2, 1.2, 1.4); G.uLocCor.value.copy(lin(COR.placa)).multiplyScalar(0.5 * pulso(f, PAGA - 3, 11, 34)); faixa(1.2, 5.5, 0.42); img.centro.set(0, 0, -1.4); img.raio = 6.6; img.ao = 0.42; FU.uHalo.value.set(0.5, 0.55, 0.8, 1.05);
    }
    if (P === "S08B") {
      this.clima(ESTUDIO, lz); const F = this.fil, U = F.uP; F.g.visible = F.placa.visible = true; const ap = EASE_OBJ(clamp((f - 1445) / 16)) * (1 - 0.35 * smooth(1468, 1500, f)); const x = 0.10 * Math.sin(((f - 1422) / 84) * 2 * Math.PI); const ab = 0.80 - 0.15 * ap; F.poe(x, ab); F.placa.scale.set(1, 1 - 0.028 * ap, 1); F.placa.position.y = 0.05 * ap;
      const yb = 1.66 + ab / 2 - 2.16; U.uDis.value = 0; U.uPl.value.set(yb, yb + 0.55); U.uBri.value = 0.35 + 0.8 * pulso(f, 1474, 12, 36) + 0.5 * pulso(f, 1504, 10, 24); U.uVar.value = lerp(-2.5, 3.0, EASE_CAM(clamp((f - 1496) / 34))); const on = clamp((f - 1449) / 60); U.uOnda.value.set(on * 1.75, EASE_OBJ(clamp((f - 1449) / 12)) * (1 - 0.55 * smooth(1505, 1531, f)));
      G.uLoc.value.set(0.5, yb - 0.02, 1.0, 0.5); const az = smooth(1470, 1490, f); G.uLocCor.value.copy(lin(COR.tensao)).lerp(lin(COR.nervo), az).multiplyScalar(0.8 * pulso(f, 1446, 9, 60)); F.mt.uniforms.uBri.value = 0.9 * pulso(f, 1503, 10, 30); faixa(0.9, 3.2, 0.5); img.raio = 5.2; img.ao = 0.40;
    } else { this.fil.mt.uniforms.uBri.value = 0; this.fil.placa.scale.set(1, 1, 1); this.fil.placa.position.y = 0; }
    for (const n of [this.azul, this.quente, this.poe]) n.sobe(H); return img;
  }
  dormindo(f: number, cam: THREE.Camera, img: OpImagem, lz: number, fx: () => void) {
    this.clima(NOITE, lz); fx(); const Q = this.quarto, p = this.pal, B = this.cer; Q.g.visible = p.g.visible = true; Q.cob.visible = true; Q.jog.visible = false; this.fundo.m.visible = false; Q.uJ.uK.value = 0.0; Q.uJ.uF.value = f / 600; const resp = Math.sin((f - 170) / 26); Q.uR.uResp.value = resp;
    p.g.position.set(0, 0, 0); p.g.rotation.set(0, 0, 0); p.g.scale.setScalar(1); p.cab.scale.setScalar(1.12); p.cab.position.set(-1.36, 0.70 + 0.006 * resp, 0.20); p.cab.rotation.set(0, 0, 0); p.cab.rotation.set(-0.16, 0.10, Math.PI / 2 - 0.10, "ZYX"); p.rosto.visible = true; p.uDor.value = 0;
    p.corpo([[0.4, 0.26, 0.12], [-0.2, 0.30, 0.10], [-0.92, 0.42, 0.13]], [[[-0.70, 0.40, 0.18], [-0.42, 0.50, 0.55], [-0.86, 0.30, 0.86]], [[-0.68, 0.30, 0.02], [-0.6, 0.14, 0.42], [-1.02, 0.16, 0.78]]], [[[0.4, 0.24, 0.16], [1.0, 0.26, 0.45], [1.75, 0.18, 0.12]], [[0.4, 0.20, 0.06], [1.05, 0.16, 0.30], [1.85, 0.14, 0.0]]]);
    const ja = EASE_CAM(clamp((f - 199) / 24)); p.uX.value = ja; p.uXy.value.set(0.10, 0.09); const fe = EASE_OBJ(clamp((f - 297) / 14)); p.rostoEm(0, 0.8 * fe * (1 - 0.5 * smooth(311, 326, f)), 1 - fe); p.rosto.scale.setScalar(1);
    B.g.visible = ja > 0.01; const s = 0.40 * (0.86 + 0.14 * ja); B.g.position.set(0, 0.165, -0.03); B.g.rotation.set(0, 0, 0); B.g.scale.setScalar(1); B.c.g.rotation.set(0, Math.PI / 2, 0); B.c.g.scale.setScalar(s * 0.98); B.tr.scale.setScalar(0.37 * (0.86 + 0.14 * ja)); B.tr.position.set(0.02, -0.075, 0.34); B.tr.rotation.set(-0.12, 0.1, 0);
    const ab = clamp(mola(f, 236, 20, 0.55), 0, 1.12); B.trava(ab); B.u.uB.value = 0.35 * ja + 0.9 * pulso(f, 234, 9, 30); B.c.u.uAc.value = 0.25 * ja + 0.75 * smooth(238, 262, f); B.c.u.uOnda.value = f < 240 ? -1 : 0.9 * clamp((f - 240) / 34);
    // pulso azul: sai do cérebro, passa pela têmpora e corre a linha do maxilar
    const m = p.cab; m.updateMatrixWorld(true); const pt = (t: number) => { const a = lerp(0.6, 2.5, t); return v3(0.10 + 0.20 * Math.sin(t * 3.1), 0.50 * Math.cos(a) * 0.95, 0.44 * Math.sin(a) + 0.03).applyMatrix4(m.matrixWorld); }; const tp = EASE_CAM(clamp((f - 266) / 32)); for (let i = 0; i < 26; i++) { const t = tp - i * 0.028; if (t <= 0 || tp <= 0) continue; const q = pt(Math.max(0, t)); this.azul.poe(q.x, q.y, q.z, 0.34 * (1 - i / 34), 0.62 * (1 - i / 26) * (1 - smooth(300, 322, f)), i * 0.03); }
    p.uMx.value = smooth(288, 300, f) * (1 - 0.6 * smooth(308, 328, f)); const bo = v3(0, -0.24, 0.42).applyMatrix4(m.matrixWorld); this.azul.poe(bo.x, bo.y, bo.z, 0.8, 0.40 * pulso(f, 292, 9, 26), 0.5); G.uLoc.value.set(bo.x, bo.y, bo.z + 0.3, 0.4); G.uLocCor.value.copy(lin(COR.pulso)).multiplyScalar(0.9 * pulso(f, 270, 16, 40)); const ce = v3(0, 0.1, 0.2).applyMatrix4(m.matrixWorld); this.azul.poe(ce.x, ce.y, ce.z, 1.5, 0.16 * ja + 0.18 * pulso(f, 236, 10, 30), 0.2);
    img.centro.set(0.1, 0, 0.3); img.raio = 4.2; img.ao = 0.26; img.expo = 1.16; void cam;
  }
  forca(f: number, cam: THREE.Camera, img: OpImagem, lz: number, fx: () => void) {
    this.clima(ESTUDIO, lz); fx(); G.uKeyDir.value.set(-0.45, 0.55, 0.70).normalize(); const M = this.mand; M.g.visible = true; M.musc.visible = M.vid.visible = true; M.g.position.set(0, 0, 0); M.g.rotation.set(0, 0, 0); M.g.scale.setScalar(1); M.uO.uDor.value = 0; const c1 = EASE_OBJ(clamp((f - 363) / 20)), c2 = EASE_CAM(clamp((f - 396) / 26)); const pul = 0.5 + 0.5 * Math.sin((f - 401) / 7);
    M.uC.uC.value = 0.62 * c1 + 0.42 * c2 + 0.14 * c2 * pul; const tr = smooth(472, 482, f) * (0.0055 * Math.sin(f * 1.05) + 0.003 * Math.sin(f * 1.7)); M.abre(lerp(0.20, 0.05, c1) - 0.05 * c2 + tr, tr * 3);
    this.setas.forEach((s, i) => { const e = EASE_OBJ(clamp((f - 397 - 5 * i) / 18)); s.g.visible = e > 0.001; const em = 0.10 * Math.sin((f - 401) / 7 - i * 0.5) * smooth(418, 430, f); s.g.scale.setScalar(0.92 * (0.35 + 0.65 * e) * Math.min(1, e * 4) + 1e-4); s.g.position.set(0.72 + 1.32 * i, -1.02 - 1.9 * (1 - e) + em, 2.45 - 0.25 * i); s.g.rotation.set(-0.05, -0.12, 0); s.u.uP.value = pulso(f, 438, 10, 30) + 0.5 * pulso(f, 476, 9, 26); });
    const b = this.barra; b.g.visible = true; b.g.position.set(4.15, -2.15, 0.6); b.g.rotation.set(0, -0.15, 0); b.g.scale.setScalar(0.86); const k = 0.10 + (NORMAL - 0.10) * EASE_CAM(clamp((f - 336) / 40)) - 0.02 * Math.sin(f * 0.15) * (1 - c2) + 0.50 * EASE_CAM(clamp((f - 418) / 42)); b.u.uK.value = Math.min(0.97, k + 0.012 * Math.sin(f * 0.31) * smooth(455, 470, f)); b.u.uP.value = pulso(f, 438, 10, 40) + 0.4 * smooth(470, 480, f);
    this.aneis.g.visible = true; this.aneis.poe(cam, v3(1.65, 0.02, 1.9), 0.25, 2.3, (i) => (f - 500 - 7 * i) / 42, 0.85); G.uLoc.value.set(1.6, 0, 2.6, 0.9); G.uLocCor.value.copy(lin(COR.tensao)).multiplyScalar(0.9 * c2 + 0.7 * pulso(f, 502, 9, 26)); this.quente.poe(0.0, 0.3, 2.6, 3.4, 0.16 * c1 + 0.10 * c2, 0.3); this.quente.poe(1.6, 0, 2.5, 2.2, 0.20 * c2, 0.6);
    img.centro.set(0.6, 0, 0); img.raio = 6.4; img.ao = 0.40; this.fundo.u.uHalo.value.set(0.45, 0.60, 0.8, 1);
  }
  desgaste(f: number, s5: boolean, cam: THREE.Camera, img: OpImagem, lz: number, fx: () => void) {
    this.clima(CORTE, lz); fx(); const C = this.corte; C.g.visible = true; const p1 = EASE_CAM(clamp((f - 559) / 34)), p2 = EASE_CAM(clamp((f - 631) / 34)), p3 = EASE_CAM(clamp((f - 672) / 30)), p5 = EASE_CAM(clamp((f - 742) / 32));
    const W = s5 ? lerp(1.50, 1.20, p5) : 1.88 - 0.12 * p1 - 0.14 * p2 - 0.12 * p3; C.w.uW.value = W; C.mE.uniforms.uAt.value = s5 ? 0.35 * pulso(f, 744, 10, 30) : 0.8 * (pulso(f, 562, 10, 34) + pulso(f, 634, 10, 34) + pulso(f, 675, 10, 30));
    const tub = s5 ? EASE_CAM(clamp((f - 802) / 22)) : 0; C.u.uTub.value = tub * (1 + 0.4 * pulso(f, 878, 9, 26)); C.u.uOnd.value = s5 ? (f < 868 ? clamp((f - 846) / 26) : clamp((f - 876) / 26)) * 1.3 - 0.1 : 1.4; C.uN.uK.value = s5 ? 0.10 + 0.55 * tub + 0.75 * pulso(f, 850, 12, 40) + 0.95 * smooth(876, 888, f) : 0.05; C.uN.uF.value = f / 60 * 0.9;
    if (!s5) {
      const v = this.vel; const vk = 1 - smooth(536, 556, f); v.visible = vk > 0.01; v.position.set(-2.2, 0.9, 11.5); v.scale.setScalar(1.9); this.velU.value = 0.85 * vk;
      const A = this.alto; A.g.visible = true; const x = lerp(lerp(lerp(-1.55, 1.30, p1), -1.30, p2), 1.05, p3); const lv = 0.10 * (1 - pulso(f, 548, 14, 300)) + 0.05 * Math.sin(f * 0.07); const cr = 0.26 * Math.abs(Math.sin((x + 0.0) * 3.1)); A.g.position.set(x, W + 1.72 + lv * 0.5 + 0.10 * cr, -0.95); A.g.rotation.set(0, 0.12, Math.PI + 0.03 * Math.sin(f * 0.05));
      this.poC.m.visible = f > 556; this.poC.poe(f, (s) => [(s[1] - 0.5) * 1.7, W + 0.02, -0.5 * s[4]], (b) => 1.15 * pulso(b, 558, 8, 26) + 1.2 * pulso(b, 630, 8, 26) + 0.9 * pulso(b, 672, 8, 22) + 0.16, 1, 1.05);
      const S = rng(31); for (let i = 0; i < 22; i++) { const r = [S(), S(), S()]; const L = 95 + 40 * r[0], t = ((f / L + r[1]) % 1); const b = f - t * L; const k = pulso(b, 556, 8, 30) + pulso(b, 628, 8, 30) + pulso(b, 670, 8, 26); this.poe.poe((r[2] - 0.5) * 2.0 * (1 + 0.5 * t), W + 0.1 + 0.55 * t, 0.2 + 0.5 * t, 0.7 + 1.3 * t, 0.16 * Math.min(1, k) * Math.sin(Math.PI * t), r[0]); }
      this.luas.forEach((l, i) => { const t = (f - 590 - 34 * i) / 74; l.visible = t > 0 && t < 1; const a = lerp(2.75, 0.40, t); l.position.set(4.6 * Math.cos(a) * 0.95, 0.6 + 3.1 * Math.sin(a), -9); l.rotation.set(0, 0.2, 0.35); l.scale.setScalar(1.05 * smooth(0, 0.16, t) * (1 - smooth(0.84, 1, t)) + 1e-4); }); C.pontos(EASE_CAM(clamp((f - 700) / 26)), pulso(f, 722, 6, 12)); const nt = pulso(f, 596, 12, 30) + pulso(f, 634, 12, 30) + pulso(f, 668, 12, 30); this.fundo.u.uB.value.multiplyScalar(1 + 0.35 * nt); G.uLoc.value.set(x * 0.7, W + 0.1, 0.4, 0.6); G.uLocCor.value.copy(lin(COR.tensao)).multiplyScalar(0.55 * (pulso(f, 562, 10, 34) + pulso(f, 634, 10, 34) + pulso(f, 675, 10, 30)));
    } else {
      C.pontos(1, 0); this.poC.m.visible = f < 860; this.poC.poe(f, (s) => [(s[1] - 0.5) * 1.6, W + 0.02, -0.5 * s[4]], (b) => 1.1 * pulso(b, 742, 8, 24), 1, 0.9);
      this.frio.g.visible = true; this.frio.poe(cam, v3(0, 3.0, 0.35), 0.15, 1.85, (i) => (f - 832 - 8 * i) / 46, 0.75); for (let i = 0; i < 12; i++) { const t = clamp((f - 836 - i) / 40); this.azul.poe((i / 11 - 0.5) * 2.2, lerp(2.5, W + 0.05, EASE_CAM(t)), 0.2, 1.0, 0.13 * Math.sin(Math.PI * t), i * 0.07); }
      const br = 0.5 * tub + 0.8 * pulso(f, 852, 12, 40) + 0.8 * smooth(876, 890, f); for (let i = 0; i < 5; i++) this.azul.poe((i / 4 - 0.5) * 0.7, 0.45 - 0.5 * Math.abs(i / 4 - 0.5), 0.15, 1.3, 0.075 * br, i * 0.13); G.uLoc.value.set(0, 1.0, 0.8, 0.8); G.uLocCor.value.copy(lin(COR.nervo)).multiplyScalar(0.55 * pulso(f, 848, 12, 40) + 0.3 * smooth(876, 890, f));
    }
    img.centro.set(0, 0.2, 0); img.raio = 4.6; img.ao = 0.30; this.fundo.u.uHalo.value.set(0.5, 0.66, 0.75, 1);
  }
  acorda(f: number, d: number, cam: THREE.Camera, img: OpImagem, lz: number, fx: () => void) {
    const ab = smooth(ABRE.ini, ABRE.fim, f); this.clima(MANHA, lz); fx(); const Q = this.quarto, p = this.pal, M = this.mand; Q.g.visible = p.g.visible = true; Q.cob.visible = false; Q.jog.visible = true; this.fundo.m.visible = false; Q.uJ.uK.value = 0.95 + 0.06 * Math.sin(f * 0.04); Q.uJ.uF.value = f / 400; Q.uR.uResp.value = 0;
    const mao = EASE_CAM(clamp((f - 1200) / 30)), dor = smooth(1204, 1226, f), resp = Math.sin(f / 24) * (1 - 0.4 * smooth(1270, 1290, f)); p.g.position.set(SENTA.x, 0, 0); p.g.rotation.set(0, 0, 0); p.g.scale.setScalar(1); const [cx, cy, cz] = SENTA.cab; const de = 0.035 * smooth(1215, 1240, f); p.cab.scale.setScalar(1.12); p.cab.position.set(cx, cy - de + 0.008 * resp * ab, cz + 0.03 * mao); p.cab.rotation.set(0.10 * mao + 0.012 * resp * ab, SENTA.yaw * ab, 0.13 * mao + 0.02 * Math.sin(f / 19) * mao, "XYZ");
    const vi = 1 - smooth(1168, 1196, f); p.uX.value = vi; p.uXy.value.set(-0.9, 0.1); const ro = 1 - vi; p.rosto.visible = ro > 0.45; p.rosto.scale.setScalar(0.80 + 0.20 * smooth(0.45, 1, ro)); p.uMx.value = 0; const pis = 1 - pulso(f, 1190, 5, 7) * 0.9; p.rostoEm(0.62 * pis * (1 - 0.45 * dor), dor, 0.10 + 0.14 * dor * (0.5 + 0.5 * Math.sin(f / 9))); p.rosto.scale.setScalar(0.80 + 0.20 * smooth(0.45, 1, ro)); p.uDor.value = dor * (0.7 + 0.3 * Math.sin(f / 8));
    p.cab.updateMatrixWorld(true); const lo = (q: P3): P3 => { const w = v3(...q).applyMatrix4(p.cab.matrix); return [w.x, w.y, w.z]; }; const L = lo([-0.40, -0.26, 0.24]), R = lo([0.44, 0.19, 0.20]); const mix3 = (a: P3, b: P3, t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; const ow = 0.010 * resp;
    p.corpo([[0, 0.12, 1.30], [0, 0.72, 1.24 + 0.02 * resp], [0, 1.42 - de * 0.7, 1.36]], [[[-0.02, 1.18 + ow, 1.33], mix3([-0.42, 0.66, 1.45], [-0.66, 0.82, 1.62], mao), mix3([-0.34, 0.20, 1.95], L, mao)], [[0.02, 1.18 + ow, 1.33], mix3([0.42, 0.66, 1.45], [0.82, 1.14, 1.60], mao), mix3([0.36, 0.20, 1.98], R, mao)]], [[[-0.04, 0.12, 1.34], [-0.26, 0.17, 2.12], [-0.28, -0.98, 2.18]], [[0.04, 0.12, 1.34], [0.24, 0.17, 2.14], [0.30, -0.98, 2.24]]], 0.070);
    // articulação: modelo anatômico dentro da cabeça translúcida
    M.g.visible = vi > 0.01; if (M.g.visible) { M.vid.visible = false; M.musc.visible = false; M.g.rotation.set(0, -Math.PI / 2, 0); M.g.scale.setScalar(SENTA.esc * (0.9 + 0.1 * smooth(0, 0.4, vi)) * Math.max(0.001, smooth(0.0, 0.30, vi))); M.g.position.set(SENTA.x + cx, cy - 0.06, cz + 0.0); M.abre(0.02 + 0.012 * Math.sin((f - 1093) / 8)); }
    M.g.updateMatrixWorld(true); const cn = v3(COND.x, COND.y + 0.12, COND.z + 0.35).applyMatrix4(M.g.matrixWorld); const kd = smooth(1100, 1132, f) * vi; M.uO.uDp.value.set(cn.x, cn.y, cn.z, 0.085); M.uO.uDor.value = kd * (0.85 + 0.35 * pulso(f, 1127, 10, 26) + 0.12 * Math.sin(f / 5));
    this.aneis.g.visible = vi > 0.02; const cp = cam.position.clone().sub(cn).normalize().multiplyScalar(0.10).add(cn); this.aneis.poe(cam, cp, 0.02, 0.24, (i) => (f < 1122 ? 0 : ((f - 1122 - 11 * i) / 55 < 0 ? 0 : ((f - 1122 - 11 * i) / 55) % 1)), 0.95 * smooth(0.2, 0.7, vi)); this.quente.poe(cn.x, cn.y, cn.z, 0.26, 0.36 * kd, 0.4);
    // dor: anéis na mandíbula e na têmpora
    this.dor.g.visible = f > 1236; const mj = v3(-0.36, -0.20, 0.42).applyMatrix4(p.cab.matrixWorld), tm = v3(0.40, 0.24, 0.40).applyMatrix4(p.cab.matrixWorld); const kr = smooth(1240, 1250, f) * (1 - 0.35 * smooth(1276, 1297, f)); this.dor.poe(cam, mj, 0.08, 0.62, (i) => { const q = (f - 1240 - 12 * i) / 60; return q < 0 ? 0 : q % 1; }, 0.8 * kr); this.frio.g.visible = false;
    for (let i = 0; i < 10; i++) { const q = ((f - 1244) / 44 - i / 10 + 10) % 1; const a = lerp(-0.45, 0.45, q); const w = v3(0.5 * Math.sin(a * 2.0) , 0.42 * Math.sin(a * 1.4) + 0.25 * (1 - (2 * q - 1) ** 2), 0.46).applyMatrix4(p.cab.matrixWorld); this.quente.poe(w.x, w.y, w.z, 0.34, 0.22 * kr * Math.sin(Math.PI * q), i * 0.09); } this.quente.poe(tm.x, tm.y, tm.z, 0.75, 0.32 * kr * (0.7 + 0.3 * Math.sin(f / 7)), 0.7); this.quente.poe(mj.x, mj.y, mj.z, 0.75, 0.30 * kr * (0.7 + 0.3 * Math.sin(f / 7 + 1)), 0.2);
    G.uLoc.value.set(cn.x, cn.y, cn.z, 0.10); G.uLocCor.value.copy(lin(COR.coral)).multiplyScalar(1.2 * kd); img.centro.set(lerp(cn.x, 0.2, ab), lerp(cn.y, 0.5, ab), lerp(cn.z, 0.8, ab)); img.raio = 0.9 * (4.4 / 0.9) ** ab; img.ao = 0.045 * (0.28 / 0.045) ** ab; img.expo = 1.04; void d;
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
