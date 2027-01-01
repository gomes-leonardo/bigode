// Cena 3D do Short "luz-banheiro": quarto com a porta do banheiro entreaberta, olho fechado, corte da pálpebra, cérebro e sol, glândula com
// gotas de melatonina, medidor de sono, porta fechando e a luz noturna, num ThreeCanvas só. Cada quadro é recalculado do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { criaSelo } from "../../../kit/sede-noite/quarto";
import { BANHO, CB, Caminho, Fios, Fumo, G, abrePorta, comBanho, lin, mix, solido, type P3 } from "../../../kit/luz-banheiro/base";
import { criaMedidorSono, criaQuarto, criaRelogio, criaSol } from "../../../kit/luz-banheiro/quarto";
import { criaCerebro, criaCorte, criaFeixe, criaGlandula, criaGotas, criaOlhoFechado } from "../../../kit/luz-banheiro/dentro";
import { EASE_CAM, EASE_OBJ, NOT, OLHO, PAGA, TOTAL, TRV, camera, clamp, faixaBat, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), PI2 = Math.PI * 2;
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const QUARTO: Clima = { key: c3(0.135, 0.175, 0.29), ceu: c3(0.045, 0.060, 0.105), chao: c3(0.018, 0.021, 0.038), fre: c3(0.045, 0.056, 0.092), rim: c3(0.25, 0.38, 0.85), a: lin("#0A0F20"), b: lin("#16224A"), kd: [-0.42, 0.72, 0.55], fd: [0.35, 0.25, 0.90], rd: [-0.6, 0.45, -0.60] };
const ESTUDIO: Clima = { key: c3(0.95, 0.94, 1.0), ceu: c3(0.20, 0.25, 0.42), chao: c3(0.08, 0.08, 0.15), fre: c3(0.26, 0.28, 0.36), rim: c3(0.35, 0.55, 1.15), a: lin("#080D1E"), b: lin("#1E3470"), kd: [-0.45, 0.66, 0.62], fd: [0.35, 0.10, 0.90], rd: [0.6, 0.45, -0.60] };
const Mo = (f: number, a: number, d = 24, z = 0.62) => (f < a ? 0 : Math.max(0, mola(f, a, d, z)));
const ABRE = 40; // graus da porta entreaberta
/** relógio das gotas: soma das velocidades quadro a quadro (tabela fixa, igual para qualquer ordem de render) */
const GOTAS = (() => { const t = new Float32Array(TOTAL + 1); let s = 7; for (let f = 780; f <= TOTAL; f++) { t[f] = s; s += mix(0.050, 0.105, smooth(822, 838, f)) * mix(1, 0.34, smooth(880, 930, f)) * mix(1, 0.34, smooth(945, 962, f)); } return t; })();
const nasce = (i: number) => { let f = 780; while (f < 972 && GOTAS[f] < i) f++; return f; };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 9 / 16, 0.03, 60); img?: Imagem; fundo = criaFundo(); q = criaQuarto(TRV);
  olho = criaOlhoFechado(); corte = criaCorte(); feixe = criaFeixe(); cer = criaCerebro(); sol = criaSol(); gla = criaGlandula(); got = criaGotas(40); med = criaMedidorSono(); rel = criaRelogio(); selo = criaSelo();
  brilho = new Fumo(260, "#FFD27A", true, 34); luar = new Fumo(60, "#BFD2FF", true, 33); aura = new Fumo(90, CB.amarelo, true, 32); lilas = new Fumo(50, CB.roxo, true, 32);
  via: Caminho; via2: Caminho; uV = { uS: { value: 0 }, uF: { value: 0 }, uB: { value: 0 } }; fio: Fios; fio2: Fios;
  constructor() {
    const fm = () => solido({ cor: "#7E93C8", k: 0.8, rug: 0.3, esp: 0.8, unis: this.uV, decl: "uniform float uS,uF,uB;", extra: "float s=vUv.x;float on=smoothstep(uS,uS-.06,s);float w=fract(s*2.2-uF);float pu=exp(-pow((w-.5)/.11,2.));em+=vec3(1.,.64,.17)*on*(.30+.95*pu+.35*uB);" });
    this.via = new Caminho([[-0.42, -1.26, -0.05], [-0.16, -1.34, 0.05], [0.0, -1.14, 0.12], [-0.12, -0.90, 0.16], [-0.44, -0.74, 0.14], [-0.60, -0.48, 0.06], [-0.46, -0.24, 0.0], [-0.24, -0.08, 0]]); this.via2 = new Caminho([[-1.9, 1.35, 0.9], [-1.25, 0.95, 0.9], [-0.95, 0.35, 0.8], [-0.55, 0.0, 0.62], [-0.08, -0.16, 0.45]]);
    this.fio = new Fios(1, 160, 18, fm()); this.fio.poe(0, (t, o) => this.via.em(t, o), (t) => 0.040 * Math.min(1, t * 30 + 0.2)); this.fio.fim(); this.fio2 = new Fios(1, 160, 18, fm()); this.fio2.poe(0, (t, o) => this.via2.em(t, o), (t) => 0.036 * Math.min(1, (1 - t) * 12 + 0.25)); this.fio2.fim();
    for (const o of [this.med.g, this.rel.g, this.selo.g]) comBanho(o);
    this.cena.add(this.fundo.m, this.q.g, this.olho.g, this.corte.g, this.feixe.m, this.cer.g, this.sol.g, this.gla.g, this.got.m, this.med.g, this.rel.g, this.selo.g, this.fio.m, this.fio2.m, this.brilho.m, this.luar.m, this.aura.m, this.lilas.m);
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.22 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.22 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.30 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.4 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.3 * k); }
  quadro(f: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1542 ? f - TOTAL : f; G.uT.value = g / 60; const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.03; FU.uBokCor.value.setRGB(0.5, 0.62, 0.98); FU.uHalo.value.set(0.5, 0.54, 0.85, 1);
    for (const o of [this.brilho, this.luar, this.aura, this.lilas, this.got]) o.zera(); const Q = !(P === "S03" || P === "S04" || P === "S05");
    for (const o of [this.olho.g, this.corte.g, this.feixe.m, this.cer.g, this.sol.g, this.gla.g, this.med.g, this.rel.g, this.selo.g, this.fio.m, this.fio2.m]) o.visible = false; this.q.g.visible = Q; G.uLocCor.value.setRGB(0, 0, 0); BANHO.uBaP.value.z = BANHO.uBaP.value.w = 0; BANHO.uBaO.value.y = -9; this.q.not.u.uK.value = 0; this.q.trav.u.uBr.value = 0;
    const dir = G.uFxDir.value.set(0.90, 0.38, -0.20).normalize(); G.uFx.value.set(fx * (Q ? 1.5 : P === "S03" ? 2.0 : 1.7) + dir.dot(new THREE.Vector3(...c.alvo)), Q ? 0.30 : 0.42, fk * (Q ? 0.55 : 0.7) * (P === "S02" ? 1 - 0.7 * smooth(300, 322, f) : 1)); G.uFxCor.value.setRGB(0.50, 0.66, 1.25);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.16, vinh: 0.38, ao: 0.16, centro: new THREE.Vector3(0, 0.6, 1.7), raio: 2.9 };
    if (Q) { this.clima(QUARTO, lz); this.poeira(g); this.banho(f, g, lz); } else { this.clima(ESTUDIO, lz); img.centro.set(0, 0, 0); img.raio = 2.4; img.ao = 0.14; }
    if (P === "S02") this.frestinha(f); if (P === "S03") this.palpebra(f); if (P === "S04") this.cerebro(f); if (P === "S05") this.melatonina(f); if (P === "S06") this.sono(f); if (P === "S07") this.apaga(f); if (P === "S08") this.payoff(f);
    for (const o of [this.brilho, this.luar, this.aura, this.lilas]) o.sobe(cam); this.got.sobe(); return img;
  }
  /** poeirinha de luar flutuando, periódica */
  poeira(g: number) { const w = (g / TOTAL) * PI2, R = rng(5); for (let i = 0; i < 34; i++) { const a = 3 + (i % 5), r = [R(), R(), R(), R(), R()]; this.luar.poe(mix(-1.1, 1.1, r[0]) + 0.08 * Math.sin(w * a + r[3] * 6), mix(0.5, 1.9, r[1]) + 0.08 * Math.cos(w * a + r[4] * 6), mix(0.4, 4.0, r[2]), 0.005 + 0.006 * r[3], 0.20 * (0.6 + 0.4 * Math.sin(w * (a + 4) + r[4] * 6)), 0); } }
  /** porta, faixa de luz, brilho da fresta e partículas dentro do feixe */
  banho(f: number, g: number, lz: number) {
    const P = planoDe(f); let ab = 1, k = 1; if (P === "S07") ab = 1 - EASE_CAM(clamp((f - 1196) / 62)); if (P === "S08") ab = 0; abrePorta(ABRE * ab); this.q.porta.eixo.rotation.y = (ABRE * ab * Math.PI) / 180;
    const re = 0.5 + 0.5 * Math.cos((g / 84) * PI2); k = 1 + 0.07 * re + 0.30 * lz; if (P === "S01") k += 0.16 * smooth(41, 54, f) + 0.14 * smooth(160, 174, f); if (P === "S02") k += 0.10 * smooth(226, 240, f) + 0.30 * smooth(272, 286, f); if (P === "S02") k *= 0.42 - 0.24 * smooth(300, 345, f); if (P === "S01") { const p = pulso(f, 110, 10, 30); k += 0.25 * p; }
    this.q.ban.visible = ab > 0.0005; this.q.jan.g.visible = P === "S02"; this.q.not.g.position.set(NOT[0], NOT[1], 0.022); BANHO.uBaP.value.z = 1.95 * k * smooth(0, 0.14, ab); BANHO.uBaP.value.w = ab * (0.20 + 0.06 * re + 0.30 * lz + (P === "S01" ? 0.28 * pulso(f, 87, 10, 40) + 0.34 * smooth(160, 172, f) : 0)) * k * (P === "S02" ? 0.7 : 1); BANHO.uBaT.value.set(TRV[0], TRV[1] + 0.08, TRV[2], 0.26); if (ab < 0.02) { BANHO.uBaP.value.z = ab > 0 ? BANHO.uBaP.value.z : 0; }
    const atras = P === "S02"; if (!atras && ab > 0) { const br = P === "S01" ? pulso(f, 110, 10, 32) : 0; for (let i = 0; i < 9; i++) this.aura.poe(0.43 + 0.05 * (1 - ab), 0.12 + i * 0.235, 0.14, 0.20, (0.055 + 0.09 * br + 0.05 * lz) * smooth(0, 0.35, ab), 0); for (let i = 0; i < 10; i++) { const t = i / 9; this.aura.poe(mix(0.41, 0.34, t), mix(0.45, 0.72, t), mix(0.15, 2.5, t), 0.24 + 0.10 * t, (0.010 + 0.014 * lz) * smooth(0, 0.5, ab) * smooth(0, 0.4, t), 0); } }
    // partículas no feixe: flutuam devagar, com período que divide 1680
    const part = P === "S01" ? 0.35 + 0.65 * smooth(134, 146, f) : P === "S09" ? 0.35 : 0.6; if (ab > 0.02) { const R = rng(23), w = (g / TOTAL) * PI2; for (let i = 0; i < 90; i++) { const r = [R(), R(), R(), R(), R()]; const s = (((g / 420 + r[0]) % 1) + 1) % 1; const z = mix(0.05, 2.75, s), x = mix(0.42, 0.32, z / 2.8) + (r[1] - 0.5) * (0.10 + 0.13 * z) + 0.015 * Math.sin(w * 8 + r[3] * 6), y = mix(0.10, 1.45, r[2]) + 0.05 * Math.sin(w * (5 + (i % 4)) + r[4] * 6) + (z > 2.1 ? 0.42 * (1 - r[2]) : 0); const b = Math.sin(Math.PI * s) * part * ab; this.brilho.poe(x, y, z, (0.006 + 0.010 * r[3]) * (1 + 0.5 * part), 0.62 * b * (0.65 + 0.35 * Math.sin(w * (9 + (i % 5)) + r[4] * 9)), 0); } }
  }
  frestinha(f: number) {
    const e = Mo(f, 317, 26, 0.60); this.olho.g.visible = e > 0.002; const cl = smooth(338, 352, f); this.olho.g.position.set(OLHO[0], OLHO[1] - 0.10 * (1 - clamp(e)) + 0.006 * Math.sin(f / 17), OLHO[2]); this.olho.g.scale.setScalar(0.125 * e); this.olho.g.rotation.set(0.10, Math.PI + 0.10 * Math.sin(f / 31), 0); this.olho.u.uGl.value = 0.04 + 0.26 * cl + 0.32 * pulso(f, 356, 9, 24);
    if (e > 0.01) { BANHO.uBaO.value.set(OLHO[0], OLHO[1], OLHO[2], 0.112 * clamp(e)); this.aura.poe(OLHO[0], OLHO[1], OLHO[2] - 0.16, 0.30, 0.03 * clamp(e) + 0.05 * cl, 0); }
    // filete de luz que corre pela fresta e chega ao travesseiro
    const R = rng(61); for (let i = 0; i < 44; i++) { const s = (((f - 226) / 62 + R()) % 1 + 1) % 1, a = R(), b = R(); if (f < 226 + s * 20) continue; const z = mix(0.3, 2.6, s); this.brilho.poe(mix(0.42, 0.33, s) + (a - 0.5) * 0.10 * (1 + z), 0.55 + 0.5 * b, z, 0.010, 0.55 * Math.sin(Math.PI * s), 0); }
  }
  palpebra(f: number) {
    const C = this.corte; C.g.visible = true; G.uKeyCor.value.multiplyScalar(0.62); G.uFrente.value.multiplyScalar(0.7); this.feixe.m.visible = true; const tr = EASE_CAM(clamp((f - 414) / 26)), pa = smooth(456, 474, f), re = smooth(541, 556, f); C.u.uTr.value = 0.16 + 0.60 * tr + 0.24 * pa; C.u.uPa.value = pa; C.u.uRe.value = 0.30 * smooth(503, 516, f) + 0.75 * re; C.u.uPu.value = 0.12 * Math.sin(f / 7) + pulso(f, 460, 9, 26) + pulso(f, 503, 9, 26) + pulso(f, 545, 9, 26);
    // frente da luz: para na pálpebra, atravessa e chega à retina
    const fr = f < 456 ? mix(-1.6, -1.02, smooth(384, 420, f)) : mix(-1.02, 1.3, EASE_CAM(clamp((f - 456) / 58))); this.feixe.u.uFr.value = fr; this.feixe.u.uK.value = 1.35 + 0.25 * pa; this.feixe.u.uPu.value = C.u.uPu.value;
    this.aura.poe(-1.32, 0, 0.1, 0.75, 0.10 + 0.10 * tr + 0.10 * pulso(f, 460, 9, 26), 0); this.aura.poe(0.86, 0, 0.08, 0.50, 0.32 * C.u.uRe.value + 0.10 * pulso(f, 545, 9, 28), 0);
    const R = rng(71); for (let i = 0; i < 70; i++) { const a = R(), b = R() - 0.5, v = R(), s = (((f / 80 + a) % 1) + 1) % 1, x = mix(-3.0, 0.9, s); if (x > fr) continue; const h = x < -0.58 ? 0.48 : mix(0.28, 0.03, clamp((x + 0.58) / 1.48)); const den = x > -1.36 && x < -1.07 ? 0.3 : x > -1.1 ? 0.6 : 1; this.brilho.poe(x, b * 2 * h * 0.85, 0.05, (0.016 + 0.022 * v), 0.75 * den * smooth(0, 0.1, s) * smooth(1, 0.93, s), 0); }
    G.uLoc.value.set(-0.2, 0.2, 0.7, 0.8); G.uLocCor.value.setRGB(0.9, 0.55, 0.2).multiplyScalar(0.25 * pa + 0.35 * pulso(f, 503, 9, 26) + 0.45 * pulso(f, 545, 9, 28));
  }
  cerebro(f: number) {
    const O = this.olho.g; O.visible = true; O.position.set(-0.66, -1.20, 0); O.scale.setScalar(0.40); O.rotation.set(0, -0.62, 0); this.olho.u.uGl.value = 0.55 + 0.25 * pulso(f, 582, 10, 34) + 0.35 * pulso(f, 751, 9, 24);
    const C = this.cer, ac = EASE_CAM(clamp((f - 655) / 44)); C.g.visible = true; C.g.position.set(-0.04, 0.0, 0); C.g.scale.setScalar(0.74); C.g.rotation.set(0.05, 0.30 - 0.20 * smooth(582, 780, f), 0); C.u.uAc.value = ac; const pu = pulso(f, 667, 10, 30) + 1.1 * pulso(f, 714, 9, 26) + 0.7 * pulso(f, 760, 9, 18); C.u.uPu.value = pu + 0.10 * Math.sin(f / 8);
    this.fio.m.visible = true; this.uV.uS.value = mix(0.12, 1.1, EASE_CAM(clamp((f - 586) / 66))); this.uV.uF.value = f / 36; this.uV.uB.value = pulso(f, 622, 9, 30) + pulso(f, 751, 8, 22);
    const o = [0, 0, 0]; for (let i = 0; i < 5; i++) { const s = (((f / 78 + i / 5) % 1) + 1) % 1; if (s > this.uV.uS.value) continue; this.via.em(s, o); this.aura.poe(o[0], o[1], o[2] + 0.06, 0.17, 0.38 * Math.sin(Math.PI * clamp(s + 0.04)) ** 0.5 * (1 + 0.5 * this.uV.uB.value), 0); this.brilho.poe(o[0], o[1], o[2] + 0.07, 0.075, 0.9 * smooth(1, 0.9, s), 0); }
    this.aura.poe(-0.04, 0, -0.5, 1.4, 0.16 * ac + 0.16 * pu, 0);
    const e = Mo(f, 687, 26, 0.55), S = this.sol; S.g.visible = e > 0.002; S.g.position.set(0.80, 0.47, 0.55); S.g.scale.setScalar(0.155 * e); S.g.rotation.set(0.05, -0.20, 0); S.r.rotation.z = 0.25 * smooth(687, 736, f) + 1.2 * EASE_CAM(clamp((f - 734) / 46)) + f * 0.004; S.u.uB.value = pulso(f, 691, 9, 26) + 0.8 * pulso(f, 736, 9, 26); this.aura.poe(0.80, 0.47, 0.45, 0.55, 0.22 * clamp(e) + 0.15 * S.u.uB.value, 0);
    G.uLoc.value.set(1.0, 0.7, 1.1, 0.8); G.uLocCor.value.setRGB(1.0, 0.66, 0.25).multiplyScalar(0.55 * clamp(e) + 0.4 * S.u.uB.value);
  }
  melatonina(f: number) {
    const C = this.cer; C.g.visible = true; C.g.position.set(-0.10, 0.86, -0.55); C.g.scale.setScalar(0.86); C.g.rotation.set(0.05, 0.16 + 0.10 * smooth(780, 972, f), 0); C.u.uAc.value = 1; const la = smooth(872, 890, f); C.u.uPu.value = 0.10 * Math.sin(f / 8) + 0.5 * pulso(f, 876, 9, 26);
    const E = this.gla, GX = 0.10, GY = -0.28, S = 0.40; E.g.visible = true; E.g.position.set(GX, GY, 0.42); E.g.scale.setScalar(S * (1 + 0.03 * Math.sin(f / 9) * (1 - 0.8 * la) + 0.05 * pulso(f, 830, 9, 22))); E.g.rotation.y = 0.35 * Math.sin(f / 50); E.u.uAm.value = la * (0.85 + 0.15 * Math.sin(f / 10)) + 0.4 * pulso(f, 926, 9, 24); E.u.uPu.value = (1 - 0.7 * la) * (0.5 + 0.5 * Math.sin(f / 7)) + pulso(f, 830, 9, 26);
    this.fio2.m.visible = true; this.uV.uS.value = mix(-0.1, 1.1, EASE_CAM(clamp((f - 842) / 44))); this.uV.uF.value = f / 30; this.uV.uB.value = pulso(f, 876, 9, 26) + pulso(f, 926, 9, 24) + pulso(f, 957, 6, 12);
    const o = [0, 0, 0]; for (let i = 0; i < 4; i++) { const s = (((f / 60 + i / 4) % 1) + 1) % 1; if (s > this.uV.uS.value) continue; this.via2.em(s, o); this.aura.poe(o[0], o[1], o[2] + 0.06, 0.19, 0.40 * smooth(0, 0.08, s) * smooth(1, 0.92, s), 0); this.brilho.poe(o[0], o[1], o[2] + 0.07, 0.07, 0.9 * smooth(0, 0.08, s) * smooth(1, 0.92, s), 0); }
    this.aura.poe(GX - 0.15, GY + 0.1, 0.9, 0.62, 0.20 * la + 0.20 * pulso(f, 876, 9, 28) + 0.16 * pulso(f, 926, 9, 24), 0);
    // gotas: nascem no bico, caem e se abrem; com a luz nascem menores, mais raras e tudo fica lento
    const ck = GOTAS[f], V = 6.2, enc = mix(1, 0.62, smooth(878, 950, f)), y0 = GY - S * 1.02; for (let i = Math.max(0, Math.ceil(ck - V)); i <= ck; i++) { for (let j = 0; j < 3; j++) { const u = (ck - i - j * 0.31) / V; if (u <= 0 || u >= 1) continue; const nf = nasce(i), meno = mix(1, 0.50, smooth(872, 930, nf)) * (j > 0 ? 1 - smooth(868, 900, nf) : 1); if (meno < 0.02) continue; const a = i * 2.4 + j * 2.1, ab = (0.05 + 0.42 * u) * (j ? 1 : 0.45); const y = y0 - 0.02 - 1.35 * (0.30 * u + 0.70 * u * u); const r = 0.098 * (0.8 + 0.35 * ((i * 0.37 + j * 0.5) % 1)) * meno * enc * Math.min(1, u * 9) * smooth(1, 0.9, u); const x = GX + Math.sin(a) * ab, z = 0.46 + Math.cos(a) * ab * 0.6; this.got.poe(x, y, z, r, r * (1 + 0.15 * (1 - u)), r); this.lilas.poe(x, y, z - 0.05, r * 3.0, 0.20, 0); } }
    this.lilas.poe(GX, y0 - 0.25, 0.3, 0.9, 0.20 * (1 - 0.7 * la) + 0.16 * pulso(f, 830, 10, 30), 0);
  }
  sono(f: number) {
    const C = this.cer; C.g.visible = f < 1016; const so = EASE_CAM(clamp((f - 974) / 40)); C.g.position.set(0.25 - 0.1 * so, 1.30 + 1.15 * so, 2.5); C.g.scale.setScalar(0.27); C.g.rotation.set(0.05, 0.25, 0); C.u.uAc.value = 1; C.u.uPu.value = 0.3; if (f < 1016) this.aura.poe(0.25, 1.30 + 1.15 * so, 2.4, 0.42, 0.14, 0);
    const e = Mo(f, 1006, 26, 0.62), M = this.med; M.g.visible = e > 0.002; M.g.position.set(-0.15, TRV[1] + 0.01, 2.46); M.g.rotation.set(0, 0.16 + 0.05 * Math.sin(f / 40), 0); M.g.scale.setScalar(0.43 * e); const am = mix(1, 0.24, EASE_CAM(clamp((f - 1046) / 38))); M.poe(am, f * 0.16); M.u.uB.value = pulso(f, 1012, 9, 28) + pulso(f, 1051, 9, 26) + pulso(f, 1129, 9, 24);
    const r = Mo(f, 1083, 26, 0.60), D = this.rel; D.g.visible = r > 0.002; D.g.position.set(-0.12, TRV[1] + 0.150, 3.15); D.g.rotation.set(0, -0.10, 0); D.g.scale.setScalar(0.112 * r); const h = 3.2 * EASE_CAM(clamp((f - 1088) / 62)) + 0.004 * (f - 1083); D.u.uMi.value = PI2 * h; D.u.uHo.value = PI2 * (11 / 12 + h / 12); D.u.uBr.value = 0.15 + 0.5 * pulso(f, 1094, 9, 26);
    BANHO.uBaP.value.z *= 1 + 0.25 * pulso(f, 1111, 9, 30); this.q.trav.u.uBr.value = 0.5 * pulso(f, 1111, 9, 30);
  }
  apaga(f: number) {
    const q = this.q.trav.u; q.uBr.value = 1.5 * smooth(1305, 1318, f) * (1 - 0.35 * smooth(1322, 1342, f)); const es = smooth(1284, 1300, f); G.uKeyCor.value.multiplyScalar(1 - 0.10 * es + 0.30 * pulso(f, 1288, 10, 30)); G.uLoc.value.set(0, 1.3, 1.0, 0.8); G.uLocCor.value.setRGB(0.30, 0.42, 0.85).multiplyScalar(0.55 * pulso(f, 1324, 9, 24) + 0.35 * pulso(f, 1288, 10, 30));
  }
  payoff(f: number) {
    const k = smooth(PAGA, PAGA + 12, f), br = 1 + 0.05 * Math.sin(f / 9) + 0.30 * pulso(f, 1422, 10, 30) + 0.32 * pulso(f, 1521, 9, 20) + 0.25 * pulso(f, PAGA + 2, 10, 34); const N = this.q.not; N.u.uK.value = 1.05 * k * br; G.uLoc.value.set(NOT[0], NOT[1] + 0.03, 0.17, 0.26 + 0.05 * smooth(1420, 1436, f)); G.uLocCor.value.setRGB(1.0, 0.58, 0.22).multiplyScalar(2.1 * k * br); this.aura.poe(NOT[0], NOT[1] + 0.03, 0.26, 0.34, 0.14 * k * br, 0); this.aura.poe(NOT[0], NOT[1] + 0.03, 0.26, 0.12, 0.30 * k * br, 0);
    this.q.trav.u.uBr.value = 1.0 * pulso(f, 1460, 10, 34) + 0.25; const s = Mo(f, 1491, 24, 0.55); this.selo.g.visible = s > 0.002; this.selo.g.position.set(NOT[0] + 0.36, NOT[1] + 0.20, 0.36); this.selo.g.quaternion.copy(this.cam.quaternion); this.selo.g.rotateY(0.5 * (1 - clamp(s)) + 0.12 * Math.sin(f / 22)); this.selo.g.scale.setScalar(0.155 * s); this.selo.u.uB.value = pulso(f, 1496, 10, 26);
  }
  desenha(r: THREE.WebGLRenderer, f: number) { const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y); this.cam.aspect = tam.x / tam.y; const o = this.quadro(f); this.img.desenha(r, this.cena, this.cam, o); }
}
export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => new Mundo(), []); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
void EASE_OBJ; void NOT; export type { P3 };
