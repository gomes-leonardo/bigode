// Cenários do Short "úvula": a cena 3D azul-noite (luz fria, recorte quente da lanterna), as luzinhas frias desfocadas em
// 3D (bokeh com profundidade, atrás de tudo) e o MUNDO DO PALITO (S01, S11): piso azul-noite, o Palito recortado (SVG,
// billboard: a cabeça presa a um ponto 3D), a BOCA ABERTA = uma janela para a garganta 3D (canvas próprio, máscara
// elíptica de borda macia, o contorno do lábio por cima), a LANTERNA DE VIDRO numa camada ortográfica (px) com o PUNHO
// por cima, e (S11) o ESPELHO de banheiro de maquete numa camada 3D da frente.
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CameraLivre3D, projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, lente } from "../../kit/banho/base";
import { Overlay3D, px } from "../../kit/pele/espinha";
import { PisoNoite } from "../../kit/pele/bolha";
import { Boca3D, CG, Espelho, Lanterna, LuzesBoca, c01, hash, mat, mix, pinta, quatCam, type BocaEstado } from "../../kit/garganta/base";
import { EXPR, POSE, PALITO, PalitoG, PunhoPalito, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { Svg } from "./comum";

export const PI = Math.PI;

// ---------- bokeh 3D: luzinhas frias desfocadas, longe, atrás de tudo ----------
const texBok = () => pinta("uvBok", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,0.95)"); r.addColorStop(0.45, "rgba(255,255,255,0.55)"); r.addColorStop(0.7, "rgba(255,255,255,0.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const BOK = Array.from({ length: 34 }, (_, i) => ({ a: 2 * PI * hash(i, 1), y: -1.5 + 5 * hash(i, 2), R: 7 + 5 * hash(i, 3), r: 0.25 + 0.55 * hash(i, 4), op: 0.16 + 0.26 * hash(i, 5), cor: hash(i, 6) < 0.25 ? "#B9A6E8" : hash(i, 6) < 0.7 ? "#9ED6F7" : "#7C8FD6", per: [90, 108, 135][i % 3] }));
export const Bokeh: React.FC<{ c: Vec3; fase: number; esc?: number; op?: number }> = ({ c, fase, esc = 1, op = 1 }) => (<group position={c} scale={esc}>
  {BOK.map((b, i) => { const ph = (2 * PI * fase) / b.per + i, m = mat(`uvBokM${i}`, () => new THREE.SpriteMaterial({ map: texBok(), transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false })) as THREE.SpriteMaterial;
    m.color.set(b.cor); m.opacity = op * b.op * (0.85 + 0.15 * Math.sin(ph));
    return <sprite key={i} position={[b.R * Math.sin(b.a) + 0.12 * Math.sin(ph), b.y + 0.1 * Math.cos(ph * 0.7), b.R * Math.cos(b.a)]} scale={[2 * b.r, 2 * b.r, 1]} material={m} renderOrder={-5} />; })}
</group>);

/** cena 3D opaca azul-noite: luz-chave fria, contraluz quente (o recorte da lanterna), sombras */
export const CenaG: React.FC<{ cam: Cam; alvo?: Vec3; area?: number; children: React.ReactNode; quente?: number; chave?: number; fundo?: string }> = ({ cam, alvo = [0, 0, 0], area = 2, children, quente = 1, chave = 0.85, fundo = CG.noite }) => (
  <CenaB cam={cam} alvo={alvo} area={area} fundo={fundo} chave={chave} amb={0.9} rim={0.9 * quente} corChave="#E4ECFF" corRim="#FFC27A" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0" nevoa={null}>{children}</CenaB>
);
/** vinheta fria e borda quente suave (CSS, sem mancha: gradientes largos) */
export const Vinheta: React.FC<{ quente?: number }> = ({ quente = 1 }) => (<>
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(6,10,26,0.45) 100%)` }} />
  <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(255,190,110,${0.06 * quente}) 0%, rgba(0,0,0,0) 30%)` }} />
</>);

// =====================================================================================================================
// O MUNDO DO PALITO (S01, S11)
// =====================================================================================================================
export const DW = 0.5;
/** a cabeça do Palito (m): ele fica de pé no piso (y = 0) */
export const CAB: Vec3 = [0, 1.0, 0];
const N0 = EXPR.neutro;
/** olhos ARREGALADOS olhando a câmera (o espelho), sobrancelhas altas; a boca é desenhada à parte (aberta, 'ahhh') */
export const ARREG: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.24, pup: 0.55, oxE: 0.06, oyE: 0.0, oxD: -0.06, oyD: 0.0, sobE: -5, sobD: -5, syE: -0.085, syD: -0.085, bw: 0.12, ba: 0.5, bs: 0, tuf: 0.6 };
export const ARREG2: ExprPalito = { ...ARREG, abre: 1.36, pup: 0.44, syE: -0.11, syD: -0.11, sobE: -8, sobD: -8, tuf: 0.85 };
export const CURIOSO: ExprPalito = { ...N0, palE: 0.08, palD: 0.08, pup: 0.95, oxE: 0.05, oyE: 0.05, oxD: -0.05, oyD: 0.05, sobE: -6, sobD: 4, syE: -0.04, syD: -0.02, bw: 0.14, ba: 0.15, bs: 0.05 };
export const cabTela = (cam: Cam, cab: Vec3) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: DW * q.ppu, prof: q.prof }; };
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
/** o close do quadro 0 (lente 50 mm): cabeça com D_CLOSE px de diâmetro, centro em (X_CLOSE, Y_CLOSE) */
export const D_CLOSE = 790, X_CLOSE = 540, Y_CLOSE = 850;
const profDe = (D: number, mm: number) => (960 * DW) / (Math.tan((lente(mm) * PI) / 360) * D);
export const CAM_CLOSE: Cam = camMirada(CAB, profDe(D_CLOSE, 50), (-3 * PI) / 180, (6 * PI) / 180, 50, X_CLOSE, Y_CLOSE);
/** plano aberto da S11 (lente 24 mm): o Palito inteiro, cabeça com ~215 px, centro em y≈820; a 24 mm a câmera fica a
 *  ~3 m da cabeça, e o push-in da T10 até o close (1,7 m) fica abaixo de 3 m/s */
export const CAM_LARGA: Cam = camMirada(CAB, profDe(215, 24), (-3 * PI) / 180, (6 * PI) / 180, 24, 540, 820);

// ---------- a boca aberta (janela para a garganta 3D) ----------
/** a boca no rosto (unidades de D, relativas ao centro da cabeça): `ab` 0 = fechada (um traço) … 1 = 'ahhh' bem aberta */
export const bocaForma = (ab: number) => ({ rx: mix(0.1, 0.24, ab), ry: mix(0.012, 0.165, ab), cy: mix(0.225, 0.285, ab) });
const D_REF = 790, CW = 560, CH = 380;
/** câmera de dentro da janela da boca (fixa): olha o arco, a úvula e o túnel escuro da garganta */
export const CAM_JANELA: Cam = { pos: [0, 0.05, 0.3], alvo: [0, 0.02, -1.0], fov: 44, rolagem: 0 };
export type EstBoca = { ab: number; e: BocaEstado; lant: Vec3; luz: number };
export const JanelaBoca: React.FC<{ x: number; y: number; D: number; rot: number; b: EstBoca }> = ({ x, y, D, rot, b }) => {
  const f = bocaForma(b.ab), s = D / D_REF, a = (rot * PI) / 180, mx = x - Math.sin(a) * f.cy * D, my = y + Math.cos(a) * f.cy * D;
  const fe = Math.min(12 / Math.max(0.05, s), f.rx * D_REF * 0.6), RX = f.rx * D_REF + fe / 2, RY = f.ry * D_REF + fe / 2, pf = Math.max(0, 100 * (1 - fe / RX)), op = c01((b.ab - 0.03) / 0.12);
  const mask = `radial-gradient(ellipse ${RX}px ${RY}px at 50% 50%, #000 ${pf.toFixed(2)}%, transparent 100%)`;
  return (<>
    <Svg><ellipse cx={mx} cy={my} rx={f.rx * D} ry={f.ry * D} transform={`rotate(${rot} ${mx} ${my})`} fill="#2A0C16" /></Svg>
    {op > 0.003 ? <div style={{ position: "absolute", left: mx - CW / 2, top: my - CH / 2, width: CW, height: CH, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 50%", WebkitMaskImage: mask, maskImage: mask, opacity: op }}>
      <ThreeCanvas width={CW} height={CH} flat camera={{ position: [0, 0, 5], fov: 44, near: 0.01, far: 40 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
        <CameraLivre3D cam={CAM_JANELA} />
        <LuzesBoca lant={b.lant} i={0.55 + 0.6 * b.luz} frio={[0.0, 0.5, 0.6]} />
        <Boca3D e={{ ...b.e, dentes: false }} k="jan" />
      </ThreeCanvas>
    </div> : null}
    <Svg><ellipse cx={mx} cy={my} rx={f.rx * D} ry={f.ry * D} transform={`rotate(${rot} ${mx} ${my})`} fill="none" stroke={PALITO.traco} strokeWidth={Math.max(9, 0.0165 * D)} strokeLinejoin="round" /></Svg>
  </>);
};

// ---------- o estado do mundo do Palito ----------
export type EstPal = {
  cam: Cam; t: number; fase: number;
  /** o Palito: cabeça (m), expressão, pose, piscada, deslocamento (px) e escala extra */
  pal: { cab: Vec3; expr: ExprPalito; pose?: PosePalito; pisca?: number; dx?: number; dy?: number; escala?: number };
  /** a boca aberta e a garganta por dentro */ boca: EstBoca;
  /** a lanterna: o punho (em D, relativo ao centro da cabeça), a direção (graus na tela, 0 = direita, 90 = baixo), luz 0–1 */
  lant: { punho: [number, number]; ang: number; luz: number; cone?: number };
  /** o espelho (S11): presença 0–1 dos reflexos */ espelho?: { c: Vec3; q: THREE.Quaternion; s: number; w: number; h: number; reflexo: number } | null;
};
export const LANT_L = 0.34;
export const CenaPalito: React.FC<{ e: EstPal }> = ({ e }) => {
  const h0 = cabTela(e.cam, e.pal.cab), D = h0.D * (e.pal.escala ?? 1), x = h0.x + (e.pal.dx ?? 0), y = h0.y + (e.pal.dy ?? 0);
  const pose: PosePalito = e.pal.pose ?? POSE.emPe, rot = pose.tr + pose.cab;
  const fist: [number, number] = [x + e.lant.punho[0] * D, y + e.lant.punho[1] * D];
  const a = (e.lant.ang * PI) / 180, u: [number, number] = [Math.cos(a), Math.sin(a)], L = LANT_L * D;
  const base: [number, number] = [fist[0] + u[0] * 0.42 * L, fist[1] + u[1] * 0.42 * L];
  const q0 = projetar(e.cam, [e.pal.cab[0], 0, e.pal.cab[2]]);
  return (<AbsoluteFill>
    <CenaG cam={e.cam} alvo={[0, 0.6, 0]} area={1.6} quente={0.8}>
      <Bokeh c={[0, 0, 0]} fase={e.fase} />
      <PisoNoite y={0} r={5} />
    </CenaG>
    <Svg>
      {q0.prof > 0.05 ? <ellipse cx={q0.x + (e.pal.dx ?? 0)} cy={q0.y} rx={0.62 * D} ry={0.09 * D} fill="#000000" opacity={0.3} /> : null}
      <PalitoG x={x} y={y} D={D} ancora="cabeca" expr={e.pal.expr} pose={pose} t={e.t} piscaAuto semente={0.41} pisca={e.pal.pisca ?? 0} alvoD={e.lant.punho} cotD={1} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punho="D" punhoPx={Math.max(46, 0.18 * D)} boca={0} />
      {/* recorte frio à esquerda e quente (da lanterna) embaixo à direita */}
      <path d={`M ${x + 0.5 * D * Math.cos(2.5)} ${y + 0.5 * D * Math.sin(2.5)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(4.0)} ${y + 0.5 * D * Math.sin(4.0)}`} fill="none" stroke="#A9CCFF" strokeWidth={Math.max(3, 0.012 * D)} strokeLinecap="round" opacity={0.5} />
      <path d={`M ${x + 0.5 * D * Math.cos(-0.2)} ${y + 0.5 * D * Math.sin(-0.2)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(1.3)} ${y + 0.5 * D * Math.sin(1.3)}`} fill="none" stroke="#FFC77A" strokeWidth={Math.max(3, 0.014 * D)} strokeLinecap="round" opacity={0.2 + 0.45 * e.lant.luz} />
    </Svg>
    <JanelaBoca x={x} y={y} D={D} rot={rot} b={e.boca} />
    {/* a lanterna (px) e o punho por cima, segurando */}
    <Overlay3D quente={0.7} frio={1.0}>
      <Lanterna p={px(base[0], base[1], 60)} dir={[u[0], -u[1], 0.22]} L={L} luz={e.lant.luz} cone={e.lant.cone ?? 1} coneL={0.42 * D} k="pal" />
    </Overlay3D>
    <Svg><PunhoPalito x={fist[0]} y={fist[1]} r={Math.max(46, 0.18 * D) / 2} ang={Math.atan2(fist[0] - x, fist[1] - (y + 0.6 * D))} /></Svg>
    {e.espelho ? <AbsoluteFill>
      <CenaB cam={e.cam} transparente fundo={null} chave={0.9} amb={0.95} rim={1.0} corChave="#E4ECFF" corRim="#FFC27A" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0" near={0.005}>
        <group position={e.espelho.c} quaternion={e.espelho.q} scale={e.espelho.s}><Espelho c={[0, 0, 0]} w={e.espelho.w} h={e.espelho.h} reflexo={e.espelho.reflexo} /></group>
      </CenaB>
    </AbsoluteFill> : null}
  </AbsoluteFill>);
};
export { c01, mix, quatCam };
