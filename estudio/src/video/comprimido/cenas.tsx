// Cenas S01–S09 do Short "comprimido sem água" (60 fps) + o GANCHO do loop (a S18 termina na mesma cena do quadro 0, com a
// câmera chegando exatamente em CAM0 no quadro 2099 e as fases periódicas em τ = f − 2099 → o último quadro É o quadro 0).
// Tudo que não é o Palito é Three.js (kit esôfago); o Palito é recorte 2D, só na S02 (e na S12, cenas2).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CAMA, Quarto } from "../../kit/anatomia/base";
import { c01, hash, m3, mix } from "../../kit/banho/base";
import { AnelAperto, Aorta, Brilho, CAMINHO_COMIDA, CE, Camadas, Comprimido, ESO, Esofago, Fio, Gotas, PHI_FUNDO, PIL, Poeira, QuartoExtras, Tracejado, TroncoVidro, alturaCamadas, pontoAorta, pontoParede, Bolhas, type CrateraP, type EsoP } from "../../kit/esofago/base";
import { CenaFria, EXPR, EtiquetaTexto, GabDesfocado, Macro, PalMundo, Rotulo, Svg, avanca, bat, caixaEtq, caixaPal, camEsf, camOrb, graus, lin, mixExpr, mixOrb, mola, pulso, sst, sua, tela, useP, vivo, type Orb } from "./comum";
import { B, FPS, kTrans } from "./tempo";
import * as THREE from "three";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
const YAP = ESO.yAp;
/** o comprimido deitado na parede em (φ, y): a espessura aponta para o eixo; `tilt` gira no plano da parede */
export const rotParede = (phi: number, tilt = 0): Vec3 => [0, Math.atan2(-Math.cos(phi), -Math.sin(phi)), tilt];
export const pilNaParede = (eso: EsoP, phi: number, y: number, fundo = 0.62): Vec3 => pontoParede(eso, phi, y, PIL.c * fundo);
/** caminho na parede (para o fio de pó/gotas) de y0 até y1 em volta de φ */
export const caminhoParede = (eso: EsoP, phi: number, y0: number, y1: number, n = 8, dr = 0.0005, onda = 0.05): Vec3[] => Array.from({ length: n }, (_, i) => { const y = mix(y0, y1, i / (n - 1)); return pontoParede(eso, phi + onda * Math.sin(i * 1.7), y, dr); });

// =====================================================================================================================
// O GANCHO (S01 e fim da S18): macro 3D (85 mm) do esôfago em corte, o comprimido seco grudado na parede vermelho-coral,
// a aorta vinho apertando o tubo atrás, o fio de pó verde-ácido, a poeira e o gabinete desfocado.
// =====================================================================================================================
export const ORB0: Orb = { c: [0.0035, YAP + 0.0035, -0.006], r: 0.19, yaw: graus(16), el: graus(6), mm: 85 };
export const CAM0: Cam = camOrb(ORB0);
export const camS01 = (f: number) => avanca(CAM0, 0.048 * sua(f / FPS, 0, 113 / FPS));
/** fases periódicas em função de τ (quadros; períodos que dividem 2100) */
export const haloFase = (tau: number) => 0.5 + 0.5 * Math.cos((2 * PI * tau) / 60);
export const aortaFase = (tau: number) => 0.5 - 0.5 * Math.cos((2 * PI * tau) / 42);
export const TILT0 = 0.22;
/** o estado do esôfago do gancho: `eG` gruda (afundamento), `eC` coral (mancha + halo), `eF` fio de pó, `rM` tamanho da mancha */
export const esoGancho = (tau: number, eG = 1, eC = 1, eF = 1, rM = 1, extraAp = 0): EsoP => ({
  aperto: 1 + 0.22 * aortaFase(tau) + extraAp, dente: { y: YAP, k: eG },
  manchas: [
    { y: YAP, r: 0.0105 * rM, ry: 0.0125 * rM, cor: CE.coral, k: 1 * eC },
    { y: YAP - 0.001, r: 0.019 * rM, ry: 0.023 * rM, cor: CE.coralL, k: 0.45 * eC },
    { y: YAP - 0.019, phi: PHI_FUNDO + 0.04, r: 0.0032, ry: 0.014, cor: CE.acido, k: 0.32 * eF },
  ],
});
type GP = { f: number; tau: number; cam: Cam; batidas?: boolean; dx?: number; eG?: number; eC?: number; eF?: number; dyPil?: number; luz?: number; derrete?: number; poeiraA?: number };
export const GanchoCena: React.FC<GP> = ({ f, tau, cam, batidas = false, dx = 0, eG = 1, eC = 1, eF = 1, dyPil = 0, luz = 1, derrete = 0, poeiraA = 1 }) => {
  const t = f / FPS, b = B.s01, tt = tau / FPS;
  const pHalo = batidas ? pulso(t, b.halo, 0.45) : 0, cresce = batidas ? sst(t, b.mancha, b.mancha + 0.25) : 0;
  const eso = esoGancho(tau, eG, eC, eF, 1 + 0.22 * cresce, 0.25 * pHalo);
  const yP = YAP + dyPil, pil = pilNaParede(eso, PHI_FUNDO, yP);
  const fioAte = 0.55 + 0.45 * (batidas ? sst(t, b.po, b.po + 0.4) : 0);
  const giro = batidas ? 2.2 * sst(t, b.particulas, b.particulas + 0.3) : 0;
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={tt} dx={dx} luz={luz} />
    <Macro cam={cam} alvo={[0, YAP, -0.005]} area={0.05} near={0.002} luz={luz}>
      <Esofago {...eso} k="g" />
      <Aorta k="g" de={0.3} pulso={aortaFase(tau) + 0.8 * pHalo} brilho={0.2 * pHalo} />
      <Comprimido p={pil} rot={rotParede(PHI_FUNDO, TILT0)} derrete={derrete} t={tt} k="g" po={1} />
      <Brilho p={[pil[0], pil[1], pil[2] + 0.002]} r={0.013 * (1 + 0.15 * pHalo)} cor={CE.coral} a={eC * (0.22 + 0.12 * haloFase(tau) + 0.35 * pHalo)} k="gHalo" />
      <Fio caminho={caminhoParede(eso, PHI_FUNDO + 0.03, yP - 0.005, yP - 0.034)} t={tt} k="gFio" a={eF} ate={fioAte} n={70} perQ={70} />
      <Poeira t={tt} c={[0, YAP, -0.004]} raio={0.0095} alto={0.05} n={60} giro={giro} a={poeiraA} k="gPo" />
    </Macro>
  </AbsoluteFill>);
};
export const S01: React.FC<PropsCena> = () => {
  const { f, t } = useP(1), b = B.s01;
  return <GanchoCena f={f} tau={f} cam={camS01(f)} batidas dx={-38 * sua(t, b.particulas, b.particulas + 0.3)} />;
};

// =====================================================================================================================
// S02 — O QUARTO À NOITE: o Palito sentado na beira da cama engole o comprimido A SECO (copo vazio no criado-mudo). T1 =
// dolly + zoom até o peito: o desenho some por opacidade (25 quadros) quando a câmera chega no peito, e o tronco de vidro
// (com o esôfago e o comprimido descendo) cresce dentro da silhueta.
// =====================================================================================================================
export const DW2 = 0.4;
export const HIP2: Vec3 = [0.05, CAMA.h + 0.035, 0.44];
export const C2: Vec3 = [HIP2[0], HIP2[1] + 0.44 * 0.55 + 0.02, HIP2[2]];
export const S_TRONCO2 = 0.55;
const ORB2a: Orb = { c: C2, r: 2.75, yaw: graus(-12), el: graus(7), mm: 32 };
const ORB2b: Orb = { c: [C2[0], C2[1] + 0.02, C2[2]], r: 1.0, yaw: graus(0), el: graus(2), mm: 60 };
export const cam02 = (f: number): Cam => { const k0 = kTrans("T1", f), k = k0 ** 12; return camEsf(m3(ORB2a.c, ORB2b.c, k), mix(ORB2a.r, ORB2b.r, k), mix(ORB2a.yaw, ORB2b.yaw, k0), mix(ORB2a.el, ORB2b.el, k0), mix(ORB2a.mm, ORB2b.mm, k)); };
export const R2 = { x0: -0.66, x1: 0.66, y0: -1.72, y1: 0.7 };
/** primeiro quadro em que o desenho do Palito tocaria a borda (a câmera entrando no peito) */
export const TOQUE2 = (() => { for (let f = 114; f < 237; f++) { const c = caixaPal(cam02(f), HIP2, R2); if (c.x0 < 0 || c.x1 > 1080 || c.y0 < 0 || c.y1 > 1375) return f; } return 237; })();
export const FADE2 = [TOQUE2 - 25, TOQUE2] as const;
const yPil2 = (t: number) => mix(0.128, 0.085, sua(t, 3.6, 3.95));
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), ent = mola(t, b.entra - 0.05, 0.6);
  const opPal = 1 - lin(f, FADE2[0], FADE2[1]);
  const vidro = sst(t, 2.72, 3.2), sT = S_TRONCO2 * (0.35 + 0.65 * vidro);
  // braço direito: do colo até a boca e de volta; o comprimido some dentro da boca (escala, 10 quadros)
  const sobe = sua(t, 2.12, 2.48), volta = sua(t, 2.72, 3.02), mao: [number, number] = [mix(0.42, 0.06, sobe * (1 - volta)), mix(1.25, 0.3, sobe * (1 - volta))];
  const engole = sst(t, 2.55, 2.75), solta = 1 - lin(t, 2.5, 2.5 + 10 / FPS);
  const caroco = lin(t, b.engole - 0.15, b.engole + 0.2), cab = -9 * engole * (1 - sst(t, 3.0, 3.25));
  const s = tela(cam, HIP2), D = s.D, hx = s.x + Math.sin((cab * PI) / 180) * 0, hy = s.y - 1.2 * D;
  const expr = mixExpr({ ...EXPR.neutro, palE: 0.12, palD: 0.12, bw: 0.16, ba: 0.1, bs: 0.1 }, { ...EXPR.neutro, espE: 1, espD: 1, sobE: 14, sobD: 14, syE: 0.01, syD: 0.01, bw: 0.12, ba: 0, bs: -0.2, oyE: -0.6, oyD: -0.6 }, engole * (1 - sst(t, 3.05, 3.3)));
  const abreBoca = pulso(t, 2.36, 0.3);
  return (<AbsoluteFill style={{ backgroundColor: "#141C28" }}>
    <AbsoluteFill>
      <CenaFria cam={cam} alvo={[0, 0.7, 0.2]} area={1.4} chave={0.45} amb={0.7} rim={1.0} near={0.01} far={30}>
        <directionalLight position={[-1.2, 1.8, -0.4]} intensity={2.2} color={"#9FC2F2"} />
        <group position={[0, -0.04 * (1 - ent), 0]}><Quarto t={t} /><QuartoExtras abajur={1} x0={CAMA.x0} /></group>
        {vidro > 0.003 ? <group position={C2} scale={sT}>
          <TroncoVidro k="s02" op={vidro} />
          <Esofago y0={ESO.y0} y1={ESO.y1} aperto={1} manchas={[]} k="s02" op={0.85 * vidro} nY={90} />
          <Aorta k="s02" op={0.8 * vidro} />
          {t >= b.desce ? <Comprimido p={[0, yPil2(t), -0.0085]} s={2.4 * bat(t, b.desce, 12)} k="s02" po={0.6} t={t} /> : null}
          {t >= b.desce ? <Brilho p={[0, yPil2(t), 0.0]} r={0.018} cor={CE.mant} a={0.45 * bat(t, b.desce, 12)} k="s02p" /> : null}
        </group> : null}
      </CenaFria>
    </AbsoluteFill>
    <PalMundo cam={cam} ancora3={HIP2} nome="S02" t={t} semente={5} opacidade={opPal} pose={{ tr: 0, cab, bE: [-22, 6], bD: [20, -8], pE: [-52, -6], pD: [52, 6] }}
      alvoD={mao} cotD={-1} caixaRel={R2} minAlt={f < TOQUE2 ? 420 : 0} inteiro={f < TOQUE2} faixa={f < 150 ? [640, 1340] : undefined}
      expr={{ ...expr, ba: Math.max(expr.ba, 0.55 * abreBoca), bw: Math.max(expr.bw, 0.14 * abreBoca) }} />
    {opPal > 0.003 ? <Svg><g opacity={opPal}>
      {solta > 0.003 ? <ellipse cx={hx + mao[0] * D + 0.02 * D} cy={hy + mao[1] * D - 0.05 * D} rx={0.07 * D * solta} ry={0.045 * D * solta} fill={CE.giz} stroke="#2A1C12" strokeWidth={Math.max(3, 0.012 * D)} /> : null}
      {caroco > 0 && caroco < 1 ? <circle cx={hx} cy={hy + (0.5 + 0.55 * caroco) * D} r={0.055 * D * Math.sin(PI * caroco) ** 0.5} fill="#F3E6CF" stroke="#2A1C12" strokeWidth={Math.max(4, 0.03 * D)} /> : null}
    </g></Svg> : null}
    <Rotulo t={t} em={b.texto} texto="ENGOLIU A SECO" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — O COMPRIMIDO DESCE SECO, ARRASTANDO (macro do tubo em corte): as dobras se esticam atrás dele, linhas de atrito
// brilham, flocos de pó se soltam. T2 = travelling vertical descendo junto, perdendo velocidade com ele.
// =====================================================================================================================
export const PHI3 = PHI_FUNDO - 0.12;
export const yPil3 = (t: number) => { const k = (1 - Math.exp(-(t - 3.95) / 0.62)) / (1 - Math.exp(-1.95 / 0.62)); return mix(0.118, 0.066, c01(k)); };
const ORB3a: Orb = { c: [0.0, 0.112, -0.004], r: 0.13, yaw: graus(-10), el: graus(4), mm: 70 };
const ORB3b: Orb = { c: [0.0, 0.07, -0.004], r: 0.13, yaw: graus(-4), el: graus(6), mm: 70 };
export const cam03 = (f: number) => mixOrb(ORB3a, ORB3b, kTrans("T2", f));
const Atrito: React.FC<{ eso: EsoP; yP: number; t: number; a: number }> = ({ eso, yP, t, a }) => {
  if (a <= 0.003) return null;
  return (<group>{Array.from({ length: 9 }, (_, i) => {
    const phi = PHI3 + (hash(i, 3) - 0.5) * 0.7, y0 = yP + 0.006 + 0.02 * hash(i, 5), L = 0.004 + 0.008 * hash(i, 7), p = pontoParede(eso, phi, y0 + L / 2, 0.0002);
    const op = a * (0.45 + 0.55 * Math.sin((2 * PI * t) / (20 / 60) + 6 * hash(i, 9)) ** 2) * Math.exp(-(y0 - yP) / 0.02);
    return <mesh key={i} position={p} scale={[0.00028, L, 0.00028]} geometry={undefined}>
      <cylinderGeometry args={[1, 1, 1, 6]} />
      <meshBasicMaterial color={"#FFF7E8"} transparent opacity={Math.min(1, op)} depthWrite={false} />
    </mesh>;
  })}</group>);
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = vivo(cam03(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const yP = yPil3(t), velo = Math.exp(-(t - 3.95) / 0.62);
  const eso: EsoP = { aperto: 1, arrasto: { y: yP, k: 0.6 + 0.4 * sst(t, b.dobras, b.dobras + 0.25) }, manchas: [] };
  const pil = pilNaParede(eso, PHI3, yP, 0.75);
  const flocos = t >= b.flocos;
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, yP, -0.005]} area={0.06} near={0.002}>
      <group position={[0, -0.01 * (1 - ent), 0]}>
        <Esofago {...eso} k="s03" />
        <Aorta k="s03" de={0.42} pulso={aortaFase(f)} />
        <Comprimido p={pil} rot={rotParede(PHI3, 0.12 + 0.3 * (1 - velo))} t={t} k="s03" po={1} />
        <Atrito eso={eso} yP={yP} t={t} a={0.35 + 0.65 * sst(t, b.dobras, b.dobras + 0.2)} />
        {flocos ? <Gotas caminho={[[pil[0] - 0.003, pil[1] + 0.003, pil[2] + 0.002], [pil[0] - 0.006, pil[1] + 0.006, pil[2] + 0.004], [pil[0] - 0.008, pil[1] + 0.012, pil[2] + 0.003]]} t={t} t0={b.flocos} nG={10} dt={0.04} dur={0.7} r={0.00045} cor={CE.giz} emis={0.1} alongar={0.5} k="s03f" /> : null}
        {flocos ? <Gotas caminho={[[pil[0] + 0.003, pil[1] + 0.002, pil[2] + 0.002], [pil[0] + 0.006, pil[1] + 0.007, pil[2] + 0.004], [pil[0] + 0.007, pil[1] + 0.013, pil[2] + 0.002]]} t={t} t0={b.flocos + 0.05} nG={9} dt={0.05} dur={0.75} r={0.0004} cor={CE.giz} emis={0.1} alongar={0.5} k="s03g" /> : null}
        <Poeira t={t} c={[0, yP + 0.01, -0.004]} raio={0.009} alto={0.05} n={40} k="s03p" a={0.7} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="SECO, NÃO ESCORREGA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};
const aortaFase0 = aortaFase;
export { aortaFase0 };

// =====================================================================================================================
// S04 — GRUDA NA PAREDE: a mucosa afunda em volta do comprimido e o anel de contato coral acende. T3 = recuo longo em
// guindaste de dentro do tubo até fora do tronco de vidro (esôfago inteiro, da boca ao estômago); a linha menta tracejada
// desenha o caminho da comida.
// =====================================================================================================================
export const Y4 = 0.062;
const ORB4a: Orb = { c: [0.0, Y4, -0.006], r: 0.075, yaw: graus(-8), el: graus(4), mm: 60 };
const ORB4b: Orb = { c: [0.0, 0.0, 0.02], r: 1.45, yaw: graus(-18), el: graus(10), mm: 35 };
export const cam04 = (f: number): Cam => { const k = kTrans("T3", f), r = ORB4a.r * (ORB4b.r / ORB4a.r) ** k; return camOrb({ c: m3(ORB4a.c, ORB4b.c, sua(k, 0, 1)), r, yaw: mix(ORB4a.yaw, ORB4b.yaw, k), el: mix(ORB4a.el, ORB4b.el, k), mm: mix(ORB4a.mm, ORB4b.mm, k) }); };
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f), ent = mola(t, b.entra - 0.05, 0.6);
  const gruda = mola(t, b.gruda, 0.6, 0.6), anel = sst(t, b.gruda, b.gruda + 0.25);
  const yP = Y4 + 0.003 * (1 - sua(t, 5.9, b.gruda + 0.1));
  const eso: EsoP = { aperto: 1, dente: { y: Y4, phi: PHI3, k: c01(gruda) * 0.9 }, manchas: [{ y: Y4, phi: PHI3, r: 0.0062, ry: 0.0085, cor: CE.coral, k: 0.55 * anel }] };
  const pil = pilNaParede(eso, PHI3, yP, 0.62);
  const tronco = sst(t, b.tronco, b.tronco + 0.3), linha = sst(t, b.linha, b.linha + 0.42);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0, 0.02]} area={0.3} near={0.002}>
      <group position={[0, -0.008 * (1 - ent), 0]}>
        <Esofago {...eso} k="s04" />
        <Aorta k="s04" de={0.3} pulso={aortaFase(f)} op={1} />
        <Aorta k="s04i" de={0.0} ate={0.31} pulso={aortaFase(f)} op={tronco} s={0.9 + 0.1 * tronco} />
        <Comprimido p={pil} rot={rotParede(PHI3, 0.3)} t={t} k="s04" po={1} />
        <Brilho p={[pil[0], pil[1], pil[2] + 0.002]} r={0.011} cor={CE.coral} a={0.5 * anel} k="s04h" />
        <group scale={0.92 + 0.08 * tronco}><TroncoVidro k="s04" op={tronco} /></group>
        <Tracejado pts={CAMINHO_COMIDA} ate={linha} a={linha > 0 ? 1 : 0} t={t} k="s04" r={0.0022} n={70} />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="GRUDA NO ESÔFAGO" tom="coral" mostra={txt} ate={b.linha} />
    <Rotulo t={t} em={b.linha} texto="O TUBO DA COMIDA" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — EMPACA NO MEIO DO PEITO: o tronco de vidro de três quartos; o comprimido escorrega até o meio do peito (altura do
// coração); as costelas, o coração e o arco da aorta surgem em vidro fosco; um anel coral marca o ponto. T4 = órbita de 35°.
// =====================================================================================================================
const ORB5a: Orb = { c: [0.0, 0.03, 0.0], r: 0.85, yaw: graus(-30), el: graus(8), mm: 45 };
const ORB5b: Orb = { c: [0.0, YAP, -0.008], r: 0.62, yaw: graus(-65), el: graus(4), mm: 45 };
export const cam05 = (f: number) => mixOrb(ORB5a, ORB5b, kTrans("T4", f));
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = vivo(cam05(f), t, 0.0008), ent = mola(t, b.entra - 0.05, 0.6);
  const yP = mix(Y4, YAP, sua(t, b.escorrega, b.para)), org = sst(t, b.orgaos, b.orgaos + 0.3), marca = mola(t, b.para, 0.5);
  const eso: EsoP = { aperto: 1, dente: { y: yP, k: 0.6 }, manchas: [{ y: yP, r: 0.006, cor: CE.coral, k: 0.4 }] };
  const pil = pilNaParede(eso, PHI_FUNDO, yP, 0.62);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, 0, 0.02]} area={0.3} near={0.005}>
      <group position={[0, -0.02 * (1 - ent), 0]}>
        <TroncoVidro k="s05" orgaos={org} coracao={1} />
        <Esofago {...eso} k="s05" op={0.72} nY={110} />
        <Aorta k="s05" op={org} s={0.88 + 0.12 * org} pulso={aortaFase(f)} />
        <Comprimido p={pil} rot={rotParede(PHI_FUNDO, 0.25)} t={t} k="s05" po={0.6} s={2.2} />
        <Brilho p={[pil[0], pil[1], pil[2] + 0.004]} r={0.03} cor={CE.coral} a={0.75 * c01(marca) + 0.15} k="s05h" />
        {marca > 0.003 ? <mesh position={[pil[0], pil[1], 0.004]} quaternion={new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(pil[0], pil[1], 0.004), new THREE.Vector3(0, 1, 0)))} scale={0.022 * c01(marca)}>
          <torusGeometry args={[1, 0.07, 10, 80]} />
          <meshBasicMaterial color={CE.coral} transparent opacity={0.9} depthTest={false} />
        </mesh> : null}
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="EMPACA NO MEIO DO PEITO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — A AORTA APERTA O TUBO (close do cruzamento): o arco vinho passa por cima e por trás do esôfago e o aperta; a cada
// pulso o aperto aumenta; o comprimido entalado no estreitamento; etiqueta 3D AORTA; anel coral. T5 = órbita de 40°.
// =====================================================================================================================
export const ORB6a: Orb = { c: [0.004, YAP + 0.01, -0.008], r: 0.2, yaw: graus(14), el: graus(42), mm: 60 };
export const ORB6b: Orb = { c: [0.006, YAP + 0.006, -0.008], r: 0.17, yaw: graus(32), el: graus(12), mm: 60 };
export const cam06 = (f: number) => mixOrb(ORB6a, ORB6b, kTrans("T5", f));
export const AORTA_ETQ_U = 0.36;
export const etqAorta = (f: number) => { const cam = cam06(f), p = pontoAorta(AORTA_ETQ_U), q = new THREE.Vector3(...p); const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.001, 10); c.position.set(...cam.pos); c.lookAt(...cam.alvo); c.updateMatrixWorld(); q.project(c); const ax = (q.x * 0.5 + 0.5) * 1080, ay = (1 - (q.y * 0.5 + 0.5)) * 1920; const y = Math.min(1040, Math.max(700, ay - 120)); const x = Math.min(860, Math.max(220, ax)); return { ax, ay, x, y, caixa: caixaEtq("AORTA", y) }; };
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = vivo(cam06(f), t, 0.0004), ent = mola(t, b.entra - 0.05, 0.6);
  const pu = pulso(t, b.pulsa, 0.5), ap = 1 + 0.22 * aortaFase(f) + 0.35 * sst(t, b.pulsa, b.pulsa + 0.25) + 0.25 * pu;
  const anel = sst(t, b.anel, b.anel + 0.2), encaixa = sua(t, b.anel, b.anel + 0.3);
  const eso: EsoP = { aperto: ap, dente: { y: YAP, k: 0.5 + 0.5 * encaixa }, manchas: [{ y: YAP, r: 0.006, cor: CE.coral, k: 0.4 + 0.3 * anel }] };
  const pil = pilNaParede(eso, PHI_FUNDO, YAP + 0.0015 * (1 - encaixa), 0.62);
  const etq = bat(t, b.texto, 16), e = etqAorta(f);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, YAP, -0.01]} area={0.06} near={0.002}>
      <group position={[0, -0.008 * (1 - ent), 0]}>
        <Esofago {...eso} k="s06" />
        <Aorta k="s06" de={0.12} pulso={aortaFase(f) + 1.2 * pu} brilho={0.3 * pu} />
        <AnelAperto a={anel * (0.75 + 0.25 * Math.cos((2 * PI * f) / 30))} k="s06" r={ESO.R + ESO.E * 0.2} />
        <Comprimido p={pil} rot={rotParede(PHI_FUNDO, TILT0)} t={t} k="s06" po={1} />
      </group>
    </Macro>
    {etq > 0.003 ? <Svg><line x1={e.x} y1={e.y + 42} x2={e.ax} y2={e.ay} stroke="#8E2A3A" strokeWidth={5} strokeLinecap="round" opacity={Math.min(1, etq * 1.5)} /><circle cx={e.ax} cy={e.ay} r={9 * etq} fill="#B84A5C" stroke="#FFFFFF" strokeWidth={3} /></Svg> : null}
    <EtiquetaTexto texto="AORTA" x={e.x} y={e.y} k={etq} tom="vinho" pulso={pu} />
    <Rotulo t={t} em={b.texto} texto="A MAIOR ARTÉRIA DO CORPO" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — O COMPRIMIDO DERRETE PARADO (macro extremo): bordas amolecendo, poros abrindo, pasta; nuvem de pó verde-ácido em
// volta; mancha úmida concentrada cresce sob ele. Dolly lento e lateral rente à parede.
// =====================================================================================================================
const ORB7a: Orb = { c: [0.0, YAP, -0.008], r: 0.075, yaw: graus(-16), el: graus(8), mm: 85 };
const ORB7b: Orb = { c: [0.001, YAP - 0.001, -0.008], r: 0.068, yaw: graus(12), el: graus(4), mm: 85 };
export const cam07 = (f: number) => mixOrb(ORB7a, ORB7b, sst(f, 702, 809));
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f), ent = mola(t, b.entra - 0.05, 0.6);
  const der = 0.85 * sst(t, b.amolece, b.amolece + 0.7), nuvem = sst(t, b.nuvem, b.nuvem + 0.4), umida = sst(t, b.mancha, b.mancha + 0.3);
  const eso: EsoP = { aperto: 1 + 0.22 * aortaFase(f), dente: { y: YAP, k: 1 }, manchas: [{ y: YAP, r: 0.0068, cor: CE.coral, k: 0.55 }, { y: YAP - 0.004, r: 0.003 + 0.0045 * umida, ry: 0.004 + 0.006 * umida, cor: CE.umida, k: 0.85 * umida }, { y: YAP, r: 0.005 + 0.008 * nuvem, cor: CE.acido, k: 0.45 * nuvem }] };
  const pil = pilNaParede(eso, PHI_FUNDO, YAP, 0.62);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, YAP, -0.01]} area={0.04} near={0.002}>
      <group position={[0, -0.006 * (1 - ent), 0]}>
        <Esofago {...eso} k="s07" />
        <Aorta k="s07" de={0.3} pulso={aortaFase(f)} />
        <Comprimido p={pil} rot={rotParede(PHI_FUNDO, TILT0)} derrete={der} t={t} k="s07" po={1 - 0.6 * der} />
        <Poeira t={t} c={[pil[0], pil[1], pil[2] + 0.0015]} raio={0.004 + 0.008 * nuvem} alto={0.008 + 0.012 * nuvem} n={110} a={0.15 + 0.85 * nuvem} giro={0.6 * nuvem} cor={CE.acido} k="s07n" />
        <Brilho p={[pil[0], pil[1] - 0.004, pil[2] + 0.001]} r={0.006 + 0.004 * umida} cor={CE.ceuL} a={0.25 * umida} k="s07u" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="DERRETE PARADO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — MUITOS REMÉDIOS SÃO ÁCIDOS: gotas verde-ácido escorrem do comprimido, tocam a mucosa e fazem bolhinhas; a parede
// embaixo passa de rosa-salmão para vermelho-coral (rampa de 12 quadros). T6 = push-in lento até o ponto de contato.
// =====================================================================================================================
const Y_CONT = YAP - 0.016;
const ORB8a: Orb = { c: [0.0, YAP - 0.006, -0.008], r: 0.1, yaw: graus(10), el: graus(6), mm: 75 };
const ORB8b: Orb = { c: [0.0005, Y_CONT, -0.009], r: 0.058, yaw: graus(4), el: graus(12), mm: 75 };
export const cam08 = (f: number) => mixOrb(ORB8a, ORB8b, kTrans("T6", f));
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = vivo(cam08(f), t, 0.0002), ent = mola(t, b.entra - 0.05, 0.6);
  const coral = lin(t, b.coral, b.coral + 12 / FPS), bol = sst(t, b.bolhas, b.bolhas + 0.15);
  const eso: EsoP = { aperto: 1 + 0.22 * aortaFase(f), dente: { y: YAP, k: 1 }, manchas: [{ y: YAP, r: 0.0068, cor: CE.coral, k: 0.6 }, { y: YAP, r: 0.011, cor: CE.acido, k: 0.3 }, { y: Y_CONT, r: 0.0055, ry: 0.008, cor: CE.coral, k: 0.25 * bol + 0.7 * coral }] };
  const pil = pilNaParede(eso, PHI_FUNDO, YAP, 0.62);
  const caminho = (dphi: number) => caminhoParede(eso, PHI_FUNDO + dphi, YAP - 0.005, Y_CONT - 0.012, 7, 0.0009, 0.02);
  const pontosB = (i: number) => pontoParede(eso, PHI_FUNDO + (hash(i, 3) - 0.5) * 0.55, Y_CONT + (hash(i, 5) - 0.5) * 0.01, 0.0004);
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, Y_CONT, -0.01]} area={0.04} near={0.002}>
      <group position={[0, -0.006 * (1 - ent), 0]}>
        <Esofago {...eso} k="s08" />
        <Aorta k="s08" de={0.3} pulso={aortaFase(f)} />
        <Comprimido p={pil} rot={rotParede(PHI_FUNDO, TILT0)} derrete={0.85} t={t} k="s08" po={0.4} />
        {t >= b.gotas ? <Gotas caminho={caminho(-0.08)} t={t} t0={b.gotas} nG={5} dt={0.22} dur={0.95} loop={1.1} r={0.0011} k="s08a" /> : null}
        {t >= b.gotas + 0.1 ? <Gotas caminho={caminho(0.1)} t={t} t0={b.gotas + 0.1} nG={4} dt={0.27} dur={1.05} loop={1.08} r={0.00095} k="s08b" /> : null}
        <Bolhas pontos={pontosB} t={t} t0={b.bolhas} n={46} r={0.00045} a={bol} k="s08" />
        <Brilho p={pontoParede(eso, PHI_FUNDO, Y_CONT, 0.001)} r={0.008} cor={CE.acido} a={0.3 * bol} k="s08c" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="MUITOS SÃO ÁCIDOS" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — CORRÓI A PAREDE (corte transversal em camadas): gotas verde-ácido concentradas num círculo pequeno sobre a mucosa;
// a camada de cima se desfaz em flocos e afunda, brilho coral nas bordas; o buraco afunda mais uma camada. T7 = guindaste
// descendo para dentro do corte, acompanhando o buraco.
// =====================================================================================================================
const ORB9a: Orb = { c: [0.0, -0.002, -0.006], r: 0.11, yaw: graus(-18), el: graus(38), mm: 60 };
const ORB9b: Orb = { c: [0.0, -0.006, -0.002], r: 0.07, yaw: graus(-8), el: graus(14), mm: 60 };
export const cam09 = (f: number) => mixOrb(ORB9a, ORB9b, kTrans("T7", f));
export const crat9 = (t: number): CrateraP => { const b = B.s09, p1 = sst(t, b.flocos, b.flocos + 0.4), p2 = mola(t, b.texto2, 0.5, 0.6); return { cx: 0, cz: 0, raio: 0.0062 + 0.0012 * p1 + 0.0008 * p2, prof: 0.0004 + 0.0034 * p1 + 0.0048 * c01(p2), borda: 0.4 * p1, brilho: 0.25 + 0.55 * p1 + 0.5 * pulso(t, b.pulsa, 0.5), acido: 0.9 }; };
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = vivo(cam09(f), t, 0.0003), ent = mola(t, b.entra - 0.05, 0.6);
  const c = crat9(t), junta = sua(t, b.texto, b.texto + 0.35), flocos = t >= b.flocos;
  return (<AbsoluteFill>
    <GabDesfocado cam={cam} t={t} />
    <Macro cam={cam} alvo={[0, -0.006, -0.01]} area={0.05} near={0.002}>
      <group position={[0, -0.006 * (1 - ent), 0]}>
        <Camadas c={c} k="s09" />
        <InstGotasCirculo t={t} junta={junta} c={c} />
        {flocos ? <Flocos t={t} t0={b.flocos} c={c} /> : null}
        <Brilho p={[0, 0.0008, -0.001]} r={0.013} cor={CE.coral} a={0.25 + 0.4 * pulso(t, b.pulsa, 0.5) + 0.2 * sst(t, b.flocos, b.flocos + 0.3)} k="s09b" />
      </group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="CONCENTRADO NUM PONTO" tom="coral" mostra={txt} ate={b.texto2} />
    <Rotulo t={t} em={b.texto2} texto="CORRÓI A PAREDE" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};
/** as gotas que se juntam num círculo pequeno (instâncias) */
const InstGotasCirculo: React.FC<{ t: number; junta: number; c: CrateraP }> = ({ t, junta, c }) => (<group>
  {Array.from({ length: 16 }, (_, i) => {
    const a0 = 2 * PI * hash(i, 3), r0 = 0.009 + 0.012 * hash(i, 5), a1 = (2 * PI * i) / 16, r1 = 0.0035 + 0.0008 * hash(i, 7);
    const x = mix(r0 * Math.cos(a0), r1 * Math.cos(a1 + 0.3 * t), junta), z = mix(-0.012 + r0 * 0.5 * Math.sin(a0), r1 * Math.sin(a1 + 0.3 * t) * 0.9 - 0.0015, junta);
    const y = alturaCamadas(c, x, z) + 0.0007 + 0.00015 * Math.sin(t * 9 + i);
    return <mesh key={i} position={[x, y, Math.min(-0.0004, z)]} scale={[0.0009, 0.0006, 0.0009]}><sphereGeometry args={[1, 14, 10]} /><meshPhysicalMaterial color={CE.acido} emissive={CE.acido} emissiveIntensity={0.55} roughness={0.06} clearcoat={1} transparent opacity={0.9} /></mesh>;
  })}
</group>);
/** flocos da camada de cima que se soltam e afundam no buraco */
const Flocos: React.FC<{ t: number; t0: number; c: CrateraP }> = ({ t, t0, c }) => (<group>
  {Array.from({ length: 22 }, (_, i) => {
    const u = c01((t - t0 - 0.03 * i) / 0.9); if (u <= 0) return null;
    const a = 2 * PI * hash(i, 11), r = c.raio * (0.4 + 0.6 * hash(i, 13)), x = r * Math.cos(a), z = Math.min(-0.0005, -Math.abs(r * Math.sin(a)));
    const y = alturaCamadas(c, x, z) + 0.002 * Math.sin(PI * u) - 0.0025 * u * u, s = 0.0008 * (1 - u) ** 0.6 * (0.6 + 0.8 * hash(i, 17));
    return <mesh key={i} position={[x, y, z]} rotation={[3 * u * hash(i, 19), 2 * u, 0]} scale={[s, s * 0.25, s]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={mix(0, 1, hash(i, 23)) > 0.5 ? CE.mucosa : CE.coral} roughness={0.5} /></mesh>;
  })}
</group>);
