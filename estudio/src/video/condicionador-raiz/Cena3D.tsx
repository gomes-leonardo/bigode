// Cena 3D do Short "condicionador-raiz": cabelo longo fio a fio com creme na raiz, fio ampliado, corte do couro com glândulas e óleo, pontas
// ampliadas, creme do meio às pontas e o celular, tudo num ThreeCanvas só; cada quadro é recalculado a partir do número dele.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { criaOk } from "../../../kit/estalar-dedos/objetos";
import { COR, G, Nevoa, type Pacote, lin, naTela, v3 } from "../../../kit/condicionador-raiz/base";
import { Cabelo, criaBusto } from "../../../kit/condicionador-raiz/cabelo";
import { CremeRaiz } from "../../../kit/condicionador-raiz/creme";
import { Corte, Macro } from "../../../kit/condicionador-raiz/corte";
import { Pontas } from "../../../kit/condicionador-raiz/pontas";
import { criaCelular, criaLinha, criaRelogioPetroleo } from "../../../kit/condicionador-raiz/objetos";
import { EASE_CAM, EASE_OBJ, TOTAL, type V3, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const CABECA: Clima = { key: c3(1.25, 1.10, 0.94), ceu: c3(0.22, 0.28, 0.34), chao: c3(0.07, 0.09, 0.11), fre: c3(0.26, 0.26, 0.27), rim: c3(0.55, 0.95, 1.15), a: lin(COR.fundo, 0.75), b: lin("#1C3D52", 0.80), kd: [-0.62, 0.70, 0.52], fd: [0.55, 0.30, 0.80], rd: [0.75, 0.40, -0.55] };
const MACRO: Clima = { ...CABECA, key: c3(1.18, 1.05, 0.90), fre: c3(0.30, 0.29, 0.30), kd: [-0.58, 0.55, 0.62], fd: [0.60, 0.20, 0.78] };
const DOIS = 2 * Math.PI, osc = (g: number, p: number) => Math.sin((g / p) * DOIS);

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 400); img?: Imagem; fundo = criaFundo();
  cab: Cabelo; busto: ReturnType<typeof criaBusto>; creme: CremeRaiz; macro = new Macro(); corte = new Corte(); pontas = new Pontas(); rel = criaRelogioPetroleo(); ok = criaOk(); cel = criaCelular(); linha: ReturnType<typeof criaLinha>;
  ouro = new Nevoa(40, COR.oleo, true, 43); luzb = new Nevoa(40, "#BFE3F2", true, 43); menta = new Nevoa(10, COR.menta, true, 44); poe = new Nevoa(80, "#BFD9E6", true, 42); nev: Nevoa[]; todos: THREE.Object3D[];
  constructor(pk: Pacote) {
    this.cab = new Cabelo(pk); this.busto = criaBusto(pk); this.creme = new CremeRaiz(pk, this.cab); this.linha = criaLinha(pk);
    this.todos = [this.cab.m, this.busto.m, this.creme.M.m, this.creme.got.m, this.macro.g, this.corte.g, this.pontas.g, this.rel.g, this.ok.g, this.cel.g, this.linha.g]; this.nev = [this.ouro, this.luzb, this.menta, this.poe]; for (const n of [this.ouro, this.luzb, this.menta]) (n.p.material as THREE.ShaderMaterial).depthTest = false;
    this.cena.add(this.fundo.m, ...this.todos, ...this.nev.map((n) => n.p));
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.18 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.14 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.20 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.45 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.42 * k); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.05; cam.far = Math.max(60, c.d * 5); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = P === "S11" ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; for (const n of this.nev) n.zera(); this.cab.limpa(); this.cab.u.uFas.value = (g / 180) * DOIS; this.busto.u.uCorta.value = -99; this.busto.u.uOlB.value = 0;
    const lz = luzBat(f), [fx, fk] = faixaBat(f), macro = P === "S02" || P === "S03" || P === "S04" || P === "S07"; const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.45, 0.80, 1.0); FU.uHalo.value.set(0.38, 0.56, 0.80, 1); this.clima(macro ? MACRO : CABECA, lz);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(1, 0.30, 0).applyQuaternion(cam.quaternion).normalize(); G.uFx.value.set(fx * c.d * 0.30 + dir.dot(v3(...c.alvo)), c.d * 0.07, fk * 0.55); G.uFxCor.value.setRGB(1.10, 0.98, 0.84);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.36, ao: macro ? 0.9 : 0.14, centro: v3(0, -0.7, 0.1), raio: 3.0 };
    { const S = rng(5), esc = c.d / 21, a_ = (c.az * Math.PI) / 180, rx = Math.cos(a_), rz = -Math.sin(a_), dx = Math.sin(a_), dz = Math.cos(a_); for (let i = 0; i < 24; i++) { const r = [S(), S(), S(), S()], w = (g / TOTAL) * DOIS, a = Math.round(3 + 5 * r[0]); const h = esc * ((r[1] - 0.5) * 6.4 + 0.25 * Math.sin(w * a + r[2] * 6)), pr = -esc * (4 + 3 * r[3]); this.poe.poe(c.alvo[0] + rx * h + dx * pr, c.alvo[1] + esc * ((r[2] - 0.4) * 9 + 0.35 * Math.cos(w * a + r[3] * 6)), c.alvo[2] + rz * h + dz * pr, esc * (0.05 + 0.07 * r[0]), 0.30 * (0.6 + 0.4 * Math.sin(w * (a + 3) + r[1] * 6)), r[0]); } }
    if (!macro) { this.cab.m.visible = true; this.busto.m.visible = true; }
    if (P === "S01" || P === "S11") this.gancho(f, g, P === "S11", cam, c.d, img);
    if (P === "S02") this.macio(f, img);
    if (P === "S03" || P === "S04") this.oleoS(f, P === "S04", img);
    if (P === "S05") this.pesada(f, cam, c.d, img);
    if (P === "S06") this.secas(f);
    if (P === "S07") this.fecha(f, img);
    if (P === "S08") this.meio(f);
    if (P === "S09") this.leve(f, cam, c.d);
    if (P === "S10") this.manda(f, cam, c.d);
    for (const n of this.nev) n.sobe(H); return img;
  }
  /** creme espalhado na raiz; g < 0 = volta do loop */
  gancho(f: number, g: number, s11: boolean, cam: THREE.PerspectiveCamera, d: number, img: OpImagem) {
    const u = this.cab.u, C = this.creme; C.M.m.visible = true; this.busto.u.uCorta.value = -0.85; img.centro.set(0, 0, 0.1); img.raio = 2.3;
    const k = 0.10 * smooth(-4, 34, g) + 0.34 * EASE_CAM(clamp((g - 30) / 32)) + 0.30 * EASE_CAM(clamp((g - 66) / 32)) + 0.10 * smooth(100, 136, g) + 0.22 * EASE_CAM(clamp((g - 136) / 22)); const br = pulso(g, 90, 10, 34) + 0.9 * pulso(g, -33, 10, 24) + 0.4 * pulso(g, 141, 6, 20);
    C.u.uBr.value = 0.15 + br; C.poe(k, (g / 180) * DOIS, clamp((g - 110) / 44)); u.uM.value = 0.10; u.uVol.value = 0.02; u.uRaizC.value = 1; u.uCre.value.set(9, 9, 0, 0.07 + 0.17 * k); u.uCz.value = Math.sin(lerp(0.50, 0.98, k)) * 1.05; void (0); u.uBrC.value = br; u.uBal.value.set(0.05 * osc(g, 180), 0);
    if (s11) this.celular(cam, d, 1 - EASE_CAM(clamp((f - 1521) / 26)), f, 800, 1030, 0.80);
  }
  macio(f: number, img: OpImagem) {
    const M = this.macro; M.g.visible = true; img.centro.set(0, 7, 0); img.raio = 17; const my = f < 196 ? 99 : lerp(lerp(21, 12.6, EASE_OBJ(clamp((f - 197) / 46))), 6.8, EASE_CAM(clamp((f - 232) / 60)));
    M.uC.uBr.value = 0.1 + 0.9 * pulso(f, 216, 9, 30); M.heroi.u.uMol.value = 0.6 + 0.5 * smooth(205, 235, f); M.u.uB.value = pulso(f, 278, 8, 24); M.poe(f, my, 1, (r, di) => (f < 262 ? 0 : mola(f, 264 + 10 * r + di * 0.35, 18, 0.62)), 0.35 * Math.sin(f / 23));
    G.uLoc.value.set(-3, lerp(18, 6, clamp((f - 232) / 34)), 5, 4); G.uLocCor.value.copy(lin("#FFE9CF")).multiplyScalar(1.1 * pulso(f, 237, 10, 26)); this.ouro.poe(0, 1, 2, 16, 0.10 * smooth(268, 290, f), 0.3);
  }
  oleoS(f: number, s4: boolean, img: OpImagem) {
    const C = this.corte; C.g.visible = true; img.centro.set(0, 0, -2); img.raio = 17; img.ao = 1.1; const b = 0.25 * Math.sin(f / 27);
    if (!s4) { const sobe = EASE_CAM(clamp((f - 378) / 40)), cob = EASE_OBJ(clamp((f - 409) / 34)); C.u.uB.value = 0.1 + 0.8 * pulso(f, 326, 9, 26) + 0.6 * pulso(f, 354, 9, 30); C.uO.uBr.value = 0.1 + 0.9 * pulso(f, 432, 9, 30); const oy = f < 356 ? -3 : lerp(-2.2, -0.1, sobe) + 5.0 * cob; C.poe(f, { gl: (i) => mola(f, 319 + i * 2.5, 24, 0.62), oy, flu: smooth(350, 364, f), cy: 99, gros: 0, bal: b }); this.ouro.poe(0, -2.6, 3, 15, 0.10 * pulso(f, 354, 9, 40) + 0.05 * sobe, 0.3); return; }
    const des = EASE_CAM(clamp((f - 462) / 46)), seg = EASE_OBJ(clamp((f - 505) / 30)), sob = EASE_OBJ(clamp((f - 535) / 34)), gr = EASE_OBJ(clamp((f - 562) / 26)); const cy = f < 463 ? 99 : lerp(17.5, 6.2, des) - 2.4 * seg - 1.5 * sob - 0.35 * gr;
    C.u.uB.value = 0.1; C.uO.uBr.value = 0.1 + 0.9 * pulso(f, 470, 9, 30) + 0.7 * pulso(f, 537, 9, 26); C.uC.uBr.value = 0.1 + 0.7 * pulso(f, 507, 9, 30) + 0.8 * pulso(f, 585, 9, 26); C.poe(f, { gl: () => 1, oy: 5.0, flu: 1, cy, gros: 0.15 * seg + 0.35 * sob + 1.0 * gr, bal: b });
  }
  pesada(f: number, cam: THREE.PerspectiveCamera, d: number, img: OpImagem) {
    const u = this.cab.u; this.busto.u.uCorta.value = -0.85; img.centro.set(0, 0, 0.1); img.raio = 2.3; const m = 0.10 + 0.50 * EASE_OBJ(clamp((f - 658) / 30)) + 0.40 * EASE_OBJ(clamp((f - 688) / 28)); u.uM.value = m; u.uVol.value = 0.06 * (1 - smooth(656, 676, f)); u.uRaizC.value = 0.40 * EASE_OBJ(clamp((f - 626) / 24)) * (1 - 0.72 * smooth(664, 712, f)); u.uCre.value.set(9, 9, 0, 0.30); u.uOl.value = 0.25 + 0.35 * EASE_OBJ(clamp((f - 626) / 24)) + 0.55 * EASE_OBJ(clamp((f - 714) / 20)); u.uBri.value = 0.10 + 0.5 * pulso(f, 717, 10, 34); u.uBal.value.set(0.05 * Math.sin(f / 26), 0); this.busto.u.uOlB.value = u.uOl.value * 0.8;
    const e = EASE_OBJ(clamp((f - 727) / 20)); if (e > 0.001) this.relogio(cam, d, e, f, 727);
  }
  relogio(cam: THREE.PerspectiveCamera, d: number, e: number, f: number, f0: number) { const R = this.rel; R.g.visible = true; const px = naTela(cam, R.g, lerp(1280, 846, e), 930 + 6 * Math.sin(f / 17), d * 0.66); R.g.scale.setScalar(150 * px * (1 + 0.10 * pulso(f, 741, 7, 16))); R.g.rotateY(-0.28 + 0.05 * Math.sin(f / 21)); const gi = 0.4 * clamp((f - f0) / 60) + 4.0 * EASE_CAM(clamp((f - 731) / 44)); R.minu.rotation.z = -DOIS * gi - 0.4; R.hora.rotation.z = (-DOIS * gi) / 5 - 2.0; }
  secas(f: number) {
    const u = this.cab.u; u.uM.value = 1; u.uOl.value = 1; u.uBri.value = 0.10 + 0.8 * pulso(f, 789, 10, 30); this.busto.u.uOlB.value = 0.8; u.uSeco.value = 0.55 + 0.35 * EASE_OBJ(clamp((f - 846) / 30)) + 0.35 * EASE_OBJ(clamp((f - 874) / 26)); u.uBal.value.set(0.10 * Math.sin(f / 22) + 0.10 * pulso(f, 849, 10, 30) * Math.sin((f - 849) / 6), 0.05 * Math.sin(f / 27));
  }
  fecha(f: number, img: OpImagem) {
    const P = this.pontas; P.g.visible = true; img.centro.set(0, 2, -1); img.raio = 14; img.ao = 0.8; const fr = f < 956 ? 30 : lerp(16, 6.5, EASE_OBJ(clamp((f - 957) / 34))) - 9.0 * EASE_CAM(clamp((f - 982) / 36)) - 7.5 * smooth(1000, 1034, f);
    P.u.uAb.value = 0.75 + 0.95 * EASE_OBJ(clamp((f - 938) / 28)); P.u.uBri.value = 1.3 * pulso(f, 1029, 10, 34) + 1.2 * pulso(f, 1053, 8, 24) + 0.25 * smooth(1010, 1040, f); P.uC.uBr.value = 0.1 + 0.8 * pulso(f, 974, 9, 30); P.poe(f, fr, 1 - 1.0 * smooth(1018, 1046, f), 0.45 * Math.sin(f / 25));
  }
  meio(f: number) {
    const u = this.cab.u; u.uSeco.value = 0.25 * (1 - smooth(1125, 1160, f)); const vo = EASE_OBJ(clamp((f - 1159) / 30)), v2 = mola(f, 1183, 26, 0.55); u.uM.value = 0.45 * (1 - vo); u.uVol.value = -0.02 + 0.04 * vo + 0.10 * v2; u.uBal.value.set(0.10 * Math.sin(f / 24) + 0.12 * pulso(f, 1185, 10, 34) * Math.sin((f - 1185) / 7), 0.04 * Math.sin(f / 29));
    const e = EASE_CAM(clamp((f - 1126) / 44)), t = EASE_OBJ(clamp((f - 1206) / 18)); u.uCre.value.set(-0.98, lerp(-0.80, -2.15, e) - 1.2 * t, smooth(1124, 1134, f), 0); u.uBrC.value = 0.1 + 0.8 * pulso(f, 1209, 8, 22) + 0.5 * pulso(f, 1133, 9, 30); u.uBri.value = 0.15 + 0.5 * pulso(f, 1161, 10, 30);
    this.linha.poe(EASE_OBJ(clamp((f - 1096) / 34)), 0.2 + 0.8 * pulso(f, 1101, 10, 34) + 0.3 * pulso(f, 1131, 8, 20));
  }
  payoff(f: number) { const u = this.cab.u; u.uVol.value = 0.13; u.uBri.value = 0.35; u.uBrP.value = 0.5; u.uBal.value.set(0.10 * Math.sin(f / 23), 0.05 * Math.sin(f / 28)); return u; }
  leve(f: number, cam: THREE.PerspectiveCamera, d: number) {
    const u = this.payoff(f); const b1 = Math.exp(-Math.max(0, f - 1250) / 24) * smooth(1246, 1254, f), b2 = Math.exp(-Math.max(0, f - 1342) / 22) * smooth(1338, 1346, f); u.uVol.value = 0.06 + 0.07 * mola(f, 1245, 24, 0.5) + 0.05 * b2 * Math.cos((f - 1342) / 6); u.uBal.value.x += 0.22 * b1 * Math.sin((f - 1248) / 7.5) + 0.26 * b2 * Math.sin((f - 1340) / 7); u.uBrP.value = 0.4 + 1.3 * pulso(f, 1287, 10, 34) + 1.3 * pulso(f, 1365, 8, 22); u.uBri.value = 0.3 + 0.35 * pulso(f, 1254, 9, 34);
    const q = f < 1313 ? 0 : mola(f, 1313, 26, 0.6); if (q > 0.001) { const O = this.ok.g; O.visible = true; const px = naTela(cam, O, 846 + 120 * (1 - Math.min(1, q)), 800, d * 0.72); O.rotateY(1.6 * (1 - EASE_OBJ(clamp((f - 1313) / 24))) + 0.12 * Math.sin(f / 13)); O.scale.setScalar(118 * px * Math.max(0.001, q)); this.ok.u.uB.value = 0.12 + 0.5 * pulso(f, 1317, 9, 26); this.menta.poe(O.position.x, O.position.y, O.position.z, 420 * px, 0.12 * Math.min(1, q) + 0.16 * pulso(f, 1317, 9, 26), 0.3); }
  }
  /** e = quanto está em quadro (0 fora pela direita .. 1 no lugar) */
  celular(cam: THREE.PerspectiveCamera, d: number, e: number, f: number, x: number, y: number, k: number) { if (e < 0.001) return; const C = this.cel; C.g.visible = true; const px = naTela(cam, C.g, lerp(1420, x, e), y + 7 * Math.sin(f / 19), d * 0.66); C.g.scale.setScalar(150 * k * px); C.g.rotateY(-0.34 + 0.05 * Math.sin(f / 23) - 0.9 * (1 - e)); C.g.rotateX(0.04); C.g.rotateZ(-0.06); const ic = f < 1433 ? 0.001 : mola(f, 1433, 24, 0.58) * (1 + 0.20 * pulso(f, 1464, 7, 18) + 0.03 * Math.sin(f / 9)); C.ic.scale.setScalar(Math.max(0.001, ic)); C.u.uB.value = 0.1 + 0.6 * pulso(f, 1437, 9, 26) + 0.6 * pulso(f, 1464, 8, 20); this.luzb.poe(C.g.position.x, C.g.position.y, C.g.position.z, 900 * px, 0.05 * e, 0.3); }
  manda(f: number, cam: THREE.PerspectiveCamera, d: number) { const u = this.payoff(f); const b = Math.exp(-Math.max(0, f - 1480) / 22) * smooth(1476, 1484, f); u.uBal.value.x += 0.24 * b * Math.sin((f - 1478) / 7); u.uVol.value += 0.03 * b; this.celular(cam, d, EASE_OBJ(clamp((f - 1406) / 30)), f, 790, 960, 1.0); }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
