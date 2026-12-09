// Cenas do Short "segurar espirro": 24 planos (S01–S24), um componente por plano. POUCOS CORTES: o frescor vem das
// batidas DENTRO do plano (tempo.ts → B), cada uma com cubic-bezier(0.16, 1, 0.3, 1) ou mola, e de câmera lenta e
// sempre viva. Sem tremida de câmera, sem flash, sem whip-pan; um só zoom-punch (S16). Quando algo treme, quem se mexe
// é o objeto. O PALITO é 2D por cima (src/kit/Palito); o fenômeno (cabeça de vidro, tubos, tímpano) é Three.js.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GanchoFrame0, useFontesProntas } from "../../kit";
import { EXPR, POSE, PALITO, PalitoG, SombraPalito, mixExpr, mixPose, troca, type ExprPalito, type PosePalito } from "../../kit/Palito";
import type { Vec3 } from "../../kit/Planeta3D";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import type { Pov } from "../mosca/base";
import { c01, mix, useT } from "../papel/base";
import { olha, proj } from "../cachorro/geo";
import { CenaC, Fumaca } from "../chiclete/pecas";
import { Poeira as Poeira3 } from "../pontos/pecas";
import { AnelAr, Bolha, Brilho, Cabeca, CAVIDADE, CEU, Contas, CORAL, DedoUnha, MANT, MaoVidro, MENTA, NARINA, BOCA, Nuvem, OCRE, OUVIDO, PEROLA, TIMPANO, pVia } from "./pecas";
import { Aneis, Calendario, Camada, Cadeado, Carta, Fundo, FundoClose, Interrog, Lagrima, Livro, Mesa, OkClose, Palco, PincaClose, Riscos, Selo, Seta, SetaCurva, SilPinca, Tampa, TimpanoMini, Visto, Xis, type Cam } from "./desenho";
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
/** mola que parte do repouso, passa ~10% e assenta */
const molaS = (t: number, em: number, dur = 0.6) => { const x = (t - em) / dur; return x <= 0 ? 0 : 1 - Math.exp(-5 * x) * (Math.cos(7 * x) + (5 / 7) * Math.sin(7 * x)); };
/** mola com overshoot maior (entrada "spring 0.5") */
const molaE = (t: number, em: number, dur = 0.5) => { const x = (t - em) / dur; return x <= 0 ? 0 : 1 - Math.exp(-4.2 * x) * (Math.cos(8.5 * x) + (4.2 / 8.5) * Math.sin(8.5 * x)); };
/** amortecido: 1 no instante `em`, some em `dur` */
const eco = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
/** pulso suave 0→1→0 em `dur` */
const pulso = (t: number, em: number, dur = 0.3) => Math.sin(PI * lin(t, em, em + dur)) ** 2;
const useP = (n: number) => { const t = useT(), a = TS(n), b = TS(n + 1); return { t, tl: t - a, u: c01((t - a) / (b - a)), a, b }; };
const m3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** câmera em órbita: olha para `alvo` a `dist`, girada `yaw` e erguida `el`; o alvo cai em (540 − dx, 960 − dy) px */
const orb = (alvo: Vec3, dist: number, yaw: number, el: number, dy = 70, dx = 0, fov = 34): Pov => {
  const f: Vec3 = [-Math.sin(yaw) * Math.cos(el), -Math.sin(el), -Math.cos(yaw) * Math.cos(el)], r: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], u: Vec3 = [-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el)];
  const k = (2 * dist * Math.tan((fov * PI) / 360)) / 1920, a: Vec3 = [alvo[0] + r[0] * dx * k - u[0] * dy * k, alvo[1] + r[1] * dx * k - u[1] * dy * k, alvo[2] + r[2] * dx * k - u[2] * dy * k];
  return olha([a[0] - f[0] * dist, a[1] - f[1] * dist, a[2] - f[2] * dist], a, fov, 0);
};
/** bochecha que pulsa: período 0,5 s, fase 0 no instante 0 */
const W0 = (2 * PI) / 0.5;

// ---------- textos por cima ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center", letterSpacing: "0.01em" };
type Tom = "claro" | "escuro" | "coral" | "ceu" | "menta";
const TOM: Record<Tom, [string, string, string]> = { claro: [PALITO.traco, "#F6ECD2", PALITO.traco], escuro: ["#FFFFFF", "rgba(42,28,18,0.92)", "#F3E6CF"], coral: [PALITO.traco, CORAL, PALITO.traco], ceu: ["#12324A", CEU, "#12324A"], menta: ["#0F3B2C", MENTA, "#0F3B2C"] };
/** rótulo que estala (scale 0,9→1 em 5 quadros) e fica parado. Medido: lança erro se não couber em x 60–940 */
const Rot: React.FC<{ x: number; y: number; texto: string; tam?: number; em: number; t: number; tom?: Tom; rot?: number }> = ({ x, y, texto, tam = 80, em, t, tom = "claro", rot = 0 }) => {
  const pronto = useFontesProntas();
  if (!pronto || t < em) return null;
  const w = larguraTexto(texto, { fontSize: tam, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.06 + tam * 0.76, xc = Math.min(940 - w / 2, Math.max(60 + w / 2, x)), [c, f, b] = TOM[tom];
  if (w > 880) throw new Error(`[espirro] rótulo "${texto}" com ${Math.round(w)} px não cabe na área segura`);
  if (y < 250 || y > 1130) throw new Error(`[espirro] rótulo "${texto}" em y ${Math.round(y)} fora da faixa livre (250–1130)`);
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
    <Fumaca t={t * 0.02} c={[alvo[0], alvo[1], alvo[2] - 2.4 * area]} raio={2.6 * area} n={12} s={area / 10} /><Poeira3 t={t * 0.04} n={36} c={[alvo[0], alvo[1], alvo[2] + 0.1 * area]} raio={0.8 * area} />
    <directionalLight position={[alvo[0] + 4, alvo[1] + 40, alvo[2] + 10]} intensity={PI * 0.42} color="#FFE2B0" />
    {children}
  </CenaC>
);

// ---------- expressões travadas desta peça (o mesmo Palito; só números) ----------
const N0 = EXPR.neutro;
const NZ: ExprPalito = { ...N0, nar: 1 };
/** E1 SEGURANDO-FORTE (frame 0): olhos arregalados de pupila pequena, sobrancelhas em arco alto e tensas, bochechas
 * inchadas, boca selada ondulada, narizinho (a pinça e o suor são da cena) */
const E1: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.2, pup: 0.42, sobE: 9, sobD: 9, syE: -0.075, syD: -0.075, sobC: 0.9, inch: 0.55, ond: 1, bw: 0.2, bs: -0.05, tuf: 0.45, nar: 1 };
const E1X: ExprPalito = { ...E1, abre: 1.3, pup: 0.34, inch: 0.95, syE: -0.088, syD: -0.088 };
/** E2 ESFORÇO */
const E2: ExprPalito = { ...N0, den: 1, espE: 1, espD: 1, sobE: -16, sobD: -16, syE: 0.015, syD: 0.015, bw: 0.24, inch: 0.4, nar: 1 };
/** E3 DESCONFORTO */
const E3: ExprPalito = { ...N0, palE: 0.55, espD: 0.75, sobE: -10, sobD: 12, syE: 0.01, syD: -0.02, bw: 0.18, ba: 0.2, bs: -0.7, bt: -8, bk: 0.5 };
/** E4 DESCANSADO */
const E4: ExprPalito = EXPR.E5;
/** E5 PENSATIVO */
const E5: ExprPalito = EXPR.E6;
/** ALÍVIO: olhos em arco */
const ALIVIO: ExprPalito = { ...N0, arc: 1, arcC: -1, palE: 1, palD: 1, bs: 0.75, ba: 0.25, bw: 0.25, sobE: 6, sobD: 6, syE: -0.035, syD: -0.035 };
/** sorriso forçado de lábios colados (S03) */
const FORCADO: ExprPalito = { ...E1, ond: 1, bs: 0.75, bw: 0.3, inch: 0.4, abre: 1.1, pup: 0.55 };
/** a pinça no nariz (alvo da mão em D, relativo ao centro da cabeça) */
const NARIZ: [number, number] = [0.02, 0.1];

// ====================================================================================================================
// CLOSE de rosto: cabeça com o centro em (cx, cy), escala `esc`; a mão em pinça é desenhada à parte
// ====================================================================================================================
export const CX0 = 540, CY0 = 1000, D0 = 1150;
const Close: React.FC<{ expr: ExprPalito; esc: number; t: number; dy?: number; dx?: number; pisca?: number; pinca?: number; cx?: number; cy?: number; D?: number; luz?: number; cor?: string; antes?: React.ReactNode; children?: React.ReactNode }> = ({ expr, esc, t, dy = 0, dx = 0, pisca = 0, pinca = 0, cx = CX0, cy = CY0, D: Dbase = D0, luz = 1, cor, antes, children }) => {
  const D = Dbase * esc, hx = cx + dx, hy = cy + dy;
  return (<Palco>
    <FundoClose s={1 + (esc - 1) * 0.4} luz={luz} cor={cor} />
    {antes}
    <PalitoG x={hx} y={hy} D={D} ancora="cabeca" corpo={false} expr={expr} t={t} piscaAuto={false} pisca={pisca} respira={false} />
    {pinca > 0.001 ? <PincaClose x={hx + 0.012 * D} y={hy + 0.1 * D + (1 - pinca) * 0.95 * D} D={D} t={t} abre={0.35 * (1 - c01(pinca * 1.25))} /> : null}
    {children}
  </Palco>);
};
const respiro = (tau: number) => -6 * Math.sin((2 * PI * tau) / 1.6);
/** as duas gotas de suor azul-céu na testa; `k` = quanto já escorreram (0 = na testa) */
const Suor: React.FC<{ hx: number; hy: number; D: number; k: number; o?: number }> = ({ hx, hy, D, k, o = 1 }) => (<>
  <Lagrima x={hx - 0.3 * D} y={hy - 0.3 * D + 0.2 * D * k} s={0.038 * D} o={o} alonga={0.5 * Math.sin(PI * c01(k))} />
  <Lagrima x={hx + 0.33 * D} y={hy - 0.26 * D + 0.24 * D * c01(k * 1.15)} s={0.032 * D} o={o} alonga={0.5 * Math.sin(PI * c01(k * 1.15))} />
</>);
/** a expressão do frame 0 com a bochecha pulsando (fase `tau`, 0 no frame 0 e no último) e o tufo vibrando */
const vivo = (e: ExprPalito, tau: number, k = 1): ExprPalito => ({ ...e, inch: e.inch + 0.3 * Math.sin(W0 * tau) * k, tufG: e.tufG + 7 * Math.sin(2 * PI * 7 * tau) * k });

export const S01: React.FC = () => {
  const { t } = useP(1), b = B.s01, esc = 1 + 0.06 * (t / TS(2)), kI = troca(t, b.incha, 7 / FPS), dy = respiro(t), D = D0 * esc;
  const expr = vivo(mixExpr(E1, E1X, kI), t);
  return (<Close expr={expr} esc={esc} t={t} dy={dy} pinca={1} pisca={pulso(t, 1.02, 0.2)}>
    <Svg>
      <Suor hx={CX0} hy={CY0 + dy} D={D} k={sua(t, b.suor, b.suor + 1.1)} />
      <Riscos x={CX0 + 0.02 * D} y={CY0 + dy + 0.02 * D} k={ent(t, b.riscos, 4)} s={1.7} lado={1} rot={-90} />
    </Svg>
  </Close>);
};
/** S24 (loop): começa mais aberto (0,94), rosto neutro; em push-in até 1,00 e a pose EXATA do frame 0 no último quadro */
export const S24: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, i0 = TS(24) * FPS, fim = DURACAO - 1, u = c01((f - i0) / (fim - i0)), tau = (f - fim) / FPS, esc = 0.94 + 0.06 * u, b = B.s24;
  const kF = troca(t, b.franze, 7 / FPS), kP = sua(t, b.pinca, b.pinca + 0.45), kI = troca(t, b.incha, 8 / FPS), kC = c01(troca(t, b.converge, fim / FPS - b.converge));
  const franze: ExprPalito = { ...NZ, sobE: -12, sobD: -10, syE: 0.012, syD: 0.01, palE: 0.3, palD: 0.25, bs: -0.3, bt: -6, bw: 0.17 };
  const quase: ExprPalito = { ...E1, inch: 0.4, abre: 1.12 };
  const e0 = mixExpr(mixExpr(mixExpr(NZ, franze, kF), quase, kI), E1, kC);
  const expr = vivo(e0, tau, kI), dy = respiro(tau), D = D0 * esc;
  const kR = ent(t, b.riscos, 4) * (1 - sua(t, b.riscos + 0.45, b.riscos + 0.75));
  return (<Close expr={expr} esc={esc} t={tau} dy={dy} pinca={kP} pisca={pulso(t, b.riscos + 0.12, 0.2)}>
    <Svg>
      <Suor hx={CX0} hy={CY0 + dy} D={D} k={0} o={vis(t, b.incha, 4)} />
      <Riscos x={CX0 + 0.02 * D} y={CY0 + dy + 0.02 * D} k={kR} s={1.7} lado={1} rot={-90} />
    </Svg>
  </Close>);
};

// ====================================================================================================================
// S02 — biblioteca: ele segura o espirro e ninguém nota (dolly lento para a esquerda)
// ====================================================================================================================
export const S02: React.FC = () => {
  const { t, u } = useP(2), b = B.s02, cam: Cam = { s: 1.02, cx: 610 - 90 * sua(u, 0, 1), cy: 960 }, D = 260, hx = 400, hy = 1420;
  const cab: [number, number] = [hx, hy - 1.2 * D];
  const kG = troca(t, b.gota, 6 / FPS), kO = troca(t, b.olha, 7 / FPS);
  const expr = vivo({ ...mixExpr(E1, E1X, kG), oxE: 0.6 * kO, oxD: 0.6 * kO, oyE: -0.1 * kO, oyD: -0.1 * kO }, t, 0.8);
  const gy = sua(t, b.gota + 0.05, b.gota + 0.55);
  return (<><Palco>
    <Camada cam={cam} f={0.45}>
      <Fundo hx={240} hy={560} r={760} cor={MANT} a={0.26} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-80 + i * 300} y={300} width={240} height={560} rx={12} fill="#2C1E14" stroke="#3E2B1D" strokeWidth={8} />)}
      {[0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3].map((j) => <rect key={`${i}${j}`} x={-62 + i * 300} y={330 + j * 130} width={204} height={14} fill="#4A3424" />))}
    </Camada>
    <Camada cam={cam} f={0.72}>
      <Mesa x0={-200} x1={1400} y={1000} />
      {[[240, 0.0], [560, 0.6], [880, 0.2]].map(([x, s], i) => <g key={i}>
        <PalitoG x={x} y={1060} D={120} t={t + s} costas pose={{ ...POSE.sentado, bE: [-40, -110], bD: [40, 110] }} respira semente={i + 2} />
        <Livro x={x} y={985} w={110} pag={i === 1 ? lin(t, b.olha + 0.05, b.olha + 0.4) : 0} />
      </g>)}
    </Camada>
    <Camada cam={cam}>
      <PalitoG x={hx} y={hy} D={D} pose={POSE.sentado} expr={expr} t={t} alvoD={NARIZ} forma={{ D: "pinca" }} piscaAuto={false} />
      <Mesa x0={-200} x1={1400} y={1330} />
      <Aneis x={cab[0] + 0.02 * D} y={cab[1] + 0.1 * D} r={46} k={lin(t, b.aperta, b.aperta + 0.5)} />
      <Riscos x={cab[0]} y={cab[1] - 0.62 * D} k={ent(t, b.riscos, 4)} s={1.1} lado={1} rot={-90} />
      {t >= b.gota ? <Lagrima x={cab[0] + 0.3 * D} y={mix(cab[1] - 0.05 * D, 1318, gy)} s={20} o={1 - lin(t, b.gota + 0.55, b.gota + 0.62)} alonga={gy * (1 - gy) * 2} /> : null}
      {t >= b.gota + 0.55 ? <ellipse cx={cab[0] + 0.3 * D} cy={1334} rx={26 * c01((t - b.gota - 0.55) * 6)} ry={6} fill={CEU} opacity={0.85} /> : null}
    </Camada>
  </Palco><Rot x={540} y={400} texto="SEGURA" tam={96} em={b.texto} t={t} /></>);
};

// ====================================================================================================================
// S03 — o sorriso forçado: NINGUÉM PERCEBE
// ====================================================================================================================
const MEIO = { D: 440, hx: 540, hy: 1430 };
export const S03: React.FC = () => {
  const { t, u } = useP(3), b = B.s03, { D, hx, hy } = MEIO, z = 1 + 0.05 * u, cab: [number, number] = [hx, hy - 1.2 * D];
  const pis = pulso(t, b.forca, 0.22), kJ = molaS(t, b.joinha, 0.45), kD = troca(t, b.duvida, 7 / FPS);
  const expr = vivo({ ...FORCADO, ond: 1, sobE: FORCADO.sobE - 20 * kD, syE: FORCADO.syE - 0.03 * kD, bs: FORCADO.bs * (0.7 + 0.3 * ent(t, b.forca, 6)) }, t, 0.7);
  const tr = 0.006 * Math.sin(t * 41);
  const anel = Math.max(pulso(t, b.anel, 0.28), pulso(t, b.anel + 0.3, 0.28));
  return (<><Palco>
    <g transform={`translate(540 900) scale(${z}) translate(-540 -900)`}>
      <Fundo hx={cab[0]} hy={cab[1]} r={620} cor={MANT} a={0.32} />
      <PalitoG x={hx} y={hy} D={D} expr={expr} t={t} pisca={pis} piscaAuto={false} alvoD={NARIZ} forma={{ D: "pinca", E: kJ > 0.05 ? "joinha" : undefined }} alvoE={kJ > 0.02 ? [mix(-0.3, -0.62, c01(kJ)) + tr, mix(1.0, 0.42, kJ) + tr] : undefined} />
      <Suor hx={cab[0]} hy={cab[1]} D={D} k={sua(t, b.joinha, b.joinha + 0.9)} />
      {anel > 0.02 ? <circle cx={cab[0] + 0.02 * D} cy={cab[1] + 0.1 * D} r={50 + 26 * anel} fill="none" stroke={PEROLA} strokeWidth={10} opacity={anel} /> : null}
    </g>
  </Palco><Rot x={540} y={380} texto="NINGUÉM PERCEBE" tam={84} em={b.texto} t={t} /></>);
};

// ====================================================================================================================
// S04 — pensativo: FAZ MAL?
// ====================================================================================================================
export const S04: React.FC = () => {
  const { t, u } = useP(4), b = B.s04, { D, hx, hy } = MEIO, z = 1.02 + 0.05 * u, cab: [number, number] = [hx, hy - 1.2 * D];
  const kQ = molaE(t, b.interr, 0.5), kC = troca(t, b.coca, 7 / FPS), kH = molaS(t, b.hesita, 0.5);
  const expr = mixExpr(E5, { ...E5, sobE: -4, sobD: -14, syE: 0.0, syD: 0.01, bs: -0.4, bt: -4, palE: 0.25, palD: 0.25 }, kC);
  const ang = W0 * 0.35 * (t - b.orbita), orbK = vis(t, b.orbita, 4);
  const coca: [number, number] = [0.04 + 0.03 * Math.cos(t * 26), 0.1 + 0.025 * Math.sin(t * 26)];
  const mao: [number, number] = t < b.coca ? [0.5, 1.0] : t < b.hesita ? [mix(0.5, coca[0], molaS(t, b.coca, 0.35)), mix(1.0, coca[1], molaS(t, b.coca, 0.35))] : [mix(coca[0], 0.42, kH), mix(coca[1], 0.3, kH)];
  return (<><Palco>
    <g transform={`translate(540 900) scale(${z}) translate(-540 -900)`}>
      <Fundo hx={cab[0]} hy={cab[1]} r={620} cor={MANT} a={0.3} />
      <PalitoG x={hx} y={hy} D={D} expr={expr} t={t} alvoD={t >= b.coca - 0.2 ? mao : undefined} forma={{ D: "dedo" }} />
      <Interrog x={mix(860, 840, c01(kQ))} y={mix(-200, 640, kQ)} s={300} rot={12} o={vis(t, b.interr, 2)} />
      <Interrog x={cab[0] + 300 * Math.cos(ang)} y={cab[1] - 40 + 110 * Math.sin(ang)} s={110} rot={-10} o={orbK} />
      <Riscos x={cab[0] + 0.02 * D} y={cab[1] + 0.06 * D} k={ent(t, b.hesita, 4)} s={1.0} lado={-1} />
    </g>
  </Palco><Rot x={300} y={380} texto="FAZ MAL?" tam={96} em={b.texto} t={t} tom="coral" /></>);
};

// ====================================================================================================================
// S05–S13, S19 — 3D: a cabeça de vidro em perfil
// ====================================================================================================================
/** o pó ocre: entra pela narina e assenta na cavidade (k 0→1) */
const poPts = (k: number, n = 16): Vec3[] => Array.from({ length: n }, (_, i) => { const q = c01(k * 1.25 - (i % 5) * 0.06), a = i * 2.39, dest: Vec3 = [CAVIDADE[0] + 0.26 * Math.cos(a) * ((i % 4) / 4 + 0.3), CAVIDADE[1] + 0.07 * Math.sin(a * 1.7), 0.09 * Math.sin(a)], de: Vec3 = [1.55 + 0.1 * (i % 3), -0.42 + 0.05 * (i % 4), 0.05 * Math.cos(a)];
  const meio = pVia("nariz", 0.25); return q < 0.5 ? m3(de, meio, q * 2) : m3(meio, dest, (q - 0.5) * 2); });
export const S05: React.FC = () => {
  const { t, u } = useP(5), b = B.s05, pov = orb([0.12, -0.12, 0], 7.6 - 0.6 * u, 0, 0.05, 40);
  const kG = sua(t, b.gira, b.gira + 0.5), kS = molaS(t, b.sopro, 0.6), co = pulso(t, b.pulsa, 0.12) + pulso(t, b.pulsa + 0.11, 0.12) + pulso(t, b.pulsa + 0.22, 0.12);
  return (<Mundo t={t} pov={pov} area={5} alvo={[0.12, -0.12, 0]} sobre={<Rot x={540} y={360} texto="EXPLOSÃO DE AR" tam={88} em={b.texto} t={t} />}>
    <Cabeca rotY={(25 * PI) / 180 * (1 - kG)} luzCav={0.35 + 0.65 * kG} coral={0.5 * co} timpanoK={0.7}>
      <Nuvem pts={poPts(sua(t, b.po, b.po + 0.5))} r={0.022} c={OCRE} />
      {kS > 0.01 ? <Bolha p={CAVIDADE} s={[0.28 * c01(kS), 0.09 * c01(kS), 0.14 * c01(kS)]} a={c01(kS)} /> : null}
      {kS > 0.01 ? [0, 1].map((i) => <AnelAr key={i} p={[CAVIDADE[0] - 0.12 + 0.24 * i, CAVIDADE[1], 0]} R={0.1 * c01(kS * 1.2 - i * 0.15)} a={c01(kS * 1.2 - i * 0.15)} />) : null}
    </Cabeca>
  </Mundo>);
};
export const S06: React.FC = () => {
  const { t } = useP(6), b = B.s06, pov = orb([0.85, -0.2, 0], 4.3, 0.05, 0.04, 30);
  const kJ = sua(t, b.jorro, b.jorro + 0.45), kV = lin(t, b.voam, b.voam + 0.9), kA = lin(t, b.aneis, b.aneis + 0.55), kSo = 1 - sua(t, b.somem, b.somem + 0.25);
  const po: Vec3[] = Array.from({ length: 16 }, (_, i) => { const a = i * 2.39, base: Vec3 = [CAVIDADE[0] + 0.2 * Math.cos(a) * 0.6, CAVIDADE[1] + 0.05 * Math.sin(a), 0.08 * Math.sin(a)], fora: Vec3 = [1.35 + 0.15 * (i % 4), -0.34 + 0.06 * ((i * 3) % 5) - 0.12, 0.1 * Math.cos(a)];
    const p = m3(base, fora, kJ), g = kV * 2.2, r = 0.12 + 0.03 * (i % 3); return [p[0] + 0.5 * kV * (0.4 + (i % 4) * 0.15) + r * Math.cos(a + g) * kV, p[1] + r * Math.sin(a + g) * kV + 0.15 * kV * Math.sin(i), p[2]]; });
  return (<Mundo t={t} pov={pov} area={3} alvo={[0.85, -0.2, 0]} sobre={<Rot x={720} y={420} texto="PRA FORA" tam={92} em={b.texto} t={t} />}>
    <Cabeca luzCav={0.6} timpanoK={0.7}>
      <Contas via="nariz" de={0.0} ate={c01(kJ * 1.4)} n={16} fase={t * 1.6} r={0.026} a={1 - lin(t, b.jorro + 0.6, b.jorro + 0.9)} />
      <Nuvem pts={Array.from({ length: 14 }, (_, i): Vec3 => [NARINA[0] + 0.05 + 0.6 * kJ * (0.5 + (i % 5) * 0.12), NARINA[1] + 0.07 * Math.sin(i * 2.1) * (0.5 + kJ), 0.05 * Math.cos(i)])} r={0.03 * kJ * (1 - lin(t, b.jorro + 0.5, b.jorro + 0.8))} c={PEROLA} e={1.0} />
      {kSo > 0.02 ? <Nuvem pts={po} r={0.024 * kSo * (1 - 0.5 * lin(t, b.somem - 0.1, b.somem))} c={OCRE} /> : null}
      {[0, 1, 2].map((i) => { const q = c01(kA * 1.3 - i * 0.18); return <AnelAr key={i} p={[NARINA[0] + 0.08 + 0.55 * q, NARINA[1] - 0.04, 0]} R={0.06 + 0.1 * q} a={q > 0 ? 1 - q : 0} />; })}
    </Cabeca>
  </Mundo>);
};
export const S07: React.FC = () => {
  const { t, u } = useP(7), b = B.s07, pov = orb([0.6, -0.15, 0], 4.6, 0.02, 0.04, 40, -80 + 120 * u);
  const kD = molaE(t, b.dedo - 0.12, 0.5), batida = (em: number) => Math.max(0, 1 - Math.abs(t - em) / 0.12);
  const tr = 0.012 * Math.sin(t * 70) * eco(t, b.terceira, 0.4), ponta: Vec3 = [NARINA[0] + 0.06 + tr, mix(1.4, NARINA[1] + 0.02, kD), 0.04];
  const ida = (em: number) => c01((t - em + 0.25) / 0.25), volta = (em: number) => c01((t - em) / 0.3);
  const ar = t < b.volta ? ida(b.corre) * (1 - volta(b.corre)) : t < b.terceira ? ida(b.volta) * (1 - volta(b.volta)) : ida(b.terceira) * (1 - volta(b.terceira));
  return (<Mundo t={t} pov={pov} area={3.5} alvo={[0.6, -0.15, 0]} sobre={<Rot x={540} y={380} texto="O AR NÃO SAI" tam={92} em={b.texto} t={t} tom="coral" />}>
    <Cabeca luzCav={0.5} timpanoK={0.7}>
      <Contas via="nariz" de={Math.max(0, ar - 0.45)} ate={ar} n={12} fase={0} r={0.027} />
      <AnelAr p={[NARINA[0] - 0.02, NARINA[1], 0]} R={0.07 + 0.08 * (1 - batida(b.volta + 0.0))} a={batida(b.volta)} c={CORAL} tubo={0.014} />
      <AnelAr p={[NARINA[0] - 0.02, NARINA[1], 0]} R={0.07 + 0.08 * (1 - batida(b.terceira))} a={batida(b.terceira)} c={CORAL} tubo={0.014} />
    </Cabeca>
    {t >= b.dedo - 0.13 ? <DedoUnha p={ponta} rot={[0, 0, PI / 2 + 0.25]} s={0.42} /> : null}
  </Mundo>);
};
export const S08: React.FC = () => {
  const { t } = useP(8), b = B.s08, kE = sua(t, b.entra - 0.05, b.entra + 0.6), pov = orb([CAVIDADE[0] - 0.02, CAVIDADE[1] + 0.01, 0], mix(2.6, 1.7, kE), 0.04, 0.03, 0);
  const kB = 1 + 0.4 * molaS(t, b.incha, 0.5) + 0.3 * molaS(t, b.vibra, 0.4), vib = 0.006 * Math.sin(t * 80) * c01((t - b.vibra) * 3) * (t > b.vibra ? 1 : 0);
  const c = proj(pov, CAVIDADE), sx = 205 * kB, sy = 70 * kB;
  const seta = (em: number, ang: number, i: number) => { const k = molaE(t, em + i * 0.04, 0.4); if (t < em) return null; const a = (ang * PI) / 180, r0 = 0.9, r1 = 1.55;
    return <Seta key={`${em}${i}`} x0={c[0] + Math.cos(a) * sx * r0} y0={c[1] + Math.sin(a) * sy * r0 * 2.1} x1={c[0] + Math.cos(a) * sx * mix(r0 + 0.1, r1, c01(k))} y1={c[1] + Math.sin(a) * sy * mix(r0 + 0.1, r1, c01(k)) * 2.1} e={28} o={vis(t, em, 3)} />; };
  return (<Mundo t={t} pov={pov} area={2} alvo={CAVIDADE} sobre={<><Svg>{[seta(b.setas, -90, 0), seta(b.setas, 90, 1), seta(b.setas2, 180, 0), seta(b.setas2, 0, 1)]}</Svg><Rot x={540} y={360} texto="FICA PRESO" tam={92} em={b.texto} t={t} /></>}>
    <Cabeca luzCav={0.4} timpanoK={0.7} treme={vib * 60}>
      <Bolha p={[CAVIDADE[0] + 0.05, CAVIDADE[1], 0]} s={[0.18 * kB, 0.075 * kB, 0.1 * kB]} />
    </Cabeca>
  </Mundo>);
};
const SETAS9: [number, number, number][] = [[0.5, -0.1, 0], [0.5, -0.1, 180], [0.3, -0.12, 90], [0.3, -0.12, -90], [-0.05, -0.5, 200], [0.2, 0.3, -60], [-0.3, 0.2, 150], [0.0, -0.9, -20]];
export const S09: React.FC = () => {
  const { t, u } = useP(9), b = B.s09, pov = orb([0.05, -0.15, 0], 8.4 - 0.4 * u, 0, 0.05, 40);
  const inf = pulso(t, b.pulsa, 0.3) + 0.8 * pulso(t, b.onda, 0.3) + pulso(t, b.seta, 0.3);
  const setas = (em: number, desl: number) => SETAS9.map(([x, y, a], i) => { if (t < em + i * 0.025) return null; const p = proj(pov, [x, y, 0]), k = molaE(t, em + i * 0.025, 0.45), ar = ((a + desl) * PI) / 180, L = 70 + 40 * c01(k);
    return <Seta key={`${em}${i}`} x0={p[0] + Math.cos(ar) * 20} y0={p[1] - Math.sin(ar) * 20} x1={p[0] + Math.cos(ar) * L} y1={p[1] - Math.sin(ar) * L} e={22} o={vis(t, em + i * 0.025, 3) * (em === b.cabeca ? 1 - 0.55 * lin(t, b.onda, b.onda + 0.2) : 1)} />; });
  const pc = proj(pov, CAVIDADE), po = proj(pov, OUVIDO), kS = molaS(t, b.seta, 0.45);
  return (<Mundo t={t} pov={pov} area={5} alvo={[0.05, -0.15, 0]} sobre={<><Svg>{setas(b.cabeca, 0)}{setas(b.onda, 25)}{t >= b.seta ? <Seta x0={pc[0] - 30} y0={pc[1] - 10} x1={mix(pc[0] - 40, po[0] + 40, c01(kS))} y1={mix(pc[1] - 12, po[1] + 10, c01(kS))} e={40} o={vis(t, b.seta, 3)} /> : null}</Svg><Rot x={540} y={360} texto="APERTA POR DENTRO" tam={84} em={b.texto} t={t} tom="coral" /></>}>
    <Cabeca infla={inf} luzCav={0.4} coral={0.45 + 0.3 * inf} timpanoK={0.8} />
  </Mundo>);
};
export const S10: React.FC = () => {
  const { t } = useP(10), b = B.s10, kD = sua(t, b.dolly - 0.05, b.dolly + 0.75), alvo = m3([CAVIDADE[0] - 0.1, CAVIDADE[1], 0], [-0.3, 0.02, 0.08], kD), pov = orb(alvo, mix(2.4, 2.0, kD), 0.18 * kD, 0.06, 20);
  const kT = lin(t, b.tubo, b.viaja + 0.3), kTi = molaE(t, b.timpano, 0.5), vib = 0.15 * Math.sin(t * 50) * eco(t, b.timpano, 0.4);
  return (<Mundo t={t} pov={pov} area={2.5} alvo={alvo} sobre={<Rot x={560} y={380} texto="OUVIDO" tam={96} em={b.texto} t={t} />}>
    <Cabeca luzCav={0.4 * (1 - kD)} tubo={0.4 * c01(kT * 2)} timpanoK={c01(kTi)} estufa={vib}>
      <Contas via="tubinho" de={Math.max(0, kT - 0.5)} ate={kT} n={10} fase={t * 1.2} r={0.016} />
      {t >= b.tubo ? <Contas via="nariz" de={0.55} ate={1} n={6} fase={t * 0.9} r={0.02} /> : null}
      {kT > 0.95 ? <Brilho p={OUVIDO} s={0.35} a={0.6 * lin(t, b.viaja + 0.2, b.viaja + 0.35)} c={PEROLA} /> : null}
    </Cabeca>
  </Mundo>);
};
export const S11: React.FC = () => {
  const { t, u } = useP(11), b = B.s11, pov = orb([-0.1, -0.15, 0], 6.4 - 0.3 * u, 0.08, 0.05, 160);
  const mid = pVia("tubinho", 0.5), pm = proj(pov, mid), kA = sua(t, b.anel, b.anel + 0.4), kB = sst(t, b.brilha, b.brilha + 0.2), vel = 0.9 + 1.6 * kB;
  const kP = molaS(t, b.palito, 0.5), D = 140, px = mix(-160, 170, c01(kP)), py = 1500, pis = pulso(t, b.palito + 0.3, 0.2);
  const fase = t < b.brilha ? (t - b.pontos) * 0.9 : (b.brilha - b.pontos) * 0.9 + (t - b.brilha) * vel;
  return (<Mundo t={t} pov={pov} area={4} alvo={[-0.1, -0.15, 0]} sobre={<><Svg>
    {t >= b.texto ? <line x1={560} y1={460} x2={pm[0]} y2={pm[1] - 40} stroke={PALITO.traco} strokeWidth={10} strokeLinecap="round" opacity={vis(t, b.texto, 4)} strokeDasharray="4 22" /> : null}
    {t >= b.palito ? <><SombraPalito x={px} y={py + 0.8 * D + 4} w={110} /><PalitoG x={px} y={py} D={D} expr={NZ} t={t} pisca={pis} piscaAuto={false} alvoD={[0.75, -0.25]} forma={{ D: "dedo" }} /></> : null}
  </Svg><Rot x={560} y={400} texto="TUBINHO" tam={96} em={b.texto} t={t} /></>}>
    <Cabeca luzCav={0.3} tubo={0.35 + 0.65 * kB} timpanoK={1}>
      <AnelAr p={mid} R={0.16 * kA + 0.01} a={kA} rot={[0, 0, 0]} tubo={0.01} />
      {t >= b.pontos ? <Contas via="tubinho" de={0} ate={1} n={9} fase={fase} r={0.017} /> : null}
    </Cabeca>
  </Mundo>);
};
export const S12: React.FC = () => {
  const { t, u } = useP(12), b = B.s12, pov = orb([TIMPANO[0], TIMPANO[1], TIMPANO[2]], 0.95 - 0.12 * u, 0.12, 0.06, 40);
  const kE = sua(t, b.estufa, b.estufa + 0.35), kR = lin(t, b.racha, b.racha + 0.3), kP = lin(t, b.pop, b.pop + 0.35);
  const c = proj(pov, TIMPANO), kS = molaE(t, b.setas, 0.4);
  const frag: Vec3[] = kP > 0 ? Array.from({ length: 12 }, (_, i): Vec3 => { const a = i * 2.39; return [TIMPANO[0] + Math.cos(a) * 0.16 * kP, TIMPANO[1] + Math.sin(a) * 0.16 * kP - 0.05 * kP * kP, TIMPANO[2] + 0.06 + 0.25 * kP]; }) : [];
  return (<Mundo t={t} pov={pov} area={1.2} alvo={TIMPANO} sobre={<><Svg>
    <Selo x={810} y={330} s={88} k={molaE(t, b.selo, 0.35)} />
    {t >= b.setas ? [-35, 0, 35].map((a, i) => { const ar = ((180 + a) * PI) / 180, r1 = 330, r0 = mix(560, 400, c01(kS)); return <Seta key={i} x0={c[0] + Math.cos(ar) * r0} y0={c[1] + Math.sin(ar) * r0} x1={c[0] + Math.cos(ar) * r1} y1={c[1] + Math.sin(ar) * r1} e={34} o={vis(t, b.setas + i * 0.03, 3) * (1 - lin(t, b.pop, b.pop + 0.25))} />; }) : null}
    {kP > 0 ? [0, 1, 2].map((i) => { const q = c01(kP * 1.4 - i * 0.2); return q > 0 && q < 1 ? <circle key={i} cx={c[0]} cy={c[1]} r={200 + 260 * q} fill="none" stroke={CORAL} strokeWidth={14 * (1 - q) + 3} opacity={1 - q} /> : null; }) : null}
  </Svg><Rot x={300} y={1060} texto="TÍMPANO" tam={92} em={b.texto} t={t} tom="coral" /></>}>
    <Cabeca timpanoK={1} estufa={kE * (1 - 0.4 * kP)} racha={kR} luzCav={0}>
      {frag.length ? <Nuvem pts={frag} r={0.012 * (1 - kP * 0.6)} c={PEROLA} e={1.0} /> : null}
    </Cabeca>
  </Mundo>);
};
export const S13: React.FC = () => {
  const { t } = useP(13), b = B.s13, kD = sua(t, b.desce - 0.05, b.desce + 0.7), alvo = m3([0.15, -0.25, 0], [-0.12, -0.72, 0], kD), pov = orb(alvo, mix(6.8, 3.6, kD), mix(0.05, 0.2, kD), 0.05, 60);
  const kA = sua(t, b.anel, b.anel + 0.45), kM = lin(t, b.mancha, b.mancha + 0.2) * 0.45 + lin(t, b.corte, b.corte + 0.15) * 0.55;
  const kP = molaS(t, b.palito, 0.5), D = 140, px = mix(1240, 900, c01(kP)), py = 1500, kN = troca(t, b.pescoco, 7 / FPS);
  const expr = mixExpr(NZ, E3, kN);
  return (<Mundo t={t} pov={pov} area={4} alvo={alvo} sobre={<><Svg>
    <SombraPalito x={px} y={py + 0.8 * D + 4} w={110} />
    <PalitoG x={px} y={py} D={D} expr={expr} t={t} alvoE={kN > 0.02 ? [mix(-0.5, -0.05, kN), mix(1.0, 0.62, kN)] : undefined} forma={{ E: "palma" }} />
  </Svg><Rot x={540} y={380} texto="GARGANTA" tam={96} em={b.texto} t={t} /></>}>
    <Cabeca luzCav={0.25} timpanoK={1} mancha={kM}>
      <AnelAr p={pVia("garganta", 0.42)} R={0.15 * kA + 0.01} a={kA} rot={[PI / 2, 0, 0]} tubo={0.012} />
    </Cabeca>
  </Mundo>);
};
export const S19: React.FC = () => {
  const { t, u } = useP(19), b = B.s19, pov = orb([0.25, -0.2, 0], 6.6 - 0.3 * u, 0, 0.05, 40);
  const kM = molaS(t, b.mao - 0.15, 0.45), mao: Vec3 = [mix(2.4, 1.12, c01(kM)), -0.4, 0];
  const ida = c01((t - b.bate + 0.3) / 0.3), volta = lin(t, b.volta, b.volta + 0.4), tr = Math.sin(t * 60) * c01((t - b.setas) * 4) * (t > b.setas ? 1 : 0) * (1 - lin(t, b.setas + 0.5, b.setas + 0.7));
  const pn = proj(pov, NARINA), pb = proj(pov, BOCA), kX = ent(t, b.bate, 4);
  const setas = SETAS9.map(([x, y, a], i) => { if (t < b.setas + i * 0.02) return null; const p = proj(pov, [x, y, 0]), k = molaE(t, b.setas + i * 0.02, 0.4), ar = (a * PI) / 180, L = 60 + 40 * c01(k);
    return <Seta key={i} x0={p[0] + Math.cos(ar) * 18} y0={p[1] - Math.sin(ar) * 18} x1={p[0] + Math.cos(ar) * L} y1={p[1] - Math.sin(ar) * L} e={20} o={vis(t, b.setas + i * 0.02, 3)} />; });
  return (<Mundo t={t} pov={pov} area={5} alvo={[0.25, -0.2, 0]} sobre={<><Svg><Xis x={pn[0] + 80} y={pn[1] - 30} s={70} k={kX} /><Xis x={pb[0] + 80} y={pb[1] + 20} s={70} k={kX} />{setas}</Svg><Rot x={540} y={360} texto="SEM SAÍDA" tam={96} em={b.texto} t={t} /></>}>
    <Cabeca luzCav={0.3} coral={0.5 * c01((t - b.setas) * 3)} treme={tr} timpanoK={1} estufa={0.5 * lin(t, b.volta + 0.3, b.anel)} tubo={0.6 * volta}>
      <Contas via="nariz" de={Math.max(0, ida - 0.5)} ate={ida} n={10} r={0.026} a={1 - volta} />
      <Contas via="boca" de={Math.max(0, 1 - ida)} ate={1} n={8} r={0.024} a={1 - volta} fase={0.5} />
      {t >= b.volta ? <Contas via="tubinho" de={Math.max(0, volta - 0.5)} ate={volta} n={8} r={0.017} /> : null}
      <AnelAr p={[TIMPANO[0], TIMPANO[1], TIMPANO[2] + 0.04]} R={0.1 + 0.06 * lin(t, b.anel, b.anel + 0.3)} a={vis(t, b.anel, 3) * (1 - 0.6 * lin(t, b.anel + 0.3, b.anel + 0.6))} c={CORAL} rot={[0, 0, 0]} tubo={0.016} />
    </Cabeca>
    <MaoVidro p={[mao[0] + tr * 0.012, mao[1], mao[2]]} s={0.9} />
  </Mundo>);
};

// ====================================================================================================================
// planos médios de frente (S14, S16, S18, S20): o Palito inteiro ≥ 520 px, halo atrás da cabeça
// ====================================================================================================================
const FR = { D: 300, hx: 540, hy: 1150 };
const cabFR: [number, number] = [FR.hx, FR.hy - 1.2 * FR.D];
/** halo que troca de cor (dois halos sobrepostos; a troca é suave, 4–8 quadros) */
const Halo2: React.FC<{ de: string; para: string; k: number; a?: number; r?: number; hx?: number; hy?: number }> = ({ de, para, k, a = 0.3, r = 620, hx = cabFR[0], hy = cabFR[1] }) => (<>
  <Fundo hx={hx} hy={hy} r={r} cor={de} a={a * (1 - k)} />
  {k > 0.001 ? <Fundo2 hx={hx} hy={hy} r={r} cor={para} a={a * k} /> : null}
</>);
/** só o halo (sem o fundo chapado por baixo) */
const Fundo2: React.FC<{ hx: number; hy: number; r: number; cor: string; a: number }> = ({ hx, hy, r, cor, a }) => { const id = "h2" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (<g><defs><radialGradient id={id}><stop offset="0" stopColor={cor} stopOpacity={a} /><stop offset="0.45" stopColor={cor} stopOpacity={a * 0.42} /><stop offset="1" stopColor={cor} stopOpacity={0} /></radialGradient></defs><circle cx={hx} cy={hy} r={r} fill={`url(#${id})`} /></g>); };
const zoom = (s: number, children: React.ReactNode, cx = 540, cy = 900) => <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;

// S14 — CALMA: palmas para cima, o halo passa de coral para manteiga
export const S14: React.FC = () => {
  const { t, u } = useP(14), b = B.s14, { D, hx, hy } = FR, kP = molaS(t, b.palmas - 0.1, 0.5), kH = troca(t, b.halo, 8 / FPS), kDd = molaS(t, b.dedo, 0.45);
  const pis = Math.sin(PI * lin(t, b.pisca, b.pisca + 0.4)) ** 2, kS = troca(t, b.pisca, 7 / FPS);
  const expr: ExprPalito = { ...E4, ba: 0.25, bs: 0.7, bw: 0.24, sobE: 5 - 8 * kS, sobD: 5 - 8 * kS, syE: -0.045 - 0.03 * kS, syD: -0.045 - 0.03 * kS };
  const mE: [number, number] = [mix(-0.4, -0.78, c01(kP)), mix(1.05, 0.45, kP)], mD: [number, number] = [mix(0.4, 0.78, c01(kP)), mix(1.05, 0.45, kP) - 0.42 * kDd];
  return (<><Palco>
    {zoom(1 + 0.04 * u, <>
      <Halo2 de={CORAL} para={MANT} k={kH} a={0.24} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={250} />
      <PalitoG x={hx} y={hy} D={D} expr={expr} t={t} pisca={pis} piscaAuto={false} alvoE={mE} alvoD={mD} forma={{ E: "palma", D: kDd > 0.3 ? "dedo" : "palma" }} />
    </>)}
  </Palco><Rot x={540} y={330} texto="CALMA" tam={100} em={b.texto} t={t} tom="menta" /></>);
};

// S15 — RE-GANCHO: duas cartas de vidro, a tampa, o "shh" e o cadeado
const FrenteCarta: React.FC<{ mao: boolean }> = ({ mao }) => (<g>
  {mao ? <g transform="translate(-10 40)"><SilPinca s={130} /></g> : <circle cx={0} cy={40} r={52} fill="none" stroke={PALITO.traco} strokeWidth={10} />}
  <Interrog x={0} y={-80} s={120} />
</g>);
export const S15: React.FC = () => {
  const { t, u } = useP(15), b = B.s15, cam: Cam = { s: 1.0 + 0.04 * u, cx: 540, cy: 960 };
  const kC = molaS(t, b.cartas - 0.06, 0.45), v1 = sua(t, b.vira1, b.vira1 + 0.3) * (1 - sua(t, b.tampa - 0.12, b.tampa + 0.4)), v2 = sua(t, b.vira2, b.vira2 + 0.3) * (1 - sua(t, b.tampa - 0.12, b.tampa + 0.4));
  const kT = sua(t, b.tampa, b.tampa + 0.85), kS = sua(t, b.shh - 0.12, b.shh + 0.45), kL = molaE(t, b.cadeado, 0.35);
  const D = 240, px = 870, py = mix(2200, 1840, kS);
  return (<><Palco>
    <Camada cam={cam} f={0.5}><Fundo hx={540} hy={820} r={720} cor={MANT} a={0.22} /></Camada>
    <Camada cam={cam}>
      <rect x={-200} y={1000} width={1480} height={1100} fill="#4A3224" />
      <rect x={-200} y={990} width={1480} height={22} fill="#6A4A33" />
      <Carta x={mix(-260, 330, c01(kC))} y={820} w={250} vira={v1} rot={-4} frente={<FrenteCarta mao />} />
      <Carta x={mix(1340, 750, c01(kC))} y={820} w={250} vira={v2} rot={4} frente={<FrenteCarta mao={false} />} />
      <Tampa x={540} y={mix(560, 1000, kT)} w={820} o={vis(t, b.tampa, 10)} />
      <Cadeado x={540} y={940} s={130} k={c01(kL)} o={vis(t, b.cadeado, 3)} />
    </Camada>
    {t >= b.shh - 0.12 ? <PalitoG x={px} y={py} D={D} expr={{ ...E5, oxE: -0.5, oxD: -0.5, oyE: -0.2, oyD: -0.2, bs: 0, bw: 0.1, nar: 1 }} t={t} alvoD={[0.06, 0.32]} forma={{ D: "dedo" }} /> : null}
  </Palco><Rot x={540} y={330} texto="UM JEITO" tam={100} em={b.texto} t={t} /></>);
};

// S16 — PAYOFF: tudo volta (o único zoom-punch do vídeo: 1,12 → 1,00 em 6 quadros no corte)
export const S16: React.FC = () => {
  const { t, tl } = useP(16), b = B.s16, { D, hx, hy } = FR, zp = 1 + 0.12 * (1 - sst(tl, 0, 6 / FPS)), kL = sst(t, b.volta - 0.03, b.volta + 4 / FPS);
  const kA = molaS(t, b.volta, 0.5), kV = molaE(t, b.visto, 0.45), kJ = molaS(t, b.joinha, 0.45), kArc = troca(t, b.joinha, 7 / FPS);
  const expr = mixExpr({ ...E4, ba: 0.75, bw: 0.28 }, ALIVIO, kArc);
  const aneis = [0, 1, 2].map((i) => { const q = c01((t - b.volta - i * 0.12) / 0.7); return q > 0 && q < 1 ? <ellipse key={i} cx={hx} cy={hy - 0.45 * D} rx={0.3 * D + 260 * q} ry={0.16 * D + 120 * q} fill="none" stroke={PEROLA} strokeWidth={14 * (1 - q) + 3} opacity={1 - q} /> : null; });
  const mE: [number, number] = [mix(-0.4, -1.0, c01(kA)), mix(1.05, 0.55, kA)], mD: [number, number] = kJ > 0.02 ? [mix(1.0, 0.62, c01(kJ)), mix(0.55, 0.38, kJ)] : [mix(0.4, 1.0, c01(kA)), mix(1.05, 0.55, kA)];
  return (<><Palco>
    {zoom(zp * (1 + 0.03 * lin(t, b.volta, TS(17))), <>
      <Fundo hx={cabFR[0]} hy={cabFR[1]} r={680} cor={MANT} a={0.22 + 0.16 * kL} />
      <Visto x={540} y={mix(-300, 560, c01(kV))} s={560} k={vis(t, b.visto, 2)} rot={-8} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={250} />
      {aneis}
      <PalitoG x={hx} y={hy} D={D} expr={expr} t={t} alvoE={mE} alvoD={mD} forma={{ E: "palma", D: kJ > 0.05 ? "joinha" : "palma" }} />
    </>)}
  </Palco><Rot x={540} y={330} texto="BOA NOTÍCIA" tam={96} em={b.texto} t={t} tom="menta" /></>);
};

// S17 — É RARO: a grade de 9 Palitos de pinça no nariz
const G9 = { D: 120, xs: [210, 540, 870], ys: [520, 840, 1160] };
export const S17: React.FC = () => {
  const { t } = useP(17), b = B.s17, { D } = G9, kPu = sua(t, b.push, b.push + 0.7), s = 1 + 0.22 * kPu, cx = 540, cy = G9.ys[1] + 40;
  const pal = G9.ys.flatMap((y, r) => G9.xs.map((x, c) => {
    const i = r * 3 + c, centro = i === 4, ent0 = molaS(t, b.grade - 0.12 + 0.03 * i, 0.45), tv = b.vistos + 0.03 * i, kV = centro ? 0 : troca(t, tv, 7 / FPS), kA = centro ? 0 : sst(t, b.aneis + 0.03 * i, b.aneis + 0.35 + 0.03 * i);
    const kCa = centro ? troca(t, b.careta, 7 / FPS) * (1 - troca(t, b.alivio, 8 / FPS)) : 0, kAl = centro ? troca(t, b.alivio, 8 / FPS) : 0;
    const base = vivo({ ...E1, inch: 0.45 }, t + i * 0.07, 0.9), calmo: ExprPalito = { ...E4, nar: 1, ba: 0.3, bw: 0.24 };
    const expr = mixExpr(mixExpr(mixExpr(base, calmo, kV), { ...E3, nar: 1 }, kCa), { ...ALIVIO, nar: 1 }, kAl);
    const hy = y + 1.2 * D, solta = kV > 0.5, mao: [number, number] | undefined = centro ? (kCa > 0.05 ? [mix(0.02, -0.5, c01(kCa)), mix(0.1, 0.02, kCa)] : NARIZ) : solta ? undefined : NARIZ;
    return (<g key={i} transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * ent0}) translate(${-x} ${-y})`}>
      {kA > 0 && kA < 1 ? <circle cx={x + 0.05 * D} cy={y + 0.2 * D} r={30 + 60 * kA} fill="none" stroke={PEROLA} strokeWidth={10 * (1 - kA) + 2} opacity={1 - kA} /> : null}
      <PalitoG x={x} y={hy} D={D} expr={expr} t={t + i * 0.31} semente={i} alvoD={centro ? undefined : mao} alvoE={centro ? mao : undefined} forma={centro ? { E: kCa > 0.05 ? "palma" : "pinca" } : { D: solta ? undefined : "pinca" }} />
      {!centro ? <Visto x={x + 0.72 * D} y={y - 0.42 * D} s={70} k={ent(t, tv, 5)} /> : null}
    </g>);
  }));
  const [x4, y4] = [G9.xs[1], G9.ys[1]], kO = ent(t, b.onda, 5), kR = sst(t, b.onda + 0.12, b.onda + 0.3);
  return (<><Palco>
    <Fundo hx={540} hy={800} r={760} cor={MANT} a={0.2} />
    {zoom(s, <>
      {pal}
      <Riscos x={x4 + 0.5 * D} y={y4 - 0.55 * D} k={ent(t, b.vistos, 5) * (1 - kR)} s={0.6} lado={1} />
      {kO > 0.01 && kR < 0.99 ? <path d={`M ${x4 - 0.75 * D} ${y4 - 0.3 * D} q 12 -22 24 0 t 24 0 t 24 0`} fill="none" stroke={CORAL} strokeWidth={8} strokeLinecap="round" opacity={kO * (1 - kR)} /> : null}
      <Riscos x={x4 - 0.68 * D} y={y4 - 0.42 * D} k={kR} s={0.55} lado={-1} n={2} />
    </>, cx, cy)}
  </Palco><Rot x={540} y={290} texto="É RARO" tam={96} em={b.texto} t={t} tom="menta" /></>);
};

// S18 — PERIGOSO: tapa a boca e pinça o nariz (halo coral pálido de volta)
export const S18: React.FC = () => {
  const { t, u } = useP(18), b = B.s18, { D, hx, hy } = FR, kH = troca(t, b.halo, 8 / FPS), kB = molaS(t, b.boca - 0.12, 0.45), kP = molaS(t, b.pinca - 0.12, 0.45), kI = troca(t, b.pinca, 7 / FPS);
  const expr = vivo(mixExpr({ ...E5, nar: 1, oxE: 0, oxD: 0, oyE: 0, oyD: 0, bs: 0, bt: 0 }, E1X, kI), t, kI);
  const kG = c01((t - b.tufo) / 0.5), tuf = kI > 0.5 ? { ...expr, tufG: expr.tufG + 9 * Math.sin(t * 50) * eco(t, b.tufo, 0.5) } : expr;
  return (<><Palco>
    {zoom(1.02 + 0.04 * u, <>
      <Halo2 de={MANT} para={CORAL} k={kH} a={0.26} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={250} />
      <PalitoG x={hx} y={hy} D={D} expr={tuf} t={t} alvoE={[mix(-0.45, 0.0, c01(kB)), mix(1.05, 0.3, kB)]} alvoD={[mix(0.45, 0.02, c01(kP)), mix(1.05, 0.1, kP)]} forma={{ E: "palma", D: "pinca" }} piscaAuto={kI < 0.5} />
      {t >= b.tufo ? <Lagrima x={cabFR[0] + 0.33 * D} y={cabFR[1] - 0.25 * D + 0.6 * D * sua(t, b.tufo, b.tufo + 0.25)} s={24} o={1 - lin(t, b.tufo + 0.2, b.tufo + 0.25)} alonga={0.6 * kG * (1 - kG) * 4} /> : null}
    </>)}
  </Palco><Rot x={540} y={330} texto="PERIGOSO" tam={100} em={b.texto} t={t} tom="coral" /></>);
};

// S20 — DE LEVE: um dedo encosta no nariz, o calendário com dias espaçados
export const S20: React.FC = () => {
  const { t, u } = useP(20), b = B.s20, D = 280, hx = 330, hy = 1170, cab: [number, number] = [hx, hy - 1.2 * D];
  const kL = troca(t, b.luz - 0.05, 8 / FPS), kD = molaS(t, b.luz - 0.1, 0.5), kC = molaE(t, b.calendario, 0.5), kO = molaS(t, b.ombros, 0.45), kOs = troca(t, b.ombros, 7 / FPS);
  const expr: ExprPalito = { ...E4, nar: 1, ba: 0.2, bw: 0.24, bs: 0.8, sobE: 5 - 6 * kOs, sobD: 5 - 6 * kOs, syE: -0.045 - 0.025 * kOs, syD: -0.045 - 0.025 * kOs };
  const dedo: [number, number] = [mix(0.45, 0.1, c01(kD)), mix(1.05, 0.12, kD)], ombroE: [number, number] = [-0.85, 0.55], ombroD: [number, number] = [0.85, 0.55];
  const cam: Cam = { s: 1.02 + 0.03 * u, cx: 540 + 20 * u, cy: 960 };
  return (<><Palco>
    <Camada cam={cam} f={0.6}><Halo2 de={CORAL} para={MANT} k={kL} a={0.24} hx={cab[0]} hy={cab[1]} /></Camada>
    <Camada cam={cam}>
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={240} />
      <PalitoG x={hx} y={hy - 18 * Math.sin(PI * c01(kO)) * (1 - lin(t, b.ombros + 0.3, b.ombros + 0.5))} D={D} expr={expr} t={t} alvoD={kO > 0.02 ? [mix(dedo[0], ombroD[0], c01(kO)), mix(dedo[1], ombroD[1], kO)] : dedo} alvoE={kO > 0.02 ? [mix(-0.4, ombroE[0], c01(kO)), mix(1.05, ombroE[1], kO)] : undefined} forma={{ D: kO > 0.3 ? "palma" : "dedo", E: kO > 0.3 ? "palma" : undefined }} />
      <Calendario x={mix(1300, 790, c01(kC))} y={820} w={300} rot={5} dias={[1, 6, 11]} diasK={[1, ent(t, b.vistos, 5), ent(t, b.vistos + 0.1, 5)]} o={vis(t, b.calendario, 2)} />
      <Visto x={720} y={1060} s={90} k={ent(t, b.vistos, 5)} />
      <Visto x={870} y={1110} s={90} k={ent(t, b.vistos + 0.1, 5)} />
    </Camada>
  </Palco><Rot x={540} y={330} texto="DE LEVE" tam={100} em={b.texto} t={t} tom="menta" /></>);
};

// S21 — close sorridente: QUASE NUNCA MACHUCA
export const S21: React.FC = () => {
  const { t, u } = useP(21), b = B.s21, esc = 1 + 0.04 * u, kV = molaE(t, b.visto, 0.45), kT = molaS(t, b.timpano, 0.45), kO = molaS(t, b.ok, 0.4);
  const k0 = troca(t, b.close, 7 / FPS), expr = mixExpr({ ...E4, nar: 1, bri: 0.6, ba: 0.3, bs: 0.6 }, { ...E4, nar: 1, ba: 0.65, bs: 1, bw: 0.32 }, k0), pis = Math.sin(PI * lin(t, b.ok, b.ok + 0.3)) ** 2;
  return (<><Close expr={expr} esc={esc} t={t} D={1100} pisca={pis} dy={respiro(t)} antes={<Svg><Visto x={180} y={mix(420, 520, c01(kV))} s={420} k={vis(t, b.visto, 2)} rot={-12} /></Svg>}>
    <Svg>
      <TimpanoMini x={880} y={mix(470, 560, c01(kT))} r={80} o={vis(t, b.timpano, 3)} />
      <Visto x={950} y={mix(420, 500, c01(kT))} s={70} k={ent(t, b.timpano + 0.08, 5)} />
      <OkClose x={mix(1150, 870, c01(kO))} y={1180} s={150} k={kO} />
    </Svg>
  </Close><Rot x={540} y={330} texto="QUASE NUNCA MACHUCA" tam={72} em={b.texto} t={t} /></>);
};

// S22 — de perfil: DEIXA SAIR (o cotovelo vem para a frente do rosto)
export const S22: React.FC = () => {
  const { t, u } = useP(22), b = B.s22, D = 300, hx = 480, hy = 1170, kI = sst(t, b.inspira, b.inspira + 0.45), kB = molaS(t, b.braco - 0.1, 0.55), kC = troca(t, b.inclina, 8 / FPS);
  const expr: ExprPalito = { ...E4, perf: 1, nar: 1, bs: 0.3, ba: 0.15 * kI, bw: 0.14, palE: 0.15 + 0.35 * kC, palD: 0.15 + 0.35 * kC, sobE: -6 * kC, sobD: -6 * kC };
  const pose: PosePalito = mixPose({ ...POSE.emPe, tr: 0, cab: 0 }, { ...POSE.emPe, tr: -6, cab: -16 }, kC);
  const cab: [number, number] = [hx, hy - 1.2 * D - 10 * kI];
  const k1 = sst(t, b.setas, b.setas + 0.4), k2 = sst(t, b.setas + 0.12, b.setas + 0.52);
  return (<><Palco>
    {zoom(1.02 + 0.04 * u, <>
      <Fundo hx={cab[0] + 60} hy={cab[1]} r={640} cor={MANT} a={0.3} />
      <SombraPalito x={hx} y={hy + 0.8 * D + 4} w={240} />
      <PalitoG x={hx} y={hy - 10 * kI} D={D} pose={pose} expr={expr} t={t} alvoD={[mix(0.45, 0.28, c01(kB)), mix(1.05, 0.08, kB)]} cotD={-1} alvoE={[-0.4, 1.05]} />
      <SetaCurva x0={cab[0] + 0.62 * D} y0={cab[1] + 0.1 * D} cx={cab[0] + 1.25 * D} cy={cab[1] + 0.05 * D} x1={cab[0] + 1.45 * D} y1={cab[1] + 0.75 * D} k={k1} />
      <SetaCurva x0={cab[0] + 0.6 * D} y0={cab[1] + 0.3 * D} cx={cab[0] + 1.0 * D} cy={cab[1] + 0.55 * D} x1={cab[0] + 1.25 * D} y1={cab[1] + 1.25 * D} k={k2} />
    </>)}
  </Palco><Rot x={540} y={330} texto="DEIXA SAIR" tam={100} em={b.texto} t={t} /></>);
};

// S23 — close: o espirro sai no cotovelo
/** o braço dobrado na frente do rosto (close): do ombro, embaixo à direita, até o cotovelo sob o nariz e de volta */
const Cotovelo: React.FC<{ hx: number; hy: number; D: number; k: number }> = ({ hx, hy, D, k }) => {
  const sw = 0.054 * D, cx = hx + mix(0.7, 0.12, k) * D, cy = hy + mix(0.6, 0.24, k) * D, ox = hx + 0.75 * D, oy = 1920 + 0.1 * D, mx = hx - 0.62 * D, my = hy + 0.13 * D;
  return (<g><line x1={ox} y1={oy} x2={cx} y2={cy} stroke={PALITO.traco} strokeWidth={sw} strokeLinecap="round" /><line x1={cx} y1={cy} x2={mix(cx + 0.3 * D, mx, k)} y2={mix(cy + 0.2 * D, my, k)} stroke={PALITO.traco} strokeWidth={sw} strokeLinecap="round" /><circle cx={mix(cx + 0.3 * D, mx, k)} cy={mix(cy + 0.2 * D, my, k)} r={0.042 * D} fill={PALITO.traco} /><circle cx={cx} cy={cy} r={0.036 * D} fill={PALITO.traco} /></g>);
};
export const S23: React.FC = () => {
  const { t, u } = useP(23), b = B.s23, esc = 1 + 0.03 * u, D = D0 * esc, kE = molaS(t, b.close - 0.12, 0.5), kEsp = troca(t, b.espirro - 0.12, 4 / FPS), rec = -8 * Math.sin(PI * lin(t, b.espirro, b.espirro + 0.22));
  const kA = troca(t, b.aneis, 8 / FPS), kO = sst(t, b.ombros, b.ombros + 0.35), dy = respiro(t) + 30 * kE * (1 - kA) - 50 * kA + 22 * kO + rec;
  const pre: ExprPalito = { ...E2, den: 0, inch: 0.2, ba: 0, bw: 0.12, espE: 0.6, espD: 0.6, palE: 0.4, palD: 0.4, nar: 1 }, esp: ExprPalito = { ...pre, espE: 1, espD: 1, sobE: -18, sobD: -18 };
  const expr0 = mixExpr(mixExpr(pre, esp, kEsp * (1 - kA)), { ...ALIVIO, nar: 1 }, kA), expr = { ...expr0, tufG: 10 * Math.sin(t * 9) * eco(t, b.ombros, 0.9) };
  const hy = CY0 + dy, kN = lin(t, b.espirro, b.espirro + 0.5), kAn = lin(t, b.aneis, b.aneis + 0.6);
  const nuvem = kN > 0 && kAn < 1 ? Array.from({ length: 11 }, (_, i) => { const a = -0.3 + i * 0.32 + (i % 2) * 0.1, r = (0.25 + 0.35 * kN) * D * (0.6 + (i % 3) * 0.2);
    return <circle key={i} cx={CX0 + 0.05 * D + Math.cos(a) * r * (i % 2 ? 1 : -1)} cy={hy + 0.2 * D + Math.sin(a) * r * 0.22} r={(0.04 + 0.03 * (i % 3)) * D * (1 - 0.7 * kAn) * c01(kN * 5)} fill={PEROLA} opacity={0.9 * (1 - kAn)} stroke={PALITO.traco} strokeWidth={6} />; }) : null;
  const aneis = [0, 1, 2].map((i) => { const q = c01((t - b.aneis - i * 0.1) / 0.55); return q > 0 && q < 1 ? <ellipse key={i} cx={CX0 + 0.05 * D} cy={hy + 0.2 * D} rx={0.25 * D + 380 * q} ry={0.09 * D + 120 * q} fill="none" stroke={PEROLA} strokeWidth={16 * (1 - q) + 3} opacity={1 - q} /> : null; });
  return (<><Close expr={expr} esc={esc} t={t} dy={dy}>
    <Svg>
      <Cotovelo hx={CX0} hy={hy} D={D} k={c01(kE)} />
      {nuvem}{aneis}
    </Svg>
  </Close><Rot x={540} y={330} texto="NO COTOVELO" tam={100} em={b.texto} t={t} /></>);
};

// ====================================================================================================================
// capas
// ====================================================================================================================
export const CenaCapa1: React.FC = () => <S01 />;
/** capa 2: a cabeça de vidro em perfil com a bolha pérola inchada, setas coral dentro e o dedo de vidro na narina */
export const CenaCapa2: React.FC = () => { const pov = orb([0.25, -0.15, 0], 6.0, 0, 0.05, -30), c = proj(pov, CAVIDADE), sx = 150, sy = 70;
  return (<Mundo t={0} pov={pov} area={5} alvo={[0.25, -0.15, 0]} sobre={<Svg>{[-90, 90, 180, 0, -40, 220].map((a, i) => { const ar = (a * PI) / 180; return <Seta key={i} x0={c[0] + Math.cos(ar) * sx} y0={c[1] + Math.sin(ar) * sy * 1.6} x1={c[0] + Math.cos(ar) * sx * 1.7} y1={c[1] + Math.sin(ar) * sy * 1.7 * 1.6} e={30} />; })}</Svg>}>
    <Cabeca infla={0.8} luzCav={0.4} coral={0.6} timpanoK={0.8}>
      <Bolha p={[CAVIDADE[0] + 0.05, CAVIDADE[1], 0]} s={[0.26, 0.11, 0.14]} />
    </Cabeca>
    <DedoUnha p={[NARINA[0] + 0.06, NARINA[1] + 0.02, 0.04]} rot={[0, 0, PI / 2 + 0.25]} s={0.42} />
  </Mundo>); };
/** capa 3: o Palito tapando nariz e boca com as duas mãos, olhos arregalados, halo coral */
export const CenaCapa3: React.FC = () => { const D = 340, hx = 540, hy = 1260, cab: [number, number] = [hx, hy - 1.2 * D];
  return (<Palco><Fundo hx={cab[0]} hy={cab[1]} r={700} cor={CORAL} a={0.34} /><SombraPalito x={hx} y={hy + 0.8 * D + 4} w={280} />
    <PalitoG x={hx} y={hy} D={D} expr={{ ...E1X, abre: 1.32, pup: 0.3 }} t={0} piscaAuto={false} alvoE={[0.0, 0.3]} alvoD={[0.02, 0.1]} forma={{ E: "palma", D: "pinca" }} />
    <Svg><Suor hx={cab[0]} hy={cab[1]} D={D} k={0.2} /></Svg>
  </Palco>); };

/** PLANO[n] = componente do plano n (1..24) */
export const PLANO: React.FC[] = [S01, S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24];
