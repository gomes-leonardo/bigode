// Cenas S01–S09 do Short "roer unha" (60 fps) + o ROSTO do loop (S01 e S19 são a mesma cena: o fim da S19 mostra o rosto
// em τ = f − 2669, então o último quadro é o quadro 0). O 3D é Three.js do kit unha; o Palito é recorte 2D por cima.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mixCor as mixCor2 } from "../../kit/banho/base";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, G, Inst, c01, hash, lente, m3, mat, mix, mixCam, orbita, std } from "../../kit/banho/base";
import { CU, Microbios, PER, deriva, onda, type Micro } from "../../kit/unha/base";
import { DEDO_R, Dedo, Lasca, Y_BASE, centroLasca, fragGeo, naPele, ptsRachaPele, type UnhaP } from "../../kit/unha/dedo";
import { ARC, Arcada, BocaVidro, LASCA_DENTE, LascaDente, Mandibula } from "../../kit/unha/boca";
import { Bancada, Lupa, POTE, Pote, Sala } from "../../kit/unha/props";
import { BocaRoendo, GotaRosto, LuzTVRosto, PedacoUnha, Rotulos, type Tom } from "./desenho";
import { CABECA, E1, E1X, E3, MAO, PalMundo, lin, mixE, mola, pulso, sst, sua, tr, useP } from "./comum";
import { B, DURACAO, FPS, TRANS, TS, kTrans } from "./tempo";

type L = [number, string, Tom, number][];
const r = DEDO_R;

// =====================================================================================================================
// O ROSTO (S01 e fim da S19): close extremo do Palito em E1 ROENDO; quarto em bokeh; 6 micróbios na frente da lente
// =====================================================================================================================
export const ROSTO = { x: 540, y: 1000, D: 1150 } as const;
const DC = 1.3235, DY = 40 / (960 / (DC * Math.tan((17.5 * Math.PI) / 180)));
/** câmera do close: a cabeça (D = 0,5 m) projeta com 1150 px, centro em (540, 1000) */
export const CAMC: Cam = { pos: [CABECA[0], CABECA[1] + DY, CABECA[2] + DC], alvo: [CABECA[0], CABECA[1] + DY, CABECA[2]], fov: 35 };
/** câmera do plano aberto do começo da S19 */
export const CAMW: Cam = { pos: [CABECA[0] + 0.25, CABECA[1] + 0.22, CABECA[2] + 2.95], alvo: [CABECA[0], CABECA[1] - 0.32, CABECA[2]], fov: 60 };
/** quadro em que o push-in (T7) chega no close (a pose converge em 44,30 s) */
export const F_CONV = 2658;
export const camRosto = (f: number): Cam => (f < TRANS.T7.a ? CAMW : mixCam(CAMW, CAMC, kTrans("T7", f, F_CONV)));
const MICRO_LENTE: [number, number, number, number][] = [[128, 700, 62, 0], [962, 760, 74, 1], [112, 1262, 56, 1], [978, 1185, 66, 0], [250, 1672, 70, 0], [846, 1702, 60, 1]];
const MicrobiosLente: React.FC<{ t: number; s: number }> = ({ t, s }) => {
  const cam: Cam = { pos: [0, 0, 0], alvo: [0, 0, -1], fov: 40 }, h = Math.tan((20 * Math.PI) / 180);
  const m = (i: number): Micro => { const [px, py, pr, tipo] = MICRO_LENTE[i], d = 0.36 + 0.04 * i, k = (d * h) / 960, dv = deriva(i, t, 0.006, 7);
    return { p: [(px - 540) * k + dv[0], (960 - py) * k + dv[1], -d + dv[2] * 0.3], r: pr * k * (tipo ? 0.62 : 1), tipo: tipo as 0 | 1, dir: [Math.cos(i * 1.7 + 0.3 * onda(t, PER.p267, i)), Math.sin(i * 1.7), 0.3], s, fase: i * 1.3 }; };
  return (<CenaB cam={cam} transparente alvo={[0, 0, -0.4]} area={0.4} chave={1.1} near={0.05}>
    <Microbios n={6} m={m} t={t} cilios={10} brilho={0.34} />
  </CenaB>);
};
/** a cena do rosto no quadro f do vídeo (S01: f = 0…101; S19: o push-in e, nos últimos quadros, τ = f − 2669) */
export const RostoCena: React.FC<{ f: number; semMicro?: boolean }> = ({ f, semMicro = false }) => {
  const s19 = f > 200, tau = s19 ? f - (DURACAO - 1) : f, t = tau / FPS, tg = f / FPS, b = B.s01, c = B.s19;
  const cam = s19 ? camRosto(f) : CAMC, e = s19 ? (f < TRANS.T7.a ? 0 : kTrans("T7", f, F_CONV)) : 1;
  // expressão: S01 = E1 → E1X (0,75 s); S19 = E3 (vinda da S18) → E1 em 43,95 s
  const expr = s19 ? mixE(E3, E1, tr(tg, c.e1, 16)) : mixE(E1, E1X, tr(t, b.arregala, 12));
  // a boca roendo: no quadro 0 já está; na S19 o polegar encosta nos dentes em 43,15 s
  const kB = s19 ? tr(tg, c.encosta, 16) : 1, pol = s19 ? tr(tg, c.encosta - 0.12, 16) : 1;
  const aperto = s19 ? 0 : Math.max(pulso(t, b.morde - 0.04, 0.22), pulso(t, b.voa - 0.04, 0.22));
  // a mão: S19 parada no queixo (tremendo 2 px) → retoma até o punho do quadro 0
  const kM = s19 ? sua(tg, c.retoma, c.retoma + 0.45) : 1, D0 = 1150;
  const treme = s19 ? (1 - kM) * (2 / D0) * Math.sin((2 * Math.PI * tg) / (10 / 60)) : 0;
  const alvo: [number, number] = [mix(MAO.queixo[0], MAO.boca[0], kM) + treme, mix(MAO.queixo[1], MAO.boca[1], kM)];
  // o fiapo: no quadro 0 sai da boca; em 0,35 s salta 40 px e some (12 quadros); na S19 volta a crescer em 43,70 s
  const sj = s19 ? 0 : tr(t, b.morde, 12), fiapo: [number, number, number] = [0.165 + (28 / D0) * sj, -0.004 - (28 / D0) * sj, s19 ? tr(tg, 43.7, 14) : 1 - sj];
  // suor: na S19 entra com a E1; gota A e B escorrem devagar (fase 0 no quadro 0); a gota C cai da testa em 1,10 s
  const sv = s19 ? tr(tg, c.e1, 16) : 1, mv = s19 ? mola(tg, c.encosta, 0.5) : 1;
  const blur = 14 * e, tv = s19 ? 1 - e : 0, push = s19 ? 1 : 1 + 0.06 * c01(tau / 101);
  return (<AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "540px 1000px" }}>
    <AbsoluteFill style={{ filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <CenaB cam={cam} alvo={[0, 0.8, 0]} area={2.6} chave={0.8} amb={0.75} rim={0.6} near={0.05} nevoa={[3, 9]}>
        <Sala tv={s19 ? 0.85 * (1 - e) : 0} abajur={1} />
      </CenaB>
    </AbsoluteFill>
    <PalMundo cam={cam} expr={expr} t={t} alvoD={alvo} cotD={1} boca={1 - kB} semente={2} sombra={false} filhos={(x, y, D) => {
      const k = D / 1150, pu: [number, number] = [x + alvo[0] * D, y + alvo[1] * D];
      const gA = y - 0.36 * D + (0.05 + 0.02 * t) * D, gB = y - 0.3 * D + (0.08 + 0.016 * t) * D;
      const gC = !s19 && t >= b.gota ? y - 0.42 * D + 0.42 * D * Math.min(1, (t - b.gota) / 0.5) ** 1.6 : null;
      const pv = !s19 && t >= b.voa ? c01((t - b.voa) / 0.28) : 0;
      return (<>
        <LuzTVRosto x={x} y={y} D={D} a={tv * 0.9 * (0.78 + 0.12 * onda(tg, PER.p89, 0.4) + 0.1 * onda(tg, 0.5, 1.1))} />
        <BocaRoendo x={x} y={y} D={D} k={kB} punho={pu} pol={pol} aperto={aperto} fiapo={fiapo} />
        {sv > 0.01 ? <><GotaRosto x={x - 0.33 * D} y={gA} s={36 * k * sv} rastro={60 * k} /><GotaRosto x={x + 0.36 * D} y={gB} s={32 * k * sv} rastro={50 * k} /></> : null}
        {gC !== null ? <GotaRosto x={x + 0.22 * D} y={gC} s={34 * k * tr(t, b.gota, 10)} rastro={Math.min(160 * k, gC - (y - 0.42 * D))} /> : null}
        {pv > 0 && pv < 1 ? <PedacoUnha x={x + 0.1 * D - 560 * pv * pv} y={y + 0.24 * D + 820 * pv * pv} s={(1.4 + 5 * pv * pv) * k} rot={-30 - 260 * pv} /> : null}
      </>);
    }} />
    {semMicro ? null : <MicrobiosLente t={t} s={mv} />}
  </AbsoluteFill>);
};
export const S01: React.FC = () => { const { f } = useP(1); return <RostoCena f={f} />; };

// =====================================================================================================================
// S02 — macro da ponta do dedo (85 mm) → T1: órbita de 58° em volta da ponta + dolly até o vão debaixo da unha + mergulho
// na caverna de micróbios (~150 instâncias). A curva cubic-bezier(0.45,0,0.15,1) com 2,1 s limita a órbita a ~60° (90°/s).
// =====================================================================================================================
const UNHA02: UnhaP = { livre: 0.42, roida: 0.9, abre: 1 };
const CAV: Vec3 = [0, -0.56 * r, 0.985 * r];
export const cam02 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T1", f), pre = 0.012 * lin(t, B.s02.dedo, B.s02.t1);
  const el = mix(0.36 + pre, 0.36 + (58 * Math.PI) / 180, k), alvo = m3([0, -0.011, 0.004], CAV, Math.pow(k, 1.6));
  const dist = mix(0.112, 0.0, k) + 0.0036 * k, fov = mix(lente(85), lente(30), sst(k, 0.35, 1));
  const c = orbita(alvo, dist, 0.18 * (1 - k), el, fov);
  // depois de T1: a câmera flutua devagar (drift periódico)
  const fl = lin(t, B.s02.fimT1 - 0.2, B.s02.fimT1 + 0.2), d = 0.00025 * fl;
  return { ...c, pos: [c.pos[0] + d * onda(t, PER.p178), c.pos[1] + 0.6 * d * onda(t, PER.p267, 1), c.pos[2] + 0.4 * d * onda(t, PER.p445)] };
};
/** os micróbios da caverna (coordenadas do dedo): entre a pele e a parte de baixo da unha */
const microCaverna = (i: number, t: number, giro: number): Micro => {
  const y = mix(-0.14 * r, -0.86 * r, Math.sqrt(hash(i, 3))), th0 = mix(-0.85, 0.85, hash(i, 4)) + giro * (1 - 0.5 * hash(i, 5));
  const rs = Math.sqrt(Math.max(0, r * r - (y + r) ** 2)), ri = 1.035 * r + 0.13 * r * c01((y + 0.9 * r) / (0.9 * r)) ** 2 - 0.00065, rm = 0.00007 + 0.00008 * hash(i, 6);
  const rr = mix(rs + rm * 1.2, ri - rm * 1.2, 0.15 + 0.7 * hash(i, 7)), dv = deriva(i, t, 0.00006, 11);
  return { p: [rr * Math.sin(th0) + dv[0], y + dv[1], rr * Math.cos(th0) + dv[2]], r: rm, tipo: hash(i, 8) > 0.55 ? 1 : 0, dir: [Math.cos(i), Math.sin(i * 0.7) * 0.6, Math.sin(i)], fase: i * 0.9 };
};
export const S02: React.FC = () => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), k = kTrans("T1", f);
  const entra = mola(t, b.dedo - 0.13, 0.55), dy = -0.012 * (1 - entra);
  const giro = 0.55 * sua(t, b.nuvem, b.nuvem + 0.9) + 0.06 * onda(t, PER.p267);
  const dist = Math.hypot(cam.pos[0] - cam.alvo[0], cam.pos[1] - cam.alvo[1], cam.pos[2] - cam.alvo[2]);
  const varre = mix(-0.05, 0.05, sua(t, b.dedo, b.dedo + 0.6));
  // os primeiros micróbios que passam na lente (3,62 s) e o grande que se divide (4,70 s): perto da câmera
  const fwd = [cam.alvo[0] - cam.pos[0], cam.alvo[1] - cam.pos[1], cam.alvo[2] - cam.pos[2]], nf = Math.hypot(...fwd) || 1, F = fwd.map((v) => v / nf);
  const lado = [F[2], 0, -F[0]], nl = Math.hypot(...lado) || 1, R = lado.map((v) => v / nl);
  const perto = (i: number): Micro | null => {
    if (i < 3) { const u = lin(t, b.dentro + i * 0.13, b.dentro + i * 0.13 + 0.7); if (u <= 0 || u >= 1) return null; const d = 0.0011 + 0.0003 * i, x = mix(-1, 1, u) * d * 0.7;
      return { p: [cam.pos[0] + F[0] * d + R[0] * x, cam.pos[1] + F[1] * d + 0.0002 * (i - 1), cam.pos[2] + F[2] * d + R[2] * x], r: 0.00011, tipo: i === 1 ? 1 : 0, dir: [R[0], 0.3, R[2]], s: Math.sin(Math.PI * u) ** 0.5, fase: i }; }
    const u = lin(t, b.divide - 0.25, b.divide + 0.75); if (u <= 0 || u >= 1) return null; const d = 0.0016, x = mix(-1.1, 1.1, u) * d * 0.55;
    return { p: [cam.pos[0] + F[0] * d + R[0] * x, cam.pos[1] + F[1] * d - 0.0002, cam.pos[2] + F[2] * d + R[2] * x], r: 0.00016, tipo: 0, dir: [R[0], 0, R[2]], div: mola(t, b.divide, 0.5, 0.5), s: Math.min(1, Math.sin(Math.PI * u) * 2), fase: 3 };
  };
  const lista: L = [[b.texto, "NA SUA BOCA?", "germe", 330], [b.dentro, "ESTUDO COM CRIANÇAS", "claro", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, -0.008, 0.004]} area={0.03} chave={1.05} amb={0.6} near={Math.max(0.00003, dist / 120)} far={2} nevoa={k > 0.6 ? [0.004, 0.012 + 0.2 * (1 - k)] : null} fundo="#1B110B">
      <group position={[0, dy, 0]}>
        <Dedo unha={UNHA02} fiapo={0.25 * Math.sin(Math.PI * lin(t, b.fiapo, b.fiapo + 0.5)) * Math.sin((2 * Math.PI * (t - b.fiapo)) / 0.25)} comp={6} chave="s02" />
        <Microbios n={150} m={(i) => microCaverna(i, t, giro)} t={t} cilios={8} brilho={0.45} />
        <pointLight position={[0, -0.45 * r, 0.96 * r]} color="#FFB872" intensity={0.0012 * c01(k * 2)} distance={0.012} decay={2} />
      </group>
      <pointLight position={[varre, 0.02, 0.03]} color="#FFE7A8" intensity={0.05 * (1 - k)} distance={0.2} decay={2} />
      <Microbios n={4} m={perto} t={t} cilios={10} brilho={0.4} />
    </CenaB>
    <Rotulos t={t} lista={lista} tam={72} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — bancada escura-quente, TRÊS POTES de vidro transmissivo; dolly lento da esquerda para a direita (50 mm)
// =====================================================================================================================
const POTES3: Vec3[] = [[-0.12, 0, 0.0], [0, 0, 0], [0.12, 0, 0]];
export const Potes3Cena: React.FC<{ t: number; tl?: number; cam: Cam; enche: [number, number, number]; brilho: [number, number, number]; entra?: number[] }> = ({ t, cam, enche, brilho, entra = [1, 1, 1] }) => (
  <CenaB cam={cam} alvo={[0, 0.06, 0]} area={0.35} chave={1.05} near={0.02} nevoa={[1.2, 3.5]}>
    <Bancada w={2.4} d={1.2} />
    {POTES3.map((p, i) => <Pote key={i} p={[p[0] + 0.5 * (1 - entra[i]), p[1], p[2]]} s={1.55} t={t} enche={enche[i]} brilho={brilho[i]} sem={i * 13} chave={`p3${i}`} nMicro={30} />)}
  </CenaB>
);
export const S03: React.FC = () => {
  const { t } = useP(3), b = B.s03;
  const dl = sua(t, TS(3), TS(4)) , av = sua(t, b.limpo, TS(4) + 0.3);
  const cam = orbita([mix(-0.07, 0.03, dl) - 0.03 * av, 0.075, 0], mix(0.8, 0.72, dl) * (1 - 0.08 * av), 0.32 + 0.04 * dl, 0.2, lente(50));
  const entra = [0, 1, 2].map((i) => mola(t, b.potes - 0.1 + (i * 5) / 60, 0.55));
  const lista: L = [[b.texto, "2 DE CADA 3", "germe", 330]];
  return (<AbsoluteFill>
    <Potes3Cena t={t} cam={cam} enche={[sua(t, b.enche1, b.enche1 + 0.55), sua(t, b.enche2, b.enche2 + 0.5), 0]} brilho={[c01(sua(t, b.enche2, b.enche2 + 0.2)), c01(sua(t, b.enche2, b.enche2 + 0.2)), 0]} entra={entra} />
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — close lateral da BOCA DE VIDRO (50 mm), dolly lento; chuva de 20 micróbios na língua e nos dentes; divisão
// =====================================================================================================================
const POUSO: Vec3[] = Array.from({ length: 20 }, (_, i) => { const a = (hash(i, 41) - 0.5) * 1.5, na = i % 3 === 0; return na ? [ARC.R * 1.0 * Math.sin(a), 0.0055 + 0.0006 * hash(i, 42), ARC.R * Math.cos(a) + 0.0015] : [0.013 * (hash(i, 43) - 0.5) * 1.6, -0.0022 + 0.0015 * hash(i, 44), 0.004 + 0.016 * hash(i, 45)]; });
export const S04: React.FC = () => {
  const { t } = useP(4), b = B.s04;
  const entra = mola(t, b.boca - 0.08, 0.6), dl = sua(t, TS(4), TS(5));
  const cam = orbita([0.004 + mix(-0.004, 0.006, dl), -0.001, 0.012], 0.16 - 0.01 * dl, 0.62 + 0.06 * dl, 0.3, lente(50));
  const verde = sua(t, b.dentes, b.dentes + 20 / 60);
  const micro = (i: number): Micro | null => {
    if (i < 20) { const t0 = b.chuva + 0.022 * i, u = c01((t - t0) / 0.42); if (t < t0) return null; const p = POUSO[i], y = p[1] + 0.07 * (1 - u) ** 2 + 0.002 * Math.max(0, Math.sin(Math.PI * c01((t - t0 - 0.42) / 0.2))) * 0.5;
      return { p: [p[0], y, p[2]], r: 0.0011, tipo: i % 4 === 1 ? 1 : 0, dir: [Math.cos(i), 0.2, Math.sin(i)], s: c01(u * 3), fase: i, div: i === 3 ? mola(t, b.divide, 0.45, 0.5) : 0 }; }
    if (i === 20) { if (t < b.divide + 0.22) return null; return { p: [POUSO[3][0] + 0.0012, POUSO[3][1], POUSO[3][2] + 0.0018], r: 0.0011, tipo: 0, dir: [0.2, 0, 1], div: mola(t, b.divide + 0.22, 0.45, 0.5), s: 1, fase: 8 }; }
    const j = i - 21, a = (j / 8 - 0.5) * 1.6, s = mola(t, b.dentes + 0.03 * j, 0.45); if (s <= 0.001) return null;
    return { p: [(ARC.R + 0.0006) * Math.sin(a), 0.0012 * (j % 2 ? 1 : -1), (ARC.R + 0.0006) * Math.cos(a)], r: 0.0009, tipo: 0, s, fase: j * 2 };
  };
  const lista: L = [[b.texto, "BACTÉRIA DE INTESTINO", "germe", 330], [b.dentes, "NA BOCA", "germe", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, 0.01]} area={0.08} chave={1.0} near={0.005} nevoa={[0.4, 1.2]}>
      <group position={[0.09 * (1 - entra), 0, 0]}>
        <BocaVidro abre={0.016} verde={verde} />
        <Microbios n={29} m={micro} t={t} cilios={8} brilho={0.35} />
      </group>
    </CenaB>
    <Rotulos t={t} lista={lista} tam={70} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — DEZ POTES em grade 5×2 vista de cima inclinada 25° (50 mm), dolly lento; 1 pote verde; a lupa passa
// =====================================================================================================================
const GRADE: Vec3[] = Array.from({ length: 10 }, (_, i) => [(i % 5 - 2) * 0.1, 0, (Math.floor(i / 5) - 0.5) * 0.12]);
const VERDE = 9; // o do canto (da frente, à direita)
export const S05: React.FC = () => {
  const { t } = useP(5), b = B.s05, dl = sua(t, TS(5), TS(6)) + 0.4 * sua(t, b.limpos, b.limpos + 0.6);
  const cam = orbita([0.02 * dl, 0.03, 0.01], mix(1.0, 0.82, dl / 1.4), 0.08, (25 * Math.PI) / 180 + 0.62, lente(50));
  const limpo = sua(t, b.limpos, b.limpos + 0.3), pulsoV = 0.25 * (pulso(t, b.lupa, 0.22) + pulso(t, b.lupa + 0.25, 0.22));
  const lu = lin(t, b.lupa, b.lupa + 0.75);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.05, 0]} area={0.4} chave={1.0} near={0.02} nevoa={[1.4, 3.2]}>
      <Bancada w={2.6} d={1.4} />
      {GRADE.map((p, i) => { const ord = Math.floor(i / 5) === 0 ? i % 5 : 5 + (i % 5), s = mola(t, b.potes + (ord * 4) / 60, 0.5);
        return (<group key={i}>
          <Pote p={p} s={s * (1 + (i === VERDE ? pulsoV * 0.12 : 0))} t={t} enche={i === VERDE ? sua(t, b.acende, b.acende + 0.4) : 0} brilho={i === VERDE ? sua(t, b.acende, b.acende + 0.3) + pulsoV : 0} sem={i * 7} chave={`p5${i}`} nMicro={22} />
          {s > 0.001 && limpo > 0.001 ? <mesh geometry={G("limpoG", () => new THREE.SphereGeometry(1, 20, 14))} material={mat(`limpoM${i}`, () => new THREE.MeshBasicMaterial({ color: CU.ceu, transparent: true, opacity: 0, depthWrite: false }))} position={[p[0], 0.03, p[2]]} scale={[0.026 * s, 0.022 * s, 0.026 * s]} ref={(m) => { if (m) (m.material as THREE.MeshBasicMaterial).opacity = 0.32 * limpo * (i === VERDE ? 1 - sua(t, b.acende, b.acende + 0.3) : 1); }} /> : null}
        </group>); })}
      <Lupa p={[GRADE[VERDE][0] + mix(0.36, -0.42, lu), 0.16, GRADE[VERDE][2] + 0.03]} rot={[-1.1, 0, 0.2]} s={lu > 0 && lu < 1 ? 1.4 : 0} />
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "SE NÃO ROEM", "ceu", 330], [b.texto2, "MENOS DE 1 EM 10", "claro", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — MOMENTO-CHAVE: macro lateral (85 mm) dos incisivos mordendo a unha: racha, lasca em câmera lenta com fragmentos,
// rachadinhas coral na pele → T2: dolly pela borda da unha e mergulho na rachadinha maior (match cut para S07)
// =====================================================================================================================
const UNHA06: UnhaP = { livre: 0.75, roida: 0.35, vC: 0.32 };
const DEDO06: { p: Vec3; rot: Vec3 } = { p: [0, -0.0094, 0.0245], rot: [-Math.PI / 2, 0, 0] };
/** ponto do dedo (coordenadas locais) → mundo (rotação de −90° em X) */
const mundo06 = (q: Vec3, dz = 0): Vec3 => [q[0] + DEDO06.p[0], q[2] + DEDO06.p[1], -q[1] + DEDO06.p[2] + dz];
const CAM06 = (t: number) => orbita([0.0, -0.0022, 0.0255], 0.078 - 0.004 * lin(t, B.s06.entra, B.s06.t2), Math.PI / 2 - 0.3, 0.13, lente(85));
const RACHA_M = (() => { const pts = ptsRachaPele(0), m = pts[1]; const th = Math.atan2(m[0], m[2]); return { p: mundo06(m), n: [Math.sin(th), Math.cos(th), 0] as Vec3 }; })();
export const cam06 = (f: number): Cam => {
  const t = f / FPS, c0 = CAM06(Math.min(t, TS(6) + 1.85)), k = kTrans("T2", f);
  if (k <= 0) return c0;
  const fim: Cam = { pos: [RACHA_M.p[0] + RACHA_M.n[0] * 0.00042, RACHA_M.p[1] + RACHA_M.n[1] * 0.00042, RACHA_M.p[2] - 0.0002], alvo: [RACHA_M.p[0] - RACHA_M.n[0] * 0.0006, RACHA_M.p[1] - RACHA_M.n[1] * 0.0006, RACHA_M.p[2] + 0.0005], fov: lente(40) };
  // passa pela borda da unha (ponto de controle) antes de mergulhar
  const ctl: Vec3 = [0.018, 0.003, 0.03], q = (a: number, b: number, c: number) => (1 - k) * (1 - k) * a + 2 * k * (1 - k) * b + k * k * c;
  return { pos: [q(c0.pos[0], ctl[0], fim.pos[0]), q(c0.pos[1], ctl[1], fim.pos[1]), q(c0.pos[2], ctl[2], fim.pos[2])], alvo: m3(c0.alvo, fim.alvo, k), fov: mix(c0.fov ?? 24, fim.fov ?? 40, k) };
};
const FRAG = 26;
export const MordidaCena: React.FC<{ f: number; t: number; cam: Cam; capa?: boolean }> = ({ f, t, cam, capa = false }) => {
  const b = B.s06, entra = mola(t, b.entra - 0.05, 0.6), fecha = sua(t, b.fecha - 0.1, b.fecha), recuo = 0.00025 * pulso(t, b.fecha, 0.3);
  const racha = sua(t, b.fecha, b.fecha + 0.18), solta = t >= b.lasca, ul = c01((t - b.lasca) / 3.6); // câmera lenta (0,3×)
  const unha: UnhaP = { ...UNHA06, v: solta ? 1 : 0 };
  const cl = centroLasca(UNHA06), cw = mundo06(cl), voo: Vec3 = [cw[0] + 0.03 * ul, cw[1] + 0.05 * ul + 0.002 * Math.sin(ul * 6), cw[2] + 0.004 * ul];
  const dist = Math.hypot(cam.pos[0] - cam.alvo[0], cam.pos[1] - cam.alvo[1], cam.pos[2] - cam.alvo[2]);
  const rachaPele = sua(t, b.rachas, b.rachas + 20 / 60), corredor = sua(t, b.texto2, b.dentro);
  const frag = (i: number, o: THREE.Object3D) => { const u = c01((t - b.lasca - 0.02 * hash(i, 1)) / 3.0); if (t < b.lasca || u >= 1) { o.scale.set(0, 0, 0); return; }
    const v: Vec3 = [(hash(i, 2) - 0.2) * 0.012, (hash(i, 3) - 0.1) * 0.014, (hash(i, 4) - 0.5) * 0.01]; o.position.set(cw[0] + v[0] * u, cw[1] + v[1] * u - 0.004 * u * u, cw[2] + v[2] * u); o.rotation.set(u * 9 * hash(i, 5), u * 7, u * 5 * hash(i, 6));
    const s = (0.00012 + 0.00014 * hash(i, 7)) * Math.min(1, u * 12) * Math.min(1, (1 - u) * 6); o.scale.set(s, s, s); };
  return (<CenaB cam={cam} alvo={[0, 0, 0.026]} area={0.03} chave={1.1} amb={0.75} rim={1.2} near={Math.max(0.00004, dist / 150)} far={1} fundo="#22150D" nevoa={[0.09, 0.3]}>
    <Arcada sup abre={0.0003 * (1 - fecha) + 0.00005} chave="s6" />
    <Arcada sup={false} abre={0.0031 - 0.0003 * fecha} chave="i6" />
    <group position={[DEDO06.p[0], DEDO06.p[1], DEDO06.p[2] + 0.02 * (1 - entra) + recuo]} rotation={DEDO06.rot}>
      <Dedo unha={unha} racha={racha} rachaPele={capa ? 0 : rachaPele} corredor={corredor} comp={6} chave="s06" coral={0.25 * rachaPele} />
    </group>
    {solta && ul < 1 ? <Lasca unha={UNHA06} p={voo} rot={[-Math.PI / 2 + ul * 2.2, ul * 1.4, ul * 3.1]} /> : null}
    <Inst g={fragGeo()} m={mat("fragUnha", () => new THREE.MeshStandardMaterial({ color: CU.unhaL, roughness: 0.3 }))} n={FRAG} f={frag} />
    <mesh geometry={G("sombraContato", () => new THREE.CircleGeometry(1, 32))} material={mat("sombraC", () => new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.28, depthWrite: false }))} position={[0, -0.0186, 0.03]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.014, 0.022, 1]} />
  </CenaB>);
};
export const S06: React.FC = () => {
  const { f, t } = useP(6), b = B.s06;
  return (<AbsoluteFill>
    <MordidaCena f={f} t={t} cam={cam06(f)} />
    <Rotulos t={t} lista={[[b.texto, "RACHADINHAS", "coral", 330], [b.texto2, "NA PELE", "coral", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — MATCH CUT: o corte da pele (bolo de 3 camadas arredondadas bege e rosa) com a rachadura como corredor aberto;
// 5 micróbios entram em fila, espalham-se debaixo da pele e se dividem (2, 4, 8); a pele vai para coral; a câmera recua
// =====================================================================================================================
const CAM_L = { h1: 0.07, h2: 0.15, h3: 0.2, w: 1.2, d: 0.34 } as const;
const PeleCorte07: React.FC<{ gap: number; coral: number; t: number }> = ({ gap, coral }) => {
  const c1 = mixCor2(CU.bege, "#F2B6A6", coral * 0.6), c2 = mixCor2("#EFA79C", CU.coral, coral), c3 = mixCor2("#D98C82", "#E0705E", coral * 0.8);
  const m1 = mat("pc1", () => new THREE.MeshStandardMaterial({ roughness: 0.55 })), m2 = mat("pc2", () => new THREE.MeshPhysicalMaterial({ roughness: 0.35, transparent: true, opacity: 0.62, clearcoat: 0.6, depthWrite: false })), m3c = mat("pc3", () => new THREE.MeshStandardMaterial({ roughness: 0.6 }));
  m1.color.set(c1); m2.color.set(c2); m3c.color.set(c3);
  const W = (CAM_L.w - gap) / 2, bloco = (w: number, h: number) => G(`bl${w.toFixed(3)}_${h}`, () => new RoundedBoxGeometry(w, h, CAM_L.d, 6, Math.min(0.03, h * 0.4)));
  return (<group>
    {[-1, 1].map((s) => (<group key={s} position={[s * (gap / 2 + W / 2), 0, 0]}>
      <mesh geometry={bloco(W, CAM_L.h1)} material={m1} position={[0, -CAM_L.h1 / 2, 0]} castShadow receiveShadow />
      <mesh geometry={bloco(W, CAM_L.h2)} material={m2} position={[0, -CAM_L.h1 - CAM_L.h2 / 2 + 0.004, 0]} />
    </group>))}
    <mesh geometry={bloco(CAM_L.w, CAM_L.h2 * 0.45)} material={m2} position={[0, -CAM_L.h1 - CAM_L.h2 * 0.775 + 0.004, 0]} />
    <mesh geometry={bloco(CAM_L.w, CAM_L.h3)} material={m3c} position={[0, -CAM_L.h1 - CAM_L.h2 - CAM_L.h3 / 2 + 0.008, 0]} castShadow receiveShadow />
  </group>);
};
export const cam07 = (t: number): Cam => { const dl = sua(t, TS(7), TS(8)), rec = sua(t, B.s07.recua, TS(8) + 0.25); return orbita([mix(-0.05, 0.05, dl), -0.09 + 0.02 * rec, 0], mix(0.72, 0.7, dl) + 0.75 * rec, 0.18 + 0.1 * rec, 0.1 + 0.25 * rec, lente(50)); };
export const S07: React.FC = () => {
  const { t } = useP(7), b = B.s07, cam = cam07(t);
  const gap = mix(0.012, 0.05, mola(t, b.abre - 0.05, 0.5)), coral = sua(t, b.inflama, b.inflama + 20 / 60);
  const fila = (i: number, j: number): Vec3 => { // micróbio i (0–4) entrando pelo corredor; j = folha da divisão (0–7)
    const ti = b.fila + 0.09 * i, u = c01((t - ti) / 0.7), yIn = mix(0.1, -CAM_L.h1 - 0.03, Math.min(1, u * 1.3)), xs = c01((t - b.espalha) / 0.5);
    const alvoX = (i - 2) * 0.09, x = mix(0, alvoX, 1 - (1 - xs) ** 3), y = yIn - 0.035 * xs * (0.5 + 0.5 * hash(i, 3));
    const off = [0, 1, 2].map((l) => (((j >> l) & 1) ? 1 : -1) * 0.022 * (1 / (l + 1)) * mola(t, b.espalha + 0.2 * l, 0.45, 0.5));
    return [x + off[0] + off[2] * 0.6, y + off[1] * 0.8, 0.03 * (i % 2 ? 1 : -1) + off[2] * 0.4 + 0.12];
  };
  const micro = (k: number): Micro | null => { const i = Math.floor(k / 8), j = k % 8; if (t < b.fila + 0.09 * i - 0.25) return null; const s = c01((t - (b.fila + 0.09 * i - 0.25)) / 0.25);
    return { p: fila(i, j), r: 0.011, tipo: 0, s: s * s * (3 - 2 * s), fase: i * 2 + j, dir: [1, 0.3, 0] }; };
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, -0.1, 0]} area={0.8} chave={0.95 + 0.15 * sua(t, b.abre, b.abre + 0.2)} near={0.02} nevoa={[1.5, 4]} fundo="#1E120C">
      <PeleCorte07 gap={gap} coral={coral} t={t} />
      <Microbios n={40} m={micro} t={t} cilios={8} brilho={0.38} />
      {coral > 0.01 ? <mesh geometry={G("bordaCoral", () => new THREE.TorusGeometry(1, 0.012, 8, 64))} material={mat("bordaCoralM", () => new THREE.MeshBasicMaterial({ color: CU.coral, transparent: true, opacity: 0.0 }))} position={[0, 0.001, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.62, 0.2, 1]} ref={(m) => { if (m) (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * sua(t, b.recua, b.recua + 0.3); }} /> : null}
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "ENTRAM BACTÉRIAS", "germe", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — o DEDO inteiro (85 mm, três quartos): incha com mola, fica coral, pulsa 2× e nasce a bolha de pus que cresce
// =====================================================================================================================
export const S08: React.FC = () => {
  const { t } = useP(8), b = B.s08;
  const gira = mola(t, b.entra - 0.08, 0.8), incha = mola(t, b.entra, 0.9), coral = sua(t, b.vermelho, b.vermelho + 0.35);
  const pul = 0.03 * (pulso(t, b.pulsa, 0.2) + pulso(t, b.pulsa + 0.28, 0.2)), pus = 0.7 * mola(t, b.bolha, 0.55) + 0.3 * sua(t, b.cresce, b.cresce + 0.25), bri = lin(t, b.cresce, b.cresce + 0.3);
  const dl = sua(t, TS(8), TS(9));
  const cam = orbita([0, -0.016, 0.004], 0.145 - 0.012 * dl, 0.55 + 0.12 * dl, 0.3, lente(85));
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, -0.02, 0]} area={0.05} chave={1.05} near={0.004} fundo="#21150E" nevoa={[0.3, 0.8]}>
      <group rotation={[0.25, -0.5 * (1 - gira), -0.12 + 0.2 * (1 - gira)]} position={[0.02 * (1 - gira), -0.006 * (1 - gira), 0]}>
        <Dedo unha={{ livre: 0.2, roida: 0.7 }} coral={coral} incha={incha} pulso={pul} pus={pus} brilhoPus={bri} comp={6.5} chave="s08" />
      </group>
    </CenaB>
    <Rotulos t={t} lista={[[b.vermelho, "VERMELHO", "coral", 330], [b.texto2, "PODE TER PUS", "coral", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — os dentes (boca de vidro sem lábios, escala 4×) em close frontal (50 mm): racha, lasca, entortam → T3: órbita
// (limitada a ~46°: 90°/s com a curva pedida em 1,7 s) + recuo de 1,2 m até a mandíbula de vidro com a articulação
// =====================================================================================================================
const E9 = 4;
export const cam09 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T3", f), pre = sua(t, B.s09.entra, B.s09.t3);
  const alvo = m3([0, 0.004 * E9 - 0.004 * pre, 0.022 * E9], [0.012 * E9, 0.006 * E9, -0.012 * E9], k);
  return orbita(alvo, mix(0.56 - 0.03 * pre, 1.76, k), mix(0.0, 0.8, k), mix(0.04, 0.16, k), lente(50));
};
export const S09: React.FC = () => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f);
  const entra = mola(t, b.entra - 0.1, 0.6), bate = pulso(t, b.batem - 0.08, 0.16), racha = sua(t, b.batem, b.batem + 0.2), solta = t >= b.lasca;
  const torto = mola(t, b.entorta, 0.6), mand = mola(t, b.mandibula, 0.6), dor = pulso(t, b.dor, 0.2) + pulso(t, b.dor + 0.26, 0.2), anel = mola(t, b.anel, 0.4);
  const ul = c01((t - b.lasca) / 0.9);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, 0]} area={0.45} chave={1.0} near={0.02} fundo="#1F140D" nevoa={[2.2, 5]}>
      <group scale={E9} position={[0, -0.03 * (1 - entra), 0]}>
        <BocaVidro abre={0.0042 * (1 - bate)} labios={0} cabeca={1} torto={torto} racha={racha} lascado={solta} />
        <Mandibula o={mand} dor={dor} anel={anel} />
        {solta && ul < 1 ? <LascaDente p={[LASCA_DENTE.pos[0], LASCA_DENTE.pos[1] - 0.03 * ul * ul, LASCA_DENTE.pos[2] + 0.006 * ul]} rot={[ul * 5, ul * 3, ul * 4]} s={1} /> : null}
      </group>
    </CenaB>
    <Rotulos t={t} lista={[[b.lasca, "LASCAR", "coral", 330], [b.entorta, "ENTORTAR", "coral", 330], [b.mandibula, "MANDÍBULA", "coral", 330]]} />
  </AbsoluteFill>);
};
export const CAMS_TRANS = { T1: cam02, T2: cam06, T3: cam09, T7: camRosto } as const;
export { POTE, Y_BASE, naPele, std };
