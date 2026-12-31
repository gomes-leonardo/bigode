// Cena 3D do Short "ventilador-cara": ventilador apontado para o travesseiro, relógio com a lua, rosto em corte, macro das pás com poeira,
// termômetro e lenço, payoff e volta do loop, tudo num ThreeCanvas só. Cada quadro é recalculado do número do quadro (nenhum estado acumulado).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { PISO } from "../../../kit/dormir-porta-fechada/quarto";
import { CV, Caminho, Fios, Fitas, Fumo, G, T, lin, mix, solido, v3, type P3, type Pacote } from "../../../kit/ventilador-cara/base";
import { criaBanco, criaVentilador } from "../../../kit/ventilador-cara/ventilador";
import { criaCama, criaCriado, criaRelogio, criaTravesseiro } from "../../../kit/ventilador-cara/quarto";
import { criaAcaros, criaGraos, criaLenco, criaTermometro } from "../../../kit/ventilador-cara/objetos";
import { DOBRA, FECHA, criaRosto, criaURosto } from "../../../kit/ventilador-cara/rosto";
import { criaJanela, criaParede, criaSelo } from "../../../kit/sede-noite/quarto";
import { EASE_CAM, EASE_OBJ, MIRA, PAGA, ROSTO6, TOTAL, TRV, VL, VP, camera, clamp, faixaBat, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), PI2 = Math.PI * 2;
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const QUARTO: Clima = { key: c3(0.72, 0.86, 1.16), ceu: c3(0.13, 0.18, 0.33), chao: c3(0.05, 0.055, 0.11), fre: c3(0.20, 0.215, 0.31), rim: c3(0.95, 0.62, 0.36), a: lin("#0B1226"), b: lin("#1D3266"), kd: [0.35, 0.74, 0.58], fd: [0.55, 0.20, 0.80], rd: [-0.75, 0.40, -0.50] };
const ESTUDIO: Clima = { key: c3(1.0, 0.97, 0.98), ceu: c3(0.20, 0.25, 0.40), chao: c3(0.08, 0.08, 0.14), fre: c3(0.27, 0.28, 0.34), rim: c3(0.35, 0.58, 1.1), a: lin("#0A1124"), b: lin("#24407F"), kd: [0.30, 0.66, 0.70], fd: [-0.35, 0.15, 0.85], rd: [-0.6, 0.45, -0.55] };
const Mo = (f: number, a: number, d = 22, z = 0.62) => (f < a ? 0 : Math.max(0, mola(f, a, d, z)));
const PA = PI2 / 45; // giro das pás: 8 graus por quadro (três pás iguais: fase fecha a cada 15 quadros)
/** integral de uma rampa de velocidade de a até b entre q0 e q1 */
const giroRampa = (f: number, q0: number, q1: number, a: number, b: number) => { const t = clamp((f - q0) / (q1 - q0)) * (q1 - q0); return a * f + (b - a) * ((t * t) / (2 * (q1 - q0)) + Math.max(0, f - q1)); };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 9 / 16, 0.05, 60); img?: Imagem; fundo = criaFundo();
  quarto = new THREE.Group(); v = criaVentilador(); trav = criaTravesseiro(); cama = criaCama(); cri = criaCriado(); rel = criaRelogio(); jan = criaJanela(); par = criaParede(); ban = criaBanco(1.32); piso: THREE.Mesh; selo = criaSelo(); term = criaTermometro(); lenco = criaLenco();
  uR = criaURosto(); rosto; grao = criaGraos(620); acaro = criaAcaros(26); lasca = criaGraos(260, "#DCE9FF");
  fita = new Fitas(60, CV.ar, 72, 7, 32); onda: Fios; uOn = { uK: { value: 1 } };
  brilho = new Fumo(160, "#DCEBFF", true, 34); azul = new Fumo(70, CV.ar, true, 33); lar = new Fumo(12, CV.laranja, true, 33); po = new Fumo(60, "#8E97AD", true, 31);
  viaT: Caminho[]; viaG: Caminho; viaF: { olho: Caminho[]; nariz: Caminho[]; garg: Caminho[]; boca: Caminho[] }; viaP: Caminho[]; k0 = 1;
  constructor(pk: Pacote) {
    this.rosto = criaRosto(pk, this.uR); this.onda = new Fios(8, 60, 14, solido({ cor: CV.laranja, k: 1, rug: 0.35, esp: 0.5, unis: this.uOn, decl: "uniform float uK;", extra: "em+=uCor*(.35+.45*uK);" }), false);
    this.piso = T(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), PISO(0.9)); this.piso.position.y = -1.75;
    this.cama.position.set(0.22, 0, 0); this.cri.position.set(-0.74, 0, -0.10); this.trav.g.scale.set(0.262, 0.262, 0.262); this.trav.g.position.set(TRV[0], -0.035, TRV[2]); this.trav.g.rotation.y = 0.12;
    this.quarto.add(this.cama, this.cri, this.trav.g, this.jan.g, this.par.m, this.piso, this.ban, this.rel.g); const R = rng(31);
    // vento do gancho: sai da grade, bate no travesseiro e se abre por cima dele
    this.v.poe(...VP, MIRA.yaw, MIRA.pit, 0); const di = v3(TRV[0] - VP[0], 0, TRV[2] - VP[2]).normalize();
    this.viaT = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * PI2 * 2 + 0.4, r = 0.22 + 0.44 * ((i * 0.618) % 1); const p = (k: number, z: number, g: number) => this.v.mundo(r * k * Math.cos(a + g), r * k * Math.sin(a + g), z); const p0 = p(1, 0.60, 0), p1 = p(1.02, 0.92, 0.35), p2 = p(0.98, 1.28, 0.7); const ox = Math.cos(a) * r * 0.75, oz = Math.sin(a) * r * 0.55; const h: P3 = [TRV[0] + ox - 0.10, 0.60 + 0.05 * R(), TRV[2] + oz - 0.12]; const an = Math.atan2(di.x, di.z) + (i / 10 - 0.5) * 2.3, s = Math.sin(an), c = Math.cos(an); return new Caminho([p0.toArray() as P3, p1.toArray() as P3, p2.toArray() as P3, [mix(p2.x, h[0], 0.62), mix(p2.y, h[1], 0.62) + 0.06, mix(p2.z, h[2], 0.62)], h, [h[0] + s * 0.42, 0.60, h[2] + c * 0.40], [h[0] + s * 0.95, 0.56, h[2] + c * 0.90], [h[0] + s * 1.5, 0.80 + 0.2 * R(), h[2] + c * 1.4]]); });
    { const q = this.v.mundo(-0.35, 0.55, 0.6); this.viaG = new Caminho([[-2.6, 2.2, -1.4], [-1.5, 2.15, -0.6], [q.x + 0.35, q.y - 0.05, q.z + 0.45], [0.55, 1.05, 0.75], [TRV[0], 0.64, TRV[2]], [1.7, 0.72, 1.7], [2.7, 1.25, 2.3]]); }
    // ar pelo rosto (vem da direita): olho, nariz e garganta, boca
    const c = (l: P3[]) => new Caminho(l.map((p) => p.map((x) => x / 10) as P3)); const S = rng(7);
    const J = (n: number, f: (i: number, a: number, b: number, z: number) => P3[]) => Array.from({ length: n }, (_, i) => c(f(i, S() - 0.5, S() - 0.5, 0.9 + 0.7 * S())));
    this.viaF = {
      olho: J(4, (i, a, b, z) => [[26, 7.6 + a * 2, 1.2], [16, 7.8 + a * 1.6, z + 0.8], [8, 8.2 + i * 0.35 - 0.5, z + 0.5], [4.6, 8.5 + i * 0.30 - 0.4, z + 0.7], [2.6, 9.6 + i * 0.35, z + 1.0], [0.4, 11.6 + b + i * 0.4, z + 1.1], [-3.5, 14.0 + i * 0.5, z + 1.2], [-9, 16 + i * 0.5, z + 1.4]]),
      nariz: J(4, (i, a, b, z) => [[26, 2.4 + a * 2, 1.2], [16, 1.2 + a, z + 0.6], [9, 0.9 + i * 0.2, z + 0.2], [6.2, 1.9 + 0.1 * i, z - 0.2], [4.95, 3.0, 0.65], [3.9, 4.4 + 0.2 * i, 0.55], [1.5, 5.3 + 0.35 * i, 0.5], [-1.8, 5.4 + 0.3 * i, 0.5], [-4.6, 4.9 + b * 0.5, 0.5], [-6.3, 2.6, 0.5]]),
      garg: J(4, (i, a, b, z) => [[9, 1.2 + i * 0.2, z], [6.0, 2.2, 0.8], [4.9, 3.2, 0.6], [3.0, 4.9 + 0.2 * i, 0.5], [-1.5, 5.4 + 0.3 * i, 0.5], [-5.0, 4.6, 0.5], [-6.4, 2.2 + a, 0.5], [-6.7 + 0.3 * b, -1.0, 0.5], [-6.3 + 0.4 * a, -4.6, 0.5], [-5.2, -8.5, 0.5], [-4.8, -14, 0.5]]),
      boca: J(7, (i, a, b, z) => [[24, 1.4 + 3 * (i / 6 - 0.4), z + 1.2], [14, 0.6 + 1.9 * (i / 6 - 0.4), z + 0.6], [7.6, -0.25 + a * 0.5, z], [4.4, -0.30 + 0.35 * a, z - 0.3], [1.4, 0.85 + 0.6 * b, 0.55], [-2.4, 1.35 + 0.5 * b, 0.5], [-5.2, 0.1 + b * 0.4, 0.5], [-6.6 + 0.4 * b, -2.8, 0.5], [-6.3 + 0.4 * a, -6.0, 0.5], [-5.2, -9, 0.5], [-4.8, -14.5, 0.5]]),
    };
    this.viaP = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * PI2; const q = this.v.mundo(0.45 * Math.cos(a), 0.45 * Math.sin(a), 0.62), w = this.v.mundo(0.55 * Math.cos(a + 0.5), 0.55 * Math.sin(a + 0.5), 1.25); return new Caminho([q.toArray() as P3, w.toArray() as P3, [1.0 + 0.4 * Math.cos(a), 0.95 + 0.25 * Math.sin(a), 1.35], [2.2, 0.8 + 0.3 * Math.sin(a + 1), 2.3 + 0.5 * Math.cos(a)], [3.6, 0.9, 3.2]]); });
    this.cena.add(this.fundo.m, this.quarto, this.v.g, this.rosto.g, this.selo.g, this.term.g, this.lenco.g, this.onda.m, this.grao.m, this.acaro.m, this.lasca.m, this.fita.m, this.brilho.m, this.azul.m, this.lar.m, this.po.m);
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.24 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.22 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.30 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.4 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.3 * k); }
  tela(px: number, py: number, d: number) { const h = Math.tan((this.cam.fov * Math.PI) / 360) * d; return new THREE.Vector3(((px - 540) / 960) * h, ((960 - py) / 960) * h, -d).applyMatrix4(this.cam.matrixWorld); }
  /** fita que anda no caminho: s1 = ponta da frente, len = comprimento */
  anda(c: Caminho, s1: number, len: number, larg: number, k: number, sem: number, gira = 0.45, fim = 1) { if (k <= 0.004 || s1 <= 0 || s1 - len >= fim) return; this.fita.poe(this.cam.position, (t, o) => c.em(t, o), s1 - len, s1, (t) => larg * (0.22 + 0.78 * Math.sin(Math.PI * clamp(t)) ** 0.6), (t, s) => k * smooth(0, 0.22, t) * smooth(1, 0.86, t) * smooth(0, 0.05, s) * smooth(fim, fim - (fim < 1 ? 0.18 : 0.10), s), sem, gira); }
  /** corrente contínua e periódica: `por` fitas por caminho, período `per` quadros (divide 1680) */
  corrente(vs: Caminho[], g: number, per: number, por: number, larg: number, k: number, len = 0.42, fim = 1) { vs.forEach((c, i) => { for (let j = 0; j < por; j++) { const u = (((g / per + i * 0.618 + j / por) % 1) + 1) % 1; this.anda(c, u * (1 + len), len, larg * (0.8 + 0.4 * ((i * 0.37) % 1)), k, 0.13 * i + 0.31 * j, 0.4, fim); } }); }
  /** corrente que nasce em f0 e, se f1 for dado, para de nascer em f1 */
  sopro(vs: Caminho[], f: number, f0: number, per: number, dur: number, larg: number, k: number, len = 0.32, f1 = 1e9, fim = 1) { vs.forEach((c, i) => { const a = f - f0 - ((i * 0.618) % 1) * per; const m = Math.floor(a / per); for (let j = Math.max(0, m - Math.ceil(dur / per)); j <= m; j++) { if (f0 + j * per > f1) continue; const s = ((a - j * per) / dur) * (1 + len); this.anda(c, s, len, larg, k, 0.13 * i + 0.29 * j, 0.4, fim); } }); }
  quadro(f: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1556 ? f - TOTAL : f; G.uT.value = g / 60; const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.03; FU.uBokCor.value.setRGB(0.5, 0.68, 0.98); FU.uHalo.value.set(0.5, 0.56, 0.85, 1);
    for (const o of [this.brilho, this.azul, this.lar, this.po, this.fita, this.grao, this.acaro, this.lasca]) o.zera();
    const Q = !(P === "S03" || P === "S04" || P === "S05"); this.quarto.visible = Q; this.v.g.visible = Q || P === "S03"; this.rosto.g.visible = !Q || (P === "S06" && f < 1056); this.rel.g.visible = P === "S02"; this.ban.visible = P === "S08"; this.cri.visible = P !== "S08"; for (const o of [this.selo.g, this.term.g, this.lenco.g, this.onda.m]) o.visible = false;
    this.v.u.uPo.value = 0.0; this.v.u.uLu.value = 0.15 * lz; this.trav.u.uBr.value = 0; this.par.m.position.set(0, 1, -3.4); this.par.m.rotation.y = this.jan.g.rotation.y = 0; this.jan.g.scale.setScalar(1.15); this.jan.g.position.set(-0.55, 2.35, -3.25); this.jan.u.uLu.value = 1 + 0.10 * lz; this.par.u.uAbj.value = 0.55;
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.90, 0.38, -0.20).normalize(); G.uFx.value.set(fx * (Q ? 1.9 : 1.6) + dir.dot(new THREE.Vector3(...c.alvo)), 0.40, fk * 0.75); G.uFxCor.value.setRGB(0.62, 0.80, 1.25);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.14, vinh: 0.40, ao: 0.16, centro: new THREE.Vector3(0.3, 0.5, 0.3), raio: 3.0 };
    if (Q) { this.clima(QUARTO, lz); G.uLoc.value.set(-2.2, 1.3, 0.6, 1.0); G.uLocCor.value.setRGB(0.75, 0.42, 0.20); this.poeira(g); } else { this.clima(ESTUDIO, lz); img.centro.set(0, 0.1, 0); img.raio = 2.3; img.ao = 0.12; }
    if (P === "S01" || P === "S09") this.gancho(g);
    this.jan.g.traverse((o) => { const d = o.userData; if (d.prof || d.guarda) { d.guarda ??= d.prof; d.prof = P === "S02" ? undefined : d.guarda; } }); // S02: a cortina não faz sombra recortada na parede
    if (P === "S02") { this.par.m.position.z = -3.65; this.par.u.uAbj.value = 1.5; img.centro.set(-0.3, 0.6, -0.6); img.raio = 4.4; this.noite(f); }
    if (P === "S03") this.resseca(f, img);
    if (P === "S04") this.bocaAberta(f);
    if (P === "S05") this.garganta(f, img);
    if (P === "S06") this.poeiraAr(f, img);
    if (P === "S07") this.gripe(f);
    if (P === "S08") this.payoff(f, img);
    for (const o of [this.brilho, this.azul, this.lar, this.po]) o.sobe(cam); this.fita.sobe(); for (const o of [this.grao, this.acaro, this.lasca]) o.sobe(); return img;
  }
  /** poeirinha de luar flutuando, periódica */
  poeira(g: number) { const w = (g / TOTAL) * PI2, R = rng(5); for (let i = 0; i < 26; i++) { const a = 3 + (i % 5), r = [R(), R(), R(), R(), R()]; this.brilho.poe(mix(-1.8, 2.4, r[0]) + 0.10 * Math.sin(w * a + r[3] * 6), mix(0.7, 2.8, r[1]) + 0.10 * Math.cos(w * a + r[4] * 6), mix(-2.0, 1.4, r[2]), 0.007 + 0.008 * r[3], 0.20 * (0.6 + 0.4 * Math.sin(w * (a + 4) + r[4] * 6)), 0); } }
  /** vento no travesseiro: afunda (k) e ondas na fronha (o) */
  batida(g: number, k: number, o: number) { const u = this.trav.u; u.uBa.value.set(-0.5, -0.5, 1.75, 0.26 * k * (1 + 0.10 * Math.sin((g / 30) * PI2))); u.uOn.value.set(0.040 * o, (g / 30) * PI2, 0.72, 0.69); }
  gancho(g: number) {
    this.v.poe(...VP, MIRA.yaw, MIRA.pit, g * PA); const forte = g >= 0 ? smooth(45, 58, g) : 0; const pu = g < 0 ? pulso(g, -16, 5, 10) : 0;
    this.batida(g, 0.55 + 0.75 * (g > 0 ? smooth(97, 112, g) : 0) + 0.45 * pu + 0.35 * (g > 0 ? pulso(g, 188, 8, 20) : 0), 0.55 + (g > 0 ? 1.0 * smooth(123, 135, g) : 0) + 0.5 * pu); this.v.u.uLu.value += g > 0 ? 1.0 * pulso(g, 149, 9, 26) : 0;
    this.corrente(this.viaT, g, 84, 2, 0.105 * (1 + 0.45 * forte + 0.3 * pu), 0.72 + 0.28 * forte); if (forte > 0) this.corrente(this.viaT.filter((_, i) => i % 2), g, 60, 2, 0.13, 0.75 * forte, 0.34);
    if (g > 160) this.anda(this.viaG, ((g - 166) / 40) * 1.25, 0.55, 0.42, 1, 0.77, 0.35); const im = 0.5 + 0.5 * Math.sin((g / 30) * PI2); this.azul.poe(TRV[0] - 0.1, 0.62, TRV[2] - 0.1, 0.55, 0.10 + 0.05 * im + 0.10 * forte + 0.16 * pu, 0); const q = this.v.mundo(0, 0, 0.55); this.azul.poe(q.x, q.y, q.z, 0.95, 0.07 + 0.05 * forte, 0);
  }
  noite(f: number) {
    this.v.poe(...VP, MIRA.yaw, MIRA.pit, f * PA); this.batida(f, 1.1, 1.2); const fr = smooth(249, 262, f), seg = smooth(386, 400, f); this.corrente(this.viaT, f, 84, 2, 0.115 + 0.03 * fr + 0.03 * seg, 0.8 + 0.2 * fr); this.corrente(this.viaT.filter((_, i) => i % 2), f, 60, 2, 0.13, 0.6 + 0.4 * seg, 0.34);
    // flocos de frescor: brilhos frios em cruz macia que correm no vento
    if (fr > 0) { const o = [0, 0, 0], R = rng(17); for (let i = 0; i < 46; i++) { const s = (((f / 84 + R()) % 1) + 1) % 1, v = this.viaT[i % 11]; v.em(s * 0.92, o); const a = Math.sin(Math.PI * s) * fr * (0.55 + 0.45 * Math.sin(f / 5 + i * 2.1)), r = 0.018 + 0.030 * R(); const dx = (R() - 0.5) * 0.22, dy = (R() - 0.5) * 0.22; this.brilho.poe(o[0] + dx, o[1] + dy, o[2] + 0.05, r * 2.0, 0.65 * a, 0); this.brilho.poe(o[0] + dx, o[1] + dy, o[2] + 0.05, r * 0.65, 1.0 * a, 0); } }
    const L = this.rel, e = 1; L.g.position.set(-1.14, 0.345, 0.55); L.g.rotation.y = -0.62; L.g.scale.setScalar(0.262 * e); const h1 = EASE_CAM(clamp((f - 296) / 50)), h2 = EASE_CAM(clamp((f - 366) / 44)); const hh = 0.2 * smooth(207, 300, f) + 2 * h1 + 2 * h2; L.u.uMi.value = PI2 * (0.05 + hh); L.u.uHo.value = PI2 * (10.6 / 12 + hh / 12); L.u.uBr.value = 0.35 + 0.7 * pulso(f, 299, 9, 26) + 0.5 * pulso(f, 371, 9, 24); const k = 0.10 + 0.04 * smooth(207, 296, f) + 0.36 * h1 + 0.40 * h2; L.poe(k); L.uL.value = 1 + pulso(f, 299, 9, 26) + pulso(f, 351, 9, 26); const m = L.lua.getWorldPosition(v3()); this.brilho.poe(m.x, m.y, m.z - 0.02, 0.30, 0.22, 0);
    // janela à direita, ao fundo: a lua cresce ao passar
    const lp = smooth(262, 440, f); this.jan.g.position.set(mix(4.4, 5.5, lp), 2.10 + 0.22 * lp, -3.25); this.jan.g.scale.setScalar(1.25 + 0.50 * smooth(376, 418, f)); this.par.m.rotation.y = this.jan.g.rotation.y = -0.5; { const p = this.jan.g.position; this.par.m.position.set(p.x + 0.42 * Math.sin(0.5), 1, p.z - 0.42 * Math.cos(0.5)); } this.jan.u.uLu.value += 0.35 * pulso(f, 399, 10, 26);
  }
  /** rosto em corte: posição, mandíbula e umidades */
  poeRosto(p: V3, abre: number, ol: number, na: number, ga: number, bo: number) { const r = this.rosto; r.g.position.set(...p); r.g.scale.setScalar(0.1); const a = FECHA * (1 - abre); this.uR.uJa.value = a; r.eixo.rotation.z = a; this.uR.uOl.value = ol; this.uR.uNa.value = na; this.uR.uGa.value = ga; this.uR.uBo.value = bo; this.uR.uTam.value = 0; this.rosto.tam.visible = false; this.uR.uIrr.value = 0; this.uR.uAsp.value = 0.15; this.uR.uAbre.value = 0; }
  resseca(f: number, img: OpImagem) {
    const T2 = smooth(415, 462, f); this.v.poe(3.15, -0.95, -0.15, -Math.PI / 2 + 0.10, 0, f * PA); this.v.g.visible = f < 470; img.centro.x = mix(1.6, 0, T2); img.raio = mix(3.2, 2.2, T2);
    const seca = (a: number) => EASE_CAM(clamp((f - a) / 26)); const ap = pulso(f, 452, 10, 34); this.poeRosto([0, 0, 0], 0, 1 - 0.97 * seca(493), 1 - 0.97 * seca(538), 1 - 0.97 * seca(582), 0.75); G.uLoc.value.set(0.30, 0.85, 0.55, 0.45); G.uLocCor.value.setRGB(0.55, 0.72, 1.0).multiplyScalar(0.55 * pulso(f, 493, 9, 26)); if (f > 530) { G.uLoc.value.set(0.15, 0.50, 0.55, 0.45); G.uLocCor.value.setRGB(0.55, 0.72, 1.0).multiplyScalar(0.7 * pulso(f, 538, 9, 26)); } if (f > 575) { G.uLoc.value.set(-0.55, -0.15, 0.55, 0.5); G.uLocCor.value.setRGB(0.55, 0.72, 1.0).multiplyScalar(0.7 * pulso(f, 582, 9, 26)); }
    const F = this.viaF; this.corrente([...F.olho, ...F.nariz], f, 70, 1, 0.10, 0.75, 0.30); this.sopro(F.olho, f, 470, 24, 52, 0.15 + 0.03 * pulso(f, 493, 9, 40), 1, 0.36, 530); this.sopro(F.nariz, f, 512, 22, 52, 0.12, 1, 0.34); this.sopro(F.garg, f, 548, 22, 60, 0.11, 1, 0.32); this.brilho.poe(0.24, 0.845, 0.12, 0.34, 0.26 * ap, 0); this.brilho.poe(0.0, 0.52, 0.08, 0.42, 0.20 * ap, 0); this.brilho.poe(-0.62, -0.15, 0.08, 0.36, 0.20 * ap, 0);
  }
  bocaAberta(f: number) {
    const ab = 0.02 + 0.98 * Mo(f, 706, 30, 0.72), u = this.uR; this.poeRosto([0, 0, 0], ab, 0.05, 0.03, 0.05, mix(0.7, 0.35, smooth(750, 810, f))); const t = EASE_CAM(clamp((f - 655) / 30)); u.uTam.value = t; this.rosto.tam.visible = t > 0.002; const p1 = pulso(f, 662, 10, 28), p2 = pulso(f, 734, 9, 26); this.rosto.uP.value = 0.12 * Math.sin(f / 9) + 0.12 + 0.8 * p1 + 1.0 * p2; this.lar.poe(0.0, 0.54, 0.05, 0.62, t * (0.14 + 0.30 * p1 + 0.42 * p2), 0); u.uAbre.value = smooth(779, 792, f) * (0.75 + 0.25 * Math.sin(f / 6));
    const F = this.viaF; this.sopro(F.nariz, f, 560, 26, 60, 0.11, 1 - 0.0 * t, 0.30, 640, 1 - 0.45 * t); if (f > 650) this.sopro(F.nariz.slice(0, 3), f, 650, 30, 90, 0.10, 0.7, 0.22, 1e9, 0.40); this.sopro(F.boca.slice(0, 4), f, 752, 20, 58, 0.12, 1, 0.34); this.sopro(F.boca.slice(4), f, 792, 14, 48, 0.17, 1, 0.38); const m = smooth(705, 725, f); G.uLoc.value.set(0.42, -0.02, 0.5, 0.42); G.uLocCor.value.setRGB(0.45, 0.62, 0.9).multiplyScalar(0.35 * m + 0.55 * pulso(f, 758, 9, 24) + 0.55 * pulso(f, 797, 9, 24)); this.azul.poe(0.50, -0.02, 0.08, 0.34, 0.45 * pulso(f, 781, 9, 26) + 0.10 * smooth(779, 792, f), 0);
  }
  garganta(f: number, img: OpImagem) {
    img.ao = 0.07; const s = EASE_CAM(clamp((f - 912) / 28)), u = this.uR; this.poeRosto([0, 0, 0], 1, 0.05, 0.03, mix(0.55, 0.0, s), 0.35); u.uTam.value = 1; this.rosto.tam.visible = true; this.rosto.uP.value = 0.2; u.uAsp.value = mix(0.15, 1, s); u.uFas.value = (f / 34) * PI2; const p1 = pulso(f, 962, 10, 26), p2 = pulso(f, 991, 8, 18); const ir = smooth(952, 966, f); u.uIrr.value = Math.max(0.16 * s, ir * (0.62 + 0.35 * p1 + 0.35 * p2));
    const F = this.viaF; this.corrente(F.boca.slice(0, 3), f, 60, 1, 0.055, 0.7, 0.26); this.sopro(F.boca, f, 846, 21, 52, 0.075, 1, 0.30); G.uLoc.value.set(-0.60, -0.10, 0.45, 0.35); G.uLocCor.value.setRGB(0.45, 0.62, 0.9).multiplyScalar(0.7 * pulso(f, 874, 10, 28)); if (f > 905) G.uLocCor.value.setRGB(0.95, 0.72, 0.52).multiplyScalar(0.6 * pulso(f, 916, 10, 28)); if (f > 955) G.uLocCor.value.copy(lin(CV.laranja)).multiplyScalar(0.55 * ir + 0.6 * p1 + 0.6 * p2);
    this.onda.m.visible = ir > 0; for (let i = 0; i < 8; i++) { const a0 = f - 955 - (i >> 1) * 13, uu = a0 < 0 ? -1 : (a0 % 52) / 52, r = 0.05 + 0.30 * Math.max(0, uu), al = uu < 0 ? 0 : Math.sin(Math.PI * clamp(uu)) ** 0.6, sg = i % 2 ? Math.PI : 0; this.onda.poe(i, (t, o) => { const a = (t * 2 - 1) * 0.85 + sg; o[0] = -0.665 + r * Math.cos(a); o[1] = -0.27 + r * Math.sin(a) * 1.15; o[2] = 0.13 + 0.05 * uu; }, (t) => 0.0001 + 0.0125 * al * Math.sin(Math.PI * clamp(t * 0.96 + 0.02)) ** 0.4); } this.onda.fim(); this.uOn.uK.value = p1 + p2; this.lar.poe(-0.66, -0.26, 0.10, 0.42, ir * (0.26 + 0.25 * p1 + 0.25 * p2), 0);
  }
  poeiraAr(f: number, img: OpImagem) {
    // pás lentas enquanto a poeira aparece; aceleram quando soltam as partículas
    this.v.poe(...VP, MIRA.yaw, MIRA.pit, giroRampa(f - 1004, 60, 100, 0.022, 0.15)); this.v.u.uPo.value = mix(0.55, 1, smooth(1030, 1052, f)); img.raio = 3.2; this.batida(f, 0.8, 1.0); this.jan.g.position.set(-1.4, 2.5, -3.25); this.cri.visible = true;
    if (f < 1056) { this.poeRosto(ROSTO6, 1, 0.05, 0.03, 0.03, 0.3); this.uR.uTam.value = 1; this.rosto.tam.visible = true; this.rosto.uP.value = 0.2; this.uR.uAsp.value = 1; this.uR.uIrr.value = 0.5; this.uR.uFas.value = (f / 34) * PI2; }
    const ap = pulso(f, 1043, 9, 28), so = smooth(1081, 1092, f); const q = this.v.mundo(0, 0, 0.7); G.uLoc.value.set(q.x + 0.3, q.y + 0.35, q.z + 0.5, 0.9); G.uLocCor.value.setRGB(0.70, 0.78, 0.95).multiplyScalar(0.40 + 0.6 * ap + 0.4 * pulso(f, 1083, 9, 26)); this.corrente(this.viaP, f, 70, 1, 0.16, 0.45 + 0.45 * so, 0.40);
    // grãos: saem das pás em espiral, correm no vento e se abrem rumo à cama
    const R = rng(77), o = [0, 0, 0]; const solta = (n: number, f0: number, jan: number, vida: number, esp: number, tam: number) => { for (let i = 0; i < n; i++) { const a = [R(), R(), R(), R(), R(), R()]; const t = f - f0 - a[0] * jan; if (t <= 0) continue; const s = t / (vida * (0.75 + 0.5 * a[1])); if (s >= 1) continue; this.viaP[i % 6].em(0.02 + 0.98 * (0.35 * s + 0.65 * s * s * (1.5 - 0.5 * s)), o); const ab = esp * (0.25 + 1.1 * s), w = t / 14 + a[2] * 6; const r = tam * (0.5 + a[5] ** 2 * 1.3) * smooth(0, 0.07, s) * smooth(1, 0.88, s); this.grao.poe(o[0] + (a[2] - 0.5) * ab + 0.03 * Math.sin(w), o[1] + (a[3] - 0.5) * ab + 0.03 * Math.cos(w * 1.1), o[2] + (a[4] - 0.5) * ab, r, r, r, undefined, [w * 0.3, w * 0.2, 0]); } };
    solta(60, 1030, 60, 90, 0.5, 0.010); solta(200, 1081, 70, 74, 0.62, 0.016); solta(320, 1140, 22, 60, 1.05, 0.021);
    for (let i = 0; i < 14; i++) { const n = pulso(f, 1144 + i * 1.5, 12, 34); if (n <= 0) continue; const s = clamp((f - 1140 - i) / 56); this.viaP[i % 6].em(0.05 + 0.85 * s, o); this.po.poe(o[0] + (R() - 0.5) * 0.5, o[1] + (R() - 0.5) * 0.4, o[2], 0.28 + 0.30 * s, 0.20 * n, 0); }
    const A = rng(91), cq = new THREE.Euler().setFromQuaternion(this.cam.quaternion); for (let i = 0; i < 16; i++) { const a = [A(), A(), A(), A()]; const t = f - 1120 - a[0] * 34; const e = Mo(f, 1120 + a[0] * 34, 20, 0.6); if (e <= 0) continue; const s = 0.10 + t / 105; if (s >= 1) continue; this.viaP[i % 6].em(s, o); const r = (0.040 + 0.030 * a[1]) * e * smooth(1, 0.9, s); this.acaro.poe(o[0] + (a[2] - 0.5) * 0.75, o[1] + (a[3] - 0.5) * 0.8 + 0.04 * Math.sin(f / 9 + i), o[2] + 0.1, r, r, r, undefined, [cq.x, cq.y + 0.25 * Math.sin(f / 13 + i), 0.30 * Math.sin(f / 11 + i * 2)]); }
  }
  gripe(f: number) {
    this.v.poe(...VP, MIRA.yaw, MIRA.pit, f * PA); const re = smooth(1316, 1330, f), mx = pulso(f, 1355, 9, 16); this.batida(f, 0.7 + 0.5 * re + 0.7 * mx, 0.8 + 0.7 * re + 1.0 * mx); this.corrente(this.viaT, f, 84, 2, 0.10 + 0.045 * re, 0.62 + 0.38 * re); if (re > 0) this.corrente(this.viaT.filter((_, i) => i % 2), f, 60, 2, 0.13, 0.8 * re, 0.34); if (f > 1340) this.anda(this.viaG, ((f - 1336) / 44) * 1.25, 0.55, 0.40, 1, 0.77, 0.35);
    this.trav.u.uBr.value = 1.3 * smooth(1337, 1350, f); const e1 = Mo(f, 1226, 26, 0.62), e2 = Mo(f, 1233, 26, 0.62); const d1 = EASE_CAM(clamp((f - 1266) / 44)), d2 = EASE_CAM(clamp((f - 1276) / 72)); const t = this.term, l = this.lenco;
    t.g.visible = e1 > 0.002 && d1 < 1; t.g.position.set(0.30, 0.0, 2.02); t.g.rotation.set(0, 0.0, 0.14 - 0.10 * Math.sin(f / 26)); t.g.scale.setScalar(0.50 * e1); t.u.uN.value = 0.25 + 0.55 * EASE_CAM(clamp((f - 1232) / 34)); t.u.uDes.value = d1; l.g.visible = e2 > 0.002 && d2 < 1; l.g.position.set(1.34, 0.0, 2.05); l.g.rotation.set(0, -0.22 + 0.05 * Math.sin(f / 22), 0); l.g.scale.setScalar(0.56 * e2); l.u.uDes.value = d2;
    const R = rng(53); for (let i = 0; i < 230; i++) { const a = [R(), R(), R(), R(), R()]; const L = i % 2, f0 = (L ? 1280 : 1270) + a[0] * (L ? 46 : 26), s = (f - f0) / 46; if (s <= 0 || s >= 1) continue; const x = L ? 1.34 + (a[1] - 0.5) * 0.75 : 0.30 + (a[1] - 0.5) * 0.2, y = L ? 0.08 + a[2] * 0.85 : 0.05 + a[2] * 1.05, z = 2.1 + (a[3] - 0.5) * 0.3; const r = (0.007 + 0.013 * a[4]) * Math.sin(Math.PI * Math.min(1, s * 1.05 + 0.02)) ** 0.5; const px = x + 0.55 * s * s + 0.10 * Math.sin(s * 5 + a[4] * 6), py = y + 0.55 * s * (0.6 + a[1]), pz = z + 0.35 * s; this.lasca.poe(px, py, pz, r, r, r); if (i % 4 === 0) this.brilho.poe(px, py, pz, r * 4.5, 0.45 * Math.sin(Math.PI * s), 0); }
    const pg = pulso(f, 1230, 9, 26); G.uLoc.value.set(0.8, 1.2, 2.6, 0.9); G.uLocCor.value.setRGB(0.70, 0.78, 0.95).multiplyScalar(0.25 + 0.45 * pg + 0.6 * pulso(f, 1339, 10, 26));
  }
  payoff(f: number, img: OpImagem) {
    const osc = (q: number) => -0.10 + 0.50 * Math.sin(((q - 1393) / 96) * PI2 * smooth(1380, 1412, q)); this.v.poe(...VL, osc(f), 0.02, f * PA); this.ban.position.set(...VL); this.batida(f, 0.0, 0.10); this.par.m.position.z = -7.5; this.jan.g.position.set(1.30, 2.55, -7.05); this.jan.g.scale.setScalar(1.5); img.centro.set(0, 0, -1.4); img.raio = 4.6; const pg = pulso(f, PAGA, 9, 34);
    // fitas soltas da cabeça que oscila: vão para a frente no alto e voltam em curva, longe da cama
    const am = smooth(1384, 1404, f), vo = smooth(1444, 1458, f), ci = smooth(1535, 1548, f); const H: V3 = [VL[0], VL[1] + 1.36, VL[2]]; const N = 12; for (let i = 0; i < N; i++) { const per = 84, u = (((f / per + i / N) % 1) + 1) % 1, nasc = f - u * per, ya = osc(nasc), a = i * 2.4, r = 0.25 + 0.4 * ((i * 0.618) % 1), len = 0.40, s1 = u * (1 + len); const sx = Math.sin(ya), cx = Math.cos(ya); const gi = 0.75 + 0.55 * ((i * 0.37) % 1); const cam = (t: number, o: number[]) => { const s = Math.max(0, t), L = 0.5 + 3.2 * s, cu = s * s; o[0] = H[0] + sx * L + cx * r * Math.cos(a + s * 1.2) - cu * 1.0 * gi; o[1] = H[1] + r * Math.sin(a + s * 1.2) * (1 - 0.4 * s) + cu * 0.75 * gi + 0.05; o[2] = H[2] + cx * L - sx * r * Math.cos(a) - cu * s * 0.8; }; this.fita.poe(this.cam.position, cam, s1 - len, s1, (t) => (0.13 + 0.05 * vo) * (0.22 + 0.78 * Math.sin(Math.PI * t) ** 0.6), (t, s) => am * (0.72 + 0.28 * vo) * smooth(0, 0.22, t) * smooth(1, 0.86, t) * smooth(0, 0.05, s) * smooth(1, 0.86, s), 0.13 * i, 0.4); }
    if (vo > 0) for (let i = 0; i < 6; i++) { const u = (f - 1446 - i * 9) / (ci > 0 ? 80 : 80); const k = (u % 1.15); if (u < 0) continue; const R0 = 1.15 + 0.12 * i; const c = (t: number, o: number[]) => { const a = -0.6 + t * 5.0; o[0] = -0.75 + R0 * Math.cos(a) * 0.95; o[1] = 1.65 + 0.32 * Math.sin(a * 1.0 + i) + 0.06 * i; o[2] = -2.7 + R0 * Math.sin(a) * 1.0; }; this.fita.poe(this.cam.position, c, k - 0.35, k, (t) => (0.12 + 0.05 * ci) * (0.22 + 0.78 * Math.sin(Math.PI * t) ** 0.6), (t, s) => vo * (0.6 + 0.4 * ci) * smooth(0, 0.22, t) * smooth(1, 0.86, t) * smooth(0, 0.08, s) * smooth(1.0, 0.86, s), 0.21 * i, 0.4); }
    const q = this.v.mundo(0, 0, 0.6); this.azul.poe(q.x, q.y, q.z - 0.3, 1.35, 0.10 + 0.34 * pg, 0); this.brilho.poe(q.x, q.y, q.z - 0.5, 1.0, 0.14 * pg, 0); this.trav.u.uBr.value = 1.6 * smooth(1480, 1493, f) - 0.5 * smooth(1500, 1530, f); G.uLoc.value.set(TRV[0], 1.3, TRV[2] + 0.8, 0.9); G.uLocCor.value.setRGB(0.70, 0.80, 1.0).multiplyScalar(0.25 + 0.7 * pulso(f, 1482, 10, 30));
    const s = Mo(f, 1510, 24, 0.55); this.selo.g.visible = s > 0.002; const p = this.tela(560, 850, 14.6); this.selo.g.position.copy(p); this.selo.g.quaternion.copy(this.cam.quaternion); this.selo.g.rotateY(0.5 * (1 - clamp(s)) + 0.12 * Math.sin(f / 22)); this.selo.g.scale.setScalar(0.42 * s); this.selo.u.uB.value = pulso(f, 1514, 10, 26); this.azul.poe(p.x, p.y, p.z - 0.2, 0.8, 0.22 * clamp(s), 0);
  }
  desenha(r: THREE.WebGLRenderer, f: number) { const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y); this.cam.aspect = tam.x / tam.y; const o = this.quadro(f); this.img.desenha(r, this.cena, this.cam, o); }
}
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
void DOBRA; void EASE_OBJ;
