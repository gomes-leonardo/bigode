// Cenas do Short "soneca" v3: 22 planos (S01–S22), um componente por plano. POUCOS CORTES: o frescor vem das batidas
// DENTRO do plano (tempo.ts → B), cada uma com cubic-bezier(0.16, 1, 0.3, 1) ou mola, e de câmera lenta e sempre viva.
// Sem tremida de câmera, sem flash, sem whip-pan; um só zoom-punch (S16). O PALITO é 2D por cima (src/kit/Palito); o
// fenômeno (escada, bolinha-cérebro, régua, tomada) é Three.js com os props de vidro de src/video/soneca/pecas.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GanchoFrame0, useFontesProntas } from "../../kit";
import { EXPR, POSE, PALITO, PROP, PalitoG, SombraPalito, mixExpr, mixPose, troca, type ExprPalito, type PosePalito } from "../../kit/Palito";
import type { Vec3 } from "../../kit/Planeta3D";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { bola, liso, type Pov } from "../mosca/base";
import { c01, mix, mola, useT } from "../papel/base";
import { olha, proj } from "../cachorro/geo";
import { CenaC, Fumaca } from "../chiclete/pecas";
import { Luz, Poeira } from "../pontos/pecas";
import { CEU, CORAL, Cabo, Cerebro, Despertador, Escada, INDIGO, INDIGO_L, INDIGO_S, MANT, MANT_L, Ondas, PEROLA, RBOL, R_FIM, Regua, Tomada, corBola, posBola } from "../soneca/pecas";
import { B, DURACAO, FPS, PULO, TS } from "./tempo";
import { Almofada, Bateria, BolaFerro, Cama, Camada, Cobertor, FundoClose, Janela, K, Mesinha, Palco, Parede, Relogio, Seta, Sino, Sofa, Visto, Xis, Ze, Zzz, type Cam } from "./desenho";

const PI = Math.PI;
const lin = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** câmera e grandes movimentos: parte e chega com velocidade zero */
const sua = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
/** batida: 0→1 em 5 quadros (cubic-bezier(0.16, 1, 0.3, 1)) */
const ent = (t: number, em: number, q = 5) => troca(t, em, q / FPS);
/** opacidade de quem entra: sobe em 3 quadros (nunca estala o quadro inteiro de uma vez) */
const vis = (t: number, em: number, q = 3) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));
const useP = (n: number) => { const t = useT(), a = TS(n), b = TS(n + 1); return { t, tl: t - a, u: c01((t - a) / (b - a)), a, b }; };
/** câmera em órbita: olha para `alvo` a `dist`, girada `yaw` e erguida `el`; o alvo cai em (540 − dx, 960 − dy) px */
const orb = (alvo: Vec3, dist: number, yaw: number, el: number, dy = 70, dx = 40, fov = 34): Pov => {
  const f: Vec3 = [-Math.sin(yaw) * Math.cos(el), -Math.sin(el), -Math.cos(yaw) * Math.cos(el)], r: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], u: Vec3 = [-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el)];
  const k = (2 * dist * Math.tan((fov * PI) / 360)) / 1920, a: Vec3 = [alvo[0] + r[0] * dx * k - u[0] * dy * k, alvo[1] + r[1] * dx * k - u[1] * dy * k, alvo[2] + r[2] * dx * k - u[2] * dy * k];
  return olha([a[0] - f[0] * dist, a[1] - f[1] * dist, a[2] - f[2] * dist], a, fov, 0);
};
/** mola que parte do repouso (velocidade zero no início), passa ~10% de 1 e assenta: movimento grande sem estalo */
const molaS = (t: number, em: number, dur = 0.6) => { const x = (t - em) / dur; return x <= 0 ? 0 : 1 - Math.exp(-5 * x) * (Math.cos(7 * x) + (5 / 7) * Math.sin(7 * x)); };
/** smoothstep (câmera): velocidade zero nas pontas, pico de 1,5× a média */
const sst = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * (3 - 2 * k); };
const m3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// ---------- textos por cima ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
type Tom = "claro" | "escuro" | "indigo" | "coral" | "ceu";
const TOM: Record<Tom, [string, string, string]> = { claro: [PALITO.traco, "#F6ECD2", PALITO.traco], escuro: ["#FFFFFF", "rgba(42,28,18,0.92)", "#F3E6CF"], indigo: ["#EEF0FF", INDIGO, INDIGO_L], coral: [PALITO.traco, CORAL, PALITO.traco], ceu: ["#12324A", CEU, "#12324A"] };
/** rótulo que estala (scale 0,9→1 em 5 quadros) e fica parado. Medido: lança erro se sair de x 60–940 */
const Rot: React.FC<{ x: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom; rot?: number }> = ({ x, y, texto, tam = 64, em, t, tom = "claro", rot = 0 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const w = larguraTexto(texto, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + tam * 0.76, xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (w > 880) throw new Error(`[soneca3] rótulo "${texto}" com ${Math.round(w)} px não cabe na área segura`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${0.9 + 0.1 * ent(t, em)})`, opacity: vis(t, em) }}>{texto}</div>;
};
/** o texto do plano (um por plano), no topo da área segura: caixa marrom-escura, branco, bold condensada */
export const Topo: React.FC<{ texto: string; em: number; t: number; y?: number; max?: number; min?: number; q?: number }> = ({ texto, em, t, y = 272, max = 100, min = 76, q = 5 }) => t < em ? null : (
  <AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * ent(t, em, q)})`, transformOrigin: `500px ${y + 90}px`, opacity: vis(t, em, q) }}>
    <GanchoFrame0 texto={texto} y={y} tamanhoMax={max} tamanhoMin={min} cor="#FFFFFF" corBase="#FFFFFF" fundoCaixa="rgba(42,28,18,0.85)" corContorno="nenhum" fonte={FONTE_NANQUIM} peso={700} raio={14} xCentro={500} />
  </AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;

// ---------- o mundo 3D: fundo escuro-quente, fumaça fina, poeira; `indigo` = sono profundo; `dia` = luz manteiga ----------
type MP = { t: number; pov: Pov; area?: number; alvo?: Vec3; indigo?: number; dia?: number; amb?: number; sobre?: React.ReactNode; children?: React.ReactNode };
const Mundo: React.FC<MP> = ({ t, pov, area = 14, alvo = [0, 0, 0], indigo = 0, dia = 0, amb = 0.66, sobre, children }) => (
  <CenaC t={t} pov={pov} area={area} alvo={alvo} amb={amb * (1 - 0.3 * indigo)} dir={1.02 * (1 - 0.3 * indigo)} sobre={sobre}>
    <Fumaca t={t} c={[alvo[0], alvo[1], alvo[2] - 2.2 * area]} raio={2.6 * area} n={14} s={area / 10} /><Poeira t={t} n={50} c={[alvo[0], alvo[1], alvo[2] + 0.15 * area]} raio={0.7 * area} />
    <Luz p={[alvo[0], alvo[1], alvo[2] - 1.3 * area]} s={7 * area} a={0.9 * indigo} c={INDIGO} ordem={-3} /><hemisphereLight args={[INDIGO_L, INDIGO_S, 1.3 * indigo]} />
    <directionalLight position={[alvo[0] - 60, alvo[1] + 22, alvo[2] + 34]} intensity={PI * 0.6 * dia} color={MANT} /><Luz p={[alvo[0] - 0.95 * area, alvo[1] + 0.3 * area, alvo[2] - 0.8 * area]} s={2.4 * area} a={0.5 * dia} c={MANT_L} ordem={-3} />
    {children}
  </CenaC>
);
/** a bolinha-cérebro (pérola-bege, SEM rosto) com o halo da cor do degrau; `sq` = squash no pouso; `luz(i)` = cada luzinha */
const Bola: React.FC<{ p: Vec3; cor: string; t: number; s?: number; aceso?: number; luz?: (i: number) => number; sq?: number; brilho?: number }> = ({ p, cor, t, s = 1, aceso = 1, luz, sq = 0, brilho = 0.6 }) => s <= 0.01 ? null : (
  <group position={p}>
    <Luz p={[0, 0, -0.5]} s={2.6 * s} a={brilho} c={cor} ordem={2} />
    <group position={[0, -RBOL * s, 0]} scale={[1 + 0.25 * sq, 1 - 0.3 * sq, 1 + 0.25 * sq]}><group position={[0, RBOL * s, 0]}><Cerebro s={RBOL * 1.12 * s} rot={[0.15, -0.5 + 0.2 * Math.sin(t * 1.4), 0]} aceso={aceso} luz={luz ?? ((i) => (i % 3 ? 0 : aceso))} t={t} /></group></group>
  </group>
);
const CE: Vec3 = [2.85, -1.7, 0];
/** pulinho da bolinha: 0→1 em PULO s */
const pul = (t: number, em: number) => sua(t, em, em + PULO);
/** amortecido: 1 no instante `em`, some em `dur` */
const eco = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);

// ====================================================================================================================
// S01 / S22 — closes do rosto (frame 0 e loop)
// ====================================================================================================================
export const CX0 = 520, CY0 = 1000, D0 = 1150;
/** E1 "mais": as sobrancelhas caem mais e as olheiras escurecem (batida de 1,25 s) */
const E1B: ExprPalito = { ...EXPR.E1, sobE: 24, sobD: 28, syE: 0.03, syD: 0.04, olh: 1 };
const Close: React.FC<{ expr: ExprPalito; esc: number; dy?: number; pisca?: number; t: number; luz?: number; cab?: number; cx?: number; D?: number; children?: React.ReactNode }> = ({ expr, esc, dy = 0, pisca = 0, t, luz = 1, cab = 0, cx = CX0, D = D0, children }) => (
  <Palco><FundoClose luz={luz} s={1 + (esc - 1) * 0.4} />
    <PalitoG x={cx} y={CY0 + dy + 1.2 * D * esc} D={D * esc} expr={expr} pose={{ ...POSE.emPe, cab, bE: [-24, -10], bD: [24, 10] }} t={t} piscaAuto={false} pisca={pisca} respira={false} />
    {children}
  </Palco>
);
export const S01: React.FC = () => {
  const { t, tl } = useP(1), esc = 1 + 0.06 * (tl / TS(2)), a = B.s01.pisca;
  const pis = tl < a ? 0 : tl < a + 0.25 ? troca(tl, a, 0.25) : 1 - sua(tl, a + 0.25, a + 0.62);
  const expr = mixExpr(EXPR.E1, E1B, troca(t, B.s01.sobr, 8 / FPS));
  // o "z" escapa do tufo (mola 0,8) e estoura
  const z = B.s01.z, kz = t < z ? 0 : mola(t, z, 0.8), uz = lin(t, z, z + 0.4), es = lin(t, z + 0.27, z + 0.4);
  return (<Close expr={expr} esc={esc} dy={-6 * Math.sin((2 * PI * tl) / 1.6)} pisca={pis} t={t}>
    {t >= z && es < 1 ? <><Ze x={mix(640, 838, c01(kz))} y={mix(604, 668, c01(kz)) - 10 * uz} s={mix(30, 104, c01(kz)) * (1 + 0.5 * es)} o={vis(t, z, 2) * (1 - es)} rot={-12 + 10 * uz} />
      {es > 0 ? [0, 1, 2, 3, 4, 5].map((i) => { const g = (i * PI) / 3 + 0.4, r1 = 62 + 40 * es, r2 = r1 + 30; return <line key={i} x1={838 + r1 * Math.cos(g)} y1={658 + r1 * Math.sin(g)} x2={838 + r2 * Math.cos(g)} y2={658 + r2 * Math.sin(g)} stroke={PALITO.creme} strokeWidth={9} strokeLinecap="round" opacity={(1 - es) * 0.95} />; }) : null}</> : null}
  </Close>);
};
/** S22 (loop): começa mais aberto (0,94) e em push-in até a escala 1,00 e a pose EXATA do frame 0 no último quadro */
export const S22: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, i0 = TS(22) * FPS, u = c01((f - i0) / (DURACAO - 1 - i0)), tau = (f - (DURACAO - 1)) / FPS;
  const kA = troca(t, B.s22.abre, 8 / FPS), kO = troca(t, B.s22.olheira, 7 / FPS), kC = troca(t, B.s22.converge, 7 / FPS), E = EXPR.E1;
  const ini: ExprPalito = { ...E, palE: 0.97, palD: 0.99, olh: 0.3, tuf: 0.2, ba: 0.16, bs: -0.1, bt: -3, bk: 0.2, sobE: 8, sobD: 10, oxE: -0.1, oyE: 0.5, oxD: 0.1, oyD: 0.5 };
  const meio = mixExpr(ini, { ...ini, palE: E.palE + 0.06, palD: E.palD + 0.05 }, kA), com = mixExpr(meio, { ...meio, olh: E.olh, tuf: E.tuf }, kO);
  return <Close expr={mixExpr(com, E, kC)} esc={0.94 + 0.06 * u} dy={-6 * Math.sin((2 * PI * tau) / 1.6)} t={t} />;
};
/** capa 1 = o frame 0 */
export const CenaCapa1: React.FC = () => <Close expr={EXPR.E1} esc={1} t={0} />;

// ====================================================================================================================
// S02 — no sofá: senta num tranco, a bateria esvazia, desaba
// ====================================================================================================================
const espelha = (p: PosePalito): PosePalito => ({ tr: -p.tr, cab: -p.cab, bE: [-p.bD[0], -p.bD[1]], bD: [-p.bE[0], -p.bE[1]], pE: [-p.pD[0], -p.pD[1]], pD: [-p.pE[0], -p.pE[1]] });
const GROGUE: ExprPalito = { ...EXPR.E1, palE: 0.36, palD: 0.42, olh: 0.5, tuf: 0.75, ba: 0.25, bs: -0.15 };
export const S02: React.FC = () => {
  const { t, u } = useP(2), km = molaS(t, B.s02.senta, 0.85), kc = c01(km), kd = troca(t, B.s02.desaba, 8 / FPS), D = 300;
  const cam: Cam = { s: 1 + 0.04 * u, cx: 560, cy: 900 };
  const pose = mixPose(mixPose(POSE.deitado, POSE.sentadoLado, kc), POSE.desabado, kd), expr = mixExpr(mixExpr(EXPR.E2, GROGUE, troca(t, B.s02.senta + 0.1)), EXPR.E1, kd);
  const n = t < B.s02.esvazia ? 3 : Math.max(0, 2 - Math.floor((t - B.s02.esvazia) / 0.075)), hx = 600, hy = mix(1000, 1040, kc) + 14 * kd;
  return (<><Palco>
    <Camada cam={cam} f={0.8}><Parede chao={1260} /><Janela x={110} y={430} w={230} h={340} facho={[620, 830]} /></Camada>
    <Camada cam={cam}>
      <ellipse cx={540} cy={1300} rx={520} ry={54} fill={K.tapete} />
      <Sofa x0={90} x1={1010} y={1050} /><Almofada x={232} y={992} rot={-14} />
      <PalitoG x={hx} y={hy} D={D} rot={mix(-80, 0, km)} pose={pose} expr={expr} t={t} piscaAuto={false} respira={kc > 0.9} />
      <Bateria x={600} y={452 + 10 * kd} s={118} n={n} k={ent(t, B.s02.bat)} />
    </Camada>
  </Palco><Topo texto="MAIS CANSADO" em={B.s02.desaba} t={t} /></>);
};

// ====================================================================================================================
// S03 — dormindo na cama: a seta acusa o travesseiro (CULPADO?) e o visto inocenta
// ====================================================================================================================
export const S03: React.FC = () => {
  const { t, u } = useP(3), cam: Cam = { s: 1 + 0.035 * u, cx: 540, cy: 900 }, D = 250;
  const ks = ent(t, B.s03.seta, 9), sai = sua(t, B.s03.visto, B.s03.visto + 0.36), g = ((1 - ks) * -150 * PI) / 180, px = 236, py = 866, L = 380, a0 = -1.13 + g;
  return (<><Palco>
    <Camada cam={cam} f={0.8}><Parede chao={1290} luz={0.8} /><Janela x={730} y={370} w={210} h={290} luz={0.8} facho={[-520, 900]} /></Camada>
    <Camada cam={cam}>
      <Cama x0={110} x1={1010} y={1010} lado="esq" trav={[480, 164]} />
      <PalitoG x={737} y={932} D={D} rot={-82} pose={POSE.deitado} expr={EXPR.E2} t={t} piscaAuto={false} />
      <Cobertor xa={540} xb={1004} y={900} base={1040} />
      <Zzz x={560} y={770} t={t} s={0.9} />
      <Visto x={226} y={962} s={128} k={ent(t, B.s03.visto)} />
      {t >= B.s03.seta && sai < 1 ? <g transform={`translate(0 ${-1000 * sai})`}><Seta x0={px + L * Math.cos(a0) * (0.5 + 0.5 * ks)} y0={py + L * Math.sin(a0) * (0.5 + 0.5 * ks)} x1={px} y1={py} e={50} o={vis(t, B.s03.seta)} /></g> : null}
    </Camada>
  </Palco><Rot x={640} y={520} texto="CULPADO?" tam={92} em={B.s03.etq} t={t} tom="coral" rot={-4} /></>);
};

// ====================================================================================================================
// S04 / S10 — o quarto com o despertador (close que recua; depois ele toca)
// ====================================================================================================================
const RX = 290, RY = 930, RR = 150;
const Quarto: React.FC<{ t: number; cam: Cam; expr: ExprPalito; zzz?: number; relogio: React.ReactNode; children?: React.ReactNode; luz?: number }> = ({ t, cam, expr, zzz = 0, relogio, children, luz = 1 }) => (<Palco>
  <Camada cam={cam} f={0.82}><Parede chao={1330} luz={luz} /><Janela x={520} y={300} w={220} h={300} luz={luz} facho={[-560, 860]} /></Camada>
  <Camada cam={cam}>
    <Cama x0={430} x1={1040} y={900} lado="dir" trav={[330, 130]} />
    <PalitoG x={527} y={828} D={230} rot={82} pose={POSE.deitado} expr={expr} t={t} piscaAuto={false} />
    <Cobertor xa={410} xb={700} y={806} base={930} />
    {zzz > 0.01 ? <Zzz x={850} y={690} t={t} s={0.62} o={zzz} /> : null}
  </Camada>
  <Camada cam={cam} f={1.08}><Mesinha x={RX} y={RY + 172} w={390} />{relogio}{children}</Camada>
</Palco>);
const SONOLENTO: ExprPalito = { ...EXPR.neutro, palE: 0.5, palD: 0.55, bs: 0, bw: 0.12, sobE: 6, sobD: 6 };
export const S04: React.FC = () => {
  const { t } = useP(4), kr = sst(t, B.s04.recua, B.s04.recua + 0.9), cam: Cam = { s: mix(mix(1.32, 1.22, lin(t, TS(4), B.s04.recua)), 1, kr), cx: mix(RX, 540, kr), cy: mix(RY, 960, kr), px: 540, py: mix(880, 960, kr) };
  const kg = sua(t, B.s04.gira, B.s04.gira + 0.78), ks = ent(t, B.s04.seta, 7), kf = troca(t, B.s04.fecha, 8 / FPS);
  return (<><Quarto t={t} cam={cam} expr={mixExpr(SONOLENTO, EXPR.E2, kf)} zzz={vis(t, B.s04.fecha + 0.1, 6)} relogio={<Relogio x={RX} y={RY} R={RR} h={305 + 150 * kg} m={62 + 1440 * kg} />}>
    {t >= B.s04.seta ? <Seta x0={RX + 228 + 150 * (1 - ks)} y0={RY - 356 - 190 * (1 - ks)} x1={RX + 108} y1={RY - 172} e={38} o={vis(t, B.s04.seta)} /> : null}
  </Quarto><Topo texto="É DO RELÓGIO" em={B.s04.seta} t={t} /></>);
};
export const S10: React.FC = () => {
  const { t, u } = useP(10), cam: Cam = { s: 1 + 0.03 * u, cx: 540, cy: 960 }, kt = t < B.s10.toca ? 0 : 1 - lin(t, B.s10.toca + 0.75, B.s10.toca + 1.0), dt = t - B.s10.toca;
  return (<><Quarto t={t} cam={cam} expr={EXPR.E2} zzz={1} luz={0.55} relogio={<Relogio x={RX} y={RY} R={RR} h={62} m={205} aceso={ent(t, B.s10.acende, 6) * (0.8 + 0.2 * Math.sin(t * 9))} martelo={kt * 22 * Math.sin(dt * 58)} toca={kt * ent(t, B.s10.toca, 4)} pulo={kt * 26 * Math.abs(Math.sin(dt * 13))} rot={kt * 3.5 * Math.sin(dt * 26)} />} />
    <Rot x={770} y={596} texto="SONO PROFUNDO" tam={50} em={B.s10.selo} t={t} tom="indigo" rot={-3} /></>);
};

// ====================================================================================================================
// S05 — a escada do sono (3D)
// ====================================================================================================================
export const S05: React.FC = () => {
  const { t, u } = useP(5), k = pul(t, B.s05.pula), ks = t < B.s05.surge ? 0 : mola(t, B.s05.surge, 0.42), da = (t - B.s05.acende) / (4 / FPS), ac = da < 0 ? -1 : da < 4 ? Math.floor(da) : 1;
  return (<><Mundo t={t} pov={orb([2.85, mix(-1.15, -1.95, u), 0], 14.6 - 0.5 * u, 0.5, 0.22, 60, 100, 54)} area={13} alvo={CE} indigo={0.3} dia={0.3}>
    <Escada aceso={ac} brilho={0.5 + 0.4 * lin(t, B.s05.acende + 0.5, B.s05.acende + 0.7)} />
    <Bola p={posBola(k)} cor={corBola(k)} t={t} s={ks} />
  </Mundo><Topo texto="ESCADA DO SONO" em={B.s05.acende} t={t} /></>);
};
// S06 — close do degrau azul-céu: sono leve, fácil de acordar
export const S06: React.FC = () => {
  const { t, u } = useP(6), k = 1 - sst(t, B.s06.pula, B.s06.pula + PULO) + sst(t, B.s06.volta, B.s06.volta + PULO), pov = orb([1.0, -0.2, 0], 14.5 - 0.4 * u, 0.25, 0.14, 200), pb = posBola(k), p1 = posBola(1), ko = ent(t, B.s06.ondas, 6);
  const r = proj(pov, [1.9, -1.44, 1.25]), s = proj(pov, [3.3, 1.35, 0]), ds = t - B.s06.sino;
  return (<Mundo t={t} pov={pov} area={10} alvo={[1.2, -0.6, 0]} indigo={0.08} dia={0.5} sobre={<>
    <Svg><Sino x={Math.min(880, s[0])} y={s[1]} s={120} k={ent(t, B.s06.sino)} bal={ds > 0 ? 20 * Math.sin(ds * 30) * Math.exp(-ds * 3.2) : 0} toca={ds > 0 ? Math.exp(-ds * 2.6) : 0} /></Svg>
    <Rot x={r[0]} y={r[1]} texto="SONO LEVE" tam={78} em={B.s06.rot} t={t} tom="ceu" rot={-3} /></>}>
    <Escada aceso={1} brilho={0.5} />
    <Bola p={pb} cor={corBola(k)} t={t} brilho={0.3} />
    <Ondas c={[p1[0], p1[1] + 0.95, 0.3]} larg={1.9} amp={0.11} freq={17} vel={22} t={t} a={ko * (0.3 + 0.7 * c01(k))} />
  </Mundo>);
};
// S07 — a régua do cochilo: 20 MIN, 30 MIN, e a escada escura embaixo
export const S07: React.FC = () => {
  const { t, a } = useP(7), ki = sst(t, B.s07.inclina, B.s07.inclina + 0.55), x = mix(0.5, 2, sua(t, a - 0.1, B.s07.vinte + 0.02)) + sua(t, B.s07.vinte + 0.2, B.s07.trinta + 0.02) + 0.15 * lin(t, B.s07.trinta, TS(8));
  const pov = orb(m3([1.6, 0.1, 0], [1.75, -0.45, 0], ki), mix(11.5, 12.2, ki) - 0.3 * lin(t, a, TS(8)), 0.26, mix(0.14, 0.18, ki), mix(250, 200, ki)), ate = mix(3.02, R_FIM, ent(t, B.s07.trinta, 9));
  const r = (m: number) => proj(pov, [m / 10, -1.08, 0.45]);
  return (<Mundo t={t} pov={pov} area={15} alvo={[2.6, -2, 0]} indigo={mix(0.15, 0.3, ki)} dia={0.3} sobre={<>
    <Rot x={r(20)[0] - mix(48, 26, ki)} y={r(20)[1]} texto="20 MIN" tam={mix(62, 56, ki)} em={B.s07.vinte} t={t} /><Rot x={r(30)[0] + mix(40, 66, ki)} y={r(30)[1]} texto="30 MIN" tam={mix(62, 56, ki)} em={B.s07.trinta} t={t} /></>}>
    <Regua ate={ate} /><Despertador p={[x, 0.31, 0]} t={t} />
    <group position={[-0.5, -3.3, -0.4]}><Escada brilho={0.3} aceso={-1} /></group>
  </Mundo>);
};
// S08 — de baixo para cima: a bolinha pousa no degrau índigo
export const S08: React.FC = () => {
  const { t, u } = useP(8), k = 2 + lin(t, B.s08.pousa - 0.3, B.s08.pousa), pb = posBola(k), ki = sua(t, B.s08.indigo, B.s08.indigo + 0.5), ko = lin(t, B.s08.ondas, B.s08.ondas + 0.25);
  return (<><Mundo t={t} pov={orb([4.9, -2.75, 0], 11.6 - 0.5 * u, -0.34, -0.2, 40)} area={13} alvo={CE} indigo={mix(0.4, 1, ki)}>
    <Escada aceso={t >= B.s08.pousa ? 3 : -1} brilho={0.5 + 0.3 * ki} />
    <Bola p={pb} cor={corBola(k)} t={t} aceso={mix(0.7, 0.3, ki)} sq={eco(t, B.s08.pousa, 0.26)} />
    <Ondas c={[pb[0], pb[1] + 1.0, 0.3]} larg={3.2} amp={0.3} freq={3.4} vel={3.2} t={t} a={ko} />
  </Mundo><Rot x={500} y={430} texto="SONO PROFUNDO" tam={88} em={B.s08.rot} t={t} tom="indigo" rot={-3} /></>);
};
// S09 — close da bolinha-cérebro no fundo: as luzinhas apagam, sobra um pulso
const LZ9: [number, number][] = [[-0.5, 0.3], [0.02, 0.46], [0.5, 0.26], [-0.3, -0.16], [0.56, -0.28], [-0.62, -0.02], [0.12, 0.02]];
export const S09: React.FC = () => {
  const { t, u } = useP(9), ko = sua(t, B.s09.ondas, B.s09.ondas + 0.45), kf = lin(t, B.s09.ondas, B.s09.ondas + 0.45), dp = t - B.s09.pulso, ry = -0.4 + 0.06 * Math.sin(t * 0.9), S = 1.22;
  // 6 luzinhas pérola apagam uma a uma (4 quadros de intervalo); a 7ª fica como um pulso fraco
  const luz = (j: number) => (j < 6 ? (0.8 + 0.2 * Math.sin(t * 5 + j * 2)) * (1 - lin(t, B.s09.apaga + (j * 4) / FPS, B.s09.apaga + (j * 4 + 3) / FPS)) : dp < 0 ? 0.85 : 0.3 + 0.4 * Math.sin(dp * 5.2) ** 2);
  return (<><Mundo t={t} pov={orb([0, 0, 0], 9.6 - 0.5 * u, 0.4, 0.1, 150)} area={8} indigo={1}>
    <Cerebro s={S} rot={[0.1, ry, 0]} aceso={mix(0.5, 0.14, lin(t, B.s09.apaga, B.s09.pulso))} luz={() => 0} t={t} />
    <group rotation={[0.1, ry, 0]}>{LZ9.map(([a, b], j) => { const c = Math.sqrt(1 - a * a - b * b), k = luz(j), q: Vec3 = [(Math.cos(0.8) * a + Math.sin(0.8) * c) * 0.86 * S * 1.02, b * 0.74 * S * 1.04, (-Math.sin(0.8) * a + Math.cos(0.8) * c) * 1.04 * S * 1.02];
      return k < 0.02 ? null : <group key={j} position={q}><mesh geometry={bola(12)} material={liso(PEROLA)} scale={0.075 * (0.4 + 0.6 * k)} renderOrder={8} /><Luz p={[0, 0, 0.05]} s={0.62} a={0.85 * k} c={PEROLA} ordem={12} /></group>; })}</group>
    {/* a fase é a integral da velocidade (13 → 3 rad/s): a onda desacelera sem pular */}
    <Ondas c={[0, 1.5, 0.4]} larg={4.6} amp={mix(0.12, 0.3, ko)} freq={mix(9, 3.1, ko)} vel={1} t={13 * (t - TS(9)) - 10 * (0.45 * (kf ** 6 - 3 * kf ** 5 + 2.5 * kf ** 4) + Math.max(0, t - B.s09.ondas - 0.45))} gr={0.045} />
  </Mundo><Rot x={500} y={1405} texto="QUASE DESLIGA" tam={84} em={B.s09.rot} t={t} rot={-3} /></>);
};

// ====================================================================================================================
// S11 — puxar a tomada
// ====================================================================================================================
export const S11: React.FC = () => {
  const { t, u } = useP(11), kp = sua(t, B.s11.puxa, B.s11.puxa + 8 / FPS), fora = 0.9 * kp, pov = orb([0.6, 0.1, 1.0], 12 - 0.4 * u, 0.85, 0.12, 0, -90), km = ent(t, B.s11.mao, 8), ka = 1 - lin(t, B.s11.apaga, B.s11.apaga + 5 / FPS);
  const g = proj(pov, [0, 0.05, 1.15 + fora]), mx = mix(1240, g[0] + 26, km), my = mix(1420, g[1] + 6, km), cx = mx + 250, cy = my + 250, pb: Vec3 = [-0.9, 1.55, 0.9];
  return (<><Mundo t={t} pov={pov} area={9} alvo={[0, 0, 1]} indigo={0.3} sobre={<Svg>
    <polyline points={`1180,${cy + 420} ${cx},${cy} ${mx},${my}`} fill="none" stroke={PALITO.traco} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" /><circle cx={mx} cy={my} r={50} fill={PALITO.traco} /></Svg>}>
    <Tomada fora={fora} sq={eco(t, B.s11.puxa, 0.22)} giro={0.5 * kp} />
    <Cabo a={[0, -0.05 * fora, 1.62 + fora]} b={[pb[0] + 0.3, pb[1] - 0.3, pb[2] + 0.2]} barriga={mix(1.5, 1.9, kp)} bal={eco(t, B.s11.puxa, 0.7) * 0.35} t={t} />
    <Bola p={pb} cor={PEROLA} t={t} s={0.95} aceso={0.5 * ka} brilho={0.45 * ka} luz={(i) => (i % 3 ? 0 : (0.6 + 0.3 * Math.sin(t * 4 + i)) * ka)} />
  </Mundo><Topo texto="PUXAR A TOMADA" em={B.s11.puxa} t={t} /></>);
};

// ====================================================================================================================
// S12 — tela dividida fixa: o corpo levanta, o cérebro ainda está lá embaixo
// ====================================================================================================================
const Metade: React.FC<{ cima: boolean; children: React.ReactNode }> = ({ cima, children }) => <AbsoluteFill style={{ clipPath: cima ? "inset(0px 0px 960px 0px)" : "inset(960px 0px 0px 0px)" }}>{children}</AbsoluteFill>;
const QuartoCima: React.FC<{ t: number; s: number; km: number; expr: ExprPalito }> = ({ t, s, km, expr }) => { const cam: Cam = { s, cx: 540, cy: 560, px: 540, py: 560 }, kc = c01(km);
  return (<Palco>
    <Camada cam={cam} f={0.82}><Parede chao={1010} luz={0.7} /><Janela x={120} y={300} w={200} h={270} luz={0.7} facho={[520, 760]} /></Camada>
    <Camada cam={cam}>
      <Cama x0={330} x1={1050} y={770} lado="dir" trav={[320, 126]} />
      <PalitoG x={575} y={mix(702, 716, kc)} D={220} rot={mix(82, 0, km)} pose={mixPose(POSE.deitado, espelha(POSE.sentadoLado), kc)} expr={expr} t={t} piscaAuto={false} respira={kc > 0.9} />
      <Cobertor xa={310} xb={mix(700, 560, kc)} y={mix(676, 690, kc)} base={800} />
    </Camada>
  </Palco>); };
const EscadaBaixo: React.FC<{ t: number; k: number; dist: number; sobre?: React.ReactNode }> = ({ t, k, dist, sobre }) => (
  <Mundo t={t} pov={orb([5.7, -2.9, 0], dist, 0.3, 0.1, -440, 0)} area={13} alvo={CE} indigo={0.9} sobre={sobre}><Escada aceso={3} brilho={0.6} /><Bola p={posBola(k, 0.5)} cor={corBola(3)} t={t} aceso={0.3} /></Mundo>
);
export const S12: React.FC = () => {
  const { t, u } = useP(12), km = molaS(t, B.s12.senta, 0.7), kf = sua(t, B.s12.foco, B.s12.foco + 0.4);
  const tenta = (em: number) => troca(t, em, 0.22) - sua(t, em + 0.22, em + 0.5), k = 3 - 0.42 * (tenta(B.s12.tenta1) + tenta(B.s12.tenta2));
  return (<AbsoluteFill>
    <Metade cima><QuartoCima t={t} s={1 + 0.03 * u} km={km} expr={mixExpr(EXPR.E2, EXPR.E3, troca(t, B.s12.senta + 0.06))} /><AbsoluteFill style={{ backgroundColor: "#140C06", opacity: 0.16 * kf }} /></Metade>
    <Metade cima={false}><EscadaBaixo t={t} k={k} dist={20 - 0.6 * u} /><AbsoluteFill style={{ backgroundColor: "#0C0A1E", opacity: 0.5 * (1 - kf) }} /></Metade>
    <div style={{ position: "absolute", left: 0, top: 957, width: 1080, height: 6, backgroundColor: PEROLA }} />
    <Rot x={250} y={352} texto="CORPO SIM" tam={76} em={B.s12.etq} t={t} rot={-4} /><Rot x={640} y={1034} texto="CÉREBRO NÃO" tam={68} em={B.s12.etq + 2 / FPS} t={t} tom="indigo" rot={2} />
  </AbsoluteFill>);
};
/** capa 3: tela dividida — em cima o Palito de olhos arregalados na cama (E3), embaixo a bolinha presa no degrau índigo */
export const CenaCapa3: React.FC = () => (<AbsoluteFill>
  <Metade cima><QuartoCima t={0} s={1.25} km={1} expr={EXPR.E3} /></Metade><Metade cima={false}><EscadaBaixo t={0} k={3} dist={17} /></Metade>
  <div style={{ position: "absolute", left: 0, top: 957, width: 1080, height: 6, backgroundColor: PEROLA }} />
</AbsoluteFill>);

// ====================================================================================================================
// S13 — close: cabeça pesada (E4) · S17 — close: descansado (E5)
// ====================================================================================================================
const TONTO: ExprPalito = { ...EXPR.E3, abre: 1, pup: 0.7, palE: 0.2, palD: 0.24, sobE: 5, sobD: 5, syE: -0.01, syD: -0.01, bs: -0.12, olh: 0.3 };
export const S13: React.FC = () => {
  const { t, tl, u } = useP(13), kn = troca(t, B.s13.nevoa, 0.42), kp = troca(t, B.s13.palp, 8 / FPS), kt = sua(t, B.s13.tomba, B.s13.tomba + 0.5), a = B.s13.pisca;
  const com: ExprPalito = { ...mixExpr(TONTO, EXPR.E4, kp), nev: 0.7 * kn }, pis = t < a ? 0 : t < a + 0.22 ? troca(t, a, 0.22) : 1 - sua(t, a + 0.22, a + 0.6);
  return (<><Close expr={com} esc={(1 + 0.04 * u) * (1120 / D0)} dy={-5 * Math.sin((2 * PI * tl) / 1.6)} pisca={pis} t={t} luz={0.45} cab={20 * kt} cx={CX0 - 150 * kt} /><Topo texto="CABEÇA PESADA" em={B.s13.tomba} t={t} /></>);
};
export const S17: React.FC = () => {
  const { t, tl, u } = useP(17), ko = troca(t, B.s17.olha, 7 / FPS), E = EXPR.E5, kv = ent(t, B.s17.visto);
  return (<><Close expr={mixExpr({ ...E, bs: 0.8, ba: 0.45, bw: 0.26 }, { ...E, oxE: 0.85, oxD: 0.85, oyE: -0.1, oyD: -0.1, syD: -0.075 }, ko)} esc={(1 + 0.05 * u) * (1110 / D0)} dy={-6 * Math.sin((2 * PI * tl) / 1.6)} t={t} luz={1.5} cx={480}>
    <Visto x={886} y={536} s={140} cor={CEU} k={kv} />
  </Close><Topo texto="20 MIN = SONO LEVE" em={B.s17.texto} t={t} /></>);
};

// ====================================================================================================================
// S14 — a sala: a bola de ferro no tornozelo (inércia do sono)
// ====================================================================================================================
const PESADO: ExprPalito = { ...EXPR.E4, nev: 0.75 };
export const S14: React.FC = () => {
  const { t, u } = useP(14), D = 260, chao = 1196, k1 = troca(t, B.s14.passo1, 12 / FPS), k2 = troca(t, B.s14.passo2, 10 / FPS), cam: Cam = { s: 1 + 0.035 * u, cx: 540 + 30 * u, cy: 900 };
  const pose = mixPose(mixPose({ ...POSE.emPe, tr: 7, cab: 14, bE: [-4, 6], bD: [8, 16] }, POSE.passo, Math.sin(PI * k1) * 0.9 + 0.1 * k1), POSE.passo2, Math.sin(PI * k2) * 0.9), hx = 400 + 70 * k1 + 80 * k2, hy = chao - (PROP.p1 + PROP.p2) * D - 10 + 5 * Math.sin(t * 2.1);
  const cai = lin(t, TS(14) - 0.05, B.s14.bola + 0.13) ** 2, bx = 222 + 34 * k2, by = chao + 6 - 560 * (1 - cai) - 26 * eco(t, B.s14.bola + 0.13, 0.22) * Math.abs(Math.sin((t - B.s14.bola - 0.13) * 20));
  const d = (g: number): [number, number] => [Math.sin((g * PI) / 180), Math.cos((g * PI) / 180)], j = d(pose.pE[0]), f = d(pose.pE[1]), ax = hx + D * (PROP.p1 * j[0] + PROP.p2 * f[0]), ay = hy + D * (PROP.p1 * j[1] + PROP.p2 * f[1]);
  return (<><Palco>
    <Camada cam={cam} f={0.8}><Parede chao={1160} /><Janela x={90} y={400} w={250} h={370} facho={[640, 800]} /></Camada>
    <Camada cam={cam} f={0.9}><Sofa x0={610} x1={1250} y={1010} /><Almofada x={760} y={950} rot={12} s={0.9} /></Camada>
    <Camada cam={cam}>
      <ellipse cx={520} cy={1262} rx={500} ry={50} fill={K.tapete} />
      <SombraPalito x={hx} y={chao + 14} w={250} /><SombraPalito x={bx} y={chao + 10} w={150 * cai} />
      <BolaFerro x={bx} y={by} r={60} ax={ax - 8} ay={ay - 4} />
      <PalitoG x={hx} y={hy} D={D} pose={pose} expr={PESADO} t={t * 0.55} />
    </Camada>
  </Palco><Topo texto="INÉRCIA DO SONO" em={B.s14.rot} t={t} /></>);
};

// ====================================================================================================================
// S15 / S16 / S20 — a régua do cochilo (pergunta, payoff, o meio)
// ====================================================================================================================
const Glifo: React.FC<{ x: number; y: number; tam: number; cor: string; o?: number; rot?: number }> = ({ x, y, tam, cor, o = 1, rot = 6 }) => <div style={{ ...TXT, left: x, top: y, fontSize: tam, color: cor, WebkitTextStroke: `${Math.round(tam * 0.05)}px ${PALITO.traco}`, paintOrder: "stroke fill", transform: `translate(-50%, -50%) rotate(${rot}deg)`, opacity: o }}>?</div>;
export const S15: React.FC = () => {
  const { t, u } = useP(15), ate = 3 + 1.3 * ent(t, B.s15.estica, 8) - 2.7 * ent(t, B.s15.encolhe, 8), pov = orb([2.15, 0.2, 0], 15.2 - 0.5 * u, 0.2, 0.16, 110);
  const kq = t < B.s15.interr ? 0 : mola(t, B.s15.interr, 0.5), q = proj(pov, [1.55, 0.31, 0.3]), a = proj(pov, [0.12, -1.05, 0.5]), b = proj(pov, [ate - 0.12, -1.05, 0.5]), ks = ent(t, B.s15.estica, 4);
  return (<><Mundo t={t} pov={pov} area={12} alvo={[2.3, 0, 0]} indigo={0.25} sobre={<>
    <Svg>{t >= B.s15.estica ? <Seta x0={a[0]} y0={a[1]} x1={Math.max(a[0] + 120, mix(a[0] + 160, b[0], ks))} y1={b[1]} e={30} cor={K.bege} o={vis(t, B.s15.estica)} duas /> : null}</Svg>
    {t >= B.s15.interr ? <Glifo x={q[0]} y={q[1] - 150 - 200 * (1 - kq)} tam={300} cor={PEROLA} o={vis(t, B.s15.interr, 3)} rot={5 + 3 * Math.sin(t * 2)} /> : null}</>}>
    <Regua ate={ate} /><Despertador p={[0.32, 0.31, 0]} t={t} s={0.8} />
  </Mundo><Topo texto="QUAL O TAMANHO CERTO?" em={B.s15.texto} t={t} max={78} min={68} /></>);
};
const ACORDOU: ExprPalito = { ...EXPR.E5, bs: 0.85 };
export const S16: React.FC = () => {
  const { t, u } = useP(16), c = B.s16.cai, kd = sst(t, B.s16.desliza, B.s16.desliza + 0.56), z = 1 + 0.12 * lin(t, c, c + 4 / FPS) - 0.08 * sua(t, c + 4 / FPS, c + 1.0), pxu = 460 * z * (1 + 0.02 * u);
  const pov = orb([mix(1.85, 2.2, kd), 0.35, 0], 3140 / pxu, 0.16, 0.12, 110, 40), q = lin(t, c - 0.34, c), yM = 0.31 + 1.5 * (1 - q * q) - 0.06 * eco(t, c, 0.2), r = proj(pov, [2, 0, 0.5]);
  // o Palito pequeno deitado na zona azul-céu (entre 20 e 30 MIN), que pula de pé acordado
  const kp = molaS(t, B.s16.pula, 0.5), kc = c01(kp), D = 200 * (pxu / 500), h = proj(pov, [2.95, 0.31, 0.3]), salto = 0;
  return (<Mundo t={t} pov={pov} area={10} alvo={[2, 0, 0]} indigo={0.12} dia={0.5 + 0.3 * lin(t, c, c + 0.8)} sobre={<>
    <Svg><PalitoG x={h[0]} y={h[1] - 6 - D * 0.8 * kc - salto} D={D} rot={mix(-78, 0, kp)} pose={mixPose({ ...POSE.deitado, pE: [-40, 46], pD: [-30, 52] }, mixPose(POSE.bracosCima, POSE.emPe, lin(t, B.s16.pula + 0.5, B.s16.pula + 0.7) * 0), kc)} expr={mixExpr(EXPR.E2, ACORDOU, troca(t, B.s16.pula))} t={t} piscaAuto={false} respira={false} /></Svg>
    <Rot x={r[0]} y={Math.min(1080, r[1] + 76)} texto="20 MIN" tam={76} em={B.s16.rot} t={t} /></>}>
    <Regua /><Despertador p={[2, yM, 0]} t={t} s={0.64} toca={lin(t, c, c + 5 / FPS) * (1 - lin(t, c + 0.9, c + 1.3))} />
  </Mundo>);
};
export const S20: React.FC = () => {
  const { t, u } = useP(20), x = mix(2, 5.3, sua(t, B.s20.anda, B.s20.para + 0.03)), pov = orb([4.7, 0.1, 0], 30.5 - 0.8 * u, 0.16, 0.2, 170, 40), m = proj(pov, [x, 0.75, 0.2]), kx = ent(t, B.s20.x);
  return (<><Mundo t={t} pov={pov} area={14} alvo={[4.7, 0, 0]} indigo={mix(0.3, 0.6, lin(t, B.s20.para, B.s20.para + 0.4))} sobre={<Svg><Xis x={m[0]} y={m[1]} s={250} k={kx} /></Svg>}>
    <Regua pulso={t >= B.s20.para ? 0.5 + 0.5 * Math.sin((t - B.s20.para) * 7) : 0} /><Despertador p={[x, 0.31, 0]} t={t} />
  </Mundo><Topo texto="NO MEIO = PIOR" em={B.s20.texto} t={t} /></>);
};
/** capa 2: a régua ocupando o quadro (em perspectiva), 20 MIN e 90 MIN com visto, o meio índigo com X coral; o Palito descansado pequeno embaixo à esquerda */
export const CenaCapa2: React.FC = () => { const pov = orb([4.7, 0.1, 0], 29, -0.35, 0.3, 215, 40), p = (x: number, y: number) => proj(pov, [x, y, 0.2]), e = (m: number) => proj(pov, [m / 10, -1.0, 0.5]);
  return (<Mundo t={0} pov={pov} area={14} alvo={[4.7, 0, 0]} indigo={0.35} dia={0.2} sobre={<>
    <Svg><Visto x={p(2, 1.3)[0]} y={p(2, 1.3)[1]} s={190} cor={CEU} /><Visto x={p(9, 1.2)[0] - 10} y={p(9, 1.2)[1]} s={170} cor={CEU} /><Xis x={p(5.3, 1.1)[0]} y={p(5.3, 1.1)[1]} s={230} />
      <SombraPalito x={240} y={1490} w={190} /><PalitoG x={240} y={1490 - 0.8 * 184 - 8} D={184} pose={POSE.emPe} expr={EXPR.E5} t={0} piscaAuto={false} /></Svg>
    <Rot x={e(20)[0]} y={e(20)[1] + 24} texto="20 MIN" tam={70} em={0} t={1} /><Rot x={e(90)[0] - 20} y={e(90)[1] + 24} texto="90 MIN" tam={70} em={0} t={1} /></>}>
    <Regua pulso={0.6} />
  </Mundo>); };

// ====================================================================================================================
// S18 / S19 — o ciclo inteiro: a escada em V e a bolinha subindo de volta
// ====================================================================================================================
const CV: Vec3 = [5.7, -2.7, 0];
export const S18: React.FC = () => {
  const { t, u } = useP(18), pov = orb(CV, mix(26, 40, 1 - (1 - u) ** 2.2), 0.16, 0.2, 140, 40), sobe = (4 + 3 * lin(t, B.s18.monta, B.s18.monta + 0.48)) / 7, x = mix(2, 9, sua(t, B.s18.corre, B.s18.rot + 0.02));
  const br = lin(t, B.s18.brilha, B.s18.brilha + 0.2) * (1 - lin(t, B.s18.brilha + 0.2, B.s18.brilha + 0.55)), r = proj(pov, [9 * 1.21, -6.4 - 1.25 * 1.21, 0.5]);
  return (<Mundo t={t} pov={pov} area={22} alvo={CV} indigo={0.35} dia={0.25} sobre={<Rot x={r[0] - 96} y={Math.min(1128, r[1] + 26)} texto="90 MIN" tam={72} em={B.s18.rot} t={t} />}>
    <Escada curva sobe={sobe} aceso={3} brilho={0.5 + 0.9 * br} />
    <Bola p={posBola(3)} cor={corBola(3)} t={t} aceso={0.3} />
    <group position={[0, -6.4, 0]} scale={1.21}><Regua /><Despertador p={[x, 0.31, 0]} t={t} /></group>
  </Mundo>);
};
export const S19: React.FC = () => {
  const { t } = useP(19), k = 3 + pul(t, B.s19.pula) + pul(t, B.s19.pula + 0.32) + pul(t, B.s19.topo), kc = sua(t, TS(19), TS(20));
  // câmera firme e lenta (um empurrão suave em direção ao topo); quem se move é a bolinha
  const pov = orb(m3([9.0, -1.7, 0], [9.5, -1.25, 0], kc), mix(28.5, 26, kc), 0.16, 0.12, -40, 40), pb = posBola(k), dia = c01((k - 4.4) / 1.6), ds = t - B.s19.sino, ks = ent(t, B.s19.sino, 8);
  const h = proj(pov, [12.62, 0.24, 0.4]), sn = proj(pov, [10.6, 2.1, 0]), D = 136;
  const luz = (i: number) => (i % 3 ? 0 : mix(0.2, 1, lin(t, B.s19.luzes + (i / 3) * (1 / FPS), B.s19.luzes + (i / 3) * (1 / FPS) + 0.12)));
  return (<><Mundo t={t} pov={pov} area={16} alvo={[8.5, -1.5, 0]} indigo={mix(0.7, 0, c01((k - 3) / 2.4))} dia={0.75 * dia} sobre={<Svg>
    <PalitoG x={h[0]} y={h[1] - 6 - 10 * ks} D={D} pose={mixPose({ ...POSE.sentado, cab: 8, tr: 4 }, { ...POSE.sentado, bE: POSE.bracosCima.bE, bD: POSE.bracosCima.bD }, ks)} expr={mixExpr(EXPR.E2, EXPR.E5, ks)} t={t} piscaAuto={false} />
    <Sino x={sn[0]} y={sn[1]} s={104} k={ent(t, B.s19.sino)} bal={ds > 0 ? 20 * Math.sin(ds * 30) * Math.exp(-ds * 3) : 0} toca={ds > 0 ? Math.exp(-ds * 2.4) : 0} /></Svg>}>
    <Escada curva aceso={Math.round(k)} brilho={0.55} />
    <Bola p={pb} cor={corBola(k)} t={t} aceso={mix(0.3, 1, lin(t, B.s19.luzes, B.s19.luzes + 0.4))} luz={luz} />
  </Mundo><Topo texto="CICLO INTEIRO" em={B.s19.sino} t={t} /></>);
};

// ====================================================================================================================
// S21 — acordar lá no fundo: o despertador coral arranca a bolinha pelo elástico
// ====================================================================================================================
export const S21: React.FC = () => {
  const { t, u } = useP(21), pov = orb([5.7, -2.9, 0], 17 - 0.4 * u, 0.24, 0.08, -445, 40), ke = ent(t, B.s21.estica, 6), ar = lin(t, B.s21.arranca, B.s21.arranca + 0.24) ** 2.2, p0 = posBola(3), pb: Vec3 = [p0[0], p0[1] + 0.16 * ke * (1 - ar) + 9.5 * ar, p0[2]];
  const g = proj(pov, [pb[0], pb[1] + 0.5, pb[2]]), RXc = 520, RYc = 420, dt = t - B.s21.toca, kt = dt < 0 ? 0 : 1 - lin(dt, 0.7, 0.95), da = t - B.s21.arranca - 0.22, solto = da > 0;
  // elástico pérola: frouxo → esticado → (depois do arranque) pendurado, balançando e assentando
  const bal = solto ? 150 * Math.exp(-da * 4.2) * Math.sin(da * 15) : 0, ex = solto ? RXc + bal : g[0], ey = solto ? RYc + 400 - 40 * Math.exp(-da * 5) : g[1], folga = solto ? bal * 0.5 : 70 * (1 - ke) * Math.sin(t * 2.4 + 1);
  const el = `M ${RXc} ${RYc + 150} Q ${(RXc + ex) / 2 + folga} ${(RYc + 150 + ey) / 2} ${ex} ${ey}`;
  return (<Mundo t={t} pov={pov} area={13} alvo={CE} indigo={1} sobre={<Svg>
    <path d={el} fill="none" stroke={PALITO.traco} strokeWidth={mix(22, 15, ke)} strokeLinecap="round" /><path d={el} fill="none" stroke={PEROLA} strokeWidth={mix(12, 7, ke)} strokeLinecap="round" />
    <Relogio x={RXc} y={RYc} R={96} cor={CORAL} corS="#C9513F" corL="#FFE1D9" h={40} m={200} aceso={kt} martelo={kt * 22 * Math.sin(dt * 58)} toca={kt * ent(t, B.s21.toca, 4)} pulo={kt * 16 * Math.abs(Math.sin(dt * 13))} rot={kt * 4 * Math.sin(dt * 26)} /></Svg>}>
    <Escada aceso={3} brilho={0.6} />
    <Bola p={pb} cor={corBola(3)} t={t} aceso={0.3 + 0.4 * ar} sq={-0.5 * ke * (1 - ar) - 0.6 * ar * (1 - ar) * 4} />
  </Mundo>);
};

/** PLANO[n] = componente do plano n (1..22) */
export const PLANO: React.FC[] = [S01, S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22];
