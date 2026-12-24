// Cena 3D do Short "soluco": torso, copo, Palito, cérebro, bolsa e estômago num ThreeCanvas só; cada quadro é recalculado inteiro a
// partir do número do quadro (nada guarda estado entre quadros).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, LUZ, type OpImagem, RUIDO, criaFundo, lin } from "../../../kit/braço/luz";
import { criaCerebroV } from "../../../kit/braço/formas";
import { Luzes } from "../../../kit/coberta/simbolos";
import { rng } from "../../../kit/oleo/base";
import type { Pacote } from "../../../kit/coberta/malhas";
import { COR, criaRelogio, criaTorso } from "../../../kit/soluco/torso";
import { H, criaCopo, criaFio, criaMesa, matAgua, nivel, uAtras, uTela } from "../../../kit/soluco/copo";
import { criaPalito } from "../../../kit/soluco/palito";
import { criaBolsaBebe, criaEstomago, criaIcone } from "../../../kit/soluco/bebe";
import { BOLSA, CEREBRO, COPO, EASE_CAM, EASE_OBJ, EST, EST_ESC, PAGA, TOTAL, camera, ciclo, clamp, estalo, hic, lerp, mola, planoDe, posDe, prog, pulso, smooth } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b); const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color };
const NOITE: Clima = { key: c3(2.0, 1.9, 1.85), ceu: c3(0.20, 0.25, 0.38), chao: c3(0.06, 0.06, 0.11), fre: c3(0.34, 0.34, 0.38), rim: c3(0.42, 0.75, 1.45), a: lin("#070C1C"), b: lin("#22408A") };
const MESA: Clima = { key: c3(1.85, 1.80, 1.80), ceu: c3(0.24, 0.29, 0.40), chao: c3(0.10, 0.10, 0.14), fre: c3(0.26, 0.27, 0.32), rim: c3(0.45, 0.85, 1.2), a: lin("#0A1330"), b: lin("#2C5C98") };
const PAL: Clima = { key: c3(1.95, 1.80, 1.62), ceu: c3(0.26, 0.30, 0.40), chao: c3(0.12, 0.11, 0.14), fre: c3(0.34, 0.33, 0.35), rim: c3(0.5, 0.9, 1.1), a: lin("#0C1838"), b: lin("#2F7F92") };
const PAL2: Clima = { ...PAL, a: lin("#2C1850"), b: lin("#A070C4"), ceu: c3(0.30, 0.25, 0.42) };
const DENTRO: Clima = { key: c3(2.0, 1.75, 1.55), ceu: c3(0.24, 0.22, 0.32), chao: c3(0.10, 0.06, 0.08), fre: c3(0.42, 0.38, 0.38), rim: c3(0.9, 0.7, 0.9), a: lin("#0E0E26"), b: lin("#3A3A78") };
const MENTE: Clima = { ...NOITE, a: lin("#0A0B22"), b: lin("#3F3C94") };
const AGUA: Clima = { key: c3(1.95, 1.85, 1.75), ceu: c3(0.30, 0.40, 0.55), chao: c3(0.10, 0.12, 0.18), fre: c3(0.38, 0.38, 0.42), rim: c3(0.5, 0.95, 1.5), a: lin("#0B1C40"), b: lin("#3E86B8") };
const LEITE: Clima = { key: c3(2.0, 1.80, 1.62), ceu: c3(0.28, 0.27, 0.34), chao: c3(0.12, 0.09, 0.11), fre: c3(0.40, 0.37, 0.38), rim: c3(0.7, 0.8, 1.1), a: lin("#141334"), b: lin("#5670A8") };
const LEITE2: Clima = { ...LEITE, a: lin("#1D1030"), b: lin("#8A5F86") };

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.05, 80); img?: Imagem; atras?: THREE.WebGLRenderTarget; fundo = criaFundo(); tor; rel = criaRelogio(); copo = criaCopo(); mini = criaCopo(); fio = criaFio(); fioP = criaFio(14); copoP = criaCopo(); mesa = criaMesa(9.5, 6.5, 0.3); mesaP = criaMesa(2.5, 1.7, 0.42); chao; poca; pal = criaPalito(); cer; ico = criaIcone(); bol; est; luz = new Luzes(420); luzF = new Luzes(260, false, 36); vidros: THREE.Object3D[] = []; pe;
  constructor(pk: Pacote) {
    this.tor = criaTorso(pk); this.cer = criaCerebroV(pk); this.bol = criaBolsaBebe(pk); this.est = criaEstomago(pk); this.cer.uN.uK.value = 0; this.cer.nuc.visible = false; this.cer.u.uOuro.value.copy(lin(COR.diaf));
    this.poca = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), matAgua()); this.poca.renderOrder = 21;
    this.chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...G, uCor: { value: lin("#2C4E78") } }, transparent: true, vertexShader: "varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec3 vP;uniform vec3 uCor;${RUIDO}${LUZ}void main(){float r=length(vP.xz*vec2(.75,1.));vec3 v=normalize(uCam-vP);gl_FragColor=vec4(ilumina(vP,vec3(0.,1.,0.),v,uCor,.5,.25,.1,1.),1.-smoothstep(1.4,4.6,r));}` })); this.chao.renderOrder = -50;
    this.pe = criaMesa(0.5, 0.5, 1.4);
    this.copo.g.rotation.order = "ZYX"; this.cena.add(this.fundo.m, this.tor.g, this.rel.g, this.copo.g, this.mini.g, this.copoP.g, this.fio.g, this.fioP.g, this.mesa, this.mesaP, this.pe, this.chao, this.poca, this.pal.g, this.cer.g, this.ico.g, this.bol.g, this.est.g, this.luz.p, this.luzF.p);
    this.cena.traverse((x) => { if (x.userData.vidro) this.vidros.push(x); });
  }
  clima(a: Clima, b: Clima = a, m = 0, extra = 1) { const x = (k: keyof Clima) => a[k].clone().lerp(b[k], m); G.uKeyCor.value.copy(x("key")).multiplyScalar(extra); G.uCeu.value.copy(x("ceu")); G.uChao.value.copy(x("chao")); G.uFrente.value.copy(x("fre")); G.uRim.value.copy(x("rim")); this.fundo.u.uA.value.copy(x("a")); this.fundo.u.uB.value.copy(x("b")); }
  /** ciclo do soluço no torso (S01/S11: g = quadro relativo ao quadro 0) */
  soluco(g: number) {
    const k = Math.max(hic(g, -82, 9, 36, 30), hic(g, -9, 9, 48, 26), hic(g, 75, 9, 42, 30), hic(g, 180, 9, 60, 20));
    const fecha = Math.max(estalo(g, -40, 18, 14), estalo(g, 21), estalo(g, 102, 22, 18));
    const fr = (a: number, d = 30) => clamp((g - a) / d); let ar: [number, number, number] = [0, -0.2, 0], br: [number, number] = [0, 0];
    const golf = (a: number, some: number) => { const q = fr(a, 34); if (g < a || g > some + 24) return; ar = [lerp(0, 1.08, q), lerp(-0.3, 0.62, smooth(a + 24, a + 58, g)), 1 - smooth(some, some + 22, g)]; const b = smooth(a + 16, a + 46, g); br = [lerp(-0.1, 1.45, b), 1 - smooth(some, some + 24, g)]; };
    golf(-90, -44); golf(-15, 46);
    if (g >= 66) { const q = fr(68, 30), volta = smooth(129, 160, g); ar = [1.08 * q * (1 - volta), -0.3, 1 - smooth(146, 162, g)]; br = [lerp(-0.1, 1.45, smooth(80, 108, g)) * (1 - volta) - 0.3 * volta, 1]; }
    if (g >= 172) { const q = fr(172, 34); ar = [1.08 * q, -0.3, 1]; br = [lerp(-0.1, 1.45, smooth(186, 214, g)), 1]; }
    const an = (a: number) => Math.max(prog(g, a, 40)); const infla = Math.max(k * 0.9, br[1] * smooth(0.1, 1.2, br[0]) * 0.8);
    this.tor.poe({ k, fecha, ar, aneis: [an(-39) + an(22) + an(103), an(-29) + an(32) + an(113)], infla, brilhoAr: br });
    // partículas de ar entrando pelo alto
    const R = rng(21); for (let i = 0; i < 70; i++) { const r = [R(), R(), R(), R()]; for (const a of [-90, -15, 68, 172]) { const t = (g - a - 22 * r[0]) / 26; if (t <= 0 || t >= 1) continue; const e = t * t * 0.6 + t * 0.4; const w = lerp(0.42, 0.10, e); this.luzF.poe((r[1] - 0.5) * 2 * w + 0.1 * (1 - e), lerp(3.5, 1.5, e), 0.55 - 0.35 * e + (r[2] - 0.5) * w, 0.028 + 0.030 * r[3], c3(0.42, 0.95, 1.25), Math.sin(Math.PI * t) * 0.8); } }
    return k;
  }
  poeira(f: number, c: THREE.Vector3, raio: number, cor: THREE.Color, k: number, n = 46) { const R = rng(77); for (let i = 0; i < n; i++) { const r = [R(), R(), R(), R()]; const w = ciclo(f, 825, r[3]) * Math.PI * 2; this.luz.poe(c.x + (r[0] - 0.5) * 2 * raio + 0.12 * raio * Math.sin(w * 2), c.y + (r[1] - 0.5) * 2.6 * raio + 0.12 * raio * Math.cos(w * 3), c.z + (r[2] - 0.7) * 1.6 * raio, raio * (0.006 + 0.010 * r[3]), cor, k * (0.35 + 0.65 * Math.sin(w * 5) ** 2)); } }
  quadro(f: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = P === 9 || P === 10 ? 0.02 : 0.05; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f > 825 ? f - TOTAL : f; G.uT.value = g / 60; const FU = this.fundo.u; FU.uFase.value = ciclo(f, TOTAL) * 3; FU.uBok.value = 0; FU.uHalo.value.set(0.5, 0.52, 0.80, 1); G.uLocCor.value.setRGB(0, 0, 0); G.uFx.value.set(99, 0.4, 0); G.uKeyDir.value.set(-0.52, 0.62, 0.62).normalize(); G.uFrenteDir.value.set(0.25, 0.15, 0.95).normalize(); G.uRimDir.value.set(0.55, 0.45, -0.7).normalize();
    const V = (o: THREE.Object3D, v: boolean) => { o.visible = v; }; const T = this.tor; for (const o of [T.g, this.rel.g, this.copo.g, this.mini.g, this.copoP.g, this.fio.g, this.fioP.g, this.mesa, this.mesaP, this.pe, this.chao, this.poca, this.pal.g, this.cer.g, this.ico.g, this.bol.g, this.est.g]) V(o, false); this.luz.zera(); this.luzF.zera();
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 0.95, vinh: 0.40, ao: 0.20, centro: v3(...c.alvo), raio: 3.0 };
    // estado neutro do torso
    T.g.position.set(0, 0, 0); T.uS.uA.value = 1; T.uS.uPerto.value = 0; T.uP.uA.value = 1; T.pul.forEach((m) => { V(m, true); (m.material as THREE.Material).depthWrite = true; }); T.uV.uA.value = 1; V(T.via, true); V(T.gl, true); T.dia.u.uCz.value = 9; T.dia.u.uAc.value = 0; T.uE.uGo.value.set(0, 9, 0, 0); T.uE.uAc.value = 0; T.uN.uAte.value = 0; T.uN.uGr.value = 0; T.uN.uPu.value.set(-1, -1, -1); V(T.ner, false);
    if (P === 1 || P === 11) {
      V(T.g, true); const m = P === 11 ? 1 - smooth(1532, 1572, f) : 0; this.clima(NOITE, DENTRO, m); const k = this.soluco(g); img.centro.set(0, 0.5, 0); img.raio = 3.2; T.dia.u.uAc.value = 0.10 * k; FU.uHalo.value.set(0.5, 0.50, 0.75, 1.0); this.poeira(f, v3(0, 0.5, 0.5), 2.6, c3(0.35, 0.6, 1.0), 0.35);
    }
    if (P === 2) {
      V(T.g, true); this.clima({ ...NOITE, b: lin("#2F4FA8") }); img.centro.set(0.2, 0.6, 0); img.raio = 3.4; FU.uHalo.value.set(0.62, 0.62, 0.85, 1.1);
      const k = Math.max(hic(f, 160, 9, 34, 22), hic(f, 256, 8, 6, 15), hic(f, 286, 8, 5, 11), hic(f, 310, 8, 30, 20)); const fe = Math.max(estalo(f, 262, 6, 8), estalo(f, 292, 5, 7), estalo(f, 314, 20, 10));
      T.poe({ k, fecha: fe, ar: [1.08, 0.35, k * 0.9], aneis: [prog(f, 262, 26) + prog(f, 292, 22) + prog(f, 315, 34), prog(f, 268, 28) + prog(f, 321, 34)], infla: k, brilhoAr: [1.3 * k, 0.9 * k] }); T.dia.u.uAc.value = 0.16 * k;
      const kr = mola(f, 224, 26, 0.62); V(this.rel.g, kr > 0.002); this.rel.g.position.set(1.66, lerp(3.0, 1.74, Math.min(1, kr)), 0.7); this.rel.g.scale.setScalar(Math.max(1e-3, 1.0 * kr)); this.rel.g.rotation.set(-0.04, -0.12 + 0.10 * Math.sin((f - 229) * 0.05), -0.04);
      const salto = 0.55 * mola(f, 286, 16, 0.5) + 0.25 * mola(f, 310, 14, 0.5); this.rel.minuto.rotation.z = -(0.9 + (f - 224) * 0.050 + salto * 2.0); this.rel.hora.rotation.z = 0.8 - (f - 224) * 0.0042 - salto * 0.17; this.poeira(f, v3(0.4, 0.6, 0), 3, c3(0.35, 0.6, 1.0), 0.35);
    }
    if (P === 3) {
      this.clima(NOITE, MESA, smooth(326, 380, f)); V(T.g, true); const k = Math.max(hic(f, 322, 8, 16, 20), hic(f, 372, 8, 16, 20), hic(f, 436, 8, 16, 20), hic(f, 486, 8, 16, 20)); T.poe({ k, fecha: Math.max(estalo(f, 332, 10, 10), estalo(f, 382, 10, 10), estalo(f, 446, 10, 10)), ar: [1.08, 0.2, k * 0.8], aneis: [prog(f, 333, 36) + prog(f, 383, 36), 0], infla: k, brilhoAr: [1.3 * k, k * 0.8] });
      V(this.copo.g, true); V(this.mesa, true); this.mesa.position.set(COPO[0], COPO[1], COPO[2] + 0.4); const inc = 0.95 * EASE_CAM(clamp((f - 419) / 58)) + 0.05 * Math.sin((f - 480) * 0.06) * smooth(476, 500, f); const sob = 0.62 * smooth(417, 452, f); this.copo.g.position.set(COPO[0] - 0.42 * smooth(417, 470, f), COPO[1] + sob, COPO[2]); this.copo.g.rotation.set(0, 0, -inc);
      const W = this.copo.uW; W.uFas.value = f / 60 * 2.2; W.uOnda.value = 0.030 + 0.050 * pulso(f, 352, 10, 60) + 0.045 * pulso(f, 422, 16, 60); const der = smooth(449, 512, f); const n = nivel(this.copo, lerp(1.42, 1.02, der)); this.copo.uM.uAte.value = 1.08 * EASE_OBJ(clamp((f - 387) / 26)); this.copo.uM.uPul.value = pulso(f, 388, 10, 30) + 0.6 * pulso(f, 444, 12, 30) + 0.35 * Math.sin(f * 0.11) ** 2;
      img.centro.set(COPO[0], COPO[1] + 0.8, COPO[2]); img.raio = 2.7; img.ao = 0.16; FU.uHalo.value.set(0.5, 0.66, 0.85, 1.15); G.uKeyDir.value.set(-0.55, 0.72, 0.42).normalize();
      const q = clamp((f - 449) / 24); if (q > 0) { V(this.fio.g, true); const y0 = COPO[1] + 0.02, b = n.borda; const cur = (t: number) => v3(b.x - 0.10 + 0.10 * Math.min(1, t * 9) + 0.26 * t, b.y + 0.035 * Math.sin(Math.min(1, t * 9) * Math.PI) - (b.y - y0) * (t * t * 0.75 + t * 0.25), b.z + 0.025 * Math.sin(t * 9 + f * 0.35) * t); const e = q * q * 0.6 + 0.4 * q; this.fio.t.poe((t) => cur(t * e), (t) => (0.085 - 0.040 * t + 0.010 * Math.sin(t * 24 - f * 0.7)) * Math.min(1, t * 14 + 0.25) * Math.min(1, (1 - t) * 10 + (q >= 1 ? 1 : 0.05)));
        const ks = smooth(470, 508, f); V(this.poca, ks > 0.002); this.poca.position.set(cur(1).x + 0.12, y0 - 0.005, cur(1).z + 0.05); this.poca.scale.set(0.05 + 0.62 * ks, 0.012 + 0.030 * ks, 0.05 + 0.42 * ks);
        const R = rng(5), l: [number, number, number, number, number][] = []; for (let i = 0; i < 22; i++) { const r = [R(), R(), R(), R()]; const per = 26 + 12 * r[0]; const t = ((f - 474 - i * 2.1) / per); if (t < 0) continue; const s = (t % 1); if (i < 14) { const a = r[1] * 6.28, vv = 0.35 + 0.5 * r[2]; l.push([this.poca.position.x + Math.cos(a) * vv * s, y0 + 0.02 + (1.5 + 0.8 * r[3]) * s * (1 - s), this.poca.position.z + Math.sin(a) * vv * s, (0.022 + 0.022 * r[3]) * Math.sin(Math.PI * s) ** 0.5, 1]); } else { const p = cur(0.05 + 0.9 * s * s); l.push([p.x + 0.10 * (r[1] - 0.3), p.y, p.z + 0.12 * (r[2] - 0.5) + 0.06, 0.036 * Math.sin(Math.PI * s) ** 0.4, 1.35]); } } this.fio.gotas(l); }
    }
    if (P === 4 || P === 5) {
      this.clima(P === 4 ? PAL : PAL2); V(this.pal.g, true); V(this.copoP.g, true); V(this.mesaP, true); V(this.chao, true); this.mesaP.position.set(1.86, 0.34, -0.1); img.centro.set(0.5, 1.0, 0); img.raio = 2.0; img.ao = 0.12; const lz = P === 5 ? pulso(f, 693, 9, 26) + pulso(f, 725, 9, 24) + pulso(f, 756, 9, 28) + pulso(f, 791, 9, 26) : 0; FU.uHalo.value.set(0.5, 0.56, 0.62 + 0.10 * lz, 1.0 + 0.42 * lz); ((this.chao.material as THREE.ShaderMaterial).uniforms.uCor.value as THREE.Color).copy(lin(P === 5 ? "#6A4E8E" : "#2C4E78")).multiplyScalar(1 + 0.30 * lz); G.uKeyDir.value.set(-0.40, 0.70, 0.60).normalize();
      const cu = P === 5 ? 1 : 0.42 * EASE_CAM(clamp((f - 571) / 34)) + 0.58 * EASE_CAM(clamp((f - 598) / 36)); const e = 0.285, incl = lerp(0, 1.06, smooth(0.25, 1, cu)); const base = v3(lerp(0.50, 0.43, cu), lerp(1.34, 0.60, smooth(0, 1, cu)), 0); const CG = this.copoP.g; CG.scale.setScalar(e); CG.rotation.set(0, 0, -incl); CG.position.copy(base); CG.updateMatrixWorld(true);
      const eixo = v3(Math.sin(incl), Math.cos(incl), 0); this.copoP.uM.uAte.value = 1.08; this.copoP.uM.uPul.value = 0.4 + 0.5 * pulso(f, 603, 12, 26); this.copoP.uW.uFas.value = (f / 60) * 2.2; this.copoP.uW.uOnda.value = 0.010; const beb = P === 4 ? smooth(633, 664, f) : 1; const n = nivel(this.copoP, lerp(1.45, P === 5 ? lerp(1.0, 0.78, clamp((f - 665) / 159)) : 1.0, beb)); 
      const x = P === 5 ? smooth(676, 706, f) : 0; const ap = P === 5 ? 0.25 * smooth(690, 706, f) + 0.75 * mola(f, 695, 26, 0.55) + 0.30 * pulso(f, 725, 10, 22) : 0; const go = P === 5 ? (f < 755 ? -1 : clamp((f - 755) / 40)) : -1; const on = P === 5 ? pulso(f, 791, 6, 30) * Math.cos((f - 791) * 0.45) : 0;
      this.pal.g.updateMatrixWorld(true); this.pal.poe({ curva: cu, x, aperta: ap, gole: go >= 1 ? 0.999 : go, ondula: on, copo: { c: base.clone().addScaledVector(eixo, 0.62 * H * e), e: eixo }, resp: Math.sin(f * 0.07), pisca: P === 5 ? 0.65 : 0.25 + 0.5 * cu + pulso(f, 590, 5, 8) * 0.7, anda: 0 });
      const q = P === 5 ? 1 : clamp((f - 630) / 16); if (q > 0) { V(this.fioP.g, true); const b = n.borda; const bo = v3(0, 0, 0); const cb = this.pal.cab; cb.updateMatrixWorld(true); bo.set(0.44, -0.18, 0.0).applyMatrix4(cb.matrixWorld); const cur = (t: number) => { const p = b.clone().lerp(bo, t); p.y += 0.025 * Math.sin(Math.PI * t) + 0.004 * Math.sin(t * 9 + f * 0.5); return p; }; this.fioP.t.poe((t) => cur(t * q), (t) => 0.026 * Math.min(1, t * 10 + 0.4) * (1 + 0.16 * Math.sin(t * 16 - f * 0.8))); const l: [number, number, number, number, number][] = []; const R = rng(8); for (let i = 0; i < 7; i++) { const r = [R(), R(), R()]; const s = ((f - 640 - i * 6) / (30 + 10 * r[0])); if (s < 0) continue; const u = s % 1; l.push([b.x + 0.03 + 0.05 * r[1] * u, b.y - 0.05 - 0.55 * u * u, 0.06 * (r[2] - 0.5) + 0.05, 0.016 * Math.sin(Math.PI * u) ** 0.4, 1.3]); } this.fioP.gotas(l); }
      this.poeira(f, v3(0.5, 1.2, 0), 1.3, c3(0.6, 0.8, 0.9), 0.30, 34);
    }
    if (P === 6 || P === 7) {
      V(T.g, true); this.clima(DENTRO, MENTE, P === 7 ? smooth(1000, 1040, f) : 0); FU.uHalo.value.set(0.5, 0.56, 0.8, 1.05); img.centro.set(0, 0.4, 0); img.raio = 3.1; V(T.ner, true); const ent = P === 6 ? smooth(832, 868, f) : 1; T.uS.uPerto.value = 1; T.uS.uA.value = P === 6 ? lerp(1, 0.50, ent) : 0.62; const pu = 1 - ent; T.uP.uA.value = Math.max(0.0, pu); T.pul.forEach((m) => { V(m, pu > 0.01); (m.material as THREE.Material).depthWrite = pu > 0.6; }); T.uV.uA.value = lerp(1, 0.0, ent); V(T.via, ent < 0.99); V(T.gl, ent < 0.5); T.dia.u.uCz.value = lerp(0.9, -0.02, ent);
      const k = P === 6 ? 0.62 * hic(f, 974, 8, 10, 14) : 0; T.poe({ k, fecha: 0, ar: [0, -1, 0], aneis: [0, 0], infla: 0, brilhoAr: [0, 0] }); T.dia.u.uAc.value = 0.35 * pulso(f, 972, 8, 24);
      if (P === 6) { T.uN.uAte.value = 1.02 * EASE_CAM(clamp((f - 872) / 34)); T.uN.uGr.value = smooth(880, 896, f) * (0.7 + 0.3 * pulso(f, 947, 8, 40)); const q = clamp((f - 911) / 40); if (q > 0 && q < 1) { const p = T.cEso.getPointAt(q); T.uE.uGo.value.set(p.x, p.y, p.z, smooth(0, 0.08, q) * (1 - smooth(0.92, 1, q))); } const pl = (a: number) => { const t = (f - a) / 30; return t > 0 && t < 1 ? lerp(-0.05, 1.08, t) : -1; }; T.uN.uPu.value.set(Math.max(pl(944), pl(974)), Math.max(pl(954), pl(984)), Math.max(pl(964), pl(994))); T.uE.uAc.value = 0.5 * pulso(f, 853, 8, 22);
        G.uLoc.value.set(0.15, 0.4, 0.9, 1.0); G.uLocCor.value.copy(lin(COR.nervo)).multiplyScalar(0.40 * smooth(884, 900, f) + 0.45 * pulso(f, 949, 8, 40)); }
      else {
        const pl = (a: number) => { const t = (f - a) / 34; return t > 0 && t < 1 ? lerp(1.05, -0.05, t) : -1; }; T.uN.uAte.value = 1.02; T.uN.uGr.value = 1; T.uN.uPu.value.set(pl(996), pl(1008), pl(1020)); const C = this.cer; V(C.g, true); C.g.position.set(...CEREBRO); C.g.rotation.set(0.04, 0.10 + 0.0035 * (f - 1000), 0); C.g.scale.setScalar(1.12 * (1 + 0.02 * pulso(f, 1051, 8, 20))); G.uLoc.value.set(0.6, 4.2, 1.6, 1.2);
        const ap = 1 - EASE_CAM(clamp((f - 1077) / 32)); const bl = 0.72 + 0.28 * Math.max(pulso(f, 1016, 7, 13), pulso(f, 1036, 7, 13), pulso(f, 1056, 7, 13), pulso(f, 1075, 6, 12)); const kI = smooth(1004, 1020, f) * bl * ap; const I = this.ico; I.g.position.set(CEREBRO[0] - 0.12, CEREBRO[1] + 0.08, CEREBRO[2]); I.g.scale.setScalar(1.15 * lerp(0.55, 1, ap)); I.poe(kI, bl); C.u.uCen.value.set(-0.1, 0.05, 0); C.u.uAc.value = 1.05 * kI; C.u.uOnda.value = f >= 1077 ? -1 : (((f - 1016) / 20) % 1) * 0.9;
        const kc = mola(f, 1047, 24, 0.6); const M = this.mini; V(M.g, kc > 0.002); M.g.scale.setScalar(Math.max(1e-3, 0.52 * kc)); M.g.position.set(0.50, 2.62 - 0.35 * (1 - Math.min(1, kc)), 1.35); M.g.rotation.set(0, 0, -0.72 - 0.10 * Math.sin((f - 1047) * 0.05)); M.uM.uAte.value = 1.08; M.uM.uPul.value = 0.8 + 0.5 * pulso(f, 1081, 10, 26); M.uW.uFas.value = f / 27; M.uW.uOnda.value = 0.015; if (kc > 0.002) nivel(M, 1.05); G.uLocCor.value.copy(lin(COR.menta)).multiplyScalar(0.75 * smooth(1049, 1062, f) * (1 + 0.5 * pulso(f, 1081, 10, 26)));
        const R = rng(3); for (let i = 0; i < 40; i++) { const r = [R(), R(), R()]; const t = clamp((f - 1056 - 26 * r[0]) / 30); if (t <= 0 || t >= 1) continue; const e = t * t * (3 - 2 * t); this.luzF.poe(lerp(CEREBRO[0] + (r[1] - 0.5), 1.35, e), lerp(CEREBRO[1] + (r[2] - 0.5) * 0.6, 3.3, e) + 0.25 * Math.sin(Math.PI * t), lerp(0.7, 1.4, e), 0.035 + 0.03 * r[1], c3(0.35, 1.0, 0.72), Math.sin(Math.PI * t) * 0.8); }
      }
      this.poeira(f, v3(0, P === 7 ? 3 : 0.5, 0), 2.6, c3(0.6, 0.55, 0.9), 0.30);
    }
    if (P === 8 || P === 9 || P === 10) {
      const B = this.bol, E = this.est; const d9 = P === 9 ? smooth(1251, 1270, f) : P === 10 ? 1 : 0;
      if (P === 8) { this.clima(MENTE, AGUA, smooth(1118, 1158, f)); const C = this.cer; V(C.g, f < 1172); C.g.position.set(...CEREBRO); C.g.rotation.set(0.04, 0.5, 0); C.g.scale.setScalar(1.12); C.u.uAc.value = 0; C.u.uOnda.value = -1; } else this.clima(P === 9 ? AGUA : LEITE2, LEITE, P === 9 ? d9 : 0.25);
      FU.uHalo.value.set(0.5, 0.52, 0.72, 1.15); G.uKeyDir.value.set(-0.45, 0.66, 0.70).normalize();
      if (P !== 10 && d9 < 0.995) {
        // na aproximação ao estômago o bebê some aos poucos: sem sombra projetada, para ela não saltar
        B.g.traverse((x) => { if (x.userData.prof || x.userData.prof2) { x.userData.prof2 ??= x.userData.prof; x.userData.prof = P === 8 ? x.userData.prof2 : undefined; } });
        V(B.g, true); B.g.position.set(...BOLSA); const fl = Math.sin(f * 0.035); const k = Math.max(hic(f, 1166, 8, 8, 24), hic(f, 1218, 8, 8, 24), 0.8 * hic(f, 1246, 8, 6, 20)); B.g.rotation.set(0, 0, 0.05 * fl + 0.03 * k); B.g.scale.setScalar(1); B.uB.uK.value = k * 1.35; B.uB.uA.value = 1 - d9; B.uS.uA.value = 1 - d9; B.uS.uK.value = pulso(f, 1168, 10, 34) + 1.5 * pulso(f, 1220, 10, 26); B.uS.uFa.value = f / 60; const ac = P === 9 ? 0.6 : EASE_CAM(clamp((f - 1186) / 14)); B.uB.uDi.value = ac * (0.72 + 0.55 * pulso(f, 1193, 10, 24) + 0.5 * k); G.uLoc.value.set(BOLSA[0] - 0.3, BOLSA[1] - 0.05, BOLSA[2] + 0.9, 0.5); G.uLocCor.value.copy(lin(COR.diaf)).multiplyScalar(0.55 * ac * (1 - d9));
        const R = rng(31); for (let i = 0; i < 60; i++) { const r = [R(), R(), R(), R()]; const y = ((r[0] + f * 0.0016 * (0.6 + r[3])) % 1) * 2.8 - 1.4; const a = r[1] * 6.28, q = Math.sqrt(Math.max(0, 1.96 - y * y)) * (0.55 + 0.4 * r[2]); this.luz.poe(BOLSA[0] + q * Math.cos(a), BOLSA[1] + y, BOLSA[2] + q * Math.sin(a), 0.020 + 0.022 * r[3], c3(0.5, 0.85, 1.15), (1 - d9) * Math.sin(Math.PI * clamp((y + 1.4) / 2.8)) * 0.6); }
      }
      if (P === 8) { img.centro.set(...BOLSA); img.raio = 2.5; img.ao = 0.16; }
      else {
        V(E.g, true); E.g.position.set(...EST); E.g.scale.setScalar(EST_ESC); const s = EST_ESC; img.centro.set(EST[0], EST[1] + 0.5 * s, EST[2]); img.raio = 3.3 * s; img.ao = 0.22 * s;
        const k = P === 9 ? Math.max(hic(f, 1300, 8, 40, 30), 0) : 0; const bo = P === 9 ? 0.02 * Math.sin(f * 0.08) + 0.03 + 0.30 * EASE_CAM(clamp((f - 1318) / 34)) + 0.22 * smooth(1350, 1392, f) : lerp(0.52, 0.72, smooth(1389, 1412, f)) + 0.30 * smooth(1408, 1436, f); const chg = P === 10 ? 0.55 * EASE_CAM(clamp((f - 1440) / 34)) + 0.42 * EASE_CAM(clamp((f - 1474) / 36)) : 0.10 * smooth(1325, 1380, f);
        E.uL.uOn.value = 0.012 + 0.030 * Math.max(pulso(f, 1302, 10, 40), pulso(f, 1446, 12, 44), pulso(f, 1482, 12, 34)); E.poe({ nivel: (P === 10 ? -0.02 : -0.12) + chg, k, bolha: bo, fase: f / 60, cam: this.cam.position }); E.uL.uBr.value = 0.02 + 0.13 * pulso(f, 1505, 14, 24); E.dia.u.uAc.value = 0.10 + 0.28 * k;
        G.uLoc.value.set(EST[0] + 0.5 * s, EST[1] + 0.9 * s, EST[2] + 1.6 * s, 1.0 * s); G.uLocCor.value.set(0.5, 0.46, 0.42).multiplyScalar(0.5 * smooth(1440, 1500, f));
        this.poeira(f, v3(EST[0], EST[1] + 0.6 * s, EST[2] - 1.5 * s), 2.6 * s, c3(0.6, 0.75, 1.0), 0.35 * d9, 36);
        if (P === 10) { const R = rng(12); for (let i = 0; i < 46; i++) { const r = [R(), R(), R(), R()]; const t = (f - 1424 - 12 * r[0]) / 40; if (t <= 0 || t >= 1) continue; const a = r[1] * 6.28, q = 1.1 * (1 - (1 - t) ** 2) * (0.3 + r[2]); this.luzF.poe(EST[0] + (-0.53 + q * Math.cos(a)) * s, EST[1] + (3.3 + 0.7 * t + q * 0.7 * Math.sin(a)) * s, EST[2] + (0.3 + 0.4 * r[3]) * s, (0.09 + 0.10 * r[3]) * s, c3(0.42, 0.95, 1.2), Math.sin(Math.PI * t) * 0.8); } }
      }
    }
    void PAGA; return img;
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) { this.img = new Imagem(tam.x, tam.y); this.atras = new THREE.WebGLRenderTarget(tam.x, tam.y, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); uAtras.value = null; uTela.value.copy(tam); }
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f); this.luz.sobe(tam.y); this.luzF.sobe(tam.y);
    if (this.copo.g.visible || this.mini.g.visible || this.copoP.g.visible) o.antes = () => { uAtras.value = null; for (const v of this.vidros) v.visible = false; r.setRenderTarget(this.atras!); r.clear(); r.render(this.cena, this.cam); for (const v of this.vidros) v.visible = true; uAtras.value = this.atras!.texture; };
    this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
