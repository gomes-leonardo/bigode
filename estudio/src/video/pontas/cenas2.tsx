// Cenas S08–S15 do Short "pontas do cabelo" (60 fps). S09–S11 e S13: o fio em macro com a PONTA PARA BAIXO (o grupo
// gira 180° em z: a ponta fica em y = 0 e a raiz lá em cima, fora do quadro). S12 e S14: a régua ao lado do fio que sai
// do couro. S15 sobe do bulbo até o quadro 0 (a câmera chega exatamente em CAM0 no quadro 1859, fases em τ = f − 1859).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { mix } from "../../kit/banho/base";
import { CenaPele } from "../../kit/pele/base";
import { CC, FioMacro, FioY, Fragmentos, HaloC, Interrogacao, PoeiraC, Raiz, RAIZ, Regua, Salao, SALAO, Tesoura } from "../../kit/cabelo/base";
import { EXPR, PalEmPe, Reflexo, Rotulos, alvoDe, bat, camMM, esf, lin, mixCamM, mixExpr, mola, pulso, sst, sua, tr, useP, vivo } from "./comum";
import { ABRE0, CAM0, Couro, ESPELHO_CANTOS, Fundo, GanchoCena, Macro, Y_TXT, pulsoRaiz, type PropsCena } from "./cenas";
import { B, FPS, kTrans } from "./tempo";

const PI = Math.PI;
/** pulsos extras de câmera + faíscas (densidade visual na janela 20–30 s): cada um sobe e desce em 0,35 s, sem corte */
const pulsos = (t: number, tempos: number[]) => tempos.map((tk, i) => ({ k: pulso(t, tk, 0.35), s: i % 2 ? -1 : 1, tk }));
const somaP = (ps: { k: number; s: number }[], comSinal = false) => ps.reduce((a, p) => a + p.k * (comSinal ? p.s : 1), 0);
/** faíscas que se abrem de um ponto a cada pulso (somem sozinhas em 0,5 s) */
const faiscas = (t: number, c: Vec3, tempos: number[], n = 10, r = 0.09, tam = 0.005) => tempos.flatMap((tk, j) => {
  const u = (t - tk) / 0.5; if (u <= 0 || u >= 1) return [];
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI + j; const d = r * Math.sqrt(u); return { p: [c[0] + d * Math.cos(a), c[1] + 0.6 * d * Math.sin(a) + 0.02 * u, c[2] + 0.4 * d * Math.sin(a + 1)] as Vec3, rot: [a, i, t * 3] as Vec3, s: tam * Math.sin(PI * u) }; });
});
export const EXTRA12 = [22.62, 23.02, 23.42, 23.82, 24.18];
export const EXTRA14 = [26.72, 27.12, 27.55, 27.98, 28.36];
export const EXTRA15 = [28.62, 28.88];

// =====================================================================================================================
// S08 — POR QUE PARECE? (o salão de novo, de longe): o Palito passa a mão no cabelo, o ponto de interrogação de vidro
// cresce de 0; o reflexo no espelho troca de comprido e desfiado para curto e arrumado em 18 quadros; dolly lento.
// =====================================================================================================================
const A8: Vec3 = [-0.06, 0.66, -0.2];
export const PE8: Vec3 = [-0.16, 0, 0.05];
export const CAM8a: Cam = camMM(esf(A8, 2.3, (-30 * PI) / 180, (14 * PI) / 180), A8, 32);
export const CAM8b: Cam = camMM(esf(A8, 2.0, (-26 * PI) / 180, (12 * PI) / 180), A8, 32);
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { t, u } = useP(8), b = B.s08, cam = vivo(mixCamM(CAM8a, CAM8b, sua(u, 0, 1)), t, 0.0012);
  const ent = mola(t, b.entra - 0.05, 0.6), interr = mola(t, b.interr, 0.6), refl = sst(t, b.reflexo, b.reflexo + 18 / FPS);
  // a mão passa pelo cabelo: sobe até o lado da cabeça e desce devagar
  const passa = sst(t, b.entra, b.entra + 0.4) - 0.6 * sst(t, b.reflexo + 0.1, b.reflexo + 0.5);
  const mao: Vec3 = [PE8[0] + 0.2, mix(0.45, 0.82, passa), mix(0.1, 0.06, passa)];
  const exprK = tr(t, b.interr, 14), expr2 = tr(t, b.reflexo + 0.15, 16);
  const expr = mixExpr(mixExpr(EXPR.neutro, { ...EXPR.E6, perf: -0.35 }, exprK), { ...EXPR.E3, perf: -0.35, oxE: -0.8, oxD: -0.8 }, 0.6 * expr2);
  return (<AbsoluteFill>
    <Fundo cam={cam} luz={0.6} />
    <CenaPele cam={cam} alvo={[0, 0.7, 0]} area={1.4} chave={0.8} amb={0.85} rim={0.9} near={0.01} far={30}>
      <group scale={[1, 0.94 + 0.06 * ent, 1]}><Salao luz={0.4 + 0.6 * ent} t={t} /></group>
    </CenaPele>
    <Reflexo cam={cam} pe={PE8} zEsp={SALAO.esp.c[2] + 0.006} cantos={ESPELHO_CANTOS} t={t} cabelo={{ comp: 1 - refl, desfia: 1 - refl }} id="r8" opac={0.75} />
    <PalEmPe cam={cam} pe={PE8} nome="S08" t={t} semente={5} minAlt={420} inteiro expr={expr}
      alvoD={alvoDe(cam, PE8, mao)} cabelo={{ comp: 1, desfia: 1 }} />
    <CenaPele cam={cam} alvo={[0.2, 1.0, 0.1]} area={0.5} chave={0.9} amb={0.9} rim={1.3} near={0.01} far={30}>
      <Interrogacao p={[PE8[0] - 0.3, 1.02, 0.12]} s={1.15 * interr} giro={0.3 * Math.sin((2 * PI * t) / 3.1)} />
    </CenaPele>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "POR QUE PARECE?", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// ---------- o fio em macro de ponta para baixo ----------
export const L9 = 1.6, R9 = 0.05;
/** um FioMacro pendurado: a ponta em (0, y0) e a haste subindo `L` */
const Pendurado: React.FC<{ y0?: number; x?: number; rot?: number; spin?: number; children: React.ReactNode }> = ({ y0 = 0, x = 0, rot = 0, spin = 0, children }) => (
  <group position={[x, y0, 0]} rotation={[0, 0, rot]}><group rotation={[0, spin, PI]}>{children}</group></group>
);
const fendaS09 = (t: number) => { const b = B.s09; return 0.2 + 0.1 * sst(t, b.t7, b.sobe) + 0.12 * sst(t, b.sobe, b.sobe + 0.4); };

// =====================================================================================================================
// S09 — PONTA DUPLA (macro, ponta para baixo): a ponta já aberta em Y, a fenda coral acesa; os dentes do zíper aparecem
// nos dois lados; a rachadura sobe mais 20%. T7 = travelling vertical acompanhando o topo da rachadura.
// =====================================================================================================================
export const cam09 = (f: number, t: number) => {
  const k = kTrans("T7", f), yA = mix(0.1, 0.4, k), yaw = mix(14, -8, k) * (PI / 180);
  return vivo(camMM(esf([0, yA, 0], mix(1.45, 1.25, k), yaw, (4 * PI) / 180), [0, yA, 0], 90), t, 0.0008);
};
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f, t);
  const ent = mola(t, b.entra - 0.05, 0.6), fenda = fendaS09(t), dentes = sst(t, b.dentes, b.dentes + 0.5);
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.6} />
    <Macro cam={cam} alvo={[0, 0.3, 0]} near={0.005}>
      <Pendurado y0={L9}><FioMacro L={L9} R={R9} chave="s09" t={t} fenda={fenda} abre={0.55 + 0.45 * ent} dentes={dentes} coral={1} ponta="reta" pulso={pulso(t, b.sobe, 0.4)} /></Pendurado>
      <PoeiraC c={[0, 0.3, 0.05]} tam={[0.6, 0.9, 0.4]} t={t} n={30} r={0.0022} k="s09" a={0.3} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "PONTA DUPLA", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — RACHA PRA CIMA: a haste com a fenda aberta embaixo; a fenda sobe mais um palmo, os dentes abrem em stagger de 4
// quadros, os dois ramos se afastam e o brilho coral pulsa. Câmera subindo devagar com o topo da fenda.
// =====================================================================================================================
export const fendaS10 = (t: number) => { const b = B.s10; return 0.42 + 0.22 * sst(t, b.sobe, b.sobe + 0.45); };
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { t, u } = useP(10), b = B.s10, fenda = fendaS10(t);
  const yA = mix(0.4, 0.6, sst(u, 0, 1)), cam = vivo(camMM(esf([0, yA, 0], 1.35, mix(-10, -22, u) * (PI / 180), (3 * PI) / 180), [0, yA, 0], 85), t, 0.0008);
  const ent = mola(t, b.entra - 0.05, 0.6), afasta = sst(t, b.afasta, b.afasta + 0.35);
  const dentes = 0.55 + 0.45 * Math.min(1, Math.floor(Math.max(0, (t - b.sobe) * FPS) / 4) / 10);
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.55} />
    <Macro cam={cam} alvo={[0, 0.5, 0]} near={0.005}>
      <Pendurado y0={L9}><group scale={[0.97 + 0.03 * ent, 1, 0.97 + 0.03 * ent]}><FioMacro L={L9} R={R9} chave="s10" t={t} fenda={fenda} abre={0.7 + 0.5 * afasta} dentes={dentes} coral={1} ponta="reta" pulso={Math.max(pulso(t, b.afasta, 0.35), 0.7 * pulso(t, b.afasta + 0.5, 0.35))} /></group></Pendurado>
      <PoeiraC c={[0, 0.5, 0.05]} tam={[0.6, 0.9, 0.4]} t={t} n={30} r={0.0022} k="s10" a={0.3} cor={CC.coralL} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "RACHA PRA CIMA", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — QUEBRA NO MEIO (zoom-punch no corte): o fio se dobra no topo da fenda e quebra; o pedaço de baixo cai girando,
// fragmentos minúsculos flutuam; T8 = órbita de 35° em volta do ponto da quebra; no fim o fio mais curto, ponta esfiapada.
// =====================================================================================================================
const YQ = 0.66;
export const estadoS11 = (t: number) => {
  const b = B.s11, dobra = sst(t, b.punch, b.quebra), q = Math.max(0, t - b.quebra);
  return { dobra, q, quebrou: t >= b.quebra, cai: 0.11 * q * q + 0.03 * q, spin: 1.3 * q, frag: sst(t, b.frag - 0.2, b.frag + 0.3) };
};
export const cam11 = (f: number, t: number) => {
  const k = kTrans("T8", f), yaw = mix(-6, 29, k) * (PI / 180), y = mix(YQ - 0.02, YQ - 0.1, k);
  return vivo(camMM(esf([0, y, 0], mix(1.35, 1.55, k), yaw, mix(4, -2, k) * (PI / 180)), [0, y, 0], 80), t, 0.0008);
};
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f, t), e = estadoS11(t);
  const fragItens = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * 2 * PI, r = 0.02 + 0.07 * e.frag * (0.5 + 0.5 * ((i * 37) % 11) / 11);
    return { p: [r * Math.cos(a), YQ - 0.01 + 0.03 * Math.sin(a * 2) - 0.02 * e.q, 0.6 * r * Math.sin(a)] as Vec3, rot: [a + t, 0.5 * i, t * 0.7] as Vec3, s: (e.quebrou ? 0.006 + 0.004 * (i % 3) : 0) * Math.min(1, e.q * 6) };
  });
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.55} />
    <Macro cam={cam} alvo={[0, YQ, 0]} near={0.005}>
      {/* a parte de cima (fica): a ponta nova esfiapada depois da quebra */}
      <Pendurado y0={L9}><FioMacro L={L9 - YQ} R={R9} chave="s11a" t={t} fenda={e.quebrou ? 0.05 * Math.min(1, e.q * 5) + 0.001 : 0} abre={1} coral={1} ponta={e.quebrou ? "esfiapada" : "reta"} escamas /></Pendurado>
      {/* o pedaço de baixo: dobra no ponto da quebra e depois cai girando */}
      <group position={[0.02 * e.q, YQ - e.cai, 0.04 * e.q]} rotation={[0.4 * e.spin, 0, -0.45 * e.dobra - 0.9 * e.spin]}>
        <group rotation={[0, 0.6 * e.spin, PI]}><FioMacro L={YQ} R={R9} chave="s11b" t={t} fenda={YQ - 0.03} abre={1.1} dentes={1} coral={1} ponta="reta" pulso={pulso(t, b.punch, 0.5)} /></group>
      </group>
      {e.quebrou ? <HaloC p={[0, YQ, 0.06]} r={0.16 * (1 - lin(t, b.quebra, b.quebra + 0.8)) + 0.02} cor={CC.coral} a={0.8 * (1 - lin(t, b.quebra, b.quebra + 0.9))} k="s11q" frente /> : null}
      <Fragmentos itens={fragItens} k="s11" />
      <PoeiraC c={[0, YQ, 0.05]} tam={[0.6, 0.8, 0.4]} t={t} n={30} r={0.0022} k="s11" a={0.3} cor={CC.coralL} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "QUEBRA NO MEIO", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — PERDE O QUE GANHOU: a régua e o fio danificado (ponta esfiapada coral); o brilho menta sobe pela base e o fio
// ganha embaixo, mas a ponta solta um pedaço coral e o comprimento volta à mesma marca, que pulsa parada.
// =====================================================================================================================
export const TOPO12 = 0.34;
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t, u } = useP(12), b = B.s12, ent = mola(t, b.entra - 0.05, 0.6);
  const ps = pulsos(t, EXTRA12), cam = vivo(camMM(esf([0.035, 0.22 + 0.025 * somaP(ps), 0], mix(0.66, 0.6, u) * (1 - 0.11 * somaP(ps)), (mix(16, 8, u) + 7 * somaP(ps, true)) * (PI / 180), (5 + 4 * somaP(ps)) * PI / 180), [0.035, 0.22 + 0.025 * somaP(ps), 0], 50), t, 0.0008);
  const ganha = sst(t, b.ganha, b.ganha + 0.5), perde = t >= b.perde, q = Math.max(0, t - b.perde);
  const topo = TOPO12 + 0.03 * ganha - 0.03 * sst(t, b.perde, b.perde + 0.12);
  const marcaP = Math.max(pulso(t, b.marca, 0.45), 0.6 * pulso(t, b.marca + 0.6, 0.45));
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.6} />
    <Macro cam={cam} alvo={[0, 0.15, 0]} area={0.7}>
      <Couro chave="s12" />
      <Raiz p={[0, 0, 0]} t={t} pulso={pulsoRaiz(f)} luz={0.5} fioAte={topo - 0.06} k="s12" rFio={0.0075} sobe={Math.max(pulso(t, b.ganha, 0.6), 0.5 * pulso(t, b.ganha + 0.5, 0.6))} />
      <group position={[0, topo - 0.075, 0]} scale={0.08}><FioY base={[0, 0, 0]} alt={0.95} garfo={0.35} abre={1.6} r={0.094} t={t} balanca={pulso(t, b.perde - 0.1, 0.4)} corre={perde ? lin(t, b.perde, b.perde + 0.4) : -1} /></group>
      {perde ? <group position={[0.015 * q + 0.004, topo + 0.01 - 0.15 * q * q, 0.02 * q]} rotation={[0.9 * q, 0.3, 2.2 * q]}>
        <mesh><cylinderGeometry args={[0.006, 0.0045, 0.035, 8]} /><meshPhysicalMaterial color={CC.coral} emissive={CC.coralF} emissiveIntensity={0.35} roughness={0.3} clearcoat={1} /></mesh>
      </group> : null}
      <Regua p={[0.075 + 0.25 * (1 - ent), 0, 0.02]} rotY={-0.25} s={1} marca={0.0} acende={0} marca2={TOPO12} corMarca2={CC.mant} pulso2={marcaP} />
      <PoeiraC c={[0, 0.25, 0.05]} tam={[0.6, 0.5, 0.3]} t={t} n={40} r={0.0032} k="s12" a={0.4} />
      <Fragmentos itens={faiscas(t, [0, topo, 0.01], EXTRA12, 12, 0.1, 0.006)} k="s12f" cor={CC.coralL} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "PERDE O QUE GANHOU", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — CORTA O ESTRAGADO (o 3D mais caprichado; o payoff): a tesoura de aço entra de lado acima da fenda e fecha; a
// parte estragada cai girando com a fenda apagando em menta; T9 = push-in ao longo do fio até a ponta nova, reta, lisa,
// selada com o anel menta e brilhando.
// =====================================================================================================================
const F13 = 0.4, YC13 = F13 + 0.09;
export const cam13 = (f: number, t: number) => {
  const k = kTrans("T9", f), a: Vec3 = [0, mix(0.4, YC13 - 0.01, k), 0];
  return vivo(camMM(esf(a, mix(1.9, 0.95, k), mix(22, -14, k) * (PI / 180), mix(4, -16, k) * (PI / 180)), a, 85), t, 0.0006);
};
export const S13: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(13), b = B.s13, cam = cam13(f, t);
  const entra = mola(t, b.entra - 0.05, 0.6), fecha = bat(t, b.corta - 8 / FPS, 10), cortou = t >= b.corta, q = Math.max(0, t - b.corta);
  const abre = cortou ? 0.55 * sst(t, b.corta + 0.15, b.corta + 0.6) : 0.85 * (1 - fecha);
  const sai = sst(t, b.corta + 0.5, b.corta + 1.1);
  const menta = sst(t, b.apaga, b.apaga + 0.35), selado = sst(t, b.corta + 0.1, b.apaga + 0.3);
  const brilha = Math.max(pulso(t, b.apaga, 0.6), 0.8 * pulso(t, b.fimT9 - 0.35, 0.6));
  const sparks = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * PI + 0.3, r = 0.03 + 0.16 * lin(t, b.corta, b.corta + 0.9) * (0.6 + 0.4 * ((i * 7) % 5) / 5); return { p: [r * Math.cos(a), YC13 + 0.4 * r * Math.sin(a) - 0.02 * q, 0.5 * r * Math.sin(a)] as Vec3, rot: [a, i, t] as Vec3, s: cortou ? 0.007 * (1 - lin(t, b.corta + 0.4, b.corta + 1.1)) : 0 }; });
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.75} />
    <Macro cam={cam} alvo={[0, YC13, 0]} near={0.004}>
      {cortou ? (<>
        <Pendurado y0={L9}><FioMacro L={L9 - YC13} R={R9} chave="s13a" t={t} ponta="selada" selado={selado} perola={lin(t, b.apaga, b.apaga + 0.5) < 1 && t >= b.apaga ? lin(t, b.apaga, b.apaga + 0.5) : -1} /></Pendurado>
        <group position={[0.03 * q, YC13 - 0.14 * q * q - 0.04 * q, 0.05 * q]} rotation={[0.5 * q, 0, -1.1 * q]}>
          <group rotation={[0, 0.7 * q, PI]}><FioMacro L={YC13} R={R9} chave="s13b" t={t} fenda={F13} abre={1.1} dentes={1} coral={1 - menta} menta={menta} ponta="reta" /></group>
        </group>
      </>) : <Pendurado y0={L9}><FioMacro L={L9} R={R9} chave="s13" t={t} fenda={F13} abre={1.1} dentes={1} coral={1} ponta="reta" pulso={pulso(t, b.t9, 0.5)} /></Pendurado>}
      <Tesoura p={[0.42 + 0.6 * (1 - entra) + 0.8 * sai, YC13 + 0.004, 0.03]} rot={[0, -0.32, 0.0]} s={1.25} abre={abre} borda={0.6 + 0.4 * fecha} corre={cortou ? lin(t, b.corta, b.corta + 0.45) : -1} />
      {cortou ? <HaloC p={[0, YC13, 0.07]} r={0.12 + 0.05 * brilha} cor={CC.menta} a={0.35 + 0.5 * brilha} k="s13h" frente /> : null}
      <Fragmentos itens={sparks} k="s13" cor={CC.mentaL} />
      <PoeiraC c={[0, YC13, 0.05]} tam={[0.7, 0.7, 0.4]} t={t} n={44} r={0.0026} k="s13" a={0.35} cor={CC.mentaL} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "CORTA O ESTRAGADO", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — PARA DE QUEBRAR: a régua e o fio saudável; o brilho menta sobe pela base e a marca sobe junto, mais um degrau;
// a ponta lisa brilha em pérola e a câmera inclina 3°.
// =====================================================================================================================
export const S14: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t, u } = useP(14), b = B.s14, ent = mola(t, b.entra - 0.05, 0.6);
  const rol = (3 * PI) / 180 * sua(t, b.brilha, b.brilha + 0.5);
  const ps = pulsos(t, EXTRA14), cam = vivo(camMM(esf([0.035, 0.24 + 0.025 * somaP(ps), 0], mix(0.66, 0.6, u) * (1 - 0.11 * somaP(ps)), (mix(-14, -6, u) + 7 * somaP(ps, true)) * (PI / 180), (5 + 4 * somaP(ps)) * PI / 180), [0.035, 0.24 + 0.025 * somaP(ps), 0], 50, rol), t, 0.0008);
  const topo = 0.3 + 0.04 * sst(t, b.sobe, b.sobe + 0.4) + 0.04 * sst(t, b.degrau, b.degrau + 0.35);
  const br = pulso(t, b.brilha, 0.6);
  return (<AbsoluteFill>
    <Fundo cam={cam} borra={40} luz={0.7} />
    <Macro cam={cam} alvo={[0, 0.15, 0]} area={0.7}>
      <Couro chave="s14" />
      <Raiz p={[0, 0, 0]} t={t} pulso={pulsoRaiz(f)} luz={0.7} fioAte={topo} k="s14" rFio={0.0075} sobe={Math.max(pulso(t, b.sobe, 0.6), pulso(t, b.degrau, 0.6))} />
      <HaloC p={[0, topo, 0.02]} r={0.035 + 0.05 * br} cor={CC.perola} a={0.3 + 0.6 * br} k="s14p" frente />
      <Regua p={[0.075 - 0.25 * (1 - ent), 0, 0.02]} rotY={0.25} s={1} marca={0.0} acende={0} marca2={topo} corMarca2={CC.menta} pulso2={Math.max(pulso(t, b.sobe, 0.4), pulso(t, b.degrau, 0.4))} />
      <PoeiraC c={[0, 0.25, 0.05]} tam={[0.6, 0.5, 0.3]} t={t} n={40} r={0.0032} k="s14" a={0.4} cor={CC.mentaL} />
      <Fragmentos itens={faiscas(t, [0, topo, 0.01], EXTRA14, 12, 0.1, 0.006)} k="s14f" cor={CC.mentaL} />
    </Macro>
    <Rotulos t={t} mostra={txt} lista={[[b.texto, "PARA DE QUEBRAR", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — O LOOP: começa no bulbo menta (o mesmo couro do gancho), pulsando calmo; T10 = a câmera sobe ao longo do fio,
// atravessa a pele e chega EXATAMENTE em CAM0 no quadro 1859; a tesoura entra por cima abrindo em câmera lenta até o
// estado do quadro 0. Todas as fases em τ = f − 1859 (o último quadro É o quadro 0).
// =====================================================================================================================
const AB15: Vec3 = [0, -RAIZ.prof + 0.05, 0];
export const CAM15: Cam = camMM(esf(AB15, 0.55, (5 * PI) / 180, (3 * PI) / 180), AB15, 85);
export const cam15 = (f: number) => {
  const k = kTrans("T10", f), ps = pulsos(f / FPS, EXTRA15), e = (1 - k) * somaP(ps), c = mixCamM(CAM15, CAM0, k);
  if (e === 0) return c;
  return { ...c, pos: [c.pos[0] + 0.03 * (1 - k) * somaP(ps, true), c.pos[1] + 0.02 * e, c.pos[2] - 0.1 * e] as Vec3 };
};
export const S15: React.FC<PropsCena> = () => {
  const { f, t } = useP(15), b = B.s15, tau = f - 1859;
  const entra = sua(t, b.tesoura, 30.95);
  return <GanchoCena f={f} cam={cam15(f)} tau={tau} estado0 abre={mix(1.0, ABRE0, entra)} tesDy={0.45 * (1 - entra)} />;
};
