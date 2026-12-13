// Cenas S01–S09 do Short "respirar pela boca" (60 fps) + o GANCHO do loop (a S18 termina na mesma cena do quadro 0, com a
// câmera chegando exatamente em CAM0 no quadro 2099 e as fases periódicas em τ = f − 2099 → o último quadro É o quadro 0).
// Tudo que não é o Palito é Three.js (kit anatomia); o Palito é recorte 2D, só na S02 (e na S11, cenas2).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { Halo3D, Seta3D, SetaArco } from "../../kit/pele/base";
import { CA, CAMA, Arcada3D, CabecaVidro, CorrenteAr, Cranio, Linha3D, Quarto, Regua, ViaAerea, ZVidro, anatomia, matLingua, cranio, mandibula, ondaA, pts3, type CabP } from "../../kit/anatomia/base";
import { bola, c01, hash, mix } from "../../kit/banho/base";
import { CenaFria, EXPR, GabDesfocado, Macro, PalMundo, Rotulo, avanca, bat, camOrb, graus, lin, mixExpr, mixOrb, mola, pulso, sst, sua, tr, useP, vivo, type Orb } from "./comum";
import { B, FPS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };

// =====================================================================================================================
// O GANCHO (S01 e fim da S18): macro 3D (85 mm) da cabeça de vidro em corte, boca entreaberta, língua caída com o vão
// escuro até o palato, queixo recuado atrás do contorno menta, halo coral, corrente de ar entrando e descendo a garganta.
// =====================================================================================================================
export const Q0: CabP = { ang: 11, rec: 0.006, lingua: 1, alto: 0.25, canal: 0 };
export const ORB0: Orb = { c: [0.02, -0.016, -0.01], r: 0.574, yaw: graus(16), el: graus(4), mm: 70 };
export const CAM0: Cam = camOrb(ORB0);
export const camS01 = (f: number) => avanca(CAM0, 0.048 * sua(f / FPS, 0, 113 / FPS));
/** fases periódicas em função de τ (quadros; períodos que dividem 2100) */
export const haloFase = (tau: number) => 0.5 + 0.5 * Math.cos((2 * PI * tau) / 60);
export const contFase = (tau: number) => 0.5 + 0.5 * Math.cos((2 * PI * tau) / 70);
type GP = { f: number; tau: number; cam: Cam; q?: CabP; batidas?: boolean; dx?: number; dy?: number; luz?: number; arA?: number; haloA?: number; cor?: string; fant?: number; children?: React.ReactNode };
export const GanchoCena: React.FC<GP> = ({ f, tau, cam, q = Q0, batidas = false, dx = 0, dy = 0, luz = 1, arA = 1, haloA = 1, cor = CA.lingua, fant = 1, children }) => {
  const t = f / FPS, b = B.s01, tt = tau / FPS;
  const pAr = batidas ? pulso(t, b.ar, 0.5) : 0, pHalo = batidas ? pulso(t, b.halo, 0.45) : 0;
  const vib = batidas && t >= b.lingua ? 0.05 * Math.sin((t - b.lingua) * 46) * Math.exp(-(t - b.lingua) * 5) + 0.07 * sst(t, b.lingua, b.lingua + 0.25) : 0;
  const qq: CabP = { ...q, lingua: (q.lingua ?? 1) + vib };
  const a = anatomia(qq);
  const gira = batidas ? sst(t, b.particulas, b.particulas + 0.2) : 0;
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={tt} dx={dx} luz={luz} />
    <Macro cam={cam} alvo={[0.01, -0.02, 0]} area={0.25} luz={luz}><group position={[0, dy, 0]}>
      <CabecaVidro {...qq} a={a} k="g" corLingua={cor} halo={haloA * (0.75 + 0.25 * haloFase(tau) + 0.6 * pHalo)} fantasma={fant * (0.6 + 0.25 * contFase(tau) + 0.5 * pHalo)} vao={0.15 + 0.1 * haloFase(tau)} />
      <ViaAerea a={a} k="g" brilho={0.2 + 0.4 * pAr} />
      <CorrenteAr caminho={a.arBoca} t={tt} k="g" a={arA * (0.85 + 0.3 * pAr)} ate={0.72 + 0.28 * (batidas ? sst(t, b.ar, b.ar + 0.3) : 0)} n={150} />
      {batidas ? <CorrenteAr caminho={[[-0.06, -0.035], [-0.052, -0.05], [-0.066, -0.06], [-0.058, -0.075], [-0.06, -0.1]]} t={tt * 1.6} k="gGira" a={gira} n={40} r={0.0011} perQ={42} esp={0.008} /> : null}
      {children}
    </group></Macro>
  </AbsoluteFill>);
};
export const S01: React.FC<PropsCena> = () => {
  const { f, t } = useP(1), b = B.s01;
  return <GanchoCena f={f} tau={f} cam={camS01(f)} batidas dx={-38 * sua(t, b.particulas, b.particulas + 0.2)} />;
};

// =====================================================================================================================
// S02 — O QUARTO À NOITE (35 mm): o Palito deitado de lado na cama, dormindo de boca aberta, Z de vidro subindo, a corrente
// de ar entrando e saindo da boca. T1 = dolly + guindaste até a boca: o desenho some (opacidade, 25 quadros) revelando a
// cabeça de vidro em corte que já está ali dentro da silhueta; a cabeça de vidro gira e fica em pé (perfil à direita).
// =====================================================================================================================
export const CAB2: Vec3 = [CAMA.x0 + 0.27, CAMA.h + 0.235, 0.06]; // centro da cabeça do Palito
export const D2px = 0.4; // diâmetro da cabeça (m)
export const BOCA2: Vec3 = [CAB2[0] + 0.18 * D2px * 0.95, CAB2[1], CAB2[2] + 0.02];
export const ORB2a: Orb = { c: [-0.04, 0.62, 0.05], r: 2.05, yaw: graus(0), el: graus(12), mm: 24 };
export const ORB2b: Orb = { c: [BOCA2[0] + 0.0, BOCA2[1] - 0.006, BOCA2[2]], r: 0.9, yaw: graus(10), el: graus(3), mm: 125 };
export const cam02 = (f: number) => mixOrb(ORB2a, ORB2b, kTrans("T1", f));
/** a cabeça de vidro no quarto: deitada (90°) até o desenho sumir; depois fica em pé (mola) em volta da boca */
const giroCab2 = (t: number) => (PI / 2) * (1 - sua(t, 3.12, 3.5));
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = vivo(cam02(f), t, 0.002), ent = mola(t, b.entra - 0.05, 0.6);
  const somePal = 1 - sst(t, 2.86, 3.28); // o desenho some em 25 quadros, a câmera já dentro da silhueta
  const vidro = sst(t, 2.78, 3.2);
  const q: CabP = { ...Q0, ang: 12 };
  const a = anatomia(q), g = giroCab2(t);
  // a boca (0,0 local ≈ entre os incisivos) fica no ponto BOCA2
  const loc: Vec3 = [-0.066, 0.004, 0];
  const resp = Math.sin((2 * PI * t) / (84 / 60)), zs = [b.z1, b.z2, b.z1 - 0.55];
  return (<AbsoluteFill style={{ backgroundColor: "#141C28" }}>
    <AbsoluteFill>
      <CenaB2 cam={cam}>
        <group position={[0, -0.04 * (1 - ent), 0]}><Quarto t={t} /></group>
        {vidro > 0.003 ? <group position={BOCA2} rotation={[0, 0, g]} scale={vidro}>
          <group position={loc}>
            <CabecaVidro {...q} a={a} k="s02" halo={0.4} fantasma={0.5} />
            <ViaAerea a={a} k="s02" />
          </group>
        </group> : null}
        <CorrenteAr caminho={[[BOCA2[0] + 0.32, BOCA2[1] + 0.12], [BOCA2[0] + 0.16, BOCA2[1] + 0.05], [BOCA2[0] + 0.03, BOCA2[1] + 0.01], [BOCA2[0] - 0.02, BOCA2[1]]]} z={BOCA2[2] + 0.08} t={t} k="s02ar" a={sst(t, b.z1 - 0.1, b.z1 + 0.15) * (0.7 + 0.3 * resp)} n={70} r={0.006} esp={0.03} perQ={60} />
        {zs.map((z0, i) => { const u = (t - z0) / 1.4; if (u <= 0) return null; return <ZVidro key={i} p={[BOCA2[0] + 0.05 + 0.08 * u, BOCA2[1] + 0.08 + 0.38 * u, BOCA2[2] + 0.05]} s={0.07 * bat(t, z0, 14) * (1 - 0.3 * c01(u))} a={(1 - sst(u, 0.75, 1.0)) * somePal} giro={0.3 * Math.sin(u * 4)} k={`s02z${i}`} />; })}
      </CenaB2>
    </AbsoluteFill>
    <PalMundo cam={cam} ancora3={CAB2} ancora="cabeca" rot={-90} pose={{ tr: 0, cab: 0, bE: [-10, -4], bD: [24, 40], pE: [-8, -14], pD: [6, 10] }} nome="S02" t={t} semente={7} opacidade={somePal}
      caixaRel={{ x0: -0.62, x1: 2.12, y0: -0.6, y1: 0.62 }} minLarg={f < 126 ? 420 : 0} inteiro={f < 139} faixa={f < 139 ? [620, 1370] : undefined}
      expr={{ ...EXPR.E2, ba: 0.8 + 0.08 * resp, bw: 0.13, bs: -0.1, tufoMolhado: 0 } as typeof EXPR.E2} />
    <Rotulo t={t} em={b.texto} texto="DORMINDO DE BOCA ABERTA" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};
/** a luz azul-lua do quarto */
const CenaB2: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <CenaFria cam={cam} alvo={[-0.2, 0.6, 0]} area={1.4} chave={0.55} amb={0.75} rim={1.1} near={0.01} far={30}>
    <directionalLight position={[-1.2, 1.8, -0.4]} intensity={2.2} color={CA.lua} />
    {children}
  </CenaFria>
);

// =====================================================================================================================
// S03 — A LÍNGUA ENCOSTADA NO CÉU DA BOCA (macro lateral): boca fechada, língua no palato com brilho menta na linha de
// contato, lábios selados, queixo no contorno menta. T2 = dolly lateral até a língua; a boca abre 8° e a ponta solta.
// =====================================================================================================================
export const ORB3a: Orb = { c: [0.022, -0.012, -0.01], r: 0.6, yaw: graus(32), el: graus(5), mm: 85 };
export const ORB3b: Orb = { c: [0.0, -0.006, -0.01], r: 0.42, yaw: graus(12), el: graus(3), mm: 85 };
export const cam03 = (f: number) => mixOrb(ORB3a, ORB3b, kTrans("T2", f));
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = vivo(cam03(f), t, 0.0008), ent = mola(t, b.entra - 0.05, 0.6);
  const ang = 8 * bat(t, b.abre, 24), lng = 0.28 * bat(t, b.solta, 16);
  const q: CabP = { ang, rec: 0, lingua: lng, alto: 0, canal: 0.4 }, a = anatomia(q);
  const brilho = 0.75 + 0.15 * contFase(f) + 0.8 * pulso(t, b.brilho, 0.45);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0.01, -0.02, 0]}>
      <group position={[0, -0.012 * (1 - ent), 0]}>
        <CabecaVidro {...q} a={a} k="s03" contato={brilho * (1 - 0.8 * sst(t, b.solta, b.solta + 0.2))} fantasma={0.55} brilhoLingua={0.15 * pulso(t, b.brilho, 0.45)} />
        <ViaAerea a={a} k="s03" />
        <CorrenteAr caminho={a.arBoca} t={t} k="s03" a={sst(t, b.abre, b.abre + 0.3) * 0.6} ate={0.4} n={60} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="TUDO COMEÇA NA LÍNGUA" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — A LÍNGUA CAI (momento-chave): a língua desce do palato até o assoalho (mola 0,5), o vão escuro-quente abre, o
// brilho menta se apaga; as setinhas de vidro de apoio (menta) ficam sem força e caem. T3 = órbita de 30° em volta da língua.
// =====================================================================================================================
export const ORB4a: Orb = { c: [0.0, -0.012, -0.012], r: 0.4, yaw: graus(-6), el: graus(6), mm: 85 };
export const ORB4b: Orb = { c: [0.0, -0.016, -0.012], r: 0.4, yaw: graus(24), el: graus(2), mm: 85 };
export const cam04 = (f: number) => mixOrb(ORB4a, ORB4b, kTrans("T3", f));
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = vivo(cam04(f), t, 0.0006), ent = mola(t, b.entra - 0.05, 0.6);
  const cai = mola(t, b.desce, 0.7, 0.5), q: CabP = { ang: 10, rec: 0.003, lingua: mix(0.18, 1, cai), alto: 0.1, canal: 0.3 }, a = anatomia(q);
  const setaCai = t >= b.seta ? sua(t, b.seta, b.seta + 0.5) : 0, corSeta = 1 - sst(t, b.seta, b.seta + 0.2);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0.0, -0.015, 0]}>
      <group position={[0, -0.01 * (1 - ent), 0]}>
        <CabecaVidro {...q} a={a} k="s04" contato={0.9 * (1 - sst(t, b.desce, b.desce + 0.25))} vao={0.25 * sst(t, b.desce, b.desce + 0.3) + 0.9 * pulso(t, b.pulsa, 0.4)} fantasma={0.35} />
        <ViaAerea a={a} k="s04" />
        <CorrenteAr caminho={a.arBoca} t={t} k="s04" a={0.6 + 0.4 * sst(t, b.desce, b.desce + 0.4)} n={110} />
        {[-0.02, 0.01, 0.035].map((x, i) => { const top = a.palB.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m), a.palB[0]);
          return <group key={i} position={[0, -0.03 * setaCai * (1 + 0.3 * i), 0]} rotation={[0, 0, 0.6 * setaCai * (i - 1)]}>
            <Seta3D de={[x, top[1] - 0.022, 0.008]} dir={[0, 1, 0]} L={0.018} cor={corSeta > 0.5 ? CA.menta : CA.ossoF} k={(1 - sst(t, b.seta + 0.3, b.seta + 0.55)) * c01((t - b.entra) * 4)} r={0.0011} chave={`s04${i}`} luz={0.3 + 1.0 * corSeta} />
          </group>; })}
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="A LÍNGUA CAI" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — SEM APOIO NO CÉU DA BOCA: a arcada de cima com a abóbada do palato, a língua lá embaixo, as setas menta que
// sustentavam o palato se apagam e o arco afunda 10% (mola 0,5). T4 = guindaste girando 25° até olhar o palato de baixo.
// =====================================================================================================================
export const ORB5a: Orb = { c: [0, 0.006, -0.03], r: 0.3, yaw: graus(62), el: graus(-14), mm: 50 };
export const ORB5b: Orb = { c: [0, 0.012, -0.036], r: 0.24, yaw: graus(37), el: graus(-44), mm: 50 };
export const cam05 = (f: number) => mixOrb(ORB5a, ORB5b, kTrans("T4", f));
export const LinguaBlob: React.FC<{ p: Vec3; s?: number; k: string }> = ({ p, s = 1, k }) => (
  <mesh geometry={bola(40)} material={matLingua(k)} position={p} scale={[0.034 * s, 0.011 * s, 0.045 * s]} castShadow receiveShadow />
);
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = vivo(cam05(f), t, 0.0005), ent = mola(t, b.entra - 0.05, 0.6);
  const setas = 1 - sst(t, b.setas, b.setas + 0.22), afunda = mola(t, b.afunda, 0.6, 0.5);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0.01, -0.03]} area={0.2}>
      <group position={[0, -0.01 * (1 - ent), 0]}>
        <Arcada3D larg={1 - 0.1 * afunda} alto={0.1 - 0.05 * afunda} cima k="s05" brilhoAbobada={0.5 * pulso(t, b.afunda + 0.1, 0.4)} />
        <LinguaBlob p={[0, -0.05, 0]} k="s05" />
        {[-0.016, 0.016].map((x, i) => <Seta3D key={i} de={[x, -0.034, -0.032]} dir={[-x * 2, 1, 0]} L={0.026} cor={CA.menta} k={setas * c01((t - b.entra) * 5)} r={0.0016} chave={`s05${i}`} luz={0.3 + 1.1 * setas} />)}
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="SEM APOIO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — O CÉU DA BOCA FICA ALTO E ESTREITO (momento-chave): a arcada de cima vista de baixo; a ferradura se estreita (20%,
// depois mais 10%) e a abóbada sobe; o contorno menta fantasma marca a altura de antes. T5 = dolly-in pelo meio da arcada.
// =====================================================================================================================
export const ORB6a: Orb = { c: [0, 0.012, -0.03], r: 0.22, yaw: graus(12), el: graus(-58), mm: 40 };
export const ORB6b: Orb = { c: [0, 0.016, -0.04], r: 0.085, yaw: graus(4), el: graus(-30), mm: 40 };
export const cam06 = (f: number) => mixOrb(ORB6a, ORB6b, kTrans("T5", f));
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = vivo(cam06(f), t, 0.0003), ent = mola(t, b.entra - 0.05, 0.6);
  const larg = 1 - 0.2 * mola(t, b.estreita, 0.6, 0.5) - 0.1 * bat(t, b.fecha, 16), alto = 0.1 + 0.9 * bat(t, b.sobe, 22);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0.012, -0.03]} area={0.15} near={0.002}>
      <group position={[0, -0.008 * (1 - ent), 0]}>
        <Arcada3D larg={larg} alto={alto} cima k="s06" fantasma={sst(t, b.sobe, b.sobe + 0.25)} brilhoAbobada={1.2 * pulso(t, b.fecha, 0.45)} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="ALTO E ESTREITO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — O MAXILAR DE CIMA NÃO CRESCE DIREITO: o crânio de vidro de perfil; o maxilar real curto, atrás do contorno menta do
// tamanho certo; ele tenta avançar e para a meio caminho; a setinha coral aponta o espaço. Dolly lento ao longo do osso.
// =====================================================================================================================
export const ORB7a: Orb = { c: [0.03, 0.03, -0.03], r: 0.62, yaw: graus(30), el: graus(6), mm: 70 };
export const ORB7b: Orb = { c: [0.05, 0.02, -0.03], r: 0.48, yaw: graus(18), el: graus(4), mm: 70 };
export const cam07 = (f: number) => mixOrb(ORB7a, ORB7b, sua(f, 678, 804));
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = vivo(cam07(f), t, 0.0008), ent = mola(t, b.entra - 0.05, 0.6);
  const avanco = 0.45 * mola(t, b.tenta, 0.55, 0.5) * (1 - 0.15 * sst(t, b.tenta + 0.3, b.tenta + 0.5));
  const c = cranio({ k: "s07", maxAvanco: avanco });
  const pSeta = pulso(t, b.seta + 0.15, 0.35);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0.03, 0.02, -0.03]} area={0.3}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <Cranio k="s07" maxAvanco={avanco} maxFant={sst(t, b.fant, b.fant + 0.2) * (0.85 + 0.15 * contFase(f))} brilhoOsso={0.25 * pulso(t, b.entra + 0.1, 0.4)} />
        <Halo3D p={[c.maxilar[0][0] + 0.004, 0.02, 0.01]} r={0.03} cor={CA.coral} a={0.3 * sst(t, b.texto, b.texto + 0.3) + 0.5 * pSeta} k="s07h" />
        <Seta3D de={[0.11, 0.02, 0.01]} dir={[-1, 0, 0]} L={0.032} cor={CA.coral} k={bat(t, b.seta, 12) * (1 + 0.12 * pSeta)} r={0.0022} chave="s07s" luz={0.9 + 0.8 * pSeta} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="MAXILAR NÃO CRESCE DIREITO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — A MANDÍBULA GIRA PARA TRÁS E PARA BAIXO (momento-chave): o crânio de vidro, o pino de vidro na articulação; a
// mandíbula gira 12° (mola 0,5), o contorno menta fica para trás, o arco coral do ângulo se desenha e pulsa. ZOOM-PUNCH
// único no corte (Video.tsx). T6 = órbita de 35° em volta da articulação.
// =====================================================================================================================
export const ORB8a: Orb = { c: [-0.01, -0.025, -0.03], r: 0.5, yaw: graus(-10), el: graus(5), mm: 70 };
export const ORB8b: Orb = { c: [-0.005, -0.03, -0.03], r: 0.5, yaw: graus(25), el: graus(2), mm: 70 };
export const cam08 = (f: number) => mixOrb(ORB8a, ORB8b, kTrans("T6", f));
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = vivo(cam08(f), t, 0.0006);
  const ang = 12 * mola(t, b.gira, 0.6, 0.5), c = cranio({ k: "s08", ang });
  const arco = sst(t, b.arco, b.arco + 0.25), pa = pulso(t, b.arco + 0.25, 0.35);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[-0.01, -0.02, -0.03]} area={0.3}>
      <Cranio k="s08" ang={ang} pino={1} mandFant={0.85 * sst(t, b.gira, b.gira + 0.2) + 0.15} coralQ={0.6 * sst(t, b.gira + 0.2, b.gira + 0.5)} />
      <SetaArco c={[c.atm[0], c.atm[1], 0.012]} R={0.13} a0={-0.36} a1={-0.36 - graus(12)} k={arco} cor={CA.coral} r={0.0016 * (1 + 0.4 * pa)} chave="s08a" />
      <Linha3D pts={[[c.atm[0], c.atm[1], 0.012], [c.atm[0] + 0.13 * Math.cos(-0.36), c.atm[1] + 0.13 * Math.sin(-0.36), 0.012]]} r={0.0009} cor={CA.coralL} a={arco * 0.8} k="s08r" />
      <Halo3D p={[c.atm[0], c.atm[1], 0.02]} r={0.02} cor={CA.ceuL} a={0.35} k="s08p" />
      <Halo3D p={[c.queixo[0], c.queixo[1], 0.02]} r={0.035 * (1 + 0.3 * pa)} cor={CA.coral} a={0.45 * pa} k="s08q" />
    </Macro>
    <Rotulo t={t} em={b.texto} texto="MANDÍBULA GIRA PRA TRÁS" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — O QUEIXO RECUA E O ROSTO ALONGA (momento-chave): a cabeça de vidro de perfil com o contorno menta do rosto normal;
// o queixo desliza para trás (mola 0,5) e o rosto estica 15% para baixo; a régua de vidro coral mostra a diferença.
// T7 = travelling lateral do queixo até a testa.
// =====================================================================================================================
export const ORB9a: Orb = { c: [0.03, -0.04, -0.02], r: 0.72, yaw: graus(16), el: graus(2), mm: 70 };
export const ORB9b: Orb = { c: [0.03, 0.03, -0.02], r: 0.76, yaw: graus(8), el: graus(-3), mm: 70 };
export const cam09 = (f: number) => mixOrb(ORB9a, ORB9b, kTrans("T7", f));
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = vivo(cam09(f), t, 0.0008), ent = mola(t, b.entra - 0.05, 0.6);
  const rec = 0.011 * mola(t, b.recua, 0.6, 0.5), alo = 0.011 * bat(t, b.estica, 20);
  const q: CabP = { ang: 2 + 4 * mola(t, b.recua, 0.6, 0.5), rec, alo, lingua: 1, alto: 0.3 }, a = anatomia(q);
  const yNariz = 0.008, yQ0 = -0.064, yQ = mandibula([0.072, -0.064], 1, q)[1];
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0.03, 0.0, -0.02]} area={0.3}>
      <group position={[0, -0.015 * (1 - ent), 0]}>
        <CabecaVidro {...q} a={a} k="s09" fantasma={0.95} halo={0.6 * sst(t, b.recua, b.recua + 0.3)} />
        <Regua x={0.125} y0={yNariz} y1={yQ0} yBase={yQ0 - (yQ0 - yQ) * 1} s={sst(t, b.entra, b.entra + 0.2)} k="s09" />
        <Linha3D pts={[[0.09, yNariz, 0.01], [0.13, yNariz, 0.014]]} r={0.0007} cor={CA.coralL} a={0.7} k="s09n" />
        <Linha3D pts={[[0.07, yQ, 0.01], [0.13, yQ, 0.014]]} r={0.0008} cor={CA.coral} a={sst(t, b.estica, b.estica + 0.2)} k="s09q" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="QUEIXO RECUA" tom="coral" mostra={txt} ate={b.texto2 - 8 / 60} />
    <Rotulo t={t} em={b.texto2} texto="ROSTO ALONGA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};
export { lin, tr, mixExpr, hash, ondaA, pts3, Halo3D };
