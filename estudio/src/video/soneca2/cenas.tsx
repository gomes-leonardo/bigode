// Cenas do Short "soneca" v2 (re-render com a voz Will curioso): as MESMAS cenas, peças e câmeras do v1
// (src/video/soneca), com os tempos do voice.json novo. O roteiro v2 tem 76 sub-cortes (o v1 tinha 91): cada plano
// escolhe, pelo mapa V1, qual enquadramento do v1 cada sub-corte novo usa. Cada sub-corte é um corte seco para outro
// enquadramento/cenário. Rosto grande só onde ele atua; sem CTA; números só 20 MIN, 30 MIN e 90 MIN.
import React from "react";
import { AbsoluteFill } from "remotion";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import type { Pov } from "../mosca/base";
import { c01, hash, mix, mola, pulso, useT } from "../papel/base";
import { olha, proj } from "../cachorro/geo";
import { Etq, SAI, sm, u01 } from "../pulmoes/base";
import { CenaC, Fumaca } from "../chiclete/pecas";
import { Luz, Poeira } from "../pontos/pecas";
import { Bolinha, Boneco, CORAL, Cabo, CabecaVidro, Celular, Cerebro, Despertador, Escada, Flecha, INDIGO, INDIGO_L, INDIGO_S, Ladeira, MANT, MANT_L, Mao, Maquina, Ondas, PEROLA, POSE, RBOL, ROSTO, Regua, type Rosto, Sala, Tomada, corBola, degrau, posBola, poseMix, rostoMix, xMin } from "../soneca/pecas";
import { AGARRA6, ALCAPAO10, APAGA5, APAGA6, ARRANCA15, CARIMBO13, CARIMBO14, CARIMBO3, CARIMBO4, CARIMBO5, CARIMBO9, CEDE7, DEDO16, DEG4B, DEG4C, EMPURRA9, ESCORREGA7, ETQ7, FPS, HIT, INTERROG12, INTERROG8, NOMEIO15, PARA15, PISCA0, POUSA4, PULO2, PUXA6, QUICA10, ROLA9, S as S2, SOBE13, SUBN, SUSTO6, TL, TOCA13, TOCA14, TOCA3, TOMBA1, TROPECA8, ULTIMA5, VINTE4, VISTO11, VISTOS15, X15, type IdPlano } from "./tempo";

const PI = Math.PI;
/** para cada fala, o índice do sub-plano do v1 que cada sub-corte do v2 usa (os que saíram do roteiro v2 ficam de fora) */
const V1: number[][] = [[0, 1, 2, 3, 5, 6], [0, 1, 2, 4], [0, 1, 2, 4], [1, 2, 3, 4, 6], [0, 1, 2, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 3, 4], [0, 1, 2], [0, 1, 2, 3, 5], [0, 1, 3, 4, 5], [0, 1, 3], [0, 1, 2, 3, 5], [0, 1, 3, 4, 5, 6, 7], [0, 1, 2, 3, 5, 6], [0, 1, 2, 3, 4]];
if (V1.some((m, n) => m.length !== SUBN[n])) throw new Error("[soneca2] mapa V1 não bate com SUBN");
/** início (s) do sub-plano de índice v1 `i` da fala n na timeline v2 (um sub-plano que saiu vale o início do seguinte) */
const S = (n: number, i: number) => { const m = V1[n - 1]; let k = m.findIndex((x) => x >= i); if (k < 0) k = m.length; return S2(n, k); };
/** o sub-corte em curso: `i` = índice do enquadramento do v1; `a`, `b` = início e fim na timeline v2 */
const sub = (n: number, t: number) => { let j = 0; for (let k = 0; k < SUBN[n - 1]; k++) if (t >= S2(n, k)) j = k; const a = S2(n, j), b = S2(n, j + 1); return { i: V1[n - 1][j], a, b, tl: t - a, u: c01((t - a) / (b - a)) }; };
/** câmera em órbita: olha para `alvo` a `dist` (≈ 3140/dist px por unidade), girada `yaw` e erguida `el`; o alvo cai em (540 − dx, 960 − dy) px */
const orb = (alvo: Vec3, dist: number, yaw: number, el: number, dy = 70, dx = 40, rol = 0, fov = 34): Pov => {
  const f: Vec3 = [-Math.sin(yaw) * Math.cos(el), -Math.sin(el), -Math.cos(yaw) * Math.cos(el)], r: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], u: Vec3 = [-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el)];
  const k = (2 * dist * Math.tan((fov * PI) / 360)) / 1920, a: Vec3 = [alvo[0] + r[0] * dx * k - u[0] * dy * k, alvo[1] + r[1] * dx * k - u[1] * dy * k, alvo[2] + r[2] * dx * k - u[2] * dy * k];
  return olha([a[0] - f[0] * dist, a[1] - f[1] * dist, a[2] - f[2] * dist], a, fov, rol);
};
/** close de rosto: `pxu` px por unidade (cabeça = 2 unidades), o centro da cabeça cai em (520, cy) */
const rostoPov = (pxu: number, cy: number, yaw = 0.1, el = 0.02, rol = 0, alvo: Vec3 = [0, 0, 0.15]) => orb(alvo, 3140 / pxu, yaw, el, 960 - cy, 20, rol);
const salto = (t: number, em: number, dur = 0.3) => sm(em, em + dur, t);
const piscada = (t: number, em: number, dur = 0.34) => (t < em || t > em + dur ? 0 : Math.sin((PI * (t - em)) / dur) ** 2);

// ---------- 2D por cima (só carimbos, X, visto e ?) ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center" };
type Tom = "creme" | "coral" | "indigo";
const TOM: Record<Tom, [string, string]> = { creme: [N.tinta, "rgba(249,242,224,0.94)"], coral: [CORAL, "rgba(34,20,14,0.94)"], indigo: ["#E9EBFF", INDIGO] };
/** carimbo seco: cai de 2,3× para 1× em 3 quadros */
const Carimbo: React.FC<{ x: number; y: number; texto: string; tam: number; rot?: number; em: number; t: number; tom?: Tom }> = ({ x, y, texto, tam, rot = -5, em, t, tom = "creme" }) => { const k = u01(t, em, em + 0.1); if (k <= 0.01) return null; const [c, f] = TOM[tom];
  return <div style={{ ...TXT, left: x, top: y, fontSize: tam, color: c, padding: `${Math.round(tam * 0.14)}px ${Math.round(tam * 0.3)}px`, border: `${Math.round(tam * 0.085)}px solid ${tom === "indigo" ? INDIGO_L : c}`, borderRadius: Math.round(tam * 0.12), backgroundColor: f, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${mix(2.3, 1, k) * (1 + 0.1 * pulso(t, em, 0.25))})`, opacity: c01(k * 4), boxShadow: "0 8px 0 rgba(20,12,6,0.45)", letterSpacing: "0.02em" }}>{texto}</div>; };
const barra = (tam: number, cor: string): React.CSSProperties => ({ position: "absolute", borderRadius: tam * 0.06, backgroundColor: cor, boxShadow: `0 0 0 ${Math.max(4, Math.round(tam * 0.035))}px ${N.papelL}, 0 6px 0 ${Math.round(tam * 0.035)}px rgba(20,12,6,0.4)` });
/** X coral (erro) */
const Xis: React.FC<{ x: number; y: number; tam: number; em: number; t: number }> = ({ x, y, tam, em, t }) => { const k = u01(t, em, em + 0.1); return k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `scale(${mix(2.2, 1, k) * (1 + 0.12 * pulso(t, em, 0.25))})`, opacity: c01(k * 4) }}>
    {[45, -45].map((r) => <div key={r} style={{ ...barra(tam, CORAL), left: -tam / 2, top: -tam * 0.1, width: tam, height: tam * 0.2, transform: `rotate(${r}deg)` }} />)}
  </div>); };
/** visto bege (certo) */
const Visto: React.FC<{ x: number; y: number; tam: number; em: number; t: number }> = ({ x, y, tam, em, t }) => { const k = u01(t, em, em + 0.1); return k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `scale(${mix(2.2, 1, k) * (1 + 0.12 * pulso(t, em, 0.25))}) rotate(-8deg)`, opacity: c01(k * 4) }}>
    <div style={{ ...barra(tam, "#F3E0B8"), left: -tam * 0.46, top: tam * 0.05, width: tam * 0.42, height: tam * 0.18, transform: "rotate(45deg)", transformOrigin: "100% 50%", boxShadow: `0 0 0 ${Math.round(tam * 0.04)}px ${N.tinta}` }} />
    <div style={{ ...barra(tam, "#F3E0B8"), left: -tam * 0.1, top: tam * 0.05, width: tam * 0.8, height: tam * 0.18, transform: "rotate(-52deg)", transformOrigin: "0% 50%", boxShadow: `0 0 0 ${Math.round(tam * 0.04)}px ${N.tinta}` }} />
  </div>); };
/** ponto de interrogação carimbado (coral = confusão/alerta; pérola = a pergunta da L12) */
const Glifo: React.FC<{ x: number; y: number; tam: number; em: number; t: number; cor: string; rot?: number; cai?: number }> = ({ x, y, tam, em, t, cor, rot = 8, cai = 0 }) => { const k = u01(t, em, em + 0.12); return k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y - cai * (1 - SAI(k)), fontSize: tam, color: cor, WebkitTextStroke: `${Math.round(tam * 0.045)}px ${N.tinta}`, paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(20,12,6,0.45)", transform: `translate(-50%, -50%) rotate(${rot + 4 * Math.sin(t * 5)}deg) scale(${mix(cai ? 1 : 2.2, 1, k) * (1 + 0.1 * pulso(t, em + (cai ? 0.12 : 0), 0.25))})`, opacity: c01(k * 4) }}>?</div>); };
/** nenhum rótulo na faixa da legenda (y 1200–1300): sobe para logo acima ou desce para logo abaixo */
const foraDaLegenda = (y: number) => (y > 1135 && y < 1365 ? (y < 1250 ? 1135 : 1365) : y);
/** rótulos da régua (os únicos números do vídeo): 20 MIN, 30 MIN, 90 MIN */
const rotulos = (pov: Pov, lista: number[], tam = 50, dy = -1.05, esc = 1, y0 = 0, x0 = 0, z0 = 0) => { const ws = lista.map((m) => proj(pov, [x0 + xMin(m) * esc, y0 + dy * esc, z0 + 0.45 * esc])), xs = ws.map((w) => Math.min(830, Math.max(150, w[0]))), gap = Math.min(...xs.slice(1).map((x, i) => Math.abs(x - xs[i])), 9999), tm = Math.max(28, Math.min(tam, gap / 5.4)), lg = tm * 4.1 + 10;
  // rótulos vizinhos nunca se cobrem: abre o par em torno do meio dele e segura tudo dentro de x 150–830
  for (let i = 1; i < xs.length; i++) { const f = lg - (xs[i] - xs[i - 1]); if (f > 0) { if (i === 1) xs[0] -= f / 2; xs[i] = xs[i - 1] + lg; } }
  const d = Math.max(0, 150 - xs[0]) - Math.max(0, xs[xs.length - 1] + Math.max(0, 150 - xs[0]) - 830);
  return lista.map((m, i) => <Etq key={m} x={xs[i] + d} y={foraDaLegenda(ws[i][1])} texto={`${m} MIN`} tam={tm} />); };

// ---------- o mundo: fundo escuro-quente, fumaça fina, poeira; `indigo` = sono profundo; `dia` = luz manteiga de lado ----------
type MP = { t: number; pov: Pov; amb?: number; area?: number; alvo?: Vec3; sol?: Vec3; indigo?: number; dia?: number; sobre?: React.ReactNode; children?: React.ReactNode };
const Mundo: React.FC<MP> = ({ t, pov, amb = 0.66, area = 16, alvo = [0, 0, 0], sol, indigo = 0, dia = 0, sobre, children }) => (
  <CenaC t={t} pov={pov} area={area} alvo={alvo} amb={amb * (1 - 0.3 * indigo)} dir={1.02 * (1 - 0.3 * indigo)} sol={sol} sobre={sobre}>
    <Fumaca t={t} c={[alvo[0], alvo[1], alvo[2] - 2.2 * area]} raio={2.6 * area} n={14} s={area / 10} /><Poeira t={t} n={70} c={[alvo[0], alvo[1], alvo[2] + 0.15 * area]} raio={0.7 * area} />
    {indigo > 0.02 ? <><Luz p={[alvo[0], alvo[1], alvo[2] - 1.3 * area]} s={7 * area} a={0.9 * indigo} c={INDIGO} ordem={-3} /><hemisphereLight args={[INDIGO_L, INDIGO_S, 1.3 * indigo]} /></> : null}
    {dia > 0.02 ? <><directionalLight position={[alvo[0] - 60, alvo[1] + 22, alvo[2] + 34]} intensity={PI * 0.6 * dia} color={MANT} /><Luz p={[alvo[0] - 0.95 * area, alvo[1] + 0.3 * area, alvo[2] - 0.8 * area]} s={2.4 * area} a={0.5 * dia} c={MANT_L} ordem={-3} /></> : null}
    {children}
  </CenaC>
);
/** o boneco sozinho no escuro-quente (closes e planos médios) */
const Ator: React.FC<{ t: number; pov: Pov; rosto: Rosto; dia?: number; pisca?: number; cab?: Vec3; rot?: Vec3; pose?: typeof POSE.emPe; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ t, pov, rosto, dia = 0.5, pisca = 0, cab, rot, pose, sobre, children }) => (
  <Mundo t={t} pov={pov} area={7} alvo={[0, -0.8, 0]} dia={dia} amb={0.6} sobre={sobre}><Luz p={[1.5, -0.5, -5]} s={30} a={0.72} c="#1C1109" ordem={-4} /><Boneco rosto={rosto} t={t} pisca={pisca} cab={cab} rot={rot} pose={pose} />{children}</Mundo>
);

// ---------- FRAME 0 (e último plano): close extremo do rosto destruído; push-in de ~6% em 1,5 s, tremida curta, piscada lenta aos 0,5 s ----------
const povZero = (tl: number) => { const tr = tl > 0 ? Math.exp(-tl * 7) * Math.sin(tl * 46) : 0; return rostoPov(575 / (1 - 0.04 * tl), 985, 0.12 + 0.012 * tr, 0.02 + 0.008 * tr, 0.006 * tr); };
const rostoZero = (tl: number): Rosto => ({ ...ROSTO.destruido, boca: ROSTO.destruido.boca + 0.05 * Math.sin(tl * 3.1), sE: ROSTO.destruido.sE - 0.012 * Math.sin(tl * 2.3) });
export const Zero: React.FC<{ tl: number }> = ({ tl }) => <Ator t={tl} pov={povZero(tl)} rosto={rostoZero(tl)} dia={0.9} pisca={0.92 * piscada(tl, PISCA0, 0.42)} cab={[0.05 + 0.012 * Math.sin(tl * 2.3), 0, 0.07]} />;

// ---------- a sala ----------
const BS = 0.75, DEIT: Vec3 = [-1.35, 1.84, 0.25], SENT: Vec3 = [0.2, 3.3, 0.35];
const SalaM: React.FC<{ t: number; pov: Pov; tarde?: number; sobre?: React.ReactNode; despertador?: React.ReactNode; children?: React.ReactNode }> = ({ t, pov, tarde = 0.5, sobre, despertador, children }) => (
  <Mundo t={t} pov={pov} area={13} alvo={[0, 1.5, 0.5]} amb={0.62} sol={[mix(-0.25, -0.8, tarde), mix(0.9, 0.36, tarde), 0.5]} dia={0.25 + 0.3 * tarde} sobre={sobre}><Sala tarde={tarde} t={t} despertador={despertador} />{children}</Mundo>
);
const Dorme: React.FC<{ t: number; rosto?: Rosto }> = ({ t, rosto = ROSTO.dormindo }) => <Boneco p={DEIT} rot={[0, 0, PI / 2]} s={BS} rosto={rosto} pose={POSE.deitado} t={t} cab={[0, 0, -0.15]} />;

// L01 [gancho] — você cochilou depois do almoço e acordou pior. Veja por quê
export const P01: React.FC = () => {
  const t = useT(), q = sub(1, t);
  if (q.i === 0) return <Zero tl={t} />;
  if (q.i === 1) { const k = mola(t, TOMBA1, 0.5), kk = c01(k);
    return <SalaM t={t} pov={orb([-1.6, 2.5, 0], 17.5 - 0.7 * q.u, 0.42, 0.1, 40)} tarde={0}><Boneco p={[SENT[0] - 1 - 0.5 * kk, SENT[1] - 0.25 * kk, SENT[2]]} rot={[0, 0.25, 0.42 * k]} s={BS} rosto={rostoMix({ aE: 0.4, aD: 0.4, boca: 0.5, tufo: 0.3 }, ROSTO.dormindo, kk)} pose={POSE.sentado} t={t} cab={[0.1, 0, 0.45 * k]} /></SalaM>; }
  if (q.i === 2) return <SalaM t={t} pov={orb([0, 2.3, 0.5], 24 - 1.0 * q.u, -0.22, 0.24, 30)} tarde={sm(0, 1, q.u)}><Dorme t={t} /></SalaM>;
  if (q.i === 3) { const a = 0.5 * SAI(q.u * 1.3), b = 0.5 * SAI((q.u - 0.4) * 1.8);
    return <Ator t={t} pov={rostoPov(760 + 40 * q.u, 800, -0.12, 0.02, 0.03, [0, 0.1, 0.5])} rosto={{ ...ROSTO.destruido, aE: a, aD: b, boca: 0.2 }} dia={0.85} cab={[0, 0, 0.1]} />; }
  if (q.i === 4) { const k = mola(t, S(1, 4), 0.34), w = Math.exp(-q.tl * 3.2) * Math.sin(q.tl * 15);
    return <SalaM t={t} pov={orb([-0.3, 2.9, 0.3], 12.5 - 0.5 * q.u, -0.32, 0.06, 40)} tarde={1}><Boneco p={[mix(DEIT[0], SENT[0] - 0.5, c01(k)), mix(DEIT[1], SENT[1], c01(k)), SENT[2]]} rot={[0, -0.1, (PI / 2) * (1 - k)]} s={BS} rosto={ROSTO.semFoco} pose={poseMix(POSE.deitado, POSE.sentado, c01(k))} t={t} cab={[0.25 * w, 0, 0.4 * w]} /></SalaM>; }
  if (q.i === 5) { const x = 0.2 + 1.5 * q.u, bal = 0.16 * Math.sin(q.tl * 10);
    return <SalaM t={t} pov={orb([1.2, 2.3, 2.6], 15.5 - 0.6 * q.u, 0.3, 0.07, 50)} tarde={1}><Boneco p={[x, 0.1 + 3.75 * BS + 0.06 * Math.abs(Math.sin(q.tl * 10)), 2.8]} rot={[0, 0.2, bal]} s={BS} rosto={ROSTO.destruido} pose={POSE.maoNaTesta} t={t} cab={[0.15, 0, -bal * 1.4]} /></SalaM>; }
  const k = SAI(q.u * 1.25);
  return <Mundo t={t} pov={orb([0, 0.12, 0], mix(7, 2.5, k), 0.7 - 0.5 * k, 0.1, 40, 40, 0.5 * (1 - SAI(q.u * 3)))} area={6} indigo={0.25}><CabecaVidro aceso={0.22} luz={(i) => (i % 5 ? 0 : 0.5 + 0.5 * Math.sin(t * 5 + i))} t={t} /></Mundo>;
};

// ---------- a escada ----------
const CE: Vec3 = [2.85, -1.7, 0];
type EP = { t: number; pov: Pov; k: number; indigo?: number; curva?: boolean; sobe?: number; onda?: "rapida" | "lenta" | null; alt?: number; dia?: number; sobre?: React.ReactNode; children?: React.ReactNode; bola?: boolean; sBola?: number };
/** a escada com a bolinha no degrau real `k`; a luz do cenário cai com a profundidade */
const EscadaM: React.FC<EP> = ({ t, pov, k, indigo, curva = false, sobe = 1, onda = null, alt = 0.55, dia, sobre, children, bola = true, sBola = 1 }) => { const pb = posBola(k, alt), prof = c01((-(pb[1] - RBOL) / 3.45 - 0.45) / 0.55), ind = indigo ?? prof;
  return (<Mundo t={t} pov={pov} area={curva ? 22 : 13} alvo={curva ? [5.7, -1.7, 0] : CE} indigo={ind} dia={dia ?? 0.5 * c01(1 - (-(pb[1] - RBOL)) / 1.2)} amb={0.66} sobre={sobre}>
    <Escada sobe={sobe} curva={curva} aceso={Math.round(k)} brilho={0.5} />
    {bola ? <Bolinha p={pb} cor={corBola(k)} t={t} s={sBola} aceso={1 - 0.75 * prof} /> : null}
    {onda && bola ? <Ondas c={[pb[0], pb[1] + 0.95, 0.3]} larg={onda === "rapida" ? 1.9 : 3.2} amp={onda === "rapida" ? 0.11 : 0.3} freq={onda === "rapida" ? 17 : 3.4} vel={onda === "rapida" ? 22 : 3.2} t={t} /> : null}
    {children}
  </Mundo>); };

// L02 — quando você dorme, seu cérebro desce uma escada
export const P02: React.FC = () => {
  const t = useT(), q = sub(2, t);
  if (q.i === 0) return (<Mundo t={t} pov={orb([0, 0, 0], 9.6 - 0.5 * q.u, 0.38, 0.12)} area={8} dia={0.7}>
    <Cerebro s={1.6} rot={[0, -0.35, 0]} aceso={1} luz={(i) => 0.55 + 0.45 * Math.sin(t * 13 + i * 2.4)} t={t} />
    <Ondas c={[0, 1.75, 0.5]} larg={4.4} amp={0.2} freq={9} vel={19} t={t} gr={0.05} /><Ondas c={[0.2, -1.8, 0.9]} larg={3.8} amp={0.14} freq={12} vel={-23} t={t} gr={0.04} />
  </Mundo>);
  if (q.i === 1) return <EscadaM t={t} pov={orb(CE, 25 - 1.0 * q.u, 0.55, 0.22, 40)} k={0} sobe={SAI(q.u * 1.35)} bola={false} indigo={0.3} dia={0.3} />;
  if (q.i === 2) return <EscadaM t={t} pov={orb([0.95, -0.25, 0], 10.4 - 0.4 * q.u, 0.3, 0.14)} k={salto(t, PULO2, 0.3)} dia={0.5} />;
  return <EscadaM t={t} pov={orb([2.85, -2.0, 0], 21 + 3.5 * SAI(q.u), 0.4, 0.3, 30)} k={1} indigo={0.35} />;
};

// L03 — primeiro vem o sono leve, fácil de acordar
export const P03: React.FC = () => {
  const t = useT(), q = sub(3, t);
  if (q.i === 0) return <EscadaM t={t} pov={orb([1.9, -0.55, 0], 6.2 - 0.3 * q.u, 0.2, 0.12)} k={1} onda="rapida" />;
  if (q.i === 1) return <SalaM t={t} pov={orb([-0.3, 2.0, 0.3], 13.6 - 0.5 * q.u, -0.36, 0.1, 40)} tarde={0.3}><Dorme t={t * 1.6} /></SalaM>;
  if (q.i === 2) { const k = u01(t, TOCA3 + 0.06, TOCA3 + 0.13);
    return <SalaM t={t} pov={orb([-3.3, 2.1, 0.5], 13 - 0.4 * q.u, 0.18, 0.12, 40)} tarde={0.3} despertador={<Despertador p={[-4.75, 1.62, 1.05]} s={1.05} toca={t >= TOCA3 ? 1 : 0} t={t} rot={[0, 0.3, 0]} />}><Dorme t={t} rosto={rostoMix(ROSTO.dormindo, ROSTO.desperto, k)} /></SalaM>; }
  return <EscadaM t={t} pov={orb([1.9, -0.9, 0], 7.4 - 0.3 * q.u, -0.32, 0.2)} k={1} sobre={<Carimbo x={500} y={900} texto="SONO LEVE" tam={128} rot={-6} em={CARIMBO3} t={t} />} />;
};

// ---------- a régua ----------
type RP = { t: number; pov: Pov; x: number; toca?: number; ate?: number; pulso?: number; poco?: number; rot?: number[]; tamR?: number; indigo?: number; sobre?: React.ReactNode; children?: React.ReactNode; sDesp?: number; yDesp?: number };
/** a régua do cochilo com o despertador-marcador em x (unidades = min/10) */
const ReguaM: React.FC<RP> = ({ t, pov, x, toca = 0, ate, pulso: pu = 0, poco = 0, rot = [20, 30, 90], tamR = 50, indigo = 0.2, sobre, children, sDesp = 1, yDesp = 0 }) => (
  <Mundo t={t} pov={pov} area={14} alvo={[4.7, -0.5, 0]} indigo={indigo} amb={0.68} sobre={<>{rotulos(pov, rot.filter((m) => xMin(m) <= (ate ?? 99) + 0.01), tamR)}{sobre}</>}>
    <Regua ate={ate} pulso={pu} poco={poco} /><Despertador p={[x, 0.31 + yDesp, 0]} s={sDesp} toca={toca} t={t} rot={[0, 0.25, 0]} />
    {children}
  </Mundo>
);

// L04 — depois de uns vinte ou trinta minutos, ele chega no sono profundo
export const P04: React.FC = () => {
  const t = useT(), q = sub(4, t);
  if (q.i === 1) return <ReguaM t={t} pov={orb([2.5, -0.1, 0], 14.5 - 0.5 * q.u, 0.32, 0.16)} x={mix(0.7, 2, u01(t, q.a, VINTE4)) + 1.2 * u01(t, VINTE4, q.b)} rot={[20, 30]} tamR={62} />;
  if (q.i === 2) return <EscadaM t={t} pov={orb([4.2, -2.3, 0], 10.6 - 0.3 * q.u, -0.3, 0.12)} k={1 + salto(t, DEG4B, 0.24) + 0.45 * salto(t, DEG4C, 0.3)} alt={0.8} />;
  if (q.i === 3) return <EscadaM t={t} pov={orb([4.6, -2.3, 0], 13 - 0.4 * q.u, mix(-0.55, 0.25, q.u), -0.34)} k={2.45 + 0.33 * q.u} alt={0.8} />;
  if (q.i === 4) { const k = salto(t, S(4, 4), POUSA4 - S(4, 4));
    return <EscadaM t={t} pov={orb([5.7, -3.1, 0], 6.6 - 0.25 * q.u - 0.5 * pulso(t, POUSA4, 0.25), 0.15, 0.2)} k={2.78 + 0.22 * k} alt={0.8} indigo={0.55 + 0.45 * k}><Luz p={[5.7, -3.2, 1.2]} s={9} a={0.6 * pulso(t, POUSA4, 0.4)} c={INDIGO_L} soma ordem={11} /></EscadaM>; }
  return <EscadaM t={t} pov={orb([3.3, -1.3, 0], 27 - 0.8 * q.u, -0.45, -0.3, 0)} k={3} indigo={1} sobre={<Carimbo x={500} y={830} texto="SONO PROFUNDO" tam={104} rot={-7} em={CARIMBO4} t={t} tom="indigo" />}><Luz p={[-1.2, 2.4, -1]} s={11} a={0.75} c={MANT_L} ordem={1} /></EscadaM>;
};

// L05 — lá embaixo, o cérebro quase desliga
const ORD5 = (i: number) => Math.floor(hash(i, 301) * 14), J5 = 6;
const CerM: React.FC<{ t: number; pov: Pov; aceso: number; luz: (i: number) => number; indigo?: number; dia?: number; nevoa?: number; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ t, pov, aceso, luz, indigo = 0, dia = 0, nevoa = 0, sobre, children }) => (
  <Mundo t={t} pov={pov} area={8} indigo={indigo} dia={dia} sobre={sobre}><Cerebro s={1.6} rot={[0, -0.35, 0]} aceso={aceso} luz={luz} t={t} nevoa={nevoa} />{children}</Mundo>
);
export const P05: React.FC = () => {
  const t = useT(), q = sub(5, t);
  if (q.i === 0) { const k = sm(0, 0.8, q.u), pb = posBola(3);
    return <EscadaM t={t} pov={orb([5.7, -2.8, 0], 5.7 - 0.25 * q.u, -0.22, 0.1)} k={3} indigo={1}><Ondas c={[pb[0], pb[1] + 0.95, 0.3]} larg={mix(1.9, 3.4, k)} amp={mix(0.1, 0.34, k)} freq={mix(17, 3.2, k)} vel={mix(22, 3, k)} t={t} /></EscadaM>; }
  if (q.i === 1) return <CerM t={t} pov={orb([0, 0, 0], 9.6 - 0.4 * q.u, 0.36, 0.12)} aceso={0.5 - 0.2 * q.u} indigo={0.8} luz={(i) => (i % 3 === 0 ? 1 - u01(t, APAGA5 + ORD5(i) * (4 / FPS), APAGA5 + ORD5(i) * (4 / FPS) + 0.1) : 0)} />;
  if (q.i === 2) { const p = Math.sin(q.tl * 5.5) ** 2;
    return <CerM t={t} pov={orb([0, 0.1, 0], 6.3 - 0.25 * q.u, -0.3, 0.2)} aceso={0.2} indigo={0.9} luz={(i) => (i === J5 ? 0.7 : 0)}><Luz p={[0, 0.1, 1.3]} s={2.2 + 0.8 * p} a={0.25 + 0.3 * p} c="#9DB4E6" soma ordem={11} /></CerM>; }
  if (q.i === 3) { const morre = u01(t, ULTIMA5, ULTIMA5 + 0.14) /* (fora do roteiro v2) */, tre = t < ULTIMA5 ? 0.55 + 0.45 * Math.sin(q.tl * 47) * Math.sin(q.tl * 13) : 1 - morre, c: Vec3 = [-0.36, 0.28, 1.5];
    return <CerM t={t} pov={orb(c, 2.3 - 0.12 * q.u, 0.2, 0.1, 0)} aceso={0.2} indigo={0.9} luz={() => 0}><Luz p={c} s={0.5 + 0.15 * tre} a={0.9 * tre} c="#9DB4E6" soma ordem={11} /><Luz p={c} s={0.16} a={tre} c={PEROLA} ordem={12} /></CerM>; }
  return <CerM t={t} pov={orb([0, 0, 0], 11.5 - 0.4 * q.u, 0.5, 0.3)} aceso={0.14} indigo={1} luz={() => 0} sobre={<Carimbo x={500} y={900} texto="QUASE DESLIGADO" tam={92} rot={-5} em={CARIMBO5} t={t} />} />;
};

// L06 — se você acorda aí, é como puxar o cabo da tomada
const MAQ: Vec3 = [3.7, -0.3, 1.5];
const TomadaM: React.FC<{ t: number; pov: Pov; fora?: number; liga: number; sq?: number; giro?: number; bal?: number; tranco?: number; mao?: React.ReactNode; sobre?: React.ReactNode }> = ({ t, pov, fora = 0, liga, sq = 0, giro = 0, bal = 0, tranco = 0, mao, sobre }) => (
  <Mundo t={t} pov={pov} area={10} alvo={[1.5, -0.3, 1]} indigo={0.3 * liga} sobre={sobre}>
    <group position={[0, 0, -0.2]}><mesh><boxGeometry args={[40, 30, 0.2]} /><meshStandardMaterial color="#B8956A" roughness={0.9} /></mesh></group>
    <Tomada fora={fora} sq={sq} giro={giro} /><Cabo a={[0, -0.05 * fora * fora, 1.6 + fora]} b={[MAQ[0] - 1.2, MAQ[1] - 1.1, MAQ[2]]} barriga={1.1 - 0.12 * fora} bal={bal} t={t} /><Maquina p={MAQ} liga={liga} t={t} tranco={tranco} />
    {mao}
  </Mundo>
);
export const P06: React.FC = () => {
  const t = useT(), q = sub(6, t);
  if (q.i === 0) return <TomadaM t={t} pov={orb([0.3, 0, 0.8], 7 - 0.3 * q.u, 0.78, 0.12)} liga={1} />;
  if (q.i === 1) { const k = SAI(u01(t, S(6, 1), AGARRA6) * 1.1);
    return <TomadaM t={t} pov={orb([0.3, 0.9, 1.2], 11.5 - 0.4 * q.u, 0.25, 0.36)} liga={1} mao={<Mao p={[mix(0.9, 0.05, k), mix(4.2, 0.72, k), mix(2.2, 1.5, k)]} rot={[PI * 0.5, 0, PI]} s={0.95} fecha={u01(t, AGARRA6 - 0.08, AGARRA6 + 0.06)} />} />; }
  if (q.i === 2) { const f = 2.4 * SAI(u01(t, PUXA6, PUXA6 + 0.13)), tr = t >= PUXA6 && t < PUXA6 + 3.2 / FPS ? 0.03 * Math.sin(t * 190) : 0;
    return <TomadaM t={t} pov={orb([0, 0.1, 1.3 + 0.45 * f], 9.4 - 0.2 * q.u, 0.86 + tr, 0.12 + tr)} liga={t < PUXA6 + 0.08 ? 1 : 0} fora={f} sq={pulso(t, PUXA6, 0.2)} giro={0.3 * c01(f / 2.4)} mao={<Mao p={[0.05, 0.72 + 0.1 * f, 1.5 + f]} rot={[PI * 0.5, 0, PI]} s={0.95} fecha={1} />} />; }
  if (q.i === 3) return <TomadaM t={t} pov={orb([MAQ[0], MAQ[1], MAQ[2]], 7.4 - 0.3 * q.u, 0.3, 0.12)} liga={t < APAGA6 ? 1 : 0} fora={2.6} giro={1} tranco={pulso(t, APAGA6, 0.3)} bal={0.3} />;
  if (q.i === 4) return <Ator t={t} pov={rostoPov(500 + 30 * SAI(q.u * 3), 960, -0.12, 0)} rosto={rostoMix(ROSTO.dormindo, ROSTO.susto, u01(t, SUSTO6 - 0.03, SUSTO6 + 0.04))} dia={0.5} cab={[-0.08 * pulso(t, SUSTO6, 0.3), 0, 0]} />;
  return <TomadaM t={t} pov={orb([1.3, -0.3, 1], 13 + 0.6 * q.u, 0.46, 0.16)} liga={0} fora={2.6} giro={1} bal={0.55 * Math.exp(-q.tl * 1.5)} />;
};

// L07 — o corpo levanta, mas o cérebro ainda está lá embaixo (tela dividida)
const Metade: React.FC<{ cima: boolean; children: React.ReactNode }> = ({ cima, children }) => <AbsoluteFill style={{ clipPath: cima ? "inset(0px 0px 960px 0px)" : "inset(960px 0px 0px 0px)" }}>{children}</AbsoluteFill>;
const Divisa: React.FC = () => <div style={{ position: "absolute", left: 0, top: 950, width: 1080, height: 20, backgroundColor: N.tinta, borderTop: `5px solid ${N.papelL}`, borderBottom: `5px solid ${N.papelL}` }} />;
export const P07: React.FC = () => {
  const t = useT(), q = sub(7, t);
  if (q.i === 3) return <Ator t={t} pov={rostoPov(520 + 30 * q.u, 960, 0.2, 0.02)} rosto={ROSTO.semFoco} pisca={0.95 * piscada(t, S(7, 3) + 0.16, 0.4)} dia={0.4} />;
  const sobe = q.i === 1 ? 0.6 * SAI(u01(t, S(7, 1), CEDE7) * 1.2) * (1 - SAI(u01(t, CEDE7, CEDE7 + 0.14))) : 0, cai = q.i === 1 ? pulso(t, CEDE7 + 0.14, 0.3) : 0;
  const kb = q.i === 2 ? 3 - 0.75 * Math.sin(PI * u01(t, ESCORREGA7 - 0.2, ESCORREGA7 + 0.34)) ** 0.8 : 3;
  const pc = [orb([SENT[0], 2.6, 0.4], 10.5 - 0.3 * q.u, -0.25, 0.06, 500), orb([SENT[0] + 0.2, 2.7, 0.4], 7.6 - 0.2 * q.u, 0.3, 0.02, 500), orb([SENT[0], 2.5, 0.4], 12.5 - 0.3 * q.u, -0.5, 0.12, 500), null, orb([SENT[0], 2.9, 0.4], 8.6 - 0.2 * q.u, 0.1, 0.04, 520)][q.i] as Pov;
  const pb = [orb([5.7, -2.9, 0], 7.6 - 0.2 * q.u, 0.3, 0.15, -560), orb([5.2, -2.5, 0], 11 - 0.3 * q.u, -0.3, 0.1, -560), orb([5.0, -2.6, 0], 6.4 - 0.2 * q.u, 0.2, 0.12, -560), null, orb([5.7, -2.9, 0], 9.4 - 0.2 * q.u, -0.2, 0.2, -580)][q.i] as Pov;
  return (<AbsoluteFill>
    <Metade cima><SalaM t={t} pov={pc} tarde={1} sobre={q.i === 4 ? <Carimbo x={520} y={770} texto="CORPO SIM" tam={96} rot={-5} em={ETQ7[0]} t={t} /> : null}>
      <Boneco p={[SENT[0], SENT[1] + sobe - 0.12 * cai, SENT[2]]} s={BS} rosto={ROSTO.semFoco} pose={q.i === 1 ? poseMix(POSE.sentado, { ...POSE.sentado, mE: [-0.95, -2.75, 0.3], mD: [0.95, -2.75, 0.3] }, c01(sobe * 2)) : POSE.sentado} t={t} cab={[0.12 + 0.3 * cai, 0, 0.06 * Math.sin(t * 1.7)]} pisca={piscada(t, S(7, 0) + 0.3, 0.3)} />
    </SalaM></Metade>
    <Metade cima={false}><EscadaM t={t} pov={pb} k={kb} indigo={1} alt={0.35} onda={q.i === 0 ? "lenta" : null} sobre={q.i === 4 ? <Carimbo x={520} y={1640} texto="CÉREBRO NÃO" tam={96} rot={4} em={ETQ7[1]} t={t} tom="indigo" /> : null} /></Metade>
    <Divisa />
  </AbsoluteFill>);
};

// L08 — por isso a cabeça fica pesada e confusa
export const P08: React.FC = () => {
  const t = useT(), q = sub(8, t);
  if (q.i === 0) { const k = sm(0, 0.85, q.u);
    return <Ator t={t} pov={orb([0, -0.9, 0], 9.2 - 0.3 * q.u, 0.55, 0.05, 60)} rosto={{ ...ROSTO.semFoco, aE: 0.5, aD: 0.4 }} dia={0.4} cab={[0.75 * k, 0, 0.12 * k]} pose={{ mE: [-0.9, -2.5, 0.3], mD: [0.9, -2.5, 0.3] }} rot={[0.12 * k, 0, 0]} />; }
  if (q.i === 1) return <Mundo t={t} pov={orb([0, 0.12, 0], 4.5 - 0.2 * q.u, -0.36, 0.1, 40)} area={6} indigo={0.4}><CabecaVidro aceso={0.25} luz={(i) => (i % 6 ? 0 : 0.4 + 0.3 * Math.sin(t * 3 + i))} t={t} nevoa={0.6 + 0.5 * SAI(q.u * 1.5)} /></Mundo>;
  if (q.i === 2) { const dx = 0.34 + 0.1 * Math.sin(q.tl * 23), dy = 0.1 * Math.sin(q.tl * 17 + 1);
    return (<Mundo t={t} pov={orb([0, 0.2, 0], 7.6 - 0.3 * q.u, 0.06, -0.06, 60)} area={7} dia={0.4}>
      <Celular p={[-dx / 2, 0.3 - dy / 2, 0]} rot={[-0.2, 0.08, 0.05]} /><Celular p={[dx / 2, 0.3 + dy / 2, 0.12]} rot={[-0.2, 0.08, 0.05]} a={0.55} />
      <Mao p={[-0.15, -1.75, -0.35]} rot={[-0.1, 0, 0.1]} s={1.5} fecha={0.25} />
    </Mundo>); }
  if (q.i === 3) return <Ator t={t} pov={rostoPov(455 + 20 * q.u, 965, 0.28, 0, 0, [0.35, 0, 0.15])} rosto={{ ...ROSTO.confuso, ox: -0.2 + 0.25 * Math.sin(q.tl * 6) }} dia={0.4} cab={[0, 0, -0.14]} sobre={<Glifo x={850} y={600} tam={330} em={INTERROG8} t={t} cor={CORAL} />} />;
  const k = SAI(u01(t, TROPECA8, TROPECA8 + 0.22));
  return <SalaM t={t} pov={orb([4.4, 2.4, 0.2], 12.6 - 0.4 * q.u, -0.38, 0.08, 40)} tarde={1}><Boneco p={[mix(3.4, 4.9, k), 0.1 + 3.75 * BS - 0.25 * Math.sin(PI * k), mix(1.6, -0.7, k)]} rot={[0.1 * k, -0.5, -0.3 * k]} s={BS} rosto={ROSTO.confuso} pose={poseMix(POSE.emPe, POSE.naParede, k)} t={t} cab={[0.3 * k, 0, 0.2 * k]} /></SalaM>;
};

// L09 — isso tem nome: inércia do sono
export const P09: React.FC = () => {
  const t = useT(), q = sub(9, t);
  if (q.i === 0) return <SalaM t={t} pov={orb([0.4, 2.4, 0.5], 15 - 0.5 * q.u, 0.3, 0.1, 40)} tarde={1} sobre={<Carimbo x={500} y={830} texto="INÉRCIA DO SONO" tam={98} rot={-6} em={CARIMBO9} t={t} />}><Boneco p={SENT} s={BS} rosto={ROSTO.semFoco} pose={POSE.sentado} t={t} cab={[0.5, 0, 0.1]} /></SalaM>;
  if (q.i === 1) { const k = SAI(u01(t, EMPURRA9, EMPURRA9 + 0.4)), x = -4.2 + 0.14 * k, y = 0.2 * x * -1 * 0 + Math.tan(0.2) * -x + 1.04;
    return <Mundo t={t} pov={orb([x - 0.9, 2.0, 0], 14 - 0.4 * q.u, 0.2, 0.1)} area={12} alvo={[-2, 1, 0]} indigo={0.3}><Ladeira x={x} giro={0.14 * k} /><Flecha a={[x - 3.0 + 0.5 * k, y + 0.5, 0]} b={[x - 1.12 + 0.1 * pulso(t, EMPURRA9, 0.4), y + 0.2, 0]} r={0.16} /></Mundo>; }
  if (q.i === 2) { const d = 0.14 + 0.5 * q.tl + 17 * Math.max(0, t - ROLA9 - 0.05) ** 2.4, x = -4.2 + d;
    return <Mundo t={t} pov={orb([-3.0 + 0.75 * d, 1.5 - 0.15 * d, 0], 12 - 0.3 * q.u, -0.3, 0.2)} area={12} alvo={[-2, 1, 0]} indigo={0.3}><Ladeira x={x} giro={d} /></Mundo>; }
  return <CerM t={t} pov={orb([0, 0, 0], 8.6 - 0.35 * q.u, -0.3, 0.14)} aceso={0.24 + 0.14 * q.u} indigo={0.6} luz={(i) => (i % 4 === 0 ? u01(t, S(9, 3) - 0.05 + ORD5(i) * 0.085, S(9, 3) + 0.15 + ORD5(i) * 0.085) : 0)} />;
};

// L10 — e uma soneca de mais de meia hora cai nessa armadilha
export const P10: React.FC = () => {
  const t = useT(), q = sub(10, t);
  if (q.i === 0) return <ReguaM t={t} pov={orb([4.7, -0.3, 0], 30 - 1.0 * q.u, 0.2, 0.12)} x={0.3 + 0.5 * q.u} tamR={44} indigo={0.3} />;
  if (q.i === 1) { const x = mix(1.3, 4.4, q.u); return <ReguaM t={t} pov={orb([x + 0.3, 0.2, 0], 10.6 - 0.2 * q.u, 0.36, 0.14)} x={x} rot={[20, 30]} tamR={60} indigo={0.25 + 0.4 * u01(x, 2.6, 3.6)} />; }
  if (q.i === 2) return <ReguaM t={t} pov={orb([4.5, 0.85, 0], 4.5 - 0.2 * q.u, -0.22, 0.08)} x={4.5} toca={1} rot={[]} indigo={0.7} />;
  const yb0 = 0.31 + RBOL;
  if (q.i === 3) { const k = SAI(u01(t, ALCAPAO10, ALCAPAO10 + 0.12)), cai = Math.max(0, t - ALCAPAO10 - 0.04);
    return <ReguaM t={t} pov={orb([4.5, -0.5, 0], 9 - 0.3 * q.u, 0.3, 0.16)} x={6.3} toca={1} poco={Math.max(0.02, k)} rot={[30]} tamR={56} indigo={0.6}><Bolinha p={[4.5, yb0 - 16 * cai * cai, 0]} cor={INDIGO_L} t={t} aceso={0.5} /></ReguaM>; }
  if (q.i === 4) { const T0 = S(10, 4), a = u01(t, T0, QUICA10), yq = t < QUICA10 ? mix(-0.6, -4.45, a * a) : -4.45 + 0.9 * Math.abs(Math.sin((t - QUICA10) * 9)) * Math.exp(-(t - QUICA10) * 4.5);
    return <ReguaM t={t} pov={orb([4.5, yq + 0.35, 0], 5.3, -0.3, 0.08)} x={6.3} poco={1} rot={[]} indigo={1}><Bolinha p={[4.5, yq, 0]} cor={INDIGO_L} t={t} aceso={0.3} /></ReguaM>; }
  return <ReguaM t={t} pov={orb([4.7, -1.4, 0], 33 - 0.8 * q.u, -0.22, 0.2, 110)} x={6.3} poco={1} pulso={0.5 + 0.5 * Math.sin(q.tl * 10)} tamR={44} indigo={0.75 + 0.25 * Math.sin(q.tl * 10)}><Bolinha p={[4.5, -4.45, 0]} cor={INDIGO_L} t={t} aceso={0.3} /></ReguaM>;
};

// L11 — o erro não é dormir de tarde. É o tamanho da soneca
export const P11: React.FC = () => {
  const t = useT(), q = sub(11, t);
  if (q.i === 0) return <SalaM t={t} pov={orb([-0.2, 2.1, 0.3], 15.4 - 0.6 * q.u, 0.32, 0.14, 40)} tarde={0.8}><Dorme t={t} /></SalaM>;
  if (q.i === 1) return <SalaM t={t} pov={orb([-0.8, 2.0, 0.3], 10.2 - 0.4 * q.u, -0.22, 0.1, 40)} tarde={0.8} sobre={<Visto x={560} y={860} tam={330} em={VISTO11} t={t} />}><Dorme t={t} /></SalaM>;
  if (q.i === 2) return <ReguaM t={t} pov={orb([4.7, -0.1, 0], 29 - 0.9 * q.u, -0.3, 0.1)} x={5.3} tamR={44} />;
  if (q.i === 3) { const ate = 6.4 + 3 * Math.sin(q.tl * 11); return <ReguaM t={t} pov={orb([4.2, 0.9, 0], 17 - 0.4 * q.u, 0.42, 0.3)} x={Math.min(5.3, ate - 0.3)} ate={ate} tamR={46}><Flecha a={[ate / 2 + 0.1, 1.75, 0]} b={[ate, 1.75, 0]} r={0.13} /><Flecha a={[ate / 2 - 0.1, 1.75, 0]} b={[0, 1.75, 0]} r={0.13} /></ReguaM>; }
  if (q.i === 4) return <ReguaM t={t} pov={orb([6.6, 0.25, 0], 9.6 - 0.6 * q.u, 0.5, 0.12)} x={5.3} rot={[]} indigo={0.4}><Flecha a={[4.8, 1.75, 0]} b={[9.4, 1.75, 0]} r={0.13} /></ReguaM>;
  return <Ator t={t} pov={rostoPov(470 + 20 * q.u, 955, -0.3, 0.02)} rosto={rostoMix({ ...ROSTO.pensativo, sE: 0 }, ROSTO.pensativo, SAI(q.u * 2.5))} dia={0.5} cab={[0, 0.25, -0.08]} />;
};

// L12 — então, qual é o tamanho certo?
export const P12: React.FC = () => {
  const t = useT(), q = sub(12, t);
  if (q.i === 0) { const pov = orb([4.7, 0.9, 0], 20 - 0.6 * q.u, 0.3, 0.18), w = proj(pov, [4.7, 2.3, 0]); return <ReguaM t={t} pov={pov} x={0.4} tamR={46} sobre={<Glifo x={w[0]} y={w[1]} tam={520} em={INTERROG12 - 0.1} t={t} cor={PEROLA} cai={500} rot={6} />} />; }
  if (q.i === 1) return <Ator t={t} pov={orb([0, -0.25, 0.2], 7.8 - 0.3 * q.u, 0.22, 0, 40, 20)} rosto={ROSTO.curioso} dia={0.5} cab={[-0.2, 0, 0.1]} pose={{ ...POSE.coca, mD: [0.62 + 0.1 * Math.sin(q.tl * 19), 0.86 + 0.05 * Math.cos(q.tl * 19), 0.5] }} />;
  if (q.i === 2) { const x = mix(8.6, 0.5, SAI(q.u * 1.15)); return <ReguaM t={t} pov={orb([x, 0.35, 0], 5.6, 0.95, 0.1)} x={0.05} rot={[20, 30, 90]} tamR={64} />; }
  return <ReguaM t={t} pov={orb([1.5, 0.35, 0], 12 - 0.5 * q.u, -0.32, 0.14)} x={0.05} yDesp={0.06 * Math.abs(Math.sin(q.tl * 6))} rot={[20, 30]} tamR={58} />;
};

// L13 [revelação] — uns vinte minutos: você acorda ainda no sono leve
export const P13: React.FC = () => {
  const t = useT(), q = sub(13, t);
  if (q.i === 0) { const k = u01(t, S(13, 0), HIT), y = 4.5 * (1 - k * k) + (t > HIT ? 0.3 * Math.abs(Math.sin((t - HIT) * 13)) * Math.exp(-(t - HIT) * 7) : 0);
    return <ReguaM t={t} pov={orb([2.2, 0.5, 0], 9.6 - 0.5 * q.u - 0.6 * pulso(t, HIT, 0.25), 0.26, 0.14)} x={2} yDesp={y} toca={0.4 * pulso(t, HIT, 0.5)} rot={[20, 30]} tamR={78} indigo={0}><Luz p={[2, 0.9, 0.6]} s={7} a={0.7 * pulso(t, HIT, 0.5)} c={MANT_L} soma ordem={11} /></ReguaM>; }
  if (q.i === 1) return <Ator t={t} pov={rostoPov(520 + 30 * SAI(q.u * 3), 960, 0.15, 0)} rosto={rostoMix(ROSTO.dormindo, ROSTO.desperto, u01(t, TOCA13, TOCA13 + 0.07))} dia={1} cab={[-0.06 * pulso(t, TOCA13, 0.3), 0, 0.04]} />;
  if (q.i === 2) return <EscadaM t={t} pov={orb([0.95, -0.2, 0], 9 - 0.3 * q.u, -0.36, 0.14)} k={1 - salto(t, SOBE13, 0.28)} onda="rapida" />;
  if (q.i === 3) return <SalaM t={t} pov={orb([1.5, 2.9, 2.6], 13.6 - 0.5 * q.u, 0.3, 0.05, 40)} tarde={0.45}><Boneco p={[1.5, 0.1 + 3.75 * BS + 0.08 * Math.sin(q.tl * 5), 2.8]} rot={[0, 0.25, 0.06 * Math.sin(q.tl * 4)]} s={BS} rosto={ROSTO.desperto} pose={poseMix(POSE.emPe, POSE.espreguica, SAI(q.u * 2.2))} t={t} cab={[-0.2, 0, 0]} /></SalaM>;
  if (q.i === 4) return <EscadaM t={t} pov={orb([0, RBOL, 0], 4.5 - 0.2 * q.u, 0.16, 0.1)} k={0} onda="rapida" sBola={1 + 0.06 * Math.sin(q.tl * 12)}><Luz p={[0, RBOL, 0.7]} s={3 + 0.6 * Math.sin(q.tl * 12)} a={0.4} c={MANT_L} soma ordem={11} /></EscadaM>;
  return <EscadaM t={t} pov={orb([1.9, -0.75, 0], 8 - 0.3 * q.u, 0.42, 0.22)} k={1} onda="rapida" sobre={<Carimbo x={500} y={830} texto="20 MIN" tam={170} rot={-6} em={CARIMBO13} t={t} />} />;
};

// L14 [revelação] — ou um ciclo inteiro, uns noventa minutos: o cérebro sobe de volta
export const P14: React.FC = () => {
  const t = useT(), q = sub(14, t);
  if (q.i === 0) { const k = SAI(q.u * 1.25), pov = orb([5.7, -2.6, 0], mix(13, 36, k), 0.2, 0.18, 60);
    return <EscadaM t={t} pov={pov} k={1 + 2 * SAI(q.u * 1.15)} curva sobre={rotulos(pov, [20, 30, 90].filter((m) => xMin(m) <= mix(3.2, 9.4, k)), 40, -1.05, 1.21, -6.4)}><group position={[0, -6.4, 0]} scale={1.21}><Regua ate={mix(3.2, 9.4, k)} /><Despertador p={[2, 0.31, 0]} t={t} /></group></EscadaM>; }
  if (q.i === 1) { const x = mix(4.6, 9, SAI(q.u * 1.3)); return <ReguaM t={t} pov={orb([x - 0.2, 0.3, 0], 10 - 0.2 * q.u, -0.32, 0.14)} x={x} rot={[90]} tamR={72} indigo={0.3 * (1 - q.u)} />; }
  if (q.i === 2) return <EscadaM t={t} pov={orb([5.7, -3.0, 0], 10.4 - 0.4 * q.u, 0.32, 0.1)} k={2 + salto(t, S(14, 2) + 0.03, 0.26)} curva onda="lenta" />;
  if (q.i === 3) return <EscadaM t={t} pov={orb([8.4, -2.0, 0], 11 - 0.3 * q.u, -0.36, 0.12)} k={3 + salto(t, S(14, 3) + 0.06, 0.24) + salto(t, S(14, 3) + 0.32, 0.24)} curva />;
  if (q.i === 4) return <CerM t={t} pov={orb([0, 0, 0], 7.4 - 0.3 * q.u, 0.3, 0.16)} aceso={0.4 + 0.6 * q.u} dia={0.6 * q.u} luz={(i) => u01(t, S(14, 4) + (i % 6) * (3 / FPS), S(14, 4) + (i % 6) * (3 / FPS) + 0.1) * (0.7 + 0.3 * Math.sin(t * 12 + i))} />;
  if (q.i === 5) { const d = degrau(6); return <EscadaM t={t} pov={orb([d[0] + 0.3, d[1] + 0.5, 0], 8 - 0.3 * q.u, 0.26, 0.12)} k={5 + salto(t, S(14, 5) + 0.03, 0.22)} curva onda="rapida"><Despertador p={[d[0] + 0.55, d[1], -0.55]} s={0.95} toca={t >= TOCA14 ? 1 : 0} t={t} rot={[0, -0.3, 0]} /></EscadaM>; }
  if (q.i === 6) return <Ator t={t} pov={orb([0, -0.15, 0.2], 7.5 - 0.3 * q.u, -0.16, 0, 40, 20)} rosto={ROSTO.desperto} dia={1} cab={[-0.15, 0, 0.04 * Math.sin(q.tl * 4)]} pose={poseMix({ mE: [-1.0, -0.6, 0.3], mD: [1.0, -0.6, 0.3] }, POSE.espreguica, SAI(q.u * 2.2))} />;
  return <EscadaM t={t} pov={orb([5.7, -1.4, 0], 30 - 0.8 * q.u, -0.16, 0.2, 0)} k={6} curva dia={0.5} sobre={<Carimbo x={500} y={900} texto="CICLO INTEIRO" tam={112} rot={-5} em={CARIMBO14} t={t} />} />;
};

// L15 [revelação] — o pior é acordar no meio do caminho, bem no sono profundo
const XM = 5.3; // o "meio": dentro da zona índigo
export const P15: React.FC = () => {
  const t = useT(), q = sub(15, t);
  if (q.i === 0) return <ReguaM t={t} pov={orb([4.7, 0.1, 0], 28 - 0.8 * q.u, 0.16, 0.2)} x={mix(0.4, XM, SAI(u01(t, S(15, 0), PARA15) * 1.05))} tamR={46} indigo={0.3 + 0.3 * u01(t, S(15, 0), PARA15)} />;
  if (q.i === 1) { const pov = orb([XM, 0.6, 0], 10.6 - 0.4 * q.u, -0.22, 0.12), w = proj(pov, [XM, 0.85, 0.2]); return <ReguaM t={t} pov={pov} x={XM} rot={[30]} tamR={56} indigo={0.6} sobre={<Xis x={w[0]} y={w[1]} tam={520} em={X15} t={t} />} />; }
  if (q.i === 2) { const k = SAI(u01(t, ARRANCA15, ARRANCA15 + 0.2)), a = posBola(3), b: Vec3 = [0.6, 1.6, 0], p: Vec3 = [mix(a[0], b[0], k), mix(a[1], b[1], k) + 0.25 * Math.sin(PI * k), 0];
    return <EscadaM t={t} pov={orb([3.3, -1.3, 0], 14 - 0.4 * q.u, 0.42, 0.1)} k={3} bola={false} indigo={1 - 0.6 * k}><Bolinha p={p} cor={INDIGO_L} t={t} aceso={0.3} /><Despertador p={[-0.5, 0, 0]} toca={1} t={t} rot={[0, 0.3, 0]} /><Flecha a={[p[0] - 0.3, p[1] + 0.3, 0]} b={[0.3, 2.1, 0]} r={0.045 + 0.03 * (1 - k)} cor="#F3E0B8" /></EscadaM>; }
  if (q.i === 3) return <Ator t={t} pov={rostoPov(530 + 30 * q.u, 985, -0.22, 0.02)} rosto={rostoZero(q.tl)} dia={0.8} cab={[0.05, 0, -0.06]} pisca={0.6 * piscada(t, S(15, 3) + 0.2, 0.3)} />;
  if (q.i === 4) { const pov = orb([mix(3.6, 6.6, q.u), 0.3, 0], 7 - 0.1 * q.u, 0.3, 0.14), w = proj(pov, [XM, 1.9, 0]); return <ReguaM t={t} pov={pov} x={XM} rot={[30]} tamR={62} indigo={0.8} sobre={<Carimbo x={w[0]} y={w[1]} texto="NO MEIO" tam={110} rot={-4} em={NOMEIO15} t={t} tom="coral" />} />; }
  if (q.i === 5) { const pov = orb([4.7, 0.6, 0], 30 - 0.7 * q.u, 0, 0.16), w = (x: number) => proj(pov, [x, 2.0, 0]);
    return <ReguaM t={t} pov={pov} x={XM} tamR={46} rot={[20, 90]} indigo={0.4} sobre={<><Visto x={w(2)[0]} y={w(2)[1]} tam={170} em={VISTOS15[0]} t={t} /><Visto x={w(9)[0] - 20} y={w(9)[1]} tam={170} em={VISTOS15[1]} t={t} /><Xis x={w(XM)[0]} y={w(XM)[1]} tam={190} em={VISTOS15[2]} t={t} /></>} />; }
  const pov = orb([XM, 0.9, 0], mix(15, 8.4, SAI(q.u * 1.2)), 0.22, 0.14), w = proj(pov, [XM, 0.85, 0.2]);
  return <ReguaM t={t} pov={pov} x={XM} rot={[]} indigo={0.85} pulso={0.5 + 0.5 * Math.sin(q.tl * 10)} sobre={<Xis x={w[0]} y={w[1]} tam={mix(330, 560, SAI(q.u * 1.2))} em={0} t={t} />} />;
};

// L16 [loop] — senão, a próxima soneca te deixa pior de novo
export const P16: React.FC = () => {
  const t = useT(), q = sub(16, t), tz = t - TL + 1 / FPS;
  if (q.i === 0) { const k = SAI(u01(t, DEDO16, DEDO16 + 0.22)), x = mix(2, XM, k), cai = mola(t, S(16, 0), 0.4), pov = orb([0, 3.2, 1], 17.5 - 0.5 * q.u, 0.2, 0.1, 40);
    return (<SalaM t={t} pov={pov} tarde={0.35} sobre={rotulos(pov, [20, 90], 40, -1.05, 0.62, 5.6, -2.9, 2.4).map((e, i) => <React.Fragment key={i}>{e}</React.Fragment>)}>
      <Boneco p={[DEIT[0], DEIT[1] + 0.9 * (1 - c01(cai)) + 0.1 * Math.max(0, cai - 1), DEIT[2]]} rot={[0, 0, PI / 2]} s={BS} rosto={rostoMix(ROSTO.pensativo, ROSTO.dormindo, q.u)} pose={POSE.deitado} t={t} cab={[0, 0, -0.15]} />
      <group position={[-2.9, 5.6, 2.4]} scale={0.62}><Regua /><Despertador p={[x, 0.31, 0]} t={t} /><Mao p={[x - 0.5 * (1 - k) - 0.75, 2.05, 0.1]} rot={[0, 0, PI + 0.5]} s={0.9} fecha={0.8} /></group>
    </SalaM>); }
  if (q.i === 1) return <Ator t={t} pov={rostoPov(mix(400, 560, SAI(q.u * 1.3)), 965, -0.18, 0.02)} rosto={rostoMix({ ...ROSTO.pensativo, aE: 0.6, aD: 0.6 }, ROSTO.dormindo, sm(0.1, 0.9, q.u))} dia={0.45} cab={[0.04, 0, 0.05]} />;
  if (q.i === 2) return <Ator t={t} pov={rostoPov(680 + 40 * q.u, 860, 0.24, 0.02, -0.03, [0, 0.05, 0.4])} rosto={{ ...ROSTO.destruido, aE: ROSTO.destruido.aE * SAI(q.u * 1.6), aD: ROSTO.destruido.aD * SAI((q.u - 0.25) * 1.9), boca: 0.3 }} dia={0.9} cab={[0, 0, 0.07]} />;
  if (q.i === 3) return <Ator t={t} pov={rostoPov(mix(420, 520, SAI(q.u * 1.2)), 990, -0.26, 0.02)} rosto={rostoMix(ROSTO.semFoco, rostoZero(tz), SAI(q.u * 1.5))} dia={0.9} cab={[0.05, 0, 0.07]} />;
  return <Zero tl={tz} />;
};

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16 };

// ---------- capas ----------
export const CenaCapa1: React.FC = () => <Zero tl={0} />;
/** capa 2: a régua ocupando o quadro, 20 MIN e 90 MIN com visto bege, o meio índigo; o boneco descansado pequeno embaixo à esquerda */
export const CenaCapa2: React.FC = () => { const pov = orb([4.7, -0.6, 0], 30, 0.14, 0.16, 0), w = (x: number) => proj(pov, [x, 1.0, 0]);
  return <ReguaM t={0.4} pov={pov} x={3.2} sDesp={0} tamR={52} rot={[20, 90]} indigo={0.35} sobre={<><Visto x={w(2)[0]} y={w(2)[1]} tam={150} em={-1} t={1} /><Visto x={w(9)[0] - 40} y={w(9)[1]} tam={150} em={-1} t={1} /></>}><Boneco p={[1.6, -4.6, 2]} s={1.25} rosto={ROSTO.desperto} pose={POSE.espreguica} t={0.4} rot={[0, 0.2, 0]} /></ReguaM>; };
/** capa 3: a zona índigo pulsando, X coral gigante sobre o marcador no meio; o rosto destruído no terço de cima */
export const CenaCapa3: React.FC = () => { const pov = orb([4.7, 0, 0], 30, 0.1, 0.12, -400), w = proj(pov, [XM, 0.6, 0.2]);
  return <ReguaM t={0.3} pov={pov} x={XM} tamR={50} rot={[]} indigo={0.9} pulso={1} sobre={<Xis x={w[0]} y={w[1]} tam={430} em={-1} t={1} />}><Boneco p={[4.75, 5.15, -0.5]} s={3.7} rosto={ROSTO.destruido} corpo={false} cab={[0.05, 0, 0.07]} t={0.3} /></ReguaM>; };
