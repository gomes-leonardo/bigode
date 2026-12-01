// Traço de pena em código (porta do scripts/nanquim/nanquim.py): polígono PREENCHIDO de largura variável, pontas
// afiladas e tremor de mão com seed fixa. Nunca stroke de SVG, nunca contorno uniforme; a mesma seed dá sempre a
// mesma linha (não treme entre quadros). Serve para <path d> em SVG e para canvas 2D (texturas do 3D).
import { random } from "remotion";

export type Pt = [number, number];

export const catmull = (pts: Pt[], fechado = false, passo = 4): Pt[] => {
  const n = pts.length, out: Pt[] = [];
  if (n < 2) return pts.slice();
  const fim = fechado ? n : n - 1;
  for (let i = 0; i < fim; i++) {
    const p0 = fechado || i > 0 ? pts[(i - 1 + n) % n] : pts[0];
    const p1 = pts[i], p2 = pts[(i + 1) % n];
    const p3 = fechado || i + 2 < n ? pts[(i + 2) % n] : pts[n - 1];
    const m = Math.max(2, Math.floor(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / passo));
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      const c = (k: 0 | 1) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([c(0), c(1)]);
    }
  }
  if (!fechado) out.push(pts[n - 1]);
  return out;
};

/** ruído periódico suave em t∈[0,1], ~[-1,1], sempre igual para a mesma seed */
export const ruido = (seed: string, k = 5) => {
  const comp = Array.from({ length: k }, (_, i) => ({ a: 1 / Math.pow(i + 1, 0.8), ph: random(`${seed}-${i}`) * Math.PI * 2, i: i + 1 }));
  const tot = comp.reduce((s, c) => s + c.a, 0);
  return (t: number) => comp.reduce((s, c) => s + c.a * Math.sin(2 * Math.PI * c.i * t + c.ph), 0) / tot;
};

export type OpTinta = {
  w?: number;
  seed?: string;
  fechado?: boolean;
  /** fração do começo e do fim em que a pena afila */
  ponta?: [number, number];
  tremor?: number;
  suave?: boolean;
  /** 0..1: desenha só o começo do traço (a pena "escrevendo") */
  progresso?: number;
};

/** devolve os dois lados do traço (esq, dir) — polígono = esq + dir invertido (ou dois anéis, se fechado) */
export const tintaLados = (pts: Pt[], o: OpTinta = {}): { esq: Pt[]; dir: Pt[]; t: number[] } => {
  const { w = 5, seed = "t", fechado = false, ponta = [0.1, 0.22], suave = true, progresso = 1 } = o;
  let P = suave ? catmull(pts, fechado, 4) : pts.slice();
  if (progresso < 1 && !fechado) P = P.slice(0, Math.max(2, Math.ceil(P.length * Math.max(0, progresso))));
  const n = P.length;
  const L = [0];
  for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const tot = (L[n - 1] + (fechado ? Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) : 0)) || 1;
  const f = ruido(`${seed}w`), g = ruido(`${seed}d`);
  const tremor = o.tremor ?? Math.min(w * 0.24, 2.2);
  const esq: Pt[] = [], dir: Pt[] = [], ts: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = fechado || i > 0 ? P[(i - 1 + n) % n] : P[i];
    const b = fechado || i < n - 1 ? P[(i + 1) % n] : P[i];
    const tx = b[0] - a[0], ty = b[1] - a[1], q = Math.hypot(tx, ty) || 1;
    const nx = -ty / q, ny = tx / q, t = L[i] / tot;
    let ww = w * (0.74 + 0.4 * f(t));
    if (!fechado) {
      if (ponta[0] > 0) ww *= Math.pow(Math.min(1, t / ponta[0]), 0.75);
      if (ponta[1] > 0) ww *= Math.pow(Math.min(1, (1 - t) / ponta[1]), 0.9);
    }
    ww = Math.max(ww, 0.3);
    const dd = tremor * g(t), cx = P[i][0] + nx * dd, cy = P[i][1] + ny * dd;
    esq.push([cx + (nx * ww) / 2, cy + (ny * ww) / 2]);
    dir.push([cx - (nx * ww) / 2, cy - (ny * ww) / 2]);
    ts.push(t);
  }
  return { esq, dir, t: ts };
};

const dDe = (P: Pt[]) => "M " + P.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + " Z";
/** atributo `d` de um <path fill fillRule="evenodd"> */
export const tintaD = (pts: Pt[], o: OpTinta = {}): string => {
  if (pts.length < 2 || (o.progresso !== undefined && o.progresso <= 0)) return "";
  const { esq, dir } = tintaLados(pts, o);
  return o.fechado ? `${dDe(esq)} ${dDe(dir.slice().reverse())}` : dDe([...esq, ...dir.slice().reverse()]);
};
/** pinta o traço num canvas 2D (para texturas) */
export const tintaCanvas = (ctx: CanvasRenderingContext2D, pts: Pt[], cor: string, o: OpTinta = {}) => {
  const { esq, dir } = tintaLados(pts, o);
  const anel = (P: Pt[]) => {
    P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  };
  ctx.fillStyle = cor;
  ctx.beginPath();
  if (o.fechado) {
    anel(esq);
    anel(dir.slice().reverse());
    ctx.fill("evenodd");
  } else {
    anel([...esq, ...dir.slice().reverse()]);
    ctx.fill();
  }
};
/** tracinhos soltos (textura, não hachura) num canvas, com seed fixa */
export const tracinhosCanvas = (ctx: CanvasRenderingContext2D, n: number, seed: string, cor: string, dentro: (x: number, y: number) => boolean, w: number, h: number, tam = 12) => {
  for (let k = 0, feitos = 0; feitos < n && k < n * 20; k++) {
    const x = random(`${seed}x${k}`) * w, y = random(`${seed}y${k}`) * h;
    if (!dentro(x, y)) continue;
    feitos++;
    const a = ((58 + (random(`${seed}a${k}`) - 0.5) * 56) * Math.PI) / 180, l = tam * (0.5 + random(`${seed}l${k}`));
    tintaCanvas(ctx, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], cor, { w: tam * 0.22 * (0.7 + random(`${seed}w${k}`)), seed: `${seed}${k}`, ponta: [0.2, 0.5] });
  }
};
