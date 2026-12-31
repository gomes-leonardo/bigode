// Cena 3D do Short "cabelo-cacheado-frizz": mecha de cachos fio a fio com a capinha da gelatina, mãos esculturais, macro da película, halo de
// frizz, secagem com relógio, capinha quebrando e o payoff, tudo num ThreeCanvas só; cada quadro é recalculado a partir do número dele.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { Mao, type Pose, REPOUSO, geoMao, mixPose, soma } from "../../../kit/estalar-dedos/mao";
import { criaOk } from "../../../kit/estalar-dedos/objetos";
import { COR, G, Nevoa, type Pacote, lin, naTela, v3 } from "../../../kit/cabelo-cacheado-frizz/base";
import { Mecha, type OpMecha, cachosDisco, geosMecha } from "../../../kit/cabelo-cacheado-frizz/mecha";
import { criaLaco, criaOleo, criaPergunta, criaPunho, criaRelogioAmeixa } from "../../../kit/cabelo-cacheado-frizz/objetos";
import { CORTES, EASE_CAM, EASE_OBJ, TOTAL, type V3, XF, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const ESTUDIO: Clima = { key: c3(1.12, 0.92, 0.72), ceu: c3(0.24, 0.20, 0.28), chao: c3(0.09, 0.06, 0.09), fre: c3(0.20, 0.17, 0.18), rim: c3(1.25, 0.72, 0.62), a: lin(COR.ameixa, 0.62), b: lin("#5E3A62", 0.80), kd: [-0.72, 0.52, 0.46], fd: [0.55, 0.15, 0.82], rd: [0.70, 0.40, -0.60] };
const MACRO: Clima = { ...ESTUDIO, key: c3(1.05, 0.88, 0.70), fre: c3(0.20, 0.17, 0.18), rim: c3(0.9, 0.55, 0.5) };
const osc = (g: number, p: number) => Math.sin((g / p) * 2 * Math.PI);
const APERTO: Pose = [[16, 14, 10, 4], [26, 30, 18, 0], [28, 32, 18, 0], [30, 34, 20, 0], [32, 34, 20, 2]];
const SOLTA: Pose = [[-4, -6, -4, -4], [-10, -8, -6, -3], [-10, -8, -6, 0], [-10, -8, -6, 3], [-9, -8, -6, 7]];

const OP: OpMecha = { cachos: cachosDisco(15, 3.3, 20.5, 1.02, 5.0), fios: 58, seg: 120, lad: 5, esp: 0.052, larg: 0.66, fundo: 0.44, topo: 11.8, gotas: 90, pos: 620, soltos: 300 };
const OPM: OpMecha = { cachos: [{ x: 0, z: 0, fase: 0.4, comp: 17, raio: 2.35, voltas: 2.5, mao: 1, sem: 0.31 }, { x: -6.6, z: -7, fase: 2.2, comp: 17, raio: 2.1, voltas: 2.7, mao: -1, sem: 0.72 }, { x: 6.4, z: -8, fase: 4.0, comp: 17, raio: 2.2, voltas: 2.4, mao: 1, sem: 0.12 }], fios: 84, seg: 220, lad: 8, esp: 0.125, larg: 1.55, fundo: 0.80, topo: 8.5, gotas: 4, pos: 4, soltos: 4, reta: true };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 400); img?: Imagem; fundo = criaFundo();
  a: Mecha; b: Mecha; m: Mecha; E: Mao; D: Mao; perg = criaPergunta(); oleo = criaOleo(); oleo2 = criaOleo(); rel = criaRelogioAmeixa(); ok = criaOk(); laco = criaLaco(); laco2 = criaLaco();
  ouro = new Nevoa(40, COR.capa, true, 43); lar = new Nevoa(40, COR.laranja, true, 43); menta = new Nevoa(10, COR.menta, true, 44); poe = new Nevoa(80, "#F3C9A0", true, 42); nev: Nevoa[]; todos: THREE.Object3D[];
  constructor(pk: Pacote) {
    const g = geosMecha(OP); this.a = new Mecha(OP, g); this.b = new Mecha(OP, g); this.m = new Mecha(OPM, geosMecha(OPM)); this.m.u.uDim.value.w = 2.9; this.m.u.uFol.value = 0.22; this.m.u.uVeu.value = 0.16;
    const gm = geoMao(pk, "mao"); this.E = new Mao(pk, gm); this.D = new Mao(pk, gm, true); for (const h of [this.E, this.D]) { h.g.add(criaPunho()); const u = (h.pele.material as THREE.ShaderMaterial).uniforms; u.uCor.value = lin(COR.pele, 0.74); u.uEsp.value = 0.13; u.uRug.value = 0.60; }
    this.laco.position.y = OP.topo - 0.5; this.laco2.position.y = OP.topo - 0.5; this.a.g.add(this.laco); this.b.g.add(this.laco2);
    this.todos = [this.a.g, this.b.g, this.m.g, this.E.g, this.D.g, this.perg.g, this.oleo, this.oleo2, this.rel.g, this.ok.g]; this.nev = [this.ouro, this.lar, this.menta, this.poe]; for (const n of [this.ouro, this.lar, this.menta]) (n.p.material as THREE.ShaderMaterial).depthTest = false;
    this.cena.add(this.fundo.m, ...this.todos, ...this.nev.map((n) => n.p));
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.18 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.14 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.20 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.45 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.42 * k); }
  loc(p: THREE.Vector3, r: number, cor: string, k: number) { G.uLoc.value.set(p.x, p.y, p.z, r); G.uLocCor.value.copy(lin(cor)).multiplyScalar(k); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.05; cam.far = Math.max(120, c.d * 4); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= CORTES[7] ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; for (const n of this.nev) n.zera(); for (const m of [this.a, this.b, this.m]) { m.limpa(); m.u.uFas.value = (g / 150) * 2 * Math.PI; } this.E.limpa(); this.D.limpa();
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.06; FU.uBokCor.value.setRGB(1.0, 0.62, 0.42); FU.uHalo.value.set(0.36, 0.55, 0.80, 1); this.clima(P === "S03" ? MACRO : ESTUDIO, lz);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(1, 0.30, 0).applyQuaternion(cam.quaternion).normalize(); G.uFx.value.set(fx * c.d * 0.30 + dir.dot(v3(...c.alvo)), c.d * 0.07, fk * 0.55); G.uFxCor.value.setRGB(1.15, 0.92, 0.66);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.36, ao: 0.55, centro: v3(0, 0, 0), raio: 15 };
    { const S = rng(5), esc = c.d / 21, a_ = (c.az * Math.PI) / 180, rx = Math.cos(a_), rz = -Math.sin(a_), dx = Math.sin(a_), dz = Math.cos(a_); for (let i = 0; i < 24; i++) { const r = [S(), S(), S(), S()], w = (g / TOTAL) * Math.PI * 2, a = Math.round(3 + 5 * r[0]); const h = esc * ((r[1] - 0.5) * 6.4 + 0.25 * Math.sin(w * a + r[2] * 6)), pr = -esc * (4 + 3 * r[3]); this.poe.poe(c.alvo[0] + rx * h + dx * pr, c.alvo[1] + esc * ((r[2] - 0.4) * 9 + 0.35 * Math.cos(w * a + r[3] * 6)), c.alvo[2] + rz * h + dz * pr, esc * (0.05 + 0.07 * r[0]), 0.42 * (0.6 + 0.4 * Math.sin(w * (a + 3) + r[1] * 6)), r[0]); } }
    const d = c.d;
    if (P === "S01" || P === "S09") this.gancho(f, g, P === "S09");
    if (P === "S02") this.durinho(f, cam, d);
    if (P === "S03") this.pelicula(f, img);
    if (P === "S04") this.antes(f);
    if (P === "S05") this.frizz(f);
    if (P === "S06") this.seca(f, cam, d, img, c.alvo[0]);
    if (P === "S07") this.oleoS(f);
    if (P === "S08") this.macio(f, cam, d);
    for (const m of [this.a, this.b, this.m]) m.pronta(); for (const n of this.nev) n.sobe(H); return img;
  }
  /** as duas mãos amparam a mecha de baixo; am = quanto sobem com o amasso, fe = fechamento dos dedos, ab = quanto se afastam */
  maos(am: number, fe: number, ab = 0, w = 0, desce = 0) {
    [this.E, this.D].forEach((M, i) => { const s = i ? 1 : -1; M.g.visible = true; M.esc(0.94); M.g.position.set(s * (6.5 - 1.0 * fe + 6.5 * ab), -10.4 + 4.6 * am - desce + 0.12 * Math.sin(w + i), 3.4 + 0.8 * ab); M.g.rotation.set(0, 0, 0); M.g.rotation.order = "YXZ"; M.g.rotation.set(-0.38, -s * 0.78, s * (0.30 + 0.10 * ab), "YXZ");
      let p = mixPose(SOLTA, APERTO, clamp(fe)); for (let k = 0; k < 5; k++) p = soma(p, k, [1.6 * Math.sin(w + k * 0.7 + i), 1.4 * Math.sin(w + k * 0.7 - 0.4 + i), 0, 0]); M.poe(p); });
  }
  umida(m: Mecha, k: number, gotas: number) { const u = m.u; u.uUmi.value = k; u.uUmiC.value = 0.5 * k; u.uGo.value = gotas; }
  gancho(f: number, g: number, s9: boolean) {
    const M = this.a, u = M.u; M.g.visible = true; const p1 = pulso(g, 47, 13, 34), p2 = pulso(g, 151, 12, 34), p3 = pulso(g, 177, 13, 40), p9 = s9 ? 1 - EASE_CAM(clamp((f - 1540) / 46)) : 0, bt = pulso(f, 1615, 10, 24), re = pulso(g, 125, 9, 34);
    const am = 0.42 + 0.09 * osc(g, 150) + 0.42 * p1 + 0.46 * p3 - 0.12 * p2 + 0.10 * bt - 0.18 * p9; u.uAm.value = am; u.uAp.value = 0.45 + 0.35 * (p1 + p3); u.uSw.value.set(0.35 * osc(g, 165) + 0.9 * p1 * Math.sin((g - 47) / 7) + 1.3 * p2 * Math.sin((g - 151) / 8), 0.2 * osc(g, 110));
    this.umida(M, 0.75, 0.62); u.uArr.value = 0.42 + 0.04 * osc(g, 75) + 0.50 * EASE_OBJ(clamp((g - 99) / 30)) + 0.55 * EASE_OBJ(clamp((g - 177) / 26)); u.uLarK.value = 0.30 + 0.5 * smooth(99, 130, g);
    u.uCb.value = 0.22 + 0.9 * re + 0.3 * p1 + 0.3 * bt; u.uLt.value = re > 0 ? lerp(-0.1, 1.1, clamp((g - 122) / 44)) : -9; this.maos(am, 0.55 + 0.35 * osc(g, 150) * 0.2 + 0.40 * (p1 + p3), 0.10 * p9, (g / 150) * 2 * Math.PI); this.ouro.poe(0, 0, 2, 22, 0.05 + 0.10 * re, 0.3);
  }
  durinho(f: number, cam: THREE.PerspectiveCamera, d: number) {
    const M = this.a, u = M.u; M.g.visible = true; const ri = smooth(285, 312, f); u.uAm.value = 0.10 + 0.05 * (1 - ri); u.uViv.value = 1 - 0.85 * ri; u.uSw.value.set(0.5 * (1 - ri) * Math.sin(f / 15) + 0.22 * pulso(f, 297, 5, 24) * Math.sin((f - 297) / 2.2), 0.1 * Math.sin(f / 21));
    u.uCa.value = 0.55 + 0.45 * smooth(240, 272, f) + 0.12 * ri; u.uCb.value = 0.25 + 1.0 * pulso(f, 250, 10, 34) + 0.45 * ri + 0.6 * pulso(f, 297, 7, 24) + 0.12 * pulso(f, 399, 8, 24) + 0.05 * Math.sin(f / 8); u.uFol.value = 0.07 + 0.05 * ri; u.uLt.value = f > 244 && f < 292 ? lerp(-0.1, 1.1, (f - 244) / 48) : f > 392 ? lerp(-0.1, 1.1, (Math.min(f, 399) - 392 + 0.4 * Math.max(0, f - 399)) / 40) : -9; u.uUmi.value = 0.25; u.uArr.value = 0.3 * (1 - ri); this.umida(M, 0.2, 0);
    const q = f < 346 ? 0 : mola(f, 346, 28, 0.6); if (q > 0.001) { const Q = this.perg.g; Q.visible = true; const e = clamp(q, 0, 1.15); const bal = pulso(f, 366, 6, 30) * Math.sin((f - 366) / 3.6); const px = naTela(cam, Q, 828 + 330 * (1 - Math.min(1, q)), 800 - 34 * pulso(f, 366, 8, 20), d * 0.62); Q.scale.setScalar(112 * px * e); Q.rotateY(-0.28 + 0.10 * Math.sin(f / 13) + 1.6 * (1 - Math.min(1, q))); Q.rotateZ(-0.10 + 0.34 * bal); this.perg.u.uB.value = 0.15 + 0.6 * pulso(f, 350, 8, 24) + 0.4 * pulso(f, 368, 6, 20); this.lar.poe(Q.position.x, Q.position.y, Q.position.z, 560 * px, 0.14 * Math.min(1, q) + 0.12 * pulso(f, 350, 8, 24), 0.3); }
  }
  pelicula(f: number, img: OpImagem) {
    const M = this.m, u = M.u; M.g.visible = true; const fr = lerp(0.0, 1.12, EASE_CAM(clamp((f - 440) / 78))); u.uFrz.value = 0.44; u.uAbre.value = 0.34; u.uFre.value.set(fr, 1); u.uCx.value = fr; const fi = smooth(526, 548, f); u.uViv.value = 1.1 - 0.8 * fi; u.uSw.value.set(0.25 * Math.sin(f / 19) * (1 - fi), 0); u.uAm.value = 0.03 * pulso(f, 488, 8, 26);
    u.uCb.value = 0.30 + 0.55 * pulso(f, 488, 9, 30) + 0.95 * pulso(f, 532, 9, 34) + 0.3 * pulso(f, 575, 9, 26) + 0.05 * Math.sin(f / 9); u.uLt.value = f >= 566 ? lerp(0.15, 0.95, clamp((f - 566) / 46)) : -9; u.uOl.value = 0.7; u.uAp.value = 0;
    const y = OPM.topo - 17 * fr; this.ouro.poe(0, y, 3, 9, 0.22 * smooth(440, 455, f) * (1 - smooth(500, 520, f)), 0.4); img.centro.set(0, 0, -2); img.raio = 12; img.ao = 0.45;
  }
  antes(f: number) {
    const M = this.a, u = M.u; M.g.visible = true; const p1 = pulso(f, 699, 13, 30), p2 = pulso(f, 748, 11, 34), en = EASE_OBJ(clamp((f - 618) / 44)); const mo = smooth(716, 738, f); const am = 0.26 + 0.05 * Math.sin(f / 24) + 0.50 * p1 + 0.55 * p2; u.uAm.value = am; u.uAp.value = 0.35 * en + 0.4 * (p1 + p2); u.uSw.value.set(0.3 * Math.sin(f / 22) + 0.8 * p1 * Math.sin((f - 699) / 6), 0.2 * Math.sin(f / 27));
    this.umida(M, 0.95, 1); u.uBr.value = 0.15 + 0.95 * pulso(f, 653, 10, 34) + 0.4 * pulso(f, 770, 8, 28); u.uDes.value = 0.6 * EASE_CAM(clamp((f - 766) / 60)); u.uMole.value = 0.25 + 1.0 * mo + 0.9 * EASE_OBJ(clamp((f - 784) / 26)) + 0.12 * Math.sin(f / 7); u.uFol.value = 0.08 + 0.05 * mo + 0.09 * EASE_OBJ(clamp((f - 784) / 26)); u.uCb.value = 0.25 + 0.7 * pulso(f, 724, 9, 30) + 0.6 * pulso(f, 786, 9, 26); u.uArr.value = 0.35 + 0.5 * p1 + 0.6 * smooth(748, 790, f); u.uLarK.value = 0.35;
    this.maos(am, 0.35 + 0.55 * (p1 + p2), 0.75 * (1 - en), f / 24, 6 * (1 - en));
  }
  frizz(f: number) {
    const M = this.a, u = M.u; M.g.visible = true; const a = 0.10 + 0.16 * EASE_OBJ(clamp((f - 819) / 30)) + 0.30 * EASE_CAM(clamp((f - 866) / 46)) + 0.36 * EASE_OBJ(clamp((f - 917) / 34)) + 0.12 * EASE_OBJ(clamp((f - 972) / 30)); u.uFrz.value = a; u.uAbre.value = 0.62 + 0.75 * EASE_OBJ(clamp((f - 917) / 40)) + 0.85 * EASE_OBJ(clamp((f - 970) / 34)); u.uQb.value = clamp(0.16 + 0.9 * smooth(818, 926, f)); u.uCa.value = 1 - smooth(900, 940, f); u.uMole.value = 0.5; u.uFol.value = 0.16;
    u.uAm.value = 0.14 + 0.10 * EASE_OBJ(clamp((f - 917) / 40)); const ba = smooth(1000, 1012, f); u.uSw.value.set(0.35 * Math.sin(f / 16) + 1.3 * ba * Math.sin((f - 1000) / 6.5), 0.3 * Math.sin(f / 21)); u.uViv.value = 1.4; u.uArr.value = 0.7 + 0.8 * smooth(866, 930, f) + 0.5 * EASE_OBJ(clamp((f - 970) / 34)); u.uLarK.value = 0.4 + 0.55 * smooth(880, 950, f); this.umida(M, 0.6 * (1 - smooth(830, 930, f)), 0.5 * (1 - smooth(816, 880, f))); u.uCb.value = 0.5 * pulso(f, 821, 8, 26);
    this.lar.poe(0, 0, -2, 26, 0.12 * smooth(905, 940, f) + 0.10 * pulso(f, 974, 9, 30), 0.3);
  }
  seca(f: number, cam: THREE.PerspectiveCamera, d: number, img: OpImagem, ax: number) {
    const A = this.a, a = A.u; if (f < 1076) { A.g.visible = true; A.g.position.set(XF, 0, 0); a.uFrz.value = 1; a.uAbre.value = 2.2; a.uAm.value = 0.24; a.uViv.value = 1.4; a.uArr.value = 2.0; a.uLarK.value = 0.95; a.uCa.value = 0; a.uSw.value.set(0.5 * Math.sin(f / 9), 0.3 * Math.sin(f / 14)); this.lar.poe(XF, 0, -2, 26, 0.12, 0.3); }
    const M = this.b, u = M.u; M.g.visible = true; const s = smooth(1060, 1104, f), fi = smooth(1100, 1124, f), br = pulso(f, 1193, 10, 26); u.uAm.value = 0.10; u.uViv.value = 1 - 0.6 * fi; u.uSw.value.set(0.4 * Math.sin(f / 23) * (1 - 0.6 * fi), 0.2 * Math.sin(f / 29)); this.umida(M, 0.9 * (1 - smooth(1060, 1170, f)), 1 - s); u.uBr.value = 0.3 + 0.8 * pulso(f, 1062, 8, 30); u.uDes.value = 0.8 * s; u.uMole.value = 0.7 * (1 - fi); u.uCb.value = 0.18 + 1.0 * pulso(f, 1108, 10, 34) + 0.3 * fi + 1.1 * br; u.uFol.value = 0.07 + 0.04 * fi; u.uLt.value = f > 1104 && f < 1152 ? lerp(-0.1, 1.1, (f - 1104) / 48) : f > 1188 ? lerp(-0.1, 1.1, (f - 1188) / 38) : -9; u.uBri.value = 0.5 * br;
    const e = EASE_OBJ(clamp((f - 1078) / 28)); if (e > 0.001) { const R = this.rel; R.g.visible = true; const sai = EASE_CAM(clamp((f - 1172) / 44)); const px = naTela(cam, R.g, lerp(1290, 812, e) + 420 * sai, 860 + 8 * Math.sin(f / 17), d * 0.70); R.g.scale.setScalar(158 * px * (1 + 0.10 * pulso(f, 1152, 8, 24))); R.g.rotateY(-0.30 + 0.05 * Math.sin(f / 21)); R.g.rotateZ(0.03 * Math.sin(f / 12)); const gi = 0.5 * clamp((f - 1080) / 70) + 4.5 * EASE_CAM(clamp((f - 1140) / 66)); R.minu.rotation.z = -Math.PI * 2 * gi - 0.4; R.hora.rotation.z = (-Math.PI * 2 * gi) / 5 - 2.0; }
    img.centro.set(ax < -8 ? ax : 0, 0, 0); img.raio = lerp(17, 15, clamp((f - 1023) / 60));
  }
  oleoS(f: number) {
    const M = this.b, u = M.u; M.g.visible = true; const p1 = pulso(f, 1251, 14, 26), p2 = pulso(f, 1280, 10, 40), so = EASE_CAM(clamp((f - 1336) / 26)); const am = 0.22 + 0.50 * p1 + 0.58 * p2 + 0.03 * Math.sin(f / 13); u.uAm.value = am * (1 - 0.4 * so); u.uAp.value = (0.35 + 0.4 * (p1 + p2)) * (1 - so); u.uSw.value.set(0.9 * pulso(f, 1316, 8, 40) * Math.sin((f - 1316) / 6), 0.2 * Math.sin(f / 20)); u.uBri.value = 0.5 * smooth(1290, 1330, f); u.uCb.value = 0.12 + 0.45 * pulso(f, 1280, 6, 20); u.uFol.value = 0.10; u.uQb.value = clamp(0.03 * smooth(1255, 1270, f) + 1.0 * smooth(1278, 1322, f)); u.uCa.value = 1 - smooth(1312, 1328, f); u.uPo.value.set(f - 1280, 34, 62);
    this.maos(am, 0.45 + 0.5 * (p1 + p2) - 0.5 * so, 0.55 * so, f / 24, 3.5 * so);
    // a gotinha de óleo cai na palma aberta e se espalha no primeiro amasso
    const e = clamp((f - 1224) / 26), es = 1 - smooth(1262, 1282, f); if (es > 0.01) { [this.oleo, this.oleo2].forEach((o, i) => { const H = i ? this.D : this.E; o.visible = true; const p = H.mundo(H.jun(2, 0).lerp(H.jun(0, 1), 0.3).add(v3(0, 0, 1.3))); o.position.copy(p); o.position.y += 1.0 - 0.5 * EASE_OBJ(e); o.position.z += 1.6; o.position.x -= (i ? 1 : -1) * 1.3; o.position.y -= 1.9; o.scale.set(0.78 * es, 0.72 * es * (1 + 0.08 * Math.sin(f / 4)), 0.78 * es); }); }
    this.ouro.poe(0, -2, 2, 24, 0.16 * pulso(f, 1282, 9, 44), 0.35);
  }
  macio(f: number, cam: THREE.PerspectiveCamera, d: number) {
    const M = this.b, u = M.u; M.g.visible = true; const b1 = Math.exp(-Math.max(0, f - 1384) / 26) * smooth(1380, 1388, f), b2 = Math.exp(-Math.max(0, f - 1460) / 22) * smooth(1456, 1464, f); u.uCa.value = 0; u.uAm.value = 0.08 + 0.34 * b1 * Math.cos((f - 1384) / 7) + 0.20 * b2 * Math.cos((f - 1460) / 7) + 0.06 * (1 - smooth(1356, 1384, f)); u.uSw.value.set(0.35 * Math.sin(f / 21) + 1.5 * b1 * Math.sin((f - 1384) / 8) + 1.5 * b2 * Math.sin((f - 1460) / 8), 0.3 * Math.sin(f / 26)); u.uViv.value = 1.5; u.uBri.value = 0.20 + 0.5 * pulso(f, 1427, 10, 32) + 0.6 * pulso(f, 1517, 8, 24); u.uOl.value = 0.12;
    if (f < 1384) u.uPo.value.set(f - 1280, 34, 70);
    const q = f < 1492 ? 0 : mola(f, 1492, 26, 0.6); if (q > 0.001) { const O = this.ok.g; O.visible = true; const px = naTela(cam, O, 846 + 120 * (1 - Math.min(1, q)), 850, d * 0.72); O.rotateY(1.6 * (1 - EASE_OBJ(clamp((f - 1492) / 24))) + 0.12 * Math.sin(f / 13)); O.scale.setScalar(118 * px * Math.max(0.001, q)); this.ok.u.uB.value = 0.15 + 0.6 * pulso(f, 1496, 9, 26); this.menta.poe(O.position.x, O.position.y, O.position.z, 420 * px, 0.14 * Math.min(1, q) + 0.2 * pulso(f, 1496, 9, 26), 0.3); }
    this.ouro.poe(0, 0, -3, 26, 0.04 + 0.07 * pulso(f, 1386, 8, 40), 0.3);
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
void REPOUSO;
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
