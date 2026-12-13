// Cenas S10–S18 do Short "respirar pela boca" (60 fps). S11 tem o Palito (recorte 2D sentado de perfil); S18 fecha o loop.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { Halo3D } from "../../kit/pele/base";
import { CA, MESA_S, Anel, Arcada3D, CabecaFrontal, CabecaVidro, CadeiraS, Cadeado, CorrenteAr, Cranio, Linha3D, Rachaduras, Sala, Saliva, ViaAerea, anatomia, contornoMand, cranio, extrude, matLingua, pts3, useGeo, type CabP } from "../../kit/anatomia/base";
import { c01, mix, mixCor } from "../../kit/banho/base";
import * as THREE from "three";
import { CenaFria, EXPR, EtiquetaTexto, GabDesfocado, Luz, Macro, PalMundo, Rotulo, bat, camOrb, caixaEtq, graus, lin, mixExpr, mixOrb, mola, pulso, sst, sua, tela, tr, useP, vivo, type Orb } from "./comum";
import { CAM0, GanchoCena, ORB0, Q0, contFase, type PropsCena } from "./cenas";
import { B, DURACAO, kTrans } from "./tempo";

const PI = Math.PI;

// =====================================================================================================================
// S10 — OS DENTES SE APERTAM (momento-chave): a arcada de baixo vista de cima; ela fica menor e os dentes da frente avançam,
// giram e se sobrepõem um a um (mola 0,5); halos coral nos pontos de encontro. T8 = órbita de 45° descendo sobre a arcada.
// =====================================================================================================================
export const ORB10a: Orb = { c: [0, 0.004, -0.02], r: 0.2, yaw: graus(-30), el: graus(58), mm: 50 };
export const ORB10b: Orb = { c: [0, 0.006, -0.008], r: 0.13, yaw: graus(15), el: graus(44), mm: 50 };
export const cam10 = (f: number) => mixOrb(ORB10a, ORB10b, kTrans("T8", f));
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = vivo(cam10(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const ap = c01(mola(t, b.apinha, 0.9, 0.5)), larg = 1 - 0.08 * sst(t, b.apinha, b.apinha + 0.5);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0.0, -0.02]} area={0.15} near={0.002}>
      <group position={[0, -0.008 * (1 - ent), 0]}>
        <Arcada3D larg={larg} apinha={ap} cima={false} k="s10" halos={0.35 * sst(t, b.apinha + 0.3, b.apinha + 0.5) + 0.9 * pulso(t, b.halos, 0.4)} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="DENTES SE APERTAM" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — A CABEÇA VAI PARA FRENTE: sala de maquete (35 mm), o Palito sentado de perfil à escrivaninha com o notebook; a
// cabeça e o pescoço deslizam para frente (mola 0,5) e a boca abre; a linha de vidro menta vertical marca onde a cabeça
// deveria estar e o arco coral mostra a distância. T9 = dolly circular de 20° em volta do Palito, sempre inteiro.
// =====================================================================================================================
export const DW = 0.4, ASSENTO = 0.45;
export const HIP11: Vec3 = [0.02, ASSENTO + 0.01, 0.02];
export const ORB11a: Orb = { c: [0.18, 0.72, 0.0], r: 3.3, yaw: graus(-8), el: graus(6), mm: 35 };
export const ORB11b: Orb = { c: [0.18, 0.72, 0.0], r: 3.12, yaw: graus(12), el: graus(8), mm: 35 };
export const cam11 = (f: number) => mixOrb(ORB11a, ORB11b, kTrans("T9", f));
/** o desenho do Palito sentado de perfil: inclinação do tronco (tr) e da cabeça (cab) fazem a cabeça ir para frente */
const tronco11 = (t: number) => 16 * mola(t, B.s11.frente, 0.6, 0.5);
/** ponto da tela do centro da cabeça (em D, relativo ao quadril) para uma inclinação do tronco em graus */
const cabRel = (trG: number): [number, number] => [1.2 * Math.sin((trG * PI) / 180), -1.2 * Math.cos((trG * PI) / 180)];
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = vivo(cam11(f), t, 0.002), ent = mola(t, b.entra - 0.05, 0.6);
  const trg = tronco11(t), boca = sst(t, b.frente, b.frente + 0.3);
  const s = tela(cam, HIP11), c0 = cabRel(0), c1 = cabRel(trg);
  const linha = sst(t, b.linha, b.linha + 0.25), arco = sst(t, b.linha + 0.1, b.linha + 0.4);
  // pontos da tela → mundo (no plano do recorte, de frente para a câmera) para a linha menta e o arco coral em 3D
  const dirCam = new THREE.Vector3(...cam.alvo).sub(new THREE.Vector3(...cam.pos)).normalize(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3().crossVectors(dirCam, up).normalize();
  const W = (dx: number, dy: number): Vec3 => { const p = new THREE.Vector3(...HIP11).addScaledVector(dir, dx * DW).addScaledVector(up, -dy * DW); return [p.x, p.y, p.z]; };
  const topo = W(c0[0], c0[1] - 0.75), base = W(c0[0], c0[1] + 0.9);
  const ar = sst(t, b.respira, b.respira + 0.2);
  return (<AbsoluteFill style={{ backgroundColor: "#1B2632" }}>
    <AbsoluteFill>
      <CenaFria cam={cam} alvo={[0.2, 0.6, 0]} area={1.4} chave={0.7} amb={0.9} rim={1.0} near={0.01} far={30}>
        <group position={[0, -0.04 * (1 - ent), 0]}>
          <Sala t={t} />
          <CadeiraS p={[HIP11[0] - 0.04, 0, HIP11[2] - 0.05]} assento={ASSENTO} />
        </group>
        <Linha3D pts={[topo, base]} r={0.006} cor={CA.menta} a={linha * (0.85 + 0.15 * contFase(f))} ate={linha} luz={1.4} k="s11l" />
        {arco > 0.003 ? <Linha3D pts={Array.from({ length: 12 }, (_, i) => { const u = i / 11, g = trg * u; const r = cabRel(g); return W(r[0], r[1] - 0.55); })} r={0.005} cor={CA.coral} a={arco} ate={arco} luz={1.3} k="s11a" /> : null}
        <CorrenteAr caminho={[W(c1[0] + 1.4, c1[1] + 0.1), W(c1[0] + 0.8, c1[1] + 0.15), W(c1[0] + 0.3, c1[1] + 0.2)]} t={t} k="s11ar" a={ar * 0.9} n={50} r={0.007} esp={0.03} perQ={50} />
      </CenaFria>
    </AbsoluteFill>
    <PalMundo cam={cam} ancora3={HIP11} nome="S11" t={t} semente={3} pose={{ tr: trg, cab: 4 * (trg / 16), bE: [40, 92], bD: [48, 96], pE: [88, 4], pD: [94, 8] }}
      caixaRel={{ x0: -0.8, x1: 1.5, y0: -1.82, y1: 1.02 }} minAlt={420} inteiro faixa={[620, 1370]} sombra={0.4}
      expr={mixExpr({ ...EXPR.neutro, perf: 1, palE: 0.15, palD: 0.15 }, { ...EXPR.neutro, perf: 1, ba: 0.75, bw: 0.13, palE: 0.4, palD: 0.4, sobE: 8, sobD: 8 }, boca)} />
    <Rotulo t={t} em={b.texto} texto="CABEÇA PRA FRENTE" tom="coral" mostra={txt} />
    {void s}
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — A VIA AÉREA (momento-chave): corte lateral da cabeça e do pescoço; o canal da garganta curvo e estreito; a cabeça
// vai para frente e o canal endireita e alarga (mola 0,5); o ar acelera; um anel de ar percorre o canal. Dolly descendo.
// =====================================================================================================================
export const ORB12a: Orb = { c: [-0.02, -0.03, -0.02], r: 0.72, yaw: graus(30), el: graus(4), mm: 70 };
export const ORB12b: Orb = { c: [-0.035, -0.07, -0.02], r: 0.66, yaw: graus(22), el: graus(-2), mm: 70 };
export const cam12 = (f: number) => mixOrb(ORB12a, ORB12b, sua(f, 1218, 1314));
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(12), b = B.s12, cam = vivo(cam12(f), t, 0.0006), ent = mola(t, b.entra - 0.05, 0.6);
  const k = mola(t, b.endireita, 0.6, 0.5), q: CabP = { ang: 10, rec: 0.004, lingua: 1, alto: 0.3, frente: k, canal: k }, a = anatomia(q);
  // fase do fluxo: integral da velocidade (1× → 2,2×), sem salto de posição
  const ac = b.acelera, fase = t + 1.2 * (t > ac ? (t - ac) - 0.1 * (1 - Math.exp(-(t - ac) * 10)) : 0);
  const uA = lin(t, b.anel, b.anel + 0.6), pA = (() => { const c = new THREE.CatmullRomCurve3(a.garganta.slice(4).map((p) => new THREE.Vector3(p[0], p[1], -0.012))); const v = c.getPointAt(c01(uA)); return [v.x, v.y, v.z] as Vec3; })();
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[-0.03, -0.05, 0]} area={0.3}>
      <group position={[0, -0.015 * (1 - ent), 0]}>
        <CabecaVidro {...q} a={a} k="s12" pele={0.8} fantasma={0} />
        <ViaAerea a={a} k="s12" brilho={0.3 + 0.5 * k} />
        <CorrenteAr caminho={a.arBoca} t={fase} k="s12" n={160} a={0.9} />
        <Anel p={pA} R={a.rGarg * 1.6} a={Math.sin(PI * uA) * 0.9} rot={[PI / 2, 0, 0]} k="s12a" esp={0.12} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="CAMINHO PRO AR" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — A CRIANÇA CRESCENDO (momento-chave): o crânio de vidro de criança (dentes de leite) com as faixas de crescimento
// acesas em menta; o crânio cresce em degraus e o rosto vai para baixo e para trás (o contorno coral mostra para onde a
// respiração empurra). T10 = recuo longo em guindaste.
// =====================================================================================================================
export const ORB13a: Orb = { c: [-0.01, 0.03, -0.03], r: 0.5, yaw: graus(22), el: graus(4), mm: 60 };
export const ORB13b: Orb = { c: [-0.01, 0.02, -0.03], r: 0.76, yaw: graus(30), el: graus(14), mm: 60 };
export const cam13 = (f: number) => mixOrb(ORB13a, ORB13b, kTrans("T10", f));
export const S13: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(13), b = B.s13, cam = vivo(cam13(f), t, 0.0008), ent = mola(t, b.entra - 0.05, 0.6);
  const c1 = mola(t, b.cresce, 0.6, 0.5), c2 = bat(t, b.cresce2, 20);
  const esc = 0.82 * (1 + 0.15 * c1 + 0.1 * c2), ang = 4 * c1 + 3 * c2, alo = 0.004 * c1 + 0.006 * c2;
  const seq = t >= b.faixas2 ? lin(t, b.faixas2, b.faixas2 + 0.4) : t >= b.faixas ? lin(t, b.faixas, b.faixas + 0.4) : -1;
  const coral = contornoMand({ k: "s13c", crianca: 1, ang: 9, alo: 0.01 });
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0.02, -0.03]} area={0.3}>
      <group position={[0, -0.03, 0]} scale={esc * (0.94 + 0.06 * ent)}>
        <group position={[0, 0.03, 0]}>
          <Cranio k="s13" crianca={1} cresce={c1 + 0.6 * c2} ang={ang} alo={alo} faixas={0.95} faixasSeq={seq} brilhoOsso={0.12} />
          <Linha3D pts={pts3(coral, 0.008)} r={0.0011} cor={CA.coral} a={0.35 + 0.5 * sst(t, b.cresce, b.cresce + 0.3)} luz={1.3} k="s13cor" />
        </group>
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="PESA MAIS NA CRIANÇA" tom="mant" mostra={txt} ate={b.texto2 - 8 / 60} />
    <Rotulo t={t} em={b.texto2} texto="ROSTO AINDA CRESCE" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — NO ADULTO O OSSO JÁ FECHOU: o crânio de adulto, as faixas apagadas (linhas finas); o cadeado de vidro menta cresce
// de escala 0 junto da articulação e fecha (mola 0,5), as linhas brilham uma vez; um halo menta pulsa em volta.
// =====================================================================================================================
export const ORB14a: Orb = { c: [-0.02, 0.02, -0.03], r: 0.62, yaw: graus(34), el: graus(5), mm: 60 };
export const ORB14b: Orb = { c: [-0.03, 0.0, -0.03], r: 0.5, yaw: graus(22), el: graus(2), mm: 60 };
export const cam14 = (f: number) => mixOrb(ORB14a, ORB14b, sua(f, 1506, 1614));
export const S14: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(14), b = B.s14, cam = vivo(cam14(f), t, 0.0008), ent = mola(t, b.entra - 0.05, 0.6);
  const c = cranio({ k: "s14" }), cad = mola(t, b.cadeado, 0.55, 0.8), fecha = mola(t, b.fecha, 0.5, 0.5), brilho = pulso(t, b.fecha + 0.05, 0.4);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[-0.02, 0.01, -0.03]} area={0.3}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <Cranio k="s14" faixas={0.18 + 0.8 * brilho} pino={0.7} brilhoOsso={0.35 * brilho} />
        <Cadeado p={[c.atm[0] + 0.004, c.atm[1] - 0.03, 0.03]} s={1.15 * cad} fecha={c01(fecha)} brilho={brilho} k="s14" />
        <Halo3D p={[-0.02, 0.03, 0.0]} r={0.26} cor={CA.menta} a={0.3 * pulso(t, b.halo, 0.5)} k="s14h" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="OSSO JÁ FECHOU" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — BOCA SECA (momento-chave): macro da língua e do céu da boca em corte; as gotas de saliva encolhem e somem (rampa
// de 10 quadros), a língua fica fosca e ganha rachaduras coral; depois três anéis de vidro baixos saem da garganta: o ronco.
// =====================================================================================================================
export const ORB15a: Orb = { c: [0.0, -0.006, -0.01], r: 0.36, yaw: graus(24), el: graus(8), mm: 85 };
export const ORB15b: Orb = { c: [-0.012, -0.012, -0.01], r: 0.33, yaw: graus(14), el: graus(5), mm: 85 };
export const cam15 = (f: number) => mixOrb(ORB15a, ORB15b, sua(f, 1614, 1710));
export const S15: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(15), b = B.s15, cam = vivo(cam15(f), t, 0.0005), ent = mola(t, b.entra - 0.05, 0.6);
  const q: CabP = { ang: 12, rec: 0.004, lingua: 1, alto: 0.3, canal: 0.2 }, a = anatomia(q);
  const sal = 1 - lin(t, b.seca + 0.05, b.seca + 0.05 + 10 / 60), seca = sst(t, b.fosca, b.fosca + 0.25);
  const anel = (i: number) => { const u = lin(t, b.ronco + 0.22 * i, b.ronco + 0.22 * i + 0.9); const c = new THREE.CatmullRomCurve3([...a.arBoca].reverse().slice(3).map((p) => new THREE.Vector3(p[0], p[1], 0.006))); const v = c.getPointAt(c01(u)); return { p: [v.x, v.y, v.z] as Vec3, u }; };
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[-0.005, -0.01, 0]}>
      <group position={[0, -0.01 * (1 - ent), 0]}>
        <CabecaVidro {...q} a={a} k="s15" seca={seca} fantasma={0} vao={0.2} />
        <ViaAerea a={a} k="s15" />
        <Saliva sobre={a.dorso.slice(2, 28)} s={sal} t={t} k="s15l" />
        <Saliva sobre={a.palB.slice(2, 30).map((p) => [p[0], p[1] - 0.0028] as [number, number])} s={sal} t={t} k="s15p" n={18} />
        <Rachaduras sobre={a.dorso.slice(2, 28)} k={seca} chave="s15" />
        <CorrenteAr caminho={a.arBoca} t={t} k="s15" a={0.5 + 0.5 * pulso(t, b.seca - 0.05, 0.5)} n={120} />
        {[0, 1, 2].map((i) => { const r = anel(i); return r.u > 0 && r.u < 1 ? <Anel key={i} p={r.p} R={0.006 + 0.012 * r.u} a={Math.sin(PI * r.u) * 0.85} rot={[0, PI / 2 - 0.3, 0]} k={`s15a${i}`} esp={0.1} /> : null; })}
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="BOCA SECA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S16 — RONCO E OLHEIRAS: a cabeça de vidro de frente, olhos de vidro; meias-luas lilás embaixo dos olhos escurecem em
// rampa de 12 quadros; os anéis do ronco saem da boca entreaberta. Dolly lento em direção aos olhos. A música cai à
// metade a partir de 29,40 s (som).
// =====================================================================================================================
export const ORB16a: Orb = { c: [0, -0.01, 0], r: 0.62, yaw: graus(-10), el: graus(3), mm: 60 };
export const ORB16b: Orb = { c: [0, 0.0, 0], r: 0.42, yaw: graus(-4), el: graus(2), mm: 60 };
export const cam16 = (f: number) => mixOrb(ORB16a, ORB16b, sua(f, 1710, 1806));
export const S16: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(16), b = B.s16, cam = vivo(cam16(f), t, 0.0006), ent = mola(t, b.entra - 0.05, 0.6);
  const olh = 0.7 * lin(t, b.olheiras, b.olheiras + 12 / 60) + 0.2 * lin(t, b.escurece, b.escurece + 12 / 60);
  const larga = 1 + 0.5 * sst(t, b.escurece, b.escurece + 0.3);
  const aneis = [b.entra - 0.6, b.entra - 0.25, b.entra + 0.15, b.entra + 0.55, b.entra + 0.95, b.entra + 1.3];
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, -0.01, 0]} area={0.25}>
      <group position={[0, -0.015 * (1 - ent), 0]}>
        <CabecaFrontal olheiras={olh} pulsoOlh={pulso(t, b.perto, 0.4)} k="s16" t={t} />
        {aneis.map((a0, i) => { const u = (t - a0) / 1.2; if (u <= 0 || u >= 1) return null; return <Anel key={i} p={[0.03 + 0.09 * u, -0.075 - 0.01 * u, 0.07 + 0.05 * u]} R={(0.012 + 0.03 * u) * larga} a={Math.sin(PI * u) * 0.75} rot={[0, PI / 2 - 0.5, 0]} k={`s16a${i}`} esp={0.07} />; })}
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="RONCO E OLHEIRAS" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S17 — CHECAR A LÍNGUA (momento-chave): a cabeça de vidro de perfil, boca fechada, a língua em MENTA no céu da boca; a luz
// sobe em rampa de 10 quadros (tudo volta junto). A língua caída em CORAL aparece como fantasma; as etiquetas 3D NO CÉU DA
// BOCA (y≈740) e CAÍDA (y≈1000) surgem uma por vez e saem deslizando. T11 = push-in da cabeça inteira até a boca.
// =====================================================================================================================
export const ORB17a: Orb = { c: [0.0, 0.0, -0.02], r: 1.25, yaw: graus(22), el: graus(4), mm: 70 };
export const ORB17b: Orb = { c: [0.012, -0.018, -0.01], r: 0.62, yaw: graus(26), el: graus(3), mm: 85 };
export const cam17 = (f: number) => mixOrb(ORB17a, ORB17b, kTrans("T11", f));
export const Y_ETQ1 = 740, Y_ETQ2 = 1000;
/** a língua da S17: sobe e desce uma vez (31,45 s) e cai devagar (32,30 s) */
export const lingua17 = (t: number) => { const b = B.s17; return 0.55 * Math.sin(PI * lin(t, b.sobeDesce, b.sobeDesce + 0.4)) ** 2 + sua(t, b.cai, b.cai + 0.4); };
const LinguaFantasma: React.FC<{ q: CabP; a: number }> = ({ q, a }) => {
  const an = anatomia({ ...q, lingua: 1 }), g = useGeo(`lf${JSON.stringify(q)}`, () => extrude(an.lingua, 0.05, 0.006, [], 0.002, 4));
  if (a <= 0.003) return null;
  const m = matLingua("fant17"); m.color.set(CA.coral); m.emissive.set(CA.coral); m.emissiveIntensity = 0.35; m.transparent = true; m.opacity = a; m.depthWrite = false;
  return <mesh geometry={g} material={m} renderOrder={8} />;
};
export const S17: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(17), b = B.s17, cam = vivo(cam17(f), t, 0.0006), ent = mola(t, b.entra - 0.05, 0.6);
  const luz = 0.35 + 0.65 * lin(t, b.entra, b.entra + 10 / 60);
  const L = lingua17(t), cor = mixCor(CA.menta, CA.coral, sst(t, b.cai, b.cai + 0.35));
  const q: CabP = { ang: 0.5 + 6 * sua(t, b.cai, b.cai + 0.4), rec: 0, lingua: L, alto: 0, canal: 0.4 }, a = anatomia(q);
  const varre = t >= b.brilho ? lin(t, b.brilho, b.brilho + 0.45) : -1;
  const saem = sua(t, b.saem, b.saem + 0.3);
  const k1 = mola(t, b.etq1, 0.5, 0.8), k2 = mola(t, b.etq2, 0.5, 0.8);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} luz={luz} />
    <Macro cam={cam} alvo={[0.0, -0.01, 0]} area={0.3} luz={luz}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <CabecaVidro {...q} a={a} k="s17" corLingua={cor} brilhoLingua={0.25 + 0.6 * (varre >= 0 ? Math.sin(PI * varre) : 0)} contato={(1 - sst(t, b.cai, b.cai + 0.2)) * (0.75 + 0.6 * (varre >= 0 ? Math.sin(PI * varre) : 0))} fantasma={0.6} />
        <ViaAerea a={a} k="s17" />
        <LinguaFantasma q={q} a={0.32 * (1 - sst(t, b.cai, b.cai + 0.4)) * c01((t - b.entra) * 4)} />
        <Halo3D p={[0.0, 0.012, 0.01]} r={0.05} cor={CA.menta} a={0.35 * k1 * (1 - saem)} k="s17h1" />
        <Halo3D p={[0.0, -0.025, 0.01]} r={0.05} cor={CA.coral} a={(0.25 + 0.25 * Math.sin((2 * PI * t) / 0.5)) * k2 * (1 - saem)} k="s17h2" />
      </group>
    </Macro>
    <Luz k={1} />
    <Rotulo t={t} em={b.texto} texto="ONDE ESTÁ A SUA LÍNGUA?" tom="menta" mostra={txt} />
    {txt ? <EtiquetaTexto texto="NO CÉU DA BOCA" x={380 - 700 * saem} y={Y_ETQ1} k={k1} tom="menta" pulso={pulso(t, b.etq1 + 0.1, 0.4)} /> : null}
    {txt ? <EtiquetaTexto texto="CAÍDA" x={650 + 700 * saem} y={Y_ETQ2} k={k2} tom="coral" pulso={0.5 + 0.5 * Math.sin((2 * PI * t) / 0.5)} /> : null}
  </AbsoluteFill>);
};
export const folgaS17 = () => { const e1 = caixaEtq("NO CÉU DA BOCA", Y_ETQ1), e2 = caixaEtq("CAÍDA", Y_ETQ2); return { e1, e2 }; };

// =====================================================================================================================
// S18 — O LOOP: começa com a língua menta no palato; T12 recua e reenquadra até CAM0 (quadro 2099); a boca abre, a língua
// cai e vira rosa, o queixo desliza para trás do contorno menta e o halo coral acende; a corrente de ar volta à fase do
// quadro 0 (τ = f − 2099). O último quadro é idêntico ao quadro 0.
// =====================================================================================================================
export const ORB18a: Orb = { c: [0.012, -0.016, -0.01], r: 0.5, yaw: graus(16), el: graus(3), mm: 85 };
export const cam18 = (f: number) => (f >= DURACAO - 1 ? CAM0 : mixOrb(ORB18a, ORB0, kTrans("T12", f)));
export const S18: React.FC<PropsCena> = () => {
  const { f, t } = useP(18), b = B.s18, ent = mola(t, b.entra - 0.05, 0.6), tau = f - (DURACAO - 1);
  const ab = sua(t, b.abre, b.abre + 0.35), cai = mola(t, b.cai, 0.55, 0.5), qx = sua(t, b.queixo, b.queixo + 0.3);
  const fim = sst(t, 34.78, 34.97); // tudo chega no estado exato do quadro 0
  const q: CabP = { ang: mix(0.5, Q0.ang!, ab * 0.75 + 0.25 * qx), rec: Q0.rec! * qx, lingua: Q0.lingua! * c01(cai), alto: mix(0, Q0.alto!, ab), canal: Q0.canal };
  const qq: CabP = f >= DURACAO - 1 ? Q0 : { ang: mix(q.ang!, Q0.ang!, fim), rec: mix(q.rec!, Q0.rec!, fim), lingua: mix(q.lingua!, 1, fim), alto: mix(q.alto!, Q0.alto!, fim), canal: Q0.canal };
  const cor = mixCor(CA.menta, CA.lingua, sst(t, b.cai, b.cai + 0.3));
  const arA = mix(0.35 + 0.35 * ab, 1, sst(t, b.fase - 0.07, b.fase + 0.12));
  return <GanchoCena f={f} tau={tau} cam={cam18(f)} q={qq} cor={f >= DURACAO - 1 ? CA.lingua : cor} arA={f >= DURACAO - 1 ? 1 : arA} haloA={f >= DURACAO - 1 ? 1 : qx} fant={1} dy={f >= DURACAO - 1 ? 0 : -0.012 * (1 - ent)} />;
};
export { CAM0, Q0, tr, sua, bat, lin, camOrb };
export type { Cam };
void MESA_S; void Cranio; void CabecaFrontal;
