// Cena 3D do Short "fio-dental-forca": dois dentes, gengiva, fio trançado, placa, corte da gengiva e o celular, tudo num ThreeCanvas só;
// cada quadro é recalculado a partir do número dele.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { COR, CORTE, G, HX, Nevoa, type Pacote, g2, lin, naTela, v3 } from "../../../kit/fio-dental-forca/base";
import { Boca, type EstFio, Fio, Lascas, Restos, criaC, criaCelular, criaForca, criaGota, criaSelo } from "../../../kit/fio-dental-forca/pecas";
import { EASE_CAM, EASE_OBJ, TOTAL, type V3, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b);
const LUZ0 = { key: c3(1.16, 1.10, 1.02), ceu: c3(0.20, 0.27, 0.34), chao: c3(0.05, 0.09, 0.12), fre: c3(0.20, 0.21, 0.23), rim: c3(0.45, 0.85, 1.05), a: lin(COR.fundo, 0.80), b: lin("#1E465C", 0.85), kd: [-0.60, 0.72, 0.58] as V3, fd: [0.50, 0.25, 0.84] as V3, rd: [0.75, 0.40, -0.55] as V3 };
const DOIS = 2 * Math.PI, osc = (g: number, p: number) => Math.sin((g / p) * DOIS), ob = (f: number, a: number, d: number) => EASE_OBJ(clamp((f - a) / d)), ca = (f: number, a: number, d: number) => EASE_CAM(clamp((f - a) / d));

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 400); img?: Imagem; fundo = criaFundo();
  b: Boca; fio = new Fio(); restos = new Restos(); las = new Lascas(); forca = criaForca(); gota = criaGota(); C = criaC(); selo = criaSelo(); cel = criaCelular();
  luzb = new Nevoa(20, "#BFE3F2", true, 43); menta = new Nevoa(10, COR.menta, true, 44); poe_ = new Nevoa(80, "#BFD9E6", true, 42); nev: Nevoa[]; todos: THREE.Object3D[];
  constructor(pk: Pacote) {
    this.b = new Boca(pk); this.todos = [this.fio.m, this.restos.g, this.las.I.m, this.forca.g, this.gota, this.C.g, this.selo.g, this.cel.g]; this.nev = [this.luzb, this.menta, this.poe_];
    for (const n of [this.luzb, this.menta]) (n.p.material as THREE.ShaderMaterial).depthTest = false; this.cena.add(this.fundo.m, this.b.g, ...this.todos, ...this.nev.map((n) => n.p));
  }
  clima(k: number) { const a = LUZ0; G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.20 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.16 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.24 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.50 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.48 * k); }
  /** põe o fio e abre de leve o ponto de contato quando ele passa por ali */
  passa(e: EstFio) { this.fio.m.visible = true; this.fio.poe(e); const X0 = e.X0 ?? 1; this.b.poe(X0, X0 > 1.2 ? 0 : 0.004 + 0.050 * g2(e.h - 1.85, 0.42)); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.05; cam.far = Math.max(60, c.d * 5); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = P === "S11" ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; for (const n of this.nev) n.zera(); this.las.I.zera(); this.b.zera(); this.fio.u.uBri.value = 0;
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.45, 0.80, 1.0); FU.uHalo.value.set(0.42, 0.54, 0.80, 1); this.clima(lz);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(1, 0.30, 0).applyQuaternion(cam.quaternion).normalize(); G.uFx.value.set(fx * c.d * 0.24 + dir.dot(v3(...c.alvo)), c.d * 0.055, fk * 0.50); G.uFxCor.value.setRGB(1.0, 0.98, 0.92);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 0.96, vinh: 0.34, ao: 0.42, centro: v3(0, 0.7, 0), raio: 4.4 };
    { const S = rng(5), esc = c.d / 21, a_ = (c.az * Math.PI) / 180, rx = Math.cos(a_), rz = -Math.sin(a_), dx = Math.sin(a_), dz = Math.cos(a_); for (let i = 0; i < 24; i++) { const r = [S(), S(), S(), S()], w = (g / TOTAL) * DOIS, a = Math.round(3 + 5 * r[0]); const h = esc * ((r[1] - 0.5) * 6.4 + 0.25 * Math.sin(w * a + r[2] * 6)), pr = -esc * (4 + 3 * r[3]); this.poe_.poe(c.alvo[0] + rx * h + dx * pr, c.alvo[1] + esc * ((r[2] - 0.4) * 9 + 0.35 * Math.cos(w * a + r[3] * 6)), c.alvo[2] + rz * h + dz * pr, esc * (0.05 + 0.07 * r[0]), 0.30 * (0.6 + 0.4 * Math.sin(w * (a + 3) + r[1] * 6)), r[0]); } }
    switch (P) { case "S01": this.gancho(g); break; case "S02": this.limpa(f); break; case "S03": this.desce(f); break; case "S04": this.corte(f); break; case "S05": this.marca(f); break; case "S06": this.encosta(f); break; case "S07": this.devagar(f); break; case "S08": this.curva(f, cam, c.d); break; case "S09": this.payoff(f, cam, c.d); break; case "S10": this.manda(f, cam, c.d); break; default: this.gancho(g); this.celular(cam, c.d, 1 - ca(f, 1452, 28), f, 800, 1040, 0.72); }
    if (P === "S10") img.abre = 2;
    this.las.I.sobe(); for (const n of this.nev) n.sobe(H); return img;
  }
  /** o fio empurrado com força; g < 0 = volta do loop */
  gancho(g: number) {
    const h = 3.15 - 0.55 * ca(g, -76, 34) - 0.24 * smooth(-22, 20, g) - 0.34 * ob(g, 33, 28) - 0.62 * ca(g, 62, 24) - 0.36 * ca(g, 110, 22) - 0.10 * smooth(140, 156, g); const tr = 0.012 * osc(g, 15) + 0.022 * osc(g, 10) * (pulso(g, 33, 8, 26) + pulso(g, 150, 8, 40) + pulso(g, -18, 8, 10));
    this.passa({ h: h + tr, x: 0.006 * osc(g, 10), desl: 0.05 * osc(g, 90), sobe: 0.28 * pulso(g, 33, 10, 40) + 0.05 * osc(g, 30) }); this.fio.u.uBri.value = 0.25 * pulso(g, 33, 9, 26) + 0.3 * pulso(g, 156, 8, 24) + 0.3 * pulso(g, -18, 8, 10);
    this.b.ug.uPt.value.set(0, 0.70, 0.30); if (g > 90) this.linhas(g, 93, 62);
  }
  linhas(g: number, f0: number, du: number) { const F = this.forca; F.g.visible = true; const X = [-0.46, 0.46, -0.84, 0.84, -1.22, 1.22]; F.l.forEach((k, i) => { const a = mola(g, f0 + (i >> 1) * 4, 16, 0.6), s = smooth(f0 + du, f0 + du + 14, g); k.visible = a > 0.01 && s < 0.99; const q = i >> 1; k.position.set(X[i], 2.45 - 0.28 * q - 0.55 * ca(g, f0, du) + 0.10 * Math.sin((g - i * 3) / 4.2) - 0.5 * s, 1.34 - 0.10 * q); const e = Math.max(0.001, a * (1 - s)); k.scale.set(1.7 * e, (1.15 - 0.16 * q) * e, 1.7 * e); }); }
  limpa(f: number) {
    const h = 3.3 - 1.45 * smooth(229, 253, f) - 0.22 * ob(f, 255, 20) - 0.40 * ca(f, 277, 20) - 0.28 * ca(f, 296, 16); const ra = pulso(f, 255, 8, 30); this.passa({ h: h + 0.012 * osc(f, 11), x: -0.05 * ra, desl: 0.28 * ra * osc(f - 255, 16), gira: 0.16 * ra * osc(f - 255, 16), sobe: 0.2 * pulso(f, 231, 8, 24) });
    const cr = (i: number) => mola(f, 201 + i * 2, 20, 0.6); this.b.placa(0, mola(f, 198, 24, 0.75), lerp(2.7, 1.28, ca(f, 275, 26))); this.b.placa(1, mola(f, 200, 24, 0.75), 2.7); this.restos.g.visible = f > 200; this.restos.poe(cr, (i) => clamp((f - [262, 270, 283, 9999, 9999, 236, 9999][i]) / 34), f); this.las.I.m.visible = true; this.las.poe(f, 277, 16, (i) => [-0.06, 1.75 - 0.03 * i, 0.55], -0.6);
  }
  desce(f: number) {
    const cai = clamp((f - 372) / 30) ** 2.1; const A = 0.10 * smooth(398, 404, f) + 0.22 * ob(f, 424, 10) - 0.20 * smooth(438, 466, f); const pr = smooth(338, 346, f) * (1 - smooth(368, 374, f)); const h = (f < 372 ? 2.10 - 0.10 * ob(f, 340, 20) + 0.014 * pr * Math.sin(f * 1.25) : 2.0 - 1.24 * cai) - A;
    this.passa({ h, sobe: 0.55 * pr, x: 0 }); this.b.ug.uAf.value = A * 1.08; this.fio.u.uBri.value = 0.35 * pulso(f, 342, 9, 26) + 0.2 * pulso(f, 372, 9, 22);
  }
  corte(f: number) {
    const B = this.b; B.corte.visible = true; CORTE.uCorte.value = lerp(1.9, -0.02, ca(f, 461, 32)); const cheio = f < 496; B.ug.uPt.value.y = 0.70; const A = 0.11 * ob(f, 517, 18) + 0.13 * ob(f, 547, 22) + 0.012 * Math.sin(f / 7) * smooth(520, 530, f);
    this.passa({ h: 0.80 - A + 0.05 * (1 - smooth(505, 522, f)), sobe: 0.2 * smooth(515, 530, f) }); if (!cheio) { B.d[0].visible = B.d[1].visible = B.g1.visible = false; } B.ug.uAf.value = A * 1.05; B.uA.uAc.value = 0.10 + 0.55 * pulso(f, 487, 9, 30) + 0.4 * pulso(f, 519, 9, 26) + 0.35 * pulso(f, 549, 9, 26); B.uO.uOs.value = ca(f, 568, 30); B.poe(1, 0.004); if (!cheio) B.g1.visible = false;
  }
  marca(f: number) {
    const B = this.b; const A = 0.20 * ob(f, 634, 12) * (1 - ca(f, 664, 30)); const so = 0.60 * ca(f, 664, 34); this.passa({ h: 0.80 - A + so + 0.06 * (1 - smooth(622, 636, f)) + 0.010 * Math.sin(f / 6), sobe: 0.3 * pulso(f, 634, 8, 24) }); B.ug.uAf.value = A * 1.08; B.ug.uMa.value = Math.max(0, mola(f, 661, 22, 0.65)); B.ug.uMg.value = ob(f, 689, 20) + 0.25 * pulso(f, 690, 8, 20);
    const k = mola(f, 712, 24, 0.6); if (k > 0.01) { this.gota.visible = true; const y = 0.205 - 0.02 * smooth(714, 744, f); this.gota.position.set(0.02, y, B.z + 0.05); const e = 0.062 * k; this.gota.scale.set(e, e, e * 0.8); }
  }
  encosta(f: number) {
    const X0 = 1.42, h = 2.15 - 0.15 * ob(f, 799, 16) - 0.85 * ca(f, 826, 24) + 0.55 * ca(f, 856, 18); const lim = X0 - HX(h) - 0.07; const x = -lim * mola(f, 797, 18, 0.8) + 2 * lim * ca(f, 860, 18); const ra = smooth(824, 832, f) * (1 - smooth(848, 858, f)); this.passa({ h, x, X0, desl: 0.3 * ra * osc(f - 826, 14) + 0.06 * osc(f, 60), gira: 0.20 * ra * osc(f - 826, 14), sobe: -0.3 });
    const cr = mola(f, 770, 24, 0.7); this.b.placa(0, Math.max(0.30, cr), lerp(2.7, 0.15, ca(f, 824, 28))); this.b.placa(1, Math.max(0.30, mola(f, 773, 24, 0.7)), 2.7); this.las.I.m.visible = true; this.las.poe(f, 827, 24, (i) => [-0.40, 2.2 - 0.03 * i, 0.5 - (i % 6) * 0.2], 0.4); this.b.uE.uBri.value = 0.5 * pulso(f, 850, 9, 24);
  }
  devagar(f: number) {
    const h = 3.55 - 0.15 * smooth(876, 906, f) - 1.05 * ca(f, 902, 56) - 0.95 * ca(f, 950, 44) - 0.36 * ca(f, 982, 20); const k = smooth(912, 936, f) * (1 - smooth(976, 992, f)); const s = Math.sin(((f - 912) / 40) * DOIS); this.passa({ h: Math.max(1.02, h), desl: 0.42 * k * s, gira: 0.42 * k * s, x: 0.008 * Math.sin(f / 9) }); this.fio.u.uBri.value = 0.2 * pulso(f, 960, 9, 26); this.b.ug.uPt.value.y = 0.70;
    G.uLoc.value.set(0, 1.2, 3.2, 1.6); G.uLocCor.value.copy(lin("#FFD9DD")).multiplyScalar(0.55 * pulso(f, 1006, 10, 20));
  }
  curva(f: number, cam: THREE.PerspectiveCamera, d: number) {
    const X0 = 1.42, C = ca(f, 1046, 36); const de = smooth(1118, 1132, f); const h = 3.3 - 1.75 * ca(f, 1024, 38) + 0.42 * de * Math.sin(((f - 1128) / 34) * DOIS + Math.PI); this.passa({ h, X0, C, x: 0.15 * (1 - C), fora: 0.07 * (1 - ca(f, 1136, 26)), desl: 0.05 * Math.sin(f / 12) }); const B = this.b; B.d[0].visible = false; B.vid.visible = true; B.uV.uVid.value = 0.8; this.fio.u.uBri.value = 0.3 * pulso(f, 1077, 9, 30); B.placa(1, 1, lerp(2.7, 0.15, ca(f, 1136, 26))); this.las.I.m.visible = true; this.las.poe(f, 1138, 20, (i) => [0.42, 2.0 - 0.05 * i, 0.6 - (i % 5) * 0.2], -0.8); B.uD.uBri.value = 0.4 * pulso(f, 1152, 9, 20);
    const k = mola(f, 1101, 26, 0.58); if (k > 0.005) { const o = this.C.g; o.visible = true; const px = naTela(cam, o, 190, 1010 + 8 * Math.sin(f / 17), d * 0.72); o.rotateY(0.35 + 0.10 * Math.sin(f / 19) - 1.2 * (1 - ob(f, 1101, 24))); o.scale.setScalar(112 * px * k); this.C.u.uB.value = 0.1 + 0.6 * pulso(f, 1105, 9, 26); }
  }
  payoff(f: number, cam: THREE.PerspectiveCamera, d: number) {
    const B = this.b; const sa = ca(f, 1246, 62); const h = 1.02 + 0.02 * Math.sin(f / 9) + 5.6 * sa; this.passa({ h, C: 0.9 * (1 - 0.25 * smooth(0.2, 0.6, sa)), x: 0 }); if (sa >= 0.999) this.fio.m.visible = false; const br = 0.10 + 0.55 * pulso(f, 1190, 9, 34) + 0.5 * pulso(f, 1290, 6, 12); B.uE.uBri.value = br; B.uD.uBri.value = br; G.uLoc.value.set(0, 0.2, 3.4, 2.0); G.uLocCor.value.copy(lin("#FFCFD6")).multiplyScalar(0.75 * pulso(f, 1222, 10, 36));
    const q = mola(f, 1271, 26, 0.6); if (q > 0.001) { const O = this.selo.g; O.visible = true; const px = naTela(cam, O, 880 + 120 * (1 - Math.min(1, q)), 705, d * 0.72); O.rotateY(1.6 * (1 - ob(f, 1271, 24)) + 0.12 * Math.sin(f / 13) - 0.15); O.scale.setScalar(108 * px * Math.max(0.001, q)); this.selo.u.uB.value = 0.12 + 0.5 * pulso(f, 1275, 9, 26); this.menta.poe(O.position.x, O.position.y, O.position.z, 420 * px, 0.12 * Math.min(1, q) + 0.16 * pulso(f, 1275, 9, 26), 0.3); }
  }
  /** e = quanto está em quadro (0 fora pela direita .. 1 no lugar) */
  celular(cam: THREE.PerspectiveCamera, d: number, e: number, f: number, x: number, y: number, k: number) { if (e < 0.001) return; const C = this.cel; C.g.visible = true; const px = naTela(cam, C.g, lerp(1420, x, e), y + 7 * Math.sin(f / 19), d * 0.66); C.g.scale.setScalar(150 * k * px); C.g.rotateY(-0.34 + 0.05 * Math.sin(f / 23) - 0.9 * (1 - e)); C.g.rotateX(0.04); C.g.rotateZ(-0.06); const ic = f < 1355 ? 0.001 : mola(f, 1355, 24, 0.58) * (1 + 0.24 * pulso(f, 1386, 7, 18) + 0.03 * Math.sin(f / 9)); C.ic.scale.setScalar(Math.max(0.001, ic)); C.u.uB.value = 0.1 + 0.6 * pulso(f, 1359, 9, 26) + 0.6 * pulso(f, 1386, 8, 20); this.luzb.poe(C.g.position.x, C.g.position.y, C.g.position.z, 900 * px, 0.05 * e, 0.3); }
  manda(f: number, cam: THREE.PerspectiveCamera, d: number) { const br = 0.08 + 0.7 * pulso(f, 1408, 8, 18); this.b.uE.uBri.value = br; this.b.uD.uBri.value = br; this.b.poe(1, 0.004); this.celular(cam, d, ob(f, 1328, 30), f, 800, 980, 0.95); }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
