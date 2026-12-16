// Cenários do Short "paralisia do sono": o QUARTO escuro de maquete (kit sono + a porta e a presença do kit quarto, luz fria
// de lua e um recorte coral baixo), o fundo dos planos internos (palco azul-noite com luzinhas frias desfocadas em 3D) e o
// GANCHO (S01 e fim da S11): o Palito deitado de costas visto de cima, rosto enorme, olhos arregalados, suor azul-céu,
// travas de luz coral nos membros e a silhueta lilás de fumaça no canto escuro.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { lente, quatCam } from "../../kit/banho/base";
import { CenaNoite, Quarto } from "../../kit/sono/base";
import { Overlay3D } from "../../kit/pele/espinha";
import { CQ, Porta, Presenca, TravaPx, membrosPalito, pontosTravas, hash, mat, pinta, c01, mix } from "../../kit/quarto/base";
import { EXPR, POSE, PalitoG, mixExpr, mixPose, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { Svg, bat, golpe, sua } from "./comum";
import { B, FPS } from "./tempo";

export const PI = Math.PI;

// ---------- bokeh 3D: luzinhas frias desfocadas, longe, atrás de tudo (períodos 78/120/156 quadros: dividem 1560) ----------
const texBok = () => pinta("plBok", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,0.95)"); r.addColorStop(0.45, "rgba(255,255,255,0.55)"); r.addColorStop(0.7, "rgba(255,255,255,0.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const BOK = Array.from({ length: 34 }, (_, i) => ({ a: 2 * PI * hash(i, 1), y: -1.5 + 5 * hash(i, 2), R: 7 + 5 * hash(i, 3), r: 0.25 + 0.55 * hash(i, 4), op: 0.16 + 0.26 * hash(i, 5), cor: hash(i, 6) < 0.7 ? "#9ED6F7" : "#7C8FD6", per: [78, 120, 156][i % 3] }));
export const Bokeh: React.FC<{ c: Vec3; fase: number; esc?: number; op?: number }> = ({ c, fase, esc = 1, op = 1 }) => (<group position={c} scale={esc}>
  {BOK.map((b, i) => { const ph = (2 * PI * fase) / b.per + i, m = mat(`plBokM${i}`, () => new THREE.SpriteMaterial({ map: texBok(), transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false })) as THREE.SpriteMaterial;
    m.color.set(b.cor); m.opacity = op * b.op * (0.85 + 0.15 * Math.sin(ph));
    return <sprite key={i} position={[b.R * Math.sin(b.a) + 0.12 * Math.sin(ph), b.y + 0.1 * Math.cos(ph * 0.7), b.R * Math.cos(b.a)]} scale={[2 * b.r, 2 * b.r, 1]} material={m} renderOrder={-5} />; })}
</group>);
/** vinheta fria (CSS, gradientes largos: sem mancha) */
export const Vinheta: React.FC<{ coral?: number }> = ({ coral = 0 }) => (<>
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 52%, rgba(6,10,26,0.5) 100%)` }} />
  {coral > 0 ? <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(224,83,63,${0.07 * coral}) 0%, rgba(0,0,0,0) 32%)` }} /> : null}
</>);

// ---------- câmera ----------
/** câmera a `prof` m do ponto `cab` na direção (yaw, el), mirada para o ponto cair em (X, Y) com a lente `mm` */
export const camMirada = (cab: Vec3, prof: number, yaw: number, el: number, mm: number, X: number, Y: number): Cam => {
  const fov = lente(mm), dir: Vec3 = [Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el)], pos: Vec3 = [cab[0] + prof * dir[0], cab[1] + prof * dir[1], cab[2] + prof * dir[2]];
  let alvo: Vec3 = [...cab];
  for (let it = 0; it < 10; it++) {
    const q = projetar({ pos, alvo, fov, rolagem: 0 }, cab), fw = [alvo[0] - pos[0], alvo[1] - pos[1], alvo[2] - pos[2]], n = Math.hypot(...fw), F = fw.map((v) => v / n);
    const R = [-F[2], 0, F[0]], nr = Math.hypot(...R), Rn = R.map((v) => v / nr), U = [Rn[1] * F[2] - Rn[2] * F[1], Rn[2] * F[0] - Rn[0] * F[2], Rn[0] * F[1] - Rn[1] * F[0]];
    const kx = ((q.x - X) / q.ppu) * (n / q.prof), ky = ((q.y - Y) / q.ppu) * (n / q.prof);
    alvo = [alvo[0] + Rn[0] * kx - U[0] * ky, alvo[1] + Rn[1] * kx - U[1] * ky, alvo[2] + Rn[2] * kx - U[2] * ky];
  }
  return { pos, alvo, fov, rolagem: 0 };
};
export const DW = 0.5;
export const profDe = (D: number, mm: number) => (960 * DW) / (Math.tan((lente(mm) * PI) / 360) * D);
export const cabTela = (cam: Cam, cab: Vec3) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: DW * q.ppu, prof: q.prof }; };
export const rotCorpo = (cam: Cam, cab: Vec3, eixo: Vec3 = [1, 0, 0]) => { const a = projetar(cam, cab), b = projetar(cam, [cab[0] + eixo[0], cab[1] + eixo[1], cab[2] + eixo[2]]); return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / PI - 90; };

// =====================================================================================================================
// O QUARTO (kit sono: paredes azul-noite, janela com a lua, mesinha com relógio e abajur, a cama) + a PORTA na parede do
// fundo (x = −2,3) e um recorte coral baixo. A presença e o resto entram como `children`.
// =====================================================================================================================
export const PORTA: Vec3 = [-2.28, 0, 0.62];
/** onde a presença fica: no canto escuro, junto à porta */
export const PRES: Vec3 = [-1.5, 0, -0.36];
export const PRES_PORTA: Vec3 = [-1.72, 0, 0.62];
export const QuartoCena: React.FC<{ cam: Cam; t: number; abajur?: number; luz?: number; coral?: number; children?: React.ReactNode; relogio?: { min: number; hora: number } }> = ({ cam, t, abajur = 0, luz = 1, coral = 0.6, children, relogio }) => (
  <CenaNoite cam={cam} alvo={[-0.4, 0.6, 0]} area={2.6} chave={0.5 * luz} amb={0.62 * luz} rim={0.9 * luz} near={0.02} far={40}>
    <Quarto t={t} lua={luz} abajur={abajur} relogio={relogio} />
    <Porta p={PORTA} rotY={PI / 2} abre={0.14} />
    {coral > 0 ? <pointLight position={[0.6, 0.35, 1.3]} intensity={0.9 * coral * luz} distance={0} decay={0} color={CQ.coral} /> : null}
    {children}
  </CenaNoite>
);

// =====================================================================================================================
// O PALITO DEITADO: cabeça no travesseiro (o kit sono usa 0,5 m de cabeça). Expressões.
// =====================================================================================================================
export const CAB: Vec3 = [-0.62, 0.86, 0.06];
const N0 = EXPR.neutro;
/** pânico: olhos ARREGALADOS fixos no teto, sobrancelhas de pânico (pontas de dentro altas), boca em linha tensa */
export const PANICO: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.26, pup: 0.4, sobE: 20, sobD: 20, syE: -0.075, syD: -0.075, bw: 0.17, ba: 0, bs: -0.2, bk: 0.15, tuf: 0.2 };
export const DORME: ExprPalito = { ...EXPR.E2, bw: 0.1, ba: 0, bs: 0.25, sobE: 2, sobD: 2 };
export const CALMO: ExprPalito = { ...N0, palE: 0.15, palD: 0.15, pup: 0.9, bw: 0.14, ba: 0, bs: 0.05 };
export const POSE_COSTAS: PosePalito = { ...POSE.deitado, bE: [-13, -6], bD: [13, 6], pE: [-6, -3], pD: [6, 3] };
/** de lado (o mesmo desenho girado): joelhos e braços dobrados para a frente */
export const POSE_LADO: PosePalito = { tr: 0, cab: 0, bE: [-60, 30], bD: [10, 4], pE: [-30, 6], pD: [-20, 14] };

// =====================================================================================================================
// O GANCHO (S01) como função de t01 (s desde o quadro 0). A S11 chama a mesma função no fim com t01 = (f − 1559)/60:
// o quadro 1559 dá EXATAMENTE o quadro 0. Pulsos das travas: período de 60 quadros (divide 1560).
// =====================================================================================================================
export type EstGancho = { expr: ExprPalito; pose: PosePalito; travas: number[]; travasOp: number; suor: number; suorOp: number; pres: { forma: number; grossa: number; op: number }; pisca: number };
export const estadoGancho = (t01: number): EstGancho => {
  const b = B.s01, fase = t01 * FPS;
  const base = 0.35 + 0.25 * (0.5 + 0.5 * Math.cos((2 * PI * fase) / 60));
  const braco = golpe(t01, b.braco, 9 / 60, 0.4), juntas = golpe(t01, b.juntas, 9 / 60, 0.3);
  const travas = Array.from({ length: 8 }, (_, i) => c01(base + 0.15 * Math.cos((2 * PI * fase) / 60 + i * 0.7) * (1 - juntas) + (i === 2 || i === 3 ? 0.55 * braco : 0) + 0.5 * juntas));
  const olhos = bat(t01, b.olhos, 14);
  const expr: ExprPalito = { ...PANICO, oxE: -0.75 * olhos, oxD: -0.75 * olhos, oyE: -0.2 * olhos, oyD: -0.2 * olhos };
  // a mão direita tenta mexer: um tremor de 3° que não vai a lugar nenhum
  const tenta = Math.sin(PI * c01((t01 - b.braco) / 0.35)) * (t01 > b.braco ? 1 : 0);
  const pose: PosePalito = { ...POSE_COSTAS, bD: [13 + 3.5 * tenta, 6 + 6 * tenta] };
  return { expr, pose, travas, travasOp: 1, suor: c01((t01 - b.suor) / 0.7), suorOp: 1, pres: { forma: 1, grossa: 0.45 * sua(t01, b.engrossa, b.engrossa + 0.4), op: 1 }, pisca: 0 };
};
/** o close do quadro 0 (lente 50 mm): cabeça com D_CLOSE px, centro em (X_CLOSE, Y_CLOSE), câmera do lado dos pés, alta */
export const D_CLOSE = 790, X_CLOSE = 560, Y_CLOSE = 850;
export const CAM_CLOSE: Cam = camMirada(CAB, profDe(D_CLOSE, 50), (88 * PI) / 180, (40 * PI) / 180, 50, X_CLOSE, Y_CLOSE);
/** plano aberto da S11 (lente 24 mm): o quarto e o Palito inteiro deitado, visto de cima */
export const CAM_LARGA: Cam = camMirada(CAB, profDe(222, 24), (84 * PI) / 180, (52 * PI) / 180, 24, 560, 690);

/** gotas de suor azul-céu na testa (unidades de D, relativas ao centro da cabeça); `k` 0–1 = a gota da direita escorre */
const SUOR = [{ x: -0.2, y: -0.3, r: 0.028 }, { x: 0.05, y: -0.36, r: 0.022 }, { x: 0.22, y: -0.27, r: 0.032 }];
export const Suor: React.FC<{ x: number; y: number; D: number; k: number; op: number }> = ({ x, y, D, k, op }) => op <= 0.003 ? null : (<g opacity={op}>
  {SUOR.map((s, i) => { const dy = i === 2 ? 0.2 * k : 0, sx = x + (s.x + (i === 2 ? 0.035 * k : 0)) * D, sy = y + (s.y + dy) * D, r = s.r * D * (i === 2 ? 1 - 0.25 * k : 1);
    return <g key={i}>
      {i === 2 && k > 0.02 ? <path d={`M ${x + s.x * D} ${y + s.y * D} Q ${sx - 0.01 * D} ${(y + s.y * D + sy) / 2} ${sx} ${sy}`} stroke={CQ.ceu} strokeWidth={0.012 * D} strokeLinecap="round" fill="none" opacity={0.55} /> : null}
      <path d={`M ${sx} ${sy - 1.7 * r} Q ${sx + 1.05 * r} ${sy - 0.2 * r} ${sx + r} ${sy + 0.2 * r} A ${r} ${r} 0 1 1 ${sx - r} ${sy + 0.2 * r} Q ${sx - 1.05 * r} ${sy - 0.2 * r} ${sx} ${sy - 1.7 * r} Z`} fill={CQ.ceu} stroke="#4E9FD0" strokeWidth={Math.max(2, 0.006 * D)} />
      <ellipse cx={sx - 0.35 * r} cy={sy - 0.1 * r} rx={0.25 * r} ry={0.4 * r} fill="#FFFFFF" opacity={0.8} />
    </g>; })}
</g>);
/** o Palito deitado + travas (camada ortográfica) — usado no gancho e em qualquer plano que precise das travas */
export const PalitoTravado: React.FC<{ cam: Cam; cab: Vec3; e: EstGancho; t: number; semente?: number; escala?: number }> = ({ cam, cab, e, t, semente = 0.9, escala = 1 }) => {
  const h = cabTela(cam, cab), D = h.D * escala, rot = rotCorpo(cam, cab);
  const mb = membrosPalito(h.x, h.y, D, rot, e.pose, t), pts = pontosTravas(mb);
  return (<>
    <Svg>
      <PalitoG x={h.x} y={h.y} D={D} rot={rot} ancora="cabeca" expr={e.expr} pose={e.pose} t={t} piscaAuto semente={semente} pisca={e.pisca} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punhoPx={Math.max(46, 0.18 * D)} tufoMolhado={0.9 * e.suorOp} tufoPorCima pele={0.22 * e.suorOp} corOlheira="#2B3C66" />
      <Suor x={h.x} y={h.y} D={D} k={e.suor} op={e.suorOp} />
    </Svg>
    {e.travasOp > 0.003 ? <Overlay3D quente={0.4} frio={1}>
      {pts.map((p, i) => <TravaPx key={i} c={p.c} ang={p.ang} r={Math.max(15, 0.075 * D) * c01(e.travasOp * 1.2 - 0.025 * i)} luz={e.travas[i]} i={i} op={c01(e.travasOp * 1.5)} />)}
    </Overlay3D> : null}
  </>);
};
/** a cena do gancho: o quarto, a presença no canto, o Palito travado, a vinheta */
export const CenaGancho: React.FC<{ cam: Cam; e: EstGancho; t01: number; t: number; luz?: number; abajur?: number }> = ({ cam, e, t01, t, luz = 1, abajur = 0 }) => {
  const fase = t01 * FPS;
  return (<AbsoluteFill>
    <QuartoCena cam={cam} t={t01} luz={luz} abajur={abajur}>
      <Presenca p={PRES} qCam={quatCam(cam)} fase={fase} forma={e.pres.forma} grossa={e.pres.grossa} op={0.95 * e.pres.op} dir={[1, -0.2]} inclina={0.1} k="g" />
    </QuartoCena>
    <PalitoTravado cam={cam} cab={CAB} e={e} t={t} />
    <Vinheta coral={0.8} />
  </AbsoluteFill>);
};
export { c01, mix, mixExpr, mixPose };
