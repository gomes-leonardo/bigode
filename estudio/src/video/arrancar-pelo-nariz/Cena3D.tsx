// Cena 3D do Short "arrancar-pelo-nariz": corte do nariz com fios e pinça, canal por dentro, folículo, busto de vidro fosco com veias e cérebro,
// vaso com coágulo, tudo num ThreeCanvas só; cada quadro é recalculado a partir do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { criaAneisF } from "../../../kit/ranger-dentes/cabeca";
import { COR, Inst, Nevoa, type P3, type Pacote, lin } from "../../../kit/arrancar-pelo-nariz/base";
import { criaAnel, criaAparador, criaEscudo, criaPinca, criaX } from "../../../kit/arrancar-pelo-nariz/instrumentos";
import { criaNariz } from "../../../kit/arrancar-pelo-nariz/nariz";
import { type EstadoC, FUNDO, VEIA, criaFoliculo } from "../../../kit/arrancar-pelo-nariz/foliculo";
import { REDE, criaBusto, criaCerebro, criaVeias } from "../../../kit/arrancar-pelo-nariz/cabeca";
import { RV, criaCanal, criaFitas, criaGermes, criaPoeira, criaVaso } from "../../../kit/arrancar-pelo-nariz/interior";
import { EASE_CAM, EASE_OBJ, TOTAL, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const ESTUDIO: Clima = { key: c3(0.88, 0.82, 0.77), ceu: c3(0.17, 0.22, 0.36), chao: c3(0.05, 0.05, 0.09), fre: c3(0.15, 0.17, 0.24), rim: c3(0.46, 0.70, 1.20), a: lin(COR.noite), b: lin("#40599F", 0.9), kd: [-0.45, 0.60, 0.66], fd: [0.70, 0.0, 0.70], rd: [0.55, 0.45, -0.70] };
const CORTE: Clima = { ...ESTUDIO, key: c3(0.82, 0.78, 0.74), fre: c3(0.19, 0.20, 0.27), b: lin("#40589A") };
const DENTRO: Clima = { ...ESTUDIO, key: c3(0.62, 0.60, 0.60), fre: c3(0.30, 0.31, 0.37), ceu: c3(0.22, 0.25, 0.34), kd: [-0.35, 0.50, 0.80], fd: [0.3, -0.2, 0.93] };
const BUSTO: Clima = { ...ESTUDIO, key: c3(0.66, 0.72, 0.84), ceu: c3(0.16, 0.24, 0.40), fre: c3(0.10, 0.13, 0.20), rim: c3(0.55, 0.85, 1.45), kd: [-0.72, 0.50, 0.48], b: lin("#38549A") };
const LADO: Clima = { ...BUSTO, kd: [-0.72, 0.62, 0.30], fd: [-0.8, -0.1, 0.5], rd: [0.30, 0.45, 0.60] };
const VASO: Clima = { ...DENTRO, key: c3(0.55, 0.60, 0.74), a: lin("#0C1530"), b: lin("#2C4C9C") };
const misto = (a: Clima, b: Clima, t: number): Clima => ({ key: a.key.clone().lerp(b.key, t), ceu: a.ceu.clone().lerp(b.ceu, t), chao: a.chao.clone().lerp(b.chao, t), fre: a.fre.clone().lerp(b.fre, t), rim: a.rim.clone().lerp(b.rim, t), a: a.a.clone().lerp(b.a, t), b: a.b.clone().lerp(b.b, t), kd: a.kd.map((x, i) => lerp(x, b.kd[i], t)) as V3, fd: a.fd, rd: a.rd });

/** fio principal: raiz na parede de trás do vestíbulo, na face do corte */
const RZ: P3 = [-0.06, -0.10, 0], DZ: P3 = [0.88, -0.47, 0];
const GIRO = 0.20; // o nariz inclina um pouco para a narina abrir para a direita
const PONTA0: P3 = [2.35, -2.35, 0.42]; // ponta do fio presa na pinça no quadro 0
const EB = 4, PB: P3 = [0, -28.4, -4]; // busto: escala e posição
const emB = (p: P3) => v3(p[0] * EB + PB[0], p[1] * EB + PB[1], p[2] * EB + PB[2]);

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 120); img?: Imagem; fundo = criaFundo();
  nz; nzG = new THREE.Group(); pinca = criaPinca(); apar = criaAparador(); xis = criaX(); anel = criaAnel(); escudo = criaEscudo(); toco: THREE.Mesh;
  canal; fitas = criaFitas(9); limpo = criaFitas(6); poeira = criaPoeira(90); germes = criaGermes(44, COR.germe, 0.10);
  fol = criaFoliculo(); anF = criaAnel(COR.ambar, 0.10); aneis = criaAneisF(5, COR.laranja, 0.026); bact = criaGermes(60, COR.laranja, 0.10, false);
  buG = new THREE.Group(); busto; veias; cer; aneisC = criaAneisF(4, COR.laranja, 0.030);
  vaso = criaVaso();
  quente = new Nevoa(40, COR.ambar, true, 43); lar = new Nevoa(40, COR.laranja, true, 43); menta = new Nevoa(40, COR.menta, true, 44); frio = new Nevoa(40, COR.ar, true, 44); poe = new Nevoa(80, "#BFD0F5", true, 42);
  nev: Nevoa[]; todos: THREE.Object3D[];
  constructor(pk: Pacote) {
    this.nz = criaNariz(pk, RZ, DZ); this.canal = criaCanal(pk); this.busto = criaBusto(pk); this.veias = criaVeias(pk); this.cer = criaCerebro(pk);
    this.toco = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.42, 8, 20), (this.nz.F.m.material as THREE.ShaderMaterial).clone()); (this.toco.material as THREE.ShaderMaterial).uniforms = (this.nz.F.m.material as THREE.ShaderMaterial).uniforms;
    this.nzG.add(this.nz.g, this.anel.m, this.escudo.m, this.toco); this.nzG.rotation.z = GIRO;
    this.buG.scale.setScalar(EB); this.buG.position.set(...PB); this.buG.add(this.busto.g, this.veias.g, this.cer.g);
    this.todos = [this.nzG, this.pinca.g, this.apar.g, this.xis, this.canal.g, this.fitas.F.m, this.limpo.F.m, this.fol.g, this.anF.m, this.aneis.g, this.buG, this.aneisC.g, this.vaso.g];
    this.nev = [this.quente, this.lar, this.menta, this.frio]; for (const n of this.nev) (n.p.material as THREE.ShaderMaterial).depthTest = false;
    this.cena.add(this.fundo.m, ...this.todos, this.poeira.m, this.germes.m, this.bact.m, ...this.nev.map((n) => n.p), this.poe.p);
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.20 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.14 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.24 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.50 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.34 * k); }
  loc(p: THREE.Vector3, r: number, cor: string, k: number) { G.uLoc.value.set(p.x, p.y, p.z, r); G.uLocCor.value.copy(lin(cor)).multiplyScalar(k); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.05; cam.far = Math.max(70, c.d * 3); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1600 ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; for (const n of [...this.nev, this.poe]) n.zera(); for (const i of [this.poeira, this.germes, this.bact]) i.zera();
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.72, 0.98); FU.uHalo.value.set(0.46, 0.60, 0.80, 1);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.92, 0.30, -0.25).normalize(); if (P === "S06" || P === "S08") dir.set(-0.25, 0.30, 0.92).normalize(); if (P === "S02" || P === "S09") dir.set(0.05, 0.05, -1).normalize(); const faixa = (larg: number, amp: number, forca: number) => G.uFx.value.set(fx * amp + dir.dot(v3(...c.alvo)), larg, fk * forca); G.uFxCor.value.setRGB(0.95, 0.98, 1.10);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.36, ao: 0.32, centro: v3(0, 0, 0), raio: 9.0 };
    if (P !== "S02" && P !== "S09") { const S = rng(5); const esc = c.d / 21; const a_ = (c.az * Math.PI) / 180; const rx = Math.cos(a_), rz = -Math.sin(a_), dx = Math.sin(a_), dz = Math.cos(a_); for (let i = 0; i < 22; i++) { const r = [S(), S(), S(), S()]; const w = (g / TOTAL) * Math.PI * 2; const a = Math.round(3 + 5 * r[0]); const h = esc * ((r[1] - 0.5) * 6.4 + 0.25 * Math.sin(w * a + r[2] * 6)), pr = -esc * (4 + 3 * r[3]); this.poe.poe(c.alvo[0] + rx * h + dx * pr, c.alvo[1] + esc * ((r[2] - 0.4) * 9 + 0.35 * Math.cos(w * a + r[3] * 6)), c.alvo[2] + rz * h + dz * pr, esc * (0.05 + 0.07 * r[0]), 0.42 * (0.6 + 0.4 * Math.sin(w * (a + 3) + r[1] * 6)), r[0]); } }
    if (P === "S01" || P === "S11") this.gancho(f, g, P === "S11", lz, img, () => faixa(1.1, 5.0, 0.45));
    if (P === "S02") this.filtro(f, lz, img, () => faixa(2.0, 9.0, 0.40));
    if (P === "S03") this.arranca(f, cam, lz, img, () => faixa(1.2, 5.0, 0.45));
    if (P === "S04") this.ferida(f, cam, lz, img, () => faixa(0.8, 3.4, 0.45));
    if (P === "S05") this.triangulo(f, lz, img, () => faixa(1.2, 5.2, 0.55));
    if (P === "S06") this.drena(f, cam, lz, img, () => faixa(1.2, 5.2, 0.50));
    if (P === "S07") this.entram(f, cam, lz, img, () => faixa(1.0, 4.6, 0.45));
    if (P === "S08") this.infeccao(f, cam, lz, img, () => faixa(1.2, 5.0, 0.45));
    if (P === "S09") this.coagulo(f, lz, img, () => faixa(1.8, 8.0, 0.45));
    if (P === "S10") this.apara(f, cam, lz, img, () => faixa(1.1, 5.0, 0.45));
    for (const n of [...this.nev, this.poe]) n.sobe(H); for (const i of [this.poeira, this.germes, this.bact]) i.sobe(); return img;
  }
  mundoN(p: P3 | THREE.Vector3) { const q = Array.isArray(p) ? v3(...p) : p.clone(); return q.applyAxisAngle(v3(0, 0, 1), GIRO); }
  /** pinça com a ponta em p (mundo) e o corpo na direção do ângulo a (radianos, 0 = direita) */
  poePinca(p: THREE.Vector3, a: number, ab: number, rolo = 0.60, esc = 1.35) { const k = this.pinca; k.g.visible = true; k.poe(ab); k.g.scale.setScalar(esc); k.g.position.copy(p); k.g.quaternion.setFromEuler(new THREE.Euler(0, 0, a)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.12, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), rolo)); }
  /** g = quadro contado a partir do quadro 0 (negativo antes do loop) */
  gancho(f: number, g: number, s11: boolean, lz: number, img: OpImagem, fx: () => void) {
    this.clima(ESTUDIO, lz); fx(); this.nzG.visible = true; const osc = Math.sin((g / 90) * 2 * Math.PI); const volta = s11 ? EASE_CAM(clamp((f - 1606) / 40)) : 1;
    const tr = 0.9 * pulso(g, 31, 12, 60) + 0.5 * pulso(g, 67, 9, 40) + 0.9 * pulso(g, 103, 10, 34) + 0.8 * pulso(g, 128, 10, 30); const t = Math.min(1.2, tr); const d = v3(0.80, -0.60, 0); const puxa = 0.05 * osc + 0.34 * t; const afa = 1 - volta;
    const pt: P3 = [PONTA0[0] + d.x * (puxa + 0.55 * afa), PONTA0[1] + d.y * (puxa + 0.55 * afa), PONTA0[2]]; const tens = volta * (0.55 + 0.10 * osc + 0.45 * t + 0.35 * pulso(g, 67, 9, 26)) + 0.10 * (1 - volta);
    this.nz.u.uFas.value = g / 90; this.nz.u.uMe.value = 0; this.nz.u.uVa.value.set(-9, 0); this.nz.poe({ fase: g / TOTAL, vento: 0.9 * pulso(g, 103, 14, 60) + 0.25 * t, tens, ponta: pt, corte: 1, reto: 0.55 + 0.45 * Math.min(1, t), luz: 0 });
    const pw = this.mundoN(pt); this.poePinca(pw, -0.50 + 0.02 * osc, 0.0); this.pinca.u.uLa.value = 0; const br = clamp((g - 29) / 40); this.pinca.u.uBrX.value = lerp(11, -0.5, br); this.pinca.u.uBr.value = Math.sin(Math.PI * br);
    this.poeAnel(volta * (0.95 + 0.10 * osc + 1.1 * pulso(g, 67, 9, 28)), 0.52 * (1 + 0.05 * osc + 0.55 * pulso(g, 67, 9, 30)) * (0.35 + 0.65 * volta));
    const rw = this.mundoN(RZ); this.quente.poe(rw.x, rw.y, 0.5, 2.2, 0.26 * tens, 0.2); this.loc(v3(rw.x + 0.2, rw.y, 1.3), 1.0, COR.ambar, 0.75 * tens); this.toco.visible = this.escudo.m.visible = false; img.centro.set(0.4, 0.4, 0); img.raio = 9.5; img.ao = 0.34;
  }
  poeAnel(k: number, r: number) { const a = this.anel; a.m.visible = r > 0.01; a.m.position.set(RZ[0] + DZ[0] * 0.10, RZ[1] + DZ[1] * 0.10, 0.10); a.m.quaternion.setFromUnitVectors(v3(0, 0, 1), v3(DZ[0], DZ[1], 0.85).normalize()); a.m.scale.set(r, r, r); a.u.uK.value = k; }
  filtro(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(DENTRO, lz); fx(); const C = this.canal; C.g.visible = true; C.poe(f, 0.30 * pulso(f, 226, 12, 60) + 0.35 * pulso(f, 272, 12, 60)); C.u.uP.value = lerp(9, -15, clamp((f - 192) / 70)); C.uH.uB.value = 0.10 + 0.5 * pulso(f, 231, 10, 50); const pu = 0.10 + 0.90 * smooth(306, 322, f); C.uP.uK.value = 0.16 + 0.10 * smooth(275, 300, f) + 0.74 * smooth(308, 322, f); C.uP.uRe.value = Math.sin(f / 26); C.u.uK.value = pu;
    this.menta.poe(0, 0, -17, 11, 0.10 + 0.34 * pu, 0.3);
    // fitas: entram pela esquerda, passam pelo pente e seguem limpas
    const faz = (F: typeof this.fitas, n: number, z0: number, z1: number, s: number) => { F.F.m.visible = true; for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + s; const rr = 0.55 + 0.85 * ((k * 0.618 + s) % 1); F.F.poe(k, (t, o) => { const z = lerp(z0, z1, t); const e = smooth(-0.6, -5.2, z); const q = rr * (1 - 0.25 * smooth(-4, -9, z)) * (1 - 0.55 * smooth(-9, -17, z)); const w = a + 0.5 * Math.sin(z * 0.42 + k) + 0.10 * Math.sin(f / 19 + k); o[0] = lerp(-2.3 - 0.4 * Math.sin(k * 2), Math.cos(w) * q, e); o[1] = lerp(0.9 * Math.sin(k * 1.7), Math.sin(w) * q, e); o[2] = z; }, (t) => (0.065 + 0.045 * ((k * 0.37) % 1)) * Math.sin(Math.PI * clamp(t, 0.02, 0.98)) ** 0.4); } F.F.fim(); };
    faz(this.fitas, 9, -0.6, -7.8, 0.2); this.fitas.u.uFr.value = 1.15 * EASE_CAM(clamp((f - 184) / 46)); this.fitas.u.uFi.value = -0.2; this.fitas.u.uFl.value = f / 46; this.fitas.u.uA.value = 0.85 - 0.45 * smooth(268, 305, f);
    faz(this.limpo, 6, -7.4, -19, 1.1); this.limpo.u.uFr.value = 1.15 * EASE_CAM(clamp((f - 262) / 44)); this.limpo.u.uFi.value = -0.2; this.limpo.u.uFl.value = f / 34; this.limpo.u.uA.value = 1.0;
    // poeira e germes: voam até encostar num fio e ficam presos nele
    const R = rng(17), o = [0, 0, 0]; const NP = 90, NG = 36; for (let i = 0; i < NP + NG; i++) { const ge = i >= NP; const r = [R(), R(), R(), R(), R(), R()]; const h = Math.floor(r[0] * C.H.length), th = 0.35 + 0.6 * r[1]; const che = 222 + 40 * r[2] ** 1.4 + (ge ? 4 : 0), ini = 176 + 26 * r[3]; const q = clamp((f - ini) / (che - ini)); if (f < ini) continue; C.pt(h, th, 0.05 * Math.sin(f / 13 + C.H[h].f), o); const s = ge ? 0.135 + 0.07 * r[4] : 0.050 + 0.055 * r[4]; const z0 = -2.6 + 1.4 * r[5]; const e = q * q * (3 - 2 * q); const a = r[4] * 6.28; const x0 = -2.15 + 0.3 * r[1], y0 = 1.6 * (r[5] - 0.5) * 1.4; const cx = -0.5 + Math.cos(a) * 0.5, cy = Math.sin(a) * 0.8; const u = 1 - e; const zf = o[2] + s * 0.9 + 0.05;
      const x = u * u * x0 + 2 * u * e * cx + e * e * o[0], y = u * u * y0 + 2 * u * e * cy + e * e * o[1], z = lerp(z0, zf, e); const bal = 0.03 * Math.sin(f / 7 + i) * e; const k = s * smooth(0, 0.12, q); const ro = f / (24 + 20 * r[2]) * (1 - 0.75 * e) + i; (ge ? this.germes : this.poeira).poe(x + bal, y + bal * 0.7, z, k, k, k, undefined, [ro, ro * 0.7, i]); }
    this.loc(v3(0, 0.6, -5.4), 1.6, COR.ouro, 0.45 * pulso(f, 231, 10, 60)); this.frio.poe(0, 0, -7.4, 3.4, 0.16 * pulso(f, 273, 10, 50), 0.6); img.centro.set(0, 0, -7); img.raio = 9; img.ao = 0.30; img.vinh = 0.42;
  }
  baseC = (f: number): EstadoC => ({ sobe: 0, tam: 1, fio: 1, cic: 0, estica: 0, fase: f / TOTAL, treme: 0, nervo: 0 });
  arranca(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(CORTE, lz); fx(); const Q = this.fol, C = Q.c; Q.zera(); Q.uV.uF.value = f / 50; const e = this.baseC(f); const t1 = EASE_OBJ(clamp((f - 381) / 26)), so = EASE_OBJ(clamp((f - 414) / 22)), s3 = EASE_CAM(clamp((f - 432) / 42));
    e.sobe = 0.36 * t1 + 0.04 * Math.sin(f / 3.1) * t1 * (1 - smooth(410, 418, f)) + 1.35 * so + 13.5 * s3; e.estica = t1 * (1 - so) + 0.2 * so; e.treme = 0.5 * t1 * (1 - smooth(414, 430, f)); e.fio = 0.92; Q.poe(e); const yb = -3.45 + e.sobe;
    C.uB.uAc.value = 0.5 + 0.5 * t1 + 0.5 * pulso(f, 413, 9, 36); C.uH.uQ.value = 0.7 * t1; C.u.uAl.value = 0.10 * t1 + 0.34 * smooth(440, 460, f); C.u.uVz.value = smooth(440, 462, f);
    // a pinça segura o fio logo acima da pele e sobe com ele
    const py = 1.55 + e.sobe; this.poePinca(v3(0.02, py, 0.05), 0.30, 0, 0.60, 1.3); this.pinca.g.position.x += 0.02; const br = clamp((f - 384) / 34); this.pinca.u.uBrX.value = lerp(9, -0.5, br); this.pinca.u.uBr.value = 0.8 * Math.sin(Math.PI * br); this.pinca.u.uLa.value = 0;
    const an = EASE_OBJ(clamp((f - 411) / 14)) * (1 - 0.35 * smooth(446, 466, f)); this.anF.m.visible = an > 0.01; this.anF.m.position.set(0, -3.55, 0.12); this.anF.m.rotation.set(1.15, 0, 0); this.anF.m.scale.setScalar(0.78 * an * (1 + 0.10 * pulso(f, 416, 9, 30))); this.anF.u.uK.value = 0.9 + 0.5 * pulso(f, 414, 9, 34);
    this.quente.poe(0, -3.5, 0.5, 2.8, 0.34 * an + 0.18 * pulso(f, 414, 9, 36), 0.3); this.quente.poe(0, yb, 0.5, 1.8, 0.20 * t1 * (1 - s3), 0.7); this.loc(v3(0, -3.4, 1.4), 0.9, COR.ambar, 0.9 * an); this.aneis.g.visible = true; (this.aneis.l).forEach((a) => a.u.uC.value.copy(lin(COR.ambar, 1.3))); this.aneis.poe(cam, v3(0, -3.5, 0.35), 0.5, 2.4, (i) => (f - 416 - 8 * i) / 40, 0.55); img.centro.set(0, -1.2, 0); img.raio = 8; img.ao = 0.30; this.fundo.u.uHalo.value.set(0.5, 0.85, 0.75, 1);
  }
  ferida(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(CORTE, lz); fx(); const Q = this.fol, C = Q.c; Q.zera(); Q.uV.uF.value = f / 50; Q.poe({ ...this.baseC(f), sobe: 40, tam: 0, fio: 0 }); const p1 = pulso(f, 496, 10, 34), p2 = pulso(f, 559, 10, 40), p3 = pulso(f, 530, 10, 30); C.u.uAl.value = 0.62 + 0.06 * Math.sin(f / 8) + 0.45 * p1 + 0.45 * p2 + 0.25 * p3; C.u.uVz.value = 0.2; 
    this.lar.poe(0, -0.4, 0.4, 2.8, 0.24 + 0.24 * p1 + 0.30 * p2, 0.3); this.lar.poe(0, -2.6, 0.3, 2.6, 0.16 + 0.22 * p3, 0.6); this.loc(v3(0, 0.35, 0.9), 0.9, COR.laranja, 0.7 + 0.8 * p1 + 0.8 * p2); this.aneis.g.visible = true; this.aneis.l.forEach((a) => a.u.uC.value.copy(lin(COR.laranja, 1.35))); this.aneis.poe(cam, v3(0, -0.05, 0.35), 0.35, 2.9, (i) => (f < 552 ? (f - 497 - 11 * i) / 46 : (f - 560 - 9 * i) / 40), 0.75); img.centro.set(0, -1.2, 0); img.raio = 7; img.ao = 0.30; this.fundo.u.uHalo.value.set(0.5, 0.85, 0.7, 1);
  }
  /** estado neutro do busto */
  zeraB(cer: boolean, veia: boolean) { this.buG.visible = true; const u = this.busto.u; u.uTri.value.set(0, 0, 0, 0); u.uOm.value.set(2.7, 1.6); u.uGlo.value.set(0, 0, 0, 1); u.uVar.value.set(-9, 0); this.busto.uE.uP.value = 0; this.busto.uE.uB.value = 0; this.busto.E.visible = false; this.veias.g.visible = veia; this.cer.g.visible = cer; const v = this.veias.uV; v.uAt.value = 9; v.uInf.value = -1; v.uInfK.value = 0; v.uNet.value = 0; v.uPu.value = 1; this.veias.uO.uK.value = 1; this.busto.m.material; }
  triangulo(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(BUSTO, lz); fx(); this.zeraB(false, false); const u = this.busto.u; u.uAlf.value = 0.97; const pre = EASE_OBJ(clamp((f - 656) / 18)); const pul = pulso(f, 703, 9, 24) + 0.7 * pulso(f, 728, 9, 24) + 0.10 * Math.sin(f / 7) * pre; u.uTri.value.set(pre, 0.12 * pre + 0.75 * pul, clamp((f - 705) / 34) * 0.55, 0.9 * pulso(f, 703, 9, 28));
    this.busto.uE.uP.value = EASE_CAM(clamp((f - 612) / 40)); this.busto.uE.uB.value = 0.3 * pre + 0.8 * pul; this.busto.E.visible = f > 612; const c = emB([0, 6.95, 1.55]); this.lar.poe(c.x, c.y, c.z + 0.6, 5.2, 0.10 * smooth(616, 640, f) + 0.12 * pre + 0.18 * Math.max(0, pul), 0.3); this.loc(v3(c.x, c.y, c.z + 2.4), 2.0, COR.laranja, 0.15 * pre + 0.3 * Math.max(0, pul));
    img.centro.set(0, -0.6, 0); img.raio = 11; img.ao = 0.30; this.fundo.u.uHalo.value.set(0.5, 0.56, 0.85, 1);
  }
  drena(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(LADO, lz); fx(); this.zeraB(false, true); this.busto.u.uOm.value.set(1.0, 0.7); const u = this.busto.u, V = this.veias.uV; u.uAlf.value = 0.30; const net = EASE_OBJ(clamp((f - 843) / 22)), p = pulso(f, 845, 10, 36), p2 = pulso(f, 894, 10, 44); u.uTri.value.set(0.55, 0.10 + 0.05 * Math.sin(f / 8), 0, 0);
    V.uF.value = (f - 760) / 44; V.uPu.value = 0.35 + 0.65 * smooth(800, 814, f) + 0.5 * p2; V.uNet.value = 0.10 + 0.75 * net + 0.6 * p + 0.10 * Math.sin(f / 9) * net; const c = emB(REDE); c.x *= -1; u.uGlo.value.set(REDE[0] * -1, REDE[1], REDE[2], 0.42); u.uGloC.value.copy(lin(COR.safira)).multiplyScalar(0.10 + 0.55 * net + 0.6 * p); this.frio.poe(c.x, c.y, c.z, 3.4, 0.10 + 0.26 * net + 0.26 * p, 0.3);
    // pulsos que correm do nariz até a rede: gotas de luz na veia principal
    const cv = this.veias.main[1], q = v3(); for (const ini of [803, 815, 894, 904, 914, 932]) { const t = clamp((f - ini) / 46); if (t <= 0 || t >= 1) continue; cv.getPoint(t, q); const w = emB([q.x, q.y, q.z]); const k = Math.min(1, t * 8) * Math.min(1, (1 - t) * 6); this.frio.poe(w.x, w.y, w.z, 1.25, 0.75 * k, 0.3); this.frio.poe(w.x, w.y, w.z, 0.55, 0.9 * k, 0.6); }
    const n = emB([-0.1, 6.98, 1.45]); this.lar.poe(n.x, n.y, n.z, 2.2, 0.14 + 0.10 * pulso(f, 933, 10, 30), 0.4); this.aneisC.g.visible = true; this.aneisC.l.forEach((a) => a.u.uC.value.copy(lin(COR.ar, 1.25))); this.aneisC.poe(cam, c, 0.5, 2.6, (i) => (f - 847 - 9 * i) / 42, 0.6);
    img.centro.set(0, -0.4, 0); img.raio = 11; img.ao = 0.26; this.fundo.u.uHalo.value.set(0.5, 0.60, 0.85, 1);
  }
  entram(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(CORTE, lz); fx(); const Q = this.fol, C = Q.c; Q.zera(); Q.uV.uF.value = f / 34 + 0.4 * smooth(1050, 1074, f); Q.poe({ ...this.baseC(f), sobe: 40, tam: 0, fio: 0 }); const ch = pulso(f, 1032, 10, 36); C.u.uAl.value = 0.50 + 0.05 * Math.sin(f / 8) + 0.30 * pulso(f, 996, 10, 34) + 0.2 * ch; Q.P.m.visible = f > 990; Q.uP.uK.value = EASE_CAM(clamp((f - 990) / 26)); Q.uV.uTi.value = 3.6 * EASE_OBJ(clamp((f - 1031) / 60)); Q.uV.uPt.value = 0.5 * smooth(1028, 1040, f) + 0.7 * ch;
    const R = rng(63); const N = 60; for (let i = 0; i < N; i++) { const r = [R(), R(), R(), R(), R(), R()]; const ini = 946 + 74 * (i / N) + 5 * r[0]; const du = 78; const q = clamp((f - ini) / du); if (q <= 0) continue; const s = (0.15 + 0.10 * r[1]); let x = 0, y = 0, z = 0, k = s; const ond = 0.05 * Math.sin(f / 6 + i);
      if (q < 0.30) { const e = q / 0.30; x = lerp((r[2] - 0.5) * 6.5, 0.08 * (r[2] - 0.5), smooth(0, 1, e)); y = lerp(2.6 + 1.6 * r[3], 0.05, e ** 1.35); z = lerp(1.3 * r[4] + 0.2, 0.0, e); k *= smooth(0, 0.35, e); } else if (q < 0.62) { const e = (q - 0.30) / 0.32; y = lerp(0.05, FUNDO + 0.35, e); const w = 0.12 + 0.22 * smooth(0.55, 0.9, e); x = w * Math.sin(i * 2.4 + e * 5) + ond * 0.4; z = 0.05 + 0.10 * Math.cos(i * 1.9); k *= 0.85; } else if (q < 0.78) { const e = (q - 0.62) / 0.16; x = lerp(0.25 * Math.sin(i * 2.4 + 5), 0.05 * Math.sin(i), e); y = lerp(FUNDO + 0.35, VEIA.y + VEIA.r * 0.6, e); z = lerp(0.05, 0.42, e); k *= lerp(0.85, 0.70, e); } else { const e = (q - 0.78) / 0.22 + Math.max(0, f - ini - du) / 26; const d = i % 3 === 0 ? -1 : 1; x = d * 2.6 * e * (0.5 + r[2]); y = VEIA.y + 0.28 * (r[3] - 0.5) * 2 + 0.10 * Math.sin(f / 7 + i) + 0.9 * smooth(1050, 1080, f) * r[4]; z = 0.10 + VEIA.r + 0.14 + smooth(1046, 1078, f) * 9.0 * r[5] ** 1.5; k *= 0.75 + 0.25 * e; if (Math.abs(x) > 6.5) continue; }
      this.bact.poe(x, y, z, k, k, k, undefined, [f / 22 + i, f / 31 + i * 2, i]); }
    this.lar.poe(0, 0.2, 0.6, 3.2, 0.26, 0.3); this.lar.poe(0, -2.4, 0.4, 2.4, 0.20 * pulso(f, 996, 12, 50) + 0.06, 0.6); this.lar.poe(0, VEIA.y + 0.3, 0.8, 3.8, 0.36 * smooth(1028, 1040, f) + 0.22 * ch, 0.8); if (f < 1020) this.loc(v3(0, 0.4, 0.9), 0.9, COR.laranja, 0.9 * (1 - smooth(1005, 1020, f))); else this.loc(v3(0, VEIA.y + 0.8, 1.5), 1.1, COR.laranja, 1.0 * smooth(1022, 1038, f));
    this.aneis.g.visible = true; this.aneis.l.forEach((a) => a.u.uC.value.copy(lin(COR.laranja, 1.35))); this.aneis.poe(cam, v3(0, VEIA.y + 0.2, 0.8), 0.4, 2.8, (i) => (f - 1033 - 8 * i) / 36, 0.7); img.centro.set(0, -2.6, 0); img.raio = 8.5; img.ao = 0.28; this.fundo.u.uHalo.value.set(0.5, 0.85, 0.7, 1);
  }
  infeccao(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    const esc = smooth(1172, 1186, f); this.clima(misto(LADO, { ...LADO, key: c3(0.34, 0.38, 0.52), fre: c3(0.05, 0.07, 0.12), a: lin("#0D1530"), b: lin("#22376E") }, esc), lz); fx(); this.zeraB(true, true); this.busto.u.uOm.value.set(1.0, 0.7); const u = this.busto.u, V = this.veias.uV; u.uAlf.value = 0.26; const t = EASE_CAM(clamp((f - 1074) / 42)); const inf = lerp(-0.05, 1.05, t) + 0.55 * EASE_OBJ(clamp((f - 1110) / 34)); V.uF.value = f / 38; V.uInf.value = inf; V.uInfK.value = 1; const ch = pulso(f, 1108, 10, 34), al = pulso(f, 1147, 10, 24) + 0.8 * pulso(f, 1172, 10, 24); V.uNet.value = 0.4 + 0.6 * smooth(1106, 1120, f) + 0.5 * al;
    u.uTri.value.set(0.45, 0.10, 0, 0); const c = emB(REDE); c.x *= -1; u.uGlo.value.set(-REDE[0], REDE[1], REDE[2], 0.40); u.uGloC.value.copy(lin(COR.laranja)).multiplyScalar((0.45 + 0.3 * al) * smooth(1104, 1120, f) + 0.35 * ch); this.lar.poe(c.x, c.y, c.z, 3.6, 0.34 * smooth(1104, 1118, f) + 0.26 * al + 0.2 * ch, 0.3);
    const q = v3(); this.veias.main[1].getPoint(clamp(inf, 0, 1), q); const w = emB([q.x, q.y, q.z]); const k = 1 - smooth(1108, 1122, f); this.lar.poe(w.x, w.y, w.z, 2.0, 0.6 * k, 0.5); this.lar.poe(w.x, w.y, w.z, 0.9, 0.7 * k, 0.2);
    const cu = this.cer.u; cu.uAc.value = 0.85 * smooth(1112, 1130, f) + 0.7 * al; cu.uCen.value.set(-0.1, -0.52, 0); cu.uOnda.value = f < 1147 ? -1 : (f - 1147) / 40; this.frio.poe(0, emB([0, 7.95, 0.27]).y, -3, 7.5, 0.10 + 0.06 * Math.sin(f / 13), 0.7);
    this.aneisC.g.visible = true; this.aneisC.l.forEach((a) => a.u.uC.value.copy(lin(COR.laranja, 1.3))); this.aneisC.poe(cam, v3(c.x, c.y + 0.35, c.z), 0.6, 3.4, (i) => (f < 1145 ? (f - 1112 - 8 * i) / 34 : (f - 1149 - 11 * i) / 44), 0.8); img.vinh = 0.36 + 0.40 * esc; img.centro.set(0, 0.5, 0); img.raio = 11; img.ao = 0.26; this.fundo.u.uHalo.value.set(0.5, 0.60, 0.85, 1);
  }
  coagulo(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(VASO, lz); fx(); const V = this.vaso; V.g.visible = true; const CZ = this.cam.position.z; const Z = V.u.uZ.value; const fe = EASE_OBJ(clamp((f - 1281) / 20)); const rit = 1 - 0.80 * smooth(1262, 1300, f); V.u.uFl.value = -(f < 1262 ? f / 60 : 1262 / 60 + (f - 1262) / 60 * lerp(1, 0.3, smooth(1262, 1320, f))); void rit; const br = 0.12 * fe + 0.45 * pulso(f, 1283, 9, 30) + 0.9 * smooth(1354, 1367, f) + 0.06 * Math.sin(f / 8); V.uC.uB.value = br; V.u.uRk.value = 0.10 * smooth(1243, 1280, f) + 0.30 * fe + 0.35 * smooth(1354, 1368, f); V.u.uOn.value.set(f < 1322 ? -1 : ((f - 1322) % 200) / 40, smooth(1322, 1330, f), 0, 0);
    // coágulo: cada esfera chega girando pela corrente e assenta no lugar
    V.co.zera(); V.E.forEach((e, i) => { const ini = 1228 + 46 * (i / V.N) ** 0.9 + 4 * e.s; const q = clamp((f - ini) / 24); if (q <= 0) return; const t = EASE_OBJ(q); const u = 1 - t; const rr = 1.8 * u; const pul = 1 + 0.030 * Math.sin(f / 9 + e.a) + 0.05 * pulso(f, 1283, 8, 24) + 0.04 * pulso(f, 1355, 9, 24); const s = e.r * (0.55 + 0.45 * fe) * smooth(0, 0.35, q) * pul; const ab = 1 + 0.10 * (1 - fe); V.co.poe(e.x * ab + rr * Math.cos(e.a + 3 * u), e.y * ab + rr * Math.sin(e.a + 3 * u), Z + e.z + 7.5 * u, s, s, s, undefined, [e.a, e.s * 6, 0]); }); V.co.sobe();
    // hemácias azuis: passam direto antes; depois do bloqueio param e recuam na frente do coágulo
    V.cel.zera(); const R = rng(91); for (let i = 0; i < 150; i++) { const r = [R(), R(), R(), R(), R(), R()]; const L = 30, v = 0.115 + 0.05 * r[0]; const fr = f < 1262 ? f : 1262 + (f - 1262) * 0.45; let z = 10 - ((fr * v + r[1] * L) % L); const a = r[2] * 6.283 + 0.10 * Math.sin(f / 25 + i), q = 2.35 * Math.sqrt(r[3]); let rq = q; const zc = Z + 1.7; const blo = smooth(1266, 1296, f); if (z < zc + 6) { const atras = z < zc; const alvo = atras ? z : zc + (z - zc) * 0.75 + 0.3; z = lerp(z, alvo + 1.6 * pulso(f, 1287, 12, 50) * (atras ? 0 : 1), blo); if (atras && z > Z - 1.7) rq = q; } const k = (0.26 + 0.10 * r[4]) * smooth(10, 7.5, z) * smooth(CZ - 1.6, CZ - 5.0, z) * smooth(-20, -15, z); const some = z < zc && z > Z - 1.8 ? 1 - blo : 1; if (k * some < 0.01) continue; const ro = f / 30 * (0.6 + r[5]) + i; V.cel.poe(Math.cos(a) * rq, Math.sin(a) * rq, z, k * some, k * some, k * some, undefined, [ro, ro * 0.6, i]); } V.cel.sobe();
    this.loc(v3(0, 0.8, Z + 3.4), 1.8, COR.rubi, 0.9 * smooth(1240, 1275, f) + 0.9 * smooth(1354, 1367, f)); this.frio.poe(0, 0, -21, 12, 0.34 * (1 - smooth(1262, 1290, f)), 0.4); const am = pulso(f, 1322, 10, 40); this.quente.poe(0, 0, Z + 1.5, 6.4, 0.16 * am, 0.3); img.centro.set(0, 0, Z); img.raio = 9; img.ao = 0.30; img.vinh = 0.44; void RV;
  }
  apara(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima({ ...ESTUDIO, key: c3(0.90, 0.86, 0.82) }, lz); fx(); this.nzG.visible = true; const osc = Math.sin((f / 90) * 2 * Math.PI); const re = EASE_CAM(clamp((f - 1436) / 46)); const solta = EASE_OBJ(clamp((f - 1412) / 14));
    // fio solto volta ao repouso; o corte tira só a pontinha
    const FIO: P3 = [1.60, -2.72, 0.32]; const pr: P3 = [lerp(PONTA0[0], FIO[0], solta) + 0.03 * osc, lerp(PONTA0[1], FIO[1], solta) + 0.03 * osc * solta, lerp(PONTA0[2], FIO[2], solta)]; const CT = 1469, cor = f < CT ? 1 : 0.94; const me = EASE_OBJ(clamp((f - 1518) / 22));
    this.nz.u.uMe.value = 0.35 * smooth(1428, 1445, f) + 0.75 * me + 0.35 * pulso(f, 1520, 10, 36); const va = clamp((f - 1562) / 38); this.nz.u.uVa.value.set(lerp(-5.5, 5.5, va), Math.sin(Math.PI * va) ** 0.6 * 1.25); this.nz.u.uFas.value = f / 90; this.nz.poe({ fase: f / TOTAL, vento: 0.5 * pulso(f, 1566, 12, 40), tens: 0.45 * (1 - smooth(1405, 1428, f)), ponta: pr, corte: cor, reto: 0.55 * (1 - solta), luz: 0 });
    const an = 1 - EASE_CAM(clamp((f - 1404) / 24)); this.poeAnel(0.9 * an, 0.52 * an);
    // pinça recua para a direita com o brilho de proibido
    const pw = this.mundoN(PONTA0); const d = v3(0.90, -0.30, 0.10); if (re < 1) { this.poePinca(pw.addScaledVector(d, 11.5 * re), -0.50 + 0.18 * re, solta * 0.9); this.pinca.u.uLa.value = smooth(1412, 1424, f); this.pinca.u.uBr.value = 0; const xk = EASE_OBJ(clamp((f - 1412) / 14)); this.xis.visible = xk > 0.01; this.xis.position.copy(this.pinca.g.position).add(v3(0.40, -0.20, 1.6)); this.xis.quaternion.copy(cam.quaternion); this.xis.scale.setScalar(0.90 * xk); this.lar.poe(this.xis.position.x, this.xis.position.y, this.xis.position.z, 2.8, 0.26 * xk, 0.3); }
    // aparador: chega pela esquerda, na frente do corte, encosta na ponta do fio e depois recua
    const che = EASE_OBJ(clamp((f - 1421) / 38)), sai = EASE_CAM(clamp((f - 1538) / 46)); const alvo = this.mundoN([1.36, -2.50, 0.42]); const cur = 0.16 * pulso(f, 1462, 7, 12); const A = this.apar; A.g.visible = f >= 1419 && sai < 1; const da = v3(-0.86, -0.50, 0.12).normalize(); const pos = alvo.clone().addScaledVector(da, 0.30 + 12 * (1 - che) + 12 * sai - cur * 1.5); A.g.position.copy(pos); A.g.quaternion.setFromUnitVectors(v3(-1, 0, 0), da); A.g.scale.setScalar(0.92); A.u.uGi.value = f / 22; A.u.uLig.value = 0.5 + 0.5 * Math.sin(f / 7); this.menta.poe(pos.x, pos.y, pos.z + 0.3, 1.8, 0.24 * che * (1 - sai) + 0.35 * pulso(f, 1466, 8, 24), 0.5);
    // pontinha cortada cai girando até sair do quadro
    const tq = Math.max(0, f - CT); this.toco.visible = f >= CT && tq < 80; if (this.toco.visible) { const c0 = v3(1.42, -2.42, 0.34); const m = v3(pr[0], pr[1], pr[2]).lerp(c0, 0.42); const s = tq / 60; this.toco.position.set(m.x + 0.55 * s, m.y - 0.25 * s - 7.5 * s * s, m.z + 0.3 * s); this.toco.rotation.set(0, 0, 0.25 + 5 * s); }
    const es = this.escudo; es.m.visible = me > 0.005; es.m.position.set(RZ[0] - DZ[0] * 0.35, RZ[1] - DZ[1] * 0.35, 0.15); es.m.scale.set(1.45 * me, 1.45 * me, 1.05 * me); es.u.uA.value = 0.85 * me * (0.92 + 0.08 * Math.sin(f / 8)); es.u.uOn.value = lerp(-1.4, 1.4, ((f - 1518) % 44) / 44); const rw = this.mundoN(RZ); this.menta.poe(rw.x, rw.y, 0.8, 4.4, 0.12 * me + 0.26 * pulso(f, 1520, 10, 36), 0.3); this.loc(v3(rw.x + 0.3, rw.y + 0.2, 1.9), 1.2, COR.menta, 0.7 * me); img.centro.set(0.4, 0.2, 0); img.raio = 9.5; img.ao = 0.34;
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
void mola; void Inst;
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
