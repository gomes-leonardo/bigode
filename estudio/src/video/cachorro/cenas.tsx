// Cenas do Short "cachorro": 19 planos (um por fala). O quarto bege é sempre o mesmo, com a câmera na altura dos olhos
// do cachorro; os planos de explicação (narizes, scanner, cérebro) usam um fundo bege de estúdio com a mesma luz.
// Nenhum humano: você aparece só como cheiro coral, sombra de pés na porta e o contorno coral de um abraço.
import React from "react";
import * as THREE from "three";
import { EASE_OUT_EXPO, NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { c01, hash, mix, pulso, rampa, useT } from "../papel/base";
import { CenaM, G, Inst, Pc, bola, cor, liso, mat, type CenaP, type Pov } from "../mosca/base";
import { Trilha } from "../mosca/mosca";
import { Cabeca, Cao, cabecaDe, cheira, comNarizEm, corre, emPe, enrolado, esfinge, mixCao, narizDe, noAr, senta, type PoseCao } from "./cao";
import { l3, olha, proj } from "./geo";
import { Abraco, Amostra, CabecaFatia, Coroa, FioCoral, NarizHumano, Sala, Scanner, Trajetoria, Xis } from "./objetos";
import { CAMA, CAMINHA, CORAL, MENTA, MapaCheiro, NINHO, Quarto, lencolY, texturaParede, type QuartoP } from "./quarto";
import { DURACAO, FPS, M, P, PL, SUB } from "./tempo";

const TL = DURACAO / FPS;
const idx = (t: number, cs: number[]) => { let i = 0; cs.forEach((c, j) => { if (t >= c) i = j; }); return i; };
const SAI = (x: number) => 1 - (1 - c01(x)) ** 3;
const yL = (x: number, z: number) => lencolY(x, z) - 0.8;
const NA_CAMA = (x: number, z: number, dy = 0): Vec3 => [x, yL(x, z) + dy, z];
const P0 = { a: 0, j: 0.12 };
/** desfoque de faixa (primeiro plano perto da lente) */
const Desfoque: React.FC<{ y0: number; y1?: number; forca?: number; fade?: number; cima?: boolean }> = ({ y0, y1 = 1920, forca = 7, fade = 0.3, cima = false }) => {
  const m = cima ? `linear-gradient(to bottom, black 0%, black ${Math.round((1 - fade) * 100)}%, transparent 100%)` : `linear-gradient(to bottom, transparent 0%, black ${Math.round(fade * 100)}%, black 100%)`;
  return <div style={{ position: "absolute", left: 0, top: y0, width: 1080, height: y1 - y0, backdropFilter: `blur(${forca}px)`, WebkitBackdropFilter: `blur(${forca}px)`, maskImage: m, WebkitMaskImage: m }} />;
};
const Vinheta: React.FC<{ a: number; cx?: number; cy?: number }> = ({ a, cx = 50, cy = 60 }) => a <= 0.01 ? null : <div style={{ position: "absolute", inset: 0, opacity: a, background: `radial-gradient(ellipse 62% 46% at ${cx}% ${cy}%, rgba(23,16,10,0) 38%, rgba(23,16,10,0.78) 100%)` }} />;
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, color: N.tinta, letterSpacing: "-0.02em", lineHeight: 1, whiteSpace: "nowrap" };

// ---------- o quarto com luz: sol da janela (com sombra), preenchimento suave vindo da câmera e rebatido do piso ----------
export const SOLQ: Vec3 = [0.78, 0.6, -0.25], SOLT: Vec3 = [0.8, 0.36, 0.3];
type CasaP = Omit<CenaP, "children" | "pov"> & { pov: Pov; q?: QuartoP; cao?: PoseCao | null; vivo?: number; fill?: number; /** escurece o quarto (0..1) */ esc?: number; children?: React.ReactNode };
export const Casa: React.FC<CasaP> = ({ pov: pv, q = {}, cao = null, vivo = 1, fill = 0.3, esc = 0, amb = 0.5, dir = 1.1, children, ...cena }) => {
  const tv = useT(), pov: Pov = vivo ? { ...pv, yaw: (pv.yaw ?? 0) + vivo * 0.009 * Math.sin(tv * 2.3), pitch: (pv.pitch ?? 0) + vivo * 0.006 * Math.sin(tv * 3.1 + 1) } : pv;
  return (
    <CenaM pov={pov} sol={SOLQ} alvo={[30, 40, -40]} area={340} dist={560} amb={amb * (1 - 0.68 * esc)} dir={dir * (1 - 0.78 * esc)} fundo="#EFE6CF" {...cena}>
      <directionalLight position={[-120, 260, 420]} intensity={Math.PI * fill * (1 - 0.7 * esc)} />
      <directionalLight position={[40, -300, 60]} intensity={Math.PI * 0.26 * (1 - 0.7 * esc)} />
      <Quarto {...q} />
      {cao ? <Cao pose={cao} /> : null}
      {children}
    </CenaM>
  );
};
const TARDE = { sol: SOLT, dir: 0.98, amb: 0.5 } as const;
/** fundo de estúdio bege (papel na parede, com sombra) para os planos de explicação */
const Estudio: React.FC<{ pov: Pov; sol?: Vec3; z?: number; area?: number; alvo?: Vec3; sobre?: React.ReactNode; vivo?: number; children?: React.ReactNode }> = ({ pov: pv, sol = [-0.45, 0.7, 0.55], z = -14, area = 60, alvo = [0, 0, 0], sobre, vivo = 1, children }) => {
  const tv = useT(), pov: Pov = vivo ? { ...pv, p: [pv.p[0] + vivo * 1.4 * Math.sin(tv * 1.7), pv.p[1] + vivo * 0.9 * Math.sin(tv * 2.3 + 1), pv.p[2]] } : pv;
  return (
    <CenaM pov={pov} sol={sol} alvo={alvo} area={area} dist={260} amb={0.62} dir={0.95} fundo="#EFE6CF" sobre={sobre}>
      <directionalLight position={[80, 30, 300]} intensity={Math.PI * 0.2} />
      <mesh geometry={G("estudioFundo", () => new THREE.PlaneGeometry(900, 900))} material={mat("mestudio", () => { const a = texturaParede().clone(); a.repeat.set(9, 9); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 1 }); })} position={[0, 0, z]} receiveShadow />
      {children}
    </CenaM>
  );
};

// ================= L01 (sub-plano 1) e L19: rente ao chão, a caminha dele em primeiro plano =================
const S0: Vec3 = [-72, 0, 70], T0: Vec3 = [40, 0, 10], POUSO: Vec3 = NA_CAMA(60, -108, -1);
const DCOR = Math.hypot(T0[0] - S0[0], T0[2] - S0[2]), TAC = 0.8, VR = DCOR / (TAC / 2 + M.salto), HD: Vec3 = [(T0[0] - S0[0]) / DCOR, 0, (T0[2] - S0[2]) / DCOR];
const DJ = Math.hypot(POUSO[0] - T0[0], POUSO[2] - T0[2]), HDJ: Vec3 = [(POUSO[0] - T0[0]) / DJ, 0, (POUSO[2] - T0[2]) / DJ];
const YAW_R = Math.atan2(-HD[0], -HD[2]), YAW_PORTA = Math.atan2(-(-138 - S0[0]), -(-220 - S0[2])), YAW_J = Math.atan2(-HDJ[0], -HDJ[2]);
const TARR = M.arranca - TL, TALE = M.alerta - TL;
/** o cachorro no plano do chão: sentado olhando a porta → arranca → corre → salta (tl = 0 é o frame 0) */
export const caoLoop = (tl: number): PoseCao => {
  if (tl >= M.salto) { // no ar, rumo à cama
    const k = c01((tl - M.salto) / (M.pouso - M.salto)), p = l3(T0, POUSO, k);
    return noAr([p[0], p[1] + 30 * 4 * k * (1 - k), p[2]], mix(YAW_R, YAW_J, c01(k * 2)), k);
  }
  const ta = -TAC, d = tl < ta ? 0 : tl < 0 ? (0.5 * VR * (tl - ta) ** 2) / TAC : (VR * TAC) / 2 + VR * tl, p: Vec3 = [S0[0] + HD[0] * d, 0, S0[2] + HD[2] * d];
  const sentado = senta(S0, YAW_PORTA, { orelha: 0.3 + 0.7 * rampa(tl, TALE, TALE + 0.12), cy: -0.5 * rampa(tl, TALE + 0.1, TARR + 0.05), rabo: -0.55 + 0.5 * rampa(tl, TALE, TARR), abana: 0.5 * Math.sin(tl * 16) * rampa(tl, TALE, TARR) });
  if (tl < TARR) return sentado;
  const gira = rampa(tl, TARR, ta + 0.22), yaw = mix(YAW_PORTA, YAW_R, gira) + 0.5 * (YAW_J - YAW_R) * rampa(tl, M.salto - 0.16, M.salto);
  const galope = corre(p, yaw, (tl + 2) * 2 * Math.PI * 4.6, { pitch: 0.1 * Math.sin((tl + 2) * 29) + 0.32 * rampa(tl, M.salto - 0.1, M.salto) });
  return mixCao(sentado, galope, rampa(tl, TARR + 0.04, ta + 0.2));
};
/** depois de aterrissar (d = segundos desde o pouso): amassa o colchão e se firma */
const pousado = (d: number, o: Partial<PoseCao> = {}): PoseCao => { const a = Math.exp(-6 * Math.max(0, d)), s = 8 * (1 - a); return emPe([POUSO[0] + HDJ[0] * s, POUSO[1] - 1.2, POUSO[2] + HDJ[2] * s], YAW_J, { alt: 34 - 9 * a * Math.cos(10 * d), pitch: -0.18 * a, pernas: [{ a: 0.35 * a, j: 0.12 + a }, { a: 0.3 * a, j: 0.12 + 0.9 * a }, { a: -0.2 * a, j: 0.12 + 0.8 * a }, { a: -0.2 * a, j: 0.12 + 0.8 * a }], orelha: 0.45, voa: 0.8 * a, rabo: 1.0, abana: 0.7 * Math.sin(d * 24), boca: 0.6, cp: 0.05, ...o }); };
const FIRME: Vec3 = [POUSO[0] + HDJ[0] * 8, POUSO[1] - 1.2, POUSO[2] + HDJ[2] * 8];
const POV0: Pov = { p: [-20, 34, 250], yaw: 0, pitch: 0.02, fov: 70 };
const Chao: React.FC<{ tl: number }> = ({ tl }) => {
  const s = Math.max(0, tl), loop = tl < 0, k = rampa(s, 0, 0.9, SAI);
  const pov: Pov = { ...POV0, p: [POV0.p[0] + 6 * k, POV0.p[1], POV0.p[2] - 18 * k], yaw: -0.07 * k, pitch: 0.02 + 0.03 * k };
  const pes = loop ? rampa(tl, PL(19) - TL, M.fecha - TL - 0.05) : -1, porta = loop ? 1 - rampa(tl, M.porta - TL, M.fecha - TL) : 0;
  return <Casa pov={pov} vivo={loop ? rampa(tl, -0.3, -1.2) : 0} cao={caoLoop(tl)} q={{ desfeita: loop ? 0 : 1, hora: 8 + (2 / 60) * (loop ? 1 + tl / (TL - PL(19)) : 1 + tl / 60), porta, pes }} sobre={<Desfoque y0={1215} forca={5} fade={0.2} />} />;
};
export const P19: React.FC = () => <Chao tl={useT() - TL} />;

const POV_REL = (k: number): Pov => olha([-18 - 4 * k, 40, -58 - 8 * k], [-62, 158, -218], 50);
export const P01: React.FC = () => {
  const t = useT(), i = idx(t, [0, SUB.alto1, SUB.patas1, SUB.relogio1]), d = t - M.pouso, hora = 8 + 2 / 60 + t / 3600;
  if (i === 0) return <Chao tl={t} />;
  const quica = d < 0 ? 0 : 8 * Math.exp(-4.5 * d) * Math.abs(Math.sin(13 * d));
  if (i === 1) { // plano alto: ele aterrissa e os travesseiros quicam
    const k = rampa(t, SUB.alto1, SUB.patas1, SAI);
    return <Casa pov={olha([-70 + 10 * k, 215 - 10 * k, 60 - 12 * k], [62, 68, -112], 52, 0.02 * pulso(t, M.pouso, 0.3) * Math.sin(d * 40))} vivo={0.4} cao={d < 0 ? caoLoop(t) : pousado(d)} q={{ quica, hora }} />;
  }
  if (i === 2) { // close das patas afundando no lençol
    const up = (am: number) => rampa(t, am - 0.2, am - 0.09) * (1 - rampa(t, am - 0.07, am - 0.005)), u0 = Math.max(up(M.amassa[0]), up(M.amassa[2])), u1 = up(M.amassa[1]), bate = M.amassa.reduce((a, am) => a + pulso(t, am, 0.2), 0);
    const fw: Vec3 = [-Math.sin(YAW_J), 0, -Math.cos(YAW_J)], px = FIRME[0] + fw[0] * 20, pz = FIRME[2] + fw[2] * 20, yP = lencolY(px, pz), k = rampa(t, SUB.patas1, SUB.relogio1);
    const pose = emPe([FIRME[0], yP - 0.9, FIRME[2]], YAW_J, { alt: 34 - 1.5 * bate, pernas: [{ a: 0.3 * u0, j: 0.12 + 1.25 * u0 }, { a: 0.3 * u1, j: 0.12 + 1.25 * u1 }, P0, P0], pesc: 0.35, cp: -0.55, rabo: 1.0, abana: 0.6 * Math.sin(t * 22), orelha: 0.35 });
    return <Casa pov={olha([px + fw[0] * 46 - 18 + 3 * k, yP + 17, pz + fw[2] * 46 + 4 + 2 * k], [px, yP + 4.5, pz], 46, 0.012 * bate * Math.sin(t * 50))} vivo={0.5} cao={pose} q={{ hora }} area={150} alvo={[px, yP, pz]} />;
  }
  // o relógio da parede: 08:02 (o ponteiro de segundos anda)
  return <Casa pov={POV_REL(rampa(t, SUB.relogio1, PL(2)))} vivo={0.5} q={{ hora, seg: true }} cao={esfinge(FIRME, YAW_J)} />;
};

// ================= L02: a caminha dele, macia, limpa e vazia =================
export const P02: React.FC = () => {
  const t = useT(), i = idx(t, [PL(2), SUB.osso2, SUB.olha2]), deitado = esfinge(FIRME, -0.1, { cy: 0.3, rabo: 0.1 });
  if (i === 0) { const k = rampa(t, PL(2), SUB.osso2, (x) => x); return <Casa pov={olha([-42 + 34 * k, 31, 266], [CAMINHA[0], 3, CAMINHA[2]], 56)} vivo={0.3} cao={deitado} q={{}} />; }
  if (i === 1) { const k = rampa(t, SUB.osso2, SUB.olha2, (x) => x); return <Casa pov={olha([-64 + 16 * k, 15, 214], [-30, 3.5, 168], 44)} vivo={0.3} cao={deitado} q={{}} />; }
  const k = rampa(t, SUB.olha2, PL(3)), vira = rampa(t, SUB.olha2 - 0.1, P(2, 7) + 0.25);
  return <Casa pov={olha([34 + 3 * k, 54, -22 - 8 * k], [57, 70, -122], 38)} vivo={0.5} cao={esfinge(FIRME, -0.1, { cy: 2.25 * vira, cp: -0.2 * vira, cr: -0.12 * vira, orelha: 0.25 + 0.3 * pulso(t, P(2, 9), 0.5), abana: 0.5 + 0.3 * Math.sin(t * 7), olho: 1, cenho: 0.25 })} q={{}} />;
};

// ================= L03: replay em câmera lenta visto do alto, com a trajetória =================
const TRAJ = (() => { // amostra a trajetória por distância (traços iguais)
  const bruto: { tl: number; p: Vec3; d: number }[] = []; let d = 0;
  for (let i = 0; i <= 400; i++) { const tl = -TAC + ((M.pouso + TAC) * i) / 400, q = caoLoop(tl), p: Vec3 = [q.p[0], tl < M.salto ? 0.9 : q.p[1] + 6, q.p[2]]; if (i) { const a = bruto[i - 1].p; d += Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]); } bruto.push({ tl, p, d }); }
  const n = Math.round(d / 3.2), pts: Vec3[] = []; let j = 0;
  for (let i = 0; i <= n; i++) { const alvo = (d * i) / n; while (j < bruto.length - 2 && bruto[j + 1].d < alvo) j++; const a = bruto[j], b = bruto[j + 1], k = c01((alvo - a.d) / Math.max(1e-6, b.d - a.d)); pts.push(l3(a.p, b.p, k)); }
  const ate = (tl: number) => { const u = c01((tl + TAC) / (M.pouso + TAC)) * 400, i = Math.min(399, Math.floor(u)); return mix(bruto[i].d, bruto[i + 1].d, u - i) / d; };
  return { pts, ate };
})();
export const P03: React.FC = () => {
  const t = useT(), tl = 0.2 + 0.5 * (t - PL(3)), kx = rampa(t, M.x - 0.12, M.x, (x) => x * x), bate = pulso(t, M.x, 0.35);
  const pov = olha([-200, 380, 250], [15, 0, 55], 56, 0.012 * bate * Math.sin((t - M.x) * 44));
  return (
    <Casa pov={{ ...pov, fov: 56 - 1.5 * rampa(t, PL(3), PL(4)) }} vivo={0.3} cao={tl < M.pouso ? caoLoop(tl) : pousado(tl - M.pouso)} q={{ teto: false, quica: tl < M.pouso ? 0 : 7 * Math.exp(-4.5 * (tl - M.pouso)) * Math.abs(Math.sin(13 * (tl - M.pouso))) }}>
      <Trajetoria pts={TRAJ.pts} ate={TRAJ.ate(tl)} />
      <Xis p={[CAMINHA[0], 19, CAMINHA[2]]} k={kx} tam={52} />
    </Casa>
  );
};

// ================= L04: o focinho no lençol, três fungadas =================
const N4: Vec3 = [50, lencolY(50, -128) + 1.1, -128];
const CHEIRA4 = (f: number, o: Partial<PoseCao> = {}): PoseCao => comNarizEm(cheira([50, 44, -72], 0, { nariz: 0.15 + 0.85 * f, cp: -0.62 + 0.05 * f, pesc: -0.5 - 0.03 * f, abana: 0.25 * Math.sin(f * 3), ...o }), [N4[0], N4[1] + 0.5 * f, N4[2]]);
const funga = (t: number, ts: readonly number[]) => ts.reduce((a, f) => Math.max(a, rampa(t, f - 0.02, f + 0.12) * (1 - rampa(t, f + 0.2, f + 0.5))), 0);
const FIOS4: Vec3[][] = [-2, -1, 0, 1, 2].map((i) => [[N4[0] + i * 5.5, N4[1] - 0.9, N4[2] - 12 - (i % 2) * 4], [N4[0] + i * 3.2, N4[1] + 1.2, N4[2] - 7], [N4[0] + i * 1.2, N4[1] + 0.4, N4[2] - 2.6], [N4[0] + Math.sign(i || 1) * 1.0, N4[1] - 0.45, N4[2] - 0.2]]);
export const P04: React.FC = () => {
  const t = useT(), i = idx(t, [PL(4), SUB.fung2, SUB.fung3]), f = funga(t, M.fungadas), k = rampa(t, [PL(4), SUB.fung2, SUB.fung3][i], [SUB.fung2, SUB.fung3, PL(5)][i], (x) => x);
  const pov = [olha([N4[0] - 33 + 3 * k, N4[1] + 3.5, N4[2] - 5 - 2 * k], [N4[0], N4[1] + 2.5, N4[2] + 1], 36), olha([N4[0] - 17 + 2 * k, N4[1] + 4.5, N4[2] - 25 + 2 * k], [N4[0], N4[1] + 1.5, N4[2] + 1], 34), olha([N4[0] + 7 - 2 * k, N4[1] + 13, N4[2] - 21 + 2 * k], [N4[0], N4[1] + 2, N4[2] + 2], 34)][i];
  return (
    <Casa pov={pov} vivo={0.35} cao={CHEIRA4(f)} q={{}} area={120} alvo={N4}>
      {FIOS4.map((pts, j) => <Trilha key={j} id={`ar4_${j}`} pts={pts} r={0.14} fios={3} onda={0.6} larg={i === 2 ? 0.12 : 0.5} perto={2.5} a={(i === 2 ? 0.55 : 1) * (0.3 + 0.4 * f)} ate={0.55 + 0.45 * f} t={t} cor="#9A8765" />)}
    </Casa>
  );
};

// ================= L05: cheirar = enxergar (o quarto escurece, o mapa de cheiros acende) =================
const POV_CIMA = (dx = 0, fov = 50): Pov => ({ p: [113 + dx, 455, -118], yaw: Math.PI / 2, pitch: -1.5, fov });
export const P05: React.FC = () => {
  const t = useT(), b = t >= SUB.mapa5, esc = rampa(t, P(5, 2) - 0.12, P(5, 2) + 0.4), km = 0.62 * rampa(t, P(5, 2), SUB.mapa5, (x) => x) + 0.38 * rampa(t, SUB.mapa5, PL(6) - 0.25, SAI), f = funga(t, [P(5, 0), P(5, 2), P(5, 5)]);
  const dele = rampa(t, P(5, 3), P(5, 3) + 0.5), k = b ? rampa(t, SUB.mapa5, PL(6)) : rampa(t, PL(5), SUB.mapa5);
  const pov = b ? POV_CIMA(-6 * k, 50 - 2 * k) : olha([76 - 4 * k, 152 - 6 * k, -208], [40, 30, -22], 62);
  return (
    <Casa pov={pov} vivo={0.4} esc={0.7 * esc} cao={CHEIRA4(f)} q={{ teto: !b, mancha: b ? 0.75 * rampa(t, SUB.mapa5, PL(6) - 0.3) : 0.3 * esc }} sobre={<Vinheta a={(b ? 0.7 : 0.85) * esc} cy={b ? 44 : 62} />}>
      <MapaCheiro k={km} t={t} dele={dele} centro={[N4[0], N4[2]]} tam={1.45} />
    </Casa>
  );
};

// ================= L06–L07: 6 milhões × 125 a 300 milhões (1 ponto = 1 milhão) =================
const PPC = 1920 / (2 * 300 * Math.tan((10 * Math.PI) / 180)); // px por cm no plano z = 0 (câmera a 300 cm, fov 20)
const W = (sx: number, sy: number, z = 0): Vec3 => [((sx - 540) / PPC) * (1 - z / 300), ((960 - sy) / PPC) * (1 - z / 300), z];
const OCRE = "#E2A93A";
const discoZ = () => G("discoPonto", () => new THREE.CircleGeometry(1, 28));
/** pontos = sensores: `existe(i)` desenha o aro, `aceso(i)` enche de ocre */
const Pontos: React.FC<{ pts: [number, number][]; r: number; existe: (i: number) => number; aceso: (i: number) => number }> = ({ pts, r, existe, aceso }) => (
  <group>
    <Inst g={discoZ()} m={liso(N.tinta)} n={pts.length} sombra={false} f={(i, o) => { const w = W(pts[i][0], pts[i][1], -9); o.position.set(w[0], w[1], w[2]); o.scale.setScalar((r / PPC) * 1.2 * existe(i)); }} />
    <Inst g={discoZ()} m={liso("#F8F0DC")} n={pts.length} sombra={false} f={(i, o) => { const w = W(pts[i][0], pts[i][1], -8.9); o.position.set(w[0], w[1], w[2]); o.scale.setScalar((r / PPC) * existe(i)); }} />
    <Inst g={discoZ()} m={liso(OCRE)} n={pts.length} sombra={false} f={(i, o) => { const w = W(pts[i][0], pts[i][1], -8.8); o.position.set(w[0], w[1], w[2]); o.scale.setScalar((r / PPC) * aceso(i)); }} />
  </group>
);
const estouro = (t: number, em: number) => (t < em ? 0 : 1 + 0.45 * pulso(t, em, 0.22));
const CABECA6 = emPe([0, 0, 0], 0, { orelha: 0.35, nariz: 0.6, olho: 1 });
const SEIS: [number, number][] = [0, 1, 2, 3, 4, 5].map((i) => [620 + 110 * (i % 3), 690 + 112 * Math.floor(i / 3)]);
const POV6: Pov = { p: [0, 0, 300], yaw: 0, pitch: 0, fov: 20 };
export const P06: React.FC = () => {
  const t = useT(), n = M.pontos6.filter((x) => t >= x).length, resp = 0.5 + 0.5 * Math.sin(t * 5);
  const sobre = (
    <>
      <div style={{ position: "absolute", left: 60, top: 1007, width: 960, height: 6, backgroundColor: N.tinta, borderRadius: 3 }} />
      <div style={{ ...TXT, left: 560, top: 884, width: 340, textAlign: "center", fontSize: 104, transform: `scale(${1 + 0.16 * pulso(t, M.pontos6[Math.max(0, n - 1)], 0.2)})` }}>{n} MI</div>
      <div style={{ ...TXT, left: 560, top: 1090, width: 340, textAlign: "center", fontSize: 104, color: "#A8946F" }}>? MI</div>
    </>
  );
  return (
    <Estudio pov={POV6} sobre={sobre}>
      <group position={W(290, 770)} rotation={[-0.38, 0.6 + 0.04 * Math.sin(t * 1.9), 0]} scale={3.0 * (1 + 0.012 * resp)}><NarizHumano /></group>
      <Pontos pts={SEIS} r={41} existe={() => 1} aceso={(i) => estouro(t, M.pontos6[i])} />
      <group position={W(290, 1135)} rotation={[0.1, -2.45 + 0.05 * Math.sin(t * 2.3), 0]} scale={0.78}><Cabeca q={{ ...CABECA6, nariz: 0.3 + 0.5 * resp }} /></group>
    </Estudio>
  );
};
// 300 pontos em 17 colunas; a faixa da legenda (y ~1200–1360) fica limpa no meio da grade
const COLS = 17, GRADE: [number, number][] = Array.from({ length: 300 }, (_, i) => { const r = Math.floor(i / COLS); return [66 + 52 * (i % COLS), r < 8 ? 786 + 54 * r : 1385 + 54 * (r - 8)]; });
const FILA6: [number, number][] = [0, 1, 2, 3, 4, 5].map((i) => [352 + 62 * i, 650]);
export const P07: React.FC = () => {
  const t = useT(), t1 = P(7, 7) + 0.4, em = (i: number) => (i < 125 ? M.cascata[0] + (t1 - M.cascata[0]) * (i / 125) : M.punch7 + 0.42 * ((i - 125) / 175));
  const n = GRADE.filter((_, i) => t >= em(i)).length, punch = pulso(t, M.punch7, 0.45), resp = 0.5 + 0.5 * Math.sin(t * 9);
  const sobre = (
    <>
      <div style={{ position: "absolute", left: 60, top: 733, width: 960, height: 6, backgroundColor: N.tinta, borderRadius: 3 }} />
      <div style={{ ...TXT, left: 740, top: 616, fontSize: 68 }}>6 MI</div>
      <div style={{ ...TXT, left: 0, top: 1392, width: 1080, display: "flex", justifyContent: "center" }}><span style={{ backgroundColor: N.tinta, color: N.papelL, fontSize: 96, padding: "10px 30px 12px", borderRadius: 8, transform: `scale(${1 + 0.22 * punch + 0.06 * pulso(t, M.cascata[0], 0.25)})` }}>{n} MI</span></div>
    </>
  );
  return (
    <Estudio pov={{ ...POV6, fov: 20 - 1.5 * punch }} sobre={sobre} vivo={0.6}>
      <group position={W(205, 640)} rotation={[-0.38, 0.6, 0]} scale={0.9}><NarizHumano /></group>
      <Pontos pts={FILA6} r={22} existe={() => 1} aceso={() => 1} />
      <Pontos pts={GRADE} r={20} existe={(i) => (t >= em(i) ? 1 : 0)} aceso={(i) => estouro(t, em(i))} />
      <group position={W(300, 985, 6)} rotation={[0.12, -2.5 + 0.05 * Math.sin(t * 2.3), 0.04 * Math.sin(t * 3.1)]} scale={1.5 * (1 + 0.05 * punch)}><Cabeca q={{ ...CABECA6, nariz: 0.3 + 0.7 * resp, orelha: 0.35 + 0.5 * rampa(t, M.punch7, M.punch7 + 0.15) }} /></group>
    </Estudio>
  );
};

// ================= L08: suor, pele, shampoo (três fios de cheiro com etiqueta) =================
const DEIT8 = esfinge(NA_CAMA(120, -128, -1), Math.PI / 2, { pesc: 0.75, cp: 0.12, orelha: 0.5, nariz: 0.9 });
const N8 = narizDe(DEIT8);
const FONTES8: { nome: string; pts: Vec3[]; tag: Vec3 }[] = [
  { nome: "SUOR", pts: [[48, 45.5, -138], [45, 60, -134], [52, 76, -130], [62, 78, -128], N8], tag: [46, 70, -133] },
  { nome: "PELE", pts: [[42, 45.5, -84], [38, 58, -90], [44, 70, -104], [58, 72, -118], N8], tag: [39, 63, -92] },
  { nome: "SHAMPOO", pts: [[51, 55, -191], [56, 72, -184], [60, 86, -166], [66, 82, -142], N8], tag: [58, 84, -174] },
];
export const P08: React.FC = () => {
  const t = useT(), a = -0.78 + (Math.PI / 6) * rampa(t, PL(8), PL(9), (x) => x), pov = olha([52 + 118 * Math.sin(a), 92, -132 + 118 * Math.cos(a)], [56, 62, -134], 52), resp = funga(t, [P(8, 3), ...M.etiquetas]);
  const sobre = (
    <>
      {FONTES8.map((f, i) => { const k = rampa(t, M.etiquetas[i], M.etiquetas[i] + 0.14, EASE_OUT_EXPO); if (k <= 0) return null; const [x, y] = proj(pov, f.tag), dx = i === 2 ? 150 : -40 - 60 * i, dy = [-150, -40, -210][i];
        return (
          <React.Fragment key={f.nome}>
            <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={x} y1={y} x2={x + dx * 0.55} y2={y + dy * 0.75} stroke={N.tinta} strokeWidth={5} strokeLinecap="round" /><circle cx={x} cy={y} r={9} fill={N.tinta} /></svg>
            <div style={{ ...TXT, left: Math.min(770, Math.max(70, x + dx - 110)), top: y + dy - 38, height: 76, padding: "0 24px", display: "flex", alignItems: "center", fontSize: 54, backgroundColor: N.papelL, border: `5px solid ${N.tinta}`, borderRadius: 8, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: "50% 100%" }}>{f.nome}</div>
          </React.Fragment>
        ); })}
    </>
  );
  return (
    <Casa pov={pov} vivo={0} cao={{ ...DEIT8, nariz: 0.3 + 0.7 * resp, abana: 0.5 + 0.4 * Math.sin(t * 6) }} q={{ mancha: 0.62 }} sobre={sobre}>
      {FONTES8.map((f, i) => <Trilha key={i} id={`f8_${i}`} pts={f.pts} r={0.5} fios={6} onda={3.2} larg={1.9} perto={12} a={0.3} ate={rampa(t, P(8, 3) - 0.75 + 0.2 * i, M.etiquetas[i] + 0.25, (x) => x)} t={t} cor={CORAL} />)}
    </Casa>
  );
};

// ================= L09: horas depois (time-lapse da cama vazia) =================
const luzDoDia = (u: number) => ({ sol: [0.78, 0.42 + 0.42 * Math.sin(Math.PI * Math.min(1, u * 1.1)), -0.55 + 1.2 * u] as Vec3, dir: 1.1 * (1 - 0.55 * u * u), amb: 0.5 - 0.06 * u, dia: 1 - 0.6 * u * u });
export const P09: React.FC = () => {
  const t = useT(), i = idx(t, [PL(9), SUB.rel9, SUB.cima9]), u = rampa(t, P(9, 1), P(9, 9), (x) => x * x * (3 - 2 * x)), hora = 8 + 2 / 60 + (18 - 8 - 2 / 60) * u, L = luzDoDia(u), k = rampa(t, PL(9), PL(10), (x) => x);
  const pov = i === 0 ? olha([170 - 10 * k, 145, 92], [28, 50, -150], 60) : i === 1 ? POV_REL(0.4 + k) : POV_CIMA(8 - 10 * k, 50);
  return <Casa pov={pov} vivo={0.3} sol={L.sol} dir={L.dir} amb={L.amb} q={{ hora, dia: L.dia, mancha: 0.92 - 0.34 * u, teto: i !== 2 }} />;
};

// ================= L10: ele sobe e se enrola no lugar mais cheiroso =================
const R17 = 17.25; // a rosquinha fecha em volta de um ponto ~17 cm à direita do meio da espinha
const emRosca = (c: Vec3, yaw: number, k: number, o: Partial<PoseCao> = {}): PoseCao => enrolado([c[0] - Math.cos(yaw) * R17 * k, c[1] - 1.6 * k, c[2] + Math.sin(yaw) * R17 * k], yaw, k, o);
const anda = (p: Vec3, yaw: number, fase: number, o: Partial<PoseCao> = {}): PoseCao => { const f = (d: number) => ({ a: 0.42 * Math.sin(fase + d), j: 0.3 + 0.28 * Math.sin(fase + d + 1.2) }); return emPe([p[0], p[1] + 0.8 * Math.sin(fase * 2), p[2]], yaw, { pernas: [f(0), f(Math.PI), f(Math.PI), f(0)], pesc: 0.5, cp: -0.35, rabo: 0.9, orelha: 0.3, ...o }); };
const F10: Vec3 = [-26, 0, -120], B10: Vec3 = NA_CAMA(40, -128, -1.2), NIN: Vec3 = [NINHO[0] + 6, yL(NINHO[0] + 6, NINHO[2]) , NINHO[2] + 6], Y10 = -Math.PI / 2;
const FIM10 = emRosca(NIN, Y10 - 2 * Math.PI, 1), N10 = narizDe(FIM10);
const ENV10: Vec3[] = [[N10[0] - 16, N10[1] - 3.5, N10[2] + 12], [N10[0] - 9, N10[1] + 3, N10[2] - 7], [N10[0] + 3, N10[1] + 5, N10[2] - 6], [N10[0] + 7, N10[1] + 2.5, N10[2] + 4], [N10[0] + 1, N10[1] + 0.5, N10[2] + 3], [N10[0], N10[1] - 0.4, N10[2] + 0.4]];
export const P10: React.FC = () => {
  const t = useT();
  if (t < SUB.aereo10) { // ele sobe na cama
    const k = c01((t - M.sobe) / 0.36), d = t - M.sobe - 0.36, agacha = rampa(t, M.sobe - 0.22, M.sobe) * (1 - k);
    const pose = k <= 0 ? emPe(F10, Y10, { alt: 34 - 7 * agacha, pitch: 0.2 * agacha, pernas: [{ a: 0, j: 0.12 + 0.5 * agacha }, { a: 0, j: 0.12 + 0.5 * agacha }, { a: 0.3 * agacha, j: 0.12 + 1.3 * agacha }, { a: 0.3 * agacha, j: 0.12 + 1.3 * agacha }], pesc: 0.8, cp: 0.25, orelha: 0.6, rabo: 1.0, abana: 0.6 * Math.sin(t * 20) })
      : k < 1 ? (() => { const p = l3(F10, B10, k); return noAr([p[0], p[1] + 26 * 4 * k * (1 - k), p[2]], Y10, k); })()
      : emPe([B10[0], B10[1], B10[2]], Y10, { alt: 34 - 8 * Math.exp(-6 * d) * Math.cos(10 * d), pernas: [{ a: 0.2 * Math.exp(-6 * d), j: 0.12 + 0.9 * Math.exp(-6 * d) }, { a: 0.2 * Math.exp(-6 * d), j: 0.12 + 0.9 * Math.exp(-6 * d) }, P0, P0], rabo: 1.0, abana: 0.7 * Math.sin(t * 22), orelha: 0.4, voa: 0.6 * Math.exp(-6 * d) });
    const kc = rampa(t, PL(10), SUB.aereo10);
    return <Casa pov={olha([-84 + 8 * kc, 38, -30 - 6 * kc], [8, 56, -124], 56)} vivo={0.4} {...TARDE} cao={pose} q={{ dia: 0.8, hora: 18, mancha: 0.62 }} />;
  }
  // câmera aérea: 360° em 2 s; ele gira uma vez e afunda no ponto mais cheiroso
  const a = 0.5 + 2 * Math.PI * rampa(t, SUB.aereo10, SUB.aereo10 + 2.0), gira = rampa(t, M.gira, M.afunda), kk = rampa(t, M.afunda, M.afunda + 0.5), yaw = Y10 - 2 * Math.PI * gira;
  const p = l3(B10, NIN, rampa(t, SUB.aereo10, M.afunda)), pe = anda(p, yaw, t * 17, { cp: -0.6, pesc: 0.2 }), pose = kk <= 0 ? pe : mixCao(pe, emRosca(NIN, yaw, 1, { abana: 1.3 + 0.12 * Math.sin(t * 9) }), kk);
  const env = rampa(t, M.envolve - 0.12, M.envolve + 0.6, (x) => x);
  return (
    <Casa pov={olha([NIN[0] + 62 * Math.sin(a), NIN[1] + 150, NIN[2] + 62 * Math.cos(a)], [NIN[0], NIN[1] + 8, NIN[2]], 46)} vivo={0} {...TARDE} cao={pose} q={{ dia: 0.8, hora: 18, mancha: 0.62 + 0.33 * kk }}>
      <Trilha id="env10" pts={ENV10} r={0.45} fios={6} onda={2.4} larg={1.6} perto={10} a={0.32} ate={env} t={t} cor={CORAL} />
    </Casa>
  );
};

// ================= L11: o estudo com ressonância =================
const NO_TUBO = (o: Partial<PoseCao> = {}): PoseCao => esfinge([0, 63.4, -22], 0, { pernas: [{ a: 1.5, j: 0.08, l: 0.36 }, { a: 1.46, j: 0.1, l: 0.3 }, { a: 0.35, j: 2.5 }, { a: 0.35, j: 2.5 }], pesc: 0.72, cp: -0.02, orelha: 0.3, rabo: 0.05, abana: 0.3, ...o });
const NT = narizDe(NO_TUBO());
const SW11: Vec3 = [NT[0] + 0.8, NT[1] - 2.6, NT[2] - 5.4], HASTE11: Vec3 = [-14, -7, -20];
const AR11: Vec3[] = [[SW11[0], SW11[1] + 0.9, SW11[2]], [NT[0] + 0.5, NT[1] - 1.5, NT[2] - 3.4], [NT[0], NT[1] - 0.9, NT[2] - 1.4], [NT[0] - 0.4, NT[1] - 0.4, NT[2] - 0.2]];
export const P11: React.FC = () => {
  const t = useT(), i = idx(t, [PL(11), SUB.perto11, SUB.cheira11]), k = rampa(t, PL(11), PL(12), (x) => x);
  const anel = -66 + 62 * rampa(t, M.passadas[0] - 0.1, M.passadas[0] + 0.6) - 62 * rampa(t, M.passadas[1] - 0.15, M.passadas[1] + 0.5) + 30 * rampa(t, SUB.cheira11, SUB.cheira11 + 0.8);
  const ch = rampa(t, M.amostra - 0.05, M.amostra + 0.45, SAI), f = funga(t, [M.amostra + 0.3, P(11, 8), P(11, 8) + 0.5]);
  const pov = i === 0 ? olha([-150 - 14 * k, 120, -292], [-4, 90, -30], 46) : i === 1 ? olha([-30 + 10 * k, 102, -182 + 18 * k], [0, 89, -60], 40) : olha([-33 + 4 * k, 97, -116 + 6 * k], [NT[0] - 2, NT[1] + 0.5, NT[2] - 1], 30);
  return (
    <CenaM pov={pov} sol={[-0.55, 0.75, -0.45]} alvo={[0, 60, 0]} area={240} dist={420} amb={0.56} dir={0.95} fundo="#EFE6CF">
      <directionalLight position={[-200, 160, -400]} intensity={Math.PI * 0.26} />
      <Sala />
      <Scanner anel={anel} />
      <Cao pose={NO_TUBO({ nariz: 0.25 + 0.75 * f, olho: 1 - 0.5 * pulso(t, M.passadas[0] + 0.3, 0.3), cy: 0.12 * Math.sin(t * 1.3), orelha: 0.3 + 0.4 * ch, abana: 0.3 + 0.3 * Math.sin(t * 5) })} />
      {i === 2 ? <><Amostra p={[SW11[0] - 16 * (1 - ch), SW11[1] - 8 * (1 - ch), SW11[2] - 23 * (1 - ch)]} haste={HASTE11} s={0.62} /><Trilha id="ar11" pts={AR11} r={0.14} fios={4} onda={0.7} larg={0.6} perto={3} a={0.45} ate={rampa(t, M.amostra + 0.3, M.amostra + 0.8, (x) => x)} t={t} cor="#9C8A6E" /></> : null}
    </CenaM>
  );
};

// ================= L12: a área do prazer acende =================
const INCL12 = -0.4; // o focinho aponta para baixo, na direção da gaze
const R12 = (p: Vec3): Vec3 => { const c = Math.cos(INCL12), s = Math.sin(INCL12); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
const GAZE: Vec3 = R12([-1.2, -2.2, -23]), FIO12: Vec3[] = [[-1.2, -2.0, -22], [-1.2, -1.2, -19.5], [-1.2, -1.3, -16.4], [-0.9, -0.8, -12], [-0.8, -0.2, -8], [-1.2, 0.25, -4.6], [-1.95, 1.0, -2.6], [-2.05, 1.9, -0.3]].map((p) => R12(p as Vec3));
const FUM12: Vec3[][] = [0, 1, 2].map((i) => [GAZE, [GAZE[0], GAZE[1] + 2.5 + i, GAZE[2] + 2 - 2.2 * i], [GAZE[0], GAZE[1] + 6 + 2 * i, GAZE[2] + 1 - 3 * i], [GAZE[0], GAZE[1] + 10 + 3 * i, GAZE[2] + 4 - 4.5 * i]]);
export const P12: React.FC = () => {
  const t = useT(), b = t >= SUB.area12, kg = rampa(t, M.gaze - 0.06, M.gaze + 0.14, EASE_OUT_EXPO), fio = rampa(t, M.fio12, M.acende, (x) => x), acesa = rampa(t, M.acende, M.acende + 0.16);
  const bat = [M.acende, M.pulsa, P(12, 10), P(12, 10) + 0.5].reduce((a, x) => a + pulso(t, x, 0.32), 0), k = rampa(t, PL(12), PL(13), (x) => x), alvoB = R12([0, 1.7, 0.4]);
  const pov = b ? olha([-58 + 6 * k, alvoB[1] + 4, alvoB[2] - 8 + 4 * k], alvoB, 22 - 1.5 * pulso(t, M.acende, 0.4)) : olha([-110 + 16 * k, -4 + 1.2 * Math.sin(t * 2.6), -10 + 8 * k], [0, -6, -7.5], 37 - 4 * rampa(t, PL(12), SUB.area12, (x) => x));
  return (
    <CenaM pov={pov} sol={[-0.55, 0.7, -0.45]} alvo={[0, 0, -6]} area={46} dist={200} amb={0.6} dir={0.95} fundo="#EFE6CF">
      <directionalLight position={[-300, 40, -80]} intensity={Math.PI * 0.2} />
      <mesh geometry={G("fundo12", () => new THREE.PlaneGeometry(600, 600))} material={mat("mestudio", () => { const a = texturaParede().clone(); a.repeat.set(9, 9); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 1 }); })} rotation={[0, -Math.PI / 2, 0]} position={[19, 0, 0]} receiveShadow />
      <group rotation={[INCL12, 0, 0]}><CabecaFatia acesa={acesa} pulso={0.3 * bat} orelha={0.45 + 0.4 * acesa} /></group>
      {kg > 0 ? <group position={GAZE} scale={kg}><Pc g={bola(20)} m={cor("#FBF6E8", 1)} s={[1.3, 1.9, 2.4]} /><Pc g={bola(16)} m={liso(CORAL, 0.5)} s={[1.7, 2.4, 2.9]} sombra={false} ordem={9} /></group> : null}
      {kg > 0 ? FUM12.map((pts, i) => <Trilha key={i} id={`fum12_${i}`} pts={pts} r={0.3} fios={5} onda={1.3} larg={1.0} perto={8} a={0.3 * kg} ate={kg} t={t} cor={CORAL} />) : null}
      <FioCoral id="fio12" pts={FIO12} ate={fio} r={0.2} brilho={0.3} />
    </CenaM>
  );
};

// ================= L13–L15: o mito (coroa), o carimbo e o olhar para a porta =================
const D13: Vec3 = NA_CAMA(62, -118, -1), Y13 = 2.6;
const REI = (o: Partial<PoseCao> = {}): PoseCao => esfinge(D13, Y13, { pesc: 1.2, cp: 0.12, cenho: 1, olho: 0.78, orelha: 0.2, abana: 0.2, ...o });
const H13 = cabecaDe(REI());
const Balao: React.FC<{ k: number; estoura?: number }> = ({ k, estoura = 0 }) => k <= 0 ? null : (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform="translate(0 -60)">
    {estoura < 1 ? <g transform={`translate(770 730) scale(${(0.5 + 0.5 * k) * (1 + 0.18 * estoura)}) translate(-770 -730)`} opacity={1 - estoura ** 3}>
      {[[640, 905, 15], [668, 868, 22]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={N.papelL} stroke={N.tinta} strokeWidth={7} />)}
      <path d="M640 760 a70 70 0 0 1 20 -110 a90 80 0 0 1 150 -40 a80 70 0 0 1 120 60 a62 62 0 0 1 -6 116 a70 60 0 0 1 -110 34 a80 60 0 0 1 -130 -6 a60 60 0 0 1 -44 -54 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={8} strokeLinejoin="round" />
      <g stroke={N.tinta} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round"><path d="M706 742 L706 800 L834 800 L834 742" fill="#EAD9B6" /><path d="M690 746 L770 684 L850 746 Z" fill="#C9A671" /><rect x={756} y={760} width={28} height={40} fill="#8A6A48" /></g>
      <path d="M742 668 L748 636 L760 654 L770 630 L780 654 L792 636 L798 668 Z" fill="#E6B93F" stroke={N.tinta} strokeWidth={6} strokeLinejoin="round" />
    </g> : null}
    {estoura > 0.02 && estoura < 1 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = (i / 10) * 6.283 + 0.3, r0 = 130 + 90 * estoura, r1 = r0 + 46; return <line key={i} x1={770 + Math.cos(a) * r0 * 1.2} y1={730 + Math.sin(a) * r0 * 0.85} x2={770 + Math.cos(a) * r1 * 1.2} y2={730 + Math.sin(a) * r1 * 0.85} stroke={N.tinta} strokeWidth={9} strokeLinecap="round" opacity={1 - estoura} />; }) : null}
  </g></svg>
);
const CoroaNaCabeca: React.FC<{ q: PoseCao; cai?: number; racha?: number; po?: number; t: number }> = ({ q, cai = 1, racha = 0, po = 0, t }) => { const h = cabecaDe(q); return <group position={[h.c[0], h.c[1] + 8.2 + 34 * (1 - cai) ** 2, h.c[2]]} rotation={[0.06, h.yaw, -0.1]} scale={[1, 1 - 0.25 * pulso(t, M.coroa, 0.18), 1]}><Coroa racha={racha} po={po} t={t} /></group>; };
export const P13: React.FC = () => {
  const t = useT(), b = t >= SUB.baixo13, cai = rampa(t, M.coroa - 0.14, M.coroa, (x) => x * x), kb = rampa(t, M.balao - 0.04, M.balao + 0.14, EASE_OUT_EXPO), k = rampa(t, PL(13), PL(14), (x) => x);
  const q = REI({ alt: 9.5 - 0.8 * pulso(t, M.coroa, 0.2), cp: 0.12 + 0.16 * rampa(t, SUB.baixo13, SUB.baixo13 + 0.3), cr: 0.05 * Math.sin(t * 2.2), abana: 0.2 + 0.25 * Math.sin(t * 5) });
  const pov = b ? olha([H13.c[0] - 22 + 2 * k, 52, H13.c[2] + 46 - 3 * k], [H13.c[0], H13.c[1] + 5, H13.c[2]], 50) : olha([H13.c[0] - 50 + 4 * k, H13.c[1] + 6, H13.c[2] + 80 - 6 * k], [H13.c[0] + 9, H13.c[1] - 3, H13.c[2]], 44);
  return (
    <Casa pov={pov} vivo={0.4} {...TARDE} cao={q} q={{ dia: 0.8, hora: 18 }} sobre={b ? null : <Balao k={kb} />}>
      {cai > 0 ? <CoroaNaCabeca q={q} cai={cai} t={t} /> : null}
    </Casa>
  );
};
export const P14: React.FC = () => {
  const t = useT(), racha = rampa(t, M.racha, M.racha + 0.14), po = rampa(t, M.po, M.po + 0.7, (x) => x), est = rampa(t, M.po + 0.12, M.po + 0.38, (x) => x), kc = rampa(t, M.carimbo - 0.1, M.carimbo, (x) => x * x), bate = pulso(t, M.carimbo, 0.35), k = rampa(t, PL(14), PL(15), (x) => x);
  const susto = rampa(t, M.racha, M.racha + 0.12), q = REI({ cenho: 1 - susto, olho: 0.78 + 0.22 * susto, orelha: 0.2 + 0.5 * susto - 0.35 * rampa(t, M.carimbo, M.carimbo + 0.3), cp: 0.12 + 0.12 * susto - 0.3 * rampa(t, M.po + 0.2, M.carimbo + 0.2), cr: 0.22 * rampa(t, M.carimbo, M.carimbo + 0.3), pesc: 1.2 - 0.25 * rampa(t, M.carimbo, M.carimbo + 0.4) });
  const pov = olha([H13.c[0] - 47 + 3 * k, H13.c[1] + 6, H13.c[2] + 76 - 5 * k], [H13.c[0] + 9, H13.c[1] - 3, H13.c[2]], 44, 0.014 * bate * Math.sin((t - M.carimbo) * 46));
  const sobre = (
    <>
      <Balao k={1} estoura={est} />
      {kc > 0 ? <div style={{ ...TXT, left: 60, top: 470, width: 1080, display: "flex", justifyContent: "center" }}><span style={{ fontSize: 230, color: "#6B533A", border: "18px solid #6B533A", borderRadius: 18, padding: "6px 44px 14px", backgroundColor: "rgba(247,238,218,0.82)", transform: `rotate(-9deg) scale(${1 + 1.5 * (1 - kc) + 0.06 * bate})`, opacity: 0.25 + 0.75 * kc }}>MITO</span></div> : null}
    </>
  );
  return <Casa pov={pov} vivo={0.4} {...TARDE} cao={q} q={{ dia: 0.8, hora: 18 }} sobre={sobre}><CoroaNaCabeca q={q} racha={racha} po={po} t={t} /></Casa>;
};
export const P15: React.FC = () => {
  const t = useT(), vira = rampa(t, M.vira, M.vira + 0.3), push = rampa(t, M.push, M.push + 1.5);
  const q = REI({ cenho: 0, olho: 1, cy: -1.66 * vira, pesc: 1.2, cp: 0.05, orelha: 0.25 + 0.75 * rampa(t, M.vira + 0.05, M.vira + 0.25), cr: 0.08 * (1 - vira), abana: 0.1, reflexo: rampa(t, M.push + 0.4, M.push + 1.2) });
  const h = cabecaDe(q), olho: Vec3 = [h.c[0] - Math.sin(h.yaw) * 7.6 + Math.cos(h.yaw) * 3.9, h.c[1] + 2.0, h.c[2] - Math.cos(h.yaw) * 7.6 - Math.sin(h.yaw) * 3.9];
  const alvo = l3([h.c[0], h.c[1] + 2, h.c[2]], olho, push);
  return <Casa pov={olha([-34 + 14 * push, 76 - 1.5 * push, -152 + 12 * push], alvo, mix(40, 7.5, push))} vivo={0.4 * (1 - 0.85 * push)} {...TARDE} dir={0.98 - 0.3 * push} cao={q} q={{ dia: 0.8 - 0.25 * push, hora: 18 }} />;
};

// ================= L16–L18: você não está · ele fica no seu lugar · o abraço =================
const Y16 = 0.9, TRISTE = (o: Partial<PoseCao> = {}): PoseCao => esfinge(D13, Y16, { pesc: 0.25, cp: -0.28, orelha: 0.1, rabo: 0.02, abana: 0.3, olho: 0.8, ...o });
const MENTA16: Vec3[] = [[CAMINHA[0] - 6, 10, CAMINHA[2] - 4], [CAMINHA[0] - 2, 26, CAMINHA[2] - 8], [CAMINHA[0] + 6, 44, CAMINHA[2] - 5], [CAMINHA[0] + 2, 62, CAMINHA[2] - 10]];
export const P16: React.FC = () => {
  const t = useT(), k = rampa(t, PL(16), PL(17), (x) => x), cai = rampa(t, P(16, 1), P(16, 3) + 0.3);
  return (
    <Casa pov={{ ...POV0, p: [POV0.p[0], POV0.p[1], POV0.p[2] + 10 * k] }} vivo={0.6} {...TARDE} dir={0.7 - 0.42 * cai} amb={0.46 - 0.06 * cai} cao={TRISTE({ cy: 0.2 * Math.sin(t * 1.5), pesc: 0.4 - 0.25 * cai })} q={{ dia: 0.55 - 0.3 * cai, hora: 18, mancha: 0.45 }} sobre={<Desfoque y0={1215} forca={5} fade={0.2} />}>
      <Trilha id="menta16" pts={MENTA16} r={0.6} fios={6} onda={3.6} larg={2.2} perto={30} a={0.28} ate={1} t={t} cor={MENTA} />
    </Casa>
  );
};
const D17: Vec3 = NA_CAMA(58, -116, -1), FUNGA17 = (k: number): PoseCao => esfinge(D17, 0.05, { pesc: 1.05 - 1.3 * k, estica: 2 * k, cp: -0.1 - 0.7 * k, orelha: 0.2, nariz: 0.3 + 0.7 * k, olho: 1 - 0.75 * k, abana: 0.3 });
const N17 = narizDe(FUNGA17(1)), FIO17: Vec3[] = [[51, 56.5, -192], [47, 60, -183], [52, 58, -174], [57, 53, -168], [N17[0] + 1, N17[1] + 1.5, N17[2] - 3], N17];
const NIN17: Vec3 = [NINHO[0] + 4, yL(NINHO[0] + 4, NINHO[2] - 6), NINHO[2] - 6], Y17 = -2.2;
const anoitece = { ...TARDE, dir: 0.3, amb: 0.4 } as const;
export const P17: React.FC = () => {
  const t = useT(), b = t >= SUB.enrola17, k = rampa(t, PL(17), PL(18), (x) => x);
  if (!b) {
    const f = rampa(t, M.funga17 - 0.05, M.funga17 + 0.3), fio = rampa(t, M.fio17 - 0.1, M.fio17 + 0.45, (x) => x);
    return (
      <Casa pov={{ p: [80 - 6 * k, 300, -138], yaw: Math.PI / 2, pitch: -1.5, fov: 40 - 2 * k }} vivo={0.4} {...anoitece} esc={0.25} cao={{ ...FUNGA17(f), alt: 9.5 + 0.7 * pulso(t, M.funga17 + 0.15, 0.6) }} q={{ dia: 0.25, hora: 18, mancha: 0.8, teto: false }}>
        <FioCoral id="fio17" pts={FIO17} ate={fio} r={0.26} brilho={0.25} />
        <Trilha id="fum17" pts={FIO17} r={0.4} fios={5} onda={2.0} larg={1.4} perto={12} a={0.3} ate={fio} t={t} cor={CORAL} />
      </Casa>
    );
  }
  const kk = rampa(t, M.enrola, M.enrola + 0.6), yaw = mix(0.05, Y17, rampa(t, SUB.enrola17 - 0.2, M.enrola)), p = l3(D17, NIN17, rampa(t, SUB.enrola17 - 0.2, M.enrola));
  const pose = mixCao(anda(p, yaw, t * 16, { cp: -0.6, pesc: 0.2 }), emRosca(NIN17, Y17, 1, { abana: 1.3 }), kk);
  return <Casa pov={{ p: [NIN17[0] + 28 - 5 * k, 255, NIN17[2] + 14], yaw: Math.PI / 2 + 0.45, pitch: -1.5, fov: 36 - 2 * k }} vivo={0.4} {...anoitece} esc={0.25} cao={pose} q={{ dia: 0.25, hora: 18, mancha: 0.8 + 0.15 * kk, teto: false }} />;
};
const ROSCA18 = (o: Partial<PoseCao> = {}): PoseCao => emRosca(NIN17, Y17, 1, { abana: 1.3, ...o });
const C18: Vec3 = [NIN17[0], NIN17[1] + 3, NIN17[2]];
const COLUNAS18: Vec3[][] = [-1, 1].map((s) => [[C18[0] + s * 8, C18[1] - 2, C18[2] - 26], [C18[0] + s * 13, C18[1] + 7, C18[2] - 33], [C18[0] + s * 17, C18[1] + 15, C18[2] - 37], [C18[0] + s * 18, C18[1] + 22, C18[2] - 38]]);
export const P18: React.FC = () => {
  const t = useT(), b = t >= SUB.abraco18, ka = rampa(t, M.revela, M.revela + 1.05, (x) => 1 - (1 - x) ** 2), enc = rampa(t, M.encaixa, M.encaixa + 0.3), ap = rampa(t, M.aperta, M.aperta + 0.28), k = rampa(t, PL(18), PL(19), (x) => x), clarao = rampa(t, M.revela - 0.04, M.revela + 0.3);
  const q = ROSCA18({ olho: 0.25 - 0.2 * enc, cp: -0.28 - 0.1 * enc, abana: 1.3 + 0.1 * Math.sin(t * 10) * enc });
  const pose = { ...q, p: [q.p[0], q.p[1], q.p[2] - 3 * enc] as Vec3 };
  const pov = b ? olha([C18[0] - 18 + 5 * k, C18[1] + 108, C18[2] + 218 - 8 * k], [C18[0] + 3, C18[1] + 3, C18[2] + 3], 44 - 2 * pulso(t, M.aperta, 0.4)) : olha([C18[0] + 14 - 6 * k, C18[1] + 180, C18[2] + 200 - 8 * k], [C18[0] + 3, C18[1], C18[2] + 2], 44);
  return (
    <Casa pov={pov} vivo={0.4} {...TARDE} dir={0.3 + 0.55 * clarao} amb={0.4 + 0.1 * clarao} esc={0.25 * (1 - clarao)} cao={pose} q={{ dia: 0.25 + 0.4 * clarao, hora: 18, mancha: 0.5 }}>
      {COLUNAS18.map((pts, i) => <Trilha key={i} id={`col18_${i}`} pts={pts} r={0.5} fios={6} onda={2.6} larg={1.8} perto={14} a={0.3} ate={rampa(t, M.revela - 0.05, M.revela + 0.4, (x) => x)} t={t} cor={CORAL} />)}
      <Abraco c={C18} k={ka} aperta={ap} />
    </Casa>
  );
};

// ================= capas =================
const WISPS: Vec3[][] = [[18, -60, 0], [50, -130, 1], [80, -92, 2]].map(([x, z, i]) => [[x, 45.5, z], [x - 4 + 3 * i, 66, z + 5], [x + 5, 88, z + 2 - 4 * i], [x + 1 + 3 * i, 110, z + 8], [x + 6, 132, z + 4]]);
/** capa 1: ele no ar sobre a cama desfeita, a caminha vazia desfocada em primeiro plano, rastro coral subindo do lençol */
export const CenaCapa1: React.FC = () => (
  <Casa pov={olha([-20, 28, 205], [42, 62, 0], 62)} vivo={0} cao={noAr([45, 52, 20], -Math.PI / 2 - 0.32, 0.4, { voa: 1, boca: 0.9, cy: -0.35 })} q={{ mancha: 0.85 }} sobre={<Desfoque y0={1330} forca={5} fade={0.2} />}>
    {WISPS.map((pts, i) => <Trilha key={i} id={`capa1_${i}`} pts={pts} r={0.7} fios={6} onda={3.6} larg={2.6} perto={20} a={0.34} ate={1} t={1.3 + i} cor={CORAL} />)}
  </Casa>
);
/** capa 2: ele deitado na SUA cama olhando para a câmera (que está na cabeceira, acima do travesseiro); ao fundo, a caminha dele impecável e vazia */
export const CenaCapa2: React.FC = () => (
  <Casa pov={olha([52, 114, -212], [53, 69.5, -112], 50)} vivo={0} cao={esfinge(NA_CAMA(54, -100, -1), 0.02, { pesc: 0.85, cp: 0.42, orelha: 0.35, olho: 1, cenho: 0.15, abana: 0.6 })} q={{}} sobre={<Desfoque y0={0} y1={820} forca={2} fade={0.35} cima />} />
);
/** capa 3: o focinho em macro no lençol, fios coral entrando nas narinas, a cama inteira em mapa de manchas coral */
const CAPA3 = comNarizEm(cheira([50, 44, -72], 0.5, { nariz: 1 }), [46, lencolY(46, -96) + 1.2, -96]), NC3 = narizDe(CAPA3);
const FIOS_C3: Vec3[][] = [-1, 1, -2, 2].map((i) => [[NC3[0] + i * 7 - 6, NC3[1] - 1, NC3[2] - 20 - Math.abs(i) * 5], [NC3[0] + i * 4.5 - 4, NC3[1] + 2.5, NC3[2] - 11], [NC3[0] + i * 1.6 - 1.4, NC3[1] + 0.9, NC3[2] - 3.4], [NC3[0] + Math.sign(i) * 0.7 - 0.3, NC3[1] - 0.4, NC3[2] - 0.5]]);
export const CenaCapa3: React.FC = () => (
  <Casa pov={olha([NC3[0] - 36, NC3[1] + 9, NC3[2] - 26], [NC3[0] + 10, NC3[1] + 9, NC3[2] + 6], 50)} vivo={0} cao={CAPA3} q={{ mancha: 0.35 }} area={200} alvo={[60, 45, -110]}>
    <MapaCheiro k={1} t={0.4} tam={0.5} />
    {FIOS_C3.map((pts, i) => <FioCoral key={i} id={`capa3_${i}`} pts={pts} ate={1} r={0.09} brilho={0.22} halo={2.6} />)}
  </Casa>
);
void [hash, corre, senta, Amostra, CAMA];
