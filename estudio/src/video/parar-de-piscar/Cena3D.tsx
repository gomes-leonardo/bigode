// Cena 3D do Short "parar-de-piscar": olho (globo, película, pálpebras, cílios), corte lateral e macro das camadas num ThreeCanvas só;
// cada quadro é recalculado inteiro a partir do número do quadro (nada guarda estado entre quadros).
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, Imagem, type OpImagem, criaFundo, lin } from "../../../kit/braço/luz";
import { Luzes } from "../../../kit/coberta/simbolos";
import { rng } from "../../../kit/oleo/base";
import { NILHAS, criaGlobo } from "../../../kit/parar-de-piscar/globo";
import { criaPalpebras } from "../../../kit/parar-de-piscar/palpebras";
import { criaCorte } from "../../../kit/parar-de-piscar/corte";
import { arco, criaCamadas, criaOxigenio } from "../../../kit/parar-de-piscar/camadas";
import { perfil } from "../../../kit/parar-de-piscar/forma";
import { DENTRO, EASE_CAM, EASE_OBJ, TOTAL, camera, ciclo, clamp, faixaBat, lerp, luzBat, ondaDe, palpebra, planoDe, posDe, pulso, smooth } from "./linha";

const c3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b), v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Clima = { key: THREE.Color; ceu: THREE.Color; chao: THREE.Color; fre: THREE.Color; rim: THREE.Color; a: THREE.Color; b: THREE.Color };
const BASE: Clima = { key: c3(1.14, 1.06, 0.98), ceu: c3(0.20, 0.25, 0.31), chao: c3(0.055, 0.075, 0.10), fre: c3(0.13, 0.14, 0.15), rim: c3(0.42, 0.68, 0.90), a: lin("#1C232C", 1.35), b: lin("#3A444F", 1.5) };
const LADO: Clima = { ...BASE, a: lin("#181E27", 1.3), b: lin("#323B46", 1.4) };
const CLARO: Clima = { ...BASE, a: lin("#232B36", 1.5), b: lin("#46515D", 1.6) };
const FRIO: Clima = { ...BASE, key: c3(0.90, 0.90, 0.92), a: lin("#161B23", 1.3), b: lin("#2D3641", 1.4) };
const AZ = lin("#A9E4F7");
type Ilha = [number, number, number, number]; // x, y, rx, ry

class Mundo {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 9 / 16, 0.1, 80); img?: Imagem; fundo = criaFundo();
  globo = criaGlobo(); pal = criaPalpebras(); corte = criaCorte(); cam3 = criaCamadas(); ox = criaOxigenio(420); luz = new Luzes(500, true, 21); po = new Luzes(80, true, 2); todos: THREE.Object3D[];
  constructor() { this.todos = [this.globo.m, this.pal.g, this.corte.g, this.corte.raios, this.cam3.g, this.ox.m]; this.cena.add(this.fundo.m, this.po.p, ...this.todos, this.luz.p); }
  clima(a: Clima, lz: number) { G.uKeyCor.value.copy(a.key).multiplyScalar(1 + 0.05 * lz); G.uCeu.value.copy(a.ceu); G.uChao.value.copy(a.chao); G.uFrente.value.copy(a.fre); G.uRim.value.copy(a.rim); this.fundo.u.uA.value.copy(a.a).multiplyScalar(1 + 0.45 * lz); this.fundo.u.uB.value.copy(a.b).multiplyScalar(1 + 0.42 * lz); }
  /** falhas do gancho em função do quadro relativo ao quadro 0 (de -149 a 184) */
  gancho(g: number): Ilha[] {
    const vol = 1 - 0.72 * smooth(160, 184, g); const n0 = smooth(-104, 0, g); const cr = smooth(44, 74, g), c2 = smooth(98, 126, g), c4 = smooth(126, 154, g); const l: Ilha[] = [];
    const rx = (0.215 * n0 + 0.0004 * g + 0.10 * cr + 0.05 * c2 + 0.07 * c4) * Math.sqrt(vol), ry = (0.072 * n0 + 0.0002 * g + 0.055 * cr + 0.05 * c2 + 0.09 * c4) * vol; l.push([0.0, -0.005, Math.max(0, rx), Math.max(0, ry)]);
    const bo = smooth(74, 100, g) * vol; [[0.34, 0.20, 0.075], [-0.36, -0.17, 0.085], [0.30, -0.27, 0.06], [-0.30, 0.25, 0.055], [0.05, -0.38, 0.06], [0.43, -0.02, 0.05]].forEach(([x, y, r], i) => l.push([x, y, r * bo * (1 + 0.6 * c2 + 0.5 * c4), r * 0.8 * bo * (1 + 0.6 * c2 + 0.6 * c4) * (i % 2 ? 1 : 0.9)]));
    l.push([-0.20, 0.13, 0.13 * c2 * vol, 0.09 * c2 * vol], [0.22, -0.12, 0.14 * c2 * vol, 0.09 * c2 * vol]); return l;
  }
  static FALHAS: [number, number, number, number, number][] = [[0.12, 0.10, 0.17, 0.13, 912], [-0.22, -0.13, 0.13, 0.12, 943], [0.27, -0.17, 0.12, 0.13, 947], [-0.15, 0.27, 0.12, 0.085, 951], [0.02, -0.30, 0.13, 0.08, 975], [-0.36, 0.08, 0.09, 0.12, 979], [0.36, 0.11, 0.09, 0.11, 983], [-0.03, -0.08, 0.13, 0.10, 987], [0.20, 0.32, 0.11, 0.07, 1007], [-0.26, -0.33, 0.11, 0.08, 1011], [0.12, -0.17, 0.12, 0.09, 1014]];
  /** falhas da S06 (crescem e se juntam); q = quadro da S06 */
  falhas(q: number, k = 1): Ilha[] { return Mundo.FALHAS.map(([x, y, rx, ry, t]) => { const e = EASE_OBJ(clamp((q - t) / 34)) * 0.82 + 0.0042 * Math.max(0, q - t) * 0.55; return [x, y, rx * Math.min(1.35, e) * k, ry * Math.min(1.35, e) * k]; }); }
  poeIlhas(l: Ilha[]) { const v = this.globo.u.uIlhas.value as THREE.Vector4[]; for (let i = 0; i < NILHAS; i++) { const q = l[i]; if (q && q[2] > 0.002 && q[3] > 0.002) v[i].set(q[0], q[1], q[2], q[3]); else v[i].set(9, 9, 1e-3, 1e-3); } }
  quadro(f: number): OpImagem {
    const P = planoDe(f), c = camera(f), cam = this.cam; cam.position.set(...posDe(c)); cam.up.set(0, 1, 0); cam.lookAt(...c.alvo); cam.fov = c.fov; cam.near = c.d * 0.08; cam.far = 80; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position);
    const g = f >= 1441 ? f - TOTAL : f; G.uT.value = g / 60; const FU = this.fundo.u; FU.uFase.value = ciclo(f, TOTAL) * 2; FU.uBok.value = 0.05; FU.uBokCor.value.setRGB(0.55, 0.75, 0.95); FU.uHalo.value.set(0.5, 0.52, 0.85, 1); G.uLocCor.value.setRGB(0, 0, 0);
    G.uKeyDir.value.set(-0.46, 0.60, 0.66).normalize(); G.uFrenteDir.value.set(0.45, -0.10, 0.88).normalize(); G.uRimDir.value.set(0.70, 0.35, -0.62).normalize();
    for (const o of this.todos) o.visible = false; this.luz.zera(); this.po.zera(); const lz = luzBat(f); const U = this.globo.u, C = this.corte;
    const [fx, fk] = faixaBat(f); const esc = c.d / 7.9; G.uFxDir.value.set(0.94, -0.34, 0).normalize(); G.uFx.value.set(fx * 2.3 * esc, 0.42 * esc, fk * 0.34); G.uFxCor.value.setRGB(1.0, 1.0, 1.0);
    const img: OpImagem = { foco: c.d + c.df, abre: c.ab, expo: 0.98, vinh: 0.42, ao: 0.16, centro: v3(0, 0, 0.3), raio: 2.7 };
    // estado padrão do globo
    const b = palpebra(f); U.uB.value = b; U.uPal.value = 1; U.uPup.value = 0.17 + 0.004 * Math.sin((g / 106) * 2 * Math.PI); U.uPort.value = 0; U.uBlur.value = 0; U.uFilme.value = 0.16; U.uBrilho.value = 1; U.uOnda.value = ondaDe(f); U.uVg.value = 0; U.uVk.value = 0; U.uAro.value = 0; U.uCoral.value = 0; U.uCorte.value = 9; U.uPerto.value = 0; U.uLus.value = -9; U.uWarp.value = 1; U.uFosco.value = 1; U.uEsc.value = 0; U.uMacio.value = P === 6 ? 0 : 1; this.pal.u.uCoralP.value = 0;
    U.uJan.value.set(0.018 * Math.sin((g / 265) * 2 * Math.PI), 0); U.uJan2.value = 0.05 * Math.sin((g / 318) * 2 * Math.PI); const ilhas: Ilha[] = [];
    const olho = () => { this.globo.m.visible = true; this.pal.g.visible = true; this.pal.poe(b); };
    // poeira de luz fora de foco no fundo (nunca parada)
    const Rp = rng(3); for (let i = 0; i < 34; i++) { const r = [Rp(), Rp(), Rp(), Rp()]; const t = ciclo(g, 530, r[3]); this.po.poe((r[0] - 0.5) * 7, (r[1] - 0.5) * 8 + 0.8 * t, -2.2 - 3 * r[2], 0.10 + 0.10 * r[2], AZ, 0.11 * Math.sin(Math.PI * t) * (1 + 0.8 * lz)); }
    if (P === 1 || P === 10) {
      this.clima(BASE, lz); olho(); const d1 = smooth(98, 150, g); U.uFilme.value = 0.18 - 0.07 * d1; U.uBrilho.value = 1 - 0.30 * d1 * (1 - smooth(160, 184, g));
      U.uJan.value.x += 0.20 * pulso(g, 18, 26, 40) - 0.24 * pulso(g, 150, 18, 40) + 0.20 * pulso(g, -40, 18, 34); U.uJan.value.y += 0.05 * pulso(g, 150, 18, 40); U.uLus.value = g > 140 ? lerp(-0.8, 1.2, clamp((g - 150) / 34)) : g < -60 ? -9 : -9; ilhas.push(...this.gancho(g));
    }
    if (P === 2) {
      this.clima(CLARO, lz); olho(); const lim = f < 243 ? 1 : 0; if (lim) ilhas.push([0, 0, 0.33, 0.19], [0.30, 0.17, 0.10, 0.08], [-0.32, -0.15, 0.11, 0.08], [-0.10, 0.22, 0.12, 0.07]); else if (f < 329) { const e = smooth(262, 300, f); ilhas.push([0.18, -0.26, 0.075 * e, 0.045 * e], [-0.26, 0.10, 0.07 * e, 0.045 * e], [0.30, 0.13, 0.05 * e, 0.04 * e]); }
      U.uFilme.value = lim ? 0.12 : 0.20 + 0.16 * pulso(f, 270, 12, 50) + 0.10 * smooth(333, 356, f) + 0.26 * pulso(f, 360, 10, 26); U.uBrilho.value = lim ? 0.85 : 1.1 + 0.35 * pulso(f, 360, 10, 26); if (f >= 270 && f < 306) U.uLus.value = lerp(0.8, -0.9, (f - 270) / 36); if (f >= 360) U.uLus.value = lerp(-0.8, 0.95, clamp((f - 360) / 32));
    }
    if (P === 3) {
      this.clima(LADO, lz); this.globo.m.visible = true; U.uPal.value = 0; this.corte.g.visible = true; const x = lerp(1.06, 0, EASE_CAM(clamp((f - 394) / 46))); this.corte.poe(x); U.uCorte.value = x; C.u.uFil.value = 0.35 + 0.65 * smooth(424, 448, f); U.uFilme.value = 0.26; G.uKeyDir.value.set(0.42, 0.66, 0.62).normalize(); G.uFrenteDir.value.set(0.90, 0.05, 0.42).normalize(); G.uRimDir.value.set(-0.4, 0.5, 0.75).normalize(); img.raio = 1.6; img.centro.set(0, 0, 0); img.ao = 0.10; G.uFxDir.value.set(0, -0.34, -0.94).normalize(); FU.uHalo.value.set(0.35, 0.55, 0.8, 1);
      const at = 1.06 * EASE_CAM(clamp((f - 443) / 52)); C.raios.visible = f >= 443; C.ur.uAte.value = at; C.ur.uK.value = 1 - 0.45 * smooth(505, 530, f); C.u.uFoco.value = smooth(478, 492, f) * (0.85 + 0.15 * Math.sin(f * 0.2)); if (C.u.uFoco.value > 0) this.luz.poe(0.05, 0, -0.90, 0.62, c3(1, 0.95, 0.85), 0.55 * C.u.uFoco.value);
      const l: number[][] = [], R = rng(12); C.u.uOx.value = smooth(538, 556, f); for (let i = 0; i < 90; i++) { const r = [R(), R(), R(), R(), R()]; const t = (f - 503 - 34 * r[0]) / (34 + 12 * r[1]); if (t <= 0 || t >= 1.35) continue; const an = lerp(-0.62, 0.80, r[2]); const RR = 0.62 + 0.05; const zf = 0.4995 + RR * Math.cos(an), yf = RR * Math.sin(an); const q = EASE_CAM(clamp(t)) * 0.4 + clamp(t) * 0.6; const z0 = zf + 0.5 + 0.75 * r[3], y0 = 1.25 + 0.65 * r[4]; const en = clamp((t - 1) / 0.35); const z = lerp(z0, zf, q ** 1.3) - 0.07 * en * Math.cos(an), y = lerp(y0, yf, q) + 0.05 * Math.sin(t * 8 + i) * (1 - q) - 0.07 * en * Math.sin(an); const s = (0.020 + 0.014 * r[1]) * smooth(0, 0.18, t) * (1 - 0.92 * en); l.push([0.05 + 0.10 * r[3], y, z, s]); this.luz.poe(0.06 + 0.10 * r[3], y, z, s * 5.5, AZ, 0.30 * (1 - 0.3 * en) * smooth(0, 0.2, t)); }
      this.ox.m.visible = l.length > 0; this.ox.poe(l);
    }
    if (P === 4) {
      this.clima(CLARO, lz); this.globo.m.visible = true; U.uPal.value = 0; U.uVk.value = 1; U.uVg.value = 0.62 * EASE_CAM(clamp((f - 592) / 34)) + 0.40 * EASE_OBJ(clamp((f - 624) / 30)); U.uAro.value = smooth(655, 667, f) * (0.9 + 0.35 * pulso(f, 663, 9, 28)); U.uFilme.value = 0.16 + 0.24 * pulso(f, 686, 10, 26); U.uBrilho.value = 1 + 0.4 * smooth(686, 698, f); if (f >= 684) U.uLus.value = lerp(-0.7, 0.9, (f - 684) / 28); img.raio = 1.6; img.centro.set(0, 0, 0);
    }
    if (P === 5) {
      this.clima(FRIO, lz * 1.2); this.cam3.g.visible = true; img.raio = 7; img.centro.set(0, 0, 0); img.ao = 0.30; G.uKeyDir.value.set(-0.40, 0.74, 0.54).normalize(); FU.uHalo.value.set(0.5, 0.80, 0.8, 1); G.uFx.value.set(fx * 4.2, 0.9, fk * 0.42); const sep = EASE_OBJ(clamp((f - 738) / 34)); this.cam3.poe({ sep, bri: 0.6 * pulso(f, 740, 12, 40) + 0.5 * pulso(f, 772, 10, 40), luz: 0.75 * smooth(812, 828, f) + 0.75 * smooth(828, 844, f), luzY: lerp(0.3, -4.5, smooth(806, 846, f)), f });
      const l: number[][] = [], R = rng(31); for (let i = 0; i < 130; i++) { const r = [R(), R(), R(), R(), R()]; const t0 = i < 60 ? 758 + 30 * r[0] : 700 + 140 * r[0]; const t = (f - t0) / 62; if (t <= 0 || t >= 1) continue; const x = (r[1] - 0.5) * 6.2 + 0.18 * Math.sin(t * 7 + i); const yt = 3.0 + 0.8 * r[2], yb = -0.7 - 1.7 * r[3]; const y = lerp(yt, yb, t * 0.55 + 0.45 * EASE_CAM(t)) + arco(x); const s = (0.055 + 0.045 * r[4]) * smooth(0, 0.12, t) * (1 - smooth(0.84, 1, t)); const z = 1.42; l.push([x, y, z, s]); this.luz.poe(x, y, z + 0.05, s * 5, AZ, 0.26 * smooth(0, 0.15, t) * (1 - smooth(0.8, 1, t))); }
      this.ox.m.visible = l.length > 0; this.ox.poe(l);
    }
    if (P === 6) {
      this.clima(FRIO, lz * 1.4); this.globo.m.visible = true; U.uPal.value = 0; U.uFilme.value = 0.62 - 0.14 * smooth(900, 1040, f) + 0.12 * pulso(f, 884, 10, 28); U.uBrilho.value = 1.25; U.uPup.value = 0.19; U.uEsc.value = 1; U.uFosco.value = 0.35; img.raio = 1.4; img.centro.set(0, 0, 0.4); img.ao = 0.06; U.uJan.value.x += 0.16 * pulso(f, 882, 20, 40) - 0.12 * smooth(1000, 1049, f); ilhas.push(...this.falhas(f)); if (f >= 884 && f < 914) U.uLus.value = lerp(-0.7, 0.8, (f - 884) / 30);
      const ab = this.falhas(f); const l: number[][] = [], R = rng(8); for (let i = 0; i < 74; i++) { const r = [R(), R(), R(), R(), R()]; const per = 66 + 26 * r[0], u = (f - 830) / per + r[1], t = ((u % 1) + 1) % 1; const an = r[2] * 6.283, ra = 0.46 * Math.sqrt(r[3]); const x = ra * Math.cos(an), y = ra * Math.sin(an); let sec = 0; for (const q of ab) { const d = q[2] > 0.01 ? ((x - q[0]) / (q[2] * 1.15)) ** 2 + ((y - q[1]) / (q[3] * 1.15)) ** 2 : 9; sec = Math.max(sec, 1 - smooth(0.7, 1.3, d)); } const zs = perfil(ra) + 0.012; const alc = lerp(1, 0.55, sec); const h = 0.75 * (1 - Math.min(1, t * 1.15) * alc); const z = zs + h; const s = (0.0068 + 0.006 * r[4]) * smooth(0, 0.15, t) * (1 - smooth(sec > 0.5 ? 0.6 : 0.86, sec > 0.5 ? 0.86 : 1, t)); const dx = (1 + 0.35 * h); l.push([x * dx, y * dx + 0.10 * h, z, s]); this.luz.poe(x * dx, y * dx + 0.10 * h, z, s * 5, AZ, 0.22 * (1 - 0.6 * sec)); }
      this.ox.m.visible = true; this.ox.poe(l);
    }
    if (P === 7) {
      const dis = c.d; const prox = f < 1104 ? 1 - smooth(DENTRO * 1.9, 4.5, dis) : 1 - smooth(1126, 1162, f); const cl = smooth(1112, 1156, f); this.clima({ ...BASE, key: FRIO.key.clone().lerp(BASE.key, cl), a: FRIO.a.clone().lerp(BASE.a, cl), b: FRIO.b.clone().lerp(BASE.b, cl) }, lz * (1 - prox)); olho(); U.uPup.value = 0.18 + 0.12 * smooth(1052, 1084, f) * (1 - smooth(1118, 1156, f)); U.uPort.value = prox; U.uPerto.value = f < 1104 ? 1 - smooth(DENTRO * 1.8, 4.4, dis) : 1 - smooth(1124, 1160, f); U.uBlur.value = smooth(1097, 1122, f); G.uFx.value.z *= 1 - prox; const co = smooth(1154, 1178, f); U.uCoral.value = co * (1 + 0.10 * Math.sin(f * 0.16)); this.pal.u.uCoralP.value = 0.7 * co; U.uFilme.value = 0.15; U.uBrilho.value = 0.85; U.uEsc.value = 0.5; U.uFosco.value = 0.8; U.uMacio.value = 0.7; ilhas.push(...this.falhas(1002 + 0.12 * (f - 1049), 0.92)); img.vinh = lerp(0.42, 0.30, prox);
      FU.uHalo.value.w = 1;
    }
    if (P === 8) {
      const sec = f < 1251; const vol = smooth(1254, 1290, f); this.clima(LADO, lz); olho(); const co = 1 - smooth(1256, 1312, f); U.uCoral.value = 0.95 * co; this.pal.u.uCoralP.value = 0.65 * co; U.uMacio.value = 0.7; if (sec) { ilhas.push(...this.falhas(1016, 0.95)); U.uEsc.value = 0.5; U.uFosco.value = 0.8; } else { const e = 1 - smooth(1288, 1314, f); ilhas.push([0.28, -0.24, 0.10 * e, 0.065 * e], [-0.30, 0.14, 0.10 * e, 0.07 * e], [0.10, 0.20, 0.09 * e, 0.05 * e], [-0.16, -0.30, 0.08 * e, 0.05 * e]); }
      U.uFilme.value = sec ? 0.12 : 0.20 + 0.16 * pulso(f, 1280, 12, 44) + 0.05 * vol; U.uBrilho.value = sec ? 0.75 : 1.15 + 0.35 * pulso(f, 1280, 12, 44); if (f >= 1280) U.uLus.value = lerp(-0.85, 1.1, clamp((f - 1280) / 36));
    }
    if (P === 9) { this.clima(CLARO, lz); olho(); const s1 = f < 1398; const e = s1 ? smooth(1330, 1372, f) : 0; ilhas.push([0.02, -0.04, 0.24 * e, 0.09 * e], [-0.28, -0.20, 0.08 * e, 0.06 * e], [0.30, -0.16, 0.07 * e, 0.06 * e]); U.uFilme.value = s1 ? 0.18 : 0.24 + 0.20 * pulso(f, 1418, 8, 24); U.uBrilho.value = s1 ? 0.95 : 1.2; if (f >= 1412) U.uLus.value = lerp(-0.85, 0.9, (f - 1412) / 29); }
    this.poeIlhas(ilhas); return img;
  }
  desenha(r: THREE.WebGLRenderer, f: number) {
    const tam = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.img || this.img.cena.width !== tam.x) this.img = new Imagem(tam.x, tam.y);
    this.cam.aspect = tam.x / tam.y; const o = this.quadro(f); this.luz.sobe(tam.y); this.po.sobe(tam.y); this.img.desenha(r, this.cena, this.cam, o);
  }
}
export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => new Mundo(), []); const ref = useRef(f); ref.current = f; const gl = useThree((s) => s.gl);
  useFrame(() => mundo.desenha(gl, ref.current), 1); return null;
};
