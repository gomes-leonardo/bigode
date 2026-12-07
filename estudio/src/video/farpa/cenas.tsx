// Cenas do Short "farpa": 17 planos (um por fala) e 61 sub-cortes. A câmera fica sempre dentro (ou rente) do corte de
// vidro da ponta do dedo; a MESMA farpa marrom, a mesma luz quente de cima, o mesmo fundo escuro-quente com fumaça fina.
// Todos os tempos vêm de ./tempo (voice.json). Sem rosto, sem mão inteira, sem pinça, sem número na tela, sem CTA.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { Seg, mat, type Pov } from "../mosca/base";
import { c01, hash, mix, mola, pulso, useT } from "../papel/base";
import { l3, olha, proj } from "../cachorro/geo";
import { Etq, SAI, sm, u01 } from "../pulmoes/base";
import { CenaC, Fumaca } from "../chiclete/pecas";
import { Luz, Poeira } from "../pontos/pecas";
import { Bloco, Braco, C0, CORAL, Capilares, Celulas, Divisao, Elasticas, Epiderme, type Est, Farpa, Gordura, Gotas, Jorros, LF, Labios, MarPus, Onda, PB, PontaDedo, Pus, RF, S0, Seta, Sujeira, TH, Trilha, UX, UY, VO, Vaso, XE, XF, cF, vasoEm, xCol, yJ, yPonta } from "./pecas";
import { BATE2, BATE_PELE, BATE_PUS, BATIDAS8, CARIMBO10, CARIMBO14, CARIMBO2, DEGRAU1, DEGRAU16, DEGRAUS9, DIVIDE12, DOMINO12, ENTRA2, FILA3, FPS, GOTAS4, HIT, INFLA5, JUNTA5, MORRE6, ONDAS2, PASSA8, PL, PULSOS7, PUNCH4, PUNCH5, PUNCH7B, PUNCH7D, PUNCH8, PUNCH8B, S, V3, SAIDA3, SALTO16, SETAS7, SETA_PELE, SETA_PUS, SOLTA13, SUBN, TL, TOCA9, TOQUE3, VEJA1, X4, type IdPlano } from "./tempo";

const PI = Math.PI;
const sub = (n: number, t: number) => { let i = 0; for (let k = 0; k < SUBN[n - 1]; k++) if (t >= S(n, k)) i = k; const a = S(n, i), b = S(n, i + 1); return { i, a, b, tl: t - a, u: c01((t - a) / (b - a)) }; };
/** câmera em órbita: olha para `alvo` a `dist`, girada `yaw` (0 = de frente para o corte, + = pela direita) e erguida `el`; o alvo cai em (540 − dx, 960 − dy) px */
const orb = (alvo: Vec3, dist: number, yaw: number, el: number, fov = 34, rol = 0, dy = 70, dx = 40): Pov => {
  const f: Vec3 = [-Math.sin(yaw) * Math.cos(el), -Math.sin(el), -Math.cos(yaw) * Math.cos(el)], r: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], u: Vec3 = [-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el)];
  const k = (2 * dist * Math.tan((fov * PI) / 360)) / 1920, a: Vec3 = [alvo[0] + r[0] * dx * k - u[0] * dy * k, alvo[1] + r[1] * dx * k - u[1] * dy * k, alvo[2] + r[2] * dx * k - u[2] * dy * k];
  return olha([a[0] - f[0] * dist, a[1] - f[1] * dist, a[2] - f[2] * dist], a, fov, rol);
};
/** câmera no corte: alvo (x, y) no plano do corte; ≈ 3140/dist px por unidade; o alvo cai em (500, 960 − dy) */
const cam = (x: number, y: number, dist: number, yaw = 0.16, el = 0.09, dy = 190, rol = 0): Pov => orb([x, y, 0], dist, yaw, el, 34, rol, dy, 40);
/** troca seca de enquadramento dentro do sub-plano (re-edição v3): antes de `em` vale a, depois b */
const pz = (t: number, em: number, a: Pov, b: Pov): Pov => (t < em ? a : b);

// ---------- 2D por cima ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", textAlign: "center" };
/** carimbo seco (sépia-escuro sobre creme); cai de 2,3× para 1×. `coral` = carimbo de alerta (só L02 e L14) */
const Carimbo: React.FC<{ x: number; y: number; texto: string; tam: number; rot: number; k: number; bate?: number; coral?: boolean }> = ({ x, y, texto, tam, rot, k, bate = 0, coral = false }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, color: coral ? CORAL : N.tinta, padding: `${Math.round(tam * 0.14)}px ${Math.round(tam * 0.3)}px`, border: `${Math.round(tam * 0.085)}px solid ${coral ? CORAL : N.tinta}`, borderRadius: Math.round(tam * 0.12), backgroundColor: coral ? "rgba(34,20,14,0.93)" : "rgba(249,242,224,0.93)", transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${mix(2.3, 1, c01(k)) * (1 + 0.1 * bate)})`, opacity: c01(k * 4), boxShadow: "0 8px 0 rgba(20,12,6,0.45)", letterSpacing: "0.02em" }}>{texto}</div>
);
/** X seco (duas barras): sépia nos bloqueios da L08, coral no X da L04 */
const Xis: React.FC<{ x: number; y: number; tam: number; k: number; cor?: string; bate?: number }> = ({ x, y, tam, k, cor = N.tinta, bate = 0 }) => k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `scale(${mix(2.2, 1, c01(k)) * (1 + 0.12 * bate)})`, opacity: c01(k * 4) }}>
    {[45, -45].map((r) => <div key={r} style={{ position: "absolute", left: -tam / 2, top: -tam * 0.1, width: tam, height: tam * 0.2, borderRadius: tam * 0.06, backgroundColor: cor, boxShadow: `0 0 0 ${Math.max(4, Math.round(tam * 0.035))}px ${N.papelL}, 0 6px 0 ${Math.round(tam * 0.035)}px rgba(20,12,6,0.4)`, transform: `rotate(${r}deg)` }} />)}
  </div>
);

// ---------- o mundo: fundo escuro-quente, fumaça fina atrás do bloco de pele, partículas ----------
const Mundo: React.FC<{ t: number; pov: Pov; amb?: number; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ t, pov, amb = 0.66, sobre, children }) => (
  <CenaC t={t} pov={pov} area={16} alvo={[0, -3, 0]} amb={amb} dir={1.02} sobre={sobre}>
    <Fumaca t={t} c={[0, -2, -34]} raio={40} n={14} s={1.5} /><Poeira t={t} n={70} c={[0, -1.5, 2.5]} raio={11} />
    {children}
  </CenaC>
);
const MundoD: React.FC<{ t: number; pov: Pov; amb?: number; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ t, pov, amb = 0.66, sobre, children }) => (
  <CenaC t={t} pov={pov} area={26} alvo={[0, -4, 0]} amb={amb} dir={1.02} sobre={sobre}>
    <Fumaca t={t} c={[0, -4, -44]} raio={48} n={14} s={1.8} /><Poeira t={t} n={70} c={[0, -3, 4]} raio={18} />
    {children}
  </CenaC>
);
/** a ponta do dedo inteira em corte: ≈ 143 px por unidade, a pele de cima em y ≈ 715 */
const povDedo = (k = 0) => orb([2.2, -1.2, 0], 22 - 1.2 * k, 0.4, 0.26, 34, 0, 30, 40);

// ---------- pontos de referência ----------
/** ponto junto da farpa FUNDA: `d` ao longo do eixo a partir do centro dela, `lado` para a direita */
const fund = (d: number, lado = 0, z = 0.3, s = -S0): Vec3 => { const c = cF(s); return [c[0] + d * UX + lado * UY, c[1] + d * UY - lado * UX, z]; };
/** ponto a partir do centro da bolinha, ao longo do eixo da farpa */
const eixoPB = (d: number, lado = 0, z = 0.45, c: Vec3 = PB): Vec3 => [c[0] + d * UX + lado * UY, c[1] + d * UY - lado * UX, z];
/** a célula (x, y) cai no miolo da farpa de centro `c`? (as outras ficam, cortadas pela madeira) */
const perto = (c: Vec3, x: number, y: number, esc = 1, folga = 0) => { const dx = x - c[0], dy = y - c[1], d = dx * UX + dy * UY, tt = d / (LF * esc) + 0.5; return tt > -0.01 && tt < 1.02 && Math.abs(dx * UY - dy * UX - 0.13 * esc) < 0.8 * RF * esc * Math.min(1, (Math.max(0, 1 - tt) / 0.3) ** 0.7) + folga; };

// ---------- as células brancas: saem do vaso em fila e rolam até a farpa ----------
const NCEL = 22, RC = 0.2;
const CEL_A = fund(0.6, -0.85, 0.32);
const slot = (i: number): Vec3 => { if (i === 0) return CEL_A; const l = i % 2 ? -1 : 1; let d = (hash(i, 201) - 0.5) * 4.4; if (l < 0 && d > -0.2 && d < 1.4) d -= 1.7; return fund(d, l * (0.62 + 0.3 * hash(i, 202)), 0.28 + 0.12 * hash(i, 203)); };
const celPos = (i: number, t: number): Vec3 => {
  const q = t - (SAIDA3 + i * FILA3);
  if (q < 0) { const p = vasoEm(c01(0.93 + q * 0.3)); return [p[0], p[1] + 0.14 * Math.sin(i * 2.4), 0.05 + 0.12 * Math.cos(i * 1.7)]; }
  const u = c01(q / 1.4), sl = slot(i);
  if (u < 0.14) { const k = u / 0.14; return [VO[0] + 0.1 * k, mix(VO[1] - 0.45, VO[1] + 0.3, k), mix(0.05, 0.3, k)]; }
  const k = sm(0, 1, (u - 0.14) / 0.86);
  return [mix(VO[0] + 0.1, sl[0], k), mix(VO[1] + 0.3, sl[1], k) + 0.5 * Math.sin(PI * k) * (hash(i, 205) - 0.35) + 0.05 * Math.abs(Math.sin(q * 9 + i)) * (1 - k), mix(0.3, sl[2], k)];
};
const fCel = (pos: (i: number) => Vec3, t: number, esc: (i: number) => number = () => 1) => (i: number, o: THREE.Object3D) => { const p = pos(i); o.position.set(p[0], p[1], p[2]); o.rotation.set(t * 1.3 + i, i * 1.7, t * 0.9); o.scale.setScalar(RC * esc(i)); };
/** o anel em volta da bolinha (13 por fora, 9 por dentro) */
const anel5 = (i: number, R: number, t: number): Vec3 => { const ext = i < 13, n = ext ? 13 : 9, a = ((ext ? i : i - 13) / n) * 6.2832 + (ext ? 0.2 : 0.55) + 0.05 * Math.sin(t * 2 + i), r = ext ? Math.max(0.92, R + 0.2) : 0.5; return [PB[0] + Math.cos(a) * r, PB[1] + Math.sin(a) * r, ext ? 0.34 : 0.5]; };
const anelV = (i: number, n: number, R: number, t: number, c: Vec3 = PB): Vec3 => { const a = (i / n) * 6.2832 + 0.4 + 0.22 * Math.sin(t * 0.7 + i * 1.3); return [c[0] + Math.cos(a) * (R + 0.19), c[1] + Math.sin(a) * (R + 0.19), 0.36 + 0.07 * Math.sin(i * 2.1)]; };

// ---------- o bloco de pele com a farpa-herói ----------
type H = { t: number; /** deslocamento da farpa no eixo (0 = frame 0; null = sem farpa) */ s?: number | null; tom?: number; /** raio da bolinha de pus */ pus?: number; pb?: Vec3; mortas?: number; coral?: number; fase?: number; novo?: number; flocos?: number; brilho?: number; calombo?: number; tenda?: number; furo?: number; domino?: [number, number] | null; /** células vivas em volta da bolinha */ vivas?: number; /** fantasma da posição antiga */ fant?: number | null; tampa2?: (x: number, y: number) => boolean; children?: React.ReactNode };
const Heroi: React.FC<H> = ({ t, s = 0, tom = 1, pus = 0, pb = PB, mortas = 1, coral = 0, fase = 0.3, novo = 0, flocos = 0, brilho = 0, calombo, tenda, furo, domino = null, vivas = 0, fant = null, tampa2, children }) => {
  const tipY = s === null ? -9 : yPonta(s), cf = s === null ? null : cF(s);
  const e: Est = { tenda: tenda ?? 0.4 * c01((tipY + 1.5) / 1.5), calombo: calombo ?? 0.2 * pus, aperto: pus, pb };
  return (<>
    <Bloco e={e} brilho={brilho} />
    <Epiderme e={e} fase={fase} novo={novo} flocos={flocos} t={t} domino={domino} tampa={(x, y) => (cf ? perto(cf, x, y) : false) || (tampa2 ? tampa2(x, y) : false)} />
    {cf ? <Farpa c={cf} tom={tom} /> : null}
    {fant !== null ? <Farpa c={cF(fant)} fant /> : null}
    {cf ? <Labios e={e} k={furo ?? c01(tipY / 0.25)} /> : null}
    {pus > 0.03 ? <Pus c={pb} r={pus} t={t} mortas={mortas} coral={coral} /> : null}
    {vivas > 0 && pus > 0.03 ? <Celulas n={vivas} f={fCel((i) => anelV(i, vivas, pus, t, pb), t, () => 0.95)} /> : null}
    {children}
  </>);
};

// ---------- FRAME 0 e último plano: o macro da farpa JÁ subindo ----------
const povZero = (tl: number) => orb(C0, 17.1 * (1 - 0.04 * tl), 0.2, 0.1, 34, 0, -92, 40);
const HeroiZero: React.FC<{ tl: number }> = ({ tl }) => <Heroi t={tl} s={0.28 * tl} pus={0.8 + 0.035 * Math.sin(tl * 7) ** 2} vivas={6} />;
export const Zero: React.FC<{ tl: number }> = ({ tl }) => <Mundo t={tl} pov={povZero(tl)}><HeroiZero tl={tl} /></Mundo>;

// L01 [gancho] — o dedo expulsando a farpa
export const P01: React.FC = () => {
  const t = useT(), q = sub(1, t);
  if (q.i === 0) return <Zero tl={t} />;
  if (q.i === 1) { const k = SAI(u01(t, DEGRAU1, DEGRAU1 + 0.16));
    return <MundoD t={t} pov={povDedo(q.u)}><PontaDedo t={t} s={0.22 + 0.6 * k} pus={0.8} cal={0.3 + 0.1 * pulso(t, DEGRAU1, 0.4)} setas={0.55 + 0.45 * k - 0.25 * pulso(t, DEGRAU1 + 0.16, 0.3)} /></MundoD>; }
  if (q.i === 2) { const p = 0.5 + 0.5 * Math.sin(q.tl * 9.5 - 1.2);
    return <Mundo t={t} pov={cam(PB[0] + 0.2, PB[1] + 0.2, 10.4 - 0.6 * q.u, 0.3, 0.1, 120)}><Heroi t={t} s={0.82 + 0.06 * q.u} pus={0.84 + 0.1 * p * p} calombo={0.2 + 0.05 * p} vivas={6} /></Mundo>; }
  const k = SAI(u01(t, S(1, 3), S(1, 3) + 0.55)), kc = u01(t, VEJA1, VEJA1 + 0.1);
  return <Mundo t={t} pov={cam(1.5, 0.9, 12.6 - 1.5 * SAI(q.u * 2.2), -0.22, 0.24, 40)} sobre={<Carimbo x={500} y={1385} texto="VEJA COMO" tam={104} rot={-4} k={kc} bate={pulso(t, VEJA1, 0.25)} />}><Heroi t={t} s={0.9 + 0.32 * k} pus={0.9} furo={0.55 + 0.45 * k} tenda={0.4 + 0.12 * Math.sin(PI * k)} /></Mundo>;
};

// L02 — pro corpo, a farpa é um invasor
export const P02: React.FC = () => {
  const t = useT(), q = sub(2, t);
  if (q.i === 0) { const k = u01(t, ENTRA2, BATE2), s = mix(3.5, -S0, k * k);
    return <Mundo t={t} pov={cam(0.25, -1.4, 15.5 - 0.8 * q.u, 0.52, 0.14, 150)}><Heroi t={t} s={s} tenda={-0.42 * Math.sin(PI * k) + 0.1 * pulso(t, BATE2, 0.35)} furo={k > 0 ? 1 - u01(t, BATE2, BATE2 + 0.25) : 0} /></Mundo>; }
  if (q.i === 1) { const c = fund(0.9);
    return <Mundo t={t} pov={cam(c[0], c[1], 8.8 - 0.5 * q.u, 0.2, 0.1, 170)}><Heroi t={t} s={-S0}><Capilares k={SAI(q.u * 1.25)} t={t} /><Luz p={fund(0.3, 0, 0.4)} s={7} a={0.3 * SAI(q.u * 1.5)} c={CORAL} ordem={2} /></Heroi></Mundo>; }
  const c = fund(0.5, 0, 0.5);
  return (<Mundo t={t} pov={cam(-1.5, -3.5, 15.5 - 0.7 * q.u, 0.14, 0.09, 170)} sobre={<Carimbo x={500} y={410} texto="INVASOR" tam={150} rot={-5} k={u01(t, CARIMBO2, CARIMBO2 + 0.1)} bate={pulso(t, CARIMBO2, 0.25)} />}>
    <Heroi t={t} s={-S0}><Capilares k={1} t={t} /><Vaso t={t} abre={0} /><Luz p={fund(0.3, 0, 0.4)} s={7} a={0.3} c={CORAL} ordem={2} />
      {ONDAS2.map((o, i) => { const w = (t - o) / 0.75; return w > 0 && w < 1 ? <Onda key={i} c={c} r={0.5 + 7.5 * w} a={0.95 * (1 - w)} /> : null; })}
    </Heroi>
  </Mundo>);
};

// L03 — ele manda soldados: as células brancas do sangue
export const P03: React.FC = () => {
  const t = useT(), q = sub(3, t);
  const corpo = (bk: number) => <Heroi t={t} s={-S0}><Capilares k={1} t={t} /><Vaso t={t} abre={SAI(u01(t, PL(3), SAIDA3 + 0.12))} /><Celulas n={NCEL} f={(i, o) => { fCel((j) => celPos(j, t), t)(i, o); const w = (t - (SAIDA3 + i * FILA3)) / 1.4; if (w > 0 && w < 0.14) o.scale.set(RC * 0.72, RC * 1.35, RC * 0.72); }} /><Braco a={CEL_A} b={fund(0.6, -0.34, 0.3)} k={bk} /></Heroi>;
  if (q.i === 0) return <Mundo t={t} pov={cam(VO[0] - 0.2, VO[1] - 0.2, 5.4 - 0.4 * q.u, 0.3, 0.1, 190)}>{corpo(0)}</Mundo>;
  if (q.i === 1) { const p = celPos(0, t); return <Mundo t={t} pov={cam(p[0] + 0.35, p[1] + 0.1, 5.6, 0.72, 0.13, 190)}>{corpo(0)}</Mundo>; }
  if (q.i === 2) return <Mundo t={t} pov={cam(-1.9, -3.8, 14.8 - 0.8 * q.u, 0.13, 0.09, 180)}>{corpo(0)}</Mundo>;
  return <Mundo t={t} pov={cam(CEL_A[0] + 0.28, CEL_A[1] - 0.1, 4 - 0.3 * q.u, 0.22, 0.08, 170)}>{corpo(SAI(u01(t, S(3, 3) + 0.04, TOQUE3)))}</Mundo>;
};

// L04 — mas elas não conseguem desmanchar madeira
export const P04: React.FC = () => {
  const t = useT(), q = sub(4, t), T2 = 20;
  if (q.i === 0) { const pa = fund(0.6, -0.5, 0.32);
    const pov = t < PUNCH4 ? cam(CEL_A[0] + 0.35, CEL_A[1] - 0.1, 5 - 0.2 * q.u, -0.5, 0.16, 170) : cam(pa[0] + 0.08, pa[1] - 0.06, 2.7 - 0.1 * q.u, 0.34, 0.05, 170);
    return <Mundo t={t} pov={pov}><Heroi t={t} s={-S0}><Capilares k={1} t={t} /><Celulas n={NCEL} f={fCel((j) => celPos(j, T2), t)} /><Braco a={CEL_A} b={pa} k={1} /><Gotas a={pa} b={fund(0.6, -0.27, 0.34)} k={(i) => (t - GOTAS4[i]) / 0.17} /></Heroi></Mundo>; }
  if (q.i === 1) { const c = fund(0.35, -0.12);
    return <Mundo t={t} pov={cam(c[0], c[1], 2.8 - 0.15 * q.u, 0.25, 0.06, 150)}><Heroi t={t} s={-S0}><Celulas n={NCEL} f={fCel((j) => (j === 0 ? fund(mix(1.35, -0.55, sm(0, 1, q.u)), -0.5, 0.3) : celPos(j, T2)), t * 2.2)} /></Heroi></Mundo>; }
  const c = fund(0.4, 0), pov = cam(c[0], c[1], 11 - 0.6 * q.u, 0.16, 0.09, 150), px = proj(pov, fund(0.4, 0, 0.3));
  return <Mundo t={t} pov={pov} sobre={<Xis x={px[0]} y={px[1]} tam={360} k={u01(t, X4, X4 + 0.1)} cor={CORAL} bate={pulso(t, X4, 0.25)} />}><Heroi t={t} s={-S0}><Celulas n={NCEL} f={fCel((j) => celPos(j, T2), t)} /></Heroi></Mundo>;
};

// L05 — aí o corpo pode juntar uma bolinha de pus em volta dela
export const P05: React.FC = () => {
  const t = useT(), q = sub(5, t);
  const R = q.i === 0 ? 0 : q.i === 1 ? 0.55 * mola(t, INFLA5, 0.8) : q.i === 2 ? 0.55 + 0.25 * sm(JUNTA5, JUNTA5 + 0.6, t) : 0.8 + 0.02 * Math.sin(t * 6);
  const pos = (i: number): Vec3 => q.i === 0 ? l3(celPos(i, 20), anel5(i, 0, t), sm(0, 1, u01(t, PL(5) + 0.012 * i, S(5, 1) - 0.1 + 0.012 * i - 0.26))) : anel5(i, R, t);
  const pov = q.i === 0 ? cam(PB[0] - 0.1, PB[1] - 0.15, 9.2 - 1.2 * q.u, 0.2, 0.1, 170) : q.i === 1 ? (t < PUNCH5 ? cam(PB[0], PB[1], 6.6 - 0.4 * q.u, 0.24, 0.1, 170) : cam(PB[0], PB[1], 4.1 - 0.2 * q.u, -0.4, 0.22, 170)) : q.i === 2 ? cam(PB[0], PB[1], 9.4 - 0.5 * q.u, 0.64, 0.16, 170) : cam(PB[0], PB[1] + 0.1, 8, mix(-0.8, 0.77, sm(0, 1, q.u)), 0.14, 170);
  return (<Mundo t={t} pov={pov}><Heroi t={t} s={-S0} pus={R} mortas={0}>
    <Celulas n={NCEL} f={fCel(pos, t, (i) => (i < 13 ? 1 : 1 - c01((R - 0.2) / 0.25)))} />
    {q.i === 2 ? <Jorros k={u01(t, S(5, 2) - 0.1, JUNTA5 + 0.6)} t={t} /> : null}
  </Heroi></Mundo>);
};

// L06 — o pus é feito de células brancas que morreram na luta
const MORTE = (i: number) => hash(i, 151) < 0.64;
export const P06: React.FC = () => {
  const t = useT(), q = sub(6, t);
  if (q.i === 3) return <Mundo t={t} pov={cam(PB[0], PB[1], mix(3, 10.5, SAI(q.u * 1.7)), 0.2, 0.1, 170)}><Heroi t={t} s={-S0} pus={0.8} mortas={1} vivas={8} /></Mundo>;
  // b (re-edição v2): corte de escala para a bolinha na farpa — as células dentro dela murcham; c: o mar visto de outro ângulo
  if (q.i === 1) return <Mundo t={t} pov={cam(PB[0] + 0.15, PB[1], 4.7 - 0.5 * q.u, -0.5, 0.2, 170)}><Heroi t={t} s={-S0} pus={0.8} mortas={sm(MORRE6, MORRE6 + 0.5, t)} vivas={8} /></Mundo>;
  const morte = (i: number) => (MORTE(i) ? (t - (MORRE6 + 0.62 * hash(i, 152))) / 0.42 : 0);
  const pov = q.i === 0 ? orb([0, 0, -8], 36 - 15 * SAI(q.u * 1.3), 0.12, 0.05, 40, 0, 190) : orb([-1, 1.5, -10], 27 - 2.5 * q.u, -0.62, -0.22, 40, 0.32, 190);
  return <CenaC t={t} pov={pov} area={30} alvo={[0, 0, -8]} amb={0.9} dir={0.85}><MarPus t={t} morte={morte} fiapos={q.i === 2 ? 1 : 0} /></CenaC>;
};

// L07 — ele ocupa espaço, então a bolinha incha e aperta a pele
const rP7 = (t: number) => 0.8 + 0.1 * (mola(t, PULSOS7[0], 0.8) + mola(t, PULSOS7[1], 0.8) + mola(t, PULSOS7[2], 0.8));
const Radiais: React.FC<{ r: number; l: (i: number) => number; n?: number }> = ({ r, l, n = 8 }) => <>{Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832 + PI / n; return <Seta key={i} a={[PB[0] + Math.cos(a) * (r + 0.14), PB[1] + Math.sin(a) * (r + 0.14), 0.5]} ang={a - PI / 2} l={l(i)} />; })}</>;
export const P07: React.FC = () => {
  const t = useT(), q = sub(7, t), r = Math.min(1.12, rP7(t));
  if (q.i === 0) return <Mundo t={t} pov={cam(PB[0], PB[1] + 0.1, 7.7 - 0.5 * q.u, 0.2, 0.1, 170)}><Heroi t={t} s={-S0} pus={r} vivas={8} /></Mundo>;
  if (q.i === 1) return <Mundo t={t} pov={t < PUNCH7B ? cam(PB[0], PB[1], 10.6 - 0.5 * q.u, 0.5, 0.14, 170) : cam(PB[0] + 0.95, PB[1] + 0.95, 5.6 - 0.3 * q.u, -0.28, 0.2, 170)}><Heroi t={t} s={-S0} pus={1.1} vivas={8}><Radiais r={1.1} l={(i) => 1.05 * SAI(u01(t, SETAS7 + 0.02 * i, SETAS7 + 0.3 + 0.02 * i)) + 0.1 * Math.sin(t * 11 - i)} /></Heroi></Mundo>;
  if (q.i === 2) { const p = 0.5 + 0.5 * Math.sin(q.tl * 8 - 1.5), rr = 1.12 + 0.1 * p;
    return <Mundo t={t} pov={cam(PB[0] + 1.25, PB[1] + 0.15, 5.4 - 0.3 * q.u, -0.3, 0.1, 170)}><Heroi t={t} s={-S0} pus={rr} vivas={8}><Elasticas r={rr} k={p} lados={[0.1, PI - 0.2]} /><Radiais r={rr} l={() => 0.5 + 0.1 * p} /></Heroi></Mundo>; }
  const k = SAI(q.u * 1.4), p = 0.5 + 0.5 * Math.sin(q.tl * 8.5);
  return <MundoD t={t} pov={t < PUNCH7D ? povDedo(q.u) : orb([XF - 0.2, -0.9, 0], 12.5 - 0.6 * q.u, 0.12, 0.34, 34, 0, 150, 40)}><PontaDedo t={t} s={-S0} pus={1.15 + 0.06 * p} cal={0.22 + 0.42 * k + 0.05 * p} /></MundoD>;
};

// L08 — a pressão procura o caminho mais fácil. E o mais fácil é pra cima
const Cima: React.FC<{ l: number; r?: number }> = ({ l, r = 1.1 }) => <>{[-0.55, 0, 0.55].map((lado, i) => <Seta key={i} a={eixoPB(r + 0.18 - 0.12 * Math.abs(lado), lado, i === 1 ? 0.56 : 0.48)} ang={-TH} l={l * (i === 1 ? 1 : 0.86)} w={i === 1 ? 1.15 : 1} />)}</>;
export const P08: React.FC = () => {
  const t = useT(), q = sub(8, t), R = 1.1;
  if (q.i === 0) { const pov = cam(PB[0], PB[1] - 0.1, 15.6 - 0.6 * q.u, 0.18, 0.1, 265), DIR: [number, number, number][] = [[-1, 0, PI / 2], [1, 0, -PI / 2], [0, -1, PI]];
    return (<Mundo t={t} pov={pov} sobre={<>{DIR.map(([dx, dy], i) => { const p = proj(pov, [PB[0] + dx * (R + 0.82), PB[1] + dy * (R + 0.82), 0.5]); return <Xis key={i} x={p[0]} y={p[1]} tam={120} k={u01(t, BATIDAS8[i], BATIDAS8[i] + 0.08)} bate={pulso(t, BATIDAS8[i], 0.22)} />; })}</>}>
      <Heroi t={t} s={-S0} pus={R} vivas={8}><Elasticas r={R + 0.62} grossa lados={[PI, 0]} /><Gordura r={R - 0.25} />
        {DIR.map(([dx, dy, an], i) => <Seta key={i} a={[PB[0] + dx * (R + 0.14), PB[1] + dy * (R + 0.14), 0.5]} ang={an} l={0.66 * c01((t - PL(8)) / (BATIDAS8[i] - PL(8))) - 0.12 * pulso(t, BATIDAS8[i], 0.3)} />)}
      </Heroi>
    </Mundo>); }
  const sobe = 0.7 + 2.9 * SAI(u01(t, PASSA8 - 0.06, PASSA8 + 0.5));
  if (q.i === 1) return <Mundo t={t} pov={t < PUNCH8B ? cam(0.05, -1.75, 10.6 - 0.5 * q.u, 0.2, 0.1, 170) : cam(eixoPB(3.4)[0], eixoPB(3.4)[1], 5.4 - 0.3 * q.u, -0.32, 0.18, 190)}><Heroi t={t} s={-S0} pus={R} vivas={8}><Cima l={sobe} /></Heroi></Mundo>;
  if (q.i === 2) { const c = eixoPB(1.4 + 2.5 * sm(0, 1, q.u)); return <Mundo t={t} pov={pz(t, V3.p8c, cam(c[0], c[1], 6.6, 0.86, 0.1, 190), cam(c[0], c[1], 3.9, -0.3, 0.22, 190))}><Heroi t={t} s={-S0} pus={R} vivas={8}><Cima l={3.5 + 0.2 * Math.sin(t * 10)} /></Heroi></Mundo>; }
  const c = eixoPB(4.05), pn = pulso(t, PUNCH8, 0.3);
  return <Mundo t={t} pov={cam(c[0], c[1], 7.2 - 2 * SAI(u01(t, PUNCH8, PUNCH8 + 0.1)) - 0.3 * q.u, 0.22, 0.14, 170)}><Heroi t={t} s={-S0} pus={R}><Cima l={3.55 + 0.25 * pn + 0.12 * Math.sin(t * 10)} /></Heroi></Mundo>;
};

// L09 — pouco a pouco, a farpa sobe em direção à superfície
const TIPF: Vec3 = [cF(-S0)[0] + (LF / 2) * UX, cF(-S0)[1] + (LF / 2) * UY, 0], SAI_PELE: Vec3 = [XE + 0.04, 0.06, 0], S9 = -2.3;
export const P09: React.FC = () => {
  const t = useT(), q = sub(9, t), R = 1.05;
  if (q.i === 0) return <Mundo t={t} pov={cam(0.5, -1.15, 9.6 - 0.5 * q.u, 0.18, 0.1, 170)}><Heroi t={t} s={-S0} pus={R} vivas={8}><Trilha a={TIPF} b={SAI_PELE} k={SAI(q.u * 1.35)} /></Heroi></Mundo>;
  if (q.i === 1) { const k = DEGRAUS9.reduce((a, d) => a + SAI(u01(t, d, d + 0.14)), 0), s = -S0 + 0.2 * k, c = cF(s), b = DEGRAUS9.reduce((a, d) => Math.max(a, pulso(t, d, 0.25)), 0);
    return <Mundo t={t} pov={cam(c[0], c[1], 15.2 - 0.6 * q.u, 0.16, 0.09, 110)}><Heroi t={t} s={s} pus={R + 0.06 * b} vivas={8}><Trilha a={TIPF} b={SAI_PELE} k={1} /><Cima l={0.9 + 0.5 * b} r={R} /></Heroi></Mundo>; }
  if (q.i === 2) { const k = SAI(u01(t, TOCA9 - 0.16, TOCA9 + 0.2)), s = -2.5 + 0.2 * k;
    return <Mundo t={t} pov={cam(0.45, -1.1, 4.7 - 0.3 * q.u, 0.2, 0.14, 170)}><Heroi t={t} s={s} pus={R} tenda={0.06 + 0.3 * k + 0.05 * pulso(t, TOCA9, 0.3)} furo={0} novo={0.4 * k} /></Mundo>; }
  return <Mundo t={t} pov={cam(-0.1, -2.9, 21 - 1.2 * q.u, 0.2, 0.12, 110)}><Heroi t={t} s={S9} pus={R} vivas={8} fant={-S0} tenda={0.36}><Trilha a={TIPF} b={SAI_PELE} k={1} /></Heroi></Mundo>;
};

// L10 — mas tem uma segunda força, trabalhando por baixo
const XM = -0.3; // a coluna de pele dos macros (a ponta da farpa fica no canto de baixo)
export const P10: React.FC = () => {
  const t = useT(), q = sub(10, t);
  if (q.i === 0) { const k = SAI(q.u * 1.7); return <Mundo t={t} pov={pz(t, V3.p10a, cam(XM, mix(3.2, -1.2, k), 7 - 0.4 * q.u, 0.18, 0.12, 190, 0.2 * (1 - k)), cam(XM + 0.1, yJ(XM) + 0.1, 4.1 - 0.3 * q.u, -0.36, 0.2, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={0.3 + 0.2 * q.u} /></Mundo>; }
  if (q.i === 1) { const b = pulso(t, CARIMBO10, 0.25), p = 0.5 + 0.5 * Math.sin(q.tl * 9);
    return <Mundo t={t} pov={pz(t, V3.p10b, cam(XM, -1.5, 7.6 - 0.4 * q.u, 0.18, 0.1, 190), cam(XM - 0.25, -2.0, 4.5 - 0.2 * q.u, -0.3, 0.18, 190))} sobre={<Carimbo x={500} y={430} texto="SEGUNDA FORÇA" tam={108} rot={-4} k={u01(t, CARIMBO10, CARIMBO10 + 0.1)} bate={b} />}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={0.5 + 0.25 * q.u} novo={0.5 + 0.5 * p}><Seta a={[XM - 0.5, -2.75, 0.5]} ang={0} l={1.15 + 0.22 * p} cor="bege" w={1.5} /></Heroi></Mundo>; }
  return <Mundo t={t} pov={pz(t, V3.p10c, cam(XM, -1.02, 3.5 - 0.25 * q.u, 0.2, 0.08, 190), cam(XM + 0.15, yJ(XM) + 0.3, 2.0 - 0.1 * q.u, -0.36, 0.18, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={0.75 + 0.7 * q.u} novo={1} /></Mundo>;
};

// L11 — a camada de cima da pele se renova o tempo todo
export const P11: React.FC = () => {
  const t = useT(), q = sub(11, t);
  if (q.i === 0) return <Mundo t={t} pov={pz(t, V3.p11a, cam(XM, -0.68, 5.3 - 0.35 * q.u, 0.2, 0.1, 190), cam(XM, -0.16, 2.9 - 0.2 * q.u, -0.36, 0.3, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={1.45 + 0.2 * q.u} novo={0.3} /></Mundo>;
  if (q.i === 1) return <Mundo t={t} pov={pz(t, V3.p11b, cam(XM, -0.68, 5.6 - 0.3 * q.u, 0.34, 0.1, 190), cam(XM + 0.3, -0.78, 3.3 - 0.2 * q.u, -0.4, 0.16, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={1.65 + 3.4 * sm(0, 1, q.u)} novo={0.5} flocos={0.6} /></Mundo>;
  return <Mundo t={t} pov={pz(t, V3.p11c, cam(XM, -0.12, 4.5 - 0.3 * q.u, 0.26, 0.3, 190), cam(0.2, -0.9, 8.6 - 0.4 * q.u, -0.32, 0.2, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={5.05 + 0.6 * q.u} flocos={1} /></Mundo>;
};

// L12 — células novas nascem embaixo e empurram as velhas pra cima
const CD = 23, XD = xCol(CD), F12 = 0.24; // a coluna da divisão (fase par: a célula de baixo acabou de nascer)
export const P12: React.FC = () => {
  const t = useT(), q = sub(12, t), kd = SAI(u01(t, DIVIDE12, DIVIDE12 + 0.4)), tp = (x: number, y: number) => Math.abs(x - XD) < 0.2 && y < yJ(XD) + 0.34;
  if (q.i === 0) return <Mundo t={t} pov={pz(t, V3.p12a, cam(XD - 0.1, yJ(XD) + 0.45, 5.3 - 0.3 * q.u, 0.55, 0.14, 190), cam(XD, yJ(XD) + 0.22, 3 - 0.2 * q.u, 0.2, 0.08, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={F12} novo={0.6} tampa2={tp}><Divisao p={[XD, yJ(XD) + 0.17, 0.2]} k={kd} s={0.86} /></Heroi></Mundo>;
  if (q.i === 1) { const k = u01(t, DOMINO12, DOMINO12 + 0.62);
    return <Mundo t={t} pov={pz(t, V3.p12b, cam(XD + 0.12, -0.66, 5.1 - 0.3 * q.u, 0.2, 0.1, 190), cam(XD + 0.3, -0.55, 3.3 - 0.2 * q.u, -0.38, 0.2, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={F12 + 0.5 * SAI(k)} novo={0.8} domino={[XD, k]}><Seta a={[XD + 0.42, yJ(XD) - 0.05, 0.45]} ang={0} l={1.3 * SAI(k * 1.2)} cor="bege" w={0.9} /></Heroi></Mundo>; }
  if (q.i === 2) return (<Mundo t={t} pov={pz(t, V3.p12c, cam(XM, -0.66, 5.8 - 0.3 * q.u, 0.82, 0.16, 190), cam(XM - 0.25, -1.0, 3.6 - 0.2 * q.u, 0.08, 0.1, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={F12 + 0.5 + 2.4 * q.u} novo={0.6} flocos={0.5}>
    {[-1.5, -0.55, 0.4].map((x, i) => { const w = (q.u * 2.2 + i * 0.33) % 1; return <Seta key={i} a={[x, -1.4 + 0.5 * w, 0.42]} ang={0} l={0.85 * Math.sin(PI * w) ** 0.6} cor="bege" w={0.8} />; })}
  </Heroi></Mundo>);
  return <Mundo t={t} pov={pz(t, V3.p12d, cam(XM, -0.1, 4.3 - 0.3 * q.u, 0.3, 0.32, 190), cam(XM + 0.3, 0.05, 2.5 - 0.15 * q.u, -0.32, 0.46, 190))}><Heroi t={t} s={S9} pus={1.05} tenda={0.36} fase={F12 + 2.9 + 0.9 * q.u} flocos={1} /></Mundo>;
};

// L13 — numa farpa rasa, essa esteira de pele já basta pra tirar ela
const EM = 0.2, cM = (d: number): Vec3 => [0.15 + d * UX, -0.57 + d * UY, 0.12];
const mFio = () => mat("fp-fio", () => new THREE.MeshBasicMaterial({ color: "#FFF6D8" }));
export const P13: React.FC = () => {
  const t = useT(), q = sub(13, t);
  if (q.i === 3) return <MundoD t={t} pov={pz(t, V3.p13d, povDedo(q.u), orb([XF - 0.2, -0.6, 0], 11.5 - 0.5 * q.u, -0.15, 0.4, 34, 0, 150, 40))}><PontaDedo t={t} s={null} brilho={0.35 + 0.25 * SAI(q.u * 2)} /></MundoD>;
  const d = q.i === 0 ? 0 : q.i === 1 ? 0.75 * sm(0, 1, q.u) : 0.75 + 0.32 * u01(t, S(13, 2), SOLTA13), w = Math.max(0, t - SOLTA13) * 0.62, c0 = cM(d);
  const c: Vec3 = w > 0 ? [c0[0] + 0.2 * UX + 0.75 * w, c0[1] + 0.2 * UY + 1.5 * w - 3.1 * w * w, 0.2 + 0.5 * w] : c0;
  const pov = q.i === 0 ? pz(t, V3.p13a, cam(0.3, -0.55, 4.7 - 0.3 * q.u, 0.2, 0.12, 190), cam(0.2, -0.45, 2.7 - 0.15 * q.u, -0.32, 0.22, 190)) : q.i === 1 ? pz(t, V3.p13b, cam(0.35, -0.42, 4.6 - 0.2 * q.u, 0.3, 0.14, 190), cam(0.35, -0.6, 7.6 - 0.4 * q.u, -0.3, 0.12, 190)) : pz(t, V3.p13c, cam(0.7, 0.05, 4.3 - 0.2 * q.u, 0.22, 0.26, 190), cam(0.95, 0.62, 3.0, -0.26, 0.2, 190));
  return (<Mundo t={t} pov={pov}><Heroi t={t} s={null} fase={0.3 + (q.i === 1 ? 1.6 * q.u : q.i === 2 ? 1.6 + 0.8 * q.u : 0)} novo={q.i === 1 ? 0.5 : 0.2} tampa2={(x, y) => w <= 0 && perto(c0, x, y, EM, 0.1)} tenda={w > 0 ? 0 : 0.1 * c01(d / 0.6)} calombo={0}>
    <Farpa c={c} s={EM} ang={TH + 3.4 * w} />
    {q.i >= 1 && w <= 0 ? <><Seg a={[cM(0)[0] - 0.56 * UX, cM(0)[1] - 0.56 * UY, 0.26]} b={[c0[0] - 0.5 * UX, c0[1] - 0.5 * UY, 0.26]} r={0.016} m={mFio()} sombra={false} /><Luz p={[c0[0] - 0.5 * UX, c0[1] - 0.5 * UY, 0.34]} s={0.7} a={0.85} c="#FFF2C8" soma ordem={9} /></> : null}
  </Heroi></Mundo>);
};

// L14 [virada] — mas nem toda farpa sai sozinha
const SF = -3.6, TOM = 0.4, PB15: Vec3 = [XE - 4.4 * Math.tan(TH), -4.4, 0];
export const P14: React.FC = () => {
  const t = useT(), q = sub(14, t), c = cF(SF);
  if (q.i === 0) return <Mundo t={t} amb={0.5} pov={cam(c[0] + 0.5, c[1] + 1.4, 14.5 - 0.8 * q.u, 0.2, 0.1, 150)} sobre={<Carimbo x={500} y={800} texto="NEM TODA" tam={138} rot={-9} coral k={u01(t, CARIMBO14, CARIMBO14 + 0.09)} bate={pulso(t, CARIMBO14, 0.25)} />}><Heroi t={t} s={SF} tom={TOM} /></Mundo>;
  if (q.i === 1) return <Mundo t={t} amb={0.52} pov={cam(c[0] + 0.3, c[1] + 0.9, 9.6 - 0.6 * q.u, -0.26, 0.1, 170)}><Heroi t={t} s={SF} tom={TOM} /></Mundo>;
  return (<Mundo t={t} amb={0.56} pov={cam(-0.05, -1.5, 6.9 - 0.3 * q.u, 0.2, 0.12, 190)}><Heroi t={t} s={SF} tom={TOM} fase={0.3 + 1.8 * q.u} novo={0.5} flocos={0.6}>
    {[-1.2, -0.2, 0.8].map((x, i) => { const w = (q.u * 1.8 + i * 0.33) % 1; return <Seta key={i} a={[x, -1.35 + 0.45 * w, 0.42]} ang={0} l={0.8 * Math.sin(PI * w) ** 0.6} cor="bege" w={0.8} />; })}
  </Heroi></Mundo>);
};

// L15 — se ela é funda ou suja, pode virar uma infecção de verdade
export const P15: React.FC = () => {
  const t = useT(), q = sub(15, t), c = cF(SF);
  if (q.i === 0) return <Mundo t={t} amb={0.52} pov={pz(t, V3.p15a, cam(c[0] + 0.5, c[1] + 1.3, 10.4 - 0.6 * q.u, 0.2, 0.1, 170), cam(c[0] - 0.3, c[1] - 0.4, 5.6 - 0.3 * q.u, -0.32, 0.18, 170))}><Heroi t={t} s={SF} tom={TOM}><Sujeira c={c} k={0.25 + 0.9 * q.u} t={t} /></Heroi></Mundo>;
  if (q.i === 1) return <Mundo t={t} amb={0.52} pov={pz(t, V3.p15b, cam(PB15[0], PB15[1] + 0.2, 8.4 - 0.5 * q.u, 0.24, 0.1, 170), cam(PB15[0] + 0.2, PB15[1], 4.9 - 0.3 * q.u, -0.36, 0.2, 170))}><Heroi t={t} s={SF} tom={TOM} pus={0.4 + 0.85 * sm(0, 1, q.u)} pb={PB15} coral={1}><Sujeira c={c} k={1.2} t={t} /></Heroi></Mundo>;
  if (q.i === 2) { const p = 0.5 + 0.5 * Math.sin(q.tl * 4.2 - 1.5);
    return <Mundo t={t} amb={0.5} pov={pz(t, V3.p15c, cam(PB15[0] + 0.3, PB15[1] + 0.3, 6.6 - 0.3 * q.u, 0.42, 0.12, 170), cam(PB15[0] + 0.4, PB15[1] + 1.5, 12.5 - 0.5 * q.u, -0.2, 0.12, 170))}><Heroi t={t} s={SF} tom={TOM} pus={1.25 + 0.04 * p} pb={PB15} coral={1}><Sujeira c={c} k={1.2} t={t} /><Luz p={[PB15[0], PB15[1], 0.25]} s={9 + 1.5 * p} a={0.34 + 0.26 * p} c={CORAL} ordem={2} /></Heroi></Mundo>; }
  return <MundoD t={t} amb={0.54} pov={pz(t, V3.p15d, povDedo(q.u), orb([XF - 0.2, -0.9, 0], 12.5 - 0.6 * q.u, 0.12, 0.34, 34, 0, 150, 40))}><PontaDedo t={t} s={SF} tom={TOM} pus={1.3} cal={0.62 + 0.04 * Math.sin(q.tl * 4.2)} coral={1} /></MundoD>;
};

// L16 [revelação] — são duas forças: o pus por dentro e a pele nova por baixo
const S16 = -2.1, A_PUS = eixoPB(-0.55, -0.72, 0.5), A_PELE: Vec3 = [cF(S16)[0] + (LF / 2) * UX + 0.5, -2.05, 0.5];
export const P16: React.FC = () => {
  const t = useT(), q = sub(16, t), luz = 0.12 + 0.5 * SAI(u01(t, HIT, HIT + 0.45)) + 0.25 * pulso(t, HIT, 0.5);
  const lp = 2.0 * SAI(u01(t, SETA_PUS, SETA_PUS + 0.3)), ll = 1.75 * SAI(u01(t, SETA_PELE, SETA_PELE + 0.3)), bp = pulso(t, BATE_PUS, 0.3), bl = pulso(t, BATE_PELE, 0.3), p = 0.5 + 0.5 * Math.sin(t * 9);
  const etq = (pov: Pov, a: Vec3, texto: string, k: number, b: number, dx: number, dyy: number) => { const w = proj(pov, a); return <Etq x={Math.min(770, Math.max(170, w[0] + dx))} y={w[1] + dyy} texto={texto} k={k} tam={62} bate={b} />; };
  if (q.i === 0) return <Mundo t={t} amb={0.6 + 0.1 * luz} pov={pz(t, V3.p16a, orb([0.05, -2.4, 0], 19.6 - 1.4 * q.u, 0.2, 0.1, 34, 0, 80, 40), orb([-0.1, -2.6, 0], 11.4 - 0.6 * q.u, -0.3, 0.2, 34, 0, 110, 40))}><Heroi t={t} s={S16} pus={1.0} vivas={8} tenda={0.4} brilho={luz}><Luz p={[0.2, -1.5, 1]} s={16} a={0.4 * pulso(t, HIT, 0.6)} c="#FFF0C8" soma ordem={11} /></Heroi></Mundo>;
  if (q.i === 1) { const pov = pz(t, V3.p16b, cam(-0.95, -3.0, 10.2 - 0.5 * q.u, 0.2, 0.1, 250), cam(-1.0, -3.64, 7.0 - 0.3 * q.u, -0.3, 0.18, 250));
    return <Mundo t={t} amb={0.7} pov={pov} sobre={etq(pov, A_PUS, "PUS", u01(t, SETA_PUS + 0.1, SETA_PUS + 0.28), bp, -60, -55)}><Heroi t={t} s={S16} pus={1.0 + 0.05 * p} vivas={8} tenda={0.4} brilho={0.62}><Seta a={A_PUS} ang={-TH} l={lp + 0.12 * p + 0.2 * bp} w={1.5} /></Heroi></Mundo>; }
  if (q.i === 2) { const pov = pz(t, V3.p16c, cam(-0.3, -2.5, 12.2 - 0.5 * q.u, 0.2, 0.1, 250), cam(0.9, -1.62, 7.6 - 0.3 * q.u, -0.28, 0.16, 250));
    return (<Mundo t={t} amb={0.7} pov={pov} sobre={<>{t < V3.p16c ? etq(pov, A_PUS, "PUS", 1, bp, -60, -55) : null}{etq(pov, A_PELE, "PELE NOVA", u01(t, SETA_PELE + 0.1, SETA_PELE + 0.28), bl, -30, 100)}</>}>
      <Heroi t={t} s={S16} pus={1.0 + 0.05 * p} vivas={8} tenda={0.4} brilho={0.62} novo={0.8} fase={0.3 + 0.8 * q.u}><Seta a={A_PUS} ang={-TH} l={2.0 + 0.12 * p} w={1.5} /><Seta a={A_PELE} ang={-TH} l={ll + 0.12 * (1 - p)} cor="bege" w={1.5} /></Heroi>
    </Mundo>); }
  if (q.i === 3) { const k = SAI(u01(t, DEGRAU16, DEGRAU16 + 0.24)), s = S16 + 1.1 * k, b = pulso(t, DEGRAU16, 0.3), pov = pz(t, V3.p16d, cam(-0.15, -2.3, 13.4 - 0.6 * q.u, 0.2, 0.1, 250), cam(0.9, -0.5, 6.4 - 0.3 * q.u, -0.28, 0.2, 250)), d: Vec3 = [1.1 * k * UX, 1.1 * k * UY, 0];
    const aP: Vec3 = [A_PUS[0] + d[0], A_PUS[1] + d[1], 0.5], aL: Vec3 = [A_PELE[0] + d[0] * 0.6, A_PELE[1] + d[1] * 0.6, 0.5];
    return (<Mundo t={t} amb={0.7} pov={pov} sobre={<>{t < V3.p16d ? etq(pov, aP, "PUS", 1, Math.max(b, bp), -60, -55) : null}{etq(pov, aL, "PELE NOVA", 1, Math.max(b, bl), -30, 100)}</>}>
      <Heroi t={t} s={s} pus={1.0 + 0.08 * b} vivas={8} brilho={0.62} novo={0.8} fase={1.1 + 0.6 * q.u}><Seta a={aP} ang={-TH} l={2.0 + 0.3 * b} w={1.5} /><Seta a={aL} ang={-TH} l={1.75 + 0.3 * b} cor="bege" w={1.5} /></Heroi>
    </Mundo>); }
  const w = Math.max(0, t - SALTO16), s = -1 + 7.4 * (1 - Math.exp(-w * 5.2)), cai = Math.max(0, w - 0.3), c0 = cF(s), c: Vec3 = [c0[0] + 1.5 * cai, c0[1] - 5.5 * cai * cai, 0.3 * c01(w * 3)], fora = c01((s - 3.6) / 1.2);
  return (<Mundo t={t} amb={0.72} pov={pz(t, V3.p16e, cam(1.9, mix(-0.4, 1.3, SAI(w * 2.2)), 20 - 0.8 * q.u, 0.2, 0.12, 60), cam(3.1, 2.3, 11.5 - 0.4 * q.u, -0.25, 0.16, 60))}>
    <Heroi t={t} s={null} pus={mix(1.0, 0.5, SAI(w * 2))} vivas={8} brilho={0.62} tenda={0.55 * (1 - fora)} novo={0.6} fase={1.7 + 0.6 * q.u} tampa2={(x, y) => fora < 1 && perto(cF(0), x, y)}>
      <Farpa c={c} ang={TH + 2.6 * cai * cai + 0.5 * cai} /><Labios e={{ tenda: 0.55 * (1 - fora) }} k={1 - 0.5 * fora} />
    </Heroi>
  </Mundo>);
};

// L17 [loop] — e já tem outra farpa subindo
export const P17: React.FC = () => {
  const t = useT(), q = sub(17, t);
  const tz = t - TL + 1 / FPS;
  // b (v3): a ponta do dedo inteira com o gancho de volta e, em "subindo", o punch para a composição do frame 0 (o último quadro = frame 0)
  if (q.i === 1) return t < V3.p17z ? <MundoD t={tz} pov={povDedo(0.6)}><PontaDedo t={tz} s={0.28 * tz} pus={0.8} cal={0.3} setas={0.55} /></MundoD> : <Zero tl={tz} />;
  const k = sm(0, 1, q.u), TZ = S(17, 1) - TL + 1 / FPS, s = mix(-1.75, 0.28 * TZ, k);
  return <Mundo t={t - TL} pov={pz(t, V3.p17a, orb(C0, 25 - 1.5 * q.u, 0.2, 0.1, 34, 0, -92, 40), orb([XE + 0.1, -0.4, 0], 9.5 - 0.5 * q.u, -0.3, 0.22, 34, 0, 60, 40))}><Heroi t={t - TL} s={s} pus={mix(0.3, 0.8, k)} vivas={6} brilho={0.3 * (1 - k)} /></Mundo>;
};

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17 };

// ---------- capas ----------
/** capa 1 (principal): o frame 0 */
export const CenaCapa1: React.FC = () => <Zero tl={0} />;
/** capa 2: a farpa marrom no centro, a seta manteiga empurrando de dentro e a seta bege por baixo, corte de vidro */
export const CenaCapa2: React.FC = () => { const s = -1.5, aL: Vec3 = [cF(s)[0] + (LF / 2) * UX + 0.62, -1.75, 0.5];
  return <Mundo t={2} pov={orb(cF(s), 17.1, 0.2, 0.1, 34, 0, -232, 40)}><Heroi t={2} s={s} pus={1.0} vivas={7} brilho={0.5} novo={0.7}><Seta a={eixoPB(-0.35, -0.85, 0.5)} ang={-TH} l={2.3} w={1.7} /><Seta a={aL} ang={-TH} l={1.9} cor="bege" w={1.7} /></Heroi></Mundo>; };
/** capa 3: a farpa funda e escura cravada lá embaixo, o carimbo coral NEM TODA atravessando, a esteira de pele passando por cima */
export const CenaCapa3: React.FC = () => (
  <Mundo t={3} amb={0.56} pov={orb([-0.25, -2.7, 0], 17.1, 0.2, 0.1, 34, 0, -250, 40)} sobre={<Carimbo x={500} y={1010} texto="NEM TODA" tam={140} rot={-9} coral k={1} />}>
    <Heroi t={3} s={SF} tom={TOM} fase={0.8} novo={0.6} flocos={0.9}>{[-2.1, -1.1, 0.9, 1.9].map((x, i) => <Seta key={i} a={[x, -1.45, 0.42]} ang={0} l={0.95} cor="bege" w={1.1} />)}</Heroi>
  </Mundo>
);
