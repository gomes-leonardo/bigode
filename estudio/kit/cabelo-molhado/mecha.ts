// Mecha de cabelo molhado: 56 fios principais agrupados em mechas úmidas + fios finos entre eles. Cada quadro recalcula todas as
// linhas centrais a partir dos parâmetros (agrupamento, secagem, deslize, fios quebrados e pontas duplas).
import * as THREE from "three";
import { clamp, lerp, rng, smooth } from "../oleo/base";
import { GLSL_PELO, Tubos, unisPelo } from "./tubos";
import { GN, GP, NG, altura } from "./quarto";

export const N_PRINC = 56, N_FINO = 560, N_QUEBRA = 18, N_PONTA = 16, N_MECHA = 9;
const SEG = 84;
export type EstadoMecha = {
  /** 0..1 quanto os fios se juntam em mechas úmidas */ agrupa: number;
  /** 0 molhado .. 1 seco, solto e alinhado */ seco: number;
  /** deslize lateral (x, z) na fração t do comprimento */ desliza?: (t: number) => [number, number];
  /** progresso 0..1 da quebra do fio k (0..N_QUEBRA-1) */ quebra?: (k: number) => number;
  /** abertura 0..1 da ponta dupla k */ ponta?: (k: number) => number;
  /** relógio do balanço do ar (secador) e força */ ar?: number; arK?: number;
  altura?: (x: number, z: number) => number;
};
type Fio = { c: number; l: number; r: number; cam: number; a: number; ph: number; k: number; len: number; alto: number };

export class Mecha {
  tb: Tubos; fios: Fio[] = []; total = N_PRINC + N_FINO + 2 * N_QUEBRA + N_PONTA; mechas: { uc: number; ph: number; am: number; fim: number; cx: number }[] = []; alt = altura; base = new Float32Array((SEG + 1) * 3);
  constructor() {
    this.tb = new Tubos(this.total, SEG, 7, { comp: 9, decl: GLSL_PELO, unis: unisPelo(), frag: "gl_FragColor=vec4(pelo(vP,n,v,T,uCorP,vQ.x,vQ.y,vQ.z,1.),1.);" });
    const R = rng(4107); for (let c = 0; c < N_MECHA; c++) this.mechas.push({ uc: ((c + 0.5) / N_MECHA) * 2 - 1 + (R() - 0.5) * 0.10, ph: R() * 6.28, am: 0.09 + 0.09 * R(), fim: 0.86 + 0.14 * R(), cx: (R() - 0.5) * 0.3 });
    const novo = (i: number, fino: boolean): Fio => { const c = i % N_MECHA; const g = (R() + R()) - 1; return { c, l: g, r: fino ? 0.0075 + 0.0085 * R() : 0.030 + 0.017 * R(), cam: R(), a: fino ? 0.022 + 0.035 * R() : 0.012 + 0.016 * R(), ph: R() * 6.28, k: 5 + 6 * R(), len: this.mechas[c].fim * (fino ? 0.80 + 0.22 * R() : 0.88 + 0.12 * R()), alto: fino && R() < 0.10 ? 0.05 + 0.10 * R() : 0 }; };
    for (let i = 0; i < N_PRINC; i++) this.fios.push(novo(i, false)); for (let i = 0; i < N_FINO; i++) this.fios.push(novo(i, true));
    for (let i = 0; i < N_QUEBRA; i++) { const f = novo(i * 5 + 2, false); f.r = 0.026 + 0.010 * R(); f.cam = 0.94 + 0.06 * R(); f.l = (R() - 0.5) * 1.5; f.alto = 0.03; this.fios.push(f); }
  }
  private guia(t: number, o: THREE.Vector3, n: THREE.Vector3) { const q = clamp(t, 0, 0.99999) * NG, i = Math.floor(q), f = q - i; o.lerpVectors(GP[i], GP[i + 1], f); n.lerpVectors(GN[i], GN[i + 1], f); }
  private o = new THREE.Vector3(); private nn = new THREE.Vector3();
  /** ponto do fio (sem raio) na fração tt do comprimento total da guia */
  private ponto(f: Fio, tt: number, e: EstadoMecha, out: number[]) {
    const m = this.mechas[f.c], s = e.seco; const u = tt / f.len; this.guia(tt, this.o, this.nn);
    const larg = 0.62 + 0.30 * smooth(0, 0.35, tt) + 0.62 * smooth(0.45, 1, tt) ** 1.2 * (1 - 0.35 * s); const junta = e.agrupa * (1 - s);
    const lm = (0.165 + 0.05 * smooth(0.2, 0.6, tt)) * lerp(1.25, 0.72, junta) * (1 + 0.55 * s) * lerp(1, 0.13 + 0.45 * s, smooth(0.24, 1.0, u) * (0.70 + 0.30 * junta));
    const onda = m.am * Math.sin(tt * 7.5 + m.ph) * smooth(0.1, 0.7, tt) * (1 - 0.6 * s) + 0.20 * Math.sin(tt * 6.2 + 0.4) * smooth(0, 0.3, tt) + m.cx * smooth(0.65, 1, tt) ** 2 * (1 - 0.5 * s);
    const ar = (e.arK ?? 0) * smooth(0.25, 1, tt) * Math.sin((e.ar ?? 0) - tt * 7 + f.ph * 0.35); const lat = m.uc * larg + onda + f.l * lm + f.a * Math.sin(tt * f.k * 2 + f.ph) * (1 - 0.6 * s) + ar * 0.09;
    let x = this.o.x + this.nn.x * lat, z = this.o.z + this.nn.z * lat; if (e.desliza) { const d = e.desliza(tt); x += d[0]; z += d[1]; }
    const cu = Math.exp(-1.25 * (lat / (larg + 0.12)) ** 2); const camada = f.cam * (0.30 * cu * (1 - 0.62 * smooth(0.55, 1, tt)) + 0.05 * (1 - Math.min(1, f.l * f.l)) + 0.06 * s * cu) + f.alto * Math.sin(Math.PI * clamp(u)) ** 2 + (ar > 0 ? ar * 0.10 * f.cam : 0);
    out[0] = x; out[2] = z; out[1] = this.alt(x, z) + f.r * 0.8 + camada; return out;
  }
  /** alisa a linha central do fio (sem quinas onde a mecha sobe ou desce no tecido) */
  private alisa(i: number) {
    const D = this.tb.dado, o = i * (SEG + 1) * 4, t = this.base; for (let v = 0; v < 3; v++) for (let c = 0; c < 3; c++) { for (let s = 0; s <= SEG; s++) { let a = 0, w = 0; for (let k = -4; k <= 4; k++) { const j = s + k < 0 ? 0 : s + k > SEG ? SEG : s + k; const p = 5 - Math.abs(k); a += p * D[o + j * 4 + c]; w += p; } t[s] = a / w; } for (let s = 0; s <= SEG; s++) D[o + s * 4 + c] = t[s]; }
    for (let s = 0; s <= SEG; s++) { const q = o + s * 4, y = this.alt(D[q], D[q + 2]) + D[q + 3] * 0.8, d = D[q + 1] - y; t[s] = y + 0.5 * (d + Math.sqrt(d * d + 0.012)) - 0.03; }
    for (let s = 0; s <= SEG; s++) { let a = 0, w = 0; for (let k = -3; k <= 3; k++) { const j = s + k < 0 ? 0 : s + k > SEG ? SEG : s + k, p = 4 - Math.abs(k); a += p * t[j]; w += p; } D[o + s * 4 + 1] = a / w; }
  }
  poe(e: EstadoMecha) {
    this.alt = e.altura ?? altura; const T = this.tb, q = [0, 0, 0], q2 = [0, 0, 0]; const nb = N_PRINC + N_FINO; const inc = (e.seco ? 1 : 0) * 0; void inc;
    for (let i = 0; i < nb; i++) { const f = this.fios[i]; for (let s = 0; s <= SEG; s++) { const u = s / SEG; this.ponto(f, u * f.len, e, q); const r = f.r * (0.92 + 0.08 * Math.sin(u * 40 + f.ph)) * Math.pow(1 - u, 0.42) * (u > 0.999 ? 0 : 1); T.p(i, s, q[0], q[1], q[2], Math.max(r, 0)); } this.alisa(i); }
    // fios que quebram: duas metades contínuas até quebrar; depois a de baixo cai de lado no tecido e a de cima sobe um pouco
    for (let k = 0; k < N_QUEBRA; k++) { const f = this.fios[nb + k], b = clamp(e.quebra?.(k) ?? 0), tq = 0.40 + 0.38 * ((k * 0.618) % 1), sg = k % 2 ? 1 : -1, ia = nb + 2 * k, ib = ia + 1; const dl = sg * (0.55 + 0.75 * ((k * 0.37) % 1)) * b, cv = sg * 0.32 * b;
      for (let s = 0; s <= SEG; s++) { const u = s / SEG;
        this.ponto(f, u * tq * f.len, e, q); const sobe = b * smooth(0.72, 1, u); T.p(ia, s, q[0] + cv * 0.55 * sobe, q[1] + 0.20 * sobe * sobe, q[2] - 0.10 * sobe, f.r * (u > 0.999 ? 0 : 1 - 0.25 * b * smooth(0.94, 1, u)));
        const tt = (tq + (1 - tq) * u) * f.len; this.ponto(f, tt, e, q); if (b > 0) { const x = q[0] + dl * (0.8 + 0.5 * u) + cv * Math.sin(u * 2.6), z = q[2] + 0.28 * b + 0.12 * b * Math.sin(u * 3 + k); const yh = this.alt(x, z) + f.r; q[1] = lerp(q[1], yh, Math.min(1, b * 1.15)) + 0.35 * Math.sin(Math.PI * b); q[0] = x; q[2] = z; }
        T.p(ib, s, q[0], q[1], q[2], f.r * Math.pow(1 - u, 0.42) * (u > 0.999 || (b > 0.01 && s === 0) ? 0 : 1)); } }
    // pontas duplas: um segundo ramo sai do terço final de um fio principal
    for (let k = 0; k < N_PONTA; k++) { const f = this.fios[(k * 3 + 1) % N_PRINC], b = clamp(e.ponta?.(k) ?? 0), i = nb + 2 * N_QUEBRA + k, sg = k % 2 ? 1 : -1; for (let s = 0; s <= SEG; s++) { const u = s / SEG, uu = 0.74 + 0.25 * u; this.ponto(f, uu * f.len, e, q); this.ponto(f, Math.min(1, uu + 0.01) * f.len, e, q2); let dx = q2[0] - q[0], dz = q2[2] - q[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const ab = 0.30 * b * u * u * sg; const x = q[0] - dz * ab, z = q[2] + dx * ab; T.p(i, s, x, Math.max(q[1], this.alt(x, z) + f.r) + 0.05 * b * u, z, b > 0.001 ? f.r * 0.8 * Math.pow(1 - u, 0.4) * (u > 0.999 ? 0 : 1) : 0); } }
    T.u.uMol.value = 1 - e.seco; T.u.uLus.value = 1 + 0.35 * e.seco; T.sobe();
  }
}
