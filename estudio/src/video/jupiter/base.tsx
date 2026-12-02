// Peças do Short "jupiter": a Terra em azul-ciano vivo (cor RESERVADA) com os continentes que esticam, a poeira
// estelar bege, a superfície com o horizonte que recua, a silhueta anônima minúscula, o medidor de g em volta da Terra,
// os cortes (rocha × gás) e as Terras pequenas que enchem a esfera. Fundo sempre bege claro (nunca preto chapado).
import React from "react";
import * as THREE from "three";
import { NANQUIM as N, Traco, matContorno } from "../../kit";
import { CONTINENTES } from "../../kit/lib/texturas";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { HaloAtmosfera, LadoEscuro, Svg, hash, mix } from "../papel/base";

export const CIANO = "#1FB8DC", CIANO_L = "#8FE6F5", CIANO_S = "#1391B8", CHAO = "#F1E6C8", CHAO_S = "#D9CBA6", PEDRA = ["#CFC3AA", "#B7A98E", "#9F9178", "#877A64", "#70654F"];
const mul = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const _tex = new Map<string, THREE.CanvasTexture>();
const pinta = (k: string, w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void) => { if (!_tex.has(k)) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!, mul(k.length * 977 + w)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; _tex.set(k, t); } return _tex.get(k)!; };

/** mapa da Terra: mar azul-ciano vivo com ondinhas, continentes creme com contorno de nanquim */
const texTerra = () => pinta("terra", 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, px = (lo: number, la: number): Pt => [((lo + 180) / 360) * W, ((90 - la) / 180) * H];
  g.fillStyle = CIANO; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 900; k++) { const x = r() * W, y = H * 0.06 + r() * H * 0.84, l = 16 + r() * 30; g.strokeStyle = r() > 0.5 ? CIANO_L : CIANO_S; g.lineWidth = 3.2; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
  g.fillStyle = "#FAF5E8"; g.fillRect(0, px(0, -70)[1], W, H); g.strokeStyle = N.tinta; g.lineWidth = 5; g.beginPath(); g.moveTo(0, px(0, -70)[1]); g.lineTo(W, px(0, -70)[1]); g.stroke();
  Object.values(CONTINENTES).forEach((pol, i) => {
    const P = pol.map(([lo, la]) => px(lo, la));
    g.beginPath(); P.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
    g.fillStyle = CHAO; g.fill(); g.save(); g.clip();
    for (let k = 0; k < 26; k++) { const x = r() * W, y = r() * H; g.fillStyle = k % 2 ? "#E3D5B0" : "#F8F0DC"; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(x, y, 30 + r() * 90, 14 + r() * 40, r() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.restore();
    g.strokeStyle = N.tinta; g.lineWidth = 6; g.lineJoin = "round"; g.lineCap = "round";
    pol.forEach(([lo, la], j) => { const [lo2, la2] = pol[(j + 1) % pol.length]; if (Math.abs(lo) >= 178 && Math.abs(lo2) >= 178) return; const a = px(lo, la), b = px(lo2, la2); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }); void i;
  });
});
const _bola = { g: null as THREE.SphereGeometry | null };
const bola = () => (_bola.g ??= new THREE.SphereGeometry(1, 80, 56));
/** a Terra: `estica` > 1 alonga os continentes ao longo do equador; `fantasma` = a Terra do tamanho de hoje, clara */
export const Terra: React.FC<{ raio: number; luz: Vec3; giro?: number; estica?: number; pos?: Vec3; halo?: number; fantasma?: boolean; inclina?: number; noite?: number; fendas?: number }> = ({ raio, luz, giro = 0, estica = 1, pos = [0, 0, 0], halo = 0.1, fantasma = false, inclina = 0.22, noite = 0.5, fendas = 0 }) => {
  const fd = React.useMemo(() => ({ g: new THREE.TorusGeometry(1.003, 0.0045, 4, 40, 0.7), m: new THREE.MeshBasicMaterial({ color: CIANO_L }) }), []);
  const tex = React.useMemo(() => { const t = texTerra().clone(); t.wrapS = THREE.MirroredRepeatWrapping; t.needsUpdate = true; return t; }, []);
  tex.repeat.set(1 / estica, 1); tex.offset.set(0.5 - 0.5 / estica + 0.03, 0);
  const mat = React.useMemo(() => (fantasma ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.62, color: "#FFFFFF" }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 })), [tex, fantasma]);
  const casca = React.useMemo(() => matContorno(fantasma ? 0.03 : 0.013, true, fantasma ? N.tintaL : N.tinta), [fantasma]);
  return (
    <group position={pos} scale={raio}>
      <group rotation={[inclina, giro, 0]}><mesh geometry={bola()} material={mat} />{fendas > 0 ? Array.from({ length: 14 }, (_, i) => <group key={i} rotation={[hash(i, 21) * 3, hash(i, 22) * 6.3, hash(i, 23) * 3]}><mesh geometry={fd.g} material={fd.m} scale={[1, 1, 0.6 + 1.6 * fendas]} /></group>) : null}</group>
      <mesh geometry={bola()} material={casca} />
      {!fantasma ? <><LadoEscuro raio={1} luz={luz} forca={noite} /><HaloAtmosfera raio={1} espessura={halo} cor={CIANO_L} /></> : null}
    </group>
  );
};

/** poeira estelar BEGE em três camadas de profundidade (o fundo é papel claro, não preto) */
export const PoeiraEstelar: React.FC<{ raio?: number; op?: number }> = ({ raio = 200, op = 1 }) => {
  const camadas = React.useMemo(() => [0, 1, 2].map((c) => { const p: number[] = [], cor: number[] = [], n = [700, 380, 160][c], tons = ["#B49F78", "#9C8A68", "#C9B48A", "#8E7B5E"].map((x) => new THREE.Color(x)); for (let i = 0; i < n; i++) { const u = hash(i, 70 + c) * 2 - 1, a = hash(i, 80 + c) * Math.PI * 2, rr = raio * [2.6, 1.5, 0.8][c] * (0.8 + 0.4 * hash(i, 90 + c)), q = Math.sqrt(1 - u * u); p.push(q * Math.cos(a) * rr, u * rr, q * Math.sin(a) * rr); const k = tons[i % 4]; cor.push(k.r, k.g, k.b); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); return g; }), [raio]);
  const tex = React.useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d")!; g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); return new THREE.CanvasTexture(c); }, []);
  const mats = React.useMemo(() => [6, 10, 15].map((size) => new THREE.PointsMaterial({ size, vertexColors: true, map: tex, alphaTest: 0.2, sizeAttenuation: false, transparent: true })), [tex]);
  mats.forEach((m, i) => { m.opacity = op * [0.55, 0.75, 0.9][i]; });
  return <group>{camadas.map((g, i) => <points key={i} geometry={g} material={mats[i]} frustumCulled={false} />)}</group>;
};

// ---------- a superfície: mar até o horizonte (esfera de raio R), a ilha onde se pisa e ilhotas ao longe ----------
const ILHOTAS = Array.from({ length: 22 }, (_, i) => ({ d: 10 + 7 * i ** 1.45, a: (hash(i, 31) - 0.5) * 1.5, s: 0.7 + 1.6 * hash(i, 32) }));
const ONDAS = Array.from({ length: 900 }, (_, i) => ({ x: (hash(i, 41) - 0.5) * (30 + 110 * hash(i, 42)), z: 5 - hash(i, 42) ** 1.5 * 130, f: hash(i, 43) * 6 }));
const naEsfera = (R: number, x: number, z: number, dy = 0): Vec3 => { const d = Math.hypot(x, z) || 1e-6, a = d / R; return [(x / d) * R * Math.sin(a), R * Math.cos(a) - R + dy, (z / d) * R * Math.sin(a)]; };
export const Superficie: React.FC<{ R: number; t: number; ondas?: number; aceso?: number }> = ({ R, t, ondas = 1, aceso = 0 }) => {
  const g = React.useMemo(() => ({ calota: new THREE.SphereGeometry(1, 220, 90, 0, Math.PI * 2, 0, 0.9), morro: new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), caixa: new THREE.BoxGeometry(1, 1, 1), disco: new THREE.CircleGeometry(1, 48) }), []);
  const m = React.useMemo(() => ({ mar: new THREE.MeshStandardMaterial({ color: CIANO, roughness: 0.9 }), chao: new THREE.MeshStandardMaterial({ color: CHAO, roughness: 1 }), chaoS: new THREE.MeshStandardMaterial({ color: CHAO_S, roughness: 1 }), onda: new THREE.MeshBasicMaterial({ color: "#A9EAF6", transparent: true }), casca: matContorno(0.03, false, N.tinta), cascaG: matContorno(0.06, false, N.tinta), brilho: new THREE.MeshBasicMaterial({ color: "#FFF6CF", transparent: true }) }), []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const o = new THREE.Object3D(); ONDAS.forEach((w, i) => { const x = w.x + Math.sin(t * 0.8 + w.f) * 0.8 * ondas, p = naEsfera(R, x, w.z, 0.03); o.position.set(...p); o.rotation.set(0, 0, 0); o.scale.set((0.5 + 1.3 * hash(i, 45)) * (0.4 + 0.6 * ondas), 0.04, 0.09 * (0.25 + 0.75 * ondas)); o.updateMatrix(); ref.current?.setMatrixAt(i, o.matrix); }); if (ref.current) ref.current.instanceMatrix.needsUpdate = true; });
  m.onda.opacity = 0.2 + 0.6 * ondas; m.brilho.opacity = 0.8 * aceso;
  return (
    <group>
      <mesh geometry={g.calota} material={m.mar} position={[0, -R, 0]} scale={R} receiveShadow />
      <instancedMesh ref={ref} args={[g.caixa, m.onda, ONDAS.length]} frustumCulled={false} />
      <group position={[0, -0.2, 0]} scale={[5.2, 0.56, 3.6]}><mesh geometry={g.morro} material={m.chao} receiveShadow castShadow /><mesh geometry={g.morro} material={m.casca} /></group>
      {[[-2.9, 0.16, -0.9, 0.42], [3.0, 0.12, -0.4, 0.3], [1.8, 0.2, -1.8, 0.5], [-1.2, 0.26, -2.1, 0.36]].map(([x, y, z, s], i) => <group key={i} position={[x, y, z]} scale={[s * 1.4, s, s]}><mesh geometry={g.morro} material={m.chaoS} castShadow /><mesh geometry={g.morro} material={m.cascaG} /></group>)}
      {ILHOTAS.map((il, i) => { const p = naEsfera(R, Math.sin(il.a) * il.d, -Math.cos(il.a) * il.d, -0.1); return <group key={i} position={p} scale={[il.s * 2.2, il.s * 0.7, il.s * 1.6]}><mesh geometry={g.morro} material={i % 2 ? m.chao : m.chaoS} /><mesh geometry={g.morro} material={m.cascaG} /></group>; })}
      {aceso > 0 ? <mesh geometry={g.disco} material={m.brilho} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.4, 0.4]} scale={[1.2 + 3.2 * aceso, 0.9 + 2.2 * aceso, 1]} /> : null}
    </group>
  );
};

// ---------- a silhueta anônima minúscula (2D): pose 0 = em pé, 1 = de joelhos com as mãos no chão, 2 = colada no chão ----------
type Pose = { quadril: Pt; ombro: Pt; cabeca: Pt; mao: Pt; cotovelo: Pt; joelho: Pt; pe: Pt };
const POSES: Pose[] = [
  { quadril: [0, -78], ombro: [0, -134], cabeca: [0, -158], mao: [10, -76], cotovelo: [8, -106], joelho: [2, -40], pe: [0, 0] },
  { quadril: [-16, -40], ombro: [22, -62], cabeca: [42, -70], mao: [52, -2], cotovelo: [44, -34], joelho: [2, -2], pe: [-48, -2] },
  { quadril: [-14, -9], ombro: [34, -10], cabeca: [58, -11], mao: [84, -4], cotovelo: [62, -4], joelho: [-44, -6], pe: [-84, -4] },
];
export const Silhueta: React.FC<{ x: number; y: number; pose: number; esc?: number; treme?: number }> = ({ x, y, pose, esc = 1, treme = 0 }) => {
  const i = Math.min(1, Math.floor(pose)), k = Math.min(1, pose - i), a = POSES[i], b = POSES[i + 1], p = (n: keyof Pose): Pt => [mix(a[n][0], b[n][0], k) + treme, mix(a[n][1], b[n][1], k)], cor = N.tinta;
  const L = (q: Pt[], w: number) => <polyline points={q.map((v) => v.join(",")).join(" ")} fill="none" stroke={cor} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  return (<g transform={`translate(${x} ${y}) scale(${esc})`}>
    <ellipse cx={0} cy={3} rx={46 + 30 * Math.min(1, pose)} ry={8} fill={N.tinta} opacity={0.22} />
    {L([p("pe"), p("joelho"), p("quadril")], 15)}{L([p("quadril"), p("ombro")], 20)}{L([p("ombro"), p("cotovelo"), p("mao")], 11)}
    <circle cx={p("cabeca")[0]} cy={p("cabeca")[1]} r={15} fill={cor} />
  </g>);
};

// ---------- medidor de g em volta da Terra (a Terra fica no centro do mostrador) ----------
const angG = (v: number) => -225 + (v / 12) * 270; // graus (0 = +x, horário na tela)
export const MedidorG: React.FC<{ cx: number; cy: number; raio: number; valor: number; treme?: number; pulso?: number }> = ({ cx, cy, raio, valor, treme = 0, pulso = 0 }) => {
  const pt = (v: number, r: number): Pt => { const a = (angG(v) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, arco = (v0: number, v1: number, r: number) => { const a = pt(v0, r), b = pt(v1, r); return `M${a[0]} ${a[1]} A${r} ${r} 0 ${(v1 - v0) / 12 * 270 > 180 ? 1 : 0} 1 ${b[0]} ${b[1]}`; };
  const v = valor + treme, r0 = raio, r1 = raio + 92;
  return (<g>
    <path d={arco(0, 12, (r0 + r1) / 2)} stroke={N.tinta} strokeWidth={r1 - r0 + 14} fill="none" strokeLinecap="butt" />
    <path d={arco(0, 12, (r0 + r1) / 2)} stroke={N.papelL} strokeWidth={r1 - r0} fill="none" />
    <path d={arco(9, 12, (r0 + r1) / 2)} stroke={N.ferrugemL} strokeWidth={r1 - r0} fill="none" opacity={0.75 + 0.25 * pulso} />
    {Array.from({ length: 13 }, (_, i) => { const a = pt(i, r0 + 4), b = pt(i, r0 + (i % 3 ? 26 : 40)), c = pt(i, r1 - 26); return (<g key={i}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={N.tinta} strokeWidth={i % 3 ? 5 : 8} />{i % 3 === 0 || i === 11 ? <text x={c[0]} y={c[1] + 15} textAnchor="middle" fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={42} fill={N.tinta}>{i}</text> : null}</g>); })}
    {(() => { const a = pt(v, r0 - 34), b = pt(v, r1 + 6), n = pt(v + 0.001, r0 - 34), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = -dy / l, uy = dx / l; void n; return (<g><path d={`M${a[0] + ux * 17} ${a[1] + uy * 17} L${b[0]} ${b[1]} L${a[0] - ux * 17} ${a[1] - uy * 17} Z`} fill={N.ferrugem} stroke={N.tinta} strokeWidth={7} strokeLinejoin="round" /></g>); })()}
  </g>);
};

// ---------- cortes: rocha maciça (a Terra gigante) × gás (o Júpiter de verdade) ----------
const texCorte = (tipo: "rocha" | "gas") => pinta(`corte-${tipo}`, 1024, 1024, (g, r) => {
  const C = 512;
  if (tipo === "rocha") {
    const raios = [500, 468, 380, 290, 200, 110];
    g.fillStyle = CIANO; g.beginPath(); g.arc(C, C, 512, 0, 7); g.fill();
    raios.forEach((rr, i) => { g.fillStyle = i === 0 ? CHAO : PEDRA[i - 1]; g.beginPath(); g.arc(C, C, rr, 0, 7); g.fill(); });
    for (let k = 0; k < 520; k++) { const a = r() * 7, d = Math.sqrt(r()) * 460, x = C + Math.cos(a) * d, y = C + Math.sin(a) * d, s = 5 + r() * 15; g.fillStyle = r() > 0.5 ? "#5E5443" : "#E0D5BC"; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x - s, y + s * 0.3); g.lineTo(x - s * 0.3, y - s * 0.7); g.lineTo(x + s * 0.7, y - s * 0.4); g.lineTo(x + s, y + s * 0.5); g.closePath(); g.fill(); }
    g.globalAlpha = 1;
    raios.forEach((rr, i) => { g.strokeStyle = N.tinta; g.lineWidth = i === 0 ? 9 : 6; g.beginPath(); for (let a = 0; a <= 6.3; a += 0.05) { const q = rr + (i ? Math.sin(a * 9 + i) * 5 : 0); if (a) g.lineTo(C + Math.cos(a) * q, C + Math.sin(a) * q); else g.moveTo(C + q, C); } g.stroke(); });
    for (let k = 0; k < 70; k++) { const a = r() * 7, d = 60 + r() * 400, l = 20 + r() * 50; g.strokeStyle = N.tinta; g.globalAlpha = 0.35; g.lineWidth = 3; g.beginPath(); g.moveTo(C + Math.cos(a) * d, C + Math.sin(a) * d); g.lineTo(C + Math.cos(a + 0.08) * (d + l), C + Math.sin(a + 0.08) * (d + l)); g.stroke(); }
    g.globalAlpha = 1;
  } else {
    const cores = [N.ocreL, "#F3E2B4", N.papelL, "#EBD9A6", "#F8EFD6", "#FBF6E8"];
    cores.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(C, C, 505 - i * 82, 0, 7); g.fill(); });
    for (let k = 0; k < 60; k++) { const d = 40 + r() * 440, a0 = r() * 7, l = 0.5 + r() * 1.6; g.strokeStyle = k % 3 ? N.ocre : "#FFFFFF"; g.globalAlpha = 0.55; g.lineWidth = 5 + r() * 8; g.lineCap = "round"; g.beginPath(); for (let a = a0; a <= a0 + l; a += 0.06) { const q = d + Math.sin(a * 5 + k) * 10 + (a - a0) * 14; if (a === a0) g.moveTo(C + Math.cos(a) * q, C + Math.sin(a) * q); else g.lineTo(C + Math.cos(a) * q, C + Math.sin(a) * q); } g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = N.tinta; g.lineWidth = 9; g.beginPath(); g.arc(C, C, 505, 0, 7); g.stroke();
  }
});
/** planeta cortado ao meio: metade de trás + a face do corte virada para a câmera; `fora` = textura/material da casca */
export const Corte: React.FC<{ raio: number; tipo: "rocha" | "gas"; giro?: number; pos?: Vec3; fora: THREE.Material }> = ({ raio, tipo, giro = -0.5, pos = [0, 0, 0], fora }) => {
  const g = React.useMemo(() => ({ meia: new THREE.SphereGeometry(1, 64, 48, Math.PI, Math.PI), face: new THREE.CircleGeometry(1, 72) }), []);
  const m = React.useMemo(() => ({ face: new THREE.MeshBasicMaterial({ map: texCorte(tipo) }), casca: matContorno(0.014, true, N.tinta) }), [tipo]);
  return (<group position={pos} scale={raio} rotation={[0.12, giro, 0]}><mesh geometry={g.meia} material={fora} /><mesh geometry={g.meia} material={m.casca} /><mesh geometry={g.face} material={m.face} position={[0, 0, 0.002]} /></group>);
};
export const matTerraFora = () => new THREE.MeshStandardMaterial({ map: texTerra(), roughness: 1, side: THREE.DoubleSide });

/** as Terras pequenas enchendo a esfera gigante: `n` de 0 a 1 (de baixo para cima) */
const DENTRO = (() => { const out: Vec3[] = []; let i = 0; while (out.length < 420) { const p: Vec3 = [hash(i, 51) * 2 - 1, hash(i, 52) * 2 - 1, hash(i, 53) * 2 - 1]; i++; if (Math.hypot(...p) < 0.9) out.push(p); } return out.sort((a, b) => a[1] - b[1]); })();
export const TerrasDentro: React.FC<{ raio: number; n: number; giro?: number }> = ({ raio, n, giro = 0 }) => {
  const g = React.useMemo(() => new THREE.SphereGeometry(1, 14, 10), []), m = React.useMemo(() => ({ bola: new THREE.MeshStandardMaterial({ map: texTerra(), roughness: 1 }), tinta: new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }) }), []);
  const ref = React.useRef<THREE.InstancedMesh>(null), casca = React.useRef<THREE.InstancedMesh>(null), k = Math.round(DENTRO.length * n);
  React.useLayoutEffect(() => { const o = new THREE.Object3D(); DENTRO.forEach((p, i) => { const s = i < k ? 0.086 : 0.0001; o.position.set(p[0], p[1], p[2]); o.rotation.set(0.2, giro + i, 0); o.scale.setScalar(s); o.updateMatrix(); ref.current?.setMatrixAt(i, o.matrix); o.scale.setScalar(s * 1.16); o.updateMatrix(); casca.current?.setMatrixAt(i, o.matrix); }); if (ref.current) ref.current.instanceMatrix.needsUpdate = true; if (casca.current) casca.current.instanceMatrix.needsUpdate = true; });
  return (<group scale={raio}><instancedMesh ref={casca} args={[g, m.tinta, DENTRO.length]} frustumCulled={false} /><instancedMesh ref={ref} args={[g, m.bola, DENTRO.length]} frustumCulled={false} /></group>);
};
/** seta de atração (2D): aponta de (x, y) para o centro (cx, cy); `tam` = comprimento */
export const SetaPuxa: React.FC<{ x: number; y: number; cx: number; cy: number; tam: number; seed: string; op?: number }> = ({ x, y, cx, cy, tam, seed, op = 1 }) => {
  const dx = cx - x, dy = cy - y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, f: Pt = [x + ux * tam, y + uy * tam], w = Math.max(8, tam * 0.13);
  const ponta: Pt[] = [[f[0] - ux * tam * 0.34 + nx * tam * 0.2, f[1] - uy * tam * 0.34 + ny * tam * 0.2], f, [f[0] - ux * tam * 0.34 - nx * tam * 0.2, f[1] - uy * tam * 0.34 - ny * tam * 0.2]];
  return (<g opacity={op}><Traco pts={[[x, y], f]} w={w + 8} seed={seed} /><Traco pts={ponta} w={w + 8} seed={seed + "p"} suave={false} /><Traco pts={[[x, y], f]} w={w} seed={seed} cor={N.ocre} /><Traco pts={ponta} w={w} seed={seed + "p"} cor={N.ocre} suave={false} /></g>);
};
export { Svg };

/** Júpiter em ocre e creme (faixas, sem laranja): esfera com contorno e lado escuro */
const texJupiter = () => pinta("jupiter", 1024, 512, (g, r) => {
  const faixas = ["#EADFC2", N.ocreL, "#F6EDD2", "#E0C487", N.papelL, N.ocre, "#F1E3B6", "#D8BE84", N.papelL, N.ocreL, "#E9D9AE", "#EADFC2"], H = 512, W = 1024, h = H / faixas.length;
  faixas.forEach((c, k) => { g.fillStyle = c; g.fillRect(0, k * h - 2, W, h + 4); });
  for (let k = 1; k < faixas.length; k++) { g.strokeStyle = N.tinta; g.lineWidth = 3.5; g.globalAlpha = 0.75; g.beginPath(); for (let x = 0; x <= W; x += 32) { const y = k * h + Math.sin(x * 0.03 + k * 2) * 5 + (r() - 0.5) * 3; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  for (let k = 0; k < 60; k++) { const y = r() * H, x = r() * W, l = 60 + r() * 180; g.strokeStyle = k % 2 ? "#B8975A" : "#FFFFFF"; g.globalAlpha = 0.5; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 14, x + l, y); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = "#C99A4A"; g.strokeStyle = N.tinta; g.lineWidth = 4; g.beginPath(); g.ellipse(650, 330, 46, 24, 0, 0, 7); g.fill(); g.stroke();
});
export const Jupiter: React.FC<{ raio: number; luz: Vec3; giro?: number; pos?: Vec3 }> = ({ raio, luz, giro = 0, pos = [0, 0, 0] }) => {
  const m = React.useMemo(() => ({ pele: new THREE.MeshStandardMaterial({ map: texJupiter(), roughness: 1 }), casca: matContorno(0.013, true, N.tinta) }), []);
  return (<group position={pos} scale={raio}><group rotation={[0.08, giro, 0.05]}><mesh geometry={bola()} material={m.pele} /></group><mesh geometry={bola()} material={m.casca} /><LadoEscuro raio={1} luz={luz} forca={0.5} /></group>);
};
export const matJupiterFora = () => new THREE.MeshStandardMaterial({ map: texJupiter(), roughness: 1, side: THREE.DoubleSide });
