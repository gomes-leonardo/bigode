// Cena 3D do Short "dormir-porta-fechada": quarto à noite, ar preso, gás carbônico, maquete dos dois quartos, onda do sono, corte lateral com
// o corredor e a porta-escudo, tudo num ThreeCanvas só; cada quadro é recalculado a partir do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { Fios } from "../../../kit/arrancar-cilios/malha";
import { COR, LUA, lin, mix, solido } from "../../../kit/dormir-porta-fechada/base";
import { criaQuarto } from "../../../kit/dormir-porta-fechada/quarto";
import { Caminho, Fitas, Fumo, type P3 } from "../../../kit/dormir-porta-fechada/ar";
import { MQ, criaCorte, criaMaquete } from "../../../kit/dormir-porta-fechada/maquete";
import { EASE_CAM, EASE_OBJ, TOTAL, camera, clamp, faixaBat, luzBat, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const NOITE: Clima = { key: c3(0.74, 0.74, 0.84), ceu: c3(0.16, 0.21, 0.35), chao: c3(0.05, 0.06, 0.13), fre: c3(0.17, 0.20, 0.33), rim: c3(0.30, 0.50, 1.0), a: lin("#0B1226"), b: lin("#2A4180"), kd: [-0.42, 0.62, 0.66], fd: [0.55, 0.25, 0.80], rd: [-0.6, 0.5, -0.6] };
const ESTUDIO: Clima = { ...NOITE, key: c3(0.92, 0.88, 0.90), fre: c3(0.22, 0.25, 0.38), ceu: c3(0.20, 0.25, 0.39), b: lin("#35509A") };
const LADO: Clima = { ...ESTUDIO, key: c3(0.70, 0.70, 0.80), kd: [0.70, 0.62, 0.30], fd: [0.85, 0.1, 0.2], rd: [-0.5, 0.6, 0.4] };
const PI2 = Math.PI * 2;

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 80); img?: Imagem; fundo = criaFundo();
  Q = criaQuarto(); M = criaMaquete(); C = criaCorte();
  ar = new Fitas(26, COR.ar, 72, 7, 32); calor = new Fitas(14, COR.laranja, 40, 7, 31);
  gas = new Fumo(170, COR.gas, false, 26, "#B2C8BA"); fum = new Fumo(230, COR.fumaca, false, 27, "#7E8697"); luz = new Fumo(60, "#FFFFFF", true, 34); fogo = new Fumo(30, COR.laranja, true, 24, "#FFC27A"); menta = new Fumo(60, COR.menta, true, 34);
  uOn = { uCorte: { value: 1 }, uBr: { value: 1 } }; onda: Fios; poe: { x: number; y: number; z: number; r: number[] }[] = [];
  bate: { c: Caminho; tc: number; p: P3; r: number[] }[] = []; lacos: Caminho[]; redemo: Caminho[]; calmo: Caminho[];
  constructor() {
    this.onda = new Fios(3, 300, 14, solido({ cor: COR.menta, k: 0.7, rug: 0.3, esp: 0.6, unis: this.uOn, decl: "uniform float uCorte,uBr;", extra: "if(vUv.x>uCorte)discard;float fk=vUv.y<.5?1.:.42;cor*=fk;em+=uCor*(.95+.35*sin(vUv.x*40.-uT*6.))*uBr*fk;" }), false);
    const R = rng(11); const ct: [number, number, number][] = [[-0.22, 1.42, 1], [0.24, 1.72, -1], [0.10, 0.78, 1], [-0.30, 0.52, -1], [0.30, 1.18, 1], [-0.10, 1.90, 1], [-0.32, 1.08, -1], [0.16, 0.36, 1], [0.02, 1.30, -1], [0.33, 1.52, 1]];
    for (const [x, y, s] of ct) { const r = [R(), R(), R(), R()]; const e = s * (0.55 + 0.35 * r[0]); const c = new Caminho([[x - s * (0.55 + 0.5 * r[1]), y + 0.5 * (r[2] - 0.5), 3.4], [x - s * (0.42 + 0.35 * r[1]), y + 0.35 * (r[3] - 0.3), 1.9], [x - s * 0.22, y - 0.06, 0.75], [x - s * 0.03, y, 0.14], [x + s * 0.14, y + 0.10, 0.13], [x + s * 0.28, y + 0.22, 0.42], [x + s * 0.16, y + 0.34, 0.80], [x - s * 0.02, y + 0.24, 0.78], [x + e * 0.45, y + 0.02, 0.90], [x + e, y + 0.10 * (r[0] - 0.5), 1.8], [x + e * 1.3, y + 0.2 * (r[2] - 0.5), 3.4]]); let tc = 0, m = 9; for (let i = 0; i <= c.n; i++) if (c.p[i * 3 + 2] < m) { m = c.p[i * 3 + 2]; tc = i / c.n; } this.bate.push({ c, tc, p: [c.p[Math.round(tc * c.n) * 3], c.p[Math.round(tc * c.n) * 3 + 1], 0], r }); }
    this.lacos = [new Caminho([[0.0, 0.10, 0.16], [0.42, 0.42, 0.5], [0.72, 1.25, 1.0], [0.30, 2.05, 1.3], [-0.60, 2.25, 0.8], [-1.32, 1.75, 0.20], [-1.55, 1.30, 0.26], [-1.60, 1.05, 0.95], [-0.90, 1.0, 1.5], [-0.30, 0.75, 1.1], [-0.22, 0.25, 0.45]], true), new Caminho([[-1.35, 1.40, 0.18], [-1.75, 1.75, 0.7], [-1.80, 1.9, 1.8], [-0.9, 1.95, 2.3], [0.35, 1.7, 1.9], [0.62, 1.3, 0.9], [0.10, 1.25, 0.16], [-0.35, 1.45, 0.30], [-0.85, 1.65, 0.75]], true), new Caminho([[0.05, 0.07, 0.15], [-0.40, 0.18, 0.45], [-0.30, 0.55, 0.85], [0.35, 0.90, 1.4], [0.75, 0.75, 1.7], [0.68, 0.35, 1.0], [0.36, 0.12, 0.42]], true)];
    const re = (h: number, r: number, f: number): Caminho => new Caminho(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * PI2 + f; return [-0.98 + r * Math.cos(a), h + 0.10 * Math.sin(a * 2 + f), 1.72 + r * 0.66 * Math.sin(a)] as P3; }), true); this.redemo = [re(1.05, 0.62, 0), re(1.35, 0.82, 1.4), re(1.68, 0.58, 2.9), re(1.98, 0.86, 4.2)]; this.calmo = [re(1.18, 0.90, 0.6), re(1.55, 1.0, 2.2), re(1.95, 0.75, 3.7), new Caminho([[-0.1, 1.2, 0.35], [0.45, 1.6, 0.6], [0.6, 1.9, 1.3], [-0.3, 2.05, 1.7], [-1.2, 1.7, 1.1], [-1.1, 1.3, 0.55], [-0.6, 1.05, 0.5]], true)];
    const S = rng(5); for (let i = 0; i < 26; i++) this.poe.push({ x: S(), y: S(), z: S(), r: [S(), S()] });
    this.cena.add(this.fundo.m, this.Q.g, this.M.g, this.C.g, this.ar.m, this.calor.m, this.gas.m, this.fum.m, this.luz.m, this.fogo.m, this.menta.m, this.onda.m);
  }
  clima(a: Clima, lz: number) { const k = lz; G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.24 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.20 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.30 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.5 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.3 * k); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = 0.12; cam.far = 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position); void H;
    const g = f >= 1393 ? f - TOTAL : f; G.uT.value = g / 60; const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.04; FU.uBokCor.value.setRGB(0.5, 0.68, 0.98); FU.uHalo.value.set(0.5, 0.55, 0.85, 1);
    for (const o of [this.ar, this.calor, this.gas, this.fum, this.luz, this.fogo, this.menta]) o.zera(); const q = P !== "S04" && P !== "S05" && P !== "S08"; this.Q.g.visible = q; this.M.g.visible = P === "S04" || P === "S05"; this.C.g.visible = P === "S08"; this.onda.m.visible = P === "S06";
    const A = this.Q.aura; A.uBaixo.value = A.uLado.value = A.uEsc.value = A.uFilme.value = 0; A.uSobe.value = 0; A.uVarre.value.set(-9, 0); for (const r of A.uRip.value) r.set(0, 0, 0, 0); this.Q.derr.uK.value = 0; this.Q.uF.uFogo.value = 0; LUA.uLua.value = 1.15 + 0.35 * lz + 0.06 * Math.sin((g / TOTAL) * PI2 * 6);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.90, 0.38, -0.20).normalize(); const faixa = (larg: number, amp: number, k: number) => G.uFx.value.set(fx * amp + dir.dot(v3(...c.alvo)), larg, fk * k); G.uFxCor.value.setRGB(0.62, 0.80, 1.25); faixa(0.42, 1.6, 0.62);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.12, vinh: 0.42, ao: 0.16, centro: v3(-0.5, 0.9, 1.0), raio: 2.7 };
    this.clima(NOITE, lz); this.Q.cama.u.uResp.value = 0.5 + 0.5 * Math.sin((g / 90) * PI2);
    if (q) this.poeira(g);
    if (P === "S01" || P === "S10") this.gancho(g);
    if (P === "S02") this.preso(f);
    if (P === "S03") this.respira(f);
    if (P === "S04" || P === "S05") { this.maquete(f, lz, img); faixa(0.8, 3.0, 0.62); }
    if (P === "S06") this.sono(f);
    if (P === "S07") this.incendio(f);
    if (P === "S08") { this.corte(f, lz, img); dir.set(-0.15, 0.35, -0.92).normalize(); faixa(0.5, 2.0, 0.55); }
    if (P === "S09") this.escudo(f);
    for (const o of [this.gas, this.fum, this.luz, this.fogo, this.menta]) o.sobe(cam); this.ar.sobe(); this.calor.sobe(); return img;
  }
  poeira(g: number) { const w = (g / TOTAL) * PI2; this.poe.forEach((p, i) => { const a = 3 + (i % 5); this.luz.poe(mix(-1.9, 0.9, p.x) + 0.10 * Math.sin(w * a + p.r[0] * 6), mix(0.5, 2.5, p.y) + 0.12 * Math.cos(w * a + p.r[1] * 6), mix(0.4, 2.7, p.z), 0.009 + 0.008 * p.r[0], 0.26 * (0.6 + 0.4 * Math.sin(w * (a + 4) + p.r[1] * 6)), 0); }); }
  /** fita que anda num laço fechado */
  laco(c: Caminho, fase: number, len: number, larg: number, k: number, sem: number, gira = 0.6) { if (k <= 0.004) return; this.ar.poe(this.cam.position, (t, o) => c.em(t, o), fase - len, fase, (t) => larg * (0.25 + 0.75 * Math.sin(Math.PI * clamp(t)) ** 0.6), (t) => k * smooth(0, 0.22, t) * smooth(1, 0.86, t), sem, gira); }
  /** fitas batendo na porta e voltando; g = quadro contado do quadro 0 (negativo antes do loop); período de 170 quadros (9 ciclos no vídeo) */
  gancho(g: number) {
    const N = this.bate.length, A = this.Q.aura; let r = 0; const jo = 0.30, LEN = 0.30; const ex = pulso(g, 28, 10, 40) + pulso(g, 92, 10, 40) + pulso(g, -72, 10, 40);
    this.bate.forEach((b, i) => { const u = g / 170 + (i * 0.6180339) % 1 + 0.06; const ph = u - Math.floor(u); const s1 = ph * (1 + LEN), s0 = s1 - LEN; this.ar.poe(this.cam.position, (t, o) => { b.c.em(t, o); if (o[2] < 0.10) o[2] = 0.10; }, s0, s1, (t) => (0.085 + 0.045 * b.r[0]) * (0.25 + 0.75 * Math.sin(Math.PI * clamp(t)) ** 0.6), (t, s) => (0.92 + 0.25 * ex) * smooth(0, 0.25, t) * smooth(1, 0.84, t) * smooth(0.02, 0.14, s) * smooth(0.98, 0.84, s), b.r[1], 0.55);
      const id = (s1 - b.tc) / (1 + LEN) * 170 / 44; if (id > 0 && id < 1 && r < 6) A.uRip.value[r++].set(b.p[0], b.p[1], 0.05 + 0.40 * EASE_OBJ(id) * 0.9, Math.sin(Math.PI * Math.min(1, id * 1.0)) ** 0.8 * (1 - id) * 1.25); }); void jo; void N;
    const p = clamp((g - 58) / 58); A.uVarre.value.set(mix(-0.6, 2.9, p), Math.sin(Math.PI * p) ** 0.6 * 1.15); if (g < 0) { const w = clamp((g + 108) / 52); A.uVarre.value.set(mix(-0.6, 2.9, w), Math.sin(Math.PI * w) ** 0.6 * 0.9); }
    G.uLoc.value.set(0.35, 1.55, 1.25, 1.1); G.uLocCor.value.setRGB(0.30, 0.34, 0.46).multiplyScalar(1 + 0.45 * ex);
  }
  preso(f: number) {
    const t = (f - 140) / 60; const k = 0.95; for (let i = 0; i < 4; i++) this.laco(this.lacos[0], 0.10 + t * 0.30 + i * 0.25, 0.17, 0.12, k, i * 0.23, 0.7); for (let i = 0; i < 4; i++) this.laco(this.lacos[1], 0.62 + t * 0.27 + i * 0.25, 0.17, 0.13, k, 0.1 + i * 0.21, 0.7); for (let i = 0; i < 3; i++) this.laco(this.lacos[2], 0.35 + t * 0.34 + i * 0.333, 0.24, 0.085, k * EASE_OBJ(clamp((f - 196 - i * 4) / 20)), 0.05 + i * 0.31, 0.6);
    this.redemo.forEach((c, i) => { const e = EASE_OBJ(clamp((f - 236 - i * 5) / 24)); this.laco(c, 0.2 + t * 0.42 + i * 0.3, 0.42 * e + 0.02, 0.12 * e, e, 0.4 + i * 0.17, 0.5); this.laco(c, 0.7 + t * 0.42 + i * 0.3, 0.36 * e + 0.02, 0.10 * e, e * 0.9, 0.2 + i * 0.13, 0.5); });
    const A = this.Q.aura; A.uRip.value[0].set(0.05, 0.12, 0.05 + 0.4 * clamp((f - 209) / 40), 1.1 * pulso(f, 207, 9, 32)); A.uVarre.value.set(mix(-0.5, 2.9, clamp((f - 160) / 50)), 0.7 * pulso(f, 160, 18, 32)); G.uLoc.value.set(-1.35, 1.5, 0.45, 0.6); G.uLocCor.value.setRGB(0.5, 0.75, 1.2).multiplyScalar(0.30 + 0.9 * pulso(f, 174, 9, 34)); this.luz.poe(-1.35, 1.52, 0.2, 0.75, 0.10 + 0.24 * pulso(f, 174, 9, 34), 0, 0); if (f > 238) G.uLoc.value.set(-1.0, 1.35, 1.6, 0.9);
  }
  /** nuvem de gás carbônico nascida perto do travesseiro no quadro b */
  nuvem(f: number, b: number, r: number[], desce: number, k = 1) {
    const a = (f - b) / 60; if (a <= 0) return; const xt = mix(-2.0, 0.55, r[0]), zt = mix(0.45, 2.35, r[1]), yt = 2.50 - 0.42 * r[2] - desce * (0.12 + 0.62 * r[3]); const e = 1 - Math.exp(-a * 1.25), h = smooth(0.15, 2.0, a); const w = f / 60 + r[2] * 9;
    this.gas.poe(mix(-1.74 + 0.16 * (r[3] - 0.5), xt, h) + 0.05 * Math.sin(w * 1.1), mix(0.94, yt, e) + 0.03 * Math.sin(w * 1.4), mix(2.02, zt, h) + 0.04 * Math.cos(w), (0.07 + (0.20 + 0.16 * r[3]) * (1 - Math.exp(-a * 1.6))) * (0.3 + 0.7 * smooth(0, 0.35, a)), k * (0.62 + 0.22 * r[1]) * smooth(0, 0.22, a), r[0], r[1]);
  }
  camada(f: number, desce: number, k = 1) { const R = rng(71); const lote: [number, number, number][] = [[150, 100, 16], [318, 26, 16], [354, 26, 20], [390, 26, 26], [424, 26, 34], [452, 26, 22]]; for (const [b, d, n] of lote) for (let i = 0; i < n; i++) this.nuvem(f, b + (d * i) / n, [R(), R(), R(), R()], desce, k); }
  respira(f: number) {
    this.Q.cama.u.uResp.value = f < 285 ? 0.12 : 0.12 + 0.88 * (0.5 - 0.5 * Math.cos(((f - 285) / 68) * PI2)); this.camada(f, 0.75 * smooth(422, 484, f)); const k = pulso(f, 318, 9, 26) + pulso(f, 354, 9, 26) + pulso(f, 390, 9, 26) * 0.8; G.uLoc.value.set(-1.7, 1.15, 2.1, 0.6); G.uLocCor.value.copy(lin("#C6E0D2")).multiplyScalar(0.18 + 0.55 * k); this.gas.u.uLz.value = 1.0 + 0.22 * pulso(f, 424, 10, 40);
    this.laco(this.calmo[2], f / 420, 0.22, 0.07, 0.5, 0.3); this.laco(this.calmo[1], 0.4 + f / 460, 0.22, 0.07, 0.45, 0.7);
  }
  maquete(f: number, lz: number, img: OpImagem) {
    this.clima(ESTUDIO, lz); const [a, b] = this.M.q; img.centro.set(0, 1.1, 0); img.raio = 3.2; img.ao = 0.14; const ab = EASE_CAM(clamp((f - 528) / 40)); b.porta.eixo.rotation.y = -(1.05 + 0.65 * ab); b.uC.uK.value = 0.45 + 0.75 * smooth(541, 556, f) + 0.35 * pulso(f, 702, 10, 40); a.uC.uK.value = 0;
    a.cama.u.uResp.value = b.cama.u.uResp.value = 0.5 + 0.5 * Math.sin((f / 90) * PI2); const ac = 0.10 + 0.90 * smooth(572, 584, f); const s = f / 60;
    const su = 0.70 * EASE_CAM(clamp((f - 606) / 84)) + 0.02 * EASE_OBJ(clamp((f - 672) / 20)); a.med.u.uN.value = 0.24 + su + 0.006 * Math.sin(s * 5); a.med.u.uAm.value = smooth(628, 682, f); a.med.u.uAc.value = ac * (1 + 0.45 * pulso(f, 672, 9, 34)); b.med.u.uN.value = 0.24 - 0.09 * EASE_CAM(clamp((f - 690) / 40)) + 0.006 * Math.sin(s * 5 + 1); b.med.u.uAc.value = ac * (1 + 0.55 * pulso(f, 702, 9, 34)); a.med.poe(); b.med.poe();
    const xa = -MQ.xc, xb = MQ.xc, R = rng(37); const cl = 0.30 + 0.70 * EASE_CAM(clamp((f - 612) / 56)); // nuvens do quarto fechado: nascem no pé e se juntam
    for (let i = 0; i < 84; i++) { const r = [R(), R(), R(), R()]; const en = smooth(i / 84 - 0.10, i / 84 + 0.06, cl); const y = mix(0.75, 2.22, r[1] ** 0.6); this.gas.poe(xa + mix(-0.78, 0.72, r[0]) + 0.04 * Math.sin(s * 1.2 + i), y - 0.25 * (1 - en) + 0.03 * Math.sin(s * 1.5 + i * 2), mix(-0.62, 0.42, r[2]), (0.13 + 0.13 * r[3]) * (0.35 + 0.65 * en), 0.72 * en, r[0], r[1]); }
    const sai = 0.35 + 0.65 * smooth(696, 716, f); for (let i = 0; i < 40; i++) { const r = [R(), R(), R(), R()]; const u = f / 150 + i / 40; const t = u - Math.floor(u); const k = smooth(0, 0.14, t) * smooth(1, 0.80, t); const x = mix(mix(-0.55, 0.65, r[0]), -0.22 + 0.25 * (r[0] - 0.5), smooth(0.15, 0.70, t)), z = mix(mix(-0.2, 0.45, r[2]), -1.38, smooth(0.25, 1.0, t)), y = mix(0.95 + 0.9 * r[1], 1.15 + 0.45 * (r[1] - 0.5), smooth(0.2, 0.7, t)); const some = smooth(730, 690, f) * 0.5 + 0.5; this.gas.poe(xb + x, y, z, 0.10 + 0.08 * r[3], 0.50 * k * (i % 2 ? some : 1) * (0.7 + 0.3 * sai), r[0], r[1]); }
    // contorno de luz da porta fechada e fitas limpas entrando pela porta aberta
    const e = MQ.esc, ct = pulso(f, 514, 10, 60) + 0.35 * smooth(520, 540, f); const pz = -MQ.d / 2 + 0.06, lx = xa - 0.22; for (let i = 0; i < 26; i++) { const t = i / 25 * 3; const x = t < 1 ? -0.62 : t < 2 ? -0.62 + 1.24 * (t - 1) : 0.62, y = t < 1 ? 2.2 * t : t < 2 ? 2.2 : 2.2 * (3 - t); this.luz.poe(lx + x * e, 0.03 + y * e, pz, 0.12, 0.20 * ct, 0); }
    const li = EASE_OBJ(clamp((f - 545) / 26)); this.arE = this.arE ?? new Caminho([[MQ.xc - 0.22, 1.1, -1.45], [MQ.xc - 0.20, 1.2, -0.85], [MQ.xc + 0.1, 1.45, -0.2], [MQ.xc + 0.6, 1.6, 0.25], [MQ.xc + 0.55, 1.2, 0.5], [MQ.xc + 0.05, 0.95, 0.35], [MQ.xc - 0.25, 1.05, -0.35], [MQ.xc - 0.34, 1.3, -0.9], [MQ.xc - 0.3, 1.35, -1.45]]);
    if (li > 0) for (let i = 0; i < 3; i++) { const u = f / 120 + i / 3; const p = (u - Math.floor(u)) * 1.35; this.ar.poe(this.cam.position, (t, o) => this.arE!.em(t, o), p - 0.35, p, (t) => 0.075 * (0.25 + 0.75 * Math.sin(Math.PI * clamp(t)) ** 0.6), (t, q) => li * 0.95 * smooth(0, 0.25, t) * smooth(1, 0.85, t) * smooth(0, 0.12, q) * smooth(1, 0.88, q), 0.2 + i * 0.3, 0.5); }
    const alt = a.med.u.uN.value * (MQ.alt - 0.1) + 0.12; G.uLoc.value.set(-MQ.col, alt, MQ.cz + 0.35, 0.55); G.uLocCor.value.copy(lin(COR.menta)).lerp(lin(COR.ambar), a.med.u.uAm.value).multiplyScalar(0.55 * ac + 0.8 * pulso(f, 672, 9, 34)); (a.med.u.uAm.value > 0.5 ? this.fogo : this.menta).poe(-MQ.col, alt * 0.75, MQ.cz + 0.05, 0.55, 0.16 * ac + 0.18 * pulso(f, 672, 9, 34), 0); this.menta.poe(MQ.col, 0.35, MQ.cz + 0.05, 0.45, 0.16 * ac + 0.35 * pulso(f, 702, 9, 34), 0);
  }
  arE?: Caminho;
  sono(f: number) {
    this.camada(490 + (f - 737) * 0.25, 0.55, 0.62); const L = 1.95, x0 = -2.02, yb = 1.52, z0 = 1.95; const ra = EASE_CAM(clamp((f - 797) / 46)), pl = EASE_CAM(clamp((f - 866) / 40)); const amp = mix(mix(0.30, 0.105, ra), 0.028, pl), fr = mix(1.55, 4.6, ra * 0.8 + pl * 0.2); const des = [845, 862, 886]; const xp = [0.30, 0.62, 0.45]; const S = this.uOn; S.uCorte.value = 1.02 * EASE_CAM(clamp((f - 752) / 44)) + 0.001; S.uBr.value = 1 + 0.5 * pulso(f, 773, 9, 30);
    const y = (t: number, j: number) => { const env = smooth(0, 0.07, t) * smooth(1, 0.93, t); let v = amp * Math.sin(t * fr * PI2 - f / mix(16, 7, ra) + j * 0.35) + 0.030 * ra * (1 - 0.5 * pl) * Math.sin(t * 61 + f / 2.6) + 0.018 * ra * Math.sin(t * 97 - f / 1.9); des.forEach((b, i) => { v += 0.34 * pulso(f, b, 7, 20) * Math.exp(-(((t - xp[i]) / 0.026) ** 2)); }); return yb + env * v * (1 - 0.22 * j); };
    for (let j = 0; j < 3; j++) this.onda.poe(j, (t, o) => { o[0] = x0 + L * t; o[1] = y(t, j) - 0.02 * j; o[2] = z0 - 0.13 * j; }, () => (j ? 0.010 : 0.021)); this.onda.fim(); const c = S.uCorte.value; for (let i = 0; i < 22; i++) { const t = i / 21; if (t < c) this.menta.poe(x0 + L * t, y(t, 0), z0, 0.20, 0.13 * smooth(c, c - 0.08, t) * S.uBr.value, 0); }
    des.forEach((b, i) => { const p = pulso(f, b, 7, 24); this.menta.poe(x0 + L * xp[i], y(xp[i], 0), z0 + 0.03, 0.62, 0.75 * p, 0); this.luz.poe(x0 + L * xp[i], y(xp[i], 0), z0 + 0.04, 0.10, 0.9 * p, 0); }); const pt = Math.max(...des.map((b) => pulso(f, b, 7, 26))); G.uLoc.value.set(-1.05, 1.35, 2.05, 0.75); G.uLocCor.value.copy(lin(COR.menta)).multiplyScalar(0.62 * clamp(c) * (1 - 0.35 * pl) + 0.85 * pt + 0.4 * pulso(f, 773, 9, 30)); this.Q.cama.u.uResp.value = 0.5 + 0.5 * Math.sin((f / mix(96, 60, 0)) * PI2);
    this.laco(this.calmo[3], f / 400, 0.22, 0.07, 0.5, 0.3);
  }
  fogoPorta(f: number, bx: number, ld: number, sobe: number) { const A = this.Q.aura; const o = 0.92 + 0.08 * Math.sin(f / 5.3) + 0.05 * Math.sin(f / 3.1); A.uBaixo.value = bx * o; A.uLado.value = ld * o; A.uSobe.value = sobe; this.Q.uF.uFogo.value = Math.max(bx, ld) * 0.95 * o; this.Q.derr.uK.value = bx * o; }
  incendio(f: number) {
    const b = EASE_CAM(clamp((f - 958) / 22)), l = EASE_CAM(clamp((f - 986) / 34)); this.fogoPorta(f, b * (1 + 0.25 * pulso(f, 1022, 10, 26)), l, -0.2 + 2.9 * l); G.uLoc.value.set(0, mix(0.10, 0.9, l), 0.42, mix(0.45, 0.75, l)); G.uLocCor.value.copy(lin(COR.laranja)).multiplyScalar(0.85 * b + 0.35 * l + 0.35 * pulso(f, 1022, 10, 26)); this.fogo.poe(0, 0.05, 0.25, 0.85, 0.16 * b, 0);
    this.laco(this.calmo[3], f / 330, 0.24, 0.09, 0.8, 0.3); this.laco(this.calmo[3], 0.5 + f / 330, 0.24, 0.09, 0.8, 0.8); this.laco(this.lacos[1], f / 330, 0.15, 0.09, 0.7, 0.55);
  }
  corte(f: number, lz: number, img: OpImagem) {
    this.clima(LADO, lz); img.centro.set(-0.6, 1.2, 0); img.raio = 2.9; img.ao = 0.16; this.C.cama.u.uResp.value = 0.5 + 0.5 * Math.sin((f / 90) * PI2); const s = f / 60; const R = rng(91); const av = clamp((f - 1066) / 62), pi = EASE_CAM(clamp((f - 1130) / 46));
    for (let i = 0; i < 190; i++) { const r = [R(), R(), R(), R(), R()]; const zt = mix(-2.0, -0.40, r[0]); const e = EASE_CAM(clamp(av * 1.55 - 0.45 * (1 - r[1]) - 0.10)); const ini = 0.40; const z = mix(-2.02 - 0.25 * r[2], zt, Math.max(e, r[0] < 0.22 ? ini : 0)); const vis = i < 130 ? 1 : pi; const yb = i < 130 ? mix(0.75, 2.38, r[3] ** 0.65) : mix(0.30, 1.9, r[3]); const bat = smooth(-0.75, -0.38, z); this.fum.poe(mix(-1.55, -0.02, r[2]) + 0.05 * Math.sin(s * 1.1 + i), yb + 0.05 * Math.sin(s * 1.6 + i * 1.7) + 0.06 * bat * Math.sin(s * 2.4 + i), z + 0.03 * Math.sin(s * 1.9 + i * 0.7), (0.15 + 0.15 * r[4]) * (0.45 + 0.55 * Math.max(e, 0.3)), 0.80 * vis * smooth(0.0, 0.12, Math.max(e, 0.10 + (r[0] < 0.22 ? 0.2 : 0))), r[1], r[4]); }
    const on = [1112, 1136, 1160, 1184]; let bt = 0; for (const [i, b] of on.entries()) for (let k = 0; k < 3; k++) { const t = (f - (b - 34) - k * 5) / 40; if (t <= 0 || t >= 1) continue; const z = mix(-1.95, -0.21, EASE_CAM(t) * 0.35 + 0.65 * t); const al = smooth(0, 0.2, t) * smooth(1, 0.82, t); const xk = [-0.05, -0.55, -1.05][k]; this.calor.poe(this.cam.position, (q, o) => { o[0] = xk; o[1] = mix(0.18, 2.12, clamp(q)); o[2] = z + 0.09 * Math.sin(q * 11 + i * 2 + f / 9) - 0.24 * (2 * q - 1) ** 2 * (1 - 0.8 * t); }, 0, 1, (q) => 0.115 * (0.35 + 0.65 * Math.sin(Math.PI * q) ** 0.5), (q) => 1.0 * al * smooth(0, 0.12, q) * smooth(1, 0.88, q), 0.3 * k + i * 0.21, 0.3); } for (const b of on) bt = Math.max(bt, pulso(f, b, 8, 22));
    this.calor.u.uK.value = 1.5; const q = 0.75 + 0.25 * smooth(1066, 1090, f); const lo = new THREE.Vector3(-0.7, 1.05, -2.0); this.fogo.poe(lo.x, lo.y, lo.z, 1.35, 0.55 * q + 0.10 * Math.sin(f / 6), 0.0); this.fogo.poe(-0.6, 0.35, -1.5, 0.95, 0.28 * q, 0.1); this.fogo.poe(-0.1, 1.05, -0.62, 0.42, 0.40 * bt, 0.8); this.fum.u.uLado.value.set(-0.6, 0.9, -1.75, 1.0); this.fum.u.uLadoCor.value.copy(lin(COR.laranja)).multiplyScalar(0.55 + 0.35 * bt);
    G.uLoc.value.set(-0.4, 1.0, -1.15, 0.62); G.uLocCor.value.copy(lin(COR.laranja)).multiplyScalar(1.5 * q + 1.1 * bt); this.arQ = this.arQ ?? [0, 1, 2].map((j) => new Caminho(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * PI2 + j; return [-0.75 + 0.45 * Math.cos(a) * (j ? 1 : 0.6), 1.25 + 0.36 * j - 0.1 * Math.sin(a * 2), 1.12 + (0.78 - 0.1 * j) * Math.sin(a)] as P3; }), true));
    const cl = 1 + 0.35 * pulso(f, 1171, 9, 30); this.arQ.forEach((c, i) => { this.laco(c, i * 0.3 + f / 210, 0.30, 0.10, 0.85 * cl, i * 0.3); this.laco(c, 0.5 + i * 0.3 + f / 210, 0.30, 0.10, 0.85 * cl, 0.15 + i * 0.3); }); this.luz.poe(-0.5, 1.5, 1.2, 1.1, 0.03 + 0.09 * pulso(f, 1171, 9, 34), 0);
  }
  arQ?: Caminho[];
  escudo(f: number) {
    const e = EASE_OBJ(clamp((f - 1211) / 16)), bx = mix(0.95, 0.42, smooth(1240, 1262, f)) * (1 - 0.88 * smooth(1352, 1388, f)); const A = this.Q.aura; this.fogoPorta(f, bx, bx * 0.95, 2.8); const p = pulso(f, 1212, 9, 40), p2 = pulso(f, 1244, 9, 34); A.uEsc.value = e * (0.95 + 0.7 * p + 0.35 * p2 + 0.08 * Math.sin(f / 9)) * (1 - 0.25 * smooth(1366, 1392, f)); A.uFilme.value = e * (0.62 + 0.9 * p + 0.35 * p2); this.menta.poe(0, 1.1, 0.35, 1.5, 0.05 * e + 0.22 * p, 0);
    G.uLoc.value.set(0, 1.15, 0.75, 1.0); G.uLocCor.value.copy(lin(COR.laranja)).multiplyScalar(0.55 * (1 - e)).add(lin(COR.menta).multiplyScalar(e * (0.55 + 0.7 * p + 0.3 * p2)));
    this.calmo.forEach((c, i) => { const k = 0.55 + 0.45 * smooth(1318 + i * 4, 1336 + i * 4, f); this.laco(c, i * 0.27 + f / 260, 0.26, 0.06 + 0.06 * smooth(1318, 1340, f), k, i * 0.23); if (f > 1314) this.laco(c, 0.5 + i * 0.27 + f / 260, 0.26, 0.11, EASE_OBJ(clamp((f - 1318 - i * 4) / 24)), 0.1 + i * 0.23); });
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => new Mundo(), []); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
