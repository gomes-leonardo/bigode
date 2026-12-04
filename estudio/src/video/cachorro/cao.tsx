// O cachorro caramelo do Short "cachorro": boneco 3D articulado feito de peças (elipsoides + segmentos) com contorno de
// nanquim. Referencial local: frente = −z, cima = +y, direita = +x. Unidade = centímetro (ombro ~45 cm, olhos ~40–50 cm).
// A espinha é um arco (`curl`) — reto quando corre, fechado em círculo quando ele se enrola na cama.
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Pc, Seg, bola, casca, mat, pinta } from "../mosca/base";

export const CARAMELO = "#CC8E48", CARAMELO_S = "#A96D30", CREME = "#F1DFB8", FOCINHO = "#3B2A20";
const K = 0.3; // espessura do contorno (peças em unidades reais)
/** contorno de ~0,4 cm para peças escaladas (bola unitária × s) */
const kb = (s: number) => casca(Math.max(0.02, Math.round(420 / s) / 1000));
const pelo = (c: string, k: string) => mat(`pelo${k}`, () => new THREE.MeshStandardMaterial({ roughness: 0.92, map: pinta(`pelo${k}`, 256, 256, (g, r) => {
  g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 256, a = (r() - 0.5) * 0.9, l = 5 + r() * 12; g.strokeStyle = r() < 0.55 ? `rgba(120,72,24,${0.05 + r() * 0.13})` : `rgba(255,236,190,${0.06 + r() * 0.16})`; g.lineWidth = 0.7 + r() * 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y + Math.cos(a) * l); g.stroke(); }
}, true) }));
const mC = () => pelo(CARAMELO, "c"), mS = () => pelo(CARAMELO_S, "s"), mL = () => pelo(CREME, "l");
const liso = (c: string, r = 0.5) => mat(`cl${c}_${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));

export type PernaCao = { a: number; j: number; /** abre para o lado (rad; + = cruza para dentro) */ l?: number };
export type PoseCao = {
  /** ponto no chão (ou no colchão) sob o meio do corpo */ p: Vec3; yaw: number; /** nariz para cima = + */ pitch: number; rol: number;
  /** altura do meio do corpo */ alt: number; /** arco horizontal da espinha (rad, + = enrola para a direita dele) */ curl: number;
  /** FL, FR, BL, BR: balanço (rad, + para a frente) e dobra (rad) */ pernas: [PernaCao, PernaCao, PernaCao, PernaCao];
  /** pescoço: elevação (rad) e comprimento extra */ pesc: number; estica: number;
  /** cabeça: yaw (+ = para a esquerda dele), pitch (+ = para cima), rolagem */ cy: number; cp: number; cr: number;
  /** orelhas: 0 caídas, 1 em pé; `voa` joga para trás */ orelha: number; voa: number;
  /** rabo: elevação (rad) e desvio lateral (rad) */ rabo: number; abana: number;
  /** olhos 1 abertos…0 fechados; cenho 0 neutro…1 teimoso; narinas 0…1 abertas; boca 0…1 aberta */ olho: number; cenho: number; nariz: number; boca: number;
  /** reflexo da porta nos olhos (0..1), para o close */ reflexo?: number;
};
const P0: PernaCao = { a: 0, j: 0.12 };
export const emPe = (p: Vec3, yaw = 0, o: Partial<PoseCao> = {}): PoseCao => ({ p, yaw, pitch: 0, rol: 0, alt: 34, curl: 0, pernas: [P0, P0, P0, P0], pesc: 0.95, estica: 0, cy: 0, cp: -0.08, cr: 0, orelha: 0.25, voa: 0, rabo: 0.9, abana: 0, olho: 1, cenho: 0, nariz: 0.3, boca: 0, ...o });
/** galope: `fase` em rad (2π = uma passada) */
export const corre = (p: Vec3, yaw: number, fase: number, o: Partial<PoseCao> = {}): PoseCao => {
  const s = Math.sin(fase), f = (d: number): PernaCao => ({ a: 1.0 * Math.sin(fase + d), j: 0.75 + 0.6 * Math.sin(fase + d + 1.3) });
  return emPe([p[0], p[1] + 2.5 + 2.5 * Math.sin(fase * 2 + 0.6), p[2]], yaw, { pitch: 0.1 * s, alt: 33, pernas: [f(0), f(0.55), f(Math.PI * 0.85), f(Math.PI * 0.85 + 0.5)], pesc: 0.55 + 0.08 * s, estica: 2, cp: 0.12, orelha: 0.5, voa: 0.75 + 0.25 * Math.sin(fase * 2), rabo: 0.25 + 0.2 * s, abana: 0.2 * Math.sin(fase), boca: 0.7, nariz: 0.5, ...o });
};
/** no ar: k 0 = decolou … 1 = vai pousar */
export const noAr = (p: Vec3, yaw: number, k: number, o: Partial<PoseCao> = {}): PoseCao => emPe(p, yaw, { pitch: 0.5 - 0.85 * k, alt: 33, pernas: [{ a: 1.25 - 0.5 * k, j: 0.35 + 0.5 * k }, { a: 1.1 - 0.45 * k, j: 0.4 + 0.5 * k }, { a: -1.15 + 0.9 * k, j: 0.3 + 0.9 * k }, { a: -1.0 + 0.85 * k, j: 0.35 + 0.9 * k }], pesc: 0.5, estica: 3, cp: 0.15 - 0.3 * k, orelha: 0.55, voa: 1, rabo: 0.5, boca: 0.8, ...o });
/** deitado de esfinge (patas da frente esticadas) */
export const esfinge = (p: Vec3, yaw = 0, o: Partial<PoseCao> = {}): PoseCao => emPe(p, yaw, { alt: 9.5, pernas: [{ a: 1.5, j: 0.08 }, { a: 1.5, j: 0.08 }, { a: 0.35, j: 2.5 }, { a: 0.35, j: 2.5 }], pesc: 1.05, rabo: 0.05, abana: 0.5, ...o });
/** enrolado em círculo: k 0 = esfinge … 1 = rosquinha, o focinho perto do rabo */
export const enrolado = (p: Vec3, yaw = 0, k = 1, o: Partial<PoseCao> = {}): PoseCao => esfinge(p, yaw, { alt: 9.5 - 0.8 * k, curl: 2.55 * k, pernas: [{ a: 1.5 - 0.3 * k, j: 0.08 + 1.4 * k }, { a: 1.5 - 0.2 * k, j: 0.08 + 1.0 * k }, { a: 0.35, j: 2.5 }, { a: 0.35, j: 2.5 }], pesc: 1.05 - 1.0 * k, cy: -0.75 * k, cp: -0.08 - 0.2 * k, cr: 0.25 * k, orelha: 0.25 - 0.2 * k, rabo: 0.05, abana: 1.3 * k, olho: 1 - 0.75 * k, ...o });
/** em pé, farejando embaixo */
export const fareja = (p: Vec3, yaw = 0, o: Partial<PoseCao> = {}): PoseCao => emPe(p, yaw, { pesc: -0.35, estica: 3, cp: -0.55, orelha: 0.15, rabo: 0.6, nariz: 1, ...o });
const lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mixCao = (a: PoseCao, b: PoseCao, k: number): PoseCao => {
  const o = { ...a } as unknown as Record<string, unknown>, B = b as unknown as Record<string, unknown>;
  Object.keys(o).forEach((q) => { const x = o[q], y = B[q]; if (typeof x === "number") o[q] = lp(x, y as number, k); });
  return { ...(o as unknown as PoseCao), p: [lp(a.p[0], b.p[0], k), lp(a.p[1], b.p[1], k), lp(a.p[2], b.p[2], k)], pernas: a.pernas.map((x, i) => ({ a: lp(x.a, b.pernas[i].a, k), j: lp(x.j, b.pernas[i].j, k), l: lp(x.l ?? 0, b.pernas[i].l ?? 0, k) })) as PoseCao["pernas"] };
};

const L = 44; // espinha: quadril (s = 0) → peito (s = 1)
const esp = (s: number, curl: number) => { const u = curl * (s - 0.5); const pos: Vec3 = Math.abs(curl) < 1e-3 ? [0, 0, -L * (s - 0.5)] : [(L / curl) * (1 - Math.cos(u)), 0, -(L / curl) * Math.sin(u)]; return { pos, h: u }; };
const fw = (h: number): Vec3 => [Math.sin(h), 0, -Math.cos(h)];
const lat = (h: number): Vec3 => [Math.cos(h), 0, Math.sin(h)];
const sm = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** o tronco: uma peça só, varrida ao longo da espinha (peito fundo, cintura um pouco mais fina, pontas arredondadas) */
const corpoGeo = (curl: number) => { const cq = Math.round(curl * 40) / 40; return G(`corpoCao${cq}`, () => {
  const NS = 34, NR = 28, pos: number[] = [], uv: number[] = [], id: number[] = [];
  for (let i = 0; i <= NS; i++) { const s = -0.31 + 1.62 * (i / NS), e = esp(s, cq), l = lat(e.h), cap = Math.max(0, 1 - ((s - 0.5) / 0.81) ** 2) ** 0.5, k = Math.min(1, Math.max(0, s));
    const rx = (10.2 + 2.0 * k - 0.9 * Math.exp(-(((s - 0.38) / 0.2) ** 2))) * cap, ry = (10.0 + 2.6 * k - 1.3 * Math.exp(-(((s - 0.36) / 0.2) ** 2))) * cap, cy = -1.2 * k + 0.9 * Math.exp(-(((s - 0.36) / 0.22) ** 2));
    for (let j = 0; j <= NR; j++) { const a = (j / NR) * Math.PI * 2; pos.push(e.pos[0] + l[0] * rx * Math.cos(a), cy + ry * Math.sin(a), e.pos[2] + l[2] * rx * Math.cos(a)); uv.push(s * 2.2, (j / NR) * 2); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}); };
const Perna: React.FC<{ base: Vec3; h: number; pn: PernaCao; frente: boolean; lado: number }> = ({ base, h, pn, frente, lado }) => {
  const f0 = fw(h), lt = lat(h), cl = Math.cos(pn.l ?? 0), sl = Math.sin(pn.l ?? 0), f: Vec3 = [f0[0] * cl - lado * lt[0] * sl, 0, f0[2] * cl - lado * lt[2] * sl], a1 = frente ? pn.a - pn.j * 0.45 : pn.a + pn.j * 0.5, a2 = frente ? pn.a + pn.j * 0.55 : pn.a - pn.j * 0.5;
  const d = (a: number): Vec3 => [f[0] * Math.sin(a), -Math.cos(a), f[2] * Math.sin(a)], j = sm(base, d(a1), 15), pe = sm(j, d(a2), 14), pt = sm(pe, f, 2.2);
  return (<>
    <Seg a={base} b={j} r={frente ? 4.7 : 6.2} r2={3.6} m={mC()} k={casca(K)} />
    <Seg a={j} b={pe} r={3.5} r2={2.9} m={mC()} k={casca(K)} />
    <Pc g={bola(16)} m={mL()} k={kb(3.4)} p={[pt[0], pt[1] - 0.3, pt[2]]} r={[0, -h, 0]} s={[3.3, 2.6, 4.3]} />
  </>);
};

/** a cabeça (origem = centro do crânio; frente = −z) */
export const Cabeca: React.FC<{ q: PoseCao }> = ({ q }) => {
  const ab = 0.35 + 0.65 * q.nariz, ol = Math.max(0.08, q.olho);
  return (
    <group>
      <Pc g={bola(28)} m={mC()} k={kb(8.2)} s={[8.2, 7.8, 8.6]} />
      <Pc g={bola(22)} m={mL()} k={kb(4.7)} p={[0, -2.1, -8.6]} s={[4.7, 4.0, 6.6]} />
      <Pc g={bola(18)} m={mL()} k={kb(3.5)} p={[0, -4.6 - 1.6 * q.boca, -7.4]} r={[0.25 * q.boca, 0, 0]} s={[3.5, 1.7, 5.2]} />
      {q.boca > 0.3 ? <Pc g={bola(12)} m={liso("#D9837A", 0.6)} p={[0, -4.4 - 1.2 * q.boca, -9.5]} s={[2.0, 0.6, 3.6]} sombra={false} /> : null}
      <Pc g={bola(20)} m={liso(FOCINHO, 0.35)} k={kb(4)} p={[0, -0.7, -14.5]} s={[2.6, 2.0, 1.8]} />
      {[-1, 1].map((s) => <Pc key={`r${s}`} g={bola(12)} m={liso("#6E5444", 0.45)} p={[s * 1.08, -1.2, -15.52]} r={[0, 0, s * 0.35]} s={[0.86 * ab, 0.7 * ab, 0.5]} sombra={false} />)}
      {[-1, 1].map((s) => <Pc key={s} g={bola(12)} m={liso("#0E0806", 0.6)} p={[s * 1.05, -1.25, -15.75]} r={[0, 0, s * 0.35]} s={[0.6 * ab, 0.46 * ab, 0.45]} sombra={false} />)}
      <Pc g={bola(10)} m={liso("#7A6050", 0.25)} p={[0, 0.55, -15.6]} s={[1.5, 0.45, 0.5]} sombra={false} />
      <Pc g={bola(8)} m={liso("#FFF6E0", 0.2)} p={[-0.7, 0.35, -15.85]} s={[0.5, 0.3, 0.2]} sombra={false} />
      <Pc g={bola(8)} m={liso("#140C08", 0.6)} p={[0, -1.9, -15.6]} s={[0.14, 0.9, 0.3]} sombra={false} />
      {[-1, 1].map((s) => [0, 1, 2, 3, 4].map((i) => <Pc key={`${s}${i}`} g={bola(6)} m={liso("#8A6A48", 0.7)} p={[s * (2.4 + 0.75 * (i % 3)), -2.0 - 0.8 * Math.floor(i / 3) - 0.3 * (i % 2), -12.6 + 0.9 * (i % 3)]} s={0.17} sombra={false} />))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.9, 2.0, -6.5]}>
          <Pc g={bola(16)} m={liso("#FFFDF4", 0.3)} k={kb(2.4)} s={[1.75, 1.75 * ol, 1.3]} sombra={false} />
          <Pc g={bola(16)} m={liso("#8A5A2B", 0.3)} p={[s * 0.12, -0.1 * ol, -0.5]} s={[1.38, 1.38 * ol, 0.95]} sombra={false} />
          <Pc g={bola(14)} m={liso("#20130B", 0.2)} p={[s * 0.12, -0.1 * ol, -0.78]} s={[0.92, 0.92 * ol, 0.8]} sombra={false} />
          <Pc g={bola(8)} m={liso("#FFFFFF", 0.1)} p={[-0.42, 0.45 * ol, -1.52]} s={0.34} sombra={false} />
          {(q.reflexo ?? 0) > 0.02 ? <><Pc g={bola(8)} m={liso("#FFF3D2", 0.3)} p={[s * 0.12 + 0.22, -0.18, -1.55]} s={[0.2 * (q.reflexo ?? 0), 0.42 * (q.reflexo ?? 0), 0.08]} sombra={false} /><Pc g={bola(6)} m={liso("#5A4028", 0.5)} p={[s * 0.12 + 0.22, -0.18, -1.62]} s={[0.035, 0.36 * (q.reflexo ?? 0), 0.03]} sombra={false} /></> : null}
          <group position={[0, 2.5 - 0.9 * q.cenho, -0.9]} rotation={[0, 0, s * (-0.12 - 0.5 * q.cenho)]}><Pc g={bola(10)} m={mS()} k={kb(3.5)} s={[2.3, 0.75, 1.2]} sombra={false} /></group>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 6.3, 4.6, 1.2]} rotation={[0.9 * q.voa, 0, -s * (2.45 - 2.2 * q.orelha)]}>
          <Pc g={bola(18)} m={mS()} k={kb(3.2)} p={[0, 5.2, 0]} r={[0, s * 0.4, 0]} s={[3.6, 6.6, 1.3]} />
        </group>
      ))}
    </group>
  );
};

export const Cao: React.FC<{ pose: PoseCao; cabeca?: boolean }> = ({ pose: q, cabeca = true }) => {
  const e1 = esp(1, q.curl), e0 = esp(0, q.curl), f1 = fw(e1.h), f0 = fw(e0.h);
  const hN = e1.h - q.cy * 0.45, nb = sm(sm(e1.pos, f1, 5), [0, 4.5, 0]), nd: Vec3 = [Math.sin(hN) * Math.cos(q.pesc), Math.sin(q.pesc), -Math.cos(hN) * Math.cos(q.pesc)], hc = sm(nb, nd, 14 + q.estica);
  const rb = sm(sm(e0.pos, f0, -8), [0, 4, 0]), rl = lat(e0.h);
  const cauda = [0, 1, 2, 3].map((i) => { const el = q.rabo + 0.28 * i, la = q.abana * (0.5 + 0.35 * i); return sm(sm(sm(rb, f0, -(i * 6.2) * Math.cos(el) * Math.cos(la)), [0, 1, 0], i * 6.2 * Math.sin(el)), rl, i * 6.2 * Math.sin(la)); });
  return (
    <group position={q.p} rotation={[0, q.yaw, 0]}>
      <group position={[0, q.alt, 0]} rotation={new THREE.Euler(q.pitch, 0, q.rol, "YXZ")}>
        <Pc g={corpoGeo(q.curl)} m={mC()} k={casca(0.42)} />
        <Pc g={bola(20)} m={mL()} k={null} p={sm(sm(e1.pos, f1, 6.5), [0, -4.5, 0])} r={[0, -e1.h, 0]} s={[8.2, 8.6, 8.4]} />
        {[[0.9, -1, 0], [0.9, 1, 1], [0.1, -1, 2], [0.1, 1, 3]].map(([s, lado, i]) => { const e = esp(s, q.curl); return <Perna key={i} base={sm(sm(e.pos, lat(e.h), lado * 6.6), [0, i < 2 ? -5 : -4, 0])} h={e.h} pn={q.pernas[i]} frente={i < 2} lado={lado} />; })}
        <Seg a={sm(e1.pos, [0, 3, 0])} b={hc} r={7.4} r2={5.6} m={mC()} k={casca(K)} junta={false} />
        <group position={sm(nb, nd, 5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...nd).normalize())}>
          <Pc g={G("coleira", () => { const g = new THREE.TorusGeometry(6.5, 1.0, 10, 40); g.rotateX(Math.PI / 2); return g; })} m={liso("#6E4B34", 0.6)} k={casca(K * 0.6)} />
          <Pc g={bola(12)} m={liso("#D9B45A", 0.3)} k={kb(2.2)} p={[0, -0.6, -7.4]} s={[1.5, 1.7, 0.6]} />
        </group>
        {cauda.slice(0, 3).map((a, i) => <Seg key={i} a={a} b={cauda[i + 1]} r={2.7 - 0.6 * i} r2={2.1 - 0.6 * i} m={i === 2 ? mL() : mC()} k={casca(K)} />)}
        {cabeca ? <group position={hc} rotation={new THREE.Euler(q.cp, q.cy - e1.h, q.cr, "YXZ")}><Cabeca q={q} /></group> : null}
      </group>
    </group>
  );
};
/** onde fica o nariz (no mundo), para amarrar fios de cheiro; ignora pitch/rolagem do corpo */
export const narizDe = (q: PoseCao): Vec3 => {
  const e1 = esp(1, q.curl), f1 = fw(e1.h), hN = e1.h - q.cy * 0.45, nb = sm(sm(e1.pos, f1, 5), [0, 4.5, 0]), nd: Vec3 = [Math.sin(hN) * Math.cos(q.pesc), Math.sin(q.pesc), -Math.cos(hN) * Math.cos(q.pesc)], hc = sm(nb, nd, 14 + q.estica);
  const hh = e1.h - q.cy, n: Vec3 = [hc[0] + Math.sin(hh) * Math.cos(q.cp) * 15.5, hc[1] + Math.sin(q.cp) * 15.5 - 0.7, hc[2] - Math.cos(hh) * Math.cos(q.cp) * 15.5];
  const cp = Math.cos(q.pitch), sp = Math.sin(q.pitch), m: Vec3 = [n[0], n[1] * cp - n[2] * sp, n[1] * sp + n[2] * cp];
  const c = Math.cos(q.yaw), s = Math.sin(q.yaw);
  return [q.p[0] + m[0] * c + m[2] * s, q.p[1] + q.alt + m[1], q.p[2] - m[0] * s + m[2] * c];
};
/** a mesma pose, deslocada para o nariz cair exatamente em `alvo` */
export const comNarizEm = (q: PoseCao, alvo: Vec3): PoseCao => { const n = narizDe(q); return { ...q, p: [q.p[0] + alvo[0] - n[0], q.p[1] + alvo[1] - n[1], q.p[2] + alvo[2] - n[2]] }; };
/** em pé, agachado na frente, com o focinho encostado na superfície onde pisa */
export const cheira = (p: Vec3, yaw = 0, o: Partial<PoseCao> = {}): PoseCao => emPe(p, yaw, { pitch: -0.3, alt: 27, pernas: [{ a: 0.5, j: 1.15 }, { a: 0.45, j: 1.1 }, { a: -0.1, j: 0.35 }, { a: -0.05, j: 0.35 }], pesc: -0.5, estica: 3, cp: -0.62, orelha: 0.2, rabo: 1.1, nariz: 1, ...o });
/** sentado, de frente para `yaw` */
export const senta = (p: Vec3, yaw = 0, o: Partial<PoseCao> = {}): PoseCao => emPe(p, yaw, { pitch: 0.62, alt: 25, pernas: [{ a: -0.62, j: 0.06 }, { a: -0.62, j: 0.06 }, { a: 0.75, j: 2.5 }, { a: 0.75, j: 2.5 }], pesc: 0.45, cp: -0.6, orelha: 0.3, rabo: -0.55, ...o });
/** centro da cabeça no mundo e para onde ela aponta (yaw), ignorando rolagem */
export const cabecaDe = (q: PoseCao): { c: Vec3; yaw: number } => {
  const e1 = esp(1, q.curl), f1 = fw(e1.h), hN = e1.h - q.cy * 0.45, nb = sm(sm(e1.pos, f1, 5), [0, 4.5, 0]), nd: Vec3 = [Math.sin(hN) * Math.cos(q.pesc), Math.sin(q.pesc), -Math.cos(hN) * Math.cos(q.pesc)], n = sm(nb, nd, 14 + q.estica);
  const cp = Math.cos(q.pitch), sp = Math.sin(q.pitch), m: Vec3 = [n[0], n[1] * cp - n[2] * sp, n[1] * sp + n[2] * cp], c = Math.cos(q.yaw), s = Math.sin(q.yaw);
  return { c: [q.p[0] + m[0] * c + m[2] * s, q.p[1] + q.alt + m[1], q.p[2] - m[0] * s + m[2] * c], yaw: q.yaw + q.cy - e1.h };
};
