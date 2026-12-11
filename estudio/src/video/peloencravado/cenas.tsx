// Cenas S01–S08 do Short "pelo encravado" (60 fps) + o GANCHO do loop (a S15 termina na mesma cena do quadro 0, com a
// câmera chegando exatamente em CAM0 no quadro 1589 e as fases periódicas em τ = f − 1589 → o último quadro É o quadro 0).
// Tudo que não é o Palito é Three.js (kit pele); o Palito é recorte 2D sentado na borda da banheira, com o barbeador, a
// pinça, o caroço e a lupa presos ao desenho (noPalito, recalculado a cada quadro pela câmera do quadro).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, mix, quatCam } from "../../kit/banho/base";
import { BANHO, Banheiro, Barbeador, BlocoPele, CP, Cachos, CanelaMacro, Caroco, CenaPele, Circulo3D, Foliculo, Halo3D, Lamina, PER, PedacoPelo, Pelo, Pinca, SetaArco, caminhoPelo, cil, matE, acende, type Relevo, type Tinta } from "../../kit/pele/base";
import { Rotulos } from "./desenho";
import { ATENTO, FundoAzulejo, LEVANTA, POSE_RASPA, PalSentado, avanca, bat, camMM, canela, esf, lin, mixCamM, mixE, mola, noPalito, pulso, sst, sua, tr, useP, vivo } from "./comum";
import { B, FPS, kTrans } from "./tempo";

const PI = Math.PI;
export const Y_TXT = 340;
export type PropsCena = { txt?: boolean };

// ---------- o mundo macro: bloco de pele (topo em y = 0, corte transversal na frente em z = 0); folículo e pelo no plano do corte ----------
export const XR = -0.075, YR = -0.14, ZP = 0.004, RH = 0.075, L1H = 0.24, XT = XR + 2 * RH, LD_ENC = 0.145, PROF = 0.7;
/** o pelo-anzol: sobe da raiz L1, curva th (π = virado para baixo) e desce Ld (0,10 = a ponta encosta na pele; > 0,10 = afunda) */
export const peloAnzol = (Ld = 0.1, th = PI, L1 = L1H, R = RH) => caminhoPelo({ raiz: [XR, YR, ZP], L1, R, th, Ld });
/** brilho coral do ponto de contato: período de 53 quadros (divide 1590) em τ */
export const brilhoContato = (tau: number) => 0.84 + 0.16 * Math.cos((2 * PI * tau) / 53);
/** fundo de azulejo desfocado com paralaxe pela câmera */
export const Fundo: React.FC<{ cam: Cam; extra?: number; borra?: number; luz?: number }> = ({ cam, extra = 0, borra = 22, luz = 1 }) => (
  <FundoAzulejo dx={-cam.pos[0] * 380 + extra} dy={cam.pos[1] * 160} z={1.05} borra={borra} luz={luz} />
);
/** a luz macro de sempre (mesmos parâmetros em todos os macros, então nada muda de luz no corte) */
export const Macro: React.FC<{ cam: Cam; alvo?: Vec3; children: React.ReactNode; near?: number }> = ({ cam, alvo = [0, 0, 0], children, near = 0.02 }) => (
  <CenaPele cam={cam} alvo={alvo} area={0.5} chave={0.95} amb={0.9} rim={1} near={near} far={20}>{children}</CenaPele>
);

// =====================================================================================================================
// O GANCHO (S01 e fim da S15): close macro (85 mm) do bloco de pele em corte; o pelo sai do folículo, curva e a ponta
// afiada toca a pele de volta, com o brilho coral pulsando no contato. Fundo: azulejo azul-petróleo desfocado.
// =====================================================================================================================
export const ALVO0: Vec3 = [0.0, 0.055, 0];
/** a câmera do quadro 0 (85 mm): o pelo com ~950 px de altura, centro em y ≈ 1070 */
export const CAM0: Cam = camMM(esf(ALVO0, 1.57, 0, (8 * PI) / 180), ALVO0, 85);
/** push-in contínuo 1,00 → 1,05 da S01 (dolly para o alvo, 5% de escala) */
const camS01 = (f: number) => avanca(CAM0, 0.048 * sua(f / FPS, 0, 101 / FPS));
type GP = { f: number; cam?: Cam; tau?: number; estado0?: boolean; curva?: number; coralK?: number };
export const GanchoCena: React.FC<GP> = ({ f, cam: camE, tau: tau0, estado0 = false, curva = 1, coralK = 1 }) => {
  const t = f / FPS, b = B.s01, tau = tau0 ?? f;
  const desce = estado0 ? 0 : bat(t, b.desce, 18), cresce = estado0 ? 0 : bat(t, b.cresce, 14), seg = estado0 ? 0 : bat(t, b.segundo, 24);
  const luz = estado0 || t < b.cresce ? -1 : lin(t, b.cresce, b.cresce + 0.55);
  const cam = camE ?? camS01(f), Ld = (0.1 + 0.006 * desce) * c01((curva - 0.6) / 0.4), th = PI * curva;
  const brilho = coralK * (1 + 0.1 * cresce) * brilhoContato(tau);
  const relevo: Relevo[] = [{ x: XT, z: 0, r: 0.024, rz: 0.03, h: -(0.003 + 0.006 * desce) * coralK }];
  const tintas: Tinta[] = [{ x: XT, z: 0, r: 0.035, cor: CP.coralL, k: 0.55 * coralK }];
  return (<AbsoluteFill>
    <Fundo cam={cam} extra={40 * seg} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} relevo={relevo} tintas={tintas} chave="g" />
      <Foliculo x={XR} y0={YR - 0.01} k="g" brilho={0.25} />
      <Pelo pts={peloAnzol(Ld, th)} chave="g" luz={luz} brilho={0.15 * coralK} />
      {seg > 0.002 ? <Pelo pts={caminhoPelo({ raiz: [0.0, -0.06, ZP], L1: 0.115 })} r={0.0035} bisel={false} ate={seg} chave="g2" /> : null}
      <Halo3D p={[XT, 0.002, 0.02]} r={0.034 * brilho} cor={CP.coral} a={0.85 * coralK} k="contato" />
      <Halo3D p={[XT, 0.002, 0.021]} r={0.012 * brilho} cor="#FFFFFF" a={0.5 * coralK} k="contatoN" />
    </Macro>
  </AbsoluteFill>);
};
export const S01: React.FC<PropsCena> = () => { const { f } = useP(1); return <GanchoCena f={f} />; };

// =====================================================================================================================
// S02 — o BANHEIRO DE MAQUETE (35 mm): o Palito sentado na borda da banheira, perna esticada, raspando a canela. T1 =
// guindaste de ~0,8 m + órbita de 35° descendo até o macro do barbeador deslizando na pele da canela (cachos caindo).
// =====================================================================================================================
/** banheiro de maquete na metade da escala do kit; cabeça do Palito com 0,25 m */
export const ESC_B = 0.5, DWB = 0.25;
export const CAB_B: Vec3 = [-0.12, ESC_B * BANHO.aro + 0.02 + 1.2 * DWB, 0.015];
/** o fundo do banheiro (atrás do canvas, caso a câmera veja além das paredes) */
export const FUNDO_B = CP.petroleoF;
const CAN = { p: [0.45, 0.075, 0.9] as Vec3, R: 0.075, L: 1.0 };
const contatoCanela = (x: number): Vec3 => [x, CAN.p[1] + CAN.R, CAN.p[2]];
const Q1 = contatoCanela(0.35);
export const C0_S02: Cam = camMM([0.185, 1.0, 1.32], [0.105, 0.3, 0.0], 35);
export const C1_S02: Cam = camMM(esf(Q1, 0.32, (-35 * PI) / 180, (18 * PI) / 180), Q1, 35);
export const cam02 = (f: number): Cam => mixCamM(C0_S02, C1_S02, kTrans("T1", f));
/** o barbeador grande na canela macro: cabeça em `c`, cabo subindo para trás (−x), a barra da cabeça atravessada (ao longo de z) */
const qBarb = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), PI + 0.6435).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), PI / 2));
const BarbMacro: React.FC<{ c: Vec3; s: number }> = ({ c, s }) => {
  const v = new THREE.Vector3(0, 0.215 * s, 0).applyQuaternion(qBarb);
  return <group position={[c[0] - v.x, c[1] + 0.016 - v.y, c[2] - v.z]} quaternion={qBarb}><Barbeador p={[0, 0, 0]} s={s} /></group>;
};
/** o barbeador pequeno na mão do Palito: cabo na mão, cabeça para baixo-direita (rotZ π + 0,3 na tela) */
const BarbMao: React.FC<{ cam: Cam; mao: Vec3 }> = ({ cam, mao }) => (
  <group position={mao} quaternion={quatCam(cam).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), PI + 0.3))}><Barbeador p={[0, 0, 0]} s={0.32} /></group>
);
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = vivo(cam02(f), t, 0.002);
  const varre = lin(t, b.entra - 0.1, b.entra + 0.9);
  const u = 0.25 + 0.35 * (0.5 - 0.5 * Math.cos((2 * PI * (t - 1.7)) / 1.1)), cu = canela(u);
  const maoRel: [number, number] = [cu[0] - 0.08, cu[1] - 0.29], mao = noPalito(cam, CAB_B, maoRel, DWB, -0.01);
  const xL = 0.27 + 0.16 * sst(t, b.lamina, b.lamina + 0.8), cL = contatoCanela(xL);
  return (<AbsoluteFill style={{ backgroundColor: FUNDO_B }}>
    <CenaPele cam={cam} alvo={[0.1, 0.3, 0.3]} area={1.2} chave={0.9} amb={0.95} rim={0.9} near={0.02} far={30}>
      <group scale={ESC_B}><Banheiro varre={varre} /></group>
      <BarbMao cam={cam} mao={mao} />
      <CanelaMacro p={CAN.p} R={CAN.R} L={CAN.L} xCorte={xL - CAN.p[0] - 0.03} />
      <BarbMacro c={cL} s={0.75} />
      <Cachos o={[cL[0] - 0.03, cL[1] + 0.01, cL[2] + 0.02]} t={t} t0={b.lamina} n={26} esc={1.2} chao={-0.01} />
    </CenaPele>
    <PalSentado cam={cam} cab={CAB_B} dw={DWB} pose={POSE_RASPA} expr={ATENTO} alvoD={maoRel} t={t} semente={2} minAlt={f < 114 ? 420 : 0} inteiro={f < 114} nome="S02" sombra={0.3} />
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "VOCÊ RASPA", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — a LÂMINA corta na DIAGONAL (100 mm, de lado): um pelo em pé na pele lisa; a lâmina de vidro azul-céu entra pela
// esquerda deslizando ao longo do próprio fio (45°), corta o pelo, o pedaço de cima sai girando; a linha manteiga marca o
// ângulo do corte; a lâmina sai pela direita
// =====================================================================================================================
const X3 = 0.0, Z3 = -0.22, HC = 0.075, TOPO3 = 0.18;
export const CAM3: Cam = camMM(esf([0.0, 0.07, Z3], 1.25, 0.12, (9 * PI) / 180), [0.0, 0.07, Z3], 100);
const E45 = new THREE.Vector3(Math.SQRT1_2, -Math.SQRT1_2, 0);
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(3), b = B.s03, cam = vivo(avanca(CAM3, 0.04 * sua(t, 3.25, 4.8)), t, 0.002);
  const s = mix(-0.75, -0.32, mola(t, b.entra, 0.55)) + 0.7 * sst(t, b.corta - 0.1, b.corta + 0.25) + 0.7 * sst(t, b.sai, b.sai + 0.32);
  const pB: Vec3 = [X3 + E45.x * s, HC + E45.y * s, Z3 + 0.016];
  const cortado = t >= b.corta, v = c01(t - b.corta);
  const pts = caminhoPelo({ raiz: [X3, -0.02, Z3], L1: cortado ? HC + 0.02 : TOPO3 + 0.02 });
  const linha = bat(t, b.linha, 14), brilha = pulso(t, b.sai + 0.05, 0.45), L = TOPO3 - HC;
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam} alvo={[0, 0, Z3]}>
      <BlocoPele w={1.6} d={0.7} prof={PROF} tintas={brilha > 0.01 ? [{ x: X3, z: Z3, r: 0.25, cor: CP.pessegoL, k: 0.5 * brilha }] : []} chave="s03" />
      <Pelo pts={pts} chave="s03" bisel={cortado} />
      {cortado && v < 1 ? <PedacoPelo p={[X3 + 0.3 * v + 0.15 * v * v, HC + L / 2 + 0.004 + 0.2 * v - 0.35 * v * v, Z3 + 0.04 * v]} L={L} rot={[0.5 * v, 0, -6 * v]} /> : null}
      <Lamina p={pB} rot={[-0.22, 0, -PI / 4]} brilho={pulso(t, b.corta - 0.05, 0.3)} />
      {linha > 0.002 ? <mesh position={[X3, HC, Z3 + 0.012]} rotation={[0, 0, PI / 4]} scale={[1, linha, 1]} geometry={cil(0.0022, 0.0022, 0.09, 10)} material={acende(matE("linhaM", CP.mant, { roughness: 0.3 }), 1.0, CP.mant)} /> : null}
      <Halo3D p={[X3, 0.0, Z3 + 0.1]} r={0.25} cor={CP.perola} a={0.35 * brilha} k="s03brilho" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.corta, "CORTE NA DIAGONAL", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — a PONTA AFIADA (macro extremo): o pelo cortado em bisel; T2 = dolly ao longo do corpo do pelo até a ponta (o fundo
// desfoca mais); o círculo manteiga se desenha em volta da ponta e ela pulsa em coral leve
// =====================================================================================================================
const X4 = 0.0, Z4 = -0.2, H4 = 0.09;
const PONTA4: Vec3 = [X4 + 0.003, H4 - 0.012, Z4];
export const CAM4a: Cam = camMM([0.12, 0.05, Z4 + 0.5], [X4, 0.035, Z4], 100);
export const CAM4b: Cam = camMM([PONTA4[0] + 0.035, PONTA4[1] + 0.024, Z4 + 0.11], PONTA4, 100);
export const cam04 = (f: number) => mixCamM(CAM4a, CAM4b, kTrans("T2", f));
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = vivo(cam04(f), t, 0.0012), k = kTrans("T2", f);
  const circ = bat(t, b.circulo, 16), pul = (0.5 - 0.5 * Math.cos((2 * PI * (t - b.circulo)) / PER.p53)) * c01((t - b.circulo) * 3);
  const pts = caminhoPelo({ raiz: [X4, -0.03, Z4], L1: H4 + 0.03 });
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={22 + 22 * k} />
    <Macro cam={cam} alvo={[0, 0.03, Z4]} near={0.004}>
      <BlocoPele w={1.2} d={0.6} prof={PROF} chave="s04" />
      <Pelo pts={pts} chave="s04" brilho={0.8 * pul} />
      <Halo3D p={[PONTA4[0], H4 - 0.004, Z4 + 0.01]} r={0.012} cor={CP.coral} a={0.6 * pul} k="ponta4" />
      <Circulo3D p={[PONTA4[0], H4 - 0.006, Z4]} R={0.0065} r={0.06} k={circ} cam={cam} pulso={pul} chave="c4" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "PONTA AFIADA", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — o MERGULHO: T3 = da superfície (de cima) até o corte transversal; o folículo de vidro com a raiz escura; o pelo
// cresce devagar pelo tubo
// =====================================================================================================================
const C5: Vec3 = [XR + 0.02, -0.02, -0.02];
export const CAM5a: Cam = camMM(esf([XR + 0.02, 0.0, -0.06], 0.95, 0.05, (44 * PI) / 180), [XR + 0.02, 0.0, -0.06], 70);
export const CAM5b: Cam = camMM(esf(C5, 0.82, 0.02, (12 * PI) / 180), C5, 70);
export const cam05 = (f: number) => mixCamM(CAM5a, CAM5b, kTrans("T3", f));
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = vivo(cam05(f), t, 0.0015);
  const raiz = 0.25 + pulso(t, b.raiz, 0.7), sobe = sua(t, b.raiz, b.raiz + 0.8);
  const L1 = 0.155 + 0.03 * sobe + 0.012 * lin(t, 6.4, 8.15);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} chave="s05" />
      <Foliculo x={XR} y0={YR - 0.01} k="s05" brilho={raiz} />
      <Pelo pts={caminhoPelo({ raiz: [XR, YR, ZP], L1 })} chave="s05" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "O PELO CRESCE", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — O PELO CURVA: o pelo sai do folículo, cresce e curva como anzol; T4 = órbita de 40° (4° de deriva antes + 36° na
// janela) em volta do pelo; a ponta aponta para a pele; seta coral curta no arco da curva
// =====================================================================================================================
const C6: Vec3 = [0.0, 0.03, 0];
export const cam06 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T4", f), yaw = ((-20 + 4 * lin(t, 8.1, 9.8) + 36 * k) * PI) / 180;
  return camMM(esf(C6, 1.35, yaw, ((10 + 6 * k) * PI) / 180), C6, 85);
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = vivo(cam06(f), t, 0.0015);
  const L1 = 0.2 + 0.04 * sua(t, 8.1, 8.9), cresce = sua(t, 8.1, 9.2), curva = sua(t, b.curva - 0.35, b.curva + 0.3);
  const th = mix(0.2, 0.62 * PI, cresce) + 0.38 * PI * curva, Ld = 0.075 * curva, seta = bat(t, b.seta, 14);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} chave="s06" />
      <Foliculo x={XR} y0={YR - 0.01} k="s06" brilho={0.25} />
      <Pelo pts={peloAnzol(Ld, th, L1)} chave="s06" />
      <SetaArco c={[XR + RH, YR + L1, ZP + 0.012]} R={RH + 0.035} a0={PI * 0.92} a1={PI * 0.3} k={seta} cor={CP.coral} r={0.0055} chave="s06" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "ELE CURVA", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — O PELO FURA A PELE DE VOLTA (o plano mais caprichado): a ponta encosta, a pele afunda em covinha, a ponta fura e
// entra; o pelo fica em arco dentro da pele; brilho coral na entrada; o caroço rosa incha em volta
// =====================================================================================================================
export const CAM7: Cam = camMM(esf([0.02, 0.035, 0], 1.3, -0.08, (9 * PI) / 180), [0.02, 0.035, 0], 85);
export const estadoS07 = (t: number) => {
  const b = B.s07, toca = sua(t, 9.8, b.toca + 0.1), aperta = sst(t, b.toca, b.fura), fura = sua(t, b.fura, b.fura + 0.4), solta = sst(t, b.fura, b.fura + 0.2);
  const Ld = mix(0.085, 0.1, toca) + 0.008 * aperta * (1 - solta) + 0.045 * fura;
  const brilhoK = bat(t, b.brilho, 14), car = bat(t, b.brilho, 24) * (1 + 0.15 * bat(t, b.caroco, 18)), pul = 0.5 + 0.5 * Math.cos((2 * PI * (t - b.brilho)) / PER.p53);
  return { toca, aperta, fura, solta, Ld, brilhoK, car, pul };
};
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(7), b = B.s07, cam = vivo(avanca(CAM7, 0.07 * sua(t, 9.8, 11.95)), t, 0.0015);
  const { toca, aperta, fura, solta, Ld, brilhoK, car, pul } = estadoS07(t);
  const relevo: Relevo[] = [{ x: XT, z: 0, r: 0.022, rz: 0.03, h: -0.016 * aperta * (1 - solta) - 0.003 * toca + 0.002 * solta }, { x: XT, z: 0, r: 0.05, rz: 0.05, h: 0.016 * car }];
  const tintas: Tinta[] = [{ x: XT, z: 0, r: 0.04 + 0.05 * car, cor: CP.coralL, k: 0.35 + 0.4 * c01(car) + 0.2 * aperta }];
  const entrada = 0.4 + 0.6 * brilhoK * pul + 0.5 * pulso(t, b.fura, 0.3);
  return (<AbsoluteFill>
    <Fundo cam={cam} />
    <Macro cam={cam}>
      <BlocoPele w={1.4} d={0.7} prof={PROF} relevo={relevo} tintas={tintas} chave="s07" />
      <Foliculo x={XR} y0={YR - 0.01} k="s07" brilho={0.25} />
      <Pelo pts={peloAnzol(Ld)} chave="s07" brilho={0.2 * fura} />
      <Caroco p={[XT, -0.03, 0.0]} r={0.034 * car} h={0.62} cor={0.4 + 0.3 * pul * brilhoK} pulso={brilhoK * pul} k="s07" />
      <Halo3D p={[XT, 0.004, 0.02]} r={0.03 * (1 + 0.3 * brilhoK)} cor={CP.coral} a={0.85 * entrada} k="entrada7" />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "PELO ENCRAVADO", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — O BANHEIRO + A PINÇA (35 mm, dolly lento): o Palito com a perna esticada; um caroço coral com um arco de pelo na
// canela; ele levanta a pinça e aproxima; o destaque manteiga circula o caroço
// =====================================================================================================================
export const C08: Cam = camMM([0.0, 0.92, 1.3], [-0.02, 0.3, 0.0], 35);
export const cam08 = (t: number) => avanca(C08, 0.06 * sua(t, 11.9, 13.8));
/** o caroço na canela do desenho (em D, relativo ao centro da cabeça) */
export const CAROCO_REL: [number, number] = [canela(0.55)[0], canela(0.55)[1] - 0.05];
export const CanelaCaroco: React.FC<{ cam: Cam; k: string; inflama?: number }> = ({ cam, k, inflama = 0.7 }) => {
  const p = noPalito(cam, CAB_B, CAROCO_REL, DWB, -0.01), q = quatCam(cam);
  const R = new THREE.Vector3(1, 0, 0).applyQuaternion(q), U = new THREE.Vector3(0, 1, 0).applyQuaternion(q), r0 = 0.024;
  const arco: Vec3[] = Array.from({ length: 18 }, (_, i) => { const a = PI - (i / 17) * PI, x = r0 * Math.cos(a), y = r0 * Math.sin(a) + 0.006; return [p[0] + R.x * x + U.x * y, p[1] + R.y * x + U.y * y, p[2] + R.z * x + U.z * y]; });
  return (<group>
    <Caroco p={p} r={0.024} h={0.8} cor={inflama} pulso={0.3} k={`can${k}`} />
    <Pelo pts={arco} r={0.0022} bisel={false} chave={`arco${k}`} />
  </group>);
};
/** a pinça na mão: o eixo na mão, as pontas descendo e inclinadas para a direita na tela */
export const PincaMao: React.FC<{ cam: Cam; mao: Vec3; abre: number; giro?: number }> = ({ cam, mao, abre, giro = 0.3 }) => (
  <group position={mao} quaternion={quatCam(cam).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), giro))}><Pinca p={[0, -0.144, 0]} s={0.45} abre={abre} /></group>
);
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { t } = useP(8), b = B.s08, cam = vivo(cam08(t), t, 0.002);
  const sobe = bat(t, b.pinca, 20), circ = bat(t, b.destaque, 16), pul = 0.5 - 0.5 * Math.cos((2 * PI * (t - b.destaque)) / PER.p53);
  const maoRel: [number, number] = [mix(0.3, CAROCO_REL[0] - 0.19, sobe), mix(1.0, CAROCO_REL[1] - 0.62, sobe)];
  const mao = noPalito(cam, CAB_B, maoRel, DWB, -0.012), pCar = noPalito(cam, CAB_B, CAROCO_REL, DWB, -0.01);
  return (<AbsoluteFill style={{ backgroundColor: FUNDO_B }}>
    <CenaPele cam={cam} alvo={[0.0, 0.3, 0.1]} area={1.2} chave={0.9} amb={0.95} rim={0.9} near={0.02} far={30}>
      <group scale={ESC_B}><Banheiro /></group>
      <PincaMao cam={cam} mao={mao} abre={0.9 - 0.3 * sobe} />
      <CanelaCaroco cam={cam} k="8" />
      <Circulo3D p={pCar} R={0.06} r={0.08} k={circ} cam={cam} pulso={pul * c01((t - b.destaque) * 3)} chave="c8" />
    </CenaPele>
    <PalSentado cam={cam} cab={CAB_B} dw={DWB} pose={POSE_RASPA} expr={mixE(ATENTO, LEVANTA, tr(t, b.pinca, 16))} alvoD={maoRel} t={t} semente={5} minAlt={420} inteiro nome="S08" sombra={0.3} />
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "É SÓ ARRANCAR?", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};
