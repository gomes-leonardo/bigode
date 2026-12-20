// Geometria auxiliar do kit "oleo" (base copiada do kit pimenta): grades paramétricas, tubos de raio variável (inteiros ou meia-cana),
// interpolação monótona e deformação por ruído. Tudo determinístico.
import * as THREE from "three";
import { clamp } from "./base";

export type Ponto = { p: THREE.Vector3; cor?: [number, number, number]; ao?: number };

/** grade (nu x nv quads) com uv, aAO e aCor opcional. `inverte` troca o lado da frente. */
export const grade = (nu: number, nv: number, fn: (i: number, j: number) => Ponto, inverte = false) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const cor: number[] = [];
  const ao: number[] = [];
  let temCor = false;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const q = fn(i, j);
      pos.push(q.p.x, q.p.y, q.p.z);
      uv.push(i / nu, j / nv);
      if (q.cor) temCor = true;
      const c = q.cor ?? [1, 1, 1];
      cor.push(c[0], c[1], c[2]);
      ao.push(q.ao ?? 1);
    }
  const idx: number[] = [];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      if (inverte) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aAO", new THREE.Float32BufferAttribute(ao, 1));
  if (temCor) g.setAttribute("aCor", new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** interpolação monótona (PCHIP) de pares [x, y] ordenados por x */
export const monotona = (pts: [number, number][]) => {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const h = xs.slice(0, -1).map((x, i) => xs[i + 1] - x);
  const d = h.map((hi, i) => (ys[i + 1] - ys[i]) / hi);
  const m = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i];
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
  };
};

/**
 * tubo de raio variável ao longo de uma curva. Para curvas no plano xy use `plano: true`: o referencial fica
 * travado (normal no plano, binormal = +z) e o arco [th0, th1] = [PI, 2PI] dá a meia-cana do lado -z (corte sagital).
 * uv.x = posição ao longo da curva (0..1), uv.y = volta.
 */
export const tuboVar = (o: {
  curva: THREE.Curve<THREE.Vector3>; nT: number; nR: number; raio: (t: number) => number; th0?: number; th1?: number; plano?: boolean;
  achata?: (t: number) => number; inverte?: boolean; ao?: (t: number, th: number) => number; cor?: (t: number, th: number) => [number, number, number];
}) => {
  const th0 = o.th0 ?? 0;
  const th1 = o.th1 ?? Math.PI * 2;
  const quadros = o.plano ? null : o.curva.computeFrenetFrames(o.nT, false);
  return grade(o.nT, o.nR, (i, j) => {
    const t = i / o.nT;
    const th = th0 + (th1 - th0) * (j / o.nR);
    const c = o.curva.getPointAt(t);
    let N: THREE.Vector3;
    let B: THREE.Vector3;
    if (quadros) {
      N = quadros.normals[i].clone();
      B = quadros.binormals[i].clone();
    } else {
      const tg = o.curva.getTangentAt(t);
      N = new THREE.Vector3(-tg.y, tg.x, 0).normalize();
      B = new THREE.Vector3(0, 0, 1);
    }
    const r = o.raio(t);
    const ach = o.achata ? o.achata(t) : 1;
    const p = c.add(N.multiplyScalar(Math.cos(th) * r)).add(B.multiplyScalar(Math.sin(th) * r * ach));
    return { p, ao: o.ao ? o.ao(t, th) : 1, cor: o.cor ? o.cor(t, th) : undefined };
  }, o.inverte);
};

/** curva Catmull-Rom a partir de pares/triplas */
export const curva = (pts: number[][], tensao = 0.5) =>
  new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2] ?? 0)), false, "catmullrom", tensao);

/** raio que vai de a até b com perfil suave (ponta arredondada opcional nas extremidades) */
export const raioPerfil = (pts: [number, number][], pontas = 0) => {
  const f = monotona(pts);
  return (t: number) => {
    let r = f(t);
    if (pontas > 0) {
      const e = Math.min(clamp(t / pontas), clamp((1 - t) / pontas));
      r *= Math.sqrt(Math.max(0, 1 - Math.pow(1 - e, 2)));
    }
    return Math.max(r, 1e-4);
  };
};
