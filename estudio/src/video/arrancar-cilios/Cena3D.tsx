// Cena 3D do Short "arrancar-cilios": borda da pálpebra com cílios, olho em perfil, corte do folículo, Palito e mergulho no poro, tudo num
// ThreeCanvas só; cada quadro é recalculado a partir do número do quadro.
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo, lin } from "../../../kit/braço/luz";
import { rng } from "../../../kit/oleo/base";
import { Nevoa } from "../../../kit/cabelo-molhado/pecas";
import { criaAneisF } from "../../../kit/ranger-dentes/cabeca";
import { criaPalito } from "../../../kit/ranger-dentes/palito";
import { COR, Fios, RUIDO, mix, solido, T } from "../../../kit/arrancar-cilios/malha";
import { type Estado, NEUTRO, criaBorda } from "../../../kit/arrancar-cilios/borda";
import { type EstadoC, criaArco, criaBacterias, criaCorteFol, criaSetaT } from "../../../kit/arrancar-cilios/corte";
import { criaOlhoPerfil } from "../../../kit/arrancar-cilios/olho";
import { criaGlobo } from "../../../kit/parar-de-piscar/globo";
import { CAB, EASE_CAM, EASE_OBJ, PK, TOTAL, camera, clamp, faixaBat, lerp, luzBat, mola, planoDe, posDe, pulso, smooth, type V3 } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color; kd: V3; fd: V3; rd: V3 };
const ESTUDIO: Clima = { key: c3(0.90, 0.83, 0.76), ceu: c3(0.17, 0.22, 0.36), chao: c3(0.05, 0.05, 0.09), fre: c3(0.12, 0.14, 0.21), rim: c3(0.46, 0.70, 1.20), a: lin(COR.noite), b: lin("#40599F", 0.9), kd: [-0.70, 0.52, 0.50], fd: [0.75, 0.10, 0.65], rd: [0.55, 0.45, -0.70] };
const CORTE: Clima = { ...ESTUDIO, key: c3(0.84, 0.79, 0.74), fre: c3(0.19, 0.20, 0.27), b: lin("#40589A"), kd: [-0.42, 0.62, 0.66], fd: [0.7, 0.0, 0.7] };
const FRIO: Clima = { ...CORTE, key: c3(0.72, 0.80, 0.86), ceu: c3(0.17, 0.26, 0.38), fre: c3(0.17, 0.22, 0.29), b: lin("#3A6A9C") };
const misto = (a: Clima, b: Clima, t: number): Clima => ({ key: a.key.clone().lerp(b.key, t), ceu: a.ceu.clone().lerp(b.ceu, t), chao: a.chao.clone().lerp(b.chao, t), fre: a.fre.clone().lerp(b.fre, t), rim: a.rim.clone().lerp(b.rim, t), a: a.a.clone().lerp(b.a, t), b: a.b.clone().lerp(b.b, t), kd: a.kd.map((x, i) => lerp(x, b.kd[i], t)) as V3, fd: a.fd, rd: a.rd });
const LADO: Clima = { ...ESTUDIO, kd: [0.35, 0.62, 0.70], fd: [0.9, 0.0, 0.2], rd: [-0.5, 0.45, -0.55] };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 120); img?: Imagem; fundo = criaFundo();
  borda = criaBorda(); corte = criaCorteFol(); olho = criaOlhoPerfil(); globo = criaGlobo(); pal = criaPalito(); par = new THREE.Group();
  bact = criaBacterias(46); arco = criaArco(9, 1.72); setas = [criaSetaT(COR.tensao), criaSetaT(COR.tensao), criaSetaT(COR.tensao)]; aneis = criaAneisF(5, COR.coral, 0.022);
  dedo: Fios; ponta: THREE.Mesh; mao: THREE.Mesh; alerta: Fios; uAl = { value: 0 }; bico: THREE.Mesh;
  quente = new Nevoa(40, COR.tensao, true, 43); coral = new Nevoa(30, COR.coral, true, 43); menta = new Nevoa(30, COR.menta, true, 44); frio = new Nevoa(16, COR.nervo, true, 44); poe = new Nevoa(80, "#BFD0F5", true, 42);
  uEsc = { value: 0 }; todos: THREE.Object3D[];
  constructor() {
    this.globo.u.uPal.value = 0; this.globo.m.scale.setScalar(6);
    const md = () => solido({ cor: "#3A271A", k: 1.05, rug: 0.45, esp: 0.45, extra: "em+=uCor*.10;" }); this.dedo = new Fios(1, 60, 20, md()); this.ponta = T(new THREE.SphereGeometry(1, 40, 28), md()); this.mao = T(new THREE.SphereGeometry(1, 40, 28), md());
    this.alerta = new Fios(1, 60, 12, solido({ cor: COR.coral, k: 0.9, rug: 0.3, esp: 0.5, unis: { uAl: this.uAl }, decl: "uniform float uAl;", extra: "if(vUv.x>uAl)discard;float q=fract(vUv.x*3.-uT*1.6);em+=uCor*(.22+.45*smoothstep(.5,.9,q)*smoothstep(1.,.92,q));" }), false); this.bico = T(new THREE.ConeGeometry(0.17, 0.36, 28), solido({ cor: COR.coral, k: 0.9, rug: 0.3, esp: 0.5, emis: COR.coral, emisK: 0.35 }), false);
    // o Palito escurece até virar o próprio fundo quando a câmera chega ao poro (nada some de um quadro para o outro)
    const F = this.fundo.u, us = { uEsc: this.uEsc, fA: F.uA, fB: F.uB, fHalo: F.uHalo, fFase: F.uFase, fRes: { value: new THREE.Vector2(1080, 1920) } }; this.resU = us.fRes;
    this.pal.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (!m || m.userData.esc) return; m.userData.esc = true; Object.assign(m.uniforms, us); const s = m.fragmentShader; const fim = s.lastIndexOf("}");
      m.fragmentShader = s.slice(0, fim).replace("void main(){", `uniform float uEsc,fFase;uniform vec3 fA,fB;uniform vec4 fHalo;uniform vec2 fRes;
vec3 fundoAqui(){vec2 p=gl_FragCoord.xy/fRes;p.y=(p.y-.5)*1.78+.5;vec2 h=vec2(fHalo.x,(fHalo.y-.5)*1.78+.5);float d=length(p-h)/fHalo.z;float w=6.2832*fFase;float nn=vn(vec3(p*2.2+vec2(cos(w),sin(w))*.5,sin(w)*.6))*.6+vn(vec3(p*4.7-vec2(sin(w),cos(w))*.6,cos(w)*.5))*.4;return mix(fB,fA,smoothstep(0.,1.,d))*(.72+.56*nn)*fHalo.w;}
void main(){`) + "gl_FragColor=mix(gl_FragColor,vec4(fundoAqui(),1.),uEsc);}"; });
    // pálpebra do outro olho: a mesma malha
    const B = this.borda; for (const m of [B.M.m, B.F.m]) { const k = new THREE.Mesh(m.geometry, m.material); k.userData.prof = m.userData.prof; k.frustumCulled = false; this.par.add(k); }
    this.todos = [this.borda.g, this.corte.g, this.olho.g, this.globo.m, this.pal.g, this.par, this.bact.m, this.arco.g, ...this.setas.map((s) => s.m), this.aneis.g, this.dedo.m, this.ponta, this.mao, this.alerta.m, this.bico];
    for (const n of [this.quente, this.coral, this.menta, this.frio]) (n.p.material as THREE.ShaderMaterial).depthTest = false;
    this.cena.add(this.fundo.m, ...this.todos, ...[this.quente, this.coral, this.menta, this.frio, this.poe].map((n) => n.p));
  }
  resU: { value: THREE.Vector2 };
  clima(a: Clima, lz: number) { const k = lz; G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.20 * k); G.uCeu.value.copy(a.ceu).multiplyScalar(1 + 0.14 * k); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre).multiplyScalar(1 + 0.24 * k); G.uRim.value.copy(a.rim); G.uKeyDir.value.set(...a.kd).normalize(); G.uFrenteDir.value.set(...a.fd).normalize(); G.uRimDir.value.set(...a.rd).normalize(); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.50 * k); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.34 * k); }
  zeraBorda() { const u = this.borda.u; u.uRz.value.set(0, 0, 0, 0); u.uOnda.value.set(0, 0); u.uPo.value.set(0, 0, 0.2, 0); u.uHa.value = u.uTe.value = u.uSe.value = u.uFr.value = u.uCic.value = u.uBr.value = 0; u.uAn.value.set(-1, 0); this.borda.uc.uQ.value = this.borda.uc.uTo.value = 0; }
  quadro(f: number, H: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.06; cam.far = Math.max(60, c.d * 3); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1515 ? f - TOTAL : f; G.uT.value = g / 60; for (const o of this.todos) o.visible = false; for (const n of [this.quente, this.coral, this.menta, this.frio, this.poe]) n.zera(); this.zeraBorda(); this.uEsc.value = 0; this.resU.value.set(H * 9 / 16, H);
    const lz = luzBat(f), [fx, fk] = faixaBat(f); const FU = this.fundo.u; FU.uFase.value = (g / TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.72, 0.98); FU.uHalo.value.set(0.46, 0.66, 0.80, 1);
    G.uLocCor.value.setRGB(0, 0, 0); const dir = G.uFxDir.value.set(0.92, 0.30, -0.25).normalize(); const faixa = (larg: number, amp: number, forca: number) => G.uFx.value.set(fx * amp + dir.dot(v3(...c.alvo)), larg, fk * forca); G.uFxCor.value.setRGB(0.95, 0.98, 1.10);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 1.0, vinh: 0.40, ao: 0.34, centro: v3(0, 0.3, 0), raio: 6.0 };
    // poeira de estúdio fora de foco, sempre em movimento
    { const S = rng(5); const esc = c.d / 21; for (let i = 0; i < 20; i++) { const r = [S(), S(), S(), S()]; const w = (g / TOTAL) * Math.PI * 2; const a = Math.round(3 + 5 * r[0]); this.poe.poe(c.alvo[0] + esc * ((r[1] - 0.5) * 6.4 + 0.25 * Math.sin(w * a + r[2] * 6)), c.alvo[1] + esc * ((r[2] - 0.35) * 8 + 0.35 * Math.cos(w * a + r[3] * 6)), c.alvo[2] - esc * (1.5 + 2.5 * r[3]), esc * (0.05 + 0.07 * r[0]), 0.42 * (0.6 + 0.4 * Math.sin(w * (a + 3) + r[1] * 6)), r[0]); } }
    if (P === "S01" || P === "S09") this.gancho(f, g, P === "S09", lz, img, () => faixa(1.0, 4.4, 0.55));
    if (P === "S02") this.protege(f, lz, img, () => faixa(0.8, 3.0, 0.55));
    if (P === "S03") this.arranca(f, cam, lz, img, () => faixa(1.2, 5.0, 0.50));
    if (P === "S04") this.entrada(f, cam, lz, img, () => faixa(0.8, 3.2, 0.55));
    if (P === "S05") this.tercol(f, c.d, cam, lz, img, () => faixa(0.8, 3.2, 0.55 * smooth(818, 832, f)));
    if (P === "S06") this.semanas(f, lz, img, () => faixa(1.2, 5.0, 0.50));
    if (P === "S07") this.cicatriz(f, cam, lz, img, () => faixa(1.0, 4.0, 0.50));
    if (P === "S08") this.torto(f, cam, lz, img, () => faixa(1.0, 4.2, 0.60));
    for (const n of [this.quente, this.coral, this.menta, this.frio, this.poe]) n.sobe(H); return img;
  }
  /** g = quadro contado a partir do quadro 0 (negativo antes do loop) */
  gancho(f: number, g: number, s9: boolean, lz: number, img: OpImagem, fx: () => void) {
    this.clima(ESTUDIO, lz); fx(); const B = this.borda, u = B.u; B.g.visible = true; const ac = s9 ? EASE_CAM(clamp((f - 1576) / 34)) : 1; const osc = Math.sin((g / 75) * 2 * Math.PI);
    const forte = 0.80 * pulso(g, 28, 11, 40) + 1.0 * pulso(g, 88, 11, 46) + 0.35 * pulso(g, 122, 10, 30) + (s9 ? 0.5 * pulso(g, -44, 10, 30) : 0); const pux = ac * (0.80 + 0.035 * osc + 0.10 * Math.min(1, forte));
    B.poe({ ...NEUTRO, puxa: pux, tenda: ac * (0.46 + 0.035 * osc + 0.26 * forte), fase: g / TOTAL });
    const K = ac * (0.80 + 0.10 * osc + 0.75 * forte); u.uRz.value.set(0, 0, 0, K); u.uFas.value = g / 50; const p = clamp((g - 58) / 52); u.uOnda.value.set(0.2 + 5.2 * p, Math.sin(Math.PI * p) ** 0.7 * 1.0); B.uc.uQ.value = K * 0.9; u.uBr.value = 0.6 * lz;
    G.uLoc.value.set(0, 0.35, 1.7, 1.0); G.uLocCor.value.copy(lin(COR.tensao)).multiplyScalar(0.62 * K); this.quente.poe(0, 0.30, 1.0, 1.35, 0.20 * K, 0.2); this.quente.poe(0, -0.55, 1.4, 1.1, 0.14 * K, 0.5); img.raio = 5.4; img.ao = 0.30;
  }
  protege(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima({ ...ESTUDIO, kd: [0.45, 0.62, 0.62], fd: [0.8, -0.1, -0.2], rd: [-0.55, 0.45, 0.2] }, lz); fx(); const O = this.olho, U = O.gl.u; O.g.visible = true; const ve = 0.25 * smooth(180, 210, f) + 0.95 * smooth(255, 270, f) * (1 - 0.6 * smooth(300, 330, f)); O.poe(f, ve);
    O.uW.uF.value = f / 62 + 0.8 * smooth(255, 320, f); O.uW.uA.value = 0.24 * smooth(172, 196, f) + 0.76 * smooth(255, 269, f) - 0.45 * smooth(312, 340, f); U.uFilme.value = 0.07 + 0.30 * pulso(f, 292, 12, 60) + 0.06 * smooth(292, 306, f); U.uBrilho.value = 1.1 + 0.75 * pulso(f, 293, 12, 50); U.uAro.value = 0.10 + 0.75 * pulso(f, 293, 12, 60); U.uLus.value = f < 293 ? -9 : lerp(-0.9, 1.2, clamp((f - 293) / 44)); U.uPup.value = 0.17;
    const k = pulso(f, 293, 12, 50); this.frio.poe(0.1, 0.05, 1.25, 1.9, 0.10 + 0.24 * k, 0.4); img.centro.set(0, 0.1, 0.3); img.raio = 2.6; img.ao = 0.11; this.fundo.u.uHalo.value.set(0.5, 0.56, 0.82, 1);
  }
  baseC = (f: number): EstadoC => ({ sobe: 0, tam: 1, fio: 1, cic: 0, estica: 0, fase: f / TOTAL, treme: 0, nervo: 1 });
  zeraCorte() { const C = this.corte; C.g.visible = true; C.u.uTr.value.set(0, 0); C.u.uMe.value = C.u.uAl.value = C.u.uCic.value = C.u.uVz.value = 0; C.uH.uQ.value = C.uH.uMh.value = 0; C.uB.uAc.value = 0.55; C.uB.uPal.value = 0; C.uC.uCr.value = 0; C.uC.uBr.value = 0; C.C.m.visible = false; C.uN.uV.value = 1; C.uN.uF.value = 0; }
  arranca(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(CORTE, lz); fx(); this.zeraCorte(); const C = this.corte; const e = this.baseC(f); const t1 = EASE_OBJ(clamp((f - 389) / 26)), so = EASE_OBJ(clamp((f - 429) / 26)), s2 = EASE_CAM(clamp((f - 462) / 50)), s3 = EASE_CAM(clamp((f - 496) / 56));
    e.sobe = 0.30 * t1 + 0.05 * Math.sin(f / 3.1) * t1 * (1 - smooth(424, 432, f)) + 1.05 * so + 1.5 * s2 + 10 * s3; e.estica = t1 * (1 - so) + 0.25 * so; e.treme = 0.6 * t1 * (1 - smooth(428, 446, f)); e.nervo = 1 - EASE_OBJ(clamp((f - 429) / 22)); C.poe(e); const yb = -3.45 + e.sobe;
    C.uB.uAc.value = 0.55 + 0.6 * t1 + 0.5 * pulso(f, 428, 9, 36); C.uH.uQ.value = 0.9 * t1; C.uN.uK.value = 0.35 + 0.75 * t1 * (1 - 0.75 * smooth(440, 490, f)) + 0.5 * pulso(f, 428, 8, 30); C.uN.uF.value = f / 42; C.u.uAl.value = 0.42 * t1 + 0.45 * pulso(f, 428, 9, 40) + 0.25 * smooth(462, 476, f) + 0.18 * pulso(f, 503, 10, 30); C.u.uVz.value = smooth(470, 520, f);
    const p = f < 462 ? 0 : (f - 462) / 74; C.u.uTr.value.set(p * 1.75, smooth(462, 471, f) * (1 - 0.6 * smooth(520, 550, f)) * 0.95); C.u.uTr0.value = -3.35;
    const hk = 0.30 * t1 + 0.22 * pulso(f, 428, 9, 40); this.quente.poe(0, yb, 0.5, 2.6, hk * (1 - 0.6 * s3), 0.3); this.quente.poe(0, yb + 1.2, 0.5, 1.6, hk * 0.5, 0.7); this.coral.poe(0, -3.4, 0.4, 2.4, 0.26 * smooth(430, 445, f), 0.4); this.coral.poe(0, 0.05, 0.4, 1.8, 0.30 * smooth(520, 545, f), 0.9);
    G.uLoc.value.set(0, yb, 1.3, 0.9); G.uLocCor.value.copy(lin(COR.tensao)).multiplyScalar(0.75 * t1 + 0.6 * pulso(f, 428, 9, 36)); this.aneis.g.visible = true; this.aneis.poe(cam, v3(0, -3.3, 0.35), 0.3, 1.7, (i) => (f - 430 - 7 * i) / 40, 0.55); img.centro.set(0, -1.2, 0); img.raio = 7.2; img.ao = 0.30; this.fundo.u.uHalo.value.set(0.5, 0.80, 0.75, 1);
  }
  entrada(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(misto(ESTUDIO, { ...ESTUDIO, key: c3(0.52, 0.60, 0.86), fre: c3(0.12, 0.17, 0.30), b: lin("#3B56A6") }, EASE_CAM(clamp((f - 732) / 30))), lz); fx(); const B = this.borda, u = B.u; B.g.visible = true; const ha = 0.30 + 0.70 * smooth(594, 606, f); const pul = pulso(f, 668, 10, 18) + 0.8 * pulso(f, 690, 9, 20) + 0.6 * pulso(f, 720, 9, 22); const r = 0.27 + 0.055 * pul + 0.010 * Math.sin(f / 9);
    const bal = pulso(f, 668, 14, 70); B.poe({ ...NEUTRO, some: 1, poros: [{ x: 0, r, fundo: 1.15 }], fase: f / TOTAL, vento: 0.9 * bal }); u.uPo.value.set(0, 0, r, 1); u.uHa.value = ha * (0.85 + 0.12 * Math.sin(f / 8) + 0.5 * pul); u.uAn.value.set(f < 596 ? -1 : ((f - 596) / 70) , 0.55 * (1 - smooth(650, 672, f))); if (f >= 666) u.uAn.value.set((f - 666) / 60, 0.5 * (1 - smooth(716, 740, f)));
    const l = [0, 0, 0]; B.sup(0, 0, NEUTRO, l); const c0 = v3(l[0], l[1], l[2]); this.coral.poe(c0.x, c0.y + 0.1, c0.z + 0.3, 1.9, 0.20 * ha + 0.22 * pul, 0.3); G.uLoc.value.set(c0.x, c0.y + 0.5, c0.z + 0.6, 0.6); G.uLocCor.value.copy(lin(COR.coral)).multiplyScalar(0.7 * ha + 0.5 * pul);
    this.setas.forEach((s, i) => { const k = EASE_OBJ(clamp((f - 629 - 5 * i) / 20)); const sai = EASE_CAM(clamp((f - 726 - 3 * i) / 24)); s.m.visible = k > 0.001 && sai < 1; const a = [0, 0.82, -0.82][i]; const dist = [0.42, 1.0, 1.0][i] + 2.6 * (1 - k) + 0.13 * Math.sin((f - 640) / 7) * k + 3.0 * sai; s.m.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), -a)); const d = v3(0, 1, 0).applyQuaternion(s.m.quaternion); s.m.position.copy(c0).add(v3(0, 0.05, 0.55)).addScaledVector(d, dist); s.m.scale.setScalar(0.62 * (0.5 + 0.5 * k)); s.u.uA.value = Math.min(1, k * 1.6) * (1 - sai); }); img.raio = 4.6; img.ao = 0.28; this.fundo.u.uHalo.value.set(0.5, 0.70, 0.8, 1);
  }
  tercol(f: number, d: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(ESTUDIO, lz); fx(); const B = this.borda, u = B.u; B.g.visible = true; const esc = smooth(787, 801, f); this.uEsc.value = esc; const pa = f < 802; const p = this.pal; p.g.visible = this.par.visible = pa;
    if (pa) {
      p.g.position.set(...CAB); p.g.scale.setScalar(PK); p.g.rotation.set(0, 0, 0); p.cab.position.set(0, 0, 0); p.cab.rotation.set(0, 0, 0); p.cab.scale.setScalar(1); p.uX.value = p.uDor.value = p.uMx.value = 0; p.rosto.visible = true; p.rostoEm(1 - 0.75 * pulso(f, 764, 4, 6), 0.30, 1); p.rosto.traverse((o) => { if (Math.abs(o.scale.x - 0.046) < 1e-6) o.scale.z = 0.034; }); const re = 0.01 * Math.sin(f / 15);
      p.corpo([[0, -1.62, 0], [0.01, -1.0, 0.01], [0, -0.44, 0]], [[[0, -0.64 + re, 0], [-0.34, -0.98, 0.06], [-0.46, -1.46, 0.16]], [[0, -0.64, 0], [0, -0.7, 0], [0, -0.74, 0]]], [[[-0.02, -1.62, 0], [-0.16, -2.1, 0.1], [-0.18, -2.7, 0]], [[0.02, -1.62, 0], [0.16, -2.1, 0.1], [0.18, -2.7, 0]]], 0.064); this.par.position.set(2 * CAB[0], 0, 0);
    }
    // braço e dedo que chegam ao olho e depois saem inteiros pela direita
    const che = EASE_OBJ(clamp((f - 756) / 34)), sai = EASE_CAM(clamp((f - 846) / 38)); const vis = sai < 1; this.dedo.m.visible = this.ponta.visible = this.mao.visible = vis; const dv = v3(0.80, 0.46, 0.40).normalize(); const tip = v3(1.50, 1.02, 2.0).addScaledVector(v3(0.55, -0.80, 0.25), 24 * (1 - che)).addScaledVector(v3(0.96, 0.28, 0.0), 26 * sai); tip.x += 0.05 * Math.sin(f / 6) * che; tip.y += 0.05 * Math.cos(f / 7) * che;
    if (vis) { const rd = 0.92; const m = tip.clone().addScaledVector(dv, 11); const om = v3(CAB[0], CAB[1] - 0.62 * PK, CAB[2]), co = v3(CAB[0] + 0.62 * PK, CAB[1] - 0.52 * PK, CAB[2] + 0.30 * PK); const ar = new THREE.CatmullRomCurve3([om, co, m], false, "centripetal"); const q = v3(0, 0, 0); this.dedo.poe(0, (t, o) => { if (t < 0.72) ar.getPoint(t / 0.72, q); else q.lerpVectors(m, tip, (t - 0.72) / 0.28); o[0] = q.x; o[1] = q.y; o[2] = q.z; }, (t) => (t < 0.68 ? 0.036 * PK : mix(0.036 * PK, rd, smooth(0.68, 0.78, t)))); this.dedo.fim(); this.ponta.position.copy(tip); this.ponta.scale.setScalar(rd); this.mao.position.copy(m); this.mao.scale.setScalar(0.050 * PK); }
    // bactérias: presas na ponta do dedo, depois em fila para dentro do poro
    const R = rng(31), l = [0, 0, 0]; B.sup(0, 0, NEUTRO, l); const po = v3(l[0], l[1], l[2]), N = 46; this.bact.m.visible = f < 900; for (let i = 0; i < N; i++) { const r = [R(), R(), R(), R(), R()]; const a = r[0] * 6.28, h = mix(-0.2, 0.95, r[1]); const eix = dv.clone().negate(); const t1 = v3(0, 0, 1).cross(eix).normalize(), t2 = eix.clone().cross(t1); const w = Math.sqrt(Math.max(0, 1 - h * h)); const fora = 1.0 + 0.10 * r[4]; const ini = tip.clone().addScaledVector(eix, h * fora).addScaledVector(t1, w * Math.cos(a) * fora).addScaledVector(t2, w * Math.sin(a) * fora);
      const vai = i < 34; const q = vai ? clamp((f - 824 - i * 1.05 - 3 * r[2]) / 24) : 0; const e = q * q * (3 - 2 * q); const x = v3(0, 0, 0); if (vai && q > 0) { const mei = po.clone().add(v3(0.35 * (r[2] - 0.5) + 0.35, 1.0 + 0.5 * r[3], 0.95)); const fun = po.clone().add(v3(0.16 * (r[2] - 0.5), -0.75, -0.35)); const boca = po.clone().add(v3(0.10 * (r[3] - 0.5), 0.10, 0.12)); if (e < 0.75) { const k = e / 0.75; x.copy(ini).multiplyScalar((1 - k) ** 2).addScaledVector(mei, 2 * k * (1 - k)).addScaledVector(boca, k * k); } else x.lerpVectors(boca, fun, (e - 0.75) / 0.25); } else x.copy(ini); x.x += 0.02 * Math.sin(f / 5 + i); x.y += 0.02 * Math.cos(f / 6 + i * 2);
      this.bact.poe(i, x.x, x.y, x.z, (0.095 + 0.065 * r[4]) * (1 - 0.35 * smooth(0.6, 1, e)) * (vai ? 1 - smooth(0.93, 1, e) : 1), f / 20 + i); } this.bact.fim();
    const inc = clamp(mola(f, 866, 24, 0.6), 0, 1.12), cal = EASE_CAM(clamp((f - 938) / 30)); const pul = pulso(f, 905, 9, 20) + 0.8 * pulso(f, 924, 9, 18); const fe = 1 - smooth(864, 878, f); const r = 0.28 * fe; B.poe({ ...NEUTRO, some: 1, poros: [{ x: 0, r, fundo: 1.15 * smooth(0, 0.4, fe) }], tercol: inc * (1 + 0.07 * pul) * (1 - 0.55 * cal), fase: f / TOTAL });
    u.uPo.value.set(0, 0, Math.max(r, 0.02), smooth(0, 0.3, fe)); u.uHa.value = smooth(800, 830, f) * 0.95 * fe; u.uTe.value = inc * (1 - 0.50 * cal) + 0.25 * pul; u.uAn.value.set(f < 872 ? -1 : f < 903 ? (f - 872) / 36 : (f - 903) / 44, f < 903 ? 0.8 * (1 - smooth(890, 903, f)) : 0.95 * (1 - smooth(935, 958, f)));
    this.coral.poe(po.x, po.y + 0.4, po.z + 0.9, 3.0, (0.22 * inc + 0.25 * pul) * (1 - 0.5 * cal), 0.3); G.uLoc.value.set(po.x + 0.3, po.y + 1.3, po.z + 1.6, 1.0); G.uLocCor.value.copy(lin(COR.bact)).multiplyScalar(0.45 * pulso(f, 828, 12, 40)).add(lin(COR.coral).multiplyScalar(0.35 * inc * (1 - cal) + 0.4 * pul));
    const z = clamp(Math.log(d / 13) / Math.log(325 / 13)); img.raio = 4.6 * (105 / 4.6) ** z; img.centro.set(mix(0, CAB[0] + 6, z), mix(0.3, CAB[1] - 14, z), mix(0, CAB[2], z)); img.ao = 0.28; void cam; this.fundo.u.uHalo.value.set(0.5, 0.62, 0.85, 1);
  }
  semanas(f: number, lz: number, img: OpImagem, fx: () => void) {
    this.clima(FRIO, lz); fx(); this.zeraCorte(); const C = this.corte, e = this.baseC(f); const nb = clamp(mola(f, 1002, 26, 0.7), 0, 1.08); e.tam = 0.42 + 0.58 * nb; const cr = f < 1043 ? 0.10 * nb : f < 1118 ? lerp(0.10, 0.52, smooth(1040, 1122, f) * 0.5 + 0.5 * clamp((f - 1043) / 75)) : lerp(0.52, 0.985, EASE_CAM(clamp((f - 1118) / 44))); e.fio = cr; e.nervo = 1; C.poe(e);
    const me = 0.10 + 0.90 * smooth(1003, 1016, f) - 0.25 * smooth(1040, 1070, f) + 0.45 * pulso(f, 1041, 10, 34) + 0.40 * pulso(f, 1117, 9, 30); C.u.uMe.value = me; C.uH.uMh.value = me; C.uB.uAc.value = 0.35 + 0.5 * nb; C.uN.uK.value = 0.30 + 0.4 * nb; C.uN.uF.value = f / 46; this.menta.poe(0, -3.5, 0.5, 3.4, 0.30 * me, 0.3); const yt = -3.1 + 6.6 * cr; this.menta.poe(0, Math.min(yt, 0.4), 0.4, 0.9, 0.45 * smooth(1043, 1055, f) * (1 - smooth(1122, 1150, f)), 0.8); this.menta.poe(0, 0.25, 0.4, 2.2, 0.36 * pulso(f, 1115, 10, 34), 0.1);
    const A = this.arco; A.g.visible = true; A.g.position.set(0, 0.42, -0.6); A.l.forEach((b, i) => { const en = EASE_OBJ(clamp((f - 955 - i * 1.2) / 22)); const ac = smooth(1079 + i * 9.5, 1088 + i * 9.5, f); const po = pulso(f, 1079 + i * 9.5, 9, 16); b.u.uK.value = ac; const s = (0.6 + 0.4 * en) * (0.90 + 0.10 * ac + 0.18 * po); b.m.scale.setScalar(s); const [px, py] = b.m.userData.p as number[]; b.m.position.set(px * (1 + 0.03 * po), py * (1 + 0.03 * po) + 0.03 * Math.sin(f / 16 + i * 0.6), 0); this.menta.poe(px, py + 0.42, -0.4, 1.3, 0.20 * ac * (0.6 + 0.4 * Math.sin(f / 10 + i)) + 0.25 * po, i * 0.11); });
    G.uLoc.value.set(0, -3.3, 1.2, 0.9); G.uLocCor.value.copy(lin(COR.menta)).multiplyScalar(0.55 * me); img.centro.set(0, -1.2, 0); img.raio = 7.2; img.ao = 0.30; this.fundo.u.uHalo.value.set(0.5, 0.80, 0.8, 1);
  }
  cicatriz(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    this.clima(misto(CORTE, { ...CORTE, key: c3(0.62, 0.56, 0.54), fre: c3(0.13, 0.13, 0.18) }, smooth(1312, 1336, f)), lz); fx(); this.zeraCorte(); const C = this.corte, e = this.baseC(f); const px = 0.6 * pulso(f, 1184, 8, 16) + pulso(f, 1209, 7, 11) + pulso(f, 1229, 7, 12) + 0.55 * pulso(f, 1262, 7, 14) + 0.4 * pulso(f, 1292, 7, 14); const vb = pulso(f, 1210, 8, 42);
    e.cic = 0.40 * EASE_CAM(clamp((f - 1244) / 40)) + 0.60 * EASE_OBJ(clamp((f - 1282) / 34)); e.sobe = 0.55 * px * (1 - 0.6 * e.cic); e.estica = 0.8 * px; e.treme = 0.9 * vb * (0.6 + 0.4 * px); e.tam = 1 - 0.20 * smooth(1284, 1305, f) - 0.26 * EASE_CAM(clamp((f - 1318) / 26)); e.fase = f / TOTAL; C.C.m.visible = f > 1240; C.poe(e);
    C.u.uCic.value = smooth(1246, 1296, f); C.uC.uCr.value = 1.02 * clamp((f - 1244) / 58); C.uC.uBr.value = 0.10 + 0.7 * pulso(f, 1282, 9, 34) + 0.55 * smooth(1320, 1336, f); C.u.uAl.value = 0.12 + 0.95 * pulso(f, 1208, 9, 12) + 0.95 * pulso(f, 1229, 8, 26) + 0.40 * pulso(f, 1260, 9, 24) + 0.30 * pulso(f, 1290, 9, 26); C.uH.uQ.value = 0.25 + 0.8 * px; C.uB.uAc.value = 0.6 + 0.4 * px - 0.35 * smooth(1300, 1340, f); C.uB.uPal.value = 0.8 * smooth(1284, 1330, f); C.uN.uK.value = (0.45 + 0.7 * px) * (1 - 0.7 * smooth(1300, 1335, f)); C.uN.uF.value = f / 36;
    const cen = smooth(1318, 1334, f); this.coral.poe(0, -3.0, 0.5, 3.6, 0.10 + 0.24 * vb + 0.10 * e.cic, 0.3); this.quente.poe(0, -3.3, 0.5, 2.4, 0.34 * cen, 0.6); G.uLoc.value.set(0, -3.1, 1.7, 0.9); G.uLocCor.value.copy(lin(COR.tensao)).multiplyScalar(0.3 * px + 1.1 * cen + 0.5 * pulso(f, 1282, 9, 30)); this.aneis.g.visible = true; this.aneis.poe(cam, v3(0, -3.2, 0.4), 0.4, 2.3, (i) => (f < 1240 ? (f - 1211 - 9 * i) / 34 : f < 1300 ? (f - 1249 - 8 * i) / 36 : (f - 1322 - 9 * i) / 44), 0.6);
    img.vinh = 0.40 + 0.35 * cen; img.centro.set(0, -2.6, 0); img.raio = 6.4; img.ao = 0.28; this.fundo.u.uHalo.value.set(0.5, 0.9, 0.7, 1);
  }
  torto(f: number, cam: THREE.Camera, lz: number, img: OpImagem, fx: () => void) {
    const fr = smooth(1478, 1494, f); this.clima(misto(LADO, { ...LADO, key: c3(0.62, 0.70, 0.88), fre: c3(0.12, 0.18, 0.30) }, 0.75 * fr), lz); fx(); const B = this.borda, u = B.u; B.g.visible = true; const cur = clamp(mola(f, 1371, 26, 0.62), 0, 1.08); const tq = 0.55 + 0.45 * cur + 0.012 * Math.sin(f / 8) * cur; B.poe({ ...NEUTRO, sela: 1, torto: tq, fase: f / TOTAL });
    u.uSe.value = 1; u.uCic.value = 1; u.uFr.value = 0.85 * fr + 0.35 * pulso(f, 1449, 12, 34) + 0.15 * Math.sin(f / 9) * fr; B.uc.uTo.value = 0.8 * smooth(1412, 1424, f) + 0.6 * pulso(f, 1380, 9, 26); const O = this.globo, U = O.u; O.m.visible = true; O.m.position.set(0.2, 2.3, -7.75); O.m.rotation.set(0.05, 0.02, 0); U.uFilme.value = 0.07; U.uBrilho.value = 1.0; U.uPup.value = 0.17 + 0.012 * pulso(f, 1382, 8, 30); U.uCoral.value = 0.10 + 0.25 * smooth(1382, 1400, f);
    const S = B.cilio(0, { ...NEUTRO, sela: 1, torto: tq, fase: f / TOTAL }); const n = S.length / 3; const al = EASE_OBJ(clamp((f - 1412) / 26)), sai = 1 - smooth(1462, 1482, f); this.alerta.m.visible = al > 0.001 && sai > 0.001; this.uAl.value = al;
    const pt = (t: number, o: number[]) => { const q = mix(3, n - 4, t), i = Math.floor(q), k = q - i; const a = i * 3, b = (i + 1) * 3; let dy = S[b + 1] - S[a + 1], dz = S[b + 2] - S[a + 2]; const L = Math.hypot(dy, dz) || 1; dy /= L; dz /= L; const af = 0.42; o[0] = mix(S[a], S[b], k) + 0.10; o[1] = mix(S[a + 1], S[b + 1], k) + af * -dz; o[2] = mix(S[a + 2], S[b + 2], k) + af * dy; }; if (al > 0.001) { this.alerta.poe(0, pt, (t) => 0.050 * sai * (1 - 0.25 * t) + 1e-4); this.alerta.fim(); const a = [0, 0, 0], b = [0, 0, 0]; pt(Math.max(0, al - 0.04), a); pt(al, b); const d = v3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); this.bico.visible = this.alerta.m.visible; this.bico.position.set(b[0], b[1], b[2]).addScaledVector(d, 0.12); this.bico.quaternion.setFromUnitVectors(v3(0, 1, 0), d); this.bico.scale.setScalar(sai * Math.min(1, al * 3) + 1e-4); }
    const tp = v3(S[(n - 1) * 3], S[(n - 1) * 3 + 1], S[(n - 1) * 3 + 2]); this.coral.poe(tp.x, tp.y, tp.z, 1.5, (0.32 * smooth(1382, 1392, f) + 0.25 * pulso(f, 1415, 9, 26)) * (1 - 0.6 * smooth(1451, 1475, f)), 0.4); this.quente.poe(tp.x, tp.y, tp.z, 0.6, 0.45 * smooth(1384, 1392, f) * (1 - smooth(1451, 1475, f)), 0.7); G.uLoc.value.set(tp.x, tp.y + 0.2, tp.z + 0.4, 0.6); G.uLocCor.value.copy(lin(COR.coral)).multiplyScalar(0.9 * smooth(1384, 1394, f) * (1 - smooth(1451, 1475, f)));
    this.frio.poe(B.XS, 0.05, 0.8, 1.7, 0.42 * fr + 0.18 * pulso(f, 1449, 12, 34), 0.5); this.aneis.g.visible = false; void cam; img.raio = 5.4; img.ao = 0.30; img.centro.set(0.2, 0.6, -0.4); this.fundo.u.uHalo.value.set(0.4, 0.7, 0.8, 1);
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f, tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
void RUIDO; export type { Estado };
export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => new Mundo(), []); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
