// Cena 3D do Short "estalar-dedos": mãos esculturais articuladas, corte da articulação, líquido com a bolha de gás, consultório com jaleco,
// calendário e contador, raio-X e fileira de mãos, tudo num ThreeCanvas só; cada quadro é recalculado a partir do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { criaAneisF } from "../../../kit/ranger-dentes/cabeca";
import { COR, Inst, Nevoa, type P3, type Pacote, RoundedBoxGeometry, T, lin, solido } from "../../../kit/estalar-dedos/base";
import { ABERTA, Mao, type Pose, REPOUSO, criaCarpo, criaEstalo, geoMao, mixPose, soma } from "../../../kit/estalar-dedos/mao";
import { criaBolha, criaInterior, criaJunta, criaMedidor, criaMicro, criaSetas } from "../../../kit/estalar-dedos/junta";
import { criaCalendario, criaConsultorio, criaContador, criaLinha, criaMito, criaOk, criaPeanha, criaPo } from "../../../kit/estalar-dedos/objetos";
import { FONTE } from "./Textos";
import { EASE_CAM, EASE_OBJ, TOTAL, type V3, XM, YM, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const ESTUDIO: Clima = { key: c3(0.88, 0.82, 0.77), ceu: c3(0.17, 0.22, 0.36), chao: c3(0.05, 0.05, 0.09), fre: c3(0.13, 0.15, 0.22), rim: c3(0.46, 0.70, 1.20), a: lin(COR.noite), b: lin("#40599F", 0.9), kd: [-0.55, 0.60, 0.58], fd: [0.70, 0.0, 0.70], rd: [0.60, 0.45, -0.66] };
const CORTE: Clima = { ...ESTUDIO, key: c3(0.82, 0.80, 0.78), fre: c3(0.19, 0.20, 0.27), b: lin("#40589A") };
const LIQ: Clima = { ...ESTUDIO, key: c3(0.60, 0.66, 0.80), ceu: c3(0.20, 0.30, 0.55), fre: c3(0.12, 0.18, 0.34) };
const SALA: Clima = { ...ESTUDIO, key: c3(0.86, 0.82, 0.78), ceu: c3(0.24, 0.29, 0.42), fre: c3(0.13, 0.14, 0.20), kd: [-0.48, 0.72, 0.50] };
const RAIOX: Clima = { ...ESTUDIO, key: c3(0.62, 0.68, 0.80), ceu: c3(0.16, 0.24, 0.42), a: lin("#0F1730"), b: lin("#2F4C90") };
const misto = (a: Clima, b: Clima, t: number): Clima => ({ key: a.key.clone().lerp(b.key, t), ceu: a.ceu.clone().lerp(b.ceu, t), chao: a.chao, fre: a.fre.clone().lerp(b.fre, t), rim: a.rim.clone().lerp(b.rim, t), a: a.a.clone().lerp(b.a, t), b: a.b.clone().lerp(b.b, t), kd: a.kd.map((x, i) => lerp(x, b.kd[i], t)) as V3, fd: a.fd, rd: a.rd });

/** mão que tem o indicador puxado: indicador quase reto, os outros recolhidos */
const APONTA: Pose = [[14, 26, 26, 4, 10], [-6, -12, -10, 2], [58, 62, 34, -2], [66, 66, 36, -2], [70, 64, 36, -2]];
/** mão que puxa: polegar e indicador em pinça (kit/estalar-dedos/modelagem/pinca.py), os outros recolhidos de leve */
const PINCA: Pose = [[41.2, -3.2, -15, 15.4, 47], [44.2, 18.5, -5, -3.1], [52, 34, 16, -2], [58, 42, 22, -3], [60, 46, 24, -4]];
const base = (x: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3) => new THREE.Matrix4().makeBasis(x, y, z);
const orto = (a: THREE.Vector3, b: THREE.Vector3) => { const x = a.clone().normalize(), y = b.clone().addScaledVector(x, -b.dot(x)).normalize(); return base(x, y, x.clone().cross(y)); };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 120); img?: Imagem; fundo = criaFundo();
  A: Mao; B: Mao; E: Mao; D: Mao; fila: Mao[] = []; estalo = criaEstalo(3); carpE = criaCarpo(); carpD = criaCarpo();
  mito = criaMito(); po = criaPo(260); junta; med = criaMedidor(); setas = criaSetas(4); bolha = criaBolha(); micro = criaMicro(150); inte = criaInterior(); choque = criaEstalo(3);
  sala; cal = criaCalendario(); cont; peE = criaPeanha(); peD = criaPeanha(); bloco: THREE.Mesh; aneisE = Array.from({ length: 4 }, () => criaEstalo(2)); pilha: Inst; uPi = { uK: { value: 1 } };
  linha = criaLinha(); ok = criaOk(); oks = Array.from({ length: 7 }, () => criaOk()); pes: THREE.Mesh[] = []; aneis = criaAneisF(4, COR.menta, 0.026);
  quente = new Nevoa(40, COR.ambar, true, 43); lar = new Nevoa(40, COR.laranja, true, 43); menta = new Nevoa(40, COR.menta, true, 44); frio = new Nevoa(40, "#8FC4F5", true, 44); poe = new Nevoa(80, "#BFD0F5", true, 42);
  nev: Nevoa[]; todos: THREE.Object3D[];
  constructor(pk: Pacote) {
    const g = geoMao(pk, "mao"), gb = geoMao(pk, "mab"); this.A = new Mao(pk, g); this.B = new Mao(pk, g, true); this.E = new Mao(pk, g); this.D = new Mao(pk, g, true); this.junta = criaJunta(pk); this.sala = criaConsultorio(pk); this.cont = criaContador(FONTE);
    for (let i = 0; i < 7; i++) { this.fila.push(new Mao(pk, i < 3 ? g : gb, i % 2 === 1)); this.pes.push(criaPeanha()); } this.E.g.add(this.carpE.m); this.D.g.add(this.carpD.m);
    this.bloco = T(new RoundedBoxGeometry(7.4, 5.6, 4.6, 6, 0.35), solido({ cor: "#5C74B4", k: 0.72, rug: 0.38, esp: 0.5 }));
    this.pilha = new Inst(new THREE.TorusGeometry(1, 0.045, 16, 90), solido({ cor: COR.ambar, k: 1, rug: 0.22, esp: 0.8, unis: this.uPi, decl: "uniform float uK;", extra: "em+=uCor*vec3(1.1,.95,.75)*uK*.5;" }), 20);
    this.todos = [this.A.g, this.B.g, this.E.g, this.D.g, ...this.fila.map((m) => m.g), ...this.pes, this.estalo.g, this.mito.g, this.junta.g, this.med.g, this.setas.m, this.bolha.m, this.inte.m, this.choque.g, this.sala.g, this.cal.g, this.cont.g, this.peE, this.peD, this.bloco, ...this.aneisE.map((a) => a.g), this.pilha.m, this.linha.m, this.ok.g, ...this.oks.map((o) => o.g), this.aneis.g];
    this.nev = [this.quente, this.lar, this.menta, this.frio]; for (const n of this.nev) (n.p.material as THREE.ShaderMaterial).depthTest = false;
    this.cena.add(this.fundo.m, ...this.todos, this.po.m, this.micro.m, ...this.nev.map((n) => n.p), this.poe.p);
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.20 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.14 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.24 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.50 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.34 * k); }
  loc(p: THREE.Vector3, r: number, cor: string, k: number) { G.uLoc.value.set(p.x, p.y, p.z, r); G.uLocCor.value.copy(lin(cor)).multiplyScalar(k); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.05; cam.far = Math.max(90, c.d * 3); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1491 ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; for (const n of [...this.nev, this.poe]) n.zera(); this.po.zera(); this.micro.zera();
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.72, 0.98); FU.uHalo.value.set(0.46, 0.60, 0.80, 1);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.92, 0.30, -0.25).normalize(); const faixa = (larg: number, amp: number, forca: number) => G.uFx.value.set(fx * amp + dir.dot(v3(...c.alvo)), larg, fk * forca); G.uFxCor.value.setRGB(0.95, 0.98, 1.10);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.36, ao: 0.32, centro: v3(0, 0, 0), raio: 9.0 };
    if (P !== "S05") { const S = rng(5); const esc = c.d / 21; const a_ = (c.az * Math.PI) / 180; const rx = Math.cos(a_), rz = -Math.sin(a_), dx = Math.sin(a_), dz = Math.cos(a_); const sala = P === "S06" || P === "S07" || P === "S08" || P === "S10"; for (let i = 0; i < 22; i++) { const r = [S(), S(), S(), S()]; const w = (g / TOTAL) * Math.PI * 2; const a = Math.round(3 + 5 * r[0]); const h = esc * ((r[1] - 0.5) * 6.4 + 0.25 * Math.sin(w * a + r[2] * 6)), pr = -esc * (sala ? -2 + 5 * r[3] : 4 + 3 * r[3]); this.poe.poe(c.alvo[0] + rx * h + dx * pr, c.alvo[1] + esc * ((r[2] - 0.4) * 9 + 0.35 * Math.cos(w * a + r[3] * 6)), c.alvo[2] + rz * h + dz * pr, esc * (0.05 + 0.07 * r[0]), 0.42 * (0.6 + 0.4 * Math.sin(w * (a + 3) + r[1] * 6)), r[0]); } }
    if (P === "S01" || P === "S11") this.gancho(f, g, P === "S11", lz, img, () => faixa(1.6, 7.5, 0.45));
    if (P === "S02") this.mitoP(f, lz, img, () => faixa(1.8, 9.0, 0.45));
    if (P === "S03") this.corte(f, lz, img, () => faixa(1.3, 6.0, 0.45));
    if (P === "S04") this.pressao(f, lz, img, () => faixa(0.8, 3.8, 0.45));
    if (P === "S05") this.estoura(f, cam, lz, img, () => faixa(0.8, 3.8, 0.45));
    if (P === "S06") this.consulta(f, lz, img, () => faixa(3, 18, 0.45));
    if (P === "S07") this.decadas(f, lz, img, () => faixa(2.2, 12, 0.45));
    if (P === "S08") this.conta(f, lz, img, () => faixa(2.2, 12, 0.45));
    if (P === "S09") this.raiox(f, cam, lz, img, () => faixa(2.6, 15, 0.50));
    if (P === "S10") this.payoff(f, cam, lz, img, () => faixa(3.2, 18, 0.45));
    for (const n of [...this.nev, this.poe]) n.sobe(H); this.po.sobe(); this.micro.sobe(); return img;
  }
  /** g = quadro contado a partir do quadro 0 (negativo antes do loop) */
  gancho(f: number, g: number, s11: boolean, lz: number, img: OpImagem, fx: () => void) {
    this.clima(ESTUDIO, lz); fx(); const osc = Math.sin((g / 106) * 2 * Math.PI), o2 = Math.sin((g / 53) * 2 * Math.PI); const volta = s11 ? EASE_CAM(clamp((f - 1496) / 34)) : 1;
    const t1 = pulso(g, 31, 12, 70), rel = pulso(g, 103, 14, 30), pul = pulso(g, 67, 8, 30), av = pulso(g, 124, 10, 20); const puxa = 0.10 + 0.03 * osc + 0.20 * t1 + 0.06 * pul - 0.10 * (1 - volta);
    const A = this.A, B = this.B; A.g.visible = B.g.visible = true; A.limpa(); B.limpa(); A.esc(1); B.esc(1);
    let pa = soma(APONTA, 2, [-9 * rel - 1.2 * o2, -10 * rel, -6 * rel]); pa = soma(pa, 3, [-9 * rel, -11 * rel - 1.4 * osc, -6 * rel]); pa = soma(pa, 4, [-10 * rel + 1.4 * osc, -9 * rel, -4 * rel]); pa = soma(pa, 0, [-6 * rel, -5 * rel, 0]); A.poe(pa, { "11": puxa, "12": puxa * 0.12 });
    // A: indicador para cima, dorso e lateral voltados para a câmera; a junta do meio fica na origem
    const u = v3(0.16, 1, 0.02).normalize(); const X = A.eixos(1, 0); const loc = orto(X.d, X.n), mun = orto(u, v3(0.42, 0, 0.90)); const Q = mun.multiply(loc.invert()); A.g.quaternion.setFromRotationMatrix(Q); A.g.position.set(0, 0, 0); const j = A.jun(1, 1).sub(X.d.clone().multiplyScalar(puxa * 0.5)).applyMatrix4(Q); A.g.position.copy(j).multiplyScalar(-1).add(v3(0, 0.05, 0));
    // B: pinça alinhada à ponta do dedo de A
    B.poe(soma(soma(PINCA, 3, [2 * osc, 2 * osc, 0]), 4, [2 * o2, 0, 0]));
    const T1 = B.eixos(0, 2), I1 = B.eixos(1, 2), pt = B.jun(0, 2).lerp(B.jun(0, 3), 0.62).addScaledVector(T1.n, -0.46), pi = B.jun(1, 2).lerp(B.jun(1, 3), 0.62).addScaledVector(I1.n, -0.46); const mi = pt.clone().add(pi).multiplyScalar(0.5); const esp = (q: THREE.Vector3) => v3(-q.x, q.y, q.z); // a direita é o espelho
    const s = esp(pt.clone().sub(pi)), dd = esp(T1.d.clone().add(I1.d)); const tip = A.mundo(A.jun(1, 2).lerp(A.jun(1, 3), 0.66)); const Wp = v3(-0.80, -0.52, -0.10), Ws = v3(0.0, -0.10, 1); const lb = orto(s, dd), mb = orto(Ws, Wp); const QB = mb.multiply(lb.invert()); B.g.quaternion.setFromRotationMatrix(QB); const mq = esp(mi).applyMatrix4(QB); B.g.position.copy(tip).sub(mq);
    const vai = 1 - volta; B.g.position.addScaledVector(v3(0.75, 0.66, 0.1), 1.6 * vai);
    // anel do estalo em volta da junta do meio
    const nj = A.mundo(A.jun(1, 1).addScaledVector(A.eixos(1, 0).d, -puxa * 0.5)), nd = u; const k = 0.85 + 0.08 * osc + 0.9 * pul + 0.35 * t1 + 0.3 * av; this.estalo.poe(nj, nd, 1.02 * (0.72 + 0.28 * volta) * (1 + 0.03 * osc + 0.10 * pul), k, (i) => ((g + 3180) / 53 + i / 3) % 1, 1.9 + 0.7 * pul, 0.75 * volta * (1 + 0.5 * pul)); this.quente.poe(nj.x, nj.y, nj.z + 0.8, 4.2, (0.22 + 0.24 * pul + 0.08 * t1) * volta, 0.2); this.loc(v3(nj.x, nj.y - 0.1, nj.z + 1.5), 1.5, COR.ambar, 0.55 * volta * k);
    img.centro.set(0, -1, 0); img.raio = 9; img.ao = 0.36; this.fundo.u.uHalo.value.set(0.5, 0.55, 0.8, 1);
  }
  mitoP(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(ESTUDIO, lz); fx(); const A = this.A; A.limpa(); A.g.visible = true; A.esc(1); const t = EASE_CAM(clamp((f - 136) / 46)); const w = Math.sin(f / 21); let p = mixPose(APONTA, ABERTA, t); for (let i = 0; i < 5; i++) p = soma(p, i, [1.6 * Math.sin(f / 24 + i * 0.7), 1.5 * Math.sin(f / 24 + i * 0.7 - 0.4), 0, 0]); A.poe(p); A.g.rotation.set(-0.04, lerp(1.15, 0.10, t) + 0.03 * w, 0.03 * w); A.g.position.set(0, 0, 0);
    const nos = pulso(f, 249, 10, 30) + 0.4 * smooth(214, 232, f); A.aneis.m.visible = true; A.poeAneis((i, j) => EASE_OBJ(clamp((f - 168 - 3 * i - 5 * j) / 16)), 0.55 + 0.9 * pulso(f, 174, 12, 30) + 0.5 * nos + 0.08 * w); A.uA.uVer.value = 0.75 * nos; A.u.uNo.value = 0.95 * nos;
    const M = this.mito; const q = clamp((f - 206) / 28); const m = q <= 0 ? 0 : mola(f, 206); M.g.visible = q > 0; M.u.uS.value = 0; M.u.uB.value = 0.10 + 0.45 * pulso(f, 210, 9, 30) + 0.3 * pulso(f, 249, 9, 30); const e = 0.62 * Math.max(0.001, Math.min(1.12, m)); M.g.scale.setScalar(e); const ba = (f > 246 ? 0.30 * Math.sin((f - 248) / 6.2) * Math.exp(-(f - 248) / 26) * smooth(246, 254, f) : 0) + 0.05 * Math.sin(f / 15); M.g.position.set(-0.35, 5.15 + 1.6 * (1 - Math.min(1, m)), 2.5); M.g.rotation.set(0.05 * Math.sin(f / 13), 0.14 * Math.sin(f / 19), ba);
    this.lar.poe(-0.35, 5.0, 2.2, 5.5, 0.24 * Math.min(1, m) + 0.2 * nos, 0.3); this.loc(v3(-0.35, 5.2, 3.6), 2.2, COR.laranja, 0.5 * Math.min(1, m)); img.centro.set(0, 4, 0); img.raio = 10; img.ao = 0.34; this.fundo.u.uHalo.value.set(0.5, 0.55, 0.85, 1);
  }
  zeraJ() { const J = this.junta; J.g.visible = true; J.g.position.set(0, 0, 0); J.g.scale.setScalar(1); J.pel.visible = J.cap.visible = J.liq.visible = true; J.uR.uRa.value = J.uR.uSo.value = 0; J.uK.uBr.value = J.uL.uBr.value = J.uC.uB.value = 0; J.uP.uAl.value = 1; J.uP.uFu.value = 0; }
  corte(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(CORTE, lz); fx(); this.zeraJ(); const J = this.junta; const t = EASE_CAM(clamp((f - 285) / 38)); J.uP.uAl.value = lerp(0.96, 0.25, smooth(0, 0.6, t)); J.uP.uFu.value = lerp(-2, 17, t); const w = Math.sin(f / 17); const ab = 0.10 + 0.50 * EASE_OBJ(clamp((f - 319) / 26)) + 0.03 * w + 0.12 * pulso(f, 381, 12, 30); J.poe(ab, t < 0.995);
    J.uR.uRa.value = EASE_OBJ(clamp((f - 348) / 16)) * (f >= 348 ? 1.15 : 0); J.uR.uSo.value = smooth(370, 392, f) * 1.05; const cr = smooth(350, 360, f) * (1 - smooth(372, 390, f)); this.lar.poe(0, -4.6, 2, 4.4, 0.30 * cr, 0.3);
    // poeira laranja da rachadura que se desfaz
    const R = rng(23); for (let i = 0; i < 70; i++) { const r = [R(), R(), R(), R(), R()]; const q = clamp((f - 368 - 14 * r[0]) / 34); if (q <= 0 || q >= 1) continue; const y = -7 + 4.6 * r[1]; const s = (0.035 + 0.05 * r[2]) * smooth(0, 0.15, q) * (1 - smooth(0.45, 1, q)); const x = 0.3 * Math.sin(y * 2.3 + 0.4); this.po.poe(x + (r[3] - 0.5) * 3.2 * q, y + 1.6 * q * r[4], 1.35 + 1.2 * q, s, s, s, undefined, [i, q * 5, 0]); }
    const br = smooth(379, 393, f); J.uK.uBr.value = 0.10 + 0.70 * br; J.uL.uBr.value = 0.10 + 0.95 * br + 0.05 * w; J.uL.uAm.value = 0.62; J.uC.uB.value = 0.15 + 0.4 * br; this.frio.poe(0, 0, 1.6, 5.5, 0.10 + 0.34 * br, 0.4); img.centro.set(0, -1, 0); img.raio = 9; img.ao = 0.34;
  }
  pressao(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(CORTE, lz); fx(); this.zeraJ(); const J = this.junta; const w = Math.sin(f / 15); const ab = 0.60 + 0.03 * w + 0.60 * EASE_OBJ(clamp((f - 442) / 30)) + 0.55 * EASE_OBJ(clamp((f - 526) / 30)) + 0.15 * pulso(f, 566, 10, 26); J.poe(ab, false); J.uL.uBr.value = 0.40 + 0.5 * pulso(f, 526, 12, 36) + 0.06 * w; J.uK.uBr.value = 0.35 + 0.3 * pulso(f, 443, 10, 30); J.uC.uB.value = 0.25;
    const M = this.med; const e = EASE_OBJ(clamp((f - 440) / 26)); M.g.visible = e > 0.002; M.g.scale.setScalar(0.35 * Math.max(e, 1e-3)); M.g.position.set(1.22, 0.50, 2.7); M.g.quaternion.copy(this.cam.quaternion); const v = 0.94 - 0.70 * EASE_CAM(clamp((f - 479) / 44)) + 0.014 * Math.sin(f / 4.2) - 0.10 * EASE_OBJ(clamp((f - 528) / 24)); M.poe(clamp(v)); M.u.uG.value = 0.2 + 0.6 * pulso(f, 483, 10, 36);
    // setas para fora: para cima e para baixo no vão, e para os lados
    const S = this.setas; S.zera(); const q = (k: number) => EASE_OBJ(clamp((f - 561 - 3 * k) / 16)); const an = 0.10 * Math.sin((f - 561) / 5.5); if (f > 560) { S.m.visible = true; const P: [number, number, number, number][] = [[0.02, 0.50, 2.4, 0], [0.02, -0.06, 2.4, Math.PI], [-0.14, 0.22, 2.4, Math.PI / 2], [0, 0, 0, 0]]; P.slice(0, 3).forEach(([x, y, z, r], k) => { const e = q(k); if (e <= 0) return; const d = an + 0.25 * (e - 1); S.poe(x - Math.sin(r) * d, y + Math.cos(r) * d, z, 0.42 * e, 0.42 * e, 0.42 * e, undefined, [0, 0, r]); }); } S.sobe();
    this.frio.poe(0, 0.1, 1.8, 3.6, 0.16 + 0.16 * pulso(f, 526, 12, 40), 0.4); img.centro.set(0, 0, 0); img.raio = 6; img.ao = 0.34;
  }
  estoura(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(LIQ, lz); fx(); this.zeraJ(); const J = this.junta; J.pel.visible = J.cap.visible = J.liq.visible = false; J.g.scale.setScalar(1.15); J.g.position.set(0, 0, -2.2); J.poe(3.6 + 0.08 * Math.sin(f / 19), false); J.uC.uB.value = 0.10; const I = this.inte; I.m.visible = true; const c0 = v3(0, 0.28, 0); I.u.uC.value.copy(c0).setZ(-6); const est = f - 710; const cl = pulso(f, 708, 9, 40); I.u.uK.value = 1.05 + 0.10 * lz; I.u.uOu.value = 0.07 * smooth(632, 700, f) * (1 - smooth(716, 760, f)) + 0.30 * cl;
    const B = this.bolha; const r = 0.26 * EASE_OBJ(clamp((f - 628) / 24)) + 0.30 * smooth(640, 672, f) + 0.46 * EASE_CAM(clamp((f - 666) / 42)); const w = 1 + 0.02 * Math.sin(f / 6); B.m.visible = f > 628 && f < 742; const ro = EASE_OBJ(clamp(est / 30)); B.m.scale.setScalar(Math.max(0.001, r * w * (1 + 0.42 * ro))); B.m.position.copy(c0).add(v3(0, 0.03 * Math.sin(f / 17), 0)); B.u.uS.value = est > 0 ? 0.02 + 0.98 * smooth(0, 20, est) : 0; B.u.uA.value = 1 - smooth(16, 30, est); B.u.uB.value = 0.15 + 0.5 * smooth(670, 700, f) + 0.6 * pulso(f, 706, 8, 24);
    const C = this.choque; C.m.visible = false; const qs = clamp(est / 44); if (qs > 0 && qs < 1) { C.poe(c0, v3(0, 0.25, 1).normalize(), 0.95, 1, (i) => clamp((est - 5 * i) / 40), 1.9, 1.25); }
    // microbolhas: nascem na casca, espalham e somem; e algumas em suspensão antes
    const R = rng(37); for (let i = 0; i < 118; i++) { const a = [R(), R(), R(), R(), R()]; const t = (est - 3 * a[0]) / (46 + 40 * a[1]); if (t <= 0 || t >= 1) continue; const d = v3(a[2] * 2 - 1, a[3] * 2 - 1, a[4] * 2 - 1).normalize(); const D = 0.9 + (1.5 + 2.0 * a[1]) * (1 - (1 - t) ** 2.6); const s = (0.045 + 0.10 * a[0] ** 2) * smooth(0, 0.08, t) * (1 - smooth(0.55, 1, t)); this.micro.poe(c0.x + d.x * D, c0.y + d.y * D + 0.7 * t * t + 0.05 * Math.sin(f / 7 + i), c0.z + d.z * D * 0.8, s, s, s); }
    for (let i = 0; i < 26; i++) { const a = [R(), R(), R(), R()]; const y = ((a[0] * 8 + f * (0.006 + 0.008 * a[1])) % 8) - 4; const k = (0.018 + 0.03 * a[2]) * smooth(0, 1, 4 - Math.abs(y)); this.micro.poe((a[3] - 0.5) * 5 + 0.1 * Math.sin(f / 21 + i), y, -1.5 + 3 * a[1], k, k, k); }
    this.quente.poe(c0.x, c0.y, 0.6, 3.6, 0.10 * smooth(650, 700, f) * (1 - smooth(720, 750, f)) + 0.34 * cl, 0.3); this.frio.poe(0, 0, -2, 7, 0.12, 0.6); this.loc(v3(0, 0.3, 1.0), 1.8, COR.ouro, 0.5 * smooth(650, 700, f) * (1 - smooth(714, 750, f)) + 0.7 * cl); void cam; img.centro.set(0, 0, 0); img.raio = 6; img.ao = 0.24; img.vinh = 0.44;
  }
  /** mesa com as duas mãos em pé, dorso para a câmera, polegares para dentro */
  mesa(o: { cal?: boolean; cont?: boolean; dir?: boolean }) { const S = this.sala; S.g.visible = true; S.es.position.set(9.5, 0, 8); this.peE.visible = true; this.peE.position.set(-XM, 0.84, 0); this.peD.visible = !!o.dir; this.peD.position.set(XM, 0.84, 0); for (const [m, x] of [[this.E, -XM], [this.D, XM]] as [Mao, number][]) { m.limpa(); m.g.visible = m === this.E || !!o.dir; m.esc(1); m.g.rotation.set(0, Math.PI, 0); m.g.position.set(x, YM, 0); } this.carpE.m.visible = this.carpD.m.visible = false; this.cal.g.visible = !!o.cal; this.cal.g.position.set(0.1, 5.6, -7); this.cal.g.scale.setScalar(1.0); this.bloco.visible = !!(o.cal || o.cont); this.bloco.position.set(0.1, 2.8, -7); this.bloco.scale.set(1, 1, 1); this.cont.g.visible = !!o.cont; }
  /** gesto do estalo: dobra e solta o indicador e o médio; k = 0..1 */
  gesto(k: number, w: number): Pose { let p = mixPose(REPOUSO, ABERTA, 0.55); p = soma(p, 1, [52 * k, 62 * k, 30 * k]); p = soma(p, 2, [30 * k, 40 * k, 20 * k]); p = soma(p, 3, [16 * k, 24 * k, 12 * k]); p = soma(p, 4, [10 * k, 16 * k, 8 * k]); p = soma(p, 0, [16 * k, 14 * k, 8 * k]); return p.map((d, i) => [d[0] + 1.4 * Math.sin(w + i * 0.7), d[1] + 1.2 * Math.sin(w + i * 0.7 - 0.5), d[2], d[3]]); }
  anelG(i: number, q: number, j: [number, number], esc = 1) { const E = this.E, a = this.aneisE[i]; if (q <= 0 || q >= 1) { a.g.visible = false; return; } const p = E.mundo(E.jun(...j)), d = E.eixos(j[0], j[1] - 1).d.transformDirection(E.g.matrixWorld); a.poe(p, d, esc * (0.75 + 0.35 * EASE_OBJ(q)) * Math.min(1, q * 7) * (1 - smooth(0.72, 1, q)), 0.9, (n) => clamp(q * 1.25 - 0.18 * n), 1.7, 0.8); }
  consulta(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(SALA, lz); fx(); this.mesa({ cal: true, dir: true }); const k = pulso(f, 866, 14, 9) + pulso(f, 902, 10, 9) + pulso(f, 926, 10, 9); const w = f / 24; this.E.poe(this.gesto(k, w)); this.D.poe(this.gesto(0, w + 1)); const con = EASE_OBJ(clamp((f - 838) / 20)); this.E.u.uCon.value = con * (0.75 + 0.35 * pulso(f, 880, 8, 26) + 0.05 * Math.sin(f / 9));
    [880, 912, 936].forEach((t, i) => this.anelG(i, (f - t) / 34, [1, 1], 1.1)); this.folhas(f, 908, 9, 939); const p = this.E.mundo(this.E.jun(1, 1)); this.quente.poe(-XM, 9, 2, 11, 0.10 * con + 0.12 * pulso(f, 880, 9, 28), 0.3); this.loc(p.add(v3(0, 0, 2)), 2.5, COR.ambar, 0.5 * pulso(f, 878, 9, 30)); img.centro.set(0, 6, -2); img.raio = 14; img.ao = 0.40; img.vinh = 0.40;
  }
  /** folhas do calendário: uma a cada `passo` quadros (cada virada dura 26), a partir de ini */
  folhas(f: number, ini: number, passo: number, fim: number, dur = 26) { const p = [0, 0, 0, 0], n = [0, 0, 0, 0]; const N = Math.floor((fim - ini) / passo); for (let i = 0; i < N; i++) { const q = (f - ini - i * passo) / dur; if (q <= 0) { continue; } const s = i % 4; if (q < 1) { p[s] = q * q * (3 - 2 * q); } n[s] = i; } this.cal.poe(p, n); }
  decadas(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(SALA, lz); fx(); this.mesa({ cal: true, dir: true }); const T_ = [972, 989, 1006, 1023, 1038]; const k = Math.min(1, T_.reduce((a, t) => a + pulso(f, t - 11, 9, 7), 0)); const w = f / 24; const rel = smooth(1041, 1060, f); this.E.poe(mixPose(this.gesto(k, w), REPOUSO, 0.7 * rel)); this.D.poe(this.gesto(0, w + 1)); this.E.u.uCon.value = 0.6 + 0.2 * k;
    T_.forEach((t, i) => { if (i < 4 || f > T_[4]) this.anelG(i % 4, i === 0 && f >= T_[4] ? (f - T_[4]) / 34 : (f - t) / 34, i % 2 ? [2, 1] : [1, 1], 1.15); }); if (f < 966) this.folhas(f, 925, 13, 966, 28); else this.folhas(f, 940, 8.5, 1030, 25); this.cal.cai(clamp((f - 1036) / 40));
    this.quente.poe(-XM, 10, 2, 8, 0.12 + 0.14 * pulso(f, 1003, 9, 30), 0.3); img.centro.set(-1, 7, -3); img.raio = 13; img.ao = 0.40; img.vinh = 0.40;
  }
  conta(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(SALA, lz); fx(); this.mesa({ cont: true, dir: true }); const w = f / 24; this.E.poe(this.gesto(0.55 * pulso(f, 1098, 8, 8) + 0.5 * pulso(f, 1118, 7, 8), w)); this.D.poe(this.gesto(0, w + 1)); const pu = pulso(f, 1176, 10, 28); this.E.u.uCon.value = 0.6 + 0.35 * pu; const C = this.cont; C.g.position.set(1.75, 8.0, 1.2); C.g.scale.setScalar(0.76); C.g.rotation.y = -0.06; this.bloco.position.set(1.75, 3.05, 1.2); this.bloco.scale.set(0.86, 1.09, 0.62); this.D.g.position.set(9.6, YM, -13); this.peD.position.set(9.6, 0.84, -13);
    // tambores: aceleram e param em 36000; depois as unidades seguem devagar (passou de 36 mil)
    const alvo = [3, 6, 0, 0, 0], volt = [1, 2, 4, 6, 8]; const g0 = clamp((f - 1078) / 65); const d = alvo.map((a, k) => { const t = clamp(g0 / (0.80 + 0.05 * k)); const e = t < 0.35 ? t * t * 1.05 : 0.1286 + (1 - 0.1286) * (1 - (1 - (t - 0.35) / 0.65) ** 2.2); return a + volt[k] * 10 * (e - 1); }); d[4] += 3 * smooth(1146, 1206, f) + 0.0; C.poe(d); C.man.rotation.x = -d[4] * 0.6; C.u.uB.value = 0.15 + 0.7 * pulso(f, 1141, 9, 34) + 0.15 * smooth(1141, 1155, f);
    // pilha luminosa de anéis em volta da mão
    const I = this.pilha; I.zera(); I.m.visible = true; for (let i = 0; i < 14; i++) { const q = EASE_OBJ(clamp((f - 1102 - 4.2 * i) / 22)); if (q <= 0) continue; const y = 1.35 + 0.36 * i + 5.0 * (1 - q); const s = lerp(3.4, 2.65 + 0.12 * Math.sin(i * 2.4), q) * (1 + 0.05 * pu * Math.sin(i * 0.9 + f / 5)); const a = Math.min(1, q * 3); I.poe(-XM, y, 0, s * a, s * 0.62 * a, 1.6 * a, undefined, [Math.PI / 2 + 0.05 * Math.sin(i * 1.7), 0.05 * Math.sin(i * 2.9), 0]); } I.sobe(); this.uPi.uK.value = 0.75 + 0.9 * pu + 0.08 * Math.sin(f / 7);
    this.quente.poe(-XM, 4.5, 3, 8, 0.10 * smooth(1104, 1140, f) + 0.20 * pu, 0.3); this.loc(v3(-XM, 4, 3.6), 3, COR.ambar, 0.35 * smooth(1104, 1140, f) + 0.5 * pu); img.centro.set(-1, 5, -1); img.raio = 12; img.ao = 0.40; img.vinh = 0.40;
  }
  raiox(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    const x = EASE_CAM(clamp((f - 1248) / 34)); this.clima(misto(SALA, RAIOX, x), lz); fx(); this.mesa({ dir: true }); this.sala.g.visible = false; const w = f / 24; const sau = 0.35 * smooth(1262, 1280, f) + 0.25 * smooth(1313, 1340, f) + 0.6 * smooth(1383, 1394, f); const lh = lerp(-1, 15.5, EASE_CAM(clamp((f - 1303) / 48))), lk = Math.sin(Math.PI * clamp((f - 1303) / 48)) ** 0.6;
    for (const [m, c, s] of [[this.E, this.carpE, 0], [this.D, this.carpD, 0]] as [Mao, { m: THREE.Object3D }, number][]) { m.poe(mixPose(this.gesto(0, w + s), ABERTA, 0.35)); m.raioX(x, sau); m.u.uVar.value.set(lh, lk); c.m.visible = x > 0.02; } this.E.u.uCon.value = 0.8 * (1 - x);
    const L = this.linha; L.m.visible = lk > 0.01; L.m.position.set(0, lh, 1.6); L.m.scale.set(18, 1.5, 1); L.m.quaternion.copy(cam.quaternion); L.u.uK.value = 0.9 * lk; this.menta.poe(-XM, lh, 1.5, 6, 0.14 * lk, 0.2); this.menta.poe(XM, lh, 1.5, 6, 0.14 * lk, 0.7);
    const O = this.ok; const q = clamp((f - 1363) / 24), e = q <= 0 ? 0 : mola(f, 1363); O.g.visible = q > 0; O.g.scale.setScalar(Math.max(0.001, 1.45 * e)); O.g.position.set(0, 10.6, 1.0); O.g.rotation.set(0, 1.2 * (1 - EASE_OBJ(q)) + 0.08 * Math.sin(f / 11), 0); O.u.uB.value = 0.15 + 0.6 * pulso(f, 1367, 9, 26); this.menta.poe(0, 10.6, 1, 6, 0.26 * Math.min(1, e), 0.4); this.aneis.g.visible = f > 1366; this.aneis.poe(cam, v3(0, 10.6, 1), 1.3, 4.0, (i) => (f - 1368 - 8 * i) / 36, 0.6);
    this.frio.poe(0, 8, -5, 16, 0.12 * x, 0.6); img.centro.set(0, 6, 0); img.raio = 12; img.ao = 0.34; this.fundo.u.uHalo.value.set(0.5, 0.55, 0.9, 1);
  }
  payoff(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(SALA, lz); fx(); this.sala.g.visible = true; this.sala.es.position.set(60, 0, 8); const w = f / 22; const X: [number, number, number][] = [[-7.6, 0, 2], [0, 0, 3], [7.6, 0, 2], [-11.5, 4.2, -9], [-3.9, 4.2, -9.5], [3.9, 4.2, -9.5], [11.5, 4.2, -9]]; this.bloco.visible = true; this.bloco.position.set(0, 2.0, -9.4); this.bloco.scale.set(4.4, 0.78, 1.35);
    this.fila.forEach((m, i) => { const [x, y, z] = X[i]; m.limpa(); m.g.visible = true; m.esc(0.80); m.g.rotation.set(0, Math.PI, 0); m.g.position.set(x, y + 2.85, z); const k = 0.42 * pulso(f, 1481 + (i % 3) * 2, 9, 12); m.poe(this.gesto(k, w + i * 1.3)); this.pes[i].visible = true; this.pes[i].position.set(x, y + 0.84, z); this.pes[i].scale.setScalar(0.9);
      const t0 = 1409 + 1.6 * [1, 0, 1, 3, 2, 2, 3][i]; const q = clamp((f - t0) / 24), e = q <= 0 ? 0 : mola(f, t0); const O = this.oks[i]; O.g.visible = q > 0; O.g.scale.setScalar(Math.max(0.001, 1.32 * e)); O.g.position.set(x, y + 2.85 + 3.6, z + 1.5); O.g.quaternion.copy(cam.quaternion); O.g.rotateY(1.3 * (1 - EASE_OBJ(q))); O.u.uB.value = 0.12 + 0.65 * pulso(f, 1412, 9, 26) + 0.25 * pulso(f, 1483, 9, 20); this.menta.poe(x, y + 6.4, z + 2, 5, (0.12 + 0.18 * pulso(f, 1412, 9, 26)) * Math.min(1, e), 0.3); });
    const M = this.mito, m = f < 1437 ? 0 : mola(f, 1437); const des = smooth(1467, 1488, f); M.g.visible = m > 0.001 && des < 0.999; M.u.uS.value = des; M.u.uB.value = 0.12 + 0.4 * pulso(f, 1442, 9, 26); const fr = v3(...camera(f).alvo).lerp(cam.position, 0.42); const up = v3(0, 1, 0).applyQuaternion(cam.quaternion); M.g.position.copy(fr).addScaledVector(up, 1.15 + 3 * (1 - Math.min(1, m))); M.g.quaternion.copy(cam.quaternion); M.g.rotateZ(0.07 * Math.sin(f / 7)); const ms = 1.0; M.g.scale.setScalar(Math.max(0.001, ms * Math.min(1.12, m))); this.lar.poe(M.g.position.x, M.g.position.y, M.g.position.z, 6, 0.20 * Math.min(1, m) * (1 - des), 0.3);
    const R = rng(71); for (let i = 0; i < 240; i++) { const r = [R(), R(), R(), R(), R(), R()]; const q = clamp((f - 1467 - 14 * r[0]) / (26 + 20 * r[1])); if (q <= 0 || q >= 1) continue; const s = (0.05 + 0.09 * r[2]) * smooth(0, 0.12, q) * (1 - smooth(0.4, 1, q)) * ms; const p = v3((r[3] - 0.5) * 3.5 * ms, (r[4] - 0.5) * 4.6 * ms, 0.3).add(v3((r[3] - 0.5) * 5 * q, (r[4] - 0.4) * 4 * q + 1.2 * q, 2.0 * r[5] * q)).applyQuaternion(cam.quaternion).add(M.g.position); this.po.poe(p.x, p.y, p.z, s, s, s, undefined, [i, q * 6, 0]); }
    { const fo = clamp(m) * (1 - smooth(1474, 1488, f)); img.foco = lerp(img.foco, camera(f).d * 0.60, fo); img.abre = lerp(img.abre, 5, fo); } img.centro.set(0, 6, -3); img.raio = 18; img.ao = 0.40; img.vinh = 0.38;
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
void (0 as unknown as P3);
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
