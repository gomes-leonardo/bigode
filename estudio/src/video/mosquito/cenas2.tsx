// Cenas S08–S14 do Short "mosquito" (60 fps): o abdômen cheio (T5), a substância da saliva (T6), o bloqueio dos
// receptores de dor (zoom-punch), a pele anestesiada (T7), o Palito dormindo sem sentir, sugando o sangue e o push-in
// final que converge no quadro 0 (T8, loop). As capas 2 e 3 são quadros congelados de cenas sem o rótulo.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, mix } from "../../kit/banho/base";
import { CenaNoite, Quarto } from "../../kit/sono/base";
import { ABDOMEN, AG_SALIVA, BracoMacro, CM, GotasSaliva, HaloM, Mosquito, Nervos, PERM, Particulas, Poeira, Probo, VeuM, Vaso, aoLongo, caminhoNervo, caminhosAgulhas, noMosquito, pontaAgulha, type Gota, type PulsoDor } from "../../kit/mosquito/base";
import { DORME, PalDeitado, Rotulos, avanca, bat, camMM, esf, lin, mixCamM, mola, pulso, sst, sua, useP, vivo } from "./comum";
import { ALVO0, BRACO, CAB_Q, CAM0, COT_Q, DWQ, POUSO, maoNoBraco, E, ESC_Q, FUNDO_Q, Fundo, GanchoCena, Macro, NERVOS, PRESS0, PROF_VASO, Pele, VASO, Y_TXT, asaRepouso, gotasDaPonta, sangueEm, type PropsCena } from "./cenas";
import { B, DURACAO, FPS, kTrans } from "./tempo";

const PI = Math.PI;
const AGV = { p: E, prof: PROF_VASO, leque: 0.8, incl: -0.1 };
const PONTA_SAL_V: Vec3 = pontaAgulha(AGV, AG_SALIVA);
const ABD_W: Vec3 = noMosquito(E, 1, ABDOMEN);
const pulAbdEm = (t: number) => 0.5 + 0.5 * Math.sin((2 * PI * t) / PERM.p36);

// =====================================================================================================================
// S08 — O ABDÔMEN CHEIO (macro lateral): o abdômen avermelhado e translúcido, as pernas firmes, as agulhas dentro. T5 =
// recuo lento com inclinação do abdômen até o mosquito inteiro e o corte da pele.
// =====================================================================================================================
export const CAM8a: Cam = camMM(esf([ABD_W[0] - 0.02, ABD_W[1] - 0.02, 0], 0.95, 0.12, (4 * PI) / 180), [ABD_W[0] - 0.02, ABD_W[1] - 0.02, 0], 85, 0.1);
export const CAM8b: Cam = camMM(esf([0.15, 0.06, -0.02], 2.3, -0.05, (12 * PI) / 180), [0.15, 0.06, -0.02], 50);
export const cam08 = (f: number) => mixCamM(CAM8a, CAM8b, kTrans("T5", f));
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = vivo(cam08(f), t, 0.0015);
  const sg = sangueEm(t, 0, 0.01), pul = pulAbdEm(t) * 0.5 + 0.8 * pulso(t, b.pulsa, 0.45), luz = t >= b.luz ? lin(t, b.luz, b.luz + 0.55) : -1;
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.2, 0.15, 0]}>
      <Pele chave="s08" covinha={0.005} />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s08" plaq={0.6} separa={1} />
      <Mosquito p={E} k="s08" asa={asaRepouso(f, 0.07)} cheio={0.84} pulsoAbd={pul} luz={luz > 0.999 ? -1 : luz} cabecaSangue={0.5} />
      <Probo p={E} k="s08" dobra={1} prof={PROF_VASO} leque={0.8} incl={-0.1} sangue={1} faseSangue={sg.fase} salivaK={0.35} />
      <GotasSaliva gotas={gotasDaPonta(PONTA_SAL_V, t - 10.6, 5, 0.06)} t={t} k="s08" />
      <HaloM p={[ABD_W[0], ABD_W[1], 0.08]} r={0.12} cor={CM.sangueL} a={0.25 * pulso(t, b.pulsa, 0.45)} k="abd8" />
      <Poeira c={[0.2, 0.3, -0.05]} tam={[1.2, 0.8, 0.5]} t={t} n={30} r={0.003} k="s08" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "A MESMA SALIVA", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — A SUBSTÂNCIA DA SALIVA (macro da derme): as gotas de saliva espalhadas com as partículas manteiga acendendo
// dentro; T6 = dolly lateral acompanhando as partículas até as terminações nervosas
// =====================================================================================================================
/** as gotas de saliva espalhadas na derme (posição fixa), na frente do corte */
const ZG = 0.03;
const GOTAS9: { p: Vec3; r: number }[] = [
  [0.06, -0.2, 0.022], [0.11, -0.27, 0.018], [0.15, -0.17, 0.02], [0.2, -0.24, 0.016], [0.08, -0.13, 0.015], [0.24, -0.15, 0.014], [0.03, -0.28, 0.017],
].map(([x, y, r]) => ({ p: [x, y, ZG] as Vec3, r }));
/** caminho de uma partícula: da gota g até a pontinha do nervo n (chega em `chega`, s) */
const partEm = (i: number, t: number, sai: number, chega: number): { p: Vec3; r: number; viaja: number } => {
  const g = GOTAS9[i % GOTAS9.length], n = NERVOS[i % 3], pt = caminhoNervo(n)[8], tip: Vec3 = [pt[0] + ((i % 2) - 0.5) * 0.008, pt[1] + 0.022, pt[2] + 0.006];
  const j = Math.floor(i / GOTAS9.length), sm = i * 1.7, o: Vec3 = [g.p[0] + g.r * 0.5 * Math.cos(sm + t * 0.9), g.p[1] + g.r * 0.45 * Math.sin(sm + t * 0.9), g.p[2] + g.r * 0.4];
  const u = sua(t, sai + 0.06 * i, chega + 0.04 * j), arco = Math.sin(PI * u) * 0.04;
  return { p: [mix(o[0], tip[0], u), mix(o[1], tip[1], u) + arco, mix(o[2], tip[2], u)], r: 0.005 + 0.0015 * (i % 3), viaja: u };
};
export const CAM9a: Cam = camMM(esf([0.13, -0.2, 0], 1.3, 0.0, (3 * PI) / 180), [0.13, -0.2, 0], 70);
export const CAM9b: Cam = camMM(esf([0.39, -0.18, 0], 1.36, 0.08, (4 * PI) / 180), [0.39, -0.18, 0], 70);
export const cam09 = (f: number) => mixCamM(CAM9a, CAM9b, kTrans("T6", f));
const N_PART = 14;
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = vivo(cam09(f), t, 0.0012);
  const gotas: Gota[] = GOTAS9.map((g, i) => ({ p: [g.p[0] + 0.004 * Math.sin(t * 1.3 + i), g.p[1] + 0.003 * Math.cos(t * 1.1 + i), g.p[2]], r: g.r * bat(t, b.gotas - 0.1 + 0.05 * i, 14), part: c01((t - b.gotas - (6 * i) / FPS) * 4) * (1 - sua(t, b.flutua, b.flutua + 0.5)), brilhoPart: c01((t - b.gotas - (6 * i) / FPS) * 4), semente: i + 11 }));
  const parts = Array.from({ length: N_PART }, (_, i) => partEm(i, t, b.flutua, 18.3)).map((q, i) => ({ p: q.p, r: q.r * c01((t - b.flutua - 0.06 * i) * 8) }));
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.25, -0.2, 0]} near={0.004}>
      <Pele chave="s09" covinha={0.004} />
      <Probo p={E} k="s09" dobra={1} prof={PROF_VASO} leque={0.8} incl={-0.1} salivaK={0.35} semAcima />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s09" plaq={0.6} separa={1} />
      <GotasSaliva gotas={gotas} t={t} k="s09" />
      <Particulas pts={parts} k="s09" />
      <Nervos nervos={NERVOS} k="s09" brilho={0.35} />
      <Poeira c={[0.25, -0.18, 0.05]} tam={[0.8, 0.4, 0.1]} t={t} n={22} r={0.0016} k="s09" a={0.25} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "UMA SUBSTÂNCIA", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — BLOQUEIA OS RECEPTORES DE DOR (macro dos nervos; o zoom-punch único é no corte de entrada, no Video.tsx): os
// pulsos coral sobem pelos fios; as partículas manteiga cobrem as pontinhas como capuzes; os pulsos param no meio e somem
// =====================================================================================================================
export const CAM10: Cam = camMM(esf([0.39, -0.18, 0], 1.36, 0.1, (4 * PI) / 180), [0.39, -0.18, 0], 70);
export const cam10 = (t: number) => vivo(avanca(CAM10, 0.06 * sua(t, 17.3, 19.6)), t, 0.0012);
/** os pulsos de dor: 3 nervos × 2 pulsos, sobem da base até a ponta em 0,6 s (período de 36 quadros, defasados) */
const pulsosEm = (t: number, para: number): PulsoDor[] => [0, 1, 2].flatMap((n) => [0, 1].map((j) => {
  const per = 0.6, fase = n * 0.21 + j * 0.3, tt = Math.min(t, para), u = (((tt / per + fase) % 1) + 1) % 1;
  const some = t > para ? 1 - bat(t, para, 14) : 1, ent = c01((t - 17.3) * 6);
  return { n, u: 1 - u, a: some * ent * Math.sin(PI * Math.min(1, u * 1.15)) ** 0.5 };
}));
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(10), b = B.s10, cam = cam10(t);
  const cap = [0, 1, 2].map((i) => bat(t, b.cobre + 0.05 * i, 14)), quieto = 0.35 + 0.35 * pulso(t, b.quietas, 0.6);
  const parts = Array.from({ length: N_PART }, (_, i) => partEm(i, t, 16.5, b.cobre)).map((q) => ({ p: q.p, r: q.r * (1 - sst(q.viaja, 0.92, 1)) }));
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.4, -0.18, 0]} near={0.004}>
      <Pele chave="s10" covinha={0.004} />
      <Nervos nervos={NERVOS} k="s10" brilho={quieto} capuz={cap} pulsos={pulsosEm(t, b.param)} />
      <Particulas pts={parts} k="s10" />
      <GotasSaliva gotas={GOTAS9.map((g, i) => ({ p: g.p, r: g.r, part: 0, semente: i + 11 }))} t={t} k="s10" />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s10" plaq={0.6} separa={1} />
      <Poeira c={[0.4, -0.18, 0.05]} tam={[0.6, 0.4, 0.1]} t={t} n={22} r={0.0016} k="s10" a={0.25} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "BLOQUEIA A DOR", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — A PELE ANESTESIADA: o véu menta se espalha em volta da picada; os nervos apagados. T7 = órbita de 30° subindo do
// corte até a superfície, onde o mosquito continua pousado, tranquilo
// =====================================================================================================================
const C11a: Vec3 = [0.08, -0.16, 0], C11b: Vec3 = [0.2, 0.18, -0.06];
export const cam11 = (f: number): Cam => { const k = kTrans("T7", f), c: Vec3 = [mix(C11a[0], C11b[0], k), mix(C11a[1], C11b[1], k), mix(C11a[2], C11b[2], k)]; return camMM(esf(c, mix(1.15, 1.75, k), mix(0.12, -0.12, k), ((3 + 30 * k) * PI) / 180), c, 60); };
/** véu menta (tinta na pele) em volta da picada */
export const tintasMenta = (v: number) => (v > 0.003 ? [{ x: 0, z: 0, r: 0.3 * (0.4 + 0.6 * v), cor: CM.menta, k: 0.75 * v }, { x: 0, z: 0, r: 0.12, cor: CM.mentaL, k: 0.5 * v }] : []);
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = vivo(cam11(f), t, 0.0015);
  const veu = bat(t, b.veu, 16), calma = sst(t, b.superficie - 0.3, b.superficie + 0.4);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.15, 0.05, 0]}>
      <Pele chave="s11" covinha={0.005} tintas={tintasMenta(veu)} />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s11" plaq={0.6} separa={1} />
      <Nervos nervos={NERVOS} k="s11" brilho={0.25} apaga={veu} capuz={[1, 1, 1].map(() => 1 - 0.45 * veu)} />
      <Mosquito p={E} k="s11" asa={asaRepouso(f, 0.06)} cheio={0.84} pulsoAbd={0.3 * pulAbdEm(t)} cabecaSangue={0.4} />
      <Probo p={E} k="s11" dobra={1} prof={PROF_VASO} leque={0.8} incl={-0.1} sangue={1} faseSangue={((t * FPS) % 36) / 36} salivaK={0.3} />
      <VeuM p={[0.0, -0.16, 0.03]} r={0.36} a={0.75 * veu} k="s11c" esc={[1.25, 0.8]} />
      <VeuM p={[0.0, 0.012, -0.05]} r={0.32} a={0.5 * veu * (0.6 + 0.4 * calma)} k="s11t" esc={[1.3, 0.55]} />
      <Poeira c={[0.15, 0.3, -0.05]} tam={[1.2, 0.8, 0.5]} t={t} n={30} r={0.003} k="s11" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "PELE ANESTESIADA", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — O QUARTO À NOITE (35 mm): o Palito dormindo tranquilo, sem reagir; no braço (o cotovelo), o mosquito pequeno com
// o abdômen avermelhado; dolly lento em direção ao braço (o Palito sempre inteiro)
// =====================================================================================================================
// as câmeras da S12 têm a MESMA orientação da câmera larga da S02 (só translação): o antebraço 2D continua exatamente sobre
// o braço creme 3D, e o Palito continua inteiro no quadro durante o dolly
export const C12a: Cam = camMM(esf([-0.185, 0.3, 0.02], 1.24, (10 * PI) / 180, (22 * PI) / 180), [-0.185, 0.3, 0.02], 35);
export const C12b: Cam = camMM(esf([-0.17, 0.3, 0.02], 1.1, (10 * PI) / 180, (22 * PI) / 180), [-0.17, 0.3, 0.02], 35);
export const cam12 = (t: number): Cam => { const m = 1 - mola(t, B.s12.entra - 0.05, 0.55), c = mixCamM(C12a, C12b, sua(t, 21.8, B.s12.chega + 0.35)); return { ...c, pos: [c.pos[0] + 0.03 * m, c.pos[1] + 0.02 * m, c.pos[2] + 0.04 * m] }; };
/** na S12 o mosquito (cheio de sangue) aparece um pouco maior, para ser lido de longe */
const S12_MOSQ = 0.08, P12: Vec3 = [POUSO[0], POUSO[1], BRACO.p[2] + 0.09 * S12_MOSQ];
const LUZ12 = { alvo: [0, 0.25, 0] as Vec3, area: 1.0, chave: 0.55, amb: 0.75, rim: 0.8, quente: 0.85, near: 0.01, far: 30 };
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(12), b = B.s12, cam = vivo(cam12(t), t, 0.0015);
  return (<AbsoluteFill style={{ backgroundColor: FUNDO_Q }}>
    <CenaNoite cam={cam} {...LUZ12}>
      <group scale={ESC_Q}><Quarto t={t} lua={0} abajur={1} tom="petroleo" /></group>
      <BracoMacro p={BRACO.p} R={BRACO.R} L={BRACO.L} marca={0.4} />
    </CenaNoite>
    <PalDeitado cam={cam} cab={CAB_Q} dw={DWQ} expr={DORME} t={t} semente={4} minAlt={420} inteiro nome="S12" sombra={0.25} alvoD={maoNoBraco(cam)} cotD={COT_Q} />
    <AbsoluteFill>
      <CenaNoite cam={cam} {...LUZ12} transparente>
        <Mosquito p={P12} s={S12_MOSQ} k="s12" asa={asaRepouso(f, 0.08)} cheio={0.84} pulsoAbd={0.4 * pulAbdEm(t)} sombra={false} />
        <Probo p={P12} s={S12_MOSQ} k="s12" dobra={1} afunda={0.008} prof={0} />
      </CenaNoite>
    </AbsoluteFill>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "SEM SENTIR", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — SUGANDO O SANGUE (macro lateral): o abdômen cheio e avermelhado, o sangue subindo em pulsos pelas agulhas dentro
// do corte, a saliva descendo, o véu menta em volta da picada; push-in lento
// =====================================================================================================================
export const CAM13: Cam = camMM(esf([0.13, 0.05, -0.02], 2.1, 0.2, (5 * PI) / 180), [0.13, 0.05, -0.02], 50);
export const S13: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(13), b = B.s13, cam = vivo(avanca(CAM13, 0.08 * sua(t, 23.7, 25.4)), t, 0.0015);
  const sg = sangueEm(t, b.sobe - 0.1, 0.5), pulsa = pulso(t, b.pulsa, 0.5), cheio = 0.84 + 0.08 * bat(t, b.pulsa, 18);
  const desce = sua(t, b.saliva, b.saliva + 0.3);
  const ag = caminhosAgulhas(AGV)[AG_SALIVA].todo;
  const gotas: Gota[] = [0, 1, 2].map((i) => { const u = c01(desce * 1.2 - 0.12 * i) * 0.9 + 0.08 + 0.02 * i; return { p: (([x, y, z]) => [x + 0.012, y, z + 0.008] as Vec3)(aoLongo(ag, mix(0.45, 0.95, u))), r: 0.011 * bat(t, b.saliva + 0.07 * i, 12) }; });
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0.15, 0.05, 0]}>
      <Pele chave="s13" covinha={0.005} tintas={tintasMenta(1)} />
      <Vaso c={VASO.c} R={VASO.R} L={VASO.L} t={t} k="s13" plaq={0.6} separa={1} pulso={0.3 * pulAbdEm(t)} />
      <Mosquito p={E} k="s13" asa={asaRepouso(f, 0.06)} cheio={cheio} pulsoAbd={0.3 * pulAbdEm(t) + 0.9 * pulsa} cabecaSangue={0.5} />
      <Probo p={E} k="s13" dobra={1} prof={PROF_VASO} leque={0.8} incl={-0.1} sangue={Math.max(0.35, sg.k)} faseSangue={sg.fase} salivaK={0.35} />
      <GotasSaliva gotas={[...gotas, ...gotasDaPonta(PONTA_SAL_V, t - 22.9, 4, 0.05)]} t={t} k="s13" />
      <VeuM p={[0.0, -0.14, 0.03]} r={0.34} a={0.6} k="s13c" esc={[1.25, 0.8]} />
      <Poeira c={[0.15, 0.3, -0.05]} tam={[1.2, 0.8, 0.5]} t={t} n={30} r={0.003} k="s13" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "SUGANDO O SANGUE", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — O LOOP: macro do mosquito na pele; T8 = push-in que chega EXATAMENTE em CAM0 no quadro 1619; a probóscide volta a
// afundar e as asas batem como no quadro 0 (fases em τ = f − 1619); o texto-gancho volta cheio (Video.tsx)
// =====================================================================================================================
export const CAM14a: Cam = camMM(esf(ALVO0, 4.1, -0.3, (19 * PI) / 180), ALVO0, 85);
export const cam14 = (f: number): Cam => { const t = f / FPS, pre = sua(t, B.s14.volta, B.s14.t8 + 0.1), c0 = avanca(CAM14a, 0.02 * pre), k = kTrans("T8", f, DURACAO - 1), c = mixCamM(c0, CAM0, k); return vivo(c, t, 0.002 * (1 - k)); };
export const S14: React.FC<PropsCena> = () => {
  const { f, t } = useP(14), b = B.s14;
  const afunda = sua(t, b.afunda, b.afunda + 0.4), amp = mix(0.3, 1, sua(t, b.afunda - 0.1, b.afunda + 0.3));
  return <GanchoCena f={f} cam={f >= DURACAO - 1 ? CAM0 : cam14(f)} tau={f - (DURACAO - 1)} estado0 press={mix(0.0, PRESS0, afunda)} ampK={amp} />;
};
