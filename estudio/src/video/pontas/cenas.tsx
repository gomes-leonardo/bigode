// Cenas S01–S07 do Short "pontas do cabelo" (60 fps) + o GANCHO do loop (a S15 termina na mesma cena do quadro 0, com a
// câmera chegando exatamente em CAM0 no quadro 1859 e as fases periódicas em τ = f − 1859 → o último quadro É o quadro 0).
// Tudo que não é o Palito é Three.js (kit cabelo + bloco de pele do kit pele); o Palito é recorte 2D em pé, só na S02 e na S08.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, mix } from "../../kit/banho/base";
import { BlocoPele, CenaPele } from "../../kit/pele/base";
import { CC, Calendario, Etiqueta, FioMacro, FioY, FundoSalao, HaloC, Mecha, PoeiraC, Raiz, RAIZ, Regua, Salao, SALAO, Tesoura, Unha, type TesouraP } from "../../kit/cabelo/base";
import { EXPR, PalEmPe, Reflexo, Rotulos, alvoDe, avanca, bat, camMM, esf, lin, mixCamM, mixExpr, mola, pulso, sst, sua, tr, useP, vivo } from "./comum";
import { B, FPS, kTrans } from "./tempo";

const PI = Math.PI;
export const Y_TXT = 360;
export type PropsCena = { txt?: boolean };

/** fundo do salão desfocado com paralaxe pela câmera */
export const Fundo: React.FC<{ cam: Cam; borra?: number; luz?: number; dx?: number }> = ({ cam, borra = 30, luz = 1, dx = 0 }) => (
  <FundoSalao dx={-cam.pos[0] * 260 + dx} dy={cam.pos[1] * 120 - 60} z={1.05} borra={borra} luz={luz} />
);
/** a luz macro de sempre (mesmos parâmetros em todos os macros) */
export const Macro: React.FC<{ cam: Cam; alvo?: Vec3; children: React.ReactNode; near?: number; area?: number }> = ({ cam, alvo = [0, 0.5, 0], children, near = 0.005, area = 0.8 }) => (
  <CenaPele cam={cam} alvo={alvo} area={area} chave={0.95} amb={0.9} rim={1.35} near={near} far={30}>{children}</CenaPele>
);
/** o couro cabeludo em corte (topo em y = 0, corte na frente em z = 0) */
export const Couro: React.FC<{ chave: string; w?: number; d?: number; prof?: number; tintas?: { x: number; z?: number; r: number; cor: string; k: number }[] }> = ({ chave, w = 1.4, d = 0.7, prof = 0.34, tintas = [] }) => (
  <BlocoPele w={w} d={d} ep={0.03} prof={prof} nx={160} chave={chave} tintas={tintas} />
);
/** pulso calmo e regular do bulbo: período de 62 quadros (divide 1860), fase 0 no quadro 0 */
export const pulsoRaiz = (tau: number) => 0.5 + 0.5 * Math.cos((2 * PI * tau) / 62);

// =====================================================================================================================
// O GANCHO (S01 e fim da S15): close macro 3D (85 mm) das lâminas fechando sobre a mecha que sobe da pele (as pontas em
// cima, o fio rachado em Y na frente brilhando coral); fundo: o salão à noite desfocado. A raiz fica lá embaixo, fora do
// quadro (a S15 começa nela e sobe até aqui).
// =====================================================================================================================
export const ALVO0: Vec3 = [0.0, 0.79, -0.04];
export const CAM0: Cam = camMM(esf(ALVO0, 2.05, 0.2, (6 * PI) / 180), ALVO0, 85);
export const RAIZ_MECHA: Vec3 = [0.0, 0, -0.085];
export const Y_GUME = 0.71;
/** a tesoura do gancho: parafuso à direita, lâminas cruzando a mecha na horizontal */
export const tesouraGancho = (abre: number, dy = 0, dx = 0): TesouraP => ({ p: [0.15 + dx, Y_GUME + dy, 0.02], rot: [0, -0.18, 0.04], s: 0.86, abre });
/** estado do quadro 0 */
export const ABRE0 = 0.7;
const camS01 = (f: number) => avanca(CAM0, 0.048 * sua(f / FPS, 0, 119 / FPS));
type GP = { f: number; cam?: Cam; tau?: number; estado0?: boolean; abre?: number; tesDy?: number; semTesoura?: boolean; giro?: number };
export const GanchoCena: React.FC<GP> = ({ f, cam: camE, tau: tau0, estado0 = false, abre: abreE, tesDy = 0, giro: giroE }) => {
  const t = f / FPS, b = B.s01, tau = tau0 ?? f, tt = tau / FPS;
  const fecha = estado0 ? 0 : bat(t, b.fecha, 18), reabre = estado0 ? 0 : bat(t, b.abre, 16);
  const abre = abreE ?? ABRE0 - 0.3 * fecha + 0.15 * reabre;
  const dobra = c01((0.78 - abre) / 0.42);
  const balanca = estado0 ? 0 : pulso(t, b.racha, 0.55), corre = estado0 || t < b.racha ? -1 : lin(t, b.racha + 0.05, b.racha + 0.45);
  const correAco = estado0 || t < b.abre ? -1 : lin(t, b.abre + 0.05, b.abre + 0.5);
  const giro = giroE ?? (estado0 ? 0 : (5 * PI) / 180 * sua(t, b.gira, b.gira + 20 / FPS));
  const cam = camE ?? camS01(f);
  const ts = tesouraGancho(abre, tesDy);
  return (<AbsoluteFill>
    <Fundo cam={cam} dx={estado0 ? 0 : -50 * sua(t, b.gira, b.gira + 0.3)} />
    <Macro cam={cam} alvo={[0, 0.6, 0]} area={0.7}>
      <Couro chave="g" />
      <Raiz p={[0, 0, 0]} t={tt} pulso={pulsoRaiz(tau)} luz={0.5} fioAte={0.86} k="g" rFio={0.0042} />
      <group rotation={[0, giro, 0]}>
        <Mecha raiz={RAIZ_MECHA} t={tt} alt={0.92} onda={1 - 0.4 * fecha} dobraY={Y_GUME} dobra={dobra} corte={0.25} />
        <FioY base={[-0.05, 0, -0.002]} alt={0.95} garfo={0.84} r={0.0062} t={tt} balanca={balanca} corre={corre} dobraY={Y_GUME} dobra={dobra} />
      </group>
      <Tesoura {...ts} borda={0.35} corre={correAco} />
      <PoeiraC c={[0, 0.7, -0.1]} tam={[0.9, 0.8, 0.6]} t={tt} n={40} r={0.0035} k="g" a={0.35} />
    </Macro>
  </AbsoluteFill>);
};
export const S01: React.FC<PropsCena> = () => { const { f } = useP(1); return <GanchoCena f={f} />; };

// =====================================================================================================================
// S02 — O SALÃO (de longe, diante do espelho): o Palito em pé com o cabelo comprido e desfiado, levanta uma mecha 3D na
// altura dos olhos; a tesoura 3D se aproxima na outra mão. Duas camadas 3D com a MESMA câmera: atrás o salão, na frente
// a mecha e a tesoura (o Palito 2D e o reflexo ficam entre elas). T1 = guindaste de 0,7 m descendo + órbita de 30° para
// a esquerda até o macro das pontas; o Palito sai INTEIRO pela borda esquerda em ≥ 20 quadros.
// =====================================================================================================================
export const PE_S: Vec3 = [0, 0, 0.05];
export const ESPELHO_CANTOS: Vec3[] = (() => { const { c, w, h } = SALAO.esp, z = c[2] + 0.006; return [[c[0] - w / 2, c[1] - h / 2, z], [c[0] + w / 2, c[1] - h / 2, z], [c[0] + w / 2, c[1] + h / 2, z], [c[0] - w / 2, c[1] + h / 2, z]]; })();
export const MAO_BAIXA: Vec3 = [0.23, 0.42, 0.11], MAO_ALTA: Vec3 = [0.25, 0.655, 0.12];
export const S_MECHA = 0.22;
export const PONTAS_S02: Vec3 = [MAO_ALTA[0], MAO_ALTA[1] + 0.92 * S_MECHA * 0.86, MAO_ALTA[2]];
const A2: Vec3 = [0.06, 0.6, 0.05];
export const CAM2a: Cam = camMM(esf(A2, 1.85, (6 * PI) / 180, (27 * PI) / 180), A2, 30);
export const CAM2b: Cam = camMM(esf([PONTAS_S02[0], PONTAS_S02[1] - 0.03, PONTAS_S02[2]], 0.42, (-26 * PI) / 180, (-3 * PI) / 180), [PONTAS_S02[0], PONTAS_S02[1] - 0.03, PONTAS_S02[2]], 100);
export const cam02 = (f: number) => mixCamM(CAM2a, CAM2b, kTrans("T1", f));
/** a mecha na mão (3D, pontas para cima, as pontas duplas abrindo em Y) */
const MechaMao: React.FC<{ p: Vec3; t: number; abre: number; k: string }> = ({ p, t, abre, k }) => (
  <group position={p} scale={S_MECHA} rotation={[0, 0, -0.06]}>
    <Mecha raiz={[0, 0, 0]} t={t} alt={0.86} larg={0.09} n={40} onda={0.8} r={0.0075} semente={7} />
    {[[-0.025, 0.004, 0.012, 0.9], [0.02, -0.01, 0.016, 0.82], [0.0, 0.015, 0.006, 0.88]].map(([x, z, dz, a], i) => (
      <FioY key={i} base={[x, 0, z + dz]} alt={0.86 * a + 0.02} garfo={0.86 * a - 0.12} abre={0.25 + 0.75 * abre} r={0.0085} t={t + i * 0.3} balanca={0.4 * abre} brilho={0.6 + 0.4 * abre} />
    ))}
    <HaloC p={[0, 0.8, 0.03]} r={0.12} cor={CC.coral} a={0.25 * abre} k={`mm${k}`} />
  </group>
);
export const estadoS02 = (t: number) => {
  const b = B.s02, lev = sua(t, b.levanta - 0.1, b.levanta + 0.35);
  const mao = m3v(MAO_BAIXA, MAO_ALTA, lev);
  const tes: Vec3 = m3v([-0.26, 0.5, 0.14], [0.14, 0.7, 0.2], sua(t, b.levanta, b.levanta + 0.45));
  return { lev, mao, tes, abreY: sst(t, b.pontas, b.pontas + 0.35), luz: 0.35 + 0.65 * sst(t, TS2, TS2 + 0.25) };
};
const TS2 = 2.0;
const m3v = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** quadro em que o Palito começa a sair pela borda esquerda e em que já saiu inteiro (medido em scripts/medir_pontas) */
export const SAIDA_S02 = { de: 150, ate: 186 };
/** opacidade do Palito durante a saída: cai em 24 quadros enquanto ele sai pela borda (nunca some de um quadro para o outro) */
export const opPal02 = (f: number) => 1 - sst(f, SAIDA_S02.de + 6, SAIDA_S02.de + 30);
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = vivo(cam02(f), t, 0.0012), e = estadoS02(t);
  const ent = mola(t, b.entra - 0.05, 0.6);
  const tesoura: TesouraP = { p: e.tes, rot: [0.2, 0.5, 0.9], s: 0.2, abre: 0.55 + 0.35 * sst(t, b.levanta, b.levanta + 0.4), borda: 0.6 };
  const exprK = tr(t, b.levanta, 14);
  return (<AbsoluteFill>
    <Fundo cam={cam} luz={0.6} />
    <CenaPele cam={cam} alvo={[0, 0.7, 0]} area={1.4} chave={0.8} amb={0.85} rim={0.9} near={0.01} far={30}>
      <group scale={[1, 0.94 + 0.06 * ent, 1]}><Salao luz={e.luz} t={t} /></group>
    </CenaPele>
    <Reflexo cam={cam} pe={PE_S} zEsp={SALAO.esp.c[2] + 0.006} cantos={ESPELHO_CANTOS} t={t} cabelo={{ comp: 1, desfia: 1 }} id="r2" opac={0.7} />
    <AbsoluteFill style={{ opacity: opPal02(f) }}><PalEmPe cam={cam} pe={PE_S} nome="S02" t={t} semente={3} minAlt={f < SAIDA_S02.de ? 420 : 0} inteiro={f < SAIDA_S02.de}
      expr={mixExpr(EXPR.neutro, { ...EXPR.E6, oxE: 0.7, oyE: -0.3, oxD: 0.7, oyD: -0.3 }, exprK)}
      alvoD={alvoDe(cam, PE_S, e.mao)} alvoE={alvoDe(cam, PE_S, [e.tes[0] + 0.02, e.tes[1] - 0.03, e.tes[2]])}
      cabelo={{ comp: 1, desfia: 1, mecha: alvoDe(cam, PE_S, e.mao), lado: 1 }} /></AbsoluteFill>
    <CenaPele cam={cam} alvo={[0.2, 0.7, 0.1]} area={0.5} chave={0.9} amb={0.9} rim={1.3} near={0.01} far={30}>
      <MechaMao p={e.mao} t={t} abre={e.abreY} k="s02" />
      <Tesoura {...tesoura} />
    </CenaPele>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "SERÁ MESMO?", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — FIO MORTO (macro extremo, 100 mm): um fio só, translúcido e quieto, a ponta cortada reta em cima; T2 = dolly
// descendo ao longo do fio da ponta lisa até as escamas da cutícula (telhas); um brilho pérola corre e some.
// =====================================================================================================================
const L3 = 1.3;
export const CAM3a: Cam = camMM(esf([0, L3 - 0.2, 0], 1.55, (18 * PI) / 180, (12 * PI) / 180), [0, L3 - 0.08, 0], 100);
export const CAM3b: Cam = camMM(esf([0, 0.62, 0], 0.95, (-10 * PI) / 180, (2 * PI) / 180), [0, 0.62, 0], 100);
export const cam03 = (f: number) => mixCamM(CAM3a, CAM3b, kTrans("T2", f));
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = vivo(cam03(f), t, 0.0008);
  const ent = mola(t, b.entra - 0.05, 0.6);
  const per = t >= b.perola ? lin(t, b.perola, b.perola + 0.4) : -1;
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.7} />
    <Macro cam={cam} alvo={[0, 0.9, 0]} near={0.005}>
      <group scale={[0.96 + 0.04 * ent, 1, 0.96 + 0.04 * ent]} rotation={[0, (2 * PI * t) / 31, 0]}>
        <FioMacro L={L3} R={0.05} chave="s03" t={t} ponta="reta" perola={per < 0 ? -1 : 1 - per} escamas />
      </group>
      <PoeiraC c={[0, 0.9, 0.05]} tam={[0.5, 1.0, 0.4]} t={t} n={30} r={0.0022} k="s03" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "FIO MORTO", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — COMO A UNHA: na bancada clara, o pedaço de fio cortado e a unha marfim lado a lado; o mesmo brilho azul-céu
// percorre os dois + etiqueta 3D QUERATINA. Ao lado, o couro cabeludo em corte com um fio saindo dele: T3 = a câmera vai
// até esse fio e mergulha pela haste, atravessando a superfície da pele (vista em corte, por dentro).
// =====================================================================================================================
/** a etiqueta fica BEM abaixo do rótulo COMO A UNHA em todo o S04 (folga mínima medida: 178 px, q453) */
export const ETQ4: Vec3 = [-0.92, 0.11, 0.08];
export const BANC4 = { x: -0.95, w: 0.9, d: 0.7, y: 0.0 };
export const CAM4a: Cam = camMM(esf([-0.92, 0.04, 0.05], 0.95, (8 * PI) / 180, (26 * PI) / 180), [-0.92, 0.04, 0.05], 50);
export const CAM4b: Cam = camMM(esf([0.0, -0.075, 0.0], 0.42, (2 * PI) / 180, (1 * PI) / 180), [0.0, -0.08, 0.0], 60);
export const cam04 = (f: number) => mixCamM(CAM4a, CAM4b, kTrans("T3", f));
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = vivo(cam04(f), t, 0.001);
  const ent = mola(t, b.entra - 0.05, 0.6);
  const br = t >= b.brilho ? lin(t, b.brilho, b.brilho + 0.45) : -1, etq = bat(t, b.brilho, 14);
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={36} luz={0.75} />
    <Macro cam={cam} alvo={[-0.5, 0, 0]} area={1.0}>
      <mesh position={[BANC4.x, -0.025 - 0.05 * (1 - ent), 0.0]}><boxGeometry args={[BANC4.w, 0.05, BANC4.d]} /><meshPhysicalMaterial color="#E6DCCB" roughness={0.3} clearcoat={0.8} /></mesh>
      <Couro chave="s04" />
      <Raiz p={[0, 0, 0]} t={t} pulso={pulsoRaiz(f)} luz={0.15} fioAte={0.5} k="s04" rFio={0.0075} celulas={0.4} />
      <group position={[-1.07, 0.012, 0.08]} rotation={[0, 0, -PI / 2]} scale={0.2}>
        <group rotation={[0, 0.3, 0]}><FioMacro L={1.25} R={0.05} chave="s04" t={t} ponta="reta" perola={br < 0 ? -1 : br} escamas /></group>
      </group>
      <Unha p={[-0.78, 0.018, 0.0]} rot={[-PI / 2, 0, 0.2]} s={1.0} borda={br < 0 ? 0 : Math.sin(PI * br)} />
      <Etiqueta p={ETQ4} texto="QUERATINA" s={0.95 * etq} ancora={[ETQ4[0], 0.03, ETQ4[2]]} rot={[-0.25, 0, 0]} />
      <PoeiraC c={[-0.5, 0.15, 0.05]} tam={[1.2, 0.4, 0.5]} t={t} n={30} r={0.0028} k="s04" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "COMO A UNHA", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — A RAIZ FABRICA (o couro cabeludo em corte, de frente): o bulbo de vidro rosa acende em menta, células menta nascem
// na base e empurram o fio novo pelo canal; T4 = órbita de 40° em volta do bulbo, subindo até o fio sair da pele.
// =====================================================================================================================
const AB: Vec3 = [0, -RAIZ.prof + 0.05, 0];
export const CAM5a: Cam = camMM(esf(AB, 0.52, (4 * PI) / 180, (3 * PI) / 180), AB, 70);
export const CAM5b: Cam = camMM(esf([0, 0.02, 0], 0.5, (-30 * PI) / 180, (12 * PI) / 180), [0, 0.0, 0], 70);
export const cam05 = (f: number) => mixCamM(CAM5a, CAM5b, kTrans("T4", f));
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = vivo(cam05(f), t, 0.0008);
  const luz = sst(t, b.entra, b.entra + 0.3), cel = sst(t, b.celulas - 0.1, b.celulas + 0.25);
  const sobe = Math.max(pulso(t, b.sobe, 0.5), 0.6 * pulso(t, b.sobe + 0.35, 0.5));
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.6} />
    <Macro cam={cam} alvo={[0, -0.1, 0]} area={0.6}>
      <Couro chave="s05" />
      <Raiz p={[0, 0, 0]} t={t} pulso={pulsoRaiz(f)} luz={luz} fioAte={0.32 + 0.03 * sst(t, b.sobe, b.sobe + 0.8)} k="s05" rFio={0.0075} celulas={0.35 + 0.65 * cel} sobe={sobe} />
      <PoeiraC c={[0, -0.05, 0.06]} tam={[0.4, 0.4, 0.15]} t={t} n={24} r={0.002} k="s05" a={0.35} cor={CC.mentaL} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "A RAIZ FABRICA", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — 1 CM POR MÊS: a régua de vidro em pé ao lado do fio que sai da pele; a folha do calendário vira e o fio sobe até
// encostar na marca, que acende menta. T5 = guindaste subindo ao lado da régua acompanhando a ponta do fio.
// =====================================================================================================================
export const MARCA6 = 0.36, FIO6 = 0.27;
export const CAM6a: Cam = camMM(esf([0.0, 0.2, 0], 0.8, (10 * PI) / 180, (6 * PI) / 180), [0.0, 0.2, 0], 50);
export const CAM6b: Cam = camMM(esf([0.02, 0.32, 0], 0.55, (20 * PI) / 180, (2 * PI) / 180), [0.02, 0.32, 0], 50);
export const cam06 = (f: number) => mixCamM(CAM6a, CAM6b, kTrans("T5", f));
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = vivo(cam06(f), t, 0.0008);
  const ent = mola(t, b.entra - 0.05, 0.6), vira = sst(t, b.folha, b.folha + 20 / FPS);
  const cresce = sst(t, b.folha, b.encosta + 0.05), acende = bat(t, b.encosta, 12);
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.7} />
    <Macro cam={cam} alvo={[0, 0.15, 0]} area={0.7}>
      <Couro chave="s06" />
      <Raiz p={[0, 0, 0]} t={t} pulso={pulsoRaiz(f)} luz={0.6} fioAte={mix(FIO6, MARCA6, cresce)} k="s06" rFio={0.0075} sobe={pulso(t, b.folha, 0.6)} />
      <Regua p={[0.075 + 0.25 * (1 - ent), 0, 0.02]} rotY={-0.25} s={1} marca={MARCA6} acende={acende} marca2={FIO6} corMarca2={CC.perola} />
      <Calendario p={[-0.17, 0, -0.12]} rotY={0.35} s={0.9} vira={vira} />
      <PoeiraC c={[0, 0.25, 0.05]} tam={[0.6, 0.5, 0.3]} t={t} n={24} r={0.0025} k="s06" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "1 CM POR MÊS", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — A RAIZ NÃO SENTE: a tesoura entra de cima e fecha na ponta do fio; a ponta cortada cai girando em câmera lenta;
// T6 = recuo descendo ao longo do fio até o bulbo menta, que pulsa calmo no mesmo ritmo.
// =====================================================================================================================
const TOPO7 = MARCA6, CORTE7 = MARCA6 - 0.045;
export const CAM7a: Cam = camMM(esf([0.0, CORTE7, 0], 0.55, (14 * PI) / 180, (5 * PI) / 180), [0.0, CORTE7, 0], 60);
export const CAM7b: Cam = camMM(esf(AB, 0.6, (-6 * PI) / 180, (2 * PI) / 180), AB, 60);
export const cam07 = (f: number) => mixCamM(CAM7a, CAM7b, kTrans("T6", f));
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = vivo(cam07(f), t, 0.0008);
  const desce = mola(t, b.entra - 0.05, 0.6), fecha = bat(t, b.corta - 8 / FPS, 10), cortou = t >= b.corta;
  const queda = cortou ? t - b.corta : 0, yq = TOPO7 - (TOPO7 - CORTE7) / 2 - 0.09 * queda * queda - 0.02 * queda;
  const abre = cortou ? 0.0 + 0.6 * sst(t, b.corta + 0.1, b.corta + 0.5) : 0.75 * (1 - fecha);
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.6} />
    <Macro cam={cam} alvo={[0, 0.1, 0]} area={0.7}>
      <Couro chave="s07" />
      <Raiz p={[0, 0, 0]} t={t} pulso={pulsoRaiz(f)} luz={0.55 + 0.25 * pulso(t, b.pulsa, 0.5)} fioAte={cortou ? CORTE7 : TOPO7} k="s07" rFio={0.0075} />
      <Tesoura p={[0.13, CORTE7 + 0.25 * (1 - desce) + 0.004, 0.02]} rot={[0, -0.35, 0.02]} s={0.42} abre={abre} borda={0.5} corre={cortou ? lin(t, b.corta, b.corta + 0.4) : -1} />
      {cortou ? <group position={[0.01 * queda, yq, 0.03 * queda]} rotation={[0.7 * queda, 0, 1.6 * queda]}>
        <mesh><cylinderGeometry args={[0.0075, 0.0075, TOPO7 - CORTE7, 10]} /><meshPhysicalMaterial color="#83573A" roughness={0.3} clearcoat={1} /></mesh>
      </group> : null}
      <PoeiraC c={[0, 0.1, 0.05]} tam={[0.6, 0.6, 0.3]} t={t} n={24} r={0.0025} k="s07" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "A RAIZ NÃO SENTE", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};
