// Cenas 3D sem o Palito do Short "estalar o pescoço": S02 (a articulação entre duas vértebras: as superfícies se
// separam e a bolha de gás SURGE e FICA no líquido sinovial; T1 = mergulho pela lateral do pescoço + órbita de 35°),
// S03 (a coluna cervical de lado, a cápsula acende com contorno azul-claro; T2 = travelling vertical subindo), S04 (a
// coluna de trás, a artéria vertebral pelos buraquinhos; o tranco dobra a artéria, contorno coral; T3 = órbita de 40°),
// S05 (cabeça e pescoço em corte, de perfil: a artéria leva os pontinhos de luz até o cérebro; T4 = guindaste subindo;
// zoom-punch único no corte) e S06 (a marquinha e o coágulo na artéria; a parte de trás do cérebro perde brilho sob o
// véu cinza-azulado; T5 = push-in lento pela artéria).
// MUNDO: a coluna em (0,0,0), y para cima (C7 em y = 0 … C1 em y = 3,3), frente do corpo para +z, lado direito +x.
// Câmeras = funções fechadas do quadro (camNN), conferidas em scripts/pescoco_checa.mts (≤ 90 °/s e ≤ 3 m/s reais).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { AnelImpacto } from "../../kit/pele/bolha";
import { Halo3D } from "../../kit/sono/base";
import { Arteria, CEREBRO, CP, CabecaCorte, Cerebro, Coagulo, Coluna, ContornoDobra, ESCALA_COLUNA, FACETA, PASSO, PontosSangue, Veu, arteriaCurva, arteriaPt, uDobra, yVert, type ArtEst } from "../../kit/pescoco/base";
import { Bokeh, CenaBo, Vinheta } from "./cena";
import { Rotulo, RotuloSeq, bat, camMM, golpe, graus, mola, sua, useP } from "./comum";
import { B, FPS, QI, TRANS, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (para a checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: ESCALA_COLUNA, 3: ESCALA_COLUNA, 4: ESCALA_COLUNA, 5: ESCALA_COLUNA, 6: ESCALA_COLUNA };
/** entrada de plano: a câmera chega ~7% mais perto com mola (0,8 de amortecimento) — nada parado no corte */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** passos de câmera nas batidas: a cada batida a câmera chega ~3% mais perto (rampa de 18 quadros, sem volta) */
const passos = (t: number, ts: number[], a = 0.03) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
/** câmera numa esfera em volta de c (yaw 0 = em +z; + gira para +x) */
const orb = (c: Vec3, r: number, yaw: number, el: number, mm: number): Cam => camMM([c[0] + r * Math.sin(yaw) * Math.cos(el), c[1] + r * Math.sin(el), c[2] + r * Math.cos(yaw) * Math.cos(el)], c, mm);

// =====================================================================================================================
// S02 — a articulação (lado direito, entre a vértebra 3 e a 4): duas superfícies lisas encostadas dentro da cápsula; elas
// se separam e a bolha de gás azul-clara surge de uma vez e fica. T1 = mergulho + órbita de 35°.
// =====================================================================================================================
export const J2 = { i: 3, lado: 1 as const };
export const J2C: Vec3 = [FACETA.x, yVert(J2.i) + PASSO / 2, FACETA.z];
export const cam02 = (f: number): Cam => {
  const t = f / FPS, b = B.s02, k = kTrans("T1", f), en = entra(f, 2, b.entra), pre = sstF(f, QI(2), TRANS.T1.a), pa = passos(t, [b.encostadas, b.brilha], 0.035);
  const r = mix(2.5 * (1 - 0.1 * pre), 0.62, k) * (1 + 0.07 * en) * (1 - pa * (1 - k)), yaw = graus(mix(96 + 4 * pre, 135, k)), el = graus(mix(12, 8, k));
  return orb([J2C[0], J2C[1] - 0.02 * k, J2C[2]], r, yaw, el, 35);
};
export const estadoArt02 = (t: number) => {
  const b = B.s02;
  return { sep: mola(t, b.separa, 0.35, 0.8), bolha: bat(t, b.bolha, 12), brilho: 0.25 + 0.75 * sua(t, b.brilha, b.brilha + 0.3), contorno: 0, pulso: golpe(t, b.pulsa, 0.12, 0.5) + 0.35 * (0.5 + 0.5 * Math.sin((2 * PI * t) / 0.5)) * c01((t - b.pulsa) / 0.3), balanca: 0.3 * golpe(t, b.separa, 0.08, 0.6), t };
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), e = estadoArt02(t);
  const ap = Array(7).fill(1);
  // as superfícies "aparecem": a cápsula, de início leitosa, clareia e o osso acende
  const rev = sua(t, b.encostadas, b.encostadas + 0.35);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={J2C} area={2.2}>
      <Bokeh c={J2C} fase={f} esc={0.7} />
      <Coluna e={{ ap, capsula: { i: J2.i, lado: J2.lado, e: { ...e, ent: 1 } }, brilho: 0.15 * rev }} k="s02" />
      {/* a cápsula leitosa por fora, que clareia (borda macia) */}
      <Halo3D p={J2C} r={0.22} cor={CP.pessegoL} a={0.5 * (1 - rev)} k="s02lei" />
      <Halo3D p={J2C} r={0.36} cor={CP.dourado} a={0.35 * sua(t, b.brilha, b.brilha + 0.3) * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30))} k="s02liq" />
      <AnelImpacto p={J2C} n={[1, 0, -1]} k={c01((t - b.separa) / 0.6)} R={0.22} kk="s02a" cor={CP.claro} />
      <AnelImpacto p={J2C} n={[1, 0, -1]} k={c01((t - b.bolha) / 0.6)} R={0.3} kk="s02b" cor={CP.claro} />
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.bolha, "BOLHAS DE GÁS", "claro"], [b.texto2, "NO LÍQUIDO SINOVIAL", "claro"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — a coluna cervical de lado (sete vértebras); a cápsula entre a vértebra 4 e a 5 (lado direito) acende com o
// contorno azul-claro, com o líquido dourado-claro e a bolha dentro. T2 = travelling vertical subindo pela coluna.
// =====================================================================================================================
export const J3 = { i: 4, lado: 1 as const };
export const J3C: Vec3 = [FACETA.x, yVert(J3.i) + PASSO / 2, FACETA.z];
export const cam03 = (f: number): Cam => {
  const t = f / FPS, b = B.s03, k = kTrans("T2", f), en = entra(f, 3, b.entra), pre = sstF(f, QI(3), TRANS.T2.a), pa = passos(t, [b.vertebras], 0.03);
  const y = mix(mix(1.1, 1.3, pre), J3C[1], k), r = mix(6.2, 3.0, k) * (1 + 0.07 * en) * (1 - pa), yaw = graus(mix(74, 82, k) + 6 * sua(t, b.gira, b.gira + 0.6));
  return camMM([r * Math.sin(yaw), y + mix(0.5, 0.25, k), -0.3 + r * Math.cos(yaw)], [0.1, y, -0.3], 35);
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f);
  const sl = 1 - mola(t, b.entra - 0.04, 0.6);
  const ap = Array.from({ length: 7 }, (_, i) => 0.9 + 0.1 * bat(t, b.vertebras + 0.07 * i, 12));
  const acende = Array.from({ length: 7 }, (_, i) => golpe(t, b.vertebras + 0.07 * i, 0.1, 0.35));
  const gi = Array(7).fill(graus(22) * sua(t, b.gira, b.gira + 0.8));
  const ct = sua(t, b.capsula, b.capsula + 0.25) * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30));
  const e = { sep: 0.55, bolha: 1, brilho: 0.5, contorno: ct, pulso: golpe(t, b.balanca, 0.1, 0.5), balanca: 0.15 + golpe(t, b.balanca, 0.1, 0.6), t };
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 1.6, 0]} area={3}>
      <Bokeh c={[0, 1.6, 0]} fase={f} esc={0.9} />
      <group position={[0, -0.9 * sl, 0]}>
        <Coluna e={{ ap, giro: gi, capsula: { i: J3.i, lado: J3.lado, e }, brilho: 0 }} k="s03" />
        {acende.map((a, i) => <Halo3D key={i} p={[0, yVert(i), 0.1]} r={0.75} cor={CP.marfim} a={0.3 * a} k={`s03h${i}`} />)}
        <Halo3D p={[J3C[0] * Math.cos(gi[4]) + J3C[2] * Math.sin(gi[4]), J3C[1], -J3C[0] * Math.sin(gi[4]) + J3C[2] * Math.cos(gi[4])]} r={0.55} cor={CP.claro} a={0.45 * sua(t, b.capsula, b.capsula + 0.25) + 0.3 * golpe(t, b.texto, 0.1, 0.4)} k="s03c" />
      </group>
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="ENTRE AS VÉRTEBRAS" tom="claro" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — a coluna vista de trás com as duas artérias vertebrais; o tranco gira a coluna além do limite, a vértebra
// encosta na artéria e a parede se dobra (contorno coral pulsando). T3 = órbita de 40° de trás para a lateral.
// =====================================================================================================================
const W_GIRO = [0, 0.08, 0.2, 0.38, 0.6, 0.82, 1];
export const giro04 = (t: number) => { const b = B.s04, tr = graus(38) * mola(t, b.tranco, 0.45, 0.75) * (1 - 0.85 * sua(t, b.volta, b.volta + 0.6)); return W_GIRO.map((w) => w * tr); };
export const dobra04 = (t: number) => { const b = B.s04; return bat(t, b.dobra, 14) * (1 - 0.7 * sua(t, b.volta, b.volta + 0.6)); };
export const cam04 = (f: number): Cam => {
  const t = f / FPS, b = B.s04, k = kTrans("T3", f), en = entra(f, 4, b.entra), pre = sstF(f, QI(4), TRANS.T3.a), pa = passos(t, [b.arteria, b.tranco, b.dobra], 0.025);
  const yaw = graus(mix(186 - 4 * pre, 142, k)), r = mix(5.6, 4.3, k) * (1 + 0.07 * en) * (1 - pa);
  return orb([0.2 * k, 2.15, -0.1], r, yaw, graus(mix(10, 6, k)), 35);
};
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f), gi = giro04(t), d = dobra04(t);
  const cresce = 0.74 * sua(t, b.arteria, b.arteria + 0.55);
  const aD: ArtEst = { lado: 1, giro: gi, dobra: d, cresce, brilho: 0.3 * golpe(t, b.arteria, 0.12, 0.6) }, aE: ArtEst = { lado: -1, giro: gi, dobra: 0, cresce };
  const pul = golpe(t, b.pulsa, 0.12, 0.45) + 0.6 * (0.5 + 0.5 * Math.sin((2 * PI * f) / 30)) * c01((t - b.dobra) / 0.3);
  const contOp = sua(t, b.dobra, b.dobra + 0.2);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 1.6, 0]} area={3}>
      <Bokeh c={[0, 1.6, 0]} fase={f} esc={0.9} />
      <Coluna e={{ giro: gi }} k="s04" />
      <Arteria a={aD} k="s04d" />
      <Arteria a={aE} k="s04e" />
      <ContornoDobra a={aD} k="s04" op={contOp} pulso={pul} />
      <AnelImpacto p={[0, yVert(6) + 0.2, -0.9]} n={[0, 1, 0]} k={c01((t - b.tranco) / 0.6)} R={1.1} kk="s04t" cor={CP.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.dobra} texto="TRANCO NA ARTÉRIA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — cabeça e pescoço em corte de vidro pêssego, de perfil: a artéria vertebral sobe pelo pescoço, entra na base do
// crânio e chega ao cérebro; pontinhos de luz coral-clara sobem por ela. T4 = guindaste subindo do pescoço ao cérebro.
// =====================================================================================================================
const A5D: ArtEst = { lado: 1, dobra: 0.25 }, A5E: ArtEst = { lado: -1 };
export const cam05 = (f: number): Cam => {
  const t = f / FPS, b = B.s05, k = kTrans("T4", f), pre = sstF(f, QI(5), TRANS.T4.a), pa = passos(t, [b.acende, b.pontos, b.texto], 0.025);
  const y = mix(mix(1.6, 2.0, pre), 4.7, k), r = mix(10.5, 8.2, k) * (1 - pa);
  return camMM([r * Math.sin(graus(76)), y + 0.6, 0.0 + r * Math.cos(graus(76))], [0, y, -0.15], 35);
};
/** a frente dos pontinhos (u máximo já alcançado) */
const frente05 = (t: number) => mix(0.04, 1, sua(t, B.s05.pontos, B.s05.texto + 0.05));
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f);
  const ac = sua(t, b.acende, b.acende + 0.3), opP = sua(t, b.pontos, b.pontos + 0.15), fr = frente05(t);
  const cb = golpe(t, b.brilha, 0.15, 0.8) + 0.35 * sua(t, b.texto, b.texto + 0.4);
  const vel = 0.55 + 0.25 * sua(t, b.sobem, b.sobem + 0.2);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 3, 0]} area={5}>
      <Bokeh c={[0, 3, 0]} fase={f} esc={1.4} />
      <Coluna e={{}} k="s05" articulacoes={false} />
      <Cerebro k="s05" brilho={cb} />
      <Arteria a={{ ...A5D, op: 0.45 + 0.45 * ac, brilho: 0.15 + 0.7 * ac }} k="s05d" />
      <Arteria a={{ ...A5E, op: 0.35 + 0.35 * ac, brilho: 0.4 * ac }} k="s05e" />
      <PontosSangue a={A5D} t={t} n={16} vel={vel} op={opP} k="s05" u1={fr} r={0.05} />
      <CabecaCorte k="s05" op={0.2} />
      <Halo3D p={arteriaPt(A5D, 0.35)} r={1.2} cor={CP.arteria} a={0.45 * golpe(t, b.acende, 0.15, 0.6)} k="s05a" />
      <AnelImpacto p={[0.3, CEREBRO[1] - 0.2, CEREBRO[2] - 0.5]} n={[1, 0, 0]} k={c01((t - b.texto) / 0.6)} R={1.3} kk="s05b" cor={CP.coralL} />
      <AnelImpacto p={[0.3, CEREBRO[1] - 0.2, CEREBRO[2] - 0.5]} n={[1, 0, 0]} k={c01((t - b.brilha) / 0.6)} R={1.6} kk="s05c" cor={CP.lavanda} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="LEVA SANGUE AO CÉREBRO" tom="claroC" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — o close da artéria na entrada do crânio (no ponto dobrado): a marquinha coral por dentro e o coágulo vinho-escuro
// segura parte dos pontinhos; a parte de trás do cérebro perde brilho (véu cinza-azulado de borda macia).
// T5 = push-in lento pela artéria até o ponto do coágulo.
// =====================================================================================================================
const A6: ArtEst = { lado: 1, dobra: 0.25 };
/** u do coágulo: onde a artéria entra na base do crânio (y ≈ 4,0) */
export const U_COAG = (() => { const c = arteriaCurva(A6); let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { const d = Math.abs(c.getPointAt(i / 400).y - 4.0); if (d < bd && i / 400 > 0.55) { bd = d; best = i / 400; } } return best; })();
export const P_COAG = arteriaPt(A6, U_COAG);
export const cam06 = (f: number): Cam => {
  const t = f / FPS, b = B.s06, k = kTrans("T5", f), en = entra(f, 6, b.entra), pre = sstF(f, QI(6), TRANS.T5.a), pa = passos(t, [b.marca, b.coagulo], 0.03);
  const dir: Vec3 = [0.78, -0.42, 0.42], n = Math.hypot(...dir), dist = mix(mix(4.6, 4.3, pre), 1.55, k) * (1 + 0.07 * en) * (1 - pa);
  const alvo = lerp3([P_COAG[0] * 0.5, P_COAG[1] + 0.55, P_COAG[2] - 0.1], P_COAG, k);
  return camMM([alvo[0] + (dir[0] / n) * dist, alvo[1] + (dir[1] / n) * dist, alvo[2] + (dir[2] / n) * dist], [alvo[0], alvo[1] + 0.35 * (1 - k), alvo[2]], 35);
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f);
  const marca = bat(t, b.marca, 14), coag = mola(t, b.coagulo, 0.45, 0.8), passa = mix(1, 0.3, sua(t, b.coagulo, b.coagulo + 0.4));
  const veu = sua(t, b.texto2, b.texto2 + 0.4);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={P_COAG} area={3}>
      <Bokeh c={[0, 3.5, 0]} fase={f} esc={1.2} />
      <Coluna e={{}} k="s06" articulacoes={false} />
      <Cerebro k="s06" brilho={0.35 * (1 - 0.8 * veu)} />
      <Arteria a={{ ...A6, op: 0.62 }} k="s06d" />
      <Arteria a={{ lado: -1, op: 0.4 }} k="s06e" />
      <PontosSangue a={A6} t={t} n={22} vel={0.6} op={1} k="s06" para={coag > 0.05 ? U_COAG : undefined} passa={passa} r={0.04} />
      <Coagulo a={A6} u={U_COAG} marca={marca} coag={coag} k="s06" />
      <CabecaCorte k="s06" op={0.16} />
      <Veu p={[0.4, CEREBRO[1] - 0.1, CEREBRO[2] - 0.75]} r={1.25} a={0.62 * veu} k="s06" />
      <AnelImpacto p={P_COAG} n={[0.8, -0.4, 0.4]} k={c01((t - b.marca) / 0.6)} R={0.32} kk="s06a" cor={CP.coral} />
      <AnelImpacto p={P_COAG} n={[0.8, -0.4, 0.4]} k={c01((t - b.coagulo) / 0.6)} R={0.4} kk="s06b" cor={CP.coral} />
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.marca, "RARO", "coral"], [b.texto2, "PODE CAUSAR UM DERRAME", "coral"]]} mostra={txt} />
  </AbsoluteFill>);
};
void uDobra; void THREE;
