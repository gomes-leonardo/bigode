// Cenas 3D sem o Palito do Short "cabelo branco (arrancar)": S02 (o couro cabeludo em corte de vidro pêssego com seis
// folículos em forma de saco, cada um com o seu fio; as linhas pontilhadas entre eles aparecem e somem: "1 folículo =
// 1 fio", não avisa os vizinhos; T1 = mergulho pelo couro cabeludo + órbita de 35° até o folículo do fio branco), S03
// (dentro do folículo castanho: os melanócitos em estrela marrom-dourados soltam os grãozinhos de melanina no fio; T2 =
// dolly até o bulbo), S04 (os melanócitos param e ficam cinza-claros; o fio novo sai branco e a junção sobe; T3 = órbita
// de 30°), S05 (a pinça arranca o fio branco com o bulbo; o folículo vazio faz um fio branco novo, que cresce; T4 =
// guindaste subindo), S06 (arrancos repetidos: o véu coral, o folículo estreita e entorta; T5 = push-in; zoom-punch no
// corte) e S07 (o fio volta fino, o folículo fecha e cicatriza cinza-claro; T6 = guindaste até a superfície vista de
// cima, com a falha lisa e o contorno coral fino).
// MUNDO (1 unidade = 1 mm): a superfície do couro cabeludo em y = 0, a face de corte em z = 0 (o corte abre para +z),
// os folículos com o topo em (x, 0, 0) e o fundo em y = −3,3. Câmeras = funções fechadas do quadro (camNN).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { AnelImpacto } from "../../kit/pele/bolha";
import { Veu } from "../../kit/pescoco/base";
import { CBr, CortePele, ESCALA_MM, Fio3D, Foliculo, Graos, Halo3D, Melanocito, Papila, Pinca, Pontilhado, Superficie, eixoFol, type FolEstado } from "../../kit/cabelo/branco";
import { Bokeh, CenaBo, Vinheta } from "./cena";
import { Rotulo, RotuloSeq, bat, camMM, golpe, graus, mola, sua, useP } from "./comum";
import { B, FPS, QI, TRANS, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: ESCALA_MM, 3: ESCALA_MM, 4: ESCALA_MM, 5: ESCALA_MM, 6: ESCALA_MM, 7: ESCALA_MM };
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
const passos = (t: number, ts: number[], a = 0.03) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
/** câmera numa esfera em volta de c (yaw 0 = em +z, de frente para a face de corte; + gira para +x) */
const orb = (c: Vec3, r: number, yaw: number, el: number, mm = 35): Cam => camMM([c[0] + r * Math.sin(yaw) * Math.cos(el), c[1] + r * Math.sin(el), c[2] + r * Math.cos(yaw) * Math.cos(el)], c, mm);

// ---------- o corte do couro cabeludo ----------
export const FX = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
export const I_BRANCO = 3, I_CAST = 2;
const XB = FX[I_BRANCO], XC = FX[I_CAST];
const L_FOL = 3.3, Y_PAP = -3.02, Y_RAIZ = -2.82, Y_FORA = 2.5;
const Pele: React.FC<{ k: string; s?: number; x0?: number; x1?: number; z0?: number }> = ({ k, s = 1, x0 = -4.4, x1 = 4.4, z0 = -1.6 }) => <CortePele x0={x0} x1={x1} z0={z0} z1={0} y0={-4.2} k={k} s={s} />;
/** o fio de um folículo: da raiz (perto da papila) até `ate` (y), saindo da pele com uma leve inclinação */
const ptsFio = (x: number, de: number, ate: number, t: number, i: number, e: FolEstado = {}): Vec3[] => {
  const n = 7, bal = 0.06 * Math.sin((2 * PI * t) / (98 / 60) + i);
  return Array.from({ length: n }, (_, j) => { const y = mix(de, ate, j / (n - 1)); if (y <= 0) { const u = c01(-y / L_FOL); return [eixoFol([x, 0, 0], e, u)[0], y, 0.0]; } const s = y / Y_FORA; return [x + (0.22 + bal) * s * s * Y_FORA, y, 0.1 * s]; });
};
/** um folículo completo (saco + papila) */
const FolCompleto: React.FC<{ x: number; e?: FolEstado; k: string; pap?: number; papCinza?: number }> = ({ x, e = {}, k, pap = 1, papCinza = 0 }) => <>
  <Foliculo p={[x, 0, 0]} e={{ L: L_FOL, ...e }} k={k} />
  <Papila p={[x + (e.torto ? eixoFol([0, 0, 0], e, 0.92)[0] : 0), Y_PAP, 0]} s={0.24 * pap * (1 - 0.6 * (e.fecha ?? 0))} k={k} cinza={papCinza} brilho={0.25 + 0.3 * (e.brilho ?? 0)} />
</>;

// =====================================================================================================================
// S02 — seis folículos, cada um com o seu fio (cinco castanhos, um branco); as linhas pontilhadas aparecem e somem.
// =====================================================================================================================
const C02A: Vec3 = [0, -0.6, 0], C02B: Vec3 = [XB, -1.7, 0];
export const cam02 = (f: number): Cam => {
  const t = f / FPS, b = B.s02, k = kTrans("T1", f), en = entra(f, 2, b.entra), pre = sstF(f, QI(2), TRANS.T1.a), pa = passos(t, [b.foliculos, b.destaca], 0.035);
  const c = lerp3([C02A[0], C02A[1] + 0.3 * pre, C02A[2]], C02B, k), r = mix(12.5 * (1 - 0.06 * pre), 6.2, k) * (1 + 0.07 * en) * (1 - pa * (1 - k) - passos(t, [b.texto, b.pontos], 0.03) * k);
  return orb(c, r, graus(mix(-6 + 4 * pre, 29, k)), graus(mix(34, 4, k)));
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const sobe = mola(t, b.entra - 0.06, 0.6), pont = sua(t, b.pontos, b.pontos + 0.4) * (1 - sua(t, b.quietos, b.quietos + 0.35)), prog = sua(t, b.pontos, b.pontos + 0.45);
  const dest = sua(t, b.destaca, b.destaca + 0.3);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, -1.5, 0]} area={6}>
      <Bokeh c={[0, -1.5, 0]} fase={f} esc={1.5} />
      <group position={[0, -1.2 * (1 - sobe), 0]}>
        <Pele k="s02" />
        {FX.map((x, i) => { const acende = golpe(t, b.foliculos + 0.06 * i, 0.1, 0.4), br = i === I_BRANCO, quieto = sua(t, b.quietos, b.quietos + 0.4) * (br ? 0 : 1);
          return <group key={i}>
            <FolCompleto x={x} e={{ brilho: acende + (br ? 0.6 * dest : 0) - 0.15 * quieto }} k={`s02${i}`} />
            <Fio3D pts={ptsFio(x, Y_RAIZ, Y_FORA * (0.82 + 0.18 * ((i * 7) % 5) / 4), t, i)} r={0.07} cor={br ? CBr.branco : CBr.castanho} k={`s02f${i}`} bulbo={1} rb={0.2} emis={br ? 0.45 + 0.4 * dest : 0.2} />
          </group>; })}
        {FX.slice(0, -1).map((x, i) => <Pontilhado key={i} a={[x + 0.25, -1.6, 0.05]} b={[FX[i + 1] - 0.25, -1.6, 0.05]} alt={0.35} prog={prog} op={pont * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30 + i))} k={`s02p${i}`} r={0.045} />)}
        <Halo3D p={[XB, -1.5, 0.1]} r={1.6} cor={CBr.branco} a={0.22 * dest} k="s02hb" />
        <AnelImpacto p={[XB, -0.4, 0.1]} n={[0, 0, 1]} k={c01((t - b.destaca) / 0.6)} R={1.1} kk="s02d" cor={CBr.mant} />
        <AnelImpacto p={[XB, -2.9, 0.1]} n={[0, 0, 1]} k={c01((t - b.texto) / 0.6)} R={0.9} kk="s02t" cor={CBr.mant} />
      </group>
    </CenaBo>
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.texto, "1 FOLÍCULO = 1 FIO", "mant"], [b.texto2, "NÃO AVISA OS VIZINHOS", "mant"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 e S04 — o folículo castanho em corte: o bulbo com os melanócitos em volta da papila.
// =====================================================================================================================
const MEL_ANG = [-150, -110, -70, -30, 10, 50, 90, 130, 170];
const MEL = MEL_ANG.map((a, i): Vec3 => { const r = 0.3 + 0.03 * (i % 2); return [XC + r * Math.cos(graus(a)), -2.78 + 0.1 * Math.sin(graus(a) * 2) + 0.06 * (i % 3), Math.max(-0.28, r * 0.6 * Math.sin(graus(a)))]; });
const MEL_FONTES = MEL.map((p): Vec3 => [mix(p[0], XC, 0.3), p[1], mix(p[2], 0, 0.3)]);
const Bulbo3: React.FC<{ t: number; f: number; k: string; pop: number; cinza: number; graos: number; brilho: number; fio: React.ReactNode }> = ({ t, f, k, pop, cinza, graos, brilho, fio }) => <>
  <Pele k={k} x0={-2.6} x1={1.4} />
  <FolCompleto x={XC} e={{ brilho: 0.3 + 0.4 * brilho }} k={k} papCinza={0} />
  {FX.filter((_, i) => i === 1 || i === 3).map((x, i) => <group key={i}><FolCompleto x={x} e={{ op: 0.6 }} k={`${k}v${i}`} /><Fio3D pts={ptsFio(x, Y_RAIZ, Y_FORA, t, i)} r={0.07} cor={x === XB ? CBr.branco : CBr.castanho} k={`${k}vf${i}`} bulbo={1} rb={0.2} emis={0.2} /></group>)}
  {fio}
  {MEL.map((p, i) => <Melanocito key={i} p={p} s={0.13 * mola(t - 0.05 * i, 0, 0.5) * pop + 0.0001} cinza={cinza} giro={0.4 * i + 0.25 * Math.sin((2 * PI * f) / 105 + i) * (1 - cinza)} k={`${k}m${i}`} brilho={brilho} />)}
  <Graos fontes={MEL_FONTES} eixo={[XC, 0]} yEntra={-2.62} yTopo={-0.2} t={t} n={70} taxa={0.6} ativo={graos} r={0.034} k={k} />
</>;
/** o fio castanho em S03/S04: branco da raiz até yJ, castanho de yJ até o topo `ate` */
const FioJunc: React.FC<{ t: number; yJ: number; ate: number; k: string; brilho?: number }> = ({ t, yJ, ate, k, brilho = 0 }) => {
  const r = 0.075;
  return <>
    {yJ > Y_RAIZ + 0.02 ? <Fio3D pts={ptsFio(XC, Y_RAIZ, Math.min(yJ, ate), t, 2)} r={r} cor={CBr.branco} k={`${k}b`} bulbo={1} rb={0.2} emis={0.5 + 0.3 * brilho} /> : null}
    {ate > yJ + 0.02 ? <Fio3D pts={ptsFio(XC, Math.max(yJ, Y_RAIZ), ate, t, 2)} r={r} cor={CBr.castanho} k={`${k}c`} bulbo={yJ <= Y_RAIZ + 0.02 ? 1 : 0} rb={0.2} emis={0.22} /> : null}
  </>;
};
export const cam03 = (f: number): Cam => {
  const t = f / FPS, b = B.s03, k = kTrans("T2", f), en = entra(f, 3, b.entra), pre = sstF(f, QI(3), TRANS.T2.a), pa = passos(t, [b.melano, b.graos, b.sobe], 0.03);
  const c = lerp3([XC, -1.4 - 0.2 * pre, 0], [XC + 0.02, -2.55, 0], k), r = mix(7.6 * (1 - 0.05 * pre), 2.6, k) * (1 + 0.07 * en) * (1 - pa * k - 0.04 * passos(t, [b.continua], 1));
  return orb(c, r, graus(mix(14, 22, k)), graus(mix(8, 12, k)));
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f);
  const pop = c01(sua(t, b.entra, b.entra + 0.2) * 0.4 + mola(t, b.melano, 0.5) * 0.6), graos = sua(t, b.graos, b.graos + 0.25), cresce = sua(t, b.sobe, b.sobe + 0.6);
  const br = golpe(t, b.melano, 0.1, 0.5) + 0.5 * golpe(t, b.continua, 0.1, 0.4);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[XC, -2.4, 0]} area={4}>
      <Bokeh c={[XC, -2, 0]} fase={f} esc={1.3} />
      <Bulbo3 t={t} f={f} k="s03" pop={pop} cinza={0} graos={graos} brilho={br} fio={<FioJunc t={t} yJ={Y_RAIZ} ate={mix(0.6, Y_FORA, cresce)} k="s03" brilho={0} />} />
      <Halo3D p={[XC, -2.75, 0.15]} r={0.9} cor={CBr.dourado} a={0.3 * golpe(t, b.melano, 0.1, 0.6) + 0.12 * pop} k="s03h" />
      <AnelImpacto p={[XC, -2.75, 0.1]} n={[0, 0, 1]} k={c01((t - b.melano) / 0.6)} R={0.75} kk="s03a" cor={CBr.dourado} />
      <AnelImpacto p={[XC, -1.0, 0.1]} n={[0, 0, 1]} k={c01((t - b.sobe) / 0.6)} R={0.5} kk="s03b" cor={CBr.douradoL} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.melano} texto="MELANÓCITOS" tom="dourado" mostra={txt} />
  </AbsoluteFill>);
};
export const cam04 = (f: number): Cam => {
  const t = f / FPS, b = B.s04, k = kTrans("T3", f), en = entra(f, 4, b.perde), pre = sstF(f, QI(4), TRANS.T3.a), pa = passos(t, [b.param, b.novo, b.sobe], 0.03);
  const c: Vec3 = [XC, mix(-2.45, -2.1, k), 0], r = mix(3.1, 3.4, k) * (1 + 0.07 * en) * (1 - pa);
  return orb(c, r, graus(mix(-14 + 4 * pre, -44, k)), graus(mix(10, 14, k)));
};
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f);
  const cinza = sua(t, b.perde, b.perde + 0.3) * 0.35 + sua(t, b.param, b.param + 0.25) * 0.65, graos = 1 - sua(t, b.perde, b.param + 0.1);
  const yJ = mix(Y_RAIZ, -0.4, sua(t, b.novo, b.novo + 0.25) * 0.15 + sua(t, b.sobe, b.sobe + 0.45) * 0.85), novo = golpe(t, b.novo, 0.1, 0.5);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[XC, -2.3, 0]} area={4}>
      <Bokeh c={[XC, -2, 0]} fase={f} esc={1.3} />
      <Bulbo3 t={t} f={f} k="s04" pop={1} cinza={cinza} graos={graos} brilho={0.4 * golpe(t, b.param, 0.1, 0.5)} fio={<FioJunc t={t} yJ={yJ} ate={Y_FORA} k="s04" brilho={novo} />} />
      <Halo3D p={[XC, yJ, 0.15]} r={0.7} cor={CBr.branco} a={0.25 * c01((t - b.novo) / 0.2)} k="s04h" />
      <AnelImpacto p={[XC, -2.75, 0.1]} n={[0, 0, 1]} k={c01((t - b.param) / 0.6)} R={0.8} kk="s04a" cor={CBr.cinza} />
      <AnelImpacto p={[XC, -2.6, 0.1]} n={[0, 0, 1]} k={c01((t - b.novo) / 0.6)} R={0.55} kk="s04b" cor={CBr.branco} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.param} texto="SEM MELANINA" tom="branco" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — a pinça arranca o fio branco com o bulbo; o folículo vazio faz um fio branco novo, que cresce até a superfície.
// =====================================================================================================================
const MEL_B = MEL.map((p): Vec3 => [p[0] - XC + XB, p[1], p[2]]);
const MelParados: React.FC<{ t: number; f: number; k: string; pulso: number; op?: number }> = ({ f, k, pulso, op = 1 }) => <>{MEL_B.map((p, i) => <Melanocito key={i} p={p} s={0.12 * op + 0.0001} cinza={1} giro={0.4 * i} k={`${k}m${i}`} brilho={0.3 * pulso * (0.7 + 0.3 * Math.sin((2 * PI * f) / 30 + i))} />)}</>;
/** a pinça no mundo em mm (ponta em `p`, corpo para cima, levemente inclinada) */
const PincaMM: React.FC<{ p: Vec3; abre: number; k: string; s?: number; brilho?: number }> = ({ p, abre, k, s = 1, brilho = 0 }) => <Pinca p={p} q={new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0.5, -0.18))} L={5.2} abre={abre} k={k} s={s} brilho={brilho} />;
/** estado de um arranco em `em`: a pinça desce (0,35 s antes), fecha, puxa (o fio sobe e sai) e some para cima */
const arranco = (t: number, em: number) => {
  const desce = sua(t, em - 0.4, em - 0.08), fecha = bat(t, em - 0.08, 6), puxa = sua(t, em, em + 0.32), sai = sua(t, em + 0.32, em + 0.7);
  return { desce, fecha, puxa, sai, dy: 3.1 * puxa + 5.5 * sai, vis: c01(desce * 3) };
};
export const cam05 = (f: number): Cam => {
  const t = f / FPS, b = B.s05, k = kTrans("T4", f), en = entra(f, 5, b.puxa), pre = sstF(f, QI(5) + 20, TRANS.T4.a), pa = passos(t, [b.vazio, b.texto, b.parados], 0.025);
  const c: Vec3 = [XB, mix(mix(-0.2, -2.45, pre), 0.3, k), 0], r = mix(mix(8.4, 3.7, pre), 5.0, k) * (1 + 0.07 * en) * (1 - pa);
  return orb(c, r, graus(mix(-10, -16, pre) + 8 * k), graus(mix(10, 6, pre) + 6 * k));
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), a = arranco(t, b.puxa);
  const tip = mix(Y_RAIZ + 0.05, 0.9, sua(t, b.cresce, b.chega + 0.15)), vazio = golpe(t, b.vazio, 0.12, 0.6), parado = golpe(t, b.parados, 0.1, 0.5);
  const grip = 1.25, alto = Y_FORA - 0.4;
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[XB, -1.5, 0]} area={5}>
      <Bokeh c={[XB, -1.5, 0]} fase={f} esc={1.4} />
      <Pele k="s05" x0={-2.4} x1={3.6} />
      <FolCompleto x={XB} e={{ brilho: 0.5 * vazio + 0.3 * golpe(t, b.chega, 0.1, 0.5) }} k="s05" papCinza={0} />
      {[FX[2], FX[4]].map((x, i) => <group key={i}><FolCompleto x={x} e={{ op: 0.6 }} k={`s05v${i}`} /><Fio3D pts={ptsFio(x, Y_RAIZ, Y_FORA, t, i + 1)} r={0.07} cor={CBr.castanho} k={`s05vf${i}`} bulbo={1} rb={0.2} emis={0.2} /></group>)}
      <MelParados t={t} f={f} k="s05" pulso={parado} />
      {/* o fio branco velho, arrancado com o bulbo (sobe com a pinça) */}
      {a.sai < 0.999 ? <group position={[0, a.dy, 0]}><Fio3D pts={ptsFio(XB, Y_RAIZ, alto, 0, 3)} r={0.075} cor={CBr.branco} k="s05a" bulbo={1} rb={0.22} emis={0.5} /></group> : null}
      <PincaMM p={[XB + 0.22 * (grip / Y_FORA) ** 2 * Y_FORA, grip + a.dy + 2.5 * (1 - a.desce), 0.12]} abre={1 - a.fecha} k="s05" s={a.vis} brilho={golpe(t, b.puxa, 0.1, 0.4)} />
      {/* o fio branco novo */}
      {t > b.cresce - 0.05 ? <Fio3D pts={ptsFio(XB, Y_RAIZ, Math.max(Y_RAIZ + 0.06, tip), t, 3)} r={0.07 * mix(0.6, 1, c01((t - b.cresce) / 0.3))} cor={CBr.branco} k="s05n" bulbo={c01((t - b.cresce + 0.05) / 0.2)} rb={0.2} emis={0.55} /> : null}
      <Halo3D p={[XB, -2.8, 0.15]} r={0.8} cor={CBr.bulbo} a={0.35 * vazio} k="s05h" />
      <AnelImpacto p={[XB, 0.05, 0.1]} n={[0, 1, 0.3]} k={c01((t - b.puxa - 0.05) / 0.6)} R={0.8} kk="s05a" cor={CBr.mant} />
      <AnelImpacto p={[XB, 0.05, 0.1]} n={[0, 1, 0.3]} k={c01((t - b.chega) / 0.6)} R={0.7} kk="s05c" cor={CBr.branco} />
      <AnelImpacto p={[XB, -2.6, 0.1]} n={[0, 0, 1]} k={c01((t - b.cresce) / 0.6)} R={0.6} kk="s05n" cor={CBr.branco} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="NASCE BRANCO DE NOVO" tom="branco" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — arrancos repetidos: o véu coral de borda macia em volta do folículo; ele estreita e entorta.
// =====================================================================================================================
export const cam06 = (f: number): Cam => {
  const t = f / FPS, b = B.s06, k = kTrans("T5", f), en = entra(f, 6, b.arranca), pa = passos(t, [b.veu, b.arranca2, b.torto], 0.03);
  const c: Vec3 = [XB, mix(-0.9, -1.7, k), 0], r = mix(8.2, 5.0, k) * (1 + 0.05 * en) * (1 - pa);
  return orb(c, r, graus(mix(12, 6, k)), graus(mix(9, 5, k)));
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f), a1 = arranco(t, b.arranca), a2 = arranco(t, b.arranca2);
  const veu = sua(t, b.veu, b.veu + 0.4) * (0.88 + 0.12 * Math.sin((2 * PI * f) / 42)), estr = 0.45 * sua(t, b.arranca2, b.arranca2 + 0.3) + 0.55 * sua(t, b.torto, b.torto + 0.35), torto = sua(t, b.torto, b.torto + 0.4);
  const e: FolEstado = { estreito: estr, torto, brilho: 0.4 * golpe(t, b.arranca2, 0.1, 0.5) };
  // entre os arrancos o fio volta a crescer (mais fino)
  const regrow = mix(Y_RAIZ + 0.05, 1.6, sua(t, b.arranca + 0.45, b.arranca2 - 0.45)), regrow2 = mix(Y_RAIZ + 0.05, -0.6, sua(t, b.arranca2 + 0.5, b.arranca2 + 1.1));
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[XB, -1.5, 0]} area={5}>
      <Bokeh c={[XB, -1.5, 0]} fase={f} esc={1.4} />
      <Pele k="s06" x0={-2.4} x1={3.6} />
      <FolCompleto x={XB} e={e} k="s06" />
      {[FX[2], FX[4]].map((x, i) => <group key={i}><FolCompleto x={x} e={{ op: 0.6 }} k={`s06v${i}`} /><Fio3D pts={ptsFio(x, Y_RAIZ, Y_FORA, t, i + 1)} r={0.07} cor={CBr.castanho} k={`s06vf${i}`} bulbo={1} rb={0.2} emis={0.2} /></group>)}
      <MelParados t={t} f={f} k="s06" pulso={0} />
      {a1.sai < 0.999 ? <group position={[0, a1.dy, 0]}><Fio3D pts={ptsFio(XB, Y_RAIZ, 1.4, 0, 3)} r={0.07} cor={CBr.branco} k="s06a" bulbo={1} rb={0.2} emis={0.5} /></group> : null}
      {t > b.arranca + 0.45 && a2.sai < 0.999 ? <group position={[0, a2.dy, 0]}><Fio3D pts={ptsFio(XB, Y_RAIZ, Math.max(Y_RAIZ + 0.06, regrow), t, 3)} r={0.06} cor={CBr.branco} k="s06b" bulbo={1} rb={0.18} emis={0.5} /></group> : null}
      {t > b.arranca2 + 0.5 ? <Fio3D pts={ptsFio(XB, Y_RAIZ, Math.max(Y_RAIZ + 0.06, regrow2), t, 3, e)} r={0.045} cor={CBr.branco} k="s06c" bulbo={1} rb={0.14} emis={0.5} /> : null}
      <PincaMM p={[XB + 0.05, 1.0 + a1.dy + 2.5 * (1 - a1.desce), 0.12]} abre={1 - a1.fecha} k="s06a" s={a1.vis * (1 - a1.sai)} brilho={golpe(t, b.arranca, 0.1, 0.4)} />
      <PincaMM p={[XB + 0.05, 1.0 + a2.dy + 2.5 * (1 - a2.desce), 0.12]} abre={1 - a2.fecha} k="s06b" s={a2.vis * (1 - a2.sai)} brilho={golpe(t, b.arranca2, 0.1, 0.4)} />
      <Veu p={[XB, -1.6, 0.4]} r={2.2} a={0.5 * veu} k="s06" cor={CBr.coral} />
      <AnelImpacto p={[XB, 0.05, 0.1]} n={[0, 1, 0.3]} k={c01((t - b.arranca - 0.05) / 0.6)} R={0.9} kk="s06a" cor={CBr.mant} />
      <AnelImpacto p={[XB, 0.05, 0.1]} n={[0, 1, 0.3]} k={c01((t - b.arranca2 - 0.05) / 0.6)} R={0.9} kk="s06b" cor={CBr.mant} />
      <AnelImpacto p={[XB, -1.6, 0.2]} n={[0, 0, 1]} k={c01((t - b.torto) / 0.6)} R={1.2} kk="s06t" cor={CBr.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.arranca2} texto="MACHUCA O FOLÍCULO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — o fio volta fino e fraco; depois nenhum: o folículo fecha e cicatriza cinza-claro. T6 = guindaste até a
// superfície vista de cima: a falha lisa sem fios (contorno coral fino).
// =====================================================================================================================
const FALHA: Vec3 = [XB, 0, -1.45];
export const cam07 = (f: number): Cam => {
  const t = f / FPS, b = B.s07, k = kTrans("T6", f), en = entra(f, 7, b.entra), pre = sstF(f, QI(7), TRANS.T6.a), pa = passos(t, [b.fino, b.nenhum], 0.03), pb = passos(t, [b.falha, b.contorno, b.lisa], 0.03);
  const c = lerp3([XB, -1.9 - 0.2 * pre, 0], FALHA, k), r = mix(5.4 * (1 - pa), 8.6 * (1 - pb), k) * (1 + 0.07 * en);
  return orb(c, r, graus(mix(8 - 6 * pre, 0, k)), graus(mix(6, 52, k)));
};
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f);
  const fino = mix(Y_RAIZ + 0.05, -0.2, sua(t, b.entra, b.fino + 0.2)), some = sua(t, b.nenhum, b.nenhum + 0.4), fecha = sua(t, b.nenhum, b.nenhum + 0.5);
  const e: FolEstado = { estreito: 1, torto: 1, fecha, cinza: fecha, brilho: 0.3 * golpe(t, b.nenhum, 0.1, 0.5) };
  const sup = sua(t, b.superficie - 0.3, b.superficie + 0.2), falha = sua(t, b.falha, b.falha + 0.45), cont = sua(t, b.contorno, b.contorno + 0.3) * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30)), lisa = golpe(t, b.lisa, 0.12, 0.6);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[XB, -1, -1]} area={8}>
      <Bokeh c={[XB, -1.5, -1]} fase={f} esc={1.6} />
      <CortePele x0={-8} x1={9} z0={-9.5} z1={0} y0={-4.2} k="s07" />
      <FolCompleto x={XB} e={e} k="s07" pap={1 - 0.7 * fecha} papCinza={fecha} />
      <MelParados t={t} f={f} k="s07" pulso={0} op={1 - fecha} />
      {[FX[2], FX[4]].map((x, i) => <group key={i}><FolCompleto x={x} e={{ op: 0.6 }} k={`s07v${i}`} /><Fio3D pts={ptsFio(x, Y_RAIZ, Y_FORA, t, i + 1)} r={0.07} cor={CBr.castanho} k={`s07vf${i}`} bulbo={1} rb={0.2} emis={0.2} /></group>)}
      {some < 0.999 ? <Fio3D pts={ptsFio(XB, Y_RAIZ, Math.max(Y_RAIZ + 0.06, mix(fino, Y_RAIZ + 0.06, some)), t, 3, e)} r={0.035 * (1 - 0.6 * some)} cor={CBr.branco} k="s07f" bulbo={1 - some} rb={0.11} emis={0.5} /> : null}
      <Superficie c={FALHA} R={1.25} falha={falha} contorno={cont} lisa={lisa} t={t} zMax={0} k="s07" op={sup} brilho={0.3 * golpe(t, b.superficie, 0.1, 0.5)} />
      <AnelImpacto p={[XB, -2.4, 0.1]} n={[0, 0, 1]} k={c01((t - b.nenhum) / 0.6)} R={0.8} kk="s07n" cor={CBr.cinza} />
      <AnelImpacto p={[FALHA[0], 0.06, FALHA[2]]} n={[0, 1, 0]} k={c01((t - b.falha) / 0.6)} R={1.8} kk="s07f" cor={CBr.coral} />
    </CenaBo>
    <Vinheta />
    <Rotulo t={t} em={b.falha} texto="PODE DEIXAR UMA FALHA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};
void kTrans;
