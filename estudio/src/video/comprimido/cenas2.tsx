// Cenas S10–S18 do Short "comprimido sem água" (60 fps). A S18 fecha o loop: τ = f − 2099 e a câmera chega em CAM0 no 2099.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CAMA, Quarto } from "../../kit/anatomia/base";
import { c01, hash, m3, mix } from "../../kit/banho/base";
import { AneisDor, Aorta, BonecoIcone, Brilho, Bula, CAMINHO_COMIDA, CE, ColunaAgua, Comprimido, CopoIcone, ESO, Esofago, Gotas, Mesa, PHI_FUNDO, PIL, Poeira, QuartoExtras, RelogioFantasma, SetaGravidade, Tracejado, TroncoVidro, Ulcera, alturaUlcera, type CrateraP, type EsoP } from "../../kit/esofago/base";
import { CenaFria, EXPR, GabDesfocado, Macro, PalMundo, Rotulo, camMM, camOrb, caixaPal, graus, lin, mixExpr, mixOrb, mola, pulso, sst, sua, useP, vivo, type Orb } from "./comum";
import { CAM0, GanchoCena, ORB0, TILT0, aortaFase, pilNaParede, rotParede, HIP2, C2, S_TRONCO2, type PropsCena } from "./cenas";
import { B, DURACAO, FPS, kTrans } from "./tempo";

const PI = Math.PI;
const YAP = ESO.yAp;

// =====================================================================================================================
// S10 — VIRA ÚLCERA: a cratera vista de cima (o zoom-punch único é aplicado no Video.tsx); o anel coral da borda pulsa,
// a cratera afunda mais e a borda sobe; o resto de pó branco escorrega para dentro.
// =====================================================================================================================
const ORB10a: Orb = { c: [0, -0.002, 0], r: 0.1, yaw: graus(-12), el: graus(58), mm: 60 };
const ORB10b: Orb = { c: [0, -0.002, 0], r: 0.094, yaw: graus(6), el: graus(54), mm: 60 };
export const cam10 = (f: number) => mixOrb(ORB10a, ORB10b, sst(f, 1038, 1136));
export const crat10 = (t: number): CrateraP => { const b = B.s10, af = mola(t, b.afunda, 0.6, 0.7); return { cx: 0, cz: 0, raio: 0.011 + 0.0012 * c01(af), prof: 0.006 + 0.0025 * c01(af), borda: 0.8 + 0.4 * c01(af), brilho: 0.45 + 0.4 * Math.max(pulso(t, b.anel, 0.45), 0.5 + 0.5 * Math.cos((2 * PI * t) / 0.5)) * sst(t, b.anel - 0.1, b.anel + 0.1), acido: 0.35, fundoClaro: 0.6 }; };
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = vivo(cam10(f), t, 0.0003), c = crat10(t);
  const po = (i: number): Vec3[] => { const a = 2 * PI * hash(i, 3), r0 = c.raio * 1.9; return [[r0 * Math.cos(a), alturaUlcera(c, r0 * Math.cos(a), r0 * Math.sin(a)) + 0.0006, r0 * Math.sin(a)], [c.raio * 1.05 * Math.cos(a), 0.0018, c.raio * 1.05 * Math.sin(a)], [c.raio * 0.3 * Math.cos(a), -c.prof * 0.8, c.raio * 0.3 * Math.sin(a)]]; };
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0, 0]} area={0.06} near={0.002}>
      <Ulcera c={c} k="s10" />
      <Brilho p={[0, 0.002, 0]} r={c.raio * 1.8} cor={CE.coral} a={0.18 + 0.3 * pulso(t, b.anel, 0.45)} k="s10h" />
      {t >= b.po ? [0, 1, 2].map((j) => <Gotas key={j} caminho={po(j)} t={t} t0={b.po + 0.07 * j} nG={5} dt={0.06} dur={0.7} r={0.0007} cor={CE.giz} emis={0.15} alongar={0.8} k={`s10p${j}`} />) : null}
      <Poeira t={t} c={[0, 0.004, 0]} raio={0.02} alto={0.008} n={36} a={0.6} k="s10a" />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="VIRA ÚLCERA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — DÓI AO ENGOLIR: o tronco de vidro de perfil; uma bolinha de saliva azul-céu desce pelo esôfago, passa pela úlcera
// e anéis coral de dor se expandem no peito; a área atrás do esterno acende em coral.
// =====================================================================================================================
const ORB11a: Orb = { c: [0, 0.09, 0.02], r: 0.98, yaw: graus(80), el: graus(6), mm: 50 };
const ORB11b: Orb = { c: [0, 0.06, 0.02], r: 0.9, yaw: graus(70), el: graus(4), mm: 50 };
export const cam11 = (f: number) => mixOrb(ORB11a, ORB11b, sst(f, 1137, 1235));
const caminhoS: Vec3[] = CAMINHO_COMIDA.slice(0, 9).map((q) => [q[0], q[1], q[2] - 0.012] as Vec3);
const curvaS = (u: number): Vec3 => { const n = caminhoS.length - 1, x = c01(u) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i; return m3(caminhoS[i], caminhoS[i + 1], k); };
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = vivo(cam11(f), t, 0.002), ent = mola(t, b.entra - 0.05, 0.6);
  // a bolinha: da boca (19,3 s) até passar a úlcera (19,65 s) e seguir até o estômago (20,4 s); some por escala
  const yU = (u: number) => curvaS(u)[1];
  const uU = (() => { let best = 0; for (let i = 0; i <= 200; i++) if (Math.abs(yU(i / 200) - YAP) < Math.abs(yU(best) - YAP)) best = i / 200; return best; })();
  const uS = t < b.aneis ? uU * sua(t, b.saliva, b.aneis) : mix(uU, 1, sua(t, b.aneis, b.aneis + 0.8));
  const sS = lin(t, b.saliva, b.saliva + 12 / FPS) * (1 - lin(t, b.aneis + 0.65, b.aneis + 0.85));
  const est = sst(t, b.esterno, b.esterno + 0.2), dor = (0.5 + 0.5 * Math.cos((2 * PI * t) / 0.7)) * sst(t, b.aneis, b.aneis + 0.15);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0.03, 0.03]} area={0.35} near={0.01}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <TroncoVidro k="s11" brilhoEsterno={est} />
        <Esofago inteiro aperto={1} manchas={[{ y: YAP, r: 0.008, cor: CE.coral, k: 0.9 }]} k="s11" op={0.8} nY={110} />
        <Aorta k="s11" op={0.85} pulso={aortaFase(f)} />
        {sS > 0.003 ? <mesh position={curvaS(uS)} scale={0.0075 * sS}><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color={CE.ceu} emissive={CE.ceuF} emissiveIntensity={0.35} roughness={0.04} clearcoat={1} transparent opacity={0.9} /></mesh> : null}
        <Brilho p={[0, YAP, 0.0]} r={0.035} cor={CE.coral} a={0.25 + 0.35 * dor + 0.3 * est} k="s11u" />
        <AneisDor p={[0, YAP, 0.02]} cam={cam} t={t} t0={b.aneis} n={5} r0={0.012} r1={0.11} vida={0.95} dt={0.25} a={1 - 0.6 * est} k="s11" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="DÓI AO ENGOLIR" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — TOMAR À NOITE / DEITAR LOGO DEPOIS PIORA: o quarto de novo; o Palito engole outro comprimido sentado e deita de
// costas num movimento contínuo (24 quadros); o abajur apaga em 12 quadros; T8 = guindaste subindo sobre a cama.
// =====================================================================================================================
export const HIP12a: Vec3 = HIP2;
export const HIP12b: Vec3 = [0.12, CAMA.h + 0.09, 0.2];
const ORB12a: Orb = { c: [0.04, 0.72, 0.36], r: 2.75, yaw: graus(-4), el: graus(6), mm: 32 };
const ORB12b: Orb = { c: [0.04, 0.62, 0.22], r: 2.7, yaw: graus(4), el: graus(32), mm: 32 };
export const cam12 = (f: number) => mixOrb(ORB12a, ORB12b, kTrans("T8", f));
export const R12s = { x0: -0.66, x1: 0.66, y0: -1.72, y1: 0.7 };
export const R12d = { x0: -1.8, x1: 1.3, y0: -0.62, y1: 0.62 };
export const deita12 = (t: number) => sua(t, B.s12.deita, B.s12.deita + 24 / FPS);
/** caixa do Palito durante o deitar: a caixa sentada girada pelo mesmo ângulo do boneco (−90°·k), somada à deitada quando as pernas já esticam */
export const caixaRel12 = (t: number) => {
  const k = deita12(t); if (k <= 0) return R12s; if (k >= 1) return R12d;
  const a = (-90 * k * PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const q = [[R12s.x0, R12s.y0], [R12s.x1, R12s.y0], [R12s.x0, R12s.y1], [R12s.x1, R12s.y1]].map(([x, y]) => [x * c - y * s, x * s + y * c]);
  const r = { x0: Math.min(...q.map((p) => p[0])), x1: Math.max(...q.map((p) => p[0])), y0: Math.min(...q.map((p) => p[1])), y1: Math.max(...q.map((p) => p[1])) };
  return k < 0.3 ? r : { x0: Math.min(r.x0, R12d.x0), x1: Math.max(r.x1, R12d.x1), y0: Math.min(r.y0, R12d.y0), y1: Math.max(r.y1, R12d.y1) };
};
export const hip12 = (t: number) => m3(HIP12a, HIP12b, deita12(t));
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(12), b = B.s12, cam = cam12(f), ent = mola(t, b.entra - 0.05, 0.6);
  const ab = 1 - lin(t, b.abajur, b.abajur + 12 / FPS), dk = deita12(t), hip = hip12(t);
  // engole (20,65–21,2): mão à boca, cabeça para trás; depois deita
  const sobe = sua(t, b.entra, b.entra + 0.3), volta = sua(t, b.entra + 0.55, b.entra + 0.85), engole = sst(t, b.entra + 0.3, b.entra + 0.5) * (1 - sst(t, b.entra + 0.75, b.entra + 0.95));
  const mao: [number, number] = [mix(0.42, 0.06, sobe * (1 - volta)), mix(1.25, 0.3, sobe * (1 - volta))];
  const pose = { tr: 0, cab: -9 * engole, bE: [mix(-20, -10, dk), mix(8, -4, dk)] as [number, number], bD: [mix(20, 10, dk), mix(-8, 4, dk)] as [number, number], pE: [mix(-52, -5, dk), mix(-6, -3, dk)] as [number, number], pD: [mix(52, 5, dk), mix(6, 3, dk)] as [number, number] };
  const expr = mixExpr(mixExpr({ ...EXPR.neutro, palE: 0.12, palD: 0.12 }, { ...EXPR.neutro, espE: 1, espD: 1, sobE: 14, sobD: 14, bw: 0.12, ba: 0, bs: -0.2 }, engole), EXPR.E2, sst(t, b.abajur, b.abajur + 0.3));
  return (<AbsoluteFill style={{ backgroundColor: "#141C28" }}>
    <AbsoluteFill>
      <CenaFria cam={cam} alvo={[0, 0.6, 0.1]} area={1.4} chave={0.25 + 0.2 * ab} amb={0.55 + 0.15 * ab} rim={1.0} near={0.01} far={30}>
        <directionalLight position={[-1.2, 1.8, -0.4]} intensity={2.2} color={"#9FC2F2"} />
        <group position={[0, -0.04 * (1 - ent), 0]}><Quarto t={t} /><QuartoExtras abajur={ab} x0={CAMA.x0} /></group>
      </CenaFria>
    </AbsoluteFill>
    <PalMundo cam={cam} ancora3={hip} nome="S12" t={t} semente={5} rot={-90 * dk} pose={pose} alvoD={dk < 0.02 ? mao : undefined} cotD={-1}
      caixaRel={caixaRel12(t)} minAlt={dk < 0.02 ? 420 : 0} minLarg={dk > 0.98 ? 420 : 0} inteiro faixa={[560, 1370]} expr={expr} />
    <Rotulo t={t} em={b.texto} texto="TOMAR À NOITE" tom="coral" mostra={txt} ate={b.texto2} />
    <Rotulo t={t} em={b.texto2} texto="DEITAR LOGO DEPOIS PIORA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — SEM GRAVIDADE: o tronco de vidro deitado (cabeça à esquerda, peito para cima); a seta menta da gravidade aponta
// para baixo, perde a cor e encolhe — não ajuda o comprimido a descer o tubo; ele rola um pouco e continua grudado.
// =====================================================================================================================
/** corpo deitado de costas: local (x,y,z) → mundo (−y, z, −x) */
export const deitado = (v: Vec3): Vec3 => [-v[1], v[2], -v[0]];
const Deitado: React.FC<{ children: React.ReactNode; y?: number }> = ({ children, y = 0 }) => (<group position={[0, y, 0]} rotation={[0, PI / 2, 0]}><group rotation={[-PI / 2, 0, 0]}>{children}</group></group>);
const ORB13a: Orb = { c: [-0.03, 0.02, 0], r: 1.05, yaw: graus(28), el: graus(26), mm: 45 };
const ORB13b: Orb = { c: [-0.03, 0.02, 0], r: 0.95, yaw: graus(-18), el: graus(34), mm: 45 };
export const cam13 = (f: number) => mixOrb(ORB13a, ORB13b, kTrans("T9", f));
export const S13: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(13), b = B.s13, cam = cam13(f), ent = mola(t, b.entra - 0.05, 0.6);
  const seta = mola(t, b.entra, 0.5), cinza = sst(t, b.seta, b.seta + 0.35), rola = sua(t, b.rola, b.rola + 0.35) - 0.4 * sua(t, b.rola + 0.35, b.rola + 0.6), mancha = sst(t, b.mancha, b.mancha + 0.3);
  const yP = YAP + 0.006 * rola;
  const eso: EsoP = { aperto: 1 + 0.22 * aortaFase(f), dente: { y: YAP, k: 0.7 }, manchas: [{ y: YAP, r: 0.008 + 0.006 * mancha, cor: CE.coral, k: 0.55 + 0.4 * mancha }], inteiro: true };
  const pil = pilNaParede(eso, PHI_FUNDO, yP, 0.62);
  const pw = deitado(pil);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0.0, 0]} area={0.45} near={0.01}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <Deitado>
          <TroncoVidro k="s13" />
          <Esofago {...eso} k="s13" op={0.8} nY={110} />
          <Aorta k="s13" op={0.85} pulso={aortaFase(f)} />
          <Comprimido p={pil} rot={rotParede(PHI_FUNDO, TILT0 + 0.9 * rola)} t={t} k="s13" po={0.5} s={2.2} />
        </Deitado>
        <Brilho p={[pw[0], pw[1] + 0.01, pw[2]]} r={0.05 + 0.02 * mancha} cor={CE.coral} a={0.35 + 0.35 * mancha} k="s13h" />
        <SetaGravidade p={[pw[0], 0.3, pw[2] + 0.05]} L={0.2 * (1 - 0.45 * cinza)} k={c01(seta)} cinza={cinza} r={0.011} chave="s13" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="SEM GRAVIDADE" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — MENOS SALIVA / FICA MAIS TEMPO: macro do tubo deitado (horizontal na tela) com o comprimido grudado; uma gota de
// saliva passa devagar e não o solta; o relógio fantasma (sem números) surge e os ponteiros giram; a mancha coral se alarga.
// =====================================================================================================================
const ESO14 = (t: number, f: number): EsoP => { const m = sst(t, B.s14.mancha, B.s14.mancha + 0.3); return { aperto: 1 + 0.22 * aortaFase(f), dente: { y: YAP, k: 1 }, manchas: [{ y: YAP, r: 0.0075 + 0.006 * m, ry: 0.009 + 0.008 * m, cor: CE.coral, k: 0.75 + 0.2 * m }, { y: YAP, r: 0.012, cor: CE.acido, k: 0.25 }], y0: -0.04, y1: 0.11 }; };
export const cam14 = (f: number): Cam => { const t = f / FPS, k = sst(f, 1482, 1610); const alvo = deitado([0, YAP - 0.002, -0.006]); return camMM([alvo[0] + mix(0.05, 0.02, k), alvo[1] + 0.15, alvo[2] + mix(0.075, 0.085, k)], alvo, 70 + 0 * t); };
export const S14: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(14), b = B.s14, cam = vivo(cam14(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const eso = ESO14(t, f), pil = pilNaParede(eso, PHI_FUNDO, YAP, 0.62), pw = deitado(pil);
  // a gota de saliva: rola devagar pelo fundo do tubo (local y de 0,1 até −0,03), passa por cima do comprimido sem soltar
  const ug = sua(t, b.gota, b.gota + 1.5), sg = lin(t, b.gota, b.gota + 12 / FPS) * (1 - lin(t, b.gota + 1.3, b.gota + 1.5));
  const yg = mix(0.095, -0.025, ug), dsob = 0.0032 * Math.exp(-(((yg - YAP) / 0.007) ** 2));
  const pg = deitado([0, yg, -(ESO.R - 0.0034) + dsob + 0.0]);
  const rel = mola(t, b.relogio, 0.55), giro = 14 * sua(t, b.relogio, b.relogio + 1.0) + 2 * PI * (t - b.relogio) * 0.5 * c01(t - b.relogio);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={pw} area={0.05} near={0.002}>
      <group position={[0, -0.006 * (1 - ent), 0]}>
        <Deitado>
          <Esofago {...eso} k="s14" />
          <Aorta k="s14" de={0.3} pulso={aortaFase(f)} />
          <Comprimido p={pil} rot={rotParede(PHI_FUNDO, TILT0)} derrete={0.5} t={t} k="s14" po={0.8} />
        </Deitado>
        {sg > 0.003 ? <mesh position={pg} scale={[0.0036 * sg, 0.0026 * sg, 0.0036 * sg]}><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color={CE.ceu} emissive={CE.ceuF} emissiveIntensity={0.3} roughness={0.04} clearcoat={1} transparent opacity={0.88} /></mesh> : null}
        <Brilho p={[pw[0], pw[1] + 0.003, pw[2]]} r={0.012 + 0.008 * sst(t, b.mancha, b.mancha + 0.3)} cor={CE.coral} a={0.3 + 0.25 * sst(t, b.mancha, b.mancha + 0.3)} k="s14h" />
        <RelogioFantasma p={[pw[0] + 0.022, pw[1] + 0.03, pw[2] + 0.02]} R={0.013} s={c01(rel)} giro={giro} k="s14" rot={[-1.0, 0.3, 0]} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="MENOS SALIVA" tom="coral" mostra={txt} ate={b.texto2} />
    <Rotulo t={t} em={b.texto2} texto="FICA MAIS TEMPO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — MUITAS BULAS PEDEM: a bula de papel se desdobra sobre a mesa; o copo cheio e o boneco em pé se levantam em pop-up.
// =====================================================================================================================
const ORB15a: Orb = { c: [0, 0.03, 0.005], r: 0.5, yaw: graus(-14), el: graus(40), mm: 45 };
const ORB15b: Orb = { c: [0, 0.035, 0.005], r: 0.44, yaw: graus(8), el: graus(34), mm: 45 };
export const cam15 = (f: number) => mixOrb(ORB15a, ORB15b, sst(f, 1611, 1709));
export const S15: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(15), b = B.s15, cam = cam15(f), ent = mola(t, b.entra - 0.05, 0.6);
  const abre = 0.15 + 0.85 * sua(t, b.entra, b.texto + 0.3), copo = mola(t, b.copo, 0.5, 0.7), bon = mola(t, b.boneco, 0.5, 0.7);
  const luz = 1 - 0.25 * lin(t, b.luz, b.luz + 10 / FPS);
  return (<AbsoluteFill style={{ backgroundColor: "#141C28" }}>
    <CenaFria cam={cam} alvo={[0, 0, 0]} area={0.3} chave={0.9 * luz} amb={0.8 * luz} rim={1} near={0.01} far={10}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <Mesa />
        <Bula abre={abre} k="s15" />
        <CopoIcone p={[0.05, 0.002, 0.01]} k={c01(copo)} s={1.3} chave="s15" cheio={1} />
        <BonecoIcone p={[-0.06, 0.002, 0.01]} k={c01(bon)} s={1.3} chave="s15" />
        <Brilho p={[0.05, 0.04, 0.03]} r={0.06} cor={CE.ceu} a={0.3 * c01(copo)} k="s15c" />
        <Brilho p={[-0.06, 0.05, 0.03]} r={0.06} cor={CE.menta} a={0.3 * c01(bon)} k="s15b" />
      </group>
    </CenaFria>
    <Rotulo t={t} em={b.texto} texto="MUITAS BULAS PEDEM" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S16 — O PAYOFF: o tronco em pé; a coluna de água azul-céu desce da boca, envolve o comprimido, solta-o da parede e ele cai
// no estômago com um respingo; a parede volta para rosa-salmão e um brilho menta percorre o tubo; a seta menta da
// gravidade acende. T10 = travelling descendo junto com a água.
// =====================================================================================================================
const ORB16a: Orb = { c: [0, 0.1, 0.0], r: 0.4, yaw: graus(-24), el: graus(6), mm: 50 };
const ORB16b: Orb = { c: [0.01, -0.09, 0.0], r: 0.4, yaw: graus(-14), el: graus(10), mm: 50 };
export const cam16 = (f: number) => mixOrb(ORB16a, ORB16b, kTrans("T10", f) ** 2.5);
export const yAgua16 = (t: number) => { const b = B.s16; return t < b.solta ? mix(0.13, YAP - 0.004, sua(t, b.entra, b.solta)) : mix(YAP - 0.004, -0.135, sua(t, b.solta, b.cai)); };
export const yPil16 = (t: number) => { const b = B.s16; return t < b.solta ? YAP : mix(YAP, -0.128, sua(t, b.solta + 0.05, b.cai)); };
export const S16: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(16), b = B.s16, cam = vivo(cam16(f), t, 0.0008), ent = mola(t, b.entra - 0.05, 0.6);
  const luz = 0.6 + 0.4 * lin(t, b.entra, b.entra + 10 / FPS), cura = sst(t, b.brilho, b.brilho + 0.4), solto = sst(t, b.solta, b.solta + 0.2);
  const eso: EsoP = { aperto: 1 + 0.15 * aortaFase(f), dente: { y: YAP, k: 0.6 * (1 - solto) }, manchas: [{ y: YAP, r: 0.008, cor: CE.coral, k: 0.8 * (1 - cura) }] };
  const yP = yPil16(t), pil: Vec3 = t < b.solta ? pilNaParede(eso, PHI_FUNDO, YAP, 0.62) : [0, yP, mix(-ESO.R + PIL.c * 0.62 + 0.0035, -0.004, solto)];
  const caiu = t >= b.cai, seta = mola(t, b.texto2, 0.5);
  const sPil = caiu ? 1 - lin(t, b.cai, b.cai + 12 / FPS) : 1;
  const respingo: Vec3[] = [[0, -0.128, -0.004], [0.008, -0.118, 0.0], [0.014, -0.128, 0.004]], resp2: Vec3[] = [[0, -0.128, -0.004], [-0.008, -0.12, 0.0], [-0.012, -0.13, 0.004]];
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} luz={luz} />
    <Macro cam={cam} alvo={[0, 0, 0.02]} area={0.3} near={0.005} luz={luz}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <TroncoVidro k="s16" orgaos={0.2} />
        <Esofago {...eso} k="s16" op={0.85} nY={120} />
        <Aorta k="s16" op={0.85} pulso={aortaFase(f)} />
        <ColunaAgua yTopo={0.13} yf={yAgua16(t)} t={t} k="s16" a={1 - 0.6 * lin(t, b.cai + 0.2, b.cai + 0.6)} />
        {sPil > 0.003 ? <Comprimido p={pil} rot={t < b.solta ? rotParede(PHI_FUNDO, TILT0) : [0.3 * solto, 0, 2.4 * (YAP - yP) / 0.16]} s={1.8 * sPil} t={t} k="s16" po={0.3 * (1 - solto)} /> : null}
        {caiu ? <Gotas caminho={respingo} t={t} t0={b.cai} nG={6} dt={0.03} dur={0.45} r={0.0016} cor={CE.ceu} emis={0.3} alongar={1.2} k="s16r" /> : null}
        {caiu ? <Gotas caminho={resp2} t={t} t0={b.cai + 0.02} nG={6} dt={0.03} dur={0.45} r={0.0015} cor={CE.ceu} emis={0.3} alongar={1.2} k="s16s" /> : null}
        <Tracejado pts={CAMINHO_COMIDA} ate={lin(t, b.brilho, b.brilho + 0.42)} a={t >= b.brilho ? 1 : 0} t={t} k="s16" r={0.0022} n={70} />
        <Brilho p={[0, YAP, 0.004]} r={0.03} cor={CE.menta} a={0.45 * pulso(t, b.brilho, 0.6)} k="s16m" />
        <SetaGravidade p={[0.13, 0.1 - 0.12 * kTrans("T10", f), 0.06]} L={0.12} k={c01(seta)} r={0.0075} chave="s16" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="COPO CHEIO DE ÁGUA" tom="menta" mostra={txt} ate={b.texto2} />
    <Rotulo t={t} em={b.texto2} texto="E FICAR EM PÉ" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S17 — JÁ ENGOLIU A SECO?: o tubo saudável (rosa-salmão); um comprimido seco novo aparece no alto e desce arrastando as
// dobras; freia perto do estreitamento e a aorta aparece por trás. T11 = travelling descendo pelo tubo.
// =====================================================================================================================
const ORB17a: Orb = { c: [0.0, 0.112, -0.004], r: 0.13, yaw: graus(-4), el: graus(6), mm: 70 };
const ORB17b: Orb = { c: [0.0025, YAP + 0.014, -0.005], r: 0.15, yaw: graus(10), el: graus(6), mm: 75 };
export const cam17 = (f: number) => mixOrb(ORB17a, ORB17b, kTrans("T11", f));
export const yPil17 = (t: number) => { const b = B.s17; return mix(0.125, YAP + 0.012, sua(t, b.desce, b.freia + 0.3)); };
export const S17: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(17), b = B.s17, cam = vivo(cam17(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const novo = mola(t, b.novo, 0.5, 0.7), yP = yPil17(t), ao = sst(t, b.freia, b.freia + 0.3);
  const eso: EsoP = { aperto: 0.4 + 0.6 * ao, arrasto: t >= b.desce ? { y: yP, k: sst(t, b.desce, b.desce + 0.2) * (1 - 0.6 * sst(t, b.freia, b.freia + 0.4)) } : undefined, manchas: [] };
  const pil = pilNaParede(eso, PHI_FUNDO - 0.1, yP, 0.75);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, yP, -0.005]} area={0.06} near={0.002}>
      <group position={[0, -0.01 * (1 - ent), 0]}>
        <Esofago {...eso} k="s17" />
        <Aorta k="s17" de={0.3} op={ao} s={0.85 + 0.15 * ao} pulso={aortaFase(f)} />
        {novo > 0.003 ? <Comprimido p={pil} rot={rotParede(PHI_FUNDO - 0.1, TILT0)} s={c01(novo)} t={t} k="s17" po={1} /> : null}
        <Poeira t={t} c={[0, 0.09, -0.004]} raio={0.009} alto={0.06} n={30} k="s17p" a={0.5} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="JÁ ENGOLIU A SECO?" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S18 — O LOOP: o estreitamento com o comprimido chegando de cima; T12 recua e reenquadra até CAM0 (quadro 2099); o
// comprimido gruda, a parede fica coral e o halo acende, o fio de pó e as partículas voltam à fase do quadro 0.
// =====================================================================================================================
export const ORB18a: Orb = { c: [0.0025, YAP + 0.012, -0.006], r: 0.13, yaw: graus(4), el: graus(10), mm: 80 };
export const cam18 = (f: number): Cam => (f >= DURACAO - 1 ? CAM0 : mixOrb(ORB18a, ORB0, kTrans("T12", f)));
export const S18: React.FC<PropsCena> = () => {
  const { f, t } = useP(18), b = B.s18, tau = f - (DURACAO - 1);
  if (f >= DURACAO - 1) return <GanchoCena f={f} tau={0} cam={CAM0} />;
  const fim = sst(t, 34.75, 34.97);
  const dy = 0.012 * (1 - sua(t, b.entra - 0.1, b.gruda + 0.1));
  const eG = mix(c01(mola(t, b.gruda, 0.5, 0.7)), 1, fim), eC = mix(sst(t, b.coral, b.coral + 0.2), 1, fim), eF = mix(sst(t, b.fase, b.fase + 0.3), 1, fim);
  return <GanchoCena f={f} tau={tau} cam={cam18(f)} eG={eG} eC={eC} eF={eF} dyPil={dy * (1 - fim)} />;
};
export { CAM0, C2, S_TRONCO2, caixaPal, camOrb };
