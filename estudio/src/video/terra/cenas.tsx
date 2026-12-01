// Planos do Short "terra": um por fala (P01..P15). Sem personagem: o globo (GloboNanquim do kit) é a constante,
// sempre no mesmo centro do quadro; o que muda é o que está pintado em cima dele (seta de rotação, grade do modelo,
// vento, correntes, manchas de clima) e a câmera 3D, que anda em todo plano.
import React from "react";
import * as THREE from "three";
import { Easing, useCurrentFrame } from "remotion";
import { CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, GloboNanquim, NANQUIM as N, Traco, camOrbita, pontoGlobo, projetar, type Cam } from "../../kit";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { DURACAO, FPS, LAT0, LON0, M, PLANOS, fimDoPlano, giroAbertura } from "./tempo";

const useT = () => useCurrentFrame() / FPS;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => e(c01((t - a) / (b - a)));
const punch = (t: number, em: number, fica = 0.35) => (t < em ? 0 : t < em + 4 / FPS ? EASE_OUT_EXPO((t - em) / (4 / FPS)) : 1 - (1 - fica) * rampa(t, em + 4 / FPS, em + 0.6));
const fovP = (fov: number, e: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 0.12 * e)) * 180) / Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const R = 5, VERDE = "#8DB02A", VERDE_L = "#B9D94A", AREIA = "#E2BE74", MARROM = "#A8865A";
type Vista = { lat: number; lon: number };
const V3 = (p: Vec3) => new THREE.Vector3(...p);
/** posição + orientação (x = leste, y = norte, z = para fora) de um ponto do globo na vista atual */
const base = (lat: number, lon: number, v: Vista, alt = 1.006) => {
  const p = V3(pontoGlobo(lat, lon, R * alt, v.lat, v.lon)), n = p.clone().normalize();
  const e = V3(pontoGlobo(lat, lon + 0.5, R * alt, v.lat, v.lon)).sub(V3(pontoGlobo(lat, lon - 0.5, R * alt, v.lat, v.lon))).normalize();
  return { p, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, new THREE.Vector3().crossVectors(n, e).normalize(), n)) };
};
const G = { disco: new THREE.CircleGeometry(1, 22), quad: new THREE.PlaneGeometry(1, 1), bola: new THREE.SphereGeometry(1, 12, 8), nuvem: new THREE.IcosahedronGeometry(1, 1), cone: new THREE.ConeGeometry(1, 1, 10) };
const Chapa: React.FC<{ lat: number; lon: number; v: Vista; cor: string; sx: number; sy?: number; alt?: number; geo?: THREE.BufferGeometry; rot?: number; op?: number }> = ({ lat, lon, v, cor, sx, sy = sx, alt = 1.006, geo = G.disco, rot = 0, op = 1 }) => {
  const b = base(lat, lon, v, alt);
  if (rot) b.q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rot));
  return <mesh geometry={geo} position={b.p} quaternion={b.q} scale={[sx, sy, 1]}><meshBasicMaterial color={cor} transparent={op < 1} opacity={op} /></mesh>;
};
type Regiao = [number, number, number][]; // [lat, lon, raio]
const EUROPA_O: Regiao = [[48, 2, 0.55], [52, -1, 0.42], [41, -4, 0.5], [46, 9, 0.45], [56, -4, 0.3], [60, 8, 0.4]];
const SIBERIA: Regiao = [[62, 72, 0.72], [64, 92, 0.8], [63, 112, 0.8], [62, 132, 0.7], [56, 100, 0.6]];
const SAARA: Regiao = [[23, -8, 0.72], [24, 4, 0.8], [23, 17, 0.8], [22, 29, 0.68], [17, 10, 0.58]];
const AMAZONIA: Regiao = [[-4, -62, 0.78], [-2, -54, 0.6], [-8, -68, 0.6], [-10, -58, 0.6], [2, -66, 0.45]];
/** mancha de clima pintada sobre o globo: discos sobrepostos com contorno de tinta por baixo; `k(i)` = escala de cada disco */
const Mancha: React.FC<{ reg: Regiao; v: Vista; cor: string | ((i: number) => string); k?: (i: number) => number; dLat?: number; dLon?: number; faixas?: string; borda?: string }> = ({ reg, v, cor, k = () => 1, dLat = 0, dLon = 0, faixas, borda = N.tinta }) => (
  <group>
    {reg.map(([la, lo, r], i) => (k(i) > 0.01 ? <Chapa key={`b${i}`} lat={la + dLat} lon={lo + dLon} v={v} cor={borda} sx={(r + 0.07) * k(i)} alt={1.004} /> : null))}
    {reg.map(([la, lo, r], i) => (k(i) > 0.01 ? <Chapa key={`f${i}`} lat={la + dLat} lon={lo + dLon} v={v} cor={typeof cor === "string" ? cor : cor(i)} sx={r * k(i)} alt={1.007 + i * 0.0005} /> : null))}
    {faixas ? reg.flatMap(([la, lo, r], i) => (k(i) > 0.9 ? [-0.3, 0.05, 0.36].map((d, j) => <Chapa key={`d${i}${j}`} lat={la + dLat + d * r * 9} lon={lo + dLon + (j - 1) * 1.5} v={v} cor={faixas} sx={r * 0.55} sy={0.035} alt={1.011} geo={G.quad} rot={0.25 - j * 0.2} />) : [])) : null}
  </group>
);
const ESTRELAS = Array.from({ length: 40 }, (_, k) => [(k * 211) % 1080, (k * 367) % 1920, 2 + (k % 3)] as [number, number, number]);
const Ceu: React.FC<{ desloca?: number }> = ({ desloca = 0 }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {ESTRELAS.map(([x, y, r], k) => <circle key={k} cx={(x + desloca * (1 + (k % 3)) + 1080) % 1080} cy={y} r={r} fill={N.tintaL} opacity={0.35} />)}
    <ellipse cx={540} cy={880} rx={500} ry={150} fill="none" stroke={N.tintaL} strokeWidth={3} strokeDasharray="14 18" opacity={0.3} />
  </svg>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;
const Letra: React.FC<{ x: number; y: number; tam: number; children: React.ReactNode; cor?: string; borda?: string }> = ({ x, y, tam, children, cor = N.papelL, borda = N.tinta }) => (
  <text x={x} y={y} fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={tam} fill={cor} textAnchor="middle" stroke={borda} strokeWidth={tam * 0.16} paintOrder="stroke fill" strokeLinejoin="round">{children}</text>
);
/** câmera: o centro do globo fica sempre no mesmo ponto do quadro (540, 880) */
const camGlobo = (dist: number, giro = 0, elev = 0.04, e = 0): Cam => camOrbita({ centro: [0, 0, 0], dist, giro, elev, fov: fovP(30, e), deslocPx: [0, -80] });
const Terra: React.FC<{ cam: Cam; v: Vista; luz?: Vec3; children?: React.ReactNode; sobre?: React.ReactNode; ceu?: number; fundo?: string }> = ({ cam, v, luz = [-0.5, 0.5, 0.7], children, sobre, ceu = 0, fundo = N.papel }) => (
  <CenaEspaco nanquim cam={cam} estrelas={0} fundo={fundo} direcaoLuz={luz} fundo2D={<Ceu desloca={ceu} />} camada2D={sobre}>
    <GloboNanquim raio={R} lat={v.lat} lon={v.lon} />
    {children}
  </CenaEspaco>
);
const D0 = 54;
/** as duas manchas "de sempre" (Amazônia verde, Saara areia) ou trocadas */
const Manchas: React.FC<{ v: Vista; trocadas?: boolean }> = ({ v, trocadas }) => (<><Mancha reg={AMAZONIA} v={v} cor={trocadas ? MARROM : VERDE} faixas={trocadas ? N.ocreS : undefined} /><Mancha reg={SAARA} v={v} cor={trocadas ? VERDE : AREIA} faixas={trocadas ? undefined : N.ocreS} /></>);

export const P01: React.FC = () => {
  const t = useT(), v = { lat: LAT0, lon: giroAbertura(t) }, e = punch(t, M.outro, 0.5), tranco = Math.max(0, 1 - Math.abs(t - M.outro) / 0.12) * 0.02;
  return (<Terra cam={camGlobo(D0 - 3 * (t / PLANOS.p02), 0.06 * t + tranco, 0.04, e)} v={v} ceu={t * 14}><Manchas v={v} /></Terra>);
};
/** arco da seta de rotação em volta do equador (2D na frente do globo) */
const arco = (ao: boolean): Pt[] => { const pts = Array.from({ length: 15 }, (_, k) => { const a = ((200 - k * (220 / 14)) * Math.PI) / 180; return [540 + Math.cos(a) * 420, 900 - Math.sin(a) * 130] as Pt; }); return ao ? pts.reverse() : pts; };
const Seta: React.FC<{ ao: boolean; k: number; cor?: string }> = ({ ao, k, cor = N.ocre }) => {
  const pts = arco(ao), fim = pts[pts.length - 1], ant = pts[pts.length - 2], a = Math.atan2(fim[1] - ant[1], fim[0] - ant[0]);
  const ponta = (da: number): Pt => [fim[0] - Math.cos(a + da) * 80, fim[1] - Math.sin(a + da) * 80];
  return k <= 0 ? null : (<g><Traco pts={pts} w={34} seed={`seta${ao}`} progresso={k} /><Traco pts={pts} w={20} seed={`seta${ao}`} cor={cor} progresso={k} />{k >= 0.98 ? <><Traco pts={[ponta(0.55), fim, ponta(-0.55)]} w={34} seed="pontaS" suave={false} /><Traco pts={[ponta(0.55), fim, ponta(-0.55)]} w={20} seed="pontaS" cor={cor} suave={false} /></> : null}</g>);
};
export const P02: React.FC = () => {
  const t = useT(), v = { lat: LAT0, lon: giroAbertura(t) }, e = punch(t, M.inverte, 0.5), apaga = rampa(t, M.para, M.para + 0.28), volta = rampa(t, M.inverte, M.inverte + 0.2, EASE_OUT_EXPO);
  return (<Terra cam={camGlobo(D0 - 3 - 2 * rampa(t, PLANOS.p02, PLANOS.p03, (x) => x), 0.12 - 0.1 * rampa(t, PLANOS.p02, PLANOS.p03, (x) => x), 0.04, e)} v={v} ceu={t * 14} sobre={<Svg><g opacity={t < M.para ? 1 : 0.45 * (1 - apaga)}><Seta ao={false} k={1 - apaga} cor={N.papelS} /></g><Seta ao k={volta} /></Svg>}><Manchas v={v} /></Terra>);
};
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, (x) => x), sobe = rampa(t, PLANOS.p03, M.oeste + 0.2, Easing.out(Easing.quad)), e = punch(t, M.oeste, 0.5), recua = rampa(t, M.menos, M.menos + 0.3, EASE_OUT_EXPO);
  const v = { lat: LAT0, lon: giroAbertura(t) }, sx = 118 + 30 * sobe, sy = 1330 - 760 * sobe, r = 84 * (1 + 0.12 * e) * (1 - 0.35 * recua);
  return (
    <Terra cam={camGlobo(D0 + 2 - 2 * k, -0.1 + 0.12 * k, 0.04, e)} v={v} luz={[-1, -0.55 + 1.15 * sobe, 0.32]} ceu={t * 14} sobre={<Svg>
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.6; return <Traco key={i} pts={[[sx + Math.cos(a) * (r + 16), sy + Math.sin(a) * (r + 16)], [sx + Math.cos(a) * (r + 54), sy + Math.sin(a) * (r + 54)]]} w={10} seed={`rs${i}`} cor={N.ocreS} />; })}
      <circle cx={sx} cy={sy} r={r} fill={N.ocre} stroke={N.tinta} strokeWidth={9} /><circle cx={sx - r * 0.2} cy={sy - r * 0.2} r={r * 0.5} fill={N.ocreL} />
      <Letra x={86} y={1470} tam={96}>O</Letra><Letra x={994} y={1470} tam={96} cor={N.papelS}>L</Letra>
      <Traco pts={[[150, 1440], [540, 1452], [930, 1440]]} w={8} seed="horiz" cor={N.tintaL} opacidade={0.6} />
    </Svg>}><Manchas v={v} /></Terra>
  );
};
// ---------- o modelo de clima: o globo vira grade de células ----------
const CELULAS = (() => { const out: { lat: number; lon: number; ord: number }[] = []; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let la = -75; la <= 75; la += 15) for (let lo = -180; lo < 180; lo += 15) out.push({ lat: la, lon: lo, ord: r() }); return out; })();
const corClima = (lat: number, fase: number) => { const a = Math.abs(lat); return a > 55 ? (fase > 0.5 ? N.petroleoL : N.petroleo) : a > 25 ? (fase > 0.6 ? N.papelL : "#C9A877") : fase > 0.4 ? N.ocre : N.ocreL; };
const Grade: React.FC<{ v: Vista; entra: number; acesas: number; clima: number; t: number }> = ({ v, entra, acesas, clima, t }) => (
  <group>{CELULAS.map((c, i) => {
    const k = c01(entra * 1.6 - c.ord * 0.6), lig = c.ord < acesas, h = 15 * (Math.PI / 180) * R * 0.86, w = h * Math.cos((c.lat * Math.PI) / 180);
    const cor = clima > 0 ? corClima(c.lat, (Math.sin(c.lon * 0.07 + c.lat * 0.11 + t * 3 * clima) + 1) / 2) : lig ? N.ocre : N.papelL;
    return k > 0.02 ? <Chapa key={i} lat={c.lat} lon={c.lon + 7.5} v={v} cor={cor} sx={w * k} sy={h * k} alt={1.012} geo={G.quad} op={lig || clima > 0 ? 0.96 : 0.8} /> : null;
  })}</group>
);
export const P04: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p04, PLANOS.p05, (x) => x), e = punch(t, M.modelo, 0.5), v = { lat: 14, lon: -30 + 26 * k };
  return (<Terra cam={camGlobo(D0 - 2 - 4 * k, 0.14 - 0.2 * k, 0.1, e)} v={v} ceu={t * 10}><Grade v={v} t={t} entra={rampa(t, PLANOS.p04, M.cientistas + 0.35)} acesas={rampa(t, M.planeta - 0.4, M.modelo, (x) => x)} clima={t >= M.modelo ? 0.5 : 0} /></Terra>);
};
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, (x) => x), e = punch(t, M.simulados, 0.6), v = { lat: 14, lon: -4 + 260 * rampa(t, PLANOS.p05, M.simulados + 0.2, Easing.out(Easing.quad)) + 8 * k };
  return (<Terra cam={camGlobo(D0 - 4 + 3 * k, -0.06, 0.1, e)} v={v} ceu={t * 60}><Grade v={v} t={t} entra={1} acesas={1} clima={t < M.simulados ? 3 : 0.4} /></Terra>);
};
// ---------- vento e nuvens (L6) ----------
const ANEIS: [number, number][] = [[52, 1], [22, -1], [-22, -1], [-52, 1]];
const Seta3D: React.FC<{ lat: number; lon: number; v: Vista; dir: number; e?: number }> = ({ lat, lon, v, dir, e = 1 }) => {
  const b = base(lat, lon, v, 1.03), giro = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), dir > 0 ? -Math.PI / 2 : Math.PI / 2), q = b.q.clone().multiply(giro);
  return (<group position={b.p} quaternion={q} scale={e}><mesh geometry={G.cone} position={[0, 0.32, 0]} scale={[0.24, 0.5, 0.06]}><meshBasicMaterial color={N.ocre} /></mesh><mesh geometry={G.quad} position={[0, -0.2, 0]} scale={[0.14, 0.6, 1]}><meshBasicMaterial color={N.ocre} /></mesh><mesh geometry={G.quad} position={[0, 0, -0.01]} scale={[0.34, 1.26, 1]}><meshBasicMaterial color={N.tinta} /></mesh></group>);
};
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, (x) => x), vira = rampa(t, M.troca - 0.1, M.troca + 0.25), sentido = 1 - 2 * vira, s = t < M.troca ? (t - PLANOS.p06) * 26 : (M.troca - PLANOS.p06) * 26 - (t - M.troca) * 30 * rampa(t, M.troca, M.troca + 0.4);
  const v = { lat: 12, lon: -40 + 14 * k }, arr = rampa(t, M.chuva - 0.3, PLANOS.p07) * 40;
  return (
    <Terra cam={camGlobo(D0 - 5 - 2 * k, 0.1 - 0.16 * k, 0.08, punch(t, M.troca, 0.4))} v={v} ceu={t * 10}>
      {ANEIS.flatMap(([lat, d], a) => Array.from({ length: 12 }, (_, i) => <Seta3D key={`${a}-${i}`} lat={lat} lon={i * 30 + d * s} v={v} dir={d * sentido} e={Math.max(0.2, Math.abs(sentido)) * rampa(t, PLANOS.p06, M.vento + 0.2, EASE_OUT_EXPO)} />))}
      {Array.from({ length: 16 }, (_, i) => { const lat = [38, 30, 8, -6, -34, 44, -40, 14][i % 8], lon = i * 47 - s * 0.5 * (lat > 30 || lat < -30 ? 1 : -1) - arr * (i % 2 ? 1 : 0.6), b = base(lat, lon, v, 1.07); return <mesh key={i} geometry={G.nuvem} position={b.p} quaternion={b.q} scale={[0.62 + (i % 3) * 0.14, 0.34, 0.16]}><meshBasicMaterial color={i % 4 === 0 ? N.papelS : N.papelL} /></mesh>; })}
    </Terra>
  );
};
// ---------- as correntes (L7–L8) ----------
type Caminho = [number, number][];
const ATLANTICO: Caminho = [[26, -80], [33, -74], [39, -64], [44, -50], [50, -34], [56, -20], [62, -8], [67, 4]];
const PACIFICO: Caminho = [[28, 136], [34, 146], [39, 158], [44, 172], [49, -174], [54, -160], [58, -146]];
const noCaminho = (c: Caminho, u: number): [number, number] => { const s = c01(u) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(s)), q = s - i; let dl = c[i + 1][1] - c[i][1]; if (dl < -180) dl += 360; if (dl > 180) dl -= 360; return [mix(c[i][0], c[i + 1][0], q), c[i][1] + dl * q]; };
const Corrente: React.FC<{ c: Caminho; v: Vista; t: number; viva: (u: number) => number }> = ({ c, v, t, viva }) => (
  <group>
    {Array.from({ length: 34 }, (_, i) => { const [la, lo] = noCaminho(c, i / 33), b = base(la, lo, v, 1.008); return <mesh key={`l${i}`} geometry={G.disco} position={b.p} quaternion={b.q} scale={0.085}><meshBasicMaterial color={N.tintaL} /></mesh>; })}
    {Array.from({ length: 13 }, (_, i) => { const u = (i / 13 + t * 0.34) % 1, k = viva(u); if (k <= 0.02) return null; const [la, lo] = noCaminho(c, u), b = base(la, lo, v, 1.02); return <group key={`c${i}`} position={b.p} quaternion={b.q} scale={k}><mesh geometry={G.disco} scale={0.3}><meshBasicMaterial color={N.tinta} /></mesh><mesh geometry={G.disco} position={[0, 0, 0.01]} scale={0.22}><meshBasicMaterial color={N.ocre} /></mesh></group>; })}
  </group>
);
export const P07: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p07, PLANOS.p08, (x) => x), some = rampa(t, M.some, M.some + 0.4), v = { lat: 44, lon: -40 + 6 * k };
  return (<Terra cam={camGlobo(40 - 3 * k, 0.1 - 0.18 * k, 0.06, punch(t, M.some, 0.3))} v={v} ceu={t * 10}><Corrente c={ATLANTICO} v={v} t={t} viva={(u) => c01((1 - some * 1.4) + (1 - u) * 0.4 - 0.0) * (some >= 1 ? 0 : 1)} /></Terra>);
};
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, (x) => x), gira = rampa(t, PLANOS.p08 + 0.05, M.mundo8 + 0.25, Easing.inOut(Easing.cubic)), acende = rampa(t, M.pacifico - 0.05, M.pacifico + 0.35), e = punch(t, M.pacifico, 0.5);
  const v = { lat: 44, lon: -34 - 138 * gira };
  return (<Terra cam={camGlobo(40 - 2 * k, -0.08 + 0.14 * k, 0.06, e)} v={v} ceu={t * 10 + gira * 400}><Corrente c={ATLANTICO} v={v} t={t} viva={() => 0} /><Corrente c={PACIFICO} v={v} t={t} viva={(u) => (u < acende * 1.2 ? 1 : 0)} /></Terra>);
};
// ---------- as manchas de clima (L9–L15) ----------
const entra = (t: number, em: number) => (i: number) => rampa(t, em + i * 0.05, em + i * 0.05 + 0.14, EASE_OUT_EXPO);
export const P09: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p09, PLANOS.p10, (x) => x), v = { lat: 50, lon: 6 - 4 * k }, cam = camGlobo(30 - 4 * rampa(t, PLANOS.p09, M.europa + 0.3, EASE_OUT_EXPO) - 1.5 * k, 0.08 - 0.12 * k, 0.05, punch(t, M.congela, 0.5)), p = projetar(cam, pontoGlobo(50, 3, R, v.lat, v.lon));
  return (
    <Terra cam={cam} v={v} ceu={t * 10} sobre={t >= M.congela ? <Svg>{[[-190, -150], [170, -190], [230, 60], [-230, 110], [40, 230]].map(([dx, dy], i) => { const q = rampa(t, M.congela + i * 0.05, M.congela + i * 0.05 + 0.2, EASE_OUT_EXPO); return q > 0 ? <g key={i} transform={`translate(${p.x + dx} ${p.y + dy}) scale(${q})`}>{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><Traco pts={[[-36, 0], [36, 0]]} w={9} seed={`gl${i}${a}`} cor={N.papelL} /></g>)}</g> : null; })}</Svg> : null}>
      <Mancha reg={EUROPA_O} v={v} cor={N.petroleoS} k={entra(t, M.congela)} borda={N.tintaS} />
    </Terra>
  );
};
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, (x) => x), v = { lat: 58, lon: 96 + 8 * k }, q = entra(t, M.esquenta);
  return (<Terra cam={camGlobo(32 - 2.5 * k, -0.08 + 0.14 * k, 0.05, punch(t, M.esquenta, 0.5))} v={v} ceu={t * 10}><Mancha reg={SIBERIA} v={v} cor={(i) => (q(i) > 0.5 ? (i % 2 ? N.ferrugemL : N.ocre) : i % 2 ? N.petroleo : N.petroleoL)} k={(i) => 1 + 0.12 * Math.sin(c01(q(i)) * Math.PI)} /></Terra>);
};
const chuva = (cx: number, cy: number, t: number, k: number) => Array.from({ length: 26 }, (_, i) => { const x = cx - 300 + ((i * 97) % 600), y = cy - 260 + ((t * 900 + i * 71) % 520); return <Traco key={i} pts={[[x, y], [x - 22, y + 70]]} w={8} seed={`ch${i}`} cor={N.petroleoL} opacidade={0.9 * k} />; });
export const P11: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p11, PLANOS.p12, (x) => x), v = { lat: 22, lon: 6 + 5 * k }, cam = camGlobo(32 - 2 * k, 0.06 - 0.12 * k, 0.05, punch(t, M.saara, 0.5)), p = projetar(cam, pontoGlobo(22, 10, R, v.lat, v.lon)), vem = rampa(t, PLANOS.p11, M.chover + 0.3, Easing.out(Easing.cubic));
  return (
    <Terra cam={cam} v={v} ceu={t * 10} sobre={<Svg>{chuva(p.x, p.y + 40, t, rampa(t, M.chover - 0.1, M.chover + 0.2))}</Svg>}>
      <Mancha reg={SAARA} v={v} cor={AREIA} faixas={N.ocreS} />
      {Array.from({ length: 9 }, (_, i) => { const b = base(27 - (i % 3) * 6, -42 + 46 * vem + i * 5.5, v, 1.08); return <mesh key={i} geometry={G.nuvem} position={b.p} quaternion={b.q} scale={[0.85 + (i % 3) * 0.16, 0.5, 0.2]}><meshBasicMaterial color={i % 2 ? "#8E7B5E" : N.tintaL} /></mesh>; })}
    </Terra>
  );
};
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, (x) => x), v = { lat: 22, lon: 12 - 4 * k }, avanca = rampa(t, M.deserto, M.verde + 0.1, (x) => x);
  const verde = (i: number) => rampa(avanca, (30 - SAARA[i][1]) / 46 - 0.12, (30 - SAARA[i][1]) / 46 + 0.14, EASE_OUT_EXPO); // de leste (lon 30) a oeste
  return (
    <Terra cam={camGlobo(25 - 2.5 * k, -0.1 + 0.16 * k, 0.12, punch(t, M.verde, 0.6))} v={v} ceu={t * 10}>
      <Mancha reg={SAARA} v={v} cor={AREIA} faixas={N.ocreS} />
      <Mancha reg={SAARA.map(([a, b, r]) => [a, b, r * 0.98] as [number, number, number])} v={v} cor={(i) => (i % 2 ? VERDE : VERDE_L)} k={verde} borda={VERDE} />
      {SAARA.flatMap(([la, lo, r], i) => (verde(i) > 0.9 ? [0, 1, 2, 3].map((j) => <Chapa key={`${i}${j}`} lat={la + (j - 1.5) * r * 3} lon={lo + ((j * 7) % 5 - 2) * r * 2.4} v={v} cor={"#5E7F1E"} sx={0.09} alt={1.014} />) : []))}
    </Terra>
  );
};
export const P13: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p13, PLANOS.p14, (x) => x), v = { lat: -5, lon: -58 - 4 * k }, q = entra(t, M.vira);
  return (
    <Terra cam={camGlobo(27 - 2.5 * k, 0.1 - 0.16 * k, 0.04, punch(t, M.areia, 0.6))} v={v} ceu={t * 10}>
      <Mancha reg={AMAZONIA} v={v} cor={(i) => (q(i) > 0.5 ? MARROM : i % 2 ? VERDE : VERDE_L)} faixas={t >= M.areia ? N.ocreS : undefined} k={(i) => 1 + 0.1 * Math.sin(c01(q(i)) * Math.PI)} />
    </Terra>
  );
};
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, (x) => x), d = rampa(t, M.trocam - 0.05, M.lugar + 0.12, Easing.inOut(Easing.cubic)), v = { lat: LAT0, lon: LON0 - 2 + 4 * k }, dLat = 27 * d, dLon = 71 * d;
  return (
    <Terra cam={camGlobo(D0 - 8 - 2 * k, -0.06 + 0.1 * k, 0.04, punch(t, M.lugar, 0.4))} v={v} ceu={t * 10}>
      <Mancha reg={SAARA} v={v} cor={AREIA} faixas={N.ocreS} dLat={-dLat} dLon={-dLon} />
      <Mancha reg={AMAZONIA} v={v} cor={VERDE} dLat={dLat + Math.sin(d * Math.PI) * 10} dLon={dLon} />
    </Terra>
  );
};
export const P15: React.FC = () => {
  const t = useT(), fim = DURACAO / FPS, k = rampa(t, PLANOS.p15, fim, Easing.out(Easing.quad)), v = { lat: LAT0, lon: LON0 - 16 * (1 - k) };
  return (<Terra cam={camGlobo(D0 - 3 * (1 - k), 0, 0.04)} v={v} ceu={t * 14}><Manchas v={v} trocadas /></Terra>);
};
/** capa: o globo com a seta ao contrário e o Sol do lado errado */
export const CenaCapa: React.FC = () => {
  const v = { lat: LAT0, lon: LON0 };
  return (<Terra cam={camGlobo(D0 - 6, 0.06)} v={v} luz={[-1, 0.3, 0.35]} sobre={<Svg><Seta ao k={1} /><circle cx={130} cy={520} r={90} fill={N.ocre} stroke={N.tinta} strokeWidth={9} /><circle cx={112} cy={502} r={44} fill={N.ocreL} /></Svg>}><Manchas v={v} trocadas /></Terra>);
};
void fimDoPlano;
