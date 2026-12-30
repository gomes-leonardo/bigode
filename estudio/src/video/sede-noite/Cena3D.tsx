// Cena 3D do Short "sede-noite": copo lapidado na cabeceira, corte da boca com glândulas, cérebro, ar pela boca, ícones, macro dos dentes e
// payoff, tudo num ThreeCanvas só; cada quadro é recalculado a partir do número do quadro (nenhum estado acumulado).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { geoGota, matGota } from "../../../kit/cabelo-molhado/pecas";
import { COR, Caminho, Fios, Fitas, Fumo, G, Inst, T, lin, mix, solido, type P3, type Pacote } from "../../../kit/sede-noite/base";
import { CP, criaCopo } from "../../../kit/sede-noite/copo";
import { criaArCond, criaCabeceira, criaDespertador, criaGarrafa, criaJanela, criaLuaP, criaMedidor, criaMoldura, criaParede, criaSelo, criaSoro, criaX, tuboGota } from "../../../kit/sede-noite/quarto";
import { GLAN, criaBact, criaCabeca, criaCerebro, criaGlandulas, criaNariz, criaUBoca } from "../../../kit/sede-noite/boca";
import { EASE_CAM, EASE_OBJ, MOLD, PAGA, TOTAL, camera, clamp, faixaBat, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), PI2 = Math.PI * 2;
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const QUARTO: Clima = { key: c3(0.60, 0.74, 1.05), ceu: c3(0.11, 0.155, 0.29), chao: c3(0.05, 0.05, 0.10), fre: c3(0.17, 0.18, 0.27), rim: c3(1.25, 0.70, 0.30), a: lin("#0B1226"), b: lin("#1D3266"), kd: [-0.62, 0.62, 0.30], fd: [0.35, 0.35, 0.85], rd: [0.75, 0.35, -0.50] };
const ESTUDIO: Clima = { key: c3(1.0, 0.98, 1.02), ceu: c3(0.22, 0.28, 0.44), chao: c3(0.07, 0.08, 0.15), fre: c3(0.27, 0.29, 0.38), rim: c3(0.35, 0.58, 1.1), a: lin("#0B1328"), b: lin("#2B4588"), kd: [-0.30, 0.66, 0.68], fd: [0.55, 0.15, 0.80], rd: [-0.6, 0.45, -0.55] };
const Mo = (f: number, a: number, d = 22, z = 0.62) => (f < a ? 0 : Math.max(0, mola(f, a, d, z)));

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 9 / 16, 0.05, 40); img?: Imagem; rf?: THREE.WebGLRenderTarget; fundo = criaFundo();
  quarto = new THREE.Group(); copo = criaCopo(); cab = criaCabeceira(); jan = criaJanela(); par = criaParede(); desp = criaDespertador(); garr = criaGarrafa(); soro = criaSoro(); selo = criaSelo(); icX = criaX(); ico = new THREE.Group(); mold = criaMoldura(0.56, 0.52, MOLD[1] - 0.26 - 0.036);
  gota = new Inst(geoGota(), matGota({ a: 0.42, k: 1.15 }), 90); ponto: Inst; bact = criaBact(90); lua = criaLuaP();
  uB = criaUBoca(); boca = new THREE.Group(); cabe; gla; cer; nar; ar = criaArCond(); med = criaMedidor(); vaz: THREE.Mesh; uVaz = { uBri: { value: 0 } };
  fita = new Fitas(30, COR.agua, 72, 7, 32); ronco: Fios; uRo = { uK: { value: 1 } };
  brilho = new Fumo(120, "#DCEBFF", true, 34); azul = new Fumo(70, COR.agua, true, 33); amb = new Fumo(40, COR.ambar, true, 33); quente = new Fumo(8, "#FFB061", true, -50);
  cond: { a: number; y: number; r: number; f: number }[] = []; pb: { p: V3; n: V3; r: number }[] = []; vias: Caminho[]; via2: Caminho[]; sinal: Caminho; gotV: Caminho[]; profs: [THREE.Mesh, THREE.ShaderMaterial][] = [];
  constructor(pk: Pacote) {
    this.cabe = criaCabeca(pk, this.uB); this.gla = criaGlandulas(pk); this.cer = criaCerebro(pk); this.nar = criaNariz(pk); this.boca.add(this.cabe.g, this.gla.g); this.cabe.g.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) this.profs.push([m, m.userData.prof]); });
    this.ponto = new Inst(new THREE.SphereGeometry(1, 24, 16), solido({ cor: "#DDF0FF", k: 0.9, rug: 0.3, esp: 0.6, emis: "#CFEAFF", emisK: 0.75 }), 40);
    this.vaz = T(tuboGota(0.085), solido({ cor: "#F2F8FF", k: 0.9, rug: 0.25, esp: 0.7, unis: this.uVaz, decl: "uniform float uBri;", extra: "em+=vec3(.80,.92,1.)*(.35+.6*uBri);" }), false); this.ronco = new Fios(6, 60, 14, solido({ cor: COR.ambar, k: 0.95, rug: 0.3, esp: 0.6, unis: this.uRo, decl: "uniform float uK;", extra: "em+=uCor*(.45+.45*uK);" }), false);
    // quarto
    this.cab.g.position.set(0, 0, 0); this.jan.g.position.set(-0.98, 2.02, -3.25); this.par.m.position.set(0, 1, -3.4); this.quarto.add(this.cab.g, this.jan.g, this.par.m);
    const gi = this.garr; this.ico.add(this.icX.g); this.icX.g.position.set(0, 0.86, 0.50); this.icX.g.scale.setScalar(0.62); void gi;
    const R = rng(23); for (let i = 0; i < 900 && this.cond.length < 250; i++) { const a = R() * PI2, y = 0.10 + 1.18 * R() ** 1.15, r = 0.006 + 0.021 * R() ** 2.6; if (y > 0.67 && y < 0.77) continue; if (this.cond.some((c) => Math.hypot((((c.a - a + 9.42478) % PI2) - Math.PI) * 0.36, c.y - y) < (c.r + r) * 1.25)) continue; this.cond.push({ a, y, r, f: R() }); }
    // boca
    const c = (l: P3[]) => new Caminho(l.map((p) => p.map((x) => x / 10) as P3)); const S = rng(7);
    this.vias = Array.from({ length: 7 }, (_, i) => { const a = (S() - 0.5) * 1.1, b = (S() - 0.5) * 0.5, z = 0.7 + 0.5 * S(); return c([[17, 1.4 + 3.2 * (i / 6 - 0.4), z + 1.5], [11.5, 0.7 + 1.8 * (i / 6 - 0.4), z + 0.7], [6.4, -0.15 + a * 0.45, z], [3.2, 0.1 + b * 0.8, z - 0.25], [0.2, 1.35 + b, z - 0.3], [-3.2, 1.45 + b, z - 0.3], [-5.8, -0.1 + b, z - 0.3], [-6.7, -4.0, z - 0.4], [-6.4, -9.5, z - 0.5], [-6.3, -15, z - 0.5]]); });
    this.via2 = Array.from({ length: 5 }, (_, i) => { const x = i / 4 - 0.5; return c([[9.3 + 6.4 * x, 3.4, 3.0], [9.0 + 5.8 * x, 2.2, 3.2], [8.2 + 4.2 * x, 0.8 + 0.2 * i, 2.8], [6.4 + 1.4 * x, -0.1 + 0.15 * i, 1.6], [4.0, -0.15, 0.9], [1.5, 0.95, 0.6], [-2.5, 1.5, 0.5], [-5.8, -0.2, 0.4], [-6.7, -5, 0.3], [-6.4, -12, 0.2]]); });
    this.sinal = c([[-1.6, 1.5, 0.9], [-3.6, 2.7, 1.3], [-6.2, 4.4, 1.6], [-7.6, 6.4, 2.2], [-7.4, 8.4, 3.4]]); this.gotV = [c([[-7.0, 2.2, 1.4], [-5.2, 2.5, 1.2], [-3.0, 2.3, 0.9], [-0.6, 1.5, 0.7]]), c([[1.0, -2.8, 1.3], [1.7, -2.1, 1.3], [2.2, -1.2, 0.9], [1.6, -0.2, 0.5]]), c([[-2.5, -4.0, 1.4], [-1.2, -3.1, 1.4], [0.2, -2.2, 1.0], [0.9, -0.6, 0.5]])];
    for (const nome of ["dnsp", "dnip"]) { const P = pk[nome + "_p"].a as Float32Array, N = pk[nome + "_n"].a as Int16Array; for (let k = 0, t = 0; k < 6000 && t < 34; k++) { const i = Math.floor(S() * (P.length / 3)); const p: V3 = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n: V3 = [N[i * 3] / 32767, N[i * 3 + 1] / 32767, N[i * 3 + 2] / 32767]; if (n[2] * 0.85 + n[0] * 0.5 < 0.55 || p[1] > 1.5 || p[1] < -2.0) continue; const r = 0.07 + 0.09 * S(); if (this.pb.some((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) < (q.r + r) * 1.05)) continue; this.pb.push({ p, n, r }); t++; } }
    this.cena.add(this.fundo.m, this.quarto, this.copo.g, this.desp.g, this.lua, this.garr, this.soro, this.selo.g, this.ico, this.mold, this.boca, this.cer.m, this.nar.g, this.ar.g, this.med.g, this.vaz, this.ronco.m, this.fita.m, this.gota.m, this.ponto.m, this.bact.m, this.brilho.m, this.azul.m, this.amb.m, this.quente.m); this.gota.m.renderOrder = 26;
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.22 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.20 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.28 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.4 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.3 * k); }
  /** ponto do mundo no pixel (px, py) do quadro de 1080x1920, a `d` unidades da câmera */
  tela(px: number, py: number, d: number) { const h = Math.tan((this.cam.fov * Math.PI) / 360) * d; return new THREE.Vector3(((px - 540) / 960) * h, ((960 - py) / 960) * h, -d).applyMatrix4(this.cam.matrixWorld); }
  onda(i: number, f: number, f0: number, k: number, v = 0.55, x = 0, z = 0) { const t = (f - f0) / 60; const a = this.copo.u.uAn.value[i]; if (t <= 0) a.set(0, 0, 0, 0); else a.set(x, z, t * v, k * smooth(0, 0.10, t) * Math.exp(-t * 1.9)); }
  anda(c: Caminho, s1: number, len: number, larg: number, k: number, sem: number, gira = 0.5, fim = 1) { if (k <= 0.004) return; this.fita.poe(this.cam.position, (t, o) => c.em(t, o), s1 - len, s1, (t) => larg * (0.22 + 0.78 * Math.sin(Math.PI * clamp(t)) ** 0.6), (t, s) => k * smooth(0, 0.22, t) * smooth(1, 0.86, t) * smooth(0, 0.05, s) * smooth(fim, fim - (fim < 1 ? 0.18 : 0.10), s), sem, gira); }
  quadro(f: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1364 ? f - TOTAL : f; G.uT.value = g / 60; const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.03; FU.uBokCor.value.setRGB(0.5, 0.68, 0.98); FU.uHalo.value.set(0.5, 0.56, 0.85, 1);
    for (const o of [this.brilho, this.azul, this.amb, this.quente, this.fita, this.gota, this.ponto, this.bact, this.copo.gota]) o.zera();
    const Q = P === "S01" || P === "S02" || P === "S08" || P === "S09", B = !Q || P === "S08"; this.quarto.visible = Q; this.copo.g.visible = Q || (P === "S03" && f < 312); this.desp.g.visible = Q; this.garr.visible = P === "S02" || P === "S08"; this.boca.visible = B; this.cer.m.visible = P === "S04" || P === "S05" || P === "S06"; for (const o of [this.soro, this.selo.g, this.ico, this.mold, this.nar.g, this.ar.g, this.med.g, this.vaz, this.ronco.m, this.lua]) o.visible = false; for (const [m, p] of this.profs) m.userData.prof = P === "S08" || P === "S07" ? undefined : p;
    this.boca.position.set(0, 0, 0); this.boca.scale.setScalar(0.1); this.uB.uClip.value.set(0, 0, 0, 0); this.uB.uFil.value = 0; this.uB.uMasc.value.set(-1.6, 0.4, 0, 1); this.cabe.perto.visible = false; this.cabe.cab.visible = true; this.gla.g.visible = P === "S03"; this.cabe.longe.visible = true;
    this.cer.m.position.set(-0.45, 1.20, -0.04); this.cer.m.scale.setScalar(0.70); this.cer.m.rotation.y = Math.PI; this.cer.u.uAc.value = 0; this.cer.u.uPu.value = 0;
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.90, 0.38, -0.20).normalize(); G.uFx.value.set(fx * (Q ? 1.7 : 1.5) + dir.dot(new THREE.Vector3(...c.alvo)), 0.36, fk * 0.75); G.uFxCor.value.setRGB(0.62, 0.80, 1.25);
    if (P === "S07" || (P === "S08" && f < 1225)) { G.uFx.value.x = fx * 0.55 + dir.dot(new THREE.Vector3(...c.alvo)); G.uFx.value.y = 0.10; G.uFx.value.z = fk * 0.42; } const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.12, vinh: 0.42, ao: 0.16, centro: new THREE.Vector3(0, 0.7, -0.2), raio: 2.6 };
    if (Q) { this.clima(QUARTO, lz); this.mesa(g, lz); } else { this.clima(ESTUDIO, lz); img.centro.set(-0.1, 0.3, 0); img.raio = 2.1; img.ao = 0.12; }
    if (P === "S01" || P === "S09") this.gancho(g);
    if (P === "S02") this.cima(f);
    if (P === "S03") this.glandulas(f, img);
    if (P === "S04") this.sinalSede(f, lz);
    if (P === "S05") this.arBoca(f);
    if (P === "S06") this.icones(f);
    if (P === "S07") this.dentes(f, img);
    if (P === "S08") this.payoff(f);
    if (this.copo.g.visible) { this.copo.gota.sobe(); this.copo.u.uBri.value = 0.55 * lz + 0.08 * Math.sin((g / TOTAL) * PI2 * 7); img.antes = () => this.pinta(); }
    for (const o of [this.brilho, this.azul, this.amb, this.quente]) o.sobe(cam); this.fita.sobe(); for (const o of [this.gota, this.ponto, this.bact]) o.sobe(); return img;
  }
  /** cabeceira, janela, luz do abajur e poeira da noite */
  mesa(g: number, lz: number) {
    this.copo.poe(0, 0, 0); this.copo.u.uMesa.value = 1; this.copo.nivel(0.74); this.cab.uC.uCop.value.set(0, 0, 1, 1); this.jan.u.uLu.value = 1 + 0.10 * lz; this.par.u.uAbj.value = 1; for (let i = 0; i < 3; i++) this.copo.u.uAn.value[i].set(0, 0, 0, 0);
    const D = this.desp; D.g.position.set(0.60, 0.41, -1.75); D.g.scale.setScalar(0.36); D.g.rotation.set(0, 0.02, 0); D.u.uHo.value = (3.1 / 12) * PI2; D.u.uMi.value = (0.1 + g / TOTAL * 0.02) * PI2; D.u.uBr.value = 0.4 * lz;
    G.uLoc.value.set(1.9, 1.35, 0.35, 0.95); G.uLocCor.value.setRGB(1.05, 0.56, 0.22); const w = (g / TOTAL) * PI2; const R = rng(5); for (let i = 0; i < 30; i++) { const a = 3 + (i % 5), r = [R(), R(), R(), R(), R()]; this.brilho.poe(mix(-1.5, 1.5, r[0]) + 0.10 * Math.sin(w * a + r[3] * 6), mix(0.15, 2.6, r[1]) + 0.10 * Math.cos(w * a + r[4] * 6), mix(-2.2, 0.9, r[2]), 0.007 + 0.008 * r[3], 0.24 * (0.6 + 0.4 * Math.sin(w * (a + 4) + r[4] * 6)), 0); }
    this.quente.poe(-1.45, 1.9, -3.1, 1.6, 0.0, 0);
  }
  /** gotas de condensação pousadas; k = quantas crescem */
  gotas(g: number, k = 1) { const w = (g / TOTAL) * PI2; for (const c of this.cond) this.copo.poeGota(c.a, c.y, c.r * k * (1 + 0.05 * Math.sin(w * 7 + c.f * 30)), 1 + 0.25 * (c.r > 0.015 ? 1 : 0)); }
  gancho(g: number) {
    this.gotas(g); this.copo.u.uOnd.value = 0.030; const t = clamp((g - 34) / 92); const e = EASE_CAM(t) * 0.75 + 0.25 * t; const a = 1.28 + 0.03 * Math.sin(e * 9), y = 1.24 - 0.92 * e; this.copo.poeGota(a, y, 0.030 - 0.006 * e, 1.45); for (let i = 1; i < 16; i++) { const yy = y + i * 0.055; if (yy < 1.24) this.copo.poeGota(1.28 + 0.03 * Math.sin(((1.24 - yy) / 0.92) * 9), yy, 0.0075 * (1 - i / 17) + 0.002, 1.8); }
    // segunda gota, menor, do outro lado
    const t2 = clamp((g - 92) / 60), e2 = EASE_CAM(t2); this.copo.poeGota(1.92, 1.10 - 0.45 * e2, 0.022, 1.35);
    this.onda(0, g, 75, 0.62); this.onda(1, g, 84, 0.45); this.onda(2, g, 96, 0.32); this.desp.u.uMi.value += EASE_CAM(clamp((g - 112) / 30)) * PI2 * 0.30; this.desp.u.uHo.value += EASE_CAM(clamp((g - 112) / 30)) * PI2 * 0.025; this.desp.u.uBr.value += 0.6 * pulso(g, 112, 10, 24);
  }
  cima(f: number) {
    this.gotas(f); this.copo.u.uOnd.value = 0.022; const q = 187, t = (f - (q - 26)) / 26; if (t > 0 && t < 1.02) { const y = mix(2.55, 0.74, t * t); this.gota.poe(0, y, 0, 0.045 * smooth(0, 0.3, t), 0.058 * smooth(0, 0.3, t), 0.045 * smooth(0, 0.3, t)); } const s = f - q; if (s > 0 && s < 34) for (let i = 0; i < 7; i++) { const a = (i / 7) * PI2 + 0.4, u = s / 34; this.gota.poe(Math.cos(a) * 0.19 * u, 0.74 + 0.95 * u * (1 - u) * (0.7 + 0.3 * (i % 2)), Math.sin(a) * 0.19 * u, 0.014 * (1 - u) + 0.002, 0.014 * (1 - u) + 0.002, 0.014 * (1 - u) + 0.002); }
    if (f < 243) { this.onda(0, f, q, 1.0, 0.42); this.onda(1, f, q + 9, 0.75, 0.42); this.onda(2, f, q + 18, 0.55, 0.42); } else { this.onda(0, f, 243, 1.0, 0.62); this.onda(1, f, 249, 0.8, 0.62); this.onda(2, f, 256, 0.6, 0.62); }
    const e = Mo(f, 213, 24, 0.6); this.ico.visible = this.garr.visible = e > 0.002; const p = this.tela(790, 800, 3.7); const cq = this.cam.quaternion; const s2 = 0.46 * e; for (const o of [this.ico, this.garr]) { o.position.copy(p).add(new THREE.Vector3(0, -0.86 * s2, 0).applyQuaternion(cq)); o.quaternion.copy(cq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.10, 0.28 * Math.sin(f / 26), 0.05 * Math.sin(f / 19)))); o.scale.setScalar(s2); }
    const des = smooth(240, 264, f); this.icX.u.uDes.value = des; this.icX.g.scale.setScalar(0.54 * (0.85 + 0.15 * Mo(f, 219, 20)) * (1 + 0.10 * des)); G.uLoc.value.set(p.x, p.y + 0.6, p.z + 0.2, 0.7); G.uLocCor.value.setRGB(0.5, 0.6, 0.85).multiplyScalar(0.8 * e); const R = rng(41); for (let i = 0; i < 26; i++) { const a = R() * 0.5, u = clamp((f - 240 - 20 * a) / 26), si = R() < 0.5 ? -1 : 1, l = (R() * 2 - 1) * 0.24; if (u > 0 && u < 1) { const o = new THREE.Vector3(l + (R() - 0.5) * 0.3 * u, l * si + 0.22 * u * R(), 0.26).applyQuaternion(cq).add(p); this.amb.poe(o.x, o.y, o.z, 0.028 * (1 - u) + 0.006, 0.75 * Math.sin(Math.PI * u), 0); } else { R(); R(); } }
  }
  glandulas(f: number, img: OpImagem) {
    void img; const T2 = smooth(268, 306, f); if (this.copo.g.visible) { this.gotas(f); this.copo.poe(0.04, -1.28 - 2.1 * T2, 4.2 + 0.5 * T2); this.copo.nivel(0.74); this.copo.u.uMesa.value = 0; this.onda(0, f, 262, 0.6); this.onda(1, f, 270, 0.5); this.onda(2, f, 280, 0.4); }
    this.uB.uMasc.value.set(-2.2, 0.2, 1, 1); this.cabe.g.visible = true; const ap = EASE_OBJ(clamp((f - 296) / 22)), cai = EASE_CAM(clamp((f - 343) / 34)); const pu = 0.10 * Math.sin(f / 7); this.gla.u.uBri.value = (0.25 + 0.75 * ap) * mix(1 + pu, 0.10, cai); this.gla.p.forEach((k, i) => k.scale.setScalar(GLAN[i][3] * (0.55 + 0.45 * Mo(f, 296 + i * 4, 22, 0.55)) * (1 - 0.10 * cai) * (1 + 0.04 * Math.sin(f / 8 + i) * (1 - cai)))); GLAN.forEach(([x, y, z], i) => this.azul.poe(x / 10, y / 10, z / 10 + 0.05, 0.26, 0.34 * ap * (1 - cai) + 0.02, i * 0.3));
    this.uB.uUm.value = mix(1, 0.10, EASE_CAM(clamp((f - 420) / 28)));
    // gotinhas: muitas e grandes até 343, raras e pequenas depois de 383
    this.gotV.forEach((c, j) => { const o = [0, 0, 0]; for (let i = 0; i < 30; i++) { const n0 = 304 + j * 3 + i * 9; const cheio = n0 < 350, meio = n0 < 386; if (!cheio && meio && i % 2) continue; if (!meio && i % 4 !== j) continue; const r = cheio ? 0.030 : meio ? 0.022 : 0.013; const vida = cheio ? 34 : 46; const u = (f - n0) / vida; if (u <= 0 || u >= 1) continue; c.em(EASE_CAM(u) * 0.6 + u * 0.4, o); const s = r * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.45; this.gota.poe(o[0], o[1] + 0.02 * Math.sin(u * 3.14), o[2] + 0.02, s * 0.92, s * 1.1, s * 0.92); } });
    const m = Mo(f, 292, 26, 0.7); const M = this.med; M.g.visible = m > 0.002; M.g.position.set(0.50, -0.46, 0.12); M.g.scale.setScalar(0.66 * m); M.u.uN.value = mix(0.94 + 0.012 * Math.sin(f / 9), 0.20, EASE_CAM(clamp((f - 343) / 40)) * 0.78 + 0.22 * smooth(383, 440, f)); M.u.uAc.value = 1 + 0.5 * pulso(f, 343, 10, 26); M.poe(); this.azul.poe(0.50, -0.46 + 0.33 * M.u.uN.value, 0.1, 0.30, 0.16 * m * M.u.uN.value, 0);
  }
  sinalSede(f: number, lz: number) {
    this.uB.uUm.value = mix(0.85, 0.02, EASE_CAM(clamp((f - 488) / 28))); const o = [0, 0, 0]; const fr = EASE_CAM(clamp((f - 531) / 40)); const n = 17; for (let i = 0; i < n; i++) { const s = i / (n - 1); const k = smooth(s - 0.02, s + 0.05, fr * 1.07); if (k <= 0) continue; this.sinal.em(s, o); const on = 0.5 + 0.5 * Math.cos((s * 2.2 - f / 34) * PI2); const r = 0.021 * k * (0.75 + 0.55 * on); this.ponto.poe(o[0], o[1], o[2], r, r, r); this.azul.poe(o[0], o[1], o[2] + 0.02, 0.085, (0.22 + 0.55 * on) * k, 0); } if (fr > 0 && fr < 1) { this.sinal.em(fr, o); this.brilho.poe(o[0], o[1], o[2] + 0.04, 0.16, 0.75 * Math.sin(Math.PI * fr) ** 0.5, 0); }
    const ac = EASE_CAM(clamp((f - 570) / 28)), p2 = pulso(f, 577, 10, 30), p3 = pulso(f, 613, 9, 24); this.cer.u.uAc.value = ac; this.cer.u.uPu.value = 0.9 * p2 + 0.6 * p3 + 0.10 * Math.sin(f / 10); const v = Mo(f, 577, 24, 0.55); this.vaz.visible = v > 0.002; this.vaz.position.set(-0.45, 1.20 + 0.012 * Math.sin(f / 15), 0.66); this.vaz.scale.setScalar(0.27 * v * (1 + 0.20 * p3)); this.vaz.rotation.y = 0.22 * Math.sin(f / 24); this.uVaz.uBri.value = p2 + p3; this.amb.poe(-0.45, 1.2, -0.3, 1.25, 0.22 * ac * (1 + 0.5 * p2 + 0.4 * p3), 0); G.uLoc.value.set(-0.45, 0.72, 0.6, 0.55); G.uLocCor.value.copy(lin(COR.ambar)).multiplyScalar(0.85 * ac * (1 + 0.4 * p3)); void lz;
  }
  /** fitas de ar pela boca; k = força, n = quantas vias, f0 = quando começam */
  sopro(f: number, f0: number, n: number, k: number, larg: number, per = 62) { for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const t = f - f0 - i * 9 - j * per / 1; const ci = Math.floor((f - f0 - i * 9) / (3 * per)); const u = (f - f0 - i * 9 - j * per - Math.max(0, ci) * 3 * per); const s = u / 78; if (t < 0 || s < 0 || s > 1.35) continue; this.anda(this.vias[i], s, 0.34, larg, k, 0.13 * i + 0.31 * j, 0.45, 0.84); } }
  arBoca(f: number) {
    this.uB.uUm.value = mix(mix(0.42, 0.16, EASE_CAM(clamp((f - 748) / 26))), 0, EASE_CAM(clamp((f - 788) / 24))); this.cer.u.uAc.value = 1 - smooth(650, 700, f); this.cer.u.uPu.value = 0; this.amb.poe(-0.45, 1.2, -0.3, 1.2, 0.20 * (1 - smooth(643, 690, f)), 0);
    this.sopro(f, 697, 4, 0.95, 0.085); if (f > 786) for (let i = 4; i < 7; i++) for (let j = 0; j < 2; j++) this.anda(this.vias[i], (f - 786 - (i - 4) * 5 - j * 26) / 70, 0.36, 0.10, 1, 0.2 * i, 0.5); const m = pulso(f, 676, 10, 30); G.uLoc.value.set(0.42, 0.0, 0.5, 0.45); G.uLocCor.value.setRGB(0.45, 0.62, 0.9).multiplyScalar(0.55 * m + 0.35 * smooth(706, 730, f) + 0.5 * pulso(f, 750, 9, 24) + 0.5 * pulso(f, 790, 9, 24));
  }
  icones(f: number) {
    const F = smooth(845, 860, f) + smooth(880, 895, f) + smooth(913, 928, f) + smooth(948, 962, f); this.uB.uUm.value = mix(0.20, 0, smooth(945, 965, f)); this.sopro(f, 760, 4, 0.55 + 0.11 * F, 0.060 + 0.012 * F); if (f > 946) for (let i = 4; i < 7; i++) this.anda(this.vias[i], (f - 946 - (i - 4) * 5) / 58, 0.36, 0.13, 1, 0.2 * i, 0.5);
    const e = Mo(f, 848, 24, 0.6), d = EASE_CAM(clamp((f - 906) / 24)); const N = this.nar.g; N.visible = e > 0.002; const p = this.tela(845, mix(770, 1010, d), 9.0); N.position.copy(p); N.quaternion.copy(this.cam.quaternion); N.rotateY(0.20 * Math.sin(f / 30)); N.scale.setScalar(0.128 * e * mix(1, 0.70, d)); const ta = Mo(f, 858, 20, 0.55); { const k = Math.max(0.001, 0.4 + 0.6 * ta); this.nar.nt.scale.setScalar(1.18 * k); }; this.nar.u.uTa.value = 0.25 + pulso(f, 862, 10, 26) + 0.18 * Math.sin(f / 8);
    // ondas de ronco: arcos âmbar que nascem na garganta e crescem para a frente
    this.ronco.m.visible = f > 880; for (let i = 0; i < 6; i++) { const t0 = f - 880 - i * 9; const u = t0 < 0 ? -1 : (t0 % 54) / 54; const r = 0.10 + 0.62 * Math.max(0, u), al = u < 0 ? 0 : Math.sin(Math.PI * clamp(u)) ** 0.6, ab = 0.80 - 0.10 * u; this.ronco.poe(i, (t, o) => { const a = (t * 2 - 1) * ab + 0.42; o[0] = -0.66 + r * Math.cos(a); o[1] = -0.22 + r * Math.sin(a) * 1.05; o[2] = 0.20 + 0.10 * u; }, (t) => 0.0001 + 0.024 * al * Math.sin(Math.PI * clamp(t * 0.96 + 0.02)) ** 0.4); } this.ronco.fim(); this.uRo.uK.value = pulso(f, 883, 10, 24); this.amb.poe(-0.62, -0.16, 0.15, 0.42, 0.45 * smooth(880, 892, f) * (0.75 + 0.25 * Math.sin(f / 5)), 0);
    const q = EASE_OBJ(clamp((f - 908) / 20)); this.ar.g.visible = q > 0.001; const pa = this.tela(mix(1420, 822, q), 700, 8.9); this.ar.g.position.copy(pa); this.ar.g.quaternion.copy(this.cam.quaternion); this.ar.g.rotateY(-0.16); this.ar.g.rotateX(0.10); this.ar.g.scale.setScalar(0.44); this.ar.al.rotation.x = -0.15 + 0.75 * smooth(914, 930, f); if (f > 916) this.via2.forEach((c, i) => { for (let j = 0; j < 3; j++) { const s = (f - 918 - i * 3 - j * 21) / 60; if (s > 0 && s < 1.3) this.anda(c, s, 0.30, 0.085, 1.0, 0.17 * i + 0.3 * j, 0.4); } });
  }
  dentes(f: number, img: OpImagem) {
    img.centro.set(0.1, 0, 0.1); img.raio = 0.95; img.ao = 0.05; this.cabe.perto.visible = true; this.uB.uUm.value = 0.30; const F = this.uB.uFil; F.value = EASE_CAM(clamp((f - 1012) / 26)) * mix(mix(1, 0.52, EASE_CAM(clamp((f - 1059) / 34))), 0.05, EASE_CAM(clamp((f - 1140) / 32)));
    this.pb.forEach((b, i) => { const k = Mo(f, 1102 + (i % 23) * 2.2, 22, 0.5); if (k <= 0) return; const r = b.r * k * (1 + 0.05 * Math.sin(f / 7 + i)), h = r * 0.75 + 0.03 * Math.abs(Math.sin(f / 11 + i * 1.7)) * k; this.bact.poe((b.p[0] + b.n[0] * h) / 10, (b.p[1] + b.n[1] * h) / 10, (b.p[2] + b.n[2] * h) / 10, r / 10, r / 10, r / 10); });
    const e = Mo(f, 1100, 24, 0.65); const D = this.desp; D.g.visible = this.lua.visible = e > 0.002; const z = 1.02; const p = this.tela(862, 1105, z); const s = 0.036; D.g.position.copy(p); D.g.quaternion.copy(this.cam.quaternion); D.g.rotateY(-0.18); D.g.scale.setScalar(s * e); const hr = EASE_CAM(clamp((f - 1104) / 84)); D.u.uMi.value = PI2 * (0.1 + 3 * hr); D.u.uHo.value = PI2 * (1.1 / 12 + (3 / 12) * hr); D.u.uBr.value = 0.3 + 0.5 * pulso(f, 1106, 10, 24); const a = mix(2.75, 0.42, EASE_CAM(clamp((f - 1102) / 86)) * 0.7 + 0.3 * clamp((f - 1102) / 86)); const q = new THREE.Vector3(Math.cos(a) * 0.066, Math.sin(a) * 0.066, 0.010).applyQuaternion(this.cam.quaternion).add(p); this.lua.position.copy(q); this.lua.scale.setScalar(0.013 * e); this.brilho.poe(q.x, q.y, q.z, 0.040, 0.30 * e, 0);
  }
  payoff(f: number) {
    this.gotas(f); this.copo.nivel(1.24); this.copo.u.uOnd.value = 0.028; const p = pulso(f, PAGA, 9, 34); this.onda(0, f, PAGA, 0.8); this.onda(1, f, PAGA + 9, 0.6); this.onda(2, f, PAGA + 18, 0.4); this.copo.u.uGan.value = 1 + 0.6 * p; this.azul.poe(0, 0.75, -0.55, 1.15, 0.16 + 0.42 * p, 0); this.brilho.poe(0, 1.0, -0.6, 0.9, 0.16 * p, 0);
    this.desp.g.visible = false; const M = this.mold; M.visible = true; M.position.set(...MOLD); M.rotation.y = 0; this.boca.scale.setScalar(0.060); this.boca.position.set(MOLD[0] - 0.045, MOLD[1] - 0.02, MOLD[2] - 0.03); this.uB.uClip.value.set(MOLD[0], MOLD[1], 0.284, 0.264); this.uB.uUm.value = EASE_CAM(clamp((f - 1290) / 26)); const pl = pulso(f, 1295, 10, 34); this.azul.poe(MOLD[0], MOLD[1], MOLD[2] + 0.12, 0.42, 0.40 * pl, 0);
    const e = Mo(f, 1252, 26, 0.62), e2 = Mo(f, 1259, 26, 0.62); this.garr.visible = e > 0.002; this.garr.position.set(-0.71, 0, -0.50); this.garr.quaternion.identity(); this.garr.rotation.y = 0.4 + 0.10 * Math.sin(f / 40); this.garr.scale.setScalar(0.69 * e); this.soro.visible = e2 > 0.002; this.soro.position.set(0.70, 0, 0.12); this.soro.rotation.y = -0.18 + 0.10 * Math.sin(f / 36); this.soro.scale.setScalar(0.62 * e2);
    const s = Mo(f, 1327, 24, 0.55); this.selo.g.visible = s > 0.002; this.selo.g.position.set(0, 0.92, 0.55); this.selo.g.quaternion.copy(this.cam.quaternion); this.selo.g.rotateY(0.5 * (1 - clamp(s)) + 0.10 * Math.sin(f / 22)); this.selo.g.scale.setScalar(0.21 * s); this.selo.u.uB.value = pulso(f, 1331, 10, 26); G.uLoc.value.set(1.9, 1.35, 0.55, 1.05); G.uLocCor.value.setRGB(1.0, 0.62, 0.32);
  }
  r?: THREE.WebGLRenderer;
  /** fundo sem o copo, com mipmaps: é o que o vidro refrata */
  pinta() { const r = this.r!; const w = this.img!.cena.width, h = this.img!.cena.height; if (!this.rf || this.rf.width !== w) { this.rf = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); } const u = this.copo.u; this.copo.g.visible = false; const g0 = this.selo.g.visible; this.selo.g.visible = false; r.setRenderTarget(this.rf); r.clear(); r.render(this.cena, this.cam); this.copo.g.visible = true; this.selo.g.visible = g0; u.uFundo.value = this.rf.texture; u.uVP.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); }
  desenha(r: THREE.WebGLRenderer, f: number) { const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y); this.r = r; this.cam.aspect = tam.x / tam.y; const o = this.quadro(f); this.img.desenha(r, this.cena, this.cam, o); }
}
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
void CP;
