// Cenas 3D sem o Palito do Short "descarga": S02 (macro da bacia: o jato-foguete, T1), S03 (o laboratório com a folha de
// laser, T2), S04 (a régua de 1,5 m e o relógio fantasma, T3), S05 (as gotas grandes caem ao redor, T4), S06 (o feixe de
// luz e as gotinhas boiando, T5), S07 (o banheiro compartilhado com dez escovas, T6), S08 (as cerdas em macro com as
// bactérias, T7), S09 (a tampa fecha, T8) e S10 (o payoff: os jatos escapam pelas frestas, zoom-punch único, T9).
// Câmeras = funções fechadas do quadro (camNN), conferidas em scripts/descarga_checa.mts (≤ 90 °/s e ≤ 3 m/s).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, lente } from "../../kit/banho/base";
import { CB, Gotas, Halo3D, PRIV, Privada, c01, hash, jatoGota, mix, nuvemGota, vida, idade, cintila, type GotaOut } from "../../kit/banheiro/base";
import { AparelhoLaser, BACT, Bacteria, BanheiroCompartilhado, CASA, COMPART_CONTAMINADAS, CameraTripe, Cerdas, FolhaLaser, Foguetinho, Laboratorio, Lupa, PRAT, Regua, RelogioFantasma, SetaCurva, noFeixe } from "../../kit/banheiro/cenarios";
import { CenaCasa, PRIV_P, PRIV_ROT } from "./cenaCasa";
import { Luzinhas, Rotulo, Rotulo2, bat, camMM, camOrb, graus, mola, sst, sua, useP } from "./comum";
import { B, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
/** ponto local da privada (origem no chão, frente +z) → mundo do banheiro de casa */
export const naPriv = (l: Vec3, p: Vec3 = PRIV_P, r = PRIV_ROT): Vec3 => [p[0] + l[0] * Math.cos(r) + l[2] * Math.sin(r), p[1] + l[1], p[2] - l[0] * Math.sin(r) + l[2] * Math.cos(r)];
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const AGUA = naPriv([0, PRIV.agua + 0.01, 0.01]);
/** entrada de plano: a câmera chega 6% mais perto com mola (0,8 de amortecimento) — nada parado no corte */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
const paralaxe = (cam: Cam, c: Vec3) => { const q = projetar(cam, c); return [Math.max(-80, Math.min(80, (q.x - 540) * 0.06)), Math.max(-80, Math.min(80, (q.y - 960) * 0.06))]; };
/** cena 3D escura (laboratório, macro das cerdas): fundo transparente sobre as luzinhas frias */
const CenaN: React.FC<{ cam: Cam; alvo: Vec3; area?: number; children: React.ReactNode; amb?: number }> = ({ cam, alvo, area = 2, children, amb = 1 }) => (
  <CenaB cam={cam} alvo={alvo} area={area} fundo={null} chave={0.9} amb={amb} rim={1.1} corChave="#E4ECFF" corRim="#9EC4FF" hemi={["#C9D8FF", "#0E1630"]} corAmb="#B8C8F0">{children}</CenaB>
);

// =====================================================================================================================
// S02 — macro da bacia: as gotinhas saltam do redemoinho em jato e o foguetinho de vidro sobe junto (T1 = guindaste)
// =====================================================================================================================
const FR = naPriv([0, 0, 1]), FRD: Vec3 = [FR[0] - PRIV_P[0], 0, FR[2] - PRIV_P[2]];
export const cam02 = (f: number): Cam => {
  const k = kTrans("T1", f), en = entra(f, 2, B.s02.entra), y = mix(0.66, 1.5, k), d = mix(0.42, 1.15, k) + 0.08 * en, ay = mix(0.32, 0.98, k);
  return camMM([AGUA[0] + FRD[0] * d + 0.08, y, AGUA[2] + FRD[2] * d], [AGUA[0], ay, AGUA[2]], 35);
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const salta = sua(t, b.saltam - 0.1, b.saltam + 0.5), H = 0.25 + 1.1 * salta + 0.15 * sst(t, b.texto2, b.sai);
  const fog = sua(t, b.foguete - 0.15, b.sai + 0.15), fogY = mix(0.33, 1.95, fog ** 1.4), fogS = 0.13 * bat(t, b.foguete - 0.2, 14);
  const gotas = [
    { n: 1500, k: "j02", calc: (i: number, o: GotaOut) => jatoGota(i, { src: AGUA, H, r0: 0.07, abre: 0.16, dens: 0.35 + 0.6 * salta, fase: f, sMin: 0.0028, sMax: 0.0055, rastro: 2.2, curva: 1.6, vel: 1 + 0.4 * salta }, o) },
  ];
  return (<AbsoluteFill>
    <CenaCasa e={{ cam, t, fase: f, privada: { tampa: 1, assento: 1, giro: (2 * PI * f) / 50, funil: 0.9 }, gotas, extra: <Foguetinho p={[AGUA[0], fogY, AGUA[2]]} s={fogS} rot={f * 0.02} chama={0.6 + 0.4 * Math.sin((2 * PI * f) / 15)} /> }} />
    <Rotulo2 t={t} a={[b.texto, "SOBEM", "coral"]} b={[b.texto2, "COMO UM FOGUETE", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — laboratório escuro: a folha de laser corta o ar sobre a privada (T2 = órbita de 40°)
// =====================================================================================================================
const C3: Vec3 = [0, 0.62, 0];
export const cam03 = (f: number): Cam => { const k = kTrans("T2", f), en = entra(f, 3, B.s03.entra); return camOrb({ c: C3, r: 1.75 + 0.12 * en, yaw: graus(38 + 40 * k), el: graus(12 + 4 * k), mm: 35 }); };
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f);
  const laser = bat(t, b.laser, 16), jato = sua(t, b.descarga, b.descarga + 0.35), [dx, dy] = paralaxe(cam, C3);
  const naFolha = (p: Vec3) => 0.55 + 1.05 * laser * Math.exp(-((p[2] / 0.05) ** 2));
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={C3} area={2.2}>
      <Laboratorio luz={0.85} />
      <Privada p={[0, 0, 0]} semTampa giro={(2 * PI * f) / 66 + 2 * PI * 2 * jato * jato} funil={0.3 + 0.6 * jato} />
      <AparelhoLaser p={[1.05, 0, 0]} rotY={-PI / 2} k={laser} />
      <FolhaLaser c={[0.0, 0.85, 0]} w={1.9} h={1.7} k={laser} op={0.22} />
      <CameraTripe p={[-0.2, 0, 1.15]} rotY={-1.6} rec={0.5 + 0.5 * Math.sin((2 * PI * f) / 50)} />
      {jato > 0.001 ? <Gotas n={1400} k="j03" calc={(i, o) => jatoGota(i, { src: [0, PRIV.agua + 0.01, 0.01], H: 0.3 + 0.75 * jato, r0: 0.07, abre: 0.3, dens: jato, fase: f, sMin: 0.003, sMax: 0.007, rastro: 2.2, curva: 1.7, luz: naFolha }, o)} /> : null}
    </CenaN>
    <Rotulo t={t} em={b.texto} texto="TESTE COM LASER" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — a régua de vidro de 1,5 m ao lado da privada; a nuvem sobe até a altura do espelho (T3 = guindaste até 1,5 m)
// =====================================================================================================================
const REG = naPriv([0.34, 0, 0.12]);
export const cam04 = (f: number): Cam => { const k = kTrans("T3", f), en = entra(f, 4, B.s04.entra), y = mix(0.38, 1.5, k); return camMM([REG[0] + 0.55, y + 0.05, REG[2] + 1.55 + 0.12 * en], [REG[0] - 0.08, y - 0.02, REG[2] - 0.1], 35); };
/** a nuvem do teste: 8 s comprimidos no plano (sobe de 0,3 m até 1,5 m entre a entrada e "EM 8 SEGUNDOS") */
export const subida04 = (t: number) => sua(t, B.s04.entra - 0.1, B.s04.texto2);
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f), sob = subida04(t);
  const marcas = c01((t - b.marcas) / (b.texto - b.marcas + 0.05)), topo = bat(t, b.texto, 14), min = sua(t, b.entra, b.ponteiro) + 0.02 * (t - b.ponteiro > 0 ? t - b.ponteiro : 0);
  const H = 0.4 + 1.12 * sob;
  const gotas = [
    { n: 1700, k: "j04", calc: (i: number, o: GotaOut) => jatoGota(i, { src: AGUA, H, r0: 0.08, abre: 0.34, deriva: [0.05, 0, 0.08], dens: 0.85, fase: f, sMin: 0.003, sMax: 0.0065, rastro: 1.8, curva: 1.5, luz: (p) => 0.9 + 0.5 * Math.exp(-(((p[1] - H * 0.9 - 0.3) / 0.25) ** 2)) }, o) },
    { n: 500, k: "n04", calc: (i: number, o: GotaOut) => nuvemGota(i, { c: [AGUA[0], 0.3 + H * 0.88, AGUA[2]], tam: [0.6, 0.22, 0.5], fase: f, dens: 0.3 + 0.6 * sob, sMin: 0.0028, sMax: 0.0055, deriva: 0.04, semente: 5 }, o) },
  ];
  return (<AbsoluteFill>
    <CenaCasa e={{ cam, t, fase: f, privada: { tampa: 1, assento: 1, giro: (2 * PI * f) / 50, funil: 0.8 }, gotas, extra: <>
      <Regua p={REG} acende={marcas} topo={topo} rotY={PRIV_ROT * 0.6} />
      <RelogioFantasma p={[REG[0] + 0.3, 1.25, REG[2] - 0.3]} r={0.14} min={min} hora={0.1 + 0.08 * min} rot={[0, PRIV_ROT * 0.6, 0]} />
    </> }} />
    <Rotulo2 t={t} a={[b.texto, "1,5 M", "coral"]} b={[b.texto2, "EM 8 SEGUNDOS", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — as gotas maiores caem em arco ao redor: assento, chão e o copo das escovas (T4 = órbita de 50°)
// =====================================================================================================================
const C5: Vec3 = [0.42, 0.6, -0.55];
export const cam05 = (f: number): Cam => { const k = kTrans("T4", f), en = entra(f, 5, B.s05.entra); return camOrb({ c: C5, r: 1.85 + 0.12 * en, yaw: graus(-18 + 50 * k), el: graus(22 - 4 * k), mm: 28 }); };
/** gota grande em arco balístico: sai da bacia, sobe e cai no chão em volta (período P, some encolhendo ao tocar) */
const arco = (fase: number, dens: number) => (i: number, o: GotaOut) => {
  const P = [55, 66, 75][i % 3], u = idade(fase, P, i, 31), vis = c01((dens - hash(i, 32)) / 0.15);
  if (vis <= 0) { o.s = 0; return; }
  const T = u * 0.9, a = 2 * PI * hash(i, 33), vh = 0.35 + 0.75 * hash(i, 34), vy = 1.6 + 0.9 * hash(i, 35), y = AGUA[1] + 0.12 + vy * T - 4.9 * T * T;
  const toca = y < 0.004 ? 0 : 1;
  o.p = [AGUA[0] + vh * T * Math.cos(a), Math.max(0.004, y), AGUA[2] + vh * T * Math.sin(a)];
  o.v = [vh * Math.cos(a), vy - 9.8 * T, vh * Math.sin(a)]; o.est = 1.6;
  o.s = (0.009 + 0.009 * hash(i, 36)) * vis * vida(u, 0.05, 0.12) * toca * cintila(fase, i, 0.15); o.b = 1.1;
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), caem = sua(t, b.caem - 0.1, b.caem + 0.35);
  const pg = (em: number) => bat(t, em, 10);
  const pingosChao = [[0.45, -0.1], [-0.35, 0.05], [0.25, 0.32], [-0.2, 0.36], [0.6, 0.2]].map(([x, z], i) => ({ p: [PRIV_P[0] + x, 0, PRIV_P[2] + z] as Vec3, k: pg(b.pingos + 0.06 * i) }));
  return (<AbsoluteFill>
    <CenaCasa e={{ cam, t, fase: f, privada: { tampa: 1, assento: 0, giro: (2 * PI * f) / 50, funil: 0.7, pingos: [0.4, 1.9, 2.9, 4.6].map((a, i) => ({ a, k: pg(b.pingos + 0.08 * i) })) },
      casa: { pingos: [...pingosChao, { p: CASA.copo, k: pg(b.copo) }] },
      gotas: [{ n: 160, k: "a05", calc: arco(f, caem) }, { n: 500, k: "n05", calc: (i, o) => nuvemGota(i, { c: [AGUA[0], 0.75, AGUA[2]], tam: [0.6, 0.5, 0.6], fase: f, dens: 0.4 * caem, sMin: 0.0025, sMax: 0.005, semente: 7 }, o) }] }} />
    <Rotulo t={t} em={b.texto} texto="CAEM AO REDOR" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — o feixe de luz da janela revela as gotinhas boiando; o relógio gira rápido (T5 = dolly atravessando a nuvem)
// =====================================================================================================================
const NUV6: Vec3 = [-0.15, 1.12, -0.35];
export const cam06 = (f: number): Cam => {
  const k = kTrans("T5", f), en = entra(f, 6, B.s06.feixe);
  const p0: Vec3 = [0.55, 1.22, 1.75 + 0.12 * en], p1: Vec3 = [-0.05, 1.12, -0.05];
  return camMM(lerp3(p0, p1, k), lerp3([-0.25, 1.15, -0.6], [-0.55, 1.3, -0.95], k), 30);
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f), feixe = c01((t - b.feixe + 3 / FPS) / (10 / FPS));
  const boiam = sst(t, b.boiam - 0.2, b.boiam + 0.4), min = 0.05 + 2.4 * sua(t, b.relogio - 0.05, b.texto2 + 0.3) + 0.1 * (t - TS(6));
  const luz = (p: Vec3) => 0.55 + 0.95 * feixe * Math.exp(-((noFeixe(p) / 0.26) ** 2));
  const gotas = [
    { n: 2400, k: "n06", calc: (i: number, o: GotaOut) => nuvemGota(i, { c: NUV6, tam: [1.7, 1.0, 1.5], fase: f, dens: 0.92, sMin: 0.0028, sMax: 0.0062, deriva: 0.04 + 0.03 * boiam, luz, semente: 11 }, o) },
  ];
  return (<AbsoluteFill>
    <CenaCasa e={{ cam, t, fase: f, feixe, feixeOp: 0.24, privada: { tampa: 1, assento: 1, giro: (2 * PI * f) / 66, funil: 0.3 }, casa: { luz: 0.8 }, gotas,
      extra: <RelogioFantasma p={CASA.relogio} r={0.17} min={min} hora={0.15 + min / 12} /> }} />
    <Rotulo2 t={t} a={[b.texto, "BOIANDO NO AR", "mant"]} b={[b.texto2, "POR MINUTOS", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — banheiro compartilhado: a prateleira com dez escovas; seis ganham contorno coral (T6 = travelling lateral)
// =====================================================================================================================
export const cam07 = (f: number): Cam => {
  const k = kTrans("T6", f), en = entra(f, 7, B.s07.entra), x = mix(-0.58, 0.58, k);
  return camMM([x, PRAT.y + 0.3, PRAT.z + 1.55 + 0.1 * en], [x * 0.85, PRAT.y + 0.1, PRAT.z], 32);
};
/** quando cada escova contaminada acende: as cinco primeiras a partir de "primeiras", a sexta em "sexta" */
export const acende07 = (j: number) => (j < 5 ? B.s07.primeiras + 0.13 * j : B.s07.sexta);
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f);
  const contorno = Array.from({ length: 10 }, (_, i) => { const j = COMPART_CONTAMINADAS.indexOf(i); return j < 0 ? 0 : bat(t, acende07(j), 10); });
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 1.1, -0.8]} area={2.2} fundo={CB.noite} chave={0.8} amb={0.85} rim={1.0} corChave="#E4ECFF" corRim="#FFC890" hemi={["#DCE6FF", "#1A2238"]} corAmb="#C8D4F0">
      <BanheiroCompartilhado contorno={contorno} t={t} />
      {contorno.map((k, i) => k > 0.01 ? <Halo3D key={i} p={[PRAT.x0 + i * PRAT.dx, PRAT.y + 0.24, PRAT.z + 0.03]} r={0.07 * k} cor={CB.coral} a={0.35 * k * (0.85 + 0.15 * Math.sin((2 * PI * f) / 30 + i))} k={`h07${i}`} /> : null)}
    </CenaB>
    <Rotulo2 t={t} a={[b.texto, "6 EM CADA 10", "coral"]} b={[b.texto2, "ESCOVAS", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — macro das cerdas (mundo em mm): bactérias em bastonete nas pontas, a lupa passa (T7 = push-in nas cerdas)
// =====================================================================================================================
export const ESCALA08 = 0.001; // 1 unidade = 1 mm (a checagem de velocidade usa m)
const C8: Vec3 = [0, 5.6, -2.4];
export const cam08 = (f: number): Cam => {
  const k = kTrans("T7", f), en = entra(f, 8, B.s08.entra);
  return camMM(lerp3([0.8, 12.5, 8.5 + 1.2 * en], [0.5, 8.4, 1.8], k), lerp3([0, 5.0, -2.6], [0.15, 5.4, -2.0], k), 35);
};
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f), [dx, dy] = paralaxe(cam, C8);
  const lupa = sua(t, b.lupa - 0.25, b.lupa + 0.95), lx = mix(-7, 6.5, lupa), lupaS = c01(Math.min(lupa, 1 - lupa) * 8);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={dy} />
    <CenaN cam={cam} alvo={C8} area={9}>
      <Cerdas acesa={0.3 + 0.2 * Math.sin((2 * PI * f) / 66)} />
      {BACT.map((q, i) => <Bacteria key={i} p={q.p} rot={q.rot} s={1.7 * q.s * bat(t, b.bact + 0.012 * i, 12)} mexe={Math.sin((2 * PI * f) / 66 + i) * (0.6 + 0.4 * sst(t, b.texto2, b.texto2 + 0.4))} k={`b${i}`} />)}
      {lupaS > 0.001 ? <group scale={lupaS}><Lupa p={[lx, 6.4, 0.2]} r={1.7} rot={[0.1, 0.25, -0.15]} /></group> : null}
      <pointLight position={[2, 12, 6]} intensity={30} distance={40} decay={1.4} color="#E4ECFF" />
    </CenaN>
    <Rotulo2 t={t} a={[b.texto, "BACTÉRIA", "coral"]} b={[b.texto2, "DE COCÔ", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — a tampa desce e fecha (contorno menta); a descarga dispara e a nuvem bate por baixo (T8 = órbita de 40°)
// =====================================================================================================================
const C9: Vec3 = naPriv([0, 0.45, 0]);
export const cam09 = (f: number): Cam => { const k = kTrans("T8", f), en = entra(f, 9, B.s09.entra); return camOrb({ c: C9, r: 1.45 + 0.1 * en, yaw: PRIV_ROT + graus(-25 + 40 * k), el: graus(26 - 6 * k), mm: 35 }); };
/** a tampa fechando: 1 → 0 em 0,3 s depois de "fecha" (mola sem quique para baixo) */
export const tampa09 = (t: number) => 1 - sua(t, B.s09.fecha - 0.05, B.s09.fecha + 0.28);
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), tampa = tampa09(t), menta = bat(t, b.fecha + 0.25, 12);
  const desc = sua(t, b.texto - 0.05, b.texto + 0.3), sobe = sua(t, b.nuvem - 0.2, b.nuvem + 0.3);
  const gotas = [{ n: 700, k: "n09", calc: (i: number, o: GotaOut) => { nuvemGota(i, { c: [AGUA[0], 0.36 + 0.05 * sobe, AGUA[2]], tam: [0.24, 0.07, 0.3], fase: f, dens: 0.9 * desc, sMin: 0.003, sMax: 0.006, deriva: 0.02 + 0.03 * sobe, semente: 13 }, o); } }];
  return (<AbsoluteFill>
    <CenaCasa e={{ cam, t, fase: f, privada: { tampa, assento: 0, menta, botao: bat(t, b.texto, 8) * (1 - sst(t, b.texto + 0.25, b.texto + 0.45)), botaoLuz: desc * (1 - sst(t, b.texto + 0.3, b.nuvem)), giro: (2 * PI * f) / 66 + 2 * PI * 2 * desc, funil: 0.3 + 0.6 * desc }, gotas }} />
    <Rotulo t={t} em={b.texto} texto="FECHAR A TAMPA" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — PAYOFF: a fresta em close, jatos finos escapando com setas coral, gotinhas no chão e na pia (T9 = órbita baixa 60°)
// =====================================================================================================================
const C10: Vec3 = naPriv([0, 0.42, 0.1]);
export const cam10 = (f: number): Cam => { const k = kTrans("T9", f); return camOrb({ c: C10, r: 0.9, yaw: PRIV_ROT + graus(-35 + 60 * k), el: graus(9 + 3 * k), mm: 35 }); };
/** as frestas (ângulo em volta do aro, local) e a saída dos jatos */
export const FRESTAS = [-1.05, -0.35, 0.35, 1.05, 2.1, -2.1];
const fresta = (a: number, y = 0.448): Vec3 => naPriv([0.205 * PRIV.sx * Math.sin(a), y, 0.205 * PRIV.sz * Math.cos(a)]);
const saidaJ = (a: number, d: number, y: number): Vec3 => naPriv([(0.205 * PRIV.sx + d) * Math.sin(a), y, (0.205 * PRIV.sz + d) * Math.cos(a)]);
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f);
  const jato = 0.75 + 0.25 * sst(t, b.t9, b.t9 + 0.3), esp = sua(t, b.espalham - 0.1, b.espalham + 0.5);
  const gotas = FRESTAS.map((a, j) => ({ n: 260, k: `f10${j}`, calc: (i: number, o: GotaOut) => {
    const src = fresta(a), dir = [saidaJ(a, 1, 0)[0] - naPriv([0, 0, 0])[0], 0, saidaJ(a, 1, 0)[2] - naPriv([0, 0, 0])[2]], L = Math.hypot(dir[0], dir[2]);
    jatoGota(i, { src, H: 0.22 + 0.06 * hash(j, 3), r0: 0.012, abre: 0.08, deriva: [(dir[0] / L) * (0.32 + 0.3 * esp), 0, (dir[2] / L) * (0.32 + 0.3 * esp)], dens: jato, fase: f + 13 * j, sMin: 0.0028, sMax: 0.0055, rastro: 2.6, curva: 1.5, semente: j }, o);
  } }));
  const pingos = [[0.5, 0.25], [-0.42, 0.3], [0.2, 0.55], [-0.15, 0.6], [0.62, -0.05]].map(([x, z], i) => ({ p: [PRIV_P[0] + x, 0, PRIV_P[2] + z] as Vec3, k: bat(t, b.espalham + 0.07 * i, 10) }));
  const setas = bat(t, b.setas, 16);
  return (<AbsoluteFill>
    <CenaCasa e={{ cam, t, fase: f, privada: { tampa: 0, assento: 0, menta: 0.55, giro: (2 * PI * f) / 50, funil: 0.6 }, casa: { pingos: [...pingos, { p: CASA.copo, k: bat(t, b.espalham + 0.3, 10) }] }, gotas,
      extra: <>{FRESTAS.slice(0, 4).map((a, j) => <SetaCurva key={j} pts={[fresta(a, 0.46), saidaJ(a, 0.1, 0.56), saidaJ(a, 0.22, 0.6), saidaJ(a, 0.34, 0.55)]} k={c01(setas * 1.25 - 0.08 * j)} cor={CB.coral} r={0.006} ch={`s10${j}`} />)}</> }} />
    <Rotulo2 t={t} a={[b.texto, "NÃO SEGURA TUDO", "coral"]} b={[b.texto2, "ESCAPA PELAS FRESTAS", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};
export { lente };
