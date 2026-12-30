// Cena 3D do Short "cabelo-preso": busto escultural de costas com o cabelo fio a fio, macro do couro cabeludo, corte dos folículos, linha do
// tempo das noites e as trocas de penteado, tudo num ThreeCanvas só; cada quadro é recalculado a partir do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Imagem, type OpImagem, criaFundo } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { criaEstalo } from "../../../kit/estalar-dedos/mao";
import { criaCalendario, criaOk } from "../../../kit/estalar-dedos/objetos";
import { COR, Fios, G, Inst, Nevoa, type P3, type Pacote, T, lin, naTela, solido, v3 } from "../../../kit/cabelo-preso/base";
import { Cabelo, criaBusto, criaContorno, criaElastico, criaTensao } from "../../../kit/cabelo-preso/cabelo";
import { Bloco, ELA_M, type EstFol, Macro, PROF, geoSeta, matFio, matSeta } from "../../../kit/cabelo-preso/corte";
import { criaLua, criaRelogio, criaRotulo, criaTrilho } from "../../../kit/cabelo-preso/objetos";
import { ROTULO_S05, SELO_S06 } from "./Textos";
import { CORTES, EASE_CAM, EASE_OBJ, NEST, PASSO, TOTAL, type V3, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth, trilho } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const ESTUDIO: Clima = { key: c3(1.06, 0.97, 0.88), ceu: c3(0.20, 0.25, 0.40), chao: c3(0.06, 0.06, 0.11), fre: c3(0.20, 0.21, 0.28), rim: c3(0.62, 0.86, 1.45), a: lin(COR.noite), b: lin("#40599F", 0.9), kd: [-0.62, 0.62, 0.50], fd: [0.60, 0.15, 0.75], rd: [0.62, 0.45, -0.66] };
const PERFIL: Clima = { ...ESTUDIO, kd: [0.62, 0.66, 0.36], fd: [0.85, 0.10, -0.35], rd: [-0.5, 0.55, 0.66] };
const MACRO: Clima = { ...ESTUDIO, key: c3(0.92, 0.84, 0.76), fre: c3(0.15, 0.15, 0.18), rim: c3(0.20, 0.26, 0.42), kd: [-0.50, 0.70, 0.52] };
const CORTE: Clima = { ...ESTUDIO, key: c3(0.88, 0.83, 0.77), fre: c3(0.18, 0.18, 0.21), rim: c3(0.32, 0.44, 0.75), kd: [-0.52, 0.52, 0.68], b: lin("#40589A") };
const dirK = (g: number, p: number, f = 0) => Math.sin(((g + f) / p) * 2 * Math.PI);

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 200); img?: Imagem; fundo = criaFundo();
  h: Cabelo; h2: Cabelo; bu; bu2; A = new THREE.Group(); B = new THREE.Group(); ela = criaElastico(); fof = criaElastico(COR.vinho, 1); ten; con; pe: THREE.Vector3; ax: THREE.Vector3; pf: THREE.Vector3; af: THREE.Vector3;
  mac = new Macro(); elaM = criaElastico(); uS = { uB: { value: 0 } }; seta = new Inst(geoSeta(), matSeta(this.uS), 60); rel = criaRelogio(); lua = criaLua();
  blo = new Bloco(30, 14.5, 13, [-5.4, -1.8, 1.8, 5.4]); fio = new Fios(28, 40, 14, matFio()); caco = new Inst(new THREE.IcosahedronGeometry(1, 1), solido({ cor: COR.cabelo, k: 1.6, rug: 0.3, esp: 0.7 }), 60);
  b5 = new Bloco(30, 14.5, 9, [0]); aneis = criaEstalo(3); rot = criaRotulo(["ALOPECIA", "POR TRAÇÃO"], 104, 58, 40, "vidro"); selo = criaRotulo(["PODE SER", "PERMANENTE"], 78, 56, 34, "laranja");
  est = Array.from({ length: NEST }, () => new Bloco(5.0, 9.4, 4.0, [0], 0.9)); luas = Array.from({ length: NEST }, () => criaLua()); tri = criaTrilho(NEST, PASSO); cal = criaCalendario(); ok = criaOk(); ondas = criaEstalo(4);
  quente = new Nevoa(60, COR.ambar, true, 43); lar = new Nevoa(60, COR.laranja, true, 43); menta = new Nevoa(20, COR.menta, true, 44); alvo = new Nevoa(40, "#FFFFFF", true, 45); poe = new Nevoa(80, "#BFD0F5", true, 42); nev: Nevoa[]; todos: THREE.Object3D[];
  constructor(pk: Pacote) {
    this.h = new Cabelo(pk); this.h2 = new Cabelo(pk); this.bu = criaBusto(pk, this.h); this.bu2 = criaBusto(pk, this.h2); this.ten = criaTensao(pk); this.con = criaContorno(pk);
    const e = pk.ela_p.a as Float32Array; this.pe = v3(e[0], e[1], e[2]); this.ax = v3(e[3], e[4], e[5]); this.pf = v3(e[6], e[7], e[8]); this.af = v3(e[9], e[10], e[11]);
    this.A.add(this.bu.m, this.h.m, this.ten.m, this.con.m); this.B.add(this.bu2.m, this.h2.m, this.fof.g); this.fof.g.position.copy(this.pf); this.fof.g.quaternion.setFromUnitVectors(v3(0, 0, 1), this.af); this.fof.g.scale.setScalar(0.62); this.h2.poe("B"); this.selo.g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.userData.prof = undefined; });
    this.todos = [this.A, this.B, this.ela.g, this.mac.g, this.elaM.g, this.rel.g, this.lua.m, this.blo.g, this.fio.m, this.b5.g, this.aneis.g, this.rot.g, this.selo.g, ...this.est.map((b) => b.g), ...this.luas.map((l) => l.m), this.tri.m, this.cal.g, this.ok.g, this.ondas.g];
    this.nev = [this.quente, this.lar, this.menta, this.alvo]; (this.alvo.p.material as THREE.ShaderMaterial).fragmentShader = "precision highp float;varying vec3 vD;uniform vec3 uCor;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;gl_FragColor=vec4(uCor,(exp(-r*r*7.)*.6+exp(-r*r*40.))*smoothstep(1.,.6,r)*vD.y);}"; for (const n of this.nev) (n.p.material as THREE.ShaderMaterial).depthTest = false;
    this.cena.add(this.fundo.m, ...this.todos, this.seta.m, this.caco.m, ...this.nev.map((n) => n.p), this.poe.p);
  }
  clima(a: Clima, k: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.16 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.14 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.20 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.42 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.30 * k); }
  loc(p: THREE.Vector3, r: number, cor: string, k: number) { G.uLoc.value.set(p.x, p.y, p.z, r); G.uLocCor.value.copy(lin(cor)).multiplyScalar(k); }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.05; cam.far = Math.max(60, c.d * 4); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= CORTES[7] ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; for (const n of [...this.nev, this.poe]) n.zera(); this.seta.zera(); this.caco.zera(); this.h.u.uRalo.value = 0; this.h.u.uDor.value.set(0, 0, 3); this.h.u.uBri.value = 0; this.h.u.uSolto.value = P === "S08" ? 1 : P === "S07" ? smooth(1240, 1285, f) : 0; this.h2.u.uSolto.value = 1; this.h2.u.uBri.value = 0; this.con.m.visible = false; this.ten.m.visible = false; this.A.position.set(0, 0, 0);
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.72, 0.98); FU.uHalo.value.set(0.5, 0.52, 0.85, 1);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(1, 0.30, 0).applyQuaternion(cam.quaternion).normalize(); G.uFx.value.set(fx * c.d * 0.34 + dir.dot(v3(...c.alvo)), c.d * 0.085, fk * 0.42); G.uFxCor.value.setRGB(0.95, 0.98, 1.10);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.34, ao: 0.16, centro: v3(0, -0.8, 0), raio: 4.0 };
    { const S = rng(5), esc = c.d / 21, a_ = (c.az * Math.PI) / 180, rx = Math.cos(a_), rz = -Math.sin(a_), dx = Math.sin(a_), dz = Math.cos(a_); for (let i = 0; i < 22; i++) { const r = [S(), S(), S(), S()], w = (g / TOTAL) * Math.PI * 2, a = Math.round(3 + 5 * r[0]); const h = esc * ((r[1] - 0.5) * 6.4 + 0.25 * Math.sin(w * a + r[2] * 6)), pr = -esc * (4 + 3 * r[3]); this.poe.poe(c.alvo[0] + rx * h + dx * pr, c.alvo[1] + esc * ((r[2] - 0.4) * 9 + 0.35 * Math.cos(w * a + r[3] * 6)), c.alvo[2] + rz * h + dz * pr, esc * (0.05 + 0.07 * r[0]), 0.42 * (0.6 + 0.4 * Math.sin(w * (a + 3) + r[1] * 6)), r[0]); } }
    if (P === "S01" || P === "S09") this.gancho(f, g, P === "S09", lz, cam, c.d);
    if (P === "S02") this.raiz(f, lz, cam, c.d, img);
    if (P === "S03") this.corte(f, lz, img);
    if (P === "S04") this.testa(f, lz, cam, c.d);
    if (P === "S05") this.alopecia(f, lz, cam, c.d, img);
    if (P === "S06") this.noites(f, lz, cam, c.d, img);
    if (P === "S07") this.dor(f, lz, cam, img);
    if (P === "S08") this.solto(f, lz, cam, img);
    for (const n of [...this.nev, this.poe]) n.sobe(H); this.seta.sobe(); this.caco.sobe(); return img;
  }
  poeEla(s: number, desce = 0, gira = 0) { const E = this.ela.g; E.visible = true; E.position.copy(this.pe).addScaledVector(this.ax, 0.075); E.quaternion.setFromUnitVectors(v3(0, 0, 1), this.ax); E.rotateZ(gira); E.scale.set(s, s, 1 + (1 - s) * 0.8); void desce; }
  /** setinhas que correm pelas linhas de tensão até o elástico */
  setas(fase: number, k: number, tam = 0.30) { const a = [0, 0, 0], b = [0, 0, 0]; for (let l = 0; l < this.ten.nl; l++) { const t = (((fase + l * 0.37) % 1) + 1) % 1; this.ten.ponto(l, t * 0.86, a); this.ten.ponto(l, t * 0.86 + 0.03, b); const e = tam * k * smooth(0, 0.16, t) * (1 - smooth(0.84, 1, t)); const n = v3(a[0], a[1] - 0.1, a[2]).normalize().multiplyScalar(0.045); this.seta.poe(a[0] + n.x, a[1] + n.y, a[2] + n.z, e, e, e, [b[0] - a[0], b[1] - a[1], b[2] - a[2]]); } }
  gancho(f: number, g: number, s9: boolean, lz: number, cam: THREE.PerspectiveCamera, d: number) {
    this.clima(ESTUDIO, lz); const ap = pulso(g, 35, 10, 60), pul = pulso(g, 74, 10, 34), bl = pulso(g, 114, 14, 40), av = pulso(g, 136, 12, 26); const volta = s9 ? EASE_CAM(clamp((f - 1446) / 40)) : 1; const osc = dirK(g, 130);
    this.A.visible = true; this.h.poe("T", "T", undefined, [0.10 * osc + 0.30 * bl * Math.sin((g - 114) / 9), 0.05 * dirK(g, 195) + 0.12 * bl - 0.10 * ap], 1 * osc); this.h.u.uBri.value = 0.35 * ap + 0.25 * lz; this.poeEla(1 + 0.02 * osc - 0.13 * ap, 0, 0.35 * ap); this.ela.u.uB.value = 0.3 * ap;
    const T_ = this.ten; T_.m.visible = true; T_.u.uC.value = 1; T_.u.uK.value = 0.75 + 0.15 * osc + 0.9 * pul + 0.5 * ap + 0.4 * av; T_.u.uF.value = g / 65; T_.poe(0.0165 * (0.5 + 0.5 * volta) * (1 + 0.55 * pul + 0.25 * ap + 0.25 * av)); this.uS.uB.value = 0.2 + 0.8 * pul; this.setas(g / 65 + 0.30, 0.6 + 0.4 * volta, 0.27 + 0.08 * pul);
    const p = this.pe; this.lar.poe(p.x, p.y - 0.1, p.z + 0.3, 3.4, 0.10 + 0.16 * pul + 0.10 * ap, 0.2); this.loc(v3(p.x - 0.2, p.y + 0.35, p.z + 0.5), 0.8, COR.laranja, 0.35 + 0.5 * pul + 0.3 * ap);
    if (!s9) { const q = f < 112 ? 0 : mola(f, 112, 30); if (q > 0.001) { const L = this.lua.m; L.visible = true; const u = naTela(cam, L, 900 + 60 * (1 - Math.min(1, q)), 720, d * 1.5); L.scale.setScalar(82 * u * q); L.rotateY(0.5 + f / 200); this.lua.u.uB.value = 0.55; } }
  }
  raiz(f: number, lz: number, cam: THREE.PerspectiveCamera, d: number, img: OpImagem) {
    this.clima(MACRO, lz); const M = this.mac; M.g.visible = true; const pu = 0.12 + 0.18 * EASE_OBJ(clamp((f - 197) / 30)) + 0.70 * EASE_OBJ(clamp((f - 322) / 34)) + 0.05 * Math.sin(f / 9); M.poe(clamp(pu), 0.10 * Math.sin(f / 5) + 0.25 * pulso(f, 197, 8, 30) * Math.sin(f / 2.6)); M.u.uK.value = 0.5 * lz;
    const E = this.elaM.g; E.visible = true; E.position.set(...ELA_M); E.lookAt(2, 0, 6); E.scale.setScalar(13.5 * (1 - 0.06 * pu));
    const k = EASE_OBJ(clamp((f - 236) / 16)); this.uS.uB.value = 0.35 + 0.6 * pulso(f, 237, 10, 26) + 0.4 * pulso(f, 322, 10, 24); if (k > 0) { const a = [0, 0, 0], b = [0, 0, 0]; let n = 0; for (let i = 0; i < M.raizes.length && n < 22; i++) { const [x, , z] = M.raizes[i]; if (Math.abs(x) > 8 || z < -9 || z > 7 || M.sorte[i] < 0.62) continue; n++; const t = ((f / 62 + M.sorte[i] * 7) % 1); const tt = 0.045 + 0.24 * t; M.curva(i, tt, a, pu, 0); M.curva(i, tt + 0.01, b, pu, 0); const e = 2.3 * k * smooth(0, 0.18, t) * (1 - smooth(0.78, 1, t)); this.seta.poe(a[0], a[1] + 0.75, a[2] + 0.35, e * 0.62, e, e * 0.62, [b[0] - a[0], b[1] - a[1], b[2] - a[2]]); } this.lar.poe(0, 3, -3, 16, 0.10 * k + 0.10 * pulso(f, 237, 10, 26), 0.3); }
    // relógio e lua presos ao quadro
    const er = EASE_OBJ(clamp((f - 252) / 26)); const R = this.rel; if (er > 0.001) { R.g.visible = true; const u = naTela(cam, R.g, lerp(-240, 262, er), 905 + 10 * Math.sin(f / 17), d * 0.62); R.g.scale.setScalar(150 * u); R.g.rotateY(0.28 + 0.06 * Math.sin(f / 23)); R.g.rotateZ(0.04 * Math.sin(f / 13)); const gi = 5.2 * EASE_CAM(clamp((f - 268) / 100)); R.minu.rotation.z = -Math.PI * 2 * gi - 0.6; R.hora.rotation.z = -(Math.PI * 2 * gi) / 6 - 2.2; }
    const ql = (f - 262) / 104; if (ql > 0) { const L = this.lua.m; L.visible = true; const e = clamp(ql); const u = naTela(cam, L, lerp(-140, 960, EASE_OBJ(e) * 0.55 + e * 0.45), 800 - 110 * Math.sin(Math.PI * (0.15 + 0.7 * e)), d * 0.75); L.scale.setScalar(96 * u); L.rotateY(f / 60); this.lua.u.uB.value = 0.5; }
    img.centro.set(0, 2, -4); img.raio = 16; img.ao = 1.1; img.foco = lerp(d + 1, d, clamp((f - 160) / 40));
  }
  corte(f: number, lz: number, img: OpImagem) {
    this.clima(CORTE, lz); const B = this.blo; B.g.visible = true; const fr = smooth(518, 546, f), ap = EASE_OBJ(clamp((f - 398) / 22)); const e: EstFol[] = B.xs.map((_, i) => ({ q: (1 - 0.40 * EASE_OBJ(clamp((f - 520 - i * 3) / 26))) * (0.94 + 0.06 * ap), fr, inc: 0.050 + 0.012 * Math.sin(f / 14 + i) })); B.poe(e); B.fol.forEach((o) => (o.u.uB.value = 0.6 * pulso(f, 400, 10, 34) + 0.35 * pulso(f, 520, 8, 16))); B.uc.uB.value = 0.5 * pulso(f, 440, 8, 30) + 0.6 * pulso(f, 520, 8, 30);
    const R = rng(19); B.boca.zera(); const F = this.fio; F.m.visible = true; let k = 0; const reto = (x: number, z: number, t: number, o: number[], v: number) => { const s = t; o[0] = x + 0.36 * s * 15 * (0.5 + 0.5 * s) + v * Math.sin(s * 9) * s; o[1] = s * 15; o[2] = z - s * 1.2; };
    for (let i = 0; i < 4; i++) { const [tx] = B.topo(i, e[i]); const w = e[i].q, vib = 0.05 * Math.sin(f / 4 + i * 2) * (0.6 + pulso(f, 420, 16, 10)); const t0 = [440, 447, 443, 452][i], sb = [0.40, 0.30, 0.46, 0.36][i]; const q = clamp((f - t0) / 70), qr = f < t0 ? 0 : 1 - Math.exp(-(f - t0) / 9) * Math.cos((f - t0) / 5.5);
      // parte de baixo: recua e curva para o lado
      F.poe(k++, (t, o) => { reto(tx, 0.05, t * sb, o, vib); o[0] -= qr * 1.25 * t * t * (i % 2 ? 0.7 : 1); o[1] -= qr * 0.55 * t * t; }, (t) => 0.205 * w * (1 - 0.35 * qr * smooth(0.9, 1, t)));
      // parte de cima: solta-se, gira e cai para fora do quadro
      const cx = tx + 6 * q * q + 2.2 * q * (i % 2 ? 1 : 0.4), gi = -(1.5 + 0.5 * i) * q * q - 0.35 * q, dy = 5.5 * q - 26 * q * q, dz = 5 * q; F.poe(k++, (t, o) => { const o0 = [0, 0, 0], m = [0, 0, 0]; reto(0, 0.05, sb + (1 - sb) * t, o0, vib); reto(0, 0.05, sb + (1 - sb) * 0.4, m, vib); const X = o0[0] - m[0] - qr * 0.5 * Math.sin(t * 3), Y = o0[1] - m[1]; o[0] = cx + m[0] + X * Math.cos(gi) - Y * Math.sin(gi); o[1] = m[1] + dy + X * Math.sin(gi) + Y * Math.cos(gi); o[2] = 0.05 + dz + o0[2] * (1 - q); }, (t) => (q >= 1 ? 0 : 0.205 * w * (1 - 0.35 * Math.min(1, qr) * smooth(0.1, 0, t))));
      const o = [0, 0, 0]; reto(tx, 0.05, sb, o, 0); const fl = pulso(f, t0 - 2, 8, 16); this.alvo.poe(o[0], o[1], o[2] + 0.6, 3.0, 0.8 * fl, 0.5); for (let j = 0; j < 9; j++) { const r = [R(), R(), R(), R()]; const s = clamp((f - t0) / (24 + 14 * r[0])); if (s <= 0 || s >= 1) continue; const a = r[1] * 6.28, v = 2.6 * r[2] + 0.8; this.caco.poe(o[0] + Math.cos(a) * v * s, o[1] + Math.sin(a) * v * s - 3 * s * s, o[2] + 0.8 * r[3] + s, 0.09 * (1 - s) + 0.01, 0.05 * (1 - s) + 0.01, 0.06 * (1 - s) + 0.01, undefined, [s * 6, j, 0]); } }
    const S = rng(8); while (k < 28) { const x = (S() - 0.5) * 22, z = -2.0 - 9 * S(), h = S(); F.poe(k++, (t, o) => reto(x, z, t, o, 0.05 * Math.sin(f / 6 + h * 9)), () => 0.17); B.boca.poe(x, 0.02, z, 0.9, 0.9, 0.9); } F.fim(); B.boca.sobe();
    img.centro.set(0, -1, -3); img.raio = 17; img.ao = 1.0;
  }
  testa(f: number, lz: number, cam: THREE.PerspectiveCamera, d: number) {
    this.clima(PERFIL, lz); this.A.visible = true; const ra = 0.36 * EASE_CAM(clamp((f - 650) / 40)) + 0.30 * EASE_CAM(clamp((f - 735) / 26)); this.h.poe("T", "T", undefined, [0.05 * Math.sin(f / 20), 0.06 * Math.sin(f / 26)], Math.sin(f / 21)); this.h.u.uRalo.value = ra; this.h.u.uBri.value = 0.4 * lz; this.poeEla(1);
    const C = this.con; const a = EASE_CAM(clamp((f - 600) / 34)); C.m.visible = a > 0.001; C.u.uC.value = a * 1.02; C.u.uK.value = 0.35 + 0.8 * pulso(f, 612, 10, 34) + 0.6 * pulso(f, 652, 10, 30) + 0.8 * pulso(f, 743, 9, 26) + 0.1 * Math.sin(f / 8); this.quente.poe(0.5, 0.45, -0.85, 2.0, (0.16 + 0.22 * pulso(f, 612, 10, 34) + 0.2 * pulso(f, 743, 9, 26)) * a, 0.4); this.loc(v3(1.0, 0.55, -0.95), 0.6, COR.ambar, 0.55 * a);
    const L = this.cal.g, e = EASE_OBJ(clamp((f - 672) / 26)); if (e > 0.001) { L.visible = true; const u = naTela(cam, L, lerp(1420, 842, e), 985, d * 0.86); L.scale.setScalar(46 * u); L.rotateY(-0.30); L.rotateX(0.08); L.rotateZ(0.025 * Math.sin(f / 15)); const N = 5; const p: number[] = [0, 0, 0, 0], n: number[] = [0, 0, 0, 0]; for (let i = 0; i < N; i++) { const q = clamp((f - 698 - i * 11) / 24); if (q > 0 && q < 1) { p[i % 4] = EASE_CAM(q); n[i % 4] = i; } else if (q >= 1) n[i % 4] = Math.max(n[i % 4], i + 1); } this.cal.poe(p, n); }
  }
  alopecia(f: number, lz: number, cam: THREE.PerspectiveCamera, d: number, img: OpImagem) {
    this.clima(CORTE, lz); const B = this.b5; B.g.visible = true; const e: EstFol = { q: 1.22, fr: 0.12, inc: 0.19 + 0.05 * EASE_OBJ(clamp((f - 780) / 40)) + 0.014 * Math.sin(f / 9) }; B.poe([e]); B.fol[0].u.uB.value = 0.30 * pulso(f, 807, 10, 30) + 0.5 * pulso(f, 872, 10, 26); B.uc.uB.value = 0.45 + 0.7 * pulso(f, 807, 10, 30) + 0.4 * pulso(f, 872, 10, 26);
    const [tx] = B.topo(0, e); B.boca.zera(); const F = this.fio; F.m.visible = true; const S = rng(4); for (let k = 0; k < 28; k++) { const x = k ? (S() - 0.5) * 24 : tx, z = k ? -2.2 - 6 * S() : 0.05; F.poe(k, (t, o) => { o[0] = x + 7.5 * t * (0.6 + 0.4 * t) + 0.05 * Math.sin(f / 5 + k) * t; o[1] = 14 * t; o[2] = z; }, () => (k ? 0.16 : 0.27)); if (k) B.boca.poe(x, 0.02, z, 0.9, 1.1, 0.9); } F.fim(); B.boca.sobe();
    const a = EASE_OBJ(clamp((f - 783) / 24)); const pp = pulso(f, 807, 10, 30); this.aneis.poe(v3(0.55, -3.4, 1.15), v3(0, 0.05, 1).normalize(), 3.0 * a * (1 + 0.06 * Math.sin(f / 6) + 0.12 * pp), 0.9 + 0.8 * pp, (i) => ((f - 778) / 52 + i / 3) % 1, 0.42, 0.8 * a); (this.aneis.m.material as THREE.ShaderMaterial).uniforms.uCor.value.copy(lin(COR.laranja)); this.lar.poe(0.5, -3.4, 1, 11, 0.10 * a + 0.16 * pp, 0.4);
    const s = EASE_OBJ(clamp((f - 868) / 20)); this.uS.uB.value = 0.4 + 0.7 * pulso(f, 872, 10, 26); if (s > 0) { const n = v3(e.inc * PROF + 0.4, PROF, 0).normalize(); this.seta.poe(-0.95 + n.x * (-6.4 + 1.2 * s), n.y * (-6.4 + 1.2 * s), 1.5, 3.3 * s, 4.3 * s, 3.3 * s, [n.x, n.y, 0]); }
    const R = this.rot, q = f < 832 ? 0 : mola(f, 832, 26, 0.7); if (q > 0.001) { const o = ROTULO_S05; R.g.visible = true; const sa = smooth(894, 906, f); const u = naTela(cam, R.g, (o.x0 + o.x1) / 2 + 700 * (1 - Math.min(1.02, q)), (o.y0 + o.y1) / 2 - 40 * sa, d * 0.80); const es = Math.min((o.x1 - o.x0) / R.W, (o.y1 - o.y0) / R.H); R.g.scale.setScalar(u * es * (0.9 + 0.1 * Math.min(1.05, q))); R.g.rotateY(-0.5 * (1 - Math.min(1, q)) + 0.05 * Math.sin(f / 16)); R.g.rotateX(-0.03); R.u.uB.value = smooth(872, 902, f); }
    img.centro.set(0, -2, -2); img.raio = 16; img.ao = 1.0;
  }
  noites(f: number, lz: number, cam: THREE.PerspectiveCamera, d: number, img: OpImagem) {
    this.clima(CORTE, lz); const x = trilho(f); const fim = EASE_CAM(clamp((f - 1030) / 30)); this.tri.m.visible = true; this.tri.m.position.set(0, -10.2, -2.2); const F = this.fio; F.m.visible = true; let k = 0; this.tri.u.uX.value = x + 0.5;
    for (let i = 0; i < NEST; i++) { const ult = i === NEST - 1; const q = ult ? lerp(0.42, 0.17, fim) : [1.12, 0.88, 0.64][i]; const px = i * PASSO, perto = Math.exp(-(((x - px) / 5) ** 2)); const inc = 0.10 * q + 0.018 * Math.sin(f / 10 + i); const B = this.est[i]; B.g.visible = true; B.g.position.set(px, 0.25 * Math.sin(f / 24 + i * 1.3), 0); const e: EstFol = { q, fr: clamp((1.1 - q) * 0.9), inc }; B.poe([e]); B.uc.uB.value = 0.25 * perto; B.fol[0].u.uB.value = 0.25 * perto; const [tx] = B.topo(0, e); B.boca.zera(); B.boca.sobe(); const ab = ult ? 1 - fim : 1;
      const L = 5.6 * Math.min(1, q) * ab, w = 0.20 * q * ab; F.poe(k++, (t, o) => { o[0] = px + tx + 1.9 * t * t * Math.min(1, q); o[1] = B.g.position.y + L * t; o[2] = 0.05; }, (t) => w * (1 - 0.5 * smooth(0.9, 1, t)));
      const l = this.luas[i]; l.m.visible = true; l.m.position.set(px + 0.3, 8.2 + 0.35 * Math.sin(f / 21 + i), -2.5); const en = EASE_OBJ(clamp((f - 907 + 30 - i * 2) / 22)); l.m.scale.setScalar(1.35 * en * (1 + 0.12 * perto)); l.m.rotation.set(0.2, f / 90 + i, 0.1); l.u.uB.value = 0.12 + 0.55 * perto; this.poe.poe(px + 0.3, 8.6, -4, 9, 0.12 * perto, 0.2 + i * 0.1); }
    while (k < 28) F.poe(k++, (_, o) => { o[0] = o[2] = 0; o[1] = -50; }, () => 0); F.fim();
    const s = f < SELO_S06.ini ? 0 : mola(f, SELO_S06.ini, 24, 0.62); if (s > 0.001) { const o = SELO_S06, S = this.selo; S.g.visible = true; const pu = pulso(f, 1080, 10, 26); const u = naTela(cam, S.g, (o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, d * 0.86); const es = Math.min((o.x1 - o.x0) / S.W, (o.y1 - o.y0) / S.H); S.g.scale.setScalar(u * es * s * (1 + 0.03 * pu)); S.g.rotateZ(0.35 * (1 - Math.min(1, s)) - 0.02); S.g.rotateX(0.05 * Math.sin(f / 14)); S.g.rotateY(0.08 * Math.sin(f / 19)); S.u.uB.value = pulso(f, 1038, 9, 26) * 0.7 + pu; this.lar.poe(S.g.position.x, S.g.position.y, S.g.position.z - 1, 17, 0.10 * Math.min(1, s) + 0.18 * pu, 0.3); }
    img.centro.set(x, -1, -1); img.raio = 17; img.ao = 1.0;
  }
  dor(f: number, lz: number, cam: THREE.PerspectiveCamera, img: OpImagem) {
    this.clima(ESTUDIO, lz); this.A.visible = true; const sol = 1228; const en = smooth(1132, 1152, f), sai = 1 - smooth(1262, 1286, f); const pu = pulso(f, 1141, 8, 30) + 0.8 * pulso(f, 1186, 9, 30);
    this.h.u.uDor.value.set((f - 1112) / 46, clamp((0.62 + 0.30 * pu + 0.08 * Math.sin(f / 7)) * en * sai), 0.35 + 2.9 * EASE_OBJ(clamp((f - 1132) / 46)));
    const t = clamp((f - sol) / 46); this.h.poe("T", "S", (so, s, di) => EASE_CAM(clamp(t * 1.75 - 0.30 * so - 0.30 * s - 0.08 * di)), [0.10 * Math.sin(f / 19) + 0.16 * Math.exp(-Math.max(0, f - 1262) / 16) * Math.sin(Math.max(0, f - 1262) / 5), 0.05 * Math.sin(f / 23)], Math.sin(f / 20), 1.0); this.h.u.uBri.value = 0.3 * lz + 0.4 * smooth(1262, 1290, f);
    // elástico: abre, escorrega pelo cabelo e cai para fora do quadro
    const q = clamp((f - sol) / 44); this.poeEla(1 + 0.75 * EASE_OBJ(clamp((f - sol) / 16)) - 0.10 * pulso(f, 1210, 12, 8)); const E = this.ela.g; E.position.addScaledVector(this.ax, 1.0 * EASE_OBJ(clamp((f - sol) / 18))); E.position.y += 0.5 * q - 6.8 * q * q; E.position.z += 0.9 * q; E.position.x -= 0.7 * q; E.rotateX(2.6 * q); E.rotateY(1.4 * q); E.visible = q < 1; this.ela.u.uB.value = 0.25 * pu + 0.4 * pulso(f, 1222, 8, 12);
    this.ondas.poe(this.pe.clone().addScaledVector(this.ax, 0.12), this.ax, 0.34 * en * sai, 0.5, (i) => ((f - 1112) / 46 + i / 4) % 1, 3.6, 0.85 * en * sai * (1 + 0.4 * pu)); this.ondas.m.visible = false; const w = this.ondas.g; w.visible = en * sai > 0.01 && f < 1290; const p = this.pe; this.quente.poe(p.x, p.y - 0.1, p.z + 0.2, 4.2, (0.08 + 0.12 * pu) * en * sai, 0.3); this.loc(v3(p.x - 0.3, p.y + 0.4, p.z + 0.6), 0.9, COR.ambar, (0.25 + 0.3 * pu) * en * sai);
    // luas da linha do tempo ao fundo: ficam para trás na órbita
    for (let i = 0; i < 4; i++) { const l = this.luas[i]; l.m.visible = true; l.m.position.set(3.4 + i * 2.3, 0.95 + 0.06 * Math.sin(f / 22 + i), -6.5); l.m.scale.setScalar(0.42); l.m.rotation.set(0.2, f / 80 + i, 0); l.u.uB.value = 0.35; } void cam; void img;
  }
  solto(f: number, lz: number, cam: THREE.PerspectiveCamera, img: OpImagem) {
    this.clima(ESTUDIO, lz); this.A.visible = true; const ba = pulso(f, 1402, 12, 34); this.h.poe("S", "S", undefined, [0.07 * Math.sin(f / 15) + 0.16 * ba * Math.sin((f - 1402) / 7), 0.05 * Math.sin(f / 19) + 0.08 * ba], Math.sin(f / 17)); this.h.u.uBri.value = 0.25 * lz + 0.3 * ba;
    const e = EASE_OBJ(clamp((f - 1330) / 34)); if (e > 0.0005) { this.B.visible = true; this.B.position.set(lerp(7.5, 1.62, e), -0.12, 1.25); this.B.rotation.y = -0.30 * (1 - e) - 0.05; this.h2.poe("B", "B", undefined, [0.05 * Math.sin(f / 18 + 1), 0.02 * Math.sin(f / 14)], Math.sin(f / 19)); this.h2.u.uBri.value = 0.25 * lz + 0.2 * ba; }
    const q = f < 1364 ? 0 : mola(f, 1364, 26); if (q > 0.001) { const O = this.ok.g; O.visible = true; const uo = naTela(cam, O, 868, 1062, cam.position.length() * 0.74); O.rotateY(1.4 * (1 - EASE_OBJ(clamp((f - 1364) / 22))) + 0.12 * Math.sin(f / 13)); O.scale.setScalar(92 * uo * Math.max(0.001, q)); this.ok.u.uB.value = 0.15 + 0.65 * pulso(f, 1368, 9, 26); this.menta.poe(O.position.x, O.position.y, O.position.z, 330 * uo, 0.16 * Math.min(1, q) + 0.22 * pulso(f, 1368, 9, 26), 0.3); }
    img.centro.set(0.7, -1, 1); img.raio = 4.6;
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
void T; void (0 as unknown as P3);
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
