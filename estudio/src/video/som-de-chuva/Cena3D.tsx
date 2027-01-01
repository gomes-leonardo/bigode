// Cena 3D do Short "som-de-chuva": quarto à noite com o celular tocando chuva, cortina de som, folha e coração, gráfico de sono, fone e
// medidor de volume, payoff e volta do loop, tudo num ThreeCanvas só. Cada quadro é recalculado do número do quadro (nenhum estado acumulado).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { PISO } from "../../../kit/dormir-porta-fechada/quarto";
import { Fumo, G, T, lin, mix, solido, v3 } from "../../../kit/ventilador-cara/base";
import { criaCama, criaCriado, criaTravesseiro } from "../../../kit/ventilador-cara/quarto";
import { criaDespertador, criaJanela, criaParede, criaSelo } from "../../../kit/sede-noite/quarto";
import { ALT, Arcos, CELU, CS, criaAbajur, criaCarro, criaCel, criaCoberta, criaCoracao, criaCortina, criaFolha, criaFone, criaGotas, criaGrafico, criaGraosSom, criaLupa, criaPergunta, criaPista, criaRiscos, criaVolume } from "../../../kit/som-de-chuva/pecas";
import { CELP, EASE_CAM, EASE_OBJ, FOLHA, GRAF, TOTAL, TRV, camera, clamp, faixaBat, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), PI2 = Math.PI * 2, CIMA = v3(0, 1, 0);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const QUARTO: Clima = { key: c3(0.66, 0.80, 1.12), ceu: c3(0.13, 0.18, 0.33), chao: c3(0.05, 0.055, 0.11), fre: c3(0.20, 0.215, 0.31), rim: c3(0.95, 0.62, 0.36), a: lin("#0B1226"), b: lin("#1D3266"), kd: [0.35, 0.74, 0.58], fd: [0.55, 0.20, 0.80], rd: [-0.75, 0.40, -0.50] };
const ESTUDIO: Clima = { key: c3(1.0, 0.97, 0.98), ceu: c3(0.20, 0.25, 0.40), chao: c3(0.08, 0.08, 0.14), fre: c3(0.27, 0.28, 0.34), rim: c3(0.35, 0.58, 1.1), a: lin("#0A1124"), b: lin("#24407F"), kd: [0.30, 0.66, 0.70], fd: [-0.35, 0.15, 0.85], rd: [-0.6, 0.45, -0.55] };
const Mo = (f: number, a: number, d = 22, z = 0.62) => (f < a ? 0 : Math.max(0, mola(f, a, d, z)));
const vai = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));
/** quadros em que cada frente laranja bate na cortina (S04) e onde */
const BATE = [604, 618, 632, 646, 660].map((f, i) => ({ f, x: [0.55, 1.35, 0.15, 0.95, 1.6][i], y: [0.95, 1.25, 1.15, 0.75, 1.05][i] }));

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.05, 60); img?: Imagem; fundo = criaFundo();
  quarto = new THREE.Group(); trav = criaTravesseiro(); cama = criaCama(); cri = criaCriado(); cob = criaCoberta(); jan = criaJanela(); par = criaParede(); piso: THREE.Mesh; cel = criaCel(); aba = criaAbajur();
  rel = criaDespertador(); cort = criaCortina(); carros = ["#C9D4EC", "#5F86D6", "#E8ECF6"].map(criaCarro); pista = criaPista(); vol = criaVolume(); fone = criaFone(); selo = criaSelo();
  folha = criaFolha(); cor = criaCoracao(); gotas = criaGotas(160); risco = criaRiscos(40); graf = criaGrafico(); lupa = criaLupa(); per = criaPergunta(); mesa: THREE.Mesh;
  azul = new Arcos(60, CS.azul, 20, 1.05); lar = new Arcos(60, CS.laranja, 19, 1.05); grao = criaGraosSom(700);
  brilho = new Fumo(120, "#DCEBFF", true, 34); ceu = new Fumo(40, CS.azul, true, 15); quente = new Fumo(6, "#FFB060", true, 14); lara = new Fumo(20, CS.laranja, true, 33); verm = new Fumo(4, CS.vermelho, true, 15); menta = new Fumo(4, CS.menta, true, 15);
  constructor() {
    this.piso = T(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), PISO(0.9)); this.piso.position.y = -1.75;
    this.cama.position.set(0.22, 0, 0); this.cob.position.set(0.22, 0, 0); this.cri.position.set(-0.74, 0, -0.10); this.trav.g.scale.setScalar(0.262); this.trav.g.rotation.y = 0.12; this.aba.g.position.set(-1.28, 0, -0.52); this.jan.g.scale.setScalar(1.15); this.jan.g.position.set(1.05, 2.35, -3.25); this.par.m.position.set(0, 1, -3.4);
    for (const [o, k, q] of [[this.cama, 0.62, 0.42], [this.jan.g, 0.75, 0.25]] as const) o.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined, cc = m?.uniforms?.uCor?.value as THREE.Color | undefined; if (cc && cc.b > cc.r * 1.6) { const l = cc.r * 0.3 + cc.g * 0.5 + cc.b * 0.2; cc.setRGB(mix(cc.r, l, q) * k, mix(cc.g, l, q) * k, mix(cc.b, l, q) * k); } });
    { const pc = lin("#E85A18", 0.9); this.per.g.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.uniforms?.uCor) m.uniforms.uCor.value = pc; }); }
    // lençol mais liso: as dobras do kit chamavam atenção de perto
    this.cama.traverse((x) => { const ge = (x as THREE.Mesh).geometry as THREE.BufferGeometry | undefined, p = ge?.attributes.position; if (p && p.count === 261 * 261) { for (let i = 0; i < p.count; i++) if (p.getY(i) > -0.03) p.setY(i, -0.02 + (p.getY(i) + 0.02) * 0.22); p.needsUpdate = true; ge!.computeVertexNormals(); } });
    this.mesa = T(new THREE.CylinderGeometry(1.5, 1.55, 0.12, 120), solido({ cor: "#31406F", k: 0.8, rug: 0.4, esp: 0.5 })); this.pista.position.set(0, 0.62, -3.9);
    this.quarto.add(this.cama, this.cob, this.cri, this.trav.g, this.jan.g, this.par.m, this.piso, this.aba.g);
    this.cena.add(this.fundo.m, this.quarto, this.cel.g, this.rel.g, this.cort.m, ...this.carros, this.pista, this.vol.g, this.fone, this.selo.g, this.folha.g, this.cor.g, this.gotas.m, this.risco.m, this.graf.g, this.lupa, this.per.g, this.mesa, this.azul.m, this.lar.m, this.grao.m, this.brilho.m, this.ceu.m, this.quente.m, this.lara.m, this.verm.m, this.menta.m);
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.20 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.18 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.25 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.35 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.25 * k); }
  quadro(f: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = P === "S09" ? f - TOTAL : f; G.uT.value = g / 60; const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.03; FU.uBokCor.value.setRGB(0.5, 0.68, 0.98); FU.uHalo.value.set(0.5, 0.56, 0.85, 1);
    const fum = [this.brilho, this.ceu, this.quente, this.lara, this.verm, this.menta]; for (const o of [...fum, this.azul, this.lar, this.grao, this.gotas, this.risco]) o.zera();
    const Q = P !== "S05" && P !== "S06", rua = P === "S03" || P === "S04"; this.quarto.visible = this.cel.g.visible = Q; this.jan.g.visible = this.par.m.visible = this.piso.visible = !rua; this.pista.visible = rua; this.cort.m.visible = rua || (P === "S05" && f < 730);
    for (const o of [this.rel.g, this.vol.g, this.fone, this.selo.g, this.folha.g, this.cor.g, this.graf.g, this.lupa, this.per.g, this.mesa, ...this.carros]) o.visible = false;
    this.jan.u.uLu.value = 0.50 + 0.05 * lz; this.par.u.uAbj.value = 0.75; this.aba.u.uAb.value = 1; this.trav.g.position.set(TRV[0], -0.035, TRV[2]); this.trav.g.rotation.y = 0.12; this.trav.u.uBr.value = 0; this.trav.u.uOn.value.set(0.006, (g / 90) * PI2, 0.72, 0.69); this.trav.u.uBa.value.set(-0.4, -0.3, 1.9, 0.20);
    const dir = G.uFxDir.value.set(0.90, 0.38, -0.20).normalize(); G.uFx.value.set(fx * 1.8 + dir.dot(new THREE.Vector3(...c.alvo)), 0.40, fk * 0.6); G.uFxCor.value.setRGB(0.55, 0.74, 1.2);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.16, vinh: 0.38, ao: 0.16, centro: new THREE.Vector3(0.4, 0.5, 0.5), raio: 3.1 };
    this.celular(g);
    if (Q) { this.clima(QUARTO, lz); this.poeira(g); this.quente.poe(-1.28, 1.0, -0.52, 1.5, 0.15, 0); } else { this.clima(ESTUDIO, lz); G.uLocCor.value.setRGB(0, 0, 0); img.ao = 0.12; img.raio = 2.4; }
    if (P === "S01" || P === "S09") this.gancho(f, g);
    if (P === "S02") this.cima(f);
    if (rua) this.barulho(f, P);
    if (P === "S05") this.calma(f, img);
    if (P === "S06") this.prova(f, img);
    if (P === "S07") this.alto(f);
    if (P === "S08") this.payoff(f);
    if (Q) { const a = this.aba.u.uAb.value; G.uLoc.value.set(-1.28, 1.02, -0.30, 0.95); G.uLocCor.value.setRGB(1.25 * a, 0.66 * a, 0.28 * a); this.par.u.uAbj.value *= a; }
    for (const o of fum) o.sobe(cam); for (const o of [this.azul, this.lar, this.grao, this.gotas, this.risco]) o.sobe(); return img;
  }
  poeira(g: number) { const w = (g / TOTAL) * PI2, R = rng(5); for (let i = 0; i < 22; i++) { const a = 3 + (i % 5), r = [R(), R(), R(), R(), R()]; this.brilho.poe(mix(-1.8, 2.4, r[0]) + 0.10 * Math.sin(w * a + r[3] * 6), mix(0.8, 2.6, r[1]) + 0.10 * Math.cos(w * a + r[4] * 6), mix(-2.0, 1.2, r[2]), 0.007 + 0.008 * r[3], 0.16 * (0.6 + 0.4 * Math.sin(w * (a + 4) + r[4] * 6)), 0); } }
  /** celular de pé na mesinha, encostado de leve para trás e virado para a cama */
  celular(g: number, extra = 0) { const C = this.cel; C.g.position.set(CELP[0], 0.01, CELP[2]); C.g.rotation.set(-0.13, 0.20, 0, "YXZ"); C.g.updateMatrixWorld(); C.u.uF.value = g + extra; C.gotas(g + extra); C.u.uTi.value = 0; C.u.uArc.value = 1; C.u.uBr.value = 0; C.u.uLz.value = 1; C.mg.uniforms.uBr.value = 0; }
  fonte(y = 0.62) { return v3(CELU.w * 0.30, y, 0.10).applyMatrix4(this.cel.g.matrixWorld); }
  /** ondas azuis em arco, contínuas e periódicas (per divide 1620) */
  ondas(s: THREE.Vector3, d: THREE.Vector3, g: number, k: number, r0: number, r1: number, o: { per?: number; n?: number; esp?: number; ab?: number; cima?: THREE.Vector3; cor?: Arcos; fim?: number } = {}) { const per = o.per ?? 30, n = o.n ?? 5; for (let i = 0; i < n; i++) { const t = (i + (((g / per) % 1) + 1) % 1) / n, r = mix(r0, r1, t); (o.cor ?? this.azul).poe(s, d, o.cima ?? CIMA, r, (o.esp ?? 0.030) * (0.75 + 0.55 * t), (o.ab ?? 0.66) * (1 - 0.12 * t), k * smooth(0, 0.14, t) * smooth(1, o.fim ?? 0.72, t) * (1 - 0.25 * t)); } }
  gancho(f: number, g: number) {
    const s9 = g < 0; const ex = s9 ? 0 : 1.7 * Math.max(0, g - 39) * smooth(39, 60, g); this.celular(g, ex); const C = this.cel; C.u.uBr.value = s9 ? 0.9 * pulso(g, -20, 7, 12) : 1.1 * pulso(g, 149, 8, 20) + 0.5 * pulso(g, 39, 8, 22); C.mg.uniforms.uBr.value = C.u.uBr.value * 0.8;
    const s = this.fonte(0.80), al = v3(TRV[0] - 0.05, 0.60, TRV[2] + 0.35), d = al.clone().sub(s); const p1 = s9 ? pulso(f, 1514, 8, 26) : pulso(g, 82, 8, 24), p2 = s9 ? 0 : pulso(g, 103, 10, 40); this.ondas(s, d, g, 0.95, 0.20, 2.05, { fim: 0.82, esp: 0.034 + 0.012 * p2 + 0.008 * p1 });
    if (!s9 && g > 103) { const t = (g - 103) / 46; if (t < 1) for (const i of [0, 0.12]) this.azul.poe(s, d, CIMA, mix(0.2, 1.75, EASE_OBJ(clamp(t - i))), 0.05, 0.80, 0.95 * smooth(1, 0.55, t) * smooth(0, 0.15, t - i)); }
    const u = this.trav.u; const af = s9 ? 0 : smooth(125, 140, g) - 0.45 * smooth(142, 160, g); u.uBa.value.w = 0.20 + 0.55 * af; u.uBr.value = 0.22 + 0.9 * p1 + 0.5 * af; u.uOn.value.x = 0.010 + 0.05 * p1; this.ceu.poe(al.x - 0.35, 0.55, al.z + 0.1, 0.9, 0.05 + 0.13 * p1, 0);
  }
  cima(f: number) {
    const C = this.cel; C.g.position.set(-0.42, 0.10, 0.62); C.g.rotation.set(-1.22, 0.10, 0, "YXZ"); C.g.updateMatrixWorld(); C.u.uF.value = f * 1.3; C.gotas(f * 1.3); C.u.uBr.value = 0.9 * pulso(f, 334, 9, 24); C.mg.uniforms.uBr.value = C.u.uBr.value * 0.8; const fo = smooth(258, 275, f);
    this.trav.g.position.set(1.02, -0.035, 1.22); const s = this.fonte(0.70); s.y = 0.50; const d = v3(0.80, -0.02, 0.62); this.ondas(s, d, f, 0.42 + 0.53 * fo, 0.16, 1.25 + 0.30 * fo, { cima: v3(-0.5, 0.25, 0.8), esp: 0.026 + 0.018 * fo + 0.012 * pulso(f, 263, 8, 26), ab: 0.62 + 0.14 * fo });
    const u = this.trav.u, ac = Mo(f, 314, 26, 0.55); u.uBa.value.w = 0.15 + 0.60 * ac; u.uBr.value = 0.15 + 0.35 * fo + 0.6 * pulso(f, 314, 8, 26); this.trav.g.rotation.y = 0.12 + 0.07 * ac; u.uOn.value.x = 0.008 + 0.05 * pulso(f, 314, 6, 26);
    const R = this.rel; R.g.visible = true; R.g.scale.setScalar(0.40 * (1 + 0.06 * pulso(f, 215, 7, 18))); R.g.position.set(1.02, 0.46, -0.02); R.g.rotation.set(-0.86, -0.06, 0); const gi = (x: number) => { const a = 205, b = 350, v = 0.17; const t = clamp((x - a) / 20), q = x < a ? 0 : x < a + 20 ? (v * 20 * t * t) / 2 : v * (Math.min(x, b - 26) - a - 10) + (x > b - 26 ? v * 26 * (((t2) => t2 - (t2 * t2) / 2)(clamp((x - b + 26) / 26))) : 0); return 0.5 + 0.004 * Math.min(x, a) + q; }; const m = gi(f); R.u.uMi.value = m; R.u.uHo.value = m / 12 - 1.1; R.u.uBr.value = 0.3 * pulso(f, 215, 8, 24) + 0.4 * pulso(f, 346, 8, 20);
  }
  barulho(f: number, P: string) {
    const s4 = P === "S04", C = this.cort.u; C.uF.value = (f / 540) % 1000; C.uA.value = s4 ? 1 + 0.25 * pulso(f, 658, 8, 20) : 1; C.uX.value = CELP[0]; C.uK.value = s4 ? 1 : 0.02 + 0.98 * EASE_CAM(clamp((f - 436) / 46)); for (const v of C.uIm.value) v.w = 0; this.cort.m.visible = s4 || f > 430;
    const s = this.fonte(0.66); const ini = smooth(405, 418, f);
    // ondas do celular sobem e se abrem para os dois lados, alimentando a cortina
    if (!s4) { this.ondas(s, v3(0.85, 0.42, 0.1), f, 0.45 + 0.5 * ini, 0.18, 1.25 + 0.45 * ini, { esp: 0.026 + 0.012 * ini, ab: 0.75 }); if (ini > 0.02) this.ondas(s, v3(-0.9, 0.4, 0.1), f, 0.7 * ini, 0.5, 1.5, { esp: 0.030, ab: 0.6 }); }
    const u = this.trav.u; u.uBr.value = s4 ? 0.35 + 0.9 * pulso(f, 658, 9, 26) + 0.25 * smooth(650, 668, f) : 0.2 + 0.2 * C.uK.value; if (s4) this.ceu.poe(TRV[0], 0.5, TRV[2], 1.1, 0.05 + 0.20 * pulso(f, 658, 9, 30), 0);
    // carros passando ao fundo, cada um com ondas laranja que avançam para a cama
    const v0 = s4 ? 576 : 378; this.carros.forEach((c, i) => { c.visible = true; const sp = [0.021, -0.017, 0.024][i]; let x = [-1.9, 2.2, -4.4][i] + sp * (f - (s4 ? 560 : 497)); if (!s4) { const a = smooth(486, 520, f); x = [-1.15, 1.45, 0.2][i] + sp * (f - 535) - [3.2, -3.2, 4.4][i] * (1 - a); } c.position.set(x, 0.625, -3.9 + [0.36, -0.36, 0.36][i]); c.rotation.y = sp < 0 ? Math.PI : 0; c.scale.setScalar(1.05 + 0.05 * Math.sin((f - v0) / 3 + i)); c.scale.x = 1.08; });
    if (!s4) { const a = smooth(492, 508, f); [0, 1].forEach((i) => { const p = this.carros[i].position, src = v3(p.x, 1.05, p.z + 0.25); const q = smooth(530, 545, f); this.ondas(src, v3(0.05 - 0.1 * i, 0.75, 1), f + 11 * i, a * (0.75 + 0.25 * q), 0.25, 1.05 + 0.25 * q, { cor: this.lar, per: 20, n: 4, esp: 0.034 + 0.012 * q, ab: 0.85, cima: v3(1, 0, 0) }); this.lara.poe(p.x, 1.2, p.z + 0.2, 0.9, 0.10 * a + 0.16 * pulso(f, 539, 8, 26), 0); }); }
    if (s4) { const zc = -1.35; BATE.forEach((b, i) => { const dz = 2.0; for (let j = 0; j < 3; j++) { const t0 = b.f - 34 + j * 9, t = (f - t0) / 34; const src = v3(b.x, b.y, zc - dz); const k = clamp(t); const r = 0.15 + (dz - 0.18) * k ** 0.9; const des = clamp((f - t0 - 32) / 17); if (t > 0 && des < 1) this.lar.poe(src, v3(0, 0, 1), i % 2 ? v3(0.5, 1, 0) : v3(0.1, 1, 0), r, 0.042, 0.44, smooth(0, 0.2, t) * smooth(1, 0.85, des), des); } const im = C.uIm.value[i % 3]; const w = pulso(f, b.f - 2, 7, 26); if (w > im.w) im.set(b.x, b.y, (f - b.f) / 20, w);
      const R = rng(40 + i); for (let j = 0; j < 130; j++) { const r = [R(), R(), R(), R(), R()], t = (f - b.f - 2 - r[4] * 16) / (34 + 20 * r[3]); if (t <= 0 || t >= 1) continue; const a = r[0] * PI2, ra = (0.15 + 0.85 * r[1]) * (0.25 + 0.75 * EASE_OBJ(t)); const e = (0.011 + 0.020 * r[2] ** 2) * smooth(1, 0.45, t) * smooth(0, 0.08, t); this.grao.poe(b.x + 0.55 * Math.cos(a) * ra, b.y + 0.62 * Math.sin(a) * ra - 0.30 * t * t, zc - 0.07 - 0.75 * r[3] * EASE_OBJ(t), e, e, e); } this.lara.poe(b.x, b.y, zc - 0.15, 0.55, 0.30 * w, 0); }); }
  }
  /** coração: batidas rápidas até 776, depois devagar (782 e 840) */
  bate(f: number) { const b = (t: number, d: number) => (t < 0 ? 0 : Math.sin(Math.PI * clamp(t / (d * 0.45))) * (t < d * 0.45 ? 1 : 0) + 0.45 * Math.sin(Math.PI * clamp((t - d * 0.5) / (d * 0.5))) * (t > d * 0.5 && t < d ? 1 : 0)); if (f < 778) return b((f - 758) % 11, 11) * 1.15; return b(f - 782, 34) + b(f - 840, 34) * 0.95; }
  calma(f: number, img: OpImagem) {
    const [X, Y, Z] = FOLHA; if (this.cort.m.visible) { const C = this.cort.u; C.uF.value = f / 540; C.uK.value = 1; C.uA.value = 1 - smooth(706, 728, f); for (const v of C.uIm.value) v.w = 0; } img.centro.set(X, Y - 0.2, 0);
    const len = f > 800, hits: [number, number, number][] = [[717, 0.15, 0.25], [730, -0.35, -0.2], [743, 0.45, -0.1], [771, -0.1, 0.35], [793, 0.3, 0.1], [826, -0.25, 0.1], [849, 0.2, -0.25]]; let ba = 0; for (const [h] of hits) if (f >= h) ba += 0.055 * Math.exp(-(f - h) / 11) * Math.sin((f - h) / 3.1);
    const L = this.folha; L.g.visible = true; L.g.position.set(X - 0.24, Y + 0.02 - ba * 0.8, Z); L.g.rotation.set(0.62, 0.36, -0.30 - ba * 1.5 + 0.02 * Math.sin(f / 30), "ZYX"); L.g.scale.setScalar(0.80); L.g.updateMatrixWorld(); const pt = (u: number, v: number, h = 0) => { const p = L.pt(u, v); p.y += h; return p.applyMatrix4(L.g.matrixWorld); };
    ([[-0.55, 0.3, 0.050], [-0.2, -0.45, 0.064], [0.05, 0.5, 0.045], [0.35, 0.28, 0.058], [0.55, -0.25, 0.040], [-0.45, -0.2, 0.036], [0.12, 0.05, 0.030], [-0.72, 0.0, 0.030], [0.70, 0.12, 0.034]] as const).forEach(([u, v, r], i) => { const s = r * (1 + 0.05 * Math.sin(f / 9 + i)); const p = pt(u, v, r * 0.35); this.gotas.poe(p.x, p.y, p.z, s, s * 0.72, s, [0.25, 0.85, 0.5]); });
    hits.forEach(([h, u, v], i) => { const p = pt(u, v, 0.03), q = len && h > 800 ? 34 : 18, t = (f - h + q) / q; if (t > 0 && t < 1) { const y = p.y + 1.5 * (1 - t ** 1.7); this.gotas.poe(p.x, y, p.z, 0.052, 0.085, 0.052); this.gotas.poe(p.x, y + 0.12, p.z, 0.020, 0.032, 0.020); } const d = (f - h) / 24; if (d >= 0 && d < 1) { for (let j = 0; j < 9; j++) { const a = (j / 9) * PI2 + i, e = 0.022 * (1 - d); this.gotas.poe(p.x + Math.cos(a) * 0.34 * d, p.y + 0.42 * d - 0.50 * d * d, p.z + Math.sin(a) * 0.26 * d, e, e, e); } this.brilho.poe(p.x, p.y, p.z + 0.1, 0.26, 0.28 * (1 - d) * smooth(0, 0.2, d), 0); const r = 0.075 * smooth(0, 0.3, d) * (1 - 0.5 * d); this.gotas.poe(p.x, p.y, p.z, r, r * 0.5, r, [0.25, 0.85, 0.5]); } });
    // chuva fina ao fundo
    { const R = rng(17); for (let i = 0; i < 34; i++) { const r = [R(), R(), R()], t = (((r[0] + f / (len ? 74 : 52)) % 1) + 1) % 1; const s = 0.6 + 0.8 * r[2]; this.risco.poe(X + mix(-1.5, 1.5, r[1]), Y + 1.9 - 3.9 * t, Z - 0.6 - 1.4 * r[2], 0.007 * s, 0.11 * s, 0.007 * s); } }
    this.mesa.visible = true; this.mesa.position.set(X, Y - 0.86, Z - 0.1); const H = this.cor, e = Mo(f, 752, 20, 0.66); H.g.visible = e > 0.01; if (e > 0.01) { const b = this.bate(f); H.g.position.set(X + 0.62, Y + 0.12 + 0.02 * Math.sin(f / 24), Z + 0.35); H.g.rotation.set(0, -0.30 + 0.10 * Math.sin(f / 33), 0.06); H.g.scale.setScalar(0.86 * e * (1 + 0.13 * b)); H.u.uB.value = 0.15 + 0.7 * b; const ca = smooth(798, 816, f); this.ceu.poe(X + 0.62, Y + 0.12, Z + 0.1, 0.95, 0.55 * ca + 0.2 * pulso(f, 805, 8, 26), 0); if (ca > 0.01) for (let i = 0; i < 3; i++) { const t = (((f - 800) / 66 + i / 3) % 1 + 1) % 1; for (const a of [0, 1, 2, 3]) this.azul.poe(v3(X + 0.62, Y + 0.12, Z + 0.15), v3(Math.cos((a * Math.PI) / 2 + 0.785), Math.sin((a * Math.PI) / 2 + 0.785), 0), v3(-Math.sin((a * Math.PI) / 2 + 0.785), Math.cos((a * Math.PI) / 2 + 0.785), 0), mix(0.46, 0.74, t), 0.016, 0.70, 0.75 * ca * smooth(0, 0.25, t) * smooth(1, 0.5, t)); } }
  }
  prova(f: number, img: OpImagem) {
    const [X, Y, Z] = GRAF; img.centro.set(X, Y - 0.1, 0); const ind = EASE_CAM(clamp((f - 1018) / 26)); if (f < 900) { const L = this.folha; L.g.visible = true; L.g.position.set(FOLHA[0] - 0.36, FOLHA[1] + 0.02, 0); L.g.rotation.set(0.62, 0.36, -0.30, "ZYX"); L.g.scale.setScalar(0.86); }
    const F = this.graf; F.g.visible = true; F.g.position.set(X, Y + 0.08, Z); F.u.uInd.value = ind; F.u.uF.value = f / 60; F.poe(ALT.map((h, i) => h * (1 + 0.05 * Math.sin(f / 9 + i * 1.7)) + ind * 0.20 * Math.sin(f / 5 + i * 2.3)), f / 16 + ind * Math.sin(f / 6));
    this.mesa.visible = true; this.mesa.position.set(X, Y - 0.72, Z);
    const k1 = vai(f, 884, 950), k2 = vai(f, 990, 1040), lx = mix(mix(-1.45, 0.62, k1), -0.50, k2), ly = 0.02 + 0.16 * Math.sin(k1 * Math.PI) - 0.10 * Math.sin(k2 * Math.PI) + 0.02 * Math.sin(f / 17); const L = this.lupa; L.visible = true; L.position.set(X + lx, Y + 0.02 + ly, Z + 0.52); L.rotation.set(0, 0.08, 0.10 * Math.sin(f / 21)); L.scale.setScalar(0.92); F.u.uLx.value = X + lx * 0.94;
    const e = Mo(f, 935, 20, 0.60); if (e > 0.01) { const p = this.per; p.g.visible = true; const ba = f < 986 ? 0 : 0.34 * Math.exp(-(f - 986) / 24) * Math.sin((f - 986) / 4.2); p.g.position.set(X + 0.10, Y + 0.34 + 0.03 * Math.sin(f / 19), Z + 0.78); p.g.scale.setScalar(0.26 * e); p.g.rotation.set(0, 0.25 * Math.sin(f / 27), ba); p.u.uB.value = 0.10 + 0.5 * pulso(f, 942, 8, 24) + 0.35 * pulso(f, 986, 8, 24); this.lara.poe(X + 0.10, Y + 0.34, Z + 0.55, 0.8, 0.07 * clamp(e) + 0.16 * pulso(f, 942, 8, 26), 0); }
  }
  foneEm(x: number, y: number, z: number, r: number) { const F = this.fone; F.visible = true; F.position.set(x, y, z); F.rotation.set(-0.16, r, 0, "YXZ"); F.scale.setScalar(0.92); }
  alto(f: number) {
    this.trav.g.position.set(1.62, -0.035, 0.90); this.trav.g.rotation.y = -0.10; const gr = smooth(1078, 1096, f), pu = pulso(f, 1213, 7, 16) + pulso(f, 1229, 7, 14); this.foneEm(0.68, 0.03 + 0.012 * Math.sin(f / 2.2) * gr, 1.30, 0.34); this.fone.scale.setScalar(0.92 * (1 + 0.05 * pu));
    for (const s of [-1, 1]) { const o = v3(0.68 + s * 0.40, 0.36, 1.30 - s * 0.14); this.ondas(o, v3(s, 0.16, 0.1), f, 0.60 + 0.35 * gr, 0.20, 0.50 + 0.36 * gr + 0.22 * pu, { per: 18, n: 4, esp: 0.022 + 0.018 * gr + 0.016 * pu, ab: 0.72 + 0.10 * gr }); }
    const V = this.vol; V.g.visible = true; V.g.position.set(0.02, 0.02, 0.62); V.g.rotation.y = 0.14; const n = 0.26 + 0.74 * EASE_CAM(clamp((f - 1110) / 38)) + 0.02 * Math.sin(f / 4); const pi = pulso(f, 1140, 8, 22) + pulso(f, 1224, 6, 8) + pulso(f, 1238, 6, 12); V.u.uN.value = n; V.u.uPi.value = pi; this.verm.poe(0.02, 0.85, 0.55, 0.9, 0.28 * smooth(1130, 1147, f) * (0.35 + 0.65 * Math.min(1, pi)), 0);
    const R = this.rel; R.g.visible = true; R.g.scale.setScalar(0.34 * (1 + 0.08 * pulso(f, 1182, 8, 20))); R.g.position.set(1.38, 0.88, 0.55); R.g.rotation.set(0, -0.22, 0); const q = Math.max(0, f - 1168), m = 1.0 + 0.012 * f + 0.34 * (q < 20 ? (q * q) / 40 : q - 10); R.u.uMi.value = m; R.u.uHo.value = m / 12; R.u.uBr.value = 0.15 + 0.4 * pulso(f, 1182, 8, 30); this.trav.u.uBr.value = 0.15 + 0.3 * pu; this.trav.u.uOn.value.x = 0.01 + 0.03 * gr;
  }
  payoff(f: number) {
    this.trav.g.position.set(1.28, -0.035, 1.12); const C = this.cel; const sai = vai(f, 1286, 1326); if (sai < 1) { this.foneEm(0.72 + 2.6 * sai, 0.03 + 0.35 * Math.sin(sai * Math.PI), 1.30, 0.34 + 0.9 * sai); const k = 1 - smooth(1284, 1300, f); if (k > 0.01) for (const s of [-1, 1]) this.ondas(v3(0.72 + s * 0.40, 0.36, 1.30 - s * 0.14), v3(s, 0.16, 0.1), f, 0.9 * k, 0.20, 0.84, { per: 18, n: 4, esp: 0.038, ab: 0.8 }); }
    const V = this.vol; V.g.visible = true; V.g.position.set(0.20, 0.02, 0.62); V.g.rotation.y = 0.10; V.u.uN.value = mix(0.98, 0.26, EASE_CAM(clamp((f - 1284) / 30))) + 0.012 * Math.sin(f / 7); V.u.uPi.value = 0.5 * pulso(f, 1296, 10, 30); this.verm.poe(0.20, 0.85, 0.55, 0.9, 0.18 * (1 - smooth(1286, 1302, f)), 0);
    const ti = smooth(1326, 1338, f); C.u.uTi.value = ti; C.u.uArc.value = 1 - 0.985 * clamp((f - 1340) / 114) ** 0.9 - 0.015 * clamp((f - 1450) / 5); C.u.uBr.value = 0.8 * pulso(f, 1300, 8, 20); C.u.uLz.value = 1 + 0.5 * pulso(f, 1334, 8, 24) + 0.5 * pulso(f, 1449, 5, 20); C.gotas(f, 1 - ti); if (ti > 0.5) this.ceu.poe(CELP[0], 0.8, CELP[2] + 0.3, 0.9, 0.10 * pulso(f, 1334, 8, 24), 0);
    const s = this.fonte(0.66), d = v3(1.24, 0.42, 1.12).sub(s), su = smooth(1366, 1390, f), pa = smooth(1428, 1446, f); this.ondas(s, d, f, (0.95 - 0.42 * su) * (1 - pa), 0.20, 1.72, { esp: 0.036 - 0.018 * su }); const u = this.trav.u; u.uBr.value = 0.18 + 0.25 * pulso(f, 1374, 8, 24) + 0.6 * pulso(f, 1436, 8, 30); u.uBa.value.w = 0.20 + 0.45 * Mo(f, 1432, 24, 0.7); u.uOn.value.x = 0.012 * (1 - pa);
    const q = Mo(f, 1404, 22, 0.58); if (q > 0.01) { const p = v3(0.10, 1.42, 0.72); this.selo.g.visible = true; this.selo.g.position.copy(p); this.selo.g.quaternion.copy(this.cam.quaternion); this.selo.g.rotateY(1.3 * (1 - EASE_OBJ(clamp((f - 1404) / 24))) + 0.12 * Math.sin(f / 15)); this.selo.g.scale.setScalar(0.25 * q); this.selo.u.uB.value = 0.1 + 0.6 * pulso(f, 1411, 9, 28); this.menta.poe(p.x, p.y, p.z - 0.15, 0.7, 0.10 * clamp(q) + 0.22 * pulso(f, 1411, 9, 28), 0); }
    this.aba.u.uAb.value = 1 - 0.45 * smooth(1442, 1457, f);
  }
  desenha(r: THREE.WebGLRenderer, f: number) { const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y); this.cam.aspect = tam.x / tam.y; const o = this.quadro(f); this.img.desenha(r, this.cena, this.cam, o); }
}
export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => new Mundo(), []); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
