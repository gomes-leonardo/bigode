// Cenas S10–S19 do Short "roer unha" + capas 2 e 3. S10/S18 = a sala com o Palito de longe (recorte 2D por cima do 3D);
// S19 = push-in T7 que termina no quadro 0 (RostoCena em τ = f − 2669).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, G, c01, lente, m3, mat, mix, mixCam, orbita } from "../../kit/banho/base";
import { CU, PER, onda } from "../../kit/unha/base";
import { DEDO_R, Dedo, Lasca, centroLasca, Curativo, type UnhaP } from "../../kit/unha/dedo";
import { BocaVidro } from "../../kit/unha/boca";
import { Bancada, Bolinha, Calendario, Cortador, Esmalte, Feixe, Laptop, Mesa, Poeira, Relogio, Sala, Trilho, luzTV, viraFolhas } from "../../kit/unha/props";
import { LuzTVRosto, Mao, Rotulos, Svg, Visto } from "./desenho";
import { CABECA, E3, MAO, PalMundo, VIDRADO, caminhoMao, lin, mixE, mola, pulso, sst, sua, tr, useP } from "./comum";
import { MordidaCena, Potes3Cena, RostoCena } from "./cenas";
import { B, FPS, QI, TS, bez, kTrans } from "./tempo";

const r = DEDO_R;
const MIN_LONGE = 420;

// =====================================================================================================================
// S10 — A VIRADA: close baixo da mão no joelho → T4 (guindaste ~0,8 m + recuo ~1,5 m, limitado a 3 m/s pela curva) →
// o Palito INTEIRO de longe, olhos vidrados, luz de TV; a mão sobe sozinha até o queixo. Zoom-punch 1,10→1,00 no corte.
// =====================================================================================================================
const MAO_JOELHO: Vec3 = [CABECA[0] + MAO.joelho[0] * 0.5, CABECA[1] - MAO.joelho[1] * 0.5, CABECA[2]];
const C10A: Cam = { pos: [MAO_JOELHO[0] + 0.16, MAO_JOELHO[1] + 0.06, MAO_JOELHO[2] + 0.66], alvo: [MAO_JOELHO[0] - 0.02, MAO_JOELHO[1] + 0.02, MAO_JOELHO[2]], fov: 40 };
const C10B: Cam = { pos: [CABECA[0] + 0.22, 1.2, CABECA[2] + 2.2], alvo: [CABECA[0], 0.74, CABECA[2]], fov: 62 };
export const cam10 = (f: number): Cam => { const t = f / FPS, pre = 0.03 * lin(t, TS(10), B.s10.t4); const a: Cam = { ...C10A, pos: [C10A.pos[0], C10A.pos[1], C10A.pos[2] - pre] }; return mixCam(a, C10B, kTrans("T4", f)); };
/** a TV pisca no rosto: liga em 10 quadros a partir de 23,90 s (S10) */
const tvRosto = (t: number, em: number) => tr(t, em, 10) * luzTV(t);
export const S10: React.FC = () => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f);
  const punch = 1.1 - 0.1 * bez(0.16, 1, 0.3, 1, c01((f - QI(10)) / 12));
  const kM = sua(t, b.sobe, b.queixo), tm = t >= b.queixo ? (2 / 340) * Math.sin((2 * Math.PI * (t - b.queixo)) / (10 / 60)) * tr(t, b.queixo, 10) : 0;
  const m = caminhoMao(kM), alvo: [number, number] = [m[0] + tm, m[1]];
  const tv = tvRosto(t, b.palito), q = projetar(cam, CABECA), inteiro = 2.2 * 0.5 * q.ppu < 900 && t >= b.sobe;
  return (<AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: "540px 960px" }}>
    <CenaB cam={cam} alvo={[0, 0.7, 0]} area={2.6} chave={0.75} amb={0.7} rim={0.6} near={0.03} nevoa={[4, 10]}>
      <Sala tv={0.85 * tv} abajur={1} />
    </CenaB>
    <PalMundo cam={cam} nome="S10" inteiro={inteiro} minAlt={t >= b.sobe ? MIN_LONGE : 0} expr={VIDRADO} t={t} alvoD={alvo} cotD={1} semente={3} filhos={(x, y, D) => <LuzTVRosto x={x} y={y} D={D} a={0.9 * tv} />} />
    <Rotulos t={t} lista={[[b.texto, "A VIRADA", "mant", 330], [b.texto2, "VOCÊ NEM DECIDE", "claro", 330], [b.roer, "ROER", "coral", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 / S12 — o relógio de parede com a prova e a caneta (50 mm); S12: tédio, poeira no feixe → T5 dolly lateral até o laptop
// =====================================================================================================================
const REL: Vec3 = [0, 0.31, 0];
const LAP: Vec3 = [0.55, 0, 0.36];
const texParede = () => mat("paredeRel", () => new THREE.MeshStandardMaterial({ color: "#4A3324", roughness: 0.95 }));
const Escritorio: React.FC<{ cam: Cam; t: number; seg: number; gota?: number; caneta?: number; luz?: number; poeira?: number; linhas?: number; cursor?: number; telaLuz?: number; sRel?: number }> = ({ cam, t, seg, gota = -1, caneta = 0, luz = 1, poeira = 0, linhas = 0, cursor = 1, telaLuz = 0, sRel = 1 }) => (
  <CenaB cam={cam} alvo={[0.2, 0.15, 0.2]} area={0.9} chave={0.55 + 0.5 * luz} amb={0.45 + 0.4 * luz} near={0.02} nevoa={[2.5, 6]} fundo="#2A1C12">
    <mesh geometry={G("paredeRelG", () => new THREE.PlaneGeometry(4, 2))} material={texParede()} position={[0, 0.5, -0.02]} receiveShadow />
    <Relogio p={REL} seg={seg} s={sRel} gota={gota} />
    <Mesa p={[0.1, 0, 0.42]} tremeCaneta={caneta} />
    <Laptop p={LAP} rot={[0, -0.12, 0]} linhas={linhas} cursor={cursor} luz={telaLuz} />
    {poeira > 0.001 ? <><Feixe p={[-0.45, 0.95, 0.25]} rot={[0, 0, 0.75]} comp={1.3} r0={0.03} r1={0.18} a={0.05 * poeira} /><Poeira t={t} c={[-0.05, 0.42, 0.25]} tam={[0.5, 0.4, 0.3]} n={70} o={poeira} /></> : null}
    <pointLight position={[-0.4, 0.9, 0.6]} color="#FFD98A" intensity={0.6 * luz} distance={3} decay={1.5} />
  </CenaB>
);
const C11: Cam = { pos: [0.02, 0.22, 0.98], alvo: [0.02, 0.2, 0.1], fov: lente(50) };
const MaoCanto: React.FC<{ k: number; x: number; y: number }> = ({ k, x, y }) => k <= 0.001 ? null : (
  <Svg><Mao de={[x + 140, 2050]} a={[x, mix(2060, y, k)]} forma="punho" traco={16} punho={56} /></Svg>
);
export const S11: React.FC = () => {
  const { t } = useP(11), b = B.s11;
  const sRel = mola(t, TS(11) - 0.25, 0.6), luz = tr(t, TS(11) - 0.1, 12);
  const seg = 0.08 + t / 60 + 2.2 * Math.max(0, t - b.dispara - 0.08) * sst(t, b.dispara, b.dispara + 0.2);
  const gota = t >= b.gota ? Math.min(1, (t - b.gota) / 0.9) : -1, caneta = t >= b.caneta ? 0.0012 * Math.sin((2 * Math.PI * (t - b.caneta)) / (10 / 60)) * tr(t, b.caneta, 10) : 0;
  const push = sua(t, TS(11), TS(12)), cam: Cam = { ...C11, pos: [C11.pos[0], C11.pos[1], C11.pos[2] - 0.12 * push] };
  return (<AbsoluteFill>
    <Escritorio cam={cam} t={t} seg={seg} gota={gota} caneta={caneta} luz={luz} sRel={sRel} />
    <MaoCanto k={sua(t, b.mao, b.mao + 0.5)} x={820} y={1560} />
    <Rotulos t={t} lista={[[b.dispara, "A MÃO VAI SOZINHA", "claro", 330], [b.texto2, "NERVOSO", "coral", 330]]} />
  </AbsoluteFill>);
};
const C12A: Cam = { pos: [0.02, 0.22, 0.86], alvo: [0.02, 0.22, 0.1], fov: lente(50) };
const C12B: Cam = { pos: [LAP[0] - 0.04, 0.19, LAP[2] + 0.2], alvo: [LAP[0] - 0.015, 0.13, LAP[2] - 0.14], fov: lente(50) };
export const cam12 = (f: number): Cam => { const t = f / FPS, d = 0.02 * lin(t, TS(12), B.s12.t5); return mixCam({ ...C12A, pos: [C12A.pos[0] + d, C12A.pos[1], C12A.pos[2]] }, C12B, kTrans("T5", f)); };
export const S12: React.FC = () => {
  const { f, t } = useP(12), b = B.s12;
  // o ponteiro quase parado: um passo com mola em 28,20 s
  const seg = 0.08 + TS(12) / 60 + 2.2 * (TS(12) - B.s11.dispara - 0.08) + (1 / 60) * mola(t, b.passo, 0.6);
  const linhas = [0, 1, 2, 3].reduce((s, i) => s + sua(t, b.linhas + 0.08 * i, b.linhas + 0.08 * i + 0.14), 0);
  return (<AbsoluteFill>
    <Escritorio cam={cam12(f)} t={t} seg={seg} poeira={1 - kTrans("T5", f)} linhas={linhas} cursor={0.55 + 0.45 * onda(t, 0.5, 0)} telaLuz={tr(t, b.fimT5, 10)} />
    <MaoCanto k={sua(t, b.mao, b.mao + 0.6)} x={790} y={1640} />
    <Rotulos t={t} lista={[[b.texto, "ENTEDIADO", "ceu", 330], [b.texto2, "ATÉ CONCENTRADO", "claro", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — O CICLO: trilho circular de vidro com 4 estações; a unha marfim percorre; câmera por dentro do anel (35 mm, 12°/s)
// =====================================================================================================================
export const cam13 = (t: number): Cam => {
  const a0 = TS(13), yaw = (-12 * Math.PI) / 180 * (t - a0) + 0.35, sobe = sua(t, B.s13.sobe - 0.4, TS(14) + 0.1);
  const pos: Vec3 = [0.12 * Math.sin(yaw), mix(0.16, 0.95, sobe), 0.12 * Math.cos(yaw)];
  const ol: Vec3 = [-0.6 * Math.sin(yaw), 0.0, -0.6 * Math.cos(yaw)];
  return { pos, alvo: m3(ol, [0, -0.05, 0], sobe), fov: lente(35) };
};
export const S13: React.FC = () => {
  const { t } = useP(13), b = B.s13;
  const acende = [0, 1, 2, 3].map((i) => sua(t, b.trilho + 0.1 * i, b.trilho + 0.1 * i + 0.2));
  const u = 0.25 * sua(t, b.trilho + 0.05, b.mordida) + 0.75 * sua(t, b.mordida + 0.05, b.nova + 0.35) + sua(t, b.volta, b.sobe + 0.2);
  return (<AbsoluteFill>
    <CenaB cam={cam13(t)} alvo={[0, 0, 0]} area={1.0} chave={0.95} amb={0.75} near={0.02} nevoa={[2.5, 6]} fundo="#21150E">
      <Bancada p={[0, -0.065, 0]} w={4} d={4} />
      <Trilho acende={acende} t={t} unhaU={u} lasca={mola(t, b.mordida, 0.5)} nova={mola(t, b.nova, 0.6)} mordida={pulso(t, b.mordida - 0.08, 0.22)} su={mola(t, b.trilho, 0.5)} />
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "POR ISSO VOLTA", "mant", 330], [b.texto2, "MESMO SABENDO", "claro", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — SEMPRE: calendário de parede ao fundo (7 folhas, 9 quadros cada) e a unha em primeiro plano encurtando (4 estados)
// =====================================================================================================================
export const cam14 = (t: number): Cam => {
  const dl = lin(t, TS(14), TS(15)), mac = sua(t, B.s14.macro, TS(15) + 0.4);
  const a: Cam = { pos: [0.004 - 0.01 * dl, -0.012, 0.17 - 0.015 * dl], alvo: [-0.05, 0.05, -0.6], fov: lente(50) };
  const z: Cam = { pos: [0.03, -0.004, 0.075], alvo: [0.03, -0.01, 0.0], fov: lente(50) };
  return mixCam(a, z, 0.55 * mac);
};
export const S14: React.FC = () => {
  const { t } = useP(14), b = B.s14;
  const s = 0.45 * mola(t, TS(14) - 0.25, 0.6), vira = viraFolhas(t, b.folhas, 9);
  const livre = 0.6 - 0.17 * sua(t, b.folhas + 0.1, b.folhas + 0.3) - 0.17 * sua(t, b.texto + 0.05, b.texto + 0.25) - 0.12 * sua(t, b.torta, b.torta + 0.2);
  const unha: UnhaP = { livre, roida: 0.2 + 0.7 * sua(t, b.folhas, b.torta + 0.2), torta: sua(t, b.torta, b.torta + 0.2) };
  return (<AbsoluteFill>
    <CenaB cam={cam14(t)} alvo={[0, 0, -0.3]} area={1.0} chave={1.0} amb={0.7} near={0.004} nevoa={[1.6, 4]} fundo="#2A1C12">
      <mesh geometry={G("paredeCal", () => new THREE.PlaneGeometry(4, 3))} material={mat("paredeCalM", () => new THREE.MeshStandardMaterial({ color: "#4A3324", roughness: 0.95 }))} position={[0, 0, -0.77]} receiveShadow />
      <Calendario p={[-0.09, 0.23, -0.75]} vira={vira} s={s} />
      <group position={[0.03, -0.004 - 0.03 * (1 - mola(t, TS(14) - 0.2, 0.5)), 0]} rotation={[0.12, 0.25, -0.18]}>
        <Dedo unha={unha} comp={7} chave="s14" />
      </group>
      <pointLight position={[0.15, 0.2, 0.3]} color="#FFE7A8" intensity={0.25} distance={1.5} decay={2} />
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "SEMPRE", "coral", 330], [b.texto2, "UNHA TORTA", "coral", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — macro da unha com ONDAS (luz rasante manteiga varrendo) → recuo: cutícula esfolada coral e o curativo colando
// =====================================================================================================================
export const cam15 = (t: number): Cam => {
  const rec = sua(t, B.s15.recua, TS(16) - 0.1), dl = lin(t, TS(15), B.s15.recua);
  const a: Cam = { pos: [0.012 + 0.004 * dl, -0.002, 0.052 - 0.004 * dl], alvo: [0, -0.01, 0.008], fov: lente(60) };
  const z: Cam = { pos: [0.035, -0.012, 0.115], alvo: [0, -0.026, 0.004], fov: lente(60) };
  return mixCam(a, z, rec);
};
export const S15: React.FC = () => {
  const { t } = useP(15), b = B.s15;
  const ondas = 0.35 + 0.65 * sua(t, b.ondas, b.ondas + 24 / 60), varre = lin(t, b.macro - 0.05, b.macro + 0.9);
  return (<AbsoluteFill>
    <CenaB cam={cam15(t)} alvo={[0, -0.02, 0]} area={0.06} chave={0.8} amb={0.55} near={0.002} fundo="#22160E" nevoa={[0.3, 0.9]}>
      <Dedo unha={{ livre: 0.18, roida: 0.35, ondas }} esfolada={sua(t, b.esfolada, b.esfolada + 0.3)} coral={0.45 * sua(t, b.esfolada, b.esfolada + 0.3)} comp={7} chave="s15" />
      <Curativo k={mola(t, b.curativo, 0.6)} y={-4.6 * r} />
      <pointLight position={[mix(-0.03, 0.03, varre), -0.004, 0.012]} color="#FFE2A0" intensity={0.012 + 0.01 * Math.sin(Math.PI * varre)} distance={0.08} decay={2} />
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "CHEIA DE ONDAS", "coral", 330], [b.texto2, "DEDO MACHUCADO", "coral", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S16 — UNHA CURTA: o cortador entra pelo lado (85 mm, câmera lateral), abre, fecha: a lasca voa; a unha curta brilha
// =====================================================================================================================
const ROT_DEITADO: Vec3 = [-Math.PI / 2, 0, -Math.PI / 2]; // dedo ao longo de +X, unha para cima
const UNHA16: UnhaP = { livre: 0.85, roida: 0.05, vC: 0 };
export const S16: React.FC = () => {
  const { t } = useP(16), b = B.s16;
  const entra = mola(t, b.cortador, 0.6), abre = 0.55 * sua(t, b.abre, b.abre + 0.2) * (1 - sua(t, b.corta - 0.08, b.corta));
  const cortou = t >= b.corta, ul = c01((t - b.corta) / 0.55);
  const cl = centroLasca(UNHA16), cam = orbita([0.012, 0.008, 0], 0.21 - 0.012 * lin(t, TS(16), TS(17)), 0.1, 0.2, lente(85));
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, 0]} area={0.08} chave={1.05} amb={0.7} rim={1.1} near={0.004} fundo="#22160E" nevoa={[0.35, 1]}>
      <group rotation={ROT_DEITADO}>
        <Dedo unha={cortou ? { livre: 0.12, roida: 0 } : UNHA16} brilhoUnha={sua(t, b.brilho, b.brilho + 0.25) * (1 - sua(t, b.brilho + 0.6, TS(17)))} comp={7} chave="s16" />
        {cortou && ul < 1 ? <Lasca unha={{ ...UNHA16, livre: 0.85 }} p={[cl[0] + 0.004 * ul, cl[1] + 0.06 * ul, cl[2] + 0.012 * ul - 0.02 * ul * ul]} rot={[ul * 4, ul * 2, ul * 3]} /> : null}
      </group>
      <Cortador p={[0.0025 + 0.09 * (1 - entra), r + 0.0002, 0]} abre={abre} s={1} />
    </CenaB>
    <Svg><Visto x={760} y={760} s={130} k={tr(t, b.brilho, 12)} /></Svg>
    <Rotulos t={t} lista={[[b.texto, "UNHA CURTA", "menta", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S17 — ESMALTE AMARGO (frasco ocre, pincel pinta; a boca de vidro prova e faz careta) → T6 dolly lateral até a BOLINHA
// =====================================================================================================================
const BOL: Vec3 = [0.46, 0, 0.0];
const C17A = orbita([0.035, 0.035, 0], 0.32, 0.12, 0.22, lente(50));
const C17B = orbita([BOL[0], 0.04, 0], 0.3, 0.12, 0.26, lente(50));
export const cam17 = (f: number): Cam => { const t = f / FPS, d = 0.01 * lin(t, TS(17), B.s17.t6); return mixCam({ ...C17A, pos: [C17A.pos[0] + d, C17A.pos[1], C17A.pos[2] - d] }, C17B, kTrans("T6", f)); };
export const S17: React.FC = () => {
  const { f, t } = useP(17), b = B.s17;
  const s = mola(t, b.frasco - 0.05, 0.55), tampa = mola(t, b.frasco, 0.6);
  const pinta = sua(t, b.frasco + 0.12, b.texto), esm = sua(t, b.frasco + 0.25, b.texto + 0.05);
  const pincel: Vec3 | null = pinta > 0.001 && pinta < 0.999 ? [mix(0, 0.055, Math.sin(Math.PI * pinta * 0.5)), 0.07 + 0.03 * Math.sin(Math.PI * pinta), 0.015 * Math.sin(Math.PI * pinta)] : null;
  const boca = mola(t, b.texto + 0.15, 0.6), careta = sua(t, b.prova, b.prova + 0.2);
  const aperta = sua(t, b.aperta - 0.06, b.aperta + 0.06) * (1 - mola(t, b.volta, 0.6, 0.5));
  const mao = sua(t, b.texto2, b.aperta - 0.06), bri = t >= b.brilho ? c01((t - b.brilho) / 0.45) : -1;
  return (<AbsoluteFill>
    <CenaB cam={cam17(f)} alvo={[0.2, 0.03, 0]} area={0.7} chave={1.0} amb={0.7} near={0.01} nevoa={[1.0, 2.6]} fundo="#21150E">
      <Bancada w={2.2} d={1.2} />
      <Esmalte p={[0, 0, 0]} tampa={tampa} pincel={pincel} pincelRot={[0, 0, -0.9 * Math.sin(Math.PI * pinta)]} s={s} />
      <group position={[0.058, 0.07, 0.0]} rotation={[0.05, 0, -0.35]}>
        <Dedo unha={{ livre: 0.3, roida: 0.2 }} esmalte={esm} comp={7} chave="s17" />
      </group>
      <group position={[0.13 + 0.12 * (1 - boca), 0.085, -0.004]} rotation={[0, -0.9, 0]} scale={1.15}>
        <BocaVidro abre={0.006 - 0.004 * careta} careta={careta} lingua={careta} />
      </group>
      <Bolinha p={BOL} aperta={aperta} brilho={bri} s={1} />
      {mao > 0.001 ? <group position={[BOL[0] + 0.012, 0.07 + 0.09 * (1 - mao) - 0.024 * aperta, 0.004]}>
        <mesh geometry={G("punho3d", () => new THREE.SphereGeometry(1, 32, 20))} material={mat("punho3dM", () => new THREE.MeshStandardMaterial({ color: "#2A1C12", roughness: 0.6 }))} scale={0.013} castShadow />
        <mesh geometry={G("braco3d", () => { const g = new THREE.CylinderGeometry(1, 1, 1, 16); g.translate(0, 0.5, 0); return g; })} material={mat("punho3dM", () => new THREE.MeshStandardMaterial({ color: "#2A1C12", roughness: 0.6 }))} rotation={[0, 0, -0.5]} scale={[0.004, 0.3, 0.004]} castShadow />
      </group> : null}
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "ESMALTE AMARGO", "ocre", 330], [b.texto2, "BOLINHA DE APERTAR", "menta", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S18 — a sala de novo, plano aberto em órbita lenta (20°): a mão sobe do colo e PARA perto do queixo; E3 em 42,20 s
// =====================================================================================================================
const COLO: [number, number] = [0.16, 1.3];
export const cam18 = (t: number): Cam => { const k = lin(t, TS(18), TS(19)); return orbita([CABECA[0], 0.74, CABECA[2]], 2.2, ((-10 + 20 * k) * Math.PI) / 180, 0.2, 62); };
export const S18: React.FC = () => {
  const { t } = useP(18), b = B.s18, cam = cam18(t);
  const k = sua(t, b.mao, b.para), u = k, P = (x: number, y: number, z: number) => (1 - u) * (1 - u) * x + 2 * u * (1 - u) * y + u * u * z;
  const tm = t >= b.para ? (2 / 340) * Math.sin((2 * Math.PI * (t - b.para)) / (10 / 60)) * tr(t, b.para, 10) : 0;
  const alvo: [number, number] = [P(COLO[0], MAO.peito[0] + 0.14, MAO.queixo[0]) + tm, P(COLO[1], MAO.peito[1], MAO.queixo[1])];
  const tv = luzTV(t) * (1 - 0.25 * tr(t, b.surpresa - 0.1, 12));
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.7, 0]} area={2.6} chave={0.75} amb={0.7} rim={0.6} near={0.03} nevoa={[4, 10]}>
      <Sala tv={0.85 * tv} abajur={1} />
    </CenaB>
    <PalMundo cam={cam} nome="S18" inteiro minAlt={MIN_LONGE} expr={mixE(VIDRADO, E3, tr(t, b.surpresa, 14))} t={t} alvoD={alvo} cotD={1} semente={3} filhos={(x, y, D) => <LuzTVRosto x={x} y={y} D={D} a={0.9 * tv} />} />
    <Rotulos t={t} lista={[[b.texto, "DA PRÓXIMA VEZ", "mant", 330]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S19 — LOOP: T7 push-in da sala até o close; nos últimos quadros a cena É o quadro 0
// =====================================================================================================================
export const S19: React.FC = () => { const { f } = useP(19); return <RostoCena f={f} />; };

// =====================================================================================================================
// CAPAS 2 e 3
// =====================================================================================================================
export const Capa2Cena: React.FC = () => <Potes3Cena t={6.4} cam={orbita([0, 0.07, 0], 0.7, 0.55, 0.28, lente(50))} enche={[1, 1, 0]} brilho={[1, 1, 0]} />;
export const Capa3Cena: React.FC = () => { const t = B.s06.lasca + 0.55, f = Math.round(t * FPS); return <MordidaCena f={f} t={t} cam={orbita([0.0, -0.0015, 0.0255], 0.07, Math.PI / 2 - 0.3, 0.13, lente(85))} capa />; };
export const CAMS_TRANS2 = { T4: cam10, T5: cam12, T6: cam17 } as const;
export { CU, PER, Esmalte, pulso };
