// Cenas com o Palito do Short "descarga": S01 (o gancho: close escovando os dentes, a nuvem verde-água subindo da privada
// aberta até o rosto), S11 (inteiro: guarda a escova no armarinho e abre a janela; T10 = guindaste da pia até a janela) e
// S12 (escova na boca, aperta a descarga com a tampa aberta; T11 = push-in até o close do quadro 0: o quadro 1649 É o
// quadro 0). O Palito é recorte 2D (SVG) com a cabeça presa a um ponto 3D do banheiro de casa.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { lente, m3, mix } from "../../kit/banho/base";
import { CB, PRIV, c01, hash, jatoGota, nuvemGota, type GotaOut } from "../../kit/banheiro/base";
export { PRIV_P };
import { CASA, Copo, FEIXE, Pontilhada, SetaCurva, noFeixe } from "../../kit/banheiro/cenarios";
import { POSE, mixExpr, mixPose, type ExprPalito } from "../../kit/Palito";
import { DURACAO } from "./tempo";
import { ARREG, ATENTO, CAB_ESC, CenaCasa, DISTRAIDO, DW, HESITA, PRIV_P, SATISFEITO, cabecaTela, type EstCasa } from "./cenaCasa";
import { Rotulo, Rotulo2, bat, mola, sst, sua, useP } from "./comum";
import { B, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
// =====================================================================================================================
// O CLOSE DO QUADRO 0 (lente 50 mm, câmera um pouco acima olhando para baixo): cabeça em (540, Y_CLOSE) com D_CLOSE px
// =====================================================================================================================
export const D_CLOSE = 780, Y_CLOSE = 975, X_CLOSE = 560;
const EL = (17 * PI) / 180, YAW = (2 * PI) / 180;
/** câmera a `prof` m da cabeça na direção (yaw, el), mirada para a cabeça cair em (X, Y) com a lente `mm` */
export const camMirada = (cab: Vec3, prof: number, yaw: number, el: number, mm: number, X: number, Y: number): Cam => {
  const fov = lente(mm), dir: Vec3 = [Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el)], pos: Vec3 = [cab[0] + prof * dir[0], cab[1] + prof * dir[1], cab[2] + prof * dir[2]];
  let alvo: Vec3 = [...cab];
  for (let it = 0; it < 8; it++) {
    const q = projetar({ pos, alvo, fov, rolagem: 0 }, cab), fw = [alvo[0] - pos[0], alvo[1] - pos[1], alvo[2] - pos[2]], n = Math.hypot(...fw), F = fw.map((v) => v / n);
    const R = [-F[2], 0, F[0]], nr = Math.hypot(...R), Rn = R.map((v) => v / nr), U = [Rn[1] * F[2] - Rn[2] * F[1], Rn[2] * F[0] - Rn[0] * F[2], Rn[0] * F[1] - Rn[1] * F[0]];
    const kx = ((q.x - X) / q.ppu) * (n / q.prof), ky = ((q.y - Y) / q.ppu) * (n / q.prof);
    alvo = [alvo[0] + Rn[0] * kx - U[0] * ky, alvo[1] + Rn[1] * kx - U[1] * ky, alvo[2] + Rn[2] * kx - U[2] * ky];
  }
  return { pos, alvo, fov, rolagem: 0 };
};
const camCloseCalc = (): Cam => camMirada(CAB_ESC, (960 * DW) / (Math.tan((lente(50) * PI) / 360) * D_CLOSE), YAW, EL, 50, X_CLOSE, Y_CLOSE);
export const CAM_CLOSE = camCloseCalc();

// =====================================================================================================================
// O ESTADO DO GANCHO (S01), em função de t01 (s desde o quadro 0) e da fase dos efeitos periódicos (quadros).
// A S12 chama a mesma função no fim com t01 = (f − 1649)/60 e fase = f − 1649: o quadro 1649 dá EXATAMENTE o quadro 0.
// =====================================================================================================================
const W0 = (2 * PI) / 66; // giro-base do redemoinho: uma volta a cada 66 quadros
/** integral fechada de uma rampa suave (para o redemoinho acelerar sem salto) */
const rampaInt = (t: number, a: number, d: number) => { if (t <= a) return 0; const k = Math.min(1, (t - a) / d); return d * (k ** 3 - k ** 4 / 2) + Math.max(0, t - a - d); };
export const fonteJato: Vec3 = [PRIV_P[0], PRIV.agua + 0.01, PRIV_P[2] + 0.01];
/** o jato de gotinhas da privada até o rosto (mundo) */
export const jatoRosto = (fase: number, H: number, dens: number, luzK: number) => (i: number, o: GotaOut) => jatoGota(i, {
  src: fonteJato, H, r0: 0.06, abre: 0.24, deriva: [0.22, 0, 0.6], dens, fase, sMin: 0.0035, sMax: 0.008, rastro: 2.2, turb: 0.035, curva: 1.7,
  luz: (p) => 0.85 + 0.6 * luzK * Math.exp(-((noFeixe(p) / 0.22) ** 2)),
}, o);
/** a parte de cima da nuvem, boiando em volta do rosto */
export const nuvemRosto = (fase: number, dens: number, luzK: number, sobe = 0) => (i: number, o: GotaOut) => nuvemGota(i, {
  c: [0.02, 0.92 + 0.08 * sobe, -0.08], tam: [0.6, 0.5, 0.6], fase, dens, sMin: 0.0028, sMax: 0.006, deriva: 0.05, semente: 3,
  luz: (p) => 0.8 + 0.7 * luzK * Math.exp(-((noFeixe(p) / 0.22) ** 2)),
}, o);
export type Gancho = { e: Omit<EstCasa, "cam">; zoom: number };
export const estadoGancho = (t01: number, fase: number): Gancho => {
  const b = B.s01;
  const giro = W0 * fase + 2 * PI * 1.6 * rampaInt(t01, b.giro, 0.3);
  const peito = sua(t01, b.peito, b.peito + 0.7), H = 0.8 + 0.14 * peito, dens = 0.8 + 0.18 * peito;
  const para = bat(t01, b.para, 14), cint = bat(t01, b.cintila, 14) * (1 - 0.35 * sst(t01, b.cintila + 0.4, b.cintila + 1.2));
  const incl = sua(t01, b.inclina, b.inclina + 0.35);
  const vai = 0.035 * (1 - para) * Math.sin((2 * PI * fase) / 15);
  const expr: ExprPalito = mixExpr(ARREG, { ...ARREG, abre: 1.26, pup: 0.42, oyE: 0.6, oyD: 0.6, syE: -0.085, syD: -0.085, sobE: 20, sobD: 20, tuf: 1 }, incl);
  const halos = Array.from({ length: 9 }, (_, i) => { const a = 2 * PI * hash(i, 91), p: Vec3 = [CAB_ESC[0] - 0.32 + 0.3 * hash(i, 92), CAB_ESC[1] - 0.2 + 0.32 * hash(i, 93), CAB_ESC[2] + 0.05 + 0.15 * hash(i, 94)]; return { p: [p[0] + 0.01 * Math.cos(a + (2 * PI * fase) / 50), p[1] + 0.01 * Math.sin(a + (2 * PI * fase) / 50), p[2]] as Vec3, r: 0.02 + 0.015 * hash(i, 95), a: (0.25 + 0.6 * cint) * (0.6 + 0.4 * Math.sin((2 * PI * fase) / 30 + 6.28 * hash(i, 96))) }; });
  return {
    zoom: 1 + 0.05 * c01(t01 / 2.2),
    e: {
      t: t01, fase,
      privada: { tampa: 1, assento: 1, giro, funil: 0.75 + 0.15 * sst(t01, b.giro, b.giro + 0.3) },
      casa: {}, feixe: 1, feixeOp: 0.22,
      gotas: [{ n: 1700, k: "jatoR", calc: jatoRosto(fase, H, dens, 1) }, { n: 520, k: "nuvR", calc: nuvemRosto(fase, 0.55 + 0.35 * peito, 1, peito) }],
      zFrente: CAB_ESC[2] + 0.03,
      pal: { cab: CAB_ESC, expr, pose: { ...POSE.emPe, tr: -6 * incl }, esc: { s: 1, vai, espuma: 1, fase }, dy: -0.035 * incl * D_CLOSE, escala: 1 - 0.025 * incl },
      halos,
    },
  };
};
export const S01: React.FC = () => {
  const { f, t } = useP(1), g = estadoGancho(t, f);
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}><CenaCasa e={{ ...g.e, cam: CAM_CLOSE }} /></AbsoluteFill>);
};
export { QI, TS, FPS, kTrans, m3, mix, mola, Rotulo, Rotulo2, CASA, FEIXE, Pontilhada, SetaCurva, cabecaTela, DISTRAIDO, HESITA, SATISFEITO, ATENTO, CB, mixPose };

// =====================================================================================================================
// S11 — o Palito inteiro: pega o copo, guarda no armarinho, a linha menta mede a distância, vai até a janela e abre
// (T10 = guindaste acompanhando o Palito da pia até a janela). Palito ≥ 420 px e sempre acima da legenda (y < 1380).
// =====================================================================================================================
const Z_PAL = -0.36, PAL_X0 = 0.6, PAL_X1 = -0.6;
/** o Palito anda da pia até a janela (x do centro da cabeça) */
export const palX11 = (t: number) => mix(PAL_X0, PAL_X1, sua(t, B.s11.linha + 0.08, B.s11.abre - 0.06));
const camAlvo11 = (f: number): Vec3 => { const k = kTrans("T10", f); return [mix(PAL_X0 + 0.12, PAL_X1 + 0.12, k), 1.0 + 0.1 * k, Z_PAL]; };
export const cam11 = (f: number): Cam => { const en = 1 - mola((f - QI(11)) / FPS, B.s11.entra - TS(11), 0.7), k = kTrans("T10", f); return camMirada(camAlvo11(f), 3.7 + 0.25 * en - 0.2 * k, (8 * PI) / 180 - (6 * PI) / 180 * k, ((12 + 6 * k) * PI) / 180, 28, 540, 835 + 10 * k); };
const DIR_ARM: Vec3 = [CASA.armarinho[0] + 0.08, CASA.armarinho[1] - 0.01, CASA.armarinho[2]];
/** a mão direita (D, relativo à cabeça) e o copo (mundo) */
const maoS11 = (t: number, cab: Vec3) => {
  const b = B.s11, D = DW, rel = (p: Vec3): [number, number] => [(p[0] - cab[0]) / D, (cab[1] - p[1]) / D + 0.24];
  const pCopo: Vec3 = [CASA.copo[0], CASA.copo[1] + 0.1, CASA.copo[2]];
  const repouso: [number, number] = [0.62, 1.25], janela: [number, number] = rel([CASA.janela[0] + 0.2, CASA.janela[1] - 0.05, 0]);
  const vai = sua(t, b.entra - 0.1, b.pega), sobe = sua(t, b.pega + 0.05, b.texto + 0.05), solta = sua(t, b.texto + 0.15, b.linha + 0.05), jan = sua(t, b.abre - 0.3, b.abre + 0.05), vol = sua(t, b.setas, b.setas + 0.4);
  const r0: [number, number] = [0.62, 1.15];
  let a: [number, number] = [mix(r0[0], rel(pCopo)[0], vai), mix(r0[1], rel(pCopo)[1], vai)];
  a = [mix(a[0], rel(DIR_ARM)[0], sobe), mix(a[1], rel(DIR_ARM)[1], sobe)];
  a = [mix(a[0], repouso[0], solta), mix(a[1], repouso[1], solta)];
  a = [mix(a[0], janela[0], jan), mix(a[1], janela[1], jan)];
  a = [mix(a[0], repouso[0], vol), mix(a[1], repouso[1], vol)];
  const copo: Vec3 | null = t < b.pega ? null : t < b.texto + 0.1 ? lerp3(lerp3(CASA.copo, [CASA.copo[0], CASA.copo[1] + 0.02, CASA.copo[2]], sua(t, b.pega, b.pega + 0.15)), DIR_ARM, sobe) : null;
  return { alvo: a, copo };
};
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const S11: React.FC = () => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f);
  const x = palX11(t), andando = sua(t, b.linha + 0.08, b.linha + 0.25) * (1 - sua(t, b.abre - 0.25, b.abre - 0.05)), passo = Math.sin(2 * PI * (t - b.linha) * 2.2) * andando;
  const cab: Vec3 = [x, 1.0 + 0.012 * Math.abs(passo), Z_PAL], m = maoS11(t, cab);
  const pose = { ...POSE.emPe, pE: [-8 - 26 * passo, -4 - 10 * Math.max(0, passo)] as [number, number], pD: [8 + 26 * passo, 4 + 10 * Math.max(0, -passo)] as [number, number], bE: [-14 + 18 * passo, -6] as [number, number] };
  const armario = sua(t, b.pega + 0.1, b.texto - 0.05) * (1 - sua(t, b.texto + 0.2, b.linha)), noArm = t >= b.texto + 0.1 ? 1 : 0;
  const janela = sua(t, b.abre, b.abre + 0.45), fluxo = sst(t, b.setas - 0.1, b.setas + 1.0);
  const expr = mixExpr(ATENTO, SATISFEITO, bat(t, b.abre + 0.2, 16));
  const nuvem = (i: number, o: GotaOut) => {
    nuvemGota(i, { c: [-0.15, 1.25, -0.45], tam: [1.4, 0.8, 0.8], fase: f, dens: 0.55, sMin: 0.0026, sMax: 0.005, deriva: 0.04, semente: 17 }, o);
    const fl = c01(fluxo * 1.6 - 0.6 * hash(i, 41)), alvo: Vec3 = [-1.25, 1.5 + 0.2 * (hash(i, 42) - 0.5), -1.25];
    o.p = lerp3(o.p, alvo, fl * fl); if (o.p[2] < -0.99) o.s *= c01((o.p[2] + 1.15) / 0.16);
  };
  const SET: Vec3[][] = [0, 1, 2].map((j) => [[0.15, 1.2 + 0.12 * j, -0.3], [-0.35, 1.3 + 0.1 * j, -0.55], [-0.8, 1.42 + 0.06 * j, -0.85], [-1.15, 1.5 + 0.05 * j, -1.2]]);
  return (<AbsoluteFill>
    <CenaCasa e={{ cam, t, fase: f, privada: { tampa: 1, assento: 0, giro: (2 * PI * f) / 66, funil: 0.2 },
      casa: { armario, janela, copo: t < b.pega ? CASA.copo : null, escovaNoArmario: noArm, mentaArm: bat(t, b.texto + 0.15, 12), mentaJan: bat(t, b.abre + 0.25, 12) },
      gotas: [{ n: 700, k: "n11", calc: nuvem }], zFrente: 99,
      pal: { cab, expr, pose, alvoD: m.alvo },
      extra: <>
        {m.copo ? <Copo p={m.copo} s={1} /> : null}
        <Pontilhada de={[PRIV_P[0] + 0.12, 0.47, PRIV_P[2] + 0.05]} ate={[DIR_ARM[0] - 0.05, DIR_ARM[1] - 0.25, DIR_ARM[2] + 0.06]} k={sua(t, b.linha, b.linha + 0.4)} n={24} r={0.014} />
        {SET.map((pts, j) => <SetaCurva key={j} pts={pts} k={c01(bat(t, b.setas + 0.08 * j, 18))} cor={CB.menta} r={0.012} ch={`s11${j}`} />)}
      </> }} />
    <Rotulo2 t={t} a={[b.texto, "ESCOVA LONGE", "menta"]} b={[b.abre, "JANELA ABERTA", "menta"]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — da próxima vez que apertar, lembra: o Palito escovando aperta a descarga com a tampa aberta; T11 = push-in até o
// close do quadro 0. Do "aperta" em diante tudo sai de estadoGancho(f − 1649): o quadro 1649 É o quadro 0.
// =====================================================================================================================
const CAM_LARGA = camMirada(CAB_ESC, 3.3, (10 * PI) / 180, (13 * PI) / 180, 28, 560, 880);
export const cam12 = (f: number): Cam => {
  const k = kTrans("T11", f), en = 1 - mola((f - QI(12)) / FPS, B.s12.entra - TS(12), 0.7);
  if (k >= 1) return CAM_CLOSE;
  const a = CAM_LARGA, c = CAM_CLOSE, d: Vec3 = [a.pos[0] - a.alvo[0], a.pos[1] - a.alvo[1], a.pos[2] - a.alvo[2]];
  const pa: Vec3 = [a.pos[0] + 0.08 * en * d[0], a.pos[1] + 0.08 * en * d[1], a.pos[2] + 0.08 * en * d[2]];
  return { pos: lerp3(pa, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
export const S12: React.FC = () => {
  const { f, t } = useP(12), b = B.s12, cam = cam12(f), t01 = (f - (DURACAO - 1)) / FPS, fase = f - (DURACAO - 1), g = estadoGancho(t01, fase);
  const r = sua(t, b.aperta, b.gancho), olha = bat(t, b.nuvem, 14);
  const alca = sua(t, b.mao - 0.35, b.mao) * (1 - sua(t, b.aperta + 0.2, b.nuvem + 0.15)), aperta = bat(t, b.aperta, 8) * (1 - sst(t, b.aperta + 0.25, b.aperta + 0.5));
  const peito = 0, H = 0.8 + 0.14 * peito;
  const pal = g.e.pal!;
  const e: EstCasa = {
    ...g.e, cam,
    privada: { ...g.e.privada, botao: aperta, botaoLuz: aperta },
    gotas: [{ n: 1700, k: "jatoR", calc: jatoRosto(fase, mix(0.25, H, r), 0.8 * r, 1) }, { n: 520, k: "nuvR", calc: nuvemRosto(fase, 0.55 * r, 1, 0) }],
    halos: g.e.halos!.map((q) => ({ ...q, a: q.a * r })),
    pal: { ...pal, expr: olha >= 1 ? pal.expr : mixExpr(DISTRAIDO, pal.expr, olha), pose: alca > 0 ? mixPose(pal.pose ?? POSE.emPe, { ...POSE.emPe, bE: [-62, -118] }, alca) : pal.pose },
  };
  return (<AbsoluteFill style={{ transform: `scale(${g.zoom})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaCasa e={e} />
    <Rotulo t={t} em={b.texto} texto="LEMBRA:" tom="menta" ate={b.gancho - 14 / FPS} />
  </AbsoluteFill>);
};
