// Peças do Short "cabelo": o fio (tubo castanho-escuro) e as ESCAMAS da cutícula (telhas instanciadas, castanho-médio;
// levantadas = ROSA-QUENTE, a cor reservada), o brilho branco quente que corre pelo fio, o dedo bege com a digital, a
// pele em macro (cristas de verdade), o caminho do fio enrolando no dedo e a cena base (fundo bege claro com profundidade).
// Unidade = raio do fio (1). Tudo em Three.js via @remotion/three; Blender proibido.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N, texFibraRelevo } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaM, G, cascaI, casca, mat, pinta, type Pov } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";
import { escY, geoDedo, perfil, texDedo } from "../dedos/base";
import { Desfoque } from "../banho/tecido";

export const ROSA = "#FF2E88", ROSA_L = "#FF86BA", ROSA_S = "#C4175F"; // rosa-quente: RESERVADO às escamas levantadas, ao dano e ao nó
export const FIO = "#462B19", FIO_L = "#5A3A24", ESCAMA = "#8E5C36", ESCAMA_L = "#B68152", ESCAMA_S = "#6E4426", BRILHO = "#FFF4D8";
export const PELE = "#E8D0A8", PELE_S = "#C9A877", PELE_L = "#F6E7CA", BEGE = "#EFE6CF", SEPIA = "#8A7355";
export const sm = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2]);

// ---------- tubo ao longo de pontos (reconstruído a cada quadro, sem alocar) ----------
export type TuboP = { pts: Vec3[]; r: number | ((u: number, i: number) => number); ns?: number; m: THREE.Material; k?: THREE.Material | null; cor?: (u: number, i: number) => [number, number, number]; sombra?: boolean; ate?: number; de?: number; v?: number };
export const Tubo: React.FC<TuboP> = ({ pts, r, ns = 10, m, k = null, cor, sombra = true, ate = 1, de = 0, v = 0.25 }) => {
  const n = pts.length;
  const g = React.useMemo(() => {
    const geo = new THREE.BufferGeometry(), nv = n * (ns + 1), idx: number[] = [];
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(nv * 3).fill(1), 3));
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < ns; j++) { const a = i * (ns + 1) + j, b = a + ns + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return geo;
  }, [n, ns]);
  React.useEffect(() => () => g.dispose(), [g]);
  const P = g.attributes.position.array as Float32Array, Nn = g.attributes.normal.array as Float32Array, U = g.attributes.uv.array as Float32Array, C = g.attributes.color.array as Float32Array;
  let nx = 0, ny = 1, nz = 0, len = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    if (i === 0 && Math.abs(ty) > 0.9) { nx = 1; ny = 0; nz = 0; }
    const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx, u = i / (n - 1), rr = typeof r === "number" ? r : r(u, i), c = cor ? cor(u, i) : null;
    if (i > 0) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
    for (let j = 0; j <= ns; j++) {
      const an = (j / ns) * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), o = (i * (ns + 1) + j) * 3, vx = ca * nx + sa * bx, vy = ca * ny + sa * by, vz = ca * nz + sa * bz;
      P[o] = p[0] + vx * rr; P[o + 1] = p[1] + vy * rr; P[o + 2] = p[2] + vz * rr; Nn[o] = vx; Nn[o + 1] = vy; Nn[o + 2] = vz;
      const q = (i * (ns + 1) + j) * 2; U[q] = (j / ns) * 3; U[q + 1] = len * v; if (c) { C[o] = c[0]; C[o + 1] = c[1]; C[o + 2] = c[2]; }
    }
  }
  g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.attributes.color.needsUpdate = true;
  const i0 = Math.floor(c01(de) * (n - 1)) * ns * 6, i1 = Math.ceil(c01(ate) * (n - 1)) * ns * 6; g.setDrawRange(i0, Math.max(0, i1 - i0));
  return (<><mesh geometry={g} material={m} castShadow={sombra} receiveShadow frustumCulled={false} />{k ? <mesh geometry={g} material={k} frustumCulled={false} /> : null}</>);
};
const _c = new THREE.Color();
export const rgb = (h: string): [number, number, number] => { _c.set(h); return [_c.r, _c.g, _c.b]; };
export const mixCor = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const C_FIO = rgb(FIO), C_ROSA = rgb(ROSA), C_BRANCO: [number, number, number] = [1, 1, 1];

// ---------- texturas ----------
/** padrão de escamas para o fio visto de média distância (cor e relevo): telhas com a borda livre para +v */
const texPadrao = (rel: boolean) => pinta(rel ? "cb-padrao-r" : "cb-padrao-c", 512, 512, (g, r) => {
  g.fillStyle = rel ? "#808080" : "#FFFFFF"; g.fillRect(0, 0, 512, 512);
  const NX = 6, NY = 10, w = 512 / NX, h = 512 / NY;
  for (let y = NY; y >= -1; y--) for (let x = -1; x <= NX; x++) {
    const x0 = x * w + (y % 2 ? w / 2 : 0), y0 = y * h, gr = g.createLinearGradient(0, y0, 0, y0 + h * 1.6);
    if (rel) { gr.addColorStop(0, "#5A5A5A"); gr.addColorStop(0.75, "#C8C8C8"); gr.addColorStop(1, "#E8E8E8"); } else { gr.addColorStop(0, "#C9BBA8"); gr.addColorStop(0.7, "#F2E9DC"); gr.addColorStop(1, "#FFFFFF"); }
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w, y0);
    const nb = 6; for (let i = 0; i <= nb; i++) { const u = 1 - i / nb; g.lineTo(x0 + w * u + (r() - 0.5) * 4, y0 + h * 1.55 + Math.sin(u * 3.1416) * h * 0.22 + (r() - 0.5) * 5); }
    g.closePath(); g.fill(); g.strokeStyle = rel ? "#202020" : "#5E4A3A"; g.lineWidth = rel ? 5 : 3; g.stroke();
  }
}, true, !rel);
/** uma escama: clara (a cor vem da instância), estrias ao longo do comprimento, raiz mais escura e borda livre clara */
const texEscama = () => pinta("cb-escama", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "#B9AC9C"); gr.addColorStop(0.55, "#EFE7DA"); gr.addColorStop(0.93, "#FFFFFF"); gr.addColorStop(1, "#FFF9EC"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { const y = r() * 256; g.strokeStyle = r() > 0.5 ? "rgba(90,64,44,0.22)" : "rgba(255,255,255,0.5)"; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(r() * 60, y); g.bezierCurveTo(90, y + (r() - 0.5) * 8, 170, y + (r() - 0.5) * 8, 256 - r() * 30, y + (r() - 0.5) * 10); g.stroke(); }
});
/** fundo: bege claro com luz de um lado e fios desfocados ao longe (profundidade de macro) */
const texFundo = () => pinta("cb-fundo", 1024, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#F7F0DE"); gr.addColorStop(0.5, "#EFE6CF"); gr.addColorStop(1, "#E2D5B8"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9; i++) { const x = r() * 1024, y = r() * 1024, q = 160 + r() * 260, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, i % 3 ? "rgba(255,250,236,0.55)" : "rgba(214,196,160,0.4)"); rg.addColorStop(1, "rgba(239,230,207,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  g.filter = "blur(14px)";
  for (let i = 0; i < 14; i++) { const x = r() * 1024, a = (r() - 0.5) * 0.5; g.strokeStyle = `rgba(110,80,52,${0.05 + r() * 0.08})`; g.lineWidth = 10 + r() * 26; g.beginPath(); g.moveTo(x - 600 * Math.sin(a), -100); g.quadraticCurveTo(x + (r() - 0.5) * 200, 512, x + 600 * Math.sin(a), 1124); g.stroke(); }
  g.filter = "none";
});

/** a face do corte ao longo do fio: o miolo fibroso (células compridas) e a medula no meio */
export const texCorte = () => pinta("cb-corte", 2048, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#6B4326"); gr.addColorStop(0.12, "#8C6038"); gr.addColorStop(0.42, "#9C6F44"); gr.addColorStop(0.5, "#5A3A22"); gr.addColorStop(0.58, "#9C6F44"); gr.addColorStop(0.88, "#8C6038"); gr.addColorStop(1, "#6B4326"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 256);
  for (let i = 0; i < 900; i++) { const y = 8 + r() * 240, x = r() * 2048, l = 60 + r() * 240, meio = Math.abs(y - 128) < 16; g.strokeStyle = meio ? `rgba(40,24,14,${0.25 + r() * 0.3})` : r() > 0.5 ? `rgba(60,38,22,${0.2 + r() * 0.25})` : `rgba(214,170,120,${0.18 + r() * 0.22})`; g.lineWidth = 1 + r() * 2.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 5, x + l * 0.7, y + (r() - 0.5) * 5, x + l, y + (r() - 0.5) * 4); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(36,22,12,0.5)"; g.beginPath(); g.ellipse(r() * 2048, 128 + (r() - 0.5) * 22, 8 + r() * 16, 3 + r() * 4, 0, 0, 7); g.fill(); }
  g.strokeStyle = "#2B1D14"; g.lineWidth = 5; g.strokeRect(0, 2, 2048, 252);
}, true);

// ---------- materiais ----------
export const mFio = () => mat("cb-fio", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.34, metalness: 0.0 }));
/** fio de média distância: padrão de escamas em cor e relevo */
export const mFioTex = (rep = 1) => mat(`cb-fiotex${rep}`, () => { const a = texPadrao(false).clone(), b = texPadrao(true).clone(); [a, b].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.needsUpdate = true; }); return new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, map: a, bumpMap: b, bumpScale: 0.6, roughness: 0.42 }); });
export const mFosco = () => mat("cb-fosco", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.95 }));
/** fio de média distância sem brilho (escamas levantadas espalham a luz) */
export const mFioTexFosco = (rep = 1) => mat(`cb-fiotexF${rep}`, () => { const m = mFioTex(rep).clone() as THREE.MeshStandardMaterial; m.roughness = 0.97; m.bumpScale = 1.1; return m; });
export const TINTA_F = "#22140C";

// ---------- as escamas da cutícula ----------
export const NA = 9, EXP = 0.34, LT = 1.04, TH = 0.05, RISE = 0.12, LEV = 0.62;
const geoEscama = (v: number) => G(`cb-escama${v}`, () => {
  const NU = 6, NW = 8, W = ((2 * Math.PI) / NA) * 1.02, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const borda = (w: number) => { const a = (w - 0.5) * 2; return LT * (1 - 0.2 * Math.abs(a) ** 3 - 0.07 * Math.sin(w * 9 + v * 2.1) - 0.045 * Math.sin(w * 23 + v * 1.3)); };
  const pt = (iu: number, iw: number, topo: boolean): Vec3 => { const w = iw / NW, a = (w - 0.5) * W, u = borda(w) * (iu / NU), f = u / LT, r = 1 + TH + RISE * f - (topo ? 0 : TH * (1 - 0.5 * f)); return [u, r * Math.cos(a) - 1, r * Math.sin(a)]; };
  const poe = (p: Vec3, u: number, w: number) => { pos.push(...p); uv.push(u, w); return pos.length / 3 - 1; };
  [true, false].forEach((topo) => { const b = pos.length / 3; for (let iw = 0; iw <= NW; iw++) for (let iu = 0; iu <= NU; iu++) poe(pt(iu, iw, topo), iu / NU, iw / NW);
    for (let iw = 0; iw < NW; iw++) for (let iu = 0; iu < NU; iu++) { const a = b + iw * (NU + 1) + iu, au = a + 1, aw = a + NU + 1, auw = aw + 1; if (topo) idx.push(a, aw, au, au, aw, auw); else idx.push(a, au, aw, au, auw, aw); } });
  const faixa = (T: Vec3[], B: Vec3[], inv: boolean, uu: (i: number) => [number, number]) => { const b = pos.length / 3; T.forEach((p, i) => { poe(p, ...uu(i)); poe(B[i], ...uu(i)); }); for (let i = 0; i < T.length - 1; i++) { const t0 = b + 2 * i, b0 = t0 + 1, t1 = t0 + 2, b1 = t0 + 3; if (inv) idx.push(t0, b0, t1, b0, b1, t1); else idx.push(t0, t1, b0, b0, t1, b1); } };
  const ws = Array.from({ length: NW + 1 }, (_, i) => i), us = Array.from({ length: NU + 1 }, (_, i) => i);
  faixa(ws.map((i) => pt(NU, i, true)), ws.map((i) => pt(NU, i, false)), false, (i) => [1, i / NW]); faixa(ws.map((i) => pt(0, i, true)), ws.map((i) => pt(0, i, false)), true, (i) => [0, i / NW]);
  faixa(us.map((i) => pt(i, NW, true)), us.map((i) => pt(i, NW, false)), true, (i) => [i / NU, 1]); faixa(us.map((i) => pt(i, 0, true)), us.map((i) => pt(i, 0, false)), false, (i) => [i / NU, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const mEscama = () => mat("cb-mescama", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texEscama(), roughness: 0.4 }));
export type EstadoE = { lev?: number; rosa?: number; vis?: number; alto?: number };
/** sorteio fixo de cada escama (k = anel, j = posição no anel): 0..1 */
export const hE = (k: number, j: number) => hash(k * 13 + 5, j * 7 + 3);
/** ângulo (rad) e x do centro da escama (k, j) no fio reto */
export const ondeE = (k: number, j: number) => ({ x: k * EXP + (hash(k, j + 40) - 0.5) * 0.05, fi: ((j + 0.5 * (((k % 2) + 2) % 2)) * 2 * Math.PI) / NA + (hash(k + 9, j) - 0.5) * 0.1 });
export type QuadroF = (x: number) => { p: THREE.Vector3; q: THREE.Quaternion };
const _o = new THREE.Object3D(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _X = new THREE.Vector3(1, 0, 0), _Z = new THREE.Vector3(0, 0, 1), _v = new THREE.Vector3(), _cA = new THREE.Color(), _cB = new THREE.Color(ROSA);
const TONS = ["#7C4E2C", "#875631", "#704526", "#80512E"].map((h) => new THREE.Color(h));
/** escamas dos anéis k0..k1 (o fio é reto em x, salvo `quadro`); `estado` decide por escama: lev (0..1 levantada), rosa (0..1), vis (0..1), alto (solta acima) */
export const Escamas: React.FC<{ k0: number; k1: number; estado?: (k: number, j: number) => EstadoE | null; quadro?: QuadroF; raio?: number; arco?: (fi: number) => boolean; contorno?: number; sombra?: boolean }> = ({ k0, k1, estado, quadro, raio = 1, arco, contorno = 0.014, sombra = true }) => {
  const total = (k1 - k0) * NA, refs = [0, 1, 2].map(() => React.useRef<THREE.InstancedMesh>(null)), cascas = [0, 1, 2].map(() => React.useRef<THREE.InstancedMesh>(null)); // eslint-disable-line react-hooks/rules-of-hooks
  const cap = Math.ceil(total / 3) + NA;
  React.useLayoutEffect(() => {
    const n = [0, 0, 0];
    for (let k = k0; k < k1; k++) for (let j = 0; j < NA; j++) {
      const { x, fi } = ondeE(k, j); if (arco && !arco(fi)) continue;
      const e = estado ? estado(k, j) : null, vis = e?.vis ?? 1; if (vis <= 0.001) continue;
      const v = (((k * NA + j) % 3) + 3) % 3, i = n[v]++, lev = e?.lev ?? 0, rosa = e?.rosa ?? 0, rr = raio + (e?.alto ?? 0);
      _q1.setFromAxisAngle(_X, fi); _q2.setFromAxisAngle(_Z, lev * LEV); _o.quaternion.copy(_q1).multiply(_q2); _v.set(0, rr, 0).applyQuaternion(_q1); _o.position.set(x, _v.y, _v.z);
      if (quadro) { const f = quadro(x); _o.position.set(0, _v.y, _v.z).applyQuaternion(f.q).add(f.p); _o.quaternion.premultiply(f.q); }
      const s = raio * vis; _o.scale.set(s * (0.94 + 0.12 * hash(k, j + 3)), s, s); _o.updateMatrix();
      refs[v].current?.setMatrixAt(i, _o.matrix); cascas[v].current?.setMatrixAt(i, _o.matrix);
      _cA.copy(TONS[Math.floor(hash(k + 3, j + 11) * 4) % 4]).lerp(_cB, rosa); refs[v].current?.setColorAt(i, _cA);
    }
    [0, 1, 2].forEach((v) => { const a = refs[v].current, b = cascas[v].current; if (a) { a.count = n[v]; a.instanceMatrix.needsUpdate = true; if (a.instanceColor) a.instanceColor.needsUpdate = true; } if (b) { b.count = n[v]; b.instanceMatrix.needsUpdate = true; } });
  });
  return (<>{[0, 1, 2].map((v) => <React.Fragment key={v}>
    <instancedMesh ref={refs[v]} args={[geoEscama(v), mEscama(), cap]} castShadow={sombra} receiveShadow frustumCulled={false} />
    {contorno ? <instancedMesh ref={cascas[v]} args={[geoEscama(v), cascaI(contorno, TINTA_F), cap]} frustumCulled={false} /> : null}
  </React.Fragment>)}</>);
};
/** o miolo do fio (por baixo das escamas): cilindro castanho-escuro de x0 a x1 */
export const Miolo: React.FC<{ x0: number; x1: number; r?: number; c?: string }> = ({ x0, x1, r = 1.035, c = FIO }) => (
  <mesh geometry={G("cb-miolo", () => { const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true); g.rotateZ(Math.PI / 2); return g; })} material={mat(`cb-miolo${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }))} position={[(x0 + x1) / 2, 0, 0]} scale={[x1 - x0, r, r]} castShadow receiveShadow />
);
/** capa lisa e brilhante por cima das escamas (o fio "parece liso"): de x0 a x1 */
export const CapaLisa: React.FC<{ x0: number; x1: number; r?: number }> = ({ x0, x1, r = 1.2 }) => x1 - x0 < 0.02 ? null : (
  <group position={[(x0 + x1) / 2, 0, 0]} scale={[x1 - x0, r, r]}>
    <mesh geometry={G("cb-capa", () => { const g = new THREE.CylinderGeometry(1, 1, 1, 48, 1, false); g.rotateZ(Math.PI / 2); return g; })} material={mat("cb-capaM", () => new THREE.MeshStandardMaterial({ color: "#6A4226", roughness: 0.2 }))} castShadow receiveShadow />
  </group>
);

// ---------- o brilho: faixa branca quente ao longo do fio (aditiva); `quebra` estilhaça em pontinhos ----------
const FRAG_B = `uniform float uX; uniform float uL; uniform float uA; uniform float uF; uniform float uQ; uniform float uLg; uniform vec3 uC; varying vec3 vP;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){ float a = atan(vP.z, vP.y); float da = atan(sin(a - uA), cos(a - uA)); vec2 cel = floor(vec2(vP.x * 7.0, a * 9.0)); float n = h2(cel);
  da += (n - 0.5) * 0.5 * uQ; float fx = (vP.x - uX) / uL; float s = exp(-da * da / (2.0 * uLg * uLg)) * exp(-fx * fx);
  s += 0.35 * exp(-da * da / (2.0 * uLg * uLg * 9.0)) * exp(-fx * fx);
  float vivo = step(uQ, n * 0.96 + 0.02); vec2 f = fract(vec2(vP.x * 7.0, a * 9.0)) - 0.5; float gr = mix(1.0, smoothstep(0.5, 0.1, length(f)) * 1.6, clamp(uQ * 1.6, 0.0, 1.0));
  gl_FragColor = vec4(uC, clamp(s * uF * vivo * gr, 0.0, 1.0));
  #include <colorspace_fragment>
}`;
export const Brilho: React.FC<{ x: number; larg?: number; ang?: number; forca?: number; quebra?: number; x0?: number; x1?: number; r?: number; fino?: number }> = ({ x, larg = 6, ang = 0.6, forca = 1, quebra = 0, x0 = -40, x1 = 40, r = 1.24, fino = 0.075 }) => {
  const m = React.useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uX: { value: 0 }, uL: { value: 6 }, uA: { value: 0.6 }, uF: { value: 1 }, uQ: { value: 0 }, uLg: { value: 0.17 }, uC: { value: new THREE.Color(BRILHO) } },
    vertexShader: `varying vec3 vP; uniform float uX; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`, fragmentShader: FRAG_B }), []);
  m.uniforms.uX.value = x; m.uniforms.uL.value = larg; m.uniforms.uA.value = ang; m.uniforms.uF.value = forca; m.uniforms.uQ.value = quebra; m.uniforms.uLg.value = fino;
  if (forca <= 0.003) return null;
  return <mesh geometry={G("cb-brilhoG", () => { const g = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true); g.rotateZ(Math.PI / 2); return g; })} material={m} position={[(x0 + x1) / 2, 0, 0]} scale={[x1 - x0, r, r]} renderOrder={5} />;
};
/** pontinhos do brilho estilhaçado: nascem na faixa de luz, espalham e somem (k = 0..1) */
export const Estilhaco: React.FC<{ k: number; n?: number; x0: number; x1: number; ang?: number; s?: number }> = ({ k, n = 420, x0, x1, ang = 0.6, s = 0.07 }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const m = ref.current; if (!m) return; for (let i = 0; i < n; i++) {
    const h = hash(i, 71), kk = c01((k - h * 0.35) / 0.65), a = ang + (hash(i, 72) - 0.5) * 0.5 + (hash(i, 73) - 0.5) * 2.4 * kk, rr = 1.26 + kk * (0.4 + 2.6 * hash(i, 74)), x = mix(x0, x1, hash(i, 75)) + (hash(i, 76) - 0.5) * 3 * kk, e = kk <= 0 || kk >= 1 ? 0 : s * (0.5 + hash(i, 77)) * Math.sin(Math.PI * Math.min(1, kk * 1.15)) ** 0.6;
    _o.position.set(x, rr * Math.cos(a), rr * Math.sin(a)); _o.rotation.set(hash(i, 78) * 6 + kk * 5, hash(i, 79) * 6, kk * 7); _o.scale.set(e, e * 1.7, e); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }
    m.instanceMatrix.needsUpdate = true; });
  if (k <= 0 || k >= 1) return null;
  return <instancedMesh ref={ref} args={[G("cb-lasca", () => new THREE.OctahedronGeometry(1, 0)), mat("cb-lascaM", () => new THREE.MeshBasicMaterial({ color: BRILHO })), n]} frustumCulled={false} renderOrder={6} />;
};

// ---------- a pele do dedo em macro: cristas de verdade (o dedo é um cilindro de raio RD com eixo em z, topo em y = 0) ----------
export const RD = 26;
const cristaP = (x: number, z: number) => { const f = (z * 0.86 + x * 0.52 + 2.2 * Math.sin(x * 0.19 + 1) + 1.1 * Math.sin(z * 0.23 + x * 0.31) + 0.5 * Math.sin(x * 0.7 - z * 0.4)) / 2.5; return [sm(0.12, 0.88, 0.5 + 0.5 * Math.cos(f * Math.PI * 2)), f] as const; };
export const altPele = (x: number, z: number) => RD * Math.cos(Math.asin(c01(Math.abs(x) / RD))) - RD + 0.34 * cristaP(x, z)[0];
const geoPeleM = () => G("cb-pele", () => {
  const nx = 300, nz = 380, X = 26, Z = 34, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], cA = new THREE.Color("#B08A58"), cM = new THREE.Color(PELE), cB = new THREE.Color(PELE_L), k = new THREE.Color();
  for (let i = 0; i <= nz; i++) for (let j = 0; j <= nx; j++) {
    const th = ((j / nx) * 2 - 1) * (X / RD), z = ((i / nz) * 2 - 1) * Z, xa = th * RD, [cr, f] = cristaP(xa, z), rr = RD + 0.34 * cr, poro = cr > 0.9 && hash(Math.floor(f) * 3 + 1, Math.floor(xa * 1.3)) < 0.22 && Math.abs((xa * 1.3) % 1) > 0.35 && Math.abs((xa * 1.3) % 1) < 0.65;
    pos.push(Math.sin(th) * rr, Math.cos(th) * rr - RD, z); uv.push(xa * 0.22, z * 0.22);
    k.copy(cA).lerp(cM, Math.min(1, cr * 1.5)).lerp(cB, Math.max(0, cr - 0.55) * 1.4); if (poro) k.multiplyScalar(0.72); col.push(k.r, k.g, k.b);
    if (i < nz && j < nx) { const a = i * (nx + 1) + j, b = a + 1, c = a + nx + 1, e = c + 1; idx.push(a, c, b, b, c, e); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
/** a pele sob o fio; `gira` (rad) roda o dedo em volta do próprio eixo (a pele desliza em x), `dy` afasta para baixo */
export const PeleMacro: React.FC<{ gira?: number; dy?: number; dz?: number }> = ({ gira = 0, dy = 0, dz = 0 }) => (
  <group position={[0, -RD - dy, dz]} rotation={[0, 0, -gira]}><group position={[0, RD, 0]}>
    <mesh geometry={geoPeleM()} material={mat("cb-peleM", () => new THREE.MeshStandardMaterial({ vertexColors: true, bumpMap: texFibraRelevo(), bumpScale: 0.25, roughness: 0.82, side: THREE.DoubleSide }))} castShadow receiveShadow />
    <mesh geometry={geoPeleM()} material={casca(0.03, N.tinta)} />
  </group></group>
);

// ---------- o dedo inteiro (escala de mão): raio ~SD, deitado em x (ponta para −x), a polpa (digital) virada para a câmera ----------
export const SD = 22, SC = 1.7, ALFA = -1.18;
const _base = new THREE.Matrix4().makeRotationX(ALFA).multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(new THREE.Matrix4().makeScale(SD, SD, SD));
const loc = (s: number, fi: number, e = 0) => { const r = perfil(Math.max(0.02, s)) + e, y0 = -r * Math.sin(fi); return new THREE.Vector3(-s, y0 * escY(y0, s), -r * Math.cos(fi)); };
/** ângulo da seção onde a superfície fica mais perto da câmera (+z) */
const FI_C = (() => { let b = 0, bz = -1e9; for (let i = 0; i < 1440; i++) { const fi = (i / 1440) * Math.PI * 2, z = loc(SC, fi).applyMatrix4(_base).z; if (z > bz) { bz = z; b = fi; } } return b; })();
const _d0 = loc(SC, FI_C).applyMatrix4(_base);
export const M_DEDO = new THREE.Matrix4().makeTranslation(-_d0.x, -_d0.y, -_d0.z).multiply(_base);
/** ponto do mundo na superfície do dedo (+ folga e, em unidades do mundo): s = distância do ápice (em raios), w = ângulo a partir do ponto de contato */
export const noDedo = (s: number, w: number, e = 0): Vec3 => { const p = loc(s, FI_C + SG * w, e / SD).applyMatrix4(M_DEDO); return [p.x, p.y, p.z]; };
const SG = (() => { const a = loc(SC, FI_C + 0.2).applyMatrix4(_base).y, b = loc(SC, FI_C - 0.2).applyMatrix4(_base).y; return a < b ? 1 : -1; })(); // w cresce descendo pela frente
export const Dedo3D: React.FC<{ aperta?: number; relevo?: number; chapado?: string }> = ({ aperta = 0, relevo = 1, chapado }) => {
  const m = React.useMemo(() => ({ pele: chapado ? new THREE.MeshBasicMaterial({ color: chapado }) : new THREE.MeshStandardMaterial({ color: "#E9D2B2", map: texDedo().cor, bumpMap: texDedo().relevo, bumpScale: 0.5 * relevo, roughness: 0.78 }), unha: chapado ? new THREE.MeshBasicMaterial({ color: chapado }) : new THREE.MeshStandardMaterial({ color: "#F4E3CF", roughness: 0.35 }), casca: casca(0.022, N.tinta) }), [relevo, chapado]);
  return (
    <group matrixAutoUpdate={false} matrix={M_DEDO}>
      <group scale={[1, 1 - 0.012 * aperta, 1 - 0.012 * aperta]}>
        <mesh geometry={geoDedo()} material={m.pele} castShadow receiveShadow /><mesh geometry={geoDedo()} material={m.casca} />
        <group position={[-1.3, 0.685, 0]} rotation={[0, 0, 0.02]} scale={[0.9, 0.075, 0.56]}><mesh geometry={G("cb-bolaU", () => new THREE.SphereGeometry(1, 28, 20))} material={m.unha} castShadow /><mesh geometry={G("cb-bolaU", () => new THREE.SphereGeometry(1, 28, 20))} material={m.casca} /></group>
        {/* o resto do dedo (sai do quadro): cilindro que continua a base */}
        <group position={[-5.2 - 4.1, -0.08 * perfil(5.2), 0]} rotation={[0, 0, Math.PI / 2]} scale={[perfil(5.2) * 0.82, 8.3, perfil(5.2)]}><mesh geometry={G("cb-toco", () => new THREE.CylinderGeometry(1, 1, 1, 40, 1, true))} material={m.pele} castShadow receiveShadow /></group>
      </group>
    </group>
  );
};
/** o caminho do fio enrolando no dedo: desce do alto do quadro, toca o dedo na FRESTA (origem do mundo, centro da tela), dá
 *  `W` radianos de volta (as voltas andam para a base do dedo) e a ponta solta cai. `folga` afasta as voltas da pele. */
export const N_ENT = 26, N_VOL = 230, N_CAU = 70;
export const enrola = (W: number, o: { folga?: number; passo?: number; t?: number; cauda?: number; desliza?: number; alto?: number } = {}): Vec3[] => {
  const { folga = 0, passo = 0.2, t = 0, cauda = 260, desliza = 0, alto = 210 } = o, out: Vec3[] = [], w = Math.max(0.02, W);
  const em = (x: number): Vec3 => noDedo(SC + desliza + (passo * x) / (2 * Math.PI), x, 1 + folga * (0.35 + 0.65 * sm(0, 1.2, x)));
  const p0 = em(0), p1 = em(0.03), tg = V(p1).sub(V(p0)).normalize(), sobe = new THREE.Vector3(-0.2, 0.86, -0.42).normalize();
  for (let i = N_ENT; i >= 1; i--) { const u = i / N_ENT, l = alto * u * u, k = sm(0.12, 0.7, u), d = tg.clone().multiplyScalar(-(1 - k)).addScaledVector(sobe, k).normalize(); out.push([p0[0] + d.x * l + 1.2 * Math.sin(t * 1.3 + u * 3) * u, p0[1] + d.y * l, p0[2] + d.z * l + 0.8 * Math.sin(t * 1.7 + u * 2) * u]); }
  for (let i = 0; i < N_VOL; i++) out.push(em((w * i) / (N_VOL - 1)));
  const a = em(w - 0.03), b = em(w), dir = V(b).sub(V(a)).normalize(), g = new THREE.Vector3(0.06, -1, 0.12).normalize(), p = V(b), passoC = cauda / N_CAU;
  for (let i = 1; i <= N_CAU; i++) { const u = i / N_CAU, k = sm(0.02, 0.5, u), d = dir.clone().multiplyScalar(1 - k).addScaledVector(g, k).normalize(); p.addScaledVector(d, passoC); out.push([p.x + 1.6 * Math.sin(t * 2.1 + u * 4) * u, p.y, p.z + 1.2 * Math.sin(t * 1.6 + u * 5) * u]); }
  return out;
};
export const N_ENR = N_ENT + N_VOL + N_CAU;

// ---------- cena base ----------
export const SOL_R: Vec3 = [-0.55, 0.62, 0.56]; // luz lateral rasante (de cima, da esquerda, um pouco de frente)
export type CenaFP = { pov: Pov; sol?: Vec3; area?: number; alvo?: Vec3; amb?: number; dir?: number; /** desfoque do alto: [até y, força] */ longe?: [number, number] | null; /** desfoque do rodapé: [de y, força] */ perto?: [number, number] | null; fundo?: boolean; cor?: string; sobre?: React.ReactNode; children?: React.ReactNode };
export const CenaF: React.FC<CenaFP> = ({ pov, sol = SOL_R, area = 30, alvo = [0, 0, 0], amb = 0.62, dir = 1.0, longe = null, perto = null, fundo = true, cor: corF = BEGE, sobre, children }) => (
  <CenaM pov={pov} sol={sol} alvo={alvo} area={area} dist={area * 3} amb={amb} dir={dir} fundo={corF} sobre={<>
    {longe ? <Desfoque y0={0} y1={longe[0]} forca={longe[1]} fade={0.4} cima /> : null}
    {perto ? <Desfoque y0={perto[0]} forca={perto[1]} fade={0.4} /> : null}
    {sobre}
  </>}>
    <directionalLight position={[60, 20, 160]} intensity={Math.PI * 0.14} />
    {fundo ? <mesh geometry={G("cb-ceu", () => new THREE.SphereGeometry(2400, 32, 20))} material={mat("cb-ceuM", () => new THREE.MeshBasicMaterial({ map: texFundo(), side: THREE.BackSide, depthWrite: false }))} position={pov.p} rotation={[0, -(pov.yaw ?? 0) * 0.35, 0]} renderOrder={-10} /> : null}
    {children}
  </CenaM>
);
