// Peças do Short "fio-dental-forca": a boca-maquete (dois dentes, gengiva, placa e corte), o fio trançado, restos de comida, linhas de
// força, gotinha, letra C, selo de OK e celular.
import * as THREE from "three";
import { criaCelular as celBase } from "../condicionador-raiz/objetos";
import { rng, ruido3 } from "../oleo/base";
import { COR, CORTE, Fios, HX, HZ, Inst, M, T, cl, criaUGen, extruda, g2, geoDe, grupo, lin, matCorteDente, matCorteGengiva, matEsmalte, matGengiva, matOsso, matPlaca, matVidro, mix, solido, type Pacote } from "./base";

export class Boca {
  g = new THREE.Group(); ug = criaUGen(); uE = { uBri: { value: 0 } }; uD = { uBri: { value: 0 } }; uV = { uBri: { value: 0 }, uVid: { value: 1 } }; uA = { uAc: { value: 0 } }; uO = { uOs: { value: 0 } };
  uP = [0, 1].map(() => ({ uCr: { value: 0 }, uLi: { value: 9 } })); d: THREE.Mesh[]; vid: THREE.Mesh; g1: THREE.Mesh; g2: THREE.Mesh; pl: THREE.Mesh[]; corte: THREE.Group; z: number;
  constructor(pk: Pacote) {
    const gd = geoDe(pk, "den"), gp = geoDe(pk, "pla"); this.d = [M(gd, matEsmalte(this.uE)), M(gd, matEsmalte(this.uD))]; this.vid = T(gd, matVidro(this.uV), false); this.vid.renderOrder = 20; this.g1 = M(geoDe(pk, "gen"), matGengiva(this.ug)); this.g2 = M(geoDe(pk, "ges"), matGengiva(this.ug)); this.pl = this.uP.map((u) => M(gp, matPlaca(u)));
    this.corte = grupo(T(geoDe(pk, "cde"), matCorteDente(this.uE)), T(geoDe(pk, "cge"), matCorteGengiva(this.ug, this.uA)), T(geoDe(pk, "cos"), matOsso(this.uO))); this.g.add(...this.d, this.vid, this.g1, this.g2, ...this.pl, this.corte);
    // ponto da frente da papila, onde entram a marca e a gotinha
    const r = new THREE.Raycaster(new THREE.Vector3(0, 0.30, 6), new THREE.Vector3(0, 0, -1)); this.g1.updateMatrixWorld(); this.z = r.intersectObject(this.g1)[0]?.point.z ?? 1.1; this.ug.uMp.value.set(0, 0.30, this.z);
  }
  zera() { this.ug.uAf.value = 0; this.ug.uMa.value = 0; this.ug.uMg.value = 0; this.uE.uBri.value = 0; this.uD.uBri.value = 0; this.uA.uAc.value = 0; this.uO.uOs.value = 0; CORTE.uCorte.value = 99; this.corte.visible = false; this.vid.visible = false; this.d[0].visible = this.d[1].visible = true; for (const u of this.uP) { u.uCr.value = 0; u.uLi.value = 9; } for (const p of this.pl) p.visible = false; this.poe(1, 0); }
  /** X0 = centro dos dentes (1 encostados, 1,42 afastados); folga = quanto o fio abre o ponto de contato */
  poe(X0: number, folga: number) { const s = X0 > 1.2; this.g1.visible = !s; this.g2.visible = s; const x = X0 + folga; this.d[0].position.x = this.pl[0].position.x = this.vid.position.x = -x; this.d[1].position.x = this.pl[1].position.x = x; this.d[1].scale.x = this.pl[1].scale.x = -1; }
  placa(i: number, cresce: number, limpa: number) { this.pl[i].visible = cresce > 0.01 && limpa > 0.2; this.uP[i].uCr.value = cresce; this.uP[i].uLi.value = limpa; }
}

export type EstFio = { h: number; x?: number; C?: number; X0?: number; desl?: number; gira?: number; sobe?: number; solto?: number; fora?: number };
/** fio dental: três cabos torcidos numa linha esticada em V que desce entre os dentes; C = 0 reto .. 1 abraçado no dente da direita */
export class Fio {
  static SEG = 460; static R = 0.033; F: Fios; m: THREE.Mesh; u = { uBri: { value: 0 } };
  constructor() { this.F = new Fios(3, Fio.SEG, 8, solido({ cor: COR.fio, k: 1.0, rug: 0.30, esp: 0.5, sss: 0.05, unis: this.u, decl: "uniform float uBri;", extra: "cor*=mix(vec3(.72,.80,.88),vec3(1.),smoothstep(-.5,.5,dot(n,normalize(uKeyDir+uFrenteDir))));em+=uCor*(.10+.35*uBri);" })); this.m = this.F.m; }
  poe(e: EstFio) {
    const { h } = e, x = e.x ?? 0, C = e.C ?? 0, X0 = e.X0 ?? 1, gi = e.gira ?? 0, so = e.sobe ?? 0, n = 9, P: THREE.Vector3[] = []; const hx = HX(h) + 0.06 + (e.fora ?? 0), hz = HZ(h) + 0.06 + 0.4 * (e.fora ?? 0), pw = (c: number) => Math.sign(c) * Math.abs(c) ** (2 / 2.6);
    const up = 1.55 + 0.85 * cl(2.6 - h, 0, 2.2) + so; const A = new THREE.Vector3(mix(-2.6, 2.3, C) + gi * 0.9, mix(up, 1.5, C) - gi * 0.5, mix(1.75, 1.9, C)).normalize(), B = new THREE.Vector3(mix(2.6, 2.5, C) + gi * 0.9, mix(up, 1.7, C) + gi * 0.5, mix(-1.75, -1.5, C)).normalize();
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = mix(1.80, -1.80, t); const rx = x, rz = mix(0.74, -0.74, t); P.push(new THREE.Vector3(mix(rx, X0 - hx * pw(Math.cos(a)), C), h + 0.03 * (Math.abs(t - 0.5) * 2) ** 2 * (1 - C), mix(rz, hz * pw(Math.sin(a)), C))); }
    const a0 = P[0], b0 = P[n - 1]; const pts = [a0.clone().addScaledVector(A, 9), a0.clone().addScaledVector(A, 4), a0.clone().addScaledVector(A, 1.4), a0.clone().addScaledVector(A, 0.35), ...P, b0.clone().addScaledVector(B, 0.35), b0.clone().addScaledVector(B, 1.4), b0.clone().addScaledVector(B, 4), b0.clone().addScaledVector(B, 9)];
    const cv = new THREE.CatmullRomCurve3(pts, false, "centripetal"); cv.arcLengthDivisions = 700; const N = Fio.SEG, S = cv.getSpacedPoints(N), L = cv.getLength(); const U: THREE.Vector3[] = [], W: THREE.Vector3[] = []; const u = new THREE.Vector3(0.1, 0, 1).normalize(), tg = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { tg.copy(S[Math.min(N, i + 1)]).sub(S[Math.max(0, i - 1)]).normalize(); u.addScaledVector(tg, -u.dot(tg)).normalize(); U.push(u.clone()); W.push(tg.clone().cross(u)); }
    const q = Fio.R * (1 + 0.5 * (e.solto ?? 0)), pz = 2 * Math.PI / 0.40, meio = L / 2; for (let k = 0; k < 3; k++) this.F.poe(k, (t, o) => { const i = Math.round(t * N), w = (t * L - meio + (e.desl ?? 0)) * pz + (k * 2 * Math.PI) / 3, c = Math.cos(w) * q * 1.02, s = Math.sin(w) * q * 1.02; o[0] = S[i].x + U[i].x * c + W[i].x * s; o[1] = S[i].y + U[i].y * c + W[i].y * s; o[2] = S[i].z + U[i].z * c + W[i].z * s; }, () => q * 1.06); this.F.fim();
  }
}

/** restos de comida: pedacinhos arredondados irregulares (grão dourado-tostado e folhinha) */
export class Restos {
  g = new THREE.Group(); a: Inst; b: Inst; S: number[][]; 
  constructor() { const geo = (s: number, e: [number, number, number]) => { const g = new THREE.IcosahedronGeometry(1, 12), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(P, i), k = 1 + 0.34 * ruido3(v.x * 1.5 + s, v.y * 1.5, v.z * 1.5) + 0.10 * ruido3(v.x * 4 + s, v.y * 4, v.z * 4); P.setXYZ(i, v.x * k * e[0], v.y * k * e[1], v.z * k * e[2]); } g.computeVertexNormals(); return g; };
    this.a = new Inst(geo(2, [1, 0.8, 0.9]), solido({ cor: "#B56A32", k: 0.95, rug: 0.5, esp: 0.35, sss: 0.35, extra: "cor*=.80+.4*vn(vO*4.);em+=uCor*.04;" }), 12, true); this.b = new Inst(geo(7, [1.15, 0.75, 0.42]), solido({ cor: "#5E9440", k: 0.95, rug: 0.42, esp: 0.4, sss: 0.3, extra: "cor*=.80+.4*vn(vO*4.);em+=uCor*.04;" }), 12, true); this.g.add(this.a.m, this.b.m);
    this.S = [[-0.10, 1.62, 0.66, 0.100, 0], [0.11, 1.38, 0.74, 0.115, 1], [-0.07, 1.12, 0.76, 0.130, 0], [0.17, 1.00, 0.82, 0.095, 0], [-0.19, 0.90, 0.86, 0.085, 1], [0.04, 2.36, 0.52, 0.105, 0], [-0.34, 2.62, 0.30, 0.085, 1]]; }
  /** cr(i) = crescimento; sai(i) = 0 parado .. 1 já caiu para a frente */
  poe(cr: (i: number) => number, sai: (i: number) => number, f: number) { this.a.zera(); this.b.zera(); const R = rng(5); this.S.forEach(([x, y, z, r, q], i) => { const s = sai(i), c = cr(i) * (1 - s ** 3), d = R() - 0.5; (q ? this.b : this.a).poe(x + 1.5 * d * s, y + 0.30 * s - 2.2 * s * s, z + 0.9 * s, r * c, r * c, r * c, undefined, [i + 3 * s, 1.7 * i + 0.05 * Math.sin(f / 15 + i), 2.1 * i + 4 * s]); }); this.a.sobe(); this.b.sobe(); }
}
/** lascas de placa que saem com o fio */
export class Lascas { I = new Inst(new THREE.DodecahedronGeometry(1, 1), solido({ cor: COR.placa, rug: 0.4, esp: 0.4, sss: 0.3, extra: "em+=uCor*.06;" }), 40, true);
  poe(f: number, f0: number, n: number, o: (i: number) => [number, number, number], dir: number) { const R = rng(11 + f0); for (let i = 0; i < n; i++) { const a = R(), b = R(), c = R(), d = R(), t = (f - f0 - i * 0.9) / 38; if (t <= 0 || t >= 1) continue; const p = o(i), e = 1 - (1 - t) ** 2; const r = (0.030 + 0.045 * d) * Math.min(1, t * 8) * (1 - t ** 3); this.I.poe(p[0] + dir * (0.2 + 0.7 * a) * e, p[1] + (0.35 + 0.6 * b) * e - 1.5 * t * t, p[2] + (0.25 + 0.9 * c) * e, r, r * 0.6, r, undefined, [t * 6 + i, i, t * 4]); } } }
/** linhas de força: riscos 3D com ponta de seta, apontando para baixo (comprimento 1) */
export const criaForca = () => { const g = new THREE.Group(), u = { uK: { value: 0 } }; const pr: [number, number][] = [[0.0001, 1], [0.012, 0.96], [0.026, 0.75], [0.040, 0.30], [0.044, 0.27], [0.105, 0.265], [0.112, 0.245], [0.055, 0.11], [0.0001, 0]]; const geo = new THREE.LatheGeometry(pr.reverse().map(([r, y]) => new THREE.Vector2(r, y)), 28); const m = solido({ cor: COR.forca, k: 1, rug: 0.35, esp: 0.6, extra: "em+=uCor*.35;" }); const l = [0, 1, 2, 3, 4, 5].map(() => { const k = T(geo, m, false); g.add(k); return k; }); void u; return { g, l }; };
/** gotinha discreta: corpo redondo com pontinha */
export const criaGota = () => { const p: [number, number][] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI; p.push([Math.max(1e-4, Math.sin(a) * (1 - 0.52 * (1 - (1 - Math.cos(a)) / 2) ** 2.2)), Math.cos(a) * (Math.cos(a) > 0 ? 1.45 : 1)]); } return T(new THREE.LatheGeometry(p.reverse().map(([x, y]) => new THREE.Vector2(x, y)), 40), solido({ cor: COR.marca, k: 0.95, rug: 0.08, esp: 1, sss: 0.3, extra: "em+=uCor*(.10+.25*pow(clamp(dot(n,-uKeyDir)*.5+.5,0.,1.),3.));" })); };
/** letra C 3D (raio 1) com ponta arredondada */
export const criaC = () => { const g = new THREE.Group(), u = { uB: { value: 0 } }; const m = () => solido({ cor: COR.ceu, k: 1, rug: 0.24, esp: 0.8, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.20+.5*uB);" }); const a0 = 0.80, a1 = 2 * Math.PI - 0.80; class Arco extends THREE.Curve<THREE.Vector3> { constructor() { super(); } getPoint(t: number, o = new THREE.Vector3()) { const a = a0 + (a1 - a0) * t; return o.set(Math.cos(a) * 0.86, Math.sin(a), 0); } } g.add(T(new THREE.TubeGeometry(new Arco(), 120, 0.235, 30).scale(1, 1, 0.85), m())); for (const a of [a0, a1]) { const e = T(new THREE.SphereGeometry(0.235, 32, 24).scale(1, 1, 0.85), m()); e.position.set(Math.cos(a) * 0.86, Math.sin(a), 0); g.add(e); } return { g, u }; };
/** selo de OK azul-menta: medalha de borda ondulada com aro e "visto" em relevo (raio 1) */
export const criaSelo = () => { const g = new THREE.Group(), u = { uB: { value: 0 } }; const s = new THREE.Shape(); for (let i = 0; i <= 240; i++) { const a = (i / 240) * Math.PI * 2, r = 0.95 + 0.055 * Math.cos(a * 14); if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); } const m = (k: number, e: number) => solido({ cor: COR.menta, k, rug: 0.26, esp: 0.8, unis: u, decl: "uniform float uB;", extra: `em+=uCor*(${e.toFixed(2)}+.5*uB);` }); g.add(T(extruda(s, 0.13, 0.05, 6), m(0.72, 0.06))); const aro = T(new THREE.TorusGeometry(0.76, 0.045, 20, 96), m(0.95, 0.14)); aro.position.z = 0.115; g.add(aro);
  const v = new THREE.Shape(); ([[-0.48, 0.00], [-0.31, 0.17], [-0.10, -0.06], [0.34, 0.40], [0.51, 0.23], [-0.10, -0.40]] as [number, number][]).forEach(([x, y], i) => (i ? v.lineTo(x, y) : v.moveTo(x, y))); v.closePath(); const c = T(extruda(v, 0.10, 0.045, 5), solido({ cor: "#FFFFFF", rug: 0.25, esp: 0.7, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.25+.3*uB);" })); c.position.z = 0.17; g.add(c); return { g, u }; };
/** celular com ícone de compartilhar em relevo e botões laterais */
export const criaCelular = () => { const c = celBase(); for (const [x, y, h] of [[1.03, 0.75, 0.5], [-1.03, 1.0, 0.32], [-1.03, 0.5, 0.32]]) { const b = T(new THREE.CapsuleGeometry(0.035, h, 6, 14), solido({ cor: "#AFC3D2", metal: 0.8, rug: 0.2, esp: 1 })); b.position.set(x, y, 0); c.g.add(b); } return c; };
void lin; void g2;
