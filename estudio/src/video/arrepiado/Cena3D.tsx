// Cena 3D do Short "arrepiado": braço, corte da pele, gato e cérebro num ThreeCanvas só; cada quadro é recalculado
// inteiro a partir do número do quadro (nada guarda estado entre quadros).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, LUZ, type OpImagem, RUIDO, criaFundo, lin } from "../../../kit/braço/luz";
import { criaCamadaAr, criaPele } from "../../../kit/braço/pele";
import { criaCorte, HAIR4 } from "../../../kit/braço/corte";
import { criaFone, criaNotas } from "../../../kit/braço/musica";
import { criaCerebroV, criaGato } from "../../../kit/braço/formas";
import { Luzes } from "../../../kit/coberta/simbolos";
import { rng } from "../../../kit/oleo/base";
import type { Pacote } from "../../../kit/coberta/malhas";
import { EASE_CAM, EASE_OBJ, camera, ciclo, clamp, lerp, mola, planoDe, posDe, smooth } from "./linha";

const TAU = Math.PI * 2;
const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b);
/** luz fria do quadro 0 e luz âmbar da música: [chave, céu, chão, frente, recorte, fundo A, fundo B] */
const FRIA = { key: c3(1.35, 1.62, 2.15), ceu: c3(0.09, 0.13, 0.24), chao: c3(0.05, 0.04, 0.06), fre: c3(0.27, 0.235, 0.235), rim: c3(0.35, 0.62, 1.25), a: lin("#0A1424"), b: lin("#234272") };
const AMBAR = { key: c3(2.3, 1.45, 0.72), ceu: c3(0.19, 0.13, 0.10), chao: c3(0.07, 0.04, 0.035), fre: c3(0.29, 0.22, 0.185), rim: c3(1.25, 0.75, 0.33), a: lin("#160F1C"), b: lin("#6B4420") };
type Clima = typeof FRIA;

const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
/** faixas de brilho que correm: quadro, duração, de, até (ao longo de uFxDir), largura, força, cor */
const FRIO = c3(0.62, 0.90, 1.35), OURO = c3(1.55, 1.02, 0.34), CALOR = c3(1.5, 0.62, 0.22);
const FAIXAS: [number, number, number, number, number, number, THREE.Color][] = [
  [18, 28, -1.5, 1.7, 0.36, 0.62, FRIO], [47, 28, -1.6, 1.8, 0.36, 0.72, FRIO], [76, 40, -1.7, 1.9, 0.34, 0.95, FRIO], [289, 26, -1.6, 1.8, 0.36, 1.1, OURO], [747, 30, -1.5, 1.6, 0.34, 0.95, CALOR], [606, 26, -2.4, 2.6, 0.55, 0.9, FRIO], [924, 28, -1.7, 1.9, 0.42, 1.0, FRIO],
  [1392, 34, -1.7, 1.9, 0.42, 1.35, OURO], [1531, 36, -1.7, 1.9, 0.34, 0.8, FRIO],
];

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.05, 60); img?: Imagem; fundo = criaFundo(); braco; ar; corte; fone; notas; gato; cer; chao; luz = new Luzes(420); luzF = new Luzes(260, false, 30); bR; bC;
  constructor(pk: Pacote) {
    this.cena.add(this.fundo.m);
    this.braco = criaPele({ dom: [-3.3, -2.2, 6.6, 5.0], malha: [-3.3, -1.9, 6.6, 4.4], seg: [760, 440], passo: 0.132, raioB: 0.082, alt: 0.034, comp: 0.40, raio: 0.0062, seed: 12, tex: [2048, 1536], faixaV: [-1.9, 2.4], micro: 0.20, microE: 0.80 });
    this.bC = this.braco.up.uComp.value; this.bR = this.braco.up.uRaio.value;
    this.ar = criaCamadaAr(this.braco, [-3.3, -1.9, 6.6, 4.4]); this.braco.grupo.add(this.ar.m);
    this.corte = criaCorte(); this.fone = criaFone(); this.notas = criaNotas(9); this.gato = criaGato(pk); this.cer = criaCerebroV(pk);
    this.chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...G, uCor: { value: lin("#22385F") } }, transparent: true, vertexShader: "varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec3 vP;uniform vec3 uCor;${RUIDO}${LUZ}void main(){float r=length(vP.xz*vec2(.8,1.));vec3 v=normalize(uCam-vP);float ao=.35+.65*smoothstep(.55,1.35,length((vP.xz-vec2(0.,.15))*vec2(.72,1.1)));gl_FragColor=vec4(ilumina(vP,vec3(0.,1.,0.),v,uCor,.55,.25,.1,ao),1.-smoothstep(1.7,4.2,r));}` }));
    this.chao.renderOrder = -50; this.cena.add(this.braco.grupo, this.corte.grupo, this.fone, this.notas.g, this.gato.g, this.cer.g, this.chao, this.luz.p, this.luzF.p);
  }
  clima(m: number, extra = 1) {
    const x = (k: keyof Clima) => FRIA[k].clone().lerp(AMBAR[k], m);
    G.uKeyCor.value.copy(x("key")).multiplyScalar(extra); G.uCeu.value.copy(x("ceu")); G.uChao.value.copy(x("chao")); G.uFrente.value.copy(x("fre")); G.uRim.value.copy(x("rim")); this.fundo.u.uA.value.copy(x("a")); this.fundo.u.uB.value.copy(x("b"));
  }
  /** pelos do braço: frente que sobe, frente que deita, segunda frente, largura */
  onda(a: number, b = -99, c = -99, w = 0.62) { const u = this.braco.u; u.uO.value.set(a, b, c, w); u.uOC.value.set(0, 0, 0, 1); u.uLim.value.set(0, 1); }
  poeNotas(f: number, lista: [number, number, number, number, number][], pul: number) {
    this.notas.g.visible = true; this.notas.u.uPul.value = pul;
    this.notas.ns.forEach((n, i) => { const l = lista[i]; n.visible = !!l; if (!l) return; const [x, y, z, s, ini] = l; const k = Math.max(0, mola(f, ini, 20, 0.62)); n.visible = k > 0.001; n.position.set(x + 0.05 * Math.sin(f * 0.035 + i * 2), y + 0.08 * Math.sin(f * 0.052 + i * 1.7), z); n.rotation.set(0.10 * Math.sin(f * 0.04 + i), 0.45 * Math.sin(f * 0.033 + i * 1.3), 0.16 * Math.sin(f * 0.045 + i * 2.1)); n.scale.setScalar(Math.max(1e-4, s * k * (1 + 0.13 * pul))); });
  }
  quadro(f: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam, p = posDe(c); cam.position.set(...p); const olha = new THREE.Vector3(...c.alvo).sub(cam.position).normalize(); cam.up.set(0, 1, 0).applyAxisAngle(olha, (c.rol * Math.PI) / 180); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f > 800 ? f - 1590 : f; G.uT.value = g / 60; this.fundo.u.uFase.value = ciclo(f, 1590) * 3; this.fundo.u.uBok.value = 0; this.fundo.u.uHalo.value.set(0.3, 0.78, 0.75, 1); G.uLocCor.value.setRGB(0, 0, 0); G.uSombraB.value = 0.01; G.uFxDir.value.set(1, 0, 0);
    G.uFx.value.set(99, 0.4, 0); for (const [a, d, x0, x1, w, k, cor] of FAIXAS) if (f >= a && f <= a + d) { const t = (f - a) / d; G.uFx.value.set(lerp(x0, x1, t), w, k * smooth(0, 0.2, t) * (1 - smooth(0.8, 1, t))); G.uFxCor.value.copy(cor); }
    const B = this.braco, K = this.corte, u = B.u, V = (o: THREE.Object3D, v: boolean) => { o.visible = v; };
    const ehB = P === 1 || P === 2 || P === 6 || P === 9 || P === 10 || P === 11, ehK = P === 3 || P === 4 || P === 7 || P === 8;
    V(B.grupo, ehB); V(K.grupo, ehK); V(this.gato.g, P === 5); V(this.chao, P === 5); V(this.cer.g, P === 9); V(this.fone, false); V(this.notas.g, false); V(this.ar.m, false); this.luz.zera(); this.luzF.zera();
    B.grupo.scale.setScalar(1); B.grupo.position.set(0, 0, 0); B.grupo.rotation.set(0, 0, 0); B.up.uComp.value = this.bC; B.up.uRaio.value = this.bR; u.uFrio.value = 0.25;
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 0.95, vinh: 0.42, ao: 0.16, centro: new THREE.Vector3(...c.alvo), raio: 1.9 }; G.uKeyDir.value.set(-0.84, 0.40, 0.18).normalize(); this.clima(0);
    const v = 1.45 / 105;
    if (P === 1 || P === 11) {
      // a frente avança em três impulsos (batidas 24, 51 e 78); antes do quadro 0 (fim do loop) em dois, e passa devagar pela emenda
      const pos = g < 0 ? 0.30 + 0.0042 * g - 0.78 * (1 - smooth(-120, -66, g)) - 0.80 * (1 - smooth(-60, -14, g)) : 0.30 + 0.0042 * g + 0.0045 * Math.max(0, g - 8) + 0.34 * smooth(21, 35, g) + 0.36 * smooth(48, 62, g) + 0.22 * smooth(78, 100, g);
      if (P === 1) { if (g < 118) this.onda(pos); else this.onda(99, lerp(-1.9, 1.7, smooth(118, 178, g)), -1.75 + (g - 146) * v * 1.35); }
      else { const m = 0.75 * (1 - smooth(1446, 1486, f)); this.clima(m); u.uFrio.value = 0.25 * (1 - m); this.onda(99, lerp(-2.2, 4.6, smooth(1440, 1490, f)), pos); }
    }
    if (P === 2) {
      this.clima(0.30 + 0.70 * smooth(178, 214, f)); u.uFrio.value = 0; G.uKeyDir.value.set(-0.72, 0.52, 0.30).normalize(); this.fundo.u.uBok.value = 0.5 * smooth(178, 214, f);
      this.onda(lerp(-1.75, 1.8, clamp((f - 232) / 44)), -99, -99, 0.6);
      const kf = mola(f, 200, 26, 0.72); V(this.fone, kf > 0.001); const pul = Math.max(pulso(f, 234, 6, 16), pulso(f, 262, 6, 16), pulso(f, 290, 6, 18)); this.fone.scale.setScalar(0.74 * kf * (1 + 0.03 * pul)); this.fone.position.set(0.05, 1.42, -1.75); this.fone.rotation.set(0.10, -0.42 + 0.10 * Math.sin(f * 0.03), 0.10);
      this.poeNotas(f, [[-0.95, 2.02, -1.5, 0.62, 204], [0.98, 1.72, -1.1, 0.56, 208], [-0.62, 2.85, -2.8, 0.7, 211], [1.28, 2.95, -2.6, 0.66, 214], [-1.15, 1.42, -0.9, 0.42, 217]], pul);
    }
    if (P === 6) {
      this.clima(0, 0.86); G.uKeyDir.value.set(-0.80, 0.46, 0.26).normalize(); B.up.uComp.value = this.bC * 0.50; B.up.uRaio.value = this.bR * 0.62; this.onda(lerp(-1.7, 1.9, clamp((f - 832) / 32)), -99, -99, 0.7);
      const ka = smooth(864, 884, f) * (1 - 0.45 * smooth(900, 935, f)); V(this.ar.m, ka > 0.002); this.ar.u.uK.value = ka * 0.60; this.ar.u.uEsp.value = 0.02 + 0.05 * smooth(864, 890, f); u.uFrio.value = 0.25 + 0.65 * smooth(922, 944, f);
      const R = rng(61), cQ = c3(1.5, 0.52, 0.17); for (let i = 0; i < 150; i++) { const r = [R(), R(), R(), R()]; const ini = 866 + 66 * r[0], id = f - ini; if (id < 0) continue; const solta = smooth(888, 902, f); const s = id / 60; const y = 0.05 + 0.10 * r[1] + (0.12 + 1.5 * solta) * s * (0.5 + r[2]); const a = -0.9 + 1.5 * r[3]; const x = -1.15 + 2.3 * r[1] + 0.10 * Math.sin(f * 0.05 + i) * (0.3 + s); this.luz.poe(x, 0.98 * Math.cos(a) + y, 1.03 * Math.sin(a), 0.020 + 0.022 * r[2], cQ, smooth(0, 12, id) * (1 - smooth(0.9, 1.7, y)) * 0.95); }
    }
    if (P === 10) {
      this.clima(1); u.uFrio.value = 0; this.onda(99); G.uKeyDir.value.set(-0.72, 0.52, 0.30).normalize(); this.fundo.u.uBok.value = 0.55; this.fundo.u.uHalo.value.set(0.6, 0.8, 0.8, 1); const pul = Math.max(pulso(f, 1366, 6, 16), pulso(f, 1420, 6, 20));
      this.poeNotas(f, [[-0.62, 1.72, -1.0, 0.56, 1300], [0.66, 1.80, -0.9, 0.52, 1300], [0.04, 1.62, -1.9, 0.60, 1300], [-1.02, 2.35, -2.3, 0.6, 1300], [1.05, 2.45, -2.2, 0.66, 1300]], pul);
    }
    if (ehK) {
      G.uKeyDir.value.set(-0.62, 0.62, 0.48).normalize(); this.clima(0.12); G.uFrente.value.setRGB(0.46, 0.41, 0.40); img.raio = 3.6; img.ao = 0.34; img.centro.set(0, -0.6, -0.6); this.fundo.u.uHalo.value.set(0.5, 0.86, 0.8, 1.1); const S = K.pele.u; S.uFrio.value = 0.18; S.uOC.value.set(0, 0, 1, 1); S.uO.value.set(-99, -99, -99, 0.5); S.uLim.value.set(0, 1);
      const o = { contrai: 0, contorno: 0, acendeM: 0, nervo: 0, ramo: 0, pulso1: -1, pulso2: -1, celulas: 0, acendeC: (_: number) => 0, raiz: 0, cresce: 0, t: f };
      if (P === 3) { const k1 = 0.42 * EASE_CAM(clamp((f - 402) / 30)), k2 = 0.58 * mola(f, 434, 34, 0.72); o.contrai = k1 + k2; o.contorno = smooth(370, 384, f); o.acendeM = 0.9 * pulso(f, 372, 10, 26) + 0.9 * pulso(f, 402, 12, 30) + 0.4 * pulso(f, 462, 8, 20); }
      if (P === 4) { o.contrai = 1; o.contorno = 1 - smooth(500, 520, f); S.uOC.value.set(HAIR4[0], HAIR4[1], 1, 1); S.uO.value.set(lerp(-0.1, 0.95, smooth(525, 562, f)) + 5.2 * clamp((f - 580) / 44) ** 1.2, -99, -99, 0.85); G.uKeyDir.value.set(-0.86, lerp(0.42, 0.30, smooth(600, 622, f)), 0.22).normalize(); G.uKeyCor.value.multiplyScalar(1 + 0.25 * smooth(604, 618, f)); G.uFrente.value.setRGB(0.30, 0.26, 0.26); img.centro.set(0, 0, -1.4); img.raio = 3.2; }
      if (P === 7) { o.contorno = 0.35; o.nervo = EASE_CAM(clamp((f - 970) / 40)); const q = clamp((f - 1004) / 28); o.pulso1 = q > 0 && q < 1 ? lerp(-0.05, 1.05, q) : -1; o.contrai = mola(f, 1026, 26, 0.75); o.acendeM = pulso(f, 1024, 8, 26); o.celulas = 1; }
      if (P === 8) { o.contorno = 0.25; o.nervo = 1; o.contrai = 1; o.celulas = 1; o.ramo = EASE_OBJ(clamp((f - 1062) / 26)); const q = clamp((f - 1090) / 26); o.pulso2 = q > 0 ? lerp(-0.05, 1.45, q) : -1; const q1 = clamp((f - 1058) / 24); o.pulso1 = q1 > 0 && q1 < 1 ? lerp(-0.05, 1.05, q1) : -1; const ac = smooth(1108, 1120, f) * (0.85 + 0.15 * Math.sin((f - 1110) * 0.14)) + 0.22 * pulso(f, 1078, 8, 20); o.acendeC = () => ac; o.raiz = smooth(1135, 1149, f); o.cresce = EASE_CAM(clamp((f - 1130) / 34)); }
      if (P === 8) img.expo = 0.95 * lerp(0.70, 1, smooth(1070, 1084, f)); // a luz volta junto com a música (1080)
      K.poe(o);
      const luzP = (cv: (t: number) => THREE.Vector3, q: number) => { if (q > 0 && q < 1) { const w = cv(q); G.uLoc.value.set(w.x, w.y, 0.45, 0.45); G.uLocCor.value.setRGB(1.5, 1.2, 0.35).multiplyScalar(smooth(0, 0.12, q) * (1 - smooth(0.88, 1, q))); } };
      if (P === 7) luzP(K.cam1.c, o.pulso1); if (P === 8) { luzP(K.cam1.r, o.pulso2); const ac = o.acendeC(0); if (o.pulso2 > 0.98) { G.uLoc.value.set(0.05, -1.15, 0.7, 0.75); G.uLocCor.value.setRGB(0.42, 1.35, 1.0).multiplyScalar(0.95 * ac); }
        if (o.raiz > 0) { const R = rng(9); for (let i = 0; i < 26; i++) { const r = [R(), R(), R()]; const s = ((f * 0.011 + r[0]) % 1); this.luzF.poe(-0.16 + (r[1] - 0.5) * 0.5, -2.35 + 1.25 * s, 0.25, 0.018 + 0.014 * r[2], c3(0.55, 1.25, 0.95), o.raiz * Math.sin(Math.PI * s) * 0.7); } } }
    }
    if (P === 5) {
      this.clima(0.05, 0.70); G.uKeyDir.value.set(-0.62, 0.66, 0.36).normalize(); G.uFrente.value.setRGB(0.25, 0.26, 0.31); G.uRim.value.setRGB(0.7, 1.1, 2.0); img.raio = 2.4; img.centro.set(0, 0.7, 0.1); img.ao = 0.22; this.fundo.u.uHalo.value.set(0.55, 0.62, 0.75, 1.15); const T = this.gato;
      const e = EASE_CAM(clamp((f - 658) / 44)); T.u.uEr.value.set(lerp(1.9, -1.9, e), 0.7, 0.10 * pulso(f, 690, 8, 18), 0); T.u.uVento.value = f * 0.05; T.g.scale.setScalar(1); const ka = smooth(719, 735, f), pul = pulso(f, 779, 9, 20) + 0.5 * pulso(f, 750, 9, 20); T.uA.uK.value = ka * (0.72 + 0.55 * pul); T.uA.uE.value = 0.05 + 0.40 * EASE_OBJ(clamp((f - 719) / 24)); T.ar.visible = ka > 0.002;
      G.uLoc.value.set(0.25, 1.75, 0.75, 1.0); G.uLocCor.value.setRGB(1.5, 0.66, 0.27).multiplyScalar(ka * (0.60 + 1.0 * pul)); const cQ = c3(1.6, 0.62, 0.20); T.calor.forEach((q, i) => { const k = smooth(748 + 26 * q.r, 760 + 26 * q.r, f); if (k <= 0) return; const h = 0.10 + 0.13 * (0.5 + 0.5 * Math.sin(f * (0.05 + 0.04 * q.r) + i * 2.4)); const x = q.p.clone().addScaledVector(q.n, h); this.luzF.poe(x.x + 0.02 * Math.sin(f * 0.04 + i), x.y, x.z, 0.030 + 0.026 * q.r, cQ, k * (0.55 + 0.6 * pul)); });
    }
    if (P === 9) {
      const C = this.cer; this.clima(0.05); G.uKeyDir.value.set(-0.5, 0.72, 0.5).normalize(); G.uFrente.value.setRGB(0.34, 0.36, 0.42); img.raio = 2.9; img.centro.set(0, -0.6, 0); img.ao = 0.2; this.fundo.u.uHalo.value.set(0.5, 0.60, 0.7, 1.05); C.g.position.set(0, 0.12, 0); C.g.rotation.set(0.05, 0.22 + 0.10 * Math.sin((f - 1160) * 0.02), 0); C.g.scale.setScalar(0.96 * (1 + 0.018 * pulso(f, 1310, 8, 18)));
      B.grupo.scale.setScalar(0.62); B.grupo.position.set(0, -2.42, 0.35); B.grupo.rotation.set(0, 0, -0.10); this.onda(lerp(-1.9, 2.3, clamp((f - 1276) / 44)), -99, -99, 0.7); u.uFrio.value = 0.1;
      const ac = smooth(1217, 1231, f), pul = Math.max(pulso(f, 1246, 8, 22), pulso(f, 1308, 8, 22)); C.u.uAc.value = ac * (0.75 + 0.45 * pul); C.uN.uK.value = ac * (0.85 + 0.25 * pul); C.nuc.scale.set(1.35, 0.85, 1).multiplyScalar(0.4 + 0.6 * EASE_OBJ(clamp((f - 1217) / 22)) + 0.10 * pul); C.u.uOnda.value = f >= 1250 ? ((f - 1250) / 40) % 1.5 * 0.95 : -1;
      G.uLoc.value.set(0, -1.3, 1.0, 0.9); G.uLocCor.value.copy(OURO).multiplyScalar(0.55 * smooth(1274, 1300, f));
      const R = rng(17), cO = c3(1.7, 1.05, 0.30); for (let i = 0; i < 230; i++) { const r = [R(), R(), R(), R(), R()]; const id = f - 1238 - 52 * r[0]; if (id < 0) continue; const vv = 1 - Math.exp(-id / (26 + 30 * r[4])); const a = r[1] * TAU, b = Math.acos(2 * r[2] - 1); const x = Math.sin(b) * Math.cos(a) * 0.88 * vv * (0.4 + 0.6 * r[3]) + 0.03 * Math.sin(f * 0.05 + i), y = Math.cos(b) * 0.52 * vv * (0.4 + 0.6 * r[3]) + 0.10 * vv + 0.03 * Math.cos(f * 0.06 + i * 2), z = Math.sin(b) * Math.sin(a) * 0.55 * vv; this.luzF.poe(x, y + 0.10, z, 0.022 + 0.030 * r[4], cO, smooth(0, 10, id) * (0.65 + 0.35 * Math.sin(f * 0.11 + i))); }
      this.notas.g.visible = true; this.notas.u.uPul.value = 0.3; this.notas.ns.forEach((n, i) => { const ini = 1184 + i * 13, t = clamp((f - ini) / 62); n.visible = i < 8 && t > 0.001 && t < 0.999; if (!n.visible) return; const e = t * t * (3 - 2 * t); n.position.set(lerp(-2.1, -0.10, e), lerp(0.10 + 0.55 * Math.sin(i * 2.3), 0.10, e) + 0.12 * Math.sin(t * 7 + i), lerp(1.0, 0.45, e)); n.rotation.set(0, 0.5 * Math.sin(t * 5 + i), 0.25 * Math.sin(t * 6 + i)); n.scale.setScalar(Math.max(1e-4, 0.50 * smooth(0, 0.12, t) * (1 - smooth(0.66, 1, t)))); });
    }
    return img;
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f); this.luz.sobe(tam.y); this.luzF.sobe(tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number; pk: Pacote }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1);
  return null;
};
