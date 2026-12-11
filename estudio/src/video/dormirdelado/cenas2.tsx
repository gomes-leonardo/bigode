// Cenas S12–S22 do Short "dormir de lado" (60 fps) + as cenas das capas 2 e 3.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, lente, m3, mix } from "../../kit/banho/base";
import { CAB_CAMA, CS, Colchao, BonecoVidro, CenaNoite, Halo3D, PER, PalcoNoite, QUARTO, Quarto, Travesseiro, ZVidro, onda } from "../../kit/sono/base";
import { Braco, CorteTronco, FITA, FitaNoite, Gangorra, Pernas, RelogioCiclo, SetaCurva, SetaPressao, Tronco, Visto3D } from "../../kit/sono/props";
import { Halo, Rotulos } from "./desenho";
import { CALMO, MAO_SOB, POSE_LADO, POSE_SENTADO, PalCama, SERENO, lin, mixPoseB, mola, pulso, sst, sua, tr, tremor, useP } from "./comum";
import { RostoCena, VINCO_A, avanca, camMM, esf, vivo } from "./cenas";
import { B, FPS, bezTrans, deriva, kTrans } from "./tempo";

const PI = Math.PI, Y_TXT = 340;

// =====================================================================================================================
// S12 — macro do BRAÇO de vidro debaixo do travesseiro (85 mm), a mão caída para fora do colchão: fica pálido, 12 faíscas
// manteiga formigam pela mão, os dedos tremem
// =====================================================================================================================
export const S12: React.FC = () => {
  const { t } = useP(12), b = B.s12;
  const entra = mola(t, b.entra, 0.6), dx = -0.125 * (1 - entra);
  const cam0 = camMM([0.3 + 0.06 * lin(t, 25.5, 27.6), 1.2, 3.3], [0.22, 0.38, 0], 85), cam = vivo(avanca(cam0, 0.06 * sua(t, b.dedos, b.dedos + 0.4)), t, 0.004);
  const palido = sua(t, b.palido, b.palido + 20 / FPS);
  const faiscas = Array.from({ length: 12 }, (_, i) => { const em = b.faiscas + i * (3 / FPS); return t < em ? 0 : (0.55 + 0.45 * Math.abs(Math.sin((2 * PI * (t - em)) / PER.p48 + i))) * tr(t, em, 8); });
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0.1, 0.4, 0]} area={0.9} chave={0.55} amb={0.85} rim={1} near={0.05} far={30}>
      <PalcoNoite raio={3} luz={0.9} alvo={[0, 0, 0]} />
      <Colchao p={[-0.42, 0.26, 0]} w={1.4} d={0.9} h={0.16} chave="s12" />
      <group position={[dx, 0, 0]}>
        <Braco p={[0.0, 0.34, 0]} s={1} palido={palido} treme={tremor(t, b.dedos, 0.5, 3) * 3} faiscas={faiscas} t={t} />
        <Travesseiro p={[-0.36, 0.44, 0.0]} s={0.85} rot={[0, PI / 2, 0.08]} />
      </group>
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "BRAÇO DORMENTE", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — A VIRADA: vista de cima (35 mm) da cama com o Palito inteiro deitado de lado; ele vira para o outro lado em 40
// quadros e um fantasma azul-céu fica no lado antigo; a câmera sobe 6%
// =====================================================================================================================
const C13: Vec3 = [-0.12, 0.5, -0.05];
export const S13: React.FC = () => {
  const { t } = useP(13), b = B.s13;
  const cam0 = camMM(esf(C13, 3.9, 0.04 * lin(t, 27.6, 29.7), (84 * PI) / 180), C13, 35), cam = vivo(avanca(cam0, -0.06 * sua(t, b.texto2, b.texto2 + 0.3)), t, 0.006);
  const vira = sua(t, b.vira, b.vira + 40 / FPS), zA = -0.12, zB = 0.2;
  const cab: Vec3 = [CAB_CAMA[0], CAB_CAMA[1], mix(zA, zB, vira)];
  const fant = sst(t, b.fantasma - 0.1, b.fantasma + 0.15) * (0.85 + 0.15 * onda(t, PER.p96));
  const vincoA = { ...VINCO_A, z: zA + 0.02 };
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.5, 0]} area={2.4} chave={0.45} amb={0.8} rim={0.8} near={0.05} far={40}>
      <Quarto t={t} vinco={vincoA} />
    </CenaNoite>
    {fant > 0.01 ? <PalCama cam={cam} cab={[CAB_CAMA[0], CAB_CAMA[1], zA]} rot={-90} expr={SERENO} pose={POSE_LADO} alvoE={MAO_SOB} t={t} semente={5} fantasma op={0.55 * fant} sombra={0} /> : null}
    <PalCama cam={cam} cab={cab} rot={-90} expr={SERENO} pose={POSE_LADO} alvoE={MAO_SOB} t={t} semente={5} virar={vira} minAlt={420} inteiro nome="S13" sombra={0.22} />
    <Rotulos t={t} lista={[[b.texto, "A VIRADA", "mant", Y_TXT], [b.texto2, "VOCÊ NEM FICA NO MESMO LADO", "claro", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — a FITA DA NOITE de vidro (50 mm): um boneco minúsculo de vidro deitado muda de lado em 3 marcadores, cada um
// acende um pino; T4 = dolly lateral ao longo da fita
// =====================================================================================================================
const FS = 0.6, P14: Vec3 = [-0.9, 0.5, 0];
const xFita = (u: number) => P14[0] + FS * u;
const KX14: [number, number][] = [[29.7, 0.25], [30.2, 0.42], [B.s14.m1, FITA.marcas[0]], [B.s14.m2, FITA.marcas[1]], [B.s14.m3, FITA.marcas[2]], [31.95, 2.55]];
/** posição (u da fita) do boneco no tempo t: interpolação suave entre as chaves */
const uBoneco = (t: number) => { for (let i = 0; i < KX14.length - 1; i++) { const [ta, ua] = KX14[i], [tb, ub] = KX14[i + 1]; if (t <= tb) return mix(ua, ub, sst(t, ta, tb) * 0.5 + lin(t, ta, tb) * 0.5); } return KX14[KX14.length - 1][1]; };
export const cam14 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T4", f), x = xFita(mix(0.2, 2.25, k)) + 0.05 * lin(t, 29.7, 30.2);
  return { pos: [x + 0.12, 0.98, 1.35], alvo: [x, 0.52, 0], fov: lente(50) };
};
export const S14: React.FC = () => {
  const { f, t } = useP(14), b = B.s14, cam = vivo(cam14(f), t, 0.004);
  const entra = mola(t, b.entra, 0.6), dy = -0.113 * (1 - entra);
  const marcas = [b.m1, b.m2, b.m3], pinos = marcas.map((m) => sst(t, m, m + 10 / FPS)), giro = PI * marcas.reduce((a, m) => a + sua(t, m - 0.1, m + 0.15), 0);
  const u = uBoneco(t);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[xFita(1.5), 0.5, 0]} area={2} chave={0.55} amb={0.85} rim={1} near={0.03} far={30}>
      <PalcoNoite raio={4} luz={0.9} alvo={[xFita(1.5), 0, 0]} />
      <group position={[0, dy, 0]}>
        <FitaNoite p={P14} s={FS} pinos={pinos} t={t} />
        <BonecoVidro p={[xFita(u), P14[1] + 0.045, 0.0]} s={0.2} pose="lado" giro={giro} luz={0.25 * pinos.reduce((a, k, i) => a + pulso(t, marcas[i], 0.4), 0)} k="s14" op={0.6} />
      </group>
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "A NOITE TODA?", "ceu", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — o RELÓGIO DE CICLO de vidro (50 mm): o anel azul-céu se completa em 40 quadros e a onda de sono sobe; o sino toca;
// a segunda onda sobe e a câmera avança 6%
// =====================================================================================================================
export const S15: React.FC = () => {
  const { t } = useP(15), b = B.s15;
  const entra = mola(t, b.entra, 0.6);
  const cam0 = camMM([0.12 - 0.12 * lin(t, 31.95, 34.1), 0.95, 3.5], [0.05, 0.92, 0], 50), cam = vivo(avanca(cam0, 0.06 * sua(t, b.onda2, b.onda2 + 0.5)), t, 0.005);
  const anel = mix(0.08 + 0.12 * lin(t, 31.95, b.anel), 1, sua(t, b.anel, b.anel + 40 / FPS));
  const ondaAmp = 0.35 + 0.65 * sst(t, b.anel, b.anel + 0.5) - 0.3 * sst(t, b.sino, b.sino + 0.3) + 0.4 * sst(t, b.onda2, b.onda2 + 0.4);
  const sino = Math.sin(2 * PI * (t - b.sino) / 0.25) * Math.exp(-3 * Math.max(0, t - b.sino)) * c01((t - b.sino) * 20);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.8, 0]} area={1.4} chave={0.55} amb={0.85} rim={1} near={0.03} far={30}>
      <PalcoNoite raio={3.5} luz={0.9} alvo={[0, 0, 0]} />
      <group position={[0, -0.15 * (1 - entra), 0]} scale={0.85 + 0.15 * entra}>
        <RelogioCiclo p={[0, 0.8, 0]} s={1} anel={anel} luzAnel={0.7 + 0.3 * pulso(t, b.anel + 0.67, 0.4)} ondaAmp={ondaAmp} ondaFase={t / PER.p96} sino={sino} sinoLuz={pulso(t, b.sino, 0.5)} t={t} />
      </group>
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "A CADA 90 MINUTOS", "ceu", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S16 — a cama de lado (35 mm), o Palito dormindo SERENO vira sozinho para o outro lado; um ZZ de vidro sobe e some; um
// visto menta no lençol; a lua de vidro no fundo
// =====================================================================================================================
export const S16: React.FC = () => {
  const { t } = useP(16), b = B.s16;
  const entra = mola(t, b.entra, 0.6);
  const cam0 = camMM([0.1 - 0.12 * lin(t, 34.1, 36.5), 1.95, 3.25], [-0.18, 0.72, -0.1], 35), cam = vivo(avanca(cam0, 0.06 * sua(t, b.avanca, b.avanca + 0.45)), t, 0.006);
  const vira = sua(t, b.vira, b.vira + 40 / FPS), zz = lin(t, b.zz, b.zz + 0.9), vis = mola(t, b.zz, 0.5);
  const cab: Vec3 = [CAB_CAMA[0], CAB_CAMA[1] - 0.075 * (1 - entra), mix(-0.02, 0.1, vira)];
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.6, 0]} area={2.4} chave={0.45} amb={0.8} rim={0.8} near={0.05} far={40}>
      <group position={[0, -0.075 * (1 - entra), 0]}>
        <Quarto t={t} vinco={{ ...VINCO_A, z: 0.02 }} />
        <ZVidro p={[-0.5 + 0.06 * zz, 1.32 + 0.3 * zz, 0.1]} s={1.4 + 0.5 * zz} op={sst(t, b.zz, b.zz + 0.15) * (1 - lin(t, b.zz + 0.5, b.zz + 0.95))} k="s16a" />
        <ZVidro p={[-0.36 + 0.09 * zz, 1.5 + 0.4 * zz, 0.1]} s={1.0 + 0.4 * zz} op={sst(t, b.zz + 0.08, b.zz + 0.23) * (1 - lin(t, b.zz + 0.55, b.zz + 0.95))} k="s16b" />
        <Visto3D p={[0.5, 0.52, 0.32]} s={0.9 * vis} rot={[-PI / 2 + 0.4, 0, 0]} k={c01((t - b.zz) / 0.25)} />
      </group>
    </CenaNoite>
    <PalCama cam={cam} cab={cab} rot={-90} expr={SERENO} pose={POSE_LADO} alvoE={MAO_SOB} t={t} semente={6} virar={vira} minAlt={420} inteiro nome="S16" sombra={0.22} />
    <Rotulos t={t} lista={[[b.texto, "VIRA SOZINHO", "ceu", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S17 — vista de cima do COLCHÃO (50 mm) com o vinco fundo coral-pálido de um lado: o boneco de vidro sai, gira e volta;
// a cada volta o vinco afunda e acende em coral
// =====================================================================================================================
export const S17: React.FC = () => {
  const { t } = useP(17), b = B.s17;
  const entra = mola(t, b.entra, 0.6);
  const cen: Vec3 = [0, 0.3, 0.05], cam0 = camMM(esf(cen, 3.2, 0, (80 * PI) / 180), cen, 50), cam = vivo(avanca(cam0, 0.03 * lin(t, 36.5, 38.6)), t, 0.005);
  const ida = (em: number) => Math.sin(PI * sua(t, em, em + 30 / FPS));
  const sai = Math.max(ida(b.volta), ida(b.volta2)), giro = PI * (sua(t, b.volta, b.volta + 30 / FPS) + sua(t, b.volta2, b.volta2 + 30 / FPS));
  const afunda = sst(t, b.afunda, b.afunda + 0.3) + sst(t, b.volta2 + 0.3, b.volta2 + 0.6), brilho = 0.15 + 0.6 * sst(t, b.afunda, b.afunda + 10 / FPS) * (0.85 + 0.15 * onda(t, PER.p48));
  const zV = 0.18, vinco = { z: zV, x0: -0.75, x1: 0.8, larg: 0.17, prof: (0.06 * (1 + 0.15 * afunda)) * entra, brilho };
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={cen} area={1.6} chave={0.55} amb={0.85} rim={1} near={0.05} far={30}>
      <PalcoNoite raio={4} luz={0.9} alvo={[0, 0, 0]} />
      <group position={[0, 0, 0.15 * (1 - entra)]}>
        <Colchao p={[0, 0.12, 0]} w={1.86} d={0.96} h={0.18} vinco={vinco} chave="s17" />
        <BonecoVidro p={[0.02, 0.27 - 0.03 * (1 - sai), mix(zV, -0.15, sai)]} s={1.4} pose="lado" giro={giro} k="s17" op={0.55} sombra />
      </group>
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "SEMPRE VOLTA PRO MESMO LADO", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S18 — a GANGORRA de vidro (50 mm): pende para o bloco grosso (mola 0,5); um 3º bloco no lado fino pisca em coral; T5 =
// inclina 12° + órbita 30° acompanhando a pendência
// =====================================================================================================================
export const cam18 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T5", f), cen: Vec3 = [0, 0.25, 0];
  const yaw = -0.12 + 0.04 * lin(t, 38.6, 39.2) + ((30 * PI) / 180) * k;
  return { ...camMM(esf(cen, 2.45, yaw, 0.2 + 0.05 * k), cen, 50), rolagem: -((12 * PI) / 180) * k };
};
export const S18: React.FC = () => {
  const { f, t } = useP(18), b = B.s18, cam = vivo(cam18(f), t, 0.004);
  const entra = mola(t, b.entra, 0.6), ang = -0.24 * mola(t, b.pende, 0.8, 0.5);
  const bl = mola(t, b.bloco, 0.5), cor3 = 0.5 + 0.5 * Math.cos((2 * PI * (t - b.bloco)) / PER.p48);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.3, 0]} area={1.0} chave={0.55} amb={0.85} rim={1} near={0.03} far={30}>
      <PalcoNoite raio={3} luz={0.9} alvo={[0, 0, 0]} />
      <group position={[0, -0.075 * (1 - entra), 0]}>
        <Gangorra p={[0, 0, 0]} s={0.53} ang={ang} bloco3={bl} coral3={bl * cor3} />
      </group>
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "DESEQUILÍBRIO", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S19 — corte lateral das PERNAS de vidro dobradas (50 mm): o joelho de cima caído torce a linha do quadril em coral; o
// travesseiro bege entra entre os joelhos, a linha alinha (coral → menta) e o visto menta aparece
// =====================================================================================================================
export const S19: React.FC = () => {
  const { t } = useP(19), b = B.s19;
  const entra = mola(t, b.entra, 0.6);
  const cam0 = camMM([0.15 + 0.1 * lin(t, 40.8, 42.6), 1.25, 2.0], [0.05, 0.25, 0.12], 50), cam = vivo(avanca(cam0, 0.06 * sua(t, b.visto, b.visto + 0.4)), t, 0.005);
  const trav = sua(t, b.travesseiro, b.travesseiro + 20 / FPS), alinha = sua(t, b.alinha, b.alinha + 0.35), cai = 1 - alinha;
  const vis = mola(t, b.visto, 0.5);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.3, 0]} area={1.3} chave={0.55} amb={0.85} rim={1} near={0.03} far={30}>
      <PalcoNoite raio={3.5} luz={0.9} alvo={[0, 0, 0]} />
      <Colchao p={[0, 0.0, 0.1]} w={1.9} d={1.1} h={0.12} chave="s19" />
      <group position={[0.1 * (1 - entra), 0.06, 0]}>
        <Pernas p={[0, 0, 0]} s={1} cai={cai} alinha={alinha} t={t} />
        <Travesseiro p={[0.46, 0.19, mix(1.2, 0.36, trav)]} s={0.55} rot={[0, PI / 2, 0]} />
      </group>
      <Halo3D p={[0.2, 0.3, 0.3]} r={0.4} cor={alinha > 0.5 ? CS.menta : CS.coral} a={0.25 * (0.85 + 0.15 * onda(t, PER.p48))} k="s19" />
      <Visto3D p={[0.55, 0.72, 0.4]} s={0.9 * vis} k={c01((t - b.visto) / 0.25)} />
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "TRAVESSEIRO ENTRE AS PERNAS", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S20 — vista de cima da cama (50 mm, cama em pé no quadro): o boneco de vidro à esquerda, duas setas menta curvas, os
// fantasmas azul-céu nos dois lados; o boneco passa para a direita e o visto menta aparece
// =====================================================================================================================
export const S20: React.FC = () => {
  const { t } = useP(20), b = B.s20;
  const entra = mola(t, b.entra, 0.6);
  const cen: Vec3 = [0, 0.3, 0], cam0 = camMM(esf(cen, 3.55, 0, (82 * PI) / 180), cen, 50), cam = vivo(avanca(cam0, 0.03 * lin(t, 42.6, 44.45)), t, 0.005);
  const passa = sua(t, b.passa, b.passa + 40 / FPS), xB = mix(-0.24, 0.24, passa), giro = PI * passa;
  const s1 = sua(t, b.setas, b.setas + 0.4), s2 = sua(t, b.setas + 6 / FPS, b.setas + 6 / FPS + 0.4), vis = mola(t, b.visto, 0.5);
  const fant = 0.35 + 0.1 * onda(t, PER.p96);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={cen} area={1.6} chave={0.55} amb={0.85} rim={1} near={0.05} far={30}>
      <PalcoNoite raio={4} luz={0.9} alvo={[0, 0, 0]} />
      <group position={[0, -0.1 * (1 - entra), 0]} rotation={[0, PI / 2, 0]}>
        <Colchao p={[0, 0.12, 0]} w={1.86} d={0.96} h={0.18} chave="s20" />
        <Travesseiro p={[-0.7, 0.24, 0]} s={1} />
      </group>
      {[-0.24, 0.24].map((x, i) => <BonecoVidro key={i} p={[x, 0.29, 0.05]} s={1.3} pose="lado" rotY={PI / 2} giro={i ? PI : 0} k={`s20f${i}`} op={fant * 0.6} cor={CS.ceuL} />)}
      <BonecoVidro p={[xB, 0.3 + 0.08 * Math.sin(PI * passa), 0.05]} s={1.3} pose="lado" rotY={PI / 2} giro={giro} k="s20" op={0.65} luz={0.3 * Math.sin(PI * passa)} corLuz={CS.menta} sombra />
      <SetaCurva p={[0, 0.62, -0.2]} r={0.3} a0={PI * 1.05} a1={PI * 1.95} k={s1} luz={0.7 + 0.3 * onda(t, PER.p48)} chave="a" />
      <SetaCurva p={[0, 0.62, 0.3]} r={0.3} a0={PI * 0.05} a1={PI * 0.95} k={s2} luz={0.7 + 0.3 * onda(t, PER.p48, 1)} chave="b" />
      <Visto3D p={[0, 0.85, 0.05]} s={0.9 * vis} rot={[-PI / 2 + 0.25, 0, 0]} k={c01((t - b.visto) / 0.25)} />
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "ALTERNAR OS LADOS", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S21 — o quarto à noite (35 mm), o abajur manteiga aceso: o Palito sentado na cama puxa a cordinha; a luz baixa em 10
// quadros até ficar só a lua; ele deita de lado
// =====================================================================================================================
const CAB_S21: Vec3 = [-0.42, 1.33, 0.3];
export const S21: React.FC = () => {
  const { t } = useP(21), b = B.s21;
  const entra = mola(t, b.entra, 0.6);
  const cam0 = camMM([-0.15 + 0.12 * lin(t, 44.45, 46.2), 1.3, 3.4], [-0.45, 0.8, -0.2], 35), cam = vivo(cam0, t, 0.006);
  const puxa = pulso(t, b.cordinha, 0.45), alcanca = tr(t, b.cordinha - 0.25, 14) * (1 - tr(t, b.apaga + 0.05, 14));
  const luz = 1 - sst(t, b.apaga, b.apaga + 10 / FPS), deita = sua(t, b.deita, b.deita + 22 / FPS);
  const cab = m3(CAB_S21, CAB_CAMA, deita), rot = mix(0, -90, deita), pose = mixPoseB(POSE_SENTADO, POSE_LADO, deita);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[-0.4, 0.6, -0.3]} area={2.4} chave={0.35 + 0.25 * luz} amb={0.7 + 0.25 * luz} rim={0.8} near={0.05} far={40} quente={0.55 * luz}>
      <group position={[0, -0.062 * (1 - entra), 0]}>
        <Quarto t={t} abajur={luz} puxa={puxa} vinco={VINCO_A} />
      </group>
    </CenaNoite>
    <PalCama cam={cam} cab={[cab[0], cab[1] - 0.062 * (1 - entra), cab[2]]} rot={rot} expr={CALMO} pose={pose} t={t} semente={7} minAlt={420} inteiro nome="S21" sombra={0.25}
      alvoD={alcanca > 0.01 ? [mix(0.3, -0.62, alcanca), mix(1.0, 0.55 + 0.06 * puxa, alcanca)] : undefined} cotD={-1}
      filhos={(x, y, D) => <Halo x={x - 0.8 * D} y={y + 0.4 * D} r={0.9 * D} cor={CS.mant} a={0.18 * luz} />} />
    <Rotulos t={t} lista={[[b.texto, "HOJE À NOITE", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// S22 — o push-in do quarto até o rosto (T6) e o loop: a cena do rosto em f − 2879
export const S22: React.FC = () => { const { f } = useP(22); return <RostoCena f={f} />; };

// ---------- capas ----------
/** capa 2: o tronco dividido nos dois lados (direito: ácido subindo em coral; esquerdo: ácido no fundo, menta) */
export const Capa2Cena: React.FC = () => {
  const cam = camMM([0, 0.95, 3.6], [0, 0.85, 0], 50);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.8, 0]} area={1.6} chave={0.55} amb={0.85} rim={1} near={0.05} far={30}>
      <PalcoNoite raio={4} luz={0.9} alvo={[0, 0, 0]} />
      <Tronco p={[0.05, 1.12, 0]} s={1.2} giro={0} incl={0.16} t={0} nivel={0.34} balanco={0.2} esof={1} bordaCoral={1} chave="c2a" />
      <Tronco p={[0.05, 0.5, 0]} s={1.2} giro={PI} incl={0.16} t={0} nivel={0.26} balanco={0} esof={0} menta={0.8} seca={1} chave="c2b" />
      <Halo3D p={[-0.5, 1.15, 0.2]} r={0.35} cor={CS.coral} a={0.45} k="c2c" />
      <Visto3D p={[0.62, 0.62, 0.2]} s={0.8} />
    </CenaNoite>
  </AbsoluteFill>);
};
/** capa 3: o ombro de vidro afundando no colchão com as setas coral */
export const Capa3Cena: React.FC = () => {
  const cam = camMM([0.05, 0.85, 2.3], [0, 0.55, -0.1], 50);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.45, 0]} area={1.3} chave={0.55} amb={0.85} rim={1} near={0.05} far={30}>
      <PalcoNoite raio={3.5} luz={0.9} alvo={[0, 0, 0]} />
      <Colchao p={[0, 0.08, -0.35]} w={1.6} d={1.4} h={0.18} chave="c3" covinha={{ x: -0.1, z: 0, r: 0.38, prof: 0.095 }} rot={[0, PI / 2, 0]} />
      <CorteTronco p={[0, 0.5, 0.05]} s={1} afunda={1} cart={1} coral={1} k="c3" t={0} />
      {[-0.13, 0, 0.13].map((x, i) => <SetaPressao key={i} p={[x, 0.98, 0.15]} s={1.6} luz={1} />)}
    </CenaNoite>
  </AbsoluteFill>);
};
export { QUARTO, bezTrans, deriva, Colchao };
