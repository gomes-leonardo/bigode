// Cena 3D do Short "celular-travesseiro": cama com o celular sob o travesseiro, corte da bateria, corte lateral da cama com o calor
// preso, chama, cartão de manual e mesa de cabeceira num ThreeCanvas só; cada quadro é recalculado a partir do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo, lin } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { Nevoa, criaX } from "../../../kit/cabelo-molhado/pecas";
import { criaFundoQuarto } from "../../../kit/cabelo-molhado/quarto";
import { MESA, criaCalorPreso, alturaLencol, criaColchao, criaCorteTrav, criaLencol, criaMesa, criaTravesseiro, type OpTrav } from "../../../kit/celular-travesseiro/cama";
import { CEL, criaCabo, criaCelular, criaCorteCel } from "../../../kit/celular-travesseiro/celular";
import { criaBateria, criaMedidor, criaOndas } from "../../../kit/celular-travesseiro/bateria";
import { criaAneis, criaAr, criaCartao, criaChama, criaSeta, ligaOndulacao } from "../../../kit/celular-travesseiro/pecas";
import { COR, CORTE } from "../../../kit/celular-travesseiro/mats";
import { EASE_CAM, EASE_OBJ, TOTAL, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const QUARTO: Clima = { key: c3(0.92, 0.80, 0.68), ceu: c3(0.16, 0.205, 0.35), chao: c3(0.045, 0.05, 0.085), fre: c3(0.09, 0.11, 0.17), rim: c3(0.46, 0.60, 0.92), a: lin(COR.noite), b: lin("#26386B"), kd: [0.66, 0.60, -0.02], fd: [-0.35, 0.55, 0.75], rd: [-0.55, 0.55, -0.62] };
const MACRO: Clima = { key: c3(1.10, 1.06, 1.02), ceu: c3(0.20, 0.27, 0.44), chao: c3(0.05, 0.06, 0.11), fre: c3(0.18, 0.21, 0.30), rim: c3(0.42, 0.72, 1.15), a: lin("#0E1630", 1.1), b: lin("#1F3264", 1.0), kd: [-0.55, 0.58, 0.60], fd: [0.65, 0.05, 0.75], rd: [0.55, 0.45, -0.70] };
const LADO: Clima = { ...QUARTO, key: c3(0.98, 0.90, 0.82), fre: c3(0.15, 0.17, 0.24), kd: [0.62, 0.62, 0.42], fd: [0.9, 0.15, -0.35], rd: [-0.6, 0.6, -0.3] };
const HER: OpTrav = { px: 0.0, pz: 2.85, yaw: 0.14, topoCel: 0.25, folga: 0.24 }, LAT: OpTrav = { px: 0, pz: 2.30, yaw: 0, topoCel: 0.36, folga: 0.52 };
const EY = 1.5; // no corte lateral o celular fica 1,5x mais espesso para as camadas serem legíveis

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 120); img?: Imagem; on!: Record<string, THREE.IUniform>; fundo = criaFundo(); quarto = criaFundoQuarto();
  preso = { uPreso: { value: 0 }, uVerm: { value: 0 } };
  trav = criaTravesseiro(HER); travL = criaTravesseiro(LAT); lencol = criaLencol(); cel = criaCelular(); cabo = criaCabo(); face = criaCorteTrav(LAT, this.preso); calor = criaCalorPreso(LAT, this.preso); colchao = criaColchao(); corteCel = criaCorteCel({ uCalor: this.cel.u.uCalor, uVerm: this.cel.u.uVerm });
  bat = criaBateria(); med = criaMedidor(); ondas = criaOndas(5, 0.52, 1.75, 0.045); chama = criaChama(); aneis = criaAneis(9); xis = criaX(); setas = [0, 1, 2, 3].map(() => criaSeta()); cartao = criaCartao(); xCar = criaX(); mesa = criaMesa(); ar: ReturnType<typeof criaAr>;
  nev = new Nevoa(140, COR.laranja, true, 41); verm = new Nevoa(60, COR.vermelho, true, 42); todos: THREE.Object3D[];
  constructor() {
    const cx = MESA.x, cz = MESA.z + 0.1, y0 = MESA.y; const arco = (R: number, y: number, a0: number, a1: number, sobe: number): V3[] => Array.from({ length: 26 }, (_, k) => { const t = k / 25, a = a0 + (a1 - a0) * t; return [cx + R * 0.86 * Math.cos(a), y0 + y + sobe * t + 0.10 * Math.sin(a * 2), cz + R * 1.12 * Math.sin(a)] as V3; });
    const sobre: V3[] = Array.from({ length: 24 }, (_, k) => { const t = k / 23; return [cx + 2.6 - 5.2 * t, y0 + 0.35 + 0.75 * Math.sin(Math.PI * t), cz + 1.5 - 2.6 * t + 0.35 * Math.sin(t * 9)] as V3; });
    this.ar = criaAr([arco(1.75, 0.22, 0.2, 5.0, 0.25), arco(2.05, 0.50, 2.4, 7.2, 0.30), arco(1.55, 0.80, 4.4, 9.0, 0.30), arco(2.25, 0.95, 0.9, 5.4, 0.35), sobre]);
    this.cel.g.add(this.corteCel); this.cartao.g.add(this.xCar.g); this.xCar.g.position.set(0, 0.34, 0.30); this.xCar.g.scale.setScalar(0.52); this.corteCel.visible = false;
    this.todos = [this.trav.g, this.travL.g, this.lencol, this.cel.g, this.cabo.g, this.face, this.calor, this.colchao, this.bat.g, this.med.g, this.ondas.m, this.chama.g, this.aneis.g, this.xis.g, ...this.setas.map((s) => s.g), this.cartao.g, this.mesa, this.ar.g];
    for (const n of [this.nev, this.verm]) (n.p.material as THREE.ShaderMaterial).depthTest = false; // brilho sem recorte duro nos objetos
    this.cena.add(this.fundo.m, this.quarto.m, ...this.todos, this.nev.p, this.verm.p);
  }
  clima(a: Clima, lz: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.16 * lz); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.10 * lz); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.18 * lz); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.45 * lz); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.42 * lz); }
  /** celular pousado no lençol; vira = costas para cima */
  poeCel(x: number, y: number, z: number, yaw: number, vira = false, ey = 1) { const c = this.cel.g; c.visible = true; c.position.set(x, y + (CEL.t / 2) * ey + (vira ? 0.10 : 0.012), z); c.rotation.set(0, yaw, vira ? Math.PI : 0); c.scale.set(1, ey, 1); c.updateMatrixWorld(); }
  /** calor subindo da fresta da frente: névoa alaranjada em baforadas contínuas; k = força, rv = quanto é vermelho */
  baforada(g: number, k: number, x0 = 0.05, z0 = 2.80, larg = 1.9, alt = 2.1) {
    if (k <= 0.003) return; const R = rng(312); for (let i = 0; i < 46; i++) { const r = [R(), R(), R(), R()]; const per = 95 + 60 * r[0]; const t = (((g / per + r[1]) % 1) + 1) % 1; const lx = (r[2] - 0.5) * larg; const x = x0 + lx * (1 + 0.25 * t) + 0.16 * t * Math.sin(t * 6 + i * 1.7); this.nev.poe(x, 0.42 + alt * t, z0 + 0.25 * r[3] + 0.18 * t, 0.75 + 1.25 * t, k * 0.17 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.8 * (1 - 0.35 * t), r[3]); }
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 - 0.5; this.nev.poe(x0 + u * larg * 1.05, 0.40 + 0.03 * Math.sin(g * 0.05 + i), z0 + 0.10, 0.95, k * 0.30, 0.1 * i); }
  }
  heroi(g: number, k: number, o: { x?: number; z?: number; yaw?: number; verm?: number; afunda?: number } = {}) {
    this.trav.g.visible = this.lencol.visible = this.cabo.g.visible = this.quarto.m.visible = true; this.fundo.m.visible = false; const x = o.x ?? HER.px, z = o.z ?? HER.pz, yaw = o.yaw ?? HER.yaw; this.poeCel(x, 0, z, yaw);
    this.trav.u.uAfunda.value = (o.afunda ?? 1) * (0.05 + 0.13 * (pulso(g, 50, 16, 46) + pulso(g, -70, 18, 50))) + 0.012 * Math.sin((g / TOTAL) * 2 * Math.PI * 14);
    const px = x + 2.05 * Math.sin(yaw), pz = z + 2.05; this.cabo.poe(this.cel.g, this.noLencol([[px + 0.42, pz + 1.0], [px + 0.95, pz + 1.7], [px + 1.7, pz + 2.2], [px + 2.6, pz + 2.45], [px + 3.6, pz + 2.6], [px + 5, pz + 2.6], [px + 7, pz + 2.5]]));
    this.baforada(g, k); const vm = o.verm ?? 0; G.uLoc.value.set(0.05, 0.42, 2.92, 0.95); G.uLocCor.value.copy(lin(COR.laranja)).lerp(lin(COR.vermelho), vm).multiplyScalar(4.6 * k);
  }
  /** corte lateral da cama (plano x = 0) */
  noLencol(p: [number, number][]): V3[] { return p.map(([x, z]) => [x, alturaLencol(x, z) + 0.075, z] as V3); }
  corte(g: number, preso: number, verm: number, calorCel: number) {
    CORTE.value = 0; this.travL.g.visible = this.lencol.visible = this.face.visible = this.calor.visible = this.colchao.visible = this.cabo.g.visible = this.corteCel.visible = this.quarto.m.visible = true; this.fundo.m.visible = false; this.poeCel(0, 0, LAT.pz, 0, false, EY); this.cel.u.uCalor.value = calorCel; this.cel.u.uVerm.value = verm; this.preso.uPreso.value = preso; this.preso.uVerm.value = verm;
    this.cabo.poe(this.cel.g, [[-0.05, 0.10, 5.4], [-0.1, 0.08, 6.4], [-0.2, 0.08, 8.0], [-0.3, 0.08, 11]]); G.uLoc.value.set(0.35, 0.75, 1.6, 1.15); G.uLocCor.value.copy(lin(COR.laranja)).lerp(lin(COR.vermelho), verm).multiplyScalar(1.5 * preso); void g;
  }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.06; cam.far = 90; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1500 ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; this.quarto.m.visible = false; this.fundo.m.visible = true; this.corteCel.visible = false; this.nev.zera(); this.verm.zera(); CORTE.value = 99;
    const U = this.cel.u; U.uTransp.value = 0; U.uCarga.value = 0; U.uCalor.value = 0; U.uVerm.value = 0; U.uLed.value = 0.85 + 0.15 * Math.sin((g / 60) * 2 * Math.PI) - 0.75 * pulso(g, 112, 6, 14); this.cabo.u.uFluxo.value = 0; this.cabo.u.uAnda.value = g / 40; this.lencol.position.x = 0; this.trav.u.uAfunda.value = 0.05;
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u, Q = this.quarto.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.78, 0.98); FU.uHalo.value.set(0.35, 0.72, 0.9, 1); Q.uFase.value = (g / TOTAL) * 2; Q.uK.value = 0.92 + 0.40 * lz; Q.uAba.value = 0.50 + 0.10 * lz; Q.uD.value.set((c.az + 7) * 0.0085, (27 - c.el) * 0.0125);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.90, 0, -0.42).normalize(); const faixa = (larg: number, amp: number, forca: number) => G.uFx.value.set(fx * amp + dir.dot(v3(...c.alvo)), larg, fk * forca); G.uFxCor.value.setRGB(0.95, 0.98, 1.10); faixa(0.85, 3.8, 0.42);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.42, ao: 0.34, centro: v3(0, 0.4, 1.6), raio: 6.0 }; let ond = 0, ondP = v3(0.1, 1.7, 2.7), ondR = 1.6;
    // calor do gancho: sobe a partir de 27, repete a mesma curva antes do quadro 0
    const kCalor = (q: number) => 0.80 + 0.55 * pulso(q, 24, 14, 62) + 0.25 * pulso(q, 82, 12, 44) + 0.45 * pulso(q, -128, 16, 56) + 0.10 * Math.sin((q / 60) * Math.PI);
    if (P === "S01" || P === "S09") { this.clima(QUARTO, lz); this.heroi(g, kCalor(g)); ond = 2.6 + 3.2 * pulso(g, 80, 16, 60) + 1.6 * pulso(g, -40, 14, 50); }
    if (P === "S01B") {
      this.clima(QUARTO, lz); const some = smooth(190, 222, f) * (1 - smooth(278, 296, f)); this.heroi(f, kCalor(f) * (1 - 0.55 * some) + 0.75 * smooth(280, 296, f), {}); ond = 2;
      // anéis: três levas que nascem no celular, abrem e sobem; no X eles se desfazem
      const des = EASE_CAM(clamp((f - 272) / 24)); this.aneis.g.visible = true; this.aneis.l.forEach((a, i) => { const t0 = i < 3 ? 158 + 9 * i : i < 6 ? 186 + 9 * (i - 3) : 217 + 9 * (i - 6); const t = clamp((f - t0) / 74); const e = 1 - (1 - t) ** 2.0; a.m.visible = t > 0 && t < 1 && des < 1; const s = lerp(0.10, i >= 6 ? 3.1 : 2.6, e) * (1 + 0.22 * des); a.m.scale.set(s, 1.6 + 0.5 * e, s); a.m.position.set(0.18, 0.35 + 1.55 * e + 0.25 * des, 3.55 - 0.35 * e); a.m.rotation.set(0.30 + 0.05 * Math.sin(f * 0.05 + i), 0, 0.05 * Math.sin(f * 0.04 + i)); a.u.uA.value = smooth(0, 0.12, t) * (1 - smooth(0.62, 1, t)) * (1 - des) * (i >= 6 ? 1 : 0.85); });
      this.xis.g.visible = f >= 264; const sx = EASE_OBJ(clamp((f - 292) / 15)); this.xis.g.position.set(0.18, 1.85, 4.1); this.xis.g.quaternion.copy(cam.quaternion); this.xis.g.rotateZ(0.03 * Math.sin(f * 0.07)); this.xis.g.scale.setScalar(0.72 * (1 - sx) + 1e-4); this.xis.poe(EASE_OBJ(clamp((f - 264) / 12)), EASE_OBJ(clamp((f - 271) / 12)));
    }
    if (P === "S02") {
      this.clima(QUARTO, lz); this.trav.g.visible = this.lencol.visible = this.cabo.g.visible = this.quarto.m.visible = true; this.fundo.m.visible = false; this.poeCel(0, 0, 3.42, 0.05, true); this.cabo.poe(this.cel.g, this.noLencol([[0.25, 6.5], [0.6, 7.2], [1.3, 7.8], [2.4, 8.2], [5, 8.4]]));
      this.cabo.u.uFluxo.value = smooth(333, 356, f); U.uTransp.value = EASE_CAM(clamp((f - 340) / 34)); U.uCarga.value = EASE_CAM(clamp((f - 388) / 34)); const kc = 0.46 * EASE_OBJ(clamp((f - 422) / 26)) + 0.54 * EASE_CAM(clamp((f - 446) / 26)); U.uCalor.value = kc; G.uLoc.value.set(0, 0.55, 3.8, 0.8); G.uLocCor.value.copy(lin(COR.laranja)).multiplyScalar(0.8 * kc); this.baforada(f, 0.3 * smooth(400, 440, f), 0, 2.8, 1.8, 1.0); img.centro.set(0, 0.3, 3.2); img.raio = 4.6; img.ao = 0.22;
    }
    if (P === "S03" || P === "S05") {
      this.clima(MACRO, lz); const B = this.bat; B.g.visible = true; const s5 = P === "S05"; const abre = s5 ? 1 : EASE_CAM(clamp((f - 496) / 26)); B.poe(abre); B.tp.position.z = 10; (B.tp.material as THREE.ShaderMaterial).uniforms.uK.value = s5 ? 0 : 1 - smooth(488, 503, f); B.tp.visible = !s5 && f < 503;
      B.u.uQ.value = s5 ? 0.95 - 0.60 * smooth(771, 872, f) + 0.12 * Math.sin(f * 0.09) : 0.10 * smooth(480, 500, f) + 0.45 * EASE_OBJ(clamp((f - 525) / 22)) + 0.55 * EASE_CAM(clamp((f - 550) / 26)); B.u.uR.value = s5 ? 1.55 : 0.35 + 0.35 * EASE_OBJ(clamp((f - 525) / 22)) + 1.05 * EASE_CAM(clamp((f - 550) / 30)); B.u.uDesb.value = s5 ? 0.06 + 0.46 * EASE_CAM(clamp((f - 768) / 40)) + 0.48 * EASE_CAM(clamp((f - 856) / 26)) : 0; B.u.uBri.value = lz; img.centro.set(0, 0, 0); img.raio = 6.2; img.ao = 0.42; dir.set(0.80, 0.6, 0).normalize(); faixa(1.0, 4.2, 0.62); FU.uHalo.value.set(0.5, 0.6, 0.85, 1);
      const R = rng(55), kn = s5 ? 0.55 + 0.45 * smooth(738, 760, f) : 0.55 * smooth(550, 585, f); for (let i = 0; i < 64; i++) { const r = [R(), R(), R(), R()]; const per = 120 + 70 * r[0]; const t = (((f / per + r[1]) % 1) + 1) % 1; const lado = i % 2 ? 1 : -1; const x = s5 ? lado * (1.35 + 0.8 * r[2]) + 0.2 * Math.sin(t * 5 + i) : (r[2] - 0.5) * 3.2; this.nev.poe(x, -2.7 + 5.6 * t, (s5 ? 0.6 : 1.3) + 0.9 * r[3], 1.7 + 1.0 * t, kn * 0.13 * Math.sin(Math.PI * t), r[3]); }
      if (!s5) { this.ondas.m.visible = f >= 572; this.ondas.m.position.set(-0.1, 0.55, 1.75); this.ondas.u.uE.value = 1.25 * EASE_OBJ(clamp((f - 574) / 24)); this.ondas.u.uA.value = 1; this.ondas.u.uT.value = f / 60; ond = 2.5 * smooth(555, 585, f); ondP = v3(0, 1, 1); ondR = 2; }
      else { const e = EASE_OBJ(clamp((f - 797) / 20)); this.med.g.visible = f >= 797; this.med.g.position.set(lerp(6.2, 2.42, e), 0.55 + 0.03 * Math.sin(f * 0.05), 1.35); this.med.g.rotation.set(0.04, -0.26 + 0.8 * (1 - e) + 0.03 * Math.sin(f * 0.04), 0); this.med.g.scale.setScalar(0.80 * (0.6 + 0.4 * e)); const q = EASE_CAM(clamp((f - 828) / 22)); this.med.nivel(0.94 - 0.36 * q - 0.10 * smooth(858, 884, f) + 0.006 * Math.sin(f * 0.1)); this.med.u.uP.value = pulso(f, 828, 9, 24); ond = 2.2; ondP = v3(0, 1, 1); ondR = 2.4; }
    }
    if (P === "S04") {
      this.clima(LADO, lz); const pr = 0.40 + 0.34 * EASE_CAM(clamp((f - 646) / 24)) + 0.42 * EASE_CAM(clamp((f - 678) / 22)); this.corte(f, pr, 0, 0.8); this.setas.forEach((s, i) => { const q = (f - 646 - 6 * i) / 40; const t = q <= 0 ? 0 : q % 1; s.g.position.set(0.16, 0.38, 0.62 + 0.44 * i); s.poe(EASE_CAM(clamp(t / 0.62)) * 1.0, q <= 0 ? 0 : 1 - smooth(0.74, 1, t)); }); ond = 1.6; ondP = v3(0, 0.8, 1.6); ondR = 1.5;
    }
    if (P === "S06") {
      const vm = EASE_CAM(clamp((f - 946) / 26)); this.clima(LADO, lz); this.corte(f, 0.90 + 0.45 * smooth(918, 940, f) + 0.08 * Math.sin(f * 0.12), vm, 0.9); const nasce = Math.min(1.08, mola(f, 974, 26, 0.6)), lam = smooth(1004, 1022, f); this.poeChama(f, nasce * (1.45 + 0.25 * lam), v3(0.10, 0.38, 2.84), -0.10 - 0.24 * lam, Math.PI / 2, nasce);
      ond = 2 + 2 * nasce; ondP = v3(0, 1.4, 2.6); ondR = 1.5; if (nasce > 0.02) { G.uLoc.value.set(0.45, 1.0 - 0.1 * lam, 2.75, 1.0 + 0.15 * lam); G.uLocCor.value.copy(lin(COR.vermelho)).lerp(lin(COR.laranja), 0.35).multiplyScalar(1.4 + 2.2 * Math.min(1, nasce)); }
    }
    if (P === "S07" || P === "S07B") {
      this.clima(QUARTO, lz); const s = EASE_CAM(clamp((f - 1072) / 58)); const k = (1 - smooth(1112, 1150, f)) * 1.15; const vm = 1 - smooth(1090, 1118, f); this.heroi(f, k, { x: lerp(HER.px, -0.95, s), z: lerp(HER.pz, 4.80, s), yaw: lerp(HER.yaw, 0.10, s), verm: vm, afunda: 1 - s });
      const ch = 1 - EASE_CAM(clamp((f - 1092) / 24)); if (ch > 0.01) { this.poeChama(f, 1.15 * ch, v3(0.42, 0.24, 2.98), -0.16, 0, ch); if (vm > 0) { G.uLoc.value.set(0.30, lerp(0.40, 0.75, ch), 2.95, 0.95 + 0.1 * ch); } } ond = 2.5 * k; for (let i = 0; i < 12; i++) this.verm.poe(-0.8 + 0.15 * i, 0.42, 2.92, 0.95, 0.24 * vm * k, i * 0.09);
      const e = EASE_OBJ(clamp((f - 1139) / 30)); const C = this.cartao.g; C.visible = f >= 1139; const pul = pulso(f, 1268, 8, 18); C.position.set(lerp(6.4, 1.12, e), 1.36 + 0.03 * Math.sin(f * 0.05), lerp(3.5, 3.35, e)); C.rotation.set(-0.20, -0.20 - 0.55 * (1 - e) + 0.02 * Math.sin(f * 0.045), 0.015); C.scale.setScalar(0.80 * (1 + 0.07 * pul) * (0.7 + 0.3 * e)); this.xCar.poe(EASE_OBJ(clamp((f - 1210) / 14)), EASE_OBJ(clamp((f - 1218) / 14)));
    }
    if (P === "S08") {
      this.clima(QUARTO, lz); this.trav.g.visible = this.lencol.visible = this.mesa.visible = this.cabo.g.visible = this.quarto.m.visible = true; this.fundo.m.visible = false; this.lencol.position.x = -5.05; this.trav.g.position.set(-1.0, 0, -0.6); this.poeCel(MESA.x, MESA.y, MESA.z + 0.1, 0.62); this.cabo.poe(this.cel.g, [[8.75, 0.22, 2.35], [9.18, 0.17, 2.0], [9.38, -0.35, 1.7], [9.42, -2.0, 1.5], [9.45, -5, 1.4]]);
      U.uLed.value = 0.9 + 0.5 * pulso(f, 1374, 9, 24) - 0.75 * pulso(f, 1470, 6, 12); this.ar.g.visible = f >= 1340; this.ar.l.forEach((a, i) => { const t0 = i === 4 ? 1460 : 1342 + 8 * i; a.u.uK.value = (i === 4 ? 1 : 0.85) * EASE_OBJ(clamp((f - t0) / 24)) * (1 + 0.35 * pulso(f, 1435, 9, 26)); a.u.uAnda.value = i * 0.31 + ((f - 1340) / 60) * (0.62 + 0.09 * i); a.m.visible = f >= t0; }); img.centro.set(6.2, 0, 0.4); img.raio = 6.4; faixa(0.9, 4, 0.42); G.uKeyDir.value.set(0.35, 0.72, 0.40).normalize();
    }
    if (P !== "S08") this.trav.g.position.set(0, 0, 0);
    this.nev.sobe(H); this.verm.sobe(H); const p = ondP.clone().project(cam); this.on.uOn.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, ((ondR / (0.2597 * c.d)) * 0.62), (ondR / (0.4617 * c.d)) * 0.80); this.on.uOnK.value = (ond * H) / 1920; this.on.uOnT.value = g / 60; return img;
  }
  poeChama(f: number, e: number, p: THREE.Vector3, incl: number, giro: number, k: number) { const C = this.chama; C.g.visible = e > 0.01; C.g.position.copy(p); C.g.rotation.set(incl, 0, 0); C.g.children.forEach((m) => { m.rotation.y = giro; }); C.g.scale.setScalar(Math.max(0.001, e)); C.u.uT.value = f / 60; C.u.uK.value = clamp(k * 1.4); for (let i = 0; i < 5; i++) this.verm.poe(p.x + 0.05, p.y + e * (0.25 + 0.18 * i), p.z + incl * 0.2 * i, e * (1.5 - 0.15 * i), 0.12 * clamp(k), 0.2 * i); }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) { this.img = new Imagem(tam.x, tam.y); this.on = ligaOndulacao(this.img); }
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => new Mundo(), []); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
