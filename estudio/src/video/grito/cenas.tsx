// Planos do Short "grito": um por fala (P01..P16). Constante: a onda do grito no centro do quadro (quase toda câmera
// orbita a boca, que é a origem do mundo; nos planos de fachada, ouvido e faixa de ar é a FRENTE da onda que cruza o
// centro). Cor reservada: vermelho-coral = só a onda. Rua bege e concreto, papel claro, traço sépia.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { NANQUIM as N, camOrbita, type Cam } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { BEGE, Cena, Svg, c01, fovP, hash, linear, mix, mola, pulso, punch, rampa, useT } from "../papel/base";
import { ALT, ArDeformado, Boneco, CEU, Cabeca, Cachorro, Carro, Cascas, FACH, FAIXA, FaixaAr, FrentesRua, Graos, Gritador, HS, Inst, JANELAS, Ouvido, POSES, POSTES, Rachadura, Rua, anda, mixPose, raioTela, type CascaP, type EstadoVidro, type Janela, type Pose, type RuaP } from "./base";
import { DURACAO, FPS, M, PLANOS, SUB } from "./tempo";

const K = 1 / HS; // nos closes o mundo é ampliado: 1 cabeça = 1 unidade
const O: Vec3 = [0, 0, 0];
const cam = (o: { dist: number; giro?: number; elev?: number; fov?: number; e?: number; centro?: Vec3 }): Cam => camOrbita({ centro: o.centro ?? O, dist: o.dist, giro: o.giro ?? 0, elev: o.elev ?? 0, fov: fovP(o.fov ?? 30, o.e ?? 0) });
const quad = (x: number) => x * x;

/** céu de papel claro com hachura leve */
const Fundo: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${N.papelL} 0%, ${CEU} 46%, ${BEGE} 100%)` }} />
    <Svg>{Array.from({ length: 52 }, (_, i) => <line key={i} x1={-100 + i * 50} y1={0} x2={-760 + i * 50} y2={1920} stroke={N.tintaL} strokeWidth={3} opacity={0.07} />)}</Svg>
  </AbsoluteFill>
);
const FocoPonto: React.FC<{ r0: number; r1: number; forca: number }> = ({ r0, r1, forca }) => {
  const m = `radial-gradient(circle at 540px 960px, transparent ${r0}px, black ${r1}px)`;
  return forca <= 0.2 ? null : <div style={{ position: "absolute", inset: 0, backdropFilter: `blur(${forca.toFixed(1)}px)`, WebkitBackdropFilter: `blur(${forca.toFixed(1)}px)`, maskImage: m, WebkitMaskImage: m }} />;
};
/** tremor de câmera (px) */
const Treme: React.FC<{ a: number; t: number; children: React.ReactNode }> = ({ a, t, children }) => <AbsoluteFill style={a > 0.05 ? { transform: `translate(${(a * Math.sin(t * 71)).toFixed(2)}px, ${(a * Math.cos(t * 83)).toFixed(2)}px) scale(${(1 + a * 0.0022).toFixed(4)})` } : undefined}>{children}</AbsoluteFill>;

// ---------- a onda: trens de cascas (metros) ----------
type Trem = { t0?: number; ate?: number; per: number; v: number; rmax: number; a: number; p?: number; f?: number; dir?: number; n?: number; fase?: number };
const trem = (t: number, o: Trem): CascaP[] => {
  const base = (o.t0 ?? -100) + (o.fase ?? 0), j0 = Math.floor((t - base) / o.per), out: CascaP[] = [];
  for (let j = 0; j < (o.n ?? 7); j++) {
    const idx = j0 - j; if (idx < 0) break;
    const nasc = base + idx * o.per; if (o.ate !== undefined && nasc > o.ate) continue;
    const r = o.v * (t - nasc); if (r > o.rmax || r <= 0) continue;
    const q = r / o.rmax; out.push({ r, a: o.a * Math.min(1, q * 14) * Math.pow(1 - q, 0.7), p: o.p, f: (o.f ?? 0) * (1 - q), dir: o.dir });
  }
  return out;
};
const uma = (t: number, t0: number, v: number, rmax: number, a: number, p: number, f = 0, dir = 0): CascaP[] => { const r = v * (t - t0); if (r <= 0 || r > rmax) return []; const q = r / rmax; return [{ r, a: a * Math.min(1, q * 20) * Math.pow(1 - q, 0.5), p, f: f * (1 - q), dir }]; };

// ---------- o mundo da rua ----------
const LUZ: Vec3 = [-0.45, 0.85, 0.55];
type MundoP = { t: number; cam: Cam; k?: number; luz?: Vec3; amb?: number; dir?: number; area?: number; nevoa?: [number, number]; cascas?: CascaP[]; frentes?: boolean; larg?: number; ar?: number; foco?: [number, number, number] | null; rua?: Partial<RuaP> | null; sobre?: React.ReactNode; children?: React.ReactNode };
const Mundo: React.FC<MundoP> = ({ t, cam: c, k = 1, luz = LUZ, amb = 0.6, dir = 0.95, area = 34, nevoa = [38, 170], cascas = [], frentes = true, larg = 1, ar = 0, foco = null, rua = {}, sobre, children }) => (
  <Cena cam={c} luz={luz} amb={amb} dir={dir} area={area} atras={<Fundo />} sobre={<>{foco ? <FocoPonto r0={foco[0]} r1={foco[1]} forca={foco[2]} /> : null}{ar ? <ArDeformado raios={cascas.filter((q) => q.a > 0.1).map((q) => raioTela(q.r * k, c))} forca={ar} /> : null}{sobre}</>}>
    <fog attach="fog" args={[CEU, nevoa[0] * k, nevoa[1] * k]} />
    <group scale={k}>
      {rua ? <Rua t={t} {...rua} /> : null}
      {children}
      <Cascas lista={cascas} t={t} />
      {frentes ? <FrentesRua lista={cascas} larg={larg} /> : null}
    </group>
  </Cena>
);
// ---------- elenco ----------
const CARRO_4: Vec3 = [1.7, -ALT, -5.16], CARRO_A: Vec3 = [1.18, -ALT, -3.05], CARRO_B: Vec3 = [-2.15, -ALT, -14];
const PED: { x: number; z: number; roupa: number }[] = [{ x: -1.5, z: -1.9, roupa: 1 }, { x: 1.55, z: -0.55, roupa: 2 }, { x: -0.5, z: -3.0, roupa: 3 }];
const CAO = { x: -0.9, z: -1.15 };
type PedE = { pose: Pose; dz?: number; emp?: number; ry?: number };
const Gente: React.FC<{ ped?: (i: number) => PedE | null; cao?: { vira?: number; alerta?: number; emp?: number; baixa?: number } | null }> = ({ ped, cao }) => (
  <group>
    {ped ? PED.map((q, i) => { const e = ped(i); if (!e) return null; const r = Math.hypot(q.x, q.z), d = e.emp ?? 0; return <Boneco key={i} pose={e.pose} roupa={q.roupa} pos={[q.x + (q.x / r) * d, -ALT, q.z + (q.z / r) * d + (e.dz ?? 0)]} ry={e.ry ?? Math.atan2(-q.x, -q.z) * 0.5} />; }) : null}
    {cao ? <group scale={[1, 1 - 0.28 * (cao.baixa ?? 0), 1]}><Cachorro pos={[CAO.x * (1 + (cao.emp ?? 0)), -ALT, CAO.z * (1 + (cao.emp ?? 0))]} ry={-2.3} vira={cao.vira ?? 0} alerta={cao.alerta ?? 0} rabo={cao.alerta ?? 0} /></group> : null}
  </group>
);
const posteRuina = (i: number) => 0.25 + 0.5 * hash(i, 61);
const RachasRuina: React.FC = () => (<><Rachadura lado={-1} y0={2.4} z0={-6.5} k={1} seed={3} /><Rachadura lado={1} y0={3.6} z0={-11} k={1} seed={5} tam={11} /><Rachadura lado={-1} y0={5.5} z0={-19} k={1} seed={7} tam={12} /><Rachadura lado={1} y0={1.6} z0={2.5} k={1} seed={9} tam={7} /></>);
const RUINA: Partial<RuaP> = { ruina: 1, poste: posteRuina, rachas: <RachasRuina />, solto: (i) => ({ d: 5 + 9 * hash(i, 71), gira: 1 + 3 * hash(i, 73), dobra: 1 }) };
const CarrosRuina: React.FC = () => (<><Carro pos={[1.9, -ALT + 0.78, -8.2]} rot={[0.1, 0.7, Math.PI / 2 - 0.12]} /><Carro pos={[-2.9, -ALT + 0.02, -19]} rot={[0, 2.5, 0.06]} tinta="#CFC3A6" /></>);
const dJ = (j: Janela) => Math.hypot(j.p[0], j.p[1], j.p[2]);
const janelaPerto = (lado: -1 | 1, y: number, z: number) => JANELAS.filter((j) => j.lado === lado).reduce((a, b) => (Math.hypot(a.p[1] - y, a.p[2] - z) < Math.hypot(b.p[1] - y, b.p[2] - z) ? a : b));

// =====================================================================================================================
// CLOSE DO ROSTO (linhas 1, 4 e 16)
// =====================================================================================================================
const camRosto = (t: number, e = 0) => cam({ dist: 6.7 - 0.25 * t, giro: 0.1 + 0.03 * t, elev: -0.12 - 0.01 * t, e });
const TREM_ROSTO: Trem = { per: 0.3, v: 0.16, rmax: 0.75, a: 0.95, p: 2.6 };
/** as cascas do close; `part` 0..1 = a onda já partida (parede grossa por fora + borda fina por dentro) */
const cascasRosto = (t: number, part = 0): CascaP[] => trem(t, { ...TREM_ROSTO, p: mix(2.6, 1.7, part), f: 0.03 * part }).flatMap((q) => (part > 0.02 ? [q, { r: q.r * 0.76, a: q.a * 0.6 * part, p: 4.5 }] : [q]));
const QuadroRosto: React.FC<{ t: number; cam: Cam; cascas: CascaP[]; abre?: number; ruina?: boolean; farol?: number; ar?: number; foco?: [number, number, number] | null; carro?: Vec3 }> = ({ t, cam: c, cascas, abre = 1, ruina = false, farol = 0, ar = 5, foco = [600, 1050, 6], carro = CARRO_A }) => (
  <Mundo t={t} cam={c} k={K} cascas={cascas} ar={ar} frentes={false} luz={[-0.5, 0.62, 0.62]} amb={0.58} dir={0.98} area={16} nevoa={[10, 80]} foco={foco} rua={ruina ? { ...RUINA, zMin: -70 } : { zMin: -70 }}>
    <Cabeca abre={abre} s={HS} r={[-0.1 + 0.012 * Math.sin(t * 43), 0.01 * Math.sin(t * 37), 0.008 * Math.sin(t * 51)]} />
    {ruina ? <CarrosRuina /> : <><Carro pos={carro} luz={farol} /><Carro pos={CARRO_B} rot={[0, Math.PI, 0]} tinta="#CFC3A6" /></>}
  </Mundo>
);
// L1 [gancho]: a boca aberta no meio do grito, a onda coral já saindo; perfil; de frente, cem vezes maior
export const P01: React.FC = () => {
  const t = useT();
  if (t < SUB.perfil) return <Treme t={t} a={2 + 4 * pulso(t, M.grita, 0.4)}><QuadroRosto t={t} cam={camRosto(t, 0.35 * punch(t, M.grita, 0.3))} cascas={cascasRosto(t)} /></Treme>;
  if (t < SUB.cem) {
    const k = t - SUB.perfil;
    return <Treme t={t} a={2}><QuadroRosto t={t} cam={cam({ dist: 8.8 - 0.5 * k, giro: 1.08 - 0.1 * k, elev: 0.03, e: 0.4 * punch(t, M.grito1, 0.4) })} cascas={[...trem(t, { ...TREM_ROSTO, p: 2.3, dir: 1 }), ...uma(t, M.grito1, 0.42, 0.9, 1, 1.7, 0.04, 1)]} ar={4} /></Treme>;
  }
  const k = t - SUB.cem, grossas = trem(t, { t0: M.cem, per: 0.26, v: 0.72, rmax: 1.5, a: 1, p: 1.45, f: 0.1 });
  return <Treme t={t} a={3 + 3 * rampa(t, M.cem, M.maior) + 6 * pulso(t, M.maior, 0.4)}><QuadroRosto t={t} cam={cam({ dist: 10.4 - 0.6 * k, giro: -0.1 + 0.03 * k, elev: -0.1, e: 0.5 * punch(t, M.cem, 0.4) })} cascas={[...trem(t, { ...TREM_ROSTO, ate: M.cem - 0.05 }), ...grossas]} ar={7} /></Treme>;
};
// L4: o último close: os faróis do carro piscando atrás (o alarme); corta colado na boca
export const P04: React.FC = () => {
  const t = useT(), pisca = t < M.alarme ? 0.12 : Math.floor((t - M.alarme) / 0.235) % 2 === 0 ? 1 : 0.12;
  if (t < SUB.cara) { const k = t - PLANOS.p04; return <Treme t={t} a={2.5}><QuadroRosto t={t} cam={cam({ dist: 11 - 0.5 * k, giro: -0.5 + 0.03 * k, elev: 0.2, e: 0.3 * punch(t, M.alarme, 0.4) + 0.3 * punch(t, M.carro4, 0.4) })} cascas={trem(t, { ...TREM_ROSTO, p: 2.1, dir: 0.6, f: 0.02 })} farol={pisca} foco={[640, 1100, 4]} carro={CARRO_4} /></Treme>; }
  const k = t - SUB.cara;
  return <Treme t={t} a={3 + 5 * pulso(t, M.cara, 0.4)}><QuadroRosto t={t} cam={cam({ dist: 5.2 - 0.35 * k, giro: -0.14 + 0.05 * k, elev: -0.12, e: 0.5 * punch(t, M.cara, 0.45) })} cascas={trem(t, { ...TREM_ROSTO, v: 0.13, per: 0.24, p: 2.0, f: 0.02 })} farol={pisca} ar={6} foco={[700, 1100, 4]} carro={CARRO_4} /></Treme>;
};
// L16 [loop]: o enquadramento do frame 0, a onda já partida, a rua destruída atrás; o último quadro cai no estado do frame 0
export const P16: React.FC = () => {
  const t = useT(), tl = t - (DURACAO - 1) / FPS, part = 1 - rampa(tl, -0.5, -0.06);
  return <Treme t={tl} a={2 + 4 * pulso(tl, 0.008 + 0.293, 0.4) + 3 * pulso(t, M.gritos, 0.4) * part}><QuadroRosto t={tl} cam={camRosto(tl, 0.35 * punch(t, M.gritos, 0.3) * part)} cascas={cascasRosto(tl, part)} ruina /></Treme>;
};

// =====================================================================================================================
// A RUA (linhas 2, 3, 5, 6, 7, 9, 10, 11, 12, 15)
// =====================================================================================================================
// L2: a rua inteira; a onda fina passa; o cachorro vira a cabeça
export const P02: React.FC = () => {
  const t = useT(), k = t - PLANOS.p02, falta = PLANOS.p03 - t, cascas = [...uma(t, M.um, 6.5, 30, 0.7, 3.0), ...trem(t, { per: 0.36, v: 1.5, rmax: 2.6, a: 0.6, p: 3 })];
  const gente = <Gente ped={(i) => ({ pose: anda(t * 5.4 + i * 2), dz: -0.5 * falta })} cao={{ vira: -2.2 * rampa(t, M.normal, M.normal + 0.2), alerta: rampa(t, M.normal - 0.05, M.normal + 0.15) }} />;
  const carros = <><Carro pos={CARRO_A} /><Carro pos={CARRO_B} rot={[0, Math.PI, 0]} tinta="#CFC3A6" /></>;
  if (t < SUB.cao) return <Mundo t={t} cam={cam({ dist: 19.5 - 0.9 * k, giro: 0.1 + 0.03 * k, elev: 0.44, fov: 48, e: 0.3 * punch(t, M.um, 0.4) })} cascas={cascas} ar={2.5}><Gritador />{gente}{carros}</Mundo>;
  const q = t - SUB.cao;
  return <Mundo t={t} cam={cam({ dist: 8.6 - 0.5 * q, giro: -0.42 + 0.04 * q, elev: 0.42, fov: 36, e: 0.35 * punch(t, M.normal, 0.4) })} cascas={cascas} ar={3}><Gritador />{gente}{carros}</Mundo>;
};
// L3: quem está perto tapa o ouvido (um de cada vez); corta para perto de quem tapa
export const P03: React.FC = () => {
  const t = useT(), k = t - PLANOS.p03, cascas = [...uma(t, M.dois, 5, 26, 0.85, 2.5, 0.02), ...trem(t, { t0: M.dois, per: 0.4, v: 2.4, rmax: 6, a: 0.75, p: 2.6 }), ...trem(t, { ate: M.dois - 0.3, per: 0.36, v: 1.5, rmax: 2.6, a: 0.6, p: 3 })];
  const quando = [M.quem, M.perto, M.tapa - 0.04];
  const gente = <Gente ped={(i) => ({ pose: mixPose(mixPose(anda(Math.min(t, quando[i]) * 5.4 + i * 2), POSES.pe, rampa(t, quando[i] - 0.25, quando[i])), { ...POSES.ouvido, tronco: POSES.ouvido.tronco + 0.05 * Math.sin(t * 9 + i) }, mola(t, quando[i], 0.3)), dz: 0, emp: 0.06 * rampa(t, quando[i], quando[i] + 0.4) })} cao={{ vira: -2.2, alerta: 1 - rampa(t, M.dois, M.dois + 0.3), baixa: rampa(t, M.dois + 0.2, M.dois + 0.6) }} />;
  const carros = <><Carro pos={CARRO_A} /><Carro pos={CARRO_B} rot={[0, Math.PI, 0]} tinta="#CFC3A6" /></>;
  if (t < SUB.tapa) return <Treme t={t} a={3 * pulso(t, M.dois, 0.4)}><Mundo t={t} cam={cam({ dist: 10.4 - 0.4 * k, giro: 0.28 - 0.05 * k, elev: 0.4, fov: 40, e: 0.35 * punch(t, M.dois, 0.4) })} cascas={cascas} ar={3}><Gritador />{gente}{carros}</Mundo></Treme>;
  const q = t - SUB.tapa;
  return <Treme t={t} a={2}><Mundo t={t} cam={cam({ dist: 7.6 - 0.5 * q, giro: 0.5 - 0.04 * q, elev: 0.3, e: 0.4 * punch(t, M.tapa, 0.4) })} cascas={cascas} ar={3.5}><Gritador />{gente}{carros}</Mundo></Treme>;
};
/** plano de fachada: a câmera olha uma janela (`alvo`) de baixo, do meio da rua; a frente coral cruza o centro */
const camFachada = (alvo: Vec3, lado: -1 | 1, dist: number, k: number, e = 0) => cam({ centro: alvo, dist: dist - 0.4 * k, giro: -lado * (1.08 - 0.05 * k), elev: -0.33, fov: 40, e });
// L5: grito 3: o vidro das janelas treme; corta para as janelas de perto
export const P05: React.FC = () => {
  const t = useT(), k = t - PLANOS.p05, alvo = janelaPerto(-1, 3.45, -9), dA = dJ(alvo), V = 9, PER = 0.386;
  const gente = <Gente ped={(i) => ({ pose: { ...POSES.ouvido, tronco: POSES.ouvido.tronco + 0.06 * Math.sin(t * 9 + i) }, emp: 0.06 })} cao={{ vira: -2.2, baixa: 1 }} />, carros = <><Carro pos={CARRO_A} /><Carro pos={CARRO_B} rot={[0, Math.PI, 0]} tinta="#CFC3A6" /></>;
  if (t < SUB.janela5) {
    const vidro: EstadoVidro = (j) => { const s = t - (M.tres + dJ(j) / V); return [s < 0 ? 0 : 0.3 + 0.7 * Math.exp(-s / 0.5), -1]; };
    return <Treme t={t} a={4 * pulso(t, M.tres, 0.5)}><Mundo t={t} cam={cam({ dist: 13.2 - 0.6 * k, giro: 0.16 - 0.03 * k, elev: 0.3, fov: 50, e: 0.4 * punch(t, M.tres, 0.4) })} cascas={[...uma(t, M.tres, V, 34, 0.95, 2.2, 0.03), ...trem(t, { t0: M.tres, per: 0.4, v: 3, rmax: 8, a: 0.8, p: 2.4 }), ...trem(t, { ate: M.tres - 0.3, per: 0.4, v: 2.4, rmax: 6, a: 0.7, p: 2.6 })]} rua={{ vidro }} ar={3}><Gritador />{gente}{carros}</Mundo></Treme>;
  }
  const q = t - SUB.janela5, fase = (j: Janela) => { const s = t - M.treme - (dJ(j) - dA) / V; return ((s % PER) + PER) % PER; };
  const vidro: EstadoVidro = (j) => [0.35 + 0.65 * Math.exp(-fase(j) / 0.14) * (t > M.treme - 0.02 ? 1 : 0.6), -1];
  return <Treme t={t} a={1 + 4 * pulso(t, M.treme, 0.35)}><Mundo t={t} cam={camFachada(alvo.p, -1, 7.6, q, 0.4 * punch(t, M.treme, 0.4))} cascas={trem(t, { t0: M.treme - dA / V - 30 * PER, per: PER, v: V, rmax: 30, a: 1.3, p: 2.2, n: 8 })} larg={0.8} rua={{ vidro }}><Gritador />{carros}</Mundo></Treme>;
};
// L6: aqui já dói: todos de joelhos, inteiros; corta para cima
export const P06: React.FC = () => {
  const t = useT(), k = t - PLANOS.p06, cascas = trem(t, { per: 0.42, v: 3.2, rmax: 9, a: 0.85, p: 2.3, f: 0.02 });
  const gente = <Gente ped={(i) => ({ pose: mixPose({ ...POSES.ouvido, tronco: POSES.ouvido.tronco + 0.06 * Math.sin(t * 9 + i) }, { ...POSES.joelhos, tronco: POSES.joelhos.tronco + 0.05 * Math.sin(t * 8 + i) }, mola(t, M.doi + [0, 0.23, 0.52][i], 0.4)), emp: 0.06 })} cao={{ vira: -2.2, baixa: 1 }} />, carros = <><Carro pos={CARRO_A} /><Carro pos={CARRO_B} rot={[0, Math.PI, 0]} tinta="#CFC3A6" /></>;
  const vidro: EstadoVidro = () => [0.45, -1];
  if (t < SUB.alto6) return <Treme t={t} a={2 + 3 * pulso(t, M.doi, 0.4)}><Mundo t={t} cam={cam({ dist: 9.6 - 0.4 * k, giro: -0.26 + 0.05 * k, elev: 0.38, fov: 40, e: 0.35 * punch(t, M.doi, 0.4) })} cascas={cascas} rua={{ vidro }} ar={3}><Gritador />{gente}{carros}</Mundo></Treme>;
  const q = t - SUB.alto6;
  return <Treme t={t} a={2 + 3 * pulso(t, M.caiu, 0.4)}><Mundo t={t} cam={cam({ dist: 13.5 - 0.7 * q, giro: 0.1 + 0.06 * q, elev: 1.12, fov: 40, e: 0.35 * punch(t, M.caiu, 0.4) })} cascas={cascas} rua={{ vidro }} ar={2.5}><Gritador />{gente}{carros}</Mundo></Treme>;
};
// L7: grito 4: o vidro estoura; corta para as janelas no instante do estouro
export const P07: React.FC = () => {
  const t = useT(), k = t - PLANOS.p07, alvo = janelaPerto(1, 3.45, -9), dA = dJ(alvo), V = 11, VQ = 30;
  const gente = <Gente ped={(i) => ({ pose: { ...POSES.joelhos, tronco: POSES.joelhos.tronco + 0.05 * Math.sin(t * 8 + i) }, emp: 0.06 })} cao={{ vira: -2.2, baixa: 1 }} />, carros = <><Carro pos={CARRO_A} /><Carro pos={CARRO_B} rot={[0, Math.PI, 0]} tinta="#CFC3A6" /></>;
  const vidro: EstadoVidro = (j) => { const s = t - (M.quatro + dJ(j) / V); return [s < 0 ? 0.4 : 1, t - (M.estoura + (dJ(j) - dA) / VQ)]; };
  const cascas = [...uma(t, M.quatro, V, 36, 1, 1.9, 0.05), ...trem(t, { t0: M.quatro, per: 0.36, v: 4, rmax: 11, a: 0.9, p: 2.1, f: 0.02 }), ...trem(t, { ate: M.quatro - 0.3, per: 0.42, v: 3.2, rmax: 9, a: 0.85, p: 2.3 }), ...uma(t, M.estoura - dA / VQ, VQ, 60, 1.3, 1.8, 0.04)];
  if (t < SUB.janela7) return <Treme t={t} a={2 + 5 * pulso(t, M.quatro, 0.5)}><Mundo t={t} cam={cam({ dist: 12.6 - 0.6 * k, giro: -0.16 + 0.03 * k, elev: 0.3, fov: 50, e: 0.45 * punch(t, M.quatro, 0.4) })} cascas={cascas} rua={{ vidro }} ar={3.5}><Gritador />{gente}{carros}</Mundo></Treme>;
  const q = t - SUB.janela7;
  return <Treme t={t} a={2 + 9 * pulso(t, M.estoura, 0.5)}><Mundo t={t} cam={camFachada(alvo.p, 1, 8.2, q, 0.5 * punch(t, M.estoura, 0.4))} cascas={cascas} larg={0.9} rua={{ vidro }}><Gritador />{carros}</Mundo></Treme>;
};
// L9 [virada]: grito 5: a onda engrossa e vira parede; arrasta o que está na rua; bate na câmera
const V9 = 3.2;
export const P09: React.FC = () => {
  const t = useT(), k = t - PLANOS.p09, R = Math.max(0, V9 * (t - M.cinco));
  const parede: CascaP[] = R > 0 ? [{ r: R, a: 1.25, p: 1.15, f: 0.13 }, { r: R * 0.9, a: 0.5, p: 2.2 }] : [], cascas = [...parede, ...trem(t, { ate: M.cinco - 0.4, per: 0.36, v: 4, rmax: 11, a: 0.9, p: 2.1 })];
  const leva = (r: number) => Math.max(0, R - r);
  const gente = <Gente ped={(i) => { const r = Math.hypot(PED[i].x, PED[i].z), d = leva(r); return d > 9 ? null : { pose: mixPose(POSES.joelhos, { ...POSES.mole, tronco: -0.5, hy: 0.7 }, c01(d * 2)), emp: 0.06 + d * 0.92 }; }} cao={leva(1.45) > 8 ? null : { vira: -2.2, baixa: 1 - c01(leva(1.45)), emp: leva(1.45) * 0.7 }} />;
  const rua: Partial<RuaP> = { ruina: 0.55, vidro: (j) => [1, t - (M.cinco + dJ(j) / V9)], poste: (i) => 0.6 * c01(leva(Math.hypot(POSTES[i].x, POSTES[i].z)) / 3), solto: (i, q) => { const d = leva(Math.hypot(q[0], q[1])); return { d: d * 0.9, sobe: 0.5 * Math.abs(Math.sin(d * 1.3)) * c01(d), gira: d * 1.1, dobra: c01(d / 1.6) }; } };
  const carros = <><Carro pos={[CARRO_A[0], CARRO_A[1], CARRO_A[2] - 0.5 * c01(leva(3) / 3)]} rot={[-0.1 * c01(leva(1.2)), 0, 0.03 * Math.sin(t * 30) * c01(leva(1.2))]} /><Carro pos={CARRO_B} rot={[0, Math.PI, 0]} tinta="#CFC3A6" /></>;
  if (t < SUB.lado9) return <Treme t={t} a={3 + 6 * pulso(t, M.cinco, 0.6)}><Mundo t={t} cam={cam({ dist: 21 - 0.8 * k, giro: -0.1 + 0.03 * k, elev: 0.62, fov: 48, e: 0.45 * punch(t, M.cinco, 0.4) })} cascas={cascas} larg={1.8} rua={rua} ar={4}><Gritador />{gente}{carros}</Mundo></Treme>;
  if (t < SUB.frente9) { const q = t - SUB.lado9; return <Treme t={t} a={4}><Mundo t={t} cam={cam({ dist: 16.5 - 0.5 * q, giro: 0.1 - 0.03 * q, elev: 0.07, fov: 46, e: 0.3 * punch(t, M.som9b, 0.4) })} cascas={cascas} larg={1.8} rua={rua} ar={4}><Gritador />{gente}{carros}</Mundo></Treme>; }
  const q = t - SUB.frente9;
  return <Treme t={t} a={5 + 10 * pulso(t, M.empurrao + 0.13, 0.5)}><Mundo t={t} cam={cam({ dist: 9.6 - 0.3 * q, giro: -0.12, elev: 0.03, fov: 50, e: 0.5 * punch(t, M.empurrao + 0.13, 0.4) })} cascas={cascas} larg={1.8} rua={rua} ar={5}><Gritador />{carros}</Mundo></Treme>;
};
// L10: o carro sai do chão; a parede racha
export const P10: React.FC = () => {
  const t = useT(), k = t - PLANOS.p10, cascas = trem(t, { per: 0.6, v: 5, rmax: 26, a: 1.15, p: 1.25, f: 0.08, fase: (M.sai % 0.6) - 0.24 });
  if (t < SUB.parede10) {
    const s = t - M.sai, cai = M.chao + 0.3 - M.sai, noAr = s <= 0 ? 0 : s < cai ? Math.sin((Math.PI * s) / cai) : 0, vai = s <= 0 ? 0 : Math.min(1, s / cai), depois = Math.max(0, s - cai);
    const carro = <Carro pos={[CARRO_A[0] + 0.5 * vai, -ALT + 2.5 * noAr + (s > cai ? 0.78 : 0.78 * vai), CARRO_A[2] - 4.2 * vai - 0.4 * c01(depois * 3)]} rot={[-0.5 * noAr + 0.1 * vai, 0.7 * vai, (Math.PI / 2 - 0.12) * vai + 0.05 * Math.exp(-depois * 6) * Math.sin(depois * 40)]} />;
    return <Treme t={t} a={3 + 6 * pulso(t, M.sai, 0.4) + 8 * pulso(t, M.chao + 0.3, 0.4)}><Mundo t={t} cam={cam({ dist: 12 - 0.6 * k, giro: 0.0 - 0.04 * k, elev: 0.3, fov: 34, e: 0.4 * punch(t, M.sai, 0.4) })} cascas={cascas} larg={1.7} rua={{ ...RUINA, rachas: null }} ar={4}><Gritador />{carro}<Carro pos={[-2.9, -ALT + 0.02, -19]} rot={[0, 2.5, 0.06]} tinta="#CFC3A6" /></Mundo></Treme>;
  }
  const q = t - SUB.parede10, alvo: Vec3 = [-FACH, 2.3, -6.5], kr = rampa(t, M.racha, M.racha + 0.55, linear), dA = Math.hypot(alvo[0], alvo[1], alvo[2]);
  return (
    <Treme t={t} a={2 + 9 * pulso(t, M.racha, 0.5)}>
      <Mundo t={t} cam={camFachada(alvo, -1, 8.6, q, 0.5 * punch(t, M.racha, 0.4))} cascas={[...uma(t, M.racha - dA / 12, 12, 40, 1.3, 1.5, 0.06), ...uma(t, M.racha - dA / 12 - 0.62, 12, 40, 1.1, 1.5, 0.06)]} larg={1.7} rua={{ ...RUINA, rachas: <><Rachadura lado={-1} y0={alvo[1]} z0={alvo[2]} k={kr} seed={3} tam={10} /><Rachadura lado={-1} y0={5.5} z0={-19} k={1} seed={7} tam={12} /></> }}>
        <Gritador /><CarrosRuina />
        <Inst g={G_CACO} m={M_REBOCO} k={null} n={46} f={(i, o) => { const s = t - (M.racha + 0.05 + hash(i, 3) * 0.6); if (s < 0) { o.scale.set(0, 0, 0); return; } const y0 = alvo[1] + (hash(i, 5) - 0.3) * 6, chao = -ALT + 0.2, tq = Math.sqrt((2 * (y0 - chao)) / 9.8), ss = Math.min(s, tq); o.position.set(-FACH + 0.15 + (0.6 + 1.6 * hash(i, 7)) * ss, y0 - 4.9 * ss * ss, alvo[2] + (hash(i, 9) - 0.5) * 5 + (hash(i, 11) - 0.5) * ss); o.rotation.set(ss * 5 * hash(i, 13), ss * 4, hash(i, 15) * 3); const e = 0.1 + 0.26 * hash(i, 17); o.scale.set(e, e * 0.5, e); }} />
      </Mundo>
    </Treme>
  );
};
const G_CACO = new THREE.BoxGeometry(1, 1, 1), M_REBOCO = new THREE.MeshStandardMaterial({ color: "#D8CCB0", roughness: 1 });
// L11: quem está na rua: a silhueta atravessada pela onda tomba de lado (sem sangue)
export const P11: React.FC = () => {
  const t = useT(), k = t - PLANOS.p11, ZS = 17, V = 6, PER = M.rua11 - 0.05 - M.pulmao;
  const cascas = trem(t, { t0: M.pulmao - ZS / V - 20 * PER, per: PER, v: V, rmax: 31, a: 1.2, p: 1.25, f: 0.07, n: 6 });
  const cai = rampa(t, M.rua11, M.rompe, quad), assenta = Math.exp(-Math.max(0, t - M.rompe) * 9) * Math.sin(Math.max(0, t - M.rompe) * 30) * 0.05;
  const pose = mixPose(mixPose(POSES.pe, { ...POSES.mole, cab: [0.5, 0.2] }, rampa(t, M.pulmao, M.pulmao + 0.3)), { ...POSES.mole, tronco: 0.1, ombroZ: [0.9, 0.3], coxa: [0.2, -0.3], joelho: [0.5, 0.9], tomba: -Math.PI / 2 + 0.06 }, cai);
  const pul = t < M.pulmao ? 1 : t < M.quem11 ? 0.62 + 0.3 * Math.sin((t - M.pulmao) * 40) : 0.6 * (1 - rampa(t, M.quem11, M.na11));
  return (
    <Treme t={t} a={2 + 4 * pulso(t, M.pulmao, 0.4) + 7 * pulso(t, M.rompe, 0.4)}>
      <Mundo t={t} cam={cam({ dist: 26 - 0.6 * k, giro: 0.0, elev: -0.045, e: 0.4 * punch(t, M.pulmao, 0.4) + 0.4 * punch(t, M.rompe, 0.5) })} cascas={cascas} larg={1.7} rua={RUINA} ar={4} nevoa={[30, 150]}>
        <Gritador /><CarrosRuina />
        <Boneco sil pose={{ ...pose, tomba: pose.tomba + assenta }} pos={[-0.55 + 0.06 * Math.sin(t * 7) * (1 - cai) * rampa(t, M.na11, M.rua11), -ALT, ZS]} pulmao={Math.max(0, pul) * (1 - cai)} />
        <Graos n={90} raio={0.05} tom="#B9A98A" f={(i) => { const s = t - M.rompe; if (s < 0 || s > 1.2) return null; const a = hash(i, 3) * 6.28, d = (0.3 + hash(i, 5) * 1.6) * Math.sqrt(s); return [0.4 + Math.cos(a) * d * 1.3, -ALT + 0.05 + hash(i, 7) * 0.6 * s * (1.4 - s), ZS + Math.sin(a) * d * 0.5]; }} />
      </Mundo>
    </Treme>
  );
};
// L12: a boca de longe, a rua destruída atrás; abre a boca pro sexto
export const P12: React.FC = () => {
  const t = useT(), k = t - PLANOS.p12, ab = 0.1 + 0.9 * mola(t, M.abre, 0.3);
  return (
    <Treme t={t} a={1 + 5 * pulso(t, M.sexto12, 0.4)}>
      <Mundo t={t} cam={cam({ dist: 8.2 - 1.1 * k - 0.6 * rampa(t, M.boca, M.sexto12), giro: 0.14 - 0.03 * k, elev: 0.03, fov: 34, e: 0.3 * punch(t, M.abre, 0.4) + 0.5 * punch(t, M.sexto12, 0.45) })} cascas={uma(t, M.sexto12, 0.5, 0.5, 1, 2.2)} rua={{ ...RUINA, poste: (i) => posteRuina(i) + 0.25 * rampa(t, M.voce12, M.voce12 + 0.5) * (i % 2), solto: (i) => ({ d: 5 + 9 * hash(i, 71), gira: 1 + 3 * hash(i, 73), dobra: 1 + (i === 3 ? 0.35 * mola(t, M.ai, 0.5) : 0) }) }} nevoa={[14, 95]} ar={3}>
        <Gritador abre={ab} pose={mixPose({ ...POSES.pe, tronco: 0.1, ombroZ: [0.2, 0.2] }, POSES.grita, rampa(t, M.abre - 0.1, M.abre + 0.25))} /><CarrosRuina />
        <Inst g={G_CACO} m={M_REBOCO} k={null} n={30} f={(i, o) => { const per = 1.1 + hash(i, 3) * 1.2, s = (t + hash(i, 5) * per) % per, lado = i % 2 ? 1 : -1, y0 = 5 + hash(i, 7) * 9, tq = Math.sqrt((2 * (y0 + ALT)) / 9.8); if (s > tq + 0.1) { o.scale.set(0, 0, 0); return; } const ss = Math.min(s, tq); o.position.set(lado * (FACH - 0.3 - 0.5 * ss), y0 - 4.9 * ss * ss, -3 - hash(i, 9) * 26); o.rotation.set(ss * 5, ss * 3, i); const e = 0.1 + 0.25 * hash(i, 11); o.scale.set(e, e * 0.6, e); }} />
        <Graos n={120} raio={0.022} tom="#D9CEB5" f={(i) => [(hash(i, 3) - 0.5) * 8 + 0.3 * Math.sin(t * 0.7 + i), -ALT + 0.2 + hash(i, 5) * 4.5 + 0.2 * Math.sin(t * 0.9 + i * 2), -1.5 - hash(i, 7) * 24 + 0.4 * t]} />
      </Mundo>
    </Treme>
  );
};
// L15 [revelação]: o sexto grito: a onda coral se parte em parede de pressão (por fora) e buraco de vácuo (por dentro)
const V15 = 4.5;
const M_VACUO = new THREE.MeshBasicMaterial({ color: "#FCF8EA", transparent: true, opacity: 0.5, depthWrite: false }), G_VACUO = new THREE.SphereGeometry(1, 64, 44);
export const P15: React.FC = () => {
  const t = useT(), k = t - PLANOS.p15, R = Math.max(0, V15 * (t - M.no15)), abre = rampa(t, M.sexto15, M.grito15 + 0.1), Rv = R * mix(0.97, 0.66, abre);
  const cascas: CascaP[] = R > 0 ? [{ r: R, a: 1.3, p: 1.05, f: 0.12 }, { r: Rv, a: 0.75 * abre, p: 3.6 }] : [];
  const grao = (i: number): Vec3 | null => { const p: Vec3 = [(hash(i, 3) - 0.5) * 7.4, -ALT + 0.15 + hash(i, 5) * 5.5, 13 - hash(i, 7) * 30], r0 = Math.hypot(p[0], p[1], p[2]); if (r0 >= R || R <= 0) return [p[0] + 0.1 * Math.sin(t * 2 + i), p[1] + 0.08 * Math.sin(t * 1.7 + i * 3), p[2]]; const r1 = Rv + (R - Rv) * (0.2 + 0.75 * hash(i, 9)), s = r1 / Math.max(0.2, r0), y = p[1] * s; return y < -ALT + 0.05 ? [p[0] * s, -ALT + 0.05 + hash(i, 11) * 0.3, p[2] * s] : [p[0] * s, y, p[2] * s]; };
  const miolo = (<>
    <Gritador /><CarrosRuina />
    {Rv > 0.05 ? <mesh geometry={G_VACUO} material={M_VACUO} scale={Rv * 0.985} renderOrder={26} /> : null}
    <Graos n={1100} raio={0.026} tom="#CDBFA2" f={grao} />
  </>);
  if (t < SUB.lado15) return <Treme t={t} a={3 + 12 * pulso(t, M.no15, 0.6)}><Mundo t={t} cam={cam({ dist: 22 - 1.0 * k, giro: 0.1 - 0.04 * k, elev: 0.55, fov: 48, e: 0.6 * punch(t, M.no15, 0.45) })} cascas={cascas} larg={2.2} rua={RUINA} ar={5} nevoa={[30, 150]}>{miolo}</Mundo></Treme>;
  const q = t - SUB.lado15;
  return <Treme t={t} a={4 + 8 * pulso(t, M.acaba, 0.5)}><Mundo t={t} cam={cam({ dist: 17.5 - 0.5 * q, giro: -0.12 + 0.04 * q, elev: 0.06, fov: 44, e: 0.5 * punch(t, M.acaba, 0.45) })} cascas={cascas} larg={2.2} rua={RUINA} ar={5} nevoa={[30, 150]}>{miolo}</Mundo></Treme>;
};

// =====================================================================================================================
// L8: O OUVIDO EM CORTE — a membrana do tímpano estufa e rompe (sem sangue)
// =====================================================================================================================
export const P08: React.FC = () => {
  const t = useT(), k = t - PLANOS.p08, V = 5.2, PER = 0.36, rompeu = t >= M.estoura8, rompe = rampa(t, M.estoura8, M.estoura8 + 0.2, linear);
  // as frentes batem na membrana (x = −0,15) a cada PER; a que chega em M.estoura8 rompe
  const frentes = Array.from({ length: 7 }, (_, j) => { const chega = M.estoura8 + (j - 4) * PER + (j > 4 ? 0 : 0), x = -0.15 + V * (t - chega) * (t > chega ? 0.75 : 1); if (x < -4.3) return { x, a: 0 }; if (chega < M.estoura8 - 0.01) return { x: Math.min(x, -0.15), a: x < -0.15 ? 1 : Math.max(0, 1 - (t - chega) / 0.14) }; return { x, a: x > 2.0 ? 0 : x > 0 ? 0.9 * (1 - x / 2.0) : 1 }; });
  const ult = ((t - M.estoura8) % PER + PER * 40) % PER, estufa = rompeu ? 0.6 * (1 - rompe) : Math.min(1, (0.35 + 0.65 * rampa(t, M.timpano, M.estoura8)) * (0.45 + 0.75 * Math.exp(-ult / 0.12)));
  return (
    <Treme t={t} a={1 + 3 * pulso(t, M.timpano, 0.3) + 9 * pulso(t, M.estoura8, 0.5)}>
      <Cena cam={{ ...cam({ centro: [0, 0, -0.5], dist: 17.5 - 4.2 * rampa(t, PLANOS.p08, M.estoura8) - 0.4 * k, giro: -0.6 + 0.05 * k, elev: 0.16, e: 0.3 * punch(t, M.timpano, 0.4) + 0.55 * punch(t, M.estoura8, 0.5) }), rolagem: -0.62 + 0.03 * k }} luz={[-0.45, 0.7, 0.7]} amb={0.6} dir={0.95} area={11} atras={<Fundo />} sobre={<FocoPonto r0={640} r1={1100} forca={5} />}>
        <Ouvido t={t} estufa={estufa} rompe={rompe} frentes={frentes} />
      </Cena>
    </Treme>
  );
};

// =====================================================================================================================
// L13 e L14: A FAIXA DE AR — apertado e solto; apertar não tem limite, soltar vira vácuo
// =====================================================================================================================
const LAMBDA = 3.2, KAPA = (2 * Math.PI) / LAMBDA, AMP = 0.42;
const CenaAr: React.FC<{ cam: Cam; children: React.ReactNode; boca?: number }> = ({ cam: c, children, boca = 1 }) => (
  <Cena cam={c} luz={[-0.3, 0.9, 0.5]} amb={0.62} dir={0.95} area={13} atras={<Fundo />} sobre={<FocoPonto r0={700} r1={1150} forca={4} />}>
    {children}
    <Cabeca abre={boca} r={[0, Math.PI / 2, 0]} p={[-FAIXA.meio - 1.2, 0, 0]} />
  </Cena>
);
export const P13: React.FC = () => {
  const t = useT(), k = t - PLANOS.p13, vel = LAMBDA / (2 * (M.solto - M.apertado)), s = vel * (t - M.apertado);
  const f = (x0: number) => x0 + AMP * Math.sin(KAPA * (x0 - s) + Math.PI);
  const faixas = [-3, -2, -1, 0, 1, 2, 3].map((n) => { const x = s + n * LAMBDA - Math.round(s / LAMBDA) * LAMBDA; return { x, larg: 0.95, a: Math.abs(x) > FAIXA.meio - 0.5 ? 0 : 0.36 + 0.3 * pulso(t, M.apertado, 0.5) * (Math.abs(x) < 0.8 ? 1 : 0) }; });
  const conteudo = <FaixaAr f={f} faixas={faixas} />;
  if (t < SUB.perto13) return <CenaAr cam={cam({ dist: 22 - 0.8 * k, giro: 1.38 - 0.04 * k, elev: 0.5, e: 0.25 * punch(t, M.ar13, 0.4) })}>{conteudo}</CenaAr>;
  const q = t - SUB.perto13;
  return <CenaAr cam={cam({ dist: 10 - 0.5 * q, giro: 0.6 - 0.08 * q, elev: 0.18, e: 0.4 * punch(t, M.apertado, 0.4) + 0.25 * punch(t, M.solto, 0.4) })}>{conteudo}</CenaAr>;
};
export const P14: React.FC = () => {
  const t = useT(), k = t - PLANOS.p14, ap = rampa(t, PLANOS.p14, M.limite), mais = rampa(t, M.limite, PLANOS.p15, linear), sq = mix(1, 0.24, ap) * (1 - 0.45 * mais), XC = -3;
  const f = (x0: number, i: number) => { if (x0 < 0) return XC + (x0 - XC) * sq + 0.02 * Math.sin(t * 30 + i); const ti = M.soltar + hash(i, 21) * (M.vacuo - M.soltar - 0.12), dt = t - ti; if (dt <= 0) return x0 + 0.05 * Math.sin(t * 5 + i); const x = x0 + dt * dt * 14 + dt * 1.5; return x > FAIXA.meio + 1.5 ? null : x; };
  const NE = 700, extra = (i: number): Vec3 | null => { const ti = PLANOS.p14 + 0.15 + hash(i, 31) * (PLANOS.p15 - PLANOS.p14 - 0.3), dt = t - ti; if (dt <= 0) return null; const alvo = XC + (hash(i, 33) - 0.5) * 6 * sq, x = Math.min(alvo, -FAIXA.meio - 0.6 + dt * 9); return [x, (hash(i, 35) * 2 - 1) * (FAIXA.alto - 0.08), (hash(i, 37) * 2 - 1) * (FAIXA.alto - 0.08)]; };
  const conteudo = <FaixaAr f={f} extra={extra} nExtra={NE} faixas={[{ x: XC, larg: 6 * sq + 0.3, a: mix(0.3, 0.78, 0.6 * ap + 0.4 * mais) + 0.1 * pulso(t, M.limite, 0.4) }]} moldura={[[-FAIXA.meio, 0], [0, FAIXA.meio]]} />;
  if (t < SUB.solta14) return <CenaAr cam={cam({ centro: [-0.5, 0, 0], dist: 25 - 0.9 * k, giro: 1.74 + 0.04 * k, elev: 0.5, e: 0.4 * punch(t, M.limite, 0.45) })}>{conteudo}</CenaAr>;
  const q = t - SUB.solta14;
  return <CenaAr cam={cam({ centro: [1.5, 0, 0], dist: 17 - 0.8 * q, giro: 1.42 - 0.05 * q, elev: 0.45, e: 0.35 * punch(t, M.vacuo, 0.45) })}>{conteudo}</CenaAr>;
};

/** capa: a boca em três quartos, a onda grossa saindo, a rua atrás */
export const CenaCapa: React.FC = () => {
  const t = 0.74;
  return <QuadroRosto t={t} cam={cam({ dist: 8.4, giro: 0.42, elev: -0.08 })} cascas={[...trem(t, { ...TREM_ROSTO, p: 1.9, f: 0.02, dir: 0.5 })]} ar={6} foco={[640, 1100, 4]} />;
};
