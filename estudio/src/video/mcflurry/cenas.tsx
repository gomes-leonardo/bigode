// Cenas do Short "mcflurry": 11 planos (um por fala), sub-cortes em divisões iguais (tempo.ts). A câmera fica sempre ao
// redor do MESMO copo transparente com sorvete creme e da MESMA colher oca de marfim, de perto, sobre o fundo
// escuro-quente com partículas finas. Ciano = só a haste da máquina; caramelo = só a cobertura. Sem rosto, sem logo;
// a única mão (de luva) aparece na L02 a.
import React from "react";
import { AbsoluteFill } from "remotion";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import type { Pov } from "../mosca/base";
import { c01, mix, mola, pulso, useT } from "../papel/base";
import { olha, proj } from "../cachorro/geo";
import { SAI, u01 } from "../pulmoes/base";
import { CenaC, Fumaca } from "../chiclete/pecas";
import { Luz, Poeira } from "../pontos/pecas";
import { BOCA, BatedorFixo, BatedorVidro, CIANO, CIANO_L, Cartao, ChaveFechadura, Colher, Copo, FUNDO, FitaCalda, Haste, Jato, LH, LT, Luva, Maquina, PilhaCopos, Pingos, Prato, SetaGiro, Sorvete, Y0, YC, YS, Y_MAQ, eixo, noEixo } from "./pecas";
import { CARIMBO1, CARIMBO6, CARIMBO7, CAR_DEF, CAR_ENC, CAR_ENF, CHAVE3, CICLOS7, CLIQUE2, ENCAIXA6, FILA7, FPS, GIRA, HIT, HIT2, JUNTA10, M, PL, RISCO_DEF, RISCO_ENF, S, SOLTA8, SUBN, TL, TRAVA3, VIRA8, type IdPlano } from "./tempo";

const sub = (n: number, t: number) => { let i = 0; for (let k = 0; k < SUBN[n - 1]; k++) if (t >= S(n, k)) i = k; const a = S(n, i), b = S(n, i + 1); return { i, a, b, tl: t - a, u: c01((t - a) / (b - a)) }; };
/** câmera em órbita: olha para `alvo` a `dist`, girada `yaw` (0 = de frente, + = pela direita) e erguida `el`; o alvo cai em (540 − dx, 960 − dy) px */
const orb = (alvo: Vec3, dist: number, yaw: number, el: number, fov = 34, rol = 0, dy = 70, dx = 40): Pov => {
  const f: Vec3 = [-Math.sin(yaw) * Math.cos(el), -Math.sin(el), -Math.cos(yaw) * Math.cos(el)], r: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], u: Vec3 = [-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el)];
  const k = (2 * dist * Math.tan((fov * Math.PI) / 360)) / 1920, a: Vec3 = [alvo[0] + r[0] * dx * k - u[0] * dy * k, alvo[1] + r[1] * dx * k - u[1] * dy * k, alvo[2] + r[2] * dx * k - u[2] * dy * k];
  return olha([a[0] - f[0] * dist, a[1] - f[1] * dist, a[2] - f[2] * dist], a, fov, rol);
};
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center" };
/** carimbo seco (sépia-escuro sobre creme); cai de 2,3× para 1×. `ciano` = o carimbo ENCAIXE (texto e borda na cor da haste) */
const Carimbo: React.FC<{ x: number; y: number; texto: string; tam: number; rot: number; k: number; bate?: number; ciano?: boolean }> = ({ x, y, texto, tam, rot, k, bate = 0, ciano = false }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, color: ciano ? CIANO : N.tinta, padding: `${Math.round(tam * 0.14)}px ${Math.round(tam * 0.3)}px`, border: `${Math.round(tam * 0.085)}px solid ${ciano ? CIANO : N.tinta}`, borderRadius: Math.round(tam * 0.12), backgroundColor: ciano ? "rgba(34,22,14,0.95)" : "rgba(249,242,224,0.93)", transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${mix(2.3, 1, c01(k)) * (1 + 0.1 * bate)})`, opacity: c01(k * 4), boxShadow: "0 8px 0 rgba(20,12,6,0.45)", letterSpacing: "0.02em" }}>{texto}</div>
);
/** risco seco cruzando um carimbo */
const Risco: React.FC<{ x: number; y: number; w: number; k: number; rot?: number }> = ({ x, y, w, k, rot = -9 }) => k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 11, width: w * c01(k), height: 22, borderRadius: 11, backgroundColor: N.tinta, boxShadow: `0 0 0 5px ${N.papelL}`, transform: `rotate(${rot}deg)`, transformOrigin: `${w / 2}px 11px` }} />
);
/** seta 2D (sépia com filete creme) do carimbo até o túnel */
const SetaTela: React.FC<{ a: [number, number]; b: [number, number]; k: number }> = ({ a, b, k }) => { if (k <= 0.01) return null; const e: [number, number] = [mix(a[0], b[0], c01(k)), mix(a[1], b[1], c01(k))], an = Math.atan2(b[1] - a[1], b[0] - a[0]), p = (d: number, w: number) => `${e[0] + Math.cos(an + d) * w},${e[1] + Math.sin(an + d) * w}`;
  return (<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {[[34, N.papelL], [18, N.tinta]].map(([w, c]) => <line key={c} x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={c as string} strokeWidth={w as number} strokeLinecap="round" />)}
    <polygon points={`${p(0, 46)} ${p(2.5, 46)} ${p(-2.5, 46)}`} fill={N.tinta} stroke={N.papelL} strokeWidth={8} strokeLinejoin="round" />
  </svg>); };
const Divisor: React.FC = () => <div style={{ position: "absolute", left: 496, top: 660, width: 8, height: 560, borderRadius: 4, backgroundColor: N.papelL, opacity: 0.9, boxShadow: "0 0 0 3px rgba(43,29,20,0.6)" }} />;
/** motion blur de verdade: a cena é desenhada `n` vezes ao longo do obturador (`obt` de quadro) e as amostras são somadas */
const Borrao: React.FC<{ n?: number; obt?: number; f: (d: number) => React.ReactNode }> = ({ n = 5, obt = 0.62, f }) => <>{Array.from({ length: n }, (_, i) => <AbsoluteFill key={i} style={{ opacity: 1 / (i + 1) }}>{f(((i / n) * obt) / FPS)}</AbsoluteFill>)}</>;

// ---------- o mundo: fundo escuro-quente, fumaça fina, partículas ----------
const Mundo: React.FC<{ t: number; pov: Pov; amb?: number; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ t, pov, amb = 0.62, sobre, children }) => (
  <CenaC t={t} pov={pov} area={17} alvo={[0, 8, 0]} amb={amb} dir={0.98} sobre={sobre}>
    <Fumaca t={t} c={[0, 6, -42]} raio={44} n={14} s={1.5} /><Poeira t={t} n={80} c={[0, 9, 2]} raio={17} />
    {children}
  </CenaC>
);
/** o conjunto constante: máquina (ou prato de vidro), copo, sorvete, colher em pé e a haste */
type CJ = { gi?: number; red?: number; vort?: number; fase?: number; mist?: number; op?: number; afunda?: number; ped?: boolean; fant?: number; luz?: number; ciano?: number; pulso?: number; parede?: number; colher?: boolean; /** y da ponta da haste (null = sem haste) */ haste?: number | null; maq?: boolean };
const Conj: React.FC<CJ> = ({ gi = 0, red = 0, vort = 0, fase = 0, mist = 0, op = 0.95, afunda = 0, ped = true, fant = 0.28, luz = 0.6, ciano = 0, pulso: pu = -1, parede = 0.5, colher = true, haste = null, maq = true }) => (<>
  {maq ? <Maquina /> : <Prato />}
  <Copo /><Sorvete red={red} vort={vort} fase={fase} mist={mist} op={op} afunda={afunda} ped={ped} />
  {colher ? <Colher giro={gi} fant={op < 0.9 ? 0 : fant} luz={luz} ciano={ciano} pulso={pu} parede={parede} /> : null}
  {haste != null ? <Haste p={[0, haste, 0]} giro={gi} comp={maq ? Math.max(0.5, Y_MAQ + 0.5 - haste) : 26} /> : null}
</>);
const W = 2 * Math.PI * 1.6; // giro da colher (rad/s)
const DENTRO = BOCA - FUNDO; // y da ponta da haste encaixada
/** L04–L06: o giro acelera a partir de GIRA; a cobertura vai de "só em cima" a "misturada" */
const giro4 = (t: number) => { const x = Math.max(0, t - GIRA); return W * (x < 0.6 ? (x * x) / 1.2 : x - 0.3); };
const est4 = (t: number) => ({ gi: giro4(t), red: 0.5 * giro4(t), vort: 0.85 * u01(t, GIRA, GIRA + 1.2), fase: t < PL(5) ? u01(t, GIRA + 0.2, GIRA + 1.7) : 1 + u01(t, PL(5), S(5, 4)), mist: 0.22 * u01(t, GIRA + 0.3, PL(5)) + 0.78 * u01(t, PL(5), S(5, 4)), afunda: u01(t, PL(5) - 0.5, S(5, 3)) });
const MIX = { vort: 0.85, fase: 2, mist: 1, afunda: 1 };

// ================= FRAME 0 (e o fim do loop): a colher oca JÁ girando no copo, o redemoinho de calda, o cabo oco em corte =================
const INC: Vec3 = [0.46, 0, -0.18]; // o eixo da colher, inclinado para a câmera
const P0: Vec3 = [-0.5, Y0, -1.2], BOCA0 = noEixo(P0, INC, LT), EIXO0 = eixo(INC);
const Girando: React.FC<{ tl: number; pov: Pov; sobre?: React.ReactNode; fant?: number }> = ({ tl, pov, sobre, fant = 0.3 }) => (
  <Mundo t={tl} pov={pov} sobre={sobre}><Prato /><Copo /><Sorvete red={0.5 * W * tl + 0.8} vort={0.85} fase={1} mist={0.42} /><Colher p={P0} r={INC} giro={W * tl + 0.45} fant={fant} luz={1} /></Mundo>
);
const povZero = (tl: number, longe = 0) => orb([0.6, 10.5, 0.8], 36 - 5.5 * tl + longe, 0.3, 0.6, 34);
export const Zero: React.FC<{ tl: number; longe?: number }> = ({ tl, longe = 0 }) => <Borrao f={(d) => <Girando tl={tl - d} pov={povZero(tl - d, longe)} />} />;

// ================= L01 · gancho =================
export const P01: React.FC = () => {
  const t = useT(), s = sub(1, t);
  if (s.i === 0) return <Zero tl={t} />;
  if (s.i === 1) { const D = mix(9.5, -7.2, s.u ** 1.45), lat = 1.1 * (1 - s.u) ** 2, pos: Vec3 = [BOCA0[0] + EIXO0[0] * D + lat, BOCA0[1] + EIXO0[1] * D + 0.3 * lat, BOCA0[2] + EIXO0[2] * D + 0.6 * lat];
    return <Girando tl={t} fant={0} pov={olha(pos, noEixo(P0, INC, YC - 4), 54, 0.5 * s.u)} />; }
  if (s.i === 2) return <Borrao n={6} obt={0.5} f={(d) => { const q = Math.max(s.a, t - d), u = c01((q - s.a) / (s.b - s.a)); return <Girando tl={q} pov={orb([0.4, 8.5, 0.6], mix(13.5, 11.5, u), mix(-0.95, -0.5, u), 0.13, 40)} />; }} />;
  const b = pulso(t, CARIMBO1, 0.3), pov = orb(BOCA0, mix(17, 15.6, s.u), 0.58, 0.42, 36, 0.02 * b * Math.sin(t * 90), 110), q = proj(pov, BOCA0), k = u01(t, CARIMBO1 - 0.1, CARIMBO1), cx = Math.max(250, q[0] - 215), cy = Math.min(1120, q[1] + 250);
  return <Girando tl={t} pov={pov} sobre={<><Carimbo x={cx} y={cy} texto="OCA" tam={150} rot={-8} k={k} bate={b} /><SetaTela a={[cx + 120, cy - 120]} b={[q[0] - 52, q[1] + 78]} k={u01(t, CARIMBO1, CARIMBO1 + 0.12)} /></>} />;
};

// ================= L02 · a mão de luva sobe o copo; a haste desce e encaixa =================
export const P02: React.FC = () => {
  const t = useT(), s = sub(2, t);
  if (s.i === 0) { const y = mix(-6.5, 0.9, SAI(s.u * 1.5)) - 0.9 * u01(s.u, 0.8, 1), z = mix(11, 0, SAI(u01(s.u, 0.22, 0.9)));
    return <Mundo t={t} pov={orb([0, 8, 3], mix(63, 58, s.u), 0.42, 0.2, 34)}><Maquina /><Haste p={[0, 20.6, 0]} comp={Y_MAQ + 0.5 - 20.6} />
      <group position={[0, y, z]}><Copo /><Sorvete fase={0} /><Colher luz={0.6} fant={0.28} /><Luva /></group></Mundo>; }
  if (s.i === 1) return <Mundo t={t} pov={orb([0, 17.6, 0], mix(22.5, 20.5, s.u), -0.45, -0.1, 36)}><Conj haste={mix(20.6, 18.3, s.u)} /></Mundo>;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, BOCA + 0.45, 0], mix(7.8, 6.8, s.u), 0.42, 0.38, 36)}><Conj haste={mix(BOCA + 1.15, BOCA + 0.3, SAI(s.u))} luz={0.9} /><Luz p={[0, mix(BOCA + 1.15, BOCA + 0.3, SAI(s.u)), 0.2]} s={1.2} a={0.7 * pulso(t, M.haste2 + 0.1, 0.35)} c="#FFFFFF" soma /></Mundo>;
  const k = Math.min(1.08, mola(t, CLIQUE2, 0.3)), b = pulso(t, CLIQUE2, 0.3);
  return <Mundo t={t} pov={orb([0, BOCA - 0.2, 0], mix(15.5, 13.8, s.u), -0.32, 0.26, 36, 0.02 * b * Math.sin(t * 90))}><Conj haste={mix(BOCA + 0.3 - 0.15 * s.u, BOCA - 1.2, k)} luz={0.7 - 0.3 * c01(k)} /></Mundo>;
};

// ================= L03 · a haste entra no cabo oco, como uma chave na fechadura =================
export const P03: React.FC = () => {
  const t = useT(), s = sub(3, t);
  if (s.i === 0) return <Mundo t={t} pov={orb([0, 14.3, 0], mix(13.4, 12.2, s.u), 0.15 + 0.22 * s.u, 0.1, 36)}><Conj haste={mix(BOCA - 1.2, DENTRO, SAI(s.u * 1.15))} parede={0.3} luz={0.3} /></Mundo>;
  if (s.i === 1) { const k = Math.min(1.1, mola(t, s.a + 0.18, 0.28)); return <Mundo t={t} pov={orb([0, BOCA + 0.25, 0], mix(7, 6.3, s.u), -0.5, 0.3, 36)}><Conj haste={DENTRO + 0.45 * (1 - k)} parede={0.34} luz={0.3} /><Luz p={[0, BOCA + 0.2, 0.7]} s={2.2} a={0.5 * pulso(t, s.a + 0.18, 0.3)} c="#FFFFFF" soma /></Mundo>; }
  if (s.i === 2) return <Mundo t={t} pov={orb([4.2, 14.4, 0], mix(37, 35, s.u), 0.12, 0.15, 34, 0, 70, 0)}><Conj haste={DENTRO} parede={0.34} luz={0.3} /><ChaveFechadura p={[7.6, 14.3, 0.8]} s={0.9} k={SAI(u01(t, s.a, CHAVE3))} vira={SAI(u01(t, CHAVE3 + 0.12, CHAVE3 + 0.42))} /></Mundo>;
  if (s.i === 3) { const b = pulso(t, TRAVA3, 0.28); return <Mundo t={t} amb={0.62 - 0.3 * b} pov={orb([0, BOCA - 0.7, 0], mix(9.2, 8.5, s.u), 0.78, 0.2, 36, 0.015 * b * Math.sin(t * 90))}><Conj haste={DENTRO + 0.14 * b} parede={0.34} luz={0.3} /></Mundo>; }
  return <Mundo t={t} pov={orb([0, 15.3, 0], 24, mix(-0.8, 0.77, s.u), 0.3, 34)}><Conj haste={DENTRO} parede={0.36} luz={0.3} /></Mundo>;
};

// ================= L04 · a máquina gira e você gira junto =================
export const P04: React.FC = () => {
  const t = useT(), s = sub(4, t), e = est4(t);
  if (s.i === 0) return <Borrao n={4} f={(d) => { const q = Math.max(s.a, t - d), u = c01((q - s.a) / (s.b - s.a)); return <Mundo t={q} pov={orb([0, 12, 0], mix(36, 33, u), 0.3, 0.3, 34)}><Conj {...est4(q)} haste={DENTRO} luz={0.3} /></Mundo>; }} />;
  if (s.i === 1) return <Mundo t={t} pov={orb([0, 8, 0], mix(27, 25, s.u), 0.3 + 0.3 * s.u, 1.12, 34)}><Conj {...e} haste={DENTRO} luz={0.3} maq={false} /></Mundo>;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, 4.8, 0], mix(21.5, 19.8, s.u), -0.2, 0.06, 34)}><Conj {...e} op={0.42} haste={DENTRO} luz={0.3} /></Mundo>;
  if (s.i === 3) return <Mundo t={t} pov={orb([1.0, 8.0, 1.0], mix(9.4, 8.2, s.u), 0.5, 0.78, 38)}><Conj {...e} haste={DENTRO} luz={0.3} maq={false} />{[0, Math.PI].map((a) => <FitaCalda key={a} c={[0, YS - 0.02, 0]} r0={3.3} r1={0.75} a0={a + e.red * 0.9} voltas={0.62} n={30} g={0.3} />)}</Mundo>;
  return <Mundo t={t} pov={orb([0, 11, 0], mix(33.5, 31.5, s.u), 0.35, 0.42, 34)}><Conj {...e} haste={DENTRO} luz={0.3} /><SetaGiro y={11.8} r={2.9} a={e.gi * 0.45} s={Math.min(1.12, mola(t, s.a + 0.03, 0.35))} /></Mundo>;
};

// ================= L05 · o formato achatado empurra a cobertura para dentro =================
export const P05: React.FC = () => {
  const t = useT(), s = sub(5, t), e = est4(t), lento = (k: number) => ({ ...e, gi: giro4(s.a) + k * s.tl, red: 0.5 * giro4(s.a) + 0.5 * k * s.tl });
  if (s.i === 0) return <Mundo t={t} pov={orb([0, 3.4, 0], mix(12.2, 11, s.u), 0.3, 0.1, 36)}><Conj {...lento(3.2)} op={0.3} haste={DENTRO} luz={0.3} /></Mundo>;
  if (s.i === 1) return <Mundo t={t} pov={orb([0, 5.2, 0], mix(20.5, 18.8, s.u), -0.35, 0.22, 34)}><Conj {...e} op={0.36} haste={DENTRO} luz={0.3} /></Mundo>;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, 8, 0], mix(26.5, 24.6, s.u), -0.2 - 0.25 * s.u, 1.15, 34)}><Conj {...e} haste={DENTRO} luz={0.3} maq={false} /></Mundo>;
  if (s.i === 3) { const q = lento(2.6); return <Mundo t={t} pov={orb([0.3, 3.5, 0], mix(8.8, 7.5, SAI(s.u * 2)), 0.2, 0.2, 38)}><Conj {...q} op={0.28} haste={DENTRO} luz={0.3} />{[0, Math.PI].map((a) => <FitaCalda key={a} c={[0, Y0 + 2.1, 0]} r0={1.75} r1={0.5} a0={a + q.gi + 0.35} voltas={0.13} n={14} g={0.34} />)}{[0, Math.PI].map((a) => <FitaCalda key={a + 9} c={[0, Y0 + 1.1, 0]} r0={1.6} r1={0.7} a0={a + q.gi + 0.5} voltas={0.1} n={9} g={0.26} />)}</Mundo>; }
  return <Mundo t={t} pov={orb([0, 5.6, 0], mix(66, 63, s.u), 0, 0.42, 34)} sobre={<Divisor />}>
    <group position={[-4.6, 0, 0]}><Prato r={4.3} /><Copo /><Sorvete fase={0} /><Colher luz={0.5} fant={0.28} /></group>
    <group position={[4.6, 0, 0]}><Prato r={4.3} /><Copo /><Sorvete red={e.red} {...MIX} /><Colher giro={e.gi} luz={0.3} fant={0.28} /><Haste p={[0, DENTRO, 0]} giro={e.gi} comp={26} /></group>
  </Mundo>;
};

// ================= L06 · você é o batedor =================
export const P06: React.FC = () => {
  const t = useT(), s = sub(6, t), gi = giro4(t), g = { gi, red: 0.5 * gi, ...MIX };
  if (s.i === 0) { const b = pulso(t, CARIMBO6, 0.3); return <Mundo t={t} pov={orb([0, 10.5, 0], mix(38, 36, s.u), -0.3, 0.35, 34, 0.02 * b * Math.sin(t * 90))} sobre={<Carimbo x={500} y={900} texto="BATEDOR" tam={138} rot={-7} k={u01(t, CARIMBO6 - 0.1, CARIMBO6)} bate={b} />}><Conj {...g} haste={DENTRO} luz={0.3} /></Mundo>; }
  const k = SAI(u01(t, s.a, ENCAIXA6)), b = pulso(t, ENCAIXA6, 0.35);
  return <Mundo t={t} pov={orb([0, 9.2, 0], mix(34.5, 32.5, s.u), 0.35, 0.25, 34)}><Conj {...g} op={0.5} haste={DENTRO} luz={0.3} />
    <BatedorVidro p={[mix(6.5, 0, k), Y0 + mix(2.2, 0, k), mix(2.5, 0, k)]} r={[0, gi * 0.3, mix(-0.5, 0, k)]} s={1 + 0.08 * b} a={0.8} /><Luz p={[0, 6, 1]} s={9} a={0.4 * b} c="#FFFFFF" soma /></Mundo>;
};

// ================= L07 · sem você: um batedor fixo, e alguém lavaria ele a cada sorvete =================
export const P07: React.FC = () => {
  const t = useT(), s = sub(7, t), bat = (y: number, giro: number, sujo = 0) => <BatedorFixo p={[0, y, 0]} giro={giro} comp={Math.max(0.5, Y_MAQ - y - 3.2)} sujo={sujo} t={t} />;
  const cena = (pov: Pov, filhos: React.ReactNode, c: { fase?: number; vort?: number; red?: number; mist?: number; op?: number } = {}, sobre?: React.ReactNode) => <Mundo t={t} pov={pov} sobre={sobre}><Maquina /><Copo /><Sorvete fase={c.fase ?? 0} vort={c.vort ?? 0} red={c.red ?? 0} mist={c.mist ?? 0} op={c.op ?? 0.95} />{filhos}</Mundo>;
  if (s.i === 0) return cena(orb([0, 12, 0], mix(51, 47.5, s.u), 0.4, 0.22, 34), bat(11.6, 0.4 + 0.5 * s.tl));
  if (s.i === 1) { const k = SAI(s.u * 1.7), gi = 9 * Math.max(0, s.tl - 0.3) ** 1.5 * 2; return cena(orb([0, 7.4, 0], mix(34, 31, s.u), -0.25, 0.2, 34), bat(mix(11.6, 1.7, k), 0.6 + gi), { fase: c01(s.u * 1.3 - 0.3), vort: 0.7 * c01(s.u * 1.5 - 0.4), red: 0.5 * gi, op: 0.6, mist: 0.3 * s.u }); }
  if (s.i === 2) return cena(orb([0, 12.9, 0], mix(14.6, 13.4, s.u), 0.5, 0.1, 36), bat(11.2, 1.0 + 0.25 * s.tl, 1), { fase: 1.6, mist: 0.6 });
  const JA: Vec3 = [-7.6, 15.4, 1.2], JB: Vec3 = [0, 13.2, 0.4];
  if (s.i === 3) return cena(orb([-1.6, 13.2, 0], mix(23, 21.3, s.u), 0.15, 0.12, 34), <>{bat(11.2, 1.2 + 0.6 * s.tl, 1 - 0.9 * u01(s.u, 0.25, 0.95))}<Jato a={JA} b={JB} k={c01(s.u * 5)} t={t} /></>, { fase: 1.6, mist: 0.6 });
  const pilha = (n0: number, ts: number[]) => { const n = n0 + ts.filter((x) => t >= x).length, ult = ts.filter((x) => t >= x).pop(); return <PilhaCopos p={[-8.6, 0, 3.4]} n={n} pop={ult === undefined ? 1 : mola(t, ult, 0.3)} />; };
  if (s.i === 4) { const q = u01(s.u, 0.08, 0.5), sobe = u01(s.u, 0.55, 0.9), y = mix(mix(11.2, 1.7, SAI(q)), 11.2, SAI(sobe)); return cena(orb([-2.6, 8.6, 0], mix(53, 50, s.u), 0.2, 0.25, 34), <>{bat(y, 1 + 14 * s.tl, sobe > 0.05 ? 1 : 0.1)}{pilha(2, FILA7.slice(0, 2))}</>, { fase: c01(q * 1.5) * 1.4, vort: 0.6 * q * (1 - sobe), red: 3 * s.tl, op: 0.7 }); }
  if (s.i === 5) { const ci = t >= CICLOS7[1] ? 1 : 0, q = c01((t - CICLOS7[ci]) / 0.42), lava = q < 0.55, sujo = t < CICLOS7[0] ? 1 : lava ? 1 - q / 0.55 : SAI((q - 0.55) / 0.3);
    return cena(orb([-2.2, 11.6, 0], mix(40, 38, s.u), -0.12, 0.16, 34), <>{bat(11.2, 1 + 2 * s.tl, sujo)}<Jato a={JA} b={JB} k={t >= CICLOS7[0] && lava ? 1 : 0} t={t} />{pilha(4, FILA7.slice(2))}</>, { fase: 1.5, mist: 0.5 }); }
  const b = pulso(t, CARIMBO7, 0.3), gi = W * s.tl;
  return <Mundo t={t} pov={orb([0, 10, 0], mix(36, 34.4, s.u), 0.3, 0.38, 34, 0.02 * b * Math.sin(t * 90))} sobre={<Carimbo x={500} y={900} texto="SEM LAVAR" tam={122} rot={-6} k={u01(t, CARIMBO7 - 0.1, CARIMBO7)} bate={b} />}><Conj gi={gi} red={0.5 * gi} {...MIX} haste={DENTRO} luz={0.3} /></Mundo>;
};

// ================= L08 · a máquina solta você; a colher de mexer vira a colher de comer =================
const SERV = { fase: 2, mist: 1, afunda: 1, vort: 0.25, red: 1.3 };
export const P08: React.FC = () => {
  const t = useT(), s = sub(8, t);
  if (s.i === 0) { const k = SAI(u01(t, SOLTA8, SOLTA8 + 0.32)), b = pulso(t, SOLTA8, 0.25); return <Mundo t={t} pov={orb([0, BOCA + 0.7, 0], mix(11.4, 10.2, s.u), 0.4, 0.2, 36, 0.012 * b * Math.sin(t * 90))}><Conj gi={0.7} {...SERV} haste={DENTRO + 6.5 * k} luz={0.3 + 0.5 * k} /></Mundo>; }
  if (s.i === 1) { const k = SAI(s.u * 1.1), r: Vec3 = [0.18 * k, 0, -0.38 * k], p: Vec3 = [-0.4 * k, Y0 + 9.5 * k, 0.4 * k]; return <Mundo t={t} pov={orb([0.6, 12.5, 0], mix(31, 28.5, s.u), -0.3, 0.2, 34)}><Maquina /><Copo /><Sorvete {...SERV} /><Haste p={[0, 20.8, 0]} comp={Y_MAQ + 0.5 - 20.8} />
      <Colher p={p} r={r} giro={0.7} luz={0.8} suja={0.75} /><Pingos de={[p[0], p[1] + 0.2, p[2]]} t={t * 0.7} k={c01(k * 3)} /></Mundo>; }
  if (s.i === 2) { const psi = mix(Math.PI * 0.55, -Math.PI * 0.42, SAI(s.u * 1.1)), r: Vec3 = [0, psi, -1.12], c: Vec3 = [0, 13, 0]; return <Mundo t={t} pov={orb([0, 12.6, 0], mix(25, 22.6, s.u), 0.2, 0.25, 34)}><Prato /><Copo /><Sorvete {...SERV} /><Colher p={noEixo(c, r, -LT * 0.55)} r={r} giro={0.3} luz={1} /></Mundo>; }
  if (s.i === 3) { const r: Vec3 = [0.2, 0, 0.22]; return <Mundo t={t} pov={orb([0, 12.6, 0], mix(27, 25.2, s.u), -0.15, 0.15, 34)}><Prato /><Copo /><Sorvete {...SERV} /><Colher p={noEixo([-3.7, 12.5, 0], r, -LT / 2)} r={r} giro={0.5} luz={0.9} />
      <Cartao p={[0.55, 13.2, 1.2]} r={[0, -0.12, 0.03]} s={0.86} vira={SAI(u01(t, VIRA8, VIRA8 + 0.32))} /></Mundo>; }
  const RC: Vec3 = [0.42, 0, -0.98];
  if (s.i === 4) { const d = Math.sin(Math.PI * c01(s.u / 0.9)) ** 0.8, p: Vec3 = [mix(-2.6, -0.9, d), mix(11.6, 6.6, d), mix(1.6, 0.9, d)], cheio = s.u > 0.45 ? 1 : 0; return <Mundo t={t} pov={orb([0.6, 9.6, 0], mix(27.5, 25.4, s.u), 0.25, 0.4, 34)}><Prato /><Copo /><Sorvete {...SERV} /><Colher p={p} r={RC} giro={0.2} luz={0.8} porcao={cheio} /></Mundo>; }
  const p: Vec3 = [-1.2, 11.4 + 0.25 * Math.sin(s.tl * 3), 1.4], ce = noEixo(p, RC, LH * 0.5), b = pulso(t, s.a + 0.12, 0.5);
  return <Mundo t={t} pov={orb([ce[0], ce[1] + 0.2, ce[2] + 0.4], mix(10.2, 9.1, s.u), 0.12 + 0.2 * s.u, 0.3, 36)}><Prato /><Copo /><Sorvete {...SERV} /><Colher p={p} r={RC} giro={0.2} luz={0.8} porcao={1} /><Luz p={[ce[0] + 0.4, ce[1] + 0.9, ce[2] + 1.6]} s={2.4} a={0.25 + 0.6 * b} c="#FFFFFF" soma /></Mundo>;
};

// ================= L09 · revelação: o cabo é oco porque é por ali que a máquina te pega =================
export const P09: React.FC = () => {
  const t = useT(), s = sub(9, t), soco = (em: number, f = 0.12) => 1 - f * pulso(t, em, 0.4);
  if (s.i === 0) { const k = SAI(u01(t, HIT, HIT + 0.36)), ci = u01(t, HIT + 0.14, HIT + 0.5); return <Mundo t={t} pov={orb([0, 14.2, 0], mix(19, 17.2, s.u) * soco(HIT), 0.3, 0.12, 34, 0.02 * pulso(t, HIT, 0.3) * Math.sin(t * 80))}><Conj fase={0} haste={mix(BOCA + 2.6, DENTRO, k)} parede={0.3} luz={0.4 * (1 - ci)} ciano={ci} pulso={u01(t, HIT + 0.12, HIT + 0.55)} /></Mundo>; }
  if (s.i === 1) return <Mundo t={t} pov={orb([0, BOCA, 0], mix(7.6, 6.7, s.u), -0.45, 0.42, 38)}><Conj fase={0} haste={mix(BOCA + 0.7, BOCA - 2.2, SAI(s.u))} parede={0.32} luz={0} ciano={1} /></Mundo>;
  if (s.i === 2) return <Mundo t={t} pov={orb([0, 11.4, 0], mix(21.5, 20, s.u), 0.5, 0.15, 34)}><Conj fase={0} haste={DENTRO} parede={0.32} luz={0} ciano={0.75} pulso={c01(s.u * 1.15)} /></Mundo>;
  return <Mundo t={t} pov={orb([0, 9.6, 0], mix(27, 41, SAI(s.u * 2.6)) * soco(HIT2, 0.08), -0.25, 0.25, 34, 0.015 * pulso(t, HIT2, 0.3) * Math.sin(t * 80))}><Conj fase={0} op={0.6} haste={DENTRO} parede={0.3} luz={0} ciano={1} pulso={u01(t, HIT2 + 0.04, HIT2 + 0.42)} /></Mundo>;
};

// ================= L10 · não é defeito nem enfeite: é o encaixe =================
export const P10: React.FC = () => {
  const t = useT(), s = sub(10, t);
  if (s.i === 0) { const b = pulso(t, CAR_DEF, 0.3); return <Mundo t={t} pov={orb([0, BOCA - 1, 0], mix(12.4, 11.4, s.u), 0.45, 0.42, 36, 0.015 * b * Math.sin(t * 90))} sobre={<><Carimbo x={500} y={930} texto="DEFEITO" tam={132} rot={-6} k={u01(t, CAR_DEF - 0.1, CAR_DEF)} bate={b} /><Risco x={500} y={930} w={640} k={u01(t, RISCO_DEF, RISCO_DEF + 0.1)} /></>}><Conj fase={0} luz={1} /></Mundo>; }
  if (s.i === 1) { const b = pulso(t, CAR_ENF, 0.3); return <Mundo t={t} pov={orb([0, BOCA - 2.6, 0], mix(13.4, 12.4, s.u), -0.5, 0.2, 36, 0.015 * b * Math.sin(t * 90))} sobre={<><Carimbo x={500} y={930} texto="ENFEITE" tam={132} rot={5} k={u01(t, CAR_ENF - 0.1, CAR_ENF)} bate={b} /><Risco x={500} y={930} w={640} k={u01(t, RISCO_ENF, RISCO_ENF + 0.1)} rot={-7} /></>}><Conj fase={0} luz={1} /></Mundo>; }
  if (s.i === 2) { const b = pulso(t, CAR_ENC, 0.3), k = SAI(u01(t, s.a, s.a + 0.3)); return <Mundo t={t} pov={orb([0, BOCA - 0.4, 0], mix(14.5, 13.2, s.u), 0.2, 0.3, 36, 0.02 * b * Math.sin(t * 90))} sobre={<Carimbo x={500} y={930} texto="ENCAIXE" tam={156} rot={-5} k={u01(t, CAR_ENC - 0.1, CAR_ENC)} bate={b} ciano />}><Conj fase={0} haste={mix(BOCA + 2.4, DENTRO, k)} parede={0.32} luz={0.4 * (1 - k)} ciano={k} /></Mundo>; }
  const junta = JUNTA10, gap = t < junta ? 5.2 * SAI(u01(t, s.a + 0.03, s.a + 0.24)) * (1 - SAI(u01(t, junta - 0.2, junta))) : 0.3 * pulso(t, junta, 0.2), ci = t < junta ? 0.15 : 1;
  return <Mundo t={t} pov={orb([0, 15.6, 0], mix(27.5, 25.6, s.u), 0.35, 0.18, 34)}><Conj fase={0} haste={DENTRO + gap} parede={0.32} luz={0.5 * (1 - ci)} ciano={ci} pulso={u01(t, junta, junta + 0.4)} /></Mundo>;
};

// ================= L11 · loop: outro copo, outra colher oca já girando =================
export const P11: React.FC = () => {
  const t = useT(), s = sub(11, t), tl = t - TL;
  if (s.i === 0) return <Borrao n={4} f={(d) => { const q = Math.max(s.a, t - d) - TL; return <Girando tl={q} pov={orb([0.6, 10.5, 0.8], 50 + 4 * (q + TL - s.a), 0.3, 0.6, 34)} />; }} />;
  if (s.i === 1) return <Borrao n={4} f={(d) => { const q = Math.max(s.a, t - d), u = c01((q - s.a) / (s.b - s.a)); return <Girando tl={q - TL} pov={orb(BOCA0, mix(24, 13, SAI(u)), 0.42, 0.52, 36, 0, 110)} />; }} />;
  return <Zero tl={tl} />;
};

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11 };

// ================= capas =================
/** capa 1 (principal): o frame 0 */
export const CenaCapa1: React.FC = () => <Zero tl={0} />;
/** capa 2: close da haste ciano entrando na boca do cabo oco, o túnel acendendo em ciano */
export const CenaCapa2: React.FC = () => <Mundo t={2} pov={orb([0, BOCA - 0.6, 0], 10.5, -0.42, 0.4, 38, 0, -190)}><Conj fase={0} haste={BOCA - 1.5} parede={0.32} luz={0} ciano={1} pulso={0.45} /></Mundo>;
/** capa 3: a colher girando no copo com a silhueta do batedor de vidro por cima, a calda se misturando */
export const CenaCapa3: React.FC = () => <Mundo t={3} pov={orb([0, 8.6, 0], 36, 0.35, 0.34, 34, 0, -175)}><Conj gi={0.9} red={0.6} vort={0.85} fase={1.45} mist={0.75} afunda={0.6} op={0.55} haste={DENTRO} luz={0.3} maq={false} /><BatedorVidro p={[0, Y0, 0]} r={[0, 0.5, 0]} a={0.9} /></Mundo>;
void CIANO_L;
