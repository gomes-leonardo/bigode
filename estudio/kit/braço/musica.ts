// Kit "braço": fone de ouvido grande e notas musicais 3D douradas.
import * as THREE from "three";
import { comSombra, lin, solido } from "./luz";

export const criaFone = () => {
  const g = new THREE.Group();
  const casco = solido({ cor: "#1B2A55", rug: 0.18, esp: 1.0 }),
    ouro = solido({ cor: "#F5C95A", k: 1.0, rug: 0.22, esp: 1, metal: 1 }),
    couro = solido({ cor: "#2A2F48", rug: 0.6, esp: 0.35 });
  const add = (
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    p?: THREE.Group,
  ) => {
    const x = comSombra(new THREE.Mesh(geo, m));
    (p ?? g).add(x);
    return x;
  };
  // arco: fita larga com cantos macios (varredura de uma superelipse)
  const arco = (
    R: number,
    larg: number,
    esp: number,
    a0: number,
    a1: number,
  ) => {
    const n = 90,
      k = 28,
      pos: number[] = [],
      idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      const c = new THREE.Vector3(
          Math.cos(a) * R * 0.94,
          Math.sin(a) * R * 1.06,
          0,
        ),
        nn = new THREE.Vector3(
          Math.cos(a) * 1.06,
          Math.sin(a) * 0.94,
          0,
        ).normalize();
      const fim = Math.min(1, Math.min(i, n - i) / 5 + 0.05);
      for (let j = 0; j < k; j++) {
        const w = (j / k) * Math.PI * 2,
          s = (x: number) => Math.sign(x) * Math.abs(x) ** 0.55;
        const q = c
          .clone()
          .addScaledVector(nn, s(Math.cos(w)) * esp * Math.sqrt(fim));
        q.z +=
          s(Math.sin(w)) *
          larg *
          Math.sqrt(fim) *
          (0.72 + 0.28 * Math.sin(a) ** 2);
        pos.push(q.x, q.y, q.z);
        if (i < n) {
          const A = i * k + j,
            B = i * k + ((j + 1) % k);
          idx.push(A, A + k, B, B, A + k, B + k);
        }
      }
    }
    const o = new THREE.BufferGeometry();
    o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    o.setAttribute(
      "uv",
      new THREE.Float32BufferAttribute(
        new Float32Array((pos.length / 3) * 2),
        2,
      ),
    );
    o.setIndex(idx);
    o.computeVertexNormals();
    return o;
  };
  add(arco(1.0, 0.17, 0.045, -0.12, Math.PI + 0.12), casco);
  add(arco(0.93, 0.15, 0.055, 0.5, Math.PI - 0.5), couro);
  for (const l of [-1, 1]) {
    const c = new THREE.Group();
    c.position.set(l * 0.93, -0.36, 0);
    c.rotation.z = l * (Math.PI / 2 - 0.1) * -1;
    g.add(c);
    const lat = (pts: [number, number][]) => {
      const cv = new THREE.CatmullRomCurve3(
        pts.map((p) => new THREE.Vector3(p[0], p[1], 0)),
        false,
        "catmullrom",
        0.35,
      );
      return new THREE.LatheGeometry(
        cv.getPoints(60).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)),
        64,
      );
    };
    const s = 1;
    const cp = add(
      lat([
        [0.52, -0.06],
        [0.56, 0.02],
        [0.55, 0.14],
        [0.46, 0.24],
        [0.3, 0.27],
        [0, 0.275],
      ]),
      casco,
      c,
    );
    cp.scale.set(1, s, 1.18);
    const an = add(new THREE.TorusGeometry(0.36, 0.022, 14, 64), ouro, c);
    an.rotation.x = Math.PI / 2;
    an.position.y = 0.262;
    an.scale.set(1, 1.18, 1);
    const al = add(new THREE.TorusGeometry(0.42, 0.135, 20, 64), couro, c);
    al.rotation.x = Math.PI / 2;
    al.position.y = -0.13;
    al.scale.set(1, 1.18, 0.95);
    const ha = add(new THREE.CapsuleGeometry(0.05, 0.42, 8, 16), ouro);
    ha.position.set(l * 1.02, -0.06, 0);
    ha.rotation.z = l * 0.05;
  }
  return g;
};

const cabeca = (x: number, y: number, k = 1) => {
  const s = new THREE.Shape();
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2,
      ex = Math.cos(a) * 0.2 * k,
      ey = Math.sin(a) * 0.135 * k,
      r = 0.42;
    const X = x + ex * Math.cos(r) - ey * Math.sin(r),
      Y = y + ex * Math.sin(r) + ey * Math.cos(r);
    if (i) s.lineTo(X, Y);
    else s.moveTo(X, Y);
  }
  return s;
};
const ret = (x0: number, y0: number, x1: number, y1: number) => {
  const s = new THREE.Shape();
  s.moveTo(x0, y0);
  s.lineTo(x1, y0);
  s.lineTo(x1, y1);
  s.lineTo(x0, y1);
  s.closePath();
  return s;
};
export const geoNota = (tipo: 0 | 1) => {
  const ex = (s: THREE.Shape, d: number) =>
    new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 5,
      curveSegments: 24,
    }).translate(0, 0, -d / 2);
  const gs: THREE.BufferGeometry[] = [];
  if (tipo === 0) {
    gs.push(ex(cabeca(0, 0), 0.12), ex(ret(0.145, 0.06, 0.185, 0.86), 0.05));
    const b = new THREE.Shape();
    b.moveTo(0.15, 0.87);
    b.bezierCurveTo(0.2, 0.68, 0.46, 0.62, 0.42, 0.3);
    b.bezierCurveTo(0.4, 0.48, 0.3, 0.55, 0.17, 0.6);
    b.closePath();
    gs.push(ex(b, 0.05));
  } else {
    gs.push(
      ex(cabeca(-0.28, 0), 0.12),
      ex(cabeca(0.32, 0.08), 0.12),
      ex(ret(-0.135, 0.06, -0.095, 0.8), 0.05),
      ex(ret(0.465, 0.14, 0.505, 0.9), 0.05),
    );
    const b = new THREE.Shape();
    b.moveTo(-0.135, 0.7);
    b.lineTo(0.505, 0.8);
    b.lineTo(0.505, 0.96);
    b.lineTo(-0.135, 0.86);
    b.closePath();
    gs.push(ex(b, 0.07));
  }
  const pos: number[] = [],
    nor: number[] = [];
  for (const g of gs) {
    const h = g.index ? g.toNonIndexed() : g;
    pos.push(...(h.attributes.position.array as Float32Array));
    nor.push(...(h.attributes.normal.array as Float32Array));
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  o.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  o.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2),
  );
  o.translate(0, -0.35, 0);
  return o;
};
export const criaNotas = (n: number) => {
  const g = new THREE.Group(),
    u = { uPul: { value: 0 } };
  const m = solido({
    cor: "#F5C95A",
    k: 1.05,
    rug: 0.2,
    esp: 1,
    metal: 1,
    unis: u,
    decl: "uniform float uPul;",
    extra: "em+=vec3(.95,.52,.12)*(.10+.55*uPul);",
  });
  const gs = [geoNota(0), geoNota(1)];
  const ns = Array.from({ length: n }, (_, i) => {
    const x = comSombra(new THREE.Mesh(gs[i % 2], m));
    g.add(x);
    return x;
  });
  return { g, ns, u };
};
void lin;
