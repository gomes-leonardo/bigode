// Planos do Short "chuva": um por fala (P01..P16) + a constante (a montanha com a MARCA DE NÍVEL na base). A câmera 3D
// orbita sempre em volta do pé da montanha, que cai no ponto fixo (540, 1080) da tela: a marca é desenhada ali, por
// cima de tudo, e NUNCA se mexe; a montanha encolhe. Cor reservada: azul-petróleo = água (mar, chuva, enxurrada e as
// setas do ciclo da água). Céu, pedra, cidade e textos em cinza e branco. Sem personagem.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, GloboNanquim, MarNanquim, NANQUIM as N, Solido, Traco, camOrbita, matContorno, type Cam } from "../../kit";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { DURACAO, FPS, M, PLANOS, ano, chuva, ciclos, erosao, marcaAcesa } from "./tempo";

const useT = () => useCurrentFrame() / FPS;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => e(c01((t - a) / (b - a)));
const punch = (t: number, em: number, fica = 0.35) => (t < em ? 0 : t < em + 4 / FPS ? EASE_OUT_EXPO((t - em) / (4 / FPS)) : 1 - (1 - fica) * rampa(t, em + 4 / FPS, em + 0.6));
const pulso = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
const fovP = (fov: number, e: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 0.12 * e)) * 180) / Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const sst = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const linear = (x: number) => x;

export const MX = 540, MY = 1080; // o pé da montanha / a marca de nível: ponto fixo da tela
export const PETRO = N.petroleo, PETRO_S = N.petroleoS, PETRO_L = N.petroleoL;
export const TINTA = "#232326", BRANCO = "#F4F4EF";
const CEU = "#A8AAAB", CEU_C = "#B4B6B6", ROCHA = "#B0B1AE", ROCHA_S = "#55565A", NUVEM = "#DADBD8", NUVEM_E = "#77797C", ASFALTO = "#646567", CALCADA = "#9C9D9B";

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>;
const poli = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";
const linha = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");

// ---------- a montanha: campo de alturas que vai de pico (k = 0) a morro baixo (k = 1) ----------
const RM = 4.2, HM = 4.8, ZM = -4.5;
export const altura = (x: number, z: number, k: number) => {
  const r = Math.hypot(x, z) / RM, a = Math.atan2(x, z), s = Math.max(0, 1 - r);
  const pico = HM * s ** 1.2 * (1 + 0.24 * Math.sin(5 * a + 1.1) * r + 0.12 * Math.sin(11 * a + 0.4) * r);
  const morro = 0.95 * Math.cos((Math.min(1, r) * Math.PI) / 2) ** 1.4;
  return pico + (morro - pico) * k - 0.3 * sst(0.86, 1.12, r);
};
const NR = 11, NS = 28;
const geoMontanha = (k: number) => {
  const v: number[][] = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j < NS; j++) {
    const r = ((i + (i > 0 && i < NR ? (hash(i, j) - 0.5) * 0.5 : 0)) / NR) * 1.12, a = ((j + (i % 2) * 0.5 + (hash(j, i + 40) - 0.5) * 0.4) / NS) * Math.PI * 2, x = RM * r * Math.sin(a), z = RM * r * Math.cos(a);
    v.push([x, altura(x, z, k) + (hash(i + 7, j + 3) - 0.5) * 0.5 * (1 - k) * Math.min(1, r * 3) * Math.max(0, 1 - r), z]);
  }
  const idx: number[] = [];
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = (i + 1) * NS + j, c = (i + 1) * NS + ((j + 1) % NS), d = i * NS + ((j + 1) % NS); idx.push(a, b, c, a, c, d); }
  const liso = new THREE.BufferGeometry(); liso.setAttribute("position", new THREE.Float32BufferAttribute(v.flat(), 3)); liso.setIndex(idx); liso.computeVertexNormals();
  const facet = liso.toNonIndexed(); facet.computeVertexNormals();
  return { liso, facet };
};
const Montanha: React.FC<{ k: number }> = ({ k }) => {
  const q = Math.round(k * 300);
  const g = React.useMemo(() => geoMontanha(q / 300), [q]);
  const casca = React.useMemo(() => matContorno(0.07, false, TINTA), []);
  React.useEffect(() => () => { g.liso.dispose(); g.facet.dispose(); }, [g]);
  return (<group position={[0, 0, ZM]}><Solido geo={g.facet} cor={ROCHA} lado={THREE.DoubleSide} sombra={false} /><mesh geometry={g.liso} material={casca} /></group>);
};
/** ponto da superfície da montanha (coordenadas do mundo): phi = 0 é a face virada para a câmera */
const sup = (phi: number, r: number, k: number, dy = 0.06): Vec3 => { const x = RM * r * Math.sin(phi), z = RM * r * Math.cos(phi); return [x, altura(x, z, k) + dy, ZM + z]; };

// ---------- câmera: o pé da montanha (origem do mundo) cai sempre em (MX, MY) ----------
const camM = (o: { dist: number; giro?: number; elev?: number; e?: number }): Cam => camOrbita({ centro: [0, 0, 0], dist: o.dist, giro: o.giro ?? 0, elev: o.elev ?? 0.08, fov: fovP(30, o.e ?? 0), deslocPx: [0, MY - 960] });
const projetor = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? 30, 1080 / 1920, 0.1, 4000);
  c.position.set(...cam.pos); c.up.set(0, 1, 0); c.lookAt(...cam.alvo); c.updateProjectionMatrix(); c.updateMatrixWorld();
  return (p: Vec3): Pt => { const v = new THREE.Vector3(...p).project(c); return [(v.x * 0.5 + 0.5) * 1080, (1 - (v.y * 0.5 + 0.5)) * 1920]; };
};
/** px por unidade do mundo no pé da montanha */
const ppuDe = (dist: number, e = 0) => 960 / (Math.tan((fovP(30, e) * Math.PI) / 360) * dist);

// ---------- chuva e respingos (2D, azul-petróleo) ----------
const GOTAS = Array.from({ length: 260 }, (_, i) => ({ a: hash(i, 1), b: hash(i, 2), c: hash(i, 3) }));
const Chuva: React.FC<{ t: number; k: number; inc?: number }> = ({ t, k, inc = 0.1 }) => (k <= 0.01 ? null : (
  <Svg>{GOTAS.slice(0, Math.min(GOTAS.length, Math.round(170 * k))).map((g, i) => { const v = 2300 + 900 * g.b, y = ((((g.c * 2400 + t * v) % 2400) + 2400) % 2400) - 240, x = g.a * 1500 - 220 + y * inc, L = 70 + 70 * g.b; return <line key={i} x1={x} y1={y} x2={x + L * inc} y2={y + L} stroke={i % 3 ? PETRO : PETRO_L} strokeWidth={4 + 3 * g.b} strokeLinecap="round" opacity={0.86} />; })}</Svg>
));
const Respingos: React.FC<{ t: number; k: number; y0?: number; y1?: number; esc?: number }> = ({ t, k, y0 = 1135, y1 = 1900, esc = 1 }) => (k <= 0.01 ? null : (
  <Svg>{Array.from({ length: Math.round(30 * k) }, (_, i) => {
    const per = 0.42 + 0.2 * hash(i, 7), u = t / per + hash(i, 8), n = Math.floor(u), q = u - n, f = hash(i, n * 3 + 2), px = hash(i, n * 3 + 1) * 1080, py = y0 + (y1 - y0) * f ** 1.3, s = (0.45 + 1.3 * f) * esc, rx = s * (16 + 60 * q), sobe = q < 0.4 ? Math.sin((q / 0.4) * Math.PI) : 0;
    return (<g key={i}><ellipse cx={px} cy={py} rx={rx} ry={rx * 0.28} fill="none" stroke={PETRO_L} strokeWidth={Math.max(1, s * 7 * (1 - q))} />{sobe > 0.05 ? <path d={`M${px - s * 12} ${py} L${px - s * 24} ${py - s * 44 * sobe} M${px} ${py} L${px} ${py - s * 64 * sobe} M${px + s * 12} ${py} L${px + s * 24} ${py - s * 44 * sobe}`} stroke={PETRO_L} strokeWidth={s * 6} strokeLinecap="round" fill="none" /> : null}</g>);
  })}</Svg>
));

// ---------- nuvens (2D, cinza) ----------
const BOLHAS: [number, number, number][] = [[-170, 14, 66], [-84, -26, 92], [24, -44, 106], [128, -14, 84], [204, 18, 58], [26, 30, 96], [-92, 34, 72]];
const Nuvem: React.FC<{ x: number; y: number; s?: number; sy?: number; op?: number; cor?: string; fina?: number }> = ({ x, y, s = 1, sy = 1, op = 1, cor = NUVEM, fina = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * sy})`} opacity={op}>
    {BOLHAS.map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r * (1 - 0.3 * fina) + 9 * (1 - fina)} fill={TINTA} />)}
    {BOLHAS.map(([bx, by, r], i) => <circle key={`f${i}`} cx={bx} cy={by} r={r * (1 - 0.3 * fina)} fill={cor} />)}
    {fina < 0.5 ? [-110, -30, 60, 140].map((hx, i) => <line key={`h${i}`} x1={hx} y1={30} x2={hx - 26} y2={78} stroke={TINTA} strokeWidth={5} opacity={0.3} />) : null}
  </g>
);
/** o teto de nuvens de tempestade no alto do quadro; `fecha` desce o teto */
const NuvensTopo: React.FC<{ t: number; fecha?: number }> = ({ t, fecha = 0 }) => (
  <Svg>{[[40, 150, 1.5], [330, 96, 1.7], [640, 130, 1.6], [930, 110, 1.6], [200, 30, 1.9], [800, 20, 1.9]].map(([x, y, s], i) => <Nuvem key={i} x={x + Math.sin(t * 0.7 + i) * 14} y={y + 130 * fecha * (0.6 + 0.4 * hash(i, 5))} s={s} cor={i % 2 ? NUVEM_E : "#8C8E90"} />)}</Svg>
);
/** nuvens correndo de lado (time-lapse) atrás da montanha */
const NuvensCorrendo: React.FC<{ t: number; v?: number }> = ({ t, v = 1500 }) => (
  <Svg>
    {Array.from({ length: 7 }, (_, i) => { const x = ((i * 290 + t * v * (0.7 + 0.3 * hash(i, 9))) % 1800) - 360; return <Nuvem key={i} x={x} y={380 + ((i * 131) % 420)} s={0.8 + 0.5 * hash(i, 4)} sy={0.7} cor={i % 2 ? NUVEM : "#C3C5C4"} op={0.92} />; })}
    {Array.from({ length: 10 }, (_, i) => { const x = ((i * 190 + t * v * 1.6) % 1700) - 300, y = 350 + ((i * 97) % 600); return <line key={`l${i}`} x1={x} y1={y} x2={x + 240} y2={y} stroke={BRANCO} strokeWidth={6} opacity={0.5} />; })}
  </Svg>
);

// ---------- a constante por cima de tudo: a marca de nível em (MX, MY) ----------
export const Marca: React.FC<{ tFixo?: number }> = ({ tFixo }) => {
  const tv = useT(), t = tFixo ?? tv, ac = marcaAcesa(t), bate = Math.max(pulso(t, M.nao9, 0.5), pulso(t, M.mar15, 0.5), pulso(t, M.entao, 0.4)), raio = 96 + 10 * Math.sin(t * 5) + 60 * bate;
  return (
    <Svg>
      <defs><radialGradient id="haloMarca"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.85} /><stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0.3} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={MX} cy={MY} rx={raio * 1.7} ry={raio} fill="url(#haloMarca)" opacity={ac >= 1 ? 1 : 0.35} />
      {ac >= 1 ? Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + 0.3, r0 = 118 + 8 * Math.sin(t * 6 + i), r1 = r0 + 34 + 40 * bate; return <line key={i} x1={MX + Math.cos(a) * r0 * 1.25} y1={MY + Math.sin(a) * r0 * 0.8} x2={MX + Math.cos(a) * r1 * 1.25} y2={MY + Math.sin(a) * r1 * 0.8} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />; }) : null}
      <path d={`M${MX - 11} ${MY - 150} H${MX + 11} V${MY + 46} H${MX - 11} Z`} fill={BRANCO} stroke={TINTA} strokeWidth={6} />
      {[-130, -104, -78, -52, -26].map((dy) => <line key={dy} x1={MX - 11} y1={MY + dy} x2={MX + 3} y2={MY + dy} stroke={TINTA} strokeWidth={4} />)}
      <path d={`M${MX - 84} ${MY - 9} H${MX + 84} L${MX + 104} ${MY} L${MX + 84} ${MY + 9} H${MX - 84} L${MX - 104} ${MY} Z`} fill={ac >= 1 ? "#FFFFFF" : "#DADBD6"} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    </Svg>
  );
};
/** a linha de nível tracejada que sai da marca e cruza o quadro (k = 0..1) */
const LinhaNivel: React.FC<{ k: number }> = ({ k }) => (k <= 0.01 ? null : (
  <Svg>{[-1, 1].map((l) => <g key={l}><line x1={MX + l * 112} y1={MY} x2={MX + l * (112 + 400 * k)} y2={MY} stroke={TINTA} strokeWidth={14} strokeDasharray="34 22" /><line x1={MX + l * 112} y1={MY} x2={MX + l * (112 + 400 * k)} y2={MY} stroke="#FFFFFF" strokeWidth={7} strokeDasharray="34 22" /></g>)}</Svg>
));

// ---------- o mundo 3D: mar + montanha ----------
const Mundo: React.FC<{ cam: Cam; t: number; k?: number; ceu?: string; atras?: React.ReactNode; sobre?: React.ReactNode }> = ({ cam, t, k = 0, ceu = CEU, atras, sobre }) => (
  <CenaEspaco nanquim cam={cam} estrelas={0} fundo={ceu} direcaoLuz={[-0.5, 0.62, 0.7]} fundo2D={atras} camada2D={sobre}>
    <MarNanquim tempo={t} cam={cam.pos} />
    <Montanha k={k} />
  </CenaEspaco>
);
/** rachaduras fixas da pedra (em coordenadas da montanha, projetadas na tela) */
const RACHAS = Array.from({ length: 18 }, (_, i) => ({ phi: -1.15 + (i % 9) * 0.29 + (hash(i, 11) - 0.5) * 0.16, r: 0.2 + 0.62 * hash(i, 12), dphi: (hash(i, 13) - 0.5) * 0.3, dr: 0.07 + 0.1 * hash(i, 14) }));
const Rachas: React.FC<{ cam: Cam; k: number; ppu: number }> = ({ cam, k, ppu }) => {
  const pj = projetor(cam);
  return <Svg>{RACHAS.map((c, i) => <Traco key={i} pts={[pj(sup(c.phi, c.r, k)), pj(sup(c.phi + c.dphi * 0.5, c.r + c.dr * 0.55, k)), pj(sup(c.phi + c.dphi, c.r + c.dr, k))]} w={Math.max(2.5, ppu * 0.035)} seed={`ra${i}`} cor={ROCHA_S} opacidade={0.75 * (1 - 0.6 * k)} />)}</Svg>;
};
const Camadas: React.FC<{ t: number; forca?: number; inc?: number; resp?: number }> = ({ t, forca, inc, resp = 1 }) => { const k = forca ?? chuva(t); return (<><Respingos t={t} k={k * resp} /><Chuva t={t} k={k} inc={inc} /></>); };

// ---------- L1 e L16: o quadro do gancho (chuva batendo no mar, a montanha atrás, a marca acesa) ----------
export const P01: React.FC = () => {
  const t = useT(), k = rampa(t, 0, PLANOS.p02, linear), e = punch(t, M.para, 0.6), fecha = rampa(t, M.nao1 - 0.1, M.mais + 0.2, Easing.out(Easing.quad)), aperta = rampa(t, M.chover - 0.05, M.chover + 0.2);
  const cam = camM({ dist: 32 - 2.4 * k, elev: 0.035, e });
  return (<Mundo cam={cam} t={t} sobre={<><Rachas cam={cam} k={0} ppu={ppuDe(32)} /><NuvensTopo t={t} fecha={fecha} /><Respingos t={t} k={0.9 + 0.5 * aperta} esc={1.5} /><Chuva t={t} k={0.8 + 0.3 * aperta} /></>} />);
};
export const P16: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p16, DURACAO / FPS - 1 / FPS, Easing.out(Easing.cubic));
  const cam = camM({ dist: 35 - 3 * k, giro: -0.1 * (1 - k), elev: 0.035 });
  const tl = t - (DURACAO - 1) / FPS; // o relógio do mar, da chuva e dos respingos chega a 0 no último quadro: o laço fecha no frame 0
  return (<Mundo cam={cam} t={tl} k={1} sobre={<><NuvensTopo t={tl} fecha={0.6 * (1 - k)} /><Respingos t={tl} k={0.9} esc={1.5} /><Chuva t={tl} k={0.8} /></>} />);
};

// ---------- L2: a rua vira rio (2D em perspectiva, à frente do mar; a montanha atrás) ----------
const VPY = 1112;
const yG = (d: number) => VPY + (1930 - VPY) * (1 - d) ** 2; // d: 0 = perto da câmera, 1 = no fundo
const wR = (d: number) => 26 + 350 * (1 - d) ** 2;           // meia largura da rua (px)
const pr = (lado: number, d: number, m = 1, v = 0): Pt => [MX + lado * wR(d) * m, yG(d) - v * wR(d) * 2.1];
const CASAS: [number, number][] = [[-0.22, 0.1], [0.13, 0.36], [0.39, 0.6]];
const Casa: React.FC<{ l: number; d1: number; d2: number; i: number; agua: number }> = ({ l, d1, d2, i, agua }) => {
  const f = (u: number, v: number) => pr(l, d1 + (d2 - d1) * u, 1.5, v), quad = (u0: number, u1: number, v0: number, v1: number) => poli([f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]);
  return (
    <g>
      <path d={poli([f(0, 0), f(1, 0), f(1, 1), [l < 0 ? -40 : 1120, f(1, 1)[1] - 30], [l < 0 ? -40 : 1120, 1940], f(0, 0)])} fill={["#8F9090", "#7F8082", "#9B9C9A"][i]} />
      <path d={quad(0, 1, 0, 1)} fill={["#C4C5C2", "#AEB0AE", "#D0D1CD"][i]} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
      <path d={quad(-0.03, 1.03, 1, 1.14)} fill={ROCHA_S} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <path d={quad(0.4, 0.6, 0, 0.46)} fill="#6B6C6E" stroke={TINTA} strokeWidth={5} /><path d={quad(0.1, 0.3, 0.5, 0.8)} fill={TINTA} opacity={0.75} /><path d={quad(0.7, 0.9, 0.5, 0.8)} fill={TINTA} opacity={0.75} />
      {agua > 0.01 ? <path d={quad(0, 1, 0, 0.3 * agua)} fill={PETRO_S} opacity={0.94} /> : null}
    </g>
  );
};
const Rua: React.FC<{ t: number }> = ({ t }) => {
  const frente = mix(0.74, -0.3, rampa(t, M.rua - 0.05, M.alagada + 0.25, Easing.inOut(Easing.quad))), larga = rampa(t, M.transbordando, M.transbordando + 0.5, EASE_OUT_EXPO), mw = 1 + 0.52 * larga, carro = rampa(t, M.rio, PLANOS.p03 + 0.2, Easing.out(Easing.quad)), dc = mix(0.82, 0.3, carro), sc = wR(dc) / 210;
  const borda: Pt[] = Array.from({ length: 9 }, (_, i) => { const u = i / 8, p0 = pr(-1, frente, mw), p1 = pr(1, frente, mw); return [mix(p1[0], p0[0], u), p0[1] + Math.sin(u * 9 + t * 7) * 10 * (1 + (1 - frente))] as Pt; });
  return (
    <Svg>
      <path d={`M-20 ${VPY} H1100 V1940 H-20 Z`} fill={CALCADA} /><Traco pts={[[-20, VPY], [540, VPY + 3], [1100, VPY]]} w={8} seed="horiz" cor={TINTA} />
      <path d={poli([pr(-1, 1), pr(1, 1), pr(1, -0.3), pr(-1, -0.3)])} fill={ASFALTO} />
      {[0.1, 0.3, 0.5, 0.68, 0.82].map((d, i) => <path key={i} d={poli([pr(-0.03, d), pr(0.03, d), pr(0.03, d - 0.07), pr(-0.03, d - 0.07)])} fill={BRANCO} opacity={0.8} />)}
      {[0.2, 0.45, 0.62].map((d, i) => <ellipse key={i} cx={pr(i % 2 ? 0.5 : -0.45, d)[0]} cy={yG(d)} rx={wR(d) * 0.3} ry={wR(d) * 0.07} fill={PETRO} />)}
      <path d={poli([pr(-1, 1, mw), pr(1, 1, mw), pr(1, frente, mw), ...borda, pr(-1, frente, mw)])} fill={PETRO} />
      {Array.from({ length: 16 }, (_, i) => { const m = -0.85 + (i % 8) * 0.24, d = 1 - (((t * 0.95 + hash(i, 21)) % 1) * (1 - frente)); return d > frente + 0.03 ? <path key={i} d={linha([pr(m, d, mw), pr(m, d - 0.05 * (1 - d) - 0.012, mw)])} stroke={PETRO_L} strokeWidth={Math.max(3, wR(d) * 0.03)} strokeLinecap="round" fill="none" /> : null; })}
      {[1, -1].map((l) => [pr(l, 1, 1.5), pr(l, 0.6, 1.5)]).map((p, i) => <Traco key={i} pts={p} w={6} seed={`mf${i}`} cor={TINTA} />)}
      {CASAS.slice().reverse().map(([d1, d2], j) => [-1, 1].map((l) => <Casa key={`${j}${l}`} l={l} d1={d1} d2={d2} i={2 - j} agua={larga} />))}
      {t >= M.rio ? (<g transform={`translate(${pr(0.2, dc)[0]} ${yG(dc) - 20 * sc}) rotate(${-8 + Math.sin(t * 5) * 6}) scale(${sc})`}>
        <path d="M-200 0 L-184 -70 L-100 -78 L-54 -148 L116 -148 L178 -78 L254 -62 L270 0 Z" fill="#DADBD6" stroke={TINTA} strokeWidth={9 / Math.max(0.3, sc)} strokeLinejoin="round" /><path d="M-38 -136 L100 -136 L150 -82 L-80 -82 Z" fill="#6B6C6E" stroke={TINTA} strokeWidth={6 / Math.max(0.3, sc)} />
        <path d="M-230 0 Q-110 -26 0 0 Q130 26 300 0 V40 H-230 Z" fill={PETRO} />
      </g>) : null}
    </Svg>
  );
};
export const P02: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p02, PLANOS.p03, linear), e = punch(t, M.alagada, 0.5), cam = camM({ dist: 32 - 2 * k, elev: 0.07, giro: 0.06 - 0.1 * k });
  return (
    <Mundo cam={cam} t={t} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(32)} /><NuvensTopo t={t} fecha={1} />
      <AbsoluteFill style={{ transformOrigin: `${MX}px ${VPY}px`, transform: `scale(${1 + 0.03 * k + 0.05 * e})` }}><Rua t={t} /></AbsoluteFill>
      <Camadas t={t} />
    </>} />
  );
};

// ---------- L3: a cidade engolida de baixo para cima (três fileiras de prédios, 2D) ----------
const FILAS = [
  { base: 1236, hMin: 60, hMax: 136, wMin: 54, wMax: 84, n: 15, cor: ["#A9ABAA", "#9C9E9E"], agua: "#3E7480" },
  { base: 1404, hMin: 150, hMax: 286, wMin: 92, wMax: 128, n: 10, cor: ["#BDBEBB", "#AFB1AF"], agua: PETRO },
  { base: 1660, hMin: 300, hMax: 500, wMin: 160, wMax: 214, n: 6, cor: ["#D0D1CD", "#C2C3C0"], agua: PETRO_S },
].map((f, r) => ({ ...f, predios: Array.from({ length: f.n }, (_, i) => { const w = mix(f.wMin, f.wMax, hash(i, r * 9 + 1)), x = (i + 0.5 + (hash(i, r * 9 + 2) - 0.5) * 0.4) * (1140 / f.n) - 30; let h = mix(f.hMin, f.hMax, hash(i, r * 9 + 3)); if (r === 0 && Math.abs(x - MX) < 130) h = Math.min(h, 70); return { x, w, h }; }) }));
const nivelCidade = (t: number) => (t < M.cidade ? mix(0.06, 0.12, rampa(t, PLANOS.p03, M.cidade, linear)) : t < M.inteira ? mix(0.12, 0.42, rampa(t, M.cidade, M.inteira)) : t < M.debaixo ? mix(0.42, 0.66, rampa(t, M.inteira, M.debaixo)) : t < M.dagua ? mix(0.66, 0.86, rampa(t, M.debaixo, M.dagua)) : mix(0.86, 0.93, rampa(t, M.dagua, PLANOS.p04, linear)));
const Cidade: React.FC<{ t: number }> = ({ t }) => {
  const L = nivelCidade(t);
  return (
    <Svg>
      <path d={`M-20 1150 H1100 V1940 H-20 Z`} fill={CALCADA} /><Traco pts={[[-20, 1150], [540, 1153], [1100, 1150]]} w={8} seed="cais" cor={TINTA} />
      {FILAS.map((f, r) => { const yw = f.base - L * f.hMax; return (
        <g key={r}>
          {f.predios.map((b, i) => (<g key={i}>
            <path d={`M${b.x - b.w / 2} ${f.base + 8} V${f.base - b.h} H${b.x + b.w / 2} V${f.base + 8} Z`} fill={f.cor[i % 2]} stroke={TINTA} strokeWidth={5 + r * 2} strokeLinejoin="round" />
            {Array.from({ length: Math.floor(b.h / (34 + r * 22)) }, (_, j) => <line key={j} x1={b.x - b.w * 0.32} y1={f.base - b.h + (22 + r * 12) + j * (34 + r * 22)} x2={b.x + b.w * 0.32} y2={f.base - b.h + (22 + r * 12) + j * (34 + r * 22)} stroke={TINTA} strokeWidth={8 + r * 5} strokeDasharray={`${10 + r * 8} ${8 + r * 5}`} opacity={0.6} />)}
          </g>))}
          <path d={linha([[-20, 1940], ...Array.from({ length: 20 }, (_, i) => [-20 + i * 60, yw + Math.sin(i * 1.3 + t * (4 + r) + r * 2) * (4 + r * 3)] as Pt), [1120, 1940]]) + "Z"} fill={f.agua} />
          {Array.from({ length: 9 }, (_, i) => { const x = ((i * 137 + t * (60 + r * 40) + r * 50) % 1200) - 60; return <line key={`e${i}`} x1={x} y1={yw + 10 + (i % 3) * (10 + r * 8)} x2={x + 50 + r * 30} y2={yw + 10 + (i % 3) * (10 + r * 8)} stroke={PETRO_L} strokeWidth={4 + r * 2} strokeLinecap="round" opacity={0.8} />; })}
        </g>); })}
    </Svg>
  );
};
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, linear), e = punch(t, M.dagua, 0.5), cam = camM({ dist: 36 - 2 * k, elev: 0.09, giro: -0.08 + 0.12 * k });
  return (
    <Mundo cam={cam} t={t} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(36)} /><NuvensTopo t={t} fecha={1} />
      <AbsoluteFill style={{ transformOrigin: `${MX}px ${MY}px`, transform: `scale(${1 + 0.04 * k + 0.05 * e})` }}><Cidade t={t} /></AbsoluteFill>
      <Camadas t={t} />
    </>} />
  );
};

// ---------- L4: o céu fica sem água ----------
export const P04: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p04, PLANOS.p05, linear), fina = t < M.fica4 ? 0.25 * rampa(t, M.ceu, M.fica4) : t < M.sem ? mix(0.25, 0.6, rampa(t, M.fica4, M.fica4 + 0.15, EASE_OUT_EXPO)) : mix(0.6, 1, rampa(t, M.sem, M.sem + 0.15, EASE_OUT_EXPO));
  const cam = camM({ dist: 38 - 3 * k, elev: 0.1, giro: 0.08 - 0.12 * k, e: punch(t, M.ceu, 0.4) }), cai = rampa(t, M.agua4 - 0.3, M.agua4, Easing.in(Easing.quad)), anel = (t - M.agua4) / 0.9;
  return (
    <Mundo cam={cam} t={t} ceu={fina > 0.5 ? CEU_C : CEU} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(38)} />
      <Svg>{[[250, 520, 1.5], [800, 470, 1.6], [530, 400, 1.9], [80, 700, 1.1], [1000, 690, 1.1]].map(([x, y, s], i) => <Nuvem key={i} x={x + (t - PLANOS.p04) * (14 + i * 5)} y={y} s={s} cor={fina > 0.5 ? NUVEM : fina > 0.2 ? "#A9ABAC" : NUVEM_E} op={1 - 0.8 * fina} fina={fina} />)}</Svg>
      <Camadas t={t} />
      {cai > 0 && cai < 1 ? <Svg><path d={`M430 ${mix(560, 1230, cai)} q-22 34 0 52 q22 -18 0 -52 Z`} fill={PETRO} stroke={PETRO_S} strokeWidth={5} /></Svg> : null}
      {anel >= 0 && anel <= 1 ? <Svg>{[0, 0.3].map((d) => { const q = anel - d; return q > 0 ? <ellipse key={d} cx={430} cy={1282} rx={30 + 240 * q} ry={(30 + 240 * q) * 0.26} fill="none" stroke={PETRO_L} strokeWidth={9 * (1 - q)} /> : null; })}</Svg> : null}
    </>} />
  );
};

// ---------- L5: o planeta inteiro, a camada fina de vapor e a medida de dez dias ----------
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, linear), e = punch(t, M.mundo, 0.5), acende = pulso(t, M.vapor, 0.5), cai = rampa(t, M.chuva5, M.chuva5 + 0.42, Easing.in(Easing.quad)), mede = rampa(t, M.da - 0.05, M.da + 0.15, EASE_OUT_EXPO), riscos = Math.round(10 * rampa(t, M.da, M.dias, linear));
  const CX = 540, CY = 900, R = 420;
  return (
    <AbsoluteFill style={{ background: CEU_C }}>
      <AbsoluteFill style={{ transformOrigin: `${MX}px ${MY}px`, transform: `scale(${1 + 0.04 * k + 0.05 * e})` }}>
        <CenaEspaco nanquim cam={camOrbita({ centro: [0, 0, 0], dist: 44.8, fov: 30, deslocPx: [0, CY - 960] })} estrelas={0} fundo={CEU_C} direcaoLuz={[-0.5, 0.5, 0.8]} camada2D={<Svg>
          <circle cx={CX} cy={CY} r={R} fill="none" stroke={TINTA} strokeWidth={(22 + 16 * acende) * (1 - cai) + 8 * (1 - cai)} opacity={cai < 1 ? 1 : 0} />
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="#FFFFFF" strokeWidth={(22 + 16 * acende) * (1 - cai)} opacity={0.95} />
          {cai < 0.05 ? Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.25; return <Nuvem key={i} x={CX + Math.cos(a) * R} y={CY + Math.sin(a) * R} s={0.2 + 0.07 * (i % 3)} cor={NUVEM} />; }) : null}
          {cai > 0 && cai < 1 ? Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * Math.PI * 2, r0 = R - 6 - 70 * cai * (0.6 + 0.4 * hash(i, 3)), r1 = r0 - 30; return <line key={i} x1={CX + Math.cos(a) * r0} y1={CY + Math.sin(a) * r0} x2={CX + Math.cos(a) * r1} y2={CY + Math.sin(a) * r1} stroke={PETRO_S} strokeWidth={6} strokeLinecap="round" />; }) : null}
          <path d={`M${MX - 46} ${MY + 4} L${MX - 8} ${MY - 62} L${MX + 8} ${MY - 44} L${MX + 26} ${MY - 56} L${MX + 50} ${MY + 4} Z`} fill={ROCHA} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
          {mede > 0 ? (<g opacity={mede}>
            <Traco pts={[[CX + R * 0.66, CY - R * 0.75], [884, 590]]} w={7} seed="guia" cor={TINTA} />
            <path d="M884 458 H956 V668 H884 Z" fill={CEU_C} stroke={TINTA} strokeWidth={7} />
            {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M890 ${648 - i * 20.4} H950 v-15 H890 Z`} fill={i < riscos ? "#FFFFFF" : "none"} stroke={TINTA} strokeWidth={4} />)}
          </g>) : null}
        </Svg>}>
          <GloboNanquim raio={5} lat={-6} lon={-42} />
        </CenaEspaco>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- L6: só que continua chovendo (a chuva no máximo) ----------
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, linear), e = punch(t, M.continua, 0.6), cam = camM({ dist: 27 - 2 * k, elev: 0.07, e, giro: 0.05 }), luz = pulso(t, M.continua, 0.3) + 0.7 * pulso(t, M.chovendo + 0.1, 0.2);
  return (<Mundo cam={cam} t={t} ceu="#7C7E81" sobre={<><Rachas cam={cam} k={0} ppu={ppuDe(27)} /><NuvensTopo t={t} fecha={1.1} /><Respingos t={t} k={1.7} esc={1.7} /><Chuva t={t} k={1.5} inc={0.3} /><AbsoluteFill style={{ background: "#FFFFFF", opacity: 0.55 * luz }} /></>} />);
};

// ---------- o ciclo da água em volta da montanha (L7–L11) ----------
const CA: Pt = [225, 1200], CB: Pt = [225, 560], CC: Pt = [855, 560], CD: Pt = [855, 1200];
const LADOS: [Pt, Pt][] = [[CA, CB], [CB, CC], [CC, CD], [CD, CA]], COMP = LADOS.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])), PERIM = COMP.reduce((s, x) => s + x, 0);
const noLaco = (u: number): Pt => { let d = ((u % 1) + 1) % 1 * PERIM; for (let i = 0; i < 4; i++) { if (d <= COMP[i]) { const [a, b] = LADOS[i], q = d / COMP[i]; return [mix(a[0], b[0], q), mix(a[1], b[1], q)]; } d -= COMP[i]; } return CA; };
const SetaLado: React.FC<{ i: number; p?: number; forte?: number }> = ({ i, p = 1, forte = 0 }) => {
  if (p <= 0.01) return null;
  const [a, b] = LADOS[i], L = COMP[i], ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, ini: Pt = [a[0] + ux * 70, a[1] + uy * 70], fim: Pt = [a[0] + ux * mix(70, L - 70, p), a[1] + uy * mix(70, L - 70, p)], w = 26 + 14 * forte, nx = -uy, ny = ux;
  const ponta = poli([[fim[0] + ux * 46, fim[1] + uy * 46], [fim[0] + nx * (w + 16), fim[1] + ny * (w + 16)], [fim[0] - nx * (w + 16), fim[1] - ny * (w + 16)]]);
  return (<g>
    <line x1={ini[0]} y1={ini[1]} x2={fim[0]} y2={fim[1]} stroke={BRANCO} strokeWidth={w + 10} strokeLinecap="round" /><path d={ponta} fill={BRANCO} stroke={BRANCO} strokeWidth={10} strokeLinejoin="round" />
    <line x1={ini[0]} y1={ini[1]} x2={fim[0]} y2={fim[1]} stroke={i === 3 ? PETRO_L : PETRO} strokeWidth={w} strokeLinecap="round" /><path d={ponta} fill={i === 3 ? PETRO_L : PETRO} />
  </g>);
};
const Ciclo: React.FC<{ t: number; esc?: number; p?: [number, number, number, number]; fase?: number; contas?: number; rastro?: number; forte?: [number, number, number, number]; nuvem?: number }> = ({ t, esc = 1, p = [1, 1, 1, 1], fase, contas = 1, rastro = 0.02, forte = [0, 0, 0, 0], nuvem = 1 }) => (
  <Svg><g transform={`translate(${MX} ${MY}) scale(${esc}) translate(${-MX} ${-MY})`}>
    {[0, 1, 2].map((i) => <path key={i} d={linha(Array.from({ length: 7 }, (_, j) => [150 + i * 42 + Math.sin(j * 1.4 + t * 5 + i) * 12, 1130 - j * 84 - ((t * 160 + i * 60) % 84)] as Pt))} stroke={BRANCO} strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.55 * p[0]} />)}
    {[0, 1, 2, 3].map((i) => <SetaLado key={i} i={i} p={p[i]} forte={forte[i]} />)}
    <Nuvem x={540} y={560} s={0.95 + 0.2 * nuvem} cor={nuvem > 0.5 ? NUVEM_E : NUVEM} />
    {p[2] > 0.5 ? Array.from({ length: 14 }, (_, i) => { const y = 640 + ((t * 1500 + i * 97) % 520), x = 790 + (i % 5) * 34; return <line key={i} x1={x} y1={y} x2={x + 6} y2={y + 56} stroke={PETRO} strokeWidth={6} strokeLinecap="round" />; }) : null}
    {fase !== undefined ? Array.from({ length: contas }, (_, i) => { const u = fase + i / contas, a = noLaco(u), b = noLaco(u - rastro); return (<g key={i}><line x1={b[0]} y1={b[1]} x2={a[0]} y2={a[1]} stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" opacity={0.75} /><circle cx={a[0]} cy={a[1]} r={19} fill="#FFFFFF" stroke={PETRO_S} strokeWidth={7} /></g>); }) : null}
  </g></Svg>
);
export const P07: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p07, PLANOS.p08, linear), e = punch(t, M.lugar, 0.5), cam = camM({ dist: 44 - 2 * k, elev: 0.1, giro: 0.1 - 0.1 * k, e }), sobe = rampa(t, M.vir - 0.05, M.lugar, Easing.inOut(Easing.quad)), mar = (t - M.agua7) / 0.8, q = punch(t, M.tem, 0.8);
  return (
    <Mundo cam={cam} t={t} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(44)} />
      <Svg>
        <Nuvem x={540} y={560} s={0.95 + 0.2 * pulso(t, M.lugar, 0.4)} cor={NUVEM} />
        {mar >= 0 && mar <= 1 ? [0, 0.3].map((d) => { const u = mar - d; return u > 0 ? <ellipse key={d} cx={225} cy={1210} rx={40 + 200 * u} ry={(40 + 200 * u) * 0.26} fill="none" stroke={PETRO_L} strokeWidth={10 * (1 - u)} /> : null; }) : null}
        <SetaLado i={0} p={sobe} />
        {t >= M.tem && t < M.lugar ? <text x={742} y={900} fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={250} fill="#FFFFFF" stroke={TINTA} strokeWidth={12} paintOrder="stroke" textAnchor="middle" transform={`translate(742 820) scale(${0.6 + 0.4 * Math.min(1, q * 1.4)}) translate(-742 -820)`}>?</text> : null}
      </Svg>
      <Camadas t={t} />
    </>} />
  );
};
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, linear), cam = camM({ dist: 44, elev: 0.1, giro: -0.06 * k, e: punch(t, M.nuvem, 0.4) });
  const fase = t < M.sobe ? 0 : t < M.vira ? mix(0, 0.27, rampa(t, M.sobe, M.vira)) : t < M.cai ? mix(0.27, 0.5, rampa(t, M.vira, M.cai)) : t < M.novo ? mix(0.5, 0.77, rampa(t, M.cai, M.novo)) : t < M.novo + 0.25 ? mix(0.77, 1, rampa(t, M.novo, M.novo + 0.25)) : 1 + rampa(t, M.novo + 0.25, PLANOS.p09, linear);
  return (
    <Mundo cam={cam} t={t} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(44)} />
      <Ciclo t={t} p={[1, rampa(t, M.vira - 0.03, M.vira + 0.22, EASE_OUT_EXPO), rampa(t, M.cai - 0.03, M.cai + 0.2, EASE_OUT_EXPO), rampa(t, M.novo - 0.03, M.novo + 0.2, EASE_OUT_EXPO)]} fase={fase} rastro={0.03} nuvem={rampa(t, M.vira, M.nuvem + 0.15)} forte={[pulso(t, M.sobe, 0.4), pulso(t, M.vira, 0.4), pulso(t, M.cai, 0.4), pulso(t, M.novo, 0.4)]} />
      <Camadas t={t} />
    </>} />
  );
};
export const P09: React.FC = () => {
  const t = useT(), d = t - PLANOS.p09, k = rampa(t, PLANOS.p09, PLANOS.p10, linear), dist = 44 - 9 * rampa(t, PLANOS.p09, M.so9, Easing.out(Easing.cubic)) - 1.5 * k, e = punch(t, M.enche, 0.5), cam = camM({ dist, elev: 0.1, giro: -0.06 + 0.1 * k, e });
  return (
    <Mundo cam={cam} t={t} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(dist)} />
      <Ciclo t={t} esc={1 + 0.06 * e} fase={0.6 * d + 0.36 * d * d} contas={2} rastro={0.03 + 0.02 * d} forte={[pulso(t, M.indo, 0.5), 0, pulso(t, M.voltando, 0.5), 0]} />
      <Camadas t={t} /><LinhaNivel k={rampa(t, M.so9 - 0.05, M.so9 + 0.3, EASE_OUT_EXPO)} />
    </>} />
  );
};
export const P10: React.FC = () => {
  const t = useT(), d = t - PLANOS.p10, k = rampa(t, PLANOS.p10, PLANOS.p11, linear), dist = 50 - 2 * k, cam = camM({ dist, elev: 0.11, giro: 0.12 - 0.22 * k, e: 0.5 * punch(t, M.subindo, 0.3) + 0.5 * punch(t, M.descendo, 0.3) });
  return (
    <Mundo cam={cam} t={t} atras={<NuvensCorrendo t={t} v={900 + 500 * rampa(t, M.mil10, M.chuva10)} />} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(dist)} />
      <Ciclo t={t} esc={44 / dist} fase={2.2 * d + 0.5 * d * d} contas={6} rastro={0.07} forte={[pulso(t, M.subindo, 0.5), 0, pulso(t, M.descendo, 0.5), 0]} />
      <Camadas t={t} /><LinhaNivel k={1} />
    </>} />
  );
};
const Numero: React.FC<{ txt: string; y: number; tam: number; esc?: number }> = ({ txt, y, tam, esc = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 1080, textAlign: "center", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam, lineHeight: 1, color: "#FFFFFF", WebkitTextStroke: `${Math.round(tam * 0.09)}px ${TINTA}`, paintOrder: "stroke fill", fontVariantNumeric: "tabular-nums", transform: `scale(${esc})`, transformOrigin: "540px 50%" }}>{txt}</div>
);
const milhar = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const P11: React.FC = () => {
  const t = useT(), d = t - PLANOS.p10, k = rampa(t, PLANOS.p11, PLANOS.p12, linear), dist = 48 - 3 * k, cam = camM({ dist, elev: 0.11, giro: -0.1 + 0.08 * k, e: punch(t, M.vezes, 0.5) });
  return (
    <Mundo cam={cam} t={t} atras={<NuvensCorrendo t={t} v={1500} />} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppuDe(dist)} />
      <Ciclo t={t} esc={44 / dist} fase={2.2 * d + 0.5 * d * d} contas={8} rastro={0.08} />
      <Camadas t={t} /><LinhaNivel k={1} />
      {t < M.vezes ? <Numero txt={milhar(ciclos(t))} y={290} tam={176} esc={1 + 0.06 * pulso(t, M.mil11, 0.25)} /> : null}
    </>} />
  );
};

// ---------- L12: as gotas batendo na pedra, de perto ----------
const BATIDAS: { phi: number; r: number; em: number }[] = [{ phi: -0.34, r: 0.6, em: M.agua12 }, { phi: 0.3, r: 0.5, em: M.que12 }, { phi: -0.08, r: 0.4, em: M.cai12 }, { phi: 0.44, r: 0.7, em: M.nao12 }, { phi: -0.46, r: 0.78, em: M.fica12 }, { phi: 0.1, r: 0.66, em: M.parada }];
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, linear), dist = 10.5 - 1.2 * k, e = punch(t, M.parada, 0.5), cam = camM({ dist, elev: 0.2, giro: -0.14 + 0.24 * k, e }), pj = projetor(cam), ppu = ppuDe(dist, e), grossa = 1 + 1.2 * rampa(t, M.parada, M.parada + 0.25, EASE_OUT_EXPO);
  return (
    <Mundo cam={cam} t={t} sobre={<>
      <Rachas cam={cam} k={0} ppu={ppu} />
      <Svg>{BATIDAS.map((b, i) => {
        const p = pj(sup(b.phi, b.r, 0)), cai = rampa(t, b.em - 0.14, b.em, Easing.in(Easing.quad)), bate = (t - b.em) / 0.3, escorre = rampa(t, b.em, b.em + 0.9, Easing.out(Easing.quad));
        const filete = Array.from({ length: 9 }, (_, j) => pj(sup(b.phi + 0.05 * Math.sin(j * 1.7 + i), mix(b.r, 1.0, j / 8), 0)));
        return (<g key={i}>
          {escorre > 0 ? <><Traco pts={filete} w={ppu * 0.075 * grossa + 8} seed={`fl${i}`} cor={PETRO_S} progresso={escorre} /><Traco pts={filete} w={ppu * 0.075 * grossa} seed={`fl${i}`} cor={PETRO} progresso={escorre} /></> : null}
          {cai > 0 && cai < 1 ? <path d={`M${p[0]} ${p[1] - 760 * (1 - cai) - 70} q-30 46 0 72 q30 -26 0 -72 Z`} fill={PETRO} stroke={PETRO_S} strokeWidth={6} /> : null}
          {bate >= 0 && bate <= 1 ? Array.from({ length: 8 }, (_, j) => { const a = Math.PI + (j / 7) * Math.PI, r0 = 30 + 90 * bate, r1 = r0 + 50 * (1 - bate); return <line key={j} x1={p[0] + Math.cos(a) * r0} y1={p[1] + Math.sin(a) * r0 * 0.8} x2={p[0] + Math.cos(a) * r1} y2={p[1] + Math.sin(a) * r1 * 0.8} stroke={PETRO_L} strokeWidth={11 * (1 - bate)} strokeLinecap="round" />; }) : null}
        </g>);
      })}</Svg>
      <Camadas t={t} forca={0.6} />
    </>} />
  );
};

// ---------- sulcos da enxurrada (L13–L15) ----------
const SULCOS = [-0.98, -0.66, -0.34, -0.03, 0.3, 0.62, 0.95];
const sulco = (i: number, k: number, pj: (p: Vec3) => Pt) => Array.from({ length: 12 }, (_, j) => pj(sup(SULCOS[i] + 0.07 * Math.sin(j * 0.9 + i * 2.1), mix(0.14, 1.0, j / 11), k)));
const Sulcos: React.FC<{ cam: Cam; k: number; ppu: number; t: number; abre?: (i: number) => number; fundo?: number; agua?: boolean }> = ({ cam, k, ppu, t, abre = () => 1, fundo = 0, agua = true }) => {
  const pj = projetor(cam);
  return (<Svg>{SULCOS.map((_, i) => { const p = abre(i), pts = sulco(i, k, pj); if (p <= 0.01) return null; const u = (t * 1.3 + i * 0.37) % 1, j = Math.min(10, Math.floor(u * 11 * p)), a = pts[j], b = pts[j + 1]; return (<g key={i}>
    <Traco pts={pts} w={ppu * (0.1 + 0.09 * fundo)} seed={`su${i}`} cor={ROCHA_S} progresso={p} />
    {agua ? <><Traco pts={pts} w={ppu * (0.045 + 0.03 * fundo)} seed={`sa${i}`} cor={PETRO} progresso={p} /><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PETRO_L} strokeWidth={ppu * 0.05} strokeLinecap="round" /></> : null}
  </g>); })}</Svg>);
};
export const P13: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p13, PLANOS.p14, linear), er = erosao(t), dist = 25 - 2 * k, e = punch(t, M.pedra, 0.5), cam = camM({ dist, elev: 0.14, giro: 0.22 - 0.34 * k, e }), pj = projetor(cam), ppu = ppuDe(dist, e), raspa = rampa(t, M.raspa, M.raspa + 0.3, EASE_OUT_EXPO), cai = t - M.pedra, topo = pj(sup(0.2, 0.1, er));
  return (
    <Mundo cam={cam} t={t} k={er} sobre={<>
      <Rachas cam={cam} k={er} ppu={ppu} />
      <Sulcos cam={cam} k={er} ppu={ppu} t={t} abre={(i) => rampa(t, M.corre - 0.08 + i * 0.05, M.corre + 0.55 + i * 0.05, Easing.out(Easing.quad))} fundo={raspa} />
      <Svg>
        {t >= M.arrasta ? SULCOS.flatMap((_, i) => [0, 1].map((n) => { const q = c01((t - M.arrasta - i * 0.06 - n * 0.45) / 0.75); if (q <= 0 || q >= 1) return null; const p = pj(sup(SULCOS[i] + 0.05 * Math.sin(q * 9 + i), mix(0.36, 1.03, q * q), er)), r = ppu * (0.16 + 0.05 * ((i + n) % 3)); return <path key={`${i}${n}`} d={poli([[p[0] - r, p[1] + r * 0.3], [p[0] - r * 0.5, p[1] - r * 0.7], [p[0] + r * 0.4, p[1] - r * 0.8], [p[0] + r, p[1] + r * 0.1], [p[0] + r * 0.3, p[1] + r * 0.7]])} fill="#6F7073" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />; })) : null}
        {t >= M.terra ? SULCOS.map((_, i) => { const q = (t - M.terra - i * 0.07) / 0.7, p = pj(sup(SULCOS[i], 1.06, er)); return q > 0 && q < 1 ? <ellipse key={i} cx={p[0]} cy={p[1] + 10} rx={ppu * (0.2 + 0.7 * q)} ry={ppu * (0.2 + 0.7 * q) * 0.26} fill="none" stroke={PETRO_L} strokeWidth={9 * (1 - q)} /> : null; }) : null}
        {cai >= 0 && cai < 1.2 ? <g transform={`translate(${topo[0] + 190 * cai} ${topo[1] + 60 + 1500 * cai * cai}) rotate(${cai * 320})`}><path d={`M${-ppu * 0.42} ${ppu * 0.2} L${-ppu * 0.2} ${-ppu * 0.42} L${ppu * 0.36} ${-ppu * 0.3} L${ppu * 0.46} ${ppu * 0.24} L0 ${ppu * 0.4} Z`} fill={ROCHA} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" /></g> : null}
      </Svg>
      <Camadas t={t} />
    </>} />
  );
};

// ---------- L14: mil anos em time-lapse, o pico baixa ----------
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, linear), er = erosao(t), dist = 50 - 4 * k, e = punch(t, M.achata, 0.5), cam = camM({ dist, elev: 0.1, giro: -0.12 + 0.2 * k, e }), ppu = ppuDe(dist, e);
  return (
    <Mundo cam={cam} t={t} k={er} atras={<NuvensCorrendo t={t} v={1700} />} sobre={<>
      <Rachas cam={cam} k={er} ppu={ppu} /><Sulcos cam={cam} k={er} ppu={ppu} t={t * 2} fundo={1} />
      <Camadas t={t} /><Numero txt={`ANO ${milhar(ano(t))}`} y={292} tam={132} esc={1 + 0.06 * pulso(t, M.montanha14, 0.25)} />
    </>} />
  );
};

// ---------- L15 (revelação): a marca no mesmo lugar; ao lado, só um morro baixo ----------
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, linear), dist = 31 - 2.5 * k, e = punch(t, M.no, 0.5) * 0.6 + punch(t, M.nao15, 0.5) * 0.6, cam = camM({ dist, elev: 0.08, giro: 0.12 - 0.12 * k, e }), pj = projetor(cam), ppu = ppuDe(dist, e);
  const perfil = Array.from({ length: 41 }, (_, i) => { const x = -RM + (i / 40) * RM * 2; return pj([x, altura(x, 0, 0), ZM]); }), des = rampa(t, M.a15, M.nao15, Easing.inOut(Easing.quad)), n = Math.max(2, Math.round(des * perfil.length)), pico = pj([0, altura(0, 0, 0), ZM]), morro = pj([0, altura(0, 0, 1), ZM]), vao = rampa(t, M.nao15 - 0.03, M.nao15 + 0.15, EASE_OUT_EXPO);
  return (
    <Mundo cam={cam} t={t} k={1} sobre={<>
      <Rachas cam={cam} k={1} ppu={ppu} /><Sulcos cam={cam} k={1} ppu={ppu} t={t} fundo={0.4} agua={false} />
      {des > 0 ? <Svg><path d={linha(perfil.slice(0, n))} stroke={TINTA} strokeWidth={16} strokeDasharray="30 22" fill="none" opacity={0.85} /><path d={linha(perfil.slice(0, n))} stroke="#FFFFFF" strokeWidth={8} strokeDasharray="30 22" fill="none" />
        {vao > 0 ? <g opacity={vao}><line x1={pico[0]} y1={pico[1] + 34} x2={morro[0]} y2={morro[1] - 30} stroke={TINTA} strokeWidth={18} /><line x1={pico[0]} y1={pico[1] + 34} x2={morro[0]} y2={morro[1] - 30} stroke="#FFFFFF" strokeWidth={9} />
          {[[pico[1] + 30, 1], [morro[1] - 26, -1]].map(([y, s], i) => <path key={i} d={`M${pico[0] - 34} ${y + s * 40} L${pico[0]} ${y} L${pico[0] + 34} ${y + s * 40}`} stroke="#FFFFFF" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</g> : null}
      </Svg> : null}
      <Camadas t={t} /><LinhaNivel k={rampa(t, M.mesma - 0.05, M.mesma + 0.3, EASE_OUT_EXPO)} />
    </>} />
  );
};

/** capa: o quadro do gancho (chuva no mar, a montanha atrás, a marca acesa) */
export const CenaCapa: React.FC = () => { const t = 0.5, cam = camM({ dist: 32, elev: 0.035 }); return (<Mundo cam={cam} t={t} sobre={<><Rachas cam={cam} k={0} ppu={ppuDe(32)} /><NuvensTopo t={t} /><Respingos t={t} k={1.2} esc={1.6} /><Chuva t={t} k={1} /></>} />); };
