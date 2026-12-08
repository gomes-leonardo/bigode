// Cenas do Short "coçar o olho": 22 planos (S01–S22), um componente por plano. POUCOS CORTES: o frescor vem das
// batidas DENTRO do plano (tempo.ts → B), cada uma com cubic-bezier(0.16, 1, 0.3, 1) ou mola, e de câmera lenta e
// sempre viva. Sem tremida de câmera, sem flash, sem whip-pan; um só zoom-punch (S15). Quando algo pula ou toca, quem
// se mexe é o objeto. O PALITO é 2D por cima (src/kit/Palito); o fenômeno (olho de vidro, córnea, cone) é Three.js.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GanchoFrame0, useFontesProntas } from "../../kit";
import { EXPR, POSE, PALITO, PalitoG, PunhoPalito, SombraPalito, mixExpr, mixPose, troca, type ExprPalito, type PosePalito } from "../../kit/Palito";
import type { Vec3 } from "../../kit/Planeta3D";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import type { Pov } from "../mosca/base";
import { c01, mix, useT } from "../papel/base";
import { olha, proj } from "../cachorro/geo";
import { CenaC, Fumaca } from "../chiclete/pecas";
import { Poeira as Poeira3 } from "../pontos/pecas";
import { Anel, Brilho, Cornea, CEU, CORAL, DedoUnha, Fita, Gota, MANT, MENTA, Olho, PEROLA, Punho, RC, Raio, Z0, naEsfera, zDomo, type Domo } from "./pecas";
import { Aneis, Alerta, Calendario, Camada, Cristal, Estrela, Folha, Forca, Fundo, FundoClose, Germe, Interrog, K, Lagrima, Mancha, Medidor, Mesa, Palco, Pano, Pena, Poeira, Riscos, Seta, Visto, Xis, type Cam } from "./desenho";
import { B, DURACAO, FPS, TS } from "./tempo";

const PI = Math.PI;
const lin = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** câmera e grandes movimentos: parte e chega com velocidade zero */
const sua = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
const sst = (t: number, a: number, b: number) => { const k = lin(t, a, b); return k * k * (3 - 2 * k); };
/** batida: 0→1 em q quadros (cubic-bezier(0.16, 1, 0.3, 1)) */
const ent = (t: number, em: number, q = 5) => troca(t, em, q / FPS);
/** opacidade de quem entra: sobe em q quadros */
const vis = (t: number, em: number, q = 3) => (t < em ? 0 : c01(((t - em) * FPS + 1) / q));
/** mola que parte do repouso, passa ~10% e assenta (movimento grande sem estalo) */
const molaS = (t: number, em: number, dur = 0.6) => { const x = (t - em) / dur; return x <= 0 ? 0 : 1 - Math.exp(-5 * x) * (Math.cos(7 * x) + (5 / 7) * Math.sin(7 * x)); };
/** mola com overshoot maior (entrada "spring 0.5–0.8") */
const molaE = (t: number, em: number, dur = 0.5) => { const x = (t - em) / dur; return x <= 0 ? 0 : 1 - Math.exp(-4.2 * x) * (Math.cos(8.5 * x) + (4.2 / 8.5) * Math.sin(8.5 * x)); };
/** amortecido: 1 no instante `em`, some em `dur` */
const eco = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
const useP = (n: number) => { const t = useT(), a = TS(n), b = TS(n + 1); return { t, tl: t - a, u: c01((t - a) / (b - a)), a, b }; };
const m3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** câmera em órbita: olha para `alvo` a `dist`, girada `yaw` e erguida `el`; o alvo cai em (540 − dx, 960 − dy) px */
const orb = (alvo: Vec3, dist: number, yaw: number, el: number, dy = 70, dx = 0, fov = 34): Pov => {
  const f: Vec3 = [-Math.sin(yaw) * Math.cos(el), -Math.sin(el), -Math.cos(yaw) * Math.cos(el)], r: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], u: Vec3 = [-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el)];
  const k = (2 * dist * Math.tan((fov * PI) / 360)) / 1920, a: Vec3 = [alvo[0] + r[0] * dx * k - u[0] * dy * k, alvo[1] + r[1] * dx * k - u[1] * dy * k, alvo[2] + r[2] * dx * k - u[2] * dy * k];
  return olha([a[0] - f[0] * dist, a[1] - f[1] * dist, a[2] - f[2] * dist], a, fov, 0);
};
/** fase do círculo do punho: período 0,5 s; inverte o sentido em `inv` (suave, 4 quadros) */
const W0 = (2 * PI) / 0.5;
const faseInv = (t: number, inv: number) => { const a = inv, b = inv + 4 / FPS, I = t < a ? 0 : t < b ? (b - a) * (lin(t, a, b) ** 3 - lin(t, a, b) ** 4 / 2) : (b - a) / 2 + (t - b); return W0 * (t - 2 * I); };

// ---------- textos por cima ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
type Tom = "claro" | "escuro" | "coral" | "ceu" | "menta";
const TOM: Record<Tom, [string, string, string]> = { claro: [PALITO.traco, "#F6ECD2", PALITO.traco], escuro: ["#FFFFFF", "rgba(42,28,18,0.92)", "#F3E6CF"], coral: [PALITO.traco, CORAL, PALITO.traco], ceu: ["#12324A", CEU, "#12324A"], menta: ["#0F3B2C", MENTA, "#0F3B2C"] };
/** rótulo que estala (scale 0,9→1 em 5 quadros) e fica parado. Medido: lança erro se não couber em x 60–940 */
const Rot: React.FC<{ x: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom; rot?: number }> = ({ x, y, texto, tam = 70, em, t, tom = "claro", rot = 0 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const w = larguraTexto(texto, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + tam * 0.76, xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (w > 880) throw new Error(`[olho] rótulo "${texto}" com ${Math.round(w)} px não cabe na área segura`);
  if (y < 250 || y > 1130) throw new Error(`[olho] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre (250–1130)`);
  return <div style={{ ...TXT, left: xc, top: y, fontSize: tam, color: c, backgroundColor: f, border: `${Math.max(4, Math.round(tam * 0.07))}px solid ${b}`, borderRadius: Math.round(tam * 0.2), padding: `${Math.round(tam * 0.16)}px ${Math.round(tam * 0.3)}px ${Math.round(tam * 0.2)}px`, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${0.9 + 0.1 * ent(t, em)})`, opacity: vis(t, em) }}>{texto}</div>;
};
/** o texto-gancho no topo (caixa marrom-escura #2A1C12 a 85%, branco, bold condensada) */
export const Topo: React.FC<{ texto: string; em: number; t: number; y?: number; max?: number; min?: number; q?: number }> = ({ texto, em, t, y = 268, max = 128, min = 110, q = 5 }) => t < em ? null : (
  <AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * ent(t, em, q)})`, transformOrigin: `500px ${y + 130}px`, opacity: vis(t, em, q) }}>
    <GanchoFrame0 texto={texto} y={y} tamanhoMax={max} tamanhoMin={min} cor="#FFFFFF" corBase="#FFFFFF" fundoCaixa="rgba(42,28,18,0.85)" corContorno="nenhum" fonte={FONTE_NANQUIM} peso={700} raio={14} xCentro={500} />
  </AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;

// ---------- o mundo 3D: fundo escuro-quente, fumaça fina, poeira, luz quente de cima ----------
const Mundo: React.FC<{ t: number; pov: Pov; area?: number; alvo?: Vec3; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ t, pov, area = 5, alvo = [0, 0, 0], sobre, children }) => (
  <CenaC t={t} pov={pov} area={area} alvo={alvo} amb={0.62} dir={1.0} sobre={sobre}>
    <Fumaca t={t * 0.02} c={[alvo[0], alvo[1], alvo[2] - 2.4 * area]} raio={2.6 * area} n={12} s={area / 10} /><Poeira3 t={t * 0.04} n={40} c={[alvo[0], alvo[1], alvo[2] + 0.1 * area]} raio={0.8 * area} />
    <directionalLight position={[alvo[0] + 4, alvo[1] + 40, alvo[2] + 10]} intensity={PI * 0.42} color="#FFE2B0" />
    {children}
  </CenaC>
);

// ---------- expressões travadas desta peça (o mesmo Palito; só números) ----------
const N0 = EXPR.neutro;
/** E1 ALÍVIO-FORTE (frame 0): olho esfregado espremido, o outro meio fechado e mole, sobrancelhas levantadas e relaxadas, boca bem aberta, bochecha repuxada */
export const E1: ExprPalito = { ...N0, espE: 1, palE: 0.2, palD: 0.5, pup: 0.9, oxD: -0.15, oyD: 0.2, sobE: 5, sobD: 9, syE: -0.065, syD: -0.06, bw: 0.25, ba: 0.82, bs: 0.06, bt: 3, bk: -0.35, boch: 1, tuf: 0.12 };
const E1B: ExprPalito = { ...E1, ba: 0.92, bw: 0.28, syE: -0.09, syD: -0.085, sobD: 12, palD: 0.56 };
/** E2 ESFORÇO */
const E2: ExprPalito = { ...N0, espE: 1, palD: 0, abre: 1.16, pup: 0.72, sobE: -22, sobD: -24, syE: 0.02, syD: 0.025, den: 1, bw: 0.24, boch: 1, tuf: 0.6 };
/** E3 IRRITADO (olho vermelho) */
const E3: ExprPalito = { ...N0, palE: 0.42, palD: 0.42, verE: 1, verD: 1, pup: 0.85, sobE: -20, sobD: -20, syE: 0.015, syD: 0.015, bw: 0.18, ba: 0.12, bs: -0.45, bt: -10, bk: 0.5 };
/** E4 DESCANSADO e E5 PENSATIVO: as do kit */
const E4 = EXPR.E5, E5 = EXPR.E6;
/** prazer: olhos em arco, boca sorrindo */
const PRAZER: ExprPalito = { ...N0, arc: 1, arcC: -1, palE: 1, palD: 1, bw: 0.27, ba: 0.38, bs: 1, sobE: 6, sobD: 6, syE: -0.05, syD: -0.05 };
/** coceira: pisca, franze */
const COCA: ExprPalito = { ...N0, palE: 0.34, palD: 0.12, sobE: -14, sobD: -8, syE: 0.012, bw: 0.15, bs: -0.25, bt: -6, bk: 0.3 };
/** rosto de quem esfrega (plano médio) */
const ESFREGA: ExprPalito = { ...E1, ba: 0.6, tuf: 0.3 };
const OLHO_E: [number, number] = [-0.155, -0.03];

// ====================================================================================================================
// S01 / S22 — closes do rosto (frame 0 e loop)
// ====================================================================================================================
export const CX0 = 540, CY0 = 965, D0 = 1150;
type Mao = { fase: number; raio: number; /** aproximação: deslocamento (em D) somado ao punho, 0 = no olho */ chega?: [number, number]; k?: number };
/** close extremo: a cabeça com o centro em (CX0, CY0), escala `esc`, e o punho circulando no olho esquerdo do quadro */
const Close: React.FC<{ expr: ExprPalito; esc: number; t: number; dy?: number; pisca?: number; mao?: Mao; squash?: [number, number]; cx?: number; cy?: number; D?: number; luz?: number; fundo?: string; children?: React.ReactNode }> = ({ expr, esc, t, dy = 0, pisca = 0, mao, squash = [1, 1], cx = CX0, cy = CY0, D: Dbase = D0, luz = 1, fundo, children }) => {
  const D = Dbase * esc, hx = cx, hy = cy + dy;
  const off = mao ? [Math.cos(mao.fase) * mao.raio * esc + (mao.chega?.[0] ?? 0) * D, Math.sin(mao.fase) * mao.raio * esc + (mao.chega?.[1] ?? 0) * D] : [0, 0];
  const ex = hx + OLHO_E[0] * D * squash[0], ey = hy + OLHO_E[1] * D * squash[1], fx = ex + off[0], fy = ey + off[1], rf = 0.125 * D;
  const dir = [-0.36, 1], dn = Math.hypot(dir[0], dir[1]), bx = fx + (dir[0] / dn) * 1.6 * D, by = fy + (dir[1] / dn) * 1.6 * D;
  const presente = mao && (mao.k ?? 1) > 0.001;
  // a bochecha só é puxada quando o punho encosta: usa só o giro (sem a aproximação), pesado pelo contato
  const cont = mao ? c01(1 - Math.hypot(mao.chega?.[0] ?? 0, mao.chega?.[1] ?? 0) / 0.12) : 0, gx = mao ? Math.cos(mao.fase) * mao.raio * esc : 0, gy = mao ? Math.sin(mao.fase) * mao.raio * esc : 0;
  const puxa = presente ? { ang: 128, d: [((gx / D) * 0.45 + 0.012) * cont, ((gy / D) * 0.45 - 0.02) * cont] as [number, number], larg: 36 } : undefined;
  return (<Palco fundo={fundo}>
    <FundoClose s={1 + (esc - 1) * 0.4} luz={luz} />
    <g transform={`translate(${hx} ${hy}) scale(${squash[0]} ${squash[1]}) translate(${-hx} ${-hy})`}>
      <PalitoG x={hx} y={hy} D={D} ancora="cabeca" corpo={false} expr={expr} t={t} piscaAuto={false} pisca={pisca} respira={false} puxa={puxa} />
    </g>
    {presente ? <g>
      <line x1={fx} y1={fy} x2={bx} y2={by} stroke={PALITO.traco} strokeWidth={0.072 * D} strokeLinecap="round" />
      <PunhoPalito x={fx} y={fy} r={rf} ang={Math.atan2(-dir[0], -dir[1])} />
    </g> : null}
    {children}
  </Palco>);
};
const respiro = (tau: number) => -6 * Math.sin((2 * PI * tau) / 1.6);
export const S01: React.FC = () => {
  const { t } = useP(1), esc = 1 + 0.06 * (t / TS(2)), a = B.s01.inverte, l = B.s01.lagrima, bo = B.s01.boca;
  const treme = 6 * Math.sin(2 * PI * 11 * (t - a)) * eco(t, a, 0.32);
  const e0 = mixExpr(E1, E1B, troca(t, bo, 7 / FPS));
  const pis = Math.sin(PI * lin(t, 1.0, 1.0 + 0.3)) ** 2;
  const expr: ExprPalito = { ...e0, sobE: e0.sobE + treme, syE: e0.syE + 0.004 * treme, tufG: (8 + 8 * troca(t, bo, 8 / FPS)) * Math.sin((2 * PI * t) / 0.9) };
  const dy = respiro(t), D = D0 * esc, ex = CX0 + OLHO_E[0] * D, ey = CY0 + dy + OLHO_E[1] * D;
  // a lágrima azul-céu: escorre da beira de baixo do olho espremido e estoura em 3 gotinhas (mola 0,8)
  const kd = sua(t, l, l + 0.3), estoura = l + 0.3, ks = t < estoura ? 0 : c01(molaE(t, estoura, 0.8)), sx = ex - 0.15 * D, sy = ey + 0.15 * D + 190 * kd;
  return (<Close expr={expr} esc={esc} t={t} dy={dy} pisca={pis * 0.5} mao={{ fase: faseInv(t, a), raio: 28 }}>
    <Svg>
      {t >= l && t < estoura + 0.02 ? <Lagrima x={sx} y={sy} s={46} o={vis(t, l, 3)} alonga={kd * (1 - kd) * 2} /> : null}
      {t >= estoura ? [-1, 0, 1].map((i) => <Lagrima key={i} x={sx + i * 70 * ks} y={sy + 10 - (50 - 14 * Math.abs(i)) * ks + 60 * lin(t, estoura + 0.25, estoura + 0.6)} s={22} o={1 - lin(t, estoura + 0.3, estoura + 0.55)} />) : null}
    </Svg>
  </Close>);
};
/** S22 (loop): começa mais aberto (0,94) e em push-in até 1,00 e a pose EXATA do frame 0 no último quadro */
export const S22: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, i0 = TS(22) * FPS, fim = DURACAO - 1, u = c01((f - i0) / (fim - i0)), tau = (f - fim) / FPS, esc = 0.94 + 0.06 * u;
  const p1 = B.s22.pisca, kF = troca(t, B.s22.franze, 7 / FPS), kE = troca(t, B.s22.encosta, 7 / FPS), cv = B.s22.converge, kC = c01(troca(t, cv, fim / FPS - cv));
  const pis = Math.max(Math.sin(PI * lin(t, p1, p1 + 0.2)) ** 2, Math.sin(PI * lin(t, p1 + 0.27, p1 + 0.47)) ** 2);
  const coca: ExprPalito = { ...N0, palE: 0.1, palD: 0.1, sobE: -2, sobD: 0, bw: 0.17, bs: 0.05, tuf: 0.05 };
  const franze: ExprPalito = { ...coca, sobE: -16, sobD: -12, syE: 0.012, syD: 0.008, palE: 0.3, bs: -0.2, bt: -5 };
  const quase: ExprPalito = { ...E1, ba: 0.55, syE: -0.04, syD: -0.035, palD: 0.4 };
  const expr0 = mixExpr(mixExpr(mixExpr(coca, franze, kF), quase, kE), E1, kC);
  const expr: ExprPalito = { ...expr0, tufG: 8 * Math.sin((2 * PI * tau) / 0.9) * kE };
  // o punho sobe devagar (41,00 → 41,59) e encosta; daí circula com a fase que chega a 0 no último quadro
  const sobe = sua(t, B.s22.sobe, B.s22.encosta), raio = 28 * sua(t, B.s22.encosta, B.s22.encosta + 0.25);
  return <Close expr={expr} esc={esc} t={t} dy={respiro(tau)} pisca={pis} mao={t < B.s22.sobe ? undefined : { fase: W0 * tau, raio, chega: [-0.3 * (1 - sobe), 1.05 * (1 - sobe)] }} />;
};
/** capa 1 = o frame 0 */
export const CenaCapa1: React.FC = () => <Close expr={E1} esc={1} t={0} mao={{ fase: 0, raio: 28 }} />;

// ====================================================================================================================
// S02 — na mesa, diante do notebook: coça, esfrega, alívio, recosta
// ====================================================================================================================
/** alvo da mão esquerda (em D, a partir do centro da cabeça): em repouso no colo → no olho, circulando */
const maoNoOlho = (k: number, fase: number, raio = 0.035, repouso: [number, number] = [0.1, 1.25]): [number, number] => [mix(repouso[0], OLHO_E[0] + raio * Math.cos(fase), k), mix(repouso[1], OLHO_E[1] + raio * Math.sin(fase), k)];
export const S02: React.FC = () => {
  const { t, u } = useP(2), b = B.s02, D = 236, cam: Cam = { s: 1.04, cx: 560 + 70 * u, cy: 930 };
  const kR = ent(t, b.riscos, 6), kM = molaS(t, b.esfrega, 0.42) * (1 - sua(t, b.recosta, b.recosta + 0.3)), kRec = troca(t, b.recosta, 8 / FPS), kA = troca(t, b.aneis, 8 / FPS);
  const pis = Math.sin(PI * lin(t, b.riscos, b.riscos + 0.2)) ** 2;
  let expr = mixExpr(mixExpr(N0, COCA, kR), ESFREGA, c01(kM * 1.4));
  expr = mixExpr(expr, PRAZER, kRec);
  expr = { ...expr, oxE: 0.55 * (1 - kRec), oxD: 0.55 * (1 - kRec), tufG: 6 * Math.sin(t * 9) * c01(kM) };
  const pose: PosePalito = mixPose(mixPose(POSE.sentadoLado, { ...POSE.sentadoLado, cab: 6, bD: [26, 30] }, kA), { ...POSE.sentadoLado, tr: -12, cab: -6, bD: [18, 20] }, kRec);
  const hx = 360, hy = 1080, cab: [number, number] = [hx - D * 1.2 * Math.sin((pose.tr * PI) / 180), hy - D * 1.2 * Math.cos((pose.tr * PI) / 180)], olhoX = cab[0] + OLHO_E[0] * D, olhoY = cab[1] + OLHO_E[1] * D;
  return (<><Palco>
    <Camada cam={cam} f={0.55}><Fundo hx={760} hy={760} r={760} cor={MANT} a={0.22} /></Camada>
    <Camada cam={cam} f={0.8}><rect x={-600} y={1150} width={2400} height={900} fill="#24180F" /></Camada>
    <Camada cam={cam}>
      <SombraPalito x={hx + 40} y={1278} w={300} />
      <rect x={hx - 120} y={hy + 6} width={240} height={30} rx={12} fill={K.mesaS} stroke={PALITO.traco} strokeWidth={8} /><rect x={hx - 14} y={hy + 30} width={28} height={180} fill={K.mesaS} />
      <PalitoG x={hx} y={hy} D={D} pose={pose} expr={expr} t={t} alvoE={maoNoOlho(c01(kM), W0 * (t - b.esfrega), 0.04, [0.32, 1.15])} punho={kM > 0.3 ? "E" : ""} pisca={pis} piscaAuto={t > b.recosta + 0.3} />
      <Mesa x0={560} x1={1400} y={1010} note={700} tela={0.85 + 0.15 * Math.sin(t * 3)} />
      <Riscos x={olhoX - 70} y={olhoY - 10} k={kR * (1 - lin(t, b.esfrega + 0.1, b.esfrega + 0.3))} s={0.95} lado={-1} />
      <Aneis x={olhoX} y={olhoY} r={70} k={lin(t, b.aneis, b.aneis + 0.55)} />
    </Camada>
  </Palco><Rot x={540} y={400} texto="ALÍVIO ENORME" tam={78} em={b.texto} t={t} /></>);
};

// ====================================================================================================================
// S03 — pensativo, da cintura para cima: FAZ MAL?
// ====================================================================================================================
export const S03: React.FC = () => {
  const { t } = useP(3), b = B.s03, D = 410, s = 1 + 0.06 * sst(t, TS(3), TS(4)), kV = troca(t, b.vira, 8 / FPS);
  const olhaCam: ExprPalito = { ...E5, oxE: 0, oyE: 0, oxD: 0, oyD: 0, syE: -0.085, sobE: -20 };
  const pis = Math.sin(PI * lin(t, b.pisca, b.pisca + 0.42)) ** 2;
  const kC = ent(t, b.coca, 6), hes = molaS(t, b.coca, 0.5);
  const expr = mixExpr(mixExpr(E5, olhaCam, kV), { ...olhaCam, palE: 0.3, sobE: -10, bt: -10 }, kC);
  const hx = 540, hy = 1300, cab: [number, number] = [hx, hy - 1.2 * D];
  const kI = molaE(t, b.interr, 0.5), ang = 2.4 * (t - b.pisca), oI = vis(t, b.pisca, 4);
  return (<><Palco>
    <g transform={`translate(540 860) scale(${s}) translate(-540 -860)`}>
      <Fundo hx={cab[0]} hy={cab[1]} r={520} cor={MANT} a={0.36} />
      <PalitoG x={hx} y={hy} D={D} pose={{ ...POSE.emPe, bD: [24, 10] }} expr={expr} t={t} pisca={pis} piscaAuto={false} alvoE={[mix(-0.2, -0.36, hes), mix(1.3, 0.38, hes)]} />
      {t >= b.interr ? <Interrog x={840} y={mix(120, 560, c01(kI)) + 20 * (kI - c01(kI))} s={260} rot={10 - 10 * c01(kI)} o={vis(t, b.interr, 3)} /> : null}
      {t >= b.pisca ? <Interrog x={cab[0] + Math.cos(ang) * 300} y={cab[1] - 40 + Math.sin(ang) * 110} s={92} o={oI} /> : null}
      <Riscos x={cab[0] + OLHO_E[0] * D - 70} y={cab[1] - 20} k={kC} s={0.9} lado={-1} />
    </g>
  </Palco><Rot x={500} y={330} texto="FAZ MAL?" tam={96} em={b.texto} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S04 — 3D: o olho de vidro, as lágrimas e o punho que aperta
// ====================================================================================================================
export const S04: React.FC = () => {
  const { t, u } = useP(4), b = B.s04, ks = 0.84 + 0.16 * molaE(t, b.surge, 1.0), pov = orb([0, 0, 0], 10.6 - 0.9 * u, 0.12 - 0.1 * u, 0.12, 150, 0);
  const kA = sua(t, b.aperta, b.aperta + 0.28) * (1 - sua(t, b.aperta + 0.4, b.aperta + 0.75)), sq = 0.9 * kA;
  // as três gotas: formam-se na beira de baixo (lat −0,55) e escorrem uma depois da outra pela esfera
  const gotas = [-0.42, 0, 0.42].map((lon, i) => { const kf = ent(t, b.gotas + i * 0.05, 6), e0 = b.escorre + i * 0.16, d = sua(t, e0, e0 + 0.55), lat = -0.55 - 0.95 * d, p = naEsfera(lon * (1 - 0.3 * d), lat, 1.04), cai = Math.max(0, t - (e0 + 0.55)), q: Vec3 = [p[0], p[1] - 1.8 * cai * cai - 0.25 * cai, p[2] + 0.1 * cai];
    return <Gota key={i} p={q} s={kf * (1 - lin(t, e0 + 0.7, e0 + 0.9))} alonga={d * (1 - d) * 3} />; });
  const esp = [0, 1].map((i) => { const e0 = b.espirra + i * 0.08, x = t - e0; if (x < 0 || x > 0.7) return null; const v: Vec3 = i ? [1.6, 2.2, 0.6] : [-0.9, 2.6, 0.9], p0 = naEsfera(i ? 0.5 : -0.2, 0.2, 1.05);
    return <Gota key={`e${i}`} p={[p0[0] + v[0] * x, p0[1] + v[1] * x - 4.5 * x * x, p0[2] + v[2] * x]} s={0.8 * vis(t, e0, 2) * (1 - lin(t, e0 + 0.5, e0 + 0.7))} />; });
  const kP = molaS(t, b.aperta - 0.18, 0.5);
  return (<Mundo t={t} pov={pov} area={5} sobre={<Rot x={540} y={380} texto="LÁGRIMAS" tam={84} em={b.gotas} t={t} tom="ceu" />}>
    <Olho s={ks} sq={sq} rot={[0.05, 0.12, 0]} />
    {gotas}{esp}
    {t >= b.aperta - 0.2 ? <Punho p={[mix(3.4, 1.42 - 0.1 * kA, c01(kP)), 0.05, -0.55]} rot={[0, -0.35, 0.1]} s={1.05} /> : null}
  </Mundo>);
};

// ====================================================================================================================
// S05 — 3D: o olho gira e mostra a frente; a cúpula transparente
// ====================================================================================================================
export const S05: React.FC = () => {
  const { t } = useP(5), b = B.s05, pov = orb([0, 0, 0.3], 9.2 - 2.4 * sst(t, TS(5), TS(6)), 0.06, 0.1, 140, 0), kG = troca(t, b.gira, 12 / FPS);
  const fx = mix(-1.3, 1.3, sua(t, b.faixa, b.faixa + 0.45)), kAn = sst(t, b.anel, b.anel + 10 / FPS), aD = 0.55 + 0.45 * kAn;
  return (<Mundo t={t} pov={pov} area={5} sobre={<Rot x={540} y={380} texto="CÚPULA" tam={88} em={b.texto} t={t} />}>
    <Olho rot={[0.04, mix(-0.44, 0, kG), 0]} domo={{ th: 0.07, a: aD, brilho: 0.3 * kAn }}>
      {t >= b.faixa && t < b.faixa + 0.5 ? <Brilho p={[fx, 0.05, 1.2]} s={[0.32, 1.7]} a={0.7 * Math.sin(PI * lin(t, b.faixa, b.faixa + 0.48))} /> : null}
      <group position={[0, 0, Z0 + 0.004]}><Anel R={RC + 0.01} arco={2 * PI * kAn} tubo={0.016} /></group>
    </Olho>
  </Mundo>);
};

// ====================================================================================================================
// S06 — 3D: a cúpula de perfil em corte de vidro: CÓRNEA
// ====================================================================================================================
const PERFIL = -PI / 2;
export const S06: React.FC = () => {
  const { t, u } = useP(6), b = B.s06, kI = sst(t, b.inclina, b.inclina + 0.45), pov = orb([0, 0, Z0 + 0.05], 4.6 - 0.3 * u, PERFIL + 0.34 * kI, 0.06 + 0.12 * kI, 120, 60);
  const kR = sst(t, b.raios, b.raios + 0.42), kB = sua(t, b.borda, b.borda + 0.5), dom: Domo = { th: 0.06 };
  const borda = (q: number): Vec3 => { const r = mix(RC, -RC, q); return [0.01, r, zDomo(r, dom) + 0.012]; };
  const pr = proj(pov, [0, RC * 0.6, Z0 + 0.42]);
  return (<Mundo t={t} pov={pov} area={4} alvo={[0, 0, Z0]} sobre={<Rot x={pr[0] + 120} y={Math.max(380, pr[1] - 200)} texto="CÓRNEA" tam={88} em={b.rotulo} t={t} />}>
    <Olho domo={{ ...dom, corte: true }}>
      {[-0.34, -0.12, 0.12, 0.34].map((y, i) => <Raio key={i} a={[0.02, y, 3.4]} b={[0.02, 0, 1.0]} k={c01(kR * 1.25 - i * 0.08)} r={0.014} />)}
      {kR > 0.6 ? <Brilho p={[0.02, 0, 1.02]} s={0.5} a={0.6 * (kR - 0.6) / 0.4} c={MANT} /> : null}
      <Fita pts={borda} ate={kB} de={Math.max(0, kB - 0.35)} r={0.018} c={PEROLA} />
      {kB > 0 && kB < 1 ? <Brilho p={borda(kB)} s={0.28} a={0.9} /> : null}
    </Olho>
  </Mundo>);
};

// ====================================================================================================================
// S07 — 3D: a unha arranha a cúpula
// ====================================================================================================================
export const S07: React.FC = () => {
  const { t, u } = useP(7), b = B.s07, pov = orb([0.05, 0.05, Z0 + 0.12], 5.5 - 0.3 * u, -0.38, 0.24, 120, 0), dom: Domo = { th: 0.06 };
  const caminho = (q: number): Vec3 => { const x = mix(0.44, -0.3, q), y = mix(0.26, -0.06, q) + 0.05 * Math.sin(PI * q), r = Math.hypot(x, y); return [x, y, zDomo(r, dom) + 0.014]; };
  const kE = c01(molaE(t, b.entra, 0.5)), kA = sua(t, b.arrasta, b.arrasta + 0.42), ponta = caminho(kA), fora: Vec3 = [3.2, 0.9, 1.6];
  const p = m3(fora, ponta, kE), pr = proj(pov, caminho(0.45));
  return (<Mundo t={t} pov={pov} area={3} alvo={[0, 0, Z0]} sobre={<Rot x={pr[0] + 40} y={Math.min(1080, pr[1] + 300)} texto="ARRANHÃO" tam={84} em={b.etiqueta} t={t} tom="coral" />}>
    <Olho domo={{ ...dom, a: 0.9 }}>
      <Fita pts={caminho} ate={t < b.risco ? 0 : Math.min(kA, 0.15 + kA)} r={0.016} c={CORAL} halo={3 * (0.7 + 0.3 * Math.sin(t * 14))} />
      <DedoUnha p={[p[0] + 0.02, p[1] + 0.02, p[2] + 0.18]} rot={[0.2, -0.75, 0.42]} s={0.8} />
    </Olho>
  </Mundo>);
};

// ====================================================================================================================
// S08 — a mão suja: manchas, germes que voam até o olho
// ====================================================================================================================
export const S08: React.FC = () => {
  const { t, u } = useP(8), b = B.s08, D = 400, cam: Cam = { s: 1.02 + 0.03 * u, cx: 540, cy: 960 };
  const hx = 380, hy = 1360, cab: [number, number] = [hx, hy - 1.2 * D];
  const kM = molaS(t, b.mao, 0.55), alvo: [number, number] = [mix(0.3, 0.6, c01(kM)), mix(1.25, 0.45, c01(kM)) + 0.08 * (kM - c01(kM))];
  const vx = alvo[0], vy = alvo[1] - 0.6, vn = Math.hypot(vx, vy), kk = Math.min(1, 0.659 / vn), mx = cab[0] + vx * kk * D, my = cab[1] + (0.6 + vy * kk) * D;
  const kv = sua(t, b.voa, b.voa + 0.4), fecha = troca(t, b.voa + 0.3, 6 / FPS), olhoD: [number, number] = [cab[0] + 0.155 * D, cab[1] - 0.03 * D];
  const expr = mixExpr(mixExpr(N0, { ...N0, oxD: 0.5, oxE: 0.5, oyD: 0.3, oyE: 0.3, sobD: -6, bs: -0.1 }, ent(t, b.mao, 7)), { ...N0, palD: 1, palE: 0.5, sobD: -16, sobE: -8, bs: -0.4, bt: -8 }, fecha);
  const germes = [0, 1, 2, 3].map((i) => { const a0 = b.germes + i * 0.04, kj = c01(molaE(t, a0, 0.45)), dx = [-70, 30, 110, -10][i], dy = [-120, -170, -90, -60][i], px = mx + dx * kj, py = my + dy * kj;
    const q = c01(kv * 1.1 - i * 0.03), x = mix(px, olhoD[0] + (i - 1.5) * 18, q), y = mix(py, olhoD[1] + 10, q) - 160 * Math.sin(PI * q);
    return <Germe key={i} x={x} y={y} r={30 - 6 * q} o={vis(t, a0, 3) * (1 - lin(t, b.voa + 0.35, b.voa + 0.45))} giro={t * 2 + i} />; });
  return (<><Palco>
    <Camada cam={cam} f={0.6}><Fundo hx={420} hy={700} r={640} cor={MANT} a={0.2} /></Camada>
    <Camada cam={cam}>
      <PalitoG x={hx} y={hy} D={D} pose={{ ...POSE.emPe, bE: [-10, -4] }} expr={expr} t={t} alvoD={alvo} punho="D" />
      <Poeira x={mx} y={my} r={90} k={lin(t, b.mao, b.mao + 0.7)} t={t} />
      {[[-26, -22, 22], [22, -6, 18], [-4, 26, 16]].map(([dx, dy, r], i) => <Mancha key={i} x={mx + dx} y={my + dy} r={r} k={c01(molaE(t, b.manchas + i * 0.1, 0.4))} sem={i} />)}
      {germes}
      <rect x={-500} y={1310} width={2100} height={900} fill={K.mesaS} /><rect x={-500} y={1290} width={2100} height={40} rx={10} fill={K.mesaL} stroke={PALITO.traco} strokeWidth={8} />
    </Camada>
  </Palco><Rot x={760} y={430} texto="GERMES" tam={84} em={b.etiqueta} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S09 — close (E2 ESFORÇO): esfregar forte, todo dia
// ====================================================================================================================
export const S09: React.FC = () => {
  const { t, tl } = useP(9), b = B.s09, esc = 1 + 0.035 * sst(t, TS(9), TS(10)), sqk = Math.sin(PI * lin(t, b.afunda, b.afunda + 4 / FPS)), sq: [number, number] = [1 + 0.03 * sqk, 1 - 0.035 * sqk];
  const kF = lin(t, b.forca, b.forca + 0.45), vira = sua(t, b.pagina, b.pagina + 0.3), cx = 500, cy = 1050, D = 1120;
  const ex = cx + OLHO_E[0] * D * esc, ey = cy + OLHO_E[1] * D * esc;
  const folhas = [0, 1, 2].map((i) => { const e0 = b.voam + i * 0.09, k = sua(t, e0, e0 + 0.5); if (t < e0) return null; return <Folha key={i} x={870 + 260 * k + 30 * i} y={400 - 220 * k} w={170} rot={-8 + 70 * k * (i % 2 ? -1 : 1)} o={1 - lin(t, e0 + 0.3, e0 + 0.5)} />; });
  return (<><Close expr={{ ...E2, tufG: 4 * Math.sin(t * 20) }} esc={esc} t={t} cx={cx} cy={cy} D={D} squash={sq} dy={respiro(tl)} mao={{ fase: W0 * 1.25 * tl, raio: 34 + 14 * sqk, chega: [0.02 * sqk, 0.02 * sqk] }}>
    <Svg>
      <Forca x={ex} y={ey} r={0.16 * D} k={kF} n={8} a0={-200} arco={250} />
      <Calendario x={870} y={400} w={190} vira={vira * 0.999 + (t >= b.pagina + 0.3 ? 0 : 0)} />
      {folhas}
    </Svg>
  </Close><Rot x={265} y={360} texto="TODO DIA" tam={80} em={b.texto} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S10 — 3D: o punho aperta a cúpula, que cede e afina (MAIS FRACA)
// ====================================================================================================================
export const S10: React.FC = () => {
  const { t, u } = useP(10), b = B.s10, pov = orb([0, 0, Z0 + 0.2], 6.0 - 0.3 * u, PERFIL + 0.12, 0.1, 110, 40);
  const pulso = (em: number, f: number) => Math.sin(PI * lin(t, em, em + 0.3)) * f;
  const ced = -(pulso(b.pulso1, 0.18) + pulso(b.pulso2, 0.28) + pulso(b.afina, 0.12)), kA = sst(t, b.afina, b.afina + 0.5), tr = 0.012 * Math.sin(t * 60) * eco(t, b.treme, 0.45);
  const dom: Domo = { th: mix(0.12, 0.072, kA), cede: ced, cor: kA }, ap = zDomo(0, dom);
  const pr = proj(pov, [0, 0, ap]);
  return (<Mundo t={t} pov={pov} area={4} alvo={[0, 0, Z0]} sobre={<Rot x={540} y={380} texto="MAIS FRACA" tam={88} em={b.texto} t={t} tom="coral" />}>
    <group scale={[1 + tr, 1 - tr, 1 + tr]}><Olho domo={{ ...dom, corte: true }} /></group>
    <Punho p={[0, -0.05, ap + 0.42 + 0.06 * (1 - Math.max(pulso(b.pulso1, 1), pulso(b.pulso2, 1), pulso(b.afina, 1))) + 0.35 * sua(t, b.texto, b.texto + 0.4)]} rot={[0, -PI / 2, 0]} s={0.6} />
    {void pr}
  </Mundo>);
};

// ====================================================================================================================
// S11 — 3D: a cúpula fina cede e vira uma ponta (o cone)
// ====================================================================================================================
const coneEm = (t: number) => { const b = B.s11; return { cede: 0.28 * sst(t, b.cede, b.pico), k: sst(t, b.cede + 0.25, b.pico + 0.35) }; };
export const S11: React.FC = () => {
  const { t, u } = useP(11), b = B.s11, kD = sst(t, b.desliza, b.desliza + 0.5), pov = orb([0, 0, Z0 + 0.25], 5.0 - 0.3 * u, mix(-0.95, PERFIL + 0.12, kD), mix(0.22, 0.1, kD), 110, 40);
  const c = coneEm(t), pul = Math.sin(PI * lin(t, b.brilho, b.brilho + 0.3)), dom: Domo = { th: 0.072, cor: 0.85, ...c }, ap = zDomo(0, dom);
  const kS = sua(t, b.sai, b.sai + 0.4);
  return (<Mundo t={t} pov={pov} area={4} alvo={[0, 0, Z0]}>
    <Olho domo={{ ...dom, corte: true }}>
      {t >= b.brilho ? <Brilho p={[0, 0, ap + 0.02]} s={0.4 + 0.35 * pul} a={0.55 + 0.35 * pul} c={CORAL} /> : null}
    </Olho>
    {kS < 1 ? <Punho p={[0, -0.05 + 1.4 * kS, ap + 0.68 + 2.2 * kS]} rot={[0, -PI / 2, 0]} s={0.95} /> : null}
  </Mundo>);
};

// ====================================================================================================================
// S12 — 3D: close do cone: CERATOCONE
// ====================================================================================================================
export const S12: React.FC = () => {
  const { t, u } = useP(12), b = B.s12, kE = sst(t, b.empurra, b.empurra + 0.45), pov = orb([0, 0, Z0 + 0.32], 3.7 - 0.6 * kE - 0.1 * u, PERFIL + 0.16, 0.08, 120, 40);
  const pul = Math.sin(PI * lin(t, b.pulso, b.pulso + 0.32)), dom: Domo = { th: 0.072, cor: 0.85 + 0.15 * pul, cede: 0.28, k: 1 }, ap = zDomo(0, dom);
  const kF = sst(t, b.fantasma, b.fantasma + 0.3);
  return (<Mundo t={t} pov={pov} area={3} alvo={[0, 0, Z0]} sobre={<Rot x={540} y={380} texto="CERATOCONE" tam={88} em={b.rotulo} t={t} tom="coral" />}>
    <group scale={1 + 0.03 * pul}><Olho domo={{ ...dom, corte: true }}>
      <Brilho p={[0, 0, ap + 0.02]} s={0.4 + 0.4 * pul} a={0.5 + 0.4 * pul} c={CORAL} />
      {kF > 0.01 ? <group scale={[1, 1, 1]}><OlhoFantasma k={kF} /></group> : null}
    </Olho></group>
  </Mundo>);
};
const OlhoFantasma: React.FC<{ k: number }> = ({ k }) => <Cornea th={0.06} fant={k} />;

// ====================================================================================================================
// S13 — plano aberto: 10 Palitos, nem todo mundo
// ====================================================================================================================
const FILA: [number, number][] = [[150, 760], [330, 760], [510, 760], [690, 760], [870, 760], [150, 1110], [330, 1110], [510, 1110], [690, 1110], [870, 1110]];
export const S13: React.FC = () => {
  const { t, u } = useP(13), b = B.s13, D = 140, cam: Cam = { s: 1 + 0.025 * u, cx: 540, cy: 900 };
  return (<><Palco>
    <Camada cam={cam} f={0.6}><Fundo hx={540} hy={900} r={820} cor={MANT} a={0.16} /></Camada>
    <Camada cam={cam}>
      {FILA.map(([x, y], i) => { const kE = c01(molaE(t, b.entram + i * (2 / FPS), 0.5)), dz = 1 - kE, dec = i === 9 ? 1 : 0, pc = dec ? 0.5 + 0.5 * Math.sin((t - b.decimo) * 12) : 0;
        return (<g key={i} opacity={0.35 + 0.65 * kE}>
          <SombraPalito x={x} y={y + 0.8 * D + 4} w={110} />
          {dec && t >= b.decimo ? <ellipse cx={x} cy={y - 0.35 * D} rx={0.95 * D} ry={1.55 * D} fill="none" stroke={CORAL} strokeWidth={10 + 6 * pc} opacity={vis(t, b.decimo, 3) * (0.7 + 0.3 * pc)} /> : null}
          <PalitoG x={x} y={y + 50 * dz} D={D} expr={{ ...ESFREGA, ba: 0.5 }} t={t} semente={i} alvoE={maoNoOlho(1, W0 * (t + i * 0.07), 0.05)} punho="E" />
          {i < 9 ? <Visto x={x + 0.72 * D} y={y - 1.55 * D} s={62} k={ent(t, b.vistos + (i % 5) * (1 / FPS), 5)} /> : null}
        </g>); })}
    </Camada>
  </Palco><Rot x={540} y={380} texto="NÃO É COM TODO MUNDO" tam={74} em={b.texto} t={t} /></>);
};

// ====================================================================================================================
// S14 — 3D: dois domos: o grosso segura, o com tendência cede
// ====================================================================================================================
export const S14: React.FC = () => {
  const { t, u } = useP(14), b = B.s14, kR = sst(t, b.recua, b.recua + 0.35), pov = orb([0, 1.0, 0], 12.5 + 0.9 * kR, 0.06 - 0.1 * u, 0.16, 60, 0);
  const kE = molaE(t, b.entram, 1.1), aP = sua(t, b.apertam, b.apertam + 0.25) * (1 - 0.65 * sua(t, b.apertam + 0.4, b.apertam + 0.7));
  const esq: Domo = { th: 0.12, cede: -0.08 * aP }, dir: Domo = { th: 0.06, cede: -0.34 * aP, k: 0.18 * sua(t, b.apertam, b.apertam + 0.5), cor: 0.0 };
  const pD = proj(pov, [1.25, 1.0 + 0.4, 0]), kS = sst(t, b.seta, b.seta + 0.35);
  const dom = (x: number, d: Domo, tinta?: string, i = 0) => (<group key={i} position={[x, 0.1 - 0.22 * (1 - c01(kE)), 0]} scale={0.88 + 0.12 * kE}>
    <group rotation={[-PI / 2, 0, 0]}><group rotation={[0, 0, PI / 2]}><Olho domo={{ ...d, corte: true, tinta }} /></group></group>
    <Punho p={[0, zDomo(0, d) + 0.6 + 0.35 * (1 - aP) + 1.6 * (1 - lin(t, b.apertam - 0.3, b.apertam)), 0.05]} rot={[0, 0, PI / 2]} s={0.85} />
  </group>);
  return (<Mundo t={t} pov={pov} area={8} alvo={[0, 1.0, 0]} sobre={<>
    <Svg><Seta x0={pD[0] + 150} y0={pD[1] + 250} x1={pD[0] + 150} y1={pD[1] + 250 - 260 * kS} o={vis(t, b.seta, 3)} /></Svg>
    <Rot x={pD[0]} y={Math.max(380, pD[1] - 260)} texto="TENDÊNCIA" tam={80} em={b.rotulo} t={t} /></>}>
    {dom(-1.25, esq, undefined, 0)}{dom(1.25, dir, "#D9A866", 1)}
  </Mundo>);
};

// ====================================================================================================================
// S15 — PAYOFF: tudo volta; coçada leve
// ====================================================================================================================
export const S15: React.FC = () => {
  const { t } = useP(15), b = B.s15, v = b.volta, z = 1 + 0.12 * ent(t, v, 4) - 0.05 * sst(t, v + 0.2, v + 1.4), D = 290;
  const hx = 520, hy = 1180, cab: [number, number] = [hx, hy - 1.2 * D];
  const kT = molaS(t, b.texto, 0.45), expr = mixExpr({ ...E4, bs: 0.3, ba: 0.2 }, E4, troca(t, v, 7 / FPS));
  const kPena = vis(t, b.pena, 4), pen = t - b.pena;
  const dedo: [number, number] = [mix(-0.25, OLHO_E[0] - 0.115, c01(kT)), mix(1.2, OLHO_E[1] + 0.02, c01(kT))];
  return (<><Palco>
    <g transform={`translate(540 900) scale(${z}) translate(-540 -900)`}>
      <Fundo hx={cab[0]} hy={cab[1]} r={600} cor={MANT} a={0.4} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={240} />
      <PalitoG x={hx} y={hy} D={D} expr={expr} t={t} alvoE={dedo} pose={{ ...POSE.emPe, bD: [18, 8] }} />
      {t >= b.pena ? <Pena x={cab[0] + (OLHO_E[0] - 0.12) * D - 20 + 18 * Math.sin(pen * 3)} y={cab[1] - 0.42 * D - 40 * c01(pen * 2) + 8 * Math.sin(pen * 4)} s={92} rot={-28 + 12 * Math.sin(pen * 3)} o={kPena} /> : null}
      <Calendario x={830} y={760} w={170} dias={[3, 9]} diasK={[ent(t, b.calendario + 0.1, 5), ent(t, b.calendario + 0.22, 5)]} o={vis(t, b.calendario, 3)} rot={4} />
    </g>
  </Palco><Rot x={540} y={380} texto="COÇADA LEVE" tam={88} em={b.texto} t={t} tom="menta" /></>);
};

// ====================================================================================================================
// S16 — 3D: a cúpula intacta girando; o Palito pequeno acena
// ====================================================================================================================
export const S16: React.FC = () => {
  const { t, u } = useP(16), b = B.s16, pov = orb([0, 0, 0], 11.2 - 0.6 * u, 0.0, 0.14, 120, -110), kE = molaE(t, b.entra, 0.7);
  const giro = -0.9 + 1.1 * sst(t, TS(16), TS(17)) + 0.25 * (1 - c01(kE)), pc = proj(pov, [0, 1.25, 0.4]), D = 210, hx = 230, hy = 1110;
  const ac = t < b.acena ? 0 : molaS(t, b.acena, 0.3), onda = Math.sin((t - b.acena) * 14) * c01(ac);
  return (<Mundo t={t} pov={pov} area={6} sobre={<>
    <Svg><Visto x={pc[0]} y={pc[1] - 40} s={120} k={ent(t, b.visto, 5)} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={180} />
      <PalitoG x={hx} y={hy} D={D} expr={{ ...E4, oxE: 0.5, oxD: 0.5, oyE: -0.2, oyD: -0.2 }} t={t} alvoD={[mix(0.4, 0.62 + 0.08 * onda, c01(ac)), mix(1.2, -0.3, c01(ac))]} /></Svg>
    <Rot x={540} y={340} texto="QUASE NUNCA FAZ NADA" tam={76} em={b.texto} t={t} tom="menta" /></>}>
    <group scale={0.8 + 0.2 * kE}><Olho rot={[0.06, giro, 0]} domo={{ th: 0.07, a: 1, brilho: 0.6 }} /></group>
    <Brilho p={[0, 0, 0]} s={3.2} a={0.12} c={PEROLA} soma={false} ordem={-2} />
  </Mundo>);
};

// ====================================================================================================================
// S17 — o hábito: esfrega sem parar
// ====================================================================================================================
const RastroP: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => o <= 0.01 ? null : <circle cx={x} cy={y} r={r} fill={PALITO.traco} opacity={o * 0.35} />;
export const S17: React.FC = () => {
  const { t, u, a } = useP(17), b = B.s17, D = 300, cam: Cam = { s: 1.02 + 0.04 * u, cx: 560 - 40 * u, cy: 960 };
  const hx = 470, hy = 1200, cab: [number, number] = [hx, hy - 1.2 * D], vel = 1 + 0.6 * sst(t, b.acelera, b.acelera + 0.3) + 0.4 * sst(t, b.aperta, b.aperta + 0.2);
  const fase = W0 * ((t - a) + 0.6 * Math.max(0, t - b.acelera) * sst(t, b.acelera, b.acelera + 0.3) + 0.4 * Math.max(0, t - b.aperta));
  const kAp = troca(t, b.aperta, 7 / FPS), raio = 0.04 - 0.015 * kAp;
  const expr = mixExpr(ESFREGA, { ...E3, espE: 1, palE: 0, den: 0.7, boch: 1 }, kAp);
  const mao = maoNoOlho(1, fase, raio), fx = cab[0] + mao[0] * D, fy = cab[1] + mao[1] * D;
  const rastro = (em: number, df: number) => { const o = t < em ? 0 : 1 - lin(t, em + 0.05, em + 0.5), m = maoNoOlho(1, fase - df, raio * 1.6); return <RastroP key={em + df} x={cab[0] + m[0] * D} y={cab[1] + m[1] * D} r={0.088 * D * 1.05} o={o} />; };
  void vel;
  return (<><Palco>
    <Camada cam={cam} f={0.6}><Fundo hx={520} hy={760} r={640} cor={CORAL} a={0.1} /></Camada>
    <Camada cam={cam}>
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={250} />
      {rastro(b.rastros, 1.1)}{rastro(b.rastros + 0.06, 2.2)}{rastro(b.acelera, 1.4)}
      <PalitoG x={hx} y={hy} D={D} expr={expr} t={t} alvoE={mao} punho="E" pose={{ ...POSE.emPe, bD: [22, 12] }} />
      <Alerta x={cab[0] + 20} y={cab[1] - 0.95 * D + 10 * Math.sin(t * 3)} s={120} k={c01(molaE(t, b.alerta, 0.45))} />
      <Forca x={fx} y={fy} r={0.13 * D} k={lin(t, b.aperta, b.aperta + 0.4)} n={7} a0={-220} arco={260} />
    </Camada>
  </Palco><Rot x={790} y={560} texto="O HÁBITO" tam={84} em={b.texto} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S18 — close do punho sujo + o calendário
// ====================================================================================================================
export const S18: React.FC = () => {
  const { t, u } = useP(18), b = B.s18, kE = molaS(t, b.entra, 0.5), fx = mix(330, 380, c01(kE)) + 6 * u, fy = mix(1500, 900, c01(kE)), r = 190;
  const esc = lin(t, b.escurece, b.escurece + 0.3), vira = 3 * sua(t, b.paginas, b.paginas + 0.4);
  return (<><Palco>
    <Fundo hx={420} hy={900} r={700} cor={MANT} a={0.16} />
    <line x1={fx} y1={fy} x2={fx - 260} y2={fy + 900} stroke={PALITO.traco} strokeWidth={0.6 * r} strokeLinecap="round" />
    <PunhoPalito x={fx} y={fy} r={r} ang={Math.atan2(0.28, -0.96)} />
    <Poeira x={fx} y={fy} r={r * 1.1} k={lin(t, b.entra, b.entra + 0.8)} t={t} n={18} />
    {[[-70, -60, 46], [60, -20, 40], [-10, 70, 36]].map(([dx, dy, rr], i) => <Mancha key={i} x={fx + dx} y={fy + dy} r={rr} k={c01(molaE(t, b.manchas + i * 0.08, 0.4))} esc={esc} sem={i + 3} />)}
    <Calendario x={790} y={880} w={220} vira={vira} rot={5} />
    <Xis x={790} y={900} s={150} k={ent(t, b.xis, 5)} />
  </Palco><Rot x={540} y={400} texto="FORTE · SUJA · TODO DIA" tam={70} em={b.manchas} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S19 — alergia: pólen, coceira, olho vermelho
// ====================================================================================================================
export const S19: React.FC = () => {
  const { t, u, a } = useP(19), b = B.s19, D = 300, s = 1 + 0.04 * u, hx = 520, hy = 1200, cab: [number, number] = [hx, hy - 1.2 * D];
  const kR = ent(t, b.riscos, 6), kP = molaS(t, b.pisca, 0.3) * (1 - sua(t, b.pisca + 0.32, b.pisca + 0.55)), kV = troca(t, b.vermelho, 8 / FPS), kC = sua(t, b.rotulo, b.rotulo + 0.45);
  const pis = Math.sin(PI * lin(t, b.pisca, b.pisca + 0.22)) ** 2;
  const expr = mixExpr(mixExpr(mixExpr(N0, COCA, kR), ESFREGA, c01(kP)), { ...E3, palE: 0.3, palD: 0.3 }, kV);
  const olhoX = cab[0] + OLHO_E[0] * D, olhoY = cab[1] + OLHO_E[1] * D;
  const pol = Array.from({ length: 14 }, (_, i) => { const e0 = b.polen + (i % 7) * 0.04, k = sua(t, e0, e0 + 1.1), x0 = 1120 + (i % 3) * 40, y0 = 420 + ((i * 97) % 520), x1 = 560 + ((i * 53) % 380), y1 = y0 + 40 * Math.sin(i), x = mix(x0, x1, k) + 14 * Math.sin(t * 3 + i), y = mix(y0, y1, k) + 12 * Math.cos(t * 2.4 + i);
    return <circle key={i} cx={mix(x, olhoX + 30 * Math.cos(i), kC)} cy={mix(y, olhoY + 30 * Math.sin(i), kC)} r={i % 3 ? 11 : 15} fill={i % 2 ? PEROLA : "#C9974E"} stroke={PALITO.traco} strokeWidth={4} opacity={vis(t, e0, 4) * (1 - 0.6 * kC)} />; });
  const lag = Math.max(0, t - b.vermelho - 0.15);
  return (<><Palco>
    <g transform={`translate(540 900) scale(${s}) translate(-540 -900)`}>
      <Fundo hx={cab[0]} hy={cab[1]} r={560} cor={MANT} a={0.2} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={240} />
      <PalitoG x={hx} y={hy} D={D} expr={expr} t={t + a} pisca={pis} alvoE={maoNoOlho(c01(kP), W0 * t, 0.04)} punho={kP > 0.3 ? "E" : ""} />
      <Riscos x={olhoX - 70} y={olhoY - 10} k={kR * (1 - lin(t, b.pisca, b.pisca + 0.15))} s={0.9} lado={-1} />
      {pol}
      {t > b.vermelho + 0.15 ? <Lagrima x={cab[0] + 0.24 * D} y={olhoY + 0.14 * D + 80 * c01(lag * 2)} s={30} o={vis(t, b.vermelho + 0.15, 3)} /> : null}
    </g>
  </Palco><Rot x={540} y={400} texto="ALERGIA" tam={90} em={b.rotulo} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S20 — o medidor de coceira sobe: SÓ PIORA
// ====================================================================================================================
export const S20: React.FC = () => {
  const { t, u } = useP(20), b = B.s20, D = 290, cam: Cam = { s: 1.02 + 0.03 * u, cx: 540 + 30 * u, cy: 960 }, hx = 360, hy = 1200;
  const kM = molaE(t, b.medidor, 0.8), niv = ent(t, b.sobe1, 6) + ent(t, b.sobe2, 6) + ent(t, b.topo, 6), kEs = molaS(t, b.sobe1 - 0.05, 0.3), kCa = troca(t, b.careta, 7 / FPS);
  const expr = mixExpr(mixExpr(COCA, { ...ESFREGA, verD: 0.5 }, c01(kEs)), { ...E3, bw: 0.24, bs: -0.7, bt: -14, sobE: -26, sobD: -26 }, kCa);
  return (<><Palco>
    <Camada cam={cam} f={0.6}><Fundo hx={540} hy={760} r={660} cor={CORAL} a={0.1} /></Camada>
    <Camada cam={cam}>
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={240} />
      <PalitoG x={hx} y={hy} D={D} expr={{ ...expr, oxE: 0.35 * (1 - kCa), oxD: 0.35 * (1 - kCa) }} t={t} alvoE={maoNoOlho(c01(kEs) * (1 - sua(t, b.careta, b.careta + 0.3)), W0 * 1.3 * t, 0.04)} punho="E" />
      <Medidor x={780} y={860} h={560} nivel={niv} k={c01(kM)} brilho={lin(t, b.topo, b.topo + 0.4)} />
    </Camada>
  </Palco><Rot x={540} y={380} texto="SÓ PIORA" tam={92} em={b.topo} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S21 — o pano frio e limpo
// ====================================================================================================================
export const S21: React.FC = () => {
  const { t, u } = useP(21), b = B.s21, D = 300, s = 1 + 0.04 * u, hx = 520, hy = 1210, cab: [number, number] = [hx, hy - 1.2 * D];
  const pis = Math.sin(PI * lin(t, b.hesita, b.hesita + 0.3)) ** 2, kPano = sua(t, b.pano - 0.12, b.pano + 0.17), kG = troca(t, b.gelo, 10 / FPS), kV = troca(t, b.visto, 8 / FPS);
  const expr0 = mixExpr({ ...E3, palE: 1 * kPano + 0.42 * (1 - kPano) }, { ...E3, verE: 0, verD: 0, sobE: 0, sobD: 0, bs: 0, bt: 0, bk: 0, palE: 1, palD: 0.3 }, kG);
  const expr = mixExpr(expr0, { ...E4, palE: 1, arc: 0 }, kV);
  const ox = cab[0] + OLHO_E[0] * D, oy = cab[1] + OLHO_E[1] * D, px = mix(1250, ox, kPano), py = mix(oy - 40, oy, kPano);
  return (<><Palco>
    <g transform={`translate(540 900) scale(${s}) translate(-540 -900)`}>
      <Fundo hx={cab[0]} hy={cab[1]} r={600} cor={CEU} a={0.24} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={250} />
      <PalitoG x={hx} y={hy} D={D} pose={POSE.sentado} expr={expr} t={t} pisca={pis} piscaAuto={t > b.visto} />
      <Pano x={px} y={py} w={190} rot={mix(-25, -8, kPano)} o={vis(t, b.pano - 0.12, 3)} />
      {[[-80, -70, 0], [70, -80, 1], [100, 30, 2], [-110, 20, 3]].map(([dx, dy, i]) => <Cristal key={i} x={ox + dx} y={oy + dy} s={36} k={ent(t, b.gelo + i * 0.05, 5) * (1 - lin(t, b.gelo + 0.6, b.gelo + 0.9))} rot={i * 20} />)}
      {[0, 1, 2].map((i) => { const k = lin(t, b.brilhos + i * 0.08, b.brilhos + i * 0.08 + 0.4); return k > 0 && k < 1 ? <Estrela key={i} x={ox - 80 + 80 * i + 60 * k} y={oy - 50 + 20 * i} s={34} o={Math.sin(PI * k)} /> : null; })}
      <Visto x={cab[0] + 0.85 * D} y={cab[1] - 0.6 * D} s={130} k={ent(t, b.visto, 5)} />
    </g>
  </Palco><Rot x={540} y={380} texto="PANO FRIO E LIMPO" tam={80} em={b.pano} t={t} tom="ceu" /></>);
};

// ====================================================================================================================
// capas 2 e 3
// ====================================================================================================================
/** capa 2: os dois domos — o intacto com visto menta e o de ponta com brilho coral; o Palito pequeno embaixo à esquerda */
export const CenaCapa2: React.FC = () => { const pov = orb([0, 1.0, 0], 12.0, 0, 0.16, -40, 0), p1 = proj(pov, [-1.25, 1.55, 0]), D = 150;
  return (<Mundo t={0} pov={pov} area={8} alvo={[0, 1.0, 0]} sobre={<Svg><Visto x={p1[0]} y={p1[1] - 50} s={130} /><SombraPalito x={175} y={1700} w={130} /><PalitoG x={175} y={1700 - 0.8 * D} D={D} expr={{ ...EXPR.E3, verE: 0.6, verD: 0.6 }} t={0} piscaAuto={false} /></Svg>}>
    <group position={[-1.25, 0.1, 0]}><group rotation={[-PI / 2, 0, 0]}><group rotation={[0, 0, PI / 2]}><Olho domo={{ th: 0.11, corte: true, brilho: 0.4 }} /></group></group></group>
    <group position={[1.25, 0.1, 0]}><group rotation={[-PI / 2, 0, 0]}><group rotation={[0, 0, PI / 2]}><Olho domo={{ th: 0.07, corte: true, k: 1, cede: 0.28, cor: 0.9 }}><Brilho p={[0, 0, zDomo(0, { k: 1, cede: 0.28 }) + 0.02]} s={0.7} a={0.85} c={CORAL} /></Olho></group></group></group>
  </Mundo>); };
/** capa 3: o olho de vidro com a unha riscando em coral e o Palito de olhos arregalados */
export const CenaCapa3: React.FC = () => { const pov = orb([0.05, 0.05, Z0 + 0.12], 4.4, -0.38, 0.24, -40, 0), dom: Domo = { th: 0.06 };
  const caminho = (q: number): Vec3 => { const x = mix(0.44, -0.3, q), y = mix(0.26, -0.06, q) + 0.05 * Math.sin(PI * q), r = Math.hypot(x, y); return [x, y, zDomo(r, dom) + 0.014]; }, p = caminho(0.75), D = 190;
  return (<Mundo t={0} pov={pov} area={3} alvo={[0, 0, Z0]} sobre={<Svg><SombraPalito x={880} y={1740} w={140} /><PalitoG x={880} y={1740 - 0.8 * D} D={D} expr={{ ...EXPR.E3, abre: 1.22 }} t={0} piscaAuto={false} pose={{ ...POSE.emPe, bE: [-150, -170], bD: [150, 170] }} /></Svg>}>
    <Olho domo={{ ...dom, a: 0.9 }}><Fita pts={caminho} ate={0.75} r={0.016} c={CORAL} /><DedoUnha p={[p[0] + 0.02, p[1] + 0.02, p[2] + 0.18]} rot={[0.2, -0.75, 0.42]} s={0.55} /></Olho>
  </Mundo>); };

/** PLANO[n] = componente do plano n (1..22) */
export const PLANO: React.FC[] = [S01, S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22];
