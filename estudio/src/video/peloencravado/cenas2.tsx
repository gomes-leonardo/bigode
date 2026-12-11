// Cenas S09–S15 do Short "pelo encravado" (60 fps): a pinça arranca (cone de pele coral), a inflamação, o jeito certo
// (instrumento fino guia a ponta, menta), o pelo reto, a pele curada, o Palito com a lupa e o push-in final que converge
// no quadro 0 (loop). As capas 2 e 3 são quadros congelados destas cenas sem o rótulo.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, mix } from "../../kit/banho/base";
import { Banheiro, BlocoPele, CP, Caroco, CenaPele, Circulo3D, Foliculo, Halo3D, Instrumento, Lupa, OndasCalor, PER, Pelo, Pinca, Seta3D, caminhoPelo, type Relevo, type Tinta } from "../../kit/pele/base";
import { Rotulos } from "./desenho";
import { ATENTO, DESCONFIA, LEVANTA, POSE_RASPA, PalSentado, avanca, bat, camMM, esf, lin, mixCamM, mixE, mola, noPalito, pulso, sst, sua, tr, useP, vivo } from "./comum";
import { ALVO0, CAB_B, CAM0, CAROCO_REL, CanelaCaroco, DWB, ESC_B, FUNDO_B, Fundo, GanchoCena, LD_ENC, Macro, PROF, RH, XR, XT, YR, Y_TXT, ZP, peloAnzol, type PropsCena } from "./cenas";
import { B, DURACAO, FPS, kTrans } from "./tempo";

const PI = Math.PI;
const TOPO_ARCO = YR + 0.24 + RH; // y do alto do arco do pelo encravado (0,175)

// =====================================================================================================================
// S09 — ARRANCAR (macro, zoom-punch no corte): a pinça desce e fecha no arco; puxa: a pele sobe em CONE coral presa à
// ponta; o pelo sai inteiro para cima (atravessa a borda) e a pele se solta com uma ondulação. T5 = recuo com inclinação.
// =====================================================================================================================
export const CAM9a: Cam = camMM(esf([0.0, 0.07, 0], 0.95, 0, (6 * PI) / 180), [0.0, 0.07, 0], 85);
export const CAM9b: Cam = camMM(esf([0.0, 0.1, 0], 1.38, 0.06, (18 * PI) / 180), [0.0, 0.1, 0], 85);
export const cam09 = (f: number) => mixCamM(CAM9a, CAM9b, kTrans("T5", f));
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = vivo(cam09(f), t, 0.0015);
  const desce = mola(t, 13.8, 0.6), fecha = sst(t, b.texto - 0.15, b.texto + 0.1), d = 0.035 * sua(t, b.puxa, b.sai), sai = sua(t, b.sai, b.sai + 0.4), lift = 0.7 * sai;
  const ponta = -0.045 + d + lift, cone = Math.max(0, 0.85 * d * (1 - c01((ponta + 0.005) / 0.03))) * (1 - sai);
  const onda = t > b.sai ? 0.006 * Math.sin((2 * PI * (t - b.sai)) / 0.25) * Math.exp(-(t - b.sai) * 5) : 0;
  const irrita = 0.25 + 0.5 * sua(t, b.puxa, b.sai + 0.3);
  const relevo: Relevo[] = [{ x: XT, z: 0, r: 0.02, rz: 0.025, h: cone + onda }, { x: XT, z: 0, r: 0.05, rz: 0.05, h: 0.01 }];
  const tintas: Tinta[] = [{ x: XT, z: 0, r: 0.05 + 0.03 * irrita, cor: CP.coral, k: 0.25 + 0.5 * irrita }];
  const yPinca = TOPO_ARCO + 0.014 + d + lift + 0.32 * (1 - desce);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} relevo={relevo} tintas={tintas} chave="s09" />
      <Foliculo x={XR} y0={YR - 0.01} k="s09" brilho={0.2} />
      <group position={[0, d + lift, 0]}><Pelo pts={peloAnzol(LD_ENC)} chave="s09" /></group>
      <Pinca p={[0, yPinca, ZP + 0.01]} s={0.5} abre={mix(0.8, 0.12, fecha)} />
      <Caroco p={[XT, -0.03, 0.0]} r={0.03 + 0.01 * irrita} h={0.62} cor={0.5 + 0.4 * irrita} pulso={pulso(t, b.sai, 0.4)} k="s09" />
      <Halo3D p={[XT, 0.01 + cone, 0.02]} r={0.035} cor={CP.coral} a={0.4 + 0.5 * irrita} k="cone9" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "ARRANCAR IRRITA", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — O CAROÇO PIORA: o folículo vazio, a pele coral, o caroço redondo incha 20% e pulsa (período de 53 quadros); as
// ondas de calor coral sobem do caroço uma a cada 6 quadros
// =====================================================================================================================
export const CAM10: Cam = camMM(esf([0.03, 0.03, 0], 1.05, -0.05, (10 * PI) / 180), [0.03, 0.03, 0], 85);
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(10), b = B.s10, cam = vivo(avanca(CAM10, 0.08 * sua(t, 15.6, 17.85)), t, 0.0015);
  const incha = bat(t, b.incha, 18), pul = 0.5 - 0.5 * Math.cos((2 * PI * (t - 15.6)) / PER.p53), forte = 1 + 0.6 * pulso(t, b.pulsa, 0.45);
  const r = 0.045 * (1 + 0.2 * incha) * (1 + 0.04 * pul * forte);
  const relevo: Relevo[] = [{ x: XT - 0.02, z: 0, r: 0.07, rz: 0.06, h: 0.022 + 0.01 * incha + 0.002 * pul }];
  const tintas: Tinta[] = [{ x: XT - 0.02, z: 0, r: 0.11 + 0.02 * incha, cor: CP.coral, k: 0.75 }];
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} relevo={relevo} tintas={tintas} brilho={0.4 + 0.3 * pul} chave="s10" />
      <Foliculo x={XR} y0={YR - 0.01} k="s10" brilho={0} />
      <Caroco p={[XT - 0.02, -0.035, 0.0]} r={r} h={0.65} cor={0.75 + 0.25 * pul} pulso={pul * forte} k="s10" />
      <OndasCalor p={[XT - 0.02, 0.04, 0.01]} t={t} t0={b.ondas} n={6} stagger={0.1} vida={1.1} r0={0.015} r1={0.075} sobe={0.1} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "O CAROÇO PIORA", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — GUIE A PONTA (o alívio): o pelo encravado de novo; o instrumento fino entra pela esquerda, encosta debaixo da ponta e
// a levanta para fora da pele (24 quadros); menta. T6 = dolly lateral acompanhando o instrumento.
// =====================================================================================================================
export const CAM11a: Cam = camMM(esf([-0.16, 0.04, 0], 0.98, -0.12, (8 * PI) / 180), [-0.16, 0.04, 0], 85);
export const CAM11b: Cam = camMM(esf([0.04, 0.04, 0], 0.98, 0.06, (8 * PI) / 180), [0.04, 0.04, 0], 85);
export const cam11 = (f: number) => mixCamM(CAM11a, CAM11b, kTrans("T6", f));
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = vivo(cam11(f), t, 0.0015);
  const chega = sua(t, 17.85, b.encosta), sobe = sua(t, b.sobe, b.sobe + 0.4), alivio = sua(t, b.sobe, b.sobe + 1.0);
  const Ld = mix(LD_ENC, 0.062, sobe), th = PI * (1 - 0.12 * sobe);
  const pts = peloAnzol(Ld, th), pontaP = pts[pts.length - 1];
  const pInst: Vec3 = [mix(-0.62, pontaP[0] - 0.012, chega), mix(0.012, pontaP[1] - 0.004, sobe) + 0.0, ZP + 0.012];
  const relevo: Relevo[] = [{ x: XT, z: 0, r: 0.045, rz: 0.05, h: 0.012 * (1 - alivio) }];
  const tintas: Tinta[] = [{ x: XT, z: 0, r: 0.06, cor: CP.coralL, k: 0.45 * (1 - alivio) }];
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.6} d={0.7} prof={PROF} relevo={relevo} tintas={tintas} chave="s11" />
      <Foliculo x={XR} y0={YR - 0.01} k="s11" brilho={0.2} />
      <Pelo pts={pts} chave="s11" />
      <Instrumento p={pInst} brilho={0.4 + 0.6 * sobe} />
      <Halo3D p={[pontaP[0], pontaP[1], 0.02]} r={0.03} cor={CP.menta} a={0.9 * pulso(t, b.sobe + 0.3, 0.6) + 0.25 * sobe} k="menta11" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "GUIE A PONTA", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — DIREÇÃO CERTA: o pelo reto apontando para fora; a seta menta ao lado; a pele clareia de rosa para pêssego e o pelo
// cresce 10%
// =====================================================================================================================
export const CAM12: Cam = camMM(esf([XR + 0.03, 0.04, 0], 1.0, 0.1, (10 * PI) / 180), [XR + 0.03, 0.04, 0], 85);
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(12), b = B.s12, cam = vivo(avanca(CAM12, 0.07 * sua(t, 19.5, 21.25)), t, 0.0015);
  const seta = bat(t, b.seta, 16), cresce = sua(t, b.cresce, b.cresce + 0.35), clareia = sua(t, b.cresce, b.cresce + 0.35);
  const L1 = 0.26 * (1 + 0.1 * cresce) + 0.006 * lin(t, 19.5, 21.25);
  const tintas: Tinta[] = [{ x: XR + 0.02, z: 0, r: 0.12, cor: CP.dermeL, k: 0.55 * (1 - clareia) }];
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} tintas={tintas} chave="s12" />
      <Foliculo x={XR} y0={YR - 0.01} k="s12" brilho={0.25 + 0.25 * cresce} />
      <Pelo pts={caminhoPelo({ raiz: [XR, YR, ZP], L1, inclina: 0.06 })} chave="s12" />
      <Seta3D de={[XR + 0.05, 0.015, ZP + 0.02]} dir={[0.06, 1, 0]} L={0.12} cor={CP.menta} k={seta} r={0.006} chave="s12" />
      <Halo3D p={[XR + 0.012, YR + L1, 0.02]} r={0.022} cor={CP.menta} a={0.5 * seta} k="pontaS12" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "DIREÇÃO CERTA", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — CRESCER DIREITO: corte transversal com o pelo reto; o coral some da pele em 16 quadros; T7 = órbita de 30° subindo
// até a superfície curada
// =====================================================================================================================
const C13: Vec3 = [XR + 0.04, 0.02, -0.04];
export const cam13 = (f: number): Cam => { const k = kTrans("T7", f); return camMM(esf(C13, 1.12, (0.08 - 0.12 * k), ((8 + 30 * k) * PI) / 180), C13, 85); };
export const S13: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(13), b = B.s13, cam = vivo(cam13(f), t, 0.0015);
  const cura = bat(t, b.cura, 16);
  const tintas: Tinta[] = [{ x: XR + 0.03, z: -0.02, r: 0.1, cor: CP.coralL, k: 0.5 * (1 - cura) }, { x: XR + 0.03, z: -0.05, r: 0.2, cor: CP.pessegoL, k: 0.35 * cura }];
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} tintas={tintas} brilho={0} chave="s13" />
      <Foliculo x={XR} y0={YR - 0.01} k="s13" brilho={0.25} />
      <Pelo pts={caminhoPelo({ raiz: [XR, YR, ZP], L1: 0.29, inclina: 0.06 })} chave="s13" />
      <Halo3D p={[XR + 0.03, 0.01, -0.02]} r={0.16} cor={CP.perola} a={0.4 * pulso(t, b.cura, 0.6)} k="cura13" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "CRESCER DIREITO", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — TEM ALGUM? (banheiro, 35 mm): o Palito sentado; a lupa entra pela direita deslizando até a mão dele, sobre a
// canela; o círculo manteiga pulsa no caroço; as sobrancelhas sobem e a câmera sobe 10 cm
// =====================================================================================================================
export const C14: Cam = camMM([0.12, 0.88, 1.3], [-0.0, 0.3, 0.0], 35);
export const cam14 = (t: number): Cam => { const c = avanca(C14, 0.04 * sua(t, 22.9, 24.65)), k = sua(t, B.s14.sobe, B.s14.sobe + 0.4); return { ...c, pos: [c.pos[0], c.pos[1] + 0.1 * k, c.pos[2]] }; };
const R_LUPA = 0.075, GIRO_LUPA = PI;
/** a mão que segura a lupa: o fim do cabo (o cabo aponta para cima-esquerda com giro π) */
const maoLupa = (rel: [number, number]): [number, number] => [rel[0] - (1.33 * R_LUPA) / DWB, rel[1] - (1.78 * R_LUPA) / DWB];
export const S14: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(14), b = B.s14, cam = vivo(cam14(t), t, 0.002);
  const entra = bat(t, b.lupa - 0.45, 30), circ = bat(t, b.lupa, 16), pul = (0.5 - 0.5 * Math.cos((2 * PI * (t - b.lupa)) / PER.p53)) * c01((t - b.lupa) * 3);
  const relL: [number, number] = [CAROCO_REL[0] + 3.2 * (1 - entra), CAROCO_REL[1] - 0.15 * (1 - entra)];
  const pLupa = noPalito(cam, CAB_B, relL, DWB, -0.05), pCar = noPalito(cam, CAB_B, CAROCO_REL, DWB, -0.01);
  const pega = sst(t, b.lupa - 0.2, b.lupa + 0.1), alvoD: [number, number] = [mix(0.3, maoLupa(relL)[0], pega), mix(0.98, maoLupa(relL)[1], pega)];
  return (<AbsoluteFill style={{ backgroundColor: FUNDO_B }}>
    <CenaPele cam={cam} alvo={[0.0, 0.3, 0.1]} area={1.2} chave={0.9} amb={0.95} rim={0.9} near={0.02} far={30}>
      <group scale={ESC_B}><Banheiro /></group>
      <CanelaCaroco cam={cam} k="14" inflama={0.45} />
      <Circulo3D p={pCar} R={0.045} r={0.09} k={circ} cam={cam} pulso={pul} chave="c14" />
      <Lupa p={pLupa} R={R_LUPA} cam={cam} giro={GIRO_LUPA} />
    </CenaPele>
    <PalSentado cam={cam} cab={CAB_B} dw={DWB} pose={POSE_RASPA} expr={mixE(mixE(ATENTO, DESCONFIA, tr(t, b.texto, 14)), LEVANTA, tr(t, b.sobe, 16))} alvoD={alvoD} t={t} semente={8} minAlt={420} inteiro nome="S14" sombra={0.3} />
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "TEM ALGUM?", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — O LOOP: a superfície da pele de cima; T8 = push-in que chega EXATAMENTE em CAM0 no quadro 1589; o pelo se curva
// devagar e o brilho coral volta (fases em τ = f − 1589); o texto-gancho volta cheio (Video.tsx)
// =====================================================================================================================
export const CAM15a: Cam = camMM(esf(ALVO0, 2.25, 0, (28 * PI) / 180), ALVO0, 85);
export const cam15 = (f: number): Cam => { const k = kTrans("T8", f, DURACAO - 1), c = mixCamM(CAM15a, CAM0, k); return vivo(c, f / FPS, 0.002 * (1 - k)); };
export const S15: React.FC<PropsCena> = () => {
  const { f, t } = useP(15), b = B.s15;
  const curva = sua(t, b.curva - 0.1, b.curva + 0.7), coralK = sua(t, b.curva, b.curva + 0.5);
  return <GanchoCena f={f} cam={f >= DURACAO - 1 ? CAM0 : cam15(f)} tau={f - (DURACAO - 1)} estado0 curva={curva} coralK={coralK} />;
};
