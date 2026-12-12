// Cenas S01–S07 do Short "mosquito" (60 fps) + o GANCHO do loop (a S14 termina na mesma cena do quadro 0, com a câmera
// chegando exatamente em CAM0 no quadro 1619 e as fases periódicas em τ = f − 1619 → o último quadro É o quadro 0).
// Tudo que não é o Palito é Three.js (kit mosquito + bloco de pele do kit pele + quarto do kit sono); o Palito é recorte
// 2D deitado na cama, só na S02 e na S12.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, mix } from "../../kit/banho/base";
import { BlocoPele, CenaPele, type Relevo, type Tinta } from "../../kit/pele/base";
import { CenaNoite, QUARTO, Quarto } from "../../kit/sono/base";
import { AG_SALIVA, BracoMacro, CM, FundoQuarto, GotasSaliva, HaloM, Mosquito, PERM, Poeira, Probo, Vaso, caminhosAgulhas, pontaAgulha, type Gota, type Nervo } from "../../kit/mosquito/base";
import { DORME, PalDeitado, alvoMundo, caixaDeitado, Rotulos, avanca, bat, camMM, esf, esqueleto, gira, lin, mixCamM, mola, noPalito, pulso, sst, sua, useP, vivo } from "./comum";
import { B, FPS, kTrans } from "./tempo";

const PI = Math.PI;
export const Y_TXT = 340;
export type PropsCena = { txt?: boolean };

// ---------- o mundo macro: bloco de pele (topo em y = 0, corte transversal na frente em z = 0); a probóscide entra em E ----------
export const ZP = 0.006, EP = 0.05, PROF = 0.8;
export const E: Vec3 = [0, 0, ZP];
export const VASO = { c: [0.02, -0.37, 0.0] as Vec3, R: 0.05, L: 2.0 };
/** as terminações nervosas: sobem de cima do vaso até logo abaixo da epiderme, dos dois lados da picada */
export const NERVOS: Nervo[] = [
  { base: [0.3, -0.29, ZP + 0.003], ponta: [0.26, -0.095, ZP + 0.003], curva: 0.025 },
  { base: [0.44, -0.29, ZP + 0.003], ponta: [0.4, -0.085, ZP + 0.003], curva: -0.03 },
  { base: [0.57, -0.29, ZP + 0.003], ponta: [0.55, -0.1, ZP + 0.003], curva: 0.02 },
  { base: [-0.3, -0.29, ZP + 0.003], ponta: [-0.27, -0.09, ZP + 0.003], curva: -0.025 },
  { base: [-0.45, -0.29, ZP + 0.003], ponta: [-0.42, -0.1, ZP + 0.003], curva: 0.03 },
];
/** fundo do quarto desfocado com paralaxe pela câmera */
export const Fundo: React.FC<{ cam: Cam; borra?: number; luz?: number }> = ({ cam, borra = 26, luz = 1 }) => (
  <FundoQuarto dx={-cam.pos[0] * 300} dy={cam.pos[1] * 140} z={1.05} borra={borra} luz={luz} />
);
/** a luz macro de sempre (mesmos parâmetros em todos os macros) */
export const Macro: React.FC<{ cam: Cam; alvo?: Vec3; children: React.ReactNode; near?: number }> = ({ cam, alvo = [0.1, 0.1, 0], children, near = 0.01 }) => (
  <CenaPele cam={cam} alvo={alvo} area={0.7} chave={0.95} amb={0.95} rim={1.15} near={near} far={20}>{children}</CenaPele>
);
/** o bloco de pele dos macros: covinha na entrada, tintas (menta da anestesia etc.) */
export const Pele: React.FC<{ chave: string; covinha?: number; tintas?: Tinta[]; relevo?: Relevo[] }> = ({ chave, covinha = 0, tintas = [], relevo = [] }) => (
  <BlocoPele w={2.0} d={0.9} ep={EP} prof={PROF} nx={200} relevo={[...(covinha > 0.0002 ? [{ x: 0, z: 0, r: 0.032, rz: 0.04, h: -covinha }] : []), ...relevo]} tintas={tintas} chave={chave} />
);
/** batida das asas: período de 10 quadros (fase 0 no quadro 0); `rapido` mistura o de 6 quadros (as duas dividem 1620) */
export const asaEm = (tau: number, rapido = 0) => (1 - rapido) * Math.sin((2 * PI * tau) / 10) + rapido * Math.sin((2 * PI * tau) / 6);
/** asas em repouso: tremidinha lenta (período de 54 quadros) */
export const asaRepouso = (f: number, a = 0.08) => a * Math.sin((2 * PI * f) / 54);
/** as gotas de saliva que saem da ponta da agulha da saliva (u = tempo desde a 1ª gota) */
export const gotasDaPonta = (ponta: Vec3, u: number, n = 7, esp = 0.09, part = 0, brilhoPart = 0, er = 1): Gota[] => Array.from({ length: n }, (_, i) => {
  const nas = i * 0.16, v = u - nas; if (v <= 0) return { p: ponta, r: 0 };
  const cresce = bat(v, 0, 12), ang = -PI / 2 + (i % 2 ? 1 : -1) * (0.5 + 0.18 * i), d = esp * (1 - Math.exp(-v * 1.4)) * (0.5 + 0.12 * i);
  return { p: [ponta[0] + d * Math.cos(ang), ponta[1] + d * Math.sin(ang) - 0.004, ponta[2] + 0.004 + 0.002 * (i % 3)], r: er * (0.011 + 0.004 * ((i * 7) % 3)) * cresce, part: c01(part * 1.6 - i * 0.12), brilhoPart, semente: i + 3 };
});

// =====================================================================================================================
// O GANCHO (S01 e fim da S14): close macro 3D (85 mm, ¾ de frente) do mosquito pousado no bloco de pele em corte, a
// probóscide afundando com a covinha, as agulhas na transparência da bainha, as asas batendo; fundo: o quarto desfocado
// =====================================================================================================================
export const ALVO0: Vec3 = [0.19, 0.32, -0.05];
/** a câmera do quadro 0 (85 mm): o mosquito com ≥ 800 px de altura, centro em y ≈ 1000 */
export const CAM0: Cam = camMM(esf(ALVO0, 2.95, -0.3, (10 * PI) / 180), ALVO0, 85);
/** push-in contínuo 1,00 → 1,05 da S01 (dolly para o alvo, 5% de escala) */
const camS01 = (f: number) => avanca(CAM0, 0.048 * sua(f / FPS, 0, 101 / FPS));
/** estado da probóscide no quadro 0 */
export const PRESS0 = 0.012, PROF0 = 0.02;
type GP = { f: number; cam?: Cam; tau?: number; estado0?: boolean; press?: number; ampK?: number };
export const GanchoCena: React.FC<GP> = ({ f, cam: camE, tau: tau0, estado0 = false, press: pressE, ampK = 1 }) => {
  const t = f / FPS, b = B.s01, tau = tau0 ?? f;
  const afunda = estado0 ? 0 : bat(t, b.afunda, 18), rapido = estado0 ? 0 : sua(t, b.asas, b.asas + 0.25), dobra = estado0 ? 0 : 0.32 * sua(t, b.asas, b.brilho + 0.3);
  const gl = estado0 || t < b.brilho ? -1 : lin(t, b.brilho, b.brilho + 0.36), pontas = estado0 ? 0 : bat(t, b.brilho + 0.18, 16);
  const press = pressE ?? PRESS0 + 0.019 * afunda;
  const cam = camE ?? camS01(f);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.2, 0.2, 0]}>
      <Pele chave="g" covinha={press * 0.85} tintas={[{ x: 0, z: 0, r: 0.05, cor: "#F6B9A6", k: 0.25 + 4 * press }]} />
      <Mosquito p={E} k="g" asa={asaEm(tau, rapido)} ampAsa={ampK * (1 + 0.15 * rapido)} borrao={rapido} />
      <Probo p={E} k="g" dobra={dobra} afunda={press} prof={PROF0 + 0.5 * press} brilho={gl} pontas={pontas} />
      <Poeira c={[0.2, 0.35, -0.1]} tam={[1.2, 0.9, 0.6]} t={tau / FPS} k="g" a={0.35} />
    </Macro>
  </AbsoluteFill>);
};
export const S01: React.FC<PropsCena> = () => { const { f } = useP(1); return <GanchoCena f={f} />; };

// =====================================================================================================================
// S02 — o QUARTO DE MAQUETE à noite (35 mm, metade da escala do kit sono): o Palito deitado dormindo; um mosquito pequeno
// voa em zigue-zague até o braço. T1 = guindaste de ~0,8 m + órbita de 35° até o macro do mosquito pousando no braço.
// =====================================================================================================================
export const ESC_Q = 0.5, DWQ = 0.2;
export const CAB_Q: Vec3 = [-0.31, 0.3, 0.02];
export const FUNDO_Q = CM.petroleoF;
/** a câmera larga do quarto (de frente para a cama, 35 mm): a cama corre na horizontal da tela e o Palito deita ao longo dela */
const YAW_Q = (10 * PI) / 180, EL_Q = (22 * PI) / 180;
export const C0_S02: Cam = camMM(esf([-0.185, 0.3, 0.02], 1.2, YAW_Q, EL_Q), [-0.185, 0.3, 0.02], 35);
/** o braço do Palito em CREME (3D): o antebraço deitado no colchão, ao lado da barriga, ao longo de x. O braço 2D do
 *  recorte sai do ombro e a MÃO chega na ponta dele (alvoD por quadro, `maoNoBraco`); o mosquito pousa em cima dele. */
export const BRACO = { p: [CAB_Q[0] + 0.186, 0.5 * QUARTO.yColchao + 0.011, CAB_Q[2]] as Vec3, R: 0.011, L: 0.06 };
const MAO_Q: Vec3 = [BRACO.p[0] + BRACO.L / 2 + 0.004, BRACO.p[1] + 0.004, BRACO.p[2]];
export const maoNoBraco = (cam: Cam) => alvoMundo(cam, CAB_Q, DWQ, MAO_Q);
/** lado do cotovelo no alcance (o cotovelo fica embaixo, perto do colchão) */
export const COT_Q = -1;
export const S_MOSQ2 = 0.05;
/** o ponto de pouso: em cima do braço; o mosquito fica centrado no braço (o corpo dele vai para −z) */
export const POUSO: Vec3 = [BRACO.p[0] - 0.004, BRACO.p[1] + BRACO.R, BRACO.p[2] + 0.09 * S_MOSQ2];
export const C1_S02: Cam = camMM(esf(POUSO, 0.12, (-22 * PI) / 180, (16 * PI) / 180), [POUSO[0] + 0.006, POUSO[1] + 0.012, POUSO[2]], 35);
/** o Palito sai de quadro INTEIRO deslizando para a esquerda (32 quadros) no começo da T1 */
export const deslizaS02 = (f: number, cam: Cam) => -sua(f, 116, 152) * Math.max(1200, caixaDeitado(cam, CAB_Q, DWQ).x1 + 60);
export const cam02 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T1", f), base = mixCamM(C0_S02, C1_S02, k);
  // a entrada com mola 0,8 (o quarto assenta no quadro): um leve recuo que volta
  const m = 1 - mola(t, B.s02.entra - 0.08, 0.55);
  return { ...base, pos: [base.pos[0] + 0.03 * m, base.pos[1] + 0.02 * m, base.pos[2] + 0.04 * m] };
};
/** voo em zigue-zague do mosquito até o pouso (posição da entrada da probóscide) */
const voo = (t: number): { p: Vec3; dobra: number; ergue: number; asaA: number; borrao: number } => {
  const b = B.s02, u = lin(t, 1.7, b.pousa), e = 1 - (1 - u) ** 2.2, ini: Vec3 = [POUSO[0] + 0.3, POUSO[1] + 0.2, POUSO[2] - 0.12];
  const zig = (1 - u) * 0.04 * Math.sin(u * PI * 4.2), zz = (1 - u) * 0.03 * Math.sin(u * PI * 3.1 + 1);
  const p: Vec3 = [mix(ini[0], POUSO[0], e) + zz * 0.5, mix(ini[1], POUSO[1], e) + zig + 0.03 * (1 - u), mix(ini[2], POUSO[2], e) + zz];
  const dobra = bat(t, b.pousa - 0.04, 14), desce = sua(t, b.desce, b.desce + 0.35);
  return { p, dobra, ergue: 0.045 * (1 - desce), asaA: 1 - 0.85 * sua(t, b.pousa, b.pousa + 0.3), borrao: 1 - sua(t, b.pousa, b.pousa + 0.25) };
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = vivo(cam02(f), t, 0.0015), v = voo(t);
  const luz = 0.45 + 0.55 * sst(t, b.entra, b.entra + 0.2);
  const desce = sua(t, b.desce, b.desce + 0.35);
  return (<AbsoluteFill style={{ backgroundColor: FUNDO_Q }}>
    <CenaNoite cam={cam} alvo={[0, 0.25, 0]} area={1.0} chave={0.55} amb={0.75} rim={0.8} quente={0.85} near={0.01} far={30}>
      <group scale={ESC_Q}><Quarto t={t} lua={0} abajur={luz} tom="petroleo" /></group>
      <BracoMacro p={BRACO.p} R={BRACO.R} L={BRACO.L} marca={0.4 * desce} />
      <Mosquito p={v.p} s={S_MOSQ2} k="voo" asa={asaEm(f, 1)} ampAsa={0.35 + 0.8 * v.asaA} borrao={v.borrao} dobra={v.dobra} ergue={v.ergue} />
      <Probo p={v.p} s={S_MOSQ2} k="voo" ergue={v.ergue} afunda={0.008 * desce} prof={0.0} />
    </CenaNoite>
    <PalDeitado cam={cam} cab={CAB_Q} dw={DWQ} expr={DORME} t={t} semente={2} minAlt={f < 114 ? 420 : 0} inteiro={f < 114} nome="S02" dx={deslizaS02(f, cam)} alvoD={maoNoBraco(cam)} cotD={COT_Q} sombra={0.25} />
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "ELE TE PICA", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — A BAINHA ABRE E AS 6 AGULHAS (macro extremo de lado, 100 mm): a bainha dobra para trás e fica de fora; as seis
// agulhas saem, entram juntas na pele e se abrem em leque curto. T2 = dolly descendo ao lado da probóscide, da cabeça até
// as pontas dentro da pele.
// =====================================================================================================================
export const CAM3a: Cam = camMM(esf([0.07, 0.19, 0], 0.72, 0.1, (6 * PI) / 180), [0.07, 0.19, 0], 100);
export const CAM3b: Cam = camMM(esf([0.005, -0.06, 0.0], 0.62, 0.06, (3 * PI) / 180), [0.005, -0.06, 0.0], 100);
export const cam03 = (f: number) => mixCamM(CAM3a, CAM3b, kTrans("T2", f));
export const estadoS03 = (t: number) => {
  const b = B.s03, dobra = sua(t, b.dobra, b.dobra + 18 / FPS), entram = sua(t, b.entram, b.entram + 0.4);
  return { dobra, prof: 0.035 + 0.11 * entram, leque: sst(t, b.entram + 0.15, b.entram + 0.55), pontas: bat(t, b.fimT2 - 0.15, 16), sai: bat(t, b.texto, 14) };
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = vivo(cam03(f), t, 0.0008), s = estadoS03(t);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.05, 0.05, 0]} near={0.005}>
      <Pele chave="s03" covinha={0.012 * (1 - s.dobra) + 0.003} tintas={[{ x: 0, z: 0, r: 0.045, cor: "#F6B9A6", k: 0.3 }]} />
      <Mosquito p={E} k="s03" asa={asaRepouso(f, 0.1)} ampAsa={1} />
      <Probo p={E} k="s03" dobra={s.dobra} afunda={0.012 * (1 - s.dobra)} prof={s.prof} leque={s.leque} pontas={Math.max(s.pontas, 0.35 * s.sai)} brilho={t >= b.texto ? lin(t, b.texto, b.texto + 0.4) * 0.999 : -1} />
      <Poeira c={[0.05, 0.1, 0.05]} tam={[0.5, 0.5, 0.3]} t={t} n={24} r={0.0018} k="s03" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "6 AGULHAS", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — o CORTE DA PELE (60 mm): as seis agulhas descendo pela epiderme e pela derme, procurando caminho; na superfície
// só uma marquinha; dolly lateral lento; o vaso sanguíneo aparece no fundo da derme, pulsando
// =====================================================================================================================
export const C04: Cam = camMM(esf([0.0, -0.17, 0], 1.25, -0.12, (4 * PI) / 180), [0.0, -0.17, 0], 60);
export const cam04 = (t: number): Cam => {
  const m = 1 - mola(t, B.s04.entra - 0.05, 0.55), c = C04, dx = 0.09 * lin(t, 5.1, 6.9);
  return { ...c, pos: [c.pos[0] + dx, c.pos[1] - 0.02 * m, c.pos[2] + 0.06 * m], alvo: [c.alvo[0] + dx, c.alvo[1], c.alvo[2]] };
};
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(4), b = B.s04, cam = vivo(cam04(t), t, 0.002);
  const mexe = 0.03 * Math.sin(PI * 2 * lin(t, b.mexe, b.mexe + 0.6)) * (1 - lin(t, b.mexe + 0.6, b.mexe + 0.9)) + 0.012 * Math.sin((2 * PI * t) / PERM.p90) * lin(t, 5.1, 5.6);
  const prof = 0.17 + 0.07 * sua(t, 5.1, 6.85), vaso = bat(t, b.vaso, 18), pul = 0.5 + 0.5 * Math.sin((2 * PI * (t - b.vaso)) / PERM.p54);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0, -0.1, 0]}>
      <Pele chave="s04" covinha={0.004} tintas={[{ x: 0, z: 0, r: 0.03, cor: "#F2A99A", k: 0.35 }]} />
      <Mosquito p={E} k="s04" asa={asaRepouso(t * FPS, 0.06)} />
      <Probo p={E} k="s04" dobra={1} prof={prof} leque={0.6} mexe={mexe} incl={-0.1} />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s04" esc={vaso} pulso={pul * vaso} />
      {vaso > 0.01 ? <HaloM p={[VASO.c[0], VASO.c[1], 0.07]} r={0.2 * vaso} cor={CM.sangueL} a={0.25 * vaso * pul} k="vaso4" /> : null}
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "POR QUE NÃO SENTE?", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — A AGULHA DA SALIVA (macro na derme): a agulha do meio ganha contorno manteiga e solta pela ponta as gotinhas
// azul-céu de saliva. T3 = mergulho acompanhando a agulha até a ponta.
// =====================================================================================================================
const AG5 = { p: E, prof: 0.24, leque: 1, incl: -0.1 };
export const PONTA_SAL: Vec3 = pontaAgulha(AG5, AG_SALIVA);
export const CAM5a: Cam = camMM(esf([0.0, -0.11, 0], 0.62, 0.15, (5 * PI) / 180), [0.0, -0.11, 0], 70);
export const CAM5b: Cam = camMM(esf([PONTA_SAL[0] - 0.005, PONTA_SAL[1] - 0.015, 0], 0.2, 0.18, (-4 * PI) / 180), [PONTA_SAL[0] - 0.005, PONTA_SAL[1] - 0.015, 0], 70);
export const cam05 = (f: number) => mixCamM(CAM5a, CAM5b, kTrans("T3", f));
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = vivo(cam05(f), t, 0.0008);
  const cont = bat(t, b.contorno, 12), u = t - b.gota;
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0, -0.15, 0]} near={0.004}>
      <Pele chave="s05" covinha={0.004} />
      <Probo p={E} k="s05" dobra={1} prof={AG5.prof} leque={1} incl={AG5.incl} salivaK={cont} pontas={0.3} semAcima />
      <GotasSaliva gotas={gotasDaPonta(PONTA_SAL, u, 7, 0.05, 0, 0, 0.5)} t={t} k="s05" />
      {u > 0 ? <HaloM p={[PONTA_SAL[0], PONTA_SAL[1], PONTA_SAL[2] + 0.01]} r={0.03} cor={CM.ceu} a={0.6 * pulso(t, b.gota - 0.05, 0.45)} k="sal5" /> : null}
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s05" />
      <Poeira c={[0, -0.15, 0.06]} tam={[0.5, 0.4, 0.1]} t={t} n={20} r={0.0016} k="s05" a={0.25} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "SALIVA", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — A SALIVA IMPEDE O SANGUE DE COAGULAR (macro do vaso de vidro): a ponta das agulhas entra no vaso; a saliva se
// espalha dentro e as plaquinhas que se juntavam se separam. T4 = órbita de 40° em volta do vaso.
// =====================================================================================================================
const C6: Vec3 = [0.0, -0.33, 0.0];
export const cam06 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T4", f), m = 1 - mola(t, B.s06.entra - 0.05, 0.55), yaw = ((-22 + 40 * k) * PI) / 180;
  return camMM(esf(C6, 0.5 + 0.05 * m, yaw, ((7 + 3 * k) * PI) / 180), C6, 70);
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = vivo(cam06(f), t, 0.001);
  const entra = sua(t, b.ponta - 0.3, b.ponta + 0.1), prof = 0.275 + 0.07 * entra, junta = sst(t, 8.9, b.texto), separa = sua(t, b.texto, b.texto + 0.5), saliva = bat(t, b.texto - 0.05, 24);
  const sp = pontaAgulha({ p: E, prof, leque: 0.8, incl: -0.1 }, AG_SALIVA);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={C6} near={0.004}>
      <Pele chave="s06" covinha={0.004} />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s06" plaq={1} junta={junta} separa={separa} saliva={saliva} vel={0.1 + 0.06 * separa} />
      <Probo p={E} k="s06" dobra={1} prof={prof} leque={0.8} incl={-0.1} salivaK={0.6} pontas={0.5 * pulso(t, b.ponta, 0.4)} semAcima />
      <GotasSaliva gotas={gotasDaPonta(sp, t - 8.9 + 0.6, 4, 0.04)} t={t} k="s06" />
      {entra > 0.5 ? <HaloM p={[sp[0], sp[1], sp[2] + 0.02]} r={0.05} cor={CM.perola} a={0.6 * pulso(t, b.ponta, 0.4)} k="ponta6" /> : null}
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "NÃO COAGULA", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — O MOSQUITO BEBE O SANGUE (o plano mais caprichado): corte 3D da pele com o mosquito em cima; o sangue sobe pelas
// agulhas em pulsos, passa pela cabeça, o abdômen incha e fica avermelhado; a saliva continua descendo ao lado
// =====================================================================================================================
export const PROF_VASO = 0.345;
export const CAM7: Cam = camMM(esf([0.14, 0.08, -0.02], 2.35, -0.16, (6 * PI) / 180), [0.14, 0.08, -0.02], 50);
/** o sangue subindo: fração do caminho do canal (da ponta até a cabeça), fase dos pulsos (período 36 quadros) */
export const sangueEm = (t: number, ini: number, dur = 0.85) => ({ k: sua(t, ini, ini + dur), fase: ((t * FPS) % 36) / 36 });
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = vivo(avanca(CAM7, 0.07 * sua(t, 11.0, 13.1)), t, 0.002);
  const sg = sangueEm(t, b.sobe), cab = sst(t, b.cabeca - 0.1, b.cabeca + 0.2), cheio = 0.62 * bat(t, b.incha, 30) + 0.2 * bat(t, b.mais, 18);
  const batida = pulso(t, b.mais, 0.3), sp = pontaAgulha({ p: E, prof: PROF_VASO, leque: 0.8, incl: -0.1 }, AG_SALIVA);
  const pulAbd = 0.5 + 0.5 * Math.sin((2 * PI * t) / PERM.p36);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.15, 0.0, 0]}>
      <Pele chave="s07" covinha={0.005} />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s07" pulso={0.4 * pulAbd} plaq={0.6} separa={1} />
      <Mosquito p={E} k="s07" asa={Math.sin((2 * PI * t) / PERM.p10) * batida + asaRepouso(f, 0.05)} ampAsa={1.2} cheio={cheio} pulsoAbd={cheio > 0.05 ? 0.4 * pulAbd : 0} cabecaSangue={cab} />
      <Probo p={E} k="s07" dobra={1} prof={PROF_VASO} leque={0.8} incl={-0.1} sangue={sg.k} faseSangue={sg.fase} salivaK={0.35} />
      <GotasSaliva gotas={gotasDaPonta(sp, t - 10.6, 5, 0.06)} t={t} k="s07" />
      <Poeira c={[0.15, 0.3, -0.05]} tam={[1.4, 0.8, 0.5]} t={t} n={30} r={0.003} k="s07" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "ELE BEBE O SANGUE", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};
export { caminhosAgulhas, esqueleto, gira, noPalito, DORME, PalDeitado };
