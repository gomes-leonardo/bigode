// Cenas S10–S17 do Short "palito de dente" (60 fps). A S17 termina no GANCHO do quadro 0 (câmera = CAM0 no quadro 1979,
// fases periódicas em τ = f − 1979): o último quadro É o quadro 0.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import { AnelAlerta, Arcada, CB, CuboGelo, Dente, ETQ, EtiquetaVidro, FibraCarne, FioDental, Folhinha, FundoBoca, Gengiva, Halo3D, Mesa, Milho, PERB, PalitoMadeira, PoeiraB, SetaCircular, ZG, c01, mix, topoGengiva, type GengivaP, type Vec3 } from "../../kit/boca/base";
import { quatCam } from "../../kit/banho/base";
import { CenaPele } from "../../kit/pele/base";
import { ASSENTO, DW, EXPR, Luz, Macro, POSE_LADO, PalSentado, Rotulo, SalaDesfocada, alvoDe, graus, lin, mixExpr, mixOrb, mola, pulso, sst, sua, tr, useP, vivo, type Orb } from "./comum";
import { CAM0, DIR0, GanchoCena, K0, AM0, PAP, gengGancho, pontaGancho, type PropsCena } from "./cenas";
import { Cadeira } from "../../kit/boca/base";
import { B, DURACAO, FPS, kTrans } from "./tempo";

const PI = Math.PI;
const norm = (v: Vec3): Vec3 => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];

// =====================================================================================================================
// S10 — A RAIZ SEM ESMALTE (macro vertical de UM dente): coroa pérola brilhante em cima, gengiva recuada, raiz marfim-
// amarelada fosca embaixo. ZOOM-PUNCH no corte (Video.tsx). Etiquetas 3D ESMALTE (centro y≈740) e RAIZ (y≈1000).
// T9 = dolly vertical lento descendo da coroa até a raiz.
// =====================================================================================================================
export const X10 = 0.04;
export const G10: GengivaP = { m: -0.045, papilas: [{ hp: 0.012 }, { hp: 0.012 }, { hp: 0.012 }], xMin: -0.002, xMax: 0.082 };
export const ORB10a: Orb = { c: [X10, 0.05, 0.01], r: 0.945, yaw: graus(12), el: graus(2), mm: 85 };
export const ORB10b: Orb = { c: [X10, 0.0085, 0.01], r: 0.945, yaw: graus(12), el: graus(2), mm: 85 };
export const cam10 = (f: number) => mixOrb(ORB10a, ORB10b, kTrans("T9", f));
export const ETQ_ESMALTE: Vec3 = [X10 + 0.002, 0.054, 0.045], ETQ_RAIZ: Vec3 = [X10 + 0.062, 0.0005, 0.03], ANC_RAIZ: Vec3 = [X10 + 0.012, -0.018, 0.014];
/** escala da etiqueta para ela ter ≤ 84 px de altura na tela */
export const escalaEtq = (cam: Cam, p: Vec3) => Math.min(1, 84 / (ETQ.h * projetar(cam, p).ppu));
export const caixasEtq = (f: number) => {
  const cam = cam10(f), t = f / FPS, b = B.s10, o: { nome: string; y0: number; y1: number; x0: number; x1: number }[] = [];
  for (const [nome, p, em] of [["ESMALTE", ETQ_ESMALTE, b.esmalte], ["RAIZ", ETQ_RAIZ, b.raiz]] as const) {
    if (t < em) continue;
    const q = projetar(cam, p), s = escalaEtq(cam, p), h = ETQ.h * q.ppu * s, w = ETQ.w * q.ppu * s;
    o.push({ nome, y0: q.y - h / 2, y1: q.y + h / 2, x0: q.x - w / 2, x1: q.x + w / 2 });
  }
  return o;
};
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = vivo(cam10(f), t, 0.0004);
  const eE = mola(t, b.esmalte, 0.5), eR = mola(t, b.raiz, 0.5), pr = pulso(t, b.raiz, 0.45);
  for (const c of caixasEtq(f)) { const yc = (c.y0 + c.y1) / 2; if (c.y0 < 650 || c.y1 > 1100) throw new Error(`[palito] etiqueta ${c.nome} fora da zona B (${Math.round(c.y0)}–${Math.round(c.y1)}) q${f}`); if (c.y1 - c.y0 > 90.5) throw new Error(`[palito] etiqueta ${c.nome} com ${Math.round(c.y1 - c.y0)} px`); void yc; }
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={24} />
    <Macro cam={cam} alvo={[X10, 0.03, 0]} area={0.25}>
      <Dente p={[X10, 0, 0]} brilho={0.45 + 0.35 * pulso(t, b.esmalte, 0.4)} raizBrilho={0.8 * pr} k="s10" />
      <Gengiva {...G10} k="s10" />
      <Halo3D p={[X10 - 0.02, 0.085, 0.03]} r={0.03} cor={CB.perola} a={0.25 + 0.2 * Math.sin((2 * PI * t) / PERB.p90)} k="s10b" />
      <EtiquetaVidro p={ETQ_ESMALTE} texto="ESMALTE" s={escalaEtq(cam, ETQ_ESMALTE) * Math.max(0, eE)} cam={cam} />
      <EtiquetaVidro p={ETQ_RAIZ} texto="RAIZ" s={escalaEtq(cam, ETQ_RAIZ) * Math.max(0, eR)} cam={cam} ancora={ANC_RAIZ} />
      <PoeiraB c={[X10, 0.03, 0.05]} tam={[0.25, 0.25, 0.15]} t={t} n={20} r={0.0012} k="s10" a={0.3} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="RAIZ SEM ESMALTE" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — A RAIZ FICA SENSÍVEL: o cubo de gelo azul-gelo desce e encosta na raiz; anéis de alerta coral se expandem e o
// dente treme (quem se mexe é o objeto). Câmera em dolly lento.
// =====================================================================================================================
export const ORB11a: Orb = { c: [X10, -0.005, 0.01], r: 0.44, yaw: graus(16), el: graus(5), mm: 85 };
export const ORB11b: Orb = { c: [X10, -0.012, 0.012], r: 0.38, yaw: graus(8), el: graus(4), mm: 85 };
const RAIZ11: Vec3 = [X10, -0.018, 0.014];
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { t, u } = useP(11), b = B.s11, cam = vivo(mixOrb(ORB11a, ORB11b, sua(u, 0, 1)), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const desce = sua(t, b.encosta - 0.12, b.encosta + 0.1), sobe = sua(t, b.anel2, b.anel2 + 0.6);
  const cubo: Vec3 = [X10 + 0.004, mix(0.075, -0.016, desce) + 0.05 * sobe, 0.042 + 0.01 * sobe];
  const tremK = Math.max(0, 1 - (t - b.anel1) / 0.6) * (t >= b.anel1 ? 1 : 0), trem = tremK * Math.sin((t - b.anel1) * 70);
  const k1 = lin(t, b.anel1, b.anel1 + 16 / FPS), k2 = lin(t, b.anel2, b.anel2 + 16 / FPS);
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={24} />
    <Macro cam={cam} alvo={RAIZ11} area={0.2}>
      <group position={[0.0011 * trem, -0.004 * (1 - ent), 0]}>
        <Dente p={[X10, 0, 0]} brilho={0.4} raizBrilho={0.9 * (pulso(t, b.anel1, 0.35) + pulso(t, b.anel2, 0.35))} k="s11" />
      </group>
      <Gengiva {...G10} k="s11" />
      <CuboGelo p={cubo} rot={[0.15, 0.45 + 0.2 * sobe, 0.08]} brilho={pulso(t, b.encosta + 0.1, 0.3)} />
      <AnelAlerta p={RAIZ11} k={k1} R={0.05} chave="a1" />
      <AnelAlerta p={RAIZ11} k={k2} R={0.06} chave="a2" />
      <Halo3D p={add(RAIZ11, [0, 0, 0.01])} r={0.025} cor={CB.coral} a={0.5 * (pulso(t, b.anel1, 0.4) + pulso(t, b.anel2, 0.4))} k="s11h" />
      <PoeiraB c={[X10, 0, 0.05]} tam={[0.2, 0.2, 0.15]} t={t} n={20} r={0.0009} k="s11" a={0.3} cor={CB.ceuL} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="SENSÍVEL" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — O ESPAÇO ENTRE OS DENTES AUMENTA (frontal): no lugar da papila, o VÃO triangular escuro-quente cresce em degraus
// enquanto a gengiva desce. Atrás dos dentes, o fundo escuro da boca. T10 = push-in até o vão, que vira uma caverna.
// =====================================================================================================================
export const VAO = [{ m: -0.012, hp: 0.018 }, { m: -0.022, hp: 0.01 }, { m: -0.032, hp: 0.003 }];
const gVao = (m: number, hp: number, extra: Partial<GengivaP> = {}): GengivaP => ({ m, papilas: [{ hp: hp * 1.6 }, { hp }, { hp: hp * 1.6 }], ...extra });
export const ORB12a: Orb = { c: [0, 0.032, 0], r: 0.5, yaw: graus(3), el: graus(5), mm: 85 };
export const ORB12b: Orb = { c: [0, 0.014, 0.018], r: 0.15, yaw: graus(0), el: graus(2), mm: 85 };
export const cam12 = (f: number) => mixOrb(ORB12a, ORB12b, kTrans("T10", f));
export const Interior: React.FC<{ cam: Cam; luz?: number; children: React.ReactNode; alvo?: Vec3 }> = ({ cam, luz = 1, children, alvo = [0, 0.02, 0] }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #4A1C20 0%, #24090B 75%)" }}>
    <Macro cam={cam} alvo={alvo} area={0.22} luz={luz}>
      <FundoBoca z={-0.09} luz={luz} />
      {children}
    </Macro>
  </AbsoluteFill>
);
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(12), b = B.s12, cam = vivo(cam12(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const k1 = mola(t, b.cresce, 0.5, 0.5), k2 = mola(t, b.degrau, 0.5, 0.5);
  const m = VAO[0].m + (VAO[1].m - VAO[0].m) * k1 + (VAO[2].m - VAO[1].m) * k2, hp = VAO[0].hp + (VAO[1].hp - VAO[0].hp) * k1 + (VAO[2].hp - VAO[1].hp) * k2;
  return (<AbsoluteFill>
    <Interior cam={cam}>
      <group position={[0, -0.005 * (1 - ent), 0]}><Arcada {...gVao(m, hp)} k="s12" kd="s12" /></group>
      <Halo3D p={[0, m + hp + 0.02, 0.0]} r={0.03} cor={CB.coralF} a={0.25 * (pulso(t, b.cresce, 0.4) + pulso(t, b.degrau, 0.4))} k="s12h" />
      <PoeiraB c={[0, 0.03, 0.03]} tam={[0.2, 0.15, 0.1]} t={t} n={18} r={0.0007} k="s12" a={0.25} cor={CB.coralL} />
    </Interior>
    <Rotulo t={t} em={b.texto} texto="O ESPAÇO AUMENTA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — CABE MAIS COMIDA: o grão de milho, a fibra de carne e a folhinha (verde-folha) caem e se encaixam um a um no vão.
// =====================================================================================================================
export const ORB13a: Orb = { c: [0, 0.012, 0.01], r: 0.22, yaw: graus(-5), el: graus(4), mm: 85 };
export const ORB13b: Orb = { c: [0, 0.012, 0.012], r: 0.19, yaw: graus(4), el: graus(3), mm: 85 };
export const COMIDA = { milho: [0, 0.008, 0.012] as Vec3, carne: [0, -0.014, 0.016] as Vec3, folha: [0.001, 0.03, 0.016] as Vec3 };
export const comida13 = (t: number) => {
  const b = B.s13;
  const cm = sua(t, b.milho - 0.22, b.milho), bm = (t >= b.milho ? 0.004 * Math.exp(-(t - b.milho) * 8) * Math.sin((t - b.milho) * 30) : 0);
  const cc = sua(t, b.carne - 0.25, b.carne), cf = sua(t, b.folha - 0.3, b.folha);
  return {
    milho: { p: [COMIDA.milho[0], mix(0.11, COMIDA.milho[1], cm) + bm, COMIDA.milho[2]] as Vec3, rot: [0.3, 0.4 + 2 * (1 - cm), 0.2] as Vec3, vis: t >= b.milho - 0.22 },
    carne: { p: [mix(0.09, COMIDA.carne[0], cc), COMIDA.carne[1] + 0.012 * (1 - cc), COMIDA.carne[2]] as Vec3, rot: [0.2, 0.1, 0.18 + 0.4 * (1 - cc)] as Vec3, vis: t >= b.carne - 0.25 },
    folha: { p: [mix(-0.07, COMIDA.folha[0], cf), mix(0.11, COMIDA.folha[1], cf), COMIDA.folha[2]] as Vec3, rot: [0.25, 0.2, 0.5 + 1.6 * (1 - cf)] as Vec3, vis: t >= b.folha - 0.3 },
  };
};
export const S13: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t, u } = useP(13), b = B.s13, cam = vivo(mixOrb(ORB13a, ORB13b, sua(u, 0, 1)), t, 0.0003), ent = mola(t, b.entra - 0.05, 0.6);
  const c = comida13(t), pz = pulso(t, b.pulsa, 0.4);
  void f;
  return (<AbsoluteFill>
    <Interior cam={cam} alvo={[0, 0.01, 0]}>
      <group position={[0, -0.004 * (1 - ent), 0]}><Arcada {...gVao(VAO[2].m, VAO[2].hp, { brilho: 1.2 * pz })} k="s13" kd="s13" /></group>
      {c.milho.vis ? <Milho p={c.milho.p} rot={c.milho.rot} /> : null}
      {c.carne.vis ? <FibraCarne p={c.carne.p} rot={c.carne.rot} /> : null}
      {c.folha.vis ? <Folhinha p={c.folha.p} rot={c.folha.rot} /> : null}
      <Halo3D p={[0, 0.008, 0.03]} r={0.03 * (1 + 0.5 * pz)} cor={CB.coral} a={0.6 * pz} k="s13h" />
      <PoeiraB c={[0, 0.02, 0.03]} tam={[0.1, 0.1, 0.06]} t={t} n={16} r={0.0005} k="s13" a={0.25} cor={CB.coralL} />
    </Interior>
    <Rotulo t={t} em={b.texto} texto="CABE MAIS COMIDA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — PALITA MAIS (de longe, 35 mm): o Palito de lado à mesa leva de novo o palito de madeira à boca; a pilha de palitos
// usados ao lado do pote; a SETA CIRCULAR de vidro coral cresce de escala 0 no ar. Dolly lento em direção à boca.
// =====================================================================================================================
export const HIP14: Vec3 = [-0.74, ASSENTO, 0.16];
export const BOCA14: Vec3 = [HIP14[0] + 0.13, HIP14[1] + 1.2 * DW - 0.07, HIP14[2] + 0.04];
export const DIRP14: Vec3 = norm([0.82, -0.5, 0.12]);
export const L14 = 0.16;
export const ORB14a: Orb = { c: [-0.42, 0.575, 0.08], r: 2.95, yaw: graus(-4), el: graus(17), mm: 35 };
export const ORB14b: Orb = { c: [-0.52, 0.595, 0.12], r: 2.76, yaw: graus(-1), el: graus(15), mm: 35 };
export const cam14 = (f: number) => mixOrb(ORB14a, ORB14b, sua(f, 1518, 1643));
export const SETA14: Vec3 = [-0.4, 0.86, 0.2];
export const maoS14 = (t: number) => {
  const b = B.s14, k = sua(t, b.boca - 0.05, b.boca + 0.35);
  const pontaBoca = add(BOCA14, DIRP14, 0.01), pontaBaixa: Vec3 = [HIP14[0] + 0.26, HIP14[1] + 0.28, HIP14[2] + 0.12];
  const ponta: Vec3 = [mix(pontaBaixa[0], pontaBoca[0], k), mix(pontaBaixa[1], pontaBoca[1], k), mix(pontaBaixa[2], pontaBoca[2], k)];
  return { ponta, mao: add(ponta, DIRP14, L14 * 0.55) };
};
export const S14: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(14), b = B.s14, cam = vivo(cam14(f), t, 0.0015), ent = mola(t, b.entra - 0.05, 0.6);
  const { ponta, mao } = maoS14(t), seta = mola(t, b.seta, 0.55), giro = (PI / 2) * sua(t, b.gira, b.gira + 0.4) + 0.15 * Math.sin((2 * PI * t) / PERB.p132);
  const exprK = tr(t, b.boca, 14);
  return (<AbsoluteFill style={{ backgroundColor: "#3A2A1E" }}>
    <CenaPele cam={cam} alvo={[-0.3, 0.4, 0]} area={1.3} chave={0.9} amb={1} rim={0.9} near={0.01} far={30}>
      <group position={[0, -0.03 * (1 - ent), 0]}><Mesa t={t} pilha={1} caiPilha={t >= b.pilha - 0.3 ? lin(t, b.pilha - 0.3, b.pilha) * 1.0 + (t > b.pilha ? 0.0001 : 0) : -1} /></group>
      <Cadeira p={[HIP14[0] - 0.02, 0, HIP14[2]]} rotY={PI / 2} assento={ASSENTO - 0.014} />
    </CenaPele>
    <PalSentado cam={cam} hip={HIP14} nome="S14" t={t} semente={9} pose={POSE_LADO} minAlt={420} faixa={[640, 1370]}
      expr={mixExpr({ ...EXPR.neutro, perf: 0.85, palE: 0.3, palD: 0.3, bs: 0.2 }, { ...EXPR.neutro, perf: 0.85, palE: 0.4, palD: 0.4, ba: 0.35, bw: 0.12, bs: 0 }, exprK)}
      alvoD={alvoDe(cam, HIP14, mao)} />
    <CenaPele cam={cam} alvo={ponta} area={0.5} chave={0.9} amb={0.9} rim={1.2} near={0.005} far={30}>
      <PalitoMadeira p={ponta} dir={DIRP14} L={L14} R={0.0032} brilho={0.06} k="s14" farpas={0} />
      <SetaCircular p={SETA14} s={Math.max(0, seta)} giro={giro} quat={quatCam(cam)} />
    </CenaPele>
    <Rotulo t={t} em={b.texto} texto="PALITA MAIS" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — O BURACO CRESCE (frontal): a cada passada da ponta do palito a gengiva recua um degrau e o vão cresce (3 degraus).
// T11 = push-in até o buraco grande. Aos 29,00 s a luz cai suave em 10 quadros (sem flash).
// =====================================================================================================================
export const M15 = [VAO[2].m, -0.042, -0.052, -0.062], HP15 = [VAO[2].hp, 0.0015, 0.0005, 0.0];
export const ORB15a: Orb = { c: [0, 0.015, 0], r: 0.46, yaw: graus(-3), el: graus(4), mm: 85 };
export const ORB15b: Orb = { c: [0, -0.008, 0.016], r: 0.2, yaw: graus(0), el: graus(3), mm: 85 };
export const cam15 = (f: number) => mixOrb(ORB15a, ORB15b, kTrans("T11", f));
const D15: Vec3 = norm([0.12, 1, 0.5]);
export const S15: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(15), b = B.s15, cam = vivo(cam15(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const passos = [b.passa1, b.passa2, b.passa3].map((p) => sst(t, p, p + 16 / FPS));
  let m = M15[0], hp = HP15[0]; passos.forEach((k, i) => { m += (M15[i + 1] - M15[i]) * k; hp += (HP15[i + 1] - HP15[i]) * k; });
  // a ponta passa (desce até a gengiva e volta para fora do quadro) em cada passada
  const dip = Math.max(...[b.passa1, b.passa2, b.passa3].map((p) => Math.sin(PI * lin(t, p - 0.22, p + 0.2)) ** 1.5));
  const ponta: Vec3 = add([0.0, m + hp + 0.004, 0.012], D15, 0.16 * (1 - dip));
  const luz = 1 - 0.55 * sst(t, b.luz, b.luz + 10 / FPS);
  return (<AbsoluteFill>
    <Interior cam={cam} luz={1}>
      <group position={[0, -0.005 * (1 - ent), 0]}><Arcada {...gVao(m, hp, { brilho: 0.8 * Math.max(...[b.passa1, b.passa2, b.passa3].map((p) => pulso(t, p, 0.35))) })} k="s15" kd="s15" /></group>
      {dip > 0.001 ? <PalitoMadeira p={ponta} dir={D15} L={0.5} R={0.009} brilho={0.08} k="s15" farpas={1} /> : null}
      <Halo3D p={[0, m + 0.02, 0.01]} r={0.035} cor={CB.coralF} a={0.3 * Math.max(...passos.map((k, i) => pulso(t, [b.passa1, b.passa2, b.passa3][i], 0.4))) + 0.0 * passos[0]} k="s15h" />
      <PoeiraB c={[0, 0.02, 0.03]} tam={[0.2, 0.15, 0.1]} t={t} n={18} r={0.0007} k="s15" a={0.25} cor={CB.coralL} />
    </Interior>
    <Luz k={luz} />
    <Rotulo t={t} em={b.texto} texto="O BURACO CRESCE" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S16 — O FIO DENTAL (o alívio): os dois incisivos limpos; o fio menta entra deslizando entre eles, curva em C em volta de
// UM dente e puxa a comida do vão sem encostar na gengiva; o brilho menta percorre o dente e a gengiva volta ao rosa.
// A luz sobe em rampa de 10 quadros no corte (tudo volta junto). Câmera em dolly lento.
// =====================================================================================================================
export const ORB16a: Orb = { c: [0, 0.058, 0], r: 0.44, yaw: graus(10), el: graus(7), mm: 85 };
export const ORB16b: Orb = { c: [0, 0.056, 0.004], r: 0.4, yaw: graus(4), el: graus(7), mm: 85 };
export const cam16 = (f: number) => mixOrb(ORB16a, ORB16b, sua(f, 1770, 1877));
/** o fio: `dx` desloca o fio inteiro (entra pela direita, sai pela esquerda), `desce` 0–1, `c` curva em C */
export const fioPts = (dx: number, desce: number, c: number): Vec3[] => {
  const y = mix(0.1, 0.066, desce);
  return [[0.32 + dx, 0.12, 0.07], [0.1 + dx, mix(0.105, y + 0.012, desce), 0.04], [0.014 + dx, y + 0.003, 0.02], [mix(0.0, -0.01, c) + dx, y, mix(0.004, 0.017, c)], [mix(-0.003, -0.016, c) + dx, y, mix(-0.006, 0.0, c)], [mix(-0.006, -0.01, c) + dx, y, mix(-0.016, -0.017, c)], [-0.1 + dx, mix(0.105, y + 0.012, desce), -0.04], [-0.32 + dx, 0.12, -0.07]];
};
export const S16: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(16), b = B.s16, cam = vivo(cam16(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const luz = 0.45 + 0.55 * sst(t, 29.5, 29.5 + 10 / FPS);
  const dx = 0.45 * (1 - sua(t, b.fio, b.fio + 16 / FPS)), desce = sua(t, b.fio + 0.15, b.curva), c = sua(t, b.curva, b.curva + 0.3);
  const sai = sua(t, b.curva + 0.05, b.curva + 0.55), br = lin(t, b.brilho, b.brilho + 0.45), cura = sst(t, b.brilho, b.brilho + 0.45);
  const g: GengivaP = { m: PAP.m, papilas: [{ hp: PAP.hp }, { hp: PAP.hp, infl: 0.35 * (1 - cura) }, { hp: PAP.hp }], menta: Math.sin(PI * br) };
  const comida = (p: Vec3): Vec3 => [p[0] - 0.01 * sai, p[1] - 0.13 * sai * sai, p[2] + 0.06 * sai];
  return (<AbsoluteFill>
    <SalaDesfocada cam={cam} t={t} borra={22} luz={luz} />
    <Macro cam={cam} alvo={[0, 0.06, 0]} area={0.22} luz={luz}>
      <group position={[0, -0.006 * (1 - ent), 0]}>
        <Arcada {...g} brilhoDente={0.2 + 0.5 * Math.sin(PI * br)} k="s16" kd="s16" />
        {sai < 0.999 ? <><Milho p={comida([0.0, 0.066, 0.006])} rot={[0.3, 0.4, 0.2 + 2 * sai]} s={0.62} /><Folhinha p={comida([0.002, 0.079, 0.01])} rot={[0.25, 0.2, 0.5 + 1.5 * sai]} s={0.62} /></> : null}
        {t >= b.fio - 0.02 ? <FioDental pts={fioPts(dx, desce, c)} brilho={0.3 + 0.6 * pulso(t, b.curva, 0.4)} k="s16" /> : null}
        {br > 0 && br < 1 ? <Halo3D p={[-0.04, mix(0.1, 0.0, br), 0.025]} r={0.03} cor={CB.menta} a={0.7 * Math.sin(PI * br)} k="s16m" /> : null}
      </group>
      <PoeiraB c={[0, 0.06, 0.05]} tam={[0.3, 0.2, 0.2]} t={t} n={24} r={0.0009} k="s16" a={0.3} cor={CB.mentaL} />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="FIO DENTAL" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S17 — O LOOP: começa nos dentes limpos com o fio saindo; T12 = recuo e reenquadramento até CAM0 (quadro 1979); um
// palito novo entra de cima pela borda e a ponta chega a 30% entre os incisivos (32,60 s), na fase do quadro 0.
// =====================================================================================================================
export const cam17 = (f: number) => {
  const k = kTrans("T12", f), a = cam16(1877), c0 = CAM0;
  return { pos: [mix(a.pos[0], c0.pos[0], k), mix(a.pos[1], c0.pos[1], k), mix(a.pos[2], c0.pos[2], k)] as Vec3, alvo: [mix(a.alvo[0], c0.alvo[0], k), mix(a.alvo[1], c0.alvo[1], k), mix(a.alvo[2], c0.alvo[2], k)] as Vec3, fov: mix(a.fov ?? 30, c0.fov ?? 30, k), rolagem: 0 } as Cam;
};
export const S17: React.FC<PropsCena> = () => {
  const { f, t } = useP(17), b = B.s17, tau = f - (DURACAO - 1), cam = f >= DURACAO - 1 ? CAM0 : cam17(f);
  const d = 0.5 * (1 - sua(t, b.novo, b.chega)), contato = c01(1 - d / 0.006);
  const dxFio = -0.55 * sua(t, b.entra, b.entra + 0.45);
  const fio = t < b.entra + 0.45 ? <FioDental pts={fioPts(dxFio, 1, 1 - sua(t, b.entra, b.entra + 0.3))} brilho={0.3} k="s17" /> : null;
  return (<AbsoluteFill>
    <GanchoCena f={f} tau={tau} cam={cam} k={K0} amassa={AM0} contato={contato} d={t >= b.novo ? d : 0.6}>{fio}</GanchoCena>
  </AbsoluteFill>);
};
export { gengGancho, pontaGancho, DIR0, topoGengiva, ZG };
