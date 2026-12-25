// Cena 3D do Short "cabelo-molhado": quarto com a mecha molhada, macro e interior do fio, atrito no tecido, couro em corte, calendário
// e secagem num ThreeCanvas só; cada quadro é recalculado inteiro a partir do número do quadro (nada guarda estado).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo, lin } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { Mecha, N_PRINC, N_MECHA } from "../../../kit/cabelo-molhado/mecha";
import { altura, alturaToalha, criaFundoQuarto, criaLencol, criaToalha, criaTravesseiro } from "../../../kit/cabelo-molhado/quarto";
import { Inst, Nevoa, criaCalendario, criaLua, criaRelogio, criaSecador, criaTermometro, criaX, geoEscama, geoGota, geoMicro, geoVirus, matEscama, matGota, matMicro, matVirus } from "../../../kit/cabelo-molhado/pecas";
import { criaAtrito, criaInterior, criaMacro } from "../../../kit/cabelo-molhado/fio";
import { criaCouro, topoPele } from "../../../kit/cabelo-molhado/couro";
import { COR, Tubos } from "../../../kit/cabelo-molhado/tubos";
import { EASE_CAM, EASE_OBJ, TOTAL, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth, type Cam } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: [number, number, number]; fd: [number, number, number]; rd: [number, number, number] };
const QUARTO: Clima = { key: c3(1.02, 0.90, 0.78), ceu: c3(0.17, 0.215, 0.35), chao: c3(0.045, 0.05, 0.085), fre: c3(0.10, 0.12, 0.18), rim: c3(0.46, 0.60, 0.92), a: lin(COR.noite), b: lin("#26386B"), kd: [0.62, 0.62, -0.10], fd: [-0.35, 0.55, 0.75], rd: [-0.55, 0.55, -0.62] };
const MACRO: Clima = { key: c3(1.15, 1.10, 1.05), ceu: c3(0.20, 0.27, 0.44), chao: c3(0.05, 0.06, 0.11), fre: c3(0.20, 0.23, 0.32), rim: c3(0.42, 0.72, 1.15), a: lin("#0E1630", 1.1), b: lin("#1F3264", 1.0), kd: [-0.50, 0.62, 0.60], fd: [0.65, 0.05, 0.75], rd: [0.55, 0.45, -0.70] };
const DENTRO: Clima = { ...MACRO, key: c3(1.15, 1.02, 0.90), ceu: c3(0.24, 0.22, 0.28), chao: c3(0.10, 0.07, 0.08), a: lin("#0E1630", 1.0), b: lin("#4A3A52", 0.9) };
const COURO: Clima = { ...MACRO, key: c3(1.02, 0.94, 0.86), ceu: c3(0.19, 0.22, 0.33), chao: c3(0.10, 0.08, 0.09), fre: c3(0.22, 0.20, 0.22), rim: c3(0.35, 0.55, 0.95), kd: [-0.42, 0.40, 0.82] };
type Pingo = { i: number; per: number; ph: number; r: number; u0: number; u1: number };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 120); img?: Imagem; fundo = criaFundo(); quarto = criaFundoQuarto();
  trav = criaTravesseiro(); lencol = criaLencol(); mecha = new Mecha(); toalha = criaToalha(); gotas = new Inst(geoGota(), matGota({ a: 0.42 }), 260); esc = new Inst(geoEscama(), matEscama(), 90, true); atr: Tubos;
  lua = criaLua(); termo = criaTermometro(); xis = criaX(); virus = new Inst(geoVirus(), matVirus(), 26); cal = criaCalendario(); sec = criaSecador(); rel = criaRelogio();
  macro = criaMacro(); inte = criaInterior(); atrito = criaAtrito(); couro = criaCouro(); micro = new Inst(geoMicro(), matMicro(), 130, true); umid = new Inst(geoGota(), matGota({ a: 0.40 }), 240); nev = new Nevoa(60, "#BFDDF0"); ar = new Nevoa(60, "#FFD9B0", true, 41); todos: THREE.Object3D[]; pingos: Pingo[] = [];
  constructor() {
    // marcas de atrito: arcos curtos amarelo-manteiga
    this.atr = new Tubos(12, 24, 8, { comp: 1, frag: "float nv=max(dot(n,v),0.);gl_FragColor=vec4(uCorA*(.75+.9*nv),1.);", decl: "uniform vec3 uCorA;", unis: { uCorA: { value: lin(COR.manteiga, 1.15) } }, sombra: false });
    this.gotas.m.renderOrder = 12; this.umid.m.renderOrder = 12; this.todos = [this.trav.g, this.lencol, this.mecha.tb.m, this.toalha.g, this.gotas.m, this.esc.m, this.atr.m, this.lua, this.termo.g, this.xis.g, this.virus.m, this.cal.g, this.sec, this.rel.g, this.macro.g, this.inte.g, this.atrito.g, this.couro.g, this.micro.m, this.umid.m];
    this.cena.add(this.fundo.m, this.quarto.m, ...this.todos, this.nev.p, this.ar.p);
    const R = rng(77); const per = [265, 318, 530, 397.5, 318]; for (let k = 0; k < 74; k++) this.pingos.push({ i: Math.floor(R() * (N_PRINC + 70)), per: per[k % 5], ph: R(), r: 0.040 + 0.055 * R() * R(), u0: 0.10 + 0.62 * R(), u1: 0.12 + 0.20 * R() });
  }
  clima(a: Clima, lz: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.10 * lz); G.uCeu.value.copy(a.ceu); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.45 * lz); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.42 * lz); }
  /** põe um objeto preso à tela: px, py em pixels do quadro 1080x1920, a uma fração da distância de foco; tam = unidades por 1000 px */
  tela(o: THREE.Object3D, c: Cam, px: number, py: number, fr: number, tamPx: number, giro: [number, number, number] = [0, 0, 0]) { const d = c.d * fr, h = 2 * d * Math.tan((c.fov * Math.PI) / 360); const p = v3(((px - 540) / 1920) * h, ((960 - py) / 1920) * h, -d).applyMatrix4(this.cam.matrixWorld); o.position.copy(p); o.quaternion.copy(this.cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro))); const s = (tamPx / 1920) * h; o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 1e-3; }
  /** gotas penduradas e escorrendo pelos fios; g = relógio contínuo, k = quantidade 0..1, bri = brilho */
  poeGotas(g: number, k: number, alt = altura) {
    const T = this.mecha.tb, a = v3(0, 0, 0), b = v3(0, 0, 0); this.gotas.zera();
    this.pingos.forEach((p, n) => { const t = (((g / p.per + p.ph) % 1) + 1) % 1; const u = Math.min(0.97, p.u0 + p.u1 * (t * 0.5 + 0.5 * smooth(0.25, 0.85, t))); const e = smooth(0, 0.10, t) * (1 - smooth(0.90, 1, t)) * smooth(0, 0.35, k * 1.35 - (n / 74) * 0.9 + 0.0) * p.r; if (e < 0.002) return; T.le(p.i, u, a); T.le(p.i, Math.min(1, u + 0.015), b); const d: [number, number, number] = [b.x - a.x, b.y - a.y, b.z - a.z]; const cor = 1 + 0.9 * pulso(t, 0.35, 0.2, 0.3); this.gotas.poe(a.x, a.y + e * 0.55 + T.raio(p.i, u) * 0.6, a.z, e, e * 1.25 * cor, e * 0.95, d); });
    const R = rng(21); for (let i = 0; i < 90; i++) { const id = Math.floor(R() * 190), u = 0.08 + 0.86 * R(), r = (0.014 + 0.024 * R()) * smooth(0, 0.4, k * 1.4 - R() * 0.9); if (r < 0.002) continue; T.le(id, u, a); this.gotas.poe(a.x, a.y + r * 0.7 + T.raio(id, u) * 0.7, a.z, r, r, r); } void alt;
  }
  /** gota grande que escorre pela ponta de um fio e pousa no tecido, virando uma manchinha (quadro t0 = começa a escorrer) */
  pingoGrande(g: number, t0: number, fio: number, sl: number, r = 0.115) {
    const T = this.mecha.tb, a = v3(0, 0, 0), b = v3(0, 0, 0); const t = g - t0; const P = (this.trav.u.uPingo.value as THREE.Vector4[])[sl]; T.le(fio, 0.985, b); const lx = b.x + 0.16, lz = b.z + 0.30; const q = smooth(34, 60, t); P.set(lx, lz, 0.10 + 0.42 * q + 0.0006 * Math.max(0, t - 60), q * (1 - smooth(230, 300, t)));
    if (t < -40 || t > 48) return; const e = r * smooth(-40, -16, t); if (t < 20) { const u = lerp(0.55, 0.965, EASE_CAM(clamp((t + 40) / 60)) * 0.5 + 0.5 * clamp((t + 40) / 60)); T.le(fio, u, a); T.le(fio, Math.min(1, u + 0.02), b); this.gotas.poe(a.x, a.y + e * 0.6, a.z, e * 0.95, e * 1.3, e * 0.95, [b.x - a.x, b.y - a.y, b.z - a.z]); }
    else { const k = clamp((t - 20) / 14), am = smooth(33, 47, t); T.le(fio, 0.965, a); const x = lerp(a.x, lx, k), z = lerp(a.z, lz, k), y = lerp(a.y + e * 0.6, altura(lx, lz) + e * 0.5, k * k) + 0.16 * Math.sin(Math.PI * k); this.gotas.poe(x, y - am * e * 0.5, z, e * (1 + 0.9 * am) * (1 - smooth(0.7, 1, am)), e * (1.05 - 0.85 * am) * (1 - smooth(0.7, 1, am)), e * (1 + 0.9 * am) * (1 - smooth(0.7, 1, am))); }
  }
  heroi(g: number, o: { man: number; agr?: number; desl?: (t: number) => [number, number]; go?: number; seco?: number; queb?: (k: number) => number; ponta?: (k: number) => number }) {
    this.trav.g.visible = this.lencol.visible = this.mecha.tb.m.visible = this.gotas.m.visible = this.quarto.m.visible = true; this.fundo.m.visible = false; this.trav.g.position.set(0, 0, 0); this.trav.g.rotation.set(0, 0, 0); this.trav.g.scale.setScalar(1);
    this.mecha.poe({ agrupa: o.agr ?? 0.75, seco: o.seco ?? 0, desliza: o.desl, quebra: o.queb, ponta: o.ponta }); this.trav.u.uMan.value = o.man; this.poeGotas(g, o.go ?? 1);
  }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.06; cam.far = 90; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1444 ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; this.quarto.m.visible = false; this.fundo.m.visible = true; this.nev.zera(); this.ar.zera(); this.esc.zera(); this.gotas.zera(); this.umid.zera(); this.virus.zera(); this.micro.zera();
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u, Q = this.quarto.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.78, 0.98); FU.uHalo.value.set(0.35, 0.72, 0.9, 1); Q.uFase.value = (g / TOTAL) * 2; Q.uK.value = 1 + 0.35 * lz; Q.uAba.value = 1 + 0.12 * lz; Q.uD.value.set(c.az * 0.0105 - 0.0, (40 - c.el) * 0.0125 + (CAMD - c.d) * 0.004);
    G.uLocCor.value.setRGB(0, 0, 0); G.uFxDir.value.set(0.90, 0, -0.42).normalize(); G.uFx.value.set(fx * 4.4, 0.85, fk * 0.42); G.uFxCor.value.setRGB(0.95, 0.98, 1.10); for (const p of this.trav.u.uPingo.value as THREE.Vector4[]) p.w = 0; this.trav.u.uManK.value = 1;
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.40, ao: 0.34, centro: v3(0, 0.4, -0.2), raio: 6.2 };
    const man0 = (q: number) => 0.74 + 0.0016 * q + 0.24 * smooth(54, 84, q) - 0.0 * q;
    if (P === "S01" || P === "S10") {
      this.clima(QUARTO, lz); this.heroi(g, { man: man0(g), agr: 0.55 + 0.45 * smooth(112, 130, g) - 0.45 * smooth(-150, -40, g) * 0 + 0.0, go: 1 }); this.pingoGrande(g, 22, 4, 0); this.pingoGrande(g, -36, 21, 1, 0.10); this.pingoGrande(g, 82, 13, 2, 0.10); this.novasGotas(g, 84);
    }
    if (P === "S01B") {
      this.clima(QUARTO, lz); this.heroi(f, { man: man0(f), agr: 1 }); this.pingoGrande(f, 196, 30, 0, 0.12); this.pingoGrande(f, 82, 13, 2, 0.10);
      const e = EASE_OBJ(clamp((f - 135) / 16)), s = EASE_CAM(clamp((f - 206) / 16)); const px = lerp(1190, 815, e) + 360 * s; this.tela(this.termo.g, c, px, 800, 0.94, 86 * Math.min(1, e * 1.1), [0.10, -0.35 + 0.2 * Math.sin(f * 0.05), -0.42 + 0.05 * Math.sin(f * 0.06)]); this.tela(this.xis.g, c, px - 4, 806, 0.88, 84, [0, 0, 0.04 * Math.sin(f * 0.07)]); this.xis.poe(EASE_OBJ(clamp((f - 148) / 11)), EASE_OBJ(clamp((f - 154) / 11)));
      const R = rng(5); for (let i = 0; i < 13; i++) { const r = [R(), R(), R(), R()]; const en = EASE_OBJ(clamp((f - 176 - 9 * r[3]) / 26)); if (en <= 0) continue; const x = lerp(-11, -4.9 + 5.6 * ((i * 0.618) % 1), en) + (f - 176) * 0.016 * (0.6 + r[1]), y = 0.2 + 4.0 * ((i * 0.7548) % 1) + 0.15 * Math.sin(f * 0.05 + i * 2), z = -5.6 - 4.5 * r[2]; const t = (0.24 + 0.24 * r[3]) * smooth(0, 0.3, en); this.virus.poe(x, y, z, t, t, t, undefined, [f * 0.015 + i, f * 0.02 + i * 2, 0]); } this.virus.sobe(); G.uLoc.value.set(0, 3, -6, 5); G.uLocCor.value.setRGB(0, 0, 0);
    }
    if (P === "S02") {
      this.clima(MACRO, lz); this.macro.g.visible = true; const inc = 0.15 * smooth(250, 284, f) + 0.85 * EASE_OBJ(clamp((f - 282) / 34)); const lev = 0.10 + 0.90 * EASE_OBJ(clamp((f - 282) / 30)); const est = 1 + 0.36 * EASE_CAM(clamp((f - 312) / 26)) * (1 - 0.15 * smooth(338, 347, f)); this.macro.poe(f, inc, lev, est); this.macro.fio.u.uBorda.value = 0.12 + 0.45 * pulso(f, 333, 9, 30); this.macro.fio.u.uMol.value = 0.3 + 0.7 * smooth(250, 290, f); img.raio = 7; img.centro.set(0, 0, 0); img.ao = 0.18; G.uFxDir.value.set(0.55, 0.83, 0).normalize(); G.uFx.value.set(fx * 5, 1.0, fk * 0.75);
    }
    if (P === "S03") {
      this.clima(DENTRO, lz); this.inte.g.visible = true; this.inte.poe(f, H, EASE_CAM(clamp((f - 353) / 34))); img.raio = 9; img.centro.set(0, 0, -1); img.ao = 0.5; img.vinh = 0.5; G.uFxDir.value.set(0.55, 0.83, 0).normalize(); G.uFx.value.set(fx * 6, 1.1, fk * 0.75); FU.uHalo.value.set(0.5, 0.5, 0.8, 1);
    }
    if (P === "S04") {
      this.clima(QUARTO, lz); const D = (q: number) => 0.72 * EASE_CAM(clamp((q - 572) / 26)) - 1.44 * EASE_CAM(clamp((q - 603) / 30)); const desl = (t: number): [number, number] => { const x = D(f - 9 * t); return [x * (1.05 - 0.25 * t), -0.22 * x * t]; }; this.heroi(f, { man: 1.22, agr: 1, desl });
      const e = EASE_OBJ(clamp((f - 540) / 24)); this.tela(this.lua, c, 862, lerp(470, 640, e), 0.80, 58 * e, [0, 0.25 * Math.sin(f * 0.03), 0.35 + 0.04 * Math.sin(f * 0.05)]); this.atrMarcas(f);
    }
    if (P === "S05") { this.clima({ ...QUARTO, key: c3(1.08, 0.98, 0.88), a: MACRO.a, b: MACRO.b, kd: [-0.55, 0.62, -0.28] }, lz); this.atrito.g.visible = true; this.atrito.poe(f); img.raio = 7.5; img.centro.set(0, 0.5, 0); img.ao = 0.55; G.uFx.value.set(fx * 4, 0.9, fk * 0.42); }
    if (P === "S06") {
      this.clima(COURO, lz); this.couro.g.visible = true; const ap = EASE_CAM(clamp((f - 826) / 34)); this.couro.poe(ap); const um = smooth(868, 892, f); this.couro.u.uUmid.value = 0.25 + 0.75 * um; const br = 0.6 * pulso(f, 872, 12, 40) + 1.0 * smooth(956, 968, f); this.couro.u.uBri.value = br; (this.umid.m.material as THREE.ShaderMaterial).uniforms.uBr.value = br; (this.umid.m.material as THREE.ShaderMaterial).uniforms.uK.value = 1.15;
      this.trav.g.visible = true; const y0 = lerp(8.6, 3.0, ap) + 0.05 * Math.sin(f * 0.04) * ap; this.trav.g.position.set(-0.3, y0, -3.15); this.trav.g.rotation.set(Math.PI + 0.05, 0.10, 0.015); this.trav.g.scale.setScalar(1.2); this.trav.u.uMan.value = 0.6 + 2.2 * um; img.raio = 7.5; img.centro.set(0, 0, -1.5); img.ao = 0.7; G.uFxDir.value.set(1, 0, 0); G.uFx.value.set(fx * 4.4, 1.0, fk * 0.40); FU.uHalo.value.set(0.5, 0.85, 0.8, 1); G.uLoc.value.set(0, 0.9, 1.2, 2.4); G.uLocCor.value.setRGB(0.30, 0.50, 0.62).multiplyScalar(um * (0.35 + 0.5 * br));
      this.umidade(f, um, 1); const Rv = rng(40); for (let i = 0; i < 26; i++) { const r = [Rv(), Rv(), Rv(), Rv()]; const per = 90 + 50 * r[0]; const q = (f - 893 - 30 * r[1]) / per; if (q <= 0) continue; const t = q % 1; const x = (r[2] - 0.5) * 5.2 + 0.35 * Math.sin(t * 4 + i); this.nev.poe(x, 0.35 + 3.0 * t, 0.75 + 0.9 * r[3], 1.5 + 1.5 * t, 0.34 * Math.sin(Math.PI * t) ** 0.8, r[3]); } for (let i = 0; i < 16; i++) { const r = [Rv(), Rv(), Rv()]; this.nev.poe((r[0] - 0.5) * 7 + 0.3 * Math.sin(f * 0.02 + i), 0.55 + 0.7 * r[1], 0.4 + 0.5 * r[2], 2.2, 0.16 * um, r[2]); }
      const er = EASE_OBJ(clamp((f - 926) / 16)); this.tela(this.rel.g, c, lerp(1240, 850, er), 735, 0.84, 78, [0, -0.25, 0]); this.rel.hora(0.6 + 5.2 * EASE_CAM(clamp((f - 930) / 46)) + 0.004 * Math.max(0, f - 930)); this.rel.g.visible = er > 0;
    }
    if (P === "S07") {
      this.clima({ ...COURO, kd: [-0.55, 0.62, 0.35] }, lz); this.couro.g.visible = true; this.couro.poe(0.15, Math.sin(f * 0.05)); this.couro.u.uUmid.value = 1; const br = 0.5 * pulso(f, 1000, 12, 40); this.couro.u.uBri.value = 0.25 + br; (this.umid.m.material as THREE.ShaderMaterial).uniforms.uBr.value = br; img.raio = 5.5; img.centro.set(0, 0.6, -2.4); img.ao = 0.35; G.uFxDir.value.set(1, 0, 0.2).normalize(); G.uFx.value.set(fx * 2.8, 0.7, fk * 0.45); this.umidade(f, 0.7, 0.72); this.microbios(f);
      const R = rng(18); for (let i = 0; i < 20; i++) { const r = [R(), R(), R(), R()]; const t = EASE_OBJ(clamp((f - 1054 - 16 * r[0]) / 22)); if (t <= 0) continue; const x = -1.9 + 3.9 * r[1], z = -4.4 + 4.0 * r[2]; const e = (0.15 + 0.13 * r[3]) * t; this.esc.poe(x, topoPele(x, z) + 0.12 + 0.55 * (1 - t) + 0.10 * r[3] + 0.02 * Math.sin(f * 0.06 + i), z, e, e, e, undefined, [0.35 * (r[0] - 0.5), r[1] * 6 + (1 - t) * 2, 0.5 * (r[2] - 0.5) + 0.05 * Math.sin(f * 0.05 + i)]); }
    }
    if (P === "S08") {
      this.clima(QUARTO, lz); const tq = (k: number) => (k < 1 ? 1212 : k < 4 ? 1220 + 5 * k : k < 11 ? 1239 + 3 * (k - 4) : 1262 + 2.5 * (k - 11)); this.heroi(f, { man: 1.0 + 0.35 * smooth(1186, 1290, f), agr: 0.9, queb: (k) => EASE_CAM(clamp((f - tq(k)) / 18)), ponta: (k) => EASE_OBJ(clamp((f - 1238 - 3 * k) / 20)) });
      const e = EASE_OBJ(clamp((f - 1112) / 22)); this.tela(this.lua, c, lerp(110, 190, e), lerp(560, 668, e), 0.80, 60 * e, [0, 0.25 * Math.sin(f * 0.03), 0.35 + 0.04 * Math.sin(f * 0.05)]);
      const ec = EASE_OBJ(clamp((f - 1152) / 28)); this.cal.g.visible = f >= 1152; this.cal.g.position.set(lerp(9.5, 2.05, ec), altura(2.05, -1.35) + 1.72 * 0.62, lerp(-0.9, -1.20, ec)); this.cal.g.rotation.set(-0.30, -0.24 - 0.7 * (1 - ec) + 0.012 * Math.sin(f * 0.05), 0); this.cal.g.scale.setScalar(0.62); this.cal.u.uMar.value = 1.0 * EASE_OBJ(clamp((f - 1184) / 12)) + 6 * smooth(1210, 1236, f) + 7 * smooth(1238, 1264, f) + 5 * smooth(1267, 1288, f);
      const R = rng(28), a = v3(0, 0, 0); for (let i = 0; i < 34; i++) { const r = [R(), R(), R(), R()]; const t = EASE_OBJ(clamp((f - (i < 7 ? 1238 : 1266) - 14 * r[0]) / 18)); if (t <= 0) continue; this.mecha.tb.le(Math.floor(r[1] * N_PRINC), 0.26 + 0.42 * r[2], a); const q = (0.050 + 0.045 * r[3]) * t; this.esc.poe(a.x, a.y + 0.10 + 0.4 * (1 - t), a.z, q, q, q, undefined, [0.5 * (r[0] - 0.5), r[1] * 6, 0.5 * (r[2] - 0.5)]); }
    }
    if (P === "S09") {
      this.clima(QUARTO, lz); this.trav.g.visible = this.lencol.visible = this.toalha.g.visible = this.mecha.tb.m.visible = this.gotas.m.visible = this.quarto.m.visible = true; this.fundo.m.visible = false; this.trav.g.position.set(0, 0, 0); this.trav.g.rotation.set(0, 0, 0); this.trav.g.scale.setScalar(1); this.trav.u.uManK.value = 0;
      const seco = smooth(1404, 1438, f), sopro = smooth(1398, 1410, f); this.mecha.poe({ agrupa: 1 - 0.8 * seco, seco, altura: alturaToalha, ar: f * 0.42, arK: sopro * (0.75 - 0.25 * seco) }); this.toalha.u.uMan.value = 0.85 + 0.65 * smooth(1316, 1340, f) - 1.55 * smooth(1348, 1396, f); this.toalha.u.uManK.value = 1 - 0.95 * smooth(1385, 1415, f); this.poeGotas(f, 1 - 0.45 * smooth(1322, 1372, f) - 0.75 * smooth(1400, 1430, f));
      const e = EASE_OBJ(clamp((f - 1375) / 30)); this.sec.visible = f >= 1375; this.sec.position.set(lerp(8.5, 2.35, e), lerp(5.0, 3.0, e) + 0.05 * Math.sin(f * 0.06), lerp(-3.0, -1.6, e)); this.sec.rotation.set(0.35, 0.42, 0.66 + 0.03 * Math.sin(f * 0.05)); this.sec.scale.setScalar(0.66);
      const bico = v3(-2.6, 0, 0).multiplyScalar(0.66).applyEuler(this.sec.rotation).add(this.sec.position); const alvo = v3(-0.35, 1.75, -0.2); const Ra = rng(33); for (let i = 0; i < 40; i++) { const r = [Ra(), Ra(), Ra(), Ra()]; const t = ((((f - 1396) / (26 + 10 * r[0]) + r[1]) % 1) + 1) % 1; const p = bico.clone().lerp(alvo, t * 1.25); const ab = 0.12 + 0.85 * t; this.ar.poe(p.x + (r[2] - 0.5) * ab, p.y + (r[3] - 0.5) * ab * 0.7, p.z + (r[0] - 0.5) * ab, 0.45 + 1.1 * t, 0.15 * sopro * Math.sin(Math.PI * t), r[3]); }
      G.uLoc.value.set(alvo.x + 0.5, alvo.y + 0.9, alvo.z, 1.6); G.uLocCor.value.setRGB(1.0, 0.58, 0.28).multiplyScalar(0.20 * sopro);
    }
    this.esc.sobe(); this.gotas.sobe(); this.umid.sobe(); this.micro.sobe(); this.nev.sobe(H); this.ar.sobe(H); return img;
  }
  /** gotas novas que crescem brilhando ao longo dos fios a partir do quadro t0 */
  novasGotas(g: number, t0: number) { const R = rng(91), a = v3(0, 0, 0); for (let i = 0; i < 26; i++) { const r = [R(), R(), R()]; const t = EASE_OBJ(clamp((g - t0 + 2 - 16 * r[0]) / 16)); if (t <= 0) continue; const id = Math.floor(r[1] * N_PRINC), u = 0.22 + 0.62 * r[2]; this.mecha.tb.le(id, u, a); const e = (0.05 + 0.045 * r[0]) * t; this.gotas.poe(a.x, a.y + e * 0.75, a.z, e, e, e); } }
  atrMarcas(f: number) { const T = this.atr, a = v3(0, 0, 0); T.m.visible = f >= 584; for (let i = 0; i < 12; i++) { const u0 = 0.38 + 0.055 * i, lad = i % 2 ? 1 : -1, id = lad > 0 ? N_MECHA - 1 : 0; const t0 = i < 5 ? 584 + 3 * i : 628 + 2.5 * (i - 5); const t = (f - t0) / (i < 5 ? 26 : 40); const k = t > 0 && t < 1 ? Math.sin(Math.PI * Math.min(1, t)) ** 0.6 : 0; this.mecha.tb.le(id, clamp(u0), a); for (let s = 0; s <= 24; s++) { const u = s / 24; const x = a.x + lad * (0.24 + 0.10 * (i % 3) + 0.10 * Math.sin(Math.PI * u)) , z = a.z + (u - 0.5) * 0.72 * k; T.p(i, s, x, altura(x, z) + 0.035, z, k <= 0 ? 0 : 0.034 * Math.sin(Math.PI * u) ** 0.7 * Math.min(1, k * 1.4)); } } T.sobe(); }
  umidade(f: number, k: number, esc: number) { this.umid.m.visible = true; const R = rng(66); for (let i = 0; i < 150; i++) { const r = [R(), R(), R(), R()]; const e = (0.045 + 0.10 * r[3] * r[3]) * esc * EASE_OBJ(clamp(k * 1.6 - r[0] * 0.6)); if (e < 0.004) continue; const x = (r[1] - 0.5) * 8.4, z = -0.02 - 5.5 * r[2] * r[2]; const fl = i % 3 === 0; const y = fl ? 0.45 + 0.9 * r[0] + 0.05 * Math.sin(f * 0.04 + i) : topoPele(x, z) + e * 0.45; this.umid.poe(x + (fl ? 0.05 * Math.sin(f * 0.03 + i * 2) : 0), y, fl ? 0.25 + 0.5 * r[2] : z, e, e * (fl ? 1 : 0.62), e); } }
  microbios(f: number) { this.micro.m.visible = true; const R = rng(505); const L: [number, number, number][] = []; const mae = 11; for (let i = 0; i < 96; i++) { const r = [R(), R(), R(), R()]; let x: number, z: number, t0: number; if (i < mae) { x = -1.45 + 2.9 * ((i * 0.618) % 1) + 0.2 * (r[0] - 0.5); z = -3.9 + 3.0 * ((i * 0.7548 + 0.2) % 1); t0 = 998 + 14 * r[1]; } else { const p = L[Math.floor(r[0] * Math.min(L.length, i < 40 ? mae : 40))]; const a = r[1] * 6.28; x = p[0] + 0.27 * Math.cos(a); z = p[1] + 0.27 * Math.sin(a); t0 = i < 40 ? 1026 + 16 * r[2] : 1044 + 44 * r[2]; } let ok = true; for (const q of L) if (Math.hypot(q[0] - x, q[1] - z) < 0.21) ok = false; for (const [a, b] of this.couro.todos) if (Math.hypot(a - x, b - z) < 0.20) ok = false; if (!ok && i >= mae) continue; L.push([x, z, t0]); const e = 0.118 * (0.85 + 0.35 * r[3]) * Math.min(1.12, mola(f, t0, 20, 0.6)); if (e <= 0.002) continue; const w = 1 + 0.05 * Math.sin(f * 0.13 + i); this.micro.poe(x, topoPele(x, z) + e * 0.85, z, e * w, e / w, e * w, undefined, [0.5 * (r[1] - 0.2) + 0.08 * Math.sin(f * 0.06 + i), r[2] * 6.28, 0.6 * (r[3] - 0.5)]); } }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
const CAMD = 17.6;
export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => new Mundo(), []); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
