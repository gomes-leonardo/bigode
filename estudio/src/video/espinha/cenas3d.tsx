// Cenas 3D sem personagem do Short "espinha": S02 (o bloco de pele: o aperto, T1), S03 (o creme vai mais fundo com as
// bactérias, T2), S05 (a cabeça de vidro e o triângulo do perigo, T4), S06 (as veias e o sangue subindo, T5), S07 (atrás
// do olho, colado no cérebro, T6), S08 (o túnel da veia: as bactérias pegam carona, T7), S09 (o coágulo, T8), S10 (a
// enfermaria antiga, T9) e S11 (o antibiótico: o payoff, sem transição, com o único zoom-punch).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, c01, hash, lente, mix } from "../../kit/banho/base";
import { EXPR, PalitoG } from "../../kit/Palito";
import { discoGeoE, Alerta3D, BL, BlocoEspinha, CAB, CE, CabecaVidro, Capsula3D, Coagulo, Dedo3D, ENF, Enfermaria, OndaMenta, PlacaSeta, TunelVeia, brilhaM, capsulaG, gloss, naCurva, sst, tangente, veia, type BlocoEstado, type CabecaEstado } from "../../kit/pele/espinha";
import { Inst } from "../../kit/banho/base";
import { projetar } from "../../kit/nanquim3d";
import { Luz, Luzinhas, Rotulo, Rotulo2, Svg, bat, camOrb, golpe, graus, mola, sua, useP } from "./comum";
import { ANG, B, FPS, QI, TS, kTrans } from "./tempo";
import { CALMO } from "./cenasPalito";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
/** cena 3D noturna: fundo transparente sobre as luzinhas frias (azul-noite) */
const CenaN: React.FC<{ cam: Cam; alvo?: Vec3; area?: number; children: React.ReactNode; chave?: number; amb?: number; nevoa?: [number, number] | null; fundo?: string | null }> = ({ cam, alvo = [0, 0, 0], area = 2, children, chave = 1, amb = 1, nevoa = null, fundo = null }) => (
  <CenaB cam={cam} alvo={alvo} area={area} fundo={fundo} nevoa={nevoa} chave={chave} amb={amb} rim={1.1} corChave="#FFE7C0" corRim="#9EC4FF" hemi={["#C9D8FF", "#0E1630"]} corAmb="#B8C8F0">{children}</CenaB>
);
const dxCam = (cam: Cam) => { const q = projetar(cam, [0, 0, 0]); return [Math.max(-80, Math.min(80, (q.x - 540) * 0.06)), Math.max(-80, Math.min(80, (q.y - 960) * 0.06))]; };
/** tempo efetivo do fluxo: corre normal, para em rampa (a→b) e volta em rampa (c→d) — integral fechada da velocidade */
export const tempoFluxo = (t: number, a: number, b: number, c = Infinity, d = Infinity) => {
  const I = (x: number, p: number, q: number) => { const K = c01((x - p) / (q - p)); return (q - p) * (K - K ** 3 + K ** 4 / 2) + Math.max(0, x - q) * 0; };
  if (t < a) return t;
  let te = a + I(Math.min(t, b), a, b);
  if (t > c) { const K = c01((t - c) / (d - c)); te += (d - c) * (K ** 3 - K ** 4 / 2) + Math.max(0, t - d); }
  return te;
};

// =====================================================================================================================
// S02 — o aperto (bloco de pele em corte; T1 = órbita de 50° + 15° de elevação)
// =====================================================================================================================
const ALVO2: Vec3 = [0, -0.55, -0.5];
export const cam02 = (f: number): Cam => { const k = kTrans("T1", f), en = mola((f - QI(2)) / FPS, B.s02.entra - TS(2), 0.7); return camOrb({ c: ALVO2, r: 5.0 + 0.35 * (1 - en), yaw: graus(-20 + ANG.T1 * k), el: graus(6 + 15 * k), mm: 50 }); };
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const entra = bat(t, b.dedos, 24), aperta = sua(t, b.dedos + 0.2, b.dedos + 0.75), sai = bat(t, b.creme, 20), setas = bat(t, b.setas, 18);
  const e: BlocoEstado = { aperta, saida: sai, rompe: 0, escorre: 0, bact: 0, anel: 0, setasP: setas, setasD: 0, t, bactIn: 0 };
  const [dx, dy] = dxCam(cam);
  const xd = mix(2.2, 0.68, entra) - 0.08 * aperta, tr = 0.004 * Math.sin((2 * PI * f) / 12);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={ALVO2} area={2.2}>
      <group scale={0.94 + 0.06 * mola(t, b.entra, 0.7)}>
        <BlocoEspinha e={e} />
        {entra > 0.01 ? [-1, 1].map((s) => <Dedo3D key={s} de={[s * (xd + 1.25), 0.95, -0.55]} ate={[s * (xd + tr), 0.32 - 0.06 * aperta, -0.55]} r={0.24} />) : null}
      </group>
    </CenaN>
    <Rotulo2 t={t} a={[b.texto, "VOCÊ APERTA", "coral"]} b={[b.texto2, "NÃO SAI TUDO", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — mais fundo, com bactérias (macro do bloco; T2 = guindaste descendo com o creme)
// =====================================================================================================================
export const cam03 = (f: number): Cam => { const k = kTrans("T2", f), en = mola((f - QI(3)) / FPS, B.s03.entra - TS(3), 0.7), y = mix(-0.32, -1.18, k), d = 2.5 + 0.25 * (1 - en); return { pos: [0.55 - 0.15 * k, y + 0.28, d], alvo: [0, y, -0.15], fov: lente(50), rolagem: 0 }; };
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f);
  const e: BlocoEstado = { aperta: 1 - 0.4 * sst(b.escorre, b.escorre + 1, t), saida: 1, rompe: bat(t, b.rompe, 18), escorre: c01((t - b.escorre) / 1.1), bact: c01((t - b.bact) / 0.75), anel: sua(t, b.anel, b.anel + 0.6), setasP: 0, setasD: bat(t, b.texto2, 16), t, bactIn: bat(t, b.rompe + 0.1, 18) };
  const [dx, dy] = dxCam(cam);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={[0, -0.8, -0.3]} area={1.8}><group scale={0.95 + 0.05 * mola(t, b.entra, 0.7)}><BlocoEspinha e={e} /></group></CenaN>
    <Rotulo2 t={t} a={[b.texto, "MAIS FUNDO", "coral"]} b={[b.texto2, "COM BACTÉRIAS", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// CABEÇA DE VIDRO — câmeras e estados (S05–S07, S09, S11)
// =====================================================================================================================
const R5 = 5.4;
export const cam05 = (f: number): Cam => { const k = kTrans("T4", f), drift = 0.6 * ((f - QI(5)) / 96); return camOrb({ c: [0, -0.06, 0], r: R5, yaw: graus(drift + ANG.T4 * k), el: graus(3 + 4 * k), mm: 50 }); };
const cabBase = (t: number): CabecaEstado => ({ vidro: 1, tri: 1, triPulso: 0, espBrilho: 0.3, veias: 0, fluxo: 0, t, setas: 0, almofada: 0, enche: 0, escurece: 0, cerebroPulso: 0.1 + 0.1 * Math.sin((2 * PI * t) / 1.3), anel: 0, triOp: 1 });
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f);
  const vira = sst(b.vidro, b.vidro + 16 / FPS, t), tri = sua(t, b.tri, b.tri + 0.5), pul = golpe(t, b.pulsa, 10 / 60, 0.45) + 0.15 * (0.5 + 0.5 * Math.sin((2 * PI * t) / 1.3));
  const e: CabecaEstado = { ...cabBase(t), vidro: vira, tri, triPulso: pul, espBrilho: 0.3 + 0.7 * golpe(t, b.pulsa, 10 / 60, 0.5), pontos: 1 };
  // o Palito desenhado no mesmo lugar da cabeça de vidro (projeção do centro e do raio) — some por dentro da silhueta
  const q = projetar(cam, [0, 0, 0]), dist = Math.hypot(...cam.pos), D = 2 * q.ppu * (dist / Math.sqrt(dist * dist - 1));
  const [dx, dy] = dxCam(cam);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={[0, 0, 0]} area={1.6}><CabecaVidro e={e} /></CenaN>
    {vira < 0.999 ? <Svg><g opacity={1 - vira}><PalitoG x={q.x} y={q.y} D={D} ancora="cabeca" corpo={false} expr={CALMO} t={t} piscaAuto={false} respira={false} tracoPx={Math.max(10, 0.054 * D)} /></g></Svg> : null}
    <Rotulo t={t} em={b.texto} texto="TRIÂNGULO DO PERIGO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};
export const cam06 = (f: number): Cam => { const k = kTrans("T5", f), a0: Vec3 = [0.2, -0.44, 0.82], a1: Vec3 = [0.14, 0.04, 0.58], al: Vec3 = [mix(a0[0], a1[0], k), mix(a0[1], a1[1], k), mix(a0[2], a1[2], k)]; return { pos: [al[0] + 1.05 - 0.1 * k, al[1] + 0.12, al[2] + 1.45 - 0.15 * k], alvo: al, fov: lente(50), rolagem: 0 }; };
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f);
  const e: CabecaEstado = { ...cabBase(t), triOp: 0.45, veias: sua(t, b.veias, b.veias + 0.6), fluxo: bat(t, b.globulos, 20), setas: bat(t, b.setas, 18), almofada: 1 };
  const [dx, dy] = dxCam(cam);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={[0.15, -0.2, 0.6]} area={1.2}><CabecaVidro e={{ ...e, t: t - b.globulos }} /></CenaN>
    <Rotulo t={t} em={b.texto} texto="AS VEIAS DALI" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};
export const cam07 = (f: number): Cam => { const k = kTrans("T6", f), en = mola((f - QI(7)) / FPS, B.s07.entra - TS(7), 0.7); const p0: Vec3 = [1.0, 0.32, 1.2], p1: Vec3 = [0.58, 0.2, 0.8]; return { pos: [mix(p0[0], p1[0], k) + 0.08 * (1 - en), mix(p0[1], p1[1], k), mix(p0[2], p1[2], k) + 0.08 * (1 - en)], alvo: [0.04, 0.07, 0.36], fov: lente(50), rolagem: 0 }; };
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f);
  const e: CabecaEstado = { ...cabBase(t), casca: 0, triOp: 0.3, veias: 1, fluxo: 1, setas: 0, almofada: 0.9 + 0.1 * mola(t, b.entra, 0.7), enche: sua(t, b.enche, b.enche + 0.5), anel: sua(t, b.anel, b.anel + 0.35), cerebroPulso: 0.1 + 0.5 * golpe(t, b.anel, 10 / 60, 0.4) };
  const [dx, dy] = dxCam(cam);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={CAB.almofada} area={0.9}><CabecaVidro e={{ ...e, t: t + 1.0 }} /></CenaN>
    <Rotulo t={t} em={b.texto} texto="PERTO DO CÉREBRO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — o túnel da veia: as bactérias pegam carona no glóbulo (T7 = travelling acompanhando o glóbulo)
// =====================================================================================================================
const V8 = 3.0;
const zG = (t: number) => -V8 * (t - TS(8));
export const cam08 = (f: number): Cam => { const t = f / FPS, k = kTrans("T7", f), en = mola(t, B.s08.entra, 0.7), off = mix(2.7, 1.35, k) + 0.3 * (1 - en), z = zG(t); return { pos: [0.18 - 0.12 * k, 0.12 + 0.06 * k, z + off], alvo: [0.12, -0.08, z - 0.6], fov: lente(35), rolagem: 0.05 * Math.sin((2 * PI * t) / 2.6) }; };
const PLACA_T = B.s08.placa;
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f), z = zG(t), gr = sua(t, b.grudam, b.grudam + 0.45);
  const camZ = cam08(Math.round(PLACA_T * FPS)).pos[2];
  return (<AbsoluteFill style={{ backgroundColor: "#0B1A44" }}>
    <CenaN cam={cam} alvo={[0, 0, z]} area={1.5} fundo="#0B1A44" nevoa={[2.5, 13]} amb={1.15}>
      <TunelVeia z0={4} z1={-24} />
      <pointLight position={[cam.pos[0], cam.pos[1] + 0.3, cam.pos[2] - 0.5]} intensity={2.2} distance={6} decay={1.5} color="#DDE8FF" />
      {/* o glóbulo-herói e as bactérias que grudam nele */}
      <group position={[0.12 + 0.04 * Math.sin(t * 2.1), -0.08 + 0.03 * Math.cos(t * 1.7), z]} rotation={[0.9, 0.3 + 0.15 * Math.sin(t * 1.3), 0.2]}>
        <mesh geometry={discoGeoE()} scale={0.3} material={gloss(CE.vinho, "heroi")} />
        <Inst g={capsulaG(1, 1.6)} m={gloss(CE.lima, "bact8")} n={5} f={(i, o) => { const a = (2 * PI * i) / 5 + 0.3, liv: Vec3 = [0.75 * Math.cos(a) + 0.1 * Math.sin(t * 3 + i), 0.75 * Math.sin(a), 0.4 + 0.3 * Math.cos(t * 2 + i)], fix: Vec3 = [0.24 * Math.cos(a), 0.24 * Math.sin(a), 0.13], k = c01(gr * 1.3 - i * 0.06); o.position.set(mix(liv[0], fix[0], k), mix(liv[1], fix[1], k), mix(liv[2], fix[2], k)); o.rotation.set(0, 0, a + PI / 2); o.scale.set(0.045, 0.045, 0.045); }} />
      </group>
      {/* os outros glóbulos correndo (semente fixa; nascem e somem dentro da névoa) */}
      <Inst g={discoGeoE()} m={gloss(CE.vinho, "glob8")} n={46} f={(i, o) => { const ph = hash(i, 81), zz = cam.pos[2] + 1.2 - (((ph * 15 + t * (0.6 + 0.8 * hash(i, 82))) % 15) + 15) % 15, a = 2 * PI * hash(i, 83), r = 0.25 + 0.55 * hash(i, 84); o.position.set(r * Math.cos(a), r * Math.sin(a), zz - 0.8); o.rotation.set(hash(i, 85) * 3 + t, hash(i, 86) * 3, 0); const s = 0.13 * (0.8 + 0.4 * hash(i, 87)); o.scale.set(s, s, s); }} />
      {/* a placa de vidro com a seta para cima (sem texto), presa na parede */}
      <PlacaSeta p={[-0.52, 0.42, camZ - 0.35]} s={0.62} rot={[0, 0.55, 0.15]} />
    </CenaN>
    <Rotulo t={t} em={b.texto} texto="PEGA CARONA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};


// =====================================================================================================================
// S09 — o coágulo (T8 = órbita de 37° em volta do coágulo)
// =====================================================================================================================
export const cam09 = (f: number): Cam => { const k = kTrans("T8", f), en = mola((f - QI(9)) / FPS, B.s09.entra - TS(9), 0.7); return camOrb({ c: [0, 0.05, 0.4], r: 0.95 + 0.1 * (1 - en), yaw: graus(32 + ANG.T8 * k), el: graus(14 + 4 * k), mm: 50 }); };
const estCoag = (t: number) => { const b = B.s09; return { chega: c01((t - (b.entra - 0.05)) / 0.6), gruda: bat(t, b.fios, 20), fios: c01((t - b.fios) / 0.5), bolo: sua(t, b.fios + 0.25, b.fios + 0.8) }; };
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), c = estCoag(t);
  const te = tempoFluxo(t, b.texto - 0.05, b.texto + 0.3);
  const esc = sst(b.alerta, b.alerta + 12 / FPS, t);
  const e: CabecaEstado = { ...cabBase(t), casca: 0, triOp: 0.25, veias: 1, fluxo: 1, almofada: 1, enche: 1, escurece: esc, cerebroPulso: 0.1 + 0.4 * golpe(t, b.alerta, 10 / 60, 0.4) };
  const [dx, dy] = dxCam(cam);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={CAB.almofada} area={0.9}>
      <CabecaVidro e={{ ...e, t: te }}><Coagulo {...c} desfaz={0} t={t} /><Alerta3D p={[0.05, 0.34, 0.6]} s={0.085 * mola(t, b.alerta, 0.6)} cam={cam} pulso={golpe(t, b.alerta + 0.3, 0.2, 0.4)} /></CabecaVidro>
    </CenaN>
    <Luz k={1 - 0.18 * esc} />
    <Rotulo t={t} em={b.texto} texto="COÁGULO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — antes dos antibióticos: a enfermaria antiga (T9 = dolly ao longo da fileira de camas)
// =====================================================================================================================
export const cam10 = (f: number): Cam => { const k = kTrans("T9", f), en = mola((f - QI(10)) / FPS, B.s10.entra - TS(10), 0.7), x = mix(-3.1, -0.85, k) - 0.15 * (1 - en); return { pos: [x, 1.5, 1.55], alvo: [x + 1.7, 0.95, -1.5], fov: lente(35), rolagem: 0 }; };
const APAGA = [18.55, 19.05, 18.95, 19.5, 19.35, 19.75];
export const luzesEnf = (t: number) => Array.from({ length: ENF.n }, (_, i) => (i < APAGA.length ? 1 - sst(APAGA[i], APAGA[i] + 10 / FPS, t) : 1));
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f), luzes = luzesEnf(t), ac = luzes.reduce((s, x) => s + x, 0) / ENF.n;
  return (<AbsoluteFill style={{ backgroundColor: CE.sepiaE }}>
    <AbsoluteFill style={{ filter: "sepia(0.45) saturate(0.85)" }}>
      <CenaB cam={cam} alvo={[0, 1, -1.4]} area={4} fundo="#3E2D1E" nevoa={[4, 11]} chave={0.35 + 0.45 * ac} amb={0.45 + 0.4 * ac} rim={0.4} corChave="#FFD9A0" corRim="#E9D6B4" hemi={["#F3DDB0", "#2A1C12"]} corAmb="#F0D8B0">
        <Enfermaria luzes={luzes} t={t} balanca={golpe(t, b.frascos, 0.1, 0.6)} />
      </CenaB>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(30,18,8,0.55) 100%)" }} />
    <Rotulo2 t={t} a={[b.texto, "ANTES DOS ANTIBIÓTICOS", "mant"]} b={[b.texto2, "QUASE NINGUÉM SOBREVIVIA", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — hoje é raro: o antibiótico varre as bactérias e desfaz o coágulo (sem transição; zoom-punch no corte)
// =====================================================================================================================
export const cam11 = (f: number): Cam => { const u = (f - QI(11)) / (QI(12) - QI(11)); return camOrb({ c: [0, 0.05, 0.4], r: 1.0 - 0.06 * sua(u, 0, 1), yaw: graus(64 + 8 * u), el: graus(16 - 3 * u), mm: 50 }); };
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f);
  const vem = sua(t, b.punch, b.abre), abre = bat(t, b.abre, 14), onda = c01((t - b.abre) / 0.8), desfaz = sua(t, b.desfaz, b.desfaz + 0.4), check = sua(t, b.texto, b.texto + 0.4);
  const c = estCoag(99);
  const te = tempoFluxo(t, -2, -1.5, b.desfaz, b.desfaz + 0.4);
  const luz = sst(b.punch, b.punch + 10 / FPS, t);
  const e: CabecaEstado = { ...cabBase(t), casca: 0, triOp: 0.25, veias: 1, fluxo: 1, almofada: 1, enche: 1 - 0.6 * desfaz, escurece: 1 - sst(b.desfaz, b.desfaz + 0.3, t), cerebroPulso: 0.15 };
  const pV = naCurva(veia(1), mix(0.5, 0.83, vem)), dV = tangente(veia(1), mix(0.5, 0.83, vem));
  const bactS = 1 - sst(b.texto, b.texto + 0.3, t);
  const [dx, dy] = dxCam(cam);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={CAB.almofada} area={0.9} chave={0.8 + 0.35 * luz} amb={0.85 + 0.3 * luz}>
      <CabecaVidro e={{ ...e, t: te }}>
        <Coagulo {...c} desfaz={Math.max(desfaz, 0)} t={t} bactS={bactS} />
        <Capsula3D p={[pV[0] + 0.02, pV[1] + 0.03, pV[2]]} s={0.06 * (1 - sst(b.desfaz, b.desfaz + 0.35, t))} abre={abre} rot={[0, Math.atan2(-dV[2], dV[0]), Math.atan2(dV[1], Math.hypot(dV[0], dV[2]))]} />
        <OndaMenta c={[pV[0], pV[1], pV[2]]} k={onda} R={0.45} />
        <Alerta3D p={[0.05, 0.34, 0.6]} s={0.085} cam={cam} check={check} />
      </CabecaVidro>
    </CenaN>
    <Luz k={0.55 + 0.45 * luz} />
    <Rotulo t={t} em={b.texto} texto="HOJE É RARO" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};
export { brilhaM, BL, EXPR };
