// Cano em corte do kit "oleo": caminho (ralo -> descida -> cotovelo -> trecho horizontal) parametrizado por
// comprimento de arco no plano xy (o corte é o plano z = 0; só a metade de trás, z <= 0, existe).
// "Cascas" = superfícies apoiadas na parede interna com espessura por vértice (crosta, gordura, massa, óleo),
// recalculadas na CPU a cada quadro a partir de funções puras do quadro (sem estado).
import * as THREE from "three";
import { fbm3 } from "./base";

export const R_IN = 0.56;
export const R_OUT = 0.65;
export const Y_RALO = -1.5;
export const Y_COT = -3.45; // fim da descida
export const R_COT = 1.0; // raio do cotovelo
export const X_FIM = 16;
const L1 = Y_RALO - Y_COT;
const L2 = (Math.PI / 2) * R_COT;
const L3 = X_FIM - R_COT;
export const L_TOTAL = L1 + L2 + L3;
export const Y_HORIZ = Y_COT - R_COT;

/** ponto, tangente e normal (no plano xy) a uma distância s (0..L_TOTAL) do ralo */
export const noCano = (s: number) => {
  if (s <= L1) return { p: new THREE.Vector3(0, Y_RALO - s, 0), t: new THREE.Vector3(0, -1, 0) };
  if (s <= L1 + L2) {
    const a = Math.PI + (s - L1) / R_COT;
    return { p: new THREE.Vector3(R_COT + R_COT * Math.cos(a), Y_COT + R_COT * Math.sin(a), 0), t: new THREE.Vector3(-Math.sin(a), Math.cos(a), 0) };
  }
  return { p: new THREE.Vector3(R_COT + (s - L1 - L2), Y_HORIZ, 0), t: new THREE.Vector3(1, 0, 0) };
};
/** distância ao longo do cano de um x no trecho horizontal */
export const sDeX = (x: number) => L1 + L2 + (x - R_COT);
/** direção radial (unitária) no ângulo th: th = PI é o lado -N no corte, 3PI/2 o fundo de trás, 2PI o lado +N no corte */
export const radial = (t: THREE.Vector3, th: number) => {
  const N = new THREE.Vector3(-t.y, t.x, 0);
  return N.multiplyScalar(Math.cos(th)).add(new THREE.Vector3(0, 0, Math.sin(th)));
};
/** ponto na parede interna (raio r) */
export const pontoParede = (s: number, th: number, r = R_IN) => {
  const c = noCano(s);
  return c.p.clone().add(radial(c.t, th).multiplyScalar(r));
};

export class CurvaCano extends THREE.Curve<THREE.Vector3> {
  getPoint(u: number, alvo = new THREE.Vector3()) {
    return alvo.copy(noCano(Math.min(1, Math.max(0, u)) * L_TOTAL).p);
  }
}

/** meia-cana (superfície de raio fixo) do s0 ao s1, th de PI a 2PI */
export const meiaCana = (s0: number, s1: number, r: number, nS: number, nTh: number) => {
  const pos: number[] = [];
  const uv: number[] = [];
  for (let j = 0; j <= nTh; j++)
    for (let i = 0; i <= nS; i++) {
      const s = s0 + ((s1 - s0) * i) / nS;
      const c = noCano(s);
      const th = Math.PI + (Math.PI * j) / nTh;
      const p = c.p.clone().add(radial(c.t, th).multiplyScalar(r));
      pos.push(p.x, p.y, p.z);
      uv.push(s / L_TOTAL, j / nTh);
    }
  return gradeIdx(pos, uv, nS, nTh);
};

/** faixa do corte (plano z = 0) entre dois raios, de um lado (lado = PI ou 2PI) */
export const faixaCorte = (s0: number, s1: number, rA: number, rB: number, nS: number, th: number) => {
  const pos: number[] = [];
  const uv: number[] = [];
  for (let j = 0; j <= 1; j++)
    for (let i = 0; i <= nS; i++) {
      const s = s0 + ((s1 - s0) * i) / nS;
      const c = noCano(s);
      const p = c.p.clone().add(radial(c.t, th).multiplyScalar(j ? rB : rA));
      pos.push(p.x, p.y, p.z);
      uv.push(s / L_TOTAL, j);
    }
  return gradeIdx(pos, uv, nS, 1);
};

export const gradeIdx = (pos: number[], uv: number[], nu: number, nv: number) => {
  const idx: number[] = [];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      idx.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/**
 * casca apoiada na parede interna: superfície em r = R_IN - esp(s, th) e (opcional) as duas faixas do corte que mostram
 * a espessura. esp é recalculada por quadro com atualiza(fn). Ângulos de thA(s) a thB(s).
 */
export const criaCasca = (o: { s0: number; s1: number; nS: number; nTh: number; thA?: (s: number) => number; thB?: (s: number) => number; corte?: boolean; vcor?: boolean; zCorte?: number }) => {
  const thA = o.thA ?? (() => Math.PI);
  const thB = o.thB ?? (() => 2 * Math.PI);
  const nS = o.nS;
  const nTh = o.nTh;
  const amostras = Array.from({ length: nS + 1 }, (_, i) => {
    const s = o.s0 + ((o.s1 - o.s0) * i) / nS;
    const c = noCano(s);
    return { s, c: c.p, t: c.t };
  });
  const nSup = (nS + 1) * (nTh + 1);
  const nCor = o.corte ? 2 * 2 * (nS + 1) : 0;
  const pos = new Float32Array((nSup + nCor) * 3);
  const uv = new Float32Array((nSup + nCor) * 2);
  const idx: number[] = [];
  for (let j = 0; j <= nTh; j++)
    for (let i = 0; i <= nS; i++) {
      const k = j * (nS + 1) + i;
      uv[k * 2] = amostras[i].s / L_TOTAL;
      uv[k * 2 + 1] = j / nTh;
    }
  for (let j = 0; j < nTh; j++)
    for (let i = 0; i < nS; i++) {
      const a = j * (nS + 1) + i;
      idx.push(a, a + nS + 1, a + 1, a + 1, a + nS + 1, a + nS + 2);
    }
  if (o.corte) {
    for (let lado = 0; lado < 2; lado++) {
      const base = nSup + lado * 2 * (nS + 1);
      for (let j = 0; j < 2; j++) for (let i = 0; i <= nS; i++) {
        const k = base + j * (nS + 1) + i;
        uv[k * 2] = amostras[i].s / L_TOTAL;
        uv[k * 2 + 1] = j;
      }
      for (let i = 0; i < nS; i++) {
        const a = base + i;
        idx.push(a, a + nS + 1, a + 1, a + 1, a + nS + 1, a + nS + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  if (o.vcor) g.setAttribute("aCor", new THREE.BufferAttribute(new Float32Array((nSup + nCor) * 3).fill(1), 3));
  g.setIndex(idx);
  const tmp = new THREE.Vector3();
  /** esp(s, th, i, j) em unidades (>= 0); devolve a geometria atualizada */
  const atualiza = (esp: (s: number, th: number, i: number, j: number) => number, cor?: (s: number, th: number, i: number, j: number) => [number, number, number]) => {
    const cA = g.getAttribute("aCor") as THREE.BufferAttribute | undefined;
    for (let i = 0; i <= nS; i++) {
      const a = amostras[i];
      const ta = thA(a.s);
      const tb = thB(a.s);
      for (let j = 0; j <= nTh; j++) {
        const th = ta + ((tb - ta) * j) / nTh;
        const e = esp(a.s, th, i, j);
        tmp.copy(a.c).add(radial(a.t, th).multiplyScalar(R_IN - e));
        const k = j * (nS + 1) + i;
        pos[k * 3] = tmp.x;
        pos[k * 3 + 1] = tmp.y;
        pos[k * 3 + 2] = Math.min(0, tmp.z);
        if (cA && cor) cA.setXYZ(k, ...cor(a.s, th, i, j));
      }
      if (o.corte) {
        for (let lado = 0; lado < 2; lado++) {
          const th = lado ? tb : ta;
          const jj = lado ? nTh : 0;
          const e = esp(a.s, th, i, jj);
          const base = nSup + lado * 2 * (nS + 1);
          for (let j = 0; j < 2; j++) {
            tmp.copy(a.c).add(radial(a.t, th).multiplyScalar(j ? R_IN - e : R_IN + 0.002));
            const k = base + j * (nS + 1) + i;
            pos[k * 3] = tmp.x;
            pos[k * 3 + 1] = tmp.y;
            pos[k * 3 + 2] = o.zCorte ?? 0.002;
            if (cA && cor) cA.setXYZ(k, ...cor(a.s, th, i, jj));
          }
        }
      }
    }
    (g.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    if (cA) cA.needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  };
  return { geo: g, atualiza, amostras, nS, nTh, thA, thB };
};

/** relevo fixo da crosta (0..1), com semente: mesma em todos os quadros */
export const relevo = (s: number, th: number, semente = 0) => {
  const x = s * 2.2 + semente;
  const y = Math.cos(th) * 1.3;
  const z = Math.sin(th) * 1.3;
  return Math.min(1, Math.max(0, 0.5 + 0.9 * fbm3(x, y + semente * 0.3, z, 4)));
};
