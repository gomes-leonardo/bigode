// Cena 3D do Short "dormir sem coberta": quarto do casal e quarto do bebê num ThreeCanvas só; cada quadro é recalculado
// inteiro a partir do número do quadro (nada guarda estado entre quadros).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, lin, mat } from "../../../kit/coberta/luz";
import { criaBercario, criaQuarto, moveCortina, poe } from "../../../kit/coberta/quarto";
import { Pano } from "../../../kit/coberta/pano";
import { AZUL, LARANJA, Linha, Luzes, MENTA, criaBolsa, criaCerebro, criaCheck, criaCoracao, criaFeixe, criaTermometro, criaZ } from "../../../kit/coberta/simbolos";
import { geoDe, type Pacote } from "../../../kit/coberta/malhas";
import { rng } from "../../../kit/oleo/base";
import { EASE_CAM, EASE_OBJ, camera, ciclo, clamp, lerp, mola, planoDe, posDe, smooth } from "./linha";

export type Pacotes = { pessoa: Pacote; bebe: Pacote; objetos: Pacote; coberta: Pacote; lencol: Pacote; mantinha: Pacote };
const TAU = Math.PI * 2;
const pulso = (f: number, f0: number, sobe: number, desce: number) => smooth(f0, f0 + sobe, f) * (1 - smooth(f0 + sobe, f0 + sobe + desce, f));
/** reflexos de luar que correm pela cama (quadro inicial, duração, força) */
const FAIXAS: [number, number, number][] = [[74, 40, 1.0], [404, 30, 0.6], [548, 34, 0.7], [742, 34, 0.7], [858, 34, 0.7], [1080, 34, 0.7], [1188, 30, 1.0], [1294, 34, 0.8], [1408, 34, 0.7], [1600, 40, 1.0]];

/** altura da coberta dobrada (grade x-z alisada): o lençol passa por cima dela, nunca através */
class Topo {
  n = 72; p = 0.045; h = new Float32Array(72 * 72); t = new Float32Array(72 * 72);
  mede(pos: Float32Array) {
    const { n, p, h, t } = this; h.fill(-0.6);
    for (let i = 0; i < pos.length; i += 3) { const a = Math.floor((pos[i] + 1.6) / p), b = Math.floor((pos[i + 2] + 1.1) / p); for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const x = a + da, z = b + db; if (x >= 0 && z >= 0 && x < n && z < n) { const o = z * n + x; if (pos[i + 1] > h[o]) h[o] = pos[i + 1]; } } }
    for (let k = 0; k < 3; k++) { for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { let s = 0, c = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Z = z + dz; if (X >= 0 && Z >= 0 && X < n && Z < n) { s += h[Z * n + X]; c++; } } t[z * n + x] = Math.max(s / c, k ? -1 : h[z * n + x]); } h.set(t); }
  }
  acima(x: number, z: number, y: number, folga: number) {
    const { n, p, h } = this; const a = clamp((x + 1.6) / p - 0.5, 0, n - 1.001), b = clamp((z + 1.1) / p - 0.5, 0, n - 1.001); const i = Math.floor(a), j = Math.floor(b), u = a - i, w = b - j;
    const H = lerp(lerp(h[j * n + i], h[j * n + i + 1], u), lerp(h[(j + 1) * n + i], h[(j + 1) * n + i + 1], u), w) + folga; const d = y - H; return d > 0.04 ? y : d < -0.04 ? H : H + (d + 0.04) * (d + 0.04) / 0.16; // junta macia
  }
}

class Mundo {
  topo = new Topo(); topoL = new Topo();
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 9 / 16, 0.05, 40); img?: Imagem; q; b; cob: Pano; len: Pano; man: Pano;
  pij: THREE.Mesh; mp: THREE.Mesh; cabG = new THREE.Group(); mPij; mMp; mCab; mCil; bRoupa; bCab; bCil; cer; cor; feixe; bolsa; termo; check; zs: THREE.Mesh[]; linhas: Linha[]; luz = new Luzes(420); luzF = new Luzes(120, false, 33); quarto = new THREE.Group();
  constructor(pk: Pacotes) {
    this.q = criaQuarto(pk.objetos); this.quarto.add(this.q.q); this.cena.add(this.quarto);
    const pe = pk.pessoa; const rc = pe.ref_cab.a; const ref = { c: new THREE.Vector3(rc[0], rc[1], rc[2]), m: new THREE.Matrix3().set(rc[3], rc[4], rc[5], rc[6], rc[7], rc[8], rc[9], rc[10], rc[11]), s: rc[12], olho: [0.0745, 0.004, 0.033, 0.0165] as [number, number, number, number], abre: 0.0125 };
    this.mPij = mat({ tipo: ["VCOR", "MORFO", "TECIDO", "LISTRA", "CORPO"], rug: 0.8, esp: 0.04, vel: 0.35, enr: 0.3, resp: 1 }); this.mMp = mat({ tipo: ["VCOR", "MORFO", "CORPO"], rug: 0.5, esp: 0.18, enr: 0.35 });
    this.pij = poe(geoDe(pe, "pij"), this.mPij, this.quarto); this.mp = poe(geoDe(pe, "mp"), this.mMp, this.quarto);
    this.mCab = mat({ tipo: ["VCOR", "OLHO", "CORPO"], rug: 0.48, esp: 0.20, enr: 0.35, ref, preen: 0.10 }); this.mCil = mat({ tipo: ["VCOR", "CILIO"], rug: 0.6, esp: 0.1, ref });
    poe(geoDe(pe, "cab"), this.mCab, this.cabG); poe(geoDe(pe, "fio"), { tipo: ["VCOR"], rug: 0.62, esp: 0.14, vel: 0.35, enr: 0.2 }, this.cabG); poe(geoDe(pe, "cil"), this.mCil, this.cabG, false); poe(geoDe(pe, "sbr"), { tipo: ["VCOR"], rug: 0.7 }, this.cabG, false);
    this.quarto.add(this.cabG);
    this.cob = new Pano(pk.coberta, { cor: "#2C6A80", avesso: "#235468", espessura: 0.016, pelo: 0.019, camadas: 15, dens: 205 }); this.quarto.add(this.cob.grupo);
    this.len = new Pano(pk.lencol, { cor: "#A9C0DA", avesso: "#98B0CB", espessura: 0.004, matCima: { cor: "#A9C0DA", rug: 0.75, esp: 0.04, vel: 0.30, enr: 0.30, tipo: ["TECIDO", "CORTE"] } }); this.quarto.add(this.len.grupo);
    // bebê
    const bb = pk.bebe; this.b = criaBercario(bb); this.cena.add(this.b.q); const rb = bb.ref_bcab.a; const refb = { c: new THREE.Vector3(rb[0], rb[1], rb[2]), m: new THREE.Matrix3().set(rb[3], rb[4], rb[5], rb[6], rb[7], rb[8], rb[9], rb[10], rb[11]), s: rb[12], olho: [0.0655, -0.008, 0.029, 0.0165] as [number, number, number, number], abre: 0.0150 };
    this.bRoupa = poe(geoDe(bb, "brp"), { tipo: ["VCOR", "TECIDO"], rug: 0.85, esp: 0.03, vel: 0.5, enr: 0.35 }, this.b.bebe); poe(geoDe(bb, "bmo"), { cor: "#DDA681", rug: 0.5, esp: 0.15, enr: 0.4 }, this.b.bebe);
    this.bCab = mat({ tipo: ["VCOR", "OLHO"], rug: 0.5, esp: 0.18, enr: 0.4, ref: refb, preen: 0.08 }); poe(geoDe(bb, "bcab"), this.bCab, this.b.bebe); poe(geoDe(bb, "bfio"), { tipo: ["VCOR"], rug: 0.45, esp: 0.4, vel: 0.4 }, this.b.bebe);
    this.bCil = mat({ tipo: ["VCOR", "CILIO"], rug: 0.6, ref: refb }); poe(geoDe(bb, "bcil"), this.bCil, this.b.bebe, false); poe(geoDe(bb, "bsbr"), { tipo: ["VCOR"], rug: 0.7 }, this.b.bebe, false);
    this.man = new Pano(pk.mantinha, { cor: "#FFD78A", avesso: "#E3C277", espessura: 0.006, pelo: 0.0075, camadas: 10, dens: 330 }); this.b.q.add(this.man.grupo);
    for (const m of [this.mCil, this.bCil]) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -900; } // traço dos olhos sempre inteiro por cima da pele
    // símbolos
    this.cer = criaCerebro(pk.objetos); this.cor = criaCoracao(pk.objetos); this.feixe = criaFeixe([[0.13, 0.19, -0.30], [0.115, 0.205, -0.40], [0.07, 0.205, -0.50], [0.05, 0.20, -0.58], [0.075, 0.215, -0.66], [0.06, 0.27, -0.73]]);
    this.bolsa = criaBolsa(this.cob.nz); this.termo = criaTermometro(); this.check = criaCheck(); this.zs = [criaZ(), criaZ(), criaZ()]; this.linhas = [0, 1, 2].map(() => new Linha(MENTA, 0.0065));
    this.quarto.add(this.cer.g, this.cor.k, this.feixe.g, this.bolsa.m, this.termo.g, this.check, ...this.zs, ...this.linhas.map((l) => l.m), this.luzF.p); this.cena.add(this.luz.p);
  }

  quadro(f: number) {
    const P = planoDe(f); const c = camera(f); const cam = this.cam; const p = posDe(c); cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const t = f / 60; const bebe = P === 4; this.quarto.visible = !bebe; this.b.q.visible = bebe; this.luz.zera(); this.luzF.zera();
    G.uT.value = 12 * Math.sin((f / 1650) * TAU) + 0; // relógio dos ruídos: fecha no loop
    G.uT.value = f < 825 ? t : t - 27.5; // no quadro 0 e no 1650 vale 0; a troca (825) fica num plano sem ruído de fundo visível
    const resp = 0.5 - 0.5 * Math.cos(ciclo(f, 165) * TAU); G.uResp.value = resp;
    // ---------------- luz do quadro
    const madr = P === 9 ? EASE_CAM(clamp((f - 1218) / 50)) : 0; const quente = P === 10 ? 1 : 0; const nuv = 1 - 0.10 * Math.sin(ciclo(f, 275) * TAU);
    G.uLua.value = nuv * (P === 9 ? lerp(1, 0.82, madr) : 1); G.uLuaCor.value.setRGB(1.85, 2.02, 2.55).lerp(new THREE.Color(1.30, 1.85, 2.85), madr);
    G.uCeu.value.setRGB(0.21, 0.245, 0.36).lerp(new THREE.Color(0.10, 0.215, 0.42), madr).lerp(new THREE.Color(0.25, 0.235, 0.36), quente * 0.8);
    G.uFrente.value.setRGB(0.36, 0.385, 0.48).lerp(new THREE.Color(0.17, 0.33, 0.56), madr).lerp(new THREE.Color(0.40, 0.37, 0.48), quente * 0.8);
    G.uQuenteCor.value.setRGB(1.5, 0.74, 0.32).multiplyScalar(P === 9 ? 1 - 0.75 * madr : 1 + 0.7 * quente); G.uQuentePos.value.set(2.5, 0.75, -1.15);
    G.uJanela.value = bebe ? 0 : 1; G.uCortina.value = 0.09 * Math.sin(ciclo(f, 150) * TAU) + 0.10 * pulso(f, 23, 14, 40) + 0.10 * pulso(f, 1544, 14, 40);
    let fx = 9, fk = 0; for (const [a, d, k] of FAIXAS) if (f >= a && f <= a + d) { fx = lerp(-1.7, 1.9, (f - a) / d); fk = k * smooth(a, a + 6, f) * (1 - smooth(a + d - 6, a + d, f)); } G.uFaixa.value.set(fx, fk);
    G.uLocalCor.value.setRGB(0, 0, 0); G.uLocal.value.set(0, 0, 0, 1);
    (this.q.feixe.uniforms.uK as any).value = nuv * (1 + 0.6 * madr);
    // ---------------- corte da coberta
    let xc = 9; if (P === 5) xc = lerp(1.12, 0.16, EASE_CAM(clamp((f - 606) / 52))); else if (P === 6) xc = 0.16; else if (P === 8) xc = lerp(1.12, 0.16, EASE_CAM(clamp((f - 1096) / 38))); else if (P === 9) xc = lerp(0.16, 1.12, EASE_CAM(clamp((f - 1217) / 44)));
    const corte = xc < 1.1; const kc = corte ? clamp((1.1 - xc) / 0.9) : 0; G.uCorteX.value = corte ? xc : 9;
    if (bebe) { this.quadroBebe(f); return { c, centro: new THREE.Vector3(0, 0.1, 0.1) }; }

    // ---------------- pessoa
    const enc = P === 2 ? mola(f, 297, 30, 0.8) : P === 3 ? 1 : 0; for (const m of [this.mPij, this.mMp]) { m.uniforms.uMorfo.value = enc; m.uniforms.uPreen.value = 0.30 * kc; } this.mPij.uniforms.uRespK.value = 1;
    const mexe = P === 3 ? mola(f, 407, 34, 0.7) : 0; const olho = P === 3 ? 0.5 * EASE_OBJ(clamp((f - 405) / 18)) * (1 - 0.85 * pulso(f, 421, 4, 5)) : 0; this.mCab.uniforms.uOlho.value = olho; this.mCil.uniforms.uOlho.value = olho;
    const piv = new THREE.Vector3(-0.005, 0.19, -0.50); this.cabG.position.set(0, 0, 0); this.cabG.rotation.set(0, 0, 0); const rr = new THREE.Euler(0, 0.10 * mexe + 0.05 * enc, 0.10 * mexe + 0.012 * resp); const o = piv.clone().negate().applyEuler(rr).add(piv); this.cabG.rotation.copy(rr); this.cabG.position.copy(o);
    // calor
    const cal = P === 7 ? smooth(995, 1012, f) : P === 8 ? 0.55 : P === 9 ? 0.55 : 0; const frio = P === 7 ? 0.25 * smooth(1050, 1074, f) + 0.75 * smooth(1078, 1096, f) : 0;
    const cc = LARANJA.clone().lerp(AZUL, frio); for (const m of [this.mPij, this.mMp, this.mCab]) { m.uniforms.uCalorC.value = cal * (P === 7 ? 0.7 * (1 - 0.35 * frio) : 0.34); m.uniforms.uCalorCor.value.copy(cc); }
    const pelo = this.cob.pelo!; const pulsaB = P === 8 ? 0.5 * pulso(f, 1191, 9, 15) : 0; pelo.uniforms.uCalorP.value = (P === 7 ? 0.76 * cal * (1 - 0.30 * frio) : P === 8 ? 0 : P === 9 ? 0.62 * smooth(1219, 1240, f) + 0.25 * pulso(f, 1298, 12, 22) : 0) * (0.93 + 0.07 * Math.sin(f * 0.16)); pelo.uniforms.uCalorT.value = frio;
    pelo.uniforms.uBrilho.value = P === 8 ? 0.55 * pulso(f, 1189, 10, 16) : 0;
    // ---------------- coberta
    const cob = this.cob; const pousa = P === 5 ? mola(f, 611, 22, 0.62) : 1; const alto = 0.17 * (1 - pousa); const folga = P === 5 ? 0.045 * kc : P === 6 ? 0.045 : P === 8 ? 0.075 * kc : P === 9 ? 0.075 * kc : 0; const folgaP = P === 8 ? 0.012 * pulso(f, 1191, 9, 15) : 0;
    if (P === 2) cob.chave("cai", f - 237); else if (P === 3) cob.chave("cai", 96); else if (P === 10) cob.chave("pe", f - 1350); else if (P === 11) cob.chave("pe", f < 1482 ? lerp(90, 57, smooth(1454, 1482, f)) : lerp(57, 0, clamp((f - 1482) / 60))); else cob.chave("repouso", 0);
    const mansa = P === 2 ? 1 - smooth(237, 250, f) : P === 3 ? 0 : P === 10 ? 1 - smooth(1350, 1362, f) : P === 11 ? smooth(1530, 1552, f) : 1; const tuck = P === 1 ? pulso(f, 101, 12, 34) : P === 11 ? 0 : 0;
    const respG = (P === 6 ? 1.9 : 1.25) * resp; const sway = Math.sin(ciclo(f, 110) * TAU);
    cob.atualiza((v, x, y, z) => {
      const h = smooth(0.02, 0.30, y); if (mansa > 0) { const g = Math.exp(-(((z + 0.26) / 0.30) ** 2)) * h; v[1] += mansa * respG * 0.013 * g; v[0] += mansa * respG * 0.005 * g; const pend = clamp((-0.10 - y) / 0.35); v[0] += mansa * 0.006 * sway * pend * Math.sin(z * 4 + 1); }
      if (tuck > 0) { const g = Math.exp(-(((z + 0.50) / 0.13) ** 2) - ((x - 0.12) / 0.42) ** 2); v[1] += tuck * 0.040 * g; v[2] -= tuck * 0.030 * g; }
      if (folga > 0 || alto !== 0) { const k = smooth(-0.02, 0.10, y) * Math.exp(-(((x - 0.05) / 0.55) ** 2)) * smooth(-0.60, -0.40, z + 0.0); v[1] += (folga + folgaP) * k * (0.45 + 0.55 * h) + alto * k * (0.6 + 0.4 * Math.sin(z * 3 + 1.2)); }
    });
    const curva = cob.corta(corte ? xc : 0.16, corte && xc < 1.0);
    this.mPij.uniforms.uOndaA.value = P === 5 ? smooth(657, 667, f) * (1 - 0.55 * smooth(715, 745, f)) : 0; this.mMp.uniforms.uOndaA.value = this.mPij.uniforms.uOndaA.value; const oT = ((f - 657) / 60) % 1.7; this.mPij.uniforms.uOndaT.value = this.mMp.uniforms.uOndaT.value = Math.max(0, oT) * 1.15;
    // ---------------- lençol leve
    this.len.grupo.visible = P === 10 && f >= 1364;
    if (this.len.grupo.visible) { // vem do pé da cama, por cima da coberta dobrada, e pousa sobre a pessoa
      const u = clamp((f - 1364) / 52), e = EASE_CAM(u) * 0.45 + EASE_OBJ(u) * 0.55; const longe = 1.75 * (1 - e), assenta = smooth(0.86, 1, u), onda = Math.sin(Math.PI * Math.min(1, u * 1.02)); const aj = pulso(f, 1412, 10, 18);
      this.topo.mede(cob.pos); this.len.chave("repouso", 0); this.topoL.mede(this.len.base);
      this.len.atualiza((v, x, y, z) => {
        if (assenta < 1) { const zz = z + longe; const lado = smooth(0.10, -0.35, y); let a = this.topoL.acima(x, zz, y - lado * 0.0, 0.004); a = lerp(a, y, lado * 0.8); a += onda * (0.075 + 0.045 * Math.sin(z * 5.2 - f * 0.17 + x * 1.3)) * (1 - 0.7 * lado); v[1] = lerp(this.topo.acima(x, zz, a, 0.045), y, assenta); v[2] = zz; }
        const h = smooth(0.02, 0.3, y); if (f > 1416) v[1] += resp * 0.012 * Math.exp(-(((z + 0.26) / 0.3) ** 2)) * h * smooth(1416, 1430, f); const g = Math.exp(-(((z + 0.42) / 0.16) ** 2) - ((x - 0.15) / 0.40) ** 2); v[1] += aj * 0.04 * g; v[2] -= aj * 0.02 * g; });
    }
    // ---------------- cérebro e luzes
    const kCer = P === 3 ? mola(f, 349, 22, 0.62) : P === 5 ? mola(f, 722, 24, 0.7) : 0; const cer = this.cer; cer.g.visible = kCer > 0.002; const calma = P === 5 ? smooth(746, 762, f) : 0;
    if (cer.g.visible) {
      const s = 1.46 * kCer; cer.g.position.set(0.04, P === 3 ? 0.53 + 0.012 * Math.sin(f * 0.07) : 0.505 + 0.012 * Math.sin(f * 0.07), -0.66); cer.g.scale.setScalar(s); cer.g.rotation.set(0.10, -0.62 + 0.10 * Math.sin(f * 0.035), 0.05); cer.g.updateMatrixWorld(); cer.u.uCalma.value = calma;
      const liga = P === 3 ? smooth(372, 384, f) : 0.6; let soma = 0; cer.pts.forEach(([x, y, z, r], i) => { const v = P === 3 ? Math.pow(0.5 + 0.5 * Math.sin(f * (0.24 + 0.22 * r) + r * 40), 3) : lerp(0.35, Math.pow(0.5 + 0.5 * Math.sin(f * 0.055 + r * 6.28), 2), calma); soma += v; const w = new THREE.Vector3(x, y, z).applyMatrix4(cer.g.matrixWorld); const cl = (P === 3 ? new THREE.Color(0.75, 1.15, 1.9) : new THREE.Color(0.75, 1.15, 1.9).lerp(new THREE.Color(0.5, 1.7, 1.2), calma)); this.luzF.poe(w.x, w.y, w.z, (0.030 + 0.030 * (i % 3) * 0.5) * kCer, cl, v * liga * 1.05); });
      cer.u.uPis.value = liga * (0.25 + (P === 3 ? 0.9 * Math.pow(0.5 + 0.5 * Math.sin(f * 0.21), 2) : 0.7 * calma)) + soma * 0.01 * liga; const pi = cer.u.uPis.value;
      G.uLocal.value.set(0.10, 0.52, -0.60, 0.30); G.uLocalCor.value.setRGB(0.42, 0.72, 1.25).lerp(new THREE.Color(0.35, 1.25, 0.88), Math.max(calma, 0)).multiplyScalar(kCer * (0.35 + 0.8 * pi));
    }
    // ---------------- feixe menta
    this.feixe.ate(P === 5 ? EASE_CAM(clamp((f - 716) / 30)) : 0, 1); if (P === 5 && f < 745 && f > 640) { G.uLocal.value.set(0.35, 0.30, -0.15, 0.4); const k = smooth(655, 668, f) * (1 - smooth(712, 730, f)); if (kCer < 0.05) G.uLocalCor.value.setRGB(0.14, 0.50, 0.36).multiplyScalar(k * (0.7 + 0.3 * Math.sin(f * 0.2))); }
    // ---------------- coração e respiração
    const cor = this.cor; cor.k.visible = P === 6; if (P === 6) {
      let b = 0; for (const [a, s] of [[776, 1.15], [803, 1], [851, 0.9], [911, 0.75]]) { const u = f - a; if (u >= 0) b += s * (Math.exp(-(((u - 5) / 4.2) ** 2)) + 0.45 * Math.exp(-(((u - 17) / 6) ** 2))); }
      const s = 1.55 * (1 + 0.17 * b) * (0.75 + 0.25 * mola(f, 768, 14)); cor.k.scale.setScalar(s); cor.k.position.set(0.17, 0.185, -0.31); cor.k.rotation.set(0, 0.35, 0.15); cor.m.uniforms.uF.value = 1.05 + 0.55 * b; this.luzF.poe(0.17, 0.185, -0.31, 0.30 * (1 + 0.25 * b), new THREE.Color(0.75, 0.12, 0.10), 0.35 + 0.55 * b);
      G.uLocal.value.set(0.42, 0.24, -0.30, 0.26); G.uLocalCor.value.setRGB(1.5, 0.34, 0.28).multiplyScalar(0.55 + 0.9 * b);
    }
    this.linhas.forEach((l, i) => { const k = P === 6 ? EASE_OBJ(clamp((f - 831 - i * 5) / 16)) * (1 - smooth(884, 902, f)) : 0; l.m.visible = k > 0.01; if (k > 0.01) { const sobe = 0.055 * Math.sin(ciclo(f, 82.5) * TAU + 0.4 - i * 0.35); l.poe((u) => [0.36 + 0.015 * i, 0.335 + i * 0.050 + sobe + 0.016 * Math.sin(u * Math.PI * 3 + 0.3 * i + f * 0.05), -0.17 - 0.30 * k * u + 0.035 * i * (u - 0.5)], (u) => Math.pow(Math.sin(Math.PI * clamp(u, 0.02, 0.98)), 0.6)); } });
    // ---------------- Zzz
    const Z0 = P === 6 ? 944 : P === 9 ? 1290 : 99999; this.zs.forEach((z, i) => { const u = f - Z0 - i * 11; const k = mola(f, Z0 + i * 11, 18, 0.6); z.visible = u > 0; if (u > 0) { z.position.set(0.10 + 0.045 * i + 0.012 * Math.sin(f * 0.08 + i), 0.44 + 0.10 * i + u * 0.0009, -0.64 - 0.03 * i); z.scale.setScalar((0.42 + 0.16 * i) * k); z.lookAt(cam.position); z.rotateZ(-0.12 + 0.10 * Math.sin(f * 0.06 + i)); } });
    // ---------------- termômetro, partículas, bolsa
    const te = this.termo; te.g.visible = P === 7; if (P === 7) { te.g.position.set(1.00, 0.07, 0.50); te.g.scale.setScalar(0.88); te.g.rotation.set(0, 0.5, -0.05 + 0.01 * Math.sin(f * 0.06)); te.nivel(lerp(0.94, 0.20, EASE_CAM(clamp((f - 1046) / 42)))); }
    const R = rng(77); const cQ = new THREE.Color(1.5, 0.52, 0.17), cF = new THREE.Color(0.55, 0.85, 1.35);
    if (P === 7) for (let i = 0; i < 110; i++) { const r = [R(), R(), R(), R(), R()]; const vida = 62 + 40 * r[0]; const ini = 1020 + r[1] * vida; let u = (f - ini) / vida; if (u < 0) continue; u %= 1; const mao = i % 2; const o = mao ? [0.34, 0.12, -0.50] : [0.20, 0.10, 0.98]; const e = 1 - (1 - u) * (1 - u); const y = o[1] + e * (0.35 + 0.35 * r[2]); this.luz.poe(o[0] + (r[3] - 0.35) * 0.55 * e + 0.03 * Math.sin(u * 9 + i), y, o[2] + (mao ? -0.05 + (r[4] - 0.5) * 0.35 * e : (r[4] - 0.3) * 0.40 * e), 0.018 + 0.026 * r[2], cQ.clone().lerp(cF, smooth(0.45, 1, u) * 0.8), Math.sin(Math.PI * u) * 1.25 * smooth(1022, 1036, f)); }
    const bk = P === 8 ? smooth(1130, 1142, f) : P === 9 ? 1 - smooth(1240, 1262, f) : 0; const bo = this.bolsa; bo.m.visible = bk > 0.003 && corte;
    if (bo.m.visible) { bo.poe(xc - 0.02, curva, 0.004, 0.026); bo.u.uK.value = bk * (1 + pulsaB * 0.6) * (0.94 + 0.06 * Math.sin(f * 0.16)); bo.u.uH.value = P === 8 ? 1.3 * EASE_OBJ(clamp((f - 1130) / 22)) : 1.3;
      G.uLocal.value.set(0.30, 0.16, 0.05, 0.6); G.uLocalCor.value.setRGB(1.25, 0.48, 0.18).multiplyScalar(bk * (0.75 + pulsaB));
      const kp = P === 8 ? smooth(1136, 1170, f) : bk; for (let i = 0; i < 120; i++) { const r = [R(), R(), R(), R()]; const j = Math.floor(lerp(8, curva.length - 34, r[0])); const [cz, cy] = curva[j]; const s = Math.sin(f * (0.030 + 0.035 * r[1]) + r[2] * 40); const teto = cy - 0.035; const y = Math.max(0.02, teto - Math.abs(s) * (0.05 + 0.16 * r[3])); this.luz.poe(xc + 0.006 + 0.02 * r[1], y, cz + 0.03 * Math.sin(f * 0.021 + r[1] * 20), 0.014 + 0.020 * r[3], cQ, kp * (r[2] < 0.35 + 0.65 * smooth(1160, 1172, P === 8 ? f : 9999) ? 1.2 : 0)); } }
    // ---------------- check
    const ck = P === 10 ? mola(f, 1431, 18, 0.55) : 0; this.check.visible = ck > 0.002; if (ck > 0.002) { this.check.position.set(0.40, 0.50, -0.02); this.check.scale.setScalar(0.56 * ck); this.check.lookAt(cam.position); this.check.rotateY(0.18 * Math.sin((f - 1431) * 0.12) + (1 - Math.min(1, ck)) * 1.6); }
    // ---------------- quarto vivo
    const vento = 0.55 + 0.35 * Math.sin(ciclo(f, 150) * TAU) + 1.1 * (pulso(f, 21, 16, 44) + pulso(f, 1542, 16, 44) + pulso(f, 1222, 16, 44)); this.q.cort.forEach((k, i) => moveCortina(k, vento * (i ? 0.7 : 1), ciclo(f, 110) * TAU + i * 1.3));
    this.q.vent.gira(ciclo(f, 50) * TAU); this.q.vent.cabeca.rotation.y = 0.10 * Math.sin(ciclo(f, 330) * TAU);
    this.q.rel.marca(P === 9 ? lerp(2.25, 3, EASE_CAM(clamp((f - 1224) / 26))) : 11.32); (this.q.ceuM.uniforms.uMadr as any).value = madr; this.q.ceuM.uniforms.uLuaP.value.set(-0.24, lerp(0.17, 0.40, madr)); this.q.ceuM.uniforms.uLuaP.value.x += 0.02 * Math.sin(ciclo(f, 1650) * TAU);
    // poeira no feixe de luar (fecha no loop: período 1650)
    const D = rng(5); const cP = new THREE.Color(0.42, 0.58, 1.0); for (let i = 0; i < 70; i++) { const r = [D(), D(), D(), D()]; const u = ciclo(f, 825, r[0]); this.luz.poe(-1.5 + 2.3 * r[1] + 0.12 * Math.sin(u * TAU + r[2] * 9), 0.12 + 1.25 * r[2] + 0.18 * Math.sin(u * TAU * 2 + r[1] * 9), -1.7 + 2.3 * r[3] + 0.15 * Math.cos(u * TAU), 0.007 + 0.008 * r[0], cP, 0.30 * (0.5 + 0.5 * Math.sin(u * TAU * 3 + i)) * (1 + madr)); }
    // frio entrando pela janela (S09)
    if (P === 9) { const k = smooth(1262, 1280, f); G.uLocal.value.set(-0.6, 0.9, -1.1 + 0.9 * smooth(1262, 1310, f), 1.0); if (k > 0) G.uLocalCor.value.setRGB(0.20, 0.52, 0.95).multiplyScalar(0.85 * k); const F = rng(31); for (let i = 0; i < 60; i++) { const r = [F(), F(), F(), F()]; const u = clamp((f - 1258 - r[0] * 30) / 60); this.luz.poe(-0.9 + 1.0 * r[1] + 0.8 * u, 1.35 - 0.75 * u * (0.5 + r[2]) , -1.8 + (1.2 + 0.9 * r[3]) * u, 0.020 + 0.03 * r[2], new THREE.Color(0.35, 0.65, 1.05), Math.sin(Math.PI * u) * 0.5); } }
    return { c, centro: new THREE.Vector3(0.1, 0, 0.05) };
  }

  quadroBebe(f: number) {
    const b = this.b; G.uCorteX.value = 9; G.uQuentePos.value.set(1.6, 0.9, 1.6); G.uQuenteCor.value.setRGB(1.3, 0.72, 0.40); G.uLuaCor.value.setRGB(1.6, 1.75, 2.2); G.uCeu.value.setRGB(0.23, 0.26, 0.38);
    const pi = pulso(f, 452, 4, 5); const ol = (1 - EASE_CAM(clamp((f - 486) / 22))) * (1 - pi); this.bCab.uniforms.uOlho.value = ol; this.bCil.uniforms.uOlho.value = ol;
    const m = this.man; m.chave("desce", f - 463); const sw = 1 - smooth(470, 494, f); const aj = pulso(f, 552, 10, 22); const resp = (0.5 - 0.5 * Math.cos((f - 520) * 0.075)) * smooth(520, 545, f); m.atualiza((v, x, y, z) => { v[1] += sw * 0.012 * Math.sin(f * 0.10 + x * 8 + z * 5); v[1] += resp * 0.006 * smooth(0.02, 0.12, y); const g = Math.exp(-(((z + 0.02) / 0.06) ** 2) - ((x - 0.05) / 0.16) ** 2); v[1] += aj * 0.028 * g; v[2] -= aj * 0.016 * g; });
    b.rel.marca(lerp(8.0, 11.0, EASE_CAM(clamp((f - 520) / 30))) + (f - 433) * 0.0012); b.mb.rotation.y = f * 0.012;
    const D = rng(8); for (let i = 0; i < 40; i++) { const r = [D(), D(), D(), D()]; this.luz.poe(-1.0 + 2 * r[0], 0.1 + 1.0 * r[1] + 0.03 * Math.sin(f * 0.03 + i), -1.0 + 1.8 * r[2] + f * 0.0004, 0.006 + 0.007 * r[3], new THREE.Color(0.42, 0.58, 1.0), 0.28 * (0.5 + 0.5 * Math.sin(f * 0.04 + i))); }
  }

  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const { c, centro } = this.quadro(f); this.luz.sobe(tam.y); this.luzF.sobe(tam.y);
    this.img.desenha(r, this.cena, this.cam, centro, c.d);
  }
}

export const Cena3D: React.FC<{ f: number; pk: Pacotes }> = ({ f, pk }) => {
  const mundo = useMemo(() => new Mundo(pk), [pk]); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1);
  return null;
};
void lin; void Linha;
